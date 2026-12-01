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

  // Solid nav and current section.
  var bar = document.querySelector('.bar'), links = $$('.bar-links a'), queued = false;
  function frame() {
    queued = false;
    bar.classList.toggle('stuck', scrollY > 24);
    var current = null;
    links.forEach(function (a) {
      if (document.querySelector(a.getAttribute('href')).getBoundingClientRect().top < innerHeight * 0.5) current = a;
    });
    links.forEach(function (a) {
      if (a === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', queue, { passive: true });
  frame();

  // Capture the flag. A friendly puzzle, not a secret: the answer is only base64 on the page.
  var form = document.getElementById('capture');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = form.elements.flag.value.trim();
      var ok = value === atob(document.querySelector('.join code').textContent.trim());
      document.getElementById('join').classList.toggle('captured', ok);
      form.querySelector('output').textContent = ok ? 'Flag captured. Send it with your application.'
        : value ? 'Not it yet. Hint: the string is base64.' : 'Type the decoded flag first.';
    });
  }

  if (!('IntersectionObserver' in window) || still) return;

  // The portrait opens like a shutter. The picture is clipped, not the watched box.
  $$('.shutter').forEach(function (el) {
    el.classList.add('shut');
    var watch = new IntersectionObserver(function (es) {
      if (es.some(function (e) { return e.isIntersecting; })) { el.classList.remove('shut'); watch.disconnect(); }
    });
    watch.observe(el);
  });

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
  $$('.rise').forEach(function (el) {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('pre');
    io.observe(el);
  });
})();
