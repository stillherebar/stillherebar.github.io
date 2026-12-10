/* Still Here: the raccoon barkeep (40 x 72 px, no clothes, drawn in code).
   The head is hand-drawn pixel art (left half, mirrored with shading); body and tail are drawn with shapes.
   window.Raccoons.build(variant, { blink, arms }) returns a canvas.
   window.Raccoons.head(expression) returns the 26 x 24 px face for chat: plain, happy, talk, wink, think. */
(function () {
  'use strict';
  const OUT = '#0b0717';
  function Grid(w, h) { this.w = w; this.h = h; this.p = new Array(w * h).fill(null); }
  Grid.prototype.set = function (x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; };
  Grid.prototype.get = function (x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.p[y * this.w + x] : null; };
  Grid.prototype.rect = function (x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); };
  Grid.prototype.ell = function (cx, cy, rx, ry, c, test) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1 && (!test || test(x, y))) this.set(x, y, c);
    }
  };
  Grid.prototype.outline = function (c) {
    const o = this.p.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.p[y * this.w + x]) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) o[y * this.w + x] = c;
    }
    this.p = o;
  };
  Grid.prototype.canvas = function () {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const g = c.getContext('2d');
    for (let i = 0; i < this.p.length; i++) if (this.p[i]) { g.fillStyle = this.p[i]; g.fillRect(i % this.w, Math.floor(i / this.w), 1, 1); }
    return c;
  };

  // Left half of the head, 15 px wide; the right half is the mirror image, a bit darker (light comes from the left).
  // W white  h light grey  G grey  g dark grey  k very dark  K black mask  E eye  S eye shine  N nose  n nose shine  M mouth  w shaded white
  const HEAD = [
    '..WW...........',
    '.WhhW..........',
    '.WkkhW.........',
    '.WkkkhW..hhhhhh',
    '.WkkkgGhhGGGGGg',
    '..WkgGGGGGGGGGg',
    '..hGGGGGGGGGGGg',
    '.hGGGGWWWWWGGGg',
    '.GGGGWWhhhWWGgk',
    'hGGGWKKKKKWWGkk',
    'GGGKKKKKKKKKKKk',
    'GGKKKKKSEKKKKKk',
    'GKKKKKKEEKKKGgk',
    'WKKKKKKKKKKWGgk',
    'WWKKKKKKKWWWWgk',
    '.WWKKKKWWWWWWWg',
    '.WWWKKWWWWWWWWg',
    '..WWWWWWWWWWWWw',
    '...hWWWWWWWWWNN',
    '....hWWWWWWWNNN',
    '.....hWWWWWWWnN',
    '......hwWWWWWWM',
    '.......hwwWWWMW',
    '.........hwwww.'
  ];
  const LEFT = { W: '#f3f1f6', h: '#b9b7c2', G: '#8f8d98', g: '#6c6a75', k: '#3a3843', K: '#1a1920', E: '#050505', S: '#ffffff', N: '#111015', n: '#5d5b67', M: '#3a3540', w: '#d9d6de' };
  const RIGHT = Object.assign({}, LEFT, { W: '#e2dfe8', h: '#a3a1ac', G: '#7b7984', g: '#5e5c67', w: '#c9c6cf' });

  const FUR = '#8f8d98', FUR_S = '#787682', FUR_D = '#62606b', FUR_L = '#aeacb7', CHEST = '#c7c5ce', PAW = '#26242c';

  function build(variant, o) {
    o = o || {};
    const g = new Grid(40, 72);
    const R = (x, y, w, h, c) => g.rect(x, y, w, h, c), P = (x, y, c) => g.set(x, y, c), E = (...a) => g.ell(...a);
    const hx = 5, hy = 10, cx = 19.5;

    // ---- bushy striped tail (behind the body, curling up on the right) ----
    const tail = [[30, 64], [32, 59], [33.5, 54], [34, 49], [33.5, 44], [32.5, 40]];
    tail.forEach(([x, y], i) => E(x, y, 4.6, 3.6, i % 2 ? '#24222b' : (i === tail.length - 1 ? '#24222b' : FUR_L)));
    tail.forEach(([x, y], i) => { if (i % 2 === 0 && i < tail.length - 1) E(x + 1.5, y + 1, 2.4, 1.6, FUR); });

    // ---- body: upright raccoon, round belly, light chest ----
    E(cx, 50, 12, 19, FUR, (x) => x < 25);
    E(cx, 50, 12, 19, FUR_S, (x) => x >= 25);
    E(cx, 34, 10, 5, FUR);                      // shoulders
    E(cx, 41, 6.5, 8, CHEST); E(cx, 55, 7.5, 11, '#b8b6c0');   // chest + belly
    E(cx + 3, 56, 4, 9, '#a9a7b2', (x) => x > cx + 1);
    // grizzled fur strokes
    for (let y = 33; y < 70; y += 3) for (let x = 9 + (y % 2) * 2; x < 31; x += 5) {
      const c = g.get(x, y);
      if (c === FUR || c === FUR_S) { P(x, y, FUR_D); P(x, y + 1, c === FUR ? FUR_L : FUR); }
    }
    // little legs at the bottom (hidden behind the counter in the bar)
    E(14, 69, 4, 3, FUR_D); E(25, 69, 4, 3, FUR_D);

    if (o.arms) { // arms down with black hands (the bar draws its own animated arms)
      for (const s of [-1, 1]) {
        const ax = s < 0 ? 8 : 29;
        R(ax, 36, 3, 14, s < 0 ? FUR : FUR_S); E(ax + 1, 51, 2.2, 2.6, PAW);
        P(ax, 53, PAW); P(ax + 2, 53, PAW);
      }
    }

    // ---- head (hand-drawn) ----
    for (let y = 0; y < HEAD.length; y++) for (let x = 0; x < 15; x++) {
      const ch = HEAD[y][x];
      if (ch === '.') continue;
      let cl = LEFT[ch], cr = RIGHT[ch];
      if (o.blink && (ch === 'E' || ch === 'S')) { cl = cr = '#2a2832'; }
      P(hx + x, hy + y, cl);
      P(hx + 29 - x, hy + y, ch === 'S' ? '#050505' : ch === 'E' && HEAD[y][x - 1] === 'S' ? (o.blink ? cr : '#ffffff') : cr);
    }
    if (o.blink) { R(hx + 7, hy + 12, 2, 1, '#1a1920'); R(hx + 21, hy + 12, 2, 1, '#1a1920'); }
    // whiskers
    for (const s of [-1, 1]) {
      const bx = s < 0 ? hx + 6 : hx + 23;
      P(bx + s * 1, hy + 19, '#ffffff'); P(bx + s * 2, hy + 19, '#d0cdd6'); P(bx + s * 3, hy + 18, '#d0cdd6');
      P(bx + s * 1, hy + 21, '#ffffff'); P(bx + s * 2, hy + 21, '#d0cdd6'); P(bx + s * 3, hy + 22, '#d0cdd6');
    }

    // ---- optional small party hat (the party is over, the hat stayed) ----
    if (variant === 'party') {
      const bxh = 23, byh = hy + 4;
      for (let i = 0; i < 10; i++) {
        const w = 1 + Math.round(i * 0.8), y = byh - 10 + i, x0 = Math.round(bxh - w / 2 + (9 - i) * 0.35);
        R(x0, y, w, 1, Math.floor(i / 2) % 2 ? '#ffd32a' : '#ff6fb5');
        P(x0 + w - 1, y, Math.floor(i / 2) % 2 ? '#d9ad12' : '#d9549a');
      }
      R(bxh + 2, byh - 12, 3, 2, '#ffffff'); P(bxh + 3, byh - 13, '#ffffff');
    }
    g.outline(OUT);
    return g.canvas();
  }

  // ===================== the big barkeep: 92 x 92 px (46 x 46 units), drawn in parts so he can move =====================
  // Left half of the head, 20 px wide, mirrored like the small one. Eyes are drawn separately because they look around.
  const HEAD2 = [
    '...WWW..............',
    '..WhhhW.............',
    '..WhkkhW............',
    '.WhkppkhW...........',
    '.WhkpppkhW...hhhhhhh',
    '.WhkppppkhhhhGGGGGGg',
    '.WhkkpppkGGGGGGGGGGg',
    '..WhkkkgGGGGGGGGGGGg',
    '..hGggGGGGGGGGGGGGGg',
    '.hGGGGGGWWWWWWWGGGGg',
    '.hGGGGWWWWWWWWWWGGgk',
    'hGGGGWWWhhhhhhWWWGgk',
    'hGGGWWhKKKKKKKKWWGkk',
    'GGGGhKKKKKKKKKKKhkkk',
    'GGGKKKKKKKKKKKKKKKkk',
    'GGKKKKKKKKKKKKKKKKgk',
    'GKKKKKKKKKKKKKKKKGgk',
    'GKKKKKKKKKKKKKKKGGgk',
    'WKKKKKKKKKKKKKKWWGgk',
    'WWKKKKKKKKKKKKWWWWgk',
    'WWKKKKKKKKKKWWWWWWWg',
    '.WWKKKKKKKWWWWWWWWWg',
    '.WWWKKKKWWWWWWWWWWWh',
    '..WWWWWWWWWWWWWWWWWw',
    '..hWWWWWWWWWWWWWWNNN',
    '...hWWWWWWWWWWWWNNNN',
    '....hWWWWWWWWWWWNNNN',
    '.....hwWWWWWWWWWWNNN',
    '......hwWWWWWWWWWWWM',
    '.......hwwWWWWWMWWWM',
    '.........hwwwWWWMMMM',
    '...........hwwwwwwww'
  ];
  const BW = 92, BH = 92, HX = 12, HY = 4;
  const cache = new Map();
  const memo = (key, fn) => { let c = cache.get(key); if (!c) { c = fn(); cache.set(key, c); } return c; };

  // body with tail. tail: 0..3 sway, breath: 0/1
  function body(tail, breath) {
    return memo('b' + tail + breath, () => {
      const g = new Grid(BW, BH), P = (x, y, c) => g.set(x, y, c), E = (...a) => g.ell(...a), cx = 31.5, dy = breath;
      // striped tail: a chain of fur balls that swings more towards the tip
      const sway = [-1.6, 0, 1.6, 0][tail], N = 64, ring = ['#cfccd8', '#1d1a28'];
      const at = (t) => [47 + 34 * Math.sin(t * 2.0) - t * t * 12 + sway * t * t * 2.4, 90 - 64 * t, 4.5 + 5.2 * Math.sin(Math.min(1, t * 1.25) * 2.2)];   // a thick brush that stands up beside his shoulder
      for (let i = 0; i <= N; i++) { const t = i / N, [x, y, r] = at(t), dark = !(Math.floor(t * 8.99) & 1); E(x, y, r, 3.4, dark ? ring[1] : FUR); }
      for (let i = 0; i <= N; i++) { const t = i / N, [x, y, r] = at(t), dark = !(Math.floor(t * 8.99) & 1); E(x - 1.5, y, r - 3, 1.6, dark ? '#3a3650' : ring[0]); if (i % 3 === 0) { const c = dark ? ring[1] : FUR; P(x - r - 1, y, c); P(x + r + 1, y - 1, dark ? ring[1] : FUR_S); P(x + r - 1, y + 1, dark ? '#0f0d18' : FUR_D); } }
      // body: one pear shape, round belly, light chest with a fluffy ruff
      const pear = (y) => 11.5 + 8 * Math.sqrt(Math.max(0, Math.min(1, (y - 37) / 34)));
      for (let y = 37 + dy; y < 92; y++) { const w = Math.round(pear(y) - Math.max(0, 43 - y) * 0.7); for (let x = -w; x < w; x++) P(Math.round(cx + x + 0.5), y, x > w * 0.45 ? FUR_S : FUR); }
      E(cx, 50 + dy, 8.5, 13, CHEST); E(cx - 0.5, 74, 12.5, 17, '#b8b6c0'); E(cx + 2, 75, 9.5, 15, '#a9a7b2', (x) => x > cx + 4);
      for (let k = 0; k < 7; k++) for (let m = 0; m < 4 - Math.abs(k - 3) * 0.6; m++) P(22 + k * 3, 38 + dy + m, m > 2 ? '#d9d6de' : '#f3f1f6');
      for (let y = 43, n = 0; y < 90; y += 4, n++) for (let x = 13 + (n % 2) * 4; x < 51; x += 8) { const c = g.get(x, y); if (c === FUR || c === FUR_S) { P(x, y, FUR_D); P(x + 1, y + 1, FUR_D); P(x, y - 1, c === FUR ? FUR_L : FUR); } }
      for (let y = 38; y < 90; y++) for (let x = 8; x < 24; x++) if (g.get(x, y) && !g.get(x - 1, y)) { P(x, y, '#d8c6b4'); break; }   // warm lamp light on the left side
      g.outline(OUT); return g.canvas();
    });
  }
  // head. look: -1 left, 0 ahead, 1 right; mood: 'open' 'blink' 'happy' 'talk' 'wow'; ear: 0, 1 = twitch
  function bigHead(look, mood, ear) {
    return memo('h' + look + mood + ear, () => {
      const g = new Grid(BW, 44), P = (x, y, c) => g.set(x, y, c), R = (x, y, w, h, c) => g.rect(x, y, w, h, c), E = (...a) => g.ell(...a);
      const pal = [Object.assign({}, LEFT, { p: '#c08a94' }), Object.assign({}, RIGHT, { p: '#a87480' })];
      for (let y = 0; y < HEAD2.length; y++) for (let x = 0; x < 20; x++) {
        const ch = HEAD2[y][x]; if (ch === '.') continue;
        const mouth = ch === 'M' && mood === 'talk';
        const drop = ear && y < 6 && x < 10;                                             // the right ear folds for a moment
        P(HX + x, HY + y, mouth ? '#5a1424' : pal[0][ch]); P(HX + 39 - x + (drop ? 1 : 0), HY + y + (drop ? 2 : 0), mouth ? '#5a1424' : pal[1][ch]);
      }
      if (mood === 'happy' || mood === 'wink') { for (const [x, y] of [[14, 28], [15, 29], [16, 30], [23, 30], [24, 29], [25, 28]]) P(HX + x, HY + y, '#3a3540'); R(HX + 18, HY + 30, 4, 1, '#5a1424'); R(HX + 19, HY + 31, 2, 1, '#e07a8a'); }
      if (mood === 'think') { R(HX + 16, HY + 30, 8, 1, '#d9d6de'); R(HX + 20, HY + 29, 5, 1, '#3a3540'); }
      if (mood === 'talk') { R(HX + 18, HY + 29, 4, 3, '#5a1424'); R(HX + 18, HY + 31, 4, 1, '#e07a8a'); }
      const X = look * 1;
      for (const ex of [HX + 10, HX + 28.5]) {
        const a = Math.round(ex) + X, b = HY + 16;
        const shut = mood === 'wink' && ex > HX + 20;
        if (shut) { for (const [x, y] of [[-2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 0]]) R(a + x, b + y, 1, 2, '#f3f1f6'); }
        else if (mood === 'think') { E(a + 0.5, b, 3.6, 3.4, '#4a4658'); E(a + 0.5, b, 2.8, 2.8, '#07060a'); R(a + 1, b - 3, 2, 2, '#ffffff'); if (ex < HX + 20) R(a - 3, b - 5, 8, 2, '#1a1920'); }       // eyes up, one brow down
        else if (mood === 'blink') { R(a - 2, b, 6, 1, '#6a6678'); R(a - 1, b + 1, 4, 1, '#3a3745'); }
        else if (mood === 'happy') { for (const [x, y] of [[-2, 1], [-1, 0], [0, -1], [1, -1], [2, 0], [3, 1]]) R(a + x, b + y, 1, 2, '#f3f1f6'); }
        else { E(a + 0.5, b, 3.6, mood === 'wow' ? 4.2 : 3.4, '#4a4658'); E(a + 0.5, b, 2.8, mood === 'wow' ? 3.6 : 2.8, '#07060a'); R(a - 1 + X, b - 2, 2, 2, '#ffffff'); P(a + 2 + X, b + 1, '#9c98ac'); }
      }
      R(HX + 17, HY + 24, 2, 1, '#6a6876'); // nose shine
      for (const s of [-1, 1]) { const bx = s < 0 ? HX + 8 : HX + 31; for (const [dx, dy, c] of [[0, 26, '#ffffff'], [1, 26, '#ffffff'], [2, 25, '#d0cdd6'], [3, 25, '#d0cdd6'], [4, 24, '#a8a5b2'], [0, 28, '#ffffff'], [1, 29, '#d0cdd6'], [2, 29, '#d0cdd6'], [3, 30, '#a8a5b2']]) P(bx + s * dx, HY + dy, c); }
      const w = [];                                                                         // warm light on the left and top edge
      for (let y = 0; y < 40; y++) for (let x = 0; x < BW; x++) if (g.get(x, y) && x < 30 && (!g.get(x, y - 1) || !g.get(x - 1, y))) w.push([x, y]);
      for (const [x, y] of w) P(x, y, '#fff0d8');
      g.outline(OUT); return g.canvas();
    });
  }

  // ---- the small head for chat avatars: 26 x 24 px (24 x 22 + outline), the same grey raccoon ----
  const HEAD1 = ['.WW.........', 'WhhW........', 'WhpkW...hhhh', 'WkppkhhhGGGg', 'WkpkGGGGGGGg', '.hGGGGGGGGGg', '.GGGWWWWWGGg', 'hGGWWhhhWWGk', 'hGWKKKKKKWGk', 'GGKKKKKKKKkk', 'GKKKKKKKKKkk', 'GKKKKKKKKKGk', 'WKKKKKKKKWGk', 'WWKKKKKKWWWg', '.WWKKKWWWWWg', '.WWWWWWWWWWw', '..WWWWWWWWNN', '..hWWWWWWWNN', '...hWWWWWWWN', '....hwWWWWWM', '.....hwwWWMW', '.......hwwww'];
  // expression: 'plain' | 'happy' | 'talk' | 'wink' | 'think' (also 'blink'). Returns a ready canvas; draw it at whole multiples
  function head(expression) {
    const m = expression || 'plain';
    return memo('a' + m, () => {
      const g = new Grid(26, 24), P = (x, y, c) => g.set(x + 1, y + 1, c), R = (x, y, w, h, c) => g.rect(x + 1, y + 1, w, h, c);
      const pl = Object.assign({}, LEFT, { p: '#c08a94' }), pr = Object.assign({}, RIGHT, { p: '#a87480' });
      for (let y = 0; y < 22; y++) for (let x = 0; x < 12; x++) { const ch = HEAD1[y][x]; if (ch !== '.') { P(x, y, pl[ch]); P(23 - x, y, pr[ch]); } }
      for (const [ex, right] of [[5, 0], [16, 1]]) {
        if (m === 'happy') { P(ex - 1, 11, '#f3f1f6'); P(ex, 10, '#f3f1f6'); P(ex + 1, 9, '#f3f1f6'); P(ex + 2, 10, '#f3f1f6'); P(ex + 3, 11, '#f3f1f6'); }
        else if (m === 'blink' || (m === 'wink' && right)) { P(ex - 1, 10, '#f3f1f6'); R(ex, 11, 3, 1, '#f3f1f6'); P(ex + 3, 10, '#f3f1f6'); }
        else { R(ex - 1, 10, 5, 2, '#4a4658'); R(ex, 9, 3, 4, '#4a4658'); R(ex, 9, 3, 4, '#07060a'); R(ex - 1, 10, 1, 2, '#07060a'); R(ex + 3, 10, 1, 2, '#4a4658'); if (m === 'think') R(ex + 1, 9, 2, 1, '#ffffff'); else R(ex, 9, 1, 2, '#ffffff'); P(ex + 2, 12, '#9c98ac'); }
        if (m === 'think' && right) R(ex - 2, 5, 6, 1, '#ffffff');
      }
      P(11, 16, '#5d5b67');
      if (m === 'talk') { R(10, 19, 4, 2, '#5a1424'); R(11, 20, 2, 1, '#e07a8a'); }
      else if (m === 'happy' || m === 'wink') { P(8, 18, '#3a3540'); P(9, 19, '#3a3540'); R(10, 20, 4, 1, '#5a1424'); P(14, 19, '#3a3540'); P(15, 18, '#3a3540'); }
      else if (m === 'think') { R(9, 19, 6, 2, '#d9d6de'); R(11, 20, 4, 1, '#3a3540'); }
      for (const [x, y] of [[4, 17], [3, 16], [4, 19], [19, 17], [20, 16], [19, 19]]) P(x, y, '#ffffff');
      g.outline(OUT); return g.canvas();
    });
  }

  // ===================== the barkeep at the bar: one whole figure (tail, body, shoulders, arms, paws) with one outline =====================
  // Size of a guest, 2 px per unit. The sheet is 80 x 84 px, he stands at x = 40. l, r: paws in px. up: an arm is raised.
  const FW = 80, FH = 84, FX = 40;
  const figs = new Map();
  function figure(tail, breath, l, r, mood, look) {
    const key = [tail, breath, l, r, mood, look].join();
    let c = figs.get(key);
    if (c) { figs.delete(key); figs.set(key, c); return c; }
    const g = new Grid(FW, FH), P = (x, y, col) => g.set(x, y, col), E = (...a) => g.ell(...a), dy = breath;
    // ringed tail beside his hip and shoulder
    const sway = [-1.2, 0, 1.2, 0][tail], N = 48;
    const at = (t) => [FX + 11 + 21 * Math.sin(t * 2) - t * t * 8 + sway * t * t * 2, 82 - 43 * t, 3.2 + 3 * Math.sin(Math.min(1, t * 1.25) * 2.2)];
    for (let i = 0; i <= N; i++) { const t = i / N, [x, y, q] = at(t), dark = !(Math.floor(t * 6.99) & 1); E(x, y, q, 2.4, dark ? '#24222b' : FUR); }
    for (let i = 0; i <= N; i++) { const t = i / N, [x, y, q] = at(t), dark = !(Math.floor(t * 6.99) & 1); E(x - 1, y, q - 2.2, 1, dark ? '#3a3745' : '#cfccd8'); }
    // body: shoulders flow into the belly
    for (let y = 37 + dy; y < FH; y++) {
      const t = (y - 37 - dy) / 46, w = Math.round(6 + 6 * Math.sqrt(Math.min(1, t * 3.2)) + 3 * t);
      for (let x = -w; x < w; x++) P(FX + x, y, x > w * 0.5 ? FUR_S : FUR);
    }
    E(FX - 0.5, 50 + dy, 5.5, 10, CHEST); E(FX - 0.5, 69, 7.5, 13, '#b8b6c0');
    for (let k = 0; k < 5; k++) for (let m = 0; m < 3 - Math.abs(k - 2) * 0.7; m++) P(FX - 5 + k * 2, 39 + dy + m, m ? '#d9d6de' : '#f3f1f6');
    // arms: the same fur grows out of the shoulder, the curve bends at the elbow; no line where it joins the body
    const arm = (s, h) => {
      const x0 = FX + s * 8, y0 = 43 + dy, x1 = h[0], y1 = h[1], far = Math.hypot(x1 - x0, y1 - y0), bend = Math.max(0, 22 - far) * 0.45 + 2;
      const mx = (x0 + x1) / 2 + s * bend, my = (y0 + y1) / 2 + (y1 < y0 ? 3 : 1), col = s < 0 ? FUR : FUR_S, lit = s < 0 ? FUR_L : FUR, n = Math.max(12, Math.round(far * 1.4));
      const pt = (t) => [(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * mx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * my + t * t * y1];
      for (let i = Math.round(n * 0.3); i <= n; i++) { const [x, y] = pt(i / n); E(x + 0.5, y + 1, 3.1, 3.1, FUR_D); }      // a soft shade under the forearm, not an outline
      for (let i = 0; i <= n; i++) { const [x, y] = pt(i / n); E(x, y, 3.5 - i / n, 3.5 - i / n, col); }
      for (let i = 2; i <= n - 2; i += 1) { const [x, y] = pt(i / n); P(Math.round(x - 1), Math.round(y - 1), i % 3 ? lit : col); }
      E(x1, y1, 3, 2.6, '#2e2b36'); P(Math.round(x1) - 2, Math.round(y1) - 1, '#5a5666'); P(Math.round(x1), Math.round(y1) - 2, '#5a5666'); P(Math.round(x1) + 2, Math.round(y1) - 1, '#5a5666');
    };
    arm(-1, l); arm(1, r);
    for (let y = 44, n = 0; y < FH; y += 5, n++) for (let x = FX - 12 + (n % 2) * 3; x < FX + 13; x += 6) { const q = g.get(x, y); if (q === FUR || q === FUR_S) P(x, y, FUR_D); }
    for (let y = 38; y < FH; y++) for (let x = 0; x < FX - 4; x++) if (g.get(x, y)) { if (g.get(x, y) === FUR) P(x, y, '#d8c6b4'); break; }     // warm lamp light on his left side
    g.outline(OUT);
    c = g.canvas();
    c.getContext('2d').drawImage(head(mood), FX - 13 + look, 16 + dy);
    figs.set(key, c);
    if (figs.size > 90) figs.delete(figs.keys().next().value);
    return c;
  }

  window.Raccoons = {
    build, body, bigHead, head, figure, BW, BH, FW, FH, FX,
    list: [
      { id: 'plain', name: 'Просто енот', about: 'Без одежды и аксессуаров: маска-«капли» вокруг глаз, белые брови, белая мордочка, пушистые щёки, полосатый хвост.' },
      { id: 'party', name: 'Енот с колпаком', about: 'Тот же енот, но с маленьким праздничным колпаком набок: вечеринка кончилась, а колпак остался. Связь с идеей «все ушли».' }
    ]
  };
})();
