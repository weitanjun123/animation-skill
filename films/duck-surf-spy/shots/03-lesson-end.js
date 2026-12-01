// Shots 4-5: the lesson (duck rises) and the DUCKTRADER4444 end card. The duck flies from one into the other.

function duckLesson(t) {
  // rises from below with a spring, then shrinks up into the end-card spot
  const up = spring(t, B(25.3), 7, 11);
  const toEnd = ease(smooth(B(27.6), B(28.6), t));
  const w = lerp(760, 430, toEnd);
  const y = lerp(lerp(2500, 1990, up), 840, toEnd);
  return { x: CX, y: y + 8 * Math.sin(t * 2.6), w, rot: 0.03 * Math.sin(t * 1.9) };
}

function drawLessonScene(ctx, t) {
  const endK = smooth(B(27.8), B(28.6), t);
  background(ctx, t, lerp(1500, 900, endK), 0.4, C.gold);
  rays(ctx, CX, lerp(1500, 700, endK), t, 1);
  dust(ctx, t, 0, t * 60, 1);
  // gold glow behind the duck
  const d = duckLesson(t);
  const g = ctx.createRadialGradient(d.x, d.y - d.w * 0.45, 40, d.x, d.y - d.w * 0.45, d.w * 0.9);
  g.addColorStop(0, hexA(C.goldHi, 0.45)); g.addColorStop(1, hexA(C.gold, 0));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  drawDuck(ctx, d.x, d.y, d.w, d.rot, 1);

  slam(ctx, t, B(25), B(27.7), 'KNOW WHEN', CX, 380, 170, C.white);
  slam(ctx, t, B(26), B(27.7), 'TO GET OFF', CX, 575, 215, C.gold, { glow: C.gold });

  // end card
  if (t > B(28) - 0.1) {
    const k = spring(t, B(28), 8, 13);
    ctx.save(); ctx.translate(CX, 1010); const s = 1 + 0.25 * (1 - k); ctx.scale(s, s);
    T(ctx, 'DUCKTRADER4444', 0, 0, 190, C.gold, { glow: C.gold, a: clamp(k * 1.5), maxw: 900 });
    ctx.restore();
    const f = spring(t, B(29), 9, 15);
    T(ctx, 'FOLLOW FOR THE NEXT SETUP', CX, 1110 + 30 * (1 - clamp(f)), 62, C.white, { ui: true, weight: 600, a: clamp(f), maxw: 940 });
    const sa = smooth(B(29.8), B(30.6), t);
    T(ctx, 'Data: SPY daily OHLC, Alpha Vantage (Jul 29 – Nov 20, 2026).', CX, 1215, 32, C.grey, { ui: true, weight: 600, a: sa, maxw: 960 });
    T(ctx, 'Not financial advice.', CX, 1262, 32, C.grey, { ui: true, weight: 600, a: sa });
  }
}
