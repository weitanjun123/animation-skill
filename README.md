# animation: a skill that draws whole films in code

Give Claude a few reference images (a painting, a Pinterest pin, a still from a film), a topic, a length and
a format. Claude plans the shots, draws every frame on an HTML canvas in code, makes the music and sound
effects in code, checks its own frames, and gives you an MP4. No video model, no image model, nothing paid.

**Nothing to install on your computer.** Rendering runs free on GitHub Actions (this repo is public).

## How it works
1. In any Claude chat, drop in reference images and say: `/animation a koi pond at dawn, 30 seconds, 9:16`.
2. Claude writes `films/<name>/` in this repo: `style.md`, `shots.md`, `timeline.js`, `film.html`,
   `shots/*.js`, `audio.html`. Then it pushes.
3. The push starts the **Render film** workflow (`.github/workflows/render.yml`). It installs Node,
   ffmpeg and Chromium on GitHub's machine, renders the sound and every frame, and makes a contact sheet.
4. The results:
   - MP4: `https://github.com/weitanjun123/animation-skill/releases/download/film-<name>/<name>.mp4`
   - contact sheet: committed to `films/<name>/out/sheet.png`, and also on the same release
5. Claude pulls the sheet, looks for defects, fixes the shots, pushes again, and repeats up to 3 rounds.

You can also render by hand: **Actions → Render film → Run workflow** and type the film name
(`size: test` renders at half size, which is faster).

Each render takes about 3 to 6 minutes, including about 1 to 2 minutes of setup.

To preview a film, open `films/<name>/film.html` in any browser. It plays live, with nothing to install.

## What is inside
| file | what it does |
|---|---|
| `SKILL.md` | the step by step workflow Claude follows (cloud render) |
| `template.html` | a 2 second example page that shows the seek contract (`window.FILM`, `window.seek(f)`) |
| `template-audio.html` | an example sound page (music bed plus a whoosh, made with Web Audio) |
| `scripts/render.mjs` | renders a page to MP4, an audio page to WAV, and joins parts with the sound |
| `scripts/sheet.mjs` | makes a contact sheet (one frame every 0.5 s) or a single still for checking |
| `scripts/package.json` | the one dependency: Playwright 1.65.1 |
| `films/smoke/` | the 2 s moon over a lake test film |
| `.github/workflows/render.yml` | the cloud renderer |

## Render locally instead (optional)
See [README-local.md](README-local.md): Node 18+, ffmpeg, `npm install` in `scripts/`, then
`node render.mjs video ../films/<name>/film.html --out out.mp4`.
