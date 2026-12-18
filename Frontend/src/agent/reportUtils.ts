import type { Applicant } from '../api/client'

export type ReportAnswers = Record<string, string>

/** Title map for questionnaire keys (HTML ANS titles) */
export const Q_TITLES: Record<string, string> = {
  te: 'Total work experience',
  at: 'Average job tenure',
  ne: 'Employers in last 5 years',
  gp: 'Gap since last job',
  ls: 'Last monthly salary',
  es: 'Expected salary abroad',
  os: 'Salary offered',
  tm: 'Same trade abroad',
  ow: 'Worked abroad before',
  rl: 'Reason for leaving',
  lg: 'Language comfort',
  nt: 'Time needed to travel',
  oo: 'Other job offer',
  fs: 'Family support',
  dp: 'People depending on income',
}

export function answersFromSubmission(raw: Record<string, unknown> | null): ReportAnswers {
  if (!raw?.answers || typeof raw.answers !== 'object') return {}
  const out: ReportAnswers = {}
  for (const [k, v] of Object.entries(raw.answers as Record<string, string>)) {
    const title = Q_TITLES[k] || k
    out[title] = String(v)
  }
  return out
}

/** Demo answers when no submission (HTML ANS array) */
export const DEMO_ANS: ReportAnswers = {
  'Total work experience': '6 yrs 4 mths',
  'Average job tenure': '1 yr 8 mths',
  'Employers in last 5 years': '3',
  'Gap since last job': 'Less than 3 months',
  'Last monthly salary': '25,000 to 35,000',
  'Expected salary abroad': '60,000 to 80,000',
  'Salary offered': '60,000 to 80,000',
  'Same trade abroad': 'Same trade',
  'Worked abroad before': 'No',
  'Reason for leaving': 'Better job opportunity',
  'Language comfort': 'Can speak a little',
  'Time needed to travel': '15 to 30 days',
  'Other job offer': 'No',
  'Family support': 'Yes, fully',
  'People depending on income': '4',
}

export function flagsOf(x: Applicant) {
  const F: [string, string][] = []
  if (x.aadhaar_status !== 'Verified')
    F.push([
      'Aadhaar verification',
      x.aadhaar_status === 'Pending'
        ? 'Aadhaar is not verified yet'
        : x.aadhaar_status === 'API Error'
          ? 'Aadhaar verification API error'
          : 'Aadhaar could not be verified',
    ])
  if (x.pan_status !== 'Verified')
    F.push([
      'PAN verification',
      x.pan_status === 'Pending' ? 'PAN is not verified yet' : 'PAN could not be verified',
    ])
  if (x.face_match && x.face_match < 85)
    F.push(['Identity (face) match', `Match score ${x.face_match}% is below 85%`])
  if (x.trade_match && x.trade_match < 70)
    F.push(['Trade match', `Trade match score ${x.trade_match}% is below 70%`])
  if (x.experience === 'Fresher' || x.experience === 'Less than 1 year')
    F.push(['Work experience', `Experience level is ${x.experience.toLowerCase()}`])
  if (x.geo === 'Required')
    F.push(['Geofencing', 'Geofencing approval is required for this applicant'])
  return F
}

export function attritionPrediction(x: Applicant) {
  const k = flagsOf(x).length
  return Math.max(
    5,
    Math.min(
      95,
      Math.round(
        15 +
          k * 9 +
          (100 - (x.trade_match || 50)) * 0.25 +
          (x.experience === 'Fresher' ? 6 : x.experience === 'Less than 1 year' ? 4 : 0),
      ),
    ),
  )
}

export function riskLevel(flagCount: number) {
  const lv = flagCount <= 1 ? 'Low' : flagCount <= 3 ? 'Medium' : 'High'
  const act = flagCount <= 1 ? 'PROCEED' : flagCount <= 3 ? 'HOLD' : 'REJECT'
  const ac = flagCount <= 1 ? 'g' : flagCount <= 3 ? 'a' : 'r'
  return { lv, act, ac }
}