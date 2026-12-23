// Every word, link and number on the site lives in this file.
// Change the phone number, add a new mix or a new flyer here; the page builds itself from it.

export const ARTIST = {
  name: 'Prashant',
  alias: 'DJ PRK',
  full: 'Prashant Kumawat',
  role: 'DJ · Producer · Performer',
  base: 'Jaipur, Rajasthan',
  since: 2019,
  // Contact: the Call and WhatsApp buttons all over the site use these two lines.
  phone: '+91 96498 44666',
  whatsapp: '919649844666',          // country code + number, digits only
  email: 'infodjprashant@gmail.com',
  waHello: 'Hi Prashant, I found your website and would like to book you for an event.',
  bio: [
    'DJ, producer and performer Prashant Kumawat, <b>DJ PRK</b> on the flyers, comes from the Pink City and plays to two worlds at once: the Bollywood songs a whole room knows by heart, and the deep, hypnotic grooves of the club.',
    'Music became his profession in 2019. Since then he has held residencies at nine clubs, played more than thirty others and shared the booth with celebrity DJs from the Bollywood industry. Club shows, corporate events, college festivals and weddings: he has played them all, from Jaipur to Thailand.',
    'He never stayed inside one genre. A night with Prashant moves from Bollywood into hip hop, house, deep house, Afro and Arabic house, EDM and techno. Off stage he is in the studio, making his own edits, remixes and mixes.'
  ],
  quote: 'It\u2019s all about mood, and a deep, hypnotic groove.',
  stats: [
    { n: 2019, plain: true, l: 'On the decks since' },
    { n: 9, s: '', l: 'Club residencies' },
    { n: 35, s: '+', l: 'Clubs played' },
    { n: 32, s: '+', l: 'Wedding venues' },
    { n: 93, s: 'K+', l: 'Views on YouTube' }
  ],
  // Instagram numbers, shown in the Reels section and on the tape under the hero.
  // views: total reel views (e.g. '1.2M'); leave '' to hide it. Followers/posts as of Dec 2026.
  instagram: { handle: '@djprashant_djp', url: 'https://www.instagram.com/djprashant_djp/', followers: '2,357', posts: '249', views: '' },
  socials: [
    { name: 'Instagram', handle: '@djprashant_djp', url: 'https://www.instagram.com/djprashant_djp/' },
    { name: 'YouTube', handle: '@djprashant_djp', url: 'https://www.youtube.com/@djprashant_djp' },
    { name: 'SoundCloud', handle: 'djprk1', url: 'https://soundcloud.com/djprk1' },
    { name: 'Hearthis', handle: 'djprk1', url: 'https://hearthis.at/djprk1' },
    { name: 'Facebook', handle: 'djprk1', url: 'https://www.facebook.com/djprk1' }
  ]
};

export const GENRES = ['Bollywood', 'Afro house', 'Hip hop', 'Arabic house', 'Deep house', 'EDM', 'Techno', 'House', 'World music'];

// Mixes and remixes from his YouTube channel. id = the YouTube video id.
// bpm only drives the lights on the page while a video plays.
export const MIXES = [
  { id: '_Ec0fAXMjVY', title: 'Arabic Bollywood Set', sub: 'Live at Kingsman, Jaipur', kind: 'Live set', dur: '47:36', views: '7.1K', date: 'Aug 2026', tags: 'Afro · Arabic · Bollywood house', bpm: 122 },
  { id: 'RP-HvNK1R7I', title: 'Bollywood & Pop Afro House', sub: 'Afro Set 01 · Nonstop mix', kind: 'Mix', dur: '1:00:54', views: '69K', date: 'May 2025', tags: 'Bollywood · Pop · Afro house', bpm: 120 },
  { id: 'rX99QWuEZ1c', title: 'Pehli Nazar Mein (Falling Down)', sub: 'DJ PRK remix', kind: 'Remix', dur: '4:27', views: '4.4K', date: 'Feb 2024', tags: 'Bollywood remix', bpm: 124, dl: 'https://hearthis.at/djprk1/pehli-nazar-mein-falling-down-remix-dj-prk/' },
  { id: 'YbUOVLXwDmg', title: 'Ve Haaniyaan', sub: 'DJ PRK remix', kind: 'Remix', dur: '2:58', views: '997', date: 'Nov 2024', tags: 'Bollywood remix', bpm: 118, dl: 'https://hearthis.at/djprk1/ve-haaniyaan-remix-dj-prk' },
  { id: 'TcyZVNSRMcs', title: 'Live for Radio Mirchi', sub: 'On stage', kind: 'Clip', dur: '1:20', views: '232', date: '2023', tags: 'Radio Mirchi event', bpm: 124 },
  { id: 'UE5nmfCypnc', title: 'Club Zarza, Jaipur', sub: 'Residency night', kind: 'Clip', dur: '0:40', views: '292', date: '2023', tags: 'Bollywood club night', bpm: 126 }
];

