import { describe, expect, it } from 'vitest'

import {
  mapBackendContact,
  toBackendContactPayload,
  toBackendSpecialDateCode,
} from './api'

describe('contacts api mapping', () => {
  it('maps UI special-date keys to backend enum codes', () => {
    expect(toBackendSpecialDateCode('ano_novo')).toBe('NEW_YEAR')
    expect(toBackendSpecialDateCode('sexta_santa')).toBe('GOOD_FRIDAY')
    expect(toBackendSpecialDateCode('dia_namorados')).toBe('VALENTINES_DAY')
    expect(toBackendSpecialDateCode('dia_amigos')).toBe('FRIENDSHIP_DAY')
  })

  it('builds a backend contact payload from the contact form model', () => {
    const payload = toBackendContactPayload({
      firstName: 'Brian',
      lastName: 'Silva',
      birthdate: '2000-05-10',
      relationship: 'AMIGO',
      phones: [{ phone: '(31) 99999-0000', type: 'PERSONAL' }],
      emails: [{ email: 'brian@example.com', type: 'PERSONAL' }],
      occupations: [{
        title: 'Frontend Developer',
        organization: 'Acme',
        area: 'Technology',
        currentRole: true,
      }],
      academicFormations: [{
        level: 'BACHARELADO',
        course: 'Computer Science',
        institution: 'University',
        status: 'CURSANDO',
      }],
      instagram: '@brian',
      whatsapp: '31999990000',
      telegram: '@brian',
      tiktok: '@briancrm',
      celebrations: ['dia_namorados'],
    })

    expect(payload).not.toHaveProperty('gender')
    expect(payload).not.toHaveProperty('sexuality')
    expect(payload).toMatchObject({
      name: 'Brian Silva',
      birthday: '2000-05-10',
      relationship: 'AMIGO',
      jobTitle: 'Frontend Developer',
      organization: 'Acme',
      instagram: '@brian',
      whatsapp: '31999990000',
      telegram: '@brian',
      tiktok: '@briancrm',
      phoneNumbers: [{ label: 'PERSONAL', number: '(31) 99999-0000' }],
      emailAddresses: [{ label: 'PERSONAL', email: 'brian@example.com' }],
    })
  })

  it('maps a backend contact into the frontend contact model', () => {
    const mapped = mapBackendContact({
      id: 7,
      name: 'Ana Maria Costa',
      organization: 'Studio Norte',
      jobTitle: 'Designer',
      birthday: '1998-03-15',
      relationship: 'AMIGO',
      phoneNumbers: [{ id: 2, label: 'PERSONAL', number: '31988887777' }],
      emailAddresses: [{ id: 3, label: 'WORK', email: 'ana@studio.com' }],
      address: {
        street: 'Rua Central',
        city: 'Belo Horizonte',
        state: 'MG',
        postalCode: '30000-000',
        country: 'Brasil',
      },
      notes: 'Met during a design event',
      instagram: '@anamaria',
      whatsapp: '31988887777',
      twitter: null,
      discord: null,
      linkedin: 'ana-costa',
      telegram: '@ana',
      tiktok: '@anadesign',
      createdAt: '2026-06-01T10:00:00',
      updatedAt: '2026-06-02T10:00:00',
    }, [{ id: 1, name: 'Friends', color: '#3B82F6' }], ['dia_amigos'])

    expect(mapped).not.toHaveProperty('gender')
    expect(mapped).not.toHaveProperty('sexuality')
    expect(mapped).toMatchObject({
      id: 7,
      firstName: 'Ana',
      lastName: 'Maria Costa',
      fullName: 'Ana Maria Costa',
      company: 'Studio Norte',
      profession: 'Designer',
      relationship: 'AMIGO',
      groups: [{ id: 1, name: 'Friends', color: '#3B82F6' }],
      celebrations: ['dia_amigos'],
      phones: [{ id: 2, phone: '31988887777', type: 'PERSONAL' }],
      emails: [{ id: 3, email: 'ana@studio.com', type: 'WORK' }],
    })
  })

  it('preserves a multiline note and the complete address without synthesizing a name', () => {
    const payload = toBackendContactPayload({
      notes: 'Linha um\nLinha dois',
      address: { street: 'Rua de Teste, 45, Bairro Demo' },
    })
    expect(payload.name).toBe('')
    expect(payload.notes).toBe('Linha um\nLinha dois')
    expect(payload.address?.street).toBe('Rua de Teste, 45, Bairro Demo')
  })
})

it('sends the original revisions, explicit removals and actual academic status', () => {
  const payload = toBackendContactPayload({
    firstName: 'Demo', version: 4, occupations: [], celebrations: ['natal'],
    academicFormations: [{ id: 11, version: 2, institution: 'Lab', status: 'TRANCADO' }],
  })
  expect(payload).toMatchObject({
    version: 4, occupations: [], celebrations: ['CHRISTMAS'],
    academicFormations: [{ id: 11, version: 2, institution: 'Lab', status: 'TRANCADO' }],
  })
  expect(toBackendContactPayload({ firstName: 'Demo' }).occupations).toBeUndefined()
})
