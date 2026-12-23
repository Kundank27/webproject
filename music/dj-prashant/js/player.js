// Plays his YouTube videos inside the page.
// One player for the whole site: it sits on the big screen in the Music section and stays
// there. Scroll away and the set keeps playing; nothing floats over the page.
// YouTube does not let a page read the audio, so the lights on the page follow a beat
// clock at the track's BPM while the video plays.

const listeners = new Set();
let api = null, yt = null, ready = false, current = null, state = -1, pending = null;
let beatT0 = 0, bpm = 122;

function loadApi() {
  if (api) return api;
  api = new Promise((res, rej) => {
    if (window.YT && window.YT.Player) return res(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); res(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
    s.onerror = rej;
    document.head.appendChild(s);
    setTimeout(() => rej(new Error('timeout')), 12000);
  });
  return api;
}

function emit() { listeners.forEach(f => f(Player)); }

function create(mix, autoplay) {
  return loadApi().then(YT => new Promise(res => {
    yt = new YT.Player('ytPlayer', {
      videoId: mix.id,
      playerVars: { autoplay: autoplay ? 1 : 0, playsinline: 1, rel: 0, modestbranding: 1, color: 'white' },
      events: {
        onReady: () => { ready = true; if (pending) { const p = pending; pending = null; p(); } res(); },
        onStateChange: e => {
          state = e.data;
          if (state === 1) beatT0 = performance.now() - (yt.getCurrentTime ? (yt.getCurrentTime() % (60 / bpm)) * 1000 : 0);
          emit();
        },
        onError: () => { state = -1; emit(); }
      }
    });
  }));
}

export const Player = {
  get current() { return current; },
  get playing() { return state === 1 || state === 3; }, // playing or buffering counts as "on"
  get started() { return !!yt; },
  get bpm() { return bpm; },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  warm() { loadApi().catch(() => { }); },

  async play(mix) {
    if (current && mix.id === current.id && yt && ready) { yt.playVideo(); return; }
    current = mix; bpm = mix.bpm || 122; state = 3; emit();
    try {
      if (!yt) await create(mix, true);
      else if (ready) yt.loadVideoById(mix.id);
      else pending = () => yt.loadVideoById(mix.id);
    } catch (e) {
      // YouTube blocked or offline: open the video on YouTube instead
      state = -1; current = null; emit();
      window.open('https://www.youtube.com/watch?v=' + mix.id, '_blank', 'noopener');
    }
  },
  pause() { if (yt && ready) yt.pauseVideo(); },
  resume() { if (yt && ready) yt.playVideo(); },
  toggle(mix) {
    if (this.playing) return this.pause();
    if (current && yt) return this.resume();
    return this.play(mix);
  },
  stop() {
    if (yt && ready) yt.stopVideo();
    state = -1; emit();
  },
  time() { return yt && ready && yt.getCurrentTime ? yt.getCurrentTime() : 0; },

  // 0..1 kick envelope on every beat while a video plays, 0 when it doesn't.
  level() {
    if (state !== 1) return 0;
    const beat = 60000 / bpm, ph = ((performance.now() - beatT0) % beat) / beat;
    return Math.exp(-ph * 5.5);
  },
  // slower swell over 4 bars, for things that should breathe rather than flash
  bar() {
    if (state !== 1) return 0;
    const len = 60000 / bpm * 16;
    return 0.5 - 0.5 * Math.cos(((performance.now() - beatT0) % len) / len * Math.PI * 2);
  }
};
window.__player = Player;
