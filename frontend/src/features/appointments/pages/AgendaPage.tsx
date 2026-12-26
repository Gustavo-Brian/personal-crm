import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Spinner } from '../../../core/components/ui'
import { dashboardApi } from '../../dashboard/api'
import type { PersonalDate } from '../../dashboard/types'
import { DateList } from '../../dashboard/pages/DateList'
import SpecialDatesPage from '../../special-dates/pages/SpecialDatesPage'
import AppointmentsPage from './AppointmentsPage'

function PersonalDates() {
  const [dates, setDates] = useState<PersonalDate[]>()
  const [error, setError] = useState(false)
  useEffect(() => {
    dashboardApi.dates().then(setDates).catch(() => setError(true))
  }, [])

  if (error) return <p role="alert">Não foi possível carregar as datas. <button className="underline" onClick={() => window.location.reload()}>Tentar novamente</button></p>
  if (!dates) return <Spinner />
  return (
    <section className="card p-5 space-y-3">
      <h2 className="font-semibold">Aniversários e datas importantes</h2>
      <p className="text-sm text-gray-500 dark:text-gray-400">Próximas ocorrências. Gerencie as datas na <Link className="underline" to="/contacts">ficha de cada contato</Link>.</p>
      <DateList dates={dates} />
    </section>
  )
}

export const agendaTabs = [
  { path: '/agenda', label: 'Compromissos', page: AppointmentsPage },
  { path: '/agenda/dates', label: 'Datas', page: PersonalDates },
  { path: '/agenda/celebrations', label: 'Celebrações', page: SpecialDatesPage },
]

export default function AgendaPage() {
  const { pathname } = useLocation()
  const Page = agendaTabs.find(tab => tab.path === pathname.replace(/\/$/, ''))?.page ?? AppointmentsPage
  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold">Agenda</h1>
      <nav aria-label="Agenda" className="flex flex-wrap gap-2">
        {agendaTabs.map(({ path, label }) => (
          <NavLink key={path} end to={path} className={({ isActive }) =>
            `rounded-xl px-3 py-2 text-xs font-semibold ${isActive ? 'bg-primary-500 text-white' : 'bg-light-hover dark:bg-dark-hover'}`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <Page />
    </div>
  )
}
