import { CalendarHeart } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import SpecialDatesPage from './pages/SpecialDatesPage'

export const specialDatesFeature: FeatureConfig = {
  id: 'special-dates',
  label: 'Celebrações',
  icon: CalendarHeart,
  path: '/special-dates',
  order: 5,
  routes: [{ path: '/special-dates', element: SpecialDatesPage }],
}

export { specialDatesApi } from './api'
export { SPECIAL_DATE_CATALOG } from './types'
export type { SpecialDate } from './types'
