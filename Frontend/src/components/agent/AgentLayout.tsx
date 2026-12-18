import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LOGO_SRC } from '../../agent/constants'
import { displayName } from '../../agent/applicantStatus'
import { Icons } from '../../agent/icons'
import { useHrAuth } from '../../context/HrAuth'

const navItems = [
  { to: '/dashboard', key: 'home', label: 'Home', Icon: Icons.home },
  { to: '/applicants', key: 'emps', label: 'Applicants', Icon: Icons.users },
  { to: '/workspace/applicants', key: 'ws', label: 'Agent workspace', Icon: Icons.gear },
] as const

function pageTitle(pathname: string) {
  if (pathname.startsWith('/applicants/') && pathname !== '/applicants/invite')
    return 'Applicants'
  if (pathname.startsWith('/applicants')) return 'Applicants'
  if (pathname.startsWith('/workspace')) return 'Agent workspace'
  return 'Agent Dashboard'
}

export function AgentLayout() {
  const { user, logout } = useHrAuth()
  const nav = useNavigate()
  const { pathname } = useLocation()
  const [navOpen, setNavOpen] = useState(false)

  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.classList.toggle('navlock', navOpen)
    return () => document.body.classList.remove('navlock')
  }, [navOpen])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && navOpen) setNavOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [navOpen])

  const title = pageTitle(pathname)
  const uname = displayName(user?.username || user?.email || '')

  return (
  <div className={`dash${navOpen ? ' navopen' : ''}`}>
      <header className="mbar">
        <button
          type="button"
          className="bgbtn"
          aria-label={navOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={navOpen}
          onClick={() => setNavOpen((v) => !v)}
        >
          {navOpen ? Icons.close({ size: 22 }) : Icons.menu({ size: 22 })}
        </button>
        <span className="lg">
          <img src={LOGO_SRC} alt="Bargad.ai" />
        </span>
        <b>{title}</b>
      </header>
      <NavBackdrop onClick={() => setNavOpen(false)} />

      <aside className="sd">
        <span className="brand lg">
          <img src={LOGO_SRC} alt="Bargad.ai" />
        </span>
        {navItems.map(({ to, key, label, Icon }) => {
          const active =
            key === 'home'
              ? pathname === '/dashboard' || pathname.startsWith('/dashboard/')
              : key === 'emps'
                ? pathname.startsWith('/applicants')
                : pathname.startsWith('/workspace')
          return (
            <button
              key={to}
              type="button"
              className={active ? 'on' : ''}
              onClick={() => {
                setNavOpen(false)
                nav(to)
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          )
        })}
        <div className="usr">
          <span className="av">{Icons.user({ size: 20 })}</span>
          {uname}
          <button
            type="button"
            aria-label="Sign out"
            onClick={() => {
              logout()
              nav('/login')
            }}
          >
            {Icons.power({ size: 16 })}
          </button>
        </div>
      </aside>

      <div className="dm">
        <Outlet />
      </div>

      <div className="pw">
        <img src={LOGO_SRC} alt="Powered by Bargad.ai" />
      </div>
    </div>
  )
}

function NavBackdrop({ onClick }: { onClick: () => void }) {
  return <div className="navbg" onClick={onClick} role="presentation" />
}