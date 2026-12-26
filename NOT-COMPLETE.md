# Not complete

Unfinished work only. **When a task is finished, delete it from this file in the same commit.** Follow `CLAUDE.md`.

To carry on from any computer, open the repo in Claude Code and paste:

> Read CLAUDE.md and NOT-COMPLETE.md. Switch to the dev branch, install the tools if this computer does not have them, then do the first task. Show me the result on a local link before anything goes live.

---

## 1. Tara & Kabir "Taaron ki Baraat": PAUSED, the owner did not like it

**Where:** `wedding/tara-kabir/` on `dev`, not live and not on the hub. Open `http://127.0.0.1:8471/wedding/tara-kabir/` after `python tools/serve.py`. Add `?to=Sharma%20Family` for a guest's name. The owner asked for a 3D invitation more beautiful than Ishani & Vihaan.

**Idea:** Tara means star. A jewelled gold star hangs over the desert at night; the guest lights it, it opens and flies from scene to scene, and each new scene appears through a star-shaped opening. The function's name stands inside the photo, behind the couple. The guest's reply is written in stars.

**How it works:** `src/world.js` moves the camera through photos with a depth picture (`img/<name>-d.webp`: red depth, green people, blue lights), `src/star.js` is the star (three.js, no model file), `src/main.js` ties all to the scroll. After a change in `src/`: `node tools/build/build.js wedding/tara-kabir`. A new client only needs `config.js`, the title and the three preview tags. Pictures: prompts in `tools/ai-images/prompts/tara.json`, then `tools/ai-images/depth.py`.

**Owner's review, 26 December 2026: not liked.** Named: the photos of the couple, the star, and the animation and transitions between scenes. They said "later, not now". **Do not work on it or put it live until they ask.** When they do, first agree on a new direction with them; do not just polish this one.

## 2. Radhakrishnam: local only, still to be improved

**Where:** `wedding/radhakrishnam-event-planner/` on `dev`. On 2026-12-25 the owner had it **taken off the live site** and off the hub. **Do not put it live** until they say so. The animated courtyard story was rejected ("it does not make sense"). It is now a mix of the old live version and a clear planner site: `curtain.js` parts strings of flowers to show the bride, six functions each fill the screen in their own colour, then services, an arched gallery, fees in shagun envelopes, letters, cities, muhurat dates and a form.

**Left to do:** the owner's review. To go live again: its hub entry is in commit 2d2f0e1 (`assets/site.js`); its pictures are still in `assets/thumbs/wed-radhakrishnam*.jpg` and `assets/phones/` on `dev`.

## 3. BARAF: try on a real phone

**Where:** `Products/baraf-website/`, **live**. The page scroll changes the flavour (the owner did not want swiping; a Scroll and Slide switch was tried on 2026-12-25 and removed): one bar leaves through the top and the next rises out of a crown of milk. `stage.js` turns the scroll into one number, `pos`; `milk.js` bends one AI photo (`img/milk.webp`, prompt `milk-crown` in `tools/ai-images/prompts/baraf.json`). **Left to do:** a try on a real phone.

## 4. ROOH perfume site

