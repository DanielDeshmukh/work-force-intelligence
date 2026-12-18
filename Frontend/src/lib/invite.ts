import type { Candidate } from '../types/candidate'

const INV_KEY = 'owi_invites'
const CAND_KEY = 'owi_cands'

export function uid(): string {
  const a = crypto.getRandomValues(new Uint8Array(10))
  return [...a].map((x) => x.toString(16).padStart(2, '0')).join('')
}

export function genPw(): string {
  const U = 'ABCDEFGHJKMNPQRSTUVWXYZ'
  const L = 'abcdefghjkmnpqrstuvwxyz'
  const N = '23456789'
  const S = '@#$%&*!?'
  const r = (t: string) => t[Math.floor(Math.random() * t.length)]
  const a = [r(U), r(L), r(N), r(S)]
  for (let i = 0; i < 4; i++) a.push(r(U + L + N))
  return a.sort(() => Math.random() - 0.5).join('')
}

function b64u(s: string): string {
  return btoa(unescape(encodeURIComponent(s)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

export function invitePayload(c: Candidate) {
  return {
    h: c.hash,
    id: c.id,
    n: c.n,
    em: c.em,
    pass: c.pass,
    t: c.t,
    exp: c.exp || '',
    mob: c.mob || c.ph || '',
    cc: c.cc || 'IN +91',
    country: c.country || 'India',
    state: c.state || '',
    dist: c.dist || '',
    city: c.city || '',
    addr: c.addr || '',
    pin: c.pin || '',
    geo: c.geo || 'Not required',
  }
}

export function screeningUrl(c: Candidate): string {
  const token = `${c.hash}.${b64u(JSON.stringify(invitePayload(c)))}`
  return `${window.location.origin}/screening/${token}`
}

export function loadInvites(): Record<string, unknown> {
  try {
    return JSON.parse(localStorage.getItem(INV_KEY) || '{}') as Record<string, unknown>
  } catch {
    return {}
  }
}

export function saveInvite(hash: string, payload: ReturnType<typeof invitePayload>) {
  const m = loadInvites()
  m[hash] = payload
  localStorage.setItem(INV_KEY, JSON.stringify(m))
}

export function persistCandidates(list: Candidate[]) {
  try {
    localStorage.setItem(CAND_KEY, JSON.stringify(list))
  } catch {
    /* ignore */
  }
}

export function loadStoredCandidates(): Candidate[] | null {
  try {
    const s = JSON.parse(localStorage.getItem(CAND_KEY) || 'null') as Candidate[] | null
    return Array.isArray(s) && s.length ? s : null
  } catch {
    return null
  }
}

export function ensureInviteFields(c: Candidate): Candidate {
  const next = { ...c }
  if (!next.hash) next.hash = uid()
  if (!next.pass) next.pass = genPw()
  saveInvite(next.hash, invitePayload(next))
  return next
}