import apiClient from '../../core/api/client'
import type { Group } from './types'

type BackendGroup = {
  version?: number
  id: number
  name: string
  description?: string | null
  colorHex?: string | null
  createdAt: string
  updatedAt: string
}

type BackendContact = {
  id: number
}

export interface GroupPayload {
  name: string
  color: string
  description?: string
}

export function mapBackendGroup(group: BackendGroup, contactCount = 0): Group {
  return {
    id: group.id,
    version: group.version,
    name: group.name,
    color: group.colorHex ?? '#3B82F6',
    contactCount,
    createdAt: group.createdAt,
    description: group.description ?? undefined,
  }
}

export function toBackendGroupPayload(data: GroupPayload) {
  return {
    name: data.name.trim(),
    description: data.description?.trim() || null,
    colorHex: data.color || '#3B82F6',
  }
}

async function countContacts(groupId: number) {
  return apiClient
    .get<BackendContact[]>(`/groups/${groupId}/contacts`)
    .then((response) => response.data.length)
}

export const groupsApi = {
  list: async (): Promise<Group[]> => {
    const groups = await apiClient.get<BackendGroup[]>('/groups').then((response) => response.data)
    const counts = await Promise.all(groups.map((group) => countContacts(group.id)))
    return groups.map((group, index) => mapBackendGroup(group, counts[index] ?? 0))
  },

  create: async (data: GroupPayload): Promise<Group> => {
    const group = await apiClient.post<BackendGroup>('/groups', toBackendGroupPayload(data)).then((response) => response.data)
    return mapBackendGroup(group)
  },

  update: async (id: number, version: number | undefined, data: GroupPayload): Promise<Group> => {
    const group = await apiClient.put<BackendGroup>(`/groups/${id}`, { ...toBackendGroupPayload(data), version }).then((response) => response.data)
    return mapBackendGroup(group)
  },

  delete: (id: number, version?: number) => apiClient.delete(`/groups/${id}`, { params: { version } }),

  addContact: (groupId: number, contactId: number) =>
    apiClient.post(`/groups/${groupId}/contacts/${contactId}`),

  removeContact: (groupId: number, contactId: number) =>
    apiClient.delete(`/groups/${groupId}/contacts/${contactId}`),
}
