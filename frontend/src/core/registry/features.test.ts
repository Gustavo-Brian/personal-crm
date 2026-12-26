import { expect, it } from 'vitest'
import { FEATURES } from './features'

it('exposes only five destinations and keeps imports and dates inside their parent sections', () => {
  expect(FEATURES.map(feature => feature.label)).toEqual(['Início', 'Contatos', 'Grupos', 'Agenda', 'Perfil'])
  const routes = FEATURES.flatMap(feature => feature.routes.map(route => route.path))
  expect(new Set(routes).size).toBe(routes.length)
  expect(FEATURES[1].routes.map(route => route.path)).toContain('/contacts/import')
  expect(FEATURES[3].routes.map(route => route.path)).toEqual(['/agenda', '/agenda/dates', '/agenda/celebrations'])
  expect(routes).not.toContain('/import')
})
