import type { FeatureConfig } from './types'

import { dashboardFeature } from '../../features/dashboard'
import { contactsFeature } from '../../features/contacts'
import { groupsFeature } from '../../features/groups'
import { appointmentsFeature } from '../../features/appointments'
import { specialDatesFeature } from '../../features/special-dates'
import { importsFeature } from '../../features/imports'

export const FEATURES: FeatureConfig[] = [
  dashboardFeature,
  contactsFeature,
  groupsFeature,
  appointmentsFeature,
  specialDatesFeature,
  importsFeature,
].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

export const NAV_FEATURES = FEATURES.filter(f => f.sidebar !== false)
