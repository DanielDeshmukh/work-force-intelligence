import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { api, type ScreeningMeta, type ScreeningResolve } from '../../api/client'
import { faceMatchOk } from '../../utils/applicant'
import '../../styles/screening.css'
import {
  CheckStepFull,
  DetailsStepFull,
  DocumentsStepFull,
  FaceStepFull,
  QuestionsStepFull,
  ResumeStep,
  ScreeningCvRoute,
  ScreeningShell,
  SubmittedView,
} from '../../screening/ScreeningSteps'

const STEPS = ['details', 'resume', 'documents', 'face', 'check', 'questions'] as const
type Step = (typeof STEPS)[number]

export function ScreeningDemoRedirect() {
  const nav = useNavigate()
  const [err, setErr] = useState('')

  useEffect(() => {
    api
      .screeningDemoLink()
      .then((d) => nav(`/screening/${encodeURIComponent(d.token)}/details`, { replace: true }))
      .catch((e) => setErr(e instanceof Error ? e.message : 'Demo link failed'))
  }, [nav])

  if (err) {
    return (
      <div className="screening-root">
        <p className="er">{err}</p>
      </div>
    )
  }
  return (
    <div className="screening-root">
      <p>Opening demo screening…</p>
    </div>
  )
}

export function ScreeningApp() {
  const { token = '' } = useParams()
  const [resolve, setResolve] = useState<ScreeningResolve | null>(null)
  const [meta, setMeta] = useState<ScreeningMeta | null>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!token) return
    Promise.all([api.screeningResolve(token), api.screeningMeta()])
      .then(([r, m]) => {
        setResolve(r)
        setMeta(m)
      })
      .catch((e) => setErr(e instanceof Error ? e.message : 'Invalid link'))
  }, [token])

  if (err) {
    return (
      <div className="screening-root">
        <main>
          <div className="card" style={{ maxWidth: 440, margin: '6vh auto', textAlign: 'center' }}>
            <h2>Invite not available</h2>
            <p className="mu">{err}</p>
          </div>
        </main>
      </div>
    )
  }
  if (!resolve || !meta) {
    return (
      <div className="screening-root">
        <p>Loading screening…</p>
      </div>
    )
  }

  return (
    <div className="screening-root">
      <Routes>
        <Route path="submitted" element={<SubmittedView token={token} />} />
        <Route
          path="cv"
          element={
            <ScreeningCvRoute
              onClose={() => {
                window.history.back()
              }}
            />
          }
        />
        <Route
          path=":step"
          element={
            resolve.submitted ? (
              <Navigate to={`/screening/${token}/submitted`} replace />
            ) : (
              <StepRouter token={token} resolve={resolve} meta={meta} />
            )
          }
        />
        <Route
          path=""
          element={
            <Navigate
              to={
                resolve.submitted
                  ? `/screening/${token}/submitted`
                  : `/screening/${token}/details`
              }
              replace
            />
          }
        />
      </Routes>
    </div>
  )
}

function StepRouter({
  token,
  resolve,
  meta,
}: {
  token: string
  resolve: ScreeningResolve
  meta: ScreeningMeta
}) {
  const { step } = useParams()
  const nav = useNavigate()
  const idx = STEPS.indexOf((step as Step) || 'details')
  const cur = idx >= 0 ? idx : 0

  const [draft, setDraft] = useState<Record<string, unknown>>(() => {
    const base = resolve.draft?.data || {}
    const inv = resolve.invite
    return {
      name: inv.n,
      email: inv.em,
      trade: inv.t,
      exp: inv.exp,
      mob: inv.mob,
      city: inv.city,
      state: inv.state,
      country: inv.country,
      ...base,
    }
  })
  const [faceScore, setFaceScore] = useState(72)

  useEffect(() => {
    if (step && !STEPS.includes(step as Step) && step !== 'submitted' && step !== 'cv') {
      nav(`/screening/${token}/details`, { replace: true })
    }
  }, [step, token, nav])

  function go(next: number) {
    const s = STEPS[Math.min(Math.max(next, 0), STEPS.length - 1)] || 'details'
    nav(`/screening/${token}/${s}`)
    api.screeningDraft(token, s, { ...draft, face_score: faceScore }).catch(() => null)
  }

  const invite = resolve.invite
  const current = STEPS[cur]

  return (
    <ScreeningShell invite={invite} cur={cur}>
      {current === 'details' ? (
        <DetailsStepFull draft={draft} setDraft={setDraft} invite={invite} onNext={() => go(1)} />
      ) : null}
      {current === 'resume' ? (
        <ResumeStep draft={draft} setDraft={setDraft} token={token} onBack={() => go(0)} onNext={() => go(2)} />
      ) : null}
      {current === 'documents' ? (
        <DocumentsStepFull draft={draft} setDraft={setDraft} onBack={() => go(1)} onNext={() => go(3)} />
      ) : null}
      {current === 'face' ? (
        <FaceStepFull
          faceScore={faceScore}
          setFaceScore={setFaceScore}
          onBack={() => go(2)}
          onNext={() => go(4)}
          canContinue={faceMatchOk(faceScore)}
          flowDemo
        />
      ) : null}
      {current === 'check' ? (
        <CheckStepFull draft={draft} faceScore={faceScore} onBack={() => go(3)} onNext={() => go(5)} />
      ) : null}
      {current === 'questions' ? (
        <QuestionsStepFull
          meta={meta}
          draft={draft}
          setDraft={setDraft}
          token={token}
          faceScore={faceScore}
          onBack={() => go(4)}
          prefillDemo
        />
      ) : null}
    </ScreeningShell>
  )
}