# Prankl Maschinenbau – Karriereseite

Recruiting-Landingpage der **Prankl Maschinenbau GmbH & Co. KG**, Rimsting.
Ausgeschriebene Stellen: **Schweißer (m/w/d)** und **Bediener Abkantpresse (m/w/d)**
– und ausschließlich diese zwei. Keine Initiativbewerbung, kein „weitere
Stellen“-Bereich, keine Links auf andere Vakanzen.

Aufbau 1:1 wie die ALWA-Seite (`saviold.github.io/alwa-gmbh`): Topbar,
Sticky-Mobile-CTA, Hero, Trust-Band, Stellen, Benefits, Ablauf, Mid-CTA,
Bewerbungsformular, FAQ, Footer.

## Inhalt

- `index.html` – die komplette Seite (self-contained, kein Build-Schritt nötig)
- `bilder/` – Logo und Fotos, übernommen von prankl-maschinenbau.de
- `creatives/` – Meta-Ads-Creatives, Facebook-Profil- und Titelbild, Werbetexte
- `creatives/fachkraeftekompass/` – Meta-Creatives mit Absender Fachkräfte Kompass (anonym)
- `telefon-checkliste.md` – Spickzettel fürs Erstgespräch am Telefon
- `.nojekyll` – sorgt dafür, dass GitHub Pages die Dateien 1:1 ausliefert

## Live schalten (GitHub Pages)

Repo-Settings → **Pages** → Source: **Deploy from a branch**, Branch: `main` / `/root`.
Danach unter `https://saviold.github.io/Prankl-Maschinenbau-GmbH-Co.-KG/` erreichbar.

## CI (blau-grau)

Farben und Schriften stecken **ausschließlich** im `:root`-Block ganz oben in
`index.html`. Alle Werte stammen von prankl-maschinenbau.de:

```css
--brand:#1269b0;      /* Prankl-Blau: die Linie im Logo          */
--brand-900:#1e262d;  /* Stahl-Anthrazit für dunkle Flächen      */
--bg-soft:#eef1f4;    /* kühles Hellgrau                         */
--metal:#c9cdd0;      /* Metallgrau aus dem Logo-Verlauf         */
--f-display / --f-body: Archivo   /* Schrift der Website           */
```

Die kurze blaue Linie vor jeder Abschnittsüberschrift zitiert die Linie im Logo.

**Logo:** unverändert aus dem Website-Quelltext übernommen (Inline-SVG der
Navigation), nicht nachgezeichnet. Drei Dateien, genau so, wie die Website sie
selbst einsetzt:

| Datei | Einsatz auf der Website | Einsatz hier |
|-------|-------------------------|--------------|
| `bilder/prankl-logo-metall.svg` | Navigation über dem Hero-Foto (Metall-Verlauf) | Hero, Footer, Creatives, Facebook |
| `bilder/prankl-logo-dunkel.svg` | Navigation beim Scrollen (Schrift `#1a1a18`) | Topbar |
| `bilder/prankl-logo-weiss.svg` | Variante „currentColor“ in Weiß | Reserve |

Die blaue Linie (`#1269b0`) ist in allen drei Dateien unverändert.

## Stellen pflegen

Beide Stellen stehen in **einer** Config (`var JOBS` im `<script>` am
Seitenende). Sie speist Stellenkarten, Stellenauswahl im Formular, Hero-Text
bei `?stelle=…`, Kompass-Routing und JobPosting-Structured-Data.

```js
{ key:"schweisser", title:"Schweißer (m/w/d)", kurz:"Schweißer",
  kompass:"https://recruiting.laendle-digital.com/api/eingang/ek_…",  // eigener Eingang
  teaser, hook, aliase, tags, aufgaben,
  muss:[…],   // = K.-o.-Kriterien, identisch mit den Pflichtfragen
  plus:[…] }  // = "Von Vorteil", identisch mit den optionalen Fragen
```

