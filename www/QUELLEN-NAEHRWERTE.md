# Quellen der Nährwerte

Alle Nährwerte im Kühlschrank-Koch (Datei `www/naehrwerte.js`) stammen aus der deutschen Nährstoffdatenbank:

> Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 — Deutsche Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0

Lizenz: CC BY 4.0 (Creative Commons Namensnennung 4.0 International). Bezug: https://blsdb.de (Datei BLS_4_0_Daten_2025_DE.xlsx), abgerufen am 14.12.2026.

## Vorgehen

- Werte je 100 g essbarer Anteil (Getränke je 100 ml).
- Nudeln, Reis, Linsen, Couscous: Trockengewicht (roh), weil die Rezepte die Trockenmenge angeben. Fleisch, Fisch, Gemüse, Obst: roh.
- Sammelprodukte (z. B. „Beeren“, „Steinobst“, „Kohl“) = Mittelwert der unten genannten BLS-Einträge.
- Übernommen: Energie, Wasser, Eiweiß, Fett, Kohlenhydrate, Ballaststoffe, Alkohol, Zucker, gesättigte Fettsäuren, Salz, Vitamine A, D, E, K, B1, B2, Niacin, B6, Folat, B12, C sowie Natrium, Kalium, Calcium, Magnesium, Phosphor, Eisen, Zink, Jod.
- Die Einträge vor „eier“ in der Tabelle enthalten nur Energie, Hauptnährstoffe, Ballaststoffe, Zucker, gesättigte Fettsäuren und Salz; Vitamine und Mineralstoffe sind dort leer. „proteinpulver“ ist näherungsweise Sojaproteinisolat, „proteindrink“ ein typischer Etikettwert trinkfertiger Protein-Drinks (nicht aus dem BLS), „babynahrung“ ein Mittelwert von Beikost-Breien.
- Fehlt im BLS ein Wert, bleibt er leer und wird nicht mitgezählt.

## Zuordnung App-Produkt → BLS-Eintrag

| App-Produkt | BLS-Code und Bezeichnung |
|---|---|
| paniermehl | B821000 Paniermehl/Semmelbrösel/Semmelmehl |
| teig | D072000 Blätterteig eifrei, roh | D079000 Pizzateig (mit Hefe) roh | X9A6040 Hefeteig, gesalzen, mit Milch 3,5 % Fett, roh |
| marzipan | S420000 Marzipan | S450000 Nugat/Nougat/Noisette |
| fleischersatz | C558000 Fleischersatz glutenhaltig (Seitan) | H910300 Vegetarische Bratwurst (aus Tofu und Weizenprotein) | H910400 Veganes Schnitzel | H930000 Veganer Aufschnitt (Wurstalternative) | H_000001 Tempeh |
| fertigsauce | U990400 Sauce Hollandaise, Konserve | X320243 Bechamelsauce |
| pfannkuchen | X925012 Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 1,5 % Fett, gebraten |
| suessstoff | S171000 Tafelsüße Flüssigsüße (Süßstoffe: Cyclamat, Saccharin) |
| sushi | X8A1090 Sushi vegan, gefüllt mit Gemüse |
| algen | G995000 Nori-Blatt geröstet |
| proteinpulver | H011000 Sojaproteinisolat |
| babynahrung | X5B1110 Gemüse-Kartoffel-Brei, mit Karotte, Kürbis (ohne Salz, geeignet für Beikost) | X5B1010 Gemüse-Kartoffel-Fleisch-Brei, mit Karotte und Hühnerfleisch (ohne Salz, geeignet für Beikost) | X9A2030 Getreide-Obst-Brei, mit Apfelmus ungesüßt und Haferflocken (geeignet für Beikost) |
| spargel | G450100 Spargel roh |
| lachs | T410100 Lachs roh |
| thunfisch | T121902 Thunfisch im eigenen Saft, Konserve, abgetropft |
| garnelen | T753100 Garnele roh |
| fischstaebchen | T930100 Fischstäbchen paniert, tiefgefroren |
| erbsen | G760100 Erbse grün, roh |
| sauerkraut | G345100 Sauerkraut abgetropft, roh |
| rotkohl | G341100 Rotkohl roh |
| rosenkohl | G332100 Rosenkohl roh |
| griess | C218000 Weichweizen Grieß |
| polenta | C346000 Mais Grieß |
| tortellini | E609200 Tortellini (Fleischfüllung) getrocknet |
| maultaschen | X760112 Maultaschen Schwäbische Art, gegart |
| mango | F516100 Mango roh |
| ananas | F501100 Ananas roh |
| kirschen | F211100 Süßkirsche roh |
| pflaumen | F220100 Pflaume roh |
| pfirsich | F203100 Pfirsich roh |
| granatapfel | F506100 Granatapfel roh |
| apfelmus | Y843143 Apfelmus |
| blauschimmel | Gorgonzola mind. 48 % Fett i. Tr. |
| halloumi | M524500 Halloumi Grillkäse |
| ricotta | M741600 Ricotta mind. 45 % Fett i. Tr. |
| eier | E111100 Hühnerei roh |
| butter | Q630000 Süßrahmbutter |
| gouda | M402600 Gouda 48 % Fett i. Tr. |
| mozzarella | M032100 Mozzarella mind. 45 % Fett i. Tr. |
| feta | M012200 Feta mind. 45 % Fett i. Tr. |
| frischkaese | M820600 Frischkäsezubereitung Natur, mind. 45 % Fett i. Tr. |
| joghurt | M141300 Joghurt mild, mind. 3,5 % Fett |
| quark | M713300 Speisequark Halbfettstufe, 20 % Fett i. Tr. |
| schmand | Schmand 24 % Fett: kcal, Eiweiß, Fett, Kohlenhydrate laut Packungsangabe (fddb.info, ja! Schmand 24 %). Wasser, Zucker (= Kohlenhydrate) und ges. Fettsäuren (Fettanteil wie Saure Sahne) gerechnet, Vitamine/Mineralstoffe aus M172500 Saure Sahne 10 % Fett |
| haehnchen | V416100 Hähnchen Brustfilet, roh |
| hack | U010100 Rind Hackfleisch, roh | U020100 Schwein Hackfleisch, roh |
| speck | W415000 Schwein Frühstücksspeck, Rohpökelware, geräuchert |
| kochschinken | W424000 Schwein Kochschinken, Kochpökelware |
| wuerstchen | W211200 Wiener Würstchen |
| tofu | H861000 Tofu |
| tomate | G561100 Tomate roh |
| paprika | G543100 Gemüsepaprika rot, roh | G541100 grün, roh | G542100 gelb, roh |
| zucchini | G582100 Zucchini roh |
| gurke | G520100 Gurke roh |
| moehre | G620100 Karotte/Möhre, roh |
| zwiebel | G480100 Speisezwiebel roh |
| knoblauch | G490100 Knoblauch roh |
| kartoffel | K110100 Kartoffel geschält, roh |
| brokkoli | G312100 Broccoli roh |
| spinat | G211100 Spinat roh |
| salat | G105100 Kopfsalat roh | G103100 Eisbergsalat roh |
| lauch | G470100 Porree/Lauch, roh |
| mais | G570902 Zuckermais Konserve, abgetropft |
| kidney | H742902 Kidneybohne reif, Konserve, abgetropft |
| kichererbsen | H720902 Kichererbse reif, Konserve, abgetropft |
| passiert | R161200 Tomaten passiert/Tomatenpüree |
| nudeln | E401000 Teigwaren eifrei, roh |
| reis | C352000 Reis poliert, roh |
| toast | B254000 Weizenmischtoastbrot |
| brot | B271000 Roggenmischbrot | B251000 Weizenmischbrot |
| wraps | B783012 Weizentortilla |
| haferflocken | C133000 Hafer Flocken |
| apfel | F110100 Apfel roh |
| banane | F503100 Banane roh |
| zitrone | F601100 Zitrone roh |
| avocado | F502100 Avocado roh |
| pesto | X372012 Pesto verde |
| kokosmilch | H154000 Kokosmilch/Kokosnussmilch |
| gnocchi | K270000 Gnocchi roh |
| fruehlingszwiebel | G482100 Frühlingszwiebel/Lauchzwiebel, roh |
| linsen | H730000 Linse rot reif |
| mehl | C214100 Weizen Mehl, Type 405 |
| pommes | K130200 Pommes frites tiefgefroren |
| pizza | X912033 Pizza Margherita |
| broetchen | B511000 Weizenbrötchen |
| baguette | B311000 Weizenbrot/Weißbrot |
| croissant | D771600 Croissant |
| knaecke | B6A2000 Roggenknäckebrot |
| kuchen | D422600 Kuchen aus Rührmasse/Rührkuchen |
| milch | M111300 Vollmilch frisch, 3,5 % Fett, pasteurisiert |
| pflanzendrink | C660000 Haferdrink ungesüßt | H841100 Sojadrink ungesüßt |
| sahne | M173800 Schlagsahne mind. 30 % Fett |
| pudding | Y8A4140 Vanilleflammeri/Vanillepudding, mit Ei |
| margarine | Q400000 Pflanzenmargarine Vollfett, angereichert mit Vitaminen |
| parmesan | M306400 Parmesan mind. 30 % Fett i. Tr. |
| camembert | M602600 Camembert mind. 45 % Fett i. Tr. |
| harzer | M711100 Körniger Frischkäse < 10 % Fett i. Tr. |
| salami | W140000 Salami |
| aufschnitt | W234000 Fleischwurst | W271000 Bierschinken |
| leberwurst | W327000 Leberwurst einfach |
| pute | V486100 Pute Brust, ohne Haut, roh |
| schwein | U543100 Schwein Schnitzel (Nuss) roh | U611100 Schwein Filet/Lende, roh |
| rind | U284100 Rind Hüfte, roh | U151100 Rind Gulasch (Bug) roh |
| haehnchenteile | V4A5100 Hähnchen Oberschenkel, mit Haut, roh | V4B5100 Unterschenkel, mit Haut, roh |
| fisch | T410100 Lachs roh | T204100 Dorsch/Kabeljau, roh |
| pilze | K701100 Champignon roh |
| blumenkohl | G311100 Blumenkohl roh |
| kohlrabi | G331100 Kohlrabi roh |
| aubergine | G510100 Aubergine roh |
| kohl | G342100 Weißkohl roh | G341100 Rotkohl roh | G343100 Wirsing roh |
| bohnen | G710100 Bohne grün, roh | G760100 Erbse grün, roh |
| suesskartoffel | K420100 Batate/Süßkartoffel, roh |
| ingwer | R211200 Ingwer/Ingwerwurzel, roh |
| kraeuter | G250100 Petersilienblatt roh | G081100 Schnittlauch roh | G061000 Basilikum roh |
| radieschen | G691100 Radieschen roh |
| sellerie | G660100 Knollensellerie roh |
| kuerbis | G581000 Kürbis Hokkaido roh |
| chili | G554100 Pfefferschote rot, roh |
| mais_frisch | G570100 Zuckermais roh |
| orange | F603100 Orange roh | F606100 Mandarine roh |
| trauben | F310100 Weintraube roh |
| beeren | F301100 Erdbeere roh | F302100 Himbeere roh | F304100 Heidelbeere roh |
| birne | F130100 Birne roh |
| kiwi | F514100 Kiwi roh |
| exoten | F516100 Mango roh | F501100 Ananas roh |
| melone | F533100 Honigmelone roh | F535100 Wassermelone roh |
| steinobst | F220100 Pflaume roh | F203100 Pfirsich roh | F202100 Nektarine roh |
| trockenobst | H120100 Walnuss | H130100 Haselnuss | H810000 Studentenfutter |
| feinkostsalat | X1A2020 Kartoffelsalat mit Mayonnaise |
| dips | H960000 Hummus/Kichererbsenmus |
| fertiggericht | X4A9010 Weißkohl-Eintopf | X417113 Gemüse-Eintopf mit Wurst | X444343 Tomatensuppe gebunden |
| tkgemuese | G090100 Gemüsemischung Kaisergemüse, roh | G760200 Erbse grün, tiefgefroren |
| eis | S241000 Vanilleeis |
| tkfertig | T930100 Fischstäbchen (Alaska-Seelachs) paniert, tiefgefroren |
| zucker | S111000 Zucker weiß |
| couscous | C119200 Couscous (Hartweizen) roh |
| muesli | C512300 Müslimischung mit Trockenfrüchten, ungesüßt |
| oliven | H510802 Oliven grün, gesäuert, abgetropft |
| dosengemuese | G760902 Erbse grün, Konserve | G710902 Bohne grün, Konserve |
| obstkonserve | Y843143 Apfelmus |
| oel | Q180000 Rapsöl | Q120000 Olivenöl | Q320000 Sonnenblumenöl |
| essig | R121000 Weinessig |
| ketchup | R141100 Tomatenketchup |
| mayo | Q991000 Mayonnaise (Fertigprodukt) |
| senf | R132000 Senf mittelscharf |
| sojasauce | R143000 Sojasauce |
| bruehe | X416243 Gemüsebrühe |
| gewuerz | R114000 Speisesalz jodiert/Jodsalz |
| marmelade | S132000 Konfitüre extra |
| honig | S120000 Honig |
| nussnougat | S145000 Nuss-Nougat-Creme |
| erdnussbutter | H880200 Erdnussbutter/Erdnusscreme |
| wasser | N120000 Natürliches Mineralwasser |
| saft | F110600 Apfelsaft | F603600 Orangensaft | N256000 Fruchtsaftschorle Apfel |
| limo | N330000 Colagetränk koffeinhaltig | N310300 Orangenlimonade |
| bier | P163000 Pilsner Bier | P151100 Hefeweizen, naturtrüb |
| wein | P2A3000 Rotwein trocken | P210000 Weißwein trocken |
| spirituosen | P712000 Wodka | P733000 Whisky |
| kaffee | N410100 Kaffee (Getränk) |
| tee | N630000 Schwarztee (Getränk) | N720100 Kräutertee (Getränk) |
| schokolade | S539900 Vollmilchschokolade |
| kekse | D630400 Butterkekse (Mürbeteig) |
| chips | K280100 Kartoffelchips |
| gummi | S361000 Fruchtgummi |
| gemuese_sonst | Mittel aus G561100, G520100, G543100, G312100, G620100, G582100 |
| obst_sonst | Mittel aus F110100, F503100, F603100, F130100 |
| fleisch_sonst | Mittel aus U543100, U151100, V486100 |

