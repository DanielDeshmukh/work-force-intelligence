import type { RefObject } from 'react'
import {
  COUNTRIES,
  COUNTRY_CODES,
  EXP_LEVELS,
} from '../../data/constants'
import type { InviteDraft } from '../../context/DashboardContext'
import { NAV_ICONS, NavIcon } from '../dashboard/NavIcon'
import { LocationFields } from './LocationFields'

type ApplicantFormFieldsProps = {
  idPrefix: string
  draft: InviteDraft
  trades: string[]
  fileId: string
  fileRef: RefObject<HTMLInputElement | null>
  onChange: (partial: Partial<InviteDraft>) => void
}

export function ApplicantFormFields({
  idPrefix,
  draft,
  trades,
  fileId,
  fileRef,
  onChange,
}: ApplicantFormFieldsProps) {
  return (
    <>
      <div className="g2 im-form-grid">
        <div>
          <label className="l" htmlFor={`${idPrefix}-name`}>
            Full name
          </label>
          <input
            id={`${idPrefix}-name`}
            placeholder="Full name"
            value={draft.name}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </div>
        <div>
          <label className="l" htmlFor={`${idPrefix}-mob`}>
            Mobile / WhatsApp
          </label>
          <div className="ph">
            <select value={draft.cc} onChange={(e) => onChange({ cc: e.target.value })}>
              {COUNTRY_CODES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              id={`${idPrefix}-mob`}
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit number"
              value={draft.mob}
              onChange={(e) =>
                onChange({ mob: e.target.value.replace(/\D/g, '').slice(0, 10) })
              }
            />
          </div>
        </div>
        <div>
          <label className="l" htmlFor={`${idPrefix}-email`}>
            Email address
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            placeholder="name@company.com"
            value={draft.em}
            onChange={(e) => onChange({ em: e.target.value })}
          />
        </div>
        <div>
          <label className="l" htmlFor={`${idPrefix}-country`}>
            I am currently in
          </label>
          <select
            id={`${idPrefix}-country`}
            value={draft.country}
            onChange={(e) => onChange({ country: e.target.value })}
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
          idPrefix={idPrefix}
          value={{
            state: draft.state,
            dist: draft.dist,
            city: draft.city,
            cityOther: draft.cityOther,
          }}
          onChange={(loc) => onChange(loc)}
        />
        <div>
          <label className="l" htmlFor={`${idPrefix}-trade`}>
            Trade or work
          </label>
          <select
            id={`${idPrefix}-trade`}
            value={draft.t}
            onChange={(e) => onChange({ t: e.target.value })}
          >
            <option value="">Select trade or work</option>
            {trades.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="l" htmlFor={`${idPrefix}-exp`}>
            Experience
          </label>
          <select
            id={`${idPrefix}-exp`}
            value={draft.exp}
            onChange={(e) => onChange({ exp: e.target.value })}
          >
            <option value="">Select experience</option>
            {EXP_LEVELS.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </div>
        <div className="im-full">
          <label className="l" htmlFor={`${idPrefix}-addr`}>
            Current address
          </label>
          <input
            id={`${idPrefix}-addr`}
            placeholder="House no., street, area"
            value={draft.addr}
            onChange={(e) => onChange({ addr: e.target.value })}
          />
        </div>
        <div>
          <label className="l" htmlFor={`${idPrefix}-pin`}>
            Pincode
          </label>
          <input
            id={`${idPrefix}-pin`}
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit pincode"
            value={draft.pin}
            onChange={(e) =>
              onChange({ pin: e.target.value.replace(/\D/g, '').slice(0, 6) })
            }
          />
        </div>
      </div>
      <label className="ck">
        <input
          type="checkbox"
          checked={draft.geo}
          onChange={(e) => onChange({ geo: e.target.checked })}
        />
        Require geofencing for this applicant
      </label>
      <p className="l im-cv-label">CV</p>
      <div className="cvc">
        <input
          ref={fileRef}
          id={fileId}
          type="file"
          accept=".pdf,.doc,.docx"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            onChange({ cvFileName: f?.name, cvgen: undefined })
          }}
        />
        <label htmlFor={fileId} className="up">
          <NavIcon icon={NAV_ICONS.upload} size={18} />
          Upload CV
        </label>
        <button
          type="button"
          className="up"
          onClick={() =>
            onChange({
              cvgen: `Generated_CV_${(draft.name || 'candidate').replace(/\s+/g, '_')}.pdf`,
              cvFileName: undefined,
            })
          }
        >
          <NavIcon icon={NAV_ICONS.document} size={18} />
          Generate CV
        </button>
        {draft.cvFileName ? (
          <span className="mu im-cv-meta">
            {draft.cvFileName}
          </span>
        ) : null}
        {draft.cvgen ? (
          <span className="mu im-cv-meta">
            <span className="tag">CV generated</span> {draft.cvgen}
          </span>
        ) : null}
      </div>
    </>
  )
}