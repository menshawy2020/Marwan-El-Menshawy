# Portfolio — media status & pending assets

Merged into `main` and live, approved by Marwan on 2026-11-23.

Preview mode: add `?preview=1` to the address (e.g. `index.html?preview=1#work/charles-american-food`), or `#preview` on hosts that drop query strings (such as the private Claude preview page).
Preview mode shows projects in review, pending-file placeholders and "temporary" labels. The public site hides all three.

## Projects

| Project | Category | Status | Photos live | Cover |
|---|---|---|---|---|
| Emerald Elegance | Fashion & Editorial | Published | 6 | DSC_0078 |
| Champagne Glow | Fashion & Editorial | Published | 7 | DSC_0056 |
| Bridal Editorial (Makeup Artist: Nayera) | Beauty & Makeup | Published, **temporary media** | 10 | WhatsApp 2026-11-20 2.04.05 AM (2) |
| Alexandria Stadium | Architecture & Heritage | Published | 3 (+5 pending) | DSC_0151 |
| Landscape | Landscape | Published | 10 (+1 photo, +1 video pending) | 20260716_194813 |
| Charles American Food | Food & Restaurants | Published | 6 retouched; AI pasta not approved | DSC_0031 retouch |

## Image treatment

| Label | Meaning | Images |
|---|---|---|
| Original | Optimised only (resize, WebP, metadata removed). No edits | Emerald, Champagne, Stadium, Landscape |
| Temporary | WhatsApp-compressed copies, replace with camera originals | Bridal (all 10) |
| Retouched | Conventional colour & light grade on the original photo (Version A) | Charles DSC_0030, DSC_0031 |
| AI-composited | None. Version B was tested and rejected (see below) | none |
| Contains AI-generated elements | Labelled on the site, never a cover, last in gallery, hidden until approved | "Golden Baked Pasta with Bubbly Cheese.png" |

Version B (background composite) was rejected. Automatic subject masking left out the chef's gloved hand (DSC_0030) and cut through the pan rim (DSC_0031), so both would have been altered. That breaks the rule to preserve hands and utensils.

## Pending assets (over Google Drive connector's 10 MB limit)

- Landscape: 20250614_192432(2).jpg, 20261021_145449_1.mp4 (video)

Each is listed in `PROJECTS` with `pending: true`. It appears as a labelled placeholder in preview mode only.

## Other notes

- DSC_0030 and DSC_0031 in the Charles folder were byte-identical duplicates (same checksum), so each is used once. Drive originals are untouched.
- Service photos: Event (bridal-08, temporary), Media Coverage (Stadium DSC_0151), Corporate (Stadium DSC_0131), Brand (Charles DSC_0031 retouch), Content Creation (bridal-06, temporary), Behind-the-Scenes (bridal-07, temporary).
- Contact: WhatsApp +20 111 848 4442, marwan.menshawy2026@gmail.com, instagram.com/maro_mensho. LinkedIn removed.
- About portrait: pending an authentic photo of Marwan. The 15-year figure is pending final confirmation.
- Insights: three drafts, hidden from the public site and menu until one is published.
- GPS location data was found in all 10 landscape originals and removed from every web copy.
- The Charles images (two Version A retouches and the AI pasta image) are prepared, but they're not committed. This repository is public, so they stay out until each is approved. In the data they're marked `held: true`.

## Update 2026-11-23 (final)
- Portraits from Drive folder 07-Portrait: hero = 20260911_174611 (suit), About = 20260606_175431 (outdoors), About small = 20260305_085505 (mirror). GPS removed.
- Charles American Food is published with the two approved Version A retouches. The AI pasta image is not approved: it's not on the site and not in the repo.
- 15 years of photography is confirmed by Marwan.

## Update 2026-11-28 — Featured film: The Art of Beauty
- Vertical bridal beauty film (9:16, 25 s, soft sound design, no music, no dialogue), shown as the featured piece at the top of Portfolio, with a full-screen viewer.
- Text and credits are in `FILM` in `index.html` (approved wording; keep spelling): Makeup Artist Naiara El Khatib · Bridal Veil Styling Malak Vel Designer · Photography & Videography Marwan El Menshawy. No client name.
- Media files (add these to the repo; the site points at them):
  - `video/bride-b-modern-beauty-reel.mp4` (1080x1920, larger screens)
  - `video/bride-b-modern-beauty-reel-720.mp4` (720x1280, screens 768 px and below)
  - `images/work/the-art-of-beauty/bride-b-modern-beauty-reel-poster.jpg` (poster)
  - `images/work/the-art-of-beauty/bride-b-modern-beauty-reel-poster-alt.jpg` (used as the Photo & Video Editing service image)
- New service: Photo & Video Editing (7 services in total). VideoObject structured data added in `<head>`.
- Open question: the Bridal Editorial credit says "Nayera"; the film credit says "Naiara El Khatib". Check whether this is the same artist and align the spelling.

## Update 2026-11-28 — Editing service video
- The Photo & Video Editing service now shows a muted 6.4 s loop instead of a still: `video/editing-reel-loop.mp4` (864x1080, 4:5, ~1 MB, no audio), poster `images/work/editing/editing-reel-poster.jpg`.
- Source: the final hero shots ("A moment of Timeless Beauty") of Bride_A_Luxury_Editorial_V5_Final_Preview and Bride_B_Signature_Luxury_Editorial_V1, taken from their finished graded shot files (segments_v5/seg_20_198, segments_b1/seg_20_320), joined with soft white flashes so the loop is seamless.
- It plays only while that service is open and the section is on screen; it pauses otherwise, and with reduced motion only the poster shows.

## Update 2026-11-29 — Editing loop uses Bride B V2
- Bride B part of the editing loop now comes from Bride_B_Signature_Luxury_Editorial_V2 (segments_b2/seg_21_320, warmer/brighter V2 grade) instead of V1. File renamed to `video/editing-reel-loop-v2.mp4` so browsers fetch the new version.
- The loop is still silent (it autoplays muted), so V2's sound is not heard on the site.

## Update 2026-11-30 — Editing loop now has V2 sound
- `video/editing-reel-loop-v3.mp4` adds 6.4 s of the Bride_B_Signature_Luxury_Editorial_V2 mix (V2 timeline ~61.1–67.5 s: veil reveal into the final shot). Music is original to the project; owner approved public use.
- Starts muted (browsers block autoplay with sound); a sound button on the video turns it on/off.

## Update 2026-11-30 — Featured film is now Bride B V2
- "The Art of Beauty" now plays Bride_B_Signature_Luxury_Editorial_V2 (1:26, 9:16, original music and sound design) instead of the 25 s modern beauty reel.
- Files: `video/the-art-of-beauty-v2.mp4` (1080x1920, ~29 MB), `video/the-art-of-beauty-v2-720.mp4` (720x1280, ~12 MB, screens 768 px and below), poster `images/work/the-art-of-beauty/the-art-of-beauty-v2-poster.jpg` (final look, 64.5 s).
- The old reel files (listed above) were removed from the repo. Encoded on the laptop from the 300 MB master with `previews\web\encode_b2v2_web.bat`.
