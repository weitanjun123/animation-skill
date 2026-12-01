// Shots 1-3: the SPY candle wave (real daily OHLC), the duck on a gold board, the crest, the wipeout.
const CW = 46;                                   // px per trading day
const PX = (i) => i * CW;
const PY = (p) => 1520 - (p - 680) * 10.5;       // $680 -> 1520, $780 -> 470 (scale exaggerated for drama)
const N = SPY.length;
const close = (i) => SPY[clamp(Math.round(i), 0, N - 1)][4];
function closeAt(fi) { fi = clamp(fi, 0, N - 1); const i = Math.floor(fi), u = fi - i; return lerp(SPY[i][4], SPY[Math.min(N - 1, i + 1)][4], u); }
function smoothClose(fi) { let s = 0, w = 0; for (let k = -3; k <= 3; k++) { const q = 4 - Math.abs(k); s += closeAt(fi + k) * q; w += q; } return s / w; }

// where the board is, in fractional trading-day index
function duckIdx(t) {
  if (t < B(12)) { const u = t / B(12); return IDX.start - 2 + (IDX.crest - IDX.start + 2) * (0.12 * u + 0.88 * (0.5 - 0.5 * Math.cos(Math.PI * u))); }
  if (t < B(18)) return IDX.crest + 1.2 * smooth(B(12), B(18), t);
  const u = clamp((t - B(18)) / (B(24.4) - B(18)));
  return IDX.crest + 1.2 + (IDX.low - IDX.crest - 1.2) * (1 - Math.pow(1 - u, 1.7));
}
// how far the chart has been revealed (candles ahead of the board grow in)
function revealIdx(t) {
  const ride = duckIdx(t) + 6;
  const fall = IDX.crest + 2 + (IDX.low + 5 - IDX.crest - 2) * easeOut(clamp((t - B(17.6)) / 2.4));
  return t < B(17.6) ? ride : Math.max(ride, fall);
}
function slopeAngle(fi) {
  const dy = PY(smoothClose(fi + 1)) - PY(smoothClose(fi - 1));
  return clamp(Math.atan2(dy, 2 * CW), -0.6, 0.6);
}
function boardWorld(t) {
  const fi = duckIdx(t);
  return { x: PX(fi), y: PY(smoothClose(fi)) - 30, a: slopeAngle(fi) };
}
function camera(t) {
  const fi = duckIdx(t);
  const fx = PX(fi), fy = PY(smoothClose(fi));
  const crest = ease(smooth(B(11), B(13), t)) * (1 - smooth(B(17.5), B(19), t));
  const fall = ease(smooth(B(18), B(21), t));
  const ax = lerp(lerp(360, 520, crest), 600, fall);
  const ay = lerp(lerp(1080, 1060, crest), 1000, fall);
  const z = (1 + 0.012 * Math.sin(t * 0.8)) * (1 + 0.14 * crest) * (1 - 0.24 * fall);
  const ds = t - B(18);
  const shake = ds > 0 ? 22 * Math.exp(-5 * ds) : 0;
  return { fx, fy, ax: ax + shake * Math.sin(ds * 61), ay: ay + shake * Math.cos(ds * 47), z };
}

function drawCandles(ctx, t, i0, i1) {
  const rev = revealIdx(t);
  for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) {
    const k = clamp((rev - i) / 1.6); if (k <= 0) continue;
    const [, o, hi, lo, c] = SPY[i];
    const up = c >= o, after = i > IDX.crest;
    const g = easeOut(k), x = PX(i), drop = (1 - g) * 80;
    const yo = PY(o) + drop, yc = PY(c) + drop, yh = PY(hi) + drop, yl = PY(lo) + drop;
    ctx.globalAlpha = g;
    const col = after ? (up ? '#8a7430' : C.red) : (up ? C.gold : '#6f5d22');
    ctx.strokeStyle = after && !up ? '#ff8a80' : C.goldHi; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, yh); ctx.lineTo(x, yl); ctx.stroke();
    const top = Math.min(yo, yc), hgt = Math.max(4, Math.abs(yc - yo)), bw = CW * 0.62;
    const bg = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    bg.addColorStop(0, col); bg.addColorStop(0.35, after && !up ? '#ff6f61' : (up ? C.goldHi : '#8d7630')); bg.addColorStop(1, col);
    ctx.fillStyle = bg; ctx.fillRect(x - bw / 2, top, bw, hgt);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(x - bw / 2, top, bw, hgt);
  }
  ctx.globalAlpha = 1;
}

