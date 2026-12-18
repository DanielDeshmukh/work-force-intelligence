import { useState, type FormEvent } from 'react'
import { api, type Applicant } from '../../api/client'
import { useTrades } from '../../hooks/useTrades'

export function EditRoleModal({
  name,
  onClose,
  onSaved,
}: {
  name: string
  onClose: () => void
  onSaved: () => void
}) {
  const [value, setValue] = useState(name)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await api.updateTrade(name, value.trim())
      onSaved()
      onClose()
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Overlay onClose={onClose}>
      <form className="card im" onSubmit={save}>
        <h2>Edit role</h2>
        <label className="l">Trade or work</label>
        <input value={value} onChange={(e) => setValue(e.target.value)} required />
        {err ? <div className="er" style={{ marginTop: 10 }}>{err}</div> : null}
        <p className="mu" style={{ marginTop: 10 }}>
          Applicants with this role will be updated too.
        </p>
        <div className="acts">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pr" disabled={busy}>
            Save changes
          </button>
        </div>
      </form>
    </Overlay>
  )
}

export function EditApplicantModal({
  applicant,
  onClose,
  onSaved,
}: {
  applicant: Applicant
  onClose: () => void
  onSaved: () => void
}) {
  const { trades } = useTrades()
  const [n, setN] = useState(applicant.name)
  const [em, setEm] = useState(applicant.email)
  const [t, setT] = useState(applicant.trade)
  const [geo, setGeo] = useState(applicant.geo === 'Required')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await api.patchApplicant(applicant.id, {
        name: n.trim(),
        email: em.trim(),
        trade: t,
        geo: geo ? 'Required' : 'Not required',
      })
      onSaved()
      onClose()
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Overlay onClose={onClose}>
      <form className="card im" onSubmit={save}>
        <h2>Edit applicant</h2>
        <div className="g2">
          <div>
            <label className="l">Applicant name</label>
            <input value={n} onChange={(e) => setN(e.target.value)} required />
          </div>
          <div>
            <label className="l">Work email</label>
            <input type="email" value={em} onChange={(e) => setEm(e.target.value)} required />
          </div>
          <div>
            <label className="l">Trade or work</label>
            <select value={t} onChange={(e) => setT(e.target.value)}>
              {trades.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </div>
        </div>
        <label className="ck">
          <input type="checkbox" checked={geo} onChange={(e) => setGeo(e.target.checked)} /> Require
          geofencing for this applicant
        </label>
        {err ? <div className="er" style={{ marginTop: 12 }}>{err}</div> : null}
        <div className="acts">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="pr" disabled={busy}>
            Save changes
          </button>
        </div>
      </form>
    </Overlay>
  )
}

export function DeleteConfirmModal({
  title,
  message,
  onClose,
  onConfirm,
}: {
  title: string
  message: string
  onClose: () => void
  onConfirm: () => Promise<void>
}) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function confirm() {
    setBusy(true)
    setErr('')
    try {
      await onConfirm()
      onClose()
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Delete failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Overlay onClose={onClose}>
      <div className="card im">
        <h2>{title}</h2>
        <p className="mu">{message}</p>
        {err ? <div className="er">{err}</div> : null}
        <div className="acts">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="pr" disabled={busy} onClick={confirm}>
            Delete
          </button>
        </div>
      </div>
    </Overlay>
  )
}

function Overlay({
  children,
  onClose,
}: {
  children: React.ReactNode
  onClose: () => void
}) {
  return (
    <div className="ov" onClick={onClose} role="presentation">
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}