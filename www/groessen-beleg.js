// Belegte Packungsgrößen: einzeln nachgeschlagen, abgerufen 2026-12. Hat Vorrang vor dem Namensabgleich in groessen.js,
// aber nicht vor selbst eingetragenen Größen und nicht vor einer Größe, die auf dem Bon steht.
// Zeile: Markt (* = Markenware, überall) | Marke (darf auf dem Bon fehlen) | Name | Zutat | Größen in g, „m“ = ml, @Preis, „~“ = ältere Preismeldung | Quelle
//   Name: jedes Wort muss auf dem Bon vorkommen, (in Klammern) darf vorkommen, a/b = eins davon. Steht auf dem Bon ein weiteres Wort, gilt die Zeile nicht.
//   „ca“ vor den Größen: Artikel nicht eindeutig zu bestimmen, bleibt immer „ca.“
// Quellen: W wolt.com (REWE München, dort Marktpreise), R rewe.de, S supermarktcheck.de, F goflink.com (führt REWE-Marken), H hit.de (führt ja!), P preisrunter,
//   L Lidl-Pressemitteilung 10/2025, K Kaufland-Prospekt, G globus.de, A aldi-sued.de, E edeka-foodservice.de, V offerscheck.de, X prospektangebote.de, O Open Food Facts (zum Gegenprüfen weiterer Größen)
const GRB_T=`
REWE|ja|Gouda jung (Holland Scheiben Käsescheiben)|gouda|400@2.45 250@1.89 450@3.79|W R F
REWE|ja|Gouda (Holland Scheiben Käsescheiben)|gouda|400@2.45 250@1.89 450@3.79 300@2.89|W R F
REWE|ja|Gouda jung (Holland am) Stück|gouda|450@3.79|W F O
REWE|ja|Gouda mittelalt (Holland Scheiben Stück)|gouda|300@2.89 450@4.29|W O
REWE|REWE Beste Wahl|Gouda (jung Holland Scheiben)|gouda|210@2.29 175@1.89|S
REWE|ja|Butterkäse (Scheiben)|gouda|400@2.45|W R S F H
REWE|REWE|Butterkäse (Scheiben)|gouda|80@1.69 400|W O
REWE|ja|Tilsiter (Scheiben)|gouda|400|R O
REWE|ja|Emmentaler (am Stück)|gouda|400@3.99 250|W R O
REWE|ja|Emmentaler gerieben/geriebener|gouda|250@1.99 200|S R O
REWE|ja|Reibekäse/Gratin/Gratinkäse (Reibekäse leicht)|gouda|250@1.79 200|W O
REWE|ja|Cheddar (würziger Scheiben)|gouda|150@2.79 175|W O
REWE|ja|Raclette/Raclettekäse (Käse Scheiben)|gouda|400@4.69|W R
REWE|ja|Tiroler Bergkäse|gouda|350@4.49 250|W R O
REWE|ja|Mozzarella|mozzarella|125@0.99|W R F
REWE|ja|Mozzarella gerieben/geriebener|mozzarella|250@1.79|F O
REWE|ja|Mini/Minis Mozzarella|mozzarella|125@1.29 250|W R F O
REWE|ja|Frischkäse (Natur Doppelrahmstufe)|frischkaese|300@1.79|W R H
REWE|REWE|Frischkäse (Natur Doppelrahmstufe)|frischkaese|175@1.39|W
REWE|ja|Frischkäse/Kräuterfrischkäse (Kräuter)|frischkaese|300@1.69|W O
REWE|ja|Körniger Frischkäse (leicht Halbfettstufe)||200@1.39|W O
REWE|ja|Ziegenweichkäse/Ziegenweichkäserolle (Rolle)|camembert|180@1.99|R P O
REWE|ja|Französischer Camembert|camembert|250@2.99|W O
REWE|ja|Camembert|camembert|250@2.99 125|W O
REWE|ja|Speisequark/Magerquark (Magerstufe mager)|quark|500@1.19 250@0.69|R F H
REWE|ja|Schlagsahne|sahne|200@0.89|F O
REWE|ja|Schmand|schmand|200|O
REWE|ja|Creme fraiche (classic)|schmand|200@0.99|F S
REWE|ja|Butter/Markenbutter (deutsche mildgesäuert mild gesäuert)|butter|250|R S O
REWE|ja|Irische Butter|butter|250@1.79|H
REWE|ja|Salami (Delikatess)|salami|200@1.99|W R
REWE|REWE|Salami|salami|70|O
REWE|ja|Salami hauchfein/hauchfeine (Delikatess)|salami|200@2.99|S R
REWE|ja|Edelsalami (Delikatess mild geräuchert)|salami|150@1.99|W O
REWE|REWE Wilhelm Brandenburg|Edelsalami|salami|80|O
REWE|ja|Geflügelsalami|salami|200@1.99 130|W R O
REWE|REWE Regional|Salami geräuchert (1a halbrund)|salami|100@2.29|R O, Preis: andere REWE-Salami 100 g (S)
REWE|REWE Beste Wahl|Paprikasalami|salami|80@2.19|W
REWE|REWE Beste Wahl|Pfeffersalami (Delikatess)|salami|100@2.29|S
REWE|ja|Kochschinken (Delikatess)|kochschinken|200@1.79|W R
REWE|ja|Hinterschinken (hauchzart hauchzarter gebacken)|kochschinken|150@2.39|W O
REWE|ja|Schinkenwürfel|speck|250@2.59|W O
REWE|ja|Lachsschinken (Delikatess)|kochschinken|100@1.89|W R
REWE|REWE Beste Wahl|Lachsschinken (Delikatess)|kochschinken|80@2.69|F H
REWE|ja|Schwarzwälder Schinken|kochschinken|200@2.79|W S
REWE|ja|Landschinken (luftgetrocknet)|kochschinken|150@2.25|S
REWE|ja|Leichtschinken/Leichtrohschinken (Delikatess)|kochschinken|ca 150@2.39 175|S R O
REWE|REWE Beste Wahl Wilhelm Brandenburg|Leichtschinken/Leichtrohschinken (Delikatess)|kochschinken|ca 150@2.89 100 80|F R S: drei Sorten, Name auf dem Bon passt zu allen
REWE|REWE Wilhelm Brandenburg|Räucherschinken|speck|ca 100@2.59 200|W S R: nur Kern-/Kesselschinken „geräuchert“ 100 g gefunden, kein Artikel mit genau diesem Namen
REWE|ja|Bacon Streifen|speck|250@2.99 125|W O
REWE|ja|Bacon (Delikatess Scheiben)|speck|100@1.59|W O
REWE|ja|Krustenbraten (Delikatess)|aufschnitt|100@1.99|W O
REWE|ja|Fleischwurst|aufschnitt|650@3.59|W O
REWE|ja|Geflügelfleischwurst|aufschnitt|500@3.09 400|W O
REWE|ja|Geflügelmortadella|aufschnitt|200@1.39|W O
REWE|ja|Lyoner (Paprika)|aufschnitt|200@1.49|W O
REWE|ja|Wiener (Würstchen)|wuerstchen|400|R H O
REWE|ja|Hackfleisch gemischt/gemischtes|hack|500|R O
REWE|ja|Rinderhackfleisch|hack|500|R O
REWE|ja|Vollkorntoast/Vollkorntoastbrot|toast|500@0.89|R F W
REWE|ja|Buttertoast/Buttertoastbrot|toast|500@0.89|R S
REWE|REWE Beste Wahl|Buttertoast|toast|500|R
REWE|REWE Beste Wahl|Bauernbrötchen|broetchen|360@1.19|R W S
REWE|REWE|Bio Bauernbrötchen|broetchen|480|R O
REWE|REWE|Bio Vollkornbrötchen|broetchen|340@2.19 410|R W O
REWE|REWE|Bio Weizenvollkornbrötchen|broetchen|410|R O
REWE|REWE|Bio Roggenbrötchen|broetchen|420@2.69|F
REWE|ja|Chicken/Hähnchen/Hähnchenbrust Nuggets (Backteig)|haehnchenteile|500@3.99 300@2.49 1000|H F P R
REWE|ja|Mini Pizza Margherita|pizza|360@2.49|R H P S
REWE|ja|Steinofen/Steinofenpizza Salami (Pizza)|pizza|1050@3.99 350|S F O
REWE|ja|Fischstäbchen|fischstaebchen|450|R O
REWE|ja|Ketchup/Tomatenketchup (Tomaten)|ketchup|500m@1.29|F O
REWE|ja|Haferflocken (zart zarte kernig kernige)|haferflocken|500@0.69|F O
REWE|ja|Passierte/passiert Tomaten|passiert|500|O
REWE|ja|Spaghetti|nudeln|500|R O
REWE|ja|Dinkel Spaghetti|nudeln|500@1.29|H
REWE|ja|Cookies (American Style Chocolate Chip)|kekse|225@1.49|H O
REWE|REWE Beste Wahl|Gewürzgurken (Delikatess)|oliven|360@1.99|R W F P: Abtropfgewicht, Glas 670 g
REWE|REWE Feine Welt|Feigensenfsauce|fertigsauce|90m 200m|R F O: 200 ml ist Tessiner Senfsauce Feige
REWE|REWE|Bio Gouda (jung Holland Scheiben)|gouda|200@2.39 250@3.19|W F
REWE|REWE|Bio Bergkäse|gouda|200@2.99 150@2.79|W R
REWE|REWE|Bio Butterkäse (Scheiben)|gouda|150@2.09|W O
REWE|REWE|Bio Emmentaler (Scheiben)|gouda|150@2.79|W O
REWE|REWE|Bio Mozzarella|mozzarella|125@1.49|W
REWE|REWE|Bio Frischkäse (Natur)|frischkaese|175@1.39|W
REWE|REWE|Bio Salami|salami|80@1.89|W S
REWE|REWE|Bio Kochschinken|kochschinken|100@3.39 80|W O
REWE|REWE|Bio Süßrahmbutter|butter|250@3.19|F
REWE||Schwiizer Bergkäse|gouda|ca 150 100 200|X: Ware nach Gewicht, Aktion 05/2025 100 g = 1,79 €
*||Schinken Nuggetz (Reinert)|kochschinken|150@2.79|G K: 3 x 50 g
*||Geramont Cremig leicht|camembert|200@3.49|R W S
*||Geramont Cremig würzig|camembert|200@3.59|R W
*|Melitta|Harmonie entkoffeiniert (Kaffee Filterkaffee gemahlen)|kaffee|500@8.49|R W P
*|der grüne|Altenburger (Ziegenkäse Ziegen)|camembert|ca 150@2.99 100 200 250|R S: viele Sorten von 100 bis 250 g
*||Golden Toast Vollkorntoast/Vollkorn|toast|500|R
Lidl|Milbona|Gouda (jung Scheiben)|gouda|400@2.49 1000 450|L S O
Lidl|Milbona|Butterkäse (Scheiben)|gouda|400@2.49 600 150|L O
Lidl|Milbona|Tilsiter (Scheiben)|gouda|400@2.49 150|L O
Lidl|Milbona|Edamer (Scheiben)|gouda|400@2.49 1000|L O
Lidl|Milbona|Emmentaler Stück|gouda|400@3.79|L
Lidl|Trattoria Alfredo|Steinofen/Steinofenpizza Salami (Pizza)|pizza|1050@3.69|S
Aldi|Milsani|Speisequark/Magerquark (Magerstufe mager)|quark|500@1.19|A O
Aldi|GutBio Gut Bio|Bio Schlagsahne|sahne|200@1.09|S O
Edeka|GG Gut Günstig|Ziegenweichkäse/Ziegenweichkäserolle (Rolle)|camembert|180|E
Edeka|GG Gut Günstig|Haferflocken|haferflocken|500|O
Netto|Hofmaier|Salami geräuchert|salami|200@1.59~|S
Netto|Hofmaier|Paprikasalami (geräuchert)|salami|200@1.59~|S O
Netto|Hofmaier|Katenrauchwurst|salami|200@1.49~|S O
Netto|Hofmaier|Cabanossi|salami|300@2.79~|S O
Netto|Hofmaier|Salami pur porc|salami|250@2.49|V O
Netto|Hofmaier|Jagdwurst|aufschnitt|200@1.19~ 250|S O
Netto|Hofmaier|Schinkenwurst|aufschnitt|200@0.99~|S O
Netto|Hofmaier|Paprikalyoner|aufschnitt|200@1.19~|S O
Netto|Hofmaier|Geflügel Paprikalyoner|aufschnitt|200@1.29~|S O
Netto|Hofmaier|Geflügelfleischwurst|aufschnitt|500@2.69~ 250|S O
Netto|Hofmaier|Corned Beef|aufschnitt|200@1.59~|S
Netto|Hofmaier|Schweinebraten|aufschnitt|100@1.69~|S O
Netto|Hofmaier|Leberwurst grob|leberwurst|175@1.49~|S O
Netto|Hofmaier|Teewurst (fein grob)|leberwurst|125@1.05~|S O
Netto|Hofmaier|Kasseler||125@1.49~|S O
Netto|Hofmaier|Weißwurst (Münchner)|wuerstchen|300@2.79~|S O
Netto|Hofmaier|Oberländer (Bratwurst)|wuerstchen|300@2.79~|S
Netto|Hofmaier|Bockwurst|wuerstchen|1000@7.49~ 400|S O
Netto|Hofmaier|Prosciutto Cotto|kochschinken|200@2.39~|S O
Netto|Hofmaier|Kochschinken hauchfein|kochschinken|150@1.99~|S O
Netto|Hofmaier|Kochhinterschinken|kochschinken|100@0.99~ 200|S O
Netto|Hofmaier|Frikadellen||200@1.49~ 500|S O
Netto|Hofmaier|Chicken Nuggets|haehnchenteile|200@1.79~ 625 1200|S O
Netto|Hofmaier|Rückenspeck|speck|400@1.46~|S O
Netto|Gutes Land|Maasdamer (Scheiben)|gouda|300@2.49~ 200 125|S O
Netto|Gutes Land|Emmentaler (Scheiben)|gouda|250@2.69~ 400|S O
Netto|Gutes Land|Gouda alt|gouda|200@2.22~|S O
Netto|Gutes Land|Sandwichscheiben (Gouda)|gouda|200@2.59~|S O
Netto|Gutes Land|Frischkäse (pur natur)|frischkaese|300@1.49~|S O
Netto|Gutes Land|Frischkäse Kräuter|frischkaese|200@1.49~ 300|S O
Netto|Gutes Land|Körniger Frischkäse||300@0.99~ 200|S O
Netto|Gutes Land|Buttermilch (reine)|milch|500@0.59~|S O
Netto|Gutes Land|Saure Sahne|schmand|200@0.49~|S O
Netto|Gutes Land|Creme fraiche|schmand|200@0.99~|S O
Netto|Gutes Land|Kräuterbutter|butter|100@0.99~|S O
Netto|Gutes Land|Camembert|camembert|125@0.99~|S O
Netto|Gutes Land|Backcamembert (Wildpreiselbeer)|camembert|350@2.99~|S O
Netto|Gutes Land|Vollmilch (frische)|milch|1000m@1.09~|S O
Netto|Gutes Land|Fettarme/fettarm Milch (frische)|milch|1000m@0.95~|S O
Netto||BioBio/Bio Gouda (Scheiben)|gouda|200@1.99~|S O
Netto||BioBio/Bio Bergsalami|salami|100@1.59~|S
Netto||BioBio/Bio Salami geräuchert|salami|100@1.85~ 80|S O`;
let GRB=null;
const grbLesen=()=>GRB||(GRB=GRB_T.trim().split('\n').map(z=>{const[m,b,n,ing,g]=z.split('|'),w=s=>s.split(/[\s/]+/).filter(Boolean).map(x=>grNorm(x));
  const darf=[],muss=n.replace(/\(([^)]*)\)/g,(_,x)=>{darf.push(...w(x));return' '}).trim().split(/\s+/).map(w);
  return{m,b:w(b),muss,darf,ing,ca:/^ca /.test(g),wie:(b?b.replace(/^ja$/,'ja!').replace(/^GG .*/,'Gut & Günstig').replace(/^GutBio .*/,'GutBio').replace(/ (Regional|Wilhelm Brandenburg)$/,'')+' ':'')+n.replace(/\([^)]*\)|\/\S+/g,'').replace(/\s+/g,' ').trim(),
    g:g.replace(/^ca /,'').split(' ').map(x=>{const[,a,ml,,p,alt]=x.match(/^(\d+)(m?)(@([\d.]+)(~?))?$/);return{a:+a,u:ml?'ml':'g',p:p?+p:0,alt:!!alt}})}}));
