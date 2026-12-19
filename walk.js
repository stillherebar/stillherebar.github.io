/* Still Here: walking by hand, seen by everybody. A click or tap on the floor (or on a seat), the arrows or WASD move your own person.
   The bar itself (bar.js) runs on the shared clock and needs no network; only the steps of people who lead themselves travel here,
   over one Supabase Realtime channel per floor: 'w' = an order, 'free' = back to wandering. Presence keeps the last order for whoever comes later.
   Orders carry only a seat number, two points and a time: no names, no text, no wallets. */
(function () {
  'use strict';
  const NET = () => (typeof sb !== 'undefined' && sb ? sb : null);
  const CID = Math.random().toString(36).slice(2, 12), REST = 5 * 60e3;       // after 5 quiet minutes a guest wanders by himself again
  let ch = null, up = false, onFloor = 0, last = null, trackT = 0, restT = 0, againT = 0, hideT = 0, led = new Set();
  const heard = new Map();                                    // orders that came by broadcast a moment ago: presence is a little slower

  const send = (event, payload) => { if (ch && up) ch.send({ type: 'broadcast', event, payload }).catch(() => {}); };
  const track = () => { clearTimeout(trackT); trackT = 0; if (!ch || !up) return; (last ? ch.track({ cid: CID, m: last }) : ch.track({ cid: CID })).catch(() => {}); };
  function mine(m) { // my own step, already shown on this screen
    last = m; send('w', m);
    clearTimeout(trackT); trackT = setTimeout(track, 600);
    clearTimeout(restT); restT = setTimeout(rest, REST);
  }
  function rest() { if (!last) return; const t = Bar.clock(), s = last.s; last = null; send('free', { s, t }); Bar.unwalk(s, t); track(); }

  function sync() { // who leads himself right now, from presence
    if (!ch) return;
    const best = new Map(), ps = ch.presenceState();
    for (const k in ps) for (const p of ps[k] || []) { const m = p && p.m; if (m && typeof m.s === 'number' && (!best.has(m.s) || best.get(m.s).t < m.t)) best.set(m.s, m); }
    for (const [s, h] of heard) { if (Date.now() - h.at > 6000) heard.delete(s); else if (!best.has(s) || best.get(s).t < h.m.t) best.set(s, h.m); }
    clearTimeout(againT); if (heard.size) againT = setTimeout(sync, 6500);       // look again when they have had time to show up in presence
    if (last) best.set(last.s, best.has(last.s) && best.get(last.s).t > last.t ? best.get(last.s) : last);
    for (const m of best.values()) Bar.walk(m);
    for (const s of led) if (!best.has(s)) Bar.unwalk(s);
    led = new Set(best.keys());
  }
  function leave() { const c = ch; ch = null; up = false; led = new Set(); if (c) try { NET().removeChannel(c); } catch (e) { /* ignore */ } }
  function join() {
    const c = NET(); if (!c || document.hidden) return;
    leave(); onFloor = floor;
    const n = ch = c.channel('bar-floor-' + floor, { config: { broadcast: { self: false, ack: false }, presence: { key: CID } } });
    n.on('broadcast', { event: 'w' }, ({ payload: m }) => { if (n === ch && m && Bar.walk(m)) { led.add(m.s); heard.set(m.s, { m, at: Date.now() }); } });
    n.on('broadcast', { event: 'free' }, ({ payload: m }) => { if (n === ch && m && typeof m.s === 'number' && typeof m.t === 'number') { led.delete(m.s); heard.delete(m.s); Bar.unwalk(m.s, m.t); } });
    n.on('presence', { event: 'sync' }, () => { if (n === ch) sync(); });
    n.subscribe((s) => { if (n !== ch) return; if (s === 'SUBSCRIBED') { up = true; track(); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') up = false; });
  }
  function guests() { if (last && (!me || me.seat !== last.s)) { last = null; clearTimeout(restT); } if (!ch || onFloor !== floor) join(); else if (ch) sync(); }       // called after every refresh of the guest list
  document.addEventListener('visibilitychange', () => {
    clearTimeout(hideT);
    if (document.hidden) { Bar.keysOff(); if (!last) hideT = setTimeout(leave, 60e3); } else if (!ch) join();
  });

  // ---------- the shared clock: a right device clock is better than any answer from far away; a wrong one is corrected by the site's own ----------
  (async () => {
    try {
      const t0 = Date.now(), r = await fetch(location.pathname + '?clock=' + t0, { method: 'HEAD', cache: 'no-store' }), t1 = Date.now(), d = Date.parse(r.headers.get('date'));
      if (!d) return; const off = d + 500 + (t1 - t0) / 2 - t1; if (Math.abs(off) > 2000) Bar.setClock(off);
    } catch (e) { /* offline: the device clock stays */ }
  })();

  // ---------- keys, in the full screen room ----------
  const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '');
  window.addEventListener('keydown', (e) => {
    const k = KEYS[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey || typing(e) || !Bar.isFull() || !Bar.hasMe() || document.querySelector('.modal:not([hidden])')) return;
    e.preventDefault(); Bar.key(k, true); const c = document.getElementById('personCard'); if (c) c.hidden = true;
  });
  window.addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) Bar.key(k, false); });
  window.addEventListener('blur', () => Bar.keysOff());

  window.Walk = { mine, guests, _state: () => ({ up, onFloor, last, led: [...led] }) };
  guests();
})();
