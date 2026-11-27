export interface Binding {
  id: string
  label: string
  value: string
}

export interface Account {
  id: string
  username: string
  password: string
  bindings: Binding[]
  notes: string
}

export interface VaultEntry {
  id: string
  site: string
  url: string
  accounts: Account[]
  category: string
  tags: string[]
  createdAt: number
  updatedAt: number
  deletedAt?: number
}

export interface VaultData {
  version: number
  entries: VaultEntry[]
  trash: VaultEntry[]
}

export interface TrashItem {
  id: string
  site: string
  url: string
  usernames: string[]
  deletedAt: number
}

export interface PublicVaultData {
  version: number
  entries: VaultEntry[]
  trash: TrashItem[]
}

export interface AppState {
  isLocked: boolean
  hasVault: boolean
}
