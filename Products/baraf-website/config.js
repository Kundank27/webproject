/* BARAF: change words, prices and phone here. */
window.SITE = {
  brand: 'BARAF', city: 'Jaipur', currency: '₹',
  whatsapp: '',                     // country code + number, no + sign. Empty: WhatsApp opens and the visitor picks the contact
  boxSize: 6, boxDiscount: 10,      // percent off on a full box
  // a, b, d: light, middle and dark colour of each world. word: the giant word behind the bar. milk: shade and light of the milk splash
  flavours: [
    { id: 'mango', word: 'Mango', name: 'Alphonso Mango', line: 'Ripe hapus pulp, frozen with thick slices still inside.', inside: ['Alphonso mango', 'Fresh malai', 'A little sugar'], price: 90, a: '#ffd13b', b: '#f59a00', d: '#c95200', milk: ['#e8a33a', '#fff4d2'] },
    { id: 'pista', word: 'Pista', name: 'Pista Kesar', line: 'Slow-cooked milk, crushed pistachio, and saffron you can see.', inside: ['Green pistachio', 'Kashmiri kesar', 'Silver varq'], price: 110, a: '#b5cf62', b: '#5f8f2f', d: '#1f4a1c', milk: ['#8aa653', '#f6f8df'] },
    { id: 'jamun', word: 'Jamun', name: 'Kala Jamun', line: 'Dark, sharp and juicy. It will turn your tongue purple.', inside: ['Whole jamun', 'Mint', 'Black salt'], price: 90, a: '#a970e6', b: '#6326a8', d: '#280a55', milk: ['#8d55c4', '#f3e2ff'] },
    { id: 'choco', word: 'Choco', name: 'Chocolate Badam', line: 'Kulfi dipped in dark chocolate, rolled in roasted almonds.', inside: ['Dark chocolate', 'Roasted almond', 'Milk kulfi'], price: 120, a: '#eaa35c', b: '#b4622a', d: '#4f200c', milk: ['#6b3417', '#d69a68'] },
    { id: 'berry', word: 'Berry', name: 'Strawberry Malai', line: 'Winter strawberries, cut by hand and set in sweet cream.', inside: ['Mahabaleshwar strawberry', 'Fresh malai', 'Nothing red added'], price: 100, a: '#ff93a8', b: '#e8365f', d: '#990f38', milk: ['#e0647f', '#ffe3e8'] }
  ],
  visit: { address: 'Your shop address, Jaipur', hours: '11 am to 11 pm, all week' }
};
