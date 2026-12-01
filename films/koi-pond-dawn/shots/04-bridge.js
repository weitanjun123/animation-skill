// Shot 4: out of the water, the red sun rises over a vermilion taiko bridge. Side-on view.
const HZ = 1150; // horizon / water line

const CLOUDS = [
  { y: 560, x0: 120, w: 520, h: 46, v: 9, front: false },
  { y: 850, x0: 700, w: 640, h: 52, v: -7, front: true },
  { y: 960, x0: -80, w: 460, h: 40, v: 12, front: true },
  { y: 430, x0: 820, w: 380, h: 36, v: -5, front: false },
];
const PETALS = (() => { const R = rng(101); return Array.from({ length: 70 }, () => ({ x0: R() * 1300 - 110, y0: R() * 2200, v: 60 + R() * 90, dx: -15 - R() * 25, s: 9 + R() * 9, ph: R() * TAU, spin: 1 + R() * 2.5 })); })();
const BLOSSOMS = (() => { const R = rng(55); return Array.from({ length: 26 }, () => ({ u: R(), off: (R() - 0.5) * 90, r: 14 + R() * 10, rot: R() * TAU, bud: R() < 0.25 })); })();
const FG_PADS = [{ x: 170, y: 1640, r: 120, ph: 0.3 }, { x: 860, y: 1780, r: 150, ph: 2 }, { x: 430, y: 1860, r: 90, ph: 4.1, lotus: true }, { x: 980, y: 1520, r: 70, ph: 1.2 }];

const deckY = (x) => HZ - 200 * Math.sin(Math.PI * clamp((x - 130) / 820));

function cloudPill(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + h / 2, y - h / 2); ctx.lineTo(x + w / 2 - h / 2, y - h / 2);
  ctx.arc(x + w / 2 - h / 2, y, h / 2, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x - w / 2 + h / 2, y + h / 2);
  ctx.arc(x - w / 2 + h / 2, y, h / 2, Math.PI / 2, Math.PI * 1.5); ctx.closePath();
}
function drawClouds(ctx, t, front, lw) {
  for (const c of CLOUDS) {
    if (c.front !== front) continue;
    const x = mod(c.x0 + c.v * t + 400, 1880) - 400;
    const g = ctx.createLinearGradient(0, c.y - c.h / 2, 0, c.y + c.h / 2);
    g.addColorStop(0, '#fff3e2'); g.addColorStop(1, '#f2b892');
    cloudPill(ctx, x, c.y, c.w, c.h); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    cloudPill(ctx, x + c.w * 0.18, c.y + c.h * 0.85, c.w * 0.55, c.h * 0.7); ctx.fillStyle = '#f7c9a4'; ctx.fill(); ctx.stroke();
    // scalloped top, like carved woodblock clouds
    const n = Math.max(3, Math.round(c.w / 110));
    for (let i = 0; i < n; i++) {
      const bx = x - c.w * 0.38 + (i + 0.5) * (c.w * 0.76 / n), br = c.h * (0.55 + 0.25 * ((i * 7) % 3) / 2);
      ctx.beginPath(); ctx.arc(bx, c.y - c.h * 0.35, br, Math.PI, 0); ctx.fillStyle = '#fff3e2'; ctx.fill(); ctx.stroke();
    }
    cloudPill(ctx, x, c.y, c.w * 0.98, c.h * 0.9); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(232,160,120,0.6)'; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.moveTo(x - c.w * 0.35, c.y + c.h * 0.1); ctx.lineTo(x + c.w * 0.3, c.y + c.h * 0.1); ctx.stroke();
  }
}

function drawSun(ctx, t, lw) {
  const y = lerp(1090, 600, 1 - Math.pow(1 - clamp((t - 14.2) / 5.8), 1.5));
  const x = 560, r = 165;
  const glow = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 3.6);
  glow.addColorStop(0, 'rgba(255,214,170,0.75)'); glow.addColorStop(1, 'rgba(255,214,170,0)');
  ctx.fillStyle = glow; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  // woodblock halo rings, slowly breathing outward
  for (let i = 0; i < 5; i++) {
    const rr = r * (1.25 + i * 0.32 + 0.05 * Math.sin(t * 0.9 - i));
    ctx.strokeStyle = `rgba(251,227,196,${0.5 - i * 0.08})`; ctx.lineWidth = lw * (2.2 - i * 0.3);
    ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke();
  }
  const d = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  d.addColorStop(0, '#ef7048'); d.addColorStop(1, '#c4381f');
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) { const a = (i / 64) * TAU, rr = r + 2.5 * Math.sin(a * 9 + t * 5); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath(); ctx.fillStyle = d; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw; ctx.stroke();
  return { x, y, r };
}

