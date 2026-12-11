// Temporary data. Replace with API calls (GET /api/events) once the backend is ready.
// One source of truth, so Home and All Events never disagree.

export const CATEGORIES = [
  { key: 'concerts', label: 'Concerts', icon: 'music' },
  { key: 'comedy', label: 'Comedy', icon: 'mic' },
  { key: 'sports', label: 'Sports', icon: 'ball' },
  { key: 'theatre', label: 'Theatre', icon: 'mask' },
  { key: 'workshops', label: 'Workshops', icon: 'gear' },
  { key: 'festivals', label: 'Festivals', icon: 'tent' },
]

export const CITIES = ['Dhaka', 'Chattogram', 'Sylhet', 'Khulna']

// status: 'on_sale' | 'few_left' | 'sold_out'
// tone:   placeholder look until real images are added: 'dark' | 'mid' | 'lime'
export const EVENTS = [
  { id: 1, slug: 'dhaka-music-fest-2026', title: 'Dhaka Music Fest', tagline: 'Music. People. Vibes.', category: 'concerts', city: 'Dhaka', venue: 'Army Stadium', startsAt: '2026-12-20T19:00:00+06:00', price: 1000, status: 'few_left', tone: 'dark', image: null },
  { id: 2, slug: 'bpl-final-2026', title: 'BPL Final', category: 'sports', city: 'Dhaka', venue: 'Sher-e-Bangla National Stadium', startsAt: '2026-12-14T18:30:00+06:00', price: 1500, status: 'on_sale', tone: 'mid', image: null },
  { id: 3, slug: 'comedy-night-live', title: 'Comedy Night Live', category: 'comedy', city: 'Dhaka', venue: 'The Arena', startsAt: '2026-12-19T20:00:00+06:00', price: 1000, status: 'on_sale', tone: 'dark', image: null },
  { id: 4, slug: 'theatre-festival-2026', title: 'Theatre Festival', category: 'theatre', city: 'Dhaka', venue: 'Shilpakala Academy', startsAt: '2026-12-21T18:00:00+06:00', price: 1000, status: 'on_sale', tone: 'lime', image: null },
  { id: 5, slug: 'electronic-fest-2026', title: 'Electronic Fest', category: 'concerts', city: 'Dhaka', venue: 'Hatirjheel Amphitheatre', startsAt: '2026-12-24T21:00:00+06:00', price: 1500, status: 'on_sale', tone: 'dark', image: null },
  { id: 6, slug: 'bangladesh-vs-india', title: 'Bangladesh vs India', category: 'sports', city: 'Dhaka', venue: 'National Stadium', startsAt: '2026-12-27T14:00:00+06:00', price: 2000, status: 'on_sale', tone: 'mid', image: null },
  { id: 7, slug: 'theatre-night', title: 'Theatre Night', category: 'theatre', city: 'Dhaka', venue: 'Bangla Academy', startsAt: '2026-12-28T19:00:00+06:00', price: 1500, status: 'sold_out', tone: 'mid', image: null },
  { id: 8, slug: 'design-sprint-workshop', title: 'Design Sprint Workshop', category: 'workshops', city: 'Dhaka', venue: 'Innovation Hub', startsAt: '2027-01-03T10:00:00+06:00', price: 1500, status: 'few_left', tone: 'lime', image: null },
  { id: 9, slug: 'food-festival-2027', title: 'Food Festival 2027', category: 'festivals', city: 'Dhaka', venue: 'Jatiya Shishu Park', startsAt: '2027-01-04T12:00:00+06:00', price: 1000, status: 'on_sale', tone: 'dark', image: null },
  { id: 10, slug: 'jazz-evening', title: 'Jazz Evening', category: 'concerts', city: 'Dhaka', venue: 'Alliance Française', startsAt: '2027-01-10T19:30:00+06:00', price: 1500, status: 'on_sale', tone: 'dark', image: null },
  { id: 11, slug: 'city-marathon-2027', title: 'City Marathon 2027', category: 'sports', city: 'Dhaka', venue: 'Hatirjheel', startsAt: '2027-01-11T06:00:00+06:00', price: 1000, status: 'on_sale', tone: 'mid', image: null },
  { id: 12, slug: 'esports-championship', title: 'Esports Championship', category: 'sports', city: 'Dhaka', venue: 'Bashundhara Arena', startsAt: '2027-01-17T15:00:00+06:00', price: 2000, status: 'on_sale', tone: 'dark', image: null },
  { id: 13, slug: 'chattogram-jazz-evening', title: 'Chattogram Jazz Evening', category: 'concerts', city: 'Chattogram', venue: 'Hotel Peninsula', startsAt: '2026-12-20T19:00:00+06:00', price: 1500, status: 'sold_out', tone: 'dark', image: null },
  { id: 14, slug: 'chattogram-city-run', title: 'Chattogram City Run', category: 'sports', city: 'Chattogram', venue: 'Karnaphuli Stadium', startsAt: '2026-12-26T06:30:00+06:00', price: 1000, status: 'on_sale', tone: 'mid', image: null },
  { id: 15, slug: 'sylhet-comedy-club', title: 'Sylhet Comedy Club', category: 'comedy', city: 'Sylhet', venue: 'Rose View Hall', startsAt: '2026-12-18T19:30:00+06:00', price: 1000, status: 'on_sale', tone: 'dark', image: null },
  { id: 16, slug: 'khulna-folk-night', title: 'Khulna Folk Night', category: 'concerts', city: 'Khulna', venue: 'Khulna Shilpakala', startsAt: '2026-12-23T18:30:00+06:00', price: 1000, status: 'on_sale', tone: 'lime', image: null },
]

export const cityCount = (city) => EVENTS.filter((e) => e.city === city).length
