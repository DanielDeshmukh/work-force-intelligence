import { useState } from 'react'
import type { InviteReady } from '../../context/DashboardContext'
import { iconTip } from '../../lib/iconTip'
import { NAV_ICONS, NavIcon } from '../dashboard/NavIcon'

type InviteReadyModalProps = {
  ready: InviteReady
  onClose: () => void
}

function inviteText(ready: InviteReady): string {
  return `Hello ${ready.name},

Your Overseas Workforce Intelligence screening invite is ready.

Email: ${ready.em || '-'}
Temporary password: ${ready.pass}
Screening link: ${ready.url}`
}

export function InviteReadyModal({ ready, onClose }: InviteReadyModalProps) {
  const [copied, setCopied] = useState(false)
  const [sendErr, setSendErr] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(inviteText(ready))
      setCopied(true)
      setSendErr(false)
    } catch {
      /* ignore */
    }
  }

  function sendEmail() {
    if (!ready.em) {
      setSendErr(true)
      setCopied(false)
      return
    }
    setSendErr(false)
    const subject = encodeURIComponent('Your screening invite - Overseas Workforce Intelligence')
    const body = encodeURIComponent(inviteText(ready))
    window.location.href = `mailto:${encodeURIComponent(ready.em)}?subject=${subject}&body=${body}`
  }

  return (
    <div className="ov" role="dialog" aria-modal="true">
      <div className="card iv">
        <div className="ivh">
          <h2>Applicant screening invite</h2>
          <button type="button" className="x" {...iconTip('Close')} onClick={onClose}>
            <NavIcon icon={NAV_ICONS.close} size={18} />
          </button>
        </div>
        <div className="ivk">INVITE READY</div>
        <p className="ivp">
          Share these sign-in details with <b>{ready.name}</b>.
        </p>
        <div className="ivb">
          <div className="ivr">
            <small>Email</small>
            <div>{ready.em || '—'}</div>
          </div>
          <div className="ivr">
            <small>Temporary password</small>
            <code>{ready.pass}</code>
          </div>
          <div className="ivr">
            <small>Screening link</small>
            <a href={ready.url} target="_blank" rel="noopener noreferrer">
              {ready.url}
              <NavIcon icon={NAV_ICONS.openInNew} size={15} />
            </a>
          </div>
        </div>
        {sendErr ? (
          <div className="er" style={{ marginTop: 10 }}>
            Add a work email for this applicant to send the invite by email.
          </div>
        ) : null}
        <div className="ivx">
          <button type="button" className="ivc" onClick={copy}>
            <NavIcon icon={copied ? NAV_ICONS.sent : NAV_ICONS.copy} size={17} />
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" className="ivs" onClick={sendEmail}>
            <NavIcon icon={NAV_ICONS.email} size={17} />
            Send email
          </button>
        </div>
      </div>
    </div>
  )
}