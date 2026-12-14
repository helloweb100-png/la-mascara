/* =========================================================
   LA MÁSCARA · script.js
   JS vanilla. anime.js (cdnjs 3.2.2) es solo una mejora opcional.
   ========================================================= */

/* Único lugar donde vive el número de WhatsApp. Si queda vacío, se ocultan botón, CTAs y formulario. */
const WHATSAPP_NUMBER = "526641550890";

(function () {
  'use strict';

  var root = document.documentElement;
  var qs = function (s, c) { return (c || document).querySelector(s); };
  var qsa = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var vh = function () { return window.innerHeight; };

  /* ---------- Seguro de arranque: nada bloquea la página ---------- */
  function finishBoot() {
    root.classList.remove('js-loading');
    root.classList.add('ready');
  }
  setTimeout(finishBoot, 2300);

  /* ---------- WhatsApp ---------- */
  function waLink(text) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
  }
  if (!WHATSAPP_NUMBER) {
    root.classList.add('wa-off');
  } else {
    qsa('[data-wa]').forEach(function (a) {
      a.setAttribute('href', waLink(a.getAttribute('data-wa')));
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
  }

  /* ---------- Cargador ---------- */
  (function loader() {
    var el = qs('#loader'), num = qs('#loaderNum');
    if (!el) return;
    var t0 = performance.now(), dur = 1800, ended = false;
    function tick(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(2, '0');
      if (p < 1 && !ended) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    setTimeout(function () { el.classList.add('open'); if (num) num.textContent = '100'; }, 1800);
    function end() {
      if (ended) return; ended = true;
      el.classList.add('done');
      el.setAttribute('aria-hidden', 'true');
      finishBoot();
    }
    setTimeout(end, 2300);
  })();

  /* ---------- Reveals con respaldo por geometría ---------- */
  var revealSel = '.rv, [data-reveal], #perfumes';
  var pending = qsa(revealSel);
  function reveal(el) { el.classList.add('in'); }
  function sweep() {
    var h = vh();
    pending = pending.filter(function (el) {
      if (el.classList.contains('in')) return false;
      var r = el.getBoundingClientRect();
      if (r.height === 0 && r.width === 0) return true;
      if (r.top < h * 0.96 && r.bottom > 0) { reveal(el); return false; }
      return true;
    });
  }
  if (reduced) {
    pending.forEach(reveal); pending = [];
  } else {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.15 });
      pending.forEach(function (el) { io.observe(el); });
    }
    setTimeout(sweep, 2000);
    setTimeout(function () { qsa(revealSel).forEach(reveal); pending = []; }, 4000);
  }

  /* ---------- Cartelera: pin horizontal (escritorio) ---------- */
  var cart = qs('#cartelera'), cartStage = qs('#cartStage'), track = qs('#track');
  var cards = qsa('.card', track || document);
  var pinnedMQ = window.matchMedia('(min-width: 900px)');
  var cartMax = 0;
  function isPinned() { return cart && cart.classList.contains('is-pinned'); }
  function setupCart() {
    if (!cart || !track) return;
    if (pinnedMQ.matches && !reduced) {
      cart.classList.add('is-pinned');
      track.style.transform = '';
      cartMax = Math.max(0, track.scrollWidth - window.innerWidth);
      cart.style.height = (cartMax + vh()) + 'px';
    } else {
      cart.classList.remove('is-pinned');
      cart.style.height = '';
      track.style.transform = '';
    }
    updateCart();
  }
  var cartIdx = -1;
  function updateCart() {
    if (!cart || !track) return;
    var n = cards.length, idx = 0;
    if (isPinned()) {
      var r = cart.getBoundingClientRect();
      var p = cartMax ? clamp(-r.top / (r.height - vh()), 0, 1) : 0;
      track.style.transform = 'translate3d(' + (-p * cartMax).toFixed(1) + 'px,0,0)';
      cart.style.setProperty('--cp', p.toFixed(4));
      idx = clamp(Math.round(p * (n - 1)), 0, n - 1);
      var mid = window.innerWidth / 2;
      cards.forEach(function (c) {
        var cr = c.getBoundingClientRect();
        var off = clamp((cr.left + cr.width / 2 - mid) / mid, -1, 1);
        var img = qs('img', c);
        if (img) img.style.setProperty('--px', (off * -5).toFixed(2));
      });
    } else {
      var tr = track.getBoundingClientRect(), mid2 = tr.left + tr.width / 2, best = 1e9;
      cards.forEach(function (c, i) {
        var cr = c.getBoundingClientRect();
        var d = Math.abs(cr.left + cr.width / 2 - mid2);
        if (d < best) { best = d; idx = i; }
      });
    }
    if (idx !== cartIdx) {
      cartIdx = idx;
      var cc = qs('#cartCount');
      if (cc) cc.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(n).padStart(2, '0');
      qsa('button', qs('#cartDots')).forEach(function (b, i) { b.classList.toggle('on', i === idx); });
    }
  }
  (function dots() {
    var box = qs('#cartDots');
    if (!box) return;
    cards.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Ir a la carta ' + (i + 1));
      b.addEventListener('click', function () { c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); });
      box.appendChild(b);
    });
    track && track.addEventListener('scroll', function () { if (!isPinned()) requestAnimationFrame(updateCart); }, { passive: true });
  })();

  /* Tilt 3D + brillo en cartas */
  if (fine && !reduced) {
    cards.forEach(function (c) {
      var inn = qs('.card-in', c);
      c.addEventListener('pointermove', function (e) {
        var r = inn.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        inn.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        inn.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        inn.style.setProperty('--ry', ((x - .5) * 14).toFixed(2) + 'deg');
        inn.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
      });
      c.addEventListener('pointerleave', function () {
        inn.style.setProperty('--ry', '0deg'); inn.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- Bandos ---------- */
  (function bandos() {
    var panels = qsa('.panel');
    function open(p) { panels.forEach(function (o) { o.classList.toggle('is-open', o === p); }); }
    panels.forEach(function (p) {
      p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(p); });
      p.addEventListener('focusin', function () { open(p); });
      p.addEventListener('click', function (e) { if (!e.target.closest('a')) open(p); });
    });
    var box = qs('.bandos');
    if (box) box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') open(null); });
  })();

  /* ---------- Frase que se enciende ---------- */
  var frase = qs('#frase'), fraseTxt = qs('#fraseTxt'), fwords = [], fraseOn = -1;
  (function splitFrase() {
    if (!fraseTxt || reduced) return;
    var parts = [];
    fraseTxt.childNodes.forEach(function (n) {
      var key = n.nodeType === 1 && n.classList.contains('key');
      (n.textContent || '').split(/\s+/).filter(Boolean).forEach(function (w) { parts.push([w, key]); });
    });
    fraseTxt.textContent = '';
    parts.forEach(function (pr) {
      var s = document.createElement('span');
      s.className = 'fw' + (pr[1] ? ' key' : '');
      s.textContent = pr[0];
      fraseTxt.appendChild(s);
      fraseTxt.appendChild(document.createTextNode(' '));
      fwords.push(s);
    });
    fraseTxt.classList.add('armed');
  })();
  function updateFrase() {
    if (!frase || !fwords.length) return;
    var r = frase.getBoundingClientRect();
    var span = r.height - vh();
    var p = span > 0 ? clamp(-r.top / span, 0, 1) : 1;
    var count = Math.round(clamp(p * 1.15, 0, 1) * fwords.length);
    if (count === fraseOn) return;
    fraseOn = count;
    fwords.forEach(function (w, i) { w.classList.toggle('on', i < count); });
  }

  /* ---------- Portal ---------- */
  var portal = qs('#manifiesto'), veil = qs('#portalVeil'), pcont = qs('#portalContent');
  function updatePortal() {
    if (!portal || !veil || reduced) return;
    var r = portal.getBoundingClientRect();
    var span = r.height - vh();
    if (span <= 0) return;
    if (r.bottom < -50 || r.top > vh() * 1.5) return;
    var p = clamp(-r.top / span, 0, 1);
    var s = 1 + Math.pow(p, 2.4) * 16;
    var o = 1 - clamp((p - 0.8) / 0.14, 0, 1);
    veil.style.transform = 'scale(' + s.toFixed(3) + ')';
    veil.style.opacity = o.toFixed(3);
    veil.style.visibility = o <= 0 ? 'hidden' : 'visible';
    if (pcont) pcont.style.setProperty('--pc', (0.92 + 0.08 * clamp(p / 0.8, 0, 1)).toFixed(3));
  }

  /* ---------- Perfumes: pila de hojas + frasco ---------- */
  var perf = qs('#perfumes'), leaves = qsa('.leaf'), liquid = qs('#liquid');
  function updatePerf() {
    if (!perf) return;
    var r = perf.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh() + 100) return;
    leaves.forEach(function (leaf, i) {
      var inn = qs('.leaf-in', leaf);
      var next = leaves[i + 1];
      if (!next || !inn) return;
      var d = next.getBoundingClientRect().top - leaf.getBoundingClientRect().top;
      var H = leaf.offsetHeight + vh() * 0.12;
      var p = clamp((H - d) / (H - 28), 0, 1);
      inn.style.setProperty('--sc', (1 - 0.06 * p).toFixed(4));
      inn.style.setProperty('--br', (1 - 0.3 * p).toFixed(3));
    });
    if (liquid) {
      var bp = clamp((vh() * 0.7 - r.top) / Math.max(1, r.height - vh() * 0.3), 0, 1);
      var level = 0.1 + 0.88 * bp;
      liquid.setAttribute('transform', 'translate(0 ' + ((1 - level) * 150).toFixed(1) + ')');
    }
  }

  /* ---------- Cómo pedir: línea que se traza ---------- */
  var steps = qs('#steps');
  var nodes = qsa('.node');
  function updatePedir() {
    if (!steps) return;
    var r = steps.getBoundingClientRect();
    if (r.bottom < -50 || r.top > vh() + 50) return;
    var p = clamp((vh() * 0.78 - r.top) / r.height, 0, 1);
    steps.style.setProperty('--lp', (1 - p).toFixed(4));
    var horizontal = window.innerWidth >= 900;
    nodes.forEach(function (n) {
      var nr = n.getBoundingClientRect();
      var frac = horizontal ? (nr.left + nr.width / 2 - r.left) / r.width : (nr.top + nr.height / 2 - r.top) / r.height;
      var lit = p >= frac - 0.02;
      if (lit !== n.classList.contains('lit')) {
        n.classList.toggle('lit', lit);
        if (lit && window.anime && !reduced) {
          try { window.anime({ targets: n, scale: [1, 1.25, 1], duration: 700, easing: 'easeOutElastic(1, .6)' }); } catch (e) { /* mejora opcional */ }
        }
      }
    });
  }

  /* ---------- Bento: spotlight + parallax ---------- */
  qsa('.tile-b').forEach(function (t) {
    t.addEventListener('pointermove', function (e) {
      var r = t.getBoundingClientRect();
      t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      t.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
  var parImg = qs('[data-par]');
  function updateBentoPar() {
    if (!parImg || reduced) return;
    var r = parImg.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh()) return;
    var p = (r.top + r.height / 2 - vh() / 2) / vh();
    parImg.style.setProperty('--py', (p * -40).toFixed(1) + 'px');
  }

  /* ---------- FAQ ---------- */
  qsa('.q').forEach(function (b) {
    b.addEventListener('click', function () {
      var item = b.closest('.qa');
      var open = b.getAttribute('aria-expanded') === 'true';
      qsa('.qa.open').forEach(function (o) { if (o !== item) { o.classList.remove('open'); qs('.q', o).setAttribute('aria-expanded', 'false'); } });
      item.classList.toggle('open', !open);
      b.setAttribute('aria-expanded', String(!open));
    });
  });

  /* ---------- Muro: bucle infinito y velocidad con el scroll ---------- */
  var rowAnims = [];
  qsa('.row-track').forEach(function (tr) {
    qsa('.tile', tr).forEach(function (t) {
      var c = t.cloneNode(true);
      c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1;
      qsa('img', c).forEach(function (i) { i.setAttribute('alt', ''); });
      tr.appendChild(c);
    });
    tr.classList.add('looping');
  });
  setTimeout(function () {
    qsa('.row-track').forEach(function (tr) {
      if (tr.getAnimations) tr.getAnimations().forEach(function (a) { rowAnims.push(a); });
    });
  }, 100);
  var boost = 0, lastY = window.scrollY;
  function updateBoost() {
    var y = window.scrollY, v = Math.abs(y - lastY); lastY = y;
    boost = lerp(boost, clamp(v / 40, 0, 4), 0.2);
    var rate = 1 + boost;
    rowAnims.forEach(function (a) { try { a.playbackRate = rate; } catch (e) { /* sin soporte */ } });
  }

  /* ---------- Visor (lightbox) con FLIP ---------- */
  var lb = qs('#lb'), lbImg = qs('#lbImg'), lbCap = qs('#lbCap'), lbWa = qs('#lbWa');
  var gallery = [], galIdx = 0, lbSource = null, lastFocus = null;
  (function buildGallery() {
    var seen = {};
    qsa('[data-lb]').forEach(function (b) {
      if (b.getAttribute('aria-hidden') === 'true') return;
      var img = qs('img', b); if (!img) return;
      var src = img.getAttribute('src');
      if (seen[src]) return; seen[src] = true;
      gallery.push({ src: src, name: b.getAttribute('data-name') || img.alt, alt: img.alt });
    });
  })();
  function galFind(src) { for (var i = 0; i < gallery.length; i++) if (gallery[i].src === src) return i; return 0; }
  function showImg(i) {
    galIdx = (i + gallery.length) % gallery.length;
    var g = gallery[galIdx];
    lbImg.src = g.src; lbImg.alt = g.alt;
    lbCap.textContent = g.name;
    if (WHATSAPP_NUMBER) lbWa.setAttribute('href', waLink('Hola La Máscara, quiero pedir este diseño: ' + g.name));
  }
  function flip(fromRect, reverse, done) {
    var to = lbImg.getBoundingClientRect();
    if (!fromRect || !to.width) { if (done) done(); return; }
    var s = fromRect.width / to.width;
    var dx = fromRect.left + fromRect.width / 2 - (to.left + to.width / 2);
    var dy = fromRect.top + fromRect.height / 2 - (to.top + to.height / 2);
    var tf = 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')';
    lbImg.style.transformOrigin = '50% 50%';
    if (!reverse) {
      lbImg.style.transition = 'none'; lbImg.style.transform = tf; lbImg.style.opacity = '.6';
      void lbImg.offsetWidth;
      lbImg.style.transition = 'transform .7s cubic-bezier(.2,.7,.2,1), opacity .5s';
      lbImg.style.transform = 'none'; lbImg.style.opacity = '1';
    } else {
      lbImg.style.transition = 'transform .5s cubic-bezier(.6,0,.3,1), opacity .5s';
      lbImg.style.transform = tf; lbImg.style.opacity = '.2';
      setTimeout(done, 480);
    }
  }
  function openLb(btn) {
    if (!lb || !gallery.length) return;
    lastFocus = document.activeElement;
    var img = qs('img', btn);
    lbSource = img;
    var from = img.getBoundingClientRect();
    showImg(galFind(img.getAttribute('src')));
    lb.hidden = false;
    root.style.overflow = 'hidden';
    void lb.offsetWidth;
    lb.classList.add('open');
    var go = function () { flip(from, false); };
    if (lbImg.complete && lbImg.naturalWidth) go(); else lbImg.onload = go;
    setTimeout(function () { qs('#lbClose').focus(); }, 50);
  }
  function closeLb() {
    if (!lb || lb.hidden) return;
    var finish = function () {
      lb.classList.remove('open'); lb.hidden = true;
      lbImg.style.transition = 'none'; lbImg.style.transform = 'none'; lbImg.style.opacity = '1';
      root.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    var cur = gallery[galIdx], rect = null;
    if (lbSource && lbSource.getAttribute('src') === cur.src) {
      var r = lbSource.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh()) rect = r;
    }
    lb.classList.remove('open');
    if (rect && !reduced) flip(rect, true, finish); else finish();
  }
  function stepLb(d) {
    lbImg.style.transition = 'opacity .2s'; lbImg.style.opacity = '0';
    setTimeout(function () {
      showImg(galIdx + d);
      lbImg.style.transform = 'none';
      lbImg.style.opacity = '1';
    }, 180);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lb]');
    if (b) { e.preventDefault(); openLb(b); }
  });
  if (lb) {
    qs('#lbClose').addEventListener('click', closeLb);
    qs('#lbBack').addEventListener('click', closeLb);
    qs('#lbPrev').addEventListener('click', function () { stepLb(-1); });
    qs('#lbNext').addEventListener('click', function () { stepLb(1); });
    lbWa.addEventListener('click', function () { /* el enlace ya abre WhatsApp */ });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      else if (e.key === 'ArrowLeft') stepLb(-1);
      else if (e.key === 'ArrowRight') stepLb(1);
      else if (e.key === 'Tab') {
        var f = qsa('button, a[href]', lb).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ---------- Menú móvil ---------- */
  (function menu() {
    var b = qs('#burger'), m = qs('#menu');
    if (!b || !m) return;
    function set(open) {
      m.classList.toggle('open', open);
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      m.setAttribute('aria-hidden', String(!open));
      root.style.overflow = open ? 'hidden' : '';
    }
    b.addEventListener('click', function () { set(!m.classList.contains('open')); });
    qsa('a', m).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('open')) set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) set(false); });
  })();

  /* ---------- Navegación lateral por puntos ---------- */
  (function sideNav() {
    var secs = qsa('section[data-nav]');
    if (!secs.length) return;
    var nav = document.createElement('nav');
    nav.className = 'dots-nav'; nav.setAttribute('aria-label', 'Secciones');
    var links = secs.map(function (s) {
      var a = document.createElement('a');
      a.href = '#' + s.id; a.setAttribute('aria-label', s.getAttribute('data-nav')); a.title = s.getAttribute('data-nav');
      nav.appendChild(a); return a;
    });
    document.body.appendChild(nav);
    if (!('IntersectionObserver' in window)) return;
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { var i = secs.indexOf(e.target); links.forEach(function (l, j) { l.classList.toggle('on', i === j); }); }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    secs.forEach(function (s) { sio.observe(s); });
  })();

  /* ---------- Formulario -> WhatsApp ---------- */
  (function form() {
    var f = qs('#orderForm');
    if (!f) return;
    var nombre = qs('#f-nombre'), err = qs('#e-nombre');
    nombre.addEventListener('input', function () { err.textContent = ''; nombre.removeAttribute('aria-invalid'); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      var n = nombre.value.trim();
      if (!n) {
        err.textContent = 'Dinos tu nombre para armar tu pedido.';
        nombre.setAttribute('aria-invalid', 'true');
        nombre.focus();
        return;
      }
      var val = function (name) { var c = qs('input[name="' + name + '"]:checked', f); return c ? c.value : ''; };
      var msg = 'Hola La Máscara, soy ' + n + '.';
      if (val('interes')) msg += ' Me interesa: ' + val('interes') + '.';
      if (val('compra')) msg += ' Compra: ' + val('compra') + '.';
      var d = qs('#f-diseno').value.trim(); if (d) msg += ' Diseño/clave: ' + d + '.';
      var m = qs('#f-msg').value.trim(); if (m) msg += ' ' + m;
      var w = window.open(waLink(msg), '_blank', 'noopener');
      if (!w) window.location.href = waLink(msg);
    });
  })();

  /* ---------- WhatsApp flotante: globo ---------- */
  (function bubble() {
    var b = qs('#waBubble');
    if (!b || !WHATSAPP_NUMBER) return;
    setTimeout(function () { b.classList.add('show'); setTimeout(function () { b.classList.remove('show'); }, 5000); }, 6000);
  })();

  /* ---------- Hero: inclinación, partículas, flashes ---------- */
  var hero = qs('#inicio'), scene = qs('#scene'), canvas = qs('#embers'), heroVisible = true;
  var tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  var parts = [], ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null, cw = 0, ch = 0, dpr = 1;
  function sizeCanvas() {
    if (!canvas || !ctx) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = canvas.getBoundingClientRect();
    cw = r.width; ch = r.height;
    canvas.width = Math.max(1, cw * dpr); canvas.height = Math.max(1, ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = window.innerWidth >= 900 ? 70 : 28;
    parts = [];
    for (var i = 0; i < n; i++) parts.push(newPart(true));
  }
  function newPart(init) {
    return { x: Math.random() * cw, y: init ? Math.random() * ch : ch + 10, r: .6 + Math.random() * 1.8,
      v: .25 + Math.random() * .8, a: .3 + Math.random() * .6, ph: Math.random() * 6.28, dx: (Math.random() - .5) * .3 };
  }
  function drawParts(t) {
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y -= p.v; p.x += p.dx + Math.sin(t / 900 + p.ph) * .25;
      if (p.y < -10) parts[i] = p = newPart(false);
      var al = p.a * (.6 + .4 * Math.sin(t / 400 + p.ph)) * clamp(p.y / (ch * .35), 0, 1);
      ctx.beginPath();
      ctx.fillStyle = 'rgba(242,212,138,' + al.toFixed(3) + ')';
      ctx.shadowColor = 'rgba(212,166,74,.9)'; ctx.shadowBlur = 8;
      ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  }
  var rafHero = 0, visibleTab = true;
  function heroLoop(t) {
    rafHero = 0;
    if (!heroVisible || !visibleTab) return;
    tilt.x = lerp(tilt.x, tilt.tx, .08); tilt.y = lerp(tilt.y, tilt.ty, .08);
    if (scene) { scene.style.setProperty('--rx', tilt.x.toFixed(2) + 'deg'); scene.style.setProperty('--ry', tilt.y.toFixed(2) + 'deg'); }
    drawParts(t);
    rafHero = requestAnimationFrame(heroLoop);
  }
  function startHero() { if (!rafHero && !reduced) rafHero = requestAnimationFrame(heroLoop); }
  if (hero) {
    sizeCanvas();
    if (reduced) { drawParts(0); }
    else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { heroVisible = en[0].isIntersecting; if (heroVisible) startHero(); }, { threshold: 0 }).observe(hero);
      }
      document.addEventListener('visibilitychange', function () { visibleTab = !document.hidden; if (visibleTab) startHero(); });
      startHero();
      if (fine) {
        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect();
          tilt.ty = ((e.clientX - r.left) / r.width - .5) * 24;
          tilt.tx = -((e.clientY - r.top) / r.height - .5) * 24;
          tilt.ty = clamp(tilt.ty, -12, 12); tilt.tx = clamp(tilt.tx, -12, 12);
        });
        hero.addEventListener('pointerleave', function () { tilt.tx = 0; tilt.ty = 0; });
      }
      window.addEventListener('deviceorientation', function (e) {
        if (fine || e.gamma == null) return;
        tilt.ty = clamp(e.gamma / 3, -12, 12); tilt.tx = clamp(-(e.beta - 45) / 4, -12, 12);
      });
    }
    // Flashes de cámara cada 6-9 s
    var fl = qs('#flash');
    if (fl && !reduced) {
      (function schedule() {
        setTimeout(function () {
          if (heroVisible) { fl.classList.add('on'); setTimeout(function () { fl.classList.remove('on'); }, 300); }
          schedule();
        }, 6000 + Math.random() * 3000);
      })();
    }
  }

  /* ---------- Cursor personalizado ---------- */
  (function cursor() {
    var c = qs('#cursor');
    if (!c || !fine || reduced) return;
    root.classList.add('has-cursor');
    var x = -100, y = -100, cx = -100, cy = -100, running = false;
    function loop() {
      cx = lerp(cx, x, .2); cy = lerp(cy, y, .2);
      c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (Math.abs(cx - x) > .1 || Math.abs(cy - y) > .1) requestAnimationFrame(loop); else running = false;
    }
    document.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY; c.classList.add('on');
      if (!running) { running = true; requestAnimationFrame(loop); }
      var t = e.target;
      c.classList.toggle('is-view', !!(t.closest && t.closest('[data-lb]')));
      c.classList.toggle('is-btn', !!(t.closest && t.closest('a, button') && !t.closest('[data-lb]')));
    });
    document.addEventListener('pointerleave', function () { c.classList.remove('on'); });
  })();

  /* ---------- Scroll: un solo bucle rAF ---------- */
  var header = qs('#header'), bar = qs('#scrollBar'), stagePar = qs('#stagePar'), heroCopy = qs('#heroCopy'), footWord = qs('#footWord');
  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY, h = vh();
    if (header) header.classList.toggle('scrolled', y > 40);
    if (bar) {
      var max = document.documentElement.scrollHeight - h;
      bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
    }
    if (!reduced && y < h * 1.4) {
      var k = clamp(y / h, 0, 1);
      if (stagePar) { stagePar.style.transform = 'translate3d(0,' + (y * 0.3).toFixed(1) + 'px,0)'; stagePar.style.opacity = (1 - k * 1.1).toFixed(3); }
      if (heroCopy) heroCopy.style.transform = 'translate3d(0,' + (y * 0.15).toFixed(1) + 'px,0)';
    }
    if (!reduced) { updatePortal(); updateFrase(); updatePerf(); updatePedir(); updateBentoPar(); updateBoost(); }
    updateCart();
    if (footWord && !reduced) {
      var fr = footWord.getBoundingClientRect();
      var fp = clamp((h - fr.top) / (h * 0.5 + fr.height), 0, 1);
      footWord.style.backgroundPosition = ((1 - fp) * 100).toFixed(1) + '% 0';
    }
    if (pending.length) sweep();
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { setupCart(); sizeCanvas(); onScroll(); });
  window.addEventListener('load', function () { setupCart(); onScroll(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setupCart(); onScroll(); });
  setTimeout(function () { setupCart(); onScroll(); }, 1200);
  setupCart();
  update();
})();
