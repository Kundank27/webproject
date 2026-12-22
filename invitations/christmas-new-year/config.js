/* =====================================================================
   ✏️  EDIT THE INVITATION HERE: text, dates, venue, host number, photos.
   ---------------------------------------------------------------------
   • Change the event:    eventType below ('office' | 'family' | 'society' | 'newyear')
                          or preview any type with ?type=newyear in the URL.
   • Personal link:       add ?name=Rahul to the link you send each guest.
   • Skip the intro:      ?open (handy for screenshots).
   ===================================================================== */
window.INVITE = {
  eventType: 'office',

  // 👉 Host's WhatsApp number for RSVPs: country code + number, digits only (e.g. 919876543210)
  hostWhatsApp: '91XXXXXXXXXX',

  timeZone: 'Asia/Kolkata',
  rsvpBy: '23 December',

  // 👉 Venue. For the map: Google Maps → Share → Embed a map → copy only the src="…" link.
  venue: {
    name: 'The Glasshouse, Hotel Aurum',
    address: '12 Janpath Road, Connaught Place, New Delhi 110001',
    note: 'Complimentary valet at Gate 2. Follow the fairy lights.',
    mapEmbed: 'https://www.google.com/maps?q=Connaught+Place,+New+Delhi&output=embed',
  },

  // 👉 Song: music/song.mp3 (“Merry Christmas” by atlasaudio). To change it, replace that file.
  //    Empty, or the file is missing = built-in music box (“Silent Night”, public domain).
  //    Starts only when the guest taps the globe, and loops.
  music: 'music/song.mp3',

  // 👉 Gallery photos (in img/). Captions are handwritten on the polaroids.
  gallery: [
    { src: 'img/together.jpg',       alt: 'Two people decorating a Christmas tree at night', caption: 'Decorating the tree, together' },
    { src: 'img/tree-lights.jpg',    alt: 'Close-up of a Christmas tree glowing with lights', caption: 'The night the lights came on' },
    { src: 'img/gifts.jpg',          alt: 'Wrapped gifts with gold ribbon',                  caption: 'Secret Santa, last year' },
    { src: 'img/sparklers.jpg',      alt: 'Sparklers held up against the evening sky',       caption: 'Sparklers at midnight' },
    { src: 'img/candy-canes.jpg',    alt: 'Candy canes, pine cones and lights on a table',   caption: 'Too many candy canes' },
    { src: 'img/stockings.jpg',      alt: 'Stockings hung near a decorated tree',            caption: 'Stockings, all in a row' },
    { src: 'img/wrapping.jpg',       alt: 'Hands holding a gift wrapped with a red ribbon',  caption: 'Wrapped with love' },
    { src: 'img/decorated-tree.jpg', alt: 'A Christmas tree full of red ornaments',          caption: 'Our favourite corner' },
  ],

  secretSanta: {
    enabled: true,
    // 👉 Gift budget: guests in India see the rupee price, guests anywhere else the dollar price.
    budget: { india: '₹1,000', world: '$25' },
    intro: 'Every name goes into a hat. You draw one, and for one evening you get to make someone feel truly seen.',
    rules: [
      'Draw your Secret Santa name by 19 December.',
      'Keep it a secret. Yes, even from your work bestie.',
      'Thoughtful beats expensive. Stay within the budget.',
      'Wrap it, write their name on the tag, bring it along.',
      'We open gifts together after dinner, so the joy is shared.',
    ],
  },

  foodOptions: ['Vegetarian', 'Non-vegetarian', 'Jain', 'Vegan'],

  credit: { text: 'Invitation crafted by', name: 'KAIRO', url: 'https://kairo-webs.github.io/' },

  /* Each event type tells its own story. Edit the one you use.
     date/end: ISO time with the time-zone offset (+05:30 = India).
     title: wrap a word in *stars* to make it gold italic.
     agenda icons: arrive | dinner | games | gift | photo | spark | music */
  events: {
    office: {
      kicker: 'Office Christmas Party',
      title: 'An Evening of *Warm* Lights',
      host: 'Northstar & Co.',
      hostLine: 'Hosted with love by the Northstar & Co. family',
      date: '2026-12-24T19:00:00+05:30', end: '2026-12-24T23:30:00+05:30',
      countdownCaption: 'until we’re all under one roof again',
      cardFront: 'A little note, just for you',
      letter: [
        'This year asked a lot of every one of us, and you showed up, again and again. For the deadlines you carried, the colleagues you quietly helped, and the ideas you were brave enough to share: thank you.',
        'Before the calendar turns, we’d love to say it properly, with good food, warm lights, silly games and everyone in one room. It simply won’t feel like Christmas without you.',
      ],
      seatLine: 'There’s a place card at our table with your name on it.',
      signoff: 'With gratitude, and a little glitter,',
      signature: 'Ananya & the Northstar team',
      dress: 'Christmas red & green', dressNote: 'Optional, but sparkle is always welcome',
      agenda: [
        { time: '7:00 PM',  icon: 'arrive', title: 'Arrival & welcome drinks', text: 'Hot cocoa, mulled punch and a proper hello at the door.' },
        { time: '7:45 PM',  icon: 'dinner', title: 'Christmas dinner',         text: 'One long table, a warm feast, and no talk of work. Promise.' },
        { time: '9:00 PM',  icon: 'games',  title: 'Games & awards',           text: 'Tambola, carols and the year’s most ridiculous office awards.' },
        { time: '10:00 PM', icon: 'gift',   title: 'Secret Santa',             text: 'The moment we find out who really knows us.' },
        { time: '10:45 PM', icon: 'photo',  title: 'Photos & goodbyes',        text: 'One last group photo, so we remember this one forever.' },
      ],
      galleryTitle: 'Moments we still <em>smile</em> about',
      closing: 'Whatever this year held for you, we’re grateful it brought you to us.',
      santa: true,
    },
    family: {
      kicker: 'Christmas Dinner',
      title: 'Come *Home* for Christmas',
      host: 'The Mehra Family',
      hostLine: 'With love, from the Mehra family',
      date: '2026-12-25T19:30:00+05:30', end: '2026-12-25T23:30:00+05:30',
      countdownCaption: 'until the table is full again',
      cardFront: 'From our home to your heart',
      letter: [
        'Some of us travelled far this year. Some of us grew up a little. And all of us missed each other more than we ever said out loud.',
        'So this Christmas we’re cooking far too much food, pulling out the old photo albums and keeping your favourite seat warm. Come as you are. Stay as long as you like.',
      ],
      seatLine: 'Your favourite seat is already saved.',
      signoff: 'With all our love,',
      signature: 'Mumma, Papa & the Mehras',
      dress: 'Cosy & festive', dressNote: 'Ugly Christmas sweaters get extra dessert',
      agenda: [
        { time: '7:30 PM',  icon: 'arrive', title: 'Hugs at the door',     text: 'Coats off, shoes off, mulled drinks in hand.' },
        { time: '8:00 PM',  icon: 'dinner', title: 'Christmas dinner',     text: 'Nani’s recipes, and second helpings for everyone.' },
        { time: '9:15 PM',  icon: 'games',  title: 'Family games',         text: 'Dumb charades, old stories and far too much laughing.' },
        { time: '10:00 PM', icon: 'gift',   title: 'Gifts under the tree', text: 'Little surprises, and the kids go first.' },
        { time: '10:45 PM', icon: 'photo',  title: 'The family photo',     text: 'Everyone in. Even the ones who hate photos.' },
      ],
      galleryTitle: 'The Christmases that <em>made</em> us',
      closing: 'Wherever life takes you, there will always be a place for you at our table.',
      santa: true,
    },
    society: {
      kicker: 'Society Christmas Celebration',
      title: 'A *Winter* Carnival for Neighbours',
      host: 'Green Meadows RWA',
      hostLine: 'Hosted by the Green Meadows Residents’ Welfare Association',
      date: '2026-12-25T17:30:00+05:30', end: '2026-12-25T21:30:00+05:30',
      countdownCaption: 'until the courtyard lights up',
      cardFront: 'For every family behind every door',
      letter: [
        'Behind every door in our society there is a story: new babies, new jobs, first homes, long goodbyes. This Christmas, we want to celebrate all of them together.',
        'Bring the kids, bring the grandparents, bring a dish from your kitchen. The courtyard will be glowing, the carols will be off-key, and the evening will be ours.',
      ],
      seatLine: 'The courtyard won’t feel complete without your family.',
      signoff: 'Warmly,',
      signature: 'Your neighbours at Green Meadows',
      dress: 'Red, green or white', dressNote: 'Santa hats on kids, highly encouraged',
      agenda: [
        { time: '5:30 PM', icon: 'spark',  title: 'Lighting of the tree',    text: 'The oldest and youngest residents switch it on together.' },
        { time: '6:00 PM', icon: 'games',  title: 'Kids’ carnival & carols', text: 'Games, face painting and our society choir.' },
        { time: '7:15 PM', icon: 'dinner', title: 'Community potluck',       text: 'A table of dishes from every home in the society.' },
        { time: '8:15 PM', icon: 'gift',   title: 'Santa’s visit',           text: 'A sack of surprises for every child.' },
        { time: '9:00 PM', icon: 'photo',  title: 'The big courtyard photo', text: 'All of us, one frame, one very big family.' },
      ],
      galleryTitle: 'Our society, at its <em>warmest</em>',
      closing: 'A society is just buildings. Neighbours are what make it home.',
      santa: true,
    },
    newyear: {
      kicker: 'New Year’s Eve Party',
      title: 'Goodbye 2026, *Hello* 2027',
      host: 'Kabir & Meera',
      hostLine: 'Hosted by Kabir & Meera',
      date: '2026-12-31T20:00:00+05:30', end: '2027-01-01T01:30:00+05:30',
      countdownCaption: 'until we raise a toast to new beginnings',
      cardFront: 'Before the clock strikes twelve',
      letter: [
        'This year had its highs and its hard days, and you were there for both. The late-night texts, the silly reels, the “I’m here” when it mattered.',
        'So let’s send 2026 off properly: music, gold, a little dancing and a countdown we’ll shout together. Bring your best wish for 2027. We’re bringing the confetti.',
      ],
      seatLine: 'Midnight won’t be the same without you.',
      signoff: 'Cheers to you,',
      signature: 'Kabir & Meera',
      dress: 'Black & gold', dressNote: 'Sequins absolutely welcome',
      agenda: [
        { time: '8:00 PM',  icon: 'arrive', title: 'Welcome & mocktails', text: 'Golden drinks, warm hugs and a photo wall.' },
        { time: '9:00 PM',  icon: 'dinner', title: 'Dinner',              text: 'A late, lovely feast to fuel the dancing.' },
        { time: '10:15 PM', icon: 'music',  title: 'Music & dance floor', text: 'Your requests, our playlist, no excuses.' },
        { time: '11:30 PM', icon: 'gift',   title: 'Wishes for 2027',     text: 'Write a wish, seal it, open it next December.' },
        { time: '11:59 PM', icon: 'spark',  title: 'The countdown',       text: 'Ten seconds, one room, a whole new year.' },
      ],
      galleryTitle: 'The year in <em>golden</em> moments',
      closing: 'Thank you for being part of our 2026. Let’s write 2027 together.',
      santa: false,
    },
  },
};
