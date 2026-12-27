import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Avatar } from '../../../core/components/ui'
import { Cake, CalendarHeart } from 'lucide-react'
import type { PersonalDate } from '../types'

export function DateList({ dates }: { dates: PersonalDate[] }) {
  if (!dates.length) return <p className="text-sm text-gray-500 dark:text-gray-400">Nenhuma data próxima.</p>
  return (
    <ul className="row-list">
      {dates.map(date => {
        const birthday = date.importantDateType === 'BIRTHDAY'
        const Icon = birthday ? Cake : CalendarHeart
        return (
          <li key={date.sourceId}>
            <Link to={`/contacts/${date.contactId}`} className="flex items-center gap-2 sm:gap-3 py-4 hover:text-primary-500">
              <Avatar name={date.contactName} />
              <div className="min-w-0 flex-1 break-words">
                <p className="text-sm font-semibold">{date.contactName}</p>
                <p className="flex items-center gap-1 mt-1 text-xs muted"><Icon size={14} className={birthday ? 'text-pink-500' : 'accent'} />{birthday ? 'Aniversário' : date.title}</p>
              </div>
              <time className="text-sm font-medium shrink-0" dateTime={date.eventDate}>
                {format(parseISO(date.eventDate), 'dd MMM', { locale: ptBR })}
              </time>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
