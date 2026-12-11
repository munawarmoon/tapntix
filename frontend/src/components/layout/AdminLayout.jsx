import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import './AdminLayout.css'

const LINKS = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/bookings', label: 'Bookings' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/check-in', label: 'Check-in' },
  { to: '/admin/settings', label: 'Settings' },
]

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])

  return (
    <div className="al">
      <header className="al__bar on-dark">
        <div className="al__in">
          <Link to="/admin" className="al__logo" aria-label="TAPNTIX backstage">TAPNTI<span>X</span></Link>
          <span className="al__tag">Backstage</span>

          <nav className={`al__nav ${open ? 'is-open' : ''}`} aria-label="Admin">
            {LINKS.map((l) => (
              <NavLink key={l.label} to={l.to} end={l.end}>{l.label}</NavLink>
            ))}
            <button type="button" className="al__navout" onClick={logout}>Log out</button>
          </nav>

          <Link to="/admin/events/new" className="al__new"><Icon name="plus" size={16} strokeWidth={3} /> New event</Link>
          <span className="al__user"><Icon name="user" size={26} fill="currentColor" strokeWidth={0} /> <b>{user?.name || 'Admin'}</b></span>
          <button type="button" className="al__out" onClick={logout} aria-label="Log out" title="Log out"><Icon name="logout" size={20} /></button>
          <button type="button" className="al__burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'x' : 'menu'} size={24} />
          </button>
        </div>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  )
}
