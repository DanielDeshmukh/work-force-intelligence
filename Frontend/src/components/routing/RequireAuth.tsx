import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isHrSigned } from '../../lib/hrSession'

export function RequireAuth() {
  const location = useLocation()
  if (!isHrSigned()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}