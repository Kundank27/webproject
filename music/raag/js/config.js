// All site content lives here. Change text, gigs, releases and prices without touching the code.
// RAAG is a fictional artist made for a KAIRO demo.
export const ARTIST = {
  name: 'RAAG',
  real: 'Kabir Sethi',
  role: 'DJ · Producer · Live act',
  base: 'Mumbai, India',
  genre: 'Melodic techno × Indian classical',
  tagline: 'Ancient ragas. Modern bass. One long night.',
  bio: [
    'RAAG grew up between his grandmother\u2019s harmonium in Pune and the after-hours clubs of Bandra. Trained for nine years in Hindustani vocals, he walked away from the stage at 19 and found it again behind a pair of turntables.',
    'His sets are built like a raga: a slow, patient alaap that pulls the room in, a steady jod that finds its groove, and a jhala that does not let go until sunrise. Sitar loops sit on top of 124 BPM kicks, and tabla bols turn into hi-hats.',
    'Eleven years on he has played 900+ sets across 22 countries, holds two club residencies, and closes his festival sets with the same live tanpura drone he opened his first gig with.'
  ],
  stats: [
    { n: 11, s: '', l: 'Years behind the decks' },
    { n: 900, s: '+', l: 'Sets played' },
    { n: 22, s: '', l: 'Countries' },
    { n: 48, s: 'M', l: 'Streams' }
  ],
  email: 'bookings@raagmusic.in',
  phone: '+91 98200 00000',
  socials: ['Instagram', 'SoundCloud', 'Spotify', 'YouTube', 'Beatport']
};

// The "Live" 3D tunnel. Images are img/live-N.jpg (4K) and img/md/live-N.jpg (tunnel textures).
export const LIVE = [
  { img: 'live-1', venue: 'Monsoon Bass Festival', city: 'Vagator, Goa', date: '28 Dec 2025', crowd: '18,000', set: 'Closing set · 3 h', note: 'Played the main stage straight into sunrise, with a live tanpura drone under the last forty minutes.' },
  { img: 'live-2', venue: 'Halle Nord', city: 'Berlin, Germany', date: '14 Sep 2025', crowd: '6,500', set: 'Peak time · 2 h', note: 'First Indian headliner in the hall\u2019s laser room. The light show was programmed to his raga changes.' },
  { img: 'live-3', venue: 'Room Seventeen', city: 'Bandra, Mumbai', date: 'Every 2nd Saturday', crowd: '450', set: 'Residency · 4 h', note: 'His home residency: a red room, a low ceiling and a crowd that knows every edit.' },
  { img: 'live-4', venue: 'Electric Ghats', city: 'Rishikesh', date: '02 Mar 2025', crowd: '9,000', set: 'Headline · 2 h', note: 'A riverside festival under 140 lasers. The set opened with a recorded Ganga aarti bell.' },
  { img: 'live-5', venue: 'Disco Basement', city: 'London, UK', date: '21 Jun 2025', crowd: '1,200', set: 'Back-to-back · 5 h', note: 'A five-hour back-to-back on the longest day of the year, under a single mirrorball.' },
  { img: 'live-6', venue: 'Prism Arena', city: 'Dubai, UAE', date: '07 Feb 2025', crowd: '12,000', set: 'Support · 90 min', note: 'Opened for an arena tour and was asked back to headline the following year.' },
  { img: 'live-7', venue: 'Afterhours by RAAG', city: 'Hauz Khas, Delhi', date: '16 Nov 2025', crowd: '700', set: 'Extended · 6 h', note: 'His own after-party series. No phones on the floor, only red light and long blends.' },
  { img: 'live-8', venue: 'Sunburnt Fields', city: 'Pune', date: '11 Jan 2025', crowd: '22,000', set: 'Main stage · 2 h', note: 'A hometown main stage. His grandmother watched from the side of the booth.' },
  { img: 'live-9', venue: 'Violet Hall', city: 'Amsterdam, NL', date: '18 Oct 2025', crowd: '4,000', set: 'Headline · 3 h', note: 'Purple confetti on the drop of \u201cMegh\u201d. The clip did 6 million views in a week.' },
  { img: 'live-10', venue: 'The Old Theatre', city: 'Kolkata', date: '30 Aug 2025', crowd: '1,800', set: 'Live act · 75 min', note: 'A seated live show with a sarod player and a modular rig, inside a 1920s theatre.' }
];

// Releases: each one plays a short loop built from its raga, synthesised live in the browser.
export const RELEASES = [
  { id: 'yaman', title: 'Yaman', sub: 'Dusk EP', year: 2025, img: 'rel-yaman', bpm: 124, time: 'First hours of night', label: 'Kosmic Ghats', tracks: 4, color: '#ff6a2b' },
  { id: 'megh', title: 'Megh', sub: 'Single', year: 2025, img: 'rel-megh', bpm: 122, time: 'The monsoon raga', label: 'Kosmic Ghats', tracks: 2, color: '#ff9a3c' },
  { id: 'bhairavi', title: 'Bhairavi', sub: 'Sunrise LP', year: 2024, img: 'rel-bhairavi', bpm: 118, time: 'Sung at dawn', label: 'Lotus Tapes', tracks: 9, color: '#3d6bff' },
  { id: 'malkauns', title: 'Malkauns', sub: 'Midnight EP', year: 2024, img: 'rel-malkauns', bpm: 126, time: 'After midnight', label: 'Lotus Tapes', tracks: 5, color: '#c04bff' },
  { id: 'darbari', title: 'Darbari', sub: 'Single', year: 2023, img: 'rel-darbari', bpm: 120, time: 'Deep night, royal court', label: 'Kosmic Ghats', tracks: 2, color: '#ff3b2f' },
  { id: 'bageshri', title: 'Bageshri', sub: 'Remixes', year: 2023, img: 'rel-bageshri', bpm: 125, time: 'Midnight longing', label: 'Night Shift', tracks: 6, color: '#ff7a59' }
];

