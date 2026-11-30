import { useState, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface PasswordFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoFocus?: boolean
  required?: boolean
  className?: string
  trailing?: ReactNode
}

export function PasswordField({ value, onChange, placeholder, autoFocus, required, className, trailing }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="flex items-center gap-1">
      <input
        type={visible ? 'text' : 'password'}
        value={value}
        required={required}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={event => onChange(event.target.value)}
        className={`${className ?? ''} min-w-0 flex-1`}
      />
      <button
        type="button"
        onClick={() => setVisible(current => !current)}
        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center text-slate-500"
        aria-label={visible ? '隐藏密码' : '显示密码'}
        aria-pressed={visible}
      >
        {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
      </button>
      {trailing}
    </div>
  )
}
