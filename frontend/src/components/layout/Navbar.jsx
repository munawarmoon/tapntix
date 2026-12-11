import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { CITIES } from '../../data/mockEvents.js'
import './Navbar.css'

const LINKS = [
  { to: '/events', label: 'Events', end: true },
  { to: '/events?category=concerts', label: 'Concerts' },
  { to: '/events?category=comedy', label: 'Comedy' },
  { to: '/events?category=sports', label: 'Sports' },
  { to: '/my-tickets', label: 'My Tickets' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState(false)
  const { user, logout } = useAuth()
  const menuRef = useRef(null)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  // close mobile menu when the route changes
  useEffect(() => { setOpen(false); setMenu(false) }, [location.pathname, location.search])

  // close the user menu on outside click or Escape
  useEffect(() => {
    if (!menu) return undefined
    const away = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !menuRef.current?.contains(e.target)) setMenu(false) }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', away)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', away) }
  }, [menu])

  // Ctrl/Cmd + K focuses search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const submit = (e) => {
    e.preventDefault()
    const term = q.trim()
    navigate(term ? `/events?q=${encodeURIComponent(term)}` : '/events')
    inputRef.current?.blur()
  }

  const isActive = (link) => {
    const url = new URL(link.to, 'http://x')
    if (url.search) return location.pathname === url.pathname && location.search === url.search
    return location.pathname === url.pathname && !location.search.includes('category=')
  }

  return (
    <header className="nav">
      <div className="nav__bar">
        <Link to="/" className="nav__logo" aria-label="TAPNTIX home">
          TAPNTI<span>X</span>
        </Link>

        <nav className="nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.label} to={l.to} className={isActive(l) ? 'is-active' : ''}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <form className="nav__search" onSubmit={submit} role="search">
          <Icon name="search" size={18} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search"
            aria-label="Search events"
          />
          <kbd>Ctrl K</kbd>
        </form>

        <label className="nav__city">
          <span className="sr-only">City</span>
          <select defaultValue="Dhaka" aria-label="City">
            {CITIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        {user ? (
          <div className="nav__user" ref={menuRef}>
            <button type="button" className="nav__chip" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              <span className="nav__avatar" aria-hidden="true">{user.name[0]}</span>
              <b>{user.name.split(' ')[0]}</b>
              <Icon name="chev" size={14} strokeWidth={3} />
            </button>
            {menu && (
              <ul className="nav__menu" role="menu">
                <li role="none"><Link role="menuitem" to="/my-tickets">My tickets</Link></li>
                {user.role === 'admin' && <li role="none"><Link role="menuitem" to="/admin">Backstage</Link></li>}
                <li role="none"><button role="menuitem" type="button" onClick={logout}><Icon name="logout" size={16} /> Log out</button></li>
              </ul>
            )}
          </div>
        ) : (
          <Link to="/login" className="nav__signin">Sign in</Link>
        )}

        <button
          type="button"
          className="nav__burger"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <Icon name={open ? 'x' : 'menu'} size={26} />
        </button>
      </div>

      <div id="mobile-menu" className={`nav__panel ${open ? 'is-open' : ''}`}>
        <form className="nav__search nav__search--panel" onSubmit={submit} role="search">
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events" aria-label="Search events" />
        </form>
        {LINKS.map((l) => (
          <Link key={l.label} to={l.to} className="nav__panel-link">{l.label}</Link>
        ))}
        {user?.role === 'admin' && <Link to="/admin" className="nav__panel-link">Backstage</Link>}
        {user ? (
          <button type="button" className="nav__signin nav__signin--panel" onClick={logout}>Log out ({user.name.split(' ')[0]})</button>
        ) : (
          <Link to="/login" className="nav__signin nav__signin--panel">Sign in</Link>
        )}
      </div>
    </header>
  )
}
