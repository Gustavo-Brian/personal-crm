import apiClient from '../../core/api/client'
import type { Contact } from '../contacts/types'
import type { SpecialDate } from './types'

type BackendSpecialDate = {
  code: string
  title: string
  date: string
  category: string
}

type BackendContact = {
  id: number
  name: string
  birthday?: string | null
}

type BackendContactSpecialDate = {
  id: number
  contactId: number
  code: string
  title: string
  date: string
  category: string
}

const UI_META_BY_CODE: Record<string, { key: string; emoji: string; name: string; description: string }> = {
  ANO_NOVO: {
    key: 'ano_novo',
    emoji: '🎆',
    name: 'Ano Novo',
    description: 'Primeiro dia do ano.',
  },
  CARNAVAL: {
    key: 'carnaval',
    emoji: '🎉',
    name: 'Carnaval',
    description: 'Data sazonal para mensagens e reencontros.',
  },
  SEXTA_FEIRA_SANTA: {
    key: 'sexta_santa',
    emoji: '✝️',
    name: 'Sexta-feira Santa',
    description: 'Data religiosa calculada anualmente.',
  },
  PASCOA: {
    key: 'pascoa',
    emoji: '🐣',
    name: 'Páscoa',
    description: 'Data religiosa e familiar.',
  },
  DIA_DAS_MAES: {
    key: 'dia_maes',
    emoji: '💐',
    name: 'Dia das Mães',
    description: 'Data de relacionamento familiar.',
  },
  DIA_DOS_NAMORADOS: {
    key: 'dia_namorados',
    emoji: '💕',
    name: 'Dia dos Namorados',
    description: 'Data de relacionamento afetivo.',
  },
  DIA_DA_AMIZADE: {
    key: 'dia_amigos',
    emoji: '🤝',
    name: 'Dia dos Amigos',
    description: 'Data para reativar vínculos de amizade.',
  },
  DIA_DOS_PAIS: {
    key: 'dia_pais',
    emoji: '👔',
    name: 'Dia dos Pais',
    description: 'Data de relacionamento familiar.',
  },
  NATAL: {
    key: 'natal',
    emoji: '🎄',
    name: 'Natal',
    description: 'Data de celebração e mensagens pessoais.',
  },
}

UI_META_BY_CODE.NEW_YEAR = UI_META_BY_CODE.ANO_NOVO
UI_META_BY_CODE.CARNIVAL = UI_META_BY_CODE.CARNAVAL
UI_META_BY_CODE.GOOD_FRIDAY = UI_META_BY_CODE.SEXTA_FEIRA_SANTA
UI_META_BY_CODE.EASTER = UI_META_BY_CODE.PASCOA
UI_META_BY_CODE.MOTHERS_DAY = UI_META_BY_CODE.DIA_DAS_MAES
UI_META_BY_CODE.VALENTINES_DAY = UI_META_BY_CODE.DIA_DOS_NAMORADOS
UI_META_BY_CODE.FRIENDSHIP_DAY = UI_META_BY_CODE.DIA_DA_AMIZADE
UI_META_BY_CODE.FATHERS_DAY = UI_META_BY_CODE.DIA_DOS_PAIS
UI_META_BY_CODE.CHRISTMAS = UI_META_BY_CODE.NATAL

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const firstName = parts.shift() ?? name
  return { firstName, lastName: parts.join(' ') }
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function daysUntil(date: string, referenceDate = new Date()) {
  const [year, month, day] = date.split('-').map(Number)
  const target = new Date(year, month - 1, day)
  const today = startOfLocalDay(referenceDate)
  return Math.ceil((target.getTime() - today.getTime()) / 86400000)
}

function nextSpecialDateByCode(dates: BackendSpecialDate[], referenceDate = new Date()) {
  const nextByCode = new Map<string, BackendSpecialDate>()

  dates.forEach((date) => {
    const remainingDays = daysUntil(date.date, referenceDate)
    if (remainingDays < 0) return

    const current = nextByCode.get(date.code)
    if (!current || daysUntil(current.date, referenceDate) > remainingDays) {
      nextByCode.set(date.code, date)
    }
  })

  return [...nextByCode.values()]
}

function mapContact(contact: BackendContact): Contact {
  const { firstName, lastName } = splitName(contact.name)
  return {
    id: contact.id,
    firstName,
    lastName,
    fullName: contact.name,
    birthdate: contact.birthday ?? undefined,
    phones: [],
    emails: [],
    groups: [],
    createdAt: '',
    updatedAt: '',
  }
}

export function mapSpecialDate(
  date: BackendSpecialDate,
  contacts: Contact[] = [],
  referenceDate = new Date(),
): SpecialDate {
  const meta = UI_META_BY_CODE[date.code] ?? {
    key: date.code.toLowerCase(),
    emoji: '📌',
    name: date.title,
    description: date.category,
  }
  const remainingDays = daysUntil(date.date, referenceDate)
  return {
    key: meta.key,
    code: date.code,
    emoji: meta.emoji,
    name: meta.name,
    description: meta.description,
    date: date.date,
    type: date.category,
    daysUntil: remainingDays,
    isToday: remainingDays === 0,
    contacts: contacts.map((contact) => ({
      id: contact.id,
      fullName: contact.fullName,
      firstName: contact.firstName,
      gender: contact.gender,
      phone: contact.phones[0]?.phone,
      email: contact.emails[0]?.email,
    })),
  }
}

async function getAssociationsByCode(contacts: Contact[]) {
  const entries = await Promise.all(
    contacts.map(async (contact) => {
      const associations = await apiClient
        .get<BackendContactSpecialDate[]>(`/contacts/${contact.id}/special-dates`)
        .then((response) => response.data)
        .catch(() => [])
      return associations.map((association) => ({ association, contact }))
    }),
  )

  const byCode = new Map<string, Contact[]>()
  entries.flat().forEach(({ association, contact }) => {
    const current = byCode.get(association.code) ?? []
    current.push(contact)
    byCode.set(association.code, current)
  })
  return byCode
}

async function listSpecialDatesForCurrentAndNextYear() {
  const year = new Date().getFullYear()
  const [currentYearDates, nextYearDates] = await Promise.all([
    apiClient.get<BackendSpecialDate[]>('/special-dates', { params: { year } }).then((response) => response.data),
    apiClient.get<BackendSpecialDate[]>('/special-dates', { params: { year: year + 1 } }).then((response) => response.data),
  ])
  return nextSpecialDateByCode([...currentYearDates, ...nextYearDates])
}

export const specialDatesApi = {
  upcoming: async (days = 365): Promise<SpecialDate[]> => {
    const [dates, contactsResponse] = await Promise.all([
      listSpecialDatesForCurrentAndNextYear(),
      apiClient.get<BackendContact[]>('/contacts').then((response) => response.data).catch(() => []),
    ])
    const contacts = contactsResponse.map(mapContact)
    const associations = await getAssociationsByCode(contacts)
    return dates
      .map((date) => mapSpecialDate(date, associations.get(date.code) ?? []))
      .filter((date) => date.daysUntil >= 0 && date.daysUntil <= days)
      .sort((first, second) => first.daysUntil - second.daysUntil)
  },

  all: async (): Promise<SpecialDate[]> => {
    const dates = await listSpecialDatesForCurrentAndNextYear()
    return dates.map((date) => mapSpecialDate(date))
  },
}
