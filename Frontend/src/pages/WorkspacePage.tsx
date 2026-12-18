import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icons } from '../agent/icons'
import { applicantStat, statusClass } from '../agent/applicantStatus'
import {
  DeleteConfirmModal,
  EditApplicantModal,
  EditRoleModal,
} from '../components/agent/WorkspaceModals'
import { useApplicants } from '../hooks/useApplicants'
import { useTrades } from '../hooks/useTrades'
import { api, type Applicant } from '../api/client'
export function WorkspacePage() {
  const { tab } = useParams()
  const wt = tab === 'roles' ? 'roles' : 'applicants'
  const nav = useNavigate()
  const { list, loading, error, reload } = useApplicants()
  const { trades, reload: reloadTrades } = useTrades()
  const [flash, setFlash] = useState('')
  const [editRole, setEditRole] = useState<string | null>(null)
  const [editApp, setEditApp] = useState<Applicant | null>(null)
  const [del, setDel] = useState<
    | { kind: 'role'; name: string }
    | { kind: 'applicant'; row: Applicant }
    | null
  >(null)

  const roleRows = useMemo(
    () =>
      trades.map((t) => ({
        name: t,
        count: list.filter((a) => a.trade === t).length,
      })),
    [trades, list],
  )

  if (loading) return <p className="mu">Loading…</p>
  if (error) return <p className="er">{error}</p>

  return (
    <>
      {editRole ? (
        <EditRoleModal
          name={editRole}
          onClose={() => setEditRole(null)}
          onSaved={() => {
            reload()
            reloadTrades()
            setFlash('Role updated.')
          }}
        />
      ) : null}
      {editApp ? (
        <EditApplicantModal
          applicant={editApp}
          onClose={() => setEditApp(null)}
          onSaved={() => {
            reload()
            setFlash('Applicant updated.')
          }}
        />
      ) : null}
      {del?.kind === 'role' ? (
        <DeleteConfirmModal
          title="Delete role"
          message={`Remove "${del.name}"? Applicants keep their trade text until you edit them.`}
          onClose={() => setDel(null)}
          onConfirm={async () => {
            await api.deleteTrade(del.name)
            reloadTrades()
            setFlash('Role deleted.')
          }}
        />
      ) : null}
      {del?.kind === 'applicant' ? (
        <DeleteConfirmModal
          title="Delete applicant"
          message={`Permanently remove ${del.row.name} (${del.row.id})?`}
          onClose={() => setDel(null)}
          onConfirm={async () => {
            await api.deleteApplicant(del.row.id)
            reload()
            setFlash('Applicant deleted.')
          }}
        />
      ) : null}
      <h1 className="pgt">Agent Dashboard</h1>
      {flash ? <div className="note">{flash}</div> : null}
      <div className="wtabs">
        <button
          type="button"
          className={wt === 'roles' ? 'on' : ''}
          onClick={() => nav('/workspace/roles')}
        >
          Roles
        </button>
        <button
          type="button"
          className={wt === 'applicants' ? 'on' : ''}
          onClick={() => nav('/workspace/applicants')}
        >
          {Icons.users({ size: 18 })}
          Applicants
        </button>
      </div>
      <div className="card wcard">
        <div className="wch">
          <div>
            <h2>{wt === 'roles' ? 'Roles' : 'Applicants'}</h2>
            <p className="mu">
              {wt === 'roles'
                ? 'Manage role names (trade or work) that applicants can be invited for.'
                : 'Manage applicants, their trade or work and geofencing approval.'}
            </p>
          </div>
          {wt === 'roles' ? (
            <button type="button" className="addb" onClick={() => nav('/workspace/roles/add')}>
              {Icons.plus({ size: 16 })}
              Add role
            </button>
          ) : (
            <button type="button" className="addb" onClick={() => nav('/workspace/applicants/add')}>
              {Icons.plus({ size: 16 })}
              Add applicant
            </button>
          )}
        </div>
        <div className="sc wsc">
          {wt === 'roles' ? (
            <table className="gt">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Applicants</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roleRows.length ? (
                  roleRows.map((r) => (
                    <tr key={r.name}>
                      <td>{r.name}</td>
                      <td>{r.count}</td>
                      <td className="ac">
                        <button type="button" className="wbt" onClick={() => setEditRole(r.name)}>
                          Edit
                        </button>
                        <button type="button" className="wbt" onClick={() => setDel({ kind: 'role', name: r.name })}>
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
            <table className="gt">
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
                {list.map((x) => (
                  <tr key={x.id}>
                    <td>{x.id}</td>
                    <td>{x.name}</td>
                    <td>
                      {x.trade}
                      <div className="sub">{x.experience || '—'}</div>
                    </td>
                    <td style={{ overflowWrap: 'anywhere' }}>{x.email}</td>
                    <td>{x.geo}</td>
                    <td>
                      <span className={statusClass(applicantStat(x))}>{applicantStat(x)}</span>
                    </td>
                    <td className="ac">
                      <button type="button" className="wbt" onClick={() => setEditApp(x)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="wbt"
                        onClick={() => setDel({ kind: 'applicant', row: x })}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  )
}