/* Side-scroll hint, shared by the hub and the demo sites.
   Add data-nudge to any sideways-scrolling row: each time it comes into view its content slides a little
   to the side and back, again every few seconds, until the visitor scrolls it. It starts over on the next visit.
   Only the look moves (CSS translate), so it never fights a finger or scroll snapping. data-nudge="0.3" sets the size. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const canHover = matchMedia('(hover: hover)').matches;
  const FIRST = 700, AGAIN = 3200, AFTER_TOUCH = 4500, DUR = 1500;

  document.querySelectorAll('[data-nudge]').forEach(row => {
    let seen = false, done = false, timer = 0, anims = [], from = 0;
    const plan = ms => { clearTimeout(timer); if (seen && !done) timer = setTimeout(run, ms); };

    function run() {
      const room = row.scrollWidth - row.clientWidth - row.scrollLeft;
      /* nothing left to show, tab hidden, or the mouse is on a button: do not move it away */
      if (room < 8 || document.hidden || (canHover && row.querySelector('a:hover, button:hover'))) return plan(AGAIN);
      const x = -Math.min(room, 260, Math.max(48, row.clientWidth * (+row.dataset.nudge || .22)));
      const frames = [
        { translate: '0px', easing: 'cubic-bezier(.3,0,.2,1)' },
        { translate: x + 'px', offset: .42, easing: 'linear' },
        { translate: x + 'px', offset: .52, easing: 'cubic-bezier(.4,0,.2,1)' },
        { translate: '0px' }
      ];
      anims = [...row.children].map(c => c.animate(frames, { duration: DUR }));
      plan(DUR + AGAIN);
    }

    /* a finger or click lands mid-move: glide home quickly */
    const settle = () => {
      const live = anims.filter(a => a.playState === 'running'); anims = [];
      const at = live.map(a => getComputedStyle(a.effect.target).translate);
      live.forEach((a, i) => { const c = a.effect.target; a.cancel(); c.animate([{ translate: at[i] === 'none' ? '0px' : at[i] }, { translate: '0px' }], { duration: 180, easing: 'ease-out' }); });
      plan(AFTER_TOUCH);
    };
    ['pointerdown', 'keydown'].forEach(ev => row.addEventListener(ev, settle, { passive: true }));

    row.addEventListener('scroll', () => {
      if (!seen || done || Math.abs(row.scrollLeft - from) < 24) return;
      done = true; clearTimeout(timer); settle();
    }, { passive: true });

    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting; clearTimeout(timer);
      if (seen) { done = false; from = row.scrollLeft; plan(FIRST); }
    }, { rootMargin: '-25% 0px -15% 0px' }).observe(row);
  });
})();
