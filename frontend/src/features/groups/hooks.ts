import { useState, useEffect, useCallback } from 'react'
import { groupsApi } from './api'
import type { Group } from './types'

export function useGroups() {
  const [groups,  setGroups]  = useState<Group[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try { setGroups(await groupsApi.list()) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])
  return { groups, loading, reload: load }
}
