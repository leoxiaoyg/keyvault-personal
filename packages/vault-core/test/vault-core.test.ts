import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CRYPTO_CONSTANTS, SecurityManager } from '../src/crypto'
import { VaultEntry } from '../src/types'
import { AUTH_TAG_LENGTH, HEADER_LENGTH, IV_LENGTH, SALT_LENGTH, parseVaultFile } from '../src/vault-format'
import { migrateVaultData } from '../src/migrate'
import { toPublicVaultData } from '../src/trash'
import { VaultManager } from '../src/vault-manager'
import { VaultStore } from '../src/vault-store'
import { normalizeTags } from '../src/tag-utils'
import { MemoryFileStorage } from './memory-storage'

const VAULT_PATH = 'vault.dat'
const PASSWORD = 'correct horse battery staple'

function makeEntry(id: string, site: string, url = `https://${site}.example`): VaultEntry {
  return {
    id,
    site,
    url,
    accounts: [
      {
        id: `${id}-acc`,
        username: 'user',
        password: 'secret',
        bindings: [],
        notes: ''
      }
    ],
    category: '',
    tags: [],
    createdAt: 1,
    updatedAt: 1
  }
}

function openVault(storage = new MemoryFileStorage(), password = PASSWORD) {
  const security = new SecurityManager()
  const store = new VaultStore(storage, VAULT_PATH, security)
  const manager = new VaultManager(store, security)
  return { storage, security, store, manager, password }
}

describe('SecurityManager', () => {
  it('matches the documented vault format and Android crypto constants', () => {
    assert.equal(CRYPTO_CONSTANTS.ALGORITHM, 'aes-256-gcm')
    assert.equal(CRYPTO_CONSTANTS.DIGEST, 'sha512')
    assert.equal(CRYPTO_CONSTANTS.ITERATIONS, 100000)
    assert.equal(CRYPTO_CONSTANTS.KEY_LENGTH, 32)
    assert.equal(CRYPTO_CONSTANTS.SALT_LENGTH, SALT_LENGTH)
    assert.equal(CRYPTO_CONSTANTS.IV_LENGTH, IV_LENGTH)
    assert.equal(SALT_LENGTH, 16)
    assert.equal(IV_LENGTH, 12)
    assert.equal(AUTH_TAG_LENGTH, 16)
    assert.equal(HEADER_LENGTH, 44)
  })

  it('round-trips plaintext with the derived key', () => {
    const security = new SecurityManager()
    const salt = security.generateSalt()
    security.unlock(PASSWORD, salt)

    const { encrypted, iv, authTag } = security.encrypt('hello vault')
    assert.equal(security.decrypt(encrypted, iv, authTag), 'hello vault')
  })

  it('rejects a wrong password against the same ciphertext', () => {
    const security = new SecurityManager()
    const salt = security.generateSalt()
    security.unlock(PASSWORD, salt)
    const sealed = security.encrypt('hello vault')

    const attacker = new SecurityManager()
    attacker.unlock('wrong password', salt)
    assert.throws(() => attacker.decrypt(sealed.encrypted, sealed.iv, sealed.authTag))
  })

  it('rejects a flipped ciphertext byte', () => {
    const security = new SecurityManager()
    security.unlock(PASSWORD, security.generateSalt())
    const sealed = security.encrypt('hello vault')
    const tampered = Buffer.from(sealed.encrypted, 'hex')
    tampered[0] ^= 0xff

    assert.throws(() =>
      security.decrypt(tampered.toString('hex'), sealed.iv, sealed.authTag)
    )
  })

  it('rejects a flipped auth tag byte', () => {
    const security = new SecurityManager()
    security.unlock(PASSWORD, security.generateSalt())
    const sealed = security.encrypt('hello vault')
    const tag = Buffer.from(sealed.authTag, 'hex')
    tag[0] ^= 0xff

    assert.throws(() => security.decrypt(sealed.encrypted, sealed.iv, tag.toString('hex')))
  })

  it('refuses encrypt and decrypt after lock', () => {
    const security = new SecurityManager()
    security.unlock(PASSWORD, security.generateSalt())
    const sealed = security.encrypt('hello vault')
    security.lock()

    assert.equal(security.isLocked(), true)
    assert.throws(() => security.encrypt('again'), /Vault is locked/)
    assert.throws(
      () => security.decrypt(sealed.encrypted, sealed.iv, sealed.authTag),
      /Vault is locked/
    )
  })
})

