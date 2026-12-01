// Shot 1 (and the start of shot 2): the pond surface seen from above.
// drawn in "surface units" around the screen centre; the dispatcher scales it by Ss.

const PADS = (() => {
  const R = rng(11), out = [];
  let guard = 0;
  while (out.length < 15 && guard++ < 500) {
    const x = (R() - 0.5) * 1500, y = (R() - 0.5) * 2300, r = 70 + R() * 70;
    if (Math.hypot(x, y * 0.8) < 330) continue;
    if (out.some((p) => Math.hypot(p.x - x, p.y - y) < p.r + r + 20)) continue;
    out.push({ x, y, r, rot: R() * TAU, spin: (R() - 0.5) * 0.08, ph: R() * TAU, lotus: R() < 0.35 });
  }
  return out;
})();

const RIPPLES = (() => { const R = rng(23); return Array.from({ length: 12 }, () => ({ x: (R() - 0.5) * 1300, y: (R() - 0.5) * 2100, P: 2.2 + R() * 2.5, ph: R() * 5 })); })();
const WAVELETS = (() => { const R = rng(31); return Array.from({ length: 90 }, () => ({ x: (R() - 0.5) * 1700, y: (R() - 0.5) * 2600, s: 0.6 + R() * 0.8, ph: R() * TAU })); })();
const MIST = (() => { const R = rng(47); return Array.from({ length: 7 }, (_, i) => ({ y: -900 + i * 300 + R() * 80, w: 700 + R() * 500, h: 90 + R() * 70, v: 14 + R() * 18, x0: R() * 2400, a: 0.22 + R() * 0.18 })); })();

// the sky reflection and water tint that sit over the underwater layer
function drawSurfaceTint(ctx, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(36,64,122,0.32)'; ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
  g.addColorStop(0, 'rgba(244,185,138,0.5)'); g.addColorStop(0.45, 'rgba(244,185,138,0.08)'); g.addColorStop(1, 'rgba(244,185,138,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawSurface(ctx, t, S, a, lw) {
  if (a <= 0.003) return;
  ctx.save(); ctx.globalAlpha = a;
  // ukiyo-e wavelets: short curled strokes that drift and rock
  ctx.strokeStyle = 'rgba(205,224,240,0.5)'; ctx.lineCap = 'round'; ctx.lineWidth = lw * 1.1;
  for (const w of WAVELETS) {
    const x = w.x + 10 * Math.sin(t * 0.5 + w.ph) + t * 6, y = w.y + 6 * Math.sin(t * 0.7 + w.ph);
    const s = 26 * w.s * (1 + 0.15 * Math.sin(t * 1.1 + w.ph));
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.45, x, y);
    ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.4, x + s, y - s * 0.1); ctx.stroke();
  }
  // ripple rings
  for (const r of RIPPLES) {
    const age = mod(t + r.ph, r.P), k = age / r.P;
    for (let j = 0; j < 2; j++) {
      const rad = 16 + age * 70 - j * 22;
      if (rad <= 4) continue;
      ctx.strokeStyle = `rgba(230,240,250,${(1 - k) * 0.55})`; ctx.lineWidth = lw * (1 - k * 0.6);
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * 0.92, 0, 0, TAU); ctx.stroke();
    }
  }
  // lily pads (bob, slow spin, drift)
  for (const p of PADS) {
    const x = p.x + 8 * Math.sin(t * 0.6 + p.ph) + t * 4, y = p.y + 6 * Math.cos(t * 0.5 + p.ph);
    const rr = p.r * (1 + 0.02 * Math.sin(t * 1.3 + p.ph));
    drawPad(ctx, x, y, rr, p.rot + p.spin * t + 0.04 * Math.sin(t + p.ph), lw, p.lotus, t, p.ph);
  }
  ctx.restore();
}

// mist floats above the surface, so the dispatcher scales it a little more than the pads
function drawMist(ctx, t, a) {
  if (a <= 0.003) return;
  ctx.save();
  for (const m of MIST) {
    const x = mod(m.x0 + m.v * t, 2400) - 1200;
    ctx.save(); ctx.translate(x, m.y + 10 * Math.sin(t * 0.4 + m.x0)); ctx.scale(m.w / 100, m.h / 100);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
    g.addColorStop(0, `rgba(251,236,220,${m.a * a})`); g.addColorStop(1, 'rgba(251,236,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
