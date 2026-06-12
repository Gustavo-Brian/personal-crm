import { useState, useEffect, useMemo, useCallback } from 'react'
import { contactsApi } from './api'
import type { Contact, ContactFilters } from './types'

export function useContacts() {
  const [allContacts, setAllContacts] = useState<Contact[]>([])
  const [loading,     setLoading]     = useState(true)
  const [filters,     setFilters]     = useState<ContactFilters>({ sortBy: 'name_asc' })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await contactsApi.list(0, 9999)
      setAllContacts(res.content)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const displayed = useMemo(() => {
    let list = allContacts
    const { search, groupId, noGroup, sortBy } = filters

    if (search?.trim()) {
      const q = search.toLowerCase()
      list = list.filter(c => {
        const name = `${c.firstName} ${c.lastName ?? ''} ${c.nickname ?? ''}`.toLowerCase()
        if (name.includes(q)) return true
        if (c.phones?.some(p => p.phone?.toLowerCase().includes(q))) return true
        if (c.emails?.some(e => e.email?.toLowerCase().includes(q))) return true
        return false
      })
    }

    if (noGroup)        list = list.filter(c => !c.groups?.length)
    else if (groupId)   list = list.filter(c => c.groups?.some(g => Number(g.id) === Number(groupId)))

    const sorted = [...list]
    if (sortBy === 'newest')
      sorted.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    else if (sortBy === 'oldest')
      sorted.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))
    else
      sorted.sort((a, b) => a.firstName.localeCompare(b.firstName))

    return sorted
  }, [allContacts, filters])

  return { allContacts, displayed, loading, filters, setFilters, reload: load }
}
