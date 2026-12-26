import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Cake, CalendarHeart } from 'lucide-react'
import type { PersonalDate } from '../types'

export function DateList({ dates }: { dates: PersonalDate[] }) {
  if (!dates.length) return <p className="text-sm text-gray-500 dark:text-gray-400">Nenhuma data próxima.</p>
  return (
    <ul className="divide-y divide-light-border dark:divide-dark-border">
      {dates.map(date => {
        const birthday = date.importantDateType === 'BIRTHDAY'
        const Icon = birthday ? Cake : CalendarHeart
        return (
          <li key={date.sourceId}>
            <Link to={`/contacts/${date.contactId}`} className="flex items-center gap-3 py-3 hover:text-primary-500">
              <Icon size={17} className={birthday ? 'text-pink-500' : 'text-primary-500'} />
              <div className="min-w-0 flex-1 break-words">
                <p className="text-sm font-semibold">{date.contactName}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{birthday ? 'Aniversário' : date.title}</p>
              </div>
              <time className="text-sm" dateTime={date.eventDate}>
                {format(parseISO(date.eventDate), 'dd MMM yyyy', { locale: ptBR })}
              </time>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
