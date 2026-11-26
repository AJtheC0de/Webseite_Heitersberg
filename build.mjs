// Generator für die Website der Spitex Heitersberg.
// Liest content/site.json (und content/medien.json) und schreibt alle HTML-Seiten.
// Aufruf: node build.mjs   (Node 18+, keine Pakete nötig)

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const S = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const MEDIEN = JSON.parse(readFileSync(join(ROOT, 'content/medien.json'), 'utf8'));
const K = S.kontakt;
const JAHR = new Date().getFullYear();

/* ------------------------------------------------------------------ Helfer */

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const strip = (s = '') => String(s).replace(/<[^>]+>/g, '');
const docUrl = (p) => (p.startsWith('/') ? S.seite.dokumente_basis + p : p);
const telLink = `tel:${K.telefon_link}`;
const mailText = (e) => e.replace('@', '<wbr>@');

/** Ziel eines Link-Objekts: link (intern) | url (extern) | doc (PDF) */
function ziel(o) {
  if (o.doc) return { href: docUrl(o.doc), attr: ' target="_blank" rel="noopener"', art: 'doc' };
  if (o.url) return { href: o.url, attr: ' target="_blank" rel="noopener"', art: 'extern' };
  return { href: o.link || '#', attr: '', art: 'intern' };
}

const groessen = {};
function webpGroesse(rel) {
  if (groessen[rel]) return groessen[rel];
  const p = join(ROOT, rel);
  if (!existsSync(p)) throw new Error(`Bild fehlt: ${rel}`);
  const b = readFileSync(p);
  let w = 0, h = 0;
  const typ = b.toString('ascii', 12, 16);
  if (typ === 'VP8X') { w = 1 + b.readUIntLE(24, 3); h = 1 + b.readUIntLE(27, 3); }
  else if (typ === 'VP8 ') { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; }
  else if (typ === 'VP8L') { const v = b.readUInt32LE(21); w = (v & 0x3fff) + 1; h = ((v >> 14) & 0x3fff) + 1; }
  return (groessen[rel] = { w, h });
}

/** Responsives Foto aus assets/img/fotos/<name>-800|1600.webp */
function foto(name, alt, { sizes = '100vw', cls = '', eager = false } = {}) {
  const gross = `assets/img/fotos/${name}-1600.webp`;
  const klein = `assets/img/fotos/${name}-800.webp`;
  const { w, h } = webpGroesse(gross);
  return `<img src="${gross}" srcset="${klein} 800w, ${gross} 1600w" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function bild(rel, alt, cls = '') {
  const { w, h } = webpGroesse(rel);
  return `<img src="${rel}" width="${w}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} loading="lazy" decoding="async">`;
}

/* ------------------------------------------------------------------ Icons (Linien, 24px) */

const P = {
  pfeil: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  pfeilAussen: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  telefon: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.1 9.9a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  ort: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  uhr: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  dokument: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  haus: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
  herz: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  stethoskop: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  koffer: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  kopieren: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  sprache: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  karte: '<path d="M14.1 4.1 9.9 2.3a2 2 0 0 0-1.6 0L3.6 4.4A1 1 0 0 0 3 5.3v14.2a1 1 0 0 0 1.4.9l4-1.8a2 2 0 0 1 1.6 0l4.1 1.8a2 2 0 0 0 1.6 0l4.7-2.1a1 1 0 0 0 .6-.9V3.2a1 1 0 0 0-1.4-.9l-4 1.8a2 2 0 0 1-1.5 0Z"/><path d="M15 5.8v15"/><path d="M9 2.3v15"/>',
  zitat: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
  schrift: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>'
};
const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

const SOCIAL = {
  Instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  Facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  LinkedIn: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  TikTok: '<path d="M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5"/>'
};

/* ------------------------------------------------------------------ Bausteine */

const btn = (o, cls = 'btn--primary', ico = 'pfeil') => {
  const z = ziel(o);
  const i = z.art === 'doc' ? 'dokument' : z.art === 'extern' ? 'pfeilAussen' : ico;
  return `<a class="btn ${cls}" href="${esc(z.href)}"${z.attr}><span>${o.text || o.linktext}</span>${icon(i)}</a>`;
};

const textlink = (o, text) => {
  const z = ziel(o);
  const i = z.art === 'doc' ? 'dokument' : z.art === 'extern' ? 'pfeilAussen' : 'pfeil';
  return `<a class="tlink" href="${esc(z.href)}"${z.attr}><span>${text || o.text || o.linktext}</span>${icon(i)}</a>`;
};

const kopf = (b, tag = 'h2') => (b.titel ? `<${tag} class="block__titel">${b.titel}</${tag}>` : '');

function personKarte(key, { funktion, telefon = false, klein = false } = {}) {
  const p = S.personen[key];
  if (!p) throw new Error(`Person fehlt: ${key}`);
  const f = funktion || p.funktion;
  return `<article class="person${klein ? ' person--klein' : ''}" data-reveal>
  <div class="person__bild">${bild(`assets/img/team/${key}.webp`, `Porträt ${p.name}`)}</div>
  <div class="person__text">
    <h3 class="person__name">${p.name}</h3>
    <p class="person__funktion">${f}</p>
    ${telefon ? `<a class="person__link" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>` : ''}
    ${p.email ? `<a class="person__link" href="mailto:${p.email}">${icon('mail')}<span>${mailText(p.email)}</span></a>` : ''}
  </div>
</article>`;
}

function stellenListe(liste) {
  return `<ul class="stellen">${liste.map((s) => `
  <li data-reveal><a class="stelle" href="${esc(docUrl(s.pdf))}" target="_blank" rel="noopener">
    <span class="stelle__titel">${s.titel}</span>
    ${s.pensum ? `<span class="chip">${s.pensum}</span>` : '<span></span>'}
    <span class="stelle__mehr">Inserat${icon('dokument')}</span>
  </a></li>`).join('')}
</ul>`;
}

const gemeindenChips = () => `<ul class="chips">${S.gemeinden.map((g) => `<li class="chip chip--ort">${icon('ort')}${g}</li>`).join('')}</ul>`;

