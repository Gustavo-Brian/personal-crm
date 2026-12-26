import { reportFailure } from '../../../core/api/client'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarDays,
  CalendarHeart,
  Clock,
  HeartHandshake,
  Mail,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { format, isValid, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { contactsApi } from '../../contacts/api'
import type { Contact } from '../../contacts/types'
import {
  Avatar,
  Button,
  EmptyState,
  Input,
  Modal,
  Select,
  Spinner,
} from '../../../core/components/ui'
import { specialDatesApi } from '../api'
import type { SpecialDate, SpecialDateContact } from '../types'

type PeriodFilter = '30' | '90' | '365'

type Section = {
  id: string
  title: string
  tone: string
  dates: SpecialDate[]
}

const PERIOD_OPTIONS: { value: PeriodFilter; label: string }[] = [
  { value: '30', label: '30 dias' },
  { value: '90', label: '90 dias' },
  { value: '365', label: '12 meses' },
]

const CATEGORY_LABEL: Record<string, string> = {
  HOLIDAY: 'Feriado',
  OBSERVANCE: 'Data comemorativa',
  RELATIONSHIP: 'Relacionamento',
}

const CATEGORY_COLOR: Record<string, string> = {
  HOLIDAY: '#3B82F6',
  OBSERVANCE: '#8B5CF6',
  RELATIONSHIP: '#10B981',
}

function formatDate(value: string) {
  const parsed = parseISO(value)
  return isValid(parsed) ? format(parsed, "d 'de' MMMM", { locale: ptBR }) : 'Data inválida'
}

function formatDistance(days: number) {
  if (days === 0) return 'Hoje'
  if (days === 1) return 'Amanhã'
  return `Em ${days} dias`
}

function contactLabel(contact: Contact) {
  return contact.fullName || [contact.firstName, contact.lastName].filter(Boolean).join(' ')
}

function contactSubtitle(contact: SpecialDateContact) {
  return contact.phone ?? contact.email ?? 'Sem telefone ou email'
}

function categoryColor(type: string) {
  return CATEGORY_COLOR[type] ?? '#6B7280'
}

function SpecialDateIcon({ type }: { type: string }) {
  const Icon = type === 'RELATIONSHIP' ? HeartHandshake : type === 'HOLIDAY' ? CalendarDays : CalendarHeart
  return <Icon size={20} />
}

function SummaryItem({
  label,
  value,
  icon,
}: {
  label: string
  value: string | number
  icon: React.ReactNode
}) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-primary-500/10 text-primary-500">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-400">{label}</p>
        <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{value}</p>
      </div>
    </div>
  )
}

function ContactRow({
  contact,
  onRemove,
  removing,
}: {
  contact: SpecialDateContact
  onRemove: () => void
  removing: boolean
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl px-3 py-2 bg-light-hover/70 dark:bg-dark-hover/70">
      <Avatar name={contact.fullName} size="sm" />
      <Link to={`/contacts/${contact.id}`} className="min-w-0 flex-1 group">
        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate group-hover:text-primary-500">
          {contact.fullName}
        </p>
        <p className="text-xs text-gray-400 truncate">{contactSubtitle(contact)}</p>
      </Link>
      {contact.phone ? <Phone size={13} className="text-gray-400" /> : contact.email ? <Mail size={13} className="text-gray-400" /> : null}
      {contact.associationId && (
        <button
          type="button"
          onClick={onRemove}
          disabled={removing}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-danger-500 hover:bg-danger-500/10 transition-colors disabled:opacity-40"
          title="Remover contato desta data"
        >
          {removing ? <Spinner size="sm" /> : <Trash2 size={14} />}
        </button>
      )}
    </div>
  )
}

