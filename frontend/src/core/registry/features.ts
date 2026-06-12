import type { FeatureConfig } from './types'

import { dashboardFeature } from '../../features/dashboard'

export const FEATURES: FeatureConfig[] = [
  dashboardFeature,
].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

export const NAV_FEATURES = FEATURES.filter(f => f.sidebar !== false)
