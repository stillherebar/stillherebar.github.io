/* Still Here: background music for the bar.
   Our own lo-fi loop, composed and synthesized right here with the Web Audio API.
   No recordings, no samples, no third-party music: nobody else's rights are involved.
   Starts only when the visitor presses the music button (browsers require a click for sound). */
(function () {
  'use strict';
  const BPM = 76, STEP = 60 / BPM / 4;           // 16th notes
  const BARS = 8, STEPS = BARS * 16;
  let ctx = null, master = null, filter = null, noiseBuf = null, crackle = null;
  let on = false, step = 0, nextTime = 0, timer = null;

  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);  // MIDI note -> Hz
  // Am9 - Dm9 - G13 - Cmaj9 - Fmaj7 - Em7 - Dm9 - E7 (sus feel)
  const CHORDS = [
    [57, 60, 64, 67, 71], [50, 57, 60, 64, 65], [55, 59, 64, 65, 69], [48, 55, 59, 62, 64],
    [53, 57, 60, 64, 67], [52, 55, 59, 62, 67], [50, 57, 60, 64, 65], [52, 56, 59, 62, 68]
  ];
  const BASS = [45, 38, 43, 36, 41, 40, 38, 40];
  // a gentle melody: [bar, step, midi, length in steps]
  const MELODY = [
    [0, 2, 76, 3], [0, 6, 74, 2], [0, 8, 72, 6], [1, 4, 69, 2], [1, 6, 72, 2], [1, 8, 74, 6],
    [2, 2, 71, 3], [2, 6, 72, 2], [2, 8, 74, 4], [2, 13, 76, 3], [3, 4, 72, 10],
    [4, 2, 76, 3], [4, 6, 77, 2], [4, 8, 76, 4], [4, 12, 72, 4], [5, 4, 74, 2], [5, 6, 71, 2], [5, 8, 67, 6],
    [6, 2, 69, 2], [6, 4, 72, 2], [6, 6, 74, 4], [6, 12, 77, 3], [7, 2, 76, 3], [7, 6, 74, 2], [7, 8, 71, 8]
  ];

  function setup() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 2600; filter.Q.value = 0.4;
    filter.connect(master); master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // soft vinyl crackle in the background
    const cb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), cd = cb.getChannelData(0);
    for (let i = 0; i < cd.length; i++) cd[i] = Math.random() < 0.0009 ? (Math.random() * 2 - 1) * 0.8 : (Math.random() * 2 - 1) * 0.012;
    crackle = ctx.createBufferSource(); crackle.buffer = cb; crackle.loop = true;
    const cg = ctx.createGain(); cg.gain.value = 0.35; crackle.connect(cg); cg.connect(filter); crackle.start();
  }
  function env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function keys(midi, t, dur, vol) { // warm electric-piano-like tone
    for (const [type, mul, v, det] of [['sine', 1, 1, 0], ['triangle', 1, 0.35, 4], ['sine', 2, 0.12, -3]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.value = hz(midi) * mul; o.detune.value = det;
      env(g, t, 0.015, vol * v, dur); o.connect(g); g.connect(filter); o.start(t); o.stop(t + dur + 0.05);
    }
  }
  function bass(midi, t, dur) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hz(midi);
    env(g, t, 0.01, 0.22, dur); o.connect(g); g.connect(filter); o.start(t); o.stop(t + dur + 0.05);
  }
  function lead(midi, t, dur) {
    const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(midi);
    lfo.frequency.value = 5; lg.gain.value = 3; lfo.connect(lg); lg.connect(o.detune);
    env(g, t, 0.04, 0.07, dur); o.connect(g); g.connect(filter);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    env(g, t, 0.005, 0.55, 0.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.35);
  }
  function noise(t, type, freq, vol, dur) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
    env(g, t, 0.003, vol, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  function schedule(i, t) {
    const bar = Math.floor(i / 16), s = i % 16;
    const swing = s % 2 ? STEP * 0.18 : 0, tt = t + swing;
    if (s === 0) for (const n of CHORDS[bar]) keys(n, tt, STEP * 14, 0.045);
    if (s === 10) for (const n of CHORDS[bar].slice(1, 4)) keys(n + 12, tt, STEP * 3, 0.018);
    if (s === 0) bass(BASS[bar], tt, STEP * 6);
    if (s === 7) bass(BASS[bar] + 7, tt, STEP * 2);
    if (s === 10) bass(BASS[bar], tt, STEP * 5);
    if (s === 0 || s === 9 || (s === 11 && bar % 2)) kick(tt);
    if (s === 4 || s === 12) noise(tt, 'bandpass', 1700, 0.16, 0.14);
    if (s % 2 === 0) noise(tt, 'highpass', 7500, s % 4 === 0 ? 0.035 : 0.022, 0.035);
    for (const [b, st, n, len] of MELODY) if (b === bar && st === s) lead(n, tt, STEP * len);
  }
  function tick() {
    while (nextTime < ctx.currentTime + 0.15) {
      schedule(step, nextTime);
      nextTime += STEP; step = (step + 1) % STEPS;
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
  document.addEventListener('visibilitychange', () => { if (!ctx || !on) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

  window.Music = {
    toggle() { on = !on; if (on) start(); else stop(); return on; },
    isOn: () => on
  };
})();
