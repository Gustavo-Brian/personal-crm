import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './core/components/layout/AppLayout'
import { FEATURES } from './core/registry/features'
import LoginPage from './features/auth/pages/LoginPage'
import CredentialsPage from './features/auth/pages/CredentialsPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {FEATURES.flatMap(f => f.routes).map(({ path, element: Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}

          <Route path="/credentials" element={<CredentialsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
