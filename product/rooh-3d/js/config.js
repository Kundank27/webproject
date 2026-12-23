/* ROOH · Attar House, Jaipur (fictional brand, KAIRO showcase)
   Every colour of the 3D world lives here. Index 0 = intro, 1..4 = the attars, 5 = the collection. */
export const SCENTS = [
  {
    key: 'oud', name: 'Shahi Oud', alt: 'शाही ऊद · شاہی عود', tag: 'The night attar',
    story: 'Agarwood smoke from an Assam fire, cooled in a palace courtyard at midnight. Deep, slow and regal.',
    notes: [['Top', 'Saffron thread, black pepper'], ['Heart', 'Assam oud, soft leather'], ['Base', 'Amber, smoked vetiver']],
    price: '₹6,400', size: '12 ml · pure attar', chip: '#3a1a08'
  },
  {
    key: 'gulab', name: 'Gulab-e-Kannauj', alt: 'गुलाब-ए-कन्नौज · گلابِ قنوج', tag: 'The love attar',
    story: 'Damask roses picked before sunrise in Kannauj and distilled in copper degs, the way it has been done for 400 years.',
    notes: [['Top', 'Pink pepper, lychee'], ['Heart', 'Damask rose, geranium'], ['Base', 'Sandalwood, white musk']],
    price: '₹4,200', size: '12 ml · pure attar', chip: '#a3112b'
  },
  {
    key: 'kesar', name: 'Kesar Chandan', alt: 'केसर चंदन · کیسر چندن', tag: 'The temple-morning attar',
    story: 'Kashmiri saffron melted into Mysore sandalwood, as warm as the first light on a temple step.',
    notes: [['Top', 'Saffron, green cardamom'], ['Heart', 'Mysore sandalwood, orris'], ['Base', 'Tonka, honeyed amber']],
    price: '₹5,600', size: '12 ml · pure attar', chip: '#f08a12'
  },
  {
    key: 'mitti', name: 'Mitti', alt: 'मिट्टी · مٹی', tag: 'The first-rain attar',
    story: 'The first monsoon rain on sun-baked earth, the smell every Indian heart knows, caught in a single drop.',
    notes: [['Top', 'Petrichor, green mango'], ['Heart', 'Vetiver, baked clay'], ['Base', 'Patchouli, cedar']],
    price: '₹3,800', size: '12 ml · pure attar', chip: '#1d7a72'
  }
];

// 3D world per state: 0 intro · 1 oud · 2 gulab · 3 kesar · 4 mitti · 5 collection
export const WORLD = {
  liquid: ['#c8841f', '#5a2a0a', '#a3112b', '#f08a12', '#1d8a80', '#1d8a80'],
  top: ['#050304', '#030202', '#120105', '#2a0b02', '#03100f', '#050304'],
  bot: ['#140b05', '#1d1107', '#4a0614', '#9c4108', '#2c1b0f', '#150c06'],
  glow: ['#b8862f', '#c28a30', '#ff3d60', '#ffbf55', '#55d4c6', '#a27a35'],
  smoke: [0.35, 1.0, 0.2, 0.15, 0.35, 0.3],
  // particle colour of each mode (main particles); companions use gold
  part: ['#e8c27a', '#9a8262', '#d0163c', '#ff4a12', '#bfeee8', '#ffd27a'],
  words: ['ROOH', 'ऊद', 'गुलाब', 'केसर', 'मिट्टी', 'रूह']
};

// quiz: every answer votes for one attar (index into SCENTS)
export const QUIZ = [
  { q: 'Pick a mood', a: [['Royal', 0], ['Romantic', 1], ['Warm', 2], ['Free', 3]] },
  { q: 'Your favourite hour', a: [['Midnight', 0], ['Evening', 1], ['Sunrise', 2], ['Rainy afternoon', 3]] },
  { q: 'Your season', a: [['Winter', 0], ['Spring', 1], ['Autumn', 2], ['Monsoon', 3]] }
];
