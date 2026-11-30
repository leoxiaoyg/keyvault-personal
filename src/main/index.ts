import { app, BrowserWindow, ipcMain, clipboard, dialog, Menu, Tray, nativeImage } from 'electron'
import path from 'path'
import fs from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { vaultManager } from './vault-instance'
import { VaultEntry } from '../common/types'
import { exportPaperBackup } from './paper-backup'
import { PaperBackupFormat, toPublicVaultData } from '@keyvault/core'
import { AppSettings, CloseBehavior, SkinId, getAppSettings, saveAppSettings, skinBackground } from './app-settings'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let isQuitting = false

function getTrayIconPath(): string {
  const packagedPath = path.join(process.resourcesPath, 'icon.ico')
  return app.isPackaged ? packagedPath : path.join(__dirname, '../../resources/icon.ico')
}

function showMainWindow(): void {
  if (!mainWindow || mainWindow.isDestroyed()) return
  mainWindow.show()
  mainWindow.focus()
}

function createTray(): void {
  if (tray) return
  const icon = nativeImage.createFromPath(getTrayIconPath())
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon)
  tray.setToolTip('KeyVault Personal')
  tray.on('click', showMainWindow)
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '显示窗口', click: showMainWindow },
      { type: 'separator' },
      {
        label: '退出程序',
        click: () => {
          isQuitting = true
          app.quit()
        }
      }
    ])
  )
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    backgroundColor: skinBackground(getAppSettings().skin),
    autoHideMenuBar: true,
    icon:
      process.platform === 'linux'
        ? path.join(__dirname, '../../resources/icon.png')
        : app.isPackaged
          ? path.join(process.resourcesPath, 'icon.ico')
          : path.join(__dirname, '../../resources/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
    setImmediate(createTray)
  })

  mainWindow.on('close', (event) => {
    if (isQuitting) {
      lockVault()
      return
    }

    if (getAppSettings().closeBehavior === 'tray') {
      event.preventDefault()
      lockVault()
      mainWindow?.hide()
      return
    }

    isQuitting = true
    lockVault()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  if (process.platform === 'win32') {
    app.setAppUserModelId('com.keyvault.personal')
  }

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  ipcMain.handle('vault:exists', () => vaultManager.exists())

  ipcMain.handle('vault:init', (_, password: string) => {
    try {
      vaultManager.init(password)
      return { success: true }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Init failed'
      return { success: false, error: message }
    }
  })

  ipcMain.handle('vault:unlock', (_, password: string) => {
    const success = vaultManager.unlock(password)
    return { success }
  })

  ipcMain.handle('vault:lock', () => {
    lockVault()
    return { success: true }
  })

  ipcMain.handle('vault:erase', () => {
    try {
      vaultManager.erase()
      return { success: true }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Erase failed'
      return { success: false, error: message }
    }
  })

  ipcMain.handle('vault:get-data', () => toPublicVaultData(vaultManager.getData()))

  ipcMain.handle('vault:save-entry', (_, entry: VaultEntry) => vaultManager.saveEntry(entry))

  ipcMain.handle('vault:delete-entry', (_, id: string) => vaultManager.deleteEntry(id))

  ipcMain.handle('vault:restore-entry', (_, id: string) => vaultManager.restoreEntry(id))

  ipcMain.handle('vault:purge-entry', (_, id: string) => vaultManager.purgeEntry(id))

  ipcMain.handle('vault:export', async () => {
    if (!mainWindow) return { success: false, error: 'No window' }
    if (vaultManager.isLocked()) return { success: false, error: 'Locked' }

    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'Export Vault Backup',
      defaultPath: 'KeyVault_Backup.kvault',
      filters: [{ name: 'KeyVault Files', extensions: ['kvault'] }]
    })

    if (canceled || !filePath) {
      return { success: false, cancelled: true }
    }

    try {
      fs.copyFileSync(vaultManager.getFilePath(), filePath)
      return { success: true }
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Export failed'
      return { success: false, error: message }
    }
  })

  ipcMain.handle('vault:import', async (_, password: string) => {
    if (!mainWindow || vaultManager.isLocked()) {
      return { success: false, error: 'Locked or no window' }
    }
    if (typeof password !== 'string') {
      return { success: false, error: 'Password is required' }
    }

    const { filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: 'Import Vault Backup',
      filters: [{ name: 'KeyVault Files', extensions: ['kvault'] }],
      properties: ['openFile']
    })

    if (!filePaths || filePaths.length === 0) {
      return { success: false, cancelled: true }
    }

    try {
      const buffer = fs.readFileSync(filePaths[0])
      return vaultManager.importMerge(buffer, password)
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Import failed'
      return { success: false, error: message }
    }
  })

  ipcMain.handle('vault:export-paper-backup', async (_, format: PaperBackupFormat) => {
    if (!mainWindow) return { success: false, error: 'No window' }
    if (vaultManager.isLocked()) return { success: false, error: 'Locked' }
    return exportPaperBackup(mainWindow, vaultManager.getData(), format)
  })

  ipcMain.handle('app:get-version', () => app.getVersion())

  ipcMain.handle('settings:get', () => getAppSettings())

  ipcMain.handle('settings:set-close-behavior', (_, closeBehavior: CloseBehavior): AppSettings => {
    return saveAppSettings({ closeBehavior })
  })

  ipcMain.handle('settings:set-skin', (_, skin: SkinId): AppSettings => {
    const next = saveAppSettings({ skin })
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setBackgroundColor(skinBackground(next.skin))
    }
    return next
  })

  ipcMain.handle('clipboard:copy', (_, text: string) => {
    clipboard.writeText(text)
    setTimeout(() => {
      if (clipboard.readText() === text) {
        clipboard.clear()
      }
    }, 30000)
    return true
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

function lockVault(): void {
  vaultManager.lock()
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('vault:locked-event')
  }
}

app.on('before-quit', () => {
  isQuitting = true
  lockVault()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
