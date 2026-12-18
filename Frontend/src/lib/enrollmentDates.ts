import type { Candidate } from '../types/candidate'

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

export function formatEnrollmentDisplay(iso: string): string {
  const [y, mo, da] = iso.split('-').map(Number)
  if (!y || !mo || !da) return iso
  return `${da} ${MONTH_LABELS[mo - 1]} ${y}`
}

/** Stable spread of enrollment dates across 2023–2025 from applicant id */
export function enrollmentFromApplicantId(id: string): { enr: string; d: string } {
  const idNum = parseInt(id.replace(/\D/g, ''), 10) || 1000
  const monthsSpan = 34
  const monthOffset = (idNum * 7 + (idNum % 17)) % monthsSpan
  const base = new Date(2023, 0, 1)
  base.setMonth(base.getMonth() + monthOffset)
  const day = 1 + ((idNum * 11 + monthOffset) % 26)
  const lastDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()
  base.setDate(Math.min(day, lastDay))
  const enr = toIsoDate(base)
  return { enr, d: formatEnrollmentDisplay(enr) }
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function normalizeCandidateEnrollment(c: Candidate): Candidate {
  if (c.enr) {
    const d = formatEnrollmentDisplay(c.enr)
    return c.d === d ? c : { ...c, d }
  }
  const { enr, d } = enrollmentFromApplicantId(c.id)
  return { ...c, enr, d }
}

export function normalizeCandidateList(list: Candidate[]): Candidate[] {
  return list.map(normalizeCandidateEnrollment)
}