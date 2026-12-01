// Shared helpers: easing, springs, palette, loading, kinetic type, background, dust, grain.
const W = 1080, H = 1920, CX = 540, CY = 960, TAU = Math.PI * 2;
const C = { gold: '#D4AF37', goldHi: '#F3D77A', white: '#F5F2EA', red: '#E53935', green: '#3FBF7F', grey: '#CFC9BE', ink: '#0C0C0C', char: '#1a1a1a' };
const DISP = '"Bebas", Impact, sans-serif', UI = '"Oswald", "Arial Narrow", sans-serif';

function rng(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, x) => a + (b - a) * x;
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeIn = (x) => x * x * x;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const mod = (a, n) => ((a % n) + n) % n;
// spring from 0 to 1 starting at time s: overshoots then settles
const spring = (t, s, k = 9, w = 15) => (t < s ? 0 : 1 - Math.exp(-(t - s) * k) * Math.cos((t - s) * w));

// ---------- loading: fonts and the mascot are embedded in assets/embed.js ----------
const IMG = {};
window.ready = (async () => {
  const faces = [new FontFace('Bebas', `url(${EMBED.bebas})`), new FontFace('Oswald', `url(${EMBED.oswald})`)];
  for (const f of faces) { await f.load(); document.fonts.add(f); }
  IMG.duck = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = EMBED.duck; });
})();

// ---------- kinetic type ----------
// T: text with a dark stroke and shadow so it reads on anything
function T(ctx, str, x, y, size, color, o = {}) {
  ctx.save();
  ctx.font = `${o.weight || 400} ${size}px ${o.ui ? UI : DISP}`;
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic';
  if (o.maxw) { const m = ctx.measureText(str).width; if (m > o.maxw) { const s = o.maxw / m; ctx.translate(x, y); ctx.scale(s, s); x = 0; y = 0; } }
  ctx.globalAlpha *= o.a ?? 1;
  if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = 34; ctx.fillStyle = color; ctx.fillText(str, x, y); }
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(8,8,8,0.92)'; ctx.lineWidth = Math.max(6, size * 0.075);
  ctx.strokeText(str, x, y);
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = color; ctx.fillText(str, x, y);
  ctx.restore();
}
// slam: text springs in at time s (scale from 1.7 with overshoot), exits up at e
function slam(ctx, t, s, e, str, x, y, size, color, o = {}) {
  if (t < s - 0.02 || (e !== undefined && t > e + 0.3)) return;
  const k = spring(t, s, 10, 16);
  const sc = 1 + 0.4 * (1 - k);
  let a = clamp((t - s) / 0.07), dy = 0;
  if (e !== undefined && t > e) { const u = easeIn(clamp((t - e) / 0.3)); a *= 1 - u; dy = -140 * u; }
  ctx.save(); ctx.translate(x, y + dy); ctx.scale(sc, sc);
  ctx.rotate((o.tilt || 0) * (1 - k));
  T(ctx, str, 0, 0, size, color, { ...o, a: a * (o.a ?? 1) });
  ctx.restore();
}

// ---------- background ----------
function background(ctx, t, glowY = 900, glowA = 0.35, warm = C.gold) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#202020'); g.addColorStop(0.5, '#151515'); g.addColorStop(1, '#0b0b0b');
  ctx.fillStyle = g; ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = ctx.createRadialGradient(CX, glowY, 50, CX, glowY, 1100);
  r.addColorStop(0, hexA(warm, glowA)); r.addColorStop(1, hexA(warm, 0));
  ctx.fillStyle = r; ctx.fillRect(-200, -200, W + 400, H + 400);
}
function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }

const DUST = (() => { const R = rng(9); return Array.from({ length: 70 }, () => ({ x: R() * W, y: R() * H, z: 0.3 + R() * 1.2, r: 1 + R() * 3, ph: R() * TAU })); })();
function dust(ctx, t, camX = 0, camY = 0, a = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const d of DUST) {
    const x = mod(d.x - camX * d.z * 0.25 + 20 * Math.sin(t * 0.7 + d.ph), W + 40) - 20;
    const y = mod(d.y - camY * d.z * 0.25 - t * 18 * d.z, H + 40) - 20;
    const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 3 + d.ph));
    ctx.fillStyle = hexA(C.goldHi, 0.45 * tw * a);
    ctx.beginPath(); ctx.arc(x, y, d.r * d.z, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

let GRAIN = null;
function grain(ctx, canvas) {
  if (!GRAIN || GRAIN.width !== canvas.width) {
    const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext('2d'); const img = g.createImageData(c.width, c.height); const R = rng(77);
    for (let i = 0; i < img.data.length; i += 4) { const v = 128 + (R() - 0.5) * 60; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0); GRAIN = c;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.18;
  ctx.drawImage(GRAIN, 0, 0); ctx.restore();
}

// rotating sunburst rays (lesson + end card)
function rays(ctx, x, y, t, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    ctx.rotate(TAU / 16);
    const g = ctx.createLinearGradient(0, 0, 0, -1400); g.addColorStop(0, hexA(C.gold, 0.22 * a)); g.addColorStop(1, hexA(C.gold, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1400); ctx.lineTo(90, -1400); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// the DuckTrader duck (Tan's mascot image), bottom-centre anchored, never redrawn
function drawDuck(ctx, x, y, w, rot = 0, sq = 1) {
  const im = IMG.duck; if (!im) return;
  const h = w * im.height / im.width;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1 / Math.sqrt(sq), sq);
  ctx.shadowColor = hexA(C.gold, 0.55); ctx.shadowBlur = 40;
  ctx.drawImage(im, -w / 2, -h, w, h);
  ctx.restore();
}
