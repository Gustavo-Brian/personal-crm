import { failureMessage } from '../../../core/api/client'
import { useState } from 'react'
import { LogOut, Sun, Moon } from 'lucide-react'
import { authApi as userApi } from '../api'
import { useTheme } from '../../../core/hooks/useTheme'
import { useAuth } from '../hooks'
import { Avatar, Button, Input, PasswordInput } from '../../../core/components/ui'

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
  const pwdValid = !newPwd || newPwd.length >= 8 && new TextEncoder().encode(newPwd).length <= 72 && !!newPwd.trim()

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
    if (!pwdValid)   { setError('Use pelo menos 8 caracteres e até 72 bytes, sem usar apenas espaços.'); return }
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

  const profile = section === 'profile'
  function reset() {
    clearFeedback()
    setConfirmIdentity('')
    setCurrentPwd('')
    setNewPwd('')
    setConfirmPwd('')
    setName(user?.name ?? '')
    setEmail(user?.email ?? '')
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1>Perfil</h1>
      <div className="flex gap-3 items-center">
        <Avatar name={user?.name ?? ''} size="lg" />
        <div><p className="font-semibold text-base">{user?.name}</p><p className="muted">{user?.email}</p></div>
      </div>
      <section className="card p-5 space-y-5">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Configurações da conta">
          {(['profile', 'password'] as const).map(id =>
            <button key={id} disabled={saving} aria-pressed={section === id} className="chip"
              onClick={() => { if (section !== id) { reset(); setSection(id) } }}>
              {id === 'profile' ? 'Dados da conta' : 'Senha'}
            </button>)}
        </div>
        <form key={section} className="space-y-4" onSubmit={e => {
          e.preventDefault()
          if (!saving) void (profile ? saveProfile() : savePassword())
        }}>
          {profile ? <>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Nome" autoComplete="name" value={name} required maxLength={120} pattern=".*\S.*"
                onChange={e => { setName(e.target.value); clearFeedback() }} />
              <Input label="E-mail" autoComplete="email" value={email} type="email" maxLength={255} required
                onChange={e => { setEmail(e.target.value); clearFeedback() }} />
            </div>
            <PasswordInput label="Senha atual" value={confirmIdentity} autoComplete="current-password" required
              onChange={e => { setConfirmIdentity(e.target.value); clearFeedback() }} />
          </> : <>
            <PasswordInput label="Senha atual" autoComplete="current-password" value={currentPwd} required
              onChange={e => { setCurrentPwd(e.target.value); clearFeedback() }} />
            <PasswordInput label="Nova senha" autoComplete="new-password" value={newPwd} required
              hint="Mínimo de 8 caracteres e máximo de 72 bytes."
              onChange={e => { setNewPwd(e.target.value); clearFeedback() }} />
            <PasswordInput label="Confirmar nova senha" autoComplete="new-password" value={confirmPwd} required
              error={confirmPwd && !pwdMatch ? 'As senhas não coincidem.' : undefined}
              onChange={e => { setConfirmPwd(e.target.value); clearFeedback() }} />
          </>}
          <p className="text-sm muted">Ao salvar, as outras sessões serão encerradas.</p>
          {error && <p role="alert" className="notice">{error}</p>}
          {success && <p role="status" className="notice">{success}</p>}
          <div className="form-actions">
            <Button type="button" variant="ghost" disabled={saving} onClick={reset}>Cancelar</Button>
            <Button loading={saving} type="submit" disabled={profile && !profileChanged}>
              {profile ? 'Salvar alterações' : 'Alterar senha'}
            </Button>
          </div>
        </form>
      </section>
      <section className="page-heading">
        <h2>Aparência</h2>
        <Button variant="secondary" onClick={toggle} icon={theme === 'dark' ? <Sun size={16}/> : <Moon size={16}/>}>
          {theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}
        </Button>
      </section>
      <div className="border-t border-light-border dark:border-dark-border pt-4">
        <button className="btn-danger" onClick={logout}><LogOut size={16} />Sair de todas as sessões</button>
      </div>
    </div>
  )
}
