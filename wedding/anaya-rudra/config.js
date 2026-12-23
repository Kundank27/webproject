/* ------------------------------------------------------------------
   KAIRO · Lake of Diyas
   Naye client ke liye sirf YE file badlo. (index.html me <title> aur
   WhatsApp preview ke 3 meta tags bhi badalna.)
------------------------------------------------------------------- */
window.INVITE = {
  bride: "Anaya",
  groom: "Rudra",
  dateLine: "19, 20 & 21 February 2027",
  city: "Udaipur, Rajasthan",
  countdownTo: "2027-02-21T18:30:00+05:30",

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

  // Client ki photos yahan. Portrait (3:4) sabse accha lagta hai.
  photosNote: "Sample frames. The couple's own photos go here.",
  photos: [
    { src: "photos/1.webp", caption: "Where the lake waits" },
    { src: "photos/2.webp", caption: "Where we say yes" },
    { src: "photos/3.webp", caption: "Where we dance" },
    { src: "photos/4.webp", caption: "Where the night ends" },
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
