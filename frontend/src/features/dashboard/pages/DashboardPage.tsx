import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowRight, Plus } from 'lucide-react'
import { useAuth } from '../../auth/hooks'
import { AppointmentTime } from '../../appointments/AppointmentTime'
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
  const { user } = useAuth()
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
    <div className="space-y-7 sm:space-y-9">
      <header className="page-heading">
        <div>
          <p className="muted first-letter:uppercase mb-1.5">{format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
          <h1>Olá, {user?.name.split(' ')[0]}</h1>
        </div>
        <Link className="btn-primary" to="/contacts/new"><Plus size={17} />Novo contato</Link>
      </header>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-y border-light-border dark:border-dark-border py-4">
        {totals.contacts ? <>
          <Link to="/contacts" className="inline-flex items-center gap-1 min-h-7 hover:underline"><strong>{totals.contacts}</strong> <span className="muted">{totals.contacts === 1 ? 'contato' : 'contatos'}</span></Link>
          <Link to="/groups" className="inline-flex items-center gap-1 min-h-7 hover:underline"><strong>{totals.groups}</strong> <span className="muted">{totals.groups === 1 ? 'grupo' : 'grupos'}</span></Link>
        </> : <p>Já tem uma lista de contatos?</p>}
        <Link to="/contacts/import" className="inline-flex items-center min-h-7 font-semibold accent hover:underline sm:ml-auto">Importar contatos</Link>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,20rem),1fr))] gap-7 xl:gap-10 items-start">
        <section className="min-w-0">
          <h2 className="mb-4">Próximos compromissos</h2>
          {appointments.length === 0 && <p className="muted">Nenhum compromisso agendado.</p>}
          <ul className="row-list">
            {appointments.slice(0, 5).map(item => (
              <li key={item.id} className="flex gap-4 items-center py-4 first:pt-1">
                <AppointmentTime value={item.startsAt} />
                <div className="min-w-0">
                  <p className="font-semibold text-[0.96rem]">{item.title}</p>
                  <p className="mt-1 muted">{format(parseISO(item.startsAt), 'HH:mm')}{item.contactName && ' · ' + item.contactName}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link className="mt-3 min-h-7 inline-flex items-center gap-2 font-semibold accent hover:underline" to="/agenda">Abrir agenda <ArrowRight size={15} /></Link>
        </section>
        <section className="card p-5 min-w-0">
          <h2 className="mb-1">Aniversários e datas importantes</h2>
          <DateList dates={dates.slice(0, 5)} />
          <Link className="mt-3 min-h-7 inline-flex items-center gap-2 font-semibold accent hover:underline" to="/agenda/dates">Ver todas as datas <ArrowRight size={15} /></Link>
        </section>
      </div>
    </div>
  )
}