function zeitenKarten() {
  return `<div class="zeiten">
  ${S.zeiten.leistungen.map((z) => `<div class="zeit" data-reveal>
    <p class="zeit__titel">${z.titel}</p>
    <p class="zeit__wert">${z.zeit}</p>
    <p class="zeit__tage">${z.tage}${z.hinweis ? ` · ${z.hinweis}` : ''}</p>
  </div>`).join('')}
  <div class="zeit zeit--buero" data-reveal>
    <p class="zeit__titel">Telefon &amp; Büro</p>
    <p class="zeit__wert">${S.zeiten.buero.map((b) => b.zeit).join('<br>')}</p>
    <p class="zeit__tage">${S.zeiten.buero[0].tage}</p>
  </div>
</div>`;
}

/* ------------------------------------------------------------------ Blöcke der Unterseiten */

const BLOECKE = {
  text: (b) => `<section class="block prose" data-reveal${b.id ? ` id="${b.id}"` : ''}>${kopf(b)}${b.html.map((h) => `<p>${h}</p>`).join('')}</section>`,

  liste: (b) => {
    const tag = b.nummeriert ? 'ol' : 'ul';
    return `<section class="block" data-reveal>${kopf(b)}${b.intro ? `<p class="block__intro">${b.intro}</p>` : ''}
  <${tag} class="${b.nummeriert ? 'nliste' : 'hakenliste'}${b.spalten ? ' hakenliste--spalten' : ''}">${b.punkte.map((p) => `<li>${b.nummeriert ? '' : icon('check')}<span>${p}</span></li>`).join('')}</${tag}>
  ${b.nachtrag ? `<p class="block__nachtrag">${b.nachtrag}</p>` : ''}</section>`;
  },

  karten: (b) => `<section class="block" data-reveal>${kopf(b)}
  <div class="karten karten--${Math.min(b.karten.length, 3)}">${b.karten.map((k) => `<div class="karte">
    <h3 class="karte__titel">${k.titel}</h3>
    ${k.text ? `<p>${k.text}</p>` : ''}${k.html || ''}
    ${k.punkte ? `<ul class="hakenliste hakenliste--eng">${k.punkte.map((p) => `<li>${icon('check')}<span>${p}</span></li>`).join('')}</ul>` : ''}
    ${k.links ? `<div class="karte__links">${k.links.map((l) => textlink(l)).join('')}</div>` : ''}
    ${k.link ? `<div class="karte__links">${textlink(k)}</div>` : ''}
  </div>`).join('')}</div></section>`,

  hinweis: (b) => `<aside class="hinweis${b.leise ? ' hinweis--leise' : ''}" data-reveal>${icon('info', 'i hinweis__icon')}<div><p class="hinweis__titel">${b.titel}</p><p>${b.html}</p></div></aside>`,

  zitat: (b) => `<figure class="zitat" data-reveal>${icon('zitat', 'i zitat__icon')}<blockquote><p>${b.text}</p></blockquote><figcaption><strong>${b.autor}</strong>${b.rolle ? `<span>${b.rolle}</span>` : ''}</figcaption></figure>`,

  bild: (b) => `<figure class="block block--bild" data-reveal>${foto(b.bild, b.alt, { sizes: '(min-width: 1100px) 720px, 100vw', cls: 'rundbild' })}</figure>`,

  personen: (b) => `<section class="block" data-reveal>${kopf(b)}${b.intro ? `<p class="block__intro">${b.intro}</p>` : ''}
  <div class="personen">${b.personen.map((k) => personKarte(k, { funktion: b.funktionen?.[k], telefon: b.telefon })).join('')}</div></section>`,

  links: (b) => `<section class="block" data-reveal>${kopf(b)}
  <div class="linkgruppen${b.spalten ? ' linkgruppen--spalten' : ''}">${b.gruppen.map((g) => `<div class="linkgruppe">
    ${g.titel ? `<h3 class="linkgruppe__titel">${g.titel}</h3>` : ''}
    <ul>${g.links.map((l) => `<li>${l.href || l.url || l.doc || l.link ? textlink(l.href ? { doc: l.href } : l) : `<span>${l.text}</span>`}</li>`).join('')}</ul>
  </div>`).join('')}</div></section>`,

  aufruf: (b) => `<section class="aufruf" data-reveal><div><h2 class="aufruf__titel">${b.titel}</h2><p>${b.text}</p></div>${btn(b, 'btn--hell')}</section>`,

  trenner: (b) => `<div class="trenner" id="${b.id}" data-reveal><p class="eyebrow">${b.eyebrow}</p><h2 class="trenner__titel">${b.titel}</h2></div>`,

  gebiet: (b) => `<section class="block" data-reveal>${kopf(b)}<p class="block__intro">Unsere umfassenden Dienstleistungen erbringen wir in diesen Gemeinden:</p>${gemeindenChips()}</section>`,

  zeiten: (b) => `<section class="block" data-reveal>${kopf(b)}${zeitenKarten()}</section>`,

  angebote_raster: () => {
    const kinder = S.navigation.find((n) => n.gruppe === 'angebote').kinder;
    const mitBild = S.startseite.angebote.karten;
    const rest = kinder.filter((k) => !mitBild.some((m) => m.link === k.link));
    return `<section class="block">
  <div class="angebote angebote--seite">${mitBild.map((a, i) => angebotKarte(a, i)).join('')}</div>
  <div class="angebote-mini">${rest.map((k) => `<a class="mini" href="${k.link}" data-reveal><span><strong>${k.text}</strong><small>${k.kurz}</small></span>${icon('pfeil')}</a>`).join('')}</div>
</section>`;
  },

  karte_gemeinden: (b) => `<section class="block" data-reveal>${kopf(b)}
  <a class="gebietskarte" href="assets/img/fotos/karte-gemeinden.webp" target="_blank" rel="noopener">${bild('assets/img/fotos/karte-gemeinden.webp', 'Karte des Einzugsgebiets mit den 12 Gemeinden der Spitex Heitersberg')}<span class="gebietskarte__hinweis">${icon('karte')} Karte vergrössern</span></a>
  ${gemeindenChips()}</section>`,

  unterseiten: (b, seite) => {
    const nav = S.navigation.find((n) => n.gruppe === seite.gruppe);
    return `<section class="block" data-reveal>${kopf(b)}<div class="angebote-mini angebote-mini--2">${nav.kinder.filter((k) => k.link !== seite.datei).map((k) => `<a class="mini" href="${k.link}"><span><strong>${k.text}</strong><small>${k.kurz}</small></span>${icon('pfeil')}</a>`).join('')}</div></section>`;
  },

  stellen: (b) => `<section class="block"${b.id ? ` id="${b.id}"` : ''} data-reveal>${kopf(b)}${b.intro ? `<p class="block__intro">${b.intro}</p>` : ''}${stellenListe(S[b.quelle || 'stellen'])}${b.nachtrag ? `<p class="block__nachtrag">${b.nachtrag}</p>` : ''}</section>`,

  finanzierung: (b) => `<section class="block" data-reveal>${kopf(b)}<div class="finanz">${b.teile.map((t, i) => `<div class="finanz__teil"><span class="finanz__nr">${i + 1}</span><h3>Anteil ${t.titel}</h3><p>${t.text}</p></div>`).join('')}</div></section>`,

  schritte: (b) => `<section class="block" data-reveal>${kopf(b)}<ol class="schritte">${b.schritte.map((s, i) => `<li class="schritt"><span class="schritt__nr">${String(i + 1).padStart(2, '0')}</span><h3>${s.titel}</h3><p>${s.text}</p></li>`).join('')}</ol></section>`,

  sprachen: (b) => `<section class="block" data-reveal>${kopf(b)}<ul class="sprachen">${b.links.map((l) => `<li><a class="sprache" href="${esc(docUrl(l.doc))}" target="_blank" rel="noopener"><span class="sprache__nativ" lang="">${l.nativ}</span><span class="sprache__de">Merkblatt ${l.text}</span>${icon('dokument')}</a></li>`).join('')}</ul></section>`,

  eckpunkte: (b) => `<section class="block">${kopf(b)}<ol class="eckpunkte">${b.punkte.map((p, i) => `<li class="eckpunkt" data-reveal style="--d:${(i % 3) * 80}ms"><span class="eckpunkt__nr">${i + 1}</span><h3>${p.titel}</h3>${p.absaetze.map((a) => `<p>${a}</p>`).join('')}</li>`).join('')}</ol></section>`,

  zertifikat: (b) => `<section class="block zertifikat" data-reveal><div class="prose">${kopf(b)}${b.html.map((h) => `<p>${h}</p>`).join('')}<p>${textlink(b.link)}</p></div><div class="zertifikat__marke">${bild('assets/img/marken/swiss-care-excellence.webp', 'Label Swiss Care Excellence Certificate, concret certified')}</div></section>`,

  mitgliedschaft: (b) => `<section class="block" data-reveal>${kopf(b)}<div class="mitglied">
  <div class="mitglied__preis"><span class="mitglied__betrag">${b.preis}</span><span>${b.einheit}</span></div>
  <ul class="hakenliste">${b.punkte.map((p) => `<li>${icon('check')}<span>${p}</span></li>`).join('')}</ul>
  <div class="mitglied__aktion">${btn({ link: b.link, text: b.linktext })}${textlink({ doc: b.statuten }, 'Statuten des Vereins (PDF)')}</div>
</div></section>`,

  spenden: () => `<section class="block" data-reveal><h2 class="block__titel">So können Sie spenden</h2><div class="spenden">
  <div class="karte spenden__bank">
    <h3 class="karte__titel">Überweisung</h3>
    <p>Ihren Beitrag schätzen wir sehr.</p>
    <div class="iban"><span class="iban__label">IBAN</span><code class="iban__nr">CH42 0900 0000 8554 9195 7</code><button class="iban__kopie" type="button" data-kopie="CH4209000000855491957" aria-label="IBAN kopieren">${icon('kopieren')}<span>Kopieren</span></button></div>
    <p class="klein">Für Direktüberweisungen können Sie den QR-Code verwenden.</p>
    <img class="qr" src="assets/img/marken/qr-code-spenden.png" width="152" height="152" alt="QR-Code für Spenden an die Spitex Heitersberg" loading="lazy">
  </div>
  <div class="karte spenden__twint">
    <h3 class="karte__titel">Mit Twint</h3>
    <p>Spenden oder ein Trinkgeld für unsere Mitarbeitenden können Sie uns auch einfach per Twint überweisen.</p>
    <div class="karte__links">${btn({ url: 'https://donate.raisenow.io/gyyvz', text: 'Spende an die Spitex' }, 'btn--primary')}${btn({ url: 'https://donate.raisenow.io/msfct', text: 'Trinkgeld für das Team' }, 'btn--rand')}</div>
    ${bild('assets/img/marken/twint.webp', 'Twint', 'twint')}
    <p class="klein">Die Abwicklung erfolgt über das externe Spendenportal raisenow.com.</p>
  </div>
</div><p class="block__nachtrag"><strong>Herzlichen Dank für Ihr Vertrauen.</strong></p></section>`,

  medien: () => {
    const nav = `<nav class="jahrnav" aria-label="Jahre">${MEDIEN.map((j) => `<a href="#jahr-${j.jahr}">${j.jahr}</a>`).join('')}</nav>`;
    return `${nav}${MEDIEN.map((j, i) => `<details class="jahr" id="jahr-${j.jahr}"${i < 2 ? ' open' : ''} data-reveal>
  <summary><h2>${j.jahr}</h2><span class="jahr__anzahl">${j.gruppen.reduce((n, g) => n + g.links.length, 0)} Beiträge</span>${icon('chevron', 'i jahr__chev')}</summary>
  <div class="jahr__inhalt">${j.gruppen.map((g) => `<div class="linkgruppe"><h3 class="linkgruppe__titel">${g.titel}</h3><ul>${g.links.map((l) => `<li>${l.href ? textlink({ doc: l.href }, l.text) : `<span class="tlink tlink--still">${l.text}</span>`}</li>`).join('')}</ul></div>`).join('')}</div>
</details>`).join('')}`;
  },

  kontaktseite: () => `<div class="kontakt">
  <div class="kontakt__karten">
    <a class="kkarte" href="${telLink}" data-reveal>${icon('telefon', 'i kkarte__icon')}<span class="kkarte__label">Telefon</span><span class="kkarte__wert">${K.telefon}</span><span class="kkarte__info">Mo – Fr, 08.00 – 12.00 / 13.00 – 17.00 Uhr</span></a>
    <a class="kkarte" href="mailto:${K.email}" data-reveal style="--d:80ms">${icon('mail', 'i kkarte__icon')}<span class="kkarte__label">E-Mail</span><span class="kkarte__wert">${K.email}</span><span class="kkarte__info">Wir antworten so schnell wie möglich.</span></a>
    <a class="kkarte" href="${K.opan}" target="_blank" rel="noopener" data-reveal style="--d:160ms">${icon('pfeilAussen', 'i kkarte__icon')}<span class="kkarte__label">Anmeldung</span><span class="kkarte__wert">Online anmelden</span><span class="kkarte__info">Am einfachsten und schnellsten mit OPAN.</span></a>
  </div>
  <aside class="hinweis" data-reveal>${icon('info', 'i hinweis__icon')}<div><p class="hinweis__titel">Kurzfristige Terminabsage ausserhalb der Bürozeiten?</p><p>Bitte melden Sie sich unter <a href="${telLink}"><strong>${K.telefon}</strong></a>. Besten Dank.</p></div></aside>
  <div class="kontakt__raster">
    <section class="formular" id="formular" data-reveal>
      <h2 class="block__titel">Kontaktformular</h2>
      <p class="block__intro">Felder mit * sind Pflichtfelder.</p>
      <form class="form" data-formular ${K.formular_action ? `action="${esc(K.formular_action)}" method="post"` : `action="mailto:${K.email}" method="post" enctype="text/plain"`} novalidate>
        <div class="form__zeile">
          <label class="feld"><span>Vorname *</span><input name="Vorname" autocomplete="given-name" required></label>
          <label class="feld"><span>Nachname *</span><input name="Nachname" autocomplete="family-name" required></label>
        </div>
        <div class="form__zeile">
          <label class="feld"><span>E-Mail-Adresse *</span><input type="email" name="E-Mail" autocomplete="email" required></label>
          <label class="feld"><span>Telefon</span><input type="tel" name="Telefon" autocomplete="tel"></label>
        </div>
        <label class="feld"><span>Meine Anfrage betrifft</span>
          <span class="select"><select name="Anliegen">
            <option value="Allgemeine Anfrage">Allgemeine Anfrage</option>
            <option value="Frage betr. Zuweisung">Frage betreffend Zuweisung</option>
            <option value="Frage betr. Angebot">Frage betreffend Angebot</option>
            <option value="Antrag Mitgliedschaft im Verein" data-wert="mitgliedschaft">Antrag Mitgliedschaft im Verein</option>
          </select>${icon('chevron')}</span></label>
        <label class="feld"><span>Betreff</span><input name="Betreff"></label>
        <label class="feld"><span>Ihre Mitteilung *</span><textarea name="Mitteilung" rows="6" required></textarea></label>
        <label class="check"><input type="checkbox" name="Datenschutz" required><span>Ich habe die <a href="datenschutz.html">Datenschutzerklärung</a> gelesen und bin einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage verwendet werden. *</span></label>
        <p class="form__fehler" role="alert" hidden>Bitte füllen Sie alle Pflichtfelder aus.</p>
        <button class="btn btn--primary" type="submit"><span>Nachricht senden</span>${icon('pfeil')}</button>
        <p class="form__ok" role="status" hidden>Danke für Ihre Anfrage. Ihr E-Mail-Programm wurde geöffnet – bitte senden Sie die vorbereitete Nachricht ab. Wir melden uns so schnell wie möglich.</p>
      </form>
    </section>
    <aside class="kontakt__ort" data-reveal>
      <div class="karte">
        <h2 class="karte__titel">Spitex Heitersberg</h2>
        <p class="adresse">${K.strasse} (${K.zusatz})<br>${K.plz_ort}</p>
        <div class="karte__links">${textlink({ url: K.route }, 'Route planen')}${textlink({ url: K.karte_osm }, 'Grössere Karte anzeigen')}</div>
      </div>
      <div class="kartenembed" data-karte="${esc(K.karte_embed)}">
        <div class="kartenembed__platzhalter">
          ${icon('karte', 'i kartenembed__icon')}
          <p>Die Karte wird von OpenStreetMap geladen. Dabei wird Ihre IP-Adresse übermittelt.</p>
          <button class="btn btn--rand btn--sm" type="button" data-karte-laden><span>Karte anzeigen</span></button>
        </div>
      </div>
      <div class="karte">
        <h2 class="karte__titel">Bürozeiten</h2>
        <p>Montag – Freitag<br>08.00 – 12.00 Uhr<br>13.00 – 17.00 Uhr</p>
      </div>
    </aside>
  </div>
</div>`,

  angaben: (b) => `<dl class="angaben" data-reveal>${b.zeilen.map((z) => `<div><dt>${z.titel}</dt><dd>${z.html}</dd></div>`).join('')}</dl>`,

  html: (b) => `<div class="prose prose--recht">${readFileSync(join(ROOT, b.datei), 'utf8')}</div>`
};