describe('Tags', () => {
  it('trims tags and removes case-insensitive duplicates', () => {
    assert.deepEqual(normalizeTags([' Work ', 'work', '', 'Personal']), ['Work', 'Personal'])
  })

  it('preserves tags when an entry is saved and reloaded', () => {
    const { storage, manager } = openVault()
    manager.init(PASSWORD)
    const entry = makeEntry('1', 'mail')
    entry.tags = ['Work', 'Accounts']
    manager.saveEntry(entry)

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock(PASSWORD), true)
    assert.deepEqual(reopened.manager.getData()?.entries[0].tags, ['Work', 'Accounts'])
  })

  it('drops empty tags and caps at three', () => {
    assert.deepEqual(normalizeTags(['one', 'two', 'three', 'four']), ['one', 'two', 'three'])
    assert.deepEqual(normalizeTags(['  ', 1, null]), [])
  })

  it('normalizes tags when an entry is saved', () => {
    const { manager } = openVault()
    manager.init(PASSWORD)
    const entry = makeEntry('1', 'mail')
    entry.tags = [' Work ', 'work', 'Personal', 'Extra', 'More']
    manager.saveEntry(entry)
    assert.deepEqual(manager.getData()?.entries[0].tags, ['Work', 'Personal', 'Extra'])
  })

  it('migrates legacy entries without tags to an empty tag list', () => {
    const { storage, manager, store } = openVault()
    manager.init(PASSWORD)
    store.setData({
      version: 1,
      entries: [{
        ...makeEntry('legacy', 'legacy'),
        tags: undefined as unknown as string[]
      }],
      trash: []
    })
    store.save()

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock(PASSWORD), true)
    assert.deepEqual(reopened.manager.getData()?.entries[0].tags, [])
  })
})

