import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export function AppointmentTime({ value }: { value: string }) {
  const date = parseISO(value)
  return (
    <time dateTime={value} className="tint rounded-xl w-14 shrink-0 text-center py-2">
      <span className="block text-lg leading-5 font-bold">{format(date, 'dd')}</span>
      <span className="block text-xs font-semibold uppercase">{format(date, 'MMM', { locale: ptBR })}</span>
      <span className="sr-only">{format(date, ' yyyy')}</span>
    </time>
  )
}
