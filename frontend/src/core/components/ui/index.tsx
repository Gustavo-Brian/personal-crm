import { type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, forwardRef, useId, useEffect } from 'react'
import { X } from 'lucide-react'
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
  const sizeClass = { sm: 'px-3 py-1.5 text-xs', md: '', lg: 'px-5 py-2.5 text-base' }[size]
  return (
    <button className={clsx(variantClass, size !== 'md' && sizeClass, 'disabled:opacity-40 disabled:cursor-not-allowed', className)}
      disabled={disabled || loading} {...props}>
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
    <div className="w-full">
      {label && <label htmlFor={fieldId} className="label">{label}</label>}
      <div className="relative">
        {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 pointer-events-none">{icon}</span>}
        <input id={fieldId} ref={ref} className={clsx('input', icon && 'pl-9', error && 'border-danger-500 focus:border-danger-500', className)} {...props} />
      </div>
      {hint && !error && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
      {error && <p className="mt-1 text-xs text-danger-400">{error}</p>}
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
    <div className="w-full">
      {label && <label htmlFor={fieldId} className="label">{label}</label>}
      <textarea id={fieldId} ref={ref} className={clsx('input resize-none', error && 'border-danger-500', className)} {...props} />
      {error && <p className="mt-1 text-xs text-danger-400">{error}</p>}
    </div>
  )
})
Textarea.displayName = 'Textarea'

// ─── Select ───────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string; error?: string; options: { value: string; label: string }[]
}
export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ label, error, options, className, id, ...props }, ref) => {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  return (
    <div className="w-full">
      {label && <label htmlFor={fieldId} className="label">{label}</label>}
      <select id={fieldId} ref={ref} className={clsx('input appearance-none cursor-pointer', className)} {...props}>
        {!options.some(o => o.value === '') && <option value="">Selecione...</option>}
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error && <p className="mt-1 text-xs text-danger-400">{error}</p>}
    </div>
  )
})
Select.displayName = 'Select'

// ─── Badge ────────────────────────────────────────────────────────────────────
interface BadgeProps { children: ReactNode; color?: string; className?: string }
export function Badge({ children, color = '#3B82F6', className }: BadgeProps) {
  return (
    <span className={clsx('badge', className)}
      style={{ backgroundColor: color + '18', color, border: `1px solid ${color}35` }}>
      {children}
    </span>
  )
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
const AVATAR_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444', '#06B6D4', '#F97316', '#EC4899']

export function Avatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  const initials = name.split(' ').filter(Boolean).map(n => n[0]).slice(0, 2).join('').toUpperCase()
  const color = AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length]
  const sizes = { sm: 'w-7 h-7 text-xs', md: 'w-9 h-9 text-sm', lg: 'w-12 h-12 text-base', xl: 'w-16 h-16 text-xl' }
  return (
    <div className={clsx('rounded-xl flex items-center justify-center font-semibold flex-shrink-0', sizes[size], className)}
      style={{ backgroundColor: color + '18', color, border: `1.5px solid ${color}35` }}>
      {initials}
    </div>
  )
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const s = { sm: 'w-3.5 h-3.5 border', md: 'w-5 h-5 border-2', lg: 'w-8 h-8 border-2' }
  return <div className={clsx('animate-spin rounded-full border-gray-300 dark:border-gray-600 border-t-primary-500', s[size])} />
}

// ─── Modal ────────────────────────────────────────────────────────────────────
interface ModalProps { open: boolean; onClose: () => void; title?: string; children: ReactNode; size?: 'sm' | 'md' | 'lg' }
export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [open, onClose])

  if (!open) return null
  const widths = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in" />
      <div className={clsx('relative w-full card shadow-2xl animate-scale-in flex flex-col', widths[size], 'max-h-[90vh]')}
        onClick={e => e.stopPropagation()}>
        {title && (
          <div className="flex items-center justify-between px-6 py-4 border-b border-light-border dark:border-dark-border flex-shrink-0">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">{title}</h2>
            <button onClick={onClose} className="btn-ghost p-1.5 -mr-1.5 rounded-lg"><X size={16} /></button>
          </div>
        )}
        <div className="overflow-y-auto flex-1 px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon: ReactNode; title: string; description?: string; action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center animate-fade-in">
      <div className="text-gray-300 dark:text-gray-600 mb-4">{icon}</div>
      <h3 className="text-base font-semibold text-gray-600 dark:text-gray-300 mb-1">{title}</h3>
      {description && <p className="text-sm text-gray-400 mb-5 max-w-xs">{description}</p>}
      {action}
    </div>
  )
}
