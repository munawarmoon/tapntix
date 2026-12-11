import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import CheckoutLayout from './components/layout/CheckoutLayout.jsx'
import AdminLayout from './components/layout/AdminLayout.jsx'
import AuthLayout from './components/layout/AuthLayout.jsx'
import GateLayout from './components/layout/GateLayout.jsx'
import RequireAuth from './components/auth/RequireAuth.jsx'

import Home from './pages/Home/Home.jsx'
import AllEvents from './pages/AllEvents/AllEvents.jsx'
import EventDetails from './pages/EventDetails/EventDetails.jsx'
import MyTickets from './pages/MyTickets/MyTickets.jsx'
import Auth from './pages/Auth/Auth.jsx'
import Checkout from './pages/Checkout/Checkout.jsx'
import PaymentPending from './pages/PaymentPending/PaymentPending.jsx'
import PaymentFailed from './pages/PaymentFailed/PaymentFailed.jsx'
import Gate from './pages/Gate/Gate.jsx'
import Dashboard from './pages/admin/Dashboard/Dashboard.jsx'
import Bookings from './pages/admin/Bookings/Bookings.jsx'
import AdminEvents from './pages/admin/Events/AdminEvents.jsx'
import NewEvent from './pages/admin/NewEvent/NewEvent.jsx'
import Users from './pages/admin/Users/Users.jsx'
import CheckInHub from './pages/admin/CheckIn/CheckInHub.jsx'
import Settings from './pages/admin/Settings/Settings.jsx'
import About from './pages/Info/About.jsx'
import Contact from './pages/Info/Contact.jsx'
import FAQ from './pages/Info/FAQ.jsx'
import Terms from './pages/Info/Terms.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      {/* public site: navbar + footer */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<AllEvents />} />
        <Route path="events/:slug" element={<EventDetails />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="faq" element={<FAQ />} />
        <Route path="terms" element={<Terms />} />
        <Route element={<RequireAuth />}>
          <Route path="my-tickets" element={<MyTickets />} />
        </Route>
      </Route>

      {/* login / register / admin login */}
      <Route element={<AuthLayout />}>
        <Route path="login" element={<Auth mode="login" />} />
        <Route path="register" element={<Auth mode="register" />} />
        <Route path="admin/login" element={<Auth mode="admin" />} />
      </Route>

      {/* checkout flow: minimal secure header */}
      <Route element={<CheckoutLayout />}>
        <Route path="checkout" element={<Checkout />} />
        <Route path="orders/:orderId/pending" element={<PaymentPending />} />
        <Route path="orders/:orderId/failed" element={<PaymentFailed />} />
      </Route>

      {/* admin only (the API must enforce this again) */}
      <Route element={<RequireAuth role="admin" />}>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="events/new" element={<NewEvent />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="users" element={<Users />} />
          <Route path="check-in" element={<CheckInHub />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route element={<GateLayout />}>
          <Route path="gate" element={<Gate />} />
        </Route>
      </Route>

      {/* 404 has no footer, just like the mockup */}
      <Route element={<Layout withFooter={false} />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
