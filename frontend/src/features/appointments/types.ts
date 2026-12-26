export interface Appointment {
  version?: number
  id: number
  title: string
  startsAt: string
  endsAt?: string
  location?: string
  description?: string
  contactId?: number
  contactName?: string
  createdAt: string
  updatedAt: string
}

export interface AppointmentRequest {
  title: string
  startsAt: string
  endsAt?: string
  location?: string
  description?: string
  contactId?: number
}
