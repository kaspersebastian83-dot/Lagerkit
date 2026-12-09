// Unveränderter LAGERKIT-KERN aus LagerKit 0.3.1 (main 9f6f954) – nur für tests/kern-040.cjs: so verhält sich ein PC, der noch 0.3.1 hat.
/* ===== LAGERKIT-KERN – Regeln ohne Browserteile (in Node testbar: tests/kern-laden.cjs) =====
   Frist („Aufbewahren bis“), Nummern R1, R2 …, Codes für QR und Scanner, Zusammenführen gemeinsamer Dateien,
   Index der Übersicht, Laborproben aus LabelKit, „Asbest nachgewiesen“ aus ResultKit, Übergabe aus BüroKit.
   Datumsangaben sind Kalendertage als Text „JJJJ-MM-TT“; Zeitpunkte ISO-Zeit. */
(function (root) {
'use strict';
const VERSION = 1;                       // Dateifassung aller LagerKit-Dateien (Index, Einstellungen, Ohne-Projekt, Inventur, Beleg – und Projekt ohne Übergabe)
// Ab 0.3.0 (Plan lagerkit-0.3.0-plan.md, L3): Eine Projektdatei, in der es eine Übergabe ans Labor gibt (oben oder an einer Probe), wird als
// Fassung 2 geschrieben. Ein LagerKit-0.2.0-Fenster öffnet sie dann nur zum Ansehen und kann nichts entsorgen (dort eingebaute Sperre).
// Ohne Übergabe bleibt die Projektdatei Fassung 1 und byte-gleich wie 0.2.0. 0.3.0 liest 1 und 2.
const PROJEKT_FASSUNG = 2;
const FORMAT = {
  projekt: 'spektron-lagerkit',                 // <Projekt>/_Spektron/LagerKit/<Nr>_Lager.json
  ohne: 'spektron-lagerkit-ohne-projekt',       // _LagerKit\Ohne-Projekt.json
  einst: 'spektron-lagerkit-einstellungen',     // _LagerKit\Einstellungen.json
  index: 'spektron-lagerkit-index',             // _LagerKit\Index.json (nur Zwischenspeicher)
  inventur: 'spektron-lagerkit-inventur',       // _LagerKit\Inventuren\<JJJJ-MM-TT>_<Kürzel>.json (ab 0.2.0)
  beleg: 'spektron-lagerkit-entsorgungsliste',  // _LagerKit\Entsorgungslisten\<JJJJ-MM-TT>_<Kürzel>_<lfd>.json (ab 0.2.0, nie geändert)
};
const ARTEN = ['Materialprobe', 'Brandschutt/Asche', 'Löschmittel', 'Bohrkern-Rest', 'Wischprobe (Doppel)', 'Brandgeruch-Probe', 'Sonstige'];
const BEHAELTER = ['Glas', 'Beutel', 'Eimer', 'Kiste'];
const STANDARD_MONATE = 3;
const BALD_TAGE = 30;
const INVENTUR_MONATE = 3;                // Erinnerung „Inventur fällig“ (Plan F2, entschieden 21.11.2026)
const WOHIN = ['Restmüll', 'Gefährlicher Abfall / Entsorger', 'Asbestabfall', 'zurück an Auftraggeber', 'Sonstiges'];   // Plan F5
const LABOR_OFFEN_TAGE = 7;               // 0.3.0: „soll ans Labor“ länger als 7 Tage nicht in LabelKit übernommen → gelb
const LABOR_WARTEN_MONATE = 6;            // 0.3.0 (L2): Rest wartet länger als 6 Monate ab der Übergabe auf den Bericht → gelb, ein Mensch entscheidet
const LABOR_LK_TAGE = 14;                 // 0.3.1 (F15, Entscheidung 8): „in LabelKit“ länger als 14 Tage ab der Übergabe, noch kein Laborauftrag → gelb

/* ---------- Kalendertage ---------- */
const zwei = n => String(n).padStart(2, '0');
const DATUM = /^(\d{4})-(\d{2})-(\d{2})$/;
function gueltig(s) {
  const m = DATUM.exec(String(s || '')); if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}
/** letzter Tag des Monats; m0 = Monat ab 0, darf über 11 hinausgehen */
function monatsende(jahr, m0) {
  const d = new Date(Date.UTC(jahr, m0 + 1, 0));
  return d.getUTCFullYear() + '-' + zwei(d.getUTCMonth() + 1) + '-' + zwei(d.getUTCDate());
}
/** Stichtag + n Monate, bis Monatsende: 18.11.2026 + 3 → 28.02.2027 */
function fristAb(tag, monate) {
  if (!gueltig(tag)) return '';
  const [j, m] = tag.split('-').map(Number);
  return monatsende(j, m - 1 + (Number.isFinite(+monate) ? +monate : STANDARD_MONATE));
}
function plusTage(tag, n) {
  const [j, m, d] = tag.split('-').map(Number), x = new Date(Date.UTC(j, m - 1, d + n));
  return x.getUTCFullYear() + '-' + zwei(x.getUTCMonth() + 1) + '-' + zwei(x.getUTCDate());
}
/** Tag + n Monate auf den Tag genau (31.08. + 3 → 30.11.) – für die Inventur-Erinnerung */
function plusMonate(tag, n) {
  if (!gueltig(tag)) return '';
  const [j, m, d] = tag.split('-').map(Number), ende = monatsende(j, m - 1 + n);
  return ende.slice(0, 8) + zwei(Math.min(d, +ende.slice(8)));
}
const de = tag => gueltig(tag) ? tag.slice(8, 10) + '.' + tag.slice(5, 7) + '.' + tag.slice(0, 4) : '';
/** „18.11.2026“, „1.2.26“, „2026-11-18“ → „2026-11-18“; sonst '' */
function ausDe(text) {
  const t = String(text || '').trim();
  if (gueltig(t)) return t;
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/.exec(t); if (!m) return '';
  const j = m[3].length === 2 ? 2000 + +m[3] : +m[3], s = j + '-' + zwei(m[2]) + '-' + zwei(m[1]);
  return gueltig(s) ? s : '';
}
/** Kalendertag eines Zeitpunkts in Würselen (Europe/Berlin) */
function berlinTag(zeit) {
  if (gueltig(zeit)) return zeit;
  const t = Date.parse(zeit); if (!Number.isFinite(t)) return '';
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t));
    const g = k => p.find(x => x.type === k).value; return g('year') + '-' + g('month') + '-' + g('day');
  } catch (e) { return new Date(t).toISOString().slice(0, 10); }
}
const heuteTag = jetzt => berlinTag((jetzt || new Date()).toISOString());

/* ---------- Ordnername (Projektzentrale, byte-gleich) ---------- */
const PROJ_RE = /^(\d{2})\.(\d{2,6})(?:[\s_-]+(.*))?$/;
/* SPEKTRON-ORDNERNAME v1 – in allen Apps identisch halten.
   Liest den Ordnernamen von hinten: Am Ende wird ein Kürzel der Mitarbeiterliste gesucht (bis zu drei Wörter, längster Treffer
   zuerst; verglichen ohne Groß-/Kleinschreibung, Leerzeichen und Punkte, also „Dr. Ka“ = „Dr.Ka“ = „dr ka“). Alles zwischen
   Projektnummer und Kürzel ist der Ort, mit oder ohne Straße. Nichts wird geraten: Kein Treffer → Ort = ganzer Rest, Hinweis.
   Ohne Mitarbeiterliste wird nichts abgetrennt (Verhalten wie vor 1.12). Kennung bleibt immer der volle Ordnername. */
const maNorm = s => String(s ?? '').normalize('NFC').toLowerCase().replace(/[\s.]+/g, '');
function leseProjektordner(name, personen){
  const m = PROJ_RE.exec(String(name).normalize('NFC').trim());
  if (!m) return null;
  const rest = (m[3] || '').trim();
  const r = { nr: `${m[1]}.${m[2]}`, yy: m[1], ort: rest, key: (+m[1]) * 1e6 + (+m[2]), kuerzel: '', hinweis: '' };
  if (!Array.isArray(personen) || !personen.length) return r;
  const woerter = [...rest.matchAll(/[^\s_]+/g)];
  for (let n = Math.min(3, woerter.length); n >= 1; n--){
    const ende = maNorm(woerter.slice(-n).map(w => w[0]).join(''));
    const p = personen.find(x => x && maNorm(x.ordnerKuerzel) === ende);
    if (!p) continue;
    r.kuerzel = String(p.ordnerKuerzel).trim();
    r.ort = rest.slice(0, woerter[woerter.length - n].index).replace(/[\s_-]+$/, '');
    if (!r.ort) r.hinweis = 'Im Ordnernamen fehlt der Ort.';
    return r;
  }
  r.hinweis = rest ? 'Kein bekanntes Kürzel am Ende des Ordnernamens.' : 'Im Ordnernamen fehlen Ort und Kürzel.';
  return r;
}
/* SPEKTRON-ORDNERNAME-ENDE */
/** Mitarbeiterliste (_Spektron-Mitarbeiter.json, gepflegt in der Projektzentrale) – nur lesen, wie LexiKit.
    → null (fehlt) | { kaputt } | { personen: [{ kuerzel, name, ordnerKuerzel, aktiv }] } */
function mitarbeiterLesen(text) {
  if (text == null) return null;
  let o; try { o = JSON.parse(text); } catch (e) { return { kaputt: 'keine lesbare JSON-Datei' }; }
  if (!o || o.format !== 'spektron-mitarbeiter' || !Array.isArray(o.personen)) return { kaputt: 'unbekanntes Format' };
  const personen = o.personen.filter(p => p && typeof p.ordnerKuerzel === 'string' && p.ordnerKuerzel.trim())
    .map(p => ({ kuerzel: p.ordnerKuerzel.trim(), ordnerKuerzel: p.ordnerKuerzel.trim(), name: typeof p.name === 'string' && p.name.trim() ? p.name.trim() : p.ordnerKuerzel.trim(), aktiv: p.aktiv !== false }));
  return personen.length ? { personen } : { kaputt: 'keine Personen in der Liste' };
}
/** „26.0612“ → { yy:'26', zahl:'0612', key } ; Projekte vor 26.0560 heißen „Vor Spektron“ */
function projektNr(text) {
  const m = /(?<!\d)(\d{2})\.(\d{2,6})(?!\d)/.exec(String(text || '').normalize('NFC'));
  return m ? { nr: m[1] + '.' + m[2], yy: m[1], zahl: m[2], key: (+m[1]) * 1e6 + (+m[2]) } : null;
}
const AB_KEY = 26 * 1e6 + 560;
const vorSpektron = nr => { const p = projektNr(nr); return !!p && p.key < AB_KEY; };

