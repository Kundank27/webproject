# Website Portfolio

Demo websites grouped by industry. The root `index.html` is the portfolio page that links to each one.

```
index.html                                   Portfolio home (categories)
assets/thumbs/                               Screenshots used on the portfolio page
wedding/
  radhakrishnam-event-planner/               Wedding planner site, 3 themes
    maroon-gold/  emerald/  blush/           One folder per theme
    index.html                               Opens the last-used theme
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
  ayana/                                     Multispeciality clinic (ECG intro, X-ray lens, 3D point-cloud body, lanyard badges, Rx pad)
gym/
  gravity/                                   Strength gym (barbell loader, Matter.js physics hero, intensity dial, split-flap timetable, lockers)
```

## Adding a new website
1. Put it in `<category>/<website-name>/` with its own `index.html`.
2. Save a 1200×750 screenshot in `assets/thumbs/`.
3. Add a card for it in the root `index.html` (copy an existing `.proj` block).

All brand names, prices and contact details are demo content.
