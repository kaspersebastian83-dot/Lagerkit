// LagerKit 0.5.1 – eigene Asbest-Nummern A1, A2 … (LabelKit 5.12.0: asbestNummern "A", Aufträge mit asbest: […]).
// Vorlage wie kern-030 (LabelKit 5.5.0, erfundene Daten); die Asbestprobe P14 wird hier zu A1 umgeschrieben.
// node tests/kern-asbest-a.cjs
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const K = require('./kern-laden.cjs');
let n = 0; const t = (name, fn) => { try { fn(); } catch (e) { e.message = name + ': ' + e.message; throw e; } n++; console.log('ok –', name); };
const LK = JSON.parse(fs.readFileSync(path.join(__dirname, 'vorlagen', 'labelkit-5.5.0-26.0999.json'), 'utf8'));
const kopie = x => JSON.parse(JSON.stringify(x));
/** A-Modus: Asbestprobe _nr 14 → 1, Auftrag a2 trägt sie unter asbest: [1] */
const lkA = () => { const d = kopie(LK); d.asbestNummern = 'A'; d.asbestProben[0]._nr = 1; d.weitereAuftraege[0].proben = []; d.weitereAuftraege[0].asbest = [1]; return d; };
const ERG = (labels, wert) => JSON.stringify({ format: 'spektron-ergebnisse', version: 1, berichte: [{ proben: labels.map(l => ({ label: l, werte: [{ p: 'Asbest', r: wert }] })) }] });

t('laborproben: Asbestprobe heißt A1 (Titel „Probe A1“), PAK bleibt P1, Auftrag a2 über die Liste', () => {
  const l = K.laborproben(lkA()), a1 = l.find(x => x.label === 'A1'), p1 = l.find(x => x.label === 'P1');
  assert.ok(a1 && p1, 'A1 und P1 da');
  assert.equal(a1.titel, 'Probe A1'); assert.equal(a1.nr, 1); assert.equal(a1.liste, 'asbestProben');
  assert.equal(a1.auftrag, 'a2'); assert.equal(p1.auftrag, 'a1');
  assert.ok(!l.some(x => x.label === 'P14'));
  // Reihenfolge: P vor A, Brandgeruch zuletzt
  const ohneB = l.filter(x => x.liste !== 'brandgeruchProben').map(x => x.label);
  assert.equal(ohneB[ohneB.length - 1], 'A1');
  assert.ok(ohneB.indexOf('P1') < ohneB.indexOf('A1'));
});
t('ohne asbestNummern bleibt alles wie bisher (P14)', () => {
  const l = K.laborproben(LK);
  assert.equal(l.find(x => x.liste === 'asbestProben').label, 'P14');
  assert.equal(l.find(x => x.liste === 'asbestProben').titel, 'Probe 14');
});
t('ResultKit-Ergebnisse: Labels „A1“ zählen (Asbest gefunden, Ergebnis da)', () => {
  assert.deepEqual([...K.asbestProben(ERG(['A1', 'P2'], 'Chrysotil'))], ['A1', 'P2']);
  assert.deepEqual([...K.ergebnisProben(ERG(['a3'], 'nicht nachgewiesen'))], ['A3']);
  assert.deepEqual([...K.ergebnisProben(ERG(['B1', 'X2'], 'nicht nachgewiesen'))], []);
});
t('Labor-Text nennt „Probe A1“ (Codex PR #7), P-Proben weiter „Probe 1“', () => {
  assert.equal(K.laborText({ stand: 'labor', nr: 1, probe: 'A1', auftrag: 'a2' }), 'beim Labor · Probe A1 · Auftrag 2');
  assert.equal(K.laborText({ stand: 'labor', nr: 1, probe: 'P1', auftrag: 'a2' }), 'beim Labor · Probe 1 · Auftrag 2');
  assert.equal(K.laborText({ stand: 'ergebnis', nr: 3, probe: 'A3' }), 'Ergebnis da · Probe A3');
});
console.log(`LagerKit eigene Asbest-Nummern: ${n} Fälle bestanden.`);
