# Spitex Heitersberg – Website (Redesign-Vorschau)

Statische, responsive Website mit 24 Seiten, ohne Framework und ohne Anfragen an Drittanbieter (Schriften selbst gehostet, Karte erst nach Klick). Sie bildet alle Inhalte von www.spitex-heitersberg.ch ab.

| Bereich | Dateien |
|---|---|
| Startseite | `index.html` |
| Angebote | `angebote.html`, `pflege.html`, `wund-und-fusspflege.html`, `palliative-care.html`, `psychiatrische-spitex.html`, `betreuung-hauswirtschaft.html`, `pflegende-angehoerige.html`, `weitere-dienstleistungen.html`, `fremdsprachige.html`, `tarife.html` |
| Über uns | `organisation.html`, `geschaeftsstelle.html`, `vorstand.html`, `qualitaet.html`, `strategie.html`, `verein-und-spenden.html`, `medien.html`, `partner.html` |
| Weitere | `zuweisende.html`, `jobs.html`, `kontakt.html`, `impressum.html`, `datenschutz.html` |

## Gestaltung

- Schriften: **Newsreader** (Titel) und **Inter** (Text), SIL Open Font License, in `assets/fonts/`.
- Farben aus dem Logo: Blau `#154F90`, Grün der Uniformen als Akzent, warmes Creme als Hintergrund.
- Für alle Altersgruppen: Grundschrift 17 px, Schalter «A / A+» oben rechts (vergrössert alles um 15 %, wird gemerkt), grosse Klickflächen, gute Kontraste, Tastaturbedienung, «Zum Inhalt springen».
- Animationen: dezentes Einblenden beim Scrollen, kompakter werdender Header, Unterstrich-Animation in der Navigation. Bei «Bewegung reduzieren» im Betriebssystem sind alle Animationen aus.

## Inhalte pflegen

Alle Inhalte stehen in **`content/site.json`** (Kontakt, Zeiten, Gemeinden, Navigation, Personen, offene Stellen, Startseite, alle Unterseiten). Das Medienarchiv steht in `content/medien.json`, die Datenschutzerklärung in `content/rechtliches/datenschutz.html`.

Danach im Projektordner ausführen:

```bash
node build.mjs
```

Das erzeugt alle HTML-Seiten neu und meldet kaputte interne Links oder fehlende Bilder. Nötig ist Node 18 oder neuer, Pakete braucht es keine. Die HTML-Dateien nicht direkt bearbeiten.

Häufige Änderungen:
- **Stelle hinzufügen/entfernen:** `stellen` (erscheint auf Startseite und Jobs-Seite).
- **Person ändern:** `personen` (Foto als `assets/img/team/<schlüssel>.webp`, ca. 520 px breit).
- **Neues Foto:** als `assets/img/fotos/<name>-1600.webp` und `<name>-800.webp` ablegen und mit `<name>` verwenden.

## Vor dem Livegang

1. **PDFs:** Alle Dokumente (Prospekte, Inserate, Monitor, Jahresberichte, rund 140 Dateien) werden über `seite.dokumente_basis` weiterhin von `https://www.spitex-heitersberg.ch/wp-content/...` geladen. Wird WordPress abgeschaltet, die Dateien unter denselben Pfaden mitnehmen oder `dokumente_basis` anpassen.
2. **Kontaktformular:** Ohne Server öffnet das Formular das E-Mail-Programm mit vorbereiteter Nachricht. Für echten Versand einen Formular-Endpunkt in `kontakt.formular_action` eintragen.
3. **`seite.vorschau_noindex` auf `false` setzen**, damit Suchmaschinen indexieren.
4. **Datenschutzerklärung prüfen:** Sie erwähnt Google Fonts, FontAwesome und eine direkt eingebettete OpenStreetMap-Karte. Die neue Website nutzt keine externen Schriften, und die Karte lädt erst nach Klick.
5. **Weiterleitungen** von den alten Adressen einrichten, z. B. `/angebote-und-dienstleistungen/pflege-allgemein/` → `/pflege.html`, `/ueber-unsere-organisation/geschaeftsstelle/` → `/geschaeftsstelle.html`, `/jobs-und-berufsbildung/` → `/jobs.html`, `/infos-fuer-zuweisende/` → `/zuweisende.html`.

## Struktur

```
*.html                       ← generiert
content/site.json            ← Inhalte
content/medien.json          ← Medienarchiv
content/rechtliches/         ← Datenschutzerklärung
build.mjs                    ← Generator
assets/css/styles.css        ← Gestaltung
assets/js/main.js            ← Navigation, Einblenden, Schriftgrösse, Formular, Karte
assets/img/                  ← Logo (blau/weiss), Favicon, Fotos (WebP), Team, Labels
assets/img/orig/             ← Originalbilder der heutigen Website (nicht veröffentlichen, in .gitignore)
assets/fonts/                ← Inter, Newsreader
```