function SpecialDateCard({
  specialDate,
  onAdd,
  onRemove,
  removingAssociation,
}: {
  specialDate: SpecialDate
  onAdd: (date: SpecialDate) => void
  onRemove: (contact: SpecialDateContact) => void
  removingAssociation: number | null
}) {
  const color = categoryColor(specialDate.type)

  return (
    <article className="card overflow-hidden">
      <div className="h-1" style={{ backgroundColor: color }} />
      <div className="p-4 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${color}18`, color, border: `1px solid ${color}35` }}
          >
            <SpecialDateIcon type={specialDate.type} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 break-words">{specialDate.name}</h3>
                <p className="text-xs text-gray-400 mt-0.5">{formatDate(specialDate.date)}</p>
              </div>
              <span
                className="shrink-0 text-[11px] font-semibold px-2 py-1 rounded-full"
                style={{ backgroundColor: `${color}18`, color }}
              >
                {formatDistance(specialDate.daysUntil)}
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{specialDate.description}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="badge" style={{ backgroundColor: `${color}18`, color, borderColor: `${color}35` }}>
                {CATEGORY_LABEL[specialDate.type] ?? specialDate.type}
              </span>
              <span className="badge border-gray-200 dark:border-dark-border text-gray-500 dark:text-gray-400">
                {specialDate.contacts.length} contato{specialDate.contacts.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>
        </div>

        {specialDate.contacts.length > 0 && (
          <div className="space-y-2">
            {specialDate.contacts.map((contact) => (
              <ContactRow
                key={contact.id}
                contact={contact}
                removing={removingAssociation === contact.associationId}
                onRemove={() => onRemove(contact)}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => onAdd(specialDate)}
          className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-primary-500 bg-primary-500/10 hover:bg-primary-500/15 transition-colors"
        >
          <Plus size={14} />
          Associar contato
        </button>
      </div>
    </article>
  )
}

export default function SpecialDatesPage() {
  const [dates, setDates] = useState<SpecialDate[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState<PeriodFilter>('90')
  const [search, setSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState<SpecialDate | null>(null)
  const [selectedContact, setSelectedContact] = useState('')
  const [saving, setSaving] = useState(false)
  const [removingAssociation, setRemovingAssociation] = useState<number | null>(null)

  async function load() {
    setLoading(true)
    setError('')
    try {
      const [specialDates, contactPage] = await Promise.all([
        specialDatesApi.upcoming(Number(period)),
        contactsApi.list(0, 1000),
      ])
      setDates(specialDates)
      setContacts(contactPage.content)
    } catch {
      setError('Não foi possível carregar as celebrações.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [period])

  const contactOptions = useMemo(() => {
    const associated = new Set(selectedDate?.contacts.map((contact) => contact.id) ?? [])
    return contacts
      .filter((contact) => !associated.has(contact.id))
      .map((contact) => ({ value: String(contact.id), label: contactLabel(contact) }))
  }, [contacts, selectedDate])

  const filteredDates = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return dates

    return dates.filter((date) =>
      [
        date.name,
        date.description,
        CATEGORY_LABEL[date.type],
        date.contacts.map((contact) => contact.fullName).join(' '),
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query)),
    )
  }, [dates, search])

  const sections: Section[] = [
    {
      id: 'today',
      title: 'Hoje',
      tone: 'text-primary-500',
      dates: filteredDates.filter((date) => date.isToday),
    },
    {
      id: 'week',
      title: 'Próximos 7 dias',
      tone: 'text-amber-500',
      dates: filteredDates.filter((date) => !date.isToday && date.daysUntil <= 7),
    },
    {
      id: 'later',
      title: 'Mais adiante',
      tone: 'text-gray-400',
      dates: filteredDates.filter((date) => !date.isToday && date.daysUntil > 7),
    },
  ]

  const totalAssociations = dates.reduce((total, date) => total + date.contacts.length, 0)
  const nextDate = dates[0]

  function openAddModal(date: SpecialDate) {
    setSelectedDate(date)
    setSelectedContact('')
  }

  async function addContact() {
    if (!selectedDate || !selectedContact) return
    setSaving(true)
    try {
      await specialDatesApi.addContact(Number(selectedContact), selectedDate.code)
      setSelectedDate(null)
      await load()
    } catch (error) {
      reportFailure(error)
    } finally {
      setSaving(false)
    }
  }

  async function removeContact(date: SpecialDate, contact: SpecialDateContact) {
    if (!contact.associationId) return
    setRemovingAssociation(contact.associationId)
    try {
      await specialDatesApi.removeContact(contact.id, contact.associationId)
      setDates((current) =>
        current.map((item) =>
          item.code === date.code
            ? { ...item, contacts: item.contacts.filter((existing) => existing.id !== contact.id) }
            : item,
        ),
      )
    } catch (error) {
      reportFailure(error)
    } finally {
      setRemovingAssociation(null)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Celebrações</h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Acompanhe datas recorrentes e vincule contatos aos momentos que pedem uma mensagem.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Clock size={14} />
          <span>{dates.length} data{dates.length === 1 ? '' : 's'} no período</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SummaryItem label="Próxima data" value={nextDate ? nextDate.name : 'Nenhuma'} icon={<CalendarHeart size={18} />} />
        <SummaryItem label="Contatos associados" value={totalAssociations} icon={<Users size={18} />} />
        <SummaryItem label="Janela selecionada" value={PERIOD_OPTIONS.find((option) => option.value === period)?.label ?? '90 dias'} icon={<CalendarDays size={18} />} />
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_180px] gap-3">
          <Input
            icon={<Search size={16} />}
            placeholder="Buscar por data, categoria ou contato"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            options={PERIOD_OPTIONS}
            value={period}
            onChange={(event) => setPeriod(event.target.value as PeriodFilter)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : error ? (
        <EmptyState
          icon={<CalendarHeart size={36} />}
          title="Celebrações indisponíveis"
          description={error}
          action={<Button onClick={load} variant="secondary">Tentar novamente</Button>}
        />
      ) : filteredDates.length === 0 ? (
        <EmptyState
          icon={<CalendarHeart size={36} />}
          title="Nenhuma celebração encontrada"
          description="Ajuste a busca ou aumente a janela de datas."
        />
      ) : (
        <div className="space-y-6">
          {sections.filter((section) => section.dates.length > 0).map((section) => (
            <section key={section.id} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className={`text-xs font-bold uppercase tracking-widest ${section.tone}`}>{section.title}</h2>
                <span className="text-xs text-gray-400">{section.dates.length}</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {section.dates.map((date) => (
                  <SpecialDateCard
                    key={date.code}
                    specialDate={date}
                    onAdd={openAddModal}
                    onRemove={(contact) => removeContact(date, contact)}
                    removingAssociation={removingAssociation}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal
        open={!!selectedDate}
        onClose={() => setSelectedDate(null)}
        title={selectedDate ? `Associar contato a ${selectedDate.name}` : 'Associar contato'}
        size="sm"
      >
        <div className="space-y-4">
          {contactOptions.length > 0 ? (
            <Select
              label="Contato"
              options={contactOptions}
              value={selectedContact}
              onChange={(event) => setSelectedContact(event.target.value)}
            />
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Todos os contatos disponíveis já estão associados a esta data.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setSelectedDate(null)}>Cancelar</Button>
            <Button onClick={addContact} loading={saving} disabled={!selectedContact || contactOptions.length === 0}>
              Associar
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
