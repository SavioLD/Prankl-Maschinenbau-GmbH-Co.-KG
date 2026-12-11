/* =====================================================================
   CREATIVE-GENERATOR · Absender FACHKRÄFTE KOMPASS
   ---------------------------------------------------------------------
   Meta-Creatives für Schweißer und Bediener Abkantpresse im Design von
   Fachkräfte Kompass (der-fachkraefte-kompass.com) – wie bei Hofner und
   BB Zerspanungstechnik:
     - Nachtblau #0F1B2D, Blau #2B59C3, Hellblau #7FA2F0 / #A9C0F6,
       Grün #5BD69A, Schrift Plus Jakarta Sans 800
     - Original-Logo der Website (logo-fachkraefte-kompass.svg)
     - Bahn-Kreise, Foto mit versetzter Kontur, Karte „Neuer Treffer“,
       Benefit-Pills, weiße Info-Karte, Eyebrow-Pill, Haken-Fakten
   Anonym: kein Prankl-Logo, kein Firmenname, Ort nur „Raum Chiemsee“.
   Das Skript bricht ab, sobald ein Firmenhinweis im Text steht.

   3 Motive je Stelle (alle benefit-first):
     gesucht – „SCHWEISSER GESUCHT!“ + Benefit-Pills        (Blau)
     extras  – riesige „4“ + „EXTRAS ZUM LOHN.“              (Nachtblau)
     profi   – Schmerzpunkt → Lösung, Info-Karte mit Extras  (Nachtblau)
   3 Formate: Post 4:5 · Story 9:16 · Quer 1,91:1

     node creatives/fachkraeftekompass/build.mjs           alles rendern
     node creatives/fachkraeftekompass/build.mjs --check   + Safe-Zone-
                                       Vorschau der Storys in .check/
   ===================================================================== */

import { createRequire } from 'node:module';
import { readFileSync, existsSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require('/opt/node-tools/node_modules/playwright')); }

const HERE  = dirname(fileURLToPath(import.meta.url));
const ROOT  = join(HERE, '..', '..');
const TMP   = join(HERE, '.render.html');
const CHECK = process.argv.includes('--check');
const CHECK_DIR = join(HERE, '.check');

/* Firmenhinweise, die nie im Creative stehen dürfen */
const VERBOTEN = /prankl|rimsting|greimharting|amada/i;

/* ---------- Marke Fachkräfte Kompass (Werte der Website) ---------- */
const FK = {
  nacht: '#0F1B2D', blau: '#2B59C3', hellblau: '#7FA2F0', hellblauTxt: '#A9C0F6',
  blauHell: '#C9D8FA', text2: '#4A5568', gruen: '#5BD69A', weiss: '#FFFFFF'
};
const FONT = `@font-face{font-family:'Plus Jakarta Sans';font-weight:400 800;font-display:block;src:url(data:font/woff2;base64,${readFileSync(join(HERE, '..', 'fonts', 'plus-jakarta-sans-var.woff2')).toString('base64')}) format('woff2')}`;
const LOGO_SVG = readFileSync(join(HERE, 'logo-fachkraefte-kompass.svg'), 'utf8').replace(/<!--.*?-->\s*/s, '').replace('<svg ', '<svg class="logo" ');
const LOGO_RATIO = 9674 / 990;

function bild(rel){
  if (!existsSync(join(ROOT, rel))) throw new Error(`Bild fehlt: ${rel}`);
  return '../../' + rel.split('/').map(encodeURIComponent).join('/');
}

const ICON = {
  geschenk: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 11 5 12 8c1-3 2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  haken: '<path d="M20 6 9 17l-5-5"/>',
  pfeil: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  pin:   '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'
};
const svg = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;
const HAKEN_KREIS = `<svg class="hk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>`;
const BAHNEN = `<svg class="bahnen" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle class="p" cx="591" cy="209" r="10"/><circle cx="139" cy="470" r="6" fill="currentColor"/></svg>
<svg class="bahnen2" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g></svg>`;

const ORT = 'Raum Chiemsee';
const CTA = 'Jetzt in 60 Sek. bewerben';

