import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApplicantStatusText } from '../../components/dashboard/ApplicantStatus'
import {
  EnrollmentInsightCard,
  ExperiencePieCard,
  TradeBarCard,
} from '../../components/dashboard/DashboardCharts'
import { InviteModals } from '../../components/dashboard/InviteModals'
import { NAV_ICONS, NavIcon } from '../../components/dashboard/NavIcon'
import type { InviteReady } from '../../context/DashboardContext'
import { useDashboard } from '../../context/DashboardContext'
import { applicantStatus, displayNameFromEmail } from '../../lib/candidates'
import { getHrEmail } from '../../lib/hrSession'

export function DashboardHomePage() {
  const navigate = useNavigate()
  const { candidates, trades, flash, setFlash, prepareApplicantInvite } =
    useDashboard()
  const [sent, setSent] = useState<Record<string, true>>({})
  const [inviteReady, setInviteReady] = useState<InviteReady | null>(null)
  const displayName = displayNameFromEmail(getHrEmail())

  function openRole() {
    navigate('/dashboard/roles/add')
  }

  function openInvite() {
    navigate('/dashboard/invite')
  }

  const stats = useMemo(() => {
    const n = candidates.length
    const cnt = (status: ReturnType<typeof applicantStatus>) =>
      candidates.filter((x) => applicantStatus(x) === status).length
    return {
      total: n,
      completed: cnt('Completed'),
      notCompleted: cnt('Not completed'),
      absent: cnt('Absent'),
    }
  }, [candidates])

  const needsAttention = useMemo(
    () =>
      candidates
        .map((c) => ({ c }))
        .filter(({ c }) => applicantStatus(c) !== 'Completed'),
    [candidates],
  )

  function resendAttention(id: string) {
    const ready = prepareApplicantInvite(id)
    if (ready) {
      setSent((prev) => ({ ...prev, [id]: true }))
      setInviteReady(ready)
    }
  }

  return (
    <>
      {flash ? (
        <div className="note">
          {flash}
          <button
            type="button"
            aria-label="Dismiss"
            style={{
              float: 'right',
              background: 'none',
              border: 0,
              color: 'inherit',
              cursor: 'pointer',
            }}
            onClick={() => setFlash('')}
          >
            ×
          </button>
        </div>
      ) : null}
      <div className="bn">
        <div>
          <h2>Welcome back, {displayName}</h2>
          <p>
            {stats.total} applicants screened so far, {stats.completed} reports ready to review.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="sb" onClick={openRole}>
            <NavIcon icon={NAV_ICONS.plus} size={18} />
            Add new role
          </button>
          <button type="button" className="wb" onClick={openInvite}>
            <NavIcon icon={NAV_ICONS.inv} size={18} />
            Invite applicant
          </button>
        </div>
      </div>
      <div className="kp">
        <div className="card">
          <span className="ic2">
            <NavIcon icon={NAV_ICONS.users} size={26} />
          </span>
          <div className="kt">
            <b>{stats.total}</b>
            <div>Total applicants</div>
          </div>
        </div>
        <div className="card">
          <span className="ic2">
            <NavIcon icon={NAV_ICONS.chk} size={26} />
          </span>
          <div className="kt">
            <b>{stats.completed}</b>
            <div>Completed</div>
          </div>
        </div>
        <div className="card">
          <span className="ic2 r">
            <NavIcon icon={NAV_ICONS.al} size={26} />
          </span>
          <div className="kt">
            <b>{stats.notCompleted}</b>
            <div>Not completed</div>
          </div>
        </div>
        <div className="card">
          <span className="ic2 n">
            <NavIcon icon={NAV_ICONS.clk} size={26} />
          </span>
          <div className="kt">
            <b>{stats.absent}</b>
            <div>Absent</div>
          </div>
        </div>
      </div>
      <div className="row cr row-charts-primary">
        <div className="card">
          <ExperiencePieCard candidates={candidates} />
        </div>
        <div className="card">
          <EnrollmentInsightCard candidates={candidates} />
        </div>
      </div>
      <div className="row cr row-charts-secondary">
        <div className="card">
          <TradeBarCard candidates={candidates} trades={trades} />
        </div>
        <div className="card card-attn">
          <h3 className="ch3">Needs attention</h3>
          {needsAttention.length ? (
            <div className="atl">
              {needsAttention.map(({ c }) => {
                const linked = sent[c.id]
                return (
                  <div className="at" key={c.id}>
                    <span>
                      <b>{c.n}</b>
                      <br />
                      <ApplicantStatusText status={applicantStatus(c)} />
                    </span>
                    <button
                      type="button"
                      className="ab w"
                      onClick={() => resendAttention(c.id)}
                    >
                      <NavIcon icon={linked ? NAV_ICONS.sent : NAV_ICONS.send} size={16} />
                      {linked ? 'Link sent' : 'Resend link'}
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="mu" style={{ fontSize: 16, marginTop: 14 }}>
              Nothing pending.
            </p>
          )}
        </div>
      </div>

      <InviteModals
        basePath="/dashboard"
        inviteReady={inviteReady}
        setInviteReady={setInviteReady}
      />
    </>
  )
}