import { reportFailure } from '../../../core/api/client'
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
} from 'lucide-react'
import { contactsApi } from '../../contacts/api'
import type { Contact } from '../../contacts/types'
import {
  Avatar,
  Button,
  EmptyState,
  Input,
  SearchInput,
  Select,
  Modal,
  Spinner,
  Textarea,
} from '../../../core/components/ui'
import { groupsApi, type GroupPayload } from '../api'
import type { Group } from '../types'

const colorNames = ['Azul', 'Violeta', 'Verde', 'Âmbar', 'Vermelho', 'Ciano', 'Laranja', 'Rosa', 'Índigo', 'Turquesa']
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
      } catch (error) {
        reportFailure(error)
        return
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
    <li className="py-2 px-3 sm:px-5">
      <div className="flex items-center gap-1">
        <button className="flex items-center gap-3 py-3 text-left flex-1 min-w-0 hover:text-primary-500"
          disabled={loadingContacts} aria-expanded={expanded} onClick={toggleExpanded}>
          <span className="dot" style={{ backgroundColor: group.color }} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-[0.96rem]">{group.name}</span>
            {group.description && <span className="block muted mt-1">{group.description}</span>}
            <span className="muted text-xs sm:hidden">{group.contactCount} {group.contactCount === 1 ? 'contato' : 'contatos'}</span>
          </span>
          <span className="muted hidden sm:block">{group.contactCount} {group.contactCount === 1 ? 'contato' : 'contatos'}</span>
          {loadingContacts ? <Spinner size="sm" /> : expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        <button className="icon-button sm:ml-4" aria-label={'Editar grupo ' + group.name} onClick={() => onEdit(group)}><Edit3 size={16} /></button>
        <button className="icon-button" aria-label={'Excluir grupo ' + group.name} onClick={() => onDelete(group)}><Trash2 size={16} /></button>
      </div>
      {expanded && (
        <div className="pb-3 sm:pl-6">
          {contacts.length > 0 && <SearchInput placeholder="Buscar no grupo" value={contactSearch} onChange={setContactSearch} />}
          <ul className="grid sm:grid-cols-2 gap-1">
            {visibleContacts.map(c => (
              <li key={c.id}>
                <Link className="flex items-center gap-2 p-2 rounded-lg hover:bg-light-hover dark:hover:bg-dark-hover" to={`/contacts/${c.id}`}>
                  <Avatar name={c.fullName} size="sm" />
                  <span>{c.fullName}<span className="block muted text-xs">{c.phones[0]?.phone || c.emails[0]?.email}</span></span>
                </Link>
              </li>
            ))}
          </ul>
          {!visibleContacts.length && <p role="status" className="muted py-2">{contacts.length ? 'Nenhum resultado.' : 'Grupo sem contatos.'}</p>}
          <p className="muted text-[0.8125rem] mt-1">Para mudar os vínculos, abra a ficha em <Link to="/contacts" className="accent underline">Contatos</Link> e escolha Gerenciar grupos.</p>
        </div>
      )}
    </li>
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

  const [loadFailed, setLoadFailed] = useState(false)

  async function load() {
    setLoadFailed(false)
    setLoading(true)
    try {
      setGroups(await groupsApi.list())
    } catch {
      setLoadFailed(true)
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
    if (saving || !form.name.trim()) return
    setSaving(true)
    try {
      if (editing) {
        await groupsApi.update(editing.id, editing.version, form)
      } else {
        await groupsApi.create(form)
      }
      setSearch('')
      setModalOpen(false)
      await load()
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
      await groupsApi.delete(deleteTarget.id, deleteTarget.version)
      setGroups((current) => current.filter((group) => group.id !== deleteTarget.id))
      setDeleteTarget(null)
    } catch (error) {
      reportFailure(error)
    } finally {
      setDeleting(false)
    }
  }

  const totalLinks = groups.reduce((sum, group) => sum + group.contactCount, 0)

  if (loadFailed) return <p role="alert">Falha ao carregar. <button className="underline" onClick={load}>Tentar novamente</button></p>

  return (
    <div className="space-y-4">
      <header className="page-heading">
        <h1>Grupos</h1>
        <Button icon={<Plus size={16} />} onClick={openNew}>Novo grupo</Button>
      </header>
      {!loading && groups.length > 0 && (
        <>
          <div className="grid sm:grid-cols-[1fr_12rem] gap-3">
            <SearchInput placeholder="Buscar grupo" value={search} onChange={setSearch} />
            <Select allowEmpty={false} aria-label="Ordenar grupos" options={SORT_OPTIONS} value={sort} onChange={e => setSort(e.target.value as SortOption)} />
          </div>
          <p className="muted" role="status">{groups.length} {groups.length === 1 ? 'grupo' : 'grupos'} · {totalLinks} {totalLinks === 1 ? 'vínculo' : 'vínculos'}</p>
        </>
      )}
      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : groups.length === 0 ? (
        <EmptyState
          icon={<Tags size={40} />}
          title="Nenhum grupo"
          action={<Button icon={<Plus size={14} />} size="sm" onClick={openNew}>Criar grupo</Button>}
        />
      ) : displayedGroups.length === 0 ? (
        <EmptyState
          icon={<Search size={36} />}
          title="Nenhum resultado"
        />
      ) : (
        <ul className="card row-list">
          {displayedGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </ul>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editing ? 'Editar grupo' : 'Novo grupo'}
        size="sm"
      >
        <div className="space-y-4">
          <Input
            label="Nome" required maxLength={120}
            placeholder="Família, amigos, vizinhos..."
            value={form.name}
            onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            onKeyDown={(event) => event.key === 'Enter' && save()}
            autoFocus
          />
          <Textarea
            label="Descrição" maxLength={500}
            placeholder="Opcional"
            rows={3}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          />
          <fieldset>
            <legend className="label">Cor do grupo</legend>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((color, i) => (
                <button key={color} type="button" aria-label={colorNames[i]} title={colorNames[i]}
                  aria-pressed={form.color === color}
                  onClick={() => setForm(current => ({ ...current, color }))}
                  className="w-8 h-8 rounded-full p-1 border-2 border-transparent aria-pressed:border-current">
                  <span className="block w-full h-full rounded-full" style={{ backgroundColor: color }} />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="form-actions">
            <Button variant="secondary" disabled={saving} onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={save} loading={saving} disabled={!form.name.trim()}>
              {editing ? 'Salvar' : 'Criar'}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => !deleting && setDeleteTarget(null)} title="Excluir grupo" size="sm">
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
              Os contatos permanecem cadastrados após a exclusão do grupo.
            </p>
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
