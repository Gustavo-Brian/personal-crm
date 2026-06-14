import apiClient from '../../core/api/client'
import type { Appointment } from '../appointments/types'
import type { ImportantDate } from '../contacts/types'
import type { DashboardData } from './types'

type BackendDashboard = {
  totals: {
    contacts: number
    groups: number
    appointments: number
    importantDates: number
    specialDateAssociations: number
  }
  upcomingEvents: Array<{
    type: 'IMPORTANT_DATE' | 'SPECIAL_DATE' | 'APPOINTMENT'
    sourceId: number
    title: string
    eventDate: string
    eventDateTime?: string | null
    importantDateType?: string | null
    contactId?: number | null
    contactName?: string | null
  }>
}

type BackendContact = {
  id: number
  name?: string | null
  organization?: string | null
  jobTitle?: string | null
  birthday?: string | null
  gender?: string | null
  sexuality?: string | null
  notes?: string | null
  createdAt?: string | null
  updatedAt?: string | null
  phoneNumbers?: Array<{ number?: string | null }>
  emailAddresses?: Array<{ email?: string | null }>
  address?: {
    street?: string | null
    city?: string | null
    state?: string | null
    postalCode?: string | null
    country?: string | null
  } | null
}

type BackendGroup = {
  id: number
  name: string
  colorHex?: string | null
}

type GroupDistribution = {
  groupId: number
  name: string
  color: string
  contactCount: number
}

const DAY_MS = 24 * 60 * 60 * 1000

function mapAppointment(event: BackendDashboard['upcomingEvents'][number]): Appointment {
  return {
    id: event.sourceId,
    title: event.title,
    startsAt: event.eventDateTime ?? `${event.eventDate}T00:00:00`,
    endsAt: undefined,
    contactId: event.contactId ?? undefined,
    contactName: event.contactName ?? undefined,
    createdAt: event.eventDateTime ?? event.eventDate,
    updatedAt: event.eventDateTime ?? event.eventDate,
  }
}

function hasValue(value?: string | null) {
  return Boolean(value?.trim())
}

function hasAddress(contact: BackendContact) {
  const address = contact.address
  return Boolean(address && Object.values(address).some(hasValue))
}

function hasContactMethod(contact: BackendContact) {
  return Boolean(
    contact.phoneNumbers?.some((phone) => hasValue(phone.number))
      || contact.emailAddresses?.some((email) => hasValue(email.email)),
  )
}

function phoneCount(contact: BackendContact) {
  return contact.phoneNumbers?.filter((phone) => hasValue(phone.number)).length ?? 0
}

function emailCount(contact: BackendContact) {
  return contact.emailAddresses?.filter((email) => hasValue(email.email)).length ?? 0
}

