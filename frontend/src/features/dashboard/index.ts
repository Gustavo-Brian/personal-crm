import { LayoutDashboard } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import DashboardPage from './pages/DashboardPage'

export const dashboardFeature: FeatureConfig = {
  id:     'dashboard',
  label:  'Início',
  icon:   LayoutDashboard,
  path:   '/dashboard',
  order:  1,
  routes: [{ path: '/dashboard', element: DashboardPage }],
}

export { dashboardApi } from './api'
export type { DashboardTotals, PersonalDate } from './types'
