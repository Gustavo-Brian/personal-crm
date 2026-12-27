import { CalendarCheck } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import AgendaPage, { agendaTabs } from './pages/AgendaPage'

export const appointmentsFeature: FeatureConfig = {
  id: 'appointments',
  label: 'Agenda',
  icon: CalendarCheck,
  path: '/agenda',
  order: 4,
  routes: agendaTabs.map(({ path }) => ({ path, element: AgendaPage })),
}

export { appointmentsApi } from './api'
export type { Appointment, AppointmentRequest } from './types'
