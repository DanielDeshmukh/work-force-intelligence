import type { Applicant } from '../api/client'

/** Matches index.html `stat(c)` */
export function applicantStat(a: Applicant): 'Completed' | 'Absent' | 'Not completed' {
  if (a.progress >= 6) return 'Completed'
  if (a.absent) return 'Absent'
  return 'Not completed'
}

export function statusClass(s: ReturnType<typeof applicantStat>) {
  if (s === 'Completed') return 'stx g'
  if (s === 'Absent') return 'stx a'
  return 'stx r'
}

export function displayName(userEmail: string) {
  const v = userEmail.trim()
  if (!v) return 'User'
  if (v.includes('@')) {
    const f = v.split('@')[0].split(/[^A-Za-z]+/).filter(Boolean)[0] || 'User'
    return f[0].toUpperCase() + f.slice(1).toLowerCase()
  }
  return v
}

const SENT_KEY = 'owi_sent_invites'

export function loadSentMap(): Record<string, 1> {
  try {
    return JSON.parse(localStorage.getItem(SENT_KEY) || '{}')
  } catch {
    return {}
  }
}

export function markSent(applicantId: string) {
  const m = loadSentMap()
  m[applicantId] = 1
  localStorage.setItem(SENT_KEY, JSON.stringify(m))
}