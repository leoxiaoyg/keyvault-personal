import { useState } from 'react'
import { Copy, Eye, EyeOff, ExternalLink, Hash, Key, User, X } from 'lucide-react'
import { VaultEntry } from '@keyvault/core'
import { PHONE_DETAIL_ACTIONS } from '@renderer/phone/contract'

interface EntryDetailDialogProps {
  entry: VaultEntry
  fullscreen?: boolean
  onClose: () => void
  onCopy: (text: string) => void
  onEdit?: () => void
  onTrash?: () => void
}

export function EntryDetailDialog({ entry, fullscreen, onClose, onCopy, onEdit, onTrash }: EntryDetailDialogProps) {
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({})

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm md:items-center md:p-4" data-phone-fullscreen={fullscreen ? '' : undefined}>
      <div className="flex h-full w-full flex-col overflow-hidden bg-slate-900 shadow-2xl md:h-auto md:max-h-[90vh] md:max-w-2xl md:rounded-2xl md:border md:border-slate-800">
        <div className="flex shrink-0 items-start justify-between border-b border-slate-800 bg-slate-900/50 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6 md:py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold md:text-xl">{entry.site}</h2>
            {entry.url && (
              <a
                href={entry.url.startsWith('http') ? entry.url : `https://${entry.url}`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 flex items-center gap-1 truncate text-xs text-blue-400 hover:underline"
              >
                <ExternalLink className="h-3 w-3 shrink-0" />
                {entry.url}
              </a>
            )}
          </div>
          <button onClick={onClose} className="shrink-0 p-2 text-slate-500 hover:text-slate-50" aria-label="关闭详情">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 md:p-6">
          {entry.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {entry.tags.map(tag => (
                <span key={tag} className="rounded-full bg-blue-500/10 px-2.5 py-1 text-xs text-blue-400">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {entry.accounts.map(account => {
            const isVisible = visiblePasswords[account.id] ?? false
            return (
              <section key={account.id} className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                <div className="flex items-center gap-2 font-semibold text-slate-200">
                  <User className="h-4 w-4 text-slate-500" />
                  {account.username}
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">Password</div>
                    <div className="break-all font-mono text-sm text-slate-200">
                      {isVisible ? account.password : '••••••••••••'}
                    </div>
                  </div>
                  <button
                    onClick={() => setVisiblePasswords(prev => ({ ...prev, [account.id]: !isVisible }))}
                    className="rounded p-2 text-slate-500 hover:bg-slate-800 hover:text-slate-50"
                    aria-label={isVisible ? '隐藏密码' : '显示密码'}
                  >
                    {isVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => onCopy(account.password)}
                    className="rounded p-2 text-slate-500 hover:bg-slate-800 hover:text-slate-50"
                    aria-label="复制密码"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>

                {account.bindings.map(binding => (
                  <div key={binding.id} className="flex items-start gap-2 rounded border border-slate-800/70 bg-slate-900/60 p-2 text-sm">
                    <span className="flex shrink-0 items-center gap-1 text-slate-500">
                      <Hash className="h-3 w-3" /> {binding.label || '绑定'}
                    </span>
                    <span className="min-w-0 flex-1 break-all text-slate-300">{binding.value}</span>
                    <button onClick={() => onCopy(binding.value)} className="shrink-0 p-1 text-slate-600 hover:text-slate-50" aria-label="复制绑定">
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>
                ))}

                {account.notes && (
                  <div className="whitespace-pre-wrap rounded border border-dashed border-slate-800 p-2 text-sm text-slate-400">
                    {account.notes}
                  </div>
                )}
              </section>
            )
          })}
        </div>

        <div className="flex shrink-0 gap-3 border-t border-slate-800 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          {onEdit && onTrash ? (
            <>
              <button type="button" onClick={onEdit} className="min-h-11 flex-1 rounded-lg bg-slate-800 font-semibold text-slate-50">
                {PHONE_DETAIL_ACTIONS[0]}
              </button>
              <button type="button" onClick={onTrash} className="min-h-11 flex-1 rounded-lg bg-red-700 font-semibold text-white">
                {PHONE_DETAIL_ACTIONS[1]}
              </button>
            </>
          ) : (
            <button onClick={onClose} className="ml-auto min-h-[44px] rounded-lg bg-slate-800 px-5 py-2.5 font-semibold hover:bg-slate-700">
              关闭
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
