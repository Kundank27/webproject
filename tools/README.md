# Tools

Everything here is free and runs on your own computer. Needs Windows; the image maker also needs a graphics card with about 4 GB of memory, 16 GB of RAM and 7 GB of disk.

## Install (new computer)

```powershell
powershell -ExecutionPolicy Bypass -File tools\setup.ps1
```

Run it again any time: it skips what is already installed. `-NoImageAI` leaves out the 6.5 GB image maker. The models go to an `ai-studio` folder next to this repo, or to the folder in the `AI_STUDIO` environment variable.

| Tool | What it does | Command |
|---|---|---|
| Image maker | Makes product-style pictures from text with Z-Image-Turbo (Apache 2.0), about 3 minutes each on a GTX 1650 | `tools\.venv\Scripts\python tools\ai-images\make.py tools\ai-images\prompts\shubh.json h-reception` |
| Photo enlarger | Makes a real photo larger and sharper, still the same photo, about a minute for each 1024 px tile | `tools\.venv\Scripts\python tools\ai-images\enlarge.py in.webp out.webp 4096 "sharp photo of a brick hotel front"` |
| Gate cutter | Cuts the opening out of a painted gate or window, so a page can show something behind it | `tools\.venv\Scripts\python tools\ai-images\gate.py in.png out.webp 2560` |
| Unpainted version | Turns a painting into brown outlines on plaster, so a page can fill it with colour | `tools\.venv\Scripts\python tools\ai-images\linework.py in.png out-folder name 1200` |
| Cut-out | Removes the background, saves WebP | `tools\.venv\Scripts\python tools\ai-images\cut.py hero tools\out\h-reception.png wedding\gulmohar\img\h-reception` |
| Depth for a photo | Finds how near everything in a picture is (Depth Anything V2 Small, Apache 2.0), so a page can move through it in 3D and put words behind people. Saves the picture, a phone version and the depth | `tools\.venv\Scripts\python tools\ai-images\depth.py tools\out\tk-haldi.png wedding\tara-kabir\img\haldi` |
| Page builder | Joins a site's `src/main.js` and three.js into one `main.js` (esbuild) | `node tools/build/build.js wedding/tara-kabir` |
| Site checker | Opens a site at five sizes, reports script errors, missing files, sideways scroll and broken pictures, saves screenshots | `node tools\check\check.js wedding/gulmohar` |
| 3D models, no account | Searches Poly Haven (about 520 photo-real models: vases, lamps, furniture, plants) with a numbered picture sheet in `tools/out/polyhaven` | `node tools/3d/polyhaven.js search "brass lantern"` |
| 3D model, no account | Downloads one, makes it small for the web, notes the source in `CREDITS.md` | `node tools/3d/polyhaven.js get brass_diya_lantern wedding/name/models/diya.glb` |
| 3D model finder | Searches Sketchfab for free models that allow business use, with a numbered picture sheet in `tools/out/sketchfab` | `node tools/3d/sketchfab.js search "perfume bottle"` |
| 3D model download | Downloads one, makes it small for the web, writes the credit in `CREDITS.md` next to it | `node tools/3d/sketchfab.js get <uid> Products/rooh/models/bottle.glb` |

## 3D: Poly Haven, Sketchfab and Spline

- **Poly Haven:** try this first. No account, everything is CC0, credit is not needed.
- **Sketchfab:** searching needs no account. Downloading needs a free account, and users report (December 2026) that new accounts can only be made with **Epic Games**, not with Google or email. Then copy the API token from https://sketchfab.com/settings/password into `tools/3d/.env` as `SKETCHFAB_TOKEN=...` (never committed), then run `node tools/3d/sketchfab.js check`. CC BY and CC BY-SA models need a visible credit on the page.
- Models are compressed with meshopt and WebP. In three.js: `new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`.
- **Spline:** the official server, once per computer: `claude mcp add --transport http --scope user spline https://mcp.spline.design/mcp`, then `/mcp` in Claude Code, spline, Authenticate. The free plan (December 2026) puts a Spline logo on web exports and allows 20 calls a day; no logo and 100 calls from Hobby ($15 a month); code export from Pro.

To look at a site: `python tools/serve.py` in the repo folder, then open `http://127.0.0.1:8471/wedding/gulmohar/`.

## Good to know

- **Memory:** `make.py` starts one image server and sends it every picture, because on the first computer each separate run kept about 4.4 GB until a restart. It needs 8 GB free. If it stops, run the same command again and it carries on. The server log is `tools/out/server.log`.
- Close heavy programs before making pictures. Do not run two at once, and do not run Blender at the same time.
- **Prompt that works for cut-outs:** describe one object, then add "high-end commercial product photography, seen from slightly above at a three-quarter angle, whole object fully inside the frame, isolated on a plain seamless light grey background, no text, no people".
- Pale objects on a pale stand: use `cut.py stand` instead of `hero`. Nine small things in rows of three, also white ones: `cut.py grid`.
- Hugging Face Spaces (Z-Image-Turbo, FLUX.1-schnell) make the same quality online, but only two or three pictures a day without an account.
- Free video: none found that is free, has no watermark and allows business use. Mixkit clips marked "Free License" are fine; "Restricted" ones are not.
- Higgsfield connects to Claude but needs a paid plan.
