import { useId, useRef, useState } from 'react'
import { useDashboard, type InviteDraft, type InviteReady } from '../../context/DashboardContext'
import { ApplicantFormFields } from '../forms/ApplicantFormFields'
import { NAV_ICONS, NavIcon } from '../dashboard/NavIcon'

const emptyDraft = (): InviteDraft => ({
  name: '',
  mob: '',
  em: '',
  cc: 'IN +91',
  country: '',
  state: '',
  dist: '',
  city: '',
  cityOther: '',
  t: '',
  exp: '',
  addr: '',
  pin: '',
  geo: false,
})

type InviteApplicantModalProps = {
  onClose: () => void
  onCreated: (ready: InviteReady) => void
}

export function InviteApplicantModal({ onClose, onCreated }: InviteApplicantModalProps) {
  const { trades, addApplicant } = useDashboard()
  const [draft, setDraft] = useState<InviteDraft>(emptyDraft)
  const fileId = useId()
  const fileRef = useRef<HTMLInputElement>(null)

  function patch(partial: Partial<InviteDraft>) {
    setDraft((d) => ({ ...d, ...partial, err: undefined }))
  }

  function submit() {
    const ready = addApplicant(draft)
    onCreated(ready)
  }

  return (
    <div className="ov" role="dialog" aria-modal="true" aria-labelledby="invite-title">
      <div className="card im">
        <h2 id="invite-title">Invite applicant</h2>
        <p className="mu im-sub">
          Add applicant details. They will receive screening credentials after you save.
        </p>
        <ApplicantFormFields
          idPrefix="inv"
          draft={draft}
          trades={trades}
          fileId={fileId}
          fileRef={fileRef}
          onChange={patch}
        />
        {draft.err ? (
          <div className="er" style={{ marginTop: 12 }}>
            {draft.err}
          </div>
        ) : null}
        <div className="acts">
          <button type="button" className="sb" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="pr" onClick={submit}>
            <NavIcon icon={NAV_ICONS.inv} size={18} />
            Add applicant
          </button>
        </div>
      </div>
    </div>
  )
}