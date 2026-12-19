// Still Here: chats.
// - Real chats between guests (requests, chats up to 10 people) through Supabase.
// - The barkeep bot: works for everyone, answers with prepared lines (honestly marked as a bot).
// - Demo chats with test characters when the page runs with ?demo=N (marked DEMO, nothing is sent anywhere).
// Uses sb, me, t, $, lang, Bar from app.js / bar.js.
window.Chat = (function () {
  let inbox = { requests: [], groups: [] };
  let room = null, channel = null, msgs = [], seen = new Set(), pollT = null, roomPollT = null, localId = 1;
  const BARKEEP = { id: 'barkeep', local: true, kind: 'bot', msgs: [], last_id: 0, last_read: 0 };
  const locals = [BARKEEP];

  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const ru = () => lang === 'ru';
  const others = (g) => g.members.filter((m) => !me || m.seat !== me.seat);
  const name = (g) => {
    if (g.local) return g.kind === 'bot' ? t('bk_name') : g.nick + ' (' + t('demo_tag') + ')';
    const o = others(g).map((m) => m.nick);
    if (!o.length) return '…';
    return o.length > 3 ? o.slice(0, 3).join(', ') + ' +' + (o.length - 3) : o.join(', ');
  };
  let actx = null, primed = false, lastAlertKeys = null;
  const soundOn = () => localStorage.getItem('sh_chat_snd') !== 'off';
  // starting the sound can hold the whole page for a moment, so never on a click that walks in the bar: any other button will do
  document.addEventListener('pointerdown', (e) => { if (!soundOn() || (e.target && e.target.id === 'bar') || (actx && actx.state === 'running')) return; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { /* no audio */ } });
  function ping() {
    if (!soundOn() || !actx) return;
    const t0 = actx.currentTime;
    [[988, 0], [1319, 0.085]].forEach(([f, d]) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0 + d); g.gain.linearRampToValueAtTime(0.05, t0 + d + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d + 0.13);
      o.connect(g); g.connect(actx.destination); o.start(t0 + d); o.stop(t0 + d + 0.15);
    });
  }
  function renderSnd() { $('chatSnd').dataset.ico = soundOn() ? 'bell' : 'bell-off'; $('chatSnd').title = soundOn() ? t('snd_on') : t('snd_off'); }
  $('chatSnd').addEventListener('click', () => { localStorage.setItem('sh_chat_snd', soundOn() ? 'off' : 'on'); renderSnd(); if (soundOn()) ping(); });
  renderSnd();
  const baseTitle = document.title;
  // ---------- live notifications: requests to me and messages in my chats ----------
  let inboxCh = null, toastT = null;
  function toast(text, onOpen, label) {
    const box = $('chatToast');
    box.replaceChildren();
    box.dataset.ico = 'chat'; const span = document.createElement('span'); span.textContent = text;
    const open = document.createElement('button'); open.type = 'button'; open.className = 'btn'; open.textContent = label || t('toast_open');
    open.addEventListener('click', () => { box.hidden = true; onOpen(); });
    const x = document.createElement('button'); x.type = 'button'; x.className = 'close'; x.dataset.ico = 'close'; x.setAttribute('aria-label', 'Close');
    x.addEventListener('click', () => { box.hidden = true; });
    box.append(span, open, x);
    box.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { box.hidden = true; }, 9000);
  }
  let inboxGen = 0;
  async function startInbox() {
    stopInbox();
    const gen = ++inboxGen;
    if (!sb || !me) return;
    await realtimeAuth();
    if (gen !== inboxGen || !me) return;
    const ch = sb.channel('inbox-' + me.seat + '-' + gen);
    inboxCh = ch;
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_requests', filter: 'to_seat=eq.' + me.seat }, async (p) => {
        if (!me || inboxCh !== ch) return;
        await refresh();
        const r = inbox.requests.find((x) => p.new && x.id === p.new.id) || inbox.requests[inbox.requests.length - 1];
        if (r) toast(t('toast_req', { nick: r.from_nick }), () => { openPanel(); });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_members', filter: 'seat=eq.' + me.seat }, async (p) => {
        if (!me || inboxCh !== ch) return;
        const n = p.new || {}, gid = n.group_id, lastId = Number(n.last_msg_id || 0);
        if (!gid || !lastId || lastId <= (bumped.get(gid) || 0)) return;     // a read mark, or a message we already know
        bumped.set(gid, lastId);
        const m = { seat: n.last_from, nick: n.last_nick };
        if (room && room.id === gid) {                              // the open chat handles its own messages
          if (!(channel && live) && fromOther(m) && document.hidden) { ping(); document.title = '(•) ' + baseTitle; }
          return;
        }
        if (m.seat == null || m.seat === me.seat) { if (m.seat == null) refresh(); return; }
        await refresh();                                            // refresh() also plays the ding for new unread
        const g = inbox.groups.find((x) => x.id === gid);
        if (!g) return;
        const inv = await peekInvite(gid, lastId);                  // a game invite gets its own toast with "Play"
        if (inv) toast(GT('inv_in', { nick: m.nick, game: GT(inv.type) }), () => window.Games.open(inv.type, inv.room), GT('play'));
        else toast(t('toast_msg', { nick: m.nick }), () => { openPanel(); openRoom(g); });
      })
      .subscribe();
  }
  // games (games.js): an invite is a chat message with a token like 'game:chess:abc123' (no link, so the server filter lets it through)
  const GT = (k, v) => (window.Games ? window.Games.tx(k, v) : k);
  const gameOf = (body) => (window.Games ? window.Games.parse(body) : null);
  async function peekInvite(gid, id) {
    if (!window.Games || !sb) return null;
    try {
      const { data } = await sb.rpc('chat_history', { p_group: gid, p_after: Math.max(0, id - 1) });
      const m = (data || []).find((x) => Number(x.id) === Number(id));
      return m && m.seat != null && !(me && m.seat === me.seat) ? gameOf(m.body) : null;
    } catch (e) { return null; }
  }
  function stopInbox() { inboxGen++; if (inboxCh) { sb.removeChannel(inboxCh); inboxCh = null; } }
  const unread = (g) => g.last_id && g.last_id > g.last_read && !(room && room.id === g.id);
  const allRooms = () => locals.concat(inbox.groups);

  let refreshSeq = 0;
  const bumped = new Map();   // group id -> newest message id we have seen
  async function refresh() {
    if (!sb || !me) { renderList(); badge(); return; }
    const my = ++refreshSeq;
    const { data, error } = await sb.rpc('chat_inbox');
    if (my !== refreshSeq || error || !data || !me) return;
    inbox = { requests: data.requests || [], groups: data.groups || [] };
    for (const g of inbox.groups) if (g.last_id && g.last_id > (bumped.get(g.id) || 0)) bumped.set(g.id, g.last_id);
    if (room && !room.local) {
      const i = inbox.groups.findIndex((x) => x.id === room.id);
      if (i >= 0) {
        const keepRead = room.last_read || 0;
        Object.assign(room, inbox.groups[i]);
        room.last_read = Math.max(keepRead, room.last_read || 0);
        inbox.groups[i] = room;
        renderMembers();
      } else if (Date.now() - roomOpenedAt > 4000) closeRoom();
    }
    const keys = inbox.requests.map((r) => 'r' + r.id).concat(inbox.groups.filter(unread).map((g) => 'g' + g.id + ':' + g.last_id));
    if (lastAlertKeys && keys.some((k) => !lastAlertKeys.includes(k))) ping();
    lastAlertKeys = keys;
    renderList(); badge();
  }
  function badge() {
    const n = inbox.requests.length + allRooms().filter(unread).length;
    $('chatBadge').textContent = n ? String(n) : '';
    const rb = document.getElementById('rBadge'); if (rb) rb.textContent = n ? String(n) : '';
    document.title = (n ? '(' + n + ') ' : '') + baseTitle;
    const isOpen = !$('chatPanel').hidden;   // the key stays in the header and shows that the panel is open
    $('chatBtn').classList.toggle('on', isOpen); $('chatBtn').setAttribute('aria-expanded', String(isOpen));
  }

  // ---------- list ----------
  function renderList() {
    const kids = [];
    if (inbox.requests.length) {
      kids.push(mk('h4', '', t('ch_requests')));
      for (const r of inbox.requests) {
        const box = mk('div', 'req');
        box.append(mk('p', '', r.group ? t('ch_wants_group', { nick: r.from_nick, n: r.size }) : t('ch_wants', { nick: r.from_nick })));
        const row = mk('div', 'row');
        const yes = mk('button', 'btn', t('accept')), no = mk('button', 'btn ghost', t('decline')), blk = mk('button', 'btn ghost', t('p_block'));
        [yes, no, blk].forEach((b) => { b.type = 'button'; }); blk.dataset.ico = 'block';
        yes.addEventListener('click', () => answer(r.id, true));
        no.addEventListener('click', () => answer(r.id, false));
        blk.addEventListener('click', async () => { blk.disabled = true; await blockSeat(r.from_seat); refresh(); });
        row.append(yes, no, blk); box.append(row); kids.push(box);
      }
    }
    kids.push(mk('h4', '', t('ch_your')));
    for (const g of allRooms()) {
      const b = mk('button', 'room-item'); b.type = 'button'; b.dataset.ico = g.kind === 'bot' ? 'raccoon' : 'chat';
      b.append(mk('span', '', g.local ? name(g) : name(g) + ' (' + g.members.length + '/10)'));
      if (unread(g)) b.append(mk('b', '', '•'));
      b.addEventListener('click', () => openRoom(g));
      kids.push(b);
    }
    if (me && !inbox.groups.length) kids.push(mk('p', 'chat-empty', t('ch_empty')));
    if (!me) {   // before a seat: one clear way in, not a grey sentence
      const box = mk('div', 'chat-guest'), go = mk('button', 'btn', t('seat_btn'));
      go.type = 'button'; go.dataset.ico = 'stool';
      go.addEventListener('click', () => { closePanel(); $('seatBtn').click(); });
      box.append(mk('p', '', t('ch_guest_t')), go); kids.push(box);
    }
    $('chatList').replaceChildren(...kids);
  }
  async function blockSeat(seat) {
    if (!sb || !me) return 'no_seat';
    const { data, error } = await sb.rpc('chat_block', { p_seat: seat });
    if (error) return 'bad_target';
    return data && data.ok ? null : (data && data.error) || 'bad_target';
  }
  // L7: answering a request: buttons locked while it runs, errors shown
  let answering = false;
  async function answer(id, yes) {
    if (answering) return;
    answering = true;
    $('chatList').querySelectorAll('.req button').forEach((b) => { b.disabled = true; });
    try {
      const { data, error } = await sb.rpc('chat_answer', { p_req: id, p_accept: yes });
      await refresh();
      if (error || (data && !data.ok)) { $('chatErr').textContent = t('c_' + ((data && data.error) || 'bad_target')); return; }
      if (yes && data && data.group) { const g = inbox.groups.find((x) => x.id === data.group); if (g) { openRoom(g); if (g.last_id) markRead(g.id, g.last_id); } }
    } finally { answering = false; }
  }

  // ---------- room ----------
  function renderMembers() {
    if (!room) return;
    $('chatTitle').textContent = name(room);
    const box = $('chatMembers');
    if (room.local) {
      const note = mk('span', '', room.kind === 'bot' ? t(CONFIG.aiBarkeep ? 'bk_note_ai' : 'bk_note') : t('demo_note'));
      if (room.kind === 'demo' && window.Games) {   // the demo: the key is there, but off, and says why
        const gb = mk('button', 'chip tr-btn gm-btn', GT('inv_game')); gb.dataset.ico = 'dice'; gb.type = 'button'; gb.disabled = true; gb.title = GT('inv_demo');
        box.replaceChildren(note, gb, mk('span', 'gm-demo', GT('inv_demo'))); return;
      }
      box.replaceChildren(note); return;
    }
    const kids = [mk('span', '', t('ch_members', { n: room.members.length }))];
    for (const m of room.members) {
      const s = mk('span', 'm', m.nick);
      if (me && room.owner === me.seat && m.seat !== me.seat) {
        const k = mk('button', '', '×'); k.type = 'button'; k.title = t('ch_kick');
        k.addEventListener('click', async () => { await sb.rpc('chat_kick', { p_group: room.id, p_seat: m.seat }); refresh(); });
        s.append(k);
      }
      kids.push(s);
    }
    const leave = mk('button', 'leave', t('ch_leave')); leave.type = 'button';
    leave.addEventListener('click', async () => {
      if (!await PX.ask(t('ch_leave_q'), { yes: t('ch_leave'), no: t('stay'), danger: true })) return;
      await sb.rpc('chat_leave', { p_group: room.id }); closeRoom(); refresh();
    });
    if (others(room).length && window.Games) {
      const gb = mk('button', 'chip tr-btn gm-btn', GT('inv_game')); gb.dataset.ico = 'dice'; gb.type = 'button';
      gb.addEventListener('click', () => ($('transferBox').hidden || !$('transferBox').classList.contains('gm') ? showGamePick() : hideTransfer()));
      kids.push(gb);
    }
    if (others(room).length) {
      const tr = mk('button', 'chip tr-btn', t('tr_btn')); tr.dataset.ico = 'coin'; tr.type = 'button';
      tr.addEventListener('click', () => ($('transferBox').hidden ? showTransfer() : hideTransfer()));
      kids.push(tr);
    }
    kids.push(leave);
    box.replaceChildren(...kids);
  }
  function fmtTime(s) { return new Date(s).toLocaleTimeString(ru() ? 'ru-RU' : 'en-US', { hour: '2-digit', minute: '2-digit' }); }
  function keeperFace(text) {
    const mood = /\?\s*$/.test(text) ? 'think' : /🍺|ха|haha|шут|joke|—/i.test(text) ? 'happy' : 'plain';
    const head = window.Raccoons && Raccoons.head ? Raccoons.head(mood) : null;
    if (!head) { const f = PX.el('raccoon'); f.className = 'ico x2 face'; return f; }
    const c = document.createElement('canvas'); c.width = head.width; c.height = head.height; c.className = 'face real'; c.getContext('2d').drawImage(head, 0, 0);
    return c;
  }
  function renderMsgs() {
    const box = $('chatMsgs');
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    box.replaceChildren(...msgs.map((m) => {
      if (m.seat == null) {
        if (String(m.body).startsWith('transfer|')) { const [, n, to] = String(m.body).split('|'); return mk('div', 'msg sys transfer', t('ch_transfer', { nick: m.nick, to, n: fmt(Number(n)) })); }
        return mk('div', 'msg sys', t('ch_' + m.body, { nick: m.nick }));
      }
      const mine = !!(m.mine || (me && m.seat === me.seat));
      const d = mk('div', 'msg' + (mine ? ' mine' : '') + (m.typing ? ' typing' : ''));
      const who = mk('div', 'who', m.nick); who.append(mk('span', 'when', fmtTime(m.created_at)));
      const gi = gameOf(m.body);
      if (gi) { d.classList.add('game-inv'); d.append(who, gameCard(gi, m, mine)); return d; }
      d.append(who, PX.rich(mk('div'), m.body));
      if (room && room.kind === 'bot' && !m.mine) { d.classList.add('has-face'); d.prepend(keeperFace(m.body)); }
      return d;
    }));
    if (atBottom || msgs.length < 3) box.scrollTop = box.scrollHeight;
  }
  function gameCard(gi, m, mine) {   // a game invite in the chat: what it is and a key that opens that table
    const card = mk('div', 'gm-card'); card.dataset.game = gi.type;
    const txt = mk('span', 'gm-t', mine ? GT('inv_out', { game: GT(gi.type) }) : GT('inv_in', { nick: m.nick, game: GT(gi.type) }));
    const go = mk('button', 'btn', mine ? GT('open_table') : GT('play')); go.type = 'button'; go.dataset.ico = 'dice';
    go.addEventListener('click', () => window.Games.open(gi.type, gi.room));
    card.append(txt, go); return card;
  }
  let readT = null, readPending = null;
  function markRead(gid, id) {
    readPending = { gid, id };
    if (readT) return;
    readT = setTimeout(() => {
      readT = null; const r = readPending; readPending = null;
      if (r && sb) sb.rpc('chat_read', { p_group: r.gid, p_last: r.id }).then(() => {}, () => {});
    }, 500);
  }
  // M5: system lines ("X joined", transfers) and your own messages never ding
  const fromOther = (m) => (m.seat != null ? !m.mine && !(me && m.seat === me.seat) : false);
  function addMsgs(list, live) {
    let added = false, fromOthers = false;
    for (const m of list) { if (m && m.id != null && !m.local) m.id = Number(m.id); if (!seen.has(m.id)) { seen.add(m.id); msgs.push(m); added = true; if (fromOther(m)) fromOthers = true; } }
    if (!added) return;
    if (live && fromOthers) ping();
    msgs.sort((a, b) => a.id - b.id);
    if (msgs.length > 200) msgs = msgs.slice(-200);
    renderMsgs();
    const lastId = msgs[msgs.length - 1].id;
    if (room) { room.last_read = Math.max(room.last_read || 0, lastId); if (!room.local) markRead(room.id, lastId); }
  }
  let live = false, lastPoll = 0, hiddenT = null;
  const lastMsgId = () => msgs.reduce((m, x) => (x.id > m ? x.id : m), 0);
  let openSeq = 0, loadingSeq = -1, roomOpenedAt = 0;
  async function loadHistory() {
    if (!room || room.local || loadingSeq === openSeq) return;      // M1: the flag belongs to this open room only
    const seq = loadingSeq = openSeq, gid = room.id;
    const after = primed ? Math.max(0, lastMsgId() - 20) : 0;        // L4: overlap a little; duplicates are dropped by id
    lastPoll = Date.now();
    try {
      let q = sb.rpc('chat_history', { p_group: gid, p_after: after });
      if (q.abortSignal && window.AbortSignal && AbortSignal.timeout) q = q.abortSignal(AbortSignal.timeout(12000));
      const { data } = await q;
      if (seq !== openSeq) return;
      if (data) addMsgs(data.filter((m) => m.group_id === undefined || m.group_id === gid), primed);
      primed = true;
    } catch (e) { /* network: the next tick retries */ } finally { if (loadingSeq === seq) loadingSeq = -1; }
  }
  // backup check: only when the live connection is down (or once a minute just in case), never while the tab is hidden
  function pollTick() {
    if (!room || room.local || document.hidden) return;
    if (Date.now() - lastPoll > (live ? 15000 : 3000)) loadHistory();
  }
  async function realtimeAuth() {
    try { const { data } = await sb.auth.getSession(); if (data && data.session) sb.realtime.setAuth(data.session.access_token); } catch (e) { /* ignore */ }
  }
  let roomGen = 0;
  async function subscribeRoom(g) {
    if (channel) { sb.removeChannel(channel); channel = null; }
    live = false;
    const gen = ++roomGen;
    await realtimeAuth();
    if (gen !== roomGen || !room || room.id !== g.id || channel) return;
    const ch = sb.channel('chat-' + g.id + '-' + gen);
    channel = ch;
    ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: 'group_id=eq.' + g.id }, (p) => {
        if (channel !== ch || !room || room.id !== g.id || !p.new || p.new.group_id !== g.id) return;
        addMsgs([p.new], true);
      })
      .subscribe((status) => {
        if (channel !== ch) return;
        const was = live;
        live = status === 'SUBSCRIBED';
        if (live && !was && primed) loadHistory();     // reconnected: pick up what we missed
      });
  }
  // a hidden tab gives its live connection back after a minute, and takes it again when you return
  document.addEventListener('visibilitychange', () => {
    clearTimeout(hiddenT);
    if (document.hidden) {
      hiddenT = setTimeout(() => { if (document.hidden && channel) { sb.removeChannel(channel); channel = null; live = false; } }, 60000);
    } else {
      if (room && !room.local && !channel) subscribeRoom(room);
      if (room && !room.local) loadHistory();
      if (me && sb) refresh();
    }
  });
  function openRoom(g) {
    primed = false; hideTransfer();
    closeRoom(true);
    openSeq++; roomOpenedAt = Date.now();
    room = g; msgs = []; seen = new Set();
    $('chatList').hidden = true; $('chatRoom').hidden = false; $('chatBack').hidden = false; $('chatErr').textContent = '';
    renderMembers();
    if (g.kind === 'bot') loadBrain();
    if (g.local) {
      if (g.kind === 'bot' && !g.msgs.length) localPush(g, { nick: t('bk_short'), body: t('bk_hello') });
      addMsgs(g.msgs);
    } else {
      renderMsgs(); loadHistory();
      subscribeRoom(g);
      roomPollT = setInterval(pollTick, 1000);
    }
    if (!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches)) setTimeout(() => $('chatInput').focus(), 50);
    badge();
  }
  function closeRoom(silent) {
    roomGen++; openSeq++;
    if (channel) { sb.removeChannel(channel); channel = null; }
    live = false;
    clearInterval(roomPollT); roomPollT = null;
    room = null;
    if (silent) return;
    $('chatRoom').hidden = true; $('chatList').hidden = false; $('chatBack').hidden = true; $('chatTitle').textContent = t('chats');
    renderList();
  }

  // ---------- send bar coins to someone in this chat ----------
  function hideTransfer() { const b = document.getElementById('transferBox'); if (b) { b.hidden = true; b.classList.remove('gm'); } }
  // ---------- invite this chat to a game: pick one, a room is made, the invite goes into the chat, the table opens ----------
  function showGamePick() {
    if (!room || room.local || !window.Games) return;
    const box = $('transferBox'), g = room;
    const row = mk('div', 'tr-row gm-row');
    for (const type of window.Games.TYPES) {
      const b = mk('button', 'btn', GT(type)); b.type = 'button'; b.dataset.game = type;
      b.addEventListener('click', async () => {
        row.querySelectorAll('button').forEach((x) => { x.disabled = true; });
        const e = await sendGameInvite(g, type);
        row.querySelectorAll('button').forEach((x) => { x.disabled = false; });
        if (e) { $('chatErr').textContent = t('c_' + e); return; }
        hideTransfer();
      });
      row.append(b);
    }
    const cancel = mk('button', 'btn ghost', '×'); cancel.type = 'button'; cancel.setAttribute('aria-label', 'Close'); cancel.addEventListener('click', hideTransfer); row.append(cancel);
    box.replaceChildren(mk('div', 'tr-have', GT('inv_which')), row, mk('div', 'tr-note', GT('fun')));
    box.classList.add('gm'); box.hidden = false;
  }
  const gamePayload = (g, type, code) => ({ p_group: g.id, p_body: window.Games.inviteBody(type, code), p_client: newId() });
  async function sendGameInvite(g, type) {
    if (!sb || !me || !g || g.local) return 'no_seat';
    const code = window.Games.newRoom(), args = gamePayload(g, type, code);
    try {
      const { data, error } = await sb.rpc('chat_send', args);
      if (error || !data) return 'send_fail';
      if (!data.ok) return data.error || 'send_fail';
      if (room && room.id === g.id) addMsgs([data.msg]);
    } catch (e) { return 'send_fail'; }
    window.Games.host(type, code);
    return null;
  }
  async function showTransfer() {
    if (!room || room.local) return;
    const box = $('transferBox');
    const sel = mk('select', 'tr-to');
    for (const m of others(room)) { const o = mk('option', '', m.nick); o.value = m.seat; sel.append(o); }
    const amt = mk('input', 'tr-amount'); amt.type = 'number'; amt.min = '1'; amt.step = '1'; amt.inputMode = 'numeric'; amt.placeholder = t('tr_amount');
    const send = mk('button', 'btn', t('tr_send')); send.type = 'button';
    const cancel = mk('button', 'btn ghost', '\u00d7'); cancel.type = 'button'; cancel.addEventListener('click', hideTransfer);
    const have = mk('div', 'tr-have', '');
    const note = mk('div', 'tr-note', t('tr_note'));
    const row = mk('div', 'tr-row'); row.append(sel, amt, send, cancel);
    box.replaceChildren(have, row, note);
    box.hidden = false;
    const { data } = await sb.rpc('my_points');
    have.textContent = t('tr_have', { n: fmt(Number(data || 0)) });
    send.addEventListener('click', async () => {
      const n = Math.floor(Number(amt.value));
      if (!(n > 0)) { $('chatErr').textContent = t('c_bad_amount'); return; }
      const nick = sel.options[sel.selectedIndex].textContent;
      if (!await PX.ask(t('tr_confirm', { n: fmt(n), nick }), { yes: t('tr_send'), no: t('stay') })) return;
      send.disabled = true;
      const { data: r, error } = await sb.rpc('transfer_points', { p_group: room.id, p_to: Number(sel.value), p_amount: n });
      send.disabled = false;
      if (error) { $('chatErr').textContent = error.message; return; }
      if (!r.ok) { $('chatErr').textContent = t('c_' + r.error); return; }
      $('chatErr').textContent = '';
      hideTransfer(); loadHistory();
      window.dispatchEvent(new CustomEvent('sh:points'));
    });
  }

  // ---------- local rooms: barkeep bot + demo guests ----------
  function localPush(g, m) {
    const msg = Object.assign({ id: localId++, seat: 0, created_at: new Date().toISOString() }, m);
    g.msgs.push(msg); g.last_id = msg.id;
    if (room === g) addMsgs([msg], true); else badge();
    return msg;
  }
  function has(text, words) { return words.some((w) => text.includes(w)); }
  function botAnswer(text) {
    const s = text.toLowerCase();
    if (has(s, ['пив', 'beer', 'налей', 'выпить', 'drink', 'пить'])) return t('bk_beer');
    if (has(s, ['когда', 'запуск', 'старт', 'launch', 'when', 'wen', 'дата', 'date'])) return t('bk_launch');
    if (has(s, ['адрес', 'контракт', ' ca', 'ca ', 'contract', 'address'])) return t('bk_ca');
    if (has(s, ['куп', 'buy', 'цена', 'price', 'pump'])) return t('bk_buy');
    if (has(s, ['регистр', 'мест', 'seat', 'register', 'кошел', 'wallet', 'войти', 'sign'])) return t('bk_seat');
    if (has(s, ['бот', 'bot', 'фейсконтрол', 'door', 'провер'])) return t('bk_bots');
    if (has(s, ['seed', 'сид', 'скам', 'scam', 'мошен', 'лс', 'dm'])) return t('bk_safety');
    if (has(s, ['музык', 'music', 'песн', 'song'])) return t('bk_music');
    if (has(s, ['кто ты', 'who are you', 'енот', 'raccoon', 'тебя зовут', 'your name'])) return t('bk_who');
    if (has(s, ['x.com', 'twitter', 'твит', 'ссылк', 'link'])) return t('bk_links');
    if (has(s, ['привет', 'здрав', 'hi', 'hello', 'hey', 'gm', 'хай', 'йо'])) return t('bk_hi');
    const pool = t('bk_misc');
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function demoAnswer() { const pool = t('demo_lines'); return pool[Math.floor(Math.random() * pool.length)]; }
  // ---------- what the barkeep says ----------
  // The built-in brain always answers first: safety, money and legal questions and the chat games stay with it.
  // Everything else goes to the real AI when it is switched on (CONFIG.aiBarkeep) and the guest has a seat.
  // His memory (jokes, games, site facts) is a big file, so it loads only when someone opens his chat.
  let aiPause = 0, brainLoad = null;
  function loadBrain() {
    if (window.BarkeepBrain) return Promise.resolve();
    brainLoad = brainLoad || new Promise((done) => {
      const s = document.createElement('script'); s.src = 'barkeep-brain.js?v=15';
      s.onload = done; s.onerror = () => { brainLoad = null; s.remove(); done(); };
      document.head.append(s);
    });
    return brainLoad;
  }
  async function barkeepReply(g, text) {
    await loadBrain();
    const own = window.BarkeepBrain ? BarkeepBrain.answer(text, lang, { nick: me ? me.nick : '', guests: total, music: !!(window.Music && Music.isOn()), hour: new Date().getHours() })
      : { text: botAnswer(text), pour: /пив|beer/i.test(text) };
    if (!CONFIG.aiBarkeep || !sb || !me || own.safe || Date.now() < aiPause) return own;
    const history = g.msgs.slice(-11, -1).map((m) => ({ role: m.mine ? 'user' : 'assistant', text: m.body }));
    try {
      const { data, error } = await Promise.race([
        sb.functions.invoke('raccoon', { body: { text, lang, history } }),
        new Promise((r) => setTimeout(() => r({ error: 'slow' }), 13000))
      ]);
      if (!error && data && data.text) return { text: data.text, pour: own.pour };
      aiPause = Date.now() + (data && data.skip ? 0 : 10 * 60000);   // off, over the limit or not answering: the built-in brain takes over for a while
    } catch (e) { aiPause = Date.now() + 60000; }
    return own;
  }
  function typingDots(g) {
    const d = mk('div', 'msg typing'); d.append(mk('i'), mk('i'), mk('i')); d.setAttribute('aria-hidden', 'true');
    if (room === g) { const box = $('chatMsgs'); box.append(d); box.scrollTop = box.scrollHeight; }
    return d;
  }
  function localSend(text) {
    const g = room;
    localPush(g, { nick: me ? me.nick : t('you'), body: text, mine: true });
    const delay = 700 + Math.random() * 900;
    const dots = typingDots(g);
    const ask = g.kind === 'bot' ? barkeepReply(g, text) : null;
    setTimeout(async () => {
      const r = await ask;
      dots.remove();
      if (g.kind === 'bot') {
        const a = r.text;
        localPush(g, { nick: t('bk_short'), body: a });
        const said = a.replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s+/g, ' ').trim();
        if (window.Bar && Bar.say) Bar.say(said.length > 110 ? said.slice(0, 108) + '…' : said, r.pour);
      } else localPush(g, { nick: g.nick, body: demoAnswer() });
    }, delay);
  }

  let sending = false, pendingSend = null, blurT = null;
  $('chatInput').addEventListener('focus', () => { clearTimeout(blurT); $('chatPanel').classList.add('tall'); });
  $('chatInput').addEventListener('blur', () => { blurT = setTimeout(() => $('chatPanel').classList.remove('tall'), 300); });
  if (window.visualViewport) {
    const kb = () => {
      const vv = window.visualViewport, k = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty('--kb', (k > 60 ? k : 0) + 'px');
      const box = $('chatMsgs'); if (box && document.activeElement === $('chatInput')) box.scrollTop = box.scrollHeight;
    };
    window.visualViewport.addEventListener('resize', kb); window.visualViewport.addEventListener('scroll', kb);
  }
  const newId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => { const r = Math.random() * 16 | 0; return (ch === 'x' ? r : (r & 3 | 8)).toString(16); }));
  $('chatForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('chatInput').value.trim();
    if (!text || !room) return;
    $('chatErr').textContent = '';
    if (room.local) { $('chatInput').value = ''; localSend(text); return; }
    if (sending) return;
    sending = true;
    const g = room;
    try {
      if (!pendingSend || pendingSend.text !== text || pendingSend.gid !== g.id) pendingSend = { text, gid: g.id, id: newId() };
      let q = sb.rpc('chat_send', { p_group: g.id, p_body: text, p_client: pendingSend.id });
      if (q.abortSignal && window.AbortSignal && AbortSignal.timeout) q = q.abortSignal(AbortSignal.timeout(15000));
      const { data, error } = await q;
      if (error) { $('chatErr').textContent = t('c_send_fail'); return; }
      if (!data.ok) { $('chatErr').textContent = t('c_' + data.error); return; }
      pendingSend = null;
      if ($('chatInput').value.trim() === text) $('chatInput').value = '';
      if (room && room.id === g.id) addMsgs([data.msg]);
    } finally { sending = false; }
  });

  // ---------- panel ----------
  function openPanel() { $('chatPanel').hidden = false; if (!room) { $('chatTitle').textContent = t('chats'); renderList(); } badge(); refresh(); }
  function closePanel() { $('chatPanel').hidden = true; closeRoom(true); $('chatRoom').hidden = true; $('chatList').hidden = false; $('chatBack').hidden = true; badge(); }
  $('chatBtn').addEventListener('click', () => { if ($('chatPanel').hidden) openPanel(); else closePanel(); });
  $('chatClose').addEventListener('click', closePanel);
  $('chatBack').addEventListener('click', () => closeRoom());

  if (sb) sb.auth.onAuthStateChange((_e, session) => { if (session) try { sb.realtime.setAuth(session.access_token); } catch (e) { /* ignore */ } });
  let meSeat;
  window.addEventListener('sh:me', () => {
    const seat = me ? me.seat : null;
    if (seat === meSeat) { badge(); return; }
    meSeat = seat;
    clearInterval(pollT); pollT = null;
    if (me && sb) { refresh(); startInbox(); pollT = setInterval(() => { if (!document.hidden) refresh(); }, 20000); }
    else { stopInbox(); lastAlertKeys = null; bumped.clear(); $('chatToast').hidden = true; inbox = { requests: [], groups: [] }; if (room && !room.local) closeRoom(); renderList(); }
    badge();
  });
  badge();

  return {
    rooms: () => inbox.groups,
    name,
    openBarkeep() { openPanel(); openRoom(BARKEEP); },
    demoInvite(g) {
      let r = locals.find((x) => x.id === 'demo-' + g.seat);
      const isNew = !r;
      if (!r) { r = { id: 'demo-' + g.seat, local: true, kind: 'demo', nick: g.nick, msgs: [], last_id: 0, last_read: 0 }; locals.push(r); }
      openPanel(); openRoom(r);
      if (isNew) {
        localPush(r, { seat: null, nick: g.nick, body: 'invited' });
        setTimeout(() => { localPush(r, { seat: null, nick: g.nick, body: 'joined' }); localPush(r, { nick: g.nick, body: demoAnswer() }); }, 1300);
      }
    },
    async invite(seat, group) {
      if (!sb || !me) return 'no_seat';
      const { data, error } = await sb.rpc('chat_invite', { p_to: seat, p_group: group });
      if (error) return 'bad_target';
      const target = data && (data.existing || data.group);
      if (data && data.ok && target) { // you already chat with this person (or they invited you): open that chat
        await refresh();
        const g = inbox.groups.find((x) => x.id === target);
        if (g) { openPanel(); openRoom(g); return 'opened'; }
        return 'exists';
      }
      return data && data.ok ? null : (data && data.error) || 'bad_target';
    },
    block: blockSeat,
    dmWith(seat) { return inbox.groups.find((g) => g.members.length === 2 && g.members.some((x) => x.seat === seat)) || null; },
    gameInvite(g) { openPanel(); openRoom(g); showGamePick(); },
    _game: { gamePayload, renderFake(list) { msgs = list; renderMsgs(); } }
  };
})();
