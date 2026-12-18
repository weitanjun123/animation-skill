// subtitle lines laid across a scene, each slot snapped to a real beat (timing approximate, see notes)
function subs(ctx, t, sc, lines, o = {}) {
  const a = sc.s + 0.25, b = sc.e - 0.25, n = lines.length, step = (b - a) / n;
  for (let i = 0; i < n; i++) {
    let ts = a + i * step, bi = 0, d = 1e9; BEATS.forEach((x, k) => { const dd = Math.abs(x - ts); if (dd < d) { d = dd; bi = k; } }); ts = BEATS[bi];
    const te = i + 1 < n ? a + (i + 1) * step : sc.e;
    if (t < ts - 0.01 || t > te + 0.05) continue;
    const gold = o.gold && o.gold.includes(i);
    const u = spring(t, ts, 10, 16), y = (o.y ?? 1400);
    ctx.save(); ctx.translate(CX, y + (1 - u) * 40); const k = 0.8 + 0.2 * u + 0.04 * pulse(t, 8); ctx.scale(k, k);
    T(ctx, lines[i], 0, 0, o.size || 82, gold ? C.goldHi : C.white, { cjk: true, weight: 900, maxw: 960, a: clamp((t - ts) / 0.06), glow: gold ? hexA(C.gold, 0.6) : null });
    ctx.restore();
  }
}
function title(ctx, t, sc) {
  bg(ctx, t, '#241012', '#0c0c0c', { glow: C.red, seed: 11 });
  lantern(ctx, 160, 140, 1.1, t, 0); lantern(ctx, 920, 120, 1.0, t, 2); lantern(ctx, 540, 60, 0.7, t, 4);
  slam(ctx, t, 0.9, undefined, '嘎嘎!', CX, 520, 190, C.white, { cjk: true, weight: 900, tilt: -0.15 });
  slam(ctx, t, 1.5, undefined, '红包追追追', CX, 800, 190, C.goldHi, { cjk: true, weight: 900, glow: C.gold, maxw: 960 });
  slam(ctx, t, 2.2, undefined, 'DUCK TRADER', CX, 950, 130, C.white, {});
  const w = waddle(t); const u = easeOut(prog(t, 0.2, 1.4));
  duck(ctx, 'pose_front', CX, 1450 + (1 - u) * 900 + w.bob * 0.4, 560, { rot: w.rot * 0.7, sq: w.sq });
  for (let i = 0; i < 6; i++) angpao(ctx, 140 + i * 160, 1500 + Math.sin(t * 3 + i) * 30 - (1 - u) * 400, 0.55, Math.sin(t * 2 + i) * 0.4, u);
}
function living(ctx, t, sc) {
  const lt = t - sc.s; bg(ctx, t, '#2a1214', '#120a0a', { glow: C.red, seed: 12, gy: 1100 });
  // window with fireworks + sofa
  ctx.fillStyle = '#0e1626'; ctx.beginPath(); ctx.roundRect(640, 300, 340, 440, 16); ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 8; ctx.stroke();
  burst(ctx, 810, 480, sc.s + 1 + Math.floor(lt / 1.9) * 1.9 - 1, t, C.goldHi, 14, 110, 5);
  { const k = Math.floor(lt / 1.9); burst(ctx, 760 + (k % 3) * 50, 470, sc.s + k * 1.9, t, k % 2 ? C.red : C.goldHi, 16, 120, 5); }
  ctx.fillStyle = '#4a1a1d'; ctx.beginPath(); ctx.roundRect(40, 1180, 1000, 230, 50); ctx.fill(); ctx.fillStyle = '#6a2428'; ctx.beginPath(); ctx.roundRect(40, 1120, 1000, 130, 50); ctx.fill();
  for (let i = 0; i < 3; i++) lantern(ctx, 150 + i * 390, 70 + Math.sin(i) * 20, 0.9, t, i * 1.3);
  const enter = easeOut(prog(t, sc.s, sc.s + 1.0));
  auntie(ctx, 790 + (1 - enter) * 500, 1330, 1.0, t);
  const w = waddle(t);
  duck(ctx, 'pose_threequarter', 330 - (1 - enter) * 500, 1390 + w.bob, 640, { rot: w.rot, sq: w.sq, flip: false });
  // speech bubble 大姨问
  const bu = spring(t, sc.s + 4.1, 9, 14);
  if (bu > 0) { ctx.save(); ctx.translate(780, 520); ctx.scale(bu, bu); ctx.fillStyle = C.white; ctx.beginPath(); ctx.roundRect(-190, -70, 380, 140, 40); ctx.fill(); ctx.beginPath(); ctx.moveTo(-40, 66); ctx.lineTo(-90, 130); ctx.lineTo(10, 66); ctx.fill(); T(ctx, '你吃饱没?', 0, 28, 74, '#8E1616', { cjk: true, weight: 900, stroke: 'rgba(0,0,0,0)' }); ctx.restore(); }
  subs(ctx, t, sc, ['小鸭子 穿上红外套', '挤进客厅 左看右瞧', '大姨问 你吃饱没', '鸭鸭笑一笑 眼睛只看红包'], { y: 1560 > H - 450 ? 1450 : 1560 });
}
function count(ctx, t, sc, words, order) {
  bg(ctx, t, '#2a0d10', '#0c0c0c', { glow: C.gold, seed: 13 });
  const dur = sc.e - sc.s, per = dur / 3;
  for (let i = 0; i < 3; i++) {
    const ts = sc.s + i * per, te = ts + per;
    let bi = 0, d = 1e9; BEATS.forEach((x, k) => { const dd = Math.abs(x - ts); if (dd < d) { d = dd; bi = k; } });
    const tt = BEATS[bi]; if (t < tt - 0.01 || t > te) continue;
    const u = spring(t, tt, 9, 17);
    ctx.save(); ctx.translate(CX, 700); ctx.scale(0.5 + 1.0 * u, 0.5 + 1.0 * u);
    T(ctx, words[i], 0, 220, 640, i === 2 ? C.goldHi : C.white, { cjk: true, weight: 900, glow: C.gold }); ctx.restore();
    burst(ctx, CX, 700, tt, t, C.goldHi, 24, 420, 8);
  }
  const w = waddle(t, 0.12), reach = ease(prog(t, sc.s, sc.e));
  duck(ctx, 'pose_front', CX, 1560 + w.bob * 0.6, 520, { rot: w.rot, sq: w.sq });
  angpao(ctx, 800 + reach * -90, 1250 - reach * 80 + Math.sin(t * 5) * 14, 0.9, 0.3 - reach * 0.3);
  if (order === 1) subs(ctx, t, sc, ['一! 二! 三!', '翅膀伸出来'], { y: 1420, gold: [0] });
  else subs(ctx, t, sc, ['阿公笑一笑', '红包慢慢来'], { y: 1420 });
}
function street(ctx, t, sc, night, speed) {
  const top = night ? '#0b1020' : '#2a1214', bot = night ? '#1a0d14' : '#140c0c';
  bg(ctx, t, top, bot, { glow: night ? C.gold : C.red, seed: night ? 15 : 14, gy: 1000 });
  // far skyline (parallax)
  const R = rng(night ? 9 : 4);
  for (let layer = 0; layer < 2; layer++) {
    const sp = (layer ? 160 : 70) * speed, col = layer ? '#1c1214' : '#171018';
    for (let i = 0; i < 9; i++) {
      const bw = 220 + R() * 120, bh = (layer ? 380 : 560) + R() * 240, x = mod(i * 300 - t * sp, 9 * 300) - 300;
      ctx.fillStyle = col; ctx.fillRect(x, 1300 - bh, bw, bh);
      for (let wy = 0; wy < 5; wy++) for (let wx = 0; wx < 3; wx++) if (R() > 0.4) { ctx.fillStyle = hexA(C.goldHi, layer ? 0.55 : 0.3); ctx.fillRect(x + 28 + wx * 62, 1300 - bh + 40 + wy * 70, 34, 40); }
    }
  }
  // lantern string
  for (let i = 0; i < 7; i++) lantern(ctx, mod(i * 220 - t * 240 * speed, 7 * 220) - 100, 200 + Math.sin(i * 2) * 30, 0.65, t, i);
  // road
  const g = ctx.createLinearGradient(0, 1300, 0, 1920); g.addColorStop(0, '#2c1a1a'); g.addColorStop(1, '#0a0707'); ctx.fillStyle = g; ctx.fillRect(0, 1300, W, 620);
  ctx.fillStyle = hexA(C.gold, 0.7); for (let i = 0; i < 8; i++) ctx.fillRect(mod(i * 200 - t * 520 * speed, 1600) - 200, 1560, 110, 12);
  // chase: angpaos flee ahead, duck pursues
  const w = waddle(t * 1.4, 0.13);
  const gap = 560 + Math.sin(t * 0.9) * 90;
  duck(ctx, 'pose_side', 300 + Math.sin(t * 1.3) * 40, 1560 + w.bob, 720, { rot: w.rot * 0.8, sq: w.sq, flip: true });
  for (let i = 0; i < 5; i++) { const ph = i * 1.3; angpao(ctx, 780 + (i % 3) * 110 + Math.sin(t * 2 + ph) * 40, 620 + i * 140 + Math.sin(t * 3.1 + ph) * 60 - (i % 2) * 60, 0.75, Math.sin(t * 3 + ph) * 0.5); }
  confetti(ctx, t, 30, 8 + (night ? 1 : 0), 0.7);
}
function chase1(ctx, t, sc) {
  street(ctx, t, sc, false, 1);
  beatWord(ctx, t, sc.s, sc.e, ['追!', '追!', '追追追!', '发!'], 0, (k) => [380 + (k * 337) % 320, 420 + (k * 211) % 300], 230, C.goldHi, { cjk: true, weight: 900, every: 2, tilt: 0.12, glow: C.gold });
  subs(ctx, t, sc, ['追追追! 鸭鸭追追追!', '左拍拍 右拍拍', '恭喜! 恭喜!', '追追追! 红包追追追!', '嘎嘎 今年 一定', '发发发!'], { y: 1420, gold: [0, 3, 5] });
}
function grandpaS(ctx, t, sc) {
  const lt = t - sc.s; bg(ctx, t, '#1d1410', '#0c0908', { glow: C.gold, seed: 16, gy: 1000 });
  for (let i = 0; i < 4; i++) lantern(ctx, 120 + i * 280, 80, 0.8, t, i * 1.7);
  const gp = easeOut(prog(t, sc.s, sc.s + 0.8));
  grandpa(ctx, 700 + (1 - gp) * 500, 1500, 1.45, t);
  // clock counting minutes
  const mins = Math.min(3, lt / 9); ctx.save(); ctx.translate(240, 520); ctx.fillStyle = C.char; ctx.beginPath(); ctx.arc(0, 0, 130, 0, TAU); ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 10; ctx.stroke();
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12); ctx.fillStyle = C.goldHi; ctx.fillRect(-4, -118, 8, 20); ctx.restore(); }
  ctx.strokeStyle = C.white; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.save(); ctx.rotate(lt * 0.9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -100); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.rotate(lt * 0.075); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -62); ctx.stroke(); ctx.restore(); ctx.restore();
  T(ctx, '3 分钟…', 240, 720, 70, C.red, { cjk: true, weight: 900, a: 0.5 + 0.5 * Math.sin(t * 4) });
  // duck stretching its neck like an antenna: waiting at the door, grows taller on each beat
  const stretch = 1 + 0.35 * ease(prog(lt, 8, 15)) + 0.05 * pulse(t, 6);
  duck(ctx, 'pose_front', 260, 1560, 600, { sy: stretch, sx: 1 / Math.sqrt(stretch), rot: Math.sin(t * 2) * 0.05 });
  angpao(ctx, 600 + Math.sin(t * 2) * 10, 1090 - 40 * pulse(t, 8), 0.7, 0.15);
  subs(ctx, t, sc, ['阿公慢慢 摸口袋', '摸了三分钟 还在摸', '鸭鸭蹲在 门口等', '脖子伸长 像天线'], { y: 1400 });
}
function chase2(ctx, t, sc) {
  street(ctx, t, sc, true, 1.4);
  beatWord(ctx, t, sc.s, sc.e, ['追!', '追追追!', '恭喜!', '发!'], 0, (k) => [380 + (k * 401) % 320, 430 + (k * 173) % 280], 220, C.white, { cjk: true, weight: 900, every: 2, tilt: -0.12 });
  subs(ctx, t, sc, ['追追追! 鸭鸭追追追!', '左拍拍 右拍拍', '恭喜! 恭喜!', '追追追! 红包追追追!', '嘎嘎 今年 一定', '发发发!'], { y: 1420, gold: [0, 3, 5] });
}
function cousinS(ctx, t, sc) {
  bg(ctx, t, '#2a1214', '#0c0808', { glow: C.red, seed: 17, gy: 1100 });
  for (let i = 0; i < 5; i++) lantern(ctx, 100 + i * 220, 60 + (i % 2) * 40, 0.7, t, i);
  // house interior rooms scroll: doors
  for (let i = 0; i < 5; i++) { const x = mod(i * 420 - t * 500, 2100) - 300; ctx.fillStyle = '#3a181a'; ctx.beginPath(); ctx.roundRect(x, 640, 250, 650, 18); ctx.fill(); ctx.strokeStyle = C.gold; ctx.lineWidth = 6; ctx.stroke(); T(ctx, '福', x + 125, 900, 130, C.gold, { cjk: false, a: 0.0 }); }
  ctx.fillStyle = '#1b0f10'; ctx.fillRect(0, 1290, W, 630);
  ctx.fillStyle = hexA(C.gold, 0.8); for (let i = 0; i < 8; i++) ctx.fillRect(mod(i * 200 - t * 700, 1700) - 200, 1380, 110, 10);
  cousin(ctx, 760, 1500, 1.5, t); const w = waddle(t * 1.5, 0.15);
  duck(ctx, 'pose_side', 330, 1560 + w.bob, 640, { rot: w.rot, sq: w.sq, flip: true });
  // the thick angpao pile grows, then the duck cannot carry it
  const lt = t - sc.s, pile = prog(lt, 12, 20), n = Math.floor(pile * 8);
  for (let i = 0; i < n; i++) angpao(ctx, 200 + i * 90, 1250 - (i % 3) * 36 + Math.sin(t * 6 + i) * 6 - 60 * pile, 0.55, -0.4 + i * 0.12, 0.9);
  const cu = lt > 10 ? 1 : 0; if (cu) slam(ctx, t, sc.s + 10.2, undefined, '抱不动!', 560, 520, 150, C.goldHi, { cjk: true, weight: 900, tilt: 0.1, glow: C.gold });
  slam(ctx, t, sc.s + 1.0, sc.s + 4, '冲!!', 760, 560, 200, C.white, { cjk: true, weight: 900, tilt: -0.1 });
  subs(ctx, t, sc, ['表哥冲刺 像在跑步', '鸭鸭跟在 后面扑腾', '一口气拜完 全部亲戚', '红包太厚 鸭鸭抱不动'], { y: 1410 });
}
function danceS(ctx, t, sc) {
  bg(ctx, t, '#18121f', '#0c0a10', { glow: C.gold, seed: 18, gy: 1000 });
  // stage disco lights
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const a = Math.sin(t * 1.6 + i * 1.3) * 0.5, g = ctx.createLinearGradient(CX, 0, CX + a * 800, 1400); const col = [C.red, C.gold, C.goldHi, C.red, C.gold][i]; g.addColorStop(0, hexA(col, 0.38)); g.addColorStop(1, hexA(col, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(90 + i * 225 - 40, 0); ctx.lineTo(90 + i * 225 + 40, 0); ctx.lineTo(90 + i * 225 + a * 800 + 200, 1400); ctx.lineTo(90 + i * 225 + a * 800 - 200, 1400); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = '#0f0c14'; ctx.fillRect(0, 1380, W, 540); ctx.fillStyle = hexA(C.gold, 0.5); ctx.fillRect(0, 1380, W, 6);
  const ph = Math.floor((t - sc.s) / (BEAT * 2)), dir = ph % 2 ? -1 : 1, w = waddle(t, 0.22);
  duck(ctx, 'pose_front', CX + dir * 90 * Math.sin((t - sc.s) * TAU / (4 * BEAT)), 1620 + w.bob * 1.4, 860, { rot: w.rot * 1.4, sq: w.sq, blur: 60 });
  beatWord(ctx, t, sc.s, sc.e, ['左一步', '右一步', '摇摇屁股'], 0, (k) => [CX + (k % 2 ? 160 : -160), 560 + (k % 3) * 120], 190, C.goldHi, { cjk: true, weight: 900, every: 2, tilt: 0.1 });
  subs(ctx, t, sc, ['左一步 右一步 摇摇屁股', '拍拍翅 拍拍翅 恭喜发财', '跳起来 跳起来 大家一起来'], { y: 1430, gold: [2] });
  confetti(ctx, t, 20, 21, 0.8);
}
function buildS(ctx, t, sc) {
  const lt = t - sc.s; bg(ctx, t, '#06070f', '#1a0a0e', { glow: C.gold, seed: 19, gy: 700 });
  const k = Math.floor(lt / 0.93);
  for (let i = 0; i <= k + 1; i++) { if (i < k - 2) continue; const bt = sc.s + i * 0.93, R = rng(i + 40); burst(ctx, 160 + R() * 760, 340 + R() * 520, bt, t, [C.goldHi, C.red, C.white][i % 3], 26, 280, 8); }
  const r = prog(lt, 0, 9.6), w = waddle(t, 0.1);
  duck(ctx, 'pose_threequarter', CX, 1560 + w.bob, 760 + 120 * r, { rot: w.rot, sq: w.sq });
  const cnt = Math.max(0, Math.ceil(8 - lt * 0.9)); // build-up counter
  slam(ctx, t, sc.s + 0.2, sc.e - 0.3, '准备!', CX, 640, 230, C.white, { cjk: true, weight: 900, glow: C.red });
  if (lt > 4.5) slam(ctx, t, sc.s + 4.6, sc.e - 0.2, '发发发!', CX, 880, 220, C.goldHi, { cjk: true, weight: 900, glow: C.gold, tilt: 0.1 });
  subs(ctx, t, sc, ['嘎嘎 今年 一定', '发发发!'], { y: 1420, gold: [1] });
}
function finalS(ctx, t, sc) {
  const lt = t - sc.s; bg(ctx, t, '#2e0f12', '#0c0707', { glow: C.gold, seed: 20, gy: 900 });
  const rays = 14; ctx.save(); ctx.translate(CX, 900); ctx.rotate(t * 0.2); for (let i = 0; i < rays; i++) { ctx.rotate(TAU / rays); ctx.fillStyle = hexA(C.gold, 0.1 + 0.07 * kick(t)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1500); ctx.lineTo(90, -1500); ctx.fill(); } ctx.restore();
  for (let i = 0; i < 4; i++) lantern(ctx, 130 + i * 273, 70, 0.85, t, i);
  // family crowd cheering behind
  const sw = pulse(t, 6); auntie(ctx, 170, 1450, 0.78, t, {}); grandpa(ctx, 900, 1470, 1.0, t, { flip: true }); cousin(ctx, 910, 1400, 0.01, t);
  const w = waddle(t, 0.14); duck(ctx, 'pose_front', CX, 1560 + w.bob, 900 + 40 * sw, { rot: w.rot, sq: w.sq, blur: 70 });
  for (let i = 0; i < 6; i++) angpao(ctx, 140 + i * 160, mod(t * 260 + i * 400, 2300) - 200, 0.7, Math.sin(t * 3 + i) * 0.6);
  confetti(ctx, t, 70, 31, 1);
  beatWord(ctx, t, sc.s, sc.e - 3.0, ['追!', '追!', '追追追!', '恭喜!', '发!', '发发发!'], 0, (k) => [380 + (k * 331) % 320, 380 + (k * 197) % 340], 230, C.goldHi, { cjk: true, weight: 900, every: 2, tilt: 0.1, glow: C.gold });
  subs(ctx, t, { s: sc.s, e: sc.e - 2.2 }, ['追追追! 鸭鸭追追追!', '左拍拍 右拍拍', '恭喜! 恭喜!', '追追追! 红包追追追!', '嘎嘎 今年 一定', '发发发! 恭喜!'], { y: 1420, gold: [0, 3, 5] });
  const lu = prog(t, sc.e - 2.2, sc.e - 1.9);
  if (lu > 0) { ctx.save(); ctx.globalAlpha = lu; T(ctx, 'Duck Trader 带头冲', CX, 1420, 90, C.white, { cjk: true, weight: 900, maxw: 960 }); ctx.restore(); }
  if (t > sc.e - 1.2) slam(ctx, t, sc.e - 1.2, undefined, '下年 再追!', CX, 640, 190, C.goldHi, { cjk: true, weight: 900, glow: C.gold });
}
function endS(ctx, t, sc) {
  const lt = t - sc.s; bg(ctx, t, '#161412', '#0a0a0a', { glow: C.gold, seed: 22, gy: 800 });
  const u = spring(t, sc.s + 0.1, 8, 13);
  ctx.save(); ctx.translate(CX, 760); ctx.scale(0.4 + 0.6 * u, 0.4 + 0.6 * u); badge(ctx, 0, 0, 280, t); ctx.restore();
  const a = clamp((t - (sc.s + 0.4)) / 0.3); ctx.save(); ctx.globalAlpha = a;
  T(ctx, 'DUCKTRADER4444', CX, 1160, 142, C.gold, { glow: C.gold, maxw: 960 });
  ctx.restore();
  ctx.save(); ctx.globalAlpha = clamp((t - (sc.s + 0.8)) / 0.3); T(ctx, 'FOLLOW FOR THE NEXT SETUP', CX, 1250, 64, C.white, { ui: true, weight: 500, maxw: 960 }); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.65 * clamp((t - (sc.s + 1.2)) / 0.3); T(ctx, 'Music: AI-generated (ACE-Step) · Not financial advice', CX, 1330, 34, C.grey, { ui: true, weight: 400, stroke: 'rgba(0,0,0,0)', maxw: 980 }); ctx.restore();
}
