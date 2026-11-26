/* Spitex Heitersberg – Navigation, dezente Animationen, Schriftgrösse, Formular */
(function () {
  'use strict';
  var html = document.documentElement;
  var body = document.body;

  /* Header beim Scrollen kompakter */
  var nav = document.querySelector('[data-nav]');
  var gescrollt = false;
  function onScroll() {
    var jetzt = window.scrollY > 24;
    if (jetzt !== gescrollt) { gescrollt = jetzt; nav.classList.toggle('is-gescrollt', jetzt); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Dropdowns: Hover mit kleiner Verzögerung, Klick und Tastatur */
  var subs = Array.prototype.slice.call(document.querySelectorAll('[data-sub]'));
  var hoverFaehig = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function setze(li, offen) {
    li.classList.toggle('is-offen', offen);
    li.querySelector('button').setAttribute('aria-expanded', offen ? 'true' : 'false');
  }
  function alleZu(ausser) { subs.forEach(function (li) { if (li !== ausser) setze(li, false); }); }
  subs.forEach(function (li) {
    var btn = li.querySelector('button');
    var timer;
    btn.addEventListener('click', function () {
      var offen = !li.classList.contains('is-offen');
      alleZu(li); setze(li, offen);
    });
    if (hoverFaehig) {
      li.addEventListener('mouseenter', function () { clearTimeout(timer); timer = setTimeout(function () { alleZu(li); setze(li, true); }, 90); });
      li.addEventListener('mouseleave', function () { clearTimeout(timer); timer = setTimeout(function () { setze(li, false); }, 180); });
    }
    li.addEventListener('focusout', function (e) { if (!li.contains(e.relatedTarget)) setze(li, false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var offen = subs.filter(function (li) { return li.classList.contains('is-offen'); })[0];
    if (offen) { setze(offen, false); offen.querySelector('button').focus(); }
    if (burger && burger.getAttribute('aria-expanded') === 'true') { menue(false); burger.focus(); }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('[data-sub]')) alleZu(null); });

  /* Mobilmenü */
  var burger = document.querySelector('.burger');
  var mnav = document.getElementById('mobilmenue');
  function menue(offen) {
    burger.setAttribute('aria-expanded', offen ? 'true' : 'false');
    burger.setAttribute('aria-label', offen ? 'Menü schliessen' : 'Menü öffnen');
    body.classList.toggle('menue-offen', offen);
    if (offen) {
      mnav.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { mnav.classList.add('is-offen'); }); });
    } else {
      mnav.classList.remove('is-offen');
      setTimeout(function () { if (!mnav.classList.contains('is-offen')) mnav.hidden = true; }, 300);
    }
  }
  if (burger && mnav) {
    burger.addEventListener('click', function () { menue(burger.getAttribute('aria-expanded') !== 'true'); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) menue(false); });
    window.matchMedia('(min-width: 1021px)').addEventListener('change', function (m) { if (m.matches) menue(false); });
  }

  /* Dezentes Einblenden beim Scrollen */
  var reveal = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && reveal.length) {
    var io = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('ist-sichtbar');
        io.unobserve(el);
        // Nach dem Einblenden Verzögerung entfernen, damit Hover sofort reagiert
        setTimeout(function () { el.style.setProperty('--d', '0ms'); }, 1100);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveal.forEach(function (el) { io.observe(el); });
  } else {
    reveal.forEach(function (el) { el.classList.add('ist-sichtbar'); });
  }

  /* Schriftgrösse */
  var schriftBtns = document.querySelectorAll('[data-schrift]');
  function schrift(wert) {
    html.classList.toggle('schrift-gross', wert === 'gross');
    schriftBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-schrift') === wert ? 'true' : 'false'); });
    try { localStorage.setItem('schrift', wert); } catch (e) { /* nicht verfügbar */ }
  }
  schriftBtns.forEach(function (b) { b.addEventListener('click', function () { schrift(b.getAttribute('data-schrift')); }); });
  if (html.classList.contains('schrift-gross')) schrift('gross');

  /* IBAN kopieren */
  document.querySelectorAll('[data-kopie]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-kopie');
      var fertig = function () {
        b.classList.add('ist-kopiert'); b.querySelector('span').textContent = 'Kopiert';
        setTimeout(function () { b.classList.remove('ist-kopiert'); b.querySelector('span').textContent = 'Kopieren'; }, 2200);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(fertig, function () {});
    });
  });

  /* Karte erst nach Klick laden (Datenschutz) */
  document.querySelectorAll('[data-karte-laden]').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('[data-karte]');
      var f = document.createElement('iframe');
      f.src = box.getAttribute('data-karte');
      f.title = 'Karte: Spitex Heitersberg, Industriestrasse 12, Mellingen';
      f.loading = 'lazy';
      box.innerHTML = '';
      box.appendChild(f);
    });
  });

  /* Kontaktformular: Prüfung und (ohne Server) Versand über das E-Mail-Programm */
  var form = document.querySelector('[data-formular]');
  if (form) {
    var params = new URLSearchParams(location.search);
    if (params.get('betreff') === 'mitgliedschaft') {
      var opt = form.querySelector('option[data-wert="mitgliedschaft"]');
      if (opt) opt.selected = true;
      form.elements['Betreff'].value = 'Antrag Mitgliedschaft im Verein';
    }
    var fehler = form.querySelector('.form__fehler');
    var ok = form.querySelector('.form__ok');
    form.addEventListener('submit', function (e) {
      var gueltig = true;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (f) {
        var leer = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.value));
        (f.type === 'checkbox' ? f.closest('.check') : f).classList.toggle('ist-fehler', leer);
        if (leer) gueltig = false;
      });
      fehler.hidden = gueltig;
      if (!gueltig) { e.preventDefault(); var erstes = form.querySelector('.ist-fehler input, input.ist-fehler, textarea.ist-fehler'); if (erstes) erstes.focus(); return; }
      if (form.getAttribute('action').indexOf('mailto:') !== 0) return; // echter Versand an Server
      e.preventDefault();
      var el = form.elements;
      var zeilen = ['Vorname', 'Nachname', 'E-Mail', 'Telefon', 'Anliegen'].map(function (n) { return n + ': ' + (el[n].value || '–'); });
      zeilen.push('', el['Mitteilung'].value);
      var betreff = (el['Betreff'].value || el['Anliegen'].value) + ' – Anfrage über die Website';
      location.href = form.getAttribute('action').split('?')[0] + '?subject=' + encodeURIComponent(betreff) + '&body=' + encodeURIComponent(zeilen.join('\n'));
      ok.hidden = false;
    });
  }
})();
