# Quellen der Nährwerte

Alle Nährwerte im Kühlschrank-Koch (Datei `www/naehrwerte.js`) stammen aus der deutschen Nährstoffdatenbank:

> Max Rubner-Institut (2025): Bundeslebensmittelschlüssel (BLS), Version 4.0 — Deutsche Nährstoffdatenbank. Karlsruhe. DOI: 10.25826/Data20251217-134202-0

Lizenz: CC BY 4.0 (Creative Commons Namensnennung 4.0 International). Bezug: https://blsdb.de (Datei BLS_4_0_Daten_2025_DE.xlsx), abgerufen am 14.12.2026.

## Vorgehen

- Werte je 100 g essbarer Anteil (Getränke je 100 ml).
- Nudeln, Reis, Linsen, Couscous: Trockengewicht (roh), weil die Rezepte die Trockenmenge angeben. Fleisch, Fisch, Gemüse, Obst: roh.
- Sammelprodukte (z. B. „Beeren“, „Steinobst“, „Kohl“) = Mittelwert der unten genannten BLS-Einträge.
- Übernommen: Energie, Wasser, Eiweiß, Fett, Kohlenhydrate, Ballaststoffe, Alkohol, Zucker, gesättigte Fettsäuren, Salz, Vitamine A, D, E, K, B1, B2, Niacin, B6, Folat, B12, C sowie Natrium, Kalium, Calcium, Magnesium, Phosphor, Eisen, Zink, Jod.
- Fehlt im BLS ein Wert, bleibt er leer und wird nicht mitgezählt.

## Zuordnung App-Produkt → BLS-Eintrag

| App-Produkt | BLS-Code und Bezeichnung |
|---|---|
| eier | E111100 Hühnerei roh |
| butter | Q630000 Süßrahmbutter |
| gouda | M402600 Gouda 48 % Fett i. Tr. |
| mozzarella | M032100 Mozzarella mind. 45 % Fett i. Tr. |
| feta | M012200 Feta mind. 45 % Fett i. Tr. |
| frischkaese | M820600 Frischkäsezubereitung Natur, mind. 45 % Fett i. Tr. |
| joghurt | M141300 Joghurt mild, mind. 3,5 % Fett |
| quark | M713300 Speisequark Halbfettstufe, 20 % Fett i. Tr. |
| schmand | M172500 Sauerrahm/Saure Sahne, mind. 10 % Fett |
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
