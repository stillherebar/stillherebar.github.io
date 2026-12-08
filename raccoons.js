/* Still Here: the raccoon barkeep (40 x 72 px, no clothes, drawn in code).
   The head is hand-drawn pixel art (left half, mirrored with shading); body and tail are drawn with shapes.
   window.Raccoons.build(variant, { blink, arms }) returns a canvas. */
(function () {
  'use strict';
  const OUT = '#0e0818';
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

  window.Raccoons = {
    build,
    list: [
      { id: 'plain', name: 'Просто енот', about: 'Без одежды и аксессуаров: маска-«капли» вокруг глаз, белые брови, белая мордочка, пушистые щёки, полосатый хвост.' },
      { id: 'party', name: 'Енот с колпаком', about: 'Тот же енот, но с маленьким праздничным колпаком набок: вечеринка кончилась, а колпак остался. Связь с идеей «все ушли».' }
    ]
  };
})();
