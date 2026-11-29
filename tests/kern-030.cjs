// LagerKit 0.3.0 – Ans Labor geben, Kern in Node (Plan claude/lagerkit-0.3.0-plan.md, L1–L8):
// Stände aus LabelKit-/ResultKit-Vorlagen (offen, in LabelKit, beim Labor mit/ohne gültige Kennung, Ergebnis da, storniert, unbekannt,
// zweimal übernommen), „ganz“ wirkt erst nach der Übernahme, offen sperrt Entsorgen und Einsammeln, Rest wartet (L2) und endet mit der
// Mitteilung, Frist bei anderem Projekt (L1), Zurücknehmen nur vor der Übernahme (L8), Fassung 2 nur mit Übergabe (sonst byte-gleich wie
// 0.2.0), Briefkasten im Zielprojekt (neu und mit vorhandenen Proben, zwei PCs), 0.2.0-PC dazwischen (echter Kern aus tests/alt/).
// node tests/kern-030.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const K = require('./kern-laden.cjs');
const ALT = (() => { const ctx = { console, Intl, Date }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, 'alt', 'kern-0.2.0.js'), 'utf8'), ctx, { filename: 'kern-0.2.0.js' }); return ctx.LagerKern; })();
let n = 0; const t = (name, fn) => { try { fn(); } catch (e) { e.message = name + ': ' + e.message; throw e; } n++; };
const at = async (name, fn) => { try { await fn(); } catch (e) { e.message = name + ': ' + e.message; throw e; } n++; };
const tick = ms => new Promise(r => setTimeout(r, ms));
const platte = start => { const P = { text: start == null ? null : start }; P.io = (max = 4) => ({ lesen: async () => { await tick(Math.floor(Math.random() * (max + 1))); return P.text; }, schreiben: async x => { await tick(Math.floor(Math.random() * (max + 1))); P.text = x; }, warten: ms => tick(ms) }); P.json = () => JSON.parse(P.text); return P; };
const kopie = x => JSON.parse(JSON.stringify(x));

// Vorlage: echte LabelKit-5.5.0-Datei (Projekt „26.0999 Teststadt Ka“, Auftrag 1 P1–P13, Auftrag 2 = P14 aus dem Lager), erfundene Daten
const LK = JSON.parse(fs.readFileSync(path.join(__dirname, 'vorlagen', 'labelkit-5.5.0-26.0999.json'), 'utf8'));
const lkMit = (fn) => { const d = kopie(LK); fn && fn(d); return d; };
const ERG = (labels, wert) => JSON.stringify({ format: 'spektron-ergebnisse', version: 1, berichte: [{ proben: labels.map(l => ({ label: l, werte: [{ p: 'Asbest', r: wert || 'nicht nachgewiesen' }] })) }] });
const quelle = (lk, o) => Object.assign({ lk: K.laborproben(lk), lkFehler: '', mehrere: K.lkAuftraegeBekannt(lk), ergebnis: new Set(), uebergabe: '' }, o || {});
const ORD = '26.0999 Teststadt Ka', ZIEL = '26.1001 Teststadt Ka Inventar';
const probe = o => Object.assign({ id: 'r2', nr: 2, code: K.rCode('26.0999', 2), was: 'Putz', ort: 'EG Flur', attribute: 'Wand', art: 'Materialprobe', probenahme: '2026-08-12', erfasst: '2026-08-12T10:00:00Z',
  geaendert: '2026-08-12T10:00:00Z', nrFest: { am: '2026-08-12T10:00:00Z', anlass: 'Etikett' }, platz: 'pa1', fristen: [], sperren: [], plaetze: [], ereignisse: [], gedruckt: [], codes: [], ansLabor: [], umbenannt: [], korrekturen: [] }, o || {});
const U = (o) => Object.assign({ id: 'UEBERGABE-ID', art: 'ganz', am: '2026-11-29T11:00:00.000Z', wer: 'Tst' }, o || {});
const CTX = { monate: 3, uebergabe: '' };