/* ---------- Codes (QR, Scanner, Suche) – nur Buchstaben und Ziffern, damit US- und DE-Tastatur gleich tippen ----------
   LK260612R002 = Projekt 26.0612, R2 · LKU0002 = Herkunft unklar U2 · LKP0001 = Regalplatz Nr. 1 · LKB0013 = Blanko-Etikett Nr. 13 (0.2.0) */
function rCode(nr, n) {
  const p = projektNr(nr); if (!p || !(n >= 1)) return '';
  return 'LK' + p.yy + p.zahl + 'R' + String(n).padStart(3, '0');
}
const uCode = n => n >= 1 ? 'LKU' + String(n).padStart(4, '0') : '';
const pCode = n => n >= 1 ? 'LKP' + String(n).padStart(4, '0') : '';
const bCode = n => n >= 1 ? 'LKB' + String(n).padStart(4, '0') : '';
const CODE_RE = /LK(?:(\d{2})(\d{2,6})R(\d{3,5})|U(\d{4,6})|P(\d{4,6})|B(\d{4,6}))/;
/** Eingabe (Scan, auch verstümmelt: Groß/klein, Zeichen davor/danach, Leerraum) → { art:'R'|'U'|'P'|'B', … } | null */
function codeLesen(text) {
  const t = String(text || '').normalize('NFKC').toUpperCase().replace(/\s+/g, '');
  const m = CODE_RE.exec(t); if (!m) return null;
  if (m[1]) return { art: 'R', projekt: m[1] + '.' + m[2], nr: +m[3], code: 'LK' + m[1] + m[2] + 'R' + m[3] };
  if (m[4]) return { art: 'U', nr: +m[4], code: 'LKU' + m[4] };
  if (m[5]) return { art: 'P', nr: +m[5], code: 'LKP' + m[5] };
  return { art: 'B', nr: +m[6], code: bCode(+m[6]) };
}
/** Suche von Hand: „26.0612 R2“, „26.0612-r 2“, „U2“ → wie ein Scan; sonst codeLesen */
function sucheLesen(text) {
  const t = String(text || '').normalize('NFC').trim();
  let m = /^(\d{2})[.,](\d{2,6})\s*[-–·/]?\s*R\s*(\d{1,5})$/i.exec(t);
  if (m) return { art: 'R', projekt: m[1] + '.' + m[2], nr: +m[3], code: rCode(m[1] + '.' + m[2], +m[3]) };
  m = /^U\s*(\d{1,6})$/i.exec(t);
  if (m) return { art: 'U', nr: +m[1], code: uCode(+m[1]) };
  return codeLesen(t);
}

/* ---------- QR-Code als SVG (Erzeuger: qrcode-generator, MIT, siehe README) ---------- */
/** Code → Matrix (true = dunkel). Version 1, Fehlerkorrektur M, Modus alphanumerisch (bis 20 Zeichen). */
function qrMatrix(code) {
  const Q = root.qrcode; if (typeof Q !== 'function') throw new Error('QR-Erzeuger fehlt');
  const q = Q(0, 'M'); q.addData(String(code), 'Alphanumeric'); q.make();
  const n = q.getModuleCount(), m = [];
  for (let r = 0; r < n; r++) { const z = []; for (let c = 0; c < n; c++) z.push(q.isDark(r, c)); m.push(z); }
  return m;
}
/** SVG mit Ruhezone (rand Module), Größe in mm; nur Rechtecke als ein Pfad – druckt auch ohne Hintergrundgrafik */
function qrSvg(code, mm, rand) {
  const m = qrMatrix(code), n = m.length, r = rand == null ? 2 : rand, g = n + 2 * r;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) d += 'M' + x + ' ' + y + 'h1v1h-1z';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="qr" role="img" aria-label="QR-Code ${code}" viewBox="${-r} ${-r} ${g} ${g}" width="${mm}mm" height="${mm}mm" shape-rendering="crispEdges"><rect x="${-r}" y="${-r}" width="${g}" height="${g}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

/* ---------- Einträge mit Verlauf ---------- */
const zufall = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
const neueId = () => (root.crypto && root.crypto.randomUUID ? root.crypto.randomUUID() : 'id-' + zufall() + zufall());
const text = (v, max) => typeof v === 'string' ? v.normalize('NFC').slice(0, max || 400) : '';
const warumOk = s => (String(s || '').match(/\p{L}/gu) || []).length >= 3;
const LISTEN = ['fristen', 'sperren', 'plaetze', 'ereignisse', 'gedruckt', 'codes', 'ansLabor', 'umbenannt', 'korrekturen'];
/** letzter Eintrag nach Zeit (dann id) */
/** Zeitpunkt in ms (ISO mit oder ohne Millisekunden gleich behandelt); unlesbar = ganz früh */
const ms = v => { const t = Date.parse(v); return Number.isFinite(t) ? t : -Infinity; };
const letzter = liste => (liste || []).slice().sort((a, b) => (ms(a.am) - ms(b.am)) || String(a.id).localeCompare(String(b.id))).pop() || null;

/** Aktive Sperre „Nicht entsorgen“ (letzte, nicht aufgehoben) */
function sperre(p) { const s = letzter(p && p.sperren); return s && !s.aufgehoben ? s : null; }
/** Entsorgt? Letztes „entsorgt“/„entsorgtZurueck“ entscheidet */
function entsorgt(p) {
  const e = letzter((p && p.ereignisse || []).filter(x => x.art === 'entsorgt' || x.art === 'entsorgtZurueck'));
  return e && e.art === 'entsorgt' ? e : null;
}
function nichtGefunden(p) {
  const e = letzter((p && p.ereignisse || []).filter(x => x.art === 'entsorgt' || x.art === 'nichtGefunden' || x.art === 'gefunden' || x.art === 'eingeraeumt'));
  return e && e.art === 'nichtGefunden' ? e : null;
}
/** Von Hand gesetztes Datum oder Verlängerung (die jüngste gilt) */
const handFrist = p => letzter((p && p.fristen || []).filter(f => gueltig(f.bis)));

/* ---------- Frist (Plan E6) ----------
   Mit übergebenem Bericht: Übergabe + n Monate, bis Monatsende – nie früher als die vorläufige Frist (der Bericht schiebt nur nach
   hinten). Ohne Bericht: vorläufig Probenahme + n Monate (Datum unbekannt: ab dem Erfassen). Von Hand / verlängert gilt vor der Regel.
   ctx = { monate, uebergabe: Tag|'' } */
function frist(p, ctx) {
  const monate = ctx && ctx.monate > 0 ? ctx.monate : STANDARD_MONATE, ueb = ctx && gueltig(ctx.uebergabe) ? ctx.uebergabe : '';
  const start = gueltig(p.probenahme) ? p.probenahme : berlinTag(p.erfasst || '');
  const vorlaeufig = fristAb(start, monate), ausBericht = ueb ? fristAb(ueb, monate) : '';
  const regel = ausBericht && ausBericht > vorlaeufig ? ausBericht : vorlaeufig;
  const h = handFrist(p);
  if (h) return { bis: h.bis, quelle: 'hand', regel, ueb, start, hand: h };
  return { bis: regel, quelle: ueb ? 'bericht' : 'vorlaeufig', regel, ueb, start, hand: null };
}
/** Zustand für Listen: status lager|bald|faellig|entsorgt|storniert – ab 0.3.0 auch „labor“ (ganz beim Labor, nicht mehr im Regal) –,
    dazu Sperre, Hinweise. lz = laborZustand (nur bei Proben mit Übergabe): Frist mit L1, „hält“ (offen, Rest wartet) = nicht fällig. */
function zustand(p, ctx, heute, lz) {
  const f = frist(p, lz ? laborCtx(ctx, lz) : ctx), t = heute || heuteTag();
  const z = { frist: f, bis: f.bis, sperre: sperre(p), entsorgt: entsorgt(p), nichtGefunden: nichtGefunden(p), status: 'lager', keinBericht: false, labor: lz || null };
  if (p.storniert) z.status = 'storniert';
  else if (z.entsorgt) z.status = 'entsorgt';
  else if (lz && lz.imRegal === false) z.status = 'labor';
  else if (lz && lz.haelt) z.status = 'lager';
  else if (f.bis && f.bis < t) z.status = 'faellig';
  else if (f.bis && f.bis <= plusTage(t, BALD_TAGE)) z.status = 'bald';
  z.keinBericht = z.status === 'faellig' && f.quelle === 'vorlaeufig';   // nur Hinweis, keine Sperre
  return z;
}
function fristText(f) {
  if (!f || !f.bis) return '';
  if (f.quelle === 'hand') return (f.hand && f.hand.art === 'verlaengert' ? 'verlängert' : 'von Hand') + (f.hand && f.hand.wer ? ' · ' + f.hand.wer : '');
  if (f.quelle === 'bericht') return 'Bericht übergeben ' + de(f.ueb);
  return 'vorläufig · noch kein Bericht';
}

/* ---------- Übergabe des Berichts (BüroKit-Aufgaben, nur lesen) ----------
   aufgaben = [{ id, art, erstellt }], vermerke = [{ aufgabe, schritt, wert, zeit, id }]. Zählt die zuletzt übergebene Mitteilung, die
   nicht zurückgenommen ist („geloescht“ = aus der Liste genommen / Zurückholen; „zurueck“ = vom Büro zurückgegeben, geplant). → Tag|'' */
function uebergabeTag(aufgaben, vermerke) {
  const zurueck = new Map();
  const vs = (vermerke || []).filter(v => v && (v.schritt === 'geloescht' || v.schritt === 'zurueck'))
    .sort((a, b) => String(a.zeit).localeCompare(String(b.zeit)) || String(a.id).localeCompare(String(b.id)));
  for (const v of vs) zurueck.set(v.aufgabe, v.wert !== false);
  let beste = '';
  for (const a of aufgaben || []) {
    if (!a || a.art !== 'gutachten' || zurueck.get(a.id)) continue;
    const t = berlinTag(a.erstellt || ''); if (t && t > beste) beste = t;
  }
  return beste;
}
/** Eine BüroKit-Aufgabe (spektron-buerokit v1) oder eine frühere Büroübergabe (spektron-buero v1) aus Text → Teile oder null */
function bueroAufgabeLesen(text, idAusName) {
  let o; try { o = JSON.parse(text); } catch (e) { return null; }
  if (o && o.format === 'spektron-buerokit' && o.typ === 'aufgabe' && o.id === idAusName) return { aufgabe: { id: o.id, art: o.art, erstellt: o.erstellt } };
  if (o && o.format === 'spektron-buerokit' && o.typ === 'vermerk' && o.id === idAusName) return { vermerk: { id: o.id, aufgabe: o.aufgabe, schritt: o.schritt, wert: o.wert !== false, zeit: o.zeit } };
  return null;
}
function altUebergabeLesen(auftragText, rueckmeldungen, id) {
  let o; try { o = JSON.parse(auftragText); } catch (e) { return null; }
  if (!o || o.format !== 'spektron-buero' || o.id !== id) return null;
  const vermerke = [];
  for (const t of rueckmeldungen || []) { let e; try { e = JSON.parse(t); } catch (x) { continue; } if (e && e.orderId === id && e.type === 'withdraw') vermerke.push({ id: e.id, aufgabe: id, schritt: 'geloescht', wert: true, zeit: e.at }); }
  return { aufgabe: { id, art: 'gutachten', erstellt: o.created }, vermerke };
}

