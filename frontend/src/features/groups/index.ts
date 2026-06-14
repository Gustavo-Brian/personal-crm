import { Tags } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import GroupsPage from './pages/GroupsPage'

export const groupsFeature: FeatureConfig = {
  id:    'groups',
  label: 'Agrupamentos',
  icon:  Tags,
  path:  '/groups',
  order: 3,
  routes: [{ path: '/groups', element: GroupsPage }],
}

export { groupsApi } from './api'
export { useGroups } from './hooks'
export type { Group } from './types'
