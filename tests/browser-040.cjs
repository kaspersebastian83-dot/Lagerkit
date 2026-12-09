// LagerKit 0.4.0 im echten Browser (Chromium, privates Dateisystem, erfundene Daten) – Erfassen wie LabelKit (Variante A, Dr. S 09.12.2026):
// alte Proben stehen unter „Sonstige Proben“ und die Datei bleibt beim Öffnen unverändert; PAK mit „+ Probe“ (Spalten wie LabelKit, Datei
// mit Einzelfeldern und Was/Attribute/Art wie bisher); Asbest mit der Geführten Eingabe (Strg+Shift+E, Block „Lager“, Enter = weiter,
// Esc = beenden, leere neue Probe wieder weg); Brandgeruch mit „Vorbelegung …“ (3 Proben, Regalplatz, Behälter); Kopieren in der Karte;
// „Für alle Proben gleich“ / „Spalten zeigen“; 1366 px ohne seitliches Schieben (Spalten ausgeblendet);
// LagerKit 0.3.1 (aus git) ändert den Regalplatz einer PAK-Probe → Einzelfelder bleiben; nur eigene Dateien, keine Konsolenfehler.
// node tests/browser-040.cjs   (Playwright: NODE_PATH; lokal CHROME=<Pfad>, LANG=C.UTF-8; Bilder: LAGERKIT_BILDER=<Ordner>)
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const { chromium } = require('playwright');
const D = require('./daten.cjs');
const ROOT = path.join(__dirname, '..');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
// LagerKit 0.3.1 (main 9f6f954) als „anderer PC“: aus git, sonst übersprungen
let alt = null; try { alt = cp.execFileSync('git', ['show', '9f6f954:index.html'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { alt = null; }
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
const PA = '26.9999 Musterstraße Musterstadt Dr. Pr', PB = '26.9998 Nebenweg Musterstadt Ric';
const DATEI_A = PA + '/_Spektron/LagerKit/26.9999_Lager.json', DATEI_B = PB + '/_Spektron/LagerKit/26.9998_Lager.json';
const LK_A = PA + '/_Spektron/LabelKit/26.9999_Daten.json', LK_B = PB + '/_Spektron/LabelKit/26.9998_Daten.json';
const TEXT_P8 = 'seit 03.12.2026 in LabelKit übernommen (P8), aber noch kein Laborauftrag – Nachauftrag in LabelKit anlegen oder dort stornieren';
// LabelKit 26.9999 wie im Bugrun-Nachtrag: Auftrag 1 (P1–P5), Nachauftrag 2 (P6–P7), P8 aus dem Lager (R1 ganz), Etiketten gedruckt, kein Auftrag
const lkp = (nr, o) => Object.assign({ id: nr, datum: '2026-11-18', z1: '26.9999', z2: 'EG Küche', z3: 'Putz', z4: 'Wand', zustand: '', matrix: 'Material (mineralisch)', cm2: '',
  notiz: 'Asbest VDI 3866-5 · NWG 0,1 %', _nr: nr, nrFest: { am: '2026-11-18T15:00:00.000Z', anlass: 'Etiketten' } }, o || {});
const LKA = { version: '5.7.2', gespeichertAm: '2026-12-03T11:00:00.000Z', nrSchutz: 1, projekt: { nr: '26.9999' }, proben: [], chloridProben: [], sonstigeProben: [], brandgeruchProben: [],
  asbestProben: [1, 2, 3, 4, 5].map(nr => lkp(nr, { auftrag: 'a1' })).concat([6, 7].map(nr => lkp(nr, { auftrag: 'a2' })),
    [lkp(8, { z3: 'Brandschutt', ausLager: { id: 'U-R1', probe: 'R1', projekt: '26.9999' }, nrFest: { am: '2026-12-03T12:00:00.000Z', anlass: 'Etiketten' } })]),
  weitereAuftraege: [{ id: 'a2', am: '2026-11-27', von: 'Ka', proben: [6, 7] }], auftragZaehler: 2, auftrag1: { am: '2026-11-19', quelle: 'Laborübergaben vom 19.11.2026', proben: [1, 2, 3, 4, 5] } };
// LabelKit 26.9998: nur ein Laborauftrag (nichts festgehalten), P1 aus dem Lager (R2 Teil), Nummer durch Etiketten fest (F5)
const LKB = { version: '5.7.2', gespeichertAm: '2026-12-03T11:00:00.000Z', nrSchutz: 1, projekt: { nr: '26.9998' }, proben: [], chloridProben: [], asbestProben: [], brandgeruchProben: [],
  sonstigeProben: [{ id: 1, datum: '2026-11-18', z1: '26.9998', z2: 'EG Flur – Putz, Wand', z3: '', z4: '', matrix: 'Feststoff', notiz: 'PAK (EPA)', _nr: 1,
    ausLager: { id: 'U-R2', probe: 'R2', projekt: '26.9999' }, nrFest: { am: '2026-12-03T12:00:00.000Z', anlass: 'Etiketten' } }] };

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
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
  const fehler = []; page.on('pageerror', e => fehler.push(e.message)); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('dialog', d => { fehler.push('Browser-Dialog: ' + d.message()); d.dismiss(); });
  const bild = async name => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, '040-' + name + '.png'), fullPage: true }); } };
  const H = `
    window.__arch = async () => (await navigator.storage.getDirectory()).getDirectoryHandle('Archiv', { create: true });
    window.__dir = async (teile, create) => { let d = await __arch(); for (const t of teile) d = await d.getDirectoryHandle(t, { create }); return d; };
    window.__schreib = async (pfad, b64) => { const t = pfad.split('/'); const d = await __dir(t.slice(0, -1), true); if (!t.at(-1)) return;
      const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const w = await (await d.getFileHandle(t.at(-1), { create: true })).createWritable(); await w.write(new TextDecoder().decode(bin)); await w.close(); };
    window.__lies = async pfad => { const t = pfad.split('/'); try { const d = await __dir(t.slice(0, -1), false); return await (await (await d.getFileHandle(t.at(-1))).getFile()).text(); } catch (e) { return null; } };
    window.__weg = async pfad => { const t = pfad.split('/'); try { const d = await __dir(t.slice(0, -1), false); await d.removeEntry(t.at(-1), { recursive: true }); } catch (e) { /* gibt es nicht */ } };
    window.__liste = async () => { const aus = {}; const geh = async (d, p) => { for await (const [n, h] of d.entries()) { const q = p ? p + '/' + n : n;
      if (h.kind === 'directory') { aus[q + '/'] = 'dir'; await geh(h, q); } else if (!/\\.crswap$/.test(n)) { try { const f = await h.getFile(); aus[q] = await f.text(); } catch (e) { /* gerade ersetzt */ } } } }; await geh(await __arch(), ''); return aus; };`;
  const lies = async p => JSON.parse(await page.evaluate(x => __lies(x), p));
  const schreib = (p, o) => page.evaluate(([p, b]) => __schreib(p, b), [p, b64(typeof o === 'string' ? o : JSON.stringify(o, null, 1))]);
  const ruhig = () => page.waitForFunction(() => window.LagerKit && !window.LagerKit.schreibt && (!window.LagerKit.S.p || (!window.LagerKit.S.p.aus.size && !window.LagerKit.S.p.speichert)), null, { timeout: 20000 });
  const uhr = t => page.clock.setFixedTime(new Date(t));
  const gehe = async (hash, adresse) => { await page.goto('about:blank'); await page.goto((adresse || url) + (hash ? '#' + hash : '')); await page.evaluate(H); await page.waitForSelector('main h1'); await ruhig(); };
  const zeile = nr => page.locator('tr[data-probe]').filter({ has: page.locator('.nr', { hasText: new RegExp('^R' + nr + '$') }) });
  const waehle = async nr => { await zeile(nr).locator('td').first().click(); await page.waitForSelector('#detail'); };
  const kopf = async () => (await page.$eval('#untertitel', e => e.querySelector('small') ? [...e.children].map(c => c.textContent).join(' · ') : e.textContent)).replace(/\s+/g, ' ').trim();   // 0.5.0: Kopfband zweizeilig (Projekt, darunter Ortstermine)
  const kachel = async art => { await page.click(`[data-aktion="erf-tab"][data-art="${art}"]`); await page.waitForSelector(`.kachel.an[data-art="${art}"]`); };
  const zeilen = () => page.$$eval('#tabelle tr[data-probe]', t => t.map(x => x.querySelector('.nr').textContent));
  const probeNr = async nr => (await lies(DATEI_A)).proben.find(p => p.nr === nr);
  const quer = () => page.evaluate(() => { const w = document.querySelector('#tabelle'); return w.scrollWidth > w.clientWidth + 1; });
  try {
    await uhr('2026-12-09T10:00:00+01:00');
    await page.goto(url); await page.evaluate(H);
    const arch = { '_Spektron-Mitarbeiter.json': JSON.stringify(D.MA), '_LagerKit/Einstellungen.json': JSON.stringify(D.EINST) };
    arch[PA + '/_Spektron/_Projekt.json'] = JSON.stringify({ ortstermin: '2026-12-08', objekt: 'EFH' });
    arch[DATEI_A] = JSON.stringify(D.lager(PA, [
      D.probe({ id: 'a-r1', nr: 1, was: 'Brandschutt', ort: 'EG Küche, Boden', art: 'Brandschutt/Asche', probenahme: '2026-12-08', von: 'Dr. Pr', platz: 'pa1' }),
      D.probe({ id: 'a-r2', nr: 2, was: 'Putz', ort: 'EG Küche', attribute: 'Wand', art: 'Materialprobe', probenahme: '2026-12-08', von: 'Dr. Pr', platz: 'pa2' }),
    ]), null, 1);
    for (const [p, x] of Object.entries(arch)) await page.evaluate(([p, b]) => __schreib(p, b), [p, b64(x)]);
    await page.evaluate(() => __dir(['_LagerKit'], true));
    const vorher = await page.evaluate(() => __liste());
    await gehe(''); await page.selectOption('#wer', 'Tst');

    /* ---------- alte Proben ---------- */
    schritt('Alte Proben stehen unter „Sonstige Proben“, die Datei bleibt beim Öffnen unverändert');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await page.textContent('h1'), 'Welche Rückstellproben hast du genommen?');
    assert.equal(await page.getAttribute('.kachel.an', 'data-art'), 'sonstige');
    assert.deepEqual(await zeilen(), ['R1', 'R2']);
    assert.match(await page.textContent('.kachel[data-art="sonstige"]'), /2 erfasst/);
    assert.match(await page.textContent('.gleich-leiste'), /Für alle Proben gleich: Probenahme 08\.12\.2026 · Projekt 26\.9999 · Von Dr\. Pr/);
    assert.equal(await page.locator('#tabelle input[data-feld="probenahme"]').count(), 0, 'gleiche Probenahme: Spalte oben');
    await page.click('[data-aktion="spalten"]');
    assert.equal(await page.locator('#tabelle input[data-feld="probenahme"]').count(), 2, '„Spalten zeigen“');
    await page.click('[data-aktion="spalten"]');
    assert.equal((await page.evaluate(() => __liste()))[DATEI_A], vorher[DATEI_A], 'Öffnen schreibt nichts');

    /* ---------- PAK mit + Probe ---------- */
    schritt('PAK-Wischproben: + Probe, Spalten wie LabelKit, Datei mit Einzelfeldern und Texten wie bisher');
    await kachel('pak');
    assert.match(await page.textContent('#tabelle'), /Noch keine PAK-Wischproben als Rückstellprobe/);
    await page.click('.karte-kopf [data-aktion="neu"]'); await ruhig();
    assert.deepEqual(await page.$$eval('#tabelle thead th', t => t.map(x => x.textContent)), ['#', 'Raum / Ort', 'Beaufschlagung', 'Oberflächenart', 'cm²', 'Aufbewahren bis', 'Regalplatz']);
    const r3 = page.locator('tr[data-probe]').first();
    assert.equal(await r3.locator('.nr').textContent(), 'R3');
    assert.deepEqual(await r3.locator('select[data-feld="erf-beaufschlagung"] option').allTextContents(), ['– wählen –', 'gereinigt', 'mit Belag', 'leicht verrußt', 'verrußt', 'mit Ruß', 'mit Kondensat', 'mit Staub']);
    assert.equal(await r3.locator('input[data-feld="erf-cm2"]').inputValue(), '600');
    assert.ok(await r3.locator('input[data-feld="ort"].luecke').count(), 'Raum/Ort gelb');
    await r3.locator('input[data-feld="ort"]').fill('OG Bad, Decke'); await r3.locator('input[data-feld="ort"]').press('Tab');
    await r3.locator('select[data-feld="erf-beaufschlagung"]').selectOption('verrußt');
    await r3.locator('select[data-feld="erf-oberflaeche"]').selectOption('Untersicht');
    await ruhig();
    let p3 = await probeNr(3);
    assert.deepEqual(p3.erfassung, { art: 'pak', beaufschlagung: 'verrußt', oberflaeche: 'Untersicht', cm2: '600' });
    assert.deepEqual([p3.was, p3.ort, p3.attribute, p3.art, p3.probenahme, p3.von, p3.platz], ['Wischprobe (Doppel) PAK', 'OG Bad, Decke', 'verrußt, Untersicht', 'Wischprobe (Doppel)', '2026-12-08', 'Dr. Pr', 'pa2']);
    assert.equal((await lies(DATEI_A)).version, 1, 'Fassung bleibt 1');
    assert.match(await page.textContent('.kachel[data-art="pak"]'), /1 erfasst/);
    await bild('1-pak');

    /* ---------- Asbest mit Geführter Eingabe ---------- */
    schritt('Asbestproben: Geführte Eingabe mit Block „Lager“ (Strg+Shift+E, Enter = weiter, Esc = beenden)');
    await kachel('asbest');
    await page.keyboard.press('Control+Shift+E');
    await page.waitForSelector('dialog[open] .gf-kopf');
    assert.match(await page.textContent('#dlgTitel'), /Geführte Eingabe · Asbestproben/);
    assert.match(await page.textContent('dialog[open] .lager-block'), /Lager.*Regalplatz.*Behälter.*Aufbewahren bis.*mind\. 31\.03\.2027.*Notiz.*Asbest \/ schadstoffhaltig \(Verdacht\)/s);
    const dlg = page.locator('dialog[open]');
    await dlg.locator('input[data-feld="ort"]').fill('KG Heizraum');
    await dlg.locator('input[data-feld="erf-bauteil"]').fill('Fliesenkleber');
    await dlg.locator('input[data-feld="erf-bindung"]').fill('fest gebunden');
    await dlg.locator('input[data-feld="erf-zustand"]').fill('brandbeaufschlagt');
    await dlg.locator('select[data-feld="erf-matrix"]').selectOption('Bituminöse Proben / Kleber');
    await dlg.locator('select[data-feld="behaelter"]').selectOption('Beutel');
    await dlg.locator('input[data-feld="verdacht"]').check();
    await bild('2-gefuehrt');
    await dlg.locator('input[data-feld="erf-zustand"]').press('Enter');   // weiter → neue Probe
    await page.waitForFunction(() => /R5/.test(document.querySelector('dialog[open] .gf-nr').textContent));
    assert.match(await page.textContent('dialog[open] .gf-kopf'), /2 \/ 2 · neu/);
    await page.click('dialog[open] [data-aktion="gf-zurueck"]');
    await page.waitForFunction(() => /R4/.test(document.querySelector('dialog[open] .gf-nr').textContent));
    assert.equal(await page.locator('dialog[open] input[data-feld="erf-bauteil"]').inputValue(), 'Fliesenkleber', 'Zurück zeigt die Angaben');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('dialog[open]')); await ruhig();
    assert.deepEqual(await zeilen(), ['R4'], 'die leere R5 der Geführten Eingabe ist wieder weg');
    const p4 = await probeNr(4);
    assert.deepEqual(p4.erfassung, { art: 'asbest', bauteil: 'Fliesenkleber', bindung: 'fest gebunden', zustand: 'brandbeaufschlagt', matrix: 'Bituminöse Proben / Kleber' });
    assert.deepEqual([p4.was, p4.ort, p4.attribute, p4.art, p4.behaelter, p4.verdacht], ['Fliesenkleber', 'KG Heizraum', 'fest gebunden, brandbeaufschlagt', 'Materialprobe', 'Beutel', true]);
    assert.ok(!(await lies(DATEI_A)).proben.some(p => p.nr === 5 && !p.weg), 'keine R5 in der Datei');

    /* ---------- Brandgeruch mit Vorbelegung ---------- */
    schritt('Brandgeruch: Vorbelegung … (3 Proben, Regalplatz, Behälter), Probenbeschreibung');
    await kachel('brandgeruch');
    await page.click('.karte-kopf [data-aktion="vorbelegung"]');
    await page.fill('dialog[open] input[name="anzahl"]', '3');
    await page.selectOption('dialog[open] select[name="platz"]', 'pa1');
    await page.selectOption('dialog[open] select[name="behaelter"]', 'Glas');
    await page.click('#dlgOk'); await ruhig();
    assert.deepEqual(await zeilen(), ['R5', 'R6', 'R7']);
    assert.match(await page.textContent('.gleich-leiste'), /neue Proben: Regalplatz Regal A · Fach 1 · Behälter Glas/);
    await page.locator('tr[data-probe]').first().locator('input[data-feld="erf-beschreibung"]').fill('Teppich');
    await page.locator('tr[data-probe]').first().locator('input[data-feld="ort"]').fill('OG KiZ');
    await page.locator('tr[data-probe]').first().locator('input[data-feld="ort"]').press('Tab'); await ruhig();
    const p5 = await probeNr(5);
    assert.deepEqual([p5.was, p5.ort, p5.art, p5.platz, p5.behaelter], ['Brandgeruch-Probe · Teppich', 'OG KiZ', 'Brandgeruch-Probe', 'pa1', 'Glas']);

    /* ---------- Kopieren ---------- */
    schritt('Kopieren in der Karte');
    await kachel('pak');
    await page.locator('tr[data-probe]').first().locator('td').first().click(); await page.waitForSelector('#detail');
    if (BILDER) { await page.locator('#detail').scrollIntoViewIfNeeded(); fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, '040-5-karte.png') }); }
    await page.click('#detail [data-aktion="kopieren"]'); await ruhig();
    assert.deepEqual(await zeilen(), ['R3', 'R8']);
    const p8 = await probeNr(8);
    assert.deepEqual([p8.erfassung, p8.ort, p8.attribute, p8.platz], [p3.erfassung, 'OG Bad, Decke', 'verrußt, Untersicht', 'pa2']);

    /* ---------- 1366 px ---------- */
    schritt('1366 × 768: Kacheln ohne seitliches Schieben');
    await page.setViewportSize({ width: 1366, height: 768 });
    for (const a of ['sonstige', 'pak', 'asbest', 'brandgeruch']) {
      await gehe('projekt=' + encodeURIComponent(PA)); await kachel(a);
      assert.equal(await quer(), false, a + ': passt in die Breite');
      if (a === 'asbest') await bild('3-asbest-1366');
    }
    await kachel('pak'); await bild('4-pak-1366');

    /* ---------- LagerKit 0.3.1 als anderer PC ---------- */
    if (alt) {
      schritt('LagerKit 0.3.1 ändert den Regalplatz einer PAK-Probe → Einzelfelder bleiben');
      await gehe('projekt=' + encodeURIComponent(PA), url.replace('/index.html', '/alt/index.html'));
      assert.equal(await page.evaluate(() => window.LagerKit.version), '0.3.1');
      const z8 = page.locator('tr[data-probe]').filter({ has: page.locator('.nr', { hasText: /^R8$/ }) });
      await z8.locator('select[data-feld="platz"]').selectOption('pb3'); await page.waitForTimeout(1500); await ruhig();
      const q8 = await probeNr(8);
      assert.equal(q8.platz, 'pb3'); assert.deepEqual(q8.erfassung, p3.erfassung); assert.equal(q8.attribute, 'verrußt, Untersicht');
      await gehe('projekt=' + encodeURIComponent(PA)); await kachel('pak');
      assert.equal(await page.locator('tr[data-probe]').last().locator('select[data-feld="erf-oberflaeche"]').inputValue(), 'Untersicht', '0.4.0 zeigt sie wieder in der Kachel');
    } else { assert.ok(!process.env.LAGERKIT_ALT_PFLICHT, 'LagerKit 0.3.1 (9f6f954) nicht aus git lesbar'); console.log('  (ohne git: Vergleich mit 0.3.1 übersprungen)'); }

    /* ---------- Schreibgeschützt: Kacheln wechseln geht trotzdem (Codex-Befund PR #5) ---------- */
    schritt('Nur ansehen: Kachel wechseln');
    await gehe('projekt=' + encodeURIComponent(PA)); await kachel('pak');
    await page.evaluate(() => { window.LagerKit.S.p.nurLesen = 'Test: nur ansehen'; });
    await kachel('sonstige'); await kachel('pak');
    assert.ok(await page.locator('tr[data-probe]').count() > 0, 'PAK-Proben sichtbar');
    await gehe('projekt=' + encodeURIComponent(PA));

    /* ---------- Nur eigene Dateien ---------- */
    schritt('Nur eigene Dateien');
    await gehe(''); await ruhig();
    const nachher = await page.evaluate(() => __liste());
    const eigen = p => p.startsWith('_LagerKit/') || /^[^/]+\/_Spektron\/LagerKit\//.test(p) || /^[^/]+\/_Spektron\/(LagerKit\/)?$/.test(p) || /^[^/]+\/_Spektron\/BITTE NICHT ANFASSEN\.txt$/.test(p);
    const geaendert = Object.keys(Object.assign({}, vorher, nachher)).filter(p => vorher[p] !== nachher[p]);
    assert.deepEqual(geaendert.filter(p => !eigen(p)), [], 'nur _LagerKit und _Spektron/LagerKit');
    assert.deepEqual(fehler, [], 'keine Konsolenfehler');
    console.log('Browser 0.4.0: alle Schritte grün');
  } catch (e) {
    await bild('fehler').catch(() => {});
    console.error(e); console.error('Fehler im Browser:', fehler); process.exitCode = 1;
  } finally { await browser.close(); server.close(); }
})();
