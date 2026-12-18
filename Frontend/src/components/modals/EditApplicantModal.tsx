import { useState } from 'react'
import { useDashboard } from '../../context/DashboardContext'

type EditApplicantModalProps = {
  applicantId: string
  onClose: () => void
}

export function EditApplicantModal({ applicantId, onClose }: EditApplicantModalProps) {
  const { candidates, trades, updateApplicant } = useDashboard()
  const c = candidates.find((x) => x.id === applicantId)
  const [name, setName] = useState(c?.n ?? '')
  const [em, setEm] = useState(c?.em === '—' ? '' : c?.em ?? '')
  const [trade, setTrade] = useState(c?.t ?? '')
  const [geo, setGeo] = useState(c?.geo === 'Required')
  const [err, setErr] = useState('')

  if (!c) return null

  function submit() {
    const n = name.trim()
    if (!n || !trade) {
      setErr('Enter the applicant name and trade or work.')
      return
    }
    updateApplicant(applicantId, {
      name: n,
      em: em.trim(),
      trade,
      geoRequired: geo,
    })
    onClose()
  }

  return (
    <div className="ov" role="dialog" aria-modal="true">
      <div className="card im">
        <h2>Edit applicant</h2>
        <div className="g2">
          <div>
            <label className="l">Applicant name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="l">Work email</label>
            <input
              type="email"
              placeholder="name@company.com"
              value={em}
              onChange={(e) => setEm(e.target.value)}
            />
          </div>
          <div>
            <label className="l">Trade or work</label>
            <select value={trade} onChange={(e) => setTrade(e.target.value)}>
              {trades.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
        <label className="ck">
          <input
            type="checkbox"
            checked={geo}
            onChange={(e) => setGeo(e.target.checked)}
          />
          Require geofencing for this applicant
        </label>
        {err ? (
          <div className="er" style={{ marginTop: 12 }}>
            {err}
          </div>
        ) : null}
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