function angebotKarte(a, i) {
  return `<a class="angebot" href="${a.link}" data-reveal style="--d:${(i % 3) * 90}ms">
  <div class="angebot__bild">${foto(a.bild, '', { sizes: '(min-width: 1100px) 380px, (min-width: 700px) 50vw, 100vw' })}</div>
  <div class="angebot__text"><h3>${a.titel}</h3><p>${a.text}</p><span class="angebot__mehr">Mehr erfahren${icon('pfeil')}</span></div>
</a>`;
}

/* ------------------------------------------------------------------ Seitenleiste */

function seitenleiste(seite) {
  const sl = seite.seitenleiste || {};
  const teile = [];
  const gruppe = seite.gruppe && S.navigation.find((n) => n.gruppe === seite.gruppe);

  if (sl.kontakt) {
    const p = S.personen[sl.kontakt.person];
    teile.push(`<section class="side side--person" data-reveal>
  <p class="side__label">${sl.kontakt.titel}</p>
  <div class="side__person">${bild(`assets/img/team/${sl.kontakt.person}.webp`, `Porträt ${p.name}`)}<div><p class="side__name">${p.name}</p><p class="side__funktion">${p.funktion}</p></div></div>
  ${sl.kontakt.text ? `<p class="side__text">${sl.kontakt.text}</p>` : ''}
  <a class="side__link" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>
  <a class="side__link" href="mailto:${sl.kontakt.email || p.email}">${icon('mail')}<span>${mailText(sl.kontakt.email || p.email)}</span></a>
</section>`);
  }
  if (sl.kontakt_allgemein) {
    teile.push(`<section class="side" data-reveal><p class="side__label">Kontakt</p><p class="side__text">Nehmen Sie mit uns Kontakt auf – Montag bis Freitag, 08.00 – 12.00 und 13.00 – 17.00 Uhr.</p>
  <a class="side__link" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>
  <a class="side__link" href="mailto:${K.email}">${icon('mail')}<span>${K.email}</span></a></section>`);
  }
  if (sl.anmeldung) {
    teile.push(`<section class="side side--anmeldung" data-reveal>
  <p class="side__label">Anmeldung</p>
  <p class="side__text">Am einfachsten und schnellsten melden Sie sich online an – oder rufen Sie uns an.</p>
  ${btn({ url: K.opan, text: 'Online anmelden' }, 'btn--hell btn--block')}
  <a class="side__link side__link--hell" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>
  <p class="side__klein">Fachpersonen: <a href="mailto:${K.email_hin}">${K.email_hin}</a></p>
</section>`);
  }
  if (sl.downloads?.length) {
    teile.push(`<section class="side" data-reveal><p class="side__label">Downloads</p><ul class="downloads">${sl.downloads.map((d) => `<li><a href="${esc(docUrl(d.doc))}" target="_blank" rel="noopener">${icon('dokument')}<span><strong>${d.text}</strong><small>${d.info}</small></span></a></li>`).join('')}</ul></section>`);
  }
  if (sl.verein) {
    teile.push(`<section class="side side--sand" data-reveal><p class="side__label">Vergünstigter Tarif</p><p class="side__text">Vereinsmitglieder profitieren bei Hauswirtschaft und Betreuung von vergünstigten Tarifen – für Fr. 50.00 pro Jahr.</p>${textlink({ link: 'verein-und-spenden.html' }, 'Mitglied werden')}</section>`);
  }
  if (gruppe && !seite.breit) {
    teile.push(`<nav class="side side--nav" aria-label="${gruppe.text}" data-reveal><p class="side__label">${gruppe.text}</p><ul>${gruppe.kinder.map((k) => `<li><a href="${k.link}"${k.link === seite.datei ? ' aria-current="page"' : ''}>${k.text}${icon('pfeil')}</a></li>`).join('')}</ul></nav>`);
  }
  return teile.join('\n');
}

