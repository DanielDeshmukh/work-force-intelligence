import type { Candidate } from '../types/candidate'

export const DEMO_ANSWERS: Record<string, string> = {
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
  'Travel time to departure city': '1 to 3 hours',
}

export const JOB_STABILITY_KEYS = [
  'Reason for leaving',
  'Time needed to travel',
  'Gap since last job',
  'Average job tenure',
  'Worked abroad before',
  'Same trade abroad',
  'Language comfort',
  'Other job offer',
  'Family support',
] as const

export type RiskTone = 'g' | 'a' | 'r'

export type FlaggedItem = [category: string, reason: string]

export function flagsOf(c: Candidate): FlaggedItem[] {
  const F: FlaggedItem[] = []
  if (c.aad !== 'Verified') {
    F.push([
      'Aadhaar verification',
      c.aad === 'Pending'
        ? 'Aadhaar is not verified yet'
        : c.aad === 'API Error'
          ? 'Aadhaar verification API error'
          : 'Aadhaar could not be verified',
    ])
  }
  if (c.pan !== 'Verified') {
    F.push([
      'PAN verification',
      c.pan === 'Pending' ? 'PAN is not verified yet' : 'PAN could not be verified',
    ])
  }
  if (c.face && c.face < 85) {
    F.push(['Identity (face) match', `Match score ${c.face}% is below 85%`])
  }
  if (c.m && c.m < 70) {
    F.push(['Trade match', `Trade match score ${c.m}% is below 70%`])
  }
  if (c.exp === 'Fresher' || c.exp === 'Less than 1 year') {
    F.push(['Work experience', `Experience level is ${c.exp.toLowerCase()}`])
  }
  if (c.geo === 'Required') {
    F.push(['Geofencing', 'Geofencing approval is required for this applicant'])
  }
  return F
}

export function riskSummary(flagCount: number): {
  level: string
  tone: RiskTone
  action: string
} {
  const level = flagCount <= 1 ? 'Low' : flagCount <= 3 ? 'Medium' : 'High'
  const tone: RiskTone = flagCount <= 1 ? 'g' : flagCount <= 3 ? 'a' : 'r'
  const action = flagCount <= 1 ? 'PROCEED' : flagCount <= 3 ? 'HOLD' : 'REJECT'
  return { level, tone, action }
}

export function attritionPrediction(c: Candidate): number {
  const k = flagsOf(c).length
  return Math.max(
    5,
    Math.min(
      95,
      Math.round(
        15 +
          k * 9 +
          (100 - (c.m || 50)) * 0.25 +
          (c.exp === 'Fresher' ? 6 : c.exp === 'Less than 1 year' ? 4 : 0),
      ),
    ),
  )
}

export function applicantLocation(c: Candidate): string {
  return [c.city, c.state].filter(Boolean).join(', ') || '—'
}