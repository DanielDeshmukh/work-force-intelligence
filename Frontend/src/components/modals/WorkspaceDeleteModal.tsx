import { useDashboard } from '../../context/DashboardContext'

type WorkspaceDeleteModalProps =
  | { kind: 'role'; roleIndex: number; onClose: () => void }
  | { kind: 'applicant'; applicantId: string; onClose: () => void }

export function WorkspaceDeleteModal(props: WorkspaceDeleteModalProps) {
  const { trades, candidates, deleteTrade, deleteApplicant } = useDashboard()

  if (props.kind === 'role') {
    const { roleIndex: index, onClose } = props

    const name = trades[index]
    if (!name) return null
    const count = candidates.filter((x) => x.t === name).length
    return (
      <div className="ov" role="dialog" aria-modal="true">
        <div className="card im">
          <h2>Delete role</h2>
          <p>
            Delete <b>{name}</b>?
            {count
              ? ` ${count} applicant${count > 1 ? 's' : ''} currently use this role; their trade or work will stay as it is.`
              : ''}
          </p>
          <div className="acts">
            <button type="button" className="sb" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="pr"
              style={{ background: '#d64545' }}
              onClick={() => {
                deleteTrade(index)
                onClose()
              }}
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    )
  }

  const { applicantId, onClose } = props
  const c = candidates.find((x) => x.id === applicantId)
  if (!c) return null
  return (
    <div className="ov" role="dialog" aria-modal="true">
      <div className="card im">
        <h2>Delete applicant</h2>
        <p>
          Delete <b>{c.n}</b> ({c.id})? This removes the applicant from the dashboard.
        </p>
        <div className="acts">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="pr"
            style={{ background: '#d64545' }}
            onClick={() => {
              deleteApplicant(applicantId)
              onClose()
            }}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}