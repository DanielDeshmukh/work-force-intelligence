import type { Applicant } from '../api/client'

const STAGES = [
  'Not started',
  'Personal details',
  'Resume',
  'Documents',
  'Face verification',
  'Review',
  'Submitted',
]

export function stageLabel(g: number) {
  return STAGES[Math.min(Math.max(g, 0), STAGES.length - 1)] ?? '—'
}

export function needsAttention(a: Applicant) {
  return (
    a.progress < 6 &&
    (a.absent ||
      a.aadhaar_status === 'Pending' ||
      a.pan_status === 'Pending' ||
      (a.extra?.fr as number) ||
      (a.geo === 'Required' && a.progress < 4))
  )
}

export function faceMatchOk(pct: number) {
  return pct > 50
}

export function statusTagClass(s: string) {
  if (s === 'Verified') return 'tag'
  if (s === 'Pending') return 'tag w'
  if (s === 'API Error') return 'tag e'
  return 'tag n'
}