/* ---------- Stellen ---------- */
const STELLEN = [
  {
    key: 'schweisser', gross: 'SCHWEISSER', titel: 'Schweißer (m/w/d)',
    taetigkeit: 'Bleche WIG und MIG/MAG schweißen',
    voraussetzung: 'Gute Schweißerfahrung vorausgesetzt',
    fotos: {
      gesucht: { src: 'bilder/m-dalex.jpg',        pos: '50% 30%', posQuer: '50% 32%' },
      extras:  { src: 'bilder/m-amada-lc2415.jpg', pos: '58% 55%', posQuer: '55% 55%' },
      profi:   { src: 'bilder/m-dalex.jpg',        pos: '45% 24%', posQuer: '50% 34%' }
    },
    profi: {
      eyebrow: 'Schweißer (m/w/d) gesucht',
      head: 'Nicht einer von vielen.<br><span class="hl">Hier bist du der Profi.</span>',
      sub: 'Als einziger Schweißer im Familienbetrieb arbeitest du deine Aufträge nach Absprache selbstständig ab – Bleche, WIG und MIG/MAG.',
      fakten: ['Familienbetrieb seit 1993', 'Gutes Arbeitsklima']
    }
  },
  {
    key: 'abkantpresse', gross: 'ABKANTER', titel: 'Bediener Abkantpresse (m/w/d)',
    taetigkeit: 'Bleche kanten und messen',
    voraussetzung: 'Erfahrung im Kanten und Messen vorausgesetzt',
    fotos: {
      gesucht: { src: 'bilder/m-abkantpresse.jpg', pos: '30% 50%', posQuer: '35% 50%' },
      extras:  { src: 'bilder/m-amada-eml.jpg',    pos: '38% 50%', posQuer: '40% 50%' },
      profi:   { src: 'bilder/m-abkantpresse.jpg', pos: '50% 46%', posQuer: '42% 50%' }
    },
    profi: {
      eyebrow: 'Bediener Abkantpresse (m/w/d)',
      head: 'Keine Nummer im Betrieb.<br><span class="hl">Hier kennt man dich.</span>',
      sub: 'Familienbetrieb seit 1993: unkompliziert, gutes Arbeitsklima, gute Kollegen. Du kantest und misst Bleche an moderner CNC-Technik.',
      fakten: ['Moderne CNC-Abkantpresse', 'Gute Kollegen']
    }
  }
];

/* ---------- Motive ---------- */
const MOTIVE = {
  gesucht: s => ({
    layout: 'bold', theme: 'blau',
    zeilen: [s.gross, 'GESUCHT!'],
    pills: [{ text: 'Urlaubs- &amp; Weihnachtsgeld', dunkel: true }, { text: 'Tankgutschein' }, { text: 'Zusatzkranken&shy;versicherung' }],
    plus: ['Familienbetrieb seit 1993', 'Gutes Arbeitsklima']
  }),
  extras: s => ({
    layout: 'bold', theme: 'nacht', zahl: '4',
    zeilen: ['EXTRAS', 'ZUM LOHN.'],
    pluspills: ['Urlaubsgeld', 'Weihnachtsgeld', 'Tankgutschein', 'Zusatzkrankenversicherung']
  }),
  profi: s => ({
    layout: 'karte', theme: 'nacht',
    ...s.profi,
    match: ['Neuer Treffer', `${s.titel.replace(' (m/w/d)', '')} · ${ORT}`],
    karte: { icon: 'geschenk', titel: 'Urlaubs- &amp; Weihnachtsgeld', text: 'plus Tankgutschein &amp; Zusatz-KV' }
  })
};

/* ---------- Formate ----------
   Story 9:16: oben 250 px / unten 330 px liegen Profil, Antwortfeld und
   Button von Meta – dort nur Fläche und Bahn-Kreise, kein Text. */
