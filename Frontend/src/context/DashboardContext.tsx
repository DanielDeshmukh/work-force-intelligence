import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { DEFAULT_TRADES } from '../data/constants'
import { SEED_CANDIDATES } from '../data/seedCandidates'
import {
  ensureInviteFields,
  genPw,
  loadStoredCandidates,
  persistCandidates,
  screeningUrl,
  uid,
} from '../lib/invite'
import { normalizeCandidateList } from '../lib/enrollmentDates'
import { resolvedCity } from '../lib/location'
import type { Candidate } from '../types/candidate'

export type InviteDraft = {
  name: string
  mob: string
  em: string
  cc: string
  country: string
  state: string
  dist: string
  city: string
  cityOther: string
  t: string
  exp: string
  addr: string
  pin: string
  geo: boolean
  cvFileName?: string
  cvgen?: string
  err?: string
}

export type InviteReady = {
  name: string
  em: string
  pass: string
  url: string
  copyDone?: boolean
  sendErr?: boolean
}

type DashboardContextValue = {
  trades: string[]
  candidates: Candidate[]
  flash: string
  setFlash: (msg: string) => void
  addTrade: (name: string) => void
  updateTrade: (index: number, name: string) => { ok: true } | { ok: false; error: string }
  deleteTrade: (index: number) => void
  updateApplicant: (id: string, draft: InviteDraft) => void
  deleteApplicant: (id: string) => void
  addApplicant: (draft: InviteDraft) => InviteReady
  prepareApplicantInvite: (applicantId: string) => InviteReady | null
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [trades, setTrades] = useState<string[]>(() => [...DEFAULT_TRADES])
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const stored = loadStoredCandidates()
    if (stored?.length) {
      const normalized = normalizeCandidateList(stored)
      if (stored.some((c) => !c.enr)) persistCandidates(normalized)
      return normalized
    }
    return [...SEED_CANDIDATES]
  })
  const [flash, setFlash] = useState('')

  const addTrade = useCallback((name: string) => {
    const v = name.trim()
    if (!v) return
    setTrades((prev) => (prev.some((t) => t.toLowerCase() === v.toLowerCase()) ? prev : [...prev, v]))
    setFlash(`Trade or work added: ${v}`)
  }, [])

  const updateTrade = useCallback((index: number, name: string) => {
    const v = name.trim()
    if (!v) {
      return { ok: false as const, error: 'Enter a trade or work.' }
    }
    let err: string | null = null
    let changed = false
    setTrades((prev) => {
      if (index < 0 || index >= prev.length) {
        err = 'Role not found.'
        return prev
      }
      if (prev.some((t, j) => j !== index && t.toLowerCase() === v.toLowerCase())) {
        err = 'This trade or work already exists.'
        return prev
      }
      const old = prev[index]
      const next = [...prev]
      next[index] = v
      setCandidates((cands) => {
        const updated = cands.map((c) => (c.t === old ? { ...c, t: v } : c))
        persistCandidates(updated)
        return updated
      })
      setFlash(`Role updated: ${v}`)
      changed = true
      return next
    })
    if (err) return { ok: false as const, error: err }
    if (!changed) return { ok: false as const, error: 'Role not found.' }
    return { ok: true as const }
  }, [])

  const deleteTrade = useCallback((index: number) => {
    setTrades((prev) => {
      if (index < 0 || index >= prev.length) return prev
      const name = prev[index]
      setFlash(`Role deleted: ${name}`)
      return prev.filter((_, i) => i !== index)
    })
  }, [])

  const updateApplicant = useCallback((id: string, draft: InviteDraft) => {
    const name = (draft.name || '').trim()
    const trade = draft.t || ''
    setCandidates((prev) => {
      const idx = prev.findIndex((c) => c.id === id)
      if (idx < 0) return prev
      const next = [...prev]
      const cvRef = draft.cvgen || draft.cvFileName
      next[idx] = {
        ...next[idx],
        n: name,
        em: (draft.em || '').trim() || '—',
        t: trade,
        geo: draft.geo ? 'Required' : 'Not required',
        exp: draft.exp || '',
        country: draft.country || '',
        state: draft.state || '',
        dist: draft.dist || '',
        city: resolvedCity(draft.city, draft.cityOther),
        addr: draft.addr || '',
        pin: draft.pin || '',
        mob: draft.mob || '',
        cc: draft.cc || 'IN +91',
        ...(cvRef ? { src: cvRef } : {}),
      }
      const updated = ensureInviteFields(next[idx])
      next[idx] = updated
      persistCandidates(next)
      setFlash(`Applicant updated: ${name}`)
      return next
    })
  }, [])

  const deleteApplicant = useCallback((id: string) => {
    setCandidates((prev) => {
      const c = prev.find((x) => x.id === id)
      if (!c) return prev
      const next = prev.filter((x) => x.id !== id)
      persistCandidates(next)
      setFlash(`Applicant deleted: ${c.n}`)
      return next
    })
  }, [])

  const addApplicant = useCallback((draft: InviteDraft): InviteReady => {
    const name = (draft.name || '').trim() || 'New Applicant'
    const trade = draft.t || 'Other'
    let ready!: InviteReady
    setCandidates((prev) => {
      const maxId = Math.max(
        1000,
        ...prev.map((x) => parseInt(String(x.id).slice(4), 10) || 0),
      )
      let c: Candidate = {
        id: `OWI-${maxId + 1}`,
        n: name,
        em: (draft.em || '').trim() || '—',
        geo: draft.geo ? 'Required' : 'Not required',
        m: 0,
        t: trade,
        g: 0,
        face: 0,
        aad: 'Pending',
        pan: 'Pending',
        d: 'Today',
        exp: draft.exp || '',
        country: draft.country || '',
        state: draft.state || '',
        dist: draft.dist || '',
        city: resolvedCity(draft.city, draft.cityOther),
        addr: draft.addr || '',
        pin: draft.pin || '',
        mob: draft.mob || '',
        cc: draft.cc || 'IN +91',
        hash: uid(),
        pass: genPw(),
      }
      c = ensureInviteFields(c)
      const next = [c, ...prev]
      persistCandidates(next)
      ready = {
        name: c.n,
        em: c.em === '—' ? '' : c.em,
        pass: c.pass || '',
        url: screeningUrl(c),
      }
      return next
    })
    return ready
  }, [])

  const prepareApplicantInvite = useCallback((applicantId: string): InviteReady | null => {
    let ready: InviteReady | null = null
    setCandidates((prev) => {
      const idx = prev.findIndex((c) => c.id === applicantId)
      if (idx < 0) return prev
      const updated = ensureInviteFields({ ...prev[idx] })
      ready = {
        name: updated.n,
        em: updated.em === '—' ? '' : updated.em,
        pass: updated.pass || '',
        url: screeningUrl(updated),
      }
      const next = [...prev]
      next[idx] = updated
      persistCandidates(next)
      return next
    })
    return ready
  }, [])

  const value = useMemo(
    () => ({
      trades,
      candidates,
      flash,
      setFlash,
      addTrade,
      updateTrade,
      deleteTrade,
      updateApplicant,
      deleteApplicant,
      addApplicant,
      prepareApplicantInvite,
    }),
    [
      trades,
      candidates,
      flash,
      addTrade,
      updateTrade,
      deleteTrade,
      updateApplicant,
      deleteApplicant,
      addApplicant,
      prepareApplicantInvite,
    ],
  )

  return (
    <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
  )
}

export function useDashboard() {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider')
  return ctx
}