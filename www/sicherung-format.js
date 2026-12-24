// Beschreibung des Sicherungsformats. Sie wird in jede Sicherungsdatei mitgeschrieben,
// damit jede (auch eine spätere) App-Version und jeder Mensch die Datei ohne den Quellcode versteht.
// Regel für Änderungen: Felder nie umdeuten. Neue Felder dazuschreiben und hier beschreiben;
// bei einem Umbau BK_FORMAT_VERSION erhöhen und in BK_AENDERUNGEN festhalten, was sich geändert hat.
const BK_FORMAT='kuehlschrank-koch-sicherung';
const BK_FORMAT_VERSION=14;
const BK_AENDERUNGEN=[
 [1,'Erste Sicherungen: nur Vorrat (items) und Produkte, alles auf oberster Ebene.'],
 [2,'Dazu: Stammartikel, Einkaufsliste, Kaufverlauf, Kassenbons.'],
 [3,'Dazu: Personen, Ernährungstagebuch, aktive Person. Feld „v“ = 3.'],
 [4,'Selbstbeschreibend: alle Daten unter „daten“, Erklärungen unter „liesmich“, „aufbau“ und „verzeichnisse“. Neu gesichert: Wochenplan und Einstellungen. Vorratseinträge können „opened“ (geöffnet am) haben.'],
 [5,'Dazu: „waste“ (Weggeworfen-Statistik) und „prices“ (Preise vom Kassenbon). Vorratseinträge können „price“, „store“ und „rest“ (Reste eines Rezepts) haben, Personen „wlog“ (Gewichtsverlauf) und „zielKg“. Neue Einheit „Portion“.'],
 [6,'Personen können „no“ haben (isst nicht). Neue Einstellung „noOff“. Tagebuch-Einträge der Art „free“ (frei eingetragen) sind jetzt beschrieben.'],
 [7,'Dazu: „recipes“ (eigene Rezepte).'],
 [8,'Einkaufsliste: „q“ (Mengen). Eigene Rezepte dürfen Zutaten mit id = null enthalten (der App unbekannt, nur Name und Menge).'],
 [9,'Dazu: „ratings“ (Sterne, zuletzt gekocht). Einkaufsliste: „fix“, „m“ und „pid“. Vorrat: „ls“. Neue Einstellung „toStock“.'],
 [10,'Dazu: „spend“ (Ausgaben je Kassenbon). Weggeworfen: „part“ (angebrochener Anteil).'],
 [11,'Dazu: „budget“ (Betrag, Zeitraum, für wen, wofür).'],
 [12,'Vorrat: „var“ (herzhaft/suess = gewürzte bzw. gesüßte Sorte wie Kräuterquark) und „cookOk“ (trotzdem wie normale Zutat verwenden); Produkte: „aldi“ (ALDI-Regalpreis zum Barcode).'],
 [13,'Eigene Schränke: Vorrat hat „box“ (Schrank). Neue Einstellungen „schraenke“ und „schrankMerk“. „loc“ bleibt und gibt die Art der Lagerung an.'],
 [14,'Vorrat: „von“ (Herkunft des Eintrags) und „vonD“ (Einkaufsdatum laut Kassenbon).']
];
const BK_LIESMICH=[
 'Diese Datei ist eine Sicherung der App „Kühlschrank-Koch“. Sie ist reines JSON (UTF-8) und kann mit jedem Texteditor gelesen werden.',
 'Wo: Die App schreibt sie automatisch nach jeder Änderung nach Dokumente/KuehlschrankKoch/sicherung.json. „Sicherung jetzt speichern“ legt zusätzlich eine datierte Kopie sicherung-JJJJ-MM-TT.json an.',
 'Was: Alles, was du in der App eingibst, steht unter „daten“. „aufbau“ erklärt jeden Teil und jedes Feld, „verzeichnisse“ übersetzt Kürzel (Lagerorte, Schränke, Zutaten-IDs, Nährwert-Spalten) in Klartext.',
 'Wie: Datumsangaben sind JJJJ-MM-TT (Ortszeit), Zeitpunkte ISO 8601 (UTC). Mengen stehen in der jeweils angegebenen Einheit; Nährwertlisten folgen der Spaltenreihenfolge in verzeichnisse.naehrwertSpalten.',
 'Laden: Die App liest Sicherungen aller Formatversionen (1 bis aktuell). Unbekannte Felder aus neueren Versionen werden beim Laden übersprungen, aber in Vorratseinträgen unverändert mitgeführt.',
 'Nicht enthalten: reine Anzeige-Zustände.'
];
// Teile unter „daten“: Name -> [was, wo in der App, {Feld: Bedeutung}]
const BK_AUFBAU={
 items:['Vorrat: alles, was gerade im Haus ist (eine Zeile je Packung/Eintrag).','Vorrat › Bestand',{
  id:'eindeutige Kennung des Eintrags',name:'Anzeigename (z. B. vom Kassenbon)',ing:'Zutat für Rezepte, siehe verzeichnisse.zutaten (null = ohne Zuordnung)',
  loc:'Art der Lagerung, siehe verzeichnisse.lagerorte',box:'Schrank, siehe verzeichnisse.schraenke',amt:'aktuelle Restmenge in „unit“',amt0:'Menge beim Eintragen (für den Füllstand)',unit:'Einheit, siehe verzeichnisse.einheiten',
  exp:'haltbar bis (JJJJ-MM-TT, leer = ohne Datum)',added:'eingetragen am (JJJJ-MM-TT)',opened:'geöffnet am (JJJJ-MM-TT); fehlt = ungeöffnet',
  price:'bezahlter Preis in Euro für diese Zeile des Kassenbons (alle Stück zusammen)',store:'Laden laut Kassenbon',rest:'nur bei Resten: {rid: Rezept-ID, name: Rezeptname, n: Nährwerte je Portion (Reihenfolge = naehrwertSpalten)}; Menge in Portionen',
  ls:'über die Einkaufsliste in den Vorrat gekommen am (JJJJ-MM-TT); ein Kassenbon ersetzt den Eintrag',von:'Herkunft: bon (Kassenbon-Foto), pdf (Kassenbon-PDF), scan (Barcode), hand (eigener Eintrag), liste (Einkaufsliste abgehakt), text (Liste eingefügt), zettel (Foto vom Einkaufszettel), rest (Reste vom Kochen); fehlt bei Einträgen vor Format 14',vonD:'Einkaufsdatum laut Kassenbon (JJJJ-MM-TT)',raw:'Name im Original (Kassenbon oder Liste)',ean:'Barcode, falls gescannt',var:'herzhaft oder suess, wenn es eine gewürzte bzw. gesüßte Sorte ist (z. B. Kräuterquark, Fruchtjoghurt); Rezepte nehmen sie dann nur als passenden Ersatz',cookOk:'true = trotzdem wie die normale Zutat verwenden',brand:'Marke, falls bekannt',nut:'Nährwerte je 100 g aus Open Food Facts: kcal, p = Eiweiß, ch = Kohlenhydrate, f = Fett (g)'}],
 products:['Zwischenspeicher für gescannte Barcodes (Open Food Facts), damit ein Produkt nicht erneut gesucht werden muss.','Vorrat › Scannen',{
  '<Barcode>':'{name, brand, ing, nut (wie bei items), …}'}],
 learned:['Gelernte Zuordnungen von Kassenbon-Namen zu Zutaten (aus deinen Korrekturen).','Einkauf › Bon einlesen',{
  '<Name klein, ohne Umlaute>':'{ing: Zutat-ID oder null, loc: Lagerort, pk: Liste selbst gewählter Packungsgrößen {amt, unit, p = Stückpreis}}'}],
 staples:['Stammartikel („Immer im Haus“) mit Mindestmenge.','Vorrat › Check',{ing:'Zutat-ID',min:'Mindestmenge',unit:'Einheit der Mindestmenge',name:'Eigener Name; ohne passende Zutat beginnt ing mit „eigen:“',leer:'true = selbst als leer markiert (nur eigene Einträge)',inV:'true = lag zuletzt im Vorrat (nur eigene Einträge)'}],
 shop:['Einkaufsliste.','Einkauf',{id:'Kennung',name:'Text auf der Liste',ing:'Zutat-ID oder null',done:'abgehakt (true/false)',q:'Mengen je Herkunft: {hand: von Hand, plan: Wochenplan, „r:Rezept-ID“: Rezept}, jeweils {amt: Menge, unit: Einheit, p: Portionen}; fehlt q, gilt 1 übliche Einheit',fix:'von Hand geänderte Gesamtmenge {amt, unit}, geht vor q',m:'true = selbst eingetragen, bleibt beim Entfernen eines Rezepts stehen',pid:'ID des Vorratseintrags, der beim Abhaken entstanden ist'}],
 recipes:['Eigene Rezepte. Die Zutaten sind mit verzeichnisse.zutaten verknüpft und werden so mit dem Vorrat abgeglichen.','Rezepte › Eigenes Rezept',{id:'Kennung (beginnt mit „e“), wird als Rezept-ID in Tagebuch und Plan verwendet',name:'Name',min:'Dauer in Minuten',srv:'Portionen, für die die Mengen gelten',ings:'Zutaten: Liste {id: Zutat-ID oder null (unbekannt), n: eingegebener Name, amt: Menge, unit: g, ml, Stk, EL (15 g), TL (5 g), Zehe (5 g), Scheibe, Dose, Pck, Becher, Glas oder Bund, opt: optional}',staples:'Gewürze, Öl usw. als Text (ohne Abgleich)',steps:'Zubereitung, ein Text je Schritt'}],
 ratings:['Bewertungen je Rezept.','Rezepte › Rezept öffnen',{'<Rezept-ID>':'{s: Sterne je Person {Personen-ID: 1 bis 5}, „_“ = ohne Profil, c: zuletzt gekocht am (JJJJ-MM-TT), n: wie oft gekocht}'}],
 portions:['Standard-Portionenzahl für Rezepte (Zahl).','Rezepte',{}],
 hist:['Kaufverlauf für Vorschläge zu Stammartikeln (höchstens 1500 Einträge).','intern',{ing:'Zutat-ID',d:'gekauft am (JJJJ-MM-TT)'}],
 bons:['Fingerabdrücke eingelesener Kassenbons, um doppeltes Einlesen zu erkennen (höchstens 60).','intern',{d:'eingelesen am',k:'Liste der Artikel-Schlüssel'}],
 users:['Personen für die Tagesübersicht.','Tag › Heute › Profil',{
  id:'Kennung',name:'Name',sex:'m oder w',age:'Alter in Jahren',cm:'Größe in cm',kg:'Gewicht in kg',pal:'Aktivität (PAL, 1,4 bis 2,0)',sport:'zusätzlich Sport (true/false, +0,3 PAL)',
  plan:'Ziel: kcal pro Tag weniger (positiv = abnehmen, negativ = zunehmen, 0 = halten)',wlog:'Gewichtsverlauf: Liste {d: Datum, kg: Gewicht}',kgOhne:'frühere Gewichte ohne bekanntes Datum: Liste in kg (optional)',zielKg:'Zielgewicht in kg (optional)',no:'isst nicht: Liste aus „g:Gruppe“ (z. B. g:ei, g:kokos), „i:Zutat-ID“ oder „t:eigenes Stichwort“'}],
 dlog:['Ernährungstagebuch: dlog[Personen-ID][JJJJ-MM-TT] = Liste der Einträge des Tages.','Tag › Heute',{
  id:'Kennung',kind:'food (Lebensmittel), recipe (Rezept), drink (Getränk) oder free (frei eingetragen, z. B. Restaurant)',name:'Bezeichnung',desc:'Kurztext zur Menge',amt:'Menge: g bei food, Portionen bei recipe, ml bei drink, immer 1 bei free',
  ing:'Zutat-ID (food)',rid:'Rezept-ID (recipe)',drink:'Getränke-ID (drink)',t:'Uhrzeit HH:MM (optional)',n:'Nährwerte dieses Eintrags als Liste, Reihenfolge = verzeichnisse.naehrwertSpalten'}],
 activeUser:['ID der zuletzt gewählten Person.','Tag › Heute',{}],
 plan:['Wochenplan.','Einkauf › Plan',{start:'erster Tag (JJJJ-MM-TT)',n:'Anzahl Tage',port:'Portionen',days:'Liste {d: Datum, rid: Rezept-ID, lock: festgehalten}',made:'erstellt am'}],
 waste:['Weggeworfen-Statistik: eine Zeile je weggeworfenem Eintrag.','Vorrat › Check › Weggeworfen',{d:'Datum',name:'Bezeichnung',ing:'Zutat-ID oder null',amt:'weggeworfene Menge in „unit“',unit:'Einheit',eur:'geschätzter Wert in Euro aus Bon-Preisen (null = unbekannt)',expired:'war abgelaufen (true/false)',part:'Anteil der Packung, der noch da war (0–1)'}],
 budget:['Budget für die Rezeptvorschläge.','Einkauf › Plan › Budget',{amt:'Betrag in Euro',per:'woche oder monat',who:'alle (zusammen) oder person',scope:'gerichte (nur geplante Gerichte) oder alles (gesamter Einkauf)'}],
 spend:['Ausgaben: ein Eintrag je eingelesenem Kassenbon.','Einkauf › Liste › Ausgaben',{id:'Kennung',d:'Einkaufsdatum laut Bon',store:'Laden',total:'Summe in Euro',cats:'Euro je Bereich (obst, fleisch, milch, brot, vorrat, suess, getraenke, nonfood, rest)',n:'Anzahl Artikelzeilen',est:'true = aus älteren Preisen nachgebildet'}],
 prices:['Preise vom Kassenbon je Zutat bzw. Produktname (höchstens 12 je Eintrag).','Einkauf (Preis-Hinweise)',{'<Zutat-ID oder Name>':'Liste {d: Datum, eur: Preis je Packung/Stück, amt + unit: Packungsgröße, store: Laden, name: Name auf dem Bon}'}],
 settings:['Einstellungen.','Zahnrad bzw. Filterzeilen',{schraenke:'Schränke: Liste {id, name, loc = Art der Lagerung (kuehl, tk = tiefgekühlt, sonst ungekühlt)}; fehlt = die fünf Standard-Orte',schrankMerk:'zuletzt von Hand gewählter Schrank je Zutat: {Zutat-ID: Schrank-ID}',tasteSet:'Von Hand festgelegter Geschmack: {Zutat-ID: 1 mag ich | -1 mag ich weniger | 0 egal}',bonOrd:'Prüfen nach dem Scannen: z = Reihenfolge wie auf dem Zettel, g = nach Erkennung gruppiert',taste:'Gelernter Geschmack: Liste [Rezept-ID, s = weitergeblättert | o = geöffnet | k = gekocht/gegessen, Tag seit 1.1.1970]',noOff:'Personen-IDs, deren „isst nicht“ bei den Rezepten gerade nicht berücksichtigt wird',diet:'Ernährungs-Filter (Liste: veg, vegan, pesc, …)',base:'Grundlage-Filter (Liste)',time:'Dauer-Filter',toStock:'true = Abgehaktes auf der Einkaufsliste kommt direkt in den Vorrat',offersMk:'gewählte Märkte bei den Angeboten (nur ältere Versionen)',offersStore:'zuletzt gewählter Markt bei den Angeboten',offersScan:'selbst eingelesene Angebote'}]
};
const BK_NAEHRWERTE=[['kcal','Energie','kcal'],['water','Wasser','g'],['p','Eiweiß','g'],['f','Fett','g'],['ch','Kohlenhydrate','g'],['fib','Ballaststoffe','g'],['alc','Alkohol','g'],
 ['vita','Vitamin A','µg'],['vitd','Vitamin D','µg'],['vite','Vitamin E','mg'],['vitk','Vitamin K','µg'],['b1','Vitamin B1','mg'],['b2','Vitamin B2','mg'],['nia','Niacin','mg'],
 ['b6','Vitamin B6','µg'],['fol','Folat','µg'],['b12','Vitamin B12','µg'],['vitc','Vitamin C','mg'],['salt','Salz','g'],['na','Natrium','mg'],['k','Kalium','mg'],['ca','Calcium','mg'],
 ['mg','Magnesium','mg'],['phos','Phosphor','mg'],['fe','Eisen','mg'],['zn','Zink','mg'],['iod','Jod','µg'],['sugar','Zucker','g'],['sfa','gesättigte Fettsäuren','g']];
