import { useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { CCS, COUNTRIES, EXP5 } from '../agent/constants'
import { Icons } from '../agent/icons'
import { InviteReadyModal } from '../components/agent/InviteReadyModal'
import { useTrades } from '../hooks/useTrades'
import { api, type InviteResponse } from '../api/client'
export function InviteApplicantPage() {
  const nav = useNavigate()
  const { trades } = useTrades()
  const [name, setName] = useState('New Applicant')
  const [email, setEmail] = useState('demo@example.com')
  const [trade, setTrade] = useState('Electrician')
  const [experience, setExperience] = useState('')
  const [phone, setPhone] = useState('')
  const [cc, setCc] = useState(CCS[0])
  const [country, setCountry] = useState('India')
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [addr, setAddr] = useState('')
  const [pin, setPin] = useState('')
  const [geo, setGeo] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [invite, setInvite] = useState<InviteResponse | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      const created = await api.createApplicant({
        name: name.trim() || 'New Applicant',
        email,
        trade: trade || 'Other',
        experience,
        phone,
        geo: geo ? 'Required' : 'Not required',
        city,
        state,
      })
      const inv = await api.invite(created.id)
      setInvite(inv)
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : 'Failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {invite ? (
        <InviteReadyModal
          data={invite}
          onClose={() => nav(`/applicants/${invite.applicant.id}`)}
        />
      ) : null}
      <div className="ov" onClick={() => nav(-1)} role="presentation">
        <StopProp className="card im">
          <h2>Invite applicant</h2>
          <form onSubmit={onSubmit}>
            <div className="g2">
              <div>
                <label className="l">Full name</label>
                <input placeholder="Full name" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="l">Mobile / WhatsApp</label>
                <div className="ph">
                  <select value={cc} onChange={(e) => setCc(e.target.value)}>
                    {CCS.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  />
                </div>
              </div>
              <div>
                <label className="l">Email address</label>
                <input type="email" placeholder="name@company.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="l">I am currently in</label>
                <select value={country} onChange={(e) => setCountry(e.target.value)}>
                  <option value="">Select country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="l">State</label>
                <input value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div>
                <label className="l">City</label>
                <input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div>
                <label className="l">Trade or work</label>
                <select required value={trade} onChange={(e) => setTrade(e.target.value)}>
                  <option value="">Select trade or work</option>
                  {trades.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="l">Experience</label>
                <select value={experience} onChange={(e) => setExperience(e.target.value)}>
                  <option value="">Select experience</option>
                  {EXP5.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="l">Current address</label>
                <input placeholder="House no., street, area" value={addr} onChange={(e) => setAddr(e.target.value)} />
              </div>
              <div>
                <label className="l">Pincode</label>
                <input
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="6-digit pincode"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>
            </div>
            <label className="ck">
              <input type="checkbox" checked={geo} onChange={(e) => setGeo(e.target.checked)} />
              <span>Require geofencing for this applicant</span>
            </label>
            {err ? <div className="er" style={{ marginTop: 12 }}>{err}</div> : null}
            <div className="acts">
              <button type="button" className="sb" onClick={() => nav(-1)}>
                Cancel
              </button>
              <button type="submit" className="pr" disabled={busy}>
                {Icons.invite({ size: 18 })}
                {busy ? 'Adding…' : 'Add applicant'}
              </button>
            </div>
          </form>
        </StopProp>
      </div>
    </>
  )
}

function StopProp({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={className} onClick={(e: MouseEvent) => e.stopPropagation()}>
      {children}
    </div>
  )
}