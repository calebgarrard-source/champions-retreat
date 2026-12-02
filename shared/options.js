/* Shared behaviour for the Dec 2 options: nav state, the hero film, the theater, photographs that arrive once. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  window.CRO = { reduce: reduce, $: $, $$: $$ };

  /* nav turns solid once the first screen has passed */
  var nav = $('#nav'), hero = $('.hero');
  if (nav) {
    var solidAt = function () { return (hero ? hero.offsetHeight : 600) - 100; };
    var onScroll = function () { nav.classList.toggle('is-solid', window.scrollY > solidAt()); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* hero entrance */
  if (hero) requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-in'); }); });

  /* hero film: the portrait cut on upright screens, never under reduced motion */
  var film = $('.hero__film');
  if (film && !reduce) {
    var src = (window.innerHeight > window.innerWidth * 1.05 && film.dataset.tall) ? film.dataset.tall : film.dataset.wide;
    if (src) {
      film.src = src;
      film.addEventListener('playing', function () { film.classList.add('is-on'); }, { once: true });
      var p = film.play(); if (p && p.catch) p.catch(function () {});
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && film.paused) film.play().catch(function () {}); });
    }
  }

  /* the club film, with sound */
  var theater = $('#theater');
  $$('[data-film]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!theater || typeof theater.showModal !== 'function') return;
      var v = $('video', theater); if (!v.src) v.src = v.dataset.src;
      theater.showModal(); v.play().catch(function () {});
    });
  });
  if (theater) {
    $('.theater__close', theater).addEventListener('click', function () { theater.close(); });
    theater.addEventListener('close', function () { $('video', theater).pause(); });
  }

  /* photographs arrive once, after they have decoded */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var f = en.target, img = $('img', f); io.unobserve(f);
        var show = function () { f.classList.remove('is-wait'); f.classList.add('is-in'); };
        if (img && img.decode) img.decode().then(show, show); else show();
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('.frame').forEach(function (f) { if (f.getBoundingClientRect().top > window.innerHeight * 0.9) { f.classList.add('is-wait'); io.observe(f); } });
  }

  /* run once when a block enters the window */
  window.CRO.once = function (el, fn, threshold) {
    if (!el) return;
    if (reduce || !('IntersectionObserver' in window)) { fn(); return; }
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { o.disconnect(); fn(); } }, { threshold: threshold || 0.3 });
    o.observe(el);
  };

  /* the champions' signatures sign once, when well inside the window; ones inside [data-sign-by] are signed by their own script */
  var sigs = $$('.sig').filter(function (s) { return !s.closest('[data-sign-by]'); });
  if (reduce || !('IntersectionObserver' in window)) sigs.forEach(function (s) { s.classList.add('is-signed'); });
  else {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-signed'); so.unobserve(en.target); } });
    }, { threshold: 0.6 });
    sigs.forEach(function (s) { so.observe(s); });
  }
})();