describe('VaultManager', () => {
  it('unlocks with the master password and reloads entries', () => {
    const { storage, manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock(PASSWORD), true)
    const data = reopened.manager.getData()
    assert.ok(data)
    assert.equal(data.entries[0].site, 'mail')
    assert.equal(data.entries[0].accounts[0].password, 'secret')
  })

  it('stays locked when the master password is wrong', (t) => {
    t.mock.method(console, 'error', () => {})
    const { storage, manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))
    manager.lock()

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock('not the password'), false)
    assert.equal(reopened.manager.isLocked(), true)
    assert.equal(reopened.manager.getData(), null)
  })

  it('does not unlock a vault whose ciphertext was altered', (t) => {
    t.mock.method(console, 'error', () => {})
    const { storage, manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))
    manager.lock()

    const buffer = storage.read(VAULT_PATH)
    buffer[HEADER_LENGTH] ^= 0xff
    storage.writeAtomic(VAULT_PATH, buffer)

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock(PASSWORD), false)
    assert.equal(reopened.manager.isLocked(), true)
  })

  it('does not unlock a vault whose auth tag was altered', (t) => {
    t.mock.method(console, 'error', () => {})
    const { storage, manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))
    manager.lock()

    const parts = parseVaultFile(storage.read(VAULT_PATH))
    const tag = Buffer.from(parts.authTag, 'hex')
    tag[0] ^= 0xff
    const mutated = Buffer.concat([
      parts.salt,
      Buffer.from(parts.iv, 'hex'),
      tag,
      Buffer.from(parts.encrypted, 'hex')
    ])
    storage.writeAtomic(VAULT_PATH, mutated)

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock(PASSWORD), false)
  })

  it('drops in-memory data on lock and rejects writes', () => {
    const { manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))
    manager.lock()

    assert.equal(manager.isLocked(), true)
    assert.equal(manager.getData(), null)
    const save = manager.saveEntry(makeEntry('2', 'work'))
    assert.equal(save.success, false)
    assert.equal(save.error, 'Locked')
    const merge = manager.importMerge(Buffer.alloc(HEADER_LENGTH), PASSWORD)
    assert.equal(merge.success, false)
    assert.equal(merge.error, 'Locked')
  })

  it('merges a backup encrypted with the same key', () => {
    const source = openVault()
    source.manager.init(PASSWORD)
    source.manager.saveEntry(makeEntry('a', 'mail'))

    const backupStorage = new MemoryFileStorage()
    backupStorage.writeAtomic(VAULT_PATH, source.storage.read(VAULT_PATH))
    const backup = openVault(backupStorage)
    assert.equal(backup.manager.unlock(PASSWORD), true)
    backup.manager.saveEntry(makeEntry('c', 'notes'))

    const result = source.manager.importMerge(backupStorage.read(VAULT_PATH), PASSWORD)
    assert.equal(result.success, true)
    assert.equal(result.addedCount, 1)
    const sites = source.manager.getData()?.entries.map((entry) => entry.site).sort()
    assert.deepEqual(sites, ['mail', 'notes'])
  })

  it('merges a backup from another vault when the password matches', () => {
    const current = openVault()
    current.manager.init(PASSWORD)
    current.manager.saveEntry(makeEntry('a', 'mail'))

    const other = openVault()
    other.manager.init(PASSWORD)
    other.manager.saveEntry(makeEntry('b', 'bank'))

    const currentSalt = parseVaultFile(current.storage.read(VAULT_PATH)).salt
    const otherSalt = parseVaultFile(other.storage.read(VAULT_PATH)).salt
    assert.equal(currentSalt.equals(otherSalt), false)

    const result = current.manager.importMerge(other.storage.read(VAULT_PATH), PASSWORD)
    assert.equal(result.success, true)
    assert.equal(result.addedCount, 1)
    const sites = current.manager.getData()?.entries.map((entry) => entry.site).sort()
    assert.deepEqual(sites, ['bank', 'mail'])
  })

  it('rejects a truncated backup file', () => {
    const { manager } = openVault()
    manager.init(PASSWORD)
    const result = manager.importMerge(Buffer.alloc(8), PASSWORD)
    assert.equal(result.success, false)
    assert.match(result.error ?? '', /Invalid backup file/i)
  })

  it('keeps tags when merging a backup', () => {
    const source = openVault()
    source.manager.init(PASSWORD)
    const mail = makeEntry('a', 'mail')
    mail.tags = ['Work']
    source.manager.saveEntry(mail)

    const backupStorage = new MemoryFileStorage()
    backupStorage.writeAtomic(VAULT_PATH, source.storage.read(VAULT_PATH))
    const backup = openVault(backupStorage)
    assert.equal(backup.manager.unlock(PASSWORD), true)
    const notes = makeEntry('c', 'notes')
    notes.tags = ['Personal']
    backup.manager.saveEntry(notes)

    const result = source.manager.importMerge(backupStorage.read(VAULT_PATH), PASSWORD)
    assert.equal(result.success, true)
    const tags = source.manager.getData()?.entries.map((entry) => [entry.site, entry.tags])
    assert.deepEqual(tags, [
      ['mail', ['Work']],
      ['notes', ['Personal']]
    ])
  })

  it('erases the vault and allows a new master password', () => {
    const { manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('a', 'mail'))
    manager.erase()
    assert.equal(manager.exists(), false)
    assert.equal(manager.isLocked(), true)
    assert.equal(manager.unlock(PASSWORD), false)
    manager.init('a different password')
    assert.equal(manager.unlock('a different password'), true)
    assert.equal(manager.getData()?.entries.length, 0)
  })

  it('does not merge a backup from a different master password', () => {
    const current = openVault()
    current.manager.init(PASSWORD)
    current.manager.saveEntry(makeEntry('a', 'mail'))

    const other = openVault()
    other.manager.init('a different password')
    other.manager.saveEntry(makeEntry('b', 'bank'))

    const result = current.manager.importMerge(other.storage.read(VAULT_PATH), PASSWORD)
    assert.equal(result.success, false)
    assert.equal(current.manager.getData()?.entries.length, 1)
  })

  it('moves a deleted entry into the trash and keeps the password out of the public view', () => {
    const { storage, manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))

    const deleted = manager.deleteEntry('1')
    assert.equal(deleted.success, true)
    assert.equal(manager.getData()?.entries.length, 0)
    assert.equal(manager.getData()?.trash[0].accounts[0].password, 'secret')

    const pub = toPublicVaultData(manager.getData())
    assert.equal(pub?.trash[0].site, 'mail')
    assert.equal(pub?.trash[0].url, 'https://mail.example')
    assert.deepEqual(pub?.trash[0].usernames, ['user'])
    assert.equal(JSON.stringify(pub?.trash).includes('secret'), false)

    const reopened = openVault(storage)
    assert.equal(reopened.manager.unlock(PASSWORD), true)
    assert.equal(reopened.manager.getData()?.trash[0].accounts[0].password, 'secret')
  })

  it('restores a trashed entry and can purge it', () => {
    const { manager } = openVault()
    manager.init(PASSWORD)
    manager.saveEntry(makeEntry('1', 'mail'))
    manager.deleteEntry('1')

    const restored = manager.restoreEntry('1')
    assert.equal(restored.success, true)
    assert.equal(manager.getData()?.trash.length, 0)
    assert.equal(manager.getData()?.entries[0].accounts[0].password, 'secret')
    assert.equal(manager.getData()?.entries[0].deletedAt, undefined)

    manager.deleteEntry('1')
    const purged = manager.purgeEntry('1')
    assert.equal(purged.success, true)
    assert.equal(manager.getData()?.entries.length, 0)
    assert.equal(manager.getData()?.trash.length, 0)
  })

  it('loads a vault saved before trash existed', () => {
    const migrated = migrateVaultData({
      version: 1,
      entries: [{ id: '1', site: 'mail', username: 'user', password: 'secret' }]
    })
    assert.equal(migrated.trash.length, 0)
    assert.equal(migrated.entries[0].accounts[0].password, 'secret')
  })
})
