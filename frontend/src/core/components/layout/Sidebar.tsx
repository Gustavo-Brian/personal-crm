import { NavLink } from 'react-router-dom'
import { Avatar } from '../ui'
import { Brand } from './Brand'
import { LogOut } from 'lucide-react'
import { useAuth } from '../../../features/auth/hooks'
import { FEATURES } from '../../registry/features'
import clsx from 'clsx'

export function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="sidebar w-60 h-full flex flex-col p-4">
      <div className="px-2 pt-3 pb-9"><Brand /></div>
      <nav aria-label="Principal" className="flex-1 space-y-1 overflow-y-auto">
        {FEATURES.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path}
            className={({ isActive }) => clsx('nav-item', isActive && 'nav-item-active')}>
            <Icon size={18} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-light-border dark:border-dark-border pt-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar name={user?.name ?? ''} />
          <span className="truncate font-semibold">{user?.name}</span>
        </div>
        <button onClick={logout} className="nav-item w-full px-2 text-xs">
          <LogOut size={16} />Sair de todas as sessões
        </button>
      </div>
    </aside>
  )
}
