/* The club's working parts, shared by the full options: the membership finder (three choices map to the five
   memberships), the inquiry that opens an email to Kayla, and the hours marked open or closed on Evans time. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* membership finder */
  var finder = $('#finder'), plans = $$('.plan'), askName = $('.plans__name'), planSelect = $('#f-plan');
  function pick() {
    var f = new FormData(finder), live = f.get('live'), age = f.get('age'), want = f.get('for');
    if (want === 'clients') return 'Corporate';
    if (want === 'social') return 'Social';
    if (live === 'far') return 'National';
    if (age === '39') return 'Young Executive';
    return 'Full Golf';
  }
  function showPlan() {
    if (!finder) return;
    var p = pick();
    plans.forEach(function (a) { var on = a.dataset.plan === p; a.classList.toggle('is-on', on); a.setAttribute('aria-hidden', on ? 'false' : 'true'); });
    if (askName) askName.textContent = p;
    if (planSelect) planSelect.value = p;
  }
  if (finder) {
    finder.addEventListener('change', showPlan);
    finder.addEventListener('submit', function (e) { e.preventDefault(); });
    showPlan();
    var ask = $('.plans__ask'); if (ask) ask.addEventListener('click', function () { if (planSelect) planSelect.value = pick(); });
  }

  /* the inquiry opens an email to Kayla with the answers filled in */
  var form = $('#inquire-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      [['f-name', function (v) { return v.trim().length > 1; }], ['f-email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }]].forEach(function (pair) {
        var el = document.getElementById(pair[0]), err = document.getElementById(pair[0] + '-err'), good = pair[1](el.value);
        el.setAttribute('aria-invalid', good ? 'false' : 'true');
        if (good) { err.hidden = true; el.removeAttribute('aria-describedby'); }
        else { err.hidden = false; el.setAttribute('aria-describedby', err.id); ok = false; if (!first) first = el; }
      });
      if (!ok) { first.focus(); return; }
      var d = new FormData(form);
      var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + (d.get('phone') ? '\nPhone: ' + d.get('phone') : '') + '\nMembership: ' + d.get('plan') + (d.get('note') ? '\n\n' + d.get('note') : '');
      window.location.href = 'mailto:Kayla.Routson@arcisgolf.com?subject=' + encodeURIComponent('Membership inquiry: ' + d.get('plan')) + '&body=' + encodeURIComponent(body);
      var how = $('.form__how', form); if (how) how.textContent = 'Your email app should open with the message ready to send.';
    });
  }

  /* hours, marked open or closed for today on Evans time (the hours page groups them loosely: to confirm with the club) */
  var HOURS = {
    grille: [null, [7, 20], [7, 20], [7, 20], [7, 20], [7, 20], [7, 14]],
    shop: [null, [7, 19], [7, 19], [7, 19], [7, 19], [7, 19], [7, 19]],
    kings: [null, null, [17, 22], [17, 22], [17, 22], [17, 22], [14, 20]],
    concierge: [[9, 16], [9, 18], [9, 18], [9, 18], [9, 18], [9, 18], [9, 16]],
    fitness: [[5, 23], [5, 23], [5, 23], [5, 23], [5, 23], [5, 23], [5, 23]]
  };
  function evansNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { d: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday), h: (+o.hour % 24) + (+o.minute) / 60 };
    } catch (err) { return null; }
  }
  function markHours() {
    var now = evansNow(); if (!now || now.d < 0) return;
    $$('.hours__table tbody tr').forEach(function (tr) {
      var span = (HOURS[tr.dataset.venue] || [])[now.d], open = !!span && now.h >= span[0] && now.h < span[1];
      tr.classList.toggle('is-open', open);
      var tag = $('.hours__now', tr);
      if (!tag) { tag = document.createElement('span'); tag.className = 'hours__now'; $('th', tr).appendChild(tag); }
      tag.textContent = open ? 'Open now' : 'Closed now';
    });
  }
  markHours(); setInterval(markHours, 60000);

  /* back from an outside link, controls come back restored: read them again */
  window.addEventListener('pageshow', showPlan);
})();
