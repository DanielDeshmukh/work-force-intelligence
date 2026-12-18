import { useId, useRef, useState } from 'react'
import { useDashboard, type InviteDraft } from '../../context/DashboardContext'
import { candidateToInviteDraft } from '../../lib/applicantDraft'
import { ApplicantFormFields } from '../forms/ApplicantFormFields'

type EditApplicantModalProps = {
  applicantId: string
  onClose: () => void
}

export function EditApplicantModal({ applicantId, onClose }: EditApplicantModalProps) {
  const { candidates, trades, updateApplicant } = useDashboard()
  const c = candidates.find((x) => x.id === applicantId)
  const [draft, setDraft] = useState<InviteDraft | null>(() =>
    c ? candidateToInviteDraft(c) : null,
  )
  const fileId = useId()
  const fileRef = useRef<HTMLInputElement>(null)

  if (!c || !draft) return null

  function patch(partial: Partial<InviteDraft>) {
    setDraft((d) => (d ? { ...d, ...partial, err: undefined } : d))
  }

  function submit() {
    if (!draft) return
    const name = draft.name.trim()
    const trade = draft.t.trim()
    if (!name || !trade) {
      setDraft({ ...draft, err: 'Enter the applicant name and trade or work.' })
      return
    }
    updateApplicant(applicantId, { ...draft, name, t: trade })
    onClose()
  }

  return (
    <div className="ov" role="dialog" aria-modal="true" aria-labelledby="edit-applicant-title">
      <div className="card im">
        <h2 id="edit-applicant-title">Edit applicant</h2>
        <p className="mu im-sub">
          Update contact, location, trade, and screening preferences for{' '}
          <b>{c.id}</b>.
        </p>
        <ApplicantFormFields
          idPrefix="edit"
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
            Save changes
          </button>
        </div>
      </div>
    </div>
  )
}