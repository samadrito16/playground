export const shows = [
  [
    'S01',
    'Ghar Wapsi Express',
    'Hindi',
    'film',
    142,
    'Kala Talkies',
    'Sadashiv Peth',
    120,
    '9:30 pm',
    27,
  ],
  ['S02', 'Pune 52', 'Marathi', 'film', 151, 'Nilambari Cinema', 'Kothrud', 110, '11:45 am', 86],
  [
    'S14',
    'The Tiffin Thief',
    'English',
    'play',
    95,
    'Rangdeep Studio Theatre',
    'Erandwane',
    250,
    '4:00 pm',
    98,
  ],
  ['S04', 'Raag Diwali', 'Hindi', 'music', 105, 'Town Hall', 'Camp', 150, '6:00 pm', 0],
  ['S05', 'Biryani Bros', 'Hindi', 'comedy', 75, 'Chitra Mandir', 'Camp', 155, '6:00 pm', 12],
  ['S06', 'Lal Batti', 'Marathi', 'play', 85, 'Town Hall', 'Camp', 200, '8:30 pm', 60],
  [
    'S07',
    'The Last Show at Moti Mahal',
    'English',
    'film',
    109,
    'Moti Mahal Talkies',
    'Camp',
    135,
    '7:00 pm',
    8,
  ],
  ['S08', 'Monsoon Mixtape', 'English', 'music', 80, 'City Hall', 'Camp', 240, '7:30 pm', 6],
].map(([id, title, language, kind, minutes, venue, area, priceFrom, time, left], i) => {
  const seats = i === 2 ? 180 : 412
  const day = i === 2 ? 'Sat 7 Nov' : 'Fri 6 Nov'
  return {
    id,
    title,
    language,
    kind,
    minutes,
    venue,
    area,
    priceFrom,
    time,
    left,
    seats,
    booked: seats - left,
    day,
    certificate: i < 2 ? 'UA 13+' : 'U',
    tagline:
      [
        'Home by sunrise.',
        'A lost reel, a missing projectionist.',
        'Someone at the office is eating lunches.',
      ][i] || 'One night in Pune.',
    next: { id: i === 2 ? 'T0038' : 'T000' + (i + 1), time, day, venue, area },
  }
})
export const times = shows.flatMap((s, i) =>
  [0, 1, 2].map((n) => ({
    ...s,
    show: s.id,
    id: n ? s.id + '-' + n : s.next.id,
    day: n === 2 ? 'Sun 8 Nov' : s.day,
    time: n === 0 ? s.time : n === 1 ? '7:30 pm' : '6:00 pm',
    label: n ? 'Sun' : 'Fri',
    from: s.priceFrom + 10 * n,
    booked: n === 1 ? s.seats : s.booked,
  })),
)
export const snacks = [
  { id: 'p', name: 'Popcorn', price: 150 },
  { id: 's', name: 'Samosa', price: 40 },
  { id: 'c', name: 'Chai', price: 30 },
]
export const members = [
  { id: 1, name: 'Ira Rao', email: 'ira@example.com' },
  { id: 2, name: 'Dev Das', email: 'dev@example.com' },
]
export const bookings = shows
  .slice(0, 3)
  .map((s) => ({
    ...s,
    show: s.title,
    seats: ['B1', 'B2'],
    when: s.day + ' ' + s.time,
    price: s.priceFrom,
    qty: 2,
  }))
export const venue = { name: 'Nilambari Cinema', area: 'Kothrud', opened: 1968, seats: 320 }
export const row = {
  seats: Array.from({ length: 10 }, (_, i) => 'Q' + (i + 1)),
  taken: ['Q2', 'Q5'],
  price: 180,
}
export const rows = ['A', 'B'].map((row) => ({
  row,
  price: 120,
  seats: [1, 2, 3, 4, 5].map((i) => ({ id: row + i, taken: i === 3 })),
}))
export const tabs = ['About', 'Cast', 'Reviews'].map((label, i) => ({
  id: i,
  label,
  content: label + ' of Pune 52',
}))
export const kinds = ['film', 'play', 'comedy', 'music']
