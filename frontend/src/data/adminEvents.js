// Admin-created events live in localStorage for now. Replace with POST/PUT /api/admin/events.
const KEY = 'tapntix:admin-events'

export const CATEGORY_OPTIONS = [
  ['concerts', 'Concert'], ['comedy', 'Comedy'], ['sports', 'Sports'],
  ['theatre', 'Theatre'], ['workshops', 'Workshop'], ['festivals', 'Festival'],
]

export function loadAdminEvents() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}
export function saveAdminEvent(ev) {
  const list = loadAdminEvents()
  const i = list.findIndex((e) => e.id === ev.id)
  if (i >= 0) list[i] = ev; else list.unshift(ev)
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage blocked */ }
}
export const newDraft = () => ({
  id: `ev-${Date.now()}`, status: 'draft', title: '', category: 'concerts', city: 'Dhaka', venue: '',
  date: '', startTime: '', gatesTime: '',
  tiers: [
    { id: 't1', name: 'Regular', price: '1000', qty: '500', limit: '6' },
    { id: 't2', name: 'VIP', price: '2500', qty: '100', limit: '4' },
  ],
  seated: false, featured: true, posterName: '', lineup: [], updatedAt: Date.now(),
})
