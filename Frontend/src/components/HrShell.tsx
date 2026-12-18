import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useHrAuth } from '../context/HrAuth'

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/applicants', label: 'Applicants' },
  { to: '/workspace/applicants', label: 'Workspace' },
  { to: '/cv', label: 'CV generator' },
]

export function HrShell() {
  const { user, logout } = useHrAuth()
  const nav = useNavigate()

  return (
    <>
      <div className="mbar">
        <span style={{ fontWeight: 600 }}>OWI Agent</span>
      </div>
      <div className="shell">
        <aside className="sd">
          <div style={{ padding: '8px 12px', fontWeight: 700, fontSize: 15 }}>
            Workforce Intelligence
          </div>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `nav${isActive ? ' on' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
          <div style={{ flex: 1 }} />
          <div style={{ padding: '8px 12px', fontSize: 12, opacity: 0.9 }}>
            {user?.username || user?.email}
          </div>
          <button
            type="button"
            onClick={() => {
              logout()
              nav('/login')
            }}
          >
            Log out
          </button>
        </aside>
        <main className="dm">
          <Outlet />
        </main>
      </div>
    </>
  )
}