import { Link } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import SocialIcon from '../ui/SocialIcon.jsx'
import './Footer.css'

// TODO: replace these with the real TAPNTIX profile links when they exist.
const SOCIALS = [
  { id: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/' },
  { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/' },
  { id: 'x', label: 'X (Twitter)', href: 'https://x.com/' },
]

export default function Footer() {
  return (
    <footer className="footer on-dark">
      <div className="footer__perf" aria-hidden="true" />
      <div className="footer__inner container">
        <p className="footer__wordmark" aria-hidden="true">TAPNTIX</p>

        <div className="footer__cols">
          <nav aria-label="Quick links">
            <h2>Quick links</h2>
            <ul>
              <li><Link to="/events">Events</Link></li>
              <li><Link to="/events?category=concerts">Concerts</Link></li>
              <li><Link to="/events?category=comedy">Comedy</Link></li>
              <li><Link to="/events?category=sports">Sports</Link></li>
            </ul>
          </nav>

          <nav aria-label="Company">
            <h2>Company</h2>
            <ul>
              <li><Link to="/about">About us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/terms">Terms &amp; conditions</Link></li>
            </ul>
          </nav>

          <form className="footer__news" onSubmit={(e) => e.preventDefault()}>
            <h2>Stay updated</h2>
            <div className="footer__field">
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input id="footer-email" type="email" placeholder="Enter your email" required />
              <button type="submit" aria-label="Subscribe"><Icon name="arrow" /></button>
            </div>
            <ul className="footer__pay" aria-label="Payment methods">
              <li>VISA</li><li>MasterCard</li><li>bKash</li><li>Nagad</li><li>Rocket</li>
            </ul>
          </form>

          <div className="footer__social">
            <h2>Follow us</h2>
            <ul>
              {SOCIALS.map((s) => (
                <li key={s.id}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} title={s.label}>
                    <SocialIcon name={s.id} size={22} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="footer__legal">© 2026 TAPNTIX. Bangladesh.</p>
      </div>
    </footer>
  )
}
