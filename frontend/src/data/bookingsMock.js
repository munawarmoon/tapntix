// 120 deterministic demo bookings. Replace with GET /api/admin/bookings?page=&status=&q=
import { EVENTS } from './mockEvents.js'

const NAMES = ['Apurba Barman', 'Lamia Chowdhury', 'Tanvir Rahman', 'Samiha Ahmed', 'Rafiul Hasan', 'Nusrat Jahan', 'Mahin Khan', 'Farzana Islam', 'Imran Hossain', 'Tasnia Sultana', 'Sajid Mahmud', 'Rima Akter']
const METHODS = ['bKash', 'Nagad', 'Rocket', 'Card']
const TIERS = [['VIP', 2500], ['Regular', 1000], ['VIP, Regular', 3500], ['Regular × 2', 2000], ['VIP × 2', 5000]]
const EVENT_LIST = EVENTS.filter((e) => e.status !== 'sold_out').slice(0, 9)

let seed = 42
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const pick = (a) => a[Math.floor(rnd() * a.length)]

export const BOOKINGS = Array.from({ length: 120 }, (_, i) => {
  const [tiers, base] = pick(TIERS)
  const r = rnd()
  const status = r < 0.8 ? 'paid' : r < 0.88 ? 'pending' : r < 0.94 ? 'refunded' : 'failed'
  const name = pick(NAMES)
  return {
    id: `TPX-${4900 - i}`,
    name,
    phone: `01${pick(['7', '8', '9', '5', '3'])}${String(Math.floor(rnd() * 1e8)).padStart(8, '0')}`,
    email: `${name.split(' ')[0].toLowerCase()}@email.com`,
    event: pick(EVENT_LIST).title,
    tiers,
    amount: Math.round(base * 1.1),
    method: pick(METHODS),
    date: new Date(Date.UTC(2026, 11, 5, 20) - i * 6.3 * 3600 * 1000).toISOString(),
    status,
    checkedIn: status === 'paid' && rnd() < 0.3,
  }
})

export const EVENT_TITLES = [...new Set(BOOKINGS.map((b) => b.event))].sort()