const FORMATE = {
  'post-4x5':   { w:1080, h:1350, padTop:56,  padBottom:60,  padX:60, logoH:40, h1Max:160, pillPx:31, pillDunkelPx:39, plusPx:25, jobPx:29, reqPx:22, ctaPx:33, gap:28, minMitte:380,
                  /* Karten-Layout (Motiv profi) */ headPx:72, subPx:29, faktPx:25, karteTitel:24 },
  'story-9x16': { w:1080, h:1920, padTop:250, padBottom:330, padX:60, logoH:42, h1Max:165, pillPx:33, pillDunkelPx:41, plusPx:27, jobPx:31, reqPx:24, ctaPx:35, gap:34, minMitte:440,
                  headPx:74, subPx:31, faktPx:26, karteTitel:25 },
  'quer-1-91':  { w:1920, h:1005, quer:true, textBreite:860, padTop:60, padBottom:60, padX:72, logoH:40, h1Max:128, pillPx:27, pillDunkelPx:31, plusPx:23, jobPx:27, reqPx:21, ctaPx:30, gap:22, minMitte:0,
                  headPx:66, subPx:28, faktPx:24, karteTitel:24 }
};

/* ---------- gemeinsame Teile ---------- */
function theme(name){
  return name === 'blau'
    ? { bg: FK.blau, l2: FK.nacht, hl: FK.nacht, sub: '#E4EBFB', bahnen: 'rgba(255,255,255,.18)', bahnPunkt: FK.weiss, kontur: FK.weiss,
        ctaBg: FK.weiss, ctaTxt: FK.blau, ctaSchatten: 'rgba(0,0,0,.4)', rand: 'rgba(255,255,255,.45)', pillBg: 'rgba(15,27,45,.2)', zahl: FK.nacht,
        eyebrowTxt: FK.weiss, eyebrowBg: 'rgba(15,27,45,.22)', eyebrowRand: 'rgba(255,255,255,.35)', punkt: FK.weiss, faktIcon: FK.weiss, fakt: FK.weiss }
    : { bg: FK.nacht, l2: FK.hellblau, hl: FK.hellblau, sub: '#C9D3E3', bahnen: 'rgba(127,162,240,.22)', bahnPunkt: FK.hellblau, kontur: FK.hellblau,
        ctaBg: FK.blau, ctaTxt: FK.weiss, ctaSchatten: 'rgba(43,89,195,.6)', rand: 'rgba(127,162,240,.45)', pillBg: 'rgba(127,162,240,.1)', zahl: FK.blau,
        eyebrowTxt: FK.hellblauTxt, eyebrowBg: 'rgba(127,162,240,.12)', eyebrowRand: 'rgba(127,162,240,.3)', punkt: FK.hellblau, faktIcon: FK.hellblau, fakt: '#C9D3E3' };
}

function basisCss(f, T){
  return `${FONT}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px}
body{font-family:'Plus Jakarta Sans',sans-serif;color:${FK.weiss};background:${T.bg};position:relative;overflow:hidden}
.bahnen{position:absolute;width:${Math.round(f.w*1.3)}px;height:${Math.round(f.w*1.3)}px;right:-${Math.round(f.w*.55)}px;top:${f.padTop - Math.round(f.w*.38)}px;color:${T.bahnen};opacity:.7;z-index:0}
.bahnen2{position:absolute;width:${Math.round(f.w*1.1)}px;height:${Math.round(f.w*1.1)}px;left:-${Math.round(f.w*.72)}px;bottom:-${Math.round(f.w*.62)}px;color:${T.bahnen};z-index:0;opacity:.5}
${f.quer ? `.bahnen{width:${Math.round(f.h*1.9)}px;height:${Math.round(f.h*1.9)}px;right:-${Math.round(f.h*.75)}px;top:-${Math.round(f.h*.62)}px}
.bahnen2{width:${Math.round(f.h*1.2)}px;height:${Math.round(f.h*1.2)}px;left:-${Math.round(f.h*.7)}px;bottom:-${Math.round(f.h*.8)}px}` : ''}
.bahnen .p{fill:${T.bahnPunkt}}
.frame{position:absolute;inset:${f.padTop}px ${f.padX}px ${f.padBottom}px;display:flex;flex-direction:column;z-index:2}
.logo{height:${f.logoH}px;width:${Math.round(f.logoH*LOGO_RATIO)}px;color:${FK.weiss};display:block;flex:0 0 auto}
/* Foto mit versetzter Kontur (Website-Element) */
.foto-wrap{position:relative}
.foto-wrap::before{content:"";position:absolute;inset:22px -22px -22px 22px;border-radius:28px;border:3px solid ${T.kontur};opacity:.5}
.foto{position:absolute;inset:0;border-radius:28px;border:1px solid rgba(127,162,240,.35);overflow:hidden;box-shadow:0 40px 80px -40px rgba(0,0,0,.8);background-repeat:no-repeat;background-size:cover}
.hk{width:1.2em;height:1.2em;color:${T.faktIcon};flex:none}
.cta{display:inline-flex;align-items:center;justify-content:center;gap:16px;background:${T.ctaBg};color:${T.ctaTxt};font-weight:800;font-size:${f.ctaPx}px;letter-spacing:-.01em;
  padding:26px 38px;border-radius:18px;box-shadow:0 18px 40px -16px ${T.ctaSchatten};white-space:nowrap}
.cta svg{width:${f.ctaPx+2}px;height:${f.ctaPx+2}px;stroke-width:2.6}
`;
}