/* ---------- Ortstermine des Projekts (ab 0.3.1, Befund F2, Entscheidung 2) ----------
   Gelesen mit ortstermine.js der Projektzentrale (byte-gleich kopiert wie in FotoKit, PlanKit, BerichtKit; tests/dateien.cjs vergleicht).
   Fehlt die Datei, gilt wie bis 0.3.0 nur Termin 1. pj = _Projekt.json (nur gelesen), heute = „JJJJ-MM-TT“. */
/** Alle gültigen Termin-Daten, sortiert, ohne doppelte */
function ortstermine(pj) {
  const O = root.Ortstermine, t1 = pj && gueltig(pj.ortstermin) ? pj.ortstermin : '';
  const weitere = O && pj ? O.liste(pj).map(e => e && e.datum) : [];
  return [...new Set([t1, ...weitere].filter(gueltig))].sort();
}
/** Probenahme einer neuen Rückstellprobe – Regel wie LabelKit (N7): mehrere Termine → der neueste bis heute; sonst Termin 1; sonst leer
    (wie bis 0.3.0). Nur der Vorschlag beim Anlegen – vorhandene Proben behalten ihr Datum. */
function probenahmeVorschlag(pj, heute) {
  const t1 = pj && gueltig(pj.ortstermin) ? pj.ortstermin : '', alle = ortstermine(pj);
  if (alle.length > 1) { const bis = alle.filter(d => d <= (heute || heuteTag())); if (bis.length) return bis[bis.length - 1]; }
  return t1;
}
/** Kopfzeile: „Ortstermin 18.11.2026“ (ein Termin, wie bis 0.3.0) bzw. „Ortstermine 18.11.2026 · 27.11.2026“ (alle, nach Datum) */
function ortstermineText(pj) {
  const alle = ortstermine(pj);
  if (alle.length > 1) return 'Ortstermine ' + alle.map(de).join(' · ');
  return alle.length ? 'Ortstermin ' + de(alle[0]) : '';
}

/* ---------- Ans Labor geben (ab 0.3.0, Plan lagerkit-0.3.0-plan.md, L1–L8) ----------
   An der Probe (Verlauf):  p.ansLabor [{ id, art: 'ganz'|'teil', am, wer, untersuchen?, nach?: { ordner, nr }, aufgehoben?: { am, wer, warum } }]
   Oben in der Projektdatei der LabelKit-Nummer, die übernehmen soll („Briefkasten“, gleiche id):
     ansLabor [{ id, art, am, wer, geaendert, untersuchen?, probe: { id, nr, projekt, ordner }, texte: { was, ort, attribute, probenahme, unbekannt, art, rest? }, aufgehoben? }]
   Die Kennung vergibt LagerKit (neueId) und nie neu. Der Stand (offen / in LabelKit / beim Labor / Ergebnis da / storniert) wird NIE
   gespeichert – er wird jedes Mal aus LabelKit („ausLager.id“ an einer Probe) und ResultKit gelesen. Gespeichert werden nur Felder, die einmal
   dazukommen (aufgehoben): ein älteres Fenster würde einen wechselnden Wert zurückdrehen (Befund F1). */
const hatUebergabe = d => !!d && (((d.ansLabor || []).length > 0) || (d.proben || []).some(p => p && (p.ansLabor || []).length > 0));
/** Übergaben einer Probe (auch aufgehobene), älteste zuerst */
const uebergaben = p => ((p && p.ansLabor) || []).filter(u => u && u.id && (u.art === 'ganz' || u.art === 'teil')).sort((a, b) => (ms(a.am) - ms(b.am)) || String(a.id).localeCompare(String(b.id)));
/** Stand einer Übergabe. q = Quelle des Projekts, in das sie ging: { lk: laborproben|null, lkFehler, mehrere, ergebnis: Set, uebergabe, brief: [Briefkasten]|null, briefFehler }
    → { stand: aufgehoben|offen|unbekannt|lk|labor|ergebnis|storniert|doppelt, probe, nr, auftrag, proben, grund } */
function uebergabeStand(u, q) {
  if (u.aufgehoben) {
    // zurückgenommen – trägt in LabelKit trotzdem eine (nicht stornierte) Probe die Kennung (übernommen und erst später gespeichert,
    // oder Storno in LabelKit aufgehoben), ist das ein Widerspruch: Probe halten, gelbe Zeile, ein Mensch klärt (Review 0.3.0)
    const w = q && !q.lkFehler ? (q.lk || []).filter(x => x && x.ausLager && x.ausLager.id === u.id && !x.storniert && x.liste !== 'brandgeruchProben') : [];
    return w.length ? { stand: 'widerspruch', probe: w[0].label, nr: w[0].nr, proben: w.map(x => x.label) } : { stand: 'aufgehoben' };
  }
  if (!q) return { stand: 'unbekannt', grund: 'Projekt nicht gelesen' };
  if (q.lkFehler) return { stand: 'unbekannt', grund: 'LabelKit-Datei nicht lesbar (' + q.lkFehler + ')' };
  const treffer = (q.lk || []).filter(x => x && x.ausLager && x.ausLager.id === u.id && x.liste !== 'brandgeruchProben');
  if (!treffer.length) return { stand: 'offen' };
  const aktiv = treffer.filter(x => !x.storniert);
  if (!aktiv.length) return { stand: 'storniert', probe: treffer[0].label, nr: treffer[0].nr, proben: treffer.map(x => x.label) };
  if (aktiv.length > 1) return { stand: 'doppelt', probe: aktiv[0].label, nr: aktiv[0].nr, proben: aktiv.map(x => x.label) };
  const x = aktiv[0], r = { probe: x.label, nr: x.nr, auftrag: x.auftrag || '' };
  if (q.ergebnis && q.ergebnis.has(x.label)) return Object.assign(r, { stand: 'ergebnis' });
  // beim Labor: gültige Kennung eines Laborauftrags (laborauftraege.js); ohne festgehaltene Aufträge (nur Auftrag 1) zählt die Nummer, die bei
  // einer Übergabe fest wurde (wie LabelKit „vermutlich beim Labor“) – beides verhält sich gleich, nur der Text unterscheidet sich
  if (x.auftrag || (x.fest && !q.mehrere)) return Object.assign(r, { stand: 'labor' });
  // 0.3.1 (F5, Entscheidung 5): Nummer fest durch Etiketten (nicht bei einer Übergabe) und im Projekt nur ein Laborauftrag – dann kann die
  // Probe schon mit Auftrag 1 beim Labor sein, ohne dass die LabelKit-Datei es zeigt. Verhalten wie „in LabelKit“, nur der Text fragt nach;
  // die Laborübergabe-Dateien liest LagerKit dafür nicht. Gibt es festgehaltene Aufträge (mehrere), ist ohne Kennung sicher kein Auftrag da.
  if (x.festSonst && !q.mehrere) r.vielleichtLabor = true;
  return Object.assign(r, { stand: 'lk' });
}
const WEG = new Set(['lk', 'labor', 'ergebnis', 'doppelt']);   // „ganz“ hat das Regal verlassen (L4: erst nach der Übernahme)
/** Labor-Zustand einer Probe aus ihren Übergaben. quellen: Map ordner → q; eigen = Ordner des eigenen Projekts; ctx.uebergabe = eigenes Projekt.
    → null (keine Übergabe) | { eintraege: [{ id, art, am, tag, wer, untersuchen, ordner, nachNr, stand, … , wartet, uebergabe }], imRegal, haelt, wartet, uebergabeZiel } */
