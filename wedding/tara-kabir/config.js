/* ------------------------------------------------------------------
   KAIRO · Taaron ki Baraat
   Naye client ke liye sirf YE file badlo.
   (index.html me <title> aur WhatsApp preview ke 3 meta tags bhi.)
------------------------------------------------------------------- */
window.INVITE = {
  bride: "Tara", groom: "Kabir",
  dateLine: "10, 11 & 12 December 2027", city: "Jaisalmer, Rajasthan",
  countdownTo: "2027-12-12T18:00:00+05:30",
  brideFamily: { parents: "Mrs. Meenal & Mr. Devendra Rathore", grandparents: "Smt. Kamla & Shri Bhairav Singh Rathore" },
  groomFamily: { parents: "Mrs. Ritu & Mr. Sanjay Malhotra", grandparents: "Smt. Pushpa & Shri Om Prakash Malhotra" },
  // scene: haldi | mehendi | sangeet | pheras | reception. Koi function nahi hai? Uski line hata do.
  functions: [
    { scene: "haldi", hindi: "हल्दी", name: "Haldi", line: "The morning turns yellow, and so will you.", date: "Friday, 10 December", time: "10 AM", place: "Suraj Aangan", wear: "Yellow or white" },
    { scene: "mehendi", hindi: "मेहंदी", name: "Mehendi", line: "Find his name hidden in her henna. He has been looking all day.", date: "Friday, 10 December", time: "4 PM", place: "Bela Bagh", wear: "Greens and florals" },
    { scene: "sangeet", hindi: "संगीत", name: "Sangeet", line: "A thousand little mirrors, and every one of them dancing.", date: "Saturday, 11 December", time: "8 PM", place: "Sheesh Mahal", wear: "Anything that sparkles" },
    { scene: "pheras", hindi: "सात फेरे", name: "Pheras", line: "Seven rounds of the fire while the sun goes down.", date: "Sunday, 12 December", time: "Baraat 4 PM, pheras 6 PM", place: "Dhora Mandap", wear: "Reds and golds" },
    { scene: "reception", hindi: "स्वागत समारोह", name: "Reception", line: "Dinner under lanterns, with the real stars just above.", date: "Sunday, 12 December", time: "9 PM", place: "Chandni Chowk lawns", wear: "Midnight blue, ivory" },
  ],
  venue: { name: "Taramahal Palace", address: "Sam Road, Jaisalmer, Rajasthan", mapsQuery: "Sam Road, Jaisalmer, Rajasthan" },
  travel: [["By air", "Jaisalmer Airport, about 30 minutes"], ["By train", "Jaisalmer Station, about 25 minutes"], ["Your stay", "Rooms are held for all our guests"], ["Weather", "Sunny days, cold desert nights. Bring a shawl"]],
  calendar: { start: "20271210T043000Z", end: "20271212T183000Z" },
  replyBy: "10 November 2027",
  whatsapp: "",            // country code ke saath, + ke bina. jaise "919876543210"
  hashtag: "#TaraKaKabir",
  song: "",                // "song.mp3" daalo. Khaali = built-in music
};
