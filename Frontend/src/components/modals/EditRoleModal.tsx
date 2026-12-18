import { useState } from 'react'
import { useDashboard } from '../../context/DashboardContext'

type EditRoleModalProps = {
  tradeIndex: number
  onClose: () => void
}

export function EditRoleModal({ tradeIndex, onClose }: EditRoleModalProps) {
  const { trades, updateTrade } = useDashboard()
  const [value, setValue] = useState(trades[tradeIndex] ?? '')
  const [err, setErr] = useState('')

  function submit() {
    const result = updateTrade(tradeIndex, value)
    if (!result.ok) {
      setErr(result.error)
      return
    }
    onClose()
  }

  return (
    <div className="ov" role="dialog" aria-modal="true">
      <div className="card im">
        <h2>Edit role</h2>
        <label className="l" htmlFor="edit-role">
          Trade or work
        </label>
        <input
          id="edit-role"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setErr('')
          }}
        />
        {err ? (
          <div className="er" style={{ marginTop: 10 }}>
            {err}
          </div>
        ) : null}
        <p className="mu" style={{ marginTop: 10 }}>
          Applicants with this role will be updated too.
        </p>
        <div className="acts">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="pr" onClick={submit}>
            Save changes
          </button>
        </div>
      </div>
    </div>
  )
}