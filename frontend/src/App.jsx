import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import CheckoutLayout from './components/layout/CheckoutLayout.jsx'
import AdminLayout from './components/layout/AdminLayout.jsx'
import Home from './pages/Home/Home.jsx'
import AllEvents from './pages/AllEvents/AllEvents.jsx'
import EventDetails from './pages/EventDetails/EventDetails.jsx'
import Checkout from './pages/Checkout/Checkout.jsx'
import PaymentPending from './pages/PaymentPending/PaymentPending.jsx'
import Dashboard from './pages/admin/Dashboard/Dashboard.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      {/* public site: navbar + footer */}
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<AllEvents />} />
        <Route path="events/:slug" element={<EventDetails />} />
      </Route>

      {/* checkout flow: minimal secure header, no nav / footer */}
      <Route element={<CheckoutLayout />}>
        <Route path="checkout" element={<Checkout />} />
        <Route path="orders/:orderId/pending" element={<PaymentPending />} />
      </Route>

      {/* admin (guard comes with the backend step) */}
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
      </Route>

      {/* 404 has no footer, just like the mockup */}
      <Route element={<Layout withFooter={false} />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
