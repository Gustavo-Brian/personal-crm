export interface PersonalDate {
  sourceId: number
  eventDate: string
  importantDateType: 'BIRTHDAY' | 'ANNIVERSARY' | 'WORK' | 'FAMILY' | 'OTHER'
  title: string
  contactId: number
  contactName: string
}

export interface DashboardTotals {
  contacts: number
  groups: number
}
