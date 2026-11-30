import { RotateCcw, Trash2, X } from 'lucide-react'
import type { TrashItem } from '@keyvault/core'

interface TrashDialogProps {
  items: TrashItem[]
  fullscreen?: boolean
  onClose: () => void
  onRestore: (id: string) => void
  onPurge: (item: TrashItem) => void
}

export function TrashDialog({ items, fullscreen, onClose, onRestore, onPurge }: TrashDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm md:items-center md:p-4" data-phone-fullscreen={fullscreen ? '' : undefined}>
      <div
        className="flex max-h-[90vh] w-full flex-col overflow-hidden bg-slate-900 shadow-2xl md:max-w-lg md:rounded-2xl md:border md:border-slate-800"
        role="dialog"
        aria-modal="true"
        aria-labelledby="trash-title"
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6 md:py-4">
          <h2 id="trash-title" className="text-lg font-semibold">
            回收站
          </h2>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-50" aria-label="关闭回收站">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">回收站是空的</p>
          ) : (
            <ul className="divide-y divide-slate-800 border-y border-slate-800">
              {items.map(item => (
                <li key={item.id} className="flex items-start gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.site}</p>
                    <p className="mt-1 truncate text-sm text-slate-500">{item.url || '未填写地址'}</p>
                    <p className="mt-1 truncate text-sm text-slate-500">
                      {item.usernames.filter(Boolean).join('、') || '未填写用户名'}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => onRestore(item.id)}
                      className="rounded-lg p-2 text-blue-500 hover:bg-slate-800"
                      aria-label={`还原 ${item.site}`}
                      title="还原"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPurge(item)}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-red-500"
                      aria-label={`彻底删除 ${item.site}`}
                      title="彻底删除"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
