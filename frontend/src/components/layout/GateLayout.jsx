import { Link, Outlet } from 'react-router-dom'
import './GateLayout.css'

/** Phone-first frame for door staff. Nothing but the scanner. */
export default function GateLayout() {
  return (
    <div className="gl">
      <Outlet />
      <Link to="/admin/check-in" className="sr-only">Leave gate scanner</Link>
    </div>
  )
}
