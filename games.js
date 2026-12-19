/* Still Here: games at the bar. Chess (the low table), PONG (arcade 1), pool (8-ball) and table football.
   Click the thing in the bar (bar.js -> opts.onGame) or open a link ?game=chess&room=abc123.
   Online: a Supabase Realtime broadcast channel 'game-<type>-<room>' with presence. The one who made the room is the host
   (white / left paddle / breaks), the first one to come by the link is the guest, everybody after that only watches.
   No money anywhere: no bets, no prizes, bar coins are not involved. Without Supabase (?demo) the games work on one device. */
(function () {
  'use strict';

  // ---------- texts ----------
  const TX = {
    en: {
      chess: 'Chess', pong: 'PONG', pool: 'Pool', foos: 'Table football', foos_h: 'Click to play table football', foos_kick: 'Kick', foos_goal: 'GOAL!', foos_keys: 'W / S or the arrows move your men, Space kicks. On a phone: drag up and down, tap to kick. First to 5.',
      chess_h: 'Click to play chess', pong_h: 'Click to play PONG', pool_h: 'Click to play 8-ball pool',
      m_friend: 'Invite a friend', m_local: 'Play on one device', m_ai: 'Play the raccoon',
      m_pick: 'How do you want to play?', fun: 'Just for fun: no bets, no prizes, no bar coins.',
      off_demo: 'Online play is off in the demo. Open the site without “?demo” to invite a friend.', off_net: 'Online play needs the connection to the bar. Try again later.',
      inv_t: 'Send this link to a friend. The game starts when they open it.', copy: 'Copy', copied: 'Copied!', share: 'Share',
      share_text: 'Play {game} with me at the Still Here bar', room: 'Table {r}',
      connecting: 'Connecting…', wait_friend: 'Waiting for your friend…', friend_left: 'Your friend left. Waiting for them to come back…',
      lost: 'Connection lost. Reconnecting…', busy: 'Two people are already playing at this table. You are watching.', watching: 'Watching',
      wait_host: 'Waiting for the friend who invited you…',
      again: 'Play again', menu: 'Back', leave: 'Leave the table', quit: 'End the game', quit_sure: 'Sure? Press again',
      undo: 'Undo move', undo_ask: 'Ask to undo', undo_wait: 'You asked to take the move back. Waiting for your friend…', undo_in: 'Your friend asks to take a move back.', undo_yes: 'Allow', undo_no: 'No', undo_denied: 'Your friend said no. Play on.',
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
      rolling: 'Rolling…', wins_big: 'wins!',
      inv_game: 'Invite to a game', inv_which: 'Which game?', inv_in: '{nick} invites you to play {game}', inv_out: 'You invited them to play {game}',
      play: 'Play', open_table: 'Open the table', inv_body: 'Let\'s play {game} at the bar', inv_demo: 'Games with friends work in the real bar, not in the demo.'
    },
    ru: {
      chess: 'Шахматы', pong: 'PONG', pool: 'Бильярд', foos: 'Настольный футбол', foos_h: 'Нажми, чтобы сыграть в настольный футбол', foos_kick: 'Удар', foos_goal: 'ГОЛ!', foos_keys: 'W / S или стрелки двигают игроков, пробел бьёт. На телефоне: веди пальцем вверх-вниз, коснись, чтобы ударить. Игра до 5.',
      chess_h: 'Нажми, чтобы сыграть в шахматы', pong_h: 'Нажми, чтобы сыграть в PONG', pool_h: 'Нажми, чтобы сыграть в пул «восьмёрка»',
      m_friend: 'Позвать друга', m_local: 'Играть на одном устройстве', m_ai: 'Сыграть с енотом',
      m_pick: 'Как будем играть?', fun: 'Просто для души: без ставок, без призов, без монет бара.',
      off_demo: 'В демо игра по сети выключена. Открой сайт без «?demo», чтобы позвать друга.', off_net: 'Для игры по сети нужна связь с баром. Попробуй позже.',
      inv_t: 'Отправь эту ссылку другу. Игра начнётся, когда он её откроет.', copy: 'Копировать', copied: 'Скопировано!', share: 'Поделиться',
      share_text: 'Сыграем в {game} в баре Still Here', room: 'Стол {r}',
      connecting: 'Подключаемся…', wait_friend: 'Ждём твоего друга…', friend_left: 'Друг вышел. Ждём, когда вернётся…',
      lost: 'Связь пропала. Переподключаемся…', busy: 'За этим столом уже играют двое. Ты смотришь.', watching: 'Смотришь',
      wait_host: 'Ждём друга, который тебя позвал…',
      again: 'Ещё партию', menu: 'Назад', leave: 'Выйти из-за стола', quit: 'Закончить партию', quit_sure: 'Точно? Нажми ещё раз',
      undo: 'Отменить ход', undo_ask: 'Вернуть ход', undo_wait: 'Ты просишь вернуть ход. Ждём ответа друга…', undo_in: 'Друг просит вернуть ход.', undo_yes: 'Разрешить', undo_no: 'Нет', undo_denied: 'Друг не согласился. Играем дальше.',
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
      rolling: 'Шары катятся…', wins_big: 'победил!',
      inv_game: 'Позвать в игру', inv_which: 'Во что сыграем?', inv_in: '{nick} зовёт тебя сыграть: {game}', inv_out: 'Ты позвал сыграть: {game}',
      play: 'Играть', open_table: 'Открыть стол', inv_body: 'Сыграем в баре: {game}', inv_demo: 'Игры с друзьями работают в настоящем баре, не в демо.'
    }
  };
  const L = () => (typeof lang !== 'undefined' && lang === 'ru' ? 'ru' : 'en');
  const tx = (k, v) => { let s = TX[L()][k] != null ? TX[L()][k] : TX.en[k] != null ? TX.en[k] : k; if (v) for (const a in v) s = s.split('{' + a + '}').join(v[a]); return s; };
  const $g = (id) => document.getElementById(id);
  const TYPES = ['chess', 'pong', 'pool', 'foos'];
  const NET = () => (typeof sb !== 'undefined' && sb ? sb : null);
  const RM = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const rid = (n) => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint8Array(n); crypto.getRandomValues(b); let s = ''; for (const x of b) s += a[x % a.length]; return s; };
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } } };
  (function sweep() { try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.startsWith('sh_game_')) { const v = store.get(k); if (!v || Date.now() - (v.at || 0) > 864e5 * 2) localStorage.removeItem(k); } } } catch (e) { /* ignore */ } })();

  // ---------- tiny pixel helpers ----------
  function sprite(g, rows, x, y, pal) { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const c = pal[rows[j][i]]; if (c) { g.fillStyle = c; g.fillRect(x + i - 0.02, y + j - 0.02, 1.04, 1.04); } } }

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

  // ---------- hi-res drawing helpers (everything below is drawn in game units; the loop scales them to real device pixels) ----------
  const TAU = Math.PI * 2;
  function rrect(c, x, y, w, h, r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  const FONT = (px, w) => (w || 700) + ' ' + px + 'px Rubik, sans-serif';
  function seeded(n) { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function offscreen(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  // Staunton pieces, drawn with paths in a 100 x 100 box: clean at any size
  function drawPiece(c, k, white) {
    const ol = white ? '#2b1838' : '#07040c', det = white ? '#2b1838' : '#e4d8ff';
    const gr = c.createLinearGradient(18, 0, 82, 0);
    if (white) { gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#fbf0d9'); gr.addColorStop(1, '#c7a678'); }
    else { gr.addColorStop(0, '#7563a6'); gr.addColorStop(0.38, '#3b2d60'); gr.addColorStop(1, '#130c22'); }
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(51, 92, 35, 5.5, 0, 0, TAU); c.fill();
    const part = (f) => { c.beginPath(); f(); c.fillStyle = gr; c.fill(); c.lineWidth = 3.6; c.strokeStyle = ol; c.stroke(); };
    const ell = (x, y, rx, ry) => () => c.ellipse(x, y, rx, ry, 0, 0, TAU);
    const line = (pts, w) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.lineWidth = w || 3.2; c.strokeStyle = det; c.stroke(); };
    const path = (d) => () => { const p = new Path2D(d); c.fill(p); c.stroke(p); };
    const P = (d) => { const p = new Path2D(d); c.fillStyle = gr; c.fill(p); c.lineWidth = 3.6; c.strokeStyle = ol; c.stroke(p); };
    const base = () => { part(() => rrect(c, 25, 72, 50, 9, 3)); part(() => rrect(c, 16, 80, 68, 13, 4.5)); };
    void path;
    if (k === 'p') { P('M36 75 C36 64 42 59 44 49 L56 49 C58 59 64 64 64 75 Z'); part(ell(50, 49, 13, 4.5)); part(ell(50, 32, 13, 13)); base(); }
    if (k === 'r') { P('M33 74 L36 40 L64 40 L67 74 Z'); P('M27 41 L27 15 L37 15 L37 23 L45 23 L45 15 L55 15 L55 23 L63 23 L63 15 L73 15 L73 41 Z'); part(() => rrect(c, 30, 38, 40, 6, 2)); line([38, 52, 62, 52], 2.2); base(); }
    if (k === 'b') { P('M38 74 C40 66 45 62 46 56 L54 56 C55 62 60 66 62 74 Z'); part(ell(50, 56, 12.5, 4.2)); part(ell(50, 10, 4.8, 4.8)); P('M50 15 C65 27 67 43 58 53 C54 57 46 57 42 53 C33 43 35 27 50 15 Z'); line([57.5, 25, 47.5, 39], 3.6); base(); }
    if (k === 'n') {
      P('M29 75 C29 63 35 57 42 50 C36 52 30 54.5 25 55.5 C20.5 56 17.5 52.5 18.5 48 L22 41 C26 33 32 26 39.5 22 L43 11.5 L50 19.5 C63 20 71 32 72 47 C73 59 71 67 71 75 Z');
      c.beginPath(); c.arc(41.5, 32, 3, 0, TAU); c.fillStyle = det; c.fill();
      c.beginPath(); c.arc(24, 47.5, 1.7, 0, TAU); c.fill();
      c.beginPath(); c.moveTo(53, 22); c.bezierCurveTo(62, 29, 66, 42, 66, 58); c.lineWidth = 2.4; c.strokeStyle = det; c.globalAlpha = 0.55; c.stroke(); c.globalAlpha = 1;
      base();
    }
    if (k === 'q') { for (const [x, y] of [[30, 28], [40, 19], [50, 14.5], [60, 19], [70, 28]]) part(ell(x, y, 4.6, 4.6)); P('M33 74 C37 62 37 50 31 31 L39 42 L41 22 L46 38 L50 18 L54 38 L59 22 L61 42 L69 31 C63 50 63 62 67 74 Z'); part(ell(50, 62, 15, 4.5)); base(); }
    if (k === 'k') { P('M46 4 L54 4 L54 12 L62 12 L62 20 L54 20 L54 31 L46 31 L46 20 L38 20 L38 12 L46 12 Z'); P('M33 74 C37 62 38 50 33 38 C40 29 60 29 67 38 C62 50 63 62 67 74 Z'); part(ell(50, 37, 17, 5.5)); part(ell(50, 62, 15, 4.5)); base(); }
  }
  const pieceCache = new Map();
  function pieceSprite(k, white, px) {
    const key = k + (white ? 'w' : 'b') + px; let s = pieceCache.get(key);
    if (!s) { s = offscreen(px, px); const c = s.getContext('2d'); c.scale(px / 100, px / 100); drawPiece(c, k, white); if (pieceCache.size > 40) pieceCache.clear(); pieceCache.set(key, s); }
    return s;
  }

  function Chess(ctx) {
    const G = { aw: 124, ah: 124, type: 'chess' };
    let s = chessInit(), moves = legal(s), end = '', sel = -1, promo = null;
    const C = 14, O = 6;
    const myColor = () => (ctx.mode === 'online' ? (ctx.role === 'h' ? 'w' : ctx.role === 'g' ? 'b' : 'x') : null);
    const flip = () => myColor() === 'b';
    let anim = null;
    let ask = null, asked = null, denied = 0;      // taking a move back online: my request, my friend's request, "no" shown until this time
    function set(ns) { if (ns.moves.join() !== s.moves.join()) { ask = asked = null; denied = 0; } const was = s.last; if (ns.last && ns.last !== was && ns.moves.length === s.moves.length + 1) anim = { from: ns.last[0], to: ns.last[1], t: RM.matches ? 1 : 0 }; else anim = null; s = ns; moves = legal(s); end = chessEnd(s, moves); sel = -1; promo = null; showPromo(false); if (ctx.mode === 'online' && ctx.role === 'h') ctx.save({ moves: s.moves }); }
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
    G.update = (dt) => { if (anim) { anim.t += RM.matches ? 1 : dt / 0.17; if (anim.t >= 1) anim = null; } };
    let layer = null, lk = 0, lflip = null;
    G.resize = () => { layer = null; };
    function boardLayer(V) {
      const c = offscreen(V.w, V.h), g = c.getContext('2d'); g.setTransform(V.k, 0, 0, V.k, 0, 0);
      const wood = g.createLinearGradient(0, 0, 124, 124); wood.addColorStop(0, '#5b3320'); wood.addColorStop(0.5, '#3d2016'); wood.addColorStop(1, '#2a150f');
      g.fillStyle = '#120a10'; g.fillRect(0, 0, 124, 124);
      g.beginPath(); rrect(g, 0.5, 0.5, 123, 123, 3); g.fillStyle = wood; g.fill();
      const r = seeded(7); g.globalAlpha = 0.18; g.strokeStyle = '#1a0c08'; g.lineWidth = 0.25;
      for (let i = 0; i < 60; i++) { const y = r() * 124; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(40, y + r() * 2 - 1, 80, y + r() * 2 - 1, 124, y + r() * 1.5); g.stroke(); }
      g.globalAlpha = 1;
      g.strokeStyle = '#c9821e'; g.lineWidth = 0.5; g.strokeRect(O - 1.6, O - 1.6, 112 + 3.2, 112 + 3.2);
      g.strokeStyle = 'rgba(255,215,140,0.25)'; g.lineWidth = 0.35; g.strokeRect(1.4, 1.4, 121.2, 121.2);
      for (let sq = 0; sq < 64; sq++) {
        const rr = sq >> 3, cc = sq & 7, x = O + cc * C, y = O + rr * C, light = (rr + cc) % 2 === 0;
        const sg = g.createLinearGradient(x, y, x + C, y + C);
        if (light) { sg.addColorStop(0, '#f4e0b9'); sg.addColorStop(1, '#e6cb9a'); } else { sg.addColorStop(0, '#b77d52'); sg.addColorStop(1, '#a26a42'); }
        g.fillStyle = sg; g.fillRect(x, y, C, C);
      }
      g.font = FONT(3.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8c592';
      for (let i = 0; i < 8; i++) {
        const file = 'abcdefgh'[V.flip ? 7 - i : i], rank = String(V.flip ? i + 1 : 8 - i);
        g.fillText(file, O + i * C + C / 2, 124 - 2.6); g.fillText(rank, 2.9, O + i * C + C / 2 + 0.2);
      }
      return c;
    }
    let drawn = '';
    G.draw = (g, V) => {
      const fl = flip();
      const key = s.moves.join(',') + '|' + sel + '|' + (anim ? anim.t : '-') + '|' + V.w + 'x' + V.h + '|' + fl + '|' + end + '|' + L();
      if (key === drawn && layer) return;          // nothing moved: the picture on the canvas is still right
      drawn = key;
      if (!layer || lk !== V.k || lflip !== fl) { V.flip = fl; layer = boardLayer(V); lk = V.k; lflip = fl; }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(layer, 0, 0); g.restore();
      const pos = (sq) => { const r = sq >> 3, c = sq & 7, vr = fl ? 7 - r : r, vc = fl ? 7 - c : c; return [O + vc * C, O + vr * C]; };
      const kc = end === 'check' || end === 'mate' ? kingAt(s.b, s.turn) : -1, mine = sel >= 0 ? moves.filter((m) => m.f === sel) : [];
      if (s.last) for (const sq of s.last) { const [x, y] = pos(sq); g.fillStyle = 'rgba(255,214,70,0.42)'; g.fillRect(x, y, C, C); }
      if (sel >= 0) { const [x, y] = pos(sel); g.fillStyle = 'rgba(91,225,255,0.5)'; g.fillRect(x, y, C, C); }
      if (kc >= 0) { const [x, y] = pos(kc), rg = g.createRadialGradient(x + C / 2, y + C / 2, 1, x + C / 2, y + C / 2, C * 0.72); rg.addColorStop(0, 'rgba(255,60,80,0.95)'); rg.addColorStop(0.6, 'rgba(255,60,80,0.45)'); rg.addColorStop(1, 'rgba(255,60,80,0)'); g.fillStyle = rg; g.fillRect(x, y, C, C); }
      const px = Math.max(8, Math.round(C * V.k)), a = anim && s.last && anim.to === s.last[1] ? anim : null;
      for (let sq = 0; sq < 64; sq++) {
        const p = s.b[sq]; if (p === '.') continue;
        let [x, y] = pos(sq);
        if (a && sq === a.to) { const [fx, fy] = pos(a.from), e = 1 - Math.pow(1 - a.t, 3); x = fx + (x - fx) * e; y = fy + (y - fy) * e; }
        if (a && sq === a.to) continue;
        g.drawImage(pieceSprite(p.toLowerCase(), side(p) === 'w', px), x, y, C, C);
      }
      for (const m of mine) {
        const [x, y] = pos(m.t), cap = s.b[m.t] !== '.' || m.ep;
        g.beginPath();
        if (cap) { g.arc(x + C / 2, y + C / 2, C / 2 - 0.9, 0, TAU); g.lineWidth = 1.3; g.strokeStyle = 'rgba(20,10,30,0.42)'; g.stroke(); }
        else { g.arc(x + C / 2, y + C / 2, 2.3, 0, TAU); g.fillStyle = 'rgba(20,10,30,0.34)'; g.fill(); }
      }
      if (a) { const p = s.b[a.to]; let [x, y] = pos(a.to); const [fx, fy] = pos(a.from), e = 1 - Math.pow(1 - a.t, 3); x = fx + (x - fx) * e; y = fy + (y - fy) * e; if (p !== '.') g.drawImage(pieceSprite(p.toLowerCase(), side(p) === 'w', px), x, y, C, C); }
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
    G.busy = () => s.moves.length > 0 && !over();
    // Undo. On one device: one move per press, back to the very first one. Online: back to before MY last move, and only if the friend agrees.
    // The host's list of moves is the truth, so the host always makes the change and sends the new list.
    const undoTo = () => {
      if (ctx.mode !== 'online') return s.moves.length ? s.moves.length - 1 : -1;
      const c = myColor(); if (c === 'x') return -1;
      const to = s.moves.length - (s.turn === c ? 2 : 1); return to >= (c === 'b' ? 1 : 0) ? to : -1;
    };
    const cutTo = (to) => { set(chessReplay(s.moves.slice(0, to))); if (ctx.mode === 'online') ctx.send(G.snap()); };
    G.keys = () => {
      if (ctx.mode === 'online') {
        if (ctx.role === 's' || !ctx.ready()) return [];
        if (asked) return [['undo_yes', 'undo_yes', '', 'check'], ['undo_no', 'undo_no', 'ghost', 'close']];
        return [['undo', 'undo_ask', 'ghost', 'back', !!ask || undoTo() < 0]];
      }
      return [['undo', 'undo', '', 'back', undoTo() < 0]];
    };
    G.press = (id) => {
      const to = undoTo();
      if (id === 'undo' && to >= 0) {
        if (ctx.mode !== 'online') { cutTo(to); return; }
        if (!ask && ctx.ready()) { ask = { n: s.moves.length, to, t: Date.now() }; denied = 0; ctx.send({ k: 'ask', by: ctx.role, n: ask.n, to: ask.to }); }
      }
      if (id === 'undo_yes' && asked) { const a = asked; asked = null; if (a.n !== s.moves.length) return; if (ctx.role === 'h') cutTo(a.to); else ctx.send({ k: 'yes', by: ctx.role, n: a.n, to: a.to }); }
      if (id === 'undo_no' && asked) { ctx.send({ k: 'no', by: ctx.role, n: asked.n }); asked = null; }
    };
    G.note = () => {
      if (ctx.mode === 'online' && !ctx.ready()) { ask = asked = null; return ''; }
      const old = Date.now() - 30000; if (ask && ask.t < old) ask = null; if (asked && asked.t < old) asked = null;      // nobody answered: the button comes back
      return asked ? tx('undo_in') : ask ? tx('undo_wait') : denied > Date.now() ? tx('undo_denied') : '';
    };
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
      const other = ctx.role === 'h' ? 'g' : ctx.role === 'g' ? 'h' : null;
      if (!other || m.by !== other) return;
      if (m.k === 'ask' && m.n === s.moves.length && Number.isInteger(m.to) && m.to >= 0 && m.to < m.n && m.n - m.to <= 2) asked = { n: m.n, to: m.to, t: Date.now() };
      if (m.k === 'yes' && ctx.role === 'h' && ask && ask.n === m.n && ask.to === m.to && m.n === s.moves.length) cutTo(ask.to);
      if (m.k === 'no' && ask && ask.n === m.n) { ask = null; denied = Date.now() + 4000; }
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
    let bg = null, spr = null, sk = 0;
    const trail = [];
    G.resize = () => { bg = null; };
    function glowRect(w, h, col, k, blur) {
      const pad = blur * 2.2, c = offscreen((w + pad * 2) * k, (h + pad * 2) * k), x = c.getContext('2d');
      x.scale(k, k); x.shadowColor = col; x.shadowBlur = blur * k;
      x.fillStyle = col; x.beginPath(); rrect(x, pad, pad, w, h, Math.min(w, h) / 2); x.fill(); x.fill();
      x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,0.75)'; x.beginPath(); rrect(x, pad + w * 0.25, pad + 0.6, w * 0.35, h - 1.2, w * 0.17); x.fill();
      return { c, pad };
    }
    function build(V) {
      const k = V.k; sk = k;
      bg = offscreen(V.w, V.h); const g = bg.getContext('2d');
      g.fillStyle = '#03060d'; g.fillRect(0, 0, V.w, V.h);
      g.save(); g.scale(k, k);
      g.beginPath(); rrect(g, 0.5, 0.5, W - 1, H - 1, 6); g.clip();
      const rg = g.createRadialGradient(W / 2, H / 2, 8, W / 2, H / 2, W * 0.62); rg.addColorStop(0, '#132a4a'); rg.addColorStop(0.65, '#0a1730'); rg.addColorStop(1, '#040912');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(91,225,255,0.05)'; g.lineWidth = 0.3; for (let x = 10; x < W; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 8; y < H; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.fillStyle = 'rgba(160,210,255,0.28)'; for (let y = 3; y < H - 3; y += 5) { g.beginPath(); rrect(g, W / 2 - 0.5, y, 1, 2.6, 0.5); g.fill(); }
      g.restore();
      g.fillStyle = 'rgba(0,0,0,0.22)'; const step = Math.max(2, Math.round(k * 0.75)); for (let y = 0; y < V.h; y += step) g.fillRect(0, y, V.w, Math.max(1, Math.round(step / 3)));
      const vg = g.createRadialGradient(V.w / 2, V.h / 2, V.w * 0.3, V.w / 2, V.h / 2, V.w * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = vg; g.fillRect(0, 0, V.w, V.h);
      g.save(); g.scale(k, k); g.beginPath(); rrect(g, 0.6, 0.6, W - 1.2, H - 1.2, 6); g.strokeStyle = 'rgba(91,225,255,0.35)'; g.lineWidth = 0.6; g.stroke(); g.restore();
      spr = { a: glowRect(PW, PH, '#5be1ff', k, 2.2), b: glowRect(PW, PH, '#ff6fb5', k, 2.2), ball: glowRect(BS, BS, '#ffffff', k, 2) };
    }
    G.draw = (g, V) => {
      if (!bg || sk !== V.k) build(V);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.restore();
      // scores, big and neon
      g.textBaseline = 'top'; g.font = FONT(16);
      for (const [i, x, col] of [[0, W / 2 - 10, '#5be1ff'], [1, W / 2 + 10, '#ff6fb5']]) {
        g.textAlign = i ? 'left' : 'right';
        g.shadowColor = col; g.shadowBlur = 3 * V.k; g.fillStyle = col; g.fillText(String(st.s[i]), x, 5); g.shadowBlur = 0;
        g.font = FONT(4); g.fillStyle = col; g.globalAlpha = 0.85; g.fillText(name(i).toUpperCase(), x, 22); g.globalAlpha = 1; g.font = FONT(16);
      }
      if (ctx.mode === 'ai' || ctx.mode === 'menu') { g.save(); g.translate(W / 2 + 26, 4); g.scale(0.9, 0.9); sprite(g, RACC, 0, 0, RPAL); g.restore(); }
      const sp = (o, x, y) => g.drawImage(o.c, x - o.pad, y - o.pad, o.c.width / V.k, o.c.height / V.k);
      sp(spr.a, XA, st.a - PH / 2); sp(spr.b, XB, st.b - PH / 2);
      if (st.wait <= 0 && st.over < 0) {
        if (!RM.matches) { trail.push([st.x, st.y]); if (trail.length > 7) trail.shift(); trail.forEach(([x, y], i) => { g.fillStyle = 'rgba(190,240,255,' + (0.05 + i * 0.035).toFixed(3) + ')'; g.fillRect(x, y, BS, BS); }); }
        sp(spr.ball, st.x, st.y);
      } else { trail.length = 0; if (st.over < 0 && (RM.matches || Math.floor(performance.now() / 300) % 2)) sp(spr.ball, W / 2 - 1, H / 2 - 1); }
      if (st.over >= 0) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(10); g.fillStyle = 'rgba(3,6,13,0.6)'; g.fillRect(0, H / 2 - 12, W, 24); g.fillStyle = st.over ? '#ff6fb5' : '#5be1ff'; const who = name(st.over); g.fillText((who === tx('you') ? tx('you_win') : who + ' ' + tx('wins_big')).toUpperCase(), W / 2, H / 2 + 0.5); }
      if (flash > 0) { g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(0, 0, W, H); }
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
  // glossy balls: one picture per ball and size, drawn once
  const ballCache = new Map();
  function ballSprite(id, px) {
    const key = id + ':' + px; let s = ballCache.get(key); if (s) return s;
    s = offscreen(px, px); const g = s.getContext('2d'), c = px / 2, r = px / 2 - 0.5;
    g.save(); g.beginPath(); g.arc(c, c, r, 0, TAU); g.clip();
    const col = id === 0 ? '#f8f5ec' : BCOL[id <= 8 ? id : id - 8];
    if (id >= 9) { g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, px, px); g.fillStyle = col; g.fillRect(0, c - r * 0.56, px, r * 1.12); }
    else { g.fillStyle = col; g.fillRect(0, 0, px, px); }
    if (id > 0) {
      g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(c, c, r * 0.46, 0, TAU); g.fill();
      if (px >= 13) { g.fillStyle = '#1c1426'; g.font = '700 ' + Math.round(r * (id > 9 ? 0.56 : 0.66)) + 'px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(id), c, c + r * 0.04); }
    }
    const sh = g.createRadialGradient(c - r * 0.38, c - r * 0.42, r * 0.04, c, c, r * 1.02);
    sh.addColorStop(0, 'rgba(255,255,255,0.85)'); sh.addColorStop(0.18, 'rgba(255,255,255,0.18)'); sh.addColorStop(0.62, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = sh; g.fillRect(0, 0, px, px); g.restore();
    g.beginPath(); g.arc(c, c, r, 0, TAU); g.lineWidth = Math.max(1, px / 26); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.stroke();
    if (ballCache.size > 80) ballCache.clear(); ballCache.set(key, s); return s;
  }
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
    let table = null, tk = 0, trot = null;
    G.canRotate = true;
    G.resize = () => { table = null; };
    function buildTable(V) {
      const c = offscreen(V.w, V.h), g = c.getContext('2d'); V.apply(g);
      g.fillStyle = '#07050d'; g.fillRect(-2, -2, PW_ + 4, PH_ + 4);
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); rrect(g, 5, 6.5, 248, 136, 10); g.fill();
      const wood = g.createLinearGradient(0, 4, 0, 140); wood.addColorStop(0, '#9a5a2f'); wood.addColorStop(0.08, '#7a4424'); wood.addColorStop(0.92, '#6a381d'); wood.addColorStop(1, '#4a2614');
      g.beginPath(); rrect(g, 4, 4, 248, 136, 9); g.fillStyle = wood; g.fill();
      const r = seeded(11); g.strokeStyle = 'rgba(40,16,6,0.35)'; g.lineWidth = 0.22;
      for (let i = 0; i < 70; i++) { const y = 4 + r() * 136; g.beginPath(); g.moveTo(4, y); g.bezierCurveTo(80, y + r() * 2 - 1, 170, y + r() * 2 - 1, 252, y + r() * 2 - 1); g.stroke(); }
      g.beginPath(); rrect(g, 4.6, 4.6, 246.8, 134.8, 8.5); g.strokeStyle = 'rgba(255,200,140,0.35)'; g.lineWidth = 0.6; g.stroke();
      g.fillStyle = '#f3e3c3';
      const dia = (x, y) => { g.beginPath(); g.moveTo(x, y - 1.3); g.lineTo(x + 1.3, y); g.lineTo(x, y + 1.3); g.lineTo(x - 1.3, y); g.closePath(); g.fill(); };
      for (let i = 1; i < 8; i++) { if (i === 4) continue; const x = X0 + (X1 - X0) * i / 8; if (i > 2 && i < 6) dia(x, 9.5); dia(x, PH_ - 9.5); }
      for (let i = 1; i < 4; i++) { const y = Y0 + (Y1 - Y0) * i / 4; dia(9.5, y); dia(PW_ - 9.5, y); }
      g.fillStyle = '#11603a'; g.fillRect(14, 14, PW_ - 28, PH_ - 28);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(14, 14, PW_ - 28, 1.2); g.fillRect(14, 14, 1.2, PH_ - 28);
      const felt = g.createRadialGradient(CX, CY, 10, CX, CY, 150); felt.addColorStop(0, '#2fae6c'); felt.addColorStop(0.6, '#23905a'); felt.addColorStop(1, '#17703f');
      g.fillStyle = felt; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      const n = seeded(5);
      for (let i = 0; i < 2600; i++) { g.fillStyle = n() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.05)'; g.fillRect(X0 + n() * (X1 - X0), Y0 + n() * (Y1 - Y0), 0.45, 0.45); }
      g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1; g.strokeRect(X0 + 0.5, Y0 + 0.5, X1 - X0 - 1, Y1 - Y0 - 1);
      g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 0.35; g.beginPath(); g.moveTo(HEAD, Y0 + 1); g.lineTo(HEAD, Y1 - 1); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.35)'; for (const x of [HEAD, FOOT]) { g.beginPath(); g.arc(x, CY, 0.6, 0, TAU); g.fill(); }
      for (const [px, py, pr] of POCKETS) {
        g.beginPath(); g.arc(px, py, pr + 1.6, 0, TAU); g.fillStyle = '#2a170d'; g.fill();
        const pg = g.createRadialGradient(px, py, 0.5, px, py, pr); pg.addColorStop(0, '#000000'); pg.addColorStop(0.75, '#08060b'); pg.addColorStop(1, '#2a2230');
        g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fillStyle = pg; g.fill();
        g.beginPath(); g.arc(px, py, pr + 1.2, Math.PI * 1.1, Math.PI * 1.6); g.strokeStyle = 'rgba(255,200,140,0.35)'; g.lineWidth = 0.4; g.stroke();
      }
      return c;
    }
    G.draw = (g, V) => {
      if (!table || tk !== V.k || trot !== V.rot) { table = buildTable(V); tk = V.k; trot = V.rot; }
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(table, 0, 0); g.restore();
      // the HUD on the top rail: who plays what, whose shot
      g.font = FONT(5); g.textBaseline = 'middle';
      for (let p = 0; p < 2; p++) {
        const gr = st.g[p], on = st.turn === p && st.over < 0, x = p ? PW_ - 22 : 22;
        g.textAlign = p ? 'right' : 'left'; g.fillStyle = on ? '#ffd23f' : 'rgba(243,227,195,0.75)';
        const label = name(p).toUpperCase();
        g.fillText(label, x, 9.6);
        if (on) { const tip = p ? x + 1.6 : x - 1.6, bs = p ? x + 4 : x - 4; g.beginPath(); g.moveTo(tip, 9.6); g.lineTo(bs, 8.1); g.lineTo(bs, 11.1); g.closePath(); g.fill(); }
        if (gr) { const w = g.measureText(label).width, bx = p ? x - w - 6 : x + w + 6; const ex = (gr === 's' ? [1, 2, 3] : [9, 10, 11]); ex.forEach((id, j) => g.drawImage(ballSprite(id, Math.max(6, Math.round(4 * V.k))), bx + (p ? -j * 4.6 : j * 4.6) - 2, 7.6, 4, 4)); }
      }
      const px = Math.max(6, Math.round(BR * 2 * V.k));
      st.balls.forEach((b, i) => { if (!b.on) return; g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(b.x + 0.9, b.y + 1.2, BR, BR * 0.8, 0, 0, TAU); g.fill(); });
      st.balls.forEach((b, i) => { if (b.on) g.drawImage(ballSprite(i, px), b.x - BR, b.y - BR, BR * 2, BR * 2); });
      const c = st.balls[0];
      if (st.bih && canShoot() && c.on && !aim) {
        g.save(); g.setLineDash([1.4, 1.2]); g.lineDashOffset = RM.matches ? 0 : -performance.now() / 120; g.strokeStyle = '#ffd23f'; g.lineWidth = 0.6;
        g.beginPath(); g.arc(c.x, c.y, BR + 3, 0, TAU); g.stroke(); g.restore();
      }
      if (aim && canShoot()) {
        const s = shotOf(aim);
        if (s) {
          const r = ray(c, s.dx, s.dy), len = Math.min(r.t, 400), ex = c.x + s.dx * len, ey = c.y + s.dy * len;
          g.save(); g.setLineDash([2, 1.6]); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 0.5;
          g.beginPath(); g.moveTo(c.x + s.dx * BR, c.y + s.dy * BR); g.lineTo(ex, ey); g.stroke(); g.restore();
          g.beginPath(); g.arc(ex, ey, BR, 0, TAU); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.45; g.stroke();
          if (r.hit > 0) { const t = st.balls[r.hit], nx = t.x - ex, ny = t.y - ey, nd = Math.hypot(nx, ny) || 1; g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(t.x + nx / nd * 16, t.y + ny / nd * 16); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 0.6; g.stroke(); }
          // the cue: tapered, with a tip, a ferrule, a wrap and a ring
          const back = BR + 1.5 + s.pw * 22, L = 92;
          g.save(); g.translate(c.x, c.y); g.rotate(Math.atan2(-s.dy, -s.dx));
          g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.moveTo(back + 1, 1.6); g.lineTo(back + L + 1, 2.8); g.lineTo(back + L + 1, 0.2); g.closePath(); g.fill();
          const cg = g.createLinearGradient(back, 0, back + L, 0); cg.addColorStop(0, '#f2efe6'); cg.addColorStop(0.015, '#f2efe6'); cg.addColorStop(0.016, '#3a6ea8'); cg.addColorStop(0.03, '#3a6ea8'); cg.addColorStop(0.031, '#f4ead2'); cg.addColorStop(0.06, '#f4ead2'); cg.addColorStop(0.061, '#e8c48a'); cg.addColorStop(0.62, '#c8914f'); cg.addColorStop(0.63, '#ffd23f'); cg.addColorStop(0.645, '#ffd23f'); cg.addColorStop(0.646, '#2b1838'); cg.addColorStop(1, '#1a0f22');
          g.fillStyle = cg; g.beginPath(); g.moveTo(back, -0.55); g.lineTo(back + L, -1.25); g.lineTo(back + L, 1.25); g.lineTo(back, 0.55); g.closePath(); g.fill();
          g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 0.25; g.beginPath(); g.moveTo(back + 2, -0.45); g.lineTo(back + L * 0.6, -0.8); g.stroke();
          g.restore();
          // power on the bottom rail
          const pw = s.pw, bw = 44, bx = CX - bw / 2, by = PH_ - 11;
          g.fillStyle = '#1a0e0a'; g.beginPath(); rrect(g, bx - 0.8, by - 0.8, bw + 1.6, 4.1, 2); g.fill();
          const pg = g.createLinearGradient(bx, 0, bx + bw, 0); pg.addColorStop(0, '#6df09a'); pg.addColorStop(0.55, '#ffd23f'); pg.addColorStop(1, '#ff5d73');
          g.fillStyle = pg; g.beginPath(); rrect(g, bx, by, Math.max(2.5, bw * pw), 2.5, 1.25); g.fill();
        }
      }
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
    G.busy = () => st.n > 0 && st.over < 0;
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
  // TABLE FOOTBALL. Left (blue) attacks to the right, right (red) to the left. One hand moves all your rods, one key kicks. First to 5.
  // =====================================================================
  function Foos(ctx) {
    const W = 220, H = 132, X0 = 14, X1 = 206, Y0 = 14, Y1 = 118, CY = 66, GH = 20, R = 2.6, MAXV = 285, WIN = 5;
    // x of the rod, side, men (y from the middle), how far it slides. Together the men of every rod reach the whole width
    const RODS = [[24, 0, [0], 34], [48, 0, [-25, 25], 24], [72, 1, [-32, 0, 32], 17], [96, 0, [-40, -20, 0, 20, 40], 10], [124, 1, [-40, -20, 0, 20, 40], 10], [148, 0, [-32, 0, 32], 17], [172, 1, [-25, 25], 24], [196, 1, [0], 34]];
    const G = { aw: W, ah: H, type: 'foos' };
    const fresh = () => ({ u: [0, 0], x: 110, y: CY, vx: 0, vy: 0, s: [0, 0], wait: 1.2, over: -1, kick: [0, 0], dir: Math.random() < 0.5 ? -1 : 1 });
    let st = fresh(), keys = { up: false, down: false }, ptr = null, tap = null, net = [0, 0], sendT = 0, flash = 0, ai = [{ e: 0, t: 0 }, { e: 0, t: 0 }], spark = [], still = 0;
    const KT = 0.24, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mine = () => (ctx.mode === 'ai' ? 0 : ctx.mode === 'online' ? (ctx.role === 'h' ? 0 : ctx.role === 'g' ? 1 : -1) : -1);
    const sim = () => ctx.mode !== 'online' || ctx.role === 'h';
    const reach = (p) => { const q = 1 - st.kick[p] / KT; return st.kick[p] > 0 ? Math.sin(Math.min(1, q * 1.25) * Math.PI) : 0; };       // 0 = standing, 1 = the foot is far in front
    function kick(p) { if (p < 0 || st.kick[p] > 0 || st.over >= 0) return; st.kick[p] = KT; if (ctx.mode === 'online' && p === mine()) ctx.send({ k: 'fk' }); }
    function serve() { st.x = 110; st.y = CY + (Math.random() - 0.5) * 30; st.vx = st.dir * 55; st.vy = (Math.random() - 0.5) * 60; still = 0; }
    function goal(w) {
      st.s[w]++; st.dir = w ? -1 : 1; st.wait = 1.1; flash = RM.matches ? 0 : 0.35; st.vx = st.vy = 0; st.x = 110; st.y = CY;
      if (ctx.mode !== 'menu' && st.s[w] >= WIN) st.over = w; else if (st.s[w] >= WIN) st.s = [0, 0];
    }
    function robot(p, dt, hard) { // the raccoon: follows the ball with the rod that matters now, kicks when it is in front of a man
      const A = ai[p], fw = p ? -1 : 1; let best = null, bd = 1e9;
      for (const r of RODS) if (r[1] === p) { const d = (st.x - r[0]) * fw, q = d >= -3 ? d : 40 - d; if (q < bd) { bd = q; best = r; } }
      if ((A.t -= dt) <= 0) { A.t = 0.35 + Math.random() * 0.4; A.e = (Math.random() - 0.5) * (hard ? 5 : 9); }
      let goalU = st.u[p], gd = 9; const by = st.y + st.vy * 0.06 + A.e;
      for (const y of best[2]) { const u = (by - CY - y) / best[3]; if (Math.abs(u) <= 1.15 && Math.abs(u - st.u[p]) < gd) { gd = Math.abs(u - st.u[p]); goalU = clamp(u, -1, 1); } }
      const sp = (hard ? 2 : 1.7) * dt; st.u[p] += clamp(goalU - st.u[p], -sp, sp);
      for (const r of RODS) if (r[1] === p) { const d = (st.x - r[0]) * fw; if (d > 0 && d < 9 && r[2].some((y) => Math.abs(CY + y + st.u[p] * r[3] - st.y) < 4.5) && Math.random() < dt * (hard ? 11 : 7)) kick(p); }
    }
    function hits() { // the ball against the men
      for (const [x, p, men, tr] of RODS) {
        const fw = p ? -1 : 1, q = reach(p), foot = x + fw * q * 8, k = st.kick[p] > 0 && q > 0.25;
        for (const m of men) {
          const y = CY + m + st.u[p] * tr, dy = st.y - y; if (Math.abs(dy) > 3.6 + R) continue;
          const lo = Math.min(x - 1.8, foot - 1.8), hi = Math.max(x + 1.8, foot + 1.8); if (st.x < lo - R || st.x > hi + R) continue;
          if (k && (st.x - x) * fw > -2.5) { const v = 195 + Math.random() * 55; st.vx = fw * v; st.vy = clamp(st.vy * 0.25 + dy * 17 + (Math.random() - 0.5) * 18, -120, 120); st.x = fw > 0 ? Math.max(st.x, foot + 2 + R) : Math.min(st.x, foot - 2 - R); spark.push([st.x, st.y, 0.25]); return; }
          const ox = st.x < x ? x - 1.8 - R - st.x : x + 1.8 + R - st.x, oy = dy < 0 ? -(3.6 + R) - dy : 3.6 + R - dy;
          if (Math.abs(ox) < Math.abs(oy)) { st.x += ox; st.vx = Math.sign(ox) * Math.max(16, Math.abs(st.vx) * 0.55); st.vy += dy * 4; } else { st.y += oy; st.vy = Math.sign(oy) * Math.max(14, Math.abs(st.vy) * 0.6); }
          return;
        }
      }
    }
    function stepBall(h) {
      st.x += st.vx * h; st.y += st.vy * h; const inGoal = Math.abs(st.y - CY) < GH - 1;
      if (st.y < Y0 + R) { st.y = Y0 + R; st.vy = Math.abs(st.vy) * 0.82; } if (st.y > Y1 - R) { st.y = Y1 - R; st.vy = -Math.abs(st.vy) * 0.82; }
      if (!inGoal) { if (st.x < X0 + R) { st.x = X0 + R; st.vx = Math.abs(st.vx) * 0.82; } if (st.x > X1 - R) { st.x = X1 - R; st.vx = -Math.abs(st.vx) * 0.82; } }
      else if (st.x < X0 - 5) { goal(1); return false; } else if (st.x > X1 + 5) { goal(0); return false; }
      else if (st.x < X0 || st.x > X1) { if (Math.abs(st.y - CY) > GH - R) { st.y = CY + Math.sign(st.y - CY) * (GH - R); st.vy *= -0.6; } return true; }
      // corners slope to the middle, and the table hums a little: the ball never falls asleep where nobody can reach it
      if ((st.x < X0 + 18 || st.x > X1 - 18) && Math.abs(st.y - CY) > 30) { st.vy -= Math.sign(st.y - CY) * 90 * h; st.vx += (st.x < 110 ? 1 : -1) * 40 * h; }
      hits(); const v = Math.hypot(st.vx, st.vy);
      if (v > MAXV) { st.vx *= MAXV / v; st.vy *= MAXV / v; } else if (v > 26) { const d = 1 - 0.42 * h; st.vx *= d; st.vy *= d; } else { const f = Math.abs(st.vx) < 2 ? (st.x < 110 ? 1 : -1) : Math.sign(st.vx); st.vx += f * 60 * h; }
      return true;
    }
    G.update = (dt) => {
      const me = mine();
      if (me >= 0) {
        const v = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
        if (v) { st.u[me] = clamp(st.u[me] + v * 3.1 * dt, -1, 1); ptr = null; } else if (ptr != null) st.u[me] += clamp(ptr - st.u[me], -6 * dt, 6 * dt);
      }
      for (const p of [0, 1]) if (st.kick[p] > 0) st.kick[p] = Math.max(0, st.kick[p] - dt);
      if (flash > 0) flash -= dt; spark = spark.filter((s) => (s[2] -= dt) > 0);
      const live = ctx.mode !== 'online' || ctx.ready();
      if (sim()) {
        if (ctx.mode === 'menu' && !RM.matches) { robot(0, dt, true); robot(1, dt, true); }
        if (ctx.mode === 'ai') robot(1, dt, false);
        if (ctx.mode === 'online') st.u[1] += clamp(net[1] - st.u[1], -7 * dt, 7 * dt);
        if (live && st.over < 0 && !(ctx.mode === 'menu' && RM.matches)) {
          if (st.wait > 0) { st.wait -= dt; if (st.wait <= 0) serve(); }
          else {
            const n = Math.max(1, Math.ceil(Math.max(60, Math.hypot(st.vx, st.vy)) * dt / 1.2)), x0 = st.x, y0 = st.y; for (let i = 0; i < n; i++) if (!stepBall(dt / n)) break;
            still = Math.hypot(st.x - x0, st.y - y0) < 4 * dt ? still + dt : 0; if (still > 1.2) { still = 0; st.vx = (Math.random() < 0.5 ? -1 : 1) * 60; st.vy = (Math.random() - 0.5) * 80; }       // wedged: shake the table
          }
        }
        if (ctx.mode === 'online' && (sendT -= dt) <= 0) { sendT = 0.05; ctx.send(G.snap()); }
      } else {
        if (st.wait <= 0 && st.over < 0) { st.x = clamp(st.x + st.vx * dt, X0 - 8, X1 + 8); st.y += st.vy * dt; if (st.y < Y0 + R || st.y > Y1 - R) { st.y = clamp(st.y, Y0 + R, Y1 - R); st.vy = -st.vy * 0.82; } }
        for (const p of [0, 1]) if (p !== me) st.u[p] += clamp(net[p] - st.u[p], -7 * dt, 7 * dt);
        if (me === 1 && (sendT -= dt) <= 0) { sendT = 0.05; const u = +st.u[1].toFixed(2); if (u !== net[1]) { net[1] = u; ctx.send({ k: 'fg', u }); } }
      }
    };
    // ---- drawing
    let bg = null, sk = 0; const COL = [['#5bb8ff', '#1f5fae', '#0d2f5e'], ['#ff6a6a', '#b3263a', '#5c0f1e']];
    G.resize = () => { bg = null; };
    function build(V) {
      bg = offscreen(V.w, V.h); sk = V.k; const g = bg.getContext('2d'); g.scale(V.k, V.k); g.fillStyle = '#0a0712'; g.fillRect(0, 0, W, H);
      const wood = g.createLinearGradient(0, 0, 0, H); wood.addColorStop(0, '#9a5a2f'); wood.addColorStop(0.1, '#7a4424'); wood.addColorStop(0.9, '#6a381d'); wood.addColorStop(1, '#4a2614');
      g.beginPath(); rrect(g, 2, 3, W - 4, H - 6, 6); g.fillStyle = wood; g.fill(); g.strokeStyle = 'rgba(255,200,140,0.35)'; g.lineWidth = 0.5; g.stroke();
      const rnd = seeded(3); g.strokeStyle = 'rgba(40,16,6,0.3)'; g.lineWidth = 0.25; for (let i = 0; i < 50; i++) { const y = 4 + rnd() * (H - 8); g.beginPath(); g.moveTo(3, y); g.bezierCurveTo(70, y + rnd() * 2 - 1, 150, y + rnd() * 2 - 1, W - 3, y); g.stroke(); }
      g.fillStyle = '#05030a'; g.fillRect(X0 - 8, CY - GH, 8, GH * 2); g.fillRect(X1, CY - GH, 8, GH * 2);                             // the goals, with nets
      g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = 0.3; for (const x of [X0 - 8, X1]) { for (let i = 0; i <= 8; i += 2) { g.beginPath(); g.moveTo(x + i, CY - GH); g.lineTo(x + i, CY + GH); g.stroke(); } for (let y = CY - GH; y <= CY + GH; y += 2.8) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y); g.stroke(); } }
      g.save(); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip();
      for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#1f8a50' : '#24995a'; g.fillRect(X0 + i * 16, Y0, 16, Y1 - Y0); }
      g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(110, Y0); g.lineTo(110, Y1); g.stroke(); g.beginPath(); g.arc(110, CY, 16, 0, TAU); g.stroke();
      for (const [x, w] of [[X0, 30], [X1 - 30, 30]]) g.strokeRect(x, CY - 30, w, 60); for (const x of [X0, X1 - 13]) g.strokeRect(x, CY - GH, 13, GH * 2); g.fillStyle = '#fff'; g.beginPath(); g.arc(110, CY, 1.1, 0, TAU); g.fill();
      const li = g.createRadialGradient(110, CY - 10, 10, 110, CY, 120); li.addColorStop(0, 'rgba(255,250,210,0.20)'); li.addColorStop(1, 'rgba(0,10,20,0.38)'); g.fillStyle = li; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(X0, Y0, X1 - X0, 1.6); g.fillRect(X0, Y0, 1.4, Y1 - Y0); g.restore();
    }
    G.draw = (g, V) => {
      if (!bg || sk !== V.k) build(V); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0); g.restore();
      const ball = () => { if (st.over >= 0 || (st.wait > 0 && !RM.matches && Math.floor(performance.now() / 250) % 2)) return; g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(st.x + 1, st.y + 1.4, R, R * 0.8, 0, 0, TAU); g.fill(); const q = g.createRadialGradient(st.x - 0.9, st.y - 1, 0.2, st.x, st.y, R); q.addColorStop(0, '#ffffff'); q.addColorStop(0.7, '#f4efe2'); q.addColorStop(1, '#a9a08c'); g.beginPath(); g.arc(st.x, st.y, R, 0, TAU); g.fillStyle = q; g.fill(); };
      ball();
      for (const [x, p, men, tr] of RODS) {
        const fw = p ? -1 : 1, q = reach(p), o = st.u[p] * tr, c = COL[p];
        g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x + 0.8, Y0, 1.6, Y1 - Y0);
        for (const m of men) { const y = CY + m + o; g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x + 1.6 + fw * q * 4, y + 1.6, 3 + q * 4, 3.4, 0, 0, TAU); g.fill(); }
        const rg = g.createLinearGradient(x - 0.9, 0, x + 0.9, 0); rg.addColorStop(0, '#8b93a3'); rg.addColorStop(0.4, '#ffffff'); rg.addColorStop(1, '#6a7180'); g.fillStyle = rg; g.fillRect(x - 0.9, 2 + Math.max(0, o * 0.12), 1.8, H - 4);
        const hy = p ? 3.2 : H - 3.2; g.beginPath(); rrect(g, x - 2.4, hy - 3 + o * 0.03, 4.8, 6, 1.4); g.fillStyle = '#17111f'; g.fill(); g.strokeStyle = c[1]; g.lineWidth = 0.5; g.stroke();
        for (const m of men) {
          const y = CY + m + o, fx = x + fw * q * 8;
          if (q > 0.04) { g.beginPath(); rrect(g, Math.min(x, fx) - 1, y - 1.7, Math.abs(fx - x) + 2, 3.4, 1.2); g.fillStyle = c[2]; g.fill(); g.beginPath(); rrect(g, fx - 1.6, y - 2.3, 3.2, 4.6, 1); g.fillStyle = '#15101c'; g.fill(); }
          const bd = g.createLinearGradient(x, y - 4, x, y + 4); bd.addColorStop(0, c[0]); bd.addColorStop(1, c[1]); g.beginPath(); rrect(g, x - 2, y - 4, 4, 8, 1.8); g.fillStyle = bd; g.fill(); g.strokeStyle = c[2]; g.lineWidth = 0.5; g.stroke();
          g.beginPath(); g.arc(x - fw * q * 1.5, y, 1.9, 0, TAU); g.fillStyle = '#f2c79c'; g.fill(); g.strokeStyle = '#6a4326'; g.lineWidth = 0.35; g.stroke(); g.beginPath(); g.arc(x - fw * 0.6 - fw * q * 1.5, y, 1.6, 0, TAU); g.fillStyle = p ? '#3a2317' : '#5a3a1c'; g.fill();
        }
      }
      { // the score: a plate over the rods, so nothing crosses it
        g.textBaseline = 'middle'; g.font = FONT(5); const n0 = name(0), n1 = name(1), w = Math.max(g.measureText(n0).width, g.measureText(n1).width), hw = 13 + w + 5;
        g.beginPath(); rrect(g, 110 - hw, 2.2, hw * 2, 10.6, 3); g.fillStyle = '#140c20'; g.fill(); g.strokeStyle = 'rgba(255,200,140,0.5)'; g.lineWidth = 0.4; g.stroke();
        g.fillStyle = COL[0][0]; g.textAlign = 'right'; g.fillText(n0, 97, 7.8); g.fillStyle = COL[1][0]; g.textAlign = 'left'; g.fillText(n1, 123, 7.8);
        g.font = FONT(8, 800); g.fillStyle = COL[0][0]; g.textAlign = 'right'; g.fillText(String(st.s[0]), 107.4, 7.9); g.fillStyle = COL[1][0]; g.textAlign = 'left'; g.fillText(String(st.s[1]), 112.6, 7.9); g.fillStyle = '#f3e3c3'; g.textAlign = 'center'; g.fillText(':', 110, 7.4);
      }
      for (const [x, y, t] of spark) { g.strokeStyle = 'rgba(255,240,170,' + (t * 3.5).toFixed(2) + ')'; g.lineWidth = 0.7; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, r0 = 3 + (0.25 - t) * 14; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * (r0 + 2.4), y + Math.sin(a) * (r0 + 2.4)); g.stroke(); } }
      if (flash > 0) { g.fillStyle = 'rgba(255,255,255,' + (flash * 0.5).toFixed(2) + ')'; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); g.textAlign = 'center'; g.font = FONT(22, 900); g.fillStyle = '#ffd23f'; g.fillText(tx('foos_goal'), 110, CY); }
      if (st.over >= 0) { g.fillStyle = 'rgba(6,3,12,0.72)'; g.fillRect(X0, CY - 13, X1 - X0, 26); g.textAlign = 'center'; g.font = FONT(11, 800); g.fillStyle = COL[st.over][0]; const who = name(st.over); g.fillText(who === tx('you') ? tx('you_win') : who + ' ' + tx('wins_big'), 110, CY + 0.5); }
    };
    const name = (p) => (ctx.mode === 'ai' ? (p ? tx('raccoon') : tx('you')) : ctx.mode === 'online' && mine() >= 0 ? (p === mine() ? tx('you') : tx('friend')) : tx(p ? 'p2' : 'p1'));
    G.status = () => {
      if (st.over >= 0) { const w = st.over, a = st.s[w], b = st.s[1 - w]; return name(w) === tx('you') ? tx('pong_wins_you', { a, b }) : tx('pong_win', { who: name(w), a, b }); }
      return name(0) + ' ' + st.s[0] + ' : ' + st.s[1] + ' ' + name(1);
    };
    G.hint = () => tx('foos_keys'); G.over = () => st.over >= 0; G.busy = () => ctx.mode === 'ai' && st.over < 0 && st.s[0] + st.s[1] > 0;
    G.keys = () => (mine() >= 0 && st.over < 0 ? [['kick', 'foos_kick', '', 'check']] : []); G.press = () => kick(mine());
    G.reset = () => { st = fresh(); net = [0, 0]; };
    G.kicks = true;
    G.key = (k, down) => { if (k === 'up') keys.up = down; if (k === 'down') keys.down = down; if (k === 'kick' && down) kick(mine()); };
    const toU = (y) => clamp((y - CY) / 40, -1, 1);
    G.down = (x, y) => { tap = [performance.now(), y]; ptr = toU(y); }; G.move = (x, y) => { ptr = toU(y); };
    G.up = (x, y) => { if (tap && performance.now() - tap[0] < 220 && Math.abs(y - tap[1]) < 6) kick(mine()); tap = null; ptr = null; };
    G.snap = () => ({ k: 'fs', x: +st.x.toFixed(1), y: +st.y.toFixed(1), vx: +st.vx.toFixed(1), vy: +st.vy.toFixed(1), u: st.u.map((v) => +v.toFixed(2)), s: st.s, w: st.wait > 0 ? 1 : 0, o: st.over, q: st.kick.map((v) => +v.toFixed(2)) });
    G.load = () => {};
    G.msg = (m) => {
      const n = (v) => typeof v === 'number' && isFinite(v);
      if (ctx.role === 'h') { if (m.k === 'fg' && n(m.u)) net[1] = clamp(m.u, -1, 1); if (m.k === 'fk') kick(1); if (m.k === 'new') st = fresh(); return; }
      if (m.k === 'fs' && n(m.x) && n(m.y) && n(m.vx) && n(m.vy) && Array.isArray(m.u) && Array.isArray(m.s) && Array.isArray(m.q)) {
        if (m.s[0] + m.s[1] > st.s[0] + st.s[1] && !RM.matches) flash = 0.35;
        st.x = m.x; st.y = m.y; st.vx = m.vx; st.vy = m.vy; st.s = [m.s[0] | 0, m.s[1] | 0]; st.wait = m.w ? 1 : 0; st.over = m.o === 0 || m.o === 1 ? m.o : -1;
        for (const p of [0, 1]) if (p !== mine()) { net[p] = clamp(+m.u[p] || 0, -1, 1); st.kick[p] = clamp(+m.q[p] || 0, 0, KT); }
      }
    };
    G.close = () => { keys.up = keys.down = false; ptr = tap = null; };
    G._st = () => st;
    return G;
  }

  // =====================================================================
  // the window, the loop, the network
  // =====================================================================
  const S = { type: null, mode: 'menu', role: null, room: null, game: null, net: null };
  const MAKERS = { chess: Chess, pong: Pong, pool: Pool, foos: Foos };
  const ctx = {
    get mode() { return S.mode; }, get role() { return S.role; },
    ready: () => !!(S.net && S.net.up && S.net.friend),
    send: (m) => { if (S.net) S.net.send(m); },
    save: (d) => { if (S.net) S.net.save(d); }
  };
  let cv, g2, raf = 0, lastT = 0, built = false, lastStatus = '', lastKeys = '', copiedT = 0, sure = 0;

  function build() {
    if (built) return; built = true;
    cv = $g('gameCanvas'); g2 = cv.getContext('2d');
    const toArt = (e) => { const r = cv.getBoundingClientRect(), X = (e.clientX - r.left) * cv.width / r.width, Y = (e.clientY - r.top) * cv.height / r.height; return V.rot ? [Y / V.k, S.game.ah - X / V.k] : [X / V.k, Y / V.k]; };
    let down = false;
    cv.addEventListener('pointerdown', (e) => { if (!S.game) return; down = true; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ } const [x, y] = toArt(e); if (S.game.down) S.game.down(x, y); e.preventDefault(); });
    cv.addEventListener('pointermove', (e) => { if (!S.game || !down) return; const [x, y] = toArt(e); if (S.game.move) S.game.move(x, y); });
    const up = (e) => { if (!down) return; down = false; if (S.game && S.game.up) { const [x, y] = toArt(e); S.game.up(x, y); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $g('gameClose').addEventListener('click', close);
    // no close on a click outside and none on Escape: a slip of the mouse must not end a game. Only the cross closes it.
    $g('gameCopy').addEventListener('click', copyLink);
    $g('gameShare').addEventListener('click', () => { if (navigator.share) navigator.share({ title: 'Still Here', text: tx('share_text', { game: tx(S.type) }), url: link() }).catch(() => {}); });
    window.addEventListener('resize', () => { if (isOpen()) fit(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && isOpen()) kick(); });
    const kmap = { ArrowUp: 'up', w: 'up', W: 'up', 'ц': 'up', ' ': 'kick', ArrowDown: 'down', s: 'down', S: 'down', 'ы': 'down' };
    window.addEventListener('keydown', (e) => {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); return; }
      const k = kmap[e.key];
      if (k === 'kick' && !(S.game && S.game.kicks && S.mode !== 'menu')) return;
      if (k && S.game && S.game.key && !(e.target && e.target.tagName === 'INPUT')) { e.preventDefault(); e.stopPropagation(); if (!(k === 'kick' && e.repeat)) S.game.key(k, true); }
    }, true);
    window.addEventListener('keyup', (e) => { const k = kmap[e.key]; if (k === 'kick' && isOpen() && S.game && S.game.kicks && S.mode !== 'menu' && !(e.target && e.target.tagName === 'INPUT')) e.preventDefault(); if (k && isOpen() && S.game && S.game.key) S.game.key(k, false); }, true);
    const lb = $g('langBtn'); if (lb) lb.addEventListener('click', () => setTimeout(() => { lastStatus = lastKeys = ''; if (isOpen()) ui(true); }, 0));
  }
  const isOpen = () => !$g('gameModal').hidden;
  // the view: the canvas is as big as the window allows, at the real device resolution; the game draws in its own units
  const V = { k: 1, rot: false, w: 1, h: 1, apply(g) { if (V.rot) g.setTransform(0, V.k, -V.k, 0, V.w, 0); else g.setTransform(V.k, 0, 0, V.k, 0, 0); } };
  function fit() {
    const G = S.game; if (!G) return;
    const st = $g('gameStage'), cs = getComputedStyle(st), cw = Math.max(200, st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    const inv = S.mode === 'online' && S.role === 'h' && !(S.net && S.net.friend), maxH = Math.max(170, (window.innerHeight || 700) - (S.mode === 'menu' ? 330 : inv ? 420 : 262));
    const rot = !!G.canRotate && cw < 560 && (window.innerHeight || 0) > (window.innerWidth || 0) * 1.25;   // a phone held upright: the pool table stands up
    const aw = rot ? G.ah : G.aw, ah = rot ? G.aw : G.ah;
    let w = cw, h = cw * ah / aw; if (h > maxH) { h = maxH; w = h * aw / ah; }
    let dpr = Math.min(3, window.devicePixelRatio || 1); if (w * h * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (w * h));
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.style.width = (W / dpr) + 'px'; cv.style.height = (H / dpr) + 'px';
    V.rot = rot; V.w = W; V.h = H; V.k = W / aw;
    if (G.resize) G.resize(V);
  }
  function kick() { if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } }
  function loop(ts) {
    raf = 0;
    if (!isOpen() || document.hidden || !S.game) { lastT = 0; return; }
    const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0; lastT = ts;
    S.game.update(dt);
    g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high';
    V.apply(g2); S.game.draw(g2, V);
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
    const line = S.mode === 'menu' ? tx('m_pick') : netLine() || (G.note && G.note()) || G.status();
    if (force || line !== lastStatus) { lastStatus = line; $g('gameStatus').textContent = line; }
    const over = G.over && G.over();
    const keys = [];
    if (S.mode !== 'menu') {
      if (over && !(S.mode === 'online' && S.role === 's')) keys.push(['again', 'again', '']);
      if (G.keys) keys.push(...G.keys());
      // leaving a game on one device wipes it, so a game in progress asks twice
      const busy = S.mode !== 'online' && G.busy && G.busy(); if (!busy || sure < Date.now()) sure = 0;
      keys.push(['back', S.mode === 'online' ? 'leave' : !busy ? 'menu' : sure ? 'quit_sure' : 'quit', 'ghost', S.mode !== 'online' && !busy ? 'back' : 'close']);
    }
    const sig = keys.map((k) => k[0] + '.' + k[1] + (k[4] ? '-' : '')).join() + '|' + L() + '|' + S.mode + '|' + S.role + '|' + !!(S.net && S.net.friend);
    if (force || sig !== lastKeys) {
      if (lastKeys.split('|').slice(2).join() !== sig.split('|').slice(2).join()) fit();
      lastKeys = sig;
      $g('gameKeys').replaceChildren(...keys.map(([id, label, cls, ico, off]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = tx(label); b.dataset.ico = ico || 'check'; b.dataset.key = id; b.disabled = !!off;
        b.addEventListener('click', () => { if (id === 'again') again(); else if (id !== 'back') S.game.press(id); else if (label === 'quit') sure = Date.now() + 4000; else { sure = 0; backToMenu(); } ui(); }); return b; }));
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
    kids.push(S.type === 'pong' || S.type === 'foos' ? b('m_ai', 'raccoon', 'ghost', () => start('ai')) : b('m_local', 'stool', 'ghost', () => start('local')));
    if (!online) { const p = document.createElement('p'); p.className = 'note'; p.dataset.ico = 'info'; p.textContent = typeof DEMO !== 'undefined' && DEMO ? tx('off_demo') : tx('off_net'); kids.push(p); }
    m.replaceChildren(...kids);
  }
  const link = () => location.origin + location.pathname + '?game=' + S.type + '&room=' + (S.room || '');
  async function copyLink() {
    const v = link();
    const ok = await copyText(v, $g('gameLink')); if (!ok) { const i = $g('gameLink'); i.focus(); i.select(); }
    $g('gameCopy').textContent = ok ? tx('copied') : t('copy_sel'); clearTimeout(copiedT); copiedT = setTimeout(() => { $g('gameCopy').textContent = tx('copy'); }, 1600);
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
    if (S.mode === 'online') { if (S.role === 'h') { S.game.reset(); S.net.save({ moves: [], pool: null }); S.net.send(S.game.snap()); if (S.type === 'pong' || S.type === 'foos') S.net.send({ k: 'new' }); } else if (S.role === 'g') S.net.send({ k: 'new' }); }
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
    n.send = (m) => { if (n.ch && n.up && n.ch.state === 'joined') n.ch.send({ type: 'broadcast', event: 'g', payload: m }).catch(() => {}); };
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

  // invites inside the chats: a plain token the server filters let through (no links): '🎲 game:chess:abc123 · Let\'s play chess at the bar'
  const INV = /(?:^|\s)game:(chess|pong|pool|foos):([a-z0-9]{6})(?=\s|$)/;
  const parse = (body) => { const m = INV.exec(String(body || '')); return m ? { type: m[1], room: m[2] } : null; };
  const inviteBody = (type, room) => '🎲 game:' + type + ':' + room + ' · ' + tx('inv_body', { game: tx(type) });
  function hostRoom(type, room) { if (!TYPES.includes(type) || !/^[a-z0-9]{6}$/.test(room)) return; build(); open(type); if (NET()) { join(type, room, true); fit(); ui(true); } }
  window.Games = { open, close, lines, host: hostRoom, parse, inviteBody, newRoom: () => rid(6), tx, TYPES, _S: S, _chess: { chessInit, legal, chessApply, chessEnd, chessReplay, mkey }, _pool: { poolInit, step, judge, poolHash } };

  // a link from a friend: ?game=chess&room=abc123
  const q = new URLSearchParams(location.search), gq = q.get('game'), rq = (q.get('room') || '').toLowerCase();
  if (TYPES.includes(gq)) {
    const go = () => open(gq, /^[a-z0-9]{6}$/.test(rq) ? rq : null);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  }
})();
