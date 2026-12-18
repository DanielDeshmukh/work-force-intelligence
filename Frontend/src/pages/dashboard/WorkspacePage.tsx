import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ApplicantsPagination } from '../../components/applicants/ApplicantsPagination'
import { ApplicantStatusText } from '../../components/dashboard/ApplicantStatus'
import { InviteModals } from '../../components/dashboard/InviteModals'
import { NAV_ICONS, NavIcon } from '../../components/dashboard/NavIcon'
import { EditApplicantModal } from '../../components/modals/EditApplicantModal'
import { EditRoleModal } from '../../components/modals/EditRoleModal'
import { WorkspaceDeleteModal } from '../../components/modals/WorkspaceDeleteModal'
import type { InviteReady } from '../../context/DashboardContext'
import { useDashboard } from '../../context/DashboardContext'
import { applicantStatus } from '../../lib/candidates'
import { iconTip } from '../../lib/iconTip'

const WS_APPLICANTS_PAGE_SIZE = 10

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
  const [applicantPage, setApplicantPage] = useState(1)

  const applicantTotalPages = Math.max(
    1,
    Math.ceil(candidates.length / WS_APPLICANTS_PAGE_SIZE),
  )
  const safeApplicantPage = Math.min(
    Math.max(1, applicantPage),
    applicantTotalPages,
  )
  const applicantPageRows = useMemo(
    () =>
      candidates.slice(
        (safeApplicantPage - 1) * WS_APPLICANTS_PAGE_SIZE,
        safeApplicantPage * WS_APPLICANTS_PAGE_SIZE,
      ),
    [candidates, safeApplicantPage],
  )

  function switchTab(toApplicants: boolean) {
    setFlash('')
    setApplicantPage(1)
    navigate(toApplicants ? '/workspace/applicants' : '/workspace/roles')
  }

  const pageShellClass = isApplicants ? 'workspace-applicants-page' : 'workspace-roles-page'

  return (
    <div className={pageShellClass}>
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
          <NavIcon icon={NAV_ICONS.roles} size={18} />
          Roles
        </button>
        <button
          type="button"
          className={isApplicants ? 'on' : undefined}
          onClick={() => switchTab(true)}
        >
          <NavIcon icon={NAV_ICONS.users} size={18} />
          Applicants
        </button>
      </div>

      <div className={`card wcard${isApplicants ? ' applicants-card' : ''}`}>
        <div className="wch">
          <div>
            <h2>{isApplicants ? 'Applicants' : 'Roles'}</h2>
            <p className="mu">
              {isApplicants
                ? 'Manage applicants and their trade or work.'
                : 'Manage role names (trade or work) that applicants can be invited for.'}
            </p>
          </div>
          {isApplicants ? (
            <button
              type="button"
              className="addb"
              onClick={() => navigate('/workspace/applicants/add')}
            >
              <NavIcon icon={NAV_ICONS.plus} size={16} />
              Add applicant
            </button>
          ) : (
            <button
              type="button"
              className="addb"
              onClick={() => navigate('/workspace/roles/add')}
            >
              <NavIcon icon={NAV_ICONS.plus} size={16} />
              Add role
            </button>
          )}
        </div>

        <div
          className={`sc dash-tbl-sc${isApplicants ? ' applicants-fit' : ''}`}
        >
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
                          {...iconTip('Edit role')}
                          onClick={() => setEditRoleIndex(i)}
                        >
                          <NavIcon icon={NAV_ICONS.edit} size={18} />
                        </button>
                        <button
                          type="button"
                          className="wbt"
                          {...iconTip('Delete role')}
                          onClick={() => setDeleteRoleIndex(i)}
                        >
                          <NavIcon icon={NAV_ICONS.delete} size={18} />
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
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applicantPageRows.length ? (
                  applicantPageRows.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td>{c.n}</td>
                      <td>
                        {c.t}
                        <div className="sub">{c.exp || '—'}</div>
                      </td>
                      <td style={{ overflowWrap: 'anywhere' }}>{c.em}</td>
                      <td>
                        <ApplicantStatusText status={applicantStatus(c)} />
                      </td>
                      <td className="ac">
                        <button
                          type="button"
                          className="wbt"
                          {...iconTip('Edit applicant')}
                          onClick={() => setEditApplicantId(c.id)}
                        >
                          <NavIcon icon={NAV_ICONS.edit} size={18} />
                        </button>
                        <button
                          type="button"
                          className="wbt"
                          {...iconTip('Delete applicant')}
                          onClick={() => setDeleteApplicantId(c.id)}
                        >
                          <NavIcon icon={NAV_ICONS.delete} size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="mu">
                      No applicants.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
        {isApplicants ? (
          <div className="applicants-pgr">
            <ApplicantsPagination
              page={safeApplicantPage}
              totalPages={applicantTotalPages}
              onPage={setApplicantPage}
            />
          </div>
        ) : null}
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
    </div>
  )
}