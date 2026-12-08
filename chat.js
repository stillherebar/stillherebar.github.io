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
  document.addEventListener('pointerdown', () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { /* no audio */ } });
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
  function renderSnd() { $('chatSnd').textContent = soundOn() ? '\u{1F514}' : '\u{1F515}'; $('chatSnd').title = soundOn() ? t('snd_on') : t('snd_off'); }
  $('chatSnd').addEventListener('click', () => { localStorage.setItem('sh_chat_snd', soundOn() ? 'off' : 'on'); renderSnd(); if (soundOn()) ping(); });
  renderSnd();
  const baseTitle = document.title;
  // ---------- live notifications: requests to me and messages in my chats ----------
  let inboxCh = null, toastT = null;
  function toast(text, onOpen) {
    const box = $('chatToast');
    box.replaceChildren();
    const span = document.createElement('span'); span.textContent = text;
    const open = document.createElement('button'); open.type = 'button'; open.className = 'btn'; open.textContent = t('toast_open');
    open.addEventListener('click', () => { box.hidden = true; onOpen(); });
    const x = document.createElement('button'); x.type = 'button'; x.className = 'close'; x.textContent = '\u00d7';
    x.addEventListener('click', () => { box.hidden = true; });
    box.append(span, open, x);
    box.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { box.hidden = true; }, 9000);
  }
  async function startInbox() {
    stopInbox();
    if (!sb || !me) return;
    await realtimeAuth();
    if (!me) return;
    inboxCh = sb.channel('inbox-' + me.seat)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_requests', filter: 'to_seat=eq.' + me.seat }, async () => {
        await refresh();
        const r = inbox.requests[inbox.requests.length - 1];
        if (r) toast(t('toast_req', { nick: r.from_nick }), () => { openPanel(); });
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, async (p) => {
        const m = p.new || {};
        if (room && room.id === m.group_id) return;                 // the open chat handles its own messages
        if (m.seat == null || m.seat === me.seat) { if (m.seat == null) refresh(); return; }
        await refresh();                                            // refresh() also plays the ding for new unread
        const g = inbox.groups.find((x) => x.id === m.group_id);
        if (g) toast(t('toast_msg', { nick: m.nick }), () => { openPanel(); openRoom(g); });
      })
      .subscribe();
  }
  function stopInbox() { if (inboxCh) { sb.removeChannel(inboxCh); inboxCh = null; } }
  const unread = (g) => g.last_id && g.last_id > g.last_read && !(room && room.id === g.id);
  const allRooms = () => locals.concat(inbox.groups);

  async function refresh() {
    if (!sb || !me) { renderList(); badge(); return; }
    const { data } = await sb.rpc('chat_inbox');
    if (data) inbox = { requests: data.requests || [], groups: data.groups || [] };
    if (room && !room.local) { const g = inbox.groups.find((x) => x.id === room.id); if (g) { room = g; renderMembers(); } else closeRoom(); }
    const keys = inbox.requests.map((r) => 'r' + r.id).concat(inbox.groups.filter(unread).map((g) => 'g' + g.id + ':' + g.last_id));
    if (lastAlertKeys && keys.some((k) => !lastAlertKeys.includes(k))) ping();
    lastAlertKeys = keys;
    renderList(); badge();
  }
  function badge() {
    const n = inbox.requests.length + allRooms().filter(unread).length;
    $('chatBadge').textContent = n ? String(n) : '';
    document.title = (n ? '(' + n + ') ' : '') + baseTitle;
    $('chatBtn').hidden = !$('chatPanel').hidden;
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
        [yes, no, blk].forEach((b) => { b.type = 'button'; });
        yes.addEventListener('click', () => answer(r.id, true));
        no.addEventListener('click', () => answer(r.id, false));
        blk.addEventListener('click', async () => { await block(r.from_seat); refresh(); });
        row.append(yes, no, blk); box.append(row); kids.push(box);
      }
    }
    kids.push(mk('h4', '', t('ch_your')));
    for (const g of allRooms()) {
      const b = mk('button', 'room-item'); b.type = 'button';
      b.append(mk('span', '', g.local ? name(g) : name(g) + ' (' + g.members.length + '/10)'));
      if (unread(g)) b.append(mk('b', '', '•'));
      b.addEventListener('click', () => openRoom(g));
      kids.push(b);
    }
    if (!inbox.groups.length) kids.push(mk('p', 'chat-empty', me ? t('ch_empty') : t('ch_empty_guest')));
    $('chatList').replaceChildren(...kids);
  }
  async function answer(id, yes) {
    const { data } = await sb.rpc('chat_answer', { p_req: id, p_accept: yes });
    await refresh();
    if (yes && data && data.ok && data.group) { const g = inbox.groups.find((x) => x.id === data.group); if (g) openRoom(g); }
  }

  // ---------- room ----------
  function renderMembers() {
    if (!room) return;
    $('chatTitle').textContent = name(room);
    const box = $('chatMembers');
    if (room.local) { box.replaceChildren(mk('span', '', room.kind === 'bot' ? t('bk_note') : t('demo_note'))); return; }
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
      if (!confirm(t('ch_leave_q'))) return;
      await sb.rpc('chat_leave', { p_group: room.id }); closeRoom(); refresh();
    });
    if (others(room).length) {
      const tr = mk('button', 'chip tr-btn', '\u{1FA99} ' + t('tr_btn')); tr.type = 'button';
      tr.addEventListener('click', () => ($('transferBox').hidden ? showTransfer() : hideTransfer()));
      kids.push(tr);
    }
    kids.push(leave);
    box.replaceChildren(...kids);
  }
  function fmtTime(s) { return new Date(s).toLocaleTimeString(ru() ? 'ru-RU' : 'en-US', { hour: '2-digit', minute: '2-digit' }); }
  function renderMsgs() {
    const box = $('chatMsgs');
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    box.replaceChildren(...msgs.map((m) => {
      if (m.seat == null) {
        if (String(m.body).startsWith('transfer|')) { const [, n, to] = String(m.body).split('|'); return mk('div', 'msg sys transfer', t('ch_transfer', { nick: m.nick, to, n: fmt(Number(n)) })); }
        return mk('div', 'msg sys', t('ch_' + m.body, { nick: m.nick }));
      }
      const d = mk('div', 'msg' + (m.mine || (me && m.seat === me.seat) ? ' mine' : '') + (m.typing ? ' typing' : ''));
      const who = mk('div', 'who', m.nick); who.append(mk('span', 'when', fmtTime(m.created_at)));
      d.append(who, mk('div', '', m.body));
      return d;
    }));
    if (atBottom || msgs.length < 3) box.scrollTop = box.scrollHeight;
  }
  function addMsgs(list, live) {
    let added = false, fromOthers = false;
    for (const m of list) if (!seen.has(m.id)) { seen.add(m.id); msgs.push(m); added = true; if (!m.mine && !(me && m.seat === me.seat)) fromOthers = true; }
    if (!added) return;
    if (live && fromOthers) ping();
    msgs.sort((a, b) => a.id - b.id);
    if (msgs.length > 200) msgs = msgs.slice(-200);
    renderMsgs();
    const lastId = msgs[msgs.length - 1].id;
    if (room) { room.last_read = lastId; if (!room.local) sb.rpc('chat_read', { p_group: room.id, p_last: lastId }); }
  }
  let live = false, lastPoll = 0, hiddenT = null;
  const lastMsgId = () => msgs.reduce((m, x) => (x.id > m ? x.id : m), 0);
  async function loadHistory() {
    if (!room || room.local) return;
    const after = primed ? lastMsgId() : 0;          // first time: last 80 messages; then only the new ones
    lastPoll = Date.now();
    const { data } = await sb.rpc('chat_history', { p_group: room.id, p_after: after });
    if (data) addMsgs(data, primed);
    primed = true;
  }
  // backup check: only when the live connection is down (or once a minute just in case), never while the tab is hidden
  function pollTick() {
    if (!room || room.local || document.hidden) return;
    if (Date.now() - lastPoll > (live ? 5000 : 3000)) loadHistory();
  }
  async function realtimeAuth() {
    try { const { data } = await sb.auth.getSession(); if (data && data.session) sb.realtime.setAuth(data.session.access_token); } catch (e) { /* ignore */ }
  }
  async function subscribeRoom(g) {
    live = false;
    await realtimeAuth();
    if (room !== g) return;
    channel = sb.channel('chat-' + g.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: 'group_id=eq.' + g.id }, (p) => addMsgs([p.new], true))
      .subscribe((status) => {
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
    room = g; msgs = []; seen = new Set();
    $('chatList').hidden = true; $('chatRoom').hidden = false; $('chatBack').hidden = false; $('chatErr').textContent = '';
    renderMembers();
    if (g.local) {
      if (g.kind === 'bot' && !g.msgs.length) localPush(g, { nick: t('bk_short'), body: t('bk_hello') });
      addMsgs(g.msgs);
    } else {
      renderMsgs(); loadHistory();
      subscribeRoom(g);
      roomPollT = setInterval(pollTick, 1000);
    }
    setTimeout(() => $('chatInput').focus(), 50);
    badge();
  }
  function closeRoom(silent) {
    if (channel) { sb.removeChannel(channel); channel = null; }
    live = false;
    clearInterval(roomPollT); roomPollT = null;
    room = null;
    if (silent) return;
    $('chatRoom').hidden = true; $('chatList').hidden = false; $('chatBack').hidden = true; $('chatTitle').textContent = t('chats');
    renderList();
  }

  // ---------- send bar coins to someone in this chat ----------
  function hideTransfer() { const b = document.getElementById('transferBox'); if (b) b.hidden = true; }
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
      if (!confirm(t('tr_confirm', { n: fmt(n), nick }))) return;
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
  function localSend(text) {
    const g = room;
    localPush(g, { nick: me ? me.nick : t('you'), body: text, mine: true });
    const delay = 700 + Math.random() * 900;
    setTimeout(() => {
      if (g.kind === 'bot') {
        const r = window.BarkeepBrain ? BarkeepBrain.answer(text, lang) : { text: botAnswer(text), pour: /пив|beer/i.test(text) };
        const a = r.text;
        localPush(g, { nick: t('bk_short'), body: a });
        if (window.Bar && Bar.say) Bar.say(a.length > 34 ? a.slice(0, 32) + '…' : a, r.pour);
      } else localPush(g, { nick: g.nick, body: demoAnswer() });
    }, delay);
  }

  $('chatForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('chatInput').value.trim();
    if (!text || !room) return;
    $('chatErr').textContent = '';
    if (room.local) { $('chatInput').value = ''; localSend(text); return; }
    const { data, error } = await sb.rpc('chat_send', { p_group: room.id, p_body: text });
    if (error) { $('chatErr').textContent = error.message; return; }
    if (!data.ok) { $('chatErr').textContent = t('c_' + data.error); return; }
    $('chatInput').value = '';
    addMsgs([data.msg]);
  });

  // ---------- panel ----------
  function openPanel() { $('chatPanel').hidden = false; if (!room) { $('chatTitle').textContent = t('chats'); renderList(); } badge(); refresh(); }
  function closePanel() { $('chatPanel').hidden = true; closeRoom(true); $('chatRoom').hidden = true; $('chatList').hidden = false; $('chatBack').hidden = true; badge(); }
  $('chatBtn').addEventListener('click', openPanel);
  $('chatClose').addEventListener('click', closePanel);
  $('chatBack').addEventListener('click', () => closeRoom());

  if (sb) sb.auth.onAuthStateChange((_e, session) => { if (session) try { sb.realtime.setAuth(session.access_token); } catch (e) { /* ignore */ } });
  window.addEventListener('sh:me', () => {
    clearInterval(pollT); pollT = null;
    if (me && sb) { refresh(); startInbox(); pollT = setInterval(() => { if (!document.hidden) refresh(); }, 20000); }
    else { stopInbox(); inbox = { requests: [], groups: [] }; if (room && !room.local) closeRoom(); renderList(); }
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
    async block(seat) {
      if (!sb || !me) return 'no_seat';
      const { data, error } = await sb.rpc('chat_block', { p_seat: seat });
      if (error) return 'bad_target';
      return data && data.ok ? null : (data && data.error) || 'bad_target';
    }
  };
})();