// YouTube Shorts. tag: club | wedding | show (the filter chips use it).
// views (optional): the same reel's view count on Instagram, e.g. views: '24.5K'. It shows
// as a play-count badge on the card, like the Instagram grid.
export const REELS = [
  { id: 'rXW66AZwC5Q', t: 'Showreel at Kingsman', where: 'Jaipur', tag: 'club' },
  { id: 'ntpx94vQV4o', t: 'Live at Club HOP Noir', where: 'Jaipur', tag: 'club' },
  { id: 'HpqlDPtjKIs', t: 'Big fat Indian wedding', where: 'Thailand', tag: 'wedding' },
  { id: 'enGX8ojIyZ8', t: 'Tum Ho Toh, Saiyaara vibe', where: 'Club HOP Noir, Jaipur', tag: 'club' },
  { id: 'nsnO2bVReW0', t: 'Live at Club B12', where: 'Jodhpur', tag: 'club' },
  { id: 'Ooz-1YG8Uok', t: 'AIIMS Jodhpur show', where: 'Jodhpur', tag: 'show' },
  { id: 'kmUgY_OBGGk', t: 'Big fat Indian wedding', where: 'Goa', tag: 'wedding' },
  { id: 'prvQh1oIkJ8', t: 'Pehli Nazar Mein, PRK edit', where: 'Club Zarza, Jaipur', tag: 'club' },
  { id: 'S47cCGS6mrM', t: 'Hero Group show', where: 'Corporate night', tag: 'show' },
  { id: '8loEJq-0oGM', t: 'Movin\u2019 to the sun', where: 'Till sunrise', tag: 'club' },
  { id: 'l3yiQYbtPEA', t: 'Club Leon', where: 'Jaipur', tag: 'club' },
  { id: '32T_YS7K6B0', t: 'Club Zarza', where: 'Jaipur', tag: 'club' },
  { id: 'mgIqVLz7rkw', t: 'Jannatein Kahan', where: 'In the mix', tag: 'club' },
  { id: 'FMPGW2moHo0', t: 'Club Leon', where: 'Jaipur', tag: 'club' },
  { id: 'dHfuwe5kwKc', t: 'Mixing beats', where: 'In the mix', tag: 'club' }
];

