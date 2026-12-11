// Dummy numbers for the admin dashboard. Replace with GET /api/admin/stats?range=7d etc.

// Each range has its own chart. Revenue is the SUM of the chart, so the numbers always agree.
export const RANGES = {
  today: { label: 'Today', unit: 'Today', delta: 6, tickets: 187, labels: ['9AM', '11AM', '1PM', '3PM', '5PM', '7PM', '9PM'], values: [8000, 14500, 22000, 18000, 26500, 31200, 8200] },
  '7d': { label: '7D', unit: 'Last 7 days', delta: 18, tickets: 1284, labels: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], values: [95000, 112000, 78000, 120000, 135000, 192000, 110500] },
  '30d': { label: '30D', unit: 'Last 30 days', delta: 11, tickets: 4630, labels: ['WK 1', 'WK 2', 'WK 3', 'WK 4'], values: [640000, 712000, 790000, 842500] },
  all: { label: 'All', unit: 'All time', delta: 24, tickets: 18450, labels: ['JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'], values: [210000, 380000, 520000, 910000, 1480000, 842500] },
}

export const TOP_EVENTS = [
  { title: 'Dhaka Music Fest 2026', sold: 92 },
  { title: 'Comedy Night Live', sold: 78 },
  { title: 'Bangladesh vs India', sold: 64 },
  { title: 'Food Festival 2027', sold: 41 },
]

export const BOOKINGS = [
  { id: '#TPX-4821', user: 'Rafiul Hasan', event: 'Dhaka Music Fest 2026', tiers: 'VIP, Regular', amount: 4550, method: 'bKash', status: 'paid' },
  { id: '#TPX-4820', user: 'Samiha Ahmed', event: 'Comedy Night Live', tiers: 'Regular', amount: 1500, method: 'Nagad', status: 'pending' },
  { id: '#TPX-4819', user: 'Tanvir Rahman', event: 'Bangladesh vs India', tiers: 'VIP', amount: 2500, method: 'Card', status: 'refunded' },
  { id: '#TPX-4818', user: 'Nusrat Jahan', event: 'Jazz Evening', tiers: 'Regular × 2', amount: 3300, method: 'Rocket', status: 'paid' },
]

export const ATTENTION = [
  { icon: 'alert', text: 'Fan Pit sold out: Dhaka Music Fest' },
  { icon: 'clock', text: '3 payments pending for more than 10 min' },
  { icon: 'calendar', text: 'Jazz Evening starts in 48 hrs, 40% sold' },
]

export const CHECKIN_POOL = ['VIP', 'REGULAR', 'REGULAR', 'VIP', 'REGULAR']
