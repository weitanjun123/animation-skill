// Shared helpers: easing, springs, palette, loading, beat clock, kinetic type, mascot, grain.
const W = 1080, H = 1920, CX = 540, CY = 960, TAU = Math.PI * 2;
const C = { gold: '#D4AF37', goldHi: '#F3D77A', white: '#F5F2EA', red: '#E53935', redDeep: '#8E1616', redMid: '#C62828', grey: '#CFC9BE', ink: '#0C0C0C', char: '#1a1a1a', teal: '#20B2A6', maroon: '#2a0d10' };
const DISP = '"Bebas", Impact, sans-serif', UI = '"Oswald", "Arial Narrow", sans-serif', CJK = '"CJK", "Noto Sans CJK SC", sans-serif';

function rng(seed) { return function () { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const mod = (a, n) => ((a % n) + n) % n;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const spring = (t, s, k = 9, w = 15) => (t < s ? 0 : 1 - Math.exp(-(t - s) * k) * Math.cos((t - s) * w));
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

// snap scene boundaries to the nearest detected beat
(function snap() {
  SCENES.forEach((sc, i) => { if (i === 0) { sc.s = 0; return; } let b = BEATS[0], d = 1e9; for (const x of BEATS) { const dd = Math.abs(x - sc.s); if (dd < d) { d = dd; b = x; } } sc.s = b; });
  SCENES.forEach((sc, i) => { sc.e = i + 1 < SCENES.length ? SCENES[i + 1].s : DUR; });
})();
const SC = Object.fromEntries(SCENES.map((s) => [s.id, s]));

// ---------- beat clock (real beats of the song) ----------
function beatIdx(t) { let lo = 0, hi = BEATS.length - 1, r = -1; while (lo <= hi) { const m = (lo + hi) >> 1; if (BEATS[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; } return r; }
function pulse(t, k = 7) { const i = beatIdx(t); return i < 0 ? 0 : Math.exp(-(t - BEATS[i]) * k); }
const fi = (t) => clamp(Math.round(t * FILM.fps), 0, FILM.frames - 1);
const kick = (t) => KICK[fi(t)], env = (t) => ENV[fi(t)], hat = (t) => HIHAT[fi(t)];
const BEAT = 0.4644; // average beat length, for continuous swings that match the song

// ---------- loading ----------
const IMG = {};
window.ready = (async () => {
  const faces = [new FontFace('Bebas', `url(${EMBED.bebas})`), new FontFace('Oswald', `url(${EMBED.oswald})`), new FontFace('CJK', `url(${EMBED.cjk})`)];
  for (const f of faces) { await f.load(); document.fonts.add(f); }
  for (const k of ['pose_front', 'pose_threequarter', 'pose_side', 'face_chill', 'face_focused', 'face_excited', 'face_surprised'])
    IMG[k] = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = EMBED[k]; });
})();

// ---------- type ----------
// T: text with dark stroke + shadow. o.cjk uses the Chinese font. o.glow adds a colour glow.
function T(ctx, str, x, y, size, color, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 400} ${size}px ${o.cjk ? CJK : (o.ui ? UI : DISP)}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  if (o.maxw) { const m = ctx.measureText(str).width; if (m > o.maxw) { const s = o.maxw / m; ctx.translate(x, y); ctx.scale(s, s); x = 0; y = 0; } }
  ctx.globalAlpha *= o.a ?? 1;
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 40; ctx.fillStyle = color; ctx.fillText(str, x, y); }
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.lineJoin = 'round'; ctx.strokeStyle = o.stroke || 'rgba(8,8,8,0.92)'; ctx.lineWidth = Math.max(6, size * 0.085);
  ctx.strokeText(str, x, y);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.restore();
}
// slam: spring in at s (scale 1.6 -> 1 with overshoot), optional exit at e
function slam(ctx, t, s, e, str, x, y, size, color, o = {}) {
  if (t < s - 0.02 || (e !== undefined && t > e + 0.3)) return;
  const k = spring(t, s, 10, 16), sc = 1 + 0.6 * (1 - k);
  let a = clamp((t - s) / 0.07), dy = 0;
  if (e !== undefined && t > e) { const u = easeIn(clamp((t - e) / 0.3)); a *= 1 - u; dy = -140 * u; }
  ctx.save(); ctx.translate(x, y + dy); ctx.scale(sc, sc); ctx.rotate((o.tilt || 0) * (1 - k));
  T(ctx, str, 0, 0, size, color, { ...o, a: a * (o.a ?? 1) });
  ctx.restore();
}
// beatWord: a new word from `list` slams in every `every` beats while t in [t0,t1)
function beatWord(ctx, t, t0, t1, list, x, y, size, color, o = {}) {
  if (t < t0 || t >= t1) return;
  const every = o.every || 2, i = beatIdx(t); if (i < 0) return;
  const n = Math.floor(i / every) * every, ts = BEATS[Math.max(0, n)];
  const word = list[Math.floor(i / every) % list.length];
  const pos = typeof y === 'function' ? y(Math.floor(i / every)) : [x, y];
  slam(ctx, t, ts, undefined, word, pos[0], pos[1], size, color, o);
}

// ---------- mascot ----------
// duck: Tan's own cut-out, feet at (x,y), height h. never redrawn, only moved/squashed.
function duck(ctx, key, x, y, h, o = {}) {
  const im = IMG[key]; if (!im) return;
  const w = h * im.width / im.height;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const sq = o.sq ?? 1; ctx.scale((o.flip ? -1 : 1) * (o.sx ?? 1) / Math.sqrt(sq), (o.sy ?? 1) * sq);
  ctx.shadowColor = o.glow || hexA(C.gold, 0.5); ctx.shadowBlur = o.blur ?? 36;
  ctx.globalAlpha *= o.a ?? 1;
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
}
// waddle: continuous swing locked to the song tempo + bounce on each beat
function waddle(t, amp = 0.09) {
  const ph = t * TAU / (2 * BEAT);
  return { rot: Math.sin(ph) * amp, bob: -Math.abs(Math.sin(ph)) * 38 - pulse(t, 9) * 10, sq: 1 + 0.05 * Math.sin(ph * 2 + 1.2) };
}

let GRAIN = null;
function grain(ctx, canvas) {
  if (!GRAIN || GRAIN.width !== canvas.width) {
    const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d'); const img = g.createImageData(c.width, c.height); const R = rng(77);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (R() - 0.5) * 60; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); GRAIN = c;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.16; ctx.drawImage(GRAIN, 0, 0); ctx.restore();
}
