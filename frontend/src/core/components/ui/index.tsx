import { type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, forwardRef, useId, useLayoutEffect, useRef, useState } from 'react'
import { X, Eye, EyeOff, Search } from 'lucide-react'
import clsx from 'clsx'

// ─── Button ──────────────────────────────────────────────────────────────────
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: ReactNode
}
export function Button({ variant = 'primary', size = 'md', loading, icon, children, className, disabled, ...props }: ButtonProps) {
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
    outline: 'btn border border-light-border dark:border-dark-border text-gray-600 dark:text-gray-300 hover:border-primary-500 hover:text-primary-500 px-4 py-2 text-sm'
  }[variant]
  const sizeClass = { sm: 'px-3 py-1.5 text-sm', md: '', lg: 'px-5 py-2.5 text-base' }[size]
  return (
    <button className={clsx(variantClass, size !== 'md' && sizeClass, className)}
      aria-busy={!!loading} disabled={disabled || loading} {...props}>
      {loading ? <Spinner size="sm" /> : icon}{children}
    </button>
  )
}

// ─── Input ────────────────────────────────────────────────────────────────────
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string; error?: string; icon?: ReactNode; hint?: string
}
export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, icon, hint, className, id, ...props }, ref) => {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <div className="w-full min-w-0">
      {label && <label htmlFor={fieldId} className="label">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none">{icon}</span>}
        <input id={fieldId} ref={ref} aria-invalid={!!error} aria-label={!label ? props.placeholder : undefined} aria-describedby={error ? fieldId + '-error' : hint ? fieldId + '-hint' : undefined} className={clsx('input', icon && 'pl-9', error && 'border-danger-500 focus:border-danger-500', className)} {...props} />
      </div>
      {hint && !error && <p id={fieldId + '-hint'} className="mt-1 text-xs text-gray-400">{hint}</p>}
      {error && <p role="alert" id={fieldId + '-error'} className="mt-1 text-xs text-danger-400">{error}</p>}
    </div>
  )
})
Input.displayName = 'Input'

// ─── Textarea ─────────────────────────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string; error?: string
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ label, error, className, id, ...props }, ref) => {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <div className="w-full min-w-0">
      {label && <label htmlFor={fieldId} className="label">{label}</label>}
      <textarea id={fieldId} ref={ref} aria-invalid={!!error} aria-describedby={error ? fieldId + '-error' : undefined} className={clsx('input resize-y', error && 'border-danger-500', className)} {...props} />
      {error && <p role="alert" id={fieldId + '-error'} className="mt-1 text-xs text-danger-400">{error}</p>}
    </div>
  )
})
Textarea.displayName = 'Textarea'

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string; error?: string; allowEmpty?: boolean; options: { value: string; label: string }[]
}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ label, error, options, allowEmpty = true, className, id, ...props }, ref) => {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <div className="w-full min-w-0">
      {label && <label htmlFor={fieldId} className="label">{label}</label>}
      <select id={fieldId} ref={ref} aria-invalid={!!error} aria-describedby={error ? fieldId + '-error' : undefined} className={clsx('input cursor-pointer', className)} {...props}>
        {allowEmpty && !options.some(o => o.value === '') && <option value="">Selecione...</option>}
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p role="alert" id={fieldId + '-error'} className="mt-1 text-xs text-danger-400">{error}</p>}
    </div>
  )
})
Select.displayName = 'Select'

// ─── Badge ────────────────────────────────────────────────────────────────────
interface BadgeProps { children: ReactNode; color?: string; className?: string }
export function Badge({ children, color = '#3B82F6', className }: BadgeProps) {
  return (
    <span className={clsx('badge bg-light-hover dark:bg-dark-hover', className)}>
      <span className="dot" style={{ backgroundColor: color }} />{children}
    </span>
  )
}

const tones = ['#3473cf', '#9461cc', '#188465', '#bc6d26', '#bd5371']

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const words = name.trim().split(/\s+/)
  const initials = (words[0][0] ?? '') + (words.length > 1 ? words[words.length - 1][0] : '')
  const color = tones[(name.charCodeAt(0) || 0) % tones.length]
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' }
  return (
    <span aria-hidden="true" className={clsx('rounded-full grid place-items-center uppercase font-semibold shrink-0', sizes[size], className)}
      style={{ backgroundColor: color + '24', color: 'var(--ink)' }}>
      {initials}
    </span>
  )
}

export function PasswordInput({ label, ...props }: InputProps) {
  const [shown, setShown] = useState(false)
  return (
    <div className="relative">
      <Input {...props} label={label} className="pr-12" type={shown ? 'text' : 'password'} />
      <button type="button" className="icon-button absolute top-[1.85rem] right-1"
        aria-label={(shown ? 'Ocultar ' : 'Mostrar ') + label?.toLowerCase()} onClick={() => setShown(!shown)}>
        {shown ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </div>
  )
}

export function SearchInput({ placeholder, value, onChange }: {
  placeholder: string; value: string; onChange: (value: string) => void
}) {
  return <Input type="search" aria-label={placeholder} placeholder={placeholder} icon={<Search size={17} />}
    value={value} onChange={e => onChange(e.target.value)} />
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'w-3.5 h-3.5 border', md: 'w-5 h-5 border-2', lg: 'w-8 h-8 border-2' }
  return <span role="status" aria-label="Carregando" className={clsx('inline-block animate-spin rounded-full border-gray-300 dark:border-gray-600 border-t-primary-500', s[size])} />
}

// ─── Modal ────────────────────────────────────────────────────────────────────
interface ModalProps { open: boolean; onClose: () => void; title?: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' }
export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useLayoutEffect(() => {
    const node = dialog.current
    if (!open || !node) return
    const opener = document.activeElement
    node.showModal()
    node.querySelector<HTMLElement>('input:not([disabled]), select:not([disabled]), [data-initial-focus]')?.focus()
    return () => {
      node.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [open])

  if (!open) return null
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }
  return (
    <dialog ref={dialog} aria-labelledby={heading}
      className={clsx('card !m-auto p-0 w-[calc(100%-1.5rem)] max-h-[90dvh] overflow-y-auto', widths[size])}
      onCancel={event => { event.preventDefault(); onClose() }}>
      <div className="flex items-center justify-between px-4 sm:px-5 py-3 gap-2 border-b border-light-border dark:border-dark-border">
        <h2 id={heading}>{title}</h2>
        <button type="button" aria-label="Fechar" onClick={onClose} className="icon-button"><X size={18} /></button>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </dialog>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon: ReactNode; title: string; description?: string; action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-9 text-center">
      <div className="text-gray-300 dark:text-gray-600 mb-4">{icon}</div>
      <h3 className="text-base font-semibold text-gray-600 dark:text-gray-300 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-400 mb-5 max-w-xs">{description}</p>}
      {action}
    </div>
  )
}
