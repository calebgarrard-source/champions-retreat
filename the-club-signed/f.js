/* Option F: the logo tab drops in; each archive spread settles with a little depth and is signed as it arrives;
   the windows open onto each nine; the walk through the grounds moves sideways as the page moves down. */
(function () {
  'use strict';
  var C = window.CRO; if (!C) return;
  var root = document.documentElement, motion = root.classList.contains('motion');
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('is-ready'); }); });

  /* phone menu */
  var mb = C.$('.nav__menu'), menu = C.$('#menu');
  if (mb && menu) mb.addEventListener('click', function () {
    var open = mb.getAttribute('aria-expanded') === 'true';
    mb.setAttribute('aria-expanded', String(!open)); menu.hidden = open; mb.textContent = open ? 'Menu' : 'Close';
  });

  /* the story: the photograph settles, the year rail follows the chapter being read, the figures count, the cards are dealt */
  var head = C.$('.story__head'); C.once(head, function () { head.classList.add('is-in'); }, 0.3);
  var draws = C.$('.draws'); C.once(draws, function () { draws.classList.add('is-in'); }, 0.4);
  var figs = C.$('.figures'), dds = C.$$('[data-count]');
  if (figs && !C.reduce) {
    dds.forEach(function (dd) { dd.textContent = '0'; });
    C.once(figs, function () {
      var t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / 1500), e = 1 - Math.pow(1 - k, 4);
        dds.forEach(function (dd) { dd.textContent = String(Math.round(+dd.dataset.count * e)); });
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }, 0.6);
  }
  var links = C.$$('.rail a'), chapters = C.$$('.chapter');
  if ('IntersectionObserver' in window && links.length) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { var on = l.getAttribute('href') === '#' + en.target.id; l.classList.toggle('is-on', on); if (on) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-38% 0px -56% 0px' });
    chapters.forEach(function (ch) { rio.observe(ch); });
  }

  var spreads = C.$$('.spread');
  spreads.forEach(function (s) { C.once(s, function () { s.classList.add('is-in'); }, 0.3); });

  var windows = C.$$('.window'), walk = C.$('.walk'), track = C.$('.walk__track'), wide = window.matchMedia('(min-width: 900px)');
  var walkLen = 0;
  function measure() {
    if (!walk || !track) return;
    walkLen = wide.matches ? Math.max(0, track.scrollWidth - window.innerWidth) : 0;
    walk.style.setProperty('--walk-len', walkLen + 'px');
  }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  var queued = false;
  function update() {
    queued = false;
    var vh = window.innerHeight;
    if (wide.matches) {
      /* a little depth: the card and the print drift at different rates around the middle of the window */
      spreads.forEach(function (s) {
        var r = s.getBoundingClientRect(), off = (r.top + r.height / 2 - vh / 2) / vh;
        if (Math.abs(off) > 1.4) return;
        var card = C.$('.spread__card', s), print = C.$('.spread__print', s);
        card.style.setProperty('--lift', (off * 36).toFixed(1) + 'px');
        print.style.setProperty('--drift', (off * -46).toFixed(1) + 'px');
      });
      windows.forEach(function (w) {
        var r = w.getBoundingClientRect(), span = w.offsetHeight - vh;
        /* starts to open a quarter of the way up the window, fully open after most of its pinned stretch */
        var p = Math.min(1, Math.max(0, (vh * 0.25 - r.top) / (vh * 0.25 + span * 0.8)));
        w.style.setProperty('--w', (1 - ease(Math.min(1, p))).toFixed(4));
      });
      if (walk && walkLen) {
        var wr = walk.getBoundingClientRect(), wspan = walk.offsetHeight - vh;
        var q = wspan > 0 ? Math.min(1, Math.max(0, -wr.top / wspan)) : 0;
        walk.style.setProperty('--walk-x', (q * walkLen).toFixed(1));
      }
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  measure();
  if (motion) {
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', function () { measure(); queue(); });
    window.addEventListener('load', function () { measure(); queue(); });
    update();
  }
})();
