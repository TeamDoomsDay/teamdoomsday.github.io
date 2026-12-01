(function () {
  'use strict';
  var $$ = function (q) { return Array.prototype.slice.call(document.querySelectorAll(q)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Days since day zero. The static text stays if anything fails.
  var day = document.querySelector('.day');
  if (day) {
    var n = Math.floor((Date.now() - Date.parse(day.getAttribute('data-since') + 'T00:00:00Z')) / 864e5);
    if (n > 0) day.textContent = 'Day ' + n + ' since day zero';
  }

  // Alias sigils: a mirrored 5x5 mark worked out from each name.
  $$('.sigil').forEach(function (el) {
    var h = 2166136261, seed = el.getAttribute('data-seed');
    for (var i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
    var cells = '';
    for (var y = 0; y < 5; y++) {
      for (var x = 0; x < 3; x++) {
        if (!((h >>> (y * 3 + x)) & 1)) continue;
        cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
        if (x < 2) cells += '<rect x="' + (4 - x) + '" y="' + y + '" width="1" height="1"/>';
      }
    }
    el.innerHTML = '<svg viewBox="0 0 5 5">' + cells + '</svg>';
  });

  // Alias "decrypt" effect.
  var glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&_';
  function decode(el) {
    if (still || el.dataset.busy) return;
    var name = el.getAttribute('data-alias'), start = performance.now();
    el.dataset.busy = '1';
    el.setAttribute('aria-label', name);
    (function step(now) {
      var done = Math.floor((now - start) / 60);
      if (done >= name.length) { el.textContent = name; delete el.dataset.busy; return; }
      el.textContent = name.slice(0, Math.max(0, done)) + name.slice(Math.max(0, done)).replace(/./g, function () {
        return glyphs[Math.floor(Math.random() * glyphs.length)];
      });
      requestAnimationFrame(step);
    })(start);
  }
  $$('.roster li').forEach(function (li) {
    li.addEventListener('pointerenter', function () { decode(li.querySelector('h3')); });
  });

  // Notes: one open at a time, picture follows the row.
  var shots = $$('.frame img'), notes = $$('.note');
  function show(key) {
    shots.forEach(function (img) { img.classList.toggle('on', img.getAttribute('data-key') === key); });
  }
  notes.forEach(function (note) {
    var button = note.querySelector('button'), key = note.getAttribute('data-img');
    button.addEventListener('pointerenter', function () { show(key); });
    button.addEventListener('focus', function () { show(key); });
    button.addEventListener('click', function () {
      var open = !note.classList.contains('open');
      notes.forEach(function (other) {
        other.classList.toggle('open', other === note && open);
        other.querySelector('button').setAttribute('aria-expanded', String(other === note && open));
      });
      show(key);
    });
  });

  // Scroll: progress bar, solid nav, current section, portrait parallax.
  var bar = document.querySelector('.bar'), progress = document.querySelector('.progress');
  var links = $$('.bar-links a'), portrait = document.querySelector('.portrait'), queued = false;
  function frame() {
    queued = false;
    var max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    bar.classList.toggle('stuck', scrollY > 24);
    var current = null;
    links.forEach(function (a) {
      var target = document.querySelector(a.getAttribute('href'));
      if (target.getBoundingClientRect().top < innerHeight * 0.5) current = a;
    });
    links.forEach(function (a) {
      if (a === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (portrait && !still) {
      var r = portrait.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      portrait.style.setProperty('--py', (-p * 10.7).toFixed(2) + '%');
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  frame();

  // Logo leans toward the pointer.
  var hero = document.querySelector('.hero'), logo = document.querySelector('.hero-logo');
  if (hero && logo && fine && !still) {
    hero.addEventListener('pointermove', function (e) {
      logo.style.setProperty('--ry', ((e.clientX / innerWidth - 0.5) * 14).toFixed(2) + 'deg');
      logo.style.setProperty('--rx', ((0.5 - e.clientY / innerHeight) * 10).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', function () {
      logo.style.setProperty('--rx', '0deg');
      logo.style.setProperty('--ry', '0deg');
    });
  }

  if (!('IntersectionObserver' in window) || still) return;

  // Staggered entrances.
  var io = new IntersectionObserver(function (entries) {
    var i = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      io.unobserve(el);
      el.style.transitionDelay = Math.min(i++, 6) * 80 + 'ms';
      el.classList.add('in');
      el.classList.remove('pre');
      var name = el.querySelector('[data-alias]');
      if (name) decode(name);
      setTimeout(function () { el.classList.remove('in'); el.style.transitionDelay = ''; }, 1400);
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  $$('.chapter h2:not(.sr), .day-note, .portrait, .about-text > *, .board li, .roster li, .note, .frame, .lead, .join .btn, .address li, .tile').forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('pre');
    io.observe(el);
  });
})();
