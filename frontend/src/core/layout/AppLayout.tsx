import { LogOut, Menu } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthContext';
import { navigationItems } from './navigationItems';

const activeNavClass = 'bg-zinc-950 text-white';
const inactiveNavClass = 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950';

export function AppLayout() {
  const { isAuthenticated, logout, user } = useAuth();
  const displayName = user?.name || 'Guest';

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-zinc-200 bg-white px-4 py-5 lg:block">
        <div className="px-2">
          <p className="text-xs font-semibold uppercase text-emerald-700">Personal CRM</p>
          <p className="mt-2 text-xl font-semibold">Relationships</p>
        </div>

        <nav className="mt-8 space-y-1">
          {navigationItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                  isActive ? activeNavClass : inactiveNavClass
                }`
              }
            >
              <item.icon aria-hidden="true" className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute inset-x-4 bottom-5 rounded-md border border-zinc-200 bg-zinc-50 p-3">
          <p className="text-xs font-semibold uppercase text-zinc-500">Session</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-zinc-950">{displayName}</p>
              <p className="text-xs text-zinc-500">
                {isAuthenticated ? 'JWT token active' : 'No JWT token'}
              </p>
            </div>
            {isAuthenticated ? (
              <button
                aria-label="End session"
                className="rounded-md p-2 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950"
                type="button"
                onClick={logout}
              >
                <LogOut aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase text-emerald-700">Personal CRM</p>
              <p className="text-lg font-semibold">Relationships</p>
            </div>
            <Menu aria-hidden="true" className="h-5 w-5 text-zinc-700" />
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ${
                    isActive ? activeNavClass : 'bg-zinc-100 text-zinc-700'
                  }`
                }
              >
                <item.icon aria-hidden="true" className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
