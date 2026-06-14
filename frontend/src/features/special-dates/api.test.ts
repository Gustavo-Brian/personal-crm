import { describe, expect, it } from 'vitest'

import {
  daysUntil,
  mapSpecialDate,
  normalizeBackendDate,
} from './api'

describe('special dates api mapping', () => {
  it('normalizes Java LocalDate arrays when needed', () => {
    expect(normalizeBackendDate([2030, 6, 12])).toBe('2030-06-12')
    expect(normalizeBackendDate('2030-12-25')).toBe('2030-12-25')
  })

  it('calculates remaining days from a local reference date', () => {
    expect(daysUntil('2030-06-12', new Date(2030, 5, 10, 18, 30))).toBe(2)
    expect(daysUntil('2030-06-10', new Date(2030, 5, 10, 8, 0))).toBe(0)
  })

  it('maps backend special dates into the frontend model', () => {
    const mapped = mapSpecialDate({
      code: 'VALENTINES_DAY',
      title: "Valentine's Day",
      date: '2030-06-12',
      category: 'RELATIONSHIP',
    }, [{
      id: 4,
      associationId: 10,
      fullName: 'Ana Costa',
      firstName: 'Ana',
      phone: '31999990000',
    }], new Date(2030, 5, 10))

    expect(mapped).toMatchObject({
      key: 'dia_namorados',
      code: 'VALENTINES_DAY',
      name: 'Dia dos Namorados',
      date: '2030-06-12',
      type: 'RELATIONSHIP',
      daysUntil: 2,
      isToday: false,
      contacts: [{
        id: 4,
        associationId: 10,
        fullName: 'Ana Costa',
        firstName: 'Ana',
        phone: '31999990000',
      }],
    })
  })
})
