import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { DashboardProvider } from '../../context/DashboardContext'
import { clearHrSession, getHrEmail } from '../../lib/hrSession'
import { displayNameFromEmail } from '../../lib/candidates'
import { BargadBrand } from '../BargadBrand'
import { NAV_ICONS, NavIcon } from './NavIcon'

function mobileTitle(pathname: string): string {
  if (pathname.startsWith('/applicants')) return 'Applicants'
  if (pathname.startsWith('/workspace')) return 'Agent workspace'
  return 'Agent Dashboard'
}

export function DashboardLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [navOpen, setNavOpen] = useState(false)
  const displayName = displayNameFromEmail(getHrEmail())

  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  useEffect(() => {
    const lock = navOpen && window.matchMedia('(max-width:700px)').matches
    document.body.classList.toggle('navlock', lock)
    return () => document.body.classList.remove('navlock')
  }, [navOpen])

  function signOut() {
    clearHrSession()
    navigate('/login', { replace: true })
  }

  const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'on' : undefined)

  return (
    <DashboardProvider>
    <div className="owi-dash">
      <div className={`dash${navOpen ? ' navopen' : ''}`}>
        <header className="mbar">
          <button
            type="button"
            className="bgbtn"
            aria-label={navOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((o) => !o)}
          >
            <NavIcon paths={navOpen ? NAV_ICONS.close : NAV_ICONS.menu} size={22} />
          </button>
          <BargadBrand compact className="lg" />
          <b>{mobileTitle(pathname)}</b>
        </header>
        <div
          className="navbg"
          role="presentation"
          onClick={() => setNavOpen(false)}
        />
        <aside className="sd">
          <span className="brand">
            <BargadBrand />
          </span>
          <NavLink
            to="/dashboard"
            end
            className={navClass}
            onClick={() => setNavOpen(false)}
          >
            <NavIcon paths={NAV_ICONS.home} />
            Dashboard
          </NavLink>
          <NavLink to="/applicants" className={navClass} onClick={() => setNavOpen(false)}>
            <NavIcon paths={NAV_ICONS.users} />
            Applicants
          </NavLink>
          <NavLink
            to="/workspace/roles"
            className={({ isActive }) =>
              isActive || pathname.startsWith('/workspace') ? 'on' : undefined
            }
            onClick={() => setNavOpen(false)}
          >
            <NavIcon paths={NAV_ICONS.gear} />
            Agent workspace
          </NavLink>
          <div className="usr">
            <span className="av">
              <NavIcon paths={NAV_ICONS.usr} size={20} />
            </span>
            {displayName}
            <button type="button" aria-label="Sign out" onClick={signOut}>
              <NavIcon paths={NAV_ICONS.signOut} size={16} />
            </button>
          </div>
        </aside>
        <div className="dm">
          <Outlet />
        </div>
      </div>
      <div className="dash-foot">
        <img src="/pow.png" alt="Powered by Bargad.ai" />
      </div>
    </div>
    </DashboardProvider>
  )
}