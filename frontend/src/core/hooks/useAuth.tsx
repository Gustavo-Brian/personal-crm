// Re-exporta do módulo de auth para que o resto do app use o caminho curto:
//   import { useAuth } from '../../core/hooks/useAuth'
export { useAuth, AuthProvider } from '../../features/auth/hooks'
