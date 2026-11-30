export type Shell = 'phone' | 'desktop'

export interface QueryEntry {
  site: string
  url: string
  tags?: string[]
  accounts: Array<{
    username: string
    notes: string
    password?: string
    bindings: Array<{ label: string; value: string }>
  }>
}

export interface PhoneSourceEntry extends QueryEntry {
  id: string
}

export const PHONE_HEADER_ACTIONS = ['锁定'] as const
export const PHONE_SEARCH_PLACEHOLDER = '搜索站点、用户名'
export const PHONE_BOTTOM_FIXED = true
export const PHONE_BOTTOM_PRIMARY = '添加'
export const PHONE_MORE_LABEL = '更多'
export const PHONE_MORE_ACTIONS = ['导入备份', '导出备份', '回收站', '皮肤', '设置'] as const

export function creationPasswordCheck(password: string, confirm: string): 'empty' | 'confirm-empty' | 'mismatch' | 'ok' {
  if (!password) return 'empty'
  if (!confirm) return 'confirm-empty'
  if (password !== confirm) return 'mismatch'
  return 'ok'
}
export const PHONE_DETAIL_ACTIONS = ['编辑', '移入回收站'] as const
export const PHONE_INPUT_FONT_PX = 16
export const PHONE_EMPTY = '还没有条目'
export const PHONE_NO_MATCH = '没有匹配的条目'
export const PHONE_MISSING_ADDRESS = '未填写地址'
export const PHONE_MISSING_USERNAME = '未填写用户名'
export const PHONE_EMPTY_SHOWS_PRIMARY = false

export function resolveShell(native: boolean): Shell {
  return native ? 'phone' : 'desktop'
}

export function resolveShellSafe(readNative: () => boolean): Shell {
  try {
    return resolveShell(readNative())
  } catch {
    return 'desktop'
  }
}

export function matchesQuery(entry: QueryEntry, search: string, tag: string): boolean {
  const needle = search.toLowerCase()
  const tags = entry.tags || []
  const tagMatch = !tag || tags.some(item => item.toLowerCase() === tag.toLowerCase())
  const siteMatch = entry.site.toLowerCase().includes(needle) || entry.url.toLowerCase().includes(needle)
  const accountMatch = entry.accounts.some(account =>
    account.username.toLowerCase().includes(needle) ||
    account.notes.toLowerCase().includes(needle) ||
    account.bindings.some(binding =>
      binding.label.toLowerCase().includes(needle) || binding.value.toLowerCase().includes(needle)
    )
  )
  return tagMatch && (siteMatch || accountMatch)
}

export function toPhoneListRow(entry: PhoneSourceEntry) {
  let address = PHONE_MISSING_ADDRESS
  if (entry.url) {
    try {
      address = new URL(entry.url.startsWith('http') ? entry.url : `https://${entry.url}`).hostname
    } catch {
      address = entry.url
    }
  }
  const usernames = entry.accounts.map(account => account.username).filter(Boolean)
  return {
    id: entry.id,
    site: entry.site,
    address,
    usernames,
    usernameLabel: usernames.join('、') || PHONE_MISSING_USERNAME,
    tags: entry.tags || []
  }
}

export function openRow(id: string): string {
  return id
}

export function emptyLabel(filtering: boolean): string {
  return filtering ? PHONE_NO_MATCH : PHONE_EMPTY
}

export function editorAfterCancel(): 'close-without-save' {
  return 'close-without-save'
}

export function editorAfterSave(success: boolean): 'close' | 'stay' {
  return success ? 'close' : 'stay'
}

export function confirmGate(confirmed: boolean): 'run' | 'skip' {
  return confirmed ? 'run' : 'skip'
}

export function exportCancelled(cancelled: boolean): 'silent' | 'report' {
  return cancelled ? 'silent' : 'report'
}

export function moreChoice(action: string): 'open-trash' | string {
  return action === '回收站' ? 'open-trash' : action
}

export function skinStore(native: boolean): 'local-only' | 'local-and-desktop' {
  return native ? 'local-only' : 'local-and-desktop'
}

export function trashRow(item: { id: string; site: string; url: string; usernames: string[]; password?: string }) {
  return {
    id: item.id,
    site: item.site,
    url: item.url,
    usernames: item.usernames
  }
}

export function restoreCall(id: string): string {
  return `restore:${id}`
}

export const BACK_EXIT_HINT = '再次点击退出程序'
export const BACK_EXIT_WINDOW_MS = 2000

export function appVersionLabel(version: string): string {
  const text = version.trim()
  return text ? `版本 ${text}` : ''
}

export function decideBack(hasOverlay: boolean, armedAt: number, now: number): 'close-overlay' | 'hint' | 'exit' {
  if (hasOverlay) return 'close-overlay'
  if (armedAt > 0 && now - armedAt <= BACK_EXIT_WINDOW_MS) return 'exit'
  return 'hint'
}

export function shouldLockOnBackground(pickingFile: boolean): boolean {
  return !pickingFile
}

export function keyboardOverlap(innerHeight: number, visualHeight: number, visualOffsetTop: number): number {
  return Math.max(0, Math.round(innerHeight - visualHeight - visualOffsetTop))
}

export function phoneBottomInset(navigationBottom: number, keyboardOverlapPx: number): number {
  return Math.max(0, navigationBottom, keyboardOverlapPx)
}

export function statusBarIconTone(skin: 'paper' | 'night'): 'dark' | 'light' {
  return skin === 'night' ? 'light' : 'dark'
}

export interface PhonePads {
  padTop: number
  padBottom: number
}

export function phonePads(
  screenHeight: number,
  windowHeight: number,
  webHeight: number,
  webTop: number,
  statusBar: number,
  navigationBar: number,
  keyboard: number
): PhonePads {
  const statusOverlap = Math.max(0, statusBar - Math.max(0, webTop))
  const webBottom = webTop + webHeight
  const windowLifted = screenHeight - windowHeight > 80
  const navOverlap = windowLifted ? 0 : Math.max(0, webBottom - (windowHeight - Math.max(0, navigationBar)))
  let bottom = navOverlap
  if (!windowLifted && keyboard > 0) {
    bottom = Math.max(bottom, webBottom - (windowHeight - keyboard))
  }
  const minContent = 160
  if (webHeight > 0 && statusOverlap + bottom > webHeight - minContent) {
    bottom = Math.max(0, webHeight - statusOverlap - minContent)
  }
  return { padTop: statusOverlap, padBottom: bottom }
}

export function fieldScrollDelta(
  fieldTop: number,
  fieldBottom: number,
  viewTop: number,
  viewBottom: number,
  margin: number
): number {
  if (fieldBottom > viewBottom - margin) return fieldBottom - (viewBottom - margin)
  if (fieldTop < viewTop + margin) return fieldTop - (viewTop + margin)
  return 0
}
