import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { FEATURES } from '../../registry/features'

export function BottomNav() {
  return (
      <nav aria-label="Principal" className="
        bg-light-surface dark:bg-dark-surface
        border-t border-light-border dark:border-dark-border
        safe-bottom
      ">
        <div className="flex items-stretch justify-around h-14">
          {FEATURES.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path}
              className={({ isActive }) => clsx(
                'flex flex-col items-center justify-center gap-0.5 flex-1 min-w-0 px-0.5 transition-colors',
                isActive ? 'accent' : 'text-gray-400 dark:text-gray-500'
              )}>
              {({ isActive }) => (
                <>
                  <div className={clsx(
                    'flex items-center justify-center w-8 h-8 rounded-xl transition-colors',
                    isActive && 'tint'
                  )}>
                    <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
                  </div>
                  <span className={clsx('text-xs leading-none truncate max-w-full', isActive ? 'font-bold' : 'font-medium')}>
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
  )
}
