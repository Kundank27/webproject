# KAIRO · Website Portfolio

🔗 **Live website: [kairo-webs.github.io](https://kairo-webs.github.io/)**

| Demo | Live link |
|---|---|
| Christmas & New Year (party invite) | [kairo-webs.github.io/invitations/christmas-new-year](https://kairo-webs.github.io/invitations/christmas-new-year/) |
| DJ Prashant (DJ portfolio) | [kairo-webs.github.io/music/dj-prashant](https://kairo-webs.github.io/music/dj-prashant/) |
| RAAG (DJ portfolio) | [kairo-webs.github.io/music/raag](https://kairo-webs.github.io/music/raag/) |
| Velour (salon) | [kairo-webs.github.io/salon/velour](https://kairo-webs.github.io/salon/velour/) |
| Kesar Koyla (restaurant) | [kairo-webs.github.io/restaurant/kesar-koyla](https://kairo-webs.github.io/restaurant/kesar-koyla/) |
| Aurelle Estates (real estate) | [kairo-webs.github.io/real-estate/aurelle-estates](https://kairo-webs.github.io/real-estate/aurelle-estates/) |
| Ayana (clinic, sun-path version) | [kairo-webs.github.io/clinic/ayana](https://kairo-webs.github.io/clinic/ayana/) |
| Ayana Pulse (clinic, first ECG version) | [kairo-webs.github.io/clinic/ayana-pulse](https://kairo-webs.github.io/clinic/ayana-pulse/) |
| Gravity (gym) | [kairo-webs.github.io/gym/gravity](https://kairo-webs.github.io/gym/gravity/) |
| FORMA (gym) | [kairo-webs.github.io/gym/forma](https://kairo-webs.github.io/gym/forma/) |
| KINETIC (gym) | [kairo-webs.github.io/gym/kinetic](https://kairo-webs.github.io/gym/kinetic/) |
| Gulmohar (wedding planner) | [kairo-webs.github.io/wedding/gulmohar](https://kairo-webs.github.io/wedding/gulmohar/) |
| ROOH (perfume brand) | [kairo-webs.github.io/Products/rooh](https://kairo-webs.github.io/Products/rooh/) |
| BARAF (ice bar brand) | [kairo-webs.github.io/Products/baraf-website](https://kairo-webs.github.io/Products/baraf-website/) |
| Hotel Celebrations (hotel, design proposal) | [kairo-webs.github.io/hotel/celebrations-mandawa](https://kairo-webs.github.io/hotel/celebrations-mandawa/) |
| Vishal & Shrashti (wedding invite) | [kairo-webs.github.io/wedding/vishal-shrashti](https://kairo-webs.github.io/wedding/vishal-shrashti/) |
| Ishani & Vihaan (wedding invite) | [kairo-webs.github.io/wedding/ishani-vihaan](https://kairo-webs.github.io/wedding/ishani-vihaan/) |
| Anaya & Rudra (wedding invite) | [kairo-webs.github.io/wedding/anaya-rudra](https://kairo-webs.github.io/wedding/anaya-rudra/) |
| Meher & Aarav (wedding invite) | [kairo-webs.github.io/wedding/meher-aarav](https://kairo-webs.github.io/wedding/meher-aarav/) |
| Saanvi & Vivaan (wedding invite) | [kairo-webs.github.io/wedding/saanvi-vivaan](https://kairo-webs.github.io/wedding/saanvi-vivaan/) |

Demo websites grouped by industry. The root `index.html` is the portfolio page that links to each one.

```
index.html                                   Home page: tilted wall, index by industry, showroom, industries, how it works, wedding offer, pricing, questions, contact
privacy.html, terms.html                     Privacy policy and terms of service (payment, cancellation, refunds)
assets/site.css, assets/site.js              Styles and script for home and policy pages; the SITES list is in site.js
assets/phones/                               390x844 phone screenshots of every demo, named after its folder
assets/fonts/                                Syne + Instrument Serif (main headings), Unbounded + Imperial Script (newer sections), Inter Tight (text); OFL licences
assets/lenis.min.js                          Smooth scrolling (Lenis 1.1.13, MIT)
assets/thumbs/                               Screenshots used on the portfolio page
invitations/
  christmas-new-year/                        Christmas & New Year party invite (snow-globe intro, advent doors, Christmas Express, Secret Santa, midnight countdown). Edit config.js
wedding/
  gulmohar/                                  Wedding planner site with a swipe stage (one scene per function, price planner, film). Text and prices in js/data.js
  vishal-shrashti/                           Bright pastel wedding invitation (envelope-opening film, scratch-to-reveal date, countdown, shloka invitation page, RSVP)
                                             Edit everything in config.js; image/video/song guide in IMAGE-PROMPTS.md
  ishani-vihaan/                             3D palace wedding invitation (knock, then walk through seven painted doors, a room per function, fireworks RSVP). Edit config.js; design in src.js, bundled to main.js
  anaya-rudra/                               3D lake palace wedding invitation (light the diya, function scenes, gallery, venue map, blessings, lantern RSVP)
  meher-aarav/                               Pop-up book wedding invitation (paper-cut lake palace, kirigami mandala, page-turn events, origami RSVP, paper baraat)
  saanvi-vivaan/                             Lavender wedding invitation (3D keepsake box intro, wax-sealed calendar, vellum lift, sunrise-to-night events, RSVP card)
Products/
  rooh/                                      ROOH attar house (WebGL bottle that turns through five scent halls, blend table, moods, bag, palace ending). Words and prices in config.js
  baraf-website/                             BARAF ice bars (scroll story with milk splashes, box of six, WhatsApp order). Flavours and prices in config.js
hotel/
  celebrations-mandawa/                      Hotel Celebrations, Mandawa, a real hotel: design proposal (scroll film through painted gates, rooms, reels, WhatsApp booking). Rooms, contacts, reviews and reels in config.js
real-estate/
  aurelle-estates/                           Luxury real estate landing page (GSAP, ScrollTrigger, Lenis)
restaurant/
  kesar-koyla/                               Modern Indian fire-kitchen restaurant (GSAP, canvas embers, burn intro)
music/
  dj-prashant/                               DJ Prashant (DJ PRK), Jaipur: red chrome three.js hero, his YouTube sets on an in-page deck, Shorts reels, 3D poster tunnel, wedding-venue radar, Call/WhatsApp booking. Everything in js/config.js
  raag/                                      DJ & producer portfolio (three.js turntable you can scratch, beat-synced lasers, 3D photo tunnel, raga loops synthesised in the browser). Edit js/config.js; photos in img/ (4K), img/md, img/sm; credits in img/credits.json
salon/
  velour/                                    Luxury hair, skin & bridal salon (comb intro, vanity mirror, colour fan)
clinic/
  ayana/                                     Multispeciality clinic (slide the sun to see which doctors are in, complaint-to-doctor finder in English + Hindi, fees, slot booking). Doctors, timings and fees: DOCTORS in script.js
  ayana-pulse/                               First Ayana design, kept as a second clinic demo (ECG loader, X-ray lens, 3D point-cloud body, DNA helix, lanyard badges, Rx-pad booking)
gym/
  kinetic/                                   Performance & health club (3-2-1-GO loader, stadium lap programs, working health calculator, timetable)
  forma/                                     Luxury fitness club (breath loader, zoom-through-letters hero, 60-min dial, floor plan, price toggle)
  gravity/                                   Strength gym (barbell loader, Matter.js physics hero, intensity dial, split-flap timetable, lockers)
```

## Adding a new website
1. Put it in `<category>/<website-name>/` with its own `index.html`.
2. Save a 1200×750 screenshot in `assets/thumbs/` and a 390×844 phone screenshot in `assets/phones/<website-name>.jpg`.
3. Add an entry to the `SITES` list in `assets/site.js` (and to `TYPES` if it is a new industry), and to the `<noscript>` list in `index.html`.

All brand names, prices and contact details are demo content, except DJ Prashant and Hotel Celebrations, which are real.

Instagram: https://www.instagram.com/kairo_webs/
