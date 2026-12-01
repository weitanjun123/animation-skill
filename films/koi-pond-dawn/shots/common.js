// Shared helpers: easing, seeded random, palette, paper grain, koi, lily pads.
const W = 1080, H = 1920, CX = 540, CY = 960, TAU = Math.PI * 2;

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

const PAL = {
  ink: '#1b1f3a', deep: '#16244a', indigo: '#24407a', mid: '#4f78a8', light: '#9fbfda',
  peach: '#f4b98a', glow: '#fbe3c4', paper: '#f3e8d2', verm: '#d9542c', sun: '#d8452f',
  koiWhite: '#fbf4e6', lily: '#6f9a62', lilyDark: '#3e6345', pink: '#f2a7a0', gold: '#e8b04a',
};

// ---------- paper grain (made once per canvas size, then static) ----------
let GRAIN = null;
function grainFor(w, h) {
  if (GRAIN && GRAIN.width === w && GRAIN.height === h) return GRAIN;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h); const d = img.data; const R = rng(4242);
  for (let i = 0; i < d.length; i += 4) {
    const r = R();
    const v = 255 - Math.pow(r, 4) * 90 - R() * 10;
    d[i] = v; d[i + 1] = v - 3; d[i + 2] = v - 10; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // paper fibres
  const s = w / W;
  g.lineCap = 'round';
  for (let i = 0; i < 1400; i++) {
    const x = R() * w, y = R() * h, a = (R() - 0.5) * 0.8, l = (10 + R() * 40) * s;
    g.strokeStyle = `rgba(120,95,70,${0.04 + R() * 0.06})`; g.lineWidth = (0.6 + R()) * s;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 3 * s, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  GRAIN = c; return c;
}
function paperPass(ctx, canvas) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.55; ctx.drawImage(grainFor(canvas.width, canvas.height), 0, 0);
  ctx.globalAlpha = 0.18; ctx.fillStyle = PAL.paper; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
  // soft vignette like an aged print
  ctx.save();
  const v = ctx.createRadialGradient(CX, CY, 600, CX, CY, 1250);
  v.addColorStop(0, 'rgba(27,31,58,0)'); v.addColorStop(1, 'rgba(27,31,58,0.38)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------- koi (seen from above, head along +x) ----------
const KOI_PATTERNS = {
  kohaku: { base: PAL.koiWhite, patches: [[0.08, 0, 0.11, PAL.verm], [0.36, -0.3, 0.12, PAL.verm], [0.52, 0.35, 0.1, PAL.verm], [0.7, -0.1, 0.08, PAL.verm]] },
  showa: { base: '#f7efe2', patches: [[0.1, 0.1, 0.1, PAL.verm], [0.3, -0.35, 0.1, PAL.ink], [0.45, 0.25, 0.12, PAL.verm], [0.62, -0.2, 0.07, PAL.ink], [0.74, 0.3, 0.06, PAL.ink], [0.2, 0.45, 0.05, PAL.ink]] },
  ogon: { base: '#f3c25a', patches: [[0.25, 0, 0.16, '#f7d98a'], [0.55, 0.1, 0.1, '#e9a83c']] },
};

function koiGeom(L, t, phase, speed) {
  const N = 26, pts = [];
  const w = TAU * 1.5 * speed;
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const x = L * (0.42 - s * 0.84);
    const y = 0.085 * L * Math.pow(0.12 + s, 2) * Math.sin(w * t - 5.2 * s + phase);
    pts.push({ s, x, y });
  }
  for (let i = 0; i <= N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    pts[i].tx = dx / len; pts[i].ty = dy / len; // tangent toward tail
    pts[i].nx = -pts[i].ty; pts[i].ny = pts[i].tx;
    const s = pts[i].s;
    const f = s < 0.12 ? 0.62 + 0.38 * Math.sin((s / 0.12) * Math.PI / 2) : 0.16 + 0.84 * Math.pow(1 - (s - 0.12) / 0.88, 1.25);
    pts[i].hw = L * 0.125 * f;
  }
  const at = (s, v) => {
    const fi = clamp(s) * N, i = Math.min(N - 1, Math.floor(fi)), u = fi - i;
    const a = pts[i], b = pts[i + 1];
    const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), nx = lerp(a.nx, b.nx, u), ny = lerp(a.ny, b.ny, u), hw = lerp(a.hw, b.hw, u);
    return { x: x + nx * hw * v, y: y + ny * hw * v, nx, ny, tx: lerp(a.tx, b.tx, u), ty: lerp(a.ty, b.ty, u), hw };
  };
  return { pts, at, N, w };
}

