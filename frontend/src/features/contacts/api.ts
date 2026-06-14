import apiClient from '../../core/api/client'
import type { PageResponse } from '../../core/types/base'
import type {
  AcademicFormation,
  AcademicFormationRequest,
  Contact,
  ContactAddress,
  ContactEmail,
  ContactFilters,
  ContactOccupation,
  ContactOccupationRequest,
  ContactPhone,
  ContactRequest,
  GroupSummary,
  ImportantDate,
  Note,
} from './types'

type BackendContact = {
  id: number
  name: string
  organization?: string | null
  jobTitle?: string | null
  birthday?: string | null
  gender?: string | null
  sexuality?: string | null
  relationship?: string | null
  phoneNumbers?: Array<{ id?: number; label?: string | null; number: string }>
  emailAddresses?: Array<{ id?: number; label?: string | null; email: string }>
  address?: {
    street?: string | null
    city?: string | null
    state?: string | null
    postalCode?: string | null
    country?: string | null
  } | null
  notes?: string | null
  instagram?: string | null
  whatsapp?: string | null
  twitter?: string | null
  discord?: string | null
  linkedin?: string | null
  telegram?: string | null
  tiktok?: string | null
  createdAt: string
  updatedAt: string
}

type BackendImportantDate = {
  id: number
  contactId: number
  title: string
  date: string
  type: 'BIRTHDAY' | 'WORK' | 'FAMILY' | 'ANNIVERSARY' | 'OTHER'
  description?: string | null
  createdAt: string
  updatedAt: string
}

type BackendAcademicFormation = {
  id: number
  contactId: number
  institution?: string | null
  degree?: string | null
  fieldOfStudy?: string | null
  startDate?: string | null
  endDate?: string | null
  description?: string | null
}

type BackendContactOccupation = {
  id: number
  contactId: number
  title: string
  organization?: string | null
  area?: string | null
  startDate?: string | null
  endDate?: string | null
  currentRole: boolean
  description?: string | null
}

type BackendGroup = {
  id: number
  name: string
  description?: string | null
  colorHex?: string | null
}

type BackendSpecialDateAssociation = {
  id: number
  contactId: number
  code: string
}

type ImportantDateRequest = {
  contactId?: number
  title?: string
  date: string
  type: string
  description?: string
}

type BackendContactPayload = {
  name: string
  organization?: string | null
  jobTitle?: string | null
  birthday?: string | null
  gender?: string | null
  sexuality?: string | null
  relationship?: string | null
  phoneNumbers: Array<{ label?: string | null; number: string }>
  emailAddresses: Array<{ label?: string | null; email: string }>
  address?: {
    street?: string | null
    city?: string | null
    state?: string | null
    postalCode?: string | null
    country?: string | null
  } | null
  notes?: string | null
  instagram?: string | null
  whatsapp?: string | null
  twitter?: string | null
  discord?: string | null
  linkedin?: string | null
  telegram?: string | null
  tiktok?: string | null
}

const SPECIAL_DATE_CODE_BY_UI_KEY: Record<string, string> = {
  ano_novo: 'NEW_YEAR',
  carnaval: 'CARNIVAL',
  sexta_santa: 'GOOD_FRIDAY',
  pascoa: 'EASTER',
  dia_maes: 'MOTHERS_DAY',
  dia_namorados: 'VALENTINES_DAY',
  dia_amigos: 'FRIENDSHIP_DAY',
  dia_pais: 'FATHERS_DAY',
  natal: 'CHRISTMAS',
}

const UI_KEY_BY_SPECIAL_DATE_CODE = Object.fromEntries(
  Object.entries(SPECIAL_DATE_CODE_BY_UI_KEY).map(([key, code]) => [code, key]),
)

export function toBackendSpecialDateCode(key: string) {
  return SPECIAL_DATE_CODE_BY_UI_KEY[key]
}

const IMPORTANT_DATE_TYPE_BY_UI: Record<string, BackendImportantDate['type']> = {
  ANIVERSARIO: 'BIRTHDAY',
  BIRTHDAY: 'BIRTHDAY',
  CASAMENTO: 'ANNIVERSARY',
  ANNIVERSARY: 'ANNIVERSARY',
  FORMATURA: 'WORK',
  WORK: 'WORK',
  FAMILY: 'FAMILY',
  OUTRO: 'OTHER',
  OTHER: 'OTHER',
}

