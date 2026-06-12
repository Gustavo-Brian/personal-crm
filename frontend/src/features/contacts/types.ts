export interface ContactPhone { id: number; phone: string; type: string }
export interface ContactEmail { id: number; email: string; type: string }
export interface ContactAddress {
  id: number; street?: string; number?: string; neighborhood?: string;
  city?: string; state?: string; zip?: string; country?: string
}
export interface GroupSummary { id: number; name: string; color: string; icon?: string }

export interface Contact {
  id: number; firstName: string; lastName: string; nickname?: string; fullName: string;
  birthdate?: string; gender?: string; sexuality?: string; relationship?: string; celebrations?: string[];
  profession?: string; company?: string; areaOfWork?: string; academicStatus?: string;
  academicCourse?: string; academicInstitution?: string; academicTitle?: string; graduationYear?: number;
  howWeMet?: string;
  instagram?: string; whatsapp?: string; twitter?: string; discord?: string; linkedin?: string; telegram?: string; tiktok?: string;
  occupations?: ContactOccupation[]; academicFormations?: AcademicFormation[];
  phones: ContactPhone[]; emails: ContactEmail[];
  address?: ContactAddress; groups: GroupSummary[];
  createdAt: string; updatedAt: string
}

export interface ContactRequest {
  firstName?: string; lastName?: string; nickname?: string;
  birthdate?: string; gender?: string; sexuality?: string; relationship?: string;
  profession?: string; company?: string; areaOfWork?: string; academicStatus?: string;
  academicCourse?: string; academicInstitution?: string; academicTitle?: string; graduationYear?: number;
  howWeMet?: string;
  instagram?: string; whatsapp?: string; twitter?: string; discord?: string; linkedin?: string; telegram?: string; tiktok?: string;
  occupations?: ContactOccupationRequest[];
  academicFormations?: AcademicFormationRequest[];
  celebrations?: string[];
  phones?: { phone: string; type: string }[];
  emails?: { email: string; type: string }[];
  address?: {
    street?: string; number?: string; neighborhood?: string;
    city?: string; state?: string; zip?: string; country?: string
  }
}

export interface ImportantDate {
  id: number; contactId: number; contactName: string;
  date: string; nextDate?: string; type: string; description?: string;
  recurring: boolean; createdAt: string
}

export interface Note {
  id: number; contactId: number; content: string;
  createdAt: string; updatedAt: string
}

export interface ContactFilters {
  search?: string
  groupId?: number
  noGroup?: boolean
  sortBy?: string
}

export interface AcademicFormation {
  id: number
  level: string
  course?: string
  institution?: string
  startYear?: number
  endYear?: number
  status: string
  description?: string
}

export interface AcademicFormationRequest {
  level?: string
  course?: string
  institution?: string
  startYear?: number
  endYear?: number
  status?: string
  description?: string
}

export interface ContactOccupation {
  id: number
  title: string
  organization?: string
  area?: string
  startYear?: number
  endYear?: number
  currentRole: boolean
  description?: string
}

export interface ContactOccupationRequest {
  title?: string
  organization?: string
  area?: string
  startYear?: number
  endYear?: number
  currentRole?: boolean
  description?: string
}

export const ACADEMIC_LEVELS = [
  { value: 'TECNICO',        label: 'Técnico' },
  { value: 'TECNOLOGICO',    label: 'Tecnólogo' },
  { value: 'BACHARELADO',    label: 'Bacharelado' },
  { value: 'LICENCIATURA',   label: 'Licenciatura' },
  { value: 'POS_GRADUACAO',  label: 'Pós-Graduação' },
  { value: 'MBA',            label: 'MBA' },
  { value: 'MESTRADO',       label: 'Mestrado' },
  { value: 'DOUTORADO',      label: 'Doutorado' },
  { value: 'POS_DOUTORADO',  label: 'Pós-Doutorado' },
  { value: 'PHD',            label: 'PhD' },
  { value: 'OUTRO',          label: 'Outro' },
]

export const ACADEMIC_STATUS = [
  { value: 'CURSANDO',   label: 'Cursando' },
  { value: 'CONCLUIDO',  label: 'Concluído' },
  { value: 'TRANCADO',   label: 'Trancado' },
  { value: 'ABANDONADO', label: 'Abandonado' },
]
