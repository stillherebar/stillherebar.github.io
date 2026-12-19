/* Still Here: the room. Every static thing is drawn ONCE here (units, 0.5 = one fine pixel), lit once, and then only blitted.
   Load order: raccoons.js, scene.js, bar.js. window.Scene.build() returns ready canvases; bar.js keeps the engine. */
(function () {
  'use strict';
  const W = 800, H = 450, K = 2, WALL = 96, F = 0.5;
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hx = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const p = hx(a), q = hx(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const pen = (g) => (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const rf = (v) => Math.round(v * 2) / 2;                       // round to one fine pixel
  // filled ellipse made of pixel rows
  function ell(R, cx, cy, rx, ry, c) {
    cx = rf(cx); cy = rf(cy); ry = Math.max(F, rf(ry));
    for (let y = -ry; y < ry; y += F) { const w = rf(rx * Math.sqrt(Math.max(0, 1 - ((y + F / 2) / ry) ** 2))); if (w) R(cx - w, cy + y, w * 2, F, c); }
  }

  // one palette for the whole room: warm wood, purple shadows, four neon colours
  const P = {
    w0: '#1f1030', w1: '#341b34', w2: '#4a2820', w3: '#633628', w4: '#7a4526', w5: '#b8703a', w6: '#eaa25c', w7: '#f9d08f',
    red0: '#4a1638', red1: '#6f2246', red2: '#a03650', red3: '#d14f60', red4: '#f08a88',
    br0: '#7a4c1a', br1: '#c9821e', br2: '#ffd23f', br3: '#fff0a3',
    ink: '#0b0717', night: '#0d1030', steel: '#8f8bb4', steelL: '#dcd8f2', steelD: '#4b4670',
    pink: '#ff6fb5', pinkL: '#ffb3da', pinkD: '#b03a83', cyan: '#5be1ff', cyanD: '#2a86c8', gold: '#ffd23f', mint: '#6df09a', violet: '#a57bff', paper: '#f3e3c3', paperD: '#d8bf93',
    beer: '#ffc23a', beerL: '#fff0a3', beerD: '#c9821e', glass: '#249a63', glassD: '#1b7550', dark: 'rgba(18,8,40,0.5)'
  };

  // ---------- 5-row pixel font (all signs, posters, labels) ----------
  const FONT = {
    A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110', E: '111 100 110 100 111', F: '111 100 110 100 100', G: '011 100 101 101 011',
    H: '101 101 111 101 101', I: '1 1 1 1 1', J: '001 001 001 101 010', K: '101 101 110 101 101', L: '100 100 100 100 111', M: '10001 11011 10101 10001 10001', N: '1001 1101 1011 1001 1001',
    O: '010 101 101 101 010', P: '110 101 110 100 100', Q: '010 101 101 110 011', R: '110 101 110 101 101', S: '011 100 010 001 110', T: '111 010 010 010 010', U: '101 101 101 101 111',
    V: '101 101 101 101 010', W: '10001 10001 10101 11011 10001', X: '101 101 010 101 101', Y: '101 101 010 010 010', Z: '111 001 010 100 111', ' ': '00 00 00 00 00',
    0: '111 101 101 101 111', 1: '01 11 01 01 01', 2: '110 001 010 100 111', 3: '110 001 010 001 110', 4: '101 101 111 001 001', 5: '111 100 110 001 110', 6: '011 100 111 101 111', 7: '111 001 010 010 010', 8: '111 101 111 101 111', 9: '111 101 111 001 110',
    ':': '0 1 0 1 0', '.': '0 0 0 0 1', '!': '1 1 1 0 1', '?': '110 001 010 000 010', '-': '00 00 11 00 00', '%': '101 001 010 100 101', '+': '000 010 111 010 000', '/': '001 001 010 100 100'
  };
  for (const k in FONT) FONT[k] = FONT[k].split(' ');
  const textW = (t, s) => { let w = 0; for (const ch of t) w += (FONT[ch] || FONT[' '])[0].length + 1; return (w - 1) * s; };
  const GL = new Map();
  function glyph(ch, s) { // rows of 0/1 at the 0.5 unit grid
    const key = ch + s; let a = GL.get(key); if (a) return a;
    a = (FONT[ch] || FONT[' ']).map((r) => [...r].map(Number));
    for (let k = s * 2; k > 1; k /= 2) {
      const h = a.length, w = a[0].length, at = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? a[y][x] : 0), o = [];
      for (let y = 0; y < h; y++) { const r0 = [], r1 = []; for (let x = 0; x < w; x++) { const p = a[y][x], A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1); r0.push(C === A && C !== D && A !== B ? A : p, A === B && A !== C && B !== D ? B : p); r1.push(D === C && D !== B && C !== A ? C : p, B === D && B !== A && D !== C ? D : p); } o.push(r0, r1); }
      a = o;
    }
    GL.set(key, a); return a;
  }
  function text(g, t, x, y, s, c) {
    g.fillStyle = c;
    for (const ch of t) { const a = glyph(ch, s); for (let r = 0; r < a.length; r++) for (let i = 0; i < a[r].length; i++) if (a[r][i]) g.fillRect(x + i * F, y + r * F, F, F); x += ((FONT[ch] || FONT[' '])[0].length + 1) * s; }
  }
  const textC = (g, t, cx, y, s, c) => text(g, t, rf(cx - textW(t, s) / 2), y, s, c);

  // ---------- map of the room (bar.js reads these for paths and spots) ----------
  const DANCE = { x: 560, y: 252, cols: 10, rows: 10, tw: 22, th: 16, w: 220, h: 160 };
  const POOL = { x: 110, y: 232, w: 84, h: 34 };
  const PARTY = { x: 362, y: 284, w: 96, h: 20 };          // the abandoned party table, centre of the room
  const FOOS = { x: 244, y: 214, w: 46, h: 20 };
  const TABLES = [{ x: 346, y: 216, k: 0 }, { x: 474, y: 216, k: 1 }, { x: 262, y: 322, k: 2 }, { x: 606, y: 208, k: 1 }, { x: 764, y: 200, k: 0 }];
  const BARRELS = [{ x: 324, y: 384 }, { x: 496, y: 384 }, { x: 686, y: 206 }, { x: 46, y: 196 }, { x: 252, y: 412 }];
  const PLANTS = [{ x: 636, y: 166, k: 0 }, { x: 788, y: 238, k: 1 }, { x: 18, y: 440, k: 0 }, { x: 14, y: 142, k: 1 }, { x: 538, y: 440, k: 1 }];
  const SPEAKERS = [{ x: 546, y: 264 }, { x: 791, y: 268 }];
  const CHAIRS = { x: 410, y: 420 };                       // chairs already put up on a table: closing time
  const BOOTHS = [{ x: 22, y: 352, w: 62 }, { x: 136, y: 352, w: 62 }];
  const ARMCHAIRS = [{ x: 66, y: 424 }, { x: 156, y: 424 }];
  const LOW = { x: 111, y: 428 }, LAMPS = [{ x: 18, y: 388 }, { x: 203, y: 438 }];
  const RAILS = [{ x0: 6, x1: 92, y: 310 }, { x0: 128, x1: 214, y: 310 }];
  const RAILV = [{ x: 214, y0: 310, y1: 366 }, { x: 214, y0: 402, y1: 446 }];
  const ARCADES = [550, 576], JUKE = 242, WIN = [68, 612];
  const BLOCKS = [
    [0, 0, W, 99], [0, 0, 6, H], [W - 6, 0, W, H], [0, H - 4, W, H],
    [278, 0, 541, 145],                                    // counter + stools
    [116, 0, 236, 114],                                    // sofa
    [JUKE - 2, 0, JUKE + 28, 104], [548, 0, 600, 106],      // jukebox, two arcade machines
    [644, 0, W, 153],                                      // stage
    [POOL.x - 4, POOL.y - 2, POOL.x + POOL.w + 4, POOL.y + POOL.h + 9],
    [PARTY.x - 4, PARTY.y, PARTY.x + PARTY.w + 4, PARTY.y + PARTY.h + 2],
    [FOOS.x - 2, FOOS.y, FOOS.x + FOOS.w + 2, FOOS.y + FOOS.h + 6],
    [CHAIRS.x - 18, CHAIRS.y - 8, CHAIRS.x + 18, CHAIRS.y + 2],
    [LOW.x - 20, LOW.y - 12, LOW.x + 20, LOW.y + 3], ...LAMPS.map((l) => [l.x - 4, l.y - 3, l.x + 4, l.y + 1])
  ].concat(
    TABLES.map((t) => [t.x - 13, t.y - 7, t.x + 13, t.y + 3]), BARRELS.map((t) => [t.x - 8, t.y - 7, t.x + 8, t.y + 2]),
    PLANTS.map((p) => [p.x - 8, p.y - 5, p.x + 8, p.y + 2]), SPEAKERS.map((p) => [p.x - 7, p.y - 9, p.x + 7, p.y + 1]),
    BOOTHS.map((b) => [b.x - 1, b.y - 18, b.x + b.w + 1, b.y + 17]), ARMCHAIRS.map((c) => [c.x - 13, c.y - 14, c.x + 13, c.y]),
    RAILS.map((r) => [r.x0, r.y - 1, r.x1, r.y]), RAILV.map((r) => [r.x - 1, r.y0, r.x + 1, r.y1]));

  // Spots. pose = what the person does there, up = seen from the back, face = looks left (-1) or right (1).
  // Seats: hip = seat height (sprite row 41 sits on it), y = drawing order while seated, ax/ay = free point next to it (the path goes there first).
  const seat = (x, hip, y, ax, ay, pose) => ({ x, y, hip, ax, ay, pose, taken: null });
  const stand = (x, y, pose, up, face) => ({ x, y, pose, up: !!up, face: face || 0, taken: null });
  const SPOTS = {
    stools: Array.from({ length: 11 }, (_, i) => seat(310 + i * 20, 130, 143, 310 + i * 20, 149, 'sitBack')),
    sofa: [0, 1, 2, 3].map((i) => seat(139 + i * 25, 99, 112, 139 + i * 25, 119, 'sitFront')),
    booths: [].concat(...BOOTHS.map((b) => [13, 31, 49].map((dx) => seat(b.x + dx, b.y - 2, b.y + 2, b.x < 100 ? 92 : 128, b.y + 4, 'sitFront')))),
    chairs: ARMCHAIRS.map((c) => seat(c.x, c.y - 10, c.y + 1, c.x, c.y + 8, 'sitFront')),
    tables: [].concat(
      ...TABLES.map((t) => [stand(t.x - 18, t.y + 1, 'drink', 0, 1), stand(t.x + 18, t.y + 1, 'drink', 0, -1), stand(t.x + 3, t.y + 12, 'drink', 1)]),
      ...BARRELS.map((t) => [stand(t.x - 14, t.y + 1, 'drink', 0, 1), stand(t.x + 14, t.y + 1, 'drink', 0, -1)]),
      [-32, 0, 32].map((dx) => stand(410 + dx, 281, 'drink')), [-22, 22].map((dx) => stand(410 + dx, 316, 'drink', 1))),
    pool: [stand(POOL.x - 9, POOL.y + 18, 'pool', 0, 1), stand(POOL.x + POOL.w + 9, POOL.y + 20, 'pool', 0, -1)],
    games: [stand(561, 113, 'play', 1), stand(587, 113, 'play', 1), stand(FOOS.x + 12, FOOS.y - 3, 'play'), stand(FOOS.x + 34, FOOS.y - 3, 'play'),
      stand(FOOS.x + 12, FOOS.y + 32, 'play', 1), stand(FOOS.x + 34, FOOS.y + 32, 'play', 1), stand(104, 152, 'darts', 1)],
    juke: [stand(250, 116, 'vibe', 1), stand(264, 116, 'vibe', 1)],
    chat: [].concat(...[[64, 150], [170, 176], [316, 244], [512, 250], [520, 330], [410, 246], [300, 350], [560, 178], [716, 182], [446, 350], [366, 360], [232, 384], [704, 236], [78, 262], [146, 150], [204, 190], [590, 178], [640, 190], [226, 262], [524, 284], [330, 412], [472, 424], [732, 236], [66, 226]].map(([x, y]) => [stand(x - 8, y, 'chat', 0, 1), stand(x + 8, y, 'chat', 0, -1)])),
    stage: [seat(674, 113, 124, 674, 158, 'sitBack'), seat(716, null, 136, 716, 158, 'sing')],
    order: [Object.assign(stand(274, 124, 'waitBeer', 0, 1), { keepX: 322 }), Object.assign(stand(546, 126, 'waitBeer', 0, -1), { keepX: 506 })]
  };

  // ---------- floor ----------
  function drawFloor(g) {
    const R = pen(g), r = rng(42), T = ['#7c4c42', '#83524a', '#8a584c', '#774940', '#90604f'];
    // boards run towards the viewer (so they never read as bricks); calm tones, so people stand out
    for (let x = 0; x < W; x += 16) {
      let y = WALL - Math.floor(r() * 70);
      while (y < H) {
        const len = 64 + Math.floor(r() * 60), c = T[Math.floor(r() * T.length)], dk = mix(c, '#3c2036', 0.35);
        R(x, y, 16, len, c); R(x, y, F, len, mix(c, '#f9d08f', 0.14)); R(x + 15.5, y, F, len, '#4d2c38'); R(x, y + len - F, 16, F, '#46263a');
        for (const nx of [2, 13]) { R(x + nx, y + 2, F, F, '#3c2036'); R(x + nx, y + len - 3, F, F, '#3c2036'); }
        for (let k = 0; k < 4; k++) R(x + 2 + Math.floor(r() * 24) / 2, y + 4 + Math.floor(r() * (len - 24)), F, 6 + Math.floor(r() * 14), dk);
        if (r() < 0.16) { // knot with the grain bending around it
          const kx = x + 3 + Math.floor(r() * 3), ky = y + 10 + Math.floor(r() * (len - 20));
          R(kx, ky, 2, 3, mix(c, '#3c2036', 0.55)); R(kx + F, ky + F, 1, 2, '#4d2c38'); R(kx - F, ky - 2, F, 7, dk); R(kx + 2, ky - 2, F, 7, dk);
        }
        y += len;
      }
    }
    // worn paths: the varnish is scratched off where everybody walks
    const path = (pts, rx) => {
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
        for (let i = 0; i < n; i++) { const q = r() * 6.283, d = Math.sqrt(r()), x = rf(a[0] + (b[0] - a[0]) * i / n + Math.cos(q) * d * rx), y = rf(a[1] + (b[1] - a[1]) * i / n + Math.sin(q) * d * rx * 0.5); R(x, y, F, 1 + Math.floor(r() * 8) / 2, r() < 0.75 ? '#9a6a5b' : '#a87564'); if (r() < 0.5) R(x + F, y + 1, F, 1 + Math.floor(r() * 4) / 2, '#95665a'); }
      }
    };
    path([[34, 112], [90, 134], [250, 180], [410, 186], [560, 196], [660, 236]], 20);
    path([[300, 180], [226, 250], [224, 384], [150, 384]], 16); path([[520, 180], [530, 300], [520, 420]], 15);
    // tiles at the bar: easy to wash, spilled on since forever
    for (let y = 96, j = 0; y < 168; y += 8, j++) for (let x = 240, i = 0; x < 640; x += 12, i++) {
      const c = (i + j) % 2 ? '#9488b4' : '#4a3a70', w = Math.min(12, 640 - x), dk = mix(c, P.ink, 0.35);
      R(x, y, w, 8, c); R(x, y, w, F, mix(c, '#ffffff', 0.16)); R(x, y, F, 8, mix(c, '#ffffff', 0.1)); R(x, y + 7.5, w, F, dk); R(x + w - F, y, F, 8, dk);
      if (r() < 0.07) { let a = x + 2 + Math.floor(r() * 6), b = y + 1; const s = r() < 0.5 ? F : -F, n = 5 + Math.floor(r() * 6); for (let k = 0; k < n; k++) { R(a, b, F, F, mix(c, P.ink, 0.45)); if (r() < 0.6) a += s; if (r() < 0.8) b += F; } }
    }
    R(237, 96, 3, 75, P.w2); R(237, 96, F, 75, P.w4); R(237, 168, 406, 3, P.w3); R(237, 168, 406, F, P.br2); R(237, 170.5, 406, F, P.w0);
    R(0, WALL, W, 5, 'rgba(18,8,24,0.45)'); R(0, WALL + 5, W, 3, 'rgba(18,8,24,0.22)');
    // door mat
    R(20, 101, 28, 12, '#57452f'); R(20, 101, 28, F, '#8a7048');
    for (let x = 20; x < 48; x += 1.5) R(x, 113, F, 1.5, '#57452f');
    textC(g, 'STAY', 34, 104.5, 1, '#d8c79a');
  }
  // woven rug with a border, fringe and diamonds; c = [edge, ground, motif, fringe]
  function rug(g, x, y, w, h, c) {
    const R = pen(g);
    R(x + 1, y + h, w, 1.5, 'rgba(18,8,24,0.35)');
    for (let yy = y + 1; yy < y + h; yy += 1.5) { R(x - 2, yy, 2, F, c[3]); R(x + w, yy, 2, F, c[3]); }
    R(x, y, w, h, c[0]); R(x + 2, y + 2, w - 4, h - 4, c[1]); R(x + 3, y + 3, w - 6, h - 6, c[3]); R(x + 4, y + 4, w - 8, h - 8, c[1]); R(x + 8, y + 8, w - 16, h - 16, c[0]);
    for (let xx = x + 6; xx < x + w - 7; xx += 5) { R(xx, y + 5.5, 2, 1, c[2]); R(xx, y + h - 6.5, 2, 1, c[2]); }
    for (let yy = y + 11; yy < y + h - 9; yy += 5) { R(x + 5.5, yy, 1, 2, c[2]); R(x + w - 6.5, yy, 1, 2, c[2]); }
    for (let yy = y + 14, j = 0; yy <= y + h - 13; yy += 12, j++) for (let xx = x + 15 + (j % 2) * 8; xx <= x + w - 14; xx += 16) {
      for (let k = 0; k < 4; k++) { R(xx - k, yy - 4 + k, F + k * 2, F, c[2]); R(xx - k, yy + 4 - k, F + k * 2, F, c[2]); }
      R(xx - 1, yy - F, 2.5, 1.5, c[3]);
    }
  }
  function roundRug(g, cx, cy, rx, ry) {
    const R = pen(g);
    ell(R, cx, cy + 1.5, rx + 1, ry, 'rgba(18,8,24,0.35)');
    for (const [d, c] of [[0, P.red0], [2, P.gold], [4, P.red1], [10, P.gold], [12, '#23305a'], [24, P.red3], [26, P.red1]]) ell(R, cx, cy, rx - d, ry - d * 0.75, c);
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; R(rf(cx + Math.cos(a) * (rx - 7)) - 1, rf(cy + Math.sin(a) * (ry - 5.2)) - F, 2, 1, P.gold); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, x = rf(cx + Math.cos(a) * (rx - 18)), y = rf(cy + Math.sin(a) * (ry - 13.5)); R(x - 1.5, y - F, 3, 1, '#7f93d6'); R(x - F, y - 1, 1, 2, P.paper); }
  }
  // raised lounge, bottom left: other wood, darker, with an edge you can see
  function drawLounge(g) {
    const R = pen(g), r = rng(9), x0 = 6, x1 = 214, y0 = 310, y1 = 446;
    R(x1, y0 + 4, 8, y1 - y0, 'rgba(18,8,24,0.28)');
    for (let y = y0, j = 0; y < y1; y += 8, j++) for (let x = x0 - (j % 2) * 30; x < x1; x += 60) {
      const c = ['#573026', '#5f352a', '#51302a', '#643a2c'][Math.floor(r() * 4)], a = Math.max(x, x0), w = Math.min(x + 60, x1) - a;
      R(a, y, w, 8, c); R(a, y, w, F, mix(c, '#f9d08f', 0.18)); R(a, y + 7.5, w, F, '#341b34'); R(a + w - F, y, F, 8, '#341b34');
      if (w > 50) { R(a + 4 + Math.floor(r() * 14), y + 3, 12 + Math.floor(r() * 14), F, mix(c, '#341b34', 0.4)); R(a + 10 + Math.floor(r() * 20), y + 5, 8 + Math.floor(r() * 10), F, mix(c, '#341b34', 0.4)); }
    }
    R(x0, y0, x1 - x0, 1, P.w5); R(x0, y0 + 1, x1 - x0, F, P.w1);
    R(x1 - 1, y0, 1, y1 - y0, P.w5); R(x1, y0, 2, y1 - y0, P.w2); R(x1 + 2, y0 + 2, F, y1 - y0, P.ink);
    R(x0, y1 - 1, x1 - x0, 1, P.w5); R(x0, y1, x1 - x0 + 2, 4, P.w1);
    R(94, y0 - 5, 32, 5, P.w3); R(94, y0 - 5, 32, F, P.w6); R(94, y0 - F, 32, F, P.w0);                         // step, top
    R(x1 + 1, 368, 7, 32, P.w3); R(x1 + 7.5, 368, F, 32, P.w6); R(x1 + 1, 399.5, 7, F, P.w0); R(x1 + 1, 368, 7, F, P.w6);   // step, right
    rug(g, 26, 390, 168, 50, ['#23305a', '#2f4070', '#6d82c4', P.paperD]);
  }

  // ---------- wall ----------
  function drawWall(g) {
    const R = pen(g), r = rng(77), B = ['#2c2048', '#31234f', '#291d43', '#352757', '#2e214b'];
    R(0, 0, W, WALL, '#17102a');
    for (let y = 0, j = 0; y < 74; y += 6, j++) for (let x = (j % 2) * -7; x < W; x += 14) {
      const c = B[Math.floor(r() * 5)];
      R(x + F, y + F, 13, 5, c); R(x + F, y + F, 13, F, mix(c, '#8f7bd0', 0.22)); R(x + F, y + 5, 13, F, mix(c, P.ink, 0.45));
      if (r() < 0.12) R(x + 3 + Math.floor(r() * 6), y + 2, 2, 1, mix(c, P.ink, 0.4));
    }
    // wainscot
    for (let x = 0, i = 0; x < W; x += 8, i++) { const c = ['#4a2e28', '#51332b', '#462b27'][i % 3]; R(x, 74, 8, 22, c); R(x, 74, F, 22, mix(c, '#f9d08f', 0.16)); R(x + 7.5, 74, F, 22, P.w0); }
    R(0, 72, W, 3, P.w3); R(0, 72, W, F, P.w5); R(0, 75, W, F, P.w0); R(0, 92, W, 4, P.w2); R(0, 92, W, F, P.w4);
    // ceiling beam and posts
    R(0, 0, W, 6, P.w2); R(0, 5, W, 1, P.w0); R(0, 4, W, F, P.w4);
    for (let x = 9; x < W; x += 23) R(x, 1 + (x % 3), 9, F, P.w1);
    for (const x of [0, 111, 236, 541, 640, 794]) {
      R(x, 5, 6, 91, P.w3); R(x, 5, 1, 91, P.w5); R(x + 5, 5, 1, 91, P.w1); R(x + 2.5, 12, F, 30, P.w2); R(x + 3.5, 50, F, 24, P.w2);
      R(x - 2, 5, 10, 3, P.w4); R(x - 2, 5, 10, F, P.w6); R(x - 1, 8, 8, 1, P.w1); R(x - 1, 91, 8, 5, P.w4); R(x - 1, 91, 8, F, P.w6);
    }
  }
  function drawWindow(g, wx, moon) {
    const R = pen(g), r = rng(wx);
    R(wx - 3, 25, 28, 31, P.w2); R(wx - 3, 25, 28, 1, P.w5); R(wx - 1, 27, 24, 27, P.w1); R(wx, 28, 22, 26, P.night); R(wx, 40, 22, 14, '#141b40');
    for (let i = 0; i < 16; i++) R(wx + Math.floor(r() * 44) / 2, 28 + Math.floor(r() * 24) / 2, F, F, r() < 0.3 ? '#ffffff' : '#8fa4e8');
    if (moon) { ell(R, wx + 5, 34, 3, 3, '#f4f1d0'); ell(R, wx + 6.5, 33, 2.5, 2.5, P.night); }
    for (let bx = wx; bx < wx + 22;) {
      const bw = 4 + Math.floor(r() * 4), bh = 6 + Math.floor(r() * 11), w = Math.min(bw, wx + 22 - bx);
      R(bx, 54 - bh, w, bh, '#1f2852'); R(bx, 54 - bh, w, F, '#35427a');
      for (let yy = 55 - bh; yy < 53; yy += 1.5) for (let xx = bx + F; xx < bx + w - F; xx += 1.5) if (r() < 0.34) R(xx, yy, F, 1, r() < 0.8 ? P.gold : P.cyan);
      bx += bw;
    }
    R(wx + 10, 27, 2, 27, P.w3); R(wx + 10, 27, F, 27, P.w5); R(wx - 1, 40, 24, 2, P.w3); R(wx - 1, 40, 24, F, P.w5);
    R(wx - 4, 56, 30, 3, P.w4); R(wx - 4, 56, 30, F, P.w6); R(wx - 3, 59, 28, 1, P.w0);
    // cactus on the sill
    R(wx + 15, 51, 4, 5, '#b8653a'); R(wx + 15, 51, 4, F, P.w6); R(wx + 16, 45, 1.5, 6, '#3cb371'); R(wx + 14.5, 47, 1, 2, '#2e8b57'); R(wx + 18, 46, 1, 2, '#2e8b57'); R(wx + 16, 44.5, 1, F, P.pink);
  }
  function drawDoor(g) {
    const R = pen(g);
    R(19, 54, 30, 42, P.w1); R(20, 55, 28, 41, P.w4); R(20, 55, 28, F, P.w6); R(22, 58, 24, 38, P.w1); R(23, 59, 22, 37, P.w3);
    for (let x = 23; x < 45; x += 4) { R(x, 59, F, 37, P.w2); R(x + F, 59, F, 37, P.w4); }
    R(26, 63, 16, 13, P.w1); R(27, 64, 14, 11, '#1b2448'); R(27, 64, 14, 4, '#26336a'); R(28, 65, 1, 6, '#5a6cb8');
    R(26, 81, 16, 11, P.w2); R(26, 81, 16, F, P.w1); R(26, 91.5, 16, F, P.w5); R(40, 78, 3, 1.5, P.br2); R(40, 78, 3, F, P.br3); R(23, 66, 2, 2, P.br1); R(23, 86, 2, 2, P.br1);
    R(28, 69, 12, 5, P.paper); textC(g, 'OPEN?', 34, 70, F, P.red1);
    R(23, 43, 22, 9, '#0c2416'); R(23, 43, 22, F, '#2c7a48'); textC(g, 'EXIT', 34, 45, 1, '#6fe39a');
  }
  function frameAt(g, x, y, w, h, c) {
    const R = pen(g); R(x + 1, y + 1.5, w, h, 'rgba(10,5,18,0.45)'); R(x, y, w, h, c); R(x, y, w, F, P.w6); R(x, y + h - F, w, F, P.w1); R(x + 1.5, y + 1.5, w - 3, h - 3, P.ink);
  }
  function miniRaccoon(R, x, y) { // 10 x 10 units portrait
    R(x + 1, y, 2, 2, P.steelL); R(x + 7, y, 2, 2, P.steelL); R(x + 1, y + 1.5, 8, 6, '#8f8d98'); R(x + 4.5, y + 1, 1, 3, '#4b4a57'); R(x + 1, y + 4, 8, 1.5, '#1a1920');
    R(x + 1, y + 3, 2.5, F, '#ffffff'); R(x + 6.5, y + 3, 2.5, F, '#ffffff'); R(x + 2.5, y + 4, 1, 1, '#ffffff'); R(x + 6.5, y + 4, 1, 1, '#ffffff');
    R(x + 3.5, y + 5.5, 3, 2, '#f3f1f6'); R(x + 4.5, y + 5.5, 1, F, '#111111'); R(x, y + 8, 10, 2, '#77757f'); R(x + 3, y + 8, 4, 2, '#c7c5ce');
  }
  function poster(g, x, y, w, h, bg, rows) { // rows: [text, dy, size, colour]
    const R = pen(g); R(x + 1, y + 1, w, h, 'rgba(10,5,18,0.4)'); R(x, y, w, h, bg); R(x, y, w, F, mix(bg, '#ffffff', 0.35)); R(x + w - 2, y + h - 2, 2, 2, mix(bg, P.ink, 0.4)); R(x + w / 2 - 1, y - F, 2, 1.5, '#d8c98a');
    for (const [t, dy, s, c] of rows) textC(g, t, x + w / 2, y + dy, s, c);
  }
  function drawWallThings(g) {
    const R = pen(g);
    // coats nobody came back for
    R(50, 60, 13, 2, P.w4); R(50, 60, 13, F, P.w6);
    for (const [x, c, h] of [[50.5, '#3f5f8a', 20], [55, '#8a3446', 24], [59.5, '#5b6b3e', 17]]) { R(x + 1, 62, F, 1.5, P.br2); R(x, 64, 4, h, c); R(x, 64, F, h, mix(c, '#ffffff', 0.25)); R(x + 3.5, 64, F, h, mix(c, P.ink, 0.4)); R(x + 2, 65, F, h - 2, mix(c, P.ink, 0.3)); }
    // dartboard and the holes around it
    R(95, 34, 16, 18, P.w2); R(95, 34, 16, F, P.w5); ell(R, 103, 43, 7, 7, P.ink); ell(R, 103, 43, 6, 6, '#d9cba4');
    for (let i = 1; i < 10; i += 2) { const a = i / 10 * 6.283; for (let k = 2; k < 6; k += F) R(rf(103 + Math.cos(a) * k) - F, rf(43 + Math.sin(a) * k) - F, 1, 1, '#2a2233'); }
    ell(R, 103, 43, 3.5, 3.5, P.mint); ell(R, 103, 43, 3, 3, '#d9cba4'); ell(R, 103, 43, 1.5, 1.5, P.red3);
    for (const [x, y] of [[93, 31], [98, 54], [105, 55], [108, 31], [92, 47]]) R(x, y, 1, F, P.ink);
    R(105, 39, 3, F, P.gold); R(107.5, 38.5, 1, 1.5, P.cyan);
    // employee of the month, every month
    for (let i = 0; i < 4; i++) { const x = 123 + i * 18, y = 18 + (i % 2) * 3; frameAt(g, x, y, 15, 17, i === 3 ? P.br1 : P.w4); R(x + 1.5, y + 1.5, 12, 14, ['#3d5a6e', '#6e4a3d', '#4a5f3f', '#5a3d6e'][i]); miniRaccoon(R, x + 2.5, y + 4.5); }
    R(132, 41, 52, 8, P.br0); R(132, 41, 52, F, P.br2); textC(g, 'EMPLOYEE OF THE MONTH', 158, 43, F, P.br3);
    R(127, 54, 62, 12, '#3c2a63'); R(127, 54, 62, F, '#6a52a8'); R(129, 56, 8, 8, P.ink); textC(g, '0', 133, 57.5, 1, P.red4); text(g, 'DAYS SINCE', 141, 56.5, F, '#e6dcff'); text(g, 'SOMEONE LEFT', 141, 60.5, F, '#e6dcff');
    // chalkboard
    frameAt(g, 268, 18, 26, 48, P.w4); R(269.5, 19.5, 23, 45, '#22332e'); R(271, 22, 8, F, 'rgba(255,255,255,0.12)'); R(280, 61, 9, F, 'rgba(255,255,255,0.1)');
    for (const [t, y, c] of [['TODAY', 24, P.gold], ['EVERYONE', 30, '#e8efe6'], ['LEFT', 34, '#e8efe6'], ['BEER: YES', 42, P.mint], ['EXIT: NO', 47, P.pink], ['GM: 24/7', 52, P.cyan]]) textC(g, t, 281, y, F, c);
    R(272, 39, 18, F, '#6f8579'); R(271, 64.5, 4, 1, '#ffffff'); R(277, 64.5, 2, 1, P.pink);
    // clock, stopped at 4:04 (nobody found)
    ell(R, 533, 40, 7.5, 7.5, P.br0); ell(R, 533, 39.5, 7, 7, P.br2); ell(R, 533, 40, 6, 6, P.paper);
    for (let i = 0; i < 12; i++) R(rf(533 + Math.sin(i / 12 * 6.283) * 5), rf(40 - Math.cos(i / 12 * 6.283) * 5), F, F, P.ink);
    for (let k = 0; k < 3.5; k += F) R(rf(533 + k * 0.87), rf(40 + k * 0.5), 1, 1, P.ink);
    for (let k = 0; k < 5; k += F) R(rf(533 + k * 0.42), rf(40 - k * 0.9), F, F, P.ink);
    R(532.5, 39.5, 1, 1, P.red3); R(525, 49, 15, 7, P.ink); R(525, 49, 15, F, P.steelD); textC(g, '4:04', 532.5, 50, 1, P.red4);
    // posters over the arcade machines, then a pipe
    poster(g, 549, 9, 23, 33, P.paper, [['MISSING', 3, F, P.red1], ['EVERYONE', 22, F, P.ink], ['LAST SEEN', 26, F, '#6e5a44'], ['4:04', 29.5, F, '#6e5a44']]);
    R(553, 16, 15, 13, P.paperD); for (const dx of [0, 5, 10]) { ell(R, 555.5 + dx, 20, 1.5, 2, '#8f7f62'); R(553.5 + dx, 23, 4, 5, '#8f7f62'); textC(g, '?', 555.5 + dx, 24, F, P.paper); }
    poster(g, 576, 9, 22, 33, '#23305a', [['LIVE', 3, 1, P.pink], ['THE', 22, F, P.paper], ['LEFTOVERS', 26, F, P.gold]]);
    for (const [x, h, c] of [[581, 7, P.cyan], [586, 9, P.gold], [591, 6, P.mint]]) { R(x - 1, 29 - h, 3, 3, c); R(x - 2, 32 - h, 5, h - 3, c); R(x - 2, 29, 1, 1, c); R(x + 2, 29, 1, 1, c); }
    R(603, 6, 4, 90, '#8a4a32'); R(603, 6, 1, 90, '#d07a52'); R(606, 6, 1, 90, '#57291f');
    for (const y of [18, 46, 80]) { R(602, y, 6, 3, '#a85c3e'); R(602, y, 6, F, '#f0a070'); }
    ell(R, 605, 64, 3.5, 3.5, P.red1); ell(R, 605, 64, 2.5, 2.5, P.red3); R(604, 63.5, 2, 1, P.red0);
    ell(R, 632, 95, 3, 4, P.ink); R(629, 95.5, 6, F, P.w4); // mouse hole
    // lamps on posts
    for (const x of [114, 239, 543.5]) { R(x - 2.5, 24, 5, 6, '#ffe7a0'); R(x - 1.5, 25, 2, 4, '#fffbe0'); R(x - 3, 23, 6, 1, P.br2); R(x - 2, 30, 4, 2, P.br1); R(x - 1, 32, 2, 4, P.br1); }
  }
  function drawSofa(g) {
    const R = pen(g);
    R(118, 110, 116, 4, 'rgba(18,8,24,0.4)'); R(124, 78, 104, 22, P.red1); R(124, 78, 104, 1.5, P.red3); R(124, 79.5, 104, F, P.red2);
    for (let i = 0; i < 4; i++) {
      const x = 126 + i * 25; R(x, 81, 24.5, 17, P.red2); R(x, 81, 24.5, F, P.red3); R(x + 24.5, 81, F, 17, P.red0);
      for (const [a, b] of [[6, 5], [17, 5], [11.5, 11]]) { R(x + a, 81 + b, 1, 1, P.red0); R(x + a - 1, 82 + b, 1, F, P.red1); }
      R(x, 98, 24.5, 9, P.red3); R(x, 98, 24.5, 1, P.red4); R(x + 24.5, 98, F, 9, P.red1);
    }
    R(124, 106, 104, 4, P.red1); R(124, 109.5, 104, F, P.red0);
    for (const x of [118, 226]) { R(x, 86, 8, 24, P.red2); R(x, 86, 8, 1.5, P.red4); R(x + 7.5, 86, F, 24, P.red0); R(x + 2, 110, 3, 3, P.w0); }
    R(148, 88, 8, 10, P.gold); R(148, 88, 8, F, P.br3); R(151, 91, 2, 3, P.w5);                                     // forgotten pillow
  }
  function drawBackBar(g) {
    const R = pen(g), r = rng(42);
    R(294, 20, 232, 76, P.w2); R(294, 20, 232, 1, P.w5); R(294, 20, 2, 76, P.w4); R(524, 20, 2, 76, P.w1); R(298, 24, 224, 51, '#2b2150'); R(298, 24, 224, 2, P.ink);
    for (let i = 0; i < 8; i++) { R(302 + i * 28, 26, 3, 48, 'rgba(190,170,255,0.07)'); R(307 + i * 28, 26, 1, 48, 'rgba(190,170,255,0.06)'); }
    for (const x of [371, 448]) { R(x, 24, 2, 51, P.w3); R(x, 24, F, 51, P.w5); }
    const BOT = ['#35b56a', '#b5402f', '#e0902a', '#8750b0', '#1f9c88', '#cc6224', '#b9c0cc', '#3f9e5a', '#d9ab34', '#4a86d0'], LAB = [P.paper, '#f4d58d', '#ffffff', '#d7c4a3'];
    for (const sy of [47, 72]) {
      R(298, sy - 1, 224, 1, 'rgba(255,200,120,0.25)'); R(298, sy - 14, 224, 13, 'rgba(255,190,110,0.07)');          // warm light strip behind the bottles
      for (let x = 301; x < 517; x += 4.5 + Math.floor(r() * 4) / 2) {
        if (r() < 0.1 || (x > 367 && x < 374) || (x > 444 && x < 451)) continue;
        const kd = r(), c = BOT[Math.floor(r() * BOT.length)], lab = LAB[Math.floor(r() * 4)];
        if (kd < 0.58) {
          const h = 10 + Math.floor(r() * 10) / 2;
          R(x, sy - h + 4, 3, h - 4, c); R(x + F, sy - h + 3, 2, 1, c); R(x + 1, sy - h, 1, 3, mix(c, P.ink, 0.25)); R(x + 1, sy - h - F, 1, F, P.br2);
          R(x, sy - h + 6.5, 3, 2.5, lab); R(x + F, sy - h + 7.5, 2, F, mix(c, P.ink, 0.3)); R(x + F, sy - h + 4.5, F, 1.5, '#ffffff'); R(x + 2.5, sy - h + 4.5, F, h - 4.5, mix(c, P.ink, 0.35));
        } else if (kd < 0.82) {
          R(x, sy - 6, 4, 6, c); R(x + 1, sy - 8, 2, 2, mix(c, P.ink, 0.25)); R(x + 1, sy - 8.5, 2, F, P.br2); R(x, sy - 4, 4, 2, lab); R(x + F, sy - 5.5, F, 1.5, '#ffffff'); R(x + 3.5, sy - 6, F, 6, mix(c, P.ink, 0.35));
        } else { R(x, sy - 4, 3, 4, 'rgba(200,230,255,0.4)'); R(x, sy - 4, 3, F, '#e8f4ff'); R(x + F, sy - 3.5, F, 3, '#ffffff'); }
      }
      R(298, sy, 224, 3, P.w4); R(298, sy, 224, F, P.w7); R(298, sy + 2.5, 224, F, P.w1);
    }
    R(298, 75, 224, 21, P.w2);
    for (let x = 299; x < 520; x += 37) { R(x + 1, 78, 35, 17, P.w3); R(x + 1, 78, 35, F, P.w5); R(x + 3, 80, 31, 13, P.w2); R(x + 3, 80, 31, F, P.w1); R(x + 3, 92.5, 31, F, P.w4); R(x + 17, 84, 3, 1.5, P.br2); R(x + 17, 84, 3, F, P.br3); }
    // neon board and the two bankers' lamps
    R(360, 1, 100, 22, P.w1); R(360, 1, 100, F, P.w4); R(362, 3, 96, 18, '#160d28'); R(362, 3, 96, F, '#4a3678');
    for (const lx of [340, 480]) { R(lx, 5, F, 12, P.steelD); R(lx - 4, 15, 9, 2, '#3f9e6a'); R(lx - 6, 17, 13, 4, P.mint); R(lx - 6, 17, 13, F, '#c8ffdc'); R(lx - 6, 20.5, 13, F, '#2a7048'); R(lx - 4, 21, 9, 1, '#fff3c8'); }
    // stools
    for (let i = 0; i < 11; i++) {
      const x = 310 + i * 20; ell(R, x, 145, 6, 2, 'rgba(18,8,40,0.5)'); ell(R, x, 143.5, 4.5, 1.5, P.steelD); ell(R, x, 143, 4, 1, P.steel); R(x - 1, 134, 2, 9, P.steel); R(x - 1, 134, F, 9, P.steelL); R(x + F, 134, F, 9, P.steelD); ell(R, x, 139.5, 4, 1.5, P.steelL); ell(R, x, 139.5, 3, 1, P.steelD); R(x - 1, 134, 2, 5, P.steel); R(x - 1, 134, F, 5, P.steelL);
      ell(R, x, 135, 7, 2.5, P.red0); ell(R, x, 134.5, 7, 2.5, P.br2); ell(R, x, 133, 7, 3, P.red2); R(x - 7, 130.5, 14, 2.5, P.red2); ell(R, x, 130.5, 7, 3, P.red2); R(x - 5, 133.5, 6, F, P.red4); ell(R, x, 130, 6, 2.5, P.red3); R(x - 3.5, 128.5, 4, F, P.red4); R(x - 4.5, 129, 1.5, F, P.red4); R(x - F, 130, 1, F, P.red1);
    }
  }
  function drawJukebox(g, x) {
    const R = pen(g);
    R(x - 2, 98, 30, 4, 'rgba(18,8,24,0.45)');
    R(x, 56, 26, 44, '#5a2470'); R(x + 2, 51, 22, 5, '#5a2470'); R(x + 5, 48, 16, 3, '#5a2470');
    R(x + 1, 57, 2, 42, P.pink); R(x + 23, 57, 2, 42, P.cyan); R(x + 3, 53, 20, 1.5, P.gold); R(x + 6, 50, 14, 1, P.gold); R(x + 1, 57, F, 42, '#ffd0e8'); R(x + 24.5, 57, F, 42, '#2f7aa0');
    R(x + 5, 57, 16, 15, '#1a0f30'); R(x + 5, 57, 16, F, P.violet); R(x + 4, 73, 18, 3, P.steelL); R(x + 4, 73, 18, F, '#ffffff'); for (let i = 0; i < 6; i++) R(x + 4.5 + i * 3, 74.5, 2, 1, i % 2 ? P.red3 : '#3f5f8a');
    R(x + 5, 78, 16, 18, '#2a0f3a'); for (let i = 0; i < 8; i++) R(x + 5.5 + i * 2, 79, 1, 16, i % 2 ? '#7a3a94' : '#57256e');
    R(x + 10, 84, 6, 6, P.br2); R(x + 11, 85, 4, 4, '#5a2470'); R(x + 12, 85.5, F, 2.5, P.br3); R(x, 97, 26, 3, '#341244'); R(x, 97, 26, F, '#8a4aa8');
  }
  function drawArcade(g, x, c, name) {
    const R = pen(g), d = mix(c, P.ink, 0.45), l = mix(c, '#ffffff', 0.3);
    R(x - 1, 100, 24, 4, 'rgba(18,8,24,0.45)'); R(x, 46, 22, 56, c); R(x, 46, 1, 56, l); R(x + 21, 46, 1, 56, d); R(x + 1, 47, 20, 7, P.ink); textC(g, name, x + 11, 48, 1, P.gold);
    R(x + 2, 55, 18, 17, P.ink); R(x + 3, 56, 16, 14, '#0d1a2e'); R(x - 1, 73, 24, 5, d); R(x - 1, 73, 24, F, l); R(x + 4, 72, 1, 2, P.steelL); R(x + 3.5, 70.5, 2, 2, P.red3);
    R(x + 12, 74, 2, 1.5, P.gold); R(x + 15.5, 74, 2, 1.5, P.cyan); R(x + 18.5, 75.5, 2, 1.5, P.pink);
    R(x + 2, 79, 18, 21, d); R(x + 4, 82, 6, 8, P.ink); R(x + 12, 82, 6, 8, P.ink); R(x + 5, 85, 4, F, P.red3); R(x + 13, 85, 4, F, P.red3); for (let i = 0; i < 5; i++) R(x + 3 + i * 3.5, 93 + (i % 2) * 2, 2, 2, l);
  }
  function drawStage(g) {
    const R = pen(g), r = rng(21);
    // curtain with a scalloped, gold-edged valance
    for (let x = 648; x < 794; x += 2) { const k = Math.sin(x * 0.7) * 0.5 + 0.5; R(x, 9, 2, 80, k > 0.7 ? P.red3 : k > 0.35 ? P.red2 : k > 0.12 ? P.red1 : P.red0); }
    for (let x = 649; x < 793; x += 18) {
      R(x, 9, 18, 7, P.red1); R(x, 10, 18, F, P.red2);
      for (let k = 0; k < 5; k++) { const a = k * 1.5; R(x + a, 16 + k, 18 - a * 2, 1, P.red1); R(x + a, 16 + k, 1.5, 1, P.br2); R(x + 16.5 - a, 16 + k, 1.5, 1, P.br2); }
      R(x + 7.5, 20.5, 3, F, P.br2); R(x + 8.5, 21, 1, 2.5, P.br2);
    }
    R(646, 6, 150, 3, P.br1); R(646, 6, 150, F, P.br3);
    R(688, 29, 68, 12, P.ink); R(688, 29, 68, F, P.br2); R(688, 40.5, 68, F, P.br2); textC(g, 'THE LEFTOVERS', 722, 32.5, 1, P.gold);
    // deck: raised, so it has a bright front edge and a dark face
    for (let x = 646; x < 800; x += 8) { const c = ['#8a5a3c', '#94623f', '#805238'][Math.floor(r() * 3)]; R(x, 88, 8, 52, c); R(x, 88, F, 52, mix(c, '#f9d08f', 0.25)); R(x + 7.5, 88, F, 52, P.w1); R(x + 3, 92 + Math.floor(r() * 20), F, 18, mix(c, P.w1, 0.4)); }
    R(646, 88, 154, 4, 'rgba(18,8,24,0.45)'); R(644, 140, 156, 1, P.w7); R(644, 141, 156, 9, P.w1); for (let x = 644; x < 800; x += 12) { R(x, 142, 11, 7, P.w2); R(x, 142, 11, F, P.w3); }
    R(644, 150, 156, 3, 'rgba(18,8,24,0.5)'); for (let x = 654; x < 796; x += 14) if (x < 700 || x > 732) { R(x - 2, 138, 5, 2, P.steelD); R(x - 1, 137.5, 3, 1, '#fff3c8'); }
    R(702, 146, 28, 7, P.w3); R(702, 146, 28, 1, P.w6); R(702, 152.5, 28, F, P.w0);
    rug(g, 697, 112, 38, 25, [P.red0, P.red1, P.red3, P.paperD]);
    // upright piano
    R(654, 112, 42, 3, 'rgba(18,8,24,0.4)'); R(655, 72, 38, 40, '#4a2838'); R(653, 70, 42, 2.5, '#6e4054'); R(653, 70, 42, F, '#c08aa4'); R(658, 76, 32, 14, '#351c2a'); R(658, 76, 32, F, '#7e5066');
    R(667, 78, 14, 10, P.paper); R(674, 78, F, 10, P.paperD); for (let i = 0; i < 4; i++) R(668, 80 + i * 2, 12, F, '#7a6a5a');
    R(653, 92, 42, 8, '#5a3446'); R(655, 94, 38, 4, '#f2ecdd'); for (let i = 1; i < 19; i++) R(655 + i * 2, 94, F, 4, '#b8ad98'); for (let i = 0; i < 18; i++) if (![2, 6, 9, 13, 16].includes(i)) R(656.5 + i * 2, 94, 1, 2.5, P.ink);
    R(653, 99.5, 42, F, '#241019'); R(656, 100, 3, 12, '#351c2a'); R(689, 100, 3, 12, '#351c2a'); R(686, 64, 4, 6, P.beer); R(686, 63, 4, 1.5, '#ffffff'); R(690, 65, 1, 3, P.beerD);
    R(667, 114, 14, 4, P.red1); R(667, 114, 14, 1, P.red3); R(669, 118, 1.5, 7, P.w1); R(677.5, 118, 1.5, 7, P.w1);
    // drum kit without a drummer
    R(738, 122, 38, 4, 'rgba(18,8,24,0.4)'); R(741, 90, F, 33, P.steel); R(775, 86, F, 36, P.steel);
    for (const x of [750, 764]) { R(x - 5, 94, 10, 8, P.red2); R(x - 5, 94, 10, 1.5, P.steelL); R(x - 5, 101, 10, 1, P.steel); }
    R(737, 106, 10, 8, P.red2); R(737, 106, 10, 1.5, P.steelL); R(768, 104, 11, 11, P.red2); R(768, 104, 11, 1.5, P.steelL);
    ell(R, 757, 112, 11, 11.5, P.steelL); ell(R, 757, 112, 10, 10.5, P.red2); ell(R, 757, 112, 8.5, 9, P.paper); textC(g, 'STILL', 757, 108.5, F, P.ink); textC(g, 'HERE', 757, 112.5, F, P.ink);
    for (const [x, y] of [[741, 90], [775, 86]]) { ell(R, x, y, 8, 1.5, P.br2); R(x - 7, y - F, 12, F, P.br3); }
    // amp and guitar, waiting
    R(780, 98, 14, 17, P.ink); R(781, 99, 12, 3, P.steelD); for (let i = 0; i < 4; i++) R(782 + i * 2.5, 100, 1, 1, P.gold); R(781, 103, 12, 11, '#3a3550'); for (let y = 103; y < 114; y += 1.5) R(781, y, 12, F, '#26223a');
    ell(R, 786, 128, 5, 4.5, '#c96a2a'); ell(R, 786, 121.5, 3.5, 3, '#c96a2a'); ell(R, 786, 125, 1.5, 1.5, P.ink); R(785.5, 103, 1.5, 19, P.w3); R(785, 100, 2.5, 4, P.w1); ell(R, 784, 126, 1, 2, '#f0a060');
  }
  function drawDanceFrame(g) {
    const R = pen(g), D = DANCE;
    R(D.x - 5, D.y - 5, D.w + 10, D.h + 10, P.steelD); R(D.x - 5, D.y - 5, D.w + 10, F, P.steelL); R(D.x - 5, D.y - 5, F, D.h + 10, P.steel); R(D.x - 3, D.y - 3, D.w + 6, D.h + 6, P.ink);
    R(D.x - 9, D.y - 9, D.w + 18, 5, '#2a1a5c'); R(D.x - 9, D.y + D.h + 4, D.w + 18, 5, '#2a1a5c'); R(D.x - 9, D.y - 9, 5, D.h + 18, '#2a1a5c'); R(D.x + D.w + 4, D.y - 9, 5, D.h + 18, '#2a1a5c');
    const C = [P.pink, P.gold, P.cyan];
    for (let i = 0, x = D.x - 4; x < D.x + D.w; x += 8, i++) for (const y of [D.y - 8, D.y + D.h + 5]) for (let k = 0; k < 3; k++) R(x + k, y + 2 - k + (y > D.y ? 0 : 0), 6 - k * 2, 1, C[i % 3]);
    for (let i = 0, y = D.y - 3; y < D.y + D.h; y += 8, i++) for (const x of [D.x - 8, D.x + D.w + 5]) for (let k = 0; k < 3; k++) R(x + k, y + k, 1, 6 - k * 2, C[i % 3]);
    R(D.x - 10, D.y - 10, D.w + 20, 1, P.steelL); R(D.x - 10, D.y - 10, 1, D.h + 20, P.steelL); R(D.x - 10, D.y + D.h + 9, D.w + 20, 1, P.steel); R(D.x + D.w + 9, D.y - 10, 1, D.h + 20, P.steel); R(D.x - 10, D.y + D.h + 10, D.w + 20, 2, P.ink);
    for (const x of [D.x - 9, D.x + D.w + 4]) for (const y of [D.y - 9, D.y + D.h + 4]) { R(x, y, 5, 5, P.br1); R(x, y, 5, F, P.br3); R(x, y, F, 5, P.br3); R(x + 2, y + 2, 1, 1, P.ink); }
  }
  function drawLeftovers(g) { // few and deliberate: around the party table and in corners, not noise
    { // spilled drinks, dried long ago: flat shapes with a darker rim
      const Q = pen(g);
      for (const [x, y, a, b] of [[392, 232, 9, 3.5], [300, 262, 8, 3], [232, 350, 7, 3], [584, 232, 8, 3]]) { ell(Q, x, y, a, b, '#6b444a'); ell(Q, x, y, a - 1, b - 1, '#744b4e'); ell(Q, x + a + 2, y + 1.5, 1.5, 1, '#6b444a'); ell(Q, x - a * 0.4, y + b + 1.5, 1, F, '#6b444a'); }
      for (const [x, y] of [[366, 246], [456, 248], [548, 300], [290, 306]]) { ell(Q, x, y, 3, 1.5, '#6b444a'); ell(Q, x, y, 2, 1, '#7c4c42'); }                       // rings left by glasses
      for (const [x, y, n] of [[474, 226, 26], [606, 218, 18], [324, 392, 16], [496, 392, 16], [346, 226, 12]]) { const q = rng(x); for (let i = 0; i < n; i++) Q(rf(x - 18 + q() * 36), rf(y + q() * 12), q() < 0.3 ? 1 : F, F, q() < 0.6 ? '#d9a860' : '#f3e3c3'); }   // crumbs and peanut shells
      for (const [x, y, c] of [[380, 236, P.red3], [530, 392, '#4d62b0'], [306, 350, P.paper]]) { Q(x, y + 2.5, 4.5, F, P.dark); Q(x, y, 4, 2.5, c); Q(x, y, 4, F, mix(c, '#ffffff', 0.4)); Q(x + 1, y + 1, 2, F, mix(c, P.ink, 0.4)); }          // a napkin, a matchbox, a ticket
    }
    const R = pen(g), r = rng(5), C = [P.pink, P.gold, P.cyan, P.mint, '#ffffff'];
    for (const [cx, cy, n] of [[410, 334, 34], [550, 428, 10], [236, 200, 8], [92, 300, 8], [300, 190, 8]]) for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()); R(rf(cx + Math.cos(a) * d * 56), rf(cy + Math.sin(a) * d * 15), r() < 0.5 ? 1.5 : 1, r() < 0.5 ? F : 1, C[Math.floor(r() * 5)]); }
    for (const [x, y] of [[348, 334], [470, 330], [216, 296]]) { R(x, y + 3, 6, F, 'rgba(18,8,24,0.4)'); R(x, y, 5, 3, '#c8404e'); R(x + 5, y - F, 1, 4, '#ffffff'); R(x, y, 5, F, P.red4); }
    R(530, 206, 9, 12, P.paper); R(530, 206, 9, F, '#ffffff'); for (let i = 0; i < 4; i++) R(531.5, 208.5 + i * 2, 6, F, P.paperD);                        // dropped setlist
  }

  // ---------- furniture that people walk around (sorted by y in the engine) ----------
  const mugAt = (R, x, y) => { R(x, y - 6, 4, 6, P.beer); R(x, y - 7, 4, 2, '#ffffff'); R(x + F, y - 5, F, 4, P.beerL); R(x + 4, y - 5, 1, 3, P.beerD); R(x, y - F, 4, F, '#b87a12'); };
  const bottleAt = (R, x, y) => { R(x, y - 9, 3, 9, P.glass); R(x + 1, y - 12, 1, 3, P.glassD); R(x, y - 6, 3, 2.5, P.paper); R(x + F, y - 8.5, F, 2, '#c8ffdc'); R(x + 1, y - 12.5, 1, F, P.br2); };
  function drawTable(g, t) {
    const R = pen(g), x = t.x, y = t.y;
    ell(R, x, y + F, 12, 2.5, P.dark);
    if (t.k === 1) { // square table, checked cloth, the last slices of pizza
      for (const a of [-11, 9]) { R(x + a, y - 12, 2, 12, P.w3); R(x + a, y - 12, F, 12, P.w5); }
      R(x - 14, y - 21, 28, 9, '#e9dcf0'); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) if ((i + j) % 2 === 0) R(x - 14 + i * 4, y - 21 + j * 3, 4, 3, P.red3);
      R(x - 14, y - 21, 28, F, '#ffffff'); R(x - 14, y - 12, 28, 4, '#b9a0c8'); for (let i = 0; i < 7; i += 2) R(x - 14 + i * 4, y - 12, 4, 4, P.red2); R(x - 14, y - 12, 28, F, '#8f6fa8'); for (let i = 0; i < 7; i++) R(x - 13 + i * 4, y - 8, 2.5, F, '#b9a0c8');
      ell(R, x - 2, y - 17, 8, 3, P.steelD); ell(R, x - 2, y - 17.5, 7.5, 3, P.steelL); ell(R, x - 2, y - 17.5, 6, 2.5, '#e8a33a'); R(x - 2, y - 20, 6.5, 2.5, P.steelL); for (const [a, b] of [[-6, -18], [-3, -16.5], [0, -17], [2, -16]]) R(x + a, y + b, 1.5, 1, P.red2);
      bottleAt(R, x + 9, y - 15); R(x - 12, y - 18, 3, 4, '#bfe8ff'); R(x - 12, y - 16, 3, 2, P.red3); R(x - 12, y - 18, F, 4, '#ffffff'); return;
    }
    // round table
    ell(R, x, y - 1, 6, 1.5, P.w1); ell(R, x, y - 1.5, 5.5, 1, P.w4); R(x - 1.5, y - 14, 3, 12.5, P.w3); R(x - 1.5, y - 14, F, 12.5, P.w5); R(x + 1, y - 14, F, 12.5, P.w1);
    ell(R, x, y - 15, 13, 4.5, P.w1); ell(R, x, y - 16, 13, 4.5, P.w3); ell(R, x, y - 17, 13, 4.5, P.w5); ell(R, x, y - 17, 12, 3.8, t.k === 2 ? '#a5622f' : '#c47d42'); R(x - 8, y - 18.5, 9, F, P.w6); R(x - 2, y - 15.5, 10, F, P.w4); R(x - 5, y - 21, 10, F, P.w6);
    if (t.k === 2) { // tea for two, one cup untouched
      ell(R, x - 1, y - 17, 3.5, 2.5, '#4d62b0'); R(x - 4.5, y - 21, 7, 4, '#6d82d4'); R(x - 4, y - 21.5, 6, F, '#a8b8f4'); R(x - 2, y - 23, 2, 1.5, P.gold); R(x + 2.5, y - 20.5, 2, 1.5, '#6d82d4'); R(x - 6, y - 20.5, 1.5, 2.5, '#4d62b0');
      for (const a of [-10, 6.5]) { ell(R, x + a + 1.5, y - 15.5, 2.5, 1, P.steelL); R(x + a, y - 18, 3, 2, '#ffffff'); R(x + a, y - 18, 3, F, '#c07a3a'); }
      return;
    }
    mugAt(R, x - 10, y - 16); bottleAt(R, x + 6.5, y - 17); ell(R, x - F, y - 17, 3, 1.5, P.red1); ell(R, x - F, y - 17.5, 2.5, 1, P.red3); R(x - 2, y - 22, 3, 4.5, '#fff0d0'); R(x, y - 22, 1, 4.5, '#e0b890');          // candle: its flame is drawn live
  }
  function drawBarrel(g, t) {
    const R = pen(g), x = t.x, y = t.y, C = [P.w2, P.w3, P.w4, P.w5, P.w4, P.w4, P.w3, P.w3, P.w2];
    ell(R, x, y, 12, 2.5, P.dark); C.forEach((c, i) => { R(x - 9 + i * 2, y - 17, 2, 17, c); R(x - 7.5 + i * 2, y - 17, F, 17, P.w1); }); R(x - 10, y - 12, 1, 7, P.w2); R(x + 9, y - 12, 1, 7, P.w1);
    for (const b of [-15, -5]) { R(x - 9.5, y + b, 19, 2, P.steelD); R(x - 9.5, y + b, 19, F, P.steelL); }
    ell(R, x, y - 17.5, 11, 3.5, P.w2); ell(R, x, y - 19, 11, 3.5, P.w5); ell(R, x, y - 19, 9.5, 2.5, P.w6); R(x - 6, y - 19.5, 11, F, P.w5); R(x - 4, y - 18, 9, F, P.w5);
    mugAt(R, x - 6, y - 18.5); ell(R, x + 4, y - 19, 4, 1.5, P.steelL); for (const [a, b] of [[1.5, -20.5], [3, -21], [4.5, -20.5], [6, -21]]) R(x + a, y + b, 1.5, 1, '#d9a860');   // peanuts
  }
  function drawPlant(g, p) {
    const R = pen(g), x = p.x, y = p.y, G = ['#1f6b43', '#2e8b57', '#45b070'];
    ell(R, x, y, 8, 2.5, P.dark); R(x - 5, y - 9, 10, 9, '#a5553a'); R(x - 4, y - 8, 1, 7, '#d08058'); R(x + 3, y - 8, 2, 8, '#6e3428'); R(x - 5, y - 12, 10, 1, P.w0); R(x - 6, y - 11, 12, 3, '#c26a48'); R(x - 6, y - 11, 12, F, '#f0a070');
    if (p.k) { // tall pointed leaves
      for (const [dx, h, lean, c] of [[-3, 18, -0.5, 0], [3, 19, 0.5, 0], [-1, 26, -0.15, 1], [1.5, 23, 0.25, 1], [-4, 12, -0.8, 2], [0, 15, 0, 2], [4, 12, 0.8, 2]])
        for (let k = 0; k < h; k++) { const w = k > h - 4 ? 1 : 2.5, a = rf(x + dx + lean * k * k / 22); R(a - 1, y - 12 - k, w, 1, G[c]); R(a - 1, y - 12 - k, F, 1, c === 2 ? '#9fe8b0' : G[c + 1]); }
    } else { // big round leaves
      for (const [dx, dy, s, c] of [[-8, -20, 4, 0], [8, -19, 4, 0], [0, -30, 4.5, 0], [-6, -26, 4.5, 1], [6, -25, 4.5, 1], [-3, -17, 4, 1], [4, -16, 4, 2], [0, -23, 4.5, 2], [-9, -14, 3, 2], [9, -13, 3, 1]]) {
        R(rf(x + dx * 0.4), rf(y + dy * 0.7), F, 5, '#174a30'); ell(R, x + dx, y + dy, s, s * 0.75, G[c]); R(rf(x + dx - s * 0.6), rf(y + dy - s * 0.4), rf(s), F, '#9fe8b0'); R(x + dx - F, rf(y + dy - s * 0.4), F, rf(s), '#174a30');
      }
    }
  }
  function drawPool(g) {
    const R = pen(g), p = POOL, r = rng(3);
    R(p.x + 2, p.y + p.h + 8, p.w - 2, 4, P.dark);
    for (const lx of [3, p.w - 11]) { R(p.x + lx, p.y + p.h, 8, 10, P.w2); R(p.x + lx, p.y + p.h, 1, 10, P.w5); R(p.x + lx, p.y + p.h + 7, 8, 1, P.br2); }
    R(p.x, p.y, p.w, p.h, P.w4); R(p.x, p.y, p.w, 1, P.w7); R(p.x, p.y, 1, p.h, P.w6); R(p.x, p.y + p.h - 5, p.w, 5, P.w2); R(p.x, p.y + p.h - 5, p.w, F, P.w5); R(p.x, p.y + p.h - F, p.w, F, P.w0);
    for (const dx of [14, 28, 56, 70]) { R(p.x + dx, p.y + 1.5, 1, 1, P.paper); R(p.x + dx, p.y + p.h - 6.5, 1, 1, P.paper); }
    R(p.x + 4, p.y + 3, p.w - 8, p.h - 10, '#14583a'); R(p.x + 5, p.y + 4, p.w - 10, p.h - 12, '#23895a'); R(p.x + 5, p.y + 4, p.w - 10, 1.5, '#17633f'); R(p.x + 12, p.y + 8, p.w - 24, 13, '#2a9664'); R(p.x + 24, p.y + 4, F, p.h - 12, '#5fc090');
    for (let i = 0; i < 40; i++) R(rf(p.x + 6 + r() * (p.w - 13)), rf(p.y + 6 + r() * (p.h - 16)), F, F, '#2f9f6c');
    for (const [a, b] of [[3, 2.5], [p.w / 2 - 2, 2], [p.w - 7, 2.5], [3, p.h - 10], [p.w / 2 - 2, p.h - 9.5], [p.w - 7, p.h - 10]]) { R(p.x + a, p.y + b, 4, 4, P.ink); R(p.x + a, p.y + b + 3.5, 4, F, P.br2); }
    for (const [bx, by, c] of [[22, 12, '#ffffff'], [52, 9, '#f1c40f'], [56, 13, '#c0392b'], [60, 10, '#2f7fd0'], [54, 18, '#22202c'], [63, 16, '#8e44ad'], [47, 14, '#e67e22'], [36, 19, '#ff9ab8']]) { R(p.x + bx, p.y + by + 2.5, 3.5, 1, 'rgba(8,30,20,0.5)'); R(p.x + bx + F, p.y + by, 2, 3, c); R(p.x + bx, p.y + by + F, 3, 2, c); R(p.x + bx + F, p.y + by + F, 1, F, '#ffffff'); }
  }
  function drawPoolLamp(g) { // stained glass, hangs over the table
    const R = pen(g), x = POOL.x + POOL.w / 2;
    for (let k = 0; k < 12; k++) for (const s of [-20, 20]) R(x + s, 176 + k, F, 1, 'rgba(170,170,190,' + (k / 14).toFixed(2) + ')');
    R(x - 26, 188, 52, 2, P.br1); R(x - 26, 188, 52, F, P.br3);
    for (let i = 0; i < 7; i++) { R(x - 28 + i * 8, 190, 8, 7, i % 2 ? '#2a9664' : P.red2); R(x - 28 + i * 8, 190, 7.5, F, i % 2 ? '#8fe0b0' : P.red4); R(x - 20.5 + i * 8, 190, F, 7, P.br1); }
    R(x - 29, 197, 58, 1, P.br2); R(x - 26, 198, 52, 1, '#fff6cc');
  }
  function drawFoos(g) {
    const R = pen(g), f = FOOS;
    R(f.x + 1, f.y + f.h + 5, f.w, 3, P.dark); for (const a of [2, f.w - 6]) { R(f.x + a, f.y + f.h, 4, 7, P.w1); R(f.x + a, f.y + f.h, F, 7, P.w4); }
    R(f.x, f.y - 3, f.w, f.h + 4, '#3f5f8a'); R(f.x, f.y - 3, f.w, 1, '#8fb4e0'); R(f.x, f.y + f.h - 4, f.w, 5, '#2b4366'); R(f.x + 3, f.y, f.w - 6, f.h - 6, '#2a9664'); R(f.x + f.w / 2, f.y, F, f.h - 6, '#c8ffdc'); ell(R, f.x + f.w / 2, f.y + 7, 4, 3, '#37a874');
    for (let i = 0; i < 5; i++) { const x = f.x + 7 + i * 8; R(x, f.y - 6, F, f.h + 8, P.steelL); R(x - F, f.y - 8, 2, 3, P.ink); R(x - F, f.y + f.h + 1, 2, 3, P.ink); for (const d of [2, 8]) { R(x - 1, f.y + d, 3, 2.5, i % 2 ? P.red3 : P.gold); R(x - F, f.y + d + 2.5, 2, 1.5, P.ink); } }
    R(f.x + 20, f.y + 6, 1.5, 1.5, '#ffffff');
  }
  function drawParty(g) { // everyone left; the cake did not
    const R = pen(g), p = PARTY, x = p.x, y = p.y, cx = x + p.w / 2, FL = [P.pink, P.gold, P.cyan, P.mint];
    R(x + 1, y + p.h + 1, p.w - 2, 3, P.dark); R(x + 3, y + 14, 3, 9, P.w1); R(x + p.w - 6, y + 14, 3, 9, P.w1);
    R(x, y - 8, p.w, 14, '#e6dcec'); R(x, y - 8, p.w, F, '#ffffff'); R(x, y + 6, p.w, 10, '#b9a8cc'); R(x, y + 6, p.w, F, '#8f7cab');
    for (let i = 0; i < 12; i++) { R(x + i * 8, y + 7, 1, 9, '#cfc0df'); R(x + i * 8 + 4, y + 7, F, 9, '#8f7cab'); R(x + i * 8 + 1, y + 16, 6, 1, '#b9a8cc'); R(x + i * 8 + 2.5, y + 17, 3, F, '#b9a8cc'); }
    for (let i = 0; i < 8; i++) { const a = x + i * 12 + 2, c = FL[i % 4]; R(a - 2, y + 7.5, 12, F, '#6e5a88'); R(a, y + 8, 6, 2, c); R(a + 1, y + 10, 4, 1, c); R(a + 2.5, y + 11, 1, 1, c); }
    ell(R, cx, y - 1, 14, 3.5, P.steel); ell(R, cx, y - 1.5, 13, 3, P.steelL); R(cx - 10, y - 10, 20, 9, '#8a5140'); R(cx - 10, y - 10, 20, 3, '#ffd9ea'); for (const a of [-10, -5, 0]) R(cx + a, y - 7, 2.5, 2, '#ffd9ea'); R(cx - 10, y - 5, 20, F, '#ffd9ea'); R(cx - 10, y - 10, 20, F, '#ffffff');
    R(cx + 4, y - 10, 6, 9, '#c98a6a'); R(cx + 4, y - 10, 1, 9, '#6e3c30'); R(cx + 5, y - 10, 5, 8, '#e6dcec'); R(cx + 5, y - 2, 5, 1, P.steelL);                       // one slice gone
    for (const a of [-8, -3, 1]) R(cx + a, y - 11.5, 1.5, 1.5, P.red3);
    R(cx - 5.5, y - 16, 1.5, 6, P.cyan); R(cx - 5.5, y - 14.5, 1.5, F, '#ffffff'); R(cx - 5.5, y - 12.5, 1.5, F, '#ffffff');                    // the last candle: live flame at (cx - 5, y - 18)
    for (const [a, c] of [[8, P.pink], [76, P.mint]]) { for (let k = 0; k < 8; k++) R(x + a + 4 - rf(k / 2), y - 11 + k, 1 + k, 1, k % 3 === 2 ? '#ffffff' : c); R(x + a + 3.5, y - 12.5, 2, 1.5, P.gold); }
    R(x + 22, y - 3, 4, 5, '#c8404e'); R(x + 22, y - 3, 4, F, '#ffffff'); R(x + 85, y, 5, 3, '#c8404e'); R(x + 90, y - F, 1, 4, '#ffffff'); ell(R, x + 31, y + 1, 4.5, 2, P.steelL); R(x + 29, y, 3, 1.5, '#8a5140'); bottleAt(R, x + 67, y + 1);
    R(x + 12, y + 0, 10, 5, '#ffffff'); textC(g, 'BYE', x + 17, y + 1, F, P.red2);
  }
  function drawBalloon(g, c) {
    const R = pen(g); ell(R, 6, 7, 5, 6, c); R(3, 3.5, 1.5, 3, mix(c, '#ffffff', 0.65)); R(9, 6, 1, 5, mix(c, P.ink, 0.25)); R(5.5, 13, 1, 1, mix(c, P.ink, 0.3));
    for (let k = 0; k < 14; k++) R(6 + rf(Math.sin(k / 2.2)), 14 + k, F, 1, '#d8cfe6');
  }
  function drawChairs(g) { // chairs are up: closed. Nobody told the guests.
    const R = pen(g), x = CHAIRS.x, y = CHAIRS.y;
    ell(R, x, y + F, 18, 2.5, P.dark); for (const a of [-15, 13]) { R(x + a, y - 13, 2, 13, P.w2); R(x + a, y - 13, F, 13, P.w5); }
    R(x - 18, y - 26, 36, 9, '#c47d42'); R(x - 18, y - 26, 36, F, P.w7); R(x - 14, y - 23, 12, F, P.w6); R(x - 18, y - 17, 36, 3, P.w3); R(x - 18, y - 17, 36, F, P.w6); R(x - 18, y - 14.5, 36, F, P.w0);
    for (const a of [-15, 2]) {
      R(x + a, y - 25, 13, 3.5, P.red2); R(x + a, y - 25, 13, F, P.red4); R(x + a, y - 22, 13, 1, P.red0);
      for (const l of [0, 11]) { R(x + a + l, y - 37, 2, 12, P.w4); R(x + a + l, y - 37, F, 12, P.w6); R(x + a + l + 1.5, y - 37, F, 12, P.w2); } for (const l of [3, 8]) { R(x + a + l, y - 40, 2, 15, P.w3); R(x + a + l, y - 40, F, 15, P.w5); } R(x + a + 2, y - 31, 9, 1.5, P.w3); R(x + a + 2, y - 31, 9, F, P.w5);
    }
    R(x - 8, y - 14, 16, 9, P.paper); R(x - 8, y - 14, 16, F, '#ffffff'); textC(g, 'CLOSED', x, y - 12.5, F, P.red1); textC(g, 'SORTA', x, y - 8.5, F, P.red1);
  }
  function drawBooth(g, b) { // bench
    const R = pen(g), x = b.x, y = b.y, w = b.w;
    R(x - 1, y - 24, w + 2, 24, P.w2); R(x - 1, y - 26, w + 2, 3, P.w4); R(x - 1, y - 26, w + 2, F, P.w7); R(x + 1, y - 22, w - 2, 19, '#1d5a4c');
    for (let i = 0; i < w - 2; i += 6) { R(x + 1 + i, y - 22, 5.5, 18, '#267563'); R(x + 1 + i, y - 22, F, 18, '#4aa88f'); R(x + 1 + i, y - 22, 5.5, F, '#4aa88f'); }
    R(x + 1, y - 22, w - 2, 1, '#7fd8bd');
    for (let j = 0; j < 2; j++) for (let i = 0; i < w - 8; i += 6) { const a = x + 4 + i + j * 3, b = y - 18 + j * 6; if (a > x + w - 4) continue; R(a, b, 1, 1, '#0f3a32'); R(a - F, b - F, 1, F, '#8fe0c8'); for (let k = 1; k < 3; k++) { R(a - k, b + k, F, 1, '#1a5246'); R(a + k + F, b + k, F, 1, '#1a5246'); R(a - k, b - k, F, F, '#3f9a82'); R(a + k + F, b - k, F, F, '#3f9a82'); } }
    R(x, y - 4, w, 6, '#2f8a74'); R(x, y - 4, w, 1, '#7fd8bd'); for (let i = 20; i < w; i += 21) { R(x + i, y - 3, F, 5, '#164a3f'); R(x + i + F, y - 3, F, 5, '#4aa88f'); } for (let i = 6; i < w - 4; i += 7) R(x + i, y - 1.5, 3, F, '#237060'); R(x, y + 1.5, w, F, '#164a3f');
    R(x, y + 2, w, 4, P.w2); R(x, y + 2, w, F, P.w4); R(x, y + 5.5, w, F, P.w0); for (let i = 3; i < w; i += 8) R(x + i, y + 3.5, 1, 1, P.br2);
    R(x - 2, y - 14, 3, 20, P.w4); R(x - 2, y - 14, F, 20, P.w6); R(x - 2, y - 14, 3, F, P.w7); R(x + w - 1, y - 14, 3, 20, P.w3); R(x + w - 1, y - 14, 3, F, P.w6);
  }
  function drawBoothTable(g, b) {
    const R = pen(g), x = b.x + 8, y = b.y + 16, w = b.w - 16;
    ell(R, x + w / 2, y, w / 2, 2.5, P.dark); R(x + w / 2 - 3, y - 8, 6, 8, P.w1); R(x, y - 15, w, 6, '#c47d42'); R(x, y - 15, w, F, P.w7); R(x + 4, y - 12.5, 16, F, P.w6); R(x, y - 9, w, 3, P.w3); R(x, y - 9, w, F, P.w6); R(x, y - 6.5, w, F, P.w0);
    mugAt(R, x + 6, y - 11); R(x + 33, y - 16, 4, 5, 'rgba(200,230,255,0.7)'); R(x + 33, y - 14, 4, 3, '#c8404e'); R(x + 20, y - 13, 5, 2, P.red3); R(x + 21, y - 15, 3, 2, '#fff3c8');
  }
  function drawArmchair(g, c) {
    const R = pen(g), x = c.x, y = c.y;
    ell(R, x, y, 15, 3, P.dark);
    R(x - 10, y - 28, 20, 2, '#b0683a'); R(x - 11, y - 27, 22, 25, '#8a4c30'); R(x - 10, y - 28, 20, F, '#f0b878'); R(x - 11, y - 27, F, 14, '#d08a50'); R(x + 10.5, y - 27, F, 14, '#5a2c2c');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - (j & 1); i++) { const a = x - 8 + i * 5 + (j & 1) * 2.5, b = y - 24 + j * 4; R(a, b, 1, 1, '#4a2028'); R(a - F, b - F, 1, F, '#e0a060'); R(a - 1.5, b + 1, 1, F, '#6e3a2c'); R(a + 1.5, b + 1, 1, F, '#6e3a2c'); R(a - 1.5, b - 1.5, 1, F, '#a8643c'); R(a + 1.5, b - 1.5, 1, F, '#a8643c'); }
    R(x - 9, y - 13, 18, 7, '#b86e3c'); R(x - 9, y - 13, 18, 1, '#f0b878'); R(x - 5, y - 10, 4, F, '#8a4c30'); R(x + 1, y - 9, 5, F, '#8a4c30'); R(x - 9, y - 6.5, 18, F, '#5a2c2c'); R(x - 9, y - 6, 18, 5, '#6e3a2c'); R(x - 9, y - 6, 18, F, '#a8643c');
    for (const a of [-14, 8]) { R(x + a, y - 16, 6, 15, '#96562f'); R(x + a + F, y - 17, 5, 1, '#c8834a'); R(x + a, y - 16, 6, 1.5, '#e0a060'); R(x + a, y - 14.5, F, 13, '#c8834a'); R(x + a + 5, y - 14, 1, 13, '#5a2c2c'); R(x + a + 2, y - 12, 1.5, 1.5, P.br1); R(x + a + 2, y - 12, F, F, P.br3); } for (const a of [-12, 10]) R(x + a, y - 1, 2, 2, P.w0);
  }
  function drawLow(g) { // the chess table: a real board with two armies, readable from across the room
    const R = pen(g), x = LOW.x, y = LOW.y, bx = x - 16, by = y - 24, cw = 4, ch = 2.5;                        // eight by eight squares, 32 x 20 units
    ell(R, x, y + 1, 23, 4, P.dark);
    for (const a of [-18, 15]) { R(x + a, y - 4, 3, 7, P.w1); R(x + a, y - 4, F, 7, P.w5); }
    R(x - 21, y - 28, 42, 27, P.ink); R(x - 20.5, y - 27.5, 41, 25, '#7a4526'); R(x - 20.5, y - 27.5, 41, 1, '#eaa25c'); R(x - 20.5, y - 27.5, F, 25, '#b8703a'); R(x + 20, y - 27.5, F, 25, '#4a2820');
    R(bx - 1, by - 1, 34, 22, '#2c1820');
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) R(bx + i * cw, by + j * ch, cw, ch, (i + j) % 2 ? '#8a5a3a' : '#f3e0b8');
    const man = (i, j, k, w) => { // k: 0 pawn, 1 rook, 2 knight, 3 bishop, 4 queen, 5 king
      const cx = bx + i * cw + cw / 2, cy = by + j * ch + ch - 0.5, c = w ? '#ffffff' : '#2a1d48', e = w ? '#c9b48e' : '#0c0718', hi = w ? '#ffffff' : '#7563a6', h = [3, 4, 4.5, 4.5, 5.5, 6][k];
      R(cx - 1.5, cy - 0.5, 3, 1, e); R(cx - 1, cy - h + 1, 2, h - 1, c); R(cx + 0.5, cy - h + 1, F, h - 1, e); R(cx - 1, cy - h + 1, F, h - 1.5, hi);
      if (k === 0) R(cx - 0.5, cy - h, 1, 1, c); if (k === 1) { R(cx - 1.5, cy - h, 3, 1.5, c); R(cx - 0.5, cy - h, 1, F, e); } if (k === 2) { R(cx - 1.5, cy - h + 0.5, 2.5, 1.5, c); R(cx, cy - h, 1, 1, c); } if (k === 3) { R(cx - 0.5, cy - h, 1, 1.5, c); } if (k === 4) { R(cx - 1.5, cy - h, F, 1.5, P.gold); R(cx - 0.25, cy - h - F, F, 1.5, P.gold); R(cx + 1, cy - h, F, 1.5, P.gold); } if (k === 5) { R(cx - 0.5, cy - h - 1.5, 1, 2.5, P.gold); R(cx - 1.5, cy - h - 0.5, 3, F, P.gold); }
    };
    const back = [1, 2, 3, 4, 5, 3, 2, 1]; for (let i = 0; i < 8; i++) man(i, 0, back[i], false); for (let i = 0; i < 8; i++) man(i, i === 4 ? 3 : 1, 0, false); for (let i = 0; i < 8; i++) man(i, i === 4 ? 4 : 6, 0, true); for (let i = 0; i < 8; i++) man(i, 7, back[i], true);
    R(x - 13, y - 2.5, 26, 7, P.ink); R(x - 12.5, y - 2, 25, 6, '#241236'); R(x - 12.5, y - 2, 25, F, '#8478b8'); textC(g, 'CHESS', x, y - 1.5, 1, P.gold);
  }
  function drawLamp(g, l) { // floor lamp with a fringed shade
    const R = pen(g), x = l.x, y = l.y; ell(R, x, y, 6, 2, P.dark); ell(R, x, y - 1, 4.5, 1.5, P.br1); R(x - F, y - 28, 1, 27, P.br1); R(x - F, y - 28, F, 27, P.br3);
    for (let k = 0; k < 10; k++) { const w = 4 + k * 0.5; R(x - rf(w), y - 39 + k, rf(w) * 2, 1, k < 2 ? '#ffb45a' : '#ffd88a'); R(x - rf(w), y - 39 + k, 1, 1, '#fff0c0'); R(x + rf(w) - 1, y - 39 + k, 1, 1, '#e08a3a'); } for (let i = -8; i < 9; i += 1.5) R(x + i, y - 29, F, 1.5, '#e08a3a'); R(x - 2, y - 37, 3, 6, '#fff6da');
  }
  function railPost(R, x, y) { R(x, y - 17, 3, 18, P.w4); R(x, y - 17, F, 18, P.w6); R(x + 2.5, y - 17, F, 18, P.w1); R(x, y - 19, 3, 2, P.br2); R(x, y - 19, 1, 1, P.br3); }
  function drawRail(g, r) {
    const R = pen(g); for (let x = r.x0 + 5; x < r.x1 - 3; x += 6) { R(x, r.y - 12, 1.5, 12, P.w3); R(x, r.y - 12, F, 12, P.w5); }
    R(r.x0, r.y - 14, r.x1 - r.x0, 2.5, P.w4); R(r.x0, r.y - 14, r.x1 - r.x0, F, P.w7); R(r.x0, r.y - 1, r.x1 - r.x0, 1.5, P.w2); railPost(R, r.x0, r.y); railPost(R, r.x1 - 3, r.y);
  }
  function drawRailV(g, r) {
    const R = pen(g); for (let y = r.y0 + 8; y < r.y1; y += 9) R(r.x - 1, y - 12, 1.5, 12, P.w3);
    R(r.x - 1.5, r.y0 - 14, 2.5, r.y1 - r.y0, P.w4); R(r.x - 1.5, r.y0 - 14, F, r.y1 - r.y0, P.w7); railPost(R, r.x - 2, r.y0); railPost(R, r.x - 2, r.y1);
  }
  function drawSpeaker(g, s) {
    const R = pen(g), x = s.x, y = s.y;
    ell(R, x, y, 9, 2.5, P.dark); R(x - 7, y - 38, 14, 38, '#332c4c'); R(x - 7, y - 38, 14, 1, '#7a7298'); R(x - 7, y - 38, F, 38, '#7a7298'); R(x + 6, y - 38, 1, 38, P.ink);
    for (const [dy, q] of [[-11, 5.5], [-25, 4.5]]) { ell(R, x, y + dy, q, q, P.ink); ell(R, x, y + dy, q - 1, q - 1, '#574e7a'); ell(R, x, y + dy, q - 2.5, q - 2.5, P.ink); } R(x - 3, y - 35, 6, 3, P.ink); R(x - 2, y - 34, 4, 1, P.violet);
  }
  function drawMic(g) { const R = pen(g); R(715.5, 119, 1, 18, P.steel); R(712, 136, 8, 1.5, P.steelD); R(714.5, 116, 3, 3.5, P.ink); R(714.5, 116, 1, 1, P.steelL); }
  function drawCounter(g) {
    const R = pen(g), r = rng(7), x = 285, w = 250;
    R(x, 104, w, 8, P.w5); R(x, 104, w, 1, P.w7); for (let i = 0; i < 34; i++) R(rf(x + 2 + r() * (w - 24)), 105.5 + Math.floor(r() * 10) / 2, 6 + Math.floor(r() * 14), F, r() < 0.6 ? P.w4 : P.w6); R(x, 111, w, 1, P.w3); R(x - 1, 104, 1, 8, P.w4); R(x + w, 104, 1, 8, P.w2);
    R(x + 2, 112, w - 4, 17, P.w3); R(x + 2, 112, w - 4, 1, P.w1);
    for (let i = 0; i < 8; i++) { const a = x + 6 + i * 30; R(a, 114.5, 27, 10, P.w2); R(a, 114.5, 27, F, P.w1); R(a, 124, 27, F, P.w5); R(a + 26.5, 114.5, F, 10, P.w5); R(a + 11, 117, 5, 5, P.w3); R(a + 13, 116, 1, 7, P.w4); R(a + 10, 119, 7, 1, P.w4); }
    R(x + 2, 126, w - 4, 1.5, P.br2); R(x + 2, 126, w - 4, F, P.br3); R(x + 2, 128, w - 4, 1.5, P.w0); for (let i = 0; i < 9; i++) R(x + 8 + i * 29, 125.5, 1.5, 3, P.br1);
    // register, taps, peanuts (the tip jar is drawn live, see drawJar): the raccoon walks behind them
    R(288, 93, 11, 11, P.steelD); R(288, 93, 11, 1, P.steelL); R(289, 88, 9, 5, P.ink); textC(g, '0.00', 293.5, 89.5, F, P.mint); for (let i = 0; i < 6; i++) R(289.5 + (i % 3) * 3, 95.5 + Math.floor(i / 3) * 2.5, 2, 1.5, P.paper); R(288, 101.5, 11, F, P.ink);
    R(352, 97, 18, 2, P.br1); R(352, 97, 18, F, P.br3); R(359, 99, 4, 5, P.br1); R(359, 99, 1, 5, P.br3); for (const [a, c] of [[353, P.red3], [360, P.paper], [367, '#3f7cc4']]) { R(a, 90, 2, 7, c); R(a, 90, F, 7, '#ffffff'); R(a + F, 99, 1, 2, P.steelL); }
    R(488, 101, 9, 3, P.paper); R(488, 101, 9, F, '#ffffff'); for (let i = 0; i < 5; i++) R(489 + i * 1.5, 99.5 + (i % 2) * F, 1.5, 1.5, '#d9a860');
  }

  // ---------- the tip jar: big, glass, half full ----------
  const JAR = { x: 506, y: 77, w: 27, h: 31 };
  const JCOINS = (() => { const r = rng(31), o = []; for (let row = 0; row < 8; row++) for (let i = 0; i < 6; i++) o.push([2 + i * 3.6 + (row % 2) * 1.6 + Math.floor(r() * 2) / 2, 27 - row * 1.5 - (i > 1 && i < 5 ? 1 : 0), r()]); return o; })();
  function drawJar(g, x, y, t, on, drop) {
    const R = pen(g), w = JAR.w, h = JAR.h;
    R(x + 1, y + h - 1, w, 2, 'rgba(10,5,18,0.45)');
    if (on) { R(x - 1, y + 5, w + 2, h - 6, '#ffd23f'); R(x + 1, y - 1, w - 2, 6, '#ffd23f'); R(x + 1, y + h - 1, w - 2, 1, '#ffd23f'); }
    R(x, y + 6, w, h - 8, P.ink); R(x + 1, y + 5, w - 2, h - 5, P.ink); R(x + 2, y, w - 4, 5, P.ink);                           // outline
    R(x + 0.5, y + 6.5, w - 1, h - 9, '#54739a'); R(x + 1.5, y + 5.5, w - 3, h - 6, '#54739a'); R(x + 1.5, y + 6.5, w - 3, 8, '#6f93b8');    // glass
    R(x + 2.5, y + 0.5, w - 5, 4, '#a9c9e2'); R(x + 2.5, y + 0.5, w - 5, 1, '#ffffff'); R(x + 3.5, y + 1.5, w - 7, 1, '#2c3a5c'); R(x + 2.5, y + 4, w - 5, F, '#54739a');
    for (const [cx, cy, q] of JCOINS) { R(x + cx, y + cy, 4, 1.5, q > 0.86 ? '#9a6bff' : q > 0.72 ? '#5be1c8' : '#f2b632'); R(x + cx, y + cy, 4, F, q > 0.86 ? '#d3b8ff' : q > 0.72 ? '#c4fff0' : '#ffe79a'); R(x + cx + 3.5, y + cy + F, F, 1, '#8a5214'); }
    R(x + 8, y + 8.5, 9, 6, '#3d8a5c'); R(x + 8, y + 8.5, 9, F, '#9be0b4'); R(x + 11.5, y + 10, 2, 3, '#9be0b4'); R(x + 15, y + 10.5, 7, 4, '#2f7350'); R(x + 15, y + 10.5, 7, F, '#7cc79a'); // notes
    if (drop > 0) { const k = 1 - drop, cy = y - 22 + k * k * 34; if (cy < y + 12) { R(x + w / 2 - 2, cy, 4, 4, '#c9821e'); R(x + w / 2 - 2, cy, 3.5, 3.5, '#ffd23f'); R(x + w / 2 - 1.5, cy + F, 1, 1.5, '#fff6cf'); } }
    R(x + 1.5, y + 7, 1.5, h - 11, '#d6ecff'); R(x + 3.5, y + 7, F, 5, '#d6ecff'); R(x + w - 2, y + 8, F, h - 13, '#8fb4d6');
    R(x - 0.5, y + 15, w + 1, 10, P.ink); R(x, y + 15.5, w, 9, '#f6ead8'); R(x, y + 24, w, F, '#c9a986'); R(x, y + 15.5, w, F, '#ffffff'); textC(g, 'TIPS', x + w / 2 + F, y + 16.5, 1, '#a52a52');
    const s = (t * 0.55) % 3; if (s < 0.5) { const q = [[4, 9], [21, 27], [17, 1]][Math.floor(t * 0.55 / 3) % 3], a = s < 0.12 || s > 0.38 ? 1 : 2; R(x + q[0] - a + F, y + q[1], a * 2, F * 1, '#ffffff'); R(x + q[0], y + q[1] - a + F, F, a * 2, '#ffffff'); } // a glint
  }

  // ---------- string lights: the cable is baked, the bulbs are live ----------
  const STRINGS = [[6, 60], [60, 111], [117, 176], [176, 236], [242, 300], [300, 360], [460, 500], [500, 541], [594, 640]], BULBS = [];
  for (const [a, b] of STRINGS) { const n = Math.round((b - a) / 10); for (let i = 1; i < n; i++) BULBS.push([rf(a + (b - a) * i / n) - F, rf(7.5 + Math.sin(i / n * Math.PI) * 6)]); }

  // ---------- light ----------
  // [x, y, rx, ry, colour, strength]
  const LIGHTS = [
    [340, 96, 84, 86, '#ffd9a0', 0.8], [480, 96, 84, 86, '#ffd9a0', 0.8], [410, 112, 190, 76, '#ffc888', 0.8], [410, 60, 124, 42, '#ffc07a', 0.45], [410, 92, 136, 34, '#ffdca0', 0.75],
    [152, 244, 100, 76, '#ffe9b0', 1.0], [410, 290, 130, 84, '#ffcf90', 1.0], [114, 40, 56, 66, '#ffc680', 0.75], [239, 40, 56, 74, '#ffc680', 0.7], [543, 40, 56, 74, '#ffc680', 0.7], [174, 96, 84, 54, '#ffc680', 0.45],
    [716, 112, 96, 70, '#ffe2c0', 1.0], [34, 104, 54, 46, '#c8ffd8', 0.6], [72, 70, 44, 60, '#8fa8ff', 0.4], [623, 70, 40, 56, '#8fa8ff', 0.35],
    [53, 350, 62, 48, '#ffc07a', 0.8], [167, 350, 62, 48, '#ffc07a', 0.8], [111, 416, 100, 46, '#ffc07a', 0.8], [18, 374, 74, 58, '#ffc66a', 0.8], [203, 424, 74, 58, '#ffc66a', 0.8], [111, 340, 110, 50, '#ffc890', 0.35], [410, 404, 78, 48, '#ffc890', 0.6],
    [267, 226, 64, 50, '#ffd9a0', 0.65], [574, 100, 52, 54, '#9fe0ff', 0.6], [255, 96, 48, 54, '#f0a0ff', 0.6], [670, 332, 186, 140, '#c8b0ff', 0.7]
  ].concat(TABLES.map((t) => [t.x, t.y - 12, 58, 46, '#ffc07a', 0.8]), BARRELS.map((t) => [t.x, t.y - 12, 48, 38, '#ffc07a', 0.65]));
  // coloured spill of neon, screens and the dance floor (added on top of the light)
  const GLOWS = [
    [410, 14, 150, 84, '#ff4fa8', 0.55], [410, 180, 150, 30, '#ff4fa8', 0.1], [410, 116, 170, 34, '#ff4fa8', 0.12], [214, 38, 40, 34, '#38b8ff', 0.42], [205, 112, 50, 24, '#38b8ff', 0.1], [34, 48, 30, 24, '#3dff7a', 0.28], [34, 106, 30, 14, '#3dff7a', 0.12], [255, 76, 34, 44, '#c86bff', 0.26], [255, 118, 42, 20, '#ff6fb5', 0.3],
    [561, 112, 26, 16, '#5be1ff', 0.3], [587, 112, 26, 16, '#ff6fb5', 0.28], [722, 34, 64, 24, '#ffb04a', 0.2],
    [670, 332, 170, 122, '#8a5bff', 0.22], [554, 330, 44, 90, '#ff6fb5', 0.2], [786, 330, 40, 90, '#5be1ff', 0.18], [670, 426, 130, 26, '#ff6fb5', 0.2], [670, 240, 120, 24, '#5be1ff', 0.16]
  ].concat(BULBS.map(([x, y]) => [x + F, y + 1, 6, 6, '#ffb45a', 0.45]), TABLES.filter((t) => t.k === 0).map((t) => [t.x, t.y - 22, 16, 12, '#ffa040', 0.22]), [[405, 268, 16, 14, '#ffa040', 0.22]]);
  // lamp cones: [x, top, half width at the top, bottom, half width at the bottom, colour, strength]
  const CONES = [[340.5, 22, 5, 104, 32, '#ffe0a0', 0.26], [480.5, 22, 5, 104, 32, '#ffe0a0', 0.26], [716, 42, 3, 138, 25, '#fff0d0', 0.3]];
  const STEPS = 6;                                          // few, clean steps; the only dither in the room is this one, on the art pixel
  function gather(list, into) { // sum of all lamps, one value per unit; every lamp only touches its own box
    const n = W * H, { t, r, g, b } = into || { t: new Float32Array(n), r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n) };
    for (const [lx, ly, rx, ry, col, s] of list) {
      const c = hx(col), cr = c[0] / 255, cg = c[1] / 255, cb = c[2] / 255, x0 = Math.max(0, Math.floor(lx - rx)), x1 = Math.min(W, Math.ceil(lx + rx)), y1 = Math.min(H, Math.ceil(ly + ry));
      for (let y = Math.max(0, Math.floor(ly - ry)); y < y1; y++) {
        const o = (y + F - ly) / ry, oo = o * o;
        for (let x = x0, k = y * W + x0; x < x1; x++, k++) { const p = (x + F - lx) / rx, q = p * p + oo; if (q >= 1) continue; const v = (1 - q) * (1 - q * 0.35) * s; t[k] += v; r[k] += cr * v; g[k] += cg * v; b[k] += cb * v; }
      }
    }
    return { t, r, g, b };
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  // x, y in art pixels. Flat steps, and a dithered edge between two steps
  function quant(v, x, y) { if (v >= 1) return 1; const f = v * STEPS, n = f | 0, e = (f - n - 0.7) / 0.3; return (e > BAYER[(y & 3) * 4 + (x & 3)] ? n + 1 : n) / STEPS; }
  function pixels(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.id2 = c.getContext('2d').createImageData(w, h); c.px = c.id2.data; return c; }
  const PX = W * K, PY = H * K;
  // the maps are filled in bands of rows, so a slow phone never stops for long
  function shadeRows(c, L, y0, y1) { // multiply map
    const d = c.px, { t, r, g, b } = L;
    for (let y = y0; y < y1; y++) {
      const wall = y < WALL * K, a0 = wall ? 0.56 : 0.47, a1 = wall ? 0.5 : 0.41, a2 = wall ? 0.82 : 0.68;
      for (let x = 0, k = y * PX * 4; x < PX; x++, k += 4) {
        const i = (y >> 1) * W + (x >> 1), ti = t[i]; let u = 0; if (ti) u = quant(ti, x, y) / ti;
        d[k] = 255 * (a0 + (1.02 - a0) * u * r[i]); d[k + 1] = 255 * (a1 + (1.02 - a1) * u * g[i]); d[k + 2] = 255 * (a2 + (1 - a2) * u * b[i]); d[k + 3] = 255;
      }
    }
  }
  function glowRows(c, G, y0, y1) { // added colour
    const d = c.px, { t, r, g, b } = G;
    for (let y = y0; y < y1; y++) for (let x = 0, k = y * PX * 4; x < PX; x++, k += 4) { const i = (y >> 1) * W + (x >> 1), ti = t[i]; if (ti < 0.01) continue; const m = 255 / ti; d[k] = m * r[i]; d[k + 1] = m * g[i]; d[k + 2] = m * b[i]; d[k + 3] = 148 * quant(ti * 1.7, x, y); }
  }
  // a veil over the people: violet night away from the lamps, the colour of the nearest lamp or neon close to it
  function veilRows(c, L, G, y0, y1) {
    const d = c.px;
    for (let y = Math.max(y0, 64 * K); y < y1; y++) for (let x = 0, k = y * PX * 4; x < PX; x++, k += 4) {
      const i = (y >> 1) * W + (x >> 1), t = L.t[i], gl = G.t[i], q = quant(gl * 1.7, x, y);
      if (q > 0.1) { const m = 255 / gl; d[k] = m * G.r[i]; d[k + 1] = m * G.g[i]; d[k + 2] = m * G.b[i]; d[k + 3] = 70 * q; continue; }
      const v = quant(t, x, y); if (v > 0.8) { const m = 255 / t; d[k] = m * L.r[i]; d[k + 1] = m * L.g[i]; d[k + 2] = m * L.b[i]; d[k + 3] = 14; } else { d[k] = 34; d[k + 1] = 16; d[k + 2] = 84; d[k + 3] = 66 * (1 - v); }
    }
  }
  function addCones(G) {
    for (const [cx, y0, w0, y1, w1, col, s] of CONES) { const c = hx(col); for (let y = y0; y < y1; y++) { const p = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * p; for (let x = Math.floor(cx - w); x < cx + w; x++) { const v = s * (1 - Math.abs(x + F - cx) / w * 0.55) * (1 - p * 0.75), i = y * W + x; G.t[i] += v; G.r[i] += c[0] / 255 * v; G.g[i] += c[1] / 255 * v; G.b[i] += c[2] / 255 * v; } } }
    return G;
  }
  // the big opaque room: two blends, done once
  function litRoom(c, light) {
    const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = 'multiply'; g.drawImage(light.shade, 0, 0);
    g.globalCompositeOperation = 'lighter'; g.drawImage(light.glow, 0, 0); g.globalCompositeOperation = 'source-over'; return c;
  }
  // a small piece: pixel by pixel, so soft shadows stay dark (a 'multiply' blend would turn them grey)
  function lit(c, x0, y0, light) {
    const w = c.width, h = c.height, id = c.getContext('2d').getImageData(0, 0, w, h), d = id.data, s = light.shade.px, l = light.glow.px;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = (j * w + i) * 4; if (!d[k + 3]) continue;
      const m = (Math.max(0, Math.min(PY - 1, y0 * K + j)) * PX + Math.max(0, Math.min(PX - 1, x0 * K + i))) * 4, a = d[k + 3] === 255 ? l[m + 3] / 255 : 0;
      for (let n = 0; n < 3; n++) d[k + n] = d[k + n] * s[m + n] / 255 + l[m + n] * a;
    }
    const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').putImageData(id, 0, 0); return o;   // a fresh canvas: the one we read from may live on the CPU
  }
  function make(w, h, fn, x0, y0, cpu) { const c = document.createElement('canvas'); c.width = Math.ceil(w * K); c.height = Math.ceil(h * K); const g = c.getContext('2d', cpu ? { willReadFrequently: true } : undefined); g.scale(K, K); g.translate(-(x0 || 0), -(y0 || 0)); fn(g); return c; }

  // ---------- moving light, all prerendered ----------
  const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]];
  function neonSign(t, s, c, w, h, deadAt) { // tube, bright core, dark rim: solid pixels only. deadAt = index of the letter that is off, -1 = all off
    return make(w, h, (g) => {
      let x = rf(w / 2 - textW(t, s) / 2); const y = rf(h / 2 - 2.5 * s);
      [...t].forEach((ch, i) => {
        const off = i === deadAt || deadAt === -1;
        for (const [ox, oy] of DIRS) text(g, ch, x + ox, y + oy, s, mix(c, '#1a0a3a', off ? 0.88 : 0.72));
        for (const [ox, oy] of DIRS) text(g, ch, x + ox * F, y + oy * F, s, off ? mix(c, '#1a0a3a', 0.8) : c);
        text(g, ch, x, y, s, off ? mix(c, '#1a0a3a', 0.62) : mix(c, '#ffffff', 0.62));
        x += textW(ch, s) + s;
      });
    });
  }
  // dance floor: six pictures of a wave that runs outwards, one per beat
  function danceFrames() {
    const D = DANCE, hue = [P.pink, P.violet, P.cyan], out = [];
    for (let f = 0; f < 6; f++) out.push(make(D.w, D.h, (g) => {
      const R = pen(g);
      for (let j = 0; j < D.rows; j++) for (let i = 0; i < D.cols; i++) {
        const x = i * D.tw, y = j * D.th, d = Math.round(Math.hypot((i - 4.5) * 1.1, j - 4.5)), ph = (d - f + 12) % 6, on = ph === 0 ? 1 : ph === 1 ? 0.62 : ph === 5 ? 0.4 : ph === 2 ? 0.26 : 0.14, c = mix('#25175a', hue[(d + (f >> 1)) % 3], on * 0.8);
        R(x, y, D.tw, D.th, '#0d0818'); R(x + F, y + F, D.tw - 1, D.th - 1, c); R(x + F, y + F, D.tw - 1, F, mix(c, '#ffffff', 0.28)); R(x + F, y + F, F, D.th - 1, mix(c, '#ffffff', 0.18)); R(x + F, y + D.th - 1, D.tw - 1, F, mix(c, P.ink, 0.5));
        if (on > 0.4) { R(x + 3, y + 2.5, D.tw - 6, D.th - 5, mix(c, '#ffffff', 0.14 * on)); R(x + 6, y + 4.5, D.tw - 12, D.th - 9, mix(c, '#ffffff', 0.34 * on)); } R(x + 2.5, y + 2, 4, F, mix(c, '#ffffff', 0.4)); R(x + 2.5, y + 2, F, 2, mix(c, '#ffffff', 0.4));
      }
      const cx = D.w / 2, cy = D.h / 2, lit1 = f & 1;
      for (let k = 0; k < 26; k += 1) { const w = Math.max(1, rf((26 - k) * (26 - k) / 26)); R(cx - w, cy - k, w * 2, 1, '#1a0f3a'); R(cx - w, cy + k - 1, w * 2, 1, '#1a0f3a'); }
      for (let k = 0; k < 23; k += 1) { const w = Math.max(1, rf((23 - k) * (23 - k) / 23)); R(cx - w, cy - k, w * 2, 1, lit1 ? P.gold : P.pink); R(cx - w, cy + k - 1, w * 2, 1, lit1 ? '#f0a83a' : '#d04a94'); }
      ell(R, cx, cy, 11, 8, '#1a0f3a'); ell(R, cx, cy, 10, 7, lit1 ? P.pinkD : '#3a2468'); textC(g, 'SH', cx, cy - 5, 2, P.br3);
    }));
    return out;
  }
  // light beams from the mirror ball: 8 pictures, 1 pixel per unit
  const BALL = { x: 670, y: 218 }, BEAM = { x: 540, y: 206, w: 258, h: 214, n: 6 };
  function beamFrame(f) {
    const c = pixels(BEAM.w * K, BEAM.h * K), d = c.px, ox = (BALL.x - BEAM.x) * K, oy = (BALL.y - BEAM.y) * K, cols = [P.pink, P.cyan, P.gold, P.violet].map(hx);
    for (let b = 0; b < 4; b++) {
      const m = Math.tan(-0.95 + b * 0.63 + Math.sin(f / BEAM.n * 6.283 + b * 1.7) * 0.24), q = Math.hypot(m, 1), col = cols[b];
      for (let y = oy + 10; y < BEAM.h * K; y++) {
        const dy = y - oy, cx = ox + m * dy, w = dy * q * q * 0.075, far = 1 - dy * q / 470; if (far <= 0) break;
        for (let x = Math.max(0, Math.floor(cx - w)); x < Math.min(BEAM.w * K, cx + w); x++) { if ((1 - Math.abs(x - cx) / w) * 0.9 * far + 0.06 < BAYER[(y & 3) * 4 + (x & 3)]) continue; const k = (y * BEAM.w * K + x) * 4; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 104; }
      }
    }
    return seal(c);
  }
  const seal = (c) => { c.getContext('2d').putImageData(c.id2, 0, 0); c.id2 = null; return c; };
  const ballFrames = () => [0, 1, 2, 3].map((f) => make(15, 40, (g) => {
    const R = pen(g); for (let k = 0; k < 24; k++) R(7, k, F, 1, 'rgba(190,190,210,' + (k / 26).toFixed(2) + ')'); R(6, 23, 3, 2, P.steelD); ell(R, 7.5, 32, 7, 7, '#5c5f78');
    for (let y = -6; y < 6; y += 2) { const w = Math.sqrt(Math.max(0, 42 - (y + 1) * (y + 1))); for (let x = -6; x < 6; x += 2) if (Math.abs(x + 1) < w) { const k = (x + y + f * 2 + 40) % 8; R(7.5 + x, 32 + y, 1.5, 1.5, k === 0 ? '#ffffff' : k === 2 ? P.pink : k === 4 ? P.cyan : '#9a9eba'); } }
    R(4, 27, 2, 1, '#ffffff');
  }));
  // a tumbleweed, for the emptiest bar in town
  const weedFrames = () => [0, 1, 2, 3].map((f) => make(14, 14, (g) => {
    const R = pen(g); ell(R, 7, 7, 6, 6, 'rgba(60,36,24,0.55)');
    for (let i = 0; i < 46; i++) { const a = i * 2.4 + f * 1.57, d = 2 + (i * 7 % 10) / 10 * 4; R(rf(7 + Math.cos(a) * d), rf(7 + Math.sin(a) * d), i % 3 ? 1.5 : F, i % 3 ? F : 1.5, ['#c89a5a', '#8f6438', '#e6c084'][i % 3]); }
  }));
  const spot = (c) => make(16, 7, (g) => { const R = pen(g); for (let y = 0; y < 14; y++) for (let x = 0; x < 32; x++) { const q = ((x - 15.5) / 16) ** 2 + ((y - 6.5) / 7) ** 2; if (q < 1 && (q < 0.35 || ((x + y) & 1))) R(x * F, y * F, F, F, c); } });

  // ---------- emotes: 9 x 8 unit bubbles in one strip ----------
  const EMOTES = ['heart', 'note', 'beer', 'zzz', 'wow', 'laugh', 'dots', 'gm', 'hi'];
  const EMO = {
    heart: ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'], note: ['..ppp', '..p.p', '..p..', 'ppp..', 'ppp..'], beer: ['www..', 'yyyy.', 'yyy.y', 'yyyy.', 'yyy..'], zzz: ['bbb..', '..b..', '.bbbb', 'bb.b.', '...bb'],
    wow: ['..r..', '..r..', '..r..', '.....', '..r..'], laugh: ['yyyyy', 'ykyky', 'yyyyy', 'ykkky', '.yyy.'], dots: ['.....', '.....', 'b.b.b', '.....', '.....']
  };
  const emoteStrip = () => make(EMOTES.length * 10, 9, (g) => {
    const R = pen(g), C = { r: '#e8405a', p: '#8a4ad0', w: '#d8cfc0', y: '#f1a82a', b: '#3f6fd0', k: '#2a1a10' };
    EMOTES.forEach((e, i) => {
      const x = i * 10; R(x + F, 0, 9, 7, P.ink); R(x, F, 10, 6, P.ink); R(x + 3, 7, 3, 1, P.ink); R(x + 3.5, 8, 2, F, P.ink); R(x + 1, F, 8, 6, '#fff8ea'); R(x + F, 1, 9, 5, '#fff8ea'); R(x + 3.5, 6, 2, 1.5, '#fff8ea');
      if (EMO[e]) EMO[e].forEach((row, j) => [...row].forEach((ch, k) => { if (C[ch]) R(x + 2.5 + k, 1 + j, 1, 1, C[ch]); })); else textC(g, e.toUpperCase(), x + 5, e === 'hi' ? 1 : 2.5, e === 'hi' ? 1 : F, P.red2);
    });
  });

  // ---------- build everything once, in slices: the page stays alive while a slow phone paints the room ----------
  function* build() {
    const lamps = gather(LIGHTS.slice(0, 18)); yield;
    gather(LIGHTS.slice(18), lamps); yield;
    const neon = addCones(gather(GLOWS)), light = { shade: pixels(PX, PY), glow: pixels(PX, PY) }, veil = pixels(PX, PY); yield;
    for (let y = 0; y < PY; y += 150) { shadeRows(light.shade, lamps, y, y + 150); yield; glowRows(light.glow, neon, y, y + 150); veilRows(veil, lamps, neon, y, y + 150); yield; }
    for (const c of [light.shade, light.glow, veil]) { const keep = c.px; seal(c); c.px = keep; yield; } veil.px = null;
    const raw = make(W, H, (g) => {
      drawFloor(g); rug(g, 88, 216, 128, 70, ['#5a1f30', '#7d2c40', '#d08a6a', P.paperD]); roundRug(g, 410, 300, 92, 40); rug(g, 292, 362, 64, 36, ['#1d5a4c', '#267563', '#6cc9ae', P.paperD]); rug(g, 464, 362, 64, 36, ['#5a1f30', '#7d2c40', '#d08a6a', P.paperD]); rug(g, 578, 186, 56, 34, ['#3a2468', '#513391', '#a57bff', P.paperD]); drawLounge(g); drawDanceFrame(g); drawLeftovers(g);
    });
    yield;
    { const g = raw.getContext('2d');
      drawWall(g); drawWindow(g, WIN[0], true); drawWindow(g, WIN[1], false); drawDoor(g); drawWallThings(g); drawSofa(g); drawBackBar(g); drawJukebox(g, JUKE); drawArcade(g, ARCADES[0], '#3f5f9a', 'PONG'); drawArcade(g, ARCADES[1], '#8a3a78', 'WAIT'); drawStage(g);
      for (const [a, b] of STRINGS) for (let x = a; x < b; x += F) pen(g)(x, rf(7 + Math.sin((x - a) / (b - a) * Math.PI) * 6), F, F, '#0e0818');
      for (const [x, y] of BULBS) { pen(g)(x, y, 1, 1.5, '#fff0c0'); }
    }
    yield;
    const S = { bg: litRoom(raw, light), veil, pieces: [] };
    yield;
    const add = (y, x, y0, w, h, fn) => S.pieces.push({ y, x, y0, w, h, fn });
    for (const t of TABLES) add(t.y, t.x - 15, t.y - 34, 30, 38, (g) => drawTable(g, t));
    for (const t of BARRELS) add(t.y, t.x - 12, t.y - 28, 24, 32, (g) => drawBarrel(g, t));
    for (const p of PLANTS) add(p.y, p.x - 15, p.y - 40, 30, 44, (g) => drawPlant(g, p));
    for (const s of SPEAKERS) add(s.y, s.x - 10, s.y - 40, 20, 44, (g) => drawSpeaker(g, s));
    add(POOL.y + POOL.h, POOL.x - 2, POOL.y - 2, POOL.w + 4, POOL.h + 16, drawPool); add(POOL.y + POOL.h + 1, POOL.x + POOL.w / 2 - 30, 176, 60, 24, drawPoolLamp);
    add(FOOS.y + FOOS.h, FOOS.x - 2, FOOS.y - 10, FOOS.w + 4, FOOS.h + 20, drawFoos); add(PARTY.y + PARTY.h, PARTY.x - 1, PARTY.y - 18, PARTY.w + 2, PARTY.h + 24, drawParty); add(CHAIRS.y, CHAIRS.x - 20, CHAIRS.y - 40, 40, 44, drawChairs);
    for (const b of BOOTHS) { add(b.y, b.x - 3, b.y - 28, b.w + 6, 36, (g) => drawBooth(g, b)); add(b.y + 16, b.x, b.y - 8, b.w, 28, (g) => drawBoothTable(g, b)); }
    for (const c of ARMCHAIRS) add(c.y, c.x - 16, c.y - 28, 32, 32, (g) => drawArmchair(g, c));
    add(LOW.y, LOW.x - 24, LOW.y - 32, 48, 40, drawLow);
    for (const r of RAILS) add(r.y, r.x0 - 1, r.y - 20, r.x1 - r.x0 + 2, 22, (g) => drawRail(g, r));
    for (const r of RAILV) add(r.y1, r.x - 3, r.y0 - 20, 6, r.y1 - r.y0 + 22, (g) => drawRailV(g, r));
    for (const l of LAMPS) add(l.y, l.x - 10, l.y - 42, 20, 46, (g) => drawLamp(g, l));
    add(138, 708, 106, 16, 34, drawMic);
    for (let i = 0; i < S.pieces.length; i++) { const p = S.pieces[i]; p.img = lit(make(p.w, p.h, p.fn, p.x, p.y0, true), p.x, p.y0, light); p.fn = null; if (i % 6 === 5) yield; }
    yield;
    S.counter = { x: 280, y: 84, w: 262, h: 48, img: lit(make(262, 48, drawCounter, 280, 84, true), 280, 84, light) };
    for (const [x, y, c] of [[352, 252, P.pink], [456, 247, P.cyan]]) S.pieces.push({ y: PARTY.y + PARTY.h + 0.2, x, y0: y, w: 12, h: 28, bob: true, img: make(12, 28, (g) => drawBalloon(g, c)) });
    S.weed = weedFrames();
    // all furniture on one sheet
    { let x = 0, y = 0, row = 0; const w = 512, ps = S.pieces.slice().sort((a, b) => b.h - a.h); for (const p of ps) { const pw = p.w * K, ph = p.h * K; if (x + pw > w) { x = 0; y += row; row = 0; } p.sx = x; p.sy0 = y; x += pw; row = Math.max(row, ph); }
      const c = document.createElement('canvas'); c.width = w; c.height = y + row; const g = c.getContext('2d'); for (const p of ps) { g.drawImage(p.img, p.sx, p.sy0); p.img = c; } }
    yield;
    S.dance = danceFrames(); yield;
    S.beams = []; for (let f = 0; f < BEAM.n; f++) { S.beams.push(beamFrame(f)); yield; }
    S.ball = ballFrames(); S.spots = [P.pink, P.cyan, P.gold, P.mint].map(spot);
    S.neon = { on: neonSign('STILL HERE', 2, P.pink, 96, 20), off: neonSign('STILL HERE', 2, P.pink, 96, 20, 2), gm: neonSign('GM', 2, P.cyan, 30, 20), gm0: neonSign('GM', 2, P.cyan, 30, 20, -1) };
    S.emotes = emoteStrip(); light.shade.px = light.glow.px = null; light.shade.width = light.glow.width = 1;       // the maps are baked in: give the memory back
    return S;
  }

  window.Scene = { build, JAR, drawJar, text, textC, textW, P, DANCE, POOL, FOOS, TABLES, BARRELS, BLOCKS, SPOTS, WIN, JUKE, ARCADES, SPEAKERS, PARTY, LOW, BALL, BEAM, BULBS, EMOTES, ell, pen, rf, mix, make, FONT };
})();