/* =====================================================================
   LAYOUT „bold“ – große Headline, Benefit-Pills (Motive gesucht, extras)
   ===================================================================== */
function boldHtml(s, m, f, foto){
  const T = theme(m.theme);
  const umgekehrt = f.quer && m.zahl;          /* Quer + Zahl: Foto links, Text rechts */
  const pin = `<span class="ort">${svg('pin')}${ORT}</span>`;
  const h1 = `<h1 class="gross">${m.zeilen.map((z, i) => `<span class="${i ? 'l2' : ''}">${z}</span>`).join('')}</h1>`;
  const pills = m.pills ? `<div class="pills">${m.pills.map(p => `<span class="pill${p.dunkel ? ' dunkel' : ''}"><span class="ck">${svg('haken')}</span><span>${p.text}</span></span>`).join('')}</div>` : '';
  const pluspills = m.pluspills ? `<div class="pluspills">${m.pluspills.map(p => `<span>+ ${p}</span>`).join('')}</div>` : '';
  const plus = m.plus ? `<div class="plus">${m.plus.map(p => `<span>+ ${p}</span>`).join('')}</div>` : '';
  const job = `<div class="job"><strong>${s.titel} · ${s.taetigkeit}</strong><span>${HAKEN_KREIS}${s.voraussetzung} · ohne Lebenslauf</span></div>`;
  const cta = `<div class="cta">${CTA}${svg('pfeil')}</div>`;
  const zahl = m.zahl ? `<div class="zahl">${m.zahl}</div>` : '';
  const fotoEl = `<div class="foto-wrap"><div class="foto"></div></div>`;

  let body;
  if (!f.quer) {
    body = m.zahl
      ? `<div class="frame"><div class="kopf">${LOGO_SVG}${pin}</div><div class="mitte">${zahl}${fotoEl}</div>${h1}${pluspills}${job}${cta}</div>`
      : `<div class="frame"><div class="kopf">${LOGO_SVG}${pin}</div>${h1}<div class="mitte">${fotoEl}${pills}</div>${plus}${job}${cta}</div>`;
  } else if (umgekehrt) {
    body = `<div class="frame quer umgekehrt"><div class="bildseite"><div class="kopf">${LOGO_SVG}</div><div class="mitte">${zahl}${fotoEl}</div></div>
      <div class="spalte"><div class="kopf rechts">${pin}</div><div class="gruppe">${h1}${pluspills}${job}${cta}</div></div></div>`;
  } else {
    body = `<div class="frame quer"><div class="spalte"><div class="kopf">${LOGO_SVG}${pin}</div><div class="gruppe">${h1}${pills}${plus}${job}${cta}</div></div>
      <div class="bildseite"><div class="mitte">${fotoEl}</div></div></div>`;
  }

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${basisCss(f, T)}
.kopf{display:flex;justify-content:space-between;align-items:center;flex:0 0 auto;gap:20px}
.kopf.rechts{justify-content:flex-end}
.ort{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:${Math.round(f.logoH*.55)}px;color:${FK.weiss};border:1.5px solid ${T.rand};
  background:${T.pillBg};padding:9px 18px 9px 14px;border-radius:999px;white-space:nowrap}
.ort svg{width:1.15em;height:1.15em}
h1.gross{margin-top:${f.gap}px;font-weight:800;text-transform:uppercase;line-height:.9;letter-spacing:-.04em;font-size:${f.h1Max}px;flex:0 0 auto}
h1.gross span{display:block;width:max-content;white-space:nowrap}
h1.gross .l2{color:${T.l2}}
.mitte{position:relative;flex:1 1 auto;margin-top:${f.gap + 6}px;min-height:0}
.mitte .foto-wrap{position:absolute;right:22px;top:0;bottom:22px;width:${m.zahl ? 58 : 60}%}
.foto{background-image:url('${bild(foto.src)}');background-position:${f.quer ? foto.posQuer : foto.pos}}
/* riesige Zahl wie das „30“ der BB-Creatives */
.zahl{position:absolute;left:-${Math.round(f.w*.012)}px;top:50%;transform:translateY(-52%);font-weight:800;line-height:.78;letter-spacing:-.06em;color:${T.zahl};z-index:0;font-size:400px}
.mitte .foto-wrap{z-index:1}
/* Benefit-Pills über dem Foto */
.pills{position:absolute;left:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:flex-start;gap:14px;z-index:3;max-width:66%}
.pill{display:inline-flex;align-items:center;gap:14px;background:${FK.weiss};color:${FK.nacht};font-weight:800;font-size:${f.pillPx}px;line-height:1.12;letter-spacing:-.015em;
  padding:14px 26px 14px 16px;border-radius:18px;box-shadow:0 22px 44px -18px rgba(0,0,0,.55)}
.pill.dunkel{background:${FK.nacht};color:${FK.weiss};font-size:${f.pillDunkelPx}px;padding:18px 30px 18px 18px}
.ck{flex:none;display:grid;place-items:center;width:1.15em;height:1.15em;border-radius:50%;background:${FK.blau};color:${FK.weiss}}
.pill.dunkel .ck{background:${FK.weiss};color:${FK.blau}}
.ck svg{width:.7em;height:.7em;stroke-width:3.4}
.plus{display:flex;flex-wrap:wrap;gap:6px 22px;margin-top:${f.gap}px;font-weight:700;font-size:${f.plusPx}px;color:${FK.weiss};flex:0 0 auto}
.pluspills{display:flex;flex-wrap:wrap;gap:12px;margin-top:${f.gap}px;flex:0 0 auto}
.pluspills span{font-weight:800;font-size:${f.pillPx}px;letter-spacing:-.01em;padding:12px 20px;border-radius:14px;background:${T.pillBg};border:1.5px solid ${T.rand};color:${FK.weiss}}
.job{display:flex;flex-direction:column;gap:6px;margin-top:${f.gap}px;flex:0 0 auto}
.job strong{font-weight:800;font-size:${f.jobPx}px;line-height:1.2;letter-spacing:-.01em}
.job span{display:inline-flex;align-items:center;gap:9px;font-weight:600;font-size:${f.reqPx}px;color:${T.sub}}
.frame > .cta, .gruppe > .cta{margin-top:${f.gap}px;width:100%;flex:0 0 auto}
/* Querformat */
.frame.quer{flex-direction:row;gap:72px;align-items:stretch}
.spalte{flex:0 0 ${f.textBreite || 0}px;display:flex;flex-direction:column;min-width:0}
.gruppe{margin:auto 0;display:flex;flex-direction:column}
.bildseite{flex:1 1 auto;display:flex;flex-direction:column;min-width:0}
.quer .mitte{margin-top:0}
.umgekehrt .bildseite .mitte{margin-top:${f.gap + 10}px}
.quer .mitte .foto-wrap{width:auto;left:0}
.umgekehrt .mitte .foto-wrap{left:40%}
.quer .pills{position:static;transform:none;flex-direction:row;flex-wrap:wrap;max-width:none;margin-top:${f.gap + 4}px}
.quer h1.gross{margin-top:0}
</style></head><body>
${BAHNEN}
${body}
<script>
document.fonts.ready.then(function(){
  /* Headline auf die verfügbare Breite ziehen (größer = mehr Zug) */
  var h = document.querySelector('h1.gross'), box = h.parentElement;
  var spans = h.querySelectorAll('span'), max = ${f.h1Max};
  h.style.fontSize = '100px';
  var breit = 0; spans.forEach(function(s){ breit = Math.max(breit, s.getBoundingClientRect().width); });
  h.style.fontSize = Math.min(max, Math.floor(100 * box.clientWidth / breit * 0.995)) + 'px';
  /* Zahl so hoch wie die Mitte */
  /* Zahl so hoch wie die Mitte – aber höchstens so breit, dass sie nur
     ein Stück hinter dem Foto verschwindet */
  var z = document.querySelector('.zahl');
  if (z) {
    var mi = document.querySelector('.mitte'), fw = mi.querySelector('.foto-wrap');
    var fs = Math.round(mi.clientHeight * 1.28);
    z.style.fontSize = fs + 'px';
    var platz = fw.offsetLeft + 90, w = z.getBoundingClientRect().width;
    if (w > platz) z.style.fontSize = Math.floor(fs * platz / w) + 'px';
  }
  document.documentElement.dataset.ready = '1';
});
</script></body></html>`;
}

/* =====================================================================
   LAYOUT „karte“ – wie die Hofner-Creatives (Motiv profi)
   ===================================================================== */
function karteHtml(s, m, f, foto){
  const T = theme(m.theme);
  const karte  = `<div class="karte"><span class="k-icon">${svg(m.karte.icon)}</span><span class="k-text"><strong>${m.karte.titel}</strong><span>${m.karte.text}</span></span></div>`;
  const fakten = `<div class="fakten">${m.fakten.map(x => `<span>${HAKEN_KREIS}${x}</span>`).join('')}</div>`;
  const FOTO = `<div class="foto-wrap"><div class="foto"></div><div class="match"><span class="punkt"></span><span><small>${m.match[0]}</small>${m.match[1]}</span></div>${karte}</div>`;
  const TEXT = `<div class="text"><div class="eyebrow">${m.eyebrow}</div><h1>${m.head}</h1><p class="sub">${m.sub}</p>${fakten}</div>`;
  const FUSS = `<div class="fuss"><div class="cta">${CTA}${svg('pfeil')}</div><div class="notiz">${HAKEN_KREIS}Ohne Lebenslauf</div></div>`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${basisCss(f, T)}
.logo{align-self:flex-start}
.frame > .foto-wrap{margin-top:${f.gap}px;margin-right:22px;height:420px;flex:0 0 auto}
.foto{background-image:url('${bild(foto.src)}');background-position:${f.quer ? foto.posQuer : foto.pos}}
.match{position:absolute;z-index:3;right:-34px;top:28px;display:flex;gap:14px;align-items:center;background:${FK.nacht};color:${FK.weiss};
  border:1.5px solid rgba(127,162,240,.5);padding:15px 22px 15px 18px;border-radius:18px;font-weight:700;font-size:${Math.round(f.karteTitel*.92)}px;
  box-shadow:0 24px 50px -20px rgba(0,0,0,.7);line-height:1.25}
.match small{display:block;font-size:${Math.round(f.karteTitel*.62)}px;letter-spacing:.1em;text-transform:uppercase;color:${FK.hellblauTxt};font-weight:800}
.punkt{width:14px;height:14px;border-radius:50%;background:${FK.gruen};box-shadow:0 0 0 7px rgba(91,214,154,.2);flex:none}
.karte{position:absolute;z-index:3;left:-30px;bottom:30px;display:flex;gap:16px;align-items:center;background:#fff;color:${FK.nacht};
  padding:16px 24px 16px 16px;border-radius:18px;box-shadow:0 24px 50px -20px rgba(0,0,0,.6)}
.k-icon{flex:none;display:grid;place-items:center;width:58px;height:58px;border-radius:14px;background:${FK.blau};color:#fff}
.k-icon svg{width:29px;height:29px}
.k-text{display:flex;flex-direction:column;line-height:1.25}
.k-text strong{font-size:${f.karteTitel}px;font-weight:800}
.k-text span{font-size:${Math.round(f.karteTitel*.76)}px;color:${FK.text2};font-weight:500}
.text{margin-top:${f.gap + 22}px;display:flex;flex-direction:column;align-items:flex-start}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-weight:800;font-size:${Math.round(f.subPx*.66)}px;letter-spacing:.1em;text-transform:uppercase;
  color:${T.eyebrowTxt};background:${T.eyebrowBg};border:1.5px solid ${T.eyebrowRand};padding:10px 20px 10px 16px;border-radius:999px;margin-bottom:${Math.round(f.gap*.7)}px}
.eyebrow::before{content:"";width:10px;height:10px;border-radius:50%;background:${T.punkt}}
h1{font-weight:800;font-size:${f.headPx}px;line-height:1.03;letter-spacing:-.035em;color:${FK.weiss}}
h1 .hl{color:${T.hl}}
.sub{margin-top:${Math.round(f.gap*.62)}px;font-weight:500;font-size:${f.subPx}px;line-height:1.42;color:${T.sub};max-width:96%}
.fakten{display:flex;flex-wrap:wrap;gap:12px 30px;margin-top:${Math.round(f.gap*.75)}px;font-weight:600;font-size:${f.faktPx}px;color:${T.fakt}}
.fakten span{display:inline-flex;align-items:center;gap:10px}
.fuss{margin-top:auto;display:flex;align-items:center;gap:26px}
.notiz{display:inline-flex;align-items:center;gap:10px;font-weight:600;font-size:${f.faktPx}px;color:${T.fakt}}
.frame.quer{flex-direction:row;gap:64px;align-items:stretch}
.spalte{flex:0 0 ${f.textBreite || 0}px;display:flex;flex-direction:column;min-width:0}
.gruppe{margin:auto 0;display:flex;flex-direction:column}
.quer .text{margin-top:0}
.quer .fuss{margin-top:${f.gap + 18}px}
.quer .foto-wrap{flex:1 1 auto;height:auto;margin:0 22px 22px 0}
</style></head><body>
${BAHNEN}
${f.quer
  ? `<div class="frame quer"><div class="spalte">${LOGO_SVG}<div class="gruppe">${TEXT}${FUSS}</div></div>${FOTO}</div>`
  : `<div class="frame">${LOGO_SVG}${FOTO}${TEXT}${FUSS}</div>`}
<script>document.fonts.ready.then(function(){ document.documentElement.dataset.ready = '1'; });</script>
</body></html>`;
}

