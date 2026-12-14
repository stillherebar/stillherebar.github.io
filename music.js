/* Still Here: the bar's jukebox.
   Our own tracks, composed and synthesized right here with the Web Audio API.
   No recordings, no samples, no third-party music: nobody else's rights are involved.
   Starts only when the visitor presses a button (browsers require a click for sound). */
(function () {
  'use strict';
  let ctx = null, master = null, filter = null, noiseBuf = null;
  let on = false, step = 0, nextTime = 0, timer = null, cur = 0;
  const listeners = [];

  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);  // MIDI note -> Hz

  // Every song: 8 bars of 16 steps. chords per bar, bass root per bar, melody [bar, step, midi, length].
  // drums: 'lofi' | 'brush' | 'four' | 'shuffle' | 'bossa'; lead: 'sine' | 'square' | 'vibes' | 'organ'
  const SONGS = [
    { id: 'lastcall', name: 'Last Call', bpm: 76, swing: 0.18, drums: 'lofi', lead: 'sine', cut: 2600,
      chords: [[57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [55, 59, 64, 65, 69], [48, 55, 59, 62, 64], [53, 57, 60, 64, 67], [52, 55, 59, 62, 67], [50, 57, 60, 64, 65], [52, 56, 59, 62, 68]],
      bass: [45, 38, 43, 36, 41, 40, 38, 40],
      melody: [[0, 2, 76, 3], [0, 6, 74, 2], [0, 8, 72, 6], [1, 4, 69, 2], [1, 6, 72, 2], [1, 8, 74, 6], [2, 2, 71, 3], [2, 6, 72, 2], [2, 8, 74, 4], [2, 13, 76, 3], [3, 4, 72, 10],
        [4, 2, 76, 3], [4, 6, 77, 2], [4, 8, 76, 4], [4, 12, 72, 4], [5, 4, 74, 2], [5, 6, 71, 2], [5, 8, 67, 6], [6, 2, 69, 2], [6, 4, 72, 2], [6, 6, 74, 4], [6, 12, 77, 3], [7, 2, 76, 3], [7, 6, 74, 2], [7, 8, 71, 8]] },
    { id: 'fourofour', name: '4:04 AM', bpm: 62, swing: 0.22, drums: 'brush', lead: 'vibes', cut: 2200,
      // Dm9 - G13 - Cmaj9 - A7b9 - Dm9 - Bb maj7 - Em7b5 - A7
      chords: [[50, 53, 57, 60, 64], [43, 53, 57, 59, 64], [48, 52, 55, 59, 62], [45, 49, 55, 58, 61], [50, 53, 57, 60, 64], [46, 50, 53, 57, 62], [52, 55, 58, 62, 65], [45, 49, 52, 55, 61]],
      bass: [38, 43, 36, 45, 38, 34, 40, 33],
      melody: [[0, 0, 69, 4], [0, 6, 72, 2], [0, 8, 74, 6], [1, 2, 71, 2], [1, 4, 69, 2], [1, 8, 67, 8], [2, 0, 71, 4], [2, 6, 72, 2], [2, 8, 76, 6], [3, 4, 73, 4], [3, 10, 70, 6],
        [4, 0, 69, 4], [4, 6, 72, 2], [4, 8, 77, 6], [5, 2, 74, 2], [5, 4, 72, 2], [5, 8, 69, 8], [6, 0, 70, 4], [6, 6, 69, 2], [6, 8, 67, 4], [6, 12, 65, 4], [7, 0, 64, 6], [7, 8, 61, 8]] },
    { id: 'neonrain', name: 'Neon Rain', bpm: 100, swing: 0, drums: 'four', lead: 'square', cut: 3200,
      // Em - C - G - D (and a darker turn)
      chords: [[52, 55, 59, 64], [48, 52, 55, 60], [55, 59, 62, 67], [50, 54, 57, 62], [52, 55, 59, 64], [48, 52, 55, 60], [45, 48, 52, 57], [47, 51, 54, 59]],
      bass: [40, 36, 43, 38, 40, 36, 33, 35], eighths: true,
      melody: [[0, 0, 71, 2], [0, 2, 74, 2], [0, 4, 76, 6], [0, 12, 74, 2], [0, 14, 71, 2], [1, 0, 72, 6], [1, 8, 67, 8], [2, 0, 74, 2], [2, 2, 76, 2], [2, 4, 79, 6], [2, 12, 78, 4], [3, 0, 74, 12],
        [4, 0, 71, 2], [4, 2, 74, 2], [4, 4, 76, 6], [4, 12, 79, 4], [5, 0, 76, 4], [5, 4, 74, 4], [5, 8, 72, 8], [6, 0, 69, 4], [6, 4, 72, 4], [6, 8, 76, 8], [7, 0, 75, 6], [7, 8, 71, 8]] },
    { id: 'redcandles', name: 'Red Candles Blues', bpm: 84, swing: 0.32, drums: 'shuffle', lead: 'organ', cut: 2400,
      // a 12-bar blues squeezed into 8: A7 D7 A7 A7 D7 D7 E7 A7
      chords: [[57, 61, 64, 67], [50, 54, 57, 60], [57, 61, 64, 67], [57, 61, 64, 67], [50, 54, 57, 60], [50, 54, 57, 60], [52, 56, 59, 62], [57, 61, 64, 67]],
      bass: [45, 38, 45, 45, 38, 38, 40, 45], walk: true,
      melody: [[0, 2, 72, 2], [0, 4, 69, 4], [0, 10, 67, 2], [0, 12, 69, 4], [1, 2, 72, 2], [1, 4, 74, 2], [1, 6, 72, 6], [2, 4, 76, 2], [2, 6, 75, 2], [2, 8, 76, 4], [2, 12, 72, 4], [3, 0, 69, 12],
        [4, 2, 74, 2], [4, 4, 72, 4], [4, 10, 69, 2], [4, 12, 72, 4], [5, 4, 69, 2], [5, 6, 67, 2], [5, 8, 64, 8], [6, 0, 71, 4], [6, 4, 74, 4], [6, 8, 76, 8], [7, 2, 72, 2], [7, 4, 69, 10]] },
    { id: 'stillhere', name: 'Still Here (bossa)', bpm: 90, swing: 0.06, drums: 'bossa', lead: 'vibes', cut: 2800,
      // Cmaj7 - Am7 - Dm7 - G7 - Em7 - A7 - Dm7 - G7
      chords: [[48, 52, 55, 59, 64], [45, 52, 55, 60, 64], [50, 53, 57, 60, 65], [43, 53, 57, 59, 62], [52, 55, 59, 62, 67], [45, 49, 55, 57, 64], [50, 53, 57, 60, 65], [43, 53, 57, 59, 62]],
      bass: [36, 45, 38, 43, 40, 45, 38, 43], bossa: true,
      melody: [[0, 0, 76, 3], [0, 3, 74, 3], [0, 6, 72, 2], [0, 8, 71, 6], [1, 0, 72, 3], [1, 3, 69, 3], [1, 6, 67, 10], [2, 0, 69, 3], [2, 3, 72, 3], [2, 6, 77, 6], [3, 0, 76, 3], [3, 3, 74, 3], [3, 6, 71, 10],
        [4, 0, 74, 3], [4, 3, 76, 3], [4, 6, 79, 6], [5, 0, 77, 3], [5, 3, 76, 3], [5, 6, 73, 10], [6, 0, 74, 3], [6, 3, 72, 3], [6, 6, 69, 6], [7, 0, 71, 3], [7, 3, 74, 3], [7, 6, 72, 10]] }
  ];
  const song = () => SONGS[cur];
  const STEP = () => 60 / song().bpm / 4;

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = song().cut; filter.Q.value = 0.4;
    filter.connect(master); master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // soft vinyl crackle in the background
    const cb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), cd = cb.getChannelData(0);
    for (let i = 0; i < cd.length; i++) cd[i] = Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.8 : (Math.random() * 2 - 1) * 0.012;
    const crackle = ctx.createBufferSource(); crackle.buffer = cb; crackle.loop = true;
    const cg = ctx.createGain(); cg.gain.value = 0.35; crackle.connect(cg); cg.connect(filter); crackle.start();
  }
  function env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function osc(type, f, t, dur, a, vol, det) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f; if (det) o.detune.value = det;
    env(g, t, a, vol, dur); o.connect(g); g.connect(filter); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function keys(midi, t, dur, vol) { // warm electric-piano-like tone
    for (const [type, mul, v, det] of [['sine', 1, 1, 0], ['triangle', 1, 0.35, 4], ['sine', 2, 0.12, -3]]) osc(type, hz(midi) * mul, t, dur, 0.015, vol * v, det);
  }
  function bass(midi, t, dur) { osc('triangle', hz(midi), t, dur, 0.01, 0.22); }
  function lead(midi, t, dur) {
    const kind = song().lead;
    if (kind === 'square') { osc('square', hz(midi), t, dur, 0.01, 0.028); osc('square', hz(midi), t, dur, 0.01, 0.018, 9); return; }
    if (kind === 'vibes') { osc('sine', hz(midi), t, Math.max(dur, 0.6), 0.005, 0.08); osc('sine', hz(midi) * 4, t, 0.25, 0.003, 0.012); return; }
    if (kind === 'organ') { for (const [m, v] of [[1, 0.05], [2, 0.03], [3, 0.012]]) osc('sine', hz(midi) * m, t, dur, 0.02, v); return; }
    const o = osc('sine', hz(midi), t, dur, 0.04, 0.07), lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 5; lg.gain.value = 3; lfo.connect(lg); lg.connect(o.detune); lfo.start(t); lfo.stop(t + dur + 0.05);
  }
  function kick(t, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    env(g, t, 0.005, vol || 0.55, 0.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.35);
  }
  function noise(t, type, freq, vol, dur) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    env(g, t, 0.003, vol, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function drums(kind, s, bar, tt) {
    if (kind === 'lofi') {
      if (s === 0 || s === 9 || (s === 11 && bar % 2)) kick(tt);
      if (s === 4 || s === 12) noise(tt, 'bandpass', 1700, 0.16, 0.14);
      if (s % 2 === 0) noise(tt, 'highpass', 7500, s % 4 === 0 ? 0.035 : 0.022, 0.035);
    } else if (kind === 'brush') {
      if (s % 4 === 0) noise(tt, 'bandpass', 3200, 0.05, 0.22);           // brushes sweep on the beat
      if (s === 6 || s === 14) noise(tt, 'highpass', 6000, 0.03, 0.05);
      if (s === 0 && bar % 2 === 0) kick(tt, 0.3);
    } else if (kind === 'four') {
      if (s % 4 === 0) kick(tt, 0.5);
      if (s === 4 || s === 12) noise(tt, 'bandpass', 1900, 0.18, 0.18);
      if (s % 2 === 1) noise(tt, 'highpass', 8000, 0.03, 0.03);
    } else if (kind === 'shuffle') {
      if (s === 0 || s === 8) kick(tt, 0.45);
      if (s === 4 || s === 12) noise(tt, 'bandpass', 1600, 0.15, 0.15);
      if (s % 2 === 0) noise(tt, 'highpass', 7000, 0.028, 0.04);
    } else if (kind === 'bossa') {
      if (s === 0 || s === 6 || s === 8 || s === 14) kick(tt, 0.32);
      if ([0, 3, 6, 10, 12].includes(s)) noise(tt, 'bandpass', 2600, 0.07, 0.04);   // rimshot clave
      if (s % 2 === 0) noise(tt, 'highpass', 8500, 0.02, 0.03);
    }
  }
  function schedule(i, t) {
    const S = song(), st = STEP(), bar = Math.floor(i / 16), s = i % 16, root = S.bass[bar];
    const tt = t + (s % 2 ? st * S.swing : 0);
    if (S.bossa) { if ([0, 3, 6, 10, 12].includes(s)) for (const n of S.chords[bar].slice(1)) keys(n, tt, st * 2, 0.03); }
    else {
      if (s === 0) for (const n of S.chords[bar]) keys(n, tt, st * 14, 0.045);
      if (s === 10) for (const n of S.chords[bar].slice(1, 4)) keys(n + 12, tt, st * 3, 0.018);
    }
    if (S.eighths) { if (s % 2 === 0) bass(root + (s % 8 === 6 ? 12 : 0), tt, st * 1.6); }
    else if (S.walk) { if (s % 4 === 0) bass(root + [0, 4, 7, 9][s / 4], tt, st * 3.5); }
    else if (S.bossa) { if (s === 0) bass(root, tt, st * 5); if (s === 6) bass(root + 7, tt, st * 2); if (s === 8) bass(root + 7, tt, st * 5); }
    else { if (s === 0) bass(root, tt, st * 6); if (s === 7) bass(root + 7, tt, st * 2); if (s === 10) bass(root, tt, st * 5); }
    drums(S.drums, s, bar, tt);
    for (const [b, ms, n, len] of S.melody) if (b === bar && ms === s) lead(n, tt, st * len);
  }
  function tick() {
    while (nextTime < ctx.currentTime + 0.15) {
      schedule(step, nextTime);
      nextTime += STEP(); step = (step + 1) % 128;
    }
  }
  function start() {
    if (!ctx) setup();
    ctx.resume();
    nextTime = ctx.currentTime + 0.08;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.2);
    clearInterval(timer); timer = setInterval(tick, 40); tick();
  }
  function stop() {
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
    clearInterval(timer); timer = null;
    setTimeout(() => { if (!on && ctx) ctx.suspend(); }, 500);
  }
  const emit = () => listeners.forEach((f) => { try { f(); } catch (e) { /* ignore */ } });
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

  window.Music = {
    toggle() { on = !on; if (on) start(); else stop(); emit(); return on; },
    isOn: () => on,
    songs: () => SONGS.map((s) => ({ id: s.id, name: s.name })),
    current: () => cur,
    bpm: () => song().bpm,
    play(i) {               // pick a track on the jukebox: starts it from the top
      cur = ((i % SONGS.length) + SONGS.length) % SONGS.length; step = 0;
      if (filter) filter.frequency.setValueAtTime(song().cut, ctx.currentTime);
      if (on) { nextTime = ctx.currentTime + 0.1; } else { on = true; start(); }
      emit();
    },
    onChange(f) { listeners.push(f); }
  };
})();
