import type { InviteDraft } from '../context/DashboardContext'
import type { Candidate } from '../types/candidate'
import { citiesForDistrict } from './location'

export function candidateToInviteDraft(c: Candidate): InviteDraft {
  const state = c.state || ''
  const dist = c.dist || ''
  const cityStored = c.city || ''
  const cities = citiesForDistrict(state, dist)
  const cityInList = cityStored && cities.includes(cityStored)

  const src = c.src || ''
  const cvgen = src.startsWith('Generated_CV_') ? src : undefined
  const cvFileName = src && !cvgen ? src : undefined

  return {
    name: c.n,
    mob: c.mob || '',
    em: c.em === '—' ? '' : c.em,
    cc: c.cc || 'IN +91',
    country: c.country || '',
    state,
    dist,
    city: cityInList ? cityStored : cityStored ? 'Other' : '',
    cityOther: cityInList ? '' : cityStored,
    t: c.t,
    exp: c.exp || '',
    addr: c.addr || '',
    pin: c.pin || '',
    geo: c.geo === 'Required',
    cvFileName,
    cvgen,
  }
}