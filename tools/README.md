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
| Site checker | Opens a site at five sizes, reports script errors, missing files, sideways scroll and broken pictures, saves screenshots | `node tools\check\check.js wedding/gulmohar` |

To look at a site: `python tools/serve.py` in the repo folder, then open `http://127.0.0.1:8471/wedding/gulmohar/`.

## Good to know

- **Memory:** `make.py` starts one image server and sends it every picture, because on the first computer each separate run kept about 4.4 GB until a restart. It needs 8 GB free. If it stops, run the same command again and it carries on. The server log is `tools/out/server.log`.
- Close heavy programs before making pictures. Do not run two at once, and do not run Blender at the same time.
- **Prompt that works for cut-outs:** describe one object, then add "high-end commercial product photography, seen from slightly above at a three-quarter angle, whole object fully inside the frame, isolated on a plain seamless light grey background, no text, no people".
- Pale objects on a pale stand: use `cut.py stand` instead of `hero`. Nine small things in rows of three, also white ones: `cut.py grid`.
- Hugging Face Spaces (Z-Image-Turbo, FLUX.1-schnell) make the same quality online, but only two or three pictures a day without an account.
- Free video: none found that is free, has no watermark and allows business use. Mixkit clips marked "Free License" are fine; "Restricted" ones are not.
- Higgsfield connects to Claude but needs a paid plan.
