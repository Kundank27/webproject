/* The demos shown in the 3D tunnel (same list as the hub's SITES) */
const R = '../';
export const PROJECTS = [
  { name: 'Meher & Aarav', cat: 'Pop-up book wedding invite', where: 'Udaipur', url: 'wedding/meher-aarav/', img: 'assets/thumbs/wed-meher-aarav.jpg' },
  { name: 'Kesar & Koyla', cat: 'Restaurant', where: 'Mumbai', url: 'restaurant/kesar-koyla/', img: 'assets/thumbs/rest-kesar-koyla.jpg' },
  { name: 'Velour Studio', cat: 'Salon & spa', where: 'Mumbai', url: 'salon/velour/', img: 'assets/thumbs/salon-velour.jpg' },
  { name: 'Aurelle Estates', cat: 'Luxury real estate', where: 'Mumbai · Goa', url: 'real-estate/aurelle-estates/', img: 'assets/thumbs/re-aurelle.jpg' },
  { name: 'Saanvi & Vivaan', cat: 'Keepsake-box wedding invite', where: 'Jaipur', url: 'wedding/saanvi-vivaan/', img: 'assets/thumbs/wed-saanvi-vivaan.jpg' },
  { name: 'KINETIC', cat: 'Performance & health club', where: 'Hyderabad', url: 'gym/kinetic/', img: 'assets/thumbs/gym-kinetic.jpg' },
  { name: 'Radhakrishnam', cat: 'Wedding planner', where: 'Jaipur', url: 'wedding/radhakrishnam-event-planner/', img: 'assets/thumbs/wed-radhakrishnam.jpg' },
  { name: 'Ayana Clinic', cat: 'Multispeciality clinic', where: 'Pune', url: 'clinic/ayana/', img: 'assets/thumbs/clinic-ayana.jpg' },
  { name: 'FORMA', cat: 'Luxury fitness club', where: 'Gurugram', url: 'gym/forma/', img: 'assets/thumbs/gym-forma.jpg' },
  { name: 'Merry Christmas', cat: 'Party invitation', where: 'New Delhi', url: 'invitations/christmas-new-year/', img: 'assets/thumbs/inv-christmas.jpg' },
  { name: 'Vishal & Shrashti', cat: 'Envelope-film wedding invite', where: 'Udaipur', url: 'wedding/vishal-shrashti/', img: 'assets/thumbs/wed-vishal-shrashti.jpg' },
  { name: 'Gravity', cat: 'Strength gym', where: 'Bengaluru', url: 'gym/gravity/', img: 'assets/thumbs/gym-gravity.jpg' },
  { name: 'Ayana Pulse', cat: 'Clinic, ECG edition', where: 'Pune', url: 'clinic/ayana-pulse/', img: 'assets/thumbs/clinic-ayana-pulse.jpg' }
].map(p => ({ ...p, url: R + p.url, img: R + p.img }));
