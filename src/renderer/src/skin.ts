import { Capacitor, registerPlugin } from '@capacitor/core'
import { statusBarIconTone } from '@renderer/phone/contract'

export type SkinId = 'night' | 'paper'

export const SKIN_STORAGE_KEY = 'keyvault-skin'

interface SystemChromePlugin {
  apply(options: { skin: SkinId; iconTone: 'dark' | 'light' }): Promise<void>
}

const SystemChrome = registerPlugin<SystemChromePlugin>('SystemChrome')

export function applySkin(skin: SkinId): void {
  document.documentElement.dataset.skin = skin
  localStorage.setItem(SKIN_STORAGE_KEY, skin)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', skin === 'night' ? '#020617' : '#f4f7fb')
  if (Capacitor.getPlatform() === 'android') {
    void SystemChrome.apply({ skin, iconTone: statusBarIconTone(skin) }).catch(() => {})
  }
}

export function readStoredSkin(): SkinId {
  return localStorage.getItem(SKIN_STORAGE_KEY) === 'night' ? 'night' : 'paper'
}