const IMPORTANT_DATE_TYPE_BY_BACKEND: Record<BackendImportantDate['type'], string> = {
  BIRTHDAY: 'ANIVERSARIO',
  ANNIVERSARY: 'CASAMENTO',
  WORK: 'FORMATURA',
  FAMILY: 'FAMILIA',
  OTHER: 'OUTRO',
}

const importantDateContactIndex = new Map<number, number>()
const academicContactIndex = new Map<number, number>()
const occupationContactIndex = new Map<number, number>()
const noteContactIndex = new Map<number, number>()

function clean(value?: string | null) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const firstName = parts.shift() ?? name
  const lastName = parts.join(' ')
  return { firstName, lastName }
}

function makePage<T>(content: T[], page: number, size: number): PageResponse<T> {
  const start = page * size
  const paged = content.slice(start, start + size)
  return {
    content: paged,
    page,
    size,
    totalElements: content.length,
    totalPages: Math.max(1, Math.ceil(content.length / size)),
    last: start + size >= content.length,
  }
}

function normalizeLabel(label?: string | null) {
  return (label || 'OTHER').toUpperCase()
}

function mapPhone(phone: NonNullable<BackendContact['phoneNumbers']>[number]): ContactPhone {
  return {
    id: phone.id ?? 0,
    phone: phone.number,
    type: normalizeLabel(phone.label),
  }
}

function mapEmail(email: NonNullable<BackendContact['emailAddresses']>[number]): ContactEmail {
  return {
    id: email.id ?? 0,
    email: email.email,
    type: normalizeLabel(email.label),
  }
}

function mapAddress(address?: BackendContact['address']): ContactAddress | undefined {
  if (!address) return undefined
  return {
    id: 0,
    street: address.street ?? undefined,
    city: address.city ?? undefined,
    state: address.state ?? undefined,
    zip: address.postalCode ?? undefined,
    country: address.country ?? undefined,
  }
}

export function mapBackendContact(
  contact: BackendContact,
  groups: GroupSummary[] = [],
  celebrations: string[] = [],
): Contact {
  const { firstName, lastName } = splitName(contact.name)

  return {
    id: contact.id,
    firstName,
    lastName,
    fullName: contact.name,
    birthdate: contact.birthday ?? undefined,
    gender: contact.gender ?? undefined,
    sexuality: contact.sexuality ?? undefined,
    relationship: contact.relationship ?? undefined,
    profession: contact.jobTitle ?? undefined,
    company: contact.organization ?? undefined,
    howWeMet: contact.notes ?? undefined,
    instagram: contact.instagram ?? undefined,
    whatsapp: contact.whatsapp ?? undefined,
    twitter: contact.twitter ?? undefined,
    discord: contact.discord ?? undefined,
    linkedin: contact.linkedin ?? undefined,
    telegram: contact.telegram ?? undefined,
    tiktok: contact.tiktok ?? undefined,
    phones: (contact.phoneNumbers ?? []).map(mapPhone),
    emails: (contact.emailAddresses ?? []).map(mapEmail),
    address: mapAddress(contact.address),
    groups,
    celebrations,
    createdAt: contact.createdAt,
    updatedAt: contact.updatedAt,
  }
}

export function toBackendContactPayload(data: ContactRequest | Contact): BackendContactPayload {
  const fullName = 'fullName' in data ? data.fullName : undefined
  const name = clean([data.firstName, data.lastName].filter(Boolean).join(' '))
    ?? clean(fullName)
    ?? clean(data.nickname)
    ?? 'Unnamed contact'

  const phones = (data.phones ?? [])
    .filter((phone) => clean(phone.phone))
    .map((phone) => ({
      label: clean(phone.type) ?? 'OTHER',
      number: phone.phone.trim(),
    }))

  const emails = (data.emails ?? [])
    .filter((email) => clean(email.email))
    .map((email) => ({
      label: clean(email.type) ?? 'OTHER',
      email: email.email.trim(),
    }))

  const address = data.address && Object.values(data.address).some((value) => clean(String(value ?? '')))
    ? {
        street: clean([
          data.address.street,
          data.address.number,
          data.address.neighborhood,
        ].filter(Boolean).join(', ')) ?? null,
        city: clean(data.address.city) ?? null,
        state: clean(data.address.state) ?? null,
        postalCode: clean(data.address.zip) ?? null,
        country: clean(data.address.country) ?? null,
      }
    : null
  const primaryOccupation = data.occupations?.find((occupation) => clean(occupation.title))
  const organization = clean(primaryOccupation?.organization) ?? clean(data.company) ?? null
  const jobTitle = clean(primaryOccupation?.title) ?? clean(data.profession) ?? null

  return {
    name,
    organization,
    jobTitle,
    birthday: clean(data.birthdate) ?? null,
    gender: clean(data.gender) ?? null,
    sexuality: clean(data.sexuality) ?? null,
    relationship: clean(data.relationship) ?? null,
    phoneNumbers: phones,
    emailAddresses: emails,
    address,
    notes: clean(data.howWeMet) ?? null,
    instagram: clean(data.instagram) ?? null,
    whatsapp: clean(data.whatsapp) ?? null,
    twitter: clean(data.twitter) ?? null,
    discord: clean(data.discord) ?? null,
    linkedin: clean(data.linkedin) ?? null,
    telegram: clean(data.telegram) ?? null,
    tiktok: clean(data.tiktok) ?? null,
  }
}

