/* Still Here: games at the bar. Chess (the low table), PONG (arcade 1) and pool (8-ball).
   Click the thing in the bar (bar.js -> opts.onGame) or open a link ?game=chess&room=abc123.
   Online: a Supabase Realtime broadcast channel 'game-<type>-<room>' with presence. The one who made the room is the host
   (white / left paddle / breaks), the first one to come by the link is the guest, everybody after that only watches.
   No money anywhere: no bets, no prizes, bar coins are not involved. Without Supabase (?demo) the games work on one device. */
(function () {
  'use strict';

  // ---------- texts ----------
  const TX = {
    en: {
      chess: 'Chess', pong: 'PONG', pool: 'Pool',
      chess_h: 'Click to play chess', pong_h: 'Click to play PONG', pool_h: 'Click to play 8-ball pool',
      m_friend: 'Invite a friend', m_local: 'Play on one device', m_ai: 'Play the raccoon',
      m_pick: 'How do you want to play?', fun: 'Just for fun: no bets, no prizes, no bar coins.',
      off_demo: 'Online play is off in the demo. Open the site without “?demo” to invite a friend.', off_net: 'Online play needs the connection to the bar. Try again later.',
      inv_t: 'Send this link to a friend. The game starts when they open it.', copy: 'Copy', copied: 'Copied!', share: 'Share',
      share_text: 'Play {game} with me at the Still Here bar', room: 'Table {r}',
      connecting: 'Connecting…', wait_friend: 'Waiting for your friend…', friend_left: 'Your friend left. Waiting for them to come back…',
      lost: 'Connection lost. Reconnecting…', busy: 'Two people are already playing at this table. You are watching.', watching: 'Watching',
      wait_host: 'Waiting for the friend who invited you…',
      again: 'Play again', menu: 'Back', leave: 'Leave the table',
      you_w: 'You play white', you_b: 'You play black',
      your_move: 'Your move', their_move: 'Your friend is thinking…', w_move: 'White to move', b_move: 'Black to move', check: 'Check!',
      mate_w: 'Checkmate. White wins.', mate_b: 'Checkmate. Black wins.', mate_you: 'Checkmate. You win!', mate_them: 'Checkmate. Your friend wins.',
      stale: 'Stalemate. A draw.', insuf: 'A draw: nobody can checkmate.', fifty: 'A draw: 50 moves without a capture.',
      promo: 'Turn the pawn into:', q: 'Queen', r: 'Rook', b: 'Bishop', n: 'Knight',
      pong_keys: 'W / S or the arrows, or drag on the screen. First to 7.',
      you: 'You', friend: 'Friend', raccoon: 'Raccoon', p1: 'Player 1', p2: 'Player 2', white: 'White', black: 'Black',
      pong_win: '{who} wins {a}:{b}', pong_wins_you: 'You win {a}:{b}!', get_ready: 'Get ready…',
      pool_hint: 'Pull back from the white ball and let go. Further = harder.',
      pool_turn: '{who}: your shot', pool_turn_you: 'Your shot', pool_turn_them: 'Your friend is shooting…',
      solids: 'solids', stripes: 'stripes', open_t: 'table open', bih: 'Ball in hand: drag the white ball where you like, then shoot.',
      foul: 'Foul.', scratch: 'Foul: the white ball went in.', nohit: 'Foul: no ball was hit.', wrong: 'Foul: wrong ball hit first.',
      pool_win: '{who} wins!', pool_lose8: '{who} sank the 8 too early.', you_win: 'You win!', friend_wins: 'Your friend wins.',
      rolling: 'Rolling…'
    },
    ru: {
      chess: 'Шахматы', pong: 'PONG', pool: 'Бильярд',
      chess_h: 'Нажми, чтобы сыграть в шахматы', pong_h: 'Нажми, чтобы сыграть в PONG', pool_h: 'Нажми, чтобы сыграть в пул «восьмёрка»',
      m_friend: 'Позвать друга', m_local: 'Играть на одном устройстве', m_ai: 'Сыграть с енотом',
      m_pick: 'Как будем играть?', fun: 'Просто для души: без ставок, без призов, без монет бара.',
      off_demo: 'В демо игра по сети выключена. Открой сайт без «?demo», чтобы позвать друга.', off_net: 'Для игры по сети нужна связь с баром. Попробуй позже.',
      inv_t: 'Отправь эту ссылку другу. Игра начнётся, когда он её откроет.', copy: 'Копировать', copied: 'Скопировано!', share: 'Поделиться',
      share_text: 'Сыграем в {game} в баре Still Here', room: 'Стол {r}',
      connecting: 'Подключаемся…', wait_friend: 'Ждём твоего друга…', friend_left: 'Друг вышел. Ждём, когда вернётся…',
      lost: 'Связь пропала. Переподключаемся…', busy: 'За этим столом уже играют двое. Ты смотришь.', watching: 'Смотришь',
      wait_host: 'Ждём друга, который тебя позвал…',
      again: 'Ещё партию', menu: 'Назад', leave: 'Выйти из-за стола',
      you_w: 'Ты играешь белыми', you_b: 'Ты играешь чёрными',
      your_move: 'Твой ход', their_move: 'Друг думает…', w_move: 'Ход белых', b_move: 'Ход чёрных', check: 'Шах!',
      mate_w: 'Мат. Победили белые.', mate_b: 'Мат. Победили чёрные.', mate_you: 'Мат. Ты победил!', mate_them: 'Мат. Победил друг.',
      stale: 'Пат. Ничья.', insuf: 'Ничья: поставить мат уже нечем.', fifty: 'Ничья: 50 ходов без взятий.',
      promo: 'Пешка становится:', q: 'Ферзь', r: 'Ладья', b: 'Слон', n: 'Конь',
      pong_keys: 'W / S или стрелки, или веди пальцем по экрану. Игра до 7.',
      you: 'Ты', friend: 'Друг', raccoon: 'Енот', p1: 'Игрок 1', p2: 'Игрок 2', white: 'Белые', black: 'Чёрные',
      pong_win: '{who}: победа {a}:{b}', pong_wins_you: 'Ты победил {a}:{b}!', get_ready: 'Приготовься…',
      pool_hint: 'Оттяни назад от белого шара и отпусти. Чем дальше, тем сильнее.',
      pool_turn: '{who}: твой удар', pool_turn_you: 'Твой удар', pool_turn_them: 'Бьёт друг…',
      solids: 'сплошные', stripes: 'полосатые', open_t: 'стол открыт', bih: 'Шар с руки: перетащи белый шар куда хочешь и бей.',
      foul: 'Фол.', scratch: 'Фол: белый шар в лузе.', nohit: 'Фол: ни один шар не задет.', wrong: 'Фол: первым задет чужой шар.',
      pool_win: '{who}: победа!', pool_lose8: '{who}: восьмёрка забита раньше времени.', you_win: 'Ты победил!', friend_wins: 'Победил друг.',
      rolling: 'Шары катятся…'
    }
  };
  const L = () => (typeof lang !== 'undefined' && lang === 'ru' ? 'ru' : 'en');
  const tx = (k, v) => { let s = TX[L()][k] != null ? TX[L()][k] : TX.en[k] != null ? TX.en[k] : k; if (v) for (const a in v) s = s.split('{' + a + '}').join(v[a]); return s; };
  const $g = (id) => document.getElementById(id);
  const TYPES = ['chess', 'pong', 'pool'];
  const NET = () => (typeof sb !== 'undefined' && sb ? sb : null);
  const RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const rid = (n) => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint8Array(n); crypto.getRandomValues(b); let s = ''; for (const x of b) s += a[x % a.length]; return s; };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  (function sweep() { try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('sh_game_')) { const v = store.get(k); if (!v || Date.now() - (v.at || 0) > 864e5 * 2) localStorage.removeItem(k); } } } catch (e) { /* ignore */ } })();

  // ---------- tiny pixel helpers ----------
  const DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111' };
  function digits(g, str, x, y, s, c) { g.fillStyle = c; for (const ch of String(str)) { const d = DIG[ch]; if (d) for (let i = 0; i < 15; i++) if (d[i] === '1') g.fillRect(x + (i % 3) * s, y + Math.floor(i / 3) * s, s, s); x += 4 * s; } }
  function sprite(g, rows, x, y, pal) { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const c = pal[rows[j][i]]; if (c) { g.fillStyle = c; g.fillRect(x + i, y + j, 1, 1); } } }
  function pline(g, x0, y0, x1, y1, c, every) { // pixel line (Bresenham), every = dot spacing
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
    g.fillStyle = c;
    for (let k = 0; k < 600; k++) { if (!every || n % every === 0) g.fillRect(x0, y0, 1, 1); n++; if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  }

  // =====================================================================
  // CHESS: rules
  // =====================================================================
  const N8 = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], K8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const side = (p) => (p === '.' ? null : p < 'a' ? 'w' : 'b');
  const at = (b, r, c) => (r < 0 || r > 7 || c < 0 || c > 7 ? null : b[r * 8 + c]);
  const chessInit = () => ({ b: ('rnbqkbnr' + 'pppppppp' + '.'.repeat(32) + 'PPPPPPPP' + 'RNBQKBNR').split(''), turn: 'w', cs: 'KQkq', ep: -1, half: 0, moves: [], last: null });
  function attacked(b, sq, by) {
    const r = sq >> 3, c = sq & 7, P = (x) => (by === 'w' ? x.toUpperCase() : x), up = by === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) if (at(b, r + up, c + dc) === P('p')) return true;
    for (const [dr, dc] of N8) if (at(b, r + dr, c + dc) === P('n')) return true;
    for (const [dr, dc] of K8) if (at(b, r + dr, c + dc) === P('k')) return true;
    for (const [dirs, a] of [[DIAG, 'b'], [ORTH, 'r']]) for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      for (;;) { const p = at(b, rr, cc); if (p === null) break; if (p !== '.') { if (p === P(a) || p === P('q')) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  }
  function pseudo(s) {
    const out = [], b = s.b, me = s.turn, opp = me === 'w' ? 'b' : 'w';
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (p === '.' || side(p) !== me) continue;
      const r = i >> 3, c = i & 7, k = p.toLowerCase(), add = (t, x) => out.push(Object.assign({ f: i, t }, x || {}));
      if (k === 'p') {
        const d = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7;
        const push = (t, x) => { if ((t >> 3) === last) for (const q of 'qrbn') add(t, Object.assign({ p: q }, x)); else add(t, x); };
        if (at(b, r + d, c) === '.') { push((r + d) * 8 + c); if (r === start && at(b, r + 2 * d, c) === '.') add((r + 2 * d) * 8 + c, { dbl: 1 }); }
        for (const dc of [-1, 1]) { const q = at(b, r + d, c + dc); if (q === null) continue; const t = (r + d) * 8 + c + dc; if (q !== '.' && side(q) === opp) push(t); else if (q === '.' && t === s.ep) add(t, { ep: 1 }); }
      } else if (k === 'n' || k === 'k') {
        for (const [dr, dc] of (k === 'n' ? N8 : K8)) { const q = at(b, r + dr, c + dc); if (q !== null && (q === '.' || side(q) === opp)) add((r + dr) * 8 + c + dc); }
        if (k === 'k') {
          const home = me === 'w' ? 60 : 4, R = me === 'w' ? 'R' : 'r', K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q';
          if (i === home && !attacked(b, home, opp)) {
            if (s.cs.includes(K) && b[home + 1] === '.' && b[home + 2] === '.' && b[home + 3] === R && !attacked(b, home + 1, opp) && !attacked(b, home + 2, opp)) add(home + 2, { c: 'k' });
            if (s.cs.includes(Q) && b[home - 1] === '.' && b[home - 2] === '.' && b[home - 3] === '.' && b[home - 4] === R && !attacked(b, home - 1, opp) && !attacked(b, home - 2, opp)) add(home - 2, { c: 'q' });
          }
        }
      } else {
        for (const [dr, dc] of (k === 'b' ? DIAG : k === 'r' ? ORTH : DIAG.concat(ORTH))) {
          let rr = r + dr, cc = c + dc;
          for (;;) { const q = at(b, rr, cc); if (q === null) break; if (q === '.') add(rr * 8 + cc); else { if (side(q) === opp) add(rr * 8 + cc); break; } rr += dr; cc += dc; }
        }
      }
    }
    return out;
  }
  function chessApply(s, m) {
    const b = s.b.slice(), me = s.turn, p = b[m.f], cap = b[m.t] !== '.' || m.ep;
    b[m.t] = m.p ? (me === 'w' ? m.p.toUpperCase() : m.p) : p; b[m.f] = '.';
    if (m.ep) b[m.t + (me === 'w' ? 8 : -8)] = '.';
    if (m.c) { const home = me === 'w' ? 60 : 4; if (m.c === 'k') { b[home + 1] = b[home + 3]; b[home + 3] = '.'; } else { b[home - 1] = b[home - 4]; b[home - 4] = '.'; } }
    let cs = s.cs;
    const drop = (x) => { cs = cs.replace(x, ''); };
    if (p === 'K') { drop('K'); drop('Q'); } if (p === 'k') { drop('k'); drop('q'); }
    for (const sq of [m.f, m.t]) { if (sq === 63) drop('K'); if (sq === 56) drop('Q'); if (sq === 7) drop('k'); if (sq === 0) drop('q'); }
    return { b, turn: me === 'w' ? 'b' : 'w', cs, ep: m.dbl ? (m.f + m.t) / 2 : -1, half: p.toLowerCase() === 'p' || cap ? 0 : s.half + 1, moves: s.moves.concat(mkey(m)), last: [m.f, m.t] };
  }
  const mkey = (m) => m.f + '-' + m.t + (m.p || '');
  const kingAt = (b, w) => b.indexOf(w === 'w' ? 'K' : 'k');
  function legal(s) {
    const opp = s.turn === 'w' ? 'b' : 'w';
    return pseudo(s).filter((m) => { const n = chessApply(s, m); return !attacked(n.b, kingAt(n.b, s.turn), opp); });
  }
  function chessEnd(s, moves) {
    const inCheck = attacked(s.b, kingAt(s.b, s.turn), s.turn === 'w' ? 'b' : 'w');
    if (!moves.length) return inCheck ? 'mate' : 'stale';
    const rest = s.b.filter((p) => p !== '.' && p.toLowerCase() !== 'k');
    if (!rest.length || (rest.length === 1 && 'bn'.includes(rest[0].toLowerCase()))) return 'insuf';
    if (s.half >= 100) return 'fifty';
    return inCheck ? 'check' : '';
  }
  function chessReplay(keys) {
    let s = chessInit();
    for (const k of keys) { const m = legal(s).find((x) => mkey(x) === k); if (!m) break; s = chessApply(s, m); }
    return s;
  }

  // pixel pieces, 12 x 12: '#' outline, 'o' body, 'h' light edge, 's' shade
  const PIECES = {
    p: ['............', '............', '.....##.....', '....#hh#....', '....#oo#....', '.....##.....', '....#ho#....', '....#oo#....', '...#hoos#...', '..#hoooos#..', '..########..', '............'],
    r: ['............', '.##.####.##.', '.#h##hh##o#.', '.#hooooooo#.', '..########..', '...#hoos#...', '...#hoos#...', '...#hoos#...', '..#hoooos#..', '.#hoooooos#.', '.##########.', '............'],
    n: ['............', '.....#.#....', '....#h#h#...', '...#hoooo#..', '..#ho#oooo#.', '.#hooooooos#', '.#oo##hooos#', '..##.#hoos#.', '....#hoos#..', '...#hoooos#.', '..##########', '............'],
    b: ['.....##.....', '....#hh#....', '...#ho#o#...', '...#h#oos#..', '...#hooos#..', '....#hos#...', '....#hos#...', '.....##.....', '...#hoos#...', '..#hoooos#..', '..########..', '............'],
    q: ['.#...##...#.', '#h#.#hh#.#h#', '.#h##oo##o#.', '.#hooooooo#.', '..#hoooos#..', '...#hoos#...', '...#hoos#...', '...#hoos#...', '..#hoooos#..', '.#hoooooos#.', '.##########.', '............'],
    k: ['.....##.....', '....#hh#....', '...##oo##...', '....#oo#....', '..###oo###..', '.#hoo##ooo#.', '.#hooooooo#.', '..#hoooos#..', '...#hoos#...', '..#hoooos#..', '.#hoooooos#.', '.##########.']
  };
  const PAL_W = { '#': '#22103a', o: '#f3e3c3', h: '#ffffff', s: '#c4a27a' }, PAL_B = { '#': '#07050d', o: '#3b2b62', h: '#7a68b8', s: '#231840' };

  function Chess(ctx) {
    const G = { aw: 124, ah: 124, type: 'chess' };
    let s = chessInit(), moves = legal(s), end = '', sel = -1, promo = null;
    const C = 14, O = 6;
    const myColor = () => (ctx.mode === 'online' ? (ctx.role === 'h' ? 'w' : ctx.role === 'g' ? 'b' : 'x') : null);
    const flip = () => myColor() === 'b';
    function set(ns) { s = ns; moves = legal(s); end = chessEnd(s, moves); sel = -1; promo = null; showPromo(false); if (ctx.mode === 'online' && ctx.role === 'h') ctx.save({ moves: s.moves }); }
    const over = () => end === 'mate' || end === 'stale' || end === 'insuf' || end === 'fifty';
    const canMove = () => !over() && ctx.mode !== 'menu' && (ctx.mode !== 'online' || (s.turn === myColor() && ctx.ready()));
    function play(m) { set(chessApply(s, m)); if (ctx.mode === 'online') ctx.send({ k: 'mv', n: s.moves.length - 1, m: s.moves[s.moves.length - 1] }); }
    function showPromo(list) {
      const box = $g('gamePromo');
      if (!list) { box.hidden = true; box.replaceChildren(); return; }
      const lab = document.createElement('p'); lab.textContent = tx('promo');
      box.replaceChildren(lab, ...list.map((m) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = tx(m.p); b.addEventListener('click', () => play(m)); return b; }));
      box.hidden = false;
      setTimeout(() => { const f = box.querySelector('button'); if (f) f.focus({ preventScroll: true }); }, 20);
    }
    G.down = (x, y) => {
      if (!canMove()) return;
      let c = Math.floor((x - O) / C), r = Math.floor((y - O) / C); if (c < 0 || c > 7 || r < 0 || r > 7) { sel = -1; return; }
      if (flip()) { c = 7 - c; r = 7 - r; }
      const sq = r * 8 + c;
      if (sel >= 0) {
        const opts = moves.filter((m) => m.f === sel && m.t === sq);
        if (opts.length > 1) { promo = opts; showPromo(opts); return; }
        if (opts.length === 1) { play(opts[0]); return; }
      }
      sel = side(s.b[sq]) === s.turn && moves.some((m) => m.f === sq) ? (sel === sq ? -1 : sq) : -1;
      showPromo(false);
    };
    G.update = () => {};
    G.draw = (g) => {
      g.fillStyle = '#2c1820'; g.fillRect(0, 0, 124, 124); g.fillStyle = '#4a2820'; g.fillRect(1, 1, 122, 122); g.fillStyle = '#7a4526'; g.fillRect(3, 3, 118, 118); g.fillStyle = '#b8703a'; g.fillRect(3, 3, 118, 1); g.fillRect(3, 3, 1, 118);
      g.fillStyle = '#2c1820'; g.fillRect(O - 1, O - 1, 114, 114);
      const kc = end === 'check' || end === 'mate' ? kingAt(s.b, s.turn) : -1, mine = sel >= 0 ? moves.filter((m) => m.f === sel) : [];
      for (let sq = 0; sq < 64; sq++) {
        const r = sq >> 3, c = sq & 7, vr = flip() ? 7 - r : r, vc = flip() ? 7 - c : c, x = O + vc * C, y = O + vr * C, light = (r + c) % 2 === 0;
        g.fillStyle = light ? '#e8c592' : '#9a5a36'; g.fillRect(x, y, C, C);
        if (light) { g.fillStyle = '#f3d8ab'; g.fillRect(x, y, C, 1); } else { g.fillStyle = '#86492b'; g.fillRect(x, y + C - 1, C, 1); }
        if (s.last && (sq === s.last[0] || sq === s.last[1])) { g.fillStyle = 'rgba(255,210,63,0.38)'; g.fillRect(x, y, C, C); }
        if (sq === sel) { g.fillStyle = 'rgba(255,210,63,0.75)'; g.fillRect(x, y, C, C); }
        if (sq === kc) { g.fillStyle = 'rgba(255,93,115,0.8)'; g.fillRect(x, y, C, C); }
        const p = s.b[sq];
        if (p !== '.') sprite(g, PIECES[p.toLowerCase()], x + 1, y + 1, side(p) === 'w' ? PAL_W : PAL_B);
        if (mine.some((m) => m.t === sq)) {
          if (p !== '.' || mine.some((m) => m.t === sq && m.ep)) { g.fillStyle = '#5be1ff'; for (const [a, b2] of [[0, 0], [C - 3, 0], [0, C - 3], [C - 3, C - 3]]) { g.fillRect(x + a, y + b2, 3, 1); g.fillRect(x + a + (a ? 2 : 0), y + b2, 1, 3); g.fillRect(x + a, y + b2 + 2, 3, 1); } }
          else { g.fillStyle = '#07050d'; g.fillRect(x + 5, y + 5, 4, 4); g.fillStyle = '#5be1ff'; g.fillRect(x + 6, y + 6, 2, 2); }
        }
      }
    };
    G.status = () => {
      const you = myColor(), turnTx = s.turn === 'w' ? tx('w_move') : tx('b_move');
      if (end === 'mate') { const win = s.turn === 'w' ? 'b' : 'w'; return you === 'w' || you === 'b' ? tx(win === you ? 'mate_you' : 'mate_them') : tx(win === 'w' ? 'mate_w' : 'mate_b'); }
      if (end === 'stale' || end === 'insuf' || end === 'fifty') return tx(end);
      let t = you === 'w' || you === 'b' ? (s.turn === you ? tx('your_move') : tx('their_move')) : turnTx;
      if (you === 'w' || you === 'b') t = tx(you === 'w' ? 'you_w' : 'you_b') + ' · ' + t;
      return end === 'check' ? t + ' ' + tx('check') : t;
    };
    G.over = over;
    G.reset = () => set(chessInit());
    G.snap = () => ({ k: 'snap', moves: s.moves });
    G.load = (d) => { if (d && Array.isArray(d.moves)) set(chessReplay(d.moves)); };
    G.msg = (m) => {
      if (m.k === 'mv') {
        if (m.n === s.moves.length) { const x = moves.find((q) => mkey(q) === m.m); if (x) { set(chessApply(s, x)); if (ctx.role === 'h') ctx.send(G.snap()); return; } }
        if (m.n < s.moves.length && s.moves[m.n] === m.m) return;                       // already have it
        if (ctx.role === 'h') ctx.send(G.snap()); else ctx.send({ k: 'hi' });          // out of step: the host's list wins
      }
      if (m.k === 'snap' && ctx.role !== 'h') { const cur = s.moves.join(','); if (cur !== m.moves.join(',')) set(chessReplay(m.moves)); }
    };
    G.close = () => showPromo(false);
    return G;
  }

  // =====================================================================
  // PONG
  // =====================================================================
  const RACC = ['..##....##..', '.#aa#..#aa#.', '.#aw####wa#.', '#wwwwwwwwww#', '#kkkwwwwkkk#', '#kekkwwkkek#', '#kkkwwwwkkk#', '.#wwwkkwww#.', '..#wwwwww#..', '...######...'];
  const RPAL = { '#': '#0b0717', a: '#55515f', w: '#d3d0dc', k: '#22202c', e: '#ffffff' };
  function Pong(ctx) {
    const W = 160, H = 112, PH = 20, PW = 3, XA = 8, XB = W - 8 - PW, BS = 3, MAXV = 175;
    const G = { aw: W, ah: H, type: 'pong' };
    let st, keys = { up: false, down: false }, ptr = null, netA = H / 2, netB = H / 2, sendT = 0, lastB = -1, aiErr = 0, flash = 0;
    const fresh = () => ({ a: H / 2, b: H / 2, x: W / 2 - 1, y: H / 2 - 1, vx: 0, vy: 0, s: [0, 0], wait: 1.2, over: -1, dir: Math.random() < 0.5 ? -1 : 1 });
    st = fresh();
    const mine = () => (ctx.mode === 'ai' ? 'a' : ctx.mode === 'online' ? (ctx.role === 'h' ? 'a' : ctx.role === 'g' ? 'b' : null) : null);
    const sim = () => ctx.mode !== 'online' || ctx.role === 'h';
    const ais = () => (ctx.mode === 'menu' ? ['a', 'b'] : ctx.mode === 'ai' ? ['b'] : []);
    function serve() { st.x = W / 2 - 1; st.y = H / 2 - 1; const sp = 72; st.vx = st.dir * sp; st.vy = (Math.random() - 0.5) * 70; }
    function point(w) {
      st.s[w]++; st.dir = w === 0 ? 1 : -1; st.wait = 1; st.vx = st.vy = 0; st.x = W / 2 - 1; st.y = H / 2 - 1; flash = RM.matches ? 0 : 0.25;
      if (ctx.mode !== 'menu' && st.s[w] >= 7) st.over = w;
      if (ctx.mode === 'menu' && st.s[w] >= 9) st.s = [0, 0];
    }
    const clampP = (v) => Math.max(PH / 2 + 2, Math.min(H - PH / 2 - 2, v));
    G.update = (dt) => {
      const me = mine();
      if (me) {
        const v = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        if (v) { st[me] = clampP(st[me] + v * 140 * dt); ptr = null; }
        else if (ptr != null) { const d = ptr - st[me]; st[me] = clampP(st[me] + Math.sign(d) * Math.min(Math.abs(d), 320 * dt)); }
      }
      if (flash > 0) flash -= dt;
      if (sim()) {
        const ready = ctx.mode !== 'online' || ctx.ready();
        for (const k of ais()) {
          const toward = (k === 'a' && st.vx < 0) || (k === 'b' && st.vx > 0);
          if (Math.random() < dt * 1.5) aiErr = (Math.random() - 0.5) * 14;
          const target = toward ? st.y + 1 + aiErr : H / 2, d = target - st[k], sp = ctx.mode === 'menu' ? 90 : 64 + Math.min(40, (st.s[0] + st.s[1]) * 4);
          st[k] = clampP(st[k] + Math.sign(d) * Math.min(Math.abs(d), sp * dt));
        }
        if (ctx.mode === 'online') { const d = netB - st.b; st.b = clampP(st.b + Math.sign(d) * Math.min(Math.abs(d), 400 * dt)); }
        if (ready && st.over < 0 && !(ctx.mode === 'menu' && RM.matches)) {
          if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) serve(); }
          else {
            const steps = Math.ceil(Math.hypot(st.vx, st.vy) * dt / 2) || 1, h = dt / steps;
            for (let i = 0; i < steps; i++) {
              st.x += st.vx * h; st.y += st.vy * h;
              if (st.y < 2) { st.y = 2; st.vy = Math.abs(st.vy); } if (st.y > H - 2 - BS) { st.y = H - 2 - BS; st.vy = -Math.abs(st.vy); }
              for (const [k, px, dirOk] of [['a', XA, st.vx < 0], ['b', XB, st.vx > 0]]) {
                if (!dirOk) continue;
                if (st.x + BS >= px && st.x <= px + PW && st.y + BS >= st[k] - PH / 2 && st.y <= st[k] + PH / 2) {
                  const off = (st.y + BS / 2 - st[k]) / (PH / 2), sp = Math.min(MAXV, Math.abs(st.vx) * 1.06 + 2);
                  st.vx = k === 'a' ? sp : -sp; st.vy = off * 85; st.x = k === 'a' ? px + PW : px - BS;
                }
              }
              if (st.x < -6) { point(1); break; } if (st.x > W + 3) { point(0); break; }
            }
          }
        }
        if (ctx.mode === 'online' && (sendT -= dt) <= 0) { sendT = 0.05; ctx.send({ k: 'ps', x: +st.x.toFixed(2), y: +st.y.toFixed(2), vx: +st.vx.toFixed(2), vy: +st.vy.toFixed(2), a: +st.a.toFixed(1), b: +st.b.toFixed(1), s: st.s, w: st.wait > 0 ? 1 : 0, o: st.over }); }
      } else {
        // guest / watcher: the host's ball, carried forward between the packets
        if (st.wait <= 0 && st.over < 0) { st.x += st.vx * dt; st.y += st.vy * dt; if (st.y < 2) { st.y = 2; st.vy = Math.abs(st.vy); } if (st.y > H - 2 - BS) { st.y = H - 2 - BS; st.vy = -Math.abs(st.vy); } }
        const d = netA - st.a; st.a = clampP(st.a + Math.sign(d) * Math.min(Math.abs(d), 400 * dt));
        if (ctx.role === 's') { const e = netB - st.b; st.b = clampP(st.b + Math.sign(e) * Math.min(Math.abs(e), 400 * dt)); }
        if (ctx.role === 'g' && (sendT -= dt) <= 0) { sendT = 0.05; const y = Math.round(st.b * 10) / 10; if (y !== lastB) { lastB = y; ctx.send({ k: 'pg', y }); } }
      }
    };
    G.draw = (g) => {
      g.fillStyle = '#0d1a2e'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#13243d'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
      g.fillStyle = '#3d6f9a'; for (let y = 2; y < H - 2; y += 6) g.fillRect(W / 2 - 1, y, 1, 3);
      g.fillStyle = '#2a4a6e'; g.fillRect(0, 0, W, 1); g.fillRect(0, H - 1, W, 1);
      digits(g, st.s[0], W / 2 - 12 - (st.s[0] > 9 ? 8 : 0), 6, 2, '#5be1ff'); digits(g, st.s[1], W / 2 + 7, 6, 2, '#ff6fb5');
      if (ctx.mode === 'ai' || ctx.mode === 'menu') sprite(g, RACC, W / 2 + 18, 5, RPAL);
      g.fillStyle = '#5be1ff'; g.fillRect(XA, Math.round(st.a - PH / 2), PW, PH); g.fillStyle = '#c4f5ff'; g.fillRect(XA, Math.round(st.a - PH / 2), 1, PH);
      g.fillStyle = '#ff6fb5'; g.fillRect(XB, Math.round(st.b - PH / 2), PW, PH); g.fillStyle = '#ffb3da'; g.fillRect(XB + PW - 1, Math.round(st.b - PH / 2), 1, PH);
      if (st.wait <= 0 && st.over < 0) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(st.x), Math.round(st.y), BS, BS); }
      else if (st.over < 0 && Math.floor(performance.now() / 300) % 2) { g.fillStyle = '#ffd23f'; g.fillRect(W / 2 - 1, H / 2 - 1, BS, BS); }
      if (flash > 0) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, 0, W, H); }
    };
    const name = (i) => {
      if (ctx.mode === 'ai') return i === 0 ? tx('you') : tx('raccoon');
      if (ctx.mode === 'online' && (ctx.role === 'h' || ctx.role === 'g')) return (i === 0) === (ctx.role === 'h') ? tx('you') : tx('friend');
      return i === 0 ? tx('p1') : tx('p2');
    };
    G.status = () => {
      if (st.over >= 0) { const w = st.over, a = st.s[w], b = st.s[1 - w]; return name(w) === tx('you') ? tx('pong_wins_you', { a, b }) : tx('pong_win', { who: name(w), a, b }); }
      return name(0) + ' ' + st.s[0] + ' : ' + st.s[1] + ' ' + name(1) + (st.wait > 0 && ctx.mode !== 'menu' ? ' · ' + tx('get_ready') : '');
    };
    G.hint = () => tx('pong_keys');
    G.over = () => st.over >= 0;
    G.reset = () => { st = fresh(); };
    G.key = (k, down) => { if (k === 'up') keys.up = down; if (k === 'down') keys.down = down; };
    G.down = G.move = (x, y) => { ptr = y; };
    G.up = () => { ptr = null; };
    G.snap = () => ({ k: 'ps', x: st.x, y: st.y, vx: st.vx, vy: st.vy, a: st.a, b: st.b, s: st.s, w: st.wait > 0 ? 1 : 0, o: st.over });
    G.load = () => {};
    G.msg = (m) => {
      if (m.k === 'pg' && ctx.role === 'h' && typeof m.y === 'number') netB = clampP(m.y);
      if (m.k === 'ps' && ctx.role !== 'h') {
        st.x = m.x; st.y = m.y; st.vx = m.vx; st.vy = m.vy; netA = m.a; netB = m.b; st.s = m.s; st.wait = m.w ? 1 : 0; st.over = m.o;
      }
      if (m.k === 'new' && ctx.role === 'h') { st = fresh(); }
    };
    G.close = () => { keys.up = keys.down = false; ptr = null; };
    return G;
  }

  // =====================================================================
  // POOL (8-ball, simplified). Fixed 1/240 s steps, only + - * / and sqrt: the same shot gives the same table on every device.
  // =====================================================================
  const PW_ = 256, PH_ = 144, X0 = 20, Y0 = 20, X1 = 236, Y1 = 124, BR = 3.5, CX = (X0 + X1) / 2, CY = (Y0 + Y1) / 2;
  const POCKETS = [[X0, Y0, 7.5], [CX, Y0 - 1.5, 6.5], [X1, Y0, 7.5], [X0, Y1, 7.5], [CX, Y1 + 1.5, 6.5], [X1, Y1, 7.5]];
  const HEAD = X0 + (X1 - X0) * 0.25, FOOT = X0 + (X1 - X0) * 0.72;
  const BCOL = ['#ffffff', '#ffd23f', '#2f7fd0', '#e0413b', '#8e44ad', '#f08a24', '#2fa05a', '#8a2e2e', '#14101c'];
  const RACK = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15];
  const STEP = 1 / 240, DECEL = 55, DAMP = 0.35, CUSH = 0.78, REST = 0.96;
  function poolInit() {
    const balls = [];
    for (let i = 0; i < 16; i++) balls.push({ x: 0, y: 0, vx: 0, vy: 0, on: true });
    balls[0].x = HEAD; balls[0].y = CY;
    let n = 0;
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) { const b = balls[RACK[n++]]; b.x = FOOT + row * (BR * 2 * 0.875); b.y = CY + (i - row / 2) * (BR * 2 + 0.15); }
    return { balls, turn: 0, g: [null, null], bih: false, over: -1, why: '', foul: '', n: 0, brk: true };
  }
  const grp = (id) => (id >= 1 && id <= 7 ? 's' : id >= 9 ? 't' : null);
  function free(st, x, y, skip) { for (let i = 0; i < 16; i++) { const b = st.balls[i]; if (i === skip || !b.on) continue; const dx = b.x - x, dy = b.y - y; if (dx * dx + dy * dy < (BR * 2 + 0.2) * (BR * 2 + 0.2)) return false; } return x >= X0 + BR && x <= X1 - BR && y >= Y0 + BR && y <= Y1 - BR; }
  function spot(st, id, x, y) { const b = st.balls[id]; for (let k = 0; k < 60; k++) { const xx = x - k * 1.5; if (free(st, xx, y, id)) { b.x = xx; b.y = y; break; } } b.vx = b.vy = 0; b.on = true; }
  function step(st, ev) { // one fixed step; ev collects what happened in the shot
    const B = st.balls;
    for (let i = 0; i < 16; i++) {
      const b = B[i]; if (!b.on || (b.vx === 0 && b.vy === 0)) continue;
      b.x += b.vx * STEP; b.y += b.vy * STEP;
      const sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), ns = sp - (DECEL + sp * DAMP) * STEP;
      if (ns <= 1.5) { b.vx = 0; b.vy = 0; } else { b.vx = b.vx * ns / sp; b.vy = b.vy * ns / sp; }
    }
    for (let i = 0; i < 16; i++) {
      const b = B[i]; if (!b.on) continue;
      for (const [px, py, pr] of POCKETS) { const dx = b.x - px, dy = b.y - py; if (dx * dx + dy * dy < pr * pr) { b.on = false; b.vx = b.vy = 0; ev.pot.push(i); break; } }
      if (!b.on) continue;
      if (b.x < X0 + BR) { b.x = X0 + BR; b.vx = -b.vx * CUSH; ev.rail = true; } else if (b.x > X1 - BR) { b.x = X1 - BR; b.vx = -b.vx * CUSH; ev.rail = true; }
      if (b.y < Y0 + BR) { b.y = Y0 + BR; b.vy = -b.vy * CUSH; ev.rail = true; } else if (b.y > Y1 - BR) { b.y = Y1 - BR; b.vy = -b.vy * CUSH; ev.rail = true; }
    }
    for (let i = 0; i < 16; i++) {
      const a = B[i]; if (!a.on) continue;
      for (let j = i + 1; j < 16; j++) {
        const b = B[j]; if (!b.on) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, m = BR * 2;
        if (d2 >= m * m || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, over = (m - d) / 2;
        a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
        const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rv > 0) { const k = rv * (1 + REST) / 2; a.vx -= k * nx; a.vy -= k * ny; b.vx += k * nx; b.vy += k * ny; }
        if (ev.first == null && (i === 0 || j === 0)) ev.first = i === 0 ? j : i;
      }
    }
    for (let i = 0; i < 16; i++) { const b = B[i]; if (b.on && (b.vx !== 0 || b.vy !== 0)) return true; }
    return false;
  }
  function judge(st, ev) { // the rules, once the balls stop
    const me = st.turn, own = st.g[me];
    const clearedBefore = own && !ev.ownLeft;
    const cueIn = ev.pot.includes(0), eightIn = ev.pot.includes(8), pots = ev.pot.filter((i) => i !== 0 && i !== 8);
    let foul = '';
    if (cueIn) foul = 'scratch';
    else if (ev.first == null) foul = 'nohit';
    else if (!st.brk) { if (own ? (clearedBefore ? ev.first !== 8 : grp(ev.first) !== own) : ev.first === 8) foul = 'wrong'; }
    st.foul = foul; st.why = '';
    if (eightIn) {
      if (st.brk) { spot(st, 8, FOOT, CY); }
      else { st.over = clearedBefore && !foul ? me : 1 - me; st.why = st.over === me ? 'win' : 'lose8'; }
    }
    if (!own && !foul && pots.length && !st.brk) { const gg = grp(pots[0]); st.g[me] = gg; st.g[1 - me] = gg === 's' ? 't' : 's'; }
    if (cueIn) spot(st, 0, HEAD, CY);
    const mineNow = st.g[me];
    const keep = !foul && (mineNow ? pots.some((i) => grp(i) === mineNow) : pots.length > 0);
    if (!keep) st.turn = 1 - me;
    st.bih = !!foul; st.brk = false; st.n++;
  }
  const poolHash = (st) => { let h = 0; for (const b of st.balls) { h = (h * 31 + Math.round(b.x * 100) + Math.round(b.y * 100) * 7 + (b.on ? 1 : 0)) | 0; } return h + ':' + st.turn + ':' + st.g.join('') + ':' + st.over + ':' + st.n; };
  const poolPack = (st) => ({ balls: st.balls.map((b) => [b.x, b.y, b.on ? 1 : 0]), turn: st.turn, g: st.g, bih: st.bih, over: st.over, why: st.why, foul: st.foul, n: st.n, brk: st.brk });
  function poolUnpack(d) { const st = poolInit(); d.balls.forEach((b, i) => { st.balls[i].x = b[0]; st.balls[i].y = b[1]; st.balls[i].on = !!b[2]; }); Object.assign(st, { turn: d.turn, g: d.g, bih: d.bih, over: d.over, why: d.why, foul: d.foul, n: d.n, brk: d.brk }); return st; }

  // pixel balls, 7 x 7
  const DISC = ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'];
  function Pool(ctx) {
    const G = { aw: PW_, ah: PH_, type: 'pool' };
    let st = poolInit(), rolling = null, acc = 0, aim = null, place = false, pending = null;
    const mySeat = () => (ctx.mode === 'online' ? (ctx.role === 'h' ? 0 : ctx.role === 'g' ? 1 : -1) : st.turn);
    const canShoot = () => !rolling && st.over < 0 && ctx.mode !== 'menu' && (ctx.mode !== 'online' || (mySeat() === st.turn && ctx.ready()));
    function startShot(sh) {
      if (sh.cx != null && st.bih && free(st, sh.cx, sh.cy, 0)) { st.balls[0].x = sh.cx; st.balls[0].y = sh.cy; }
      const cue = st.balls[0]; cue.vx = sh.dx * sh.v; cue.vy = sh.dy * sh.v;
      const own = st.g[st.turn];
      rolling = { pot: [], first: null, ownLeft: own ? st.balls.some((b, i) => b.on && grp(i) === own) : true }; acc = 0; st.bih = false; st.foul = '';
    }
    function finish() {
      judge(st, rolling); rolling = null;
      if (ctx.mode === 'online') {
        if (ctx.role === 'h') { ctx.save({ pool: poolPack(st) }); ctx.send({ k: 'snap', st: poolPack(st), h: poolHash(st) }); }
        if (pending) { const p = pending; pending = null; adopt(p); }
      }
    }
    function adopt(m) { if (poolHash(st) !== m.h) st = poolUnpack(m.st); }
    G.update = (dt) => {
      if (!rolling) return;
      acc += Math.min(dt, 0.1);
      let n = 0;
      while (acc >= STEP && n < 200) { acc -= STEP; n++; if (!step(st, rolling)) { finish(); return; } }
      if (RM.matches) { let guard = 0; while (rolling && guard++ < 20000) if (!step(st, rolling)) { finish(); return; } }
    };
    function ray(cue, dx, dy) { // where the white ball first touches something, for the aim line
      let best = 1e9, hit = -1;
      for (let i = 1; i < 16; i++) { const b = st.balls[i]; if (!b.on) continue; const fx = b.x - cue.x, fy = b.y - cue.y, t = fx * dx + fy * dy; if (t <= 0) continue; const d2 = fx * fx + fy * fy - t * t, m = BR * 2; if (d2 > m * m) continue; const tt = t - Math.sqrt(m * m - d2); if (tt < best) { best = tt; hit = i; } }
      for (const [lim, v, p] of [[X0 + BR, dx, cue.x], [X1 - BR, dx, cue.x], [Y0 + BR, dy, cue.y], [Y1 - BR, dy, cue.y]]) { if (v === 0) continue; const tt = (lim - p) / v; if (tt > 0.01 && tt < best) { best = tt; hit = -1; } }
      return { t: best, hit };
    }
    G.down = (x, y) => {
      if (!canShoot()) return;
      const c = st.balls[0];
      if (st.bih && Math.hypot(x - c.x, y - c.y) < 9) { place = true; return; }
      aim = { x, y };
    };
    G.move = (x, y) => {
      if (place) { const nx = Math.max(X0 + BR, Math.min(X1 - BR, x)), ny = Math.max(Y0 + BR, Math.min(Y1 - BR, y)); if (free(st, nx, ny, 0)) { st.balls[0].x = nx; st.balls[0].y = ny; } return; }
      if (aim) { aim.x = x; aim.y = y; }
    };
    const shotOf = (a) => { const c = st.balls[0], fx = c.x - a.x, fy = c.y - a.y, d = Math.sqrt(fx * fx + fy * fy); if (d < 0.001) return null; const pw = Math.max(0, Math.min(1, (d - 6) / 64)); return { dx: fx / d, dy: fy / d, pw }; };
    G.up = () => {
      if (place) { place = false; return; }
      if (!aim) return;
      const s = shotOf(aim); aim = null;
      if (!s || s.pw < 0.04) return;
      const sh = { dx: s.dx, dy: s.dy, v: 30 + s.pw * 330 };
      if (st.bih) { sh.cx = st.balls[0].x; sh.cy = st.balls[0].y; }
      if (ctx.mode === 'online') ctx.send(Object.assign({ k: 'shot', n: st.n }, sh));
      startShot(sh);
    };
    G.draw = (g) => {
      g.fillStyle = '#07050d'; g.fillRect(0, 0, PW_, PH_);
      g.fillStyle = '#2c1820'; g.fillRect(4, 4, PW_ - 8, PH_ - 8); g.fillStyle = '#7a4526'; g.fillRect(6, 6, PW_ - 12, PH_ - 12); g.fillStyle = '#b8703a'; g.fillRect(6, 6, PW_ - 12, 2); g.fillStyle = '#4a2820'; g.fillRect(6, PH_ - 8, PW_ - 12, 2);
      g.fillStyle = '#eaa25c'; for (let i = 1; i < 8; i++) { if (i === 4) continue; const x = Math.round(X0 + (X1 - X0) * i / 8); g.fillRect(x, 11, 1, 1); g.fillRect(x, PH_ - 12, 1, 1); } for (let i = 1; i < 4; i++) { const y = Math.round(Y0 + (Y1 - Y0) * i / 4); g.fillRect(11, y, 1, 1); g.fillRect(PW_ - 12, y, 1, 1); }
      g.fillStyle = '#14583a'; g.fillRect(X0 - 4, Y0 - 4, X1 - X0 + 8, Y1 - Y0 + 8);
      g.fillStyle = '#23895a'; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      g.fillStyle = '#2a9664'; g.fillRect(X0 + 30, Y0 + 14, X1 - X0 - 60, Y1 - Y0 - 28);
      g.fillStyle = '#1d7a4e'; g.fillRect(Math.round(HEAD), Y0, 1, Y1 - Y0); g.fillRect(Math.round(FOOT) - 1, Math.round(CY), 2, 1);
      for (const [px, py, pr] of POCKETS) { g.fillStyle = '#07050d'; const r = Math.round(pr - 1.5); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(px) - w, Math.round(py) + j, w * 2, 1); } }
      st.balls.forEach((b, i) => {
        if (!b.on) return;
        const x = Math.round(b.x - BR), y = Math.round(b.y - BR);
        g.fillStyle = 'rgba(7,5,13,0.45)'; g.fillRect(x + 1, y + 6, 6, 2);
        const base = i === 0 ? '#ffffff' : BCOL[i <= 8 ? i : i - 8];
        if (i >= 9) { sprite(g, DISC, x, y, { '#': '#f3ecdc' }); g.fillStyle = base; g.fillRect(x, y + 2, 7, 3); }
        else sprite(g, DISC, x, y, { '#': base });
        g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + 2, y + 6, 3, 1); g.fillRect(x + 6, y + 2, 1, 3);
        g.fillStyle = i === 8 ? '#6f62a3' : '#ffffff'; g.fillRect(x + 2, y + 1, 1, 1); if (i !== 0 && i !== 8) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(x + 3, y + 1, 1, 1); }
        if (i === 8) { g.fillStyle = '#ffffff'; g.fillRect(x + 3, y + 3, 1, 1); }
      });
      const c = st.balls[0];
      if (st.bih && canShoot() && c.on && !aim) { const on = Math.floor(performance.now() / 400) % 2 || RM.matches; if (on) { g.fillStyle = '#ffd23f'; const x = Math.round(c.x), y = Math.round(c.y); g.fillRect(x - 6, y - 6, 3, 1); g.fillRect(x - 6, y - 6, 1, 3); g.fillRect(x + 4, y - 6, 3, 1); g.fillRect(x + 6, y - 6, 1, 3); g.fillRect(x - 6, y + 6, 3, 1); g.fillRect(x - 6, y + 4, 1, 3); g.fillRect(x + 4, y + 6, 3, 1); g.fillRect(x + 6, y + 4, 1, 3); } }
      if (aim && canShoot()) {
        const s = shotOf(aim);
        if (s) {
          const r = ray(c, s.dx, s.dy), len = Math.min(r.t, 300), ex = c.x + s.dx * len, ey = c.y + s.dy * len;
          pline(g, c.x + s.dx * 5, c.y + s.dy * 5, ex, ey, 'rgba(255,255,255,0.7)', 2);
          if (r.hit > 0) { g.fillStyle = 'rgba(255,255,255,0.75)'; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, px = ex + Math.cos(a) * BR, py = ey + Math.sin(a) * BR; g.fillRect(Math.round(px), Math.round(py), 1, 1); } }
          const back = 6 + s.pw * 18;
          pline(g, c.x - s.dx * back, c.y - s.dy * back, c.x - s.dx * (back + 60), c.y - s.dy * (back + 60), '#d9b27a');
          pline(g, c.x - s.dx * back + 0.6, c.y - s.dy * back + 0.6, c.x - s.dx * (back + 60) + 0.6, c.y - s.dy * (back + 60) + 0.6, '#7a4526');
          g.fillStyle = '#f4f1d0'; g.fillRect(Math.round(c.x - s.dx * back), Math.round(c.y - s.dy * back), 1, 1);
          // power: a little bar on the bottom rail
          g.fillStyle = '#2c1820'; g.fillRect(CX - 31, PH_ - 9, 62, 4); const pw = Math.round(s.pw * 60); g.fillStyle = s.pw > 0.75 ? '#ff5d73' : s.pw > 0.4 ? '#ffd23f' : '#6df09a'; g.fillRect(CX - 30, PH_ - 8, pw, 2);
        }
      }
      // which group each player has: little balls on the top rail
      for (let p = 0; p < 2; p++) { const gr = st.g[p]; if (!gr) continue; const x = p === 0 ? 24 : PW_ - 24 - 7 * 4, base = gr === 's' ? '#ffd23f' : '#2f7fd0'; for (let k = 0; k < 4; k++) { g.fillStyle = st.turn === p ? base : '#55515f'; g.fillRect(x + k * 7, 1, 5, 2); } }
    };
    const name = (p) => {
      if (ctx.mode === 'online' && (ctx.role === 'h' || ctx.role === 'g')) return p === mySeat() ? tx('you') : tx('friend');
      return p === 0 ? tx('p1') : tx('p2');
    };
    G.status = () => {
      if (st.over >= 0) { const w = st.over, mineOnline = ctx.mode === 'online' && mySeat() >= 0; const pre = st.why === 'lose8' ? tx('pool_lose8', { who: name(1 - w) }) + ' ' : ''; return pre + (mineOnline ? tx(w === mySeat() ? 'you_win' : 'friend_wins') : tx('pool_win', { who: name(w) })); }
      if (rolling) return tx('rolling');
      const gr = st.g[st.turn], gt = gr ? tx(gr === 's' ? 'solids' : 'stripes') : tx('open_t');
      const foul = st.foul ? tx(st.foul) + ' ' : '';
      let who;
      if (ctx.mode === 'online' && mySeat() >= 0) who = st.turn === mySeat() ? tx('pool_turn_you') : tx('pool_turn_them');
      else who = tx('pool_turn', { who: name(st.turn) });
      return foul + who + ' (' + gt + ')';
    };
    G.hint = () => (st.bih && canShoot() ? tx('bih') : tx('pool_hint'));
    G.over = () => st.over >= 0;
    G.reset = () => { st = poolInit(); rolling = null; aim = null; place = false; pending = null; };
    G.snap = () => ({ k: 'snap', st: poolPack(st), h: poolHash(st) });
    G.load = (d) => { if (d && d.pool) { try { st = poolUnpack(d.pool); } catch (e) { /* old data */ } } };
    G.msg = (m) => {
      if (m.k === 'shot' && !rolling && m.n === st.n && typeof m.dx === 'number') { startShot(m); return; }
      if (m.k === 'snap' && ctx.role !== 'h' && m.st) { if (rolling) pending = m; else adopt(m); }
      if (m.k === 'shot' && m.n !== st.n && ctx.role !== 'h') ctx.send({ k: 'hi' });
    };
    G.close = () => { aim = null; place = false; };
    return G;
  }

  // =====================================================================
  // the window, the loop, the network
  // =====================================================================
  const S = { type: null, mode: 'menu', role: null, room: null, game: null, net: null };
  const MAKERS = { chess: Chess, pong: Pong, pool: Pool };
  const ctx = {
    get mode() { return S.mode; }, get role() { return S.role; },
    ready: () => !!(S.net && S.net.up && S.net.friend),
    send: (m) => { if (S.net) S.net.send(m); },
    save: (d) => { if (S.net) S.net.save(d); }
  };
  let cv, g2, art, ag, raf = 0, lastT = 0, built = false, lastStatus = '', lastKeys = '', copiedT = 0;

  function build() {
    if (built) return; built = true;
    cv = $g('gameCanvas'); g2 = cv.getContext('2d'); art = document.createElement('canvas'); ag = art.getContext('2d');
    const toArt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * S.game.aw / r.width, (e.clientY - r.top) * S.game.ah / r.height]; };
    let down = false;
    cv.addEventListener('pointerdown', (e) => { if (!S.game) return; down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } const [x, y] = toArt(e); if (S.game.down) S.game.down(x, y); e.preventDefault(); });
    cv.addEventListener('pointermove', (e) => { if (!S.game || !down) return; const [x, y] = toArt(e); if (S.game.move) S.game.move(x, y); });
    const up = (e) => { if (!down) return; down = false; if (S.game && S.game.up) { const [x, y] = toArt(e); S.game.up(x, y); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $g('gameClose').addEventListener('click', close);
    $g('gameModal').addEventListener('click', (e) => { if (e.target === $g('gameModal')) close(); });
    $g('gameCopy').addEventListener('click', copyLink);
    $g('gameShare').addEventListener('click', () => { if (navigator.share) navigator.share({ title: 'Still Here', text: tx('share_text', { game: tx(S.type) }), url: link() }).catch(() => {}); });
    window.addEventListener('resize', () => { if (isOpen()) fit(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen()) kick(); });
    const kmap = { ArrowUp: 'up', w: 'up', W: 'up', 'ц': 'up', ArrowDown: 'down', s: 'down', S: 'down', 'ы': 'down' };
    window.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
      const k = kmap[e.key];
      if (k && S.game && S.game.key && !(e.target && e.target.tagName === 'INPUT')) { e.preventDefault(); e.stopPropagation(); S.game.key(k, true); }
    }, true);
    window.addEventListener('keyup', (e) => { const k = kmap[e.key]; if (k && isOpen() && S.game && S.game.key) S.game.key(k, false); }, true);
    const lb = $g('langBtn'); if (lb) lb.addEventListener('click', () => setTimeout(() => { lastStatus = lastKeys = ''; if (isOpen()) ui(true); }, 0));
  }
  const isOpen = () => !$g('gameModal').hidden;
  function fit() {
    const G = S.game; if (!G) return;
    if (art.width !== G.aw || art.height !== G.ah) { art.width = G.aw; art.height = G.ah; }
    const dpr = window.devicePixelRatio || 1, cw = $g('gameStage').clientWidth || 300;
    const inv = S.mode === 'online' && S.role === 'h' && !(S.net && S.net.friend), maxH = Math.max(150, (window.innerHeight || 700) - (S.mode === 'menu' ? 330 : inv ? 420 : 270));
    let k = Math.min(cw * dpr / G.aw, maxH * dpr / G.ah); if (k >= 1 && Math.floor(k) / k >= 0.8) k = Math.floor(k);   // whole pixels when that costs little; else a bit uneven but big enough
    const w = Math.round(G.aw * k), h = Math.round(G.ah * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px';
  }
  function kick() { if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } }
  function loop(ts) {
    raf = 0;
    if (!isOpen() || document.hidden || !S.game) { lastT = 0; return; }
    const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0; lastT = ts;
    S.game.update(dt);
    S.game.draw(ag);
    g2.imageSmoothingEnabled = false; g2.drawImage(art, 0, 0, cv.width, cv.height);
    ui();
    raf = requestAnimationFrame(loop);
  }

  // what the line under the title says, and which keys are under the board
  function netLine() {
    const n = S.net; if (S.mode !== 'online' || !n) return '';
    if (!n.up) return n.everUp ? tx('lost') : tx('connecting');
    if (S.role === 's') return tx('busy');
    if (!n.friend) return n.hadFriend ? tx('friend_left') : S.role === 'h' ? tx('wait_friend') : tx('wait_host');
    return '';
  }
  function ui(force) {
    const G = S.game; if (!G) return;
    const line = S.mode === 'menu' ? tx('m_pick') : netLine() || G.status();
    if (force || line !== lastStatus) { lastStatus = line; $g('gameStatus').textContent = line; }
    const over = G.over && G.over();
    const keys = [];
    if (S.mode !== 'menu') {
      if (over && !(S.mode === 'online' && S.role === 's')) keys.push(['again', 'again', '']);
      keys.push(['back', S.mode === 'online' ? 'leave' : 'menu', 'ghost']);
    }
    const sig = keys.map((k) => k[0]).join() + '|' + L() + '|' + S.mode + '|' + S.role + '|' + !!(S.net && S.net.friend);
    if (force || sig !== lastKeys) {
      if (lastKeys.split('|').slice(2).join() !== sig.split('|').slice(2).join()) fit();
      lastKeys = sig;
      $g('gameKeys').replaceChildren(...keys.map(([id, label, cls]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = tx(label); b.dataset.ico = id === 'again' ? 'check' : 'back'; b.addEventListener('click', () => (id === 'again' ? again() : backToMenu())); return b; }));
      renderMenu();
      const showInv = S.mode === 'online' && S.role === 'h' && S.net && !S.net.friend;
      $g('gameInvite').hidden = !showInv;
      $g('gameNote').textContent = S.mode === 'menu' ? tx('fun') : G.hint ? G.hint() : tx('fun');
      $g('gameTitle').textContent = tx(S.type);
      $g('gameInvLabel').textContent = tx('inv_t') + (S.room ? ' ' + tx('room', { r: S.room.toUpperCase() }) + '.' : ''); $g('gameCopy').textContent = tx('copy'); $g('gameShare').textContent = tx('share');
      $g('gameShare').hidden = !navigator.share; $g('gameLink').value = link();
    } else if (G.hint && S.mode !== 'menu') { const h = G.hint(); if ($g('gameNote').textContent !== h) $g('gameNote').textContent = h; }
    if (S.mode === 'online' && S.role === 'h') { const show = !!(S.net && !S.net.friend); if ($g('gameInvite').hidden === show) $g('gameInvite').hidden = !show; }
  }
  function renderMenu() {
    const m = $g('gameMenu');
    if (S.mode !== 'menu') { m.hidden = true; m.replaceChildren(); return; }
    m.hidden = false;
    const online = !!NET(), b = (label, ico, cls, fn, dis) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'btn ' + cls; x.dataset.ico = ico; x.textContent = tx(label); x.disabled = !!dis; x.addEventListener('click', fn); return x; };
    const kids = [b('m_friend', 'user', '', host, !online)];
    kids.push(S.type === 'pong' ? b('m_ai', 'raccoon', 'ghost', () => start('ai')) : b('m_local', 'stool', 'ghost', () => start('local')));
    if (!online) { const p = document.createElement('p'); p.className = 'note'; p.dataset.ico = 'info'; p.textContent = typeof DEMO !== 'undefined' && DEMO ? tx('off_demo') : tx('off_net'); kids.push(p); }
    m.replaceChildren(...kids);
  }
  const link = () => location.origin + location.pathname + '?game=' + S.type + '&room=' + (S.room || '');
  async function copyLink() {
    const v = link();
    try { await navigator.clipboard.writeText(v); } catch (e) { const i = $g('gameLink'); i.focus(); i.select(); try { document.execCommand('copy'); } catch (_) { /* ignore */ } }
    $g('gameCopy').textContent = tx('copied'); clearTimeout(copiedT); copiedT = setTimeout(() => { $g('gameCopy').textContent = tx('copy'); }, 1600);
  }
  function setUrl(on) {
    try {
      const u = new URL(location.href);
      if (on) { u.searchParams.set('game', S.type); u.searchParams.set('room', S.room); } else { u.searchParams.delete('game'); u.searchParams.delete('room'); }
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) { /* ignore */ }
  }

  function newGame() { if (S.game && S.game.close) S.game.close(); S.game = MAKERS[S.type](ctx); fit(); lastStatus = lastKeys = ''; }
  function start(mode) { leaveNet(); S.mode = mode; S.role = null; S.room = null; newGame(); ui(true); kick(); }
  function backToMenu() { leaveNet(); setUrl(false); S.mode = 'menu'; S.role = null; S.room = null; newGame(); ui(true); }
  function again() {
    if (S.mode === 'online') { if (S.role === 'h') { S.game.reset(); S.net.save({ moves: [], pool: null }); S.net.send(S.game.snap()); if (S.type === 'pong') S.net.send({ k: 'new' }); } else if (S.role === 'g') S.net.send({ k: 'new' }); }
    else S.game.reset();
    lastKeys = '';
  }
  function host() { S.room = rid(6); join(S.type, S.room, true); }

  // ---------- the network: one broadcast channel per table ----------
  function join(type, room, creator) {
    const client = NET(); if (!client) { S.mode = 'menu'; ui(true); return; }
    leaveNet();
    S.type = type; S.room = room; S.mode = 'online';
    const key = 'sh_game_' + type + '_' + room;
    const me = store.get(key) || { cid: rid(10), at: Date.now(), role: creator ? 'h' : null };
    if (creator) me.role = 'h';
    me.at = me.at || Date.now(); me.since0 = me.since0 || Date.now(); store.set(key, me);
    S.role = me.role;
    newGame();
    if (me.role === 'h' && S.game.load) S.game.load(me);
    setUrl(true);
    const n = { up: false, everUp: false, friend: false, hadFriend: false, seen: new Set(), ch: null, dead: false };
    n.save = (d) => { Object.assign(me, d); me.at = Date.now(); store.set(key, me); };
    n.send = (m) => { if (n.ch && n.up) n.ch.send({ type: 'broadcast', event: 'g', payload: m }).catch(() => {}); };
    const ch = client.channel('game-' + type + '-' + room, { config: { broadcast: { self: false, ack: false }, presence: { key: me.cid } } });
    n.ch = ch;
    const others = () => { const out = []; const ps = ch.presenceState(); for (const k in ps) { if (k === me.cid) continue; const p = ps[k] && ps[k][0]; if (p) out.push(p); } return out; };
    const decide = () => {
      if (n.dead) return;
      const list = others();
      if (!me.role) { me.role = list.some((p) => p.role === 'g') ? 's' : 'g'; store.set(key, me); S.role = me.role; track(); }
      else if (me.role !== 's') {     // two people on one seat: the one who sat first keeps it
        const clash = list.find((p) => p.role === me.role && (p.since < me.since0 || (p.since === me.since0 && p.cid < me.cid)));
        if (clash && me.role === 'g') { me.role = 's'; store.set(key, me); S.role = 's'; track(); }
      }
      const want = S.role === 'h' ? 'g' : S.role === 'g' ? 'h' : null;
      const fr = want ? list.find((p) => p.role === want) : null;
      const was = n.friend; n.friend = !!fr; if (fr) n.hadFriend = true;
      if (S.role === 'h') for (const p of list) if (!n.seen.has(p.cid)) { n.seen.add(p.cid); n.send(S.game.snap()); }
      if (!was && n.friend && S.role === 'g') n.send({ k: 'hi' });
      lastKeys = '';
    };
    const track = () => { if (n.up) ch.track({ cid: me.cid, role: me.role || '?', since: me.since0 }).catch(() => {}); };
    ch.on('broadcast', { event: 'g' }, ({ payload }) => {
      if (n.dead || !payload || typeof payload !== 'object' || !S.game) return;
      if (payload.k === 'hi') { if (S.role === 'h') n.send(S.game.snap()); return; }
      if (payload.k === 'new' && S.role === 'h' && S.game.over && S.game.over()) { again(); return; }
      S.game.msg(payload);
    });
    ch.on('presence', { event: 'sync' }, () => { decide(); });
    ch.subscribe((status) => {
      if (n.dead) return;
      if (status === 'SUBSCRIBED') { n.up = true; n.everUp = true; track(); setTimeout(() => { decide(); if (S.role !== 'h') n.send({ k: 'hi' }); }, 700); }
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') { n.up = false; n.friend = false; }
      lastKeys = '';
    });
    S.net = n;
    ui(true); kick();
  }
  function leaveNet() {
    const n = S.net; if (!n) return; S.net = null; n.dead = true;
    try { if (n.ch) { n.ch.untrack().catch(() => {}); NET().removeChannel(n.ch); } } catch (e) { /* ignore */ }
  }

  // ---------- open / close ----------
  let back = null;
  function open(type, room) {
    if (!TYPES.includes(type)) return;
    build();
    const wasOpen = isOpen();
    if (!wasOpen) back = document.activeElement;
    $g('gameModal').hidden = false; document.body.classList.add('modal-open');
    const pc = $g('personCard'), tp = $g('tip'); if (pc) pc.hidden = true; if (tp) tp.hidden = true;
    if (room && NET()) join(type, room, false);
    else if (!(wasOpen && S.type === type)) { leaveNet(); S.type = type; S.mode = 'menu'; S.role = null; S.room = null; newGame(); }
    $g('gameModal').dataset.game = type;
    fit(); ui(true); kick();
    setTimeout(() => { try { $g('gameClose').focus({ preventScroll: true }); } catch (e) { /* ignore */ } }, 30);
  }
  function close() {
    if (!isOpen()) return;
    leaveNet(); setUrl(false);
    if (S.game && S.game.close) S.game.close();
    S.mode = 'menu'; S.game = null;
    $g('gameModal').hidden = true;
    if (!document.querySelector('.modal:not([hidden])')) document.body.classList.remove('modal-open');
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    if (back && back.focus) try { back.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }
  const lines = (k) => [tx(k), tx(k + '_h')];

  window.Games = { open, close, lines, _S: S, _chess: { chessInit, legal, chessApply, chessEnd, chessReplay, mkey }, _pool: { poolInit, step, judge, poolHash } };

  // a link from a friend: ?game=chess&room=abc123
  const q = new URLSearchParams(location.search), gq = q.get('game'), rq = (q.get('room') || '').toLowerCase();
  if (TYPES.includes(gq)) {
    const go = () => open(gq, /^[a-z0-9]{6}$/.test(rq) ? rq : null);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  }
})();
