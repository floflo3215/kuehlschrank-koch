// Richtpreise je Katalog-Zutat (Discounter-Eigenmarke, Deutschland, Stand Dezember 2026).
// Format: id: [Euro, Bezug] – Bezug 'kg' = Euro je kg, 'l' = Euro je Liter, 'Stk' = Euro je Stück.
// Eigene Kassenbons ersetzen diese Werte automatisch durch echte Preise aus deiner Gegend.
// Anker aus Meldungen Nov./Dez. 2026: Butter 250 g 0,99 €, Orangensaft 1 l 1,39 €.
const PRICE_STAND='2026-12-19';
const PRICE={
 eier:[0.25,'Stk'],butter:[3.96,'kg'],gouda:[8.5,'kg'],mozzarella:[7.0,'kg'],feta:[8.0,'kg'],frischkaese:[5.0,'kg'],joghurt:[1.6,'kg'],quark:[3.4,'kg'],schmand:[4.0,'kg'],
 haehnchen:[11.0,'kg'],hack:[9.0,'kg'],speck:[11,'kg'],kochschinken:[12,'kg'],wuerstchen:[7.0,'kg'],tofu:[7.5,'kg'],
 tomate:[3.5,'kg'],paprika:[5.0,'kg'],zucchini:[2.8,'kg'],gurke:[2.4,'kg'],moehre:[1.3,'kg'],zwiebel:[1.2,'kg'],knoblauch:[8.0,'kg'],kartoffel:[1.3,'kg'],brokkoli:[4.0,'kg'],
 spinat:[6.0,'kg'],salat:[3.0,'kg'],lauch:[2.5,'kg'],mais:[3.0,'kg'],kidney:[2.4,'kg'],kichererbsen:[2.2,'kg'],passiert:[1.6,'kg'],nudeln:[1.2,'kg'],reis:[2.2,'kg'],
 toast:[1.8,'kg'],brot:[3.0,'kg'],wraps:[4.0,'kg'],haferflocken:[1.6,'kg'],apfel:[2.5,'kg'],banane:[1.4,'kg'],zitrone:[3.0,'kg'],avocado:[5.5,'kg'],pesto:[9.0,'kg'],
 kokosmilch:[3.6,'l'],gnocchi:[3.6,'kg'],fruehlingszwiebel:[6.0,'kg'],linsen:[3.0,'kg'],mehl:[0.8,'kg'],pommes:[2.4,'kg'],pizza:[6.0,'kg'],broetchen:[4.2,'kg'],baguette:[3.6,'kg'],
 croissant:[6.5,'kg'],knaecke:[5.0,'kg'],kuchen:[7.0,'kg'],milch:[0.99,'l'],pflanzendrink:[1.2,'l'],sahne:[3.5,'l'],pudding:[2.6,'kg'],margarine:[3.6,'kg'],parmesan:[18,'kg'],
 camembert:[9.5,'kg'],harzer:[8.0,'kg'],salami:[14,'kg'],aufschnitt:[12,'kg'],leberwurst:[8.0,'kg'],pute:[11,'kg'],schwein:[7.5,'kg'],rind:[15,'kg'],haehnchenteile:[5.5,'kg'],
 fisch:[14,'kg'],pilze:[6.0,'kg'],blumenkohl:[2.5,'kg'],kohlrabi:[2.5,'kg'],aubergine:[3.5,'kg'],kohl:[1.5,'kg'],bohnen:[5.0,'kg'],suesskartoffel:[3.0,'kg'],ingwer:[6.0,'kg'],
 kraeuter:[33,'kg'],radieschen:[4.0,'kg'],sellerie:[2.4,'kg'],kuerbis:[2.0,'kg'],chili:[15,'kg'],mais_frisch:[4.0,'kg'],orange:[2.4,'kg'],trauben:[4.0,'kg'],beeren:[10,'kg'],
 birne:[2.8,'kg'],kiwi:[4.5,'kg'],exoten:[4.0,'kg'],melone:[1.5,'kg'],steinobst:[4.0,'kg'],trockenobst:[10,'kg'],feinkostsalat:[6.0,'kg'],dips:[6.0,'kg'],fertiggericht:[7.0,'kg'],
 tkgemuese:[2.6,'kg'],eis:[3.0,'l'],tkfertig:[6.0,'kg'],zucker:[0.95,'kg'],couscous:[3.0,'kg'],muesli:[4.0,'kg'],oliven:[6.0,'kg'],dosengemuese:[2.2,'kg'],obstkonserve:[3.0,'kg'],
 oel:[4.0,'l'],essig:[1.5,'l'],ketchup:[3.0,'kg'],mayo:[4.0,'kg'],senf:[3.0,'kg'],sojasauce:[6.0,'l'],bruehe:[15,'kg'],gewuerz:[25,'kg'],marmelade:[4.0,'kg'],honig:[10,'kg'],
 nussnougat:[5.0,'kg'],erdnussbutter:[7.0,'kg'],wasser:[0.2,'l'],saft:[1.39,'l'],limo:[0.9,'l'],bier:[1.8,'l'],wein:[4.5,'l'],spirituosen:[12,'l'],kaffee:[9.0,'kg'],tee:[20,'kg'],
 schokolade:[8.5,'kg'],kekse:[6.0,'kg'],chips:[7.5,'kg'],gummi:[5.0,'kg'],gemuese_sonst:[3.0,'kg'],obst_sonst:[3.5,'kg'],fleisch_sonst:[10,'kg'],paniermehl:[2.5,'kg'],teig:[6.0,'kg'],
 marzipan:[10,'kg'],fleischersatz:[12,'kg'],fertigsauce:[6.0,'kg'],pfannkuchen:[8.0,'kg'],suessstoff:[10,'kg'],sushi:[20,'kg'],algen:[60,'kg'],proteinpulver:[20,'kg'],
 babynahrung:[5.0,'kg'],spargel:[10,'kg'],nonfood:[0,'kg']
};
