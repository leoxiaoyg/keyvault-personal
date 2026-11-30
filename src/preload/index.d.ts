import { ElectronAPI } from '@electron-toolkit/preload'
import { IVaultApi, PaperBackupFormat, PaperBackupResult } from '@keyvault/core'

type DesktopVaultApi = IVaultApi & {
  exportPaperBackup?: (options: { format: PaperBackupFormat }) => Promise<PaperBackupResult>
  getVersion: () => Promise<string>
  getSettings: () => Promise<{ closeBehavior: 'exit' | 'tray'; skin: 'night' | 'paper' }>
  setCloseBehavior: (closeBehavior: 'exit' | 'tray') => Promise<{ closeBehavior: 'exit' | 'tray'; skin: 'night' | 'paper' }>
  setSkin: (skin: 'night' | 'paper') => Promise<{ closeBehavior: 'exit' | 'tray'; skin: 'night' | 'paper' }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: DesktopVaultApi
  }
}

export {}
