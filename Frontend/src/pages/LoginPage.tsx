import { Navigate } from 'react-router-dom'

/** Auth disabled — flow demo opens dashboard directly. */
export function LoginPage() {
  return <Navigate to="/dashboard" replace />
}