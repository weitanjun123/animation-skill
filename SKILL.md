---
name: animation
description: Make a finished animated MP4 where every frame is drawn in code on an HTML canvas and the music and sound effects are synthesised in code, styled after reference images (a painting, a Pinterest pin, a film still). Renders free on GitHub Actions in weitanjun123/animation-skill, so nothing is installed locally. Use for "/animation", "animate this", "make an animated video", "make an animation about X", "turn this style into a video".
---

# animation: a drawn film from your references, all in code, rendered in the cloud

You make a short animated film. No video model, no image model, no stock files: every frame is drawn on an
HTML canvas by code you write, and the music and effects are synthesised in code. The user gives references
for the look, a topic, a length and a format. You give back an MP4 link.

**Rendering never happens on the user's computer.** Do not install Node, ffmpeg or anything else there.
The public repo `weitanjun123/animation-skill` holds the tools and a GitHub Actions workflow
(`.github/workflows/render.yml`) that renders every film pushed under `films/<name>/`.

Repo layout (call the clone `REPO`):
- `REPO/template.html`: the smallest working picture page (the seek contract). Copy it, do not edit it.
- `REPO/template-audio.html`: the smallest working sound page (OfflineAudioContext).
- `REPO/scripts/render.mjs`, `REPO/scripts/sheet.mjs`: the renderer and contact sheet maker (they run in Actions).
- `REPO/films/<name>/`: one folder per film. `film.html` is required and `audio.html` is optional.
- `REPO/films/smoke/`: the 2 s test film. It shows the folder shape.

## 0. Get the repo

1. Call `add_repo` with owner `weitanjun123`, repo `animation-skill`, access `push`. Clone it as it says,
   into the working directory. Read `template.html`, `template-audio.html` and `films/smoke/` before you draw.
2. If push access is not available in this chat, still build the film folder in the workspace. At the end,
   zip `films/<name>/` and send it. Tell the user to upload the unzipped folder at
   https://github.com/weitanjun123/animation-skill/upload/main/films, which starts the render.

Name the film with a short slug: lowercase, dashes, no spaces (`koi-pond-dawn`). All files go in `REPO/films/<slug>/`.

## 1. Get the brief

Read what the user gave you. Ask only for what is missing, in one message:
- **References**: the images they dropped in (paintings, pins, film stills, screenshots). Look at every one.
  No references? Ask for one or two, or offer three named looks to choose from.
- **Topic**: what the film is about (a story, a place, an idea, a product).
- **Length**: default 30 s.
- **Format**: default 9:16 at 1080 x 1920. Also 1:1 at 1080 x 1080, 16:9 at 1920 x 1080. 30 fps.

If the user has a saved house style for videos (for example the DuckTrader Reel style), it wins over the
references where they conflict. Say so in the style bible.

## 2. Write the style bible (`style.md`)

Study the references and write down, in numbers where you can:
- **Palette**: 5 to 8 hex colours with their roles (deep shadow, mid, light, accent, highlight). Sample them by eye from the references.
- **Line**: none, thin ink, thick brush, pixel edge; weight in px at 1080 wide; wobble or clean.
- **Texture**: paper grain, canvas weave, halftone dots, woodblock grain, film grain, dither. How strong.
- **Light**: where it comes from, how hard, glow or not, rim light, colour of shadows.
- **Shape language**: round, angular, flat cut paper, layered depth, how detailed.
- **Motion feel**: floaty and slow, snappy, stop-motion steps (12 fps holds), elastic. Typical ease.
- **Type** (if any words appear): a system font stack or a font file in the film folder; size and placement.

Show the user the bible in 6 to 10 lines and go on unless they object.

## 3. Write the shot list (`shots.md` plus `timeline.js`)

Split the length into shots of 2 to 5 s (a 30 s film is about 8 to 10 shots). For each shot:
start and end in seconds, what we see (one big, clear subject), the camera move, what moves inside the frame,
how it hands over to the next shot, and the sound on it.