/* ------------------------------------------------------------------ Layout */

function header(aktiv) {
  const navItems = S.navigation.map((n) => {
    const istAktiv = aktiv.gruppe ? n.gruppe === aktiv.gruppe : n.link === aktiv.datei;
    if (!n.kinder) return `<li class="nav__item"><a class="nav__link" href="${n.link}"${istAktiv ? ' aria-current="page"' : ''}>${n.text}</a></li>`;
    return `<li class="nav__item nav__item--sub" data-sub>
      <button class="nav__link${istAktiv ? ' is-aktiv' : ''}" type="button" aria-expanded="false" aria-controls="sub-${n.gruppe}">${n.text}${icon('chevron', 'i nav__chev')}</button>
      <div class="nav__sub" id="sub-${n.gruppe}">
        <div class="nav__sub-in">
          <div class="nav__sub-intro">
            <p class="eyebrow">${n.text}</p>
            <p>${n.intro}</p>
            ${textlink({ link: n.link }, n.gruppe === 'angebote' ? 'Alle Angebote' : 'Zur Übersicht')}
          </div>
          <ul class="nav__sub-liste">${n.kinder.map((k) => `<li><a href="${k.link}"${k.link === aktiv.datei ? ' aria-current="page"' : ''}><strong>${k.text}</strong><small>${k.kurz}</small></a></li>`).join('')}</ul>
        </div>
      </div>
    </li>`;
  }).join('');

  const mobil = S.navigation.map((n) => n.kinder
    ? `<details class="mnav__gruppe"${aktiv.gruppe === n.gruppe ? ' open' : ''}><summary>${n.text}${icon('chevron')}</summary><ul>${n.kinder.map((k) => `<li><a href="${k.link}"${k.link === aktiv.datei ? ' aria-current="page"' : ''}>${k.text}</a></li>`).join('')}</ul></details>`
    : `<a class="mnav__link" href="${n.link}"${n.link === aktiv.datei ? ' aria-current="page"' : ''}>${n.text}</a>`).join('');

  return `<a class="skip" href="#inhalt">Zum Inhalt springen</a>
<div class="topbar">
  <div class="wrap topbar__in">
    <p class="topbar__info">${icon('uhr')}<span>Pflege täglich 07.00 – 22.00 Uhr<span class="topbar__weg"> · Büro Mo – Fr 08.00 – 12.00 / 13.00 – 17.00 Uhr</span></span></p>
    <div class="topbar__aktionen">
      <a href="mailto:${K.email}" class="topbar__mail">${icon('mail')}<span>${K.email}</span></a>
      <div class="schrift" role="group" aria-label="Schriftgrösse">
        <button type="button" data-schrift="normal" aria-pressed="true" aria-label="Normale Schrift">A</button>
        <button type="button" data-schrift="gross" aria-pressed="false" aria-label="Grosse Schrift">A<sup>+</sup></button>
      </div>
    </div>
  </div>
</div>
<header class="nav" data-nav>
  <div class="wrap nav__in">
    <a class="nav__logo" href="index.html" aria-label="Spitex Heitersberg – zur Startseite"><img src="${S.marke.logo}" width="453" height="143" alt="Spitex Heitersberg – Überall für alle"></a>
    <nav class="nav__haupt" aria-label="Hauptnavigation"><ul class="nav__liste">${navItems}</ul></nav>
    <div class="nav__aktion">
      <a class="nav__tel" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>
      <a class="btn btn--primary btn--sm nav__cta" href="${K.opan}" target="_blank" rel="noopener"><span>Anmelden</span>${icon('pfeil')}</a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="mobilmenue" aria-label="Menü öffnen"><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mnav" id="mobilmenue" hidden>
  <nav class="mnav__in" aria-label="Mobile Navigation">
    <a class="mnav__link" href="index.html"${aktiv.datei === 'index.html' ? ' aria-current="page"' : ''}>Startseite</a>
    ${mobil}
    <div class="mnav__aktion">
      <a class="btn btn--primary btn--block" href="${telLink}">${icon('telefon')}<span>${K.telefon} anrufen</span></a>
      <a class="btn btn--rand btn--block" href="${K.opan}" target="_blank" rel="noopener"><span>Online anmelden</span>${icon('pfeilAussen')}</a>
    </div>
  </nav>
</div>`;
}

