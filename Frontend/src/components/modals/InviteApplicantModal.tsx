import { useId, useRef, useState } from 'react'
import {
  COUNTRIES,
  COUNTRY_CODES,
  EXP_LEVELS,
} from '../../data/constants'
import { useDashboard, type InviteDraft, type InviteReady } from '../../context/DashboardContext'
import { LocationFields } from '../forms/LocationFields'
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
        <div className="g2">
          <div>
            <label className="l" htmlFor="inv-name">
              Full name
            </label>
            <input
              id="inv-name"
              placeholder="Full name"
              value={draft.name}
              onChange={(e) => patch({ name: e.target.value })}
            />
          </div>
          <div>
            <label className="l">Mobile / WhatsApp</label>
            <div className="ph">
              <select value={draft.cc} onChange={(e) => patch({ cc: e.target.value })}>
                {COUNTRY_CODES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit number"
                value={draft.mob}
                onChange={(e) =>
                  patch({ mob: e.target.value.replace(/\D/g, '').slice(0, 10) })
                }
              />
            </div>
          </div>
          <div>
            <label className="l" htmlFor="inv-email">
              Email address
            </label>
            <input
              id="inv-email"
              type="email"
              placeholder="name@company.com"
              value={draft.em}
              onChange={(e) => patch({ em: e.target.value })}
            />
          </div>
          <div>
            <label className="l" htmlFor="inv-country">
              I am currently in
            </label>
            <select
              id="inv-country"
              value={draft.country}
              onChange={(e) => patch({ country: e.target.value })}
            >
              <option value="">Select country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <LocationFields
            value={{
              state: draft.state,
              dist: draft.dist,
              city: draft.city,
              cityOther: draft.cityOther,
            }}
            onChange={(loc) => patch(loc)}
          />
          <div>
            <label className="l" htmlFor="inv-trade">
              Trade or work
            </label>
            <select id="inv-trade" value={draft.t} onChange={(e) => patch({ t: e.target.value })}>
              <option value="">Select trade or work</option>
              {trades.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="l" htmlFor="inv-exp">
              Experience
            </label>
            <select id="inv-exp" value={draft.exp} onChange={(e) => patch({ exp: e.target.value })}>
              <option value="">Select experience</option>
              {EXP_LEVELS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="l" htmlFor="inv-addr">
              Current address
            </label>
            <input
              id="inv-addr"
              placeholder="House no., street, area"
              value={draft.addr}
              onChange={(e) => patch({ addr: e.target.value })}
            />
          </div>
          <div>
            <label className="l" htmlFor="inv-pin">
              Pincode
            </label>
            <input
              id="inv-pin"
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit pincode"
              value={draft.pin}
              onChange={(e) =>
                patch({ pin: e.target.value.replace(/\D/g, '').slice(0, 6) })
              }
            />
          </div>
        </div>
        <label className="ck">
          <input
            type="checkbox"
            checked={draft.geo}
            onChange={(e) => patch({ geo: e.target.checked })}
          />
          Require geofencing for this applicant
        </label>
        <label className="l" style={{ marginTop: 12 }}>
          CV
        </label>
        <div className="cvc">
          <input
            ref={fileRef}
            id={fileId}
            type="file"
            accept=".pdf,.doc,.docx"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0]
              patch({ cvFileName: f?.name })
            }}
          />
          <label htmlFor={fileId} className="up">
            <NavIcon paths='<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14"/>' size={18} />
            Upload CV
          </label>
          <button
            type="button"
            className="up"
            onClick={() =>
              patch({
                cvgen: `Generated_CV_${(draft.name || 'candidate').replace(/\s+/g, '_')}.pdf`,
              })
            }
          >
            <NavIcon
              paths='<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6"/>'
              size={18}
            />
            Generate CV
          </button>
          {draft.cvFileName ? (
            <span className="mu" style={{ flexBasis: '100%' }}>
              {draft.cvFileName}
            </span>
          ) : null}
          {draft.cvgen ? (
            <span className="mu" style={{ flexBasis: '100%' }}>
              <span className="tag">CV generated</span> {draft.cvgen}
            </span>
          ) : null}
        </div>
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
            <NavIcon paths={NAV_ICONS.inv} size={18} />
            Add applicant
          </button>
        </div>
      </div>
    </div>
  )
}