// Song from config, or a soft built-in tanpura + santoor piece made live in the browser.
export function createMusic(songUrl) {
  let ctx, master, timer, audio, on = false;

  function pluck(freq, t, gain, len, bright, pan = 0) {
    const g = ctx.createGain(), p = ctx.createStereoPanner(), f = ctx.createBiquadFilter();
    f.type = "lowpass"; f.frequency.setValueAtTime(freq * bright, t);
    f.frequency.exponentialRampToValueAtTime(freq * 1.5, t + len * 0.7);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    p.pan.value = pan;
    [[1, 0.7, "triangle"], [2.001, 0.28, "sine"], [3.004, 0.14, "sine"], [1.003, 0.4, "triangle"]].forEach(([m, a, type]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = freq * m; og.gain.value = a;
      o.connect(og).connect(f); o.start(t); o.stop(t + len + 0.05);
    });
    f.connect(g).connect(p).connect(master);
  }

  function startSynth() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0;
    const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const rev = ctx.createConvolver(); rev.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.45;
    master.connect(ctx.destination); master.connect(rev).connect(wet).connect(ctx.destination);

    const sa = 146.83;                              // D
    const s = [0, 2, 4, 5, 7, 9, 10, 12, 14, 16];   // Khamaj scale, the sound of Rajasthan
    const phrases = [[4, 2, 1, 0, null, null, 1, 2], [2, 3, 4, null, 6, 5, 4, null], [7, 6, 5, 4, null, 2, 3, 4],
      [2, 1, 0, null, null, null, null, null], [4, 5, 6, 7, null, 8, 7, null], [9, 8, 7, 6, 5, 4, 2, null]];
    const drone = [0.75, 1, 1, 0.5], step = 0.40;
    let t = ctx.currentTime + 0.15, i = 0, ph = 0;
    timer = setInterval(() => {
      if (t < ctx.currentTime) t = ctx.currentTime + 0.1;
      while (t < ctx.currentTime + 1.2) {
        if (i % 2 === 0) pluck(sa * drone[(i / 2) % 4], t, 0.085, 3.6, 7, ((i / 2) % 4 - 1.5) * 0.25);
        if (i > 7) {
          if (i % 8 === 0) ph = (ph + 1 + Math.floor(Math.random() * 3)) % phrases.length;
          const n = phrases[ph][i % 8];
          if (n !== null) {
            const f = sa * 2 * Math.pow(2, s[n] / 12), at = t + Math.random() * 0.018;
            pluck(f, at, 0.12, 2.1, 6, 0.2);
            if (i % 4 === 0) pluck(f / 2, at, 0.05, 2.6, 4, -0.3);
          }
        }
        t += step; i++;
      }
    }, 300);
  }

  function set(v) {
    on = v;
    if (songUrl) {
      if (!audio) { audio = new Audio(songUrl); audio.loop = true; audio.volume = 0.7; }
      v ? audio.play().catch(() => {}) : audio.pause();
      return;
    }
    if (v && !ctx) startSynth();
    if (!ctx) return;
    if (v) ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(v ? 0.85 : 0, ctx.currentTime, v ? 1.2 : 0.15);
    if (!v) setTimeout(() => { if (!on) ctx.suspend(); }, 700);
  }
  // a run of small bells when the star is lit
  function shine() {
    if (!ctx) { if (songUrl) return; startSynth(); }
    ctx.resume(); const t = ctx.currentTime + .05;
    [0, 4, 7, 11, 12, 16, 19, 24].forEach((n, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), at = t + i * .11; o.frequency.value = 587.33 * Math.pow(2, n / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.05, at + .01); g.gain.exponentialRampToValueAtTime(.0001, at + 2.4); o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + 2.5); });
  }
  let wasOn = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { wasOn = on; if (on) set(false); } else if (wasOn) set(true);
  });
  return { set, shine, get on() { return on; } };
}