function footer() {
  const angebote = S.navigation.find((n) => n.gruppe === 'angebote').kinder;
  const ueber = S.navigation.find((n) => n.gruppe === 'organisation').kinder;
  return `<footer class="footer">
  <div class="wrap">
    <div class="footer__oben">
      <div class="footer__marke">
        <img src="${S.marke.logo_weiss}" width="453" height="143" alt="Spitex Heitersberg – Überall für alle" class="footer__logo" loading="lazy">
        <p>Pflege, Betreuung und Hauswirtschaft zu Hause – für die Menschen in 12 Gemeinden der Region Heitersberg.</p>
        <img src="assets/img/marken/swiss-care-excellence-weiss.webp" width="${webpGroesse('assets/img/marken/swiss-care-excellence-weiss.webp').w}" height="${webpGroesse('assets/img/marken/swiss-care-excellence-weiss.webp').h}" alt="Swiss Care Excellence Certificate" class="footer__label" loading="lazy">
      </div>
      <div class="footer__spalte">
        <h2>Kontakt</h2>
        <p>Spitex Heitersberg<br>${K.strasse}<br>${K.plz_ort}</p>
        <p><a href="${telLink}">${K.telefon}</a><br><a href="mailto:${K.email}">${K.email}</a></p>
        <p class="footer__klein">Büro Mo – Fr<br>08.00 – 12.00 / 13.00 – 17.00 Uhr</p>
      </div>
      <div class="footer__spalte">
        <h2>Angebote</h2>
        <ul>${angebote.map((k) => `<li><a href="${k.link}">${k.text}</a></li>`).join('')}</ul>
      </div>
      <div class="footer__spalte">
        <h2>Über uns</h2>
        <ul>${ueber.map((k) => `<li><a href="${k.link}">${k.text}</a></li>`).join('')}<li><a href="zuweisende.html">Für Zuweisende</a></li><li><a href="jobs.html">Jobs &amp; Bildung</a></li></ul>
      </div>
    </div>
    <div class="footer__unten">
      <p>© ${JAHR} Verein Spitex Heitersberg</p>
      <ul class="footer__recht">${S.footer.rechtstexte.map((r) => `<li><a href="${r.link}">${r.text}</a></li>`).join('')}<li><a href="${K.feedback}" target="_blank" rel="noopener">Kundenfeedback</a></li></ul>
      <ul class="footer__social">${S.social.map((s) => `<li><a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.name}"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SOCIAL[s.name]}</svg></a></li>`).join('')}</ul>
    </div>
  </div>
