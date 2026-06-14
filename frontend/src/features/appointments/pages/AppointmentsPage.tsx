import { useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Search,
  Trash2,
  UserRound,
} from 'lucide-react'
import { format, isPast, isToday, isValid, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { contactsApi } from '../../contacts/api'
import type { Contact } from '../../contacts/types'
import {
  Avatar,
  Button,
  ConfirmDeleteAllModal,
  EmptyState,
  Input,
  Modal,
  Select,
  Spinner,
  Textarea,
} from '../../../core/components/ui'
import { appointmentsApi } from '../api'
import type { Appointment, AppointmentRequest } from '../types'

type FilterMode = 'all' | 'upcoming' | 'past'

type FormState = {
  title: string
  startsAt: string
  endsAt: string
  location: string
  description: string
  contactId: string
}

const EMPTY_FORM: FormState = {
  title: '',
  startsAt: '',
  endsAt: '',
  location: '',
  description: '',
  contactId: '',
}

function toLocalInput(value?: string) {
  return value ? value.slice(0, 16) : ''
}

function parseAppointmentDate(value?: string) {
  if (!value) return null
  const date = parseISO(value)
  return isValid(date) ? date : null
}

function formatDateTime(value?: string) {
  const date = parseAppointmentDate(value)
  return date ? format(date, "d 'de' MMMM 'às' HH:mm", { locale: ptBR }) : 'Sem data'
}

function appointmentState(appointment: Appointment) {
  const date = parseAppointmentDate(appointment.startsAt)
  if (!date) return { label: 'Sem data', className: 'text-gray-500', dot: 'bg-gray-400' }
  if (isToday(date)) return { label: 'Hoje', className: 'text-primary-600 dark:text-primary-400', dot: 'bg-primary-500' }
  if (isPast(date)) return { label: 'Passado', className: 'text-gray-500', dot: 'bg-gray-400' }
  return { label: 'Agendado', className: 'text-amber-600 dark:text-amber-400', dot: 'bg-amber-400' }
}

function toRequest(form: FormState): AppointmentRequest {
  return {
    title: form.title,
    startsAt: form.startsAt,
    endsAt: form.endsAt || undefined,
    location: form.location || undefined,
    description: form.description || undefined,
    contactId: form.contactId ? Number(form.contactId) : undefined,
  }
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<FilterMode>('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const [appointmentList, contactPage] = await Promise.all([
        appointmentsApi.list(),
        contactsApi.list(0, 1000),
      ])
      setAppointments(appointmentList)
      setContacts(contactPage.content)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const displayedAppointments = useMemo(() => {
    const query = search.trim().toLowerCase()
    const now = new Date()
    const filtered = appointments.filter((appointment) => {
      const start = parseAppointmentDate(appointment.startsAt)
      if (filter === 'upcoming' && start && start < now && !isToday(start)) return false
      if (filter === 'past' && (!start || start >= now || isToday(start))) return false
      if (!query) return true
      return [
        appointment.title,
        appointment.contactName,
        appointment.location,
        appointment.description,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(query))
    })

    return [...filtered].sort((a, b) => a.startsAt.localeCompare(b.startsAt))
  }, [appointments, filter, search])

  const upcomingCount = appointments.filter((appointment) => {
    const date = parseAppointmentDate(appointment.startsAt)
    return date ? date >= new Date() || isToday(date) : false
  }).length
  const pastCount = appointments.length - upcomingCount

  function openNew() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(appointment: Appointment) {
    setEditing(appointment)
    setForm({
      title: appointment.title,
      startsAt: toLocalInput(appointment.startsAt),
      endsAt: toLocalInput(appointment.endsAt),
      location: appointment.location ?? '',
      description: appointment.description ?? '',
      contactId: appointment.contactId ? String(appointment.contactId) : '',
    })
    setModalOpen(true)
  }

  async function save() {
    if (!form.title.trim() || !form.startsAt) return
    setSaving(true)
    try {
      if (editing) {
        const updated = await appointmentsApi.update(editing.id, toRequest(form))
        setAppointments((current) => current.map((appointment) => appointment.id === updated.id ? updated : appointment))
      } else {
        const created = await appointmentsApi.create(toRequest(form))
        setAppointments((current) => [...current, created])
      }
      setModalOpen(false)
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await appointmentsApi.delete(deleteTarget.id)
      setAppointments((current) => current.filter((appointment) => appointment.id !== deleteTarget.id))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  async function deleteAll() {
    await Promise.allSettled(appointments.map((appointment) => appointmentsApi.delete(appointment.id)))
    setAppointments([])
    setShowResetModal(false)
    await load()
  }

  const contactOptions = [
    { value: '', label: 'Sem contato vinculado' },
    ...contacts.map((contact) => ({ value: String(contact.id), label: contact.fullName })),
  ]

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>
  }

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Compromissos</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {appointments.length} compromisso{appointments.length !== 1 ? 's' : ''} · {upcomingCount} futuro{upcomingCount !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {appointments.length > 0 && (
            <button
              onClick={() => setShowResetModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-danger-500 hover:bg-danger-500/10 border border-danger-500/20 transition-colors"
            >
              <Trash2 size={13} />
              <span className="hidden sm:inline">Limpar</span>
            </button>
          )}
          <Button icon={<Plus size={14} />} size="sm" onClick={openNew}>Novo</Button>
        </div>
      </div>

      {appointments.length > 0 && (
        <div className="space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              className="input pl-9 text-sm w-full"
              placeholder="Buscar compromisso..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {([
              { key: 'all', label: 'Todos', count: appointments.length },
              { key: 'upcoming', label: 'Futuros', count: upcomingCount },
              { key: 'past', label: 'Passados', count: pastCount },
            ] as const).map((item) => (
              <button
                key={item.key}
                onClick={() => setFilter(item.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  filter === item.key
                    ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                    : 'border-light-border dark:border-dark-border text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                {item.label} · {item.count}
              </button>
            ))}
          </div>
        </div>
      )}

      {appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck size={40} />}
          title="Nenhum compromisso"
          action={<Button icon={<Plus size={14} />} size="sm" onClick={openNew}>Criar compromisso</Button>}
        />
      ) : displayedAppointments.length === 0 ? (
        <EmptyState icon={<Search size={36} />} title="Nenhum resultado" />
      ) : (
        <div className="space-y-2">
          {displayedAppointments.map((appointment) => {
            const state = appointmentState(appointment)
            return (
              <div key={appointment.id} className="card p-4 border border-light-border dark:border-dark-border">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary-500/10 text-primary-500 flex items-center justify-center shrink-0">
                    <CalendarCheck size={17} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 break-words">{appointment.title}</h2>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${state.className}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${state.dot}`} />
                        {state.label}
                      </span>
                    </div>
                    <div className="mt-2 space-y-1.5 text-xs text-gray-500 dark:text-gray-400">
                      <p className="flex items-center gap-2">
                        <Clock size={13} className="text-gray-400 shrink-0" />
                        <span>{formatDateTime(appointment.startsAt)}</span>
                      </p>
                      {appointment.endsAt && (
                        <p className="flex items-center gap-2">
                          <Clock size={13} className="text-gray-400 shrink-0" />
                          <span>Termina em {formatDateTime(appointment.endsAt)}</span>
                        </p>
                      )}
                      {appointment.location && (
                        <p className="flex items-center gap-2">
                          <MapPin size={13} className="text-gray-400 shrink-0" />
                          <span className="break-words">{appointment.location}</span>
                        </p>
                      )}
                      {appointment.contactName && (
                        <p className="flex items-center gap-2">
                          <UserRound size={13} className="text-gray-400 shrink-0" />
                          <span className="break-words">{appointment.contactName}</span>
                        </p>
                      )}
                    </div>
                    {appointment.description && (
                      <p className="mt-3 text-sm text-gray-600 dark:text-gray-300 break-words">{appointment.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(appointment)}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-primary-500 hover:bg-primary-500/10 transition-colors"
                      title="Editar"
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(appointment)}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-danger-500 hover:bg-danger-500/10 transition-colors"
                      title="Excluir"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar compromisso' : 'Novo compromisso'}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Título"
            placeholder="Café, reunião, ligação..."
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            autoFocus
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Início"
              type="datetime-local"
              value={form.startsAt}
              onChange={(event) => setForm((current) => ({ ...current, startsAt: event.target.value }))}
            />
            <Input
              label="Fim"
              type="datetime-local"
              value={form.endsAt}
              onChange={(event) => setForm((current) => ({ ...current, endsAt: event.target.value }))}
            />
          </div>
          <Select
            label="Contato"
            options={contactOptions}
            value={form.contactId}
            onChange={(event) => setForm((current) => ({ ...current, contactId: event.target.value }))}
          />
          <Input
            label="Local"
            placeholder="Online, escritório, cafeteria..."
            value={form.location}
            onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
          />
          <Textarea
            label="Descrição"
            placeholder="Contexto, pauta ou observações"
            rows={4}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={save} loading={saving} disabled={!form.title.trim() || !form.startsAt}>
              {editing ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Excluir compromisso" size="sm">
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-danger-500/5 border border-danger-500/20 rounded-xl">
              <Avatar name={deleteTarget.title} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100 break-words">{deleteTarget.title}</p>
                <p className="text-xs text-gray-400">{formatDateTime(deleteTarget.startsAt)}</p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Esta ação remove o compromisso da sua agenda.</p>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete} loading={deleting}>Excluir</Button>
            </div>
          </div>
        )}
      </Modal>

      {showResetModal && (
        <ConfirmDeleteAllModal
          entityName="compromissos"
          totalCount={appointments.length}
          onConfirm={deleteAll}
          onClose={() => setShowResetModal(false)}
        />
      )}
    </div>
  )
}
