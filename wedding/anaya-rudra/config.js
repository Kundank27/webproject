/* ------------------------------------------------------------------
   KAIRO · Lake of Diyas
   Naye client ke liye sirf YE file badlo. (index.html me <title> aur
   WhatsApp preview ke 3 meta tags bhi badalna.)
------------------------------------------------------------------- */
window.INVITE = {
  bride: "Anaya",
  groom: "Rudra",
  dateLine: "19, 20 & 21 February 2027",
  dateDays: "Friday, Saturday & Sunday",
  city: "Udaipur, Rajasthan",
  month: { year: 2027, month: 2, days: [19, 20, 21] },   // calendar me ye tareekhein chamkengi
  countdownTo: "2027-02-21T18:30:00+05:30",

  inviteLine: "Together with our families, we request the honour of your presence at the wedding celebrations of",
  compliments: "With love, the Rathore & Mathur families",

  brideFamily: {
    parents: "Mrs. Meenal & Mr. Hemant Rathore",
    grandparents: "Smt. Kamala & Shri Bhawani Singh Rathore",
  },
  groomFamily: {
    parents: "Mrs. Shalini & Mr. Vivek Mathur",
    grandparents: "Smt. Pushpa & Shri Kailash Narayan Mathur",
  },

  // scene: haldi | mehendi | sangeet | pheras | reception
  // Kam functions? Line hata do, 3D safar apne aap chhota ho jayega.
  functions: [
    { scene: "haldi", hindi: "हल्दी", name: "Haldi", line: "Turmeric, marigolds and the first morning of forever.",
      date: "Friday, 19 February", time: "10:00 AM onwards", place: "Suraj Courtyard", wear: "Shades of yellow" },
    { scene: "mehendi", hindi: "मेहंदी", name: "Mehendi", line: "Sit in the shade. Let the henna take its time.",
      date: "Friday, 19 February", time: "4:00 PM onwards", place: "The Neem Garden", wear: "Leaf green & florals" },
    { scene: "sangeet", hindi: "संगीत", name: "Sangeet", line: "Two families, one dance floor, a thousand mirrors.",
      date: "Saturday, 20 February", time: "7:30 PM onwards", place: "Sheesh Mahal", wear: "Mirror work & sparkle" },
    { scene: "pheras", hindi: "शुभ विवाह", name: "Pheras", line: "Seven steps around the fire, with you beside us.",
      date: "Sunday, 21 February", time: "Baraat 5 PM · Pheras 6:30 PM", place: "The Lake Mandap", wear: "Traditional reds & golds" },
    { scene: "reception", hindi: "स्वागत समारोह", name: "Reception", line: "Dinner under chandeliers, and then the fireworks.",
      date: "Sunday, 21 February", time: "9:30 PM onwards", place: "Moonlit Terrace", wear: "Midnight & gold" },
  ],

  // "Our little moments": couple ki photos. Portrait (3:4) sabse accha lagta hai.
  photos: [
    { src: "photos/couple.webp", caption: "The day we said it out loud" },
    { src: "photos/sunset.webp", caption: "One last dance before dark" },
    { src: "photos/bride.webp", caption: "Anaya, just before the pictures" },
    { src: "photos/walk.webp", caption: "The long way home" },
    { src: "photos/hands.webp", caption: "Hold on, we're almost there" },
    { src: "photos/rings.webp", caption: "Two rings, one promise" },
  ],

  // Gallery: jitni chaho utni photos, seedhi ya aadi dono chalengi.
  photosNote: "Sample photos. The couple's own pictures go here.",
  gallery: [
    { src: "photos/baraat.webp", caption: "Everyone laughing at once" },
    { src: "photos/mehendi.webp", caption: "Mehendi, still drying" },
    { src: "photos/mandap.webp", caption: "Under the flowers" },
    { src: "photos/jewel.webp", caption: "Dadi's gold" },
    { src: "photos/stage.webp", caption: "Sangeet lights" },
    { src: "photos/promise.webp", caption: "The promise" },
    { src: "photos/aisle.webp", caption: "Waiting for you" },
    { src: "photos/table.webp", caption: "A seat with your name" },
  ],

  // Location ke neeche mahal ki jhalak
  peek: [
    { src: "photos/2.webp", caption: "The Lake Mandap" },
    { src: "photos/3.webp", caption: "Sheesh Mahal" },
    { src: "photos/4.webp", caption: "Moonlit Terrace" },
  ],

  // Sample aasheerwad. Asli mehmaan ka aasheerwad WhatsApp par aata hai, phir yahan jod do.
  blessings: [
    { name: "Nani ji", text: "May your home never run out of laughter, or of guests." },
    { name: "Kabir & Tara", text: "We have been practising for the sangeet since June. You have been warned." },
    { name: "The Mathur cousins", text: "Welcome to the loudest family in Rajasthan, Anaya!" },
  ],

  venue: {
    name: "Neer Vilas Palace",
    address: "Lake Pichola, Udaipur, Rajasthan 313001",
    mapsQuery: "Lake Pichola, Udaipur, Rajasthan",
  },
  travel: [
    ["By air", "Maharana Pratap Airport, about 25 km"],
    ["By train", "Udaipur City station, about 4 km"],
    ["Your stay", "Rooms are held for all our guests"],
    ["Weather", "Warm days, cool lake evenings. Bring a shawl"],
  ],
  calendar: { start: "20270219T043000Z", end: "20270221T183000Z" },

  replyBy: "30 January 2027",
  whatsapp: "919829183843",     // country code ke saath, + ke bina
  hashtag: "#AnayaKeRudra",
  song: "music/song.mp3",       // wahi gaana jo Meher & Aarav aur Saanvi & Vivaan me hai. Gaana badalna ho to music/song.mp3 replace karo. Khaali "" = built-in music
};
