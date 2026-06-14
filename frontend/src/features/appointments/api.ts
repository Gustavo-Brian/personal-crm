import apiClient from '../../core/api/client'
import type { Appointment, AppointmentRequest } from './types'

type BackendAppointment = {
  id: number
  contactId?: number | null
  title: string
  startsAt: string | number[]
  endsAt?: string | number[] | null
  location?: string | null
  description?: string | null
  createdAt: string
  updatedAt: string
}

type BackendContact = {
  id: number
  name: string
}

type BackendAppointmentPayload = {
  title: string
  startsAt: string
  endsAt: string | null
  location: string | null
  description: string | null
  contactId: number | null
}

function clean(value?: string | null) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function normalizeDateTime(value?: string | number[] | null) {
  if (!value) return undefined
  if (Array.isArray(value)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value
    const pad = (part: number) => String(part).padStart(2, '0')
    return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`
  }
  return value
}

export function mapBackendAppointment(
  appointment: BackendAppointment,
  contactNames: Map<number, string> = new Map(),
): Appointment {
  const contactId = appointment.contactId ?? undefined
  return {
    id: appointment.id,
    title: appointment.title,
    startsAt: normalizeDateTime(appointment.startsAt) ?? '',
    endsAt: normalizeDateTime(appointment.endsAt),
    location: appointment.location ?? undefined,
    description: appointment.description ?? undefined,
    contactId,
    contactName: contactId ? contactNames.get(contactId) : undefined,
    createdAt: appointment.createdAt,
    updatedAt: appointment.updatedAt,
  }
}

export function toBackendAppointmentPayload(data: AppointmentRequest): BackendAppointmentPayload {
  return {
    title: clean(data.title) ?? 'Untitled appointment',
    startsAt: data.startsAt,
    endsAt: clean(data.endsAt) ?? null,
    location: clean(data.location) ?? null,
    description: clean(data.description) ?? null,
    contactId: data.contactId ? Number(data.contactId) : null,
  }
}

async function getContactNames() {
  const contacts = await apiClient
    .get<BackendContact[]>('/contacts')
    .then((response) => response.data)
    .catch(() => [])
  return new Map(contacts.map((contact) => [contact.id, contact.name]))
}

async function mapAppointments(appointments: BackendAppointment[]) {
  const contactNames = await getContactNames()
  return appointments.map((appointment) => mapBackendAppointment(appointment, contactNames))
}

export const appointmentsApi = {
  list: async (): Promise<Appointment[]> => {
    const appointments = await apiClient
      .get<BackendAppointment[]>('/appointments')
      .then((response) => response.data)
    return mapAppointments(appointments)
  },

  upcoming: async (): Promise<Appointment[]> => {
    const appointments = await apiClient
      .get<BackendAppointment[]>('/appointments/upcoming')
      .then((response) => response.data)
    return mapAppointments(appointments)
  },

  create: async (data: AppointmentRequest): Promise<Appointment> => {
    const created = await apiClient
      .post<BackendAppointment>('/appointments', toBackendAppointmentPayload(data))
      .then((response) => response.data)
    const contactNames = await getContactNames()
    return mapBackendAppointment(created, contactNames)
  },

  update: async (id: number, data: AppointmentRequest): Promise<Appointment> => {
    const updated = await apiClient
      .put<BackendAppointment>(`/appointments/${id}`, toBackendAppointmentPayload(data))
      .then((response) => response.data)
    const contactNames = await getContactNames()
    return mapBackendAppointment(updated, contactNames)
  },

  delete: (id: number) => apiClient.delete(`/appointments/${id}`),
}
