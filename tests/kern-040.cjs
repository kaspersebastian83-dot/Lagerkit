// LagerKit 0.4.0 – Erfassen wie LabelKit, Kern in Node (Entscheidung Dr. S 09.12.2026, Variante A):
// Was/Attribute/Art aus den Einzelfeldern wie „Aus Laborproben übernehmen“ (gegen laborproben() mit der LabelKit-Testdatei), Vorgaben
// (600 cm²), Feld setzen, Kachel einer Probe (eigene, aus LabelKit, alt), „ganz leer“ mit Einzelfeldern, alte Dateien bleiben Fassung 1 und
// unverändert, ein PC mit LagerKit 0.3.1 (echter Kern aus tests/alt/) lässt die Einzelfelder stehen – auch wenn er dieselbe Probe ändert.
// node tests/kern-040.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const K = require('./kern-laden.cjs');
const D = require('./daten.cjs');
const ALT = (() => { const ctx = { console, Intl, Date }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(__dirname, 'alt', 'kern-0.3.1.js'), 'utf8'), ctx, { filename: 'kern-0.3.1.js' }); return ctx.LagerKern; })();
let n = 0; const t = (name, fn) => { try { fn(); } catch (e) { e.message = name + ': ' + e.message; throw e; } n++; };
const kopie = x => JSON.parse(JSON.stringify(x));
const ORD = '26.0612 Musterweg Beispielstadt Dr. Pr';

