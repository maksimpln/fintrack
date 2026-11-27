import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'

export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'idle' || status === 'loading') {
    return <div style={{ padding: 48, fontSize: 13, color: 'var(--text-2)' }}>Загружаем профиль…</div>
  }
  if (status === 'guest') {
    return <Navigate to="/" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
