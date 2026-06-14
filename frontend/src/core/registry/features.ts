import type { FeatureConfig } from './types'

import { dashboardFeature } from '../../features/dashboard'
import { contactsFeature } from '../../features/contacts'
import { groupsFeature } from '../../features/groups'
import { appointmentsFeature } from '../../features/appointments'

export const FEATURES: FeatureConfig[] = [
  dashboardFeature,
  contactsFeature,
  groupsFeature,
  appointmentsFeature,
].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

export const NAV_FEATURES = FEATURES.filter(f => f.sidebar !== false)