/* Still Here: the pixel bar. Everything is drawn in code, no image files.
   Layout is in 800 x 450 units; the world is rendered at 2 pixels per unit (1600 x 900) for finer detail.
   A camera shows it scaled (zoom in/out, drag to move). Each guest is a real registered person;
   the look is generated from the nick. Guests walk around obstacles, order beer and drink it. */
(function () {
  'use strict';
  const W = 800, H = 450, K = 2, WALL = 96;
  // touch screens: the bar on the page is a live preview; one tap opens the room (no fighting with page scroll)
  const COARSE = window.matchMedia ? matchMedia('(hover: none) and (pointer: coarse)') : { matches: false };
  const FIT = window.matchMedia ? matchMedia('(min-width: 1024px) and (orientation: landscape)') : { matches: false };   // the same query as the letterbox in style.css
  const REDUCED = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const { JAR, drawJar } = window.Scene;

  // ---------- helpers ----------
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f < 1) { r *= f; g *= f; b *= f; } else { r += (255 - r) * (f - 1); g += (255 - g) * (f - 1); b += (255 - b) * (f - 1); }
    return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b)).toString(16).slice(1);
  }
  const half = (v) => Math.round(v * K) / K;
  let SC = K;                                        // screen pixels per unit right now
  const snap = (v) => Math.round(v * SC) / SC;

  // pixel grid with automatic 1px dark outline
  function Grid(w, h) { this.w = w; this.h = h; this.p = new Array(w * h).fill(null); }
  Grid.prototype.set = function (x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; };
  Grid.prototype.get = function (x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.p[y * this.w + x] : null; };
  Grid.prototype.rect = function (x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); };
  Grid.prototype.outline = function (c) {
    const o = this.p.slice(), w = this.w, h = this.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (this.p[y * w + x]) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) o[y * w + x] = c;
    }
    this.p = o;
  };
  const RGBA = new Map();
  function rgba(h) {
    let v = RGBA.get(h);
    if (v === undefined) {
      let r = 0, gr = 0, bl = 0, al = 255;
      const m = /^#([0-9a-f]{6})$/i.exec(h);
      if (m) { const n = parseInt(m[1], 16); r = n >> 16; gr = (n >> 8) & 255; bl = n & 255; }
      else if (h.startsWith('rgba(')) { const q = h.slice(5, -1).split(',').map(Number); r = q[0]; gr = q[1]; bl = q[2]; al = Math.round(q[3] * 255); }
      else { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = h; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; r = d[0]; gr = d[1]; bl = d[2]; al = d[3]; }
      v = ((al << 24) | (bl << 16) | (gr << 8) | r) >>> 0;   // little-endian RGBA
      RGBA.set(h, v);
    }
    return v;
  }
  // writes this grid into a 32-bit pixel buffer of width bw at offset ox
  Grid.prototype.blit = function (u, bw, ox) {
    for (let i = 0; i < this.p.length; i++) { const c = this.p[i]; if (c) u[((i / this.w) | 0) * bw + ox + (i % this.w)] = rgba(c); }
  };
  Grid.prototype.canvas = function () {
    const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
    const id = c.getContext('2d').createImageData(this.w, this.h);
    this.blit(new Uint32Array(id.data.buffer), this.w, 0);
    c.getContext('2d').putImageData(id, 0, 0);
    return c;
  };

  // ---------- people: 34 x 61 px sprites (17 x 30.5 units), feet at row 59 ----------
  const SKIN = ['#f6d2b4', '#eab68c', '#cf9566', '#a8714a', '#7c4e30', '#f2c58a'];
  const HAIR = ['#1d1a1a', '#4a2c17', '#8b5a2b', '#d9b45a', '#b8432f', '#e6e6ea', '#6c5ce7', '#13a88a', '#ff7eb6', '#2f3a8f'];
  const CLOTH = ['#c8434b', '#3f7cc4', '#3e9e6a', '#e0b13e', '#8a5bb8', '#2f9c95', '#d9773a', '#d8d2c4', '#4b5d7e', '#d96a9c', '#4aa8c9', '#8fbf6a', '#2a2733', '#8e2f3a'];
  const PANTS = ['#2a2733', '#34405a', '#3a3a7a', '#5b4234', '#1e2430', '#4d5463', '#33506b', '#43362a'];
  const PARTY = ['#ff6fb5', '#ffd32a', '#00d2ff', '#7bed9f'];
  const OUT = '#0b0717';
  // ---------- people: 34 x 64 px pictures (17 x 32 units); feet at row 59, rows 57-62 also hold the shadow ----------
  // f = [view, legs, armL, armR, body]: view F front, B back, S side (looks right; the engine mirrors it for the left).
  const FRAMES = {
    stand:   ['F', 'stand', 'down', 'down', 0],
    breathe: ['F', 'stand', 'down', 'down', 1],
    blink:   ['F', 'stand', 'down', 'down', 0],
    walk1:   ['F', 'left', 'fwd', 'down', 0],
    walk2:   ['F', 'right', 'down', 'fwd', 0],
    bstand:  ['B', 'stand', 'down', 'down', 0],
    bwalk1:  ['B', 'left', 'fwd', 'down', 0],
    bwalk2:  ['B', 'right', 'down', 'fwd', 0],
    side1:   ['S', 0, 0, 0, 1],
    side2:   ['S', 1, 0, 0, 0],
    side3:   ['S', 2, 0, 0, 1],
    side4:   ['S', 3, 0, 0, 0],
    sitBack: ['B', 'perch', 'elbow', 'elbow', 0],
    sitFront:['F', 'sit', 'lap', 'lap', 0],
    dance1:  ['F', 'knee', 'upout', 'hip', 0, 3],
    dance2:  ['F', 'bend', 'bent', 'bent', 3, -3],
    dance3:  ['F', 'lunge', 'downout', 'upout', 1, -3],
    cheer:   ['F', 'jump', 'upout', 'upout', 0, 0],
    spin:    ['B', 'knee', 'upout', 'upout', 0, 2],
    drink:   ['F', 'stand', 'down', 'drink', 0],
    phone:   ['F', 'stand', 'down', 'phone', 0],
    wave:    ['F', 'stand', 'down', 'wave', 0],
    pool:    ['S', 5, 0, 2, 2],
    front:   ['F', 'stand', 'short', 'short', 0],
    play:    ['B', 'stand', 'short', 'short', 0],
    sing:    ['F', 'stand', 'mic', 'out', 0],
    listen:  ['S', 4, 0, 0, 0],
    talk:    ['S', 4, 0, 1, 1]
  };
  const FN = Object.keys(FRAMES), FI = {}; FN.forEach((f, i) => { FI[f] = i; });
  const PW = 34, PH = 64, FOOT = 59;
  const UW = PW / K, UH = PH / K; // size in units


  // Ready-made characters the guest picks once (face, skin, hair). Clothes colors still come from the nick.
  const PRESETS = {
    m1: { skin: '#f6d2b4', hair: '#4a2c17', hairStyle: 0 },
    m2: { skin: '#7c4e30', hair: '#1d1a1a', hairStyle: 2 },
    m3: { skin: '#cf9566', hair: '#1d1a1a', hairStyle: 1 },
    m4: { skin: '#eab68c', hair: '#b8432f', hairStyle: 0, beard: true },
    m5: { skin: '#a8714a', hair: '#1d1a1a', hairStyle: 4, glasses: true },
    m6: { skin: '#f6d2b4', hair: '#d9b45a', hairStyle: 7 },
    m7: { skin: '#f2c58a', hair: '#ff7eb6', hairStyle: 3 },
    m8: { skin: '#eab68c', hair: '#e6e6ea', hairStyle: 0, beard: true, glasses: true },
    f1: { skin: '#f6d2b4', hair: '#d9b45a', hairStyle: 1 },
    f2: { skin: '#7c4e30', hair: '#1d1a1a', hairStyle: 4 },
    f3: { skin: '#cf9566', hair: '#1d1a1a', hairStyle: 6 },
    f4: { skin: '#f6d2b4', hair: '#b8432f', hairStyle: 8 },
    f5: { skin: '#a8714a', hair: '#4a2c17', hairStyle: 5 },
    f6: { skin: '#eab68c', hair: '#ff7eb6', hairStyle: 1 },
    f7: { skin: '#f2c58a', hair: '#2f3a8f', hairStyle: 8, glasses: true },
    f8: { skin: '#f6d2b4', hair: '#e6e6ea', hairStyle: 1 }
  };
  // look = preset id (m1..m8, f1..f8), or old 'm' / 'f' / null (random from the nick)
  function makeLook(nick, look) { const L = baseLook(nick, look); L.build = [0, 0, 1, 2, 0][hash(nick + '#build') % 5]; return L; }
  function baseLook(nick, look) {
    if (look === 'm' || look === 'f') { const ids = Object.keys(PRESETS).filter((k) => k[0] === look); look = ids[hash(nick + '#look') % ids.length]; }
    const preset = PRESETS[look];
    if (preset) {
      const L = makeLookRandom(nick, look[0]);
      if (look[0] === 'm') for (const k of ['shirt', 'accent', 'jacket']) if (L[k] === '#d96a9c') L[k] = '#3f7cc4'; // no pink clothes for men
      return Object.assign(L, { beard: false, glasses: false, hat: L.hat === 'cap' || L.hat === 'beanie' ? 'none' : L.hat }, preset);
    }
    return makeLookRandom(nick, look);
  }
  function makeLookRandom(nick, look) {
    const r = rng(hash(nick) || 7);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const hr = r();
    const female = look === 'f' || (look !== 'm' && r() < 0.5);
    return {
      female, skin: pick(SKIN), hair: pick(HAIR), shirt: pick(CLOTH), accent: pick(CLOTH), jacket: pick(CLOTH), pants: pick(PANTS),
      hairStyle: female ? pick([1, 1, 5, 6, 8, 8, 4]) : pick([0, 0, 2, 3, 4, 7]),
      top: Math.floor(r() * 5), longSleeve: r() < 0.5,
      hat: hr < 0.2 ? 'party' : hr < 0.32 ? 'cap' : hr < 0.42 ? 'beanie' : hr < 0.49 ? 'phones' : 'none',
      glasses: r() < 0.14, beard: !female && r() < 0.15, skirt: female && r() < 0.5, skirtColor: pick(CLOTH),
      c1: pick(PARTY), c2: pick(PARTY)
    };
  }

  function buildPerson(L, f, asGrid, light = 2) {
    const g = new Grid(PW, PH), [view, legs, armL, armR, b, lean] = FRAMES[f];
    const R = (x, y, w, h, c) => g.rect(x, y, w, h, c), S = (x, y, c) => g.set(x, y, c), X = (x, y) => g.set(x, y, null), U = (y) => y + b;
    const back = view === 'B', side = view === 'S', sit = legs === 'sit' || legs === 'perch';
    // shadows lean to purple, lights to warm cream: the same light as in the room
    const dk = (c, t) => blend(c, '#24104a', t), lt = (c, t) => blend(c, '#ffe9c0', t);
    const skin = L.skin, skinS = dk(skin, 0.22), skinD = dk(skin, 0.4), skinL = lt(skin, 0.3), lip = dk(blend(skin, '#b03040', 0.35), 0.15);
    const hair = L.hair, hairS = dk(hair, 0.35), hairL = lt(hair, 0.28);
    const shirt = L.shirt, shirtS = dk(shirt, 0.32), shirtL = lt(shirt, 0.24);
    const slv = L.top === 2 ? L.jacket : shirt, slvS = dk(slv, 0.34), slvL = lt(slv, 0.2);
    const pants = L.pants, pantsS = dk(pants, 0.4), pantsL = lt(pants, 0.18);
    const shoe = L.shoe || '#3a2c26', shoeL = lt(shoe, 0.3), sole = '#d8d0c2';
    const skirt = L.skirt ? L.skirtColor : null, skirtS = skirt && dk(skirt, 0.34);
    const legC = skirt ? skin : pants, legS = skirt ? skinS : pantsS, legL = skirt ? skinL : pantsL;

    // ---- legs ----
    const leg = (x, top, len) => { R(x, top, 6, len, legC); R(x, top, 1, len, legL); R(x + 4, top, 2, len, legS); };
    const shoeAt = (x, y, w) => { R(x - 1, y, w || 8, 3, shoe); R(x, y, 4, 1, shoeL); R(x - 1, y + 3, w || 8, 1, sole); };
    if (side) {
      // four real steps: reach, pass, reach with the other leg, pass. [near foot x, near lift, far foot x, far lift]
      const [nx, nl, fx, fl] = [[22, 0, 8, 1], [14, 0, 11, 4], [8, 1, 22, 0], [11, 4, 15, 0], [13, 0, 16, 0], [8, 0, 20, 0]][legs];
      const slant = (hip, foot, lift, c, l, s) => { for (let y = 41; y < 56 - lift; y++) { const t = (y - 41) / (14 - lift), x = Math.round(hip + (foot - hip) * t * t * 0.55 + (foot - hip) * t * 0.45); R(x, y, 6, 1, c); S(x, y, l); R(x + 4, y, 2, 1, s); } R(foot - 1, 56 - lift, 8, 3, shoe); R(foot + 1, 56 - lift, 4, 1, shoeL); R(foot - 1, 59 - lift, 8, 1, sole); };
      slant(14, fx, fl, dk(legC, 0.3), dk(legC, 0.3), dk(legS, 0.25)); slant(14, nx, nl, legC, legL, legS);
    } else if (legs === 'perch') { // on a bar stool, from behind: wide hips, thighs to both sides, the red seat shows, feet on the ring
      R(8, 40, 18, 4, legC); R(7, 41, 3, 4, legC); R(24, 41, 3, 4, legS); R(6, 42, 2, 4, legC); R(26, 42, 2, 4, legS); R(8, 40, 18, 1, legL); R(16, 41, 2, 3, legS); R(21, 41, 5, 3, legS);
      R(6, 46, 4, 3, legC); R(24, 46, 4, 3, legS); R(7, 49, 4, 6, legC); R(7, 49, 1, 6, legL); R(23, 49, 4, 6, legS); R(8, 55, 6, 3, shoe); R(8, 55, 3, 1, shoeL); R(8, 58, 6, 1, sole); R(20, 55, 6, 3, shoe); R(20, 58, 6, 1, sole);
    } else if (sit) {
      R(10, 41, 14, 5, legC); R(10, 41, 14, 1, legL); R(22, 41, 2, 5, legS);
      R(11, 46, 5, 9, legC); R(18, 46, 5, 9, legC); R(11, 46, 1, 9, legL); R(15, 46, 1, 9, legS); R(22, 46, 1, 9, legS); shoeAt(11, 55); shoeAt(18, 55);
    } else {
      R(10, 41, 14, 4, legC);
      if (legs === 'left') { leg(10, 41, 12); shoeAt(10, 53); leg(18, 41, 15); shoeAt(18, 56); }
      else if (legs === 'right') { leg(10, 41, 15); shoeAt(10, 56); leg(18, 41, 12); shoeAt(18, 53); }
      else if (legs === 'knee') { leg(18, 41, 15); shoeAt(18, 56); R(5, 41, 10, 5, legC); R(5, 41, 10, 1, legL); R(4, 44, 5, 8, legC); R(4, 44, 1, 8, legL); R(8, 46, 1, 6, legS); shoeAt(3, 51, 7); }
      else if (legs === 'lunge') { for (let y = 0; y < 14; y++) { R(10 - Math.round(y * 0.55), 42 + y, 6, 1, legC); S(10 - Math.round(y * 0.55), 42 + y, legL); } shoeAt(2, 56, 7); R(18, 42, 7, 6, legC); R(21, 46, 6, 10, legC); R(25, 46, 2, 10, legS); shoeAt(22, 56); }
      else if (legs === 'jump') { R(7, 42, 7, 5, legC); R(20, 42, 7, 5, legS); R(5, 46, 5, 6, legC); R(5, 46, 1, 6, legL); R(24, 46, 5, 6, legS); shoeAt(4, 51, 7); shoeAt(24, 51, 7); }
      else if (legs === 'bend') { leg(9, 43, 13); shoeAt(9, 56); leg(19, 43, 13); shoeAt(19, 56); }
      else if (legs === 'wide') { leg(8, 43, 13); shoeAt(7, 56); leg(20, 43, 13); shoeAt(21, 56); }
      else { leg(10, 41, 15); shoeAt(10, 56); leg(18, 41, 15); shoeAt(18, 56); }
      if (legs === 'bend' || legs === 'wide' || legs === 'lunge' || legs === 'jump') R(15, 46, 4, 10, null); else if (legs === 'knee') R(15, 46, 3, 10, null); else R(16, 45, 2, 11, null);
    }
    if (skirt) {
      const w = side ? 13 : 17, x = side ? 11 : 9;
      R(x, 41, w, 6, skirt); R(x + w - 4, 41, 4, 6, skirtS); R(x, 46, w, 1, skirtS); for (let i = x + 2; i < x + w; i += 3) R(i, 43, 1, 3, skirtS); R(x, 41, 1, 5, lt(skirt, 0.25));
    }

    if (side) {
      // ---- side view: looks right ----
      const sw = [-5, 0, 5, 0, 0, 0][legs], talk = armR === 1, cue = armR === 2;                    // arm swing, opposite to the near leg
      const armS = (hand, c, cs, sk) => { for (let y = 0; y < 13; y++) { const x = Math.round(15 + hand * (y / 12) * 1.1); R(x, U(26 + y), 4, 1, !L.longSleeve && y > 6 ? sk : c); S(x + 3, U(26 + y), !L.longSleeve && y > 6 ? dk(sk, 0.2) : cs); } R(Math.round(15 + hand * 1.1), U(39), 4, 3, sk); };
      armS(-sw, dk(slv, 0.45), dk(slv, 0.5), skinD);
      R(12, U(24), 11, 17, shirt); X(12, U(24)); X(22, U(24)); R(12, U(25), 1, 15, shirtL); R(20, U(25), 3, 16, shirtS);
      if (L.top === 1) { R(12, U(29), 11, 2, L.accent); R(12, U(34), 11, 2, L.accent); R(20, U(29), 3, 2, dk(L.accent, 0.3)); R(20, U(34), 3, 2, dk(L.accent, 0.3)); }
      if (L.top === 2) { R(12, U(24), 8, 17, L.jacket); X(12, U(24)); R(12, U(25), 1, 15, slvL); R(19, U(25), 1, 16, slvS); }
      R(12, U(40), 11, 1, dk(pants, 0.5));
      if (skirt) R(12, 41, 11, 1, skirt);
      R(15, U(21), 5, 3, skinS);
      // head
      R(11, U(8), 13, 14, skin); for (const [x, y] of [[11, 8], [23, 8], [11, 9], [11, 21], [12, 21], [23, 21]]) X(x, U(y));
      R(24, U(15), 1, 3, skin); S(24, U(17), skinS); R(13, U(21), 10, 1, skinS); R(21, U(9), 2, 1, skinL);
      R(20, U(14), 2, 2, '#f4f4f4'); R(21, U(14), 2, 2, '#1d1410'); R(20, U(12), 3, 1, hairS); R(21, U(19), 3, 1, L.female ? '#c9566e' : lip);
      R(15, U(14), 3, 4, skin); S(16, U(15), skinD); R(15, U(17), 3, 1, skinS); if (L.female) S(20, U(17), '#f0a3a3');
      if (L.beard) { R(17, U(18), 7, 4, hair); R(17, U(21), 6, 1, hairS); R(21, U(19), 3, 1, lip); }
      // hair
      const hs = L.hairStyle;
      if (hs === 2) R(11, U(7), 12, 2, hairS);
      else if (hs === 4) { for (let y = 0; y < 18; y++) for (let x = 4; x < 26; x++) { const dx = (x - 15) / 11, dy = (y - 8) / 8.5; if (dx * dx + dy * dy <= 1 && (y < 10 || x < 15)) S(x, U(y), (x + y) % 4 === 0 ? hairS : (x * 3 + y) % 7 === 0 ? hairL : hair); } }
      else if (hs === 3) { R(12, U(1), 8, 7, hair); R(12, U(1), 8, 1, hairL); R(10, U(3), 3, 11, hair); R(10, U(3), 1, 11, hairS); R(11, U(8), 4, 6, hairS); }
      else {
        R(11, U(6), 12, 5, hair); X(11, U(6)); X(22, U(6)); R(10, U(8), 5, 8, hair); R(13, U(7), 6, 1, hairL); R(10, U(10), 1, 6, hairS); R(21, U(10), 2, 1, hairS);
        if (hs === 1) { R(8, U(10), 6, 18, hair); R(8, U(10), 1, 18, hairS); R(11, U(12), 1, 14, hairL); X(8, U(10)); }
        if (hs === 5) { R(9, U(1), 6, 6, hair); R(10, U(1), 3, 1, hairL); R(9, U(5), 6, 1, hairS); }
        if (hs === 6) { R(7, U(10), 4, 4, hair); R(6, U(13), 4, 13, hair); R(6, U(13), 1, 13, hairS); R(7, U(12), 3, 1, L.c1); }
        if (hs === 7) R(19, U(6), 5, 3, hair);
        if (hs === 8) { R(9, U(9), 6, 11, hair); R(9, U(9), 1, 11, hairS); R(10, U(19), 4, 1, hairS); }
      }
      if (L.hat === 'party') { for (let i = 1; i <= 7; i++) { const w = 1 + i; R(16 - Math.ceil(w / 2), U(i), w, 1, i % 3 === 0 ? L.c2 : L.c1); } R(15, U(0), 2, 1, '#ffffff'); }
      else if (L.hat === 'cap') { R(11, U(4), 12, 6, L.c1); X(11, U(4)); X(22, U(4)); R(13, U(5), 4, 1, lt(L.c1, 0.5)); R(18, U(9), 10, 2, dk(L.c1, 0.35)); }
      else if (L.hat === 'beanie') { R(11, U(2), 12, 8, L.c1); X(11, U(2)); X(22, U(2)); for (let x = 12; x < 22; x += 2) R(x, U(3), 1, 6, dk(L.c1, 0.2)); R(10, U(9), 14, 3, lt(L.c1, 0.25)); R(14, U(0), 4, 3, L.c2); }
      else if (L.hat === 'phones') { R(12, U(5), 10, 2, '#4a4a5a'); R(14, U(7), 2, 5, '#4a4a5a'); R(13, U(12), 5, 7, L.c1); R(14, U(13), 1, 4, lt(L.c1, 0.5)); }
      if (L.glasses) { R(19, U(13), 5, 4, '#1a1622'); R(15, U(14), 4, 1, '#1a1622'); S(21, U(14), '#8a8ac0'); }
      if (cue) { const fa = L.longSleeve ? slv : skin, fs2 = L.longSleeve ? slvS : skinS; R(14, U(26), 4, 6, slv); R(14, U(26), 1, 6, slvL); R(17, U(29), 10, 3, fa); R(17, U(31), 10, 1, fs2); R(27, U(28), 3, 4, skin); R(10, U(27), 4, 5, slvS); R(9, U(30), 3, 3, skin); }      // both hands on the cue
      else if (talk) { R(15, U(26), 4, 8, slv); R(15, U(26), 1, 8, slvL); R(18, U(31), 7, 3, L.longSleeve ? slv : skin); R(18, U(33), 7, 1, L.longSleeve ? slvS : skinS); R(25, U(29), 3, 4, skin); R(21, U(18), 3, 2, '#5a1430'); }     // a hand that explains
      else { armS(sw, slv, slvS, skin); for (let y = 0; y < 5; y++) S(15, U(26 + y), slvL); }
    } else {
      // ---- body, front or back ----
      R(10, U(24), 14, 17, shirt); X(10, U(24)); X(23, U(24)); R(11, U(25), 1, 14, shirtL); R(20, U(25), 4, 16, shirtS); R(12, U(37), 8, 1, shirtS);
      if (L.top === 1) { for (const y of [29, 34]) { R(10, U(y), 14, 2, L.accent); R(20, U(y), 4, 2, dk(L.accent, 0.3)); } }
      if (!back) {
        if (L.top === 2) { R(10, U(24), 4, 17, L.jacket); R(20, U(24), 4, 17, slvS); R(10, U(25), 1, 15, slvL); for (let y = 25; y < 31; y++) { S(14, U(y), slvS); S(19, U(y), slvS); } }
        if (L.top === 3) { R(13, U(28), 7, 5, L.accent); R(14, U(29), 3, 2, lt(L.accent, 0.4)); }
        if (L.top === 4) { R(15, U(25), 1, 5, '#e8e0d4'); R(18, U(25), 1, 5, '#e8e0d4'); R(12, U(33), 10, 4, shirtS); R(12, U(33), 10, 1, dk(shirt, 0.45)); }
        R(15, U(24), 4, 1, skinS); R(16, U(25), 2, 1, skinS);
      } else {
        if (L.top === 2) { R(10, U(24), 14, 17, L.jacket); R(20, U(24), 4, 17, slvS); R(11, U(25), 1, 14, slvL); }
        if (L.top === 4) R(13, U(24), 8, 5, shirtS);
        R(16, U(28), 1, 10, L.top === 2 ? slvS : shirtS);
      }
      R(10, U(40), 14, 1, dk(pants, 0.5)); if (!back) R(16, U(40), 2, 1, '#e0b84a');
      // ---- arms ----
      const arm = (sd, m) => {
        const l = sd === 'L', x = l ? 7 : 24, c = l ? slv : blend(slv, slvS, 0.5), sk = l ? skin : skinS, bare = !L.longSleeve, o = l ? -1 : 1;
        const seg = (ax, ay, w, h, cc) => { R(ax, U(ay), w, h, cc); if (l) R(ax, U(ay), 1, h, lt(cc, 0.18)); else R(ax + w - 1, U(ay), 1, h, dk(cc, 0.2)); };
        if (m === 'up') { seg(x, 12, 3, 14, c); if (bare) seg(x, 12, 3, 6, sk); R(x, U(8), 3, 4, sk); }
        else if (m === 'upout') { for (let k = 0; k < 18; k++) { const a = Math.round(x + o * k * 0.28), cc = bare && k > 8 ? sk : c; R(a, U(27 - k), 4, 1, cc); S(l ? a : a + 3, U(27 - k), l ? lt(cc, 0.18) : dk(cc, 0.2)); } const a = Math.round(x + o * 5); R(a, U(6), 4, 4, sk); S(l ? a - 1 : a + 4, U(7), sk); }       // arm thrown high and wide
        else if (m === 'downout') { for (let k = 0; k < 10; k++) { const a = Math.round(x + o * k * 0.55), cc = bare && k > 4 ? sk : c; R(a, U(25 + k), 4, 1, cc); S(l ? a : a + 3, U(25 + k), l ? lt(cc, 0.18) : dk(cc, 0.2)); } R(Math.round(x + o * 5), U(34), 4, 3, sk); }
        else if (m === 'bent') { seg(x - (l ? 3 : 0), 26, 6, 4, c); seg(l ? 2 : 28, 17, 3, 10, bare ? sk : c); R(l ? 2 : 28, U(13), 4, 4, sk); }                                                                                            // elbow out, fist up
        else if (m === 'elbow') { seg(x, 25, 3, 6, c); seg(x + o * 2, 29, 4, 4, c); seg(x + o * 1, 32, 4, 3, bare ? sk : c); }                                                                                                        // elbows on the counter
        else if (m === 'out') { seg(x, 25, 3, 5, c); seg(x + o * 4 + (l ? 0 : -1), 27, 4, 3, bare ? sk : c); R(x + o * 6 + (l ? 0 : 1), U(24), 2, 4, sk); }
        else if (m === 'hip') { seg(x, 25, 3, 5, c); seg(x + o * 2, 29, 3, 4, c); seg(x + o, 33, 3, 3, bare ? sk : c); R(x + (l ? 1 : -1), U(35), 3, 3, sk); }
        else if (m === 'wave') { seg(x, 23, 3, 6, c); seg(x + 2, 14, 3, 10, bare ? sk : c); R(x + 2, U(10), 4, 4, sk); }
        else if (m === 'drink') { seg(24, 25, 3, 6, c); seg(22, 21, 3, 6, bare ? skinS : c); R(21, U(18), 3, 3, skinS); }
        else if (m === 'phone') { seg(24, 25, 3, 8, c); seg(20, 30, 5, 3, bare ? skinS : c); R(18, U(28), 3, 3, skinS); }
        else if (m === 'mic') { seg(7, 25, 3, 7, c); seg(9, 29, 5, 3, bare ? sk : c); R(13, U(25), 3, 5, sk); }
        else if (m === 'lap') { seg(x, 25, 3, 9, c); seg(x + (l ? 1 : -1), 33, 3, 4, bare ? sk : c); R(x + (l ? 3 : -3), U(36), 4, 3, sk); }
        else { const len = m === 'fwd' ? 11 : m === 'short' ? 9 : 13; seg(x, 25, 3, len, c); if (bare) seg(x, 32, 3, Math.max(0, len - 7), sk); R(x, U(25 + len), 3, 3, sk); S(l ? x + 2 : x + 2, U(27 + len), skinD); }
      };
      if (view === 'B' || armL !== 'mic') arm('L', armL); arm('R', armR);
      // ---- head ----
      R(10, U(8), 14, 14, skin); for (const [x, y] of [[10, 8], [11, 8], [10, 9], [23, 8], [22, 8], [23, 9], [10, 21], [23, 21]]) X(x, U(y));
      R(21, U(10), 2, 11, skinS); R(23, U(10), 1, 10, skinS); R(12, U(21), 10, 1, skinS); R(12, U(10), 1, 3, skinL); S(13, U(9), skinL);
      R(8, U(13), 2, 4, skin); S(9, U(14), skinS); R(24, U(13), 2, 4, skinS); R(15, U(22), 4, 2, skinD);
      if (!back) {
        if (f === 'blink' || f === 'sing') { R(12, U(15), 3, 1, skinD); R(19, U(15), 3, 1, skinD); }
        else {
          R(12, U(14), 3, 3, '#ffffff'); R(19, U(14), 3, 3, '#ffffff'); R(13, U(14), 2, 3, '#1d1410'); R(19, U(14), 2, 3, '#1d1410'); S(13, U(14), '#8a7060'); S(19, U(14), '#8a7060');
          R(12, U(13), 3, 1, L.female ? '#1d1410' : skinS); R(19, U(13), 3, 1, L.female ? '#1d1410' : skinS); if (L.female) { S(11, U(13), '#1d1410'); S(22, U(13), '#1d1410'); }
        }
        R(12, U(11), 3, 1, hairS); R(19, U(11), 3, 1, hairS); R(16, U(17), 2, 1, skinD);
        if (f === 'sing' || f === 'cheer') { R(15, U(18), 4, 3, '#5a1420'); R(15, U(18), 4, 1, '#ffffff'); }
        else { R(15, U(19), 4, 1, L.female ? '#c9566e' : lip); const sm = f.startsWith('dance') ? lip : skinD; S(14, U(18), sm); S(19, U(18), sm); }
        S(11, U(17), blend(skin, '#f07070', 0.35)); S(22, U(17), blend(skinS, '#f07070', 0.35));
        if (L.beard) { R(11, U(18), 12, 4, hair); R(12, U(21), 10, 1, hairS); R(15, U(19), 4, 1, lip); R(14, U(18), 6, 1, hairS); }
      }
      // ---- hair ----
      const hs = L.hairStyle;
      if (back) {
        if (hs !== 2) { R(10, U(7), 14, 14, hair); R(20, U(8), 4, 12, hairS); R(13, U(8), 4, 1, hairL); R(13, U(13), 1, 4, hairS); R(17, U(11), 1, 3, hairS); R(16, U(17), 4, 1, hairS); X(10, U(7)); X(23, U(7)); } else R(10, U(8), 14, 3, hairS);
        if (hs === 1) { R(8, U(10), 18, 18, hair); R(21, U(10), 5, 18, hairS); R(13, U(16), 1, 7, hairS); R(17, U(13), 1, 5, hairS); R(16, U(22), 1, 5, hairS); R(9, U(12), 1, 12, hairL); R(11, U(26), 8, 2, hairS); }
        if (hs === 8) { R(8, U(9), 18, 11, hair); R(21, U(9), 5, 11, hairS); R(9, U(10), 1, 8, hairL); }
        if (hs === 6) { R(15, U(18), 4, 14, hair); R(18, U(18), 1, 14, hairS); R(15, U(19), 4, 1, L.c1); }
        if (hs === 5) { R(14, U(1), 6, 6, hair); R(15, U(1), 3, 1, hairL); R(18, U(2), 2, 4, hairS); }
        if (hs === 3) { R(15, U(0), 4, 20, hair); R(18, U(0), 1, 20, hairS); }
        if (hs === 4) for (let y = 0; y < 18; y++) for (let x = 5; x < 29; x++) { const dx = (x - 17) / 12, dy = (y - 8) / 9; if (dx * dx + dy * dy <= 1) S(x, U(y), (x + y) % 4 === 0 ? hairS : (x * 3 + y) % 7 === 0 ? hairL : hair); }
      } else if (hs === 2) { R(10, U(7), 14, 2, hairS); X(10, U(7)); X(23, U(7)); }
      else if (hs === 4) {
        for (let y = 0; y < 13; y++) for (let x = 5; x < 29; x++) { const dx = (x - 17) / 12, dy = (y - 8) / 8; if (dx * dx + dy * dy <= 1 && (y < 10 || x < 10 || x > 23)) S(x, U(y), (x + y) % 4 === 0 ? hairS : (x * 3 + y) % 7 === 0 ? hairL : hair); }
        R(6, U(13), 4, 5, hair); R(24, U(13), 4, 5, hairS);
      } else if (hs === 3) { R(15, U(0), 4, 9, hair); R(16, U(0), 1, 9, hairL); R(18, U(1), 1, 8, hairS); R(10, U(8), 14, 2, hairS); }
      else {
        R(10, U(6), 14, 5, hair); R(9, U(8), 1, 6, hair); R(24, U(8), 1, 6, hairS); R(13, U(7), 5, 1, hairL); R(20, U(6), 4, 5, hairS); X(10, U(6)); X(23, U(6)); S(12, U(10), hairS); S(16, U(10), hairS); X(14, U(11));
        if (hs === 1) { R(7, U(10), 3, 18, hair); R(24, U(10), 3, 18, hairS); R(8, U(12), 1, 14, hairL); }
        if (hs === 5) { R(14, U(1), 6, 5, hair); R(15, U(0), 4, 1, hair); R(15, U(2), 2, 1, hairL); R(18, U(2), 2, 3, hairS); }
        if (hs === 6) { R(24, U(12), 3, 14, hairS); R(24, U(13), 3, 1, L.c1); R(25, U(26), 2, 3, hairS); }
        if (hs === 7) { R(8, U(8), 2, 7, hair); for (let y = 6; y < 10; y++) S(14, U(y), hairS); R(10, U(10), 8, 1, hair); }
        if (hs === 8) { R(8, U(8), 2, 11, hair); R(24, U(8), 2, 11, hairS); R(8, U(18), 2, 1, hairS); S(9, U(19), hair); S(24, U(19), hairS); }
      }
      // ---- hats ----
      if (L.hat === 'party') { R(16, U(0), 2, 1, '#ffffff'); for (let i = 1; i <= 7; i++) { const w = 1 + i; R(17 - Math.ceil(w / 2), U(i), w, 1, i % 3 === 0 ? L.c2 : L.c1); } }
      else if (L.hat === 'cap') { R(10, U(4), 14, 6, L.c1); X(10, U(4)); X(23, U(4)); R(12, U(5), 4, 1, lt(L.c1, 0.5)); R(20, U(5), 4, 5, dk(L.c1, 0.2)); if (!back) R(8, U(10), 18, 2, dk(L.c1, 0.35)); else R(14, U(9), 6, 1, dk(L.c1, 0.4)); }
      else if (L.hat === 'beanie') { R(10, U(2), 14, 8, L.c1); X(10, U(2)); X(23, U(2)); for (let x = 11; x < 23; x += 2) R(x, U(3), 1, 6, dk(L.c1, 0.2)); R(9, U(9), 16, 3, lt(L.c1, 0.25)); R(15, U(0), 4, 3, L.c2); }
      else if (L.hat === 'phones') { R(10, U(5), 14, 2, '#4a4a5a'); R(9, U(6), 1, 5, '#4a4a5a'); R(24, U(6), 1, 5, '#4a4a5a'); R(7, U(12), 3, 6, L.c1); R(24, U(12), 3, 6, dk(L.c1, 0.25)); S(7, U(13), lt(L.c1, 0.5)); }
      if (L.glasses && !back) { R(11, U(13), 5, 4, '#1a1622'); R(18, U(13), 5, 4, '#1a1622'); R(16, U(14), 2, 1, '#1a1622'); R(12, U(14), 2, 1, '#8a8ac0'); R(19, U(14), 2, 1, '#8a8ac0'); }
      // ---- things in the hand, in front of the face or body ----
      if (armL === 'mic') arm('L', 'mic');
      if (f === 'drink') { R(23, U(12), 5, 8, '#f1b82a'); R(23, U(11), 5, 2, '#ffffff'); R(28, U(14), 1, 4, '#c98a1a'); R(24, U(14), 1, 3, '#ffe9a0'); }
      if (f === 'phone') { R(16, U(25), 4, 6, '#15121e'); R(17, U(26), 2, 4, '#9fe0ff'); }
    }

    // ---- three builds: regular, short, broad ----
    if (L.build === 1 && !sit) { for (let y = 47; y >= 3; y--) for (let x = 0; x < PW; x++) g.p[y * PW + x] = g.p[(y - 3) * PW + x]; for (let i = 0; i < 3 * PW; i++) g.p[i] = null; }
    if (L.build === 2) for (let y = 24 + b; y < 56; y++) { const r = g.p.slice(y * PW, y * PW + PW); for (let x = 0; x < PW; x++) g.p[y * PW + x] = x < 12 ? r[x + 1] || null : x > 21 ? r[x - 1] || null : r[x]; }

    // ---- hips to one side: the body makes an S ----
    if (lean) for (let y = 28; y < 52; y++) { const m = y >= 34 && y < 47 ? lean : Math.sign(lean) * (Math.abs(lean) >> 1), r = g.p.slice(y * PW, y * PW + PW); for (let x = 0; x < PW; x++) g.p[y * PW + x] = x - m >= 1 && x - m < PW - 1 ? r[x - m] : null; }

    // ---- outline in the person's own dark colours + the light of the nearest lamp: a rim on the lit side, a soft tint, a violet far side ----
    const p = g.p.slice(), at = (x, y) => (x >= 0 && y >= 0 && x < PW && y < PH ? p[y * PW + x] : null), lo = LOOKS[light >> 1], d = light & 1 ? 1 : -1;
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      const c = at(x, y);
      if (!c) { const n = at(x, y + 1) || at(x + 1, y) || at(x - 1, y) || at(x, y - 1); if (n) g.p[y * PW + x] = edge(n); continue; }
      g.p[y * PW + x] = !at(x + d, y) || !at(x, y - 1) ? lo.rim(c) : !at(x + d * 2, y) ? lo.near(c) : !at(x - d, y) ? lo.far(c) : lo.all(c);
    }
    // ---- soft shadow under the feet (two rings); it costs nothing while drawing because it is part of the picture ----
    if (!sit) for (let y = 55; y < PH; y++) for (let x = 2; x < 32; x++) if (!g.p[y * PW + x]) { const q = ((x - 16.5) / 13.5) ** 2 + ((y - 59) / 4) ** 2; if (q < 0.6 || (q < 1 && ((x + y) & 1))) g.p[y * PW + x] = SH1; }
    return asGrid ? g : g.canvas();
  }
  const tint = (to, t) => { const m = new Map(); return (c) => { let v = m.get(c); if (!v) { v = blend(c, to, t); if (m.size > 3000) m.clear(); m.set(c, v); } return v; }; };
  const edge = tint(OUT, 0.8);
  // five kinds of light a person can stand in: 0 night, 1 amber lamp, 2 pink, 3 cyan, 4 violet disco. Number in use = kind * 2 + (1 if the lamp is on the right)
  const LOOKS = [['#8a78e8', 0.42, '#2a1860', 0.3], ['#ffd58a', 0.55, '#ffb45a', 0.1], ['#ff8ac8', 0.62, '#ff5fae', 0.15], ['#7fe8ff', 0.6, '#3fb8f0', 0.14], ['#c49bff', 0.6, '#8a5bff', 0.17]]
    .map(([rim, a, body, b]) => ({ rim: tint(rim, a), near: tint(rim, a * 0.45), far: tint('#1c0c44', 0.36), all: tint(body, b) }));
  const SH1 = 'rgba(18,8,40,0.55)';
  function blend(a, b, t) { // two '#rrggbb' colours
    const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
    const r = (p >> 16) + ((q >> 16) - (p >> 16)) * t, g = ((p >> 8) & 255) + (((q >> 8) & 255) - ((p >> 8) & 255)) * t, l = (p & 255) + ((q & 255) - (p & 255)) * t;
    return '#' + ((1 << 24) | (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(l)).toString(16).slice(1);
  }

  // One row of 26 pictures per person, 16 people on a sheet (few sheets = few texture switches = fast).
  // Every picture is painted the first time it is needed; a row is reused when its person has left.
  const SPR_CACHE = new Map(), SPR_MAX = COARSE.matches ? 112 : 160, ROWS = 16, sheets = [];
  let buildUntil = 0, painted = 0;
  function paintFrame(s, i) {
    const id = s.ctx.createImageData(PW, PH);
    buildPerson(s.L, FN[i], true, s.want).blit(new Uint32Array(id.data.buffer), PW, 0);
    s.ctx.putImageData(id, i * PW, s.sy); s.have[i] = s.want + 1; painted++;
  }
  // returns a picture that is ready: the wanted one, or the last one when this frame's budget is used up (at least one is painted per frame)
  function frameReady(s, i) {
    if (s.have[i] !== s.want + 1) {
      if (painted && performance.now() > buildUntil) return s.have[i] ? (s.last = i) : s.last;         // no time: show it in the old light, or the last pose
      paintFrame(s, i);
    }
    return (s.last = i);
  }
  function spritesFor(g) {
    const k = g.nick + '|' + (g.look || '');
    let s = SPR_CACHE.get(k);
    if (s) { SPR_CACHE.delete(k); SPR_CACHE.set(k, s); return s; }
    let row = null;
    if (SPR_CACHE.size >= SPR_MAX) { // the oldest row nobody on this floor uses
      const used = new Set(); for (const a of agents.values()) if (a.spr) used.add(a.spr);
      for (const [key, o] of SPR_CACHE) if (!used.has(o)) { row = o; SPR_CACHE.delete(key); break; }
    }
    if (!row) {
      let sh = sheets[sheets.length - 1];
      if (!sh || sh.used >= ROWS) { const c = document.createElement('canvas'); c.width = PW * FN.length; c.height = PH * ROWS; sh = { c, ctx: c.getContext('2d'), used: 0 }; sheets.push(sh); }
      row = { c: sh.c, ctx: sh.ctx, sy: PH * sh.used++ };
    }
    s = { c: row.c, ctx: row.ctx, sy: row.sy, L: makeLook(g.nick, g.look), have: new Uint8Array(FN.length), last: 0, want: 2 };
    paintFrame(s, 0);
    SPR_CACHE.set(k, s);
    return s;
  }
  // sprites are built a few per frame, so a floor switch never freezes the page
  const sprQueue = [];
  function buildSomeSprites(budgetMs) {
    const t0 = performance.now();
    while (sprQueue.length && performance.now() - t0 < budgetMs) { const a = sprQueue.shift(); if (!a.spr && !a.gone) a.spr = spritesFor(a.g); }
  }

  function buildMug() {
    const g = new Grid(10, 12);
    g.rect(1, 3, 6, 8, '#f1c40f'); g.rect(1, 1, 6, 3, '#ffffff'); g.rect(2, 0, 3, 1, '#ffffff');
    g.rect(7, 4, 1, 1, '#d4a20f'); g.rect(8, 5, 1, 4, '#d4a20f'); g.rect(7, 9, 1, 1, '#d4a20f');
    g.rect(2, 4, 1, 5, '#fff3a0'); g.rect(1, 10, 6, 1, '#c9970c');
    g.outline(OUT);
    return g.canvas();
  }

  // ---------- places: the map lives in scene.js ----------
  const Scene = window.Scene, { DANCE, POOL, SPOTS, WIN } = Scene;
  const DOOR = { x: 34, y: 108 };
  const ALL_SPOTS = [].concat(...Object.values(SPOTS));

  // ---------- walkable grid + paths (so nobody walks through furniture) ----------
  const CELL = 4, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL);
  const blocked = new Uint8Array(GW * GH);
  function blockRect(x0, y0, x1, y1) {
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(GH - 1, Math.floor(y1 / CELL)); cy++)
      for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(GW - 1, Math.floor(x1 / CELL)); cx++) blocked[cy * GW + cx] = 1;
  }
  for (const b of Scene.BLOCKS) blockRect(...b);
  const isFree = (x, y) => { const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL); return cx >= 0 && cy >= 0 && cx < GW && cy < GH && !blocked[cy * GW + cx]; };
  function clearLine(x0, y0, x1, y1) {
    const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 2);
    for (let i = 1; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (!isFree(x, y)) return false;
    }
    return true;
  }
  const prev = new Int32Array(GW * GH), stamp = new Uint32Array(GW * GH), queue = new Int32Array(GW * GH);
  let stampN = 0;
  function findPath(x0, y0, x1, y1) {
    if (!isFree(x0, y0)) { // starting on a stool / sofa: first step out to the nearest free spot
      for (let r = 2; r < 40; r += 2) {
        for (const [dx, dy] of [[0, r], [-r, 0], [r, 0], [0, -r], [-r, r], [r, r]]) {
          if (isFree(x0 + dx, y0 + dy)) return [[x0 + dx, y0 + dy]].concat(findPath(x0 + dx, y0 + dy, x1, y1));
        }
      }
    }
    if (clearLine(x0, y0, x1, y1)) return [[x1, y1]];
    stampN++;
    const s = Math.floor(y0 / CELL) * GW + Math.floor(x0 / CELL), goal = Math.floor(y1 / CELL) * GW + Math.floor(x1 / CELL);
    let qn = 0; queue[qn++] = s; stamp[s] = stampN; prev[s] = -1;
    let found = false;
    for (let qi = 0; qi < qn; qi++) {
      const c = queue[qi];
      if (c === goal) { found = true; break; }
      const cx = c % GW, cy = (c - cx) / GW;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        const n = ny * GW + nx;
        if (stamp[n] === stampN || (blocked[n] && n !== goal)) continue;
        if (dx && dy && (blocked[cy * GW + nx] || blocked[ny * GW + cx])) continue;
        stamp[n] = stampN; prev[n] = c; queue[qn++] = n;
      }
    }
    if (!found) return [[x1, y1]];
    const cells = [];
    for (let c = goal; c !== -1; c = prev[c]) cells.push(c);
    cells.reverse();
    const pts = cells.map((c) => [(c % GW) * CELL + CELL / 2, Math.floor(c / GW) * CELL + CELL / 2]);
    pts[pts.length - 1] = [x1, y1];
    const out = [];
    let cur = [x0, y0], i = 0;
    while (i < pts.length - 1) {
      let j = i + 1;
      while (j + 1 < pts.length && clearLine(cur[0], cur[1], pts[j + 1][0], pts[j + 1][1])) j += 1;
      out.push(pts[j]); cur = pts[j]; i = j;
    }
    if (!out.length) out.push([x1, y1]);
    return out;
  }

  // ---------- engine state ----------
  const Bar = {};
  let tipDrop = 0;
  // the tip jar on the counter: a detailed picture with see-through glass (tips-jar.png); the old drawing stays as a fallback
  const JS = 4.6, JIMG = new Image(); let jarRing = null;
  JIMG.onload = () => {
    const w = JIMG.naturalWidth, h = JIMG.naturalHeight, o = 3; JAR.w = w / JS; JAR.h = h / JS; JAR.x = 520 - JAR.w / 2; JAR.y = 108 - JAR.h;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w + o * 2; c.height = h + o * 2; x.drawImage(JIMG, o, o);
    const d = x.getImageData(0, 0, c.width, c.height), m = new Uint8Array(c.width * c.height); for (let p = 0; p < m.length; p++) m[p] = d.data[p * 4 + 3] > 8 ? 1 : 0;
    for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) { const p = y * c.width + xx; let near = 0; if (!m[p]) for (let j = -o; j <= o && !near; j++) for (let i = -o; i <= o; i++) { const X = xx + i, Y = y + j; if (X >= 0 && Y >= 0 && X < c.width && Y < c.height && m[Y * c.width + X] && i * i + j * j <= o * o + 1) { near = 1; break; } }
      const k = p * 4; d.data[k] = 255; d.data[k + 1] = 210; d.data[k + 2] = 63; d.data[k + 3] = near ? 255 : 0; }
    x.putImageData(d, 0, 0); jarRing = c;
  };
  JIMG.src = 'tips-jar.png?v=1';
  function liveJar(g, on, drop) {
    if (!jarRing) { drawJar(g, JAR.x, JAR.y, time, on, drop); return; }
    const { x, y, w, h } = JAR, o = 3 / JS;
    g.fillStyle = 'rgba(10,5,18,0.45)'; g.fillRect(x + 1, y + h - 1.5, w, 2);
    if (drop > 0) { const k = 1 - drop, cy = y - 20 + k * k * 30; if (cy < y + h * 0.45) { g.fillStyle = '#c9821e'; g.fillRect(x + w / 2 - 2, cy, 4, 4); g.fillStyle = '#ffd23f'; g.fillRect(x + w / 2 - 2, cy, 3.5, 3.5); g.fillStyle = '#fff6cf'; g.fillRect(x + w / 2 - 1.5, cy + 0.5, 1, 1.5); } }
    const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = SC < JS;            // zoomed out: smooth; zoomed in: every pixel of the picture is crisp
    if (on) g.drawImage(jarRing, x - o, y - o, w + o * 2, h + o * 2);
    g.drawImage(JIMG, x, y, w, h); g.imageSmoothingEnabled = sm;
    const s = (time * 0.55) % 3; if (s < 0.5) { const q = [[0.2, 0.42], [0.78, 0.6], [0.66, 0.15]][Math.floor(time * 0.55 / 3) % 3], a = s < 0.12 || s > 0.38 ? 1 : 2, px = x + q[0] * w, py = y + q[1] * h; g.fillStyle = '#ffffff'; g.fillRect(px - a / 2, py, a, 0.5); g.fillRect(px, py - a / 2, 0.5, a); }
  }
  let view, vctx, scene, tip, opts = {}, mugImg, OX = 0, OY = 0;
  const drawList = [];
  let agents = new Map();
  let mySeat = null, focusSeat = null, focusUntil = 0, showAll = false;
  let hover = null, pointer = null, time = 0, last = 0, emptyText = '';
  const cam = { x: 0, y: 0, z: 1 };
  let drag = null, onScreen = true, full = false, followMe = false, tapStart = null;
  const preview = () => !full && COARSE.matches;

  // ---------- guests: one world for everybody ----------
  // Nothing here is thrown with Math.random: what a guest does is worked out from the shared clock and the seat number,
  // so every screen shows the same people in the same places. A guest who walks by hand is "held": the order comes over the network (walk.js).
  const ROUND = 80;                                          // seconds a guest spends on one thing, the way there included
  let skew = 0, T = Date.now() / 1000, upT = 0;              // T = the shared clock
  const now = () => (Date.now() + skew) / 1000;
  function h01(a, b, c) { let h = Math.imul((a | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b | 0) + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul((c | 0) + 0x165667b1, 0x27d4eb2f); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
  const dice = (a, b) => { let n = 0; return () => h01(a, b, 100 + n++); };
  // a place is used only in even or only in odd rounds: whoever leaves never meets whoever comes
  for (const k in SPOTS) SPOTS[k].forEach((s, i) => { s.par = k === 'chat' ? (i >> 1) & 1 : k === 'games' ? (i === 1 || i === 6 ? 1 : 0) : k === 'stage' ? 1 : k === 'pool' ? 0 : i & 1; });
  const onFloor = (x, y, m) => x > DANCE.x - m && x < DANCE.x + DANCE.w + m && y > DANCE.y - m;
  const COUNTER_Y = 143;
  const plans = new Map(); let seats = [];
  function planRound(r) { // who goes where in round r. Guests choose in seat order, so a newcomer never changes the plans of the others
    let P = plans.get(r); if (P) return P;
    P = new Map(); const used = new Set(), pts = [], par = ((r % 2) + 2) % 2; let dancing = 0;
    const open = (l) => l.filter((s) => s.par === par && !used.has(s));
    seats.forEach((seat, n) => {
      const q = dice(seat, r), p = q(), pick1 = (l) => (l.length ? l[Math.floor(q() * l.length)] : null), cap = Math.max(5, Math.ceil(n * 0.22));
      const tight = (x, y) => { let v = 0; for (const o of pts) { const dx = Math.abs(o[0] - x), dy = Math.abs(o[1] - y); if (dx < 20 && dy < 20) v += 3 - (dx + dy) / 20; if (dx < 10 && dy < 46) v += 1; } return v; };
      const roomy = (k, make) => { let best = null, bv = 1e9; for (let i = 0; i < k; i++) { const c = make(); if (!c) continue; const v = tight(c[0], c[1]); if (v < bv) { bv = v; best = c; if (!v) break; } } return best; };
      const floor = () => roomy(14, () => { const x = 12 + q() * (W - 24), y = 150 + q() * (H - 158); return isFree(x, y) && !onFloor(x, y, 12) ? [x, y] : null; }) || [400, 250];
      const L = SPOTS; let s = null;
      if (p < 0.24) s = pick1(open(L.stools)); else if (p < 0.30) s = pick1(open(L.sofa)); else if (p < 0.37) s = pick1(open(L.booths)); else if (p < 0.41) s = pick1(open(L.chairs)); else if (p < 0.51) s = pick1(open(L.tables));
      else if (p < 0.55) s = pick1(open(L.pool)); else if (p < 0.61) s = pick1(open(L.games)); else if (p < 0.63) s = pick1(open(L.juke)); else if (p < 0.80) { const o = open(L.chat), half = o.filter((c) => used.has(L.chat[L.chat.indexOf(c) ^ 1])); s = pick1(half.length ? half : o); } else if (p < 0.83) s = pick1(open(L.stage));
      const beer = q() < 0.34, phone = q() < 0.45;
      if (s) { used.add(s); pts.push([s.x, s.y]); P.set(seat, { spot: s, x: s.x, y: s.y, state: s.pose, beer, phone }); return; }
      if (p > 0.5 && p < 0.96 && dancing < cap) { dancing++; const [x, y] = roomy(12, () => [DANCE.x + 10 + q() * (DANCE.w - 20), DANCE.y + 30 + q() * (DANCE.h - 33)]); pts.push([x, y]); P.set(seat, { spot: null, x, y, state: 'dance', beer: false, phone }); return; }
      const [x, y] = floor(); pts.push([x, y]); P.set(seat, { spot: null, x, y, state: 'idle', beer, phone });
    });
    if (plans.size > 4) plans.delete(Math.min(...plans.keys()));
    plans.set(r, P); return P;
  }
  function release(a) { if (a.spot) { if (a.spot.taken === a) a.spot.taken = null; a.spot = null; } }
  const exitOf = (s) => (s && s.ax != null ? [s.ax, s.ay] : null);
  // a walk: from a point (and its way out of a seat) to a goal, at a speed, started at t0. Where the walker is now follows from the clock alone.
  function setWalk(a, from, exit, goal, t0, speed) {
    release(a);
    let s = goal.spot, x = goal.x, y = goal.y, state = goal.state;
    if (s && s.taken && s.taken !== a) { if (a.held || s.taken.held) { const e = exitOf(s) || [s.x, s.y + 6]; s = null; x = e[0]; y = e[1]; state = 'idle'; } else release(s.taken); }
    const pts = [from]; let c = from; if (exit) { pts.push(exit); c = exit; }
    const e = exitOf(s), tx = e ? e[0] : x, ty = e ? e[1] : y;
    if (Math.hypot(tx - c[0], ty - c[1]) > 0.5) for (const q of findPath(c[0], c[1], tx, ty)) pts.push(q);
    if (e) pts.push([x, y]);
    let len = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push(len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    a.w = { pts, at, len, t0, speed, state, spot: s, beer: goal.beer, phone: goal.phone, done: t0 + len / speed };
    if (s) { s.taken = a; a.spot = s; }
    a.state = 'walk'; a.next = state; a.phoneOut = !!goal.phone;
  }
  const roundOf = (a) => Math.floor((T - a.off) / ROUND);
  function autoWalk(a, r) { // the walk of round r, from the place of round r - 1
    const P = planRound(r - 1).get(a.g.seat), N = planRound(r).get(a.g.seat); if (!P || !N) return;
    a.r = r; setWalk(a, [P.x, P.y], exitOf(P.spot), N, r * ROUND + a.off, a.speed);
  }
  function freeGuest(a, t) { // back to his own plans, from where he stands
    if (!a.held) return; const from = [a.x, a.y], ex = a.state !== 'walk' ? exitOf(a.spot) : null; a.held = null; a.r = roundOf(a); const N = planRound(a.r).get(a.g.seat); if (N) setWalk(a, from, ex, N, Math.min(T, Math.max(T - 5, t || T)), a.speed);
  }
  function makeAgent(g) {
    const a = {
      g, spr: SPR_CACHE.get(g.nick + '|' + (g.look || '')) || null, speed: 17 + 8 * h01(g.seat, 1, 1), phase: 10 * h01(g.seat, 2, 2), off: ROUND * h01(g.seat, 3, 3), step: 0,
      x: DOOR.x, y: DOOR.y, state: 'idle', spot: null, w: null, r: -1, held: null, key: false, beer: 0, sip: 0, face: h01(g.seat, 4, 4) < 0.5 ? -1 : 1, dir: 'down', emo: '', emoT: 0, phoneOut: false, sy: 0
    };
    return a;
  }
  function update(a) {
    if (a.key) return;                                       // led by the keys on this very screen: keyWalk moves him
    if (!a.held) { const r = roundOf(a); if (r !== a.r) autoWalk(a, r); }
    const w = a.w; if (!w) return;
    const d = (T - w.t0) * w.speed;
    if (d < w.len && w.pts.length > 1) {
      const s = Math.max(0, d); let i = 1; while (i < w.at.length - 1 && w.at[i] < s) i++;
      const p = w.pts[i - 1], q = w.pts[i], seg = w.at[i] - w.at[i - 1] || 1, k = (s - w.at[i - 1]) / seg, dx = q[0] - p[0], dy = q[1] - p[1];
      a.x = p[0] + dx * k; a.y = p[1] + dy * k; a.step = s; a.state = 'walk'; a.beer = 0; a.sip = 0;
      if (Math.abs(dx) > 0.5) a.face = dx < 0 ? -1 : 1;
      a.dir = Math.abs(dx) > Math.abs(dy) * 0.6 ? 'side' : dy < 0 ? 'up' : 'down';
      return;
    }
    if (a.state === 'walk' || a.state !== w.state) { const e = w.pts[w.pts.length - 1]; a.x = e[0]; a.y = e[1]; a.state = w.state; if (w.spot && w.spot.face) a.face = w.spot.face; }
    // beer: at the counter the raccoon brings one, some carry theirs. Sips follow the clock too
    const bar = a.state === 'sitBack' && a.y === COUNTER_Y, at = bar ? w.done + 5 + 5 * h01(a.g.seat, 5, 5) : w.beer && ['drink', 'chat', 'idle'].includes(a.state) ? w.done : Infinity;
    a.beerAt = bar ? at : 0; a.beer = T >= at ? 1 : 0; a.sip = a.beer && (T + a.phase) % 5.5 < 1.3 ? 1 : 0;
  }

  // ---------- a guest led by hand ----------
  // The order: { s: seat, f: [x, y] from, g: [x, y] to, p: number of a place in ALL_SPOTS or -1, t: shared time, v: speed, e: [x, y] way out of the seat }
  const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
  const pt = (p) => Array.isArray(p) && p.length === 2 && num(p[0], 0, W) && num(p[1], 0, H);
  Bar.walk = function (m) {
    if (!m || typeof m !== 'object' || !pt(m.f) || !pt(m.g) || !num(m.t, 1, 1e11) || !num(m.v, 8, 120)) return false;
    T = now();                                               // a tab in the background has no frames: its clock must not stand still
    const a = agents.get(m.s), s = m.p >= 0 ? ALL_SPOTS[m.p] : null; if (!a || m.t > T + 20 || (m.p >= 0 && !s)) return false;
    if (a.held && m.t <= a.held.t) return m.t === a.held.t;                                                                     // known already
    let goal = m.g; if (!s && !isFree(goal[0], goal[1])) { goal = nearestFree(goal[0], goal[1]); if (!goal) return false; }       // rounded into a wall: take the floor next to it
    update(a); const led = a.held && !a.key, x = a.x, y = a.y, ex = pt(m.e) ? m.e : null, near = Math.hypot(x - m.f[0], y - m.f[1]), to = s ? { spot: s, x: s.x, y: s.y, state: s.pose, beer: false } : { spot: null, x: goal[0], y: goal[1], state: floorPose(goal[0], goal[1]) };
    a.held = m; a.key = false; setWalk(a, m.f, ex, to, Math.min(m.t, T), m.v);
    if (led && near > 0.5 && near < 90 && !(ex && near < 24)) {                                                                   // the news came a little late: no jump, he walks on from where this screen has him and is there in time
      const rest = Math.max(0.15, a.w.done - T); setWalk(a, [x, y], null, to, T, 1); const v = Math.max(24, Math.min(170, a.w.len / rest)); a.w.speed = v; a.w.done = T + a.w.len / v;
    }
    return true;
  };
  const floorPose = (x, y) => (onFloor(x, y, -6) && y > DANCE.y + 20 ? 'dance' : 'idle');
  Bar.unwalk = function (seat, t) { T = now(); const a = agents.get(seat); if (a && !a.key) freeGuest(a, t); };
  Bar.heldSeats = () => [...agents.values()].filter((a) => a.held).map((a) => a.g.seat);
  Bar.setClock = function (ms) { skew = ms || 0; T = now(); plans.clear(); for (const a of agents.values()) if (!a.held) a.r = -1; };
  Bar.clock = () => now();
  const MY_V = 72; let mark = null;
  const r2 = (v) => Math.round(v * 10) / 10;
  // the time of my order: never older than the last one, also when another device of mine has a fast clock
  const stampOf = (a) => { const t = Math.round(now() * 100) / 100; return a.held && a.held.t >= t ? Math.round((a.held.t + 0.01) * 100) / 100 : t; };
  const exitNow = (a) => { const e = exitOf(a.spot); return e && !isFree(a.x, a.y) ? e : null; };       // in a seat, or half way into it
  function order(x, y, p) { // a click: shown here at once, told to the others by opts.onWalk
    const a = agents.get(mySeat); if (!a) return; T = now(); update(a);
    const m = { s: mySeat, f: [r2(a.x), r2(a.y)], g: [r2(x), r2(y)], p: p == null ? -1 : p, t: stampOf(a), v: MY_V }, ex = exitNow(a); if (ex) m.e = ex;
    if (Bar.walk(m) && opts.onWalk) opts.onWalk(m);
  }
  function nearestFree(x, y, far) { for (let r = 0; r <= (far || 26); r += 2) for (let i = 0; i < (r ? 16 : 1); i++) { const u = x + Math.cos(i * Math.PI / 8) * r, v = y + Math.sin(i * Math.PI / 8) * r; if (v > WALL + 4 && isFree(u, v)) return [u, v]; } return null; }
  function clickWalk(wx, wy) { pressed.clear(); // a key that got stuck must not win over a click
    // a click: the seat or the place under it, or else the floor
    let best = -1, bd = 11;
    ALL_SPOTS.forEach((s, i) => { if (s.pose === 'waitBeer' || s.pose === 'chat' || (s.taken && s.taken.g.seat !== mySeat)) return; const cy = s.ax != null ? (s.hip != null ? s.hip + 6 : s.y - 8) : s.y - 6, d = Math.hypot(s.x - wx, (cy - wy) * 0.8); if (d < (s.ax != null ? bd : Math.min(bd, 7))) { bd = d; best = i; } });
    if (best >= 0) { const s = ALL_SPOTS[best]; mark = { x: s.x, y: s.ax != null && s.hip != null ? s.hip + 6 : s.y, t: T }; order(s.x, s.y, best); return true; }
    const f = nearestFree(wx, wy, 120); if (!f) return false;
    mark = { x: f[0], y: f[1], t: T }; order(f[0], f[1], -1); return true;
  }
  // ---------- the arrows / WASD, only in the full screen room. On my own screen he moves every frame; the others get a step five times a second ----------
  const pressed = new Set(); let keyAt = 0, keyDir = '';
  Bar.key = function (k, down) { if (down) pressed.add(k); else pressed.delete(k); };
  Bar.keysOff = () => pressed.clear();
  function tell(a, x, y) { const m = { s: mySeat, f: [r2(a.x), r2(a.y)], g: [r2(x), r2(y)], p: -1, t: stampOf(a), v: MY_V }; a.held = m; if (opts.onWalk) opts.onWalk(m); }
  function stepTo(a, dx, dy) { // one small step with sliding along walls and around corners
    if (isFree(a.x + dx, a.y + dy)) { a.x += dx; a.y += dy; return true; }
    if (dx && dy) { if (isFree(a.x + dx, a.y)) { a.x += dx; return true; } if (isFree(a.x, a.y + dy)) { a.y += dy; return true; } return false; }
    const d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    for (let o = 2; o <= 12; o += 2) for (const q of [o, -o]) { // something right in front: is there a way past it close by?
      const sx = uy * q, sy = ux * q; if (isFree(a.x + sx + ux * 4, a.y + sy + uy * 4) && clearLine(a.x, a.y, a.x + sx, a.y + sy)) { const k = Math.min(1, d / o); a.x += sx * k; a.y += sy * k; return true; }
    }
    return false;
  }
  function keyWalk(dt) {
    const a = mySeat != null ? agents.get(mySeat) : null; if (!a) { pressed.clear(); return; } if (!full) pressed.clear();
    const dx = (pressed.has('right') ? 1 : 0) - (pressed.has('left') ? 1 : 0), dy = (pressed.has('down') ? 1 : 0) - (pressed.has('up') ? 1 : 0);
    if (!dx && !dy) {
      if (!a.key) return; a.key = false; a.w = { pts: [[a.x, a.y]], at: [0], len: 0, t0: T, speed: MY_V, state: floorPose(a.x, a.y), spot: null, beer: false, done: T }; a.state = a.w.state; tell(a, a.x, a.y); return;
    }
    if (!a.key) { // take over from whatever he was doing; out of a seat or out of furniture first
      update(a); const e = exitNow(a); release(a); if (e) { a.x = e[0]; a.y = e[1]; } if (!isFree(a.x, a.y)) { const f = nearestFree(a.x, a.y, 80); if (f) { a.x = f[0]; a.y = f[1]; } }
      a.key = true; a.w = null; a.phoneOut = false; a.beer = 0; a.sip = 0; a.beerAt = 0; mark = null; keyAt = 0; if (!followMe) Bar.followMe();
    }
    const n = Math.hypot(dx, dy), way = MY_V * Math.min(0.25, dt), k = Math.max(1, Math.ceil(way / 1.5)), x0 = a.x, y0 = a.y;
    for (let i = 0; i < k; i++) if (!stepTo(a, dx / n * way / k, dy / n * way / k)) break;
    const went = Math.hypot(a.x - x0, a.y - y0); a.step += went; if (dx) a.face = dx; a.dir = dx ? 'side' : dy < 0 ? 'up' : 'down'; a.state = went > 0.01 ? 'walk' : 'idle';
    const dir = dx + ',' + dy + (went > 0.01); if (T >= keyAt || (dir !== keyDir && T >= keyAt - 0.32)) { keyAt = T + 0.42; keyDir = dir; let gx = a.x, gy = a.y; if (went > 0.01) for (let q = 2; q <= MY_V * 0.5; q += 2) { const x = a.x + dx / n * q, y = a.y + dy / n * q; if (!isFree(x, y)) break; gx = x; gy = y; } tell(a, gx, gy); }
  }
  // ---------- which picture a person shows right now ----------
  const BEAT = 76 / 60;                                    // the music's tempo: everybody dances in time with it and with the floor
  const FRONT4 = ['walk1', 'stand', 'walk2', 'stand'], BACK4 = ['bwalk1', 'bstand', 'bwalk2', 'bstand'], SIDE4 = ['side1', 'side2', 'side3', 'side4'];
  const Q = { f: 'stand', flip: false, dy: 0 };            // one shared answer, no garbage
  function poseOf(a) {
    const t = time + a.phase, n = Math.floor(time * BEAT * 2), up = a.spot && a.spot.up && a.state !== 'walk';
    Q.dy = 0; Q.flip = false;
    if (a.state === 'walk') {
      const s = Math.floor(a.step / 3.4) % 4;
      if (a.dir === 'side') { Q.f = SIDE4[s]; Q.flip = a.face < 0; } else { Q.f = (a.dir === 'up' ? BACK4 : FRONT4)[s]; Q.dy = s & 1 ? -0.5 : 0; }
      return;
    }
    if (a.state === 'sitBack' || a.state === 'sitFront') { Q.f = a.state; return; }
    if (a.state === 'dance') {
      const st = (a.phase * 10 | 0) % 5;                   // five styles, one per person
      const m = n + st, k = m & 3; Q.flip = !!((m >> 1) & 1);
      if (st === 0) { Q.f = k & 1 ? 'dance2' : 'dance1'; }
      else if (st === 1) { Q.f = k & 1 ? 'dance1' : 'dance3'; }
      else if (st === 2) { Q.f = k & 1 ? 'cheer' : 'dance2'; Q.dy = k & 1 ? -2 : 0; }
      else if (st === 3) { Q.f = ['dance3', 'side1', 'spin', 'side1'][k]; Q.flip = k === 3; }
      else { Q.f = ['dance3', 'dance2', 'dance1', 'cheer'][k]; Q.dy = k === 3 ? -1.5 : 0; }
      return;
    }
    if (a.state === 'sing') { Q.f = 'sing'; Q.flip = !!((n >> 2) & 1); Q.dy = n & 1 ? -0.5 : 0; return; }
    if (a.state === 'play') { Q.f = up ? 'play' : 'front'; Q.flip = !!(Math.floor(t * 2.6) & 1); return; }
    if (a.state === 'darts') { Q.f = t % 3.2 < 0.35 ? 'bwalk1' : 'bstand'; return; }
    if (a.state === 'pool') { Q.f = 'pool'; Q.flip = a.face < 0; return; }
    if (a.state === 'chat') { // they take turns; alone he looks at his phone
      const c = SPOTS.chat, i = c.indexOf(a.spot), o = c[i ^ 1].taken, left = i & 1; Q.flip = a.face < 0;
      if (!o || o.state !== 'chat') { Q.f = 'phone'; return; }
      Q.f = (Math.floor(time / 2.4 + (i >> 1) * 0.7) & 1) === left && t % 0.9 < 0.6 ? 'talk' : a.beer > 0 && a.sip > 0 ? 'drink' : 'listen'; return;
    }
    if (up) { Q.f = 'bstand'; Q.dy = a.state === 'vibe' && n & 1 ? 0.5 : 0; return; }
    Q.flip = a.face < 0;
    if (a.emoT > 0 && (a.emo === 'hi' || a.emo === 'gm')) { Q.f = 'wave'; return; }
    if (a.beer > 0 && a.sip > 0) { Q.f = 'drink'; return; }
    if (a.state === 'drink') { // at a table: sip, turn to the others, tell them something
      const n = Math.floor(t / 2.2) % 5; if (!a.beer && n === 0) { Q.f = 'drink'; return; } if (a.spot && a.spot.face && n > 1) { Q.f = n === 3 && t % 0.9 < 0.6 ? 'talk' : 'listen'; return; }
    }
    if (a.state === 'idle' && a.phoneOut && !a.beer) { Q.f = 'phone'; return; }
    Q.f = t % 4.1 < 0.14 ? 'blink' : Math.floor(t * 0.8) & 1 ? 'breathe' : 'stand';
  }
  function box(a) {
    const x = snap(a.x - UW / 2), s = a.spot;
    const y = (a.state === 'sitBack' || a.state === 'sitFront') && s && s.hip != null ? s.hip - 41 / K : snap(a.y - FOOT / K);
    return { x, y, w: UW, h: UH };
  }
  // which light falls on a place (16-unit cells, worked out once)
  const LAMPS_ON = [ // x, y, half width, half height, kind
    [340, 120, 90, 60, 1], [480, 120, 90, 60, 1], [152, 250, 92, 60, 1], [410, 296, 120, 66, 1], [53, 352, 60, 50, 1], [167, 352, 60, 50, 1], [111, 420, 100, 44, 1], [716, 120, 84, 60, 2], [174, 104, 70, 44, 3], [255, 112, 44, 40, 2], [561, 112, 20, 40, 3], [590, 112, 26, 40, 2], [34, 110, 50, 40, 1],
    [592, 290, 46, 60, 2], [670, 290, 44, 60, 4], [748, 290, 46, 60, 3], [592, 380, 46, 60, 3], [670, 390, 44, 60, 2], [748, 380, 46, 60, 4]
  ].concat(Scene.TABLES.map((t) => [t.x, t.y, 40, 34, 1]), Scene.BARRELS.map((t) => [t.x, t.y, 34, 28, 1]));
  const LW = Math.ceil(W / 16), LIT = new Uint8Array(LW * Math.ceil(H / 16));
  for (let i = 0; i < LIT.length; i++) { const x = (i % LW) * 16 + 8, y = Math.floor(i / LW) * 16 + 8; let b = 0.12, v = 0; for (const [lx, ly, rx, ry, k] of LAMPS_ON) { const q = 1 - ((x - lx) / rx) ** 2 - ((y - ly) / ry) ** 2; if (q > b) { b = q; v = k * 2 + (lx > x ? 1 : 0); } } LIT[i] = v; }
  const lightOn = (a) => LIT[Math.min(LIT.length - 1, Math.max(0, (a.y >> 4) * LW + (a.x >> 4)))];
  const MUG_X = { stand: 12.5, breathe: 12.5, blink: 12.5, walk1: 12.5, walk2: 12.5, side1: 9, side2: 10, side3: 11, side4: 10, listen: 10 };   // where the hand is; no mug in other poses
  // draws one person (and the mug) in one or two blits; the left-looking picture is the same one, mirrored
  function drawPerson(g, a) {
    poseOf(a);
    if (a.state !== "walk" || !(time < a.liT && a.liT - time < 4)) { a.li = lightOn(a); a.liT = time + 3; } const li = a.li; a.spr.want = li > 1 && Q.flip && a.state !== "dance" && a.state !== "play" && a.state !== "sing" ? li ^ 1 : li;       // dancers turn too often to repaint them
    const b = box(a), i = frameReady(a.spr, FI[Q.f]), y = Q.dy ? snap(b.y + Q.dy) : b.y, f = Q.f, flip = Q.flip;
    if (flip) g.setTransform(-SC, 0, 0, SC, Math.round((2 * b.x + UW) * SC) - OX, -OY);
    g.drawImage(a.spr.c, i * PW, a.spr.sy, PW, PH, b.x, y, UW, UH);
    if (a.beer > 0 && f !== 'drink') {
      if (a.state === 'sitBack') { if (a.sip > 0) g.drawImage(mugImg, b.x + 12.5, y + 5, 5, 6); }
      else if (MUG_X[f]) g.drawImage(mugImg, b.x + MUG_X[f], y + 17, 5, 6);
    }
    if (flip) g.setTransform(SC, 0, 0, SC, -OX, -OY);
    return b;
  }

  // ---------- barkeep ----------
  const keep = { x: 410, tx: 410, act: 'idle', t: 2, say: '', sayT: 0, target: null, queue: [], orders: [], then: null, lookAt: null, lookT: 0 };
  function keepSay(text) { keep.say = String(text || ''); keep.sayT = Math.min(9, 3 + keep.say.length * 0.06); }
  function keepQueue(item) {
    if (keep.queue.length < 2 && !keep.queue.some((q) => q.act === item.act)) keep.queue.push(item);
    else if (item.say) keepSay(item.say);
  }
  function updateKeep(dt) { // the raccoon follows the shared clock too: a beer for whoever just sat down, otherwise something to do, a new thing every 7 seconds
    keep.sayT -= dt; keep.lookT -= dt;
    if (ev.k === 'bottle') { keep.act = 'catch'; keep.target = null; const d = ev.x - 10 - keep.x; if (ev.t > 0.25 && Math.abs(d) > 0.5) keep.x += Math.sign(d) * Math.min(Math.abs(d), 60 * dt); return; }
    if (keep.mine) { if ((keep.mine.t -= dt) > 0) { keep.act = keep.mine.act; keep.t = keep.mine.t; return; } keep.mine = null; }
    if (keep.queue.length) { const q = keep.queue.shift(); keep.mine = { act: q.act, t: q.t }; if (q.say) keepSay(q.say); return; }         // he answers the one who talks to him
    let a = null; for (const o of agents.values()) if (o.beerAt && T > o.beerAt - 5 && T < o.beerAt + 0.8 && (!a || o.beerAt < a.beerAt || (o.beerAt === a.beerAt && o.g.seat < a.g.seat))) a = o;
    const b = Math.floor(T / 7), left = 7 - T % 7, go = h01(b, 11, 1) < 0.55, act = ['wipe', 'polish', 'shake', 'juggle', 'phone', 'idle', 'idle'][Math.floor(h01(b, 12, 1) * 7)];
    let hb = b; for (let i = 0; i < 12 && !(h01(hb, 11, 1) < 0.55); i++) hb--;                                                                // the place he went to last
    const to = a ? Math.max(320, Math.min(508, a.x)) : 322 + 184 * h01(hb, 13, 1), d = to - keep.x;
    keep.target = a;
    if (Math.abs(d) > 0.6) { keep.act = 'walk'; keep.tx = to; keep.x += Math.sign(d) * Math.min(Math.abs(d), (a ? 62 : 34) * dt); return; }
    if (a) { const r = a.beerAt - T; if (r > 2.6) { keep.act = 'idle'; keep.t = 1; } else if (r > 0) { keep.act = 'pourServe'; keep.t = r; } else { keep.act = 'serve'; keep.t = 0.8 + r; } return; }
    if (keep.act === 'walk' && act === 'phone' && go && opts.barkeepSay && keep.sayT <= 0) keepSay(opts.barkeepSay(h01(b, 14, 1)));
    keep.act = act; keep.t = left;
  }
  function line(g, x0, y0, x1, y1, w, c) {
    g.fillStyle = c;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K;
    for (let i = 0; i <= n; i++) g.fillRect(half(x0 + (x1 - x0) * i / n), half(y0 + (y1 - y0) * i / n), w, w);
  }
  // ---------- emotes: small bubbles over heads ----------
  let emoB = -1;
  function emote(a, name, sec) { if (a && a.spr && Scene.EMOTES.includes(name)) { a.emo = name; a.emoT = sec || 2.2; } }
  function updateEmotes(dt) {
    for (const a of agents.values()) if (a.emoT > 0) a.emoT -= dt;
    const b = Math.floor(T / 1.5); if (b === emoB) return; emoB = b; if (!seats.length) return;
    const a = agents.get(seats[Math.floor(h01(b, 21, 1) * seats.length)]), p = h01(b, 22, 1); if (!a || a.emoT > 0 || a.state === 'walk') return;
    if (a.state === 'dance' || a.state === 'sing') emote(a, p < 0.7 ? 'note' : 'heart');
    else if (a.beer > 0) emote(a, p < 0.6 ? 'beer' : 'heart');
    else if (a.state === 'sitFront') emote(a, p < 0.6 ? 'zzz' : 'laugh');
    else if (a.state === 'play' || a.state === 'darts' || a.state === 'pool') emote(a, p < 0.5 ? 'wow' : 'laugh');
    else if (a.state === 'chat') emote(a, p < 0.6 ? 'dots' : 'laugh');
  }
  function drawEmotes(g) {
    for (const a of agents.values()) if (a.emoT > 0 && a.spr) {
      const b = box(a), up = a.emoT > 2 ? 1 : 0;
      g.drawImage(scene.emotes, Scene.EMOTES.indexOf(a.emo) * 10 * K, 0, 10 * K, 9 * K, b.x + 6, snap(b.y - 9 + up), 10, 9);
    }
  }

  // ---------- small events, one at a time ----------
  const ev = { k: null, t: 0, next: 9, x: 0, last: '' };
  const MOUSE = [[631, 99], [612, 124], [580, 152], [553, 152]];
  function updateEvents() { // one small event every 26 seconds, the same for everybody
    const b = Math.floor(T / 26), t = T % 26 - 4, k = ['mouse', 'star', 'weed', 'bottle'][Math.floor(h01(b, 31, 1) * 4)];
    if (t < 0 || t > { mouse: 9, star: 1.1, weed: 17, bottle: 3.2 }[k]) { ev.k = null; return; }
    if (!ev.k && k === 'bottle') { if (t > 1) return; ev.x = Math.max(328, Math.min(516, keep.x + (h01(b, 32, 1) < 0.5 ? -20 : 34))); }
    ev.k = k; ev.t = t;
  }
  function drawBottle(g, x, y, r) { // r: 0 upright, 1 tilted, 2 lying
    if (r === 2) { g.fillStyle = OUT; g.fillRect(x - 6, y - 2.5, 12, 5); g.fillStyle = '#35b56a'; g.fillRect(x - 5, y - 2, 7, 4); g.fillRect(x + 2, y - 1, 3, 2); g.fillStyle = '#e9dcc0'; g.fillRect(x - 3, y - 2, 3, 4); return; }
    const k = r ? 1 : 0; g.fillStyle = OUT; g.fillRect(x - 2.5, y - 8, 5, 9); g.fillRect(x - 1.5 + k, y - 12, 3, 5);
    g.fillStyle = '#35b56a'; g.fillRect(x - 2, y - 7.5, 4, 8); g.fillRect(x - 1 + k, y - 11.5, 2, 4); g.fillStyle = '#e9dcc0'; g.fillRect(x - 2, y - 5, 4, 3); g.fillStyle = '#c8ffdc'; g.fillRect(x - 1.5, y - 7, 0.5, 2);
  }
  function along(pts, p) { const s = Math.max(0, Math.min(0.9999, p)) * (pts.length - 1), i = Math.floor(s), f = s - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }
  function drawFloorEvents(g) { // under the people
    if (ev.k !== 'mouse') return;
    const t = ev.t, back = t > 5, [mx, my] = along(MOUSE, back ? 1 - (t - 5) / 2.6 : Math.min(1, t / 2.6)), x = snap(mx), y = snap(my), run = t < 2.6 || back, l = back ? 1 : -1;
    if (t < 2.6 || (t < 5 && Math.floor(t * 6) & 1)) { g.fillStyle = '#d9a860'; g.fillRect(549, 151, 2, 1.5); }
    if (my < 100) return;
    g.fillStyle = OUT; g.fillRect(x - 3.5, y - 3.5, 7, 4); g.fillStyle = '#a7a3b4'; g.fillRect(x - 3, y - 3, 6, 3); g.fillStyle = '#d0ccd8'; g.fillRect(x + l * 2 - 0.5, y - 4, 1.5, 1.5);
    g.fillStyle = '#f0a0a8'; g.fillRect(x + (l < 0 ? 3 : -6), y - 1 - (run && Math.floor(t * 12) & 1 ? 0.5 : 0), 3, 0.5); g.fillStyle = '#111'; g.fillRect(x + l * 2, y - 2.5, 0.5, 0.5);
    if (back) { g.fillStyle = '#d9a860'; g.fillRect(x + l * 4 - 1, y - 2, 2, 1.5); }
  }
  function drawWallEvents(g) {
    if (ev.k === 'star') { const p = ev.t / 1.1, x = 70 + p * 18, y = 30 + p * 7; g.fillStyle = '#ffffff'; g.fillRect(snap(x), snap(y), 1, 0.5); g.fillStyle = 'rgba(160,190,255,0.6)'; g.fillRect(snap(x - 4), snap(y - 1), 4, 0.5); }
    // a moth that cannot leave the right lamp either
    const a = time * 2.3, mx = snap(480 + Math.sin(a) * 9 + Math.sin(a * 2.7) * 4), my = snap(27 + Math.sin(a * 1.6) * 5); g.fillStyle = '#e8dcc0';
    if (Math.floor(time * 14) & 1) g.fillRect(mx - 1.5, my, 3, 0.5); else { g.fillRect(mx - 1, my - 1, 0.5, 1); g.fillRect(mx + 0.5, my - 1, 0.5, 1); } g.fillRect(mx - 0.5, my, 1, 1);
  }
  // the tumbleweed rolls between the people, so it is sorted with them
  const weed = { sy: 186, x: -20, fx: true };
  function drawWeed(g) { const t = ev.t, x = snap(-14 + t * 50), h = Math.abs(Math.sin(t * 3.4)) * 6; g.fillStyle = 'rgba(18,8,40,0.5)'; g.fillRect(x - 5, 185.5, 10, 1.5); g.drawImage(scene.weed[Math.floor(t * 9) & 3], x - 7, snap(172 - h), 14, 14); }

  // an arm with an elbow: outline first, then fur, in half-unit steps
  function limb(g, x0, y0, x1, y1, out, c, l) { // outline, fur, then tufts on both edges; the forearm is lighter
    const mx = (x0 + x1) / 2 + out, my = (y0 + y1) / 2 + 1.5, parts = [[x0, y0, mx, my], [mx, my, x1, y1]];
    for (const [w, col, o] of [[5, OUT, 0], [4, c, 0.5]]) for (const q of parts) line(g, q[0] - 2.5 + o, q[1] - 2.5 + o, q[2] - 2.5 + o, q[3] - 2.5 + o, w, col);
    parts.forEach((q, k) => {
      const n = Math.max(2, Math.round(Math.hypot(q[2] - q[0], q[3] - q[1]) / 2.5));
      for (let i = 0; i <= n; i++) {
        const x = half(q[0] + (q[2] - q[0]) * i / n), y = half(q[1] + (q[3] - q[1]) * i / n), d = i & 1;
        g.fillStyle = OUT; g.fillRect(x - 3.5, y - 0.5 + d, 1.5, 1.5); g.fillRect(x + 2, y - 1 + d, 1.5, 1.5); g.fillStyle = c; g.fillRect(x - 3, y - 0.5 + d, 1, 1); g.fillRect(x + 2, y - 1 + d, 1, 1);
        g.fillStyle = k ? l : '#a9a6b4'; g.fillRect(x - 1.5, y - 1 + d, 1, 1.5); if (k) g.fillRect(x, y - 0.5, 1, 1); g.fillStyle = '#5d5a6a'; g.fillRect(x + 1, y + d * 0.5, 0.5, 1.5);
      }
    });
  }
  function paw(g, x, y) {
    g.fillStyle = OUT; g.fillRect(x - 3, y - 2.5, 6, 5); g.fillStyle = '#2e2b36'; g.fillRect(x - 2.5, y - 2, 5, 4);
    g.fillStyle = '#5a5666'; g.fillRect(x - 2, y - 2, 1, 1); g.fillRect(x - 0.5, y - 2, 1, 1); g.fillRect(x + 1, y - 2, 1, 1);
  }
  function drawKeep(g) {
    const cx = snap(keep.x), act = keep.act, walking = act === 'walk', R = window.Raccoons;
    const lift = walking || (act === 'catch' && ev.t < 0.9) ? (Math.floor(time * 8) & 1) * 0.5 : 0, top = 66 - lift;
    // he looks at: the person who just wrote, the guest he serves, the place he walks to; otherwise he glances around
    let lx = null;
    if (keep.lookT > 0 && keep.lookAt && !keep.lookAt.gone) lx = keep.lookAt.x;
    else if (act === 'catch') lx = ev.t < 0.9 ? ev.x : null;
    else if (keep.target && !keep.target.gone) lx = keep.target.x;
    else if (walking) lx = keep.tx;
    else { const n = Math.floor(time / 2.7) % 5; lx = n === 1 ? cx - 60 : n === 3 ? cx + 60 : null; }
    const look = lx == null || Math.abs(lx - cx) < 12 ? 0 : lx < cx ? -1 : 1;
    const mood = act === 'catch' ? (ev.t < 1.4 ? 'wow' : 'happy') : keep.sayT > 0.6 && Math.floor(time * 7) & 1 ? 'talk' : act === 'wave' || act === 'hand' || act === 'serve' ? (keep.t < 0.45 ? 'wink' : 'happy') : act === 'phone' || (keep.lookT > 0 && keep.sayT <= 0) ? (time % 4.3 < 0.14 ? 'blink' : 'think') : act === 'juggle' || act === 'shake' ? 'happy' : act === 'idle' && time % 19 < 1.1 ? 'wink' : time % 4.3 < 0.14 ? 'blink' : 'open';
    const breath = Math.floor(time * 0.9) & 1, tail = Math.floor(time * (walking ? 7 : act === 'wave' ? 5 : 2)) & 3, ear = time % 5.7 < 0.16 || (time + 0.3) % 5.7 < 0.16 ? 1 : 0;
    const s = Math.sin(time * 9), ly = top + 24;
    let hl = [cx - 12, 102], hr = [cx + 12, 102];            // paws rest on the counter
    const pouring = act === 'pourFor' || act === 'pourServe', toLeft = keep.target && keep.target.spot && keep.target.x < cx;
    if (act === 'wipe') hr = [snap(cx + 14 + Math.sin(time * 5) * 6), 103];
    if (act === 'polish') { hl = [cx - 4, 93]; hr = [snap(cx + 3 + Math.sin(time * 10) * 1.5), 91]; }
    if (act === 'shake') { hl = [cx - 4, snap(top + 32 + s * 3)]; hr = [cx + 4, snap(top + 30 + s * 3)]; }
    if (pouring) { hl = [cx - 15, top + 18]; hr = [cx - 4, 101]; }
    if (act === 'phone') hr = [cx + 13, top + 26];
    if (act === 'serve') { hl = [cx - 4, 102]; hr = [cx + 4, 102]; }
    if (act === 'hand') { if (toLeft) hl = [cx - 17, 94]; else hr = [cx + 17, 94]; }
    if (act === 'wave') hr = [snap(cx + 17 + s * 2), top + 8];
    if (act === 'juggle') { hl = [cx - 14, snap(top + 24 + Math.sin(time * 7) * 2)]; hr = [cx + 14, snap(top + 24 - Math.sin(time * 7) * 2)]; }
    if (act === 'catch' && ev.t > 0.7) hr = [cx + 15, ev.t < 1.4 ? top + 4 : top + 9];
    const Z = 0.66, FY = 71, small = (h) => [snap(cx + (h[0] - cx) * Z), snap(104 - (104 - h[1]) * Z)];
    hl = small(hl); hr = small(hr);
    if (act === 'juggle') for (let i = 0; i < 3; i++) { // three bottles fly a loop over his head
      const a = time * 4.2 + i * 2.094, sn = Math.sin(a), x = snap(cx + Math.cos(a) * 11), y = snap(sn > 0 ? 93 - sn * 22 : 93 - sn * 2);
      if (sn > -0.1) drawBottle(g, x, y, Math.floor(a * 2) % 3 === 2 ? 2 : Math.floor(a * 2) & 1);
    }
    const px = (h) => [Math.round((h[0] - cx) * 2) + R.FX, Math.round((h[1] - FY) * 2)];
    g.drawImage(R.figure(tail, breath, px(hl), px(hr), mood === 'open' || mood === 'wow' ? 'plain' : mood, look), cx - R.FX / 2, FY - lift, R.FW / 2, R.FH / 2);
    // ---- what he holds ----
    const F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    if (act === 'wipe') { F(hr[0] - 5, 102, 10, 3, OUT); F(hr[0] - 4.5, 102.5, 9, 2, '#f0ece2'); F(hr[0] - 4.5, 104, 9, 0.5, '#b9b2a4'); F(hr[0] - 2, 102.5, 0.5, 2, P_PINK); F(hr[0] + 2, 102.5, 0.5, 2, P_PINK); }
    if (act === 'polish') { const x = hl[0] - 2.5, y = hl[1] - 6; F(x, y, 5, 7, OUT); F(x + 0.5, y + 0.5, 4, 6, '#c8e6ff'); F(x + 1, y + 1, 0.5, 4, '#ffffff'); F(hr[0] - 2, hr[1] - 2, 4, 3, '#f0ece2'); F(hr[0] - 2, hr[1] + 0.5, 4, 0.5, '#b9b2a4'); if (time % 1.6 < 0.2) { F(x + 4, y - 2, 0.5, 2.5, '#ffffff'); F(x + 3, y - 1, 2.5, 0.5, '#ffffff'); } }
    if (act === 'shake') { const y = hl[1] - 4; F(cx - 2.5, y - 1, 5, 9, OUT); F(cx - 2, y + 1, 4, 6.5, '#c8ccd6'); F(cx - 1.5, y - 0.5, 3, 2, '#8f949f'); F(cx - 1.5, y + 1.5, 0.5, 5.5, '#ffffff'); F(cx + 1.5, y + 1, 0.5, 6.5, '#8f949f'); }
    if (pouring) {
      const tilt = Math.min(1, (2.6 - keep.t) / 0.6), x = hl[0], y = hl[1];
      F(x - 2.5, y - 10, 5, 10, OUT); F(x - 2, y - 9.5, 4, 9, '#35b56a'); F(x - 2, y - 6, 4, 3, '#e9dcc0'); F(x + 2, y - 11, 4 * tilt, 3, OUT); F(x + 2, y - 10.5, 4 * tilt, 2, '#35b56a');
      if (tilt === 1) { F(x + 6, y - 9, 1, 104 - y + 2, 'rgba(241,184,42,0.95)'); F(x + 6, y - 9, 0.5, 104 - y + 2, '#ffe9a0'); }
      F(x + 4, 95, 6, 9, OUT); F(x + 4.5, 95.5, 5, 8, 'rgba(200,230,255,0.8)'); const fill = Math.max(0, Math.min(6, (2 - keep.t) * 4)); F(x + 4.5, 103.5 - fill, 5, fill, '#f1b82a'); if (fill > 2) F(x + 4.5, 103 - fill, 5, 1.5, '#ffffff');
    }
    if (act === 'hand') g.drawImage(mugImg, (toLeft ? hl[0] - 5 : hr[0] + 0.5), (toLeft ? hl[1] : hr[1]) - 5, 5, 6);
    if (act === 'phone') { const x = hr[0] - 1.5, y = hr[1] - 6; F(x - 0.5, y - 0.5, 5, 7.5, OUT); F(x, y, 4, 6.5, '#25222e'); F(x + 1.5, y + 1, 1, 1, '#8d90a3'); F(x + 0.5, y + 5.5, 3, 0.5, '#5a5666'); }
    if (ev.k === 'bottle') {
      const t = ev.t, bx = snap(ev.x);
      if (t < 0.9) drawBottle(g, snap(bx + Math.sin(t * 26) * 0.8), 72, Math.sin(t * 26) > 0 ? 1 : 0);
      else if (t < 1.4) { const q = (t - 0.9) / 0.5; drawBottle(g, bx, snap(72 + (hr[1] - 73) * q - 10 * Math.sin(q * 3.14)), q > 0.3 && q < 0.8 ? 2 : 1); }
      else { drawBottle(g, hr[0], hr[1] - 1, 0); if (Math.floor(t * 5) & 1) { F(hr[0] + 5, hr[1] - 12, 0.5, 2, '#fff0a8'); F(hr[0] - 5, hr[1] - 12, 0.5, 2, '#fff0a8'); F(hr[0], hr[1] - 17, 0.5, 2, '#fff0a8'); } }
    }
  }
  const P_PINK = '#ff6fb5';

  // ---------- an ad on the dance floor ----------
  // Every 3-5 minutes the floor turns into a LED screen for a while. The ads come from CONFIG.ads in app.js: { lines: ['UP TO', 'FOUR LINES'], url }.
  const AD = { at: 60, on: null, t0: 0, n: 0, style: 0, show: 24 }, AD_HUES = [['#ffd23f', '#fff0a3'], ['#ff6fb5', '#ffd0e8'], ['#5be1ff', '#d6f8ff']];
  function adBuild(ad) {
    const D = DANCE, font = Scene.FONT, lines = ad.lines.slice(0, 4).map((l) => String(l).toUpperCase()), wide = (l) => [...l].reduce((n, ch) => n + (font[ch] || font[' '])[0].length + 1, -1);
    const s = Math.max(1, Math.min(6, Math.floor((D.w - 24) / Math.max(...lines.map(wide))), Math.floor((D.h - 32) / (lines.length * 7 - 2)))), top = Math.round((D.h - (lines.length * 7 - 2) * s) / 2), cells = [];
    lines.forEach((l, j) => {
      let x = Math.round((D.w - wide(l) * s) / 2);
      for (const ch of l) { const a = font[ch] || font[' ']; a.forEach((row, r) => [...row].forEach((v, i) => { if (v === '1') cells.push({ x: x + i * s, y: top + (j * 7 + r) * s, j }); })); x += (a[0].length + 1) * s; }
    });
    const lamp = (g, c, x, y) => { const h = AD_HUES[c.j % 3], o = s > 2 ? 0.5 : 0; g.fillStyle = h[0]; g.fillRect(x + o, y + o, s - o * 2, s - o * 2); if (s > 3) { g.fillStyle = h[1]; g.fillRect(x + 1.5, y + 1.5, s - 3, s - 3); } };
    const back = Scene.make(D.w, D.h, (g) => {
      g.fillStyle = '#0d0818'; g.fillRect(0, 0, D.w, D.h); g.fillStyle = '#1c1238'; for (let y = 8; y < D.h - 8; y += 4) for (let x = 8; x < D.w - 8; x += 4) g.fillRect(x + 1, y + 1, 2, 2);
      for (const c of cells) { g.fillStyle = '#0d0818'; g.fillRect(c.x - 1.5, c.y - 1.5, s + 3, s + 3); }
      g.fillStyle = '#8a7fb8'; const tag = 'AD'; let x = D.w - 18; for (const ch of tag) { font[ch].forEach((row, r) => [...row].forEach((v, i) => { if (v === '1') g.fillRect(x + i, D.h - 14 + r, 1, 1); })); x += 4; }
    });
    return { ad, s, cells, lamp, back, full: Scene.make(D.w, D.h, (g) => cells.forEach((c) => lamp(g, c, c.x, c.y))) };
  }
  let adForce = 0;
  function adTick() {
    const ads = opts.ads || [], b = Math.floor(T / 240), t = adForce ? T - adForce : T % 240 - 60; if (!ads.length) return false;
    if (t >= AD.show || t < 0) { adForce = 0; if (AD.on) { AD.on = null; if (hover === 'ad') { hover = null; renderTip(); } } return false; }
    if (!AD.on) { AD.on = adBuild(ads[b % ads.length]); AD.style = b % 3; }
    AD.t0 = time - t; return true;
  }
  function drawAd(g) {
    const D = DANCE, A = AD.on, t = time - AD.t0, left = AD.show - t, p = Math.min(1, t / 1.6, left / 0.8);
    g.drawImage(A.back, D.x, D.y, D.w, D.h);
    if (CALM || p >= 1) g.drawImage(A.full, D.x, D.y, D.w, D.h);
    else for (const c of A.cells) {
      if (AD.style === 0) { if (Math.hypot(c.x + 3 - D.w / 2, c.y + 3 - D.h / 2) < p * 140) A.lamp(g, c, D.x + c.x, D.y + c.y); }        // from the middle outwards
      else if (AD.style === 1) { if (c.x + c.j * 60 < p * (D.w + 180)) A.lamp(g, c, D.x + c.x, D.y + c.y); }                              // written line by line
      else { const dx = Math.round((1 - p) * (1 - p) * 30) * 8 * (c.j % 2 ? -1 : 1), x = c.x + dx; if (x > 6 && x < D.w - 6 - A.s) A.lamp(g, c, D.x + x, D.y + c.y); }   // lines slide in from both sides
    }
    const k = CALM ? 0 : Math.floor(time * 4), bulb = (x, y, i) => { g.fillStyle = (i + k) % 3 === 0 ? (hover === 'ad' ? '#ffffff' : '#ffd23f') : '#57256e'; g.fillRect(D.x + x, D.y + y, 2, 2); };   // running bulbs around the screen
    let i = 0; for (let x = 4; x <= D.w - 6; x += 7) bulb(x, 3, i++); for (let y = 10; y <= D.h - 10; y += 7) bulb(D.w - 5, y, i++); for (let x = D.w - 6; x >= 4; x -= 7) bulb(x, D.h - 5, i++); for (let y = D.h - 10; y >= 10; y -= 7) bulb(3, y, i++);
  }
  const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);      // no flicker, no sweeping beams

  // ---------- live details: each is a handful of rects or one blit of a ready picture ----------
  const flame = (g, x, y, s) => { const k = Math.floor(time * 8 + s) % 3; g.fillStyle = '#ff8a3a'; g.fillRect(x - 0.5, y - 0.5, 2, 1.5); g.fillStyle = '#ffd23f'; g.fillRect(x, y - (k === 1 ? 2 : 1.5), 1, 3); g.fillStyle = '#fff3c8'; g.fillRect(x + (k === 2 ? 0.5 : 0), y, 0.5, 1); };
  function drawDynamic(g) {
    const F = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, beat = time * BEAT, hit = beat % 1 < 0.22;
    // neon: the I dies for a moment now and then; GM stutters once in 11 s
    g.drawImage(CALM ? scene.neon.on : time % 7 < 0.09 || (time % 13 > 12.4 && Math.floor(time * 18) & 1) ? scene.neon.off : scene.neon.on, 362, 2, 96, 20);
    g.drawImage(!CALM && time % 11 < 0.5 && Math.floor(time * 16) & 1 ? scene.neon.gm0 : scene.neon.gm, 199, 26, 30, 20);
    // rain
    g.fillStyle = '#8fa4e8';
    for (const wx of WIN) for (let i = 0; i < 12; i++) { const c = (i * 7.3 + wx) % 21.5; if (c > 9.5 && c < 12) continue; const y = 28 + ((time * (55 + (i % 4) * 6) + i * 13) % 24); if (y < 38.5 || y > 41.5) g.fillRect(wx + c, y, 0.5, 2); }
    // string lights: one bulb in four rests
    g.fillStyle = '#a8642e'; const tw = Math.floor(time * 1.5); Scene.BULBS.forEach((b, i) => { if ((i * 7 + tw) % 4 === 0) g.fillRect(b[0], b[1], 1, 1.5); });
    // jukebox
    for (let i = 0; i < 5; i++) { const h = 2 + Math.floor((Math.sin(time * 6 + i * 1.7) + 1) * 10) / 2; F(248 + i * 3, 71 - h, 2, h, ['#ff6fb5', '#ffd36b', '#5fd4ff', '#6fe39a', '#a57bff'][i]); }
    for (let i = 0; i < 3; i++) { const y = 57 + ((time * 14 + i * 13) % 38); F(243, y, 2, 4, "#ffffff"); F(265, 152 - y, 2, 4, "#ffffff"); }   // side lights stay inside the tubes (y 57..99)
    // arcade 1: pong plays itself. arcade 2: loading, 99 %
    const px = Math.abs((time * 14) % 24 - 12), py = Math.abs((time * 9) % 22 - 11); F(553, 56, 16, 14, '#0d1a2e'); for (let i = 0; i < 4; i++) F(560.5, 57 + i * 3.5, 0.5, 2, '#3d6f9a'); F(554, 56.5 + Math.min(9, py), 1, 4, '#5fd4ff'); F(567, 56.5 + Math.min(9, 11 - py), 1, 4, '#ff6fb5'); F(555.5 + px * 0.85, 57 + py, 1, 1, '#ffffff');
    F(579, 56, 16, 14, '#1c0d2e'); F(581, 64, 12, 3, '#57256e'); F(581.5, 64.5, 10.5 - (time % 9 < 1 ? 2 : 0), 2, '#ffd36b'); for (let i = 0; i < 3; i++) if (Math.floor(time * 2) % 4 > i) F(584 + i * 3, 59, 1.5, 1.5, '#ff6fb5');
    // dance floor: one ready picture per beat, and coloured spots that run over it
    g.drawImage(scene.dance[Math.floor(beat) % 6], DANCE.x, DANCE.y, DANCE.w, DANCE.h);
    if (adTick()) drawAd(g); else for (let i = 0; i < 7; i++) { const a = time * 0.6 + i * 0.9; g.drawImage(scene.spots[i % 4], snap(DANCE.x + DANCE.w / 2 - 8 + Math.cos(a) * (45 + i * 8)), snap(DANCE.y + DANCE.h / 2 - 3 + Math.sin(a * 1.3) * (34 + i * 5)), 16, 7); }
    // footlights breathe with the song
    g.fillStyle = hit ? '#ffffff' : '#ffd36b'; for (let x = 654; x < 796; x += 14) if (x < 700 || x > 732) g.fillRect(x - 1, 137, 3, 0.5);
    drawWallEvents(g);
  }
  // things in front of people: beams, mirror ball, dust, pulses
  function drawAir(g) {
    const beat = time * BEAT, hit = beat % 1 < 0.22, B = Scene.BEAM;
    if (!slowMode && !CALM) g.drawImage(scene.beams[Math.floor(time * 5) % B.n], B.x, B.y, B.w, B.h);
    g.drawImage(scene.ball[Math.floor(time * 5) & 3], 662.5, 186, 15, 40);
    if (hit) { g.fillStyle = '#8a6ae0'; for (const s of Scene.SPEAKERS) { g.fillRect(s.x - 2.5, s.y - 13.5, 5, 5); g.fillRect(s.x - 1.5, s.y - 26.5, 3, 3); } }
    for (const t of Scene.TABLES) if (t.k === 0) flame(g, t.x - 1, t.y - 23.5, t.x); flame(g, 405, 266.5, 1);
    g.fillStyle = '#e8c890';                  // dust in the lamp light
    for (let i = 0; i < 18; i++) { const c = i % 3 === 0 ? 716 : i % 3 === 1 ? 340 : 480, p = (time * (0.02 + (i % 5) * 0.006) + i * 0.137) % 1, y = 30 + p * 74; if (Math.sin(time * 1.7 + i) > -0.3) g.fillRect(snap(c + Math.sin(time * 0.5 + i * 2.1) * (4 + p * 18)), snap(y), 0.5, 0.5); }
    // music notes over the jukebox and the piano when someone plays
    const notes = (x, y) => { for (let i = 0; i < 2; i++) { const p = (time * 0.4 + i * 0.5) % 1, nx = snap(x + Math.sin(p * 7 + i) * 3), ny = snap(y - p * 18); g.fillStyle = p > 0.75 ? 'rgba(255,111,181,0.5)' : '#ff9fd0'; g.fillRect(nx, ny, 2, 1.5); g.fillRect(nx + 1.5, ny - 3.5, 0.5, 4); g.fillRect(nx + 1.5, ny - 3.5, 1.5, 0.5); } };
    notes(255, 46); if (SPOTS.stage[0].taken && SPOTS.stage[0].taken.state === 'sitBack') notes(680, 62);
    // a dart flies
    const d = SPOTS.games[6].taken; if (d && d.state === 'darts') { const t = (time + d.phase) % 3.2; if (t > 0.15 && t < 0.45) { const p = (t - 0.15) / 0.3; g.fillStyle = '#ffd36b'; g.fillRect(snap(106 - p * 3), snap(128 - p * 84), 0.5, 2); } }
  }


  // ---------- frame ----------
  let broke = 0;
  function frame(ts) {
    try { drawFrame(ts); } catch (e) { last = 0; if (broke++ < 5) console.error('bar frame:', e); if (vctx) vctx.setTransform(1, 0, 0, 1, 0, 0); }
    requestAnimationFrame(frame);
  }
  function drawFrame(ts) {
    if (!scene || !onScreen || document.hidden) { last = 0; return; }
    // every screen frame while the camera can move (the room, zooming, dragging); 30 a second for the quiet bar on the page
    const lively = !slowMode && (full || drag || pinch || anim || cam.z > 1.01);
    if (last && ts - last < (slowMode === 2 ? 48 : lively ? 7 : 31)) return;
    const t0 = performance.now();
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0);
    const real = last ? (ts - last) / 1000 : 0; last = ts; upT += dt; T = now(); time = T % 100000;
    const warming = sprQueue.length > 0 || upT < 3;      // loading frames say nothing about the device
    if (sprQueue.length) buildSomeSprites(6);
    keyWalk(real);
    for (const a of agents.values()) update(a);
    updateEvents(); updateKeep(dt); updateEmotes(dt);

    const bob = Math.floor(time * 4) % 2;
    const me = mySeat != null ? agents.get(mySeat) : null;
    const foc = focusSeat != null && ts < focusUntil ? agents.get(focusSeat) : null;
    moveCam(dt, foc || (full && followMe ? me : null));
    const vs = viewSize();
    SC = vs.s;
    const ox = Math.round(cam.x * SC), oy = Math.round(cam.y * SC);      // whole pixels: the picture slides, it never shimmers
    const g = vctx; OX = ox; OY = oy;
    g.setTransform(SC, 0, 0, SC, -ox, -oy);
    g.imageSmoothingEnabled = false;
    g.drawImage(scene.bg, 0, 0, W, H);
    drawDynamic(g);
    drawKeep(g);
    g.drawImage(scene.counter.img, scene.counter.x, scene.counter.y, scene.counter.w, scene.counter.h);
    if (tipDrop > 0) tipDrop = Math.max(0, tipDrop - dt * 1.6);
    liveJar(g, hover === 'tips', tipDrop);
    // beers of seated guests stand on the counter between sips
    for (const a of agents.values()) if (a.state === 'sitBack' && a.beer > 0 && !(a.sip > 0) && a.y === COUNTER_Y) g.drawImage(mugImg, half(a.x) - 2, 98.5, 5, 6);
    drawFloorEvents(g);
    const list = drawList; list.length = 0;
    const vx0 = cam.x - 20, vy0 = cam.y - 40, vx1 = cam.x + vs.w / vs.s + 20, vy1 = cam.y + vs.h / vs.s + 40;
    for (const p of scene.pieces) if (p.x < vx1 && p.x + p.w > vx0 && p.y0 < vy1 && p.sy > vy0) list.push(p);
    if (ev.k === 'weed') list.push(weed);
    for (const a of agents.values()) {
      if (!a.spr || a.x < vx0 || a.x > vx1 || a.y < vy0 || a.y > vy1) continue;
      a.sy = a.state === 'pool' ? POOL.y + POOL.h + 0.5 : a.y;                              // pool players are drawn over the table's edge
      list.push(a);
    }
    list.sort((p, q) => p.sy - q.sy);
    const cues = [];
    painted = 0; buildUntil = performance.now() + 2.5;
    for (const it of list) {
      if (it.img) { g.drawImage(it.img, it.sx, it.sy0, it.w * K, it.h * K, it.x, it.bob ? snap(it.y0 + Math.sin(time * 1.3 + it.x) * 1.5) : it.y0, it.w, it.h); continue; }
      if (it.fx) { drawWeed(g); continue; }
      const a = it, b = drawPerson(g, a);
      if (a.state === 'pool' && a.spot) {
        const cx = a.spot.face, cy = 0, hx = b.x + UW / 2, hy = b.y + 16, pull = Math.sin(time * 3 + a.phase) * 2;
        cues.push([hx - cx * (9 + pull), hy - cy * (9 + pull), hx + cx * (16 - pull), hy + cy * (11 - pull), hx + cx * 6, a.spr.L.skin]);
      }
    }
    // cues are drawn last, so they always lie over the pool table, never under it
    for (const c of cues) { line(g, c[0], c[1] + 0.5, c[2], c[3] + 0.5, 1, 'rgba(0,0,0,0.35)'); line(g, c[0], c[1], c[2], c[3], 1, '#d9b27a'); g.fillStyle = '#f4f1d0'; g.fillRect(c[2] - 0.5, c[3] - 0.5, 1, 1); g.fillStyle = OUT; g.fillRect(c[4] - 1.5, c[1] - 1, 3, 3); g.fillStyle = c[5]; g.fillRect(c[4] - 1, c[1] - 0.5, 2, 2); }
    if (!slowMode) g.drawImage(scene.veil, 0, 0, W, H);
    drawAir(g);
    drawEmotes(g);
    if (mark) { const q = (T - mark.t) / 0.9; if (q >= 1 || q < 0) mark = null; else { const rr = 3 + q * 7; g.fillStyle = q < 0.6 ? '#ffd23f' : '#c9821e'; for (let i = 0; i < 12; i++) g.fillRect(snap(mark.x + Math.cos(i * Math.PI / 6) * rr), snap(mark.y + Math.sin(i * Math.PI / 6) * rr * 0.5), 1, 1); } }
    if (gameHit(hover)) hotRing(g, GAMEHOT[gameHit(hover)]);
    if (me) arrow(g, me, bob, '#ffd32a');
    if (foc && foc !== me) arrow(g, foc, bob, '#00d2ff');
    g.setTransform(1, 0, 0, 1, 0, 0);
    render(me, foc, vs, ox / SC, oy / SC);
    const ms = performance.now() - t0;
    Bar._ms = ms;
    // slow device: first 30 frames a second, then fewer pixels, then 20 a second (never raised again in this visit)
    if (!warming) slowMs = slowMs * 0.97 + Math.min(ms, 40) * 0.03;
    if (slowMs > 9 && !slowMode) { slowMode = 1; slowMs = 0; }
    else if (slowMs > 14 && budgetScale > 0.3) { budgetScale *= 0.6; slowMs = 0; }
    else if (slowMs > 20) slowMode = 2;
  }
  function arrow(g, a, bob, c) {
    const b = box(a), x = b.x + UW / 2, y = b.y - 8 - bob;
    g.fillStyle = OUT; g.fillRect(x - 5, y - 1, 10, 6);
    g.fillStyle = c; g.fillRect(x - 4, y, 8, 1); g.fillRect(x - 3, y + 1, 6, 1); g.fillRect(x - 2, y + 2, 4, 1); g.fillRect(x - 1, y + 3, 2, 1);
  }

  // ---------- camera + rendering to the screen ----------
  let budgetScale = 1, slowMs = 0, slowMode = 0, density = 0;
  let anim = null, velX = 0, velY = 0;               // running zoom/move, and the follow camera's speed
  const baseScale = () => Math.max(Math.max(1, view.clientWidth) / W, Math.max(1, view.clientHeight) / H); // CSS pixels per unit at zoom 1
  const BUDGET = (navigator.hardwareConcurrency || 4) >= 8 && !COARSE.matches ? 5.3e6 : 2.6e6;
  // The canvas always holds a whole number of screen pixels per art pixel (every art pixel is the same size);
  // the browser then scales the finished picture to the page. While zooming the density stays put and settles at the end.
  function viewSize() {
    const cw = Math.max(1, view.clientWidth), ch = Math.max(1, view.clientHeight), cs = baseScale() * cam.z;
    if (!density || !(anim || pinch)) {
      const want = cs * Math.min(2, window.devicePixelRatio || 1);
      let n = Math.max(1, Math.ceil(want / K - 0.15));
      while (n > 1 && cw * ch * (n * K / cs) ** 2 > BUDGET * budgetScale) n--;
      density = n * K / cs;
      if (cw * ch * density * density > BUDGET * 1.2) density = Math.sqrt(BUDGET * 1.2 / (cw * ch));
    }
    const w = Math.round(cw * density), h = Math.round(ch * density);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; labFont = 0; }
    return { w, h, s: cs * density, dpr: density, vw: cw / cs, vh: ch / cs };
  }
  const boundX = (x, vw) => Math.max(0, Math.min(W - vw, x)), boundY = (y, vh) => Math.max(0, Math.min(H - vh, y));
  function clampCam(v) { cam.x = boundX(cam.x, v.vw); cam.y = boundY(cam.y, v.vh); }
  // critically damped spring: starts softly, stops softly, never overshoots
  function spring(cur, target, vel, smooth, dt) {
    const o = 2 / smooth, x = o * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), d = cur - target, t = (vel + o * d) * dt;
    return [target + (d + t) * e, (vel - o * t) * e];
  }
  const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  function moveCam(dt, who) {
    if (anim) {                                       // smooth zoom (also while following someone)
      anim.t += dt;
      const p = Math.min(1, anim.t / anim.dur), e = ease(p);
      if (who) { anim.x1 = who.x; anim.y1 = who.y - 14; }
      cam.z = anim.z0 * Math.pow(anim.z1 / anim.z0, e);
      const cs = baseScale() * cam.z, vw = Math.max(1, view.clientWidth) / cs, vh = Math.max(1, view.clientHeight) / cs;
      cam.x = boundX(anim.x0 + (anim.x1 - anim.x0) * e - vw / 2, vw); cam.y = boundY(anim.y0 + (anim.y1 - anim.y0) * e - vh / 2, vh);
      velX = velY = 0;
      if (p >= 1) { cam.z = anim.z1; anim = null; }
      return;
    }
    if (!who || drag || pinch || dt <= 0) { velX = velY = 0; return; }
    const cs = baseScale() * cam.z, vw = Math.max(1, view.clientWidth) / cs, vh = Math.max(1, view.clientHeight) / cs;
    // a small calm zone in the middle; its edge moves with the person, so the camera never stops dead or jumps
    const soft = (c, t, zone) => (Math.abs(t - c) <= zone ? c : t - Math.sign(t - c) * zone);
    const tx = boundX(soft(cam.x + vw / 2, who.x, vw * 0.05) - vw / 2, vw), ty = boundY(soft(cam.y + vh / 2, who.y - 14, vh * 0.05) - vh / 2, vh);
    [cam.x, velX] = spring(cam.x, tx, velX, 0.55, dt);
    [cam.y, velY] = spring(cam.y, ty, velY, 0.55, dt);
  }
  const labW = new Map(); let labFont = 0;
  const cleanNick = (s) => { s = String(s || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ''); return s.length > 24 ? s.slice(0, 23) + '…' : s; };
  function render(me, foc, v, camX, camY) {
    const toS = (wx, wy) => [(wx - camX) * v.s, (wy - camY) * v.s];
    const size = 8 * Math.max(1, Math.round(2 * v.dpr)); // the font's own 8-pixel grid: 16 CSS px
    vctx.font = size + 'px Rubik, sans-serif';
    if (labFont !== size) { labFont = size; labW.clear(); }
    const lab = (raw, wx, wy, strong) => {
      const [x, y] = toS(wx, wy);
      if (x < -200 || y < -20 || x > v.w + 200 || y > v.h + 40) return;
      const text = cleanNick(raw);
      let tw = labW.get(text);
      if (tw === undefined) { tw = vctx.measureText(text).width; labW.set(text, tw); if (labW.size > 3000) labW.clear(); }
      const lx = Math.round(x - tw / 2), ly = Math.round(y);
      vctx.fillStyle = strong ? 'rgba(255,211,42,0.95)' : 'rgba(10,6,22,0.78)';
      vctx.fillRect(lx - 4, ly - size - 4, tw + 8, size + 8);
      vctx.fillStyle = strong ? '#160d24' : '#ffffff';
      vctx.fillText(text, lx, ly);
    };
    if (!agents.size && emptyText) {
      const s2 = Math.max(12, Math.round(v.s * 6));
      vctx.font = s2 + 'px Rubik, sans-serif';
      const tw = vctx.measureText(emptyText).width;
      labFont = 0;
      const [, ey] = toS(0, 300);
      vctx.fillStyle = 'rgba(10,6,22,0.7)'; vctx.fillRect((v.w - tw) / 2 - 10, ey - s2 - 10, tw + 20, s2 + 20);
      vctx.fillStyle = '#ffffff'; vctx.fillText(emptyText, (v.w - tw) / 2, ey);
    }
    if (showAll) for (const a of agents.values()) if (a.spr && a !== me && a !== hover && a !== foc) { const b = box(a); lab(a.g.nick, b.x + UW / 2, b.y - 1, false); }
    if (hover && hover.g && hover !== me) { const b = box(hover); lab(hover.g.nick, b.x + UW / 2, b.y - 1, false); }
    if (foc && foc !== me) { const b = box(foc); lab(foc.g.nick, b.x + UW / 2, b.y - 10, false); }
    if (me) { const b = box(me); lab(me.g.nick, b.x + UW / 2, b.y - 10, true); }
    if (keep.sayT > 0 && keep.say) bubble(keep.say);
    function bubble(raw) {
      const u = Math.max(1, Math.round(size / 8)), lh = size + 4 * u, pad = 5 * u;      // u = one font pixel
      const [hx, hy] = toS(keep.x, 84), gap = 9 * v.s;
      if (hx < -60 || hx > v.w + 60 || hy < -60 || hy > v.h) return;
      const right = v.w - hx - gap > hx - gap || v.w - hx - gap > 170 * u;
      const room = Math.min(132 * u, (right ? v.w - hx : hx) - gap - 2 * pad - 4 * u);
      if (room < 40 * u) return;
      const lines = ['']; let w = 0;
      for (const word of raw.split(' ')) {
        const t = lines[lines.length - 1], n = t ? t + ' ' + word : word;
        if (t && vctx.measureText(n).width > room) lines.push(word); else lines[lines.length - 1] = n;
      }
      if (lines.length > 4) { lines.length = 4; lines[3] = lines[3].slice(0, -1) + '…'; }
      for (const t of lines) w = Math.max(w, Math.ceil(vctx.measureText(t).width));
      const bw = w + 2 * pad, bh = lines.length * lh + 2 * pad - 4 * u;
      const x = Math.round(right ? hx + gap : hx - gap - bw), y = Math.round(Math.max(4 * u, hy - bh / 2));
      const box = (c, d) => { vctx.fillStyle = c; vctx.fillRect(x - d, y - d + 2 * u, bw + 2 * d, bh + 2 * d - 4 * u); vctx.fillRect(x - d + 2 * u, y - d, bw + 2 * d - 4 * u, bh + 2 * d); };
      box('#0b0717', u); box('#f4ecff', 0);
      const ty = Math.round(Math.min(Math.max(hy, y + 5 * u), y + bh - 6 * u));
      for (let i = 0; i < 4; i++) {                                                     // the tail, pixel steps towards his mouth
        const tx = right ? x - (i + 1) * u : x + bw + i * u;
        vctx.fillStyle = '#0b0717'; vctx.fillRect(tx, ty - (4 - i) * u, u, (9 - 2 * i) * u);
        if (i < 3) { vctx.fillStyle = '#f4ecff'; vctx.fillRect(tx, ty - (3 - i) * u, u, (7 - 2 * i) * u); }
      }
      vctx.fillStyle = '#22103a';
      lines.forEach((t, i) => vctx.fillText(t, x + pad, y + pad + size - u + i * lh));
    }
  }

  // ---------- input ----------
  function toWorld(e) {
    const r = view.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H) * cam.z;
    return [cam.x + (e.clientX - r.left) / s, cam.y + (e.clientY - r.top) / s];
  }
  function pick(wx, wy) {
    let best = null;
    for (const a of agents.values()) {
      const b = box(a);
      if (wx >= b.x + 2 && wx <= b.x + b.w - 2 && wy >= b.y && wy <= b.y + b.h - 1) if (!best || a.y > best.y) best = a;
    }
    if (!best && wx >= JAR.x - 3 && wx <= JAR.x + JAR.w + 3 && wy >= JAR.y - 4 && wy <= JAR.y + JAR.h + 3) return 'tips';
    if (!best && Math.abs(wx - keep.x) < 11 && wy >= 76 && wy <= 112) return 'barkeep';
    if (!best && wx >= Scene.JUKE - 1 && wx <= Scene.JUKE + 27 && wy >= 47 && wy <= 101) return 'juke';
    if (!best && opts.onGame) for (const k in GAMEHOT) { const r = GAMEHOT[k]; if (wx >= r[0] && wx <= r[2] && wy >= r[1] && wy <= r[3]) return 'game:' + k; }
    if (!best && AD.on && opts.onAd && wx >= DANCE.x && wx <= DANCE.x + DANCE.w && wy >= DANCE.y && wy <= DANCE.y + DANCE.h) return 'ad';
    return best;
  }
  // games: the chess table, the PONG machine, the pool table, table football (games.js opens them); a gold frame on hover
  const GAMEHOT = { chess: [Scene.LOW.x - 22, Scene.LOW.y - 30, Scene.LOW.x + 22, Scene.LOW.y + 6], foos: [Scene.FOOS.x - 4, Scene.FOOS.y - 10, Scene.FOOS.x + Scene.FOOS.w + 4, Scene.FOOS.y + Scene.FOOS.h + 9], pong: [548, 44, 573, 105], pool: [POOL.x - 4, POOL.y - 3, POOL.x + POOL.w + 4, POOL.y + POOL.h + 10] };
  const gameHit = (h) => typeof h === 'string' && h.startsWith('game:') ? h.slice(5) : null;
  function hotRing(g, r) {
    if (!r) return;
    const [x0, y0, x1, y1] = r, L = 4;
    for (const [c, o] of [[OUT, 0.5], ['#ffd23f', 0]]) {
      g.fillStyle = c;
      for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.fillRect(sx > 0 ? x + o : x - L + o, y + o - (sy > 0 ? 0 : 1), L, 1); g.fillRect(x + o - (sx > 0 ? 0 : 1), sy > 0 ? y + o : y - L + o, 1, L); }
    }
  }
  const touches = new Map();
  let pinch = null, gestureUsed = false;
  const scaleNow = () => { const r = view.getBoundingClientRect(); return Math.max(r.width / W, r.height / H) * cam.z; };
  function startPinch() {
    const [a, b] = [...touches.values()];
    const r = view.getBoundingClientRect(), s0 = scaleNow();
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: cam.z, wx: cam.x + (mx - r.left) / s0, wy: cam.y + (my - r.top) / s0 };
    drag = null; gestureUsed = true; focusUntil = 0; anim = null; stopFollow();
  }
  function stopFollow() { if (followMe) { followMe = false; if (opts.onFollow) opts.onFollow(false); } }
  function onMove(e) {
    if (preview()) return;
    if (touches.has(e.pointerId)) touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && touches.size >= 2) {
      const [a, b] = [...touches.values()];
      const r = view.getBoundingClientRect();
      cam.z = Math.max(1, Math.min(4, pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d0));
      const s1 = scaleNow(), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      cam.x = pinch.wx - (mx - r.left) / s1; cam.y = pinch.wy - (my - r.top) / s1;
      clampCam({ vw: r.width / s1, vh: r.height / s1 });
      view.style.touchAction = full ? 'none' : 'pan-y';
      return;
    }
    if (drag) {
      const r = view.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H) * cam.z;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > (e.pointerType === 'mouse' ? 6 : 14)) drag.moved = true;
      if (drag.moved) { anim = null; cam.x = drag.cx - dx / s; cam.y = drag.cy - dy / s; clampCam({ vw: r.width / s, vh: r.height / s }); focusUntil = 0; stopFollow(); }
      return;
    }
    const [wx, wy] = toWorld(e);
    hover = pick(wx, wy);
    pointer = { x: e.clientX, y: e.clientY };
    view.style.cursor = hover ? 'var(--cur-hand)' : 'var(--cur-arrow)';
    renderTip();
  }
  function onDown(e) {
    if (preview()) { tapStart = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; return; }
    if (e.isPrimary) { touches.clear(); pinch = null; drag = null; }      // the first finger is down: whatever was left of older touches is gone
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 1) gestureUsed = false;
    if (touches.size >= 2) { startPinch(); return; }
    drag = { sx: e.clientX, sy: e.clientY, cx: cam.x, cy: cam.y, moved: false };

    if (view.setPointerCapture) try { view.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
  }
  function onUp(e) {
    if (preview()) {
      const st = tapStart; tapStart = null;
      if (!st || st.id !== e.pointerId || Math.hypot(e.clientX - st.x, e.clientY - st.y) > 10 || performance.now() - st.t > 500) return;
      const [wx, wy] = toWorld(e), hit = pick(wx, wy);
      if (hit === 'juke' && opts.onJuke) { opts.onJuke(); return; }
      if (gameHit(hit) && opts.onGame) { opts.onGame(gameHit(hit)); return; }
      if (opts.onPreviewTap) opts.onPreviewTap(hit && hit.g ? hit.g : null, hit === 'barkeep', hit === 'tips');
      return;
    }
    touches.delete(e.pointerId);
    if (touches.size < 2) pinch = null;
    if (gestureUsed) { drag = null; if (!touches.size) gestureUsed = false; return; } // end of a pinch: not a tap
    const d = drag; drag = null;
    if (d && d.moved) return;
    const [wx, wy] = toWorld(e);
    let hit = pick(wx, wy); if (hit && hit.g && hit.g.seat === mySeat) hit = null;      // a tap on myself is a tap on the floor there: no card in the way of walking
    hover = hit; pointer = { x: e.clientX, y: e.clientY };
    if (hit === 'barkeep') { keepQueue({ act: 'wave', t: 1.6 }); if (opts.onBarkeep) opts.onBarkeep(); else if (opts.barkeepSay) keepSay(opts.barkeepSay()); }
    if (hit === 'tips' && opts.onTips) { hover = null; renderTip(); opts.onTips(); return; }
    if (hit === 'juke' && opts.onJuke) { hover = null; renderTip(); opts.onJuke(); return; }
    if (gameHit(hit) && opts.onGame) { hover = null; renderTip(); opts.onGame(gameHit(hit)); return; }
    if (!hit && mySeat != null && agents.has(mySeat) && clickWalk(wx, wy)) { hover = null; renderTip(); if (opts.onSelect) opts.onSelect(null, e.clientX, e.clientY); return; }
    if (hit === 'ad') { hover = null; renderTip(); opts.onAd(AD.on.ad); return; }
    if (opts.onSelect) opts.onSelect(hit && hit.g ? hit.g : null, e.clientX, e.clientY);
    renderTip();
  }
  function renderTip() {
    if (!tip) return;
    if (!hover || !pointer || drag) { tip.hidden = true; return; }
    const lines = hover === 'ad' ? opts.adLines(AD.on.ad) : hover === 'juke' && opts.jukeLines ? opts.jukeLines() : gameHit(hover) && opts.gameLines ? opts.gameLines(gameHit(hover)) : hover === 'tips' ? opts.tipsLines() : hover === 'barkeep' ? opts.barkeepLines() : opts.tipLines(hover.g);
    tip.replaceChildren(...lines.map((t, i) => { const d = document.createElement('div'); d.textContent = t; if (i === 0) d.className = 'tip-title'; return d; }));
    tip.hidden = false;
    const x = Math.max(6, Math.min(pointer.x + 14, window.innerWidth - tip.offsetWidth - 6));
    const y = Math.max(6, Math.min(pointer.y + 14, window.innerHeight - tip.offsetHeight - 6));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function setZoom(z, cx, cy, glide) {
    const nz = Math.max(1, Math.min(4, z)), v = viewSize();
    const x0 = cam.x + v.vw / 2, y0 = cam.y + v.vh / 2, x1 = cx == null ? x0 : cx, y1 = cy == null ? y0 : cy;
    if (glide && !document.hidden && onScreen) anim = { t: 0, dur: 0.35, z0: cam.z, z1: nz, x0, y0, x1, y1 };
    else {
      anim = null; velX = velY = 0; cam.z = nz;
      const n = viewSize(); cam.x = x1 - n.vw / 2; cam.y = y1 - n.vh / 2; clampCam(n);
    }
    view.style.touchAction = full ? 'none' : (COARSE.matches ? 'pan-y' : (nz > 1 ? 'none' : 'pan-y'));
    if (opts.onZoom) opts.onZoom(nz);
  }

  // ---------- public API ----------
  Bar.init = function (canvasEl, tipEl, options) {
    view = canvasEl; tip = tipEl; opts = options || {};
    vctx = view.getContext('2d');
    mugImg = buildMug();
    const job = Scene.build();
    const paint = () => { const r = job.next(); if (!r.done) { setTimeout(paint, 0); return; } for (const p of r.value.pieces) p.sy = p.y; scene = r.value; };
    paint();
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; }, { threshold: 0.15 }).observe(view);
    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerdown', onDown);
    view.addEventListener('pointerup', onUp);
    view.addEventListener('pointercancel', (e) => { tapStart = null; drag = null; touches.delete(e.pointerId); if (touches.size < 2) pinch = null; });
    view.addEventListener('pointerleave', () => { if (!drag) { hover = null; renderTip(); } });
    view.addEventListener('dblclick', (e) => { if (preview() || hover) return; const [wx, wy] = toWorld(e); setZoom(cam.z + 1, wx, wy, true); });
    inlineView();
    if (document.fonts) document.fonts.load('16px Rubik').then(() => { labFont = 0; }).catch(() => {});
    if ('ResizeObserver' in window) new ResizeObserver(() => { const v = viewSize(); clampCam(v); }).observe(view);
    requestAnimationFrame(frame);
  };
  Bar.setGuests = function (guests, fresh) {
    const next = new Map(), seen = new Set(), arrivals = [], first = !agents.size;
    if (fresh) { for (const s of ALL_SPOTS) s.taken = null; keep.queue.length = 0; keep.target = null; keep.mine = null; }
    guests = guests.filter((g) => g && !seen.has(g.seat) && seen.add(g.seat)).sort((p, q) => p.seat - q.seat);
    for (const g of guests) {
      const old = fresh ? null : agents.get(g.seat);
      if (old && old.g.nick === g.nick && old.g.look === g.look) { old.g = g; next.set(g.seat, old); continue; }
      const a = makeAgent(g); next.set(g.seat, a); if (old && old.held) a.held = old.held;
      if (!fresh && !first) arrivals.push(a);
    }
    for (const [seat, a] of agents) if (next.get(seat) !== a) { release(a); a.gone = true; if (keep.target === a) keep.target = null; }
    agents = next; seats = guests.map((g) => g.seat); plans.clear(); T = now();
    sprQueue.length = 0; for (const a of agents.values()) if (!a.spr) sprQueue.push(a);
    for (const a of arrivals) { if (a.held) continue; a.r = roundOf(a); const N = planRound(a.r).get(a.g.seat); if (N) setWalk(a, [DOOR.x, DOOR.y], null, N, T, a.speed); }       // somebody new comes in through the door
    for (const a of agents.values()) { if (a.held && !a.w) { const m = a.held; a.held = null; Bar.walk(m); } update(a); }
    if (opts.onGuests) opts.onGuests();
    if (arrivals.length) { const a = arrivals[arrivals.length - 1]; keep.lookAt = a; keep.lookT = 5; emote(a, 'gm', 3); if (opts.welcome) keepQueue({ act: 'wave', t: 2, say: opts.welcome(a.g.nick) }); }
    // bug 5: a tooltip for someone who is no longer here goes away
    if (hover && hover.g && agents.get(hover.g.seat) !== hover) { hover = null; renderTip(); }
  };
  Bar.showAd = function () { if (!AD.on) adForce = now(); };      // show the next ad right away (?ad=1)
  Bar.setMe = function (seat) { mySeat = seat; };
  // small standing preview of a character (registration window, my card)
  Bar.PRESETS = { m: Object.keys(PRESETS).filter((k) => k[0] === 'm'), f: Object.keys(PRESETS).filter((k) => k[0] === 'f') };
  Bar.preview = function (canvas, nick, look) {
    const spr = buildPerson(makeLook(nick || 'guest', look), 'stand', false);
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, canvas.width, canvas.height);
    const k = Math.floor(Math.min(canvas.width / PW, canvas.height / 61));                    // 61 rows of person; the last 3 rows are only shadow
    g.drawImage(spr, Math.floor((canvas.width - PW * k) / 2), Math.floor((canvas.height - 61 * k) / 2), PW * k, PH * k);
  };
  Bar.emote = (seat, name) => emote(agents.get(seat), name, 3);
  Bar.lookAt = (seat, sec) => { const a = agents.get(seat); if (a) { keep.lookAt = a; keep.lookT = sec || 5; } };
  Bar.say = function (text, pour) { if (mySeat != null) Bar.lookAt(mySeat, 6); keepSay(text); if (pour) keepQueue({ act: 'shake', t: 2 }); };
  Bar.focus = function (seat) {
    focusSeat = seat; focusUntil = performance.now() + 6000;
    const a = agents.get(seat);
    if (cam.z < 2) setZoom(2.5, a && a.x, a && a.y - 14, true);
  };
  Bar.setShowAll = function (v) { showAll = !!v; };
  Bar.setEmptyText = function (t) { emptyText = t || ''; };
  Bar.zoomBy = function (d) { focusUntil = 0; setZoom((anim ? anim.z1 : cam.z) + d, null, null, true); };
  // full screen: the bar fills the whole screen (CSS), plus the browser's real full screen where it exists
  function inlineView() { setZoom(COARSE.matches ? 1 : (view.clientWidth < 700 ? 2 : 1), 410, COARSE.matches ? 210 : 112); }                  // the sign, the raccoon and the stools are always in the first picture
  // room mode: the bar fills the screen like an app (CSS overlay, works everywhere incl. iPhone)
  Bar.setFull = function (on) {
    full = !!on;
    const stage = view.parentElement;
    stage.classList.toggle('full', full);
    document.body.classList.toggle('bar-full', full);
    hover = null; renderTip();
    view.style.touchAction = full ? 'none' : (COARSE.matches ? 'pan-y' : (cam.z > 1 ? 'none' : 'pan-y'));
    requestAnimationFrame(() => {
      if (full) {
        const me = mySeat != null ? agents.get(mySeat) : null;
        const portrait = view.clientHeight > view.clientWidth;
        // a wide landscape screen has the canvas letterboxed to 16:9 by CSS: it shows the whole hall at rest.
        // On the way in the camera starts at the counter and pulls back to the whole hall (no motion when motion is reduced).
        const fit = FIT.matches, calm = REDUCED.matches;
        if (fit && !me && !calm) { setZoom(1.4, 410, 190); setTimeout(() => { if (full) setZoom(1, 400, 225, true); }, 160); }
        else setZoom(fit || portrait ? 1 : 1.25, me ? me.x : 410, me ? me.y - 14 : 200);
        followMe = !!me; if (opts.onFollow) opts.onFollow(followMe);
      } else { followMe = false; inlineView(); }
    });
    return full;
  };
  Bar.followMe = function () { if (mySeat == null || !agents.get(mySeat)) return false; followMe = true; focusUntil = 0; if (opts.onFollow) opts.onFollow(true); return true; };
  Bar.hasMe = () => mySeat != null && agents.has(mySeat);
  Bar.isFull = () => full;
  function placeControls() {
    if (!view) return;
    const box = view.parentElement.querySelector('.zoom'), vv = window.visualViewport;
    if (!box) return;
    if (!full || !vv || vv.scale <= 1.01) { box.style.transform = ''; return; }
    const dx = vv.offsetLeft + vv.width - window.innerWidth, dy = vv.offsetTop;
    box.style.transformOrigin = 'top right';
    box.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + (1 / vv.scale) + ')';
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', placeControls); visualViewport.addEventListener('scroll', placeControls); }
  Bar.tipped = () => { tipDrop = 1; };
  Bar.drawJar = drawJar;
  Bar.PER_FLOOR = 100;
  Bar._cam = () => ({ x: cam.x, y: cam.y, z: cam.z, s: SC, density, w: view.width, h: view.height, slowMode, budgetScale });
  Bar._look = (x, y, z) => { setZoom(z || 3, x, y); focusUntil = 0; };
  Bar._place = (t) => { T = t; return [...agents.values()].map((a) => { if (!a.held) autoWalk(a, roundOf(a)); update(a); return [a.g.seat, a.state, Math.round(a.x), Math.round(a.y), a.beer]; }); };
  Bar._spots = ALL_SPOTS; Bar._step = (dt) => { T += dt; skew += dt * 1000; keyWalk(dt); for (const a of agents.values()) update(a); }; Bar._click = (x, y) => clickWalk(x, y); Bar._me = () => agents.get(mySeat);
  Bar._kx = () => keep.x;
  Bar._keep = (act, t) => { keep.act = act; keep.t = t || 5; };
  Bar._grid = () => ({ blocked, GW, GH, CELL, isFree, findPath });
  Bar._debug = () => [...agents.values()].map((a) => ({ seat: a.g.seat, s: a.state, x: Math.round(a.x * 10) / 10, y: Math.round(a.y * 10) / 10, held: !!a.held, next: a.next }));
  window.Bar = Bar;
})();
