# Kühlschrank-Koch

Eigenständige Handy-App (PWA) für Rezeptvorschläge aus dem Kühlschrank. Zutaten, die bald ablaufen, werden bevorzugt.
Sie läuft offline, scannt Barcodes mit der Kamera, holt Nährwerte aus Open Food Facts und nimmt den Netto-Einkaufszettel über „Teilen“ an.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Aufbau der App |
| `style.css` | Aussehen |
| `app.js` | Logik: Kühlschrank, Scan, Einkauf, Rezeptbewertung |
| `data.js` | Zutaten-Katalog (Nährwerte, Haltbarkeit, Suchbegriffe) und Rezeptdatenbank |
| `manifest.webmanifest` | Name, Icon, Vollbild, „Teilen“-Ziel |
| `sw.js` | Offline-Cache. **Nach jeder Änderung `CACHE='kk-v1'` hochzählen** (kk-v2, …), sonst lädt das Handy die alte Version. |
| `vendor/` | Barcode-Bibliothek html5-qrcode (Apache-2.0) |

## Am PC ausprobieren (VS Code)

Erweiterung **Live Server** (Ritwick Dey) installieren, `index.html` öffnen, unten rechts auf **Go Live** klicken.
Auf `localhost` funktioniert auch die Kamera (Webcam).

## Aufs Handy bringen (einmalig, ca. 10 Minuten)

Die Kamera braucht eine https-Adresse, deshalb wird die App kostenlos über GitHub Pages veröffentlicht:

1. Konto auf github.com anlegen (falls nicht vorhanden).
2. Neues Repository **kuehlschrank-koch** erstellen (Public).
3. Auf „uploading an existing file“ klicken und **alle Dateien und Ordner** dieses Projekts hineinziehen, dann „Commit changes“.
4. Im Repository: Settings → Pages → Source „Deploy from a branch“, Branch `main`, Ordner `/ (root)` → Save.
5. Nach 1–2 Minuten ist die App unter `https://DEINNAME.github.io/kuehlschrank-koch/` erreichbar.
6. Am Samsung diese Adresse in **Chrome** öffnen → Menü (⋮) → **App installieren** bzw. „Zum Startbildschirm hinzufügen“.

Danach liegt die App mit eigenem Icon auf dem Startbildschirm und erscheint im Teilen-Menü anderer Apps.

## Netto-Einkaufszettel übernehmen

In der Netto-App den Einkaufszettel teilen und **Kühlschrank-Koch** wählen (nur bei über Chrome installierter App).
Falls die Netto-App kein Teilen anbietet: Text kopieren und im Reiter „Einkauf“ einfügen.

## Daten

Alles wird nur auf dem Handy gespeichert (Browser-Speicher der App). Unter Kühlschrank → Sicherung lässt sich eine Sicherungsdatei speichern und auf einem anderen Gerät laden.
Gescannte Produkte merkt sich die App, beim zweiten Scan geht es auch ohne Internet.

## Rezepte erweitern

In `data.js` unten in der Liste `R` eine Zeile anlegen:

```js
['Name',Minuten,Portionen,'zutat gramm, zutat gramm, optionale_zutat gramm?','Vorrat (Salz, Öl …)',['Schritt 1','Schritt 2']],
```

Zutaten-IDs stehen oben in `C` (z. B. `eier`, `tomate`, `nudeln`). Neue Zutaten dort ergänzen: ID, Anzeigename, Suchbegriffe (ohne Umlaute: ae, oe, ue), kcal, Eiweiß, Kohlenhydrate, Fett pro 100 g, Haltbarkeit in Tagen.
