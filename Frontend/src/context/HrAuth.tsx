import { createContext, useContext, useMemo, type ReactNode } from 'react'

/** Flow-demo mode: no login; agent UI always available. */
const DEMO_USER = { id: 0, username: 'Agent', email: 'agent@demo.local' }

type HrAuthCtx = {
  token: string | null
  user: typeof DEMO_USER
  login: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const Ctx = createContext<HrAuthCtx | null>(null)

export function HrAuthProvider({ children }: { children: ReactNode }) {
  const value = useMemo<HrAuthCtx>(
    () => ({
      token: null,
      user: DEMO_USER,
      login: async () => {},
      register: async () => {},
      logout: () => {},
    }),
    [],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useHrAuth() {
  const c = useContext(Ctx)
  if (!c) throw new Error('HrAuthProvider missing')
  return c
}