// Extra details for the Event Details page. Replace with GET /api/events/:slug later.
import { EVENTS } from './mockEvents.js'

const KNOW = [
  { q: 'Age limit', a: 'Age 16+ for this event. Under-18s must carry a valid ID. Children under 16 are not admitted.' },
  { q: 'Entry & parking', a: 'Show your e-ticket QR at the gate. Keep it ready on your phone with brightness turned up. Parking is limited, so use ride-share if you can.' },
  { q: 'Refund policy', a: 'Tickets can be refunded up to 72 hours before the event, minus the service fee. If the organiser cancels, you get a full refund.' },
  { q: 'Prohibited items', a: 'No outside food or drinks, glass bottles, sharp objects, drones, professional cameras, or flammable items.' },
]

const DETAILS = {
  'dhaka-music-fest-2026': {
    about: [
      'Dhaka Music Fest 2026 brings together the biggest artists, passionate fans and an unforgettable night of music.',
      'Get ready for an electrifying experience at Army Stadium, Dhaka!',
    ],
    more: [
      'Five acts, one stage, and a sound system built for the open air. Gates open early, so you can settle in before the opening act.',
      'Food stalls and water points are inside the venue. Re-entry is not allowed once you leave.',
    ],
    lineup: [
      { name: 'Tahsan', tone: 'dark' },
      { name: 'Armeen Musa', tone: 'mid' },
      { name: 'Shironamhin', tone: 'lime', headliner: true },
      { name: 'Miles', tone: 'dark' },
      { name: 'Nogor Bazaar', tone: 'mid' },
    ],
    schedule: [
      { time: '5:00 PM', label: 'Gates open' },
      { time: '6:30 PM', label: 'Opening act' },
      { time: '8:00 PM', label: 'Main stage' },
      { time: '10:30 PM', label: 'Closing' },
    ],
    tiers: [
      { id: 'regular', name: 'Regular', note: 'General admission', price: 1000, left: 50 },
      { id: 'vip', name: 'VIP', note: 'Premium access + exclusive zone', price: 2500, left: 12 },
      { id: 'fan-pit', name: 'Fan Pit', note: 'Front row experience', price: 4000, left: 0 },
    ],
  },
}

const time = (iso, offsetMin) =>
  new Date(new Date(iso).getTime() + offsetMin * 60000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

function generic(event) {
  const sold = event.status === 'sold_out'
  const few = event.status === 'few_left'
  const vip = Math.round((event.price * 2.5) / 100) * 100
  return {
    about: [
      `${event.title} is coming to ${event.venue}, ${event.city}. Grab your tickets early and be part of the night.`,
      'Tickets are delivered instantly as an e-ticket after payment.',
    ],
    more: ['Doors open 90 minutes before the start. Please arrive early to avoid queues at the gate.'],
    lineup: [],
    schedule: [
      { time: time(event.startsAt, -90), label: 'Gates open' },
      { time: time(event.startsAt, 0), label: 'Event starts' },
      { time: time(event.startsAt, 210), label: 'Closing' },
    ],
    tiers: [
      { id: 'regular', name: 'Regular', note: 'General admission', price: event.price, left: sold ? 0 : few ? 14 : 120 },
      { id: 'vip', name: 'VIP', note: 'Premium access + exclusive zone', price: vip, left: sold ? 0 : few ? 6 : 30 },
    ],
  }
}

export const getEventBySlug = (slug) => EVENTS.find((e) => e.slug === slug)
export const getEventDetails = (event) => ({ ...generic(event), ...DETAILS[event.slug], know: KNOW })
