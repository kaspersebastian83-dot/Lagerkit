// LagerKit 0.5.1 im echten Browser (Chromium, privates Dateisystem, erfundene Daten) – eigene Asbest-Nummern A1, A2 … (LabelKit 5.12.0):
// Eine Rückstellprobe, die mit LagerKit 0.5.0 als „P1“ aus LabelKit kam, heißt nach dem Öffnen „A1“ (Codex PR #7: auch wenn sich nur die
// Vorsilbe ändert), „Asbest nachgewiesen“ aus ResultKit (Label A1) wirkt; die Datei hat Label A1 / „Probe A1“. Nur eigene Dateien.
// node tests/browser-051.cjs   (Playwright: NODE_PATH; lokal CHROME=<Pfad>)
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const { chromium } = require('playwright');
const D = require('./daten.cjs');
const ROOT = path.join(__dirname, '..');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const alt = null;
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (u === '/alt/index.html' && alt) { r.writeHead(200, { 'content-type': 'text/html' }); r.end(alt); return; }
  const p = path.join(ROOT, u.replace(/^\/alt\//, '/'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYP[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
});
const BILDER = process.env.LAGERKIT_BILDER;
const b64 = x => Buffer.from(String(x)).toString('base64');
const schritt = t => console.log('· ' + t);
const PA = '26.9997 Asbestweg Musterstadt Tst';
const DATEI_A = PA + '/_Spektron/LagerKit/26.9997_Lager.json', LK_A = PA + '/_Spektron/LabelKit/26.9997_Daten.json', ERG_A = PA + '/_Spektron/ResultKit/_Ergebnisse.json';
const fest = { am: '2026-12-10T15:00:00.000Z', anlass: 'Etiketten' };
// LabelKit mit eigenen Asbest-Nummern: PAK P1, Asbest A1 (gleiche Zahl, anderer Kreis)
const LKA = { version: '5.12.0', gespeichertAm: '2026-12-10T16:00:00.000Z', nrSchutz: 1, projekt: { nr: '26.9997' }, asbestNummern: 'A', chloridProben: [], sonstigeProben: [], brandgeruchProben: [],
  proben: [{ id: 1, _nr: 1, datum: '2026-12-10', z1: '26.9997', z2: 'EG Küche', z3: 'Decke', z4: 'Untersicht', matrix: 'Wischprobe', cm2: '600', nrFest: fest }],
  asbestProben: [{ id: 1, _nr: 1, datum: '2026-12-10', z1: '26.9997', z2: 'EG Bad, Boden', z3: 'Fliesenkleber', z4: 'fest gebunden', zustand: 'intakt', matrix: 'Material (mineralisch)', nrFest: fest }] };
