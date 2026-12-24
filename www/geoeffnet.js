// Haltbarkeit nach dem Öffnen (im Kühlschrank, max. 7 °C).
// Vorsichtige Startwerte in Tagen: bei Spannen gilt der untere Wert. Quellen und Spannen: Tabelle
// „Haltbarkeit nach dem Öffnen“ (Verbraucherzentrale, Öko-Test, Stiftung Warentest, Ohio State University u. a.).
// OPEN[zutat] = [Tage, Hinweis]. Zutaten ohne Eintrag (frisches Gemüse, Brot …) haben keinen „Geöffnet“-Zustand.
const OPEN={
 milch:[3,'Frischmilch ca. 3 Tage'],
 proteindrink:[2,'Offen gekühlt 1–2 Tage'],
 pflanzendrink:[5,'Hersteller nennen meist 4–5 Tage'],
 sahne:[3,'Hält offen nur wenige Tage'],
 joghurt:[4,'Hält offen ein paar Tage'],
 quark:[4,'Hält offen ein paar Tage'],
 schmand:[4,'Hält offen ein paar Tage'],
 frischkaese:[4,'Hält offen nur wenige Tage'],
 mozzarella:[2,'In der Lake 1–2 Tage'],
 feta:[4,'In Salzlake 4–5 Tage'],
 gouda:[21,'Am Stück 3–4 Wochen, Scheiben kürzer'],
 parmesan:[30,'Gerieben ca. 2 Monate'],
 pudding:[2,'Fertigpudding 2 Tage'],
 aufschnitt:[3,'Aufschnitt 3–5 Tage'],
 kochschinken:[3,'Aufschnitt 3–5 Tage'],
 leberwurst:[3,'Streichwurst 3–5 Tage'],
 salami:[5,'In Scheiben 3–5 Tage, am Stück ca. 3 Wochen'],
 wuerstchen:[4,'Würstchen 4–5 Tage'],
 speck:[7,'Speck ca. 7 Tage'],
 tofu:[3,'In frischem Wasser 2–3 Tage'],
 dips:[4,'Hummus & Dips höchstens 5 Tage'],
 pesto:[4,'Mit Öl bedeckt halten – Angaben reichen von 4 Tagen bis 4 Wochen'],
 kokosmilch:[3,'In ein Glas oder eine Dose aus Kunststoff umfüllen'],
 passiert:[3,'Passata 3–5 Tage'],
 mais:[2,'Aus der Dose umfüllen'],
 kidney:[2,'Aus der Dose umfüllen'],
 kichererbsen:[2,'Aus der Dose umfüllen'],
 dosengemuese:[2,'Aus der Dose umfüllen'],
 obstkonserve:[7,'Aus der Dose umfüllen'],
 oliven:[14,'Mit Gabel entnehmen, Gurken & Co. 1–2 Wochen'],
 ketchup:[60,'Ketchup & Grillsauce bis 3 Monate'],
 mayo:[28,'Gekaufte Mayonnaise bis 1 Monat'],
 senf:[90,'Ca. 3 Monate – nur mit sauberem Besteck'],
 sojasauce:[90,'Ca. 3 Monate'],
 marmelade:[30,'Viele Wochen'],
 saft:[7,'Saft 1–2 Wochen'],
 blauschimmel:[7,'Gut verpackt, getrennt von anderem Käse'],
 halloumi:[3,'Mit Wasser bedeckt halten'],
 ricotta:[3,'Bald aufbrauchen'],
 maultaschen:[2,'Bald aufbrauchen'],
 tortellini:[2,'Bald aufbrauchen'],
 apfelmus:[7,'Glas bis 1 Woche'],
 mango:[3,'Angeschnitten abdecken'],
 ananas:[3,'Dose umfüllen'],
 kirschen:[5,'Glas bis 1 Woche'],
 pfirsich:[4,'Dose umfüllen'],
 pflaumen:[4,'Dose umfüllen'],
 sauerkraut:[5,'Aus der Dose umfüllen'],
 rotkohl:[5,'Glas 5 Tage'],
 thunfisch:[2,'Aus der Dose umfüllen'],
 lachs:[1,'Räucherlachs spätestens am nächsten Tag'],
 garnelen:[1,'Spätestens am nächsten Tag'],
 fisch:[1,'Räucherlachs spätestens am nächsten Tag']
};
// Genauere Werte nach dem Produktnamen (Name ohne Umlaute, klein): [Muster, Tage, Hinweis]
const OPEN_NAME=[
 [/tomatenmark.*(dose|doese)/,7,'Tomatenmark aus der Dose: 1 Woche, sofort umfüllen'],
 [/tomatenmark/,60,'Tomatenmark in der Tube bis 3 Monate'],
 [/stueckige|gehackte|pizzatomaten|geschaelte/,4,'Dosentomaten 4–5 Tage, umfüllen'],
 [/tomatensauce|tomatensosse|pastasauce|pastasosse|nudelsauce|nudelsosse|sugo|arrabbiata|napoli|bolognese|basilico|ricotta.*sauce/,5,'Tomatensoße 5–7 Tage'],
 [/sahnesauce|sahnesosse|alfredo|carbonara|kaesesauce|kaesesosse|hollandaise/,3,'Sahnesoße 3–4 Tage'],
 [/h-milch|h milch|haltbare milch|haltbarmilch/,2,'H-Milch offen ca. 2 Tage (bis 7 Tage im Kühlschrank)'],
 [/creme fraiche/,4,'Crème fraîche hält offen einige Tage'],
 [/thunfisch|sardine|makrele|hering|fischkonserve/,3,'Fischkonserve 3–4 Tage, aus der Dose umfüllen'],
 [/lachs|forelle|raeucher/,1,'Räucherfisch spätestens am nächsten Tag'],
 [/gurke|cornichon|kapern|silberzwiebel|rote bete|sauerkraut/,14,'Eingelegtes 1–2 Wochen'],
 [/salami.*(stueck|ring)|hartwurst|kabanos/,21,'Hartwurst am Stück ca. 3 Wochen'],
 [/ahornsirup|agavendicksaft|sirup/,180,'Sirup gekühlt 6–12 Monate'],
 [/grillsauce|grillsosse|bbq/,60,'Grillsauce bis 3 Monate'],
 [/selbstgemacht.*mayo/,1,'Selbstgemachte Mayonnaise max. 24 Stunden']
];
// Tage und Hinweis für einen Vorratseintrag, oder null, wenn es keinen Wert gibt
function openInfo(it){
  const n=String(it.name||'').toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
  for(const [re,d,h] of OPEN_NAME)if(re.test(n))return{days:d,hint:h};
  const o=it.ing&&OPEN[it.ing];
  return o?{days:o[0],hint:o[1]}:null;
}
