// LagerKit 0.3.1 – Kern in Node (Befunde der Fehlersuche Dezember 2026, Lauf 1: claude/spektron-bugrun-2026-12-1-feld-befunde.md):
// F2  Probenahme-Vorschlag wie LabelKit (mehrere Ortstermine → der neueste bis heute; sonst Termin 1; sonst leer wie 0.3.0), Kopfzeile mit allen
//     Terminen – gelesen mit ortstermine.js der Projektzentrale.
// F5  „in LabelKit · Probe 1 – Laborauftrag gespeichert?“, wenn die Nummer durch Etiketten fest wurde und das Projekt nur einen Laborauftrag hat.
// F15 gelbe Zeile, wenn eine Übergabe länger als 14 Tage (ab dem Tag der Übergabe) „in LabelKit“ steht – ganz und Teil; nicht bei offen, beim
//     Labor, Ergebnis da; nie im Fall F5.  node tests/kern-031.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const K = require('./kern-laden.cjs');
let n = 0; const t = (name, fn) => { try { fn(); } catch (e) { e.message = name + ': ' + e.message; throw e; } n++; };
const kopie = x => JSON.parse(JSON.stringify(x));
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

/* ---------- F2: Ortstermine ---------- */
const T1 = { ortstermin: '2026-11-18', objekt: 'EFH' };
const T2 = { ortstermin: '2026-11-18', weitereOrtstermine: [{ id: 't2', datum: '2026-11-27', bezeichnung: 'Nachbeprobung' }], ortsterminZaehler: 2 };
t('F2: ein Termin – Termin 1, Kopfzeile wie 0.3.0', () => {
  assert.equal(K.probenahmeVorschlag(T1, '2026-11-28'), '2026-11-18');
  assert.equal(K.probenahmeVorschlag(T1, '2026-11-01'), '2026-11-18', 'auch vor dem Termin (wie 0.3.0)');
  assert.equal(K.ortstermineText(T1), 'Ortstermin 18.11.2026');
  assert.equal(K.probenahmeVorschlag({}, '2026-11-28'), '', 'ohne Termin leer (wie 0.3.0, nicht heute)');
  assert.equal(K.ortstermineText({}), '');
  assert.equal(K.probenahmeVorschlag({ ortstermin: '2026-02-30' }, '2026-11-28'), '', 'kein echtes Datum');
  assert.equal(K.probenahmeVorschlag(null, '2026-11-28'), '');
});
t('F2: zwei Termine – der neueste bis heute', () => {
  assert.equal(K.probenahmeVorschlag(T2, '2026-11-28'), '2026-11-27', 'nicht mehr Termin 1 (Befund F2)');
  assert.equal(K.probenahmeVorschlag(T2, '2026-11-27'), '2026-11-27', 'am Tag des Termins');
  assert.equal(K.probenahmeVorschlag(T2, '2026-11-26'), '2026-11-18', 'Termin 2 liegt noch in der Zukunft');
  assert.equal(K.ortstermineText(T2), 'Ortstermine 18.11.2026 · 27.11.2026');
});
t('F2: drei Termine, neuester bis heute, ein künftiger wird nicht genommen', () => {
  const T3 = kopie(T2); T3.weitereOrtstermine.push({ id: 't3', datum: '2026-12-10' }); T3.ortsterminZaehler = 3;
  assert.equal(K.probenahmeVorschlag(T3, '2026-12-03'), '2026-11-27', 'künftiger Termin 3 nicht');
  assert.equal(K.probenahmeVorschlag(T3, '2026-12-10'), '2026-12-10');
  assert.equal(K.probenahmeVorschlag(T3, '2027-01-15'), '2026-12-10');
  const zukunft = { ortstermin: '2026-12-12', weitereOrtstermine: [{ id: 't2', datum: '2026-12-20' }] };
  assert.equal(K.probenahmeVorschlag(zukunft, '2026-12-03'), '2026-12-12', 'alle in der Zukunft: Termin 1 (wie 0.3.0)');
  assert.equal(K.ortstermineText(T3), 'Ortstermine 18.11.2026 · 27.11.2026 · 10.12.2026');
});
t('F2: Reihenfolge, doppelte und ungültige Einträge', () => {
  const X = { ortstermin: '2026-11-18', weitereOrtstermine: [{ id: 't3', datum: '2026-12-01' }, { id: 't2', datum: '2026-11-27' }, { id: 'x', datum: '2026-11-30' },
    { id: 't4', datum: '31.11.2026' }, { id: 't5', datum: '2026-11-18' }, null] };
  assert.deepEqual(K.ortstermine(X), ['2026-11-18', '2026-11-27', '2026-12-01'], 'sortiert, ohne Kennung „x“, ohne Unsinn, ohne doppelte');
  assert.equal(K.probenahmeVorschlag(X, '2026-11-30'), '2026-11-27');
  assert.equal(K.ortstermineText(X), 'Ortstermine 18.11.2026 · 27.11.2026 · 01.12.2026');
  const nurGleich = { ortstermin: '2026-11-18', weitereOrtstermine: [{ id: 't2', datum: '2026-11-18' }] };
  assert.equal(K.ortstermineText(nurGleich), 'Ortstermin 18.11.2026', 'zweiter Termin am selben Tag: ein Datum');
  const ohneT1 = { ortstermin: '', weitereOrtstermine: [{ id: 't2', datum: '2026-11-27' }] };
  assert.equal(K.ortstermineText(ohneT1), 'Ortstermin 27.11.2026', 'Termin 1 leer: der eine weitere Termin wird trotzdem genannt (Review)');
  assert.equal(K.probenahmeVorschlag(ohneT1, '2026-11-28'), '', 'Vorschlag wie LabelKit: nur ein Termin → Termin 1 (leer)');
});
t('F2: gelesen mit ortstermine.js – fehlt die Datei, nur Termin 1 (wie 0.3.0)', () => {
  assert.equal(typeof globalThis.Ortstermine, 'object');
  const O = globalThis.Ortstermine; delete globalThis.Ortstermine;
  try {
    assert.equal(K.probenahmeVorschlag(T2, '2026-11-28'), '2026-11-18');
    assert.equal(K.ortstermineText(T2), 'Ortstermin 18.11.2026');
  } finally { globalThis.Ortstermine = O; }
  assert.equal(K.probenahmeVorschlag(T2, '2026-11-28'), '2026-11-27');
});
t('F2: App nimmt den Vorschlag nur beim Anlegen (vorhandene Proben werden nicht umgeschrieben)', () => {
  assert.match(html, /probenahme: v\.probenahme \|\| K\.probenahmeVorschlag\(P\.info\.pj, heute\(\)\)/);   // ab 0.4.0 in vorbelegung() (Vorbelegung … geht vor)
  assert.equal((html.match(/probenahmeVorschlag\(/g) || []).length, 2, 'nur für neue Proben (vorbelegung) und die Definition');
  assert.match(html, /K\.ortstermineText\(S\.p\.info\.pj\)/);
});

/* ---------- F5 / F15: Stand „in LabelKit“ ---------- */
const PA = '26.9999 Musterstraße Musterstadt Dr. Ka', PZ = '26.9998 Nebenweg Musterstadt Ric';
const lkp = (nr, o) => Object.assign({ id: nr, datum: '2026-11-18', z1: '26.9999', z2: 'EG Küche', z3: 'Putz', z4: 'Wand', zustand: '', matrix: 'Material (mineralisch)', cm2: '',
  notiz: 'Asbest VDI 3866-5 · NWG 0,1 %', _nr: nr, nrFest: { am: '2026-11-18T15:00:00.000Z', anlass: 'Etiketten' } }, o || {});
/** Projekt 26.9999 wie im Bugrun-Nachtrag: Auftrag 1 (P1–P5), Nachauftrag 2 (P6–P7), P8 aus dem Lager (R3), noch ohne Auftrag */
const lkMehrere = (p8) => ({ version: '5.7.2', gespeichertAm: '2026-12-03T11:00:00.000Z', nrSchutz: 1, projekt: { nr: '26.9999' }, proben: [], chloridProben: [], sonstigeProben: [], brandgeruchProben: [],
  asbestProben: [1, 2, 3, 4, 5].map(nr => lkp(nr, { auftrag: 'a1' })).concat([6, 7].map(nr => lkp(nr, { auftrag: 'a2' })),
    [lkp(8, Object.assign({ ausLager: { id: 'U-R3', probe: 'R3', projekt: '26.9999' }, nrFest: { am: '2026-12-03T12:00:00.000Z', anlass: 'Etiketten' } }, p8 || {}))]),
  weitereAuftraege: [{ id: 'a2', am: '2026-11-27', von: 'Ka', proben: [6, 7] }], auftragZaehler: 2, auftrag1: { am: '2026-11-19', quelle: 'Laborübergaben vom 19.11.2026', proben: [1, 2, 3, 4, 5] } });
/** Zielprojekt 26.9998 mit nur einem Laborauftrag (nichts festgehalten): P1 aus dem Lager (R4) */
const lkEiner = (p1) => ({ version: '5.7.2', gespeichertAm: '2026-12-03T11:00:00.000Z', nrSchutz: 1, projekt: { nr: '26.9998' }, proben: [], chloridProben: [], asbestProben: [], brandgeruchProben: [],
  sonstigeProben: [Object.assign({ id: 1, datum: '2026-11-27', z1: '26.9998', z2: 'OG Kinderzimmer – Teppich, Boden', z3: '', z4: '', matrix: 'Feststoff', notiz: 'PAK (EPA)', _nr: 1,
    ausLager: { id: 'U-R4', probe: 'R4', projekt: '26.9999' } }, p1 || {})] });
const quelle = (lk, o) => Object.assign({ lk: K.laborproben(lk), lkFehler: '', mehrere: K.lkAuftraegeBekannt(lk), ergebnis: new Set(), uebergabe: '' }, o || {});
const probe = (id, nr, ansLabor) => ({ id, nr, code: K.rCode('26.9999', nr), was: 'Putz', ort: 'EG Küche', attribute: 'Wand', art: 'Materialprobe', probenahme: '2026-11-18', erfasst: '2026-11-18T10:00:00Z',
  geaendert: '2026-11-18T10:00:00Z', nrFest: { am: '2026-11-18T10:00:00Z', anlass: 'Etikett' }, platz: 'pa2', fristen: [], sperren: [], plaetze: [], ereignisse: [], gedruckt: [], codes: [], ansLabor, umbenannt: [], korrekturen: [] });
const R3 = (art) => probe('r3', 3, [{ id: 'U-R3', art: art || 'ganz', am: '2026-12-03T10:00:00.000Z', wer: 'Ka' }]);
const R4 = (art) => probe('r4', 4, [{ id: 'U-R4', art: art || 'teil', am: '2026-12-03T10:30:00.000Z', wer: 'Ka', nach: { ordner: PZ, nr: '26.9998' } }]);
const CTX = { monate: 3, uebergabe: '' };
const zust = (p, quellen, heute) => K.laborZustand(p, quellen, PA, CTX, heute);
const lkZeilen = (lz, heute) => K.laborHinweise(lz, heute).filter(x => x.art === 'lk');
const TEXT_P8 = 'seit 03.12.2026 in LabelKit übernommen (P8), aber noch kein Laborauftrag – Nachauftrag in LabelKit anlegen oder dort stornieren';

t('F15: eine Konstante an einer Stelle, neben LABOR_OFFEN_TAGE', () => {
  assert.equal(K.LABOR_LK_TAGE, 14);
  assert.equal((html.match(/LABOR_LK_TAGE = /g) || []).length, 1);
  assert.ok(Math.abs(html.indexOf('const LABOR_LK_TAGE') - html.indexOf('const LABOR_OFFEN_TAGE')) < 400, 'neben LABOR_OFFEN_TAGE');
});
t('F15: ganz – Tag 14 keine Zeile, Tag 15 die Zeile', () => {
  const q = new Map([[PA, quelle(lkMehrere())]]);
  for (const [heute, soll] of [['2026-12-03', 0], ['2026-12-10', 0], ['2026-12-17', 0], ['2026-12-18', 1], ['2027-03-10', 1]]) {
    const lz = zust(R3('ganz'), q, heute);
    assert.equal(lz.eintraege[0].stand, 'lk', heute);
    assert.equal(lkZeilen(lz, heute).length, soll, heute + ' (Übergabe 03.12.)');
  }
  const lz = zust(R3('ganz'), q, '2027-03-10'), z = lkZeilen(lz, '2027-03-10')[0];
  assert.deepEqual([z.gelb, z.id, z.text], [true, 'U-R3', TEXT_P8]);
  assert.equal(K.laborText(lz.eintraege[0]), 'in LabelKit · Probe 8', 'Text ohne Frage (mehrere Aufträge: sicher noch nicht beim Labor)');
  // Verhalten unverändert: ganz in LabelKit = nicht mehr im Regal, keine Sperre, kein neues Feld an der Probe
  assert.deepEqual([lz.imRegal, lz.haelt, lz.wartet], [false, false, false]);
  const p = R3('ganz'), vorher = JSON.stringify(p); zust(p, q, '2027-03-10'); assert.equal(JSON.stringify(p), vorher, 'nichts an der Probe geschrieben');
  assert.equal(JSON.stringify(K.laborKurz(lz)).includes('vielleicht'), false, 'Index ohne F5-Merkmal, wenn es nicht zutrifft');
  // Übersicht, Platz, Einsammeln und Inventur rechnen aus dem Index-Eintrag: dort dieselbe Zeile
  assert.deepEqual(K.laborHinweise(JSON.parse(JSON.stringify(K.laborKurz(lz))), '2027-03-10').filter(x => x.art === 'lk').map(x => x.text), [TEXT_P8]);
});
t('F15: Teil (anderes Projekt) – Tag 14 keine Zeile, Tag 15 die Zeile; Rest wartet weiter', () => {
  const lk = lkEiner({ nrFest: undefined });   // im Ziel weder gedruckt noch übergeben
  const q = new Map([[PZ, quelle(lk)]]);
  let lz = zust(R4('teil'), q, '2026-12-17');
  assert.equal(lz.eintraege[0].stand, 'lk'); assert.equal(lkZeilen(lz, '2026-12-17').length, 0);
  lz = zust(R4('teil'), q, '2026-12-18');
  assert.deepEqual(lkZeilen(lz, '2026-12-18').map(x => x.text), ['seit 03.12.2026 in LabelKit im Projekt 26.9998 übernommen (P1), aber noch kein Laborauftrag – Nachauftrag in LabelKit anlegen oder dort stornieren']);
  assert.deepEqual([lz.imRegal, lz.wartet], [true, true], 'Rest bleibt und wartet (L2) wie bisher');
  // Teil im selben Projekt
  const lz2 = zust(R3('teil'), new Map([[PA, quelle(lkMehrere())]]), '2026-12-18');
  assert.equal(lkZeilen(lz2, '2026-12-18').length, 1);
});
t('F15: gezählt ab dem Tag der Übergabe (Berliner Kalendertag)', () => {
  const spaet = probe('r3', 3, [{ id: 'U-R3', art: 'ganz', am: '2026-12-03T23:30:00.000Z', wer: 'Ka' }]);   // 04.12. 00:30 in Berlin
  const q = new Map([[PA, quelle(lkMehrere())]]);
  assert.equal(lkZeilen(zust(spaet, q, '2026-12-18'), '2026-12-18').length, 0);
  assert.equal(lkZeilen(zust(spaet, q, '2026-12-19'), '2026-12-19')[0].text, TEXT_P8.replace('03.12.', '04.12.'));
});
t('F15: nicht bei offen, beim Labor, Ergebnis da (und nicht bei storniert)', () => {
  const heute = '2027-03-10';
  const offen = zust(R3('ganz'), new Map([[PA, quelle(lkMehrere({ ausLager: undefined }))]]), heute);
  assert.equal(offen.eintraege[0].stand, 'offen'); assert.equal(lkZeilen(offen, heute).length, 0);
  assert.equal(K.laborHinweise(offen, heute).filter(x => x.art === 'offen').length, 1, 'dort die Zeile „nicht übernommen“ (wie 0.3.0)');
  const lkA3 = lkMehrere({ auftrag: 'a3' }); lkA3.weitereAuftraege.push({ id: 'a3', am: '2026-12-04', von: 'Ka', proben: [8] }); lkA3.auftragZaehler = 3;
  const labor2 = zust(R3('ganz'), new Map([[PA, quelle(lkA3)]]), heute);
  assert.equal(labor2.eintraege[0].stand, 'labor'); assert.equal(K.laborHinweise(labor2, heute).length, 0);
  const erg = zust(R3('ganz'), new Map([[PA, quelle(lkMehrere(), { ergebnis: new Set(['P8']) })]]), heute);
  assert.equal(erg.eintraege[0].stand, 'ergebnis'); assert.equal(K.laborHinweise(erg, heute).length, 0);
  const sto = zust(R3('teil'), new Map([[PA, quelle(lkMehrere({ storniert: { am: '2026-12-05T09:00:00Z', kuerzel: 'Ka', grund: '' } }))]]), heute);
  assert.equal(sto.eintraege[0].stand, 'storniert'); assert.equal(lkZeilen(sto, heute).length, 0);
  // ohne Auftrag-Merkmal, nur Auftrag 1 und bei der Übergabe fest → beim Labor (wie 0.3.0), keine Zeile
  const ueb = zust(R4('teil'), new Map([[PZ, quelle(lkEiner({ nrFest: { am: '2026-12-04T09:00:00Z', anlass: 'Laborübergabe' } }))]]), heute);
  assert.equal(ueb.eintraege[0].stand, 'labor'); assert.equal(lkZeilen(ueb, heute).length, 0);
});

t('F5: Nummer durch Etiketten fest, nur ein Laborauftrag → „Laborauftrag gespeichert?“, nie die Zeile aus F15', () => {
  for (const anlass of ['Etiketten', 'Etiketten-PDF']) {
    const q = new Map([[PZ, quelle(lkEiner({ nrFest: { am: '2026-12-03T12:00:00Z', anlass } }))]]);
    for (const heute of ['2026-12-05', '2026-12-18', '2027-06-01']) {
      const lz = zust(R4('ganz'), q, heute), e = lz.eintraege[0];
      assert.equal(e.stand, 'lk', anlass + ' ' + heute);
      assert.equal(K.laborText(e), 'in LabelKit · Projekt 26.9998 · Probe 1 – Laborauftrag gespeichert?');
      assert.equal(lkZeilen(lz, heute).length, 0, 'keine F15-Zeile im Fall F5 (' + anlass + ', ' + heute + ')');
      assert.deepEqual([lz.imRegal, lz.haelt], [false, false], 'Verhalten wie „in LabelKit“ (nicht im Regal, nicht fällig)');
      // auch aus dem Index (Übersicht, Platz, Einsammeln, Inventur): Frage im Text, keine F15-Zeile (Review 0.3.1)
      const kurz = JSON.parse(JSON.stringify(K.laborKurz(lz)));
      assert.equal(lkZeilen(kurz, heute).length, 0, 'Index: keine F15-Zeile (' + anlass + ', ' + heute + ')');
      assert.equal(K.laborText(kurz.eintraege[0]), 'in LabelKit · Projekt 26.9998 · Probe 1 – Laborauftrag gespeichert?', 'Index: Text mit Frage');
    }
  }
  // im selben Projekt, nur Auftrag 1 (nichts festgehalten), P6 aus dem Lager mit Etiketten
  const ein = lkMehrere({ _nr: 6, id: 6 }); ein.asbestProben = ein.asbestProben.filter(p => p._nr <= 5 || p.ausLager); ein.asbestProben.forEach(p => delete p.auftrag);
  for (const k of ['weitereAuftraege', 'auftragZaehler', 'auftrag1']) delete ein[k];
  const lz = zust(R3('ganz'), new Map([[PA, quelle(ein)]]), '2027-03-10');
  assert.equal(K.laborText(lz.eintraege[0]), 'in LabelKit · Probe 6 – Laborauftrag gespeichert?', 'Text wie im Prompt');
  assert.equal(K.laborText(Object.assign({}, lz.eintraege[0], { art: 'teil' })), 'Teil in LabelKit · Probe 6 – Laborauftrag gespeichert?');
  assert.equal(K.laborHinweise(lz, '2027-03-10').length, 0);
});
t('F5 gegen F15: festgehaltene Aufträge oder gar nicht fest → keine Frage, nach 14 Tagen die Zeile', () => {
  // mehrere Aufträge festgehalten: ohne Kennung sicher nicht beim Labor – auch wenn Etiketten gedruckt sind
  const lzM = zust(R3('ganz'), new Map([[PA, quelle(lkMehrere())]]), '2026-12-18');
  assert.equal(lzM.eintraege[0].vielleichtLabor, undefined); assert.equal(lkZeilen(lzM, '2026-12-18').length, 1);
  // nur ein Auftrag, Nummer noch nicht fest: weder gedruckt noch übergeben – also sicher nicht beim Labor
  const lzN = zust(R4('ganz'), new Map([[PZ, quelle(lkEiner())]]), '2026-12-18');
  assert.equal(K.laborText(lzN.eintraege[0]), 'in LabelKit · Projekt 26.9998 · Probe 1'); assert.equal(lkZeilen(lzN, '2026-12-18').length, 1);
  // Storno aufgehoben (fest, nicht bei einer Übergabe) zählt wie Etiketten: vielleicht schon beim Labor
  const lzS = zust(R4('ganz'), new Map([[PZ, quelle(lkEiner({ nrFest: { am: '2026-12-03T12:00:00Z', anlass: 'Storno aufgehoben' } }))]]), '2026-12-18');
  assert.equal(lkZeilen(lzS, '2026-12-18').length, 0);
});
t('F5/F15: laborproben kennt „fest, aber nicht bei einer Übergabe“', () => {
  const l = K.laborproben(lkMehrere()), p8 = l.find(x => x.label === 'P8'), p1 = l.find(x => x.label === 'P1');
  assert.deepEqual([p8.fest, p8.festSonst], [false, true]);
  const u = K.laborproben(lkEiner({ nrFest: { am: 'x', anlass: 'Laborübergabe' } }))[0];
  assert.deepEqual([u.fest, u.festSonst], [true, false]);
  const ohne = K.laborproben(lkEiner())[0];
  assert.deepEqual([ohne.fest, ohne.festSonst], [false, false]);
  assert.equal(p1.auftrag, 'a1');
});

console.log(`Kern 0.3.1: ${n} Prüfungen grün (F2 Ortstermine, F5 Text, F15 gelbe Zeile nach 14 Tagen)`);