const ERG = { format: 'spektron-ergebnisse', version: 1, projekt: '26.9997', uebernommen: '2026-12-14T10:00:00Z', app: { name: 'ResultKit', version: '2.9.0' }, vollstaendig: false, stand: '', dateien: [], auftrag: null,
  berichte: [{ id: 'b1', bericht: 'AR-999-2026-000001-01', labor: 'Eurofins', auftragsreferenz: '26.9997', sources: {}, proben: [
    { label: 'A1', ref: 'Probe A1', desc: 'EG Bad, Boden, Fliesenkleber', werte: [{ p: 'Asbestart', r: 'Chrysotil', u: '' }, { p: 'Asbestgehalt', r: '5 - 20', u: '%' }] },
    { label: 'P1', ref: 'Probe 1', desc: 'EG Küche, Decke', werte: [{ p: 'Summe 16 EPA-PAK', r: '3', u: 'µg/m²' }] }] }], ersetzt: [], offen: [], hinweise: [] };

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const context = await browser.newContext({ viewport: { width: 1400, height: 1000 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  await context.addInitScript(() => {
    window.LAGERKIT_TEST = true; window.LAGERKIT_NACHPRUEF_MS = 30;
    const orig = IDBObjectStore.prototype.get;
    IDBObjectStore.prototype.get = function (k) {
      if (k !== 'archiv' || this.name !== 'kv') return orig.call(this, k);
      const req = { result: undefined, error: null, onsuccess: null, onerror: null };
      navigator.storage.getDirectory().then(r => r.getDirectoryHandle('Archiv')).then(h => { req.result = h; if (req.onsuccess) req.onsuccess({ target: req }); }, () => { if (req.onsuccess) req.onsuccess({ target: req }); });
      return req;
    };
    window.__geoeffnet = []; window.open = (u, n) => { window.__geoeffnet.push([u, n]); return { location: { href: 'about:blank', assign(x) { window.__geoeffnet.push([x, n]); } }, focus() {}, document: { write() {}, close() {} } }; };
  });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2026-12-15T11:00:00+01:00'));
  const fehler = []; page.on('pageerror', e => fehler.push(e.message)); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('dialog', d => { fehler.push('Browser-Dialog: ' + d.message()); d.dismiss(); });
  const bild = async name => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, '051-' + name + '.png'), fullPage: true }); } };
  const H = `
    window.__arch = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('Archiv', { create: true });
    window.__dir = async (teile, create) => { let d = await __arch(); for (const t of teile) d = await d.getDirectoryHandle(t, { create }); return d; };
    window.__schreib = async (pfad, b64) => { const t = pfad.split('/'); const d = await __dir(t.slice(0, -1), true); if (!t.at(-1)) return;
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const w = await (await d.getFileHandle(t.at(-1), { create: true })).createWritable(); await w.write(new TextDecoder().decode(bin)); await w.close(); };
    window.__lies = async pfad => { const t = pfad.split('/'); try { const d = await __dir(t.slice(0, -1), false); return await (await (await d.getFileHandle(t.at(-1))).getFile()).text(); } catch (e) { return null; } };
    window.__liste = async () => { const aus = {}; const geh = async (d, p) => { for await (const [n, h] of d.entries()) { const q = p ? p + '/' + n : n;
      if (h.kind === 'directory') { aus[q + '/'] = 'dir'; await geh(h, q); } else if (!/\\.crswap$/.test(n)) { try { const f = await h.getFile(); aus[q] = await f.text(); } catch (e) { /* gerade ersetzt */ } } } }; await geh(await __arch(), ''); return aus; };`;
  const lies = async p => JSON.parse(await page.evaluate(x => __lies(x), p));
  const schreib = (p, o) => page.evaluate(([p, b]) => __schreib(p, b), [p, b64(typeof o === 'string' ? o : JSON.stringify(o, null, 1))]);
  const ruhig = () => page.waitForFunction(() => window.LagerKit && !window.LagerKit.schreibt && (!window.LagerKit.S.lauf || window.LagerKit.S.lauf.fertigAm) && (!window.LagerKit.S.p || (!window.LagerKit.S.p.aus.size && !window.LagerKit.S.p.speichert)), null, { timeout: 20000 });
  const scan = async code => { await page.keyboard.type(code, { delay: 8 }); await page.keyboard.press('Enter'); };
  const gehe = async hash => { await page.goto('about:blank'); await page.goto(url + (hash ? '#' + hash : '')); await page.evaluate(H); await page.waitForSelector('main h1'); await ruhig(); };
  const zeile = nr => page.locator('tr[data-probe]').filter({ has: page.locator('.nr', { hasText: new RegExp('^R' + nr + '$') }) });
  const waehle = async nr => { await zeile(nr).locator('td').first().click(); await page.waitForSelector('#detail'); };
  try {
    await page.goto(url); await page.evaluate(H);
    const arch = { '_Spektron-Mitarbeiter.json': JSON.stringify(D.MA), '_LagerKit/Einstellungen.json': JSON.stringify(D.EINST) };
    arch[PA + '/_Spektron/_Projekt.json'] = JSON.stringify({ ortstermin: '2026-12-10', objekt: 'EFH' });
    arch[LK_A] = JSON.stringify(LKA, null, 1);
    arch[ERG_A] = JSON.stringify(ERG, null, 1);
    // so hat LagerKit 0.5.0 die Asbestprobe übernommen: Label P1, Titel „Probe 1“
    arch[DATEI_A] = JSON.stringify(D.lager(PA, [D.probe({ id: 'a-r1', nr: 1, code: 'LK269997R001', was: 'Fliesenkleber', ort: 'EG Bad, Boden', attribute: 'fest gebunden, intakt', art: 'Materialprobe',
      probenahme: '2026-12-10', von: 'Tst', platz: 'pa1', nrFest: fest, quelle: { app: 'LabelKit', liste: 'asbestProben', id: 1, nr: 1, label: 'P1', titel: 'Probe 1', art: 'Asbest' } })]), null, 1);
    for (const [p, x] of Object.entries(arch)) await page.evaluate(([p, b]) => __schreib(p, b), [p, b64(x)]);
    const vorher = await page.evaluate(() => __liste());
    await gehe(''); await page.selectOption('#wer', 'Tst');

    schritt('Projekt öffnen: Quelle P1 → A1, Asbest nachgewiesen');
    await gehe('projekt=' + encodeURIComponent(PA)); await ruhig();
    const q = (await lies(DATEI_A)).proben[0].quelle;
    assert.deepEqual([q.label, q.titel, q.nr], ['A1', 'Probe A1', 1], 'Vorsilbe nachgezogen');
    assert.match(await zeile(1).textContent(), /Asbest nachgewiesen/, 'Ergebnis „A1“ aus ResultKit wirkt (nicht P1)');
    await bild('1-a1');

    schritt('Nur eigene Dateien');
    const nachher = await page.evaluate(() => __liste());
    const eigen = p => p.startsWith('_LagerKit/') || /^[^/]+\/_Spektron\/LagerKit\//.test(p) || /^[^/]+\/_Spektron\/(LagerKit\/)?$/.test(p) || /^[^/]+\/_Spektron\/BITTE NICHT ANFASSEN\.txt$/.test(p);
    const geaendert = Object.keys(Object.assign({}, vorher, nachher)).filter(p => vorher[p] !== nachher[p]);
    assert.deepEqual(geaendert.filter(p => !eigen(p)), [], 'nur _LagerKit und _Spektron/LagerKit');
    assert.deepEqual(fehler, [], 'keine Konsolenfehler');
    console.log('Browser 0.5.1 (eigene Asbest-Nummern): alle Schritte grün');
  } catch (e) { await bild('fehler'); console.error(e); console.error('Fehler im Browser:', fehler); process.exitCode = 1; }
  finally { await browser.close(); server.close(); }
})();
