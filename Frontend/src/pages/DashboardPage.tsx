import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList } from 'recharts'
import { EXP5, TRADES_DEFAULT } from '../agent/constants'
import { Icons } from '../agent/icons'
import { applicantStat, displayName, loadSentMap, markSent, statusClass } from '../agent/applicantStatus'
import { useHrAuth } from '../context/HrAuth'
import { useApplicants } from '../hooks/useApplicants'
import { api } from '../api/client'
import { InviteReadyModal } from '../components/agent/InviteReadyModal'

const COL = ['#24aa4d', '#3b82c4', '#e8912d', '#8b5cf6', '#d64545', '#14b8a6']

export function DashboardPage() {
  const { list, loading, error, reload } = useApplicants()
  const { user } = useHrAuth()
  const nav = useNavigate()
  const [inviteReady, setInviteReady] = useState<Awaited<ReturnType<typeof api.invite>> | null>(null)
  const [sent, setSent] = useState(loadSentMap)

  const stats = useMemo(() => {
    const rows = Array.isArray(list) ? list : []
    const n = rows.length
    const cnt = (s: ReturnType<typeof applicantStat>) =>
      rows.filter((a) => applicantStat(a) === s).length
    const att = rows
      .map((a, i) => ({ a, i }))
      .filter(({ a }) => applicantStat(a) !== 'Completed')
    const byExp = EXP5.map((name) => ({
      name,
      value: rows.filter((x) => x.experience === name).length,
    })).filter((d) => d.value > 0)
    const byTrade = TRADES_DEFAULT.map((name) => ({
      name,
      count: rows.filter((x) => x.trade === name).length,
    })).filter((d) => d.count > 0)
    return { n, cnt, att, byExp, byTrade }
  }, [list])

  async function resendLink(applicantId: string) {
    const inv = await api.invite(applicantId)
    markSent(applicantId)
    setSent(loadSentMap())
    setInviteReady(inv)
  }

  if (loading) return <p className="mu">Loading…</p>
  if (error) return <p className="er">{error}</p>

  const uname = displayName(user?.username || user?.email || '')

  return (
    <>
      {inviteReady ? (
        <InviteReadyModal data={inviteReady} onClose={() => setInviteReady(null)} />
      ) : null}
      <h1 className="pgt">Agent Dashboard</h1>
      <div className="bn">
        <div>
          <h2>Welcome back, {uname}</h2>
          <p>
            {stats.n} applicants screened so far, {stats.cnt('Completed')} reports ready to review.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button type="button" className="sb" onClick={() => nav('/screening/demo')}>
            Try applicant screening
          </button>
          <button type="button" className="sb" onClick={() => nav('/dashboard/roles/add')}>
            {Icons.plus({ size: 18 })}
            Add new role
          </button>
          <button type="button" className="wb" onClick={() => nav('/dashboard/invite')}>
            {Icons.invite({ size: 18 })}
            Invite applicant
          </button>
        </div>
      </div>

      <div className="kp">
        <div className="card">
          <span className="ic2">{Icons.users({ size: 26 })}</span>
          <div className="kt">
            <b>{stats.n}</b>
            <div>Total applicants</div>
          </div>
        </div>
        <div className="card">
          <span className="ic2">{Icons.chk({ size: 26 })}</span>
          <div className="kt">
            <b>{stats.cnt('Completed')}</b>
            <div>Completed</div>
          </div>
        </div>
        <div className="card">
          <span className="ic2 r">{Icons.alert({ size: 26 })}</span>
          <div className="kt">
            <b>{stats.cnt('Not completed')}</b>
            <div>Not completed</div>
          </div>
        </div>
        <div className="card">
          <span className="ic2 n">{Icons.clock({ size: 26 })}</span>
          <div className="kt">
            <b>{stats.cnt('Absent')}</b>
            <div>Absent</div>
          </div>
        </div>
      </div>

      <div className="row cr">
        <div className="card">
          <h3 className="ch3">Applicants by experience level</h3>
          <div className="rc">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.byExp}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  stroke="none"
                >
                  {stats.byExp.map((d) => (
                    <Cell key={d.name} fill={COL[EXP5.indexOf(d.name) % COL.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card">
          <h3 className="ch3">Applicants by trade or work</h3>
          <div className="rc">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.byTrade} margin={{ top: 22, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" interval={0} angle={-30} textAnchor="end" height={72} tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip cursor={{ fill: '#24aa4d18' }} />
                <Bar dataKey="count" name="Applicants" fill="#24aa4d" radius={[6, 6, 0, 0]} maxBarSize={34}>
                  <LabelList dataKey="count" position="top" fontSize={12} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="ch3">Needs attention</h3>
        {stats.att.length ? (
          <div className="atl">
            {stats.att.map(({ a }) => (
              <div className="at" key={a.id}>
                <span>
                  <b>{a.name}</b>
                  <br />
                  <span className={statusClass(applicantStat(a))}>{applicantStat(a)}</span>
                </span>
                <button
                  type="button"
                  className="ab w"
                  onClick={() => resendLink(a.id).then(() => reload())}
                >
                  {sent[a.id] ? Icons.sent({ size: 16 }) : Icons.send({ size: 16 })}
                  {sent[a.id] ? 'Link sent' : 'Resend link'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="mu" style={{ fontSize: 16, marginTop: 14 }}>
            Nothing pending.
          </p>
        )}
      </div>
    </>
  )
}