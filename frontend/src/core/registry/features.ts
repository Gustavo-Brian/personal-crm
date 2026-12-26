import type { FeatureConfig } from './types'

import { dashboardFeature } from '../../features/dashboard'
import { contactsFeature } from '../../features/contacts'
import { groupsFeature } from '../../features/groups'
import { appointmentsFeature } from '../../features/appointments'
import { User } from 'lucide-react'
import CredentialsPage from '../../features/auth/pages/CredentialsPage'

export const FEATURES: FeatureConfig[] = [
  dashboardFeature,
  contactsFeature,
  groupsFeature,
  appointmentsFeature,
  {
    id: 'profile',
    label: 'Perfil',
    icon: User,
    path: '/credentials',
    order: 5,
    routes: [{ path: '/credentials', element: CredentialsPage }],
  },
].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
