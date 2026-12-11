const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

/** Downloads a calendar file (.ics) that opens in Google / Apple / Outlook calendar. */
export function downloadICS({ title, startsAt, venue, minutes = 210 }) {
  const start = new Date(startsAt)
  const end = new Date(start.getTime() + minutes * 60000)
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TAPNTIX//EN', 'BEGIN:VEVENT',
    `UID:${stamp(start)}-${title.replace(/\W/g, '')}@tapntix`,
    `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${title}`, `LOCATION:${venue}`, 'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = `${title.replace(/\W+/g, '-').toLowerCase()}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
