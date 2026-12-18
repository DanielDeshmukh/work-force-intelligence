import type { ReactNode } from 'react'
import { BargadBrand } from './BargadBrand'

type AuthShellProps = {
  children: ReactNode
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="owi-auth">
      <header className="top">
        <BargadBrand className="lg" />
        <i aria-hidden />
        <b>Overseas Workforce Intelligence</b>
      </header>
      {children}
      <div className="pw-footer">
        <img src="/pow.png" alt="Powered by Bargad.ai" />
      </div>
    </div>
  )
}