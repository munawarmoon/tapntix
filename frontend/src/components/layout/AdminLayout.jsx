import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import './AdminLayout.css'

// Only "Overview" exists so far. The rest show as "soon" instead of leading to a 404.
const LINKS = [
  { to: '/admin', label: 'Overview', end: true },
  { label: 'Events' },
  { label: 'Bookings' },
  { label: 'Users' },
  { label: 'Check-in' },
  { label: 'Settings' },
]

/**
 * TODO (backend step): wrap this in a guard so only users with role === 'admin' can see /admin.
 * The real protection must also be on the API, never only in React.
 */
export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="al">
      <header className="al__bar on-dark">
        <div className="al__in">
          <Link to="/admin" className="al__logo" aria-label="TAPNTIX backstage">TAPNTI<span>X</span></Link>
          <span className="al__tag">Backstage</span>

          <nav className={`al__nav ${open ? 'is-open' : ''}`} aria-label="Admin">
            {LINKS.map((l) =>
              l.to ? (
                <NavLink key={l.label} to={l.to} end={l.end}>{l.label}</NavLink>
              ) : (
                <span key={l.label} className="al__soon" title="Coming soon">{l.label}</span>
              ),
            )}
          </nav>

          <button type="button" className="al__new" title="Coming soon"><Icon name="plus" size={16} strokeWidth={3} /> New event</button>
          <span className="al__user"><Icon name="user" size={26} fill="currentColor" strokeWidth={0} /> <b>Admin</b></span>
          <button type="button" className="al__burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'x' : 'menu'} size={24} />
          </button>
        </div>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  )
}
