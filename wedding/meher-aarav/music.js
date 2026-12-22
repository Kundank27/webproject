/* =========================================================
   "Kagaz Mahal" · an original instrumental played live with
   the Web Audio API (no audio file needed).
   Bansuri flute melody in Raag Yaman, tabla in keherwa,
   tanpura drone, soft pads and santoor sparkles. 80 bpm.
   ========================================================= */
window.KagazSong = (() => {
  let ctx, master, wet, dry, delay, noiseBuf, timer, next = 0, step = 0, playing = false, lastNote = 0;
  const BPM = 80, BEAT = 60 / BPM, LOOP = 64;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  const bars = [
    [[71, 0, .5], [74, .5, .5], [76, 1, 2], [74, 3, .5], [72, 3.5, .5]],
    [[72, 0, 3]],
    [[76, 0, .5], [78, .5, .5], [79, 1, 1.5], [78, 2.5, .5], [76, 3, 1]],
    [[74, 0, .5], [76, .5, .5], [74, 1, .5], [72, 1.5, .5], [71, 2, 2]],
    [[79, 0, 1], [81, 1, .5], [83, 1.5, .5], [84, 2, 2]],
    [[83, 0, .5], [81, .5, .5], [79, 1, 1], [78, 2, .5], [79, 2.5, .5], [81, 3, 1]],
    [[79, 0, .5], [78, .5, .5], [76, 1, 1], [74, 2, .5], [76, 2.5, .5], [78, 3, 1]],
    [[76, 0, 3]],
    [[84, 0, 1], [86, 1, .5], [84, 1.5, .5], [83, 2, 1], [81, 3, 1]],
    [[79, 0, .5], [81, .5, .5], [83, 1, 2.5]],
    [[81, 0, .5], [79, .5, .5], [78, 1, 1], [76, 2, 1], [78, 3, 1]],
    [[79, 0, 3]],
    [[76, 0, .5], [78, .5, .5], [79, 1, .5], [81, 1.5, .5], [79, 2, .5], [78, 2.5, .5], [76, 3, 1]],
    [[74, 0, 1], [76, 1, .5], [74, 1.5, .5], [72, 2, 2]],
    [[71, 0, .5], [74, .5, .5], [76, 1, 1], [78, 2, .5], [76, 2.5, .5], [74, 3, 1]],
    [[72, 0, 3]]
  ];
  const MELODY = bars.flatMap((b, i) => b.map(([m, s, d]) => [m, i * 4 + s, d]));
  const C = [60, 64, 67], Am = [57, 60, 64], Em = [59, 64, 67], G = [59, 62, 67], D = [57, 62, 66];
  const CH = [C, C, Em, G, Am, D, Em, Em, Am, G, D, G, Em, C, D, C];
  const ROOT = [36, 36, 40, 43, 45, 38, 40, 40, 45, 43, 38, 43, 40, 36, 38, 36];
  // keherwa: dha ge na ti | na ka dhi na  (one cycle per bar, eighth notes)
  const TABLA = ['dha', 'ge', 'na', 'ti', 'na', 'ka', 'dhi', 'na'];

  function bansuri(t, m, len) {
    const dur = len * BEAT;
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), a = ctx.createGain(), a2 = ctx.createGain();
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    const f = hz(m), from = lastNote ? hz(lastNote) : f;
    o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + .07);
    o2.frequency.setValueAtTime(from * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + .07);
    lastNote = m;
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(dur > .5 ? f * .012 : 0, t + Math.min(.45, dur));
    lfo.connect(lg); lg.connect(o.frequency);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.2, t + .06); a.gain.setValueAtTime(.2, t + dur - .08); a.gain.linearRampToValueAtTime(.16, t + dur); a.gain.linearRampToValueAtTime(0, t + dur + .22);
    a2.gain.value = .05;
    o.connect(a); o2.connect(a2); a2.connect(a);
    a.connect(dry); a.connect(wet); a.connect(delay);
    // breath on the attack
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ng = ctx.createGain();
    n.buffer = noiseBuf; bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 1.2;
    ng.gain.setValueAtTime(0, t); ng.gain.linearRampToValueAtTime(.05, t + .03); ng.gain.exponentialRampToValueAtTime(.002, t + Math.min(dur, .5));
    n.connect(bp); bp.connect(ng); ng.connect(wet); ng.connect(dry);
    [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + .3); });
    n.start(t); n.stop(t + Math.min(dur, .5) + .05);
  }
  function bayan(t, v = 1) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(68, t + .28);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.34 * v, t + .006); a.gain.exponentialRampToValueAtTime(.001, t + .55);
    o.connect(a); a.connect(dry); o.start(t); o.stop(t + .6);
  }
  function dayan(t, f, len, v = 1) {
    [[1, .14], [2.01, .05], [3.02, .025]].forEach(([mul, g]) => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * mul;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * v, t + .003); a.gain.exponentialRampToValueAtTime(.0005, t + len);
      o.connect(a); a.connect(dry); a.connect(wet); o.start(t); o.stop(t + len + .02);
    });
    click(t, .05 * v);
  }
  function click(t, v) {
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), a = ctx.createGain();
    n.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 2500;
    a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0005, t + .04);
    n.connect(hp); hp.connect(a); a.connect(dry); n.start(t); n.stop(t + .05);
  }
  function tabla(t, bol, v) {
    const SA = 523;
    if (bol === 'dha') { bayan(t, v); dayan(t, SA, .4, v); }
    else if (bol === 'dhi') { bayan(t, v * .8); dayan(t, SA, .55, v * .8); }
    else if (bol === 'ge') bayan(t, v * .7);
    else if (bol === 'na') dayan(t, SA, .3, v * .8);
    else if (bol === 'ti') dayan(t, SA * 1.32, .1, v * .6);
    else click(t, .08 * v);
  }
  function pad(t, notes, len) {
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 820; f.Q.value = .3;
    const a = ctx.createGain();
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.04, t + 1); a.gain.setValueAtTime(.04, t + len - .8); a.gain.linearRampToValueAtTime(0, t + len + .6);
    f.connect(a); a.connect(wet); a.connect(dry);
    notes.forEach(m => [-6, 6].forEach(dt => {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = dt;
      o.connect(f); o.start(t); o.stop(t + len + .7);
    }));
  }
  function bass(t, m) {
    const o = ctx.createOscillator(), a = ctx.createGain();
    o.type = 'sine'; o.frequency.value = hz(m);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.13, t + .04); a.gain.exponentialRampToValueAtTime(.001, t + BEAT * 2.4);
    o.connect(a); a.connect(dry); o.start(t); o.stop(t + BEAT * 2.5);
  }
  function tanpura(t, m) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = hz(m);
    f.type = 'bandpass'; f.Q.value = 2.4;
    f.frequency.setValueAtTime(hz(m) * 6, t); f.frequency.exponentialRampToValueAtTime(hz(m) * 2.2, t + 3);
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.035, t + .05); a.gain.exponentialRampToValueAtTime(.001, t + 3.4);
    o.connect(f); f.connect(a); a.connect(wet); a.connect(dry);
    o.start(t); o.stop(t + 3.5);
  }
  function santoor(t, m, v = 1) {
    [[1, .5], [2, .16], [3, .06]].forEach(([mul, g], i) => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.type = i ? 'sine' : 'triangle'; o.frequency.value = hz(m) * mul;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g * v * .12, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + 1.2 - i * .3);
      o.connect(a); a.connect(wet); a.connect(dry); o.start(t); o.stop(t + 1.25);
    });
  }

  function schedule(b, t) {
    // b counts eighth notes
    const pos = b % (LOOP * 2), beat = pos / 2, barN = Math.floor(beat / 4), inBar = pos % 8, cycle = Math.floor(b / (LOOP * 2));
    MELODY.filter(([, s]) => s >= beat && s < beat + .5).forEach(([m, s, d]) => bansuri(t + (s - beat) * BEAT, m, d));
    if (inBar === 0) { pad(t, CH[barN], BEAT * 4); bass(t, ROOT[barN]); }
    if (inBar === 4) bass(t, ROOT[barN] + 7);
    if (cycle > 0 || barN >= 2) tabla(t, TABLA[inBar], barN % 4 === 3 && inBar >= 6 ? 1.1 : .85);
    if (inBar % 2 === 0) tanpura(t, [55, 60, 60, 48][inBar / 2]);
    if (barN >= 8 && inBar % 2 === 1) santoor(t, CH[barN][(inBar >> 1) % 3] + 24, .8);
  }
  function pump() {
    while (next < ctx.currentTime + .6) { schedule(step, next); step++; next += BEAT / 2; }
  }

  function build() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -15; comp.ratio.value = 3;
    master.connect(comp); comp.connect(ctx.destination);
    dry = ctx.createGain(); dry.gain.value = .8; dry.connect(master);
    const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = .5; wet.connect(rev); rev.connect(master);
    delay = ctx.createDelay(2); delay.delayTime.value = BEAT * .75;
    const fb = ctx.createGain(); fb.gain.value = .25; const dl = ctx.createGain(); dl.gain.value = .18;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(dl); dl.connect(wet);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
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
