(function () {
  'use strict';

  // Days since day zero. The static text stays if anything fails.
  var day = document.querySelector('.day');
  if (day) {
    var since = Date.parse(day.getAttribute('data-since') + 'T00:00:00Z');
    var n = Math.floor((Date.now() - since) / 864e5);
    if (n > 0) day.textContent = 'Day ' + n;
  }

  // Notes: the picture follows the row; one note open at a time.
  var shots = document.querySelectorAll('.frame img');
  var rows = document.querySelectorAll('.rows details');
  function show(key) {
    shots.forEach(function (img) { img.classList.toggle('on', img.getAttribute('data-key') === key); });
  }
  rows.forEach(function (row) {
    var key = row.getAttribute('data-img');
    var summary = row.querySelector('summary');
    summary.addEventListener('pointerenter', function () { show(key); });
    summary.addEventListener('focus', function () { show(key); });
    row.addEventListener('toggle', function () {
      if (!row.open) return;
      show(key);
      rows.forEach(function (other) { if (other !== row) other.open = false; });
    });
  });

  // Staggered entrances.
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var parts = document.querySelectorAll('.chapter h2:not(.sr), .day, .day-note, .portrait, .about-text > *, .poster li, .rows details, .frame, .lead, .join .btn, .address li, .tile');
  var io = new IntersectionObserver(function (entries) {
    var i = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      io.unobserve(el);
      el.style.transitionDelay = Math.min(i++, 6) * 70 + 'ms';
      el.classList.add('in');
      el.classList.remove('pre');
      el.addEventListener('transitionend', function done(ev) {
        if (ev.target !== el) return;
        el.classList.remove('in');
        el.style.transitionDelay = '';
        el.removeEventListener('transitionend', done);
      });
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  parts.forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('pre');
    io.observe(el);
  });
})();
