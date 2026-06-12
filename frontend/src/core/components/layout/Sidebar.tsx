import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Sun, Moon, Settings, Contact2 } from 'lucide-react'
import { useAuth } from '../../../features/auth/hooks'
import { useTheme } from '../../hooks/useTheme'
import { Avatar } from '../ui'
import { NAV_FEATURES } from '../../registry/features'
import clsx from 'clsx'

export function Sidebar() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  return (
    <aside className="sidebar w-60 h-screen flex flex-col flex-shrink-0">
      <div className="px-5 py-5 border-b border-light-border dark:border-dark-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
            <Contact2 size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">Brian's CRM</p>
            <p className="text-xs text-gray-400 leading-tight">Seus contatos organizados</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {NAV_FEATURES.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}
            className={({ isActive }) => clsx('nav-item', isActive && 'nav-item-active')}>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-light-border dark:border-dark-border">
        <div className="relative pl-2">
          {/* Linha vertical alinhada com o centro dos ícones */}
          <div className="absolute left-[0.475rem] top-3 bottom-3 w-px bg-light-border dark:bg-dark-border" />

          <div className="space-y-0.5">
        <button onClick={toggle} className="nav-item w-full">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span className="flex-1 text-left">{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
          <span className="text-xs px-1.5 py-0.5 rounded bg-light-hover dark:bg-dark-hover text-gray-400">
            {theme === 'dark' ? '☀' : '🌙'}
          </span>
        </button>

        <NavLink to="/credentials"
          className={({ isActive }) => clsx('nav-item w-full', isActive && 'nav-item-active')}>
          <Avatar name={user?.name || '?'} size="sm" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 truncate leading-tight">{user?.name}</p>
            <p className="text-[10px] text-gray-400 truncate leading-tight">{user?.email}</p>
          </div>
          <Settings size={13} className="text-gray-400 group-hover:text-primary-500 transition-colors shrink-0" />
        </NavLink>

        <button
          onClick={() => { logout(); navigate('/login') }}
          className="nav-item w-full text-danger-500 dark:text-danger-400 hover:bg-danger-500/10 hover:text-danger-500">
          <LogOut size={16} />Sair
        </button>
        </div>
        </div>
      </div>
    </aside>
  )
}
