/* ROOH · Attar House, Jaipur (fictional brand, KAIRO showcase)
   PHOTOS: each world is one photo with an EMPTY pedestal; the 3D bottle stands on it.
   ped = where the bottle's base touches the pedestal, as [x, y] of the photo (0..1, y from the BOTTOM)
   h   = bottle height as a share of the photo's height
   When the real photos arrive, only img / ped / h (and imgM for phones) need to change. */
export const WORLDS = [
  { key: 'hero',  img: 'img/hero.jpg',  ped: [.508, .133], h: .7,  liquid: '#c9641a' },
  { key: 'oud',   img: 'img/oud.jpg',   ped: [.543, .35],  h: .62, liquid: '#5c270a' },
  { key: 'gulab', img: 'img/gulab.jpg', ped: [.488, .35],  h: .62, liquid: '#b3112c' },
  { key: 'kesar', img: 'img/kesar.jpg', ped: [.473, .35],  h: .62, liquid: '#e8740f' },
  { key: 'mitti', img: 'img/mitti.jpg', ped: [.453, .35],  h: .62, liquid: '#0f7a72' }
];

export const SCENTS = [
  {
    name: 'Shahi Oud', alt: 'शाही ऊद', tag: 'Oud · Amber · Smoke',
    story: 'Agarwood smoke from an Assam fire, cooled in a palace courtyard at midnight. Deep, slow and regal.',
    notes: [['Top', 'Saffron, black pepper'], ['Heart', 'Assam oud, leather'], ['Base', 'Amber, smoked vetiver']],
    price: '₹6,400', accent: '#e2b47a'
  },
  {
    name: 'Gulab-e-Kannauj', alt: 'गुलाब-ए-कन्नौज', tag: 'Rose · Floral · Elegance',
    story: 'Damask roses picked before sunrise in Kannauj and distilled in copper degs, the way it has been done for 400 years.',
    notes: [['Top', 'Pink pepper, lychee'], ['Heart', 'Damask rose, geranium'], ['Base', 'Sandalwood, musk']],
    price: '₹4,200', accent: '#ff6b84'
  },
  {
    name: 'Kesar Chandan', alt: 'केसर चंदन', tag: 'Saffron · Sandalwood · Warmth',
    story: 'Kashmiri saffron melted into Mysore sandalwood, as warm as the first light on a temple step.',
    notes: [['Top', 'Saffron, cardamom'], ['Heart', 'Mysore sandalwood, orris'], ['Base', 'Tonka, amber']],
    price: '₹5,600', accent: '#ffb055'
  },
  {
    name: 'Mitti', alt: 'मिट्टी', tag: 'Earth · Rain · Calm',
    story: 'The first monsoon rain on sun-baked earth, the smell every Indian heart knows, caught in a single drop.',
    notes: [['Top', 'Petrichor, green mango'], ['Heart', 'Vetiver, baked clay'], ['Base', 'Patchouli, cedar']],
    price: '₹3,800', accent: '#62d2c4'
  }
];

// particle colour for each world: hero, oud, gulab, kesar, mitti
export const PARTS = ['#e8c27a', '#a08868', '#d0163c', '#ff4a12', '#bfeee8'];
// the glow at the front of each transition: into oud, gulab, kesar, mitti
export const EDGE = ['#e0a64a', '#ff3d60', '#ffd08a', '#5fe0d0'];

// quiz: each answer votes for one attar (index into SCENTS)
export const MOODS = [['Calm', 3], ['Energetic', 2], ['Romantic', 1]];
export const QUIZ = [
  { q: 'Pick a mood', a: [['Royal', 0], ['Romantic', 1], ['Energetic', 2], ['Calm', 3]] },
  { q: 'Your favourite hour', a: [['Midnight', 0], ['Evening', 1], ['Sunrise', 2], ['Rainy afternoon', 3]] },
  { q: 'Your season', a: [['Winter', 0], ['Spring', 1], ['Autumn', 2], ['Monsoon', 3]] }
];

export const REVIEWS = [
  ['An exquisite blend of tradition and modern luxury.', 'Aditi Sharma'],
  ['One drop of Shahi Oud and my sherwani smelled royal till midnight.', 'Arjun Rathore'],
  ['Mitti is exactly my nani’s courtyard after the first rain.', 'Sana Qureshi']
];