**Where:** `Products/rooh/`, **live** since 2026-12-25 (`main` has it without `blender/`). Open it with `python tools/serve.py`, then `http://127.0.0.1:8471/Products/rooh/`. Blender scenes are in `blender/`, all steps in `final.sh` (one render at a time; Blender's Python module `bpy` is needed only to render again, not to work on the site).

**Direction the owner chose:** the palace story with smoke, rose and gold mist, sea and rain between scents, very smooth; the bottle makes its full turn; the ROOH plate is part of the 3D bottle on the front and the back only, never the sides; only the five scents have sound, always low and always nature, never music or bells, and the rest of the page is silent; no sound button (burning coal, birds, wind, sea, rain; `TRACK` and `soundMaker` in `main.js`, `rms` sets how loud); the hall behind the bottle stays dark so the bottle stands out (`WT` in `stage.js`); drops on the glass run down. Last page: carved gold doors open into a calm, classy marble palace with the live bottle, always sharp. No full-screen flower fill.

**Left to do**
1. Try it on a real phone. On a computer with a GTX 1650 it runs at about 110 fps. Still there on a first visit: two stops of about 0.2 s near the Blend Table and one of 0.2 to 0.3 s when the gold doors (`door.webp`, `hall.webp`, 3840 px) first appear; a second pass has none. The Blend Table bottle is not the cause, and neither are the 4K collection pictures (same stops with the small ones). The owner does not want a slow site.
2. The owner's review. They still have to give the real WhatsApp number, prices and reviews (the reviews are marked samples).
3. `Products/rooh-3d-landing/` and `Products/rooh-website/` are the two versions ROOH was merged from. Ask the owner before deleting them.

## 5. Hotel Celebrations, Mandawa

**Where:** `hotel/celebrations-mandawa/` on `dev` and live since 25 December 2026 (the owner asked). Open `http://127.0.0.1:8471/hotel/celebrations-mandawa/`. A real hotel, so nothing is invented: the facts come from its Instagram (`hotelcelebrationsmandawa`), its flyer there and its Agoda page.

**How it works (new site, 25 December 2026):** the idea is Mandawa's painted gates. Scrolling walks through the elephant gate to the real hotel front (lights and fireworks), in at the door, through the peacock gate into the hotel's real hall (`img/hall.webp`, joined from 35 frames of the reel Dg49iKqvngC by jhunjhunuhamara; **ask the hotel and that creator for permission**, or swap in a photo of the hall from the hotel; the image maker is not used on it because it changed the wall carving and the faces); later the golden gate opens on the real terrace, which turns to night. `film.js` draws it (WebGL: gates, hotel light, fireworks, lanterns), `main.js` moves it. Where each gate's opening sits is in `G` in `main.js`; the numbers come from `tools/ai-images/gate.py`. The four celebration paintings and the procession fill with colour when reached (`linework.py` makes the uncoloured version). The paintings are made from `tools/ai-images/prompts/hotel.json` and the footer says they are illustrations. Hotel photos are real; never make fake ones, never enlarge above strength 0.3. `config.js` holds rooms, contacts, Google rating, reviews and reels.

Reels play in Instagram's own player. Two of the hotel's own reels do not allow that: the 227K one is therefore a card that opens Instagram, the 21K one (`DfwutBCTXZw`) is left out. Captions keep an opacity between .004 and .99 on purpose: going to 0 or 1 stopped the scroll for half a second.

**Left to do**
1. The owner's changes, if any.
2. Google review texts. Google hides them without sign-in, so only the 4.7 rating with a link and two public quotes from Instagram creators are shown. Ask the owner or hotel for screenshots and put the exact words in `reviews` in `config.js`; they then show first.
3. The contact numbers. They are left out because this repo is public. With the hotel's OK put them in `people` in `config.js`. Until then WhatsApp opens with the message ready and the guest picks the contact.
4. Ask the hotel: may its photos and reels be used; is it 7 rooms (flyer, used on the site) or 4 bedrooms (Agoda); are Wi-Fi, staff languages and the check-in times (all from Agoda) right. Ask for the original Deluxe and Twin photos: ours were about 530 px wide and only enlarged.
5. Try it on a real phone.

**Check:** `node tools/check/check.js hotel/celebrations-mandawa`.

## 6. Sketchfab and Spline: first real try

**Where:** `tools/3d/sketchfab.js`, notes in `tools/README.md`. Search, the licence check and the compression are tested. Poly Haven (`tools/3d/polyhaven.js`) works without an account, so 3D work does not wait for this. **Left to do**
1. The owner could not sign up with Google or email on 2026-12-26; users report only Epic Games works for new accounts. If they get in: the owner puts their Sketchfab token in `tools/3d/.env` (once on each computer). Then run `node tools/3d/sketchfab.js check` and one real `get`: the download itself is not tested yet, and Sketchfab's pages do not clearly promise that a personal token is enough for it.
2. Spline is signed in on the office computer (26 December 2026). Its tools appear in a new chat: try one small scene there. On another computer sign in again: `/mcp` in Claude Code, spline, Authenticate.

## 7. Parked: start only when the owner asks

- `wedding/ishani-vihaan/` (Saat Dwar, seven doors) is live since 26 December 2026. Not yet tried on a real phone. `main.js` is built from `src.js` with esbuild and three (both are in `tools/build`). The music is the built-in one until a song is given.
- Gulmohar (called Shubh until 2026-12-25; `wedding/shubh/` now only sends old links on) is live with all six functions. Not yet tried on a real phone.
- `product/vera/` and `product/rooh-3d/` on `wip/home`: older perfume tries, both rejected. The owner still wants two more perfume moods one day: quiet Paris luxury, and bold single colours.
