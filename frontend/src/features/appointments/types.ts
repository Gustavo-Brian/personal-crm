export interface Appointment {
  id: number; title: string; description?: string;
  startDate: string; endDate?: string;
  recurrence: string; completed: boolean;
  contactId?: number; contactName?: string;
  createdAt: string; updatedAt: string
}

export interface Contact {
  id: number
  firstName: string
  lastName?: string
  fullName: string
}
