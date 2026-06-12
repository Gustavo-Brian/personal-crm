import apiClient from '../../core/api/client'
import type { Group } from './types'

type BackendGroup = {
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

interface GroupPayload {
  name: string
  color: string
  icon?: string
  description?: string
  relevanceLevel?: number
  isTemporary?: boolean
  expiresAt?: string
}

function mapBackendGroup(group: BackendGroup, contactCount = 0): Group {
  return {
    id: group.id,
    name: group.name,
    color: group.colorHex ?? '#3B82F6',
    icon: undefined,
    contactCount,
    createdAt: group.createdAt,
    description: group.description ?? undefined,
    relevanceLevel: 3,
    isTemporary: false,
    expiresAt: undefined,
  }
}

function toBackendGroupPayload(data: GroupPayload) {
  return {
    name: data.name,
    description: data.description?.trim() || null,
    colorHex: data.color || '#3B82F6',
  }
}

async function countContacts(groupId: number) {
  return apiClient
    .get<BackendContact[]>(`/groups/${groupId}/contacts`)
    .then((response) => response.data.length)
    .catch(() => 0)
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

  update: async (id: number, data: GroupPayload): Promise<Group> => {
    const group = await apiClient.put<BackendGroup>(`/groups/${id}`, toBackendGroupPayload(data)).then((response) => response.data)
    const contactCount = await countContacts(id)
    return mapBackendGroup(group, contactCount)
  },

  delete: (id: number) => apiClient.delete(`/groups/${id}`),

  save: (name: string, color: string, id?: number, description?: string, relevanceLevel?: number, isTemporary?: boolean, expiresAt?: string) =>
    id
      ? groupsApi.update(id, { name, color, description, relevanceLevel, isTemporary, expiresAt })
      : groupsApi.create({ name, color, description, relevanceLevel, isTemporary, expiresAt }),

  addContact: (groupId: number, contactId: number) =>
    apiClient.post(`/groups/${groupId}/contacts/${contactId}`),

  removeContact: (groupId: number, contactId: number) =>
    apiClient.delete(`/groups/${groupId}/contacts/${contactId}`),
}
