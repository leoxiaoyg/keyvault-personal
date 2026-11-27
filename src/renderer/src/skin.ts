export type SkinId = 'night' | 'paper'

export const SKIN_STORAGE_KEY = 'keyvault-skin'

export function applySkin(skin: SkinId): void {
  document.documentElement.dataset.skin = skin
  localStorage.setItem(SKIN_STORAGE_KEY, skin)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', skin === 'night' ? '#020617' : '#f4f7fb')
}

export function readStoredSkin(): SkinId {
  return localStorage.getItem(SKIN_STORAGE_KEY) === 'night' ? 'night' : 'paper'
}
