// Shot 2 and 3 world: the pond floor, weeds, caustics, bubbles and light shafts.

const STONES = (() => {
  const R = rng(5), out = [];
  for (let i = 0; i < 70; i++) {
    const x = (R() - 0.5) * 2600, y = (R() - 0.5) * 3600, r = 30 + R() * 80;
    const pts = Array.from({ length: 9 }, (_, k) => 0.75 + R() * 0.3);
    out.push({ x, y, r, pts, tone: R() });
  }
  return out;
})();
const WEEDS = (() => { const R = rng(9); return Array.from({ length: 16 }, () => ({ x: (R() - 0.5) * 2200, y: (R() - 0.5) * 3200, n: 4 + Math.floor(R() * 4), len: 120 + R() * 160, ph: R() * TAU, a: R() * TAU })); })();
const BUBBLES = (() => { const R = rng(77); return Array.from({ length: 34 }, () => ({ x: (R() - 0.5) * 1300, y: (R() - 0.5) * 2000, P: 2.5 + R() * 3, ph: R() * 6, r: 5 + R() * 10 })); })();

function drawFloor(ctx, t, lw) {
  // base water colour, lit from the top left
  const g = ctx.createLinearGradient(-900, -1400, 900, 1400);
  g.addColorStop(0, '#355f95'); g.addColorStop(0.5, PAL.indigo); g.addColorStop(1, PAL.deep);
  ctx.fillStyle = g; ctx.fillRect(-2200, -3000, 4400, 6000);
  // stones
  for (const s of STONES) {
    ctx.beginPath();
    s.pts.forEach((m, k) => { const a = (k / s.pts.length) * TAU; const x = s.x + Math.cos(a) * s.r * m, y = s.y + Math.sin(a) * s.r * m * 0.8; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.closePath();
    const sg = ctx.createLinearGradient(s.x - s.r, s.y - s.r, s.x + s.r, s.y + s.r);
    sg.addColorStop(0, s.tone > 0.5 ? '#4a6a98' : '#3d5a88'); sg.addColorStop(1, '#1c2b55');
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = 'rgba(27,31,58,0.55)'; ctx.lineWidth = lw * 0.8; ctx.stroke();
  }
  // weeds sway
  ctx.lineCap = 'round';
  for (const w of WEEDS) {
    for (let j = 0; j < w.n; j++) {
      const a = w.a + (j - w.n / 2) * 0.35;
      ctx.strokeStyle = j % 2 ? 'rgba(62,99,69,0.85)' : 'rgba(95,138,90,0.8)';
      ctx.lineWidth = lw * 2.2;
      ctx.beginPath(); ctx.moveTo(w.x, w.y);
      let x = w.x, y = w.y;
      for (let k = 1; k <= 6; k++) {
        const sway = 0.35 * Math.sin(t * 1.2 + w.ph + k * 0.6 + j);
        x += Math.cos(a + sway * k * 0.2) * w.len / 6; y += Math.sin(a + sway * k * 0.2) * w.len / 6;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}

// caustic light net on the floor (thin bright wavy lines, drifting)
function drawCaustics(ctx, t, a, lw) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.lineWidth = lw * 1.3;
  ctx.strokeStyle = `rgba(150,200,235,${0.2 * a})`;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath();
    for (let y = -1600; y <= 1600; y += 40) {
      const x = i * 90 + 30 * Math.sin(y * 0.01 + t * 1.1 + i) + 18 * Math.sin(y * 0.023 - t * 0.8);
      y === -1600 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// bubbles rise toward the camera: they grow and drift outward, then pop
function drawBubbles(ctx, t, a, lw) {
  if (a <= 0) return;
  ctx.save();
  for (const b of BUBBLES) {
    const age = mod(t + b.ph, b.P), k = age / b.P;
    const grow = 1 + k * 1.6;
    const x = b.x * (1 + k * 0.25) + 14 * Math.sin(t * 3 + b.ph), y = b.y * (1 + k * 0.25);
    const r = b.r * grow;
    ctx.globalAlpha = a * Math.sin(k * Math.PI) * 0.9;
    ctx.fillStyle = 'rgba(200,225,245,0.25)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(235,245,255,0.9)'; ctx.lineWidth = lw * 0.6; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// light shafts, screen space, from the top left
function drawShafts(ctx, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 6; i++) {
    const sway = 0.04 * Math.sin(t * 0.5 + i * 1.7);
    const ang = 0.42 + sway; // radians from vertical
    const x0 = -200 + i * 260 + 40 * Math.sin(t * 0.3 + i);
    const wTop = 60 + 30 * (i % 3), wBot = wTop * 3.2;
    const len = 2600;
    const pulse = 0.65 + 0.35 * Math.sin(t * 0.9 + i * 2.1);
    ctx.save(); ctx.translate(x0, -200); ctx.rotate(-ang);
    const g = ctx.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, `rgba(251,227,196,${0.32 * a * pulse})`); g.addColorStop(0.6, `rgba(170,205,235,${0.12 * a * pulse})`); g.addColorStop(1, 'rgba(170,205,235,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-wTop / 2, 0); ctx.lineTo(wTop / 2, 0); ctx.lineTo(wBot / 2, len); ctx.lineTo(-wBot / 2, len); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// the bright ring of the water surface rushing past the camera during the push
function drawSurfacePass(ctx, t) {
  const k = smooth(5.9, 7.2, t);
  if (k <= 0 || k >= 1) return;
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  const r = 200 + k * 1500;
  for (let j = 0; j < 3; j++) {
    ctx.strokeStyle = `rgba(251,227,196,${(1 - k) * (0.55 - j * 0.15)})`; ctx.lineWidth = 30 - j * 8;
    ctx.beginPath();
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * TAU, rr = r * (1 - j * 0.08) + 25 * Math.sin(a * 7 + t * 4 + j);
      const x = CX + Math.cos(a) * rr, y = CY + Math.sin(a) * rr * 1.1;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
}