// Event flyers, shown in the 3D flyer tunnel. img = file in img/flyers/.
export const FLYERS = [
  { img: 'saturday-showdown-nov', night: 'Saturday Showdown', venue: '', city: 'Latest night', date: 'Saturday 21 Nov 2026 · 9 PM onwards', note: 'His newest headline poster: a Saturday that runs from 9 PM till late.' },
  { img: 'bolly-room', night: 'Bolly Room', venue: 'Club B12', city: 'Jodhpur', date: '25 July 2026', note: 'A Boiler Room-style night: hip hop, EDM and techno at Hotel Rajputana Palace.' },
  { img: 'unstoppable-friday', night: 'Unstoppable Friday', venue: 'ORA', city: 'Jaipur', date: 'Friday 08.08 · 8 PM', note: 'Open till late, on the 7th floor of GT Square Mall.' },
  { img: 'rang-e-jaipur-2026', night: 'Rang E Jaipur 2026', venue: 'Hotel Maya International', city: 'Jaipur', date: '4 March 2026 · 9:15 AM', note: 'A ticketed Holi festival on MI Road, sold on District, BookMyShow and Swiggy Scene.' },
  { img: 'wild-and-crazy', night: 'Wild & Crazy Night', venue: 'Zarza 2.0', city: 'Jaipur', date: 'Thursday 11 April · 7 PM', note: 'Residency night on the 9th-floor rooftop at Dreamax Plaza.' },
  { img: 'halloween', night: 'A Halloween Night', venue: 'The Glaass House', city: 'Jaipur', date: '29 October · 9 PM', note: '#SpookySoir\u00e9e. Scary attire required at the door.' },
  { img: 'jungle-takeover', night: 'Jungle Takeover', venue: 'House of People', city: 'Jaipur', date: 'Saturday 21 March · 8 PM', note: 'A themed residency night at Hotel Las Vegas, C-Scheme.' },
  { img: 'pre-valentine', night: 'Pre Valentine', venue: 'Culture 2.0', city: 'Jaipur', date: '13 February · 7:30 PM', note: 'The night before Valentine\u2019s, on Prithviraj Road, C-Scheme.' },
  { img: 'farzi-bollywood-night', night: 'Bollywood Night', venue: 'Farzi Caf\u00e9', city: 'Jaipur', date: '19 December · 8 PM', note: 'Residency night at Radisson Jaipur City Center, MI Road.' },
  { img: 'turnt-up-thursday', night: 'Turnt Up Thursday', venue: 'Scooby Doo', city: 'Gurugram', date: '19 December · 8 PM', note: 'His Gurugram residency, on the Aravalli Way in Sector 75A.' },
  { img: 'bollywood-sunday', night: 'Bollywood Sunday', venue: 'Queen\u2019s Hub', city: 'Jaipur', date: '9 April · 7 PM', note: 'A day-and-night party at a residency club in Malviya Nagar.' },
  { img: 'showdown-saturday', night: 'Showdown Saturday', venue: 'Club B12', city: 'Jodhpur', date: '13 July · 8 PM', note: 'Saturday night headline in Jodhpur.' },
  { img: 'call-of-the-egyptians', night: 'Call of the Egyptians', venue: 'The Ankh', city: 'Jodhpur', date: 'Saturday 9 April · 7 PM', note: 'A themed night at The Ankh in Ratanada.' },
  { img: 'bolly-good-saturday', night: 'Bolly Good Saturday', venue: 'Club B12', city: 'Jodhpur', date: '12 July · 8 PM', note: 'Bollytech: Bollywood hooks over techno drums.' },
  { img: 'starstruck-thursday', night: 'Starstruck Thursday', venue: 'Genz House', city: 'Jaipur', date: '16 July · 7 PM', note: 'A rooftop Thursday from 7 PM.' },
  { img: 'wild-weekend', night: 'The Wild Weekend Night', venue: 'Zarza 2.0', city: 'Jaipur', date: 'Saturday 10 February · 7 PM', note: 'Back at Zarza for the weekend, on Sahakar Marg.' },
  { img: 'toast-to-2025', night: 'A Toast to 2025', venue: 'The Socialite', city: 'Jaipur', date: 'New Year\u2019s Eve', note: 'Ringing in 2025 on Tonk Road.' }
];

// Club residencies (the playlist). night = a night he plays there.
export const RESIDENCIES = [
  { club: 'Zarza 2.0', city: 'Jaipur', night: 'Wild & Crazy Night', reel: '32T_YS7K6B0' },
  { club: 'House of People', city: 'Jaipur', night: 'Jungle Takeover', reel: 'ntpx94vQV4o' },
  { club: 'Scooby Doo', city: 'Gurugram', night: 'Turnt Up Thursday' },
  { club: 'Farzi Caf\u00e9', city: 'Jaipur', night: 'Bollywood Night' },
  { club: 'Queen\u2019s Hub', city: 'Jaipur', night: 'Bollywood Sunday' },
  { club: 'The Glaass House', city: 'Jaipur', night: 'A Halloween Night' },
  { club: 'Millionaire Club', city: 'Jaipur', night: 'Resident DJ' },
  { club: 'Blackout', city: 'Jaipur', night: 'Resident DJ' },
  { club: 'Karma', city: 'Jaipur', night: 'Resident DJ' }
];

// Every other club he has played.
export const CLUBS = [
  ['Kingsman', 'Jaipur'], ['Club B12', 'Jodhpur'], ['Culture 2.0', 'Jaipur'], ['ORA Club', 'Jaipur'], ['The Ankh Club', 'Jodhpur'],
  ['Leon Club', 'Jaipur'], ['The Socialite', 'Jaipur'], ['Genz House', 'Jaipur'], ['Zorro Club', 'Gurugram'], ['El Dorado Sky Bar', 'Jaipur'],
  ['Aenigma Club', 'Jaipur'], ['AkhBar', 'Jaipur'], ['Baramasi', 'Jaipur'], ['Diona Kitchen & Bar', 'Jaipur'], ['Playboy Club', 'Jaipur'],
  ['Publiq Club Kitchen', 'Jaipur'], ['Ranglaar Club', 'Jaipur'], ['Roso Club', 'Jaipur'], ['Rosado Luxury Lounge', 'Jaipur'], ['Sante', 'Jaipur'],
  ['Sambre', 'Jaipur'], ['Skyloft', 'Jaipur'], ['Starlight', 'Jaipur'], ['Tokyo', 'Jaipur'], ['Up & Up Club', 'Jaipur'], ['WTF Sports Caf\u00e9', 'Jaipur']
];