function bodyPath(ctx, g) {
  const { pts, N } = g;
  ctx.beginPath();
  ctx.moveTo(pts[0].x + pts[0].nx * pts[0].hw, pts[0].y + pts[0].ny * pts[0].hw);
  for (let i = 1; i <= N; i++) ctx.lineTo(pts[i].x + pts[i].nx * pts[i].hw, pts[i].y + pts[i].ny * pts[i].hw);
  for (let i = N; i >= 0; i--) ctx.lineTo(pts[i].x - pts[i].nx * pts[i].hw, pts[i].y - pts[i].ny * pts[i].hw);
  // rounded snout
  const p = pts[0];
  ctx.quadraticCurveTo(p.x - p.tx * p.hw * 1.25, p.y - p.ty * p.hw * 1.25, p.x + p.nx * p.hw, p.y + p.ny * p.hw);
  ctx.closePath();
}

function finPath(ctx, bx, by, dirx, diry, len, width) {
  // a soft fan: base at (bx,by), pointing along dir
  const px = -diry, py = dirx;
  ctx.beginPath();
  ctx.moveTo(bx + px * width * 0.2, by + py * width * 0.2);
  ctx.quadraticCurveTo(bx + dirx * len * 0.6 + px * width, by + diry * len * 0.6 + py * width, bx + dirx * len + px * width * 0.4, by + diry * len + py * width * 0.4);
  ctx.quadraticCurveTo(bx + dirx * len * 1.05 - px * width * 0.3, by + diry * len * 1.05 - py * width * 0.3, bx + dirx * len * 0.7 - px * width * 0.6, by + diry * len * 0.7 - py * width * 0.6);
  ctx.quadraticCurveTo(bx + dirx * len * 0.2 - px * width * 0.3, by + diry * len * 0.2 - py * width * 0.3, bx - px * width * 0.2, by - py * width * 0.2);
  ctx.closePath();
}

function drawFin(ctx, bx, by, ang, len, width, lw, tint) {
  const dx = Math.cos(ang), dy = Math.sin(ang);
  finPath(ctx, bx, by, dx, dy, len, width);
  ctx.fillStyle = tint; ctx.globalAlpha = 0.78; ctx.fill(); ctx.globalAlpha = 1;
  ctx.save(); ctx.clip();
  ctx.strokeStyle = 'rgba(27,31,58,0.22)'; ctx.lineWidth = lw * 0.5;
  for (let k = -3; k <= 3; k++) {
    const a = ang + k * 0.13;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * len * 1.1, by + Math.sin(a) * len * 1.1); ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.8; finPath(ctx, bx, by, dx, dy, len, width); ctx.stroke();
}

