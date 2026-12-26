import { NavLink, useNavigate } from 'react-router-dom'
import { LogOut, Contact2 } from 'lucide-react'
import { useAuth } from '../../../features/auth/hooks'
import { FEATURES } from '../../registry/features'
import clsx from 'clsx'

export function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className="sidebar w-60 h-screen flex flex-col flex-shrink-0">
      <div className="px-5 py-5 border-b border-light-border dark:border-dark-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center">
            <Contact2 size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900 dark:text-gray-100 leading-tight">Personal CRM</p>
            <p className="text-xs text-gray-400 leading-tight">Seus contatos organizados</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {FEATURES.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}
            className={({ isActive }) => clsx('nav-item', isActive && 'nav-item-active')}>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-light-border dark:border-dark-border">
        <p className="truncate px-3 py-2 text-sm font-semibold">{user?.name}</p>
        <button onClick={() => { logout(); navigate('/login') }}
          className="nav-item w-full text-danger-500 dark:text-danger-400">
          <LogOut size={16} />Sair
        </button>
      </div>
    </aside>
  )
}
