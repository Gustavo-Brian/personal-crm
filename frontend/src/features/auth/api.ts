import apiClient from '../../core/api/client'
import type { AuthResponse } from './types'

export const authApi = {
  login:    (email: string, password: string): Promise<AuthResponse> =>
    apiClient.post('/auth/login', { email, password }).then(r => r.data),
  register: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    await apiClient.post('/auth/register', { name, email, password })
    return authApi.login(email, password)
  },
  updateCredentials: (data: {
    currentPassword: string; name: string; email: string; newPassword?: string
  }) => apiClient.put<AuthResponse>('/auth/credentials', data).then(r => r.data),
}
