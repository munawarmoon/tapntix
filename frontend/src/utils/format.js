const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
const DAYS = ['SUN','MON','TUE','WED','THU','FRI','SAT']

/** Weekday is computed from the date, so it can never disagree with it. */
export function dateParts(iso) {
  const d = new Date(iso)
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: MONTHS[d.getMonth()],
    weekday: DAYS[d.getDay()],
    year: d.getFullYear(),
  }
}

export function formatTaka(n) {
  return `৳ ${Number(n).toLocaleString('en-US')}`
}

export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
