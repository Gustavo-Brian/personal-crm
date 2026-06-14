import { useEffect, useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Users, Plus, ChevronRight, X, Tag, Phone, Mail, Search, Trash2 } from 'lucide-react'
import { contactsApi } from '../api'
import { groupsApi } from '../../groups/api'
import type { Contact } from '../types'
import type { Group } from '../../groups/types'
import { Avatar, Badge, Button, Spinner, EmptyState, ConfirmDeleteAllModal } from '../../../core/components/ui'
import { isValid, differenceInYears } from 'date-fns'

function calcAge(birthdate: unknown): number | null {
  if (!birthdate) return null
  let dt: Date | null = null
  if (Array.isArray(birthdate)) {
    const [y, m, d] = birthdate as number[]
    dt = new Date(y, m - 1, d)
  } else if (typeof birthdate === 'string') {
    const parts = birthdate.split('T')[0].split('-')
    if (parts.length === 3) dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  }
  if (!dt || !isValid(dt)) return null
  return differenceInYears(new Date(), dt)
}

export default function ContactsPage() {
  const [allContacts,   setAllContacts]   = useState<Contact[]>([])
  const [groups,        setGroups]        = useState<Group[]>([])
  const [loading,       setLoading]       = useState(true)
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null)
  const [noGroup,       setNoGroup]       = useState(false)
  const [showAllGroups, setShowAllGroups] = useState(false)
  const [search,        setSearch]        = useState('')
  const [showResetModal, setShowResetModal] = useState(false)
  const navigate = useNavigate()

  async function load() {
    setLoading(true)
    const [contacts, grps] = await Promise.all([
      contactsApi.list(0, 9999).then(r => r.content),
      groupsApi.list(),
    ])
    const memberships = new Map<number, Contact['groups']>()
    await Promise.all(grps.map(async group => {
      const response = await contactsApi.list(0, 9999, undefined, group.id)
      response.content.forEach(contact => {
        const existing = memberships.get(contact.id) ?? []
        const groupSummary = contact.groups[0] ?? { id: group.id, name: group.name, color: group.color }
        memberships.set(contact.id, [...existing, groupSummary])
      })
    }))
    setAllContacts(contacts.map(contact => ({
      ...contact,
      groups: memberships.get(contact.id) ?? [],
    })))
    setGroups(grps)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function deleteAll() {
    await Promise.allSettled(allContacts.map(c => contactsApi.delete(c.id)))
    setAllContacts([])
    setSelectedGroup(null)
    setNoGroup(false)
    setSearch('')
    setShowResetModal(false)
    load()
  }

  const displayed = useMemo(() => {
    let list = allContacts

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c => {
        const name = `${c.firstName} ${c.lastName ?? ''} ${c.nickname ?? ''}`.toLowerCase()
        if (name.includes(q)) return true
        if (c.phones?.some(p => p.phone?.toLowerCase().includes(q))) return true
        if (c.emails?.some(e => e.email?.toLowerCase().includes(q))) return true
        return false
      })
    }

    if (noGroup) {
      list = list.filter(c => !c.groups || c.groups.length === 0)
    } else if (selectedGroup !== null) {
      list = list.filter(c => c.groups?.some(g => Number(g.id) === Number(selectedGroup)))
    }

    return [...list].sort((a, b) =>
      `${a.firstName} ${a.lastName ?? ''}`.localeCompare(`${b.firstName} ${b.lastName ?? ''}`)
    )
  }, [allContacts, search, selectedGroup, noGroup])

  const hasFilter = !!(search || selectedGroup !== null || noGroup)
  const clearAll  = () => { setSearch(''); setSelectedGroup(null); setNoGroup(false) }

  const selectGroup = (id: number) => {
    setSelectedGroup(prev => prev !== null && Number(prev) === Number(id) ? null : Number(id))
    setNoGroup(false)
  }
  const toggleNoGroup = () => {
    setNoGroup(prev => !prev)
    setSelectedGroup(null)
  }

  const visibleGroups = showAllGroups ? groups : groups.slice(0, 8)
  const noGroupCount  = allContacts.filter(c => !c.groups || c.groups.length === 0).length

  const grouped: Record<string, Contact[]> = {}
  displayed.forEach(c => {
    const l = (c.firstName || c.lastName || '#')[0]?.toUpperCase() ?? '#'
    grouped[l] = [...(grouped[l] || []), c]
  })
  const letters = Object.keys(grouped).sort()

  return (
    <div className="space-y-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">👤 Contatos</h1>
          <p className="text-xs text-gray-400 mt-0.5">
            {loading ? '...' : `${allContacts.length} contato${allContacts.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {allContacts.length > 0 && (
            <button
              onClick={() => setShowResetModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-danger-500 hover:bg-danger-500/10 border border-danger-500/20 transition-all"
              title="Excluir todos os contatos">
              <Trash2 size={13} />
              <span className="hidden sm:inline">Limpar tudo</span>
            </button>
          )}
          <Link to="/contacts/new">
            <Button icon={<Plus size={14} />} size="sm">Novo</Button>
          </Link>
        </div>
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        <input
          className="input pl-9 text-sm w-full"
          placeholder="Pesquise por nome, telefone ou e-mail..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {search && (
          <button onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={13} />
          </button>
        )}
      </div>

      <div className="card p-3 space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
          <Tag size={10} /> Filtrar por agrupamento
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={clearAll}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              !selectedGroup && !noGroup
                ? 'bg-primary-500 text-white shadow-sm'
                : 'bg-light-hover dark:bg-dark-hover text-gray-500 dark:text-gray-400 hover:bg-light-border dark:hover:bg-dark-border'
            }`}>
            Todos
          </button>

          <button
            onClick={toggleNoGroup}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border flex items-center gap-1.5 ${
              noGroup
                ? 'bg-gray-500 text-white border-transparent shadow-sm'
                : 'text-gray-600 dark:text-gray-400 border-light-border dark:border-dark-border hover:border-gray-400 dark:hover:border-gray-500'
            }`}>
            <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-gray-400" />
            Sem agrupamento
            {noGroupCount > 0 && (
              <span className={`text-[10px] ${noGroup ? 'opacity-70' : 'text-gray-400'}`}>{noGroupCount}</span>
            )}
          </button>

          {visibleGroups.map(g => (
            <button key={g.id}
              onClick={() => selectGroup(g.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border flex items-center gap-1.5 ${
                Number(selectedGroup) === Number(g.id)
                  ? 'text-white border-transparent shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 border-light-border dark:border-dark-border hover:border-gray-400 dark:hover:border-gray-500'
              }`}
              style={Number(selectedGroup) === Number(g.id) ? { backgroundColor: g.color } : {}}>
              <span className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: Number(selectedGroup) === Number(g.id) ? 'rgba(255,255,255,0.7)' : g.color }} />
              {g.name}
              {g.contactCount > 0 && (
                <span className={`text-[10px] ${Number(selectedGroup) === Number(g.id) ? 'opacity-70' : 'text-gray-400'}`}>
                  {g.contactCount}
                </span>
              )}
            </button>
          ))}

          {groups.length > 8 && (
            <button onClick={() => setShowAllGroups(v => !v)}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-primary-500 dark:text-primary-400 border border-primary-500/30 hover:bg-primary-500/5 transition-all">
              {showAllGroups ? '− Menos' : `+ ${groups.length - 8} mais`}
            </button>
          )}
        </div>

        {hasFilter && (
          <div className="flex items-center justify-between pt-1.5 border-t border-light-border dark:border-dark-border">
            <p className="text-xs text-gray-400">
              {displayed.length} contato{displayed.length !== 1 ? 's' : ''}
            </p>
            <button onClick={clearAll}
              className="text-xs text-danger-500 hover:underline flex items-center gap-1 transition-colors">
              <X size={11} /> Limpar filtro
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={<Users size={40} />}
          title={hasFilter ? 'Nenhum contato neste agrupamento' : 'Nenhum contato ainda'}
          description={hasFilter ? 'Tente outro agrupamento ou limpe o filtro.' : 'Comece adicionando seu primeiro contato.'}
          action={
            hasFilter
              ? <Button variant="secondary" size="sm" onClick={clearAll} icon={<X size={13} />}>Limpar filtro</Button>
              : <Link to="/contacts/new"><Button icon={<Plus size={14} />} size="sm">Adicionar contato</Button></Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {letters.map(letter => (
            <div key={letter}>
              <div className="flex items-center gap-2 mb-1.5 px-1">
                <span className="text-xs font-bold text-primary-500 dark:text-primary-400 w-5 text-center">{letter}</span>
                <div className="flex-1 h-px bg-light-border dark:bg-dark-border" />
              </div>
              <div className="card overflow-hidden">
                <div className="divide-y divide-light-border dark:divide-dark-border">
                  {grouped[letter].map(c => (
                    <ContactRow key={c.id} contact={c} onClick={() => navigate(`/contacts/${c.id}`)} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {showResetModal && (
        <ConfirmDeleteAllModal
          entityName="contatos"
          totalCount={allContacts.length}
          onConfirm={deleteAll}
          onClose={() => setShowResetModal(false)}
        />
      )}
    </div>
  )
}

function ContactRow({ contact: c, onClick }: { contact: Contact; onClick: () => void }) {
  const age = calcAge(c.birthdate)
  return (
    <div className="flex items-center gap-3 px-3 py-3 sm:px-4 hover:bg-light-hover dark:hover:bg-dark-hover transition-all cursor-pointer group"
      onClick={onClick}>
      <Avatar name={c.fullName} size="md" />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
            {c.firstName}{c.lastName ? ` ${c.lastName}` : ''}
          </p>
          {age !== null && (
            <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500 shrink-0 tabular-nums">{age}a</span>
          )}
          {c.nickname && (
            <span className="text-xs text-gray-400 italic hidden sm:inline truncate">"{c.nickname}"</span>
          )}
        </div>
        <div className="flex flex-col gap-0.5 mt-0.5 min-w-0">
          {c.phones?.[0] && (
            <span className="flex items-center gap-1 text-xs text-gray-400 min-w-0">
              <Phone size={9} className="shrink-0" />
              <span className="truncate">{c.phones[0].phone}</span>
            </span>
          )}
          {c.emails?.[0] && (
            <span className="flex items-center gap-1 text-xs text-gray-400 min-w-0">
              <Mail size={9} className="shrink-0" />
              <span className="truncate">{c.emails[0].email}</span>
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {c.groups?.slice(0, 2).map(g => (
          <Badge key={g.id} color={g.color} className="hidden sm:inline-flex">{g.name}</Badge>
        ))}
        {(c.groups?.length ?? 0) > 0 && (
          <div className="sm:hidden flex -space-x-1">
            {c.groups!.slice(0, 3).map(g => (
              <div key={g.id} className="w-2.5 h-2.5 rounded-full border-2 border-white dark:border-dark-card"
                style={{ backgroundColor: g.color }} />
            ))}
          </div>
        )}
        <ChevronRight size={13} className="text-gray-300 dark:text-gray-600 group-hover:text-primary-400 transition-colors" />
      </div>
    </div>
  )
}
