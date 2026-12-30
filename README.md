# LagerKit (Spektron)

**Rückstellproben im Büro: was, woher, bis wann – und was weg kann.** Jede Rückstellprobe bekommt ein Etikett mit QR-Code auf dem
LabelKit-Bogen, ein Ablaufdatum und einen festen Regalplatz. Die Lager-Übersicht zeigt, was fällig ist; „Fällige einsammeln“ führt
einmal am Regal entlang. Läuft im Browser (Edge/Chrome), ohne Server, ohne Netz. Büro-Werkzeug wie LexiKit: SPEKTRON-LOOK v1, keine Leiste.

Adresse: `https://kaspersebastian83-dot.github.io/Lagerkit/` (GitHub Pages muss für dieses Repo eingeschaltet sein). Gleiche Adresse wie
die anderen Apps → LagerKit nimmt den Archivordner, den die Projektzentrale gewählt hat (Browser-Speicher `mosaik-suite`, Schlüssel
`archiv`, nur gelesen; eine eigene Wahl steht unter `lagerkit-archiv`). Aus der Projektzentrale: `#projekt=<Ordnername>`.

Plan und Entscheidungen: Projekt-Docs `claude/lagerkit-plan.md` (Abschnitt „Entscheidungen Basti (21.11.2026)“ gilt), Mock-up
„LagerKit – Mock-up“, Stand: `claude/lagerkit-stand.md`.

## 0.6.0 (30.12.2026) – Zweizeiliger Ort, Nachlesen, Datum in der Zukunft

Drei Vorschläge aus dem Durchgang 0.5.3 (Auftrag Dr. S). Dateiformate unverändert.

- Etikett: Raum/Ort (bzw. „gefunden: …“) läuft über zwei Zeilen. Nur mit Attributen und dem zweizeiligen Hinweis „Asbest nachgewiesen“ zusammen bleibt es bei einer Zeile – der Hinweis geht vor. Was trotzdem nicht passt, meldet wie bisher der Druckdialog. Schon gedruckte Etiketten bleiben gültig.
- Regalplätze und Einstellungen werden nachgelesen, wenn das Fenster wieder nach vorn kommt, bei „Neu einlesen“ und beim Scan eines unbekannten Regalplatz- oder Blanko-Codes. Angefangene Eingaben bleiben stehen; ist die Datei gerade nicht lesbar, gilt der bisherige Stand.
- Projektordner werden beim Öffnen der Projektwahl, bei „Ans Labor geben“, im Aufräumtag und beim Scan einer unbekannten R-Nummer nachgelesen.
- Probenahme in der Zukunft: Hinweis über der Tabelle, am Datumsfeld (Geführte Eingabe, Vorbelegung, Aufräumtag, Blanko „Herkunft unklar“) und im Druckdialog. Nur ein Hinweis, nichts wird gesperrt.

## 0.5.3 (30.12.2026) – Durchgang: Fehler behoben

Einmal durch alle Ansichten, Dialoge und Ausdrucke geklickt (Auftrag Dr. S). Dateiformate und Bedienwege unverändert.

- Dialoge: Enter im Eingabefeld = Hauptknopf (vorher „Abbrechen“, die Eingabe war weg); Projektwahl: Enter öffnet den einzigen Treffer. Hinweise liegen über dem offenen Dialog.
- Projekt öffnen: Es erscheint nur das zuletzt gewählte Projekt; Lesefehler führen mit Hinweis zurück zur Übersicht.
- Nachlesen der Übersicht: Eine Änderung während des Lesens (z. B. „entsorgt“) wird nicht mehr vom älteren Stand überschrieben. Vormerkungen nicht mehr fälliger Proben fallen mit Hinweis weg; Aufgeklapptes bleibt offen.
- Aufräumtag: nicht gespeicherte Zeilen bleiben stehen, Doppelklick zählt einmal, Fehler nennen die richtige Zeile.
- Erfassen: Datum erst mit vierstelligem Jahr (zweistellig beim Verlassen des Felds); Auswahlliste bleibt beim ersten Klick offen; eine nur vorbelegte leere Probe lässt sich löschen und bleibt nach „Beenden“ nicht liegen; doppelt vergebene feste Nummern werden gemeldet; „Verlängern“ nur nach hinten.
- „Nicht gefunden“ endet beim Einräumen und beim Umbuchen in der Inventur (Ereignis `gefunden`).
- Scanner: Auswahllisten springen nach dem Scan auf den alten Wert zurück.
- Kleines: Mehrzahl („Plätze“, „1 Probe liegt hier“), gesperrte Knöpfe sind blass, Enter bei Regalplätzen, „Projekt öffnen“ in der Karte einer zugeordneten U-Probe, Schritte am Handy brechen um.

## 0.5.2 (28.12.2026) – Asbestgehalt „0 %“ ist kein Nachweis

Entscheidung Dr. S: Steht im Prüfbericht als Asbestgehalt „0 %“, gilt die Probe als „kein Asbest nachgewiesen“ – jetzt in allen Spektron-Apps gleich. Nennt der Prüfbericht eine Asbestart (z. B. Chrysotil), bleibt es „nachgewiesen“.
Test: `node tests/kern.cjs`.

## 0.5.1 (15.12.2026) – eigene Asbest-Nummern A1, A2 …

LabelKit (ab 5.12.0) kann die Asbestproben eines Projekts in einem eigenen Kreis führen (`asbestNummern: "A"` oben in der Datei, Aufträge mit
`asbest: […]`). LagerKit zeigt sie dann als „Probe A1“ (Label `A1`), sortiert P vor A und erkennt ResultKit-Labels `A1`. `laborauftraege.js`
byte-gleich mit Projektzentrale 1.69.1. Eine schon als „P1“ übernommene Rückstellprobe heißt nach dem Öffnen „A1“, Labor-Texte nennen „Probe A1“. Tests: `node tests/kern-asbest-a.cjs`, `node tests/browser-051.cjs`. Ohne das Feld alles wie bisher.

## 0.5.0 (09.12.2026) – Aussehen wie LabelKit

