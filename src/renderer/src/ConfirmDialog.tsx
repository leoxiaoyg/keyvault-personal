import type { ReactNode } from 'react'

interface ConfirmDialogProps {
  title: string
  body: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  extra?: ReactNode
  tone?: 'danger' | 'primary'
}

export function ConfirmDialog({ title, body, confirmLabel, onCancel, onConfirm, extra, tone = 'danger' }: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/80 md:items-center md:p-4" data-phone-fullscreen="">
      <form
        className="w-full bg-slate-900 p-4 shadow-2xl md:max-w-md md:rounded-2xl md:border md:border-slate-800 md:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onSubmit={event => {
          event.preventDefault()
          onConfirm()
        }}
      >
        <h2 id="confirm-title" className="text-lg font-semibold">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">{body}</p>
        {extra}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] flex-1 rounded-lg bg-slate-800 font-semibold text-slate-50"
          >
            取消
          </button>
          <button
            type="submit"
            className={`min-h-[44px] flex-1 rounded-lg font-semibold text-white ${tone === 'primary' ? 'bg-blue-600' : 'bg-red-700'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