</footer>`;
}

function layout({ datei, titel, meta, gruppe, inhalt, ogBild }) {
  const url = `${S.seite.url}/${datei === 'index.html' ? '' : datei}`;
  const ld = {
    '@context': 'https://schema.org', '@type': 'MedicalOrganization', name: S.seite.name, slogan: S.seite.claim,
    url: S.seite.url, telephone: '+41 56 481 70 80', email: K.email,
    address: { '@type': 'PostalAddress', streetAddress: K.strasse, postalCode: '5507', addressLocality: 'Mellingen', addressCountry: 'CH' },
    areaServed: S.gemeinden
  };
  const og = `assets/img/fotos/${ogBild || 'pflege'}-1600.webp`;
  return `<!doctype html>
<html lang="${S.seite.sprache}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titel)}</title>
<meta name="description" content="${esc(meta)}">
${S.seite.vorschau_noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(titel)}">
<meta property="og:description" content="${esc(meta)}">
<meta property="og:image" content="${S.seite.url}/${og}">
<meta property="og:locale" content="de_CH">
<meta name="theme-color" content="${S.marke.farben.blau}">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/newsreader-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/styles.css">
<script>try{if(localStorage.getItem('schrift')==='gross')document.documentElement.classList.add('schrift-gross')}catch(e){}document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body${gruppe ? ` data-gruppe="${gruppe}"` : ''}>
${header({ datei, gruppe })}
<main id="inhalt">
${inhalt}
</main>
${footer()}
<script src="assets/js/main.js" defer></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ Startseite */