function drawHills(ctx, t, lw) {
  // far range
  ctx.fillStyle = '#8fa3c8';
  ctx.beginPath(); ctx.moveTo(-50, HZ);
  for (let x = -50; x <= 1130; x += 30) ctx.lineTo(x, HZ - 70 - 40 * Math.sin(x * 0.009 + 1) - 25 * Math.sin(x * 0.023));
  ctx.lineTo(1130, HZ); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(27,31,58,0.5)'; ctx.lineWidth = lw * 0.8; ctx.stroke();
  // Fuji, right side
  const fx = 880, top = 840;
  ctx.beginPath(); ctx.moveTo(fx - 380, HZ); ctx.quadraticCurveTo(fx - 120, top + 70, fx - 50, top); ctx.lineTo(fx + 50, top); ctx.quadraticCurveTo(fx + 120, top + 70, fx + 380, HZ); ctx.closePath();
  const fg = ctx.createLinearGradient(0, top, 0, HZ); fg.addColorStop(0, '#5f74a6'); fg.addColorStop(1, '#3d527f');
  ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw; ctx.stroke();
  // snow cap with a jagged edge
  ctx.beginPath(); ctx.moveTo(fx - 50, top); ctx.lineTo(fx + 50, top); ctx.quadraticCurveTo(fx + 85, top + 40, fx + 110, top + 75);
  for (let i = 0; i <= 8; i++) { const x = fx + 110 - i * 27.5; ctx.lineTo(x, top + 75 - (i % 2 ? 22 : 0)); }
  ctx.quadraticCurveTo(fx - 85, top + 40, fx - 50, top); ctx.closePath();
  ctx.fillStyle = '#f6f1ea'; ctx.fill(); ctx.stroke();
  // near shore with pines
  ctx.fillStyle = '#2a3f6a';
  ctx.beginPath(); ctx.moveTo(-50, HZ + 4);
  for (let x = -50; x <= 1130; x += 20) ctx.lineTo(x, HZ - 22 - 14 * Math.sin(x * 0.05) - (x < 260 ? 40 * Math.sin((x + 50) / 310 * Math.PI) : 0));
  ctx.lineTo(1130, HZ + 4); ctx.closePath(); ctx.fill();
  for (const [px, ph] of [[60, 0], [150, 1], [1010, 2]]) {
    const sway = 0.02 * Math.sin(t * 0.8 + ph);
    ctx.save(); ctx.translate(px, HZ - 40); ctx.rotate(sway);
    ctx.fillStyle = '#22355c';
    for (let k = 0; k < 4; k++) { const w = 80 - k * 16, y = -k * 38; ctx.beginPath(); ctx.ellipse(0, y - 20, w, 20, 0, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}

function bridgeShape(ctx, t, lw) {
  // pillars
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw;
  for (let x = 230; x <= 860; x += 90) {
    const y = deckY(x) + 30;
    if (HZ - y < 30) continue;
    ctx.fillStyle = '#6e2c1f'; ctx.fillRect(x - 9, y, 18, HZ - y + 10); ctx.strokeRect(x - 9, y, 18, HZ - y + 10);
  }
  // deck band
  ctx.beginPath();
  for (let x = 100; x <= 980; x += 10) { const y = deckY(x); x === 100 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  for (let x = 980; x >= 100; x -= 10) ctx.lineTo(x, deckY(x) + 34);
  ctx.closePath();
  const dg = ctx.createLinearGradient(0, 940, 0, 1180); dg.addColorStop(0, '#e0603a'); dg.addColorStop(1, '#a9381f');
  ctx.fillStyle = dg; ctx.fill(); ctx.stroke();
  // rail and posts
  ctx.lineWidth = lw * 1.6; ctx.strokeStyle = '#b8432b';
  ctx.beginPath(); for (let x = 140; x <= 940; x += 10) { const y = deckY(x) - 66; x === 140 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  ctx.lineWidth = lw; ctx.strokeStyle = PAL.ink;
  ctx.beginPath(); for (let x = 140; x <= 940; x += 10) { const y = deckY(x) - 66; x === 140 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
  for (let x = 140; x <= 940; x += 50) {
    const y = deckY(x);
    ctx.fillStyle = '#c24b2e'; ctx.fillRect(x - 5, y - 72, 10, 72); ctx.strokeRect(x - 5, y - 72, 10, 72);
  }
  for (const x of [140, 940]) { // giboshi caps
    const y = deckY(x) - 80;
    ctx.fillStyle = PAL.gold; ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 5, y - 10); ctx.quadraticCurveTo(x, y - 30, x + 5, y - 10); ctx.fill(); ctx.stroke();
  }
}

function drawWater(ctx, t, sun, lw) {
  const g = ctx.createLinearGradient(0, HZ, 0, H);
  g.addColorStop(0, '#4f78a8'); g.addColorStop(0.35, PAL.indigo); g.addColorStop(1, PAL.deep);
  ctx.fillStyle = g; ctx.fillRect(-100, HZ, W + 200, H - HZ + 300);
  // reflection of the sun: broken shimmering dashes
  for (let i = 0; i < 26; i++) {
    const y = HZ + 14 + i * 26;
    const w = (sun.r * 1.4 - i * 7) * (0.7 + 0.3 * Math.sin(t * 3.1 + i * 1.7));
    if (w <= 4) continue;
    ctx.fillStyle = i < 8 ? `rgba(232,95,60,${0.8 - i * 0.05})` : `rgba(251,200,150,${0.6 - i * 0.02})`;
    ctx.fillRect(sun.x - w / 2 + 16 * Math.sin(t * 2.2 + i * 0.9), y, w, 7);
  }
}

function drawWaterLines(ctx, t, lw) {
  ctx.strokeStyle = 'rgba(205,224,240,0.45)'; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const y = HZ + 30 + i * i * 2.4 + i * 14;
    const seg = 90 + i * 10;
    for (let x = -100 + mod(t * (12 + i * 2) + i * 47, seg * 2); x < W + 100; x += seg * 2) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + seg * 0.25, y - 5 - i * 0.3, x + seg * 0.5, y); ctx.quadraticCurveTo(x + seg * 0.75, y + 5 + i * 0.3, x + seg, y); ctx.stroke();
    }
  }
}

function drawBranch(ctx, t, lw) {
  ctx.save();
  ctx.translate(-30, 300); ctx.rotate(0.035 * Math.sin(t * 0.9) + 0.01 * Math.sin(t * 2.3));
  const pts = [[0, 0], [160, 40], [300, 20], [430, 90], [560, 80], [660, 140]];
  ctx.strokeStyle = '#3a2a2a'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < 2; k++) {
    ctx.lineWidth = k ? lw * 0.8 : 30; ctx.strokeStyle = k ? PAL.ink : '#3e2b2b';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  ctx.lineWidth = 12; ctx.strokeStyle = '#3e2b2b';
  ctx.beginPath(); ctx.moveTo(300, 20); ctx.lineTo(380, -60); ctx.moveTo(430, 90); ctx.lineTo(470, 170); ctx.moveTo(160, 40); ctx.lineTo(210, 120); ctx.stroke();
  for (const b of BLOSSOMS) {
    const seg = Math.min(pts.length - 2, Math.floor(b.u * (pts.length - 1)));
    const u = b.u * (pts.length - 1) - seg;
    const x = lerp(pts[seg][0], pts[seg + 1][0], u), y = lerp(pts[seg][1], pts[seg + 1][1], u) + b.off;
    const r = b.r * (1 + 0.05 * Math.sin(t * 2 + b.rot));
    ctx.save(); ctx.translate(x, y); ctx.rotate(b.rot + 0.1 * Math.sin(t + b.rot));
    if (b.bud) {
      ctx.fillStyle = '#e98d8a'; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.45, r * 0.6, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.6; ctx.stroke();
    } else {
      for (let p = 0; p < 5; p++) {
        ctx.save(); ctx.rotate((p / 5) * TAU);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(r * 0.7, -r * 0.4, r * 0.15, -r); ctx.lineTo(0, -r * 0.85); ctx.lineTo(-r * 0.15, -r); ctx.quadraticCurveTo(-r * 0.7, -r * 0.4, 0, 0);
        ctx.fillStyle = '#fbd6d2'; ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw * 0.6; ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = '#d9542c'; ctx.beginPath(); ctx.arc(0, 0, r * 0.18, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawPetals(ctx, t, lw) {
  for (const p of PETALS) {
    const y = mod(p.y0 + p.v * t, 2200) - 150;
    const x = mod(p.x0 + p.dx * t + 40 * Math.sin(t * 1.3 + p.ph), 1300) - 110;
    const flip = Math.cos(t * p.spin + p.ph);
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * p.spin * 0.7 + p.ph); ctx.scale(1, 0.35 + 0.65 * Math.abs(flip));
    ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.quadraticCurveTo(p.s * 0.8, 0, 0, p.s); ctx.quadraticCurveTo(-p.s * 0.8, 0, 0, -p.s);
    ctx.fillStyle = flip > 0 ? '#fbd6d2' : '#f2a7a0'; ctx.fill(); ctx.strokeStyle = 'rgba(27,31,58,0.7)'; ctx.lineWidth = lw * 0.5; ctx.stroke();
    ctx.restore();
  }
}

function drawBirds(ctx, t, lw) {
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = lw; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = -100 + (t - 14) * (70 + i * 12) + i * 60, y = 520 + i * 40 - (t - 14) * 8;
    const f = Math.sin(t * 7 + i * 2) * 10;
    ctx.beginPath(); ctx.moveTo(x - 18, y - f); ctx.quadraticCurveTo(x - 8, y - 6, x, y); ctx.quadraticCurveTo(x + 8, y - 6, x + 18, y - f); ctx.stroke();
  }
}

function drawBridgeWorld(ctx, t, lw) {
  // sky with a dark bokashi band at the top
  const sky = ctx.createLinearGradient(0, -400, 0, HZ);
  sky.addColorStop(0, '#16244a'); sky.addColorStop(0.25, '#3d5590'); sky.addColorStop(0.55, '#c98f8a'); sky.addColorStop(0.78, PAL.peach); sky.addColorStop(1, PAL.glow);
  ctx.fillStyle = sky; ctx.fillRect(-100, -400, W + 200, HZ + 400);
  const sun = drawSun(ctx, t, lw);
  drawClouds(ctx, t, false, lw);
  drawBirds(ctx, t, lw);
  drawHills(ctx, t, lw);
  drawClouds(ctx, t, true, lw);
  // horizon mist
  for (let i = 0; i < 4; i++) {
    const x = mod(i * 330 + t * (14 + i * 4), 1500) - 200;
    ctx.save(); ctx.translate(x, HZ - 20 + i * 6); ctx.scale(4, 0.6);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 80); g.addColorStop(0, 'rgba(251,236,220,0.45)'); g.addColorStop(1, 'rgba(251,236,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fill(); ctx.restore();
  }
  drawWater(ctx, t, sun, lw);
  // bridge reflection
  ctx.save(); ctx.globalAlpha = 0.3; ctx.translate(0, 2 * HZ); ctx.scale(1, -1);
  ctx.translate(6 * Math.sin(t * 1.7), 0); bridgeShape(ctx, t, lw); ctx.restore();
  drawWaterLines(ctx, t, lw);
  bridgeShape(ctx, t, lw);
  for (const p of FG_PADS) {
    ctx.save(); ctx.translate(p.x + 6 * Math.sin(t * 0.7 + p.ph), p.y + 4 * Math.sin(t * 0.9 + p.ph)); ctx.scale(1, 0.38);
    drawPad(ctx, 0, 0, p.r, p.ph + 0.05 * Math.sin(t * 0.6 + p.ph), lw, false, t, p.ph);
    ctx.restore();
    if (p.lotus) drawLotus(ctx, p.x + 10, p.y - 30 + 3 * Math.sin(t * 0.9), 55, 0.05 * Math.sin(t), lw, t);
  }
  drawBranch(ctx, t, lw);
  drawPetals(ctx, t, lw);
}
