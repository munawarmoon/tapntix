import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import './AuthLayout.css'

/** Minimal frame for login / register / admin login. */
export default function AuthLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="aul">
      <header className="aul__bar on-dark">
        <Link to="/" className="aul__logo" aria-label="TAPNTIX home">TAPNTI<span>X</span></Link>
        <Link to="/" className="aul__back"><Icon name="arrow" size={16} className="flip" /> Back to <u>home</u></Link>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  )
}