function mergeContactPatch(current: Contact, patch: ContactRequest): ContactRequest {
  return {
    firstName: patch.firstName ?? current.firstName,
    lastName: patch.lastName ?? current.lastName,
    nickname: patch.nickname ?? current.nickname,
    birthdate: patch.birthdate ?? current.birthdate,
    gender: patch.gender ?? current.gender,
    sexuality: patch.sexuality ?? current.sexuality,
    relationship: patch.relationship ?? current.relationship,
    profession: patch.profession ?? current.profession,
    company: patch.company ?? current.company,
    areaOfWork: patch.areaOfWork ?? current.areaOfWork,
    academicStatus: patch.academicStatus ?? current.academicStatus,
    academicCourse: patch.academicCourse ?? current.academicCourse,
    academicInstitution: patch.academicInstitution ?? current.academicInstitution,
    academicTitle: patch.academicTitle ?? current.academicTitle,
    graduationYear: patch.graduationYear ?? current.graduationYear,
    howWeMet: patch.howWeMet ?? current.howWeMet,
    instagram: patch.instagram ?? current.instagram,
    whatsapp: patch.whatsapp ?? current.whatsapp,
    twitter: patch.twitter ?? current.twitter,
    discord: patch.discord ?? current.discord,
    linkedin: patch.linkedin ?? current.linkedin,
    telegram: patch.telegram ?? current.telegram,
    tiktok: patch.tiktok ?? current.tiktok,
    occupations: patch.occupations ?? current.occupations,
    academicFormations: patch.academicFormations ?? current.academicFormations,
    celebrations: patch.celebrations ?? current.celebrations,
    phones: patch.phones ?? current.phones,
    emails: patch.emails ?? current.emails,
    address: patch.address ?? current.address,
  }
}

function sortContacts(contacts: Contact[], sortBy: string) {
  const sorted = [...contacts]
  if (sortBy === 'created_desc') {
    return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
  return sorted.sort((a, b) => a.fullName.localeCompare(b.fullName, 'pt-BR', { sensitivity: 'base' }))
}

function filterContacts(contacts: Contact[], filters: ContactFilters = {}) {
  const query = filters.search?.trim().toLowerCase()
  let result = contacts

  if (query) {
    result = result.filter((contact) =>
      [
        contact.fullName,
        contact.nickname,
        contact.company,
        contact.profession,
        contact.emails.map((email) => email.email).join(' '),
        contact.phones.map((phone) => phone.phone).join(' '),
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query)),
    )
  }

  if (filters.noGroup) {
    result = result.filter((contact) => contact.groups.length === 0)
  }

  return sortContacts(result, filters.sortBy ?? 'name_asc')
}

function mapImportantDate(date: BackendImportantDate): ImportantDate {
  importantDateContactIndex.set(date.id, date.contactId)
  return {
    id: date.id,
    contactId: date.contactId,
    contactName: '',
    date: date.date,
    nextDate: date.date,
    type: IMPORTANT_DATE_TYPE_BY_BACKEND[date.type],
    description: date.description ?? (date.type === 'BIRTHDAY' ? undefined : date.title),
    recurring: date.type === 'BIRTHDAY' || date.type === 'ANNIVERSARY',
    createdAt: date.createdAt,
  }
}

