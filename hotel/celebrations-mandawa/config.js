/* Everything the hotel may want to change is here. */
window.HOTEL = {
  // rooms: how many people each one holds. The first five are the luxury rooms, the last two the basic rooms
  rooms: [3, 3, 2, 2, 2, 5, 5],
  // who answers, for example { name: 'Name', phone: '91XXXXXXXXXX' }. Empty: WhatsApp opens with the message ready and the guest picks the contact
  people: [],
  occasions: ['Family stay', 'Birthday', 'New Year', 'Small wedding'],
  book: 'https://app.mmyt.co/Xm2V/9ocrf3r1',
  map: 'https://www.google.com/maps/search/?api=1&query=Hotel+Celebrations+Mandawa+Rajasthan+333704',
  // Google rating, checked on 25 December 2026. Change it when it changes
  rating: '4.7',
  // real Google reviews, word for word: { name: 'Guest name', text: 'What the guest wrote', when: 'November 2026' }. They show as soon as they are here
  reviews: [],
  // reels that play inside the page, most watched first. Views checked on 25 December 2026
  reels: [
    { id: 'Dfq6wN1TMgc', views: '128K', title: 'The road from Gulab Haveli to the hotel', by: 'hotelcelebrationsmandawa' },
    { id: 'Dg49iKqvngC', views: '28.3K', title: 'A look around with Jhunjhunu Hamara', by: 'jhunjhunuhamara' },
    { id: 'DhM4c4pKJyJ', views: '27.6K', title: 'Bookings open on MakeMyTrip', by: 'hotelcelebrationsmandawa' },
    { id: 'DfughllyiPC', views: '23.9K', title: 'Mandawa’s new stay', by: 'akankshaaura29' }
  ]
};
