import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  api,
  type QuestionDef,
  type ScreeningMeta,
} from '../api/client'
import { CCS, COUNTRIES, EXP5 } from '../agent/constants'
import { faceMatchOk } from '../utils/applicant'
import { CvGeneratorPage } from '../pages/CvGeneratorPage'
import {
  DOC_GROUPS,
  DOCS,
  FACE_CHALLENGES,
  STATES,
} from './constants'
import { ScreeningHeader } from './ScreeningHeader'
import { ScreeningProgress } from './ScreeningProgress'

const DEMO_FACE_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect fill="#e6eee8" width="200" height="200"/><text x="50%" y="50%" text-anchor="middle" fill="#157a3c" font-size="14">Demo face</text></svg>',
  )

export function ScreeningShell({
  invite,
  cur,
  children,
}: {
  invite: Record<string, string>
  cur: number
  children: React.ReactNode
}) {
  return (
    <>
      <ScreeningHeader
        subtitle={
          <span style={{ marginRight: 12 }}>
            <b>{invite.n}</b> · {invite.t}
          </span>
        }
      />
      <main>
        <ScreeningProgress cur={cur} />
        {children}
      </main>
    </>
  )
}

export function StepArrows({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return (
    <div className="bar">
      <button type="button" className="ar" aria-label="Back" onClick={onBack}>
        ‹
      </button>
      <button type="button" className="ar" aria-label="Next" onClick={onNext}>
        ›
      </button>
    </div>
  )
}

export function DetailsStepFull({
  draft,
  setDraft,
  invite,
  onNext,
}: {
  draft: Record<string, unknown>
  setDraft: (d: Record<string, unknown>) => void
  invite: Record<string, string>
  onNext: () => void
}) {
  const d = draft as Record<string, string>
  const set = (k: string, v: string) => setDraft({ ...draft, [k]: v })

  return (
    <div className="card">
      <h2>Your details</h2>
      <p className="mu">Confirm where you live and how we can reach you.</p>
      <div className="g2">
        <div>
          <label className="l">Full name</label>
          <input value={d.name ?? invite.n ?? ''} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className="l">Mobile / WhatsApp</label>
          <div className="ph">
            <select value={d.cc ?? invite.cc ?? CCS[0]} onChange={(e) => set('cc', e.target.value)}>
              {CCS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit number"
              value={d.mob ?? invite.mob ?? ''}
              onChange={(e) => set('mob', e.target.value.replace(/\D/g, '').slice(0, 10))}
            />
          </div>
        </div>
        <div>
          <label className="l">Email address</label>
          <input type="email" value={d.email ?? invite.em ?? ''} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <label className="l">I am currently in</label>
          <select value={d.country ?? invite.country ?? 'India'} onChange={(e) => set('country', e.target.value)}>
            <option value="">Select country</option>
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="l">State</label>
          <select value={d.state ?? invite.state ?? ''} onChange={(e) => set('state', e.target.value)}>
            <option value="">Select state</option>
            {STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div style={{ gridColumn: '1 / -1' }}>
          <label className="l">Current address</label>
          <input
            placeholder="House no., street, area"
            value={d.addr ?? invite.addr ?? ''}
            onChange={(e) => set('addr', e.target.value)}
          />
        </div>
        <div>
          <label className="l">City / district</label>
          <input value={d.city ?? invite.city ?? ''} onChange={(e) => set('city', e.target.value)} />
        </div>
        <div>
          <label className="l">PIN code</label>
          <input
            inputMode="numeric"
            maxLength={6}
            value={d.pin ?? invite.pin ?? ''}
            onChange={(e) => set('pin', e.target.value.replace(/\D/g, '').slice(0, 6))}
          />
        </div>
        <div>
          <label className="l">Trade or work</label>
          <input value={d.trade ?? invite.t ?? ''} readOnly className="ro" />
        </div>
        <div>
          <label className="l">Total experience</label>
          <select value={d.exp ?? invite.exp ?? ''} onChange={(e) => set('exp', e.target.value)}>
            <option value="">Select</option>
            {EXP5.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      </div>
      <StepArrows onBack={() => {}} onNext={onNext} />
    </div>
  )
}

type FileMeta = { name: string; url: string; type?: string }

export function ResumeStep({
  draft,
  setDraft,
  token,
  onBack,
  onNext,
}: {
  draft: Record<string, unknown>
  setDraft: (d: Record<string, unknown>) => void
  token: string
  onBack: () => void
  onNext: () => void
}) {
  const file = draft.resume as FileMeta | undefined
  const base = `/screening/${encodeURIComponent(token)}`

  function onFile(f: File | null) {
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      setDraft({
        ...draft,
        resume: { name: f.name, url: String(r.result), type: f.type },
      })
    }
    r.readAsDataURL(f)
  }

  return (
    <div className="card">
      <h2>Upload CV / resume</h2>
      <p className="mu">PDF or image. If you do not have a CV, generate one instead.</p>
      <div
        className="drop"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          onFile(e.dataTransfer.files[0] || null)
        }}
      >
        {file ? (
          <p>
            <b>{file.name}</b> uploaded
          </p>
        ) : (
          <p>Drag and drop a file here, or choose below.</p>
        )}
        <label className="sb" style={{ display: 'inline-block', marginTop: 8, cursor: 'pointer' }}>
          Choose file
          <input
            type="file"
            accept=".pdf,image/*"
            hidden
            onChange={(e) => onFile(e.target.files?.[0] || null)}
          />
        </label>
        <Link to={`${base}/cv`} className="pr" style={{ marginLeft: 8 }}>
          Generate CV
        </Link>
      </div>
      <StepArrows onBack={onBack} onNext={onNext} />
    </div>
  )
}

export function DocumentsStepFull({
  draft,
  setDraft,
  onBack,
  onNext,
}: {
  draft: Record<string, unknown>
  setDraft: (d: Record<string, unknown>) => void
  onBack: () => void
  onNext: () => void
}) {
  const files = (draft.files as Record<string, FileMeta>) || {}

  function upload(key: string, f: File | null) {
    if (!f) return
    const r = new FileReader()
    r.onload = () => {
      setDraft({
        ...draft,
        files: {
          ...files,
          [key]: { name: f.name, url: String(r.result), type: f.type },
        },
      })
    }
    r.readAsDataURL(f)
  }

  let gi = -1
  return (
    <div className="card">
      <h2>Upload documents</h2>
      <p className="mu">Upload clear photos or PDFs for each item. OCR runs on the consistency step.</p>
      {DOCS.map(([key, label]) => {
        const g = DOCS.find((x) => x[0] === key)?.[2] ?? 0
        const showHead = g !== gi
        if (showHead) gi = g
        const f = files[key]
        return (
          <div key={key}>
            {showHead ? <h3 style={{ marginTop: 16 }}>{DOC_GROUPS[g]}</h3> : null}
            <div className="du" style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 8 }}>
              <div style={{ flex: 1 }}>
                <b>{label}</b>
                {f ? <div className="mu"> — {f.name}</div> : null}
              </div>
              <label className="sb" style={{ cursor: 'pointer' }}>
                {f ? 'Replace' : 'Upload'}
                <input type="file" accept=".pdf,image/*" hidden onChange={(e) => upload(key, e.target.files?.[0] || null)} />
              </label>
            </div>
          </div>
        )
      })}
      <StepArrows onBack={onBack} onNext={onNext} />
    </div>
  )
}

