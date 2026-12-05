/* Черника · motion engine: reveal, word rise, pinning, curtains, lines, glow paragraph, final panel, spot, menu, map */
(function () {
  var d = document.documentElement, on = d.classList.contains('m-on');
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  d.classList.add('m-ready');

  /* header height -> --top-h */
  var top = document.querySelector('.top');
  if (top && 'ResizeObserver' in window) {
    new ResizeObserver(function () { d.style.setProperty('--top-h', top.offsetHeight + 'px'); }).observe(top);
  }

  /* burger */
  var burger = document.querySelector('.burger'), menu = document.getElementById('menu');
  function closeMenu() { if (!menu) return; menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  if (burger && menu) {
    burger.addEventListener('click', function () {
      var o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }

  /* map on click */
  document.querySelectorAll('[data-map]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.map'), f = document.createElement('iframe');
      f.src = b.getAttribute('data-map'); f.title = 'Карта: Черника, ул. Уборевича, 17';
      f.loading = 'lazy'; f.setAttribute('allowfullscreen', '');
      box.innerHTML = ''; box.appendChild(f); box.classList.add('live');
    });
  });

  if (!on) return;

  /* split headings into words */
  document.querySelectorAll('[data-split]').forEach(function (h) {
    var parts = h.querySelectorAll('[data-part]'); var targets = parts.length ? parts : [h];
    var n = 0;
    targets.forEach(function (t) {
      var words = t.textContent.trim().split(/\s+/);
      t.setAttribute('aria-label', t.textContent.trim());
      t.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true"><span class="wi" style="--k:' + (n++) + '">' + w + '</span></span>'; }).join(' ');
    });
  });

  /* stagger index from parent */
  document.querySelectorAll('[data-stagger]').forEach(function (p) {
    [].forEach.call(p.children, function (c, i) { c.style.setProperty('--i', i); });
  });

  /* curtains: drop clip after reveal */
  document.querySelectorAll('[data-rv="curtain"]').forEach(function (el) {
    el.addEventListener('transitionend', function (e) { if (e.target === el && e.propertyName === 'clip-path') el.classList.add('done'); });
  });

  /* marks: caption assembles from noise (aria-hidden twin) */
  var GL = 'черникаЧЕРНИКА·+/#*%';
  function marks(el) {
    if (el.dataset.mk) return; el.dataset.mk = 1;
    var real = el.textContent; var tw = document.createElement('span');
    tw.className = 'mk-noise'; tw.setAttribute('aria-hidden', 'true'); el.classList.add('mk-run'); el.appendChild(tw);
    var t0 = performance.now(), dur = 650;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), keep = Math.floor(real.length * p), s = real.slice(0, keep);
      for (var i = keep; i < real.length; i++) s += real[i] === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0];
      tw.textContent = s;
      if (p < 1) requestAnimationFrame(step); else { tw.remove(); el.classList.remove('mk-run'); }
    })(t0);
  }

  function reveal(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    el.querySelectorAll && el.querySelectorAll('[data-marks]').forEach(marks);
    if (el.hasAttribute('data-marks')) marks(el);
  }
  var all = [].slice.call(document.querySelectorAll('[data-rv], [data-marks], main section:not(.hero) [data-split]'));
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  all.forEach(function (el) { io.observe(el); });
  function sweep() {
    var h = innerHeight;
    all.forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < h) reveal(el); });
  }
  setTimeout(function () { d.classList.add('go'); sweep(); }, 300);
  addEventListener('load', sweep); addEventListener('hashchange', sweep); addEventListener('beforeprint', function () { all.forEach(reveal); });

  /* scroll-linked: glow paragraph + final panel (both ways) */
  var glow = document.querySelector('[data-glow]'), gw = [];
  if (glow) {
    glow.innerHTML = glow.textContent.trim().split(/\s+/).map(function (w) { return '<span class="gw">' + w + '</span>'; }).join(' ');
    gw = [].slice.call(glow.querySelectorAll('.gw'));
  }
  var panel = document.querySelector('[data-panel]');
  var ticking = false;
  function frame() {
    ticking = false; var h = innerHeight;
    sweep();
    if (glow) {
      var r = glow.getBoundingClientRect(), p = (h * 0.85 - r.top) / (h * 0.5 + r.height * 0.5);
      p = Math.max(0, Math.min(1, p)); var lit = Math.round(p * gw.length);
      gw.forEach(function (s, i) { s.classList.toggle('lit', i < lit); });
    }
    if (panel) {
      var t = panel.getBoundingClientRect().top, q = (h - t) / (h * 0.6); q = Math.max(0, Math.min(1, q));
      panel.style.setProperty('--fx', (48 * (1 - q)).toFixed(1) + 'px');
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();

  /* cursor: light spot + tilt (fine pointer only) */
  if (fine) {
    var spot = document.querySelector('.spot'), tilt = document.querySelector('[data-tilt]'), mx = 0, my = 0, raf = 0;
    addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        if (spot) spot.style.transform = 'translate(' + (mx - 300) + 'px,' + (my - 300) + 'px)';
        if (tilt) {
          var r = tilt.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
          var dx = (mx - (r.left + r.width / 2)) / innerWidth, dy = (my - (r.top + r.height / 2)) / innerHeight;
          tilt.style.transform = 'perspective(900px) rotateY(' + (dx * 8).toFixed(2) + 'deg) rotateX(' + (-dy * 6).toFixed(2) + 'deg)';
        }
      });
    }, { passive: true });
  }
})();
