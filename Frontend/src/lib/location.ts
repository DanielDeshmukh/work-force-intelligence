import { GEO } from '../data/geo'

const norm = (v: string) => String(v || '').trim().toLowerCase()

export function districtsForState(state: string): string[] {
  return state && GEO[state] ? Object.keys(GEO[state]) : []
}

export function citiesForDistrict(state: string, district: string): string[] {
  const d = norm(district)
  if (!d) return []
  const states = state && GEO[state] ? [state] : Object.keys(GEO)
  for (const st of states) {
    for (const dn in GEO[st]) {
      if (norm(dn) === d) return GEO[st][dn]
    }
  }
  return [String(district).trim()].filter(Boolean)
}

export function resolvedCity(city: string, cityOther: string): string {
  return city === 'Other' ? cityOther : city
}