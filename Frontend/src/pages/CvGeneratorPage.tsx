import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { COUNTRIES, EXP5 } from '../agent/constants'
import { AuthTopBar } from '../components/agent/AuthChrome'

type Emp = { c?: string; r?: string; f?: string; t?: string }
type CvData = {
  name: string
  mob: string
  email: string
  country: string
  state: string
  city: string
  addr: string
  pin: string
  trade: string
  exp: string
  edu: string
  cert: string
  skills: string
  pass: string
  emp: Emp[]
  langs: Record<string, boolean>
  prev: boolean
}

function emptyCv(): CvData {
  return {
    name: '',
    mob: '',
    email: '',
    country: 'India',
    state: '',
    city: '',
    addr: '',
    pin: '',
    trade: '',
    exp: '',
    edu: '10th pass',
    cert: '',
    skills: '',
    pass: 'Yes',
    emp: [{}, {}, {}],
    langs: { Hindi: true },
    prev: false,
  }
}

function addrLine(g: CvData) {
  return [g.addr, g.city, g.state, g.pin].filter(Boolean).join(', ')
}

function CvPaper({ g }: { g: CvData }) {
  const es = g.emp.filter((e) => e.c || e.r)
  const ls = Object.keys(g.langs).filter((k) => g.langs[k])
  return (
    <div className="paper">
      <h2>{g.name}</h2>
      <div>
        {g.trade} · {g.mob} {g.email ? `· ${g.email}` : ''}
        <br />
        {addrLine(g)}
      </div>
      <h4>Summary</h4>
      <div>
        {g.trade} with {(g.exp || 'some').toLowerCase()} of experience
        {g.pass === 'No' ? '' : ', ready for overseas deployment'}.
      </div>
      {g.skills ? (
        <>
          <h4>Skills</h4>
          <div>{g.skills}</div>
        </>
      ) : null}
      <h4>Work experience</h4>
      {es.length ? (
        es.map((e, i) => (
          <div key={i}>
            <b>{e.r || 'Worker'}</b>, {e.c || ''} ({e.f || ''}–{e.t || ''})
          </div>
        ))
      ) : (
        <div>Fresher</div>
      )}
      <h4>Education and training</h4>
      <div>
        {g.edu}
        {g.cert ? `, ${g.cert}` : ''}
      </div>
      <h4>Languages</h4>
      <div>{ls.join(', ') || '—'}</div>
      <h4>Passport</h4>
      <div>{g.pass || 'Yes'}</div>
    </div>
  )
}