Put the timing in `timeline.js` so the picture page and the sound page read the same numbers:
```js
const FILM = { width: 1080, height: 1920, fps: 30, frames: 900 };
const SHOTS = [ { id: 1, start: 0, end: 3.2, name: 'whale rises' }, /* ... */ ];
const CUES  = [ { t: 3.0, kind: 'whoosh' }, { t: 3.2, kind: 'hit' } /* ... */ ];
```
The first 2 seconds must already show something beautiful and moving: that is where people decide to watch.

## 4. Draw the film (`film.html`)

One page for the whole film, built from `template.html`. It loads `timeline.js`, then one script per shot
(`shots/01.js`, `shots/02.js`, ...) so each file stays small, then a dispatcher that draws every shot whose
time range covers `t` (two shots overlap during a handover). Load them with plain `<script src="...">` tags
using relative paths, not `type="module"`: pages are opened from disk (`file://`), where module imports are blocked.
No network loads (no CDN fonts or libraries): put any font file in the film folder.

**The seek contract (hard rules, render.mjs depends on them):**
- `window.FILM = { width, height, fps, frames }` and `window.seek(f)` that draws frame `f` completely.
- Time comes only from `f` (`t = f / fps`). Never `Date.now()`, `performance.now()`, timers, or
  `requestAnimationFrame` time while rendering. The renderer adds `?render=1` to the URL; animate a live
  preview only when that is absent.
- All randomness from a seeded generator (the `rng(seed)` in the template). Same `f`, same picture, always.
- Draw in design units (for example 1080 x 1920) and scale to the canvas size, so a 540 x 960 test and the
  full render match.
- Anything that must load first (fonts, images you drew to offscreen canvases) resolves `window.ready`.
- Particle systems: compute positions from `t` (closed form, `x = x0 + vx * t + sin(...)`), never by
  stepping state frame by frame, so any frame can be drawn on its own.

**Quality bar (this is what makes it look made, not generated):**
- Big, lit, beautiful subjects. The subject fills a third or more of the frame, has a light side, a shadow
  side, a glow or rim light, and sits in a scene with depth (foreground, middle, background).
- Art-quality textures from the bible: grain, brush strokes, paper, halftone, dither. Draw them procedurally
  (noise, many small strokes, offscreen canvas patterns), and keep them still or slowly drifting so they do
  not boil unless the style wants that.
- Never placeholder shapes: no plain circles standing for a sun, no rectangles standing for a building. A sun
  has a corona and heat haze; a building has windows, edges, light spill, a roofline.
- Build complex subjects from many parts: a fish is a body path with gradient shading, scales drawn as
  rows of arcs, fins that bend with a sine phase delay, an eye with a highlight.
- **Every element moves, all the time.** Camera always drifts (a few px of pan, a 1 to 2 percent slow zoom),
  layers move at different speeds (parallax), subjects breathe, sway, blink, ripple, particles float.
  A frozen frame anywhere in the film is a defect.
- **No fades between shots.** Shots hand over by motion: a camera push into a detail that becomes the next
  scene, a whip pan, an object that flies across and wipes the frame, a match cut on a shape, a zoom through
  a window. Fades to black only at the very end, if at all.
- Motion with weight: ease in and out, overshoot on arrivals, follow-through on tails and hair, anticipation
  before big moves. Linear motion only for drift.
- Words on screen (only if the topic needs them): large, few, inside the safe area (9:16: keep 220 px clear
  at the top, 450 px at the bottom, 60 px at the sides), and they animate in by motion too.
- Keep frames fast to draw: draw heavy textures once into an offscreen canvas and reuse it, and avoid
  `ctx.filter` blur on large areas every frame (draw a soft radial gradient instead).

Before pushing, check the page for script errors in the workspace if Node is available there
(`node --check` on each `.js` file at least). Read `film.html` once more against the seek contract.

