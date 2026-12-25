# Rules for AI working in this repo

KAIRO's portfolio: a hub page and demo websites used to win clients. Reply to the owner in simple Hinglish. They are not a coder: show screenshots or a local link, not code.

## Start of every session

1. `git fetch`, then work on `dev`. Never start from an old copy.
2. Read `NOT-COMPLETE.md`. It holds all unfinished work. If the owner only says "continue", do the first task in it.
3. If `tools/.venv` or `tools/check/node_modules` is missing, this is a new computer: run `tools/setup.ps1` (see `tools/README.md`). Tell the owner before the 6.5 GB image model download.

## End of every session, and whenever work stops halfway

1. Unfinished work goes into `NOT-COMPLETE.md`: what is done, what is left, which files, how to check it. Write it so that an AI with no memory of the chat can carry on.
2. **Finished work is removed from `NOT-COMPLETE.md`** in the same commit that finishes it. Do not keep a "done" list; git has the history.
3. A new tool is added to `tools/setup.ps1` and `tools/README.md` in the same commit, so it installs on the next computer.
4. A lasting like or dislike from the owner is added to the taste rules below.
5. Commit and push to `dev`.

## Branches

- `main` is the **live website** (GitHub Pages). Never commit, merge or push to it unless the owner says to make it live in that conversation.
- `dev` is the normal branch. Large separate experiments use `wip/<name>` and are listed in `NOT-COMPLETE.md`.
- No Claude or AI attribution in commits or pull requests.
- **This repo is public.** Never commit keys, passwords, `.env` files, client or personal details, or private business plans.

## Before showing or publishing a site

- `node tools/check/check.js <folder>` must report ok at all five sizes. Look at the screenshots too.
- Anything a script hides or swaps must be hidden from the first paint. No CSS transition on an element GSAP animates.
- To go live, after the owner's OK: add the site to `SITES` in `assets/site.js`, a 1200×750 picture in `assets/thumbs/`, a 390×844 one in `assets/phones/`, and a row in `README.md`.
- Demo pages carry `noindex, follow`, use a made-up business and say so in the footer. Forms are visual only. Keep picture and video sources in a credits file; use only licences that allow business use.

## Taste rules (from the owner's feedback)

- **The level to reach:** one hyper-real cut-out object in the centre, a giant word behind it, the whole screen changing colour with each swipe, small matching pieces flying past with depth blur. See `wedding/gulmohar/js/stage.js`. Start from strong pictures, then build.
- "User friendly" means easy **and** spectacular, never plain. Rich and royal beats minimal.
- Every site needs its own structure and idea, not a new skin on an old one. Never use the same photo twice in one site.
- An interactive part must have an obvious use for a visitor. A 3D "dress your mandap" configurator was rejected as pointless.
- No scrolling text strips (marquees). No content that appears only on hover.
- Vertical scroll never moves things sideways. Sideways moves only by swipe, drag or arrows.
- Prefer reveals tied to scroll over things that pop in. Plenty of flowers is good on wedding sites.
- Invitations are cinematic (an object to open, music, a story), never a landing page.
- A business site must first make sense: who they are, what they do, their work, prices, contact. For the wedding planner the owner rejected an animated story and asked for a normal, beautiful site with real photos.
- Food must look like a real photo. The 3D ice bars of BARAF were rejected as not real.
- No opening round and no "swipe" hint on a slider: it only turns by itself every few seconds.
- Never zoom into a photo past its real size, and never lower the picture quality while someone is watching.
- When fixing one screen size, leave the others as they are.
- Lead with vegetarian food. The hub page is English only.
- Delete old code, files and links when a feature goes.