// k: {x, y, ang, L, t, phase, speed, pattern, lw, shadow:{dx,dy,a}}
function drawKoi(ctx, k) {
  const g = koiGeom(k.L, k.t, k.phase, k.speed || 1);
  const pat = KOI_PATTERNS[k.pattern || 'kohaku'];
  const lw = k.lw || 3;
  ctx.save();
  ctx.translate(k.x, k.y); ctx.rotate(k.ang);
  const L = k.L, t = k.t, ph = k.phase, w = g.w;

  if (k.shadow) {
    ctx.save(); ctx.translate(k.shadow.dx, k.shadow.dy); ctx.scale(0.95, 0.95);
    bodyPath(ctx, g); ctx.fillStyle = `rgba(10,16,40,${k.shadow.a})`; ctx.fill();
    ctx.restore();
  }

  // tail fin
  const tb = g.at(1, 0);
  const tailSwing = 0.5 * Math.sin(w * t - 6.6 + ph);
  const ta = Math.atan2(tb.ty, tb.tx) + tailSwing * 0.6;
  for (const side of [1, -1]) {
    const a = ta + side * 0.42 + side * 0.12 * Math.sin(w * t - 7.2 + ph);
    drawFin(ctx, tb.x, tb.y, a, L * 0.3, L * 0.09, lw, side > 0 ? pat.base : '#f6e6d8');
  }
  // pectoral and pelvic fins
  const flap = 0.35 * Math.sin(w * t * 0.7 + ph);
  for (const side of [1, -1]) {
    const p = g.at(0.2, side * 0.9);
    const base = Math.atan2(p.ny * side, p.nx * side) + side * 0.55;
    drawFin(ctx, p.x, p.y, base + side * flap, L * 0.17, L * 0.07, lw, pat.base);
    const q = g.at(0.55, side * 0.8);
    const b2 = Math.atan2(q.ny * side, q.nx * side) + side * 0.8;
    drawFin(ctx, q.x, q.y, b2 - side * flap * 0.6, L * 0.09, L * 0.04, lw, pat.base);
  }

  // body
  bodyPath(ctx, g);
  ctx.fillStyle = pat.base; ctx.fill();
  ctx.save(); bodyPath(ctx, g); ctx.clip();
  for (const [s, v, r, col] of pat.patches) {
    const p = g.at(s, v);
    ctx.fillStyle = col;
    ctx.beginPath();
    // organic patch: a wobbly blob
    const rr = r * L;
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * TAU;
      const m = rr * (0.82 + 0.18 * Math.sin(a * 3 + s * 20));
      const x = p.x + Math.cos(a) * m * 1.25, y = p.y + Math.sin(a) * m;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.fill();
  }
  // scales: rows of arcs that bend with the body
  ctx.strokeStyle = 'rgba(27,31,58,0.16)'; ctx.lineWidth = lw * 0.45;
  for (let s = 0.16; s < 0.86; s += 0.055) {
    for (let v = -0.75; v <= 0.76; v += 0.25) {
      const p = g.at(s + (Math.abs(v * 4) % 2 ? 0.027 : 0), v);
      const a = Math.atan2(p.ty, p.tx);
      const r = p.hw * 0.17 + 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, a - 1.3, a + 1.3); ctx.stroke();
    }
  }
  // light from the top left: light side highlight, shadow side indigo
  const sh = ctx.createLinearGradient(0, -L * 0.14, 0, L * 0.14);
  sh.addColorStop(0, 'rgba(255,248,230,0.42)'); sh.addColorStop(0.45, 'rgba(255,248,230,0)');
  sh.addColorStop(0.6, 'rgba(22,36,74,0)'); sh.addColorStop(1, 'rgba(22,36,74,0.42)');
  ctx.fillStyle = sh; ctx.fillRect(-L, -L * 0.3, L * 2, L * 0.6);
  // spine (dorsal ridge)
  ctx.strokeStyle = 'rgba(27,31,58,0.28)'; ctx.lineWidth = lw * 1.4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let s = 0.22; s <= 0.7; s += 0.04) { const p = g.at(s, 0); s === 0.22 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y); }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw; ctx.lineJoin = 'round';
  bodyPath(ctx, g); ctx.stroke();

  // eyes and barbels
  for (const side of [1, -1]) {
    const e = g.at(0.07, side * 0.62);
    ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(e.x, e.y, L * 0.016, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e.x - L * 0.005, e.y - L * 0.005, L * 0.006, 0, TAU); ctx.fill();
    const m = g.at(0.0, side * 0.35);
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.5;
    ctx.beginPath(); ctx.moveTo(m.x, m.y);
    ctx.quadraticCurveTo(m.x + L * 0.04, m.y + side * L * 0.03, m.x + L * 0.02, m.y + side * L * (0.06 + 0.01 * Math.sin(t * 3 + ph)));
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- lily pad with optional lotus (top-down) ----------
function drawPad(ctx, x, y, r, rot, lw, lotus, t, seed) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const notch = 0.22;
  const pad = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, notch, TAU - notch * 0.2); ctx.closePath(); };
  // shadow on the water
  ctx.save(); ctx.translate(r * 0.08, r * 0.1); pad(); ctx.fillStyle = 'rgba(10,16,40,0.25)'; ctx.fill(); ctx.restore();
  pad();
  const gr = ctx.createRadialGradient(-r * 0.4, -r * 0.4, r * 0.1, 0, 0, r * 1.1);
  gr.addColorStop(0, '#9cc27f'); gr.addColorStop(0.6, PAL.lily); gr.addColorStop(1, PAL.lilyDark);
  ctx.fillStyle = gr; ctx.fill();
  ctx.save(); pad(); ctx.clip();
  ctx.strokeStyle = 'rgba(40,70,45,0.45)'; ctx.lineWidth = lw * 0.6;
  for (let i = 0; i < 11; i++) {
    const a = notch + (i / 11) * (TAU - notch * 1.2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.1) * r * 0.5, Math.sin(a + 0.1) * r * 0.5, Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = lw * 1.2;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 3.3, 4.6); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw; pad(); ctx.stroke();
  ctx.restore();
  if (lotus) drawLotus(ctx, x + r * 0.15, y - r * 0.1, r * 0.55, rot * 0.3 + 0.05 * Math.sin(t * 0.8 + seed), lw, t);
}

function drawLotus(ctx, x, y, r, rot, lw, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const petal = (a, len, wid, col) => {
    ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(wid, -len * 0.5, 0, -len); ctx.quadraticCurveTo(-wid, -len * 0.5, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, -len); g.addColorStop(0, '#fbe6e0'); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
    ctx.restore();
  };
  const breathe = 1 + 0.03 * Math.sin(t * 1.4);
  for (let i = 0; i < 9; i++) petal((i / 9) * TAU, r * breathe, r * 0.36, PAL.pink);
  for (let i = 0; i < 7; i++) petal((i / 7) * TAU + 0.3, r * 0.68 * breathe, r * 0.28, '#e98d8a');
  ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, TAU); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
  ctx.restore();
}
