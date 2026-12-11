import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home/Home.jsx'
import AllEvents from './pages/AllEvents/AllEvents.jsx'
import NotFound from './pages/NotFound/NotFound.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<AllEvents />} />
        {/* Later: <Route path="events/:slug" element={<EventDetails />} /> */}
      </Route>

      {/* 404 has no footer, just like the mockup */}
      <Route element={<Layout withFooter={false} />}>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
