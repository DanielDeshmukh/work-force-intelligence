import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icons } from '../agent/icons'
import {
  DEMO_ANS,
  answersFromSubmission,
  attritionPrediction,
  flagsOf,
  riskLevel,
  type ReportAnswers,
} from '../agent/reportUtils'
import { VerifyIcon } from '../components/agent/VerifyIcon'
import { api, type Applicant } from '../api/client'

const STAB = [
  'Reason for leaving',
  'Time needed to travel',
  'Gap since last job',
  'Average job tenure',
  'Worked abroad before',
  'Same trade abroad',
  'Language comfort',
  'Other job offer',
  'Family support',
]

export function ApplicantDetailPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const [a, setA] = useState<Applicant | null>(null)
  const [answers, setAnswers] = useState<ReportAnswers>(DEMO_ANS)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!id) return
    api
      .applicant(id)
      .then(async (app) => {
        setA(app)
        if (app.progress >= 6) {
          try {
            const sub = await api.applicantSubmission(id)
            setAnswers({ ...DEMO_ANS, ...answersFromSubmission(sub) })
          } catch {
            setAnswers(DEMO_ANS)
          }
        }
      })
      .catch((e) => setErr(e instanceof Error ? e.message : 'Not found'))
  }, [id])

  const report = useMemo(() => {
    if (!a) return null
    const fl = flagsOf(a)
    const { lv, act, ac } = riskLevel(fl.length)
    const loc = [a.city, a.state].filter(Boolean).join(', ') || '—'
    const A = answers
    return { fl, k: fl.length, lv, act, ac, loc, A, attr: attritionPrediction(a) }
  }, [a, answers])

  if (err) return <p className="er">{err}</p>
  if (!a || !report) return <p className="mu">Loading report…</p>

  const Rw = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="rw">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  )

  return (
    <>
      <h1 className="pgt">Agent Dashboard</h1>
      <button type="button" className="bk" onClick={() => nav('/applicants')}>
        {Icons.back({ size: 16 })}
        Back to applicants
      </button>
      <div className="rh">
        <div>
          <div className="rs">Applicant report | {a.id}</div>
          <h2 className="rn">{a.name}</h2>
          <div className="rl">
            {a.trade} | Risk categories flagged: <b>{report.k} out of 6</b>{' '}
            <span className={`rk ${report.ac}`}>{report.lv}</span>
          </div>
        </div>
        <div className="rb">
          <button type="button" className="dlb" onClick={() => window.print()}>
            Download
          </button>
          <div className="bdg">
            {report.attr}%
            <small>attrition prediction</small>
          </div>
        </div>
      </div>
      <div className="rg">
        <div className="card">
          <h3 className="ch3">Applicant Profile</h3>
          <Rw label="Name" value={a.name} />
          <Rw label="Email" value={a.email} />
          <Rw label="Phone" value={a.phone || '—'} />
          <Rw label="Trade or work" value={a.trade} />
          <Rw label="Experience level" value={a.experience || '—'} />
          <Rw label="Experience confirmed" value={report.A['Total work experience'] || '—'} />
          <Rw label="Location" value={report.loc} />
          <Rw label="Employers in last 5 years" value={report.A['Employers in last 5 years'] || '—'} />
          <Rw label="Aadhaar" value={<VerifyIcon status={a.aadhaar_status} />} />
          <Rw label="PAN" value={<VerifyIcon status={a.pan_status} />} />
          <Rw label="Identity (face) match" value={a.face_match ? `${a.face_match}%` : '—'} />
          <Rw label="Trade match" value={a.trade_match ? `${a.trade_match}%` : '—'} />
        </div>
        <div className="card">
          <h3 className="ch3">Job Stability Factors</h3>
          {STAB.map((k) => (
            <Rw key={k} label={k} value={report.A[k] || '—'} />
          ))}
        </div>
        <div className="card">
          <h3 className="ch3">Compensation</h3>
          <Rw label="Last monthly salary" value={report.A['Last monthly salary'] || '—'} />
          <Rw label="Expected salary abroad" value={report.A['Expected salary abroad'] || '—'} />
          <Rw label="Salary offered" value={report.A['Salary offered'] || '—'} />
          <Rw label="Salary gap" value="None" />
          <Rw label="People depending on income" value={report.A['People depending on income'] || '—'} />
          <Rw label="Geofencing" value={a.geo} />
        </div>
        <div className="card s2">
          <div className="chh">
            <h3 className="ch3">Flagged Variables</h3>
            <span className="mu">{report.k} flagged</span>
          </div>
          <table className="ft">
            <thead>
              <tr>
                <th>Flagged risk categories</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody>
              {report.k ? (
                report.fl.map(([t, r]) => (
                  <tr key={t}>
                    <td>{t}</td>
                    <td>{r}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={2} className="mu">
                    No risk categories flagged.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 className="ch3">Decisioning Flow</h3>
          <Rw
            label="Recommended Action"
            value={<span className={`stx ${report.ac}`}>{report.act}</span>}
          />
          <Rw label="Aadhaar (document)" value={<VerifyIcon status={a.aadhaar_status} />} />
          <Rw label="PAN (document)" value={<VerifyIcon status={a.pan_status} />} />
          <Rw
            label="Face check (document)"
            value={<VerifyIcon status={a.face_match ? 'Verified' : 'Pending'} />}
          />
        </div>
      </div>
    </>
  )
}