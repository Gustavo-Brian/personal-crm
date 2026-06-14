import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronDown,
  ChevronUp,
  Edit3,
  Plus,
  Search,
  Tags,
  Trash2,
  Users,
} from 'lucide-react'
import { contactsApi } from '../../contacts/api'
import type { Contact } from '../../contacts/types'
import {
  Avatar,
  Button,
  ConfirmDeleteAllModal,
  EmptyState,
  Input,
  Modal,
  Spinner,
  Textarea,
} from '../../../core/components/ui'
import { groupsApi, type GroupPayload } from '../api'
import type { Group } from '../types'

const COLORS = [
  '#3B82F6',
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#06B6D4',
  '#F97316',
  '#EC4899',
  '#6366F1',
  '#14B8A6',
]

type SortOption = 'name' | 'count' | 'recent'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'name', label: 'A-Z' },
  { value: 'count', label: 'Mais contatos' },
  { value: 'recent', label: 'Recentes' },
]

const EMPTY_FORM: GroupPayload = {
  name: '',
  description: '',
  color: '#3B82F6',
}

function GroupCard({
  group,
  onEdit,
  onDelete,
}: {
  group: Group
  onEdit: (group: Group) => void
  onDelete: (group: Group) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loadingContacts, setLoadingContacts] = useState(false)
  const [contactSearch, setContactSearch] = useState('')
  const [loaded, setLoaded] = useState(false)

  async function toggleExpanded() {
    if (!expanded && !loaded) {
      setLoadingContacts(true)
      try {
        const response = await contactsApi.list(0, 1000, undefined, group.id)
        setContacts(response.content)
        setLoaded(true)
      } finally {
        setLoadingContacts(false)
      }
    }
    setExpanded((current) => !current)
  }

  const visibleContacts = contacts.filter((contact) => {
    const query = contactSearch.trim().toLowerCase()
    if (!query) return true
    return [
      contact.fullName,
      contact.firstName,
      contact.lastName,
      contact.phones.map((phone) => phone.phone).join(' '),
      contact.emails.map((email) => email.email).join(' '),
    ]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(query))
  })

  return (
    <div className="card overflow-hidden">
      <div className="flex">
        <div className="w-1 shrink-0" style={{ backgroundColor: group.color }} />
        <div className="flex-1 min-w-0">
          <div className="p-4 flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${group.color}18`, border: `1.5px solid ${group.color}35` }}
            >
              <Tags size={18} style={{ color: group.color }} />
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate">{group.name}</h3>
              {group.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{group.description}</p>
              )}
              <div className="flex items-center gap-1.5 mt-1">
                <Users size={11} className="text-gray-400 shrink-0" />
                <span className="text-xs text-gray-400">
                  {group.contactCount} contato{group.contactCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => onEdit(group)}
                className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-primary-500 hover:bg-primary-500/10 transition-colors"
                title="Editar"
              >
                <Edit3 size={15} />
              </button>
              <button
                onClick={() => onDelete(group)}
                className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-danger-500 hover:bg-danger-500/10 transition-colors"
                title="Excluir"
              >
                <Trash2 size={15} />
              </button>
              <button
                onClick={toggleExpanded}
                className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
                style={{
                  backgroundColor: expanded ? `${group.color}18` : undefined,
                  color: expanded ? group.color : '#9CA3AF',
                }}
                title={expanded ? 'Recolher' : 'Ver contatos'}
              >
                {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>
          </div>

          {expanded && (
            <div className="border-t border-light-border dark:border-dark-border">
              {loadingContacts ? (
                <div className="flex justify-center py-6"><Spinner /></div>
              ) : contacts.length === 0 ? (
                <div className="px-4 py-5 text-center">
                  <Users size={28} className="mx-auto text-gray-300 dark:text-gray-600 mb-2" />
                  <p className="text-xs text-gray-400">Nenhum contato neste agrupamento.</p>
                </div>
              ) : (
                <div className="px-4 py-3 space-y-2">
                  {contacts.length > 3 && (
                    <div className="relative">
                      <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                      <input
                        className="input pl-8 text-xs py-1.5"
                        placeholder="Buscar contato..."
                        value={contactSearch}
                        onChange={(event) => setContactSearch(event.target.value)}
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    {visibleContacts.map((contact) => (
                      <Link
                        key={contact.id}
                        to={`/contacts/${contact.id}`}
                        className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-light-hover dark:hover:bg-dark-hover transition-colors"
                      >
                        <Avatar name={contact.fullName} size="sm" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                            {contact.fullName}
                          </p>
                          {contact.phones[0] && (
                            <p className="text-xs text-gray-400 truncate">{contact.phones[0].phone}</p>
                          )}
                        </div>
                        <span className="text-xs text-primary-500 shrink-0">Ver</span>
                      </Link>
                    ))}
                  </div>

                  {contactSearch && visibleContacts.length === 0 && (
                    <p className="text-xs text-gray-400 text-center py-3">Nenhum contato encontrado.</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function GroupsPage() {
  const [groups, setGroups] = useState<Group[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<SortOption>('name')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Group | null>(null)
  const [form, setForm] = useState<GroupPayload>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<Group | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)

  async function load() {
    setLoading(true)
    try {
      setGroups(await groupsApi.list())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const displayedGroups = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = query
      ? groups.filter((group) =>
          [group.name, group.description]
            .filter(Boolean)
            .some((value) => value!.toLowerCase().includes(query)),
        )
      : groups

    const sorted = [...filtered]
    if (sort === 'count') return sorted.sort((a, b) => b.contactCount - a.contactCount)
    if (sort === 'recent') return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    return sorted.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }))
  }, [groups, search, sort])

  function openNew() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  function openEdit(group: Group) {
    setEditing(group)
    setForm({
      name: group.name,
      description: group.description ?? '',
      color: group.color,
    })
    setModalOpen(true)
  }

  async function save() {
    if (!form.name.trim()) return
    setSaving(true)
    try {
      if (editing) {
        await groupsApi.update(editing.id, form)
      } else {
        await groupsApi.create(form)
      }
      setModalOpen(false)
      await load()
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await groupsApi.delete(deleteTarget.id)
      setGroups((current) => current.filter((group) => group.id !== deleteTarget.id))
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  async function deleteAll() {
    await Promise.allSettled(groups.map((group) => groupsApi.delete(group.id)))
    setGroups([])
    setShowResetModal(false)
    await load()
  }

  const totalContacts = groups.reduce((sum, group) => sum + group.contactCount, 0)

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Agrupamentos</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {groups.length} agrupamento{groups.length !== 1 ? 's' : ''} · {totalContacts} contato{totalContacts !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {groups.length > 0 && (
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

      {!loading && groups.length > 0 && (
        <div className="space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              className="input pl-9 text-sm w-full"
              placeholder="Buscar agrupamento..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => setSort(option.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                  sort === option.value
                    ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                    : 'border-light-border dark:border-dark-border text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={<Tags size={40} />}
          title="Nenhum agrupamento"
          action={<Button icon={<Plus size={14} />} size="sm" onClick={openNew}>Criar agrupamento</Button>}
        />
      ) : displayedGroups.length === 0 ? (
        <EmptyState
          icon={<Search size={36} />}
          title="Nenhum resultado"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {displayedGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar agrupamento' : 'Novo agrupamento'}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Nome"
            placeholder="Família, clientes, mentores..."
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            onKeyDown={(event) => event.key === 'Enter' && save()}
            autoFocus
          />
          <Textarea
            label="Descrição"
            placeholder="Opcional"
            rows={3}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
          <div>
            <label className="label">Cor</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, color }))}
                  className="w-8 h-8 rounded-full transition-transform hover:scale-110"
                  style={{
                    backgroundColor: color,
                    outline: form.color === color ? `3px solid ${color}` : 'none',
                    outlineOffset: '2px',
                  }}
                  title={color}
                />
              ))}
            </div>
          </div>
          <div className="bg-light-hover dark:bg-dark-hover rounded-xl px-4 py-3 flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${form.color}20`, border: `1.5px solid ${form.color}40` }}
            >
              <Tags size={15} style={{ color: form.color }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                {form.name || 'Agrupamento'}
              </p>
              {form.description && <p className="text-xs text-gray-400 truncate">{form.description}</p>}
            </div>
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={save} loading={saving} disabled={!form.name.trim()}>
              {editing ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Excluir agrupamento" size="sm">
        {deleteTarget && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-danger-500/5 border border-danger-500/20 rounded-xl">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: `${deleteTarget.color}20`, border: `1.5px solid ${deleteTarget.color}40` }}
              >
                <Tags size={16} style={{ color: deleteTarget.color }} />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100">{deleteTarget.name}</p>
                <p className="text-xs text-gray-400">
                  {deleteTarget.contactCount} contato{deleteTarget.contactCount !== 1 ? 's' : ''} vinculado{deleteTarget.contactCount !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Os contatos permanecem cadastrados após a exclusão do agrupamento.
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancelar</Button>
              <Button variant="danger" onClick={confirmDelete} loading={deleting}>Excluir</Button>
            </div>
          </div>
        )}
      </Modal>

      {showResetModal && (
        <ConfirmDeleteAllModal
          entityName="agrupamentos"
          totalCount={groups.length}
          onConfirm={deleteAll}
          onClose={() => setShowResetModal(false)}
        />
      )}
    </div>
  )
}