## Getränke im Tagebuch

Wasser N120000 · Kaffee N410100 · Kaffee mit Milch N410200 · Cappuccino N414000 · Latte macchiato N418000 · Schwarztee N630000 · Grüntee N610100 · Kräutertee N720100 · Apfelsaft F110600 · Orangensaft F603600 · Apfelschorle N256000 · Cola N330000 · Cola mit Süßungsmitteln N331000 · Orangenlimonade N310300 · Eistee N019000 · Pils P163000 · Hefeweizen P151100 · Pils alkoholfrei P163100 · Radler P192000 · Rotwein trocken P2A3000 · Weißwein trocken P210000 · Vollmilch M111300 · Haferdrink C660000 · Sojadrink H841100

## Gerichte für „Frei eintragen“ (`www/gerichte.js`)

Grobe Richtwerte für Restaurant, Imbiss und Kantine, keine Messwerte einzelner Lokale.

- **Werte je 100 g:** Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut, CC BY 4.0), bezogen über das npm-Paket `@thereforejs/foods` 0.0.3 (Auszug aus dem BLS 4.0). Energie daraus berechnet (LMIV-Faktoren), Salz = Natrium × 2,5. Bearbeitet: zusammengesetzt, gerundet, Namen teils gekürzt.
- **Zusammengesetzte Gerichte:** aus den unten genannten BLS-Einträgen und Mengen berechnet. Mengen und Portionsgrößen sind Schätzungen, orientiert an üblichen Portionsangaben (u. a. Apotheken Umschau, Umweltverbände Österreich). Wo der BLS kein passendes Produkt hat, steht ein ähnliches (z. B. Dönerfleisch Kalb/Rind = halb Rinderhack, halb Rindersteak, beides gegrillt).
- **Vitamine und Mineralstoffe** (außer Natrium) sind für diese Gerichte nicht enthalten.
- **McDonald's, Burger King, KFC:** Angaben der Anbieter für Deutschland je Portion, zusammengetragen von nutriscan.app (Herbst 2026), abgerufen am 15.12.2026.
- **Vapiano:** offizielle Nährwertliste von Vapiano (https://www.vapiano.at/uploads/N%C3%A4hrwerte.pdf, Stand 21.10.2026, österreichische Seite; die deutsche Seite hat nur Allergene), abgerufen am 20.12.2026. 71 Gerichte, Werte je Portion (Portionsgewicht der Liste) für Energie, Eiweiß, Kohlenhydrate, Fett, Zucker, gesättigte Fettsäuren und Salz; Ballaststoffe nicht angegeben. Gerichtsnamen aus dem Layout der PDF zugeordnet (zweispaltig, Spalten einzeln geprüft) und in Groß-/Kleinschreibung gebracht, Tippfehler „Ristto“ → „Risotto“. Werte unverändert übernommen, auch wo sie auffallen (z. B. Pizza Bruschetta 15 g Salz laut Liste).
- **NORDSEE:** Produktseiten von nordsee.com (https://www.nordsee.com/de/produkte, alle Unterseiten), abgerufen am 20.12.2026. 42 Produkte, Werte **je 100 g** (NORDSEE nennt keine Portionsgewichte; in der App wird die Menge geschätzt, Kennzeichnung „100“ im 4. Feld von `GMARKEN`). Nicht übernommen: Fischsuppe „La mer“ (ohne Eiweißangabe) und Kids Burger Menü (ohne Nährwerte). Bei Snackboxen gelten die Werte laut NORDSEE für die normale Größe.
- Alle übrigen Gerichte sind einzelne BLS-Einträge mit geschätzter Portion je Gerichtsart.

| Gericht | Portion | kcal | Zusammensetzung |
|---|---|---|---|
| Döner im Brot mit Kalb/Rind | 400 g | 706 | 400 g Döner Kebab, Fladenbrot gefüllt mit Grillfleisch (Kalb/Rind), Rohkost und Sauce |
| Döner im Brot mit Hähnchen | 400 g | 797 | 400 g Döner Kebab, Fladenbrot gefüllt mit Grillfleisch (Geflügel), Rohkost und Sauce |
| Dürüm Döner (Yufka) | 420 g | 675 | 100 g Weizentortilla + 130 g Dönerfleisch Kalb/Rind + 40 g Eisbergsalat roh + 40 g Weißkohl roh + 30 g Tomate roh + 20 g Gurke roh + 60 g Joghurt-Dip mit Kräutern |
| Dürüm Döner mit Hähnchen | 420 g | 728 | 100 g Weizentortilla + 130 g Geflügel Dönerfleisch, gegrillt + 40 g Eisbergsalat roh + 40 g Weißkohl roh + 30 g Tomate roh + 20 g Gurke roh + 60 g Joghurt-Dip mit Kräutern |
| Döner Box mit Pommes | 390 g | 761 | 130 g Dönerfleisch Kalb/Rind + 170 g Pommes frites + 30 g Eisbergsalat roh + 60 g Joghurt-Dip mit Kräutern |
| Döner Box mit Reis | 420 g | 571 | 130 g Dönerfleisch Kalb/Rind + 200 g Reis gekocht + 40 g Eisbergsalat roh + 50 g Joghurt-Dip mit Kräutern |
| Döner Box mit Salat (ohne Beilage) | 440 g | 445 | 150 g Dönerfleisch Kalb/Rind + 80 g Eisbergsalat roh + 60 g Weißkohl roh + 50 g Tomate roh + 40 g Gurke roh + 60 g Joghurt-Dip mit Kräutern |
| Dönerteller mit Pommes und Salat | 550 g | 1066 | 180 g Dönerfleisch Kalb/Rind + 200 g Pommes frites + 100 g Gemischter Salat mit Essigmarinade + 70 g Joghurt-Dip mit Kräutern |
| Dönerteller mit Reis und Salat | 550 g | 813 | 180 g Dönerfleisch Kalb/Rind + 200 g Reis gekocht + 100 g Gemischter Salat mit Essigmarinade + 70 g Joghurt-Dip mit Kräutern |
| Dönerteller mit Hähnchen, Pommes und Salat | 550 g | 1140 | 180 g Geflügel Dönerfleisch, gegrillt + 200 g Pommes frites + 100 g Gemischter Salat mit Essigmarinade + 70 g Joghurt-Dip mit Kräutern |
| Vegetarischer Döner mit Schafskäse | 380 g | 550 | 380 g Döner vegetarisch, Fladenbrot gefüllt mit Rohkost, Schafskäse und Sauce |
| Falafel im Brot | 350 g | 545 | 350 g Falafel frittiert, in Fladenbrot, vegetarisch gefüllt |
| Falafel-Dürüm | 400 g | 609 | 100 g Weizentortilla + 120 g Falafel (Kichererbsenbällchen) frittiert + 50 g Eisbergsalat roh + 40 g Weißkohl roh + 30 g Tomate roh + 60 g Joghurt-Dip mit Kräutern |
| Falafelteller mit Hummus und Salat | 450 g | 873 | 150 g Falafel (Kichererbsenbällchen) frittiert + 80 g Hummus/Kichererbsenmus + 120 g Gemischter Salat mit Essigmarinade + 60 g Weizenfladenbrot + 40 g Joghurt-Dip mit Kräutern |
| Halloumi im Brot | 450 g | 810 | 140 g Weizenfladenbrot + 120 g Halloumi Grillkäse, gegrillt + 60 g Eisbergsalat roh + 40 g Tomate roh + 30 g Gurke roh + 60 g Joghurt-Dip mit Kräutern |
| Halloumi-Dürüm | 380 g | 723 | 100 g Weizentortilla + 110 g Halloumi Grillkäse, gegrillt + 50 g Eisbergsalat roh + 40 g Tomate roh + 20 g Gurke roh + 60 g Joghurt-Dip mit Kräutern |
| Lahmacun (türkische Pizza) | 200 g | 435 | 200 g Türkische Pizza (Lahmacun) ungefüllt |
| Lahmacun mit Salat und Sauce | 300 g | 550 | 300 g Türkische Pizza (Lahmacun) gefüllt mit Salat und Sauce |
| Lahmacun mit Dönerfleisch | 400 g | 746 | 400 g Türkische Pizza (Lahmacun) gefüllt mit Grillfleisch (Geflügel), Rohkost und Sauce |
| Gyros Pita | 360 g | 636 | 110 g Weizenfladenbrot + 130 g Gyros (Schweinefleisch) gebraten + 40 g Tomate roh + 20 g z + 60 g Tsatsiki |
| Currywurst mit Pommes | 400 g | 868 | 400 g Currywurst mit Pommes frites |
| Currywurst mit Brötchen | 260 g | 578 | 260 g Currywurst mit Curryketchup und Brötchen |
| Currywurst ohne Beilage | 200 g | 405 | 200 g Currywurst mit Curryketchup |
| Bratwurst im Brötchen | 190 g | 486 | 190 g Bratwurst mit Brötchen und Senf |
| Rostbratwurst im Brötchen | 170 g | 377 | 170 g Rostbratwurst mit Brötchen und Senf |
| Bockwurst mit Brötchen | 190 g | 483 | 190 g Bockwurst mit Brötchen und Senf |
| Bockwurst mit Kartoffelsalat | 380 g | 702 | 380 g Bockwurst mit Kartoffelsalat und Senf |
| Wiener Würstchen mit Kartoffelsalat | 350 g | 691 | 350 g Wiener Würstchen mit Kartoffelsalat und Senf |
| Hot Dog | 170 g | 392 | 170 g Hot Dog |
| Pommes klein | 120 g | 286 | 120 g Pommes frites |
| Pommes mittel | 170 g | 406 | 170 g Pommes frites |
| Pommes groß | 250 g | 597 | 250 g Pommes frites |
| Pommes mit Mayo | 200 g | 632 | 200 g Pommes frites mit Mayonnaise |
| Pommes mit Ketchup | 200 g | 432 | 200 g Pommes frites mit Ketchup |
| Pommes rot-weiß | 220 g | 553 | 170 g Pommes frites + 25 g Tomatenketchup + 25 g Salatmayonnaise (Fertigprodukt) |
| Pommes Spezial (niederländisch) | 255 g | 633 | 170 g Pommes frites + 40 g Salatmayonnaise (Fertigprodukt) + 25 g Curry-Gewürzketchup + 20 g z |
| Süßkartoffelpommes | 170 g | 511 | 170 g Batate/Süßkartoffel, frittiert, gesalzen |
| Frikandel Spezial | 170 g | 411 | 100 g Currybratwurst gebraten ohne Fett (Pfanne) + 25 g Salatmayonnaise (Fertigprodukt) + 25 g Curry-Gewürzketchup + 20 g z |
| Frikadelle im Brötchen | 200 g | 533 | 200 g Frikadelle mit Brötchen und Tomatenketchup |
| Leberkäse im Brötchen | 160 g | 451 | 160 g Brötchen mit Fleischkäse |
| Fischbrötchen mit Backfisch | 220 g | 502 | 220 g Backfisch-Brötchen mit Kabeljau |
| Fischbrötchen mit Matjes | 170 g | 318 | 170 g Matjes-Brötchen |
| Fischbrötchen mit Bismarckhering | 180 g | 321 | 70 g Weizenbrötchen + 80 g Rollmops mariniert, abgetropft + 20 g z + 10 g Eisbergsalat roh |
| Krabbenbrötchen | 170 g | 333 | 70 g Weizenbrötchen + 70 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) + 20 g Remouladensauce, gestreckt mit saurer Sahne + 10 g Eisbergsalat roh |
| Backfisch mit Kartoffelsalat | 430 g | 822 | 180 g Kabeljaufilet im Backteig (mit Bier) frittiert + 220 g Kartoffelsalat mit Mayonnaise + 30 g Remouladensauce, gestreckt mit saurer Sahne |
| Backfisch mit Pommes und Remoulade | 410 g | 961 | 180 g Kabeljaufilet im Backteig (mit Bier) frittiert + 200 g Pommes frites + 30 g Remouladensauce, gestreckt mit saurer Sahne |
| Kibbeling mit Sauce | 240 g | 557 | 200 g Kabeljaufilet im Backteig (mit Bier) frittiert + 40 g Remouladensauce, gestreckt mit saurer Sahne |
| Fish and Chips | 420 g | 929 | 420 g Fish and Chips (mit Rotbarsch) |
| Halbes Hähnchen | 350 g | 899 | 350 g Grillhähnchen |
| Halbes Hähnchen mit Pommes | 550 g | 1376 | 350 g Grillhähnchen + 200 g Pommes frites |
| Schaschlik mit Pommes | 400 g | 699 | 400 g Schaschlik mit Pommes frites und Tomatenketchup |
| Schnitzelbrötchen | 225 g | 556 | 70 g Weizenbrötchen + 130 g Schweineschnitzel paniert, gebraten + 10 g Eisbergsalat roh + 15 g Salatmayonnaise (Fertigprodukt) |
| Mettbrötchen (1 Hälfte) | 78 g | 195 | 30 g Weizenbrötchen + 40 g Mett + 8 g z |
| Belegtes Brötchen mit Käse | 131 g | 361 | 65 g Weizenbrötchen + 8 g Süßrahmbutter + 30 g Gouda 48 % Fett i. Tr. + 8 g Eisbergsalat roh + 20 g Tomate roh |
| Belegtes Brötchen mit Schinken | 131 g | 291 | 65 g Weizenbrötchen + 8 g Süßrahmbutter + 35 g Schwein Kochschinken, Kochpökelware + 8 g Eisbergsalat roh + 15 g Gurke roh |
| Belegtes Brötchen mit Salami | 121 g | 339 | 65 g Weizenbrötchen + 8 g Süßrahmbutter + 25 g Salami + 8 g Eisbergsalat roh + 15 g Gurke roh |
| Belegtes Baguette Tomate-Mozzarella | 220 g | 439 | 220 g Baguette-Brötchen mit Tomate-Mozzarella |
| Panini mit Schinken und Käse | 225 g | 506 | 110 g Weizenbaguette + 40 g Schwein Kochschinken, Kochpökelware + 45 g Gouda 48 % Fett i. Tr. + 30 g Tomate roh |
| Club Sandwich mit Pommes | 400 g | 845 | 280 g Clubsandwich mit Hähnchenbrustfilet, Tomaten, Speck und Mayonnaise + 120 g Pommes frites |
| Pizza Margherita | 420 g | 998 | 420 g Pizza Margherita (mit Tomatensauce, Mozzarella) |
| Pizza Salami | 440 g | 1103 | 440 g Pizza Salame (mit Tomatensauce, Mozzarella, Salami, Oliven, Peperoni) |
| Pizza Funghi | 450 g | 909 | 450 g Pizza al funghi (mit Tomatensauce, Champignons, Mozzarella) |
| Pizza Prosciutto (Schinken) | 440 g | 984 | 440 g Pizza Prosciutto (mit Tomatensauce, Kochschinken, Mozzarella) |
| Pizza Hawaii | 460 g | 952 | 460 g Pizza Hawaii (mit Tomatensauce, Mozzarella, Ananas, Schinken) |
| Pizza Tonno (Thunfisch) | 460 g | 1049 | 460 g Pizza tonno (mit Tomatensauce, Mozzarella, Thunfisch, Sardellen, Oliven, Zwiebeln) |
| Pizza Quattro Formaggi | 450 g | 1153 | 380 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 40 g Gouda 48 % Fett i. Tr. + 30 g Gorgonzola mind. 48 % Fett i. Tr. |
| Pizza Quattro Stagioni | 480 g | 699 | 480 g Pizza quattro stagioni (mit Tomatensauce, Artischocken, Champignons, Paprika, Kochschinken) |
| Pizza Spezial / Speciale | 460 g | 1135 | 460 g Pizza Spezial (mit Tomatensauce, Mozzarella, Schinken, Salami) |
| Pizza Napoli | 430 g | 965 | 430 g Pizza Napoli (mit Tomatensauce, Mozzarella, Sardellenfilets, Oliven, Kapern) |
| Pizza Frutti di Mare | 450 g | 952 | 450 g Pizza marinara (mit Tomatensauce, Mozzarella, Meeresfrüchten) |
| Pizza Siciliana | 440 g | 1024 | 440 g Pizza siciliana (mit Tomatensauce, Mozzarella, Anchovis, Oliven) |
| Pizza Vegetaria (Gemüse) | 490 g | 1004 | 400 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 90 g Gemüsemischung gebraten |
| Pizza Diavolo (scharfe Salami) | 450 g | 1128 | 450 g Pizza Salame (mit Tomatensauce, Mozzarella, Salami, Oliven, Peperoni) |
| Pizza Prosciutto e Funghi | 470 g | 953 | 420 g Pizza Prosciutto (mit Tomatensauce, Kochschinken, Mozzarella) + 50 g Champignon roh |
| Pizza Parma mit Rucola | 475 g | 1136 | 400 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 40 g Parmaschinken + 20 g Rucola roh + 15 g Parmesan mind. 30 % Fett i. Tr. |
| Pizza Spinaci | 480 g | 1006 | 400 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 80 g Blattspinat gedünstet (mit Fett und Salz) |
| Pizza Bolognese | 480 g | 1090 | 390 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 90 g Bologneser Sauce mit Rinderhackfleisch |
| Pizza Döner | 540 g | 1214 | 400 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 100 g Dönerfleisch Kalb/Rind + 40 g Joghurt-Dip mit Kräutern |
| Pizza Calzone | 500 g | 1234 | 500 g Pizza Spezial (mit Tomatensauce, Mozzarella, Schinken, Salami) |
| Pizza Margherita klein (26 cm) | 320 g | 760 | 320 g Pizza Margherita (mit Tomatensauce, Mozzarella) |
| Pizzabrötchen mit Kräuterbutter | 175 g | 604 | 150 g Pizzateig (mit Hefe) gebacken + 25 g Kräuterbutter |
| Pinsa Margherita | 380 g | 903 | 380 g Pizza Margherita (mit Tomatensauce, Mozzarella) |
| Pinsa mit Parmaschinken und Rucola | 420 g | 982 | 360 g Pizza Margherita (mit Tomatensauce, Mozzarella) + 40 g Parmaschinken + 20 g Rucola roh |
| Flammkuchen Elsässer Art | 320 g | 747 | 320 g Flammkuchen Elsässer Art |
| Flammkuchen vegetarisch | 340 g | 750 | 340 g Flammkuchen vegetarisch |
| Flammkuchen mit Lachs | 350 g | 742 | 290 g Flammkuchen vegetarisch + 60 g Lachs geräuchert (Räucherlachs) |
| Focaccia | 142 g | 436 | 130 g Weizenbaguette + 12 g Olivenöl |
| Spaghetti Bolognese | 450 g | 737 | 450 g Eierteigwaren mit Bologneser Sauce |
| Spaghetti Carbonara | 420 g | 700 | 420 g Eierteigwaren mit Carbonara Sauce |
| Spaghetti Napoli (Tomatensauce) | 430 g | 555 | 430 g Eierteigwaren mit Tomatensauce (aus frischen Tomaten) |
| Spaghetti Aglio e Olio | 350 g | 660 | 350 g Spaghetti Aglio e olio (Teigwaren eifrei, mit Knoblauch und Öl) |
| Spaghetti mit Meeresfrüchten (Frutti di Mare) | 550 g | 686 | 280 g Teigwaren eifrei (mit Salz gekocht) + 60 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) + 50 g Miesmuschel gekocht + 30 g Tintenfisch gebraten ohne Fett (Pfanne) + 120 g Tomatensauce italienische Art + 10 g Olivenöl |
| Spaghetti alle Vongole | 438 g | 671 | 300 g Teigwaren eifrei (mit Salz gekocht) + 120 g Miesmuschel gekocht + 18 g Olivenöl |
| Penne all'Arrabbiata | 430 g | 555 | 430 g Eierteigwaren mit Tomatensauce (aus frischen Tomaten) |
| Pasta mit Pesto | 380 g | 845 | 380 g Teigwaren eifrei, mit Pesto verde |
| Pasta mit Lachs-Sahne-Sauce | 480 g | 776 | 270 g Teigwaren eifrei (mit Salz gekocht) + 80 g Lachssteaks gebraten + 130 g Grundsauce hell/weiß mit Sahne |
| Pasta Quattro Formaggi | 400 g | 786 | 400 g Eierteigwaren mit vier Käsesorten |
| Pasta mit Gorgonzolasauce | 420 g | 700 | 420 g Eierteigwaren mit Gorgonzolasauce |
| Tagliatelle mit Steinpilzen | 440 g | 549 | 270 g Teigwaren eifrei (mit Salz gekocht) + 170 g Steinpilze gedünstet, in Grundsauce hell/weiß mit Sahne |
| Pasta mit Trüffel | 425 g | 729 | 280 g Teigwaren eifrei (mit Salz gekocht) + 120 g Grundsauce hell/weiß mit Sahne + 15 g Parmesan mind. 30 % Fett i. Tr. + 10 g Süßrahmbutter |
| Tortellini in Schinken-Sahne-Sauce | 440 g | 654 | 280 g Eier-Frischteigwaren Ravioli (Fleischfüllung) gekocht + 150 g Sahne-Schinkensauce von heller/weißer Grundsauce mit Sahne + 10 g Parmesan mind. 30 % Fett i. Tr. |
| Tortellini mit Spinat-Ricotta | 440 g | 427 | 300 g Eierteigwaren Tortelloni (Ricotta-Spinat-Füllung) getrocknet, gekocht + 130 g Tomatensauce italienische Art + 10 g Parmesan mind. 30 % Fett i. Tr. |
| Ravioli mit Fleischfüllung in Tomatensauce | 400 g | 454 | 400 g Eier-Frischteigwaren Ravioli, mit Hackfleischfüllung, in Tomatensauce von heller/weißer Grundsauce |
| Gnocchi mit Tomatensauce | 460 g | 541 | 300 g Gnocchi gekocht + 150 g Tomatensauce italienische Art + 10 g Parmesan mind. 30 % Fett i. Tr. |
| Gnocchi mit Gorgonzolasauce | 430 g | 733 | 300 g Gnocchi gekocht + 130 g Gorgonzolasauce |
| Gnocchi mit Pesto | 350 g | 691 | 300 g Gnocchi gekocht + 50 g Pesto verde |
| Lasagne Bolognese | 450 g | 887 | 450 g Lasagne al forno, Teigwaren geschichtet mit Bechamel- und Bologneser Sauce, mit Käse überbacken |
| Gemüselasagne | 430 g | 592 | 430 g Lasagnette (Teigwaren) mit Ricotta und Tomaten mit Spinat gedünstet |
| Cannelloni | 380 g | 897 | 380 g Cannelloni al forno, Teigwaren gefüllt mit Bologneser Sauce, mit Käse überbacken |
| Maccheroni al Forno | 320 g | 911 | 320 g Auflauf aus Eier-Frischteigwaren mit Sahne-Käsesauce und Chester überbacken |
| Risotto mit Parmesan | 380 g | 621 | 380 g Risotto mit Butter und Parmesan |
| Risotto mit Pilzen | 410 g | 626 | 320 g Risotto mit Butter und Parmesan + 90 g Steinpilze gedünstet |
| Spargelrisotto | 380 g | 414 | 380 g Spargelrisotto |
| Gemüserisotto | 380 g | 460 | 380 g Gemüserisotto |
| Saltimbocca mit Beilage | 500 g | 847 | 220 g Kalbsschnitzel gebraten mit Parmaschinken (Saltimbocca) und Sauce + 180 g Kartoffeln (als Pellkartoffeln) gebraten + 100 g Gemüsemischung gebraten |
| Ossobuco mit Risotto | 480 g | 694 | 280 g Ossobuco alla milanese (Kalbsbeinscheiben geschmort) + 200 g Risotto mit Butter und Parmesan |
| Vitello Tonnato | 180 g | 444 | 120 g Kalbfleisch gekocht (mit Fett und Salz) + 60 g Thunfischaufstrich mit Mayonnaise |
| Antipasti-Teller | 250 g | 267 | 250 g Antipasti-Teller (Gemüse und Pilze gegart, mit Thunfisch und Parmaschinken) |
| Bruschetta (3 Stück) | 202 g | 357 | 90 g Weizenbaguette + 100 g Tomate roh + 12 g Olivenöl |
| Caprese (Tomate-Mozzarella) | 250 g | 462 | 250 g Tomate-Mozzarella (Caprese) |
| Carpaccio vom Rind | 134 g | 268 | 90 g Rind Filet/Lende, roh + 12 g Olivenöl + 12 g Parmesan mind. 30 % Fett i. Tr. + 20 g Rucola roh |
| Minestrone | 350 g | 153 | 350 g Gemüsesuppe italienisch (Minestrone) |
| Parmigiana (Auberginenauflauf) | 350 g | 538 | 350 g Auberginenscheiben gebraten, mit Tomatensauce (aus Tomaten Konserve) und Käse überbacken |
| Calamari fritti mit Aioli | 210 g | 540 | 180 g Tintenfischringe im Backteig (mit Bier) frittiert + 30 g Aioli |
| Hamburger (klein) | 120 g | 228 | 120 g Hamburger |
| Cheeseburger (klein) | 130 g | 262 | 130 g Cheeseburger |
| Hamburger im Restaurant (180 g Fleisch) | 330 g | 819 | 90 g Weizenbrötchen mit Sesam + 140 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 20 g Eisbergsalat roh + 30 g Tomate roh + 15 g z + 20 g Salatmayonnaise (Fertigprodukt) + 15 g Tomatenketchup |
| Cheeseburger im Restaurant (180 g Fleisch) | 360 g | 909 | 90 g Weizenbrötchen mit Sesam + 140 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 30 g Schmelzkäse schnittfest, mind. 45 % Fett i. Tr. + 20 g Eisbergsalat roh + 30 g Tomate roh + 15 g z + 20 g Salatmayonnaise (Fertigprodukt) + 15 g Tomatenketchup |
| Bacon Cheeseburger im Restaurant | 370 g | 984 | 90 g Weizenbrötchen mit Sesam + 140 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 30 g Schmelzkäse schnittfest, mind. 45 % Fett i. Tr. + 25 g Schwein Frühstücksspeck, Rohpökelware, geräuchert, gebraten ohne Fett (Pfanne) + 20 g Eisbergsalat roh + 30 g Tomate roh + 20 g Salatmayonnaise (Fertigprodukt) + 15 g Barbecuesauce/Grillsauce |
| Doppelter Cheeseburger im Restaurant | 505 g | 1388 | 90 g Weizenbrötchen mit Sesam + 280 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 50 g Schmelzkäse schnittfest, mind. 45 % Fett i. Tr. + 20 g Eisbergsalat roh + 30 g Tomate roh + 20 g Salatmayonnaise (Fertigprodukt) + 15 g Tomatenketchup |
| Smash Burger (doppelt) | 300 g | 867 | 75 g Weizenbrötchen mit Sesam + 130 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 40 g Schmelzkäse schnittfest, mind. 45 % Fett i. Tr. + 25 g Salatmayonnaise (Fertigprodukt) + 15 g Gurke roh + 15 g z |
| Chicken Burger im Restaurant | 305 g | 749 | 90 g Weizenbrötchen mit Sesam + 130 g Hähnchen im Teig frittiert + 25 g Eisbergsalat roh + 30 g Tomate roh + 30 g Salatmayonnaise (Fertigprodukt) |
| Veggie-Burger im Restaurant | 290 g | 584 | 90 g Weizenbrötchen mit Sesam + 120 g Gemüsebratlinge vegan, gebraten + 25 g Eisbergsalat roh + 30 g Tomate roh + 25 g Salatmayonnaise (Fertigprodukt) |
| Vegan Burger (Tofu) | 260 g | 472 | 260 g Tofu-Burger vegan |
| Halloumi-Burger | 280 g | 753 | 90 g Weizenbrötchen mit Sesam + 110 g Halloumi Grillkäse, gegrillt + 25 g Eisbergsalat roh + 30 g Tomate roh + 25 g Salatmayonnaise (Fertigprodukt) |
| Pulled Pork Burger | 310 g | 659 | 90 g Weizenbrötchen mit Sesam + 130 g Schweinebraten (Pulled Pork) Konserve + 40 g Barbecuesauce/Grillsauce + 50 g Coleslaw (Kraut, Möhre, Mayonnaise) |
| Fischburger | 220 g | 440 | 220 g Fischburger mit Seelachs |
| Burger mit Pommes (Menü) | 515 g | 1310 | 90 g Weizenbrötchen mit Sesam + 140 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 30 g Schmelzkäse schnittfest, mind. 45 % Fett i. Tr. + 20 g Eisbergsalat roh + 30 g Tomate roh + 20 g Salatmayonnaise (Fertigprodukt) + 15 g Tomatenketchup + 170 g Pommes frites |
| Chicken Nuggets (6 Stück) | 110 g | 274 | 110 g Hähnchen im Teig frittiert |
| Chicken Wings (8 Stück) | 230 g | 639 | 200 g Hähnchen Flügel, mit Haut, mariniert, gegrillt + 30 g Barbecuesauce/Grillsauce |
| Spareribs mit Pommes | 520 g | 1146 | 300 g Schwein Dicke Rippe gebraten ohne Fett (Ofen) + 50 g Barbecuesauce/Grillsauce + 170 g Pommes frites |
| Pulled Pork mit Coleslaw | 340 g | 617 | 180 g Schweinebraten (Pulled Pork) Konserve + 40 g Barbecuesauce/Grillsauce + 120 g Coleslaw (Kraut, Möhre, Mayonnaise) |
| Coleslaw | 120 g | 218 | 120 g Coleslaw (Kraut, Möhre, Mayonnaise) |
| Onion Rings (8 Stück) | 120 g | 271 | 120 g Zwiebelringe im Backteig (mit Bier) frittiert |
| Mozzarella Sticks (6 Stück) | 130 g | 383 | 130 g Mozzarella paniert, frittiert |
| Mac and Cheese | 350 g | 688 | 350 g Eierteigwaren mit vier Käsesorten |
| Caesar Salad mit Hähnchen | 360 g | 619 | 150 g Eisbergsalat roh + 120 g Hähnchenbrustfilet gebraten + 50 g Caesar-Dressing + 15 g Parmesan mind. 30 % Fett i. Tr. + 25 g Weißbrotwürfel geröstet in Butter (Croutons) |
| Burrito mit Hackfleisch | 320 g | 926 | 320 g Burrito gefüllt mit Gemüse, Rinderhackfleisch und Käse |
| Burrito vegetarisch | 350 g | 844 | 350 g Burrito gefüllt mit Gemüse, Pilzen und Käse |
| Burrito mit Hähnchen | 430 g | 756 | 90 g Weizentortilla + 110 g Hähnchenbrustfilet gebraten + 90 g Reis gekocht + 50 g Kidneybohnen gedünstet + 25 g Chester (Cheddar) mind. 50 % Fett i. Tr. + 40 g Spanische Sauce (Salsa) + 25 g Sauerrahm/Saure Sahne, mind. 10 % Fett |
| Tacos (3 Stück) | 285 g | 684 | 45 g Tortillachips (Nachos) + 100 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 30 g Eisbergsalat roh + 40 g Tomate roh + 30 g Chester (Cheddar) mind. 50 % Fett i. Tr. + 40 g Spanische Sauce (Salsa) |
| Quesadilla mit Käse | 270 g | 722 | 120 g Weizentortilla + 80 g Chester (Cheddar) mind. 50 % Fett i. Tr. + 30 g Gemüsepaprika rot, gebraten ohne Fett (Pfanne) + 40 g Spanische Sauce (Salsa) |
| Quesadilla mit Hähnchen | 340 g | 776 | 120 g Weizentortilla + 60 g Chester (Cheddar) mind. 50 % Fett i. Tr. + 90 g Hähnchenbrustfilet gebraten + 30 g Gemüsepaprika rot, gebraten ohne Fett (Pfanne) + 40 g Spanische Sauce (Salsa) |
| Enchiladas | 430 g | 951 | 110 g Weizentortilla + 100 g Rind Hackfleisch, gebraten ohne Fett (Pfanne) + 50 g Chester (Cheddar) mind. 50 % Fett i. Tr. + 120 g Tomatensauce italienische Art + 50 g Kidneybohnen gedünstet |
| Fajitas mit Hähnchen | 510 g | 771 | 120 g Weizentortilla + 150 g Hähnchenbrustfilet gebraten + 130 g Gemüsemischung gebraten + 40 g Avocadocreme (Guacamole) + 30 g Sauerrahm/Saure Sahne, mind. 10 % Fett + 40 g Spanische Sauce (Salsa) |
| Fajitas mit Rind | 510 g | 828 | 120 g Weizentortilla + 150 g Rindersteak gebraten (mit Fett und Salz) + 130 g Gemüsemischung gebraten + 40 g Avocadocreme (Guacamole) + 30 g Sauerrahm/Saure Sahne, mind. 10 % Fett + 40 g Spanische Sauce (Salsa) |
| Nachos mit Käse überbacken | 270 g | 922 | 120 g Tortillachips (Nachos) + 70 g Chester (Cheddar) mind. 50 % Fett i. Tr. + 50 g Spanische Sauce (Salsa) + 30 g Sauerrahm/Saure Sahne, mind. 10 % Fett |
| Chili con Carne | 400 g | 628 | 400 g Chili con carne (mit Rinderhackfleisch) |
| Chili sin Carne | 400 g | 278 | 400 g Chili sin carne |
| Guacamole mit Nachos | 160 g | 396 | 100 g Avocadocreme (Guacamole) + 60 g Tortillachips (Nachos) |
| Burrito Bowl mit Hähnchen | 560 g | 616 | 180 g Reis gekocht + 120 g Hähnchenbrustfilet gebraten + 70 g Kidneybohnen gedünstet + 50 g Zuckermais Konserve, abgetropft + 50 g Avocadocreme (Guacamole) + 50 g Spanische Sauce (Salsa) + 40 g Eisbergsalat roh |
| Gebratene Nudeln mit Hähnchen | 450 g | 507 | 450 g Bami Goreng (Eierteigwaren gebraten mit Gemüse und Hähnchenfleisch) |
| Gebratene Nudeln mit Gemüse | 445 g | 545 | 280 g Eierteigwaren (mit Salz gekocht) + 140 g Gemüsemischung gebraten + 10 g Rapsöl/Rüböl + 15 g Sojasauce/Sojasoße |
| Gebratene Nudeln mit Ente | 493 g | 772 | 260 g Eierteigwaren (mit Salz gekocht) + 100 g Gemüsemischung gebraten + 110 g Ente Fleisch, mit Haut, gegrillt + 8 g Rapsöl/Rüböl + 15 g Sojasauce/Sojasoße |
| Gebratener Reis mit Ei und Gemüse | 450 g | 568 | 280 g Reis gekocht + 90 g Gemüsemischung gebraten + 60 g Rührei gebraten + 8 g Rapsöl/Rüböl + 12 g Sojasauce/Sojasoße |
| Nasi Goreng | 420 g | 463 | 420 g Nasi Goreng (Reis gebraten mit Gemüse und Schweinefleisch) |
| Bami Goreng | 430 g | 484 | 430 g Bami Goreng (Eierteigwaren gebraten mit Gemüse und Hähnchenfleisch) |
| Pad Thai mit Garnelen | 510 g | 786 | 270 g Reisnudeln gekocht + 80 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) + 50 g Rührei gebraten + 50 g Sojasprossen gedünstet (mit Fett und Salz) + 20 g Erdnuss geröstet + 15 g Rapsöl/Rüböl + 10 g Zucker weiß (Raffinadezucker/Weißzucker) + 15 g Fischsauce |
| Pad Thai mit Hähnchen | 520 g | 827 | 270 g Reisnudeln gekocht + 90 g Hähnchenbrustfilet gebraten + 50 g Rührei gebraten + 50 g Sojasprossen gedünstet (mit Fett und Salz) + 20 g Erdnuss geröstet + 15 g Rapsöl/Rüböl + 10 g Zucker weiß (Raffinadezucker/Weißzucker) + 15 g Fischsauce |
| Pad Thai mit Tofu | 517 g | 852 | 270 g Reisnudeln gekocht + 90 g Tofu gebraten (mit Fett und Salz) + 50 g Rührei gebraten + 50 g Sojasprossen gedünstet (mit Fett und Salz) + 20 g Erdnuss geröstet + 12 g Rapsöl/Rüböl + 10 g Zucker weiß (Raffinadezucker/Weißzucker) + 15 g Sojasauce/Sojasoße |
| Thai-Curry rot mit Hähnchen und Reis | 595 g | 783 | 110 g Hähnchenbrustfilet gebraten + 130 g Kokosmilch/Kokosnussmilch + 15 g Currypaste rot + 120 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Thai-Curry grün mit Hähnchen und Reis | 595 g | 783 | 110 g Hähnchenbrustfilet gebraten + 130 g Kokosmilch/Kokosnussmilch + 15 g Currypaste rot + 120 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Thai-Curry mit Tofu und Reis | 595 g | 842 | 110 g Tofu gebraten (mit Fett und Salz) + 130 g Kokosmilch/Kokosnussmilch + 15 g Currypaste rot + 120 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Thai-Curry mit Ente und Reis | 595 g | 939 | 120 g Ente Fleisch, mit Haut, gegrillt + 130 g Kokosmilch/Kokosnussmilch + 15 g Currypaste rot + 110 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Massaman Curry mit Reis | 545 g | 897 | 100 g Rindersteak gebraten (mit Fett und Salz) + 130 g Kokosmilch/Kokosnussmilch + 15 g Currypaste rot + 80 g Salzkartoffeln (Kartoffeln mit Salz gekocht) + 20 g Erdnuss geröstet + 200 g Reis gekocht |
| Hähnchen süß-sauer mit Reis | 570 g | 819 | 140 g Hähnchen im Teig frittiert + 130 g süßsauer + 80 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Schweinefleisch süß-sauer mit Reis | 560 g | 756 | 130 g Schweineschnitzel paniert, gebraten + 130 g süßsauer + 80 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Hähnchen mit Erdnusssauce und Reis | 540 g | 816 | 130 g Hähnchenbrustfilet gebraten + 60 g Kokosmilch/Kokosnussmilch + 30 g Erdnussmus + 100 g Gemüsemischung gebraten + 220 g Reis gekocht |
| Hähnchen mit Cashewkernen und Reis | 535 g | 772 | 130 g Hähnchenbrustfilet gebraten + 25 g Cashewkern geröstet ohne Fett + 130 g Gemüsemischung gebraten + 10 g Rapsöl/Rüböl + 20 g Sojasauce/Sojasoße + 220 g Reis gekocht |
| Rindfleisch mit Zwiebeln und Reis | 522 g | 668 | 130 g Rindersteak gebraten (mit Fett und Salz) + 80 g z + 60 g Gemüsemischung gebraten + 12 g Rapsöl/Rüböl + 20 g Sojasauce/Sojasoße + 220 g Reis gekocht |
| Rindfleisch mit Gemüse (Chop Suey) und Reis | 550 g | 676 | 120 g Rindersteak gebraten (mit Fett und Salz) + 180 g Gemüsemischung gebraten + 10 g Rapsöl/Rüböl + 20 g Sojasauce/Sojasoße + 220 g Reis gekocht |
| Knusprige Ente mit Reis | 505 g | 767 | 160 g Ente Fleisch, mit Haut, gegrillt + 100 g Gemüsemischung gebraten + 20 g Sojasauce/Sojasoße + 5 g Zucker weiß (Raffinadezucker/Weißzucker) + 220 g Reis gekocht |
| Gebratener Tofu mit Gemüse und Reis | 568 g | 730 | 150 g Tofu gebraten (mit Fett und Salz) + 170 g Gemüsemischung gebraten + 8 g Rapsöl/Rüböl + 20 g Sojasauce/Sojasoße + 220 g Reis gekocht |
| Frühlingsrolle groß (1 Stück) | 100 g | 292 | 100 g Frühlingsrollen gefüllt mit Gemüse und Schweinefleisch, frittiert |
| Mini-Frühlingsrollen (6 Stück) | 120 g | 336 | 120 g Frühlingsrollen vegetarisch gefüllt mit Gemüse, frittiert |
| Sommerrolle mit Garnelen (1 Stück) | 145 g | 132 | 60 g Reisnudeln gekocht + 30 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) + 30 g Eisbergsalat roh + 15 g Gurke roh + 10 g Reisnudeln roh |
| Gyoza (6 Stück) | 145 g | 232 | 130 g Eier-Frischteigwaren Ravioli (Fleischfüllung) gekocht, gebraten ohne Fett (Pfanne) + 5 g Rapsöl/Rüböl + 10 g Sojasauce/Sojasoße |
| Dim Sum gemischt (6 Stück) | 160 g | 213 | 150 g Eier-Frischteigwaren Ravioli (Fleischfüllung) gedämpft + 10 g Sojasauce/Sojasoße |
| Wan-Tan-Suppe | 320 g | 108 | 70 g Eier-Frischteigwaren Ravioli (Fleischfüllung) gekocht + 250 g Brühe |
| Peking-Suppe (sauer-scharf) | 300 g | 162 | 300 g Chinesische Suppe scharf, mit Hähnchenbrustfilet |
| Tom Kha Gai | 350 g | 293 | 90 g Kokosmilch/Kokosnussmilch + 180 g Brühe + 50 g Hähnchenbrustfilet gebraten + 30 g Champignon roh |
| Tom Yam | 370 g | 85 | 250 g Brühe + 50 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) + 40 g Champignon roh + 30 g Tomate roh |
| Misosuppe | 250 g | 27 | 250 g Misosuppe |
| Pho Bo (Rindfleisch) | 710 g | 374 | 200 g Reisnudeln gekocht + 80 g Rindersteak gebraten (mit Fett und Salz) + 400 g Brühe + 30 g Sojasprossen gedünstet (mit Fett und Salz) |
| Pho Ga (Hähnchen) | 710 g | 343 | 200 g Reisnudeln gekocht + 80 g Hähnchenbrustfilet gebraten + 400 g Brühe + 30 g Sojasprossen gedünstet (mit Fett und Salz) |
| Pho mit Tofu | 710 g | 385 | 200 g Reisnudeln gekocht + 80 g Tofu gebraten (mit Fett und Salz) + 400 g Gemüsebrühe + 30 g Sojasprossen gedünstet (mit Fett und Salz) |
| Bun Bo Nam Bo | 446 g | 623 | 200 g Reisnudeln gekocht + 110 g Rindersteak gebraten (mit Fett und Salz) + 60 g Eisbergsalat roh + 30 g Sojasprossen gedünstet (mit Fett und Salz) + 15 g Erdnuss geröstet + 8 g Rapsöl/Rüböl + 8 g Zucker weiß (Raffinadezucker/Weißzucker) + 15 g Fischsauce |
| Bun Cha | 393 g | 464 | 200 g Reisnudeln gekocht + 110 g Fleischküchlein fein (Schwein/Kalb, Hackfleisch) gebraten + 60 g Eisbergsalat roh + 8 g Zucker weiß (Raffinadezucker/Weißzucker) + 15 g Fischsauce |
| Banh Mi | 255 g | 553 | 110 g Weizenbaguette + 70 g Schweinebraten ohne Sauce + 30 g Karotte/Möhre, roh + 30 g Gurke roh + 15 g Salatmayonnaise (Fertigprodukt) |
| Ramen mit Schweinebauch | 758 g | 744 | 200 g Eierteigwaren (mit Salz gekocht) + 400 g Brühe + 70 g Schweinebauch gebraten im Ofen (mit Fett und Salz) + 50 g Eier gekocht + 8 g Rapsöl/Rüböl + 30 g Sojasprossen gedünstet (mit Fett und Salz) |
| Ramen mit Hähnchen | 775 g | 546 | 200 g Eierteigwaren (mit Salz gekocht) + 400 g Brühe + 90 g Hähnchenbrustfilet gebraten + 50 g Eier gekocht + 5 g Rapsöl/Rüböl + 30 g Sojasprossen gedünstet (mit Fett und Salz) |
| Ramen vegetarisch | 765 g | 562 | 200 g Eierteigwaren (mit Salz gekocht) + 400 g Gemüsebrühe + 70 g Tofu gebraten (mit Fett und Salz) + 50 g Eier gekocht + 5 g Rapsöl/Rüböl + 40 g Sojasprossen gedünstet (mit Fett und Salz) |
| Udon-Nudeln gebraten | 540 g | 732 | 300 g Teigwaren eifrei (mit Salz gekocht) + 130 g Gemüsemischung gebraten + 80 g Hähnchenbrustfilet gebraten + 10 g Rapsöl/Rüböl + 20 g Sojasauce/Sojasoße |
| Bibimbap | 528 g | 693 | 250 g Reis gekocht + 80 g Rindersteak gebraten (mit Fett und Salz) + 120 g Gemüsemischung gebraten + 55 g Spiegelei gebraten + 8 g Sesamöl + 15 g Sambal Oelek, Würzpaste |
| Korean Fried Chicken | 300 g | 690 | 250 g Hähnchen im Teig frittiert + 50 g süßsauer |
| Bulgogi mit Reis | 448 g | 659 | 150 g Rindersteak gebraten (mit Fett und Salz) + 10 g Zucker weiß (Raffinadezucker/Weißzucker) + 20 g Sojasauce/Sojasoße + 8 g Sesamöl + 40 g z + 220 g Reis gekocht |
| Kimchi | 60 g | 17 | 60 g Sauerkraut gedünstet |
| Poke Bowl mit Lachs | 500 g | 624 | 200 g Sushi-Reis (Grundrezept) + 100 g Lachs roh + 50 g Avocado roh + 40 g Sojabohnen (Edamame) gedünstet (mit Fett und Salz) + 40 g Gurke roh + 40 g Karotte/Möhre, roh + 15 g Salatmayonnaise (Fertigprodukt) + 15 g Sojasauce/Sojasoße |
| Poke Bowl mit Thunfisch | 500 g | 583 | 200 g Sushi-Reis (Grundrezept) + 100 g Thunfisch roh + 50 g Avocado roh + 40 g Sojabohnen (Edamame) gedünstet (mit Fett und Salz) + 40 g Gurke roh + 40 g Karotte/Möhre, roh + 15 g Salatmayonnaise (Fertigprodukt) + 15 g Sojasauce/Sojasoße |
| Poke Bowl mit Hähnchen | 510 g | 603 | 200 g Sushi-Reis (Grundrezept) + 110 g Hähnchenbrustfilet gebraten + 50 g Avocado roh + 40 g Sojabohnen (Edamame) gedünstet (mit Fett und Salz) + 40 g Gurke roh + 40 g Karotte/Möhre, roh + 15 g Salatmayonnaise (Fertigprodukt) + 15 g Sojasauce/Sojasoße |
| Poke Bowl mit Tofu | 485 g | 569 | 200 g Sushi-Reis (Grundrezept) + 100 g Tofu gebraten (mit Fett und Salz) + 50 g Avocado roh + 40 g Sojabohnen (Edamame) gedünstet (mit Fett und Salz) + 40 g Gurke roh + 40 g Karotte/Möhre, roh + 15 g Sojasauce/Sojasoße |
| Sushi-Menü gemischt (12 Stück) | 380 g | 442 | 230 g Sushi-Reis (Grundrezept) + 60 g Lachs roh + 30 g Thunfisch roh + 20 g Gurke roh + 20 g Avocado roh + 5 g Nori-Blatt geröstet + 15 g Sojasauce/Sojasoße |
| Lachs-Nigiri (2 Stück) | 70 g | 96 | 40 g Sushi-Reis (Grundrezept) + 30 g Lachs roh |
| Thunfisch-Nigiri (2 Stück) | 70 g | 83 | 40 g Sushi-Reis (Grundrezept) + 30 g Thunfisch roh |
| Garnelen-Nigiri (2 Stück) | 65 g | 69 | 40 g Sushi-Reis (Grundrezept) + 25 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) |
| Lachs-Maki (6 Stück) | 112 g | 143 | 80 g Sushi-Reis (Grundrezept) + 30 g Lachs roh + 2 g Nori-Blatt geröstet |
| Gurken-Maki (6 Stück) | 107 g | 93 | 80 g Sushi-Reis (Grundrezept) + 25 g Gurke roh + 2 g Nori-Blatt geröstet |
| Avocado-Maki (6 Stück) | 112 g | 128 | 80 g Sushi-Reis (Grundrezept) + 30 g Avocado roh + 2 g Nori-Blatt geröstet |
| California Roll (8 Stück) | 255 g | 333 | 150 g Sushi-Reis (Grundrezept) + 35 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) + 30 g Avocado roh + 20 g Gurke roh + 12 g Salatmayonnaise (Fertigprodukt) + 5 g Sesam + 3 g Nori-Blatt geröstet |
| Inside-Out-Roll mit Lachs und Avocado (8 Stück) | 241 g | 352 | 150 g Sushi-Reis (Grundrezept) + 45 g Lachs roh + 30 g Avocado roh + 5 g Sesam + 3 g Nori-Blatt geröstet + 8 g Salatmayonnaise (Fertigprodukt) |
| Crunchy Roll / Tempura Roll (8 Stück) | 256 g | 506 | 150 g Sushi-Reis (Grundrezept) + 40 g Lachs roh + 20 g Avocado roh + 15 g Salatmayonnaise (Fertigprodukt) + 20 g Weißbrotwürfel geröstet in Butter (Croutons) + 8 g Rapsöl/Rüböl + 3 g Nori-Blatt geröstet |
| Sashimi Lachs (6 Stück) | 100 g | 180 | 100 g Lachs roh |
| Garnelen-Tempura (5 Stück) | 100 g | 360 | 100 g Garnele paniert, tiefgefroren, gebraten ohne Fett (Pfanne) |
| Edamame | 100 g | 161 | 100 g Sojabohnen (Edamame) gedünstet (mit Fett und Salz) |
| Butter Chicken mit Reis | 515 g | 755 | 130 g Hähnchenbrustfilet gebraten + 100 g Tomatensauce italienische Art + 50 g Schlagsahne mind. 30 % Fett + 15 g Süßrahmbutter + 220 g Reis gekocht |
| Chicken Tikka Masala mit Reis | 550 g | 718 | 140 g Hähnchenbrustfilet gebraten + 110 g Tomatensauce italienische Art + 40 g Joghurt mild, mind. 3,5 % Fett + 30 g Schlagsahne mind. 30 % Fett + 10 g Rapsöl/Rüböl + 220 g Reis gekocht |
| Chicken Korma mit Reis | 520 g | 875 | 130 g Hähnchenbrustfilet gebraten + 60 g Schlagsahne mind. 30 % Fett + 40 g Joghurt mild, mind. 3,5 % Fett + 20 g Cashewkern geröstet ohne Fett + 10 g Rapsöl/Rüböl + 40 g z + 220 g Reis gekocht |
| Chicken Curry mit Reis | 520 g | 556 | 140 g Hähnchenbrustfilet gebraten + 160 g Currysauce indisch + 220 g Reis gekocht |
| Lamm-Curry mit Reis | 508 g | 634 | 150 g Currysauce indisch + 130 g Lammbraten ohne Sauce + 8 g Rapsöl/Rüböl + 220 g Reis gekocht |
| Palak Paneer mit Reis | 518 g | 722 | 200 g Spinat gedünstet, mit Sahne + 90 g Salzlakenkäse aus Kuhmilch, Hirtenkäse, mind. 45 % Fett i. Tr. + 8 g Rapsöl/Rüböl + 220 g Reis gekocht |
| Chana Masala mit Reis | 480 g | 490 | 250 g Kichererbsen-Eintopf + 10 g Rapsöl/Rüböl + 220 g Reis gekocht |
| Dal mit Reis | 510 g | 591 | 280 g Rote-Linsensuppe mit Koriander + 10 g Rapsöl/Rüböl + 220 g Reis gekocht |
| Gemüse-Biryani | 415 g | 543 | 260 g Reis gekocht + 130 g Gemüsemischung gebraten + 15 g Süßrahmbutter + 10 g Cashewkern geröstet ohne Fett |
| Hähnchen-Biryani | 458 g | 635 | 260 g Reis gekocht + 120 g Hähnchenbrustfilet gebraten + 60 g Gemüsemischung gebraten + 18 g Süßrahmbutter |
| Naan-Brot | 118 g | 333 | 110 g Weizenfladenbrot + 8 g Süßrahmbutter |
| Samosa (2 Stück) | 140 g | 368 | 140 g Samosa |
| Tandoori Chicken | 250 g | 767 | 250 g Hähnchenschenkel/Hähnchenkeule, gebraten im Ofen |
| Mango Lassi (0,3 l) | 282 g | 222 | 180 g Joghurt mild, mind. 3,5 % Fett + 90 g Mango roh + 12 g Zucker weiß (Raffinadezucker/Weißzucker) |
| Gyros mit Pommes und Tzatziki | 560 g | 1095 | 200 g Gyros (Schweinefleisch) gebraten + 200 g Pommes frites + 80 g Tsatsiki + 80 g Gemischter Salat mit Essigmarinade |
| Gyros mit Reis und Tzatziki | 560 g | 842 | 200 g Gyros (Schweinefleisch) gebraten + 200 g Reis gekocht + 80 g Tsatsiki + 80 g Gemischter Salat mit Essigmarinade |
| Gyros überbacken (Metaxasauce) mit Pommes | 520 g | 1185 | 180 g Gyros (Schweinefleisch) gebraten + 120 g Grundsauce hell/weiß mit Sahne + 40 g Gouda 48 % Fett i. Tr. + 180 g Pommes frites |
| Souvlaki mit Pommes und Tzatziki | 480 g | 856 | 200 g Schaschlik (mit Schweinefleisch) gegrillt + 200 g Pommes frites + 80 g Tsatsiki |
| Bifteki mit Pommes und Tzatziki | 490 g | 1163 | 220 g Frikadellen gefüllt mit Schafskäse, gebraten + 200 g Pommes frites + 70 g Tsatsiki |
| Moussaka | 420 g | 658 | 420 g Moussaka (Auflauf mit Kartoffeln, Auberginen, Bechamel- und Hackfleischsauce) |
| Griechischer Salat (Bauernsalat) | 350 g | 550 | 350 g Griechischer Bauernsalat |
| Tzatziki mit Brot | 200 g | 296 | 120 g Tsatsiki + 80 g Weizenfladenbrot |
| Gegrillter Schafskäse | 200 g | 417 | 200 g Schafskäse (Feta) mit Tomaten und Oliven gebacken |
| Dolmadakia / gefüllte Weinblätter (6 Stück) | 132 g | 226 | 100 g Reis gekocht + 12 g Olivenöl + 20 g z |
| Calamari mit Pommes und Tzatziki | 440 g | 858 | 180 g Tintenfischringe im Backteig (mit Bier) frittiert + 200 g Pommes frites + 60 g Tsatsiki |
| Grillteller mit Pommes | 550 g | 1091 | 100 g Gyros (Schweinefleisch) gebraten + 100 g Schaschlik (mit Schweinefleisch) gegrillt + 80 g Fleischküchlein fein (Schwein/Kalb, Hackfleisch) gebraten + 200 g Pommes frites + 70 g Tsatsiki |
| Lammkoteletts mit Kartoffeln | 500 g | 1088 | 200 g Lammkoteletts mariniert, gegrillt + 200 g Kartoffeln (als Pellkartoffeln) gebraten + 100 g Grüne Bohnen gedünstet |
| Hummus mit Brot | 220 g | 637 | 120 g Hummus/Kichererbsenmus + 100 g Weizenfladenbrot |
| Adana Kebab mit Reis | 500 g | 734 | 180 g Fleischküchlein fein (Schwein/Kalb, Hackfleisch) gebraten + 200 g Reis gekocht + 80 g Gemischter Salat mit Essigmarinade + 40 g Joghurt-Dip mit Kräutern |
| Köfte mit Reis und Salat | 450 g | 825 | 170 g Frikadellen aus Rindfleisch gebraten + 200 g Reis gekocht + 80 g Gemischter Salat mit Essigmarinade |
| Iskender Kebab | 455 g | 866 | 180 g Dönerfleisch Kalb/Rind + 100 g Weizenfladenbrot + 80 g Tomatensauce italienische Art + 80 g Joghurt mild, mind. 3,5 % Fett + 15 g Süßrahmbutter |
| Hähnchenspieß (Shish Taouk) mit Reis | 500 g | 614 | 180 g Hähnchenbrustfilet gebraten + 200 g Reis gekocht + 80 g Gemischter Salat mit Essigmarinade + 40 g Joghurt-Dip mit Kräutern |
| Schawarma im Brot | 330 g | 837 | 90 g Weizentortilla + 130 g Geflügel Dönerfleisch, gegrillt + 40 g Eisbergsalat roh + 40 g Tomate roh + 30 g Aioli |
| Shakshuka | 382 g | 379 | 120 g Eier gekocht + 250 g Paprika-Tomaten-Gemüse gedünstet + 12 g Rapsöl/Rüböl |
| Couscous mit Gemüse | 380 g | 447 | 380 g Couscous gebraten mit Gemüse |
| Couscous mit Lamm | 450 g | 847 | 220 g Couscous (mit Fett und Salz) + 230 g Lammragout orientalische Art |
| Pide mit Hackfleisch | 370 g | 865 | 200 g Weizenfladenbrot + 140 g Bologneser Sauce mit Rinderhackfleisch + 30 g Gouda 48 % Fett i. Tr. |
| Pide mit Käse und Spinat | 370 g | 786 | 200 g Weizenfladenbrot + 90 g Blattspinat gedünstet (mit Fett und Salz) + 80 g Feta mind. 45 % Fett i. Tr. |
| Börek mit Schafskäse | 180 g | 647 | 180 g Blätterteigtaschen gefüllt mit Blattspinat und Schafskäse, gebacken |
| Baklava (2 Stück) | 80 g | 449 | 80 g Baklava |
| Taboulé | 260 g | 366 | 150 g Bulgur gekocht (mit Fett und Salz) + 60 g Tomate roh + 40 g Gurke roh + 10 g Olivenöl |
| Schnitzel Wiener Art mit Pommes | 400 g | 916 | 200 g Schweineschnitzel paniert, gebraten + 200 g Pommes frites |
| Schnitzel Wiener Art mit Pommes und Salat | 500 g | 1032 | 200 g Schweineschnitzel paniert, gebraten + 200 g Pommes frites + 100 g Gemischter Salat mit Essigmarinade |
| Schnitzel Wiener Art mit Bratkartoffeln | 420 g | 867 | 200 g Schweineschnitzel paniert, gebraten + 220 g Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln |
| Schnitzel Wiener Art mit Kartoffelsalat | 430 g | 630 | 200 g Schweineschnitzel paniert, gebraten + 230 g Kartoffelsalat mit Marinade (Gemüsebrühe) |
| Schnitzel ohne Beilage | 200 g | 439 | 200 g Schweineschnitzel paniert, gebraten |
| Jägerschnitzel mit Pommes | 530 g | 1072 | 200 g Schweineschnitzel paniert, gebraten + 130 g Jägersauce mit Wildpilzmischung/Pilzragout für Jägerschnitzel + 200 g Pommes frites |
| Jägerschnitzel mit Spätzle | 530 g | 930 | 180 g Schweineschnitzel paniert, gebraten + 130 g Jägersauce mit Wildpilzmischung/Pilzragout für Jägerschnitzel + 220 g Eier-Frischteigwaren gekocht |
| Paprikaschnitzel mit Pommes (Balkan Art) | 530 g | 1014 | 200 g Schweineschnitzel paniert, gebraten + 130 g Paprikasauce von dunkler/brauner Grundsauce + 200 g Pommes frites |
| Rahmschnitzel mit Spätzle | 530 g | 900 | 180 g Schweineschnitzel paniert, gebraten + 130 g Sahnesauce von dunkler/brauner Grundsauce + 220 g Eier-Frischteigwaren gekocht |
| Schnitzel mit Sauce Hollandaise und Pommes | 490 g | 1382 | 200 g Schweineschnitzel paniert, gebraten + 90 g Sauce Hollandaise/Holländische Sauce + 200 g Pommes frites |
| Schnitzel Hawaii mit Pommes | 520 g | 1137 | 200 g Schweineschnitzel paniert, gebraten + 30 g Schwein Kochschinken, Kochpökelware + 40 g Gouda 48 % Fett i. Tr. + 50 g Ananas gezuckert, Konserve, abgetropft + 200 g Pommes frites |
| Wiener Schnitzel vom Kalb mit Kartoffelsalat | 430 g | 575 | 200 g Wiener Schnitzel gebraten + 230 g Kartoffelsalat mit Marinade (Gemüsebrühe) |
| Cordon bleu mit Pommes | 430 g | 972 | 230 g Cordon bleu vom Schwein gebraten + 200 g Pommes frites |
| Putenschnitzel mit Pommes | 380 g | 844 | 180 g Putenschnitzel paniert, gebraten + 200 g Pommes frites |
| Zwiebelrostbraten mit Spätzle | 530 g | 796 | 230 g Rinderrumpsteak gebraten, mit gebratenen Zwiebeln + 220 g Eier-Frischteigwaren gekocht + 80 g Grundsauce dunkel/braun (von Fleischbrühe) |
| Rumpsteak mit Pommes und Kräuterbutter | 415 g | 930 | 200 g Rinderrumpsteak gebraten + 15 g Kräuterbutter + 200 g Pommes frites |
| Rumpsteak mit Bratkartoffeln | 435 g | 881 | 200 g Rinderrumpsteak gebraten + 15 g Kräuterbutter + 220 g Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln |
| Rumpsteak mit Salat | 415 g | 684 | 200 g Rinderrumpsteak gebraten + 15 g Kräuterbutter + 200 g Gemischter Salat mit Essigmarinade |
| Rinderfilet mit Beilage | 520 g | 647 | 180 g Rinderfiletsteak gebraten + 180 g Kartoffelgratin + 100 g Grüne Bohnen gedünstet + 60 g Pfeffersauce von dunkler/brauner Grundsauce |
| Steak mit Ofenkartoffel und Sour Cream | 510 g | 696 | 200 g Rinderrumpsteak gebraten + 250 g Folienkartoffeln gebacken + 60 g Schmand-Dip mit Schnittlauch |
| Pfeffersteak mit Pommes | 470 g | 898 | 270 g Pfeffersteak vom Rind gebraten, mit Sauce + 200 g Pommes frites |
| Schweinebraten mit Knödel und Kraut | 630 g | 815 | 280 g Schweinebraten mit Grundsauce dunkel/braun + 200 g Kartoffelklöße halb und halb + 150 g Bayerisches Kraut gedünstet |
| Schweinshaxe mit Knödel und Kraut | 680 g | 1058 | 330 g Schweinshaxe geschmort, mit Sauce + 200 g Kartoffelklöße halb und halb + 150 g Bayerisches Kraut gedünstet |
| Schweinemedaillons mit Beilage | 470 g | 684 | 170 g Schweinemedaillon natur, gebraten + 100 g Jägersauce mit Wildpilzmischung/Pilzragout für Jägerschnitzel + 200 g Eier-Frischteigwaren gekocht |
| Sauerbraten mit Knödel und Rotkohl | 630 g | 747 | 280 g Rheinischer Sauerbraten vom Rind, mit Sauce + 200 g Kartoffelklöße halb und halb + 150 g Rotkohl mit Apfel gedünstet  |
| Rinderroulade mit Knödel und Rotkohl | 610 g | 649 | 260 g Rinderroulade geschmort, mit Sauce + 200 g Kartoffelklöße halb und halb + 150 g Rotkohl mit Apfel gedünstet  |
| Gulasch mit Nudeln | 500 g | 632 | 280 g Gulasch (mit Rindfleisch) + 220 g Eierteigwaren (mit Salz gekocht) |
| Gulasch mit Knödel | 460 g | 671 | 280 g Gulasch (mit Rindfleisch) + 180 g Semmelknödel |
| Gulaschsuppe mit Brötchen | 400 g | 307 | 350 g Gulaschsuppe mit Rindfleisch, Zwiebeln und Paprika + 50 g Weizenbrötchen |
| Tafelspitz mit Kartoffeln | 500 g | 519 | 280 g Tafelspitz gekocht, mit Meerrettichsauce von heller/weißer Grundsauce + 220 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Königsberger Klopse mit Kartoffeln | 520 g | 585 | 300 g Königsberger Klopse mit Kapernsauce von heller/weißer Grundsauce + 220 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Frikadellen mit Kartoffelpüree | 460 g | 723 | 180 g Frikadellen gebraten + 220 g Kartoffelpüree mit Milch 3,5 % Fett + 60 g Grundsauce dunkel/braun (von Fleischbrühe) |
| Kohlroulade mit Kartoffeln | 560 g | 516 | 300 g Kohlroulade mit Hackfleischfüllung, gedünstet + 200 g Salzkartoffeln (Kartoffeln mit Salz gekocht) + 60 g Grundsauce dunkel/braun (von Fleischbrühe) |
| Gefüllte Paprika mit Reis | 530 g | 689 | 350 g Paprikaschoten mit Hackfleisch-Reisfüllung gedünstet, in Tomatensauce (aus Tomatenmark) + 180 g Reis gekocht |
| Leberkäse mit Spiegelei und Kartoffelsalat | 450 g | 843 | 230 g Studentenschnitzel (Fleischkäse gebraten mit Spiegelei) + 220 g Kartoffelsalat mit Marinade (Gemüsebrühe) |
| Kassler mit Sauerkraut und Kartoffelpüree | 520 g | 485 | 170 g Kasseler Kotelett gebraten + 150 g Sauerkraut mit Apfel gedünstet + 200 g Kartoffelpüree mit Milch 3,5 % Fett |
| Grünkohl mit Mettwurst und Kartoffeln | 550 g | 645 | 350 g Grünkohl gedünstet, mit westfälischer Mettwurst + 200 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Käsespätzle mit Röstzwiebeln | 400 g | 620 | 380 g Eier-Frischteigwaren Spätzle mit Käse (Käsespätzle) + 20 g Röstzwiebeln |
| Maultaschen mit Kartoffelsalat | 450 g | 606 | 250 g Maultaschen Schwäbische Art (mit Hackfleisch) in Butter geröstet + 200 g Kartoffelsalat mit Marinade (Gemüsebrühe) |
| Maultaschen in der Brühe | 400 g | 226 | 400 g Maultaschen Schwäbische Art (mit Hackfleisch) gegart in Fleischbrühe |
| Schupfnudeln mit Sauerkraut und Speck | 470 g | 847 | 280 g Schupfnudeln gegart, gebraten + 150 g Sauerkraut gedünstet + 40 g Schwein Frühstücksspeck, Rohpökelware, geräuchert, gebraten ohne Fett (Pfanne) |
| Semmelknödel mit Pilzrahmsauce | 440 g | 561 | 220 g Semmelknödel + 220 g Champignons gedünstet, in Grundsauce hell/weiß mit Sahne |
| Bratkartoffeln mit Spiegelei | 410 g | 814 | 300 g Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln + 110 g Spiegelei gebraten |
| Bauernfrühstück | 400 g | 917 | 400 g Bauernfrühstück mit Speck und Kochschinken, gebraten |
| Ofenkartoffel mit Kräuterquark | 400 g | 464 | 400 g Backkartoffeln mit Kräuterquark |
| Reibekuchen mit Apfelmus (3 Stück) | 340 g | 553 | 240 g Kartoffelpuffer/Reibekuchen, gebraten + 100 g Apfelmus |
| Himmel un Ääd | 400 g | 531 | 400 g Himmel und Erde (Äpfel und Kartoffeln) mit gebratener Blutwurst |
| Spargel mit Hollandaise, Schinken und Kartoffeln | 740 g | 843 | 350 g Spargel gekocht (ohne Sauce) + 90 g Sauce Hollandaise/Holländische Sauce + 100 g Schwein Kochschinken, Kochpökelware + 200 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Spargel mit Schnitzel und Hollandaise | 730 g | 1006 | 300 g Spargel gekocht (ohne Sauce) + 80 g Sauce Hollandaise/Holländische Sauce + 170 g Schweineschnitzel paniert, gebraten + 180 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Geschnetzeltes Zürcher Art mit Rösti | 460 g | 724 | 260 g Kalbsgeschnetzeltes Zürcher Art + 200 g Berner Rösti gebraten |
| Putengeschnetzeltes mit Reis | 460 g | 586 | 260 g Putengeschnetzeltes mit Weißwein und saurer Sahne + 200 g Reis gekocht |
| Hähnchenbrust mit Gemüse und Reis | 520 g | 559 | 170 g Hähnchenbrustfilet gebraten + 150 g Gemüsemischung gebraten + 200 g Reis gekocht |
| Hähnchenbrust mit Salat | 410 g | 520 | 160 g Hähnchenbrustfilet gebraten + 250 g Gemischter Salat mit Essigmarinade |
| Hühnerfrikassee mit Reis | 500 g | 739 | 300 g Hühnerfrikassee mit Champignons + 200 g Reis gekocht |
| Ente mit Knödel und Rotkohl | 630 g | 771 | 280 g Ente gebraten im Ofen, mit Grundsauce dunkel/braun + 200 g Kartoffelklöße halb und halb + 150 g Rotkohl mit Apfel gedünstet  |
| Entenbrust mit Beilage | 470 g | 930 | 170 g Entenbrust gebraten im Ofen (mit Fett und Salz) + 180 g Kartoffelgratin + 120 g Rotkohl mit Apfel gedünstet  |
| Gans mit Knödel und Rotkohl | 650 g | 1562 | 300 g Gans gebraten im Ofen, mit Grundsauce dunkel/braun + 200 g Kartoffelklöße halb und halb + 150 g Rotkohl mit Apfel gedünstet  |
| Hirschgulasch mit Spätzle | 600 g | 885 | 280 g Hirschragout mit Grundsauce dunkel/braun und Rotwein + 220 g Eier-Frischteigwaren gekocht + 100 g Rotkohl mit Apfel gedünstet  |
| Wildschweinbraten mit Knödel | 590 g | 778 | 270 g Wildschweinbraten mit Speck und Wildsauce von dunkler/brauner Grundsauce + 200 g Kartoffelklöße halb und halb + 120 g Rotkohl mit Apfel gedünstet  |
| Leber Berliner Art mit Püree | 440 g | 472 | 220 g Rinderleber gebraten Berliner Art + 220 g Kartoffelpüree mit Milch 3,5 % Fett |
| Weißwurst mit Brezel und süßem Senf (2 Stück) | 270 g | 702 | 160 g Münchner Weißwurst gargezogen + 90 g Laugengebäck (Hagelsalz entfernt) + 20 g Senf süß |
| Brezel | 85 g | 239 | 85 g Laugengebäck (Hagelsalz entfernt) |
| Butterbrezel | 100 g | 402 | 100 g Laugenbrezel mit Butter |
| Obatzda mit Brezel | 190 g | 641 | 100 g Obatzda + 90 g Laugengebäck (Hagelsalz entfernt) |
| Brotzeitteller | 325 g | 852 | 120 g Weizenmischbrot + 15 g Süßrahmbutter + 60 g Schwein Kochschinken, Kochpökelware + 30 g Salami + 40 g Gouda 48 % Fett i. Tr. + 60 g Wurstsalat mit Gewürzgurke und Essigmarinade |
| Strammer Max | 248 g | 521 | 80 g Weizenmischbrot + 8 g Süßrahmbutter + 50 g Schwein Kochschinken, Kochpökelware + 110 g Spiegelei gebraten |
| Toast Hawaii | 180 g | 369 | 180 g Toast mit Ananas, Kochschinken und Käse ("Toast Hawaii") gebacken |
| Wurstsalat mit Brot | 330 g | 882 | 250 g Wurstsalat Schweizer Art + 80 g Weizenmischbrot |
| Kaiserschmarrn mit Apfelmus | 400 g | 809 | 300 g Kaiserschmarren (mit Milch 3,5 % Fett) gebraten + 100 g Apfelmus |
| Germknödel mit Vanillesauce | 300 g | 658 | 180 g Germknödel + 120 g Vanillesauce |
| Pfannkuchen mit Apfelmus | 320 g | 646 | 220 g Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten + 100 g Apfelmus |
| Lachs gebraten mit Gemüse und Kartoffeln | 490 g | 586 | 160 g Lachssteaks gebraten + 130 g Gemüsemischung gebraten + 200 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Lachs mit Reis und Sahnesauce | 460 g | 726 | 260 g Lachs gebraten, in Grundsauce hell/weiß mit Sahne + 200 g Reis gekocht |
| Forelle Müllerin Art mit Kartoffeln | 520 g | 641 | 220 g Forelle Müllerinart (mehliert, gebraten) + 220 g Salzkartoffeln (Kartoffeln mit Salz gekocht) + 80 g Gemischter Salat mit Essigmarinade |
| Scholle mit Speck und Bratkartoffeln | 470 g | 818 | 250 g Hamburger Speckscholle, gebraten + 220 g Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln |
| Zander gebraten mit Beilage | 500 g | 452 | 180 g Zanderfilet Müllerinart (mehliert, gebraten) + 200 g Kartoffelpüree mit Milch 3,5 % Fett + 120 g Blattspinat gedünstet (mit Fett und Salz) |
| Kabeljau mit Senfsauce und Kartoffeln | 500 g | 424 | 180 g Kabeljaufilet gedünstet (mit Fett und Salz) + 100 g Senfsauce von heller/weißer Grundsauce + 220 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Dorade gegrillt mit Gemüse | 380 g | 444 | 220 g Schafskopf (Meerbrasse) gebraten ohne Fett (Pfanne) + 150 g Gemüsemischung gebraten + 10 g Olivenöl |
| Garnelen in Knoblauchöl mit Brot | 245 g | 609 | 150 g Riesengarnelen mariniert, gegrillt + 15 g Olivenöl + 80 g Weizenbaguette |
| Muscheln in Weißweinsud | 400 g | 362 | 400 g Muscheln gedämpft, im Weißweinsud |
| Muscheln mit Pommes | 520 g | 723 | 350 g Muscheln gedämpft, im Weißweinsud + 170 g Pommes frites |
| Matjes Hausfrauenart mit Kartoffeln | 450 g | 534 | 230 g Matjesfilet nach Hausfrauenart + 220 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Labskaus mit Spiegelei | 405 g | 560 | 350 g Labskaus + 55 g Spiegelei gebraten |
| Thunfischsteak mit Gemüse | 368 g | 453 | 180 g Thunfisch gebraten ohne Fett (Pfanne) + 180 g Gemüsemischung gebraten + 8 g Rapsöl/Rüböl |
| Paella mit Meeresfrüchten und Hähnchen | 480 g | 488 | 480 g Paella |
| Tortilla Española (1 Stück) | 180 g | 287 | 180 g Kartoffelomelett gebraten |
| Patatas Bravas | 270 g | 589 | 200 g Kartoffeln (als Pellkartoffeln) gebraten + 50 g Spanische Sauce (Salsa) + 20 g Aioli |
| Datteln im Speckmantel (6 Stück) | 95 g | 318 | 50 g Dattel getrocknet + 45 g Schwein Frühstücksspeck, Rohpökelware, geräuchert, gebraten ohne Fett (Pfanne) |
| Pimientos de Padrón | 132 g | 186 | 120 g Gemüsepaprika grün, gebraten ohne Fett (Pfanne) + 12 g Olivenöl |
| Albóndigas (Hackbällchen in Tomatensauce) | 220 g | 497 | 220 g Hackfleischbällchen mit Tomatenfüllung, gebraten, mit Tomatensauce (aus Tomatenmark) |
| Gazpacho | 300 g | 264 | 300 g Gazpacho (Spanische Gemüsesuppe) |
| Quiche Lorraine | 200 g | 688 | 200 g Specktorte lothringisch |
| Crêpe mit Nutella | 145 g | 479 | 110 g Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten + 35 g Nuss-Nougat-Creme |
| Crêpe mit Zimt und Zucker | 127 g | 379 | 110 g Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten + 12 g Zucker weiß (Raffinadezucker/Weißzucker) + 5 g Süßrahmbutter |
| Crêpe mit Schinken und Käse | 200 g | 524 | 120 g Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten + 40 g Schwein Kochschinken, Kochpökelware + 40 g Gouda 48 % Fett i. Tr. |
| Croque Monsieur | 228 g | 616 | 80 g Weizentoastbrot/Buttertoastbrot, getoastet + 50 g Schwein Kochschinken, Kochpökelware + 50 g Gouda 48 % Fett i. Tr. + 40 g Bechamelsauce mit Milch 3,5 % Fett + 8 g Süßrahmbutter |
| Croque Baguette mit Salami | 320 g | 827 | 130 g Weizenbaguette + 40 g Salami + 50 g Gouda 48 % Fett i. Tr. + 30 g Eisbergsalat roh + 40 g Tomate roh + 30 g Salatmayonnaise (Fertigprodukt) |
| Ratatouille mit Baguette | 380 g | 375 | 300 g Ratatouille + 80 g Weizenbaguette |
| Coq au Vin | 380 g | 698 | 380 g Paprikahuhn gedünstet, mit Sauce |
| Boeuf Bourguignon mit Kartoffeln | 480 g | 460 | 280 g Boeuf a la mode mit Sauce (marinierter Schmorbraten) + 200 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Zwiebelsuppe überbacken | 350 g | 226 | 350 g Französische Zwiebelsuppe, mit Weißbrotscheiben, überbacken |
| Käsefondue mit Brot | 420 g | 1060 | 220 g Käsefondue (mit Alkohol) + 200 g Weizenbaguette |
| Raclette mit Kartoffeln | 540 g | 879 | 180 g Raclettekäse mind. 45 % Fett i. Tr. + 250 g Salzkartoffeln (Kartoffeln mit Salz gekocht) + 60 g Gurke roh + 50 g Schwein Kochschinken, Kochpökelware |
| Tomatensuppe | 300 g | 132 | 300 g Tomatensuppe gebunden |
| Kürbissuppe | 300 g | 208 | 300 g Kürbiscremesuppe |
| Kartoffelsuppe mit Würstchen | 400 g | 374 | 400 g Kartoffelsuppe mit Gemüsebrühe und Brühwurst |
| Linsensuppe mit Würstchen | 400 g | 458 | 400 g Linsensuppe mit Gemüse und Wiener Würstchen |
| Erbsensuppe mit Würstchen | 400 g | 413 | 400 g Erbsensuppe mit Gemüsebrühe, Suppengrün, Speck und Wiener Würstchen |
| Hühnersuppe mit Nudeln | 360 g | 158 | 230 g Hühnerbrühe + 60 g Eierteigwaren (mit Salz gekocht) + 40 g Hähnchenbrustfilet gebraten + 30 g Karotte/Möhre, roh |
| Spargelcremesuppe | 300 g | 175 | 300 g Spargelcremesuppe |
| Champignoncremesuppe | 300 g | 233 | 300 g Champignoncremesuppe aus frischen Champignons und Fleischbrühe |
| Beilagensalat mit Essig-Öl | 120 g | 139 | 120 g Gemischter Salat mit Essigmarinade |
| Beilagensalat mit Joghurtdressing | 120 g | 56 | 120 g Gemischter Salat mit Joghurtmarinade |
| Großer gemischter Salat | 340 g | 447 | 300 g Gemischter Salat mit Essigmarinade + 40 g Weizenbaguette |
| Salat mit Hähnchenstreifen | 410 g | 512 | 280 g Gemischter Salat mit Essigmarinade + 130 g Hähnchenbrustfilet gebraten |
| Salat mit Thunfisch und Ei | 380 g | 368 | 380 g Nizza-Salat mit Thunfisch und Sardellen |
| Salat mit Schafskäse | 350 g | 555 | 260 g Gemischter Salat mit Essigmarinade + 90 g Feta mind. 45 % Fett i. Tr. |
| Salat mit Ziegenkäse und Honig | 360 g | 672 | 250 g Gemischter Salat mit Essigmarinade + 80 g Weichkäse aus Ziegenmilch, mind. 45 % Fett i. Tr. + 15 g Honig + 15 g Walnuss geröstet ohne Fett |
| Salat mit Garnelen | 400 g | 457 | 280 g Gemischter Salat mit Essigmarinade + 120 g Garnele/Granat/Krabbe, gekocht, gebraten ohne Fett (Pfanne) |
| Salat mit Rinderstreifen | 410 g | 561 | 280 g Gemischter Salat mit Essigmarinade + 130 g Rindersteak gebraten (mit Fett und Salz) |
| Salat mit Lachs | 400 g | 592 | 280 g Gemischter Salat mit Essigmarinade + 120 g Lachssteaks gebraten |
| Buddha Bowl vegan | 500 g | 679 | 100 g Kichererbsen gekocht (mit Fett und Salz) + 130 g Couscous (mit Fett und Salz) + 120 g Gemüsemischung gebraten + 50 g Hummus/Kichererbsenmus + 60 g Avocado roh + 40 g Eisbergsalat roh |
| Wrap mit Hähnchen und Salat | 280 g | 430 | 280 g Wrap gefüllt mit Salat und gebratenem Hähnchenbrustfilet |
| Wrap mit Falafel | 270 g | 520 | 80 g Weizentortilla + 90 g Falafel (Kichererbsenbällchen) frittiert + 40 g Eisbergsalat roh + 30 g Tomate roh + 30 g Hummus/Kichererbsenmus |
| Rührei mit Brot (2 Eier) | 228 g | 509 | 130 g Rührei gebraten + 90 g Weizenmischbrot + 8 g Süßrahmbutter |
| Rührei mit Speck und Brot | 250 g | 619 | 160 g Rührei gebraten mit Speck + 90 g Weizenmischbrot |
| Spiegeleier mit Brot (2 Stück) | 208 g | 476 | 110 g Spiegelei gebraten + 90 g Weizenmischbrot + 8 g Süßrahmbutter |
| Omelett mit Käse und Schinken | 210 g | 423 | 180 g Omelett gebraten mit Käse + 30 g Schwein Kochschinken, Kochpökelware |
| Eggs Benedict | 280 g | 772 | 70 g Englische Muffins/Toasties (Hefeteig) gebraten ohne Fett (Pfanne) + 110 g Eier pochiert (verlorene Eier) + 40 g Schwein Kochschinken, Kochpökelware + 60 g Sauce Hollandaise/Holländische Sauce |
| Avocado-Toast mit Ei | 205 g | 403 | 70 g Weizentoastbrot/Buttertoastbrot, getoastet + 80 g Avocado roh + 55 g Eier pochiert (verlorene Eier) |
| English Breakfast | 490 g | 928 | 110 g Spiegelei gebraten + 50 g Schwein Frühstücksspeck, Rohpökelware, geräuchert, gebraten ohne Fett (Pfanne) + 80 g Wiener Würstchen + 130 g Weiße Bohnen gekocht, in Tomatensauce (aus Tomaten Konserve) + 60 g Weizentoastbrot/Buttertoastbrot, getoastet + 60 g Tomate roh |
| Pancakes mit Ahornsirup (3 Stück) | 250 g | 705 | 200 g Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten + 40 g Ahornsirup + 10 g Süßrahmbutter |
| Croissant | 60 g | 255 | 60 g Croissant (Hefeblätterteig/Plunderteig) |
| Schokocroissant | 80 g | 372 | 80 g Croissant (Hefeblätterteig/Plunderteig) gefüllt mit Nuss-Nougat-Creme |
| Müsli mit Joghurt und Obst | 300 g | 369 | 300 g Knuspermüsli (Granola) gesüßt, mit Joghurt 3,5 % Fett und Fruchtmischung |
| Porridge mit Obst | 340 g | 443 | 280 g Porridge gesüßt, mit Milch 3,5 % Fett + 60 g Banane roh |
| Açaí Bowl | 350 g | 357 | 250 g Smoothie purpur (Früchte) + 40 g Knuspermüsli (Granola) gesüßt, gebacken + 60 g Banane roh |
| Frühstücksteller (Brötchen, Wurst, Käse, Ei) | 285 g | 787 | 130 g Weizenbrötchen + 20 g Süßrahmbutter + 30 g Gouda 48 % Fett i. Tr. + 30 g Schwein Kochschinken, Kochpökelware + 20 g Konfitüre extra + 55 g Eier gekocht |
| Bagel mit Lachs und Frischkäse | 185 g | 452 | 95 g Weizenbrötchen + 40 g Frischkäsezubereitung Natur, mind. 60 % Fett i. Tr. + 50 g Lachs geräuchert (Räucherlachs) |
| Bratkartoffeln | 200 g | 389 | 200 g Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln |
| Kartoffelpüree | 200 g | 176 | 200 g Kartoffelpüree mit Milch 3,5 % Fett |
| Salzkartoffeln | 200 g | 150 | 200 g Salzkartoffeln (Kartoffeln mit Salz gekocht) |
| Kroketten | 150 g | 368 | 150 g Kartoffelkroketten |
| Rösti | 150 g | 311 | 150 g Berner Rösti gebraten |
| Spätzle | 200 g | 345 | 200 g Eier-Frischteigwaren gekocht |
| Reis | 180 g | 201 | 180 g Reis gekocht |
| Knödel / Klöße (2 Stück) | 200 g | 211 | 200 g Kartoffelklöße halb und halb |
| Kartoffelgratin | 200 g | 256 | 200 g Kartoffelgratin |
| Sauce Hollandaise | 60 g | 311 | 60 g Sauce Hollandaise/Holländische Sauce |
| Kräuterbutter mit Baguette | 105 g | 356 | 80 g Weizenbaguette + 25 g Kräuterbutter |
| Brotkorb mit Aioli | 120 g | 479 | 80 g Weizenbaguette + 40 g Aioli |
| Rahmspinat | 150 g | 128 | 150 g Spinat gedünstet, mit Sahne |
| Gemüse gedünstet | 180 g | 116 | 180 g Kaisergemüse gedünstet |
| Tiramisu | 150 g | 469 | 150 g Tiramisu (ohne Ei) mit Likör |
| Panna Cotta | 160 g | 447 | 130 g Pannacotta + 30 g Heiße Himbeersauce |
| Crème brûlée | 130 g | 456 | 130 g Creme brulee |
| Mousse au Chocolat | 120 g | 386 | 120 g Mousse au chocolat (Schokoladenschaum) mit Rum |
| Schokoküchlein mit flüssigem Kern | 150 g | 549 | 100 g Schokoladenkuchen (Rührmasse) + 50 g Vanillesahneeis |
| Apfelstrudel mit Vanilleeis | 220 g | 468 | 160 g Apfelstrudel (Strudelteig) + 60 g Vanilleeis |
| Apfelstrudel mit Vanillesauce | 240 g | 447 | 160 g Apfelstrudel (Strudelteig) + 80 g Vanillesauce |
| Eis (1 Kugel) | 60 g | 103 | 60 g Cremeeis/Kremeis |
| Eis (2 Kugeln) | 120 g | 206 | 120 g Cremeeis/Kremeis |
| Fruchteis / Sorbet (1 Kugel) | 60 g | 73 | 60 g Frucht-Sorbet |
| Spaghettieis | 250 g | 478 | 150 g Vanilleeis + 40 g Sprühsahne/Schlagsahne, gesüßt, mind. 30 % Fett + 60 g Erdbeersauce roh |
| Erdbeerbecher | 290 g | 425 | 120 g Vanilleeis + 40 g Sprühsahne/Schlagsahne, gesüßt, mind. 30 % Fett + 100 g Erdbeere roh + 30 g Erdbeersauce roh |
| Schokobecher | 230 g | 522 | 150 g Schokoladeneis + 40 g Sprühsahne/Schlagsahne, gesüßt, mind. 30 % Fett + 40 g Schokoladensauce |
| Bananensplit | 290 g | 473 | 120 g Vanilleeis + 100 g Banane roh + 40 g Sprühsahne/Schlagsahne, gesüßt, mind. 30 % Fett + 30 g Schokoladensauce |
| Eiskaffee | 300 g | 347 | 300 g Eiskaffee |
| Heiße Waffel mit Kirschen und Sahne | 240 g | 679 | 100 g Waffeln, einfache (Rührmasse) + 100 g Sauerkirschkompott + 40 g Sprühsahne/Schlagsahne, gesüßt, mind. 30 % Fett |
| Waffel mit Puderzucker | 108 g | 491 | 100 g Waffeln, einfache (Rührmasse) + 8 g Zucker weiß (Raffinadezucker/Weißzucker) |
| Käsekuchen (1 Stück) | 140 g | 365 | 140 g Käsekuchen/Quarkkuchen (Mürbeteig) |
| Apfelkuchen (1 Stück) | 130 g | 286 | 130 g Apfeltorte gedeckt (Mürbeteig) |
| Apfelkuchen mit Streuseln (1 Stück) | 130 g | 285 | 130 g Apfel-Streuselkuchen (Rührmasse) |
| Schwarzwälder Kirschtorte (1 Stück) | 140 g | 362 | 140 g Schwarzwälder Kirschtorte (Schokobiskuit) mit Alkohol |
| Sachertorte (1 Stück) | 110 g | 387 | 110 g Sachertorte (Rührmasse) |
| Schokoladenkuchen (1 Stück) | 100 g | 402 | 100 g Schokoladenkuchen (Rührmasse) |
| Möhrenkuchen (1 Stück) | 120 g | 410 | 120 g Möhren-Nusstorte/Rüblitorte (Biskuit) |
| Brownie | 80 g | 391 | 80 g Brownies |
| Muffin mit Schokolade | 100 g | 361 | 100 g Schokoladen-Muffins (Rührmasse) |
| Muffin mit Blaubeeren | 100 g | 336 | 100 g Heidelbeer-Muffins (Rührmasse) |
| Donut mit Glasur | 65 g | 220 | 65 g Donut (Hefeteig) frittiert, mit Schokoladenglasur |
| Cookie | 65 g | 317 | 65 g Cookies mit Schokoladenstückchen |
| Berliner mit Marmelade | 70 g | 231 | 70 g Berliner/Pfannkuchen/Krapfen (Hefeteig) frittiert, gefüllt mit Konfitüre |
| Rote Grütze mit Vanillesauce | 200 g | 191 | 200 g Rote Grütze mit Vanillesauce |
| Gebackene Banane mit Honig | 178 g | 313 | 50 g Backteig ungesüßt, mit Bier, roh + 100 g Banane roh + 8 g Rapsöl/Rüböl + 20 g Honig |

