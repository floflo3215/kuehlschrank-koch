# Kühlschrank-Koch (Android-App)

Schlägt einfache Rezepte aus dem Kühlschrankinhalt vor. Zutaten, die bald ablaufen, kommen zuerst.
Vorrat getrennt nach **eigenen Schränken** (frei benennbar, Standard: Kühlschrank, Speisekammer, Tiefkühler, Süßigkeiten, Getränke) mit Mengen (verbraucht/übrig), **Portionen** mit umgerechneten Mengen, **Ampel-Check** (läuft ab / knapp / leer) mit Stammartikeln fürs Frühstück, Einkaufsliste, Kassenbon als **Foto oder PDF** (Texterkennung offline, Abkürzungen werden erraten und Korrekturen gelernt), Barcode-Scan mit Nährwerten aus Open Food Facts, automatische Sicherung unter **Dokumente/KuehlschrankKoch**. Nicht Essbares (Drogerie, Haushalt, Tierfutter) wird beim Bon-Einlesen aussortiert; Mehrfachkäufe werden zusammengefasst, doppelt eingelesene Bons erkannt und oft Gekauftes als Stammartikel vorgeschlagen.

## APK installieren

Neueste Version: **Releases** (rechts auf der Repository-Seite) → `kuehlschrank-koch.apk` am Handy herunterladen und öffnen.
Beim ersten Mal die Installation aus dieser Quelle erlauben. Bei Samsung ggf. kurz die **Automatische Sperre** (Einstellungen → Sicherheit und Datenschutz) ausschalten.
Updates werden einfach über die alte Version installiert, die Daten bleiben. Die App zeigt selbst an, wenn eine neue Version da ist.

## iPhone und Browser

Adresse: **https://floflo3215.github.io/kuehlschrank-koch/** (ab iOS 16.4). Am iPhone in Safari öffnen, Teilen-Symbol → **Zum Home-Bildschirm**. Danach startet sie wie eine App im Vollbild und auch ohne Internet.
Wichtig: Im normalen Safari-Fenster kann iOS gespeicherte Daten nach 7 Tagen ohne Besuch löschen, auf dem Home-Bildschirm nicht. Jedes Gerät hat seinen eigenen Vorrat; umziehen geht über Einstellungen → Sicherung.
Technik: `www/manifest.webmanifest` (Name, Symbol), `www/sw.js` (Betrieb ohne Internet; holt neue Fassungen im Hintergrund, keine Versionsnummer nötig). Veröffentlicht wird über GitHub Pages bei jedem Push.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `www/` | Die eigentliche App (HTML, CSS, JavaScript) |
| `www/data.js` | Zutaten-Katalog und Rezeptdatenbank |
| `www/geoeffnet.js` | Haltbarkeit nach dem Öffnen je Zutat (vorsichtige Werte, Quellen in der Tabelle „Haltbarkeit nach dem Öffnen“) |
| `www/kochhilfe.js` | Erklärungen je Schritt für den Kochmodus |
| `www/sicherung-format.js` | Beschreibung des Sicherungsformats, wird in jede Sicherung geschrieben |
| `www/app.js` | Logik: Kühlschrank, Scan, Einkauf, Rezeptbewertung, Sicherung, Update-Hinweis |
| `android/` | Android-Projekt (Capacitor): Kamera-Berechtigung, Teilen-Empfang in `MainActivity.java`, Icons |
| `.github/workflows/android.yml` | Baut bei jedem Push automatisch die signierte APK und veröffentlicht sie als Release |

## Ändern und neue Version bauen

Dateien in `www/` bearbeiten (VS Code oder Codespace), committen und pushen. GitHub baut die APK in ca. 5 Minuten (Reiter **Actions**), danach liegt sie unter **Releases**.

Der Signaturschlüssel liegt als Secret `ANDROID_KEYSTORE_BASE64` / `ANDROID_KEYSTORE_PASSWORD` im Repository, nicht im Code.

## Navigation

Vier Bereiche auf einem Drehrad unten: **Rezepte**, **Vorrat** (Bestand, Check), **Einkauf** (Liste, Plan) und **Tag** (Heute, Woche, Ziele). Wischen dreht das Rad endlos weiter, ein Tipp auf die Mitte öffnet die Unterpunkte als Blasen, die Leiste oben wechselt zwischen den Unterpunkten.

## Kochen, Reste, Statistik

