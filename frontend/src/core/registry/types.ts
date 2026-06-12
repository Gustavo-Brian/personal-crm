import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'

export interface RouteConfig {
  path: string
  element: ComponentType
}

export interface FeatureConfig {
  id:       string
  label:    string
  icon:     LucideIcon
  path:     string
  routes:   RouteConfig[]
  /** Aparece na navegação? Default: true */
  sidebar?: boolean
  order?:   number
}
