import { useState, useEffect, useCallback } from 'react'
import apiClient from './client'
import type { PageResponse } from '../types/base'

interface UseResourceOptions<F> {
  endpoint: string
  defaultFilters?: F
  pageSize?: number
  /** Se false, não carrega automaticamente no mount. Default: true */
  autoLoad?: boolean
}

export function useResource<T, F extends Record<string, any> = Record<string, never>>(
  { endpoint, defaultFilters = {} as F, pageSize = 9999, autoLoad = true }: UseResourceOptions<F>
) {
  const [items,   setItems]   = useState<T[]>([])
  const [loading, setLoading] = useState(autoLoad)
  const [error,   setError]   = useState<string | null>(null)
  const [filters, setFilters] = useState<F>(defaultFilters)

  const load = useCallback(async (overrideFilters?: Partial<F>) => {
    setLoading(true)
    setError(null)
    try {
      const params = { page: 0, size: pageSize, ...(overrideFilters ?? filters) }
      const res = await apiClient.get<PageResponse<T>>(endpoint, { params })
      setItems(res.data.content)
    } catch (e: any) {
      setError(e.response?.data?.message ?? e.message ?? 'Erro ao carregar dados.')
    } finally {
      setLoading(false)
    }
  }, [endpoint, filters, pageSize])

  useEffect(() => { if (autoLoad) load() }, [load, autoLoad])

  const create = async (data: unknown) => {
    await apiClient.post(endpoint, data)
    await load()
  }

  const update = async (id: number, data: unknown) => {
    await apiClient.put(`${endpoint}/${id}`, data)
    await load()
  }

  const remove = async (id: number) => {
    await apiClient.delete(`${endpoint}/${id}`)
    await load()
  }

  return { items, loading, error, filters, setFilters, reload: load, create, update, remove }
}
