# KAIRO · Website Portfolio

🔗 **Live website: [kundank27.github.io/KAIRO](https://kundank27.github.io/KAIRO/)**

| Demo | Live link |
|---|---|
| Velour (salon) | [kundank27.github.io/KAIRO/salon/velour](https://kundank27.github.io/KAIRO/salon/velour/) |
| Kesar Koyla (restaurant) | [kundank27.github.io/KAIRO/restaurant/kesar-koyla](https://kundank27.github.io/KAIRO/restaurant/kesar-koyla/) |
| Aurelle Estates (real estate) | [kundank27.github.io/KAIRO/real-estate/aurelle-estates](https://kundank27.github.io/KAIRO/real-estate/aurelle-estates/) |
| Ayana (clinic) | [kundank27.github.io/KAIRO/clinic/ayana](https://kundank27.github.io/KAIRO/clinic/ayana/) |
| Gravity (gym) | [kundank27.github.io/KAIRO/gym/gravity](https://kundank27.github.io/KAIRO/gym/gravity/) |
| FORMA (gym) | [kundank27.github.io/KAIRO/gym/forma](https://kundank27.github.io/KAIRO/gym/forma/) |
| KINETIC (gym) | [kundank27.github.io/KAIRO/gym/kinetic](https://kundank27.github.io/KAIRO/gym/kinetic/) |
| Radhakrishnam (wedding planner) | [kundank27.github.io/KAIRO/wedding/radhakrishnam-event-planner](https://kundank27.github.io/KAIRO/wedding/radhakrishnam-event-planner/) |
| Vishal & Shrashti (wedding invite) | [kundank27.github.io/KAIRO/wedding/vishal-shrashti](https://kundank27.github.io/KAIRO/wedding/vishal-shrashti/) |

Demo websites grouped by industry. The root `index.html` is the portfolio page that links to each one.

```
index.html                                   Showroom home: 3D thumbnail wall, hover index, horizontal device showroom
assets/thumbs/                               Screenshots used on the portfolio page
wedding/
  radhakrishnam-event-planner/               Wedding planner site
    index.html, style.css, script.js         Main "Leela" site (diya + curtain intro, jharokha zoom, rasm yatra, rangoli, shagun envelopes)
    assets/img/                              Its photos (credits.json lists the Wikimedia Commons ones)
    maroon-gold/  emerald/  blush/           The 3 older classic themes
    theme-switcher.js                        "Change Theme" button shown on every theme
    track.js, stats.html                     Anonymous visit counter (see stats.html)
    viewer.html                              Side-by-side theme viewer
  vishal-shrashti/                           Bright pastel wedding invitation (envelope-opening film, scratch-to-reveal date, countdown, shloka invitation page, RSVP)
                                             Edit everything in config.js; image/video/song guide in IMAGE-PROMPTS.md
real-estate/
  aurelle-estates/                           Luxury real estate landing page (GSAP, ScrollTrigger, Lenis)
restaurant/
  kesar-koyla/                               Modern Indian fire-kitchen restaurant (GSAP, canvas embers, burn intro)
salon/
  velour/                                    Luxury hair, skin & bridal salon (comb intro, vanity mirror, colour fan)
clinic/
  ayana/                                     Multispeciality clinic (slide the sun to see which doctors are in, complaint-to-doctor finder in English + Hindi, fees, slot booking). Doctors, timings and fees: DOCTORS in script.js
gym/
  kinetic/                                   Performance & health club (3-2-1-GO loader, stadium lap programs, working health calculator, timetable)
  forma/                                     Luxury fitness club (breath loader, zoom-through-letters hero, 60-min dial, floor plan, price toggle)
  gravity/                                   Strength gym (barbell loader, Matter.js physics hero, intensity dial, split-flap timetable, lockers)
```

## Adding a new website
1. Put it in `<category>/<website-name>/` with its own `index.html`.
2. Save a 1200×750 screenshot in `assets/thumbs/`.
3. Add an entry to the `SITES` list in the root `index.html` (and to `INDS` if it is a new industry).

All brand names, prices and contact details are demo content.