let WAVE_LAYER = null;
function drawWaveBody(ctx, t, i0, i1) {
  const rev = Math.min(N - 1, revealIdx(t));
  const a = Math.max(0, i0), b = Math.min(rev, i1);
  if (b <= a) return;
  // filled body: one layer, gold up to the crest blending to red after it, fading with depth and at the reveal edge
  const revF = revealIdx(t);
  if (!WAVE_LAYER || WAVE_LAYER.width !== ctx.canvas.width) { WAVE_LAYER = document.createElement('canvas'); WAVE_LAYER.width = ctx.canvas.width; WAVE_LAYER.height = ctx.canvas.height; }
  const o = WAVE_LAYER.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, WAVE_LAYER.width, WAVE_LAYER.height);
  o.setTransform(ctx.getTransform());
  o.globalCompositeOperation = 'source-over';
  o.beginPath(); o.moveTo(PX(a), PY(closeAt(a)));
  for (let f = a; f <= b; f += 0.5) o.lineTo(PX(f), PY(closeAt(f)) + 6 * Math.sin(f * 1.3 + t * 4));
  o.lineTo(PX(b), 2400); o.lineTo(PX(a), 2400); o.closePath();
  o.fillStyle = hexA(C.gold, 0.36); o.fill();
  o.globalCompositeOperation = 'source-atop';
  const rg = o.createLinearGradient(PX(IDX.crest), 0, PX(IDX.crest + 4), 0);
  rg.addColorStop(0, hexA(C.red, 0)); rg.addColorStop(1, hexA(C.red, 1));
  o.fillStyle = rg; o.fillRect(PX(IDX.crest), -500, PX(N + 10) - PX(IDX.crest), 3500);
  o.globalCompositeOperation = 'destination-out';
  const vg = o.createLinearGradient(0, PY(785), 0, PY(785) + 1150);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,1)');
  o.fillStyle = vg; o.fillRect(PX(a) - 50, -500, PX(b) - PX(a) + 100, 3500);
  const hg = o.createLinearGradient(PX(revF - 5), 0, PX(revF), 0);
  hg.addColorStop(0, 'rgba(0,0,0,0)'); hg.addColorStop(1, 'rgba(0,0,0,1)');
  o.fillStyle = hg; o.fillRect(PX(revF - 5), -500, PX(b + 10) - PX(revF - 5), 3500);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(WAVE_LAYER, 0, 0); ctx.restore();
  // the glowing lip of the wave along the closes, with foam
  ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const [w, col, blur] of [[14, hexA(C.gold, 0.9), 28], [4, C.white, 0]]) {
    ctx.shadowColor = C.gold; ctx.shadowBlur = blur; ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath();
    for (let f = a; f <= b; f += 0.5) { const y = PY(closeAt(f)) + 6 * Math.sin(f * 1.3 + t * 4); f === a ? ctx.moveTo(PX(f), y) : ctx.lineTo(PX(f), y); }
    ctx.stroke();
  }
  ctx.shadowBlur = 0; ctx.fillStyle = hexA(C.white, 0.8);
  for (let f = Math.ceil(a); f <= b; f += 1) {
    const y = PY(closeAt(f)) + 6 * Math.sin(f * 1.3 + t * 4) - 8 - 6 * Math.abs(Math.sin(t * 5 + f));
    ctx.beginPath(); ctx.arc(PX(f) + 10 * Math.sin(t * 3 + f), y, 3 + 2 * Math.sin(f * 7 + t * 6), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawGrid(ctx, t, i0, i1) {
  ctx.save();
  ctx.strokeStyle = 'rgba(207,201,190,0.12)'; ctx.lineWidth = 2;
  for (let p = 680; p <= 800; p += 20) { ctx.beginPath(); ctx.moveTo(PX(i0 - 5), PY(p)); ctx.lineTo(PX(i1 + 5), PY(p)); ctx.stroke(); }
  // month labels under the chart
  ctx.font = `600 34px ${UI}`; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(207,201,190,0.55)';
  let last = '';
  for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) {
    const m = SPY[i][0].slice(5, 7);
    if (m !== last) { if (last) { const name = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+m]; ctx.fillText(name + ' 2026', PX(i), PY(668)); ctx.fillRect(PX(i) - 2, PY(672), 3, 24); } last = m; }
  }
  ctx.restore();
}

