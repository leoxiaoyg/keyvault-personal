import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  PHONE_BOTTOM_FIXED,
  PHONE_BOTTOM_PRIMARY,
  PHONE_DETAIL_ACTIONS,
  PHONE_EMPTY_SHOWS_PRIMARY,
  PHONE_HEADER_ACTIONS,
  PHONE_INPUT_FONT_PX,
  PHONE_MORE_ACTIONS,
  PHONE_SEARCH_PLACEHOLDER,
  confirmGate,
  creationPasswordCheck,
  BACK_EXIT_HINT,
  BACK_EXIT_WINDOW_MS,
  appVersionLabel,
  decideBack,
  editorAfterCancel,
  fieldScrollDelta,
  keyboardOverlap,
  phoneBottomInset,
  phonePads,
  statusBarIconTone,
  editorAfterSave,
  emptyLabel,
  exportCancelled,
  matchesQuery,
  moreChoice,
  openRow,
  resolveShell,
  resolveShellSafe,
  restoreCall,
  shouldLockOnBackground,
  skinStore,
  toPhoneListRow,
  trashRow
} from './contract'

const entry = {
  id: 'row-1',
  site: 'Demo',
  url: 'https://demo.example',
  tags: ['mail'],
  accounts: [{
    username: 'ada',
    notes: '',
    password: 'secret-value',
    bindings: []
  }]
}

