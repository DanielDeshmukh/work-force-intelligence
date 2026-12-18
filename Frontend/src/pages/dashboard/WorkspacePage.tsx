import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ApplicantStatusText } from '../../components/dashboard/ApplicantStatus'
import { InviteModals } from '../../components/dashboard/InviteModals'
import { NAV_ICONS, NavIcon } from '../../components/dashboard/NavIcon'
import { EditApplicantModal } from '../../components/modals/EditApplicantModal'
import { EditRoleModal } from '../../components/modals/EditRoleModal'
import { WorkspaceDeleteModal } from '../../components/modals/WorkspaceDeleteModal'
import type { InviteReady } from '../../context/DashboardContext'
import { useDashboard } from '../../context/DashboardContext'
import { applicantStatus } from '../../lib/candidates'

const ROLE_TAB_ICON =
  '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>'

export function WorkspacePage() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { trades, candidates, flash, setFlash } = useDashboard()
  const isApplicants = pathname.includes('/workspace/applicants')
  const basePath = isApplicants ? '/workspace/applicants' : '/workspace/roles'

  const [editRoleIndex, setEditRoleIndex] = useState<number | null>(null)
  const [editApplicantId, setEditApplicantId] = useState<string | null>(null)
  const [deleteRoleIndex, setDeleteRoleIndex] = useState<number | null>(null)
  const [deleteApplicantId, setDeleteApplicantId] = useState<string | null>(null)
  const [inviteReady, setInviteReady] = useState<InviteReady | null>(null)

  function switchTab(toApplicants: boolean) {
    setFlash('')
    navigate(toApplicants ? '/workspace/applicants' : '/workspace/roles')
  }

  return (
    <>
      <h1 className="pgt">Agent workspace</h1>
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
              fontSize: 18,
              lineHeight: 1,
            }}
            onClick={() => setFlash('')}
          >
            ×
          </button>
        </div>
      ) : null}

      <div className="wtabs">
        <button
          type="button"
          className={!isApplicants ? 'on' : undefined}
          onClick={() => switchTab(false)}
        >
          <NavIcon paths={ROLE_TAB_ICON} size={18} />
          Roles
        </button>
        <button
          type="button"
          className={isApplicants ? 'on' : undefined}
          onClick={() => switchTab(true)}
        >
          <NavIcon paths={NAV_ICONS.users} size={18} />
          Applicants
        </button>
      </div>

      <div className="card wcard">
        <div className="wch">
          <div>
            <h2>{isApplicants ? 'Applicants' : 'Roles'}</h2>
            <p className="mu">
              {isApplicants
                ? 'Manage applicants, their trade or work and geofencing approval.'
                : 'Manage role names (trade or work) that applicants can be invited for.'}
            </p>
          </div>
          {isApplicants ? (
            <button
              type="button"
              className="addb"
              onClick={() => navigate('/workspace/applicants/add')}
            >
              <NavIcon paths={NAV_ICONS.plus} size={16} />
              Add applicant
            </button>
          ) : (
            <button
              type="button"
              className="addb"
              onClick={() => navigate('/workspace/roles/add')}
            >
              <NavIcon paths={NAV_ICONS.plus} size={16} />
              Add role
            </button>
          )}
        </div>

        <div className="sc dash-tbl-sc">
          {!isApplicants ? (
            <table>
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Applicants</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {trades.length ? (
                  trades.map((t, i) => (
                    <tr key={t}>
                      <td>{t}</td>
                      <td>{candidates.filter((x) => x.t === t).length}</td>
                      <td className="ac">
                        <button
                          type="button"
                          className="wbt"
                          onClick={() => setEditRoleIndex(i)}
                        >
                          <NavIcon
                            paths='<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
                            size={15}
                          />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="wbt"
                          onClick={() => setDeleteRoleIndex(i)}
                        >
                          <NavIcon
                            paths='<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'
                            size={15}
                          />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="mu">
                      No roles added yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Applicant ID</th>
                  <th>Name</th>
                  <th>Trade or work</th>
                  <th>Email</th>
                  <th>Geofencing approval</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {candidates.length ? (
                  candidates.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.n}</td>
                      <td>
                        {c.t}
                        <div className="sub">{c.exp || '—'}</div>
                      </td>
                      <td style={{ overflowWrap: 'anywhere' }}>{c.em}</td>
                      <td>{c.geo}</td>
                      <td>
                        <ApplicantStatusText status={applicantStatus(c)} />
                      </td>
                      <td className="ac">
                        <button
                          type="button"
                          className="wbt"
                          onClick={() => setEditApplicantId(c.id)}
                        >
                          <NavIcon
                            paths='<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'
                            size={15}
                          />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="wbt"
                          onClick={() => setDeleteApplicantId(c.id)}
                        >
                          <NavIcon
                            paths='<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>'
                            size={15}
                          />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="mu">
                      No applicants.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <InviteModals
        basePath={basePath}
        inviteReady={inviteReady}
        setInviteReady={setInviteReady}
      />
      {editRoleIndex !== null ? (
        <EditRoleModal
          tradeIndex={editRoleIndex}
          onClose={() => setEditRoleIndex(null)}
        />
      ) : null}
      {editApplicantId ? (
        <EditApplicantModal
          applicantId={editApplicantId}
          onClose={() => setEditApplicantId(null)}
        />
      ) : null}
      {deleteRoleIndex !== null ? (
        <WorkspaceDeleteModal
          kind="role"
          roleIndex={deleteRoleIndex}
          onClose={() => setDeleteRoleIndex(null)}
        />
      ) : null}
      {deleteApplicantId ? (
        <WorkspaceDeleteModal
          kind="applicant"
          applicantId={deleteApplicantId}
          onClose={() => setDeleteApplicantId(null)}
        />
      ) : null}
    </>
  )
}