function laborZustand(p, quellen, eigen, ctx, heute) {
  const us = uebergaben(p); if (!us.length) return null;
  const get = o => (quellen && typeof quellen.get === 'function' ? quellen.get(o) : null) || null;
  let imRegal = true, haelt = false, wartet = false, uebergabeZiel = '';
  const eintraege = us.map(u => {
    const ordner = u.nach && u.nach.ordner ? u.nach.ordner : (eigen || ''), q = get(ordner), st = uebergabeStand(u, q), tag = berlinTag(u.am || '');
    const ueb = u.nach ? ((q && q.uebergabe) || '') : ((ctx && ctx.uebergabe) || '');
    const e = Object.assign({ id: u.id, art: u.art, am: u.am || '', tag, wer: u.wer || '', untersuchen: u.untersuchen || '', ordner, nachNr: u.nach ? (u.nach.nr || '') : '',
      aufgehoben: u.aufgehoben || null, uebergabe: ueb, wartet: false }, st);
    // anderes Projekt: ist der Eintrag im Briefkasten des Ziels angekommen? (Schreibreihenfolge Ursprung → Ziel, G2b)
    if (u.nach && q && Array.isArray(q.brief)) {
      const b = q.brief.find(x => x && x.id === u.id);
      e.angekommen = !!b; e.zielAufgehoben = !!(b && b.aufgehoben && !u.aufgehoben);
    } else if (u.nach && q && q.briefFehler) { e.angekommen = false; e.briefFehler = q.briefFehler; }   // nicht lesbar: unbekannt → gelb + „noch einmal“ (Codex)
    if (st.stand === 'aufgehoben') return e;
    if (u.nach && st.stand !== 'storniert' && ueb && ueb > uebergabeZiel) uebergabeZiel = ueb;   // L1
    if (st.stand === 'offen' || st.stand === 'unbekannt' || st.stand === 'widerspruch') haelt = true;   // nicht entsorgen, nicht einsammeln
    else if (u.art === 'ganz' && WEG.has(st.stand)) imRegal = false;
    else if (u.art === 'ganz' && st.stand === 'storniert') haelt = true;                         // Frage „liegt sie wieder im Regal?“
    else if (u.art === 'teil' && (WEG.has(st.stand))) {
      // L2: Der Rest wartet, bis nach dem Tag der Übergabe ans Labor eine Mitteilung ans Büro ging (eigenes bzw. Zielprojekt)
      if (!(ueb && tag && ueb > tag)) { e.wartet = true; wartet = true; haelt = true; }
    }
    return e;
  });
  return { eintraege, imRegal, haelt, wartet, uebergabeZiel };
}
/** Frist-Kontext mit L1: bei einer Übergabe in ein anderes Projekt zählt zusätzlich die Übergabe ans Büro dort – das spätere Datum gilt */
function laborCtx(ctx, lz) {
  const c = ctx || {}; if (!lz || !gueltig(lz.uebergabeZiel) || (gueltig(c.uebergabe) && c.uebergabe >= lz.uebergabeZiel)) return c;
  return Object.assign({}, c, { uebergabe: lz.uebergabeZiel });
}
/** Darf die Probe (wieder) ans Labor? → '' oder Grund. z = zustand(...) */
function ansLaborGrund(p, z) {
  if (!p) return 'Probe nicht gefunden';
  if (p.storniert) return 'Die Probe ist storniert.';
  if (entsorgt(p)) return 'Die Probe ist als entsorgt eingetragen.';
  if (nichtGefunden(p)) return 'Die Probe ist als „nicht gefunden“ eingetragen.';
  const lz = z && z.labor;
  for (const e of (lz && lz.eintraege) || []) {
    if (e.stand === 'aufgehoben') continue;
    if (e.stand === 'widerspruch') return 'Eine zurückgenommene Übergabe steht in LabelKit als ' + (e.probe || 'Probe') + ' – bitte erst klären.';
    if (e.stand === 'offen' || e.stand === 'unbekannt') return 'Eine Übergabe ans Labor ist noch offen (nicht in LabelKit übernommen).';
    if (e.art === 'ganz' && e.stand === 'storniert') return 'Die Übergabe wurde in LabelKit storniert – bitte erst beantworten, ob die Probe wieder im Regal liegt.';
    if (e.art === 'ganz' && e.stand !== 'storniert') return 'Die Probe ist ganz ans Labor gegeben.';
  }
  return '';
}
/** Gelbe Zeilen und Hinweise zu den Übergaben (aus laborZustand oder dem Kurz-Eintrag im Index) → [{ gelb, text, id, art }] */
function laborHinweise(lz, heute) {
  const t = heute || heuteTag(), aus = [];
  for (const e of (lz && lz.eintraege) || []) {
    if (e.stand === 'widerspruch') { aus.push({ gelb: true, id: e.id, art: 'widerspruch', text: 'Übergabe in LagerKit zurückgenommen, in LabelKit' + (e.nachNr ? ' (Projekt ' + e.nachNr + ')' : '') + ' aber als ' + (e.proben || []).join(', ') + ' übernommen – bitte klären (soll sie nicht ans Labor: dort stornieren); bis dahin wird die Probe nicht entsorgt' }); continue; }
    if (e.stand === 'aufgehoben') continue;
    const wo = e.nachNr ? ' im Projekt ' + e.nachNr : '';
    if (e.nachNr && e.angekommen === false) aus.push({ gelb: true, id: e.id, art: 'ankommen', text: e.briefFehler ? 'Die LagerKit-Datei im Projekt ' + e.nachNr + ' ist nicht lesbar (' + e.briefFehler + ') – ob die Übergabe dort angekommen ist, ist unbekannt'
      : 'Übergabe noch nicht im Projekt ' + e.nachNr + ' angekommen' });
    if (e.zielAufgehoben) aus.push({ gelb: true, id: e.id, art: 'zurueck', text: 'Zurücknehmen noch nicht ganz gespeichert' });
    if (e.stand === 'offen' && e.tag && plusTage(e.tag, LABOR_OFFEN_TAGE) < t) aus.push({ gelb: true, id: e.id, art: 'offen', text: 'seit ' + de(e.tag) + ' nicht in LabelKit übernommen' + wo });
    // 0.3.1 (F15): übernommen, aber nach 14 Tagen (ab dem Tag der Übergabe) noch ohne Laborauftrag – nicht im Fall F5 (vielleicht schon mit
    // Auftrag 1 beim Labor: dort fragt nur der Text „Laborauftrag gespeichert?“), nie bei offen, beim Labor oder Ergebnis da
    if (e.stand === 'lk' && !e.vielleichtLabor && e.tag && plusTage(e.tag, LABOR_LK_TAGE) < t) aus.push({ gelb: true, id: e.id, art: 'lk',
      text: 'seit ' + de(e.tag) + ' in LabelKit' + wo + ' übernommen (' + (e.probe || 'Probe') + '), aber noch kein Laborauftrag – Nachauftrag in LabelKit anlegen oder dort stornieren' });
    if (e.stand === 'unbekannt') aus.push({ gelb: true, id: e.id, art: 'unbekannt', text: 'Stand der Übergabe unbekannt' + wo + ': ' + (e.grund || '') + ' – sicherheitshalber wie „soll ans Labor“' });
    if (e.stand === 'doppelt') aus.push({ gelb: true, id: e.id, art: 'doppelt', text: 'zweimal übernommen' + wo + ': ' + (e.proben || []).join(', ') + ' – in LabelKit eine stornieren' });
    if (e.stand === 'storniert') aus.push(e.art === 'ganz' ? { gelb: true, id: e.id, art: 'frage', text: 'Übergabe in LabelKit storniert (' + (e.proben || []).join(', ') + ') – liegt die Probe wieder im Regal?' }
      : { gelb: false, id: e.id, art: 'storniert', text: 'Teil in LabelKit storniert (' + (e.proben || []).join(', ') + ')' });
    if (e.wartet && e.tag && plusMonate(e.tag, LABOR_WARTEN_MONATE) < t) aus.push({ gelb: true, id: e.id, art: 'lange', text: 'Rest wartet seit ' + de(e.tag) + ' (über ' + LABOR_WARTEN_MONATE + ' Monate) auf den Bericht – bitte entscheiden: verlängern, sperren oder, falls der Auftrag nicht mehr kommt, die Probe in LabelKit stornieren' });
  }
  return aus;
}
/** Kurztext des Stands für Marke, Karte und Übersicht: „in LabelKit · Probe 14“, „beim Labor · Probe 14 · Auftrag 2“ … */
function laborText(e) {
  if (!e) return '';
  const teil = e.art === 'teil' ? 'Teil ' : '', wo = e.nachNr ? ' · Projekt ' + e.nachNr : '', pr = e.nr ? ' · Probe ' + e.nr : '';
  const auf = e.auftrag && /^a(\d+)$/.test(e.auftrag) ? ' · Auftrag ' + e.auftrag.slice(1) : '';
  switch (e.stand) {
    case 'offen': return teil + 'soll ans Labor' + wo;
    case 'unbekannt': return teil + 'soll ans Labor' + wo + ' (Stand unbekannt)';
    case 'lk': return teil + 'in LabelKit' + wo + pr + (e.vielleichtLabor ? ' – Laborauftrag gespeichert?' : '');   // 0.3.1 (F5)
    case 'labor': return teil + 'beim Labor' + wo + pr + auf;
    case 'ergebnis': return teil + 'Ergebnis da' + wo + pr;
    case 'doppelt': return teil + 'zweimal übernommen' + wo;
    case 'storniert': return teil + 'Übergabe storniert' + wo;
    case 'aufgehoben': return teil + 'Übergabe zurückgenommen';
    case 'widerspruch': return teil + 'zurückgenommen, aber in LabelKit übernommen' + wo + pr;
  }
  return '';
}
/** Für den Index: was die Übersicht und die Projektzentrale brauchen (nur Anzeige – jederzeit neu gerechnet) */
function laborKurz(lz) {
  if (!lz) return null;
  const aktiv = lz.eintraege.filter(e => e.stand !== 'aufgehoben'), h = aktiv[aktiv.length - 1] || lz.eintraege[lz.eintraege.length - 1];   // (widerspruch zählt als aktiv)
  return { art: h.art, stand: h.stand, probe: h.probe || '', auftrag: h.auftrag || '', projekt: h.nachNr || '', imRegal: lz.imRegal, haelt: lz.haelt, wartet: lz.wartet,
    eintraege: lz.eintraege.map(e => { const o = { id: e.id, art: e.art, stand: e.stand, tag: e.tag, nr: e.nr || 0, probe: e.probe || '', auftrag: e.auftrag || '', nachNr: e.nachNr, ordner: e.ordner, wartet: !!e.wartet };
      for (const k of ['grund', 'proben', 'angekommen', 'zielAufgehoben', 'vielleichtLabor']) if (e[k] !== undefined && e[k] !== false) o[k] = e[k];   // vielleichtLabor (0.3.1, F5): Übersicht, Platz, Einsammeln und Inventur lesen den Index – sonst käme dort die F15-Zeile
      return o; }) };
}
/** Eintrag für den Briefkasten (oben in der Projektdatei der LabelKit-Nummer, die übernehmen soll) */
function briefEintrag(u, p, projektNrText, ordner) {
  const texte = { was: p.was || '', ort: p.ort || '', attribute: p.attribute || '', probenahme: gueltig(p.probenahme) ? p.probenahme : '', unbekannt: !!p.probenahmeUnbekannt || !gueltig(p.probenahme), art: p.art || '' };
  if (p.quelle && p.quelle.titel) texte.rest = p.quelle.titel;
  const b = { id: u.id, art: u.art, am: u.am, wer: u.wer, geaendert: u.am, probe: { id: p.id, nr: p.nr, projekt: projektNrText, ordner }, texte };
  if (u.untersuchen) b.untersuchen = u.untersuchen;
  return b;
}
/** Alter der Probe für den Dialog: „genommen 12.08.2026 · 3 Monate alt“ (ohne Bewertung) */
function alterText(p, heute) {
  if (!gueltig(p && p.probenahme)) return 'Probenahme unbekannt';
  const t = heute || heuteTag(), [j1, m1, d1] = p.probenahme.split('-').map(Number), [j2, m2, d2] = t.split('-').map(Number);
  let m = (j2 - j1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0); if (m < 0) m = 0;
  const tage = Math.round((Date.UTC(j2, m2 - 1, d2) - Date.UTC(j1, m1 - 1, d1)) / 864e5);
  return 'genommen ' + de(p.probenahme) + ' · ' + (m >= 1 ? m + (m === 1 ? ' Monat' : ' Monate') : Math.max(0, tage) + (tage === 1 ? ' Tag' : ' Tage')) + ' alt';
}

