// A tiny in-browser "studio": renders a 4-bar melodic-techno loop for each raga
// (kick, hats, clap, bass, tanpura drone and a raga arpeggio), then plays it on a loop.
// No audio files: everything is synthesised, so there is nothing copyrighted to ship.

const RAGAS = {
  yaman:    { sa: 110.00, notes: [0, 2, 4, 6, 7, 9, 11], bpm: 124, seed: 3 },
  megh:     { sa: 87.31,  notes: [0, 2, 5, 7, 10],       bpm: 122, seed: 7 },
  bhairavi: { sa: 98.00,  notes: [0, 1, 3, 5, 7, 8, 10], bpm: 118, seed: 11 },
  malkauns: { sa: 103.83, notes: [0, 3, 5, 8, 10],       bpm: 126, seed: 5 },
  darbari:  { sa: 92.50,  notes: [0, 2, 3, 5, 7, 8, 10], bpm: 120, seed: 13 },
  bageshri: { sa: 116.54, notes: [0, 2, 3, 5, 9, 10],    bpm: 125, seed: 17 }
};

const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

let ctx, master, analyser, src, srcGain, current = null, rate = 1, startedAt = 0, loopLen = 1;
const cache = {};
const listeners = new Set();

function ensureCtx() {
  if (ctx) return ctx;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -10; comp.ratio.value = 4;
  analyser = ctx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0.72;
  master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
  return ctx;
}

async function render(id) {
  if (cache[id]) return cache[id];
  const R = RAGAS[id] || RAGAS.yaman;
  const sr = 44100, beat = 60 / R.bpm, bars = 4, len = beat * 4 * bars;
  const oc = new OfflineAudioContext(2, Math.ceil(sr * len), sr);
  const out = oc.createGain(); out.gain.value = 0.8; out.connect(oc.destination);
  const rnd = rng(R.seed * 9973);

  // shared noise buffer
  const nb = oc.createBuffer(1, sr, sr), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const noise = (t, dur, type, f, q, g, pan = 0) => {
    const s = oc.createBufferSource(); s.buffer = nb;
    const fl = oc.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const a = oc.createGain(); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = oc.createStereoPanner(); p.pan.value = pan;
    s.connect(fl); fl.connect(a); a.connect(p); p.connect(out); s.start(t, rnd() * 0.5); s.stop(t + dur + 0.02);
  };
  const freq = (deg, oct = 0) => {
    const n = R.notes, i = ((deg % n.length) + n.length) % n.length, o = Math.floor(deg / n.length) + oct;
    return R.sa * Math.pow(2, (n[i] + 12 * o) / 12);
  };

  for (let b = 0; b < bars * 4; b++) {
    const t = b * beat;
    // kick
    const k = oc.createOscillator(), kg = oc.createGain();
    k.frequency.setValueAtTime(155, t); k.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    kg.gain.setValueAtTime(1.0, t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    k.connect(kg); kg.connect(out); k.start(t); k.stop(t + 0.45);
    // open hat on the off-beat, closed hats on 16ths
    noise(t + beat / 2, 0.16, 'highpass', 8000, 0.7, 0.16, 0.2);
    noise(t + beat / 4, 0.03, 'highpass', 10000, 0.8, 0.05, -0.3);
    noise(t + beat * 3 / 4, 0.03, 'highpass', 10000, 0.8, 0.05, 0.3);
    // clap (tabla-ish "na") on 2 and 4
    if (b % 2 === 1) { noise(t, 0.18, 'bandpass', 1500, 1.2, 0.35); noise(t + 0.012, 0.14, 'bandpass', 2400, 2, 0.2); }
    // rolling off-beat bass on Sa / Pa
    const root = (b % 8 >= 6) ? freq(-3, -1) : freq(0, -1);
    [0.25, 0.5, 0.75].forEach((o, j) => {
      const bt = t + beat * o, bo = oc.createOscillator(), bf = oc.createBiquadFilter(), bg = oc.createGain();
      bo.type = 'sawtooth'; bo.frequency.value = root * (j === 1 ? 1 : 1);
      bf.type = 'lowpass'; bf.frequency.setValueAtTime(900, bt); bf.frequency.exponentialRampToValueAtTime(140, bt + 0.12); bf.Q.value = 6;
      bg.gain.setValueAtTime(0.0001, bt); bg.gain.linearRampToValueAtTime(0.32, bt + 0.005); bg.gain.exponentialRampToValueAtTime(0.0001, bt + beat * 0.22);
      bo.connect(bf); bf.connect(bg); bg.connect(out); bo.start(bt); bo.stop(bt + beat * 0.25);
    });
  }

  // tanpura drone: Pa - Sa - Sa - Sa (low), soft and wide
  [[-1, 7], [0, 0], [0, 0], [-1, 0]].forEach(([o, semi], i) => {
    const f = R.sa * Math.pow(2, o + semi / 12);
    const d = oc.createOscillator(), df = oc.createBiquadFilter(), dg = oc.createGain(), dp = oc.createStereoPanner();
    d.type = 'sawtooth'; d.frequency.value = f * (1 + (i - 1.5) * 0.0015);
    df.type = 'lowpass'; df.frequency.value = 700; df.Q.value = 1;
    dg.gain.setValueAtTime(0.0001, 0); dg.gain.linearRampToValueAtTime(0.035, 0.4); dg.gain.setValueAtTime(0.035, len - 0.3); dg.gain.linearRampToValueAtTime(0.0001, len);
    dp.pan.value = (i - 1.5) * 0.5;
    d.connect(df); df.connect(dg); dg.connect(dp); dp.connect(out); d.start(0); d.stop(len);
  });

  // raga arpeggio: a 2-bar phrase played twice, second time an octave up in the last bar
  const steps = 32, phrase = [];
  let deg = 0;
  for (let i = 0; i < steps; i++) {
    if (i % 4 === 0 || rnd() > 0.35) { deg += [-2, -1, 1, 1, 2, 2, 3, -3][Math.floor(rnd() * 8)]; deg = Math.max(-2, Math.min(9, deg)); phrase.push(deg); }
    else phrase.push(null);
  }
  phrase[0] = 0; phrase[16] = 4;
  const st = beat / 4;
  const pluck = (t, f, g, pan) => {
    const o1 = oc.createOscillator(), o2 = oc.createOscillator(), fl = oc.createBiquadFilter(), a = oc.createGain(), p = oc.createStereoPanner();
    o1.type = 'triangle'; o2.type = 'sawtooth'; o1.frequency.value = f; o2.frequency.value = f * 2.003;
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(4200, t); fl.frequency.exponentialRampToValueAtTime(600, t + 0.3); fl.Q.value = 3;
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.004); a.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    p.pan.value = pan;
    o1.connect(fl); o2.connect(fl); fl.connect(a); a.connect(p); p.connect(out);
    o1.start(t); o2.start(t); o1.stop(t + 0.52); o2.stop(t + 0.52);
  };
  for (let rep = 0; rep < 2; rep++) {
    phrase.forEach((d, i) => {
      if (d === null) return;
      const t = rep * steps * st + i * st, oct = (rep === 1 && i >= 16) ? 2 : 1, f = freq(d, oct);
      pluck(t, f, 0.11, Math.sin(i) * 0.4);
      // a "delay" echo, dotted 8th later
      const e = t + st * 3; if (e < len - 0.05) pluck(e, f, 0.04, -Math.sin(i) * 0.6);
    });
  }

  const buf = await oc.startRendering();
  cache[id] = { buf, bpm: R.bpm, len };
  return cache[id];
}

