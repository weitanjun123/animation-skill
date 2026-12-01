// Kinetic type over shots 1-3 (screen space, inside the 9:16 safe area). All numbers are real SPY closes.
const MONTH = ['', 'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const fmtDate = (d) => `${MONTH[+d.slice(5, 7)]} ${+d.slice(8, 10)}, ${d.slice(0, 4)}`;

function drawWaveType(ctx, t) {
  // hook
  slam(ctx, t, -0.15, B(4.6), 'RIDING THE', CX, 360, 130, C.white); // already landing on frame 0 (the thumbnail)
  slam(ctx, t, B(1), B(4.6), 'SPY WAVE', CX, 565, 220, C.gold, { glow: C.gold });

  // live ticker: the real close of the day the board is on
  if (t > B(5) - 0.05 && t < B(11.6) + 0.3) {
    const i = clamp(Math.round(duckIdx(t)), IDX.start, IDX.crest);
    const [d, , , , c] = SPY[i];
    const pct = (c / SPY[IDX.start][4] - 1) * 100;
    slam(ctx, t, B(5), B(11.6), fmtDate(d).toUpperCase(), CX, 330, 50, C.grey, { ui: true, weight: 600 });
    slam(ctx, t, B(5), B(11.6), '$' + c.toFixed(2), CX, 500, 190, C.gold, { glow: C.gold });
    slam(ctx, t, B(5.5), B(11.6), (pct >= 0 ? '+' : '−') + Math.abs(pct).toFixed(1) + '% SINCE JUL 29', CX, 585, 52, C.white, { ui: true, weight: 600 });
  }

  // the crest
  slam(ctx, t, B(12), B(17.1), 'THE TOP', CX, 350, 140, C.white);
  slam(ctx, t, B(12.5), B(17.1), '$779.09', CX, 535, 220, C.gold, { glow: C.gold });
  slam(ctx, t, B(13), B(17.1), 'OCT 6, 2026', CX, 610, 52, C.grey, { ui: true, weight: 600 });

  // the wipeout
  slam(ctx, t, B(18), B(20.6), 'WIPEOUT', CX, 470, 270, C.red, { tilt: -0.25, glow: C.red });
  slam(ctx, t, B(21), B(24.5), '$689.81', CX, 470, 220, C.red, { glow: C.red });
  slam(ctx, t, B(21.5), B(24.5), 'NOV 20  ·  −11.5% FROM THE TOP', CX, 555, 50, C.white, { ui: true, weight: 600, maxw: 940 });
}
