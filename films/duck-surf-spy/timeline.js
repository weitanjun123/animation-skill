// Shared timing for film.html and audio.html. 128 bpm: one beat = 0.46875 s, 15 s = 32 beats.
const FILM = { width: 1080, height: 1920, fps: 30, frames: 450 };
const BPM = 128, BEAT = 60 / BPM;
const B = (b) => b * BEAT; // beat number -> seconds
const SHOTS = [
  { id: 1, start: 0, end: B(12), name: 'ride the SPY wave' },
  { id: 2, start: B(12), end: B(18), name: 'the crest, Oct 6 $779.09' },
  { id: 3, start: B(18), end: B(25), name: 'wipeout to Nov 20 $689.81' },
  { id: 4, start: B(25), end: B(28), name: 'know when to get off' },
  { id: 5, start: B(28), end: 15, name: 'end card' },
];
const CUES = [
  { b: 0, kind: 'slam' }, { b: 1, kind: 'slam' }, { b: 5, kind: 'slam-small' },
  { b: 8, kind: 'riser' }, { b: 12, kind: 'impact' }, { b: 13, kind: 'slam-small' },
  { b: 18, kind: 'wipeout' }, { b: 21, kind: 'slam' },
  { b: 24.6, kind: 'whip' }, { b: 25, kind: 'slam' }, { b: 26, kind: 'slam' },
  { b: 28, kind: 'impact' }, { b: 28, kind: 'bell' }, { b: 29, kind: 'slam-small' },
];
// chart indices into SPY (oldest first): Jul 29 low, Oct 6 crest, Nov 5 big red day, Nov 20 low
const IDX = { start: 13, crest: 61, nov5: 83, low: 94 };
window.FILM = FILM;
