import axios from 'axios'
import { failureMessage } from '../../../core/api/client'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks'
import { useTheme } from '../../../core/hooks/useTheme'
import { Contact2, Sun, Moon, Eye, EyeOff, ArrowRight, UserPlus, LogIn } from 'lucide-react'

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(location.search === '?expired'
    ? 'Sessão expirada. Entre novamente.'
    : location.search === '?localLogout' ? 'Saída local. Não foi possível confirmar o encerramento das outras sessões.' : '')
  const { login, register } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      if (mode === 'login') {
        await login(email, password)
      } else {
        if (!name.trim()) { setError('Nome é obrigatório'); setLoading(false); return }
        if (password.length < 8) { setError('A senha deve ter ao menos 8 caracteres'); setLoading(false); return }
        await register(name, email, password)
      }
      navigate('/dashboard')
    } catch (e) {
      setError(axios.isAxiosError(e) && (!e.response || e.response.status >= 500)
        ? failureMessage(e) : mode === 'login' ? 'Email ou senha incorretos.' : 'Erro ao criar conta. Tente outro email.')
    } finally {
      setLoading(false)
    }
  }

  function switchMode(m: 'login' | 'register') {
    setMode(m); setError(''); setName(''); setEmail(''); setPassword('')
  }

  return (
    <div className="min-h-screen flex bg-light-bg dark:bg-dark-bg">
      {/* Painel esquerdo — só desktop */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary-500 relative overflow-hidden flex-col items-center justify-center p-12">
        {/* Decoração de fundo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-[-80px] left-[-80px] w-96 h-96 rounded-full bg-white" />
          <div className="absolute bottom-[-60px] right-[-60px] w-72 h-72 rounded-full bg-white" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-white" />
        </div>

        <div className="relative z-10 text-center text-white max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mx-auto mb-6 shadow-xl">
            <Contact2 size={32} className="text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-3">Personal CRM</h1>
          <p className="text-white/75 text-sm leading-relaxed">
            Seus relacionamentos organizados em um único lugar. Contatos, grupos, aniversários e compromissos — tudo sob controle.
          </p>

          <div className="mt-10 space-y-4 text-left">
            {[
              { emoji: '👥', text: 'Cadastro completo de contatos com grupos' },
              { emoji: '🎂', text: 'Lembretes de aniversários e datas importantes' },
              { emoji: '📅', text: 'Agenda de compromissos e celebrações' },
              { emoji: '📊', text: 'Próximas datas e compromissos na tela inicial' },
            ].map(({ emoji, text }) => (
              <div key={text} className="flex items-center gap-3 bg-white/10 rounded-xl px-4 py-3">
                <span className="text-xl">{emoji}</span>
                <p className="text-sm text-white/90">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Painel direito — formulário */}
      <div className="flex-1 flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4">
          {/* Logo mobile */}
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
              <Contact2 size={16} className="text-white" />
            </div>
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Personal CRM</span>
          </div>
          <div className="hidden lg:block" />

          <button onClick={toggle}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-light-hover dark:hover:bg-dark-hover transition-all"
            title="Alternar tema">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-md animate-scale-in">

            {/* Título */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {mode === 'login' ? 'Bem-vindo de volta' : 'Criar sua conta'}
              </h2>
              <p className="text-sm text-gray-400 mt-1">
                {mode === 'login'
                  ? 'Entre com suas credenciais para continuar'
                  : 'Preencha os dados abaixo para começar'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
                    Nome completo
                  </label>
                  <input
                    className="input"
                    placeholder="Como quer ser chamado?"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
                  Email
                </label>
                <input
                  className="input"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5 uppercase tracking-wide">
                  Senha {mode === 'register' && <span className="text-gray-400 normal-case font-normal">(mínimo 8 caracteres)</span>}
                </label>
                <div className="relative">
                  <input
                    className="input pr-10"
                    type={showPwd ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                  />
                  <button type="button"
                    onMouseDown={e => { e.preventDefault(); setShowPwd(s => !s) }}
                    onTouchEnd={e => { e.preventDefault(); setShowPwd(s => !s) }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 text-xs text-danger-500 bg-danger-500/10 border border-danger-500/20 rounded-xl px-3 py-2.5">
                  <span className="mt-0.5">⚠</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !email || !password}
                className="btn-primary w-full justify-center py-3 mt-2 text-sm font-semibold gap-2">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Aguarde...
                  </span>
                ) : mode === 'login' ? (
                  <><LogIn size={16} /> Entrar</>
                ) : (
                  <><UserPlus size={16} /> Criar conta</>
                )}
              </button>
            </form>

            {/* Switch mode */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-400">
                {mode === 'login' ? 'Ainda não tem conta?' : 'Já tem uma conta?'}
                {' '}
                <button
                  onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                  className="text-primary-500 font-semibold hover:underline transition-all">
                  {mode === 'login' ? 'Criar agora' : 'Entrar'}
                  <ArrowRight size={12} className="inline ml-1" />
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
