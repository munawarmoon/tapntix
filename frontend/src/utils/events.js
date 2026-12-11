const DAY = 24 * 60 * 60 * 1000

/** Bangladesh weekend = Friday + Saturday. Returns [start, end) of the current/upcoming one. */
export function weekendRange(now = new Date()) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  const dow = start.getDay() // 0 = Sun ... 5 = Fri, 6 = Sat
  if (dow === 6) start.setDate(start.getDate() - 1)
  else start.setDate(start.getDate() + ((5 - dow + 7) % 7))
  return [start, new Date(start.getTime() + 2 * DAY)]
}

export const PRICE_RANGES = {
  low: { label: 'Up to ৳ 1,000', test: (p) => p <= 1000 },
  mid: { label: '৳ 1,001 - 1,500', test: (p) => p > 1000 && p <= 1500 },
  high: { label: 'Above ৳ 1,500', test: (p) => p > 1500 },
}

export const DATE_RANGES = {
  weekend: 'This weekend',
  week: 'Next 7 days',
  month: 'Next 30 days',
}

function matchesDate(event, when, now) {
  if (!when) return true
  const t = new Date(event.startsAt).getTime()
  if (when === 'weekend') {
    const [s, e] = weekendRange(now)
    return t >= s.getTime() && t < e.getTime()
  }
  if (when === 'week') return t >= now.getTime() && t < now.getTime() + 7 * DAY
  if (when === 'month') return t >= now.getTime() && t < now.getTime() + 30 * DAY
  return true
}

export function filterEvents(events, { q, category, city, when, price }, now = new Date()) {
  const needle = (q || '').trim().toLowerCase()
  return events.filter((e) => {
    if (needle && !`${e.title} ${e.venue} ${e.city} ${e.category}`.toLowerCase().includes(needle)) return false
    if (category && e.category !== category) return false
    if (city && e.city !== city) return false
    if (price && PRICE_RANGES[price] && !PRICE_RANGES[price].test(e.price)) return false
    return matchesDate(e, when, now)
  })
}

export function sortEvents(events, sort) {
  const list = [...events]
  if (sort === 'price-asc') return list.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') return list.sort((a, b) => b.price - a.price)
  return list.sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
}

/** First event that has not started yet (falls back to the first one). */
export function nextEvent(events, now = new Date()) {
  const upcoming = sortEvents(events, 'date').filter((e) => new Date(e.startsAt) > now && e.status !== 'sold_out')
  return upcoming[0] || sortEvents(events, 'date')[0]
}