/* ---------- „Asbest nachgewiesen“ aus _Ergebnisse.json (ResultKit) – gleiche Regel wie ResultKit uebersicht.ts asbestBefund ---------- */
const ASBEST = /asbest|chrysotil|amosit|krokydolith|tremolit|aktinolith|anthophyllit/i;
const POSITIV = /nachgewiesen|positiv|enthalten|gefunden|^ja$|chrysotil|amosit|krokydolith|tremolit|aktinolith|anthophyllit/i;
const NEGATIV = /nicht|kein|negativ|n\.\s*n\.|^<|unter/i;
const GEHALT = /^asbestgehalt\b/i;
const gehaltPositiv = w => GEHALT.test(w.p.trim()) && /\d/.test(w.r) && !/^\s*</.test(w.r) && !NEGATIV.test(w.r.trim());
function asbestGefunden(werte) {
  const a = (werte || []).filter(w => w && typeof w.p === 'string' && typeof w.r === 'string' && ASBEST.test(w.p) && !/^[-–—]?$/.test(w.r.trim()));
  return a.some(w => (POSITIV.test(w.r.trim()) && !NEGATIV.test(w.r.trim())) || gehaltPositiv(w));
}
/** _Ergebnisse.json (Text) → Set der LabelKit-Proben „P4“ mit Asbest nachgewiesen; unlesbar/fremd → leeres Set */
function asbestProben(text) {
  const aus = new Set(); let o;
  try { o = JSON.parse(text); } catch (e) { return aus; }
  if (!o || o.format !== 'spektron-ergebnisse' || o.version !== 1 || !Array.isArray(o.berichte)) return aus;
  const je = new Map();
  for (const b of o.berichte) for (const s of (b && b.proben) || []) {
    const l = String(s && s.label || '').toUpperCase(); if (!/^P\d+$/.test(l)) continue;
    je.set(l, (je.get(l) || []).concat(s.werte || []));
  }
  for (const [l, w] of je) if (asbestGefunden(w)) aus.add(l);
  return aus;
}
/** _Ergebnisse.json (Text) → Set der LabelKit-Proben „P14“, für die ResultKit Werte hat („Ergebnis da“, ab 0.3.0); unlesbar/fremd → leer */
function ergebnisProben(text) {
  const aus = new Set(); let o;
  try { o = JSON.parse(text); } catch (e) { return aus; }
  if (!o || o.format !== 'spektron-ergebnisse' || o.version !== 1 || !Array.isArray(o.berichte)) return aus;
  for (const b of o.berichte) for (const s of (b && b.proben) || []) {
    const l = String(s && s.label || '').toUpperCase(); if (!/^P\d+$/.test(l)) continue;
    if ((s.werte || []).some(w => w && typeof w.r === 'string' && w.r.trim() && !/^[-–—]$/.test(w.r.trim()))) aus.add(l);
  }
  return aus;
}

/* ---------- Laborproben aus der LabelKit-Datei (nur lesen; Texte werden in LagerKit nie bearbeitet) ---------- */
const LK_LISTEN = [['proben', 'PAK'], ['chloridProben', 'Chlorid'], ['asbestProben', 'Asbest'], ['sonstigeProben', 'Sonstige'], ['brandgeruchProben', 'Brandgeruch']];
const t2 = v => typeof v === 'string' ? v.normalize('NFC').trim() : (typeof v === 'number' ? String(v) : '');
const verbinde = (...t) => t.map(t2).filter(Boolean).join(', ');
function lkDatum(v) { return ausDe(t2(v)); }
/** Anlässe, bei denen LabelKit eine Nummer beim Übergeben ans Labor festlegt (wie LabelKit 5.5.0 UEBERGABE_ANLAESSE) */
const LK_UEBERGABE = new Set(['Kopieren', 'Laborübergabe', 'Laborübergabe (Drucken)', 'Abschluss', 'Bestand', 'Nachauftrag']);
/** „Aus dem Lager“ an einer LabelKit-Probe (ab LabelKit 5.6.0): { id, probe: "R2", projekt: "26.0999" } – sonst null */
function ausLagerVon(p) {
  const a = p && p.ausLager;
  return a && typeof a === 'object' && typeof a.id === 'string' && a.id ? { id: a.id, probe: t2(a.probe), projekt: t2(a.projekt) } : null;
}
/** LabelKit-Datei (JSON) → [{ liste, id, nr, label, art, storniert, was, ort, attribute, probenahme, matrix, artLager, titel,
    ausLager, auftrag, fest, festSonst }] – ab 0.3.0 dazu „aus dem Lager“, die Kennung des Laborauftrags (laborauftraege.js, nur gültige) und ob die
    Nummer bei einer Übergabe ans Labor fest wurde. Ohne laborauftraege.js bleibt auftrag leer. */
function laborproben(lk) {
  const aus = [];
  if (!lk || typeof lk !== 'object') return aus;
  let A = null; try { A = root.Laborauftraege ? root.Laborauftraege.lesen(lk) : null; } catch (e) { A = null; }
  for (const [liste, art] of LK_LISTEN) {
    for (const p of Array.isArray(lk[liste]) ? lk[liste] : []) {
      if (!p || typeof p !== 'object') continue;
      const bg = liste === 'brandgeruchProben';
      const nr = bg ? Number(p.id) : Number(p._nr != null ? p._nr : p.chloridNr);
      if (!Number.isFinite(nr) || nr < 1) continue;
      let was, ort, attribute, artLager;
      if (liste === 'proben' || liste === 'chloridProben') {
        was = 'Wischprobe (Doppel) ' + art; ort = t2(p.z2); attribute = verbinde(p.z3, p.z4); artLager = 'Wischprobe (Doppel)';
      } else if (liste === 'asbestProben') {
        was = t2(p.z3) || t2(p.matrix) || 'Asbest Material'; ort = t2(p.z2); attribute = verbinde(p.z4, p.zustand); artLager = 'Materialprobe';
      } else if (liste === 'sonstigeProben' && /bohrkern/i.test(t2(p.matrix))) {
        was = 'Bohrkern-Rest' + (t2(p.bkId || p.bkBez) ? ' ' + t2(p.bkId || p.bkBez) : '') + (p.bkVon !== undefined && p.bkVon !== '' && p.bkBis !== undefined && p.bkBis !== '' ? ' · ' + t2(p.bkVon) + '–' + t2(p.bkBis) + ' cm' : '');
        ort = t2(p.z2); attribute = t2(p.bkMaterial); artLager = 'Bohrkern-Rest';
      } else if (liste === 'sonstigeProben') {
        was = t2(p.z3) || t2(p.matrix) || 'Sonstige Probe'; ort = t2(p.z2); attribute = t2(p.z4); artLager = /wisch/i.test(t2(p.matrix)) ? 'Wischprobe (Doppel)' : 'Sonstige';
      } else {
        was = 'Brandgeruch-Probe' + (t2(p.z1) ? ' · ' + t2(p.z1) : ''); ort = t2(p.z2) || t2(lk.brandgeruchOrt); attribute = ''; artLager = 'Brandgeruch-Probe';
      }
      const titel = bg ? 'Brandgeruch-Probe ' + nr : 'Probe ' + nr;
      aus.push({ liste, id: p.id, nr, label: bg ? 'B' + nr : 'P' + nr, art, storniert: !!p.storniert, was, ort, attribute,
        probenahme: bg ? lkDatum(lk.brandgeruchDatum) : lkDatum(p.datum), matrix: t2(p.matrix), artLager, titel,
        ausLager: bg ? null : ausLagerVon(p), auftrag: !bg && A ? (A.von(p) || '') : '', fest: !!(p.nrFest && LK_UEBERGABE.has(String(p.nrFest.anlass || ''))),
        festSonst: !!(p.nrFest && !LK_UEBERGABE.has(String(p.nrFest.anlass || ''))) });   // 0.3.1 (F5): fest, aber nicht bei einer Übergabe (z. B. Etiketten)
    }
  }
  return aus.sort((a, b) => (a.liste === 'brandgeruchProben') - (b.liste === 'brandgeruchProben') || a.nr - b.nr);
}
/** Gibt es in der LabelKit-Datei schon festgehaltene Laboraufträge (ab dem zweiten)? Dann zählt „beim Labor“ nur über die Kennung. */
function lkAuftraegeBekannt(lk) {
  try { return !!(root.Laborauftraege && lk && typeof lk === 'object' && root.Laborauftraege.lesen(lk).auftraege.length); } catch (e) { return false; }
}
const quelleKey = q => q ? q.liste + ':' + q.id : '';
/** Blanko-Codes einer Probe (codes[] mit art „blanko“, Plan F4) */
const blankoCodes = p => ((p && p.codes) || []).filter(c => c && c.art === 'blanko' && typeof c.code === 'string').map(c => c.code);

/* ---------- Nummern R1, R2 … (Regel wie LabelKit 5.1) ----------
   Fest beim ersten Druck. Danach stornieren statt löschen; eine Nummer wird nie neu vergeben. Eine ganz leere Zeile darf weg –
   solange im Projekt keine Nummer fest ist, rücken die übrigen nach (wie LabelKit), sonst bleiben alle Nummern stehen. */
const istFest = p => !!(p && (p.nrFest || p.storniert));
const da = proben => (proben || []).filter(p => p && !p.weg);   // „weg“ = gelöschte ganz leere Zeile (bleibt als Vermerk, damit kein PC sie zurückbringt)
const festeDa = proben => da(proben).some(istFest);
const naechsteNr = proben => da(proben).reduce((m, p) => Math.max(m, Number(p.nr) || 0), 0) + 1;
/** „Ganz leer“: nicht fest, nicht aus LabelKit, kein Text. Was LagerKit selbst vorbelegt (Probenahme, Von, Art, Platz) zählt nicht. */
function ganzLeer(p) {
  if (!p || istFest(p) || p.quelle || blankoCodes(p).length) return false;   // mit Blanko-Etikett: der Code ist vergeben → stornieren statt löschen
  if ((p.ansLabor || []).length) return false;   // 0.3.0: mit Übergabe ans Labor nie „leer“
  return !['was', 'ort', 'attribute', 'notiz', 'behaelter', 'gefunden'].some(k => t2(p[k])) && !p.verdacht && !(p.fristen || []).length && !(p.sperren || []).length;
}
function renummerieren(proben, am) {
  if (festeDa(proben)) return [];
  const geaendert = [];
  da(proben).sort((a, b) => (a.nr || 0) - (b.nr || 0)).forEach((p, i) => { if (p.nr !== i + 1) { p.nr = i + 1; if (am) p.geaendert = am; geaendert.push(p); } });
  return geaendert;
}
/** Löschen: ganz leer → weg; sonst stornieren (Name Pflicht). → 'weg' | 'storniert' | Fehlertext */
function loeschen(proben, id, wer, grund, am) {
  const i = proben.findIndex(p => p.id === id && !p.weg); if (i < 0) return 'Die Probe gibt es nicht mehr.';
  const p = proben[i];
  if (p.storniert) return 'Die Probe ist schon storniert.';
  if (ganzLeer(p)) { p.weg = am; p.nr = 0; p.geaendert = am; renummerieren(proben, am); return 'weg'; }
  if (!String(wer || '').trim()) return 'Bitte oben bei „Du bist“ deinen Namen wählen.';
  if (!p.nrFest) p.nrFest = { am, anlass: 'storniert' };
  p.storniert = { am, wer: String(wer).trim(), grund: text(grund, 300).trim() };
  p.geaendert = am;
  return 'storniert';
}
function nummernFestlegen(proben, ids, anlass, am) {
  let n = 0;
  for (const p of proben) if (ids.includes(p.id) && !istFest(p)) { p.nrFest = { am, anlass }; p.geaendert = am; n++; }
  return n;
}
/** Doppelte Nummern nach dem Zusammenführen (zwei PCs legten gleichzeitig „R3“ an): die nicht feste bekommt die nächste freie */
function nummernPruefen(proben) {
  const nach = new Map(), doppelt = [];
  const sortiert = proben.slice().sort((a, b) => (istFest(b) - istFest(a)) || (ms(a.erfasst) - ms(b.erfasst)) || String(a.id).localeCompare(String(b.id)));
  for (const p of sortiert) {
    if (p.weg) continue;
    if (!nach.has(p.nr)) { nach.set(p.nr, p); continue; }
    if (!istFest(p)) { p.nr = naechsteNr(proben); nach.set(p.nr, p); } else doppelt.push(p.nr);
  }
  return doppelt;   // beide fest = beide gedruckt: bleibt sichtbar als Warnung, nichts wird geraten
}

