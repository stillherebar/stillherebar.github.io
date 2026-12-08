/* Still Here: the pixel bar. Everything is drawn in code, no image files.
   Layout is in 800 x 450 units; the world is rendered at 2 pixels per unit (1600 x 900) for finer detail.
   A camera shows it scaled (zoom in/out, drag to move). Each guest is a real registered person;
   the look is generated from the nick. Guests walk around obstacles, order beer and drink it. */
(function () {
  'use strict';
  const W = 800, H = 450, K = 2, WALL = 96;
  const DANCE = { x: 560, y: 252, cols: 10, rows: 10, tw: 22, th: 16 };
  DANCE.w = DANCE.cols * DANCE.tw; DANCE.h = DANCE.rows * DANCE.th;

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
  const OUT = '#0e0818';
  const FRAMES = ['stand', 'walk1', 'walk2', 'sitBack', 'sitFront', 'dance1', 'dance2', 'drink', 'pool'];
  const PW = 34, PH = 61, FOOT = 59;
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
  function makeLook(nick, look) {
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

  function buildPerson(L, f, asGrid) {
    const g = new Grid(PW, PH);
    const R = (x, y, w, h, c) => g.rect(x, y, w, h, c);
    const S = (x, y, c) => g.set(x, y, c);
    const X = (x, y) => g.set(x, y, null);
    const back = f === 'sitBack', sit = f === 'sitBack' || f === 'sitFront';
    const b = f === 'dance2' ? 2 : 0;
    const U = (y) => y + b;
    const skinS = shade(L.skin, 0.84), skinL = shade(L.skin, 1.12), lip = shade(L.skin, 0.58);
    const hairS = shade(L.hair, 0.7), hairL = shade(L.hair, 1.3);
    const shirtS = shade(L.shirt, 0.74), shirtL = shade(L.shirt, 1.16);
    const sleeve = L.top === 2 ? L.jacket : L.shirt, sleeveS = shade(sleeve, 0.7);
    const pantsS = shade(L.pants, 0.7), pantsL = shade(L.pants, 1.2);
    const shoe = '#2b211c', shoeL = '#55443a', sole = '#cfc8bd';

    // legs + shoes
    const leg = (x, top, len) => { R(x, top, 6, len, L.pants); R(x, top, 1, len, pantsL); R(x + 5, top, 1, len, pantsS); S(x + 2, top + 7, pantsL); };
    const shoeAt = (x, y) => { R(x - 1, y, 8, 3, shoe); R(x, y, 5, 1, shoeL); R(x - 1, y + 3, 8, 1, sole); };
    if (sit) {
      R(10, 41, 14, 5, L.pants); R(10, 41, 14, 1, pantsL); R(22, 41, 2, 5, pantsS);
      R(11, 46, 5, 9, L.pants); R(18, 46, 5, 9, L.pants); R(15, 46, 1, 9, pantsS); R(22, 46, 1, 9, pantsS);
      shoeAt(11, 55); shoeAt(18, 55);
    } else {
      R(10, 41, 14, 3, L.pants);
      if (f === 'walk1') { leg(10, 41, 12); shoeAt(10, 53); leg(18, 41, 15); shoeAt(18, 56); }
      else if (f === 'walk2') { leg(10, 41, 15); shoeAt(10, 56); leg(18, 41, 12); shoeAt(18, 53); }
      else { leg(10, 41, 15); shoeAt(10, 56); leg(18, 41, 15); shoeAt(18, 56); }
      R(16, 44, 2, 12, null);
    }

    // torso
    R(10, U(24), 14, 16, L.shirt); X(10, U(24)); X(23, U(24));
    R(11, U(25), 1, 14, shirtL); R(21, U(25), 2, 15, shirtS); R(12, U(37), 8, 1, shirtS);
    if (!back) {
      if (L.top === 1) { R(10, U(29), 14, 2, L.accent); R(10, U(34), 14, 2, L.accent); }
      if (L.top === 2) { R(10, U(24), 4, 16, L.jacket); R(20, U(24), 4, 16, shade(L.jacket, 0.75)); for (let y = 25; y < 31; y++) { S(14, U(y), shade(L.jacket, 0.55)); S(19, U(y), shade(L.jacket, 0.55)); } }
      if (L.top === 3) { R(13, U(28), 6, 4, L.accent); R(14, U(29), 3, 2, shade(L.accent, 1.35)); }
      if (L.top === 4) { R(15, U(25), 1, 5, '#eeeeee'); R(18, U(25), 1, 5, '#eeeeee'); R(12, U(33), 10, 4, shirtS); R(12, U(33), 10, 1, shade(L.shirt, 0.6)); }
      R(15, U(24), 4, 1, skinS); R(16, U(25), 2, 1, skinS);
    } else {
      R(16, U(26), 1, 12, shirtS); // back seam
    }
    R(10, U(40), 14, 1, shade(L.pants, 0.45)); if (!back) { S(16, U(40), '#d4b04a'); S(17, U(40), '#d4b04a'); }

    // arms
    const arm = (side, mode) => {
      const x = side === 'L' ? 7 : 24, inner = side === 'L' ? 9 : 24, sk = side === 'L' ? L.skin : skinS;
      if (mode === 'up') {
        R(x, U(12), 3, 13, sleeve); R(inner, U(12), 1, 13, sleeveS); R(x, U(9), 3, 3, sk);
        if (!L.longSleeve) R(x, U(12), 3, 6, sk);
        return;
      }
      const len = mode === 'fwd' ? 11 : mode === 'short' ? 9 : 13;
      R(x, U(25), 3, len, sleeve); R(inner, U(25), 1, len, sleeveS);
      if (!L.longSleeve) R(x, U(32), 3, len - 7, sk);
      R(x, U(25 + len), 3, 3, sk); S(inner, U(27 + len), shade(L.skin, 0.75));
    };
    if (f === 'dance1') { arm('L', 'up'); arm('R', 'down'); }
    else if (f === 'dance2') { arm('L', 'down'); arm('R', 'up'); }
    else if (f === 'walk1') { arm('L', 'fwd'); arm('R', 'down'); }
    else if (f === 'walk2') { arm('L', 'down'); arm('R', 'fwd'); }
    else if (sit || f === 'pool') { arm('L', 'short'); arm('R', 'short'); }
    else if (f === 'drink') {
      arm('L', 'down');
      R(24, U(25), 3, 6, sleeve); R(22, U(21), 3, 6, L.longSleeve ? sleeve : skinS); R(21, U(18), 3, 3, skinS);
    } else { arm('L', 'down'); arm('R', 'down'); }

    // head
    R(10, U(8), 14, 14, L.skin);
    for (const [x, y] of [[10, 8], [11, 8], [10, 9], [23, 8], [22, 8], [23, 9], [10, 21], [23, 21]]) X(x, U(y));
    R(22, U(10), 1, 10, skinS); R(12, U(21), 10, 1, skinS); S(12, U(10), skinL); S(13, U(9), skinL);
    R(8, U(13), 2, 4, L.skin); S(8, U(14), skinS); R(24, U(13), 2, 4, skinS);
    R(15, U(22), 4, 2, skinS);
    if (!back) {
      R(12, U(14), 3, 2, '#f4f4f4'); R(19, U(14), 3, 2, '#f4f4f4');
      R(13, U(14), 2, 2, '#1d1410'); R(19, U(14), 2, 2, '#1d1410'); S(13, U(14), '#5a4636'); S(19, U(14), '#5a4636');
      R(12, U(12), 3, 1, hairS); R(19, U(12), 3, 1, hairS);
      S(17, U(16), skinS); R(16, U(17), 2, 1, skinS);
      R(15, U(19), 4, 1, lip); S(14, U(18), shade(L.skin, 0.72)); S(19, U(18), shade(L.skin, 0.72));
      if (L.beard) { R(11, U(18), 12, 4, L.hair); R(12, U(21), 10, 1, hairS); R(15, U(19), 4, 1, lip); R(14, U(18), 6, 1, L.skin); }
      if (L.female) {
        S(11, U(13), '#1d1410'); S(22, U(13), '#1d1410');                 // lashes
        R(15, U(19), 4, 1, '#c9566e'); S(16, U(19), '#e07a90');            // lips
        S(12, U(17), '#f0a3a3'); S(21, U(17), '#f0a3a3');                  // blush
      }
    }

    // hair
    const hs = L.hairStyle;
    if (back) {
      if (hs !== 2) { R(10, U(7), 14, 14, L.hair); R(21, U(8), 3, 12, hairS); R(13, U(8), 3, 1, hairL); X(10, U(7)); X(23, U(7)); }
      else R(10, U(8), 14, 3, hairS);
      if (hs === 1) { R(8, U(10), 18, 18, L.hair); R(22, U(10), 4, 18, hairS); }
      if (hs === 6) R(16, U(20), 3, 10, hairS);
    } else if (hs === 2) {
      R(10, U(7), 14, 2, hairS); X(10, U(7)); X(23, U(7));
    } else if (hs === 4) {
      for (let y = 0; y < 13; y++) for (let x = 5; x < 29; x++) {
        const dx = (x - 17) / 12, dy = (y - 8) / 8;
        if (dx * dx + dy * dy <= 1 && (y < 10 || x < 10 || x > 23)) S(x, U(y), (x + y) % 4 === 0 ? hairS : (x * 3 + y) % 7 === 0 ? hairL : L.hair);
      }
      R(6, U(13), 4, 5, L.hair); R(24, U(13), 4, 5, hairS);
    } else if (hs === 3) {
      R(15, U(0), 4, 9, L.hair); R(16, U(0), 1, 9, hairL); R(18, U(1), 1, 8, hairS); R(10, U(8), 14, 2, hairS);
    } else {
      R(10, U(6), 14, 5, L.hair); R(9, U(8), 1, 6, L.hair); R(24, U(8), 1, 6, hairS);
      R(13, U(7), 4, 1, hairL); R(21, U(6), 3, 5, hairS); X(10, U(6)); X(23, U(6));
      if (hs === 1) { R(7, U(10), 3, 18, L.hair); R(24, U(10), 3, 18, hairS); R(8, U(12), 1, 14, hairL); }
      if (hs === 5) { R(14, U(1), 6, 5, L.hair); R(15, U(0), 4, 1, L.hair); R(15, U(2), 2, 1, hairL); R(18, U(2), 2, 3, hairS); }
      if (hs === 6) { R(24, U(12), 3, 14, hairS); R(25, U(26), 2, 3, hairS); }
      if (hs === 7) { R(8, U(8), 2, 7, L.hair); for (let y = 6; y < 10; y++) S(14, U(y), hairS); }
      if (hs === 8) { R(8, U(8), 2, 11, L.hair); R(24, U(8), 2, 11, hairS); R(8, U(18), 2, 1, hairS); R(9, U(19), 1, 1, L.hair); R(24, U(19), 1, 1, hairS); }
    }

    // hats
    if (L.hat === 'party') {
      R(16, U(0), 2, 1, '#ffffff');
      for (let i = 1; i <= 7; i++) { const w = 1 + i; R(17 - Math.ceil(w / 2), U(i), w, 1, i % 3 === 0 ? L.c2 : L.c1); }
      S(16, U(3), '#ffffff'); S(18, U(6), '#ffffff');
    } else if (L.hat === 'cap') {
      R(10, U(4), 14, 6, L.c1); X(10, U(4)); X(23, U(4)); R(12, U(5), 4, 1, shade(L.c1, 1.3)); R(16, U(3), 2, 1, L.c1);
      R(8, U(10), 18, 2, shade(L.c1, 0.68));
    } else if (L.hat === 'beanie') {
      R(10, U(2), 14, 8, L.c1); X(10, U(2)); X(23, U(2)); for (let x = 11; x < 23; x += 2) R(x, U(3), 1, 6, shade(L.c1, 0.85));
      R(9, U(9), 16, 3, shade(L.c1, 1.18)); R(15, U(0), 4, 3, L.c2); S(16, U(0), shade(L.c2, 1.3));
    } else if (L.hat === 'phones') {
      R(10, U(5), 14, 2, '#2b2b33'); R(9, U(6), 1, 5, '#2b2b33'); R(24, U(6), 1, 5, '#2b2b33');
      R(7, U(12), 3, 6, L.c1); R(24, U(12), 3, 6, shade(L.c1, 0.8)); S(7, U(13), shade(L.c1, 1.3));
    }
    if (L.glasses && !back) {
      R(11, U(13), 5, 4, '#151515'); R(18, U(13), 5, 4, '#151515'); R(16, U(14), 2, 1, '#151515');
      S(12, U(14), '#8a8ac0'); S(19, U(14), '#8a8ac0');
    }
    if (f === 'drink') { // beer mug at the mouth
      R(23, U(12), 5, 8, '#f1c40f'); R(23, U(11), 5, 2, '#ffffff'); R(28, U(14), 1, 4, '#d4a20f'); S(24, U(14), '#fff3a0'); S(24, U(15), '#fff3a0');
    }
    if (L.skirt) { // skirt over the hips, bare legs below it
      const sk = L.skirtColor, skS = shade(sk, 0.72), pantsSet = [L.pants, pantsS, pantsL, shade(L.pants, 0.55)];
      for (let y = sit ? 46 : 47; y < 56; y++) for (let x = 0; x < PW; x++) {
        const c = g.get(x, y);
        if (c && pantsSet.includes(c)) g.set(x, y, x > 17 ? skinS : L.skin);
      }
      if (sit) { R(9, 41, 16, 5, sk); R(21, 41, 4, 5, skS); }
      else { R(9, 41, 16, 6, sk); R(9, 46, 16, 1, skS); R(21, 41, 4, 5, skS); for (let x = 10; x < 24; x += 3) R(x, 43, 1, 3, skS); }
    }
    g.outline(OUT);
    return asGrid ? g : g.canvas();
  }
  const FI = {}; FRAMES.forEach((f, i) => { FI[f] = i; });
  const SPR_CACHE = new Map(), SPR_MAX = 400;
  function buildStrip(L) {
    const c = document.createElement('canvas'); c.width = PW * FRAMES.length; c.height = PH;
    const ctx = c.getContext('2d'), id = ctx.createImageData(c.width, PH), u = new Uint32Array(id.data.buffer);
    FRAMES.forEach((f, i) => buildPerson(L, f, true).blit(u, c.width, i * PW));
    ctx.putImageData(id, 0, 0);
    return c;
  }
  function spritesFor(g) {
    const k = g.nick + '|' + (g.look || '');
    let s = SPR_CACHE.get(k);
    if (s) { SPR_CACHE.delete(k); SPR_CACHE.set(k, s); return s; }
    s = buildStrip(makeLook(g.nick, g.look));
    SPR_CACHE.set(k, s);
    if (SPR_CACHE.size > SPR_MAX) SPR_CACHE.delete(SPR_CACHE.keys().next().value);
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

  // ---------- barkeep raccoon (36 x 70 px): low-res base scaled 2x, then fine details ----------
  function buildRaccoon(blink) {
    const s = new Grid(18, 35);
    const R = (x, y, w, h, c) => s.rect(x, y, w, h, c), S = (x, y, c) => s.set(x, y, c);
    const fur = '#8d8f9c', furS = '#6e7080', mask = '#1c1c26', white = '#f2f2f2', apron = '#ece4d4', apronS = '#cfc5b0';
    R(8, 0, 2, 1, '#ffffff'); R(8, 1, 2, 1, '#ff6fb5'); R(7, 2, 4, 1, '#ffd32a'); R(7, 3, 4, 1, '#ff6fb5'); R(6, 4, 6, 1, '#ffd32a'); R(6, 5, 6, 1, '#ff6fb5');
    R(3, 5, 3, 3, fur); S(4, 6, mask); R(12, 5, 3, 3, furS); S(13, 6, mask);
    R(3, 7, 12, 9, fur); R(4, 6, 10, 1, fur); R(4, 16, 10, 1, fur); R(14, 8, 1, 7, furS); S(9, 7, furS); S(9, 8, furS);
    R(3, 10, 12, 2, mask);
    if (!blink) { R(5, 10, 2, 1, white); R(11, 10, 2, 1, white); }
    R(4, 12, 3, 2, white); R(11, 12, 3, 2, white);
    R(7, 12, 4, 3, white); R(8, 12, 2, 1, '#111111');
    R(4, 17, 10, 18, fur); R(13, 17, 1, 18, furS);
    R(5, 19, 8, 16, apron); R(12, 19, 1, 16, apronS); R(5, 17, 1, 2, apron); R(12, 17, 1, 2, apron);
    R(7, 26, 4, 2, apronS); R(7, 17, 4, 1, '#e74c3c');
    R(14, 22, 3, 2, fur); R(15, 24, 2, 2, mask); R(15, 26, 2, 2, fur); R(16, 28, 1, 2, mask);
    const g = new Grid(36, 70);
    for (let y = 0; y < 35; y++) for (let x = 0; x < 18; x++) { const c = s.get(x, y); if (c) g.rect(x * 2, y * 2, 2, 2, c); }
    const P = (x, y, c) => g.set(x, y, c);
    // fine details
    for (let i = 0; i < 40; i++) { const x = 8 + ((i * 7) % 20), y = 34 + ((i * 11) % 34); if (g.get(x, y) === fur) P(x, y, '#9a9caa'); }
    for (let x = 7; x < 28; x += 3) if (g.get(x, 15) === fur) P(x, 15, '#9a9caa');
    if (!blink) { P(11, 20, '#000000'); P(12, 20, '#000000'); P(11, 21, '#000000'); P(23, 20, '#000000'); P(24, 20, '#000000'); P(23, 21, '#000000'); P(12, 20, '#ffffff'); P(24, 20, '#ffffff'); }
    P(17, 24, '#5a5a66'); P(18, 25, '#ffffff'); // nose shine
    for (const [x, y] of [[6, 26], [5, 27], [7, 28], [29, 26], [30, 27], [28, 28]]) P(x, y, '#d8d8e0'); // whiskers
    P(9, 12, '#e8a0b0'); P(27, 12, '#e8a0b0'); // inner ears
    for (let y = 40; y < 68; y += 3) { P(11, y, '#d9cfba'); P(24, y, '#d9cfba'); } // apron stitches
    P(16, 35, '#ff8a8a'); P(19, 35, '#ff8a8a');
    g.outline(OUT);
    return g.canvas();
  }

  // ---------- pixel font for signs ----------
  const GLYPH = {
    S: ['111', '100', '111', '001', '111'], T: ['111', '010', '010', '010', '010'], I: ['111', '010', '010', '010', '111'],
    L: ['100', '100', '100', '100', '111'], H: ['101', '101', '111', '101', '101'], E: ['111', '100', '110', '100', '111'],
    R: ['110', '101', '110', '101', '101'], X: ['101', '101', '010', '101', '101'], ' ': ['000', '000', '000', '000', '000']
  };
  function pixelText(g, text, x, y, size, color) {
    g.fillStyle = color;
    for (let i = 0; i < text.length; i++) {
      const gl = GLYPH[text[i]] || GLYPH[' '];
      for (let row = 0; row < 5; row++) for (let col = 0; col < 3; col++) if (gl[row][col] === '1') g.fillRect(x + i * 4 * size + col * size, y + row * size, size, size);
    }
  }

  // ---------- places ----------
  const COUNTER = { x: 285, w: 250, top: 104, front: 112, bottom: 128 };
  const STOOLS = [];
  for (let i = 0; i < 11; i++) STOOLS.push({ x: 310 + i * 20, taken: null });
  const SOFA = [];
  for (let i = 0; i < 4; i++) SOFA.push({ x: 142 + i * 22, taken: null });
  const POOL = { x: 110, y: 232, w: 84, h: 34 };
  const POOL_SPOTS = [
    // players stand only at the short sides (left / right): a cue held from the top or bottom looked wrong
    { x: POOL.x - 9, y: POOL.y + 18, cue: [1, 0] }, { x: POOL.x + POOL.w + 9, y: POOL.y + 20, cue: [-1, 0] }
  ].map((s) => Object.assign(s, { taken: null }));
  const TABLES = [{ x: 430, y: 220 }, { x: 410, y: 372 }, { x: 80, y: 384 }, { x: 250, y: 330 }];
  const TABLE_SPOTS = [];
  for (const t of TABLES) TABLE_SPOTS.push({ x: t.x - 18, y: t.y + 1, taken: null }, { x: t.x + 18, y: t.y + 1, taken: null }, { x: t.x + 3, y: t.y + 12, taken: null });
  const JUKE_SPOTS = [{ x: 688, y: 114, taken: null }, { x: 740, y: 114, taken: null }];
  const ORDER_SPOTS = [{ x: 274, y: 124, keepX: 298, taken: null }, { x: 547, y: 124, keepX: 522, taken: null }];
  const PLANTS = [{ x: 562, y: 126 }, { x: 784, y: 236 }, { x: 18, y: 440 }];
  const DOOR = { x: 34, y: 104 };

  // ---------- walkable grid + paths (so nobody walks through furniture) ----------
  const CELL = 4, GW = Math.ceil(W / CELL), GH = Math.ceil(H / CELL);
  const blocked = new Uint8Array(GW * GH);
  function blockRect(x0, y0, x1, y1) {
    for (let cy = Math.max(0, Math.floor(y0 / CELL)); cy <= Math.min(GH - 1, Math.floor(y1 / CELL)); cy++)
      for (let cx = Math.max(0, Math.floor(x0 / CELL)); cx <= Math.min(GW - 1, Math.floor(x1 / CELL)); cx++) blocked[cy * GW + cx] = 1;
  }
  blockRect(0, 0, W, 99);                       // back wall
  blockRect(0, 0, 6, H); blockRect(W - 6, 0, W, H); blockRect(0, H - 4, W, H);
  blockRect(278, 0, 541, 145);                  // counter + stools
  blockRect(116, 0, 236, 114);                  // sofa
  blockRect(696, 0, 730, 103);                  // jukebox
  blockRect(POOL.x - 4, POOL.y - 2, POOL.x + POOL.w + 4, POOL.y + POOL.h + 9);
  for (const t of TABLES) blockRect(t.x - 13, t.y - 7, t.x + 13, t.y + 3);
  for (const p of PLANTS) blockRect(p.x - 8, p.y - 5, p.x + 8, p.y + 2);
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

  // ---------- static background (drawn in units, at 2 px per unit; 0.5 = one fine pixel) ----------
  function drawBackground(g) {
    const r = rng(42);
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const F = 0.5;
    // wall + bricks with fine mortar and highlights
    R(0, 0, W, WALL, '#140e26');
    for (let y = 0, row = 0; y < WALL; y += 6, row++) for (let x = (row % 2) * -6; x < W; x += 12) {
      const c = r() < 0.15 ? '#201839' : '#1b1433';
      R(x + F, y + F, 11, 5, c); R(x + F, y + F, 11, F, '#251c42'); R(x + F, y + 5, 11, F, '#120c22');
    }
    for (let x = 0; x < W; x += 3) R(x, 1 + ((x / 3) % 2) * 1.5, 3, 1, PARTY[(x / 3) % PARTY.length]);
    R(0, 76, W, 20, '#2a1d14'); R(0, 76, W, 1, '#4a3322'); R(0, 77, W, F, '#5c4029'); R(0, 95, W, 1, '#1c130d');
    for (let x = 0; x < W; x += 16) R(x, 78, F, 17, '#21170f');
    // small windows with a night city
    for (const wx of [72, 612]) {
      R(wx - 2, 28, 26, 28, '#4a3322'); R(wx - 2, 28, 26, F, '#6a4a30'); R(wx, 30, 22, 24, '#0b1026');
      for (let i = 0; i < 12; i++) R(wx + Math.floor(r() * 44) / 2, 30 + Math.floor(r() * 20) / 2, F, F, '#cfd8ff');
      let bx = wx;
      while (bx < wx + 22) {
        const bw = 3 + Math.floor(r() * 4), bh = 5 + Math.floor(r() * 12), w2 = Math.min(bw, wx + 22 - bx);
        R(bx, 54 - bh, w2, bh, '#151b3d'); R(bx, 54 - bh, w2, F, '#232a55');
        for (let yy = 54 - bh + 1; yy < 53; yy += 1.5) for (let xx = bx + F; xx < bx + w2 - F; xx += 1.5) if (r() < 0.3) R(xx, yy, F, F, '#ffd36b');
        bx += bw + 1;
      }
      R(wx + 10, 29, 2, 26, '#4a3322'); R(wx - 2, 41, 26, 2, '#4a3322'); R(wx - 3, 56, 28, 2, '#5a3d28'); R(wx - 3, 56, 28, F, '#7a5636');
      R(wx, 30, 22, 24, 'rgba(120,150,255,0.05)');
    }
    R(77, 32, 5, 5, '#f4f1d0'); R(79, 32, 3, 3, '#0b1026'); R(77.5, 33, F, F, '#ffffff');
    // door + EXIT sign
    R(22, 58, 24, 38, '#3d2a1c'); R(24, 60, 20, 36, '#5a3a22');
    for (let x = 24.5; x < 44; x += 2.5) R(x, 60, F, 36, '#52341f');
    R(26, 63, 16, 13, '#4a3322'); R(26, 79, 16, 14, '#4a3322'); R(26, 63, 16, F, '#6e4a2e'); R(26, 79, 16, F, '#6e4a2e');
    R(39, 77, 2, 2, '#c9a227'); R(39, 77, F, F, '#fff2a8'); R(24, 60, 1, 36, '#6e4a2e');
    R(24, 49, 20, 7, '#0d2b16'); R(24, 49, 20, F, '#1d5a30'); pixelText(g, 'EXIT', 26, 50, 1, '#3dff7a');
    // sofa
    R(126, 82, 100, 16, '#6b2534'); R(126, 82, 100, 2, '#8a3446');
    for (let x = 140; x < 226; x += 22) R(x, 84, F, 13, '#4e1b26');
    for (let x = 133; x < 226; x += 11) for (const y of [87, 93]) R(x, y, 1, 1, '#4e1b26');
    R(126, 98, 100, 10, '#8a3446'); R(126, 98, 100, 1, '#a8485b'); R(126, 107, 100, 2, '#58202c');
    for (let x = 148; x < 226; x += 22) R(x, 98, F, 10, '#6b2534');
    R(120, 88, 8, 22, '#6b2534'); R(224, 88, 8, 22, '#6b2534'); R(120, 88, 8, 1, '#8a3446'); R(224, 88, 8, 1, '#8a3446');
    R(122, 110, 3, 3, '#2a1d14'); R(227, 110, 3, 3, '#2a1d14');
    // back bar: frame, mirror, shelves, bottles, cabinet
    R(296, 22, 228, 74, '#3d2a1c'); R(296, 22, 228, F, '#5c4029'); R(299, 25, 222, 50, '#211a3c');
    for (let i = 0; i < 6; i++) { R(304 + i * 38, 26, 1.5, 48, 'rgba(255,255,255,0.05)'); R(307 + i * 38, 26, F, 48, 'rgba(255,255,255,0.04)'); }
    const BOT = ['#2ecc71', '#c0392b', '#f39c12', '#8e44ad', '#16a085', '#d35400', '#bdc3c7', '#27ae60', '#e1b12c'];
    const LABEL = ['#efe6cf', '#f4d58d', '#ffffff', '#d7c4a3'];
    for (const sy of [48, 72]) {
      for (let x = 303; x < 517; x += 4.5 + Math.floor(r() * 4) / 2) {
        if (r() < 0.18) continue;
        const kind = r(), c = BOT[Math.floor(r() * BOT.length)];
        if (kind < 0.55) {
          const h = 9 + Math.floor(r() * 6) / 2;
          R(x, sy - h + 3.5, 3, h - 3.5, c); R(x + 0.5, sy - h + 2.5, 2, 1, c); R(x + 1, sy - h, 1, 2.5, shade(c, 0.8));
          R(x + 1, sy - h - 0.5, 1, F, '#c9a227'); R(x, sy - h + 6, 3, 2.5, LABEL[Math.floor(r() * 4)]); R(x + 0.5, sy - h + 6.5, 2, F, shade(c, 0.7));
          R(x + F, sy - h + 4, F, 1.5, 'rgba(255,255,255,0.55)'); R(x + 2.5, sy - h + 4, F, h - 5, shade(c, 0.7));
        } else if (kind < 0.8) {
          R(x, sy - 5.5, 4, 5.5, c); R(x + 1, sy - 7.5, 2, 2, shade(c, 0.8)); R(x + 1, sy - 8, 2, F, '#2b2b2b');
          R(x + F, sy - 5, F, 2, 'rgba(255,255,255,0.5)'); R(x, sy - 3.5, 4, 1.5, LABEL[Math.floor(r() * 4)]);
        } else {
          R(x, sy - 4, 3, 4, 'rgba(200,230,255,0.45)'); R(x, sy - 4, 3, F, 'rgba(255,255,255,0.8)'); R(x + F, sy - 3.5, F, 3, 'rgba(255,255,255,0.6)');
        }
      }
      R(299, sy, 222, 3, '#6d4524'); R(299, sy, 222, F, '#b07a43'); R(299, sy + 2.5, 222, F, '#3d2716');
    }
    R(299, 75, 222, 21, '#4a3322');
    for (let x = 299; x < 521; x += 37) { R(x + 2, 78, 33, 16, '#5a3d28'); R(x + 2, 78, 33, F, '#7a5636'); R(x + 30, 85, 2, 2, '#c9a227'); R(x + 30, 85, F, F, '#fff2a8'); }
    // neon board + lamps
    R(362, 3, 96, 18, '#0e0a1c'); R(362, 3, 96, F, '#3b2d63'); R(362, 20.5, 96, F, '#3b2d63');
    R(364, 4.5, 1, 1, '#555'); R(455, 4.5, 1, 1, '#555');
    for (const lx of [340, 480]) {
      R(lx, 0, F, 18, '#5a5a5a'); R(lx - 5, 18, 11, 4, '#2c2c2c'); R(lx - 5, 18, 11, F, '#4a4a4a'); R(lx - 3, 22, 7, 1, '#ffe7a0');
      g.fillStyle = 'rgba(255,231,160,0.05)'; g.beginPath(); g.moveTo(lx - 3, 23); g.lineTo(lx + 4, 23); g.lineTo(lx + 34, 104); g.lineTo(lx - 33, 104); g.fill();
    }
    // jukebox
    R(700, 58, 26, 42, '#6a2580'); R(702, 54, 22, 4, '#8b3aa3'); R(705, 51, 16, 3, '#9b4fb5');
    R(700, 58, F, 42, '#9b4fb5'); R(725.5, 58, F, 42, '#3c1650');
    R(704, 62, 18, 12, '#20113a'); for (let x = 705; x < 722; x += 1.5) R(x, 80, 1, 17, x % 3 ? '#3c1650' : '#2a0f3a');
    R(704, 76, 18, 2, '#c8ccd6'); R(704, 76, 18, F, '#ffffff'); R(700, 98, 26, 2, '#3c1650');
    R(670, 0, F, 22, '#9a9a9a');
    // floor: wooden planks with grain and nails
    R(0, WALL, W, H - WALL, '#33251f');
    for (let y = WALL, row = 0; y < H; y += 6, row++) {
      R(0, y, W, F, '#241913'); R(0, y + F, W, F, '#3e2e26');
      if (row % 2) R(0, y + 1, W, 5, 'rgba(255,255,255,0.018)');
      for (let x = (row % 3) * 18 - 18; x < W; x += 54) { R(x, y + F, F, 5.5, '#241913'); R(x + 1.5, y + 1.5, F, F, '#6b5a50'); R(x + 1.5, y + 4, F, F, '#6b5a50'); }
      for (let i = 0; i < 26; i++) R(Math.floor(r() * W * 2) / 2, y + 1 + Math.floor(r() * 8) / 2, 3 + r() * 10, F, 'rgba(20,12,8,0.35)');
    }
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, WALL, W, 4);
    // dance floor frame
    R(DANCE.x - 4, DANCE.y - 4, DANCE.w + 8, DANCE.h + 8, '#0e0a1c'); R(DANCE.x - 4, DANCE.y - 4, DANCE.w + 8, F, '#3b2d63');
    R(DANCE.x - 4, DANCE.y + DANCE.h + 4, DANCE.w + 8, 3, '#07050e');
    // stools
    for (const s of STOOLS) {
      R(s.x - 1, 134, 2, 8, '#8a8a8a'); R(s.x - 1, 134, F, 8, '#d0d0d0'); R(s.x - 3, 139, 6, 1, '#6a6a6a'); R(s.x - 3, 139, 6, F, '#a0a0a0');
      R(s.x - 4, 142, 8, 1, '#4c4c4c');
      R(s.x - 5, 130, 10, 4, '#b5303f'); R(s.x - 5, 130, 10, 1, '#e74c5c'); R(s.x - 4, 130.5, 3, F, '#ff9aa6'); R(s.x - 5, 133, 10, 1, '#7a1f2a');
    }
    // confetti and leftovers
    const CONF = PARTY.concat(['#ffffff', '#e74c3c', '#9b59b6']);
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(r() * W * 2) / 2, y = WALL + 4 + Math.floor(r() * (H - WALL - 6) * 2) / 2;
      if (x > DANCE.x - 6 && x < DANCE.x + DANCE.w + 6 && y > DANCE.y - 6 && y < DANCE.y + DANCE.h + 8) continue;
      R(x, y, r() < 0.5 ? 1.5 : 1, r() < 0.5 ? F : 1, CONF[Math.floor(r() * CONF.length)]);
    }
    for (const [cx, cy] of [[200, 190], [330, 290], [160, 330], [520, 300], [300, 420]]) {
      R(cx, cy, 5, 3, '#d8d8d8'); R(cx + 5, cy, 1, 3, '#a0a0a0'); R(cx, cy, 5, F, '#ffffff'); R(cx + 1, cy + 1, 2, 1, 'rgba(241,196,15,0.6)');
    }
  }

  function drawCounter(g) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const c = COUNTER, F = 0.5, r = rng(7);
    R(c.x, c.top, c.w, c.front - c.top, '#8b5a2b'); R(c.x, c.top, c.w, 1, '#c08850'); R(c.x, c.top + F, c.w, F, '#d49a5e');
    for (let i = 0; i < 40; i++) R(c.x + r() * c.w, c.top + 1.5 + Math.floor(r() * 10) / 2, 6 + r() * 14, F, 'rgba(60,30,10,0.35)');
    R(c.x, c.front - 1, c.w, 1, '#6d4524');
    R(c.x + 2, c.front, c.w - 4, c.bottom - c.front, '#5a3a22');
    for (let x = c.x + 10; x < c.x + c.w - 4; x += 30) {
      R(x, c.front + 2, 24, 11, '#4e321d'); R(x, c.front + 2, 24, F, '#3d2716'); R(x, c.front + 12.5, 24, F, '#6d4a2e');
      R(x + 23.5, c.front + 2, F, 11, '#6d4a2e');
    }
    R(c.x + 2, c.bottom - 4, c.w - 4, 1.5, '#c9a227'); R(c.x + 2, c.bottom - 4, c.w - 4, F, '#fff2a8'); R(c.x + 2, c.bottom - 1, c.w - 4, 1, '#2a1d14');
  }
  function drawTable(g, t) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(t.x - 7, t.y - 1, 14, 2, 'rgba(0,0,0,0.35)');
    R(t.x - 5, t.y - 1.5, 10, 1.5, '#2a1d14');
    R(t.x - 1, t.y - 14, 3, 13, '#3d2a1c'); R(t.x - 1, t.y - 14, 0.5, 13, '#5a3d28');
    R(t.x - 13, t.y - 19, 26, 5, '#8b5a2b'); R(t.x - 12, t.y - 20, 24, 1, '#b07a43'); R(t.x - 11, t.y - 19.5, 10, 0.5, '#d49a5e');
    R(t.x - 13, t.y - 15, 26, 1, '#5a3a22');
    R(t.x - 8, t.y - 25, 4, 6, '#f1c40f'); R(t.x - 8, t.y - 26, 4, 1.5, '#ffffff'); R(t.x - 7.5, t.y - 24, 0.5, 4, '#fff3a0'); R(t.x - 4, t.y - 24, 1, 3, '#d4a20f');
    R(t.x + 4, t.y - 28, 3, 9, '#2ecc71'); R(t.x + 5, t.y - 31, 1, 3, '#27ae60'); R(t.x + 4, t.y - 25, 3, 2.5, '#efe6cf'); R(t.x + 4.5, t.y - 27, 0.5, 2, '#bfffd8');
  }
  function drawPool(g) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const p = POOL, r = rng(3);
    R(p.x + 2, p.y + p.h + 7, p.w - 4, 3, 'rgba(0,0,0,0.35)');
    R(p.x + 4, p.y + p.h, 5, 9, '#3d2a1c'); R(p.x + p.w - 9, p.y + p.h, 5, 9, '#3d2a1c'); R(p.x + 4, p.y + p.h, 1, 9, '#5a3d28');
    R(p.x, p.y, p.w, p.h, '#6d4524'); R(p.x, p.y, p.w, 1, '#a0703f'); R(p.x, p.y + 0.5, p.w, 0.5, '#c08850'); R(p.x, p.y + p.h - 4, p.w, 4, '#4e321d');
    for (const dx of [14, 28, 42, 56, 70]) { R(p.x + dx, p.y + 1.5, 1, 1, '#efe6cf'); R(p.x + dx, p.y + p.h - 6, 1, 1, '#efe6cf'); }
    R(p.x + 4, p.y + 4, p.w - 8, p.h - 10, '#1e7a46'); R(p.x + 4, p.y + 4, p.w - 8, 1, '#2a9a5a'); R(p.x + 4, p.y + 4, 1, p.h - 10, '#18663a');
    for (let i = 0; i < 60; i++) R(p.x + 5 + r() * (p.w - 10), p.y + 5 + r() * (p.h - 12), 0.5, 0.5, r() < 0.5 ? '#228a50' : '#1a6e40');
    for (const [hx, hy] of [[4, 4], [p.w / 2 - 1.5, 3], [p.w - 7, 4], [4, p.h - 9], [p.w / 2 - 1.5, p.h - 8], [p.w - 7, p.h - 9]]) { R(p.x + hx, p.y + hy, 3, 3, '#0a0a0a'); R(p.x + hx, p.y + hy, 3, 0.5, '#2b2b2b'); }
    const balls = [[20, 13, '#ffffff'], [52, 10, '#f1c40f'], [56, 14, '#c0392b'], [60, 11, '#2980b9'], [54, 18, '#111111'], [62, 17, '#8e44ad'], [48, 15, '#e67e22']];
    for (const [bx, by, c] of balls) {
      R(p.x + bx + 0.5, p.y + by, 2, 3, c); R(p.x + bx, p.y + by + 0.5, 3, 2, c);
      R(p.x + bx + 1.5, p.y + by + 2, 1, 0.5, shade(c === '#ffffff' ? '#cccccc' : c, 0.6)); R(p.x + bx + 0.5, p.y + by + 0.5, 0.5, 0.5, '#ffffff');
    }
  }
  function drawPlant(g, p) {
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(p.x - 7, p.y - 1, 14, 2, 'rgba(0,0,0,0.35)');
    R(p.x - 5, p.y - 9, 10, 9, '#a0522d'); R(p.x - 6, p.y - 10, 12, 2, '#b8653a'); R(p.x - 4, p.y - 8, 1, 7, '#c07040'); R(p.x + 3, p.y - 8, 1, 7, '#8a4524');
    const L = ['#2e8b57', '#3cb371', '#1f6b43'];
    const leaf = [[-9, -18], [-5, -25], [0, -29], [5, -22], [-7, -14], [4, -15], [-1, -20], [7, -13], [2, -26]];
    leaf.forEach(([dx, dy], i) => {
      R(p.x + dx, p.y + dy, 5, 4, L[i % 3]); R(p.x + dx + 0.5, p.y + dy + 0.5, 2, 0.5, '#7fdca0'); R(p.x + dx + 1, p.y + dy + 2, 3, 0.5, shade(L[i % 3], 0.75));
    });
  }

  // ---------- engine state ----------
  const Bar = {};
  let view, vctx, world, wctx, bg, counterLayer, tip, opts = {};
  let raccoon, raccoonBlink, mugImg, neonOn, neonOff;
  let agents = new Map();
  let mySeat = null, focusSeat = null, focusUntil = 0, showAll = false;
  let hover = null, pointer = null, time = 0, last = 0, emptyText = '';
  const cam = { x: 0, y: 0, z: 1 };
  let drag = null, onScreen = true, full = false, followMe = false, tapStart = null;
  // touch screens: the bar on the page is a live preview; one tap opens the room (no fighting with page scroll)
  const COARSE = window.matchMedia ? matchMedia('(hover: none) and (pointer: coarse)') : { matches: false };
  const preview = () => !full && COARSE.matches;

  // ---------- guests ----------
  function freeSpot(list) { const f = list.filter((s) => !s.taken); return f.length ? f[Math.floor(Math.random() * f.length)] : null; }
  function release(a) { if (a.spot) { a.spot.taken = null; a.spot = null; } }
  function goTo(a, x, y, then, spot, dur) {
    a.path = findPath(a.x, a.y, x, y); a.from = [Math.round(a.x), Math.round(a.y), a.path.length];
    a.tx = x; a.ty = y; a.state = 'walk'; a.next = then; a.dur = dur;
    if (spot) { spot.taken = a; a.spot = spot; }
  }
  function randomFloor() {
    for (let i = 0; i < 40; i++) { const x = rnd(10, W - 10), y = rnd(150, H - 8); if (isFree(x, y)) return [x, y]; }
    return [400, 300];
  }
  function danceSpot(a) {
    if (a.state === 'dance') return [Math.max(DANCE.x + 8, Math.min(DANCE.x + DANCE.w - 8, a.x + rnd(-18, 18))), Math.max(DANCE.y + 26, Math.min(DANCE.y + DANCE.h - 2, a.y + rnd(-12, 12)))];
    return [rnd(DANCE.x + 8, DANCE.x + DANCE.w - 8), rnd(DANCE.y + 26, DANCE.y + DANCE.h - 2)];
  }
  const danceCap = () => Math.min(Math.floor((DANCE.w * DANCE.h) / 700), Math.max(5, Math.round(agents.size * 0.22)));
  function dancersNow() { let n = 0; for (const x of agents.values()) if (x.state === 'dance' || (x.state === 'walk' && x.next === 'dance')) n++; return n; }
  function decide(a) {
    release(a);
    a.waiting = false;
    const crowded = dancersNow() >= danceCap();
    if (a.state === 'dance' && !crowded && Math.random() < 0.55) { const [x, y] = danceSpot(a); return goTo(a, x, y, 'dance', null, rnd(12, 25)); }
    const p = Math.random();
    let s;
    if (!a.beer && p < 0.12 && (s = freeSpot(ORDER_SPOTS))) return goTo(a, s.x, s.y, 'waitBeer', s, 30);
    if (p < 0.26 && (s = freeSpot(STOOLS))) return goTo(a, s.x, 149, 'sitBack', s, rnd(12, 30));
    if (p < 0.32 && (s = freeSpot(SOFA))) return goTo(a, s.x, 118, 'sitFront', s, rnd(10, 25));
    if (p < 0.44 && (s = freeSpot(TABLE_SPOTS))) return goTo(a, s.x, s.y, 'drink', s, rnd(8, 18));
    if (p < 0.51 && (s = freeSpot(POOL_SPOTS))) return goTo(a, s.x, s.y, 'pool', s, rnd(8, 18));
    if (p < 0.55 && (s = freeSpot(JUKE_SPOTS))) return goTo(a, s.x, s.y, 'vibe', s, rnd(5, 12));
    if (p < 0.70 && !crowded) { const [x, y] = danceSpot(a); return goTo(a, x, y, 'dance', null, rnd(12, 30)); }
    const [x, y] = randomFloor();
    goTo(a, x, y, 'idle', null, rnd(1, 5));
  }
  function makeAgent(g, atDoor) {
    const pos = atDoor ? [DOOR.x + rnd(-6, 6), DOOR.y + rnd(-3, 3)] : randomFloor();
    const k = g.nick + '|' + (g.look || '');
    const a = {
      g, spr: SPR_CACHE.get(k) || null, speed: rnd(16, 24), phase: rnd(0, 10), step: 0,
      x: pos[0], y: pos[1], state: 'idle', t: atDoor ? rnd(0, 1.5) : rnd(0, 6), spot: null, path: null,
      beer: 0, sipT: rnd(2, 5), sip: 0, mugWait: 0
    };
    if (!a.spr) sprQueue.push(a);
    return a;
  }
  function update(a, dt) {
    if (a.beer > 0 && a.state !== 'walk' && a.state !== 'dance' && a.state !== 'pool' && a.state !== 'sitFront') {
      if (a.sip > 0) a.sip -= dt;
      else if ((a.sipT -= dt) <= 0) { a.sip = 1.3; a.sipT = rnd(3, 6); a.beer -= 0.17; if (a.beer <= 0.01) a.beer = 0; }
    }
    if (a.state === 'walk') {
      const wp = a.path && a.path[0];
      if (!wp) { arrive(a); return; }
      const dx = wp[0] - a.x, dy = wp[1] - a.y, d = Math.hypot(dx, dy);
      if (d < 0.8) { a.x = wp[0]; a.y = wp[1]; a.path.shift(); if (!a.path.length) arrive(a); return; }
      const s = Math.min(d, a.speed * dt);
      a.x += (dx / d) * s; a.y += (dy / d) * s; a.step += s;
      return;
    }
    if (a.state === 'sitBack' && !a.beer) {
      const m = mugs.find((x) => x.for === a);
      if (m) { a.mugWait += dt; if (a.mugWait > 1.4) { mugs.splice(mugs.indexOf(m), 1); a.beer = 1; a.mugWait = 0; a.sipT = 0.6; } }
    }
    if (a.state === 'waitBeer' && a.beer) { a.t = Math.min(a.t, rnd(0.6, 1.4)); }
    a.t -= dt;
    if (a.t <= 0) decide(a);
  }
  function arrive(a) {
    a.state = a.next; a.t = a.dur; a.path = null;
    if (a.state === 'sitBack') { a.x = a.spot.x; a.y = 143; }
    if (a.state === 'sitFront') { a.x = a.spot.x; a.y = 112; }
    if (a.state === 'waitBeer') { a.waiting = true; if (!keep.orders.includes(a)) keep.orders.push(a); }
  }
  function frameOf(a) {
    if (a.state === 'walk') return Math.floor(a.step / 4) % 2 ? 'walk1' : 'walk2';
    if (a.state === 'sitBack' || a.state === 'sitFront' || a.state === 'pool') return a.state;
    if (a.state === 'dance') return Math.floor((time + a.phase) * 3.2) % 2 ? 'dance1' : 'dance2';
    if (a.beer > 0 && a.sip > 0) return 'drink';
    if (a.state === 'vibe') return Math.floor((time + a.phase) * 1.6) % 2 ? 'stand' : 'dance2';
    if (a.state === 'drink' && !a.beer) return Math.floor((time + a.phase) / 2.5) % 3 === 0 ? 'drink' : 'stand';
    return 'stand';
  }
  function box(a) {
    const x = half(a.x - UW / 2);
    let y;
    if (a.state === 'sitBack') y = 130 - 41 / K;
    else if (a.state === 'sitFront') y = 99 - 41 / K;
    else y = half(a.y - FOOT / K);
    return { x, y, w: UW, h: UH };
  }

  // ---------- barkeep ----------
  const keep = { x: 410, tx: 410, act: 'idle', t: 2, say: '', sayT: 0, target: null, queue: [], orders: [], then: null };
  const mugs = [];
  function keepSay(text) { keep.say = text; keep.sayT = 3.5; }
  function keepQueue(item) {
    if (keep.queue.length < 2 && !keep.queue.some((q) => q.act === item.act)) keep.queue.push(item);
    else if (item.say) keepSay(item.say);
  }
  function keepNext() {
    if (keep.queue.length) { const q = keep.queue.shift(); keep.act = q.act; keep.t = q.t; if (q.say) keepSay(q.say); return; }
    keep.orders = keep.orders.filter((a) => a.waiting && a.state === 'waitBeer' && !a.gone);
    if (keep.orders.length) {
      const a = keep.orders[0];
      keep.target = a; keep.act = 'walk'; keep.tx = a.spot.keepX; keep.then = 'pourFor'; return;
    }
    const p = Math.random();
    const seated = [];
    for (const a of agents.values()) if (a.state === 'sitBack' && !a.beer && !mugs.some((m) => m.for === a)) seated.push(a);
    if (p < 0.3 && seated.length) {
      const a = seated[Math.floor(Math.random() * seated.length)];
      keep.act = 'walk'; keep.tx = Math.max(305, Math.min(515, a.x)); keep.then = 'pourServe'; keep.target = a; return;
    }
    if (p < 0.45) { keep.act = 'wipe'; keep.t = rnd(4, 7); return; }
    if (p < 0.58) { keep.act = 'shake'; keep.t = rnd(2.5, 4); return; }
    if (p < 0.72) { keep.act = 'phone'; keep.t = rnd(3, 5); if (opts.barkeepSay) keepSay(opts.barkeepSay()); return; }
    keep.act = 'walk'; keep.tx = rnd(310, 510); keep.then = 'idle';
  }
  function updateKeep(dt) {
    keep.sayT -= dt;
    for (let i = mugs.length - 1; i >= 0; i--) { mugs[i].t -= dt; if (mugs[i].t <= 0) mugs.splice(i, 1); }
    if (keep.act === 'walk') {
      const d = keep.tx - keep.x;
      if (Math.abs(d) < 0.6) {
        keep.x = keep.tx; keep.act = keep.then || 'idle';
        keep.t = keep.act === 'pourFor' || keep.act === 'pourServe' ? 2.6 : rnd(1, 3);
      } else keep.x += Math.sign(d) * Math.min(Math.abs(d), 30 * dt);
      return;
    }
    if (keep.act === 'wipe') keep.x = Math.max(305, Math.min(515, keep.x + Math.sin(time * 0.8) * 6 * dt));
    keep.t -= dt;
    if (keep.t > 0) return;
    const a = keep.target;
    if (keep.act === 'pourServe') {
      if (a && !a.gone && a.state === 'sitBack') mugs.push({ x: Math.round(a.x) - 2, t: 30, for: a });
      keep.act = 'serve'; keep.t = 0.8; return;
    }
    if (keep.act === 'pourFor') { keep.act = 'hand'; keep.t = 0.9; return; }
    if (keep.act === 'hand') {
      if (a && a.waiting) { a.beer = 1; a.waiting = false; a.sipT = 1; }
      keep.orders.shift(); keep.target = null;
      if (Math.random() < 0.4 && opts.barkeepSay) keepSay(opts.cheers ? opts.cheers() : opts.barkeepSay());
    }
    keepNext();
  }
  function line(g, x0, y0, x1, y1, w, c) {
    g.fillStyle = c;
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * K;
    for (let i = 0; i <= n; i++) g.fillRect(half(x0 + (x1 - x0) * i / n), half(y0 + (y1 - y0) * i / n), w, w);
  }
  function drawGlass(g, x, y, full) {
    g.fillStyle = 'rgba(200,230,255,0.75)'; g.fillRect(x, y, 4, 6);
    if (full) { g.fillStyle = '#f1c40f'; g.fillRect(x, y + 1.5, 4, 4.5); g.fillStyle = '#ffffff'; g.fillRect(x, y + 0.5, 4, 1.5); }
    g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(x + 0.5, y + 1, 0.5, 4);
  }
  function drawKeep(g) {
    const cx = half(keep.x), top = 112 - 36;
    const blink = (time % 4.3) < 0.14;
    g.drawImage(blink ? raccoonBlink : raccoon, cx - 10, top, 20, 36);
    const sh = { l: [cx - 5.5, top + 18], r: [cx + 5, top + 18] };
    let hl = [cx - 7, top + 28], hr = [cx + 6.5, top + 28];
    const fur = '#8f8d98', paw = '#26242c', s = Math.sin(time * 9);
    const pouring = keep.act === 'pourFor' || keep.act === 'pourServe';
    const toLeft = keep.target && keep.target.spot && keep.target.spot.keepX < 400;
    if (keep.act === 'wipe') hr = [cx + 9 + Math.round(Math.sin(time * 5) * 4 * K) / K, 105];
    if (keep.act === 'shake') { hl = [cx - 2, top + 9 + s * 3]; hr = [cx + 2, top + 9 + s * 3]; }
    if (pouring) { hl = [cx - 9, top + 15]; hr = [cx + 4, 104]; }
    if (keep.act === 'phone') hr = [cx + 3, top + 21];
    if (keep.act === 'serve') { hl = [cx - 1, 105]; hr = [cx + 4, 105]; }
    if (keep.act === 'hand') { if (toLeft) hl = [cx - 13, top + 24]; else hr = [cx + 13, top + 24]; }
    if (keep.act === 'wave') hr = [cx + 10, top + 6 + s * 2];
    line(g, sh.l[0] - 0.5, sh.l[1], hl[0] - 0.5, hl[1], 2.5, OUT); line(g, sh.r[0] - 0.5, sh.r[1], hr[0] - 0.5, hr[1], 2.5, OUT);
    line(g, sh.l[0], sh.l[1], hl[0], hl[1], 1.5, fur); line(g, sh.r[0], sh.r[1], hr[0], hr[1], 1.5, '#787682');
    g.fillStyle = OUT; g.fillRect(hl[0] - 2, hl[1] - 2, 4, 4); g.fillRect(hr[0] - 2, hr[1] - 2, 4, 4);
    g.fillStyle = paw; g.fillRect(hl[0] - 1.5, hl[1] - 1.5, 3, 3); g.fillRect(hr[0] - 1.5, hr[1] - 1.5, 3, 3);
    g.fillStyle = '#4a4852'; g.fillRect(hl[0] - 1, hl[1] - 1, 0.5, 0.5); g.fillRect(hr[0] - 1, hr[1] - 1, 0.5, 0.5);
    if (keep.act === 'wipe') { g.fillStyle = '#ffffff'; g.fillRect(hr[0] - 3, hr[1] - 2, 6, 2); g.fillStyle = '#d8d8e0'; g.fillRect(hr[0] - 3, hr[1] - 0.5, 6, 0.5); }
    if (keep.act === 'shake') { g.fillStyle = '#c8ccd6'; g.fillRect(cx - 2.5, hl[1] - 7, 5, 8); g.fillStyle = '#ffffff'; g.fillRect(cx - 2, hl[1] - 7, 0.5, 8); g.fillStyle = '#8f949f'; g.fillRect(cx - 1.5, hl[1] - 9, 3, 2); }
    if (pouring) {
      const tilt = Math.min(1, (2.6 - keep.t) / 0.6);
      g.fillStyle = '#2ecc71'; g.fillRect(hl[0] - 2, hl[1] - 8, 3, 8); g.fillRect(hl[0] + 1, hl[1] - 9, 3 * tilt, 2);
      g.fillStyle = '#efe6cf'; g.fillRect(hl[0] - 2, hl[1] - 5, 3, 2);
      g.fillStyle = 'rgba(241,196,15,0.9)'; g.fillRect(hl[0] + 3.5, hl[1] - 8, 0.5, 98 - (hl[1] - 8));
      drawGlass(g, hl[0] + 2, 98, keep.t < 1.6);
    }
    if (keep.act === 'hand') g.drawImage(mugImg, (toLeft ? hl[0] - 4 : hr[0] - 1), (toLeft ? hl[1] : hr[1]) - 6, 5, 6);
    if (keep.act === 'phone') {
      g.fillStyle = '#111'; g.fillRect(hr[0] - 1, hr[1] - 7, 5, 8); g.fillStyle = '#0d2b16'; g.fillRect(hr[0] - 0.5, hr[1] - 6.5, 4, 6);
      g.fillStyle = Math.floor(time * 2) % 2 ? '#3dff7a' : '#ff5f6d';
      for (let i = 0; i < 7; i++) g.fillRect(hr[0] - 0.5 + i * 0.5, hr[1] - 2 - Math.abs(Math.sin(i + Math.floor(time))) * 3, 0.5, 0.5);
    }
  }
  // light map: dark room, warm pools of light; chunky 2-unit pixels with a 2x2 dither (built once, about 90k pixels)
  let lightMap = null;
  function buildLightMap() {
    const S = 2, w = W / S, h = H / S;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'), id = ctx.createImageData(w, h), d = id.data;
    const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
    const L = [
      [340, 100, 60, 60, '#ffcf87', 1], [480, 100, 60, 60, '#ffcf87', 1], [410, 118, 150, 42, '#ffb86b', 0.9], [410, 14, 85, 50, '#ff6fb5', 0.7],
      [152, 249, 62, 50, '#fff0b8', 1], [713, 80, 44, 44, '#c86bff', 0.7], [83, 42, 30, 30, '#7f9cff', 0.5], [623, 42, 30, 30, '#7f9cff', 0.5],
      [670, 332, 125, 80, '#ffffff', 0.55]
    ].concat(TABLES.map((t) => [t.x, t.y - 20, 34, 30, '#ffab4a', 0.85])).map((l) => ({ x: l[0], y: l[1], rx: l[2], ry: l[3], c: hex(l[4]), s: l[5] }));
    const bayer = [[0, 2], [3, 1]];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = i * S + 1, y = j * S + 1;
      const base = y > WALL ? 0.42 : 0.28;
      let light = 0, tr = 0, tg = 0, tb = 0;
      for (const l of L) {
        const dx = (x - l.x) / l.rx, dy = (y - l.y) / l.ry, q = dx * dx + dy * dy;
        if (q >= 1) continue;
        const v = (1 - q) * l.s;
        light += v; tr += l.c[0] * v; tg += l.c[1] * v; tb += l.c[2] * v;
      }
      const lv = Math.min(1, light);
      const step = Math.min(4, Math.floor(lv * 4 + bayer[j % 2][i % 2] / 4));   // 4 chunky steps
      const a = base * (1 - step / 4);
      const k = (j * w + i) * 4;
      if (light > 0) { const tint = Math.min(0.25, lv * 0.25); d[k] = 10 + (tr / light - 10) * tint; d[k + 1] = 6 + (tg / light - 6) * tint; d[k + 2] = 28 + (tb / light - 28) * tint; d[k + 3] = Math.round(Math.max(a, step === 4 ? 0 : a) * 255); if (step >= 3) { d[k] = tr / light; d[k + 1] = tg / light; d[k + 2] = tb / light; d[k + 3] = Math.round(0.06 * 255); } }
      else { d[k] = 10; d[k + 1] = 6; d[k + 2] = 28; d[k + 3] = Math.round(a * 255); }
    }
    ctx.putImageData(id, 0, 0);
    lightMap = c;
  }
  function drawMugs(g) { for (const m of mugs) g.drawImage(mugImg, m.x, 98.5, 5, 6); }

  // ---------- dynamic layer ----------
  function drawDynamic(g) {
    const flick = Math.sin(time * 13) > 0.93 || (time % 7) < 0.08;
    g.drawImage(flick ? neonOff : neonOn, 362, 0, 96, 24);
    g.fillStyle = 'rgba(170,190,255,0.45)';
    for (const wx of [72, 612]) for (let i = 0; i < 15; i++) {
      const x = wx + ((i * 7.3 + wx) % 21.5), y = 30 + ((time * (55 + (i % 4) * 6) + i * 13) % 22);
      g.fillRect(x, y, 0.5, 2);
    }
    // dance floor tiles
    const D = DANCE, cols = DANCE_COLS;
    const dk = Math.floor(time * 76 / 60);
    if (dk !== danceKey) { danceKey = dk; drawDanceTiles(danceCache.getContext('2d'), dk); }
    g.drawImage(danceCache, D.x, D.y, D.w, D.h);
    const bk = Math.floor(time * 6) % 4;
    if (bk !== discoKey) { discoKey = bk; drawDisco(discoCache.getContext('2d'), bk); }
    g.drawImage(discoCache, 664, 20, 13, 13);
    for (let i = 0; i < 8; i++) {
      const a = time * 0.7 + i * 0.8, sx = D.x + D.w / 2 + Math.cos(a) * (40 + i * 8), sy = D.y + D.h / 2 + Math.sin(a * 1.3) * (30 + i * 5);
      g.fillStyle = cols[i % 5]; g.globalAlpha = 0.16; g.beginPath(); g.ellipse(sx, sy, 7, 3, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    }
    for (let i = 0; i < 6; i++) {
      const h = 2 + Math.floor((Math.sin(time * 6 + i * 1.7) + 1) * 8) / 2;
      g.fillStyle = PARTY[i % PARTY.length]; g.fillRect(706 + i * 3, 73 - h, 2, h);
    }
  }
  const DANCE_COLS = ['#ff6fb5', '#00d2ff', '#ffd32a', '#7bed9f', '#9b59b6'];
  let danceCache, discoCache, danceKey = -1, discoKey = -1;
  function drawDanceTiles(g, dk) {
    const D = DANCE, cols = DANCE_COLS;
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, D.w, D.h);
    for (let j = 0; j < D.rows; j++) for (let i = 0; i < D.cols; i++) {
      const k = (dk + i + j * 2) % 5, on = (i + j + dk) % 3 === 0;
      const x = i * D.tw, y = j * D.th;
      g.fillStyle = on ? cols[k] : shade(cols[k], 0.18);
      g.globalAlpha = on ? 0.38 : 0.9; g.fillRect(x, y, D.tw - 1, D.th - 1); g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x, y, D.tw - 1, 0.5); g.fillRect(x, y, 0.5, D.th - 1);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + D.th - 1.5, D.tw - 1, 0.5);
    }
  }
  function drawDisco(g, bk) {
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, 13, 13);
    const bx = 6, by = 2;
    g.fillStyle = '#9ca0ae'; g.fillRect(bx - 5, by, 11, 10); g.fillRect(bx - 4, by - 1, 9, 12);
    for (let y = 0; y < 10; y += 1) for (let x = 0; x < 11; x += 1) {
      if ((x + y) % 2) continue;
      g.fillStyle = ((x + y) / 2 + bk) % 4 ? '#e6e8f0' : '#ffffff';
      g.fillRect(bx - 5 + x + 0.25, by + y + 0.25, 0.5, 0.5);
    }
  }

  // ---------- frame ----------
  function frame(ts) {
    if (!onScreen || document.hidden) { last = 0; requestAnimationFrame(frame); return; }
    if (last && ts - last < (veryslow ? 48 : 31)) { requestAnimationFrame(frame); return; } // ~30 fps is plenty for pixel art
    const t0 = performance.now();
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0);
    last = ts; time += dt;
    if (sprQueue.length) buildSomeSprites(6);
    for (const a of agents.values()) update(a, dt);
    updateKeep(dt);

    const g = wctx;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(bg, 0, 0, W, H);
    drawDynamic(g);
    drawKeep(g);
    g.drawImage(counterLayer, 280 * K, 100 * K, 260 * K, 30 * K, 280, 100, 260, 30);
    drawMugs(g);
    // beers of seated guests stand on the counter between sips
    for (const a of agents.values()) if (a.state === 'sitBack' && a.beer > 0 && !(a.sip > 0)) g.drawImage(mugImg, half(a.x) - 2, 98.5, 5, 6);
    g.fillStyle = 'rgba(0,0,0,0.32)';
    g.beginPath();
    for (const a of agents.values()) {
      if (a.state === 'sitBack' || a.state === 'sitFront') continue;
      const x = half(a.x), y = half(a.y) + 0.5;
      g.moveTo(x + 7, y); g.ellipse(x, y, 7, 2.2, 0, 0, Math.PI * 2);
    }
    g.fill();
    const list = [];
    for (const t of TABLES) list.push({ y: t.y, draw: () => g.drawImage(t.img, t.x - 14, t.y - 32, 28, 35) });
    for (const p of PLANTS) list.push({ y: p.y, draw: () => g.drawImage(p.img, p.x - 11, p.y - 32, 22, 35) });
    list.push({ y: POOL.y + POOL.h, draw: () => g.drawImage(POOL.img, POOL.x - 2, POOL.y - 1, POOL.w + 4, POOL.h + 13) });
    const vs = viewSize(), vx0 = cam.x - 20, vy0 = cam.y - 40, vx1 = cam.x + vs.w / vs.s + 20, vy1 = cam.y + vs.h / vs.s + 40;
    for (const a of agents.values()) {
      if (!a.spr || a.x < vx0 || a.x > vx1 || a.y < vy0 || a.y > vy1) continue;
      // pool players stand at the table's sides: drawn over its edge
      list.push({ y: a.state === 'pool' ? POOL.y + POOL.h + 0.5 : a.y, a });
    }
    list.sort((p, q) => p.y - q.y);
    const cues = [];
    for (const it of list) {
      if (it.draw) { it.draw(); continue; }
      const a = it.a, b = box(a), fr = frameOf(a);
      g.drawImage(a.spr, FI[fr] * PW, 0, PW, PH, b.x, b.y, UW, UH);
      if (a.beer > 0 && fr !== 'drink') {
        if (a.state === 'sitBack') { if (a.sip > 0) g.drawImage(mugImg, b.x + 12.5, b.y + 5, 5, 6); }
        else if (a.state !== 'sitFront' && a.state !== 'pool' && a.state !== 'dance') g.drawImage(mugImg, b.x + 12.5, b.y + 17.5, 5, 6);
      }
      if (a.state === 'pool' && a.spot) {
        const [cx, cy] = a.spot.cue, hx = b.x + UW / 2, hy = b.y + 18, pull = Math.sin(time * 3 + a.phase) * 2;
        cues.push([hx - cx * (9 + pull), hy - cy * (9 + pull), hx + cx * (16 - pull), hy + cy * (11 - pull)]);
      }
    }
    // cues are drawn last, so they always lie over the pool table, never under it
    for (const c of cues) { line(g, c[0], c[1] + 0.5, c[2], c[3] + 0.5, 1, 'rgba(0,0,0,0.35)'); line(g, c[0], c[1], c[2], c[3], 1, '#d9b27a'); g.fillStyle = '#f4f1d0'; g.fillRect(c[2] - 0.5, c[3] - 0.5, 1, 1); }
    if (lightMap) { g.imageSmoothingEnabled = false; g.drawImage(lightMap, 0, 0, W, H); }
    const bob = Math.floor(time * 4) % 2;
    const me = mySeat != null ? agents.get(mySeat) : null;
    if (me) arrow(g, me, bob, '#ffd32a');
    const foc = focusSeat != null && ts < focusUntil ? agents.get(focusSeat) : null;
    if (foc && foc !== me) arrow(g, foc, bob, '#00d2ff');
    if (foc && drag == null) followCam(foc, dt);
    else if (full && followMe && me && drag == null && !pinch) followCam(me, dt, true);
    // slow device: fewer pixels (never raised again in this visit)
    slowMs = slowMs * 0.95 + (performance.now() - t0) * 0.05;
    if (slowMs > 14 && budgetScale > 0.4) { budgetScale *= 0.75; slowMs = 0; }

    render(me, foc);
    Bar._ms = performance.now() - t0;
    veryslow = budgetScale <= 0.4 && slowMs > 20;   // very slow device: about 20 frames a second
    requestAnimationFrame(frame);
  }
  function arrow(g, a, bob, c) {
    const b = box(a), x = b.x + UW / 2, y = b.y - 8 - bob;
    g.fillStyle = OUT; g.fillRect(x - 5, y - 1, 10, 6);
    g.fillStyle = c; g.fillRect(x - 4, y, 8, 1); g.fillRect(x - 3, y + 1, 6, 1); g.fillRect(x - 2, y + 2, 4, 1); g.fillRect(x - 1, y + 3, 2, 1);
  }

  // ---------- camera + rendering to the screen ----------
  let budgetScale = 1, slowMs = 0, veryslow = false;
  function viewSize() {
    const cw = Math.max(1, view.clientWidth), ch = Math.max(1, view.clientHeight);
    const raw = Math.min(2, window.devicePixelRatio || 1);
    const dpr = Math.max(1, Math.min(raw, Math.sqrt(((full ? 2.4e6 : 1.6e6) * budgetScale) / (cw * ch))));
    const w = Math.round(cw * dpr), h = Math.round(ch * dpr);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
    return { w, h, s: Math.max(w / W, h / H) * cam.z, dpr };
  }
  function clampCam(v) {
    const vw = v.w / v.s, vh = v.h / v.s;
    cam.x = Math.max(0, Math.min(W - vw, cam.x)); cam.y = Math.max(0, Math.min(H - vh, cam.y));
  }
  function followCam(a, dt, dead) {
    const v = viewSize(), vw = v.w / v.s, vh = v.h / v.s;
    if (vw >= W - 1 && vh >= H - 1) return;
    const dx = a.x - vw / 2 - cam.x, dy = a.y - 14 - vh / 2 - cam.y;
    const k = Math.min(1, dt * 4);
    if (!dead || Math.abs(dx) > vw * 0.18) cam.x += dx * k;
    if (!dead || Math.abs(dy) > vh * 0.18) cam.y += dy * k;
  }
  const labW = new Map(); let labFont = 0;
  const cleanNick = (s) => { s = String(s || '').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ''); return s.length > 24 ? s.slice(0, 23) + '…' : s; };
  function render(me, foc) {
    const v = viewSize();
    clampCam(v);
    vctx.imageSmoothingEnabled = false;
    vctx.drawImage(world, cam.x * K, cam.y * K, (v.w / v.s) * K, (v.h / v.s) * K, 0, 0, v.w, v.h);
    const toS = (wx, wy) => [(wx - cam.x) * v.s, (wy - cam.y) * v.s];
    const size = Math.round(Math.max(9, Math.min(13, (v.s / v.dpr) * 4.2)) * v.dpr);
    vctx.font = size + 'px "Press Start 2P", monospace';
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
      vctx.font = s2 + 'px "Press Start 2P", monospace';
      const tw = vctx.measureText(emptyText).width;
      labFont = 0;
      const [, ey] = toS(0, 300);
      vctx.fillStyle = 'rgba(10,6,22,0.7)'; vctx.fillRect((v.w - tw) / 2 - 10, ey - s2 - 10, tw + 20, s2 + 20);
      vctx.fillStyle = '#ffffff'; vctx.fillText(emptyText, (v.w - tw) / 2, ey);
    }
    if (showAll) for (const a of agents.values()) if (a.spr && a !== me && a !== hover && a !== foc) { const b = box(a); lab(a.g.nick, b.x + UW / 2, b.y - 1, false); }
    if (hover && hover !== 'barkeep' && hover !== me) { const b = box(hover); lab(hover.g.nick, b.x + UW / 2, b.y - 1, false); }
    if (foc && foc !== me) { const b = box(foc); lab(foc.g.nick, b.x + UW / 2, b.y - 10, false); }
    if (me) { const b = box(me); lab(me.g.nick, b.x + UW / 2, b.y - 10, true); }
    if (keep.sayT > 0 && keep.say) lab(keep.say, keep.x, 73, false);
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
    if (!best && Math.abs(wx - keep.x) < 9 && wy >= 77 && wy <= 112) return 'barkeep';
    return best;
  }
  const touches = new Map();
  let pinch = null, gestureUsed = false;
  const scaleNow = () => { const r = view.getBoundingClientRect(); return Math.max(r.width / W, r.height / H) * cam.z; };
  function startPinch() {
    const [a, b] = [...touches.values()];
    const r = view.getBoundingClientRect(), s0 = scaleNow();
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: cam.z, wx: cam.x + (mx - r.left) / s0, wy: cam.y + (my - r.top) / s0 };
    drag = null; gestureUsed = true; focusUntil = 0; stopFollow();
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
      view.style.touchAction = full ? 'none' : 'pan-y';
      return;
    }
    if (drag) {
      const r = view.getBoundingClientRect(), s = Math.max(r.width / W, r.height / H) * cam.z;
      const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      if (drag.moved) { cam.x = drag.cx - dx / s; cam.y = drag.cy - dy / s; focusUntil = 0; stopFollow(); }
      return;
    }
    const [wx, wy] = toWorld(e);
    hover = pick(wx, wy);
    pointer = { x: e.clientX, y: e.clientY };
    view.style.cursor = hover ? 'pointer' : (cam.z > 1 ? 'grab' : 'default');
    renderTip();
  }
  function onDown(e) {
    if (preview()) { tapStart = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; return; }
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
      if (opts.onPreviewTap) opts.onPreviewTap(hit && hit !== 'barkeep' ? hit.g : null, hit === 'barkeep');
      return;
    }
    touches.delete(e.pointerId);
    if (touches.size < 2) pinch = null;
    if (gestureUsed) { drag = null; if (!touches.size) gestureUsed = false; return; } // end of a pinch: not a tap
    const d = drag; drag = null;
    if (d && d.moved) return;
    const [wx, wy] = toWorld(e);
    const hit = pick(wx, wy);
    hover = hit; pointer = { x: e.clientX, y: e.clientY };
    if (hit === 'barkeep') { keepQueue({ act: 'wave', t: 1.6 }); if (!keep.orders.length && keep.act !== 'walk') keep.t = 0; if (opts.onBarkeep) opts.onBarkeep(); else if (opts.barkeepSay) keepSay(opts.barkeepSay()); }
    if (opts.onSelect) opts.onSelect(hit && hit !== 'barkeep' ? hit.g : null, e.clientX, e.clientY);
    renderTip();
  }
  function renderTip() {
    if (!tip) return;
    if (!hover || !pointer || drag) { tip.hidden = true; return; }
    const lines = hover === 'barkeep' ? opts.barkeepLines() : opts.tipLines(hover.g);
    tip.replaceChildren(...lines.map((t, i) => { const d = document.createElement('div'); d.textContent = t; if (i === 0) d.className = 'tip-title'; return d; }));
    tip.hidden = false;
    const x = Math.max(6, Math.min(pointer.x + 14, window.innerWidth - tip.offsetWidth - 6));
    const y = Math.max(6, Math.min(pointer.y + 14, window.innerHeight - tip.offsetHeight - 6));
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function setZoom(z, cx, cy) {
    const v = viewSize();
    const old = v.s, nz = Math.max(1, Math.min(4, z));
    const wcx = cx == null ? cam.x + v.w / old / 2 : cx, wcy = cy == null ? cam.y + v.h / old / 2 : cy;
    cam.z = nz;
    const ns = Math.max(v.w / W, v.h / H) * cam.z;
    cam.x = wcx - v.w / ns / 2; cam.y = wcy - v.h / ns / 2;
    view.style.touchAction = full ? 'none' : (COARSE.matches ? 'pan-y' : (cam.z > 1 ? 'none' : 'pan-y'));
    if (opts.onZoom) opts.onZoom(cam.z);
  }

  // ---------- public API ----------
  Bar.init = function (canvasEl, tipEl, options) {
    view = canvasEl; tip = tipEl; opts = options || {};
    vctx = view.getContext('2d');
    world = document.createElement('canvas'); world.width = W * K; world.height = H * K;
    wctx = world.getContext('2d');
    const layer = (fn) => { const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.scale(K, K); fn(g); return c; };
    bg = layer(drawBackground);
    counterLayer = layer(drawCounter);
    const piece = (x0, y0, w, h, fn) => { const c = document.createElement('canvas'); c.width = w * K; c.height = h * K; const g = c.getContext('2d'); g.scale(K, K); g.translate(-x0, -y0); fn(g); return c; };
    for (const t of TABLES) t.img = piece(t.x - 14, t.y - 32, 28, 35, (g) => drawTable(g, t));
    for (const p of PLANTS) p.img = piece(p.x - 11, p.y - 32, 22, 35, (g) => drawPlant(g, p));
    POOL.img = piece(POOL.x - 2, POOL.y - 1, POOL.w + 4, POOL.h + 13, drawPool);
    danceCache = document.createElement('canvas'); danceCache.width = DANCE.w * K; danceCache.height = DANCE.h * K;
    discoCache = document.createElement('canvas'); discoCache.width = 13 * K; discoCache.height = 13 * K;
    if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; }, { threshold: 0.15 }).observe(view);
    raccoon = window.Raccoons ? Raccoons.build('plain', {}) : buildRaccoon(false);
    raccoonBlink = window.Raccoons ? Raccoons.build('plain', { blink: true }) : buildRaccoon(true); mugImg = buildMug();
    const neon = (on) => {
      const c = document.createElement('canvas'); c.width = 96 * K; c.height = 24 * K;
      const g = c.getContext('2d'); g.scale(K, K); g.translate(-362, 0);
      g.shadowColor = '#ff4fa8'; g.shadowBlur = 8;
      pixelText(g, 'ST', 371, 7, 2, '#ff6fb5');
      pixelText(g, 'I', 371 + 2 * 8, 7, 2, on ? '#ff6fb5' : '#4a1d38');
      pixelText(g, 'LL HERE', 371 + 3 * 8, 7, 2, '#ff6fb5');
      g.shadowBlur = 0;
      pixelText(g, 'ST', 371.5, 7.5, 2, 'rgba(255,220,240,0.35)');
      if (on) pixelText(g, 'I', 371.5 + 2 * 8, 7.5, 2, 'rgba(255,220,240,0.35)');
      pixelText(g, 'LL HERE', 371.5 + 3 * 8, 7.5, 2, 'rgba(255,220,240,0.35)');
      return c;
    };
    neonOn = neon(true); neonOff = neon(false);
    try { buildLightMap(); } catch (e) { lightMap = null; }
    view.addEventListener('pointermove', onMove);
    view.addEventListener('pointerdown', onDown);
    view.addEventListener('pointerup', onUp);
    view.addEventListener('pointercancel', (e) => { tapStart = null; drag = null; touches.delete(e.pointerId); if (touches.size < 2) pinch = null; });
    view.addEventListener('pointerleave', () => { if (!drag) { hover = null; renderTip(); } });
    view.addEventListener('dblclick', (e) => { if (preview() || (hover && hover !== 'barkeep')) return; const [wx, wy] = toWorld(e); setZoom(cam.z + 1, wx, wy); });
    inlineView();
    if ('ResizeObserver' in window) new ResizeObserver(() => { const v = viewSize(); clampCam(v); }).observe(view);
    requestAnimationFrame(frame);
  };
  Bar.setGuests = function (guests, fresh) {
    const next = new Map();
    if (fresh) {
      for (const l of [STOOLS, SOFA, TABLE_SPOTS, POOL_SPOTS, JUKE_SPOTS, ORDER_SPOTS]) for (const s of l) s.taken = null;
      keep.orders = []; mugs.length = 0; keep.queue.length = 0; keep.target = null; keep.act = 'idle'; keep.t = 0.5;
    }
    const seen = new Set();
    guests = guests.filter((g) => g && !seen.has(g.seat) && seen.add(g.seat));
    const arrivals = [];
    for (const g of guests) {
      const old = fresh ? null : agents.get(g.seat);
      if (old && old.g.nick === g.nick && old.g.look === g.look) { old.g = g; next.set(g.seat, old); }
      else { next.set(g.seat, makeAgent(g, !fresh)); if (!fresh) arrivals.push(g.nick); }
    }
    for (const [seat, a] of agents) if (next.get(seat) !== a) {
      release(a); a.waiting = false; a.gone = true;
      if (keep.target === a) { keep.target = null; if (keep.act !== 'walk') { keep.act = 'idle'; keep.t = 0; } }
      for (let i = mugs.length - 1; i >= 0; i--) if (mugs[i].for === a) mugs.splice(i, 1);
    }
    sprQueue.length = 0;
    for (const a of next.values()) if (!a.spr) sprQueue.push(a);
    agents = next;
    if (arrivals.length && opts.welcome) keepQueue({ act: 'wave', t: 2, say: opts.welcome(arrivals[arrivals.length - 1]) });
    // bug 5: a tooltip for someone who is no longer here goes away
    if (hover && hover !== 'barkeep' && agents.get(hover.g.seat) !== hover) { hover = null; renderTip(); }
  };
  Bar.setMe = function (seat) { mySeat = seat; };
  // small standing preview of a character (registration window, my card)
  Bar.PRESETS = { m: Object.keys(PRESETS).filter((k) => k[0] === 'm'), f: Object.keys(PRESETS).filter((k) => k[0] === 'f') };
  Bar.preview = function (canvas, nick, look) {
    const spr = buildPerson(makeLook(nick || 'guest', look), 'stand', false);
    const g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, canvas.width, canvas.height);
    const k = Math.floor(Math.min(canvas.width / PW, canvas.height / PH));
    g.drawImage(spr, Math.floor((canvas.width - PW * k) / 2), Math.floor((canvas.height - PH * k) / 2), PW * k, PH * k);
  };
  Bar.say = function (text, pour) { keepSay(text); if (pour) keepQueue({ act: 'shake', t: 2 }); };
  Bar.focus = function (seat) { focusSeat = seat; focusUntil = performance.now() + 6000; if (cam.z < 2) setZoom(2.5); };
  Bar.setShowAll = function (v) { showAll = !!v; };
  Bar.setEmptyText = function (t) { emptyText = t || ''; };
  Bar.zoomBy = function (d) { focusUntil = 0; setZoom(cam.z + d); };
  // full screen: the bar fills the whole screen (CSS), plus the browser's real full screen where it exists
  function inlineView() { setZoom(COARSE.matches ? 1 : (view.clientWidth < 700 ? 2 : 1), COARSE.matches ? 410 : W * 0.45, COARSE.matches ? 210 : H * 0.45); }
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
        setZoom(portrait ? 1 : 1.25, me ? me.x : 410, me ? me.y - 14 : 200);
        followMe = !!me; if (opts.onFollow) opts.onFollow(followMe);
      } else { followMe = false; inlineView(); }
    });
    return full;
  };
  Bar.followMe = function () { if (mySeat == null || !agents.get(mySeat)) return false; followMe = true; focusUntil = 0; if (opts.onFollow) opts.onFollow(true); return true; };
  Bar.hasMe = () => mySeat != null && agents.has(mySeat);
  Bar.isFull = () => full;
  function placeControls() {
    const box = view.parentElement.querySelector('.zoom'), vv = window.visualViewport;
    if (!box) return;
    if (!full || !vv || vv.scale <= 1.01) { box.style.transform = ''; return; }
    const dx = vv.offsetLeft + vv.width - window.innerWidth, dy = vv.offsetTop;
    box.style.transformOrigin = 'top right';
    box.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + (1 / vv.scale) + ')';
  }
  if (window.visualViewport) { visualViewport.addEventListener('resize', placeControls); visualViewport.addEventListener('scroll', placeControls); }
  Bar.PER_FLOOR = 100;
  Bar._look = (x, y, z) => { setZoom(z || 3, x, y); focusUntil = 0; };
  Bar._sim = (sec) => { for (let i = 0; i < sec * 20; i++) { time += 0.05; for (const a of agents.values()) update(a, 0.05); updateKeep(0.05); } };
  Bar._debug = () => ({ agents: [...agents.values()].map((a) => ({ s: a.state, x: Math.round(a.x), y: Math.round(a.y), next: a.next, beer: a.beer, path: a.path && a.path.map((p) => p.map(Math.round)), tx: Math.round(a.tx), ty: Math.round(a.ty), from: a.from })), keep: { act: keep.act, orders: keep.orders.length }, mugs: mugs.length });
  window.Bar = Bar;
})();
