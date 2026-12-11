/* =====================================================================
   CREATIVE-GENERATOR · Prankl Maschinenbau GmbH & Co. KG
   ---------------------------------------------------------------------
   Rendert alle Meta-Ads-Creatives und die beiden Facebook-Bilder aus
   einer Config – im blau-grauen CI der Karriereseite (gleiche Farben,
   gleiche Schrift Archivo, gleiches Original-Logo).

     node creatives/build.mjs

   Bildmaterial: ausschließlich Dateien aus bilder/ (übernommen von
   prankl-maschinenbau.de). Fehlt ein Foto, rendert das Skript den
   Stahl-Verlauf und hängt "-PREVIEW" an den Dateinamen.

   Neues Format: in FORMATE ergänzen.  Neues Motiv: in MOTIVE ergänzen.
   ===================================================================== */

import { createRequire } from 'node:module';
import { readFileSync, existsSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const OUT  = HERE;
const TMP  = join(HERE, '.render.html');   // temporäre Render-Datei, wird am Ende gelöscht

/* ---------- CI (identisch mit dem :root-Block in index.html) ---------- */
const CI = {
  blau:      '#1269b0',   // Linie im Prankl-Logo
  blauHell:  '#7fb8ea',   // aufgehellter Blauton für Akzente auf Dunkel
  stahl:     '#1e262d',   // Stahl-Anthrazit
  stahlTief: '#141a1f',
  metall:    '#c9cdd0',   // Metallgrau aus dem Logo-Verlauf
  text:      '#e6eaee'
};

/* ---------- Schrift lokal einbetten, damit offline identisch gerendert wird ---------- */
const font = (w) =>
  `@font-face{font-family:Archivo;font-style:normal;font-weight:${w};font-display:block;` +
  `src:url(data:font/woff2;base64,${readFileSync(join(HERE, 'fonts', `archivo-latin-${w}.woff2`)).toString('base64')}) format('woff2')}`;
const FONTS = [font(500), font(700), font(800)].join('\n');

/* ---------- Bilder ---------- */
function bildPfad(relPfad){
  return existsSync(join(ROOT, relPfad)) ? '../' + relPfad.split('/').map(encodeURIComponent).join('/') : null;
}
/* Original-Logo, unverändert aus dem Website-Quelltext (Metall-Variante,
   wie die Website es über dunklem Grund einsetzt). */
const LOGO = bildPfad('bilder/prankl-logo-metall.svg');
if (!LOGO) throw new Error('bilder/prankl-logo-metall.svg fehlt – das Original-Logo wird zwingend gebraucht.');

const BENEFITS = ['Urlaubsgeld', 'Weihnachtsgeld', 'Tankgutschein', 'Zusatzkrankenversicherung'];

/* ---------- Stellen ---------- */
const STELLEN = [
  {
    key: 'schweisser', titel: 'Schweißer (m/w/d)', beruf: 'Schweißer',
    foto: 'bilder/m-dalex.jpg', fotoPos: 'center 32%',
    taetigkeit: 'Bleche WIG und MIG/MAG schweißen',
    checkHead: 'Du schweißt seit Jahren <span class="akzent">sauber und sicher?</span>',
    check: ['Gute Schweißerfahrung – mind. 1 Jahr Praxis', 'Bleche WIG und MIG/MAG', 'Familienbetrieb in Rimsting']
  },
  {
    key: 'abkantpresse', titel: 'Bediener Abkantpresse (m/w/d)', beruf: 'Bediener Abkantpresse',
    foto: 'bilder/m-abkantpresse.jpg', fotoPos: 'center 40%',
    taetigkeit: 'Bleche kanten und messen – an CNC-Abkantpressen bis 3000 mm',
    checkHead: 'Du kantest Bleche <span class="akzent">und misst selbst nach?</span>',
    check: ['Erfahrung im Kanten und Messen', 'Gern an der CNC-Abkantpresse', 'Familienbetrieb in Rimsting']
  }
];

/* ---------- Motive ----------
   Alle drei sind auf Qualität statt Masse ausgelegt: Die Stelle wird
   konkret benannt, die Voraussetzung steht im Bild, der CTA verspricht
   keine Abkürzung. */
const MOTIVE = {
  /* 1 · Stelle direkt ansprechen */
  stelle: s => ({
    eyebrow: 'Rimsting · Blechfertigung',
    head:    `${s.beruf} (m/w/d)<br><span class="akzent">gesucht.</span>`,
    sub:     `${s.taetigkeit} – in einem Familienbetrieb seit 1993.`,
    chips:   BENEFITS,
    cta:     'In 60 Sekunden bewerben'
  }),
  /* 2 · Qualifizierer: nennt die Voraussetzung, filtert auf Qualität */
  check: s => ({
    eyebrow: 'Passt das zu dir?',
    head:    s.checkHead,
    liste:   s.check,
    cta:     'Dann sollten wir reden'
  }),
  /* 3 · Benefits voran */
  benefit: s => ({
    eyebrow: 'Extras, die zählen',
    head:    'Urlaubsgeld. Weihnachtsgeld. Tankgutschein. <span class="akzent">Zusatzkranken&shy;versicherung.</span>',
    sub:     `${s.titel} bei Prankl Maschinenbau in Rimsting.`,
    cta:     'Jetzt bewerben'
  })
};

/* ---------- Formate ----------
   fotoH: Höhe der Fotofläche oben. 9:16 hält oben und unten je ~14 %
   (270 px) frei von Text und Logo – dort liegt die Story-/Reels-Oberfläche. */
const FORMATE = {
  '4x5':  { w: 1080, h: 1350, fotoH: 560, logoTop: 64,  padX: 80, padBottom: 72,  headPx: 82, subPx: 33 },
  '9x16': { w: 1080, h: 1920, fotoH: 900, logoTop: 280, padX: 86, padBottom: 300, headPx: 96, subPx: 37 }
  /* '1x1': { w:1080, h:1080, fotoH:470, logoTop:56, padX:72, padBottom:60, headPx:70, subPx:30 } */
};

const PFEIL = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
const HAKEN = `<svg viewBox="0 0 24 24" fill="none" stroke="${CI.blauHell}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;

/* ---------- Template ---------- */
function html({ fmt, inhalt, fotoUri, fotoPos }) {
  const foto = fotoUri
    ? `background-image:url('${fotoUri}');background-size:cover;background-position:${fotoPos}`
    : `background-image:linear-gradient(150deg,#2a3640,#3c4a56)`;
  const chips = inhalt.chips ? `<div class="chips">${inhalt.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>` : '';
  const liste = inhalt.liste ? `<ul class="liste">${inhalt.liste.map(l => `<li>${HAKEN}<span>${l}</span></li>`).join('')}</ul>` : '';
  const sub   = inhalt.sub ? `<p class="sub">${inhalt.sub}</p>` : '';

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${fmt.w}px;height:${fmt.h}px}
body{font-family:Archivo,sans-serif;color:#fff;position:relative;overflow:hidden;
  background:linear-gradient(170deg,${CI.stahlTief} 0%,${CI.stahl} 55%,#2a3640 100%)}
/* Fotofläche oben, unten weich in den Stahlgrund auslaufend */
.foto{position:absolute;left:0;right:0;top:0;height:${fmt.fotoH}px;${foto}}
.foto::after{content:"";position:absolute;inset:0;background:
  linear-gradient(180deg,rgba(20,26,31,.86) 0%,rgba(20,26,31,.35) ${Math.round((fmt.logoTop+150)/fmt.fotoH*100)}%,rgba(20,26,31,.08) 62%,rgba(20,26,31,.55) 88%,rgba(20,26,31,.92) 100%)}
/* Blaue Linie – das Element aus dem Prankl-Logo, trennt Foto und Text */
.linie{position:absolute;left:0;right:0;top:${fmt.fotoH - 3}px;height:7px;background:${CI.blau}}
.logo{position:absolute;left:${fmt.padX}px;top:${fmt.logoTop}px;height:${Math.round(fmt.w*0.066)}px;width:auto;
  filter:drop-shadow(0 3px 14px rgba(0,0,0,.45))}
.text{position:absolute;left:${fmt.padX}px;right:${fmt.padX}px;top:${fmt.fotoH + 56}px;bottom:${fmt.padBottom}px;
  display:flex;flex-direction:column}
.inhalt{flex:1;min-height:0;overflow:hidden}
.eyebrow{display:flex;align-items:center;gap:16px;font-weight:700;font-size:25px;letter-spacing:.16em;
  text-transform:uppercase;color:${CI.blauHell};margin-bottom:22px}
.eyebrow::before{content:"";width:44px;height:3px;background:${CI.blau}}
h1{font-weight:800;font-size:${fmt.headPx}px;line-height:1.04;letter-spacing:-.022em;hyphens:manual}
h1 .akzent{color:${CI.blauHell}}
.sub{margin-top:24px;font-weight:500;font-size:${fmt.subPx}px;line-height:1.4;color:${CI.text};max-width:94%}
.liste{list-style:none;margin-top:30px;display:grid;gap:18px}
.liste li{display:flex;align-items:flex-start;gap:16px;font-weight:700;font-size:${fmt.subPx+1}px;line-height:1.28;color:${CI.text}}
.liste svg{width:${fmt.subPx+6}px;height:${fmt.subPx+6}px;flex:0 0 auto;margin-top:1px}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px}
.chip{font-weight:700;font-size:25px;padding:11px 20px;border-radius:999px;color:${CI.text};
  background:rgba(255,255,255,.06);border:2px solid rgba(201,205,208,.42)}
.fuss{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-top:26px}
.cta{display:inline-flex;align-items:center;gap:16px;background:${CI.blau};color:#fff;font-weight:800;font-size:35px;
  padding:24px 40px;border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.35);white-space:nowrap}
.cta svg{width:32px;height:32px}
.ort{font-weight:700;font-size:22px;line-height:1.35;color:#9aa4ad;text-align:right;letter-spacing:.02em}
</style></head><body>
<div class="foto"></div>
<div class="linie"></div>
<img class="logo" src="${LOGO}" alt="" />
<div class="text">
  <div class="inhalt">
    <div class="eyebrow">${inhalt.eyebrow}</div>
    <h1>${inhalt.head}</h1>
    ${sub}${liste}${chips}
  </div>
  <div class="fuss">
    <div class="cta">${inhalt.cta}${PFEIL}</div>
    <div class="ort">Familienbetrieb<br>seit 1993</div>
  </div>
</div>
<script>
/* Headline (und notfalls Fließtext) verkleinern, bis alles sicher in den Rahmen passt.
   Erst nach dem Laden der Schrift messen – sonst stimmen die Höhen nicht. */
document.fonts.ready.then(function(){
  var h=document.querySelector('h1'), box=document.querySelector('.inhalt');
  var sub=document.querySelector('.sub'), li=document.querySelectorAll('.liste li');
  var px=parseFloat(getComputedStyle(h).fontSize), n=0;
  var passt=function(){ return box.scrollHeight<=box.clientHeight+1; };
  while(!passt() && px>40 && n++<80){ px-=2; h.style.fontSize=px+'px'; }
  var sp=sub?parseFloat(getComputedStyle(sub).fontSize):0;
  while(!passt() && sub && sp>24){ sp-=1; sub.style.fontSize=sp+'px'; }
  document.documentElement.dataset.fit = passt() ? '1' : '0';
  document.documentElement.dataset.ready='1';
});
</script></body></html>`;
}

/* =====================================================================
   FACEBOOK-SEITE · Profilbild + Titelbild
   Profilbild  1080 x 1080, rund beschnitten -> Logo mittig mit viel Rand,
               nichts Wichtiges in den Ecken.
   Titelbild   1640 x 856, Sicherheitszone 1092 x 616 mittig,
               unten rechts frei (dort liegt der Button).
   Das Logo wird unverändert eingesetzt (nicht nachgebaut, nicht
   eingefärbt, Seitenverhältnis bleibt – Breite gesetzt, Höhe automatisch).
   ===================================================================== */
function fbProfil(){
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1080px}
body{background:radial-gradient(circle at 50% 42%,#2c3843 0%,${CI.stahl} 48%,${CI.stahlTief} 100%);
  display:grid;place-items:center;position:relative;overflow:hidden}
/* Kreis = Facebook-Beschnitt (Durchmesser 1080). Das Logo bleibt in einer
   inneren Zone von 760 px Breite – mit großzügigem Rand zum Kreis. */
.mark{width:760px;height:auto;display:block;filter:drop-shadow(0 6px 24px rgba(0,0,0,.45))}
</style></head><body><img class="mark" src="${LOGO}" alt="" />
<script>document.documentElement.dataset.ready='1';</script></body></html>`;
}

function fbTitel(){
  const foto = bildPfad('bilder/m-amada-eml.jpg');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1640px;height:856px}
body{font-family:Archivo,sans-serif;position:relative;overflow:hidden;background:${CI.stahl}}
.foto{position:absolute;inset:0;${foto ? `background:url('${foto}') right 30% / auto 118% no-repeat` : ''}}
.foto::after{content:"";position:absolute;inset:0;background:
  linear-gradient(90deg,${CI.stahlTief} 0%,rgba(20,26,31,.97) 34%,rgba(24,31,37,.80) 54%,rgba(30,38,45,.30) 78%,rgba(30,38,45,.12) 100%),
  linear-gradient(0deg,rgba(20,26,31,.55) 0%,rgba(20,26,31,0) 40%)}
/* Sicherheitszone 1092 x 616 mittig – alles Wichtige liegt darin, links ausgerichtet,
   damit unten rechts (Button) frei bleibt. */
.safe{position:absolute;left:274px;top:120px;width:1092px;height:616px;
  display:flex;flex-direction:column;justify-content:center;gap:34px}
.mark{width:470px;height:auto;display:block;filter:drop-shadow(0 4px 18px rgba(0,0,0,.45))}
.claim{font-weight:800;font-size:54px;line-height:1.1;color:#fff;max-width:690px;letter-spacing:-.018em}
.claim em{font-style:normal;color:${CI.blauHell}}
.meta{display:flex;gap:14px;flex-wrap:wrap;max-width:700px}
.meta span{font-weight:700;font-size:24px;padding:11px 22px;border-radius:999px;color:${CI.text};
  background:rgba(255,255,255,.06);border:2px solid rgba(201,205,208,.42)}
.meta span.blau{background:${CI.blau};border-color:${CI.blau};color:#fff}
.linie{position:absolute;left:0;right:0;bottom:0;height:8px;background:${CI.blau}}
</style></head><body>
<div class="foto"></div>
<div class="safe">
  <img class="mark" src="${LOGO}" alt="" />
  <div class="claim">Zerspanung &amp; Blechbearbeitung<br><em>aus einer Hand – seit 1993.</em></div>
  <div class="meta"><span class="blau">Wir stellen ein</span><span>Schweißer (m/w/d)</span><span>Bediener Abkantpresse (m/w/d)</span></div>
</div>
<div class="linie"></div>
<script>document.documentElement.dataset.ready='1';</script></body></html>`;
}

/* ---------- Rendern ---------- */
const browser = await chromium.launch();
const erzeugt = [];
let ohneFoto = 0, zuEng = [];

async function render(datei, w, h, markup){
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  writeFileSync(TMP, markup);
  await page.goto('file://' + TMP, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  if (await page.evaluate(() => document.documentElement.dataset.fit === '0')) zuEng.push(datei);
  await page.screenshot({ path: join(OUT, datei) });
  erzeugt.push(datei);
  await ctx.close();
}

for (const s of STELLEN) {
  const fotoUri = bildPfad(s.foto);
  if (!fotoUri) ohneFoto++;
  for (const [motivName, bauen] of Object.entries(MOTIVE)) {
    for (const [fmtName, fmt] of Object.entries(FORMATE)) {
      const inhalt = bauen(s);
      /* Schutz vor stillen Lücken: ein fehlendes Config-Feld landet sonst
         als "undefined" im fertigen Creative. */
      for (const [feld, wert] of Object.entries(inhalt)) {
        const text = Array.isArray(wert) ? wert.join(' ') : String(wert);
        if (/undefined|null|NaN/.test(text))
          throw new Error(`Motiv "${motivName}", Stelle "${s.key}": Feld "${feld}" enthält "${text}" – fehlt ein Eintrag in STELLEN?`);
      }
      const datei = `${s.key}-${motivName}-${fmtName}${fotoUri ? '' : '-PREVIEW'}.png`;
      await render(datei, fmt.w, fmt.h, html({ fmt, inhalt, fotoUri, fotoPos: s.fotoPos }));
    }
  }
}
await render('facebook-profilbild.png', 1080, 1080, fbProfil());
await render('facebook-titelbild.png', 1640, 856, fbTitel());

await browser.close();
rmSync(TMP, { force: true });

console.log(`${erzeugt.length} Dateien gerendert nach creatives/`);
erzeugt.forEach(d => console.log('  ' + d));
if (ohneFoto) console.log(`HINWEIS: Für ${ohneFoto} Stelle(n) fehlt das Foto – Dateien mit "-PREVIEW" sind reine Layout-Vorschauen.`);
if (zuEng.length) { console.log('ACHTUNG: Text passt nicht in den Rahmen: ' + zuEng.join(', ')); process.exitCode = 1; }
