import { useLayoutEffect, useRef } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../../features/auth/hooks'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'

export default function AppLayout() {
  const { isAuthenticated } = useAuth()
  const main = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  useLayoutEffect(() => { main.current?.scrollTo(0, 0) }, [pathname])
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="flex h-screen overflow-hidden bg-light-bg dark:bg-dark-bg">
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>
      <main ref={main} className="flex-1 overflow-y-auto overflow-x-hidden min-w-0">
        <div className="max-w-5xl mx-auto px-4 py-4 md:px-8 md:py-8
                        pb-[calc(4rem+env(safe-area-inset-bottom,0px)+0.5rem)]
                        md:pb-8">
          <Outlet />
        </div>
      </main>
      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  )
}
