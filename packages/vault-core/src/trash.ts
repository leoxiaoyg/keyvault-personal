import { PublicVaultData, TrashItem, VaultData, VaultEntry } from './types'

export function toTrashItem(entry: VaultEntry): TrashItem {
  return {
    id: entry.id,
    site: entry.site,
    url: entry.url,
    usernames: (entry.accounts || []).map((account) => account.username || ''),
    deletedAt: entry.deletedAt || entry.updatedAt
  }
}

export function toPublicVaultData(data: VaultData | null): PublicVaultData | null {
  if (!data) return null
  return {
    version: data.version,
    entries: data.entries,
    trash: (data.trash || []).map(toTrashItem)
  }
}