function toBackendImportantDate(data: ImportantDateRequest) {
  const backendType = IMPORTANT_DATE_TYPE_BY_UI[data.type] ?? 'OTHER'
  return {
    title: clean(data.title) ?? clean(data.description) ?? data.type ?? 'Important date',
    date: data.date,
    type: backendType,
    description: clean(data.description) ?? null,
  }
}

function mapAcademicFormation(formation: BackendAcademicFormation): AcademicFormation {
  academicContactIndex.set(formation.id, formation.contactId)
  return {
    id: formation.id,
    level: formation.degree ?? 'OUTRO',
    course: formation.fieldOfStudy ?? undefined,
    institution: formation.institution ?? undefined,
    startYear: formation.startDate ? Number(formation.startDate.slice(0, 4)) : undefined,
    endYear: formation.endDate ? Number(formation.endDate.slice(0, 4)) : undefined,
    status: formation.endDate ? 'CONCLUIDO' : 'CURSANDO',
    description: formation.description ?? undefined,
  }
}

function toBackendAcademicFormation(data: AcademicFormationRequest) {
  return {
    institution: clean(data.institution) ?? 'Instituição não informada',
    degree: clean(data.level) ?? clean(data.status) ?? null,
    fieldOfStudy: clean(data.course) ?? null,
    startDate: data.startYear ? `${data.startYear}-01-01` : null,
    endDate: data.endYear ? `${data.endYear}-12-31` : null,
    description: clean(data.description) ?? null,
  }
}

function mapContactOccupation(occupation: BackendContactOccupation): ContactOccupation {
  occupationContactIndex.set(occupation.id, occupation.contactId)
  return {
    id: occupation.id,
    title: occupation.title,
    organization: occupation.organization ?? undefined,
    area: occupation.area ?? undefined,
    startYear: occupation.startDate ? Number(occupation.startDate.slice(0, 4)) : undefined,
    endYear: occupation.endDate ? Number(occupation.endDate.slice(0, 4)) : undefined,
    currentRole: Boolean(occupation.currentRole),
    description: occupation.description ?? undefined,
  }
}

function toBackendContactOccupation(data: ContactOccupationRequest) {
  return {
    title: clean(data.title) ?? 'Cargo não informado',
    organization: clean(data.organization) ?? null,
    area: clean(data.area) ?? null,
    startDate: data.startYear ? `${data.startYear}-01-01` : null,
    endDate: data.currentRole ? null : data.endYear ? `${data.endYear}-12-31` : null,
    currentRole: Boolean(data.currentRole),
    description: clean(data.description) ?? null,
  }
}

function applyDetailedRelations(
  contact: Contact,
  occupations: ContactOccupation[] = [],
  academicFormations: AcademicFormation[] = [],
): Contact {
  const primaryOccupation = occupations[0]
  const primaryFormation = academicFormations[0]
  return {
    ...contact,
    occupations,
    academicFormations,
    profession: primaryOccupation?.title ?? contact.profession,
    company: primaryOccupation?.organization ?? contact.company,
    areaOfWork: primaryOccupation?.area ?? contact.areaOfWork,
    academicStatus: primaryFormation?.status ?? contact.academicStatus,
    academicCourse: primaryFormation?.course ?? contact.academicCourse,
    academicInstitution: primaryFormation?.institution ?? contact.academicInstitution,
    academicTitle: primaryFormation?.level ?? contact.academicTitle,
    graduationYear: primaryFormation?.endYear ?? contact.graduationYear,
  }
}

async function listSpecialDateKeys(contactId: number) {
  const response = await apiClient.get<BackendSpecialDateAssociation[]>(`/contacts/${contactId}/special-dates`)
  return response.data
    .map((association) => UI_KEY_BY_SPECIAL_DATE_CODE[association.code])
    .filter(Boolean)
}

async function syncSpecialDates(contactId: number, celebrations?: string[]) {
  if (!celebrations) return
  const current = await apiClient.get<BackendSpecialDateAssociation[]>(`/contacts/${contactId}/special-dates`)
  const currentCodes = new Set(current.data.map((association) => association.code))
  const nextCodes = new Set(
    celebrations
      .map(toBackendSpecialDateCode)
      .filter((code): code is string => Boolean(code)),
  )

  await Promise.all(
    celebrations
      .map(toBackendSpecialDateCode)
      .filter((code): code is string => Boolean(code) && !currentCodes.has(code))
      .map((code) => apiClient.post(`/contacts/${contactId}/special-dates`, { code })),
  )
  await Promise.all(
    current.data
      .filter((association) => !nextCodes.has(association.code))
      .map((association) => apiClient.delete(`/contacts/${contactId}/special-dates/${association.id}`)),
  )
}

