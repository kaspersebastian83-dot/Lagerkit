// LagerKit 0.3.0 – Ans Labor geben im echten Browser (Chromium, privates Dateisystem, erfundene Daten):
// ganz im selben Projekt (Briefkasten oben, Fassung 2, „soll ans Labor“), LabelKit-Datei mit ausLager → „beim Labor · Probe 14 · Auftrag 2“
// an Karte, Zeile und Übersicht; Teil in ein anderes Projekt (Eintrag im Ziel, Vermerk im Ursprung, Probe bleibt), „Rest wartet“;
// Zurücknehmen vor der Übernahme; Einsammeln (nichts davon fällig, Scan merkt nicht vor) und Inventur („beim Labor, liegt aber hier“);
// „Aus Laborproben übernehmen“ graut P14 aus; ein LagerKit-0.2.0-Fenster öffnet das Projekt nur zum Ansehen; nur eigene Dateien
// geändert; keine Konsolenfehler.  node tests/browser-030.cjs   (Playwright: NODE_PATH; lokal CHROME=<Pfad>, LANG=C.UTF-8)
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const { chromium } = require('playwright');
const D = require('./daten.cjs');
const ROOT = path.join(__dirname, '..');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
// LagerKit 0.2.0 (main 7914edc) als „altes Fenster“: aus git, sonst übersprungen (Kern-Test kern-030.cjs prüft dasselbe ohne Browser)
let alt = null; try { alt = cp.execFileSync('git', ['show', '7914edc:index.html'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { alt = null; }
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
const PA = '26.0999 Teststadt Ka', PZ = '26.1001 Teststadt Ka Inventar';
const DATEI_A = PA + '/_Spektron/LagerKit/26.0999_Lager.json', DATEI_Z = PZ + '/_Spektron/LagerKit/26.1001_Lager.json';
// LabelKit 5.5.0: Auftrag 1 (P1–P13) am 14.08. – so, wie LabelKit es schreibt (Vorlage aus der echten App, ohne P14)
const LK1 = (() => { const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'vorlagen', 'labelkit-5.5.0-26.0999.json'), 'utf8'));
  d.asbestProben = []; for (const k of ['weitereAuftraege', 'auftragZaehler', 'auftrag1']) delete d[k]; for (const k of ['proben', 'chloridProben']) d[k].forEach(p => delete p.auftrag); return d; })();
/** LabelKit nach „Aus LagerKit übernehmen“ + Nachauftrag (Auftrag 2 = P14) – Felder wie LabelKit 5.6.0 */
const lkMitP14 = (id) => { const d = JSON.parse(JSON.stringify(LK1));
  d.asbestProben = [{ id: 1, datum: '2026-08-12', z1: '26.0999', z2: 'EG Flur', z3: 'Putz', z4: 'Wand', zustand: '', matrix: 'Material (mineralisch)', cm2: '', notiz: 'Asbest VDI 3866-5 · NWG 0,1 %', _nr: 14,
    ausLager: { id, probe: 'R2', projekt: '26.0999' }, nrFest: { am: '2026-11-29T10:30:00.000Z', anlass: 'Kopieren' }, auftrag: 'a2' }];
  for (const k of ['proben', 'chloridProben']) d[k].forEach(p => { p.auftrag = 'a1'; });
  d.weitereAuftraege = [{ id: 'a2', am: '2026-11-29', von: 'Ka', proben: [14] }]; d.auftragZaehler = 2; d.auftrag1 = { am: '2026-08-14', quelle: 'Laborübergaben vom 14.08.2026', proben: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] };
  return d; };
