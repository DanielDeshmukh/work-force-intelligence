import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api/client'

export function AddRolePage() {
  const nav = useNavigate()
  const [role, setRole] = useState('Electrician')
  const [err, setErr] = useState('')
  const fromDashboard = window.location.pathname.startsWith('/dashboard')

  async function save() {
    const v = role.trim()
    if (!v) {
      setErr('Enter a trade or work.')
      return
    }
    try {
      await api.addTrade(v)
      nav(fromDashboard ? '/dashboard' : '/workspace/roles')
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed')
    }
  }

  return (
    <div className="ov" onClick={() => nav(-1)} role="presentation">
      <div className="card" onClick={(e) => e.stopPropagation()}>
        <h2>Add new role</h2>
        <p className="mu">Adds a trade or work that applicants can be invited for.</p>
        <label className="l">Trade or work</label>
        <input value={role} onChange={(e) => setRole(e.target.value)} />
        {err ? <div className="er">{err}</div> : null}
        <div className="bar">
          <button type="button" className="sb" onClick={() => nav(-1)}>
            Cancel
          </button>
          <button type="button" className="pr" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}