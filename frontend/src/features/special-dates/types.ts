export interface SpecialDateContact {
  id: number; fullName: string; firstName: string; gender?: string;
  phone?: string; email?: string
}

export interface SpecialDate {
  key: string; code?: string; emoji: string; name: string; description: string;
  date?: string; type: string;
  daysUntil: number; isToday: boolean;
  contacts: SpecialDateContact[]
}

export const SPECIAL_DATE_CATALOG = [
  { key: 'ano_novo',      emoji: '🎆', name: 'Ano Novo' },
  { key: 'carnaval',      emoji: '🎉', name: 'Carnaval' },
  { key: 'sexta_santa',   emoji: '✝️', name: 'Sexta-feira Santa' },
  { key: 'pascoa',        emoji: '🐣', name: 'Páscoa' },
  { key: 'dia_maes',      emoji: '💐', name: 'Dia das Mães' },
  { key: 'dia_namorados', emoji: '💑', name: 'Dia dos Namorados' },
  { key: 'dia_amigos',    emoji: '🤝', name: 'Dia da Amizade' },
  { key: 'dia_pais',      emoji: '👔', name: 'Dia dos Pais' },
  { key: 'natal',         emoji: '🎄', name: 'Natal' },
] as const

export type SpecialDateKey = typeof SPECIAL_DATE_CATALOG[number]['key']
