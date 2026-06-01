import { apiClient } from '../../core/api/apiClient';
import type { AuthenticatedUser, LoginCredentials } from './types';

export async function loginRequest(credentials: LoginCredentials) {
  const response = await apiClient.post<AuthenticatedUser>('/auth/login', credentials);
  return response.data;
}
