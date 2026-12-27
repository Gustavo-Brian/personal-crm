import apiClient from '../../core/api/client'
import type { DashboardTotals, PersonalDate } from './types'

export const dashboardApi = {
  totals: () => apiClient.get<{ totals: DashboardTotals }>('/dashboard/summary')
    .then(response => response.data.totals),
  dates: () => apiClient.get<PersonalDate[]>('/dashboard/important-dates')
    .then(response => response.data),
}
