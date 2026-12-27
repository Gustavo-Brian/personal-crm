import { useEffect, useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Users, Plus, ChevronRight, Search } from 'lucide-react'
import { contactsApi } from '../api'
import { groupsApi } from '../../groups/api'
import type { Contact } from '../types'
import type { Group } from '../../groups/types'
import { Avatar, Badge, SearchInput, Button, Spinner, EmptyState } from '../../../core/components/ui'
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
  const [loadFailed, setLoadFailed] = useState(false)

  async function load() {
    setLoading(true)
    setLoadFailed(false)
    try {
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
    } catch {
      setLoadFailed(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const displayed = useMemo(() => {
    let list = allContacts

    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(c => {
        const name = `${c.firstName} ${c.lastName ?? ''}`.toLowerCase()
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

  if (loadFailed) return (
    <div role="alert" className="space-y-3">
      <p>Não foi possível carregar os contatos.</p>
      <Button onClick={load}>Tentar novamente</Button>
    </div>
  )

  const hasFilter = !!(search || selectedGroup !== null || noGroup)
  const clearAll  = () => { setSearch(''); setSelectedGroup(null); setNoGroup(false) }

  const visibleGroups = showAllGroups ? groups : groups.slice(0, 8)
  return (
    <div className="space-y-5">
      <header className="page-heading">
        <h1>Contatos</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/contacts/import" className="btn-secondary">Importar</Link>
          <Link to="/contacts/new" className="btn-primary"><Plus size={16} />Novo contato</Link>
        </div>
      </header>
      <SearchInput placeholder="Nome, telefone ou e-mail" value={search} onChange={setSearch} />
      {!!groups.length && <div role="group" aria-label="Filtrar por grupo" className="flex flex-wrap gap-1">
        <button className="chip" aria-pressed={!selectedGroup && !noGroup}
          onClick={() => { setSelectedGroup(null); setNoGroup(false) }}>Todos</button>
        {visibleGroups.map(group => (
          <button key={group.id} className="chip" aria-pressed={selectedGroup === group.id}
            onClick={() => { setSelectedGroup(selectedGroup === group.id ? null : group.id); setNoGroup(false) }}>
            <span className="dot" style={{ backgroundColor: group.color }} />{group.name}
          </button>
        ))}
        <button className="chip" aria-pressed={noGroup}
          onClick={() => { setNoGroup(!noGroup); setSelectedGroup(null) }}>Sem grupo</button>
        {groups.length > 8 && <button className="chip" aria-expanded={showAllGroups}
          onClick={() => setShowAllGroups(!showAllGroups)}>{showAllGroups ? 'Menos grupos' : 'Mais grupos'}</button>}
      </div>}
      {loading ? <Spinner size="lg" /> : <>
        <div className="flex items-center gap-3 muted">
          <p role="status">{displayed.length} {displayed.length === 1 ? 'contato' : 'contatos'}</p>
          {hasFilter && <button onClick={clearAll} className="accent font-medium hover:underline">Limpar filtros</button>}
        </div>
        {!displayed.length ? (
          <EmptyState icon={hasFilter ? <Search /> : <Users />}
            title={hasFilter ? 'Nenhum resultado' : 'Nenhum contato ainda'}
            description={hasFilter ? 'Revise a busca ou os grupos selecionados.' : 'Adicione uma pessoa ou importe sua agenda.'} />
        ) : (
          <ul className="card row-list">
            {displayed.map(c => {
              const age = calcAge(c.birthdate)
              return (
                <li key={c.id}>
                  <Link to={`/contacts/${c.id}`} className="flex items-center gap-3 p-3 sm:px-5 sm:py-4 hover:bg-light-hover dark:hover:bg-dark-hover">
                    <Avatar name={c.fullName} size="lg" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[0.95rem]">{c.fullName}
                        {age !== null && age >= 0 && <span className="ml-2 muted text-xs font-normal">{age} anos</span>}
                      </p>
                      <div className="mt-1 flex flex-col sm:flex-row sm:flex-wrap gap-x-4 text-[0.8125rem] muted">
                        <span>{c.phones[0]?.phone}</span><span>{c.emails[0]?.email}</span>
                      </div>
                      {!!c.groups.length && <p className="sm:hidden text-xs muted mt-1">{c.groups.map(g => g.name).join(' · ')}</p>}
                    </div>
                    <div className="hidden sm:flex justify-end flex-wrap max-w-[33%] gap-1.5">
                      {c.groups.slice(0, 2).map(g => <Badge key={g.id} color={g.color}>{g.name}</Badge>)}
                      {c.groups.length > 2 && <span className="badge muted">+{c.groups.length - 2}</span>}
                    </div>
                    <ChevronRight size={16} className="muted" />
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </>}
    </div>
  )
}
