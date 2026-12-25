# Not complete

Unfinished work only. **When a task is finished, delete it from this file in the same commit.** Follow `CLAUDE.md`.

To carry on from any computer, open the repo in Claude Code and paste:

> Read CLAUDE.md and NOT-COMPLETE.md. Switch to the dev branch, install the tools if this computer does not have them, then do the first task. Show me the result on a local link before anything goes live.

---

## 1. Radhakrishnam: local only, still to be improved

**Where:** `wedding/radhakrishnam-event-planner/` on `dev`. On 2026-12-25 the owner had it **taken off the live site** and off the hub. **Do not put it live** until they say so. The animated courtyard story was rejected ("it does not make sense"). It is now a mix of the old live version and a clear planner site: `curtain.js` parts strings of flowers to show the bride, six functions each fill the screen in their own colour, then services, an arched gallery, fees in shagun envelopes, letters, cities, muhurat dates and a form.

**Left to do:** the owner's review. To go live again: its hub entry is in commit 2d2f0e1 (`assets/site.js`); its pictures are still in `assets/thumbs/wed-radhakrishnam*.jpg` and `assets/phones/` on `dev`.

## 2. BARAF: Scroll and Slide switch, waiting for the owner's OK

**Where:** `Products/baraf-website/`. The scroll version is **live**; the switch is on `dev` only. The owner asked for both ways of changing the flavour, with a choice at the side. **Scroll** (the start): the page scroll sends the bar out through the top. **Slide**: the stage is one screen high, bars go sideways by drag, arrows, dots, and by themselves every 4 s. A sideways drag also works in Scroll. In `stage.js`, `pos` is the flavour and `axis` the direction (0 up, 1 sideways); `setWay` switches. `milk.js` bends one AI photo (`img/milk.webp`, prompt `milk-crown` in `tools/ai-images/prompts/baraf.json`).

**Left to do:** the owner's OK, then live; a try on a real phone.

**Check:** `python tools/serve.py`, open `http://127.0.0.1:8471/Products/baraf-website/`, use both buttons; `node tools/check/check.js Products/baraf-website`.

## 3. ROOH perfume site

**Where:** `Products/rooh/`, **live** since 2026-12-25 (`main` has it without `blender/`). Open it with `python tools/serve.py`, then `http://127.0.0.1:8471/Products/rooh/`. Blender scenes are in `blender/`, all steps in `final.sh` (one render at a time; Blender's Python module `bpy` is needed only to render again, not to work on the site).

**Direction the owner chose:** the palace story with smoke, rose and gold mist, sea and rain between scents, very smooth; the bottle makes its full turn; the ROOH plate is part of the 3D bottle on the front and the back only, never the sides; only the five scents have sound, always low and always nature, never music or bells, and the rest of the page is silent; no sound button (burning coal, birds, wind, sea, rain; `TRACK` and `soundMaker` in `main.js`, `rms` sets how loud); the hall behind the bottle stays dark so the bottle stands out (`WT` in `stage.js`); drops on the glass run down. Last page: carved gold doors open into a calm, classy marble palace with the live bottle, always sharp. No full-screen flower fill.

**Left to do**
1. Try it on a real phone. On a computer with a GTX 1650 it runs at about 110 fps. Still there on a first visit: two stops of about 0.2 s near the Blend Table and one of 0.2 to 0.3 s when the gold doors (`door.webp`, `hall.webp`, 3840 px) first appear; a second pass has none. The Blend Table bottle is not the cause, and neither are the 4K collection pictures (same stops with the small ones). The owner does not want a slow site.
2. The owner's review. They still have to give the real WhatsApp number, prices and reviews (the reviews are marked samples).
3. `Products/rooh-3d-landing/` and `Products/rooh-website/` are the two versions ROOH was merged from. Ask the owner before deleting them.

## 4. Hotel Celebrations, Mandawa

**Where:** `hotel/celebrations-mandawa/` on `dev`. **The owner said: do not make it live.** Open `http://127.0.0.1:8471/hotel/celebrations-mandawa/`. A real hotel, so nothing is invented: the facts come from its Instagram (`hotelcelebrationsmandawa`), its flyer there and its Agoda page.

**How it works:** `house.js` lights the hotel's own front photo as you scroll: evening falls, the windows and lights come on, the camera moves in. The owner likes this animation; only the blurry picture was the problem. So the photo is now 4096 px (`img/house-4k.webp`, phones get `img/house-m.webp`) and the zoom stops at about 2x. Never zoom it further. The front, terrace, Deluxe and Twin photos were enlarged with `tools/ai-images/enlarge.py` at strength 0.3. At 0.5 it invents a different terrace, so do not go higher. The terrace is that result mixed with 65% of the real photo to keep the leaves sharp. `main.js` runs the "Who is coming?" planner; `config.js` holds what the hotel may want to change. In the front photo the electric wires were removed and two closed doors were opened by photo editing.

**Left to do**
1. The owner's review.
2. The contact numbers. They are left out because this repo is public. The hotel shows them on its Instagram flyer. With the hotel's OK put them in `people` in `config.js`; the WhatsApp button and the phone list then use them. Until then WhatsApp opens with the message ready and the guest picks the contact.
3. Ask the hotel: may its photos be used; is it 7 rooms (flyer, used on the site) or 4 bedrooms (Agoda); are Wi-Fi and the 11 am to 6 pm check-in (both from Agoda) right. Ask for the original photos of the Deluxe and Twin rooms: ours were about 530 px wide and are only enlarged and cleaned, so no real detail was added.
4. Try it on a real phone.

**Check:** `node tools/check/check.js hotel/celebrations-mandawa`.

## 5. Parked: start only when the owner asks

- Gulmohar (called Shubh until 2026-12-25; `wedding/shubh/` now only sends old links on) is live with all six functions. Not yet tried on a real phone.
- `product/vera/` and `product/rooh-3d/` on `wip/home`: older perfume tries, both rejected. The owner still wants two more perfume moods one day: quiet Paris luxury, and bold single colours.