export const Audio = {
  get playing() { return current; },
  get rate() { return rate; },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  emit() { listeners.forEach(f => f(current)); },
  async play(id = 'yaman') {
    ensureCtx(); if (ctx.state === 'suspended') await ctx.resume();
    if (current === id) return;
    const r = await render(id);
    const old = src, oldG = srcGain;
    src = ctx.createBufferSource(); src.buffer = r.buf; src.loop = true; src.playbackRate.value = rate;
    srcGain = ctx.createGain(); srcGain.gain.setValueAtTime(0.0001, ctx.currentTime); srcGain.gain.exponentialRampToValueAtTime(1, ctx.currentTime + 0.35);
    src.connect(srcGain); srcGain.connect(master); src.start();
    startedAt = ctx.currentTime; loopLen = r.len;
    if (old) { oldG.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.12); old.stop(ctx.currentTime + 0.6); }
    current = id; this.bpm = r.bpm; this.emit();
  },
  stop() {
    if (!src) return;
    srcGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08); src.stop(ctx.currentTime + 0.4);
    src = null; current = null; this.emit();
  },
  toggle(id) { return current ? this.stop() : this.play(id); },
  // scratching: playbackRate follows the record (0 = stopped hand on record)
  setRate(v) {
    rate = Math.max(0.02, Math.min(2.2, v));
    if (src) src.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.015);
  },
  // levels for visuals
  _f: null, _t: null,
  levels() {
    if (!analyser || !current) return { bass: 0, mid: 0, high: 0, wave: null };
    if (!this._f) { this._f = new Uint8Array(analyser.frequencyBinCount); this._t = new Uint8Array(analyser.fftSize); }
    analyser.getByteFrequencyData(this._f); analyser.getByteTimeDomainData(this._t);
    const avg = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += this._f[i]; return s / (b - a) / 255; };
    return { bass: avg(1, 6), mid: avg(10, 60), high: avg(120, 300), wave: this._t, freq: this._f };
  },
  warm(id) { try { render(id); } catch (e) { } }
};
window.__audio = Audio;
