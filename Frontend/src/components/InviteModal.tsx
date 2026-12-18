import type { InviteResponse } from '../api/client'

export function InviteModal({
  data,
  onClose,
}: {
  data: InviteResponse
  onClose: () => void
}) {
  const text = `Hello ${data.applicant.name},

Your Overseas Workforce Intelligence screening invite is ready.

Email: ${data.applicant.email}
Temporary password: ${data.applicant.pass}
Screening link: ${data.screening_url}`

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#0006',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div className="card" style={{ maxWidth: 520, width: '100%' }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginTop: 0 }}>Screening invite</h3>
        <p>
          <strong>{data.applicant.name}</strong> — {data.applicant.email}
        </p>
        <div className="g2">
          <div>
            <div className="l">Temporary password</div>
            <code>{data.applicant.pass}</code>
          </div>
          <div>
            <div className="l">Applicant ID</div>
            <code>{data.applicant.id}</code>
          </div>
        </div>
        <div className="l" style={{ marginTop: 12 }}>
          Screening link
        </div>
        <a href={data.screening_url} target="_blank" rel="noreferrer">
          {data.screening_url}
        </a>
        <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="sb"
            onClick={() => navigator.clipboard.writeText(text)}
          >
            Copy message
          </button>
          <button type="button" className="pr" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}