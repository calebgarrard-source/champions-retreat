/* Option D: the first screen opens on the hour it is at the club (sunrise and sunset worked out for Evans, Georgia),
   the day's scenes slide over one another, and each nine walks out of its archive page into the ground. */
(function () {
  'use strict';
  var C = window.CRO; if (!C) return;
  var motion = document.documentElement.classList.contains('motion');
  var hero = C.$('.hero'), layers = C.$$('.layer'), buttons = C.$$('.when button'), clock = C.$('.hero__clock');

  /* sunrise and sunset for a date and place, from the standard solar position formulas (as used by SunCalc) */
  function sunTimes(date, lat, lon) {
    var rad = Math.PI / 180, day = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad * 23.4397, J0 = 0.0009;
    var d = date.valueOf() / day - 0.5 + J1970 - J2000, lw = rad * -lon, phi = rad * lat;
    var n = Math.round(d - J0 - lw / (2 * Math.PI)), ds = J0 + lw / (2 * Math.PI) + n;
    var M = rad * (357.5291 + 0.98560028 * ds);
    var L = M + rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + rad * 102.9372 + Math.PI;
    var dec = Math.asin(Math.sin(e) * Math.sin(L));
    var noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
    var a = J0 + (w + lw) / (2 * Math.PI) + n, set = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), rise = noon - (set - noon);
    var toDate = function (j) { return new Date((j + 0.5 - J1970) * day); };
    return { rise: toDate(rise), set: toDate(set) };
  }
  function hourNow(now) {
    var s = sunTimes(now, 33.53, -82.13), t = now.getTime(), m = 6e4;
    if (t < s.rise.getTime() - 40 * m) return 'night';
    if (t < s.rise.getTime() + 120 * m) return 'dawn';
    if (t < s.set.getTime() - 100 * m) return 'day';
    if (t < s.set.getTime() + 25 * m) return 'golden';
    return 'night';
  }
  var fmt = null;
  try { fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }); } catch (err) { fmt = null; }
  function tick() { if (clock && fmt) clock.textContent = fmt.format(new Date()).replace(' AM', ' am').replace(' PM', ' pm') + ' in Evans, Georgia'; }

  var tall = window.innerHeight > window.innerWidth * 1.05;
  /* a layer's pictures load when it is first shown */
  function fill(l) {
    C.$$('[data-srcset]', l).forEach(function (n) { n.setAttribute('srcset', n.dataset.srcset); n.removeAttribute('data-srcset'); });
    C.$$('img[data-src]', l).forEach(function (n) { n.setAttribute('src', n.dataset.src); n.removeAttribute('data-src'); });
  }
  function show(hour) {
    layers.forEach(function (l) {
      var on = l.dataset.hour === hour, v = C.$('video', l);
      if (on) fill(l);
      l.classList.toggle('is-on', on);
      if (!v || !motion) return;
      if (on) {
        if (!v.src) { v.src = (tall && v.dataset.tall) ? v.dataset.tall : v.dataset.wide; v.addEventListener('playing', function () { v.classList.add('is-playing'); }); }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.hour === hour)); });
  }
  var forced = (location.search.match(/[?&]hour=(dawn|day|golden|night)/) || [])[1];
  show(forced || hourNow(new Date()));
  tick(); setInterval(tick, 30000);
  buttons.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.hour); }); });
  /* the other hours' stills, once the page has settled, so a switch is instant */
  window.addEventListener('load', function () { setTimeout(function () { layers.forEach(fill); }, 1500); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var v = C.$('.layer.is-on video'); if (v && v.src && v.paused && motion) v.play().catch(function () {});
  });

  /* the day: each scene dims and settles back as the next one covers it, and its words arrive when it is reached */
  var scenes = C.$$('.day > *'), nines = C.$$('.nine'), nav = C.$('#nav'), zones = C.$$('main > section, .day > *, .foot');
  function update() {
    queued = false;
    var vh = window.innerHeight;
    scenes.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      if (s.classList.contains('scene')) {
        var next = scenes[i + 1], cover = 0;
        if (next) { var nt = next.getBoundingClientRect().top; cover = Math.min(1, Math.max(0, (vh - nt) / vh)); }
        s.style.setProperty('--cover', cover.toFixed(3));
        s.classList.toggle('is-covered', cover >= 0.999);
        s.style.setProperty('--in', Math.min(1, Math.max(0, 1 - r.top / vh)).toFixed(3));
        if (r.top < vh * 0.45) s.classList.add('is-here');
      }
    });
    /* the nav turns to paper over the archive pages */
    var under = null;
    zones.forEach(function (s) { var b = s.getBoundingClientRect(); if (b.top <= 42 && b.bottom > 42) under = s; });
    var light = !!under && (under.hasAttribute('data-nav') || (under.classList.contains('nine') && parseFloat(under.style.getPropertyValue('--x') || 0) < 0.5));
    if (nav) nav.classList.toggle('is-light', light);
    nines.forEach(function (n) {
      var r = n.getBoundingClientRect(), span = n.offsetHeight - vh;
      var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      var x = Math.min(1, Math.max(0, (p - 0.22) / 0.5));
      x = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      n.style.setProperty('--x', x.toFixed(4));
    });
  }
  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  if (motion) {
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    update();
  } else {
    scenes.forEach(function (s) { s.classList.add('is-here'); });
  }
})();
