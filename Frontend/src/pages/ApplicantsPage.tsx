import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FOPT } from '../agent/constants'
import { Icons } from '../agent/icons'
import { applicantStat, loadSentMap, markSent, statusClass } from '../agent/applicantStatus'
import { FilterDropdown } from '../components/agent/FilterDropdown'
import { InviteReadyModal } from '../components/agent/InviteReadyModal'
import { Pagination } from '../components/agent/Pagination'
import { api } from '../api/client'
import { useApplicants } from '../hooks/useApplicants'

const PAGE_SIZE = 8

export function ApplicantsPage() {
  const { list, loading, error } = useApplicants()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [fg, setFg] = useState<string[]>([])
  const [fs, setFs] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [sent, setSent] = useState(loadSentMap)
  const [inviteReady, setInviteReady] = useState<Awaited<ReturnType<typeof api.invite>> | null>(null)

  const filtered = useMemo(() => {
    return list.filter((x) => {
      const st = applicantStat(x)
      if (fg.length && !fg.includes(x.geo)) return false
      if (fs.length && !fs.includes(st)) return false
      const hay = `${x.id} ${x.name} ${x.trade} ${x.experience} ${x.email}`.toLowerCase()
      return hay.includes(q.trim().toLowerCase())
    })
  }, [list, q, fg, fs])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageSafe = Math.min(page, totalPages)
  const rows = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE)

  async function openInvite(id: string) {
    const inv = await api.invite(id)
    markSent(id)
    setSent(loadSentMap())
    setInviteReady(inv)
  }

  if (loading) return <p className="mu">Loading…</p>
  if (error) return <p className="er">{error}</p>

  return (
    <>
      {inviteReady ? (
        <InviteReadyModal data={inviteReady} onClose={() => setInviteReady(null)} />
      ) : null}
      <h1 className="pgt">Applicants</h1>
      <div className="card">
        <div className="tb2">
          <input
            id="sq"
            placeholder="Search by name, ID or trade"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
          <FilterDropdown label="Status" options={FOPT.s} selected={fs} onChange={(v) => { setFs(v); setPage(1) }} />
          <FilterDropdown label="Geofencing" options={FOPT.g} selected={fg} onChange={(v) => { setFg(v); setPage(1) }} />
          <button type="button" className="inb" onClick={() => nav('/applicants/invite')}>
            {Icons.invite({ size: 20 })}
            Invite applicant
          </button>
        </div>
        <div className="sc">
          <table>
            <thead>
              <tr>
                <th>Applicant ID</th>
                <th>Trade or work</th>
                <th>Name</th>
                <th>Email</th>
                <th>Geofencing approval</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((x) => (
                  <tr key={x.id}>
                    <td>
                      <b>{x.id}</b>
                    </td>
                    <td>
                      {x.trade}
                      <div className="sub">{x.experience || '—'}</div>
                    </td>
                    <td>{x.name}</td>
                    <td style={{ overflowWrap: 'anywhere' }}>{x.email}</td>
                    <td>
                      <span>{x.geo}</span>
                    </td>
                    <td>
                      <span className={statusClass(applicantStat(x))}>{applicantStat(x)}</span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {x.progress >= 6 ? (
                        <button type="button" className="ab w" onClick={() => nav(`/applicants/${x.id}`)}>
                          {Icons.view({ size: 16 })}
                          View
                        </button>
                      ) : (
                        <button type="button" className="ab w" onClick={() => openInvite(x.id)}>
                          {sent[x.id] ? Icons.sent({ size: 16 }) : Icons.send({ size: 16 })}
                          {sent[x.id] ? 'Link sent' : 'Resend link'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="mu">
                    No applicants match.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={pageSafe} totalPages={totalPages} onPage={setPage} />
      </div>
    </>
  )
}