/* ---------- Zusammenführen (zwei PCs) ----------
   Einträge nach id; der Eintrag mit der jüngeren Änderung („geaendert“) gilt, die Verlaufslisten (Fristen, Sperren, Plätze, Ereignisse,
   Drucke, Codes) werden vereinigt – nie geht ein Vermerk verloren. Fest/storniert bleibt, wenn eine Seite es hat. */
function eintragMergen(a, b) {
  if (!a) return JSON.parse(JSON.stringify(b));
  if (!b) return JSON.parse(JSON.stringify(a));
  const neuer = ms(b.geaendert) > ms(a.geaendert) ? b : a, alt = neuer === a ? b : a;
  const out = JSON.parse(JSON.stringify(neuer));
  for (const k of LISTEN) {
    const ids = new Map();
    for (const x of [...(alt[k] || []), ...(neuer[k] || [])]) {
      if (!x) continue; const key = x.id || x.code || JSON.stringify(x), d = ids.get(key);
      ids.set(key, d ? Object.assign({}, d, x, d.aufgehoben && !x.aufgehoben ? { aufgehoben: d.aufgehoben } : {}) : Object.assign({}, x));
    }
    if (ids.size) out[k] = [...ids.values()].sort((x, y) => (ms(x.am) - ms(y.am)) || String(x.id || '').localeCompare(String(y.id || '')));
  }
  for (const k of ['nrFest', 'storniert', 'aufgehoben']) if (!out[k] && alt[k]) out[k] = alt[k];   // aufgehoben (0.3.0, Übergabe oben): kommt nur dazu
  if (out.nrFest && alt.nrFest && ms(alt.nrFest.am) < ms(out.nrFest.am)) out.nrFest = alt.nrFest;
  return out;
}
function listeMergen(disk, eigene) {
  const nach = new Map((disk || []).map(x => [x.id, x]));
  for (const x of eigene || []) nach.set(x.id, eintragMergen(nach.get(x.id), x));
  return [...nach.values()];
}
/** Inhalt eines Eintrags ohne Verlauf und Stempel (Nummer zählt nicht: die kann beim Zusammenführen weiterrücken) */
const inhalt = x => JSON.stringify(Object.keys(x || {}).filter(k => !LISTEN.includes(k) && k !== 'geaendert' && k !== 'nr' && k !== 'code').sort().map(k => [k, x[k]]));
/** Felder, die diese Seite gegenüber dem zuletzt gelesenen Stand (_basis) geändert hat; ohne _basis null (ganzer Eintrag gilt) */
function geaenderteFelder(x) {
  const b = x && x._basis; if (!b) return null;
  return [...new Set([...Object.keys(x), ...Object.keys(b)])].filter(k => !LISTEN.includes(k) && k !== 'geaendert' && k !== '_basis' && JSON.stringify(x[k]) !== JSON.stringify(b[k]));
}
/** Eigene Änderung auf den Stand der Platte legen: nur die geänderten Felder (ein anderer PC kann andere Felder geändert haben) */
function aufPlatteLegen(d, x) {
  const f = geaenderteFelder(x); if (!d || !f) { const y = Object.assign({}, x); delete y._basis; return y; }
  const y = JSON.parse(JSON.stringify(d));
  for (const k of f) { if (x[k] === undefined) delete y[k]; else y[k] = JSON.parse(JSON.stringify(x[k])); }
  for (const k of LISTEN) if (x[k]) y[k] = x[k];
  y.geaendert = x.geaendert;
  return y;
}
/** Steht alles Eigene in der Datei (geänderte Felder bzw. ganzer Inhalt gleich, alle Vermerke da)? */
function enthaelt(disk, eigene) {
  const nach = new Map((disk || []).map(x => [x.id, x]));
  return (eigene || []).every(x => {
    const d = nach.get(x.id); if (!d) return false;
    const f = geaenderteFelder(x);
    if (f ? f.some(k => JSON.stringify(d[k]) !== JSON.stringify(x[k])) : inhalt(d) !== inhalt(x)) return false;
    return LISTEN.every(k => (x[k] || []).every(e => (d[k] || []).some(f => (f.id || f.code) === (e.id || e.code) && (!e.aufgehoben || f.aufgehoben))));
  });
}
/* Die vier Dateiarten: Schlüssel der Liste, Prüfung beim Lesen */
const DATEIEN = {
  projekt: { format: FORMAT.projekt, feld: 'proben' },
  ohne: { format: FORMAT.ohne, feld: 'proben' },
  einst: { format: FORMAT.einst, feld: 'plaetze' },
  index: { format: FORMAT.index, feld: 'projekte' },
  inventur: { format: FORMAT.inventur, feld: 'pruefungen' },
  beleg: { format: FORMAT.beleg, feld: 'proben' },
};
/** Text → null (keine Datei) | { kaputt, neuer? } | Inhalt */
function dateiLesen(art, txt) {
  const G = DATEIEN[art];
  if (txt == null || txt === '') return null;
  let j; try { j = JSON.parse(String(txt).replace(/^﻿/, '')); } catch (e) { return { kaputt: 'keine lesbare JSON-Datei' }; }
  if (!j || j.format !== G.format || !Array.isArray(j[G.feld])) return { kaputt: 'fremdes Format' };
  if (!(j.version >= 1)) return { kaputt: 'unbekannte Fassung' };
  if (j.version > (art === 'projekt' ? PROJEKT_FASSUNG : VERSION)) return { kaputt: 'aus einer neueren LagerKit-Fassung', neuer: true, inhalt: j };
  return j;
}
/** Übergaben oben (Briefkasten) auf den Stand der Platte legen – wie Einträge: nur die geänderten Felder, Stempel knapp dahinter */
function aufPlatteListe(diskListe, eigene) {
  const d = new Map((diskListe || []).map(x => [x.id, x]));
  return (eigene || []).map(x => { const a = d.get(x.id), y = aufPlatteLegen(a, x); if (a && ms(a.geaendert) >= ms(y.geaendert)) y.geaendert = new Date(Math.max(0, ms(a.geaendert)) + 1).toISOString(); return y; });
}
function leer(art, extra) {
  const G = DATEIEN[art], o = { format: G.format, version: VERSION, app: { name: 'LagerKit', version: (root.LAGERKIT_VERSION || '') } };
  o[G.feld] = [];
  if (art === 'einst') o.fristMonate = STANDARD_MONATE;
  if (art === 'projekt') { o.projekt = {}; o.ansLabor = []; }
  return Object.assign(o, extra || {});
}
/** Platte + eigene Änderungen → vereinigt. eigene = { eintraege: [...], felder?: { fristMonate, … mit geaendertFelder } } */
function mergen(art, disk, eigene) {
  const G = DATEIEN[art], base = disk && !disk.kaputt ? disk : leer(art);
  const out = Object.assign({}, base, { format: G.format, version: VERSION, app: { name: 'LagerKit', version: (root.LAGERKIT_VERSION || '') } });
  // Eigene Änderung gilt (zuletzt gespeichert gewinnt) – auch wenn die Uhr dieses PCs hinter der des anderen geht: der Stempel wird
  // dann knapp hinter den der Platte gesetzt. Vermerke (Fristen, Sperren, Plätze, Ereignisse …) gehen dabei nie verloren.
  const aufPlatte = new Map(((base[G.feld]) || []).map(x => [x.id, x]));
  const gelegt = (eigene.eintraege || []).map(x => {
    const d = eigene.ersetzen ? null : aufPlatte.get(x.id), y = aufPlatteLegen(d, x);
    if (d && ms(d.geaendert) >= ms(y.geaendert)) y.geaendert = new Date(Math.max(0, ms(d.geaendert)) + 1).toISOString();
    return y;
  });
  out[G.feld] = listeMergen(eigene.ersetzen ? [] : base[G.feld], gelegt);
  if (art === 'projekt') {
    nummernPruefen(out.proben); out.ansLabor = listeMergen(base.ansLabor || [], aufPlatteListe(base.ansLabor, eigene.ansLabor));
    if (hatUebergabe(out)) out.version = PROJEKT_FASSUNG;   // L3: ab der ersten Übergabe Fassung 2 (ein 0.2.0-Fenster kann dann nur ansehen)
  }
  if (art === 'ohne') nummernPruefen(out.proben);
  if (art === 'einst') {
    platzNummernPruefen(out.plaetze);
    // ab 0.2.0: reservierte Blanko-Bereiche und vergebene Blanko-Codes (0.1.0 lässt beide Listen beim Schreiben stehen)
    if (base.blankoBereiche || eigene.bereiche) out.blankoBereiche = listeMergen(base.blankoBereiche || [], eigene.bereiche || []);
    if (base.blankoZuordnung || eigene.zuordnung) out.blankoZuordnung = listeMergen(base.blankoZuordnung || [], eigene.zuordnung || []);
  }
  if (eigene.felder) {   // einzelne Felder (Standardfrist, Projektangaben): die jüngere Änderung gilt
    const f = eigene.felder, d = base.felderGeaendert || {};
    out.felderGeaendert = Object.assign({}, d);
    for (const k of Object.keys(f.werte || {})) if (ms(f.am) > ms(d[k])) { out[k] = f.werte[k]; out.felderGeaendert[k] = f.am; }
  }
  return out;
}
function enthaeltAlles(art, disk, eigene) {
  if (!disk || disk.kaputt) return false;
  const G = DATEIEN[art];
  if (!enthaelt(disk[G.feld], eigene.eintraege)) return false;
  if (art === 'projekt' && !enthaelt(disk.ansLabor || [], eigene.ansLabor || [])) return false;
  if (art === 'einst' && !(enthaelt(disk.blankoBereiche || [], eigene.bereiche || []) && enthaelt(disk.blankoZuordnung || [], eigene.zuordnung || []))) return false;
  if (eigene.felder) { const d = disk.felderGeaendert || {}; for (const k of Object.keys(eigene.felder.werte || {})) if (ms(d[k]) < ms(eigene.felder.am)) return false; }
  return true;
}
/** Sicher schreiben (wie LexiKit 0.4.0): neu lesen, vereinigen, schreiben, nach 1,5 s zurücklesen, prüfen, sonst noch einmal.
    Eine unlesbare oder neuere Datei wird nie überschrieben. io = { lesen() → Text|null, schreiben(text), warten(ms) } → Stand der Platte */
