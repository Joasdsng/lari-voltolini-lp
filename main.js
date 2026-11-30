(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var WA = 'https://wa.me/message/IQBUM67ZMDDYM1';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Header: estado ao rolar + esconde ao descer ---- */
  var header = document.querySelector('.header');
  var waFloat = document.querySelector('.wa-float');
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    header.classList.toggle('is-hidden', y > 600 && y > lastY && !doc.classList.contains('menu-open'));
    if (waFloat) waFloat.classList.toggle('is-visible', y > window.innerHeight * 0.6);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Menu mobile ---- */
  var burger = document.querySelector('.burger');
  function setMenu(open) {
    doc.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!doc.classList.contains('menu-open')); });
  document.querySelectorAll('.mobile-menu a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* ---- Títulos com entrada palavra a palavra ---- */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') { walk(n); }
      });
    })(el);
    /* mantém as duas últimas palavras juntas */
    var ws = el.querySelectorAll('.w');
    if (ws.length > 3) {
      var a = ws[ws.length - 2], b = ws[ws.length - 1];
      if (a.parentNode === b.parentNode) {
        var keep = document.createElement('span'); keep.className = 'keep';
        a.parentNode.insertBefore(keep, a);
        keep.appendChild(a); keep.appendChild(document.createTextNode(' ')); keep.appendChild(b);
        var nx = keep.nextSibling; if (nx && nx.nodeType === 3 && !nx.textContent.trim()) nx.remove();
      }
    }
    el.classList.add('split');
  });

  /* ---- Reveal ao rolar ---- */
  var targets = document.querySelectorAll('[data-reveal], .split, .pillars__img');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add('is-in'); });
  }

  /* ---- Contadores ---- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var end = parseFloat(el.getAttribute('data-count'));
    var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce) { el.textContent = end.toLocaleString('pt-BR', { minimumFractionDigits: dec }) + suffix; return; }
    var start = null;
    setTimeout(function () {
      requestAnimationFrame(function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / 1600, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * e).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
        if (p < 1) requestAnimationFrame(step);
      });
    }, 900);
  });

  /* ---- Parallax suave ---- */
  var px = document.querySelectorAll('[data-parallax]');
  var hero = document.querySelector('.hero__media');
  if (!reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var vh = window.innerHeight;
        px.forEach(function (el) {
          var r = el.parentNode.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          var k = parseFloat(el.getAttribute('data-parallax'));
          el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -k).toFixed(1) + 'px,0)';
        });
        if (hero && window.scrollY < vh) hero.style.translate = '0 ' + (window.scrollY * 0.25).toFixed(1) + 'px';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---- Linha do tempo do método ---- */
  var steps = document.querySelector('.steps');
  if (steps) {
    var bar = steps.querySelector('.steps__thread .t-fg');
    var items = steps.querySelectorAll('.step');
    var thread = steps.querySelector('.steps__thread');
    var dots = steps.querySelectorAll('.step__dot');
    var t0 = 0, tLen = 1;
    var placeThread = function () {
      var mid = function (d) { return d.parentNode.offsetTop + d.offsetTop + d.offsetHeight / 2; };
      t0 = mid(dots[0]);
      tLen = Math.max(1, mid(dots[dots.length - 1]) - t0);
      thread.style.top = t0 + 'px';
      thread.style.bottom = 'auto';
      thread.style.height = tLen + 'px';
    };
    placeThread();
    window.addEventListener('resize', placeThread);
    window.addEventListener('load', placeThread);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeThread);
    var updateSteps = function () {
      var r = steps.getBoundingClientRect();
      var mid = window.innerHeight * 0.6;
      var p = Math.max(0, Math.min(1, (mid - r.top - t0) / tLen));
      bar.style.strokeDashoffset = (1 - p).toFixed(3);
      items.forEach(function (it) {
        it.classList.toggle('is-active', it.getBoundingClientRect().top + 28 < mid);
      });
    };
    window.addEventListener('scroll', updateSteps, { passive: true });
    updateSteps();
  }

  /* ---- Menu ativo ---- */
  var links = document.querySelectorAll('.nav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = document.querySelector(l.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* ---- FAQ ---- */
  document.querySelectorAll('.acc__item').forEach(function (item) {
    var btn = item.querySelector('.acc__btn');
    var panel = item.querySelector('.acc__panel');
    btn.addEventListener('click', function () {
      var open = item.classList.contains('is-open');
      document.querySelectorAll('.acc__item.is-open').forEach(function (o) {
        if (o !== item) { o.classList.remove('is-open'); o.querySelector('.acc__panel').style.height = '0px'; o.querySelector('.acc__btn').setAttribute('aria-expanded', 'false'); }
      });
      item.classList.toggle('is-open', !open);
      btn.setAttribute('aria-expanded', !open ? 'true' : 'false');
      panel.style.height = open ? '0px' : panel.scrollHeight + 'px';
    });
  });

  /* ---- Máscara de telefone ---- */
  var tel = document.getElementById('f-whats');
  if (tel) tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, '').slice(0, 11);
    var out = d;
    if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length > 7) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    tel.value = out;
    tel.parentNode.classList.remove('is-error');
  });

  /* ---- Toast ---- */
  var toast = document.querySelector('.toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.querySelector('span').textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 5200);
  }

  /* ---- Formulário → WhatsApp ---- */
  var leadForm = document.getElementById('lead-form');
  if (leadForm) leadForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var nome = f.nome.value.trim();
    var fone = f.whatsapp.value.replace(/\D/g, '');
    var ok = true;
    if (nome.length < 2) { f.nome.parentNode.classList.add('is-error'); ok = false; }
    if (fone.length < 10) { f.whatsapp.parentNode.classList.add('is-error'); ok = false; }
    if (!ok) { showToast('Confira seu nome e WhatsApp, por favor.'); return; }
    var msg = 'Olá, Lari! Meu nome é ' + nome + '. ' + f.situacao.value + '. Meu WhatsApp: ' + f.whatsapp.value + '. Gostaria de agendar uma avaliação.';
    try { if (navigator.clipboard) navigator.clipboard.writeText(msg); } catch (err) {}
    showToast('Mensagem copiada! É só colar na conversa do WhatsApp.');
    setTimeout(function () { window.open(WA, '_blank', 'noopener'); }, 700);
  });
  document.querySelectorAll('.field input').forEach(function (i) {
    i.addEventListener('input', function () { i.parentNode.classList.remove('is-error'); });
  });

  /* ---- Lista de situação ---- */
  document.querySelectorAll('[data-select]').forEach(function (box) {
    var btn = box.querySelector('.select__btn');
    var list = box.querySelector('.select__list');
    var input = box.querySelector('input[type=hidden]');
    var value = box.querySelector('.select__value');
    var opts = Array.prototype.slice.call(list.querySelectorAll('[role=option]'));
    var active = 0;
    function setActive(i) {
      active = (i + opts.length) % opts.length;
      opts.forEach(function (o, k) { o.classList.toggle('is-active', k === active); });
      list.setAttribute('aria-activedescendant', opts[active].id);
    }
    function open() {
      box.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true');
      setActive(Math.max(0, opts.findIndex(function (o) { return o.getAttribute('aria-selected') === 'true'; })));
      list.focus({ preventScroll: true });
    }
    function close(focusBtn) {
      box.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus({ preventScroll: true });
    }
    function choose(i) {
      opts.forEach(function (o, k) { o.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      input.value = opts[i].getAttribute('data-value');
      value.textContent = input.value;
      close(true);
    }
    btn.addEventListener('click', function () { box.classList.contains('is-open') ? close(false) : open(); });
    opts.forEach(function (o, i) {
      o.addEventListener('click', function () { choose(i); });
      o.addEventListener('mousemove', function () { setActive(i); });
    });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape' || e.key === 'Tab') { close(e.key === 'Escape'); }
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) close(false); });
  });

  /* ---- Ano no rodapé ---- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
