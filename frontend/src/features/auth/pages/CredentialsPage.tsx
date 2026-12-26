import { failureMessage } from '../../../core/api/client'
import { useState } from 'react'
import { LogOut, Sun, Moon, Save, Eye, EyeOff, CheckCircle, AlertCircle, User, Lock, ShieldCheck } from 'lucide-react'
import { authApi as userApi } from '../api'
import { useTheme } from '../../../core/hooks/useTheme'
import { useAuth } from '../hooks'
import { Avatar } from '../../../core/components/ui'

function PasswordInput({
  label, value, onChange, placeholder, hint
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; hint?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          className="input pr-10"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder || '••••••••'}
        />
        <button
          type="button"
          aria-label={show ? 'Ocultar senha' : 'Mostrar senha'}
          onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
    </div>
  )
}

type Section = 'profile' | 'password'

export default function CredentialsPage() {
  const { user, saveSession, logout } = useAuth()
  const { theme, toggle } = useTheme()

  // ── Seção ativa ────────────────────────────────────────────────────────────
  const [section, setSection] = useState<Section>('profile')

  // ── Dados de perfil ────────────────────────────────────────────────────────
  const [name,  setName]  = useState(user?.name  ?? '')
  const [email, setEmail] = useState(user?.email ?? '')

  // ── Alterar senha ──────────────────────────────────────────────────────────
  const [currentPwd, setCurrentPwd] = useState('')
  const [newPwd,     setNewPwd]     = useState('')
  const [confirmPwd, setConfirmPwd] = useState('')

  // ── Confirmação de identidade (para salvar perfil) ─────────────────────────
  const [confirmIdentity, setConfirmIdentity] = useState('')

  // ── Feedback ───────────────────────────────────────────────────────────────
  const [saving,  setSaving]  = useState(false)
  const [success, setSuccess] = useState('')
  const [error,   setError]   = useState('')

  function clearFeedback() { setSuccess(''); setError('') }

  const pwdMatch = !newPwd || newPwd === confirmPwd
  const pwdValid = !newPwd || newPwd.length >= 8 && newPwd.length <= 72

  // ── Salvar perfil (nome + email) ───────────────────────────────────────────
  async function saveProfile() {
    clearFeedback()
    if (!confirmIdentity) { setError('Confirme sua senha atual para salvar.'); return }
    setSaving(true)
    try {
      const updated = await userApi.updateCredentials({ name, email, currentPassword: confirmIdentity })
      saveSession(updated)
      setName(updated.name)
      setEmail(updated.email)
      setSuccess('Dados atualizados com sucesso!')
      setConfirmIdentity('')
    } catch (e: any) {
      setError(e?.response?.status === 400 ? 'Confira os dados e a senha atual.' : e?.response?.status === 409 ? 'E-mail indisponível ou dados alterados. Recarregue a página.' : failureMessage(e))
    } finally { setSaving(false) }
  }

  // ── Alterar senha ──────────────────────────────────────────────────────────
  async function savePassword() {
    clearFeedback()
    if (!user) return
    if (!currentPwd) { setError('Informe sua senha atual.'); return }
    if (!pwdValid)   { setError('A nova senha deve ter de 8 a 72 caracteres.'); return }
    if (!pwdMatch)   { setError('A confirmação não coincide com a nova senha.'); return }
    if (!newPwd)     { setError('Informe a nova senha.'); return }
    setSaving(true)
    try {
      saveSession(await userApi.updateCredentials({
        name: user.name, email: user.email, currentPassword: currentPwd, newPassword: newPwd,
      }))
      setSuccess('Senha alterada com sucesso!')
      setCurrentPwd(''); setNewPwd(''); setConfirmPwd('')
    } catch (e: any) {
      setError(e?.response?.status === 400 ? 'Confira os dados e a senha atual.' : e?.response?.status === 409 ? 'E-mail indisponível ou dados alterados. Recarregue a página.' : failureMessage(e))
    } finally { setSaving(false) }
  }

  const profileChanged = name !== user?.name || email !== user?.email

  return (
    <div className="max-w-xl mx-auto animate-fade-in space-y-5">
      <h1 className="text-xl font-bold">Perfil</h1>

      {/* Card de perfil (só leitura) */}
      <div className="card p-4 flex items-center gap-4">
        <Avatar name={user?.name || '?'} size="lg" />
        <div className="min-w-0 break-words">
          <p className="font-semibold text-gray-900 dark:text-gray-100">{user?.name}</p>
          <p className="text-sm text-gray-400">{user?.email}</p>
        </div>
      </div>

      <div className="card px-4 py-3 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Aparência</span>
        <button className="btn-secondary" onClick={toggle}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-light-hover dark:bg-dark-hover rounded-xl p-1 gap-1">
        {([
          { id: 'profile',  icon: User,       label: 'Nome e e-mail' },
          { id: 'password', icon: Lock,       label: 'Senha'         },
        ] as const).map(({ id, icon: Icon, label }) => (
          <button key={id}
            onClick={() => { setSection(id); clearFeedback() }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
              section === id
                ? 'bg-white dark:bg-dark-card text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}>
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {section === 'profile' && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-light-border dark:border-dark-border">
            <User size={14} className="text-primary-500" />
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Dados de acesso</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                Nome
              </label>
              <input className="input" value={name} onChange={e => { setName(e.target.value); clearFeedback() }} placeholder="Seu nome" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
                E-mail
              </label>
              <input className="input" type="email" value={email} onChange={e => { setEmail(e.target.value); clearFeedback() }} placeholder="seu@email.com" />
            </div>
          </div>

          {/* Confirmação de identidade — sempre visível */}
          <div className="pt-2 border-t border-light-border dark:border-dark-border">
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck size={13} className="text-amber-500" />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Para salvar qualquer alteração, confirme sua senha atual.
              </p>
            </div>
            <PasswordInput
              label="Confirmar com senha atual"
              value={confirmIdentity}
              onChange={v => { setConfirmIdentity(v); clearFeedback() }}
              placeholder="Sua senha atual"
            />
          </div>

          {/* Feedback */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-danger-500 bg-danger-500/8 border border-danger-500/20 rounded-xl px-3 py-2.5">
              <AlertCircle size={14} className="shrink-0" /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-500/8 border border-green-500/20 rounded-xl px-3 py-2.5">
              <CheckCircle size={14} className="shrink-0" /> {success}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button onClick={() => { setName(user?.name ?? ''); setEmail(user?.email ?? ''); setConfirmIdentity(''); clearFeedback() }}
              className="btn-secondary text-sm">
              Descartar
            </button>
            <button
              onClick={saveProfile}
              disabled={saving || !profileChanged || !confirmIdentity}
              className={`btn-primary flex items-center gap-2 text-sm ${(saving || !profileChanged || !confirmIdentity) ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {saving
                ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Salvando...</>
                : <><Save size={14} /> Salvar</>}
            </button>
          </div>
        </div>
      )}

      {section === 'password' && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-light-border dark:border-dark-border">
            <Lock size={14} className="text-primary-500" />
            <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Alterar senha</h2>
          </div>

          <PasswordInput
            label="Senha atual"
            value={currentPwd}
            onChange={v => { setCurrentPwd(v); clearFeedback() }}
            hint="Necessária para confirmar a troca"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <PasswordInput
                label="Nova senha"
                value={newPwd}
                onChange={v => { setNewPwd(v); clearFeedback() }}
                placeholder="8 a 72 caracteres"
              />
              {newPwd && !pwdValid && (
                <p className="text-[11px] text-danger-500 mt-1 flex items-center gap-1">
                  <AlertCircle size={10} /> 8 a 72 caracteres
                </p>
              )}
            </div>
            <div>
              <PasswordInput
                label="Confirmar nova senha"
                value={confirmPwd}
                onChange={v => { setConfirmPwd(v); clearFeedback() }}
              />
              {confirmPwd && (
                <p className={`text-[11px] mt-1 flex items-center gap-1 ${pwdMatch ? 'text-green-500' : 'text-danger-500'}`}>
                  {pwdMatch
                    ? <><CheckCircle size={10} /> Senhas coincidem</>
                    : <><AlertCircle size={10} /> Senhas não coincidem</>}
                </p>
              )}
            </div>
          </div>

          {/* Feedback */}
          {error && (
            <div className="flex items-center gap-2 text-sm text-danger-500 bg-danger-500/8 border border-danger-500/20 rounded-xl px-3 py-2.5">
              <AlertCircle size={14} className="shrink-0" /> {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-500/8 border border-green-500/20 rounded-xl px-3 py-2.5">
              <CheckCircle size={14} className="shrink-0" /> {success}
            </div>
          )}

          <div className="flex gap-3 justify-end">
            <button onClick={() => { setCurrentPwd(''); setNewPwd(''); setConfirmPwd(''); clearFeedback() }}
              className="btn-secondary text-sm">
              Limpar
            </button>
            <button
              onClick={savePassword}
              disabled={saving || !currentPwd || !newPwd}
              className={`btn-primary flex items-center gap-2 text-sm ${(saving || !currentPwd || !newPwd) ? 'opacity-50 cursor-not-allowed' : ''}`}>
              {saving
                ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Salvando...</>
                : <><Save size={14} /> Alterar senha</>}
            </button>
          </div>
        </div>
      )}
      <button className="btn-danger" onClick={logout}>
        <LogOut size={16} />Sair de todas as sessões
      </button>
    </div>
  )
}