## Richtwerte für Kinder und Jugendliche (`www/personen.js`)

Abgerufen am 31.12.2026. DGE/ÖGE-Referenzwerte für die Nährstoffzufuhr, Altersgruppen 1 bis unter 19 Jahre, getrennt nach Geschlecht:

- Alle Nährstoffe: DGE Referenzwerte-Tool, https://www.dge.de/wissenschaft/referenzwerte-tool/ (Filter: Kinder und Jugendliche)
- Gegengeprüft: Energie https://www.dge.de/wissenschaft/referenzwerte/energie/, Protein https://www.dge.de/wissenschaft/referenzwerte/protein/, Wasser https://www.dge.de/wissenschaft/referenzwerte/wasser/, Vitamin A https://www.dge.de/wissenschaft/referenzwerte/vitamin-a/

Energie nach PAL 1,4 / 1,6 / 1,8 (1 bis unter 4 Jahre nur 1,4 und 1,6). Energie und Protein (g/Tag) gelten für das Referenzgewicht der Altersgruppe. Fett: Mitte des Richtwerts (30–40 %, 30–35 %, 30 %). Kein Wert in der App: Ballaststoffe (die DGE nennt für diese Altersgruppen keinen) sowie Salz und Grundumsatz (nicht belegt).

Größe und Gewicht (nur um Tippfehler zu erkennen): 3. und 97. Perzentile aus KiGGS, Robert Koch-Institut, Referenzperzentile, 2. Auflage 2013, https://edoc.rki.de/handle/176904/3254. Die Zuschläge darauf sind eigene Wahl.

Hinweise für Kinder:

- Nüsse: BfR, https://www.bfr.bund.de/presseinformation/erstickungsgefahr-von-kleinkindern-durch-nuesse; Netzwerk Gesund ins Leben, Handlungsempfehlungen für das Kleinkindalter (2022)
- Rohes vom Tier, durchgaren: BfR, Fragen und Antworten zu Lebensmittelinfektionen im Privathaushalt (22.08.2024) und Presseinformation 11/2012 (Kinder unter 5 Jahren)
- Honig im ersten Jahr: BfR, Fragen und Antworten zum Botulismus
- Alkohol: DGE Referenzwerte-Tool (Kinder und Jugendliche: keiner); BZfE, Weihnachtsessen mit Kleinkindern. Energydrinks: BfR

## Allergene (`www/allergene.js`)

Die 14 Gruppen: Anhang II der Verordnung (EU) Nr. 1169/2011, konsolidierte Fassung vom 01.04.2025, https://eur-lex.europa.eu/legal-content/DE/TXT/HTML/?uri=CELEX:02011R1169-20250401. Welche Katalog-Zutat zu welcher Gruppe gehört, ist eigene, vorsichtige Zuordnung und kein Nachweis.