Benefits (gilt für beide Stellen): `var BIETEN` – Urlaubsgeld, Weihnachtsgeld,
Tankgutschein, betriebliche Zusatzkrankenversicherung, dazu zwei Fakten von der
Website (inhabergeführter Familienbetrieb, moderner Maschinenpark).

## Stellen-Deeplinks für die Anzeige

Die Seite textet den Hero auf die Stelle, setzt das passende Foto, wählt die
Stelle im Formular vor und **überspringt den Auswahl-Schritt** – aus 6 Schritten
werden 5.

- `…/?stelle=schweisser`  (auch `schweißer`, `wig`, `mig`, `mag` …)
- `…/?stelle=abkantpresse` (auch `bediener`, `kanter`, `abkanten` …)

## Vorfilterung (Screening)

Je Stelle **vier Fragen, eine pro Schritt**. Davor kommt die Stellenauswahl
(entfällt beim Deeplink), danach die Kontaktdaten.

**Schweißer**

| # | Frage | Kategorie | Erfüllt bei |
|---|-------|-----------|-------------|
| 1 | Schweißerfahrung | **Pflicht** | mehr als 3 Jahre **oder** 1–3 Jahre regelmäßig im Beruf |
| 2 | Schweißverfahren | optional | WIG **und** MIG/MAG |
| 3 | Deutschkenntnisse | optional | mindestens B1–B2 |
| 4 | Arbeitsweg | optional | bis 30 km um Rimsting |

**Bediener Abkantpresse**

| # | Frage | Kategorie | Erfüllt bei |
|---|-------|-----------|-------------|
| 1 | Bleche kanten **und** messen | **Pflicht** | Ja, beides (mehrjährig oder seit kurzer Zeit) |
| 2 | Bedienen einer Abkantpresse | optional | Ja, CNC oder konventionell |
| 3 | Deutschkenntnisse | optional | mindestens B1–B2 |
| 4 | Arbeitsweg | optional | bis 30 km um Rimsting |

Vorgegeben waren nur die Pflichtkriterien und (Abkantpresse) das Bedienen der
Presse. Deutschkenntnisse, Arbeitsweg und beim Schweißer die Verfahrensfrage
sind stellentypische Ergänzungen, damit je Stelle mindestens 3 Fragen stehen.

**Logik**

- **Pflichtfrage nicht erfüllt** → Bewerbung endet sofort. Freundlicher
  Abschlusshinweis, keine weiteren Schritte, **nichts wird an den Kompass
  gesendet**. Es werden bewusst keine anderen Stellen angeboten.
- **Optionale Frage nicht erfüllt** → Bewerber kommt normal weiter, die Antwort
  wird übertragen und im Feld `nicht_erfuellt` markiert, z. B.
  `Schweißverfahren, Arbeitsweg (optional, nicht erfüllt)`.

Konfiguration: `var QUESTIONS` im `<script>`. Welche Antwort als „erfüllt“
gilt, steht direkt am Radio-Input als `data-ok="1"`. Strenger werden (z. B.
beim Schweißer nur noch „mehr als 3 Jahre“): bei Option B `data-ok="1"`
entfernen und den Text unter `muss` in `JOBS` anpassen.

Nur berufsbezogene Kriterien (AGG): keine Fragen zu Alter, Herkunft,
Gesundheit, Religion oder Familienstand. **Kein Lebenslauf-Upload, keine
Dateianhänge.**

## Mobile Laufruhe

Beim Schrittwechsel passiert ausschließlich ein Klassenwechsel – **kein**
`window.scrollTo`, **kein** `scrollIntoView`, **kein** `focus()`, kein Reload,
kein Hash-Sprung. Der einzige `scrollIntoView` der Seite sitzt auf dem
„Jetzt bewerben“-Button der Stellenkarten (bewusste Navigation per Klick,
kein Schrittwechsel). Der Formularcontainer hat eine feste Mindesthöhe
(`--form-min` 510 px / `--form-min-mobile` 500 px), die auch in der
Mobile-Query gesetzt bleibt.

