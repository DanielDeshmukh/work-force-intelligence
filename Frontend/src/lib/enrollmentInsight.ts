import type { Candidate } from '../types/candidate'
import { enrollmentFromApplicantId } from './enrollmentDates'

const MONTHS: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
}

export type EnrollmentDrill =
  | { level: 'year' }
  | { level: 'quarter'; year: number }
  | { level: 'month'; year: number; quarter: number }
  | { level: 'day'; year: number; month: number }

export type EnrollmentPoint = {
  key: string
  label: string
  count: number
  drill?: EnrollmentDrill
}

export function enrollmentDate(c: Candidate): Date {
  const iso = c.enr || enrollmentFromApplicantId(c.id).enr
  const [y, mo, d] = iso.split('-').map(Number)
  if (y && mo && d) return new Date(y, mo - 1, d)

  const withYear = c.d?.match(/^(\d{1,2})\s+(\w+)\s+(\d{4})/)
  if (withYear) {
    const day = parseInt(withYear[1], 10)
    const monKey = withYear[2].slice(0, 3)
    const year = parseInt(withYear[3], 10)
    const month = MONTHS[monKey] ?? 0
    return new Date(year, month, day)
  }

  return new Date()
}

function quarterOf(d: Date): number {
  return Math.floor(d.getMonth() / 3) + 1
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate()
}

function yearRange(dates: Date[]): [number, number] {
  if (!dates.length) {
    const y = new Date().getFullYear()
    return [y - 1, y]
  }
  let min = dates[0].getFullYear()
  let max = dates[0].getFullYear()
  for (const d of dates) {
    min = Math.min(min, d.getFullYear())
    max = Math.max(max, d.getFullYear())
  }
  return [min, max]
}

export function enrollmentSeries(
  candidates: Candidate[],
  drill: EnrollmentDrill,
): EnrollmentPoint[] {
  const dates = candidates.map(enrollmentDate)

  if (drill.level === 'year') {
    const [minY, maxY] = yearRange(dates)
    const buckets = new Map<number, number>()
    for (const d of dates) buckets.set(d.getFullYear(), (buckets.get(d.getFullYear()) ?? 0) + 1)
    const points: EnrollmentPoint[] = []
    for (let year = minY; year <= maxY; year++) {
      points.push({
        key: `y-${year}`,
        label: String(year),
        count: buckets.get(year) ?? 0,
        drill: { level: 'quarter', year },
      })
    }
    return points
  }

  if (drill.level === 'quarter') {
    const { year } = drill
    const buckets = new Map<number, number>()
    for (const d of dates) {
      if (d.getFullYear() !== year) continue
      const q = quarterOf(d)
      buckets.set(q, (buckets.get(q) ?? 0) + 1)
    }
    return [1, 2, 3, 4].map((q) => ({
      key: `q-${year}-${q}`,
      label: `Q${q}`,
      count: buckets.get(q) ?? 0,
      drill: { level: 'month', year, quarter: q },
    }))
  }

  if (drill.level === 'month') {
    const { year, quarter } = drill
    const startMonth = (quarter - 1) * 3
    const buckets = new Map<number, number>()
    for (const d of dates) {
      if (d.getFullYear() !== year) continue
      const m = d.getMonth()
      if (m < startMonth || m > startMonth + 2) continue
      buckets.set(m, (buckets.get(m) ?? 0) + 1)
    }
    return [0, 1, 2].map((off) => {
      const month = startMonth + off
      return {
        key: `m-${year}-${month}`,
        label: new Date(year, month, 1).toLocaleString('en', { month: 'short' }),
        count: buckets.get(month) ?? 0,
        drill: { level: 'day', year, month },
      }
    })
  }

  const { year, month } = drill
  const buckets = new Map<number, number>()
  for (const d of dates) {
    if (d.getFullYear() !== year || d.getMonth() !== month) continue
    buckets.set(d.getDate(), (buckets.get(d.getDate()) ?? 0) + 1)
  }
  const dim = daysInMonth(year, month)
  return Array.from({ length: dim }, (_, i) => {
    const day = i + 1
    return {
      key: `d-${year}-${month}-${day}`,
      label: String(day),
      count: buckets.get(day) ?? 0,
    }
  })
}

export function drillCrumb(drill: EnrollmentDrill): { label: string; drill: EnrollmentDrill }[] {
  const crumbs: { label: string; drill: EnrollmentDrill }[] = [
    { label: 'All years', drill: { level: 'year' } },
  ]
  if (drill.level === 'quarter' || drill.level === 'month' || drill.level === 'day') {
    crumbs.push({ label: String(drill.year), drill: { level: 'quarter', year: drill.year } })
  }
  if (drill.level === 'month') {
    crumbs.push({
      label: `Q${drill.quarter}`,
      drill: { level: 'month', year: drill.year, quarter: drill.quarter },
    })
  }
  if (drill.level === 'day') {
    const quarter = Math.floor(drill.month / 3) + 1
    crumbs.push({
      label: `Q${quarter}`,
      drill: { level: 'month', year: drill.year, quarter },
    })
    const monthLabel = new Date(drill.year, drill.month, 1).toLocaleString('en', {
      month: 'short',
    })
    crumbs.push({
      label: monthLabel,
      drill: { level: 'day', year: drill.year, month: drill.month },
    })
  }
  return crumbs
}

export function drillLevelLabel(drill: EnrollmentDrill): string {
  switch (drill.level) {
    case 'year':
      return 'Year'
    case 'quarter':
      return 'Quarter'
    case 'month':
      return 'Month'
    case 'day':
      return 'Day'
  }
}

export function canDrillDeeper(drill: EnrollmentDrill): boolean {
  return drill.level !== 'day'
}