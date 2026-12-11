// Keeps the in-progress booking between Event Details -> Checkout -> Pending.
// sessionStorage for now. Later this becomes a server-side reservation (with a TTL).
const KEY = 'tapntix:booking'
export const HOLD_MS = 10 * 60 * 1000

export function saveBooking(data) {
  try { sessionStorage.setItem(KEY, JSON.stringify(data)) } catch { /* storage blocked */ }
}
export function loadBooking() {
  try { return JSON.parse(sessionStorage.getItem(KEY)) } catch { return null }
}
export function clearBooking() {
  try { sessionStorage.removeItem(KEY) } catch { /* ignore */ }
}
export function newOrderId(startsAtIso) {
  const d = new Date(startsAtIso)
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  return `TPX-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`
}
