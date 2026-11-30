import { Lock, Plus, Search } from 'lucide-react'
import type { VaultEntry } from '@keyvault/core'
import {
  PHONE_BOTTOM_PRIMARY,
  PHONE_EMPTY_SHOWS_PRIMARY,
  PHONE_HEADER_ACTIONS,
  PHONE_MISSING_ADDRESS,
  PHONE_MORE_ACTIONS,
  PHONE_MORE_LABEL,
  PHONE_SEARCH_PLACEHOLDER,
  emptyLabel,
  toPhoneListRow
} from '@renderer/phone/contract'

interface PhoneHomeProps {
  search: string
  onSearch: (value: string) => void
  tags: string[]
  selectedTag: string
  onSelectTag: (tag: string) => void
  entries: VaultEntry[]
  filtering: boolean
  moreOpen: boolean
  skinOpen: boolean
  skin: 'paper' | 'night'
  onLock: () => void
  onAdd: () => void
  onOpen: (entry: VaultEntry) => void
  onMore: (open: boolean) => void
  onSkin: (open: boolean) => void
  onPickSkin: (skin: 'paper' | 'night') => void
  onAction: (action: (typeof PHONE_MORE_ACTIONS)[number]) => void
  versionLabel: string
}

export function PhoneHome({
  search,
  onSearch,
  tags,
  selectedTag,
  onSelectTag,
  entries,
  filtering,
  moreOpen,
  skinOpen,
  skin,
  onLock,
  onAdd,
  onOpen,
  onMore,
  onSkin,
  onPickSkin,
  onAction,
  versionLabel
}: PhoneHomeProps) {
  return (
    <div className="flex h-full min-h-0 flex-col bg-slate-950">
      <header className="flex min-h-14 shrink-0 items-center justify-between border-b border-slate-800 px-4 py-2">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold">KeyVault</h1>
          {versionLabel ? <p className="text-xs text-slate-500">{versionLabel}</p> : null}
        </div>
        <button type="button" onClick={onLock} className="flex min-h-11 min-w-11 items-center justify-center" aria-label={PHONE_HEADER_ACTIONS[0]}>
          <Lock className="h-5 w-5" />
        </button>
      </header>

      <div className="shrink-0 px-4 py-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={event => onSearch(event.target.value)}
            placeholder={PHONE_SEARCH_PLACEHOLDER}
            className="h-11 w-full rounded-lg border border-slate-800 bg-slate-900 pl-10 pr-3 text-base outline-none"
          />
        </div>
      </div>

      {tags.length > 0 && (
        <div className="shrink-0 overflow-x-auto px-4 pb-3">
          <div className="flex w-max gap-2">
            <button
              type="button"
              onClick={() => onSelectTag('')}
              className={`min-h-11 rounded-full px-3 text-sm ${selectedTag ? 'bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'}`}
            >
              全部
            </button>
            {tags.map(tag => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag(tag)}
                className={`min-h-11 rounded-full px-3 text-sm ${selectedTag.toLowerCase() === tag.toLowerCase() ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'}`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {entries.length === 0 ? (
          <p className="flex flex-1 items-center justify-center px-4 text-center text-sm text-slate-500">{emptyLabel(filtering)}</p>
        ) : (
          <ul className="divide-y divide-slate-800 border-y border-slate-800">
            {entries.map(entry => {
              const row = toPhoneListRow(entry)
              return (
                <li key={row.id}>
                  <button type="button" onClick={() => onOpen(entry)} className="w-full px-4 py-3 text-left">
                    <span className="block truncate font-semibold">{row.site}</span>
                    <span className="mt-1 block truncate text-sm text-slate-500">{row.address || PHONE_MISSING_ADDRESS}</span>
                    <span className="mt-1 block truncate text-sm text-slate-500">{row.usernameLabel}</span>
                    {row.tags.length > 0 && (
                      <span className="mt-2 block truncate text-xs text-slate-500">{row.tags.join(' · ')}</span>
                    )}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {PHONE_EMPTY_SHOWS_PRIMARY ? <button type="button" onClick={onAdd}>{PHONE_BOTTOM_PRIMARY}</button> : null}
      </main>

      <footer className="flex shrink-0 items-center gap-3 border-t border-slate-800 px-4 py-3">
        <button type="button" onClick={() => onMore(true)} className="min-h-11 flex-1 rounded-lg bg-slate-800 font-semibold text-slate-50">
          {PHONE_MORE_LABEL}
        </button>
        <button type="button" onClick={onAdd} className="min-h-11 flex-1 rounded-lg bg-blue-600 font-semibold text-white">
          <Plus className="mr-1 inline h-4 w-4" />
          {PHONE_BOTTOM_PRIMARY}
        </button>
      </footer>

      {moreOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/80" data-phone-fullscreen="sheet">
          <div className="w-full bg-slate-900 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <h2 className="text-lg font-semibold">{PHONE_MORE_LABEL}</h2>
              <button type="button" onClick={() => onMore(false)} className="min-h-11 px-2" aria-label="关闭更多">
                关闭
              </button>
            </div>
            <ul className="divide-y divide-slate-800">
              {PHONE_MORE_ACTIONS.map(action => (
                <li key={action}>
                  <button
                    type="button"
                    className="min-h-11 w-full px-4 text-left"
                    onClick={() => {
                      if (action === '皮肤') {
                        onMore(false)
                        onSkin(true)
                        return
                      }
                      onMore(false)
                      onAction(action)
                    }}
                  >
                    {action}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {skinOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/80" data-phone-fullscreen="">
          <div className="w-full bg-slate-900 p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">皮肤</h2>
              <button type="button" onClick={() => onSkin(false)} className="min-h-11 px-2" aria-label="关闭皮肤">
                关闭
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" onClick={() => onPickSkin('paper')} className={`min-h-11 rounded-lg border px-3 ${skin === 'paper' ? 'border-blue-600' : 'border-slate-800'}`} aria-pressed={skin === 'paper'}>
                纸白
              </button>
              <button type="button" onClick={() => onPickSkin('night')} className={`min-h-11 rounded-lg border px-3 ${skin === 'night' ? 'border-blue-600' : 'border-slate-800'}`} aria-pressed={skin === 'night'}>
                夜色
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