Nachgemessen in Chromium mit Touch-Emulation. Getippt wurde per Touch auf
Koordinaten, ohne automatisches Scrollen durch das Testwerkzeug. Geprüft wurden
alle Wege: Formular ohne Deeplink bis zum Absenden, Deeplink bis zum Absenden,
K.-o. ohne Deeplink und K.-o. mit Deeplink.

| Viewport | scrollY von Frage 1 bis Bestätigung | Formularhöhe | Weiter-Button | Karte + Topbar |
|----------|-------------------------------------|--------------|---------------|----------------|
| 360 × 640 | konstant | 500 px in jedem Schritt | fix | 624 px |
| 375 × 667 | konstant | 500 px | fix | 624 px |
| 390 × 844 | konstant | 500 px | fix | 624 px |
| 414 × 896 | konstant | 500 px | fix | 624 px |
| 1280 × 800 | konstant | 510 px | fix | – |

Jeder Schritt (auch Kontaktdaten, Erfolg und K.-o.-Hinweis) passt damit auf
einem Standard-Handy ohne Scrollen ins Bild.

## Ländle Kompass (statt Lead Table)

**Jede Stelle hat ihren eigenen Eingang** – die Adresse steht beim jeweiligen
`JOBS`-Eintrag unter `kompass`:

| Stelle | Eingang |
|--------|---------|
| Schweißer (m/w/d) | `…/api/eingang/ek_vEs1JQOdwyvgd-FIOJQQjQZmiaWvjzRO` |
| Bediener Abkantpresse (m/w/d) | `…/api/eingang/ek_q5cJaiJqbJK367llQM-mzkw2ZJzUAVMS` |

Gesendet wird **nur** bei vollständiger, qualifizierter Bewerbung.
K.-o.-Abbrüche verlassen die Seite nie. Antwortet der Kompass mit einem
Fehler (z. B. ungültige Telefonnummer), zeigt das Formular dessen Begründung an.

**Feldzuordnung** – geprüft am Quelltext des Kompass
(`src/lib/intake/kampagne.ts`, `mapCampaignLead`). Erkannt werden
`vorname`, `nachname`, `telefon`, `email`, dazu `datenschutz` als
Einwilligungsnachweis und `seite`/`quelle` als Herkunft. Alle übrigen Felder
landen wörtlich in der Notiz „Angaben aus der Bewerbung“.
**Jedes Feld genau einmal**, Vor- und Nachname getrennt, **kein**
kombiniertes `name`/`fullname`/`vollstaendiger_name` (der Kompass würde
`name` ebenfalls als Namen lesen).

```json
{
  "vorname": "Max",
  "nachname": "Mustermann",
  "telefon": "0151 23456789",
  "email": "max@beispiel.de",
  "stelle": "Schweißer (m/w/d)",
  "schweisserfahrung": "Mehr als 3 Jahre Schweißerfahrung",
  "schweissverfahren": "Nur MIG/MAG",
  "deutschkenntnisse": "Muttersprache oder sehr gut (C1-C2)",
  "arbeitsweg": "Mehr als 30 km von Rimsting entfernt",
  "nicht_erfuellt": "Schweißverfahren, Arbeitsweg (optional, nicht erfüllt)",
  "datum": "11.12.2026",
  "datenschutz": "Ja (Einwilligung mit Absenden, Art. 6 Abs. 1 lit. a DSGVO)",
  "quelle": "Karriereseite Prankl Maschinenbau",
  "seite": "https://saviold.github.io/Prankl-Maschinenbau-GmbH-Co.-KG/"
}
```

Bei der Abkantpresse stehen statt der beiden Schweißfelder `kanten_messen` und
`abkantpresse_bedienen`. Übertragen werden immer nur die Fragen der gewählten
Stelle.

