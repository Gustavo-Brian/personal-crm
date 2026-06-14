import apiClient from '../../core/api/client'
import { SPECIAL_DATE_CATALOG, type SpecialDate, type SpecialDateCode, type SpecialDateContact } from './types'

type BackendDate = string | number[]

type BackendSpecialDate = {
  code: string
  title: string
  date: BackendDate
  category: string
}

type BackendContact = {
  id: number
  name: string
  gender?: string | null
  phoneNumbers?: Array<{ number: string }>
  emailAddresses?: Array<{ email: string }>
}

type BackendContactSpecialDate = {
  id: number
  contactId: number
  code: string
  title: string
  date: BackendDate
  category: string
}

const META_BY_CODE = Object.fromEntries(
  SPECIAL_DATE_CATALOG.map((date) => [date.code, date]),
)

function pad(value: number) {
  return String(value).padStart(2, '0')
}

export function normalizeBackendDate(value: BackendDate) {
  if (Array.isArray(value)) {
    const [year, month, day] = value
    return `${year}-${pad(month)}-${pad(day)}`
  }
  return value
}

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

function mapContact(contact: BackendContact): SpecialDateContact {
  const { firstName } = splitName(contact.name)
  return {
    id: contact.id,
    fullName: contact.name,
    firstName,
    gender: contact.gender ?? undefined,
    phone: contact.phoneNumbers?.[0]?.number,
    email: contact.emailAddresses?.[0]?.email,
  }
}

export function mapSpecialDate(
  date: BackendSpecialDate,
  contacts: SpecialDateContact[] = [],
  referenceDate = new Date(),
): SpecialDate {
  const normalizedDate = normalizeBackendDate(date.date)
  const meta = META_BY_CODE[date.code]
  const remainingDays = daysUntil(normalizedDate, referenceDate)

  return {
    key: meta?.key ?? date.code.toLowerCase(),
    code: date.code,
    emoji: meta?.emoji ?? '📌',
    name: meta?.name ?? date.title,
    description: meta?.description ?? date.category,
    date: normalizedDate,
    type: date.category,
    daysUntil: remainingDays,
    isToday: remainingDays === 0,
    contacts,
  }
}

function nextSpecialDateByCode(dates: BackendSpecialDate[], referenceDate = new Date()) {
  const nextByCode = new Map<string, BackendSpecialDate>()

  dates.forEach((date) => {
    const remainingDays = daysUntil(normalizeBackendDate(date.date), referenceDate)
    if (remainingDays < 0) return

    const current = nextByCode.get(date.code)
    if (!current || daysUntil(normalizeBackendDate(current.date), referenceDate) > remainingDays) {
      nextByCode.set(date.code, date)
    }
  })

  return [...nextByCode.values()]
}

async function listSpecialDatesForCurrentAndNextYear() {
  const year = new Date().getFullYear()
  const [currentYearDates, nextYearDates] = await Promise.all([
    apiClient.get<BackendSpecialDate[]>('/special-dates', { params: { year } }).then((response) => response.data),
    apiClient.get<BackendSpecialDate[]>('/special-dates', { params: { year: year + 1 } }).then((response) => response.data),
  ])

  return nextSpecialDateByCode([...currentYearDates, ...nextYearDates])
}

async function getAssociationsByCode(contacts: BackendContact[]) {
  const contactById = new Map(contacts.map((contact) => [contact.id, mapContact(contact)]))
  const entries = await Promise.all(
    contacts.map(async (contact) => {
      const associations = await apiClient
        .get<BackendContactSpecialDate[]>(`/contacts/${contact.id}/special-dates`)
        .then((response) => response.data)
        .catch(() => [])

      return associations.map((association) => ({ association, contact: contactById.get(contact.id) }))
    }),
  )

  const byCode = new Map<string, SpecialDateContact[]>()
  entries.flat().forEach(({ association, contact }) => {
    if (!contact) return
    const current = byCode.get(association.code) ?? []
    current.push({ ...contact, associationId: association.id })
    byCode.set(association.code, current)
  })

  return byCode
}

async function listMappedSpecialDates(days: number) {
  const [dates, contacts] = await Promise.all([
    listSpecialDatesForCurrentAndNextYear(),
    apiClient.get<BackendContact[]>('/contacts').then((response) => response.data).catch(() => []),
  ])
  const associations = await getAssociationsByCode(contacts)

  return dates
    .map((date) => mapSpecialDate(date, associations.get(date.code) ?? []))
    .filter((date) => date.daysUntil >= 0 && date.daysUntil <= days)
    .sort((first, second) => first.daysUntil - second.daysUntil)
}

export const specialDatesApi = {
  upcoming: (days = 365): Promise<SpecialDate[]> => listMappedSpecialDates(days),

  all: (): Promise<SpecialDate[]> => listMappedSpecialDates(365),

  addContact: (contactId: number, code: SpecialDateCode | string) =>
    apiClient.post<BackendContactSpecialDate>(`/contacts/${contactId}/special-dates`, { code }),

  removeContact: (contactId: number, associationId: number) =>
    apiClient.delete(`/contacts/${contactId}/special-dates/${associationId}`),
}