const GRB_NIX=/^(tk|fett|tr|st|stk|pck|pack|packung)$/;   // sagt nichts über die Sorte
// Wie gut passt ein Bon-Wort auf ein Tabellenwort? Ganz, ausgeschriebene Abkürzung oder abgeschnitten (mindestens k Buchstaben)
const grbPasst=(w,t,k)=>w.r===t||w.e.some(e=>e===t||Math.min(e.length,t.length)>=5&&Math.abs(e.length-t.length)<=2&&(e.startsWith(t)||t.startsWith(e)))||w.r.length<t.length&&t.startsWith(w.r)&&(w.dot?w.r.length>=2:w.last&&w.r.length>=k);
function grBeleg(name,store,preis){
  const z=typeof sizeOf==='function'&&sizeOf(name);if(z&&/^(k?g|m?l)$/.test(z.unit))return null;           // Größe steht auf dem Bon
  const W=grWort(name).filter(w=>!GRB_NIX.test(w.r));if(!W.length)return null;W[W.length-1].last=String(name).trim().length>=14;   // nur lange Namen schneidet der Bon ab: „Butter“ ist kein Butterkäse
  // Getrennt geschriebenes zusätzlich zusammen lesen: „RAEUCHER SCHINKE“ = Räucherschinken
  const V=[];W.forEach((w,i)=>{V.push([w,1<<i]);const n=W[i+1];if(n&&!w.dot&&w.r&&n.r)V.push([{r:w.r+n.r,e:n.e.map(e=>w.r+e),dot:n.dot,last:n.last},3<<i])});
  const voll=(1<<W.length)-1,T=[];
  for(const x of grbLesen()){if(x.m!=='*'&&store&&x.m!==store)continue;
    let da=0,ok=true;for(const A of x.muss){let f=0;for(const[w,b]of V)if(A.some(t=>grbPasst(w,t,3)))f|=b;if(!f){ok=false;break}da|=f}
    if(!ok)continue;let mk=0;for(const[w,b]of V)if(x.b.some(t=>t.length<3?w.r===t:grbPasst(w,t,3)))mk|=b;
    for(const[w,b]of V)if(x.darf.some(t=>grbPasst(w,t,2)))da|=b;
    if((da|mk)!==voll||x.m!=='*'&&!store&&!mk)continue;                                                    // Markt unbekannt: nur mit Marke auf dem Bon
    T.push({x,mk:!!mk||x.m==='*'})}
  if(!T.length)return null;
  // Steht die Marke auf dem Bon, zählen nur Zeilen dieser Marke (ergibt sich oben von selbst); sonst alle in Frage kommenden zusammen
  const u=T[0].x.g[0].u,G=new Map(),marke=T.every(t=>t.mk),frei=T.some(t=>t.x.m==='*');
  for(const{x}of T)for(const s of x.g){if(s.u!==u)continue;const o=G.get(s.a)||{a:s.a,d:Infinity,q:0,alt:false,x};
    if(preis&&s.p){const q=preis/s.p,d=Math.abs(Math.log(q));if(d<o.d){o.d=d;o.q=q;o.alt=s.alt;o.x=x}}G.set(s.a,o)}
  const L=[...G.values()],N=L.filter(o=>o.d<Infinity).sort((a,b)=>a.d-b.d),b=N[0]||L[0],eine=L.length===1,ca=T.some(t=>t.x.ca);
  let sicher=false;
  if(ca);
  else if(!N.length)sicher=eine&&marke;                                                                    // kein Vergleichspreis
  else if(eine){const[lo,hi]=b.alt?[.65,1.9]:frei?[.5,1.5]:marke?[.65,1.5]:[.8,1.22];sicher=b.q>=lo&&b.q<=hi}   // Preise ändern sich, Markenware ist oft im Angebot
  else sicher=b.d<=(N.length<L.length?.03:.19)&&(!N[1]||N[1].d-b.d>=.1);                                    // Größe ohne bekannten Preis dabei: nur bei (fast) genau diesem Preis
  if(N.length&&!sicher&&!ca&&b.d>.7)return null;                                                           // Preis passt gar nicht: wohl ein anderer Artikel
  return{alt:L.map(o=>o.a).sort((a,b)=>a-b),amt:b.a,unit:u,sicher,brauchbar:true,beleg:true,ing:(T.find(t=>t.x.ing)||{x:{}}).x.ing||null,wie:ca?'':b.x.wie}}