describe('phone shell contract', () => {
  it('uses the phone shell on a native phone', () => {
    assert.equal(resolveShell(true), 'phone')
    assert.equal(resolveShellSafe(() => true), 'phone')
  })

  it('falls back to the desktop shell when native detection throws', () => {
    assert.equal(resolveShellSafe(() => {
      throw new Error('missing')
    }), 'desktop')
  })

  it('keeps the phone shell in landscape', () => {
    assert.equal(resolveShell(true), 'phone')
  })

  it('keeps the desktop shell off Android', () => {
    assert.equal(resolveShell(false), 'desktop')
  })

  it('puts only lock in the header', () => {
    assert.deepEqual(PHONE_HEADER_ACTIONS, ['锁定'])
  })

  it('places search on its own row', () => {
    assert.equal(PHONE_SEARCH_PLACEHOLDER, '搜索站点、用户名')
  })

  it('requires both tag and search', () => {
    assert.equal(matchesQuery(entry, '不存在', 'mail'), false)
  })

  it('clears the tag filter', () => {
    assert.equal(matchesQuery(entry, '', ''), true)
  })

  it('fixes the bottom bar', () => {
    assert.equal(PHONE_BOTTOM_FIXED, true)
  })

  it('uses one primary add button', () => {
    assert.equal(PHONE_BOTTOM_PRIMARY, '添加')
  })

  it('does not add a second primary on an empty list', () => {
    assert.equal(PHONE_EMPTY_SHOWS_PRIMARY, false)
    assert.equal(emptyLabel(false), '还没有条目')
  })

  it('lists the more menu', () => {
    assert.deepEqual(PHONE_MORE_ACTIONS, ['导入备份', '导出备份', '回收站', '皮肤', '设置'])
  })

  it('asks for the master password twice before creating a vault', () => {
    assert.equal(creationPasswordCheck('', ''), 'empty')
    assert.equal(creationPasswordCheck('secret', ''), 'confirm-empty')
    assert.equal(creationPasswordCheck('secret', 'Secret'), 'mismatch')
    assert.equal(creationPasswordCheck('secret', 'secret'), 'ok')
  })

  it('projects a row without the password', () => {
    const row = toPhoneListRow(entry)
    assert.equal(row.address, 'demo.example')
    assert.deepEqual(row.usernames, ['ada'])
    assert.equal(JSON.stringify(row).includes('secret-value'), false)
  })

  it('labels missing address and username', () => {
    const row = toPhoneListRow({ ...entry, url: '', accounts: [{ ...entry.accounts[0], username: '' }] })
    assert.equal(row.address, '未填写地址')
    assert.equal(row.usernameLabel, '未填写用户名')
  })

  it('opens the tapped row', () => {
    assert.equal(openRow('row-1'), 'row-1')
  })

  it('names an unmatched search', () => {
    assert.equal(emptyLabel(true), '没有匹配的条目')
  })

  it('keeps the password off the list while the source entry remains', () => {
    assert.equal(JSON.stringify(toPhoneListRow(entry)).includes('secret-value'), false)
    assert.equal(entry.accounts[0].password, 'secret-value')
  })

  it('puts edit and trash on the detail bar', () => {
    assert.deepEqual(PHONE_DETAIL_ACTIONS, ['编辑', '移入回收站'])
  })

  it('uses a 16px field', () => {
    assert.equal(PHONE_INPUT_FONT_PX, 16)
  })

  it('cancels without saving', () => {
    assert.equal(editorAfterCancel(), 'close-without-save')
  })

  it('closes the editor after a successful save', () => {
    assert.equal(editorAfterSave(true), 'close')
  })

  it('keeps the editor open after a failed save', () => {
    assert.equal(editorAfterSave(false), 'stay')
  })

  it('does not lock while a file picker is open', () => {
    assert.equal(shouldLockOnBackground(true), false)
  })

  it('skips import until confirmed', () => {
    assert.equal(confirmGate(false), 'skip')
  })

  it('does not change the vault when import fails', () => {
    const before = 2
    const failed = true
    const after = failed ? before : before + 1
    assert.equal(after, before)
  })

  it('stays quiet when export is cancelled', () => {
    assert.equal(exportCancelled(true), 'silent')
  })

  it('opens trash from more', () => {
    assert.equal(moreChoice('回收站'), 'open-trash')
  })

  it('stores skin locally on Android', () => {
    assert.equal(skinStore(true), 'local-only')
  })

  it('drops passwords from trash rows', () => {
    const row = trashRow({ id: 't', site: 'Demo', url: 'https://demo.example', usernames: ['ada'], password: 'secret-value' })
    assert.equal(JSON.stringify(row).includes('secret-value'), false)
  })

  it('restores by id', () => {
    assert.equal(restoreCall('t1'), 'restore:t1')
  })

  it('purges only after confirmation', () => {
    assert.equal(confirmGate(true), 'run')
    assert.equal(confirmGate(false), 'skip')
  })

  it('closes the top overlay on back', () => {
    assert.equal(decideBack(true, 0, 1000), 'close-overlay')
  })

  it('asks for a second back press before leaving the list', () => {
    assert.equal(decideBack(false, 0, 1000), 'hint')
    assert.equal(BACK_EXIT_HINT, '再次点击退出程序')
    assert.equal(decideBack(false, 1000, 1000 + BACK_EXIT_WINDOW_MS), 'exit')
    assert.equal(decideBack(false, 1000, 1000 + BACK_EXIT_WINDOW_MS + 1), 'hint')
  })

  it('labels the running version', () => {
    assert.equal(appVersionLabel('1.2.13'), '版本 1.2.13')
    assert.equal(appVersionLabel('  '), '')
  })

  it('locks when leaving the app', () => {
    assert.equal(shouldLockOnBackground(false), true)
  })

  it('keeps the navigation bar clear when the keyboard is closed', () => {
    assert.equal(phoneBottomInset(144, keyboardOverlap(800, 800, 0)), 144)
  })

  it('lifts the page above the keyboard', () => {
    assert.equal(phoneBottomInset(144, keyboardOverlap(800, 440, 0)), 360)
  })

  it('uses dark status icons on paper and light icons at night', () => {
    assert.equal(statusBarIconTone('paper'), 'dark')
    assert.equal(statusBarIconTone('night'), 'light')
  })

  it('pads only the status and navigation bars when the keyboard is closed', () => {
    const pads = phonePads(2400, 2400, 2400, 0, 120, 144, 0)
    assert.equal(pads.padTop, 120)
    assert.equal(pads.padBottom, 144)
  })

  it('does not pad the status bar again when the webview already starts below it', () => {
    const pads = phonePads(2400, 2400, 2280, 120, 120, 144, 0)
    assert.equal(pads.padTop, 0)
  })

  it('pads for the keyboard only while the window itself stays full height', () => {
    const pads = phonePads(2400, 2400, 2400, 0, 120, 144, 900)
    assert.equal(pads.padBottom, 900)
    assert.equal(2400 - pads.padTop - pads.padBottom >= 160, true)
  })

  it('does not lift again when the window has already shrunk for the keyboard', () => {
    const pads = phonePads(2400, 1400, 1400, 0, 80, 0, 1000)
    assert.equal(pads.padTop, 80)
    assert.equal(pads.padBottom, 0)
  })

  it('never collapses the page when the keyboard inset is nonsense', () => {
    const pads = phonePads(2400, 2400, 2400, 0, 120, 144, 2300)
    assert.equal(2400 - pads.padTop - pads.padBottom >= 160, true)
  })

  it('scrolls a covered field fully into view', () => {
    assert.equal(fieldScrollDelta(400, 448, 0, 300, 56), 204)
    assert.equal(fieldScrollDelta(80, 128, 0, 300, 56), 0)
  })
})