(async () => {
/* ---------- LabelKit lesen ---------- */
t('laborproben: „aus dem Lager“, gültige Kennung, fest bei Übergabe', () => {
  const l = K.laborproben(LK), p14 = l.find(x => x.label === 'P14'), p1 = l.find(x => x.label === 'P1');
  assert.deepEqual(p14.ausLager, { id: 'UEBERGABE-ID', probe: 'R2', projekt: '26.0999' });
  assert.equal(p14.auftrag, 'a2'); assert.equal(p1.auftrag, 'a1'); assert.equal(p14.fest, true);
  assert.equal(p1.ausLager, null);
  assert.equal(K.lkAuftraegeBekannt(LK), true);
  // ohne Liste der Aufträge (nur Auftrag 1): keine Kennung – „fest“ zeigt die Übergabe
  const ein = lkMit(d => { delete d.weitereAuftraege; delete d.auftragZaehler; delete d.auftrag1; for (const k of ['proben', 'chloridProben', 'asbestProben']) d[k].forEach(p => delete p.auftrag); });
  assert.equal(K.laborproben(ein).find(x => x.label === 'P14').auftrag, ''); assert.equal(K.lkAuftraegeBekannt(ein), false);
  // falsche Form von ausLager → nicht „aus dem Lager“
  assert.equal(K.laborproben(lkMit(d => { d.asbestProben[0].ausLager = { probe: 'R2' }; })).find(x => x.label === 'P14').ausLager, null);
});
t('ergebnisProben: nur Proben mit Werten', () => {
  const e = K.ergebnisProben(JSON.stringify({ format: 'spektron-ergebnisse', version: 1, berichte: [{ proben: [{ label: 'P14', werte: [{ p: 'Asbest', r: 'nicht nachgewiesen' }] }, { label: 'P15', werte: [{ p: 'Asbest', r: '–' }] }, { label: 'P16', werte: [] }] }] }));
  assert.deepEqual([...e], ['P14']);
  assert.deepEqual([...K.ergebnisProben('{kaputt')], []);
});

/* ---------- Stände ---------- */
t('Stände: offen · in LabelKit · beim Labor (Kennung / nur Auftrag 1) · Ergebnis da · storniert · unbekannt · zweimal', () => {
  const u = U();
  const ohne = lkMit(d => { delete d.asbestProben[0].ausLager; });
  assert.equal(K.uebergabeStand(u, quelle(ohne)).stand, 'offen', 'keine Probe mit dieser Kennung');
  assert.equal(K.uebergabeStand(u, { lk: [], lkFehler: '' }).stand, 'offen', 'keine LabelKit-Datei → offen');
  const lk = lkMit(d => { const p = d.asbestProben[0]; delete p.nrFest; delete p.auftrag; d.weitereAuftraege = []; d.auftragZaehler = 1; });
  assert.deepEqual([K.uebergabeStand(u, quelle(lk)).stand, K.uebergabeStand(u, quelle(lk)).probe], ['lk', 'P14'], 'übernommen, noch ohne Auftrag');
  // fest beim Kopieren, aber es gibt schon festgehaltene Aufträge und keine gültige Kennung → noch „in LabelKit“ (neu für den nächsten Auftrag)
  const festNeu = lkMit(d => { delete d.asbestProben[0].auftrag; });
  assert.equal(K.uebergabeStand(u, quelle(festNeu)).stand, 'lk');
  const s = K.uebergabeStand(u, quelle(LK)); assert.deepEqual([s.stand, s.probe, s.auftrag], ['labor', 'P14', 'a2'], 'gültige Kennung');
  assert.equal(K.laborText(Object.assign({ art: 'ganz', nachNr: '' }, s)), 'beim Labor · Probe 14 · Auftrag 2');
  const ein = lkMit(d => { delete d.weitereAuftraege; delete d.auftragZaehler; delete d.auftrag1; for (const k of ['proben', 'chloridProben', 'asbestProben']) d[k].forEach(p => delete p.auftrag); });
  assert.equal(K.uebergabeStand(u, quelle(ein)).stand, 'labor', 'nur Auftrag 1: Nummer bei der Übergabe fest');
  assert.equal(K.uebergabeStand(u, quelle(LK, { ergebnis: K.ergebnisProben(ERG(['P14'])) })).stand, 'ergebnis');
  const sto = lkMit(d => { d.asbestProben[0].storniert = { am: '2026-11-30T09:00:00Z', kuerzel: 'Ka', grund: '' }; });
  assert.deepEqual([K.uebergabeStand(u, quelle(sto)).stand, K.uebergabeStand(u, quelle(sto)).proben], ['storniert', ['P14']]);
  assert.deepEqual([K.uebergabeStand(u, { lkFehler: 'keine lesbare JSON-Datei' }).stand, K.uebergabeStand(u, null).stand], ['unbekannt', 'unbekannt']);
  const zwei = lkMit(d => { d.asbestProben.push(Object.assign(kopie(d.asbestProben[0]), { id: 2, _nr: 15 })); });
  assert.deepEqual(K.uebergabeStand(u, quelle(zwei)).proben, ['P14', 'P15'], 'zweimal übernommen');
  const zweiEineStorniert = lkMit(d => { d.asbestProben.push(Object.assign(kopie(d.asbestProben[0]), { id: 2, _nr: 15, storniert: { am: 'x' } })); });
  assert.equal(K.uebergabeStand(u, quelle(zweiEineStorniert)).stand, 'labor', 'die stornierte Doppelte zählt nicht');
  assert.equal(K.uebergabeStand(U({ aufgehoben: { am: 'x', wer: 'Tst', warum: 'doch nicht' } }), quelle(lkMit(d => { delete d.asbestProben[0].ausLager; }))).stand, 'aufgehoben');
  assert.equal(K.uebergabeStand(U({ aufgehoben: { am: 'x', wer: 'Tst', warum: 'doch nicht' } }), quelle(LK)).stand, 'widerspruch', 'zurückgenommen, aber in LabelKit übernommen');
});

/* ---------- ganz ---------- */
t('„ganz“ wirkt erst nach der Übernahme; offen sperrt Entsorgen und Einsammeln', () => {
  const p = probe({ probenahme: '2026-05-12', ansLabor: [U()] });
  const offen = new Map([[ORD, quelle(lkMit(d => { delete d.asbestProben[0].ausLager; }))]]);
  let lz = K.laborZustand(p, offen, ORD, CTX, '2026-12-20');
  assert.deepEqual([lz.imRegal, lz.haelt], [true, true]);
  const z = K.zustand(p, CTX, '2026-12-20', lz);
  assert.equal(K.zustand(p, CTX, '2026-12-20').status, 'faellig', 'ohne Übergabe wäre sie fällig');
  assert.equal(z.status, 'lager', 'offen: bleibt auf dem Platz, nicht fällig');
  const k = K.kurzProbe(p, CTX, { ordner: ORD, quellen: offen, heute: '2026-12-20' });
  assert.equal(K.kurzStatus(k, '2026-12-20'), 'lager', 'Übersicht/Einsammeln: nicht fällig');
  assert.equal(K.ansLaborGrund(p, z), 'Eine Übergabe ans Labor ist noch offen (nicht in LabelKit übernommen).');
  // nach 7 Tagen gelb
  assert.equal(K.laborHinweise(lz, '2026-12-06').some(h => h.art === 'offen'), false, '7 Tage: noch ruhig');
  assert.ok(K.laborHinweise(lz, '2026-12-07').some(h => h.art === 'offen' && /seit 29\.11\.2026 nicht in LabelKit übernommen/.test(h.text)));
  // übernommen → verlässt das Regal
  const da = new Map([[ORD, quelle(LK)]]);
  lz = K.laborZustand(p, da, ORD, CTX, '2026-12-20');
  assert.equal(lz.imRegal, false);
  assert.equal(K.zustand(p, CTX, '2026-12-20', lz).status, 'labor');
  const k2 = K.kurzProbe(p, CTX, { ordner: ORD, quellen: da, heute: '2026-12-20' });
  assert.deepEqual([K.kurzStatus(k2), k2.labor.stand, k2.labor.probe, k2.labor.auftrag, k2.labor.imRegal], ['labor', 'labor', 'P14', 'a2', false]);
  assert.match(K.ansLaborGrund(p, K.zustand(p, CTX, '2026-12-20', lz)), /ganz ans Labor gegeben/, 'nach „ganz“ keine weitere');
  // Inventur: nicht mehr erwartet; liegt sie doch da → eigene Gruppe
  const kk = Object.assign({}, k2, { key: ORD + '|r2', status: 'labor', platz: 'pa1' });
  const e = K.inventurAbgleich('pa1', [kk], []); assert.deepEqual([e.fehlt.length, e.beimLabor], [0, undefined]);
  const e2 = K.inventurAbgleich('pa1', [kk], [{ code: 'X', k: kk }]); assert.deepEqual([e2.da.length, e2.beimLabor.length], [0, 1]);
  assert.equal(K.inventurPruefung({ id: 'pa1', name: 'A' }, e2, {}).beimLabor[0].id, 'r2');
  assert.equal('beimLabor' in K.inventurPruefung({ id: 'pa1', name: 'A' }, e, {}), false, 'ohne solche Fälle genau wie 0.2.0');
  // Stand unbekannt: wie offen (sicher), gelb mit Grund
  lz = K.laborZustand(p, new Map([[ORD, { lkFehler: 'keine lesbare JSON-Datei' }]]), ORD, CTX, '2026-12-20');
  assert.deepEqual([lz.haelt, lz.imRegal], [true, true]);
  assert.match(K.laborHinweise(lz, '2026-12-20')[0].text, /Stand der Übergabe unbekannt: LabelKit-Datei nicht lesbar \(keine lesbare JSON-Datei\)/);
  // ohne Quellen (z. B. Index, der nichts lesen konnte): ebenfalls sicher
  assert.equal(K.kurzStatus(K.kurzProbe(p, CTX, { ordner: ORD }), '2026-12-20'), 'lager');
  // in LabelKit storniert (ganz): Frage, bis dahin wie offen
  lz = K.laborZustand(p, new Map([[ORD, quelle(lkMit(d => { d.asbestProben[0].storniert = { am: 'x' }; }))]]), ORD, CTX, '2026-12-20');
  assert.deepEqual([lz.haelt, lz.imRegal], [true, true]);
  assert.match(K.laborHinweise(lz, '2026-12-20')[0].text, /liegt die Probe wieder im Regal\?/);
  assert.match(K.ansLaborGrund(p, { labor: lz }), /erst beantworten/);
  // zweimal übernommen: gelb
  lz = K.laborZustand(p, new Map([[ORD, quelle(lkMit(d => { d.asbestProben.push(Object.assign(kopie(d.asbestProben[0]), { id: 2, _nr: 15 })); }))]]), ORD, CTX, '2026-12-20');
  assert.match(K.laborHinweise(lz, '2026-12-20')[0].text, /zweimal übernommen: P14, P15 – in LabelKit eine stornieren/);
  assert.equal(lz.imRegal, false);
});

/* ---------- Teil: Rest wartet (L2) ---------- */
t('Teil: Rest wartet, bis nach dem Tag der Übergabe eine Mitteilung beim Büro ist; 6 Monate → gelb', () => {
  const p = probe({ probenahme: '2026-07-01', ansLabor: [U({ art: 'teil' })] });
  const q = o => new Map([[ORD, quelle(LK, o)]]);
  let lz = K.laborZustand(p, q(), ORD, { monate: 3, uebergabe: '2026-09-10' }, '2026-12-20');
  assert.deepEqual([lz.imRegal, lz.wartet, lz.haelt], [true, true, true], 'Mitteilung vom 10.09. war vor der Übergabe');
  assert.equal(K.zustand(p, { monate: 3, uebergabe: '2026-09-10' }, '2027-01-05', lz).status, 'lager', 'Frist 31.12. vorbei – wartet trotzdem');
  assert.equal(K.zustand(p, { monate: 3, uebergabe: '2026-09-10' }, '2027-01-05').status, 'faellig', '(ohne Übergabe fällig)');
  // Mitteilung am selben Tag wie die Übergabe ans Labor: wartet weiter (erst „nach dem Tag“)
  assert.equal(K.laborZustand(p, q(), ORD, { monate: 3, uebergabe: '2026-11-29' }, '2026-12-20').wartet, true);
  // Mitteilung danach: Rest wartet nicht mehr, Frist ab dieser Übergabe
  lz = K.laborZustand(p, q(), ORD, { monate: 3, uebergabe: '2026-12-15' }, '2026-12-20');
  assert.deepEqual([lz.wartet, lz.haelt], [false, false]);
  const z = K.zustand(p, { monate: 3, uebergabe: '2026-12-15' }, '2027-03-01', lz);
  assert.deepEqual([z.bis, z.status], ['2027-03-31', 'bald']);
  assert.equal(K.zustand(p, { monate: 3, uebergabe: '2026-12-15' }, '2027-04-01', lz).status, 'faellig', 'danach normal fällig');
  // Ergebnis da, aber noch kein Bericht: wartet weiter
  assert.equal(K.laborZustand(p, q({ ergebnis: new Set(['P14']) }), ORD, { monate: 3, uebergabe: '2026-09-10' }, '2026-12-20').wartet, true);
  // Teil offen: Rest wartet nicht, ist aber gehalten (noch nicht genommen)
  lz = K.laborZustand(p, new Map([[ORD, quelle(lkMit(d => { delete d.asbestProben[0].ausLager; }))]]), ORD, { monate: 3, uebergabe: '2026-09-10' }, '2026-12-20');
  assert.deepEqual([lz.wartet, lz.haelt], [false, true]);
  // Teil storniert: wartet nicht, nur Hinweis
  lz = K.laborZustand(p, new Map([[ORD, quelle(lkMit(d => { d.asbestProben[0].storniert = { am: 'x' }; }))]]), ORD, { monate: 3, uebergabe: '2026-09-10' }, '2027-01-05');
  assert.deepEqual([lz.wartet, lz.haelt], [false, false]);
  assert.equal(K.zustand(p, { monate: 3, uebergabe: '2026-09-10' }, '2027-01-05', lz).status, 'faellig');
  assert.equal(K.laborHinweise(lz, '2027-01-05')[0].gelb, false);
  // aufgehoben: wartet nicht
  const pa = probe({ probenahme: '2026-07-01', ansLabor: [U({ art: 'teil', aufgehoben: { am: '2026-11-30T09:00:00Z', wer: 'Tst', warum: 'doch nicht' } })] });
  lz = K.laborZustand(pa, new Map([[ORD, quelle(lkMit(d => { delete d.asbestProben[0].ausLager; }))]]), ORD, { monate: 3, uebergabe: '2026-09-10' }, '2027-01-05');
  assert.deepEqual([lz.wartet, lz.haelt, lz.imRegal], [false, false, true]);
  assert.equal(K.ansLaborGrund(pa, { labor: lz }), '', 'nach Zurücknehmen wieder möglich');
  // 6 Monate (eine Konstante)
  assert.equal(K.LABOR_WARTEN_MONATE, 6);
  lz = K.laborZustand(p, q(), ORD, { monate: 3, uebergabe: '2026-09-10' }, '2027-05-29');
  assert.equal(K.laborHinweise(lz, '2027-05-29').some(h => h.art === 'lange'), false);
  assert.ok(K.laborHinweise(lz, '2027-05-30').some(h => h.art === 'lange' && /über 6 Monate/.test(h.text)));
  // mehrmals „Teil“ geht, solange keine offen ist
  assert.equal(K.ansLaborGrund(p, { labor: K.laborZustand(p, q(), ORD, CTX, '2026-12-20') }), '');
});

/* ---------- anderes Projekt (L1) ---------- */
t('Anderes Projekt: Stand aus dem Zielprojekt, Frist – das spätere Datum gilt (L1), Ankommen', () => {
  const ziel = lkMit(d => { d.projekt = { nr: '26.1001' }; d.asbestProben[0]._nr = 1; for (const k of ['weitereAuftraege', 'auftragZaehler', 'auftrag1']) delete d[k]; d.proben = []; d.chloridProben = []; delete d.asbestProben[0].auftrag; });
  const p = probe({ probenahme: '2026-08-12', ansLabor: [U({ art: 'teil', nach: { ordner: ZIEL, nr: '26.1001' } })] });
  const brief = [{ id: 'UEBERGABE-ID', art: 'teil' }];
  const qs = zu => new Map([[ZIEL, quelle(ziel, { uebergabe: zu || '', brief })]]);
  let lz = K.laborZustand(p, qs(''), ORD, { monate: 3, uebergabe: '' }, '2026-12-20');
  assert.deepEqual([lz.eintraege[0].stand, lz.eintraege[0].probe, lz.eintraege[0].nachNr, lz.wartet], ['labor', 'P1', '26.1001', true]);
  assert.equal(K.laborText(lz.eintraege[0]), 'Teil beim Labor · Projekt 26.1001 · Probe 1');
  // Bericht im Zielprojekt am 20.01.2027: wartet nicht mehr; Frist ab dort (später als Probenahme + 3 = 30.11.2026)
  lz = K.laborZustand(p, qs('2027-01-20'), ORD, { monate: 3, uebergabe: '' }, '2027-02-01');
  assert.equal(lz.wartet, false);
  assert.equal(K.zustand(p, { monate: 3, uebergabe: '' }, '2027-02-01', lz).bis, '2027-04-30');
  assert.equal(K.frist(p, { monate: 3, uebergabe: '' }).bis, '2026-11-30', 'ohne L1 wäre es Probenahme + 3');
  // eigenes Projekt später → das gilt
  assert.equal(K.zustand(p, { monate: 3, uebergabe: '2027-03-02' }, '2027-03-05', lz).bis, '2027-06-30');
  // von Hand geht weiter vor
  const ph = probe(Object.assign({}, p, { fristen: [{ id: 'f', bis: '2027-02-28', wer: 'Tst', warum: 'Absprache', am: '2027-02-01T10:00:00Z', art: 'hand' }] }));
  assert.equal(K.zustand(ph, { monate: 3, uebergabe: '' }, '2027-02-02', lz).bis, '2027-02-28');
  // nicht angekommen (Briefkasten im Ziel ohne den Eintrag) → gelb
  lz = K.laborZustand(p, new Map([[ZIEL, quelle(ziel, { brief: [] })]]), ORD, CTX, '2026-12-01');
  assert.match(K.laborHinweise(lz, '2026-12-01').find(h => h.art === 'ankommen').text, /noch nicht im Projekt 26\.1001 angekommen/);
  // Briefkasten im Ziel nicht lesbar → ebenfalls gelb, „unbekannt“ (Codex-Review)
  lz = K.laborZustand(p, new Map([[ZIEL, quelle(ziel, { brief: null, briefFehler: 'kein gültiges JSON' })]]), ORD, CTX, '2026-12-01');
  assert.equal(lz.eintraege[0].angekommen, false);
  assert.match(K.laborHinweise(lz, '2026-12-01').find(h => h.art === 'ankommen').text, /im Projekt 26\.1001 ist nicht lesbar \(kein gültiges JSON\)/);
  // Index-Eintrag
  const k = K.kurzProbe(p, CTX, { ordner: ORD, quellen: qs(''), heute: '2026-12-20' });
  assert.deepEqual([k.labor.projekt, k.labor.probe, k.labor.art, k.labor.wartet], ['26.1001', 'P1', 'teil', true]);
  assert.equal(K.kurzStatus(k, '2027-01-05'), 'lager', 'Rest wartet → im Index nie fällig');
});

/* ---------- Zurücknehmen (L8) – nur vor der Übernahme ---------- */
t('Zurücknehmen nur solange offen; danach Stand aus LabelKit', () => {
  const p = probe({ ansLabor: [U()] });
  const offen = K.laborZustand(p, new Map([[ORD, quelle(lkMit(d => { delete d.asbestProben[0].ausLager; }))]]), ORD, CTX, '2026-11-30');
  assert.equal(offen.eintraege[0].stand, 'offen', 'darf zurückgenommen werden (App prüft frisch)');
  const ueb = K.laborZustand(p, new Map([[ORD, quelle(LK)]]), ORD, CTX, '2026-11-30');
  assert.notEqual(ueb.eintraege[0].stand, 'offen', 'übernommen: nicht mehr');
  // Rennen (Review 0.3.0): zurückgenommen, aber LabelKit hat sie doch übernommen → „widerspruch“: Rest hält, gelber Hinweis, nichts entsorgen
  const auf = probe({ ansLabor: [U({ aufgehoben: { am: '2026-11-30T09:00:00Z', wer: 'Tst', warum: 'falsch' } })] });
  const z = K.laborZustand(auf, new Map([[ORD, quelle(LK)]]), ORD, CTX, '2026-11-30');
  assert.equal(z.eintraege[0].stand, 'widerspruch');
  assert.deepEqual([z.imRegal, z.haelt], [true, true]);
  assert.ok(K.laborHinweise(z, '2026-11-30').some(h => h.art === 'widerspruch'), 'gelber Hinweis');
  assert.ok(/bitte erst klären/.test(K.ansLaborGrund(auf, { labor: z }) || ''), 'nicht noch einmal ans Labor');
  // in LabelKit storniert → wirklich aufgehoben
  const st = K.laborZustand(auf, new Map([[ORD, quelle(lkMit(d => { d.asbestProben[0].storniert = true; }))]]), ORD, CTX, '2026-11-30');
  assert.deepEqual([st.eintraege[0].stand, st.haelt], ['aufgehoben', false]);
  // LabelKit nicht lesbar → kein Widerspruch erfunden
  assert.equal(K.laborZustand(auf, new Map([[ORD, quelle(LK, { lkFehler: 'kaputt' })]]), ORD, CTX, '2026-11-30').eintraege[0].stand, 'aufgehoben');
});

/* ---------- Datei: Fassung 2 nur mit Übergabe ---------- */
t('Fassung 2 nur mit Übergabe – ohne Übergabe byte-gleich wie 0.2.0', () => {
  const disk = { format: 'spektron-lagerkit', version: 1, app: { name: 'LagerKit', version: '' }, projekt: { nr: '26.0999', ordner: ORD }, proben: [probe({ id: 'r1', nr: 1 })], ansLabor: [] };
  const p2 = probe({ geaendert: '2026-11-29T12:00:00Z' }), eigene = { eintraege: [p2], felder: { werte: { projekt: { nr: '26.0999', ordner: ORD } }, am: '1970-01-01T00:00:00.000Z' } };
  const neu = K.mergen('projekt', kopie(disk), kopie(eigene)), alt = ALT.mergen('projekt', kopie(disk), kopie(eigene));
  assert.equal(JSON.stringify(neu), JSON.stringify(alt), 'byte-gleich');
  assert.equal(neu.version, 1);
  const mitU = K.mergen('projekt', kopie(disk), { eintraege: [Object.assign(kopie(p2), { ansLabor: [U()] })] });
  assert.equal(mitU.version, 2, 'an der Probe');
  const nurBrief = K.mergen('projekt', null, { eintraege: [], ansLabor: [K.briefEintrag(U(), probe(), '26.0999', ORD)] });
  assert.equal(nurBrief.version, 2, 'nur oben (Zielprojekt)');
  for (const art of ['ohne', 'einst', 'index', 'inventur', 'beleg']) assert.equal(K.mergen(art, null, { eintraege: [] }).version, 1, art + ' bleibt Fassung 1');
  assert.equal(K.dateiLesen('projekt', JSON.stringify(mitU)).version, 2, '0.3.0 liest 2');
  assert.equal(K.dateiLesen('index', JSON.stringify({ format: 'spektron-lagerkit-index', version: 2, projekte: [] })).neuer, true, 'Index Fassung 2 wäre neuer');
  assert.equal(ALT.dateiLesen('projekt', JSON.stringify(mitU)).neuer, true, '0.2.0: nur ansehen');
  // Index ohne Übergabe byte-gleich
  const info = { ordner: ORD, personen: [], uebergabe: '', asbest: new Set(), monate: 3, stand: null, gelesen: '2026-11-29T12:00:00.000Z' };
  assert.equal(JSON.stringify(K.indexEintrag(disk, info)), JSON.stringify(ALT.indexEintrag(disk, info)), 'Index-Eintrag ohne Übergabe wie 0.2.0');
  assert.equal(K.ganzLeer(probe({ nrFest: null, was: '', ort: '', attribute: '', ansLabor: [U()] })), false, 'mit Übergabe nie „leer“');
  // Briefkasten: Texte zum Vorbelegen, Datum unbekannt
  const b = K.briefEintrag(U({ untersuchen: 'Asbest' }), probe({ probenahme: '', probenahmeUnbekannt: true, quelle: { titel: 'Probe 7' } }), '26.0999', ORD);
  assert.deepEqual([b.texte.unbekannt, b.texte.probenahme, b.texte.rest, b.untersuchen, b.probe.nr, b.probe.projekt], [true, '', 'Probe 7', 'Asbest', 2, '26.0999']);
  assert.equal(K.alterText(probe(), '2026-11-29'), 'genommen 12.08.2026 · 3 Monate alt');
  assert.equal(K.alterText(probe({ probenahme: '2026-11-20' }), '2026-11-29'), 'genommen 20.11.2026 · 9 Tage alt');
});

/* ---------- Zielprojekt: Briefkasten schreiben (neu, mit vorhandenen Proben, zwei PCs) ---------- */
await at('Zieldatei neu: gültige Datei mit 0 Proben und einem Eintrag oben (Fassung 2)', async () => {
  const P = platte(null), b = K.briefEintrag(U({ nach: { ordner: ZIEL, nr: '26.1001' } }), probe(), '26.0999', ORD);
  await K.sicherSchreiben(P.io(), 'projekt', { eintraege: [], ansLabor: [b], felder: { werte: { projekt: { nr: '26.1001', ordner: ZIEL } }, am: '1970-01-01T00:00:00.000Z' } }, { warten: 5 });
  const d = P.json();
  assert.deepEqual([d.format, d.version, d.proben.length, d.ansLabor.length, d.projekt.nr], ['spektron-lagerkit', 2, 0, 1, '26.1001']);
  assert.equal(K.indexEintrag(d, { ordner: ZIEL, personen: [] }).proben.length, 0, 'im Index ohne Proben (Projektzentrale: keine Zeile)');
});
await at('Zieldatei mit vorhandenen Proben, ein zweiter PC schreibt gleichzeitig eine Probe – beides bleibt', async () => {
  const start = K.mergen('projekt', null, { eintraege: [probe({ id: 'z1', nr: 1, geaendert: '2026-11-28T10:00:00Z' })], felder: { werte: { projekt: { nr: '26.1001', ordner: ZIEL } }, am: '2026-11-28T10:00:00Z' } });
  const P = platte(JSON.stringify(start));
  const b = K.briefEintrag(U(), probe(), '26.0999', ORD);
  const anderer = Object.assign(probe({ id: 'z1', nr: 1 }), { notiz: 'PC 2', geaendert: new Date(Date.now() + 10).toISOString() }); anderer._basis = start.proben[0];
  await Promise.all([K.sicherSchreiben(P.io(), 'projekt', { eintraege: [], ansLabor: [b] }, { warten: 12 }), K.sicherSchreiben(P.io(), 'projekt', { eintraege: [anderer] }, { warten: 12 })]);
  const d = P.json();
  assert.deepEqual([d.ansLabor.map(x => x.id), d.proben[0].notiz, d.version], [['UEBERGABE-ID'], 'PC 2', 2]);
});
await at('Zurücknehmen im Briefkasten: „aufgehoben“ kommt dazu, auch wenn ein anderer PC gleichzeitig schreibt', async () => {
  const b = K.briefEintrag(U(), probe(), '26.0999', ORD);
  const start = K.mergen('projekt', null, { eintraege: [], ansLabor: [b] });
  const P = platte(JSON.stringify(start));
  const auf = Object.assign(kopie(start.ansLabor[0]), { aufgehoben: { am: '2026-11-30T09:00:00Z', wer: 'Tst', warum: 'falsch' }, geaendert: '2026-11-30T09:00:00Z', _basis: start.ansLabor[0] });
  const p9 = Object.assign(probe({ id: 'z9', nr: 9 }), { geaendert: '2026-11-30T09:00:01Z' });
  await Promise.all([K.sicherSchreiben(P.io(), 'projekt', { eintraege: [], ansLabor: [auf] }, { warten: 12 }), K.sicherSchreiben(P.io(), 'projekt', { eintraege: [p9] }, { warten: 12 })]);
  const d = P.json();
  assert.equal(d.ansLabor[0].aufgehoben.warum, 'falsch'); assert.equal(d.proben.length, 1); assert.ok(!('_basis' in d.ansLabor[0]));
  // eine ältere Fassung des Eintrags (ohne aufgehoben) dreht nichts zurück
  const altB = Object.assign(kopie(b), { geaendert: '2026-12-01T00:00:00Z' });
  const m = K.mergen('projekt', d, { eintraege: [], ansLabor: [altB] });
  assert.ok(m.ansLabor[0].aufgehoben, 'aufgehoben bleibt');
});

/* ---------- 0.2.0-PC dazwischen ---------- */
await at('0.2.0 schreibt eine Datei mit Fassung 2 nie – auch nicht, wenn es sie vorher als Fassung 1 geöffnet hatte', async () => {
  const v1 = K.mergen('projekt', null, { eintraege: [probe()], felder: { werte: { projekt: { nr: '26.0999', ordner: ORD } }, am: '2026-11-28T10:00:00Z' } });
  const P = platte(JSON.stringify(v1));
  const gelesenVon020 = ALT.dateiLesen('projekt', P.text);   // altes Fenster öffnet das Projekt (Fassung 1)
  assert.equal(gelesenVon020.version, 1);
  // 0.3.0 gibt R2 ganz ans Labor
  const mit = Object.assign(kopie(v1.proben[0]), { ansLabor: [U()], geaendert: '2026-11-29T11:00:00.000Z' }); mit._basis = v1.proben[0];
  await K.sicherSchreiben(P.io(), 'projekt', { eintraege: [mit], ansLabor: [K.briefEintrag(U(), mit, '26.0999', ORD)] }, { warten: 5 });
  const nach = P.text; assert.equal(JSON.parse(nach).version, 2);
  // das alte Fenster will R2 als entsorgt eintragen → wird abgelehnt, nichts geschrieben
  const r2 = kopie(gelesenVon020.proben[0]); r2.ereignisse = [{ id: 'e1', art: 'entsorgt', wer: 'Alt', am: '2027-01-05T10:00:00Z' }]; r2.geaendert = '2027-01-05T10:00:00Z'; r2._basis = gelesenVon020.proben[0];
  await assert.rejects(ALT.sicherSchreiben(P.io(), 'projekt', { eintraege: [r2] }, { warten: 5 }), /neueren LagerKit-Fassung/);
  assert.equal(P.text, nach, 'Datei unverändert');
});
await at('Übergabe und „aufgehoben“ überstehen den 0.2.0-Kern beim Zusammenführen (Datei Fassung 1, z. B. von Hand zurückgesetzt)', async () => {
  const u = U({ aufgehoben: { am: '2026-11-30T09:00:00Z', wer: 'Tst', warum: 'falsch' } });
  const d = K.mergen('projekt', null, { eintraege: [probe({ ansLabor: [u] })], ansLabor: [Object.assign(K.briefEintrag(U(), probe(), '26.0999', ORD), { aufgehoben: u.aufgehoben })] });
  d.version = 1;
  const P = platte(JSON.stringify(d));
  const alt = kopie(probe({ ansLabor: [U()] })); const a2 = Object.assign(kopie(alt), { notiz: 'alt', geaendert: '2027-01-01T00:00:00Z' }); a2._basis = alt;
  await ALT.sicherSchreiben(P.io(), 'projekt', { eintraege: [a2] }, { warten: 5 });
  const n2 = P.json();
  assert.ok(n2.proben[0].ansLabor[0].aufgehoben, 'an der Probe'); assert.ok(n2.ansLabor[0].aufgehoben, 'oben'); assert.equal(n2.proben[0].notiz, 'alt');
});

console.log(`Kern 0.3.0: ${n} Prüfungen grün (Ans Labor geben, mit dem Kern aus 0.2.0 als zweitem PC)`);
})().catch(e => { console.error(e); process.exit(1); });
