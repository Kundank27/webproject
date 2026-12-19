/* =========================================================
   WEDDING CONFIG: change every detail of the invite here.
   ---------------------------------------------------------
   FILES (just drop them in, same names):
     music/song.mp3          background song (starts when the envelope opens)
     video/hero.mp4          optional silent loop behind the names
     video/invite.mp4        optional loop behind the invitation text
     video/closing.mp4       optional loop behind the thank-you
     video/film.mp4          optional pre-wedding film (plays with sound)
     assets/envelope-paper.jpg, assets/envelope-liner.jpg,
     assets/seal.png, assets/flowers-1.png, assets/flowers-2.png,
     assets/card-paper.jpg   envelope artwork (see IMAGE-PROMPTS.md)
     images/<name>.jpg       photos (names below)
   Anything missing falls back to a placeholder automatically.
   ========================================================= */
(function () {
  const U = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w || 1600}&q=80&auto=format&fit=crop`;
  const P = (name, id, w) => ({ src: `images/${name}.jpg`, fallback: U(id, w) });

  window.WEDDING = {
    couple: {
      groom: 'Vishal',
      bride: 'Shrashti',
      initials: ['V', 'S'],               // on the wax seal (if no seal image)
      hashtag: '#VishalWedsShrashti'
    },

    // Countdown runs live from the visitor's current time to this moment
    weddingDate: '2027-02-11T20:00:00+05:30',
    dateDays: 'Wednesday & Thursday',
    dateText: '10 · 11 February 2027',
    dateShort: '10.11.02.27',
    city: 'Udaipur, Rajasthan',

    invocation: {
      title: '॥ श्री गणेशाय नमः ॥',
      shloka: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥'
    },

    families: {
      blessings: 'With the heavenly blessings of Smt. Savitri Devi & Late Shri Harish Chandra Malhotra and Smt. Kamla Devi & Late Shri Mohan Lal Sharma',
      groom: { label: 'Son of', parents: 'Mrs. Neelam & Mr. Vikram Malhotra' },
      bride: { label: 'Daughter of', parents: 'Mrs. Sunita & Mr. Rajesh Sharma' }
    },

    venue: {
      name: 'Rajmahal Gardens',
      address: 'Lake Pichola Road, Udaipur, Rajasthan 313001',
      mapQuery: 'Lake Pichola, Udaipur',
      directions: 'https://maps.google.com/?q=Lake+Pichola+Udaipur'
    },

    music: 'music/song.mp3',
    // Videos: background loops (silent) + the pre-wedding film (with sound)
    video: { hero: 'video/hero.mp4', invite: 'video/invite.mp4', closing: 'video/closing.mp4', film: 'video/film.mp4' },

    // RSVP is sent to this WhatsApp number (country code, no +)
    rsvpWhatsApp: '919800000000',
    rsvpBy: '25th January 2027',

    assets: {
      paper:   { src: 'assets/envelope-paper.jpg' },
      liner:   { src: 'assets/envelope-liner.jpg', fallback: U('1462275646964-a0e3386b89fa', 1800) },
      seal:    { src: 'assets/seal.png' },
      flowers1:{ src: 'assets/flowers-1.png', fallback: U('1462275646964-a0e3386b89fa', 1000) },
      flowers2:{ src: 'assets/flowers-2.png', fallback: U('1462275646964-a0e3386b89fa', 1000) },
      card:    { src: 'assets/card-paper.jpg' }
    },

    photos: {
      hero:      P('hero', '1630526720753-aa4e71acf67d', 2200),
      invite:    P('invite-bg', '1519741497674-611481863552', 2000),
      filmPoster:P('film-poster', '1615966650071-855b15f29ad1', 2000),
      venue:     P('venue', '1587271407850-8d438ca9fdf2', 1800),
      closing:   P('closing', '1615966650071-855b15f29ad1', 2200)
    },

    events: [
      { key: 'haldi', name: 'Haldi', tag: 'A splash of sunshine', date: 'Wednesday, 10 Feb', time: '10:00 AM onwards', venue: 'The Courtyard', dress: 'Yellow & white', swatch: ['#F2C94C', '#FFF6E0'], photo: P('event-haldi', '1617627143750-d86bc21e42bb', 2000) },
      { key: 'mehendi', name: 'Mehendi', tag: 'Henna, dholak & folk songs', date: 'Wednesday, 10 Feb', time: '3:00 PM onwards', venue: 'Lakeside Lawns', dress: 'Pastel pink & blue', swatch: ['#E7B7C0', '#A9C2DE'], photo: P('event-mehendi', '1597157639073-69284dc0fdaf', 2000) },
      { key: 'sangeet', name: 'Sangeet', tag: 'An evening of music', date: 'Wednesday, 10 Feb', time: '7:30 PM onwards', venue: 'Durbar Hall', dress: 'Indo-western glam', swatch: ['#1C2B45', '#CDAE76'], photo: P('event-sangeet', '1621621667797-e06afc217fb0', 2000) },
      { key: 'wedding', name: 'Shubh Vivah', tag: 'The sacred vows', date: 'Thursday, 11 Feb', time: 'Baraat 6:00 PM · Pheras 8:00 PM', venue: 'The Mandap, Rajmahal Gardens', dress: 'Traditional Indian', swatch: ['#C98393', '#F6EFE6'], photo: P('event-wedding', '1587271636175-90d58cdad458', 2000) },
      { key: 'reception', name: 'Reception', tag: 'Dinner under the stars', date: 'Thursday, 11 Feb', time: 'Dinner 9:30 PM onwards', venue: 'Palace Terrace', dress: 'Black tie / Ivory', swatch: ['#0B1220', '#F6EFE6'], photo: P('event-reception', '1469371670807-013ccf25f16a', 2000) }
    ],

    // Pre-wedding shoot: 7 photos (the first one is the big centre frame)
    preWedding: [
      P('prewed-1', '1532712938310-34cb3982ef74', 2000),
      P('prewed-2', '1615966650071-855b15f29ad1', 900),
      P('prewed-3', '1520854221256-17451cc331bf', 900),
      P('prewed-4', '1516589178581-6cd7833ae3b2', 900),
      P('prewed-5', '1621621667797-e06afc217fb0', 900),
      P('prewed-6', '1606800052052-a08af7148866', 900),
      P('prewed-7', '1630526720753-aa4e71acf67d', 900)
    ],

    // Memories: his and her photos (no captions, just the pictures)
    memories: {
      his: [
        P('his-1', '1600091166971-7f9faad6c1e2', 800),
        P('his-2', '1630526720753-aa4e71acf67d', 800),
        P('his-3', '1610173826608-bd1f53a52db1', 800),
        P('his-4', '1606800052052-a08af7148866', 800),
        P('his-5', '1520854221256-17451cc331bf', 800),
        P('his-6', '1516589178581-6cd7833ae3b2', 800)
      ],
      her: [
        P('her-1', '1617627143750-d86bc21e42bb', 800),
        P('her-2', '1623091411395-09e79fdbfcf3', 800),
        P('her-3', '1610030469983-98e550d6193c', 800),
        P('her-4', '1525258946800-98cfd641d0de', 800),
        P('her-5', '1563241527-3004b7be0ffd', 800),
        P('her-6', '1597157639073-69284dc0fdaf', 800)
      ]
    },

    gallery: [
      P('gallery-1', '1610173826608-bd1f53a52db1', 1200),
      P('gallery-2', '1587271636175-90d58cdad458', 1200),
      P('gallery-3', '1617627143750-d86bc21e42bb', 1200),
      P('gallery-4', '1597157639073-69284dc0fdaf', 1200),
      P('gallery-5', '1587271407850-8d438ca9fdf2', 1200),
      P('gallery-6', '1630526720753-aa4e71acf67d', 1200),
      P('gallery-7', '1615966650071-855b15f29ad1', 1200),
      P('gallery-8', '1523438885200-e635ba2c371e', 1200)
    ],

    blessings: [
      { name: 'Dadi ji', text: 'May your home always be full of laughter, good food and each other. Sada suhagan raho.' },
      { name: 'Rohan bhaiya', text: 'Finally someone who can handle his terrible jokes. Welcome to the family, Shrashti!' },
      { name: 'Meera & Kunal', text: 'Wishing you a love that grows deeper with every sunrise. Cannot wait to dance at the sangeet!' }
    ],

    closing: {
      message: 'Your presence is the greatest blessing we could ask for. Come, be a part of our forever.',
      from: 'With love, the Malhotra & Sharma families'
    }
  };
})();
