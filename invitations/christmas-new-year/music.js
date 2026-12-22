/* =========================================================
   MUSIC · a music-box "Silent Night" (Gruber, 1818, public domain)
   with soft pads and sleigh-bell shimmer, built with Web Audio.
   If INVITE.music points to an MP3, that file plays instead.
   ========================================================= */
window.MUSIC = (() => {
  let ac, master, timer, audio, playing = false, idx = 0, loopStart = 0, next = 0;
  const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46 };
  // melody in eighth notes (6/8 time)
  const MEL = 'G4 3 A4 1 G4 2 E4 6 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 B4 6 C5 4 C5 2 G4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 A4 4 A4 2 C5 3 B4 1 A4 2 G4 3 A4 1 G4 2 E4 6 D5 4 D5 2 F5 3 D5 1 B4 2 C5 6 E5 6 C5 3 G4 1 E4 2 G4 3 F4 1 D4 2 C4 12'.split(' ');
  const CH = 'CCCCGGCCFFCCFFCCGGCCCGCC';
  const CHORD = { C: [130.81, 164.81, 196], G: [98, 123.47, 146.83], F: [87.31, 110, 130.81] };
  const E8 = .26;
  const seq = []; let t = 0;
  for (let i = 0; i < MEL.length; i += 2) { seq.push({ t, f: NOTE[MEL[i]] * 2 }); t += +MEL[i + 1]; }
  const LEN = t + 6;

  function bell(f, at, v = .15) {
    [[1, v], [2, v * .3], [3.01, v * .1], [4.2, v * .04]].forEach(([m, g]) => {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'sine'; o.frequency.value = f * m;
      gn.gain.setValueAtTime(0, at); gn.gain.linearRampToValueAtTime(g, at + .005); gn.gain.exponentialRampToValueAtTime(.0001, at + 2.4 / m);
      o.connect(gn).connect(master); o.start(at); o.stop(at + 2.6);
    });
  }
  function pad(f, at, dur) {
    for (const det of [-4, 4]) {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f; o.detune.value = det;
      gn.gain.setValueAtTime(0, at); gn.gain.linearRampToValueAtTime(.022, at + .5); gn.gain.exponentialRampToValueAtTime(.0001, at + dur);
      o.connect(gn).connect(master); o.start(at); o.stop(at + dur + .1);
    }
  }
  let noiseBuf;
  function jingle(at) {
    // a soft sleigh-bell shimmer: short bursts of high, band-passed noise
    for (let k = 0; k < 3; k++) {
      const s = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; bp.type = 'bandpass'; bp.frequency.value = 6500 + k * 900; bp.Q.value = 8;
      const tt = at + k * .07;
      g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(.05, tt + .004); g.gain.exponentialRampToValueAtTime(.0001, tt + .22);
      s.connect(bp).connect(g).connect(master); s.start(tt); s.stop(tt + .25);
    }
  }
  function schedule() {
    while (next < ac.currentTime + .6) {
      const n = seq[idx], at = loopStart + n.t * E8;
      bell(n.f, at);
      if (n.t % 6 === 0) { const c = CHORD[CH[n.t / 6]]; if (c) c.forEach((fr, k) => pad(fr, at + k * .03, E8 * 6.2)); jingle(at + E8 * 3); }
      idx++;
      if (idx >= seq.length) { idx = 0; loopStart += LEN * E8; }
      next = loopStart + seq[idx].t * E8;
    }
  }
  function init() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0;
    const len = ac.sampleRate * 2.8, rb = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = rb.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6; }
    const verb = ac.createConvolver(); verb.buffer = rb;
    const wet = ac.createGain(); wet.gain.value = .45;
    master.connect(ac.destination); master.connect(verb).connect(wet).connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }
  // ---- the song file (INVITE.music): loaded with the page, so the tap starts it at once ----
  const SRC = (window.INVITE || {}).music || '', VOL = .6;
  let fileOK = !!SRC, fadeT = 0;
  if (SRC) {
    audio = new Audio();
    audio.preload = 'auto'; audio.loop = true; audio.volume = 0; audio.src = SRC;
    audio.addEventListener('error', () => { fileOK = false; });
  }
  // (iPhones ignore volume: there the song simply starts and stops)
  function fadeTo(v, ms, done) {
    clearInterval(fadeT);
    const from = audio.volume, t0 = performance.now();
    fadeT = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      audio.volume = Math.max(0, Math.min(1, from + (v - from) * k));
      if (k >= 1) { clearInterval(fadeT); if (done) done(); }
    }, 40);
  }
  const tell = on => { playing = on; dispatchEvent(new CustomEvent('music', { detail: on })); };

  async function play() {
    if (fileOK) {
      clearInterval(fadeT);
      try { await audio.play(); fadeTo(VOL, 1200); return true; }
      catch (e) {
        // blocked, or switched off before it started
        if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return false;
        fileOK = false;   // missing or broken file: the music box plays instead
      }
    }
    if (!ac) init();
    await ac.resume();
    loopStart = ac.currentTime + .15; idx = 0; next = loopStart;
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(master.gain.value, ac.currentTime);
    master.gain.linearRampToValueAtTime(.9, ac.currentTime + 1.2);
    schedule(); clearInterval(timer); timer = setInterval(schedule, 150);
    return true;
  }
  function pause() {
    if (fileOK) { fadeTo(0, 450, () => { if (!playing) audio.pause(); }); return; }
    if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(master.gain.value, ac.currentTime);
    master.gain.linearRampToValueAtTime(0, ac.currentTime + .5);
    clearInterval(timer);
    setTimeout(() => { if (!playing) ac.suspend(); }, 700);
  }
  // the guest switches to WhatsApp or the home screen: the music waits, then carries on
  document.addEventListener('visibilitychange', () => {
    if (!playing) return;
    if (document.hidden) {
      if (fileOK) { clearInterval(fadeT); audio.pause(); } else if (ac) ac.suspend();
    } else if (fileOK) {
      audio.volume = 0;
      audio.play().then(() => fadeTo(VOL, 800)).catch(() => tell(false));
    } else if (ac) ac.resume();
  });

  return {
    get on() { return playing; },
    async set(v) { playing = v; if (v) playing = await play(); else pause(); return playing; },
  };
})();
