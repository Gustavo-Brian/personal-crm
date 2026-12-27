import { Contact2 } from 'lucide-react'

export function Brand() {
  return (
    <div className="flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <span className="w-9 h-9 rounded-xl bg-primary-500 text-white grid place-items-center">
        <Contact2 size={21} aria-hidden />
      </span>
      Personal CRM
    </div>
  )
}
