import { NavLink, useNavigate } from 'react-router-dom'
import { Sun, Moon, Settings, LogOut } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import { useAuth } from '../../../features/auth/hooks'
import { NAV_FEATURES } from '../../registry/features'
import { Avatar } from '../ui'
import clsx from 'clsx'
import { useState } from 'react'

export function BottomNav() {
  const { theme, toggle } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)

  return (
    <>
      {/* Menu de perfil — sheet deslizante de baixo */}
      {showMenu && (
        <div className="fixed inset-0 z-50" onClick={() => setShowMenu(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="absolute bottom-0 left-0 right-0 bg-light-surface dark:bg-dark-card rounded-t-2xl shadow-2xl pb-safe animate-slide-up"
            onClick={e => e.stopPropagation()}>

            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-light-border dark:bg-dark-border" />
            </div>

            {/* Perfil */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-light-border dark:border-dark-border">
              <Avatar name={user?.name || '?'} size="md" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>

            {/* Ações */}
            <div className="p-3 space-y-1">
              <button
                onClick={() => { setShowMenu(false); toggle() }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-700 dark:text-gray-300 hover:bg-light-hover dark:hover:bg-dark-hover transition-all">
                {theme === 'dark'
                  ? <Sun size={18} className="text-amber-500" />
                  : <Moon size={18} className="text-indigo-500" />}
                {theme === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
              </button>

              <button
                onClick={() => { setShowMenu(false); navigate('/credentials') }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-700 dark:text-gray-300 hover:bg-light-hover dark:hover:bg-dark-hover transition-all">
                <Settings size={18} className="text-gray-400" />
                Editar minha conta
              </button>

              <div className="h-px bg-light-border dark:bg-dark-border mx-1 my-1" />

              <button
                onClick={() => { logout(); navigate('/login') }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-danger-500 hover:bg-danger-500/10 transition-all">
                <LogOut size={18} />
                Sair da conta
              </button>
            </div>

            {/* Espaço safe area */}
            <div className="pb-4" />
          </div>
        </div>
      )}

      <nav className="
        fixed bottom-0 left-0 right-0 z-40
        bg-light-surface/95 dark:bg-dark-surface/95
        backdrop-blur-md
        border-t border-light-border dark:border-dark-border
        safe-bottom
      ">
        <div className="flex items-stretch justify-around h-14">
          {NAV_FEATURES.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path}
              className={({ isActive }) => clsx(
                'flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 px-0.5 transition-all',
                isActive ? 'text-primary-500 dark:text-primary-400' : 'text-gray-400 dark:text-gray-500'
              )}>
              {({ isActive }) => (
                <>
                  <div className={clsx(
                    'flex items-center justify-center w-8 h-8 rounded-xl transition-all',
                    isActive && 'bg-primary-500/12 dark:bg-primary-500/20'
                  )}>
                    <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span className={clsx('text-[8px] leading-none truncate max-w-full', isActive ? 'font-bold' : 'font-medium')}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}

          {/* Botão de perfil */}
          <button
            onClick={() => setShowMenu(true)}
            className="flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 px-0.5 text-gray-400 dark:text-gray-500">
            <div className="flex items-center justify-center w-8 h-8 rounded-xl">
              <Avatar name={user?.name || '?'} size="sm" />
            </div>
            <span className="text-[8px] font-medium leading-none">Perfil</span>
          </button>
        </div>
      </nav>
    </>
  )
}
