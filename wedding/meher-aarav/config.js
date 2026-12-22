/* =========================================================
   MEHER & AARAV · all invitation details live here.
   Photos: replace files in img/ with the same names.
   Song: drop music/song.mp3 in and it plays instead of the
   built-in instrumental.
   ========================================================= */
window.INVITE = {
  bride: 'Meher',
  groom: 'Aarav',
  monogram: ['M', 'A'],
  hashtag: '#MeherKaAarav',

  weddingDate: '2027-02-15T19:30:00+05:30',   // countdown target (IST)
  dateText: '14 · 15 February 2027',
  dateDays: 'Sunday & Monday',
  city: 'Udaipur, Rajasthan',

  invocation: '॥ श्री गणेशाय नमः ॥',
  shloka: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥',
  shlokaRoman: 'Vakratunda Mahakaya Suryakoti Samaprabha\nNirvighnam Kuru Me Deva Sarvakaryeshu Sarvada',
  blessing: 'With the blessings of Lord Ganesha and our elders, two families come together as one.',

  inviteLine: 'Together with our families, we joyfully request the honour of your presence at the wedding celebrations of',

  families: {
    bride: { rel: 'Daughter of', parents: 'Mrs. Anjali & Mr. Rohit Sisodia', elders: 'Granddaughter of Smt. Kamla Devi & Late Shri Mahendra Singh Sisodia' },
    groom: { rel: 'Son of', parents: 'Mrs. Pooja & Mr. Vikas Kapoor', elders: 'Grandson of Smt. Shanti & Shri Raj Kumar Kapoor' }
  },
  compliments: 'With warm regards from the Sisodia & Kapoor families',

  // art: haldi | mehendi | sangeet | vivah | reception (paper diorama on each page)
  events: [
    { art: 'haldi', name: 'Haldi', hi: 'हल्दी', when: 'Sunday, 14 February', time: '10:00 AM onwards', venue: 'The Marigold Courtyard', dress: 'Shades of yellow', sw: ['#FFD25E', '#F4A622'] },
    { art: 'mehendi', name: 'Mehendi', hi: 'मेहंदी', when: 'Sunday, 14 February', time: '2:00 PM onwards', venue: 'The Garden Pavilion', dress: 'Greens & florals', sw: ['#A9D18E', '#D6336C'] },
    { art: 'sangeet', name: 'Sangeet', hi: 'संगीत संध्या', when: 'Sunday, 14 February', time: '7:30 PM onwards', venue: 'Sheesh Mahal Hall', dress: 'Indo-western glam', sw: ['#F0839F', '#FFC94D'] },
    { art: 'vivah', name: 'Shubh Vivah', hi: 'शुभ विवाह', when: 'Monday, 15 February', time: 'Baraat 5 PM · Pheras 7:30 PM', venue: 'The Lakeside Mandap', dress: 'Traditional finery', sw: ['#D6336C', '#C9952F'] },
    { art: 'reception', name: 'Reception', hi: 'स्वागत समारोह', when: 'Monday, 15 February', time: '10:00 PM onwards', venue: 'Moonlit Ghat Terrace', dress: 'Evening elegance', sw: ['#123B48', '#E9C46A'] }
  ],

  gallery: ['img/bride.jpg', 'img/mehendi.jpg', 'img/jewel.jpg', 'img/couple.jpg', 'img/mandap.jpg', 'img/hands.jpg', 'img/baraat.jpg', 'img/sunset.jpg'],

  venue: {
    name: 'Kumudini Lake Palace',
    address: 'Lake Pichola Road, Udaipur, Rajasthan 313001',
    directions: 'https://maps.google.com/?q=Lake+Pichola+Udaipur'
  },

  rsvpWhatsApp: '919800000000',   // country code + number, no +
  rsvpBy: '25 January 2027',
  music: 'music/song.mp3'
};
