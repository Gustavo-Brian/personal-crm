import { Download } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import ImportPage from './pages/ImportPage'

export const importsFeature: FeatureConfig = {
  id: 'imports',
  label: 'Importar',
  icon: Download,
  path: '/import',
  order: 6,
  routes: [{ path: '/import', element: ImportPage }],
}