## Bildmaterial (von prankl-maschinenbau.de)

| Datei | verwendet für |
|-------|---------------|
| `m-amada-eml.jpg` (Stanz-Laser Amada EML) | Hero allgemein, Facebook-Titelbild |
| `m-dalex.jpg` (Dalex-Schweißmaschine) | Hero + Creatives Schweißer |
| `m-abkantpresse.jpg` (Amada HFP 100) | Hero + Creatives Abkantpresse |
| übrige Dateien | Reserve aus dem Website-Fundus |

## Creatives & Facebook (`creatives/`)

Alle Bilder entstehen aus **einem** Skript im CI der Karriereseite
(Stahl-Anthrazit, Blau `#1269b0`, Schrift Archivo, Original-Logo in der
Metall-Variante – unverändert eingebunden, nur skaliert):

```bash
node creatives/build.mjs
```

| Datei | Format | Inhalt |
|-------|--------|--------|
| `{stelle}-stelle-4x5.png` / `-9x16.png` | 1080×1350 / 1080×1920 | Stelle direkt benannt + Tätigkeit + 4 Benefits |
| `{stelle}-check-4x5.png` / `-9x16.png` | 1080×1350 / 1080×1920 | Qualifizierer: Voraussetzungen als Checkliste |
| `{stelle}-benefit-4x5.png` / `-9x16.png` | 1080×1350 / 1080×1920 | Die vier Extras als Headline |
| `facebook-profilbild.png` | 1080×1080 | Logo mittig, 760 px breit – sicher im runden Beschnitt |
| `facebook-titelbild.png` | 1640×856 | Logo, Claim und beide Stellen in der Sicherheitszone 1092×616, unten rechts frei für den Button |

`{stelle}` = `schweisser` oder `abkantpresse` → 12 Ad-Creatives.

- **9:16** hält oben und unten je ca. 270 px frei von Text und Logo (Story-/Reels-Oberfläche).
- Die Headline schrumpft automatisch, falls ein Text länger wird. Passt er
  trotzdem nicht, meldet das Skript `ACHTUNG` mit dem Dateinamen und endet mit Fehlercode.
- Texte und Fotos stehen oben im Skript in `STELLEN` und `MOTIVE`,
  Formate in `FORMATE` (ein 1:1-Format ist als Kommentar vorbereitet).
- Werbetexte (3 Varianten, mit jedem Creative kombinierbar): `creatives/werbetexte.md`.

## Creatives mit Absender Fachkräfte Kompass (`creatives/fachkraeftekompass/`)

