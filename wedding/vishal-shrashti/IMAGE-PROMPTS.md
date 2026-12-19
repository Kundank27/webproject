# Vishal & Shrashti: image, video & song guide

Drop each file into the folder shown, with **exactly** this name. The site picks it up automatically. Until a file is there, a placeholder shows.

| What | Folder / file |
|---|---|
| Background song | `music/song.mp3` |
| Videos | `video/hero.mp4`, `video/invite.mp4`, `video/closing.mp4`, `video/film.mp4` |
| Envelope artwork | `assets/` (envelope-paper.jpg, envelope-liner.jpg, seal.png, flowers-1.png, flowers-2.png, card-paper.jpg) |
| Photos | `images/` (hero.jpg, event-haldi.jpg …) |

## Rules so nothing looks blurry
1. Generate at the **largest size** the tool offers, then **upscale 2×** (Canva "Enhance", Upscayl or Topaz). Never stretch a small image.
2. Photos: **JPG, quality 85**, about 300–800 KB each (compress at squoosh.app).
3. Envelope pieces marked **PNG** need a **transparent background**. Generate them on a plain white background, then use Canva **BG Remover** or remove.bg.
4. Add this to the end of every **photo** prompt:

> `, shot on Canon EOS R5, 85mm f/1.4, tack-sharp focus on faces and eyes, ultra-detailed 8K, natural skin texture, cinematic soft light, colour grade in blush pink, powder blue, ivory and soft gold, luxury Indian wedding aesthetic, no text, no watermark, no blur, anatomically correct hands`

5. **Negative prompt** (if your tool has one): `blurry, out of focus, low resolution, jpeg artifacts, extra fingers, deformed hands, distorted face, plastic skin, oversaturated, text, watermark, logo, cartoon`
6. **Couple photos:** upload Vishal and Shrashti's real photos as a face/character reference (Midjourney `--cref`, Leonardo/Ideogram character reference, ChatGPT image upload). Otherwise the faces will belong to strangers.

---

## A. Envelope opening (`assets/`)

The whole screen is the envelope. Four paper flaps fold open from the centre, then the card zooms into the screen.

