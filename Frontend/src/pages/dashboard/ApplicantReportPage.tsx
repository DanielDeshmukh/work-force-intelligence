import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { NavIcon } from '../../components/dashboard/NavIcon'
import { ReportRow } from '../../components/report/ReportRow'
import { VerificationStatus } from '../../components/report/VerificationStatus'
import {
  DEMO_ANSWERS,
  JOB_STABILITY_KEYS,
  applicantLocation,
  attritionPrediction,
  flagsOf,
  riskSummary,
} from '../../lib/applicantReport'
import { useDashboard } from '../../context/DashboardContext'
import type { RiskTone } from '../../lib/applicantReport'

function RiskBadge({ tone, children }: { tone: RiskTone; children: string }) {
  return <span className={`rk ${tone}`}>{children}</span>
}

export function ApplicantReportPage() {
  const { id } = useParams()
  const { candidates } = useDashboard()
  const c = candidates.find((x) => x.id === decodeURIComponent(id || ''))

  if (!c) {
    return (
      <>
        <div className="rep-top">
          <h1 className="pgt">Applicants Page</h1>
        </div>
        <div className="card">
          <p className="mu">Applicant not found.</p>
        </div>
      </>
    )
  }

  const flags = flagsOf(c)
  const k = flags.length
  const { level, tone, action } = riskSummary(k)
  const attr = attritionPrediction(c)
  const A = DEMO_ANSWERS

  const profileRows: [string, ReactNode][] = [
    ['Name', c.n],
    ['Email', c.em],
    ['Phone', c.mob || c.ph || '—'],
    ['Trade or work', c.t],
    ['Experience level', c.exp || '—'],
    ['Experience confirmed', A['Total work experience']],
    ['Location', applicantLocation(c)],
    ['Employers in last 5 years', A['Employers in last 5 years']],
    ['Aadhaar', <VerificationStatus key="aad" value={c.aad} />],
    ['PAN', <VerificationStatus key="pan" value={c.pan} />],
  ]

  const compRows: [string, string][] = [
    ['Last monthly salary', A['Last monthly salary']],
    ['Expected salary abroad', A['Expected salary abroad']],
    ['Salary offered', A['Salary offered']],
    ['Salary gap', 'None'],
    ['People depending on income', A['People depending on income']],
    ['Geofencing', c.geo],
  ]

  const docRows: [string, string][] = [
    ['Aadhaar', c.aad],
    ['PAN', c.pan],
    ['Face check', c.face ? 'Verified' : 'Pending'],
  ]

  return (
    <>
      <div className="rep-top">
        <h1 className="pgt">Applicants Page</h1>
        <button type="button" className="dlb" onClick={() => window.print()}>
          <NavIcon
            paths='<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M12 11v6M9.5 14.5L12 17l2.5-2.5"/>'
            size={28}
          />
          <span>Download</span>
        </button>
      </div>

      <div className="rh">
        <div>
          <div className="rs">Applicant report | {c.id}</div>
          <h2 className="rn">{c.n}</h2>
          <div className="rl">
            {c.t} | Risk categories flagged: <b>{k} out of 6</b>{' '}
            <RiskBadge tone={tone}>{level}</RiskBadge>
          </div>
        </div>
        <div className="rb">
          <div className="bdg">
            {attr}%
            <small>attrition prediction</small>
          </div>
        </div>
      </div>

      <div className="rg">
        <div className="card">
          <h3 className="ch3">Applicant Profile</h3>
          {profileRows.map(([label, value]) => (
            <ReportRow key={label} label={label} value={value} />
          ))}
        </div>
        <div className="card">
          <h3 className="ch3">Job Stability Factors</h3>
          {JOB_STABILITY_KEYS.map((key) => (
            <ReportRow key={key} label={key} value={A[key] || '—'} />
          ))}
        </div>
        <div className="card">
          <h3 className="ch3">Compensation</h3>
          {compRows.map(([label, value]) => (
            <ReportRow key={label} label={label} value={value} />
          ))}
        </div>
        <div className="card s2">
          <div className="chh">
            <h3 className="ch3">Flagged Variables</h3>
            <span className="mu">{k} flagged</span>
          </div>
          <table className="ft">
            <thead>
              <tr>
                <th>Flagged risk categories</th>
              </tr>
            </thead>
            <tbody>
              {k ? (
                flags.map(([cat]) => (
                  <tr key={cat}>
                    <td>{cat}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="mu">No risk categories flagged.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="card">
          <h3 className="ch3">Decisioning Flow</h3>
          <ReportRow
            label="Recommended Action"
            value={<span className={`stx ${tone}`}>{action}</span>}
          />
          {docRows.map(([label, status]) => (
            <ReportRow
              key={label}
              label={`${label} (document)`}
              value={<VerificationStatus value={status} />}
            />
          ))}
        </div>
      </div>
    </>
  )
}