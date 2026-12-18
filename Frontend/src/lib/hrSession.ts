const HR_KEY = 'owi_hr'

type HrSession = { email: string; signed: number }

export function saveHrSession(email: string): void {
  try {
    sessionStorage.setItem(HR_KEY, JSON.stringify({ email: email || '', signed: 1 }))
  } catch {
    /* ignore */
  }
}

export function getHrSession(): HrSession | null {
  try {
    return JSON.parse(sessionStorage.getItem(HR_KEY) || 'null') as HrSession | null
  } catch {
    return null
  }
}

export function isHrSigned(): boolean {
  const s = getHrSession()
  return !!(s && s.signed)
}

export function getHrEmail(): string {
  return getHrSession()?.email ?? ''
}

export function clearHrSession(): void {
  try {
    sessionStorage.removeItem(HR_KEY)
    sessionStorage.removeItem('owi_hr_ui')
    sessionStorage.removeItem('owi_next')
  } catch {
    /* ignore */
  }
}