export function CvGeneratorPage({ onClose }: { onClose?: () => void }) {
  const nav = useNavigate()
  const [g, setG] = useState<CvData>(emptyCv)
  const [err, setErr] = useState('')

  function close() {
    if (onClose) onClose()
    else nav(-1)
  }

  function generate() {
    if (!g.name.trim() || !g.trade.trim()) {
      setErr('Full name and trade are required.')
      return
    }
    setErr('')
    setG((x) => ({ ...x, prev: true }))
  }

  const langList = ['Hindi', 'English', 'Arabic', 'Other']

  return (
    <>
      <AuthTopBar />
      <main>
        {g.prev ? (
          <div className="card">
            <h2>CV preview</h2>
            <CvPaper g={g} />
            <div className="bar" style={{ flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="sb" onClick={() => setG((x) => ({ ...x, prev: false }))}>
                Edit
              </button>
              <button type="button" className="pr" onClick={close}>
                Save CV
              </button>
            </div>
          </div>
        ) : (
          <div className="card">
            <h2>Generate CV</h2>
            <p className="mu">Fill in the details to create a CV for a worker who does not have one.</p>
            <div className="g2">
              <Field label="Full name *" value={g.name} onChange={(v) => setG({ ...g, name: v })} ph="As on passport" />
              <Field label="Mobile number" value={g.mob} onChange={(v) => setG({ ...g, mob: v })} ph="10 digits" />
              <Field label="Email address" value={g.email} onChange={(v) => setG({ ...g, email: v })} ph="name@example.com" />
              <div>
                <label className="l">I am currently in</label>
                <select value={g.country} onChange={(e) => setG({ ...g, country: e.target.value })}>
                  <option value="">Select country</option>
                  {COUNTRIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <Field label="State" value={g.state} onChange={(v) => setG({ ...g, state: v })} />
              <Field label="City" value={g.city} onChange={(v) => setG({ ...g, city: v })} />
              <Field label="Trade or work *" value={g.trade} onChange={(v) => setG({ ...g, trade: v })} ph="e.g. Welder" />
              <div>
                <label className="l">Total experience</label>
                <select value={g.exp} onChange={(e) => setG({ ...g, exp: e.target.value })}>
                  <option value="">Select</option>
                  {EXP5.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="l">Education</label>
                <select value={g.edu} onChange={(e) => setG({ ...g, edu: e.target.value })}>
                  {['Below 10th', '10th pass', '12th pass', 'ITI', 'Diploma', 'Graduate'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="l">Current address</label>
                <input
                  placeholder="House no., street, area"
                  value={g.addr}
                  onChange={(e) => setG({ ...g, addr: e.target.value })}
                />
              </div>
              <Field label="Pincode" value={g.pin} onChange={(v) => setG({ ...g, pin: v.replace(/\D/g, '').slice(0, 6) })} />
              <Field label="Trade certificate or training" value={g.cert} onChange={(v) => setG({ ...g, cert: v })} />
              <Field label="Key skills (comma separated)" value={g.skills} onChange={(v) => setG({ ...g, skills: v })} />
            </div>
            <h3>Previous employers</h3>
            {[0, 1, 2].map((i) => (
              <div key={i} className="g2" style={{ borderTop: '1px solid var(--bd)', paddingTop: 12 }}>
                <Field
                  label={`Employer ${i + 1}`}
                  value={g.emp[i]?.c || ''}
                  onChange={(v) => {
                    const emp = [...g.emp]
                    emp[i] = { ...emp[i], c: v }
                    setG({ ...g, emp })
                  }}
                  ph="Company name"
                />
                <Field
                  label="Role"
                  value={g.emp[i]?.r || ''}
                  onChange={(v) => {
                    const emp = [...g.emp]
                    emp[i] = { ...emp[i], r: v }
                    setG({ ...g, emp })
                  }}
                />
                <Field
                  label="From (year)"
                  value={g.emp[i]?.f || ''}
                  onChange={(v) => {
                    const emp = [...g.emp]
                    emp[i] = { ...emp[i], f: v }
                    setG({ ...g, emp })
                  }}
                />
                <Field
                  label="To (year or Present)"
                  value={g.emp[i]?.t || ''}
                  onChange={(v) => {
                    const emp = [...g.emp]
                    emp[i] = { ...emp[i], t: v }
                    setG({ ...g, emp })
                  }}
                />
              </div>
            ))}
            <h3>Languages</h3>
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              {langList.map((l) => (
                <label key={l}>
                  <input
                    type="checkbox"
                    checked={!!g.langs[l]}
                    onChange={(e) => setG({ ...g, langs: { ...g.langs, [l]: e.target.checked } })}
                  />{' '}
                  {l}
                </label>
              ))}
            </div>
            <label className="l">Valid passport?</label>
            <select value={g.pass} onChange={(e) => setG({ ...g, pass: e.target.value })}>
              {['Yes', 'No', 'Applied'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <div className="bar">
              <button type="button" className="sb" onClick={close}>
                Cancel
              </button>
              <button type="button" className="pr" onClick={generate}>
                Generate CV
              </button>
            </div>
            {err ? <div className="er">{err}</div> : null}
          </div>
        )}
      </main>
    </>
  )
}

function Field({
  label,
  value,
  onChange,
  ph,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  ph?: string
}) {
  return (
    <div>
      <label className="l">{label}</label>
      <input placeholder={ph} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}