Zweiter Creative-Satz im Stil von **Fachkräfte Kompass**
([der-fachkraefte-kompass.com](https://www.der-fachkraefte-kompass.com/)) – wie bei
Hofner Hebetechnik und BB Zerspanungstechnik. Die Anzeigen laufen **anonym** unter
Fachkräfte Kompass: kein Prankl-Logo, kein Firmenname, Ort nur „Raum Chiemsee“. Das
Skript bricht ab, sobald „Prankl“, „Rimsting“, „Greimharting“ oder „Amada“ im Text steht.

```bash
node creatives/fachkraeftekompass/build.mjs           # alle 18 Creatives
node creatives/fachkraeftekompass/build.mjs --check   # + Safe-Zone-Vorschau der Storys (.check/, nicht im Repo)
```

`fk-{stelle}-{motiv}-{format}.png` mit `{stelle}` = `schweisser` / `abkantpresse`:

| Motiv | Fläche | Grund, sich zu bewerben |
|-------|--------|-------------------------|
| `gesucht` | Blau | „SCHWEISSER GESUCHT!“ / „ABKANTER GESUCHT!“ + Pills Urlaubs- & Weihnachtsgeld, Tankgutschein, Zusatzkrankenversicherung |
| `extras` | Nachtblau | Riesige „4“ + „EXTRAS ZUM LOHN.“ + die vier Extras als Pills |
| `profi` | Nachtblau | Schweißer: „Nicht einer von vielen. Hier bist du der Profi.“ (einziger Schweißer) · Abkantpresse: „Keine Nummer im Betrieb. Hier kennt man dich.“ |

| Format | Größe | Hinweis |
|--------|-------|---------|
| `post-4x5` | 1080 × 1350 | Feed |
| `story-9x16` | 1080 × 1920 | oben 250 px / unten 330 px frei (Meta-Oberfläche) |
| `quer-1-91` | 1920 × 1005 | Text links, Foto rechts (bei `extras` gespiegelt) |

- Design von der Fachkräfte-Kompass-Website: Nachtblau `#0F1B2D`, Blau `#2B59C3`,
  Hellblau `#7FA2F0`, Schrift Plus Jakarta Sans, Bahn-Kreise, Foto mit versetzter
  Kontur, Karte „Neuer Treffer“, Benefit-Pills
- Logo: `logo-fachkraefte-kompass.svg` (Original, unverändert aus dem Hofner-Satz)
- Fotos: unverändert von prankl-maschinenbau.de (`bilder/`) – nur Maschinen, keine Personen
- Jede Anzeige nennt die Voraussetzung („Gute Schweißerfahrung vorausgesetzt“ bzw.
  „Erfahrung im Kanten und Messen vorausgesetzt“) – Qualität vor Menge
- Bewusst **nicht** drin: Teilzeit und Start 6–8 Uhr (so abgestimmt)

**Achtung:** Die Karriereseite ist weiterhin klar als Prankl gebrandet – wer klickt, sieht
dort das Unternehmen. Die Werbetexte in `creatives/werbetexte.md` nennen Prankl – für diese Anzeigen gibt es
eigene, anonyme Texte in `creatives/fachkraeftekompass/werbetexte.md` – je Stelle drei Varianten,
verlinkt mit `?stelle=schweisser` bzw. `?stelle=abkantpresse`.

**Meta-Sofortformulare** zum Reinkopieren: `creatives/fachkraeftekompass/meta-lead-formular.md`
– je Stelle ein Formular, nur die K.-o.-Kriterien aus dem Briefing als Ja/Nein-Fragen
(Schweißer: Erfahrung, sicher und sauber schweißen · Abkantpresse: Bleche kanten,
selbst nachmessen), dazu der Datenschutzhinweis in Kurzfassung. Die Leads kommen über den
Meta-Eingang des Kompass; dort wird jedes „Nein" aussortiert (gegen die K.-o.-Logik des
Kompass getestet: nur Ja/Ja ist qualifiziert). Der interne Formularname beginnt mit
„Prankl", damit der Kompass Firma und Stelle selbst zuordnet.

## Noch zu prüfen

- **Foto Schweißer:** Auf der Website gibt es kein WIG/MIG-Motiv, nur die
  Dalex-Punktschweißmaschine. Ein echtes Foto vom Schweißplatz wäre deutlich
  stärker – einfach in `bilder/` legen und in `HERO_IMG` (index.html) und
  `foto:` (creatives/build.mjs) eintragen.
- **Arbeitszeit:** laut Kunde Vollzeit oder Teilzeit, Arbeitsbeginn flexibel
  zwischen 6 und 8 Uhr – für **beide** Stellen übernommen (Tags, Benefits,
  FAQ, JobPosting `employmentType`). **Befristung** ist nicht bekannt und
  deshalb nirgends behauptet.
- **Schwelle „gute Schweißerfahrung“** ist mit „mindestens 1 Jahr regelmäßige
  Praxis“ angesetzt – bei Bedarf verschärfen (siehe Vorfilterung).
- Das Analytics-Snippet am Seitenende (`analytics.laendle-digital.com`,
  `data-website-id="prankl_maschinenbau"`) folgt dem Muster der anderen
  Karriereseiten – ID bei Bedarf anpassen.
