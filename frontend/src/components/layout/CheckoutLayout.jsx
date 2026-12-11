import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import './CheckoutLayout.css'

/** Distraction-free layout for checkout + payment pages (no nav, no footer). */
export default function CheckoutLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="cl">
      <header className="cl__bar">
        <div className="cl__in container">
          <Link to="/" className="cl__logo" aria-label="TAPNTIX home">TAPNTI<span>X</span></Link>
          <p className="cl__secure"><Icon name="lock" size={20} /> Secure checkout</p>
        </div>
      </header>
      <main id="main"><Outlet /></main>
    </div>
  )
}
