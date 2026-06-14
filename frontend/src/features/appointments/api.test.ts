import { describe, expect, it } from 'vitest'

import { mapBackendAppointment, toBackendAppointmentPayload } from './api'

describe('appointments api mapping', () => {
  it('maps backend appointments into the frontend model', () => {
    const contactNames = new Map([[12, 'Ana Costa']])

    const appointment = mapBackendAppointment({
      id: 5,
      contactId: 12,
      title: 'Coffee chat',
      startsAt: '2030-02-10T09:30:00',
      endsAt: '2030-02-10T10:30:00',
      location: 'Downtown Cafe',
      description: 'Relationship check-in',
      createdAt: '2026-06-01T10:00:00',
      updatedAt: '2026-06-02T10:00:00',
    }, contactNames)

    expect(appointment).toEqual({
      id: 5,
      contactId: 12,
      contactName: 'Ana Costa',
      title: 'Coffee chat',
      startsAt: '2030-02-10T09:30:00',
      endsAt: '2030-02-10T10:30:00',
      location: 'Downtown Cafe',
      description: 'Relationship check-in',
      createdAt: '2026-06-01T10:00:00',
      updatedAt: '2026-06-02T10:00:00',
    })
  })

  it('converts Java LocalDateTime arrays when needed', () => {
    const appointment = mapBackendAppointment({
      id: 9,
      contactId: null,
      title: 'Planning',
      startsAt: [2030, 3, 4, 14, 5, 0],
      endsAt: null,
      location: null,
      description: null,
      createdAt: '2026-06-01T10:00:00',
      updatedAt: '2026-06-01T10:00:00',
    })

    expect(appointment.startsAt).toBe('2030-03-04T14:05:00')
    expect(appointment.endsAt).toBeUndefined()
  })

  it('builds backend payloads from the appointment form model', () => {
    expect(toBackendAppointmentPayload({
      title: '  Follow-up call  ',
      startsAt: '2030-02-12T14:00:00',
      endsAt: '',
      location: '  Online  ',
      description: '   ',
      contactId: 3,
    })).toEqual({
      title: 'Follow-up call',
      startsAt: '2030-02-12T14:00:00',
      endsAt: null,
      location: 'Online',
      description: null,
      contactId: 3,
    })
  })
})