// the breaking curl at the crest (shot 2)
function drawCurl(ctx, t) {
  const grow = ease(smooth(B(12), B(16.5), t)), br = smooth(B(17.8), B(18.6), t);
  if (grow <= 0 || br >= 1) return;
  const P = { x: PX(IDX.crest), y: PY(close(IDX.crest)) - 6 };
  const pts = [];
  for (let s = 0; s <= 1; s += 0.04) {
    const th = -Math.PI * 0.95 + s * Math.PI * 1.55;
    const r = 260 * (1 - 0.6 * s);
    pts.push([P.x + 150 + Math.cos(th) * r * 1.1, P.y - 40 + Math.sin(th) * r * 0.9 - 40 * Math.sin(s * Math.PI)]);
  }
  const n = Math.max(2, Math.floor(pts.length * grow));
  ctx.save(); ctx.lineCap = 'round'; ctx.globalAlpha = 1 - br;
  for (let i = 1; i < n; i++) {
    const w = lerp(95, 14, i / pts.length) * (1 + 0.1 * Math.sin(t * 8 + i));
    ctx.strokeStyle = hexA(C.gold, 0.35); ctx.lineWidth = w + 10;
    ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    ctx.strokeStyle = hexA(C.white, 0.85); ctx.lineWidth = w * 0.25;
    ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1] - w * 0.3); ctx.lineTo(pts[i][0], pts[i][1] - w * 0.3); ctx.stroke();
  }
  ctx.restore();
}

function drawCrestSparkles(ctx, t) {
  const k = smooth(B(12) - 0.05, B(12.6), t) * (1 - smooth(B(17.4), B(18.2), t));
  if (k <= 0) return;
  const P = { x: PX(IDX.crest), y: PY(close(IDX.crest)) - 200 };
  const R = rng(61);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const ang = R() * TAU, dist = 160 + R() * 260, ph = R() * TAU, sz = 14 + R() * 22;
    const burst = easeOut(clamp((t - B(12)) / 0.6));
    const x = P.x + Math.cos(ang) * dist * burst, y = P.y + Math.sin(ang) * dist * burst * 0.8;
    const tw = 0.5 + 0.5 * Math.sin(t * 7 + ph), s = sz * (0.6 + 0.6 * tw) * k;
    ctx.fillStyle = hexA(i % 3 ? C.goldHi : C.white, 0.9 * k);
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s * 0.35, y); ctx.quadraticCurveTo(x, y, x, y + s);
    ctx.quadraticCurveTo(x, y, x - s * 0.35, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - s * 0.6, y); ctx.quadraticCurveTo(x, y, x, y - s * 0.25); ctx.quadraticCurveTo(x, y, x + s * 0.6, y);
    ctx.quadraticCurveTo(x, y, x, y + s * 0.25); ctx.quadraticCurveTo(x, y, x - s * 0.6, y); ctx.fill();
  }
  ctx.restore();
}

