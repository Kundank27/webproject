/* =========================================================
   WEDDING CONFIG — change everything about the invite here.
   ---------------------------------------------------------
   PHOTOS: every photo has `src` (your file in /images) and
   `fallback` (a placeholder). Drop a file into /images with
   the same name and it replaces the placeholder automatically.
   See IMAGE-PROMPTS.md for what each image should look like.

   SONG: put your song at music/song.mp3 (or change the path).
   ========================================================= */
window.WEDDING = {
  couple: {
    bride: 'Shrashti',
    groom: 'Vishal',
    initials: ['V', 'S'],          // shown on the wax seal
    hashtag: '#VishalWedsShrashti',
    tagline: 'Two hearts, one forever'
  },

  // ISO date-time of the main ceremony (used by the countdown)
  weddingDate: '2027-02-11T20:00:00+05:30',
  dateText: '10th & 11th February 2027',
  city: 'Udaipur, Rajasthan',

  invocation: {
    hindi: '॥ श्री गणेशाय नमः ॥',
    shloka: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'
  },

  families: {
    bride: {
      side: "The Bride's Family",
      parents: 'Mrs. Sunita & Mr. Rajesh Sharma',
      grandparents: 'Smt. Kamla Devi & Late Shri Mohan Lal Sharma',
      note: 'Daughter of'
    },
    groom: {
      side: "The Groom's Family",
      parents: 'Mrs. Neelam & Mr. Vikram Malhotra',
      grandparents: 'Smt. Savitri & Shri Harish Chandra Malhotra',
      note: 'Son of'
    }
  },

  venue: {
    name: 'Rajmahal Gardens',
    address: 'Lake Pichola Road, Udaipur, Rajasthan 313001',
    mapQuery: 'Lake Pichola, Udaipur',
    directions: 'https://maps.google.com/?q=Lake+Pichola+Udaipur'
  },

  music: {
    src: 'music/song.mp3',
    title: 'Our song'
  },

  // RSVP answers are sent to this WhatsApp number (country code, no +)
  rsvpWhatsApp: '919800000000',
  rsvpBy: '25th January 2027',

  photos: {
    envelopeHeart: { src: 'images/envelope-heart.jpg', fallback: 'https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?w=700&q=80&auto=format&fit=crop' },
    hero:          { src: 'images/hero-couple.jpg',    fallback: 'https://images.unsplash.com/photo-1610173826608-bd1f53a52db1?w=1400&q=80&auto=format&fit=crop' },
    bride:         { src: 'images/bride-portrait.jpg', fallback: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=700&q=80&auto=format&fit=crop' },
    groom:         { src: 'images/groom-portrait.jpg', fallback: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?w=700&q=80&auto=format&fit=crop' },
    venue:         { src: 'images/venue.jpg',          fallback: 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=1400&q=80&auto=format&fit=crop' },
    closing:       { src: 'images/closing.jpg',        fallback: 'https://images.unsplash.com/photo-1615966650071-855b15f29ad1?w=1600&q=80&auto=format&fit=crop' }
  },

  story: [
    { year: '2019', title: 'The first hello', text: 'A borrowed umbrella outside the college library in Pune. He never got it back, and she never let him forget it.', photo: { src: 'images/story-1.jpg', fallback: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=700&q=80&auto=format&fit=crop' } },
    { year: '2021', title: 'Long-distance chai', text: 'Bengaluru and Delhi, 2,100 km apart. Video calls at midnight, the same chai recipe in two different kitchens.', photo: { src: 'images/story-2.jpg', fallback: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=700&q=80&auto=format&fit=crop' } },
    { year: '2024', title: 'The question', text: 'On a quiet ghat in Varanasi at sunrise, with a ring hidden in a box of kaju katli. She said yes before he finished.', photo: { src: 'images/story-3.jpg', fallback: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=700&q=80&auto=format&fit=crop' } },
    { year: '2027', title: 'Forever begins', text: 'Two families, one celebration, and a lifetime of borrowed umbrellas. We cannot wait to have you there.', photo: { src: 'images/story-4.jpg', fallback: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=700&q=80&auto=format&fit=crop' } }
  ],

  preWedding: [
    { caption: 'Golden hour, Udaipur', photo: { src: 'images/prewed-1.jpg', fallback: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=1200&q=80&auto=format&fit=crop' } },
    { caption: 'A dance by the lake', photo: { src: 'images/prewed-2.jpg', fallback: 'https://images.unsplash.com/photo-1615966650071-855b15f29ad1?w=1200&q=80&auto=format&fit=crop' } },
    { caption: 'Holding on', photo: { src: 'images/prewed-3.jpg', fallback: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=1200&q=80&auto=format&fit=crop' } },
    { caption: 'Flowers for her', photo: { src: 'images/prewed-4.jpg', fallback: 'https://images.unsplash.com/photo-1621621667797-e06afc217fb0?w=1200&q=80&auto=format&fit=crop' } },
    { caption: 'On top of the world', photo: { src: 'images/prewed-5.jpg', fallback: 'https://images.unsplash.com/photo-1604017011826-d3b4c23f8914?w=1200&q=80&auto=format&fit=crop' } },
    { caption: 'Our little heart', photo: { src: 'images/prewed-6.jpg', fallback: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=1200&q=80&auto=format&fit=crop' } }
  ],

  events: [
    { key: 'haldi', name: 'Haldi', tag: 'A splash of sunshine', date: 'Wednesday, 10 Feb 2027', time: '10:00 AM onwards', venue: 'Courtyard, Rajmahal Gardens', text: 'Turmeric, marigolds and a lot of laughter as both families bless the couple.', dress: 'Yellow & white', swatch: ['#E9C46A', '#F6F1E8', '#B7A58B'] },
    { key: 'mehendi', name: 'Mehendi', tag: 'Henna & folk songs', date: 'Wednesday, 10 Feb 2027', time: '3:00 PM onwards', venue: 'Lakeside Lawns', text: 'Intricate henna, dholak beats and the search for the groom\'s name hidden in her mehendi.', dress: 'Shades of green', swatch: ['#65734A', '#8E9B6D', '#D9CBB6'] },
    { key: 'sangeet', name: 'Sangeet', tag: 'An evening of music', date: 'Wednesday, 10 Feb 2027', time: '7:30 PM onwards', venue: 'Durbar Hall', text: 'Family performances, a dance-off between the two sides and a dance floor that stays open late.', dress: 'Indo-western glam', swatch: ['#34452C', '#B7A58B', '#7A2E3A'] },
    { key: 'wedding', name: 'Shubh Vivah', tag: 'The sacred vows', date: 'Thursday, 11 Feb 2027', time: 'Baraat 6:00 PM · Pheras 8:00 PM', venue: 'Mandap, Rajmahal Gardens', text: 'The baraat arrives, the varmala is exchanged and seven pheras around the sacred fire.', dress: 'Traditional Indian', swatch: ['#9B2335', '#B7A58B', '#F6F1E8'] },
    { key: 'reception', name: 'Reception', tag: 'Dinner under the stars', date: 'Thursday, 11 Feb 2027', time: 'Dinner 9:30 PM onwards', venue: 'Palace Terrace', text: 'Dinner, toasts and the first dance of Mr. & Mrs. Malhotra.', dress: 'Black tie / Ivory', swatch: ['#1F2A1C', '#F6F1E8', '#B7A58B'] }
  ],

  // "Memories" — childhood & growing-up photos of each of them
  memories: {
    her: [
      { caption: 'Age 4, first Diwali saree', photo: { src: 'images/her-1.jpg', fallback: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'School annual day star', photo: { src: 'images/her-2.jpg', fallback: 'https://images.unsplash.com/photo-1623091411395-09e79fdbfcf3?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'Graduation, finally!', photo: { src: 'images/her-3.jpg', fallback: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'Her happy place', photo: { src: 'images/her-4.jpg', fallback: 'https://images.unsplash.com/photo-1525258946800-98cfd641d0de?w=600&q=80&auto=format&fit=crop' } }
    ],
    him: [
      { caption: 'Cricket-obsessed since 6', photo: { src: 'images/him-1.jpg', fallback: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'The awkward teenage years', photo: { src: 'images/him-2.jpg', fallback: 'https://images.unsplash.com/photo-1600091166971-7f9faad6c1e2?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'First job, first suit', photo: { src: 'images/him-3.jpg', fallback: 'https://images.unsplash.com/photo-1606216794074-735e91aa2c92?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'Road trips forever', photo: { src: 'images/him-4.jpg', fallback: 'https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=600&q=80&auto=format&fit=crop' } }
    ],
    us: [
      { caption: 'Our first photo together', photo: { src: 'images/us-1.jpg', fallback: 'https://images.unsplash.com/photo-1520854221256-17451cc331bf?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'Holi, chaos, love', photo: { src: 'images/us-2.jpg', fallback: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'The ring!', photo: { src: 'images/us-3.jpg', fallback: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=600&q=80&auto=format&fit=crop' } },
      { caption: 'Roka day', photo: { src: 'images/us-4.jpg', fallback: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?w=600&q=80&auto=format&fit=crop' } }
    ]
  },

  gallery: [
    { src: 'images/gallery-1.jpg', fallback: 'https://images.unsplash.com/photo-1610173826608-bd1f53a52db1?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-2.jpg', fallback: 'https://images.unsplash.com/photo-1597157639073-69284dc0fdaf?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-3.jpg', fallback: 'https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-4.jpg', fallback: 'https://images.unsplash.com/photo-1621621667797-e06afc217fb0?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-5.jpg', fallback: 'https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-6.jpg', fallback: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-7.jpg', fallback: 'https://images.unsplash.com/photo-1615966650071-855b15f29ad1?w=1000&q=80&auto=format&fit=crop' },
    { src: 'images/gallery-8.jpg', fallback: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1000&q=80&auto=format&fit=crop' }
  ],

  blessings: [
    { name: 'Dadi ji', text: 'May your home always be full of laughter, good food and each other. Sada suhagan raho.' },
    { name: 'Rohan bhaiya', text: 'Finally someone who can handle his terrible jokes. Welcome to the family, Shrashti!' },
    { name: 'Meera & Kunal', text: 'Wishing you a love that grows deeper with every sunrise. Can\'t wait to dance at the sangeet!' }
  ],

  closing: {
    message: 'Your presence is the greatest blessing we could ask for. Come, be a part of our forever.',
    from: 'With love, the Sharma & Malhotra families'
  }
};