async function listGroupsForContact(contactId: number): Promise<GroupSummary[]> {
  const groups = await apiClient.get<BackendGroup[]>('/groups').then((response) => response.data)
  const memberships = await Promise.all(
    groups.map(async (group) => {
      const contacts = await apiClient
        .get<BackendContact[]>(`/groups/${group.id}/contacts`)
        .then((response) => response.data)
        .catch(() => [])
      return contacts.some((contact) => contact.id === contactId)
        ? {
            id: group.id,
            name: group.name,
            color: group.colorHex ?? '#3B82F6',
          }
        : null
    }),
  )
  return memberships.filter((group): group is GroupSummary => Boolean(group))
}

async function listAcademicFormations(contactId: number): Promise<AcademicFormation[]> {
  return apiClient.get<BackendAcademicFormation[]>(`/contacts/${contactId}/academic-formations`)
    .then((response) => response.data.map(mapAcademicFormation))
}

async function listOccupationsForContact(contactId: number): Promise<ContactOccupation[]> {
  return apiClient.get<BackendContactOccupation[]>(`/contacts/${contactId}/occupations`)
    .then((response) => response.data.map(mapContactOccupation))
}

async function getMappedContact(id: number, options: { includeRelations?: boolean } = {}) {
  const contact = await apiClient.get<BackendContact>(`/contacts/${id}`).then((response) => response.data)
  if (!options.includeRelations) {
    return mapBackendContact(contact)
  }
  const [groups, celebrations, occupations, academicFormations] = await Promise.all([
    listGroupsForContact(id).catch(() => []),
    listSpecialDateKeys(id).catch(() => []),
    listOccupationsForContact(id).catch(() => []),
    listAcademicFormations(id).catch(() => []),
  ])
  return applyDetailedRelations(mapBackendContact(contact, groups, celebrations), occupations, academicFormations)
}

async function updateContactNotes(contactId: number, notes: string | null) {
  const current = await getMappedContact(contactId, { includeRelations: true })
  const payload = toBackendContactPayload({ ...current, howWeMet: notes ?? undefined })
  const updated = await apiClient.put<BackendContact>(`/contacts/${contactId}`, payload).then((response) => response.data)
  return mapBackendContact(updated, current.groups, current.celebrations)
}

