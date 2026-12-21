/* =========================================================
   "Lavender" · an original instrumental played live in the
   browser with the Web Audio API (no audio file needed).
   Tanpura drone + santoor-like melody + soft pads + bass,
   D major with a Yaman touch (G#), 72 bpm, 16-bar loop.
   ========================================================= */
window.LavenderSong = (() => {
  let ctx, master, wet, dry, delay, timer, next = 0, step = 0, playing = false;
  const BPM = 72, BEAT = 60 / BPM, LOOP = 64;           // 16 bars of 4 beats
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  // ---- score (MIDI note, start beat within the loop, length in beats) ----
  const N = { D5: 74, E5: 76, Fs5: 78, G5: 79, Gs5: 80, A5: 81, B5: 83, Cs5: 73, Cs6: 85, D6: 86 };
  const bar = (b, notes) => notes.map(([n, s, d]) => [N[n], b * 4 + s, d]);
  const MELODY = [
    ...bar(0, [['Fs5', 0, 1], ['A5', 1, 1], ['Fs5', 2, .5], ['E5', 2.5, .5], ['D5', 3, 1]]),
    ...bar(1, [['E5', 0, .5], ['Fs5', .5, .5], ['A5', 1, 2.5]]),
    ...bar(2, [['B5', 0, 1], ['A5', 1, .5], ['Fs5', 1.5, .5], ['D5', 2, 1], ['Fs5', 3, 1]]),
    ...bar(3, [['E5', 0, 3]]),
    ...bar(4, [['D5', 0, .5], ['E5', .5, .5], ['G5', 1, 1], ['B5', 2, 1], ['A5', 3, 1]]),
    ...bar(5, [['G5', 0, .5], ['Fs5', .5, .5], ['E5', 1, 2.5]]),
    ...bar(6, [['Cs5', 0, 1], ['E5', 1, 1], ['A5', 2, 1], ['G5', 3, .5], ['Fs5', 3.5, .5]]),
    ...bar(7, [['E5', 0, 3]]),
    ...bar(8, [['A5', 0, 1], ['D6', 1, 1], ['Cs6', 2, .5], ['B5', 2.5, .5], ['A5', 3, 1]]),
    ...bar(9, [['Fs5', 0, .5], ['Gs5', .5, .5], ['A5', 1, 2.5]]),
    ...bar(10, [['B5', 0, .5], ['Cs6', .5, .5], ['D6', 1, 1], ['B5', 2, 1], ['Fs5', 3, 1]]),
    ...bar(11, [['A5', 0, 3]]),
    ...bar(12, [['B5', 0, 1], ['A5', 1, .5], ['G5', 1.5, .5], ['E5', 2, 1], ['G5', 3, 1]]),
    ...bar(13, [['Fs5', 0, 1], ['E5', 1, 1], ['Cs5', 2, 1], ['E5', 3, 1]]),
    ...bar(14, [['D5', 0, .5], ['Fs5', .5, .5], ['A5', 1, 1], ['Fs5', 2, .5], ['E5', 2.5, .5], ['Fs5', 3, 1]]),
    ...bar(15, [['D5', 0, 3]])
  ];
  // chord per bar and its bass root
  const D = [62, 66, 69], Bm = [59, 62, 66], G = [59, 62, 67], A = [57, 61, 64];   // D, Bm, G, A
  const CH = [D, D, Bm, Bm, G, G, A, A, D, D, Bm, Bm, G, A, D, D];
  const ROOT = { 0: 38, 1: 38, 2: 35, 3: 35, 4: 43, 5: 43, 6: 45, 7: 45, 8: 38, 9: 38, 10: 35, 11: 35, 12: 43, 13: 45, 14: 38, 15: 38 };

  // ---- instruments ----
  function santoor(t, m, len, vel = 1) {
    // a hammered string: bright attack, fast decay, a soft re-strike on long notes
    const strikes = len >= 2 ? [0, len * BEAT * .5] : [0];
    strikes.forEach((off, k) => {
      const v = vel * (k ? .45 : 1);
      [[1, .5], [2, .18], [3, .08], [4.02, .05]].forEach(([mul, g], i) => {
        const o = ctx.createOscillator(), a = ctx.createGain();
        o.type = i ? 'sine' : 'triangle';
        o.frequency.value = hz(m) * mul;
        o.detune.value = (Math.random() - .5) * 6;
        const st = t + off, dec = (1.6 - i * .3) * (len >= 2 ? 1.4 : 1);
        a.gain.setValueAtTime(0, st);
        a.gain.linearRampToValueAtTime(g * v * .32, st + .004);
        a.gain.exponentialRampToValueAtTime(.0001, st + dec);
        o.connect(a); a.connect(dry); a.connect(wet); a.connect(delay);
        o.start(st); o.stop(st + dec + .05);
      });
    });
  }
  function pad(t, notes, len) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = .3;
    const a = ctx.createGain();
    a.gain.setValueAtTime(0, t);
    a.gain.linearRampToValueAtTime(.05, t + 1.2);
    a.gain.setValueAtTime(.05, t + len - 1);
    a.gain.linearRampToValueAtTime(0, t + len + .6);
    f.connect(a); a.connect(wet); a.connect(dry);
    notes.forEach(m => [-7, 7].forEach(dt => {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = dt;
      o.connect(f); o.start(t); o.stop(t + len + .7);
    }));
  }
  function bass(t, m) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(m);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.16, t + .03); a.gain.exponentialRampToValueAtTime(.001, t + BEAT * 1.8);
    o.connect(a); a.connect(dry); o.start(t); o.stop(t + BEAT * 2);
  }
  function tanpura(t, m) {
    // buzzy plucked drone (jawari): sawtooth through a sweeping band-pass
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = hz(m);
    f.type = 'bandpass'; f.Q.value = 2.5;
    f.frequency.setValueAtTime(hz(m) * 6, t); f.frequency.exponentialRampToValueAtTime(hz(m) * 2.2, t + 3);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.045, t + .05); a.gain.exponentialRampToValueAtTime(.001, t + 3.6);
    o.connect(f); f.connect(a); a.connect(wet); a.connect(dry);
    o.start(t); o.stop(t + 3.7);
  }
  function chime(t) {
    [2093, 2637, 3136].forEach((fq, i) => {
      const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sine'; o.frequency.value = fq;
      const st = t + i * .09;
      a.gain.setValueAtTime(0, st); a.gain.linearRampToValueAtTime(.025, st + .005); a.gain.exponentialRampToValueAtTime(.0001, st + 2.4);
      o.connect(a); a.connect(wet); o.start(st); o.stop(st + 2.5);
    });
  }

  // ---- scheduler ----
  function schedule(b, t) {
    const pos = b % LOOP, barN = Math.floor(pos / 4), inBar = pos % 4;
    MELODY.filter(([, s]) => s >= pos && s < pos + 1).forEach(([m, s, d]) => santoor(t + (s - pos) * BEAT, m, d, .9 + Math.random() * .2));
    if (inBar === 0) { pad(t, CH[barN], BEAT * 4); bass(t, ROOT[barN]); if (barN % 4 === 0) chime(t + BEAT * .5); }
    if (inBar === 2) bass(t, ROOT[barN] + 7);
    // tanpura cycle: Pa Sa Sa Sa(low) across each bar
    tanpura(t, [45, 50, 50, 38][inBar]);
  }
  function pump() {
    while (next < ctx.currentTime + .6) { schedule(step, next); step++; next += BEAT; }
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    dry = ctx.createGain(); dry.gain.value = .75; dry.connect(master);
    // reverb from a generated impulse
    const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = .55; wet.connect(rev); rev.connect(master);
    // soft echo on the melody
    delay = ctx.createDelay(2); delay.delayTime.value = BEAT * .75;
    const fb = ctx.createGain(); fb.gain.value = .28; const dl = ctx.createGain(); dl.gain.value = .22;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(dl); dl.connect(wet); dl.connect(master);
  }

  return {
    get playing() { return playing; },
    start() {
      if (!ctx) build();
      ctx.resume();
      if (!timer) { next = ctx.currentTime + .1; timer = setInterval(pump, 120); pump(); }
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(.9, ctx.currentTime + 2.5);
      playing = true;
    },
    stop() {
      if (!ctx) return;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + .8);
      playing = false;
      setTimeout(() => { if (!playing) { clearInterval(timer); timer = null; ctx.suspend(); } }, 900);
    }
  };
})();
