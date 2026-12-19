/* =========================================================
   WEDDING CONFIG: change every detail of the invite here.
   ---------------------------------------------------------
   Drop your files in with the same names (see IMAGE-PROMPTS.md):
     music/song.mp3            background song (starts when the envelope opens)
     video/hero.mp4            optional background video behind "Save the date"
     video/closing.mp4         optional background video behind the thank-you
     video/film.mp4            optional pre-wedding film (plays with sound)
     assets/seal.png           your wax seal (you said you will make this)
     assets/envelope-paper.jpg your envelope paper
     assets/ganesha.png        Ganesh ji artwork for the invitation page
     assets/invite-frame.png   arch / bells frame for the invitation page
     images/<name>.jpg         photos (names below)
   Anything missing falls back to the built-in artwork or a placeholder.
   ========================================================= */
(function () {
  const U = (id, w) => `https://images.unsplash.com/photo-${id}?w=${w || 1600}&q=80&auto=format&fit=crop`;
  const P = (name, fallback) => ({ src: `images/${name}.jpg`, fallback });
  const DECOR = 'assets/decor/';

  window.WEDDING = {
    couple: {
      groom: 'Vishal',
      bride: 'Shrashti',
      initials: ['V', 'S'],
      hashtag: '#VishalWedsShrashti'
    },

    // Countdown runs live from the visitor's current time to this moment
    weddingDate: '2027-02-11T20:00:00+05:30',
    dateDays: 'Wednesday & Thursday',
    dateText: '10 · 11 February 2027',
    city: 'Udaipur, Rajasthan',

    invocation: {
      title: '|| Om Shree Ganeshaya Namah ||',
      // '·' marks where a verse line may break on phones
      shloka: 'मङ्गलम् भगवान विष्णुः · मङ्गलम् गरुडध्वजः ।\nमङ्गलम् पुण्डरी काक्षः · मङ्गलाय तनो हरिः ।।',
      roman: 'Mangalam Bhagwan Vishnu · Mangalam Garudadhwajah\nMangalam Pundarikakshah · Mangalaya Tano Harih'
    },

    inviteLine: 'Together with our families, we request the honour of your gracious presence on the wedding celebrations of',

    families: {
      groom: { relation: 'S/o', parents: 'Mr. Vikram & Mrs. Neelam Malhotra', elders: 'Grandson of Shri Harish Chandra & Smt. Savitri Devi Malhotra' },
      bride: { relation: 'D/o', parents: 'Mr. Rajesh & Mrs. Sunita Sharma', elders: 'Granddaughter of Late Shri Mohan Lal & Smt. Kamla Devi Sharma' }
    },

    venue: {
      name: 'Rajmahal Gardens',
      address: 'Lake Pichola Road, Udaipur, Rajasthan 313001',
      mapQuery: 'Lake Pichola, Udaipur',
      directions: 'https://maps.google.com/?q=Lake+Pichola+Udaipur'
    },

    music: 'music/song.mp3',
    // intro: the envelope-opening film shown first (portrait 9:16). Remove it to use the built-in envelope.
    // introWide (optional): a 16:9 version used on laptops/desktops.
    video: { intro: 'video/intro.mp4', introPoster: 'video/intro-poster.jpg', introWide: 'video/intro-wide.mp4', hero: 'video/hero.mp4', closing: 'video/closing.mp4', film: 'video/film.mp4' },

    // RSVP is sent to this WhatsApp number (country code, no +)
    rsvpWhatsApp: '919800000000',
    rsvpBy: '25th January 2027',

    assets: {
      seal:   { src: 'assets/seal.png' },
      paper:  { src: 'assets/envelope-paper.jpg', fallback: DECOR + 'envelope-paper.jpg' },
      liner:  { src: 'assets/envelope-liner.jpg', fallback: DECOR + 'envelope-liner.jpg' },
      ganesha:{ src: 'assets/ganesha.png' },
      frame:  { src: 'assets/invite-frame.png' }
    },

    photos: {
      hero:    P('hero-bg', DECOR + 'udaipur-city-palace.jpg'),
      venue:   P('venue', DECOR + 'jag-mandir-painting.jpg'),
      filmPoster: P('film-poster', U('1615966650071-855b15f29ad1', 2000))
    },

    events: [
      { name: 'Haldi', tag: 'A splash of sunshine', date: 'Wednesday, 10 Feb', time: '10:00 AM onwards', venue: 'The Courtyard', dress: 'Yellow & white', swatch: ['#F2C94C', '#FFF6E0'], photo: P('event-haldi', U('1617627143750-d86bc21e42bb', 1200)) },
      { name: 'Mehendi', tag: 'Henna, dholak & folk songs', date: 'Wednesday, 10 Feb', time: '3:00 PM onwards', venue: 'Lakeside Lawns', dress: 'Pastel pink & green', swatch: ['#F2C4CD', '#B9C9A3'], photo: P('event-mehendi', U('1597157639073-69284dc0fdaf', 1200)) },
      { name: 'Sangeet', tag: 'An evening of music', date: 'Wednesday, 10 Feb', time: '7:30 PM onwards', venue: 'Durbar Hall', dress: 'Indo-western glam', swatch: ['#B8924A', '#7A2E3A'], photo: P('event-sangeet', U('1610173826608-bd1f53a52db1', 1200)) },
      { name: 'Shubh Vivah', tag: 'The sacred vows', date: 'Thursday, 11 Feb', time: 'Baraat 6 PM · Pheras 8 PM', venue: 'The Mandap', dress: 'Traditional Indian', swatch: ['#A3213B', '#F6EDE1'], photo: P('event-wedding', U('1587271636175-90d58cdad458', 1200)) },
      { name: 'Reception', tag: 'Dinner under the stars', date: 'Thursday, 11 Feb', time: '9:30 PM onwards', venue: 'Palace Terrace', dress: 'Ivory & pastels', swatch: ['#F6EDE1', '#E9B8C0'], photo: P('event-reception', U('1587271407850-8d438ca9fdf2', 1200)) }
    ],

    // Pre-wedding shoot: 7 photos (the first one becomes the big centre frame)
    preWedding: [
      P('prewed-1', U('1532712938310-34cb3982ef74', 2000)),
      P('prewed-2', U('1615966650071-855b15f29ad1', 900)),
      P('prewed-3', U('1520854221256-17451cc331bf', 900)),
      P('prewed-4', U('1516589178581-6cd7833ae3b2', 900)),
      P('prewed-5', U('1621621667797-e06afc217fb0', 900)),
      P('prewed-6', U('1606800052052-a08af7148866', 900)),
      P('prewed-7', U('1630526720753-aa4e71acf67d', 900))
    ],

    // Memories: his and her photos (no captions, just the pictures)
    memories: {
      his: [
        P('his-1', U('1600091166971-7f9faad6c1e2', 800)), P('his-2', U('1630526720753-aa4e71acf67d', 800)),
        P('his-3', U('1610173826608-bd1f53a52db1', 800)), P('his-4', U('1606800052052-a08af7148866', 800)),
        P('his-5', U('1520854221256-17451cc331bf', 800)), P('his-6', U('1516589178581-6cd7833ae3b2', 800))
      ],
      her: [
        P('her-1', U('1617627143750-d86bc21e42bb', 800)), P('her-2', U('1623091411395-09e79fdbfcf3', 800)),
        P('her-3', U('1610030469983-98e550d6193c', 800)), P('her-4', U('1525258946800-98cfd641d0de', 800)),
        P('her-5', U('1563241527-3004b7be0ffd', 800)), P('her-6', U('1597157639073-69284dc0fdaf', 800))
      ]
    },

    gallery: [
      P('gallery-1', U('1610173826608-bd1f53a52db1', 1200)), P('gallery-2', U('1587271636175-90d58cdad458', 1200)),
      P('gallery-3', U('1617627143750-d86bc21e42bb', 1200)), P('gallery-4', U('1597157639073-69284dc0fdaf', 1200)),
      P('gallery-5', U('1587271407850-8d438ca9fdf2', 1200)), P('gallery-6', U('1630526720753-aa4e71acf67d', 1200)),
      P('gallery-7', U('1615966650071-855b15f29ad1', 1200)), P('gallery-8', U('1523438885200-e635ba2c371e', 1200))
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