// gold board, side-on, nose to the right
function drawBoard(ctx, x, y, a, glow = 1) {
  const L = 430, h = 34;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  const path = () => {
    ctx.beginPath(); ctx.moveTo(-L / 2, -h * 0.35);
    ctx.quadraticCurveTo(L * 0.1, -h * 0.6, L / 2, -h * 0.9);
    ctx.quadraticCurveTo(L * 0.42, h * 0.05, L * 0.2, h * 0.5);
    ctx.lineTo(-L / 2, h * 0.45); ctx.closePath();
  };
  ctx.shadowColor = hexA(C.gold, 0.8 * glow); ctx.shadowBlur = 30;
  path(); const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, C.goldHi); g.addColorStop(0.5, C.gold); g.addColorStop(1, '#7d621a');
  ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = 'rgba(12,12,12,0.7)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-L / 2 + 20, 0); ctx.quadraticCurveTo(0, -h * 0.15, L * 0.4, -h * 0.55); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-L * 0.3, -h * 0.4, L * 0.45, 4);
  // fin
  ctx.fillStyle = '#5e4a14'; ctx.beginPath(); ctx.moveTo(-L * 0.38, h * 0.45); ctx.lineTo(-L * 0.3, h * 1.3); ctx.lineTo(-L * 0.25, h * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// spray behind the board while riding (closed form: every particle is born at a past frame)
function hash(n) { return rng(n * 7919 + 13)(); }
function drawSpray(ctx, t) {
  if (t > B(18.2)) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const now = Math.floor(t * 30);
  for (let k = 0; k < 30; k++) {
    const n = now - k, tb = n / 30; if (tb < 0 || tb > B(18)) continue;
    const dt = t - tb, b = boardWorld(tb);
    for (let j = 0; j < 3; j++) {
      const r1 = hash(n * 3 + j), r2 = hash(n * 3 + j + 999);
      const ox = b.x - Math.cos(b.a) * 190, oy = b.y - Math.sin(b.a) * 190 + 20;
      const vx = -150 - r1 * 320, vy = -260 - r2 * 360;
      const x = ox + vx * dt, y = oy + vy * dt + 1300 * dt * dt;
      const life = 1 - dt / 1.0; if (life <= 0) continue;
      ctx.fillStyle = hexA(j ? C.goldHi : C.white, 0.75 * life);
      ctx.beginPath(); ctx.arc(x, y, (4 + 7 * r1) * life, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}

const SPLASH = (() => { const R = rng(4); return Array.from({ length: 70 }, () => ({ a: -Math.PI * (0.1 + 0.8 * R()), v: 400 + R() * 900, s: 6 + R() * 12, c: R() })); })();
function drawSplash(ctx, t, b0) {
  const dt = t - B(18); if (dt < 0 || dt > 1.6) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const p of SPLASH) {
    const x = b0.x + Math.cos(p.a) * p.v * dt, y = b0.y + Math.sin(p.a) * p.v * dt + 1500 * dt * dt;
    const life = 1 - dt / 1.6;
    ctx.fillStyle = hexA(p.c < 0.45 ? C.red : p.c < 0.75 ? C.goldHi : C.white, 0.85 * life);
    ctx.beginPath(); ctx.arc(x, y, p.s * life, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// labels living on the chart: the top line and the drop bracket
function drawChartLabels(ctx, t) {
  const a = smooth(B(18.5), B(19.5), t);
  if (a > 0) {
    const yTop = PY(close(IDX.crest));
    ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([18, 12]); ctx.strokeStyle = C.gold; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(PX(IDX.crest - 4), yTop); ctx.lineTo(PX(IDX.low + 6), yTop); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = `600 40px ${UI}`; ctx.textAlign = 'left'; ctx.fillStyle = C.gold;
    ctx.fillText('OCT 6 TOP  $779.09', PX(IDX.crest - 4), yTop - 18);
    ctx.restore();
  }
  const k = ease(smooth(B(20), B(22), t));
  if (k > 0) {
    const x = PX(IDX.low) + 70, y0 = PY(close(IDX.crest)), y1 = PY(close(IDX.low));
    const y = lerp(y0, y1, k);
    ctx.save(); ctx.strokeStyle = C.red; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 22, y - 26); ctx.lineTo(x, y); ctx.lineTo(x + 22, y - 26); ctx.stroke();
    ctx.globalAlpha = k; ctx.font = `600 46px ${UI}`; ctx.textAlign = 'left'; ctx.fillStyle = C.red;
    ctx.fillText('−11.5%', x + 26, (y0 + y) / 2);
    ctx.restore();
  }
  const n5 = smooth(B(19.2), B(19.8), t);
  if (n5 > 0) {
    const x = PX(IDX.nov5), y = PY(SPY[IDX.nov5][3]) + 60;
    ctx.save(); ctx.globalAlpha = n5; ctx.font = `600 36px ${UI}`; ctx.textAlign = 'center'; ctx.fillStyle = C.red;
    ctx.fillText('NOV 5  −4.4%', x, y); ctx.restore();
  }
}

function drawWaveScene(ctx, t) {
  const cam = camera(t);
  background(ctx, t, 1000, t < B(18) ? 0.3 : 0.18, t < B(18) ? C.gold : C.red);
  dust(ctx, t, cam.fx, cam.fy, 1);
  ctx.save();
  ctx.translate(cam.ax, cam.ay); ctx.scale(cam.z, cam.z); ctx.translate(-cam.fx, -cam.fy);
  const i0 = Math.floor((cam.fx - cam.ax / cam.z) / CW) - 2, i1 = Math.ceil((cam.fx + (W - cam.ax) / cam.z) / CW) + 2;
  drawGrid(ctx, t, i0, i1);
  drawWaveBody(ctx, t, i0, i1);
  drawCandles(ctx, t, i0, i1);
  drawCrestSparkles(ctx, t);
  drawChartLabels(ctx, t);
  drawSpray(ctx, t);
  const b = boardWorld(Math.min(t, B(18)));
  if (t < B(18)) {
    const beat = t / BEAT, pulse = Math.exp(-6 * (beat - Math.floor(beat)));
    const bob = 6 * Math.sin(t * 5.2);
    const land = spring(t, 0, 7, 12);
    const duckA = b.a * 0.65 + 0.05 * Math.sin(t * 3.1);
    const dx = Math.sin(b.a) * 8, dy = -Math.cos(b.a) * 8;
    drawDuck(ctx, b.x + dx - 10, b.y + dy + bob - 4, 420, duckA, 1 - 0.035 * pulse - 0.06 * (1 - land));
    drawBoard(ctx, b.x, b.y + bob + 10, b.a);
  } else {
    const dt = t - B(18);
    drawSplash(ctx, t, b);
    drawBoard(ctx, b.x + 560 * dt, b.y - 420 * dt + 2300 * dt * dt + 10, b.a + 8 * dt, 0.6);
    drawDuck(ctx, b.x + 190 * dt, b.y - 950 * dt + 2400 * dt * dt, 420, b.a - 3.4 * dt, 1);
  }
  ctx.restore();
}
