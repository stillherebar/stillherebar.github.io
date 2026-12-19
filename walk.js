/* Still Here: walking by hand, seen by everybody. A click or tap on the floor (or on a seat), the arrows or WASD move your own person.
   The bar itself (bar.js) runs on the shared clock and needs no network; only the steps of people who lead themselves travel here,
   over one Supabase Realtime channel per floor: 'w' = an order (repeated now and then), 'free' = back to wandering, 'who' = a newcomer asks, the leaders answer.
   Orders carry only a seat number, two points and a time: no names, no text, no wallets. */
(function () {
  'use strict';
  const NET = () => (typeof sb !== 'undefined' && sb ? sb : null);
  const REST = 5 * 60e3, BEAT = 15e3, LOST = 40e3;           // after 5 quiet minutes a guest wanders by himself again; a leader is heard every 15 s, and let go after 40 s of silence
  let ch = null, up = false, onFloor = 0, last = null, restT = 0, againW = [], hideT = 0, backT = 0, tries = 0;
  const heard = new Map();                                    // seat -> { m: last order, at: when we heard of him }
  // No presence here on purpose: the server closes a channel that updates presence often, and then nobody sees anybody.

  const send = (event, payload) => { if (ch && up) ch.send({ type: 'broadcast', event, payload }).catch(() => {}); };
  function mine(m) { // my own step, already shown on this screen
    last = m; send('w', m);
    for (const x of againW) clearTimeout(x); againW = [350, 1300].map((ms) => setTimeout(() => { if (last === m) send('w', m); }, ms));      // told twice more: a lost one must not leave him in the wrong place
    clearTimeout(restT); restT = setTimeout(rest, REST);
  }
  function rest() { if (!last) return; const t = Bar.clock(), s = last.s; last = null; send('free', { s, t }); Bar.unwalk(s, t); }
  function take(m) { if (!m || typeof m.s !== 'number') return; const h = heard.get(m.s); if (h && m.t < h.m.t) return; if (Bar.walk(m)) heard.set(m.s, { m, at: Date.now() }); else if (h) h.at = Date.now(); }
  function beat() { // every 15 seconds: I am still here; and who is not any more?
    if (last) send('w', last);
    for (const [s, h] of heard) if (Date.now() - h.at > LOST) { heard.delete(s); if (!last || last.s !== s) Bar.unwalk(s); }
  }
  function leave() { const c = ch; ch = null; up = false; clearTimeout(backT); if (c) try { NET().removeChannel(c); } catch (e) { /* ignore */ } }
  function again() { clearTimeout(backT); backT = setTimeout(join, Math.min(30e3, 1500 * 2 ** Math.min(4, tries++)) + Math.random() * 800); }       // the line broke: come back by itself
  function join() {
    const c = NET(); if (!c || document.hidden) return;
    leave(); if (onFloor !== floor) heard.clear(); onFloor = floor;
    const n = ch = c.channel('bar-floor-' + floor, { config: { broadcast: { self: false, ack: false } } });
    n.on('broadcast', { event: 'w' }, ({ payload }) => { if (n === ch) take(payload); });
    n.on('broadcast', { event: 'free' }, ({ payload: m }) => { if (n === ch && m && typeof m.s === 'number' && typeof m.t === 'number') { heard.delete(m.s); if (!last || last.s !== m.s) Bar.unwalk(m.s, m.t); } });
    n.on('broadcast', { event: 'who' }, () => { if (n === ch && last) setTimeout(() => send('w', last), Math.random() * 400); });                  // somebody new asks who walks by hand
    n.subscribe((s) => { if (n !== ch) return; if (s === 'SUBSCRIBED') { up = true; tries = 0; send('who', { n: 1 }); if (last) send('w', last); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') { up = false; again(); } });
  }
  function guests() { // called after every refresh of the guest list
    if (last && (!me || me.seat !== last.s)) { last = null; clearTimeout(restT); }
    if (!ch || onFloor !== floor) join(); else for (const h of heard.values()) Bar.walk(h.m);
  }
  setInterval(beat, BEAT);
  window.addEventListener('pagehide', () => { if (last) send('free', { s: last.s, t: Bar.clock() }); });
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
  window.addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) Bar.key(k, false); }, true);
  window.addEventListener('blur', () => Bar.keysOff());

  window.Walk = { mine, guests, _state: () => ({ up, onFloor, last, led: [...heard.keys()] }) };
  guests();
})();
