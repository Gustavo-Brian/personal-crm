import { describe, expect, it } from 'vitest'

import { mapBackendGroup, toBackendGroupPayload } from './api'

describe('groups api mapping', () => {
  it('maps backend groups into the frontend model', () => {
    const group = mapBackendGroup({
      id: 8,
      name: 'Clients',
      description: 'Active accounts',
      colorHex: '#10B981',
      createdAt: '2026-06-10T12:00:00',
      updatedAt: '2026-06-11T12:00:00',
    }, 4)

    expect(group).toEqual({
      id: 8,
      name: 'Clients',
      description: 'Active accounts',
      color: '#10B981',
      contactCount: 4,
      createdAt: '2026-06-10T12:00:00',
    })
  })

  it('trims names and sends the backend color field', () => {
    expect(toBackendGroupPayload({
      name: '  Mentors  ',
      description: '  Career contacts  ',
      color: '#8B5CF6',
    })).toEqual({
      name: 'Mentors',
      description: 'Career contacts',
      colorHex: '#8B5CF6',
    })
  })

  it('normalizes empty optional fields', () => {
    expect(toBackendGroupPayload({
      name: 'Friends',
      description: '   ',
      color: '',
    })).toEqual({
      name: 'Friends',
      description: null,
      colorHex: '#3B82F6',
    })
  })
})
