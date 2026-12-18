import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApplicantsPagination } from '../../components/applicants/ApplicantsPagination'
import { FilterDropdown } from '../../components/applicants/FilterDropdown'
import { ApplicantStatusText } from '../../components/dashboard/ApplicantStatus'
import { InviteModals } from '../../components/dashboard/InviteModals'
import { NAV_ICONS, NavIcon } from '../../components/dashboard/NavIcon'
import type { InviteReady } from '../../context/DashboardContext'
import { useDashboard } from '../../context/DashboardContext'
import { applicantStatus } from '../../lib/candidates'
import { iconTip } from '../../lib/iconTip'
import type { Candidate } from '../../types/candidate'

const PAGE_SIZE = 10

const GEO_FILTER_OPTS = ['Required', 'Not required'] as const
const STATUS_FILTER_OPTS = ['Completed', 'Not completed', 'Absent'] as const

type OpenFilter = 's' | 'g' | null

export function ApplicantsPage() {
  const navigate = useNavigate()
  const { candidates, prepareApplicantInvite } = useDashboard()
  const [query, setQuery] = useState('')
  const [geoFilter, setGeoFilter] = useState<string[]>([])
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [openFilter, setOpenFilter] = useState<OpenFilter>(null)
  const [page, setPage] = useState(1)
  const [sent, setSent] = useState<Record<string, true>>({})
  const [inviteReady, setInviteReady] = useState<InviteReady | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return candidates
      .map((c, index) => ({ c, index }))
      .filter(({ c }) => {
        if (geoFilter.length && !geoFilter.includes(c.geo)) return false
        if (statusFilter.length && !statusFilter.includes(applicantStatus(c))) return false
        if (!q) return true
        const hay = `${c.id} ${c.n} ${c.t} ${c.exp || ''} ${c.em}`.toLowerCase()
        return hay.includes(q)
      })
  }, [candidates, query, geoFilter, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function onSearch(v: string) {
    setQuery(v)
    setPage(1)
  }

  function resendLink(c: Candidate) {
    const ready = prepareApplicantInvite(c.id)
    if (ready) {
      setSent((s) => ({ ...s, [c.id]: true }))
      setInviteReady(ready)
    }
  }

  function openInviteForm() {
    setInviteReady(null)
    navigate('/applicants/invite')
  }

  return (
    <div className="applicants-page">
      <div className="card applicants-card applicants-card--notop">
        <div className="tb2">
          <input
            placeholder="Search by name, ID or trade"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
          />
          <FilterDropdown
            label="Status"
            options={[...STATUS_FILTER_OPTS]}
            selected={statusFilter}
            onChange={(v) => {
              setStatusFilter(v)
              setPage(1)
            }}
            open={openFilter === 's'}
            onOpenChange={(o) => setOpenFilter(o ? 's' : null)}
          />
          <FilterDropdown
            label="Geofencing"
            options={[...GEO_FILTER_OPTS]}
            selected={geoFilter}
            onChange={(v) => {
              setGeoFilter(v)
              setPage(1)
            }}
            open={openFilter === 'g'}
            onOpenChange={(o) => setOpenFilter(o ? 'g' : null)}
          />
          <button type="button" className="inb" onClick={openInviteForm}>
            <NavIcon icon={NAV_ICONS.inv} size={20} />
            Invite applicant
          </button>
        </div>
        <div className="sc dash-tbl-sc applicants-fit">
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
              {pageRows.length ? (
                pageRows.map(({ c }) => (
                  <tr key={c.id}>
                    <td>
                      <b>{c.id}</b>
                    </td>
                    <td>
                      {c.t}
                      <div className="sub">{c.exp || '—'}</div>
                    </td>
                    <td>{c.n}</td>
                    <td style={{ overflowWrap: 'anywhere' }}>{c.em}</td>
                    <td>{c.geo}</td>
                    <td>
                      <ApplicantStatusText status={applicantStatus(c)} />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {c.g === 6 ? (
                        <button
                          type="button"
                          className="ab w ab-view"
                          {...iconTip('View report')}
                          onClick={() => navigate(`/applicants/${encodeURIComponent(c.id)}`)}
                        >
                          <NavIcon icon={NAV_ICONS.view} size={16} />
                          View
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="ab w"
                          {...iconTip(sent[c.id] ? 'Link sent' : 'Resend link')}
                          onClick={() => resendLink(c)}
                        >
                          <NavIcon
                            icon={sent[c.id] ? NAV_ICONS.sent : NAV_ICONS.send}
                            size={16}
                          />
                          {sent[c.id] ? 'Link sent' : 'Resend link'}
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
        <div className="applicants-pgr">
          <ApplicantsPagination
            page={safePage}
            totalPages={totalPages}
            onPage={setPage}
          />
        </div>
      </div>

      <InviteModals
        basePath="/applicants"
        inviteReady={inviteReady}
        setInviteReady={setInviteReady}
      />
    </div>
  )
}