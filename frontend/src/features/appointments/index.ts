import { CalendarCheck } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import AppointmentsPage from './pages/AppointmentsPage'

export const appointmentsFeature: FeatureConfig = {
  id: 'appointments',
  label: 'Compromissos',
  icon: CalendarCheck,
  path: '/appointments',
  order: 4,
  routes: [{ path: '/appointments', element: AppointmentsPage }],
}

export { appointmentsApi } from './api'
export type { Appointment, AppointmentRequest } from './types'