| File | Size | Prompt |
|---|---|---|
| `envelope-paper.jpg` | 2400×2400, seamless | Flat top-down scan of luxurious handmade cotton paper in **soft powder blue** (#B4C8E2). Subtle fibre texture, faint deckled grain, even lighting, no shadows, no folds, no objects, seamless tileable texture, ultra-high resolution macro detail. |
| `envelope-liner.jpg` | 2400×2400 | Luxury envelope liner print: a dense, elegant floral pattern of **blush-pink peonies, pink garden roses and powder-blue hydrangeas** with soft eucalyptus leaves on an ivory background. Watercolour-meets-photographic realism, evenly lit, flat print, high detail, no text. |
| `seal.png` (PNG) | 1200×1200 | Top-down product photo of a single round **wax seal in dusty rose-pink wax** with a soft pearlescent sheen. Irregular hand-poured edges, embossed elegant script monogram **"V & S"** in the centre, a small pressed dried flower at one edge. Isolated on pure white, soft studio light, ultra-sharp macro. *(Check the letters. If the AI spells them wrong, generate it without letters; the site writes V&S on it for you.)* |
| `flowers-1.png` (PNG) | 2000×2000 | Lush corner floral arrangement for the top-left corner of a wedding invitation: **blush-pink garden roses, pale pink peonies, powder-blue hydrangea clusters**, white baby's breath and trailing eucalyptus. The arrangement flows diagonally from the top-left corner towards the centre. Photorealistic, soft daylight, isolated on pure white, ultra-detailed petals. |
| `flowers-2.png` (PNG) | 2000×2000 | Same style as flowers-1 but a smaller, airier spray, with fewer roses and more hydrangea and trailing greenery, for the opposite corner. Isolated on pure white. *(The site rotates it 180° automatically for the bottom-right corner.)* |
| `card-paper.jpg` | 1400×1960 (5:7) | Flat scan of thick ivory cotton paper card stock with a soft deckled edge texture and a very faint gold-foil floral border pattern around the edges. Plain centre (text goes there), even lighting, ultra-high resolution. |

## B. Photos (`images/`)

| File | Size / shape | Prompt |
|---|---|---|
| `hero.jpg` | 2400×1350 (16:9), couple **in the upper half**, names go at the bottom | Cinematic wide portrait of the Indian couple on a white marble palace terrace in Udaipur at golden hour. **Groom in an ivory sherwani with a powder-blue safa and pearl mala; bride in a blush-pink lehenga with silver-gold zardozi and a sheer dupatta.** Soft lake and palace behind, pink bougainvillea, gentle wind in the dupatta. |
| `invite-bg.jpg` | 2400×1600, dark & moody | Dark, moody still life of **blush roses and powder-blue hydrangeas** with candles on a deep navy background. Chiaroscuro lighting, lots of dark negative space in the centre (text sits on top). |
| `event-haldi.jpg` | 2000×1250 | Haldi ceremony: the bride laughing as family smear turmeric on her cheeks. Yellow marigold canopy, white and yellow outfits, sunlight, joyful, candid. |
| `event-mehendi.jpg` | 2000×1250 | Mehendi: close-up of the bride's hands with intricate fresh henna, pink and blue florals around, the mehendi artist's cone in frame, pastel decor. |
| `event-sangeet.jpg` | 2000×1250 | Sangeet night: the couple dancing on a stage of fairy lights and pink and blue floral arches, family cheering, warm bokeh lights. |
| `event-wedding.jpg` | 2000×1250 | Shubh Vivah: a lakeside mandap of **blush roses, white orchids and blue hydrangea**, sacred fire, couple taking pheras at dusk, lanterns reflecting in the water. |
| `event-reception.jpg` | 2000×1250 | Reception: an elegant palace terrace at night with long dinner tables, candles, crystal chandeliers, blush and ivory florals, the couple entering. |
| `prewed-1.jpg` | 2400×1350 (16:9) **big centre frame** | The couple walking hand in hand along the ghats of Lake Pichola at golden hour, the City Palace behind, wide cinematic shot. |
| `prewed-2.jpg` … `prewed-7.jpg` | 1200×900 | Six pre-wedding moments: (2) silhouette twirl at sunset on a rooftop; (3) fingers intertwined with engagement ring, macro; (4) laughing under a pink bougainvillea arch; (5) forehead kiss in a mustard field; (6) sitting on old haveli steps sharing chai; (7) the couple framed in a jharokha window. |
| `film-poster.jpg` | 2400×1350 | A frame from the pre-wedding film: the couple silhouetted against a blush-pink sky over the lake. |
| `his-1.jpg` … `his-6.jpg` | 1200×1500 (4:5) | **Vishal's real photos**: childhood, school, college, friends, travel, recent portrait. No captions needed. |
| `her-1.jpg` … `her-6.jpg` | 1200×1500 (4:5) | **Shrashti's real photos**: same idea. |
| `gallery-1.jpg` … `gallery-8.jpg` | any (mix of portrait, square, wide) | Your best couple / family / decor photos. |
| `venue.jpg` | 2400×1600 | The venue lit for the wedding at dusk: an ivory marble pavilion, floral chandeliers, lake reflections, warm lanterns lining the path. No people. |
| `closing.jpg` | 2400×1350 (16:9), dark centre | Silhouette of the couple holding hands on a palace terrace at blue hour over Lake Pichola, calm dark sky in the middle, distant city lights. |

## C. Videos (`video/`)
- **hero.mp4**: 10–20 s silent loop behind the names (couple walking, dupatta in the wind, slow motion). 1920×1080, H.264, under 15 MB.
- **invite.mp4**: optional slow loop behind the invitation text (flowers swaying, diyas flickering). Under 10 MB.
- **closing.mp4**: optional slow loop behind the thank-you (sunset, couple silhouette). Under 10 MB.
- **film.mp4**: the pre-wedding film **with sound**. A play button appears automatically. When it plays, the background song pauses, and it resumes after. 1080p, under 60 MB (compress with HandBrake, "Fast 1080p30").

Tip: for mobile data, keep the background loops short and small.

## D. Song (`music/`)
- **song.mp3**: MP3, 128–192 kbps, ideally under 6 MB. It fades in when the guest breaks the seal. A music button (bottom right) lets guests pause it.

---
### Canva steps
**Apps → Magic Media → Photo**. Paste the prompt plus the suffix and choose the matching shape. Download as JPG/PNG at the largest size. Then use **Edit photo → BG Remover** for the PNG pieces, and **Enhance** to upscale.
