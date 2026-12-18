/** Dev default 8001 avoids clashes with other local services on 8000. */
const API =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://127.0.0.1:8001/api' : '/api')

const jsonHeaders: HeadersInit = { 'Content-Type': 'application/json' }

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : res.statusText
    throw new Error(msg)
  }
  return body as T
}

/** Vercel SPA rewrites return index.html for /api/* unless a real API is hosted. */
async function parseArray<T>(res: Response, label: string): Promise<T[]> {
  const ct = res.headers.get('content-type') ?? ''
  if (res.ok && ct.includes('text/html')) {
    throw new Error(
      'API is not reachable on this host (got HTML). Deploy the Backend or set VITE_API_URL at build time.',
    )
  }
  const data = await parse<unknown>(res)
  if (!Array.isArray(data)) {
    throw new Error(`${label}: invalid API response`)
  }
  return data as T[]
}

export const api = {
  health: () => fetch(`${API}/health`).then((r) => parse<{ status: string }>(r)),

  applicants: () =>
    fetch(`${API}/applicants`, { headers: jsonHeaders }).then((r) =>
      parseArray<Applicant>(r, 'applicants'),
    ),

  applicant: (id: string) =>
    fetch(`${API}/applicants/${encodeURIComponent(id)}`, { headers: jsonHeaders }).then((r) =>
      parse<Applicant>(r),
    ),

  applicantSubmission: (id: string) =>
    fetch(`${API}/applicants/${encodeURIComponent(id)}/submission`, {
      headers: jsonHeaders,
    }).then((r) => parse<Record<string, unknown>>(r)),

  createApplicant: (body: Partial<ApplicantCreate>) =>
    fetch(`${API}/applicants`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(body),
    }).then((r) => parse<Applicant>(r)),

  invite: (id: string) =>
    fetch(
      `${API}/applicants/${encodeURIComponent(id)}/invite?frontend_origin=${encodeURIComponent(window.location.origin)}`,
      { method: 'POST', headers: jsonHeaders },
    ).then((r) => parse<InviteResponse>(r)),

  trades: () =>
    fetch(`${API}/trades`, { headers: jsonHeaders }).then((r) => parseArray<string>(r, 'trades')),

  addTrade: (name: string) =>
    fetch(`${API}/trades`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ name }),
    }).then((r) => parse<{ ok: boolean }>(r)),

  updateTrade: (oldName: string, name: string) =>
    fetch(`${API}/trades/${encodeURIComponent(oldName)}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify({ name }),
    }).then((r) => parse<{ ok: boolean }>(r)),

  deleteTrade: (name: string) =>
    fetch(`${API}/trades/${encodeURIComponent(name)}`, {
      method: 'DELETE',
      headers: jsonHeaders,
    }).then((r) => parse<{ ok: boolean }>(r)),

  patchApplicant: (id: string, body: Partial<Applicant>) =>
    fetch(`${API}/applicants/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: jsonHeaders,
      body: JSON.stringify(body),
    }).then((r) => parse<{ ok: boolean }>(r)),

  deleteApplicant: (id: string) =>
    fetch(`${API}/applicants/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: jsonHeaders,
    }).then((r) => parse<{ ok: boolean }>(r)),

  screeningMeta: () =>
    fetch(`${API}/screening/meta`).then((r) => parse<ScreeningMeta>(r)),

  screeningDemoLink: () =>
    fetch(`${API}/screening/demo-link`, { headers: jsonHeaders }).then((r) =>
      parse<{ token: string; screening_url: string; applicant_id: string }>(r),
    ),

  screeningResolve: (screenToken: string) =>
    fetch(`${API}/screening/resolve/${encodeURIComponent(screenToken)}`).then((r) =>
      parse<ScreeningResolve>(r),
    ),

  screeningLogin: (screenToken: string) =>
    fetch(`${API}/screening/login/${encodeURIComponent(screenToken)}`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ email: '', password: '' }),
    }).then((r) => parse<{ ok: boolean }>(r)),

  screeningDraft: (screenToken: string, step: string | null, data: Record<string, unknown>) =>
    fetch(`${API}/screening/draft/${encodeURIComponent(screenToken)}`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ step, data }),
    }).then((r) => parse<{ ok: boolean }>(r)),

  screeningSubmit: (
    screenToken: string,
    body: { answers: Record<string, unknown>; details: Record<string, unknown>; face_score?: number },
  ) =>
    fetch(`${API}/screening/submit/${encodeURIComponent(screenToken)}`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(body),
    }).then((r) => parse<{ ok: boolean }>(r)),
}

export type Applicant = {
  id: string
  name: string
  email: string
  trade: string
  experience: string
  geo: string
  progress: number
  trade_match: number
  face_match: number
  aadhaar_status: string
  pan_status: string
  updated_label: string
  hash?: string
  pass?: string
  phone: string
  city: string
  state: string
  absent: number
  extra: Record<string, unknown>
}

export type ApplicantCreate = {
  name: string
  email: string
  trade: string
  experience?: string
  phone?: string
  geo?: string
  city?: string
  state?: string
}

export type InviteResponse = {
  applicant: Applicant
  screening_url: string
  token: string
}

export type ScreeningMeta = {
  trades: string[]
  sections: string[]
  questions: QuestionDef[]
  salaryBands: string[]
}

export type QuestionDef = [string, number, string, string, string, string[] | null]

export type ScreeningResolve = {
  invite: Record<string, string>
  applicant: Applicant
  draft: { step?: string; data?: Record<string, unknown> } | null
  submitted: boolean
  submitted_at: string | null
}