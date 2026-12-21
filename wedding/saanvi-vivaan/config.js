/* =========================================================
   SAANVI & VIVAAN · all invitation details live here.
   Photos: replace files in img/ with the same names.
   Song: drop music/song.mp3 in and the music button appears.
   ========================================================= */
window.INVITE = {
  bride: 'Saanvi',
  groom: 'Vivaan',
  monogram: ['S', 'V'],
  hashtag: '#SaanviKaVivaan',

  // Countdown target (IST)
  weddingDate: '2027-03-07T19:30:00+05:30',
  month: { year: 2027, index: 2 },   // March (0 = January)
  days: [6, 7],                      // dates stamped on the calendar
  dateText: '6 & 7 March 2027',
  dateDays: 'Saturday & Sunday',
  compliments: 'With best compliments from the Mehra & Khanna families',
  city: 'Jaipur, Rajasthan',

  invocation: '॥ श्री गणेशाय नमः ॥',
  invocationRoman: 'Shree Ganeshaya Namah',
  shloka: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥',
  shlokaRoman: 'Vakratunda Mahakaya Suryakoti Samaprabha\nNirvighnam Kuru Me Deva Sarvakaryeshu Sarvada',

  inviteLine: 'With the blessings of the Almighty and our elders, we joyfully invite you and your family to celebrate the wedding of',

  families: {
    bride: { rel: 'Daughter of', parents: 'Mrs. Ritu & Mr. Alok Mehra', elders: 'Granddaughter of Smt. Usha & Late Shri Ramesh Chandra Mehra' },
    groom: { rel: 'Son of', parents: 'Mrs. Kavita & Mr. Sanjay Khanna', elders: 'Grandson of Smt. Sushila & Shri Harbans Lal Khanna' }
  },

  events: [
    { name: 'Haldi & Mehendi', hi: 'हल्दी · मेहंदी', when: 'Saturday, 6 March', time: '11:00 AM onwards', venue: 'The Courtyard', dress: 'Lemon & lilac', sw: ['#F4D35E', '#C9B6EC'], img: 'img/ev-mehendi.jpg' },
    { name: 'Sangeet', hi: 'संगीत संध्या', when: 'Saturday, 6 March', time: '7:30 PM onwards', venue: 'Sheesh Mahal Hall', dress: 'Sparkle & sequins', sw: ['#8E7CC3', '#E8D9A8'], img: 'img/ev-sangeet.jpg' },
    { name: 'Shubh Vivah', hi: 'शुभ विवाह', when: 'Sunday, 7 March', time: 'Baraat 6 PM · Pheras 8 PM', venue: 'The Lawn Mandap', dress: 'Traditional', sw: ['#B23A48', '#F3E6D0'], img: 'img/ev-vivah.jpg' },
    { name: 'Reception', hi: 'स्वागत समारोह', when: 'Sunday, 7 March', time: '10:00 PM onwards', venue: 'Moonlit Terrace', dress: 'Pastels & ivory', sw: ['#EDE6FA', '#B8A4E3'], img: 'img/ev-reception.jpg' }
  ],

  gallery: ['img/g1.jpg', 'img/g2.jpg', 'img/g7.jpg', 'img/g3.jpg', 'img/g5.jpg', 'img/g4.jpg', 'img/g6.jpg', 'img/g8.jpg'],

  venue: {
    name: 'Neelbagh Palace',
    address: 'Amer Road, Jaipur, Rajasthan 302002',
    directions: 'https://maps.google.com/?q=Amer+Road+Jaipur'
  },

  rsvpWhatsApp: '919800000000',   // country code + number, no +
  decorWhatsApp: '919800000000',  // number for decor shoot bookings
  rsvpBy: '15 February 2027',
  music: 'music/song.mp3'
};
