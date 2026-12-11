// Demo tickets for the logged-in user. Replace with GET /api/me/tickets.
import { EVENTS } from './mockEvents.js'

// Events already finished. They are not in the public list.
const PAST = {
  'city-marathon-2026': { title: 'City Marathon 2026', startsAt: '2026-10-24T06:00:00+06:00', venue: 'Hatirjheel', city: 'Dhaka' },
  'jazz-night-2026': { title: 'Jazz Night 2026', startsAt: '2026-09-12T19:30:00+06:00', venue: 'Alliance Française', city: 'Dhaka' },
}

// status: 'valid' | 'transferred' | 'used' | 'expired'
export const BASE_TICKETS = [
  { code: 'TPX-4821-01', slug: 'dhaka-music-fest-2026', tier: 'VIP', status: 'valid' },
  { code: 'TPX-4790-02', slug: 'comedy-night-live', tier: 'Regular', status: 'transferred' },
  { code: 'TPX-4755-03', slug: 'bangladesh-vs-india', tier: 'VIP', status: 'valid' },
  { code: 'TPX-4602-01', slug: 'city-marathon-2026', tier: 'VIP', status: 'used' },
  { code: 'TPX-4511-02', slug: 'jazz-night-2026', tier: 'Regular', status: 'expired' },
]

export const SAVED_SLUGS = ['electronic-fest-2026', 'design-sprint-workshop', 'jazz-evening', 'esports-championship']

export const eventForTicket = (t) => EVENTS.find((e) => e.slug === t.slug) || { slug: t.slug, ...PAST[t.slug] }
export const isPastStatus = (s) => s === 'used' || s === 'expired'
