/* Still Here: pixel icon set, 12 x 12, one art pixel = 2 CSS pixels (icon box 24 x 24).
   No images, no requests, no emoji. Load it in <head> (no defer), before the other scripts, on every page.

   In HTML:     <button class="btn" data-ico="stool">Take a seat</button>     (the icon is a ::before, so textContent can change freely)
                <i class="ico" data-ico="coin"></i>                           (a stand-alone icon)
   From JS:     el.dataset.ico = 'bell-off'          swap an icon
                PX.el('beer')                        a ready <i class="ico"> node
                PX.rich(node, 'Coming right up! 🍺')  text in which known emoji become pixel icons (safe: text nodes only)
                PX.svg('coin')                       the raw <svg> string
                await PX.ask('Leave this chat?', { yes: 'Leave', no: 'Stay', danger: true })    replaces confirm()
*/
(function (root) {
  'use strict';

  // '.' = empty. '#' = the text colour of the theme. Everything else is a fixed palette colour.
  const PAL = {
    '#': '#f4ecff', w: '#ffffff', s: '#b9aee0', d: '#6f62a3', k: '#0b0717',
    y: '#ffd23f', Y: '#c9821e', p: '#ff6fb5', P: '#b03a83', c: '#5be1ff', C: '#2a86c8',
    g: '#6df09a', G: '#249a63', r: '#ff5d73', R: '#a52a52', b: '#b8703a', B: '#6b3a26',
    e: '#8f8b9c', E: '#55515f', l: '#d3d0dc'
  };
  // the same icons on a yellow / pink / green button: light tones become ink, accents stay
  const INK = Object.assign({}, PAL, { '#': '#22103a', w: '#22103a', s: '#22103a', d: '#5b3a2a', y: '#22103a', Y: '#5b3a2a', k: '#ffe99a', c: '#22103a', C: '#4a2b5e', p: '#22103a', P: '#4a2b5e', g: '#22103a', G: '#4a2b5e', r: '#c22b52', R: '#7c1740' });

  const I = {
    chat: [
      '............',
      '.#########..',
      '###########.',
      '###########.',
      '##k##k##k##.',
      '##k##k##k##.',
      '###########.',
      '###########.',
      '.#########..',
      '..###.......',
      '..##........',
      '..#.........'],
    stool: [
      '............',
      '.rrrrrrrrrr.',
      'rrrrrrrrrrrr',
      'RRRRRRRRRRRR',
      '.....ss.....',
      '.....ss.....',
      '.....ss.....',
      '...ssssss...',
      '...s.ss.s...',
      '.....ss.....',
      '....ssss....',
      '..ssssssss..'],
    raccoon: [
      '.e........e.',
      'eEe......eEe',
      'eEeeeeeeeeEe',
      '.eeeeEEeeee.',
      '.llleEEelll.',
      'lkkklEElkkkl',
      'kkwkkeekkwkk',
      'kkkkkeekkkkk',
      'lkkkwwwwkkkl',
      '.lwwwkkwwwl.',
      '..lwwkkwwl..',
      '....wwww....'],
    note: [
      '............',
      '....ggggggg.',
      '....ggggggg.',
      '....g.....g.',
      '....g.....g.',
      '....g.....g.',
      '....g.....g.',
      '..ggg...ggg.',
      '.gggg..gggg.',
      '.gggg..gggg.',
      '..gg....gg..',
      '............'],
    'note-off': [
      'r...........',
      'rr..sssssss.',
      '.rr.sssssss.',
      '..rr......s.',
      '...rr.....s.',
      '....rr....s.',
      '....srr...s.',
      '..sss.rr.ss.',
      '.ssss..rr.s.',
      '.ssss..srr..',
      '..ss....srr.',
      '..........rr'],
    bell: [
      '.....yy.....',
      '....yyyy....',
      '...ywyyyy...',
      '..ywyyyyyY..',
      '..ywyyyyyY..',
      '..yyyyyyyY..',
      '..yyyyyyyY..',
      '.yyyyyyyyyY.',
      'yyyyyyyyyyyY',
      'YYYYYYYYYYYY',
      '....yyyY....',
      '.....YY.....'],
    'bell-off': [
      'r....ss.....',
      'rr..ssss....',
      '.rr.sssss...',
      '..rr.ssssd..',
      '..srr.sssd..',
      '..ssrr.ssd..',
      '..sssrr.sd..',
      '.ssssssrr.d.',
      'ssssssssrr.d',
      'ddddddddd.rr',
      '....sssd...r',
      '.....dd.....'],
    close: [
      '............',
      '.##......##.',
      '.###....###.',
      '..###..###..',
      '...######...',
      '....####....',
      '....####....',
      '...######...',
      '..###..###..',
      '.###....###.',
      '.##......##.',
      '............'],
    back: [
      '............',
      '....##......',
      '...###......',
      '..####......',
      '.##########.',
      '###########.',
      '###########.',
      '.##########.',
      '..####......',
      '...###......',
      '....##......',
      '............'],
    plus: [
      '............',
      '............',
      '.....##.....',
      '.....##.....',
      '.....##.....',
      '..########..',
      '..########..',
      '.....##.....',
      '.....##.....',
      '.....##.....',
      '............',
      '............'],
    minus: [
      '............',
      '............',
      '............',
      '............',
      '............',
      '..########..',
      '..########..',
      '............',
      '............',
      '............',
      '............',
      '............'],
    expand: [
      '#####..#####',
      '####....####',
      '###......###',
      '####....####',
      '#..#....#..#',
      '............',
      '............',
      '#..#....#..#',
      '####....####',
      '###......###',
      '####....####',
      '#####..#####'],
    target: [
      '.....##.....',
      '.....##.....',
      '...######...',
      '..##....##..',
      '..#......#..',
      '###..pp..###',
      '###..pp..###',
      '..#......#..',
      '..##....##..',
      '...######...',
      '.....##.....',
      '.....##.....'],
    left: [
      '............',
      '.......##...',
      '......###...',
      '.....####...',
      '....#####...',
      '...######...',
      '...######...',
      '....#####...',
      '.....####...',
      '......###...',
      '.......##...',
      '............'],
    right: [
      '............',
      '...##.......',
      '...###......',
      '...####.....',
      '...#####....',
      '...######...',
      '...######...',
      '...#####....',
      '...####.....',
      '...###......',
      '...##.......',
      '............'],
    down: [
      '............',
      '............',
      '............',
      '.##########.',
      '..########..',
      '...######...',
      '....####....',
      '.....##.....',
      '............',
      '............',
      '............',
      '............'],
    dice: [
      '............',
      '.##########.',
      '.#wwwwwwww#.',
      '.#wkkwwkkw#.',
      '.#wkkwwkkw#.',
      '.#wwwkkwww#.',
      '.#wwwkkwww#.',
      '.#wkkwwkkw#.',
      '.#wkkwwkkw#.',
      '.#wwwwwwww#.',
      '.##########.',
      '............'],
    coin: [
      '...yyyyyy...',
      '..ywwyyyyY..',
      '.ywyyyyyyyY.',
      'ywyyYYYYyyyY',
      'ywyYyyyywyyY',
      'yyyYyyyywyyY',
      'yyyYyyyywyyY',
      'yyyYyyyywyyY',
      'yyyywwwwyyYY',
      '.yyyyyyyyYY.',
      '..yyyyyYYY..',
      '...YYYYYY...'],
    beer: [
      '..wwwwww....',
      '.wwwwwwww...',
      '.wwwwwwww...',
      '.ywyywyyYyy.',
      '.ywyyyyyY.y.',
      '.ywyyyyyY.y.',
      '.ywyyyyyY.y.',
      '.ywyyyyyY.y.',
      '.ywyyyyyYyy.',
      '.yyyyyyyY...',
      '.YYYYYYYY...',
      '............'],
    send: [
      '............',
      '##..........',
      '####........',
      '.######.....',
      '.########...',
      '..##########',
      '..##########',
      '.########...',
      '.######.....',
      '####........',
      '##..........',
      '............'],
    search: [
      '...#####....',
      '..#.....#...',
      '.#..cc...#..',
      '.#.c.....#..',
      '.#.......#..',
      '.#.......#..',
      '..#.....#...',
      '...######...',
      '........##..',
      '.........##.',
      '..........##',
      '...........#'],
    wallet: [
      '............',
      '........PPP.',
      '..ppppppPPP.',
      '.pppppppppp.',
      '.pppppppppp.',
      '.pppppp#####',
      '.pppppp#yy##',
      '.pppppp#####',
      '.pppppppppp.',
      '.pppppppppp.',
      '.PPPPPPPPPP.',
      '............'],
    shield: [
      '.....cC.....',
      '.cccccCCCCC.',
      '.cccccCCCCC.',
      '.cccccCCCwC.',
      '.cccccCCwwC.',
      '.cwcccCwwCC.',
      '.cwwccwwCCC.',
      '..cwwwwCCC..',
      '..ccwwCCCC..',
      '...cccCCC...',
      '....ccCC....',
      '.....cC.....'],
    door: [
      '..bbbbbbbb..',
      '..bBBBBBBb..',
      '..bByyyyBb..',
      '..bByyyyBb..',
      '..bByyyyBb..',
      '..bBBBBBBb..',
      '..bBBBBByb..',
      '..bBBBBByb..',
      '..bBBBBBBb..',
      '..bBBBBBBb..',
      '..bBBBBBBb..',
      'ssssssssssss'],
    nick: [
      '....s..s....',
      '.....ss.....',
      '.pppppppppp.',
      'pppppppppppp',
      'wwwwwwwwwwww',
      'wkkwkkkwkkww',
      'wwwwwwwwwwww',
      'wkkkkwkkwwww',
      'wwwwwwwwwwww',
      'PPPPPPPPPPPP',
      '.PPPPPPPPPP.',
      '............'],
    lock: [
      '....####....',
      '...##..##...',
      '...#....#...',
      '...#....#...',
      '.yyyyyyyyyY.',
      '.yyyyyyyyyY.',
      '.yyyykkyyyY.',
      '.yyyykkyyyY.',
      '.yyyykkyyyY.',
      '.yyyyyyyyyY.',
      '.YYYYYYYYYY.',
      '............'],
    copy: [
      '.#######....',
      '.#.....#....',
      '.#.########.',
      '.#.#......#.',
      '.#.#.cccc.#.',
      '.#.#......#.',
      '.#.#.cccc.#.',
      '.#.#......#.',
      '.###.ccc..#.',
      '...#......#.',
      '...########.',
      '............'],
    x: [
      '............',
      '####.....##.',
      '#..##...##..',
      '.#..##.##...',
      '..#..###....',
      '...#..##....',
      '....#..##...',
      '...###..#...',
      '..##.##..#..',
      '.##...##..#.',
      '##.....####.',
      '............'],
    info: [
      '...cccccc...',
      '..cccccccc..',
      '.cccckkcccc.',
      'ccccckkccccc',
      'cccccccccccc',
      'cccckkkccccc',
      'ccccckkccccc',
      'ccccckkccccc',
      'ccccckkccccc',
      '.ccckkkkccc.',
      '..cccccccc..',
      '...cccccc...'],
    eye: [
      '............',
      '............',
      '....####....',
      '..##....##..',
      '.#...cc...#.',
      '#...ckkc...#',
      '#...ckkc...#',
      '.#...cc...#.',
      '..##....##..',
      '....####....',
      '............',
      '............'],
    'eye-off': [
      'r...........',
      'rr..........',
      '.rr.ssss....',
      '..rr....ss..',
      '.s.rr.....s.',
      's...rrs....s',
      's...srr....s',
      '.s...srr..s.',
      '..ss...rrs..',
      '....ssss.rr.',
      '..........rr',
      '...........r'],
    // extras the pages below use
    check: [
      '............',
      '............',
      '..........gg',
      '.........ggg',
      'g.......ggg.',
      'gg.....ggg..',
      'ggg...ggg...',
      '.ggg.ggg....',
      '..ggggg.....',
      '...ggg......',
      '....g.......',
      '............'],
    user: [
      '............',
      '...bbbbbb...',
      '...bbbbbb...',
      '...byyyyb...',
      '...ykyyky...',
      '...yyyyyy...',
      '....yyyy....',
      '..pppppppp..',
      '.pppppppppp.',
      '.pPppppppPp.',
      '.pPppppppPp.',
      '.yPPPPPPPPy.'],
    exit: [
      '.bbbbbbb....',
      '.bBBBBBb....',
      '.bBBBBBb....',
      '.bBBBBBb.#..',
      '.bBBBBBb.##.',
      '.bBBByBb####',
      '.bBBByBb####',
      '.bBBBBBb.##.',
      '.bBBBBBb.#..',
      '.bBBBBBb....',
      '.bBBBBBb....',
      'ssssssssss..'],
    block: [
      '...rrrrrr...',
      '..rrrrrrrr..',
      '.rr....rrrr.',
      'rr....rrr.rr',
      'rr...rrr..rr',
      'rr..rrr...rr',
      'rr.rrr....rr',
      'rrrrr.....rr',
      'rrrr......rr',
      '.rr......rr.',
      '..rrrrrrrr..',
      '...rrrrrr...'],
    warn: [
      '.....yy.....',
      '.....yy.....',
      '....yyyy....',
      '....ykky....',
      '...yykkyy...',
      '...yykkyy...',
      '..yyykkyyy..',
      '..yyykkyyy..',
      '.yyyyyyyyyy.',
      '.yyyykkyyyy.',
      'yyyyyyyyyyyy',
      'YYYYYYYYYYYY'],
    link: [
      '............',
      '......####..',
      '.....##..##.',
      '....##....#.',
      '......c...#.',
      '..##.c...##.',
      '.##...c.##..',
      '.#...c......',
      '.#....##....',
      '.##..##.....',
      '..####......',
      '............'],
    pill: [
      '............',
      '.......###..',
      '......#####.',
      '.....#######',
      '....########',
      '...ggg#####.',
      '..ggggg###..',
      '.gggggggg...',
      '.gwggggg....',
      '.ggwggg.....',
      '..gggg......',
      '............'],
    floors: [
      '.......####.',
      '.......#..#.',
      '.......#..#.',
      '....####..#.',
      '....#.....#.',
      '....#.....#.',
      '.####.....#.',
      '.#........#.',
      '.#........#.',
      '.##########.',
      '............',
      '............'],
    gem: [
      '............',
      '..cccccccc..',
      '.cwwccCCCCc.',
      'cwwccCCCCCcC',
      'ccccccccCCCC',
      '.cwcccCCCCC.',
      '..cwccCCCC..',
      '...cwcCCC...',
      '....ccCC....',
      '.....cC.....',
      '............',
      '............'],
    coffee: [
      '...s...s....',
      '..s...s.....',
      '...s...s....',
      '............',
      '.wwwwwwwww..',
      '.wBBBBBBBwss',
      '.wwwwwwwws.s',
      '.wwwwwwwws.s',
      '.wwwwwwwwsss',
      '..wwwwwwss..',
      '............',
      'ssssssssssss'],
    moon: [
      '....yyyy....',
      '..yyyyy.....',
      '.yyyyy......',
      '.yyyy.......',
      'yyyyy.......',
      'yyyyy.......',
      'yyyyyy......',
      'yyyyyyy...yy',
      '.yyyyyyyyyy.',
      '.yyyyyyyyyy.',
      '..yyyyyyyy..',
      '....yyyy....']
  };
  for (const n in I) {
    if (I[n].length !== 12) throw new Error('icon ' + n + ': ' + I[n].length + ' rows');
    I[n].forEach((r, y) => { if (r.length !== 12) throw new Error('icon ' + n + ' row ' + y + ': ' + r.length); for (const ch of r) if (ch !== '.' && !PAL[ch]) throw new Error('icon ' + n + ': unknown colour ' + ch); });
  }

  // ---- the renderer: one <path> per colour, horizontal runs only ----
  function svg(name, o) {
    o = o || {};
    const rows = typeof name === 'string' ? I[name] : name, pal = o.pal || (o.ink ? INK : PAL), by = {};
    const W = rows[0].length, H = rows.length;
    rows.forEach((r, y) => {
      for (let x = 0; x < W;) {
        const ch = r[x]; let n = 1;
        while (x + n < W && r[x + n] === ch) n++;
        if (ch !== '.') { const c = o.mono || pal[ch]; by[c] = (by[c] || '') + 'M' + x + ' ' + y + 'h' + n + 'v1h-' + n + 'z'; }
        x += n;
      }
    });
    const k = o.scale || 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W * k + '" height="' + H * k + '" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges">'
      + Object.keys(by).map((c) => '<path fill="' + c + '" d="' + by[c] + '"/>').join('') + '</svg>';
  }
  // only the characters that break a data URI inside url("...") are escaped: half the size of encodeURIComponent
  const uri = (name, o) => 'url("data:image/svg+xml,' + svg(name, o).replace(/"/g, "'").replace(/[<>#%]/g, (c) => encodeURIComponent(c)) + '")';

  // ---- CSS: one custom property per icon; [data-ico] only picks it ----
  function css() {
    let v = '', pick = '';
    for (const n in I) {
      v += '--i-' + n + ':' + uri(n) + ';--k-' + n + ':' + uri(n, { ink: true }) + ';';
      pick += '[data-ico="' + n + '"]{--ico:var(--i-' + n + ');--ico-ink:var(--k-' + n + ')}';
    }
    return ':root{' + v + '}' + pick;
  }
  const EMOJI = { '🍺': 'beer', '🍻': 'beer', '🦝': 'raccoon', '🪙': 'coin', '💬': 'chat', '🪑': 'stool', '🔔': 'bell', '🔕': 'bell-off', '🔒': 'lock', '👀': 'eye', '🌙': 'moon', '⚠️': 'warn', '✅': 'check', '☕': 'coffee', '⛶': 'expand', '💎': 'gem', '🫡': 'raccoon' };
  const EMOJI_RE = new RegExp('(' + Object.keys(EMOJI).join('|') + ')', 'u');

  const PX = {
    I, PAL, INK, svg, uri, css, EMOJI,
    el(name, label) { const i = document.createElement('i'); i.className = 'ico'; i.dataset.ico = name; if (label) { i.setAttribute('role', 'img'); i.setAttribute('aria-label', label); } else i.setAttribute('aria-hidden', 'true'); return i; },
    rich(node, text) {
      node.replaceChildren(...String(text).split(EMOJI_RE).filter(Boolean).map((s) => (EMOJI[s] ? PX.el(EMOJI[s], EMOJI[s]) : document.createTextNode(s))));
      return node;
    },
    ask(text, o) {
      o = o || {};
      return new Promise((done) => {
        const d = document.createElement('dialog'); d.className = 'ask';
        const p = document.createElement('p'); p.textContent = text;
        const row = document.createElement('div'); row.className = 'row';
        const mk = (label, cls, val) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', () => d.close(val)); return b; };
        const no = mk(o.no || 'No', 'btn ghost', ''), yes = mk(o.yes || 'Yes', 'btn' + (o.danger ? ' danger' : ''), '1');
        row.append(no, yes); d.append(p, row); document.body.append(d);
        d.addEventListener('close', () => { d.remove(); done(d.returnValue === '1'); });
        d.addEventListener('click', (e) => { if (e.target === d) d.close(''); });
        if (d.showModal) { d.showModal(); no.focus(); } else { d.remove(); done(root.confirm(text)); }
      });
    }
  };
  if (typeof document !== 'undefined') { const s = document.createElement('style'); s.textContent = css(); document.head.append(s); }
  root.PX = PX;
  if (typeof module !== 'undefined' && module.exports) module.exports = PX;
})(typeof window !== 'undefined' ? window : globalThis);
