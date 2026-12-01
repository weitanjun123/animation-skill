// Shared timing for film.html and audio.html.
const FILM = { width: 1080, height: 1920, fps: 30, frames: 600 }; // 20 s
const SHOTS = [
  { id: 1, start: 0.0, end: 4.3, name: 'pond surface at dawn' },
  { id: 2, start: 4.0, end: 9.2, name: 'push through the surface' },
  { id: 3, start: 9.0, end: 14.2, name: 'three koi circle' },
  { id: 4, start: 14.0, end: 20.0, name: 'whip up to sun over bridge' },
];
const CUES = [
  { t: 4.0, kind: 'whoosh-long' },
  { t: 6.4, kind: 'splash' },
  { t: 14.0, kind: 'whoosh' },
  { t: 14.85, kind: 'splash' },
  { t: 15.0, kind: 'bell' },
  { t: 15.2, kind: 'shimmer' },
];
window.FILM = FILM;