async function sicherSchreiben(io, art, eigene, opt) {
  opt = opt || {}; const versuche = opt.versuche || 4;
  for (let v = 0; v < versuche; v++) {
    let disk = dateiLesen(art, await io.lesen());
    if (disk && disk.kaputt && !disk.neuer && opt.kaputtErsetzen) disk = null;   // nur der Index: er ist eine Kopie der Projektdateien
    if (disk && disk.kaputt) throw Object.assign(new Error(disk.neuer ? 'Die Datei stammt aus einer neueren LagerKit-Fassung – bitte LagerKit neu laden. LagerKit überschreibt sie nicht.' : 'Die Datei ist nicht lesbar (' + disk.kaputt + ') – LagerKit überschreibt sie nicht.'), { kaputt: true, neuer: !!disk.neuer });
    if (disk && enthaeltAlles(art, disk, eigene) && !opt.immer) return disk;
    const out = mergen(art, disk, eigene);
    out.gespeichertAm = new Date().toISOString();
    if (opt.vorSchreiben) await opt.vorSchreiben(disk);
    await io.schreiben(JSON.stringify(out, null, art === 'index' ? 0 : 1) + '\n');
    if (opt.zwischen) await opt.zwischen(v);   // nur Tests: hier schreibt „ein anderer PC“
    await io.warten(opt.warten == null ? 1500 : opt.warten);
    const nach = dateiLesen(art, await io.lesen());
    if (nach && !nach.kaputt && enthaeltAlles(art, nach, eigene)) return nach;
    opt.immer = false;
  }
  throw new Error('Die Änderungen ließen sich nach ' + versuche + ' Versuchen nicht sicher speichern – vermutlich schreibt gerade ein anderer PC. Bitte gleich noch einmal.');
}

/* ---------- Index der Übersicht (Zwischenspeicher, jederzeit neu aufbaubar) ---------- */
/** Ein Projekt → Eintrag im Index. info = { ordner, personen, uebergabe, asbest:Set, monate, stand:{t,size}, lk: laborproben } */
function indexEintrag(lager, info) {
  const o = leseProjektordner(info.ordner, info.personen) || { nr: (projektNr(info.ordner) || {}).nr || '', ort: '', kuerzel: '' };
  const ctx = { monate: info.monate, uebergabe: info.uebergabe };
  const proben = da((lager && lager.proben) || []).filter(p => !p.storniert && !ganzLeer(p)).map(p => kurzProbe(p, ctx, info));
  return { id: info.ordner, ordner: info.ordner, nr: o.nr, ort: o.ort, kuerzel: o.kuerzel, uebergabe: info.uebergabe || '', asbest: [...(info.asbest || [])], gelesen: info.gelesen || new Date().toISOString(),
    geaendert: info.gelesen || new Date().toISOString(), stand: info.stand || null, proben };
}
/** Seit wann liegt die Probe auf ihrem jetzigen Platz (Tag)? Letzte Umbuchung dorthin, sonst das Erfassen */
function seitTag(p) {
  const u = letzter((p.plaetze || []).filter(x => x && x.nach === p.platz));
  return berlinTag((u && u.am) || p.erfasstAlsU || p.erfasst || '');
}
function kurzProbe(p, ctx, info) {
  // 0.3.0: Proben mit Übergabe ans Labor – Stand aus info.quellen (Map ordner → Quelle); fehlt sie, gilt „Stand unbekannt“ (sicher: wie offen)
  const lz = uebergaben(p).length ? laborZustand(p, info && info.quellen, info && info.ordner, ctx, info && info.heute) : null;
  const f = frist(p, lz ? laborCtx(ctx, lz) : ctx), s = sperre(p), e = entsorgt(p), ng = nichtGefunden(p);
  const q = p.quelle || null, asb = !!(q && info && info.asbest && info.asbest.has(String(q.label || '').toUpperCase()));
  return { id: p.id, nr: p.nr, code: p.code || '', was: p.was || '', ort: p.ort || '', attribute: p.attribute || '', art: p.art || '', behaelter: p.behaelter || '',
    probenahme: p.probenahme || '', unbekannt: !!p.probenahmeUnbekannt, von: p.von || '', platz: p.platz || '', bis: f.bis, quelle: f.quelle, fristHand: f.hand ? { art: f.hand.art, wer: f.hand.wer } : null,
    sperre: s ? { wer: s.wer, warum: s.warum, am: s.am } : null, entsorgt: e ? { wer: e.wer, am: e.am, wohin: e.wohin || p.wohin || '' } : null, nichtGefunden: ng ? { wer: ng.wer, am: ng.am } : null,
    asbest: asb, verdacht: !!p.verdacht, rest: q ? q.titel || '' : '', nachtraeglich: !!p.nachtraeglich, festNr: !!p.nrFest, ausU: p.ausU || '',
    blanko: blankoCodes(p), seit: seitTag(p), wohin: p.wohin || '', ...(lz ? { labor: laborKurz(lz) } : {}) };
}
/** Status aus einem Index-Eintrag (Frist steht schon drin, „heute“ entscheidet). Ab 0.3.0: „labor“ = ganz beim Labor (nicht im Regal);
    offen / Rest wartet = im Lager, aber nie fällig */
function kurzStatus(k, heute) {
  const t = heute || heuteTag();
  if (k.entsorgt) return 'entsorgt';
  if (k.labor && k.labor.imRegal === false) return 'labor';
  if (k.labor && k.labor.haelt) return 'lager';
  if (k.bis && k.bis < t) return 'faellig';
  if (k.bis && k.bis <= plusTage(t, BALD_TAGE)) return 'bald';
  return 'lager';
}

/* ---------- Regalplätze ---------- */
const naechsterPlatzNr = plaetze => (plaetze || []).reduce((m, p) => Math.max(m, Number(p.nr) || 0), 0) + 1;
/** Doppelte Platznummern nach dem Zusammenführen: der später angelegte bekommt die nächste freie Nummer */
function platzNummernPruefen(plaetze) {
  const nach = new Map();
  for (const p of plaetze.slice().sort((a, b) => (ms(a.angelegt) - ms(b.angelegt)) || String(a.id).localeCompare(String(b.id)))) {
    if (nach.has(p.nr) && !(p.gedruckt || []).length) { p.nr = naechsterPlatzNr(plaetze); p.code = pCode(p.nr); }
    nach.set(p.nr, p);
  }
  return plaetze;
}
/** Sortierung wie im Regal: „Regal A · Fach 2“ vor „Regal A · Fach 10“, unbenutzte zuletzt */
const platzSort = (a, b) => (!!a.nichtMehr - !!b.nichtMehr) || String(a.name).localeCompare(String(b.name), 'de', { numeric: true });

/* ---------- Inventur (Plan F1, F2) ----------
   erwartet = Übersicht-Einträge, die laut LagerKit auf dem Platz liegen; gescannt = [{ code, k|null, frei }] in Scan-Reihenfolge.
   Nichts ändert sich von selbst: Das Ergebnis nennt nur, was zu tun wäre – jede Korrektur ist ein eigener Klick mit Namen. */
const istEntsorgt = k => !!(k && (k.status === 'entsorgt' || k.entsorgt));
/** 0.3.0: ganz beim Labor (in LabelKit übernommen oder weiter) – wird im Regal nicht mehr erwartet */
const istBeimLabor = k => !!(k && !istEntsorgt(k) && (k.status === 'labor' || (k.labor && k.labor.imRegal === false)));
function inventurAbgleich(platzId, erwartet, gescannt) {
  const aus = { da: [], fehlt: [], woanders: [], entsorgt: [], unbekannt: [] }, gesehen = new Set(), labor = [];
  for (const g of gescannt || []) {
    if (!g) continue;
    const k = g.k;
    if (!k) { if (!aus.unbekannt.some(u => u.code === g.code)) aus.unbekannt.push({ code: g.code, frei: !!g.frei }); continue; }
    if (gesehen.has(k.key)) continue;
    gesehen.add(k.key);
    if (istEntsorgt(k)) aus.entsorgt.push(k);
    else if (istBeimLabor(k)) labor.push(k);   // „beim Labor, liegt aber hier“ – nichts ändert sich von selbst
    else if (k.platz === platzId) aus.da.push(k);
    else aus.woanders.push(k);
  }
  for (const k of erwartet || []) if (k && k.platz === platzId && !istEntsorgt(k) && !istBeimLabor(k) && !gesehen.has(k.key)) aus.fehlt.push(k);
  if (labor.length) aus.beimLabor = labor;   // nur wenn es so etwas gibt (sonst genau wie 0.2.0)
  return aus;
}
/** Was von einer Probe in der Inventur-Datei steht (fest, druckbar – auch wenn sich die Probe später ändert) */
function inventurProbe(k) {
  return { key: k.key, ordner: k.projekt ? k.projekt.ordner : '', u: !!k.u, id: k.id, titel: k.titel || '', projektNr: k.projekt ? k.projekt.nr || '' : '',
    was: k.was || '', ort: k.u ? 'gefunden: ' + (k.gefunden || '') : (k.ort || ''), platz: k.platz || '', codes: [k.code].concat(k.blanko || []).filter(Boolean),
    entsorgt: k.entsorgt ? { wer: k.entsorgt.wer, am: k.entsorgt.am } : null, nichtGefunden: k.nichtGefunden ? { wer: k.nichtGefunden.wer, am: k.nichtGefunden.am } : null };
}
/** Prüfung eines Platzes für _LagerKit\Inventuren\ (eine Zeile je Platz und Durchgang) */
function inventurPruefung(platz, ergebnis, meta) {
  const m = meta || {}, l = x => (x || []).map(inventurProbe);
  return { id: m.id || neueId(), lauf: m.lauf || '', platz: platz.id, platzName: platz.name || '', platzCode: platz.code || '', wer: m.wer || '', start: m.start || '', fertig: m.fertig || '',
    geaendert: m.fertig || m.start || '', da: l(ergebnis.da), fehlt: l(ergebnis.fehlt), woanders: l(ergebnis.woanders), entsorgt: l(ergebnis.entsorgt),
    unbekannt: (ergebnis.unbekannt || []).map(u => ({ code: u.code, frei: !!u.frei })), korrekturen: [], ...((ergebnis.beimLabor || []).length ? { beimLabor: l(ergebnis.beimLabor) } : {}) };
}
/** Letzte Prüfung je Platz aus den Inventur-Dateien → { platzId: Tag } */
function letzteInventur(dateien) {
  const aus = {};
  for (const d of dateien || []) for (const p of (d && d.pruefungen) || []) {
    const t = berlinTag((p && p.fertig) || ''); if (t && (!aus[p.platz] || t > aus[p.platz])) aus[p.platz] = t;
  }
  return aus;
}
/** Plätze mit fälliger Inventur: benutzt (mind. eine Probe im Lager) und die letzte Prüfung liegt mehr als n Monate zurück – oder es gab
    noch keine und die erste Probe liegt seit n Monaten dort (proben: Übersicht-Einträge mit platz, seit, status). → [platzId] */
