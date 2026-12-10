/* Anonymous visit counter (no personal data). Counts are stored on abacus.jasoncameron.dev
   under the private-looking namespace below. View them on /stats.html.
   Your own visits: open any page once with ?me=1 to stop counting that browser (?me=0 to count again).
   Remove for good: delete this file and the <script src="../track.js"> tag in each theme. */
(function () {
  var NS = 'rkdemo7421x';
  var API = 'https://abacus.jasoncameron.dev/hit/' + NS + '/';
  var theme = (document.currentScript && document.currentScript.getAttribute('data-theme')) || 'unknown';
  var q = new URLSearchParams(location.search).get('me');
  try {
    if (q === '1') localStorage.setItem('rk-owner', '1');
    if (q === '0') localStorage.removeItem('rk-owner');
    if (localStorage.getItem('rk-owner') === '1') return;
  } catch (e) {}

  function hit(key) { try { fetch(API + key, { keepalive: true, mode: 'cors' }).catch(function () {}); } catch (e) {} }
  function once(store, tag, key) {
    try {
      var s = window[store];
      if (s.getItem(tag)) return;
      s.setItem(tag, '1');
    } catch (e) {}
    hit(key);
  }
  window.rkTrack = hit;

  once('localStorage', 'rk-seen', 'visitors');          // first time this browser ever opens the demo
  once('sessionStorage', 'rk-sess', 'views');           // once per visit/session
  once('sessionStorage', 'rk-t-' + theme, 'theme-' + theme); // once per theme per visit

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (a) hit('whatsapp-clicks');
  });
  document.addEventListener('submit', function (e) {
    if (e.target && e.target.id === 'bookForm') hit('form-submits');
  }, true);
})();