// Wedding venues by city. lat/lon place the city on the radar around Jaipur.
// lab = which side of the dot the city name sits on (l, r, t, b).
export const WEDDINGS = [
  { city: 'Jaipur', lat: 26.91, lon: 75.79, lab: 'b', venues: ['ITC Rajputana', 'Jai Mahal Palace', 'The Leela Palace', 'Fairmont', 'Hilton', 'Hyatt Regency', 'Le M\u00e9ridien', 'Marriott', 'Crowne Plaza', 'The Jaibagh Palace', 'Indana Palace', 'Devi Ratn', 'Bhanwar Singh Palace', 'Ananta Spa & Resort', 'Buena Vista Luxury Garden Spa Resort', 'Nest Luxury Hotels & Resorts', 'Stardom Resort'] },
  { city: 'Pushkar', lat: 26.49, lon: 74.55, lab: 'l', venues: ['The Westin Pushkar Resort & Spa', 'Ananta Spa & Resort', 'Bhanwar Singh Palace'] },
  { city: 'Ajabgarh', lat: 27.15, lon: 76.30, lab: 't', venues: ['Ananta Spa & Resort'] },
  { city: 'Ranthambhore', lat: 26.02, lon: 76.35, lab: 'r', venues: ['Nahargarh Ranthambhore'] },
  { city: 'Udaipur', lat: 24.59, lon: 73.71, lab: 'l', venues: ['Taj Aravali Resort & Spa'] },
  { city: 'Agra', lat: 27.18, lon: 78.01, lab: 'r', venues: ['Jaypee Palace Hotel & Convention Centre'] },
  { city: 'Gurugram', lat: 28.33, lon: 77.06, lab: 'l', venues: ['Taj Damdama Lake Resort & Spa'] },
  { city: 'Faridabad', lat: 28.41, lon: 77.32, lab: 'r', venues: ['Courtyard by Marriott Aravali Resort & Spa'] },
  { city: 'Greater Noida', lat: 28.47, lon: 77.50, lab: 't', venues: ['Crowne Plaza'] },
  { city: 'Lucknow', lat: 26.85, lon: 80.95, lab: 'b', venues: ['G-Rest Hotel & Resort'] },
  { city: 'Taki', lat: 22.59, lon: 88.92, lab: 'b', venues: ['Sonar Bangla Hotel'] },
  { city: 'Goa', lat: 15.20, lon: 73.95, lab: 'r', venues: ['The St. Regis Goa Resort', 'Holiday Inn Resort'] },
  { city: 'Hua Hin', country: 'Thailand', lat: 12.57, lon: 99.96, lab: 'l', venues: ['Dusit Thani Hua Hin'] }
];

// Corporate and campus events. reel / video = a YouTube short or video from that event.
export const CORPORATE = [
  { who: 'AU Small Finance Bank', what: ['5-year celebration 2022', 'RNR Meet 2022', 'RNR Meet 2023'] },
  { who: 'Radio Mirchi', what: ['Holi event 2023', 'Dabangg event 2023'], video: 'TcyZVNSRMcs' },
  { who: 'Hero MotoCorp', what: ['Dealer meet 2022'], reel: 'S47cCGS6mrM' },
  { who: 'Ashirvad Pipes', what: ['Dealer meet 2022'] },
  { who: 'EO Jaipur', what: ['Dare event 2022'] }
];
export const COLLEGES = [
  { who: 'AIIMS Jodhpur', what: ['Annual festival 2022'], reel: 'Ooz-1YG8Uok' },
  { who: 'Manipal University Jaipur', what: ['Farewell 2023'] },
  { who: 'JECRC University', what: ['Farewell 2023'] },
  { who: 'JNU Jaipur', what: ['Farewell 2023'] },
  { who: 'Maharishi Arvind University', what: ['College festival 2023'] }
];

// Options in the booking form.
export const EVENT_TYPES = ['Wedding', 'Sangeet / Mehendi', 'Club night', 'Corporate event', 'College fest', 'Private party', 'Something else'];
