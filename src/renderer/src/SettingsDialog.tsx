import { useEffect, useState } from 'react'
import { Settings, X } from 'lucide-react'
import { SkinId, applySkin, readStoredSkin } from '@renderer/skin'

type CloseBehavior = 'exit' | 'tray'

interface SettingsDialogProps {
  onClose: () => void
  onErase: () => void
  native?: boolean
}

export function SettingsDialog({ onClose, onErase, native = false }: SettingsDialogProps) {
  const [closeBehavior, setCloseBehavior] = useState<CloseBehavior>('exit')
  const [skin, setSkin] = useState<SkinId>(readStoredSkin)
  const [saving, setSaving] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (native) {
      setSaving(false)
      return
    }
    void window.api.getSettings()
      .then(settings => {
        setCloseBehavior(settings.closeBehavior)
        setSkin(settings.skin)
        applySkin(settings.skin)
        setSaving(false)
      })
      .catch(() => {
        setError('读取设置失败')
        setSaving(false)
      })
  }, [native])

  const updateCloseBehavior = async (value: CloseBehavior) => {
    setCloseBehavior(value)
    setSaving(true)
    setError('')
    try {
      await window.api.setCloseBehavior(value)
    } catch {
      setError('保存设置失败')
    } finally {
      setSaving(false)
    }
  }

  const updateSkin = async (value: SkinId) => {
    setSkin(value)
    applySkin(value)
    setSaving(true)
    setError('')
    try {
      await window.api.setSkin(value)
    } catch {
      setError('保存设置失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm md:items-center md:p-4" data-phone-fullscreen={native ? '' : undefined}>
      <div className="w-full overflow-hidden bg-slate-900 shadow-2xl md:max-w-lg md:rounded-2xl md:border md:border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6 md:py-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-blue-500" />
            <h2 className="text-lg font-bold">设置</h2>
          </div>
          <button onClick={onClose} className="p-2 text-slate-500 hover:text-slate-50" aria-label="关闭设置">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-4 p-4 md:p-6">
          {!native && <>
          <div>
            <h3 className="font-semibold text-slate-200">皮肤</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => void updateSkin('paper')}
              className={`rounded-xl border p-3 text-left ${skin === 'paper' ? 'border-blue-600' : 'border-slate-800'}`}
              aria-pressed={skin === 'paper'}
            >
              <span className="block h-10 rounded-lg border" style={{ background: '#ffffff', borderColor: '#d7dee7' }} />
              <span className="mt-2 block text-sm font-semibold">纸白</span>
            </button>
            <button
              type="button"
              onClick={() => void updateSkin('night')}
              className={`rounded-xl border p-3 text-left ${skin === 'night' ? 'border-blue-600' : 'border-slate-800'}`}
              aria-pressed={skin === 'night'}
            >
              <span className="block h-10 rounded-lg border" style={{ background: '#020617', borderColor: '#334155' }} />
              <span className="mt-2 block text-sm font-semibold">夜色</span>
            </button>
          </div>
          <div>
            <h3 className="font-semibold text-slate-200">点击关闭按钮时</h3>
            <p className="mt-1 text-sm text-slate-500">最小化到托盘后，保险库会自动锁定。</p>
          </div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 hover:border-slate-700">
            <input
              type="radio"
              name="close-behavior"
              className="mt-1 accent-blue-600"
              checked={closeBehavior === 'exit'}
              onChange={() => void updateCloseBehavior('exit')}
            />
            <span>
              <span className="block font-semibold">退出程序</span>
              <span className="mt-1 block text-sm text-slate-500">关闭窗口后完全退出 KeyVault。</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 hover:border-slate-700">
            <input
              type="radio"
              name="close-behavior"
              className="mt-1 accent-blue-600"
              checked={closeBehavior === 'tray'}
              onChange={() => void updateCloseBehavior('tray')}
            />
            <span>
              <span className="block font-semibold">最小化到系统托盘</span>
              <span className="mt-1 block text-sm text-slate-500">关闭窗口后保留托盘图标，点击托盘图标可重新打开。</span>
            </span>
          </label>
          {saving && <p className="text-xs text-slate-600">正在保存…</p>}
          {error && <p className="text-sm text-red-400">{error}</p>}
          </>}
          <div className="rounded-xl border border-red-950 p-4">
            <h3 className="font-semibold text-red-300">清除全部数据</h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">删除全部条目和主密码，回到重新设置主密码的状态。清除前会再确认一次。</p>
            <button
              type="button"
              onClick={onErase}
              className="mt-3 min-h-11 rounded-lg border border-red-800 px-4 font-semibold text-red-300"
            >
              清除全部数据
            </button>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-800 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
          <button onClick={onClose} className="min-h-[44px] rounded-lg bg-slate-800 px-5 py-2.5 font-semibold hover:bg-slate-700">
            完成
          </button>
        </div>
      </div>
    </div>
  )
}
