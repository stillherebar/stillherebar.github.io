/* Still Here: the barkeep on the page is alive, but calm: he blinks, glances aside, half-smiles, twitches an ear,
   taps his fingers, sways his tail now and then. Pieces come from one picture (hero-*-live.png); nothing when motion is reduced. */
(function () {
  'use strict';
  const META = {"top":{"w":264,"h":204,"parts":{"eyes":{"x":50,"y":63,"w":73,"h":25,"f":{"":[50,63],"half":[266,0],"shut":[340,0],"left":[414,0],"right":[488,0],"down":[562,0],"wide":[636,0],"squint":[266,26],"wink":[340,26],"winkh":[414,26]}},"mouth":{"x":92,"y":106,"w":13,"h":14,"f":{"":[92,106],"smirk":[488,26],"flat":[502,26]}},"ear":{"x":111,"y":2,"w":39,"h":40,"f":{"":[111,2],"a":[516,26],"b":[556,26]}},"tap":{"x":78,"y":176,"w":28,"h":20,"f":{"":[78,176],"a":[596,26],"b":[625,26],"c":[654,26]}},"tail":{"x":149,"y":60,"w":114,"h":144,"f":{"":[149,60],"a":[266,67],"b":[381,67],"c":[496,67],"d":[611,67]}}}},"door":{"w":236,"h":284,"parts":{"eyes":{"x":40,"y":63,"w":73,"h":25,"f":{"":[40,63],"half":[238,0],"shut":[312,0],"left":[386,0],"right":[460,0],"down":[534,0],"wide":[608,0],"squint":[682,0],"wink":[238,26],"winkh":[312,26]}},"mouth":{"x":82,"y":106,"w":13,"h":14,"f":{"":[82,106],"smirk":[386,26],"flat":[400,26]}},"ear":{"x":101,"y":2,"w":39,"h":40,"f":{"":[101,2],"a":[414,26],"b":[454,26]}},"tap":{"x":35,"y":134,"w":19,"h":20,"f":{"":[35,134],"a":[494,26],"b":[514,26],"c":[534,26]}},"tail":{"x":120,"y":74,"w":100,"h":180,"f":{"":[120,74],"a":[554,26],"b":[655,26],"c":[238,207],"d":[339,207]}}}}};
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const R = (a, b) => a + Math.random() * (b - a), pick = (l) => { let s = 0; for (const x of l) s += x[0]; let r = Math.random() * s; for (const x of l) { r -= x[0]; if (r <= 0) return x[1]; } return l[0][1]; };
  const atlas = {};
  function live(img) {
    const kind = img.dataset.live, M = META[kind], c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = M.w; c.height = M.h; c.className = img.className; c.setAttribute('aria-hidden', 'true');
    const st = { eyes: '', mouth: '', ear: '', tap: '', tail: '' }, timers = new Set();
    let shown = false, busy = false, eyesBase = '';
    const draw = () => { g.clearRect(0, 0, M.w, M.h); g.drawImage(atlas[kind], 0, 0, M.w, M.h, 0, 0, M.w, M.h); for (const k in st) { if (!st[k]) continue; const p = M.parts[k], f = p.f[st[k]]; if (!f) continue; g.clearRect(p.x, p.y, p.w, p.h); g.drawImage(atlas[kind], f[0], f[1], p.w, p.h, p.x, p.y, p.w, p.h); } };
    const later = (ms, fn) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
    const seq = (part, frames, step, done) => { let i = 0; const next = () => { if (i >= frames.length) { if (done) done(); return; } st[part] = frames[i++]; draw(); later(step, next); }; next(); };
    function blink() { if (!shown) return; if (!busy || st.eyes === eyesBase) seq('eyes', ['half', 'shut', 'half', eyesBase], 55, () => { if (Math.random() < 0.15) later(160, () => seq('eyes', ['half', 'shut', 'half', eyesBase], 55)); }); later(R(2600, 6400), blink); }
    const ACTS = {
      look: (end) => { const d = Math.random() < 0.5 ? 'left' : 'right'; seq('eyes', ['half', d], 60, () => { eyesBase = d; later(R(1300, 2400), () => { eyesBase = ''; seq('eyes', ['half', ''], 60, end); }); }); },
      down: (end) => { eyesBase = 'down'; seq('eyes', ['half', 'down'], 70, () => later(R(1200, 2000), () => { eyesBase = ''; seq('eyes', ['half', ''], 70, end); })); },
      smirk: (end) => { seq('mouth', ['smirk'], 0, () => later(R(1600, 2600), () => seq('mouth', [''], 0, end))); },
      wink: (end) => { st.mouth = 'smirk'; seq('eyes', ['winkh', 'wink'], 60, () => later(420, () => seq('eyes', ['winkh', ''], 60, () => later(600, () => { st.mouth = ''; draw(); end(); })))); },
      ear: (end) => { const f = ['a', 'b', 'a', '']; seq('ear', Math.random() < 0.4 ? f.concat(f) : f, 70, end); },
      tap: (end) => { const f = ['a', '', 'b', '', 'c', '']; seq('tap', f.concat(f, Math.random() < 0.5 ? f : []), 120, end); },
      slow: (end) => { seq('eyes', ['half', 'shut'], 110, () => later(R(500, 900), () => seq('eyes', ['half', ''], 140, end))); },
      squint: (end) => { eyesBase = 'squint'; seq('eyes', ['squint'], 0, () => later(R(1500, 2500), () => { eyesBase = ''; seq('eyes', [''], 0, end); })); },
      flat: (end) => { seq('mouth', ['flat'], 0, () => later(R(1400, 2200), () => seq('mouth', [''], 0, end))); }
    };
    const W = kind === 'top' ? [[5, 'look'], [3, 'smirk'], [1, 'wink'], [3, 'ear'], [3, 'tap'], [2, 'slow'], [1, 'flat']] : [[6, 'look'], [2, 'smirk'], [1, 'wink'], [3, 'ear'], [3, 'tap'], [2, 'slow'], [3, 'squint']];
    function act() { if (!shown) return; if (!busy) { busy = true; ACTS[pick(W)](() => { busy = false; }); } later(R(4800, 10500), act); }
    function tail() { if (!shown) return; seq('tail', ['c', 'd', 'd', 'c', '', 'b', 'a', 'a', 'b', ''], 190); later(R(6500, 13000), tail); }
    function start() { if (shown) return; shown = true; later(R(800, 2500), blink); later(R(2500, 5000), act); later(R(1500, 5000), tail); }
    function stop() { shown = false; busy = false; eyesBase = ''; for (const t of timers) clearTimeout(t); timers.clear(); for (const k in st) st[k] = ''; draw(); }
    draw(); img.replaceWith(c);
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting && !document.hidden) start(); else stop(); }); io.observe(c);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else if (c.getBoundingClientRect().bottom > 0 && c.getBoundingClientRect().top < innerHeight && c.offsetParent) start(); });
  }
  function go() {
    const imgs = [...document.querySelectorAll('img[data-live]')]; if (!imgs.length) return;
    const need = [...new Set(imgs.map((i) => i.dataset.live))];
    Promise.all(need.map((k) => new Promise((ok, no) => { const a = new Image(); a.onload = () => { atlas[k] = a; ok(); }; a.onerror = no; a.src = 'hero-' + k + '-live.png?v=3'; }))).then(() => imgs.forEach(live), () => { /* the still picture stays */ });
  }
  if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 800);
})();
