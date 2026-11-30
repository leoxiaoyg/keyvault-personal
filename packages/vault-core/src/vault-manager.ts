import { SecurityManager } from './crypto'
import { VaultStore } from './vault-store'
import { VaultData, VaultEntry } from './types'
import { HEADER_LENGTH, parseVaultFile } from './vault-format'
import { migrateEntry, migrateVaultData } from './migrate'

export class VaultManager {
  constructor(
    private readonly store: VaultStore,
    private readonly security: SecurityManager
  ) {}

  public exists(): boolean {
    return this.store.exists()
  }

  public init(password: string): void {
    this.store.init(password)
  }

  public unlock(password: string): boolean {
    return this.store.load(password)
  }

  public lock(): void {
    this.security.lock()
    this.store.clearCache()
  }

  public erase(): void {
    this.security.lock()
    this.store.removeFile()
  }

  public isLocked(): boolean {
    return this.security.isLocked()
  }

  public getData(): VaultData | null {
    if (this.security.isLocked()) return null
    return this.store.getData()
  }

  public saveEntry(entry: VaultEntry): { success: boolean; error?: string } {
    if (this.security.isLocked()) return { success: false, error: 'Locked' }

    const data = this.store.getData()
    if (!data) return { success: false, error: 'No data' }

    const normalized = migrateEntry(entry)
    if (!normalized.id || !normalized.site) {
      return { success: false, error: 'Invalid entry' }
    }

    const index = data.entries.findIndex((e) => e.id === normalized.id)
    if (index > -1) {
      data.entries[index] = normalized
    } else {
      data.entries.push(normalized)
    }
    data.trash = (data.trash || []).filter((entry) => entry.id !== normalized.id)

    this.store.save()
    return { success: true }
  }

  public deleteEntry(id: string): { success: boolean; error?: string } {
    if (this.security.isLocked()) return { success: false, error: 'Locked' }

    const data = this.store.getData()
    if (!data) return { success: false, error: 'No data' }

    const index = data.entries.findIndex((entry) => entry.id === id)
    if (index < 0) return { success: false, error: 'Not found' }

    const [entry] = data.entries.splice(index, 1)
    data.trash = data.trash || []
    data.trash = data.trash.filter((item) => item.id !== id)
    data.trash.unshift({ ...entry, deletedAt: Date.now() })
    this.store.save()
    return { success: true }
  }

  public restoreEntry(id: string): { success: boolean; error?: string } {
    if (this.security.isLocked()) return { success: false, error: 'Locked' }

    const data = this.store.getData()
    if (!data) return { success: false, error: 'No data' }

    const index = (data.trash || []).findIndex((entry) => entry.id === id)
    if (index < 0) return { success: false, error: 'Not found' }

    const [entry] = data.trash.splice(index, 1)
    const restored = { ...entry, updatedAt: Date.now() }
    delete restored.deletedAt
    const existing = data.entries.findIndex((item) => item.id === restored.id)
    if (existing > -1) {
      data.entries[existing] = restored
    } else {
      data.entries.push(restored)
    }
    this.store.save()
    return { success: true }
  }

  public purgeEntry(id: string): { success: boolean; error?: string } {
    if (this.security.isLocked()) return { success: false, error: 'Locked' }

    const data = this.store.getData()
    if (!data) return { success: false, error: 'No data' }

    const before = (data.trash || []).length
    data.trash = (data.trash || []).filter((entry) => entry.id !== id)
    if (data.trash.length === before) return { success: false, error: 'Not found' }
    this.store.save()
    return { success: true }
  }

  public importMerge(buffer: Buffer, password: string): { success: boolean; addedCount?: number; error?: string } {
    if (this.security.isLocked()) {
      return { success: false, error: 'Locked' }
    }

    let backupKey: Buffer | null = null
    try {
      if (buffer.length < HEADER_LENGTH) {
        throw new Error('Invalid backup file')
      }

      const { salt, iv, authTag, encrypted } = parseVaultFile(buffer)
      backupKey = this.security.deriveKey(password, salt)
      const decrypted = this.security.decryptWithKey(backupKey, encrypted, iv, authTag)
      let parsed: unknown
      try {
        parsed = JSON.parse(decrypted)
      } catch {
        throw new Error('Invalid backup file')
      }

      const importedData = migrateVaultData(parsed)
      const currentData = this.store.getData()

      if (!currentData) {
        throw new Error('No current data to merge into')
      }

      let addedCount = 0
      importedData.entries.forEach((impEntry) => {
        const exists = currentData.entries.find(
          (e) =>
            e.site.toLowerCase() === impEntry.site.toLowerCase() &&
            e.url.toLowerCase() === impEntry.url.toLowerCase()
        )
        if (!exists) {
          currentData.entries.push(impEntry)
          addedCount++
        }
      })

      if (addedCount > 0) {
        this.store.save()
      }

      return { success: true, addedCount }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Import failed'
      if (message.includes('Unsupported state') || message.includes('authenticate')) {
        return {
          success: false,
          error: 'Failed to decrypt backup. It might have a different master password.'
        }
      }
      return { success: false, error: message }
    } finally {
      backupKey?.fill(0)
    }
  }

  public getFilePath(): string {
    return this.store.getFilePath()
  }
}
