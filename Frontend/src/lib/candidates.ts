import type { ApplicantStatus, Candidate } from '../types/candidate'

export function applicantStatus(c: Candidate): ApplicantStatus {
  if (c.g === 6) return 'Completed'
  if (c.abs) return 'Absent'
  return 'Not completed'
}

export function displayNameFromEmail(email: string): string {
  const v = email.trim()
  if (!v) return 'User'
  if (v.includes('@')) {
    const first = v.split('@')[0].split(/[^A-Za-z]+/).filter(Boolean)[0] || 'User'
    return first[0].toUpperCase() + first.slice(1).toLowerCase()
  }
  return v
}