import axios from 'axios'
import type { AuthResponse } from '../../features/auth/types'

const key = 'crm_session'
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
})

export function readSession(): AuthResponse | null {
  try {
    const data = JSON.parse(sessionStorage.getItem(key) ?? 'null')
    if (data && [data.token, data.name, data.email].every(x => typeof x === 'string' && x.trim())
      && Number.isFinite(Date.parse(data.expiresAt)) && Date.parse(data.expiresAt) > Date.now()) return data
  } catch { /* Discard malformed session data. */ }
  sessionStorage.removeItem(key)
  return null
}

export function saveSessionData(data: AuthResponse) {
  sessionStorage.setItem(key, JSON.stringify(data))
}

export function endSession(reason: string) {
  sessionStorage.removeItem(key)
  window.location.replace('/login' + reason)
}

export function failureMessage(error: unknown, fallback = 'Operação não confirmada. Atualize os dados antes de repetir.') {
  if (!axios.isAxiosError(error)) return fallback
  const status = error.response?.status
  if (!status || status >= 500) return 'Servidor indisponível ou conexão interrompida. Confira os dados antes de repetir.'
  if (status === 409) return 'Conflito de edição. Recarregue a página e revise os dados antes de salvar.'
  if (status === 400) return 'Dados inválidos. Revise os campos e os limites.'
  if (status === 404) return 'Registro não encontrado. Atualize a página.'
  return fallback
}

api.interceptors.request.use(config => {
  if (!['/auth/login', '/auth/register'].includes(config.url ?? '')) {
    const session = readSession()
    if (session) config.headers.Authorization = `Bearer ${session.token}`
  }
  return config
})

api.interceptors.response.use(r => r, err => {
  const sent = err.config?.headers?.Authorization
  const current = readSession()
  if (err.response?.status === 401 && sent && (!current || sent === 'Bearer ' + current.token)) {
    endSession('?expired')
  }
  return Promise.reject(err)
})

export default api

export function reportFailure(error: unknown) {
  const message = failureMessage(error)
  if (axios.isAxiosError(error) && error.response?.status === 409) {
    if (window.confirm(message + ' Recarregar agora?')) window.location.reload()
  } else {
    window.alert(message)
  }
}
