import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

/**
 * Route guard (UI only). The API must enforce roles again on every request.
 *   <Route element={<RequireAuth />}>            -> any logged-in user
 *   <Route element={<RequireAuth role="admin" />}> -> admins only
 */
export default function RequireAuth({ role }) {
  const { user } = useAuth()
  const loc = useLocation()
  if (!user) {
    return <Navigate to={role === 'admin' ? '/admin/login' : '/login'} state={{ from: loc.pathname + loc.search }} replace />
  }
  if (role === 'admin' && user.role !== 'admin') return <Navigate to="/" replace />
  return <Outlet />
}
