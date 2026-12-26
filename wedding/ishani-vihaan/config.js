/* ------------------------------------------------------------------
   KAIRO · Saat Dwar (Seven Doors)
   Naye client ke liye sirf YE file badlo.
   (index.html me <title> aur WhatsApp preview ke 3 meta tags bhi.)
------------------------------------------------------------------- */
window.INVITE = {
  bride: "Ishani", groom: "Vihaan",
  dateLine: "26, 27 & 28 November 2027", city: "Jaipur, Rajasthan",
  countdownTo: "2027-11-28T18:30:00+05:30",
  brideFamily: { parents: "Mrs. Nandini & Mr. Rajat Shekhawat", grandparents: "Smt. Sarla & Shri Mohan Singh Shekhawat" },
  groomFamily: { parents: "Mrs. Kavita & Mr. Anil Bhargava", grandparents: "Smt. Shanti & Shri Ramesh Chandra Bhargava" },
  // scene: haldi | mehendi | sangeet | pheras | reception.  Kam functions? Line hata do, darwaze apne aap kam ho jayenge.
  functions: [
    { scene: "haldi", hindi: "हल्दी", name: "Haldi", line: "Come in white. You will not leave in white.", date: "Friday, 26 November", time: "10 AM", place: "Suraj Chowk", wear: "White, or old yellow" },
    { scene: "mehendi", hindi: "मेहंदी", name: "Mehendi", line: "A swing, a cup of chai, and nowhere to put your hands.", date: "Friday, 26 November", time: "4 PM", place: "Hawa Bagh", wear: "Greens and florals" },
    { scene: "sangeet", hindi: "संगीत", name: "Sangeet", line: "The aunties have been rehearsing. Be ready.", date: "Saturday, 27 November", time: "7:30 PM", place: "Rang Mahal", wear: "Bright and danceable" },
    { scene: "pheras", hindi: "सात फेरे", name: "Pheras", line: "Seven rounds of the fire, one promise each.", date: "Sunday, 28 November", time: "Baraat 5 PM, pheras 6:30 PM", place: "Agni Mandap", wear: "Reds and golds" },
    { scene: "reception", hindi: "स्वागत", name: "Reception", line: "Dinner under the big chandelier. Stay for the fireworks.", date: "Sunday, 28 November", time: "9 PM", place: "Sheesh Mahal", wear: "Midnight blue, ivory" },
  ],
  venue: { name: "Gulmahal Palace", address: "Amer Road, Jaipur, Rajasthan", mapsQuery: "Amer Road, Jaipur, Rajasthan" },
  travel: [["By air", "Jaipur Airport, about 45 minutes"], ["By train", "Jaipur Junction, about 30 minutes"], ["Your stay", "Rooms are held for all our guests"], ["Weather", "Sunny days, cold nights. Bring a shawl"]],
  calendar: { start: "20271126T043000Z", end: "20271128T183000Z" },
  replyBy: "30 October 2027",
  whatsapp: "",            // country code ke saath, + ke bina. jaise "919876543210"
  hashtag: "#IshaniKaVihaan",
  song: "",                // "song.mp3" daalo. Khaali = built-in music
};