function percentage(part: number, total: number) {
  return total ? (part / total) * 100 : 0
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

function increment(acc: Record<string, number>, key?: string | null) {
  const normalized = key?.trim()
  if (normalized) acc[normalized] = (acc[normalized] ?? 0) + 1
  return acc
}

function calculateAge(birthday: string) {
  const [year, month, day] = birthday.split('-').map(Number)
  const today = new Date()
  let age = today.getFullYear() - year
  const birthdayThisYear = new Date(today.getFullYear(), month - 1, day)
  if (birthdayThisYear > today) age -= 1
  return age
}

function toDateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function nextAnnualDate(value?: string | null) {
  const raw = value?.trim()
  if (!raw) return null
  const [year, month, day] = raw.split('T')[0].split('-').map(Number)
  if (!year || !month || !day) return null

  const today = new Date()
  const dateInYear = (targetYear: number) => {
    const lastDay = new Date(targetYear, month, 0).getDate()
    return new Date(targetYear, month - 1, Math.min(day, lastDay))
  }
  const currentYearDate = dateInYear(today.getFullYear())
  if (Number.isNaN(currentYearDate.getTime())) return null

  if (currentYearDate < new Date(today.getFullYear(), today.getMonth(), today.getDate())) {
    return toDateKey(dateInYear(today.getFullYear() + 1))
  }
  return toDateKey(currentYearDate)
}

function ageRange(age: number) {
  if (age < 18) return 'Menor de 18'
  if (age < 25) return '18-24'
  if (age <= 34) return '25-34'
  if (age <= 44) return '35-44'
  if (age <= 54) return '45-54'
  return 'Maior de 54'
}

function daysSince(value?: string | null) {
  const raw = value?.trim()
  if (!raw) return null
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return null
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  return Math.max(0, Math.floor((today.getTime() - target.getTime()) / DAY_MS))
}

function profileCompletenessScore(contact: BackendContact) {
  const checks = [
    hasValue(contact.name),
    hasValue(contact.birthday),
    hasValue(contact.gender),
    hasContactMethod(contact),
    hasAddress(contact),
    hasValue(contact.organization),
    hasValue(contact.jobTitle),
    hasValue(contact.notes),
  ]
  return percentage(checks.filter(Boolean).length, checks.length)
}

function calculateStats(
  contacts: BackendContact[],
  contactIdsInGroups: Set<number>,
  groupDistribution: GroupDistribution[],
  groupMembershipCounts: Map<number, number>,
) {
  const total = contacts.length
  const ages = contacts
    .map((contact) => contact.birthday)
    .filter((birthday): birthday is string => hasValue(birthday))
    .map(calculateAge)

  const withPhone = contacts.filter((contact) => phoneCount(contact) > 0).length
  const withEmail = contacts.filter((contact) => emailCount(contact) > 0).length
  const withAddress = contacts.filter(hasAddress).length
  const withContactMethodComplete = contacts.filter((contact) => phoneCount(contact) > 0 && emailCount(contact) > 0).length

  const basicComplete = contacts.filter((contact) =>
    hasValue(contact.name)
      && hasValue(contact.birthday)
      && hasContactMethod(contact)
      && hasValue(contact.gender),
  ).length

  const genderDistribution = contacts.reduce<Record<string, number>>((acc, contact) => increment(acc, contact.gender), {})
  const sexualityDistribution = contacts.reduce<Record<string, number>>((acc, contact) => increment(acc, contact.sexuality), {})
  const stateDistribution = contacts.reduce<Record<string, number>>((acc, contact) => increment(acc, contact.address?.state), {})
  const jobTitleDistribution = contacts.reduce<Record<string, number>>((acc, contact) => increment(acc, contact.jobTitle), {})
  const ageRangeDistribution = ages.reduce<Record<string, number>>((acc, age) => increment(acc, ageRange(age)), {})

  const createdAges = contacts.map((contact) => daysSince(contact.createdAt)).filter((days): days is number => days !== null)
  const updatedAges = contacts.map((contact) => daysSince(contact.updatedAt)).filter((days): days is number => days !== null)
  const updatedRecently = updatedAges.filter((days) => days <= 30).length
  const staleContacts = updatedAges.filter((days) => days > 365).length

  const groupSizes = groupDistribution.map((group) => group.contactCount)
  const largestGroup = [...groupDistribution].sort((a, b) => b.contactCount - a.contactCount)[0]
  const totalGroupMemberships = [...groupMembershipCounts.values()].reduce((sum, count) => sum + count, 0)
  const topState = Object.entries(stateDistribution).sort(([, a], [, b]) => b - a)[0]

  return {
    averageAge: average(ages),
    youngestAge: ages.length ? Math.min(...ages) : null,
    oldestAge: ages.length ? Math.max(...ages) : null,
    averageCompletenessScore: average(contacts.map(profileCompletenessScore)) ?? 0,
    incompleteProfileRate: percentage(Math.max(0, total - basicComplete), total),
    basicComplete,
    basicIncomplete: Math.max(0, total - basicComplete),
    withBirthdate: ages.length,
    withPhone,
    withEmail,
    withAddress,
    withContactMethodComplete,
    withoutPhone: Math.max(0, total - withPhone),
    withoutEmail: Math.max(0, total - withEmail),
    withoutAddress: Math.max(0, total - withAddress),
    averagePhonesPerContact: average(contacts.map(phoneCount)) ?? 0,
    averageEmailsPerContact: average(contacts.map(emailCount)) ?? 0,
    recentUpdateRate: percentage(updatedRecently, total),
    staleContacts,
    averageDaysSinceCreated: average(createdAges),
    averageDaysSinceUpdated: average(updatedAges),
    withGroups: contactIdsInGroups.size,
    averageGroupSize: average(groupSizes) ?? 0,
    largestGroupName: largestGroup?.contactCount ? largestGroup.name : null,
    largestGroupSize: largestGroup?.contactCount ?? 0,
    averageGroupsPerGroupedContact: contactIdsInGroups.size ? totalGroupMemberships / contactIdsInGroups.size : 0,
    genderDistribution,
    sexualityDistribution,
    inNoGroup: Math.max(0, total - contactIdsInGroups.size),
    ageRangeDistribution,
    stateDistribution,
    jobTitleDistribution,
    geographicConcentrationLabel: topState?.[0] ?? null,
    geographicConcentrationPercent: topState ? percentage(topState[1], total) : 0,
  }
}

function mapContactBirthdays(contacts: BackendContact[]): ImportantDate[] {
  return contacts
    .map((contact) => {
      const nextDate = nextAnnualDate(contact.birthday)
      if (!nextDate) return null

      const birthday: ImportantDate = {
        id: -contact.id,
        contactId: contact.id,
        contactName: contact.name ?? '',
        date: contact.birthday!,
        nextDate,
        type: 'ANIVERSARIO',
        description: 'Aniversario',
        recurring: true,
        createdAt: nextDate,
      }
      return birthday
    })
    .filter((date): date is ImportantDate => date !== null)
}

function mergeDatesWithContactBirthdays(dates: ImportantDate[], birthdays: ImportantDate[]) {
  const backendBirthdayContactIds = new Set(
    dates
      .filter((date) => date.type === 'ANIVERSARIO')
      .map((date) => date.contactId),
  )

  return [
    ...dates,
    ...birthdays.filter((birthday) => !backendBirthdayContactIds.has(birthday.contactId)),
  ].sort((a, b) => (a.nextDate ?? a.date).localeCompare(b.nextDate ?? b.date))
}

async function getContactInsights() {
  const contacts = await apiClient
    .get<BackendContact[]>('/contacts')
    .then((response) => response.data)
    .catch(() => [])

  const groups = await apiClient
    .get<BackendGroup[]>('/groups')
    .then((response) => response.data)
    .catch(() => [])

  const membersByGroup = await Promise.all(
    groups.map((group) =>
      apiClient
        .get<BackendContact[]>(`/groups/${group.id}/contacts`)
        .then((response) => ({ group, contacts: response.data }))
        .catch(() => ({ group, contacts: [] })),
    ),
  )

  const contactIdsInGroups = new Set<number>()
  const groupMembershipCounts = new Map<number, number>()
  const groupDistribution = membersByGroup.map(({ group, contacts }) => {
    contacts.forEach((contact) => {
      contactIdsInGroups.add(contact.id)
      groupMembershipCounts.set(contact.id, (groupMembershipCounts.get(contact.id) ?? 0) + 1)
    })
    return {
      groupId: group.id,
      name: group.name,
      color: group.colorHex ?? '#3B82F6',
      contactCount: contacts.length,
    }
  })

  return {
    groupDistribution,
    birthdays: mapContactBirthdays(contacts),
    stats: calculateStats(contacts, contactIdsInGroups, groupDistribution, groupMembershipCounts),
  }
}

export const dashboardApi = {
  summary: async (days = 30): Promise<DashboardData> => {
    const [dashboard, insights] = await Promise.all([
      apiClient
        .get<BackendDashboard>('/dashboard/summary', { params: { limit: days } })
        .then((response) => response.data),
      getContactInsights(),
    ])

    const backendDates = dashboard.upcomingEvents
      .filter((event) => event.type !== 'APPOINTMENT')
      .map((event) => ({
        id: event.sourceId,
        contactId: event.contactId ?? 0,
        contactName: event.contactName ?? '',
        date: event.eventDate,
        nextDate: event.eventDate,
        type: event.type === 'SPECIAL_DATE'
          ? 'SPECIAL_DATE'
          : event.importantDateType === 'BIRTHDAY'
            ? 'ANIVERSARIO'
            : 'IMPORTANT_DATE',
        description: event.title,
        recurring: true,
        createdAt: event.eventDate,
      }))
    const dates = mergeDatesWithContactBirthdays(backendDates, insights.birthdays)

    return {
      totalContacts: dashboard.totals.contacts,
      totalGroups: dashboard.totals.groups,
      totalAppointments: dashboard.totals.appointments,
      todayBirthdays: dates.filter((date) => date.type === 'ANIVERSARIO'),
      upcomingDates: dates,
      upcomingAppointments: dashboard.upcomingEvents
        .filter((event) => event.type === 'APPOINTMENT')
        .map(mapAppointment),
      groupDistribution: insights.groupDistribution,
      stats: insights.stats,
    }
  },
}
