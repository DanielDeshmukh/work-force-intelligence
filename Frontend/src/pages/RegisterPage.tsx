import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthShell } from '../components/AuthShell'
import { IconArrowLeft } from '../components/icons'
import { PasswordField } from '../components/PasswordField'
import { PASSWORD_RULES, passwordMeetsRules } from '../lib/passwordRules'

export function RegisterPage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  function handleRegister() {
    const n = name.trim()
    const e = email.trim()
    const p = password
    if (!n || !e || !p || !confirmPassword) {
      setError('Please fill in all the fields.')
      return
    }
    if (!/^[^@s]+@[^@s]+.[^@s]+$/.test(e)) {
      setError('Enter a valid email address.')
      return
    }
    if (!passwordMeetsRules(p)) {
      setError('Password does not meet the requirements.')
      return
    }
    if (p !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    navigate('/login', {
      replace: true,
      state: { message: 'Account created. Sign in to continue.', email: e },
    })
  }

  return (
    <AuthShell>
      <main>
        <div className="card auth">
          <h2>Agent registration</h2>
          <label className="l" htmlFor="reg-name">
            Username
          </label>
          <input
            id="reg-name"
            placeholder="Your name"
            value={name}
            onChange={(ev) => setName(ev.target.value)}
            autoComplete="username"
          />
          <label className="l" htmlFor="reg-email">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            placeholder="you@agency.com"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            autoComplete="email"
          />
          <PasswordField
            id="reg-password"
            label="Password"
            placeholder="At least 8 characters"
            value={password}
            onChange={setPassword}
          />
          <ul className="rules">
            {PASSWORD_RULES.map(([key, text, test]) => (
              <li key={key} className={test(password) ? 'ok2' : undefined}>
                {text}
              </li>
            ))}
          </ul>
          <PasswordField
            id="reg-confirm"
            label="Confirm password"
            placeholder="Enter your password again"
            value={confirmPassword}
            onChange={setConfirmPassword}
          />
          {error ? (
            <div className="er" style={{ marginTop: 10 }}>
              {error}
            </div>
          ) : null}
          <div style={{ marginTop: 16 }}>
            <button type="button" className="pr w" onClick={handleRegister}>
              Register
            </button>
          </div>
          <p className="alt">
            Already have an account?
            <Link to="/login">
              <IconArrowLeft size={15} />
              Back to sign in
            </Link>
          </p>
        </div>
      </main>
    </AuthShell>
  )
}
