export const SPECIAL_DATE_CATALOG = [
  {
    key: 'ano_novo',
    code: 'NEW_YEAR',
    emoji: '🎆',
    name: 'Ano Novo',
    description: 'Primeiro dia do ano.',
  },
  {
    key: 'carnaval',
    code: 'CARNIVAL',
    emoji: '🎉',
    name: 'Carnaval',
    description: 'Data sazonal para retomar conversas e reencontros.',
  },
  {
    key: 'sexta_santa',
    code: 'GOOD_FRIDAY',
    emoji: '✝️',
    name: 'Sexta-feira Santa',
    description: 'Data religiosa calculada anualmente.',
  },
  {
    key: 'pascoa',
    code: 'EASTER',
    emoji: '🐣',
    name: 'Páscoa',
    description: 'Data religiosa e familiar.',
  },
  {
    key: 'dia_maes',
    code: 'MOTHERS_DAY',
    emoji: '💐',
    name: 'Dia das Mães',
    description: 'Data de relacionamento familiar.',
  },
  {
    key: 'dia_namorados',
    code: 'VALENTINES_DAY',
    emoji: '💕',
    name: 'Dia dos Namorados',
    description: 'Data de relacionamento afetivo.',
  },
  {
    key: 'dia_amigos',
    code: 'FRIENDSHIP_DAY',
    emoji: '🤝',
    name: 'Dia da Amizade',
    description: 'Data para reativar vínculos de amizade.',
  },
  {
    key: 'dia_pais',
    code: 'FATHERS_DAY',
    emoji: '👔',
    name: 'Dia dos Pais',
    description: 'Data de relacionamento familiar.',
  },
  {
    key: 'natal',
    code: 'CHRISTMAS',
    emoji: '🎄',
    name: 'Natal',
    description: 'Data de celebração e mensagens pessoais.',
  },
] as const

export type SpecialDateKey = typeof SPECIAL_DATE_CATALOG[number]['key']
export type SpecialDateCode = typeof SPECIAL_DATE_CATALOG[number]['code']

export type SpecialDateCategory = 'HOLIDAY' | 'OBSERVANCE' | 'RELATIONSHIP' | string

export interface SpecialDateContact {
  id: number
  associationId?: number
  fullName: string
  firstName: string
  gender?: string
  phone?: string
  email?: string
}

export interface SpecialDate {
  key: SpecialDateKey | string
  code: SpecialDateCode | string
  emoji: string
  name: string
  description: string
  date: string
  type: SpecialDateCategory
  daysUntil: number
  isToday: boolean
  contacts: SpecialDateContact[]
}