const lkZiel = (id) => ({ version: '5.6.0', gespeichertAm: '2026-11-29T11:00:00.000Z', nrSchutz: 1, projekt: { nr: '26.1001' }, proben: [], chloridProben: [], sonstigeProben: [], brandgeruchProben: [],
  asbestProben: [{ id: 1, datum: '2026-08-12', z1: '26.1001', z2: 'EG Flur', z3: 'Brandschutt', z4: '', zustand: '', matrix: 'Material (mineralisch)', cm2: '', notiz: 'Asbest VDI 3866-5 · NWG 0,1 %', _nr: 1,
    ausLager: { id, probe: 'R1', projekt: '26.0999' }, nrFest: { am: '2026-11-29T11:00:00.000Z', anlass: 'Laborübergabe' } }] });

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
  await page.clock.setFixedTime(new Date('2026-11-29T11:00:00+01:00'));
  const fehler = []; page.on('pageerror', e => fehler.push(e.message)); page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  page.on('dialog', d => { fehler.push('Browser-Dialog: ' + d.message()); d.dismiss(); });
  const bild = async name => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, '030-' + name + '.png'), fullPage: true }); } };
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
    // Archiv: zwei Projekte; im ersten R1 Brandschutt, R2 Putz (12.08.), R3 Gips; Mitteilungen ans Büro am 25.08. und 10.09.
    const arch = { '_Spektron-Mitarbeiter.json': JSON.stringify(D.MA), '_LagerKit/Einstellungen.json': JSON.stringify(D.EINST) };
    arch[PA + '/_Spektron/_Projekt.json'] = JSON.stringify({ ortstermin: '2026-08-12', weitereOrtstermine: [{ id: 't2', datum: '2026-08-20' }], objekt: 'EFH' });
    arch[PA + '/_Spektron/LabelKit/26.0999_Daten.json'] = JSON.stringify(LK1, null, 2);
    arch[PA + '/_Spektron/Buero/aufgaben/m1-aufgabe.json'] = JSON.stringify(D.aufgabe('m1-aufgabe', PA, '2026-08-25T09:00:00.000Z'));
    arch[PA + '/_Spektron/Buero/aufgaben/m2-aufgabe.json'] = JSON.stringify(D.aufgabe('m2-aufgabe', PA, '2026-09-10T09:00:00.000Z'));
    const fest = { am: '2026-08-12T15:00:00.000Z', anlass: 'Etikett' };
    arch[DATEI_A] = JSON.stringify(D.lager(PA, [
      D.probe({ id: 'a-r1', nr: 1, code: 'LK260999R001', was: 'Brandschutt', ort: 'EG Flur, Boden', art: 'Brandschutt/Asche', probenahme: '2026-08-12', von: 'Tst', platz: 'pa1', nrFest: fest }),
      D.probe({ id: 'a-r2', nr: 2, code: 'LK260999R002', was: 'Putz', ort: 'EG Flur', attribute: 'Wand', art: 'Materialprobe', probenahme: '2026-08-12', von: 'Tst', platz: 'pa1', nrFest: fest }),
      D.probe({ id: 'a-r3', nr: 3, code: 'LK260999R003', was: 'Gips', ort: 'OG Bad', art: 'Materialprobe', probenahme: '2026-08-12', von: 'Tst', platz: 'pa2', nrFest: fest }),
    ]), null, 1);
    arch[PZ + '/_Spektron/_Projekt.json'] = JSON.stringify({ ortstermin: '2026-11-25', objekt: 'Inventar' });
    for (const [p, x] of Object.entries(arch)) await page.evaluate(([p, b]) => __schreib(p, b), [p, b64(x)]);
    await page.evaluate(() => __dir(['_LagerKit'], true));
    const vorher = await page.evaluate(() => __liste());
    await gehe(''); await page.selectOption('#wer', 'Tst');
    await page.click('#btnNeu'); await ruhig();

    /* ---------- 1. Ganz ans Labor, im selben Projekt ---------- */
    schritt('Ganz ans Labor (selbes Projekt)');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.match(await zeile(2).textContent(), /Ans Labor geben …/, 'an der Zeile');
    await waehle(2);
    await page.click('#detail [data-aktion="ans-labor"]');
    await page.waitForSelector('dialog[open] >> text=Was geht ans Labor?');
    const dlg = await page.textContent('dialog[open]');
    assert.match(dlg, /genommen 12\.08\.2026 · 3 Monate alt/);
    assert.equal(await page.isChecked('input[name="art"][value="ganz"]') || await page.isChecked('input[name="art"][value="teil"]'), false, 'keine Vorwahl ganz/Teil');
    assert.equal(await page.isChecked('input[name="ziel"][value="hier"]'), true, '„in diesem Projekt“ vorgewählt');
    await page.click('#dlgOk');
    assert.match(await page.textContent('#dlgFehler'), /ganz oder ein Teil/);
    await page.check('input[name="art"][value="ganz"]');
    assert.match(await page.textContent('#alEtikett'), /LabelKit-Etikett kommt über das LagerKit-Etikett/);
    await page.fill('input[name="untersuchen"]', 'Asbest');
    await page.click('#dlgOk');
    await page.waitForSelector('dialog[open] >> text=Übergabe gespeichert');
    await ruhig();
    let a = await lies(DATEI_A), r2 = a.proben.find(p => p.id === 'a-r2');
    assert.equal(a.version, 2, 'Fassung 2 ab der ersten Übergabe (L3)');
    assert.equal(r2.ansLabor.length, 1); const uid = r2.ansLabor[0].id;
    assert.deepEqual([r2.ansLabor[0].art, r2.ansLabor[0].wer, r2.ansLabor[0].untersuchen, 'nach' in r2.ansLabor[0], 'stand' in r2.ansLabor[0]], ['ganz', 'Tst', 'Asbest', false, false]);
    assert.equal(a.ansLabor.length, 1); assert.equal(a.ansLabor[0].id, uid, 'Briefkasten oben, gleiche id');
    assert.deepEqual([a.ansLabor[0].probe.nr, a.ansLabor[0].probe.projekt, a.ansLabor[0].texte.was, a.ansLabor[0].texte.ort, a.ansLabor[0].texte.attribute, a.ansLabor[0].texte.probenahme], [2, '26.0999', 'Putz', 'EG Flur', 'Wand', '2026-08-12']);
    assert.equal(r2.platz, 'pa1', 'bleibt auf dem Platz, bis LabelKit übernimmt (L4)');
    await page.click('dialog[open] [data-aktion="labelkit-oeffnen"]');
    assert.deepEqual(await page.evaluate(() => window.__geoeffnet.filter(x => x[1] === 'labelkit').map(x => x[0]).pop().replace(/^.*?#/, '#')), '#projekt=' + encodeURIComponent(PA) + '&lager=' + encodeURIComponent(uid));
    await waehle(2);
    assert.match(await page.textContent('#detail'), /soll ans Labor/);
    assert.match(await page.textContent('#detail'), /Zurücknehmen …/);
    assert.ok(!(await page.$('#detail [data-aktion="ans-labor"]')), 'solange offen: keine zweite Übergabe');
    // Texte bleiben fest, solange offen (sonst ginge der alte Stand ans Labor – Review 0.3.0)
    assert.equal(await page.isDisabled('#detail input[data-feld="attribute"]'), true, 'Attribute fest');
    assert.equal(await zeile(2).locator('input[data-feld="was"]').count(), 0, 'Was: nur Anzeige');
    assert.match(await zeile(2).textContent(), /fest, solange die Übergabe ans Labor offen ist/);
    await bild('1-offen');

    /* ---------- 2. LabelKit hat übernommen (Auftrag 2 = P14) → beim Labor ---------- */
    schritt('LabelKit übernommen → beim Labor');
    await schreib(PA + '/_Spektron/LabelKit/26.0999_Daten.json', lkMitP14(uid));
    // zurück aus LabelKit: das Fenster bekommt den Fokus wieder → LagerKit liest die Stände neu (ohne neu zu laden)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    await page.waitForFunction(() => /beim Labor · Probe 14/.test(document.getElementById('detail').textContent));
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.match(await zeile(2).textContent(), /beim Labor.*beim Labor · Probe 14 · Auftrag 2/s, 'Zeile');
    await waehle(2);
    assert.match(await page.textContent('#detail'), /beim Labor · Probe 14 · Auftrag 2/, 'Karte');
    assert.ok(!(await page.$('#detail [data-aktion="labor-zurueck"]')), 'übernommen: kein Zurücknehmen mehr (L8)');
    // Aus Laborproben übernehmen: P14 ausgegraut
    await page.click('[data-aktion="lk-oeffnen"]');
    assert.ok(await page.isDisabled('#lkPanel input[data-lk="asbestProben:1"]'));
    assert.match(await page.textContent('#lkPanel'), /kam aus R2 \(Lager\)/);
    await page.click('[data-aktion="lk-zu"]');
    await gehe(''); await page.click('#btnNeu'); await ruhig();
    const ueb = await page.textContent('main');
    assert.match(ueb, /2 im Lager .* · 1 beim Labor/s, 'Übersicht: zählt als beim Labor');
    assert.match(ueb, /Beim Labor · 1/);
    const ix = await lies('_LagerKit/Index.json'), e = ix.projekte.find(x => x.ordner === PA), k2 = e.proben.find(x => x.id === 'a-r2');
    assert.deepEqual([k2.labor.art, k2.labor.stand, k2.labor.probe, k2.labor.auftrag, k2.labor.imRegal], ['ganz', 'labor', 'P14', 'a2', false]);
    assert.equal('labor' in e.proben.find(x => x.id === 'a-r1'), false, 'ohne Übergabe kein Feld');
    await bild('2-uebersicht');

    /* ---------- 3. Teil in ein anderes Projekt ---------- */
    schritt('Teil in ein anderes Projekt');
    await gehe('projekt=' + encodeURIComponent(PA));
    await waehle(1);
    await page.click('#detail [data-aktion="ans-labor"]');
    await page.waitForSelector('dialog[open] >> text=Für welches Projekt?');
    await page.check('input[name="art"][value="teil"]');
    await page.check('input[name="ziel"][value="anderes"]');
    assert.deepEqual(await page.$$eval('#alNach option', o => o.map(x => x.value)), [PZ], 'nur Spektron-Projekte, nicht das eigene');
    await page.selectOption('#alNach', PZ);
    await page.click('#dlgOk');
    await page.waitForSelector('dialog[open] >> text=Übergabe gespeichert');
    assert.match(await page.textContent('dialog[open]'), /für Projekt 26\.1001/);
    await ruhig();
    a = await lies(DATEI_A); const r1 = a.proben.find(p => p.id === 'a-r1'), uid1 = r1.ansLabor[0].id;
    assert.deepEqual([r1.ansLabor[0].art, r1.ansLabor[0].nach], ['teil', { ordner: PZ, nr: '26.1001' }], 'Vermerk im Ursprung');
    assert.equal(a.ansLabor.length, 1, 'kein Briefkasten-Eintrag im Ursprung');
    const z = await lies(DATEI_Z);
    assert.deepEqual([z.format, z.version, z.proben.length, z.ansLabor.length, z.ansLabor[0].id, z.ansLabor[0].probe.ordner, z.projekt.nr], ['spektron-lagerkit', 2, 0, 1, uid1, PA, '26.1001'], 'Eintrag im Ziel');
    assert.equal(r1.platz, 'pa1', 'die Probe zieht nie um');
    await page.click('dialog[open] [value="abbrechen"]');
    await waehle(1);
    assert.match(await page.textContent('#detail'), /Teil soll ans Labor · Projekt 26\.1001/);
    // LabelKit im Zielprojekt übernimmt (Auftrag 1, Nummer fest) → „Teil beim Labor“, Rest wartet
    await schreib(PZ + '/_Spektron/LabelKit/26.1001_Daten.json', lkZiel(uid1));
    await gehe('projekt=' + encodeURIComponent(PA));
    await waehle(1);
    assert.match(await page.textContent('#detail'), /Teil beim Labor · Projekt 26\.1001 · Probe 1 – Rest wartet auf den Bericht/);
    assert.match(await zeile(1).textContent(), /Teil beim Labor/);

    /* ---------- 4. Zurücknehmen vor der Übernahme ---------- */
    schritt('Zurücknehmen');
    await waehle(3);
    await page.click('#detail [data-aktion="ans-labor"]');
    await page.check('input[name="art"][value="ganz"]');
    await page.click('#dlgOk');
    await page.waitForSelector('dialog[open] >> text=Übergabe gespeichert');
    await page.click('dialog[open] [value="abbrechen"]'); await ruhig();
    await waehle(3);
    await page.click('#detail [data-aktion="labor-zurueck"]');
    await page.fill('textarea[name="warum"]', 'doch nicht nötig');
    await page.click('#dlgOk'); await ruhig();
    await page.waitForFunction(() => !document.getElementById('dlg').open);
    a = await lies(DATEI_A);
    const r3 = a.proben.find(p => p.id === 'a-r3'), b3 = a.ansLabor.find(x => x.id === r3.ansLabor[0].id);
    assert.equal(r3.ansLabor[0].aufgehoben.warum, 'doch nicht nötig'); assert.equal(b3.aufgehoben.wer, 'Tst', 'auch im Briefkasten');
    await waehle(3);
    assert.ok(await page.$('#detail [data-aktion="ans-labor"]'), 'danach wieder möglich');

    /* ---------- 5. Einsammeln: nichts davon fällig ---------- */
    schritt('Einsammeln');
    await page.clock.setFixedTime(new Date('2027-01-05T10:00:00+01:00'));
    await gehe('ansicht=einsammeln');
    const sl = await page.textContent('main');
    assert.match(sl, /Fällige Proben einsammeln · 1/, 'nur R3 (zurückgenommen, Frist 31.12.2026)');
    assert.ok(!/Brandschutt/.test(sl) && !/Putz/.test(sl), 'R1 (Rest wartet) und R2 (beim Labor) nicht auf der Liste');
    await page.focus('h1'); await scan('LK260999R001');
    await page.waitForFunction(() => /Teil ist beim Labor/.test(document.getElementById('toast').textContent));
    await scan('LK260999R002');
    await page.waitForFunction(() => /ganz beim Labor/.test(document.getElementById('toast').textContent));
    assert.equal(await page.evaluate(() => window.LagerKit.S.sammel.marks.size), 0, 'nichts vorgemerkt');
    await page.click('[data-aktion="sammel-abbrechen"]');

    /* ---------- 6. Inventur: „beim Labor, liegt aber hier“ ---------- */
    schritt('Inventur');
    await gehe('ansicht=platz&id=pa1');
    await page.click('[data-aktion="platz-pruefen"]');
    await page.waitForSelector('.pruefen');
    const vorInv = await page.evaluate(() => __liste());
    await page.focus('h1'); await scan('LK260999R001'); await scan('LK260999R002');
    await page.waitForFunction(() => window.LagerKit.S.inv.aktiv.scans.length === 2);
    await page.click('.pruefen [data-aktion="platz-fertig"]');
    await page.waitForFunction(() => !window.LagerKit.S.inv.aktiv && !window.LagerKit.S.inv.speichert); await ruhig();
    const inv = await page.textContent('main section.karte:first-of-type');
    assert.match(inv, /✓ da · 1.*R1.*beim Labor – liegt aber hier · 1.*R2.*Übergabe prüfen …/s);
    const nachInv = await page.evaluate(() => __liste());
    for (const p of [DATEI_A, DATEI_Z]) assert.equal(nachInv[p], vorInv[p], 'Inventur ändert keine Probe: ' + p);
    await page.click('[data-aktion="inv-ende"]');

    /* ---------- 7. LagerKit 0.2.0 im alten Fenster: nur ansehen ---------- */
    if (alt) {
      schritt('altes 0.2.0-Fenster');
      const p2 = await context.newPage();
      p2.on('pageerror', e => fehler.push('alt: ' + e.message));
      await p2.goto(url.replace('/index.html', '/alt/index.html') + '#projekt=' + encodeURIComponent(PA));
      await p2.waitForFunction(() => window.LagerKit && window.LagerKit.S.p && window.LagerKit.version === '0.2.0');
      assert.match(await p2.evaluate(() => window.LagerKit.S.p.nurLesen), /neueren LagerKit-Fassung – nur ansehen/, '0.2.0 sperrt das Projekt (Fassung 2)');
      assert.equal(await p2.$('[data-aktion="neu"]'), null, 'nichts zu bearbeiten');
      await p2.close();
    } else { assert.ok(!process.env.LAGERKIT_ALT_PFLICHT, 'LagerKit 0.2.0 (7914edc) nicht aus git lesbar'); console.log('  (ohne git: altes Fenster übersprungen)'); }

    /* ---------- 8. Nur eigene Dateien ---------- */
    schritt('Nur eigene Dateien');
    await gehe(''); await ruhig();
    const nachher = await page.evaluate(() => __liste());
    const eigen = p => p.startsWith('_LagerKit/') || /^[^/]+\/_Spektron\/LagerKit\//.test(p) || /^[^/]+\/_Spektron\/(LagerKit\/)?$/.test(p) || /^[^/]+\/_Spektron\/BITTE NICHT ANFASSEN\.txt$/.test(p);   // Hinweisdatei von spektron-ordner.js (wie überall)
    const geaendert = Object.keys(Object.assign({}, vorher, nachher)).filter(p => vorher[p] !== nachher[p]);
    const testDateien = [PA + '/_Spektron/LabelKit/26.0999_Daten.json', PZ + '/_Spektron/LabelKit/26.1001_Daten.json', PZ + '/_Spektron/LabelKit/'];
    assert.deepEqual(geaendert.filter(p => !eigen(p) && !testDateien.includes(p)), [], 'nur _LagerKit und _Spektron/LagerKit');
    assert.deepEqual(fehler, [], 'keine Konsolenfehler');
    console.log('Browser 0.3.0: alle Schritte grün');
  } catch (e) { await bild('fehler'); console.error(e); console.error('Fehler im Browser:', fehler); process.exitCode = 1; }
  finally { await browser.close(); server.close(); }
})();
