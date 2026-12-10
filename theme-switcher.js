/* Shared "Change Theme" widget. Included by every theme page.
   Visible by default on the demo. Hide it in a browser with  ?key=off  (show again with ?key=on).
   To remove it for good: delete this file and the <script src="../theme-switcher.js"> tag in each theme. */
(function () {
  var CLIENT_KEY = 'rk-demo-7421';
  var k = new URLSearchParams(location.search).get('key');
  try {
    if (k === 'off') localStorage.setItem('rk-hide', '1');
    if (k === 'on' || k === CLIENT_KEY) localStorage.removeItem('rk-hide');
  } catch (e) {}
  var hidden = k === 'off';
  try { hidden = hidden || (k !== 'on' && k !== CLIENT_KEY && localStorage.getItem('rk-hide') === '1'); } catch (e) {}
  if (hidden) return;

  var THEMES = [
    { id: 'maroon-gold', name: 'Maroon & Gold',        note: 'Royal and traditional', a: '#6b0f1a', b: '#c9a24b' },
    { id: 'emerald',     name: 'Emerald & Rose Gold',  note: 'Fresh and modern',      a: '#1f4d3f', b: '#e6b09c' },
    { id: 'blush',       name: 'Blush Luxury',         note: 'Light and elegant',     a: '#5b1a3a', b: '#c99a76' }
  ];
  var cur = (document.currentScript && document.currentScript.getAttribute('data-theme')) || '';
  var me = THEMES.filter(function (t) { return t.id === cur; })[0] || THEMES[0];
  try { localStorage.setItem('rk-theme', me.id); } catch (e) {}

  var css = '\
.rkts{position:fixed;left:14px;bottom:14px;z-index:150;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}\
.rkts *{box-sizing:border-box}\
.rkts-btn{position:relative;display:flex;align-items:center;gap:.6rem;border:2px solid #2b1b24;cursor:pointer;background:#fff;color:#2b1b24;font:700 15px/1 inherit;padding:.95rem 1.3rem;border-radius:999px;box-shadow:0 10px 32px rgba(0,0,0,.38);transition:transform .2s,box-shadow .2s;animation:rktsPulse 2.4s infinite}\
.rkts-btn:after{content:"3 designs";position:absolute;top:-11px;right:-6px;background:#e5483f;color:#fff;font:700 10px/1 inherit;padding:.3rem .5rem;border-radius:999px;letter-spacing:.02em;box-shadow:0 3px 8px rgba(0,0,0,.3)}\
@keyframes rktsPulse{0%{box-shadow:0 10px 32px rgba(0,0,0,.38),0 0 0 0 rgba(229,72,63,.55)}70%{box-shadow:0 10px 32px rgba(0,0,0,.38),0 0 0 16px rgba(229,72,63,0)}100%{box-shadow:0 10px 32px rgba(0,0,0,.38),0 0 0 0 rgba(229,72,63,0)}}\
.rkts-tip{position:absolute;left:6px;bottom:calc(100% + 14px);background:#2b1b24;color:#fff;font:500 13px/1.35 inherit;padding:.65rem .9rem;border-radius:12px;white-space:nowrap;box-shadow:0 8px 24px rgba(0,0,0,.35);opacity:0;transform:translateY(6px);transition:opacity .4s,transform .4s;pointer-events:none}\
.rkts-tip:after{content:"";position:absolute;left:26px;top:100%;border:7px solid transparent;border-top-color:#2b1b24}\
.rkts-tip.show{opacity:1;transform:none}\
.rkts.open .rkts-tip{opacity:0}\
.rkts-btn:hover{transform:translateY(-2px);box-shadow:0 12px 34px rgba(0,0,0,.34)}\
.rkts-dot{width:22px;height:22px;border-radius:50%;border:2px solid #2b1b24;flex:none}\
.rkts-panel{position:absolute;left:0;bottom:calc(100% + 12px);width:min(310px,calc(100vw - 28px));background:#fff;color:#2b1b24;border-radius:18px;box-shadow:0 18px 50px rgba(0,0,0,.35);padding:1rem;transform:translateY(10px) scale(.96);transform-origin:bottom left;opacity:0;visibility:hidden;transition:opacity .25s,transform .25s,visibility .25s}\
.rkts.open .rkts-panel{opacity:1;visibility:visible;transform:none}\
.rkts-panel h4{font:700 15px/1.2 inherit;margin:0 0 .15rem}\
.rkts-panel p.s{font:400 12px/1.4 inherit;color:#7a6670;margin:0 0 .8rem}\
.rkts-opt{display:flex;align-items:center;gap:.75rem;width:100%;border:1.5px solid #eadfe3;background:#fff;border-radius:12px;padding:.6rem .7rem;margin-bottom:.5rem;cursor:pointer;text-align:left;font:inherit;color:inherit;transition:border-color .2s,background .2s,transform .2s}\
.rkts-opt:hover{border-color:#b98a95;transform:translateX(3px)}\
.rkts-opt.on{border-color:#2b1b24;background:#faf5f3}\
.rkts-sw{width:38px;height:38px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}\
.rkts-opt b{display:block;font:600 13px/1.2 inherit}\
.rkts-opt small{display:block;font:400 11px/1.3 inherit;color:#7a6670}\
.rkts-tick{margin-left:auto;font-size:15px;opacity:0}\
.rkts-opt.on .rkts-tick{opacity:1}\
.rkts-pick{width:100%;margin-top:.3rem;border:0;cursor:pointer;background:#25d366;color:#fff;font:600 13px/1 inherit;padding:.8rem;border-radius:12px}\
.rkts-pick:hover{filter:brightness(.95)}\
.rkts-fade{position:fixed;inset:0;z-index:9999;opacity:0;pointer-events:none;transition:opacity .45s}\
.rkts-fade.on{opacity:1;pointer-events:auto}\
@media(max-width:767px){.rkts{left:10px;bottom:10px}.rkts-btn{padding:.85rem 1.05rem;font-size:14px}.rkts-tip{font-size:12px}}\
@media(prefers-reduced-motion:reduce){.rkts-btn{animation:none}}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  var wrap = document.createElement('div'); wrap.className = 'rkts';
  var opts = THEMES.map(function (t) {
    return '<button class="rkts-opt' + (t.id === me.id ? ' on' : '') + '" data-id="' + t.id + '">' +
      '<span class="rkts-sw" style="background:linear-gradient(135deg,' + t.a + ' 50%,' + t.b + ' 50%)"></span>' +
      '<span><b>' + t.name.replace('&', '&amp;') + '</b><small>' + t.note + '</small></span><span class="rkts-tick">&#10003;</span></button>';
  }).join('');
  wrap.innerHTML =
    '<div class="rkts-panel" role="dialog" aria-label="Choose a theme"><h4>Pick your favourite theme</h4>' +
    '<p class="s">Switch between the designs and see how each one feels.</p>' + opts +
    '<button class="rkts-pick" type="button">I choose this theme</button></div>' +
    '<div class="rkts-tip">Tap to see our other designs &#10024;</div><button class="rkts-btn" type="button" aria-expanded="false"><span class="rkts-dot" style="background:linear-gradient(135deg,' + me.a + ' 50%,' + me.b + ' 50%)"></span>Change Theme</button>';
  document.body.appendChild(wrap);

  var tip = wrap.querySelector('.rkts-tip');
  try {
    if (!sessionStorage.getItem('rk-tip')) {
      sessionStorage.setItem('rk-tip', '1');
      setTimeout(function () { tip.classList.add('show'); }, 1800);
      setTimeout(function () { tip.classList.remove('show'); }, 8000);
    }
  } catch (e) {}
  var fade = document.createElement('div'); fade.className = 'rkts-fade'; document.body.appendChild(fade);
  var btn = wrap.querySelector('.rkts-btn');
  var setOpen = function (o) { tip.classList.remove('show'); wrap.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
  btn.addEventListener('click', function (e) { e.stopPropagation(); setOpen(!wrap.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });

  wrap.querySelectorAll('.rkts-opt').forEach(function (o) {
    o.addEventListener('click', function () {
      var id = o.getAttribute('data-id');
      if (id === me.id) { setOpen(false); return; }
      var t = THEMES.filter(function (x) { return x.id === id; })[0];
      fade.style.background = t.a; fade.classList.add('on');
      setTimeout(function () { location.href = '../' + id + '/?key=' + CLIENT_KEY; }, 450);
    });
  });

  /* "I choose this theme" -> WhatsApp message to the number already used on the page */
  wrap.querySelector('.rkts-pick').addEventListener('click', function () {
    var a = document.querySelector('a[href*="wa.me/"]');
    var m = a && a.getAttribute('href').match(/wa\.me\/(\d+)/);
    var msg = 'Hello, I like the "' + me.name + '" website design. Please take it forward.';
    if (window.rkTrack) window.rkTrack('choose-' + me.id);
    if (m) window.open('https://wa.me/' + m[1] + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
})();
