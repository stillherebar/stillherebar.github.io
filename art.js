/* Still Here: small scenes drawn in code (no images). One art pixel = 2 CSS pixels.
   <canvas class="scene" data-scene="wallet"></canvas>   176 x 84, painted once, never animated here.
   Load after bar.js and raccoons.js (it borrows their guest and raccoon sprites). Works without them too. */
(function (root) {
  'use strict';
  const H = 84, GROUND = 64;
  let W = 176;                                   // data-w on the canvas makes a wider scene (the registration door: 208)
  const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  // R(x, y, w, h, colour) is the only drawing call
  function wall(R, seed, mortar, tones, top, low) {
    const r = rng(seed);
    R(0, 0, W, GROUND, mortar);
    for (let y = 0, j = 0; y < GROUND; y += 6, j++) for (let x = (j % 2) * -6; x < W; x += 12) {
      const c = tones[r() < 0.14 ? 1 : r() < 0.1 ? 2 : 0];
      R(x, y, 11, 5, c); R(x, y, 11, 1, top); R(x, y + 4, 11, 1, low);
    }
  }
  function pavement(R, seed) {
    const r = rng(seed);
    R(0, GROUND, W, 2, '#4d3a85'); R(0, GROUND + 2, W, H - GROUND - 2, '#1c1438');
    R(0, GROUND + 2, W, 1, '#0e0a1c');
    for (let x = 22; x < W; x += 44) { R(x, GROUND + 3, 1, 8, '#120c26'); R(x + 18, GROUND + 12, 1, 8, '#120c26'); }
    R(0, GROUND + 11, W, 1, '#120c26');
    for (let i = 0; i < 26; i++) R(Math.floor(r() * W), GROUND + 4 + Math.floor(r() * 15), 2, 1, '#261b4a');
  }
  // a pool of light on the ground: stepped, dithered at the rim
  function pool(R, cx, w, c, rim) {
    for (let i = 0; i < 5; i++) { const ww = Math.round(w * [0.62, 0.86, 1, 0.9, 0.6][i]); R(cx - ww / 2, GROUND + 4 + i * 3, ww, 3, c);
      for (let k = 0; k < 4; k++) { R(cx - ww / 2 - 2 - k * 2, GROUND + 4 + i * 3 + (k % 2), 1, 1, rim); R(cx + ww / 2 + 1 + k * 2, GROUND + 4 + i * 3 + (k % 2), 1, 1, rim); } }
  }
  // neon = bitmap drawn three times: wall glow (dither), dark tube edge, bright tube
  function neon(R, rows, x, y, on, edge, glow) {
    const at = (i, j) => rows[j] && rows[j][i] === '#';
    for (let j = -3; j < rows.length + 3; j++) for (let i = -3; i < rows[0].length + 3; i++) {
      if (at(i, j)) continue;
      let d = 9; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (at(i + a, j + b)) d = Math.min(d, Math.max(Math.abs(a), Math.abs(b)));
      if (d === 1) R(x + i, y + j, 1, 1, edge); else if (d <= 3 && (i + j) % 2 === 0) R(x + i, y + j, 1, 1, glow);
    }
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') R(x + i, y + j, 1, 1, on); });
  }
  const N_WALLET = [
    '....................##....', '.................#####....', '..############.###...##...', '.###################..##..', '##.....................##.', '#.......................#.', '#.......................#.',
    '#................########.', '#...............##......##', '#...............#..##....#', '#...............#..##....#', '#...............##......##', '#................########.', '#.......................#.', '#.......................#.', '##.....................##.', '.#######################..'];
  const N_OPEN = ['.###..####.####.#..#', '#...#.#..#.#....##.#', '#...#.####.###..#.##', '#...#.#....#....#..#', '.###..#....####.#..#'];
  const N_ARROW = ['....#...', '.....#..', '########', '.....#..', '....#...'];

  function lamp(R, x) {
    R(x, 14, 3, 50, '#0b0717'); R(x + 1, 14, 1, 50, '#5b4a94'); R(x - 2, 60, 7, 4, '#0b0717'); R(x - 1, 61, 5, 1, '#5b4a94');
    R(x, 12, 14, 2, '#0b0717'); R(x + 9, 14, 8, 4, '#0b0717'); R(x + 10, 17, 6, 2, '#ffe99a'); R(x + 11, 19, 4, 1, '#ffd23f');
    for (let j = 20; j < GROUND; j++) { const s = Math.floor((j - 18) / 3.2); for (let i = -s; i <= s + 5; i++) if ((i + j) % 4 === 0 && j % 2 === 0) R(x + 11 + i, j, 1, 1, '#4a3a55'); }
  }
  function shutter(R, x, y, w, h) {
    R(x - 2, y - 4, w + 4, h + 4, '#0b0717'); R(x, y - 2, w, 4, '#33255f'); R(x, y - 2, w, 1, '#4d3a85');
    for (let j = y + 3; j < y + h; j += 3) { R(x, j, w, 2, '#221843'); R(x, j, w, 1, '#2d2152'); }
    R(x + w / 2 - 2, y + h - 4, 4, 2, '#4d3a85');
    // a small "closed" note
    R(x + w / 2 - 8, y + 12, 16, 10, '#8478b8'); R(x + w / 2 - 7, y + 13, 14, 8, '#b9aee0'); R(x + w / 2 - 5, y + 15, 10, 1, '#4d3a85'); R(x + w / 2 - 5, y + 18, 6, 1, '#4d3a85');
  }
  function shadow(R, x, w) { R(x, GROUND + 9, w, 2, '#0e0a1c'); R(x + 2, GROUND + 8, w - 4, 4, '#0e0a1c'); }

  const SCENES = {
    // 1. a closed shop, a street lamp, a guest with a phone, the wallet sign
    wallet(R, guest, f = 0) {
      wall(R, 11, '#0e0a1c', ['#1b1433', '#221843', '#181130'], '#261c46', '#130d26');
      shutter(R, 10, 18, 44, 46); pavement(R, 3); lamp(R, 62); pool(R, 76, 44, '#3a2a4e', '#3a2a4e');
      neon(R, N_WALLET, 122, 14, f === 3 ? '#ffd6ea' : '#ff8fc6', '#8a2c6c', '#3d1c4c');   // the sign flashes once a loop
      // the cable from the phone to the sign: dots that "run" to the wallet
      for (let i = 0; i < 9; i++) R(101 + i * 4, [43, 41, 40, 39, 38, 37, 37, 36, 35][i], 2, 1, (i + 3 - f % 3) % 3 ? '#b03a83' : '#ffb3da');   // the light runs to the wallet
      shadow(R, 72, 24); guest(67, 13, 'gm_wagmi', 'm1');
      R(92, 42, 6, 9, '#0b0717'); R(93, 43, 4, 6, '#5be1ff'); R(93, 43, 4, 1, '#ffffff'); R(94, 46, 2, 2, '#ff6fb5');
    },
    // 2. the door: a lamp, the peephole with two eyes, a rope
    door(R, guest, f = 0) {
      wall(R, 12, '#0e0a1c', ['#1b1433', '#221843', '#181130'], '#261c46', '#130d26');
      pavement(R, 5); pool(R, 92, 64, '#4a3040', '#4a3040');
      R(70, 8, 44, 56, '#0b0717'); R(72, 10, 40, 54, '#7a4526'); R(72, 10, 40, 1, '#b8703a'); R(75, 13, 34, 51, '#4a2820');
      for (let x = 80; x < 109; x += 6) R(x, 13, 1, 51, '#3a1d1a');
      R(77, 15, 30, 1, '#6b3a26');
      R(80, 22, 24, 10, '#0b0717'); R(81, 23, 22, 8, '#2c1820');                                    // the slot
      R(82, 24, 20, 6, '#1a1920'); if (f === 2) { R(84, 27, 5, 1, '#8478b8'); R(95, 27, 5, 1, '#8478b8'); }      // he blinks
      else { R(84, 25, 5, 4, '#f3f1f6'); R(95, 25, 5, 4, '#f3f1f6'); R(86 + (f === 3 ? 1 : 0), 26, 2, 3, '#0b0717'); R(97 + (f === 3 ? 1 : 0), 26, 2, 3, '#0b0717'); R(86, 26, 1, 1, '#ffffff'); R(97, 26, 1, 1, '#ffffff'); }
      R(91, 28, 2, 2, '#111015');
      R(79, 21, 26, 1, '#c9821e'); R(79, 32, 26, 1, '#c9821e');
      R(103, 42, 3, 6, '#ffd23f'); R(103, 47, 3, 1, '#c9821e');
      for (const y of [17, 37, 56]) { R(77, y, 2, 2, '#c9821e'); R(106, y, 2, 2, '#c9821e'); }
      R(66, 62, 52, 3, '#5b4a94'); R(66, 62, 52, 1, '#8478b8');
      R(88, 0, 8, 3, '#0b0717'); R(84, 3, 16, 3, '#33255f'); R(86, 6, 12, 2, '#6df09a');            // green lamp: the door is open
      neon(R, N_OPEN, 28, 13, '#6df09a', '#1f7a52', '#153a3c'); neon(R, N_ARROW, 34, 24, '#ffd23f', '#7a4a14', '#3a2440');
      for (const x of [22, 52]) { R(x, 44, 3, 24, '#c9821e'); R(x, 44, 1, 24, '#ffd23f'); R(x - 1, 41, 5, 4, '#ffd23f'); R(x - 2, 68, 7, 2, '#c9821e'); }
      const sag = f === 1 || f === 2 ? 1 : 0;                                                          // the rope dips: you may pass
      [[25, 48], [27, 50], [30, 52], [34, 53], [38, 53], [43, 53], [46, 51], [49, 49]].forEach(([x, y], i) => { const d = i > 0 && i < 7 ? sag : 0; R(x, y + d, 4, 3, '#b03a83'); R(x, y + d, 4, 1, '#ff6fb5'); });
      if (!guest.empty) shadow(R, 123, 24); guest(118, 13, 'still_here', 'f2');
    },
    // 3. inside: the counter, a free stool in the light, the guest with a nick over the head
    seat(R, guest, f = 0) {
      R(0, 0, W, H, '#1a1020'); wall(R, 14, '#140b18', ['#2a1a2a', '#33202e', '#261726'], '#3a2634', '#1d1120');
      R(16, 6, 92, 2, '#b8703a'); R(16, 8, 92, 1, '#4a2820'); R(16, 24, 92, 2, '#b8703a'); R(16, 26, 92, 1, '#4a2820');
      const r = rng(9), cols = ['#3fae7a', '#ffd23f', '#e07a3a', '#5be1ff', '#b9aee0', '#ff6fb5', '#c9821e'];
      for (let x = 19; x < 104; x += 6) { const c = cols[Math.floor(r() * 7)], h = 8 + Math.floor(r() * 4); if (r() < 0.14) continue; R(x, 24 - h, 4, h, c); R(x + 1, 24 - h - 3, 2, 3, c); R(x, 24 - h, 1, h, '#ffffff66'); R(x + 1, 24 - 5, 2, 2, '#f4ecff'); }
      for (let x = 22; x < 104; x += 9) { if (r() < 0.3) continue; R(x, 1, 4, 5, '#8478b8'); R(x, 1, 1, 5, '#b9aee0'); }
      R(0, 40, 124, 4, '#b8703a'); R(0, 40, 124, 1, '#eaa25c'); R(0, 44, 122, 22, '#6b3a26'); R(0, 44, 122, 2, '#4a2820');
      for (let x = 4; x < 118; x += 24) { R(x, 49, 20, 13, '#5a2f20'); R(x, 49, 20, 1, '#4a2820'); R(x, 61, 20, 1, '#8a5230'); }
      R(0, 64, 122, 2, '#ffd23f'); R(0, 66, W, 18, '#2c1820'); for (let y = 70; y < 84; y += 5) R(0, y, W, 1, '#22121a');
      for (const x of [14, 46]) stool(R, x, '#a52a52', '#c43d5c');
      for (let j = 0; j < 64; j++) { const s = 5 + Math.floor(j / 4.5); for (let i = -s; i <= s; i++) if ((i + j) % 4 === 0 && j % 2 === 0) R(88 + i, j, 1, 1, '#8a5a4a'); }
      R(82, 0, 12, 3, '#0b0717'); R(84, 3, 8, 1, '#ffe99a');
      R(70, 72, 36, 6, '#4a2c2a'); R(74, 70, 28, 10, '#4a2c2a');
      stool(R, 78, '#ff5d73', '#ffa0ac');
      R(56, 33, 8, 7, '#ffd23f'); R(56, 32, 8, 2, '#ffffff'); R(64, 35, 2, 1, '#c9821e'); R(65, 36, 1, 3, '#c9821e'); R(64, 38, 2, 1, '#c9821e');
      const step = [0, 2, 4, 2][f];                                                                      // a step towards the stool, and back
      shadow(R, 131 - step, 24); guest(126 - step, 15, 'last_call', 'm3');
      R(0, 0, 4, H, '#0b0717'); R(4, 0, 1, 64, '#4a2820');
      R(120, 3, 47, 11, '#0b0717'); R(121, 4, 45, 9, '#171030');
      label(R, 'your_nick', 124, 5, '#ffd23f');
    }
  };
  function stool(R, x, c, hi) { R(x, 46, 20, 4, c); R(x, 46, 20, 1, hi); R(x + 1, 50, 18, 1, '#5b1733'); R(x + 8, 51, 4, 20, '#8478b8'); R(x + 8, 51, 1, 20, '#b9aee0'); R(x + 4, 61, 12, 2, '#8478b8'); R(x + 3, 71, 14, 2, '#b9aee0'); R(x + 3, 73, 14, 1, '#4d3a85'); }
  // 'your_nick' in the 5 px letters of the site font
  const L = { y: ['#..#', '#..#', '#..#', '#..#', '.###', '...#', '###.'], o: ['.##.', '#..#', '#..#', '#..#', '.##.'], u: ['#..#', '#..#', '#..#', '#..#', '.###'], r: ['#.#', '##.', '#..', '#..', '#..'], n: ['###.', '#..#', '#..#', '#..#', '#..#'], c: ['.###', '#...', '#...', '#...', '.###'], _: ['....', '....', '....', '....', '####'] };
  function label(R, s, x, y, c) {
    for (const ch of s) {
      if (ch === 'i') { R(x, y - 1, 1, 1, c); R(x, y + 1, 1, 4, c); x += 2; continue; }
      if (ch === 'k') { R(x, y - 1, 1, 6, c); [[3, 0], [2, 1], [1, 2], [2, 3], [3, 4]].forEach(([i, j]) => R(x + i, y + j, 1, 1, c)); x += 5; continue; }
      const g = L[ch]; g.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') R(x + i, y + j, 1, 1, c); }); x += g[0].length + 1;
    }
  }

  const faces = new Map();      // guest pictures, drawn once and reused by every frame
  function paint(canvas, f) {
    const name = canvas.dataset.scene; if (!SCENES[name]) return;
    W = +canvas.dataset.w || 176; canvas.width = W; canvas.height = H; canvas.style.width = W * 2 + 'px'; canvas.style.height = H * 2 + 'px';
    const g = canvas.getContext('2d');
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const guest = (x, y, nick, look) => {
      if (guest.empty || !root.Bar || !Bar.preview) return;
      let t = faces.get(nick);
      if (!t) { t = document.createElement('canvas'); t.width = 34; t.height = 61; Bar.preview(t, nick, look); faces.set(nick, t); }
      g.drawImage(t, x, y);
    };
    guest.empty = 'empty' in canvas.dataset;      // data-empty: nobody at the door yet, the visitor is you
    g.clearRect(0, 0, W, H);
    SCENES[name](R, guest, f || 0);
  }
  // the three step scenes live a little: 4 frames in a loop, only while on screen, never with reduced motion
  function animate() {
    if (!window.IntersectionObserver || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    const list = [...document.querySelectorAll('.steps canvas[data-scene]')]; if (!list.length) return;
    const seen = new Set(); let f = 0, timer = null;
    const tick = () => { f = (f + 1) % 4; for (const c of seen) paint(c, f); };
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) seen.add(e.target); else { seen.delete(e.target); paint(e.target, 0); } });
      if (seen.size && !timer && !document.hidden) timer = setInterval(tick, 420);
      if (!seen.size && timer) { clearInterval(timer); timer = null; }
    });
    list.forEach((c) => io.observe(c));
    document.addEventListener('visibilitychange', () => { if (document.hidden && timer) { clearInterval(timer); timer = null; } else if (!document.hidden && seen.size && !timer) timer = setInterval(tick, 420); });
  }
  // the raccoon, standing (40 x 72), for the rules board and the empty chat
  function raccoon(canvas) { if (!root.Raccoons) return; const s = Raccoons.build(canvas.dataset.raccoon || 'plain', { arms: true }); canvas.width = s.width; canvas.height = s.height; canvas.getContext('2d').drawImage(s, 0, 0); }

  root.PXArt = { SCENES, W, H, paint, raccoon };
  if (typeof document !== 'undefined') {
    const run = () => { document.querySelectorAll('canvas[data-scene]').forEach((c) => paint(c, 0)); document.querySelectorAll('canvas[data-raccoon]').forEach(raccoon); animate(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PXArt;
})(typeof window !== 'undefined' ? window : globalThis);
