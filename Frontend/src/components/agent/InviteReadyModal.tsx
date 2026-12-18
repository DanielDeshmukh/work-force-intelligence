import type { InviteResponse } from '../../api/client'
import { Icons } from '../../agent/icons'
import { useState } from 'react'

function inviteText(data: InviteResponse) {
  return `Hello ${data.applicant.name},

Your Overseas Workforce Intelligence screening invite is ready.

Email: ${data.applicant.email}
Temporary password: ${data.applicant.pass}
Screening link: ${data.screening_url}`
}

export function InviteReadyModal({
  data,
  onClose,
}: {
  data: InviteResponse
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const [emailErr, setEmailErr] = useState(false)

  function copy() {
    navigator.clipboard.writeText(inviteText(data)).catch(() => null)
    setCopied(true)
  }

  function sendEmail() {
    if (!data.applicant.email || data.applicant.email === '—') {
      setEmailErr(true)
      return
    }
    setEmailErr(false)
    const subject = encodeURIComponent('Your screening invite - Overseas Workforce Intelligence')
    const body = encodeURIComponent(inviteText(data))
    window.location.href = `mailto:${encodeURIComponent(data.applicant.email)}?subject=${subject}&body=${body}`
  }

  return (
    <div className="ov" onClick={onClose} role="presentation">
      <div className="card iv" onClick={(e) => e.stopPropagation()}>
        <div className="ivh">
          <h2>Applicant screening invite</h2>
          <button type="button" className="x" aria-label="Close" onClick={onClose}>
            {Icons.close({ size: 18 })}
          </button>
        </div>
        <div className="ivk">Invite ready</div>
        <p className="ivp">
          Share these sign-in details with <b>{data.applicant.name}</b>.
        </p>
        <div className="ivb">
          <div className="ivr">
            <small>Email</small>
            <div>{data.applicant.email || '—'}</div>
          </div>
          <div className="ivr">
            <small>Temporary password</small>
            <code>{data.applicant.pass}</code>
          </div>
          <div className="ivr">
            <small>Screening link</small>
            <a href={data.screening_url} target="_blank" rel="noreferrer">
              {data.screening_url}
            </a>
          </div>
        </div>
        {emailErr ? (
          <div className="er" style={{ marginTop: 10 }}>
            Add a work email for this applicant to send the invite by email.
          </div>
        ) : null}
        <div className="ivx">
          <button type="button" className="ivc" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" className="ivs" onClick={sendEmail}>
            Send email
          </button>
        </div>
      </div>
    </div>
  )
}