function startseite() {
  const h = S.startseite;
  const hero = `<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__text">
      <p class="eyebrow hero__an" style="--d:0ms">${h.hero.eyebrow}</p>
      <h1 class="hero__titel hero__an" style="--d:90ms">${h.hero.titel}</h1>
      <p class="hero__lead hero__an" style="--d:180ms">${h.hero.text}</p>
      <div class="hero__aktion hero__an" style="--d:270ms">
        ${btn({ url: K.opan, text: 'Online anmelden' })}
        <a class="btn btn--rand" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>
      </div>
      <ul class="hero__vertrauen hero__an" style="--d:360ms">
        <li>${icon('check')}<span>Swiss Care Excellence zertifiziert</span></li>
        <li>${icon('check')}<span>Non-Profit, im Auftrag von 12 Gemeinden</span></li>
      </ul>
    </div>
    <div class="hero__medien">
      <div class="hero__bild">${foto(h.hero.bild, h.hero.bild_alt, { sizes: '(min-width: 1000px) 50vw, 100vw', eager: true })}</div>
      <div class="hero__karte">
        <span class="hero__punkt" aria-hidden="true"></span>
        <div><p class="hero__karte-titel">${h.hero.karte_titel}</p><p>${h.hero.karte_text}</p></div>
      </div>
    </div>
  </div>
</section>`;

  const fakten = `<section class="fakten" aria-label="Die Spitex Heitersberg in Zahlen">
  <div class="wrap"><div class="fakten__in">${h.fakten.map((f, i) => `<div class="fakt" data-reveal style="--d:${i * 80}ms"><p class="fakt__zahl">${f.zahl}</p><p class="fakt__text">${f.text}</p></div>`).join('')}</div></div>
</section>`;

  const einstiege = `<section class="abschnitt">
  <div class="wrap">
    <div class="abschnitt__kopf" data-reveal><h2 class="titel-2">${h.einstiege.titel}</h2></div>
    <div class="einstiege">${h.einstiege.liste.map((e, i) => `<a class="einstieg" href="${e.link}" data-reveal style="--d:${i * 80}ms">
      <span class="einstieg__icon">${icon(e.icon)}</span>
      <h3>${e.titel}</h3>
      <p>${e.text}</p>
      <span class="einstieg__mehr">${e.linktext}${icon('pfeil')}</span>
    </a>`).join('')}</div>
  </div>
</section>`;

  const a = h.angebote;
  const angebote = `<section class="abschnitt abschnitt--creme">
  <div class="wrap">
    <div class="abschnitt__kopf abschnitt__kopf--split" data-reveal>
      <div><p class="eyebrow">${a.eyebrow}</p><h2 class="titel-2">${a.titel}</h2></div>
      <p class="abschnitt__lead">${a.text}</p>
    </div>
    <div class="angebote">${a.karten.map((k, i) => angebotKarte(k, i)).join('')}</div>
    <div class="angebote__weitere" data-reveal>${a.weitere.map((w) => textlink({ link: w.link }, w.text)).join('')}</div>
  </div>
</section>`;

  const u = h.umzug;
  const umzug = `<section class="abschnitt">
  <div class="wrap split">
    <div class="split__bild" data-reveal>${foto(u.bild, u.bild_alt, { sizes: '(min-width: 1000px) 50vw, 100vw', cls: 'rundbild' })}</div>
    <div class="split__text" data-reveal style="--d:120ms">
      <p class="eyebrow">${u.eyebrow}</p>
      <h2 class="titel-2">${u.titel}</h2>
      <p>${u.text}</p>
      <div class="adresskarte">${icon('ort', 'i adresskarte__icon')}<p><strong>Spitex Heitersberg</strong><br>${K.strasse} (${K.zusatz})<br>${K.plz_ort}</p></div>
      <p class="klein">${u.hinweis}</p>
      ${textlink({ link: 'kontakt.html' }, 'Anfahrt und Kontakt')}
    </div>
  </div>
</section>`;

  const q = h.qualitaet;
  const qualitaet = `<section class="qualitaet">
  <div class="wrap qualitaet__in">
    <div class="qualitaet__text" data-reveal>
      <p class="eyebrow eyebrow--hell">${q.eyebrow}</p>
      <h2 class="titel-2">${q.titel}</h2>
      <p>${q.text}</p>
      <div class="qualitaet__links">${q.links.map((l) => btn(l.doc ? { doc: l.doc, text: l.text } : { link: l.link, text: l.text }, l.doc ? 'btn--glas' : 'btn--hell')).join('')}</div>
    </div>
    <figure class="qualitaet__zitat" data-reveal style="--d:120ms">
      <img src="assets/img/marken/swiss-care-excellence-weiss.webp" width="${webpGroesse('assets/img/marken/swiss-care-excellence-weiss.webp').w}" height="${webpGroesse('assets/img/marken/swiss-care-excellence-weiss.webp').h}" alt="Swiss Care Excellence Certificate – concret certified" loading="lazy" class="qualitaet__label">
      <blockquote><p>«${q.zitat}»</p></blockquote>
      <figcaption><strong>${q.zitat_autor}</strong><span>${q.zitat_rolle}</span></figcaption>
    </figure>
  </div>
</section>`;

  const ak = h.aktuelles;
  const aktuelles = `<section class="abschnitt">
  <div class="wrap">
    <div class="abschnitt__kopf abschnitt__kopf--split" data-reveal>
      <div><p class="eyebrow">${ak.eyebrow}</p><h2 class="titel-2">${ak.titel}</h2></div>
      ${textlink({ link: 'medien.html' }, 'Alle Medien und Publikationen')}
    </div>
    <div class="news">${ak.beitraege.map((b, i) => { const z = ziel(b); return `<article class="newsitem" data-reveal style="--d:${(i % 3) * 90}ms">
      <a href="${esc(z.href)}"${z.attr} class="newsitem__link">
        <div class="newsitem__bild">${b.marke ? `<div class="newsitem__marke">${bild('assets/img/' + b.marke, 'Label Förderkreis Gesundheit & Soziales Aargau, Bronze-Förderpartnerin 2026')}</div>` : foto(b.bild, '', { sizes: '(min-width: 1100px) 380px, (min-width: 700px) 50vw, 100vw' })}</div>
        <p class="newsitem__kat">${b.kategorie}</p>
        <h3>${b.titel}</h3>
        <p>${b.text}</p>
        <span class="tlink">${b.linktext}${icon(z.art === 'doc' ? 'dokument' : 'pfeil')}</span>
      </a>
    </article>`; }).join('')}</div>
  </div>
</section>`;

  const j = h.jobs;
  const jobs = `<section class="abschnitt abschnitt--creme">
  <div class="wrap split split--jobs">
    <div class="split__text" data-reveal>
      <p class="eyebrow">${j.eyebrow}</p>
      <h2 class="titel-2">${j.titel}</h2>
      <p>${j.text}</p>
      <div class="split__bild split__bild--klein">${foto(j.bild, j.bild_alt, { sizes: '(min-width: 1000px) 40vw, 100vw', cls: 'rundbild' })}</div>
    </div>
    <div data-reveal style="--d:120ms">
      ${stellenListe(S.stellen.slice(0, 6))}
      <div class="split__aktion">${btn({ link: 'jobs.html', text: `Alle ${S.stellen.length} offenen Stellen` })}</div>
    </div>
  </div>
</section>`;

  const infos = `<section class="abschnitt">
  <div class="wrap">
    <div class="abschnitt__kopf" data-reveal><p class="eyebrow">Wichtige Infos</p><h2 class="titel-2">Gut zu wissen</h2></div>
    <div class="infos">
      <div class="info" data-reveal>
        <h3>${icon('uhr')}Zeiten</h3>
        ${zeitenKarten()}
      </div>
      <div class="info" data-reveal style="--d:100ms">
        <h3>${icon('ort')}Unser Einsatzgebiet</h3>
        <p>Wir erbringen unsere Dienstleistungen in diesen 12 Gemeinden:</p>
        ${gemeindenChips()}
      </div>
    </div>
  </div>
</section>`;

  const cta = `<section class="schluss">
  <div class="wrap"><div class="schluss__in" data-reveal>
    <div>
      <h2 class="titel-2">Wir sind gerne für Sie da.</h2>
      <p>Haben Sie Fragen oder möchten Sie Unterstützung anfragen? Rufen Sie uns an oder melden Sie sich direkt online an.</p>
    </div>
    <div class="schluss__aktion">
      <a class="btn btn--hell btn--gross" href="${telLink}">${icon('telefon')}<span>${K.telefon}</span></a>
      ${btn({ url: K.opan, text: 'Online anmelden' }, 'btn--glas btn--gross')}
    </div>
    <p class="schluss__klein">Fachpersonen melden per HIN an: <a href="mailto:${K.email_hin}">${K.email_hin}</a> · <a href="${K.feedback}" target="_blank" rel="noopener">Kundenfeedback geben</a></p>
  </div></div>
</section>`;

  return layout({ datei: 'index.html', titel: h.titel, meta: h.meta, inhalt: [hero, fakten, einstiege, angebote, umzug, qualitaet, aktuelles, jobs, infos, cta].join('\n') });
}

