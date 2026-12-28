/* Youssef Allam — portfolio behaviour
   Background field, typed intro, counters, filters, language switch. */

(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------- language ---------------- */
  var lang = 'en';
  var nameEl = $('#name');
  var nameCaret = $('#namecaret');
  var typedEl = $('#typed');
  var typeCaret = $('#typecaret');

  function applyStrings(l) {
    var dict = I18N[l];
    document.documentElement.lang = dict.lang;
    document.documentElement.dir = dict.dir;
    document.title = dict.title;
    $$('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict.strings[key] != null) el.textContent = dict.strings[key];
    });
    $$('.lang').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === l));
    });
    nameEl.textContent = dict.name;
  }

  function setLang(l) {
    if (l === lang) return;
    lang = l;
    applyStrings(l);
    restartTyping();
    tickClock();
    if (window.__relangDialog) window.__relangDialog();
    if (window.__relabelTheme) window.__relabelTheme();
    if (window.__regh) window.__regh();
    if (window.__relangCerts) window.__relangCerts();
    try { localStorage.setItem('ya-lang', l); } catch (e) {}
  }

  $$('.lang').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });

  /* ---------------- typed line ---------------- */
  var typeTimer = null;

  function restartTyping() {
    if (typeTimer) { clearTimeout(typeTimer); typeTimer = null; }
    var phrases = I18N[lang].typed;
    var i = 0;
    typedEl.textContent = '';

    if (reduce) { typedEl.textContent = phrases[0]; return; }

    function typeWord(word, done) {
      var n = 0;
      (function step() {
        typedEl.textContent = word.slice(0, ++n);
        if (n < word.length) { typeTimer = setTimeout(step, 62); }
        else { typeTimer = setTimeout(done, 1500); }
      })();
    }
    function eraseWord(done) {
      (function step() {
        var t = typedEl.textContent;
        if (!t.length) { typeTimer = setTimeout(done, 220); return; }
        typedEl.textContent = t.slice(0, -1);
        typeTimer = setTimeout(step, 34);
      })();
    }
    function cycle() {
      typeWord(phrases[i], function () {
        eraseWord(function () {
          i = (i + 1) % phrases.length;
          cycle();
        });
      });
    }
    cycle();
  }

  /* ---------------- name typing on load ---------------- */
  function typeName() {
    var dict = I18N[lang];
    var full = dict.name;
    if (reduce) { nameEl.textContent = full; nameCaret.classList.add('done'); restartTyping(); return; }
    var n = 0;
    nameEl.textContent = '';
    (function step() {
      nameEl.textContent = full.slice(0, ++n);
      if (n < full.length) { setTimeout(step, 78); }
      else {
        setTimeout(function () {
          nameCaret.classList.add('done');
          restartTyping();
        }, 220);
      }
    })();
  }

  /* ---------------- clock ---------------- */
  var clockEl = $('#clock');
  function tickClock() {
    try {
      var fmt = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
        hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Africa/Cairo'
      });
      clockEl.textContent = fmt.format(new Date());
    } catch (e) {
      clockEl.textContent = '';
    }
  }
  tickClock();
  setInterval(tickClock, 20000);

  /* ---------------- activity bar ---------------- */
  (function bars() {
    var rule = $('#rule');
    if (!rule) return;
    var count = 48;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      var wave = Math.sin((i / count) * Math.PI * 2.4) * 0.35 + 0.5;
      var rnd = Math.random() * 0.35;
      var h = Math.max(0.14, Math.min(1, wave + rnd));
      s.style.height = (h * 100).toFixed(1) + '%';
      s.style.opacity = (0.18 + h * 0.5).toFixed(2);
      frag.appendChild(s);
    }
    rule.appendChild(frag);
  })();

  /* ---------------- the sorting rail under the name ---------------- */
  (function sorter() {
    var box = $('#railbars'), ctl = $('#railctl');
    if (!box) return;
    var calm = false;
    try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    var N = 44, ALGOS = [
      ['bubble', function (a, sw) {
        for (var n = a.length - 1; n > 0; n--) {
          for (var i = 0; i < n; i++) if (a[i] > a[i + 1]) sw(i, i + 1);
        }
      }],
      ['insertion', function (a, sw) {
        for (var i = 1; i < a.length; i++) {
          for (var j = i; j > 0 && a[j - 1] > a[j]; j--) sw(j - 1, j);
        }
      }],
      ['selection', function (a, sw) {
        for (var i = 0; i < a.length - 1; i++) {
          var m = i;
          for (var j = i + 1; j < a.length; j++) if (a[j] < a[m]) m = j;
          if (m !== i) sw(i, m);
        }
      }],
      ['shell', function (a, sw) {
        var n = a.length, gaps = [23, 10, 4, 1];
        for (var g = 0; g < gaps.length; g++) {
          var gap = gaps[g];
          for (var i = gap; i < n; i++) {
            for (var j = i; j >= gap && a[j - gap] > a[j]; j -= gap) sw(j - gap, j);
          }
        }
      }],
      ['merge', function (a, sw) {
        function merge(lo, mid, hi) {
          var i = lo, j = mid;
          while (i < j && j <= hi) {
            if (a[i] <= a[j]) { i++; }
            else { var k = j; while (k > i) { sw(k - 1, k); k--; } i++; j++; }
          }
        }
        function ms(lo, hi) {
          if (lo >= hi) return;
          var mid = (lo + hi) >> 1;
          ms(lo, mid); ms(mid + 1, hi); merge(lo, mid + 1, hi);
        }
        ms(0, a.length - 1);
      }],
      ['quick', function (a, sw) {
        function part(lo, hi) {
          var p = a[hi], i = lo;
          for (var j = lo; j < hi; j++) if (a[j] < p) { if (i !== j) sw(i, j); i++; }
          if (i !== hi) sw(i, hi);
          return i;
        }
        function qs(lo, hi) {
          while (lo < hi) {
            var p = part(lo, hi);
            if (p - lo < hi - p) { qs(lo, p - 1); lo = p + 1; }
            else { qs(p + 1, hi); hi = p - 1; }
          }
        }
        qs(0, a.length - 1);
      }],
      ['heap', function (a, sw) {
        function down(i, n) {
          for (;;) {
            var m = i, l = 2 * i + 1, r = l + 1;
            if (l < n && a[l] > a[m]) m = l;
            if (r < n && a[r] > a[m]) m = r;
            if (m === i) return;
            sw(i, m); i = m;
          }
        }
        var i;
        for (i = (a.length >> 1) - 1; i >= 0; i--) down(i, a.length);
        for (var n = a.length - 1; n > 0; n--) { sw(0, n); down(0, n); }
      }]
    ];
    var bars = [], vals = [], done = 0, timer = 0, alg = 0;
    var frag = document.createDocumentFragment();
    for (var k = 0; k < N; k++) frag.appendChild(document.createElement('b'));
    box.appendChild(frag);
    bars = [].slice.call(box.children);
    var btn = null;
    if (ctl) {
      if (!ctl.children.length) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Sorting algorithm: press to switch');
        btn.innerHTML = '<span></span><i aria-hidden="true">&#8250;</i>';
        ctl.appendChild(btn);
      } else {
        btn = ctl.firstElementChild;
      }
    }

    function paint(hot) {
      for (var i = 0; i < N; i++) {
        var v = vals[i], el = bars[i], lit = hot && (hot[0] === i || hot[1] === i);
        el.style.height = (10 + v * 90).toFixed(1) + '%';
        el.style.opacity = lit ? '1' : (0.3 + v * 0.5).toFixed(2);
        el.style.background = lit ? '#fff' : 'var(--acc)';
      }
    }
    function shuffle() {
      vals = [];
      for (var i = 0; i < N; i++) vals.push(i / (N - 1));
      for (var j = N - 1; j > 0; j--) {
        var k2 = Math.floor(Math.random() * (j + 1)), t = vals[j];
        vals[j] = vals[k2]; vals[k2] = t;
      }
    }
    function next() {
      if (calm) return;
      timer = setTimeout(run, 2400);
    }
    function run() {
      clearInterval(timer); clearTimeout(timer);
      if (btn) {
        var lbl = btn.querySelector('span');
        if (lbl) lbl.textContent = ALGOS[alg][0];
        btn.setAttribute('aria-label', 'Sorting algorithm: ' + ALGOS[alg][0] + ', press to switch');
      }
      shuffle();
      var a = vals.slice(), log = [];
      ALGOS[alg][1](a, function (i, j) {
        var t = a[i]; a[i] = a[j]; a[j] = t; log.push([i, j]);
      });
      done = 0;
      if (calm) {
        vals.sort(function (x, y) { return x - y; });
        paint(null); next(); return;
      }
      paint(null);
      // keep every algorithm readable: same rough run length whatever its swap count
      var pace = Math.max(14, Math.min(140, 9000 / Math.max(1, log.length)));
      var t0 = performance.now();
      timer = setInterval(function () {
        var want = Math.min(log.length, Math.floor((performance.now() - t0) / pace)), last = null;
        while (done < want) {
          last = log[done++];
          var i = last[0], j = last[1], t = vals[i];
          vals[i] = vals[j]; vals[j] = t;
        }
        paint(done < log.length ? last : null);
        if (done >= log.length) { clearInterval(timer); next(); }
      }, 30);
    }
    if (ctl) {
      ctl.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button') : null;
        if (!b) return;
        alg = (alg + 1) % ALGOS.length;
        run();
      });
    }
    run();
  })();

  /* ---------------- counters ---------------- */
  (function counters() {
    var stats = $$('.stat b');
    function finish(el) {
      var dec = parseInt(el.dataset.dec || '0', 10);
      var target = parseFloat(el.dataset.count);
      el.textContent = dec ? target.toFixed(dec) : String(target);
    }
    if (reduce || !('IntersectionObserver' in window)) { stats.forEach(finish); return; }
    var seen = new WeakSet();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || seen.has(en.target)) return;
        seen.add(en.target);
        var el = en.target;
        var target = parseFloat(el.dataset.count);
        var dec = parseInt(el.dataset.dec || '0', 10);
        var start = performance.now();
        var dur = 900;
        (function frame(now) {
          var p = Math.min(1, (now - start) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          var v = target * eased;
          el.textContent = dec ? v.toFixed(dec) : String(Math.round(v));
          if (p < 1) requestAnimationFrame(frame); else finish(el);
        })(start);
      });
    }, { threshold: 0.4 });
    stats.forEach(function (el) { io.observe(el); });
  })();

  /* ---------------- project filter ---------------- */
  (function filter() {
    var chips = $$('.chip');
    var cards = $$('.card');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.dataset.filter;
        chips.forEach(function (c) { c.classList.toggle('on', c === chip); });
        cards.forEach(function (card) {
          var tags = (card.dataset.tags || '').split(/\s+/);
          card.style.display = (f === 'all' || tags.indexOf(f) > -1) ? '' : 'none';
        });
      });
    });
  })();

  /* ---------------- active nav ---------------- */
  (function navState() {
    var links = $$('.pages a');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var ACC = {
      home: '#00baff', projects: '#00baff', timeline: '#7c9cff', skills: '#ffd166',
      certificates: '#9be15d', about: '#ff8fa3', contact: '#c9a3ff'
    };
    var brand = $('#brand');
    function setAccent(id) {
      var c = ACC[id] || '#00baff';
      document.documentElement.style.setProperty('--barAccent', c);
      if (brand) brand.classList.toggle('on', id !== 'home');
    }
    if (!('IntersectionObserver' in window)) { setAccent('home'); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('on'); });
        var a = map[en.target.id];
        if (a) a.classList.add('on');
        setAccent(en.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    var home = document.getElementById('home');
    if (home) io.observe(home);
    Object.keys(map).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) io.observe(sec);
    });
  })();

  /* ---------------- year ---------------- */
  var y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------------- hover image cycle ---------------- */
  (function cycle() {
    $$('.band.cycle').forEach(function (band) {
      var imgs = $$('img', band);
      if (imgs.length < 2) return;
      var i = 0, t = null;
      function show(n) {
        imgs.forEach(function (im, k) { im.classList.toggle('on', k === n); });
      }
      function start() {
        if (reduce) return;
        clearInterval(t);
        t = setInterval(function () {
          i = (i + 1) % imgs.length;
          show(i);
        }, parseInt(band.dataset.cycle || '1700', 10));
      }
      band.addEventListener('mouseenter', start);
      band.addEventListener('pointerenter', start);
      band.addEventListener('pointerleave', function () {
        clearInterval(t); t = null; i = 0; show(0);
      });
    });
  })();

  /* ---------------- background field ---------------- */
  (function field() {
    var canvas = $('#bg');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, pts = [];
    var mouse = { x: -9999, y: -9999 };
    var LINK = 122, MOUSE_LINK = 158;
    var running = true;

    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(28, Math.min(104, Math.round((w * h) / 19000)));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() < 0.14 ? 2 : 1.4
        });
      }
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < pts.length; i++) {
        a = pts[i];
        for (j = i + 1; j < pts.length; j++) {
          b = pts[j];
          dx = a.x - b.x; dy = a.y - b.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.strokeStyle = 'rgba(0,186,255,' + (0.28 * (1 - d / LINK)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        dx = a.x - mouse.x; dy = a.y - mouse.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_LINK) {
          ctx.strokeStyle = 'rgba(0,186,255,' + (0.4 * (1 - d / MOUSE_LINK)).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
      for (i = 0; i < pts.length; i++) {
        a = pts[i];
        ctx.fillStyle = 'rgba(0,186,255,0.62)';
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function step() {
      if (!running) return;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20;
        if (p.y > h + 20) p.y = -20;
      }
      draw();
      requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY;
    }, { passive: true });
    window.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !reduce) requestAnimationFrame(step);
    });

    resize();
    if (!reduce) requestAnimationFrame(step);
  })();

  /* ---------------- language helper ---------------- */
  function T(key) {
    var d = I18N[lang];
    return (d && d.strings && d.strings[key] != null) ? d.strings[key] : '';
  }

  /* ---------------- age counter (decimal years, live) ---------------- */
  (function age() {
    var el = $('#age');
    if (!el) return;
    var birth = new Date('2007-01-06T00:00:00+02:00').getTime();
    var YEAR = 31557600000; /* 365.25 days */
    el.setAttribute('dir', 'ltr');
    function tick() {
      el.textContent = ((Date.now() - birth) / YEAR).toFixed(8);
    }
    tick();
    setInterval(tick, 150);
  })();

  /* ---------------- reveal on scroll ---------------- */
  (function reveal() {
    if (!('IntersectionObserver' in window)) return;
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    } catch (e) {}
    var sel = '#site .ttl, #site .sub, #site .stats, #site .chips, #site .card, ' +
      '#site .flow li, #site .edu, #site .lang, #site .cert, #site .about > *, ' +
      '#site .contact-card';
    var els = [].slice.call(document.querySelectorAll(sel));
    if (!els.length) return;
    els.forEach(function (el) { el.classList.add('rv'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
    /* fail-safe: if nothing revealed, drop the animation so nothing stays hidden */
    setTimeout(function () {
      if (!document.querySelector('#site .rv.in')) {
        els.forEach(function (el) { el.classList.remove('rv'); });
      }
    }, 1500);
  })();

  /* ---------------- project detail view ---------------- */
  (function detail() {
    var dlg = document.createElement('div');
    dlg.className = 'dlg';
    dlg.setAttribute('role', 'dialog');
    dlg.setAttribute('aria-modal', 'true');
    dlg.innerHTML = '<div class="dlg-inner">' +
      '<button class="close" type="button">\u2715</button>' +
      '<div class="dlg-media"><div class="stage"><img alt=""></div><div class="dlg-thumbs"></div><div class="dlg-count"></div></div>' +
      '<div class="dlg-body"><div class="dlg-meta"></div><h3></h3><div class="tech"></div><p class="desc"></p><ul class="feats"></ul><h4 class="steps-h"></h4><ol class="steps"></ol><p class="team"></p></div>' +
      '</div>';
    document.body.appendChild(dlg);

    var stage = $('.stage img', dlg), thumbs = $('.dlg-thumbs', dlg);
    var h3 = $('.dlg-body h3', dlg), tech = $('.dlg-body .tech', dlg);
    var desc = $('.dlg-body .desc', dlg), feats = $('.dlg-body .feats', dlg);
    var team = $('.dlg-body .team', dlg), closeBtn = $('.close', dlg);
    var metaEl = $('.dlg-meta', dlg), stepsEl = $('.dlg-body .steps', dlg);
    var stepsH = $('.dlg-body .steps-h', dlg);

    /* Per-project detail data. part / team stay empty until Youssef fills them in. */
    var PROJECTS = {
      college:  { when: 't1.when', built: ['C++', 'Qt'], part: 'part.college', team: '', steps: ['college', 5] },
      bakery:   { when: 't2.when', built: ['HTML', 'CSS', 'JavaScript'], part: 'part.bakery', team: '', steps: ['bakery', 5] },
      floosy:   { when: 't3.when', built: ['Flutter', 'Dart', 'Firebase'], part: 'part.floosy', team: '', steps: ['floosy', 6] },
      coursera: { when: 't4.when', built: ['Java', 'PostgreSQL', 'Hibernate', 'Flyway'], part: 'part.coursera', team: '', steps: ['coursera', 5] },
      stat:     { when: 't5.when', built: ['Python', 'pandas', 'seaborn', 'scikit-learn'], part: '', team: '', steps: ['stat', 5] }
    };

    function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }); }

    function renderMeta(pid) {
      var p = PROJECTS[pid];
      metaEl.innerHTML = '';
      stepsEl.innerHTML = '';
      if (!p) { metaEl.style.display = 'none'; stepsH.style.display = 'none'; stepsEl.style.display = 'none'; return; }
      metaEl.style.display = '';
      var rows = '';
      rows += '<div class="mrow"><span class="mk">' + esc(T('meta.state')) + '</span><span class="mv"><span class="pill"><i></i>' + esc(T('meta.done')) + '</span></span></div>';
      if (p.part) rows += '<div class="mrow"><span class="mk">' + esc(T('meta.part')) + '</span><span class="mv">' + esc(T(p.part)) + '</span></div>';
      if (p.team) rows += '<div class="mrow"><span class="mk">' + esc(T('meta.team')) + '</span><span class="mv">' + esc(p.team) + '</span></div>';
      if (p.when) rows += '<div class="mrow"><span class="mk">' + esc(T('meta.when')) + '</span><span class="mv">' + esc(T(p.when)) + '</span></div>';
      if (p.built && p.built.length) rows += '<div class="mrow"><span class="mk">' + esc(T('meta.built')) + '</span><span class="mv micons">' +
        p.built.map(function (b) { return '<b>' + esc(b) + '</b>'; }).join('') + '</span></div>';
      metaEl.innerHTML = rows;
      var n = p.steps[1], key = p.steps[0], lis = '';
      for (var k = 1; k <= n; k++) lis += '<li><b>' + k + '</b><span>' + esc(T('steps.' + key + '.' + k)) + '</span></li>';
      stepsEl.innerHTML = lis;
      stepsH.textContent = T('meta.steps');
      stepsH.style.display = '';
      stepsEl.style.display = '';
    }
    var imgs = [], idx = 0, last = null;

    function showImg(n) {
      if (!imgs.length) return;
      idx = (n + imgs.length) % imgs.length;
      stage.src = imgs[idx].src;
      stage.alt = imgs[idx].alt || '';
      Array.prototype.forEach.call(thumbs.children, function (b, k) {
        b.classList.toggle('on', k === idx);
      });
      var cnt = $('.dlg-count', dlg);
      if (cnt) {
        cnt.textContent = imgs.length > 1 ? (idx + 1) + ' / ' + imgs.length : '';
        cnt.style.display = imgs.length > 1 ? '' : 'none';
      }
    }

    function open(card) {
      var band = $('.band', card);
      if (!band) return;
      var bandImgs = $$('img', band);
      imgs = bandImgs.map(function (im) { return { src: im.currentSrc || im.src, alt: im.alt, cover: im.classList.contains('cover') }; })
        .sort(function (a, b) { return (a.cover ? 1 : 0) - (b.cover ? 1 : 0); });

      h3.textContent = ($('h3', card) || {}).textContent || '';
      tech.innerHTML = '';
      var t = $('.tech', card);
      if (t) tech.appendChild(t.cloneNode(true));

      var d = $('.desc', card);
      desc.textContent = d ? d.textContent : '';

      feats.innerHTML = '';
      var f = $('.feats', card);
      if (f) Array.prototype.forEach.call(f.querySelectorAll('li'), function (li) {
        feats.appendChild(li.cloneNode(true));
      });

      renderMeta(card.dataset.project || '');

      var tm = $('.team', card);
      team.innerHTML = '';
      if (tm) { team.appendChild(tm.cloneNode(true)); team.style.display = ''; }
      else { team.style.display = 'none'; }

      thumbs.innerHTML = '';
      imgs.forEach(function (im, k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Image ' + (k + 1));
        var t2 = document.createElement('img');
        t2.src = im.src; t2.alt = '';
        b.appendChild(t2);
        b.addEventListener('click', function () { showImg(k); });
        thumbs.appendChild(b);
      });

      showImg(0);
      thumbs.style.display = imgs.length > 1 ? '' : 'none';

      dlg.dataset.pid = card.dataset.project || '';
      last = document.activeElement;
      dlg.classList.add('on');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      dlg.classList.remove('on');
      document.body.style.overflow = '';
      stage.removeAttribute('src');
      if (last && last.focus) last.focus();
    }

    closeBtn.addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    document.addEventListener('keydown', function (e) {
      if (!dlg.classList.contains('on')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') showImg(idx + 1);
      else if (e.key === 'ArrowLeft') showImg(idx - 1);
    });

    window.__openProjectById = function (pid) {
      var c = document.querySelector('.grid .card[data-project="' + pid + '"]');
      if (c) open(c);
    };
    window.__relangDialog = function () {
      if (dlg.classList.contains('on') && dlg.dataset.pid) renderMeta(dlg.dataset.pid);
    };

    var cards = $$('.grid .card').filter(function (c) { return !c.classList.contains('more'); });
    cards.forEach(function (card) {
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-haspopup', 'dialog');
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(card); }
      });
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        open(card);
      });
    });
  })();

  /* ---------------- CV button ---------------- */
  (function cv() {
    var b = $('#cv'), n = $('#cvnote');
    if (!b || !n) return;
    b.addEventListener('click', function () {
      n.classList.add('on');
      clearTimeout(b._t);
      b._t = setTimeout(function () { n.classList.remove('on'); }, 4200);
    });
  })();

  /* ---------------- start ---------------- */
  var saved = null;
  try { saved = localStorage.getItem('ya-lang'); } catch (e) {}
  var param = null;
  try { param = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  lang = (param === 'ar' || param === 'en') ? param : (saved === 'ar' ? 'ar' : 'en');
  applyStrings(lang);

  var introEl = $('#intro');
  var fade = reduce ? 0 : 420;
  var opened = false;
  function openPage() {
    if (opened) return;
    opened = true;
    document.body.classList.remove('booting');
    if (introEl) introEl.classList.add('out');
    setTimeout(typeName, Math.round(fade * 0.55));
    if (introEl) setTimeout(function () {
      if (introEl.parentNode) introEl.parentNode.removeChild(introEl);
    }, fade + 80);
  }
  // the page opens the moment the logo has finished growing in
  var bootImg = introEl && introEl.querySelector('.bootlogo');
  if (reduce || !bootImg) {
    openPage();
  } else {
    bootImg.addEventListener('animationend', openPage, { once: true });
    setTimeout(openPage, 3200);
  }

  /* ---------------- github activity ---------------- */
  function ghDraw() {
    var box = $('#gh');
    if (!box || !window.GH || !window.GH.days) return;
    var D = window.GH;
    box.hidden = false;

    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var MONF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    function d2(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function iso(d) {
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    $('#gh-total').textContent = D.total;
    var upd = d2(D.generated);
    $('#gh-date').textContent = upd.getDate() + ' ' + MON[upd.getMonth()] + ' ' + upd.getFullYear();

    var end = d2(D.generated);
    var start = new Date(end.getTime()); start.setDate(start.getDate() - 364);
    var first = new Date(start.getTime()); first.setDate(first.getDate() - first.getDay());

    var heat = $('#heat'), months = $('#heat-months'), cells = '', lastMon = -1;
    var labels = [];
    var max = 1;
    Object.keys(D.days).forEach(function (k) { if (D.days[k] > max) max = D.days[k]; });
    for (var d = new Date(first.getTime()); d <= end; d.setDate(d.getDate() + 1)) {
      var n = D.days[iso(d)] || 0;
      var lvl = n === 0 ? 0 : n >= max ? 4 : n >= max * 0.5 ? 3 : n >= 2 ? 2 : 1;
      cells += '<i class="' + (lvl ? 'on' + lvl : '') + '" title="' + iso(d) + ': ' + n + '"></i>';
      if (d.getDay() === 0) {
        if (d.getMonth() !== lastMon) { labels.push(MON[d.getMonth()]); lastMon = d.getMonth(); }
        else labels.push('');
      }
    }
    if (heat) heat.innerHTML = cells;
    if (months) months.innerHTML = labels.map(function (m) { return '<span>' + m + '</span>'; }).join('');

    function fmtDate(s) {
      var dd = d2(s);
      return dd.getDate() + ' ' + MON[dd.getMonth()] + ' ' + dd.getFullYear();
    }
    var bm = D.busiest_month[0].split('-');
    var tiles = [
      [T('gh.busiest_day'), fmtDate(D.busiest_day[0]), D.busiest_day[1] + ' ' + T('gh.commits')],
      [T('gh.busiest_month'), MONF[+bm[1] - 1], D.busiest_month[1] + ' ' + T('gh.commits')],
      [T('gh.weekday'), T('wd.' + D.weekday[0]), D.weekday[1] + ' ' + T('gh.commits')],
      [T('gh.streak'), D.streak + ' ' + T('gh.days'), D.active_days + ' ' + T('gh.days_active')]
    ];
    $('#gh-stats').innerHTML = tiles.map(function (t) {
      return '<div class="gstat"><span>' + t[0] + '</span><b>' + t[1] + '</b><em>' + t[2] + '</em></div>';
    }).join('');

    var L = window.GH_LANGS || {};
    var names = Object.keys(L).sort(function (a, b) { return L[b] - L[a]; });
    var total = names.reduce(function (s, k) { return s + L[k]; }, 0);
    var COL = { Dart: '#0f8ad4', 'C++': '#00599c', Python: '#3b7ea8', Java: '#e08a2b', JavaScript: '#d8c02c', SQL: '#3a6d99', HTML: '#e34c26', CSS: '#2965f1', CMake: '#8a8a8a', Swift: '#f05138', C: '#5a5a5a', Kotlin: '#a97bff', 'Objective-C': '#438eff' };
    var top = names.filter(function (k) { return L[k] / total >= 0.01; }).slice(0, 6);
    var bar = top.map(function (k) {
      return '<i style="width:' + (L[k] / total * 100).toFixed(2) + '%;background:' + (COL[k] || '#666') + '"></i>';
    }).join('');
    var keys = top.map(function (k) {
      return '<span><i style="background:' + (COL[k] || '#666') + '"></i>' + k + ' <b>' + Math.round(L[k] / total * 100) + '%</b></span>';
    }).join('');
    $('#langbar').innerHTML = '<div class="lbar">' + bar + '</div><div class="lkeys">' + keys + '</div>';
  }
  ghDraw();
  window.__regh = ghDraw;

  /* ---------------- certificate viewer ---------------- */
  (function certs() {
    var view = $('#certview'), stack = $('#certstack');
    if (!view || !stack) return;
    var cards = $$('.ccard', stack), i = 0;
    var capB = $('.ccap b', view), capS = $('.ccap span', view);
    function paint() {
      var c = cards[i];
      if (!c) return;
      if (capB) capB.textContent = T(c.dataset.t);
      if (capS) capS.textContent = T(c.dataset.s);
    }
    function show(n) {
      i = (n + cards.length) % cards.length;
      cards.forEach(function (c, k) { c.classList.toggle('on', k === i); });
      paint();
    }
    var prev = $('#certprev'), next = $('#certnext');
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
    if (next) next.addEventListener('click', function () { show(i + 1); });
    if (cards.length < 2) view.classList.add('single');
    window.__relangCerts = paint;

    /* tap the certificate to read it full size */
    var zoom = $('#czoom'), zimg = zoom ? $('img', zoom) : null;
    function zclose() { if (zoom) zoom.classList.remove('on'); }
    if (zoom && zimg) {
      stack.addEventListener('click', function (e) {
        var card = e.target.closest ? e.target.closest('.ccard') : null;
        if (!card) return;
        var k = cards.indexOf(card);
        if (k !== i) { show(k); return; }
        var img = $('img', card);
        if (!img) return;
        zimg.src = img.currentSrc || img.src;
        zimg.alt = img.alt;
        zoom.classList.add('on');
      });
      zoom.addEventListener('click', function (e) { if (e.target === zoom || e.target.classList.contains('close')) zclose(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zclose(); });
    }
  })();

  /* ---------------- contact: copy the address ---------------- */
  (function copyMail() {
    var b = $('#mailcopy'), hint = $('#chint');
    if (!b) return;
    b.addEventListener('click', function () {
      var mail = b.dataset.mail;
      function done() {
        if (hint) { hint.textContent = T('contact.copied'); hint.classList.add('ok'); }
        setTimeout(function () { if (hint) { hint.textContent = T('contact.hint'); hint.classList.remove('ok'); } }, 2200);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(done, fallback);
      } else fallback();
      function fallback() {
        var t = document.createElement('textarea');
        t.value = mail; t.setAttribute('readonly', '');
        t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(t); done();
      }
    });
  })();

  /* ---------------- inert CV buttons ---------------- */
  (function cv() {
    [['#cv', '#cvnote'], ['#cv2', '#cvnote2']].forEach(function (pair) {
      var b = $(pair[0]), n = $(pair[1]);
      if (!b || !n) return;
      b.addEventListener('click', function () {
        n.classList.add('on');
        clearTimeout(b._t);
        b._t = setTimeout(function () { n.classList.remove('on'); }, 3000);
      });
    });
  })();


  /* ---------------- theme ---------------- */
  (function theme() {
    var root = document.documentElement, btn = $('#theme');
    var KEY = 'ya-theme';
    function apply(t) {
      var light = t === 'light';
      if (light) root.setAttribute('data-theme', 'light');
      else root.removeAttribute('data-theme');
      if (btn) {
        btn.setAttribute('aria-pressed', light ? 'true' : 'false');
        var lbl = (I18N[lang].strings || {})[light ? 'theme.dark' : 'theme.light'] || (light ? 'Dark mode' : 'Light mode');
        btn.setAttribute('aria-label', lbl);
        btn.setAttribute('title', lbl);
      }
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', light ? '#f5f7fa' : '#000000');
    }
    var saved = 'dark';
    try { saved = localStorage.getItem(KEY) || 'dark'; } catch (e) {}
    apply(saved);
    if (btn) btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
    window.__relabelTheme = function () { apply(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'); };
  })();

  /* ---------------- graduation progress ---------------- */
  (function grad() {
    var bar = $('#gbar'), pc = $('#gpct');
    if (!bar || !pc) return;
    var start = new Date(2025, 7, 1), end = new Date(2029, 6, 31), now = new Date();
    var p = (now - start) / (end - start);
    p = Math.max(0, Math.min(1, p));
    var pct = Math.round(p * 100);
    pc.textContent = pct + '%';
    requestAnimationFrame(function () { bar.style.width = pct + '%'; });
  })();

  /* ---------------- project pager ---------------- */
  (function pager() {
    var prev = $('#pagerPrev'), next = $('#pagerNext');
    if (!prev || !next) return;
    var cards = $$('.grid .card').filter(function (c) { return !c.classList.contains('more'); });
    if (!cards.length) return;
    var i = 0;
    function go(n) {
      i = (n + cards.length) % cards.length;
      var c = cards[i];
      try { c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); } catch (e) { c.scrollIntoView(); }
      cards.forEach(function (x) { x.classList.remove('flash'); });
      void c.offsetWidth;
      c.classList.add('flash');
      setTimeout(function () { c.classList.remove('flash'); }, 1400);
    }
    prev.addEventListener('click', function () { go(i - 1); });
    next.addEventListener('click', function () { go(i + 1); });
  })();

  /* ---------------- language chips open the project ---------------- */
  $$('.pchip').forEach(function (b) {
    b.addEventListener('click', function () {
      if (window.__openProjectById) window.__openProjectById(b.dataset.project);
    });
  });

  /* ---------------- timeline: travelling marker ---------------- */
  (function tlm() {
    var wrap = $('.tl-wrap'), mark = $('.tl-marker');
    if (!wrap || !mark) return;
    var rows = $$('.flow li');
    if (!rows.length) return;
    var centres = [], y = 0, hovered = -1, raf = 0, lastTarget = -1, ready = false;

    function measure() {
      centres = rows.map(function (li) {
        var t = 0, n = li;
        while (n && n !== wrap) { t += n.offsetTop; n = n.offsetParent; }
        /* row dot centre (3px offset + 6px half-dot) minus the marker's own 6px half-height */
        return t + 3;
      });
    }

    function place(v) { mark.style.setProperty('--tly', v + 'px'); }

    function scrollIndex() {
      var focus = window.innerHeight * 0.45, best = 0;
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].getBoundingClientRect().top <= focus) best = i;
      }
      return best;
    }

    function loop() {
      var r = wrap.getBoundingClientRect();
      var on = r.bottom > 60 && r.top < window.innerHeight - 60;
      mark.classList.toggle('on', on);
      if (!on) { raf = 0; lastTarget = -1; return; }
      measure();
      if (!ready) { y = centres[0]; ready = true; }
      var t = hovered >= 0 ? hovered : scrollIndex();
      var want = centres[t] == null ? centres[centres.length - 1] : centres[t];
      mark.classList.toggle('at-now', t === rows.length - 1);
      var d = want - y;
      if (reduce || Math.abs(d) < 0.5) { y = want; } else { y += d * 0.18; }
      place(y);
      if (Math.abs(want - y) < 0.5 && t === lastTarget) {
        raf = 0; lastTarget = t;
        setTimeout(function () { if (!raf) start(); }, 500); /* catch late layout shifts */
        return;
      }
      lastTarget = t;
      raf = requestAnimationFrame(loop);
    }

    function start() { if (!raf) raf = requestAnimationFrame(loop); }

    measure();
    y = centres[0];
    place(y);

    window.addEventListener('scroll', function () { hovered = -1; start(); }, { passive: true });
    window.addEventListener('resize', function () { start(); });
    rows.forEach(function (li, i) {
      li.addEventListener('mouseenter', function () { hovered = i; start(); });
      li.addEventListener('focusin', function () { hovered = i; start(); });
    });
    wrap.addEventListener('mouseleave', function () { hovered = -1; start(); });
    wrap.addEventListener('focusout', function () { hovered = -1; start(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { start(); });
    window.addEventListener('load', start);
    start();
  })();

})();
