import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarCheck, CalendarHeart, Clock, Tags, Users } from 'lucide-react'
import { Button, Spinner } from '../../../core/components/ui'
import { appointmentsApi } from '../../appointments/api'
import { dashboardApi } from '../api'
import { DateList } from './DateList'

async function loadHome() {
  const [totals, appointments, dates] = await Promise.all([
    dashboardApi.totals(), appointmentsApi.upcoming(), dashboardApi.dates(),
  ])
  return { totals, appointments, dates }
}

export default function DashboardPage() {
  const [data, setData] = useState<Awaited<ReturnType<typeof loadHome>>>()
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    loadHome().then(result => { if (active) setData(result) })
      .catch(() => { if (active) setError(true) })
    return () => { active = false }
  }, [])

  if (error) return (
    <div role="alert" className="space-y-3 text-center">
      <p>Não foi possível carregar o início.</p>
      <Button onClick={() => window.location.reload()}>Tentar novamente</Button>
    </div>
  )
  if (!data) return <Spinner size="lg" />

  const { totals, appointments, dates } = data
  return (
    <div className="space-y-5 animate-fade-in">
      <header>
        <h1 className="text-xl font-bold">Início</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 first-letter:uppercase">
          {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </header>
      <div className="grid grid-cols-2 gap-3">
        {[
          { title: 'Contatos', count: totals.contacts, icon: Users, path: '/contacts' },
          { title: 'Grupos', count: totals.groups, icon: Tags, path: '/groups' },
        ].map(({ title, count, icon: Icon, path }) => (
          <Link key={path} to={path} className="card p-4 flex items-center justify-between hover:border-primary-500">
            <div><p className="text-sm">{title}</p><p className="text-2xl font-bold">{count}</p></div>
            <Icon className="text-primary-500" size={22} />
          </Link>
        ))}
      </div>
      {!totals.contacts && (
        <div className="card p-4 flex flex-wrap items-center gap-3 text-sm">
          <p className="flex-1 min-w-48">Comece cadastrando uma pessoa ou importe sua agenda.</p>
          <Link className="btn-secondary" to="/contacts/import">Importar</Link>
          <Link className="btn-primary" to="/contacts/new">Novo contato</Link>
        </div>
      )}
      <div className="grid lg:grid-cols-2 gap-4">
        <section className="card p-5 space-y-3 min-w-0">
          <h2 className="flex items-center gap-2 font-semibold"><CalendarCheck size={18} className="text-primary-500" />Próximos compromissos</h2>
          {appointments.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400">Nenhum compromisso agendado.</p>}
          <ul className="divide-y divide-light-border dark:divide-dark-border">
            {appointments.slice(0, 5).map(item => (
              <li key={item.id} className="py-3 break-words">
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <Clock size={14} />{format(parseISO(item.startsAt), "dd MMM yyyy 'às' HH:mm", { locale: ptBR })}
                </p>
                {item.contactName && <p className="text-sm">{item.contactName}</p>}
              </li>
            ))}
          </ul>
          <Link className="inline-block text-sm font-semibold text-primary-600 dark:text-primary-400" to="/agenda">Abrir agenda →</Link>
        </section>
        <section className="card p-5 space-y-3 min-w-0">
          <h2 className="flex items-center gap-2 font-semibold"><CalendarHeart size={18} className="text-primary-500" />Aniversários e datas importantes</h2>
          <DateList dates={dates.slice(0, 5)} />
          <Link className="inline-block text-sm font-semibold text-primary-600 dark:text-primary-400" to="/agenda/dates">Ver todas as datas →</Link>
        </section>
      </div>
    </div>
  )
}
