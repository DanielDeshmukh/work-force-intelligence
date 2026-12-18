import { useState } from 'react'
import { useDashboard } from '../../context/DashboardContext'

type AddRoleModalProps = {
  onClose: () => void
}

export function AddRoleModal({ onClose }: AddRoleModalProps) {
  const { addTrade } = useDashboard()
  const [role, setRole] = useState('')
  const [err, setErr] = useState('')

  function submit() {
    const v = role.trim()
    if (!v) {
      setErr('Enter a trade or work.')
      return
    }
    addTrade(v)
    onClose()
  }

  return (
    <div className="ov" role="dialog" aria-modal="true" aria-labelledby="add-role-title">
      <div className="card">
        <h2 id="add-role-title">Add new role</h2>
        <p className="mu">Adds a trade or work that applicants can be invited for.</p>
        <label className="l" htmlFor="role-name">
          Trade or work
        </label>
        <input
          id="role-name"
          value={role}
          onChange={(e) => {
            setRole(e.target.value)
            setErr('')
          }}
        />
        {err ? <div className="er">{err}</div> : null}
        <div className="bar">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="pr" onClick={submit}>
            Add role
          </button>
        </div>
      </div>
    </div>
  )
}