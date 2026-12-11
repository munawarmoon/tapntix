// Demo ticket database for the gate scanner.
// Real app: POST /api/gate/scan { code, gate } -> the SERVER decides valid / used / invalid
// and marks the ticket as used in one atomic update, so two gates can never admit the same QR.
export const GATE_TICKETS = {
  'TPX-4821-01': { tier: 'VIP', holder: 'Rafiul Hasan', order: '4821', of: 3, usedAt: null },
  'TPX-4821-02': { tier: 'REGULAR', holder: 'Rafiul Hasan', order: '4821', of: 3, usedAt: null },
  'TPX-4821-03': { tier: 'REGULAR', holder: 'Rafiul Hasan', order: '4821', of: 3, usedAt: null },
  'TPX-4790-02': { tier: 'REGULAR', holder: 'Samiha Ahmed', order: '4790', of: 2, usedAt: '02:09' },
  'TPX-4790-01': { tier: 'REGULAR', holder: 'Samiha Ahmed', order: '4790', of: 2, usedAt: null },
  'TPX-4602-01': { tier: 'VIP', holder: 'Tanvir Rahman', order: '4602', of: 1, usedAt: '02:01' },
  'TPX-4755-03': { tier: 'REGULAR', holder: 'Nusrat Jahan', order: '4755', of: 1, usedAt: null },
  'TPX-4723-01': { tier: 'VIP', holder: 'Mahin Khan', order: '4723', of: 1, usedAt: null },
}
export const GATE_START = { checkedIn: 312, total: 1284 }
export const GATE_RECENT = [
  { id: 1, time: '02:09', code: 'TPX-4790-02', tier: 'REGULAR', ok: true },
  { id: 2, time: '02:07', code: 'TPX-4602-01', tier: 'VIP', ok: false, note: 'Already used 02:01' },
]