// Upcoming tour, shown as a CDJ track list.
export const TOUR = [
  { d: '31', m: 'DEC', y: '2026', city: 'Vagator, Goa', venue: 'Monsoon Bass Festival · NYE', time: '23:30 – 03:00', bpm: 124, key: 'Yaman', st: 'Few left' },
  { d: '10', m: 'JAN', y: '2027', city: 'Bengaluru', venue: 'Echo Yard', time: '22:00 – 01:00', bpm: 122, key: 'Megh', st: 'Tickets' },
  { d: '24', m: 'JAN', y: '2027', city: 'Mumbai', venue: 'Room Seventeen · Residency', time: '23:00 – 04:00', bpm: 124, key: 'Darbari', st: 'Sold out' },
  { d: '07', m: 'FEB', y: '2027', city: 'Dubai', venue: 'Prism Arena', time: '21:00 – 23:00', bpm: 126, key: 'Malkauns', st: 'Tickets' },
  { d: '21', m: 'FEB', y: '2027', city: 'Berlin', venue: 'Halle Nord', time: '02:00 – 05:00', bpm: 128, key: 'Bageshri', st: 'Tickets' },
  { d: '14', m: 'MAR', y: '2027', city: 'Rishikesh', venue: 'Electric Ghats · Holi edition', time: '17:00 – 19:30', bpm: 118, key: 'Bhairavi', st: 'Few left' },
  { d: '04', m: 'APR', y: '2027', city: 'London', venue: 'Disco Basement', time: '23:00 – 04:00', bpm: 124, key: 'Yaman', st: 'Tickets' }
];

// "Book a set": the mixer channels.
export const SETS = [
  { id: 'club', name: 'Club night', img: 'set-club', len: '2 – 6 hours', crowd: '200 – 1,500', format: 'CDJ-3000 × 3 + DJM-A9', price: '\u20b92.5 L', line: 'Long blends, deep grooves, a room that gets hotter every hour.' },
  { id: 'festival', name: 'Festival', img: 'set-festival', len: '90 min – 3 hours', crowd: '5,000+', format: 'Full rider + light-show sync', price: '\u20b98 L', line: 'Headline energy, synced lasers and a raga-built finale that ends in a roar.' },
  { id: 'sunset', name: 'Sunset / beach', img: 'set-sunset', len: '3 – 4 hours', crowd: '300 – 3,000', format: 'Live tanpura + decks', price: '\u20b94 L', line: 'Starts slow with the sun still up and builds as the sky turns orange.' },
  { id: 'rooftop', name: 'Rooftop & brand', img: 'set-rooftop', len: '2 – 4 hours', crowd: '80 – 400', format: 'Compact booth, branded visuals', price: '\u20b93 L', line: 'Launches, fashion nights and city-view parties with a sound made for your brand.' },
  { id: 'private', name: 'Private & sangeet', img: 'set-private', len: '3 – 5 hours', crowd: 'Up to 600', format: 'Bollywood \u00d7 house edits', price: '\u20b95 L', line: 'Weddings, sangeets and private parties: your family\u2019s songs, re-cut for the dance floor.' }
];

export const GEAR = [
  { img: 'gear-decks', t: 'Pioneer CDJ-3000 \u00d7 3', d: 'Three decks, so a sitar loop can ride over two tracks at once.' },
  { img: 'gear-mixer', t: 'Pioneer DJM-A9', d: 'Four channels. The filter knob is worn smooth.' },
  { img: 'gear-needle', t: 'Technics SL-1210 MK7', d: 'For the vinyl-only warm-up hour.' },
  { img: 'gear-modular', t: 'Eurorack modular', d: 'Live drones and the tanpura patch, tuned to each raga.' },
  { img: 'gear-keys', t: 'Studio: Prophet & tape', d: 'Where every track starts as a two-minute voice memo.' },
  { img: 'gear-cans', t: 'Sennheiser HD-25', d: 'The same pair since 2016. Re-cabled four times.' }
];

export const WORDS = [
  { q: 'He opened with a tanpura drone and twenty thousand people went quiet. Then the kick dropped. I have never seen a crowd turn like that.', who: 'Rhea Malhotra', what: 'Programming head, Monsoon Bass Festival' },
  { q: 'Our sangeet guests were aged nine to eighty-one. RAAG kept every single one of them on the floor until 3 AM.', who: 'Ananya & Dev', what: 'Private wedding, Udaipur' },
  { q: 'The only DJ we book for two residencies a year. He reads a room better than anyone I know.', who: 'Marco Feld', what: 'Booker, Halle Nord Berlin' }
];
