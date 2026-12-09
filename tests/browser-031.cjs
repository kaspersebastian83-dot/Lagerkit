// LagerKit 0.3.1 im echten Browser (Chromium, privates Dateisystem, erfundene Daten) – Befunde der Fehlersuche Dezember 2026, Lauf 1:
// F2  zwei Ortstermine: Kopfzeile nennt beide, „+ Rückstellprobe“ bekommt den neuesten bis heute (ein künftiger nicht), vorhandene Proben
//     behalten ihr Datum; ein Termin: wie 0.3.0 – auch die gespeicherte Datei ist dieselbe wie mit LagerKit 0.3.0 (b7cc09a aus git).
// F6  1366 × 768 und 1920 × 1080: Regalplatz, Art und „Von“ in der Probenliste nicht abgeschnitten, die Liste passt in die Breite.
// F15 ganz ans Labor, in LabelKit übernommen, kein Laborauftrag: Tag 14 keine gelbe Zeile, Tag 15 die Zeile (Zeile und Karte, „LabelKit öffnen“).
// F5  Teil in ein anderes Projekt mit nur einem Laborauftrag, Nummer durch Etiketten fest: „… – Laborauftrag gespeichert?“, nie die Zeile aus F15.
// Nur eigene Dateien geändert, keine Konsolenfehler.  node tests/browser-031.cjs   (Playwright: NODE_PATH; lokal CHROME=<Pfad>, LANG=C.UTF-8)
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const { chromium } = require('playwright');
const D = require('./daten.cjs');
const ROOT = path.join(__dirname, '..');
const TYP = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
// LagerKit 0.3.0 (main b7cc09a) zum Vergleich „ein Termin, ohne Übergabe – speichert wie 0.3.0“: aus git, sonst übersprungen
let alt = null; try { alt = cp.execFileSync('git', ['show', 'b7cc09a:index.html'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { alt = null; }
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
const PA = '26.9999 Musterstraße Musterstadt Dr. Ka', PB = '26.9998 Nebenweg Musterstadt Ric';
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
  const bild = async name => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, '031-' + name + '.png'), fullPage: true }); } };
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
  // 0.4.0: Kacheln wie LabelKit – „Sonstige Proben“ ist die Liste von früher; gleiche Probenahme/„Von“ stehen oben („Spalten zeigen“)
  const kachel = async art => { await page.click(`[data-aktion="erf-tab"][data-art="${art}"]`); await page.waitForSelector(`.kachel.an[data-art="${art}"]`); };
  const spaltenZeigen = async () => { if (await page.locator('[data-aktion="spalten"]', { hasText: 'Spalten zeigen' }).count()) await page.click('[data-aktion="spalten"]'); };
  const datumNeu = async () => { await kachel('sonstige'); await spaltenZeigen(); const n = await page.locator('tr[data-probe]').count(); await page.click('[data-aktion="neu"]');
    await page.waitForFunction(n => document.querySelectorAll('tr[data-probe]').length === n + 1, n); await ruhig(); await spaltenZeigen();
    return page.locator('tr[data-probe]').last().locator('input[data-feld="probenahme"]').inputValue(); };
  try {
    await uhr('2026-11-28T10:00:00+01:00');
    await page.goto(url); await page.evaluate(H);
    // Archiv: 26.9999 mit zwei Ortsterminen (18.11., 27.11.), R1 Brandschutt und R2 Putz vom 18.11. auf Regal A · Fach 1 / Fach 2, von „Dr. Ka“;
    // 26.9998 mit einem Ortstermin (25.11.), noch ohne Rückstellproben; 26.9997 ohne Ortstermin
    // dazu ein Platz mit sehr langem Namen (nicht belegt): darf die Liste nicht sprengen (Review 0.3.1)
    const einst = JSON.parse(JSON.stringify(D.EINST)); einst.plaetze.push(Object.assign({}, einst.plaetze[0], { id: 'plang', nr: 5, code: 'LKP0005', name: 'Keller Raum 3, Schwerlastregal links · Fach 12 oben' }));
    const arch = { '_Spektron-Mitarbeiter.json': JSON.stringify(D.MA), '_LagerKit/Einstellungen.json': JSON.stringify(einst) };
    arch[PA + '/_Spektron/_Projekt.json'] = JSON.stringify({ ortstermin: '2026-11-18', weitereOrtstermine: [{ id: 't2', datum: '2026-11-27', bezeichnung: 'Nachbeprobung' }], ortsterminZaehler: 2, objekt: 'EFH' });
    arch[PB + '/_Spektron/_Projekt.json'] = JSON.stringify({ ortstermin: '2026-11-25', objekt: 'Wohnung' });
    arch['26.9997 Ohneweg Musterstadt Nad/_Spektron/_Projekt.json'] = JSON.stringify({ objekt: 'Halle' });
    arch[DATEI_A] = JSON.stringify(D.lager(PA, [
      D.probe({ id: 'a-r1', nr: 1, was: 'Brandschutt', ort: 'EG Küche, Boden', art: 'Brandschutt/Asche', probenahme: '2026-11-18', von: 'Dr. Ka', platz: 'pa1' }),
      D.probe({ id: 'a-r2', nr: 2, was: 'Putz', ort: 'EG Küche', attribute: 'Wand', art: 'Wischprobe (Doppel)', probenahme: '2026-11-18', von: 'Dr. Ka', platz: 'pa2' }),
    ]), null, 1);
    for (const [p, x] of Object.entries(arch)) await page.evaluate(([p, b]) => __schreib(p, b), [p, b64(x)]);
    await page.evaluate(() => __dir(['_LagerKit'], true));
    const vorher = await page.evaluate(() => __liste());
    await gehe(''); await page.selectOption('#wer', 'Tst');
    await page.click('#btnNeu'); await ruhig();

    /* ---------- F2: zwei Ortstermine ---------- */
    schritt('F2: zwei Ortstermine – Kopfzeile und neuester Termin bis heute');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await kopf(), PA + ' · Ortstermine 18.11.2026 · 27.11.2026', 'Kopfzeile nennt alle Termine');
    assert.equal(await datumNeu(), '27.11.2026', 'neue Probe am 28.11.: Termin 2 (nicht Termin 1)');
    let a = await lies(DATEI_A);
    assert.deepEqual(a.proben.map(p => [p.nr, p.probenahme]), [[1, '2026-11-18'], [2, '2026-11-18'], [3, '2026-11-27']], 'vorhandene Proben behalten ihr Datum');
    assert.equal(a.version, 1, 'ohne Übergabe weiter Fassung 1');
    await bild('1-zwei-termine');
    // am 26.11. liegt Termin 2 noch in der Zukunft → Termin 1
    await uhr('2026-11-26T10:00:00+01:00');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await datumNeu(), '18.11.2026', 'künftiger Termin wird nicht genommen');
    a = await lies(DATEI_A);
    assert.deepEqual(a.proben.map(p => p.probenahme), ['2026-11-18', '2026-11-18', '2026-11-27', '2026-11-18'], 'R3 bleibt beim 27.11.');
    await uhr('2026-11-28T10:00:00+01:00');

    /* ---------- F2: ein Termin / kein Termin – wie 0.3.0 ---------- */
    schritt('F2: ein Termin, kein Termin – wie 0.3.0');
    await gehe('projekt=' + encodeURIComponent(PB));
    assert.equal(await kopf(), PB + ' · Ortstermin 25.11.2026');
    assert.equal(await datumNeu(), '25.11.2026');
    await gehe('projekt=' + encodeURIComponent('26.9997 Ohneweg Musterstadt Nad'));
    assert.equal(await kopf(), '26.9997 Ohneweg Musterstadt Nad');
    assert.equal(await datumNeu(), '', 'ohne Termin leer (wie 0.3.0)');
    // gleiche Schritte mit LagerKit 0.3.0 (b7cc09a) und 0.3.1 → gleiche Datei (bis auf zufällige Kennungen und die Programmfassung)
    if (alt) {
      const ablauf = async adresse => {
        await page.evaluate(p => __weg(p), DATEI_B);
        await gehe('projekt=' + encodeURIComponent(PB), adresse);
        const k = await kopf();
        if (await page.locator('[data-aktion="erf-tab"]').count()) await kachel('sonstige');   // ab 0.4.0
        await page.click('[data-aktion="neu"]'); await page.waitForSelector('tr[data-probe] input[data-feld="was"]');
        await page.fill('tr[data-probe] input[data-feld="was"]', 'Putz'); await page.press('tr[data-probe] input[data-feld="was"]', 'Tab');
        await page.fill('tr[data-probe] input[data-feld="ort"]', 'OG Bad, Wand'); await page.press('tr[data-probe] input[data-feld="ort"]', 'Tab');
        await page.selectOption('tr[data-probe] select[data-feld="platz"]', 'pa1');
        await page.waitForTimeout(1500); await ruhig();
        const d = await lies(DATEI_B), ids = new Map();
        // zufällige Kennungen der Reihe nach benennen; Zeitpunkte bis auf die Sekunde (die Uhr steht, LagerKit zählt Millisekunden weiter)
        const norm = x => JSON.parse(JSON.stringify(x, (key, v) => (key === 'id' || key === 'code') && typeof v === 'string' ? (ids.has(v) || ids.set(v, 'ID' + ids.size), ids.get(v))
          : typeof v === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v) ? v.slice(0, 19) : v));
        d.app.version = 'x'; return { k, d: norm(d) };
      };
      const v030 = await ablauf(url.replace('/index.html', '/alt/index.html'));
      assert.equal(await page.evaluate(() => window.LagerKit.version), '0.3.0', 'wirklich 0.3.0');
      const v031 = await ablauf(url);
      assert.notEqual(await page.evaluate(() => window.LagerKit.version), '0.3.0', 'die aktuelle Fassung');
      assert.equal(v031.k, v030.k, 'Kopfzeile wie 0.3.0');
      assert.deepEqual(v031.d, v030.d, 'gespeicherte Datei wie mit 0.3.0');
      assert.equal(v031.d.proben[0].probenahme, '2026-11-25');
    } else { assert.ok(!process.env.LAGERKIT_ALT_PFLICHT, 'LagerKit 0.3.0 (b7cc09a) nicht aus git lesbar'); console.log('  (ohne git: Vergleich mit 0.3.0 übersprungen)'); }

    /* ---------- F6: Probenliste bei 1366 und 1920 px ---------- */
    const lesbar = async (breite, hoehe) => {
      await page.setViewportSize({ width: breite, height: hoehe });
      await gehe('projekt=' + encodeURIComponent(PA));
      await spaltenZeigen();
      const m = await page.evaluate(() => {
        const c = document.createElement('canvas').getContext('2d'), aus = [];
        for (const el of document.querySelectorAll('#tabelle tr[data-probe] select, #tabelle tr[data-probe] input[type=text]')) {
          const cs = getComputedStyle(el), td = el.closest('td').getBoundingClientRect(), r = el.getBoundingClientRect();
          const o = { feld: el.dataset.feld, nr: el.closest('tr').querySelector('.nr').textContent, ueberCell: r.right > td.right + 0.5 || r.left < td.left - 0.5 };
          if (el.tagName === 'SELECT') {
            // Text des gewählten Eintrags + Platz für den Pfeil (Chrome: ca. 20 px) muss in die Innenbreite passen
            c.font = cs.font; const text = el.options[el.selectedIndex].text;
            Object.assign(o, { text, breite: Math.floor(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), braucht: Math.ceil(c.measureText(text).width) + 18, aussen: el.offsetWidth });
          } else {
            c.font = cs.font;   // clientWidth lässt den Pfeil der Vorschlagsliste schon weg
            Object.assign(o, { text: el.value, breite: Math.floor(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)), braucht: Math.ceil(c.measureText(el.value).width), scroll: el.scrollWidth > el.clientWidth });
          }
          aus.push(o);
        }
        const w = document.querySelector('#tabelle'); return { felder: aus, quer: w.scrollWidth > w.clientWidth + 1 };
      });
      for (const f of m.felder.filter(f => ['platz', 'von', 'art'].includes(f.feld))) {
        assert.ok(f.breite >= f.braucht && !f.scroll, `${breite} px: ${f.nr} ${f.feld} „${f.text}“ abgeschnitten (${f.breite} < ${f.braucht})`);
        assert.ok(!f.ueberCell, `${breite} px: ${f.nr} ${f.feld} ragt aus der Spalte`);
      }
      for (const f of m.felder.filter(f => ['was', 'ort'].includes(f.feld))) assert.ok(f.breite >= 110, `${breite} px: ${f.feld} bleibt benutzbar (${f.breite})`);
      for (const f of m.felder.filter(f => f.feld === 'platz')) assert.ok(f.aussen <= 212, `${breite} px: langer Platzname macht die Auswahl nicht breiter als 210 px (${f.aussen})`);
      assert.equal(m.quer, false, breite + ' px: Liste passt ohne seitliches Schieben');
      assert.deepEqual(m.felder.filter(f => f.feld === 'platz').slice(0, 2).map(f => f.text), ['Regal A · Fach 1', 'Regal A · Fach 2']);
      assert.ok(m.felder.some(f => f.feld === 'von' && f.text === 'Dr. Ka'));
      await bild('2-liste-' + breite);
    };
    schritt('F6: 1366 × 768 – Regalplatz, Art und „Von“ ganz lesbar');
    await lesbar(1366, 768);
    schritt('F6: 1920 × 1080');
    await lesbar(1920, 1080);
    await page.setViewportSize({ width: 1366, height: 768 });
    schritt('F6: 1366 px mit offener Seitenleiste „Aus Laborproben übernehmen“ – Was/Raum/Ort bleiben benutzbar');
    await gehe('projekt=' + encodeURIComponent(PA));
    await page.click('[data-aktion="lk-oeffnen"]'); await page.waitForSelector('.spalten > .seite');
    const schmal = await page.$$eval('#tabelle tr[data-probe] input[data-feld="was"], #tabelle tr[data-probe] input[data-feld="ort"]', l => Math.min(...l.map(e => e.offsetWidth)));
    assert.ok(schmal >= 130, 'mit Seitenleiste: Was/Raum/Ort mindestens 130 px (' + schmal + ')');
    await bild('2-liste-seitenleiste');

    /* ---------- F15 / F5: Übergaben, die in LabelKit hängen ---------- */
    // R1 ganz ans Labor (selbes Projekt) am 03.12.2026 → LabelKit P8, kein Auftrag; R2 Teil in 26.9998 am 03.12. → dort P1, Etiketten, ein Auftrag
    a = await lies(DATEI_A); a.version = 2;
    const U1 = { id: 'U-R1', art: 'ganz', am: '2026-12-03T10:00:00.000Z', wer: 'Tst', untersuchen: 'Asbest' }, U2 = { id: 'U-R2', art: 'teil', am: '2026-12-03T10:30:00.000Z', wer: 'Tst', nach: { ordner: PB, nr: '26.9998' } };
    const texte = p => ({ was: p.was, ort: p.ort, attribute: p.attribute || '', probenahme: p.probenahme, unbekannt: false, art: p.art });
    const r1 = a.proben.find(p => p.nr === 1), r2 = a.proben.find(p => p.nr === 2);
    r1.ansLabor = [U1]; r2.ansLabor = [U2];
    a.ansLabor = [Object.assign({ geaendert: U1.am, probe: { id: r1.id, nr: 1, projekt: '26.9999', ordner: PA }, texte: texte(r1) }, U1)];
    await schreib(DATEI_A, a);
    const b = await lies(DATEI_B); b.version = 2;
    b.ansLabor = [Object.assign({ geaendert: U2.am, probe: { id: r2.id, nr: 2, projekt: '26.9999', ordner: PA }, texte: texte(r2) }, U2)];
    await schreib(DATEI_B, b);
    await schreib(LK_A, LKA); await schreib(LK_B, LKB);
    const vorUebergabe = await page.evaluate(() => __liste());
    const marken = async nr => (await zeile(nr).locator('.labor-marken').textContent()).replace(/\s+/g, ' ').trim();

    schritt('F15: Tag 14 nach der Übergabe – noch keine gelbe Zeile');
    await uhr('2026-12-17T10:00:00+01:00');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await marken(1), 'in LabelKit · Probe 8');
    assert.equal(await zeile(1).locator('.m-gelb').count(), 0, 'Tag 14: keine Zeile');
    assert.match(await zeile(1).textContent(), /beim Labor\s*keine Frist – nicht mehr im Regal/, 'Verhalten wie bisher');

    schritt('F15: Tag 15 – gelbe Zeile an Zeile und Karte, „LabelKit öffnen“');
    await uhr('2026-12-18T10:00:00+01:00');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await marken(1), 'in LabelKit · Probe 8 ' + TEXT_P8);
    assert.equal(await zeile(1).locator('.m-gelb').textContent(), TEXT_P8);
    // F6 auch mit langen Hinweisen: „Was“ und „Raum/Ort“ bleiben benutzbar
    for (const feld of ['was', 'ort']) assert.ok((await zeile(1).locator(`input[data-feld="${feld}"]`).evaluate(e => e.offsetWidth)) >= 140, feld + ' mit gelber Zeile zu schmal');
    await waehle(1);
    assert.deepEqual(await page.locator('#detail .labor-karte .meldung.gelb').allTextContents(), [TEXT_P8]);
    await page.click('#detail .labor-karte [data-aktion="labelkit-oeffnen"]');
    assert.equal(await page.evaluate(() => window.__geoeffnet.filter(x => x[1] === 'labelkit').map(x => x[0]).pop().replace(/^.*?#/, '#')), '#projekt=' + encodeURIComponent(PA));
    await bild('3-f15-tag15');

    schritt('F5: Teil in 26.9998, ein Laborauftrag, Etiketten gedruckt – nur die Frage, keine Zeile');
    assert.equal(await marken(2), 'Teil in LabelKit · Projekt 26.9998 · Probe 1 – Laborauftrag gespeichert? – Rest wartet auf den Bericht');
    assert.equal(await zeile(2).locator('.m-gelb').count(), 0, 'F5 bekommt die Zeile aus F15 nicht');
    await uhr('2027-03-10T10:00:00+01:00');
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await zeile(2).locator('.m-gelb').count(), 0, 'auch nach drei Monaten nicht');
    assert.equal(await zeile(1).locator('.m-gelb').textContent(), TEXT_P8, 'R1 weiter gelb');
    // Übersicht (rechnet aus dem Index): F5 mit Frage und ohne Zeile (Review 0.3.1)
    await gehe('');
    const ueb = (await page.textContent('main')).replace(/\s+/g, ' ');
    assert.match(ueb, /Teil in LabelKit · Projekt 26\.9998 · Probe 1 – Laborauftrag gespeichert\?/, 'Übersicht: F5-Text');
    assert.ok(!ueb.includes('im Projekt 26.9998 übernommen (P1)'), 'Übersicht: keine F15-Zeile für F5');
    // Nachauftrag in LabelKit (Auftrag 3 = P8) → beim Labor, Zeile weg
    const lk3 = JSON.parse(JSON.stringify(LKA)); lk3.asbestProben.find(p => p._nr === 8).auftrag = 'a3'; lk3.weitereAuftraege.push({ id: 'a3', am: '2027-03-10', von: 'Ka', proben: [8] }); lk3.auftragZaehler = 3;
    await schreib(LK_A, lk3);
    await gehe('projekt=' + encodeURIComponent(PA));
    assert.equal(await marken(1), 'beim Labor · Probe 8 · Auftrag 3');
    // gelesen wird nur: die Projektdateien sind seit dem Anlegen der Übergaben nicht geändert (der Stand wird nie gespeichert)
    const jetzt = await page.evaluate(() => __liste());
    assert.equal(jetzt[DATEI_A], vorUebergabe[DATEI_A], 'LagerKit-Datei 26.9999 unverändert'); assert.equal(jetzt[DATEI_B], vorUebergabe[DATEI_B], 'LagerKit-Datei 26.9998 unverändert');

    /* ---------- Nur eigene Dateien ---------- */
    schritt('Nur eigene Dateien');
    await gehe(''); await ruhig();
    const nachher = await page.evaluate(() => __liste());
    const eigen = p => p.startsWith('_LagerKit/') || /^[^/]+\/_Spektron\/LagerKit\//.test(p) || /^[^/]+\/_Spektron\/(LagerKit\/)?$/.test(p) || /^[^/]+\/_Spektron\/BITTE NICHT ANFASSEN\.txt$/.test(p);
    const geaendert = Object.keys(Object.assign({}, vorher, nachher)).filter(p => vorher[p] !== nachher[p]);
    const testDateien = [LK_A, LK_B, PA + '/_Spektron/LabelKit/', PB + '/_Spektron/LabelKit/'];
    assert.deepEqual(geaendert.filter(p => !eigen(p) && !testDateien.includes(p)), [], 'nur _LagerKit und _Spektron/LagerKit');
    assert.deepEqual(fehler, [], 'keine Konsolenfehler');
    console.log('Browser 0.3.1: alle Schritte grün');
  } catch (e) { await bild('fehler'); console.error(e); console.error('Fehler im Browser:', fehler); process.exitCode = 1; }
  finally { await browser.close(); server.close(); }
})();