- **Top für heute** (Rezepte): richtet sich nach der Nährwert-Lücke der letzten 7 Tage (zuerst Eiweiß und Ballaststoffe) und nach dem, was bald abläuft.
- **Kochmodus**: Schritt für Schritt, Bildschirm bleibt an, Timer aus dem Rezepttext; „Fertig“ trägt den Verbrauch aus, danach: wer hat gegessen, Reste übrig?
- **Reste** landen als Portionen mit 3 Tagen Haltbarkeit im Kühlschrank und stehen oben in den Vorschlägen.
- **Weggeworfen**: Beim Austragen fragt die App „Aufgebraucht“ oder „Weggeworfen“; Summe unter Vorrat › Check, Einzelheiten in der Monatsübersicht, Wert aus Bon-Preisen.
- **Preise**: Preise vom Kassenbon werden je Zutat gemerkt; die Einkaufsliste (nach Gängen sortiert) zeigt letzten Preis und Angebote aus selbst eingelesenen Prospekten.
- **Tag › Woche / Ziele**: Wochenverlauf mit Durchschnitt, Gewichtsverlauf mit Zielgewicht.
- **Suche über alles**: Lupe oben – Vorrat, Rezepte und Einkaufsliste auf einmal.

## Geöffnete Produkte

Im Eintrag auf „Geöffnet“ tippen – oder einfach weniger übrig eintragen, kochen bzw. nach links wischen und „−“: Dann gilt das Produkt als angebrochen. Das Haltbarkeitsdatum sinkt auf den Wert aus `www/geoeffnet.js`, der Ort wechselt in den Kühlschrank, und Rezepte mit offenen Zutaten werden bevorzugt. Neue Werte: in `OPEN` (pro Zutat) oder `OPEN_NAME` (nach Produktname) ergänzen.

## Sicherung

Die App schreibt nach jeder Änderung `Dokumente/KuehlschrankKoch/sicherung.json` und einmal pro Start `LIESMICH.txt` daneben.
Die Datei beschreibt sich selbst (Format 4): `daten` enthält alles, `aufbau` erklärt jeden Teil und jedes Feld samt Ort in der App,
`verzeichnisse` übersetzt Lagerorte, Zutaten-IDs und die Reihenfolge der Nährwertlisten, `formatGeschichte` listet die Änderungen.
Geladen werden alle Formatversionen; Unbekanntes aus neueren Versionen wird übersprungen, in Vorratseinträgen aber mitgeführt.
Bei Änderungen an gespeicherten Daten: `www/sicherung-format.js` anpassen (Felder beschreiben, bei Umbau Version erhöhen).

## Rezepte erweitern

In `www/data.js` unten in der Liste `R` eine Zeile anlegen:

```js
['Name',Minuten,Portionen,'zutat gramm, zutat gramm, optionale_zutat gramm?','Vorrat (Salz, Öl …)',['Schritt 1','Schritt 2']],
```

Zutaten-IDs stehen oben in `C` (z. B. `eier`, `tomate`, `nudeln`). Neue Zutaten dort ergänzen: ID, Anzeigename, Suchbegriffe (ohne Umlaute: ae, oe, ue), kcal, Eiweiß, Kohlenhydrate, Fett pro 100 g, Haltbarkeit in Tagen.

## Lokal bauen (optional)

Node 24, JDK 21 und Android Studio: `npm ci && npx cap sync android && npx cap open android`.


## Datenquellen

Nährwerte (`www/naehrwerte.js`): Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 — Deutsche Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0, Lizenz CC BY 4.0. Zuordnung der Produkte: `QUELLEN-NAEHRWERTE.md`.

Restaurant-Gerichte (`www/gerichte.js`): Richtwerte aus dem BLS sowie Anbieterangaben von McDonald's, Burger King, KFC, Vapiano (je Portion) und NORDSEE (je 100 g), Quellen in `QUELLEN-NAEHRWERTE.md`.

Energiebedarf und Referenzwerte für Vitamine und Mineralstoffe: Deutsche Gesellschaft für Ernährung (DGE), DGE/ÖGE-Referenzwerte für die Nährstoffzufuhr (3. Auflage 2025).


Zusätzliche Suchbegriffe in `www/data_ext.js` und einige in `www/data.js` stammen aus der Open-Food-Facts-Taxonomie (Open Database License, ODbL, © Open Food Facts contributors, openfoodfacts.org). Barcode- und Produktsuche nutzen die Open-Food-Facts-API.
Die mitgelieferte Barcode-Produktliste in `www/eans/` (rund 320.000 in Deutschland verkaufte Produkte mit Name, Marke, Packungsgröße und Nährwerten) ist ein Auszug aus der Open-Food-Facts-Datenbank (Open Database License, ODbL, © Open Food Facts contributors, openfoodfacts.org), gefiltert aus dem öffentlichen CSV-Export.