Wunsch Dr. S: LabelKit in LagerKit wiedererkennen. Aufbau, Größen und Bausteine wie LabelKit 5.x, dazu auf Entscheidung Dr. S
(09.12.2026) auch das **Blau von LabelKit** (#5469b8, auch Symbol und Manifest; `tests/dateien.cjs` lässt diese eine doppelte Farbe zu).
Grün bleibt nur für die Lager-Angaben („Aufbewahren bis“, „Regalplatz“, „neue Proben: Regalplatz …“, Block „Lager“):

- **Kopfband** dunkel wie die Spektron-Leiste in LabelKit: „Alle Projekte“ und „Lager-Übersicht“ als Symbol, Marke „LagerKit“, das Projekt groß
  (darunter die Ortstermine), „Du bist“ rechts.
- **Kacheln** der Probenarten wie LabelKit: eine Zeile, grüne Zahl „n erfasst“, gelb „n unvollständig“, blauer Rand sobald es Proben gibt.
- **Artkarte**: Titel und Reihenfolge in einer Zeile, Hilfe „📘 Probenbezeichnung“ (AidKit), Frist darunter klein; Tabelle mit Rahmen,
  Kopf ohne Großbuchstaben, ruhige Felder (Rahmen erst beim Überfahren), gewählte Zeile mit Balken links.
- **Fußleiste** wie LabelKit („••• Mehr …“). Bis 1440 px schmalere Ränder, weil LagerKit zwei Lager-Spalten mehr hat.
- Bedienung, Dateien und Tests unverändert (nur der Kopf ist jetzt zweizeilig: Tests lesen Projekt und Ortstermine getrennt).

## 0.4.0 (09.12.2026) – Erfassen wie LabelKit

Wunsch Dr. S: Rückstellproben so anlegen wie Proben in LabelKit, nur mit den Lagerangaben dazu. Vorschlag mit Mockups (Variante A,
„voller Klon“) am 09.12.2026 gewählt; Unterlagen im Projektordner `lagerkit-erfassung/`. Datenformat, Nummern, Codes, Etiketten,
Frist-Regel, Schreibweg und „Ans Labor geben“ bleiben, wie sie sind.

- **Kacheln je Probenart wie in LabelKit:** PAK-Wischproben, Chlorid-Wischproben, Asbestproben, Brandgeruch, Sonstige Proben – je Kachel
  dieselben Spalten, Auswahllisten und dieselbe Reihenfolge wie LabelKit 5.9.0 (PAK/Chlorid: Raum/Ort · Beaufschlagung · Oberflächenart ·
  cm²; Asbest: Raum/Ort · Bauteil/Material · Bindung · Zustand · Matrix; Brandgeruch: Probenbeschreibung · Raum/Ort; Sonstige: Was ·
  Raum/Ort · Art wie bisher). Dazu „+ Probe“, „+ 5“, „Vorbelegung …“ und die gestrichelte Kachel „+ Aus Laborproben übernehmen …“.
  Oben „Welche Rückstellproben hast du genommen?“ mit den Schritten ① Proben erfassen ② Etiketten drucken ③ Einräumen.
- **Lager hinten, grün:** „Aufbewahren bis“ und „Regalplatz“ in jeder Zeile; Behälter, Notiz, „Asbest / schadstoffhaltig (Verdacht)“,
  Kopieren, Verlängern, Sperren, Ans Labor geben und Verlauf in der Karte unter der Liste (Klick auf die Zeile).
- **Für alle Proben gleich:** Haben alle Proben einer Kachel dieselbe Probenahme bzw. „Von“, stehen sie oben statt in der Liste
  („Spalten zeigen“ holt sie zurück) – wie in LabelKit. Dort auch, auf welchen Regalplatz und in welchen Behälter neue Proben kommen.
- **Vorbelegung …:** Anzahl, Probenahme, Von, Regalplatz, Behälter und je Kachel cm² (Wischproben), Matrix (Asbest) bzw. Art (Sonstige);
  „Leere Angaben ergänzen“ füllt nur Leeres bei Proben ohne feste Nummer. Gilt für „+ Probe“ und die Geführte Eingabe, solange das Projekt offen ist.
- **Geführte Eingabe** (Strg+Shift+E oder „Mehr …“; im leeren Zustand großer Knopf): eine Probe je Schritt, gleiche Felder wie die Zeile,
  darunter der Block „Lager“ (Regalplatz, Behälter, Aufbewahren bis, Notiz, Verdacht). Enter = weiter (nach der letzten eine neue Probe),
  „← Zurück“, Esc/„Beenden“ = Ende – eine dabei angelegte, ganz leere Probe ist dann wieder weg. Strg+Enter = neue Probe.
- **Daten:** Was, Attribute und Art werden aus den Feldern gebildet – mit derselben Regel wie „Aus Laborproben übernehmen“ (PAK:
  „Wischprobe (Doppel) PAK“, „verrußt, Aufsicht“; Asbest: Bauteil, „Bindung, Zustand“, Materialprobe; Brandgeruch: „Brandgeruch-Probe ·
  …“) und weiter geschrieben. Etikett, Übersicht, Index, Projektzentrale und LabelKit „Aus LagerKit übernehmen“ lesen nur diese und
  bleiben unverändert. Die Felder selbst stehen zusätzlich in `erfassung` an der Probe (`{ art: "pak"|"chlorid"|"asbest"|"brandgeruch",
  beaufschlagung, oberflaeche, cm2 | bauteil, bindung, zustand, matrix | beschreibung }`). Die Projektdatei bleibt **Fassung 1**.
- **Bisherige Proben** (ohne `erfassung`) stehen unter „Sonstige Proben“, aus LabelKit übernommene unter ihrer LabelKit-Art (mit den
  Texten, ohne Einzelfelder). Öffnen schreibt nichts um. Neu übernommene Laborproben bekommen die Einzelfelder aus LabelKit zum Anzeigen
  (die Texte kommen weiter aus LabelKit und werden dort geändert). Eine Sonstige Probe wird geschrieben wie mit 0.3.1.
- **PC mit 0.3.1 im selben Büro:** öffnet die Datei normal; ändert er eine Probe aus einer Kachel (z. B. Regalplatz), bleiben die
  Einzelfelder stehen (getestet mit dem unveränderten 0.3.1-Kern, `tests/alt/kern-0.3.1.js`, und im Browser mit 0.3.1 aus git). Er zeigt
  sie in seiner alten Liste mit Was/Raum/Ort/Art; ändert er dort „Was“, gilt bei 0.4.0 wieder die Regel aus den Feldern, sobald dort ein
  Feld geändert wird. „Ganz leer“ ist eine Kachel-Probe für 0.3.1 nie (er löscht nichts). Trotzdem bitte überall neu laden.
- „+ Rückstellprobe“ heißt jetzt „+ Probe“ und legt in der gewählten Kachel an. Kopieren steht in der Karte (nicht in der Zeile, damit
  die Liste bei 1366 px ohne seitliches Schieben passt).

## 0.3.1 (03.12.2026) – Fehlersuche Dezember, Lauf 1 (F2, F5, F6, F15)

Befunde und Entscheidungen: Projekt-Doc `claude/spektron-bugrun-2026-12-1-feld-befunde.md` (Entscheidungen 2, 5 und 8, Basti 03.12.2026).
Datenformate, Nummern, Codes, Etiketten, Frist-Regel und Schreibweg bleiben, wie sie sind.

- **Mehrere Ortstermine (F2):** Eine neue Rückstellprobe bekommt als Probenahme dieselbe Vorbelegung wie in LabelKit: bei mehreren
  Ortsterminen der neueste bis heute (ein Termin in der Zukunft zählt noch nicht), sonst der eine Termin, sonst bleibt das Feld leer (wie
  bisher). Oben steht „Ortstermine 18.11.2026 · 27.11.2026“ statt nur Termin 1. Gelesen werden die Termine mit `ortstermine.js` der
  Projektzentrale (byte-gleich kopiert wie in FotoKit, PlanKit und BerichtKit; Vergleich in `tests/dateien.cjs`, in der CI Pflicht).
  Nur der Vorschlag ändert sich – vorhandene Proben behalten ihr Datum, nichts wird umgeschrieben. Ein Projekt mit einem Termin und
  ohne Übergabe sieht aus und speichert wie mit 0.3.0 (im Browsertest gegen 0.3.0 aus git verglichen).
- **„Laborauftrag gespeichert?“ (F5, Entscheidung 5: nur Text):** Wurde die Nummer einer übernommenen Probe durch Etiketten fest (nicht
  bei einer Übergabe) und hat das Projekt nur einen Laborauftrag, kann LagerKit nicht erkennen, ob sie schon beim Labor ist. Dann steht
  „in LabelKit · Probe 1 – Laborauftrag gespeichert?“. Verhalten wie bisher (nicht im Regal bzw. Rest wartet, nicht fällig); die
  Laborübergabe-Dateien liest LagerKit dafür nicht. Damit Übersicht, Regalplatz, Einsammeln und Inventur (sie rechnen aus der
  Übersichtsdatei `_LagerKit/Index.json`) dasselbe zeigen, steht dort am Übergabe-Eintrag zusätzlich `vielleichtLabor: true` – nur
  in diesem Fall, sonst ist der Index unverändert; die Projektzentrale liest das Feld nicht.
- **Probenliste bei 1366 px (F6):** Regalplatz und Art sind so breit wie ihre längste Auswahl (höchstens 210 px – ein sehr langer
  Platzname wird dann gekürzt), „Von“ ist breiter; „Was“ und „Raum/Ort“ geben dafür etwas ab, bleiben aber mindestens 130 px breit
  (auch mit offener Seitenleiste „Aus Laborproben übernehmen“; dann lässt sich die Liste wie bisher seitlich schieben). Lange Hinweise
  zur Übergabe brechen in ihrer Spalte um. Geprüft bei 1366 × 768 und 1920 × 1080.
- **„in LabelKit“ ohne Ende (F15, Entscheidung 8):** Steht eine Übergabe (ganz oder Teil) länger als 14 Tage – gezählt ab dem Tag der
  Übergabe – „in LabelKit“, kommt eine gelbe Zeile: „seit 03.12.2026 in LabelKit übernommen (P8), aber noch kein Laborauftrag –
  Nachauftrag in LabelKit anlegen oder dort stornieren“, in der Karte mit „LabelKit öffnen“. Eine Zahl an einer Stelle
  (`LABOR_LK_TAGE`, neben `LABOR_OFFEN_TAGE`). Keine Sperre, kein neues Feld, der Stand wird weiter nie gespeichert. Nicht bei „soll
  ans Labor“, „beim Labor“, „Ergebnis da“, „storniert“ – und **nie im Fall F5**: Dort kann die Probe schon mit Auftrag 1 beim Labor sein,
  die Zeile wäre ein falscher Alarm; stattdessen fragt der Text. Gibt es im Projekt festgehaltene Aufträge (ab dem zweiten), ist eine
  übernommene Probe ohne Auftragskennung sicher noch nicht beim Labor – dann kommt die Zeile auch, wenn Etiketten gedruckt sind.
  **Grenze:** Projekt mit nur einem Laborauftrag, Etiketten gedruckt, Laborauftrag aber vergessen → nur die Frage im Text, keine Zeile
  (das zu unterscheiden ginge nur über die Laborübergabe-Dateien, Entscheidung 5).

## 0.3.0 (29.11.2026) – Ans Labor geben

Plan: Projekt-Doc `claude/lagerkit-0.3.0-plan.md` (Entscheidungen L1–L10, freigegeben 29.11.2026). Gehört zu LabelKit 5.6.0
„Aus LagerKit übernehmen“ (gleicher Zweig `ans-labor-geben`); **LabelKit zuerst mergen, direkt danach LagerKit** (L10).

- **Ans Labor geben …** an Zeile und Karte: „Ganz ans Labor“ oder „Teil ans Labor, Rest bleibt“ (keine Vorwahl), „in diesem Projekt“
  (vorgewählt) oder „in einem anderen Projekt …“ (nur Spektron-Projekte ab 26.0560, deren Ordner es gibt, L7), „Untersuchen auf …“,
  Alter („genommen 12.08.2026 · 3 Monate alt“), Satz zum Etikett, „Du bist“. Nicht bei entsorgt, storniert, „nicht gefunden“, Herkunft
  unklar und solange eine Übergabe offen ist; nach „ganz“ keine weitere. Gesperrt darf (die Sperre bleibt). Danach „LabelKit öffnen“
  mit `#projekt=<Ordner>&lager=<id>`. Die R-Nummer wird dabei fest (sie steht dann in LabelKit).
- **Schreiben:** erst an der Probe, bei einem anderen Projekt danach der Briefkasten dort (`<Ziel>/_Spektron/LagerKit/<ZielNr>_Lager.json`,
  sicheres Schreiben; die Probe zieht nie um). Klappt das zweite nicht: gelbe Zeile „noch nicht im Projekt … angekommen“ + „noch einmal“.
- **Stände** (nie gespeichert, jedes Mal aus LabelKit und ResultKit gelesen – auch im Zielprojekt, nur für Projekte mit Übergabe):
  soll ans Labor · in LabelKit · beim Labor (gültige Auftragskennung über `laborauftraege.js`; ohne festgehaltene Aufträge die bei einer
  Übergabe fest gewordene Nummer) · Ergebnis da (`_Ergebnisse.json` mit Werten) · storniert · Stand unbekannt (wie offen, gelb) ·
  zweimal übernommen (gelb). „Ganz“ wirkt erst nach der Übernahme (L4): bis dahin bleibt die Probe auf ihrem Platz und ist nie fällig;
  danach zählt sie als „beim Labor“ (nicht im Regal, nicht in der Inventur erwartet). Offen länger als 7 Tage → gelb.
- **Rest wartet (L2):** Solange ein Teil offen, in LabelKit, beim Labor ist oder ein Ergebnis hat und seit dem Tag der Übergabe ans Labor
  keine Mitteilung ans Büro ging (eigenes bzw. Zielprojekt; erst ab dem Tag danach), ist der Rest nicht fällig und nicht auf der
  Einsammel-Liste. Nach 6 Monaten (eine Konstante) gelb – ein Mensch entscheidet.
- **Frist bei anderem Projekt (L1):** zusätzlich die Übergabe ans Büro im Zielprojekt – das spätere Datum gilt; von Hand geht vor.
- **Zurücknehmen (L8)** mit Name und Grund, nur solange LabelKit nicht übernommen hat (frisch gelesen); danach nur über Stornieren in
  LabelKit. In LabelKit storniert (ganz): „liegt die Probe wieder im Regal?“ → zurück auf den Platz / als entsorgt eintragen.
- **Einsammeln, Scan, Eintragen, Inventur** kennen die Stände (beim Eintragen frisch gelesen); Inventur-Fall „beim Labor – liegt aber
  hier“ mit „Übergabe prüfen …“ (nichts ändert sich von selbst). „Aus Laborproben übernehmen“ graut Proben aus dem Lager aus.
- **Fassung 2 (L3):** Eine Projektdatei mit Übergabe (oben oder an einer Probe) wird als `version: 2` geschrieben – ein LagerKit-0.2.0-
  Fenster öffnet sie nur zum Ansehen und kann dort nichts entsorgen. Ohne Übergabe bleibt sie `version: 1` und byte-gleich wie 0.2.0.
  Index, Einstellungen, Ohne-Projekt, Inventur und Beleg bleiben Fassung 1. **Bitte LagerKit überall neu laden.**
- Index: je Probe mit Übergabe `labor: { art, stand, probe, auftrag, projekt, imRegal, haelt, wartet, eintraege }` (nur Anzeige).
- „📘 Handbuch“ unter „Mehr …“ → `../aidkit/#app-lagerkit`.
- **Nach dem unabhängigen Review:** zurückgenommen, aber in LabelKit doch übernommen (Rennen) → gelb „bitte klären“, die Probe wird
  bis dahin nicht entsorgt und nicht noch einmal übergeben; vor dem Anlegen einer Übergabe wird die Projektdatei frisch gelesen (zwei PCs
  → keine zweite „ganz“); scheitert das Speichern, bleibt die Übergabe stehen und LagerKit versucht weiter (kein Zurückdrehen); Was, Ort,
  Attribute und Probenahme sind fest, solange die Übergabe offen ist; „Nein, entsorgt“ nach Storno und „nicht gefunden“ in der Inventur
  prüfen den Stand frisch; ins Zielprojekt wird nur geschrieben, wenn dessen LagerKit-Datei zu diesem Projekt gehört; die Übersicht wird
  beim Zurückkommen nur geschrieben, wenn sich ein Stand geändert hat.
- **Bekannt:** Ein 0.2.0-Fenster, das die Übersicht neu schreibt, lässt die Labor-Stände dort weg, bis ein 0.3.0-Fenster das Projekt
  wieder öffnet (nur Anzeige in Übersicht/Projektzentrale; an den Proben geht nichts verloren). Deshalb überall neu laden.

## 0.2.0 (21.11.2026) – Inventur, Blanko-Etiketten, Entsorgungsliste mit „wohin“

Plan: Projekt-Doc `claude/lagerkit-0.2.0-plan.md`, Teil „0.2.0 – nur LagerKit“ (F1–F6). „Ans Labor geben“ kommt mit 0.3.0.

- **Inventur** (F1, F2): „Mehr … › Inventur …“ oder auf einem Regalplatz „🔍 Diesen Platz prüfen“ (neben „Proben hier einräumen“). Platz-Code
  scannen → alle Proben darauf scannen → „Platz fertig“; mehrere Plätze in einem Durchgang. Die Leiste heißt **„Prüfen: …“ und ist lila**
  (Einräumen: „Einräumen auf …“, grün). **Beim Prüfen bucht ein Scan nie um** – auch „Platz fertig“ ändert keine Probe. Ergebnis je Platz:
  ✓ da · fehlt (→ „als nicht gefunden eintragen“) · woanders gebucht (→ „hierher umbuchen“) · als entsorgt eingetragen (→ „doch da – Eintrag
  zurücknehmen“) · unbekannter Code (freies Blanko-Etikett → „Neue Rückstellprobe mit diesem Etikett …“); war eine Probe „nicht gefunden“
  eingetragen und liegt da → „wieder gefunden – eintragen“. Jede Korrektur ist ein Klick mit „Du bist“. Vor „Platz fertig“ liest LagerKit
  die betroffenen Projekte frisch. Gespeichert in `_LagerKit\Inventuren\<JJJJ-MM-TT>_<Kürzel>.json` (eine Prüfung je Platz, mit den
  Korrekturen), druckbar (Durchgang und frühere Inventuren). Übersicht: je Regalplatz „zuletzt geprüft MM/JJJJ“.
- **Erinnerung nach drei Monaten** (F2): ruhige gelbe Zeile „Inventur fällig: … – Regal durchgehen →“, wenn ein benutzter Platz zuletzt
  vor mehr als drei Monaten geprüft wurde – oder nie, und seine erste Probe liegt seit drei Monaten dort („seit“ = letzte Umbuchung auf den
  Platz, sonst Erfassen). Sperrt nichts, springt nicht auf; „später“ blendet sie an diesem PC zwei Wochen aus (`localStorage`).
- **Blanko-Etiketten** (F3, F4): „Mehr … › Blanko-Etiketten drucken …“ – n Etiketten mit Startfeld; schwarzer Balken „RÜCKSTELLPROBE · NICHT
  ANS LABOR“ + Code, QR (18 mm wie sonst) mit `LKB0001` …, Klarschrift, drei Schreiblinien „Projekt / Was / Datum“ (je ca. 9 mm), Absender.
  **Erst reservieren, dann drucken:** Der Bereich kommt mit dem sicheren Schreiben in `_LagerKit\Einstellungen.json` (`blankoBereiche`), wird
  nach dem Zurücklesen und noch einmal kurz danach geprüft; überschneidet er sich mit dem eines anderen PCs, weichen beide auf den nächsten
  freien Bereich aus (verworfene bleiben stehen). Ein reservierter Bereich kommt nie wieder, auch nicht nach abgebrochenem Druck; jeder PC
  merkt sich außerdem seine höchste Nummer. Das Druckfenster öffnet sich beim Klick und wird erst nach bestandener Prüfung gefüllt.
- **Freies Blanko-Etikett scannen** → „Neue Rückstellprobe mit diesem Etikett“: in dieses Projekt / Projekt wählen … (neue Zeile mit der
  nächsten R-Nummer, wie gewohnt ausfüllen) oder „Herkunft unklar …“ (U-Probe). Der Code steht in `codes` der Probe (`art: "blanko"`), die
  R-Nummer bleibt die Bezeichnung. Vergeben wird jeder Code genau einmal: Zuordnung in `Einstellungen.json` (`blankoZuordnung`, id = Code),
  mit dem sicheren Schreiben und einer zweiten Prüfung; ist er schon vergeben, öffnet der Scan diese Probe. Scan, Suche, Inventur und
  „Fällige einsammeln“ finden die Probe über beide Codes (Index `blanko`, sonst die Zuordnung). Eine U-Probe nimmt ihren Blanko-Code beim
  Zuordnen ins Projekt mit. Ein LagerKit-Etikett ist danach freiwillig. Eine Probe mit Blanko-Code ist nie „ganz leer“ (stornieren statt löschen).
- **Entsorgungsliste** (F5, F6): beim Einsammeln je Probe freiwillig „wohin“ (Restmüll · Gefährlicher Abfall / Entsorger · Asbestabfall ·
  zurück an Auftraggeber · Sonstiges mit Freitext), bei „Asbest nachgewiesen“ vorbelegt „Asbestabfall“, „Für alle markierten: …“; Spalte
  „wohin“ auch auf der gedruckten Liste. „wohin“ steht im Ereignis `entsorgt` und in `wohin` der Probe. Jedes „Eintragen“ legt einen
  **festen Beleg** ab: `_LagerKit\Entsorgungslisten\<JJJJ-MM-TT>_<Kürzel>_<lfd>.json` mit genau dem, was die Liste zeigte (wer, wann, je
  Probe Projekt, Nr., Was, Ort, Platz, entsorgt / nicht gefunden / behalten (verlängert bis …) / gesperrt / offen, wohin, Hinweise, ob
  eingetragen). Nächste freie laufende Nummer, eine vorhandene Datei wird nie überschrieben, danach nie geändert. „Entsorgt“ in der Übersicht
  zeigt „Liste vom … · Kürzel · n Proben“; Klick zeigt sie, „Drucken“ druckt sie. Kein PDF-Schreiber – PDF über „Als PDF speichern“ im Druckdialog.
- Kürzel in Dateinamen nur mit Buchstaben und Ziffern („Dr. Ka“ → `DrKa`).

### 0.1.0-PCs im selben Büro

Projektdatei bleibt Fassung 1. Ein PC mit 0.1.0 verliert beim Zusammenführen nichts (getestet mit dem unveränderten 0.1.0-Kern,
`tests/alt/kern-0.1.0.js`): `codes`, `wohin`, Ereignisse mit `wohin`/`bei`, Umbuchungen aus der Inventur, `blankoBereiche` und
`blankoZuordnung` in den Einstellungen bleiben. Was ein 0.1.0-PC nicht kann: LKB-Codes scannen (gilt dort als „kein Code“), „wohin“ und
Belege beim Einsammeln; schreibt er den Index, fehlen darin Blanko-Code und „seit“, bis ein 0.2.0-PC das Projekt wieder liest (beim Start
im Hintergrund) – der Scan findet die Probe über die Zuordnung trotzdem. Eine Zeile, die nur einen Blanko-Code hat, könnte er als „leer“
löschen. Darum alle PCs bald auf 0.2.0 (Seite neu laden).

## 0.1.0 (21.11.2026) – erste Fassung

- **Lager-Übersicht** (Start ohne Projekt): Kacheln je Regalplatz (Anzahl, fällig; Klick filtert), Suche (Projektnr., Ort, Was – oder
  „26.0612 R2“ wie ein Scan), Filter Kürzel/Art, „Fällig – kann weg“, „Wird in den nächsten 30 Tagen fällig“, zugeklappt „Im Lager“ (nach
  Regalplatz), „Herkunft unklar“, „Entsorgt“. Liest `_LagerKit\Index.json`; „Neu einlesen“ baut ihn aus den Projektdateien neu.
- **Im Projekt erfassen**: R1, R2 … mit Was, Raum/Ort, Oberfläche/Attribute, Art, Behälter, Probenahme (vorbelegt: Ortstermin aus
  `_Projekt.json`), Genommen von (vorbelegt: Kürzel aus dem Ordnernamen), Aufbewahren bis, Regalplatz, Notiz, „Asbest / schadstoffhaltig
  (Verdacht)“. Pflicht gelb; ohne Pflichtangaben kein Etikett. **„Aus Laborproben übernehmen …“**: nicht stornierte LabelKit-Proben
  anhaken → „R2 · Rest von Probe 7“, Texte schreibgeschützt („in LabelKit ändern“), schon übernommene ausgegraut. Speichert von selbst.
- **Nummern wie LabelKit**: fest beim ersten Druck, danach stornieren statt löschen (mit Name), eine Nummer kommt nie wieder, eine ganz
  leere Zeile darf weg. Zählung je Projekt; eine R-Nummer heißt nie „Probe“.
- **Etikett**: A4, 2 × 6 à 97 × 42,3 mm, Startfeld für angebrochene Bögen, nur schwarz. Schwarzer Balken „RÜCKSTELLPROBE · NICHT ANS
  LABOR“ + Projektnr. (als SVG – druckt auch ohne „Hintergrundgrafiken“), QR 18 × 18 mm (Version 1, Fehlerkorrektur M, Ruhezone) mit
  Klarschrift, große R-Nummer, Was, Raum/Ort, Attribute, „genommen … · Kürzel“ (ggf. „Rest von Probe n“), Asbest-Zeile, gerahmt
  „Aufbewahren bis mind. TT.MM.JJJJ · Regalplatz“, Absenderzeile wie LabelKit. Text nicht kleiner als bei LabelKit (≥ 8 pt); was nicht
  passt, wird gekürzt und im Druckschritt gelb genannt. „Etikett aufs Gefäß, nie auf den Deckel“ im Druckschritt und in der Kurzanleitung.
- **Frist** (Plan E6, Entscheidung 21.11.2026): 3 Monate ab Übergabe des Berichts, bis Monatsende. Übergabe = **„Ans Büro übergeben“ in der
  Projektzentrale** (BüroKit-Aufgabe „Gutachten“ in `_Spektron/Buero/aufgaben/`, Zeitpunkt `erstellt`); bei mehreren Mitteilungen die
  zuletzt übergebene; aus der Liste genommen („geloescht“, auch frühere Übergaben „withdraw“; künftig „zurueck“) zählt nicht. Ohne
  Bericht: vorläufig Probenahme + 3 Monate – fällig so mit dem gelben Hinweis „kein Bericht übergeben – bitte prüfen“ (keine Sperre). Der
  Bericht schiebt nur nach hinten. Von Hand gesetztes Datum / Verlängerung (Name + Grund) gilt vor der Regel. Das spätere Tor
  „Fertigstellen & ans Büro übergeben“ legt dieselbe Aufgabe an – LagerKit muss dann nichts ändern.
- **Verlängern / Nicht entsorgen / Platz ändern**: mit „Du bist“ und Pflicht-Grund; Sperre aufheben ebenso; alles im Verlauf. Danach
  „Etikett neu drucken“ angeboten, wenn sich etwas geändert hat, das auf dem Etikett steht.
- **Fällige einsammeln**: nach Regalplatz, als Entsorgungsliste druckbar; je Probe „entsorgt“ · „nicht gefunden“ · „behalten (verlängern …)“;
  gesperrte nicht abhakbar; „Eintragen“ schreibt Name und Datum (frisch geprüft: inzwischen gesperrt oder nicht mehr fällig → nichts).
  Nichts wird gelöscht; Entsorgtes bleibt grau im Projekt und unter „Entsorgt“ („Doch nicht entsorgt …“ mit Name und Grund).
- **Asbest nachgewiesen** aus ResultKits `_Ergebnisse.json` für die verknüpfte Laborprobe (gleiche Regel wie ResultKit `asbestBefund`):
  leicht rote Marke in Listen, auf Etikett und Entsorgungsliste. Keine Werte, keine Grenzwerte.
- **Herkunft unklar** (U1, U2 … in `_LagerKit\Ohne-Projekt.json`) und **Aufräumtag** (Schnellerfassung platzweise, Datum „unbekannt“ →
  Frist ab heute, „nachträglich erfasst“, alle Etiketten in einem Druck). U-Probe → Projekt: nächste R-Nummer dort, U-Code bleibt im Verlauf.
- **Scannen** (USB-Handscanner, 2D, Tastatur-Modus): Code nur Buchstaben und Ziffern (`LK260612R002`, `LKU0002`, `LKP0001`), damit US- und
  DE-Layout dasselbe tippen; das Muster wird auch in verstümmelter Eingabe gefunden (Groß/klein, Zeichen davor/danach). Scan = schnelle
  Zeichenfolge mit Enter; landet er in einem Textfeld, nimmt LagerKit die Zeichen dort wieder heraus. Übersicht/Projekt: öffnet die Probe.
  „Fällige einsammeln“: merkt „entsorgt“ vor (Ton, rückgängig); nicht fällig / gesperrt / unbekannt → Meldung, nichts vorgemerkt.
  **Regalplatz-Codes** (`LKP0001` …, „Platz-Etiketten drucken“): Scan zeigt, was dort liegt; nur mit „Proben hier einräumen“ (Leiste mit
  „Fertig“) verschiebt ein Proben-Scan die Probe dorthin (Name, rückgängig). Im Erfassen füllt ein Platz-Scan den Regalplatz der Zeile.
- **Mehr …**: Regalplätze (anlegen, umbenennen, „nicht mehr benutzt“ – nie löschen; Platz-Etiketten), Aufräumtag, Standardfrist, Index neu
  aufbauen, Kurzanleitung, Über/Version.

## Dateien – LagerKit schreibt nur hier

- `<Projekt>/_Spektron/LagerKit/<Nr>_Lager.json` – die Wahrheit, mit datierten Sicherungen in `_Spektron/LagerKit/_Sicherungen/`
  (eine je Tag vor dem ersten Schreiben). Projekte vor 26.0560: LagerKit legt dort nur `_Spektron/LagerKit` an, sonst nichts.
  (Bei Spektron-Projekten ergänzt `spektron-ordner.js` wie in jeder App die Hinweisdatei in `_Spektron`, falls sie fehlt.)
- Archivordner `_LagerKit\`: `Index.json` (Zwischenspeicher, jederzeit neu aufbaubar; unlesbar → wird neu geschrieben),
  `Ohne-Projekt.json`, `Einstellungen.json` (Standardfrist, Regalplätze; ab 0.2.0 `blankoBereiche`, `blankoZuordnung`),
  ab 0.2.0 `Inventuren\<JJJJ-MM-TT>_<Kürzel>.json` und `Entsorgungslisten\<JJJJ-MM-TT>_<Kürzel>_<lfd>.json` (feste Belege, nie geändert).
  Den Ordner legt LagerKit nach einem Klick an.
- Gemeinsame Dateien wie LexiKit 0.4.0: neu lesen, zusammenführen (nach id; nur die selbst geänderten Felder, Verlaufslisten werden
  vereinigt), schreiben, nach 1,5 s zurücklesen und prüfen, sonst bis zu viermal; eine unlesbare oder neuere Datei wird nie überschrieben.
  Die Projektdatei wird genauso geschrieben. Jede Datei trägt `format`, `version: 1` und `app`; eine neuere Fassung öffnet nur zum Ansehen.
- Nur gelesen: LabelKit-Datei (über `spektron-ordner.js` `labelkitWahl` – eine Datei eines anderen Projekts nie, LabelKit-Regel m2),
  `_Projekt.json`, `_Ergebnisse.json`, BüroKit-Aufgaben, `_Spektron-Mitarbeiter.json`. Ab 0.3.0 für Übergaben in ein anderes Projekt
  auch dessen LabelKit-, ResultKit- und BüroKit-Dateien; geschrieben wird dort nur `_Spektron/LagerKit/<Nr>_Lager.json` (Briefkasten).
  LagerKit schreibt LabelKit-, ResultKit- und Projektzentrale-Dateien nie.

### Format der Projektdatei (Fassung 1; ab 0.3.0 mit Übergabe Fassung 2)

`{ format: 'spektron-lagerkit', version: 1, app, projekt: { nr, ordner }, proben: [ … ], ansLabor: [], gespeichertAm }` – je Probe
`id, nr, code, codes[], erfasst, erfasstVon, geaendert, was, ort, attribute, art, behaelter, probenahme, probenahmeUnbekannt, von, platz,
notiz, verdacht, quelle (LabelKit: liste, id, nr, label, titel), nachtraeglich, ausU, wohin, nrFest, storniert, weg` und die Verlaufslisten
`fristen, sperren (aufgehoben), plaetze, ereignisse (entsorgt – ab 0.2.0 mit `wohin`, nichtGefunden – aus der Inventur mit
`bei: "inventur"`, entsorgtZurueck, gefunden), gedruckt, ansLabor`; `codes` ab 0.2.0 auch `{ code: "LKB0013", art: "blanko", am, wer }`.

Ab 0.3.0 (Fassung 2, nur mit Übergabe): an der Probe `ansLabor: [{ id, art: "ganz"|"teil", am, wer, untersuchen?, nach?: { ordner, nr },
aufgehoben?: { am, wer, warum } }]`; oben der Briefkasten für LabelKit dieser Projektnummer `ansLabor: [{ id, art, am, wer, geaendert,
untersuchen?, probe: { id, nr, projekt, ordner }, texte: { was, ort, attribute, probenahme, unbekannt, art, rest? }, aufgehoben? }]` – gleiche
`id` (Kennung von LagerKit, nie neu vergeben). Ein Stand wird nie gespeichert; `aufgehoben` kommt nur einmal dazu.

## Aufbau

Eine Datei `index.html` (Look, App, Kern) plus `spektron-ordner.js` (byte-gleich mit der Projektzentrale, unverändert), ab 0.3.0
`laborauftraege.js` (byte-gleich mit der Projektzentrale, nur rechnen – Laboraufträge aus der LabelKit-Datei), ab 0.3.1
`ortstermine.js` (byte-gleich mit der Projektzentrale, nur rechnen – alle Ortstermine aus `_Projekt.json`), `sw.js`
(offline), `manifest.webmanifest`, `icon.svg`. Inhaltsregel `connect-src 'self'`, kein Netz. App-Farbe Moosgrün `#5f7a2b` / `#4c6322`
(4,9 : 1 bzw. 6,7 : 1 auf Weiß) – das Türkis aus dem Mock-up liegt zu nah an BelegKit und LexiKit.

**QR-Code:** „QR Code Generator for JavaScript“ von Kazuhiko Arase, Version 2.0.4 (npm `qrcode-generator`), MIT-Lizenz – unverändert
eingebettet (Block `QR-ERZEUGER` in `index.html`, Lizenzkopf dort). Ausgabe als SVG. „QR Code“ ist eine eingetragene Marke der DENSO WAVE
INCORPORATED.

## Tests

- `node tests/kern.cjs` – Frist (Bericht, vorläufig, mehrere Mitteilungen, Zurückholen, nur nach hinten, von Hand, Monatsende inkl.
  Februar/Schaltjahr), Nummern fest/storniert, Code ↔ Projekt/R-Nummer, verstümmelte Eingabe mit US/DE-Layout, erzeugter QR wird mit
  jsQR zurückgelesen (nur im Test), Zusammenführen mit einem zweiten PC, unlesbar/neuer nie überschreiben, Index neu aufbauen.
- `node tests/dateien.cjs` – Look byte-gleich mit BerichtKit und LexiKit, `spektron-ordner.js`, `laborauftraege.js` und (ab 0.3.1)
  `ortstermine.js` byte-gleich mit der Projektzentrale,
  Offline-Dateien, kein Netz, Farbe/Kontrast, Lizenzhinweis.
- `node tests/browser.cjs` (Playwright, Chromium, Archiv im OPFS mit erfundenen Projekten) – _LagerKit anlegen, Übersicht, Erfassen,
  aus LabelKit übernehmen (fremde Datei nie gelesen), Etikett drucken = Nummer fest (QR 18 mm, ≥ 8 pt, nichts ragt heraus), stornieren,
  verlängern mit Grund, Scan im Textfeld, Fällige einsammeln mit Scanner-Stoß, Entsorgungsliste, Eintragen, Entsorgt bleibt sichtbar,
  Regalplatz-Scan mit und ohne „Proben hier einräumen“, Aufräumtag, U-Probe zuordnen, Projekt vor 26.0560, keine fremde Datei geändert.
- `node tests/kern-020.cjs` (0.2.0) – Inventur-Abgleich (alle Fälle), Erinnerung (drei Monate, nie geprüft, „seit“), LKB-Reservierung mit
  bis zu drei PCs gleichzeitig und einem 0.1.0-PC dazwischen (gedruckte Bereiche überlappen nie, abgebrochener Druck gibt nichts frei),
  Blanko-Code genau einmal zuordnen (drei PCs gleichzeitig), Finden über beide Codes, „wohin“-Vorbelegung, Beleg nie überschrieben (auch
  zwei PCs im selben Augenblick), 0.1.0-Datei ↔ 0.2.0 ohne Verlust (mit dem echten 0.1.0-Kern).
- `node tests/browser-020.cjs` (0.2.0) – Erinnerung und „später“, Blanko drucken (Maße 97 × 42,3 mm, QR 18 mm, drei Linien, nichts
  gekürzt) → scannen → im Projekt und als „Herkunft unklar“ erfassen → über beide Codes finden, Einsammeln mit „wohin“ und „behalten“ →
  Beleg im Ordner → unter „Entsorgt“ anzeigen und drucken (Beleg unverändert), Inventur mit Scanner-Stoß (bucht nie um), Korrekturen per
  Klick, Inventur-Datei, „zuletzt geprüft“, zweiter Beleg, nur eigene Dateien.
- `node tests/kern-030.cjs` (0.3.0) – Stände aus einer echten LabelKit-5.5.0-Datei (`tests/vorlagen/`) und ResultKit-Vorlagen (offen,
  in LabelKit, beim Labor mit/ohne Kennung, Ergebnis da, storniert, unbekannt, zweimal), „ganz“ erst nach der Übernahme, offen sperrt
  Entsorgen und Einsammeln, Rest wartet und endet mit der Mitteilung (6 Monate gelb), Frist anderes Projekt (L1), Zurücknehmen nur vor der
  Übernahme, Fassung 2 nur mit Übergabe (sonst byte-gleich wie 0.2.0), Briefkasten im Zielprojekt (neu, mit vorhandenen Proben, zwei PCs),
  0.2.0-Kern (`tests/alt/kern-0.2.0.js`) dazwischen: schreibt Fassung 2 nie, Übergabe und `aufgehoben` überstehen.
- `node tests/browser-030.cjs` (0.3.0) – ganz im selben Projekt, LabelKit-Datei mit `ausLager` → Stände an Karte, Zeile, Übersicht und
  Index; Teil in ein anderes Projekt (Eintrag im Ziel, Vermerk im Ursprung, Probe bleibt), Rest wartet; Zurücknehmen; Einsammeln (nichts
  davon fällig, Scan merkt nicht vor); Inventur „beim Labor, liegt aber hier“; LagerKit 0.2.0 (aus git) öffnet nur zum Ansehen; nur
  eigene Dateien; keine Konsolenfehler.
- `node tests/kern-031.cjs` (0.3.1) – Probenahme-Vorschlag (ein Termin, zwei, drei, neuester bis heute, künftiger nicht, ungültige und
  doppelte Einträge, ohne `ortstermine.js` wie 0.3.0) und Kopfzeile; „in LabelKit“: Tag 14 keine Zeile, Tag 15 die Zeile (ganz, Teil,
  anderes Projekt, Berliner Kalendertag), nicht bei offen/beim Labor/Ergebnis/storniert; F5-Text mit Etiketten und einem Auftrag, dort
  nie die Zeile; mit festgehaltenen Aufträgen oder ohne feste Nummer die Zeile.
- `node tests/kern-040.cjs` (0.4.0) – Was/Attribute/Art aus den Einzelfeldern = Regel aus `laborproben()` (LabelKit-Testdatei),
  Vorgaben (600 cm²), Feld setzen, Kachel einer Probe, „ganz leer“ mit Einzelfeldern, alte Datei bleibt Fassung 1 und unverändert,
  0.3.1-Kern als zweiter PC (Einzelfelder bleiben, gleichzeitige Änderungen beider bleiben, Index gleich), Listen wie LabelKit (daneben).
- `node tests/browser-040.cjs` (0.4.0) – alte Proben unter „Sonstige“, Öffnen schreibt nichts; PAK mit „+ Probe“ (Spalten, Auswahl,
  Datei); Asbest mit der Geführten Eingabe (Strg+Shift+E, Enter, Zurück, Esc, leere Probe weg); Brandgeruch mit „Vorbelegung …“;
  Kopieren; „Für alle Proben gleich“ / „Spalten zeigen“; 1366 px ohne seitliches Schieben; LagerKit 0.3.1 (9f6f954 aus git) ändert den
  Regalplatz → Einzelfelder bleiben; nur eigene Dateien.
- `node tests/browser-031.cjs` (0.3.1) – zwei Ortstermine (Kopfzeile, neue Probe 27.11., am 26.11. noch Termin 1, vorhandene unverändert),
  ein Termin und kein Termin; gleiche Schritte mit LagerKit 0.3.0 (b7cc09a aus git) → gleiche Datei; Probenliste bei 1366 × 768 und
  1920 × 1080 (Regalplatz, Art, „Von“ nicht gekürzt, passt in die Breite, auch mit einem sehr langen Platznamen) und mit offener
  Seitenleiste; „in LabelKit“ Tag 14/15 an Zeile und Karte, „LabelKit öffnen“; F5 ohne Zeile, auch nach drei Monaten, in Projekt und
  Übersicht; Nachauftrag → „beim Labor · Auftrag 3“; Projektdateien nur gelesen; nur eigene Dateien.
- Lokal: Repos `berichtkit`, `lexikit`, `projektzentrale`, `labelkit` neben `Lagerkit` klonen; `NODE_PATH` auf `playwright` und `jsqr`; `LANG=C.UTF-8`.
  Alle Testdaten sind erfunden.
