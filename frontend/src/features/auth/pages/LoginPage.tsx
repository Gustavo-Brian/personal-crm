import axios from 'axios'
import { failureMessage } from '../../../core/api/client'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks'
import { useTheme } from '../../../core/hooks/useTheme'
import { Brand } from '../../../core/components/layout/Brand'
import { Button, Input, PasswordInput } from '../../../core/components/ui'
import { Sun, Moon } from 'lucide-react'

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(location.search === '?expired'
    ? 'Sessão expirada. Entre novamente.'
    : location.search === '?localLogout' ? 'Saída local. Não foi possível confirmar o encerramento das outras sessões.' : '')
  const { login, register } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError(''); setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        if (!name.trim()) { setError('Nome é obrigatório'); setLoading(false); return }
        if (password.length < 8) { setError('A senha deve ter ao menos 8 caracteres'); setLoading(false); return }
        if (new TextEncoder().encode(password).length > 72 || !password.trim()) {
          setError('Use uma senha de até 72 bytes, com caracteres além de espaços.')
          return
        }
        await register(name.trim(), email.trim(), password)
      }
      navigate('/dashboard')
    } catch (e) {
      setError(axios.isAxiosError(e) && (!e.response || e.response.status >= 500)
        ? failureMessage(e) : mode === 'login' ? 'E-mail ou senha incorretos.' : 'Confira os dados. Se já tem uma conta, tente entrar.')
    } finally {
      setLoading(false)
    }
  }

  function switchMode(m: 'login' | 'register') {
    setMode(m); setError(''); setName(''); setEmail(''); setPassword('')
  }

  const creating = mode === 'register'
  return (
    <main className="min-h-dvh flex flex-col p-4 sm:p-8">
      <div className="flex items-center justify-between">
        <Brand />
        <button className="icon-button" aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onClick={toggle}>
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
      <div className="w-full max-w-[25rem] m-auto py-8 sm:pb-20">
        <h1>{creating ? 'Criar conta' : 'Entrar'}</h1>
        <p className="muted mt-2">{creating ? 'Cadastre seu e-mail para começar.' : 'Acesse seus contatos e sua agenda.'}</p>
        <form onSubmit={handleSubmit} className="space-y-5 mt-7">
          {creating && <Input label="Nome" autoComplete="name" placeholder="Como quer ser chamado?"
            required maxLength={120} value={name} onChange={e => setName(e.target.value)} />}
          <Input label="E-mail" type="email" autoComplete="username" required maxLength={255}
            value={email} onChange={e => setEmail(e.target.value)} />
          <PasswordInput key={mode} label="Senha" autoComplete={creating ? 'new-password' : 'current-password'}
            hint={creating ? 'Mínimo de 8 caracteres e máximo de 72 bytes.' : undefined}
            required value={password} onChange={e => setPassword(e.target.value)} />
          {error && <p className="notice" role="alert">{error}</p>}
          <Button loading={loading} className="w-full" type="submit">{creating ? 'Criar conta' : 'Entrar'}</Button>
        </form>
        <p className="text-center mt-5 muted">
          {creating ? 'Já tem uma conta?' : 'Ainda não tem conta?'}{' '}
          <button className="font-semibold accent hover:underline" disabled={loading}
            onClick={() => switchMode(creating ? 'login' : 'register')}>{creating ? 'Entrar' : 'Criar agora'}</button>
        </p>
      </div>
    </main>
  )
}
