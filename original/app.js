(function () {
  'use strict';
  var d = document, de = d.documentElement;
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || d).querySelectorAll(s)); }
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IG_DM = 'https://ig.me/m/_coffeewaves';

  /* intro veil (first visit) or plain hold (repeat visits): lifts once fonts and the hero are decoded */
  (function () {
    var veil = $('#veil');
    var first = de.classList.contains('veiled');
    if (!veil || !(first || de.classList.contains('hold'))) return;
    var t0 = performance.now(), min = first && !reduce ? 1200 : 0, cap = first ? 2500 : 3000;
    var path = $('#veil-path'), done = 0, finished = false, jobs = [];
    var fonts = d.fonts ? Promise.all(['600 1em Fredoka', '400 1em Outfit', '500 1em Outfit'].map(function (f) { return d.fonts.load(f); })) : Promise.resolve();
    jobs.push(fonts);
    var hero = $('.hero-img');
    if (hero) jobs.push(hero.decode ? hero.decode() : Promise.resolve());
    var vl = $('.veil-in img');
    if (vl && first) jobs.push(vl.decode ? vl.decode() : Promise.resolve());
    var total = jobs.length;
    function tick() {
      done++;
      if (path) path.style.strokeDashoffset = String(1 - Math.min(1, done / total));
      if (done >= total) setTimeout(lift, Math.max(0, min - (performance.now() - t0)) + (first ? 260 : 0));
    }
    jobs.forEach(function (p) { p.then(tick, tick); });
    setTimeout(lift, cap);
    function end() {
      de.classList.remove('veiled', 'hold');
      veil.hidden = true;
    }
    function lift() {
      if (finished) return;
      finished = true;
      try { localStorage.setItem('cw-intro', '1'); } catch (e) {}
      if (reduce) { end(); return; }
      veil.classList.add('off');
      setTimeout(end, first ? 850 : 450);
    }
    veil.addEventListener('click', lift);
    d.addEventListener('keydown', function () { if (de.classList.contains('veiled')) lift(); });
  })();

  /* header: transparent over the hero photo, espresso after it */
  var head = $('.head');
  var media = $('.hero-media');
  if (head && media && 'IntersectionObserver' in window) {
    var hh = parseInt(getComputedStyle(head).height, 10) || 60;
    new IntersectionObserver(function (es) {
      var over = es[0].isIntersecting;
      head.classList.toggle('over', over);
      head.classList.toggle('solid', !over);
    }, { rootMargin: '-' + hh + 'px 0px 0px 0px' }).observe(media);
  } else if (head) { head.classList.remove('over'); head.classList.add('solid'); }

  /* drawer */
  var drawer = $('#drawer'), burger = $('.burger'), dclose = $('.drawer-close'), lastFocus = null;
  function openDrawer() {
    lastFocus = d.activeElement;
    drawer.classList.add('open'); drawer.removeAttribute('inert');
    burger.setAttribute('aria-expanded', 'true'); d.body.classList.add('locked');
    dclose.focus();
  }
  function closeDrawer(restore) {
    drawer.classList.remove('open'); drawer.setAttribute('inert', '');
    burger.setAttribute('aria-expanded', 'false'); d.body.classList.remove('locked');
    if (restore && lastFocus) lastFocus.focus();
  }
  if (drawer && burger) {
    burger.addEventListener('click', openDrawer);
    dclose.addEventListener('click', function () { closeDrawer(true); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { closeDrawer(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) closeDrawer(true); });
    matchMedia('(min-width: 900px)').addEventListener('change', function (m) { if (m.matches) closeDrawer(false); });
  }

  /* Arabic note */
  var ar = $('.ar'), dlg = $('#ar-dialog');
  if (ar && dlg) {
    ar.addEventListener('click', function () { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
    $$('[data-close]', dlg).forEach(function (b) { b.addEventListener('click', function () { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg && dlg.close) dlg.close(); });
  }

  /* phone bar: hides on scroll down, over the footer and over the get-together form */
  var dock = $('.dock');
  if (dock) {
    var lastY = scrollY, pendingAway = false, hideSet = new Set(), q = false;
    var upd = function () {
      q = false;
      var y = scrollY;
      if (y > lastY + 6) pendingAway = true; else if (y < lastY - 6) pendingAway = false;
      lastY = y;
      dock.classList.toggle('away', (pendingAway && y > 160) || hideSet.size > 0);
    };
    addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(upd); } }, { passive: true });
    if ('IntersectionObserver' in window) {
      var hio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) hideSet.add(e.target); else hideSet.delete(e.target); });
        upd();
      });
      $$('.foot, #bring').forEach(function (el) { hio.observe(el); });
    }
  }

  /* images never feel slow: warm every lazy image about a second after load */
  function warm() { setTimeout(function () { $$('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; }); }, 1000); }
  if (d.readyState === 'complete') warm(); else addEventListener('load', warm);

  /* toast */
  var toast = $('#toast'), toastT = 0;
  function say(t) {
    if (!toast) return;
    toast.textContent = t; toast.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('show'); }, 3800);
  }

  /* get-together message */
  var form = $('#bring-form');
  if (form) {
    var out = $('#bring-text'), E = form.elements;
    var dateEl = E.date;
    (function () { var t = new Date(); dateEl.min = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); })();
    var v = function (n) { return (E[n].value || '').trim(); };
    var fmtDate = function (s) {
      if (!s) return '';
      var p = s.split('-'), dt = new Date(+p[0], +p[1] - 1, +p[2]);
      return dt.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    };
    var occ = { birthday: ', for a birthday', team: ', for a team breakfast', catchup: ', for a catch-up' };
    var build = function () {
      var name = v('name'), date = fmtDate(v('date')), n = parseInt(v('guests'), 10), note = v('note').replace(/\s+/g, ' ');
      var s = 'Hi Coffee Waves!' + (name ? ' It\'s ' + name + '.' : '');
      s += ' We\'d love to get together at El Patio Oro' + (date ? ' on ' + date : '');
      if (n > 0) s += ', ' + (n === 1 ? 'just me' : 'a group of ' + n);
      s += (occ[v('occasion')] || '') + '.';
      if (note) s += ' ' + note + (/[.!?]$/.test(note) ? '' : '.');
      return s + ' Could you help us plan it?';
    };
    var show = function () { out.textContent = build(); };
    form.addEventListener('input', show); form.addEventListener('change', show); show();
    var rules = {
      name: function () { return v('name') ? '' : 'Add your name so we know who to answer.'; },
      date: function () { return v('date') ? '' : 'Pick the day you have in mind.'; },
      guests: function () { var n = parseInt(v('guests'), 10); return n >= 1 && n <= 60 ? '' : 'How many of you? A number from 1 to 60.'; }
    };
    var check = function (n) {
      var m = rules[n](), el = E[n], er = $('#err-' + n);
      el.setAttribute('aria-invalid', m ? 'true' : 'false'); er.textContent = m; return !m;
    };
    Object.keys(rules).forEach(function (n) { E[n].addEventListener('blur', function () { check(n); }); E[n].addEventListener('input', function () { if (E[n].getAttribute('aria-invalid') === 'true') check(n); }); });
    var legacy = function (t) {
      var ta = d.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; d.body.appendChild(ta); ta.select();
      try { d.execCommand('copy'); } catch (e) {}
      d.body.removeChild(ta);
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = Object.keys(rules).filter(function (n) { return !check(n); });
      if (bad.length) { E[bad[0]].focus(); return; }
      var text = build();
      window.open(IG_DM, '_blank', 'noopener');
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(function () { legacy(text); });
      else legacy(text);
      say('Message copied: paste it in the chat');
    });
  }

  /* menu: tabs and section chips */
  var tabs = $$('.tab'), panels = $$('.panel');
  if (tabs.length) {
    var spy = [];
    var hh2 = function () { return (parseInt(getComputedStyle(head).height, 10) || 60); };
    var select = function (i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on;
      });
      if (focus) tabs[i].focus();
      spy.forEach(function (o) { o.disconnect(); }); spy = [];
      if (!('IntersectionObserver' in window)) return;
      var chips = $$('.chip', panels[i]);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          chips.forEach(function (c) {
            var on = c.getAttribute('href') === '#' + e.target.id;
            c.setAttribute('aria-current', on ? 'true' : 'false');
            if (on) { var bar = c.parentElement; bar.scrollTo({ left: c.offsetLeft - (bar.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' }); }
          });
        });
      }, { rootMargin: '-' + (hh2() + 70) + 'px 0px -60% 0px' });
      $$('.msec', panels[i]).forEach(function (s) { io.observe(s); });
      spy.push(io);
      var top = $('.menu-top');
      if (top && chips.length) {
        var tio = new IntersectionObserver(function (es) {
          if (!es[0].isIntersecting) return;
          chips.forEach(function (c, k) { c.setAttribute('aria-current', k === 0 ? 'true' : 'false'); });
          chips[0].parentElement.scrollTo({ left: 0, behavior: 'auto' });
        }, { rootMargin: '-' + (hh2() + 40) + 'px 0px 0px 0px' });
        tio.observe(top); spy.push(tio);
      }
    };
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () {
        select(k);
        history.replaceState(null, '', k ? '#la-vista-bay' : '#el-patio-oro');
        scrollTo({ top: 0, behavior: 'auto' });
      });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? (k + 1) % tabs.length : e.key === 'ArrowLeft' ? (k + tabs.length - 1) % tabs.length : -1;
        if (n >= 0) { e.preventDefault(); select(n, true); }
      });
    });
    $$('.chip').forEach(function (c) { c.addEventListener('click', function () { $$('.chip', c.closest('.panel')).forEach(function (x) { x.setAttribute('aria-current', x === c ? 'true' : 'false'); }); }); });
    var fromHash = function () {
      var h = location.hash.slice(1), t = h && d.getElementById(h);
      var i = h === 'la-vista-bay' ? 1 : t ? panels.indexOf(t.closest('.panel')) : 0;
      select(i < 0 ? 0 : i);
      if (t && i > 0) setTimeout(function () { t.scrollIntoView(); }, 30);
    };
    addEventListener('hashchange', fromHash); fromHash();
  }

  /* signature */
  (function () { var a = d.querySelector('a.sig'); if (!a) return; function play() { a.classList.remove('on'); void a.getBoundingClientRect(); a.classList.add('on'); } a.addEventListener('mouseenter', function () { if (!a.classList.contains('on')) play(); }); if (!matchMedia('(hover: none)').matches || !('IntersectionObserver' in window)) return; var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); setTimeout(play, 400); } }, { threshold: .9 }); io.observe(a); })();
})();
