import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { PasswordField } from '../components/PasswordField'
import { saveHrSession } from '../lib/hrSession'

type LoginLocationState = {
  message?: string
  email?: string
  from?: string
} | null

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LoginLocationState) ?? null
  const [email, setEmail] = useState(state?.email ?? '')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState(state?.message ?? '')

  function handleSignIn() {
    setMessage('')
    saveHrSession(email.trim())
    const from = state?.from
    const next =
      from && from !== '/login' && from !== '/register' ? from : '/dashboard'
    navigate(next, { replace: true })
  }

  return (
    <AuthShell>
      <main>
        <div className="card auth">
          <h2>Sign in to Overseas Workforce Intelligence</h2>
          <p className="mu">Use your registered email and password to continue.</p>
          {message ? <div className="note">{message}</div> : null}
          <label className="l" htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            placeholder="you@agency.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          <PasswordField
            id="login-password"
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={setPassword}
          />
          <div style={{ marginTop: 22 }}>
            <button type="button" className="pr w" onClick={handleSignIn}>
              Sign in
            </button>
          </div>
          <p className="alt">
            New to Overseas Workforce Intelligence?
            <Link to="/register" onClick={() => setMessage('')}>
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </AuthShell>
  )
}