function inventurFaellig(plaetze, proben, letzte, heute, monate) {
  const n = monate > 0 ? monate : INVENTUR_MONATE, t = heute || heuteTag(), aus = [];
  for (const pl of plaetze || []) {
    if (!pl || pl.weg) continue;
    const hier = (proben || []).filter(k => k && k.platz === pl.id && !istEntsorgt(k));
    if (!hier.length) continue;
    let ab = letzte && letzte[pl.id];
    if (!gueltig(ab)) { ab = hier.map(k => k.seit).filter(gueltig).sort()[0]; if (!ab) continue; }
    if (plusMonate(ab, n) < t) aus.push(pl.id);
  }
  return aus;
}

/* ---------- Blanko-Etiketten (Plan F3, F4) ----------
   Nummern LKB0001 … werden nie gezählt, sondern als Bereich in _LagerKit\Einstellungen.json reserviert (blankoBereiche: { id, von, bis,
   wer, am }). Ein reservierter Bereich kommt nie wieder – auch nicht nach abgebrochenem Druck. Überschneiden sich zwei Reservierungen
   (zwei PCs gleichzeitig), weichen beide auf einen neuen Bereich aus: Gedruckt wird nur ein Bereich, der beim Prüfen allein stand.
   Vergeben (zugeordnet) wird jeder Code genau einmal: blankoZuordnung { id: Code, ordner, u, probe, wer, am }. */
const BLANKO_MAX = 120;
const blankoFrei = (bereiche, mindest) => Math.max(mindest || 1, (bereiche || []).reduce((m, b) => Math.max(m, Number(b && b.bis) || 0), 0) + 1);
const blankoUeberschneidung = (bereiche, eigen) => (bereiche || []).filter(b => b && b.id !== eigen.id && !b.verworfen && b.von <= eigen.bis && b.bis >= eigen.von);
/** Code → { reserviert: Bereich|null, zuordnung: Eintrag|null } nach Einstellungen */
function blankoStand(einst, code) {
  const c = codeLesen(code); if (!c || c.art !== 'B') return { reserviert: null, zuordnung: null };
  return { reserviert: ((einst && einst.blankoBereiche) || []).find(b => b && b.von <= c.nr && b.bis >= c.nr) || null,
    zuordnung: ((einst && einst.blankoZuordnung) || []).find(z => z && z.id === c.code) || null };
}
/** Bereich reservieren und prüfen (io wie sicherSchreiben, auf Einstellungen.json). opt = { n, wer, mindest, warten, jetzt } → { bereich, versuche } */
async function blankoReservieren(io, opt) {
  const n = Math.max(1, Math.min(BLANKO_MAX, Math.floor(Number(opt.n) || 0))), warten = opt.warten == null ? 1500 : opt.warten, uhr = opt.jetzt || (() => new Date().toISOString());
  let mindest = opt.mindest || 1, alt = null;
  for (let v = 0; v < (opt.versuche || 6); v++) {
    const d0 = dateiLesen('einst', await io.lesen());
    if (d0 && d0.kaputt) throw Object.assign(new Error('Die Einstellungen sind nicht lesbar oder neuer – LagerKit überschreibt sie nicht.'), { kaputt: true });
    const am = uhr(), von = blankoFrei(d0 && d0.blankoBereiche, mindest);
    const b = { id: neueId(), von, bis: von + n - 1, wer: opt.wer || '', am, geaendert: am };
    let d;
    try { d = await sicherSchreiben(io, 'einst', { eintraege: [], bereiche: alt ? [alt, b] : [b] }, { warten, zwischen: opt.zwischen }); }
    catch (e) { if (e.kaputt) throw e; d = null; }   // ließ sich nicht sicher schreiben: dieser Bereich gilt als verworfen, nächster Versuch
    let frei = !!d && !blankoUeberschneidung(d.blankoBereiche, b).length;
    if (frei) {   // zweite Prüfung etwas später: steht der Bereich noch allein da?
      await io.warten(warten);
      d = dateiLesen('einst', await io.lesen());
      frei = !!(d && !d.kaputt && (d.blankoBereiche || []).some(x => x.id === b.id && !x.verworfen) && !blankoUeberschneidung(d.blankoBereiche, b).length);
    }
    if (frei) return { bereich: b, versuche: v + 1 };
    mindest = Math.max(b.bis + 1, blankoFrei(d && !d.kaputt ? d.blankoBereiche : [], 1));
    const am2 = uhr(); alt = Object.assign({}, b, { verworfen: am2, geaendert: am2 });
    await io.warten(Math.round(Math.random() * warten));   // zufällig kurz warten, damit zwei PCs nicht wieder gleichzeitig greifen
  }
  throw new Error('Es ließ sich kein freier Nummernbereich sicher reservieren – vermutlich drucken gerade mehrere PCs. Bitte gleich noch einmal.');
}
/** Blanko-Code einer Probe zuordnen – genau einmal. z = { code, ordner, u, probe, wer, am } → { ok } | { schon: Eintrag } */
async function blankoZuordnen(io, z, opt) {
  opt = opt || {};
  const e = Object.assign({}, z, { id: z.code, geaendert: z.am }), warten = opt.warten == null ? 1500 : opt.warten;
  const fremd = d => ((d && !d.kaputt && d.blankoZuordnung) || []).find(x => x && x.id === z.code && x.probe !== z.probe) || null;
  try {
    await sicherSchreiben(io, 'einst', { eintraege: [], zuordnung: [e] }, { warten, zwischen: opt.zwischen, vorSchreiben: d => { const s = fremd(d); if (s) throw Object.assign(new Error('schon vergeben'), { schon: s }); } });
  } catch (x) { if (!x.schon) throw x; await io.warten(warten); return { schon: fremd(dateiLesen('einst', await io.lesen())) || x.schon }; }   // der Stand, der sich gesetzt hat
  await io.warten(warten);
  const d = dateiLesen('einst', await io.lesen()), s = fremd(d);
  if (s) { await io.warten(warten); return { schon: fremd(dateiLesen('einst', await io.lesen())) || s }; }
  if (!(d && !d.kaputt && (d.blankoZuordnung || []).some(x => x.id === z.code))) throw new Error('Die Zuordnung ließ sich nicht sicher speichern – bitte noch einmal scannen.');
  return { ok: true };
}

/* ---------- Entsorgungsliste: „wohin“ und fester Beleg (Plan F5, F6) ---------- */
const wohinVorschlag = k => (k && k.asbest ? 'Asbestabfall' : '');
const wohinText = (w, frei) => w === 'Sonstiges' ? (text(frei, 120).trim() ? 'Sonstiges: ' + text(frei, 120).trim() : 'Sonstiges') : (WOHIN.includes(w) ? w : '');
/** Kürzel für Dateinamen: nur Buchstaben und Ziffern („Dr. Ka“ → „DrKa“) */
const kuerzelDatei = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '') || 'ohne';
const BELEG_RE = /^(\d{4}-\d{2}-\d{2})_([\p{L}\p{N}]+)_(\d+)\.json$/u;
const inventurName = (tag, wer) => tag + '_' + kuerzelDatei(wer) + '.json';
/** Fester Beleg: nimmt die nächste freie laufende Nummer und überschreibt nie eine vorhandene Datei.
    io = { namen() → [Dateiname], lesen(name) → Text|null, schreiben(name, text), warten(ms) } → Dateiname */
async function belegSchreiben(io, beleg, opt) {
  opt = opt || {};
  const k = kuerzelDatei(beleg.wer), text2 = JSON.stringify(beleg, null, 1) + '\n';
  for (let v = 0; v < (opt.versuche || 6); v++) {
    let lfd = (await io.namen()).map(n => BELEG_RE.exec(n)).filter(m => m && m[1] === beleg.tag && m[2] === k).reduce((m, x) => Math.max(m, +x[3]), 0) + 1, name;
    for (;; lfd++) { name = beleg.tag + '_' + k + '_' + lfd + '.json'; if (await io.lesen(name) == null) break; }
    await io.schreiben(name, text2);
    await io.warten(opt.warten == null ? 1500 : opt.warten);
    let zurueck = null; try { zurueck = JSON.parse(await io.lesen(name)); } catch (e) { zurueck = null; }
    if (zurueck && zurueck.id === beleg.id) return name;
    // ein anderer PC hat im selben Augenblick dieselbe Nummer genommen: seine Datei bleibt, dieser Beleg bekommt die nächste
  }
  throw new Error('Der Beleg ließ sich nicht sicher ablegen.');
}

const api = { VERSION, FORMAT, ARTEN, BEHAELTER, STANDARD_MONATE, BALD_TAGE, gueltig, monatsende, fristAb, plusTage, de, ausDe, berlinTag, heuteTag,
  PROJ_RE, maNorm, leseProjektordner, mitarbeiterLesen, projektNr, vorSpektron, rCode, uCode, pCode, codeLesen, sucheLesen, qrMatrix, qrSvg,
  neueId, text, warumOk, letzter, sperre, entsorgt, nichtGefunden, handFrist, frist, zustand, fristText, uebergabeTag, bueroAufgabeLesen, altUebergabeLesen,
  asbestGefunden, asbestProben, laborproben, quelleKey, istFest, da, festeDa, naechsteNr, ganzLeer, renummerieren, loeschen, nummernFestlegen, nummernPruefen,
  eintragMergen, listeMergen, enthaelt, geaenderteFelder, aufPlatteLegen, dateiLesen, leer, mergen, enthaeltAlles, sicherSchreiben, indexEintrag, kurzProbe, kurzStatus,
  naechsterPlatzNr, platzNummernPruefen, platzSort, LISTEN,
  INVENTUR_MONATE, WOHIN, BLANKO_MAX, plusMonate, bCode, blankoCodes, seitTag, inventurAbgleich, inventurProbe, inventurPruefung, letzteInventur, inventurFaellig,
  blankoFrei, blankoUeberschneidung, blankoStand, blankoReservieren, blankoZuordnen, wohinVorschlag, wohinText, kuerzelDatei, BELEG_RE, inventurName, belegSchreiben,
  PROJEKT_FASSUNG, LABOR_OFFEN_TAGE, LABOR_WARTEN_MONATE, LABOR_LK_TAGE, ortstermine, probenahmeVorschlag, ortstermineText, LK_UEBERGABE, ausLagerVon, lkAuftraegeBekannt, ergebnisProben, hatUebergabe, uebergaben, uebergabeStand, laborZustand,
  laborCtx, ansLaborGrund, laborHinweise, laborText, laborKurz, briefEintrag, alterText, istBeimLabor, aufPlatteListe };
root.LagerKern = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
