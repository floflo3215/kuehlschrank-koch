// Gerichte mit Richtwerten für „Frei eintragen“ (Restaurant, Imbiss, Kantine). Automatisch erzeugt – Herkunft siehe QUELLEN-NAEHRWERTE.md.
// Werte: Bundeslebensmittelschlüssel 4.0, Max Rubner-Institut (CC BY 4.0), bearbeitet: Gerichte aus BLS-Einträgen zusammengesetzt, Portionsgrößen geschätzt.
// Zeile: Name|Portion in g|Kategorie-Nr.|Suchwörter|je 100 g: kcal,Eiweiß,Kohlenhydrate,Fett,Ballaststoffe,Zucker,ges. Fettsäuren,Salz,Alkohol (fehlt = 0)
// MARKEN: Name|Kategorie-Nr.|Werte wie oben (kcal,Eiweiß,Kohlenhydrate,Fett,…) je Portion – oder je 100 g, wenn als 4. Feld „100“ steht (Angaben der Anbieter, Stand Herbst 2026; Vapiano Okt. 2026, NORDSEE Dez. 2026)
const GKAT=["Asiatisch", "Beilagen", "Burger", "Burger King", "Dessert", "Desserts & Café", "Deutsch & Österreichisch", "Ei & Käse", "Fisch", "Frühstück & Brote", "Frühstück & Brunch", "Gebäck & Kuchen", "Gemüse", "Griechisch", "Hackfleisch & Wurst", "Imbiss", "Imbiss & Eis", "Indisch", "Italienisch", "KFC", "Kalb", "Kartoffeln", "Lamm", "McDonald's", "Mexikanisch", "Nudeln", "Orientalisch", "Pizza", "Pizza, Teig & Getreide", "Reis", "Rind", "Salat", "Sauce & Dip", "Schwein", "Spanisch & Französisch", "Suppe & Eintopf", "Suppen & Salate", "Sushi", "Wild & Geflügel", "Vapiano", "NORDSEE"];
// Besonders gängige Gerichte stehen in der Vorschlagsliste weiter oben
const GTOP=["Döner im Brot mit Kalb/Rind", "Döner im Brot mit Hähnchen", "Dürüm Döner (Yufka)", "Currywurst mit Pommes", "Pommes mittel", "Bratwurst im Brötchen", "Halbes Hähnchen", "Pizza Margherita", "Pizza Salami", "Pizza Funghi", "Pizza Tonno (Thunfisch)", "Pizza Hawaii", "Flammkuchen Elsässer Art", "Spaghetti Bolognese", "Spaghetti Carbonara", "Lasagne Bolognese", "Cheeseburger im Restaurant (180 g Fleisch)", "Hamburger im Restaurant (180 g Fleisch)", "Burger mit Pommes (Menü)", "Chicken Nuggets (6 Stück)", "Caesar Salad mit Hähnchen", "Burrito mit Hackfleisch", "Gebratene Nudeln mit Hähnchen", "Sushi-Menü gemischt (12 Stück)", "Thai-Curry rot mit Hähnchen und Reis", "Ramen mit Schweinebauch", "Pho Bo (Rindfleisch)", "Poke Bowl mit Lachs", "Butter Chicken mit Reis", "Gyros mit Pommes und Tzatziki", "Falafel im Brot", "Schnitzel Wiener Art mit Pommes", "Jägerschnitzel mit Pommes", "Käsespätzle mit Röstzwiebeln", "Rumpsteak mit Pommes und Kräuterbutter", "Schweinebraten mit Knödel und Kraut", "Gulasch mit Nudeln", "Fish and Chips", "Lachs gebraten mit Gemüse und Kartoffeln", "Großer gemischter Salat", "Tomatensuppe", "Wrap mit Hähnchen und Salat", "Croissant", "Tiramisu", "Eis (1 Kugel)", "Käsekuchen (1 Stück)", "Apfelkuchen (1 Stück)", "Kaiserschmarrn mit Apfelmus", "Nachos mit Käse überbacken", "Rührei mit Brot (2 Eier)"];
const GREST=`
Döner im Brot mit Kalb/Rind|400|15|doener kebab kebap doner|177,11.2,20,5.3,1.7,1.2,1.8,0.63
Döner im Brot mit Hähnchen|400|15|doener kebab kebap haehnchendoener chicken|199,13.1,18,7.9,1.6,1.1,1.3,1.58
Dürüm Döner (Yufka)|420|15|yufka doener duerum wrap kebab|161,11.1,12.6,7.1,0.9,1.8,3.1,0.49
Dürüm Döner mit Hähnchen|420|15|yufka doener duerum wrap kebab|173,11.5,12.6,8.3,0.9,1.8,2.2,1.39
Döner Box mit Pommes|390|15|doenerbox pommesdoener kebab|195,10.8,14.3,10.2,1.2,1.4,3,0.54
Döner Box mit Reis|420|15|doenerbox reis kebab|136,9.8,12.3,5.1,0.6,0.7,2.4,0.22
Döner Box mit Salat (ohne Beilage)|440|15|doenerbox low carb kebab|101,10,2,5.6,1,2,2.6,0.12
Dönerteller mit Pommes und Salat|550|15|doener teller kebab|194,10.5,12.2,11.1,1.1,1.4,2.9,0.53
Dönerteller mit Reis und Salat|550|15|doener teller kebab|148,10.2,9.8,7.3,0.5,0.9,2.7,0.27
Dönerteller mit Hähnchen, Pommes und Salat|550|15|doener teller kebab|207,11,12.2,12.4,1.1,1.4,1.9,1.49
Vegetarischer Döner mit Schafskäse|380|15|veggie doener|145,4.3,13,7.8,1.4,1.9,2.6,0.64
Falafel im Brot|350|15|falafel tasche sandwich|156,5.4,14,7.8,2.8,1.8,2.3,0.78
Falafel-Dürüm|400|15|falafel wrap yufka|152,5.7,18.3,5.4,3.2,2.3,1.6,0.84
Falafelteller mit Hummus und Salat|450|15|falafel teller|194,5.7,14.2,11.5,4.3,1.5,1.6,0.91
Halloumi im Brot|450|15|halloumi doener sandwich|180,9.2,15.8,8.4,1.5,1.3,4.6,0.9
Halloumi-Dürüm|380|15|halloumi wrap yufka|190,9.6,13.6,10.5,0.7,1.6,5.7,0.96
Lahmacun (türkische Pizza)|200|15|tuerkische pizza|218,9.7,22,9.4,2.6,1.9,2.5,0.51
Lahmacun mit Salat und Sauce|300|15|tuerkische pizza|183,8.2,18,8.1,2.3,2.1,2.1,0.46
Lahmacun mit Dönerfleisch|400|15|tuerkische pizza doener|186,9.1,17,8.5,2.2,2.1,2.2,0.58
Gyros Pita|360|15|pita gyros tasche griechisch|177,11.9,15.8,7,1.5,1.6,2.3,0.62
Currywurst mit Pommes|400|15|curry wurst pommes schranke|217,6.6,17.4,13,1.4,5.4,3.2,1.61
Currywurst mit Brötchen|260|15|curry wurst|222,9.1,19.9,11.4,1.4,6.7,3.7,1.99
Currywurst ohne Beilage|200|15|curry wurst|202,8.8,8.2,14.7,0.7,8,4.9,2.05
Bratwurst im Brötchen|190|15|bratwurst broetchen senf|256,11.5,18.1,14.9,1.4,1.1,4.8,2.01
Rostbratwurst im Brötchen|170|15|thueringer nuernberger|222,15.3,16.4,10.3,1.3,1,3.6,1.9
Bockwurst mit Brötchen|190|15|bockwurst|254,11.4,18.8,14.5,1.5,1.2,5.1,2
Bockwurst mit Kartoffelsalat|380|15|bockwurst|185,5.4,6.5,14.9,1,0.8,3.3,1
Wiener Würstchen mit Kartoffelsalat|350|15|wuerstchen|197,5.5,6.5,16.2,1,0.8,3.7,1
Hot Dog|170|15|hotdog|231,9.6,17.1,13.3,1.7,3,2.6,2
Pommes klein|120|15|pommes frites fritten|239,3.4,31.1,10.7,2.5,1.6,0.8,0.96
Pommes mittel|170|15|pommes frites fritten|239,3.4,31.1,10.7,2.5,1.6,0.8,0.96
Pommes groß|250|15|pommes frites fritten|239,3.4,31.1,10.7,2.5,1.6,0.8,0.96
Pommes mit Mayo|200|15|pommes frites fritten mayonnaise|316,3.1,26.1,21.6,2.1,1.4,1.7,1.01
Pommes mit Ketchup|200|15|pommes frites fritten|216,3,29.5,9,2.4,4.7,0.7,1.11
Pommes rot-weiß|220|15|pommes schranke fritten ketchup mayo|251,2.8,27.2,14,2.1,4.1,1.1,1.1
Pommes Spezial (niederländisch)|255|15|frietje speciaal fritten|248,2.5,24.4,15.1,1.9,4.3,1.2,1.03
Süßkartoffelpommes|170|15|sweet potato fries|300,2.8,43.8,11.5,5.5,9.5,0.7,0.77
Frikandel Spezial|170|15|frikandel speciaal|242,8.3,4.9,20.8,0.4,4.5,5.3,1.73
Frikadelle im Brötchen|200|15|bulette fleischkuechle|266,15.5,19.9,13.5,1.5,2.2,3.9,1.03
Leberkäse im Brötchen|160|15|leberkaessemmel fleischkaese|282,13.8,18.4,16.6,1.2,1.5,5.9,2.11
Fischbrötchen mit Backfisch|220|15|backfisch broetchen|228,12.1,17.7,11.6,1.3,1.1,1.2,0.7,0.1
Fischbrötchen mit Matjes|170|15|matjesbroetchen|187,11.9,15.2,8.2,1.1,1.2,1.5,5.79
Fischbrötchen mit Bismarckhering|180|15|heringsbroetchen|178,9.4,22.1,5.2,1.7,2.3,1,3.89
Krabbenbrötchen|170|15|nordseekrabben|196,14,22.6,5.1,1.6,1.7,0.9,1.1
Backfisch mit Kartoffelsalat|430|15|fisch frittiert|191,7.3,10.7,12.8,1.1,0.8,1.3,0.5,0.1
Backfisch mit Pommes und Remoulade|410|15|fisch frittiert kibbeling|234,8.5,21,12.5,1.6,1,1.2,0.79,0.1
Kibbeling mit Sauce|240|15|fischstuecke frittiert|232,13.1,11.1,14.6,0.8,0.6,1.7,0.64,0.1
Fish and Chips|420|15|fisch chips|221,10.7,17.7,11.6,1.3,1.1,1.4,0.7
Halbes Hähnchen|350|15|grillhaehnchen broiler hendl halbes haehnchen|257,24.2,0,17.8,0,0,3.7,0.57
Halbes Hähnchen mit Pommes|550|15|grillhaehnchen broiler hendl|250,16.6,11.3,15.2,0.9,0.6,2.7,0.71
Schaschlik mit Pommes|400|15|spiess|175,12.3,11.5,8.5,1.5,4,1.7,0.75
Schnitzelbrötchen|225|15|schnitzel semmel|247,16.3,21.7,10.1,1.6,1.8,1.3,0.96
Mettbrötchen (1 Hälfte)|78|15|hackepeter mett zwiebeln|250,13.2,21.4,12.1,1.5,1.8,3.9,0.77
Belegtes Brötchen mit Käse|131|15|kaesebroetchen|275,10.4,27.4,13.2,2.1,2.2,8.8,1.41
Belegtes Brötchen mit Schinken|131|15|schinkenbroetchen|222,11.2,27.3,7,2,2.1,4,1.51
Belegtes Brötchen mit Salami|121|15|salamibroetchen|280,10.5,29.4,12.8,2.2,2,6.4,1.59
Belegtes Baguette Tomate-Mozzarella|220|15|caprese baguette|200,9.5,16,10.4,1.6,1.5,6.8,0.76
Panini mit Schinken und Käse|225|15|toastie|225,12.7,25,7.6,2,1.3,4.9,1.62
Club Sandwich mit Pommes|400|15|clubsandwich|211,8.9,18,11.1,1.8,1.8,2.1,1.16
Pizza Margherita|420|27|pizza kaese tomate|238,7.8,20,13.6,1.9,1.6,4.2,0.69
Pizza Salami|440|27|pizza salame|251,9.6,16,16,1.7,1.4,5.2,1.02
Pizza Funghi|450|27|pizza pilze champignons|202,7.3,17,11.2,2,1.3,3.5,0.59
Pizza Prosciutto (Schinken)|440|27|pizza schinken|224,11.4,16,12.2,1.6,1.5,3.8,1.01
Pizza Hawaii|460|27|pizza ananas schinken|207,9.9,17,10.5,1.6,3.9,3.3,0.87
Pizza Tonno (Thunfisch)|460|27|pizza thunfisch zwiebeln|228,11.2,15,13.3,1.6,1.4,3.7,1.53
Pizza Quattro Formaggi|450|27|pizza vier kaese|256,9.8,16.9,16.1,1.6,1.4,6.7,0.9
Pizza Quattro Stagioni|480|27|pizza vier jahreszeiten|146,5.7,15,6.1,3.8,2.4,0.6,0.71
Pizza Spezial / Speciale|460|27|pizza schinken salami|247,13,15,14.5,1.5,1.3,4.8,1.21
Pizza Napoli|430|27|pizza sardellen kapern|224,7.8,17,13.4,1.8,1.4,4,1.71
Pizza Frutti di Mare|450|27|pizza meeresfruechte marinara|212,9,15,12.4,1.6,1.2,3.4,0.78
Pizza Siciliana|440|27|pizza sardellen oliven|233,8.4,17,14.1,1.8,1.4,4.2,1.87
Pizza Vegetaria (Gemüse)|490|27|pizza gemuese vegetarisch|205,6.7,17.6,11.4,2.1,2.3,3.4,0.63
Pizza Diavolo (scharfe Salami)|450|27|pizza diavola scharf peperoni|251,9.6,16,16,1.7,1.4,5.2,1.02
Pizza Prosciutto e Funghi|470|27|pizza schinken pilze|203,10.5,14.6,10.9,1.6,1.4,3.4,0.91
Pizza Parma mit Rucola|475|27|pizza parmaschinken rucola parmesan|239,10.1,16.9,14.1,1.7,1.4,4.8,1.08
Pizza Spinaci|480|27|pizza spinat knoblauch|210,6.9,16.8,12.3,1.9,1.5,3.6,0.65
Pizza Bolognese|480|27|pizza hackfleisch|227,8.1,16.8,13.7,1.8,1.8,4.1,0.67
Pizza Döner|540|27|pizza doenerfleisch kebab|225,10.9,15.1,13,1.4,1.5,4.5,0.57
Pizza Calzone|500|27|calzone gefuellt schinken salami|247,13,15,14.5,1.5,1.3,4.8,1.21
Pizza Margherita klein (26 cm)|320|27|kleine pizza|238,7.8,20,13.6,1.9,1.6,4.2,0.69
Pizzabrötchen mit Kräuterbutter|175|27|pizzabroetchen|345,6.9,43.8,15,3.5,1.1,6.6,0.42
Pinsa Margherita|380|27|pinsa romana|238,7.8,20,13.6,1.9,1.6,4.2,0.69
Pinsa mit Parmaschinken und Rucola|420|27|pinsa romana|234,9.4,17.2,13.7,1.7,1.4,4.4,1.1
Flammkuchen Elsässer Art|320|27|flammkuchen speck zwiebeln|233,8.7,23,11.3,1.9,1.8,4.4,0.75
Flammkuchen vegetarisch|340|27|flammkuchen gemuese|221,6.8,23,10.7,1.9,2.2,4.2,0.49
Flammkuchen mit Lachs|350|27|flammkuchen lachs|212,9.3,19.1,10.5,1.6,1.9,3.8,0.9
Focaccia|142|27|fladenbrot olivenoel|307,7.6,45.8,9.6,3.4,1.4,1.3,1.47
Spaghetti Bolognese|450|18|nudeln hackfleischsauce pasta|164,8.3,13.9,8,1.2,1.6,2.5,0.52
Spaghetti Carbonara|420|18|nudeln speck ei pasta|167,9,18.6,6,1,0.6,2.4,0.75
Spaghetti Napoli (Tomatensauce)|430|18|nudeln tomatensauce pomodoro pasta|129,4.5,17,4.5,1.3,1.9,0.9,0.36
Spaghetti Aglio e Olio|350|18|nudeln knoblauch oel pasta|189,5.1,26.4,6.6,1.6,0.9,0.8,0.24
Spaghetti mit Meeresfrüchten (Frutti di Mare)|550|18|nudeln muscheln garnelen pasta|125,7.4,15.3,3.5,1,1.2,0.5,0.37
Spaghetti alle Vongole|438|18|nudeln venusmuscheln pasta|153,6.4,19.6,5.3,1,0.6,0.8,0.3
Penne all'Arrabbiata|430|18|nudeln scharf tomatensauce pasta|129,4.5,17,4.5,1.3,1.9,0.9,0.36
Pasta mit Pesto|380|18|nudeln basilikum pesto verde genovese|222,5.7,23.2,11.5,1.6,0.8,1.5,0.45
Pasta mit Lachs-Sahne-Sauce|480|18|nudeln lachs tagliatelle pasta|162,7.3,17.1,6.9,0.9,0.9,2.8,0.35
Pasta Quattro Formaggi|400|18|nudeln vier kaese sauce|196,8.2,19,9.5,1,0.9,5.7,0.5
Pasta mit Gorgonzolasauce|420|18|nudeln kaesesauce|167,6.6,16.7,7.9,0.9,0.8,4.3,0.71
Tagliatelle mit Steinpilzen|440|18|nudeln pilze pasta|125,5.5,19.2,2.3,3.2,0.9,1,0.16
Pasta mit Trüffel|425|18|nudeln trueffel sahne tagliatelle|172,5.2,19.9,7.7,1,1,4.4,0.33
Tortellini in Schinken-Sahne-Sauce|440|18|tortellini alla panna nudeln|149,6.2,13.8,7.3,1.2,1.1,3.4,0.67
Tortellini mit Spinat-Ricotta|440|18|tortelloni nudeln|97,4,13.2,2.9,0.9,1.8,1.1,0.39
Ravioli mit Fleischfüllung in Tomatensauce|400|18|nudeln gefuellt|114,5.5,13,4.1,1.2,1,1.5,0.55
Gnocchi mit Tomatensauce|460|18|gnocchi napoli|118,3.5,20.1,2.1,1.7,1.4,0.5,0.92
Gnocchi mit Gorgonzolasauce|430|18|gnocchi kaese|170,5.3,20.6,7.1,1.4,0.6,3.8,1.17
Gnocchi mit Pesto|350|18|gnocchi basilikum|197,4.1,25.1,8.5,2,0.4,1.1,1.16
Lasagne Bolognese|450|18|lasagne al forno nudelauflauf|197,9.7,8.9,13.3,1.2,3.1,4.5,0.64
Gemüselasagne|430|18|lasagne vegetarisch verdure|138,6.8,11.3,6.9,1.2,2,3.3,0.53
Cannelloni|380|18|cannelloni al forno|236,11.3,14.9,14.1,1.8,2.2,3.8,0.84
Maccheroni al Forno|320|18|nudelauflauf ueberbacken|285,9.9,19.2,18.3,1.5,1.5,9.3,0.84
Risotto mit Parmesan|380|18|risotto bianco reis|163,4.9,24.4,4.9,0.9,0.9,3.2,0.52
Risotto mit Pilzen|410|18|risotto funghi steinpilze|153,5.3,20.3,5.2,2.3,1,2.6,0.5
Spargelrisotto|380|18|risotto|109,2.6,18,2.7,1.1,2,0.3,0.29
Gemüserisotto|380|18|risotto|121,2.8,19.8,2.9,2.1,2.9,0.3,0.3
Saltimbocca mit Beilage|500|18|kalbsschnitzel salbei parmaschinken|169,11,8.1,9.9,1.8,1.4,1.8,0.6
Ossobuco mit Risotto|480|18|kalbshaxe|145,12.9,10.6,5.2,0.7,0.9,2.3,0.53,0.3
Vitello Tonnato|180|18|kalbfleisch thunfischsauce vorspeise|247,22.8,0.2,17.1,0,0.2,5.7,0.92
Antipasti-Teller|250|18|vorspeise eingelegtes gemuese|107,7.7,4,6,2.8,2,0.8,0.74
Bruschetta (3 Stück)|202|18|tomaten brot vorspeise|177,4.2,23.9,6.6,2.3,2.3,0.9,0.72
Caprese (Tomate-Mozzarella)|250|18|vorspeise tomate mozzarella|185,7.2,2.5,15.9,0.6,2.5,6.5,0.57
Carpaccio vom Rind|134|18|rinderfilet roh vorspeise|200,18,0,14.1,0.3,0,3.9,0.23
Minestrone|350|18|gemuesesuppe italienisch|44,2.2,4,1.8,1.3,1.4,1.2,0.66
Parmigiana (Auberginenauflauf)|350|18|melanzane aubergine ueberbacken|154,4.4,5.5,12.2,1.6,3.7,3,0.78
Calamari fritti mit Aioli|210|18|tintenfischringe|257,11,8.9,19.3,0.9,0.3,1.8,0.8,0.1
Hamburger (klein)|120|2|burger|190,10,19.7,7.3,1.7,3.7,2.5,1.26
Cheeseburger (klein)|130|2|burger kaese|202,10.6,18.1,9.1,1.5,3.9,3.5,1.5
Hamburger im Restaurant (180 g Fleisch)|330|2|burger beef rind|248,14.2,17.1,13.3,1.6,2.4,4.7,0.62
Cheeseburger im Restaurant (180 g Fleisch)|360|2|burger beef rind kaese|253,14.3,16.1,14.2,1.4,2.7,5.3,0.8
Bacon Cheeseburger im Restaurant|370|2|burger speck beef kaese|266,15.1,15,15.8,1.3,1.9,5.8,1.05
Doppelter Cheeseburger im Restaurant|505|2|double burger beef|275,18.1,11.5,17.1,1,1.9,7,0.72
Smash Burger (doppelt)|300|2|smashburger beef kaese|289,16.2,15.4,17.7,1.2,2,6.5,0.9
Chicken Burger im Restaurant|305|2|haehnchenburger crispy|246,11,22.2,12,1.9,1.7,1.3,0.71
Veggie-Burger im Restaurant|290|2|gemuesebratling vegetarisch|201,4.1,23.1,9.6,2.9,2.8,1,0.66
Vegan Burger (Tofu)|260|2|tofuburger vegan|182,9.9,17,7.7,2.2,1.8,0.9,0.56
Halloumi-Burger|280|2|grillkaese burger|269,12,18.9,15.6,1.7,1.5,6.6,1.23
Pulled Pork Burger|310|2|bbq schwein|213,14.3,20.8,7.5,1.9,4.3,1.5,1.38
Fischburger|220|2|fish burger|200,12.3,18.3,8.2,1.4,2.4,1.1,0.94
Burger mit Pommes (Menü)|515|2|cheeseburger menue fritten|254,11.1,21.3,13.4,1.8,2.2,4,0.87
Chicken Nuggets (6 Stück)|110|2|haehnchen nuggets|249,18.7,11.3,14,0.9,0.6,1.4,0.36
Chicken Wings (8 Stück)|230|2|haehnchenfluegel hot wings|278,22.8,3.4,19.1,0.4,3.4,3.5,1.26
Spareribs mit Pommes|520|2|rippchen bbq|220,15.8,11,12.3,0.9,1.4,3,0.48
Pulled Pork mit Coleslaw|340|2|bbq schwein zupffleisch|181,14.7,7.1,10.2,1,5.7,1.8,1.25
Coleslaw|120|2|krautsalat amerikanisch|181,1,9.5,14.9,2,8.7,1.3,0.39
Onion Rings (8 Stück)|120|2|zwiebelringe|226,5.1,20.2,13.1,2.2,4.5,1.3,0.25,0.2
Mozzarella Sticks (6 Stück)|130|2|kaesesticks frittiert|295,16.6,5,22.9,0.4,0.5,11.5,0.58
Mac and Cheese|350|2|maccheroni kaese|196,8.2,19,9.5,1,0.9,5.7,0.5
Caesar Salad mit Hähnchen|360|2|caesar salat haehnchen|172,13.3,3.7,11.3,1,1.1,3.7,0.43
Burrito mit Hackfleisch|320|24|burrito beef rind|289,11.5,35,11,1.8,2.2,4,1.41
Burrito vegetarisch|350|24|burrito bohnen gemuese|241,8.1,33,8.1,1.7,2.6,2.9,1.24
Burrito mit Hähnchen|430|24|burrito chicken pollo|176,12.6,16.8,6,1.6,0.9,2.2,0.68
Tacos (3 Stück)|285|24|tacos hackfleisch rind|240,13,10.8,15.7,1.2,1.1,7.1,0.36
Quesadilla mit Käse|270|24|quesadillas tortilla|268,11.1,22.4,14.4,1.1,2.2,7.1,1.14
Quesadilla mit Hähnchen|340|24|quesadillas tortilla chicken|228,15.6,17.7,10.2,0.9,1.7,4.6,0.92
Enchiladas|430|24|ueberbacken tortilla|221,12.2,14.3,12.3,1.7,1.5,5.4,0.86
Fajitas mit Hähnchen|510|24|fajita pfanne tortilla|151,12,13.4,5.2,1.4,2.3,1.3,0.63
Fajitas mit Rind|510|24|fajita pfanne beef tortilla|162,11.6,13.4,6.6,1.4,2.3,2,0.67
Nachos mit Käse überbacken|270|24|tortilla chips|341,9.1,28.5,20.6,2.2,1.3,10.1,0.78
Chili con Carne|400|24|bohnen hackfleisch eintopf|157,9.9,9,7.9,4.9,3.1,2.7,0.75
Chili sin Carne|400|24|bohnen vegetarisch eintopf|69,3.3,8,1.6,4.6,3.8,0.1,0.56
Guacamole mit Nachos|160|24|avocado dip|248,3.1,24.5,14.3,4,1.5,5,0.59
Burrito Bowl mit Hähnchen|560|24|bowl mexikanisch|110,8.8,10.9,3,2.3,1.3,0.4,0.36
Gebratene Nudeln mit Hähnchen|450|0|chinanudeln chow mein asianudeln bami goreng|113,5.9,16,2.4,1.5,1.9,0.3,0.65
Gebratene Nudeln mit Gemüse|445|0|chinanudeln chow mein asianudeln vegetarisch|122,4.2,17.9,3.4,1.8,2.2,0.4,0.74
Gebratene Nudeln mit Ente|493|0|chinanudeln knusprige ente|157,9,14.6,6.6,1.3,1.5,1.7,0.65
Gebratener Reis mit Ei und Gemüse|450|0|eierreis nasi goreng vegetarisch|126,3.9,16.9,4.5,1.1,1.3,0.6,0.64
Nasi Goreng|420|0|gebratener reis indonesisch|110,10.2,14,1,2,1.7,0.3,0.5
Bami Goreng|430|0|gebratene nudeln indonesisch|113,5.9,16,2.4,1.5,1.9,0.3,0.65
Pad Thai mit Garnelen|510|0|reisnudeln thai|154,7.8,13.3,7.6,0.8,2.3,1,0.84
Pad Thai mit Hähnchen|520|0|reisnudeln thai chicken|159,9.5,13,7.5,0.8,2.3,0.9,0.82
Pad Thai mit Tofu|517|0|reisnudeln thai vegetarisch|165,7.3,13.4,8.8,1.1,2.6,1.1,0.59
Thai-Curry rot mit Hähnchen und Reis|595|0|rotes curry thailaendisch kokos|132,7.8,11.1,5.7,2.2,1.7,4.3,0.57
Thai-Curry grün mit Hähnchen und Reis|595|0|gruenes curry thailaendisch kokos|132,7.8,11.1,5.7,2.2,1.7,4.3,0.57
Thai-Curry mit Tofu und Reis|595|0|curry vegan kokos thailaendisch|142,5.4,11.4,7.7,2.5,1.9,4.5,0.65
Thai-Curry mit Ente und Reis|595|0|rotes curry knusprige ente kokos|158,7.1,11,9,2.2,1.6,5.5,0.51
Massaman Curry mit Reis|545|0|erdnuss curry rind kartoffeln thai|165,8.4,12.4,8.5,2.3,1,5.3,0.57
Hähnchen süß-sauer mit Reis|570|0|suess sauer chinesisch chicken|144,6,20.7,3.8,1.1,8.4,0.4,0.37
Schweinefleisch süß-sauer mit Reis|560|0|suess sauer chinesisch|135,6.7,20.1,2.8,1,8.6,0.4,0.42
Hähnchen mit Erdnusssauce und Reis|540|0|satay erdnuss chicken|151,10.8,12.1,6.2,1.9,1.5,2.7,0.28
Hähnchen mit Cashewkernen und Reis|535|0|cashew chinesisch chicken|144,10.3,13.3,5.3,1.2,1.8,0.7,0.73
Rindfleisch mit Zwiebeln und Reis|522|0|beef chinesisch wok|128,9,12.3,4.5,0.9,1.8,0.9,0.73
Rindfleisch mit Gemüse (Chop Suey) und Reis|550|0|chop suey chinesisch wok|123,8.3,12.3,4.2,1.3,2,0.8,0.77
Knusprige Ente mit Reis|505|0|ente kross chinesisch peking|152,9.7,13.3,6.4,1,2.3,2,0.69
Gebratener Tofu mit Gemüse und Reis|568|0|tofu wok vegan|129,6.6,12.2,5.5,1.6,2.1,0.5,0.85
Frühlingsrolle groß (1 Stück)|100|0|fruehlingsrollen|292,11.1,28,14.3,3.6,1.9,1.2,0.5
Mini-Frühlingsrollen (6 Stück)|120|0|fruehlingsrollen vegetarisch|280,6.2,28.8,14.6,4.1,2.7,1.1,0.47
Sommerrolle mit Garnelen (1 Stück)|145|0|reispapier vietnamesisch goi cuon|91,6.2,14.6,0.7,0.7,0.6,0.1,0.13
Gyoza (6 Stück)|145|0|teigtaschen dumplings jiaozi|160,5.9,18.3,6.6,1.7,1.1,1,1.24,0.1
Dim Sum gemischt (6 Stück)|160|0|teigtaschen gedaempft har gau|133,6,19.1,3.2,1.8,1.1,0.8,1.19,0.1
Wan-Tan-Suppe|320|0|wonton teigtaschen suppe|34,1.7,4.4,1,0.4,0.2,0.3,0.77
Peking-Suppe (sauer-scharf)|300|0|sauer scharf suppe chinesisch|54,5.8,5.5,0.7,1,1.5,0.2,0.72
Tom Kha Gai|350|0|kokossuppe haehnchen thai|84,5.7,0.8,6.2,1.4,0.6,5,0.52
Tom Yam|370|0|garnelensuppe thai scharf|23,3.8,0.6,0.6,0.3,0.3,0.1,0.65
Misosuppe|250|0|miso suppe japanisch|11,0.6,0.8,0.4,0.6,0.4,0,1.14
Pho Bo (Rindfleisch)|710|0|vietnamesische nudelsuppe pho rind|53,4.4,5.8,1.3,0.2,0,0.4,0.56
Pho Ga (Hähnchen)|710|0|vietnamesische nudelsuppe pho huhn|48,4.5,5.8,0.7,0.2,0,0.1,0.54
Pho mit Tofu|710|0|vietnamesische nudelsuppe pho vegetarisch|54,3,6.2,1.8,0.4,0.5,0.2,0.49
Bun Bo Nam Bo|446|0|reisnudelsalat vietnamesisch rind|140,9.9,11.6,5.8,0.9,2.3,1.1,0.92
Bun Cha|393|0|reisnudeln grillfleisch vietnamesisch|118,5.4,14.7,4,0.6,2.9,1.2,1.05
Banh Mi|255|0|vietnamesisches baguette sandwich|217,11.3,23,8.4,2.1,1.9,1.9,0.95
Ramen mit Schweinebauch|758|0|japanische nudelsuppe tonkotsu|98,4.9,6.5,5.7,0.4,0.2,1.4,0.63
Ramen mit Hähnchen|775|0|japanische nudelsuppe shoyu|70,6.3,6.4,2.1,0.4,0.2,0.4,0.61
Ramen vegetarisch|765|0|japanische nudelsuppe miso|73,4.4,6.9,3,0.6,0.6,0.5,0.56
Udon-Nudeln gebraten|540|0|japanische nudeln yaki udon|136,8.3,17.8,3.1,1.6,1.9,0.3,0.65
Bibimbap|528|0|koreanisch reisschuessel|131,7.6,13.5,5,1.1,1.5,1,0.55
Korean Fried Chicken|300|0|koreanisches haehnchen frittiert|230,15.7,14.9,11.7,0.9,6,1.1,0.4
Bulgogi mit Reis|448|0|koreanisch rind|147,11.4,15.1,4.4,0.6,3,1.2,0.82
Kimchi|60|0|koreanisch kohl fermentiert|29,0.8,1.7,1.1,2.6,1.5,0.1,0.72,0.1
Poke Bowl mit Lachs|500|0|bowl hawaii sushi|125,6.3,10.7,6,1.3,1.4,1,0.47
Poke Bowl mit Thunfisch|500|0|bowl hawaii sushi tuna|117,6.8,10.7,4.8,1.3,1.4,0.8,0.48
Poke Bowl mit Hähnchen|510|0|bowl hawaii chicken|118,8.9,10.5,4.2,1.3,1.3,0.6,0.53
Poke Bowl mit Tofu|485|0|bowl hawaii vegan|117,6.1,11.1,5,1.7,1.5,0.7,0.61
Sushi-Menü gemischt (12 Stück)|380|37|maki nigiri set|116,7.2,14.2,3.1,1.1,0.6,0.7,0.56
Lachs-Nigiri (2 Stück)|70|37|sushi sake|137,9.8,13,4.9,0.4,0.3,1,0.09
Thunfisch-Nigiri (2 Stück)|70|37|sushi maguro tuna|119,10.9,13,2.5,0.4,0.3,0.7,0.1
Garnelen-Nigiri (2 Stück)|65|37|sushi ebi|107,10,14,1,0.4,0.3,0.2,0.23
Lachs-Maki (6 Stück)|112|37|sushi sake rolle|127,7.7,16.2,3.2,1,0.3,0.7,0.13
Gurken-Maki (6 Stück)|107|37|sushi kappa|86,2.7,17.5,0.3,1.3,0.8,0.1,0.11
Avocado-Maki (6 Stück)|112|37|sushi rolle|114,2.7,16.6,3.6,2.1,0.7,0.7,0.11
California Roll (8 Stück)|255|37|sushi inside out uramaki|130,5.6,14.1,5.4,1.5,0.8,0.8,0.21
Inside-Out-Roll mit Lachs und Avocado (8 Stück)|241|37|sushi uramaki alaska|146,6.2,14.6,6.5,1.6,0.6,1.1,0.15
Crunchy Roll / Tempura Roll (8 Stück)|256|37|sushi frittiert uramaki|198,5.6,17,11.5,1.3,0.9,2.6,0.26
Sashimi Lachs (6 Stück)|100|37|roher fisch|180,19.9,0,11.2,0,0,2.4,0.08
Garnelen-Tempura (5 Stück)|100|37|ebi tempura frittiert|360,16.4,27.6,20.1,1.9,1.5,2.7,1.42
Edamame|100|37|sojabohnen|161,10.8,5.1,10,3.5,1,1,0.29
Butter Chicken mit Reis|515|17|murgh makhani haehnchen curry|147,9.3,11.5,6.9,0.6,1.1,3.4,0.33
Chicken Tikka Masala mit Reis|550|17|haehnchen curry|131,9.5,11,5.2,0.6,1.2,1.4,0.33
Chicken Korma mit Reis|520|17|haehnchen curry mild nuss|168,10.2,12.6,8.4,0.6,1.4,2.7,0.22
Chicken Curry mit Reis|520|17|haehnchen curry|107,9.7,11.9,2.2,0.6,1,0.9,0.36
Lamm-Curry mit Reis|508|17|lamb rogan josh vindaloo|125,8.2,12.1,4.7,0.6,0.9,1.4,0.42
Palak Paneer mit Reis|518|17|spinat kaese vegetarisch|139,4.8,11,8.1,1.1,0.5,3.1,0.71
Chana Masala mit Reis|480|17|kichererbsen curry vegan|102,2.5,14.4,3.5,1.5,0.9,0.3,0.45
Dal mit Reis|510|17|linsen curry daal dhal tadka makhani|116,3.8,15.8,3.8,1.5,1.1,0.8,0.45
Gemüse-Biryani|415|17|reis indisch vegetarisch|131,2.8,18.3,4.9,1.5,1.9,2.3,0.29
Hähnchen-Biryani|458|17|reis indisch chicken|139,9.8,14.9,4.2,0.8,0.8,2.3,0.3
Naan-Brot|118|17|fladenbrot garlic naan|282,7.7,43.9,7.7,3.1,0.3,4,1.18
Samosa (2 Stück)|140|17|teigtaschen gemuese frittiert|263,4.7,29.6,13.4,2.6,0.9,1,0.31
Tandoori Chicken|250|17|haehnchen gegrillt joghurt|307,24.8,0,23.1,0,0,3.8,0.62
Mango Lassi (0,3 l)|282|17|joghurtgetraenk|79,2.8,10.7,2.4,0.5,10.4,1.5,0.07
Gyros mit Pommes und Tzatziki|560|13|gyrosteller|196,10.4,12.1,11.4,1.3,1.5,2.5,0.63
Gyros mit Reis und Tzatziki|560|13|gyrosteller|150,10.1,9.8,7.7,0.7,1,2.2,0.38
Gyros überbacken (Metaxasauce) mit Pommes|520|13|gyros metaxa kaese|228,11.7,11.8,14.6,1,1.1,5.4,0.83
Souvlaki mit Pommes und Tzatziki|480|13|fleischspiess|178,8.6,15.1,8.9,1.6,2.8,1.9,0.76
Bifteki mit Pommes und Tzatziki|490|13|hacksteak schafskaese gefuellt|237,10.1,14.8,14.9,1.3,1.5,4.5,0.93
Moussaka|420|13|auberginenauflauf musaka|157,6.1,7.5,11,1.1,2.8,4.1,0.6
Griechischer Salat (Bauernsalat)|350|13|choriatiki feta|157,5.3,1.4,14,0.7,1.4,5.2,0.97
Tzatziki mit Brot|200|13|tsatsiki zaziki vorspeise|148,4.7,20.9,4.5,1.7,2.2,2.4,0.69
Gegrillter Schafskäse|200|13|feta ofen saganaki|208,9.1,1.7,17.9,0.6,1.7,9.2,1.54
Dolmadakia / gefüllte Weinblätter (6 Stück)|132|13|dolma sarma|172,2.1,19.5,9.2,0.8,1,1.1,0.19
Calamari mit Pommes und Tzatziki|440|13|tintenfischringe|195,7,18.8,9.8,1.5,1.3,1.3,0.78,0.1
Grillteller mit Pommes|550|13|mixed grill fleischplatte|198,11,13.5,10.8,1.3,2,2.6,0.71
Lammkoteletts mit Kartoffeln|500|13|lamm|218,11.4,8.1,15.1,1.8,0.7,4.2,0.35
Hummus mit Brot|220|26|kichererbsenmus vorspeise mezze|290,6.9,25.7,16.6,4.7,0.5,2,1.11
Adana Kebab mit Reis|500|26|hackspiess koefte lamm|147,6.7,13,7.4,0.7,1.3,2,0.42
Köfte mit Reis und Salat|450|26|hackbaellchen koefte tuerkisch|183,9.4,13.5,10,0.8,0.6,3,0.46
Iskender Kebab|455|26|iskender kebap joghurt tomatensauce butter|190,13.1,11.7,9.8,1,1.4,4.7,0.46
Hähnchenspieß (Shish Taouk) mit Reis|500|26|sis tavuk haehnchen spiess|123,12.6,10.5,3.2,0.5,0.6,0.6,0.34
Schawarma im Brot|330|26|shawarma haehnchen wrap|254,13.7,13.4,15.9,0.8,1,2.5,1.75
Shakshuka|382|26|eier tomatensauce pfanne|99,4.8,3.4,7,1.2,3.3,1.1,0.55
Couscous mit Gemüse|380|26|marokkanisch|118,3,14.4,4.8,2.3,2.7,0.4,0.11
Couscous mit Lamm|450|26|marokkanisch tajine|188,10,17.5,8.2,1.9,2,2.7,0.59
Pide mit Hackfleisch|370|26|tuerkisches schiffchen|234,9.8,26.5,9.3,2.3,1.3,3.3,1.09
Pide mit Käse und Spinat|370|26|tuerkisches schiffchen vegetarisch|213,8.4,25.7,7.9,2.3,0.4,3.7,1.31
Börek mit Schafskäse|180|26|boerek blaetterteig spinat|360,8.9,18,27.4,2,0.6,17.6,1
Baklava (2 Stück)|80|26|nussgebaeck dessert|561,8.2,44.8,38,3.6,27.4,13.4,0.08
Taboulé|260|26|tabouleh bulgursalat petersilie|141,3.3,17.3,6,2.1,1.5,0.7,0.18
Schnitzel Wiener Art mit Pommes|400|6|schweineschnitzel paniert|229,13,19.3,10.6,1.6,1.1,1.2,0.74
Schnitzel Wiener Art mit Pommes und Salat|500|6|schweineschnitzel paniert|206,10.6,15.9,10.7,1.5,1.3,1.1,0.68
Schnitzel Wiener Art mit Bratkartoffeln|420|6|schweineschnitzel paniert|206,12.3,13.2,11.1,2.1,0.9,1.1,0.45
Schnitzel Wiener Art mit Kartoffelsalat|430|6|schweineschnitzel paniert|146,11.3,9.6,6.5,1.1,1,0.9,0.39
Schnitzel ohne Beilage|200|6|schweineschnitzel paniert|219,22.6,7.6,10.6,0.7,0.7,1.5,0.53
Jägerschnitzel mit Pommes|530|6|schnitzel pilzsauce champignon|202,10.9,15.3,10.2,2.6,1.3,2.2,0.63
Jägerschnitzel mit Spätzle|530|6|schnitzel pilzsauce|176,11.8,15.6,6.7,2.6,0.7,2,0.38
Paprikaschnitzel mit Pommes (Balkan Art)|530|6|zigeunerschnitzel paprikasauce|191,10.1,16.1,9.2,1.5,1.3,1,0.72
Rahmschnitzel mit Spätzle|530|6|schnitzel sahnesauce|170,11,16.2,6.4,1.2,0.4,1.2,0.48
Schnitzel mit Sauce Hollandaise und Pommes|490|6|hollandaise ueberbacken|282,11.4,15.9,18.8,1.3,1.1,6.9,0.67
Schnitzel Hawaii mit Pommes|520|6|ananas kaese ueberbacken|219,13.1,16.3,10.8,1.3,2.3,2.7,0.87
Wiener Schnitzel vom Kalb mit Kartoffelsalat|430|6|kalbsschnitzel oesterreich|134,9.5,10.5,5.6,1.2,1.1,0.7,0.44
Cordon bleu mit Pommes|430|6|schnitzel gefuellt kaese schinken|226,13.3,17,11.3,1.3,1,2.1,0.85
Putenschnitzel mit Pommes|380|6|pute paniert|222,12.5,19.7,9.9,1.6,1.1,0.9,0.71
Zwiebelrostbraten mit Spätzle|530|6|rostbraten schwaebisch|150,13,14.1,4.4,1.2,1,1.1,0.5
Rumpsteak mit Pommes und Kräuterbutter|415|6|steak rind|224,15.5,15,11.1,1.2,0.8,3.2,0.81
Rumpsteak mit Bratkartoffeln|435|6|steak rind|203,14.7,9.3,11.5,1.7,0.6,3.1,0.52
Rumpsteak mit Salat|415|6|steak rind low carb|165,14.5,1,11.2,0.7,0.9,3.2,0.54
Rinderfilet mit Beilage|520|6|filetsteak steak|124,10.7,6.5,6,0.8,1.1,2,0.44
Steak mit Ofenkartoffel und Sour Cream|510|6|rumpsteak baked potato|136,12.6,9.8,5,0.7,1.1,2.1,0.55
Pfeffersteak mit Pommes|470|6|steak pfeffersauce|191,13,14,9,1.1,0.8,1.4,0.69
Schweinebraten mit Knödel und Kraut|630|6|krustenbraten bayerisch klosse|129,9.1,8,6.4,1.5,1.5,1.8,0.38
Schweinshaxe mit Knödel und Kraut|680|6|haxe bayerisch|156,11.8,7.2,8.5,1.3,1.3,2,0.46
Schweinemedaillons mit Beilage|470|6|schweinefilet pilzrahmsauce|145,14.4,13.3,3.4,2.2,0.4,1.5,0.42
Sauerbraten mit Knödel und Rotkohl|630|6|rheinischer|119,8.6,10,4.2,1.4,3.3,1.2,0.33,0.4
Rinderroulade mit Knödel und Rotkohl|610|6|rouladen|106,6.6,8.3,4.9,1.2,1.7,1,0.47
Gulasch mit Nudeln|500|6|rindergulasch|126,9.5,13.2,3.6,1.1,2.3,1.1,0.28
Gulasch mit Knödel|460|6|rindergulasch semmelknoedel|146,10.8,11,6.2,1.2,3.2,1.6,0.6
Gulaschsuppe mit Brötchen|400|6|rindergulaschsuppe|77,4.3,8.5,2.6,1,2.1,0.5,0.42
Tafelspitz mit Kartoffeln|500|6|rindfleisch meerrettich|104,9.2,8.2,3.6,0.8,0.8,1.7,0.32
Königsberger Klopse mit Kartoffeln|520|6|klopse kapernsauce|113,6.2,8.8,5.6,0.8,0.8,2.4,0.56
Frikadellen mit Kartoffelpüree|460|6|buletten fleischpflanzerl|157,8.6,8.4,9.8,0.7,1.2,3.2,0.47
Kohlroulade mit Kartoffeln|560|6|kohlrouladen krautwickel|92,3.5,8.5,4.6,1.5,1.8,1,0.34
Gefüllte Paprika mit Reis|530|6|paprikaschoten|130,4.6,13.6,6.1,1.1,2.4,1.3,0.34
Leberkäse mit Spiegelei und Kartoffelsalat|450|6|fleischkaese|187,8,5.9,14.4,0.7,0.9,3.8,1
Kassler mit Sauerkraut und Kartoffelpüree|520|6|kasseler|93,10.9,5.6,2.6,1.1,1.4,1.1,1.58
Grünkohl mit Mettwurst und Kartoffeln|550|6|gruenkohl pinkel|117,4.8,7.6,6.8,3.2,1.2,1.9,0.55
Käsespätzle mit Röstzwiebeln|400|6|kaesspaetzle kaesespatzen|155,7.7,16.5,6,1.6,2.1,3,0.41
Maultaschen mit Kartoffelsalat|450|6|schwaebisch|135,6.2,9.4,7.6,1.8,0.9,2.9,0.78
Maultaschen in der Brühe|400|6|schwaebisch suppe|57,4.5,3.3,2.6,0.9,0.3,0.8,0.84
Schupfnudeln mit Sauerkraut und Speck|470|6|bubespitzle|180,4.5,15,10.7,2.4,0.9,1.5,0.81
Semmelknödel mit Pilzrahmsauce|440|6|knoedel pilze rahmschwammerl|127,5.8,12.8,5.7,1.8,1.6,2,0.74
Bratkartoffeln mit Spiegelei|410|6|eier|199,5.7,13.5,13,2.4,0.9,1.4,0.54
Bauernfrühstück|400|6|bratkartoffeln ei speck|229,8.5,11.1,16.4,1.4,1,2.1,1
Ofenkartoffel mit Kräuterquark|400|6|folienkartoffel sour cream|116,5.2,15.4,3.4,1.1,2.6,0.7,0.38
Reibekuchen mit Apfelmus (3 Stück)|340|6|kartoffelpuffer|163,3.1,16.4,9,1.6,4.2,0.8,0.37
Himmel un Ääd|400|6|himmel und erde blutwurst|133,3.3,10.7,8.2,1.3,4.7,2.8,0.5
Spargel mit Hollandaise, Schinken und Kartoffeln|740|6|spargelgericht|114,5,6.4,7.3,1,2.2,4.1,0.51
Spargel mit Schnitzel und Hollandaise|730|6|spargelgericht|138,7,7.4,8.6,1.1,2,3.9,0.3
Geschnetzeltes Zürcher Art mit Rösti|460|6|kalbsgeschnetzeltes|157,7.9,9.5,9.4,1.4,0.8,2.2,0.44,0.2
Putengeschnetzeltes mit Reis|460|6|pute rahm|127,11.1,11.4,3.9,0.4,0.4,0.9,0.34,0.2
Hähnchenbrust mit Gemüse und Reis|520|6|huehnerbrust chicken|107,11.7,11.5,1.4,1.1,1.6,0.2,0.34
Hähnchenbrust mit Salat|410|6|chicken haehnchenstreifen|127,12.7,1.2,7.6,0.8,1,0.6,0.4
Hühnerfrikassee mit Reis|500|6|frikassee|148,7.6,11.2,8,0.5,0.2,3,0.48
Ente mit Knödel und Rotkohl|630|6|entenbraten gans martinsgans|122,10.2,8,5.3,1.1,1.3,1.3,0.39
Entenbrust mit Beilage|470|6|orange|198,11.9,7,13.3,0.9,1.8,2.6,0.41
Gans mit Knödel und Rotkohl|650|6|gaensebraten gaensekeule martinsgans weihnachten|240,10.2,7.5,18.5,1,1.3,5,0.42
Hirschgulasch mit Spätzle|600|6|wild hirsch wildgulasch|148,9.6,12.9,5.7,1.2,1.1,0.9,0.41,0.6
Wildschweinbraten mit Knödel|590|6|wild|132,9,8.7,6.5,1,1.6,1.6,0.6
Leber Berliner Art mit Püree|440|6|leber apfel zwiebeln|107,6.3,10.7,4.1,0.9,2.5,1.6,0.46
Weißwurst mit Brezel und süßem Senf (2 Stück)|270|6|weisswuerste bayerisch|260,9.8,18.6,15.9,1.6,2.3,3.6,1.9
Brezel|85|6|laugenbrezel breze|282,9.2,50,4.1,3.8,1.4,1,2.09
Butterbrezel|100|6|laugenbrezel breze|402,7,36,24.9,2.7,1.1,14.8,2.07
Obatzda mit Brezel|190|6|obazda camembert bayerisch|337,11.5,24.2,21.2,1.8,1.1,12.6,1.6
Brotzeitteller|325|6|vesper kalte platte wurst kaese|262,13.7,14.2,16.1,1.7,0.8,8.1,1.77
Strammer Max|248|6|brot schinken spiegelei|210,13.3,12.4,11.5,1.5,0.6,3.5,1.3
Toast Hawaii|180|6|toast ananas schinken|205,13.5,13.2,10.4,1,7,6.8,1.32
Wurstsalat mit Brot|330|6|schweizer wurstsalat kaese|267,9.9,9.5,20.7,1.2,0.6,3.6,1.45
Kaiserschmarrn mit Apfelmus|400|6|kaiserschmarren mehlspeise|202,6.2,20.7,10,1.5,8.4,1.8,0.14,0.2
Germknödel mit Vanillesauce|300|6|dampfnudel mohn|219,5.9,30.7,7.7,2,12.9,1.7,0.16
Pfannkuchen mit Apfelmus|320|6|eierkuchen palatschinken|202,5.8,24.6,8.5,2,5.3,1.5,0.23
Lachs gebraten mit Gemüse und Kartoffeln|490|8|lachsfilet|120,9,8.4,5.3,1.3,1.7,0.9,0.38
Lachs mit Reis und Sahnesauce|460|8|lachsfilet|158,8.7,11.6,8.4,0.4,0.5,3,0.5
Forelle Müllerin Art mit Kartoffeln|520|8|forelle gebraten|123,10,8.2,5.2,0.9,0.7,0.7,0.33
Scholle mit Speck und Bratkartoffeln|470|8|scholle finkenwerder|174,11.4,9.7,9.5,1.7,0.7,1.5,0.98
Zander gebraten mit Beilage|500|8|zanderfilet|90,8.3,6.7,3,1,1,0.9,0.37
Kabeljau mit Senfsauce und Kartoffeln|500|8|dorsch skrei|85,6.7,7.9,2.7,0.7,0.7,0.8,0.52
Dorade gegrillt mit Gemüse|380|8|goldbrasse|117,14.8,2.8,4.9,1.1,2.1,0.7,0.27
Garnelen in Knoblauchöl mit Brot|245|8|gambas al ajillo scampi|248,17.4,16.4,12.2,1.3,0.6,1.4,0.82
Muscheln in Weißweinsud|400|8|miesmuscheln rheinische art|91,4,0.2,6.6,0,0.2,0.7,0.55,1.8
Muscheln mit Pommes|520|8|moules frites miesmuscheln|139,3.8,10.3,8,0.8,0.7,0.7,0.68,1.2
Matjes Hausfrauenart mit Kartoffeln|450|8|hering|119,4.9,9.3,6.5,0.8,1.8,2.4,2.28
Labskaus mit Spiegelei|405|8|norddeutsch|138,8.4,6.3,8.6,0.9,1.9,1.5,0.99
Thunfischsteak mit Gemüse|368|8|tuna steak|123,13.3,3.4,6,1.4,2.6,1,0.25
Paella mit Meeresfrüchten und Hähnchen|480|34|reis spanisch|102,8.5,9,3.3,0.9,1,0.4,0.62
Tortilla Española (1 Stück)|180|34|kartoffelomelett tapas|160,5.3,15.4,8.1,1.8,2.1,1.5,0.39
Patatas Bravas|270|34|kartoffeln tapas scharf|218,2.5,14.4,16.1,2.8,1.1,1.2,0.12
Datteln im Speckmantel (6 Stück)|95|34|tapas|335,10.3,42,12.5,5.9,41.8,4.4,2.26
Pimientos de Padrón|132|34|paprika tapas|141,1.7,10.6,9.5,3.1,10,1.2,0.02
Albóndigas (Hackbällchen in Tomatensauce)|220|34|tapas hackfleischbaellchen|226,10.9,4.2,18.1,0.9,2.2,4.4,0.56
Gazpacho|300|34|kalte gemuesesuppe|88,1.5,6,5.7,1.7,3.2,0.8,0.35
Quiche Lorraine|200|34|specktorte lothringen|344,11.8,16.7,25.2,1.4,1.6,12.5,1
Crêpe mit Nutella|145|34|crepes nuss nougat schokolade|330,8,36,16.6,2.4,14.7,3.8,0.27
Crêpe mit Zimt und Zucker|127|34|crepes|298,7.2,35.5,13.7,1.8,11.6,4.1,0.29
Crêpe mit Schinken und Käse|200|34|galette herzhaft|262,14,18.2,14.3,1.2,1.7,6.1,1.08
Croque Monsieur|228|34|schinken kaese toast|270,14.2,21.5,13.6,1.7,2.5,9,1.65
Croque Baguette mit Salami|320|34|croque ueberbacken|258,10.1,21.6,14.1,1.8,1.6,5.6,1.48
Ratatouille mit Baguette|380|34|gemuese provenzalisch|99,2.7,14.2,2.9,2.2,3.9,0.3,0.68
Coq au Vin|380|34|huhn rotwein|184,14.9,1.4,13,0.1,1.4,3.2,0.65
Boeuf Bourguignon mit Kartoffeln|480|34|rind rotwein schmorfleisch|96,5.5,7.7,3.7,1.2,1.4,1.1,0.33,0.9
Zwiebelsuppe überbacken|350|34|franzoesische zwiebelsuppe|64,2.7,5.5,3.3,0.7,2.3,2.1,0.66,0.1
Käsefondue mit Brot|420|34|fondue schweiz|252,12.8,23.9,10.6,1.8,0.8,6.2,1.15,0.8
Raclette mit Kartoffeln|540|34|kaese kartoffeln|163,10.7,7.7,9.6,0.7,0.7,6.1,0.83
Tomatensuppe|300|36|tomatencremesuppe|44,0.5,1.9,3.7,0.5,1.5,1.2,0.22
Kürbissuppe|300|36|kuerbiscremesuppe|69,0.9,4,5.2,1.3,3.1,2.9,0.42
Kartoffelsuppe mit Würstchen|400|36|eintopf|93,3,8,5.4,0.5,0.9,1.5,0.75
Linsensuppe mit Würstchen|400|36|linseneintopf|115,5.8,9,5.5,2.8,1.2,1,1
Erbsensuppe mit Würstchen|400|36|erbseneintopf|103,5.4,5,6.3,2.5,1.3,1.3,0.75
Hühnersuppe mit Nudeln|360|36|nudelsuppe|44,4.7,4.6,0.6,0.5,0.6,0.2,0.65
Spargelcremesuppe|300|36|spargelsuppe|58,0.9,2.9,4.7,0.4,1.5,2.8,0.12
Champignoncremesuppe|300|36|pilzsuppe|78,1.7,2,7,0.5,0.7,4,0.46
Beilagensalat mit Essig-Öl|120|36|kleiner salat gemischt|115,1.2,2,10.9,1.3,1.7,0.8,0.4
Beilagensalat mit Joghurtdressing|120|36|kleiner salat gemischt|47,2,2.8,2.6,1.2,2.6,0.6,0.39
Großer gemischter Salat|340|36|salatteller|132,2,7.6,9.8,1.6,1.7,0.7,0.54
Salat mit Hähnchenstreifen|410|36|fitness salat chicken|125,10.6,1.4,8.2,0.9,1.2,0.6,0.4
Salat mit Thunfisch und Ei|380|36|nizza nicoise thunfischsalat|97,6.7,1.5,6.8,0.8,1.5,0.9,1.04
Salat mit Schafskäse|350|36|feta salat|159,4.9,1.5,14.3,1,1.3,4.7,0.91
Salat mit Ziegenkäse und Honig|360|36|ziegenkaese|187,5.5,5,15.6,1.2,4.6,4.4,0.61
Salat mit Garnelen|400|36|scampi salat|114,7.6,1.4,8.4,0.9,1.2,0.7,0.42
Salat mit Rinderstreifen|410|36|steak salat|137,10.1,1.4,9.8,0.9,1.2,1.4,0.44
Salat mit Lachs|400|36|lachssalat|148,7.9,1.4,12,0.9,1.2,1.4,0.46
Buddha Bowl vegan|500|36|bowl kichererbsen quinoa|136,3.9,13.2,6.7,3.6,2,0.9,0.26
Wrap mit Hähnchen und Salat|280|36|chicken wrap|153,12.2,15.9,4.2,1.3,2.6,1,0.7
Wrap mit Falafel|270|36|veggie wrap|193,6.5,21,8.2,3.9,1.6,1.6,0.99
Rührei mit Brot (2 Eier)|228|10|fruehstueck eier|223,10.8,15,13,1.9,0.6,3.7,0.91
Rührei mit Speck und Brot|250|10|fruehstueck bacon|247,10.8,13.7,16.3,1.7,0.5,4.1,1.24
Spiegeleier mit Brot (2 Stück)|208|10|fruehstueck eier|229,10.8,16.4,12.9,2,0.6,3.8,1.06
Omelett mit Käse und Schinken|210|10|omelette fruehstueck|201,14.5,0.7,15.6,0,0.7,3.3,0.78
Eggs Benedict|280|10|pochierte eier hollandaise brunch|276,12,15.7,18,1,2.1,9.3,1.24
Avocado-Toast mit Ei|205|10|avocadobrot brunch|197,7.6,20.1,8.8,3.2,2.2,2.6,1
English Breakfast|490|10|full english englisches fruehstueck bohnen|189,9.6,9.9,11.9,1.9,1.4,3.5,1.29
Pancakes mit Ahornsirup (3 Stück)|250|10|pfannkuchen amerikanisch|282,6.7,33.7,13,1.6,11.6,3.9,0.27
Croissant|60|10|hoernchen gebaeck|425,8,44,23.6,2.6,7.2,13.5,0.87
Schokocroissant|80|10|pain au chocolat|464,8,48,26,2.9,18.2,13,0.71
Müsli mit Joghurt und Obst|300|10|granola bowl|123,4.6,12.8,5.2,1.9,7.5,2.2,0.07
Porridge mit Obst|340|10|haferbrei oatmeal|130,5.3,17.1,4,2.1,8.3,2,0.09
Açaí Bowl|350|10|acai bowl smoothie granola|102,2.1,15.9,2.3,2.7,11.5,0.6,0.01,0.1
Frühstücksteller (Brötchen, Wurst, Käse, Ei)|285|10|hotelfruehstueck cafe|276,11.9,28.8,12.1,1.7,5.5,7.1,1.38
Bagel mit Lachs und Frischkäse|185|10|lachsbagel|244,12.4,28.6,8.4,1.8,2.4,3.9,1.88
Bratkartoffeln|200|1|beilage|195,2.8,18.3,11.5,3.3,1.1,0.8,0.38
Kartoffelpüree|200|1|stampf beilage|88,2.4,12.4,3,0.9,1.7,1.9,0.29
Salzkartoffeln|200|1|beilage|75,1.8,16.1,0.1,1.3,0.8,0,0.19
Kroketten|150|1|beilage|246,6,26.9,12.1,2.8,0.9,1.2,0.29
Rösti|150|1|beilage|207,2.5,19.4,12.8,2.5,1.1,0.9,0.31
Spätzle|200|1|beilage|172,7.3,29.6,2.3,2.1,0.2,0.5,0.3
Reis|180|1|beilage|112,2.5,24.6,0.2,0.8,0.1,0,0.25
Knödel / Klöße (2 Stück)|200|1|kartoffelknoedel beilage|105,3.8,19.3,1,1.8,0.6,0.3,0.3
Kartoffelgratin|200|1|beilage|128,3.4,15,5.8,1.1,1.8,3,0.36
Sauce Hollandaise|60|1|holländische|518,4.5,0.8,54.9,0,0.8,32.4,0.36,0.2
Kräuterbutter mit Baguette|105|1|knoblauchbrot kraeuterbaguette|339,6.6,38.3,17,3.1,1.4,10.5,1.28
Brotkorb mit Aioli|120|1|knoblauchcreme vorspeise|399,6.3,33.6,25.9,2.9,1.2,2.3,1.47
Rahmspinat|150|1|beilage|85,2.4,1.5,7.3,2,1.3,1.5,0.43
Gemüse gedünstet|180|1|beilage|64,2,4.2,3.9,2.4,3,0.3,0.3
Tiramisu|150|5|dessert mascarpone|313,5.4,30,18.2,1.2,21,11.5,0.21,0.7
Panna Cotta|160|5|pannacotta dessert|279,2.9,9.6,25.2,0.8,9.4,13.4,0.1
Crème brûlée|130|5|creme brulee dessert|351,5.3,26.8,24.7,0,26.8,12.1,0.11
Mousse au Chocolat|120|5|schokomousse dessert|322,5.8,16.7,24.8,2.1,16.1,13.1,0.14,0.5
Schokoküchlein mit flüssigem Kern|150|5|lava cake souffle|366,6.1,36.1,21.4,2,19.7,12,0.33
Apfelstrudel mit Vanilleeis|220|5|strudel|213,3,28.3,9,2.6,16.3,5.2,0.09
Apfelstrudel mit Vanillesauce|240|5|strudel|186,3.5,25.3,7.3,2.3,14.2,3.7,0.09
Eis (1 Kugel)|60|5|eiskugel milcheis|171,4.3,17.5,9.3,0,17.2,4.5,0.1
Eis (2 Kugeln)|120|5|eiskugel milcheis|171,4.3,17.5,9.3,0,17.2,4.5,0.1
Fruchteis / Sorbet (1 Kugel)|60|5|eiskugel|121,0.7,27.8,0.1,0,27.8,0,0.03
Spaghettieis|250|5|eisbecher|191,2,19.4,11.4,0.5,16.6,7.7,0.08
Erdbeerbecher|290|5|eisbecher|147,1.7,14.4,8.7,1,12.5,5.8,0.06
Schokobecher|230|5|eisbecher|227,3.5,22.9,13,1.6,19.4,6.8,0.09
Bananensplit|290|5|eisbecher banane|163,2.2,17.4,9.1,0.9,14.3,6,0.06,0.1
Eiskaffee|300|5|kaffee vanilleeis|116,1.9,7.5,8.6,0.2,7.3,4.4,0.05
Heiße Waffel mit Kirschen und Sahne|240|5|waffeln|283,4.1,30.9,15.5,1,19.9,9.3,0.17
Waffel mit Puderzucker|108|5|waffeln|454,7.6,53.5,23,1.5,29.8,13.6,0.34
Käsekuchen (1 Stück)|140|5|cheesecake kuchen|261,8.4,28.9,12.1,0.7,17.5,6.6,0.19
Apfelkuchen (1 Stück)|130|5|kuchen|220,3.2,30.3,8.9,2.5,17.9,4.6,0.04
Apfelkuchen mit Streuseln (1 Stück)|130|5|streuselkuchen|219,3.1,30,9.1,2.3,14.7,5.6,0.13
Schwarzwälder Kirschtorte (1 Stück)|140|5|torte|258,4.5,22.5,15.9,1.1,14.5,8.4,0.1,0.6
Sachertorte (1 Stück)|110|5|torte schokolade|352,5.9,41,17.6,2.7,33.6,10.1,0.16
Schokoladenkuchen (1 Stück)|100|5|kuchen|402,7.4,47.7,19.5,3.1,23.1,11.6,0.45
Möhrenkuchen (1 Stück)|120|5|karottenkuchen carrot cake|342,8.4,27.2,21.4,3.3,23.4,2.4,0.73
Brownie|80|5|schokolade|489,7.3,38.7,32.8,4.9,30.7,19.9,0.27
Muffin mit Schokolade|100|5|muffins|361,7.4,43.5,16.5,4.4,21.8,9.8,0.39
Muffin mit Blaubeeren|100|5|muffins heidelbeer|336,5.7,44.3,14.2,3.1,23,8.3,0.24
Donut mit Glasur|65|5|doughnut|338,6,43,15.1,3.2,18.1,8.1,0.06
Cookie|65|5|keks schokolade|488,6.5,64,22.2,3,37.8,13.5,0.19
Berliner mit Marmelade|70|5|krapfen pfannkuchen|329,6.2,44,13.7,2.4,15.6,6.9,0.4
Rote Grütze mit Vanillesauce|200|5|dessert|95,2.1,16.2,1.8,1.8,12.2,0.9,0.04
Gebackene Banane mit Honig|178|5|chinesisch dessert frittiert|176,2.8,24.7,6.5,1.7,15.8,0.7,0.11,0.4
`;
const GMARKEN=`
Hamburger|23|259,13,29,9.5
Cheeseburger|23|307,16,30,13
Double Cheeseburger|23|460,27,31,25
Hamburger Royal Cheese|23|549,33,38,29
Hamburger Royal TS|23|536,30,36,29
Double Hamburger Royal TS|23|835,54,37,52
Double Hamburger Royal Cheese|23|800,54,38,48
Big Mac|23|545,27,42,29
Big Tasty Bacon|23|912,49,51,57
McDouble Chili Cheese|23|435,26,28,24
Chickenburger|23|293,11,34,8.7
McChicken|23|451,18,49,20
McCrispy|23|525,24,58,21
McVeggie TS|23|449,20,50,17
Fish Filet Classic|23|393,17,40,18
6 Chicken McNuggets|23|267,16,18,14
9 Chicken McNuggets|23|401,24,27,21
20 Chicken McNuggets|23|892,54,60,47
6 McPlant Nuggets|23|284,13,21,16
9 McPlant Nuggets|23|426,20,31,23
McWrap Veggie Honig-Senf|23|487,20,52,20
Pommes klein|23|231,2.8,29,11
Pommes mittel|23|329,3.9,41,16
Pommes groß|23|463,5.5,58,22
Big Chicken Salad|23|280,14,19,15
Süßsauer Sauce|23|49,0.1,11,0.3
Mayonnaise (20 ml)|23|141,0.2,0.4,15
Ketchup (20 ml)|23|28,0.4,6.4,0.1
McMuffin Bacon & Egg|23|297,17,26,13
McMuffin Egg|23|273,16,26,12
McMuffin Sausage & Egg|23|417,25,26,23
McToast Bacon & Cheese|23|279,13,27,13
Heiße Apfeltasche|23|228,2.3,28,12
McFlurry Original|23|197,4.8,33,5.2
McSundae mit Schoko-Sauce|23|285,5.5,46,8.4
Milchshake Vanille (0,4 l)|23|313,8.1,57,5.9
Milchshake Erdbeer (0,4 l)|23|316,8.1,58,5.9
Hamburger|3|267,13.3,30.5,9.4
Cheeseburger|3|307,15.6,30.8,12.5
Double Cheeseburger|3|435,26.5,30.5,22.1
Whopper|3|613,27.3,51,32.6
Double Whopper|3|846,47.1,51.1,49.6
Whopper Jr.|3|315,13.4,29.3,15.3
Big King|3|501,26.5,30.4,29.4
Big King XXL|3|940,53.7,50.4,57.2
Bacon King|3|1026,59.7,49.5,64.6
Chili Cheese Burger|3|381,15.7,28.8,21.5
Double Chili Cheese Burger|3|475,24.3,28.9,28.1
X-tra Long Chili Cheese|3|703,37.5,43.1,40.9
Crispy Chicken|3|493,16.2,40.8,28.6
Long Chicken|3|595,22.1,53.9,31.4
Chicken Nugget Burger|3|357,12.5,38.7,16
Plant-based Whopper|3|565,24.9,53,26.1
Plant-based Long Chicken|3|583,16.3,55,30.8
Plant-based Crispy Chicken|3|443,10.7,40.3,24.9
6 King Nuggets|3|271,15.7,18.4,14.7
9 King Nuggets|3|407,23.6,27.5,22
20 King Nuggets|3|904,52.4,61.2,49
6 Plant-based Nuggets|3|284,9.7,24.2,15
6 Chili Cheese Nuggets|3|318,10.1,31.1,16.7
9 Chili Cheese Nuggets|3|477,15.1,46.7,25
4 Chicken Tenders|3|488,33,34,23.8
6 Onion Rings|3|171,2.8,21.4,8.2
9 Onion Rings|3|256,4.1,32.1,12.3
Pommes klein|3|243,3.1,32.3,11.1
Pommes mittel|3|313,3.9,41.6,14.3
Pommes groß|3|429,5.4,57.1,19.6
Fries Chili Cheese Style|3|520,5.2,47.4,32.2
King Fusion Oreo|3|352,6.2,55.2,11.3
King Sundae Schoko|3|227,4.6,40.5,4.8
Hot Brownie|3|326,4.8,33,18.7
Original Chicken Brust|19|234,23,9,12
Original Chicken Unterkeule|19|122,11,4,7
Original Chicken Oberkeule|19|264,16,11,18
Hot Wing Oberflügel (1 Stück)|19|100,6,4,7
Crispy (1 Stück)|19|97,8,4,5
Original Bite (1 Stück)|19|58,5,3,3
Classic Original Burger|19|494,26,48,21
Classic Zinger Burger|19|490,27,46,22
Colonel Original Burger|19|567,29,49,28
Double Colonel Burger|19|797,49,59,40
Cheese & Bacon Burger|19|593,34,47,29
Crispy Cheese Burger|19|277,13,36,9
Classic Veggie Burger|19|433,16,48,18
Twister|19|433,21,42,19
Veggie Twister|19|417,16,45,18
Pommes klein|19|239,3,30,11
Pommes groß|19|347,4,44,16
Cheese Fries|19|475,9,59,24
Kartoffelpüree mit Gravy|19|112,3,23,1
Coleslaw|19|227,1.4,16.5,16.5
Halber Maiskolben|19|139,5,24,3
Zuppa di Pomodoro|39|135,3.3,23.4,3.6,,11.1,0.6,3.6
Bruschetta|39|293,7.4,46.2,8.2,,2.1,1.4,2.5
Bruschetta Gamberetti|39|472,17.2,46.2,23.7,,2.1,2.7,2.9
Bruschetta Gorgonzola e Crudo|39|475,17.5,46.7,23.9,,2,11.2,4.1
Garlic Bread|39|403,11,63.5,10.4,,1.8,1.2,3.1
Cheesy Garlic Bread|39|641,27.3,65.3,28.7,,2.1,13.1,3.9
Pizza Pallini, ohne Dip (166 g)|39|459,16,73.5,9.5,,2.2,4.4,2.7
Pizza Pallini, ohne Dip (145 g)|39|401,14.2,62.6,9,,1.9,4.4,2.3
Insalata Cesare Piccola|39|370,9.5,11.5,31.9,,1.3,6,1.4
Insalata Cesare Piccola con Pollo|39|486,24.7,13.3,37.1,,1.8,7,2
Insalata Cesare Piccola con Gamberetti|39|454,21.2,12.6,35.5,,1.4,6.8,2
Insalata Cesare Piccola mit Rindfleisch|39|447,24.2,11.9,33.8,,1.4,6.8,1.8
Insalata Cesare Grande|39|701,15.8,23,60.8,,2.6,10.2,2.6
Insalata Cesare Grande con Pollo|39|771,28.6,23.6,62.6,,2.9,10.5,3
Insalata Cesare Grande con Gamberetti|39|744,25.6,23,61.3,,2.6,10.4,3
Insalata Cesare Grande mit Rindfleisch|39|778,30.4,23.3,62.7,,2.7,10.9,3
Salat Mini (Rucola-Senf Dressing)|39|126,1.2,4.1,11.8,,2.5,1,0.6
Salat Mista Piccola (Rucola-Senf Dressing)|39|130,1.2,5.3,11.9,,3.1,1,0.6
Salat Nizza (Nizza Dressing)|39|566,38,12.8,40.8,,7.6,5.1,5.6
Salat Mista Grande (Balsamico Dressing)|39|421,9.3,26.3,31.7,,13.5,4.6,2.1
Salat Mista Grande Vegan (Balsamico Dressing)|39|381,6,26.3,28.8,,13.5,2.8,2
Insalata Caprese|39|313,12.8,9.7,25.4,,7.1,14.8,1.8
Pasta Pomodoro|39|697,17.6,110.4,19.5,,8.7,1.8,5.5
Pasta Pomodoro e Mozzarella|39|824,25.6,112.5,29.1,,8.9,8.2,5.9
Pasta all‘Arrabbiata|39|711,17.7,110.5,21.1,,6.6,2,5.9
Pasta all‘Arrabbiata Supreme e Burrata|39|944,28.8,112.8,41.1,,8.8,16.1,6.7
Risotto ai Funghi|39|589,9.1,43.6,28.8,,3.6,9.1,3.8
Kinder-Pasta Butter & Käse|39|354,11,49.6,12.1,,0.1,7.6,2.7
Pasta Aglio e Olio|39|839,20.7,109.7,35.1,,0.3,4.7,4.2
Pasta Pesto alla Genovese|39|1013,31.2,153,25.8,,0.2,4.9,4.3
Pasta Pesto Rosso Crema di Burrata|39|1221,26.6,114.9,71.2,,12.2,24.3,7.6
Pasta Carbonara|39|937.4,27.2,104.5,44.9,,2,24.3,6.4
Risotto Pollo e Gorgonzola|39|784,29.2,91.7,43.5,,3.1,17.6,5.8
Kinder-Pasta Pomodoro|39|309,12,53.9,4.6,,3.1,2.1,3.4
Pasta Bolognese|39|772,23.1,110.2,25.7,,6.7,3.8,5.7
Pasta Bolognese Vegan|39|812,25,118.7,25.1,,10,6.6,6.9
Pasta Chicken Alfredo|39|1016,34.4,107.9,48.4,,6.2,21.4,5.2
Pasta NoChicken Alfredo Vegan|39|931,34.2,108.6,38.5,,5.7,8.6,5.3
Risotto Gamberetti e Pomodoro|39|707,22.1,69.3,36.8,,5.7,10.7,5.9
Kinder-Pasta Bolognese|39|346,14.6,53.3,7.8,,2.5,3.2,3.4
Pasta Hot Honey Burrata|39|1482,37.2,127.9,90.4,,26.4,41.4,7.6
Pasta Gamberetti e Spinaci|39|1160,34.3,108.1,65.2,,6.3,29.9,5.3
Pasta Gamberetti Piccante|39|1009,48.7,131.2,31.5,,18.8,3.7,11.4
Pasta Puttanesca al Tonno|39|906,39.5,109,33.3,,7.6,8.9,8.4
Pasta Marry Me Chicken|39|1210,37.7,114.1,65.2,,12.7,29.2,5.5
Pasta Marry Me NoChicken Vegan|39|1457,59.3,129.7,73.6,,20.3,19.2,7.8
Pasta Manzo e Tartufo|39|1170,35.7,106.8,66.3,,3.6,23.4,6.3
Pasta Pollo Vesuvio|39|1049,35,109.5,51.8,,7.2,20,5.7
Pizza Margherita|39|1134,44,140.4,40.6,,9.1,18.5,6.4
Pizza Margherita Vegan|39|1178,24.9,154,47.6,,10.2,30.5,7.2
Pizza Bruschetta|39|1159,45.9,141.2,41.8,,11.1,17.7,15
Pizza Bruschetta Vegan|39|1110,26,150.7,40.9,,11.8,22.5,7.5
Lasagne al Forno|39|666,36.9,54.7,32.6,,13.4,15.3,5.2
Pizza Salame|39|1195,50.5,138,45.4,,8.4,19.3,8.1
Pizza Salame Vegan|39|1206,27.6,151.1,50.6,,11.5,22.8,7.8
Pizza Hot Honey Burrata|39|1464,50.5,163.3,63.9,,31.9,27.7,7.9
Pizza Burrata|39|1309,43.5,146.6,57.8,,14.6,24.3,6.1
Kinderpizza Prosciutto (Bär)|39|895,39.2,134.5,19,,6.6,7.9,6.2
Pizza Crudo e Grana|39|1103,42.1,140.5,37.5,,10.6,14.8,6.8
Pizza Diavolo|39|1441,55.5,141,69.3,,10.1,25.6,8
Pizza Prosciutto e Funghi|39|1217,57.9,138.7,44.2,,8.8,19.2,7.9
Pizza Capricciosa|39|1192,49,140.2,44.5,,9.1,15.8,8.4
Kinderpizza Salame (Fisch)|39|903,36.4,133.5,21.4,,6,9.5,6.4
Pizza Rucola e Grana|39|1122,45.1,139.1,39.4,,9.1,17.3,6.4
Pizza Tonno|39|1299,65.9,145.3,47.1,,11.9,15.4,8.6
Kinderpizza Margherita (Hase)|39|830,30.2,134.5,15.8,,6.6,6.7,5.4
Death By Chocolate|39|483,5.7,32,37,,26,23,0.1
Panna Cotta|39|519,6.9,37.8,37.5,,37.8,25.5,0.4
Tiramisù|39|391,5.5,38.8,23.8,,31.3,16.3,0.1
Pistazien Profiteroles|39|143,1.8,10.5,10,,7.5,6,0.1
Nutella Cheesecake|39|379,5.1,23,29.4,,16.1,16.4,0.3
Rote Grütze mit Vanilla-Sauce|40|130,1.8,19,4.9,,15.1,3.3,0.11|100
Tiramisu-Creme mit Biscoff|40|297,3,19,23,,14,13,0.23|100
Backfisch-Baguette|40|257,10,31,8.9,,1.4,0.65,1.3|100
Bismarck-Baguette|40|185,9.7,24,5.4,,1.8,1.5,2|100
Bremer|40|215,8.8,31,5.5,,4.4,1.1,1.2|100
Classic Fish Burger|40|219,11,26,7.4,,5.1,1,0.83|100
Crunchy Chicken Burger|40|278,3.2,27,14,,5,2.1,1|100
Garnelen-Ei-Baguette|40|189,11,22,6.3,,1.4,1.5,0.99|100
Garnelen-Kimchi Burger|40|270,6.9,34,10,,4.4,2,1.5|100
Heißer Backfisch XXL|40|293,10,28,15,,1.6,1.1,1.6|100
Kartoffel-Box|40|218,3,33,7.9,,0.21,0.21,0.87|100
Lachs Burger Deluxe|40|271,11,26,14,,4.3,2.3,1.2|100
Matjes-Baguette|40|179,7.7,22,6.2,,1.6,1.1,1.5|100
Mini-Bremer – Der Scharfe|40|301,9.4,34,14,,2.7,1.6,1.1|100
Mini-Bremer – Der Klassische|40|262,9.4,35,8.9,,4.3,1.2,1.1|100
Mini-Bremer – Der Pikante|40|290,9.2,32,13,,2.7,1.4,1.5|100
Mini-Bremer – Der Süß-Scharfe|40|307,9.3,33,15,,3.4,1.5,1.5|100
Mix-Box|40|237,7.3,28,8.9,,0.8,0.57,1.1|100
Plant-based Backvisch-Brötchen|40|292,6,32,15,,0.9,1,1.2|100
Pommes Frites|40|201,3,33,6.2,,0.21,0.11,0.47|100
Räucherlachs-Bagel|40|243,9.7,22,12,,1.7,2.2,1.46|100
Räucherlachs-Wrap|40|181,7.2,15.1,9.8,,2.2,1.5,1.5|100
Seelachs-Ei-Baguette|40|214,10,23,8.5,,1.1,1.6,1.8|100
Shrimps & Chips|40|214,5,30,7.3,,0.79,0.89,1.4|100
Thunfisch-Wrap|40|171,8.2,15,8.4,,1.9,1.3,1.1|100
Winter-Wrap|40|201,7,23,8.5,,,1,1.2|100
Gemischter Salat|40|16,1,2.4,0.2,,2.3,0.03,0.04|100
Salat mit Garnelen in Tortilla-Bowl|40|139,7.5,16,4.6,,2.1,1.4,0.53|100
Salat mit pulled Lachs in Tortilla-Bowl|40|143,6.7,11,7.7,,1.8,1.7,0.54|100
Salat mit Thunfisch in Tortilla-Bowl|40|139,7.5,16,4.6,,2.1,1.4,0.53|100
Fish & Chips|40|218,6.6,30,7.4,,0.56,0.21,0.71|100
Fish Nuggets Box|40|253,13,26,9.5,,1.2,0.41,1.1|100
Garnelen-Box|40|281,10,32,8,,2.9,0.68,1.4|100
Alaska-Seelachsfilet|40|177,6,14,9.8,,2.2,0.77,1.1|100
Fischfilet Champignon|40|171,6.7,9.8,11,,1.2,1.6,1.1|100
Gebackene Limanda Aspera|40|326,15,26,18,,0.51,1,0.89|100
Kinder Menü Chicken Nuggets|40|170,4.6,18,8.1,,3.4,0.6,1.2|100
Lachs-Pasta mit Blattspinat|40|172,7.8,11,11,,1.5,4.9,1|100
Lachsfilet auf Blattspinat|40|167,9.6,5.4,11.6,,0.7,2.7,0.87|100
Lachsfilet auf der Haut gebraten|40|223,10,6.8,17,,0.6,3.5,0.87|100
Pazifisches Schollenfilet vom Grill|40|171,6.7,12,10,,1.2,1.1,0.93|100
Seelachsfilet vom Grill|40|169,6.9,11,10,,1.2,1,0.9|100
`;
const GBLS=`
Backerbsen|80|11||469,9.8,50.7,24.1,5.2,1.8,2.6,2.71
Dinkelzwieback ungesüßt|80|11||410,13.8,69,7.2,7.2,0.5,0.7,0.93
Vollkornzwieback ungesüßt|80|11||406,13.1,62,9.1,11.7,0.7,2.3,1.17
Vollkornzwieback|80|11||398,12.3,68,6.2,10.8,10.7,2.4,0.94
Nährzwieback|80|11||421,12.8,69,9.5,4.1,11.6,5.3,1.24
Schokozwieback|80|11||466,9.1,58,20.2,7.8,28.4,11.2,0.55
Kokoszwieback|80|11||450,7.6,69,14.9,4.8,35.2,11.7,0.35
Butterzwieback|80|11||421,13.2,68,9.5,5.2,8.4,5.5,0.71
Zwieback eifrei|80|11||414,11.1,72.2,7.9,4.6,13.3,1.9,0.67
Erdnussflips|80|11||478,15.2,43.6,25,8.9,2.5,3.5,1.39
Cracker|80|11||495,8.8,58.5,24.1,4.3,0.4,15.1,0.98
Salzbrezeln/Salzstangen (Laugendauergebäck)|30|11||389,11.5,73.7,4.3,4.2,2.4,0.4,4.03
Blätterteig eifrei, gebacken|80|11||560,5.5,37.7,42.4,2.8,0.2,17,0.52
Pizzateig (mit Hefe) gebacken|80|11||300,7.9,51,6.3,3.9,1.1,0.5,0.45
Biskuitrolle/Biskuitroulade, ungefüllt|120|11||289,10.9,47.8,5.7,1.5,28,1.5,0.24
Schokobiskuitrolle/Schokobiskuitroulade, ungefüllt|120|11||290,11.6,44.4,6.8,2.6,28,2.2,0.28
Zwiebelkuchen mit Speck (Hefeteig)|120|11||179,5.5,20,8,2,4.3,4.6,0.5
Hefeteig (einfacher) gebacken|80|11||322,8.7,50,9,3.1,8.8,5.2,0.34
Hefeteig (feiner) gebacken|80|11||359,8.6,48,14.1,3.1,8.5,7.8,0.3
Apfelkuchen (Sandmasse)|120|11||244,3.1,29.1,12.4,1.9,18.1,7.4,0.1
Apfelkuchen (Rührmasse)|120|11||220,3.8,27.8,10,2.1,14.6,5.9,0.18
Spiegeleierkuchen (Rührmasse)|120|11||192,3.2,22.7,9.7,0.7,13.1,6.2,0.15
Apfelkuchen gedeckt (Mürbeteig)|120|11||219,3.7,27.4,9.9,2.7,13.2,5.3,0.06
Apfel-Streuselkuchen (Mürbeteig)|120|11||309,4.2,35.1,16.1,3.4,17.1,7.2,0.03
Apfelkuchen gedeckt mit Mandelbelag (Mürbeteig)|120|11||248,3.7,29.9,12.1,2.3,18.5,5.9,0.04
Apfel-Streuselkuchen (Hefeteig)|120|11||189,3.3,29,6,2.7,11.5,3.6,0.04
Apfelkuchen mit Puddingcreme (Hefeteig)|120|11||177,4.6,26.8,5.2,1.9,12.7,3,0.07
Rhabarber-Streuselkuchen (Hefeteig)|120|11||169,3.5,23,6,3.3,7.5,3.6,0.04
Zwetschgen-Streuselkuchen (Hefeteig)|120|11||192,3.3,30,6,2.3,12,3.6,0.04
Aprikosenkuchen (Mürbeteig) mit Rahmguss|120|11||238,3.9,28.2,12,1.3,17.2,6.8,0.11
Kirsch-Streuselkuchen (Mürbeteig)|120|11||257,3.4,31.9,12.4,1.7,16.6,7.3,0.07
Rhabarber-Streuselkuchen (Mürbeteig)|120|11||259,3.8,32.6,11.7,3,13.1,7.2,0.15
Apfelkuchen (Quark-Öl-Teig)|120|11||177,3.4,25.2,6.3,2.4,10.6,0.6,0.2
Zwetschgenkuchen (Quark-Öl-Teig)|120|11||181,3.4,26.4,6.4,2.1,11,0.6,0.2
Apfelkuchen vegan (Rührmasse)|120|11||198,2.2,29.1,7.5,2.3,14.7,0.6,0.24
Stachelbeerkuchen (Rührmasse) mit Baiser|120|11||275,4.1,35.6,12.2,2.7,22.4,7.2,0.18
Erdbeerkuchen (Rührmasse) mit Klarguss|120|11||133,2.6,18.5,4.8,1.8,9.5,2.7,0.04
Apfel-Quarktorte (ohne Boden)|120|11||176,7.7,21,6.4,1,16.1,3.6,0.15
Rhabarberkuchen (Rührmasse) mit Baiser|120|11||239,3.6,28.5,11.6,2.4,17.5,6.8,0.18
Aprikosen-Nuss-Torte (Rührmasse)|120|11||284,4.8,27.3,16.9,1.7,16.5,7,0.26
Kirschtorte (Mürbeteig und Rührmasse)|120|11||357,6,41.9,17.8,2.2,21.1,9.7,0.14
Pfirsichtörtchen (Mürbeteig) mit Klarguss und Sahne|80|11||227,2.9,25.5,12.3,1.6,11.5,7.4,0.04
Pfirsichtorte (Mürbeteig) mit Klarguss|120|11||189,2.7,23.1,9.2,1.7,10.3,5.6,0.04
Apfel-Mohntorte (Mürbeteig)|120|11||266,6.5,18.8,17.4,3.9,10.9,6.3,0.14
Himbeertörtchen (Mürbeteig) mit Sahne und Mandelblättchen|80|11||282,4.4,27.6,16,3.5,12.9,8.6,0.05
Johannisbeertorte mit Baiser/Träublestorte (Mürbeteig)|120|11||320,6.7,41.8,12.9,3.4,22.5,5.8,0.11
Nuss-Sahnetorte (Biskuit)|120|11||335,6.4,18,26.1,1.2,13.7,10.4,0.1
Linzer Torte (Mürbeteig)|120|11||480,8.9,42.4,29.7,3.5,26.7,12.8,0.05
Marzipan-Walnuss-Sahnetorte (Biskuit und Mürbeteig)|120|11||384,8.1,20.1,29.7,1.7,13.8,10.7,0.1
Französische Schokoladentorte (Rührmasse)|120|11||452,5.7,52.4,23.7,3,31.5,14.8,0.47
Makronentorte (Mürbeteig)|120|11||452,7.4,54.6,22,3.1,32.8,9.2,0.09
Baiser-Schokosahnetorte (Mürbeteig)|120|11||393,4.7,38.8,23.8,2.1,32,13.4,0.12
Holländische Kirsch-Sahneschnitten/Kirsch-Sahnetorte (Blätterteig)|120|11||287,2.8,25.2,19.2,0.8,15.2,9,0.15
Flocken-Sahnetorte (Brandmasse und Mürbeteig)|120|11||250,5.4,23.9,14.4,1.1,10.3,7.8,0.12
Herrentorte (Mürbeteig und Wiener Boden hell) mit Apfel-Weincreme|120|11||336,5.3,37.3,17.7,2.2,26.4,9.2,0.09,0.3
Käsesahnetorte (Wasserbiskuit)|120|11||222,7.2,19.1,12.7,0.2,15.7,6.7,0.1
Biskuitrolle/Biskuitroulade, mit Konfitüre|120|11||262,6.6,49.8,3.5,1.2,38.1,0.9,0.15,0.1
Biskuitrolle/Biskuitroulade, mit Joghurtsahne|120|11||253,6.2,28.4,12.5,0.6,20.8,6.2,0.14
Biskuitrolle/Biskuitroulade, mit Zitronensahnecreme|120|11||220,5.6,30.8,8,0.6,21.1,3.6,0.12
Biskuitrolle/Biskuitroulade, mit Erdbeersahnecreme|120|11||239,5.6,29.9,10.5,1,21.9,4.9,0.12
Biskuitrolle/Biskuitroulade, mit Mandarinensahnecreme|120|11||244,5.7,30.6,10.7,0.7,22.5,5,0.12
Buttercremetorte (Biskuit)|120|11||299,5.4,26.7,18.9,0.5,17.4,11.3,0.15
Aprikosen-Sahnetorte (Wasserbiskuit)|120|11||217,3.6,21.4,12.8,0.8,16,6.6,0.11
Buchweizentorte (Wasserbiskuit) mit Heidelbeersahnecreme|120|11||259,5.8,27.5,13.3,2.2,17.7,6.2,0.16
Mokkasahnetorte (Wasserbiskuit) mit Alkohol|120|11||284,4.5,22.8,19,0.6,17,9.9,0.13,0.3
Trüffeltorte (Schoko-Wasserbiskuit)|120|11||363,6.8,42.9,17.5,3.4,30.7,9.6,0.2
Mokkacreme-Marzipan-Torte (Wasserbiskuit)|120|11||282,5.1,29,15.4,1.6,22,7,0.13,0.4
Erdbeersahnetorte (Wasserbiskuit)|120|11||234,3.6,22.3,14.1,1,16.5,7.2,0.11
Schokosahnetorte (Schoko-Wasserbiskuit)|120|11||312,4.8,24.4,21.3,1.6,19.5,11.4,0.12
Zitronensahnetorte (Wasserbiskuit)|120|11||294,4.4,27.5,18.2,0.5,20.8,9.4,0.13
Orangencremetorte (Wiener Boden dunkel) mit Schokosahne|120|11||251,3,26,14.3,1.1,20.2,7.8,0.11,0.5
Mokkabuttercremetorte (Biskuit) mit Alkohol|120|11||273,5.1,24,17,0.7,16,10.1,0.14,0.2
Schokobuttercremetorte (Biskuit)|120|11||309,5.1,25.9,20.2,1.2,18.1,12.2,0.13
Buttercremetorte (Schokobiskuit) mit Canacheüberzug|120|11||314,6.1,31.5,17.8,1.8,23.7,10,0.13
Schokoladentorte (Rührmasse) mit Canacheüberzug|120|11||424,6.9,42.2,24.5,3.6,28.4,12.3,0.18
Pfirsichtorte (Biskuit) mit Klarguss (ohne Sahne/Creme)|120|11||87,2.3,16.6,1.1,1.1,11.3,0.3,0.04
Buttercremetorte (Wiener Boden hell)|120|11||328,4.9,27.9,21.8,0.4,17.8,13.2,0.14
Joghurtsahnetorte (Biskuit und Mürbeteig)|120|11||261,4.7,25.1,15.5,0.5,18.8,8.3,0.1
Buttercremetorte (Rührmasse)|120|11||315,4.5,27.7,20.2,1.9,16.1,12,0.19
Schokoladentorte (Rührmasse)|120|11||432,8,47.5,22.6,3.3,28.5,10.5,0.24
Prinzregententorte (Biskuit)|120|11||325,6.4,35.7,17,1.8,25.6,9.8,0.12
Schokoladen-Nusstorte (Rührmasse)|120|11||431,7.1,42.2,25.2,3.7,27.7,12.3,0.19
Buttercremetorte (Sandmasse)|120|11||356,3.7,38.2,20.8,0.5,27,12.4,0.12
Traubentorte (Sandmasse) mit Vanillecreme und Klarguss|120|11||176,2.4,23.2,7.7,1,15.9,4.5,0.08
Käsetorte (Mürbeteig)|120|11||261,8.4,28.9,12.1,0.7,17.5,6.6,0.19
Biskuitrolle/Biskuitroulade, mit Himbeersahnecreme|120|11||238,5.6,29.3,10.4,1.6,21.4,4.9,0.12
Erdbeer-Charlotte mit Joghurtsahne (Biskuit)|80|11||215,5.3,30.6,7.5,1.1,23.2,3.4,0.11
Erdbeer-Sahnecremetorte (Wasserbiskuit)|120|11||290,3.8,18.5,22,1.2,7.7,12.2,0.15
Nussbiskuitrolle/Nussbiskuitroulade, mit Himbeeren und Sahne|120|11||275,6.3,24.8,16.2,1.6,19.6,6.7,0.13
Schwarz-Weiß-Buttercremetorte (Wasserbiskuit)|120|11||283,5.8,39.4,10.9,1.4,25.9,6,0.19
Frischkäse-Torte (ohne Backen)|120|11||246,5.5,15.1,17.9,0.2,11,11.2,0.38
Eierlikörtorte (Schoko-Mandelbiskuit)|120|11||349,8,23.7,22.6,2,23,8.2,0.18,2
Englische Muffins/Toasties (Hefeteig) gebraten ohne Fett (Pfanne)|80|11||371,10.6,61,8.5,4.2,6.8,4.9,1.21
Kartoffelkuchen (Rührmasse)|120|11||364,5,44.1,18.2,1.6,23.8,11,0.32
Honigkuchen|120|11||366,6.8,68.4,6.5,3.3,38,0.8,0.43
Biskuitschnitte mit Vanillebuttercreme|120|11||299,4.4,24.4,20.3,0.4,17.2,12.4,0.13
Baumstamm/Bismarckeiche (Wasserbiskuit) mit Mokkabuttercreme|80|11||314,6.2,36.6,15.6,1.4,22.8,8.4,0.22
Mandarinen-Omelettes (Wiener Boden hell) mit Sahne|80|11||256,3.7,23.2,16.2,0.5,16.2,8.6,0.1
Rehrücken (Wiener Boden hell)|80|11||493,9.8,38.5,32.3,4.8,29.1,14.6,0.27
Feines Früchtebrot (mit Roggenbrotteig zubereitet)|80|11||286,3.9,51,5.3,8.5,42.1,0.5,0.17
Kuchen aus Rührmasse/Rührkuchen|120|11||393,7.4,48.4,18.4,2,20.6,10.9,0.5
Napfkuchen mit Sultaninen und Zitronat (Rührmasse)|120|11||402,7.1,52,17.6,3.1,27.4,9.7,0.42
Nusskuchen (Rührmasse)|120|11||520,9,31.8,39,3,18,15.1,0.34
Rosinenkuchen (Rührmasse)|120|11||375,6.7,49.6,15.9,2.5,25.6,9.4,0.43
Marmorkuchen (Rührmasse)|120|11||404,8.4,46.6,19.8,2.9,19.8,10.9,0.49
Mandelkuchen (Rührmasse)|120|11||430,10.5,41.3,24,3.5,21.1,9.3,0.36
Makronenkuchen (Rührmasse)|120|11||456,8.8,44.6,26.2,2.9,27.2,11.1,0.17
Donauwellen (Rührmasse)|80|11||315,4.5,27.7,20.2,1.9,16.1,12,0.19
Baumkuchen/Grillkuchen/Schichtkuchen (Rührmasse)|120|11||462,6.2,46.3,27.4,2.6,30.3,15.3,0.3
Orangenkuchen (Rührmasse)|120|11||389,5.5,42.8,21.3,1.3,23.6,12.8,0.28
Ananas-Marzipan-Kuchen (Rührmasse)|120|11||386,6.4,42,20.6,3.3,26.8,9.8,0.21
Ottilienkuchen (Rührmasse)|120|11||457,7.1,45.1,27,2.4,28.7,14.2,0.21
Rehrücken gebacken (Sandmasse)|80|11||479,9.3,39.3,30.6,4.7,27.8,13.8,0.21
Eiserkuchen (Rührmasse)|120|11||292,5.3,40.6,11.7,1.2,24.8,7.1,0.11
Früchtekuchen (ohne Fett zubereitet)|120|11||380,7.4,56.4,12.3,5.5,43.2,1.4,0.22
Quarkstollen (Rührmasse)|120|11||379,8.1,48.6,15.7,4.2,28.9,6.3,0.31
Quarknapfkuchen (Rührmasse)|120|11||376,8.5,47.7,16.1,2.6,26.9,8.2,0.53
Gewürzkuchen (Rührmasse)|120|11||421,7.8,48.2,21.3,2.4,22.7,11.5,0.47
Baumstamm (Rührmasse) mit Schokobuttercreme|80|11||348,5.1,35.5,20.3,1.6,20.6,12.3,0.26
Kuchen aus Sandmasse/Sandkuchen|120|11||447,5.4,49.3,25.1,0.9,27.7,15.1,0.23
Nusskuchen (Sandmasse)|120|11||500,6.8,45.4,31.8,2.6,27.4,14.8,0.17
Englischer Kuchen (Sandmasse) mit Alkohol|120|11||424,5.8,48.3,22.2,2.5,32.3,11.4,0.14,0.2
Königskuchen (Rührmasse) mit Alkohol|120|11||373,6.9,47.9,16.2,2.8,26.6,8.6,0.39,0.1
Frankfurter Kranz (Sandmasse)|120|11||356,3.7,38.2,20.8,0.5,27,12.4,0.12
Wiener Sandtorte|120|11||407,4.9,44.9,22.9,0.8,25.2,13.8,0.21
Käsekuchen/Quarkkuchen (Hefeteig)|120|11||243,9.7,28,9.7,1.3,13.1,5.6,0.12
Bienenstich (Hefeteig)|80|11||332,6.4,32,19.3,2,16.5,9.6,0.11
Gugelhupf mit Rosinen (Hefeteig)|80|11||382,8.8,47,16.8,3.4,16,8.1,0.1
Streuselkuchen (Hefeteig)|120|11||425,7.3,57,18,2.9,18.3,11.1,0.06
Brioches (Hefeteig) ungefüllt|80|11||427,10.4,38.4,25.1,2.8,4.6,14.7,0.58
Butterkuchen/Zuckerkuchen (Hefeteig)|120|11||429,9,49,21.1,3.5,17.6,10.1,0.08
Mandelkuchen (Hefeteig)|120|11||429,10.1,44,22.8,4.1,17.1,9.1,0.07
Schneckennudeln/Rosenkuchen (Hefeteig)|120|11||348,7.1,51,11.9,3.3,27.1,6.2,0.1
Dresdner Stollen (Hefeteig) mit Alkohol|120|11||387,6.3,46.2,17.6,7.6,34,10.7,0.7,0.2
Mohnstollen/Mohnstriezel (Hefeteig)|120|11||329,11.5,30,16.8,5.9,14.1,3.7,0.09
Marzipanstollen (Hefeteig)|120|11||413,7.1,51,18.4,6.5,27.7,8.2,0.06
Nusskranz (Hefeteig)|120|11||351,8.5,47,13.5,3.1,19.5,4.2,0.11
Mandelkranz (Hefeteig)|120|11||337,9.2,47,11.6,3.4,19.4,4.1,0.11
Thüringer Obstkuchen (Hefeteig)|120|11||165,7.1,22,4.9,1.8,10.1,2.2,0.1
Apfelkuchen gedeckt (Hefeteig)|120|11||187,3.5,29,5.6,2.7,11.9,3.3,0.03
Käsekuchen/Quarkkuchen (Quark-Öl-Teig)|120|11||253,9.2,26.3,11.9,1,14.7,4.7,0.24
Nusskranz (Quark-Öl-Teig)|120|11||405,9.6,42.1,21.2,3.1,20.1,2.1,0.53
Butterkuchen/Zuckerkuchen (Quark-Öl-Teig)|120|11||454,8.3,45.2,26,3,20.5,7.9,0.35
Gerollte Marzipan-Nuss-Schnitten (Quark-Öl-Teig)|120|11||410,7.7,42.8,22.1,3.5,26.7,5.4,0.6
Quarktaschen (Quark-Öl-Teig)|80|11||308,9,41.1,11.4,1.9,17.8,1.2,0.36
Schinkenhörnchen (Quark-Öl-Teig)|80|11||268,14.4,28.4,10.1,2.1,1.5,1.4,1.34
Käsekuchen mit Streuseln (Mürbeteig)|120|11||304,8,35.1,14.3,0.9,20.5,8.2,0.17
Zwetschgenkuchen (Mürbeteig)|120|11||216,3.2,28.1,9.6,2.2,11,5.8,0.04
Haselnusszopf (Mürbeteig)|120|11||431,8.5,41.2,25.2,2.9,20.9,9,0.18
Apfelstrudel (Mürbeteig)|120|11||289,4.6,29.8,16.1,2.8,13.4,9,0.06
Quarkblätterteig gebacken|80|11||509,10.3,33.3,36.5,2.3,2,23.1,0.14
Blätterteig (mit Ei) gebacken|80|11||617,8,39.7,46.6,2.9,0.5,29.2,0.12
Französische Apfeltarte (Blätterteig)|80|11||343,4.2,27.1,23.6,2.5,6.7,14.8,0.06
Apfelstrudel (Blätterteig)|120|11||317,3.3,26.7,21.2,2.9,8.3,13.2,0.14
Kirschstrudel (Blätterteig)|120|11||335,3.7,29.7,21.6,2.1,11.3,13.4,0.06
Käsekuchen ohne Boden|120|11||183,10,18.6,7.3,0.3,16.4,3.9,0.15
Kürbis-Mandel-Kuchen (Biskuitmasse)|120|11||276,9.2,27,13.6,4.1,22.2,1.5,0.1
Schwedischer Mandel-Marzipan-Kuchen/Mazarinkuchen (Mürbeteig)|120|11||494,8.6,40.2,32.5,3.1,16.3,15.6,0.06
Eierschecke (Hefeteig)|80|11||256,7.8,28.1,12.2,1,15.1,7.2,0.14
Hefezopf mit Sultaninen|120|11||349,8.9,60,7.1,4.1,14.8,4,0.08
Mohnstollen (Hefemürbteig)|120|11||392,8.1,37,22.5,4.2,18.7,11,0.11
Thüringer Mohnkuchen (Hefeteig)|120|11||294,9,34,12.7,3.8,16.7,3.9,0.09
Käse-Schinken-Hörnchen (Quark-Öl-Teig)|80|11||305,14.4,28.3,14.2,2.1,1.4,4.8,1.37
Mandarinen-Schmand-Kuchen (Quark-Öl-Teig)|120|11||198,4,23.6,9.4,0.9,13.2,3.1,0.19
Mohnkranz (Quark-Öl-Teig)|120|11||422,10.1,40.3,23.3,4.6,25.9,7.2,0.26
Ananas-Kranz gefüllt (Rührmasse)|120|11||307,4.9,25.8,20,2,19.2,13.5,0.25
Kokoskuchen (Rührmasse)|120|11||444,7.3,37.8,28.6,3.1,22.8,20,0.52
Kürbis-Kuchen (Rührmasse)|120|11||339,5.2,41.7,16.1,2.7,22.6,9.7,0.2
Marmorkuchen mit Kirschen (Rührmasse)|120|11||286,5.5,31.6,14.8,2,14.4,8.7,0.26
Möhren-Nuss-Kuchen (Rührmasse)|120|11||360,7.3,36,20,2.8,16.4,8.3,0.37
Nusskuchen vegan (Rührmasse)|120|11||432,7.3,40.3,25.9,4.2,21.6,3.8,0.49
Rotweinkuchen (Rührmasse)|120|11||429,7.9,34.2,28,3.4,18.2,14.8,0.34,0.3
Zitronenkuchen (Rührmasse)|120|11||437,4.5,58.2,20.3,1,38.9,12.3,0.19
Zitronenkuchen vegan (Rührmasse)|120|11||366,4.4,54.9,13.8,2.3,28.8,1,0.43
Wiener Apfelstrudel (Strudelteig)|120|11||265,3.7,34.5,11.6,3.5,18.2,4.6,0.11
Apfelstrudel (Strudelteig)|120|11||220,3.3,30.4,8.6,3.5,15.6,4.4,0.09
Kirschstrudel (Strudelteig)|120|11||242,3.3,34.3,9.6,2.9,19.8,3.6,0.09
Quarkstrudel (Strudelteig)|120|11||300,11.1,34.1,12.6,1.9,13,7.4,0.12
Russisch-Brot (Eiklarmasse)|80|11||383,9.7,82.4,0.9,3.1,49.1,0.3,0.3
Baiser|30|11||387,6.3,90.5,0,0,90.5,0,0.3
Schokoladenbaiser|30|11||406,8.1,66.3,10.8,5.6,64.4,6.5,0.27
Zimtsterne (Eiklarmasse)|30|11||473,14.3,39.9,27.1,5.8,39.8,2.3,0.08
Zuckerlis (Eiklarmasse)|80|11||434,13,43.9,21.7,5.7,34.6,2.9,0.25
Wespennester (Eiklarmasse)|80|11||466,11,49.7,23.6,5.5,49.1,5.2,0.09
Baiser mit Schoko-Nougatfüllung|30|11||435,5.4,78.2,10.6,2.5,72.1,5,0.22
Waffeln, einfache (Rührmasse)|80|11||459,8.2,49.8,24.8,1.6,24.1,14.7,0.37
Eiswaffeln/Waffelhörnchen (Rührmasse)|80|11||295,5.4,37.9,13,2.1,18.5,6.2,0.07
Waffelkekse|30|11||295,5.4,37.9,13,2.1,18.5,6.2,0.07
Waffelkekse schokoliert|30|11||362,5.7,41.6,18.8,2.2,27.1,10.1,0.1
Sahnewaffeln (Rührmasse)|80|11||534,6.6,39.9,38.4,1.3,15.2,22.4,0.41
Marmorwaffeln (Rührmasse)|80|11||505,9.9,44.2,31.6,2.1,20.3,18.6,0.42
Sandwaffeln (Rührmasse)|80|11||517,9.2,44.9,32.9,1.9,19.6,19.6,0.28
Apfelwaffeln (Rührmasse)|80|11||384,7.3,28.1,26.4,2.6,9.2,14.4,0.23
Schinkenwaffeln (Rührmasse)|80|11||334,12.4,27.3,18.9,2,0.9,10.7,0.78
Käsewaffeln salzig (Rührmasse)|80|11||481,10.7,27.5,36,2,0.5,21.5,0.32
Butterkekse/Butterplätzchen (Mürbeteig)|30|11||456,7.5,68.9,16.1,2.4,27.1,9.9,0.82
Butterkekse/Butterplätzchen (Mürbeteig) schokoliert|30|11||518,6.8,58.2,28.1,2.5,42.4,17,0.42
Doppelkekse mit Kakaocremefüllung|30|11||471,5.4,71.2,17.6,2.9,27.7,9,0.38
Waffelkekse mit Nougatfüllung|30|11||431,4.1,69.6,14.8,1.6,65.7,3.8,0.05
Waffelkekse mit Nuss-Nougatcremefüllung, schokoliert|30|11||499,6.5,50.2,29.2,4.4,45.7,13.9,0.09
Dominosteine|80|11||361,4,58.4,11.4,3.6,53.3,4.7,0.03,0.1
Weiße Lebkuchen|120|11||385,11.6,53,13.1,4.6,27.8,1.5,0.12
Elisenlebkuchen|120|11||435,12.9,40.8,23.2,5.2,39,2.3,0.1
Feine Oblaten-Lebkuchen|120|11||386,11.2,56.2,11.9,4.4,30,1.4,0.14
Lebkuchen schokoliert|120|11||399,6.7,64.6,11.5,3.9,40.8,6.6,0.23
Printen|80|11||383,5.2,74.4,6.6,2.6,41.9,4,0.48
Nussprinten schokoliert|80|11||492,8,50.4,27.7,4.5,31.2,9.3,0.36
Printen schokoliert|80|11||423,5.5,68.5,13.4,3.4,43.7,8.1,0.39
Backoblaten|80|11||334,9.5,69.6,0.8,4.9,0.3,0.1
Pfeffernüsse|80|11||397,8.8,78.6,4.5,3.6,39.2,0.8,0.41
Nürnberger Lebkuchen|120|11||409,10.6,54.8,15.5,4.1,32.9,1.7,0.12
Liegnitzer|80|11||403,6.3,60.4,14.1,4.2,45,6.6,0.3
Feiner Honigkuchen|120|11||336,7.5,59.9,6.7,3.1,36.4,0.8,0.09
Ostpreußischer Honigkuchen|120|11||405,6.4,69.1,10.9,2.5,35.8,6.4,0.09
Dicker Honigkuchen|120|11||397,7.2,71,8.6,3.4,41.8,2.4,0.05
Pfefferkuchen|120|11||409,8.3,68.3,10.6,3.4,37.3,1.1,0.07
Sirupkuchen|120|11||337,6.4,63.2,6,2.5,36.9,0.9,0.47
Kathrinchen (Honigteigplätzchen)|30|11||400,7.1,71.4,8.9,3,31.3,5.2,0.07
Honigkuchenplätzchen|120|11||402,7.2,78.7,5.8,3.5,42.3,1.7,0.06
Pflastersteine|80|11||429,6.4,76.7,10.1,3.1,39.7,4.4,0.06
Honigkuchenhäufchen|120|11||375,5.9,69.2,7.4,3.4,47.7,2.1,0.17
Makronen/Mandelmakronen|30|11||433,12.3,46.6,20.9,4.5,46.5,1.8,0.12
Marzipanmakronen|30|11||457,11.2,41.6,26.1,5.4,41.4,2.2,0.12
Kokosmakronen|30|11||504,5.9,49.4,29.9,6.8,49.1,28.2,0.15
Kokosmakronen schokoliert|30|11||508,6,49.5,30.2,7.1,48.9,27.2,0.13
Schokoladen-Haselnussmakronen|30|11||505,9.4,48.2,29.5,4.4,47.6,5,0.11
Haselnussmakronen|30|11||499,9.8,47.9,29,3.5,47.7,2.4,0.12
Schokoladen-Makronen|30|11||468,11.9,49.2,23.6,5.4,48.7,4.7,0.11
Marzipan-Monde|80|11||461,11.7,40.5,26.7,5.8,38.6,2.3,0.05
Basler Leckerli|80|11||383,6.2,72.3,6.9,3.4,51.7,0.6,0.17
Baumkuchenspitzen|120|11||488,7.1,45.7,29.7,4.9,35.3,16,0.29
Braune Lebkuchen unglasiert|120|11||332,7,47.5,12.1,2.5,20.8,7,0.54
Florentiner (Mandelmasse)|80|11||536,10.7,31.5,39.5,5.8,30.8,14.1,0.03
Honigkuchen schokoliert|120|11||392,6.7,65.4,10.6,4.1,39,3.4,0.38
Lebkuchen mit Fruchtfüllung, schokoliert|120|11||437,5.2,50,22.9,4.7,44.5,12.9,0.15
Mandelbrot (mit Eiklar, ohne Fett zubereitet)|80|11||399,12.3,51.6,15.1,3.6,33.3,1.3,0.13
Zedernbrot|80|11||396,8.9,52.4,15.8,3.4,52.3,1.4,0.07
Raspeli|80|11||450,6.3,50.4,23.4,6.8,49.5,21.7,0.18
Haferflockenplätzchen|30|11||448,8.7,51.8,21.9,4.8,22.2,12.3,0.32
Haferflocken-Nussplätzchen|30|11||517,9.7,37.9,35.2,4.9,22.4,13.4,0.2
Springerle|80|11||392,7.8,83.7,2.4,2.6,49.2,0.6,0.14
Aprikosen im Ausbackteig frittiert|80|11||202,3.9,18,12.1,1.7,6,4.2,0.07
Apfelküchlein/Apfelringe im Ausbackteig, frittiert|80|11||197,3.5,17.9,11.9,2,6.1,4.2,0.07
Bananen im Ausbackteig frittiert|80|11||236,4.8,23.2,13.2,1.9,8.6,4.4,0.08
Schokoladen-Biskuitplätzchen|30|11||420,12.9,68.4,9.4,5.1,38.8,4.2,0.3
Löffelbiskuits|80|11||399,12.6,71.5,6.5,1.9,33.2,1.7,0.63
Biskuitplätzchen|30|11||414,12.4,77.5,5.4,2.6,41.8,1.4,0.27
Anisplätzchen (Biskuitmasse)|30|11||350,8,71.8,2.9,2.2,42,0.7,0.15
Schokoladen-Biskuitplätzchen mit Nougatfüllung|30|11||428,11.6,68.4,10.9,4.9,44,4.5,0.27
Schokoladen-Haselnuss-Cookies|30|11||505,7.8,54.7,27.4,4.1,33,13.2,0.56
Orangenbiskuitplätzchen|30|11||323,5.2,69.9,2.2,1.2,43.6,0.6,0.13
Kekse/Plätzchen, eiweißarm|30|11||466,0.4,78.5,16.5,0.8,20.7,6.7,0.11
Sahne-Windbeutel (Brandmasse)|80|11||293,6.4,18.4,21.3,1,5,11.2,0.18
Sahne-Eclairs (Brandmasse)|80|11||293,6.4,18.4,21.3,1,5,11.2,0.18
Brandmasse/Brandteig, gebacken|80|11||274,10.4,24.9,14.3,1.8,0.3,7.3,0.26
Sahne-Windbeutel (Brandmasse) mit Kirschen|80|11||207,3.7,18.5,12.9,0.7,9.7,6.8,0.1
Flockentorte (Brandmasse und Mürbeteig)|120|11||241,4,24.9,13.6,0.9,13.1,7.3,0.09
Preiselbeer-Stracciatella-Sahne-Kranz (Brandmasse)|120|11||302,5.1,27.7,18.6,1.3,17.9,9.9,0.13
Käsewindbeutel salzig (Brandmasse) ungefüllt|80|11||245,12.3,16.5,14.2,1,0.2,7.9,0.42
Eberswalder Spritzkuchen (Brandmasse) frittiert|120|11||374,5.9,50.3,16.3,0.9,36,7.4,0.22
Spritzgebäck mit Mandeln (Rührmasse)|30|11||528,7.1,53.1,31.2,3.3,23,17.1,0.03
Spekulatius (Mürbeteig)|80|11||486,8.7,53.9,25.4,3.5,19.7,13.2,0.21
Käseplätzchen salzig (Mürbeteig)|30|11||527,14.4,25.1,40.5,1.8,0.3,25.7,0.28
Teegebäck (Mürbeteig)|30|11||476,7.5,56.8,23.7,2.9,18.2,14.5,0.29
Fettgebäck (Mürbeteig) frittiert|30|11||405,7,48,20,2.5,14.6,10.6,0.27
Apple-Pie (Mürbeteig)|80|11||203,2.1,22.3,11.1,2.4,10.7,6.9,0.07
Vanille-Mürbchen (Mürbeteig)|80|11||537,4.9,63.5,28.7,2.4,27.3,18.2,0.08
Nusstaler (Mürbeteig)|30|11||525,8.1,50.5,31.5,3.4,19.1,12.3,0.19
Streuselplätzchen (Mürbeteig)|30|11||490,7,58.5,24.7,2.8,20.6,15.3,0.21
Schwarz-Weiß-Gebäck (Mürbeteig)|30|11||460,6.8,62.2,19.8,3,30.6,12.2,0.22
Nussecken (Mürbeteig)|80|11||545,7.4,44.6,36.6,3.8,30.7,14.2,0.1
Mandelgebäck (Mürbeteig)|30|11||539,8.4,49.9,32.9,4.5,21.7,17.3,0.15
Buttergebäck (Mürbeteig)|30|11||496,6.8,57,26.1,2.6,21.7,15.9,0.16
Husarenkrapfen (Mürbeteig)|80|11||489,8.4,51,27.2,3.3,20.9,13.7,0.09
Haselnusskugeln (Mürbeteig)|80|11||553,9.6,41.8,37.8,4,18.5,13.2,0.07
Nussstangen (Mürbeteig)|30|11||543,8.6,43.7,36.3,3.2,24,14,0.04
Spitzbuben (Mürbeteig)|80|11||501,7.3,55,27.2,3.3,28.3,13.8,0.12
Orangentäschchen (Mürbeteig)|80|11||504,7.8,59,25.5,3.3,30.3,7.6,0.26
Haselnuss-Dreispitz (Mürbeteig)|80|11||507,9.6,53,27.8,3.1,24.4,12,0.18
Käseknusperchen salzig (Mürbeteig)|80|11||459,10.4,25.8,34,4.2,0.5,20.5,0.47
Mandel-Marzipan-Donuts (Hefeteig) frittiert|80|11||432,10,54,18.8,3.3,17.7,7,0.33
Kartoffelhörnchen (Mürbeteig)|80|11||339,6,58.1,8.5,2.9,26.2,4.7,0.68
Nusshörnchen (Hefeteig)|80|11||430,8.4,47,22.4,3.2,20.1,9.3,0.11
Wiener Hörnchen (Hefeteig)|80|11||318,7.6,47,10.5,2.3,19.4,5.9,0.42
Buchteln (Hefeteig)|80|11||331,7.3,46,12.5,2.8,8.5,7.5,0.07
Donut (Hefeteig) frittiert|80|11||336,7.3,41.9,14.8,2.8,6.3,7.6,0.08
Amerikaner (Rührmasse)|80|11||380,5.6,57.1,13.7,2.7,38.6,7.5,0.35
Streuselschnecken (Hefeteig)|80|11||393,8.1,52,16.3,2.9,14.6,9.8,0.08
Ausgezogene Nudeln/Knienudeln (Hefeteig) frittiert|80|11||421,9.9,55,17.1,3.6,7.9,8.3,0.14
Heidesand (Mürbeteig)|80|11||521,5.3,65.4,25.9,2.5,32.3,16.4,0.08
Marzipanstangen (Rührmasse)|30|11||498,6.4,51.7,28.6,4.3,30,15.2,0.08
Hobelspäne/Räderkuchen (Rührmasse) frittiert|120|11||355,7.1,44.2,16.1,2.5,10.5,8,0.51
Rosinen-Mandel-Schnecken (Hefeteig)|80|11||370,7.7,49,15,3.6,19.1,8.1,0.09
Nuss-Spritzgebäck (Rührmasse)|30|11||558,7.9,38.6,40.5,3.5,16.9,19.5,0.17
Kokosschnitten (Rührmasse)|120|11||473,6.8,36.1,32.7,3.9,21.4,23.8,0.48
Vanillehörnchen/Vanillekipferl (Mürbeteig)|30|11||543,8.5,51.4,33,3.4,27.6,15.9,0.02
Mandel-Zitronen-Herzen (ohne Fett und Mehl)|80|11||469,11.3,50.1,23.7,4.2,50,2.8,0.09
Rheinische Mutzen (Nudelteig) frittiert|80|11||323,8.6,50.3,9.1,2.8,12.5,3.5,0.14
Mandelkränzchen (Rührmasse)|80|11||409,10.6,44.2,20.3,3.7,15.5,7.7,0.26
Mandelhörnchen (Rührmasse)|80|11||344,7.8,34.2,19.1,2.3,16.3,8.8,0.29
Mohnschnecken (Blätterteig)|80|11||464,9.6,31,32.2,6,13,15.4,0.2
Käsegebäck salzig (Quarkmürbeteig)|30|11||418,10.8,34.4,25.7,2.4,1.8,16.2,0.7
Schweineohren/Schweinsohren (Blätterteig)|80|11||588,4.1,52.4,39.7,2,25,18,0.39
Feingebäck (Blätterteig) schokoliert|30|11||556,5.8,41.5,40,3.5,14.2,18,0.41
Kaffeegebäck (Quarkblätterteig)|30|11||432,7.6,44.3,24.3,1.9,23.9,15.2,0.31
Erdbeer-Sahneschnitten (Blätterteig)|120|11||289,2.7,17.1,22.8,1.6,5.1,10.4,0.19
Aprikosenteilchen (Blätterteig)|80|11||283,3,28.3,16.8,1.9,13.6,6.7,0.23
Pasteten (Blätterteig) mit Himbeersahne|80|11||315,3,22.3,22.8,2.8,6.9,9.9,0.23
Schuhsohlen (Blätterteig) mit Mokkasahne|80|11||432,3.8,23.1,35.7,1.4,4.5,16.3,0.3
Hörnchen (Blätterteig)|80|11||425,4.2,28.6,32.2,2.1,0.1,12.9,0.4
Croissant (Hefeblätterteig/Plunderteig) gefüllt mit Marzipan|80|11||443,7.8,44,25.6,2.8,13.2,12.6,0.73
Brötchen (Blätterteig)|80|11||425,4.2,28.6,32.2,2.1,0.1,12.9,0.4
Schinkenhörnchen (Quarkblätterteig)|80|11||437,11.6,23.1,32.6,1.7,1,20,0.69
Nuss-Plunder|80|11||530,9.9,43,34.5,3.7,14.3,12.4,0.79
Marzipan-Plunder|80|11||520,8.2,48,32.1,3.2,23.6,12.3,0.6
Kekse/Plätzchen, salzig (Vollkornmürbeteig)|30|11||497,9.4,48.4,27.4,9.2,0.7,10.7,1.45
Kekse/Plätzchen (Vollkornmürbeteig) schokoliert|30|11||528,7,52.5,30.9,6.3,28.7,19.1,0.17
Kekse/Plätzchen (Vollkornmürbeteig)|30|11||522,7.1,53.1,29.8,6.5,20.9,18.6,0.2
Müslikekse (Vollkornmürbeteig)|30|11||405,8.5,59.2,13.2,6.5,35.7,6,0.18
Biskuitplätzchen mit Fruchtfüllung schokoliert|30|11||335,4.8,61.1,7.1,2.9,50.6,3.7,0.08,0.1
Biskuitplätzchen mit Nougatfüllung|30|11||421,11.2,77.4,6.9,2.5,47,1.6,0.23
Biskuitplätzchen schokoliert|30|11||453,10.7,69.6,13.9,3.6,44.1,7.1,0.22
Schokoladen-Mandel-Cookies vegan|30|11||527,9.4,44.1,33.2,6.9,24.2,11.9,0.28
Erdnussplätzchen (Mürbeteig)|30|11||492,10.4,54.5,25,3.5,19.8,11.1,0.46
Schokoladenbrezeln (Mürbeteig)|30|11||482,7.9,50.6,26.4,5.2,23.5,16.2,0.4
Scones (britisches Kleingebäck)|30|11||360,9.5,44.6,15.3,2.8,3.7,9.2,1.03
Muffins vegan (Rührmasse)|80|11||387,4.6,55.3,15.8,2.4,26.4,1.2,0.68
Käsewindbeutel (Brandmasse) gefüllt mit Frischkäsezubereitung|80|11||215,7.7,9.8,15.9,0.8,2.3,9.8,0.39
Apfeltaschen (Hefeteig)|80|11||244,5.5,38,7,3,14.6,3.8,0.06
Nuss-Schnecken (Hefeteig)|80|11||386,8.9,44.7,18.3,3.4,16.9,5.6,0.11
Puddingschnecken (Hefeteig)|80|11||247,6.1,37.7,7.6,1.7,12.8,4.5,0.14
Zimtschnecken (Hefeteig)|80|11||352,7.5,56.3,10.1,2.8,21.4,6,0.09
Milchbrötchen (Hefeteig)|80|11||337,8.9,48,11.5,3,10.8,6.5,0.1
Rosinenbrötchen (Hefeteig)|80|11||338,8.3,53.8,9,3.7,13.7,5.2,0.08
Schokobrötchen (Hefeteig)|80|11||370,8.3,50,14.3,4.1,15.5,8.6,0.28
Berliner/Pfannkuchen/Krapfen (Hefeteig) frittiert, ungefüllt|120|11||355,7.8,40.7,17.3,2.8,4.6,8.8,0.5
Berliner/Pfannkuchen/Krapfen (Hefeteig) frittiert, gefüllt mit Eierlikörcreme|120|11||294,6.6,34.5,13.7,2.1,6.8,6.9,0.41,0.3
Berliner/Pfannkuchen/Krapfen (Hefeteig) frittiert, gefüllt mit Nuss-Nougat-Creme|120|11||392,7.6,43.7,20.1,3,14.9,8.8,0.41
Berliner/Pfannkuchen/Krapfen (Hefeteig) frittiert, gefüllt mit Pflaumenmus|120|11||321,6.3,41.8,13.7,2.6,13.1,6.9,0.4
Berliner/Pfannkuchen/Krapfen (Hefeteig) frittiert, gefüllt mit Pudding|120|11||296,6.7,34.8,14,2.2,5.9,7.1,0.42
Quarkbällchen (Hefeteig) frittiert|80|11||408,10.8,49.7,17.5,2.9,24.4,8.8,0.08
Langos (Hefeteig) frittiert, ungefüllt|80|11||340,8.6,52,10,4,2.2,4.3,1.22
Plunderteig gebacken|80|11||486,8.8,47,28.5,2.9,8,14.8,1.01
Franzbrötchen (Plunderteig)|80|11||567,5.5,57,34.9,1.7,34.1,20.3,0.6
Mohn-Plunder|80|11||445,10.6,45,23.5,5.3,14.8,9.5,0.84
Pudding-Plunder|80|11||321,6.4,36,16.5,1.5,13,8.6,0.6
Pudding-Frucht-Plunder|80|11||306,5.7,35,15.5,1.8,13.2,8.1,0.56
Pudding-Plunder belegt mit Früchten und Klarguss|80|11||237,4.6,28,11.4,1.5,12.1,5.9,0.42
Pudding-Plunder belegt mit Früchten, Klarguss und Sahne|80|11||246,4.5,26,13.4,1.3,11.5,7,0.38
Quark-Plunder|80|11||398,9.6,43,20.2,2.1,11.6,10.5,0.78
Quark-Frucht-Plunder|80|11||378,8.1,40,20.1,2.2,11.4,10.4,0.75
Schoko-Plunder|80|11||500,8.7,49,29.2,3.4,14.1,15.4,0.91
Kalter Hund (Kekskuchen ohne Backen)|120|11||492,4.4,47.9,30.7,3,35,25.2,0.29
Apfeltasche (Blätterteig)|80|11||317,3.3,26.8,21.2,2.9,8.3,13.2,0.1
Kirschtasche (Blätterteig)|80|11||334,3.7,29.7,21.6,2.1,11.3,13.4,0.1
Buttergebäck (Mürbeteig) mit Cremefüllung|30|11||440,6.3,51,22.9,2.2,20,13.8,0.15
Buttergebäck kakaohaltig (Mürbeteig)|30|11||497,7.4,54,27.1,3.6,21.7,16.5,0.2
Butterkekse/Butterplätzchen (Mürbeteig) mit Nougatfüllung|30|11||458,5.8,72.3,15.7,2,49.5,6.9,0.47
Butterkekse/Butterplätzchen (Mürbeteig) mit Nougatfüllung, schokoliert|30|11||482,6.4,65.8,20.9,2.5,46.9,11.3,0.43
Butterkekse/Butterplätzchen, kakaohaltig (Mürbeteig)|30|11||527,6.8,54,30.6,4.3,20.7,19.4,0.17
Butterkekse/Butterplätzchen, kakaohaltig (Mürbeteig) mit Nougatfüllung|30|11||497,5.4,64.4,23.5,3,46.2,12.1,0.11
Butterkekse/Butterplätzchen, kakaohaltig (Mürbeteig) mit Nougatfüllung, schokoliert|30|11||513,6.1,59.3,27.2,3.3,44.1,15.4,0.15
Friesenkekse (Mürbeteig)|30|11||511,6.5,58.4,27.3,2.9,26.3,14.8,0.06
Kekse/Plätzchen, kakaohaltig (Rührmasse)|30|11||521,7,55.7,29.3,3.2,27.5,17.4,0.11
Kekse/Plätzchen, kakaohaltig (Rührmasse) schokoliert|30|11||529,6.8,53.8,30.8,4.4,31.2,17.6,0.09
Kekse/Plätzchen, kakaohaltig (Rührmasse) mit Nougatfüllung|30|11||512,6.5,58.8,27.2,2.9,34.7,15.3,0.1
Kekse/Plätzchen, kakaohaltig (Rührmasse) mit Nougatfüllung, schokoliert|30|11||521,6.5,56.4,29,4,36.4,15.9,0.09
Mürbchen (Mürbeteig) schokoliert|80|11||501,6.5,57.1,26.6,3.5,28.8,16.1,0.13
Mürbchen (Mürbeteig) mit Nougatfüllung|80|11||490,6.3,60.1,24.4,2.4,30.4,13.9,0.14
Mürbchen (Mürbeteig) mit Nougatfüllung, schokoliert|80|11||499,6.1,60.5,25.3,2.6,44.5,13.9,0.14
Nuss-Spritzgebäck (Rührmasse) schokoliert|30|11||558,7.6,40.2,39.7,4.5,22.3,19.4,0.14
Nuss-Spritzgebäck (Rührmasse) mit Nougatfüllung|30|11||545,7.4,43.8,37.1,3.2,24.9,17.4,0.15
Nuss-Spritzgebäck (Rührmasse) mit Nougatfüllung, schokoliert|30|11||547,7.1,44.2,37,4.2,28.2,17.6,0.13
Spritzgebäck (Rührmasse)|30|11||493,6.7,50.5,28.8,2.5,17.2,17.2,0.16
Spritzgebäck (Rührmasse) schokoliert|30|11||507,6.6,49.8,30.4,3.8,22.8,17.5,0.13
Spritzgebäck (Rührmasse) mit Nougatfüllung|30|11||489,6.3,54.1,26.9,2.3,25.4,15.3,0.14
Spritzgebäck (Rührmasse) mit Nougatfüllung, schokoliert|30|11||502,6.3,52.7,28.7,3.5,28.8,15.8,0.12
Vollkornblätterteig eifrei, gebacken|80|11||533,6.5,31.2,41.2,6.2,0.4,16.4,0.5
Vollkornhefeteig süß gebacken|80|11||317,9.8,44,9.6,7.4,7.6,3.7,0.19
Apfel-Streuselkuchen (Vollkornhefeteig)|120|11||176,3.6,25,5.9,4.2,10.7,3,0.05
Käsekuchen (Vollkornhefeteig)|120|11||232,9.7,24,10.1,2.2,12.9,5.3,0.15
Stollen (Vollkornhefeteig)|120|11||378,6.9,43,18.2,6.2,22.8,6.7,0.54
Vollkornhefezopf|120|11||273,8.4,38,8.3,6.4,6.5,3.2,0.17
Vollkornmürbeteig süß gebacken|80|11||510,7.5,50.4,29.6,6.5,18.1,11.6,0.28
Apfelkuchen gedeckt (Vollkornmürbeteig)|120|11||239,3.6,27,12,4,14.7,4.3,0.11
Käsekuchen (Vollkornmürbeteig)|120|11||274,8.6,26.6,14.2,1.8,15.4,6.2,0.19
Vollkornplunderteig gebacken|80|11||438,8.6,37,27,6.4,6.5,14.1,0.94
Marzipan-Vollkornplunder|80|11||496,8.1,43,31.3,5,22.8,11.9,0.56
Mohn-Vollkornplunder|80|11||421,10.4,40,22.7,7.2,13.9,9.1,0.8
Pudding-Vollkornplunder|80|11||301,6.3,32,15.7,3.3,12.3,8.3,0.56
Pudding-Frucht-Vollkornplunder|80|11||286,5.5,31,14.8,3.6,12.5,7.7,0.53
Pudding-Vollkornplunder belegt mit Früchten und Klarguss|80|11||322,6.1,30,18.6,4.9,7.5,9.7,0.65
Quark-Vollkornplunder|80|11||364,9.5,36,19.2,4.5,10.5,10,0.73
Quark-Frucht-Vollkornplunder|80|11||349,8,34,19.1,4.7,10.3,9.9,0.7
Vollkorncroissant (Plunderteig)|80|11||418,8.5,39,24,6,7.4,13.6,0.87
Vollkornhaselnusskuchen (Rührmasse)|120|11||434,8.5,37,27,4.5,20.5,7.8,0.4
Vollkorn-Marmorkuchen (Rührmasse)|120|11||404,8.1,39.9,22.6,4.5,21.9,8.1,0.5
Vollkornsandkuchen (Rührmasse)|120|11||412,7.8,41.1,23.1,4.2,22.6,8.1,0.45
Vollkorn-Schoko-Mandelkuchen (Rührmasse)|120|11||429,8.2,40.8,24.8,5,24.4,9.1,0.41
Butterkekse/Butterplätzchen, kakaohaltig (Vollkornmürbeteig)|30|11||522,7.8,49.4,30.9,7.4,20.9,19.4,0.16
Butterkekse/Butterplätzchen, kakaohaltig (Vollkornmürbeteig) mit Nougatfüllung|30|11||494,6,61.8,23.7,4.7,46.2,12,0.11
Kekse/Plätzchen (Vollkornmürbeteig) mit Nougatfüllung|30|11||507,6.3,59,26.1,5.2,34.7,14.8,0.16
Kekse/Plätzchen (Vollkornmürbeteig) mit Nougatfüllung, schokoliert|30|11||512,6.2,59,26.9,4.3,44.3,15,0.16
Müslikekse/Müsliplätzchen (Vollkornmürbeteig) schokoliert|30|11||438,8,57.5,18,6.1,39.5,9.4,0.17
Schoko-Müslikekse/Schoko-Müsliplätzchen (Vollkornmürbeteig)|30|11||513,7.2,49.6,30.3,6.5,21.3,17.8,0.43
Pumpernickel mit Krabbencreme|180|9||146,8.5,12.7,5.8,3.7,1.4,2.6,0.73
Baguette-Brötchen mit Ei und Remoulade|180|9||213,11.5,24,7.5,1.8,1.1,1.7,0.9
Baguette-Brötchen mit Salami, Tomaten und Salatcreme|180|9||198,7,28,5.8,2.5,2.5,1.4,1.25
Baguette-Brötchen mit Kochschinken, Käse, Tomaten und Remoulade|180|9||193,14.6,16,7.3,1.5,1.3,3.9,1.4
Baguette-Brötchen mit Parmaschinken, Parmesan, Rucola und Salatcreme|180|9||299,15.6,29,12.8,2.4,1,6.5,2.19
Laugenbrötchen mit Butter|180|9||415,6.9,36,26.4,2.7,1.1,15.7,2.02
Baguette mit Kochschinken, Frischkäsecreme, Tomaten und Champignons, überbacken|250|9||166,11.4,17,5.3,1.8,2,3,1.43
Clubsandwich mit Mozzarella, Tomaten und Kochschinken|180|9||190,10.9,12,10.4,1.3,1.8,4.6,1.11
Clubsandwich mit Hähnchenbrustfilet, Tomaten, Speck und Mayonnaise|180|9||200,11.2,12.4,11.3,1.5,2,2.6,1.25
Clubsandwich mit Thunfisch, Gurke, Emmentaler und Mayonnaise|180|9||242,11.9,16.6,13.7,1.6,1.7,4.4,1.19
Sandwich mit Krabben-Cocktail|180|9||223,7.9,20.8,11.5,1.9,3.5,3,1.23
Sandwich mit Geflügelsalat (Huhn)|180|9||186,8.5,22.9,6.2,2,5.3,1.8,1.22
Toastschnitten mit Schinkencreme, gebacken|180|9||210,10,15.5,11.5,1.4,3.6,7.1,1.29
Toast mit Spargel, Lachsschinken und Käse, gebacken|180|9||201,11,7.7,13.7,1.1,1.5,8.4,1.13
Toast mit Kochschinken, Käse und Tomaten, gebacken|180|9||204,15.9,8.7,11.5,1,1.7,7.4,1
Käsebrot überbacken („Welsh rarebit“)|180|9||319,19.2,18.6,17.7,2.9,0.7,9,1.83
Haferflocken gesüßt, mit Milch 3,5 % Fett und Fruchtmischung|250|9||146,4.8,22.9,3.1,3.3,9.5,1.2,0.04
Haferflocken, mit Milch 3,5 % Fett und Fruchtmischung|250|9||136,5.1,19.6,3.3,3.5,5.5,1.3,0.04
Müsli Bircher-Benner Art, gesüßt, mit Äpfeln, Rosinen, Sahne und Nüssen|250|9||129,1.7,19.3,4.3,2.2,16.1,1.3,0.01
Müsli, mit Milch 3,5 % Fett und Fruchtmischung|250|9||143,5.5,17.6,4.7,3.8,5.6,1.4,0.04
Müsli, mit Joghurt 3,5 % Fett und Fruchtmischung|250|9||117,5,12.7,4.3,2.4,5.1,1.7,0.07
Frischkornbrei gesüßt, mit Joghurt 3,5 % Fett und Fruchtmischung|250|9||99,3.3,15.6,1.8,2.6,5.5,0.9,0.04
Cornflakes mit Milch 1,5 % Fett und Honig gesüßt|250|9||148,4,28.9,1.5,1.1,8.1,0.7,0.29
Cornflakes mit Milch 3,5 % Fett und Honig gesüßt|250|9||160,4.1,29.1,2.8,1.1,8.2,1.5,0.29
Cornflakes mit Sojadrink und Ahornsirup gesüßt|250|9||133,3.8,25.4,1.3,2.3,4.6,0.2,0.28
Frischkornbrei, mit Fruchtmischung|250|9||145,4.8,17.8,5,4.5,4,0.5,0.01
Frischkornbrei, mit Joghurt 3,5 % Fett und Fruchtmischung|250|9||87,3.5,11.8,2.2,2,4.1,1.2,0.05
Knuspermüsli (Granola) gesüßt, gebacken|250|9||416,12.3,46.6,18,8.9,15.7,4.7,0.02
Knuspermüsli (Granola) gesüßt, mit Milch 3,5 % Fett und Fruchtmischung|250|9||154,4.8,17.9,6.2,3,9.4,2.2,0.04
Knuspermüsli (Granola) gesüßt, mit Sojadrink und Fruchtmischung|250|9||142,4.7,16.5,5.4,3.7,8,1.3,0.03
Haferflocken gesüßt, mit Joghurt 3,5 % Fett und Fruchtmischung|250|9||120,4.6,16.5,3.2,2.1,7.9,1.6,0.06
Haferflocken gesüßt, mit Sojadrink und Fruchtmischung|250|9||131,4.7,20.6,2.3,4,7.4,0.4,0.03
Haferflocken ungesüßt mit Joghurt 3,5 % Fett und Fruchtmischung|250|9||111,4.8,13.9,3.3,2.2,5,1.6,0.06
Haferflocken, mit Sojadrink und Fruchtmischung|250|9||124,5,18.2,2.4,4.2,4.1,0.5,0.03
Müsli Bircher-Benner Art, mit Äpfeln, Rosinen, Sahne und Nüssen|250|9||114,1.8,14.6,4.7,2.4,11.3,1.4,0.01
Müsli gesüßt, mit Joghurt 3,5 % Fett und Fruchtmischung|250|9||124,4.8,15.3,4.1,2.3,7.9,1.6,0.07
Müsli gesüßt, mit Milch 3,5 % Fett und Fruchtmischung|250|9||154,5.2,21.2,4.5,3.5,10,1.3,0.04
Müsli gesüßt, mit Sojadrink und Fruchtmischung|250|9||138,5,18.9,3.7,4.2,7.6,0.6,0.03
Müsli, mit Sojadrink und Fruchtmischung|250|9||131,5.3,16.2,3.9,4.4,4.2,0.6,0.03
Blumenkohlsalat (gegart) mit Essigmarinade|200|31||132,1.4,3.8,12.1,1.8,1.8,0.9,0.23
Broccolisalat (gegart) mit Essigmarinade|200|31||125,2.5,2,11.2,2.1,1.3,0.8,0.22
Artischockensalat (gegart) mit Zitronenmarinade|200|31||141,1.8,1.9,11.9,8.5,1.8,0.8,0.63
Fenchelsalat (gegart) mit Essigmarinade|200|31||109,1.1,3,9.6,2.5,2.6,0.7,0.24
Spargelsalat (gegart) mit Essigmarinade|200|31||85,1.4,1.1,8,1.1,1,0.6,0.15
Lauchsalat (gegart) mit Essigmarinade|200|31||110,1.8,4,9,1.9,3.3,0.7,0.17
Lauchsalat (gegart) mit Speck-Essigmarinade|200|31||133,2.4,4,11.4,1.7,3,4.4,0.87
Auberginensalat (gegart) mit Zitronenmarinade|200|31||166,1,4.5,15.3,2,4.4,1.1,0.43
Karottensalat (gegart) mit warmer Essigmarinade|200|31||66,0.7,5.2,3.9,2.2,5.1,0.3,0.27
Selleriesalat (gegart) mit warmer Essigmarinade|200|31||50,1.2,2.1,3.1,3,1.7,0.3,0.32
Rote-Bete-Salat (gegart) mit Essigmarinade|200|31||128,1.5,5.2,10.7,1.8,5.2,0.8,0.29
Grüne-Bohnen-Salat (gegart) mit Essigmarinade|200|31||99,1.8,2.8,8.5,1.5,1.8,0.7,0.38
Grüne-Bohnen-Salat (gegart) mit Speck-Essigmarinade|200|31||121,2.3,2.7,10.8,1.4,1.8,4.2,1.03
Grüne-Bohnen-Salat (gegart) mit warmer Essigmarinade|200|31||57,1.6,2.8,3.8,1.4,1.9,0.3,0.42
Kichererbsensalat (gegart) mit warmer Essigmarinade|200|31||107,5.2,11.7,3.2,4.7,2.3,0.3,0.19
Gemüsesalat (gegart) mit Joghurtmarinade|200|31||47,2.2,4,2,2.1,3,0.5,0.36
Gemüsesalat (gegart) mit Mayonnaise mit Essig|200|31||151,2,3.4,13.9,2.2,2.4,1.2,0.45
Gemüsesalat (gegart) mit Essigmarinade|200|31||95,1.6,3.4,7.8,2.2,2.4,0.6,0.37
Blumenkohlsalat (gegart) mit Quarkmayonnaise|200|31||131,4,4,10.8,1.2,2.8,1.4,0.2
Broccolisalat (gegart) mit Joghurtmarinade|200|31||51,3,2.4,2.7,1.9,1.9,0.6,0.22
Bohnensalat bunt (gegart) mit Schafskäse und warmer Essigmarinade|200|31||87,3.6,5.8,4.8,2,3.4,2,0.55
Grüne-Bohnen-Salat (gegart) mit Steinpilzen, Parmaschinken und warmer Essigmarinade|200|31||75,4.1,3.7,4.2,2.8,2.3,0.6,0.59
Grüner-Spargel-Salat (gegart) mit Essigmarinade|200|31||147,3.3,7.5,10.7,2.7,7.2,0.8,0.21
Rote-Bete-Salat (gegart) mit Zitronenmarinade|200|31||109,1.7,5.9,8.2,2,5.8,0.6,0.45
Selleriesalat (gegart) mit Apfel, Mayonnaise und Sahne|200|31||104,1.1,4.8,8.1,2.7,4.1,1.3,0.29
Weißkrautsalat (gegart) mit rohem Mix aus Apfel-Karotte-Sellerie und Essigmarinade|200|31||98,1,4.6,7.7,2.5,4.2,0.6,0.32
Weißkrautsalat (gegart) mit Speck-Essigmarinade|200|31||102,1.7,4.1,8,2.7,4,3,0.62
Kartoffelsalat mit Gewürzgurke und Marinade (Gemüsebrühe)|200|31||75,1.4,10.5,2.5,1.4,1.9,0.3,0.4
Kartoffelsalat mit Marinade (Gemüsebrühe)|200|31||83,1.5,11.4,3,1.5,1.2,0.3,0.27
Kartoffelsalat mit Mayonnaise|200|31||154,1.6,10.1,11.4,1.4,1.1,1,0.38
Kartoffelsalat mit Salatgurke und Marinade (Gemüsebrühe)|200|31||71,1.4,9.7,2.5,1.4,1.3,0.3,0.22
Kartoffelsalat mit Salatgurke und Mayonnaise, gestreckt mit Joghurt|200|31||123,1.9,11,7.5,1.6,1,0.7,0.15
Kartoffelsalat mit Speck und Marinade (Gemüsebrühe)|200|31||95,2.8,11.8,3.6,1.6,1.2,0.8,0.5
Glasnudelsalat mit Putenbrust, Gemüse und Essigmarinade|200|31||97,4.2,12.3,3.1,1.3,1.5,0.3,0.61,0.1
Salat aus Nudeln dänische Art, mit Mayonnaise, gestreckt mit Joghurt|200|31||160,6.4,11.9,9.1,1.8,2.7,1.1,0.64
Salat aus Nudeln, würzig, mit Mayonnaise, gestreckt mit Joghurt|200|31||141,2.6,11,9.2,1.3,2.9,0.9,0.5
Reissalat bunt, mit Hühnerfleisch, Ei und Mayonnaise|200|31||144,4.8,9.2,9.6,1.1,2.9,1.3,0.29
Reissalat mit Gemüse, Früchten, Curry und Zitronenmarinade|200|31||88,1.9,13.8,2.4,1.4,2.2,0.2,0.04
Reissalat mit Gemüse, Kochschinken und Essigmarinade|200|31||114,4.9,6.8,7,1.2,2.3,0.7,0.71
Geflügelsalat (Huhn) mit Essigmarinade|200|31||123,13,3.3,6,1.3,2.6,0.5,0.15
Geflügelsalat (Huhn) mit Mayonnaise, gestreckt mit süßer Sahne|200|31||136,8.7,6.9,8,0.7,6.4,1.6,1.03
Eiersalat mit Tomaten und Essigmarinade|200|31||139,7,1.6,11.3,0.5,1.6,1.7,0.51
Schichtsalat mit Gemüse, Früchten, Käse, Eiern, Schinken und Mayonnaise mit Zitronensaft|200|31||216,7.4,5,18,1.5,3.7,4.1,0.5
Käsesalat mit Essigmarinade|200|31||292,18.7,0.6,23.6,0.1,0.6,12.4,0.49
Wurst-Käsesalat mit Essigmarinade|200|31||255,10.4,1.6,22.5,0.3,1.6,8,1.15
Wurstsalat bayerische Art mit warmer Essigmarinade|200|31||203,9.6,0.7,17.7,0.1,0.7,3.2,1.75
Wurstsalat mit Gewürzgurke und Essigmarinade|200|31||251,7.6,1.6,23.4,0.2,1.5,7.1,1.87
Wurstsalat Schweizer Art|200|31||287,10.3,0.6,26.8,0.1,0.5,4.8,1.5
Fleischsalat (Rind) mit Essigmarinade|200|31||189,23.4,0.7,10.1,0.2,0.7,2.3,0.26
Fleischsalat (Rind) mit Mayonnaise, gestreckt mit saurer Sahne|200|31||231,13.9,1.7,18.5,0.2,1.7,3.3,0.6
Fleischsalat (Schwein) mit Mayonnaise|200|31||208,12.4,3.2,15.7,0.7,3,2.7,1.37
Fischmayonnaise mit Kabeljau|200|31||143,11.9,0.3,10.3,0.1,0.3,1,0.75
Fischsalat mit Kabeljau und Essigmarinade|200|31||104,9.8,1.1,6.5,0.3,1.1,0.5,0.49
Heringssalat mit Apfel und Essigmarinade|200|31||173,8.7,2.4,13.7,0.5,2.2,1.8,5.24
Heringssalat mit Apfel, Gewürzgurke und Mayonnaise, gestreckt mit saurer/süßer Sahne|200|31||160,7.8,3.1,12.4,0.6,2.9,2.2,4.62
Heringssalat mit Roter Bete, Apfel, Gewürzgurke und Mayonnaise, gestreckt mit saurer Sahne|200|31||157,6.1,4.7,12.1,0.9,4.6,1.9,3.45
Matjessalat mit Roter Bete, Apfel, Kartoffeln und Mayonnaise|200|31||126,5.1,8,7.6,1.4,4.6,1,2.9
Thunfischsalat mit Mayonnaise, gestreckt mit Joghurt|200|31||180,12,1.7,13.6,0.6,1.7,1.8,0.93
Krabben-Cocktail mit Mayonnaise, gestreckt mit süßer Sahne|200|31||197,7.7,3.4,16.7,0.6,3.4,3.5,1.05
Hummersalat mit Mayonnaise, gestreckt mit süßer Sahne|200|31||177,6.2,3.2,15.3,0.9,2.7,2.9,0.86
Meeresfrüchte-Cocktail mit Essigmarinade|200|31||140,15.3,0.1,8.6,0,0,0.9,0.95
Tintenfischsalat mit Essigmarinade|200|31||100,7,1.8,6.9,0.9,1.8,0.7,0.77
Tomaten-Gurkensalat mit Joghurtmarinade|200|31||28,1.2,2.8,0.9,1,2.8,0.2,0.07
Sauerkrautsalat (roh) mit Saure-Sahne-Dressing|200|31||56,1.3,5.1,2.1,2.8,4.7,1,0.8,0.2
Sommersalat mit Karotten, Kohlrabi, Gurke und Joghurtmarinade|200|31||45,1.6,4,2,1.3,3.9,0.5,0.18
Gemischter Salat ohne Salatmarinade|200|31||22,1.6,2.4,0.2,1.7,2.1,0,0.27
Gemischter Salat mit Sahne-Dressing|200|31||42,1.7,2.8,2.2,1.4,2.5,1,0.4
Gurkensalat mit Saure-Sahne-Dressing|200|31||41,1.5,2.9,2.3,0.8,2.9,1.1,0.3
Gurkensalat mit Essigmarinade|200|31||98,0.9,1.6,9.4,0.8,1.6,0.7,0.18
Waldorfsalat mit Mayonnaise mit Zitronensaft|200|31||185,2.1,4.6,16.8,2.8,4,2.6,0.26
Budapester Salat|200|31||99,6.9,5.5,5.1,1,5.5,1,0.41
Griechischer Salat|200|31||107,3.8,2.3,8.7,1,2.2,2.6,0.51
Apfel-Selleriesalat mit Zitronenmarinade|200|31||175,1.7,5.2,15.7,2.4,4.7,1.3,0.25
Tomaten-Paprikasalat mit Essigmarinade|200|31||98,0.8,3.2,8.6,1.3,3.2,0.6,0.17
Gurken-Tomatensalat mit Saure-Sahne-Dressing|200|31||43,1.5,3.4,2.2,0.9,3.4,1.1,0.3
Rote-Bete-Salat (roh) mit Sellerie, Apfel und Joghurtmarinade|200|31||58,1.8,7.2,1.7,2.3,6.7,0.4,0.21
Tomaten-Thunfischsalat mit Essigmarinade|200|31||107,6.8,2.2,7.5,0.9,2.2,0.8,0.53
Chicoreesalat mit Zitronenmarinade|200|31||94,1.9,1.4,8.6,1.1,1.1,0.6,0.23
Chicoreesalat mit Saure-Sahne-Dressing|200|31||46,2.5,2.7,2.4,1,2.4,1.2,0.43
Endiviensalat mit Essigmarinde|200|31||154,0.8,0.6,15.9,0.8,0.6,1.2,0.37
Endiviensalat mit Saure-Sahne-Dressing|200|31||60,2,3.1,4,0.8,3.1,2,0.6
Eisbergsalat mit Essigmarinade|200|31||71,0.7,1.7,6.4,1.6,1.6,0.5,0.14
Endivien-Tomatensalat mit Essigmarinade|200|31||116,0.9,1.5,11.3,1,1.5,0.8,0.27
Feldsalat mit Essigmarinade|200|31||168,1.2,0.6,17.3,1.1,0.6,1.2,0.34
Feldsalat mit Zitronenmarinade|200|31||128,1.4,0.7,12.8,1.5,0.7,0.9,0.23
Kopfsalat mit Essigmarinade|200|31||170,0.9,1.2,17.4,0.9,1.2,1.3,0.38
Kopfsalat mit Saure-Sahne-Dressing|200|31||57,2.1,3.3,3.6,0.9,3.3,1.8,0.53
Kopfsalat mit Zitronenmarinade|200|31||149,1,1.8,14.8,1,1.8,1.1,0.29
Kopfsalat mit Radieschen und Essigmarinade|200|31||126,1,1.6,12.3,1.1,1.5,0.9,0.28
Radicchiosalat mit Essigmarinade|200|31||134,1,1.9,13.2,0.7,1.2,1,0.29
Radieschensalat mit Essigmarinade|200|31||69,1,2.3,5.7,1.3,2.2,0.4,0.15
Sauerkrautsalat (roh) mit Apfel und gebratenem Speck|200|31||55,1.8,5.7,1.6,3,5.2,0.6,1.5,0.2
Sauerkrautsalat (roh) mit Apfel, Paprika, gebratenem Speck und Essigmarinade|200|31||70,1.5,4.5,3.8,3,4.1,0.6,0.75,0.2
Lollo-Rosso-Salat mit Essigmarinade|200|31||158,0.8,1.2,16,1.3,1.2,1.2,0.35
Blumenkohlsalat (roh) mit Saure-Sahne-Dressing|200|31||46,2.5,5.4,1.4,2.5,2.7,0.6,0.2
Kohlrabisalat (roh) mit Saure-Sahne-Dressing|200|31||53,2.2,4.4,2.6,1.1,4.3,1.3,0.38
Rotkohlsalat (roh) mit warmer Essigmarinade|200|31||66,1.1,5.5,3.7,1.8,5.2,0.3,0.23
Weißkrautsalat (roh) mit Speck-Essigmarinade|200|31||130,1,3.4,11.7,2.2,3.3,0.9,0.46
Weißkrautsalat (roh) mit Essigmarinade|200|31||98,1.1,3.8,8,2.5,3.6,0.6,0.68
Fenchelsalat (roh) mit Zitronenmarinade|200|31||113,1.1,2.8,10.2,2.6,2.5,0.8,0.22
Gurkensalat mit Joghurtmarinade|200|31||35,1.5,2.3,1.8,0.8,2.3,0.5,0.17
Paprika-Gurken-Tomatensalat mit Essigmarinade|200|31||84,0.8,2.9,7.2,1.3,2.9,0.5,0.14
Gurken-Rettichsalat mit Saure-Sahne-Dressing|200|31||32,1.4,2.8,1.4,0.9,2.5,0.7,0.2
Paprikasalat mit Essigmarinade|200|31||110,0.9,4.9,9,1.7,4.9,0.7,0.17
Tomatensalat mit Essigmarinade|200|31||86,0.8,2.9,7.5,1.1,2.9,0.5,0.15
Karottensalat (roh) mit Saure-Sahne-Dressing|200|31||64,1.5,6.2,3,2,6.1,1.4,0.43
Karottensalat (roh) mit Essigmarinade|200|31||125,0.7,5,10.6,2.2,4.9,0.8,0.24
Karottensalat (roh) mit Zitronenmarinade|200|31||130,0.7,5,11.2,2.2,5,0.9,0.22
Rettichsalat mit Sahne-Dressing|200|31||39,1.2,3,2,1,2.2,1,0.22
Rettichsalat mit Saure-Sahne-Dressing|200|31||39,1.4,3.4,1.8,1,2.6,0.9,0.28
Fruchtsalat ungesüßt|200|31||56,0.8,10.9,0.4,2.2,9.7,0.1
Fruchtsalat mit Chicoree und Saure-Sahne-Dressing|200|31||49,1.7,6.2,1.4,1.6,5.6,0.6,0.2
Fruchtsalat gesüßt|200|31||62,0.8,12.6,0.3,2.2,11.4,0.1
Chinakohlsalat mit Essigmarinade|200|31||107,1.4,1.3,10.2,1.3,1.2,0.7,0.22
Chinakohlsalat mit Joghurtmarinade|200|31||33,2,2,1.4,1.5,1.8,0.3,0.15
Chinakohlsalat mit Mandarinen und Sahne-Dressing|200|31||62,1.6,4.7,3.6,1,4.6,1.8,0.35
Coleslaw (Weißkrautsalat amerikanisch) mit Saure-Sahne-Dressing|200|31||54,1.7,4.9,2.4,2.2,4.8,1.2,0.33
Fenchelrohkost mit Joghurtmarinade|200|31||54,1.6,4.9,2.4,2.4,4.5,0.6,0.23
Karottensalat (roh) mit Joghurtmarinade|200|31||60,1.5,5.7,2.8,2.1,5.7,0.7,0.24
Kohlrabi-Karottensalat (roh) mit Zitronenmarinade|200|31||92,1.5,3.8,7.4,1.4,3.7,0.5,0.16
Kohlrabisalat (roh) mit Apfel, Haselnuss und Joghurtmarinade|200|31||93,2.7,5.7,6,1.7,5.3,0.9,0.18
Lauchsalat (roh) mit Saure-Sahne-Dressing|200|31||55,1.9,7,1.6,1.9,5.6,0.7,0.18
Rettichsalat mit Essigmarinade|200|31||96,0.9,2.4,8.8,1,1.6,0.7,0.21
Rote-Bete-Karottensalat (roh) mit Essigmarinade|200|31||95,1.3,5.8,6.7,2.2,5.8,0.5,0.21
Rote-Bete-Salat (roh) mit Joghurtmarinade|200|31||60,2,7.7,1.7,2.1,7.3,0.4,0.21
Rote-Bete-Salat (roh) mit Essigmarinade|200|31||124,1.6,5.6,10,1.9,5.6,0.7,0.29
Rotkohlsalat (roh) mit Essigmarinade|200|31||93,1.2,3.5,7.6,2.1,3.4,0.6,0.66
Sauerkrautsalat (roh) mit Apfel, Paprika, Speck und Saure-Sahne-Dressing|200|31||52,1.7,4.9,1.7,2.9,4.5,0.7,0.75,0.2
Selleriesalat (roh) mit Saure-Sahne-Dressing|200|31||59,1.8,4.9,2.8,2.7,4.4,1.4,0.47
Tomaten-Paprikasalat mit Zitronenmarinade|200|31||99,0.8,3.3,8.7,1.3,3.2,0.7,0.15
Tomatensalat mit Zitronenmarinade|200|31||87,0.8,3,7.5,1.1,3,0.6,0.14
Eisbergsalat mit Zitronenmarinade|200|31||72,0.8,1.7,6.4,1.6,1.7,0.5,0.13
Feldsalat mit Champignons und Essigmarinade|200|31||103,1.8,1.3,9.7,1.4,0.8,0.7,0.21
Feldsalat mit Joghurtmarinade|200|31||54,2.4,2,3.5,1.3,2,0.8,0.28
Gemischter Salat mit Saure-Sahne-Dressing|200|31||44,1.9,3.3,2.2,1.3,3,1,0.47
Gemischter Salat mit Zitronenmarinade|200|31||116,1.3,2,11,1.3,1.7,0.8,0.38
Gurken- und Kopfsalat mit Joghurtmarinade|200|31||33,1.5,2.4,1.6,0.9,2.4,0.4,0.14
Kopfsalat mit Tomate, Gurke und Joghurtmarinade|200|31||47,1.8,2.6,2.8,0.9,2.6,0.7,0.25
Fruchtmischung (Apfel, Banane, Mandarine) ungesüßt|200|31||64,0.7,12.7,0.5,2.1,11.4,0.1,0,0.1
Fruchtsalat exotisch, gesüßt|200|31||69,0.8,14.2,0.3,1.6,14.1,0,0.01
Bechamelsauce|80|32||88,2.5,5.4,6.2,0.2,2.4,4,0.5
Bechamelsauce mit Milch 3,5 % Fett|80|32||119,4.2,7.2,8,0.2,4.3,5.1,0.21
Bechamelsauce mit Sahne|80|32||178,2.6,4.9,16.4,0.1,2.9,9.2,0.37
Kohlrübensuppe püriert|80|32||37,0.8,1.4,2.9,0.9,1.3,1.1,0.49
Tomatensauce|80|32||48,1,4.7,2.6,0.8,2.7,1.7,0.81
Tomatensauce aus Tomatenmark|80|32||107,0.5,2.3,10.4,0.8,2.3,0.8,0.52
Tomatensauce aus frischen Tomaten und Frischkäse|80|32||145,2.4,4.2,12.8,1.1,4.2,4.1,0.38
Tomatensauce aus frischen Tomaten und Fleischwurst|80|32||157,3.6,3.4,13.9,1.1,3.4,3.1,0.79
Tomatensauce aus frischen Tomaten|80|32||111,1,4.4,9.5,1.4,4.4,0.7,0.28
Tomatensauce aus Tomaten Konserve|80|32||108,1.2,3.6,9.5,1,3.6,0.7,0.51
Pilzsauce von Bechamelsauce|80|32||77,2.9,5.1,4.7,1.7,2.6,2.9,0.37
Pilzsauce|80|32||72,1.7,3.8,5.2,1.6,1.4,3,0.56
Champignonsauce, mit Sahne und Weißwein|80|32||79,1.9,3.7,6.1,0.8,1.1,3.5,0.51,0.2
Gemüsesauce|80|32||44,1.2,3.9,2.2,1.7,2.5,1.3,0.47
Zwiebelsauce|80|32||67,1.1,5.7,4.2,0.7,1.4,0.3,0.59
Gemüsesauce von Bechamelsauce|80|32||57,1.9,4.8,2.9,1.7,3.4,1.8,0.34
Kräutersauce von Bechamelsauce|80|32||88,2.5,5.4,6.2,0.2,2.4,4,0.5
Kräutersauce|80|32||85,1,3.6,7.4,0.2,0.9,4.4,0.72
Meerrettichsauce|80|32||76,1.5,4.6,5.6,0.7,1.7,3.3,0.66
Meerrettichsauce von Bechamelsauce mit Milch 3,5 % Fett|80|32||115,4.5,7.9,7.1,0.7,4.8,4.5,0.19
Curry-Sahnesauce mit Früchten|80|32||138,1.7,6,11.7,0.6,4.3,6.2,0.48
Currysauce indisch|80|32||67,1,4.8,4.6,0.9,3,2.7,0.48
Currysauce|80|32||58,0.8,3.6,4.5,0.2,0.6,2.8,0.79
Paprikasauce von Bechamelsauce|80|32||87,2.5,5.3,6.1,0.2,2.4,3.9,0.49
Senfsauce|80|32||75,1.1,4,5.9,0.4,1.5,3.3,0.89
Kapernsauce|80|32||82,1.4,3.4,6.9,0.3,0.8,3.8,0.96
Kümmelsauce|80|32||57,0.8,3.6,4.2,0.3,0.8,2.6,0.74
Käsesauce von Bechamelsauce|80|32||122,4.9,4.8,9.2,0.2,2.1,6.2,0.69
Sahne-Käsesauce|80|32||351,9.4,3.2,33.2,0.4,3.2,18.5,0.91
Mornaysauce von Bechamelsauce|80|32||166,5.9,4.3,13.8,0.2,2,7.6,0.55
Grüne Eiersauce|80|32||77,3.6,2.8,5.6,0.2,0.6,2.7,0.75
Käsesauce von Bechamelsauce mit Kochschinken|80|32||123,7.8,4.2,8.2,0.2,1.9,5.2,0.74
Sahne-Schinkensauce mit Sahne|80|32||153,4.6,3.2,13.4,0.1,1.5,7.2,0.91
Schinkensauce|80|32||70,4.1,3.1,4.4,0.2,0.6,2.6,1.01
Carbonara Sauce|80|32||279,20.5,0.3,21.7,0.2,0.3,8.8,2
Sardellensauce|80|32||72,2.5,3.4,5.4,0.2,0.6,3,2
Muschelsauce|80|32||65,5.8,2.1,3.7,0.2,0.5,2,0.95
Fischsamtsauce|80|32||100,3.9,3,7.9,0.5,1,3.5,0.77
Hummersamtsauce|80|32||87,4.6,2.6,6.4,0.1,0.6,3.2,0.83
Weißweinsauce|80|32||50,0.6,2.9,3.5,0.2,0.5,2.2,0.61,0.6
Weißwein-Sahnesauce, mit Lachs|80|32||129,4.2,2.6,10.9,0.5,1.4,4.9,0.59,0.3
Rosinensauce|80|32||88,1.2,9.6,4.7,0.8,4.8,0.4,0.55
Sahnesauce|80|32||97,1.2,5.3,7.7,0.4,0.3,1.9,0.69
Robertsauce|80|32||72,1,5.4,4.8,0.4,0.5,0.7,0.6,0.3
Tomatensauce aus frischen Tomaten und saurer Sahne|80|32||112,1.1,4.4,9.6,1.3,4.4,1,0.28
Tomatensauce italienische Art|80|32||55,1.1,3.5,3.6,1.3,3.5,0.3,0.59
Teufelssauce|80|32||66,1,4.8,4.2,0.4,0.5,0.3,0.68,0.5
Champignon-Weißweinsauce|80|32||62,1.5,4.6,3.5,1,0.6,0.3,0.65,0.6
Champignonsauce|80|32||72,1.7,5.4,4.8,0.7,0,0.4,0.58
Paprikasauce|80|32||75,1.1,6,4.9,1.2,1.9,0.4,0.66
Pfeffersauce|80|32||74,1.2,5.8,5,0.6,0.7,0.4,0.62
Paprika-Sahnesauce|80|32||90,1.7,5.4,6.6,0.9,2.5,2,0.5
Wildsauce|80|32||95,1.1,6.6,6.7,0.4,2.5,1.7,0.68,0.3
Heringssauce aus Kräutersauce|80|32||124,6.2,2.5,9.7,0.1,0.7,4.4,0.72
Specksauce|80|32||85,1.9,5.3,6.1,0.5,0.4,0.8,0.75
Haschee mit Rinderhackfleisch|80|32||144,8.2,5,9.9,0.8,1.9,3.4,0.46
Rotweinsauce|80|32||71,1,5.3,4.6,0.4,0.6,0.4,0.55,0.4
Madeirasauce|80|32||77,1,6.9,4.5,0.4,2.3,0.4,0.54,0.6
Mayonnaise mit Essig|30|32||719,2,0.4,78.6,0.1,0.4,6.4,1.27
Mayonnaise mit Zitronensaft|30|32||720,2.1,0.6,78.6,0.1,0.6,6.4,1.25
Mayonnaise-Dressing|30|32||341,6.7,5,32.4,0.5,4.9,3.4,1.03
Aioli|30|32||692,2.3,0.7,75.1,1.4,0.7,6.1,1.2
Tatarensauce|80|32||260,4.9,2.3,25.4,0.4,2.3,3.7,1.05
Meerrettichmayonnaise|80|32||597,2.7,2.6,63.5,0.9,1.9,5.2,1.03
Mayonnaise, gestreckt mit Quark|30|32||393,6.9,2,39.4,0,2,3.3,0.68
Russische Sauce/Tomatenmayonnaise|80|32||321,5.8,4.9,30.4,0.4,4.8,2.5,1.11
Remouladensauce, gestreckt mit saurer Sahne|80|32||288,4.5,2.5,28.7,0.3,2.5,4.1,1.35
Quarkremoulade|80|32||199,9.9,2.1,16.6,0,2,1.9,0.46
Sahnemeerrettich|30|32||155,4.5,8.5,10.6,2.7,6.3,5.6,0.8
Apfelmeerrettich|30|32||130,2.4,11.1,7.6,2.6,9.3,0.6,0.42
Essigmarinade für Salat|30|32||399,0.1,0.3,43.4,0.1,0.3,3.1,0.83
Zitronenmarinade für Salat|30|32||405,0.2,0.8,44,0.1,0.7,3.2,0.73
Salatmarinade mit Meerrettich|30|32||352,1.2,2,36.7,0.3,1.8,7.4,0.58
Caesar-Dressing|30|32||481,5.5,1,50.1,0.2,1,10.6,1.02
Roquefort-Dressing|30|32||253,5.6,2.2,24.2,0,2.2,14.5,1.49
Quarkdressing|80|32||63,8.3,3.6,1.1,0,3.6,0.8,0.46
Quark-Meerrettich-Dressing|30|32||64,8.2,4.1,1.1,0.2,3.9,0.7,0.43
Quarkmayonnaise|80|32||214,5.9,3.1,19.4,0.1,3.1,2.5,0.35
Buttermilch-Dressing mit Honig für Salat|30|32||104,2.9,8,6.3,0.1,7.9,1.1,0.52
Meerrettichschaum|80|32||174,3.2,4.8,15.6,0.6,4.3,8.3,0.35
Meerrettich-Dressing|30|32||149,3,3.7,13.1,0.2,3.5,3.7,0.58
Cocktail-Dressing|30|32||423,1.7,6.6,43,0.5,6.5,5.6,1.11
Joghurt-Dressing|30|32||128,3.2,3.5,10.7,0,3.5,2.4,0.56
Joghurtmarinade für Salat|30|32||114,3.1,3.8,8.8,0,3.8,2.2,0.72
Saure-Sahne-Dressing für Salat|30|32||113,2.8,5.7,8.4,0.2,5.7,4.3,1.17
Joghurt-Sahnesauce mit Kräutern für Salat|80|32||92,3.2,3.8,6.7,0.2,3.8,3.7,0.4
Sahne-Dressing für Salat|30|32||127,2,3.4,10.9,0.1,3.4,5.7,1.02
Senfmarinade für Salat|30|32||542,0.7,0.3,58.7,1,0.3,4.2,1.53
Speck-Essigmarinade für Salat|30|32||361,2.6,0.9,38,0.2,0.9,14.6,2.96
Rotweinmarinade, Salatsauce|30|32||99,0.4,8.2,5.5,0.4,8.1,0.4,0.4,1.6
Asia-Dressing|30|32||236,1.8,4.9,22.1,0.4,4.4,1.7,3.2,0.3
French Dressing|30|32||501,2.8,1.3,52.9,0.4,1.3,4.8,1.15
Italian Dressing|30|32||547,0.1,0.5,59.4,0.4,0.5,7.2,1.56
Sahnesauce süß|80|32||252,3.8,15.1,19.6,0,10.8,10.2,0.1
Vanillesauce|80|32||118,4,15.2,4.6,0,11.3,2.4,0.09
Schokoladensauce|80|32||126,4.1,14.6,5.5,0.4,10,3.4,0.1
Karamellsauce|80|32||138,3.5,21.5,4.2,0,19.5,2.1,0.08
Kirschsauce gebunden|80|32||106,0.6,23.9,0.3,0.7,22.6,0.1,0.01
Johannisbeersauce einfach, aus Fruchtsaft|80|32||79,1,17,0.1,0.3,16.2,0,0.01
Hagebuttensauce aus Konfitüre|80|32||183,0.3,44.5,0.1,0.7,43.4,0,0.01
Aprikosensauce von getrockneten Früchten|80|32||73,0.6,15.7,0.1,1.3,13.4,0,0.01
Aprikosensauce von frischen Früchten|80|32||54,0.5,11.8,0.1,1,10.4,0,0.01
Preiselbeersauce mit Rotwein|80|32||145,0.5,32.5,0.3,0.9,31.5,0,0.01,1.1
Erdbeersauce roh|80|32||106,0.7,19.5,2.3,1.2,18.9,1.1,0.01
Mandelsauce|80|32||153,5.5,14.2,8,0.8,10.7,2.5,0.08
Weinschaumsauce/Weinchaudeau|80|32||130,3.7,18.6,3,0,18.6,0.8,0.12,1.7
Holländische Sauce einfach|80|32||156,1.9,2,15.5,0,0.9,8.8,0.6
Sauce Bearnaise/Bearner Sauce|80|32||212,2.9,1,21.1,0.1,0.9,11.8,0.38,0.7
Mousselinesauce|80|32||350,4,2.1,36.1,0,2.1,19.3,0.19
Pesto verde|30|32||542,6.7,0.7,56.5,2.1,0.7,7.5,1.8
Malteser Sauce|80|32||368,3.3,2.7,38.1,0.1,2.7,22.6,0.37
Rumsauce von Vanillesauce|80|32||123,3.8,14.4,4.4,0,10.8,2.3,0.08,1.5
Cumberlandsauce mit Rot- und Portwein|80|32||97,0.6,16.4,0.2,0.9,16.4,0,0.21,3.1
Frankfurter grüne Kräutersauce|80|32||144,2.8,3.7,12.9,0.1,3.7,4.9,0.53
Frankfurter grüne Kräutersauce mit gekochtem Ei|80|32||244,7.9,1,22.7,0.3,1,2.6,1.12
Barbecuesauce/Grillsauce|80|32||112,1.1,9.2,7.3,1.4,9.1,0.5,0.61
Teufelssauce/Grillsauce|80|32||174,1,8.8,14.3,1.4,8.7,1.1,1.5
Avocadocreme (Guacamole)|80|32||113,1.4,2,10.2,3.7,2,2.1,0.45
Biersauce|80|32||56,0.9,4.2,3.3,0.4,2.5,0.6,0.39,0.7
Hackfleisch-Paprikasauce|80|32||156,7.5,2.5,12.6,0.9,2.5,3.3,0.75
Lachs-Spinatsauce von heller Sauce mit Sahne|80|32||159,11.3,1.5,11.9,0.4,0.8,4.2,0.58
Jägersauce mit Wildpilzmischung/Pilzragout für Jägerschnitzel|80|32||120,4.5,3,8.9,5.8,1.6,5.4,0.3
Tomatensauce aus frischen Tomaten mit Aubergine, Zucchini und Paprika|80|32||102,1,4,8.7,1.5,4,0.7,0.4
Zucchini-Auberginensauce|80|32||84,0.8,3,7.5,0.7,1.4,1.6,0.66
Gorgonzolasauce|80|32||241,9.2,1,22.1,0.1,1,12.4,1.43
Roquefortsauce|80|32||430,12.4,1.9,41.2,0,1.9,20.3,1.98
Schokoladensauce mit Kuvertüre und Sahne|80|32||317,3,24.3,22.4,2.8,23.3,12.7,0.04
Bechamelsauce vegan, mit Sojadrink|80|32||79,3.3,3.4,5.4,1.6,0.4,1,0.2
Kokos-Currysauce vegan|80|32||191,2.3,2.4,18.3,3.7,2.4,14.6,0.28
Linsen-Bolognese vegan|80|32||98,5.2,9,3.7,3.8,2.7,0.3,0.32
Meerrettichsauce vegan, mit Sojadrink|80|32||79,3.6,4.2,4.9,1.9,1.2,0.9,0.18
Tofu-Bolognese vegan|80|32||159,11.4,2.7,10.7,3.2,2.7,0.9,0.22
Mandelpesto|30|32||416,11.3,4,38.6,3.9,1.5,4.7,0.56
Pesto rosso|30|32||495,10.2,19.3,39.2,8.7,19.3,5.5,0.35
Salsa verde|80|32||480,2.2,2,50.7,2.1,0.4,6,1.21
Sardellenpesto mit Kräutern|30|32||240,7.5,0.3,22.8,1.2,0.3,4.1,2.68
Spanische Sauce (Salsa)|80|32||100,0.9,2.7,9.1,1.1,2.7,0.7,0.16
Mayonnaise, gestreckt mit Joghurt|30|32||566,2.5,1.3,60.9,0.1,1.3,5.4,1.21
Mayonnaise, gestreckt mit saurer Sahne|30|32||419,2.6,2.2,44.3,0,2.2,5.9,0.68
Mayonnaise, gestreckt mit süßer Sahne|30|32||514,2.2,1.9,55.2,0,1.9,11.6,0.67
Essigmarinade warm, für gekochte Salate|30|32||140,0.2,0.8,14.2,0,0.8,1.1,0.88
Marinade mit Gemüsebrühe für Kartoffelsalat|30|32||97,0.5,2.4,9,0.3,2.3,0.7,0.81
Senf-Honig-Dressing für Salat|30|32||404,0.6,5.2,41.3,0.6,5.1,3,0.93
Buttermilch-Dressing für Salat|30|32||38,2.6,3.7,0.5,0.1,3.7,0.3,1.38,0.1
Joghurt-Dip|80|32||93,3.6,4,6.6,0,4,3.9,0.45
Joghurt-Dip mit Kräutern|80|32||93,3.6,4,6.6,0,4,3.9,0.45
Saure-Sahne-Dressing mit Joghurt und Senf|30|32||92,3.2,3.8,6.8,0.1,3.8,3.7,0.4
Schmand-Dip mit Schnittlauch|80|32||184,2.6,2.8,17.6,0.1,2.8,9.1,0.61
Hühnerbrühe|350|35||5,0.5,0,0.3,0,0,0.1,0.85
Wildbrühe|350|35||3,0.4,0,0.2,0,0,0,0.56
Kalbsbrühe|350|35||3,0.4,0,0.2,0,0,0,0.56
Fleischbrühe mit Ei-Einlauf|350|35||21,1.8,1.2,1,0.1,0,0.4,0.61
Fleischbrühe mit Grießklößchen|60|35||33,1.7,3.4,1.3,0.2,0.3,0.7,0.61
Fleischbrühe mit Leberklößchen|60|35||29,2.4,2.5,1,0.2,0.3,0.5,0.64
Rinderkraftbrühe|350|35||3,0.4,0,0.2,0,0,0,0.56
Fleischbrühe mit Maultaschen (mit Schweinebrät)|350|35||25,1.3,2.3,1.2,0.2,0.1,0.3,0.5
Geflügelkraftbrühe (Huhn)|350|35||5,0.5,0,0.3,0,0,0,0.85
Wildkraftbrühe|350|35||3,0.4,0,0.2,0,0,0,0.56
Fischkraftbrühe|350|35||8,1,0,0.4,0,0,0,0.74
Fleischbrühe mit Flädle|350|35||55,2.1,5.2,2.8,0.3,0.5,0.5,0.57
Fleischbrühe mit Markklößchen|60|35||59,1.8,3.8,4,0.3,0.3,1.8,0.67
Doppelte Rinderkraftbrühe|350|35||3,0.4,0,0.2,0,0,0,0.56
Gemüsebrühe|350|35||4,0.3,0.5,0.1,0,0.5,0.1,0.67
Gemüsebrühe mit Ei-Einlauf|350|35||23,1.7,1.7,1,0.1,0.5,0.4,0.75
Gemüsebrühe mit Nudeln|350|35||21,0.9,3.9,0.2,0.2,0.6,0.1,0.65
Gemüsesuppe|350|35||25,0.9,1.9,1.3,0.9,1.7,0.1,0.6
Gemüsebrühe mit Gemüse|350|35||23,0.8,1.4,1.5,0.6,1.3,1,0.61
Gemüsesuppe püriert/Gemüsecremesuppe|350|35||32,0.9,4,1.2,0.8,1.9,0.1,0.49
Gemüse-Rindfleisch-Eintopf|350|35||85,7.2,6,3.2,1.5,1.9,0.8,0.35
Gemüse-Eintopf mit Wurst|350|35||101,3.5,6,6.6,1.6,1.9,2,0.73
Grießsuppe gesüßt, mit Milch 3,5 % Fett|350|35||107,4.1,14.7,3.5,0.2,10.5,2.1,0.09
Rinderkraftbrühe mit Tapioka (Sago)|350|35||11,0.4,1.9,0.2,0,0,0,0.61
Rinderkraftbrühe nach schottischer Art mit Graupen|350|35||126,4.2,3.3,10.5,0.9,1.2,4.8,0.53
Fleischbrühe mit Eierstich|60|35||18,1.5,0.3,1.2,0,0.3,0.5,0.67
Rinderkraftbrühe mit Eierstich|60|35||18,1.5,0.3,1.2,0,0.3,0.4,0.57
Rinderkraftbrühe mit Flädle/Frittaten/Suppenpfannkuchen|350|35||54,2.1,5.1,2.7,0.4,0.5,0.5,0.5
Hühnerbrühe mit Nudeln|350|35||19,1,2.6,0.4,0.2,0.1,0.1,0.89
Rinderkraftbrühe mit Nudeln|350|35||17,0.9,2.6,0.3,0.2,0.1,0,0.53
Fleischbrühe mit Nudeln|350|35||21,1,3.4,0.3,0.2,0.1,0.1,0.55
Rinderkraftbrühe mit Grießklößchen|60|35||33,1.7,3.4,1.3,0.2,0.3,0.5,0.56
Fleischbrühe mit Gemüse und Reis|350|35||24,1,4,0.3,0.6,0.6,0.1,0.53
Rinderkraftbrühe mit Perlgraupen|350|35||24,1.1,4.1,0.3,0.3,0.1,0,0.59
Rinderkraftbrühe mit Reis|350|35||26,0.9,5,0.2,0.2,0,0,0.59
Hühnerbrühe mit Reis|350|35||17,0.8,2.6,0.3,0.1,0,0.1,0.81
Fleischbrühe mit Brötchenscheiben|350|35||51,1.9,8.2,1.1,0.6,0.8,0.3,0.82
Rinderkraftbrühe mit Gemüse|350|35||23,0.9,1.2,1.5,0.7,1,0.8,0.57
Zwiebelsuppe klar, mit Fleischbrühe|350|35||27,0.7,3.1,1.1,0.6,3.1,0.1,0.39
Ochsenschwanzsuppe klar|350|35||103,8.9,1.3,6.6,1.1,1.3,2.2,0.34
Fleischbrühe mit Leberspätzle/Leberreis|60|35||63,4.1,7.9,1.5,0.6,0.1,0.6,0.55
Leberknödelsuppe|60|35||69,4.7,4,3.7,0.3,0.5,1.8,0.78
Nudeln (mit Salz gekocht)|350|35||145,5.4,28.6,0.7,1.5,0.8,0.1,0.13
Flädle/Frittaten/Suppenpfannkuchen, gebraten|350|35||253,8.5,25.3,12.7,1.7,2.5,2.3,0.28
Weißbrotwürfel geröstet in Butter (Croutons)|60|35||492,7.4,40.8,32.4,3.2,3.4,19.8,1.15
Semmelklößchen|60|35||317,9,19.1,22.3,1.6,1.8,12.5,0.98
Käseklößchen|60|35||371,17.4,15.3,26.4,1.2,0.3,16.2,1.14
Käse-Grießnockerl|60|35||381,13.8,20.1,26.9,1.4,0.5,16.2,0.97
Brätklößchen|60|35||189,11.4,5.6,13.3,0.3,1.2,4.7,0.99
Schinkenklößchen|60|35||154,9.4,18.2,4.5,1.2,2.4,1.3,0.83
Fleischklößchen|60|35||171,12.6,5.4,10.9,0.6,1.3,4.5,0.64
Leberspätzle/Leberreis|60|35||240,15.2,31.3,5.4,2.5,0.4,2.1,0.53
Leberklößchen mit Semmelbröseln|60|35||244,13.5,13.2,15,1,1.6,8.2,0.84
Leberklößchen|60|35||162,12.8,15.3,5.3,1,2.1,2.2,0.82
Markklößchen|60|35||379,9.6,25.4,26.1,2.1,2.3,11.8,1.03
Wildklößchen|60|35||187,16.7,1.7,12.5,0.2,0.4,4.5,0.78
Königinsuppe|350|35||61,3.5,2.8,3.9,0.2,0.7,2.2,0.75
Blumenkohlcremesuppe/Dubarry-Suppe|350|35||53,2,4,3.1,1.1,1.7,1.7,0.38
Karotten im Backteig (mit Bier) frittiert|350|35||231,5,20.8,13.3,3.2,4.4,1.4,0.45,0.2
Kräutercremesuppe|350|35||93,0.9,1.5,9.2,0.1,1.5,5,0.61
Gemüsecremesuppe|350|35||63,1.2,4.1,4.5,0.7,1.6,2.5,0.45
Lauchcremesuppe|350|35||64,1.4,4,4.5,0.9,2.4,2.4,0.36
Kartoffel-Lauchcremesuppe|350|35||63,1.2,9,2.3,0.6,1.5,0.5,0.43
Gurkencremesuppe|350|35||46,0.9,2.8,3.3,0.4,1.4,1.5,0.41
Broccolicremesuppe|350|35||52,2.4,3.1,3.1,1.2,1.4,1.6,0.41
Spargelsuppe|350|35||43,1.2,3.3,2.7,0.4,1.2,1.6,0.6
Tomatensuppe gebunden mit Reis|350|35||49,0.7,3.4,3.5,0.5,1.4,1.1,0.21
Spinatsamtsuppe|350|35||92,1.1,1.5,9,0.4,1.4,3.7,0.52
Selleriecremesuppe|350|35||59,1,2.6,4.7,1,1.4,2.5,0.48
Sellerie-Lauchcremesuppe|350|35||38,1.1,3,2.2,1,1.4,1.4,0.12
Avocadocremesuppe|350|35||53,1.1,1.4,4.4,1.3,1.4,1.1,0.41
Karottencremesuppe|350|35||33,0.5,2.9,1.9,0.9,2.9,1.1,0.51
Karottensuppe|350|35||33,0.7,3,1.9,0.5,1.6,0.3,0.61
Lauchsuppe gebunden|350|35||46,1,3,3.2,0.6,1.7,0.8,0.51
Tomatensuppe aus frischen Tomaten und Gemüsebrühe|350|35||29,0.8,3.1,1.2,0.9,3.1,0.1,0.36
Tomatensuppe mit Fleischbrühe|350|35||63,0.8,2.2,5.5,0.7,2.2,1.9,0.33
Rote-Bete-Suppe mit Apfel und Meerrettich|350|35||29,0.8,3.4,1.2,0.7,3.3,0.8,0.54
Sauerkrautsuppe mit Paprika und Kartoffeln|350|35||42,0.9,3.8,2,1.5,2.1,1.1,0.73
Selleriesuppe|350|35||33,0.8,1.1,2.6,1,1,0.7,0.58
Tomatensuppe aus Tomatenmark, Gemüsebrühe und Nudeln|350|35||51,1.1,5.6,2.6,0.4,1.3,1.5,0.69
Tomatensuppe aus frischen Tomaten, Gemüsebrühe und Nudeln|350|35||38,1.1,5,1.2,0.9,2.9,0.1,0.34
Champignonsuppe aus frischen Champignons|350|35||40,2.3,2.7,2.3,0.8,1.4,1.2,0.5
Steinpilzsuppe|350|35||35,2.5,2.3,1.5,2.3,1,0.9,0.53
Pilzsuppe|350|35||39,1.6,1.6,2.6,1.5,0.7,1.6,0.47
Kartoffelsuppe mit Gemüsebrühe|350|35||57,1,9,1.8,0.6,1,0.1,0.46
Kartoffelsuppe mit Lauch und Gemüsebrühe|350|35||57,1.1,9,1.7,0.7,1.2,0.1,0.44
Kartoffelsuppe mit Gemüsebrühe, gebunden|350|35||62,1.1,10,1.8,0.7,1,0.1,0.45
Kartoffel-Gemüsecremesuppe|350|35||50,1,6,2.2,0.9,1.7,0.4,0.5
Kartoffel-Lauchcremesuppe mit Speck|350|35||81,2.2,9,3.9,0.6,1.5,1,0.75
Kartoffelsuppe sauer, gebunden|350|35||62,1.1,10,1.7,0.7,1,0.1,0.45
Kartoffelsuppe sauer, mit Blut- und Leberwurst|350|35||119,3.5,8,7.9,0.6,1,2.3,0.75
Pariser Käsecremesuppe (mit Schmelzkäse)|350|35||83,2.7,3.7,6.3,0.2,1.7,4.2,1.14
Allgäuer Käsesuppe mit Croutons|60|35||90,3.1,4,6.7,0.3,0.7,4.3,0.84,0.1
Eintopf aus Nudeln, mit Hackfleisch|350|35||134,6.5,13.1,6,0.9,2.2,1.8,0.64
Eintopf aus Nudeln, mit Gemüse und Hühnerfleisch|350|35||93,5.7,11.2,2.6,0.9,0.8,0.8,0.44
Suppe aus Nudeln mit Hühnerfleisch|350|35||56,4.6,2.9,2.8,0.2,0.1,0.9,0.79
Brühreis mit Hühnerfleisch|350|35||171,9.2,20.7,5.6,0.7,0.4,2,0.45
Eingestreute Reissuppe mit Fleischbrühe und Gemüse|350|35||24,1.1,3.4,0.4,0.9,0.9,0.1,0.6
Brühreis mit Rindfleisch|350|35||150,10.3,20.7,2.7,0.7,0.4,1.3,0.45
Grießsuppe geröstet, legiert mit Eigelb|350|35||43,1.4,3.9,2.2,0.8,1.2,0.4,0.69
Grießsuppe geröstet|350|35||36,1.1,4,1.6,0.8,1.2,0.2,0.7
Eingestreute Grießsuppe|350|35||19,0.7,3.6,0.1,0.2,0.6,0.1,0.74
Grünkernmehlsuppe|350|35||51,1.1,2.7,3.9,0.4,0.7,2.3,0.7
Grünkernsuppe geröstet|350|35||35,1,3.6,1.6,1,1.4,0.2,0.7
Haferflockensuppe geröstet, mit Gemüsebrühe|350|35||36,1.1,3.3,1.8,1,1.3,0.2,0.7
Haferschleim|350|35||20,0.8,3.1,0.4,0.6,0,0.1,0.03
Graupensuppe Mecklenburg (mit Gemüsebrühe, getrockneten Pflaumen, Entenfleisch)|350|35||80,4.1,12.5,1,1.8,4.3,0.2,0.49
Gerstensuppe nach Bündner Art mit Speck, geräuchertem Rind- und Schweinefleisch|350|35||106,4.4,5,7.4,0.8,0.9,3,1.25
Brotsuppe (Weißbrot) mit Gemüsebrühe, Tomaten, Champignons und Käse|350|35||74,2.8,5.9,4.2,0.7,1.4,1.5,0.69
Brotsuppe (Schwarzbrot) mit Fleischbrühe, Gemüse und Speck|350|35||68,1.5,4.8,4.3,1.5,1.6,0.9,0.8
Brotsuppe (Schwarzbrot) mit Rosinen, Apfel und saurer Sahne|350|35||76,1.4,11.3,2.4,1.2,6.4,1.1,0.15
Brotsuppe (Schwarzbrot) aufgebrüht mit Gemüsebrühe|350|35||43,0.9,5.1,2,0.7,1.2,0.3,0.75
Gulaschsuppe mit Rindfleisch, Fleischbrühe und Rotwein|350|35||70,4.3,2,4.7,0.2,1.1,1.3,0.67,0.3
Wildsuppe mit Rehfleisch, Speck und Rotwein|350|35||75,7.9,1.9,3.8,0.1,0.1,0.7,0.64,0.2
Gulaschsuppe ungarisch, mit Rindfleisch, Fleischbrühe, Tomaten und Kartoffeln|350|35||59,2.8,3,3.8,0.5,1.3,2.2,0.57
Gulaschsuppe mit Rindfleisch, Zwiebeln und Paprika|350|35||48,3.5,2,2.7,0.6,2,0.5,0.21
Hascheesuppe|350|35||59,2.3,2.2,4.5,0.2,0.3,1.2,0.65
Ochsenschwanzsuppe gebunden|350|35||114,7.8,3,7.2,1,1.5,2.9,0.32,0.5
Geflügelcremesuppe (Huhn)|350|35||109,8.2,1.5,7.8,0.1,0.1,3.1,0.62
Bouillabaisse|350|35||44,8,1.1,0.7,0.4,1.1,0.1,0.54
Aalsuppe Hamburger Art mit Trockenfrüchten|350|35||95,5,5.8,5.4,1.4,5.1,1.5,0.35
Hummersuppe mit Schlagsahne, Weißwein und Bleichsellerie|350|35||64,4,1,4.5,0.3,0.4,2.2,0.62,0.3
Krebssuppe|350|35||32,5,0.4,0.9,0.1,0.1,0.4,0.74,0.3
Fisch-Pichelsteiner mit Seelachs|350|35||92,8,8,2.7,1.3,1.7,0.4,0.23
Karotten-Eintopf mit Schweinebauch|350|35||110,4.6,7.4,6.5,1.6,3.1,2.2,0.34
Kohlrüben-Eintopf mit Kasseler und Kartoffeln|350|35||76,6.8,5.3,2.7,1.4,1.2,1,0.75
Lauch-Eintopf mit Pökelnacken und Kartoffeln|350|35||87,5.5,6,4.2,1.2,1.9,1,1.25
Linsen-Eintopf mit Suppengemüse, Kartoffeln und Wiener Würstchen|350|35||149,7.8,13.4,6,4.6,1.4,1.7,0.79
Linsen-Eintopf mit Suppengemüse|350|35||127,7.5,15.8,2.3,6.1,1.8,0.3,0.61
Linsen-Eintopf mit Suppengemüse und Kartoffeln|350|35||122,6.8,16.2,2,5.6,1.7,0.3,0.54
Gemüse-Eintopf/Gemüsepichelsteiner, mit Rind- und Schweinefleisch|350|35||94,5.2,6,5.1,1.7,2,1.4,0.37
Gemüsesuppe mit Kartoffeln und Rindfleisch|350|35||42,3.5,2.5,1.8,0.8,1.6,0.5,0.54
Gemüsesuppe gebunden|350|35||42,1.2,3.5,2.4,0.9,1.3,1.4,0.65
Gemüse-Eintopf mit Hammelfleisch|350|35||106,4.5,6,6.7,1.7,2,2.4,0.39
Gemüse-Eintopf mit Rindfleisch|350|35||75,5.4,6,2.9,1.7,2,0.6,0.36
Linsen-Eintopf mit Speck|350|35||147,8.5,14.4,4.8,5.6,1.7,1.2,1
Bayerischer Gemüsetopf mit Weißkraut|350|35||58,1.3,7.5,2,2.1,3.3,0.2,0.24
Linsensuppe mit Gemüse|350|35||82,4.5,10,1.9,3.4,1.4,0.3,0.72
Gemüsesuppe mit Graupen|350|35||37,1.3,4.8,1.2,1,1.6,0.1,0.53
Schusterpfanne auf Köthener-Art (mit Kartoffeln, Schweinenacken und Birnen) gebacken|350|35||99,6.2,8.5,4.3,0.9,1.7,1.6,0.47
Linsen-Eintopf mit Wurst und Spätzle|350|35||152,7.8,15,5.7,4.4,1.3,1.6,0.74
Linsensuppe mit Gemüse und gepökeltem Schweinefleisch|350|35||122,7.2,9,5.6,3.1,1.4,1.6,1
Linsen-Eintopf mit Backpflaumen und Blutwurst|350|35||141,7.2,15.2,4.6,4.9,2.7,1.1,0.75
Grüne Erbsensuppe mit Grießklößchen|60|35||78,4.6,9.9,1.4,3.3,1.3,0.7,0.33
Erbsensuppe mit Gemüsebrühe, Suppengrün und Speck, gebunden|350|35||77,4.2,7,2.9,3,1.4,0.7,0.5
Erbsensuppe mit Gemüsebrühe, Suppengrün und Speck|350|35||73,4.1,6,2.9,3,1.4,0.7,0.5
Erbsensuppe mit Gemüsebrühe, Gemüse, Mettwürstchen und Schweinebauch|350|35||116,6.4,5,7.2,2.7,1.1,2.3,0.75
Kichererbsen-Tomaten-Eintopf|350|35||104,4.7,9,4.4,5.2,1.7,1.2,0.3
Weiße-Bohnen-Suppe mit geräuchertem Schweinefleisch|350|35||109,5.5,6.4,6.3,2.6,1,2.1,0.9
Weiße-Bohnen-Eintopf mit Rindfleisch|350|35||82,6.1,8,2.2,2.8,1.5,0.5,0.38
Weiße-Bohnen-Suppe mit Speck|350|35||75,4,6.7,3,2.7,1,0.8,0.75
Tomaten-Eintopf mit Speck, dicken Bohnen und Suppengemüse|350|35||73,4,5.4,3.5,1.7,2.1,1.2,1
Grüne-Bohnen-Suppe mit Gemüsebrühe und Kartoffeln|350|35||33,1.6,5.5,0.2,1.4,2,0.1,0.38
Grüne-Bohnen-Eintopf mit Gemüsebrühe, Kartoffeln, Rindfleisch und Speck|350|35||94,4.7,6,5.4,0.9,1.3,2.2,0.64
Grüne-Bohnen-Eintopf mit Gemüsebrühe, Kartoffeln und Hammelfleisch|350|35||82,3.8,6,4.5,1,1.3,2.1,0.43
Grüne-Bohnen-Eintopf mit Gemüsebrühe und Kartoffeln|350|35||46,1.5,8,0.6,1.1,1.5,0.4,0.43
Grüne-Bohnen-Eintopf mit Gemüsebrühe, Kartoffeln, Birne und Speck|350|35||78,1.6,7,4.6,1.1,2,1.8,0.63
Weiße-Bohnen-Suppe mit Fleischwursteinlage|350|35||97,4.5,6,5.6,2.4,0.9,1.9,0.72
Weiße-Bohnen-Suppe mit Karotten|350|35||58,2.8,7.9,1.1,2.8,1.4,0.1,0.37
Wirsing-Eintopf mit Kartoffeln, Karotten und Speck|350|35||63,2.9,6,2.7,1.4,2.8,0.8,0.75
Wirsing-Eintopf mit Fleischklößchen, Kartoffeln und Karotten|60|35||64,3.6,6,2.5,1.3,2.6,0.8,0.38
Wirsing-Eintopf mit Rindfleisch, Kartoffeln und Karotten|350|35||65,5.7,6,1.7,1.3,2.5,0.6,0.31
Weißkraut-Eintopf mit Hammelfleisch|350|35||119,4.5,5.1,8.4,2.3,5,2.7,0.52
Grünkohl-Eintopf mit Kartoffeln und Schweinebauch|350|35||110,5,6.7,6.4,2.9,1.9,1.8,0.34
Grünkohl-Eintopf mit Kartoffeln und Kochwurst|350|35||80,5.1,6.1,3.3,2.7,1.8,0.8,0.75
Hamburger National (Steckrüben-Kartoffel-Eintopf mit Poularde)|350|35||64,4,5,2.8,1,1.4,0.4,0.1
Westfälischer Bohnen-Eintopf (mit weißen und grünen Bohnen, Kartoffeln, Speck, Kernobst)|350|35||96,5.3,10.1,3,3.8,1.9,1,0.5
Gaisburger Marsch|350|35||79,6.8,6.7,2.6,0.9,0.8,0.8,0.45
Borschtsch (Rote-Bete-Suppe)|350|35||57,4.3,3.4,2.6,0.9,2.2,0.8,0.38
Weißkraut-Karotten-Eintopf mit weißen Bohnen und Hammelfleisch|350|35||130,7.2,6,7.9,3.1,2.3,3.5,0.2
Serbische Bohnensuppe mit Speck|350|35||96,4.8,8,4.2,3.4,1.9,1.1,0.5
Irish Stew (Weißkraut-Kartoffel-Eintopf mit Hammelfleisch)|350|35||113,4.8,7.2,6.9,1.6,2.1,2.7,0.34
Spanisch Fricco (Kartoffel-Eintopf mit Schweinefleisch, Naturjoghurt und saurer Sahne)|350|35||173,7.1,10,11.3,0.8,2.3,5,0.22
Holländischer Eintopf (mit Kartoffeln, Karotten und Mettwürstchen)|350|35||124,6.6,7.6,7.1,1.5,3.4,2.6,1
Bigosch (Eintopf mit Schweinefleisch, Kartoffeln, Sauerkraut und Weißkraut)|350|35||139,6.8,5,9.8,1.5,1.5,3.5,0.75
Chili con carne einfach|350|35||179,11.7,8,10.1,4.3,2.3,3.5,0.59
Vanille-Milchsuppe mit Ei, gebunden mit Stärke|350|35||103,5,9.7,4.8,0,7.7,2.7,0.15
Vanille-Milchkaltschale mit Ei, gebunden mit Stärke|350|35||103,4.7,10.6,4.6,0,8.9,2.7,0.15
Schokoladen-Milchkaltschale gebunden mit Stärke|350|35||86,3.7,9.8,3.5,0,7.7,2.2,0.12
Schokoladen-Milchsuppe gebunden mit Grieß|350|35||87,3.9,10,3.4,0.1,7.4,2.1,0.12
Schokoladen-Milchsuppe gebunden mit Stärke|350|35||115,3.8,13,5.2,0.4,11,3.2,0.11
Vanille-Milchsuppe gebunden mit Grieß|350|35||85,3.7,10,3.3,0.1,7.6,2.1,0.11
Milchsuppe gesüßt, gebunden mit Haferflocken|350|35||102,4.5,11.1,4.2,0.4,9,2.6,0.13
Vanille-Milchkaltschale mit Ei und Fruchteinlage, gebunden mit Stärke|350|35||98,3.3,13.5,3.2,0.7,12.1,1.8,0.1
Haferflockensuppe geröstet, mit Gemüsebrühe und Ei|350|35||39,1.5,3.2,2,1,1.3,0.3,0.7
Buttermilchsuppe gesüßt|350|35||69,3.1,9.9,1.7,0,8.1,1,0.11
Tsatsiki|350|35||81,2.4,3.5,6,0.6,3.5,3.9,0.31
Gurken-Buttermilch-Joghurt-Kaltschale|350|35||34,2.2,3.2,1.1,0.5,3.2,0.7,0.12
Buttermilchkaltschale gesüßt|350|35||68,3.2,11.4,0.6,0.7,10.1,0.3,0.13
Rhabarberkaltschale gebunden mit Stärke|350|35||41,0.3,8.6,0.1,1.6,7.8,0,0.01
Kürbissuppe scharf, mit Sahne|350|35||70,1,3,5.9,0.3,2.4,2.6,0.45
Apfelkaltschale/Apfelsuppe|350|35||51,0.2,11,0.3,1.2,10.4,0.1,0.01
Apfelkaltschale/Apfelsuppe, mit Korinthen|350|35||56,0.3,12.1,0.3,1.2,11.5,0.1,0.01
Kirschkaltschale/Kirschsuppe, gebunden mit Stärke|350|35||67,0.7,15.1,0.2,1.1,13.1,0.1
Pflaumensuppe passiert|350|35||72,0.3,16.6,0.2,1.7,14.1
Aprikosenkaltschale gebunden mit Stärke|350|35||48,0.8,9.9,0.1,1.4,7.8,0,0.01
Holundersuppe mit Apfel und Grießklößen, gebunden|350|35||75,1.9,11.8,1.4,2,9.9,0.3,0.05
Holundersuppe mit Apfel, gebunden mit Stärke|350|35||67,1.4,11.2,0.9,2.1,10.7,0.1,0.01
Heidelbeersuppe gebunden mit Stärke|350|35||79,0.4,15.8,0.4,3.2,14.9,0,0.01
Stachelbeerkaltschale gebunden mit Stärke|350|35||60,0.8,12.6,0.1,1.8,9.2,0,0.01
Johannisbeerkaltschale gebunden mit Stärke|350|35||54,1.2,9.3,0.2,2.3,8.1,0,0.01
Hagebuttensuppe mit Apfel, gebunden mit Stärke|350|35||48,0.7,9.6,0.2,1.3,8.7,0,0.01
Melonenkaltschale|350|35||38,0.7,7.5,0.2,0.5,7.3,0,0.01
Orangenkaltschale|350|35||79,1.2,14.5,1.1,1.8,14.4,0.1,0.01
Biersuppe Berliner Art|350|35||53,1.3,7,1.5,1,1,0.8,0.58,0.6
Biersuppe gesüßt, gebunden mit Stärke|350|35||78,2.4,10.1,2.6,0,7.5,1.3,0.05,0.6
Fischbrühe|350|35||8,1,0,0.4,0,0,0.1,0.74
Bouillon (Fleischbrühe) mit Ei|350|35||29,1.5,0,2.5,0,0,0.8,0.53
Hühnersuppe mit Hühnerfleisch und Suppengemüse|350|35||56,5.5,0.4,3.5,0.5,0.4,1.2,0.69
Gemüsebrühe mit Hühnerfleisch und Reis|350|35||65,5.7,2.5,3.6,0.1,0.4,1.1,0.54
Terlaner Weinsuppe|350|35||70,1.6,0.5,6.5,0,0.5,2.9,0.59,0.4
Gemüsesamtsuppe|350|35||44,0.9,4,2.5,0.8,2,1,0.47
Kürbissuppe mit Kokosmilch|350|35||59,1,4,4.1,0.9,2.5,2.2,0.42
Broccolicremesuppe mit Joghurt und Mandelblättchen|350|35||31,1.9,1.5,1.6,1.3,1.1,0.3,0.47
Paprikacremesuppe|350|35||61,0.9,3.9,4.4,1,3.9,2.4,0.39
Kartoffel-Gemüsesuppe mit Gemüsebrühe|350|35||48,0.9,6,2,0.9,1.6,0.3,0.5
Kartoffel-Eintopf mit Kasseler|350|35||69,4.6,5.3,3,0.8,1.4,0.8,0.75
Fenchelsuppe mit Orangenfilets|350|35||40,0.7,2.2,2.9,0.9,2.1,1.7,0.53
Grüne Erbsensuppe St. Germain|350|35||52,2.7,5.6,1.5,2.2,0.8,0.3,0.07
Tomatensuppe aus Tomatenmark mit Gemüsebrühe|350|35||41,0.7,3,2.8,0.3,1.3,1.7,0.76
Tomatensuppe klar, mit Gemüsebrühe|350|35||15,0.7,2.2,0.1,0.7,2.2,0.1,0.47
Gemüse-Eintopf/Gemüsepichelsteiner|350|35||61,1.7,8,2.1,1.9,2.3,0.2,0.39
Gemüsesuppe mit Kartoffeln|350|35||27,1,2.7,1.2,0.9,1.7,0.1,0.57
Erbsen-Eintopf mit Gemüsebrühe, Suppengrün und Kartoffeln|350|35||83,5.1,10,1.4,5,2,0.2,0.55
Erbsensuppe mit Gemüsebrühe und Suppengrün|350|35||56,3.2,6,1.4,3.2,1.4,0.1,0.35
Kichererbsen-Eintopf|350|35||61,2.6,6,2.5,2.2,1.7,0.3,0.64
Linsen-Eintopf mit Suppengemüse und Spätzle|350|35||133,7.5,17.4,2.3,5.7,1.7,0.3,0.6
Rote-Linsensuppe mit Koriander|350|35||91,4.9,9.4,3.2,2.1,1.9,1.2,0.62
Weiße-Bohnensuppe|350|35||57,3,7.1,1.2,2.9,1,0.1,0.4
Weiße-Bohnen-Eintopf mit Paprika, Tomaten und Ajvar|350|35||64,3.4,8,1.3,2.9,2.7,0.1,0.17
Weiße-Bohnen-Eintopf mit Speck|350|35||87,4.4,8,3.5,2.9,1.7,0.9,0.75
Weiße-Bohnen-Eintopf|350|35||69,3.3,9,1.5,3.1,1.7,0.1,0.4
Grünkohl-Eintopf mit Kartoffeln|350|35||66,2.4,7.5,2.2,3.3,2.2,0.3,0.36
Weißkohl-Eintopf|350|35||68,1.4,5.9,3.7,2.6,5.8,0.3,0.53
Wirsing-Eintopf mit Gemüsebrühe, Kartoffeln und Karotten|350|35||40,1.7,6,0.7,1.5,2.9,0.1,0.33
Pfirsichkaltschale gebunden mit Stärke|350|35||61,0.7,13.6,0.1,1.3,11.7
Rhabarberkaltschale gebunden mit Grieß|350|35||48,0.6,9.9,0.1,1.8,8.2,0,0.01
Haferflockensuppe gesüßt, mit Milch 3,5 % Fett|350|35||103,4.8,10.9,4.3,0.6,7.9,2.6,0.12
Zucchinibratlinge mit Käse gebraten|180|12||221,7.8,13,14.6,3,1.8,3,0.4
Quiche (Mürbeteig) mit Broccoli und Blumenkohl|300|12||170,5.6,12.5,10.4,2,2.4,5.1,0.6
Linsen gekocht, in heller Sauce|180|12||85,5.6,10.8,1.2,4.3,0.8,0.6,0.22
Pilze gedünstet, mit saurer Sahne|180|12||110,4.1,3.5,8.6,2.3,1.9,1.8,0.28
Champignons gedünstet, in heller Sauce mit Sahne|180|12||75,4,4,4.8,2,0.7,2.5,0.3
Champignons gedünstet, in Kräutersauce|180|12||54,3.9,3.9,2.5,1.9,0.4,1.3,0.32
Pilzragout von Champignons, überbacken|180|12||202,11.1,2.6,16.4,1,1.1,5.5,1.5
Champignons gefüllt, überbacken|300|12||220,13.1,3.3,16.8,1.9,1,4.3,1.65
Champignons im Backteig (mit Bier) frittiert|180|12||219,6.8,17.7,13,2.5,0.3,1.3,0.3,0.2
Pfifferlinge gedünstet|180|12||97,4.6,1.5,7.3,3.7,1.1,1,0.43
Pfifferlinge gedünstet, in heller Sauce mit Sahne|180|12||72,4.3,1.6,4.7,3.3,0.7,2.5,0.21
Steinpilze gedünstet|180|12||114,6.6,5.5,6.2,7.2,1.2,0.5,0.41
Steinpilze gedünstet, in heller Sauce mit Sahne|180|12||92,5.7,4.3,4.9,6,1,2.5,0.22
Steinpilze gebraten mit Tomaten|180|12||63,5.2,4.3,1.7,6.3,1.7,0.2,0.28
Kaisergemüse gedünstet, in heller Sauce mit Sahne|180|12||78,2.2,4.6,5.2,2.2,3,2.7,0.43
Leipziger Allerlei gedünstet|180|12||75,2.5,6.4,3.7,2.7,3,0.3,0.3
Gemüsemischung gebraten|180|12||59,2.2,7,1.9,2.9,5.3,0.1,0.4
Karotten und Erbsen gedünstet, in heller Sauce mit Sahne|180|12||83,2.9,8.6,3.3,3.4,4.2,1.7,0.16
Karotten und Erbsen gedünstet|180|12||76,2.4,7.3,3.3,3.1,3.6,0.3,0.22
Ratatouille|300|12||58,1.2,4.6,3.4,1.8,4.5,0.3,0.43
Gemüse mit Käsesauce überbacken|180|12||100,3.7,3.8,7.5,1.7,2.4,4,0.44
Spinat gedünstet, in heller Sauce|180|12||32,2,1.8,1.5,1.7,0.8,0.8,0.32
Spinatgratin mit Käse überbacken|180|12||114,6.6,2.1,8.4,1.7,2.1,2.9,0.53
Blattspinat gedünstet|180|12||70,2.4,1.1,5.8,2.1,0.9,0.4,0.47
Mangold gedünstet, in heller Sauce|180|12||27,1.6,1.5,1.3,1.4,0.7,0.7,0.61
Mangoldtarte (Mürbeteig)|300|12||269,7,13.8,20.3,1.6,1.4,11.4,0.72
Mangold gedünstet|180|12||62,1.9,0.9,5.2,1.8,0.7,0.4,0.82
Wurzelpetersilie gedünstet, in heller Sauce mit Sahne|180|12||100,2.2,8.6,5.9,1.6,3.9,3.1,0.29
Chicoree gedünstet, mit Butter|180|12||84,1.6,1,7.8,0.9,0.7,2.5,0.25
Chicoree gedünstet|180|12||55,1.6,1,4.6,0.9,0.8,0.3,0.26
Bayerisches Kraut gedünstet|180|12||58,1,3.8,3.7,2.2,3.7,0.3,0.18
Bayerisches Kraut gedünstet, mit Speck|180|12||40,1.7,4.5,1.1,2.2,4.4,0.4,0.25
Sauerkraut mit Apfel gedünstet|180|12||33,0.7,3,1,2.6,2.6,0.1,0.64,0.1
Blumenkohl gedünstet, mit Semmelbröseln|180|12||99,2.8,7.9,6,3,2.3,0.5,0.35
Blumenkohl gekocht, mit heller Sauce|180|12||48,1.5,4.3,2.7,1.3,1.2,1.7,0.57
Blumenkohl gedünstet, mit Bechamelsauce|180|12||68,2.5,5.5,3.8,1.4,2.4,2.4,0.31
Blumenkohl gratiniert|180|12||90,5.6,5.4,4.9,2.5,2.8,3.1,0.12
Blumenkohlauflauf|300|12||86,4.9,4.9,5.1,1.3,1.2,2.9,0.7
Blumenkohl mit Käsesauce von Bechamelsauce überbacken|180|12||84,3.9,5.4,5,1.7,2.3,3.3,0.38
Blumenkohl gedünstet|180|12||75,2,4.3,5.3,2.3,1.8,0.5,0.27
Blumenkohl mit Hackfleischfüllung und Käse überbacken|300|12||127,9.4,4,8,1.3,1.2,3.6,0.71
Blumenkohl im Backteig (mit Bier) frittiert|180|12||246,6.5,21.4,14.3,3.4,1.8,1.4,0.28,0.2
Broccoli gedünstet, mit gerösteten Mandelblättchen|180|12||112,4.9,2.5,8.3,3.8,1.6,0.7,0.27
Broccoli gedünstet, mit gerösteten Semmelbröseln|180|12||100,4.1,5.1,6.3,3.2,1.6,0.6,0.26
Broccoli gedünstet, mit Bechamelsauce|180|12||69,3.1,4.3,4,1.5,2,2.4,0.33
Broccoliauflauf|300|12||114,7,3.2,7.8,1.2,1.7,5,0.52
Broccoli gedünstet|180|12||82,3.7,2.4,5.6,3.1,1.4,0.5,0.47
Broccoli im Backteig (mit Bier) frittiert|180|12||234,6.8,17.7,14.2,3.3,1.1,1.4,0.5,0.2
Chinakohl gedünstet, mit geriebenem Käse|180|12||56,2.1,1.4,4.3,1.7,1.2,0.5,0.34
Grünkohl gedünstet, mit westfälischer Mettwurst|180|12||141,6.6,2.7,10.6,4.2,1.4,3,0.75
Grünkohl gedünstet, mit Speck|180|12||103,4.8,3.3,6.7,5.1,1.8,1.3,0.75
Kohlrabi gedünstet mit Petersilie|180|12||80,1.7,3.4,6.3,1.3,3.2,0.5,0.35
Kohlrabi gedünstet, mit heller Sauce|180|12||72,1.4,3.5,5.6,0.9,2.2,1.4,0.52
Kohlrabi gefüllt mit Hähnchenbrustfilet, Reis und Gemüse, überbacken|300|12||96,6.6,7,4.2,1.6,2.8,2.2,0.4
Kohlrabi gedünstet|180|12||80,1.7,3.4,6.3,1.3,3.3,0.5,0.35
Rosenkohl gedünstet|180|12||64,3.4,1.9,4,3.2,1.4,0.3,0.28
Rosenkohl gedünstet, mit zerlassener Butter|180|12||89,3.3,1.8,6.8,3.1,1.4,2.1,0.27
Rosenkohl gedünstet, mit Kochschinken|180|12||58,6.2,1.8,2,3.3,1.3,0.3,0.64
Rosenkohl gekocht, mit Käsesauce von Bechamelsauce|180|12||77,4.3,3.3,4.6,2.1,1.7,3,0.45
Rosenkohl gekocht, mit Bechamelsauce mit Sahne|180|12||103,3.2,3.4,8,2.1,2.1,4.4,0.3
Rosenkohl mit Käse überbacken|180|12||88,5.1,3.2,5.2,3.4,1.4,2.6,0.55
Rosenkohl gedünstet, mit Speck und Zwiebeln|180|12||128,3.4,1.8,11.2,2.8,1.4,3.1,0.74
Rotkohl mit Apfel gedünstet|180|12||62,1,4.9,3.7,1.9,4.6,0.3,0.19
Rotkohl gedünstet|180|12||45,1,2.9,2.8,1.5,2.8,0.2,0.21
Weißkraut gedünstet|180|12||58,1,3.8,3.7,2.2,3.7,0.3,0.23
Weißkraut gekocht, mit heller Sauce|180|12||40,1.1,4,1.8,1.9,2.8,1.1,0.45
Kohlroulade mit Hackfleischfüllung, gedünstet|300|12||107,5.1,4,7.4,1.8,2.9,1.8,0.38
Spitzkohl gedünstet|180|12||57,1,3.6,3.8,2.2,3.5,0.3,0.44
Weinkraut mit Apfel gedünstet|180|12||72,1,5.2,4.3,2.3,5,0.3,0.21,0.6
Wirsing gedünstet, mit Sahne|180|12||80,2.3,3.6,5.7,2.2,3.1,1,0.35
Wirsing gekocht, mit heller Sauce|180|12||40,2,3.6,1.5,1.8,2.4,0.8,0.43
Wirsing gedünstet|180|12||70,2.3,3.7,4.6,2.3,3.2,0.3,0.36
Artischockenviertel gebraten mit Steinpilzen und Speck|180|12||122,6.3,3,7.4,8.9,2.2,1.8,1.25
Artischockenböden mit Fleischfüllung|300|12||84,7.5,2.2,3.6,5.9,2.1,0.5,0.71
Püree von Artischockenböden|180|12||181,2.6,3.3,15.4,9,3.1,5.4,0.9
Fenchelgemüse gedünstet|180|12||36,1.2,2.9,1.5,2.5,2.6,0.1,0.29
Fenchel paniert, gebraten|180|12||116,4,7.4,7.1,2.9,2.7,0.9,0.56
Spargel gekocht, mit Sauce Hollandaise/Holländischer Sauce|180|12||180,2.7,2.9,17.2,1,2.8,10,0.27,0.1
Spargel gekocht, mit heller Sauce|180|12||37,1.6,3.8,1.5,1,2.8,0.9,0.4
Spargel gekocht (ohne Sauce)|180|12||28,1.9,3.9,0.2,1.4,3.8,0,0.23
Spargelauflauf|300|12||164,6,3,13.9,0.7,3,6.5,0.48
Spargel gekocht|180|12||72,2,4.1,4.9,1.4,3.9,0.4,0.51
Lauch/Porree, gedünstet, mit Bechamelsauce|180|12||62,2.4,5,3.3,1.2,3.2,2,0.36
Lauch/Porree, gedünstet|180|12||89,2.3,5,6,2.3,4,0.5,0.69
Zwiebeln gebraten|180|12||66,1.7,9.4,1.8,2.2,9.4,0.1,0.49
Zwiebeln gedünstet, mit saurer Sahne|180|12||73,1.2,5.2,4.9,1.1,5,0.7,0.35
Zwiebeln gedünstet, mit Speck|180|12||56,2.6,4.9,2.5,1.1,4.7,0.3,0.75
Zwiebeln überbacken|180|12||123,4.3,6,8.6,1.4,6,2.1,0.4
Zwiebeln gedünstet|180|12||66,1,4.9,4.4,1.1,4.9,0.3,0.36
Auberginenscheiben gebraten|180|12||159,1.1,4.6,14.2,2.7,4.4,1.1,0.68
Auberginenscheiben frittiert|180|12||76,0.6,3.6,6.1,1.7,3.2,0.5,0.32
Auberginen mit Tomaten gedünstet|180|12||55,0.9,3.6,3.6,1.6,3.5,0.3,0.47
Auberginen gefüllt mit Lammfleisch, Reis und Tomaten, überbacken|300|12||108,7.4,4.1,6.5,1.3,2.4,3.1,0.76
Auberginen-Tomaten-Paprikagemüse geschmort|180|12||143,1.6,7.9,10.7,3.2,7.6,0.8,0.61
Auberginenscheiben im Backteig (mit Bier) frittiert|180|12||239,5.4,20.5,14.3,2.3,2.1,1.5,0.28,0.3
Gurken gedünstet|180|12||67,1.4,2.6,5.3,1,2.6,0.7,0.3
Schmorgurken|180|12||137,1.6,3,12.9,1,3,3.5,0.34
Gurken mit Hackfleischfüllung, geschmort, mit Sauce|300|12||136,7.3,4,9.7,1,2.4,2.8,0.5
Paprikaschoten gebacken, mit Bulgur-Gemüsefüllung|300|12||90,2.7,14,2,2.5,4.3,0.2,0.19
Paprikaschoten mit Hackfleischfüllung, gebacken|300|12||116,7.4,4,7.5,1.3,3.4,2.5,0.3
Paprika gedünstet|180|12||56,1,5.5,2.8,1.9,5.5,0.2,0.24
Paprika-Tomaten-Gemüse gedünstet|180|12||44,1.1,5,1.6,1.9,4.9,0.1,0.65
Paprikaschoten mit Hackfleischfüllung gebacken, in Tomatensauce (aus frischen Tomaten)|300|12||118,5.2,5,8.2,1.3,3.8,1.8,0.29
Paprikaschoten mit Hackfleisch-Reisfüllung gedünstet, in Tomatensauce (aus Tomatenmark)|300|12||139,5.7,8,9.1,1.2,3.6,2,0.39
Paprika-Gurkengemüse gedünstet|180|12||49,1.1,4.5,2.5,1.6,4.5,0.2,0.22
Ganze Tomaten gedünstet, mit Sahne|180|12||83,1.2,3.7,6.6,1.3,3.7,2.2,0.24
Tomatengemüse gedünstet, mit Rosmarin und Salbei|180|12||47,1.2,4.4,2.3,1.5,3.6,0.2,0.27
Tomaten gebacken provenzalische Art|180|12||96,1,3.8,8,2,3.8,0.6,0.48
Tomaten gefüllt mit Oliven und Schafskäse überbacken|300|12||180,6.4,2.4,15.6,1.2,2.4,6.7,1.33
Tomaten gefüllt mit Kräuter-Brot-Parmesan-Mischung, gegrillt|300|12||165,4,8,12.4,2,3.3,2.1,0.83
Tomaten mit Hackfleischfüllung, gebacken|300|12||167,10.6,4,11.8,1.1,2.5,4,0.39
Tomaten mit Käse-Kräuterfüllung, gebacken|300|12||141,4.9,10.2,8.5,1.6,4,2.4,0.61
Tomaten gedünstet|180|12||47,1.2,4.4,2.3,1.5,3.6,0.2,0.27
Zucchinischeiben paniert, gebraten|180|12||154,6.4,12,8.6,1.5,1.9,1.6,0.56
Zucchini-Sahnesauce|180|12||150,2,4,13.6,1.2,3.5,5.4,0.27
Zucchini gedünstet|180|12||70,1.6,4,4.9,1.5,2.5,0.5,0.25
Zucchinipuffer gebraten|180|12||95,4.2,10,4,1.4,1.9,0.6,0.33
Zucchini mit Hirsefüllung und Käse überbacken|300|12||100,3.7,9,5.2,1.3,2.2,1.5,0.44
Kürbis gebacken, in Tomatensauce (aus Tomatenmark)|180|12||80,1,5.3,5.4,3,4.7,0.4,0.42
Kürbis gebacken, in heller Sauce mit Sahne|180|12||96,1.3,5.7,6.9,2.8,4.5,2.8,0.46
Kürbis gebacken, in Paprikasauce von Bechamelsauce|180|12||74,1.6,6.3,4.1,2.8,4.8,1.4,0.41
Kürbis gedünstet|180|12||56,1.3,5,3.2,0.7,4.3,0.3,0.47
Kohlrüben/Steckrüben, gedünstet mit Speck, in heller Sauce|180|12||37,1.4,2.5,1.9,1.8,1.1,1,0.5
Kohlrüben/Steckrüben, gedünstet, in heller Sauce|180|12||52,1.1,2.5,3.7,1.9,1.1,1,0.48
Kohlrüben/Steckrüben, gedünstet|180|12||50,1.2,2.1,3.4,2.6,1.3,0.3,0.35
Karotten/Möhren, gekocht, gebraten|180|12||104,1.2,9.4,5.8,4.3,9.3,0.5,0.45
Karotten/Möhren, gedünstet|180|12||66,0.7,5,4.2,2,5,0.3,0.42
Karotten/Möhren, gekocht, mit heller Sauce|180|12||45,0.8,5.6,1.6,2.2,4.7,0.9,0.45
Karotten/Möhren, gekocht, in Butter geschwenkt|180|12||65,0.9,6.3,3.3,2.9,6.2,1.9,0.37
Karotten mit Erbsen und Bohnen gekocht, in heller Sauce|180|12||52,2,6.2,1.6,2.4,3,0.9,0.52
Karotten und Lauch gedünstet|180|12||60,1,4.8,3.5,2.1,4.8,0.3,0.44
Karotten-/Möhrenpüree|180|12||32,0.8,4.5,0.7,1.8,4.4,0.3,0.47
Schwarzwurzeln gekocht|180|12||51,1.3,7.7,0.4,5,3.6,0,0.34
Schwarzwurzeln gekocht, mit Sauce Hollandaise/Holländischer Sauce|180|12||170,2.1,6,14.2,4,2.9,8.3,0.35,0.1
Selleriepüree|180|12||23,1.1,1.9,0.6,2.3,1.5,0.2,0.55
Selleriescheiben im Backteig (mit Bier) frittiert|180|12||241,5.8,19.3,14.3,4.3,1.8,1.5,0.39,0.2
Selleriegemüse gekocht, in heller Sauce mit Sahne|180|12||65,1.4,2.8,4.7,2.7,1.8,2.5,0.47
Sellerie gekocht, mit Sahne|180|12||31,1.4,2.5,0.8,3.5,2,0.3,0.45
Rote-Bete-Gemüse süß/sauer, gedünstet|180|12||60,1.3,5.3,3.3,1.4,5.3,0.3,0.31
Rote-Bete-Gemüse gedünstet, mit saurer Sahne|180|12||66,1.6,4.7,4.2,1.3,4.7,0.8,0.3
Teltower Rübchen gedünstet, mit Sahne|180|12||77,0.9,5.8,5,2,4.7,1.5,0.4
Grüne Erbsen gedünstet|180|12||118,4.9,10.3,5.3,4.2,1.2,0.4,0.4
Grüne Erbsen gekocht, in heller Sauce|180|12||80,4.8,10.4,1.2,4.1,1.1,0.6,0.32
Erbsenpüree von Trockenerbsen|180|12||77,4.5,7.5,2.3,4.5,1.3,1.2,0.15
Erbsenpüree von grünen Erbsen|180|12||121,4.7,9.8,5.8,4.9,5.6,2,0.26
Erbsen-Mais-Gemüse gedünstet|180|12||90,3.7,8.8,3.6,3.9,4.4,0.3,0.18
Zuckererbsen gekocht, in Butter geschwenkt|180|12||77,3.5,4.1,4.7,2,3,2.9,0.46
Grüne Bohnen gedünstet|180|12||48,1.9,3.1,2.8,1.6,2.1,0.2,0.42
Grüne Bohnen gekocht, in heller Sauce|180|12||34,1.9,3.6,1.1,1.5,2.1,0.6,0.33
Grüne Bohnen gekocht, in Butter geschwenkt|180|12||63,2.1,3.2,4.3,1.8,2.1,2.7,0.33
Dicke Bohnen mit Speck gedünstet, in heller Sauce|180|12||117,3.4,4.6,8.8,3.1,1.5,3.5,0.71
Weiße Bohnen gekocht, in Tomatensauce (aus Tomaten Konserve)|180|12||82,4.4,9,2.1,4.5,1.2,0.2,0.11
Linsengemüse gekocht, mit Suppengrün und Speck|180|12||81,5.3,9,1.8,3.7,0.9,0.5,0.25
Linsengemüse gekocht|180|12||67,4.7,9,0.4,3.9,0.9,0.1,0.14
Mais (Zuckermais) gedünstet|180|12||79,2.7,7.8,3.6,2.3,2.9,0.3,0.17
Tofu gebraten|180|12||199,18.1,1.3,13.1,1.6,1.3,1.4,0.86
Topinambur gedünstet|180|12||72,1.6,2.8,4.3,7.3,2.8,0.4,0.33
Chinakohl gedünstet|180|12||46,1.4,1.3,3.5,1.4,1.2,0.2,0.2
Grünkohl gedünstet|180|12||77,3,3.7,4.3,5.7,1.9,0.3,0.19
Fenchel gekocht|180|12||74,1.3,3.1,5.5,3,2.7,0.4,0.33
Auberginen gedünstet|180|12||46,0.7,2.8,3.2,1.4,2.7,0.3,0.25
Bleichsellerie gekocht|180|12||78,1.2,1.6,6.8,2.6,1.5,0.5,0.56
Romanesco gedünstet|180|12||77,2,4.5,5.5,2.4,1.9,0.5,0.28
Okra gedünstet|180|12||74,1.9,2.8,5,4.2,2.8,0.3,0.25
Weiße Rüben gedünstet|180|12||68,0.8,4.8,4.5,2.3,4.2,0.3,0.45
Pastinaken gekocht, gebraten|180|12||76,2.6,9.8,2.4,2.3,3.1,0.2,0.38
Knollensellerie gedünstet|180|12||44,1.1,1.9,2.8,2.7,1.5,0.3,0.37
Bambussprossen gedünstet|180|12||53,1.3,0.5,5.1,0,0.5,0.4,0.64
Sojasprossen gedünstet|180|12||86,6.4,0.3,6,2.4,0.3,0.5,0.22
Kichererbsen gekocht|180|12||129,6,13.1,4.6,5.1,1.2,0.5,0.11
Bohnen weiß, gekocht|180|12||145,8.5,17.3,2.7,8.8,0.8,0.2,0.15
Dicke Bohnen gedünstet|180|12||92,4.5,5.1,4.9,4.8,1,0.4,0.37
Gemüsebratlinge vegan, gebraten|180|12||152,2.2,12,9.9,3,3.1,0.7,0.24
Gemüsewaffeln pikant|180|12||182,9.4,18.6,6.9,4,2.7,1.6,0.47
Kichererbsenbratlinge gebraten|180|12||190,9.4,22,5.1,9.3,1.6,0.7,0.4
Kichererbsensnack gebacken|180|12||231,8.9,17,10.5,16.3,2.8,0.9,1.61
Linsenbratlinge gebraten|180|12||200,10.6,25.5,4.9,5.8,1.6,0.8,0.43
Linsenbratlinge vegan, gebraten|180|12||158,8.2,19.6,3.5,7.3,2.6,0.4,0.1
Champignons gedünstet in Essig, eingelegt in Rapsöl|180|12||159,3.9,4.2,13.7,2.1,1.3,1,0.65
Gemüsemischung Kaisergemüse, gekocht (ohne Sauce)|180|12||31,2,3.9,0.4,2.6,2.7,0.1,0.28
Chicoree gedünstet, mit Käsesauce von Bechamelsauce gratiniert|180|12||116,3.5,3.1,9.7,0.6,1.6,4.8,0.49
Chicoree mit Speck geschmort|180|12||59,3.4,2.6,3.6,0.9,1.7,1.5,0.75
Spinatauflauf/Spinatpudding|300|12||123,5.3,12.2,5.5,1.9,1.3,2.6,0.71
Kohlroulade mit Reis-Schinkenfüllung, gedünstet|300|12||113,4.8,7.5,6.6,1.9,3,1.1,0.62
Kohlroulade gedünstet, vegan gefüllt mit Hirse, Tomaten und Tofu|300|12||54,2.8,7.5,1.1,1.6,2.3,0.1,0.27
Kohlroulade gedünstet, vegetarisch gefüllt mit Hirse, Tomaten und Schafskäse|300|12||69,3,7.4,2.7,1.4,2.3,1.3,0.45
Artischocken gedünstet mit Orangensaft|180|12||63,1.6,3.5,3.4,5.6,3.5,0.3,0.51
Artischocken gekocht|180|12||53,2.8,3.2,0.2,13.1,3,0,0.93
Artischocken gekocht, mit Butter|180|12||94,2.7,3.1,5,12.3,2.9,3.1,0.88
Lauch gedünstet, mit Butter und Käse|180|12||108,3.3,5,7.8,2,3.7,4.9,0.29
Spargelschinkenröllchen mit Käse überbacken|180|12||136,14.5,0.9,7.9,0.6,0.8,3.4,1.33
Zwiebeln gefüllt mit Champignons und Hackfleisch, geschmort|300|12||233,10.6,6.3,18.2,1.3,2.9,4.8,0.87
Antipasti von gegrillter Paprika|180|12||105,1,5.7,7.9,2.3,5.7,1,0.24
Kürbis gebacken|180|12||69,1.3,6.7,3.2,3.9,5.8,0.2,0.37
Kürbisrösti gebacken|180|12||185,5.2,9.7,13.3,3,3.5,1.5,0.57
Zucchini mit Hackfleischfüllung und Käse überbacken|300|12||116,5.5,3,8.9,1,1.7,2.7,0.38
Grüne Bohnen gekocht|180|12||28,2.2,3.4,0.2,1.9,2.2,0.1,0.22
Grüne Erbsen in Sahne gedünstet|180|12||182,5.4,11,11.9,4.2,1.8,3.9,0.42
Kidneybohnen gedünstet|180|12||127,6.8,12,3.7,9.2,1.2,0.3,0.85
Linsen gekocht, mit gedünstetem Suppengemüse|180|12||121,7.2,13.6,2.9,5.7,0.9,0.3,0.24
Käsealternative Mozzarella-Art, vegan|180|12||188,1.8,1.3,19.4,0.4,0,1.8,0.12
Tofu vegan paniert, gebraten|180|12||233,15.7,14.2,11.9,2.6,1,1.4,0.48
Karotten/Möhren, gekocht|180|12||40,0.8,6.5,0.4,3,6.4,0.1,0.31
Kohlrabi gekocht, vegetarisch gefüllt mit Frischkäse und Erbsen|300|12||73,2.3,4.9,4.5,1.5,2.8,2.3,0.62
Kohlrüben/Steckrüben, gedünstet, mit Speck|180|12||27,1.6,2,0.8,2.5,1.2,0.3,0.5
Röstzwiebeln|180|12||161,2.5,15.1,9.5,2.3,7.3,0.7,0.03
Rote-Bete-Gemüse gedünstet|180|12||59,1.3,4.8,3.4,1.5,4.8,0.3,0.32
Selleriegemüse gekocht|180|12||26,1.3,2.4,0.3,3.7,1.8,0.1,0.4
Rahmkartoffeln/Niedernauer Kartoffeln, gebraten|200|21||158,4.4,13.8,9.1,1.6,1.8,2.2,0.35
Brühkartoffeln mit Gemüsebrühe und Gemüse|200|21||73,1.5,12.3,1.7,1.2,1.1,0.1,0.27
Bouillonkartoffeln (mit Fleischbrühe)|200|21||59,1.5,12.6,0.1,1,0.6,0,0.16
Petersilienkartoffeln|200|21||76,2,15.6,0.1,2.1,0.7,0,0.01
Kartoffelgemüse mit Kräutersauce|200|21||79,1.6,10.7,3,1.3,0.9,1.8,0.29
Bechamelkartoffeln|200|21||79,2.2,11.4,2.5,1.3,1.5,1.6,0.2
Kartoffelgulasch|300|21||75,1,10.1,3.2,0.9,1.8,0.5,0.38
Kartoffelschichtspeise mit Sauerkraut und Kochschinken, überbacken|300|21||89,5.2,7.3,3.6,2.1,1.3,1.4,0.81
Kartoffelschnee|200|21||96,2,16.7,2.1,1.4,0.9,0.6,0.22
Kartoffelbrei mit Milch 3,5 % Fett|200|21||78,1.9,11,2.7,0.8,1.3,1.7,0.52
Kartoffel-Karottenpüree mit Milch 3,5 % Fett|200|21||82,2.1,11.7,2.6,1.2,2.5,1.6,0.26
Kartoffel-Rosenkohlpüree mit Milch 3,5 % Fett|200|21||80,2.6,10.8,2.5,1.5,1.7,1.6,0.25
Kartoffelpüree mit Milch 1,5 % Fett|200|21||85,2.4,12.8,2.5,0.9,1.8,1.6,0.3
Kartoffelauflauf/Kartoffelring|300|21||177,7.1,11.1,11.4,0.9,0.6,5.8,0.6
Herzoginkartoffeln gebacken|200|21||128,4.7,15,5.1,1.4,0.8,1.6,0.79
Butterkartoffeln|200|21||106,2,15.1,3.7,2,0.6,2.3,0.18
Bäckerin-Kartoffeln vegetarisch|200|21||105,1.7,13,4.8,1.3,2.8,1.2,0.63
Eierkartoffeln mit Tomaten, überbacken|300|21||97,3.2,7.5,5.6,1.2,2.4,2.1,0.2
Tomatenkartoffeln gedünstet|200|21||100,1.8,13,4.2,1.5,2.4,0.3,0.37
Kartoffelgratin ohne Käse|200|21||117,2.4,15,5,1.2,1.8,2.5,0.32
Kartoffel-Tomaten-Gratin mit Mozzarella|200|21||97,2.8,9.1,5.2,1,1.8,2.9,0.41
Kartoffel-Kohlrabi-Gratin mit Käse|200|21||103,3,12,4.4,1.3,2.5,2.2,0.28
Kartoffelgratin mit Spinat|200|21||136,5.9,10,7.8,1.2,1.4,4.3,0.35
Kartoffelgratin mit Lauch|200|21||136,4.6,9,8.8,1,2.3,4,0.3
Kartoffeln (als Pellkartoffeln) gebraten|200|21||200,2.9,18.7,11.9,3.4,0.8,0.8,0.01
Kartoffeln geschält, roh gebraten|200|21||222,2.9,22.6,12.8,2.8,1.1,0.9,0.01
Bratkartoffeln aus rohen Kartoffeln, mit Zwiebeln|200|21||221,2.9,22.5,12.7,2.8,1.1,0.9,0.43
Bratkartoffeln mit Speck und Zwiebeln|200|21||204,4.1,16.9,12.7,3,1.1,1.5,0.75
Kümmelkartoffeln gebacken|200|21||138,2.5,22.6,3.8,1.7,1.8,0.3,0.33
Bratkartoffeln gesüßt|200|21||197,2.4,18.8,11.9,2.4,1.3,0.8,0.44
Speckkartoffeln gedünstet|200|21||68,2,12,1.1,1,0.6,0.4,0.5
Tiroler Geröstel gebraten|200|21||216,10.7,9.7,14.6,1.3,1.3,1.8,0.28
Bratkartoffeln mit Ei|200|21||198,4.5,13.8,13.4,1.9,1,1.2,0.3
Kartoffelkroketten mit Käse|200|21||248,6.3,27.3,12,2.8,1,1.5,0.32
Kartoffelkroketten mit Karotten und Erbsen in heller Sauce mit Sahne|200|21||174,4.6,18.8,8.2,3.1,2.4,1.4,0.23
Kartoffelkroketten aus Brandteig|200|21||264,6.2,24.1,15.3,2.4,1,3.3,0.45
Kartoffelpuffer/Reibekuchen, gebraten|200|21||206,4.2,18.1,12.6,1.5,1.1,1.1,0.52
Kartoffelpuffer/Reibekuchen (mit saurer Sahne und Grieß) gebraten|200|21||185,3.6,21.6,8.9,1.8,1.5,0.9,0.38
Reibekuchen rheinisch gebraten, mit Apfelmus und Preiselbeeren|200|21||175,3.1,19.2,9.2,1.6,6.7,0.8,0.38
Kartoffel-Gemüse-Kuchen|200|21||95,4.4,8.7,4.2,1.9,1.7,1.6,0.31
Kartoffelküchlein mit Käse gebraten|200|21||247,7,21.1,14.4,2.3,0.6,2.5,0.3
Kartoffelbratlinge mit Zwiebeln gebraten|200|21||219,3.7,18.9,13.7,2.4,1.8,1.1,0.34
Schupfnudeln gegart|200|21||103,3.6,19.2,0.8,2.1,0.5,0.2,0.23
Schupfnudeln gegart, gebraten|200|21||243,4.5,24.1,13.6,2.7,0.7,1.1,0.29
Kartoffelpudding|200|21||157,6.7,10.8,9.4,0.9,0.7,4.7,0.58
Thüringer Klöße (Mischung aus rohen und gekochten Kartoffeln)|200|21||77,1.8,15.7,0.5,1.3,0.8,0.3,0.24
Thüringer grüne Kartoffelklöße (mit Grieß)|200|21||113,2.8,16.3,3.8,1.2,1.6,2.3,0.3
Kartoffelklöße von gekochten Kartoffeln|200|21||137,3.8,23.4,2.6,2.1,0.7,1.4,0.44
Kartoffelklöße gebraten mit Eiermilch, mit Butterbröseln und Kompott aus Trockenfrüchten|200|21||253,5.5,26.5,13.1,2.5,12.5,2.5,0.51
Kartoffelklöße von gekochten Kartoffeln, gebraten mit Eiermilch|200|21||267,7,18.8,17.8,1.6,1.6,2.9,0.66
Kartoffelklöße von rohen Kartoffeln|200|21||87,2.1,15.1,1.8,1.2,1.1,1.1,0.21
Wickelklöße|200|21||150,5.8,24.9,2.5,2.4,0.7,0.8,0.5
Kartoffelmaultaschen gefüllt mit Pflaumen, gebacken|200|21||153,2.5,19.7,6.7,1.8,7.9,1,0.1
Himmel und Erde (Äpfel und Kartoffeln) mit gebratenem Speck|300|21||129,1.7,13.2,7.4,1.4,3.2,2.3,0.55
Labskaus|300|21||127,7.7,7.2,7.2,1,2.1,1.2,1
Weißes Bohnenpüree|200|21||158,8,16,5,8.3,1.2,0.4,0.14
Broccolipüree mit Milch 1,5 % Fett|200|21||45,3.8,3.2,1.5,1.7,2.7,0.7,0.3
Kürbis-Kartoffelpüree mit Milch 1,5 % Fett|200|21||78,2.1,10.8,2.7,1,2.6,1.2,0.32
Süßkartoffeln gedünstet|200|21||124,1.4,21.3,3.1,2.7,4.6,0.2,0.4
Folienkartoffeln gebacken|200|21||90,2.1,19.4,0.1,1.5,1.5,0,0.43
Kartoffeln gekocht, mit gebratenem Hähnchenfleisch und Kräutersauce von Bechamelsauce|200|21||97,8.8,10.2,2.2,0.8,1,1.1,0.16
Kartoffeln mit Schale gekocht|200|21||87,2.1,18.8,0.1,1.4,1.5,0,0.12
Süßkartoffeln und Broccoli gedünstet, mit gekochtem Rindfleisch und heller Sauce|200|21||115,8.8,8.4,4.7,2,2.2,1.1,0.4
Kartoffelsouffle mit Bacon|200|21||174,10.3,9.6,10.2,0.8,1.5,3.5,1.25
Kartoffelsouffle mit Broccoli|200|21||135,7.3,7.3,8.2,1.3,1.6,1.5,0.54
Ofenkartoffeln mit Zwiebeln|200|21||130,2.4,20.7,3.7,1.7,2.4,0.3,0.2
Schinkenkartoffeln mit saurer Sahne und Käse überbacken|300|21||201,8.5,11.8,13.1,0.9,2.1,4.2,1
Kartoffeltaschen mit Kräuter-Frischkäse-Füllung, gebraten|200|21||293,5.3,21.2,20.2,2.3,1.7,5.1,0.42
Kirschknödel mit Zucker und Zimt|200|21||197,2.9,24.1,9.5,1.7,9.8,6.1,0.37
Zwetschgenknödel mit Zucker und Zimt|200|21||165,2.3,20.9,7.7,1.6,8.8,5,0.3
Vollkorn-Nudeln mit Mandelpesto|350|25||205,8.6,14,11.9,3.7,0.6,2.1,0.41
Vollkorn-Nudeln mit Sardellen-Kräuter-Pesto|350|25||147,6.2,12.5,7.3,2.9,0.3,1.4,0.91
Vollkorn-Nudeln mit Roquefortsauce|350|25||254,8.8,10.8,19,2.1,1,9.1,1.03
Vollkorn-Nudeln mit Bologneser Sauce|350|25||166,9.2,9,9.8,2.2,1.6,3,0.53
Vollkorn-Nudeln mit Tomatensauce|350|25||91,3.9,12.4,2.3,2.5,1.3,0.9,0.52
Vollkorn-Nudeln mit gedünstetem Kaisergemüse|350|25||95,4.2,11.5,2.9,3.1,1.5,0.4,0.3
Milchnudeln (Nudeln) mit Rosinen|350|25||165,5.7,23.9,4.9,0.9,10.8,3.1,0.22
Spätzle mit Sauerkraut (Krautspätzle)|350|25||83,3.2,11.9,1.8,2.1,2.3,0.3,0.53
Spätzle mit Käse (Käsespätzle)|350|25||155,8,16.6,5.8,1.6,1.8,3.1,0.43
Nudeln mit gebackenem Kürbis, in heller Sauce mit Sahne|350|25||128,3.7,14.6,5.6,2.5,2.8,2,0.49
Spätzle mit Gulasch einfach (mit Rindfleisch)|350|25||133,11.2,8,6.1,0.7,0.5,1.5,0.6
Auflauf aus Nudeln, mit Kochschinken|350|25||196,9.9,19.5,8.4,1,1.4,4.1,0.55
Vollkorn-Nudeln mit Spinat und Tomaten Konserve, überbacken|350|25||89,5.2,10,2.5,2.7,1.3,1,0.47
Auflauf aus Nudeln mit Pilzsauce von Bechamelsauce und Gouda überbacken|350|25||165,6.8,20,5.9,2.2,1.4,2.8,0.61
Schinkenfleckerl (Auflauf aus Nudeln mit Kochschinken und saurer Sahne)|350|25||204,11.5,19.4,8.6,1.5,0.5,1.5,1
Nudeln, gebraten mit Kochwurst und Eiern|350|25||191,9.6,16.3,9.4,0.9,0.8,2.7,0.56
Nudeln, gebraten mit Ei|350|25||159,7.8,19.9,5.1,1,0.7,0.9,0.29
Nudeln mit Butterflöckchen|220|25||164,5,23.3,5.3,1.3,0.6,3.2,0.34
Nudeln mit Roquefortsauce|350|25||234,7.7,16.7,15,0.9,1.1,7.3,0.93
Nudeln gebraten mit Thunfisch|350|25||117,6.6,17,2.2,1.3,1.2,0.3,0.4
Nudeln, mit Tomatensauce (aus frischen Tomaten) mit Sardellen|350|25||135,4.3,18.7,4.4,1.4,2.1,0.5,0.67
Nudeln, in Öl geschwenkt, mit gekochtem Broccoli und Sardellen|350|25||140,5,17.7,5,1.9,0.9,0.7,0.73
Nudeln, mit Auberginen gedünstet mit Tomaten und Ricotta|350|25||94,3.1,13,2.8,1.5,2.3,0.6,0.28
Nudeln mit Tomatensauce (aus Tomatenmark) mit Speck|350|25||189,4.8,16,11.5,1,1.1,3.2,0.73
Nudeln gebraten mit Gemüse und Ei|350|25||122,6.1,14.2,4.2,1.5,1.5,0.8,0.4
Nudeln, mit Kalbsgulasch|350|25||115,11.4,10.4,2.9,0.7,0.7,0.5,0.59
Nudeln mit gedünsteten Tomaten und Petersilie|350|25||126,4.9,18.2,3.4,1.3,1.3,0.9,0.39
Nudeln mit Muschelsauce|350|25||114,5.7,15.7,2.9,1.1,1,0.5,0.56
Nudeln mit gebratenem Hähnchenbrustfilet und heller Sauce|350|25||129,12.1,13.4,2.8,0.7,0.4,1.5,0.43
Nudeln gebraten mit Steinpilzen und Tomaten|350|25||109,4.4,17,2.2,2.2,1,0.3,0.36
Nudeln mit Kochschinkenwürfeln und heller Sauce|350|25||146,11.4,13.9,4.6,1.1,0.4,1.8,1.15
Nudeln, grün, mit Gorgonzolasauce|350|25||189,7.9,13.5,11.2,1.1,0.6,5.8,0.93
Maultaschen Schwäbische Art (mit Hackfleisch) gegart|350|25||132,10.4,8,6,2.2,0.6,1.8,1.24
Maultaschen Schwäbische Art (mit Hackfleisch) in Butter geröstet|220|25||176,10,7.7,11.2,2.1,0.6,4.9,1.19
Maultaschen Schwäbische Art (mit Hackfleisch) gegart, mit gebratenen Zwiebeln|350|25||116,8.2,8.4,5,2.2,2.9,1.4,1.05
Maultaschen Schwäbische Art (mit Hackfleisch) gebraten|350|25||190,10.1,7.8,12.7,2.1,0.6,2.2,1.21
Maultaschen Schwäbische Art (mit Hackfleisch) gebraten mit Ei|350|25||190,10.8,5.4,13.6,1.5,0.5,2.3,0.94
Ravioli, vegetarisch gefüllt, mit gekochtem Gemüse in heller Sauce|350|25||92,4.6,10.2,3.3,1.5,1.6,1.4,0.44
Nudeln mit Basilikum (mit Salz gekocht)|220|25||160,6.5,25.2,3.2,2,0.2,0.6,0.43
Nudeln, gebraten mit Ei, Paprika und Hähnchenfleisch|350|25||149,11.8,14.6,4.4,1.4,2.5,0.7,0.21
Nudelpudding (Nudeln) mit Kochschinken|350|25||149,9.8,15.2,5.2,0.6,0.8,2.4,0.6
Gratin aus Nudeln und Spinat|350|25||183,6.9,15,10.3,1.2,1.2,6.2,0.78
Maultaschen mit Spinatfüllung gegart|350|25||96,4.4,13,2.5,1.7,0.6,0.4,0.37
Maultaschen mit Spinatfüllung, gegart in Gemüsebrühe|350|25||42,2,5.7,1.1,0.7,0.6,0.2,0.55
Ravioli, gefüllt mit Rinderhackfleisch|350|25||144,7.6,17,4.8,1.4,0.2,1.5,0.43
Ravioli, vegetarisch gefüllt mit Spargel und Ricotta|350|25||113,6,12.2,4.2,1.1,0.9,1.8,0.4
Milchreis gesüßt, mit Milch 3,5 % Fett, Rosinen und Pistazien|320|29||155,4.9,23.5,4.3,1,7.8,2.3,0.11
Milchreis gesüßt, mit Milch 3,5 % Fett|320|29||139,4.9,22.4,3.2,0.6,5.3,2,0.11
Milchreis gesüßt, mit Milch 3.5 % Fett, gebräunter Butter, Zucker und Zimt|320|29||152,4.8,22.8,4.5,0.6,6.3,2.9,0.11
Milchreis gesüßt, mit Milch 3,5 % Fett, Zucker und Zimt|320|29||142,4.8,23.2,3.2,0.6,6.5,2,0.11
Milchreis gesüßt, mit Milch 3,5 % Fett und Fruchtmischung|320|29||126,3.9,21.5,2.5,0.9,8.3,1.5,0.08
Milchreis gesüßt, mit Milch 3,5 % Fett und Beerenmischung|320|29||113,3.8,18.1,2.4,1.5,5.6,1.4,0.08
Milchreis gesüßt, mit Milch 3,5 % Fett und Rosinen, aufgezogen, gebacken|320|29||140,4.1,20.8,4.3,0.6,10.7,2.7,0.11
Milchreis gesüßt, mit Milch 3,5 % Fett und Kompott aus Trockenfrüchten|320|29||167,4,31,2.4,1.9,17.7,1.4,0.09
Reisbrei gesüßt, mit Milch 3,5 % Fett|320|29||129,5,14.4,5.7,0.3,5.5,3.2,0.13
Apfelreis mit Milch 3,5 % Fett|320|29||116,3.3,17.4,3.4,1,8.9,2.1,0.08
Reis Trauttmansdorff|320|29||144,3.2,22,4.7,0.8,11.5,2.6,0.07
Reispfannkuchen gebraten, mit Kompott|320|29||188,5.1,22.7,8.3,1.4,6.8,1.5,0.15
Kaiserreis (Milchreis gesüßt, mit Sahne und Sauerkirschen)|320|29||138,3,14.8,7.3,0.7,6.7,4,0.07
Butterreis|200|29||153,2.5,23.2,5.4,0.7,0.1,3.4,0.07
Reis mit gedünsteter Paprika|200|29||109,2.3,21.6,1.3,1,1.1,0.1,0.06
Reis mit gedünsteten Champignons|200|29||113,2.7,21.9,1.4,0.9,0.2,0.1,0.08
Reis mit gedünsteten Tomaten|200|29||98,2.2,19.2,1.2,1,1.2,0.1,0.12
Reis mit Tomatenmark|200|29||112,2.4,22.3,1.3,0.9,1,0.1,0.18
Reis mit gebratenen Zwiebeln|200|29||101,2.3,21,0.6,1.1,2.4,0.1,0.24
Reis mit gedünstetem Gemüse und Kochschinken|200|29||107,3.8,17.5,2.2,1,0.9,0.2,0.25
Reis mit Pilzsauce|200|29||95,2.2,15.7,2.4,1.1,0.7,1.3,0.29
Reis unpoliert, gedünstet|200|29||169,2.9,24.8,6.2,1.4,0.5,0.5,0.1
Reis poliert, gedünstet|200|29||122,2,19,4,0.7,0.3,0.3,0.08
Risi-Pisi (gekochter Reis mit gedünsteten grünen Erbsen)|320|29||109,3.6,19.4,1.2,2.7,2.3,0.1,0.05
Grünkernrisotto mit Champignons|320|29||124,3.9,16.8,3.8,3.9,1.8,0.4,0.52
Risotto gedünstet mit Gemüsebrühe|320|29||153,2.9,25.8,4.1,0.9,1,0.4,0.44
Schinkenrisotto|320|29||148,5,22.5,4,0.8,0.9,0.4,0.5
Reisrand|320|29||185,5.3,20,9.2,0.6,0.1,6,0.13
Reiskroketten mit Parmesan|320|29||290,6,31.6,15.3,1.2,1.2,1.8,0.85
Reisauflauf mit Karotten, Erbsen und Pilzen|320|29||152,6.2,18.2,5.4,2.6,2.8,1.6,0.68
Reisauflauf gesüßt, mit Apfel|320|29||144,4.2,21.9,4.2,1.2,7.5,2.6,0.11
Reisauflauf gesüßt|320|29||168,5.3,24.3,5.3,0.7,5.8,3.4,0.14
Reisauflauf mit Kochschinken und Käse|320|29||177,9.5,15.4,8.3,0.6,1,3.7,0.86
Reis gedünstet mit Pfifferlingen|320|29||141,3.9,20.2,4.5,2.1,0.6,0.4,0.52
Gemüsereis mit Wurzelgemüse und Käse|320|29||134,3.8,18,4.6,2.2,2.3,0.9,0.59
Curryreis mit Mandeln|200|29||147,2.7,20.9,5.6,0.9,0.2,0.4,0.09
Curryreis|200|29||136,2.2,21.3,4.5,0.7,0.1,0.3,0.09
Risi-Pisi mit gebratenen Shrimps|320|29||110,7.4,15.3,1.6,2.1,1.8,0.2,0.12
Käsepilaw (Reis mit Zwiebeln und Käse)|320|29||187,5.9,25.1,6.7,1,1.3,4.3,0.65
Pilaw (Reis mit Zwiebeln und Butter)|320|29||167,3.1,27.4,4.7,1.1,1.4,3,0.55
Pilaw, Serbisches Reisfleisch|320|29||191,6.9,14,11.6,1.3,1.1,4.4,0.48
Wildreismischung gedünstet|200|29||170,4.4,24.8,5.6,1.4,0.5,0.4,0.11
Brühreis (mit Gemüsebrühe)|320|29||142,3.1,28.9,1.3,0.9,0.5,0.8,0.59
Reisflockenbrei, mit Wasser, Apfelsaft und Rapsöl|320|29||127,2.1,21.7,3.4,0.7,1.6,0.3,0.01
Leberrisotto/Leberreis|320|29||153,7.8,19.5,4.7,0.7,0.8,0.7,0.5
Milchreis gesüßt, mit Reisdrink|320|29||166,1.9,30.1,4.1,0.6,7.1,1.1,0.1
Milchreis gesüßt, mit Sojadrink|320|29||104,4.2,18.4,1.1,1.8,1.2,0.2,0.06
Milchreis gesüßt, mit Mandeldrink|320|29||138,3.6,23.3,3.2,1.1,1.7,0.3,0.11
Reisauflauf mit Spargel und Käse|320|29||163,7.8,18.2,6.3,0.9,1.1,3.4,0.48
Sushi vegan, gefüllt mit Gemüse|320|29||97,2.3,16.8,1.9,1.4,0.8,0.4,0.13
Porridge, mit Milch 3,5 % Fett und Kakaopulver|250|28||134,6.4,14.9,4.9,2.2,4.2,2.5,0.11
Vollkornpizza mit Tomatensauce, Mozzarella, Tomaten, Zwiebeln, Oliven|420|28||207,7.5,17,11.2,3.9,2.4,3.5,0.89
Vollkornpizza mit Tomatensauce, Gemüse, Mozzarella und Champignons|420|28||181,7,16,9.1,3.6,2.3,2.9,0.56
Pizza quattro formaggi (mit Käse)|420|28||354,14.7,26,20.6,2.3,0.1,8.3,1
Zwiebelkuchen schwäbisch, mit Speck|200|28||180,5.7,17,9.4,1.8,4.6,3.4,0.5
Blätterteigtaschen gefüllt mit Spinat, Schafskäse und Pinienkernen, gebacken|200|28||338,7.9,14.7,26.9,2,0.9,10.5,0.99
Frühlingsrollen gefüllt mit Gemüse, Schweinefleisch und Krabben, frittiert|200|28||342,11.4,27.7,20,2.7,1.4,2.6,0.53
Pfannkuchen/Eierkuchen, mit Milch 1,5 % Fett, gebraten ohne Fett|200|28||195,8.9,32.2,2.9,2.2,2.6,1.1,0.35
Pfannkuchen/Eierkuchen, mit Milch 1,5 % Fett, gebraten|200|28||211,8.8,31.6,5,2.1,2.5,1.2,0.35
Zwiebelkuchen ohne Speck|200|28||169,4.9,17,8.6,1.8,4.8,2.9,0.35
Vollkornpfannkuchen/Vollkorneierkuchen, mit Milch 3,5 % Fett, gebraten|200|28||231,9,17,13.4,2.9,2.7,2.5,0.28
Pfannkuchen/Eierkuchen, mit Milch 3,5 % Fett, gebraten|200|28||267,8.3,30.1,12.1,2,2.5,2.1,0.33
Quarkpfannkuchen, gebraten|200|28||196,7.6,17.1,10.5,1.1,1.8,1.5,0.15
Speckpfannkuchen gebraten|200|28||275,10.2,24.8,14.6,1.7,2.2,3.5,1.25
Buchweizenpfannkuchen, gebraten|200|28||259,7.5,31.5,10.8,2.7,0.5,1,0.18
Pfannkuchen/Eierkuchen, gebraten, gefüllt mit gedünsteten Pilzen und saurer Sahne|200|28||192,6.3,17.4,10.4,2.2,2.3,1.9,0.3
Pfannkuchen/Eierkuchen, gebraten, gefüllt mit gedünstetem Rahmspinat|200|28||205,9.4,13.6,12.1,1.8,1.6,3.9,0.55
Pfannkuchen/Eierkuchen, gebraten, gefüllt mit gedünstetem Mischgemüse|200|28||143,4.6,14.8,6.7,2.3,2.7,1,0.33
Grießpudding salzig, mit Käse und Petersilie|200|28||167,6.9,17,7.8,0.7,2.8,3.6,0.35
Bananenmilch mit Milch 3,5 % Fett|200|28||71,2.5,9.4,2.3,0.5,8.9,1.4,0.05
Erdbeermilch mit Milch 1,5 % Fett|200|28||54,2.4,8,1.1,0.7,7.9,0.6,0.05
Mehlschmarren (süddeutsche Mehlspeise) gebraten|200|28||254,7.8,29.9,11,1.9,4,1.9,0.14
Mehlpüfferchen gebraten|200|28||284,7.3,38.7,10.5,2.3,12,1.6,0.45
Fränkische Mehlklöße|200|28||218,9.6,35.4,3.6,2.7,1,1.1,0.98
Fränkische Mehlklöße mit Kompott aus Trockenfrüchten|200|28||208,6,38.7,2.1,3.5,17.9,0.6,0.57
Grießbrei einfach, gesüßt|250|28||100,4.3,12.9,3.4,0.3,6.7,2.1,0.11
Grießbrei gesüßt, mit Butter und Ei|250|28||114,4.6,12.2,5.1,0.3,6.3,3,0.11
Grießauflauf mit Käse|250|28||198,7.9,15.1,11.7,0.7,3.1,6.8,0.17
Hirse gedünstet|200|28||162,4.4,24.8,4.8,1.3,0.2,0.5,0.22
Haferflockenbrei gesüßt, mit Butter und Ei|250|28||137,6,12.3,6.8,1.3,6.1,3.6,0.14
Spinatnocken|200|28||148,6.6,12.3,7.8,1,2,4.6,0.82
Butternockerln|200|28||309,9.2,27.2,17.6,2.1,0.3,9.9,0.54
Semmelknödel|200|28||179,7.5,21.7,6.6,1.5,2.5,1.5,1.17
Serviettenknödel|200|28||170,8.2,22.3,5,1.5,2.5,1.4,1.11
Tiroler Speckknödel|200|28||201,7.6,21.5,9,1.8,2.9,4.3,1.25
Schinkenknödel|200|28||181,9.8,19.9,6.5,1.4,2.4,1.5,1.35
Böhmische Knödel|200|28||229,8.2,27.6,9,2,1.9,1.5,1.25
Grießklöße|200|28||159,6.6,14.7,8,0.9,2.4,2.9,1.16
Germknödel|200|28||287,7.1,41,9.7,3.3,13.9,1.2,0.21
Rohrnudeln (aus Hefeteig mit Wasser zubereitet) gebacken|200|28||347,6.7,46,14.5,2.8,10,4.7,0.52
Polenta (Maisbrei zubereitet mit Wasser, Rapsöl und Salz) gebacken|250|28||128,1.9,13.9,6.8,2.1,0.3,0.5,0.48
Pizzabaguette mit Kochschinken und Käse überbacken|200|28||222,15.7,16,10,1.4,2,6.2,1.19
Pizzabaguette mit Gemüse und Schafskäse überbacken|200|28||221,9.4,20,10.8,1.9,2.4,6.2,1.71
Pizzabaguette mit Tomaten und Käse überbacken|200|28||260,13.9,21,12.8,1.9,1.6,7.9,0.87
Weizen gekocht|200|28||202,6.6,30.6,4.4,6.8,0.5,0.4,0.39
Bulgur gekocht|200|28||171,5.1,28.2,3.6,2.8,0.8,0.3,0.31
Grünkern gekocht|200|28||199,5.7,30.2,4.8,6.2,1.3,0.4,0.37
Hafer Grütze, gekocht|200|28||71,2.8,9.2,2.2,1.9,0.1,0.3,0.13
Buchweizen gekocht|200|28||102,3.3,15.8,2.5,1.4,0.3,0.3,0.19
Mais gekocht|200|28||101,2.2,16,2.7,2,0.4,0.3,0.19
Graupen nach Risottoart|200|28||112,3.6,16.4,3.3,1.2,1.2,0.7,0.77
Couscous mit Butter|200|28||209,4.9,28.5,7.8,2.5,0.5,3,0.16
Couscous|200|28||179,5.1,30,3.6,2.7,0.5,0.3,0.17
Haferbratlinge vegan, gebraten|200|28||265,8,20,15.6,6,1.3,1.7,0.48
Getreidebratlinge gebraten|200|28||218,7.1,19,11.7,3.9,1,1.2,0.44
Grünkernbratlinge gebraten|200|28||182,4.4,17.5,9.7,3.5,1.1,0.9,0.58
Grünkernbratlinge mit Karotten und Nüssen, vegan, gebraten|200|28||123,3.3,16.8,3.9,3.7,1.9,0.3,0.11
Hirsebratlinge gebraten|200|28||192,6.6,13.4,12,1.7,0.7,2.2,0.57
Hirse-Gemüse-Bratlinge gebraten|200|28||98,4.2,11.4,3.6,1.5,1.8,0.6,0.51
Hirsebrei gesüßt, mit Milch 3,5 % Fett|250|28||143,5.9,20.3,4.1,0.7,7,2.3,0.11
Hirsebrei, mit Milch 3,5 % Fett|250|28||134,6,17.8,4.2,0.7,4.2,2.4,0.11
Hirsebrei, mit Mandeldrink|250|28||92,3.1,15.1,1.9,0.8,0.2,0.2,0.08
Polenta (Maisbrei mit Wasser, Rapsöl und Salz) gekocht|250|28||114,1.7,12.4,6,1.9,0.3,0.5,0.43
Porridge gesüßt, mit Milch 3,5 % Fett|250|28||141,6.1,17.4,4.7,2.2,7.1,2.4,0.11
Porridge gesüßt, mit Milch 3,5 % Fett und Kakaopulver|250|28||142,6.2,17.4,4.8,2.1,7,2.5,0.11
Porridge gesüßt, mit Sojadrink|250|28||103,5.3,13.3,2.4,3.5,2.9,0.4,0.08
Porridge gesüßt, mit Wasser|250|28||81,2.6,13.5,1.3,2.2,3.1,0.3,0.03
Porridge, mit Milch 3,5 % Fett|250|28||134,6.3,15,4.9,2.2,4.2,2.5,0.11
Porridge, mit Sojadrink|250|28||96,5.5,11.2,2.5,3.6,0.5,0.4,0.08
Porridge, mit Wasser|250|28||71,2.7,10.8,1.4,2.2,0.1,0.3,0.03
Blätterteigtaschen gefüllt mit Käse und Kochschinken, gebacken|200|28||363,16,15.6,25.8,1.2,0.8,11.8,1.65
Blätterteigtaschen mit Lachs-Schmandfüllung, gebacken|200|28||351,11,15.9,26.7,1.1,1,10.5,0.63
Gemüsemuffins herzhaft|200|28||197,9.9,22.9,6.2,4.5,3.5,1.7,0.61
Grissini|200|28||354,11.6,44,13,7,1.1,1.4,0.58
Pastete (Mürbeteig) mit Champignon-Käsefüllung, gebacken|200|28||302,10.6,20,19.6,2.1,0.3,10.5,0.75
Pie (Mürbeteig) gefüllt mit Gemüse und Schweinehackfleisch, gebacken|200|28||377,9.1,23.5,26.9,2.2,1.3,14.3,0.36
Pirogge mit Hackfleischfüllung, gebacken|200|28||366,15.2,33,18.6,2.7,1.6,8.7,0.94
Pirogge mit Sauerkrautfüllung, gebacken|200|28||225,6.2,27,8.8,4.5,2.6,4.2,0.94
Pfannkuchen/Eierkuchen, mit Milch 3,5 % Fett, gebraten in Butter|200|28||255,8.4,30.2,10.7,2,2.5,5.5,0.33
Pfannkuchen-Auflauf mit Spinatgemüse|200|28||233,9.3,14.9,14.8,1.5,2.1,5.8,0.66
Schweinebauch gekocht, mit warmer Blut- und Leberwurst und gedünstetem Sauerkraut|200|14||139,6.3,1.4,11.3,1.7,1.2,3.7,1
Tellersülze mit Eisbein|200|14||51,6.8,0.5,2.2,0.3,0.5,0.7,0.5
Pfälzer Bratwurst gebraten, in brauner Sauce|200|14||194,8.8,1.9,16.8,0.2,0,5.2,1.58
Bratwurst gebraten|200|14||252,12.6,0.1,22.3,0.1,0,7.4,2.03
Bratwurst gebraten, in Biersauce|200|14||154,6.8,2,12.9,0.2,1.1,4,1.22,0.3
Bierschinken gebraten|200|14||174,17.7,0.1,11.4,0.1,0,3.6,2
Berner Würstel gebraten|200|14||281,15.7,0.2,24.1,0,0.1,9,2.25
Leberwürste erwärmt|200|14||356,16.8,0.6,31.7,0.1,0.2,12.5,1.97
Blutwürste erwärmt|200|14||307,13.3,0.3,28,0.1,0.2,8.4,1.75
Fleischkäse gebraten|200|14||314,14.3,0.6,28,0,0.6,8.4,2.15
Studentenschnitzel (Fleischkäse gebraten mit Spiegelei)|200|14||287,14.1,0.6,25.3,0,0.6,7,1.7
Leberkäse gebraten|200|14||328,12.5,0.2,30.8,0.1,0,8.6,1.42
Deutsches Beefsteak gebraten|200|14||282,21.2,4.9,19.5,0.6,1,7.4,0.74
Hamburger Hackbeefsteak gebraten|200|14||227,16.3,2.6,16.6,0.6,2.6,5.4,0.69
Frikadellen gebraten|200|14||269,18.6,4.5,19.5,0.5,0.9,5.6,0.63
Hackbraten mit brauner Sauce|200|14||210,13.5,5.8,14.6,0.7,1,4.9,0.74
Hackbraten mit Gemüsesauce|200|14||196,13.3,5.7,12.9,1.9,2.1,4.6,0.65
Königsberger Klopse|200|14||191,16.5,3.6,12.2,0.5,0.7,4.6,0.71
Königsberger Klopse mit Kapernsauce|200|14||140,9.4,3.5,9.7,0.4,0.8,4.2,0.83
Frikadellen aus Putenfleisch gebraten|200|14||198,26.7,5,7.7,0.6,0.8,1.3,0.79
Frikadellen gefüllt mit Schafskäse, gebraten|200|14||286,18.7,3.5,21.7,0.4,0.7,8.1,1.1
Frikadellen gebraten, mit gedünsteten Tomaten|200|14||164,10.4,4.4,11.4,1,2.1,3.1,0.46
Frikadellen aus Rindfleisch gebraten|200|14||299,21.2,6,21.1,0.5,0.7,7.5,0.73
Kalbfleischklößchen gebraten im Ofen|200|14||227,23.7,3.8,12.9,0.4,0.7,5.7,1.14
Bologneser Sauce mit Rinderhackfleisch|200|14||182,9.3,2.9,14.4,1.2,2.9,3.7,0.61
Leberpastete/Leberpudding|200|14||196,15.9,6,12,0.3,0.5,3.6,1.21
Pirogge mit Hackfleischfüllung und Sauerkraut mit Apfel gedünstet|200|14||180,7.2,16,8.8,2.6,2.1,4,0.77
Hackfleischpastete (mit Mürbeteig) gebacken|200|14||412,16.4,25.2,26.8,2.3,1.6,13.4,0.8
Gänseleberpastete in der Kastenform gegart|200|14||194,19.7,1.2,12.2,0,0.2,4.4,2.25
Innereiengericht (von Rind/Schwein) mit Sahnesauce|200|14||207,17.3,3.6,13.6,0.2,0.2,4,0.65
Fleischsulze mit gekochtem Schweinefleisch|200|14||83,9.5,0.6,4.7,0.1,0.6,1.7,0.45
Blätterteigtaschen gefüllt mit Rinderhackfleisch und Käse, gebacken|200|14||423,14.2,14.8,33.7,1.2,0.5,14.1,1.13
Fleischküchlein fein (Schwein/Kalb, Hackfleisch) gebraten|200|14||212,14.3,7,13.9,0.5,1.8,4.3,0.62
Hackfleisch-Kohlpudding|200|14||247,18.1,2.7,17.8,1.5,2.7,6.5,1.01
Leberpudding mit Hackfleisch|200|14||189,15.8,8,10.3,0.4,0.6,3.5,0.62
Pökelrinderbrust gekocht, mit Meerrettichsauce|250|30||146,11.5,3,9.7,0.4,1.3,4.9,1.75
Rinderfilet mariniert, gebraten im Ofen|250|30||150,23.1,0.1,5.8,0.1,0.1,1.7,0.48,0.6
Rinderfiletmedaillons gebraten, mit Röstgemüse|250|30||126,17.4,2.1,4.8,2.2,2.1,1.4,0.59
Rinderfilet gebraten im Ofen, mit Sauce|250|30||131,15.3,2.2,6.7,0.3,0.8,1.9,0.54
Rinderfiletsteak gebraten, mit Kräuterbutter|250|30||227,23.3,0.1,14.8,0.1,0.1,6.8,0.43
Rinderfiletsteak gebraten|180|30||180,25.9,0,8.5,0,0,2.4,0.46
Rinderfiletsteak gebraten, mit Sauce|250|30||166,18.7,1.5,9.5,0.1,0.1,3.1,0.52
Rinderkotelett gebraten|180|30||190,30.1,0,7.6,0.4,0,2.6,0.73
Roastbeef gebraten im Ofen, mit Röstgemüse|250|30||141,21.2,0.9,5.6,0.9,0.9,1.6,0.51
Roastbeef gebraten im Ofen, ohne Sauce|180|30||180,28.7,0,7.3,0,0,2.2,0.56
Roastbeef gebraten im Ofen, mit Sauce|250|30||166,25,0.8,7,0.1,0,1.9,0.57
Rinderrumpsteak gebraten, mit gebratenen Zwiebeln|250|30||155,22.6,2.1,6,0.5,2.1,2,0.65
Rinderrumpsteak gebraten|180|30||180,28.7,0,7.3,0,0,2.5,0.7
Pfeffersteak vom Rind gebraten, mit Sauce|250|30||156,20.2,1.4,7.7,0.1,0.2,1.9,0.49
Rindersteak gegrillt, mit Kräuterbutter|250|30||229,26.1,0.1,13.8,0.1,0.1,7,0.49
Rindersteak gegrillt|180|30||180,25.9,0,8.5,0,0,2.4,0.46
Rindergulasch ungarisch|250|30||160,14.9,4.5,8.8,1.2,4.5,2,0.56,0.1
Rinderrahmgulasch|250|30||211,15.9,1.5,15.7,0.2,1.5,5.9,0.52
Gulasch Esterhazy (mit Rindfleisch)|250|30||135,12,2.5,8.2,1,2.2,2,0.2
Krautgulasch (mit Rindfleisch)|250|30||129,11.3,3.9,7.1,1.7,2.6,1.5,0.24
Rindergulasch mit Gemüse|250|30||100,8,7,4,1.6,3,1,0.5
Rindfleischspieße gegrillt|180|30||212,25.3,0.3,11.8,0.4,0.3,2.6,0.39
Rinderragout mit Pilzen|250|30||161,16.7,2.4,9.1,1.4,0.7,2.2,0.61
Rinderragout mit Paprika|250|30||164,16.6,3.1,9.3,0.6,1.7,2.3,0.63
Rinderragout|250|30||178,18.6,2.2,10.5,0.2,0.5,2.6,0.71
Rindergeschnetzeltes|250|30||171,27.5,1.4,5.9,0.1,0,2.1,0.7,0.2
Westfälischer Pfefferpotthast mit Rindfleisch und Sauce|250|30||122,12.4,3.4,6.2,0.8,3.4,1.6,0.49
Rinderroulade geschmort, mit Sauce|250|30||133,12,1.8,8.5,0.4,0.9,2,0.75
Rinderfilet gebraten im Ofen, ohne Sauce|180|30||191,24.5,0,10.3,0,0,3.1,0.65
Rinderbraten mit Sauce|250|30||138,16,1.6,7.2,1.1,1.6,2.1,0.58
Rinderbraten ohne Sauce|180|30||228,27.9,0,12.9,0,0,3.6,0.62
Zwiebelfleisch vom Rind geschmort, mit Sauce|250|30||209,19.7,3.9,12.5,0.7,2.4,2.8,0.73
Rheinischer Sauerbraten vom Rind, mit Sauce|250|30||158,16,6.1,6.6,0.9,4.5,2.4,0.43,1
Sauerbraten vom Rind, mit Sauce|250|30||238,22.7,1,15.9,0,0.4,5.1,0.82,0.1
Boeuf a la mode mit Sauce (marinierter Schmorbraten)|250|30||111,8.1,1.8,6.3,1.2,1.8,1.9,0.43,1.6
Rinderschmorbraten mit Speck und Sauce|250|30||150,13.9,3.2,8.9,0.5,1,2.7,0.64
Rinderherz gekocht, mit Kräutersauce|250|30||135,14.6,1.7,7.7,0.1,0.4,3.7,0.53
Rinderherz gedünstet, mit Sauce|250|30||187,17.3,1,12.5,0.5,1,4,1
Rinderherz geschmort, mit Sauce|250|30||139,11.6,3.5,8.6,0.3,0.6,2.6,0.75
Rinderherzragout mit Champignons|250|30||112,11.5,3.6,5.6,0.7,0.8,1.4,0.62
Rinderherzragout|250|30||119,12.2,3.5,6.1,0.5,0.8,1.6,0.56
Rinderleber gebraten, mit Rotweinsauce|250|30||122,11.5,7.3,5,0.3,0.3,0.9,0.54,0.2
Rinderleber gebraten Berliner Art|250|30||127,10.3,8.9,5.3,0.9,3.2,1.3,0.62
Rinderleber gebraten|180|30||170,21.1,9.2,5.4,0.2,0,1.4,0.53
Rinderlebergeschnetzeltes, mit brauner Sauce|250|30||139,11.8,6,7.5,0.3,0.4,1,0.58
Saures Rinderlebergeschnetzeltes mit Sauce|250|30||166,14.6,5.8,9.3,0.2,0.3,1.6,0.75
Rinderlungenhaschee mit Sauce|250|30||95,9.4,3.2,4.8,0.2,0.4,1,0.59
Saure Rinderkutteln gekocht, mit brauner Sauce|250|30||84,8.6,2.8,4.1,0.2,0,0.8,0.51
Gebratene Rinderkutteln mit Ei aus Bologna|250|30||329,18.3,0.4,28.2,0.3,0.4,8.8,1.82
Rinderzunge gekocht|250|30||211,18.5,0,15.3,0,0,5,0.15
Rinderzunge gekocht, mit Rosinensauce|250|30||157,10.8,4.2,10.6,0.4,2.1,3,0.33
Ochsenzunge paniert, gebraten|180|30||274,16.4,7.3,19.7,0.6,0.4,4.7,0.66
Rinderzungenragout mit Champignons|250|30||130,9.1,3,9,0.5,0.3,2.4,0.51
Rindfleisch gekocht, mit Rotweinsauce|250|30||124,14.7,2.4,5.9,0.2,0.3,1.9,0.38,0.2
Rindfleisch gekocht, mit Suppengemüse|250|30||139,17.5,1.6,6.7,0.8,1.6,2.1,0.43
Sächsisches Zwiebelfleisch vom Rind|250|30||88,10.6,4.6,2.7,1.3,2.4,0.9,0.43
Rindfleisch gekocht|250|30||167,26.2,0,6.9,0.1,0,3,0.24
Rindfleisch gekocht, mit Apfelsahnemeerrettich|250|30||157,20.5,2.3,7.1,0.7,1.9,3.2,0.32
Rindfleisch gekocht, mit Kapernsauce|250|30||131,15.6,1.5,6.9,0.2,0.4,3.3,0.55
Tafelspitz gekocht, mit Meerrettichsauce|250|30||126,15.1,2.1,6.3,0.4,0.8,3.1,0.43
Rinderrauchfleisch gekocht, in Sahnesauce|250|30||119,13.6,2.8,5.9,0.2,0.5,2,1.75
Gulasch einfach (mit Rindfleisch)|250|30||133,13.2,3,7.5,0.3,0.7,1.8,0.69
Fleischbrühe (Rind)|250|30||3,0.4,0,0.2,0,0,0.1,0.56
Rindfleisch gedünstet|250|30||155,17.6,1.2,8.6,0.9,1.2,2.3,0.47
Ochsenschwanz geschmort|250|30||193,16.9,2.6,12.5,1.3,1.4,4.3,0.76
Rinderfilet gebraten im Ofen|250|30||158,25.4,0,6.2,0,0,1.9,0.53
Rindersteak gebraten|180|30||183,29.1,0,7.4,0,0,2.6,0.53
Rindfleisch geschmort|250|30||146,16,2.5,7.7,1.3,1.4,2.1,0.63
Gulasch (mit Rindfleisch)|250|30||124,12.9,4.2,5.9,1,3.6,1.7,0.22
Saure Nieren (Rind)|250|30||285,24.9,2.7,19.1,0.2,1.2,5.9,2
Kalbsfilet gebraten im Ofen|250|20||151,28.7,0,4,0,0,0.9,0.6
Kalbslende gedünstet, mit Sauce|250|20||155,19.8,1.9,7.5,0.2,0.2,1.4,1
Kalbsmedaillons gebraten, in Weißweinsauce|250|20||135,14.5,2.8,7,0.5,0.4,2.2,0.56,0.3
Kalbskotelett gebraten, mit gebratenen Champignons|250|20||104,16.9,1.2,3.4,0.8,0.2,0.9,0.36
Kalbskotelett paniert, gebraten|180|20||216,22.3,6.1,11.1,0.6,0.6,1.9,0.64
Kalbskotelett natur, gebraten|180|20||138,24.4,0,4.4,0,0,1.3,0.5
Kalbsschnitzel mehliert, gebraten|180|20||129,23.9,2.5,2.3,0.3,0.4,0.4,0.58
Kalbsschnitzel gebraten mit Parmaschinken (Saltimbocca) und Sauce|250|20||194,21.6,0,11.9,0,0,3.4,1.18
Kalbskotelett gebraten, mit Sahnesauce|250|20||140,19.8,0.3,6.6,0,0.3,2.7,0.48
Wiener Schnitzel gebraten|180|20||192,18.7,9.5,8.5,0.8,0.9,1.1,0.64
Kalbsschnitzel mit Kochschinken und Käse übergrillt|250|20||205,31.5,0.8,8.2,0.2,0.8,4.5,1.15
Cordon bleu vom Kalb gebraten|180|20||207,19.2,7.6,10.8,0.6,0.7,3.1,0.8
Kalbssteak gebraten|180|20||124,22,0,4,0,0,1.2,0.47
Kalbskotelett gegrillt, mit Basilikumbutter|250|20||207,22,0.1,13.2,0.1,0.1,6,0.43
Kalbskotelett gedünstet|250|20||170,21.5,0.7,8.9,0.3,0.4,2,0.7
Kalbsrücken gebraten im Ofen|250|20||151,26.8,0,4.8,0,0,1.2,0.59
Kalbsrücken gebraten im Ofen, mit Sauce|250|20||122,17.1,2.1,5,0.2,0,0.9,0.61
Kalbsschulter gedünstet, mit Sahnesauce|250|20||142,16.3,2.3,7.4,0.3,0.4,1.3,0.77
Frikadellen aus Kalbfleisch gebraten|180|20||249,19.5,2.5,17.8,0.5,0.8,5.5,0.6
Kalbsgulasch|250|20||105,15.3,1.3,4.2,0.3,0.7,0.5,0.76
Kalbsgeschnetzeltes Zürcher Art|250|20||119,12,1.8,6.8,0.5,0.6,3.2,0.53,0.3
Kalbfleischspieße gegrillt|180|20||95,10.8,5.1,3.2,0.9,5.1,0.4,0.6
Kalbsragout fein (Ragout fin)|250|20||113,12.8,1.8,5.9,0.4,0.6,2.8,0.46,0.1
Kalbsfrikassee|250|20||94,14.9,1.8,3,0.1,0.3,1.7,0.55
Kalbsroulade gebraten, mit brauner Sauce|250|20||156,12.1,3.2,10.3,0.5,1,2.7,1.13
Kalbsrollbraten mit Weißwein-Sahnesauce|250|20||130,14.4,2.4,6.6,0.9,1,1.5,0.59,0.1
Kalbsnierenbraten mit brauner Sauce|250|20||131,12.5,2.9,7.4,0.9,1,1.3,0.6
Kalbsbraten ohne Sauce|180|20||114,21.5,1.6,2.2,0.5,1.6,0.3,0.53
Kalbsbraten mit Weißwein-Sahnesauce|250|20||104,13.2,2.9,4.2,0.4,1,0.9,0.57,0.1
Kalbsbraten mit brauner Sauce|250|20||101,15,2.8,3.2,0.5,1,0.4,0.57
Kalbsrahmbraten mit Sauce|250|20||128,13.5,3,6.7,0.5,1.4,2.4,0.52
Kalbsbrust mit Hackfleischfüllung, gebraten im Ofen, mit Sauce|250|20||247,17.9,2,18.5,0.4,0.4,6.1,0.62
Kalbsbrust gedünstet, mit brauner Sauce|250|20||198,13.9,2.8,14.4,0.4,0.7,4.7,0.56
Kalbsrahmgulasch|250|20||165,15,1.1,11.1,0.1,1.1,4.1,0.53
Kalbsherz gespickt, gedünstet, mit Sahnesauce|250|20||171,13.4,2.9,11.6,0.6,0.7,3.2,0.92
Kalbsherz geschmort, mit Sahnesauce|250|20||149,11.9,3.3,9.5,1.1,1.2,2.9,0.68
Kalbsherz gefüllt, gedünstet, mit Sahnesauce|250|20||177,13.4,5.5,11.1,0.7,0.9,3.1,1.04
Kalbsleber gebraten, mit gebratenen Zwiebeln|250|20||118,13.8,9.2,2.6,0.9,2.9,0.4,0.52
Kalbsleber mehliert, gebraten|180|20||141,19.2,9.2,2.9,0.3,0,0.6,0.53
Kalbsleber gebraten Berliner Art|250|20||111,9.5,9,3.9,0.9,3.2,0.8,0.6
Kalbsleberspießchen gegrillt|180|20||198,13.6,8.4,11.9,1.2,5.5,2.9,1.25
Kalbslungenhaschee sauer mit Sauce|250|20||95,9.4,3.2,4.8,0.2,0.4,1,0.59
Kalbsnieren gebraten, mit Senfsauce|250|20||173,13.6,2.1,12.2,0.2,0.7,5.1,0.73
Kalbsnierengeschnetzeltes mit brauner Sauce|250|20||165,14,2.4,10.9,0.3,0.5,2.8,0.8
Kalbsnieren sauer, gebraten, mit Sahnesauce|250|20||165,13.4,2.3,11.1,0.2,0.7,3.1,0.79
Kalbsbries gekocht, mit heller Sauce|250|20||79,8.5,2.1,4,0.1,0.4,2.3,0.64
Kalbszunge gekocht, mit Weißweinsauce und saurer Sahne|250|20||114,9.9,1.4,7.4,0.1,0.3,3.1,0.5,0.3
Kalbshaxe gebraten im Ofen, mit Orangensauce|250|20||125,17.2,1.9,5.1,0.3,1.9,1.5,0.64
Kalbshaxe gebraten im Ofen, mit brauner Sauce|250|20||137,18.8,1.3,6.1,0.6,0.7,1.7,0.52
Ossobuco alla milanese (Kalbsbeinscheiben geschmort)|250|20||131,18.5,0.8,5.5,0.5,0.8,1.6,0.54,0.4
Kalbfleisch gekocht|250|20||305,25.1,0,22.7,0,0,8.2,0.84
Kalbskeule geschmort, mit Sahnesauce|250|20||105,13.7,2.7,4.1,1,1.2,0.9,0.75
Kalbfleischpastete (Mürbeteig) mit Speck und Kochschinken, gebacken|250|20||307,15,18.9,18.6,1.3,1,9.1,1.25,0.1
Kalbfleischpudding mit Lachsschinken und Champignons|250|20||274,20.4,6.3,18.4,0.7,1,7.2,0.93
Kalbshaxe gebraten im Ofen, ohne Sauce|180|20||165,24.7,0,7.4,0,0,2.1,0.58
Kalbsroulade geschmort, mit Rotweinsauce|250|20||143,15.6,3.4,7.2,0.3,0.5,1.8,0.73,0.1
Eisbein gepökelt, gekocht|250|33||196,23,0.6,11.3,0,0.6,3.8,1.75
Kasseler Rippenspeer gekocht, mit Sauerkraut|250|33||58,5.6,1.4,2.4,2.1,1.3,0.6,1,0.1
Kasseler Kotelett paniert, gebraten|180|33||226,24,8.8,10.4,0.7,0.5,1.7,2.9
Kasseler Rücken gebraten im Ofen, mit brauner Sauce|250|33||118,12,3,6.4,0.2,0.3,1.5,1.25
Kasseler Rippenspeer gebraten im Ofen, mit Rotweinsauce|250|33||119,12.3,2.9,6.2,0.2,0.6,1.5,1.25,0.2
Kasseler Kotelett gebraten|180|33||153,30,0,3.7,0,0,1.1,3.94
Kasseler Rippenspeer gebraten im Ofen, mit Sahnesauce|250|33||132,12.4,3,7.8,0.2,0.5,2.2,1.25
Kasseler im Blätterteig gebacken|250|33||223,18.8,8.9,12.2,0.7,0.1,4.8,2.23
Kasseler im Brotteig gebacken|250|33||165,13.3,22,1.8,2.5,2.1,0.5,2.37
Schweinefilet geschmort, mit Sauce|250|33||120,13.8,0.8,6.7,0.3,0.8,1,0.37
Schweinefilet mariniert, gegrillt, mit Orange|250|33||156,29.1,0.4,4.2,0.1,0.4,1.2,0.24
Schweinemedaillon gebraten, mit Apfel und Sauce|250|33||105,16.8,3.6,2.5,0.5,1.8,0.3,0.53
Schweinelende gebraten im Ofen, mit brauner Sauce|250|33||125,20.4,1.7,4,0.2,0.5,0.8,0.49
Schweinelende im Wirsingmantel, gebraten im Ofen|250|33||93,13.3,2,3.2,1.4,1.5,0.6,0.53
Schweinefilet gedünstet|250|33||187,23.4,1.8,9.5,0.1,0,1.5,0.66
Schweinemedaillon natur, gebraten|180|33||129,28.6,0,1.6,0,0,0.3,0.62
Schweinelende gebraten im Ofen|250|33||139,26.1,0.6,3.6,0.1,0.6,0.9,0.45
Schweinekotelett paniert, gebraten|180|33||296,24.1,6.3,19.2,0.5,0.4,4.4,0.49
Schweinekotelett natur, gebraten|180|33||230,26.9,0,13.6,0,0,3.7,0.38
Schweinekotelett gedünstet, mit brauner Sauce|250|33||218,18.4,2.4,14.8,0.5,0.4,3.4,0.52
Schweinekamm geschmort, mit brauner Sauce|250|33||158,13.1,2.9,10.2,1.2,1.1,2.8,0.52
Schweineschnitzel natur, gebraten|180|33||156,32.4,0,2.9,0,0,0.9,0.51
Jägerschnitzel (Schweineschnitzel natur, gebraten, mit Pilzsauce)|250|33||118,18.1,2.5,3.8,0.8,0.1,0.6,0.6
Cordon bleu vom Schwein gebraten|180|33||215,21.9,4.7,11.9,0.4,0.4,3.3,0.76
Schweineschnitzel natur, gebraten, mit brauner Sauce|250|33||125,20.2,2.2,3.9,0.2,0,0.7,0.56
Schweinesteak natur, gebraten|180|33||175,26.5,0,7.7,0,0,2.3,0.45
Schaschlik (mit Schweinefleisch) gegrillt|180|33||157,16.2,3.8,8.3,1.1,3.7,2.2,0.75
Fleischspieße (Kalb- und Schweinefleisch) gegrillt|180|33||120,12.7,3.2,6,1,3.1,1.6,0.31
Schweinegulasch mit Tomaten und Zwiebeln|250|33||111,13.3,3.3,4.7,0.9,3.3,0.9,0.39
Gulasch (mit Schweinefleisch)|250|33||150,18.2,0.6,8.3,0.2,0.6,1.5,0.54
Szegediner Gulasch (mit Schweinefleisch)|250|33||89,7.8,3.1,4.3,1.9,3,0.7,0.62,0.1
Debreziner Bohnengulasch (mit Schweinefleisch)|250|33||97,10.5,2.3,4.8,1.1,1.8,0.8,0.31
Schweineragout|250|33||187,16.6,2.1,12.3,0.6,2.1,3.6,0.59
Schweineragout mit Gemüse|250|33||146,12.7,2.5,9.2,1,2.3,2.7,0.52
Schweinepfeffer|250|33||134,12.4,3.3,7.8,0.3,0.6,1.1,0.46
Schweineroulade mit Sauerkrautfüllung geschmort, mit Sauce|250|33||136,14.7,3,6.6,1.5,1.4,1.5,1,0.1
Schweineroulade geschmort, mit brauner Sauce|250|33||144,16,3.1,7.3,0.8,1.6,1.3,0.75
Schweineroulade geschmort, ohne Sauce|180|33||183,23.5,1.6,8.9,0.5,1.6,1.7,0.75
Schweinerollbraten mit Sauce|250|33||158,15.9,1.1,9.8,0.9,1.1,3.2,0.38
Schweinebraten mit brauner Sauce|250|33||185,17.2,2.2,11.7,0.8,0.9,3.6,0.55
Schweinebraten ohne Sauce|180|33||264,27.2,0,17.2,0.1,0,5.6,0.62
Schweinerücken geschmort, mit brauner Sauce|250|33||196,17.1,2.2,13.1,0.2,0,3.1,0.59
Schweinebrust mit Hackfleischfüllung, gebraten im Ofen, mit Sahnesauce|250|33||235,17.4,2,17.4,0.2,0.2,5.3,0.75
Schweinebraten mit Sauce, Kaisergemüse und Salzkartoffeln|250|33||107,7,7.1,5.3,1.5,1.6,1.3,0.35
Schweinshaxe geschmort, ohne Sauce|180|33||300,29.7,0,20.1,0,0,5.3,0.8
Schweinshaxe geschmort, mit Sauce|250|33||230,21.6,1.5,15.2,0.5,0.6,3.9,0.68
Schweinerücken geschmort, mit Gemüse und Sauce|250|33||127,9.4,3.9,7.9,1.3,1.5,1.7,0.45
Schweineherz gespickt, gedünstet, mit Sahnesauce|250|33||187,14.9,3.1,12.6,0.6,0.8,3.5,0.98
Schweineherzragout|250|33||134,13.8,3.6,7,0.5,0.8,1.8,1.02
Schweineleber mehliert, gebraten|180|33||165,22.4,4.3,6.5,0.2,0,1.7,0.47
Schweineleber gebraten, mit brauner Sauce|250|33||123,12.2,4.9,6,0.3,0,1.1,0.56
Schweinelebergeschnetzeltes mit Apfel, Zwiebeln und brauner Sauce|250|33||109,9.4,6.6,4.8,0.9,2.8,0.9,0.47
Schweineleberschnitten gedünstet, mit Sahnesauce|250|33||180,15.3,3.2,11.5,0.6,0.8,2.1,0.43
Pfälzer Leberknödel (Schwein) gegart|250|33||214,16.7,10.9,11.2,1,1.2,2.9,0.75
Schweinelunge sauer, gekocht, mit heller Sauce|250|33||82,5.6,2.3,5.5,0.1,0.5,2.7,0.62
Saumagen gefüllt, gegart|250|33||202,15.9,8,11.7,0.7,0.6,4,0.61
Schweinenierengeschnetzeltes sauer, mit brauner Sauce|250|33||229,14,2.3,18,0.3,0.5,5,1.08
Schweinenieren gebraten, mit Pilzen und brauner Sauce|250|33||116,11.7,2.3,6.2,2.2,0.3,1,0.83
Schweinezunge gekocht, mit Weißweinsauce|250|33||134,11.1,1.6,8.9,0.1,0.3,3.5,0.41,0.3
Schweinebauch gekocht, mit Sauerkraut mit Apfel gedünstet|250|33||139,7.9,1.9,10.5,1.7,1.8,3.6,0.79
Schweinebauch gekocht (Wellfleisch)|250|33||354,22.3,0,29.4,0,0,10.5,1.1
Gyros (Schweinefleisch) gebraten|180|33||230,24.4,0.5,14.5,0.3,0.5,4.3,0.52
Schweineschulter gekocht, mit Kräutersauce|250|33||128,14.1,1.9,7.1,0.1,0.5,3.2,0.95
Schweinerippchen gekocht|250|33||372,28.5,0.8,28.3,0,0.8,10.1,2
Schweinebauch gefüllt, gebraten im Ofen|250|33||347,14.8,9.9,27,2.2,9.4,8.4,0.61
Frikadellen aus Schweinefleisch gebraten|180|33||297,17.2,8.4,21.4,0.7,1.2,5.3,0.88
Schweinebauch gebraten im Ofen|250|33||431,22.7,0,37.8,0,0,10.8,0.58
Kasseler Pirogge (Kasseler im Hefeteig gebacken)|250|33||241,15.6,25,8.2,1.8,2.1,4.1,1.83
Schweinesteak gebraten, mit Karotten und Erbsen gedünstet|250|33||130,15.3,3.4,5.7,1.5,1.7,1.3,0.35
Lammfleischklößchen mit Curry in Tomatensauce (aus Tomatenmark)|250|22||113,7.6,3.8,7.3,0.7,1.7,1.3,0.58
Hammelfilet gebraten|180|22||274,25.6,0,19.1,0,0,7,0.75
Lammfilet gebraten|180|22||274,25.6,0,19.1,0,0,7,0.75
Hammelkotelett natur, gebraten|180|22||462,18.9,0.1,42.8,0,0.1,15.6,0.7
Lammkoteletts mariniert, gegrillt|180|22||320,24.6,0,24.5,0.4,0,9.6,0.66
Lammkotelett natur, gebraten|180|22||291,24,0,21.7,0,0,7.9,0.6
Hammelsteak natur, gebraten|180|22||498,20.4,0,46.2,0,0,16.9,0.76
Lammfleischspieße mit Gemüse, gegrillt|180|22||161,12.4,1.7,11.3,1,1.7,3.9,0.36
Hammelgulasch|250|22||254,6.6,4,23.3,0.7,1.5,8.4,0.71
Lammragout orientalische Art|250|22||197,14.7,5.6,12.6,1.2,3.4,5,1
Lammragout mit Karotten|250|22||165,11.1,4.3,11.2,1,1.9,3.8,0.67
Hammelragout mit grünen Bohnen|250|22||232,7.1,7,19.2,1.2,1.2,7.4,0.75
Lammcurry|250|22||333,22.7,1.2,26.3,0.4,1.2,10.4,0.65
Lammbraten mit Rotweinsauce|250|22||126,16.8,2,5.4,0.6,0.7,1.2,0.55,0.1
Lammbraten ohne Sauce|180|22||166,26.8,0,6.5,0,0,1.8,0.65
Lammrücken gebraten im Ofen, mit Rosmarin und Sauce|250|22||181,23.7,2,8.4,0.4,0.3,1.7,0.69
Lammschmorbraten mit Sauce|250|22||139,19,1.7,6.2,0.1,0,1.4,0.65
Lammkeule gebraten im Ofen provenzalische Art, mit Sauce|250|22||180,23.6,0,9.4,0.4,0,2.9,0.67
Lammkeule geschmort mit Zwiebeln und Senf, mit brauner Sauce|250|22||189,22.1,3,9.8,0.4,0.6,2.8,0.72
Hammelfleisch gedünstet mit Weißkraut (Irish Stew)|250|22||155,6.4,9.4,9.8,1.8,2.5,3.7,0.49
Lammfleischklößchen gegart|250|22||121,14.3,5.4,4.5,0.6,1.3,1.9,0.63
Wildragout mit brauner Sauce|250|38||147,15.1,3,8.2,0.3,0.4,0.9,0.62
Wildgulasch mit Steinpilzen und Wildsauce|250|38||129,16,3.1,5,1.8,1.6,1,0.58,0.6
Rehschnitzel paniert, gebraten|180|38||228,24.1,8,10.9,0.6,0.5,1.4,0.65
Wildfrikadellen gebraten|180|38||135,22,6,2.4,0.7,1,0.6,0.66
Hirschragout mit brauner Sauce und Rotwein|250|38||158,14.4,2.6,9,0.2,0.6,1.4,0.58,1.2
Hirschbraten mit Wildsauce|250|38||159,19.9,1.5,8,0.1,0.7,2.8,0.75,0.1
Hirschbraten ohne Sauce|180|38||161,26.5,0.1,6,0,0,1.8,0.75
Rehrücken gebraten im Ofen, mit Wildsauce|250|38||184,15.3,2.8,12.1,0.2,1.1,3.8,0.6,0.2
Rehragout|250|38||144,20,2.1,3.5,0.9,2.1,0.6,0.52,3.1
Rehpfeffer|250|38||162,13.5,4.2,9.7,1.3,2.3,3,1,0.1
Rehbraten mit Wildsauce|250|38||196,22.5,2.1,10.8,0.1,0.8,3.5,0.86
Rehkeule gebraten im Ofen|250|38||177,31.4,0,5.7,0,0,1.8,0.77
Hasenbraten mariniert (Hasenpfeffer) mit Sauce|250|38||199,14.1,3.8,14,0.6,1.9,4.8,1.05,0.1
Hasenragout|250|38||182,17,3.6,10.9,0.2,2,3.6,1,0.1
Hasenbraten mit brauner Sauce und saurer Sahne|250|38||132,19.6,1.6,5.2,0.1,0.3,1.4,0.5
Kaninchenbraten mit brauner Sauce mit Sahne|250|38||174,21.2,0.9,9.5,0.1,0.3,3.8,1
Kaninchenbraten ohne Sauce|180|38||171,25.1,0.1,7.8,0,0.1,2.9,1
Wildschweinkeule geschmort, mit Wildsauce|250|38||166,15.2,2.5,10.5,0.2,0,2.7,0.75
Wildschweinbraten mit Speck und Wildsauce|250|38||183,16.3,2.5,11.8,0.1,1,3.2,1,0.1
Wildente geschmort, mit Speck und brauner Sauce|250|38||292,19.2,1.4,23.3,0.1,0,7.1,0.75
Brathähnchen gebraten im Ofen|250|38||230,22.7,0,15.4,0.1,0,2.8,0.5
Pilaw mit gedünstetem Hähnchenbrustfilet und Sauce|250|38||152,8.1,17.4,5.2,1.3,3.2,1.8,0.58
Wiener Backhendl (Hähnchen im Backteig gebraten)|250|38||311,18.3,4.5,24.2,0.4,0.5,6.4,0.54
Hähnchenbrustfilet gebraten|180|38||145,30.7,0,2.4,0,0,0.3,0.39
Hähnchenbrustfilet gebraten, mit gedünstetem Kaisergemüse|250|38||98,13.9,2.5,3.3,1.4,1.8,0.3,0.34
Hähnchenbrustfilet gebraten, mit gekochtem Spargel und heller Sauce|250|38||94,17,1.8,2,0.5,1.3,0.6,0.4
Hähnchenbrustfilet gebraten, mit Schmorgurken|250|38||141,14.6,1.7,8.2,0.6,1.7,2.1,0.36
Cordon bleu vom Hähnchen gebraten|180|38||215,20.7,8.1,10.8,0.7,0.8,3.3,0.66
Cordon bleu von der Pute gebraten|180|38||229,21.9,8.3,11.8,0.6,0.7,3.5,0.68
Hühnerfrikassee mit Champignons|250|38||172,10.9,2.2,13.2,0.4,0.3,4.9,0.62
Hühnerfrikassee mit Weißwein|250|38||180,11.3,1.7,13.9,0.1,0.3,5,0.46,0.4
Hühnerragout mit Gemüse|250|38||75,9.3,3.7,2.3,1.4,1.8,1.1,0.32
Hühnerherzen geschmort, in Weißweinsauce|250|38||131,7.6,2.2,9.8,0.3,1.2,2.8,0.6,0.3
Eingemachtes Huhn mit heller Sauce und saurer Sahne|250|38||209,13.4,2,16.3,0.1,0.6,5.9,0.47
Hähnchenschenkel gekocht, in Currysauce|250|38||125,10.9,1.8,8.2,0.1,0.3,2.7,0.44
Hähnchenschenkel mariniert, gebraten, mit Curryjoghurtsauce|250|38||262,17,3.3,19.9,0.2,1.5,4.2,0.48
Ente gebraten im Ofen, mit Orangen und Sauce|250|38||307,21.5,2,23.3,0.6,2,6.7,0.52,0.2
Ente gebraten im Ofen, mit brauner Sauce|250|38||167,19.6,1.6,9.1,0.1,0,2.6,0.55
Entenbrust gebraten im Ofen|250|38||368,28.7,0,28.1,0,0,3.7,0.6
Pute gebraten im Ofen, mit Sahnesauce|250|38||223,19.6,1.6,15.3,0.1,0.1,4.6,0.94
Pute gefüllt, gebraten im Ofen, mit brauner Sauce|250|38||179,15.7,3.3,11.4,0.3,0.3,2.3,0.7
Pute mit Kastanienfüllung, gebraten im Ofen, mit Preiselbeerkonfitüre und brauner Sauce|250|38||206,19,6.7,11.2,1.1,2.5,2.2,0.49
Putenschnitzel natur, gebraten|180|38||152,31.5,0,2.9,0,0,0.6,0.37
Putenschnitzel paniert, gebraten|180|38||204,22.7,7.1,9.1,0.6,0.7,1.1,0.44
Putenragout mit Paprika und saurer Sahne|250|38||152,17.3,2.9,7.8,0.4,1.2,1.1,0.65
Putenragout mit Tomaten und Champignons|250|38||89,15.2,1.5,2.3,0.6,1.2,0.7,0.62
Putengeschnetzeltes mit Weißwein und saurer Sahne|250|38||139,17.6,1.3,6.7,0.1,0.7,1.6,0.4,0.4
Gans gebraten im Ofen, mit brauner Sauce|250|38||419,19.1,1.1,37.6,0.1,0,10.4,0.61
Hähnchenbrustfilet paniert, gebraten|180|38||186,20.9,6.6,8.1,0.6,0.6,1,0.42
Entenfleisch im Backteig (mit Bier) frittiert|250|38||370,17.7,15.2,26.1,1.1,0.1,5.7,0.29,0.2
Hähnchenschenkel gekocht|250|38||292,22.9,0,22.3,0,0,4.7,0.45
Hähnchenbrustfilet mit Cornflakes paniert, gebraten|180|38||191,23.1,6.1,8.1,0.4,0.1,1,0.52
Hähnchen-Frikadellen mit Champignons, gebraten|180|38||196,18.6,4.9,11.2,0.9,1.2,4.5,0.51
Hühnerleber gebraten|180|38||149,20,2.8,6.4,0.3,1.3,1.5,0.72
Ragout fin aus Hühnerfleisch|250|38||219,15.1,1.7,16.8,0.5,0.2,5.8,0.56
Heringsfilet paniert, gebraten|180|8||229,16.4,7.3,14.7,0.6,0.4,2.6,0.62
Heringsfilet gegrillt|180|8||171,18.2,0,10.9,0,0,2.5,0.56
Matjes mit Zwiebeln|250|8||170,14,0.3,12,0.1,0.3,2.2,8.24
Heringsstipp (mit Bismarck-Hering)|250|8||169,7.9,3.9,13.1,0.4,3.9,4.7,1.42
Matjesfilet nach Hausfrauenart|250|8||160,7.8,2.8,12.7,0.3,2.8,4.7,4.28
Sahnehering|250|8||155,10.4,2.1,11.3,0,2.1,3.3,5.83
Brathering mariniert, abgetropft|250|8||211,15.1,6.8,13.5,0.5,0.4,2.4,0.57
Hering gegart, in Tomatensauce|250|8||119,11.5,2.2,7,0.4,1.3,2.3,0.66
Rollmops mariniert, abgetropft|250|8||146,11.9,0.7,10.1,0.2,0.7,1.8,7.15
Hering gegart, mit Meerrettichsauce|250|8||137,12.7,2,8.6,0.3,0.8,3,0.58
Makrele gedünstet, pikante Art|250|8||205,18.2,0.9,14.1,0.5,0.9,5.5,0.39
Thunfisch gebraten, in Weißweinsauce|250|8||113,11.3,1.7,6.4,0.1,0.4,2.1,0.74,0.3
Thunfischsteak mariniert, gegrillt|180|8||184,25.3,0,9.2,0.2,0,1.9,0.74
Sardinen mit Spinatfüllung gebacken|250|8||181,18,2,11.1,0.7,0.2,2.6,0.73
Sardinen in Weißwein, gebacken|250|8||127,10.2,2.4,8,1.3,2.4,1.2,0.45,0.2
Sardinen mit Fenchelsamen, gedünstet|250|8||139,14.1,2.1,8,1,2.1,1.4,0.52
Kabeljau gedünstet auf asiatischem Gemüse|250|8||81,11.3,1.4,2.7,2.6,1,0.3,0.7
Kabeljau gebraten, mit gedünstetem Paprika-Tomatengemüse|250|8||66,7.9,4.2,1.6,1.3,3.2,0.2,0.63
Kabeljau pochiert (ohne Sauce)|180|8||67,14.7,0.2,0.8,0.1,0.2,0.2,0.26
Kabeljaufilet paniert, gebraten|180|8||180,17.5,6.6,8.9,0.6,0.7,1.1,0.61
Kabeljaufilet in Weißweinsauce mit Sahne|250|8||109,11.3,1.6,6,0.3,0.7,2.4,0.54,0.2
Kabeljaufilet gefüllt, mit heller Sauce mit Sahne, gebacken|250|8||163,15.8,2.2,9.9,0.3,0.8,4.3,1
Bratkartoffel-Fischpfanne mit Kabeljaufilet|250|8||185,10.5,13.5,9.5,1.6,0.7,0.7,0.52
Kabeljaufilet mit Gemüse in Folie gebacken|250|8||97,13.7,1.3,3.8,0.6,0.8,2.1,0.44,0.1
Seelachsfilet gedünstet mit Weißwein|250|8||128,17.5,0.1,5.7,0.1,0.1,0.8,0.69,0.6
Seelachsfilet gedünstet, in Weißweinsauce mit Sahne|250|8||121,12.3,1.6,6.9,0.3,0.7,2.7,0.5,0.2
Seelachsfilet paniert, gebraten|180|8||181,17.3,6.1,9.4,0.5,0.7,1.3,0.53
Seelachs-Risotto|250|8||145,9.2,17,4.3,0.7,0.8,1.1,0.47
Seelachsfilet gedünstet|250|8||122,17.5,0.1,5.7,0.1,0.1,0.8,0.69
Seelachsroulade mit Speckfüllung gebacken, mit Sauce|250|8||171,16.2,1.6,10.8,0.5,1.6,3.7,0.78
Seelachsfilet gedämpft, mit Kräutersauce|250|8||96,8.4,2,5.8,0.2,0.8,2.5,0.53
Seelachsfilet Müllerinart (mehliert, gebraten)|250|8||120,19.8,2.6,3.2,0.2,0.1,0.7,0.48
Seehechtfilet pochiert (ohne Sauce)|180|8||65,12.4,0.1,1.5,0,0.1,0.3,0.3
Schellfischfilet pochiert (ohne Sauce)|180|8||71,15.9,0.1,0.6,0,0.1,0.1,0.3
Leng paniert, gebraten|180|8||168,17.1,6.1,8,0.5,0.7,1,0.64
Sushi mit Lachs|250|8||126,7.3,16.4,3.2,0.8,0.4,0.7,0.15
Schollenfilet mehliert, gebraten|180|8||94,16.6,2.7,1.5,0.3,0.4,0.2,0.47
Schollenfilet mit Petersilie paniert, gebraten|180|8||163,15.6,6.1,8.1,0.6,0.7,0.9,0.55
Scholle gedünstet, mit Weißweinsauce|250|8||82,10.4,1.6,3.5,0.1,0.6,1.1,0.54,0.3
Hamburger Speckscholle, gebraten|180|8||156,18.9,2.1,7.8,0.2,0.4,2.1,1.5
Seezungenfilet gebraten|180|8||105,19.4,0.1,2.8,0,0.1,0.6,0.63
Seezungenfilet gratiniert|250|8||141,15.4,2.6,7.5,0.8,0.4,1.8,0.58
Seezungenfilet gedünstet, in Tomatensauce (aus Tomatenmark)|250|8||102,13.1,0.9,5,0.3,0.9,0.9,0.62
Seezungenfilet gedünstet, in Weißweinsauce|250|8||89,13.1,1.1,3.3,0.1,0.3,1.6,0.66,0.2
Seezunge Müllerinart (mehliert, gebraten)|250|8||108,18.2,2.6,2.6,0.2,0.1,0.6,0.59
Seezungenfilet gegrillt|180|8||124,20.3,0,4.7,0,0,0.8,0.69
Flunder paniert, gebraten|180|8||173,15.2,6.1,9.4,0.5,0.7,1.3,0.73
Flunder mehliert, gebraten|180|8||105,14.5,4.1,2.8,0.5,0.6,0.5,0.52
Heilbutt paniert, gebraten|180|8||207,17.9,6.1,12,0.5,0.7,1.8,0.55
Heilbuttfilet gegrillt|180|8||240,23.7,0.2,15.8,0,0.2,2.1,0.22
Heilbuttfilet pochiert (ohne Sauce)|180|8||136,20.1,0,6.2,0,0,1.3,0.33
Heilbutt gebraten amerikanische Art|250|8||169,16.9,2.9,9.6,0.9,1.8,2.9,1.45
Heilbutt mehliert, gebraten|180|8||149,19.3,2.7,6.4,0.3,0.4,1.2,0.49
Steinbutt paniert, gebraten|180|8||169,15.3,6.1,8.9,0.5,0.7,1.1,0.64
Steinbutt mehliert, gebraten|180|8||105,17.4,2.9,2.5,0.2,0.1,0.3,0.59
Steinbuttfilet pochiert (ohne Sauce)|180|8||67,13.5,0,1.5,0,0,0.3,0.38
Rotzunge paniert, gebraten|180|8||173,15.6,6.6,9,0.6,0.7,1,0.7
Rotzunge mehliert, gebraten|180|8||102,17.6,3.1,1.9,0.3,0.1,0.2,0.67
Lachs gedünstet auf Gemüse|250|8||136,11.6,1.9,8.6,1.6,1.9,1.5,0.38
Lachssteaks gebraten|180|8||224,23.4,0,14.5,0,0,2.7,0.61
Lachs gebraten, in heller Sauce mit Sahne|250|8||193,13.5,1.6,14.7,0.1,0.7,5.2,0.69
Lachs gedämpft mit Joghurt-Dip mit Rosmarin|250|8||125,10.6,1.7,8.1,0,1.7,2.7,0.33
Forelle blau (im Essigsud pochiert)|250|8||121,15.7,0.2,5.9,0.1,0.2,1.1,0.19
Forelle paniert, gebraten|180|8||235,19.9,6.4,14,0.6,0.7,2,0.53
Forellenfilet natur, gebraten|180|8||183,23.6,0.2,9.4,0,0.2,1.5,0.44
Forelle Müllerinart (mehliert, gebraten)|250|8||174,21.3,2.6,8.3,0.4,0.3,1.4,0.44
Renke pochiert (ohne Sauce)|180|8||86,14.9,0.1,2.5,0,0.1,0.5,0.39
Felchenfilet in Mandelkruste gebacken|250|8||225,27.1,0.6,12.1,1.7,0.6,1.4,0.82
Karpfen paniert, frittiert|180|8||243,18,14.3,12.3,1.2,0.9,1.9,0.62
Karpfen pochiert im Wurzelsud|250|8||76,9.8,1.8,2.9,1.5,1.8,0.7,0.15
Karpfen blau (im Essigsud pochiert)|250|8||96,13.7,0.2,4.2,0.1,0.2,1.1,0.17
Karpfen pochiert polnische Art|250|8||105,10,4,5.2,0.3,0.7,1.1,0.43,0.1
Karpfen mariniert, gegrillt|180|8||147,18.7,4.8,5.6,0.1,4.7,1.4,0.94,0.1
Karpfen im Backteig (mit Bier) frittiert|250|8||244,16.1,13.5,13.6,1,0.1,2,0.42,0.2
Schleie pochiert im Wurzelsud|250|8||54,9.7,1.8,0.5,1.5,1.8,0.1,0.15
Schleie paniert, frittiert|180|8||208,17.4,14,8.7,1.2,0.9,1,0.58
Schleie gedünstet, mit Senfsauce|250|8||82,11.3,1.9,3.1,0.2,0.8,1.7,0.65
Rotbarschfilet gedünstet, in Kräutersauce|250|8||96,9.8,1.7,5.5,0.1,0.5,2.4,0.65
Rotbarschfilet gedünstet, mit Tomatensauce (aus Tomatenmark)|250|8||105,11.1,1,6.1,0.3,1,0.8,0.55
Rotbarsch paniert, gebraten|180|8||192,15.5,6.6,11.1,0.6,0.7,1.5,0.62
Rotbarschfilet gedünstet|250|8||113,13,0.3,6.5,0.1,0.3,0.8,0.66
Barsch Müllerinart (mehliert, gebraten)|250|8||97,17.6,2.8,1.3,0.4,0.4,0.1,0.34
Rotbarsch pochiert polnische Art|250|8||97,9.2,4.1,4.6,0.3,0.7,0.8,0.52,0.1
Schwertfisch pochiert (ohne Sauce)|180|8||90,15.9,0.2,2.7,0,0.2,0.5,0.33
Schwertfisch-Rouladen gebraten|180|8||173,22.8,1,8.5,0.3,0.1,3.5,0.89
Schwertfisch gedünstet|250|8||119,16,0.3,5.9,0,0.3,0.8,0.67
Schwertfisch gebraten, mit gedünstetem Paprika-Tomaten- und Gurkengemüse|250|8||86,10.3,2.3,3.6,0.9,2.3,0.5,0.95
Zanderfilet paniert, gebraten|180|8||185,19.3,6.6,8.7,0.6,0.7,1,0.5
Zanderfilet Müllerinart (mehliert, gebraten)|250|8||107,18.9,4,1.3,0.4,0.4,0.2,0.39
Aal in Rotwein mariniert, pochiert|250|8||219,9,0.5,19.5,0.1,0.5,5.5,0.24,0.8
Aal grün (Aal pochiert, in Kräutersauce)|250|8||208,9.3,2,18,0.2,0.7,5.8,0.42
Aal in Tomatensauce (aus Tomaten Konserve), überbacken|250|8||196,7.4,2.4,17.1,0.7,2.4,3.3,0.53
Aal mit Speck gebacken|250|8||361,17.9,0.2,31.9,0,0.2,7.5,0.75
Hecht paniert, gebraten|180|8||184,18,6.6,9.1,0.6,0.7,1.1,0.61
Hecht gedünstet, mit Weißweinsauce und saurer Sahne|250|8||110,11.3,1.9,6.1,0.5,0.9,1.1,0.45,0.1
Hecht gebraten im Ofen badische Art|250|8||124,14.7,1.4,6.5,0.2,1,2.9,0.5
Hecht gefüllt, gebacken|250|8||104,19,1,2.6,0.1,0,0.3,0.49
Hummer Thermidor (gratiniert mit Käse und Sauce)|250|8||123,11,2.2,6.8,0.4,0.9,3.6,1,1.1
Hummer gegart, in Currysauce|250|8||87,10.1,1.4,4.1,0.2,0.2,1.4,0.95,0.6
Jakobsmuscheln gebraten provenzalische Art|250|8||89,6.1,3.5,5.1,1.6,2.6,0.4,0.39,0.1
Tintenfischringe im Backteig (mit Bier) frittiert|250|8||185,12.5,10.3,10,0.8,0.2,1.1,0.73,0.1
Tintenfische mehliert, gebraten|180|8||96,16.2,2.2,2.2,0.2,0.3,0.4,1.01
Tintenfischtuben gefüllt, gegrillt|180|8||173,20.1,5,7.8,0.5,0.5,1.1,2
Tintenfischringe im Backteig frittiert, mit Tsatsiki|250|8||159,10.1,8.6,9,0.8,1,1.8,0.63,0.1
Schnecken im Sud gekocht|250|8||78,16.5,0,1.3,0,0,0.2,0.27
Schnecken gebacken Burgunder Art|250|8||291,17.8,0.6,23.8,1.4,0.6,14.2,0.54
Scampi gegart, in scharfer Tomatensauce (aus Tomaten Konserve)|250|8||88,9.3,2.7,4,1,2.7,0.4,0.54
Riesengarnelen mariniert, gegrillt|180|8||181,24,0.1,9.2,0.2,0.1,0.9,0.48
Rotbarsch gebraten, mit heller Sauce mit Sahne|250|8||154,10.2,1.8,11.6,0.2,1.1,5.2,0.59
Rotbarschauflauf|250|8||201,10,9.4,13.5,0.7,1.9,5.1,1.38
Rotbarschauflauf mit Gemüse|250|8||100,8,2.3,6.4,1,1.4,2.3,0.55
Rotbarschragout|250|8||105,10.7,1.4,4.6,0.6,1.4,0.7,0.46,1.9
Fischfrikadellen mit Seelachs gebraten|180|8||124,15.6,6.1,3.9,0.6,1,0.8,0.53
Schwertfischsalat mit Senfmarinade|250|8||122,10.7,1.2,7.9,0.4,1.2,1,0.6
Seehechtfrikassee|250|8||129,13.6,1.5,7.3,0.6,1.5,1.1,0.59
Fischklößchen mit Rotbarsch gegart und Gemüsesauce|250|8||64,5.2,3.8,2.8,1.2,1.7,1.1,0.54
Fischklößchen mit Rotbarsch gegart|250|8||95,11.6,3.6,3.7,0.3,0.3,0.9,0.65
Seehecht mit Senfsauce, überbacken|250|8||99,10.3,1.4,5.7,0.1,0.6,2.7,0.52
Fisch-Curry mit Seelachs und Erdnüssen|250|8||121,12,2.3,6.9,0.5,2.2,1.4,0.47
Fischgulasch mit Seelachs und Paprika|250|8||105,9.7,2.6,5.8,1.3,2.6,0.9,0.38
Fischgulasch mit Seelachs ungarische Art|250|8||86,7.1,4.2,4.2,1.1,2.1,0.8,0.75
Ragout fin mit Rotbarsch|250|8||106,10.8,1.1,6.3,0.2,0.6,2.7,0.66
Seezunge gebraten in Butter, mit Kaisergemüse und Salzkartoffeln|250|8||81,8.2,6.2,2.3,1.2,1.3,0.5,0.39
Seezunge gebraten in Butter|250|8||104,19.4,0.1,2.7,0,0.1,0.9,0.63
Kabeljaufilet gedünstet|250|8||102,15.8,0.1,4.2,0.1,0.1,0.4,0.72
Kabeljaufilet im Backteig (mit Bier) frittiert|250|8||221,14.8,12.8,11.8,0.9,0.2,1.2,0.5,0.2
Rotbarschfilet im Backteig (mit Milch) frittiert|250|8||213,14.2,11.2,12.1,0.8,0.9,1.7,0.57
Rotbarschfilet gegrillt|180|8||132,18,0,6.6,0,0,1,0.64
Rotbarsch mit Champignonsauce, überbacken|250|8||110,6.8,3.9,7.2,0.7,0.9,3.7,0.52
Kabeljaufilet gedünstet, mit Gemüsesauce|250|8||91,11.2,1.9,4,0.8,1.3,0.9,0.52
Kabeljaufilet gedünstet, mit Zitronenbutter und Sauce|250|8||218,14,0.5,17.6,0.1,0.5,11,0.48
Fischstäbchen (mit Alaska-Seelachs) gebraten|180|8||255,13.1,15.6,15.4,0.9,1,1.7,0.68
Seelachsschnitten gegrillt|180|8||124,21.1,0.1,4.3,0,0.1,0.8,0.18
Hamburger Pannfisch, mit Rotbarsch|250|8||181,8.4,9.8,11.6,1.8,1.1,2.6,0.75
Fischkroketten mit Seelachs frittiert|250|8||265,15.9,19.6,13.3,1.6,1.5,2.3,0.86
Seeteufel gebraten|180|8||82,16.9,0.1,1.5,0,0.1,0.2,0.56
Heringsfilet mehliert, gebraten|180|8||188,18.4,5.2,10.4,0.4,0,2.3,0.61
Thunfischaufstrich mit Mayonnaise|250|8||131,18.2,0.6,6,0.1,0.6,0.7,1.07
Thunfischsteak gebraten mit Schinken|250|8||146,18.7,2.5,6.6,0.6,2.5,1.6,0.73
Lachs im Blätterteig gebacken|250|8||229,12,8.9,15.9,0.8,0.8,5.6,0.41
Lachs im Blätterteig gebacken, mit gekochtem Spargel und heller Sauce|250|8||177,9.2,7.5,12,0.9,1.3,4.3,0.41
Lachs gebraten, in heller Sauce mit Sahne und Risi-Pisi|250|8||156,9.2,9.4,8.8,1.2,1.4,3,0.41
Lachs-Spinat-Auflauf|250|8||175,14.2,1.2,12.4,0.5,0.8,5.3,0.35
Rotbarschauflauf mit Kartoffeln und Spinat|250|8||159,8.8,6.3,10.7,1,1,4.1,0.49
Rotbarschfilet pochiert (ohne Sauce)|180|8||90,14.5,0,3.5,0,0,0.7,0.3
Krebse gegart, in heller Sauce mit Sahne|250|8||121,6.6,2.4,9.4,0.3,1.4,4.3,0.62
Spiegelei gebraten|150|7||210,13.4,0.4,17.2,0,0.4,3.1,0.96
Spiegelei gebraten in Butter|150|7||204,13.2,0.4,16.6,0,0.4,7.3,0.94
Spiegelei gebacken, auf gedünstetem Spinat mit Tomaten|150|7||133,6.5,1.6,10.8,1.5,1.4,2.3,0.43
Spiegelei gebraten mit Kochschinken|150|7||204,17.7,0.6,14.3,0,0.6,2.5,1.44
Spiegelei gebraten mit Schinkenspeck|150|7||201,16.2,0.5,14.9,0,0.4,2.6,2.25
Eier im Ausbackteig gebraten|150|7||208,11.6,9.6,13.5,0.6,0.9,2.6,0.48
Eier mit Käse überbacken|150|7||155,8.2,4.3,11.6,0.2,2,6.4,0.92
Rührei gebraten|150|7||203,12.9,0.4,16.6,0.1,0.4,3,0.7
Rührei gebraten in Butter|150|7||172,13.3,0.4,13,0.1,0.4,4.9,0.73
Rührei gebraten mit Pfifferlingen|150|7||165,9.3,1.1,13.6,0.9,1,2.3,0.58
Rührei gebraten mit Pfifferlingen und Speck|150|7||212,8.9,1,18.9,0.8,0.9,4.5,0.91
Rührei gebraten mit Pfifferlingen und Kochschinken|150|7||168,11.2,1.1,13,0.8,1,2.3,0.8
Rührei gebraten mit Speck|150|7||270,12,0.3,24.6,0.1,0.3,6.3,1.21
Rührei gebraten mit Champignons|150|7||148,11.9,1.3,10.6,0.7,0.4,4,0.62
Rührei gebraten mit Käse und Kochschinken|150|7||220,16.4,0.4,16.9,0.1,0.4,4.5,0.98
Rührei gebraten mit Tomaten|150|7||170,10.7,1.4,13.3,0.5,1.4,2.4,0.57
Rührei gebraten mit Paprika|150|7||176,10.8,2.3,13.5,0.8,2.3,2.4,0.57
Rührei gebraten mit Leberkäse|150|7||227,12.9,0.3,19.4,0.1,0.3,4.4,0.9
Rührei gebraten mit Fleischwurst und Zwiebeln|150|7||213,12.2,0.9,17.6,0.3,0.9,4.1,0.95
Rührei gebraten, mit Räucherlachs|150|7||193,15.3,0.3,14.4,0.1,0.3,2.6,1.36
Rührei gebraten mit Kochschinken|150|7||203,14.9,0.5,15.6,0.1,0.4,2.9,0.97
Rührei gebraten mit Kräutern|150|7||202,12.8,0.4,16.5,0.1,0.4,3,0.7
Rührei gebraten mit Zwiebeln|150|7||192,12.1,1.1,15.4,0.3,1.1,2.8,0.66
Omelett gebraten|150|7||197,12.2,0.7,16.2,0,0.7,3,0.5
Omelett gebraten mit Käse|150|7||213,13.2,0.7,17.5,0,0.7,3.6,0.53
Omelett gebraten mit Kräutern|150|7||195,12.1,0.7,16,0.1,0.7,2.9,0.5
Omelett gebraten, gefüllt mit blanchiertem Gemüse und Kochschinken|150|7||136,10.1,3.8,8.5,1.8,1.2,1.6,0.5
Omelett gebraten mit Tomaten|150|7||142,6.2,2.1,11.8,0.7,2.1,2,0.31
Omelett gebraten, gefüllt mit gedünsteten Champignons|150|7||163,9.1,2.1,13.2,1,0.7,2.9,0.53
Kräuteromelett gebraten mit Pfifferlingen|150|7||165,10.7,0.7,13.1,1,0.6,2.4,0.51
Schaumomelett gesüßt, gebraten, mit Zitronensaft beträufelt|150|7||238,10.6,8.5,17.9,0,8.5,3.3,0.44
Schaumomelett gebraten mit Gemüse|150|7||168,8.2,2,13.9,1.4,1.1,2.2,0.69
Omelett gebraten mit Kartoffeln und Kochschinken|150|7||170,8,7.2,11.9,0.9,1,1.8,0.62
Eier gekocht|150|7||135,13.2,0.3,9,0,0.3,2.4,0.39
Eier gekocht, gesalzen|150|7||134,13.1,0.3,9,0,0.3,2.4,0.83
Eier weich gekocht, mit Senfsauce|150|7||103,6.7,2.3,7.3,0.2,1,2.9,0.65
Eier russisch|150|7||225,12.6,0.4,19.1,0.1,0.4,2.7,2.13
Eier pochiert (verlorene Eier)|150|7||136,13.3,0.3,9.1,0,0.3,2.5,1.38
Eierfrikassee mit Pilzsauce|150|7||107,9.9,1.6,6.7,0.6,0.7,2.5,0.75
Eierstich mit Kräutern|150|7||100,7.7,2.1,6.8,0.1,2.1,2.8,0.59
Eier gekocht, mit Remouladensauce, gestreckt mit saurer Sahne|150|7||196,9.7,1.2,16.8,0.1,1.2,3.1,0.78
Eier pochiert, mit Meerrettichmayonnaise|150|7||273,10.2,1,25.2,0.3,0.8,3.3,1.27
Eier weich gekocht, mit Specksauce|150|7||108,7.2,3,7.4,0.3,0.4,1.6,0.5
Eierfrikassee mit Blumenkohl und Spargel in heller Sauce, dazu Risotto|150|7||89,5,7.2,4.4,0.9,1.2,1.5,0.46
Quarkklöße (mit Zucker und Zimt)|150|7||182,9.6,20.7,6.4,1,7.7,3.7,0.27
Quarkklöße mit Süßkirschkompott, Zucker und Zimt|150|7||146,6,21,3.9,1.2,12.7,2.2,0.16
Schnittlauchquark (aus Sahnequark)|150|7||132,8.8,2.9,9.2,0,2.9,5,0.46
Schnittlauchquark (aus Magerquark)|150|7||64,9.6,3.7,1,0,3.7,0.6,0.46
Kartoffeln gekocht, mit Kräuterquark und Butter|150|7||101,5.3,9.9,4.1,1.1,2,2.5,0.33
Kräuterquark (aus Magerquark)|150|7||80,9.5,3.8,2.7,0,3.8,1.4,0.47
Brötchen mit Tilsiter und saurer Sahne überbacken|150|7||348,17.6,24.5,19.5,1.6,1.9,11.7,1.68
Käsefondue (mit Alkohol)|150|7||252,16.9,0.1,19,0.1,0.1,11.6,0.74,1.6
Käsescheiben paniert, gebraten|150|7||414,25.8,5.8,31.6,0.5,0.5,18.1,0.66
Käsepudding im Wasserbad gegart|150|7||239,12,16.8,13.5,1.1,1.6,7.5,0.98
Käse im Blätterteig gebacken|150|7||426,16.6,15.5,32.7,1.1,0.1,14.7,1.11
Camembert paniert, frittiert|150|7||294,18.4,5.1,22.1,0.4,0.5,11.1,1.26
Käsesoufflee|150|7||338,14.9,5.6,28.3,0.4,1,16.2,0.78
Käse-Weißbrot-Auflauf|150|7||260,15.3,17.3,14,1.3,2.1,8.4,1.07
Kräuterbutter|20|7||618,1.3,0.9,67.3,1.1,0.9,43.1,0.23
Meerrettichbutter|20|7||557,2.5,3.7,58.7,1.2,2.8,37.6,0.2
Senfbutter|20|7||590,3.9,0.9,63.2,0.7,0.9,38.2,0.56
Souffle mit Räucherforelle|150|7||288,9.7,6.6,24.4,0.7,2,10.3,0.96
Schafskäse-Dip|60|7||236,8.6,6.4,18.6,2.3,6.4,10.8,0.93
Kochkäse (selbstgemacht)|60|7||246,14,2.6,19.7,0,2.4,11.6,1.05
Schafmilch-Camembert paniert, frittiert|150|7||310,17.1,5.5,24.2,0.4,0.9,13,1.32
Lachs-Dillcreme (mit Frischkäse)|60|7||230,10.7,2.5,19.5,0,2.5,10.7,1.59
Ofenkäse mit Knoblauch und Thymian gebacken|150|7||270,20.6,0,20.8,0.1,0,14.4,1.46
Basilikumbutter|20|7||551,2.7,1.7,59.1,0.5,1.5,35.4,0.45
Zitronenbutter|20|7||667,1.1,0.7,73.1,0,0.7,46.8,0.45
Apfelklöße|150|4||196,5.7,29,5.8,2.3,6.3,3.2,0.22
Grießschnitten gebraten, mit Zucker und Zimt|150|4||223,6.2,18.3,13.7,0.7,8.4,3.7,0.27
Karthäuser Klöße gebraten, mit Zucker und Zimt|150|4||280,7.8,35.4,11.6,1.7,12.6,2,0.92
Arme Ritter gebraten, mit Zucker und Zimt|150|4||284,7.1,34.4,12.6,1.9,12.8,2.7,0.78
Savarin (getränkt mit Weißwein)|150|4||291,7.8,36,10.9,2.1,9.6,6,0.14,1.9
Savarin (getränkt mit Fruchtsaft)|150|4||283,7.9,37,10.9,2.1,11.4,6,0.14
Baba mit Rum|150|4||315,6.6,50,8.7,2.8,20.1,1.2,0.44,0.5
Dampfnudeln süß gebraten|150|4||348,7.7,42,16.1,2.5,9.2,5.6,0.51
Dampfnudeln salzig gebraten|150|4||333,6.5,39,16.2,2.4,6.6,1.6,0.84
Hefeplinsen gebraten|150|4||328,7.5,37,16.2,2.2,8.8,2,0.12
Rohrnudeln gebacken|150|4||370,7.4,45,17.2,2.8,9.4,6.5,0.54
Buchweizenplinsen gebraten|150|4||319,7.8,33,16.8,2.1,10.5,4.5,0.1
Apfel-Bananenmus (roh) mit Rosinen|150|4||70,0.9,14.1,0.4,2,12.7,0.1,0,0.1
Apfel-Bananen-Birnensalat mit Honig gesüßt|150|4||72,0.7,15.1,0.4,2.2,13.2,0.1,0,0.1
Apfel-Bananen-Birnenmus roh|150|4||66,0.7,13.8,0.4,2,12,0.1,0,0.1
Apfel-Bananensalat mit Honig gesüßt|150|4||73,0.8,15,0.4,2,13.4,0.1,0,0.1
Rahmnockerln gebraten|150|4||193,6.7,13.6,12.3,0.5,7.1,5.7,0.2
Pfannkuchen/Eierkuchen mit Milch 3,5 % Fett, gebraten, gefüllt mit Konfitüre|150|4||263,7.4,33.1,10.8,1.9,8.7,1.9,0.29
Quarkplinsen gebraten|150|4||257,10.6,21.6,13.9,1,8.5,4,0.13
Hefeplinsen mit Apfel, gebraten|150|4||280,6.1,33,13.2,2.3,9.5,1.7,0.1
Grießauflauf mit Rosinen|150|4||128,4.1,13.2,6.4,0.6,6.6,3.1,0.1
Grießauflauf mit Apfel|150|4||121,3.3,13.4,5.7,1.1,7.9,2.5,0.08
Haferflockenauflauf mit Kakao|150|4||169,6.1,14.4,9.3,1.7,7.5,4.7,0.15
Semmelauflauf|150|4||301,8.6,32.5,14.5,1.8,14.3,6.6,0.8,0.2
Scheiterhaufen gebacken|150|4||168,4.9,25.1,4.9,1.8,16,2.2,0.39
Kirschenmichel gebacken|150|4||152,5,21.6,4.8,1.2,12.3,2.1,0.4
Kirschplotzer (mit Weißwein) gebacken|150|4||260,4.6,23.6,15.8,2.4,18,6,0.21,0.1
Schokoladenauflauf|150|4||292,7.1,27.2,16.8,1.6,18.8,8.2,0.14
Apfelauflauf|150|4||199,3.7,24.8,8.9,1.9,18.6,4.5,0.09
Quarkauflauf mit Apfel|150|4||131,4.7,13.5,6.2,0.8,9.2,3.2,0.1
Fruchtmichel mit gemischten Früchten, gebacken|150|4||180,5.7,26,5.6,1.4,15.6,2.5,0.46
Zwiebackauflauf mit Apfel|150|4||168,4.5,22.1,6.4,1.4,14.2,3,0.17
Schwarzbrotauflauf mit Schokolade|150|4||321,6.1,35.9,16.3,3,24.2,6.5,0.43
Milchreispudding mit Mandeln und Sultaninen|150|4||195,5.9,21.6,9.2,1,9.1,4.6,0.12
Nusspudding|150|4||357,8.1,32,21.4,2.1,20.5,7.9,0.4
Plumpudding|150|4||283,4.9,39.3,10.6,3.5,29.9,3.3,0.17
Mangokompott|150|4||90,0.7,20,0.3,1.3,19.3,0.1,0.02
Nektarinenkompott|150|4||70,0.6,15.7,0.1,1,15.1,0,0.01
Pudding englische Art|150|4||248,7,24,13,1.9,13.4,5.7,0.41,0.4
Frankfurter Pudding|150|4||131,3,17.9,4.6,3.1,12.1,1.8,0.19
Bananenkompott|150|4||101,1.1,22.2,0.3,1.6,20.6,0.1,0.01
Buchweizengrütze (mit Milch 3,5 % Fett)|150|4||161,7,20.9,4.9,2.3,3.1,1.9,0.34
Rhabarberkompott|150|4||75,0.5,15.9,0.1,2.5,15.7,0,0.01
Heidelbeerkompott|150|4||65,0.4,12.2,0.5,3.7,12.2,0,0.01
Birnenkompott ungesüßt|150|4||34,0.2,7.5,0.2,1.6,5.7
Apfelkompott mit Weißwein und Sultaninen|150|4||67,0.4,13.6,0.3,1.5,12.9,0.1,0.01,0.5
Apfelkompott mit Weißwein|150|4||61,0.3,12.2,0.3,1.3,11.5,0.1,0.01,0.5
Apfelkompott mit Rosinen und Rum|150|4||56,0.4,11,0.3,1.5,10.3,0.1,0.01,0.4
Himbeerkompott|150|4||70,0.8,12.9,0.2,3.9,12.9
Preiselbeerkompott|150|4||128,0.3,30.1,0.2,1.2,30.1,0,0.01
Brombeerkompott|150|4||80,0.9,18.6,0.1,2.2,15.3,0,0.01
Stachelbeerkompott|150|4||94,0.6,21.5,0.1,2.1,19.6,0,0.01
Birnenkompott|150|4||59,0.2,13.7,0.2,1.5,12.1,0,0.01
Birnen im Sud gekocht|150|4||67,0.3,15.3,0.3,3,12
Birnen gekocht, mit Schokoladensauce|150|4||90,1.8,15,2.3,2,11.2,1.4,0.04
Johannisbeerkompott|150|4||73,1,14.6,0.1,2.4,14.6,0,0.01
Süßkirschkompott|150|4||93,0.7,21.5,0.2,1.4,20.2,0.1
Sauerkirschkompott|150|4||96,0.7,21.4,0.4,0.8,20.7,0.1,0.01
Aprikosenkompott ungesüßt|150|4||38,0.7,7.3,0.1,1.4,6.6,0,0.01
Aprikosenkompott|150|4||61,0.7,13.1,0.1,1.3,12.5,0,0.01
Mirabellenkompott|150|4||86,0.4,20.4,0.1,1,18.8,0,0.01
Dörrpflaumenkompott|150|4||99,0.9,22,0,2.4,19.3,0,0.01
Pflaumenkompott/Zwetschgenkompott|150|4||66,0.2,15.6,0.1,1.2,13.7,0,0.01
Pfirsichkompott ungesüßt|150|4||35,0.6,7.2,0.1,1.5,6.2
Pfirsichkompott|150|4||58,0.6,13,0.1,1.4,12.1
Erdbeerkompott|150|4||61,0.7,12.3,0.3,1.7,12,0,0.01
Fruchtkompott|150|4||71,0.6,15.6,0.3,1.1,14.6,0.1,0.01
Reneclaudenkompott|150|4||75,0.6,17.5,0,1.6,15.6,0,0.01
Quittenkompott|150|4||87,1.3,13.6,1.6,4.7,12,0.1,0.01
Kürbiskompott|150|4||82,0.5,19.4,0.1,0.3,19.1,0,0.01
Erdbeerkompott ungesüßt|150|4||41,0.9,6.9,0.4,1.9,6.6
Süßkirschkompott ungesüßt|150|4||59,0.8,12.8,0.3,1.6,11.4,0.1
Apfelmus|150|4||59,0.3,12.5,0.4,1.8,11.6,0.2
Johannisbeerkompott ungesüßt|150|4||30,1.1,3.4,0.2,2.7,3.4,0,0.01
Apfelmus mit Zimt|150|4||53,0.4,10.4,0.5,2,9.4,0.2,0.01
Nektarinenkompott ungesüßt|150|4||32,0.7,6,0.1,1.1,5.3
Rharbarbergrütze mit Vanillesauce|150|4||102,1.7,18.8,1.7,1.3,14,0.8,0.04
Bratapfel gefüllt gebacken|150|4||160,0.9,22.1,6.8,2.3,21.1,3.8,0.01
Bratapfel gefüllt gebacken, mit Vanillesauce|150|4||157,2.3,18.9,7.4,1.8,16.8,3.4,0.04
Bratapfel ungefüllt gebacken|150|4||142,0.5,19.3,6.2,2.2,18.2,4.1,0.01
Apfelküchlein (Apfelringe im Milchbackteig) gebraten|150|4||194,3.5,22,9.7,2.2,9.8,1.3,0.06
Apfelküchlein gebraten, mit Vanillesauce|150|4||174,3.6,20.2,8.4,1.6,10.2,1.6,0.07
Apfel im Schlafrock (Mürbeteig) gebacken|150|4||248,4.5,30.7,11.1,3.3,16,5.8,0.07
Apfelschmarren gebraten|150|4||215,5.2,25.1,9.9,2,7.9,1.5,0.09
Apfelschnee mit Rum|150|4||61,1.5,10.7,0.3,1.6,9.9,0.1,0.1,0.8
Apfelkompott mit Karamellsauce|150|4||76,1.3,13.4,1.6,0.9,12.2,0.8,0.03
Vanilleäpfel|150|4||128,3.8,15.3,5.4,1.2,12.4,2.2,0.08
Apfelkompott mit Rosinen und Mandeln|150|4||73,1.2,11.2,2,1.9,10.4,0.3,0.01
Erdbeerschaum (mit Sahne)|150|4||145,1.9,19.2,6.3,1,19.2,3.3,0.07
Milchreis mit Milch 3,5 % Fett und Banane roh|150|4||124,4,20.8,2.5,0.9,7.4,1.5,0.08
Milchreis mit Milch 3,5 % Fett und Aprikosenkompott|150|4||116,3.7,19.7,2.3,0.8,7.4,1.4,0.08
Milchreis mit Milch 3,5 % Fett und Stachelbeerkompott|150|4||126,3.7,22.1,2.3,1,9.4,1.4,0.08
Tutti-Frutti|150|4||162,4.6,18.5,7.4,0.7,11.9,3.6,0.15
Orangencreme abgeschlagen (mit Gelatine) mit Weißwein|150|4||189,3.4,12.6,12.8,0,12.6,6.1,0.05,1.3
Apfelkompott mit Vanillesauce|150|4||69,1.5,11.3,1.7,0.9,9.5,0.9,0.03
Erdbeeren gezuckert|150|4||51,0.8,9.5,0.4,1.9,9.4
Heidelbeeren gezuckert|150|4||82,0.5,15.3,0.6,4.6,15.3,0.1,0.01
Himbeeren gezuckert|150|4||65,0.9,11,0.3,4.4,11
Johannisbeeren gezuckert|150|4||75,1.3,13.9,0.2,3.1,13.9,0,0.01
Rumtopf|150|4||333,0.3,17.4,0.1,0.8,16.9,0,0.01,37
Rhabarbercreme einfach|150|4||91,1.7,16.8,1.2,1.8,12.8,0.3,0.05
Heidelbeerkompott ungesüßt|150|4||48,0.4,7.5,0.5,3.8,7.5,0,0.01
Grapefruit gezuckert|150|4||74,0.4,16.5,0.1,0.5,16.5
Charlotte russische Art (mit Bayerischer Creme)|150|4||256,6.2,19.1,17.1,0.2,15.1,8.2,0.19
Fruchtsulze (mit Weißwein)|150|4||64,2.5,5.9,2.3,0.3,5.9,1.2,0.02,0.4
Fruchtgrütze|150|4||110,0.9,23.5,0.2,2.7,18.6,0,0.01
Fruchtkompott gemischt, ungesüßt|150|4||52,0.6,10.6,0.3,1.2,9.6,0.1,0.01
Rote Grütze aus Fruchtsaft|150|4||70,1,14.5,0.1,0.3,8.6,0,0.01
Rote Grütze|150|4||83,1.1,16.8,0.3,2.8,12.6,0,0.01
Apfelgrütze|150|4||92,0.3,21.2,0.2,1.1,19.3,0.1,0.01
Stachelbeergrütze mit Schlagsahne|150|4||126,0.8,23.3,2.9,1.9,17,1.5,0.01
Rote Grütze ungesüßt|150|4||57,0.9,10.6,0.3,2.9,6.2,0,0.01
Kirschgrütze|150|4||114,0.7,26,0.4,0.7,22.4,0.1,0.01
Rhabarbergrütze|150|4||93,0.5,20.8,0.1,2,15.5,0,0.01
Ananasgelee mit Schlagsahne|150|4||83,1.7,12.1,2.9,0.3,11.2,1.5,0.02
Ananasgelee|150|4||61,1.6,12.9,0.1,0.3,12,0,0.01
Weingelee mit Früchten|150|4||87,1.3,17.3,0.1,0.6,17,0,0.01,1.1
Johannisbeergelee mit Schlagsahne|150|4||82,2.3,9.9,3,0.3,9.9,1.6,0.02
Buttermilchgelee mit Erdbeeren|150|4||68,3.1,11.8,0.5,0.8,11.8,0.2,0.05
Fruchtgelee mit Fruchtstückchen und Schlagsahne|150|4||117,2.2,14.6,4.7,0.8,14.5,2.4,0.02
Erdbeerschnee|150|4||105,2.4,22.1,0.2,1.1,22.1,0,0.1
Orangencreme abgeschlagen (mit Stärke)|150|4||104,2.8,18.1,2.2,0.1,13.5,0.6,0.12
Russische Creme (mit Alkohol) mit Schlagsahne|150|4||205,3.9,20,11.1,0,20,5.5,0.14,1.2
Aprikosencreme|150|4||138,4.8,12.8,7.1,0.3,12.7,3.8,0.07
Zitronenwackelpudding|150|4||80,2.1,15,0.2,0.2,14.6,0.1,0.02
Karamellflammeri/Karamellpudding, mit Vanillesauce|150|4||141,3.9,21.1,4.6,0.1,15.5,2.4,0.11
Karamellcreme einfach, gestürzt|150|4||164,4.2,27.8,4,0,23.6,1.9,0.12
Schokoladenflammeri/Schokoladenpudding, mit Vanillesauce|150|4||123,3.9,17.1,4.3,0.1,11.8,2.2,0.12
Grießflammeri/Grießpudding, mit Ei|150|4||119,5.1,13.9,4.6,0.4,8.1,2.1,0.14
Vanillebuttercreme|150|4||578,2,36.9,46.9,0,36.9,30.3,0.04
Mandelcreme (Bayerische Creme mit Mandelkrokant)|150|4||290,7,14.6,22.3,1.1,14.6,9.2,0.12
Vanilleflammeri/Vanillepudding, mit Eigelb|150|4||143,4.6,19.2,5.3,0.1,11.3,2.7,0.15
Schokoladen-Grießflammeri/Schokoladen-Grießpudding|150|4||127,5,16.7,4.4,0.4,9.1,2.3,0.14
Haselnussflammeri/Haselnusspudding|150|4||174,5.3,18.3,8.7,0.5,10.9,2.9,0.14
Karamellflammeri/Karamellpudding|150|4||158,3.9,25.2,4.5,0.1,18.4,2.4,0.13
Grießflammeri/Grießpudding, mit Ei und Kirschsaft|150|4||103,4,13.9,3.5,0.3,9.2,1.6,0.1
Grießflammeri/Grießpudding, mit Ei und Mandeln|150|4||136,5.8,13.5,6.3,0.8,7.9,2.2,0.14
Grießflammeri/Grießpudding, mit Ei und Kirschsauce|150|4||116,4.4,15.5,3.9,0.4,10.3,1.8,0.12
Apfelmus ungesüßt|150|4||51,0.4,10.2,0.4,2,9.1,0.2,0.01
Welfencreme (Vanilleflammeri mit Weinschaum)|150|4||137,4.1,19.9,3.9,0,15.1,1.8,0.15,0.8
Erdbeer-Carpaccio (mit Weißwein)|150|4||54,0.7,9.4,0.3,1.6,9.3,0,0,0.7
Buttermilchsulze (mit Arrak)|150|4||94,3.8,13.3,1.6,0,13.3,0.9,0.08,1.3
Hefepudding|150|4||335,7.6,46,12.6,3.3,12.4,2.2,0.33
Bayerische Creme|150|4||238,5.4,12.9,18.3,0,12.9,9,0.14
Vanillecreme einfach|150|4||146,5.2,16,6.7,0,11.8,3.4,0.14
Vanillecreme abgeschlagen (mit Gelatine)|150|4||213,5.5,13.7,15.1,0,13.7,7.5,0.1
Schokoladencreme abgeschlagen (mit Gelatine) mit Rum|150|4||247,5.5,17.7,16.4,0.8,17.4,8.6,0.09,0.7
Haselnusscreme, eingerührte Art (mit Stärke)|150|4||193,6.5,17.2,10.8,0.8,13,2.8,0.13
Haselnusscreme abgeschlagen (mit Gelatine)|150|4||180,7.5,11.6,11.3,0.8,11.6,2.8,0.13
Mokkacreme abgeschlagen (mit Gelatine)|150|4||191,5.5,13.8,12.6,0.2,13.7,6.6,0.12
Kaffeecreme einfach (mit Stärke)|150|4||146,5.2,16.1,6.7,0,11.8,3.4,0.14
Weißweincreme abgeschlagen (mit Gelatine)|150|4||101,4.7,13.1,2.8,0,13.1,0.8,0.14,0.4
Rotweincreme abgeschlagen (mit Gelatine)|150|4||102,4.6,13.4,2.8,0,13.4,0.8,0.14,0.6
Fruchtcreme roh gerührt (mit Gelatine)|150|4||132,3.4,16.1,5.6,1.2,15.3,2.4,0.05
Erdbeercreme (mit Gelatine)|150|4||154,2.2,9.6,11.5,1,9.6,6,0.04
Zitronencreme (mit Gelatine) mit Weißwein|150|4||197,3.2,12.5,13.6,0,12.5,6.6,0.05,1.1
Erdbeeren mit Schlagsahne|150|4||116,1.3,5.1,9.5,1.4,5.1,5,0.03
Zitronencreme (mit Gelatine)|150|4||158,5.6,10.6,9.8,0.2,10.6,5.1,0.08
Ambrosiacreme (Saure-Sahne-Creme mit Rum)|150|4||131,4.2,17.7,4,0,17.7,2.1,0.1,0.7
Sahneflammeri/Sahnepudding, mit Früchten|150|4||185,2.7,18.9,10.7,0.8,13.6,5.5,0.09
Ananasringe im Milchbackteig gebraten|150|4||192,3.7,21.2,9.8,1.7,9.2,1.3,0.07
Quarkspeise einfach, mit Schokolade|150|4||117,7.5,15,2.8,0.3,14.9,1.7,0.08
Quarkspeise einfach, mit Erdbeeren|150|4||81,6.2,10.6,1.2,0.4,10.6,0.8,0.07
Quarkcreme|150|4||127,8.5,10.9,5.3,0,10.9,2.9,0.08
Früchtequark|150|4||94,4.8,15.6,1,0.7,15.2,0.6,0.05
Quarkspeise mit Ananas|150|4||121,6,12.3,5.1,0.3,12.3,2.8,0.09
Quarkauflauf mit Fruchtsauce|150|4||124,3.5,16.6,4.6,0.6,13.1,2.3,0.07
Quarkkrapfen frittiert|150|4||340,7,39.4,16.3,2.5,17.9,6.3,0.26
Quarkauflauf|150|4||232,10.5,21.5,11.1,1.3,14.2,3.8,0.37
Quarkspeise mit Sauerkirschen|150|4||119,6,11.7,5.1,0.2,11.4,2.8,0.09
Vanillequark|150|4||138,7.6,11.8,6.5,0,11.8,3.6,0.11
Quarkspeise mit Erdbeeren|150|4||111,5.8,10.3,4.9,0.5,10.2,2.6,0.09
Quarkspeise mit Himbeeren|150|4||112,5.8,10,4.9,1.3,10,2.6,0.09
Quarkklöße gefüllt mit Aprikosen|150|4||133,5.6,18.4,3.5,1.3,11,2,0.15
Quarkkeulchen (mit Kartoffeln) gebraten|150|4||259,6.6,29.4,12.2,1.8,15,1.1,0.3
Quarkkeulchen (gerührter Hefeteig) gebraten|150|4||357,9.6,39,17.3,2.4,13.9,5.3,0.07
Quarkpudding|150|4||280,12.2,25.6,13.8,1.5,16.3,5.1,0.18
Quarkspeise mit Süßkirschen|150|4||120,5.8,12.8,4.9,0.5,12.3,2.6,0.09
Bananenquark|150|4||114,7.7,12.6,3.2,0.6,11.9,1.7,0.05,0.1
Quarkspeise mit Pfirsichen|150|4||113,5.8,10.9,4.9,0.4,10.6,2.7,0.09
Quark (Magerstufe) mit Konfitüre|150|4||90,10.3,11,0.2,0.2,11,0.1,0.07
Quark (Halbfettstufe) mit Konfitüre|150|4||127,10.6,10.4,4.4,0.2,10.4,2.4,0.08
Quark-Mokka-Creme|150|4||289,6.3,18.7,20.5,1.6,18.3,11.4,0.07
Schwarzwaldbecher mit Quark (mit Alkohol)|150|4||186,5.3,16.1,9.9,1,15.7,5.5,0.07,1.2
Grüne Grütze|150|4||54,0.5,11.7,0.1,1.4,9.7,0,0.01
Erdbeerjoghurt mit Sahne|150|4||96,2.6,9.7,4.8,0.7,9.6,2.7,0.06
Joghurtcreme|150|4||113,4.6,15.6,3.3,0,15.6,1.6,0.14
Zitronen-Joghurt-Creme (mit Gelatine)|150|4||211,2.9,16.8,14.2,0,16.8,7.7,0.07
Kaiserschmarren (mit Milch 3,5 % Fett) gebraten|150|4||250,8.1,23.4,13.2,1.4,7.4,2.3,0.18,0.3
Salzburger Nockerl gebacken|150|4||228,8.4,19.9,12.6,0.3,16,6.3,0.26,0.1
Kaiserschmarren (mit Milch 1,5 % Fett) gebraten|150|4||244,8.1,23.3,12.6,1.4,7.3,2,0.18,0.3
Pfannkuchen/Eierkuchen, mit Milch 3,5 % Fett und Heidelbeeren, gebraten|150|4||241,6,25.7,12,2.7,10,2,0.15
Schaumeierkuchen (Omelette souffle) gebraten, gefüllt mit Konfitüre|150|4||250,8.4,23.8,13.3,0.3,21.6,5.8,0.23
Kartoffelbällchen (Hefeteig mit gekochten Kartoffeln) frittiert|150|4||353,6.8,38,18.8,2.5,12.2,7.1,0.11
Honigpfannkuchen gebraten|150|4||320,6.8,43,12.9,2.6,9.6,3,0.07
Crepes Suzette gebraten|150|4||281,5.3,25.2,16.2,0.8,15.3,9.1,0.15,1.3
Schaumeierkuchen (Omelette souffle) gebraten|150|4||253,9.3,20,14.9,0.2,17.5,6.5,0.26
Pfitzauf/Kuchenmichel, gebacken|150|4||242,8.2,30.1,9.5,1.7,6.8,4.3,0.15
Zabaione (mit Alkohol)|150|4||360,5.3,48,10.8,0,48,2.9,0.05,7.1
Mandelkrokant|150|4||549,14.9,23,42.6,6.8,22.8,10.2,0.01
Apfel-Bananen-Birnenmus ungesüßt|150|4||65,0.7,13.4,0.4,2.3,11.4,0.1,0,0.1
Apfel-Mangomus ungesüßt|150|4||60,0.6,12,0.5,1.9,10.5,0.1,0.01
Apfelkompott|150|4||46,0.3,9.4,0.3,1.4,8.6,0.1,0.01
Backobstkompott gebunden mit Stärke|150|4||194,1.4,42.9,0.2,4.5,39.6,0,0.04
Heiße Himbeersauce|150|4||59,0.9,9.6,0.3,4.3,9
Grießbrei (als Dessert) mit Erdbeersauce roh|150|4||102,3.1,15,3,0.6,10.6,1.8,0.07
Grießbrei (als Dessert) mit Karamellsauce|150|4||113,4,15.9,3.7,0.2,11.2,2.1,0.1
Grießbrei (als Dessert) mit Kirschsauce|150|4||102,3.1,16.4,2.4,0.5,11.7,1.4,0.07
Grießbrei (als Dessert) mit Schokoladensauce|150|4||109,4.2,13.6,4.1,0.4,7.8,2.6,0.1
Grießbrei (als Dessert) mit Vanillesauce|150|4||107,4.2,13.7,3.8,0.2,8.3,2.2,0.1
Grießflammeri/Grießpudding, ohne Ei|150|4||118,4.3,17.7,3.2,0.4,9.8,2,0.12
Grießschnitten gesüßt gebraten|150|4||148,3.4,10.9,10,0.4,3.2,1.6,0.07
Joghurt 1,5 % Fett mit Erdbeeren|150|4||54,3.7,6,1.2,0.6,5.8,0.6,0.1
Milchreis mit Milch 3,5 % Fett und roter Grütze|150|4||123,3.8,20.7,2.4,1.2,7.4,1.4,0.08
Schokoladenflammeri/Schokoladenpudding|150|4||126,3.9,18.3,4,0.2,12.1,2.1,0.14
Vanilleflammeri/Vanillepudding (als Dessert) mit Karamellsauce|150|4||141,4.2,20,4.9,0.1,14.2,2.5,0.12
Vanilleflammeri/Vanillepudding (als Dessert) mit Schokoladensauce|150|4||137,4.4,17.6,5.3,0.2,10.9,3,0.13
Vanilleflammeri/Vanillepudding, mit Ei|150|4||127,4.8,16.6,4.5,0.1,9.9,2.5,0.17
Kaffeecreme (mit Gelatine)|150|4||331,5.6,17.7,26.2,1.1,17.3,14,0.19
Pannacotta|150|4||330,3.4,9.5,30.9,0,9.5,16.4,0.13
Sahneflammeri/Sahnepudding, mit Eigelb|150|4||244,4,18.9,17,0.1,11,8.8,0.15
Sahneflammeri/Sahnepudding (als Dessert) mit Karamellsauce|150|4||207,3.8,19.8,12.4,0.1,14,6.5,0.12
Sahneflammeri/Sahnepudding (als Dessert) mit Kirschsauce|150|4||212,3.2,20,13.1,0.2,13.7,6.8,0.11
Sahneflammeri/Sahnepudding (als Dessert) mit Schokoladensauce|150|4||203,4,17.4,12.9,0.2,10.7,6.9,0.13
Quark-Grieß-Auflauf|150|4||143,5.5,13.4,7.3,0.4,8.5,3.8,0.12
Pfannkuchen/Eierkuchen, mit Milch 3,5 % Fett und Apfel, gebraten|150|4||203,6,24.3,8.6,2.2,4.3,1.5,0.23
Pfannkuchen/Eierkuchen, mit Milch 3,5 % Fett und Rosinen, gebraten|150|4||268,7.8,33.4,11,1.9,13.4,5.6,0.2
Tiramisu fettreduziert, mit Likör|150|4||219,7.9,30,6.6,1.2,21,3.2,0.21,0.7
Tiramisu (ohne Ei) mit Likör und Früchten|150|4||209,3.7,21,11.3,2,15,7.1,0.13,0.4
Cheeseburger, doppelter|250|16||230,13.2,14.7,12.7,1.2,3.4,5,1.5
Doppeldecker Burger|250|16||240,10.5,15.3,14.7,1.4,2.6,3.8,1
Frikadelle mit Senf|250|16||261,18,4.4,18.9,0.7,1,5.4,0.76
Frikadelle mit Kartoffelsalat und Senf|250|16||198,8.4,7.8,14.5,1.1,1.1,2.8,0.54
Frikadelle mit Pommes frites und Tomatenketchup|250|16||240,10,18.3,13.7,1.5,3,2.9,0.9
Frikadelle mit Bratkartoffeln aus rohen Kartoffeln und Tomatenketchup|250|16||235,8,16.6,14.7,2,1.4,2.4,0.52
Bockwurst mit Senf|250|16||241,12.2,0.2,21.2,0.3,0.2,7.6,2
Wiener Würstchen mit Senf|250|16||271,12.1,0.2,24.3,0.3,0.1,8.5,2.05
Wiener Würstchen mit Brötchen und Senf|250|16||274,11.4,18.4,16.7,1.4,1.1,5.7,1.98
Knacker mit Senf|250|16||255,19.8,0.2,19.3,0.3,0.1,7.1,3
Knacker mit Brötchen und Senf|250|16||263,16.5,18.4,13.4,1.4,1.1,4.8,2.5
Knacker mit Kartoffelsalat und Senf|250|16||191,8.3,6.5,14.3,1,0.8,3.2,1.25
Brühwurst mit Senf|250|16||183,14.3,0.2,13.8,0.2,0.1,5.3,2
Brühwurst mit Brötchen und Senf|250|16||213,13,17.1,10,1.3,1.1,3.7,2
Brühwurst mit Kartoffelsalat und Senf|250|16||165,6.6,6.2,12.3,0.9,0.7,2.7,1
Bratwurst mit Senf|250|16||244,12.2,0.2,21.5,0.3,0.1,7,2.1
Bratwurst mit Kartoffelsalat und Senf|250|16||188,5.6,6.4,15.2,1,0.8,3.2,1.03
Rostbratwurst mit Senf|250|16||196,17.4,0.2,13.9,0.3,0.1,5,1.93
Rostbratwurst mit Kartoffelsalat und Senf|250|16||170,7.6,6.4,12.3,1,0.8,2.5,0.97
Schaschlik mit Brötchen und Tomatenketchup|250|16||172,15.2,10.7,7.3,1.4,3.9,1.9,1
Vanillecremeeis mit Schlagsahne|120|16||238,3.4,11.3,19.9,0,11.1,10.4,0.1
Vanillesahneeis|120|16||292,3.6,13,25.1,0,13,12.7,0.09
Vanilleparfait (Halbgefrorenes)|120|16||328,3.6,28.7,22,0,28.7,10.5,0.07
Vanillecremeeis mit Schlagsahne und Früchten (Konserve)|120|16||162,2.2,12.6,11.3,0.5,12.4,5.9,0.06
Vanillesahneeis mit Orangenlikör|120|16||293,3,16.5,20.5,0,16.5,10.4,0.09,4.3
Schokoladensahneeis|120|16||322,3.9,18.4,25.6,1.1,18,13.3,0.08
Mokkasahneeis|120|16||291,3.7,13,24.9,0.1,13,12.6,0.09
Erdbeersahneeis|120|16||241,2.9,9.8,20.9,0.4,9.8,10.5,0.07
Vanillesahneeis mit heißer Schokoladensauce|120|16||181,4,14.1,12,0.3,11,6.5,0.1
Vanillesahneeis mit Schlagsahne, frischen Erdbeeren und Rum|120|16||157,1.7,6.7,12.1,1.1,6.7,6.2,0.04,1.5
Vanillecremeeis mit heißer Himbeersauce|120|16||91,1.8,12.1,2.8,3.1,11.5,1.3,0.03
Birne Helene|250|16||166,2.6,15.9,10.1,1.1,13.9,5.3,0.07
Pfirsich Melba|250|16||170,2.2,16.5,10.4,0.6,16.2,5.4,0.05
Vanillecremeeis|120|16||176,4.3,18.5,9.4,0,18,4.6,0.1
Erdbeercremeeis|120|16||142,3.5,17,6.4,0.5,16.9,3.2,0.07
Schokoladencremeeis|120|16||216,4.5,22.5,11.8,0.9,21.7,6.1,0.09
Zitronensorbet|120|16||123,0.7,28.1,0.1,0,28.1,0,0.03
Erdbeereis|120|16||170,1.4,22.8,7.6,0.9,22.8,3.9,0.04
Fürst-Pückler-Eis|120|16||276,5,18.3,20,1.1,18.1,8.8,0.1
Baiser-Eistorte|120|16||277,3.9,49.6,6.9,0.5,49.5,3.5,0.17
Chickenburger|250|16||194,15.3,17.6,6.6,1.4,1.8,0.8,0.81
Gyrosburger|250|16||156,14.3,14,4.3,1.6,1.4,1,0.73
Falafel (Kichererbsenbällchen) frittiert|250|16||193,8.9,17,8,7.5,1.7,1.1,1.26
Aprikoseneis|120|16||173,1.4,23.9,7.5,0.7,23.5,3.9,0.04
Himbeereis|120|16||172,1.4,22.5,7.5,2.2,22.5,3.9,0.04
Haselnusscremeeis|120|16||224,5.7,14.2,15.9,0.8,13.8,5.2,0.1
Tartufo di Pizzo (mit Nuss- und Schokoladeneis)|120|16||231,4.4,29,10.6,0.8,27.7,4.2,0.09
Tartufo, Vanilleeis im Schokoladenmantel (mit Alkohol)|120|16||375,5,30,24.1,4.3,29,15.4,0.07,1.4
Vanillecremeeis mit Schlagsahne und frischen Erdbeeren|120|16||151,2.3,9,11.4,0.9,8.8,5.9,0.05
`;