export const contactsApi = {
  list: async (
    page = 0,
    size = 20,
    search?: string,
    groupId?: number,
    noGroup = false,
    sortBy = 'name_asc',
  ): Promise<PageResponse<Contact>> => {
    const endpoint = groupId ? `/groups/${groupId}/contacts` : '/contacts'
    const contacts = await apiClient.get<BackendContact[]>(endpoint).then((response) => response.data)
    const groupSummary = groupId
      ? await apiClient.get<BackendGroup>(`/groups/${groupId}`).then((response) => ({
          id: response.data.id,
          name: response.data.name,
          color: response.data.colorHex ?? '#3B82F6',
        })).catch(() => undefined)
      : undefined

    const mapped = contacts.map((contact) =>
      mapBackendContact(contact, groupSummary ? [groupSummary] : []),
    )

    return makePage(filterContacts(mapped, { search, noGroup, sortBy }), page, size)
  },

  get: (id: number): Promise<Contact> => getMappedContact(id, { includeRelations: true }),

  create: async (data: ContactRequest): Promise<Contact> => {
    const created = await apiClient.post<BackendContact>('/contacts', toBackendContactPayload(data)).then((response) => response.data)
    await syncSpecialDates(created.id, data.celebrations)
    return getMappedContact(created.id, { includeRelations: true })
  },

  update: async (id: number, data: ContactRequest): Promise<Contact> => {
    const current = await getMappedContact(id, { includeRelations: true })
    const merged = mergeContactPatch(current, data)
    const updated = await apiClient.put<BackendContact>(`/contacts/${id}`, toBackendContactPayload(merged)).then((response) => response.data)
    await syncSpecialDates(id, merged.celebrations)
    const celebrations = await listSpecialDateKeys(id).catch(() => merged.celebrations ?? [])
    return mapBackendContact(updated, current.groups, celebrations)
  },

  delete: (id: number) => apiClient.delete(`/contacts/${id}`),

  listDates: (contactId: number): Promise<ImportantDate[]> =>
    apiClient.get<BackendImportantDate[]>(`/contacts/${contactId}/important-dates`)
      .then((response) => response.data.map(mapImportantDate)),

  createDate: (contactId: number, data: ImportantDateRequest): Promise<ImportantDate> =>
    apiClient.post<BackendImportantDate>(`/contacts/${contactId}/important-dates`, toBackendImportantDate(data))
      .then((response) => mapImportantDate(response.data)),

  updateDate: (id: number, data: ImportantDateRequest): Promise<ImportantDate> => {
    const contactId = importantDateContactIndex.get(id) ?? data.contactId
    return apiClient.put<BackendImportantDate>(`/contacts/${contactId}/important-dates/${id}`, toBackendImportantDate(data))
      .then((response) => mapImportantDate(response.data))
  },

  deleteDate: (id: number) => {
    const contactId = importantDateContactIndex.get(id)
    return apiClient.delete(`/contacts/${contactId}/important-dates/${id}`)
  },

  listNotes: async (contactId: number): Promise<Note[]> => {
    const contact = await getMappedContact(contactId)
    if (!clean(contact.howWeMet)) return []
    noteContactIndex.set(contactId, contactId)
    return [{
      id: contactId,
      contactId,
      content: contact.howWeMet!,
      createdAt: contact.createdAt,
      updatedAt: contact.updatedAt,
    }]
  },

  createNote: async (contactId: number, content: string): Promise<Note> => {
    const existing = await contactsApi.listNotes(contactId)
    const nextNotes = [...existing.map((note) => note.content), content.trim()].filter(Boolean).join('\n\n')
    const updated = await updateContactNotes(contactId, nextNotes)
    noteContactIndex.set(contactId, contactId)
    return {
      id: contactId,
      contactId,
      content: updated.howWeMet ?? '',
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    }
  },

  updateNote: async (id: number, content: string): Promise<Note> => {
    const contactId = noteContactIndex.get(id) ?? id
    const updated = await updateContactNotes(contactId, content)
    return {
      id: contactId,
      contactId,
      content: updated.howWeMet ?? '',
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    }
  },

  deleteNote: async (id: number) => {
    const contactId = noteContactIndex.get(id) ?? id
    await updateContactNotes(contactId, null)
  },

  listAcademic: (contactId: number): Promise<AcademicFormation[]> =>
    listAcademicFormations(contactId),

  addAcademic: (contactId: number, data: AcademicFormationRequest): Promise<AcademicFormation> =>
    apiClient.post<BackendAcademicFormation>(`/contacts/${contactId}/academic-formations`, toBackendAcademicFormation(data))
      .then((response) => mapAcademicFormation(response.data)),

  updateAcademic: (formationId: number, data: AcademicFormationRequest): Promise<AcademicFormation> => {
    const contactId = academicContactIndex.get(formationId)
    return apiClient.put<BackendAcademicFormation>(`/contacts/${contactId}/academic-formations/${formationId}`, toBackendAcademicFormation(data))
      .then((response) => mapAcademicFormation(response.data))
  },

  deleteAcademic: (formationId: number) => {
    const contactId = academicContactIndex.get(formationId)
    return apiClient.delete(`/contacts/${contactId}/academic-formations/${formationId}`)
  },

  listOccupations: (contactId: number): Promise<ContactOccupation[]> =>
    listOccupationsForContact(contactId),

  addOccupation: (contactId: number, data: ContactOccupationRequest): Promise<ContactOccupation> =>
    apiClient.post<BackendContactOccupation>(`/contacts/${contactId}/occupations`, toBackendContactOccupation(data))
      .then((response) => mapContactOccupation(response.data)),

  updateOccupation: (occupationId: number, data: ContactOccupationRequest): Promise<ContactOccupation> => {
    const contactId = occupationContactIndex.get(occupationId)
    return apiClient.put<BackendContactOccupation>(`/contacts/${contactId}/occupations/${occupationId}`, toBackendContactOccupation(data))
      .then((response) => mapContactOccupation(response.data))
  },

  deleteOccupation: (occupationId: number) => {
    const contactId = occupationContactIndex.get(occupationId)
    return apiClient.delete(`/contacts/${contactId}/occupations/${occupationId}`)
  },
}
