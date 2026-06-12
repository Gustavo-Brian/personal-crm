import type { Appointment } from '../appointments/types'
import type { ImportantDate } from '../contacts/types'

export interface ContactStats {
  averageAge:          number | null
  youngestAge:         number | null
  oldestAge:           number | null
  averageCompletenessScore: number
  incompleteProfileRate: number
  basicComplete:       number
  basicIncomplete:     number
  withBirthdate:       number
  withPhone:           number
  withEmail:           number
  withAddress:         number
  withContactMethodComplete: number
  withoutPhone:        number
  withoutEmail:        number
  withoutAddress:      number
  averagePhonesPerContact: number
  averageEmailsPerContact: number
  recentUpdateRate:    number
  staleContacts:       number
  averageDaysSinceCreated: number | null
  averageDaysSinceUpdated: number | null
  withGroups:          number
  averageGroupSize:    number
  largestGroupName:    string | null
  largestGroupSize:    number
  averageGroupsPerGroupedContact: number
  genderDistribution:  Record<string, number>
  sexualityDistribution: Record<string, number>
  inNoGroup:           number
  ageRangeDistribution?: Record<string, number>
  stateDistribution?:  Record<string, number>
  jobTitleDistribution?: Record<string, number>
  geographicConcentrationLabel: string | null
  geographicConcentrationPercent: number
}

export interface DashboardData {
  totalContacts:        number
  totalGroups:          number
  totalAppointments:    number
  todayBirthdays:       ImportantDate[]
  upcomingDates:        ImportantDate[]
  upcomingAppointments: Appointment[]
  groupDistribution:    { groupId: number; name: string; color: string; contactCount: number }[]
  stats?:               ContactStats
}
