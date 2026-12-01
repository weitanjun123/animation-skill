// Shot 1-3 koi paths, in underwater units around the screen centre.
// Heading always comes from the velocity, so turns follow the path.

const ORBIT_W = 0.75; // rad per second
const ORBIT_T0 = 9.0;
const K1_THETA = Math.atan2(-60, -10); // where koi 1 is when the circle starts

function bez(p0, p1, p2, p3, u) {
  const v = 1 - u;
  return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
          v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
}
function orbitPos(i, t) {
  const th = K1_THETA + (i * TAU) / 3 + ORBIT_W * (t - ORBIT_T0);
  const r = lerp(200, 190, smooth(9, 14, t)) * (1 + 0.04 * Math.sin(t * 1.3 + i));
  return [Math.cos(th) * r, Math.sin(th) * r * 1.05];
}
function koi1Path(t) {
  if (t < 4) {
    const u = t / 4;
    return [lerp(-430, 80, u) + 70 * Math.sin(u * Math.PI), lerp(560, 140, u) - 30 * Math.sin(u * Math.PI)];
  }
  const u = clamp((t - 4) / 5); // linear, so the koi never stops at the joins
  const p = bez([80, 140], [180, 20], [120, -170], [-10, -60], u);
  return p;
}
function koiPos(i, t) {
  if (i === 0) {
    const base = koi1Path(Math.min(t, 9));
    if (t <= 9) return base;
    const drift = [base[0] - 120 * (t - 9), base[1] + 60 * (t - 9)];
    const k = ease(clamp((t - 9) / 1.6));
    const o = orbitPos(0, t);
    return [lerp(drift[0], o[0], k), lerp(drift[1], o[1], k)];
  }
  // koi 2 and 3 swim in from off screen and join the ring
  const starts = [null, [900, 420], [-820, 760]];
  const vel = [null, [-260, -40], [210, -150]];
  const tin = 8.4 + i * 0.35;
  const s = starts[i], v = vel[i];
  const free = [s[0] + v[0] * (t - tin), s[1] + v[1] * (t - tin)];
  const k = ease(clamp((t - (tin + 0.6)) / 2.2));
  const o = orbitPos(i, t);
  return [lerp(free[0], o[0], k), lerp(free[1], o[1], k)];
}
function koiState(i, t) {
  const p = koiPos(i, t);
  const a = koiPos(i, t - 0.06), b = koiPos(i, t + 0.06);
  let ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const speed = Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.12;
  // koi 1 rises toward the camera in shot 2: it grows
  const rise = i === 0 ? lerp(1.6, 1.15, ease(smooth(4.2, 8.4, t))) : 1.12;
  return { x: p[0], y: p[1], ang, rise, speed };
}
const KOI_DEF = [
  { pattern: 'kohaku', L: 300, phase: 0 },
  { pattern: 'showa', L: 280, phase: 2.1 },
  { pattern: 'ogon', L: 270, phase: 4.0 },
];
function drawKoiSchool(ctx, t, lw) {
  for (let i = 0; i < 3; i++) {
    if (i > 0 && t < 8.3) continue;
    const s = koiState(i, t), d = KOI_DEF[i];
    drawKoi(ctx, {
      x: s.x, y: s.y, ang: s.ang, L: d.L * s.rise, t, phase: d.phase,
      speed: clamp(0.6 + s.speed / 250, 0.6, 1.6), pattern: d.pattern, lw,
      shadow: { dx: 40 * s.rise, dy: 70 * s.rise, a: 0.22 },
    });
  }
}
