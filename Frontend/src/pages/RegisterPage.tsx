import { Navigate } from 'react-router-dom'

/** Auth disabled — flow demo opens dashboard directly. */
export function RegisterPage() {
  return <Navigate to="/dashboard" replace />
}