// Six functions. a, b, d are the light, middle and dark of each world; bits are the small things that fly in it.
const ALL = [
  { id: 'haldi', foot: 7, name: 'Haldi', a: '#ffd23d', b: '#f5a300', d: '#cf6500', head: 'Yellow, on everyone', text: 'Fresh marigolds, warm turmeric and a courtyard nobody leaves clean.', does: ['Marigold ceiling', 'Low floor seating', 'Dhol at ten sharp'], base: 1.6 },
  { id: 'mehendi', foot: 15, name: 'Mehendi', a: '#55b374', b: '#167046', d: '#073b27', head: 'Hands full of stories', text: 'Six artists, a shady garden and someone to hold your chai.', does: ['Mehendi artists', 'Garden swings', 'Folk singers'], base: 1.8 },
  { id: 'sangeet', fit: 0.92, foot: 2, name: 'Sangeet', a: '#c56bff', b: '#7a24c4', d: '#350a66', head: 'Even nani dances', text: 'Stage, sound and a choreographer who has met uncles before.', does: ['Stage and lights', 'Choreography', 'Live band or DJ'], base: 3.4 },
  { id: 'baraat', fit: 0.84, foot: -6, name: 'Baraat', a: '#48b9dc', b: '#0f7aa6', d: '#063a5c', head: 'He arrives like a king', text: 'Horse, brass band and a safa tied for every last cousin.', does: ['Ghodi and band', 'Safas for all', 'Road permissions'], base: 2.2 },
  { id: 'pheras', fit: 0.88, foot: -4, name: 'Pheras', a: '#ff6a5c', b: '#c3162f', d: '#62061c', head: 'Seven rounds, on time', text: 'The pandit, the fire and the muhurat, all ready before you are.', does: ['Flower mandap', 'Pandit and samagri', 'Muhurat timing'], base: 3.9 },
  { id: 'reception', fit: 0.92, foot: -5, name: 'Reception', a: '#5964c9', b: '#262c78', d: '#0b0e33', head: 'One last grand night', text: 'Chandeliers, hot dinner for all and a photo queue that moves.', does: ['Lighting and decor', 'Dinner service', 'Guest cars'], base: 4.6, wait: true },
];
// Reception joins the stage once its picture (img/h-reception.webp) is made: take out `wait` then
export const FN = ALL.filter((f) => !f.wait);
