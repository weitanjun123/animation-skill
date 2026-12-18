// Shared timing. Song: 150.02 s, ~129 bpm (beat times detected from the real MP3 -> data.js BEATS).
const FILM = { width: 1080, height: 1920, fps: 30, frames: 4500 };
const DUR = FILM.frames / FILM.fps;
// scene boundaries come from the song's energy map; each is snapped to the nearest detected beat in common.js
const SCENES = [
  { id: 'title',   s: 0,     name: 'title slam' },
  { id: 'living',  s: 3.7,   name: 'living room: duck meets auntie' },
  { id: 'count1',  s: 19.4,  name: 'countdown 1 2 3' },
  { id: 'chase1',  s: 24.7,  name: 'chase through the street' },
  { id: 'grandpa', s: 41,    name: 'slow grandpa pockets' },
  { id: 'count2',  s: 57,    name: 'countdown 3 2 1' },
  { id: 'chase2',  s: 62.4,  name: 'lantern night chase' },
  { id: 'cousin',  s: 80.5,  name: 'cousin sprint + angpao pile' },
  { id: 'dance',   s: 101.9, name: 'duck dance break' },
  { id: 'build',   s: 109.7, name: 'fireworks build-up' },
  { id: 'final',   s: 119.3, name: 'final chorus party' },
  { id: 'end',     s: 147.1, name: 'end card' },
];
// how each scene hands over to the NEXT one (motion, never a fade)
const TRANS = { title: 'iris', living: 'whipX', count1: 'flash', chase1: 'whipX', grandpa: 'iris', count2: 'flash', chase2: 'whipY', cousin: 'whipX', dance: 'flash', build: 'flashW', final: 'iris' };
const TR = 0.5; // seconds of handover before the next scene starts
window.FILM = FILM;
