// Richtpreise je Katalog-Zutat. Quelle: ALDI SÜD Online-Sortiment (rund 2.800 Produkte, Regalpreise ohne Aktionen,
// abgerufen 19.12.2026) und ALDI Nord Obst & Gemüse (Normalpreise). Eigenmarken bei Netto, Rewe (ja!), Edeka (G&G) ziehen meist centgenau nach.
// Nicht online geführte Zutaten (z. B. Parmesan, Kokosmilch, Brühe, Gewürze, frische Kräuter) bleiben Schätzwerte.
// Format: id: [Euro, Bezug] – Bezug 'kg' = Euro je kg, 'l' = Euro je Liter, 'Stk' = Euro je Stück.
// Eigene Kassenbons ersetzen diese Werte automatisch durch echte Preise aus deiner Gegend.
// Anker aus Meldungen Nov./Dez. 2026: Butter 250 g 0,99 €, Orangensaft 1 l 1,39 €.
const PRICE_STAND='2026-12-19';
const PRICE={
 eier:[0.24,'Stk'],butter:[3.96,'kg'],gouda:[6.1,'kg'],mozzarella:[7.1,'kg'],feta:[6.7,'kg'],frischkaese:[5.63,'kg'],joghurt:[1.58,'kg'],quark:[2.6,'kg'],schmand:[3.4,'kg'],
 haehnchen:[11.0,'kg'],hack:[8.1,'kg'],speck:[8.0,'kg'],kochschinken:[8.0,'kg'],wuerstchen:[5.5,'kg'],tofu:[5.73,'kg'],
 tomate:[2.6,'kg'],paprika:[4.0,'kg'],zucchini:[2.0,'kg'],gurke:[1.9,'kg'],moehre:[1.4,'kg'],zwiebel:[1.2,'kg'],knoblauch:[8.0,'kg'],kartoffel:[1.2,'kg'],brokkoli:[2.22,'kg'],
 spinat:[6.0,'kg'],salat:[3.0,'kg'],lauch:[2.5,'kg'],mais:[3.12,'kg'],kidney:[2.71,'kg'],kichererbsen:[2.2,'kg'],passiert:[1.3,'kg'],nudeln:[1.18,'kg'],reis:[1.39,'kg'],
 toast:[1.7,'kg'],brot:[2.2,'kg'],wraps:[3.21,'kg'],haferflocken:[1.5,'kg'],apfel:[2.3,'kg'],banane:[1.19,'kg'],zitrone:[2.98,'kg'],avocado:[4.5,'kg'],pesto:[5.21,'kg'],
 kokosmilch:[3.6,'l'],gnocchi:[1.98,'kg'],fruehlingszwiebel:[6.0,'kg'],linsen:[2.9,'kg'],mehl:[0.59,'kg'],pommes:[1.59,'kg'],pizza:[4.0,'kg'],broetchen:[1.97,'kg'],baguette:[2.6,'kg'],
 croissant:[4.09,'kg'],knaecke:[5.16,'kg'],kuchen:[4.73,'kg'],milch:[0.95,'l'],pflanzendrink:[0.9,'l'],proteindrink:[4.5,'l'],sahne:[3.0,'l'],pudding:[2.45,'kg'],margarine:[3.0,'kg'],parmesan:[18,'kg'],
 camembert:[8.5,'kg'],harzer:[6.45,'kg'],salami:[8.9,'kg'],aufschnitt:[5.0,'kg'],leberwurst:[5.16,'kg'],pute:[11.0,'kg'],schwein:[7.5,'kg'],rind:[13.5,'kg'],haehnchenteile:[4.5,'kg'],
 fisch:[10.0,'kg'],pilze:[3.98,'kg'],blumenkohl:[2.5,'kg'],kohlrabi:[2.5,'kg'],aubergine:[3.5,'kg'],kohl:[1.2,'kg'],bohnen:[5.0,'kg'],suesskartoffel:[3.0,'kg'],ingwer:[6.0,'kg'],
 kraeuter:[33,'kg'],radieschen:[4.0,'kg'],sellerie:[2.4,'kg'],kuerbis:[2.0,'kg'],chili:[15,'kg'],mais_frisch:[4.0,'kg'],orange:[1.2,'kg'],trauben:[4.58,'kg'],beeren:[13.3,'kg'],
 birne:[1.79,'kg'],kiwi:[4.5,'kg'],exoten:[4.0,'kg'],melone:[1.5,'kg'],steinobst:[4.0,'kg'],trockenobst:[10,'kg'],feinkostsalat:[2.29,'kg'],dips:[6.0,'kg'],fertiggericht:[2.24,'kg'],
 tkgemuese:[2.3,'kg'],eis:[1.9,'l'],tkfertig:[4.0,'kg'],zucker:[1.1,'kg'],couscous:[3.0,'kg'],muesli:[2.4,'kg'],oliven:[6.0,'kg'],dosengemuese:[2.0,'kg'],obstkonserve:[3.0,'kg'],
 oel:[2.9,'l'],essig:[2.0,'l'],ketchup:[2.6,'kg'],mayo:[2.6,'kg'],senf:[1.96,'kg'],sojasauce:[5.56,'l'],bruehe:[15,'kg'],gewuerz:[25,'kg'],marmelade:[3.53,'kg'],honig:[6.58,'kg'],
 nussnougat:[4.98,'kg'],erdnussbutter:[5.0,'kg'],wasser:[0.19,'l'],saft:[1.2,'l'],limo:[0.33,'l'],bier:[1.8,'l'],wein:[4.5,'l'],spirituosen:[12,'l'],kaffee:[8.5,'kg'],tee:[20,'kg'],
 schokolade:[8.5,'kg'],kekse:[4.5,'kg'],chips:[3.6,'kg'],gummi:[2.9,'kg'],gemuese_sonst:[3.0,'kg'],obst_sonst:[3.5,'kg'],fleisch_sonst:[10,'kg'],paniermehl:[1.49,'kg'],teig:[3.54,'kg'],
 marzipan:[9.45,'kg'],fleischersatz:[9.0,'kg'],fertigsauce:[6.0,'kg'],pfannkuchen:[8.0,'kg'],suessstoff:[7.3,'kg'],sushi:[20,'kg'],algen:[60,'kg'],proteinpulver:[20,'kg'],
 babynahrung:[5.0,'kg'],spargel:[10,'kg'],nonfood:[0,'kg'],
 maultaschen:[6.36,'kg'],tortellini:[4.23,'kg'],mango:[4.0,'kg'],ananas:[4.0,'kg'],granatapfel:[4.0,'kg'],kirschen:[4.0,'kg'],pfirsich:[4.15,'kg'],pflaumen:[4.0,'kg'],apfelmus:[2.36,'kg'],
 lachs:[18.98,'kg'],thunfisch:[8.6,'kg'],garnelen:[19.4,'kg'],fischstaebchen:[5.54,'kg'],erbsen:[2.39,'kg'],sauerkraut:[1.78,'kg'],rotkohl:[2.23,'kg'],rosenkohl:[3.0,'kg'],griess:[1.5,'kg'],polenta:[2.0,'kg'],blauschimmel:[14.95,'kg'],halloumi:[12.0,'kg'],ricotta:[6.0,'kg']
};
