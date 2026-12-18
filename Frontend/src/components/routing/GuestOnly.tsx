import { Navigate, Outlet } from 'react-router-dom'
import { isHrSigned } from '../../lib/hrSession'

export function GuestOnly() {
  if (isHrSigned()) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}