export function FaceStepFull({
  faceScore,
  setFaceScore,
  onBack,
  onNext,
  canContinue = true,
  flowDemo = false,
}: {
  faceScore: number
  setFaceScore: (n: number) => void
  onBack: () => void
  onNext: () => void
  canContinue?: boolean
  flowDemo?: boolean
}) {
  const placeholderFace = DEMO_FACE_PLACEHOLDER
  const [tab, setTab] = useState<'reg' | 'ver'>(flowDemo ? 'ver' : 'reg')
  const [regImg, setRegImg] = useState<string | null>(flowDemo ? placeholderFace : null)
  const [verImg, setVerImg] = useState<string | null>(null)
  const [ch, setCh] = useState(0)
  const [det, setDet] = useState(false)
  const [done, setDone] = useState(flowDemo)
  const [sst, setSst] = useState<'run' | 'ok' | 'err'>(flowDemo ? 'ok' : 'run')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    if (flowDemo) {
      setFaceScore(72)
      setVerImg(placeholderFace)
      return
    }
    let stream: MediaStream | null = null
    ;(async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true })
        if (videoRef.current) videoRef.current.srcObject = stream
      } catch {
        /* fallback demo */
      }
    })()
    return () => stream?.getTracks().forEach((t) => t.stop())
  }, [tab, done, flowDemo, placeholderFace, setFaceScore])

  useEffect(() => {
    if (tab !== 'ver' || done || !regImg) return
    setDet(false)
    const t1 = setTimeout(() => setDet(true), 2200)
    const t2 = setTimeout(() => {
      if (ch + 1 >= 3) {
        const score = 55 + Math.floor(Math.random() * 40)
        setVerImg(regImg)
        setFaceScore(score)
        setSst(faceMatchOk(score) ? 'ok' : 'err')
        setDone(true)
      } else {
        setCh((c) => c + 1)
        setDet(false)
      }
    }, 3100)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [tab, ch, done, regImg, setFaceScore])

  function snap(): string | null {
    const v = videoRef.current
    if (!v?.videoWidth) return null
    const c = document.createElement('canvas')
    c.width = v.videoWidth
    c.height = v.videoHeight
    c.getContext('2d')?.drawImage(v, 0, 0)
    return c.toDataURL('image/jpeg', 0.7)
  }

  const ok = faceMatchOk(faceScore)

  let body: React.ReactNode
  if (tab === 'reg') {
    body = (
      <>
        <Cbox img={regImg} videoRef={videoRef} />
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          {!regImg ? (
            <button
              type="button"
              className="pr"
              onClick={() => setRegImg(snap() || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>')}
            >
              Register face
            </button>
          ) : (
            <p className="mu">Face registered. You can start verification.</p>
          )}
        </div>
      </>
    )
  } else if (done) {
    body = (
      <>
        <p className="mu">Verification complete. Review your match result below.</p>
        <div className="ms">
          <figure>
            <img src={regImg || ''} alt="" />
            <figcaption>Registration selfie</figcaption>
          </figure>
          <div className="pc">
            {sst === 'ok' ? (
              <>
                <b>{faceScore}%</b>match
              </>
            ) : (
              <b>Not available</b>
            )}
          </div>
          <figure>
            <img src={verImg || ''} alt="" />
            <figcaption>Verification selfie</figcaption>
          </figure>
        </div>
      </>
    )
  } else {
    body = (
      <>
        <Cbox videoRef={videoRef} />
        <p style={{ textAlign: 'center' }}>
          <b>Challenge {Math.min(ch, 2) + 1} of 3:</b> {FACE_CHALLENGES[Math.min(ch, 2)]}
        </p>
        <p className="mu" style={{ textAlign: 'center' }}>
          {det ? '✓ Detected' : 'Detecting automatically…'}
        </p>
      </>
    )
  }

  return (
    <div className="card">
      <h2>Face biometrics</h2>
      <p className="mu">
        This brief face check helps prevent deepfakes and automated bot attempts. Follow each prompt so we can
        confirm you are present.
      </p>
      <div className="tabs">
        <button type="button" className={`tb ${tab === 'reg' ? 'on' : ''}`} onClick={() => setTab('reg')}>
          Register face
        </button>
        <button
          type="button"
          className={`tb ${tab === 'ver' ? 'on' : ''} ${regImg && tab === 'reg' ? 'lit' : ''}`}
          disabled={!regImg}
          onClick={() => {
            setTab('ver')
            setCh(0)
            setDet(false)
            setDone(false)
          }}
        >
          Verify
        </button>
      </div>
      {body}
      <StepArrows
        onBack={onBack}
        onNext={() => {
          if (canContinue) onNext()
        }}
      />
      {!ok && done ? <p className="er">Match must be above 50% to continue.</p> : null}
    </div>
  )
}

function Cbox({ img, videoRef }: { img?: string | null; videoRef: React.RefObject<HTMLVideoElement | null> }) {
  return (
    <div className="cbox">
      {img ? <img src={img} alt="" /> : <video ref={videoRef} autoPlay muted playsInline />}
      <u className="c1" />
      <u className="c2" />
      <u className="c3" />
      <u className="c4" />
    </div>
  )
}

export function CheckStepFull({
  draft,
  faceScore,
  onBack,
  onNext,
}: {
  draft: Record<string, unknown>
  faceScore: number
  onBack: () => void
  onNext: () => void
}) {
  const files = (draft.files as Record<string, FileMeta>) || {}
  const [phase, setPhase] = useState<'idle' | 'run' | 'done'>('idle')

  useEffect(() => {
    if (phase !== 'idle') return
    setPhase('run')
    const t = setTimeout(() => setPhase('done'), 2800)
    return () => clearTimeout(t)
  }, [phase])

  const keys = DOCS.map((d) => d[0]).filter((k) => files[k])
  const cols = ['Field', 'Form', ...keys.map((k) => DOCS.find((d) => d[0] === k)?.[1] || k)]

  return (
    <div className="card">
      <h2>Data consistency</h2>
      <p className="mu">Compares the details found on every document you uploaded.</p>
      {phase === 'run' ? (
        <>
          <div className="note">Reading details from each document (OCR)…</div>
          <div className="pmg">
            {keys.map((k) => {
              const f = files[k]
              return (
                <div key={k} className="pm">
                  <div className="scn" style={{ height: 120 }}>
                    {f?.type?.startsWith('image') ? (
                      <img src={f.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      <div className="pdf" style={{ width: '100%', height: '100%' }}>
                        {(f?.name.split('.').pop() || 'FILE').toUpperCase().slice(0, 4)}
                      </div>
                    )}
                    <span className="scl" />
                  </div>
                  <div className="pmn">{DOCS.find((d) => d[0] === k)?.[1]}</div>
                </div>
              )
            })}
          </div>
        </>
      ) : null}
      {phase === 'done' ? (
        <>
          <table className="ct">
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['Name', 'DOB', 'ID number'].map((row) => (
                <tr key={row}>
                  <td>{row}</td>
                  <td>{row === 'Name' ? String(draft.name || '—') : '—'}</td>
                  {keys.map((k) => (
                    <td key={k}>{row === 'Name' ? String(draft.name || 'Sample') : '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <h3>Face matching results</h3>
          <p className="mu">The applicant photo taken from each document is compared with the selfie.</p>
          <div className="pmg">
            {keys.slice(0, 4).map((k) => {
              const pct = Math.min(99, faceScore + (k.length % 7))
              return (
                <div key={k} className="pm">
                  <div className="pmu">{pct}% match</div>
                  <div className="pmn">{DOCS.find((d) => d[0] === k)?.[1]}</div>
                </div>
              )
            })}
          </div>
        </>
      ) : null}
      <StepArrows onBack={onBack} onNext={onNext} />
    </div>
  )
}

export function QuestionsStepFull({
  meta,
  draft,
  setDraft,
  token,
  faceScore,
  onBack,
  prefillDemo = false,
}: {
  meta: ScreeningMeta
  draft: Record<string, unknown>
  setDraft: (d: Record<string, unknown>) => void
  token: string
  faceScore: number
  onBack: () => void
  prefillDemo?: boolean
}) {
  const questions = meta.questions
  const [qi, setQi] = useState(0)
  const q = questions[qi]
  const answers = (draft.answers as Record<string, string>) || {}
  const nav = useNavigate()

  useEffect(() => {
    if (!prefillDemo) return
    const prev = (draft.answers as Record<string, string>) || {}
    if (Object.keys(prev).length >= questions.length) return
    const filled: Record<string, string> = { ...prev }
    for (const item of questions) {
      if (filled[item[0]]) continue
      const type = item[4]
      const opts = item[5]
      if (type === 'sel' && opts?.[0]) filled[item[0]] = opts[0]
      else if (type === 'dd' && meta.salaryBands[0]) filled[item[0]] = meta.salaryBands[0]
      else if (type === 'ym') filled[item[0]] = '2,0'
      else filled[item[0]] = '—'
    }
    setDraft({ ...draft, answers: filled })
    // demo prefill once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillDemo])

  const sectionTitle = useMemo(() => meta.sections[q?.[1] ?? 0] ?? '', [meta.sections, q])

  async function finish(e?: FormEvent) {
    e?.preventDefault()
    await api.screeningSubmit(token, {
      answers,
      details: draft,
      face_score: faceScore,
    })
    nav(`/screening/${token}/submitted`)
  }

  if (!q) return null

  return (
    <div className="card">
      <span className="tag">{sectionTitle}</span>
      <h3>{q[2]}</h3>
      <p className="mu">{q[3]}</p>
      <QuestionInput
        q={q}
        value={answers[q[0]] || ''}
        onChange={(v) => setDraft({ ...draft, answers: { ...answers, [q[0]]: v } })}
        salaryBands={meta.salaryBands}
      />
      <div className="bar">
        {qi === 0 ? (
          <button type="button" className="sb" onClick={onBack}>
            Back
          </button>
        ) : (
          <button type="button" className="sb" onClick={() => setQi(qi - 1)}>
            Previous
          </button>
        )}
        {qi < questions.length - 1 ? (
          <button type="button" className="pr" onClick={() => setQi(qi + 1)}>
            Next ({qi + 1}/{questions.length})
          </button>
        ) : (
          <button type="button" className="pr" onClick={() => finish()}>
            Submit screening
          </button>
        )}
      </div>
    </div>
  )
}

function QuestionInput({
  q,
  value,
  onChange,
  salaryBands,
}: {
  q: QuestionDef
  value: string
  onChange: (v: string) => void
  salaryBands: string[]
}) {
  const type = q[4]
  const opts = q[5]
  if (type === 'sel' && opts) {
    return (
      <>
        {opts.map((o) => (
          <label key={o} className="rd">
            <input type="radio" name={q[0]} checked={value === o} onChange={() => onChange(o)} />
            {o}
          </label>
        ))}
      </>
    )
  }
  if (type === 'dd') {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select</option>
        {salaryBands.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    )
  }
  if (type === 'ym') {
    const [y, m] = (value || '0,0').split(',')
    return (
      <div className="g2">
        <div>
          <label className="l">Years</label>
          <input
            type="number"
            min={0}
            max={40}
            value={y}
            onChange={(e) => onChange(`${e.target.value},${m || 0}`)}
          />
        </div>
        <div>
          <label className="l">Months</label>
          <input
            type="number"
            min={0}
            max={11}
            value={m}
            onChange={(e) => onChange(`${y || 0},${e.target.value}`)}
          />
        </div>
      </div>
    )
  }
  return (
    <input
      placeholder="Years, months (e.g. 3y 6m)"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export function SubmittedView({ token }: { token: string }) {
  const nav = useNavigate()

  function dlReport() {
    const blob = new Blob(
      [`Overseas Workforce Intelligence\nScreening report\nToken: ${token}\nGenerated: ${new Date().toISOString()}\n`],
      { type: 'text/plain' },
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'owi-screening-report.txt'
    a.click()
  }

  return (
    <>
      <ScreeningHeader />
      <main>
        <div className="card" style={{ textAlign: 'center' }}>
          <div className="ok">✓</div>
          <h2>Screening submitted</h2>
          <p className="mu">Your agency will review your responses shortly.</p>
          <div className="bar" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 10 }}>
            <button type="button" className="sb" onClick={dlReport}>
              Download report
            </button>
            <button type="button" className="pr" onClick={() => nav(`/screening/${token}/cv`)}>
              Open CV draft
            </button>
          </div>
        </div>
      </main>
    </>
  )
}

export function ScreeningCvRoute({ onClose }: { onClose: () => void }) {
  return (
    <>
      <ScreeningHeader
        right={
          <button type="button" style={{ color: '#fff', background: 'none', border: 'none', cursor: 'pointer' }} onClick={onClose}>
            Close
          </button>
        }
      />
      <CvGeneratorPage onClose={onClose} />
    </>
  )
}