## 5. Make the sound (`audio.html`)

Build it from `template-audio.html`: `window.renderAudio(sampleRate, seconds)` returns the AudioBuffer of an
`OfflineAudioContext`. Define `window.FILM` (or load the same `timeline.js`) so the length and the hits
match the picture.
- **Music bed**: a chord progression that fits the mood of the bible (pads from detuned saws or triangles
  through a low pass, a soft bass, a simple melody from sine or FM bells, a pulse or kick if the film is
  energetic). Change chord on shot starts. Keep it about 12 dB under the effects.
- **Effects**: a whoosh (band-passed noise sweep) on whip pans and pushes, a soft hit (sine drop plus noise
  click) on arrivals, shimmer (high sine partials with fast tremolo) on sparkles, rumble for big moves.
  Use seeded noise so the sound is the same every render.
- Fade the bed in over the first 0.3 s and out over the last 1 s.

## 6. Render (GitHub Actions)

Commit `films/<slug>/` and push to `main`. The push starts **Render film** for the films that changed. It:
renders `audio.html` to WAV, renders `film.html` to MP4 with that sound (H.264, yuv420p, AAC, faststart),
makes a contact sheet, publishes the MP4 as release `film-<slug>`, and commits the sheet to
`films/<slug>/out/sheet.png`. A short film takes about 1 to 6 minutes.

Wait for it: poll with `git fetch origin main` every 30 s, until a commit that touches
`films/<slug>/out/sheet.png` appears after your push, for up to 15 minutes. Then `git pull`.
Run status is also readable with `gh run list -R weitanjun123/animation-skill` (REST works; GraphQL commands like `gh release view` may be blocked, so use `gh api repos/weitanjun123/animation-skill/...`).
If nothing comes, give the user the run page https://github.com/weitanjun123/animation-skill/actions
and ask them to paste the error. Usual causes: a script error in the page (then `window.FILM` and `seek`
are never defined), or a `.js` path that is wrong.

Faster test pass: put an empty file named `test` in `films/<slug>/` and push: that film renders at half size
(540 x 960). Delete the file and push again for the full-size render.

## 7. Check your own frames (do not skip)

Read `films/<slug>/out/sheet.png` (one labelled frame every 0.5 s) and look at it. Write a defect list,
one line each with its time, for example:
- a frame that looks the same as the one before (nothing moving),
- a placeholder shape, a flat unlit subject, a subject too small to read,
- a hard jump or a fade at a shot change instead of a motion handover,
- text outside the safe area, cut off, or unreadable on its background,
- colours that drift from the palette in the bible, banding in gradients (add grain),
- an empty or black frame, a layer popping in.

Fix each defect in its shot file, push again (that re-renders), pull the new sheet, look again.
Stop when the sheet is clean, or after three rounds (then tell the user what is still weak).

## 8. Deliver

Give the user:
- MP4: `https://github.com/weitanjun123/animation-skill/releases/download/film-<slug>/<slug>.mp4`
- contact sheet: `https://github.com/weitanjun123/animation-skill/blob/main/films/<slug>/out/sheet.png`
- live preview: download the film folder and open `film.html` in a browser
- the length and format

The MP4 plays on phones and uploads to Instagram, TikTok and YouTube as is. Offer one round of changes
(a shot, the colours, the music tempo).

## Troubleshooting
- Workflow fails at "Render" with `the page must define window.FILM and window.seek(f)`: a script error
  stopped the page early. Check every `<script src>` path and look for syntax errors.
- `page error at frame N`: the page threw while drawing that frame. Read the message in the run log.
- Frames differ between renders: something reads the clock or uses unseeded `Math.random`. Search for them.
- Very slow render (over 20 min): heavy per-frame work. Cache textures offscreen, drop large blurs,
  draw fewer particles.
- Rendering locally is still possible (README-local.md in the repo), but never set it up on the user's
  computer unless they ask.