/* ---------- Rendern ---------- */
const AUFTRAEGE = [];
for (const s of STELLEN) for (const [mk, bauen] of Object.entries(MOTIVE)) for (const [fk, f] of Object.entries(FORMATE)) {
  const m = bauen(s);
  const html = m.layout === 'bold' ? boldHtml(s, m, f, s.fotos[mk]) : karteHtml(s, m, f, s.fotos[mk]);
  AUFTRAEGE.push({ name: `fk-${s.key}-${mk}-${fk}.png`, f, fk, layout: m.layout, html });
}

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
if (CHECK) mkdirSync(CHECK_DIR, { recursive: true });
let fehler = 0;

for (const j of AUFTRAEGE) {
  if (/undefined|NaN/.test(j.html)) throw new Error(`"undefined" im Text von ${j.name}`);
  await page.setViewportSize({ width: j.f.w, height: j.f.h });
  writeFileSync(TMP, j.html);
  await page.goto('file://' + TMP);
  await page.waitForFunction(() => document.documentElement.dataset.ready === '1');
  await page.waitForTimeout(120);

  const sichtbar = await page.evaluate(() => document.body.innerText);
  if (VERBOTEN.test(sichtbar)) throw new Error(`Firmenhinweis in ${j.name}: ${sichtbar.match(/prankl|rimsting|greimharting|amada/i)[0]}`);

  /* Karten-Layout: Foto füllt den freien Platz (nur Hochformate) */
  if (j.layout === 'karte' && !j.f.quer) await page.evaluate(({ ziel, min, max }) => {
    const wrap = document.querySelector('.foto-wrap'), fb = document.querySelector('.frame').getBoundingClientRect();
    const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
    const frei = (fu.top - t.bottom) + Math.min(0, fb.bottom - fu.bottom);
    wrap.style.height = Math.max(min, Math.min(max, wrap.getBoundingClientRect().height + frei - ziel)) + 'px';
  }, j.fk === 'story-9x16' ? { ziel: 56, min: 380, max: 780 } : { ziel: 48, min: 300, max: 620 });

  const r = await page.evaluate(({ minMitte }) => {
    const raus = [];
    const frame = document.querySelector('.frame').getBoundingClientRect();
    /* nichts außer Deko darf aus dem Bild oder unter den Rahmen ragen */
    document.querySelectorAll('.frame *').forEach(e => {
      if (e.closest('svg') || e.classList.contains('zahl') || e.closest('.foto-wrap') && !e.matches('.match, .karte, .match *, .karte *')) return;
      const b = e.getBoundingClientRect(); if (!b.width) return;
      if (b.left < -1 || b.right > innerWidth + 1 || b.bottom > frame.bottom + 1 || b.top < frame.top - 1) raus.push(e.className || e.tagName);
    });
    const spalte = document.querySelector('.spalte');
    if (spalte) { const sb = spalte.getBoundingClientRect();
      spalte.querySelectorAll('*').forEach(e => { if (e.closest('svg')) return; const b = e.getBoundingClientRect(); if (b.width && b.right > sb.right + 1) raus.push('breit:' + (e.className || e.tagName)); }); }
    const mitte = document.querySelector('.mitte');
    const pills = document.querySelector('.mitte .pills');
    let pillsRaus = false;
    if (pills && mitte) { const p = pills.getBoundingClientRect(), mm = mitte.getBoundingClientRect(); pillsRaus = p.top < mm.top - 1 || p.bottom > mm.bottom + 1; }
    const h1 = document.querySelector('h1.gross');
    return { raus: [...new Set(raus)].slice(0, 5), pillsRaus,
             mitte: mitte ? Math.round(mitte.getBoundingClientRect().height) : null, zuKlein: mitte && !document.querySelector('.quer') ? mitte.getBoundingClientRect().height < minMitte : false,
             h1: h1 ? parseInt(h1.style.fontSize) : null,
             font: document.fonts.check('800 20px "Plus Jakarta Sans"') };
  }, { minMitte: j.f.minMitte });

  const ok = !r.raus.length && !r.pillsRaus && !r.zuKlein && r.font && (r.h1 === null || r.h1 >= 80);
  if (!ok) { console.error(`✗ ${j.name}: ${JSON.stringify(r)}`); fehler++; }
  await page.screenshot({ path: join(HERE, j.name) });
  console.log(`${ok ? '✓' : '✗'} ${j.name}  (${j.f.w}×${j.f.h})${r.h1 ? '  Headline ' + r.h1 + ' px' : ''}${r.mitte ? '  Fotozone ' + r.mitte + ' px' : ''}`);

  if (CHECK && j.fk === 'story-9x16') {
    await page.evaluate(() => {
      const z = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;right:0;z-index:99;background:rgba(255,0,0,.28);' + css; document.body.appendChild(d); };
      z('top:0;height:250px'); z('bottom:0;height:330px');
    });
    await page.screenshot({ path: join(CHECK_DIR, j.name) });
  }
}
await browser.close();
rmSync(TMP, { force: true });
if (fehler) { console.error(`\n${fehler} Datei(en) mit Layout-Fehler.`); process.exit(1); }
console.log(`\nFertig: ${AUFTRAEGE.length} Creatives in creatives/fachkraeftekompass/`);
