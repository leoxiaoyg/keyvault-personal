import fs from 'fs'
import path from 'path'
import { app } from 'electron'

export type CloseBehavior = 'exit' | 'tray'
export type SkinId = 'night' | 'paper'

export interface AppSettings {
  closeBehavior: CloseBehavior
  skin: SkinId
}

const DEFAULT_SETTINGS: AppSettings = { closeBehavior: 'exit', skin: 'paper' }

export function skinBackground(skin: SkinId): string {
  return skin === 'night' ? '#020617' : '#f4f7fb'
}

function settingsPath(): string {
  return path.join(app.getPath('userData'), 'settings.json')
}

export function getAppSettings(): AppSettings {
  try {
    const parsed = JSON.parse(fs.readFileSync(settingsPath(), 'utf8')) as Partial<AppSettings>
    return {
      closeBehavior: parsed.closeBehavior === 'tray' ? 'tray' : 'exit',
      skin: parsed.skin === 'night' ? 'night' : 'paper'
    }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveAppSettings(patch: Partial<AppSettings>): AppSettings {
  const current = getAppSettings()
  const next: AppSettings = {
    closeBehavior:
      patch.closeBehavior === 'tray' ? 'tray' : patch.closeBehavior === 'exit' ? 'exit' : current.closeBehavior,
    skin: patch.skin === 'night' ? 'night' : patch.skin === 'paper' ? 'paper' : current.skin
  }
  fs.mkdirSync(path.dirname(settingsPath()), { recursive: true })
  fs.writeFileSync(settingsPath(), JSON.stringify(next, null, 2), 'utf8')
  return next
}