t('Texte aus den Einzelfeldern = Regel von „Aus Laborproben übernehmen“ (PAK, Chlorid, Asbest, Brandgeruch)', () => {
  const lp = K.laborproben(D.LABELKIT);
  const geprueft = new Set();
  for (const x of lp) {
    const e = K.erfAusLabelKit(x); if (!e) continue;
    assert.deepEqual(K.erfTexte(e), { was: x.was, attribute: x.attribute, art: x.artLager }, x.titel);
    geprueft.add(e.art);
  }
  assert.deepEqual([...geprueft].sort(), ['asbest', 'brandgeruch', 'chlorid', 'pak']);
  assert.equal(K.erfAusLabelKit(lp.find(x => x.liste === 'sonstigeProben')), null, 'Sonstige: ohne Einzelfelder');
  assert.equal(K.erfTexte({ art: 'sonstige' }), null);
  assert.equal(K.erfTexte(null), null);
});
t('Neue Erfassung: Vorgaben wie LabelKit, nur bekannte Felder', () => {
  assert.deepEqual(K.erfNeu('pak'), { art: 'pak', beaufschlagung: '', oberflaeche: '', cm2: '600' });
  assert.deepEqual(K.erfNeu('chlorid', { cm2: '100' }), { art: 'chlorid', beaufschlagung: '', oberflaeche: '', cm2: '100' });
  assert.deepEqual(K.erfNeu('asbest', { matrix: 'Kitte', fremd: 'x' }), { art: 'asbest', bauteil: '', bindung: '', zustand: '', matrix: 'Kitte' });
  assert.deepEqual(K.erfNeu('brandgeruch'), { art: 'brandgeruch', beschreibung: '' });
  assert.deepEqual(K.erfNeu('quatsch'), { art: 'sonstige' });
  assert.deepEqual(K.erfTexte(K.erfNeu('pak')), { was: 'Wischprobe (Doppel) PAK', attribute: '', art: 'Wischprobe (Doppel)' });
  assert.deepEqual(K.erfTexte(K.erfNeu('asbest')), { was: 'Asbest Material', attribute: '', art: 'Materialprobe' });
});
t('Feld setzen zieht Was/Attribute/Art nach; unbekanntes Feld oder gleicher Wert ändert nichts', () => {
  const p = K.erfAnwenden(D.probe({ id: 'x', nr: 1, erfassung: K.erfNeu('asbest') }));
  assert.equal(K.erfSetzen(p, 'bauteil', 'Fliesenkleber'), true);
  assert.equal(K.erfSetzen(p, 'bindung', 'fest gebunden'), true);
  assert.equal(K.erfSetzen(p, 'zustand', 'brandbeaufschlagt'), true);
  assert.deepEqual([p.was, p.attribute, p.art], ['Fliesenkleber', 'fest gebunden, brandbeaufschlagt', 'Materialprobe']);
  assert.equal(K.erfSetzen(p, 'bauteil', 'Fliesenkleber'), false, 'gleicher Wert');
  assert.equal(K.erfSetzen(p, 'beaufschlagung', 'verrußt'), false, 'kein Feld der Asbestprobe');
  assert.equal(K.erfSetzen(D.probe({ id: 'y', nr: 2, was: 'Brandschutt' }), 'bauteil', 'x'), false, 'alte Probe ohne Einzelfelder');
  const w = K.erfAnwenden(D.probe({ id: 'w', nr: 3, erfassung: K.erfNeu('pak') }));
  K.erfSetzen(w, 'beaufschlagung', 'verrußt'); K.erfSetzen(w, 'oberflaeche', 'Aufsicht');
  assert.deepEqual([w.was, w.attribute, w.art], ['Wischprobe (Doppel) PAK', 'verrußt, Aufsicht', 'Wischprobe (Doppel)']);
});
t('Kachel einer Probe: eigene Erfassung, sonst LabelKit-Liste der Quelle, sonst „Sonstige“', () => {
  assert.equal(K.erfArt(D.probe({ erfassung: { art: 'chlorid' } })), 'chlorid');
  assert.equal(K.erfArt(D.probe({ quelle: { liste: 'asbestProben', id: 1 } })), 'asbest', 'übernommen vor 0.4.0');
  assert.equal(K.erfArt(D.probe({ quelle: { liste: 'brandgeruchProben', id: 1 } })), 'brandgeruch');
  assert.equal(K.erfArt(D.probe({ was: 'Brandschutt' })), 'sonstige', 'alte Probe');
  assert.equal(K.erfArt(D.probe({ erfassung: { art: 'unbekannt' } })), 'sonstige');
});
t('„ganz leer“: Vorgabe 600 cm² und gebildetes Was zählen nicht, ein Einzelfeld oder Raum/Ort schon', () => {
  const leer = K.erfAnwenden(D.probe({ id: 'l', nr: 1, erfassung: K.erfNeu('pak') }));
  assert.equal(K.ganzLeer(leer), true);
  assert.equal(K.ganzLeer(Object.assign(kopie(leer), { ort: 'EG Flur' })), false);
  const mit = kopie(leer); K.erfSetzen(mit, 'oberflaeche', 'Ansicht'); assert.equal(K.ganzLeer(mit), false);
  const flaeche = kopie(leer); K.erfSetzen(flaeche, 'cm2', '100'); assert.equal(K.ganzLeer(flaeche), false, 'geänderte Fläche zählt (Codex-Befund PR #5)');
  assert.equal(K.ganzLeer(Object.assign(kopie(leer), { behaelter: 'Glas' })), false);
  assert.equal(K.ganzLeer(K.erfAnwenden(D.probe({ id: 'b', nr: 2, erfassung: K.erfNeu('brandgeruch') }))), true);
  // alte Regel unverändert
  assert.equal(K.ganzLeer(D.probe({ id: 'a', nr: 3 })), true); assert.equal(K.ganzLeer(D.probe({ id: 'a', nr: 3, was: 'x' })), false);
  // 0.3.1 hält eine neue Kachel-Probe nie für leer (Was ist gebildet) – löscht also nichts, was 0.4.0 noch braucht
  assert.equal(ALT.ganzLeer(leer), false);
});
t('Alte Datei (ohne Einzelfelder): bleibt Fassung 1, Zusammenführen ändert die Proben nicht', () => {
  const alt = D.lager(ORD, [D.probe({ id: 'r1', nr: 1, was: 'Brandschutt', ort: 'EG Küche', art: 'Brandschutt/Asche', platz: 'pa1' })]);
  const m = K.mergen('projekt', kopie(alt), { eintraege: [] });
  assert.equal(m.version, 1); assert.deepEqual(m.proben, alt.proben);
  assert.ok(!('erfassung' in m.proben[0]));
});
t('PC mit 0.3.1 ändert eine 0.4.0-Probe (Regalplatz): Einzelfelder bleiben, Texte auch', () => {
  const p = K.erfAnwenden(D.probe({ id: 'r2', nr: 2, ort: 'EG Flur', platz: 'pa1', erfassung: K.erfNeu('pak'), geaendert: '2026-12-09T09:00:00.000Z' }));
  K.erfSetzen(p, 'beaufschlagung', 'verrußt'); K.erfSetzen(p, 'oberflaeche', 'Aufsicht');
  const disk = K.mergen('projekt', null, { eintraege: [kopie(p)], felder: { werte: { projekt: { nr: '26.0612', ordner: ORD } }, am: '2026-12-09T09:00:00.000Z' } });
  assert.equal(disk.version, 1, 'Einzelfelder machen keine neue Fassung');
  // 0.3.1 liest die Datei, ändert den Platz und schreibt nur das geänderte Feld
  const gelesen = ALT.dateiLesen('projekt', JSON.stringify(disk));
  assert.ok(!gelesen.kaputt && !gelesen.neuer, '0.3.1 öffnet die Datei normal');
  const basis = kopie(disk.proben[0]), eigen = Object.assign(kopie(basis), { platz: 'pa2', geaendert: '2026-12-09T10:00:00.000Z', _basis: basis });
  const nach = ALT.mergen('projekt', kopie(disk), { eintraege: [eigen] });
  assert.equal(nach.proben[0].platz, 'pa2');
  assert.equal(JSON.stringify(nach.proben[0].erfassung), JSON.stringify(p.erfassung), 'Einzelfelder stehen noch da');
  assert.equal(nach.proben[0].attribute, 'verrußt, Aufsicht');
  // 0.4.0 liest das wieder und ändert ein Einzelfeld, während 0.3.1 gleichzeitig die Notiz ändert: beides bleibt
  const b2 = kopie(nach.proben[0]), meins = kopie(b2); K.erfSetzen(meins, 'oberflaeche', 'Ansicht'); meins._basis = b2; meins.geaendert = '2026-12-09T11:00:00.000Z';
  const b3 = kopie(nach.proben[0]), deren = Object.assign(kopie(b3), { notiz: 'Doppel', geaendert: '2026-12-09T11:00:01.000Z', _basis: b3 });
  const zuerstAlt = ALT.mergen('projekt', kopie(nach), { eintraege: [deren] });
  const dann = K.mergen('projekt', zuerstAlt, { eintraege: [meins] });
  assert.equal(dann.proben[0].notiz, 'Doppel'); assert.equal(dann.proben[0].erfassung.oberflaeche, 'Ansicht'); assert.equal(dann.proben[0].attribute, 'verrußt, Ansicht');
  // Index-Eintrag: 0.4.0 und 0.3.1 bilden ihn gleich (er liest nur Was/Ort/Attribute/Art)
  const info = { ordner: ORD, personen: D.MA.personen, uebergabe: '', asbest: new Set(), monate: 3, stand: null, gelesen: '2026-12-09T12:00:00.000Z', heute: '2026-12-09' };
  assert.equal(JSON.stringify(K.indexEintrag(dann, info)), JSON.stringify(ALT.indexEintrag(dann, info)));
});
t('Zwei PCs mit 0.4.0 ändern verschiedene Einzelfelder derselben Probe: beide bleiben, Texte aus dem Ergebnis (Codex-Befund PR #5)', () => {
  const p = K.erfAnwenden(D.probe({ id: 'r3', nr: 3, ort: 'KG Flur', platz: 'pa1', erfassung: K.erfNeu('asbest'), geaendert: '2026-12-09T09:00:00.000Z' }));
  const disk = K.mergen('projekt', null, { eintraege: [kopie(p)], felder: { werte: { projekt: { nr: '26.0612', ordner: ORD } }, am: '2026-12-09T09:00:00.000Z' } });
  const b = kopie(disk.proben[0]);
  const pc1 = kopie(b); K.erfSetzen(pc1, 'bauteil', 'Fliesenkleber'); pc1._basis = kopie(b); pc1.geaendert = '2026-12-09T10:00:00.000Z';
  const pc2 = kopie(b); K.erfSetzen(pc2, 'bindung', 'fest gebunden'); pc2._basis = kopie(b); pc2.geaendert = '2026-12-09T10:00:01.000Z';
  assert.deepEqual(K.geaenderteFelder(pc1), ['erfassung.bauteil'], 'nur das Einzelfeld gilt als geändert');
  const nach1 = K.mergen('projekt', kopie(disk), { eintraege: [pc1] });
  assert.ok(K.enthaelt(nach1.proben, [pc1]));
  const nach2 = K.mergen('projekt', kopie(nach1), { eintraege: [pc2] });
  const e = nach2.proben[0];
  assert.equal(e.erfassung.bauteil, 'Fliesenkleber', 'Eingabe von PC 1 bleibt'); assert.equal(e.erfassung.bindung, 'fest gebunden');
  assert.equal(e.was, 'Fliesenkleber'); assert.equal(e.attribute, 'fest gebunden'); assert.equal(e.art, 'Materialprobe');
  assert.ok(K.enthaelt(nach2.proben, [pc2]), 'PC 2 sieht seine Änderung als gespeichert');
  // dasselbe Einzelfeld auf beiden: zuletzt gespeichert gewinnt (wie bei jedem Feld)
  const pc3 = kopie(b); K.erfSetzen(pc3, 'bauteil', 'Wandputz'); pc3._basis = kopie(b); pc3.geaendert = '2026-12-09T10:00:02.000Z';
  const nach3 = K.mergen('projekt', kopie(nach2), { eintraege: [pc3] });
  assert.equal(nach3.proben[0].erfassung.bauteil, 'Wandputz'); assert.equal(nach3.proben[0].was, 'Wandputz'); assert.equal(nach3.proben[0].erfassung.bindung, 'fest gebunden');
  // Sonstige (ohne Einzelfelder): Was wie bisher als ganzes Feld
  const s = D.probe({ id: 'r4', nr: 4, was: 'Asche', ort: 'EG', platz: 'pa1' }), sb = kopie(s), sx = Object.assign(kopie(s), { was: 'Brandschutt', _basis: sb });
  assert.deepEqual(K.geaenderteFelder(sx), ['was']);
});
t('Listen wie LabelKit 5.9.0', () => {
  assert.deepEqual(K.BEAUFSCHLAGUNG, ['gereinigt', 'mit Belag', 'leicht verrußt', 'verrußt', 'mit Ruß', 'mit Kondensat', 'mit Staub']);
  assert.deepEqual(K.OBERFLAECHEN, ['Aufsicht', 'Ansicht', 'Untersicht']);
  assert.equal(K.ASBEST_MATRICES.flatMap(g => g.liste).length, 19);
  assert.deepEqual(K.ERF_ARTEN, ['pak', 'chlorid', 'asbest', 'brandgeruch', 'sonstige']);
  // gegen LabelKit daneben, wenn vorhanden
  const lk = ['labelkit', 'LabelKit'].map(r => path.join(__dirname, '..', '..', r, 'index.html')).find(f => fs.existsSync(f));
  if (lk) {
    const h = fs.readFileSync(lk, 'utf8'), liste = name => JSON.parse(h.match(new RegExp('const ' + name + '=(\\[[^\\]]*\\]);'))[1].replace(/'/g, '"'));
    assert.deepEqual(K.BEAUFSCHLAGUNG, liste('BEAUFSCHLAGUNG')); assert.deepEqual(K.OBERFLAECHEN, liste('OBERFLAECHEN'));
    assert.deepEqual(K.ASBEST_BINDUNG, liste('ASBEST_BINDUNG_VORSCHLAEGE')); assert.deepEqual(K.ASBEST_ZUSTAND, liste('ASBEST_ZUSTAND_VORSCHLAEGE'));
    for (const g of K.ASBEST_MATRICES) for (const m of g.liste) assert.ok(h.includes("'" + m + "'"), 'Matrix in LabelKit: ' + m);
  } else console.log('  (LabelKit nicht daneben: Listenvergleich übersprungen)');
});

console.log(`Kern 0.4.0: ${n} Prüfungen grün (Erfassen wie LabelKit, mit dem Kern aus 0.3.1 als zweitem PC)`);
