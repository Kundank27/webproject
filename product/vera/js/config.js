/* MAISON VÉRA · Paris (fictional brand, KAIRO showcase)
   Every colour of the 3D world lives here. Index 0 = intro, 1..4 = the perfumes, 5 = the collection. */
export const SCENTS = [
  {
    key: 'blanc', name: 'Blanc', alt: 'Eau de parfum · N°01', tag: 'Clean as fresh linen',
    story: 'White musk on sun-warmed linen. The quiet scent of a Sunday morning in a Paris apartment.',
    notes: [['Top', 'Aldehydes, pear'], ['Heart', 'White musk, iris'], ['Base', 'Cashmere wood']],
    price: '€145', size: '75 ml · eau de parfum'
  },
  {
    key: 'rose', name: 'Rose Nue', alt: 'Eau de parfum · N°02', tag: 'A rose, undressed',
    story: 'A single rose with the dew still on it, sharpened with pink pepper. Soft skin, nothing else.',
    notes: [['Top', 'Pink pepper, lychee'], ['Heart', 'Rose de Mai'], ['Base', 'Ambrette, skin musk']],
    price: '€160', size: '75 ml · eau de parfum'
  },
  {
    key: 'neroli', name: 'Néroli Soleil', alt: 'Eau de parfum · N°03', tag: 'Afternoon light',
    story: 'Orange blossom in the afternoon sun of the Riviera, warm stone underfoot and a glass of something cold.',
    notes: [['Top', 'Bergamot, petitgrain'], ['Heart', 'Neroli, orange blossom'], ['Base', 'Warm amber']],
    price: '€155', size: '75 ml · eau de parfum'
  },
  {
    key: 'nuit', name: 'Nuit', alt: 'Eau de parfum · N°04', tag: 'After midnight',
    story: 'Vetiver and church incense on a cold night on the Left Bank. Smoky, slow and a little secret.',
    notes: [['Top', 'Black pepper, elemi'], ['Heart', 'Incense, vetiver'], ['Base', 'Leather, labdanum']],
    price: '€175', size: '75 ml · eau de parfum'
  }
];

// 3D world per state: 0 intro · 1 blanc · 2 rose · 3 neroli · 4 nuit · 5 collection
export const WORLD = {
  liquid: ['#e9d8b4', '#ecdcbc', '#efaaa4', '#eeb955', '#3b3734', '#3b3734'],
  wall: ['#efe8dc', '#f3eee6', '#f1dcd5', '#f0dcb4', '#2b2927', '#ece4d8'],     // backdrop, top
  floor: ['#ddd2c1', '#e6ded1', '#e3c6bd', '#e2c58f', '#1b1a19', '#dbd0bf'],    // backdrop, bottom
  sun: ['#fff4e0', '#fffaf0', '#ffe9e4', '#ffd48a', '#b9c4d8', '#fff4e0'],      // the window light
  sunAmt: [.55, .45, .5, .9, .35, .5],
  part: ['#ffffff', '#ffffff', '#f4a7a6', '#ffd27a', '#8d8780', '#ffffff'],
  words: ['VÉRA', 'BLANC', 'ROSE', 'NÉROLI', 'NUIT', 'VÉRA'],
  wordCol: ['#3b3632', '#3b3632', '#6b3a3a', '#6b4a1e', '#d9d2c8', '#3b3632']
};

// quiz: every answer votes for one perfume (index into SCENTS)
export const QUIZ = [
  { q: 'Your Paris', a: [['A quiet apartment', 0], ['A flower market', 1], ['A café terrace', 2], ['A jazz bar', 3]] },
  { q: 'Your hour', a: [['Morning', 0], ['Late afternoon', 1], ['Golden hour', 2], ['Midnight', 3]] },
  { q: 'Your fabric', a: [['Linen', 0], ['Silk', 1], ['Cotton', 2], ['Velvet', 3]] }
];
