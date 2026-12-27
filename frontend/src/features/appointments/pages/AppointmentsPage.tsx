import { reportFailure } from '../../../core/api/client'
import { useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  Edit3,
  MapPin,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { format, isPast, isToday, isValid, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { contactsApi } from '../../contacts/api'
import type { Contact } from '../../contacts/types'
import {
  Avatar,
  Button,
  EmptyState,
  Input,
  SearchInput,
  Modal,
  Select,
  Spinner,
  Textarea,
} from '../../../core/components/ui'
import { AppointmentTime } from '../AppointmentTime'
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
  return date ? format(date, "EEE, dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : 'Sem data'
}

function appointmentState(appointment: Appointment) {
  const date = parseAppointmentDate(appointment.startsAt)
  if (!date) return { label: 'Sem data', className: 'text-gray-500', dot: 'bg-gray-400' }
  if (isToday(date)) return { label: 'Hoje', className: 'text-primary-600 dark:text-primary-400', dot: 'bg-primary-500' }
  if (isPast(date)) return { label: 'Passado', className: 'text-gray-500', dot: 'bg-gray-400' }
  return { label: 'Agendado', className: 'accent', dot: 'bg-amber-400' }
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
  const [filter, setFilter] = useState<FilterMode>('upcoming')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [loadFailed, setLoadFailed] = useState(false)

  async function load() {
    setLoadFailed(false)
    setLoading(true)
    try {
      const [appointmentList, contactPage] = await Promise.all([
        appointmentsApi.list(),
        contactsApi.list(0, 1000),
      ])
      setAppointments(appointmentList)
      setContacts(contactPage.content)
    } catch {
      setLoadFailed(true)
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

  const invalidEnd = !!(form.endsAt && form.startsAt && form.endsAt <= form.startsAt)

  async function save() {
    if (saving || !form.title.trim() || !form.startsAt || invalidEnd) return
    setSaving(true)
    try {
      const contactName = contacts.find(c => c.id === Number(form.contactId))?.fullName
      if (editing) {
        const updated = await appointmentsApi.update(editing.id, editing.version, toRequest(form))
        setAppointments((current) => current.map((appointment) => appointment.id === updated.id ? { ...updated, contactName } : appointment))
      } else {
        const created = await appointmentsApi.create(toRequest(form))
        setAppointments((current) => [...current, { ...created, contactName }])
      }
      const start = parseISO(form.startsAt)
      if (filter !== 'all') setFilter(isPast(start) && !isToday(start) ? 'past' : 'upcoming')
      setSearch('')
      setModalOpen(false)
    } catch (error) {
      reportFailure(error)
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await appointmentsApi.delete(deleteTarget.id, deleteTarget.version)
      setAppointments((current) => current.filter((appointment) => appointment.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (error) {
      reportFailure(error)
    } finally {
      setDeleting(false)
    }
  }

  const contactOptions = [
    { value: '', label: 'Sem contato vinculado' },
    ...contacts.map((contact) => ({ value: String(contact.id), label: contact.fullName })),
  ]

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner size="lg" /></div>
  }

  if (loadFailed) return <p role="alert">Falha ao carregar. <button className="underline" onClick={load}>Tentar novamente</button></p>

  return (
    <div className="space-y-4">
      <div className="page-heading">
        <h2>Compromissos</h2>
        <Button icon={<Plus size={16} />} onClick={openNew}>Novo compromisso</Button>
      </div>
      {appointments.length > 0 && <>
        <SearchInput placeholder="Buscar compromisso" value={search} onChange={setSearch} />
        <div className="flex flex-wrap gap-1" role="group" aria-label="Período">
          {([
            ['upcoming', 'Hoje e próximos', upcomingCount], ['past', 'Anteriores', pastCount], ['all', 'Todos', appointments.length],
          ] as const).map(([key, label, count]) => (
            <button className="chip" key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} · {count}</button>
          ))}
        </div>
      </>}
      {appointments.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck size={40} />}
          title="Nenhum compromisso"
          action={<Button icon={<Plus size={14} />} size="sm" onClick={openNew}>Criar compromisso</Button>}
        />
      ) : displayedAppointments.length === 0 ? (
        <EmptyState icon={<Search size={36} />} title="Nenhum resultado" />
      ) : (
        <ul className="card row-list">
          {displayedAppointments.map(item => {
            const state = appointmentState(item)
            return (
              <li key={item.id} className="flex items-start gap-3 sm:gap-5 p-3 sm:p-5">
                <AppointmentTime value={item.startsAt} />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="font-semibold text-base">{item.title}</h3>
                    <span className={state.className + ' text-xs font-semibold'}>{state.label}</span>
                  </div>
                  <p className="mt-1 muted">{formatDateTime(item.startsAt)}
                    {item.endsAt && ' até ' + (item.endsAt.slice(0, 10) === item.startsAt.slice(0, 10)
                      ? item.endsAt.slice(11, 16) : formatDateTime(item.endsAt))}</p>
                  {item.contactName && <p className="mt-2">{item.contactName}</p>}
                  {item.location && <p className="flex items-center gap-1.5 muted mt-1"><MapPin size={14}/>{item.location}</p>}
                  {item.description && <p className="mt-2 whitespace-pre-line muted">{item.description}</p>}
                </div>
                <div className="flex flex-col sm:flex-row">
                  <button className="icon-button" aria-label={'Editar compromisso ' + item.title} onClick={() => openEdit(item)}><Edit3 size={16}/></button>
                  <button className="icon-button" aria-label={'Excluir compromisso ' + item.title} onClick={() => setDeleteTarget(item)}><Trash2 size={16}/></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Editar compromisso' : 'Novo compromisso'}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Título" required maxLength={160}
            placeholder="Café, reunião, ligação..."
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            autoFocus
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Início" required
              type="datetime-local"
              value={form.startsAt}
              onChange={(event) => setForm((current) => ({ ...current, startsAt: event.target.value }))}
            />
            <Input
              label="Fim" error={invalidEnd ? "O fim deve ser posterior ao início." : undefined}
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
            label="Local" maxLength={255}
            placeholder="Online, escritório, cafeteria..."
            value={form.location}
            onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
          />
          <Textarea
            label="Descrição" maxLength={1000}
            placeholder="Contexto, pauta ou observações"
            rows={4}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
          <div className="form-actions">
            <Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={save} loading={saving} disabled={invalidEnd || !form.title.trim() || !form.startsAt}>
              {editing ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} title="Excluir compromisso" size="sm">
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
              <Button variant="secondary" disabled={deleting} onClick={() => setDeleteTarget(null)}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete} loading={deleting}>Excluir</Button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  )
}