/* ------------------------------------------------------------------ Unterseiten */

function unterseite(key, seite) {
  seite.datei = `${key}.html`;
  const gruppe = seite.gruppe && S.navigation.find((n) => n.gruppe === seite.gruppe);
  const krumen = [`<li><a href="index.html">Startseite</a></li>`];
  if (gruppe && gruppe.link !== seite.datei) krumen.push(`<li><a href="${gruppe.link}">${gruppe.text}</a></li>`);
  krumen.push(`<li><span aria-current="page">${seite.titel}</span></li>`);

  const kopfbereich = `<section class="phero${seite.bild ? ' phero--bild' : ''}${seite.klein ? ' phero--klein' : ''}">
  <div class="wrap phero__in">
    <div class="phero__text">
      <nav aria-label="Brotkrümelnavigation"><ol class="krumen hero__an" style="--d:0ms">${krumen.join('')}</ol></nav>
      <p class="eyebrow hero__an" style="--d:60ms">${seite.eyebrow}</p>
      <h1 class="phero__titel hero__an" style="--d:120ms">${seite.h1}</h1>
      ${seite.lead ? `<p class="phero__lead hero__an" style="--d:180ms">${seite.lead}</p>` : ''}
    </div>
    ${seite.bild ? `<div class="phero__bild">${foto(seite.bild, seite.bild_alt, { sizes: '(min-width: 1000px) 45vw, 100vw', eager: true })}</div>` : ''}
  </div>
</section>`;

  const bloecke = seite.bloecke.map((b) => {
    const f = BLOECKE[b.typ];
    if (!f) throw new Error(`Unbekannter Block "${b.typ}" auf Seite ${key}`);
    return f(b, seite);
  }).join('\n');

  const side = seitenleiste(seite);
  const breit = seite.breit || !side;
  const subnav = seite.breit && gruppe ? `<nav class="subnav" aria-label="${gruppe.text}"><div class="wrap"><ul>${gruppe.kinder.map((k) => `<li><a href="${k.link}"${k.link === seite.datei ? ' aria-current="page"' : ''}>${k.text}</a></li>`).join('')}</ul></div></nav>` : '';
  const inhalt = `${kopfbereich}
${subnav}
<div class="wrap seite${breit ? ' seite--breit' : ''}${seite.klein ? ' seite--schmal' : ''}">
  <div class="seite__haupt">${bloecke}</div>
  ${side ? `<aside class="seite__neben" aria-label="Weitere Informationen">${side}</aside>` : ''}
</div>`;

  return layout({ datei: seite.datei, titel: `${seite.titel} – ${S.seite.name}`, meta: seite.meta, gruppe: seite.gruppe, inhalt, ogBild: seite.bild });
}

/* ------------------------------------------------------------------ Schreiben */

const geschrieben = [];
const schreibe = (datei, html) => { writeFileSync(join(ROOT, datei), html); geschrieben.push(datei); };

schreibe('index.html', startseite());
for (const [key, seite] of Object.entries(S.seiten)) schreibe(`${key}.html`, unterseite(key, seite));

// Prüfen, ob alle internen Links auf existierende Seiten zeigen
const vorhanden = new Set(geschrieben);
const fehler = [];
for (const d of geschrieben) {
  const html = readFileSync(join(ROOT, d), 'utf8');
  for (const [, href] of html.matchAll(/href="([^"#?:]+\.html)/g)) if (!vorhanden.has(href)) fehler.push(`${d} → ${href}`);
  for (const [, src] of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) if (!existsSync(join(ROOT, src))) fehler.push(`${d} → ${src}`);
}
console.log(`${geschrieben.length} Seiten geschrieben.`);
if (fehler.length) { console.error('Fehlerhafte Verweise:\n' + [...new Set(fehler)].join('\n')); process.exit(1); }
