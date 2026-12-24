# Not complete

Unfinished work only. **When a task is finished, delete it from this file in the same commit.** Follow `CLAUDE.md`.

To carry on from any computer, open the repo in Claude Code and paste:

> Read CLAUDE.md and NOT-COMPLETE.md. Switch to the dev branch, install the tools if this computer does not have them, then do the first task. Show me the result on a local link before anything goes live.

---

## 1. Shubh: add Reception, the sixth function

**Where:** `wedding/shubh/`. The site is live with five functions (not yet tried on a real phone). Add Reception on `dev`, then ask the owner before it goes to `main`. A wedding planner site with a swipe stage. Haldi, Mehendi, Sangeet, Baraat and Pheras work. Reception's text, colours and price are written, but its picture was never made because the computer ran out of memory. It needs a computer with 16 GB of RAM; the 8 GB laptop cannot do it.

**Left to do**
1. Make the pictures: `make.py tools\ai-images\prompts\shubh.json h-reception b-reception` (commands in `tools/README.md`).
2. Cut them out: `cut.py hero tools\out\h-reception.png wedding\shubh\img\h-reception`, then `cut.py pieces tools\out\b-reception.png wedding\shubh\img\s-reception`. Look at each piece and delete the bad ones.
3. In `wedding/shubh/img/bits.json` add `"reception": ["s-reception-0", ...]` with the good pieces.
4. In `wedding/shubh/js/data.js` take `wait: true` off Reception, and remove the `wait` filter and its comment.
5. In `wedding/shubh/js/main.js` the Reception photo in the "real weddings" list has empty strings for the cut-out's width and position. Give it values like the others (`'30%', '-8%'`).

**Check:** six dots on the stage, the cake is not cut off on a phone, and the chooser shows six cards on one row on a computer.

## 2. ROOH perfume site

**Where:** `Products/rooh/` on `dev`. Open it with `python -m http.server 8471`, then `http://127.0.0.1:8471/Products/rooh/`. Blender scenes are in `blender/`, all steps in `final.sh` (one render at a time; Blender's Python module `bpy` is needed only to render again, not to work on the site).

**Direction the owner chose:** the palace story with smoke, rose and gold mist, sea and rain between scents, very smooth; the bottle makes its full turn; the ROOH plate is part of the 3D bottle on the front and the back only, never the sides; only the five scents have sound, always low and always nature, never music or bells, and the rest of the page is silent; no sound button (burning coal, birds, wind, sea, rain; `TRACK` and `soundMaker` in `main.js`, `rms` sets how loud); the hall behind the bottle stays dark so the bottle stands out (`WT` in `stage.js`); drops on the glass run down. Last page: carved gold doors open into a calm, classy marble palace with the live bottle, always sharp. No full-screen flower fill.

**Left to do**
1. 4K pictures for the collection: `img/w-*.webp` must be 3840 px wide. If they are smaller, render `cards.py` as in `final.sh`, then `pack3.py cards`. (The last page is already 4K.)
2. Measure smoothness on a real phone. Measured on an i3 laptop with Intel graphics: 60 fps almost everywhere, and the stop in the middle of the scroll (rain sound) is fixed. Still there on a first visit: one stop of 0.15 to 0.18 s just before the Blend Table, when its bottle (`RoohBottle` in `stage.js`) prepares its shaders. The owner does not want a slow site.
3. The owner's review. They still have to give the real WhatsApp number, prices and reviews (the reviews are marked samples).
4. `Products/rooh-3d-landing/` and `Products/rooh-website/` are the two versions ROOH was merged from. Ask the owner before deleting them.

## 3. Hotel Celebrations, Mandawa

**Where:** `hotel/celebrations-mandawa/` on `dev`. **The owner said: do not make it live.** Open `http://127.0.0.1:8471/hotel/celebrations-mandawa/`. A real hotel, so nothing is invented: the facts come from its Instagram (`hotelcelebrationsmandawa`), its flyer there and its Agoda page.

**How it works:** `house.js` lights the hotel's own front photo again (dusk, night, lamps, fireworks); `main.js` moves the camera with the scroll and runs the "Who is coming?" planner; `config.js` holds what the hotel may want to change. In the front photo the electric wires were removed and two closed doors were opened by photo editing.

**Left to do**
1. The owner's review.
2. The contact numbers. They are left out because this repo is public. The hotel shows them on its Instagram flyer. With the hotel's OK put them in `people` in `config.js`; the WhatsApp button and the phone list then use them. Until then WhatsApp opens with the message ready and the guest picks the contact.
3. Ask the hotel: may its photos be used; is it 7 rooms (flyer, used on the site) or 4 bedrooms (Agoda); are Wi-Fi and the 11 am to 6 pm check-in (both from Agoda) right. Better photos of the Deluxe and Twin rooms would help, the present ones are only about 530 px wide.
4. Try it on a real phone. Measured only in a desktop browser: 58 fps, short stops up to 0.15 s near the town photos.

**Check:** `node tools/check/check.js hotel/celebrations-mandawa`.

## 4. Parked: start only when the owner asks

- `product/vera/` and `product/rooh-3d/` on `wip/home`: older perfume tries, both rejected. The owner still wants two more perfume moods one day: quiet Paris luxury, and bold single colours.
