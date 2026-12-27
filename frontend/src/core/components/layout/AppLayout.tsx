import { useLayoutEffect, useRef } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../../features/auth/hooks'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'

export default function AppLayout() {
  const { isAuthenticated } = useAuth()
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    main.current?.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="flex flex-col lg:flex-row h-dvh overflow-hidden bg-light-bg dark:bg-dark-bg">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-primary-500 focus:text-white focus:p-3">Ir ao conteúdo</a>
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>
      <main id="conteudo" tabIndex={-1} ref={main} className="flex-1 min-h-0 overflow-y-auto min-w-0">
        <div className="max-w-5xl mx-auto px-4 py-5 sm:px-8 sm:pt-9 lg:px-10 lg:pt-10 lg:pb-8">
          <Outlet />
        </div>
      </main>
      <div className="lg:hidden shrink-0">
        <BottomNav />
      </div>
    </div>
  )
}
