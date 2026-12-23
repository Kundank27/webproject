# Vishal & Shrashti: image, video & song guide

Put each file in the folder shown, with **exactly** this name, then change that photo's line in `config.js` to the file path (for example `hero: { src: 'images/hero-bg.jpg' }`). Until then the site shows the sample photos and artwork it has now.

| What | Folder / file | Status |
|---|---|---|
| Opening film (envelope opens) | `video/intro.mp4` | ✅ done (your VS clip) |
| Background song | `music/song.mp3` | ✅ done |
| Save-the-date background | `video/hero.mp4` (+ `images/hero-bg.jpg`) | ✅ video done, Udaipur photo behind it |
| Events | `images/event-haldi.jpg`, `event-mehendi`, `event-sangeet`, `event-wedding`, `event-reception` | sample photos |
| Pre-wedding | `images/prewed-1.jpg` … `prewed-7.jpg` | sample photos |
| His / her memories | `images/his-1.jpg` … `his-6.jpg`, `images/her-1.jpg` … `her-6.jpg` | sample photos |
| Gallery | `images/gallery-1.jpg` … `gallery-8.jpg` | sample photos |
| Venue | `images/venue.jpg` | fallback: Jag Mandir painting |

## Rules so nothing looks blurry
1. Make images at the **largest size** the tool gives, then **upscale 2×** (Upscayl, Canva "Enhance" or Topaz). Never stretch a small image.
2. Photos: **JPG, quality 85**, about 300–800 KB (squoosh.app). PNG only where it says *transparent*.
3. Videos: **MP4 (H.264)**, at least **1080 px wide** for portrait (1080×1920) and **1920 px** for landscape. Your current `intro.mp4` is 360×640, so on big phones it looks soft. Export it at 1080×1920 if your tool allows.
4. End every **photo** prompt with:

> `, shot on Canon EOS R5, 85mm f/1.4, tack-sharp focus, ultra-detailed 8K, natural skin texture, soft daylight, pastel colour grade in blush pink, ivory, soft gold and a touch of powder blue, bright and airy, luxury Indian wedding, no text, no watermark`

5. **Negative prompt:** `dark, moody, blurry, low resolution, jpeg artifacts, extra fingers, deformed hands, distorted face, plastic skin, oversaturated, text, watermark, logo, cartoon`

---

## A. Opening film

`video/intro.mp4` is done (your VS clip). Tip: the last second should be mostly light and petals; the site floods into the save-the-date page at that point.

## B. Save-the-date background (bright, like the palace reference)

**`images/hero-bg.jpg`** (landscape 2400×1600, keep the **top 40 % calm and light** for the names):
> Dreamy pastel illustration of a white Rajasthani palace with domes and jharokhas beside a calm lake, framed by pink cherry blossom branches and blush roses in the corners, soft morning haze, pale blush and ivory sky, watercolour and gouache style, very bright and airy, lots of empty light sky at the top for text, luxury Indian wedding stationery, ultra-detailed, no people, no text

**`video/hero.mp4`** (done; silent 6–10 s loop, 1920×1080): same scene, with petals drifting slowly and gentle water ripples. Very slow camera push-in. The first and last frames should match so it loops cleanly.

## C. Events (portrait 1200×1500, bright daylight look)
- **event-haldi.jpg**: Haldi ceremony, a bride and groom laughing while family applies turmeric paste, yellow marigold decor, bright sunlit courtyard, candid
- **event-mehendi.jpg**: close-up of a bride's hands with intricate fresh henna, pastel pink and mint dupatta, floral swings and umbrellas behind, soft light
- **event-sangeet.jpg**: couple dancing on a stage decorated with pastel flowers and fairy lights, family cheering, joyful
- **event-wedding.jpg**: Indian wedding mandap of blush roses and white drapes, bride in a pastel pink lehenga and groom in an ivory sherwani taking pheras around the fire, golden hour
- **event-reception.jpg**: elegant reception lawn with a floral arch, crystal chandeliers and candles, couple in ivory and blush outfits, evening

## D. Pre-wedding (7 photos, landscape 2000×1333 for #1, the rest 1200×1500)
- **prewed-1.jpg**: couple walking hand in hand along Lake Pichola at sunrise, palace behind, wide shot
- **prewed-2.jpg**: couple on a palace balcony, the bride's pink dupatta flowing in the wind
- **prewed-3.jpg**: close-up of hands with engagement rings on rose petals
- **prewed-4.jpg**: couple laughing on a boat on the lake, pastel outfits
- **prewed-5.jpg**: couple in a field of pink flowers, soft backlight
- **prewed-6.jpg**: groom kissing the bride's forehead under a blossoming tree
- **prewed-7.jpg**: silhouette of the couple at sunset by the lake

## E. His & her memories (6 each, square 1200×1200)
Use **your real photos** here: childhood, college, friends and family. These are not a love story, just "his side" and "her side". If you generate them, keep them as simple portraits:
- **his-1…6**: Vishal: childhood photo, with friends, in a sherwani, with parents, travel, a candid smile
- **her-1…6**: Shrashti: childhood photo, with friends, in a lehenga, with parents, travel, a candid smile

## F. Gallery (8 photos, mixed portrait and landscape, 1600 px on the long side)
Your best photos from the shoot or the events. **gallery-1…8.jpg**

## G. Venue
**images/venue.jpg** (landscape 2000×1400): a real photo of the venue in daylight, or:
> Pastel watercolour painting of a white lakeside palace venue in Udaipur decorated with blush flowers for a wedding, bright daylight, soft gold details, no text

## H. Song
`music/song.mp3` is already in place. It starts with a 3-second fade-in when the guest taps "Tap to open". A copyrighted film song is fine for a private invite link. 
