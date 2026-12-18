// Backgrounds, props, people. Everything is a pure function of t.
function bg(ctx, t, top, bot, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const k = kick(t), r = ctx.createRadialGradient(CX, o.gy ?? 900, 40, CX, o.gy ?? 900, 900 + 140 * k);
  r.addColorStop(0, hexA(o.glow || C.red, 0.34 + 0.22 * k)); r.addColorStop(1, hexA(o.glow || C.red, 0)); ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
  // drifting gold dust (closed form)
  const R = rng(o.seed || 5); ctx.save();
  for (let i = 0; i < 46; i++) {
    const x0 = R() * W, y0 = R() * H, sp = 20 + R() * 50, ph = R() * TAU, sz = 2 + R() * 5;
    const y = mod(y0 - t * sp, H + 40) - 20, x = x0 + Math.sin(t * 0.8 + ph) * 30;
    ctx.globalAlpha = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + ph)); ctx.fillStyle = C.goldHi; ctx.beginPath(); ctx.arc(x, y, sz, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function lantern(ctx, x, y, s, t, ph = 0) {
  const sw = Math.sin(t * 2.2 + ph) * 0.1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sw);
  ctx.strokeStyle = C.gold; ctx.lineWidth = 5 * s; ctx.beginPath(); ctx.moveTo(0, -260 * s); ctx.lineTo(0, 0); ctx.stroke();
  const g = ctx.createRadialGradient(-20 * s, 40 * s, 10, 0, 70 * s, 110 * s); g.addColorStop(0, '#ff6a5c'); g.addColorStop(0.6, C.red); g.addColorStop(1, C.redDeep);
  ctx.shadowColor = hexA(C.red, 0.8); ctx.shadowBlur = 50 * s; ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, 75 * s, 85 * s, 75 * s, 0, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = hexA(C.redDeep, 0.8); ctx.lineWidth = 3 * s;
  for (const k of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(0, 75 * s, 85 * s * Math.abs(k) + 1, 75 * s, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = C.gold; ctx.fillRect(-32 * s, -2 * s, 64 * s, 16 * s); ctx.fillRect(-32 * s, 136 * s, 64 * s, 16 * s);
  ctx.strokeStyle = C.goldHi; ctx.lineWidth = 4 * s;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 10 * s, 152 * s); ctx.lineTo(i * 14 * s + Math.sin(t * 3 + i) * 5 * s, 220 * s); ctx.stroke(); }
  ctx.restore();
}
function angpao(ctx, x, y, s, rot = 0, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.shadowColor = hexA(C.gold, 0.7); ctx.shadowBlur = 28;
  const g = ctx.createLinearGradient(-50, -80, 50, 80); g.addColorStop(0, '#f0483f'); g.addColorStop(1, C.redDeep);
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-50, -80, 100, 160, 12); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = hexA(C.redDeep, 0.65); ctx.beginPath(); ctx.moveTo(-50, -80); ctx.lineTo(0, -10); ctx.lineTo(50, -80); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.gold; ctx.stroke();
  ctx.fillStyle = C.gold; ctx.beginPath(); ctx.arc(0, 30, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = C.redDeep; ctx.font = `400 34px ${CJK}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('发', 0, 32);
  ctx.restore();
}
function burst(ctx, x, y, t0, t, col = C.goldHi, n = 22, rad = 360, size = 7) {
  const u = t - t0; if (u < 0 || u > 1.6) return; const R = rng(Math.round(t0 * 100) + n);
  ctx.save();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R() * 0.3, v = rad * (0.6 + R() * 0.5), d = easeOut(clamp(u / 1.1));
    const px = x + Math.cos(a) * v * d, py = y + Math.sin(a) * v * d + 160 * u * u;
    ctx.globalAlpha = (1 - clamp(u / 1.6)) * 0.95; ctx.fillStyle = i % 3 ? col : C.white;
    ctx.beginPath(); ctx.arc(px, py, size * (1 - u / 2), 0, TAU); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - Math.cos(a) * 40 * (1 - d), py - Math.sin(a) * 40 * (1 - d) - 20 * u); ctx.stroke();
  }
  ctx.restore();
}
function confetti(ctx, t, n, seed = 3, alpha = 1) {
  const R = rng(seed); ctx.save();
  for (let i = 0; i < n; i++) {
    const x0 = R() * W, sp = 160 + R() * 260, ph = R() * 20, rs = 3 + R() * 6, col = [C.red, C.gold, C.goldHi, C.white][i & 3];
    const y = mod(ph * 97 + t * sp, H + 120) - 60, x = x0 + Math.sin(t * 2 + ph) * 50;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * rs + ph); ctx.scale(1, Math.cos(t * 5 + ph)); ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.fillRect(-12, -7, 24, 14); ctx.restore();
  }
  ctx.restore();
}
// ---------- people (stylised, lit, moving) ----------
function head(ctx, x, y, r, skin = '#e9b98e') {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, '#f6d3ae'); g.addColorStop(1, skin);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function face(ctx, x, y, r, t, mood = 'smile') {
  const bl = (mod(t, 3.1) < 0.12) ? 0.15 : 1;
  ctx.fillStyle = '#2b1710';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.36, y - r * 0.05, r * 0.07, r * 0.1 * bl, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#8a3b2b'; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round'; ctx.beginPath();
  if (mood === 'smile') ctx.arc(x, y + r * 0.2, r * 0.3, 0.2, Math.PI - 0.2); else if (mood === 'o') { ctx.ellipse(x, y + r * 0.42, r * 0.12, r * 0.16, 0, 0, TAU); } else { ctx.moveTo(x - r * 0.2, y + r * 0.45); ctx.lineTo(x + r * 0.2, y + r * 0.45); }
  ctx.stroke(); ctx.fillStyle = hexA('#e8574d', 0.35);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * r * 0.6, y + r * 0.3, r * 0.17, 0, TAU); ctx.fill(); }
}
function limb(ctx, x0, y0, x1, y1, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
function auntie(ctx, x, y, s, t, o = {}) {
  const b = Math.sin(t * TAU / (2 * BEAT)) , bob = Math.abs(b) * 10 * s;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30;
  const g = ctx.createLinearGradient(-120, 0, 120, 0); g.addColorStop(0, C.redDeep); g.addColorStop(0.5, '#e24a40'); g.addColorStop(1, C.redDeep);
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-70, -330); ctx.quadraticCurveTo(-125, -100, -105, 0); ctx.lineTo(105, 0); ctx.quadraticCurveTo(125, -100, 70, -330); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = C.gold; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-6, -300 + i * 56, 9, 0, TAU); ctx.fill(); }
  limb(ctx, 60, -300, 130 + Math.sin(t * 6) * 20, -380 - Math.abs(b) * 40, 34, '#e9b98e'); // waving arm
  limb(ctx, -60, -300, -100, -180, 34, '#e9b98e');
  ctx.fillStyle = '#1c1210'; ctx.beginPath(); ctx.arc(0, -470, 84, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(0, -560, 44, 0, TAU); ctx.fill(); // hair + bun
  head(ctx, 0, -440, 66); face(ctx, 0, -440, 66, t, o.mood || 'smile');
  ctx.restore();
}
function grandpa(ctx, x, y, s, t, o = {}) {
  const sway = Math.sin(t * TAU / (4 * BEAT)) * 0.04, pat = Math.sin(t * 4) * 18;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway); ctx.scale(s * (o.flip ? -1 : 1), s);
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30;
  const g = ctx.createLinearGradient(-110, 0, 110, 0); g.addColorStop(0, '#2d3b2a'); g.addColorStop(0.5, '#4a6340'); g.addColorStop(1, '#2d3b2a');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-95, -360, 190, 360, 40); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = hexA('#000', 0.25); ctx.beginPath(); ctx.roundRect(40, -140, 80, 70, 14); ctx.fill(); // pocket
  limb(ctx, 85, -320, 80 + pat, -120 + pat * 0.5, 32, '#4a6340'); ctx.fillStyle = '#d9a67a'; ctx.beginPath(); ctx.arc(80 + pat, -108 + pat * 0.5, 22, 0, TAU); ctx.fill();
  limb(ctx, -85, -320, -120, -170, 32, '#4a6340');
  head(ctx, 0, -440, 78, '#d9a67a');
  ctx.fillStyle = '#d8d8d8'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 74, -450, 18, 34, 0, 0, TAU); ctx.fill(); }
  ctx.strokeStyle = '#222'; ctx.lineWidth = 6; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 28, -450, 22, 0, TAU); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-6, -450); ctx.lineTo(6, -450); ctx.stroke();
  face(ctx, 0, -435, 78, t, o.mood || 'smile'); ctx.restore();
}
function cousin(ctx, x, y, s, t, o = {}) {
  const ph = t * 7.2, l1 = Math.sin(ph), l2 = -l1, bob = Math.abs(Math.cos(ph)) * 24 * s;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(0.12);
  limb(ctx, -20, -230, -20 + l1 * 80, -20 - Math.max(0, -l1) * 40, 44, '#26324d'); limb(ctx, 20, -230, 20 + l2 * 80, -20 - Math.max(0, -l2) * 40, 44, '#26324d');
  const g = ctx.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, '#d4af37'); g.addColorStop(1, '#a8861f');
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 25; ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-75, -400, 150, 190, 36); ctx.fill(); ctx.shadowBlur = 0;
  limb(ctx, 60, -370, 130 + l2 * 60, -330 + l2 * 50, 32, '#e9b98e'); limb(ctx, -60, -370, -130 + l1 * 60, -330 + l1 * 50, 32, '#e9b98e');
  head(ctx, 0, -470, 62); ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.arc(0, -500, 64, Math.PI, TAU); ctx.fill(); face(ctx, 0, -465, 62, t, 'o');
  ctx.restore();
}
// round DuckTrader badge (stand-in for Tan's own circular end screen)
function badge(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#2a2a2a'); g.addColorStop(1, '#0c0c0c');
  ctx.shadowColor = hexA(C.gold, 0.7); ctx.shadowBlur = 60; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = C.gold; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = hexA(C.goldHi, 0.6); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r - 24, 0, TAU); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r - 8, 0, TAU); ctx.clip();
  const im = IMG.face_excited, h = r * 1.5, w = h * im.width / im.height; ctx.drawImage(im, -w / 2, -h * 0.58 + Math.sin(t * 3) * 6, w, h); ctx.restore();
  ctx.restore();
}
