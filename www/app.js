'use strict';
// Kühlschrank-Koch – App-Logik. Braucht data.js (C, K, R), vendor/html5-qrcode.min.js, vendor/pdf.min.js.
// Tesseract (Texterkennung für Fotos) wird erst bei Bedarf geladen.
{
// ================= Hilfen =================
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ds(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ds(d)};
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const left=s=>{if(!s)return 999;const t=new Date();t.setHours(0,0,0,0);return Math.round((pd(s)-t)/864e5)};
const leftTxt=n=>n>=999?'ohne Datum':n<0?'abgelaufen':n===0?'heute':n===1?'morgen':'noch '+n+' Tage';
const leftShort=(n,exp)=>n>=999?'–':n<0?'abgelaufen':n===0?'heute':n===1?'morgen':n<14?n+' Tage':'bis '+pd(exp).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'});
const norm=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};
const pNum=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:null};
const fmtNum=x=>String(Math.round(x*10)/10).replace('.',',');
const clone=o=>JSON.parse(JSON.stringify(o));

// ================= Android (Capacitor) =================
const CAP=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform();
const plug=n=>CAP?(Capacitor.Plugins[n]||Capacitor.registerPlugin(n)):null;
const FS=plug('Filesystem'),APP=plug('App'),UPD=plug('KKUpdate'),WIDGET=plug('KKWidget');

// ================= Web-App (iPhone, Browser) =================
const IOS=!CAP&&(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)),
  HOME=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;   // vom Home-Bildschirm gestartet
let instEv=null;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e});

// ================= Symbole =================
const IC={
  thumb:'<path d="M7 10.5V20H4v-9.500zM7 10.500l4-7a2 2 0 0 1 2.500 2.300L12.800 9.500H18a2 2 0 0 1 2 2.400l-1.200 6.500a2 2 0 0 1-2 1.600H7"/>',
 chart:'<path d="M4 20h16"/><path d="M6 20v-6M10 20V9M14 20v-4M18 20V5"/>',
 pot:'<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20M9 6.5c0-1.2 1-1.8 1-3M14 6.5c0-1.2 1-1.8 1-3"/>',
 kuehl:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M6 10h12M9 5.5v2M9 13v3"/>',
 kammer:'<path d="M8 3h8M7 6h10v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M7 11h10"/>',
 getraenke:'<path d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/><path d="M8 13h8"/>',
 heute:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 suess:'<circle cx="12" cy="12" r="4.6"/><path d="M8.8 8.8 4.2 4.2m0 0-1.2 4m1.2-4 4-1.2M15.2 15.2l4.6 4.6m0 0 1.2-4m-1.2 4-4 1.2M10 10.5l4 3"/>',
 tk:'<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"/>',
 light:'<rect x="8" y="2" width="8" height="20" rx="4"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="17" r="1.5"/>',
 cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.5h11l2.2-8.5H6.1"/>',
 scan:'<path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3M7 8v8M10 8v8M13 8v8M17 8v8"/>',
 cam:'<path d="M4 7.5h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
 doc:'<path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h7M9 16h7"/>',
 pin:'<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>',
 save:'<path d="M6 4h12v17l-6-4.500L6 21z"/>',
 leaf:'<path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15z"/><path d="M5 19l8-8"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.9.2 5 2 5 4.9"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>',
 edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 chev:'<path d="m9 18 6-6-6-6"/>'
};
const icon=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
// Bunte Lebensmittel-Symbole (symbole.js), einmal als Vorlage im Dokument, überall nur verwiesen
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+Object.entries(FI_SVG).map(([k,v])=>`<symbol id="fi-${k}" viewBox="0 0 32 32">${v}</symbol>`).join('')+'</svg>');
const fi=(k,c='')=>`<svg class="fi ${c}" viewBox="0 0 32 32" aria-hidden="true"><use href="#fi-${FI_SVG[k]?k:'allg'}"/></svg>`;
// Symbol zu einem Eintrag der Einkaufsliste – null, wenn keins wirklich passt (dann steht nur der Name da)
const fKey=(ing,name)=>{const n=nq(name||''),g=ing?catOf(ing):'-',w=n&&FI_WORD.find(([re,,L])=>(L[0]==='*'||L.includes(g))&&re.test(n));
  if(w)return w[1]||null;if(!ing||!FI_OF[ing])return null;
  return FI_ONLY[ing]&&n!==nq(K[ing].name)&&!new RegExp(FI_ONLY[ing]).test(n)?null:FI_OF[ing]};

// ================= Lagerorte, Stückgewichte =================
const LOCS=[{id:'kuehl',name:'Kühlschrank',lab:'Kühl&shy;schrank'},{id:'kammer',name:'Speisekammer',lab:'Speise&shy;kammer'},{id:'tk',name:'Tiefkühler',lab:'Tief&shy;kühler'},{id:'suess',name:'Süßigkeiten',lab:'Süßig&shy;keiten'},{id:'getraenke',name:'Getränke',lab:'Ge&shy;tränke'}];
const LOCN=Object.fromEntries(LOCS.map(l=>[l.id,l.name]));
const DEFLOC={};
'mais kidney kichererbsen passiert nudeln reis haferflocken mehl linsen kokosmilch knoblauch zwiebel kartoffel banane brot toast wraps apfel pesto gnocchi trockenobst thunfisch sauerkraut griess polenta tomate suesskartoffel kuerbis pflanzendrink'.split(' ').forEach(i=>DEFLOC[i]='kammer');DEFLOC.fischstaebchen='tk';
// Obst, das ins Gemüsefach gehört (BZfE): Beeren, Trauben, Kirschen. Tomaten, Süßkartoffeln und Kürbis verlieren dagegen in der Kälte
'beeren trauben kirschen'.split(' ').forEach(i=>DEFLOC[i]='kuehl');
// Dieselbe Zutat, andere Verpackung: ungeöffnet haltbar (H-Milch, Dose, Glas) oder frisch aus dem Kühlregal. [Zutaten, Muster, nicht wenn, Ort, Tage]
const ORT=[
 ['milch',/kondensmilch/,null,'kammer',180],
 ['milch',/\bh[ -]?(voll|mager)?milch|\bh-mi\b|\bhaltbare?\b|\buht\b/,/laenger/,'kammer',90],
 ['sahne',/\bh[ -]?(schlag|koch)?sahne|\bhaltbare?\b|\buht\b/,/laenger/,'kammer',90],
 ['pflanzendrink',/frisch|kuehlregal|gekuehlt/,null,'kuehl',10],
 ['fisch',/\bdosen?\b|konserve|(sardinen?|makrelen?\w*|thunfisch) in |(hering|fisch)\w* in tomat/,/matjes|rollmops|bismarck|anchovi|sardelle|raeucher|frisch|gekuehlt/,'kammer',365],
 ['fertiggericht',/\bdosen?\b|konserve|erasco|sonnen bassermann|instant|terrine|yum yum|mirac|tuetensuppe|heisse tasse|pulver/,/kuehlregal|gekuehlt|frisch/,'kammer',365],
 ['wuerstchen aufschnitt leberwurst',/\bdosen?\b|\bglas\b|konserve/,/gekuehlt/,'kammer',365],
 ['nudeln',/\bfrische?\b|kuehlregal|gekuehlt/,null,'kuehl',10],
 ['zucker',/frisch\w* (back)?hefe|(back)?hefe,? frisch|frischhefe|hefewuerfel/,null,'kuehl',10],
 ['saft',/smoothie|frisch gepresst/,null,'kuehl',7],
 ['kaffee',/\bemmi\b|eiskaffee|iced|(latte|macchiato|cappuccino).*(becher|drink|to go)/,/pulver|pads?\b|kapsel|bohne|instant|sticks?\b/,'kuehl',21],
 ['spinat',/rahmspinat|blubb/,/frisch/,'tk',300]].map(r=>[new Set(r[0].split(' ')),...r.slice(1)]);
const ortOf=(ing,n)=>{if(!ing||!n)return null;const t=norm(n);return ORT.find(r=>r[0].has(ing)&&r[1].test(t)&&!(r[2]&&r[2].test(t)))||null};
// Obst und Gemüse aus Dose oder Glas: Speisekammer und lange haltbar; frisches Thunfischsteak dagegen in den Kühlschrank
const KONS=new Set(['mango','ananas','kirschen','pfirsich','pflaumen','rotkohl','erbsen','sauerkraut']),isKons=(ing,n)=>KONS.has(ing)&&/\b(dosen?|konserven?|glas)\b|schattenmorell|apfelrotkohl|gezuckert|sirup|syrup/.test(norm(n||'')),isFrF=(ing,n)=>ing==='thunfisch'&&/steak|sashimi|frisch/.test(norm(n||''));
const locOf=(ing,n)=>isTK(n||'')?'tk':isKons(ing,n)?'kammer':isFrF(ing,n)?'kuehl':(ortOf(ing,n)||[])[3]||defLoc(ing);
'pommes pizza'.split(' ').forEach(i=>DEFLOC[i]='tk');
const catOf=ing=>ing&&K[ing]?K[ing].cat:null;
const isNF=ing=>catOf(ing)==='nonfood';
const catName=ing=>{const c=catOf(ing);return c&&CATS[c]?CATS[c][0]:''};
const defLoc=ing=>DEFLOC[ing]||(catOf(ing)&&CATS[catOf(ing)]?CATS[catOf(ing)][1]:'kuehl');
const isTK=name=>/(^|[^a-z])(tk|tiefk|tiefgek|gefr|frost|iglo|frosta|eiswuerfel(?!b|f))/.test(norm(name));
// Standard-Ablaufdatum: 0 Tage = ohne Datum (z. B. Drogerie); im Tiefkühler mindestens 90 Tage
function defExp(ing,loc,n){if(!ing)return'';const k=K[ing],d=isKons(ing,n)?365:isFrF(ing,n)?2:(ortOf(ing,n)||[])[4]||k.days;if(!d)return'';return addDays(loc==='tk'&&k.cat!=='tk'?Math.max(90,d):d)}
// Gewicht eines Stücks bzw. einer typischen Packung in g – damit lassen sich „Stk“ und Gramm umrechnen
const PW={eier:60,paprika:150,zwiebel:80,tomate:90,zucchini:250,gurke:350,moehre:80,kartoffel:100,apfel:150,banane:120,avocado:170,zitrone:80,
 brokkoli:400,salat:300,lauch:250,knoblauch:5,fruehlingszwiebel:100,mozzarella:125,feta:200,tofu:200,haehnchen:400,wraps:370,toast:500,brot:500,
 frischkaese:200,joghurt:500,quark:500,schmand:200,gouda:400,butter:250,kochschinken:200,speck:125,wuerstchen:400,hack:500,passiert:500,
 kidney:250,mais:140,kichererbsen:265,kokosmilch:400,nudeln:500,reis:1000,mehl:1000,linsen:500,haferflocken:500,pesto:190,gnocchi:500,
 pommes:750,pizza:350,spinat:450};
const PIECE=new Set(['eier','paprika','zwiebel','gurke','zucchini','apfel','banane','avocado','zitrone','brokkoli','salat','lauch','mozzarella','tofu','feta']);
const pw=ing=>(K[ing]&&K[ing].pw)||PW[ing]||100;
// Einheiten: Gewicht/Volumen werden umgerechnet, Zähleinheiten über das Stück- bzw. Packungsgewicht der Zutat
const UNITS=['g','kg','ml','l','Stk','Pck','Dose','Glas','Becher','Flasche','Bund','Beutel','Scheibe','Portion'];
const UMASS={g:1,kg:1000,ml:1,l:1000};
const SLICE={toast:25,brot:45,gouda:20,parmesan:10,kochschinken:15,salami:8,aufschnitt:12,camembert:30,broetchen:30,baguette:30,kuchen:80};
const isCount=u=>!UMASS[u];
const unitG=(u,ing)=>UMASS[u]||(u==='Scheibe'?(SLICE[ing]||20):pw(ing));
const toG=it=>it.amt*unitG(it.unit,it.ing);
const fromG=(g,unit,ing)=>g/unitG(unit,ing);
const roundU=(v,u)=>u==='g'||u==='ml'?Math.round(v):(u==='kg'||u==='l')?Math.round(v*100)/100:Math.max(.25,Math.round(v*4)/4);
// Sinnvolle Standard-Einheit je Zutat: Zählbares in Stück, Käse/Wurst/Fleisch/Trockenes in g, Flüssiges in ml
const UPREF=(()=>{const m={},set=(u,L)=>L.split(' ').forEach(k=>m[k]=u);
  set('Stk','zwiebel paprika zucchini gurke brokkoli blumenkohl kohlrabi aubergine kohl salat lauch apfel banane zitrone avocado orange birne kiwi eier broetchen croissant baguette wraps pizza suesskartoffel sellerie kuerbis mais_frisch melone exoten mango ananas granatapfel rotkohl pfirsich');
  set('g','knoblauch gouda mozzarella feta frischkaese parmesan harzer camembert salami aufschnitt leberwurst kochschinken speck hack haehnchen pute schwein rind haehnchenteile fleisch_sonst fisch tofu gnocchi nudeln reis linsen mehl zucker couscous paniermehl haferflocken muesli butter joghurt quark schmand margarine pudding kartoffel moehre tomate spinat pilze bohnen beeren trauben steinobst kirschen pflaumen apfelmus maultaschen tortellini lachs thunfisch garnelen fischstaebchen erbsen sauerkraut rosenkohl griess polenta blauschimmel halloumi ricotta kekse chips gummi trockenobst schokolade marzipan kaffee marmelade honig nussnougat erdnussbutter brot feinkostsalat dips fertiggericht fleischersatz mais kidney kichererbsen passiert pesto mayo senf tkgemuese tkfertig pommes knaecke kuchen ingwer chili oliven obstkonserve dosengemuese fertigsauce trockenobst proteinpulver');
  set('ml','milch pflanzendrink sahne saft limo wasser bier wein spirituosen oel essig sojasauce ketchup kokosmilch eis bruehe');
  return m})();
const defUnit=ing=>ing&&UPREF[ing]?UPREF[ing]:ing&&K[ing]&&K[ing].unit?(K[ing].unit==='l'?'ml':K[ing].unit):'Stk';
// Gewicht → Stück, wo Stück sinnvoller ist (1 kg Zwiebeln → 12 Stk)
const toPref=(ing,amt,unit)=>UPREF[ing]==='Stk'&&(unit==='g'||unit==='kg')&&(PW[ing]||(K[ing]&&K[ing].pw))?{amt:Math.max(1,Math.round((unit==='kg'?amt*1000:amt)/(PW[ing]||K[ing].pw))),unit:'Stk'}:{amt,unit};
const FR={0.25:'¼',0.5:'½',0.75:'¾'};
const PL={Dose:'Dosen',Flasche:'Flaschen',Scheibe:'Scheiben',Glas:'Gläser',Portion:'Portionen'};
function fmtAmt(a,u){
  if(a==null)return'';
  if(u==='g'||u==='ml')return a>=1000?fmtNum(a/1000)+(u==='g'?' kg':' l'):Math.round(a)+' '+u;
  if(u==='kg'||u==='l')return a<1?Math.round(a*1000)+(u==='kg'?' g':' ml'):String(Math.round(a*100)/100).replace('.',',')+' '+u;
  const w=Math.floor(a+1e-9),f=Math.round((a-w)*4)/4,fr=FR[f]||'';
  return (f&&!fr?fmtNum(a):((w||!fr?w:'')+fr))+' '+(a>1&&PL[u]?PL[u]:u==='Pck'?'Pck.':u);
}
// Anzeigename aus dem Bon-Text: Größenangaben und Kassen-Kürzel raus, zusammengeklebte Wörter trennen
function cleanName(n){
  let s=String(n).replace(/([a-zäöüß])([A-ZÄÖÜ])/g,'$1 $2').replace(/([a-zA-ZäöüÄÖÜß])(\d)/g,'$1 $2');
  s=s.replace(/(\d+([.,]\d+)?\s*[x×]\s*)?\d+([.,]\d+)?\s*(kg|g|ml|l|st|stk|er|scheiben)(?![a-zäöüß])/gi,' ');
  s=s.replace(/(^|\s)(EW|MW|DS|ST|FL|STK|BT|PK|GL|SB)(?=\s|$)/g,' ');
  for(let i=0;i<3;i++)s=s.replace(/\s+(AM|A|B)\s*$/,'');
  s=s.replace(/\s+/g,' ').replace(/[\s,;:]+$/,'').trim();
  return s.length>=2?s:String(n).trim();
}
// Packungsgröße aus dem Namen lesen: „450g“, „0,5L“, „3x0,25L“, „10er“, „6ST“
function sizeOf(s){
  const t=String(s).toLowerCase().replace(/(\d),(\d)/g,'$1.$2').replace(/(\d\s*(?:ml|l|kg|g))(fl|ds|pet|ew|mw|gl|bt|vke)\b/g,'$1 ');
  let m=t.match(/(\d+)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(kg|g|ml|l)(?![a-z])/),k=1,v,u;
  if(m){k=+m[1];v=+m[2];u=m[3]}
  else if((m=t.match(/(\d+(?:\.\d+)?)\s*(kg|g|ml|l)(?![a-z])/))){v=+m[1];u=m[2]}
  else if((m=t.match(/(\d+)\s*(er|st|stk|stueck|stück)(?![a-z])/))){return{amt:+m[1],unit:'Stk'}}
  else if((m=t.match(/(\d+)\s*(scheiben|sch)(?![a-z])/))){return{amt:+m[1],unit:'Scheibe'}}
  else return null;
  let a=k*v;
  if(u==='kg'&&a<1){a*=1000;u='g'}if(u==='l'&&a<1){a*=1000;u='ml'}
  return a>0?{amt:Math.round(a*1000)/1000,unit:u}:null;
}

// ================= Speicher =================
const LSK={items:'kk-items',prod:'kk-products',learned:'kk-learned',staples:'kk-staples',shop:'kk-shop',srv:'kk-srv',hist:'kk-hist',bons:'kk-bons'};
const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

// ================= Schränke =================
// Eigene Lagerplätze mit Namen („Küchenschrank oben“, „Kühlschrank Keller“). Jeder Schrank hat eine Art (loc): Kühlschrank, Tiefkühler oder
// ungekühlt. Die Art steuert Haltbarkeit und Vorschläge wie bisher, der Schrank (item.box) sagt, wo etwas genau liegt.
const BOX_KEY='kk-schraenke',BOXM_KEY='kk-schrank-merk';
const BOX_ART=[['kuehl','Kühlschrank'],['tk','Tiefkühler'],['kammer','Schrank, ungekühlt']];
let boxC=null,boxM=null;
const boxes=()=>{if(!boxC){const v=load(BOX_KEY,null);boxC=Array.isArray(v)&&v.length?v:LOCS.map(l=>({id:l.id,name:l.name,loc:l.id}))}return boxC};
// Gemerkt: Zutat -> Schrank, in den du sie zuletzt von Hand gelegt hast
const boxMerk=()=>boxM||(boxM=load(BOXM_KEY,{}));
const boxReset=()=>{boxC=boxM=null};
const boxSave=()=>{store(BOX_KEY,boxes());store(BOXM_KEY,boxMerk())};
const boxById=id=>boxes().find(b=>b.id===id);
const boxCls=loc=>loc==='kuehl'||loc==='tk'?loc:'raum';
// Vorschlag, wenn noch kein Schrank feststeht: gemerkter Schrank, sonst der erste passende. Nur bei gleicher Kühlung,
// damit einmal Eingefrorenes nicht dazu führt, dass frisch Gekauftes als tiefgekühlt gilt
function boxGuess(ing,loc){const B=boxes(),c=boxCls(loc),m=ing&&boxById(boxMerk()[ing]);
  return m&&boxCls(m.loc)===c?m:B.find(b=>b.id===loc&&b.loc===loc)||B.find(b=>b.loc===loc)||B.find(b=>boxCls(b.loc)===c)||B[0]}
function boxOf(i){const b=i.box&&boxById(i.box);
  return b&&(boxCls(b.loc)===boxCls(i.loc)||!boxes().some(x=>boxCls(x.loc)===boxCls(i.loc)))?b:boxGuess(i.ing,i.loc)}
const boxN=i=>boxOf(i).name;
// Jeder Eintrag bekommt beim Speichern seinen Schrank fest zugewiesen (auch nach „geöffnet → Kühlschrank“)
const boxStamp=L=>{for(const i of L){const b=boxOf(i).id;if(i.box!==b)i.box=b}};
const boxLearn=(ing,id)=>{if(ing&&boxById(id)){boxMerk()[ing]=id;store(BOXM_KEY,boxMerk())}};
function boxPut(i,b){if(b.loc==='tk'&&i.loc!=='tk'&&i.exp&&left(i.exp)<30)i.exp=addDays(90);i.box=b.id;i.loc=b.loc;boxLearn(i.ing,b.id)}
const boxSnap=()=>{const u=snapshot(),b=clone(boxes()),m=clone(boxMerk());return()=>{boxC=b;boxM=m;boxSave();u()}};
const boxOpts=sel=>boxes().map(b=>`<option value="${esc(b.id)}" ${b.id===sel?'selected':''}>${esc(b.name)}</option>`).join('');
const boxLab=b=>{const l=LOCS.find(x=>x.name===b.name);return l?l.lab:esc(b.name)};
const boxFood=()=>items.filter(i=>!isNF(i.ing));
const boxCnt=n=>n===1?'1 Artikel':n+' Artikel';

// Liegt laut App am falschen Ort (gekühlt statt ungekühlt oder umgekehrt). Selbst Einsortiertes, Geöffnetes und Eingefrorenes bleibt außen vor
const boxHint=()=>boxFood().filter(i=>{if(!i.ing||i.opened||i.ortOk||i.loc==='tk'||boxMerk()[i.ing])return false;const l=locOf(i.ing,i.raw||i.name);return l!=='tk'&&boxCls(l)!==boxCls(i.loc)&&boxes().some(b=>boxCls(b.loc)===boxCls(l))});
function boxOrt(){const L=boxHint().map(i=>[i,boxGuess(i.ing,locOf(i.ing,i.raw||i.name))]);if(!L.length)return boxDlg();
  openD(`<h2>Anders lagern?</h2><p class="note">Was angehakt bleibt, wandert in den vorgeschlagenen Schrank.</p>
  <div class="bxmv bxort">${L.map(([i,b])=>`<label class="bxi"><input type="checkbox" value="${esc(i.id)}" checked><span class="bxn"><b>${esc(i.name)}</b><small>${esc(boxN(i))} → ${esc(b.name)}</small></span></label>`).join('')}</div>
  <div class="row"><button class="pri" id="boGo">Umräumen</button><button class="sec" id="boNo">Abbrechen</button></div>`);
  $('#boNo').onclick=boxDlg;
  $('#boGo').onclick=()=>{const undo=boxSnap(),on=new Set($$('#dlgIn .bxi input').filter(x=>x.checked).map(x=>x.value));let n=0;
    for(const[i,b]of L)if(on.has(i.id)){i.box=b.id;i.loc=b.loc;n++}else i.ortOk=true;                      // abgewählt: nicht wieder vorschlagen
    save();renderAll();closeD();toast(n?boxCnt(n)+' umgeräumt':'Bleibt, wie es ist',undo)}}

function boxDlg(){
  const F=boxFood();
  openD(`<h2>Schränke</h2>
  <div class="bxl">${boxes().map((b,n,A)=>`<div class="bxrow"><button class="bxr" data-bx="${esc(b.id)}"><span class="lic loc-${b.loc}">${icon(b.loc)}</span><span class="bxn"><b>${esc(b.name)}</b><small>${boxCnt(F.filter(i=>boxOf(i).id===b.id).length)}</small></span>${icon('edit','sm')}</button>${A.length>1?[[-1,'nach oben',!n],[1,'nach unten',n===A.length-1]].map(([d,t,x])=>`<button class="bxmove${d<0?' up':''}" data-bm="${esc(b.id)}" data-d="${d}" aria-label="${esc(b.name)} ${t}" ${x?'disabled':''}>${icon('chev')}</button>`).join(''):''}</div>`).join('')}</div>
  ${boxHint().length?`<button class="sec bxadd" id="bxOrt">${boxCnt(boxHint().length)} anders lagern?</button>`:''}
  <button class="pri big bxadd" id="bxAdd">${icon('plus')} Schrank hinzufügen</button>`);
  if($('#bxOrt'))$('#bxOrt').onclick=boxOrt;
  $('#bxAdd').onclick=()=>boxEdit(null);
  $('#dlgIn .bxl').onclick=e=>{const m=e.target.closest('[data-bm]');
    if(m){const B=boxes(),k=B.findIndex(b=>b.id===m.dataset.bm),d=+m.dataset.d,D=$('#dlgIn'),y=D.scrollTop;if(k<0||!B[k+d])return;
      B.splice(k+d,0,B.splice(k,1)[0]);boxSave();save();renderAll();boxDlg();D.scrollTop=y;
      const F=[...D.querySelectorAll('[data-bm]')].filter(x=>x.dataset.bm===m.dataset.bm&&!x.disabled);(F.find(x=>+x.dataset.d===d)||F[0]).focus({preventScroll:true});return}
    const r=e.target.closest('[data-bx]');if(r)boxEdit(boxById(r.dataset.bx))}}

function boxEdit(b){
  let art=b?b.loc:'kammer';
  const rest=boxFood().filter(i=>!b||boxOf(i).id!==b.id).sort((x,y)=>x.name.localeCompare(y.name,'de'));
  openD(`<h2>${b?'Schrank bearbeiten':'Neuer Schrank'}</h2>
  <label class="lbl" for="bxName">Name</label><input id="bxName" maxlength="40" value="${b?esc(b.name):''}" placeholder="z. B. Küchenschrank oben" autocomplete="off">
  <p class="note bxerr hide" id="bxErr" role="alert"></p>
  <div class="lbl">Art</div><div class="segs" id="bxArt">${BOX_ART.map(([l,n])=>`<button class="seg loc-${l}" data-l="${l}" aria-pressed="${boxCls(l)===boxCls(art)}">${icon(l)}<span>${n}</span></button>`).join('')}</div>
  ${rest.length?`<details class="bxmv"><summary>Vorräte hierher räumen<span class="gc" id="bxN"></span></summary><div>${rest.map(i=>`<label class="bxi"><input type="checkbox" value="${esc(i.id)}"><span class="bxn"><b>${esc(i.name)}</b><small>${fmtAmt(i.amt,i.unit)} · ${esc(boxN(i))}</small></span></label>`).join('')}</div></details>`:''}
  <div class="row"><button class="pri" id="bxSave">Speichern</button>${b&&boxes().length>1?'<button class="sec danger" id="bxDel">Schrank löschen</button>':''}<button class="sec" data-close>Abbrechen</button></div>`);
  $('#bxArt').onclick=e=>{const s=e.target.closest('.seg');if(!s)return;art=s.dataset.l;$$('#bxArt .seg').forEach(x=>x.setAttribute('aria-pressed',x===s))};
  const ticked=()=>$$('#dlgIn .bxi input').filter(x=>x.checked).map(x=>x.value);
  const mv=$('#dlgIn .bxmv');if(mv)mv.onchange=()=>{const n=ticked().length;$('#bxN').textContent=n||''};
  $('#bxName').oninput=()=>$('#bxErr').classList.add('hide');
  $('#bxSave').onclick=()=>{const name=$('#bxName').value.trim().replace(/\s+/g,' '),err=!name?'Bitte einen Namen eingeben.':boxes().some(x=>x!==b&&x.name.toLowerCase()===name.toLowerCase())?'Diesen Namen gibt es schon.':'';
    if(err){$('#bxErr').textContent=err;$('#bxErr').classList.remove('hide');$('#bxName').focus();return}
    const undo=boxSnap(),ids=new Set(ticked());let t=b;
    if(!t){t={id:'s'+uid(),name,loc:art};boxes().push(t)}
    else{const own=items.filter(i=>boxOf(i).id===t.id);t.name=name;
      if(boxCls(t.loc)!==boxCls(art)){t.loc=art;own.forEach(i=>boxPut(i,t))}}
    items.filter(i=>ids.has(i.id)).forEach(i=>boxPut(i,t));
    boxSave();save();renderAll();boxDlg();toast(b?'Gespeichert':name+' angelegt',()=>{undo();closeD()})};
  if($('#bxDel'))$('#bxDel').onclick=()=>boxDel(b);
  if(!b)setTimeout(()=>{const x=$('#bxName');if(x)x.focus()},50)}

function boxDel(b){
  const own=items.filter(i=>boxOf(i).id===b.id),O=boxes().filter(x=>x!==b),to=O.find(x=>boxCls(x.loc)===boxCls(b.loc))||O[0];
  openD(`<h2>${esc(b.name)} löschen?</h2>
  ${own.length?`<label class="lbl" for="bxTo">${boxCnt(own.length)} umräumen nach</label><select id="bxTo">${O.map(x=>`<option value="${esc(x.id)}" ${x===to?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`:'<p class="note">Der Schrank ist leer.</p>'}
  <div class="row bxdel"><button class="sec danger" id="bxYes">Löschen</button><button class="sec" id="bxNo">Abbrechen</button></div>`);
  $('#bxNo').onclick=()=>boxEdit(b);
  $('#bxYes').onclick=()=>{const undo=boxSnap(),t=own.length?boxById($('#bxTo').value):null;
    if(t)own.forEach(i=>boxPut(i,t));boxC=boxes().filter(x=>x!==b);
    for(const k in boxMerk())if(boxMerk()[k]===b.id)delete boxMerk()[k];
    boxSave();save();renderAll();boxDlg();toast(b.name+' gelöscht',()=>{undo();closeD()})}}

let items=load(LSK.items,[]);
// Reparatur alter Einträge: „1 kg von 500 kg“ (volle Packung in g gespeichert) und „120 Stk Knoblauch“ (eigentlich Gramm)
(()=>{let ch=0;for(const i of items){
  if((i.unit==='kg'||i.unit==='l')&&i.amt0>=50&&i.amt<=i.amt0/50){i.amt0=Math.max(i.amt,i.amt0/1000);ch++}
  if(i.amt0!=null&&i.amt0<i.amt){i.amt0=i.amt;ch++}}
 if(ch)localStorage.setItem(LSK.items,JSON.stringify(items))})();
// Neue Haltbarkeiten (Dez. 2026): ungeöffnete Einträge mit dem alten Standard-Datum auf den neuen Wert setzen
if(!load('kk-exp-v2',false)){const OLD={"butter":30,"gouda":21,"mozzarella":7,"feta":14,"frischkaese":14,"joghurt":10,"quark":10,"schmand":10,"haehnchen":3,"hack":1,"speck":14,"kochschinken":5,"wuerstchen":14,"tofu":10,"paprika":7,"toast":7,"wraps":14,"milch":7,"pflanzendrink":60,"sahne":14,"parmesan":60,"camembert":14,"harzer":14,"salami":21,"aufschnitt":7,"leberwurst":10,"pute":3,"schwein":3,"rind":3,"haehnchenteile":3,"pilze":4,"gnocchi":30,"pesto":30,"feinkostsalat":5,"dips":10,"fertiggericht":21,"teig":14,"fleischersatz":14,"mayo":90,"ketchup":180,"senf":180,"nussnougat":180,"erdnussbutter":180,"kaffee":180,"schokolade":180,"saft":180,"limo":180,"muesli":180,"haferflocken":180,"knaecke":180,"trockenobst":180,"paniermehl":180,"pfannkuchen":7,"beeren":3,"trauben":5},dp=(d,n)=>{const t=new Date(d+'T12:00:00');t.setDate(t.getDate()+n);return t.toISOString().slice(0,10)};
  let ch=0;for(const i of items){const o=OLD[i.ing];if(o==null||i.opened||!i.added||!i.exp||i.loc==='tk'||!K[i.ing])continue;if(i.exp===dp(i.added,o)){i.exp=dp(i.added,K[i.ing].days);ch++}}
  if(ch)localStorage.setItem(LSK.items,JSON.stringify(items));localStorage.setItem('kk-exp-v2','true')}
let prodCache=load(LSK.prod,{}),learned=load(LSK.learned,{}),shop=load(LSK.shop,[]),portions=load(LSK.srv,2),hist=load(LSK.hist,[]),bons=load(LSK.bons,[]);
let staples=load(LSK.staples,null);
const BREAKFAST=[['eier',4,'Stk'],['toast',150,'g'],['butter',60,'g'],['haferflocken',150,'g'],['joghurt',150,'g'],['banane',2,'Stk'],['frischkaese',50,'g'],['gouda',80,'g']];
const BASICS=[['nudeln',250,'g'],['reis',250,'g'],['passiert',500,'g'],['zwiebel',2,'Stk'],['knoblauch',10,'g'],['kartoffel',500,'g']];
if(!staples){staples=BREAKFAST.map(([ing,min,unit])=>({ing,min,unit}));store(LSK.staples,staples)}
function migrate(it){
  if(!it.loc)it.loc=defLoc(it.ing);
  if(it.amt==null){it.amt=it.qty||1;it.unit='Stk'}
  if(!it.unit)it.unit='Stk';
  if(it.amt0==null||it.amt0<it.amt)it.amt0=it.amt;
  delete it.qty;return it;
}
items=items.filter(i=>i&&i.name).map(migrate);
migSuess();migDrinks();
boxStamp(items); // Altbestand sofort fest zuordnen, sonst zöge er beim Merken eines neuen Schranks mit um

const BK_PATH='KuehlschrankKoch/sicherung.json';
// Sicherung, Format 4: selbstbeschreibend (siehe sicherung-format.js). Daten unter „daten“, Erklärungen daneben.
let appVer='Browser';
const SETK={noOff:'kk-nooff',diet:'kk-diet',gf:'kk-gf',base:'kk-base',time:'kk-time',offersMk:'kk-offers-mk',offersStore:'kk-offers-store',offersScan:'kk-offers-scan',toStock:'kk-tostock',pins:'kk-pins',saved:'kk-saved',taste:'kk-taste',tasteSet:'kk-tasteset',bonOrd:'kk-bonord',schraenke:BOX_KEY,schrankMerk:BOXM_KEY};
function backupObj(){
  const settings={};for(const k in SETK){const v=load(SETK[k],undefined);if(v!==undefined)settings[k]=v}
  return{format:BK_FORMAT,formatVersion:BK_FORMAT_VERSION,gespeichert:new Date().toISOString(),appVersion:appVer,
    liesmich:BK_LIESMICH,
    aufbau:Object.fromEntries(Object.entries(BK_AUFBAU).map(([k,[was,wo,felder]])=>[k,{was,wo_in_der_app:wo,felder}])),
    verzeichnisse:{lagerorte:Object.fromEntries(LOCS.map(l=>[l.id,l.name])),schraenke:Object.fromEntries(boxes().map(b=>[b.id,b.name])),einheiten:UNITS,
      naehrwertSpalten:NCOLS.map(c=>{const x=BK_NAEHRWERTE.find(y=>y[0]===c);return[c,x?x[1]:c,x?x[2]:'']}),
      zutaten:Object.fromEntries(Object.values(K).map(k=>[k.id,k.name]))},
    formatGeschichte:BK_AENDERUNGEN.map(([v,t])=>({version:v,aenderung:t})),
    daten:{items,products:prodCache,learned,staples,shop,portions,hist,bons,recipes:own,ratings:rate,users:load('kk-users',[]),dlog:load('kk-log',{}),activeUser:load('kk-user',null),plan:load('kk-plan',null),waste:load('kk-waste',[]),prices:load('kk-prices',{}),spend:load('kk-spend',[]),budget:load('kk-budget',null),settings}}}
const backupJSON=()=>JSON.stringify(backupObj(),null,1);
// Liest jede Formatversion und gibt die Daten einheitlich zurück (Format 1–3: alles oben; ab 4: unter „daten“)
function readBackup(j){
  if(!j||typeof j!=='object')throw new Error('keine Sicherung');
  const fv=j.formatVersion||j.v||1,d=fv>=4&&j.daten?j.daten:j;
  if(!Array.isArray(d.items)&&!Array.isArray(d.users))throw new Error('keine Sicherung');
  return{fv,newer:fv>BK_FORMAT_VERSION,d}}
function bkReadme(){return['KÜHLSCHRANK-KOCH – SICHERUNG','',...BK_LIESMICH,'','Formatversion '+BK_FORMAT_VERSION+', App '+appVer+'.','',
  'TEILE UNTER „daten“:',...Object.entries(BK_AUFBAU).map(([k,[was,wo,f]])=>`\n${k} – ${was} (App: ${wo})`+Object.entries(f).map(([a,b])=>`\n   ${a}: ${b}`).join('')),
  '','FORMAT-GESCHICHTE:',...BK_AENDERUNGEN.map(([v,t])=>`  ${v}: ${t}`)].join('\n')}
let bkT;
function autoBackup(){if(!FS)return;clearTimeout(bkT);bkT=setTimeout(()=>{
  // Nach einer Neuinstallation gehört die alte Datei laut Android der alten App und ist gesperrt: dann in eine zweite Datei
  const w=p=>FS.writeFile({path:p,data:backupJSON(),directory:'DOCUMENTS',encoding:'utf8',recursive:true});
  w(BK_PATH).catch(()=>w(BK_PATH.replace('.json','-2.json'))).then(()=>{try{localStorage.setItem('kk-bk-last',new Date().toISOString())}catch(e){}}).catch(()=>{});
  if(!bkReadmeDone){bkReadmeDone=true;FS.writeFile({path:'KuehlschrankKoch/LIESMICH.txt',data:bkReadme(),directory:'DOCUMENTS',encoding:'utf8',recursive:true}).catch(()=>{bkReadmeDone=false})}},1500)}
let bkReadmeDone=false;
function migDrinks(){if(localStorage.getItem('kk-mig-getr'))return;let n=0;for(const i of items)if(i.loc==='kammer'&&catOf(i.ing)==='getraenke'){i.loc='getraenke';n++}
  try{localStorage.setItem('kk-mig-getr','1')}catch(e){}if(n)store(LSK.items,items)}
function migSuess(){if(localStorage.getItem('kk-mig-suess'))return;let n=0;for(const i of items)if(i.loc==='kammer'&&catOf(i.ing)==='suess'&&i.ing!=='trockenobst'){i.loc='suess';n++}
  try{localStorage.setItem('kk-mig-suess','1')}catch(e){}if(n)store(LSK.items,items)}
// Alte Sammelgruppen auf die eigenen Produkte umstellen (auch nach dem Einspielen einer Sicherung); wiederholbar
function migFein(){let n=0;const f=(o,k,nm)=>{const v=fein(o[k],nm);if(v!==o[k]){o[k]=v;n++}};
  for(const i of items)f(i,'ing',i.name);for(const s of shop){f(s,'ing',s.name);const R1=s.ing&&Object.keys(s.q||{}).filter(k=>k.startsWith('r:')).map(k=>R.find(r=>r.id===k.slice(2))).find(Boolean);
    if(!s.done&&FEIN.some(F=>F[3].includes(s.ing))&&R1&&!R1.ings.some(x=>x.id===s.ing)){const x=R1.ings.find(x=>(FEIN.find(F=>F[0]===x.id)||[0,0,0,[]])[3].includes(s.ing));if(x){s.ing=x.id;s.name=K[x.id].name;n++}}}
  for(const k in learned)if(learned[k]&&typeof learned[k]==='object')f(learned[k],'ing',k);
  const O=load('kk-recipes',[]);let m=n;for(const r of O)for(const x of r.ings||[])if(x.id&&x.n)f(x,'id',x.n);if(n>m)store('kk-recipes',O)
  if(n){store(LSK.items,items);store(LSK.shop,shop);store(LSK.learned,learned)}return n}
function save(){boxStamp(items);if(typeof widgetSync==='function')widgetSync();store(LSK.items,items);store(LSK.staples,staples);store(LSK.shop,shop);store(LSK.hist,hist);store(LSK.bons,bons);autoBackup()}
// Kaufverlauf: wie oft wurde etwas in den letzten 60 Tagen gekauft?
function recordBuy(list){const d=today();for(const o of list)if(o.ing)hist.push({ing:o.ing,d});if(hist.length>1500)hist=hist.slice(-1500)}
function buyCount(ing,days=60){const lim=addDays(-days);return hist.filter(h=>h.ing===ing&&h.d>=lim).length}
const saveP=()=>store(LSK.prod,prodCache);
if(typeof APP!=='undefined'&&APP&&APP.getInfo)APP.getInfo().then(i=>{appVer=i.version}).catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
// Plan, Angebote und Einstellungen nach dem Laden einer Sicherung neu aus dem Speicher lesen
function setReload(){plan=load('kk-plan',null);scanned=load('kk-offers-scan',[]);aSel=load('kk-offers-store','Netto');toStock=load('kk-tostock',false);
  fDiets=[].concat(load('kk-diet',[])).filter(x=>x!=='alle'&&DIETS.some(y=>y[0]===x));fGF=load('kk-gf',false);
  noOff=load('kk-nooff',[]);noC=null;pinL=load('kk-pins',[]).filter(x=>typeof x==='string');savL=load('kk-saved',[]).filter(x=>typeof x==='string');
  taste=load('kk-taste',[]).filter(x=>Array.isArray(x)&&x.length===3);tasteSet=load('kk-tasteset',{})||{};tasteC=null}
function restore(j){
  const{d}=readBackup(j);
  if(Array.isArray(d.items))items=d.items.filter(i=>i&&i.name).map(migrate);
  Object.assign(prodCache,d.products||{});Object.assign(learned,d.learned||{});
  if(Array.isArray(d.staples))staples=d.staples;if(Array.isArray(d.shop))shop=d.shop;if(d.portions)portions=d.portions;if(Array.isArray(d.hist))hist=d.hist;if(Array.isArray(d.bons))bons=d.bons;
  if(Array.isArray(d.users)&&d.users.length){store('kk-users',d.users);store('kk-log',d.dlog||{});store('kk-user',d.activeUser||d.users[0].id)}
  if(Array.isArray(d.recipes)){own=d.recipes;store('kk-recipes',own);syncOwn()}
  if(d.ratings&&typeof d.ratings==='object'){rate=d.ratings;store('kk-rate',rate);rateC=null}
  if(d.plan)store('kk-plan',d.plan);
  if(Array.isArray(d.waste)){store('kk-waste',d.waste);waste=d.waste}if(d.prices&&typeof d.prices==='object'){store('kk-prices',d.prices);prices=d.prices}
  if(Array.isArray(d.spend)){store('kk-spend',d.spend);spend=d.spend}
  if(d.budget!==undefined){store('kk-budget',d.budget);budget=d.budget}
  if(d.settings&&typeof d.settings==='object')for(const k in SETK)if(d.settings[k]!==undefined)store(SETK[k],d.settings[k]);
  setReload();boxReset();
  users=load('kk-users',[]);dlog=load('kk-log',{});hUid=load('kk-user',null);noOff=load('kk-nooff',[]);noC=null;taste=load('kk-taste',[]);tasteSet=load('kk-tasteset',{})||{};tasteC=null;
  if(migFein()){own=load('kk-recipes',[]);syncOwn()}
  save();saveP();store(LSK.learned,learned);store(LSK.srv,portions);
}

// ================= Abgleich Produktname -> Zutat (unscharf, versteht Abkürzungen) =================
// Typische Kassenbon-Kürzel -> ausgeschriebenes Wort (Schlüssel ohne Umlaute, klein)
const ABBR={hae:'haehnchen',rieg:'riegel',toipa:'toilettenpapier',haen:'haehnchen',haehn:'haehnchen',haehnch:'haehnchen',hfil:'haehnchenbrustfilet',brustf:'brustfilet',
 kart:'kartoffeln',kartof:'kartoffeln',speisek:'speisekartoffeln',tom:'tomaten',rispent:'rispentomaten',cherryt:'cherrytomaten',zwieb:'zwiebeln',zwb:'zwiebeln',
 knobl:'knoblauch',pap:'paprika',papr:'paprika',gurk:'gurke',salatg:'salatgurke',moehr:'moehren',karott:'karotten',brok:'brokkoli',brokk:'brokkoli',
 blattsp:'blattspinat',spin:'spinat',fruehlz:'fruehlingszwiebeln',lauchzw:'lauchzwiebeln',eisb:'eisbergsalat',kopfs:'kopfsalat',
 frischk:'frischkaese',fk:'frischkaese',doppelr:'frischkaese',mozz:'mozzarella',mozza:'mozzarella',reibek:'reibekaese',gouda:'gouda',
 jogh:'joghurt',joghu:'joghurt',naturj:'naturjoghurt',magerq:'magerquark',speiseq:'speisequark',schm:'schmand',
 toastbr:'toastbrot',vollkt:'vollkorntoast',spag:'spaghetti',spagh:'spaghetti',weizenm:'weizenmehl',kichere:'kichererbsen',kidneyb:'kidneybohnen',
 pass:'passierte',passt:'passierte tomaten',tomatenm:'tomatenmark',stueckt:'stueckige tomaten',hackfl:'hackfleisch',gemhack:'hackfleisch',rinderh:'rinderhack',
 putenbr:'putenbrust',kochsch:'kochschinken',schinkenw:'schinkenwuerfel',bauchsp:'speck',wuerstch:'wuerstchen',bratw:'bratwurst',
 rucol:'rucola',gnoc:'gnocchi',kokosm:'kokosmilch',haferfl:'haferflocken',bodenh:'eier',freil:'freilandeier',freilandei:'freilandeier',
 ban:'bananen',banan:'bananen',aepf:'aepfel',zitr:'zitronen',avoc:'avocado',zucch:'zucchini',tofu:'tofu',pomm:'pommes',krok:'kroketten'};
const LSL=LSK.learned;
const nameKey=s=>norm(s).replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
grAB=ABBR;
const learnedOf=name=>{const v=learned[nameKey(name)];return v==null?null:(typeof v==='string'?{ing:v||null}:v)};
const learn=(name,o)=>{const k=nameKey(name);if(!k)return;const a=learned[k];learned[k]=a&&typeof a==='object'&&a.pk&&!o.pk?{...o,pk:a.pk}:o;store(LSL,learned)};
const STOP=new Set(['ds','st','fl','stk','bio','rot','gruen','gelb','frisch','clas','classic','mini','minis','xxl','gut','guenstig','beutel','dose','glas','packung','pck','natur','original','fein','extra','und','mit','der','die','das','fuer','von','ohne','light','eur','ja']);
function toks(s){
  const raw=String(s).replace(/([a-zäöüß])([A-ZÄÖÜ])/g,'$1 $2');          // „SchlossRadlAF“ -> „Schloss Radl AF“
  const glued=[...String(s).matchAll(/[A-Za-zÄÖÜäöüß]*[a-zäöüß][A-ZÄÖÜ][A-Za-zÄÖÜäöüß]*/g)].map(m=>norm(m[0])).filter(w=>w.length>=4&&w.length<=10);
  const out=[];
  // „Birnen-Feigen-Haselnuss-Baguette“: im Bindestrich-Wort ist der letzte Teil das Grundwort (hy = Teile danach)
  const parts=[];raw.split(/\s+/).filter(Boolean).forEach((w,wi)=>{const sub=w.split(/(?<=\.)|-/).filter(Boolean);sub.forEach((x,k)=>parts.push({x,wi,hy:sub.length-1-k}))});
  for(const {x:p,wi,hy} of parts){
    const abbr=/\.$/.test(p);
    for(let t of norm(p).replace(/\d+([.,]\d+)?\s*(x\s*\d+([.,]\d+)?)?\s*(g|kg|ml|l|st|er|stk)?(?![a-z])/g,' ').split(/[^a-z]+/)){
      if(t.length<2||STOP.has(t))continue;
      if(ABBR[t])for(const w of ABBR[t].split(' '))out.push({t:w,abbr,wi,hy});
      else if(t.length>=3)out.push({t,abbr,wi,hy});
    }
  }
  for(const g of glued)if(!out.some(o=>o.t===g))out.push({t:g,abbr:false,glued:true,wi:99,hy:0});
  return out;
}
function bigr(w){const r=[];for(let i=0;i<w.length-1;i++)r.push(w.slice(i,i+2));return r}
function dice(a,b){const A=bigr(a),B=bigr(b);let m=0;const used=B.slice();for(const x of A){const i=used.indexOf(x);if(i>=0){m++;used.splice(i,1)}}return 2*m/(A.length+B.length)}
const subseq=(t,a)=>{let i=0;for(const ch of a)if(ch===t[i])i++;return i===t.length};
const PLS=['s','n','e','en','er','es','nen'];
// Nur Bestimmungswort ohne bekanntes Grundwort: „Hähnchen|steaks“, „Oliven|variationen“ sind sicher. Unsicher (nur Vorschlag), wenn
// das Grundwort selbst ein anderes Produkt ist („Kinder|punsch“, „Pfirsich|geschmack“, „Milch|creme“) oder das Bestimmungswort zu allgemein ist
const HEADX=/^(n|s|en|es|e|er)?(geschmack|aroma|aufstrich|creme|fuellung|saeure\w*|mus|mark|bluete\w*|saus|sauce|sosse|suppe\w*|bruehe|bouill\w*|fett|protein|splitter|likoer|punsch|tee|saft|limo\w*|schorle|wasser|bier|wein|sirup|essig|oel|eis|riegel|kekse?|schnitten|chips|brot|toast|kuchen|torte|nudeln|knoedel|stangen?|snacks?|flakes|drink|shake)$/;
const NOMOD=new Set(['spezi','kinder','monte','champ','aroma','trolli','tempo','ente','lamm','nektar','piment','kohl','limo','zitrone','staerke','eier','wild','frucht','fruechte','salz']);
// Kürzel ohne Punkt sehen aus wie ein Konsonantengerüst („Zwb“, „Hbrst“), echte Wörter haben Vokale
const skel=t=>(t.match(/[aeiouy]/g)||[]).length/t.length<.2;
function simTok(o,a){
  const t=o.t;
  if(o.pair&&(o.abbr||o.pair[0].length>=4)){const[x,y]=o.pair;                                                   // „Fruehl.“+„zwiebeln“ -> fruehlingszwiebel
    if(x.length>=3&&y.length>=3&&a.startsWith(x)&&a.indexOf(y.slice(0,Math.min(y.length,6)),x.length)>=0)return 1.02;}
  if(t===a)return 1;
  // Einzahl/Mehrzahl: Avocado/Avocados, Tomate/Tomaten. Kurze Wörter nur mit -s/-n/-e: sonst „Gold“ -> golden, „Hell“ -> helles, „Beer“ -> beeren
  if(a.length>=4&&(PLS.some(x=>t===a+x)||PLS.some(x=>a===t+x))&&(t.length>=5||a.length-t.length<=1))return .97;
  const minP=o.abbr?3:4,sk=skel(t);
  // Abkürzung: „Kart.“ -> kartoffel. Ein ausgeschriebenes Wort ist meist ein eigenes Wort („trocken“ ist kein Trockenobst, „Snack“ keine Snackwurst): dann nur Vorschlag
  if(t.length>=minP&&a.startsWith(t)){const r=t.length/a.length;return (o.abbr||sk||r>=.75)?.7+.2*r:.5+.2*r}
  // Kopfwort am Ende: Rispen|tomaten, Apfel|saft. Nicht bei Eigenschaftswörtern auf -frei („alkoholfreier“ enthält kein „eier“)
  if(a.length>=4&&t.length>a.length&&t.endsWith(a)&&!/frei(e[mnrs]?)?$/.test(t)&&!(a==='mate'&&/tomate$/.test(t)))return .9;
  if(a.length===3&&t.length>=6&&t.endsWith(a))return .85;                          // Kräuter|tee, Speise|eis, Raps|oel
  // nur Bestimmungswort: Kinder|punsch, Saft|schinken. Das Grundwort fehlt -> nur Vorschlag, nicht automatisch übernehmen
  if(a.length>=4&&t.length>a.length&&t.startsWith(a))return (NOMOD.has(a)||HEADX.test(t.slice(a.length)))?.64:.75;
  if(a.length>=5&&t.includes(a))return .6;                                         // mittendrin
  if(((o.abbr&&t.length>=3)||(sk&&t.length>=4))&&t[0]===a[0]&&subseq(t,a)&&t.length/a.length>=.4)return .55+.25*(t.length/a.length); // „Zwb.“ -> zwiebel
  if(a.length>=5&&t.length>=5&&t[0]===a[0]&&Math.abs(t.length-a.length)<=2){const d=dice(t,a);if(d>=.7)return d*.88}  // Tippfehler / Texterkennung
  return 0;
}
const RAW=new Set(['gemuese','obst']);
const GENCUT=new Set(['braten','geschnetzeltes','gulasch','schnitzel','steak','steaks','minutensteaks','filet','keule','keulen','spiess','hack','hackfleisch','gyros','rouladen','medaillons','kotelett','nacken','bauch']);
const HL=new Set(['wasser','saft','limo','bier','wein','spirituosen','kaffee','tee','oel','essig']);
const FLAV=new Set(['kraeuter','gewuerz','beeren','steinobst','mango','ananas','granatapfel','kirschen','pfirsich','pflaumen','obst_sonst','exoten','chili','knoblauch','zwiebel','honig','senf','zitrone','tomate','pilze','paprika','banane','apfel','birne','orange','trauben','ingwer','radieschen']);
// Was hinter dem Komma als Sorte stehen kann: dann zählt das Produkt davor
const FLAVH=new Set([...FLAV,'butter','trockenobst','schokolade','gouda','sahne','milch','joghurt','kekse','muesli','marzipan','pudding','kaffee','nonfood','spirituosen','schmand','dips','frischkaese','mozzarella']);
const IN_RECIPES=new Set(R.flatMap(r=>r.ings.map(x=>x.id)));
// Wörter, die nur etwas verneinen („ohne Zucker“, „ohne Kohlensäure“), dürfen nicht als Zutat zählen
const NEG=/\b(ohne|weniger|wenig|frei von)\s+(zugesetzte[nr]?\s+)?(zucker\S*|kohlens\S*|salz|zusatz\S*|alkohol|laktose|gluten)|\bzuckerfrei\b|\b(alkohol|laktose|lactose|gluten)frei(e[mnrs]?)?\b|\bmit\s+(viel|wenig)?\s*kohlens\S*/gi;
// Das Grundwort entscheidet, nicht die Geschmacksrichtung: „Schoko Müsli“ ist Müsli, „Paprika Chips“ sind Chips, „Vegane Salami“ ist keine Wurst
const HEAD=[
  [/semmel ?broesel|paniermehl|\bpanko\b|bread ?crumb/,'paniermehl',/schnitzel|garnele|fisch|filet/],[/wein ?trauben?|tafel ?trauben?/,'trauben',/saft|zucker|kern|essig|gelee|schoko/],[/^(bio )?(basilikum|petersilie|schnittlauch|dill|koriander|minze|rosmarin|thymian)\b.*\b(topf|bund|frisch)/,'kraeuter'],
  [/roest ?zwiebel|crispy onion|fried onion|oignons frits|meerrettich|\bkren\b/,'gewuerz',/frischkaese|senf|sauce|sosse|dip|wurst|schinken|lachs|hering|forelle|aufstrich|creme|chips|burger|brot|salat/],
  [/(getrocknet\w*|trocken|soft|dried|doerr)\W*(\w+ )?(mango|ananas|pflaume|aprikose|feige|dattel|kirsche|pfirsich|apfel|beere|cranberr|apricot|fig|date)|(mango|ananas|pflaumen|aprikosen|feigen|datteln|kirschen|pfirsiche|apfelringe|cranberries|beeren)\b.*\bgetrocknet|^dattel|medjool|rosinen|sultaninen/,'trockenobst',/joghurt|muesli|riegel|schoko|kuchen|brot|tee\b|tomate|quark|senf|sauce|dressing|likoer|speck|sirup|suesse|creme|kakao/],
  [/chili ?(flocken|flakes)|chiliflocken/,'gewuerz'],
  [/pizza(?!kaese|teig|sauce|sosse|gewuerz|mehl|schneider)/,'pizza'],
  [/(nudel|pasta|kartoffel|fleisch|eier|thunfisch|lachs|garnelen|krabben|matjes|kraut|gefluegel|wurst|herings?|rindfleisch|waldorf|schicht|reis|bulgur|couscous)salat|insalata|pasta salat/,'feinkostsalat'],
  [/instant|noodle ?cup|cup ?noodle|nudelsnack|\bramen\b|yum ?yum|magic asia|minuten ?terrine|noodles?\b|bowl(?!e)/,'fertiggericht'],
  [/bowle\b/,'wein'],
  [/magnum|cornetto|nogger|langnese|cremissimo|carte d ?or|ben (and )?jerry|haagen|crispy cones?|\bcones?\b|eiswaffel|eisbecher|sorbet|frozen ?yog|calippo|dolomiti|flutschfinger|mini hoernchen|big (classic|sandwich)|sandwich (vanille|moskauer)/,'eis',/backmischung|pulver/],
  [/\b(eis|speiseeis|eiscreme|milcheis|softeis|ice cream|gelato|helado|glace)\b|(vanille|schoko|erdbeer|stracciatella|joghurt|frucht|nuss|zitronen|mango|kokos|karamell|cookie)eis\b|eis am stiel|stieleis|wassereis|eissandwich|eishoernchen|waffelhoernchen|eiskonfekt/,'eis',/eistee|eiskaffee|eiswuerfel|eisbein|eisberg/],
  [/knaecke|crispbread|zwieback|reiswaffel|maiswaffel|dinkelwaffel/,'knaecke'],
  [/keks|cookie|spekulatius|lebkuchen|printen|spritzgebaeck|kipferl|biscuit|biskuit|kraecker|cracker|waffel|leibniz|oreo|prinzenrolle|wafer|hanuta|knoppers|petit beurre|hafergebaeck|gebaeck|katzenzungen|florentiner|makronen|amarettini|shortbread/,'kekse',/\beis\b|(?<!leb)kuchen\b|pudding|joghurt|muesli/],
  [/muesli(?!riegel|keks|schnitte)|cerealie?n?\b|cereals?\b|cornflakes|granola|\bpops\b|zimtos|zimties|\bloops\b|smacks|frosties|cini ?minis|choco ?(shells|pillows|kissen)|knusperkissen/,'muesli',/riegel|erdnuss/],[/crunchy|krunchy|\bknusper\b|flakes\b/,'muesli',/riegel|erdnuss|schokolade\b|keks|waffel|chili|kokos|kaese|parmesan|fisch|zwiebel/],
  [/haferflocken|hafer ?flocken|porridge|dinkelflocken|(vollkorn|korn|hafer)fleks|korn ?flocken|haferkissen/,'haferflocken'],
  [/marmelade|konfituere|konfiture|fruchtaufstrich|gelee(?!zucker)|preiselbeere|\bextra (aprikose|erdbeer|himbeer|kirsch|sauerkirsch|johannisbeer|brombeer|heidelbeer|pfirsich|pflaume|waldfrucht|marille|orange)|fruchtig (weniger|leicht)|zuckerreduziert (erdbeer|himbeer|aprikose|kirsch)/,'marmelade',/joghurt|quark|saft|tee|eis\b|kuchen|schorle|limo/],
  [/^(bio )?nuss ?nougat$|nuss ?nougat ?creme|nougatcreme|schoko ?(nuss ?)?creme|haselnusscreme|nutella|nusspli|nudossi|zartbitter ?creme|milch ?schoko ?creme/,'nussnougat',/kuchen|keks|joghurt|pudding|\beis\b/],
  [/(apfel|frucht|bananen|birnen|aprikosen|mango|obst|pfirsich)\w* ?(mark|mus)\b|quetschi|fruchtpueree/,'obstkonserve',/saft|nektar|smoothie|drink|schorle|limo/],
  [/(hafer|soja|mandel|reis|dinkel|kokos|cashew|erbsen|haselnuss)\w*(drink|getraenk)|oatly|alpro|\boat ?(drink|milk)|milchersatz|\b(hafer|soja|mandel|dinkel|reis|kokos|cashew)\b.*\b(drink|barista)\b|\b(drink|barista)\b.*\b(hafer|soja|mandel|dinkel|reis|cashew)\b|^(bio )?(hafer|soja|mandel) ungesuesst/,'pflanzendrink',/kokosmilch|riegel|schoko/],
  [/pudding(?!pulver)|mousse|griessbrei|milchreis|\bdessert\b/,'pudding',/pulver|mehl/],
  [/schokolade|chocolate|chocolat\b|kuvertuere|zartbitter|edelbitter|pralinen?\b|\bnougat\b|\bnugat\b|schoko ?(riegel|bons|eier|weihnachtsmann|osterhase|tafel)|chocolade|milch ?riegel|mon cheri|\bmerci\b|raffaello|toffifee|lindor|ferrero|maitre chocolatier/,'schokolade',/pudding|mousse|drink|getraenk|schoko ?milch|kakaogetraenk|kuchen|torte|croissant|\beis\b|keks|muesli|joghurt|kakao ?pulver|backkakao|aufstrich|creme\b|sauce|sosse|likoer/],
  [/(?<!schoko)(?<!schoko )chips\b|\bpringles/,'chips',/kartoffel(?!chips)/],
  [/marzipan/,'marzipan',/stollen|kuchen|schokolade|ritter|croissant|keks/],[/zaziki|tzatziki/,'dips'],[/zottarella/,'mozzarella'],
  [/\btee\b|teebeutel|kraeutertee|fruechtetee|fruchttee|\w+tee\b|\btea\b|infusion|rooibos|\bchai\b/,'tee',/eistee|ice ?tea|icetea|tee ?wurst|kombucha/],
  [/(?<!(weizen|hafer|dinkel|reis|kleie|keim) )\b(hefe ?)?weizen(bier)?\b|weissbier|hefeweizen|\bpils\b|radler/,'bier',/mehl|brot|broetchen|toast|kleie|flocken|griess|tortilla|wrap|nudel|keim|vollkorn|staerke|eiweiss|dinkel|grass?\b|korn/],
  [/\bmilk\b|milk ?drink|milchdrink|schoko ?drink|kakao ?drink|kakaogetraenk/,'milch',/chocolate|tafel|riegel|eis\b|shake ?pulver/],
  [/freeway|bionade|\bsoda\b|sparkling drink|\biso\b|aranciata|limonata|isosport|iso ?drink|sportgetraenk|erfrischungsgetraenk|softdrink/,'limo'],
  [/(?<!ru)cola\b|colamix|cola mix|\bspezi\b|\bfanta|\bsprite|mezzo ?mix|\bzero\b|limonade|\blimo\b|energy ?drink|brause|eistee|ice ?tea/,'limo',/rucola|weizen|joghurt|quark|skyr|kaugummi|schoko|\beis\b|pudding|riegel|keks|sauce|ketchup|mayo|zucker|hafer/],
  [/\bjuice\b|\bsaft\b|direktsaft|\w+saft\b|\w*saefte\b|fruchtsaftgetraenk|fruchtgetraenk|nektar\b|smoothie/,'saft',/in \w*saft|eigene[mn] saft|im saft|saft ?kochschinken|saftschinken|rindersaft|zitronensaft|limettensaft|sauerkraut|gummi|bonbon|\beis\b|braten|kraeuter|sosse|sauce|tomatensaft|bratensaft/],
  [/flips\b|jumpys|snacketti|nachos|tortilla ?chips|popcorn|sour cream|salzstangen|salzbrezel|kartoffelsticks|erdnussflips|knabber/,'chips'],
  [/lachs(?!schinken)|salmon|zalm|thunfisch|\btuna\b|makrele|maquereau|hering|harengs?|sardine|forelle|seelachs|kabeljau|zander|scholle|fischstaebchen|garnele|shrimp|yellowfin|pangasius|rotbarsch|fischfilet|matjes|rollmops|sprotten|anchovis|sardellen/,'fisch',/pizza|vegan|veggie|pflanzlich|sushi|salat|futter|katze/],
  [/(?<!flu)essig\b|vinaigre|balsamico|aceto|balsamic/,'essig',/gurke|hering|chips|dressing|zwiebel/],
  [/risotto|\briso\b|carnaroli|arborio|basmati|jasmin ?reis|langkornreis|vollkornreis|wildreis|\breis\b/,'reis',/waffel|milchreis|reisdrink|nudel|reismehl|crispies|pudding|salat/],
  [/spaghetti|spaghettini|penne|rigatoni|fusilli|farfalle|tagliatelle|linguine|makkaroni|maccheroni|spirelli|spiralen|nudeln|\bpasta\b|kritharaki|\borzo\b|tortelloni|tortellini|ravioli|spaetzle|bandnudeln|lasagneplatten|lasagneblaetter|tortiglioni|ravioloni|mezzelune|pipe rigate|rigate\b|spagetti|eiernudeln|conchiglie|orecchiette|pappardelle|cannelloni|dralli/,'nudeln',/sauce|sosse|salat|fertig|auflauf|kaese ?spaetzle|pesto|gewuerz/],
  [/toast(?!er|ie)|american sandwich|sandwich ?(scheiben|weizen|vollkorn|toast)/,'toast',/\beis\b|kaese/],
  [/broetchen|semmel|\bbuns?\b|schrippe|weckle|aufback|laugenstange|bagel/,'broetchen'],
  [/brot\b|\bbrot/,'brot',/knaecke|toast|fladen|frucht ?brot|brotaufstrich|brotchips|brotgewuerz|paniermehl|brotzeit/],
  [/hackfleisch|\bhack\b|(rinder|schweine|gefluegel|haehnchen|puten|lamm)hack\b|hackepeter|\bmett\b|\btatar\b/,'hack',/vegan|veggie|pflanzlich|soja|vegetar|braten|baellchen|\bmett(wurst|enden)/],
  [/honig\b|honig$/,'honig',/senf|bonbon|schinken|ribs|marinade|joghurt|muesli|pops|loops|melone|kuchen|lebkuchen|eis\b|riegel|keks|waffel|tee\b|brot\b|dressing|sauce|schorle|limo/],
  [/salami/,'salami',/pizza|baguette|brot|vegan|veggie|pflanzlich|vegetar|nudel|tortellini|ravioli|snack|stick/],
  [/\b(whole|fresh|semi skimmed|skimmed|organic) milk\b/,'milch',/chocolate|choco/]];
// Drogerie & Haushalt geht vor: „Jolea Augenpads Vitamin C“ ist kein Saft
const NFW=/jolea|tuchmaske|augenpad|gesichtsmaske|handcreme|bodylotion|duschgel|shampoo|haarspuelung|zahnpasta|zahncreme|zahnbuerste|\bdeo|rasier|wattepad|tampon|slipeinlage|windel|toilettenpapier|klopapier|kuechenrolle|taschentuech|spuelmittel|waschmittel|weichspueler|tragetasche|tragetuete|muellbeutel|alufolie|frischhaltefolie|backpapier|teelicht|kerze|batterie|feuchttuech|lotion|hand ?cream|foot ?cream|rasiergel|shaving|roll ?on\b|(?<!suess+stoff\s?)tabletten|nahrungsergaenzung|sauna|aufguss|frischhaltedose/;
// Geflügel als Aufschnitt (Herta, Gutfried, kleine Packung in Scheiben) statt rohes Fleisch
const POUL=/haehnchen|huhn|haehn|pute|puten|truthahn|gefluegel/,RAWCUT=/brust(?!aufschnitt)|schenkel|keule|fluegel|filet|schnitzel|geschnetzel|nugget|wings|ganz|minuten|innen|steak|spiess|gyros|doener|salat|suppe|pfanne|hack|bowl|curry/;
function coldCut(nk,name){if(!POUL.test(nk)||/wiener|wuerstchen|frankfurter|bockwurst|bratwurst|nugget|knacker/.test(nk))return false;if(/aufschnitt|scheiben|hauchfein|herta|gutfried/.test(nk))return true;
  const z=sizeOf(name);return !!z&&z.unit==='g'&&z.amt<=200&&!RAWCUT.test(nk)}
const VEG=/\b(vegan\w*|vegetarisch\w*|veggie|plant based|pflanzlich\w*)\b/,VEGW=/burger|patt(y|ies)|schnitzel|gyros|cevapcici|frikadelle|filet|nugget|wurst|salami|hack|schinken|leverkaese|streifen|geschnetzel/;
// Bei „Produkt, Sorte“ (z. B. „Gewürzquark 200 g, Kräuter“) entscheidet der Teil vor dem Komma
// Sammelgruppe anhand des Namens auf das eigene Produkt verfeinern: „Fisch“ + „Lachsfilet“ -> Lachs. Mehrere Treffer (Erbsen und Möhren) bleiben Gruppe
const FGR=['exoten','steinobst','obstkonserve','obst_sonst','mango','ananas','granatapfel','kirschen','pfirsich','pflaumen'],FGI=['fisch','tkfertig','lachs','thunfisch'],FGK=['kohl','dosengemuese','tkgemuese'];
// Mischungen und Verarbeitetes sind kein Obst zum Kochen
const OMIX=/(^|[^t])apfel|banane|birne|maracuja|hafer|quetsch|joghurt|saft|nektar|trunk|tomate|likoer|\bwein|sirup|riegel|schnitte|kuchen|chutney|\btee\b|smoothie|mus\b|mark\b|aufstrich|konfituere|marmelade|fruchtmix|sauce|papaya/;
const FEIN=[['maultaschen',/maultasch/,/supp|bruehe/,['fertiggericht','nudeln','tkfertig']],['tortellini',/tortell(ini|oni)/,/salat|sauce|sosse|auflauf|supp/,['fertiggericht','nudeln','tkfertig']],
 ['apfelmus',/apfel ?(mus|mark|pueree|brei)\b|apple ?sauce/,/mango|birne|banane|erdbeer|himbeer|pfirsich|aprikose|kirsch|heidelbeer|quetsch/,[...FGR,'apfel']],
 ['mango',/\bmangos?\b|mangow|mangost|mango ?(pulp|pueree)/,OMIX,FGR],['ananas',/ananas|pineapple/,OMIX,FGR],['granatapfel',/granat ?(apfel|aepfel)/,null,FGR],['kirschen',/kirsche|schattenmorell|\bcherries\b/,new RegExp(OMIX.source+'|paprika'),FGR],['pfirsich',/pfirsich|\bpeach/,OMIX,FGR],['pflaumen',/pflaume|zwetschge/,OMIX,FGR],
 ['fischstaebchen',/fisch ?staebchen|fish ?fingers?/,null,FGI],['thunfisch',/thunfisch|\btuna\b|\bthon\b/,/salat|aufstrich|creme/,FGI],['garnelen',/garnele|shrimp|crevette|scampi|gambas?\b|\bprawns?\b/,/salat/,FGI],['lachs',/lachs|\bsalmon\b|\bsaumon\b/,/seelachs|see lachs|lachsforelle|lachsersatz|alaska|salat|aufstrich|creme|kaviar|rogen/,FGI],
 ['erbsen',/\b(mark|jung|garten|feine|dosen|tk)?erbsen?\b|\bpeas\b/,/moehr|karott|mais|gemuese|supp|eintopf|kicher|schael|getrock|trocken|knusp|wasabi|geroest|snack|back|spargel|protein|carrot/,['bohnen','tkfertig',...FGK]],['tkgemuese',/erbsen?\b.*(moehr|karott)|(moehr|karott).*erbsen/,/supp|eintopf/,['bohnen']],['bohnen',/(gruene?|prinzess|brech|busch|schnitt|stangen) ?bohnen/,/eintopf|salat|supp|kern/,['dosengemuese','tkgemuese','tkfertig']],['spinat',/spinat/,/lasagn|pizza|knoedel|auflauf|nudel|ravioli|taschen|taler/,['tkgemuese','tkfertig']],
 ['broetchen',/broetchen|semmeln?\b|\bbagels?\b/,/knoedel|wuerfel|chips|toast/,['brot','trockenobst']],['toast',/toast|sandwich/,/broetchen|belegt|tortilla/,['brot']],['knaecke',/knaecke|zwieback|crispbread/,null,['brot','couscous']],['baguette',/ciabatta|baguette/,/chips|belegt/,['brot']],['wraps',/\bwraps?\b|tortilla/,/chips/,['brot']],
 ['algen',/\bnori\b|wakame|seetang|algen/,/salat|snack|chips/,['fisch']],['feinkostsalat',/salat/,null,['fisch']],['frischkaese',/mascarpone/,null,['gouda']],['blauschimmel',/gorgonzola|blau ?schimmel|edelpilz|roquefort|stilton|cambozola|bavaria blu|\bbleu\b/,/pasta|penne|pizza|sauce|sosse|gnocchi|dressing|schmelz|tort|spinat/,['gouda','camembert']],['halloumi',/halloumi|grill ?kaese/,/burger|wrap|bowl/,['gouda']],['ricotta',/ricotta/,/tort|ravioli|cannelloni|gnocchi|pasta|sauce|sosse|pesto/,['gouda','frischkaese']],['tortellini',/tortell(ini|oni)/,/salat|sauce/,['gouda']],['harzer',/harzer|handkaese/,null,['gouda']],['oliven',/silber ?zwiebel|perl ?zwiebel/,null,['zwiebel']],['kaffee',/espresso|cappuccino|latte macch|nescafe|cafe latte/,null,['milch']],['nudeln',/spaghetti|penne|fusilli|spiralen|spirelli|rigatoni/,/sauce|salat/,['couscous']],['haehnchenteile',/nugget|wings?\b|schenkel|keule|(^|[^e])fluegel/,null,['haehnchen']],
 ['sauerkraut',/sauerkraut|\bwein ?kraut/,/supp|eintopf|saft|salat/,FGK],['rotkohl',/rot ?(kohl|kraut)|blau ?kraut/,/salat/,FGK],['rosenkohl',/rosenkohl/,/pfanne|auflauf/,FGK],
 ['polenta',/polenta|mais ?griess/,null,['mehl','couscous','mais']],['griess',/griess|semolina/,/brei|pudding|kloess|noc?kerl|supp|traum|dessert/,['mehl','couscous']]];
const fein=(id,name)=>{if(!id||!name)return id;const n=nameKey(name),T=FEIN.filter(([,re,no,von])=>von.includes(id)&&re.test(n)&&!(no&&no.test(n)));return T.length===1?T[0][0]:id};
function matchInfo(name){const m=matchInfo0(name);if(m.id&&!m.learned)m.id=fein(m.id,bonExpand(name,ABBR));return m}
function matchInfo0(name){
  const L=learnedOf(name);if(L)return{id:L.ing||null,score:L.ing?1:0,learned:true,loc:L.loc};
  const parts=String(name).split(','),m=matchCore(name);
  if(parts.length>1&&parts[0].trim()){const h=matchCore(parts[0]);
    if(h.id&&h.score>=.75&&h.id!=='nonfood'&&(!m.id||FLAVH.has(m.id)||m.score<h.score))return h}
  return m}
function matchCore(name){
  const cut=String(name).replace(NEG,' ').trim();if(cut)name=cut;
  if(/\d\s?WL\b/.test(name))return{id:'nonfood',score:1};                    // „80WL“ = Waschladungen
  const br=bonBrand(name);name=bonExpand(name,ABBR);
  const nk=nameKey(name);if(NFW.test(nk))return{id:'nonfood',score:1};
  const pr=bonProtein(nk,sizeOf(name));if(pr)return{id:pr,score:1};
  const bo=BONR.find(([re,,no])=>re.test(nk)&&!(no&&no.test(nk)));if(bo)return{id:bo[1],score:1};
  const m=matchCore1(name,nk);
  // Marke zählt, wenn sonst nichts sicher erkannt ist oder nur eine Sorte danebensteht („Almigh. Marille“)
  if(br&&(!m.id||m.score<.75||(m.id!==br.id&&br.i===0&&BFLAV.has(m.id)&&!BFLAV.has(br.id)&&!(br.id==='nonfood'))))return{id:br.id,score:br.id==='nonfood'?1:.9};
  return m}
const BFLAV=new Set(['beeren','steinobst','kirschen','pfirsich','pflaumen','mango','ananas','granatapfel','apfel','birne','banane','orange','zitrone','exoten','obst_sonst','kraeuter','gewuerz']);
function matchCore1(name,nk){
  const hd=HEAD.find(([re,,no])=>re.test(nk)&&!(no&&no.test(nk)));if(hd)return{id:hd[1],score:1};
  if(coldCut(nk,name))return{id:'aufschnitt',score:1};
  const m=matchRaw(name);if(VEG.test(nk)&&!/tafel|schoko|spaghetti|pizza|lasagne|suppe|eintopf|salat/.test(nk)&&(VEGW.test(nk)||m.id&&['fleisch','fisch'].includes(catOf(m.id))))return{id:'fleischersatz',score:1};
  return m}
function matchRaw(name){
  name=String(name).replace(/\bgehackt\b|\bgeraspelt\b|\bgerieben\b|\bgemahlen\b/gi,' ');
  const T=toks(name),line=' '+nameKey(name)+' ',line0=' '+nameKey(name.split(',')[0])+' ';
  // Rang: frühere Wörter zuerst (auf dem Bon steht das Produkt vorn, Sorte/Geschmack dahinter), Abkürzungen zuletzt
  T.forEach((t,i)=>t.rank=(t.abbr?500:0)+(t.wi??i)*10+(t.hy||0)+i/100);
  // auch benachbarte Teile zusammen prüfen: „Hä.Brustf.“ -> haebrustf
  const cand=T.slice();for(let i=0;i<T.length-1;i++)cand.push({t:T[i].t+T[i+1].t,abbr:T[i].abbr||T[i+1].abbr,pair:[T[i].t,T[i+1].t],rank:Math.min(T[i].rank,T[i+1].rank)});
  let best=null,bs=0,alt=null;
  for(const c of Object.values(K))for(const a of c.al){
    let sc=0,rk=9999,tk=null,tw=-1,th=0;
    if(a.includes(' ')){if(line.includes(' '+a+' ')){sc=1;rk=-1;tk=a}}
    else for(const t of cand){const v=simTok(t,a);if(v>sc+1e-9||(Math.abs(v-sc)<1e-9&&v>0&&t.rank<rk)){sc=v;rk=t.rank;tk=t.t;tw=(t.wi??99)*100-(t.hy||0);th=t.hy||0}}
    if(sc<=0)continue;
    // Gleichstand im selben Wort: längerer Begriff (Rucola > Cola). Zwischen Wörtern: Verarbeitetes schlägt rohes Obst/Gemüse (Baguette > Knoblauch), dann frühere Wortstelle
    const raw=RAW.has(c.cat)?1:0;
    // Getränk/Öl als Grundwort gewinnt auch hinten: „Haselnuss Likör“, „Appenzeller Bier“ – aber nicht als Beigabe („Thunfisch in Öl“)
    // nur als Grundwort seines Worts (nicht „Saft-Kochschinken“) und nicht hinter dem Komma (Sorte: „Fruchtgummi, Saft Goldbären“)
    const hl=HL.has(c.id)&&th===0&&line0.includes(' '+tk+' ')&&!new RegExp(' (in|im|mit|auf|aus|an|und) ([a-z]+ )?'+tk+' ').test(line)?1:0;
    // Fleisch: Tierart vor allgemeinem Stück („Rinder Entrecôte-Braten“ bleibt Rind)
    const meat=best&&c.cat==='fleisch'&&best.cat==='fleisch'&&tw!==best.tw&&(GENCUT.has(a)||GENCUT.has(best.a));
    const better=!best||sc>bs+1e-9||(Math.abs(sc-bs)<1e-9&&(rk===best.rk?a.length>best.len:meat?tw<best.tw:(hl!==best.hl?hl>best.hl:(raw<best.raw||(raw===best.raw&&rk<best.rk)))));
    if(better){bs=sc;best={id:c.id,len:a.length,rk,raw,tk,hl,cat:c.cat,tw,a}}
    if(!FLAV.has(c.id)&&(!alt||sc>alt.sc+1e-9))alt={id:c.id,len:a.length,rk,raw,sc,tk};
  }
  // Geschmacksrichtung (Kräuter, Erdbeere, Paprika …) verliert gegen ein klares Grundwort: „Speisequark Kräuter“ ist Quark
  if(best&&FLAV.has(best.id)&&alt&&alt.sc>=.85&&alt.sc>=bs-.1&&alt.tk!==best.tk&&!(best.tk&&alt.tk&&(best.tk.includes(alt.tk)||alt.tk.includes(best.tk)))){best=alt;bs=alt.sc}
  bs=Math.min(bs,1);
  return{id:bs>=.5&&best?best.id:null,score:bs};
}
const match=name=>{const m=matchInfo(name);return m.score>=.75?m.id:null};

// Unbekanntes über Open Food Facts nachschlagen (nur online, als Vorschlag)
async function offGuess(name){
  const q=nameKey(String(name).replace(/\d+([.,]\d+)?\s*(g|kg|ml|l|st)\b/gi,' ')).split(' ').filter(w=>w.length>2).slice(0,4).join(' ');
  if(!q)return null;
  const ctl=new AbortController();const tm=setTimeout(()=>ctl.abort(),7000);
  try{
    const r=await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&json=1&page_size=5&fields=product_name,product_name_de,categories_tags&search_terms='+encodeURIComponent(q),{signal:ctl.signal});
    const j=await r.json();let best=null;
    for(const p of (j.products||[])){
      const txt=[(p.categories_tags||[]).join(' ').replace(/[a-z]{2}:/g,' ').replace(/-/g,' '),p.product_name_de||'',p.product_name||''].join(' ');
      const m=matchInfo(txt);if(m.id&&(!best||m.score>best.score))best=m;
    }
    return best&&best.score>=.75?best.id:null;
  }catch(e){return null}finally{clearTimeout(tm)}
}

// ================= Status-Ampel =================
const expCls=d=>d>=999?'none':d<=1?'red':d<=3?'orange':'green';
const fillR=it=>it.amt0>0?Math.max(0,Math.min(1,it.amt/it.amt0)):1;
const fillCls=r=>r<.2?'red':r<.5?'orange':'green';
// Gewürzte/gesüßte Varianten (Kräuterquark, Fruchtjoghurt, Kräuterbutter, mariniertes Fleisch …) zählen nicht als neutrale Zutat.
// Sie springen nur ein, wenn sie zum Gericht passen (herzhaft bzw. süß) – oder wenn man sie in der Bearbeitung freigibt.
const VAR_BASE=new Set(['quark','joghurt','frischkaese','butter','milch','sahne','schmand','haehnchen','pute','schwein','rind','hack','harzer']);
const VAR_H=/kraeuter|krauter|knoblauch|schnittlauch|paprika|chili|pfeffer|zwiebel|tomate|curry|meerrettich|gewuerz|zaziki|tzatziki|sour cream|mariniert|\bbbq\b|barbecue|grill|trueffel|provence|senf|gyros|teriyaki|kebab|doener|tandoori|lauch|bärlauch|baerlauch|oliven|basilikum|dill|rucola|pesto|salsa|jalapeno|peperoni/;
const VAR_S=/frucht|erdbeer|himbeer|kirsch|pfirsich|vanille|schoko|stracciatella|karamell|caramel|banane|mango|maracuja|aprikose|heidelbeer|blaubeer|kokos|haselnuss|\bnuss|walnuss|kaffee|cappuccino|latte|cookie|keks|muesli|cerealien|zimt|bratapfel|amarena|waldfrucht|beere|apfel|birne|ananas|rhabarber|honig|kakao|zitrone|limette|pistazie|tiramisu|marzipan|sahnepudding|dessert|kinder/;
function varOf(name,ing){if(!VAR_BASE.has(ing))return null;const n=nameKey(String(name).replace(/\d+([.,]\d+)?\s*%/g,' '));
  if(ing==='milch'&&!/schoko|kakao|vanille|erdbeer|banane|kaffee|cappuccino|latte|drink|shake/.test(n))return null;
  const h=VAR_H.test(n),su=VAR_S.test(n);if(h&&su)return /honig ?senf|senf ?honig/.test(n)?'herzhaft':'suess';return h?'herzhaft':su?'suess':null}
// Verbrauchsdatum: rohes Fleisch, Fisch und Hack (und angebrochene Wurst/Fischdosen) zählen nach dem Datum nicht mehr als vorhanden, außer eingefroren.
// Alles andere hat ein Mindesthaltbarkeitsdatum: zählt weiter, aber mit Hinweis und ohne Vorrang
const VERBR=new Set(['hack','haehnchen','pute','schwein','rind','haehnchenteile','fleisch_sonst','fisch','lachs','garnelen','sushi']);
const isBad=i=>i.loc!=='tk'&&left(i.exp)<0&&(VERBR.has(i.ing)||(!!i.opened&&['fleisch','fisch'].includes(catOf(i.ing))));
const plain=i=>{if(i.var===undefined)i.var=varOf(i.name,i.ing);return (!i.var||i.cookOk)&&!isBad(i)};
// Einträge, aus denen eine Rezeptzutat genommen wird (S aus src); isOld: ohne Abgelaufenes reicht es nicht für need Gramm
const stockOf=S=>items.filter(i=>i.ing===S.id&&(S.vr?i.var===S.vr&&!i.cookOk&&!isBad(i):plain(i)));
const isOld=(S,need)=>{if(S.g<=0||S.inc)return false;const L=stockOf(S),o=L.filter(i=>left(i.exp)<0);return o.length>0&&L.reduce((a,i)=>a+(o.includes(i)?0:toG(i)),0)<need*.9};
const stockG=ing=>items.filter(i=>i.ing===ing&&plain(i)).reduce((s,i)=>s+toG(i),0);
const sweetR=r=>!!r&&(kindOf(r).has('s')||r.ings.some(x=>['zucker','honig','marmelade','nussnougat','schokolade','pudding','suessstoff'].includes(x.id)));
// Fehlt die Rezeptzutat, darf ein naher Ersatz einspringen (Brötchen statt Brot, Pute statt Hähnchen …)
const SUBST={brot:['broetchen','baguette','toast'],toast:['brot','broetchen'],haehnchen:['pute','haehnchenteile'],gouda:['parmesan'],
  kochschinken:['aufschnitt'],speck:['kochschinken'],nudeln:[],passiert:[],schmand:['sahne'],ricotta:['frischkaese'],joghurt:['quark'],quark:['joghurt'],tomate:[],salat:[],wuerstchen:['salami']};
function src(id,r){const g=stockG(id);if(g>0)return{id,g,sub:false};for(const s of SUBST[id]||[]){if(noSet().ids.has(s))continue;const h=stockG(s);if(h>0)return{id:s,g:h,sub:true}}
  if(r){const want=sweetR(r)?'suess':'herzhaft',V=items.filter(i=>i.ing===id&&i.var===want&&!i.cookOk&&!isBad(i));
    if(V.length)return{id,g:V.reduce((a,i)=>a+toG(i),0),sub:true,vr:want,vName:V[0].name}
    // Kräuter stecken schon im Kräuterquark/-frischkäse/-butter, den das Rezept ohnehin nimmt
    if(id==='kraeuter'){const it=items.find(i=>(plain(i),i.var==='herzhaft')&&/kraeuter|krauter|schnittlauch/.test(nameKey(i.name))&&r.ings.some(x=>x.id===i.ing));
      if(it)return{id,g:1e6,sub:true,inc:true,vName:it.name}}}
  return{id,g:0,sub:false}}
const soonest=ing=>Math.min(999,...items.filter(i=>i.ing===ing&&plain(i)).map(i=>left(i.exp)));
// Geöffnet: Haltbarkeit sinkt auf den Wert aus geoeffnet.js, das Produkt kommt in den Kühlschrank.
// Gibt die Info zurück, wenn sich etwas geändert hat, sonst null.
function markOpen(it){if(!it||it.opened||typeof openInfo!=='function')return null;const inf=openInfo(it);if(!inf)return null;
  it.opened=today();if(!it.exp||left(it.exp)>inf.days)it.exp=addDays(inf.days);if(it.loc!=='tk')it.loc='kuehl';return inf}
// Einzeln verschlossene Packungen (Dosen, Flaschen, Becher …): eine ganze zu verbrauchen öffnet die anderen nicht
const PACKU=new Set(['Pck','Dose','Glas','Becher','Flasche','Beutel']);
const boxed=it=>!it.opened&&(PACKU.has(it.unit)||(it.unit==='Stk'&&!['fleisch','fisch'].includes(catOf(it.ing))));
// Angebrochene Packung als eigenen Eintrag abspalten: closed volle bleiben zu, openG Gramm/ml sind in der offenen
function splitOpen(it,closed,openG){const pk=unitG(it.unit,it.ing),u=defUnit(it.ing),m=u==='g'||u==='ml',n0=it.amt0||it.amt,
  o={...it,id:uid(),amt:m?Math.round(openG):Math.round(openG/pk*1000)/1000,amt0:m?Math.round(pk):1,unit:m?u:it.unit};
  delete o.opened;delete o.ls;if(it.price!=null&&n0>0)o.price=Math.round(it.price/n0*100)/100;
  it.amt=closed;it.amt0=Math.max(closed,it.amt0||0);items.push(o);return o}
const openMsg=(it,inf)=>`${it.name} offen: ${leftTxt(left(it.exp))}`;
// Standard-Mindestmenge für „Immer im Haus“
function stapleDef(ing){const u=PIECE.has(ing)?'Stk':(K[ing]&&K[ing].unit)||'g';
  if(u==='l')return{ing,min:.5,unit:'l'};if(u==='kg')return{ing,min:.25,unit:'kg'};
  if(isCount(u))return{ing,min:u==='Stk'?2:1,unit:u};return{ing,min:Math.round(pw(ing)/4/10)*10||50,unit:'g'}}
// Eigene Einträge ohne Zutat im Katalog (Klopapier, Katzenfutter …): Steht so etwas im Vorrat, zählt das; sonst tippt man selbst auf „Da“ oder „Leer“
const stOwn=s=>!K[s.ing]&&!!s.name,stName=s=>s.name||(K[s.ing]?K[s.ing].name:s.ing);
function ownBought(name){const k=nameKey(name);for(const s of staples)if(stOwn(s)&&nameKey(s.name)===k){s.leer=false;s.inV=false}}
function stapleState(s){
  if(stOwn(s)){const k=nameKey(s.name),it=items.find(i=>nameKey(i.name)===k);if(it){s.inV=true;s.leer=false;return{cls:'green',txt:'noch '+fmtAmt(it.amt,it.unit),have:1}}
    return s.leer||s.inV?{cls:'red',txt:'leer',have:0}:{cls:'green',txt:'da',have:1}}
  const g=stockG(s.ing),have=fromG(g,s.unit,s.ing);
  if(g<=0)return{cls:'red',txt:'leer',have};
  if(have<s.min)return{cls:'orange',txt:'knapp – noch '+fmtAmt(have,s.unit),have};
  return{cls:'green',txt:'noch '+fmtAmt(have,s.unit),have};
}
function counts(){
  const c={expRed:0,expOrange:0,green:0,stRed:0,stOrange:0,stGreen:0};
  for(const i of items){if(catOf(i.ing)==='nonfood')continue;const x=expCls(left(i.exp));if(x==='red')c.expRed++;else if(x==='orange')c.expOrange++;else c.green++}
  for(const s of staples){const x=stapleState(s).cls;if(x==='red')c.stRed++;else if(x==='orange')c.stOrange++;else c.stGreen++}
  return c;
}

// ================= Dialoge, Hinweise =================
const XBTN='<div class="dxw"><button class="dx" data-close aria-label="Schließen"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>';
const openD=h=>{$('#toast').classList.add('hide');const D=$('#dlgIn');D.innerHTML=XBTN+h;D.oninput=null;
  // Speichern/Eintragen-Leiste nach oben holen und dort festhalten – kein Scrollen mehr nötig
  const last=D.lastElementChild,h2=D.querySelector('h2');
  if(last&&last.classList.contains('row')&&h2&&last!==h2){const pri=last.querySelector('.pri');
    if(pri){const bar=document.createElement('div');bar.className='topact';bar.appendChild(pri);h2.after(bar);
      if(!last.querySelector('button:not([data-close])'))last.remove();else{last.querySelectorAll('[data-close]').forEach(b=>b.remove());last.classList.add('botact')}}}
  $('#dlg').classList.remove('hide');D.scrollTop=0};
const closeD=()=>$('#dlg').classList.add('hide');

// ================= Vorschläge beim Tippen =================
// Erscheinen ab dem ersten Buchstaben, nie vorher. Liste steht direkt unter dem Feld.
// find(q) liefert [{v: Text fürs Feld, t: Anzeige, s: Zusatz, r: rechts, o: Objekt}], pick(Eintrag) wird nach dem Antippen aufgerufen.
function sugRank(q,name,al){const n=' '+name;let sc=n.startsWith(' '+q)?-6:0;
  for(const t of q.split(' ')){if(n.startsWith(' '+t))continue;if(n.includes(' '+t))sc+=3;else if(al&&(' '+al).includes(' '+t))sc+=5;else if(t.length>=3&&n.includes(t))sc+=8;else return null}
  return sc+name.length/60}
const sugTop=(L,q,key,n=8)=>{const out=[];for(const x of L){const[a,b,w]=key(x),k=sugRank(q,a,b);if(k!=null)out.push([k+(w||0),x])}return out.sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])};
let sugN=0;
function suggest(inp,find,pick,keep){
  const host=inp.closest('label')||inp.closest('.addrow')||inp,box=document.createElement('div');let L=[],cur=-1,quiet=false;
  box.className='sug hide';box.id='sug'+(++sugN);box.setAttribute('role','listbox');host.after(box);
  inp.removeAttribute('list');inp.autocomplete='off';inp.setAttribute('role','combobox');inp.setAttribute('aria-controls',box.id);inp.setAttribute('aria-expanded','false');
  const hide=()=>{box.classList.add('hide');inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant');cur=-1};
  const take=i=>{const x=L[i];if(!x)return;hide();quiet=true;inp.value=keep===false?'':x.v;inp.dispatchEvent(new Event('input',{bubbles:true}));quiet=false;if(pick)pick(x)};
  inp.addEventListener('input',()=>{if(quiet)return;const q=nq(inp.value);if(!q){hide();return}
    L=find(q);cur=-1;if(!L.length){hide();return}
    box.innerHTML=L.map((x,i)=>`<button type="button" class="sugi" role="option" id="${box.id}-${i}" data-i="${i}" aria-selected="false">${x.i||''}<span class="sgt">${esc(x.t||x.v)}${x.s?`<small>${esc(x.s)}</small>`:''}</span>${x.r?`<b>${esc(x.r)}</b>`:''}</button>`).join('');
    box.classList.remove('hide');box.scrollTop=0;inp.setAttribute('aria-expanded','true')});
  box.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b){e.preventDefault();take(+b.dataset.i)}});
  inp.addEventListener('keydown',e=>{if(box.classList.contains('hide'))return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;[...box.children].forEach((b,i)=>b.setAttribute('aria-selected',i===cur));box.children[cur].scrollIntoView({block:'nearest'});inp.setAttribute('aria-activedescendant',box.children[cur].id)}
    else if(e.key==='Enter'&&cur>=0){e.preventDefault();e.stopImmediatePropagation();take(cur)}
    else if(e.key==='Escape'){e.stopPropagation();hide()}else if(e.key==='Enter')hide()},true);
  inp.addEventListener('blur',()=>setTimeout(()=>{if(!box.contains(document.activeElement))hide()},250));
}
const sugFood=(list,sub)=>q=>sugTop(list,q,k=>[k.nq||(k.nq=nq(k.name)),k.als||(k.als=k.al.join(' '))]).map(k=>({v:k.name,s:sub?sub(k):'',o:k}));

// ================= Angebote & Wochenplan =================
// Angebote nur aus selbst eingelesenen Prospekten (bleiben auf dem Gerät); kein Abruf aus dem Netz
const MARKETS=['Netto','Lidl','Aldi Süd','REWE','Edeka','Kaufland','Penny'];
localStorage.removeItem('kk-offers-feed');
let scanned=load('kk-offers-scan',[]),plan=load('kk-plan',null);
const eur=v=>v==null?'':v.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
// Ersparnis: echter Streichpreis/Rabatt aus dem Prospekt, sonst Schätzung ggü. üblichem Normalpreis (€/kg bzw. €/Stück)
const REF_KG={hack:10.98,fisch:18.99,haehnchen:11.3,haehnchenteile:5.5,schwein:5.99,wuerstchen:6.65,pute:13.9,rind:17.9,apfel:3.49,orange:2.49,birne:3.29,banane:1.69,trauben:5.98,brot:4.2,erdnussbutter:13.9};
const REF_ST={kiwi:0.45,avocado:1.79,broetchen:0.33,croissant:0.49};
function saving(o){if(o.alt&&o.alt>o.preis)return{p:o.rabatt||Math.round((1-o.preis/o.alt)*100),alt:o.alt,real:true};
  if(o.rabatt)return{p:o.rabatt,real:true};
  let ref=null,cur=null;if(o.kg&&REF_KG[o.ing]){ref=REF_KG[o.ing];cur=o.kg}
  else{const n=(String(o.menge).match(/^(\d+)\s*Stk/)||[])[1];if(n&&REF_ST[o.ing]){ref=REF_ST[o.ing]*(+n);cur=o.preis}}
  if(!ref)return null;const p=Math.round((1-cur/ref)*100);return p>=5?{p,real:false}:null}
const savTag=o=>{const v=saving(o);return v?`<span class="sv${v.real?'':' est'}" title="${v.real?'laut Prospekt':'geschätzt ggü. üblichem Preis'}">${v.real?'':'ca. '}−${v.p} %</span>`:''};
const dDE=iso=>pd(iso).toLocaleDateString('de-DE',{day:'numeric',month:'numeric'});
function activeOffers(){const t=today(),out=[];
  // Jedes Angebot kann eigene Gültigkeit haben (z. B. schon die nächste Woche); Zutat notfalls aus dem Namen
  for(const o of scanned)if(!o.bis||o.bis>=t)out.push({...o,ing:fein(o.ing,o.name),src:'scan'});
  return out.filter(o=>!o.ing||catOf(o.ing)!=='nonfood')}
// günstigstes Angebot je Zutat, das am Tag d gilt
function offerMap(d=today()){const m={};for(const o of activeOffers()){if(!o.ing||(o.von&&o.von>d)||(o.bis&&o.bis<d))continue;const s=src(o.ing).id||o.ing;
  for(const k of new Set([o.ing,s])){const c=m[k];if(!c||(o.kg&&(!c.kg||o.kg<c.kg)))m[k]=o}}return m}
// ---- Wochenplan ----
const MAINP=['hack','haehnchen','haehnchenteile','pute','rind','schwein','fisch','lachs','thunfisch','garnelen','fischstaebchen','maultaschen','wuerstchen','speck','kochschinken','tofu','eier','linsen','kichererbsen','kidney','feta','gouda','mozzarella'];
const isMeal=r=>r.kinds?(r.kinds.includes('w')&&!r.kinds.startsWith('f')):!BREAKFAST_R.has(r.name)&&!/pudding|bananenbrot|obstsalat|bowl|porridge|joghurt mit|müsli|kaiserschmarrn|milchreis|pfannkuchen|pancake|bruschetta|krautsalat|tomaten-gurken|tomate-mozzarella|käsebrot|brotzeit/i.test(r.name);
function planScore(r,vs,om,used){let sc=0;const req=r.ings.filter(x=>!x.opt),why={st:[],of:[]};
  for(const x of req){const s=src(x.id),id=s.id||x.id,have=vs[id]||0,need=gx(x,planP()/r.srv);
    if(have>=need*0.6){sc+=2;const urg=items.find(i=>i.ing===id&&left(i.exp)<=3&&left(i.exp)>=0);if(urg){sc+=4;why.st.push(K[id].name)}}
    else if(om[x.id]||om[id]){const o=om[x.id]||om[id],v=saving(o);sc+=2.5+(v?Math.min(v.p,50)/25:0);why.of.push(o)}
    else sc-=2.2}
  if(r.min<=30)sc+=0.6;sc+=rateAdj(r)/30;
  const tg=tasteOf(r);sc+=(why.st.length?Math.max(0,tg):tg)/5; // Geschmack; Abneigung zählt nicht, wenn das Rezept etwas vor dem Ablaufen rettet
  const pm=perMeal();if(pm){const c=rPrice(r).e;if(c>pm)sc-=3+(c-pm)/pm*6;sc+=nutriFit(r)*2.2;why.cost=c}
  const mp=req.map(x=>x.id).find(i=>MAINP.includes(i));if(mp&&used.p[mp])sc-=3*used.p[mp];
  const b=BASES.find(x=>x[2](r));if(b&&used.b[b[0]])sc-=1.5*used.b[b[0]];
  return{sc,why}}
const planP=()=>(plan&&plan.port)||portions;
function buildPlan(start,n,keep,avoid){
  const vs={};for(const i of items)if(i.ing&&!isBad(i))vs[i.ing]=(vs[i.ing]||0)+toG(i);
  const C=R.map(viewR).filter(Boolean).filter(isMeal),used={p:{},b:{}},days=[],taken=new Set(avoid?[avoid]:[]);
  const take=r=>{taken.add(r.id);for(const x of r.ings){const id=src(x.id).id||x.id;if(vs[id])vs[id]=Math.max(0,vs[id]-gx(x,planP()/r.srv))}
    const mp=r.ings.filter(x=>!x.opt).map(x=>x.id).find(i=>MAINP.includes(i));if(mp)used.p[mp]=(used.p[mp]||0)+1;const b=BASES.find(x=>x[2](r));if(b)used.b[b[0]]=(used.b[b[0]]||0)+1};
  for(let i=0;i<n;i++){const d=shiftD(start,i),k=keep&&keep[d];
    if(k){const r=R.find(x=>x.id===k);if(r){take(viewR(r)||r);days.push({d,rid:k,lock:true});continue}}
    const om=offerMap(d);let best=null;for(const r of C){if(taken.has(r.id))continue;const s=planScore(r,vs,om,used).sc+Math.random()*1.2;if(!best||s>best.s)best={r,s}}
    if(!best)break;take(best.r);days.push({d,rid:best.r.id})}
  return days}
const savePlan=()=>{store('kk-plan',plan);autoBackup()};
// Plan (und gelernter Geschmack) vor dem Neuerzeugen festhalten – snapshot() kennt beides nicht
const planSnap=()=>{const p=clone(plan),t=clone(taste);return()=>{plan=p;taste=t;tasteC=null;store('kk-taste',taste);savePlan();renderPlan()}};
// Neuer Zeitraum: aktuelle Portionszahl; neu mischen: die im Plan eingestellte
function makePlan(start,n){const keep={},undo=planSnap(),mix=!!plan&&plan.start===start;if(mix)for(const x of plan.days)if(x.lock)keep[x.d]=x.rid;
  plan={start,n,port:mix?planP():portions,days:[],made:today()};plan.days=buildPlan(start,n,keep);savePlan();renderPlan();toast(mix?'Plan neu gemischt':'Neuer Plan ab '+wd(start),undo)}
function swapDay(d){const keep={},undo=planSnap();for(const x of plan.days)if(x.d!==d)keep[x.d]=x.rid;
  const old=plan.days.find(x=>x.d===d).rid;tasteEv(old,'s');const nd=buildPlan(plan.start,plan.n,keep,old);      // das bisherige Rezept ist ausgeschlossen
  plan.days=nd.map(x=>({...x,lock:(plan.days.find(y=>y.d===x.d)||{}).lock&&x.d!==d}));savePlan();renderPlan();toast(wd(d)+': anderes Rezept',undo)}
function planPort(n){n=Math.max(1,Math.min(12,n));if(!plan||n===plan.port)return;plan.port=n;savePlan();renderPlan()}
// Plan auf die Liste: alte Plan-Mengen ersetzen. Selbst Eingetragenes, Rezeptmengen und Abgehaktes bleiben
function planToShop(){const undo=snapshot(),N=planNeeds(true),old=new Map(),fix=new Map();let neu=0,chg=0,rm=0;
  for(const s of shop){if(s.done)continue;const q=s.q||{};
    if(s.fix){if(q.plan||Object.keys(q).some(k=>k!=='hand'))fix.set(s.id,s.fix);
      else if(N.some(x=>x.id===s.ing||nameKey(K[x.id].name)===nameKey(s.name))){s.q={hand:s.fix};s.m=true;delete s.fix}} // eigene Menge + Bedarf des Plans
    if(q.plan){old.set(s.id,JSON.stringify(q.plan));s.q={...q};delete s.q.plan;if(s.fix)s.m=true}}
  addShop(N.map(x=>({name:K[x.id].name,ing:x.id,q:buyG(x.id,x.g),src:'plan'})));
  shop=shop.filter(s=>{if(fix.has(s.id))s.fix=fix.get(s.id);const p=!s.done&&s.q&&s.q.plan;
    if(p){if(!old.has(s.id))neu++;else if(old.get(s.id)!==JSON.stringify(p))chg++;return true}
    if(!old.has(s.id))return true;if(Object.keys(s.q).length)return true;delete s.q;if(s.m)return true;rm++;return false});
  save();renderShop();const T=[neu&&neu+' auf die Liste',chg&&chg+' geändert',rm&&rm+' entfernt'].filter(Boolean);
  toast(T.length?T.join(' · '):'Steht schon alles auf der Liste',T.length?undo:null)}
// Was für den Plan fehlt (Vorrat wird der Reihe nach verbraucht) – mit günstigstem Angebot
// onList: was Rezepte auf der Einkaufsliste schon aus dem Vorrat nehmen, steht dem Plan nicht mehr zur Verfügung
function planNeeds(onList){if(!plan)return[];const vs={},need={},am={};for(const i of items)if(i.ing&&!isBad(i))vs[i.ing]=(vs[i.ing]||0)+toG(i);
  if(onList){const{need:N,got}=listNeeds('plan');for(const id in N)vs[id]=Math.max(0,(vs[id]||0)-Math.max(0,N[id]-(got[id]||0)))}
  for(const x of plan.days){const r0=R.find(r=>r.id===x.rid);if(!r0)continue;const r=viewR(r0)||r0;
    for(const z of r.ings){if(z.opt)continue;const id=src(z.id).id||z.id,g=gx(z,plan.port/r.srv),h=vs[id]||0;
      if(h>=g){vs[id]=h-g;continue}vs[id]=0;need[z.id]=(need[z.id]||0)+(g-h);am[z.id]=am[z.id]||x.d}}
  const om={};return Object.entries(need).map(([id,g])=>({id,g,o:(om[am[id]]=om[am[id]]||offerMap(am[id]))[id]})).sort((a,b)=>(a.o?a.o.markt:'zzz').localeCompare(b.o?b.o.markt:'zzz')||K[a.id].name.localeCompare(K[b.id].name,'de'))}
const nextMon=()=>{const d=pd(today()),w=(d.getDay()+6)%7;d.setDate(d.getDate()+(7-w));return ds(d)};

function renderPlan(){
  const el=$('#plBody');if(!el)return;const has=!!(plan&&plan.days&&plan.days.length),needs=has?planNeeds():[];
  const ae=el.contains(document.activeElement)?document.activeElement:null,af=ae&&(ae.id?'#'+ae.id:ae.dataset.lk?`[data-lk="${ae.dataset.lk}"]`:ae.dataset.sw?`[data-sw="${ae.dataset.sw}"]`:'');
  const wk=!has?-1:plan.start===today()?0:plan.start===nextMon()?1:-1;
  const pm=perMeal(),lim=pm&&has?pm*plan.days.length*plan.port:0,per=budget&&budget.per==='monat'?'Monat':'Woche';const bd=has&&plan.start>today()?plan.start:today();let cost=0,buy=0;
  if(has)for(const x of plan.days){const r0=R.find(r=>r.id===x.rid);if(r0)cost+=rPrice(viewR(r0)||r0,bd).e*plan.port}for(const n of needs)buy+=n.g*(ofFor(n.id,bd)||ppg(n.id)).e;
  const day=x=>{const r0=R.find(r=>r.id===x.rid);if(!r0)return'';const r=viewR(r0)||r0,e=evalR(r,plan.port),om=offerMap(x.d);
    const of=[...new Set(r.ings.filter(z=>!z.opt&&om[z.id]).map(z=>om[z.id]))].slice(0,2);
    const urg=r.ings.filter(z=>items.some(i=>i.ing===(src(z.id).id||z.id)&&left(i.exp)<=3&&left(i.exp)>=0)).map(z=>K[z.id].name).slice(0,2);
    return`<div class="pd${x.d===today()?' tdy':''}"><div class="pdh"><span class="pdd">${esc(pd(x.d).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'}))}</span>
        <button class="pdl" data-lk="${x.d}" aria-pressed="${!!x.lock}" title="Behalten">${x.lock?'Fest':'Behalten'}</button><button class="sec mini" data-sw="${x.d}" aria-label="Anderes Rezept">↻</button></div>
        <button class="pdr" data-r="${r.id}"><b>${esc(r.name)}</b><small>${r.min} Min. · ${e.kcal} kcal/Port. · ≈ ${eur(rPrice(r,bd).e)} p. P.${dietTag(r)}</small>
        ${urg.length?`<span class="pt st">rettet ${esc(urg.join(', '))}</span>`:''}${of.map(o=>`<span class="pt of">${esc(o.markt)}: ${esc(K[o.ing]?K[o.ing].name:o.name)} ${eur(o.preis)}${o.menge?' / '+esc(o.menge):''}${saving(o)?' · '+(saving(o).real?'':'ca. ')+'−'+saving(o).p+' %':''}</span>`).join('')}
        ${e.miss.length?`<span class="pt ms">fehlt: ${esc(e.miss.map(z=>K[z.id].name).join(', '))}</span>`:''}</button></div>`};
  el.innerHTML=`<div class="seg2" id="aWk" role="group" aria-label="Zeitraum"><button id="aW0" data-wk="0" aria-pressed="${wk===0}">ab heute</button><button id="aW1" data-wk="1" aria-pressed="${wk===1}">nächste Woche</button></div>
    ${has?`${wk<0?`<p class="note">Plan vom ${dDE(plan.start)}–${dDE(shiftD(plan.start,plan.n-1))}</p>`:''}<div class="plrow"><div class="stepper" role="group" aria-label="Portionen im Plan">${icon('users','sm')}<button class="sec" id="aPm" aria-label="weniger Portionen" ${plan.port<2?'disabled':''}>−</button><b>${plan.port}</b><button class="sec" id="aPp" aria-label="mehr Portionen" ${plan.port>11?'disabled':''}>+</button></div><button class="sec mini" id="aRe">Neu mischen</button></div>`:''}
    <div class="plst"><div><b>${has?'≈ '+eur(cost):'–'}</b><span>Kosten</span></div><div><b class="${lim&&buy>lim?'t-red':''}">${has?'≈ '+eur(buy):'–'}</b><span>noch einkaufen</span></div>
      <button id="aBud" aria-label="Budget ${budget?'ändern':'festlegen'}"><b class="${budget?'':'no'}">${budget?eur(lim||budget.amt)+' '+icon('edit'):'festlegen'}</b><span>Budget${budget?lim&&Math.abs(lim-budget.amt)>.005?` · ${eur(budget.amt)}/${per}`:' / '+per:''}</span></button></div>
    ${needs.length?`<button class="pri" id="aShop">${icon('cart','sm')} Auf die Liste</button>`:''}
    ${has?`<div class="pl">${plan.days.map(day).join('')}</div><h3>Dafür einkaufen</h3>
    ${needs.length?`<div class="nd">${needs.map(n=>`<div class="ndr"><span>${esc(K[n.id].name)} <span class="mute">~${esc(fmtAmt(roundU(fromG(n.g,defUnit(n.id),n.id),defUnit(n.id)),defUnit(n.id)))}</span></span>${n.o?`<span class="ndo mk-${n.o.markt.toLowerCase()}">${esc(n.o.markt)} ${eur(n.o.preis)} ${savTag(n.o)}<small>${esc(n.o.menge||'')}</small></span>`:''}</div>`).join('')}</div>`:'<p class="note">Alles für den Plan ist schon im Vorrat.</p>'}`
      :'<div class="empty">Noch kein Plan. Oben Zeitraum wählen.</div>'}`;
  $$('#aWk [data-wk]').forEach(b=>b.onclick=()=>{if(+b.dataset.wk!==wk)makePlan(b.dataset.wk==='1'?nextMon():today(),7)});
  $('#aBud').onclick=()=>budgetDlg();
  if(has){$('#aRe').onclick=()=>makePlan(plan.start,plan.n);$('#aPm').onclick=()=>planPort(plan.port-1);$('#aPp').onclick=()=>planPort(plan.port+1)}
  if($('#aShop'))$('#aShop').onclick=planToShop;
  $$('#plBody [data-sw]').forEach(b=>b.onclick=()=>swapDay(b.dataset.sw));
  $$('#plBody [data-lk]').forEach(b=>b.onclick=()=>{const x=plan.days.find(y=>y.d===b.dataset.lk);x.lock=!x.lock;savePlan();renderPlan()});
  $$('#plBody .pdr').forEach(b=>b.onclick=()=>openR(b.dataset.r,plan.port));
  const fe=af&&el.querySelector(af);if(fe)fe.focus({preventScroll:true})}
function renderAngebote(){
  const el=$('#aBody');if(!el)return;const all=activeOffers(),mkOf=o=>o.src==='scan'&&!MARKETS.includes(o.markt)?'Gescannt':o.markt;


  // Laden wählen → alle Angebote dieses Ladens, nach Bereich sortiert, mit „auf die Liste“
  const cnt={};for(const o of all){const m=mkOf(o);cnt[m]=(cnt[m]||0)+1}
  const shops=[...MARKETS,'Gescannt'].filter(m=>m!=='Gescannt'||cnt[m]);if(!aSel||!cnt[aSel])aSel=shops.find(m=>cnt[m])||'';
  const SL=all.filter(o=>mkOf(o)===aSel);
  const onL=o=>shop.some(s=>!s.done&&((o.ing&&(s.ing||match(s.name))===o.ing)||nameKey(s.name)===nameKey(o.name)));
  const need=o=>o.ing&&(shop.some(s=>!s.done&&(s.ing||match(s.name))===o.ing)||staples.some(st=>st.ing===o.ing&&stapleState(st).cls!=='green'));
  const G={};for(const o of SL){const g=spGrp(o.ing);(G[g]=G[g]||[]).push(o)}
  const row=o=>`<div class="ao${need(o)?' need':''}"><span class="aon">${esc(o.name)} ${savTag(o)}<small>${esc(o.menge||'')}${o.kg?' · '+eur(o.kg)+(/\d\s*-?\s*(m?l|liter)\b/i.test(o.menge||'')||catOf(o.ing)==='getraenke'?'/l':'/kg'):''}${o.info?' · '+esc(o.info):''}${o.von>today()?' · <b>ab '+esc(wd(o.von))+'</b>':''}${need(o)?' · <b class="t-green">brauchst du</b>':''}</small></span><b class="apr">${eur(o.preis)}${saving(o)&&saving(o).alt?`<s>${eur(saving(o).alt)}</s>`:''}</b>${onL(o)?`<span class="aonl" title="Steht auf der Einkaufsliste">${icon('check','sm')}</span>`:`<button class="sec mini aadd" data-aa="${esc(o.name)}" aria-label="${esc(o.name)} auf die Einkaufsliste">+</button>`}${o.src==='scan'?`<button class="sec mini" data-ax="${o.id}" aria-label="Löschen">×</button>`:''}</div>`;
  $('#aShops').innerHTML=shops.map(m=>`<button class="ashop mk-${m.toLowerCase().replace(/\W+/g,'')}" data-as="${esc(m)}" aria-pressed="${m===aSel}" ${cnt[m]?'':'disabled'}><b>${esc(m)}</b><small>${cnt[m]?cnt[m]+' Angebote':'keine'}</small></button>`).join('');
  el.innerHTML=`${aSel?SPG.filter(([k])=>G[k]).map(([k,n])=>`<h4 class="grp">${esc(k==='rest'?'Sonstiges':n)} <span>${G[k].length}</span></h4>${G[k].sort((a,b)=>(need(b)-need(a))||((saving(b)||{p:0}).p-(saving(a)||{p:0}).p)||a.name.localeCompare(b.name,'de')).map(row).join('')}`).join('')
      :'<p class="note">Noch kein Prospekt eingelesen.</p>'}`;
  $$('#aShops [data-as]').forEach(b=>b.onclick=()=>{aSel=b.dataset.as;store('kk-offers-store',aSel);autoBackup();renderAngebote();const x=$('#aShops [aria-pressed=true]');if(x)x.focus({preventScroll:true})});
  $$('#aBody [data-aa]').forEach(b=>b.onclick=()=>{const o=SL.find(x=>x.name===b.dataset.aa);if(!o)return;const n=addShop([{name:o.ing&&K[o.ing]?K[o.ing].name:o.name,ing:o.ing||null}]);
    toast(n?`${o.ing&&K[o.ing]?K[o.ing].name:o.name} auf die Liste (${o.markt} ${eur(o.preis)})`:'Steht schon auf der Liste');renderAngebote()});
  $$('#aBody [data-ax]').forEach(b=>b.onclick=()=>{scanned=scanned.filter(o=>o.id!==b.dataset.ax);store('kk-offers-scan',scanned);renderAngebote();renderPlan()});
}
let aSel=load('kk-offers-store','Netto');
// ---- Prospekt scannen (Foto, PDF oder kopierter Text) ----
function parseOffers(t){const out=[],seen=new Set(),PR=/(\d{1,3})[,.](\d{2}|-)(?!\d)/g;
  for(let l of String(t).split(/\n+/)){l=l.replace(/\s+/g,' ').trim();if(l.length<5)continue;
    const ps=[...l.matchAll(PR)];if(!ps.length)continue;
    const val=m=>parseFloat(m[1]+'.'+(m[2]==='-'?'00':m[2]));
    let name=l.slice(0,ps[0].index).replace(/(statt|uvp|bisher|vorher|nur|je|pro|für|ab|aktion)\s*$/i,'');
    name=name.replace(/[-–−]?\s*\d{1,2}\s*%/g,'').replace(/[*•·:€]+/g,' ').replace(/\s+(je|pro|nur|für|ab)(\s+(kg|stück|stk|packung|100 ?g))?\s*$/i,'').replace(/\s+/g,' ').trim();
    if(!/[A-Za-zÄÖÜäöüß]{3}/.test(name))continue;
    let preis=val(ps[0]),alt=null;
    const om=l.match(/(?:statt|uvp|bisher|vorher|regulär|normalpreis)\s*:?\s*(\d{1,3})[,.](\d{2}|-)/i);
    if(om)alt=parseFloat(om[1]+'.'+(om[2]==='-'?'00':om[2]));
    const others=ps.map(val).filter(v=>v!==alt);
    if(others.length)preis=Math.min(...others);
    if(!alt&&ps.length>=2){const mx=Math.max(...ps.map(val));if(mx>preis&&mx<=preis*3)alt=mx}
    const pc=l.match(/[-–−]\s?(\d{1,2})\s?%/);let rabatt=pc?+pc[1]:null;
    if(alt&&!rabatt)rabatt=Math.round((1-preis/alt)*100);
    if(alt&&alt<=preis){alt=null;rabatt=pc?+pc[1]:null}
    if(preis<=0||preis>200||SKIP.test(norm(name)))continue;const k=nameKey(name);if(seen.has(k))continue;seen.add(k);
    const sz=sizeOf(l),o={name:cleanName(name)||name,preis,menge:sz?fmtAmt(sz.amt,sz.unit):''};if(alt)o.alt=alt;if(rabatt)o.rabatt=rabatt;out.push(o)}
  return out}
function scanReview(L){
  const sat=(()=>{const d=pd(today()),w=(d.getDay()+6)%7;d.setDate(d.getDate()+(5-w<0?12-w:5-w));return ds(d)})();
  const rows=L.map(o=>{const mi=matchInfo(o.name);return{...o,ing:mi.score>=.6&&catOf(mi.id)!=='nonfood'?mi.id:null}});
  openD(`<h2>Gefundene Angebote</h2><p class="note">${rows.length} Zeilen mit Preis erkannt. Haken entfernen, was nicht passt.</p>
  <label class="fl">Markt<select id="sMk">${MARKETS.map(m=>`<option>${m}</option>`).join('')}<option>Anderer Markt</option></select></label>
  <label class="fl">Gültig bis<input type="date" id="sBis" value="${sat}"></label>
  <div class="hlist">${rows.map((o,i)=>`<label class="he sr"><input type="checkbox" data-si="${i}" ${o.ing?'checked':''}><span class="hn">${esc(o.name)}<small>${o.ing?esc(K[o.ing].name):'nicht zugeordnet'}${o.menge?' · '+esc(o.menge):''}</small></span><b class="apr">${eur(o.preis)}${o.alt?`<s>${eur(o.alt)}</s>`:''}${o.rabatt?` <span class="sv">−${o.rabatt} %</span>`:''}</b></label>`).join('')}</div>
  <div class="row"><button class="pri" id="sOk">Übernehmen</button><button class="sec" data-close>Abbrechen</button></div>`);
  $('#sOk').onclick=()=>{const mk=$('#sMk').value,bis=$('#sBis').value;let n=0;
    for(const b of $$('[data-si]'))if(b.checked){const o=rows[+b.dataset.si];scanned.push({...o,id:Math.random().toString(36).slice(2,9),markt:mk,bis,von:today()});n++}
    store('kk-offers-scan',scanned);closeD();renderAngebote();renderPlan();toast(n+' Angebote übernommen')}}
async function scanOffers(file){toast('Prospekt wird gelesen …');
  try{const isPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name||'');const t=isPdf?await pdfText(new Uint8Array(await file.arrayBuffer())):await ocrText(file);prog(null);
    const L=parseOffers(t);if(!L.length){toast('Keine Preise gefunden – Foto gerade und gut beleuchtet aufnehmen');return}scanReview(L)}
  catch(e){prog(null);toast('Konnte nicht gelesen werden: '+(e.message||e))}}
$('#aScan').onchange=e=>{const f=e.target.files[0];if(f)scanOffers(f);e.target.value=''};
$('#aPdf').onchange=e=>{const f=e.target.files[0];if(f)scanOffers(f);e.target.value=''};
$('#proB').onclick=()=>show('ang');$('#aBack').onclick=()=>show('pla');
$('#aTxt').onclick=()=>{openD(`<h2>Angebote einfügen</h2><p class="note">Je Zeile ein Produkt mit Preis.</p><textarea id="aT" rows="8" class="ta" placeholder="Hähnchenbrustfilet 1kg 6,99&#10;Bananen 1,29"></textarea><div class="row"><button class="pri" id="aTo">Lesen</button><button class="sec" data-close>Abbrechen</button></div>`);
  $('#aTo').onclick=()=>{const L=parseOffers($('#aT').value);if(!L.length){toast('Keine Zeilen mit Preis gefunden');return}scanReview(L)}};


// ================= Heute: Benutzer, Tagebuch, Nährstoffe, Getränke =================
// Energie: Grundumsatz nach der Formel, die die DGE für ihre Referenzwerte nutzt (Müller et al.), × PAL (körperliche Aktivität).
// Nährstoff-Referenzwerte: DGE/ÖGE-Referenzwerte für die Nährstoffzufuhr (3. Auflage 2025), Erwachsene 25–64 Jahre.
// Nährwerte der Lebensmittel: Bundeslebensmittelschlüssel 4.0 (Max Rubner-Institut), siehe naehrwerte.js.
const NI=Object.fromEntries(NCOLS.map((c,i)=>[c,i]));
const NZERO=()=>NCOLS.map(()=>0);
const nAdd=(a,b,f=1)=>{for(let i=0;i<a.length;i++)a[i]+=(b[i]||0)*f;return a};
const nOfIng=(ing,g)=>NUTR[ing]?nAdd(NZERO(),NUTR[ing],g/100):NZERO();
// Getränke aus dem Vorrat: welche Getränke-Art ein Vorratseintrag ist (für Nährwerte und Glasgröße)
function drinkOf(it){const n=nameKey(it.name);switch(it.ing){
  case 'wasser':return'wasser';case 'milch':return /kakao|schoko/.test(n)?null:'milch';case 'proteindrink':return'proteindrink';case 'pflanzendrink':return /soja/.test(n)?'sojadrink':'haferdrink';
  case 'saft':return /schorle/.test(n)?'apfelschorle':/orange|o saft|blutorange/.test(n)?'orangensaft':'apfelsaft';
  case 'limo':return /eistee|ice ?tea/.test(n)?'eistee':/zero|light/.test(n)?'cola_zero':/cola/.test(n)?'cola':'limo';
  case 'bier':return /radler|alster/.test(n)?'radler':/alkoholfrei|\baf\b|0 0/.test(n)?'bier_af':/weizen|weiss/.test(n)?'weizen':'pils';
  case 'wein':return /rot/.test(n)?'rotwein':'weisswein';default:return null}}
const drinkStock=()=>items.filter(i=>i.amt>0&&drinkOf(i)&&(UMASS[i.unit]||isCount(i.unit))).sort((a,b)=>(!!b.opened-!!a.opened)||(left(a.exp)-left(b.exp)));
// Ein Glas trinken: Tagebuch + Vorrat abziehen; angebrochen (außer Wasser) → geöffnet und in den Kühlschrank
function drinkFrom(u,it,ml){const d=drinkOf(it),undo=snapshot(),old=clone(dlog);
  // Gibt es schon eine offene Flasche davon, wird zuerst aus der getrunken
  if(!it.opened){const sib=items.find(x=>x!==it&&x.opened&&x.ing===it.ing&&nameKey(x.name)===nameKey(it.name)&&x.amt>0);if(sib)it=sib}
  // Mehrere geschlossene Flaschen: eine wird geöffnet und kommt einzeln in den Kühlschrank, der Rest bleibt zu
  if(!it.opened&&d!=='wasser'&&isCount(it.unit)&&it.amt>1){const pk=unitG(it.unit,it.ing),closed=Math.ceil(it.amt)-1,openG=toG(it)-closed*pk;
    if(pk>0&&closed>=1&&openG>0)it=splitOpen(it,closed,openG)}
  const left_=Math.max(0,toG(it)-ml),gone=left_<1;
  if(gone)items=items.filter(i=>i!==it);else{it.amt=roundU(fromG(left_,it.unit,it.ing),it.unit);
    if(d!=='wasser'&&!it.opened){const inf=markOpen(it);if(!inf){it.opened=today();if(it.loc!=='tk')it.loc='kuehl'}}}
  save();addEntry(u.id,{kind:'drink',name:cleanName(it.name),desc:ml+' ml',amt:ml,drink:d,n:nOfStock(it,d,ml)});
  const wasOpen=it.opened===today()&&!gone&&d!=='wasser';toast(gone?`${cleanName(it.name)} ausgetrunken`:wasOpen?`${cleanName(it.name)} offen → Kühlschrank`:`${cleanName(it.name)} −${ml} ml`,()=>{undo();dlog=old;saveH();renderDay()})}
// Protein-Drinks unterscheiden sich stark: Werte von der Packung gehen vor, wenn sie per Barcode bekannt sind
const nOfStock=(it,d,ml)=>{const u=it.nut;if(d!=='proteindrink'||!u||!(u.p>0))return nOfDrink(d,ml);const n=NZERO();n[NI.kcal]=(u.kcal||0)*ml/100;n[NI.p]=u.p*ml/100;n[NI.ch]=(u.ch||0)*ml/100;n[NI.f]=(u.f||0)*ml/100;return n};
const nOfDrink=(d,ml)=>NUTR_DRINK[d]?nAdd(NZERO(),NUTR_DRINK[d],ml/100):NZERO();
const rnd1=v=>Math.round(v*10)/10;
const DRK=Object.fromEntries(DRINKS.map(d=>[d[0],d]));
// Nährwerte eines Rezepts (pro gegessener Portion): Pflichtzutaten + optionale Zutaten, die im Vorrat sind
// anteilig, nicht auf ganze Packungen gerundet (gx): eine Portion Flammkuchen enthält nur ihren Anteil am Teig
function nOfRecipe(r,port){const n=NZERO();for(const x of r.ings){if(x.opt&&stockG(src(x.id).id)<=0)continue;nAdd(n,nOfIng(x.id,x.g*port/r.srv))}return n}

let users=load('kk-users',[]),hUid=load('kk-user',null),dlog=load('kk-log',{}),hDate=today();
const saveH=()=>{store('kk-users',users);store('kk-user',hUid);store('kk-log',dlog);autoBackup()};
const curU=()=>users.find(u=>u.id===hUid)||users[0]||null;
const dayL=(u,d)=>((dlog[u]||{})[d]||[]);
const shiftD=(iso,n)=>{const d=pd(iso);d.setDate(d.getDate()+n);return ds(d)};
const PALS=[[1.4,'Vorwiegend sitzend','Büro, wenig Bewegung in der Freizeit'],[1.6,'Teils sitzend, teils gehend/stehend','z. B. Studium, Labor, Fahrer'],[1.8,'Überwiegend gehend/stehend','z. B. Verkauf, Handwerk, Gastronomie'],[2.0,'Körperlich anstrengend','z. B. Bau, Landwirtschaft, Leistungssport']];
// Eiweißziel in g je kg Körpergewicht; 0 = DGE-Empfehlung (0,8, ab 65 Jahren 1,0)
const PKS=[[0,'Standard (DGE)'],[1.2,'Sportlich · 1,2 g/kg'],[1.6,'Muskelaufbau · 1,6 g/kg'],[2,'Sehr viel · 2,0 g/kg']];
const PLANS=[[0,'Gewicht halten'],[250,'Leicht abnehmen (−250 kcal/Tag)'],[500,'Abnehmen (−500 kcal/Tag)'],[750,'Stärker abnehmen (−750 kcal/Tag)'],[-300,'Zunehmen (+300 kcal/Tag)']];
function bmrOf(u){const v=u.sex==='m'?(0.047*u.kg+1.009-0.01452*u.age+3.21)*239:(0.047*u.kg-0.01452*u.age+3.21)*239;return Math.round(v)}
const bmiOf=u=>u.kg/((u.cm/100)**2);
function goals(u){
  const bmr=bmrOf(u),pal=u.pal+(u.sport?0.3:0),tee=Math.round(bmr*pal/10)*10;
  let plan=u.plan||0;if(plan>0&&bmiOf(u)<18.5)plan=0;           // bei Untergewicht kein Defizit
  const kcal=Math.max(bmr,Math.round((tee-plan)/10)*10);          // nie unter den Grundumsatz
  const m=u.sex==='m',old=u.age>=65;
  return{bmr,tee,kcal,plan,pal,
    p:Math.round(u.kg*(u.pk||(old?1.0:0.8))),fib:30,drink:1500,salt:6,sugar:Math.round(kcal*0.10/4),f:Math.round(kcal*0.30/9),sfa:Math.round(kcal*0.10/9),ch:Math.round(kcal*0.50/4),
    // Vitamine & Mineralstoffe je Tag (DGE/ÖGE 2025, Erwachsene 25–64)
    ref:{vita:m?850:700,vitd:20,vite:8,vitk:m?70:60,vitc:m?110:95,b1:m?1.2:1.0,b2:m?1.4:1.1,nia:m?15:12,b6:m?1600:1400,fol:300,b12:4,
      ca:1000,k:4000,mg:m?350:300,phos:550,fe:m?11:(u.age>=51?14:16),zn:m?14:8,iod:150}}}
const MICRO=[['vita','Vitamin A','µg'],['b1','Vitamin B1','mg'],['b2','Vitamin B2','mg'],['nia','Niacin','mg'],['b6','Vitamin B6','µg'],['fol','Folat','µg'],['b12','Vitamin B12','µg'],['vitc','Vitamin C','mg'],['vitd','Vitamin D','µg'],['vite','Vitamin E','mg'],['vitk','Vitamin K','µg'],
  ['ca','Calcium','mg'],['k','Kalium','mg'],['mg','Magnesium','mg'],['phos','Phosphor','mg'],['fe','Eisen','mg'],['zn','Zink','mg'],['iod','Jod','µg']];
const fmtN=v=>v>=100?Math.round(v).toLocaleString('de-DE'):v>=10?Math.round(v).toString():(Math.round(v*10)/10).toLocaleString('de-DE');
const bar=(v,max,cls='')=>`<div class="hb ${cls}"><i style="width:${Math.min(100,max?v/max*100:0)}%"></i></div>`;
function daySum(u,d){const n=NZERO();let ml=0;for(const e of dayL(u,d)){nAdd(n,e.n);if(e.kind==='drink')ml+=e.amt}return{n,ml}}
const wd=iso=>pd(iso).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'numeric'});
const weekStart=iso=>{const d=pd(iso),w=(d.getDay()+6)%7;d.setDate(d.getDate()-w);return ds(d)};

// Personenzeile: auf Heute, Woche und Ziele gleich; Antippen wechselt, der Stift öffnet das Profil der aktiven Person
const TAGV=['heu','woc','zie'],usersOf=v=>$('#v-'+v+'>.prow');
function renderUsers(v){const u=curU(),el=usersOf(v);if(!u){el.innerHTML='';return}
  el.innerHTML=`<div class="pchips" role="group" aria-label="Person">${users.map(x=>`<button class="chip" data-u="${esc(x.id)}" aria-pressed="${x.id===u.id}">${esc(x.name)}</button>`).join('')}</div><button class="sec pib" data-u="+" aria-label="Person hinzufügen">${icon('plus')}</button><button class="sec pib ped" data-u="edit" aria-label="Profil von ${esc(u.name)} bearbeiten">${icon('edit')}</button>`;
  seeUser(v)}
// Viele Personen: die aktive ins Bild holen (geht erst, wenn die Seite sichtbar ist)
function seeUser(v){const c=usersOf(v).firstElementChild,on=c&&c.querySelector('[aria-pressed=true]');if(on&&on.offsetLeft+on.offsetWidth>c.clientWidth)c.scrollLeft=on.offsetLeft-20}
const noUser=el=>{el.innerHTML='<div class="empty">Für wen soll die App zählen?<br><br><button class="pri" data-unew>Person anlegen</button></div>';el.querySelector('[data-unew]').onclick=()=>userDlg(null)};
const whoDay=u=>`${esc(u.name)} · ${hDate===today()?'heute':esc(wd(hDate))}`;
// Offene Tag-Seite neu zeichnen; der Tastaturfokus bleibt auf demselben Knopf
function renderDay(){const a=document.activeElement,d=a&&a.tagName==='BUTTON'?a.dataset:{},f=a&&a.tagName==='BUTTON'&&(a.id?'#'+a.id:d.u?`[data-u="${d.u}"]`:d.pl?`[data-pl="${d.pl}"]`:'');
  const v=TAGV.includes(curV)?curV:'heu';if(v==='heu')renderHeute();else renderTag(v);
  if(f&&!a.isConnected){const b=$('#v-'+v).querySelector(f);if(b)b.focus({preventScroll:true})}}
// Neuer Kalendertag: zurück auf heute – nie, solange ein Fenster offen ist (Einträge landen sonst am falschen Tag)
let hDay=today();
function dayCheck(){if(hDay===today()||!$('#dlg').classList.contains('hide'))return;hDay=hDate=wDate=today();if(TAGV.includes(curV))renderDay()}
new MutationObserver(dayCheck).observe($('#dlg'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dayCheck()});
setInterval(dayCheck,60000); // Seite bleibt über Mitternacht offen
document.addEventListener('kk-view',()=>{if(TAGV.includes(curV))seeUser(curV);else hDay=hDate=wDate=today()});

function renderHeute(){
  const u=curU(),el=$('#hBody');renderUsers('heu');
  if(!u){noUser(el);$('#hDate').innerHTML='';return}
  const G=goals(u),{n,ml}=daySum(u.id,hDate),L=dayL(u.id,hDate).slice().sort((a,b)=>(a.t||'').localeCompare(b.t||''));
  const isT=hDate===today();
  $('#hDate').innerHTML=`<button class="sec mini" id="hPrev" aria-label="Tag zurück">‹</button><button class="sec mini dt" id="hPick">${isT?'Heute, ':''}${esc(wd(hDate))}</button><button class="sec mini" id="hNext" aria-label="Tag vor" ${isT?'disabled':''}>›</button>${isT?'':'<button class="sec mini" id="hToday">Heute</button>'}<input type="date" id="hDateIn" value="${hDate}" max="${today()}" class="vh" tabindex="-1" aria-label="Datum wählen">`;
  const kc=n[NI.kcal],rest=G.kcal-kc,cls=kc>G.kcal*1.05?'red':kc>G.kcal*0.9?'green':'';
  const macro=[['Eiweiß',n[NI.p],G.p,'g','min'],['Kohlenhydrate',n[NI.ch],G.ch,'g','ca'],['Fett',n[NI.f],G.f,'g','ca'],['Ballaststoffe',n[NI.fib],G.fib,'g','min'],['Zucker',n[NI.sugar],G.sugar,'g','max'],['Ges. Fettsäuren',n[NI.sfa],G.sfa,'g','max'],['Salz',n[NI.salt],G.salt,'g','max']];
  const mc=(v,g,k)=>k==='max'?(v>g?'red':v>g*0.8?'orange':'green'):k==='min'?(v>=g?'green':v>=g*0.6?'orange':''):(v>g*1.15?'orange':v>=g*0.7?'green':'');
  const DN={wasser:'Wasser',kaffee:'Kaffee',kaffee_milch:'Milchkaffee',schwarztee:'Schwarztee',kraeutertee:'Kräutertee',apfelschorle:'Schorle',orangensaft:'O-Saft',cola_zero:'Cola light',pils:'Bier'};
  const dSt=drinkStock().slice(0,3),dHas=new Set(dSt.map(drinkOf)),dCnt=drinkCnt(u.id),dIds=DRINKS.map(d=>d[0]),dDef=Object.keys(DN);
  const dTop=dIds.filter(id=>!dHas.has(id)&&(DN[id]||dCnt[id])).sort((a,b)=>(dCnt[b]||0)-(dCnt[a]||0)||(dDef.indexOf(a)+1||99)-(dDef.indexOf(b)+1||99)).slice(0,6).sort((a,b)=>dIds.indexOf(a)-dIds.indexOf(b));
  const drinkBtns=dTop.map(id=>`<button class="chip" data-dr="${id}" aria-label="${esc(DRK[id][1])}, ${DRK[id][2]} ml">${esc(DN[id]||DRK[id][1])}<span class="mute">${DRK[id][2]} ml</span></button>`).join('');
  el.innerHTML=`
  <div class="hcard">
    <div class="hk"><div><b>${fmtN(kc)}</b><span> / ${G.kcal.toLocaleString('de-DE')} kcal</span></div><div class="hrest ${rest<0?'over':''}">${rest>=0?'noch '+Math.round(rest).toLocaleString('de-DE'):Math.round(-rest).toLocaleString('de-DE')+' drüber'}</div></div>
    ${bar(kc,G.kcal,cls)}
  </div>
  <div class="row2 hadd"><button class="pri big" id="hAdd">${icon('plus')} Essen</button><button class="sec big" id="hFree">${icon('pot')} Restaurant</button></div>
  ${isT?protHtml(G,n,rest):''}
  ${L.length?'<h3>Eingetragen</h3>':''}<div class="hlist">${L.length?L.map(e=>`<div class="he"><span class="hn">${esc(e.name)}<small>${esc([e.t,e.desc].filter(Boolean).join(' · '))}</small></span><span class="hkc">${Math.round(e.n[NI.kcal])} kcal</span><button class="sec mini" data-hx="${e.id}" aria-label="Eintrag löschen">×</button></div>`).join(''):''}</div>
  <div class="hcard">
    <div class="hk"><div><b>${(ml/1000).toLocaleString('de-DE',{maximumFractionDigits:2})}</b><span> / 1,5 l</span></div><button class="sec mini" id="hDrinkMore">Mehr …</button></div>
    ${bar(ml,G.drink,ml>=G.drink?'green':'blue')}
    ${(()=>{const S=dSt;return S.length?`<div class="lbl">Aus dem Vorrat</div><div class="chips wrapc hdr hstock">${S.map(it=>{const d=drinkOf(it),ml=DRK[d][2];return`<button class="chip${it.opened?' opn':''}" data-ds="${it.id}">${esc(cleanName(it.name))}<span class="mute">${ml} ml · noch ${esc(fmtAmt(it.amt,it.unit))}${it.opened?' · offen':''}</span></button>`}).join('')}</div><div class="lbl">Sonstiges</div>`:''})()}
    <div class="chips wrapc hdr">${drinkBtns}</div>
  </div>
  <h3>Nährstoffe</h3>
  <div class="hmac">${macro.map(([t,v,g,u2,k])=>`<div class="hm"><span>${t}</span><b>${fmtN(v)} ${u2}</b><span class="mute">${k==='max'?'max. ':k==='min'?'mind. ':'ca. '}${g} ${u2}</span>${bar(v,g,mc(v,g,k))}</div>`).join('')}</div>
  <details class="hmic"><summary>Vitamine & Mineralstoffe</summary>
    <div class="hmac">${MICRO.map(([k,t,u2])=>{const v=n[NI[k]],g=G.ref[k],p=Math.round(v/g*100);return`<div class="hm"><span>${t}</span><b>${p} %</b><span class="mute">${fmtN(v)} von ${fmtN(g)} ${u2}</span>${bar(v,g,p>=100?'green':p>=60?'orange':'')}</div>`}).join('')}</div>
    <p class="note">% der empfohlenen Tageszufuhr (DGE/ÖGE 2025). Salz, Öl und Gewürze aus Rezepten zählen nicht mit.</p>
  </details>
  <p class="note src">Quellen: BLS 4.0, Max Rubner-Institut (CC BY 4.0) · DGE. Ersetzt keine Ernährungsberatung.</p>`;
  bindHeute(u,G);
}
const drinkCnt=id=>{const c={},T=today(),lim=addDays(-60),D=dlog[id]||{};for(const d in D)if(d<T&&d>=lim)for(const e of D[d])if(e.kind==='drink'&&DRK[e.drink])c[e.drink]=(c[e.drink]||0)+1;return c};
function weekHtml(u,G){
  const ws=weekStart(hDate),days=[...Array(7)].map((_,i)=>shiftD(ws,i));
  const vals=days.map(d=>({d,k:daySum(u.id,d).n[NI.kcal],has:dayL(u.id,d).length>0}));
  const logged=vals.filter(v=>v.has&&v.d<=today()),sum=logged.reduce((a,v)=>a+v.k,0),goal=G.kcal*logged.length,need=G.tee*logged.length;
  const mx=Math.max(G.kcal*1.3,...vals.map(v=>v.k));
  const bal=sum-need;
  return`<div class="wk">${vals.map(v=>`<button class="wd ${v.d===hDate?'cur':''}" data-wd="${v.d}"><div class="wb"><i style="height:${v.k/mx*100}%" class="${v.k>G.kcal*1.05?'red':v.has?'green':''}"></i><s style="bottom:${G.kcal/mx*100}%"></s></div><span>${pd(v.d).toLocaleDateString('de-DE',{weekday:'short'})}</span></button>`).join('')}</div>
  <p class="note">${logged.length?`Diese Woche (${logged.length} ${logged.length===1?'Tag':'Tage'} eingetragen): ${Math.round(sum).toLocaleString('de-DE')} von ${goal.toLocaleString('de-DE')} kcal Ziel. Gegenüber dem Bedarf ${bal<=0?'ein Defizit':'ein Überschuss'} von ${Math.abs(Math.round(bal)).toLocaleString('de-DE')} kcal ≈ ${(Math.abs(bal)/7000).toLocaleString('de-DE',{maximumFractionDigits:2})} kg ${bal<=0?'weniger':'mehr'}.`:'Diese Woche ist noch nichts eingetragen.'}</p>`}
function addEntry(u,e){if(e.rid&&e.kind==='recipe')tasteEv(e.rid,'k');e.id=Math.random().toString(36).slice(2,9);if(!e.t){const d=new Date();e.t=hDate===today()?String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'):'';}
  dlog[u]=dlog[u]||{};(dlog[u][hDate]=dlog[u][hDate]||[]).push(e);saveH();renderDay()}
// Eiweiß-Rechner: was heute noch fehlt, verteilt auf die restlichen Mahlzeiten, dazu passende Rezepte aus dem Vorrat
function protHtml(G,n,restK){
  const have=n[NI.p],rest=Math.round(G.p-have);
  const sh=load('kk-shake',{g:30,liq:'milch',ml:300}),shP=Math.round(shakeN(sh.g,sh.liq,sh.ml)[NI.p]),shB=`<button class="sec mini" id="hShake">${icon('plus','sm')} Shake · ${shP} g</button>`;
  if(rest<=0)return`<div class="hcard prot"><div class="hk"><div><b>${fmtN(have)}</b><span> / ${G.p} g Eiweiß</span></div><div class="hrest">geschafft</div></div>${bar(have,G.p,'green')}<div class="row2">${shB}</div></div>`;
  const h=new Date().getHours(),meals=h<10?3:h<15?2:1,per=Math.ceil(rest/meals),MAXM=60; // mehr als ~60 g in einer Mahlzeit ist kaum realistisch
  const kMax=restK>200?restK/meals*1.3:Infinity;
  const want=Math.min(per,MAXM),C=R.map(viewR).filter(Boolean).map(r=>evalR(r,1)).filter(e=>missN(e)<=1&&e.have.length&&e.p>0&&e.kcal<=kMax)
    .sort((a,b)=>Math.min(b.p,want)-Math.min(a.p,want)||missN(a)-missN(b)||b.p/Math.max(b.kcal,1)-a.p/Math.max(a.kcal,1)).slice(0,3);
  return`<div class="hcard prot"><div class="hk"><div><b>${fmtN(have)}</b><span> / ${G.p} g Eiweiß</span></div><div class="hrest">noch ${rest} g</div></div>
    ${bar(have,G.p,have>=G.p*0.6?'orange':'')}
    ${per>MAXM?'':`<p class="mute">≈ ${per} g pro Mahlzeit${meals>1?` · ${meals} Mahlzeiten`:''}</p>`}
    ${C.length?`<div class="lbl">Passt dazu aus dem Vorrat</div>${C.map(e=>`<button class="gsi" data-pr="${e.r.id}"><span>${esc(e.r.name)}<small>${e.p} g Eiweiß · ${e.kcal} kcal pro Portion${missN(e)?' · 1 Zutat fehlt':''}</small></span></button>`).join('')}`:''}
    <div class="row2">${shB}<button class="sec mini" id="hProtAll">Alle eiweißreichen Rezepte</button></div></div>`}
// Eiweißshake: Pulver (Werte von der Packung, wenn sie im Vorrat erfasst ist) + Flüssigkeit; zählt auch als Getränk
const SH_LQ=[['wasser','Wasser'],['milch','Milch'],['haferdrink','Haferdrink'],['sojadrink','Sojadrink']];
const shakePw=()=>items.filter(i=>i.ing==='proteinpulver'&&i.amt>0).sort((a,b)=>left(a.exp)-left(b.exp))[0];
function shakeN(g,liq,ml){const pw=shakePw(),u=pw&&pw.nut&&pw.nut.p>0?pw.nut:null;let n;
  if(u){n=NZERO();n[NI.kcal]=(u.kcal||0)*g/100;n[NI.p]=u.p*g/100;n[NI.ch]=(u.ch||0)*g/100;n[NI.f]=(u.f||0)*g/100}else n=nOfIng('proteinpulver',g);
  return nAdd(n,nOfDrink(liq,ml))}
function shakeDlg(u){
  const S=load('kk-shake',{g:30,liq:'milch',ml:300}),pw=shakePw();let liq=S.liq;
  openD(`<h2>Eiweißshake</h2>
  <p class="note">${pw?'Pulver aus dem Vorrat: '+esc(cleanName(pw.name))+(pw.nut&&pw.nut.p>0?' · '+fmtN(pw.nut.p)+' g Eiweiß je 100 g':''):'Kein Proteinpulver im Vorrat – gerechnet wird mit typischen Werten.'}</p>
  <div class="grid2"><label class="fl">Pulver (g)<input id="shG" type="number" inputmode="decimal" value="${S.g}"></label><label class="fl">Flüssigkeit (ml)<input id="shM" type="number" inputmode="numeric" value="${S.ml}"></label></div>
  <div class="chips wrapc" id="shL">${SH_LQ.map(([v,t])=>`<button class="chip" data-l="${v}" aria-pressed="${liq===v}">${t}</button>`).join('')}</div>
  <p class="hk" id="shInfo"></p>
  <div class="row"><button class="pri" id="shOk">Eintragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  const val=()=>({g:pNum($('#shG').value)||0,ml:Math.round(pNum($('#shM').value)||0)});
  const info=()=>{const{g,ml}=val(),n=shakeN(g,liq,ml);$('#shInfo').innerHTML=`<b>${fmtN(n[NI.p])} g</b><span> Eiweiß · ${Math.round(n[NI.kcal])} kcal</span>`};
  $('#shL').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;liq=b.dataset.l;$$('#shL .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.l===liq));info()};
  $('#shG').oninput=info;$('#shM').oninput=info;info();
  $('#shOk').onclick=()=>{const{g,ml}=val();if(!g){toast('Wie viel Pulver?');return}
    store('kk-shake',{g,liq,ml});const n=shakeN(g,liq,ml),undo=snapshot(),old=clone(dlog);
    // aus dem Vorrat nehmen: Pulver und – falls da – Milch/Pflanzendrink
    if(pw)consume('proteinpulver',g);
    const lst=liq!=='wasser'&&ml>0&&drinkStock().find(it=>drinkOf(it)===liq);if(lst)consume(lst.ing,ml);
    if(pw||lst)save();closeD();
    addEntry(u.id,{kind:'drink',name:'Eiweißshake',desc:`${fmtN(g)} g Pulver${ml?` + ${ml} ml ${SH_LQ.find(x=>x[0]===liq)[1]}`:''}`,amt:ml,drink:liq,n});
    toast('Eiweißshake eingetragen',()=>{undo();dlog=old;saveH();renderDay()})}}
function bindHeute(u,G){
  $$('[data-pr]').forEach(b=>b.onclick=()=>openR(b.dataset.pr,1));
  {const b=$('#hShake');if(b)b.onclick=()=>shakeDlg(u)}
  {const b=$('#hProtAll');if(b)b.onclick=()=>{fSort='protein';fMiss=9;show('rez');renderRez()}}
  $('#hPrev').onclick=()=>{hDate=shiftD(hDate,-1);renderDay()};
  $('#hNext').onclick=()=>{if(hDate<today()){hDate=shiftD(hDate,1);renderDay()}};
  const tb=$('#hToday');if(tb)tb.onclick=()=>{hDate=today();renderDay()};
  $('#hPick').onclick=()=>{const i=$('#hDateIn');i.showPicker?i.showPicker():i.click()};
  $('#hDateIn').onchange=e=>{if(e.target.value&&e.target.value<=today()){hDate=e.target.value;renderDay()}};
  // Allgemeines Getränk antippen: liegt so etwas im Vorrat (z. B. O-Saft), wird es von dort genommen
  $$('#hBody [data-dr]').forEach(b=>b.onclick=()=>pickDrink(u,b.dataset));
  $('#hDrinkMore').onclick=()=>drinkDlg(u);
  $$('#hBody [data-ds]').forEach(b=>b.onclick=()=>pickDrink(u,b.dataset));
  $('#hAdd').onclick=()=>foodDlg(u);$('#hFree').onclick=()=>freeDlg(u);
  $$('#hBody [data-hx]').forEach(b=>b.onclick=()=>{const dd=hDate,L=dayL(u.id,dd),i=L.findIndex(e=>e.id===b.dataset.hx);if(i<0)return;const old=L.splice(i,1)[0];saveH();renderDay();
    toast(old.name+' gelöscht',()=>{dlog[u.id]=dlog[u.id]||{};(dlog[u.id][dd]=dlog[u.id][dd]||[]).push(old);saveH();renderDay()})});
  $$('#hBody [data-wd]').forEach(b=>b.onclick=()=>{if(b.dataset.wd<=today()){hDate=b.dataset.wd;renderDay()}});
}
TAGV.forEach(v=>usersOf(v).onclick=e=>{const b=e.target.closest('[data-u]');if(!b)return;const k=b.dataset.u;if(k==='+')return userDlg(null);if(k==='edit')return userDlg(curU());hUid=k;saveH();renderDay()});

function userDlg(u){
  const n=!u;u=u||{name:'',sex:'w',age:30,cm:170,kg:70,pal:1.4,sport:false,plan:0};
  openD(`<h2>${n?'Person anlegen':'Profil: '+esc(u.name)}</h2>
  <label class="fl">Name<input id="uN" value="${esc(u.name)}" placeholder="z. B. Florian"></label>
  <div class="lbl">Geschlecht</div><div class="chips" id="uS"><button class="chip" data-s="w" aria-pressed="${u.sex==='w'}">weiblich</button><button class="chip" data-s="m" aria-pressed="${u.sex==='m'}">männlich</button></div>
  <div class="grid${n?3:2}"><label class="fl">Alter<input id="uA" type="number" inputmode="numeric" min="18" max="100" value="${u.age}"></label><label class="fl">Größe (cm)<input id="uC" type="number" inputmode="numeric" min="120" max="230" value="${u.cm}"></label>${n?`<label class="fl">Gewicht (kg)<input id="uK" type="number" inputmode="decimal" min="30" max="300" step="0.1" value="${u.kg}"></label>`:''}</div>
  <div class="lbl">Aktivität im Alltag</div><div class="opts" id="uP">${PALS.map(([v,t,d])=>`<button class="opt" data-p="${v}" aria-pressed="${u.pal===v}"><b>${t}</b><small>PAL ${String(v).replace('.',',')} · ${d}</small></button>`).join('')}</div>
  <label class="tg"><input type="checkbox" id="uSp" ${u.sport?'checked':''}> Sport 4–5× pro Woche, je 30–60 Min. (+0,3 PAL)</label>
  <div class="lbl">Isst nicht</div><div class="chips wrapc" id="uNoL"></div>
  <label class="fl">Lebensmittel hinzufügen<input id="uNo" placeholder="z. B. Ei, Kokos, Koriander" enterkeyhint="done"></label>
  <p class="note">Kein Allergieschutz – bei Allergien selbst die Zutatenliste prüfen.</p>
  ${n?`<div class="lbl">Ziel</div><div class="opts" id="uPl">${PLANS.map(([v,t])=>`<button class="opt" data-pl="${v}" aria-pressed="${(u.plan||0)===v}"><b>${t}</b></button>`).join('')}</div>`:''}
  <div class="lbl">Eiweißziel</div><div class="opts" id="uPk">${PKS.map(([v,t])=>`<button class="opt" data-pk="${v}" aria-pressed="${(u.pk||0)===v}"><b>${t}</b></button>`).join('')}</div>
  <div class="hcard" id="uCalc"></div>
  <div class="row"><button class="pri" id="uSave">${n?'Anlegen':'Speichern'}</button>${n?'':'<button class="sec" id="uDel">Person löschen</button>'}<button class="sec" data-close>Abbrechen</button></div>`);
  let sex=u.sex,pal=u.pal,plan=u.plan||0,pk=u.pk||0,no=[...(u.no||[])];
  const cur=()=>({...u,name:$('#uN').value.trim(),sex,age:+$('#uA').value||30,cm:+$('#uC').value||170,kg:n?pNum($('#uK').value)||70:u.kg,pal,sport:$('#uSp').checked,plan,pk,no});
  const calc=()=>{const x=cur(),G=goals(x),bmi=bmiOf(x);
    $('#uCalc').innerHTML=`<p><b>Grundumsatz:</b> ${G.bmr.toLocaleString('de-DE')} kcal · <b>Bedarf:</b> ${G.tee.toLocaleString('de-DE')} kcal (PAL ${String(G.pal.toFixed(1)).replace('.',',')})</p>
    <p><b>Tagesziel:</b> ${G.kcal.toLocaleString('de-DE')} kcal · <b>Woche:</b> ${(G.kcal*7).toLocaleString('de-DE')} kcal${G.plan?` · etwa ${(Math.abs(G.tee-G.kcal)*7/7000).toLocaleString('de-DE',{maximumFractionDigits:2})} kg pro Woche ${G.plan>0?'weniger':'mehr'}`:''}</p>
    <p><b>Eiweiß:</b> mind. ${G.p} g (${String(x.pk||(x.age>=65?1:0.8)).replace('.',',')} g je kg) · <b>Ballaststoffe:</b> mind. 30 g · <b>Trinken:</b> ca. 1,5 l</p>
    ${pk>=1.6?'<p class="note">Mehr als etwa 2 g je kg bringt keinen zusätzlichen Nutzen. Bei Nierenerkrankungen das Eiweißziel bitte ärztlich abklären.</p>':''}
    ${plan>0&&bmi<18.5?'<p class="warnline">BMI unter 18,5: Die App rechnet hier ohne Defizit. Sprich eine Gewichtsabnahme bitte mit einer Ärztin oder einem Arzt ab.</p>':''}
    ${G.tee-plan<G.bmr&&plan>0?'<p class="warnline">Das Ziel würde unter den Grundumsatz fallen – die App setzt es deshalb auf den Grundumsatz.</p>':''}
    <p class="note">Berechnung nach den Richtwerten der Deutschen Gesellschaft für Ernährung (DGE). ${x.age<25||x.age>=65?'Für dein Alter weichen einzelne DGE-Werte leicht ab.':''}</p>`};
  calc();
  ['#uN','#uA','#uC','#uK','#uSp'].forEach(s=>{if($(s))$(s).oninput=calc});$('#uSp').onchange=calc;
  $('#uS').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;sex=b.dataset.s;$$('#uS .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.s===sex));calc()};
  $('#uP').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;pal=+b.dataset.p;$$('#uP .opt').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.p===pal));calc()};
  $('#uPk').onclick=e=>{const b=e.target.closest('[data-pk]');if(!b)return;pk=+b.dataset.pk;$$('#uPk .opt').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.pk===pk));calc()};
  if(n)$('#uPl').onclick=e=>{const b=e.target.closest('[data-pl]');if(!b)return;plan=+b.dataset.pl;$$('#uPl .opt').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.pl===plan));calc()};
  const drawNo=()=>{$('#uNoL').innerHTML=no.map(k=>`<button type="button" class="chip nochip" data-n="${esc(k)}" aria-label="${esc(noName(k))} entfernen">${esc(noName(k))} ${icon('x','sm')}</button>`).join('')+NO_QUICK.filter(g=>!no.includes('g:'+g)).map(g=>`<button type="button" class="chip dim" data-a="g:${g}">+ ${esc(NO_GRP[g].n)}</button>`).join('')};
  const addNo=k=>{if(k&&!no.includes(k))no.push(k);drawNo()};drawNo();
  $('#uNoL').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.a)addNo(b.dataset.a);else{no=no.filter(k=>k!==b.dataset.n);drawNo()}};
  const typedNo=()=>{const i=$('#uNo'),v=i.value.trim();if(!v)return;i.value='';addNo(noKey(v))};
  suggest($('#uNo'),q=>[...sugTop(NO_OPTS,q,o=>[o.q,o.a,o.k[0]==='g'?-1:0],7).map(o=>({v:o.n,s:o.s,o})),...(noExact(q)?[]:[{v:$('#uNo').value.trim(),t:'„'+$('#uNo').value.trim()+'“',s:'als eigenes Stichwort',o:null}])],x=>addNo(x.o?x.o.k:noKey(x.v)),false);
  $('#uNo').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();typedNo()}};
  $('#uSave').onclick=()=>{typedNo();const x=cur();if(!x.name){toast('Bitte einen Namen eingeben');return}
    if(n){x.id=Math.random().toString(36).slice(2,9);x.wlog=[{d:today(),kg:x.kg}];users.push(x);hUid=x.id}else users[users.findIndex(y=>y.id===u.id)]=x;
    saveH();closeD();noChanged();renderDay();toast(n?x.name+' angelegt':'Profil gespeichert')};
  const del=$('#uDel');if(del)del.onclick=()=>{openD(`<h2>${esc(u.name)} löschen?</h2><p>Das Profil und das komplette Tagebuch dieser Person werden entfernt. Das lässt sich nicht rückgängig machen.</p><div class="row"><button class="pri danger" id="uDelOk">Endgültig löschen</button><button class="sec" data-close>Abbrechen</button></div>`);
    $('#uDelOk').onclick=()=>{users=users.filter(y=>y.id!==u.id);delete dlog[u.id];for(const k in rate)if(rate[k].s)delete rate[k].s[u.id];saveRate();if(hUid===u.id)hUid=users[0]?users[0].id:null;saveH();closeD();noChanged();renderDay();toast('Profil gelöscht')}};
}
// Essen eintragen: Lebensmittel (Katalog), aus dem Vorrat (wird abgezogen) oder Rezept
function foodDlg(u,pre){
  const opts=Object.values(K).filter(k=>NUTR[k.id]&&k.cat!=='nonfood').sort((a,b)=>a.name.localeCompare(b.name,'de'));
  const stock=items.filter(i=>i.ing&&NUTR[i.ing]&&catOf(i.ing)!=='nonfood').sort((a,b)=>a.name.localeCompare(b.name,'de'));
  openD(`<h2>Essen eintragen</h2><p class="note">${whoDay(u)}</p>
  <div class="chips" id="fSrc"><button class="chip" data-m="rez" aria-pressed="${pre==='rez'}">Rezept</button><button class="chip" data-m="vor" aria-pressed="${pre==='vor'}">Vorrat</button><button class="chip" data-m="leb" aria-pressed="${!pre||pre==='leb'}">Lebensmittel</button></div>
  <div id="fBody"></div>`);
  const mode=m=>{$$('#fSrc .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.m===m));const B=$('#fBody');
    if(m==='leb'){B.innerHTML=`<label class="fl">Lebensmittel<input id="fL" placeholder="z. B. Banane, Brot, Joghurt"></label>
      <div class="grid2"><label class="fl">Menge (g bzw. ml)<input id="fG" type="number" inputmode="decimal" value="100"></label><label class="fl">Uhrzeit<input id="fT" type="time"></label></div>
      <div class="chips wrapc" id="fGq">${[30,50,100,150,200,250].map(g=>`<button class="chip" data-g="${g}">${g} g</button>`).join('')}</div>
      <p class="note" id="fInfo"></p><div class="row"><button class="pri" id="fOk">Eintragen</button></div>`;
      const find=()=>{const v=nq($('#fL').value);return opts.find(k=>nq(k.name)===v)||(v.length>2?opts.find(k=>nq(k.name).startsWith(v)||k.al.includes(v)):null)};
      const info=()=>{const k=find(),g=pNum($('#fG').value)||0;$('#fInfo').textContent=k?`${k.name}: ${Math.round(nOfIng(k.id,g)[NI.kcal])} kcal, ${fmtN(nOfIng(k.id,g)[NI.p])} g Eiweiß`:''};
      $('#fL').oninput=info;suggest($('#fL'),sugFood(opts,k=>Math.round(nOfIng(k.id,100)[NI.kcal])+' kcal je 100 g'));$('#fG').oninput=info;$('#fGq').onclick=e=>{const b=e.target.closest('[data-g]');if(b){$('#fG').value=b.dataset.g;info()}};info();
      $('#fOk').onclick=()=>{const k=find(),g=pNum($('#fG').value);if(!k||!g){toast('Lebensmittel und Menge angeben');return}
        addEntry(u.id,{kind:'food',name:k.name,desc:fmtN(g)+' g',amt:g,ing:k.id,t:$('#fT').value||'',n:nOfIng(k.id,g)});closeD();toast(k.name+' eingetragen')};
    }else if(m==='vor'){B.innerHTML=stock.length?`<label class="fl">Aus dem Vorrat<select id="fV">${stock.map(i=>`<option value="${i.id}">${esc(i.name)} – noch ${esc(fmtAmt(i.amt,i.unit))}</option>`).join('')}</select></label>
      <div class="grid2"><label class="fl">Gegessen<input id="fA" type="number" inputmode="decimal"></label><label class="fl">Einheit<select id="fU">${unitOpts('g')}</select></label></div>
      <label class="tg"><input type="checkbox" id="fSub" checked> Im Vorrat abziehen</label>
      <p class="note" id="fInfo"></p><div class="row"><button class="pri" id="fOk">Eintragen</button></div>`:'<p class="note">Im Vorrat ist noch nichts mit Nährwerten.</p>';
      if(!stock.length)return;
      const sel=()=>items.find(i=>i.id===$('#fV').value);
      const setU=()=>{const i=sel();$('#fU').value=i.unit;$('#fA').value=isCount(i.unit)?1:i.unit==='kg'||i.unit==='l'?0.1:100;info()};
      const g=()=>{const i=sel();return toG({ing:i.ing,amt:pNum($('#fA').value)||0,unit:$('#fU').value})};
      const info=()=>{const i=sel();$('#fInfo').textContent=`≈ ${Math.round(g())} g · ${Math.round(nOfIng(i.ing,g())[NI.kcal])} kcal`};
      $('#fV').onchange=setU;$('#fA').oninput=info;$('#fU').onchange=info;setU();
      $('#fOk').onclick=()=>{const i=sel(),gg=g();if(!gg){toast('Menge angeben');return}
        if($('#fSub').checked){consume(i.ing,gg,i.var&&!i.cookOk?i.var:undefined,i);save();renderAll()}
        addEntry(u.id,{kind:'food',name:i.name,desc:fmtAmt(pNum($('#fA').value),$('#fU').value)+' · aus dem Vorrat',amt:gg,ing:i.ing,n:nOfIng(i.ing,gg)});closeD();toast(i.name+' eingetragen')};
    }else{B.innerHTML=`<label class="fl">Rezept<input id="fR" placeholder="Rezept suchen"></label>
      <div class="grid2"><label class="fl">Portionen gegessen<input id="fP" type="number" inputmode="decimal" step="0.5" min="0.5" value="1"></label><label class="fl">Uhrzeit<input id="fT" type="time"></label></div>
      <p class="note" id="fInfo"></p><div class="row"><button class="pri" id="fOk">Eintragen</button></div>`;
      const find=()=>R.find(r=>r.name===$('#fR').value.trim());
      const info=()=>{const r=find(),p=pNum($('#fP').value)||1;$('#fInfo').textContent=r?`${Math.round(nOfRecipe(viewR(r)||r,p)[NI.kcal])} kcal für ${String(p).replace('.',',')} Portion(en)`:''};
      $('#fR').oninput=info;suggest($('#fR'),q=>sugTop(R,q,r=>[nq(r.name),hay(r).z]).map(r=>({v:r.name,s:r.min+' Min.'})));$('#fP').oninput=info;info();
      $('#fOk').onclick=()=>{const r0=find(),p=pNum($('#fP').value)||1;if(!r0){toast('Bitte ein Rezept wählen');return}const r=viewR(r0)||r0;
        addEntry(u.id,{kind:'recipe',name:r.name,desc:String(p).replace('.',',')+' Portion(en)',amt:p,rid:r.id,t:$('#fT').value||'',n:nOfRecipe(r,p)});closeD();toast(r.name+' eingetragen')};
    }};
  $('#fSrc').onclick=e=>{const b=e.target.closest('[data-m]');if(b)mode(b.dataset.m)};
  mode(pre||'leb');
}
// Gerichte für „Frei eintragen“ (gerichte.js): g = übliche Portion in g, n = je 100 g; bei Ketten (m) mit c n = je Portion, ohne c (z. B. NORDSEE) je 100 g
const GCOL=['kcal','p','ch','f','fib','sugar','sfa','salt','alc'];
let GER=null;
function gerichte(){if(GER)return GER;GER=[];const top=new Set(GTOP);
  const vals=t=>t.split(',').map(Number),row=(txt,w)=>txt.trim().split('\n').forEach(l=>{const[n,g,c,al,v]=l.split('|');GER.push({name:n,g:+g,cat:GKAT[c],n:vals(v),q:nq(n),a:al?nq(al)+' ':'',w:w||(top.has(n)?-5:0)})});
  row(GREST,0);GMARKEN.trim().split('\n').forEach(l=>{const[n,c,v,h]=l.split('|');GER.push({name:n,g:h?+h:0,m:GKAT[c],c:!h,cat:GKAT[c],n:vals(v),q:nq(n),a:nq(GKAT[c])+' '+nq(GKAT[c]).replace(/ /g,''),w:3})});
  row(GBLS,7);return GER}
const gFac=(d,m)=>d.c?m:m/100;                       // m = Anzahl bei Ketten mit Portionsangabe (c), sonst Gramm
function freeDlg(u){
  openD(`<h2>Restaurant</h2><p class="note">${whoDay(u)}</p>
  <label class="fl">Was<input id="xN" placeholder="z. B. Döner, Kantinenessen"></label>
  <div id="xPort" class="hide"><div class="lbl" id="xPL"></div><div class="chips" id="xQ"></div><label class="fl" id="xGL"><span></span><input id="xG" type="number" inputmode="decimal" min="0"></label></div>
  <div class="grid2"><label class="fl">kcal<input id="xK" type="number" inputmode="numeric"></label><label class="fl">Eiweiß (g)<input id="xP" type="number" inputmode="decimal"></label><label class="fl">Kohlenhydrate (g)<input id="xC" type="number" inputmode="decimal"></label><label class="fl">Fett (g)<input id="xF" type="number" inputmode="decimal"></label></div>
  <p class="note" id="xI"></p>
  <div class="row"><button class="pri" id="xOk">Eintragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  const F=[['#xK',0,0],['#xP',1,1],['#xC',2,1],['#xF',3,1]];let sel=null,edited=false;
  const fill=()=>{const f=gFac(sel,pNum($('#xG').value)||0);for(const[s,i,d]of F)$(s).value=d?Math.round((sel.n[i]||0)*f*10)/10:Math.round(sel.n[i]*f);edited=false;
    $$('#xQ .chip').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===pNum($('#xG').value)))};
  const drop=()=>{sel=null;$('#xPort').classList.add('hide');$('#xI').textContent='';if(!edited)for(const[s]of F)$(s).value=''};
  const choose=d=>{sel=d;$('#xPort').classList.remove('hide');
    const r10=v=>Math.round(v/10)*10,o=d.c?[[1,'1×'],[2,'2×'],[3,'3×']]:d.m?[[100,'100 g'],[200,'200 g'],[300,'300 g']]:[[r10(d.g*.7),'Klein'],[d.g,'Normal'],[r10(d.g*1.35),'Groß']];
    $('#xPL').textContent=d.c?'Anzahl':d.m?'Menge':'Portion';$('#xQ').innerHTML=o.map(([g,t])=>`<button type="button" class="chip" data-g="${g}">${t}${d.m?'':` <span class="mute">${g} g</span>`}</button>`).join('');
    $('#xGL span').textContent=d.c?'Anzahl':'Menge (g)';$('#xG').value=d.c?1:d.g;
    $('#xI').textContent=d.c?`Angaben von ${d.m}`:d.m?`Angaben von ${d.m} je 100 g – Menge bitte schätzen.`:'Grober Richtwert, ± ein Drittel.';fill()};
  suggest($('#xN'),q=>sugTop(gerichte(),q,d=>[d.q,d.a,d.w]).map(d=>({v:d.name,s:d.c?d.m:d.m?d.m+' · je 100 g':`ca. ${d.g} g · ${d.cat}`,r:Math.round(d.n[0]*gFac(d,d.c?1:d.g))+(d.m&&!d.c?' kcal/100 g':' kcal'),o:d})),x=>choose(x.o));
  $('#xN').addEventListener('input',()=>{if(sel&&!$('#xN').value.startsWith(sel.name))drop()});
  $('#xQ').onclick=e=>{const b=e.target.closest('[data-g]');if(b){$('#xG').value=b.dataset.g;fill()}};
  $('#xG').oninput=()=>{if(sel)fill()};for(const[s]of F)$(s).oninput=()=>{edited=true};
  $('#xOk').onclick=()=>{const name=$('#xN').value.trim(),k=pNum($('#xK').value);if(!name||k==null||k<0||$('#xK').value===''){toast('Bitte Name und kcal angeben');return}
    const n=NZERO(),m=pNum($('#xG').value)||0;
    if(sel){const f=gFac(sel,m);GCOL.forEach((c,i)=>{if(i>3)n[NI[c]]=(sel.n[i]||0)*f});n[NI.na]=n[NI.salt]*400}
    n[NI.kcal]=k;n[NI.p]=pNum($('#xP').value)||0;n[NI.ch]=pNum($('#xC').value)||0;n[NI.f]=pNum($('#xF').value)||0;
    const desc=!sel?'frei eingetragen':(sel.c?`${fmtNum(m)}× ${sel.m}`:`ca. ${Math.round(m)} g`)+(edited?' · angepasst':sel.c?'':sel.m?' · '+sel.m:' · Richtwert');
    addEntry(u.id,{kind:'free',name,desc,amt:1,n});closeD();toast(name+' eingetragen')};
}
// Menge wählen: ein Tipp auf eine Menge trägt sofort ein (mit Vorrat: abziehen, öffnen, Kühlschrank)
function sipDlg(u,d,it){const D=DRK[d],def=D[2],rest=it?Math.round(toG(it)):null;
  const Q=[...new Set([100,150,200,250,330,500,750,1000,def])].sort((a,b)=>a-b);
  openD(`<h2>${esc(it?cleanName(it.name):D[1])}</h2><p class="note">${whoDay(u)}</p>${it?`<p class="note">Aus dem Vorrat · noch ${esc(fmtAmt(it.amt,it.unit))}${it.opened?' · offen':''}</p>`:''}
  <div class="sipq">${Q.map(v=>`<button class="${v===def?'pri':'sec'}" data-sip="${v}">${v} ml</button>`).join('')}${rest&&rest>0?`<button class="sec" data-sip="${rest}">Alles (${esc(fmtAmt(rest,'ml'))})</button>`:''}</div>
  <label class="fl">Andere Menge (ml)<input id="sM" type="number" inputmode="numeric" placeholder="${def}"></label>
  <p class="note" id="sI" aria-live="polite"></p>
  <div class="row"><button class="pri" id="sOk">Eintragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  const info=()=>{const ml=pNum($('#sM').value)||def;$('#sI').textContent=`${fmtN(ml)} ml: ${Math.round(nOfDrink(d,ml)[NI.kcal])} kcal${NUTR_DRINK[d]&&NUTR_DRINK[d][NI.alc]>.5?' · enthält Alkohol':''}`};$('#sM').oninput=info;info();
  const go=ml=>{if(!(ml>0))return;closeD();if(it&&items.includes(it))drinkFrom(u,it,ml);else{addEntry(u.id,{kind:'drink',name:D[1],desc:ml+' ml',amt:ml,drink:d,n:nOfDrink(d,ml)});toast(D[1]+' eingetragen')}};
  $$('[data-sip]').forEach(b=>b.onclick=()=>go(+b.dataset.sip));$('#sOk').onclick=()=>go(pNum($('#sM').value)||def)}
// Getränk gewählt (Kachel oder Auswahl): liegt so etwas im Vorrat (z. B. O-Saft), wird es von dort genommen; weiter mit der Menge
function pickDrink(u,{ds:id,dr:d}){const it=id?items.find(i=>i.id===id):drinkStock().find(x=>drinkOf(x)===d);if(id&&!it)return;sipDlg(u,it?drinkOf(it):d,it)}
function drinkDlg(u){const S=drinkStock();
  openD(`<h2>Getränk</h2><p class="note">${whoDay(u)}</p>
  ${S.length?`<div class="lbl">Aus dem Vorrat</div><div class="chips wrapc hdr hstock">${S.map(it=>`<button class="chip${it.opened?' opn':''}" data-ds="${it.id}">${esc(cleanName(it.name))}<span class="mute">noch ${esc(fmtAmt(it.amt,it.unit))}${it.opened?' · offen':''}</span></button>`).join('')}</div><div class="lbl">Sonstiges</div>`:''}
  <div class="chips wrapc hdr">${DRINKS.map(d=>`<button class="chip" data-dr="${d[0]}">${esc(d[1])}<span class="mute">${d[2]} ml</span></button>`).join('')}</div>`);
  $$('#dlgIn [data-ds],#dlgIn [data-dr]').forEach(b=>b.onclick=()=>pickDrink(u,b.dataset))}
// Aus dem Rezept heraus: „Gegessen eintragen“
function eatDlg(r,P){
  if(!users.length){toast('Lege zuerst unter „Heute“ eine Person an');show('heu');renderHeute();return}
  openD(`<h2>Gegessen eintragen</h2><p class="note">${esc(r.name)} · heute</p>
  <div class="lbl">Wer hat gegessen?</div><div class="ehs">${users.map(x=>`<label class="eh"><input type="checkbox" data-eu="${x.id}" ${x.id===(curU()||{}).id?'checked':''}> <span>${esc(x.name)}</span><input type="number" inputmode="decimal" step="0.5" min="0.5" value="1" data-ep="${x.id}" aria-label="Portionen"> <span class="mute">Port.</span></label>`).join('')}</div>
  <p class="note">Pro Portion: ${Math.round(nOfRecipe(r,1)[NI.kcal])} kcal, ${fmtN(nOfRecipe(r,1)[NI.p])} g Eiweiß (Rezept für ${r.srv} Portionen).</p>
  <div class="row"><button class="pri" id="eOk">Eintragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  $('#eOk').onclick=()=>{let c=0;const d0=hDate;hDate=today();
    for(const b of $$('[data-eu]'))if(b.checked){const p=pNum($(`[data-ep="${b.dataset.eu}"]`).value)||1;
      const e={kind:'recipe',name:r.name,desc:String(p).replace('.',',')+' Portion(en)',amt:p,rid:r.id,n:nOfRecipe(r,p),id:Math.random().toString(36).slice(2,9)};
      const d=new Date();e.t=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
      dlog[b.dataset.eu]=dlog[b.dataset.eu]||{};(dlog[b.dataset.eu][today()]=dlog[b.dataset.eu][today()]||[]).push(e);c++}
    hDate=d0;saveH();closeD();renderDay();toast(c?`Für ${c} ${c===1?'Person':'Personen'} eingetragen`:'Niemand ausgewählt')};
}

$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg'||e.target.closest('[data-close]'))closeD()});
let tT;
// act: optionaler zweiter Knopf [Text, Aktion], z. B. „Speichern“ – dann bleibt der Hinweis länger stehen
function toast(t,undo,act){$('#tTxt').textContent=t;$('#tUndo').classList.toggle('hide',!undo);$('#tAct').classList.toggle('hide',!act);$('#toast').classList.toggle('ask',!!act);
  if(act){$('#tAct').textContent=act[0];$('#tAct').onclick=()=>{$('#toast').classList.add('hide');act[1]()}}$('#toast').classList.remove('hide');
  $('#tUndo').onclick=()=>{undo();$('#toast').classList.add('hide')};clearTimeout(tT);tT=setTimeout(()=>$('#toast').classList.add('hide'),act?10000:6000)}
const snapshot=()=>{const s=clone({items,staples,shop,hist,bons,rate});return()=>{rate=s.rate;saveRate();items=s.items;staples=s.staples;shop=s.shop;hist=s.hist;bons=s.bons;save();renderAll()}};
// wie snapshot, nimmt aber auch Tagebuch-Einträge zurück
const snapLog=()=>{const u=snapshot(),d=clone(dlog);return()=>{dlog=d;saveH();u()}};
const catOpts=(sel,emptyTxt='unbekannt / ohne Zuordnung')=>`<option value="">${emptyTxt}</option>`+Object.entries(CATS).map(([cid,[cn]])=>
  `<optgroup label="${esc(cn)}">`+Object.values(K).filter(k=>k.cat===cid).sort((a,b)=>a.name.localeCompare(b.name,'de')).map(c=>`<option value="${c.id}" ${c.id===sel?'selected':''}>${esc(c.name)}</option>`).join('')+'</optgroup>').join('');
const unitOpts=sel=>UNITS.map(u=>`<option value="${u}" ${u===sel?'selected':''}>${u==='Pck'?'Packung':u}</option>`).join('');
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){
  const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e2){}ta.remove();return ok}}

// ================= Rezepte =================
let fMiss=9,fSort='ablauf',fMeal='',mealAll=false,fIng=null,fQ='';
// Grundlage (Mehrfachauswahl, ODER verknüpft) und Dauer – gelten wie alle „Jetzt“-Filter bis zum Neustart (früher gespeichert: kk-base, kk-time)
const BASES=[['nudeln','Nudeln',r=>r.ings.some(x=>(x.id==='nudeln'||x.id==='tortellini')&&!x.opt)],['reis','Reis',r=>r.ings.some(x=>x.id==='reis'&&!x.opt)],
  ['kartoffeln','Kartoffeln',r=>r.ings.some(x=>['kartoffel','suesskartoffel','pommes','gnocchi'].includes(x.id)&&!x.opt)],
  ['pizza','Pizza & Flammkuchen',r=>/pizza|flammkuchen/i.test(r.name)||r.ings.some(x=>x.id==='pizza')],
  ['brot','Brot & Wraps',r=>r.ings.some(x=>['brot','toast','broetchen','baguette','wraps','knaecke','croissant'].includes(x.id)&&!x.opt)],
  ['couscous','Couscous & Bulgur',r=>r.ings.some(x=>x.id==='couscous')],
  ['huelsen','Hülsenfrüchte',r=>r.ings.some(x=>['linsen','kidney','kichererbsen'].includes(x.id)&&!x.opt)],
  ['eier','Eierspeisen',r=>r.ings.some(x=>x.id==='eier'&&!x.opt&&x.g>=100)],
  ['suppe','Suppen & Eintöpfe',r=>/suppe|eintopf|minestrone|gulasch|chili|curry/i.test(r.name)],
  ['salat','Salate',r=>/salat|bowl/i.test(r.name)],
  ['ofen','Aus dem Ofen',r=>/ofen|auflauf|gratin|lasagne|überbacken|gebacken|blech|muffins/i.test(r.name)],
  ['suess','Süßes',r=>/pfannkuchen|pancake|kaiserschmarrn|milchreis|pudding|porridge|bananenbrot|french toast|obstsalat|joghurt|müsli|quark|bowl/i.test(r.name)]];
let fBase=[],fTime=0,fProt=0;
const nq=s=>norm(s).replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
// Suche: jedes Wort muss im Rezeptnamen, in einer Zutat (auch deren Suchbegriffen) oder in den Schritten vorkommen
const RHAY={};
function hay(r){if(RHAY[r.id])return RHAY[r.id];const ids=r.ings.map(x=>x.id).filter(i=>K[i]);
  return RHAY[r.id]={n:' '+nq(r.name)+' ',z:' '+nq(ids.map(i=>K[i].name).join(' '))+' ',a:' '+nq(ids.map(i=>K[i].al.slice(0,12).join(' ')).join(' '))+' ',s:' '+nq(r.steps.join(' '))+' '}}
// Ernährungswörter in der Suche wirken wie ein Filter („vegan bolognese“)
const QDIET={vegan:'vegan',vegane:'vegan',veganes:'vegan',vegetarisch:'veg',vegetarische:'veg',veggie:'veg',vegetarier:'veg',pescetarisch:'pesc',glutenfrei:'gf',glutenfreie:'gf',zöliakie:'gf',fleischlos:'veg',ohne:null,mit:null};
function matchR(r,q){const w=nq(q).split(' ').filter(Boolean);if(!w.length)return 1;const h=hay(r);let sc=0;
  for(const t of w){
    if(t in QDIET){const m=QDIET[t];if(m==='gf'){if(!gfR(r))return 0;sc+=1;continue}if(m){if(!viewR1(r,m)||(m!=='pesc'&&r.ings.some(x=>!x.opt&&!dietOk(dietIng(x.id),m)&&!(m==='vegan'&&VEGAN_SWAP[x.id]))))return 0;sc+=1}continue}
    const st=t.length>=8?t.slice(0,-2):t.length>=6?t.slice(0,-1):t;
    if(h.n.includes(st))sc+=4;else if(h.z.includes(st))sc+=3;else if(st.length>=4&&h.a.includes(st))sc+=1;else if(st.length>=5&&h.s.includes(st))sc+=1;else return 0}
  return sc}
const BREAKFAST_R=new Set(['Rührei mit Tomaten auf Toast','Overnight Oats mit Joghurt','Bananen-Hafer-Pancakes','Avocado-Ei-Brot','Apfel-Zimt-Quark','Eiersalat-Brot','Gemüse-Omelett','Shakshuka',...R.filter(r=>r.fr).map(r=>r.name)]);
// ---- Tageszeit: Was passt wann? ----
// f = Frühstück, w = warmes Essen, k = kaltes/leichtes Essen, s = süßes Mittagessen, n = Nachtisch/Beilage (nur unter „Alle“)
const R_WARM_F=/shakshuka|omelett/i,R_KALT=/griechischer salat|eiersalat|couscous-salat|hummus-wraps|bruschetta|^tomate-mozzarella$|gemüse-wraps|kartoffelsalat|nudelsalat|thunfisch-salat|caesar|wurstsalat|brotzeit|käsebrot/i,
  R_SUESS=/pfannkuchen|kaiserschmarrn|milchreis/i,R_NEBEN=/tomaten-gurken-salat|^krautsalat|obstsalat|bananenbrot|pudding/i;
function kindOf(r){const n=r.name,k=new Set();
  if(r.kinds){for(const x of r.kinds)k.add(x);return k} // neue Rezepte bringen ihre Art mit
  if(r.own){ // eigene Rezepte: aus Name, Zutaten und Schritten ablesen; im Zweifel passt es immer
    const t=n+' '+r.steps.join(' ');
    if(/frühstück|müsli|porridge|oats|rührei|toast|pancake|joghurt/i.test(n))k.add('f');
    if(/dessert|nachtisch|kuchen|pudding|tiramisu|creme|eis\b|keks|muffin|torte/i.test(n))k.add('n');
    else if(/salat|brotzeit|sandwich/i.test(n))k.add('k');
    else if(/koch|brat|back|ofen|pfanne|topf|erhitz|grill|anschwitz|dünst|köchel/i.test(t))k.add('w');
    if(!k.size)['f','w','k'].forEach(x=>k.add(x));return k}
  if(R_NEBEN.test(n)){k.add('n');if(/obstsalat/i.test(n))k.add('f');return k}
  if(BREAKFAST_R.has(n))k.add('f');
  if(R_SUESS.test(n))k.add('s');else if(R_KALT.test(n))k.add('k');else if(!k.has('f')||R_WARM_F.test(n))k.add('w');
  return k}
// [Name, passende Arten in Reihenfolge (zuerst = wird empfohlen), Überschrift]
const MEALS={frueh:['Frühstück',['f'],'zum Frühstück'],mittag:['Mittag',['w','k','s'],'für heute Mittag'],abend:['Abend',['w','k'],'für heute Abend'],alle:['Alle',null,'für heute']};
// bis 11 Uhr Frühstück, 11–14 Uhr Mittag, danach warmes Essen
const mealNow=()=>{const h=new Date().getHours();return h>=4&&h<11?'frueh':h>=11&&h<14?'mittag':'abend'};
const mealCur=()=>fMeal||mealNow();
const mealRank=(r,m)=>{const L=MEALS[m][1];if(!L)return 0;const k=kindOf(r),i=L.findIndex(x=>k.has(x));return i};
// ---- Ernährungs-Filter (bleibt gespeichert, bis man ihn ändert) ----
// Zutat: m = Fleisch, f = Fisch, t = tierisch aber vegetarisch (Milch, Ei, Käse, Honig …), v = vegan
const DIET_T=new Set(['nussnougat','eier','butter','joghurt','quark','schmand','milch','sahne','pudding','honig','mayo','kekse','kuchen','croissant','schokolade','pizza','pesto','eis','feinkostsalat','dips','fertiggericht','tortellini','tkfertig','fertigsauce','pfannkuchen','babynahrung','proteinpulver']);
const dietIng=id=>{if(id==='sushi')return'f';const c=catOf(id);if(c==='fleisch'||id==='gummi'||id==='maultaschen')return'm';if(c==='fisch')return'f';if(c==='kaese'||DIET_T.has(id))return't';return'v'};
const DIETS=[['alle','Alle'],['veg','Vegetarisch'],['vegan','Vegan'],['pesc','Pescetarisch'],['fisch','Mit Fisch'],['fleisch','Mit Fleisch']];
const DIET_NAME=Object.fromEntries(DIETS);
const VEGAN_SWAP={milch:'pflanzendrink',butter:'margarine',sahne:'pflanzendrink'};   // bei „Vegan“ automatisch getauscht
let fDiets=(()=>{try{const d=localStorage.getItem('kk-diet');if(!d)return[];if(d[0]==='[')return JSON.parse(d).filter(x=>DIETS.some(y=>y[0]===x&&x!=='alle'));return d!=='alle'&&DIETS.some(x=>x[0]===d)?[d]:[]}catch(e){return[]}})();
const dietOk=(c,m)=>m==='veg'?c!=='m'&&c!=='f':m==='vegan'?c==='v':m==='pesc'?c!=='m':true;
// Rezept so, wie es zum Filter passt: unpassende optionale Zutaten fallen weg, bei vegan Milch/Butter/Sahne getauscht; passt es nicht -> null
// Gluten: diese Zutaten enthalten (meist) Gluten. Bei GF_SWAP gibt es eine übliche glutenfreie Variante.
const GLUTEN=new Set(['maultaschen','tortellini','griess','fischstaebchen','nudeln','toast','brot','wraps','haferflocken','gnocchi','mehl','pommes','pizza','broetchen','baguette','croissant','knaecke','kuchen','couscous','muesli','sojasauce','bier','kekse','fertiggericht','tkfertig','paniermehl','teig','fleischersatz','pfannkuchen','fertigsauce','sushi']);
const GF_SWAP={tortellini:'glutenfreie Tortellini',fischstaebchen:'glutenfreie Fischstäbchen',paniermehl:'glutenfreies Paniermehl',teig:'glutenfreier Teig',nudeln:'glutenfreie Nudeln',mehl:'glutenfreies Mehl',brot:'glutenfreies Brot',toast:'glutenfreies Toastbrot',broetchen:'glutenfreie Brötchen',baguette:'glutenfreies Baguette',wraps:'Mais-Tortillas',sojasauce:'Tamari (glutenfrei)',haferflocken:'glutenfreie Haferflocken',couscous:'Quinoa oder Hirse',gnocchi:'glutenfreie Gnocchi'};
let fGF=load('kk-gf',false);
const isGF=r=>!r.ings.some(x=>!x.opt&&GLUTEN.has(x.id))&&!txtBad(r.staples,'gf');
// Gewürzzeile an Kommas trennen, aber nicht in „1,2 l Brühe“
const stSplit=t=>String(t||'').split(/,(?!\d)\s*/).filter(Boolean);
const txtX={},txtHit=(t,m)=>{const g=txtX[m]||(txtX[m]=new RegExp(TXT_REGEL[m].x,'gi'));return String(t).replace(TXT_OK,' ').match(g)||[]};
// Passt ein Stück der Gewürzzeile nicht zum Filter m? Nur genauer Benanntes (Brühe) zählt nicht
const txtNo=(h,m)=>TXT_REGEL[m].s.some(s=>!s[3]&&s[0].test(h.replace(TXT_OK,' ')))||txtHit(h,m).length>0;
const txtBad=(st,m)=>stSplit(st).some(p=>p.split(/ oder /).every(h=>txtNo(h,m)));
// Gewürzzeile passend machen: „Honig oder Ahornsirup“ -> die erlaubte Hälfte, sonst Ersatz; geht beides nicht -> null (Rezept fällt weg)
function txtSwap(r,m){const T=TXT_REGEL[m];if(!T)return r;let bad=false;const sw=[...(r.sw||[])];
  const one=h=>{for(const s of T.s)if(s[0].test(h.replace(TXT_OK,x=>'§'.repeat(x.length)))){const n=h.replace(s[0],s[2]);if(!s[3]){sw.push([s[1],s[2]]);if(txtNo(n,m))bad=true}h=n}else if(s[3])h=h.replace(s[0],s[2]);if(txtNo(h,m))bad=true;return h};
  const staples=stSplit(r.staples).map(p=>{const H=p.split(/ oder /),k=H.filter(h=>!txtNo(h,m));
    if(k.length<H.length&&k.length){for(const h of H)if(!k.includes(h))sw.push([h.replace(/ (zum|nach) .*/,''),k[0].replace(/ (zum|nach) .*/,'')]);H.splice(0,9,...k)}
    return H.map(one).join(' oder ')}).join(', ');
  return bad?null:{...r,staples,sw,fm:[...(r.fm||[]),m]}}
const swTxt=r=>[...new Set((r.sw||[]).filter(([a,b])=>!b.includes(a)).map(([a,b])=>b+' statt '+a))].join(', ');
function viewGF(r){return fGF&&r?gfR(r):r}
function gfR(r){r=txtSwap(r,'gf');if(!r)return null;const ings=[],drop=[...(r.drop||[])];
  for(const x of r.ings){if(!GLUTEN.has(x.id))ings.push(x);else if(GF_SWAP[x.id])ings.push({...x,gf:GF_SWAP[x.id]});else if(x.opt)drop.push(x);else return null}
  return{...r,ings,drop}}
const gfTxt=x=>(x.alt?' <i>→ '+esc(x.alt)+'</i>':'')+(x.gf?' <i>→ '+esc(x.gf)+'</i>':'');
// Unbekannte Zutaten kann kein Filter beurteilen: bei vegan/vegetarisch/glutenfrei fällt das Rezept raus, bei „Isst nicht“ zählt der Name
function xOk(r){if(!r||!r.extra)return true;if(fGF||(fDiets.length&&fDiets.every(d=>d!=='fisch'&&d!=='fleisch')))return false;const N=noSet();
  return!N.on||!r.extra.some(x=>!x.opt&&(noWord(x.n,[...N.words,...N.txt])||(N.ids.has('hack')&&/fleisch|wurst|schinken|speck|salami/.test(nq(x.n)))))}
function viewR(r){if(!xOk(r))return null;if(!fDiets.length)return viewGF(viewNo(r));for(const m of fDiets){const v=viewNo(viewR1(r,m),m),w=v&&viewGF(v);if(w)return w}return null}
// ---- „Isst nicht“ aus den Profilen (Regeln in vorlieben.js) ----
// Gespeichert je Person in u.no: 'g:ei' = Gruppe, 'i:zucchini' = Zutat, 't:koriander' = eigenes Stichwort. Gilt zusammen mit jedem Filter.
let noOff=load('kk-nooff',[]),noC=null;
const NO_OPTS=[...Object.entries(NO_GRP).map(([k,g])=>({k:'g:'+k,n:g.n,q:nq(g.n),a:g.a.join(' '),s:'ganze Gruppe'})),
  ...Object.values(K).filter(k=>k.cat!=='nonfood'&&!Object.values(NO_GRP).some(g=>g.ids.length===1&&g.ids[0]===k.id)).map(k=>({k:'i:'+k.id,n:k.name,q:nq(k.name),a:k.al.join(' '),s:catName(k.id)}))];
const noExact=q=>{const o=NO_OPTS.find(o=>o.q===q)||NO_OPTS.find(o=>o.k[0]==='g'&&NO_GRP[o.k.slice(2)].a.includes(q)&&!['milch','fisch','fleisch'].includes(q)&&NO_GRP[o.k.slice(2)].ids.length===1);return o?o.k:null};
const noKey=v=>noExact(nq(v))||(nq(v)?'t:'+v.trim().slice(0,40):null);
const noName=k=>{const i=k.slice(2);return k[0]==='g'?(NO_GRP[i]||{n:i}).n:k[0]==='i'?(K[i]||{name:i}).name:i};
const noUsers=()=>users.filter(u=>u.no&&u.no.length);
function noSet(){if(noC)return noC;const N={on:false,ids:new Set(),vars:{},words:[],gw:[],txt:[],who:[]};
  for(const u of noUsers()){if(noOff.includes(u.id))continue;N.on=true;N.who.push(u.name);
    for(const k of u.no){const i=k.slice(2);
      if(k[0]==='g'&&NO_GRP[i]){const g=NO_GRP[i];g.ids.forEach(x=>N.ids.add(x));N.words.push(...g.w);for(const x in g.v||{})(N.vars[x]=N.vars[x]||[]).push(g.v[x])}
      else if(k[0]==='i'&&K[i]){N.ids.add(i);N.words.push(...noStems(i))}
      else if(k[0]==='t'&&nq(i)){const w=nq(i),st=w.length>=6?w.replace(/(en|n|e|s)$/,''):w;N.txt.push(st);N.words.push(st)}}}
  for(const u of noUsers())if(!noOff.includes(u.id))for(const k of u.no)if(k[0]==='g'&&NO_GRP[k.slice(2)])N.gw.push(...NO_GRP[k.slice(2)].w);
  return noC=N}
function noStems(id){return K[id].name.split(/[\/&(,]/).map(x=>nq(x).split(' ')[0]).filter(w=>w.length>=4&&w!=='sonstiges').map(w=>w.length>=6?w.replace(/(en|n|e|s)$/,''):w)}
const noHero=(r,id)=>{const n=nq(r.name);return NO_HERO[id]?NO_HERO[id].test(n):noStems(id).some(w=>n.includes(w))};
const noWord=(t,ws)=>{const h=' '+nq(t).replace(/paprikapulver/g,'');return ws.some(w=>w.length<=3?(h+' ').includes(' '+w+' '):h.includes(' '+w))};
// Ei: als Bindung oder in Teig ersetzbar, sonst nicht
function eggSwap(r,x){const n=nq(r.name);if(/eigelb|eiweiss|eischnee|steif schlagen|spiegelei|ruehrei/.test(nq(r.steps.join(' '))))return null; // Mousse, Schnee, Eier pur: geht nicht ohne
  if(/pfannkuchen|pancake|bananenbrot|muffin|brownie|(?<!zwiebel)kuchen/.test(n))return'Apfelmus (60 g je Ei)';if(/puffer/.test(n))return'Speisestärke (1 EL je Ei)';
  if(x.g*2/r.srv<=60)return/schnitzel|nugget|camembert/.test(n)?'Mehl mit Wasser verrührt, zum Panieren':'Paniermehl mit etwas Wasser, zum Binden';return null}
// passende Sorte für eine Zutat („milchfreie Sorte“), bei [Muster, Hinweis] nur, wenn das Rezept sie so nennt
const noVar=(r,id)=>[...new Set((noSet().vars[id]||[]).map(v=>Array.isArray(v)?v[0].test(nq(r.name+' '+r.steps.join(' ')))?v[1]:'':v).filter(Boolean))].join(', ');
function viewNo(r,mode){const N=noSet();if(!r||!N.on)return r;
  if(N.ids.has('hack')&&N.ids.has('haehnchen')&&!mode){r=txtSwap(r,'pesc');if(!r)return null;r={...r,staples:stSplit(r.staples).map(p=>p.replace(TXT_BRUEHE[0],TXT_BRUEHE[2])).join(', ')}}
  if(N.txt.length&&noWord(r.name,N.txt))return null;
  const ings=[],nodrop=[],repl=[],has=id=>r.ings.some(y=>y.id===id)||ings.some(y=>y.id===id);
  for(const x of r.ings){
    // Stichwort meint genau diese Sorte (z. B. „Lachs“ bei Fisch) und kommt im Rezept vor
    const own=N.txt.some(t=>(' '+K[x.id].al.join(' ')).includes(' '+t)&&noWord(K[x.id].name+' '+r.steps.join(' '),[t]));
    if(!N.ids.has(x.id)&&!own){const v=noVar(r,x.id);ings.push(v?{...x,alt:[x.alt,v].filter(Boolean).join(', ')}:x);continue}
    if(x.opt){nodrop.push(K[x.id].name);continue}
    const free=NO_FREE.has(x.id);if(!free&&noHero(r,x.id))return null;
    if(x.id==='eier'){const t=eggSwap(r,x);if(!t)return null;repl.push({id:x.id,txt:fGF?t.replace(/^(Paniermehl|Mehl)/,'glutenfreies $1'):t});continue}
    const okId=id=>K[id]&&!N.ids.has(id)&&(!mode||mode==='fisch'||mode==='fleisch'||dietOk(dietIng(id),mode))&&!(fGF&&GLUTEN.has(id)&&!GF_SWAP[id])&&!N.txt.some(t=>noWord(K[id].name,[t]));
    const L=(NO_SWAP[x.id]||[]).filter(okId),t=L.find(id=>!has(id));
    if(t)ings.push({...x,id:t,alt:noVar(r,t)||undefined,from:x.from||x.id,no:x.id,g:x.id==='kokosmilch'&&t==='sahne'?Math.round(x.g*.5):x.g}); // Sahne ist fetter: halbe Menge, Rest Wasser
    else if(x.id==='hack'&&/chili|bolognese|lasagne/.test(nq(r.name))&&okId('linsen')&&!has('linsen'))ings.push({...x,id:'linsen',from:'hack',no:'hack',g:Math.round(x.g*.5)});
    else if(x.id in NO_OMIT){if(NO_OMIT[x.id])repl.push({id:x.id,txt:NO_OMIT[x.id]});else nodrop.push(K[x.id].name)}
    else if(L.length&&catOf(x.id)==='gemuese')nodrop.push(K[x.id].name);
    else return null}
  if(!ings.some(x=>!x.opt)&&!r.extra)return null;
  if(mode==='fisch'&&!ings.some(x=>!x.opt&&dietIng(x.id)==='f')||mode==='fleisch'&&!ings.some(x=>!x.opt&&dietIng(x.id)==='m'))return null;
  // Gewürze usw.: „Honig oder Ahornsirup“ -> die erlaubte Hälfte bleibt, sonst weglassen
  const sw=[...(r.sw||[])],staples=stSplit(r.staples).map(p=>{if(!noWord(p,N.words))return p;const H=p.split(/ oder /),k=H.filter(h=>!noWord(h,N.words));if(H.length>1&&k.length){for(const h of H)if(!k.includes(h))sw.push([h,k[0]]);return k.join(' oder ')}nodrop.push(p);return''}).filter(Boolean).join(', ');
  return{...r,ings,staples,nodrop,repl,sw}}
// Hinweis an einem Kochschritt, wenn dort eine ersetzte oder weggelassene Zutat steht
// Wörter, unter denen eine Zutat in den Schritten steht (auch „Schinken“, „Käse“)
const stWords=id=>[...noStems(id),...(KOCHWORT[id]||[])];
function noStep(r,s){const out=[];
  for(const x of r.ings)if(x.no&&noWord(s,stWords(x.no)))out.push(`${K[x.id].name} statt ${K[x.no].name}${x.no==='kokosmilch'&&x.id==='sahne'?', mit gleich viel Wasser':''}`);
  for(const x of r.ings)if(x.alt&&!x.no&&noWord(s,stWords(x.id)))out.push(x.alt);
  for(const o of r.repl||[])if(noWord(s,o.id==='eier'?['ei','eier','eiern']:noStems(o.id)))out.push(`${o.txt} statt ${K[o.id].name}`);
  for(const m of r.fm||[])for(const[re,w,t,soft]of TXT_REGEL[m].s)if(re.test(s.replace(TXT_OK,' '))&&!(w==='Brühe'&&/brühe/i.test(r.staples)))out.push(m==='gf'?(re.exec(s)?re.exec(s)[0].replace(re,t):t):soft?t:`${t} statt ${w}`);
  for(const[a,b]of r.sw||[])if(noWord(s,[nq(a).split(' ')[0]])&&!out.some(o=>o.includes(' statt '+a)||o===b))out.push(b.includes(a)?b:`${b} statt ${a}`);
  for(const x of r.drop||[]){const w=K[x.id].name.split(/[ /(,]/)[0].toLowerCase();if(w.length>=4&&s.toLowerCase().includes(w.slice(0,4)))out.push('ohne '+K[x.id].name)}
  // Steht im Schritt noch etwas, das nicht zum Filter passt und oben nicht ersetzt ist („mit Käse bestreuen“, „Spiegelei“)
  for(const m of r.fm||[])for(const h of txtHit(s,m)){const w=(s.match(new RegExp('[\\wäöüÄÖÜßéè-]*'+h.replace(/[^\wäöüßéè]/g,'.')+'[\\wäöüßéè-]*','i'))||[h])[0];if(!out.some(o=>o.toLowerCase().includes(h.toLowerCase().slice(0,4))))out.push('ohne '+w)}
  for(const d of r.nodrop||[])if(noWord(s,[nq(d).split(' ')[0].replace(/(en|n|e)$/,'')].filter(w=>w.length>=4)))out.push(`ohne ${d}`);
  // „Isst nicht“: Wörter der Gruppe, die oben noch nicht vorkommen („Spiegelei“, „Käse“, „Wein“); ab 5 Buchstaben auch mitten im Wort („Kräuterquark“)
  if((r.nodrop||[]).length||(r.repl||[]).length||r.ings.some(x=>x.no||x.alt))for(const h of s.replace(TXT_OK,' ').match(/[A-Za-zÄÖÜäöüßéè]+/g)||[]){const q=nq(h),g=noSet().gw.find(w=>w.length<5?q===w:q.includes(w));
    if(g&&!out.some(o=>nq(o).includes(g)))out.push('ohne '+h)}
  return[...new Set(out)]}
function noLabel(){const N=noSet();if(!N.on)return'';const L=[...new Set(noUsers().filter(u=>!noOff.includes(u.id)).flatMap(u=>u.no.map(noName)))];return'ohne '+L.slice(0,4).join(', ')+(L.length>4?' u. a.':'')}
// Nach Änderungen: Rezepte neu filtern; nicht mehr passende Tage im Wochenplan neu wählen („Behalten“ bleibt)
function noChanged(){noC=null;for(const k in RHAY)delete RHAY[k];
  if(plan&&plan.days&&noSet().on){const bad=plan.days.filter(x=>{const r=R.find(y=>y.id===x.rid);return r&&!x.lock&&!viewNo(r)});
    if(bad.length){const keep={},lk={};for(const x of plan.days)if(!bad.includes(x)){keep[x.d]=x.rid;lk[x.d]=x.lock}
      plan.days=buildPlan(plan.start,plan.n,keep).map(x=>({...x,lock:!!lk[x.d]}));store('kk-plan',plan)}}
  fltAll()}
function viewR1(r,fDiet){
  if(fDiet==='fisch')return r.ings.some(x=>!x.opt&&dietIng(x.id)==='f')?r:null;
  if(fDiet==='fleisch')return r.ings.some(x=>!x.opt&&dietIng(x.id)==='m')?r:null;
  r=txtSwap(r,fDiet);if(!r)return null;const ings=[],drop=[],so=DIET_SORTE[fDiet]||{};
  for(let x of r.ings){if(fDiet==='vegan'&&VEGAN_SWAP[x.id])x={...x,id:VEGAN_SWAP[x.id],from:x.id};if(so[x.id])x={...x,alt:so[x.id]};
    if(dietOk(dietIng(x.id),fDiet))ings.push(x);else if(x.opt)drop.push(x);else return null}
  return{...r,ings,drop,mode:fDiet};
}
// Kennzeichnung fürs Rezept (nach Filter): vegan / vegetarisch / Fisch / Fleisch
function dietTag(r){return dietTag0(r)+(r.ings.some(x=>x.no||x.alt)||(r.repl||[]).length||(r.sw||[]).length?'<span class="dtag swp">mit Ersatz</span>':'')+((r.drop||[]).filter(x=>!x.gf&&noHero(r,x.id)).map(x=>`<span class="dtag swp">ohne ${esc(shortN(x.id))}</span>`).join(''))+(fGF&&(r.ings.some(x=>x.gf)||(r.sw||[]).some(s=>/glutenfrei/.test(s[1])))?'<span class="dtag gf">glutenfrei möglich</span>':fGF&&isGF(r)?'<span class="dtag gf">glutenfrei</span>':'')}
function dietTag0(r){if(r.extra)return'';const c=new Set(r.ings.filter(x=>!x.opt).map(x=>dietIng(x.id)));
  return c.has('m')?'':c.has('f')?'<span class="dtag fish">Fisch</span>':c.has('t')||txtBad(r.staples,'vegan')?txtBad(r.staples,'veg')?'':'<span class="dtag veg">vegetarisch</span>':'<span class="dtag vegan">vegan</span>'}
function setDiet(d){if(d==='alle')fDiets=[];else fDiets=fDiets.includes(d)?fDiets.filter(x=>x!==d):[...fDiets,d];
  try{localStorage.setItem('kk-diet',JSON.stringify(fDiets))}catch(e){}fltAll()}
const dietLabel=()=>fDiets.map(d=>DIET_NAME[d]).join(' oder ');
function setGF(v){fGF=v;store('kk-gf',fGF);fltAll()}
// „Immer“-Filter gelten auch für Angebote und Wochenplan
function fltAll(){renderRez();renderAngebote();if(typeof renderPlan==='function')renderPlan()}
// ================= Sterne und „zuletzt gekocht“ =================
// rate[Rezept-ID] = {s: {Personen-ID: Sterne 1–5} („_“ = ohne Profil), c: zuletzt gekocht am, n: wie oft gekocht}
let rate=load('kk-rate',{}),fStar=0,fWho='',rateC=null;
const rWho=()=>users.length?users.map(u=>u.id):['_'];
function saveRate(){store('kk-rate',rate);rateC=null;autoBackup()}
const starBy=(id,u)=>((rate[id]||{}).s||{})[u]||0;
// Gemeinsam: Durchschnitt, aber wem es nicht schmeckt, der zählt stärker (Mitte aus Durchschnitt und schlechtester Bewertung)
function starOf(id){if(fWho)return starBy(id,fWho);const L=rWho().map(u=>starBy(id,u)).filter(Boolean);if(!L.length)return 0;
  return Math.round((L.reduce((a,b)=>a+b,0)/L.length+Math.min(...L))/2*10)/10}
// Zuletzt = gekocht oder im Tagebuch gegessen (aufgewärmte Reste zählen nicht)
function rateInfo(){if(rateC)return rateC;const last={};for(const id in rate)if(rate[id].c)last[id]=rate[id].c;
  const lim=addDays(-30);for(const u in dlog)for(const d in dlog[u])if(d>=lim&&d<=today())for(const e of dlog[u][d])if(e.kind==='recipe'&&e.rid&&!/\(Rest\)$/.test(e.name)&&!(last[e.rid]>=d))last[e.rid]=d;
  // Geschmack: Zutaten aus gut bewerteten Rezepten helfen auch unbewerteten (erst ab 5 Bewertungen, zurückhaltend)
  const t={};let n=0;for(const r of R){const s=starOf(r.id);if(!s)continue;n++;for(const x of r.ings)if(!x.opt){const o=t[x.id]=t[x.id]||[0,0];o[0]+=s-3;o[1]++}}
  return rateC={last,taste:n>=5?t:null}}
const daysAgo=id=>{const d=rateInfo().last[id];return d?Math.max(0,-left(d)):null};
const agoTxt=n=>n===0?'heute':n===1?'gestern':'vor '+n+' Tagen';
function rateAdj(r){const s=starOf(r.id),I=rateInfo(),d=daysAgo(r.id);let v=0;
  if(s){const T=[0,-260,-90,5,25,45],a=Math.floor(s);v=T[a]+(s-a)*((T[a+1]||T[a])-T[a])}
  else if(I.taste){const L=r.ings.filter(x=>!x.opt&&I.taste[x.id]);if(L.length)v=Math.max(-15,Math.min(15,L.reduce((a,x)=>a+I.taste[x.id][0]/(I.taste[x.id][1]+2),0)/L.length*12))}
  if(d!=null&&d<14)v-=170*(1-d/14);return v}
function cooked(id){const o=rate[id]=rate[id]||{};if(o.c!==today())o.n=(o.n||0)+1;o.c=today();saveRate()}
const starRow=id=>`<div class="rsts" data-rid="${id}">${rWho().map(u=>{const x=users.find(y=>y.id===u);return`<div class="rst" data-u="${u}" role="group" aria-label="Bewertung${x?' '+esc(x.name):''}">${x&&users.length>1?`<span class="rsn">${esc(x.name)}</span>`:''}${[1,2,3,4,5].map(n=>`<button data-rs="${n}" aria-label="${n} ${n===1?'Stern':'Sterne'}" aria-pressed="${starBy(id,u)>=n}">${icon('star')}</button>`).join('')}</div>`}).join('')}</div>`;
// Nochmal auf den gewählten Stern tippen nimmt die Bewertung zurück
$('#dlgIn').addEventListener('click',e=>{const b=e.target.closest('[data-rs]');if(!b)return;const u=b.closest('.rst').dataset.u,w=b.closest('.rsts'),id=w.dataset.rid,n=+b.dataset.rs,o=rate[id]=rate[id]||{};
  o.s={...o.s};if(o.s[u]===n)delete o.s[u];else o.s[u]=n;if(!Object.keys(o.s).length)delete o.s;if(!Object.keys(o).length)delete rate[id];saveRate();w.outerHTML=starRow(id);renderRez()});
// Kürzel einer Person: Anfangsbuchstabe, bei Gleichstand zwei
const uIni=u=>{const n=u.name.trim(),a=n.charAt(0).toUpperCase();return users.some(x=>x.id!==u.id&&x.name.trim().charAt(0).toUpperCase()===a)?n.slice(0,2):a};
const rateTag=id=>{const d=daysAgo(id),L=rWho().map(u=>[users.find(x=>x.id===u),starBy(id,u)]).filter(x=>x[1]);
  return L.map(([u,n])=>` <span class="rsm" aria-label="${u?esc(u.name)+' ':''}${n} Sterne">${icon('star','sm')}${n}${u&&users.length>1?`<i>${esc(uIni(u))}</i>`:''}</span>`).join('')+(d!=null&&d<14?` <span class="dtag ago">${agoTxt(d)}</span>`:'')};
function evalR(r,P){
  const f=P/r.srv,have=[],miss=[],low=[];let old=0,urg=0,kcal=0,p=0,ch=0,fat=0,can=Infinity;
  for(const x of r.ings){
    const S=src(x.id,r),g=S.g,need=gx(x,f);
    const inv=items.filter(i=>i.ing===S.id).sort((a,b)=>left(a.exp)-left(b.exp))[0];
    const n=(inv&&inv.nut)||K[S.id];
    if(g>0){have.push(x);const F=items.filter(i=>i.ing===S.id&&plain(i)&&left(i.exp)>=0),d=Math.min(999,...F.map(i=>left(i.exp)));if(d<=4)urg+=(5-d)*(x.opt?.5:1);if(F.some(i=>i.opened))urg+=3*(x.opt?.5:1);
      if(!x.opt&&isOld(S,need))old++;
      if(!x.opt){if(g<need*.9)low.push(x);can=Math.min(can,g/(x.g/r.srv))}}
    else if(!x.opt){miss.push(x);can=0}
    if(g>0||!x.opt){kcal+=(n.kcal||0)*x.g/100;p+=(n.p||0)*x.g/100;ch+=(n.ch||0)*x.g/100;fat+=(n.f||0)*x.g/100}
  }
  const req=r.ings.filter(x=>!x.opt).length;
  const xm=missX(r).length;if(xm)can=0;
  return{r,have,miss,low,xm,urg,old,can:can===Infinity?0:Math.floor(can+1e-9),
    score:(req?(req-miss.length-old)/req*100:0)+urg*12-(miss.length+xm)*20-low.length*8+have.length*2+rateAdj(r),
    kcal:Math.round(kcal/r.srv),p:Math.round(p/r.srv),ch:Math.round(ch/r.srv),f:Math.round(fat/r.srv)};
}
// Zutat als Text: grün = da, orange = wenig oder bald fällig, rot = muss heute/morgen weg, gestrichelt = fehlt
const shortN=id=>K[id].name.replace(/\s*\(.*?\)/g,'').trim();
const rezN=(id,r)=>{const h=r?(r.name+' '+r.steps.join(' ')).toLowerCase():'';return(KTXT[id]||[]).find(w=>w!=='Currywurst'&&h.includes(w.toLowerCase()))||KN[id]||shortN(id)};
function ingChip(x,P,r){
  const S=src(x.id,r),g=S.g,need=gx(x,P/r.srv),st=x.from?x.from:S.sub?x.id:null,sub=st?' <i>statt '+esc(rezN(st,r))+'</i>':'';
  if(g<=0)return x.opt?'':`<span class="ig miss">${esc(rezN(x.id,r))}${x.from?sub:''}${gfTxt(x)}</span>`;
  if(S.inc)return`<span class="ig ok">${esc(rezN(x.id,r))} <i>im ${esc(cleanName(S.vName))}</i></span>`;
  const d=soonest(S.id),alt=isOld(S,need),few=g<need*.9&&!x.opt,c=few||(d>1&&d<=3)?'few':d<=1?'hot':'ok';
  return`<span class="ig ${c}">${esc(S.vr?cleanName(S.vName):S.sub?KN[S.id]||shortN(S.id):rezN(S.id,r))}${few?' <i>wenig</i>':''}${alt?' <i>abgelaufen</i>':''}${sub}${gfTxt(x)}</span>`;
}
// Zutaten auf der Karte: Fehlendes zuerst (rot gestrichelt), dann Knappes („wenig“), dann der Rest – ersetzt die frühere Zeile „Fehlt: …“
const cardIngs=r=>[...r.ings.map(x=>ingChip(x,portions,r)),...(r.extra||[]).map(x=>xChips({extra:[x]}))].filter(Boolean).map((h,i)=>[h.includes('ig miss')?0:h.includes('<i>wenig</i>')?1:2,i,h]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2]).join('');
// Infozeile der Karte: passt in eine Zeile, vegetarisch/vegan als Blatt
const cardDiet=r=>dietTag(r).replace('<span class="dtag veg">vegetarisch</span>',`<span class="leaf" role="img" aria-label="vegetarisch">${icon('leaf','sm')}</span>`).replace('<span class="dtag vegan">vegan</span>',`<span class="leaf">${icon('leaf','sm')}vegan</span>`);
const cardPrice=r=>{const p=rPrice(r);return p.e>0?` <span>·</span> ${eur(p.e)}${ofTag(p)}`:''};
const missN=e=>e.miss.length+e.xm+e.low.length;
const xChips=r=>(r.extra||[]).map(x=>hasX(x)?`<span class="ig ok">${esc(x.n)}</span>`:x.opt?'':`<span class="ig miss">${esc(x.n)}</span>`).join('');
// Name in einer Zeile: lange Namen etwas kleiner
const hTit=n=>`<h3${n.length>31?' class="xs"':n.length>25?' class="sm"':''}>${esc(n)}</h3>`;
// Karte für Liste und „Gespeichert“
function rCard(e){const mc=missN(e),pc=e.miss.length+e.xm?'red':mc?'orange':e.can>=portions?'green':'orange';
  return`<div class="rw" data-r="${e.r.id}"${isPin(e.r.id)?' data-pinned="1"':''}><button class="rc" data-r="${e.r.id}">
      <div class="rch">${hTit(e.r.name)}</div>
      <div class="meta">${icon('clock','sm')} ${e.r.min} Min. <span>·</span> ${e.kcal} kcal <span>·</span> ${e.p} g Eiweiß</div>
      <div class="meta m2"><span class="pill ${pc}" aria-label="${mc?mc+' fehlt':'reicht für '+e.can+' Portionen'}">${mc?(mc===1?'1 fehlt':mc+' fehlen'):icon('users','sm')+' '+Math.min(e.can,20)+(e.can>20?'+':'')}</span>${cardPrice(e.r).replace(' <span>·</span> ','')}${cardDiet(e.r)}${e.r.own?' <span class="dtag own">Meins</span>':''}${rateTag(e.r.id)}</div>
      <div class="ings">${cardIngs(e.r)}</div>
    </button>${savBtn(e.r.id)}${pinBtn(e.r.id)}</div>`}
const pinBtn=id=>`<button class="rpin" data-pin="${id}" aria-pressed="${isPin(id)}" aria-label="${isPin(id)?'Pin lösen':'Anpinnen'}">${icon('pin')}</button>`;
function renderRez(){
  if(rBusy()){rLate=true;return} // nicht mitten im Wischen neu zeichnen
  if(!fStar||users.length<2||!users.some(u=>u.id===fWho))fWho='';if(!own.length)fOwn=false;if(fSort==='budget'&&!budget)fSort='ablauf';
  rateC=null;
  $('#pNum').textContent=portions;
  const pre=R.map(viewR).filter(r=>r&&fNowOk(r));
  const M=mealCur();$('#fMealB').innerHTML=Object.entries(MEALS).map(([k,v])=>`<button data-me="${k}" aria-selected="${M===k}" role="tab">${v[0]}</button>`).join('');
  const fehlt=missN;
  const by={ablauf:(a,b)=>b.score-a.score,protein:(a,b)=>b.p-a.p||b.score-a.score,pdichte:(a,b)=>b.p/Math.max(b.kcal,1)-a.p/Math.max(a.kcal,1)||b.p-a.p,kcal:(a,b)=>a.kcal-b.kcal,zeit:(a,b)=>a.r.min-b.r.min,sterne:(a,b)=>starOf(b.r.id)-starOf(a.r.id)||b.score-a.score,
    preis:(a,b)=>rPrice(a.r).e-rPrice(b.r).e||b.score-a.score,
    budget:(a,b)=>{const pm=perMeal()||9e9,oa=rPrice(a.r).e<=pm,ob=rPrice(b.r).e<=pm;return (ob-oa)||(nutriFit(b.r)+b.score/200)-(nutriFit(a.r)+a.score/200)}};
  daySync();rSug=!fQ.trim()&&!fOwn&&!fIng;const pins=rSug?pinL.map(id=>R.find(r=>r.id===id)).filter(Boolean):[],gap=rSug&&typeof weekGap==='function'?weekGap():null;
  let L,near=false,all,every=null,hitN=0;
  if(fQ.trim()){ // Suche: alle passenden Rezepte, auch wenn nichts davon im Vorrat ist
    all=pre.map(r=>({r,m:matchR(r,fQ)})).filter(x=>x.m>0).map(x=>{const e=evalR(x.r,portions);e.m=x.m;return e}).filter(e=>fehlt(e)<=fMiss&&e.p>=fProt);hitN=all.length;
    L=all.sort((a,b)=>b.m-a.m||fehlt(a)-fehlt(b)||by[fSort](a,b));
  }else{
    // „Meine“ und „Rezepte mit …“ zeigen alles, sonst zählt die Tageszeit
    const anyT=fOwn||fIng;
    all=pre.map(r=>evalR(r,portions)).filter(e=>fOwn||e.have.length>0);for(const e of all)e.mr=anyT?0:mealRank(e.r,M);all=all.filter(e=>e.mr>=0&&e.p>=fProt);hitN=all.filter(e=>fehlt(e)<=fMiss).length;
    if(rSug){all=all.filter(e=>!isPin(e.r.id));for(const e of all)e.ds=dayScore(e,gap);every=all;all=all.filter(e=>!isSkip(e.r.id))}
    L=all.filter(e=>fehlt(e)<=fMiss);
    // weggewischt, bis kaum noch etwas übrig ist: die nächstbesten Rezepte rücken nach
    if(rSug&&L.length<6&&skipD.ids.length){const h=new Set(L);L.push(...all.filter(e=>!h.has(e)).sort((a,b)=>fehlt(a)-fehlt(b)||b.ds-a.ds).slice(0,6-L.length))}
    if(!L.length&&all.length){L=all.sort(by.ablauf).slice(0,6);near=true}
    // erst was ganz da ist, dann 1 fehlt, dann mehr; darin Warmes vor Kaltem, dann die gewählte Sortierung
    else L.sort((a,b)=>Math.min(fehlt(a),2)-Math.min(fehlt(b),2)||!!a.old-!!b.old||(fSort==='ablauf'?a.mr-b.mr||(rSug?b.ds-a.ds:0):0)||by[fSort](a,b));
  }
  drawFlt(hitN);
  const extra=(typeof restHtml==='function'?restHtml():'')+'',topL=rSug?topRank(all.filter(e=>!e.mr&&(near||fehlt(e)<=fMiss))):[],topN=rSug?topThree(topL,every,[M,portions,tasteSet]):[],tid=new Set(topN);if(tid.size)L=L.filter(e=>!tid.has(e.r.id)); // Empfehlungen nicht doppelt zeigen
  // Überschriften je Gruppe; bei „2 oder mehr fehlen“ erst die besten 8
  const grp=!fQ.trim()&&!near,gi=e=>Math.min(fehlt(e),2),far=grp?L.filter(e=>gi(e)===2):[];
  const full=L;let cut=0;if(rSug&&grp&&fSort==='ablauf'&&!mealAll){const c=[0,0,0],n=L.length;L=L.filter(e=>c[gi(e)]++<DAYCAP[gi(e)]);cut=n-L.length}
  else if(far.length>10&&!mealAll&&!fOwn){cut=far.length-8;L=L.slice(0,L.length-cut)}
  if(rSug){ // jede Kachel ist ein Platz, an dem man blättern kann; die Plätze bleiben, bis sich Vorrat, Filter oder Tag ändern
    const key=JSON.stringify([today(),M,fSort,fMiss,fStar,fProt,fWho,mealAll,fDiets,fBase,fTime,fGF,portions,[...noSet().ids],noSet().txt,near,items.map(i=>[i.ing,i.amt,i.unit,i.exp,i.var,i.cookOk])]);
    slP={E:new Map(every.map(e=>[e.r.id,e])),top:topL,topK:topN.k,full:[...full,...every.filter(e=>!full.includes(e)).sort((a,b)=>fehlt(a)-fehlt(b)||b.ds-a.ds)],grp};
    if(!slots||slotKey!==key){slotKey=key;slots=[...topN.map(id=>({t:1,g:-1,h:[id],i:0})),...L.map(e=>({g:gi(e),h:[e.r.id],i:0}))]}
    else slots=slots.filter(s=>{if(slP.E.has(slId(s)))return true;s.h=s.h.filter(x=>slP.E.has(x));s.i=0;const n=slPick(s);if(!n)return false;s.h=[n];return true});
    topKeep();
    const cur=new Set(slots.map(slId));cut=mealAll?0:cut&&full.filter(e=>!cur.has(e.r.id)).length;if(!mealAll)noteShown([...cur])}
  const pinH=pins.length?`<h3 class="rgh">Angepinnt</h3>`+pins.map(r=>rCard(evalR(viewR(r)||r,portions))).join(''):'';
  const gh=(e,i)=>grp&&(!i||gi(L[i-1])!==gi(e))?`<h3 class="rgh">${SLG[gi(e)]}</h3>`:'';
  const sl=rSug?slots.filter(s=>!s.t):[],topS=rSug?slots.filter(s=>s.t):[];RL.classList.toggle('wisch',rSug);
  $('#rList').innerHTML=pinH+extra+(topS.length?`<div class="empf"><h3>${icon('star','sm')}<span>${topS.length>1?topS.length+' Empfehlungen':'Empfehlung'} ${MEALS[M][2]}</span></h3>${topS.map(slHtml).join('')}</div>`:'')+(topS.length&&sl.length?R_SEP:'')+(near&&(!rSug||sl.length)?'<p class="note pad">Hier fehlt am wenigsten:</p>':'')+((rSug?sl.length:L.length)?(rSug?sl.map((s,i)=>(grp&&(!i||sl[i-1].g!==s.g)?`<h3 class="rgh" data-g="${s.g}">${slHead(s.g)}</h3>`:'')+slHtml(s)):L.map((e,i)=>gh(e,i)+rCard(e))).join('')+(cut?`<button class="sec rmore" id="rMore">${cut} weitere anzeigen</button>`:''):extra&&grp||topS.length?'':rEmpty(every,pins));
  if(cut)$('#rMore').onclick=()=>{mealAll=true;renderRez()};
  rHint();
}
function chips(el,opts,get,set){if(!el)return; // Filterfenster zu: nichts zu zeichnen
  el.innerHTML=opts.map(([v,t])=>`<button class="chip" data-v="${v}" aria-pressed="${get()==v}">${t}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;set(isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v);chips(el,opts,get,set);renderRez()};
}
// ---- Filter: „Jetzt“ gilt bis zum Neustart, „Immer“ bleibt gespeichert. Ein Fenster, und jede aktive Wahl steht als Chip über der Liste. ----
const F_SORT=[['ablauf','Läuft bald ab'],['protein','Viel Eiweiß'],['pdichte','Eiweiß je kcal'],['kcal','Wenig kcal'],['zeit','Schnell'],['sterne','Beste Sterne'],['preis','Günstig'],['budget','Bestes fürs Budget']],
  F_MISS=[[9,'Egal'],[0,'Alles da'],[1,'max. 1 fehlt'],[2,'max. 2 fehlen']],F_TIME=[[0,'Egal'],[15,'bis 15 Min.'],[30,'bis 30 Min.'],[45,'bis 45 Min.']],F_PROT=[[0,'Egal'],[20,'ab 20 g'],[30,'ab 30 g'],[40,'ab 40 g']],F_STAR=[[0,'Egal'],[3,'ab 3 ★'],[4,'ab 4 ★'],[5,'5 ★'],[-1,'noch ohne']];
const fTxt=(L,v)=>(L.find(x=>x[0]===v)||[0,''])[1],noTxt=u=>'ohne '+u.no.slice(0,3).map(noName).join(', ')+(u.no.length>3?' …':'');
const fNowOk=r=>(!fOwn||r.own)&&(!fBase.length||fBase.some(b=>BASES.find(x=>x[0]===b)[2](r)))&&(!fTime||r.min<=fTime)&&(!fStar||(fStar<0?!starOf(r.id):starOf(r.id)>=fStar))&&(!fIng||r.ings.some(x=>src(x.id).id===fIng||x.id===fIng));
// Aktive Filter als [Art, Wert, Text]
function fNow(){const w=users.find(u=>u.id===fWho);return[...(fIng?[['ing','','mit '+K[fIng].name]]:[]),...(fOwn?[['own','','Meine']]:[]),...(fMiss!==9?[['miss',9,fTxt(F_MISS,fMiss)]]:[]),...(fTime?[['time',0,fTxt(F_TIME,fTime)]]:[]),...(fProt?[['prot',0,'Eiweiß '+fTxt(F_PROT,fProt)]]:[]),
  ...fBase.map(b=>['base',b,fTxt(BASES,b)]),...(fStar?[['star',0,(fStar<0?'ohne Sterne':fTxt(F_STAR,fStar))+(w?' '+w.name:'')]]:[])]}
function fAlw(){return[...fDiets.map(d=>['diet',d,DIET_NAME[d]]),...(fGF?[['gf','','Glutenfrei']]:[]),...noUsers().filter(u=>!noOff.includes(u.id)).map(u=>['no',u.id,u.name+': '+noTxt(u)])]}
function fSet(k,v){
  if(k==='diet'){if(v==='alle'&&fGF){fGF=false;store('kk-gf',false)}return setDiet(v)}
  if(k==='gf')return setGF(!fGF);
  if(k==='no'){noOff=noOff.includes(v)?noOff.filter(x=>x!==v):[...noOff,v];store('kk-nooff',noOff);return noChanged()}
  if(k==='sort'){if(v==='budget'&&!budget)return fBudget();fSort=v}
  else if(k==='ing')fIng=null;else if(k==='own')fOwn=!fOwn;else if(k==='miss')fMiss=+v;else if(k==='time')fTime=+v;else if(k==='prot')fProt=+v;else if(k==='star')fStar=+v;else if(k==='who')fWho=v;
  else if(k==='base')fBase=!v?[]:fBase.includes(v)?fBase.filter(x=>x!==v):[...fBase,v];
  renderRez()}
// Nach Budget sortieren geht erst mit gespeichertem Budget; beim Abbrechen bleibt die alte Sortierung
function fBudget(){budgetDlg(()=>{if(budget){fSort='budget';renderRez()}})}
function fReset(meal){fIng=null;fOwn=false;fMiss=9;fTime=0;fProt=0;fBase=[];fStar=0;fWho='';if(meal)fMeal='alle';renderRez()}
let fHitN=0;
function drawFlt(n){fHitN=n;const N=fNow(),b=$('#fN');b.textContent=N.length;b.classList.toggle('hide',!N.length);$('#fBtn').setAttribute('aria-label',N.length?`Filter, ${N.length} aktiv`:'Filter');
  $('#fAct').innerHTML=[...N.map(x=>[x,'']),...fAlw().map(x=>[x,' im'])].map(([[k,v,t],c])=>`<button class="fa${c}" data-f="${k}" data-v="${esc(String(v))}" aria-label="${esc(t)} entfernen"><span>${esc(t)}</span>${icon('x','sm')}</button>`).join('');
  $('#rCount').textContent=n||items.length?`${n} ${fQ.trim()?'Treffer':n===1?'Rezept':'Rezepte'}${fSort!=='ablauf'?' · '+fTxt(F_SORT,fSort):''}`:'';fDraw()}
$('#fAct').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const{f,v}=b.dataset,t=b.textContent.trim();fSet(f,v);
  if(f==='diet'||f==='gf'||f==='no')toast(t+' – aus',()=>fSet(f,v))}; // „Immer“ bleibt gespeichert, deshalb mit Rückgängig
// Fenster
function fltDlg(){const sec=(t,id,c='')=>`<div class="lbl">${t}</div><div class="chips wrapc${c}" id="${id}" role="group" aria-label="${t}"></div>`;
  openD(`<h2>Filter</h2><div id="fWin">
  <h3>Sortieren</h3><div class="fgrp"><div class="chips wrapc" id="fSort" role="group" aria-label="Sortieren"></div></div>
  <h3>Jetzt <small>bis zum Neustart</small></h3><div class="fgrp">${sec('Was da sein muss','fMiss')}${sec('Dauer','fTime')}${sec('Eiweiß pro Portion','fProt')}${sec('Grundlage','fBase')}${sec('Sterne','fStar')}<div class="chips wrapc" id="fWho" role="group" aria-label="Sterne von"></div><div id="fOwnW">${sec('Eigene','fOwn')}</div></div>
  <h3>Immer <small>bleibt gespeichert</small></h3><div class="fgrp">${sec('Ernährung','fDiet')}<div id="fNo"></div></div>
  </div><div class="ffoot"><button class="sec" id="fRst">Zurücksetzen</button><button class="pri" id="fShow" data-close></button></div>`);
  $('#fWin').onclick=e=>{const b=e.target.closest('[data-f]');if(b)fSet(b.dataset.f,b.dataset.v)};
  $('#fRst').onclick=()=>fReset();fDraw()}
function fDraw(){if(!$('#fWin')||$('#dlg').classList.contains('hide'))return;
  const a=document.activeElement,q=a&&a.dataset&&a.dataset.f&&$('#fWin').contains(a)?`#fWin [data-f="${a.dataset.f}"][data-v="${a.dataset.v}"]`:'';
  const put=(id,k,L,on)=>$(id).innerHTML=L.map(([v,t])=>`<button class="chip" data-f="${k}" data-v="${esc(String(v))}" aria-pressed="${on(v)}">${esc(t)}</button>`).join('');
  put('#fSort','sort',F_SORT,v=>fSort===v);put('#fMiss','miss',F_MISS,v=>fMiss===v);put('#fTime','time',F_TIME,v=>fTime===v);put('#fProt','prot',F_PROT,v=>fProt===v);
  put('#fBase','base',[['','Alle'],...BASES],v=>v?fBase.includes(v):!fBase.length);put('#fStar','star',F_STAR,v=>fStar===v);
  $('#fWho').classList.toggle('hide',!fStar||users.length<2);put('#fWho','who',[['','Zusammen'],...users.map(u=>[u.id,u.name])],v=>fWho===v);
  $('#fOwnW').classList.toggle('hide',!own.length);put('#fOwn','own',[['','Meine '+own.length]],()=>fOwn);
  put('#fDiet','diet',DIETS,v=>v==='alle'?!fDiets.length&&!fGF:fDiets.includes(v));$('#fDiet').insertAdjacentHTML('beforeend',`<button class="chip" data-f="gf" data-v="" aria-pressed="${!!fGF}">Glutenfrei</button>`);
  $('#fNo').innerHTML=noUsers().map(u=>`<button class="swt" role="switch" data-f="no" data-v="${esc(u.id)}" aria-checked="${!noOff.includes(u.id)}"><span>${esc(u.name)}<small>${esc(noTxt(u))}</small></span><i></i></button>`).join('');
  $('#fRst').disabled=!fNow().length;$('#fShow').textContent=fHitN?`${fHitN} ${fHitN===1?'Rezept':'Rezepte'} zeigen`:'Kein Rezept passt';
  if(q){const b=$(q);if(b)b.focus({preventScroll:true})}}
$('#fBtn').onclick=fltDlg;
// Gäbe es ohne „Jetzt“-Filter Treffer? alw = „Immer“-Filter gelten, meal = Mahlzeit gilt
function fHits(alw,meal){const M=mealCur();return R.some(r0=>{const r=alw?viewR(r0):r0;if(!r)return false;if(fQ.trim())return matchR(r,fQ)>0;
  return evalR(r,portions).have.length>0&&(!meal||mealRank(r,M)>=0)})}
function rEmpty(every,pins){const q=fQ.trim();
  if(!items.length&&!q)return`<div class="empty">Dein Vorrat ist noch leer.<br><br><button class="pri" data-e="vor">Vorrat füllen</button></div>`;
  if(every&&every.length)return`<div class="empty">Für heute alles durchgeblättert.<div class="row"><button class="pri" data-e="skip">Nochmal zeigen</button></div></div>`;
  if(pins.length&&fHitN)return'';
  const N=fNow(),A=fAlw(),a=N.length&&fHits(true,true),m=!a&&!q&&mealCur()!=='alle'&&fHits(true,false),w=!a&&!m&&A.length&&fHits(false,false),F=[...N,...A].map(x=>x[2]);
  return`<div class="empty">${q?`Nichts zu „${esc(q)}“ gefunden.`:'Kein Rezept passt.'}${F.length?`<p class="fakt">Aktiv: <b>${esc(F.join(' · '))}</b></p>`:''}<div class="row">${a?'<button class="pri" data-e="rst">Filter zurücksetzen</button>':m?`<button class="pri" data-e="meal">${N.length?'Filter zurücksetzen':'Alle Mahlzeiten'}</button>`:w?'<button class="pri" data-e="flt">Filter öffnen</button>':''}${q?'<button class="sec" data-e="q">Suche leeren</button>':''}</div></div>`}
$('#rList').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;const k=b.dataset.e;
  if(k==='rst')fReset();else if(k==='meal')fReset(true);else if(k==='flt')fltDlg();else if(k==='q')$('#rQx').click();else if(k==='vor')show('kue');else if(k==='skip'){skipD.ids=[];store('kk-skip',skipD);slots=null;renderRez()}});
$('#fMealB').onclick=e=>{const b=e.target.closest('[data-me]');if(!b)return;fMeal=b.dataset.me===mealNow()?'':b.dataset.me;mealAll=false;renderRez()};
let qT=null;$('#rQ').oninput=e=>{fQ=e.target.value;$('#rQx').classList.toggle('hide',!fQ);clearTimeout(qT);qT=setTimeout(renderRez,120)};
$('#rQx').onclick=()=>{fQ='';$('#rQ').value='';$('#rQx').classList.add('hide');renderRez()};
const setPortions=n=>{portions=Math.max(1,Math.min(12,n));store(LSK.srv,portions);renderRez()};
$('#pMinus').onclick=()=>setPortions(portions-1);$('#pPlus').onclick=()=>setPortions(portions+1);

// ================= Eigene Rezepte =================
// Gespeichert in kk-recipes; jede Zutat ist mit dem Katalog verknüpft (dieselben IDs wie im Vorrat). Dadurch gelten Vorschläge,
// Einkaufsliste, Nährwerte, Filter und Verbrauch genauso wie bei den mitgelieferten Rezepten.
migFein();
let own=load('kk-recipes',[]),fOwn=false,ownDraft=null;
const RU=['g','ml','Stk','EL','TL','Zehe','Scheibe','Dose','Flasche','Pck','Beutel','Becher','Glas','Bund'];
const rG=(a,u,id)=>a*(u==='EL'?15:u==='TL'?5:u==='Zehe'?5:unitG(u,id));
const qNum=v=>{const x=Math.round(v*4)/4;return v<10&&FR[x%1]?(Math.floor(x)||'')+FR[x%1]:fmtNum(v<10?Math.round(v*10)/10:Math.round(v))};
// Portionen skalieren: Würziges wächst unterproportional (doppelte Menge ≠ doppelt Salz/Knoblauch),
// Packungen wie Blätterteig werden auf ganze Packungen gerundet, alles andere linear
const SUBS=new Set(['gewuerz','knoblauch','chili','kraeuter','ingwer','bruehe','senf','sojasauce','essig','pesto','oel','ketchup','mayo','zitrone','limette','fertigsauce','algen','suessstoff']);
const PACKS=new Set(['teig']);
const QSUB=new Set(['TL','EL','Prise','Msp','Zehe','Zehen','Bund','Blatt','Spritzer','Schuss','Stängel','Zweig','Zweige']);
function gx(x,f){const g=x.g||0;if(!(f>0)||f===1)return g;const id=x.id;
  if(SUBS.has(id))return g*Math.pow(f,f>1?.8:.9);
  if(PACKS.has(id)){const pk=pw(id);if(pk>0)return Math.max(pk,Math.ceil(g*f/pk-.25)*pk)}
  return g*f}
const qS=(x,f)=>!x.q?0:QSUB.has(x.q.unit)?x.q.amt*Math.pow(f,f>1?.8:.9):x.q.amt*f;
const qTxt=(x,f)=>x.q&&!x.no&&!x.from?qNum(qS(x,f))+' '+x.q.unit:Math.round(gx(x,f))+' g';
function syncOwn(){for(let i=R.length-1;i>=0;i--)if(R[i].own)R.splice(i,1);for(const k in RHAY)delete RHAY[k];
  for(const o of own){const ings=(o.ings||[]).filter(x=>K[x.id]).map(x=>({id:x.id,g:rG(x.amt,x.unit,x.id),opt:!!x.opt,n:x.n||undefined,q:{amt:x.amt,unit:x.unit}}));
    // Was die App nicht kennt, bleibt mit Name und Menge dabei (ohne Nährwerte)
    const extra=(o.ings||[]).filter(x=>!K[x.id]&&x.n).map(x=>({n:x.n,opt:!!x.opt,q:{amt:x.amt,unit:x.unit}}));
    if(ings.length||extra.length)R.push({id:o.id,name:o.name,min:o.min||30,srv:o.srv||2,ings,extra:extra.length?extra:undefined,staples:o.staples||'',steps:o.steps||[],fr:false,own:true})}}
const hasX=x=>{const k=nameKey(x.n);return items.some(i=>i.amt>0&&nameKey(i.name)===k)};
const missX=r=>(r.extra||[]).filter(x=>!x.opt&&!hasX(x));
function saveOwn(){store('kk-recipes',own);syncOwn();autoBackup();renderRez();renderPlan()}
// „200 g Mehl“, „2 Zehen Knoblauch“, „1/2 Zwiebel“ -> Menge, Einheit, Zutat
const RUW={g:'g',gr:'g',gramm:'g',kg:'kg',ml:'ml',cl:'cl',dl:'dl',l:'l',liter:'l',el:'EL',essloeffel:'EL',tl:'TL',teeloeffel:'TL',stk:'Stk',stueck:'Stk',st:'Stk',pck:'Pck',pkg:'Pck',packung:'Pck',packungen:'Pck',paeckchen:'Pck',dose:'Dose',dosen:'Dose',flasche:'Flasche',flaschen:'Flasche',fl:'Flasche',beutel:'Beutel',glas:'Glas',glaeser:'Glas',becher:'Becher',bund:'Bund',scheibe:'Scheibe',scheiben:'Scheibe',zehe:'Zehe',zehen:'Zehe',prise:'Prise',prisen:'Prise',tasse:'Tasse',tassen:'Tasse'};
// Würziges und Kleinkram: wird als Text geführt, nicht mit dem Vorrat abgeglichen
const SPICE=/^(salz|pfeffer|zimt|muskat|curry(pulver)?|paprikapulver|oregano|thymian|rosmarin|kreuzkuemmel|kurkuma|lorbeer\w*|tomatenmark|paniermehl|semmelbroesel|backpulver|natron|hefe|trockenhefe|vanill\w*|speisestaerke|staerke|wasser)$/;
// shop: Einkaufsliste, dort sind auch Wasser und Gewürze Artikel mit Menge
function parseIng(t,shop){
  const raw=String(t).replace(/^[\s•*–-]+/,'').trim();
  t=String(t).replace(/^[\s•*–-]+/,'').replace(/\s+/g,' ').trim();let opt=false;t=t.replace(/\(?\boptional\b\)?/i,()=>{opt=true;return''}).trim();
  t=t.replace(/(\d)\s*([½¼¾])/,(m,a,b)=>+a+{'½':.5,'¼':.25,'¾':.75}[b]).replace(/[½¼¾]/,m=>({'½':'0.5','¼':'0.25','¾':'0.75'}[m])).replace(/^(\d+)\s*\/\s*(\d+)/,(m,a,b)=>b>0?String(a/b):m);
  t=t.replace(/^((?:ca\.?\s*)?[\d.,–-]+\s*)(?:kleine|große|grosse|mittelgroße|halbe)[rsn]?\s+(?=(?:Dosen?|Flaschen?|Gl[aä]s(?:er)?|Becher|Pck|Packung(?:en)?|P[aä]ckchen|Beutel|Bund|Scheiben?|Tassen?)\b)/i,'$1');
  let amt=null,unit=null,name=t;const m=t.match(/^(?:ca\.?\s*)?(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*\d+(?:[.,]\d+)?)?\s*([a-zA-ZäöüÄÖÜß]+\.?)?\s*(.*)$/);
  if(m){amt=+m[1].replace(',','.');const u=RUW[nq(m[2]||'')];if(u){unit=u;name=m[3]}else name=((m[2]||'')+' '+m[3]).trim()}
  else{const p=t.match(/^(prise|etwas)\s+(.+)$/i);if(p){unit='Prise';name=p[2]}}
  name=name.replace(/,.*$/,'').replace(/\(.*?\)/g,'').replace(/^(kleine|große|grosse|mittelgroße|frische|reife)[rsn]?\s+/i,'').trim();
  if(!name)return null;
  if(unit==='kg'||unit==='l'){amt*=1000;unit=unit==='kg'?'g':'ml'}else if(unit==='cl'){amt*=10;unit='ml'}else if(unit==='dl'){amt*=100;unit='ml'}else if(unit==='Tasse'){amt*=200;unit='ml'}
  const n=nq(name),ln=learnedOf(name),k=ln&&K[ln.ing]?K[ln.ing]:Object.values(K).find(k=>nq(k.name)===n)||Object.values(K).find(k=>k.al.includes(n)),id=/zehe/.test(n)&&/knobl/.test(n)?'knoblauch':k?k.id:match(name);
  if(/zehe/.test(n))unit='Zehe';
  if(!shop&&(unit==='Prise'||SPICE.test(n)||['gewuerz','oel','bruehe','essig'].includes(id)))return{spice:raw};
  if(!unit)unit=amt!=null||!id||isNF(id)?'Stk':PIECE.has(id)?'Stk':'g';
  return{id:id&&!isNF(id)?id:null,n:name,amt:amt||(unit==='g'||unit==='ml'?100:1),unit,opt}}
function ownDlg(id){
  const ed=id&&own.find(o=>o.id===id),d=ed?clone(ed):ownDraft||(ownDraft={id:'e'+uid(),name:'',min:30,srv:portions,ings:[],staples:'',steps:[]});
  openD(`<h2>${ed?'Rezept ändern':'Eigenes Rezept'}</h2>
  <input id="oN" value="${esc(d.name)}" placeholder="Name, z. B. Omas Auflauf" aria-label="Name" autocomplete="off">
  <div class="grid2 ogr"><label class="oq">${icon('clock')}<input id="oM" type="number" inputmode="numeric" min="1" value="${d.min}" aria-label="Minuten"><span>Min.</span></label><label class="oq">${icon('users')}<input id="oS" type="number" inputmode="numeric" min="1" max="12" value="${d.srv}" aria-label="Portionen"><span>Port.</span></label></div>
  <h3>Zutaten</h3>
  <div class="ostk" id="oStk" aria-label="Aus dem Vorrat hinzufügen"></div>
  <div class="addrow"><input id="oI" placeholder="z. B. 200 g Mehl" aria-label="Zutat hinzufügen" autocomplete="off" enterkeyhint="done"><button class="sec" id="oIA" aria-label="Zutat hinzufügen">${icon('plus')}</button></div>
  <div id="oL"></div><div id="oB" role="status"></div>
  <label class="oq ospc"><input id="oG" value="${esc(d.staples)}" placeholder="Gewürze, Öl, Brühe" aria-label="Gewürze, Öl, Brühe"></label>
  <h3>Zubereitung</h3><div id="oT"></div><button class="sec" id="oTA">${icon('plus','sm')} Schritt</button>
  <div class="row"><button class="pri" id="oOk">Speichern</button>${ed?`<button class="sec danger" id="oDel">${icon('trash','sm')} Löschen</button>`:''}</div>`);
  const spice=t=>{const g=$('#oG');g.value=(g.value.trim()?g.value.trim()+', ':'')+t;d.staples=g.value};
  const add=p=>{if(!p)return;if(p.spice){spice(p.spice);return}const ex=p.id&&d.ings.find(x=>x.id===p.id);
    if(ex){if(ex.unit===p.unit)ex.amt+=p.amt;else toast(K[p.id].name+' ist schon dabei')}else d.ings.push(p)};
  const draw=()=>{
    $('#oL').innerHTML=d.ings.map((x,i)=>{const S=x.id?src(x.id):null,ok=S&&S.g>0;
      return`<div class="oi${x.id?'':' unk'}"><i class="dot fl-${!x.id?'orange':ok?'green':'red'}"></i>
      <span class="oin"><b>${esc(x.n||K[x.id].name)}</b>${x.id?`<small class="t-${ok?'green':'red'}">${ok?(S.sub?esc(K[S.id].name)+' da':'im Vorrat ✓'):'nicht im Vorrat'}${x.n&&!nq(K[x.id].name).includes(nq(x.n).slice(0,4))?` <span class="mute">= ${esc(K[x.id].name)}</span>`:''}</small>`:`<select data-oz="${i}" aria-label="Zutat zuordnen">${catOpts('','zuordnen …')}</select>`}</span>
      <input data-oa="${i}" inputmode="decimal" value="${String(Math.round(x.amt*100)/100).replace('.',',')}" aria-label="Menge"><select data-ou="${i}" aria-label="Einheit">${RU.map(u=>`<option ${u===x.unit?'selected':''}>${u}</option>`).join('')}</select>
      <button class="x" data-ox="${i}" aria-label="${esc(x.n||K[x.id].name)} entfernen">${icon('x')}</button></div>`}).join('');
    const have=new Set(d.ings.map(x=>x.id)),st=[...new Set(items.filter(i=>i.ing&&!isNF(i.ing)&&catOf(i.ing)!=='getraenke'&&i.amt>0).sort((a,b)=>left(a.exp)-left(b.exp)).map(i=>i.ing))].filter(i=>!have.has(i));
    $('#oStk').innerHTML=st.map(i=>`<button type="button" data-os="${i}"><span>${esc(K[i].name.split(/[\/(]/)[0].trim())}</span></button>`).join('');$('#oStk').classList.toggle('hide',!st.length);
    status()};
  const status=()=>{const L=d.ings.filter(x=>x.id),B=$('#oB');if(!L.length){B.innerHTML='';return}
    const srv=Math.max(1,pNum($('#oS').value)||1),r={id:d.id,name:$('#oN').value||'x',min:d.min,srv,ings:L.map(x=>({id:x.id,g:rG(x.amt,x.unit,x.id),opt:!!x.opt})),staples:'',steps:[],own:true},v=viewR(r);
    if(!v){B.innerHTML=`<div class="ost orange">${icon('x')}<span>Durch deinen Filter${noLabel()?' ('+esc(noLabel())+')':''} ausgeblendet</span></div>`;return}
    const e=evalR(v,srv),f=[...e.miss,...e.low],t=f.map(x=>K[x.id].name).join(', ');
    B.innerHTML=!f.length?`<div class="ost green">${icon('check')}<span><b>Alles da</b> – wird vorgeschlagen</span></div>`
      :`<div class="ost ${f.length<=fMiss&&e.have.length?'green':'orange'}">${icon(f.length<=fMiss&&e.have.length?'check':'cart')}<span><b>${f.length<=fMiss&&e.have.length?'Wird vorgeschlagen':'Wird vorgeschlagen, sobald du einkaufst'}</b><br>Fehlt: ${esc(t)}</span></div>`};
  const typed=()=>{const i=$('#oI'),v=i.value.trim();if(!v)return;i.value='';i.dispatchEvent(new Event('input',{bubbles:true}));v.split(/\n|;/).forEach(l=>add(parseIng(l)));draw()};
  // Vorschläge: Zahl und Einheit vorne bleiben erhalten, was im Vorrat ist, steht oben
  const head=v=>(v.match(/^\s*(?:ca\.?\s*)?[\d.,\/½¼¾–-]+\s*(?:(?:g|gramm|kg|ml|cl|l|liter|el|tl|stk|stück|pck|packung|dosen?|flaschen?|beutel|glas|becher|bund|scheiben?|zehen?|prise)\b\.?)?\s*/i)||[''])[0];
  const foods=Object.values(K).filter(k=>k.cat!=='nonfood');
  suggest($('#oI'),()=>{const v=$('#oI').value,h=head(v),q=nq(v.slice(h.length));if(!q)return[];
    return sugTop(foods,q,k=>[k.nq||(k.nq=nq(k.name)),k.als||(k.als=k.al.join(' ')),stockG(k.id)>0?-4:0],7).map(k=>({v:h+k.name,t:k.name,r:stockG(k.id)>0?'im Vorrat ✓':'',o:{k,h}}))},
    x=>{const p=parseIng(x.o.h+x.o.k.name)||{};$('#oI').value='';if(p.spice)add(p);else add({id:x.o.k.id,n:x.o.k.name,amt:p.amt||1,unit:p.unit||'g',opt:false});draw();$('#oI').focus()});
  $('#oI').addEventListener('paste',e=>{const t=(e.clipboardData||{}).getData?e.clipboardData.getData('text'):'';if(/\n/.test(t)){e.preventDefault();t.split(/\n/).forEach(l=>add(parseIng(l)));draw()}});
  $('#oI').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();typed()}};$('#oIA').onclick=typed;
  $('#oStk').onclick=e=>{const b=e.target.closest('[data-os]');if(b){const i=b.dataset.os;add({id:i,n:K[i].name,amt:PIECE.has(i)?1:100,unit:PIECE.has(i)?'Stk':'g',opt:false});draw()}};
  $('#oL').onclick=e=>{const b=e.target.closest('[data-ox]');if(b){d.ings.splice(+b.dataset.ox,1);draw()}};
  $('#oL').oninput=e=>{const a=e.target.dataset.oa;if(a!=null){const v=pNum(e.target.value);if(v>0){d.ings[a].amt=v;status()}}};
  $('#oL').onchange=e=>{const t=e.target.dataset;if(t.ou!=null){const x=d.ings[t.ou],g=x.id?rG(x.amt,x.unit,x.id):0;x.unit=e.target.value;
      if(g){const one=rG(1,x.unit,x.id);x.amt=x.unit==='g'||x.unit==='ml'?Math.round(g/one):Math.max(.25,Math.round(g/one*4)/4)}draw()}
    if(t.oz!=null&&e.target.value){const x=d.ings[t.oz];if(d.ings.some(y=>y.id===e.target.value)){toast(K[e.target.value].name+' ist schon dabei');e.target.value=''}else{x.id=e.target.value;draw()}}};
  $('#oN').oninput=()=>{d.name=$('#oN').value;status()};$('#oM').oninput=()=>{d.min=pNum($('#oM').value)||30};$('#oS').oninput=()=>{d.srv=pNum($('#oS').value)||2;status()};
  $('#oG').oninput=()=>{d.staples=$('#oG').value};
  // Zubereitung: ein Feld je Schritt (im Kochmodus eine Seite). Enter = nächster Schritt, eingefügte Zeilen werden aufgeteilt
  const clean=t=>t.replace(/^\s*(\d+[.)]|[•*–-])\s*/,'').trim(),grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+3+'px'};
  const drawS=f=>{if(!d.steps.length)d.steps=[''];
    $('#oT').innerHTML=d.steps.map((t,k)=>`<div class="ostp"><b>${k+1}</b><textarea rows="1" data-st="${k}" placeholder="${k?'Und dann?':'z. B. Zwiebeln anbraten'}" aria-label="Schritt ${k+1}" enterkeyhint="next">${esc(t)}</textarea>${d.steps.length>1?`<button class="x" data-sx="${k}" aria-label="Schritt ${k+1} entfernen">${icon('x')}</button>`:''}</div>`).join('');
    $$('#oT textarea').forEach(grow);if(f!=null){const t=$(`#oT [data-st="${f}"]`);if(t){t.focus();t.setSelectionRange(t.value.length,t.value.length)}}};
  const addS=k=>{if(!d.steps[k].trim()){drawS(k);return}if(d.steps[k+1]!==undefined&&!d.steps[k+1].trim()){drawS(k+1);return}d.steps.splice(k+1,0,'');drawS(k+1)};
  $('#oT').oninput=e=>{const k=+e.target.dataset.st,v=e.target.value;
    if(/\n/.test(v)){const L=v.split('\n').map(clean).filter(Boolean);
      if(L.length>1){d.steps.splice(k,1,...L);drawS(k+L.length-1)}else{d.steps[k]=L[0]||'';if(L.length)addS(k);else drawS(k)}return}
    d.steps[k]=v;grow(e.target)};
  $('#oT').onkeydown=e=>{const k=+e.target.dataset.st;if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(e.target.value.trim())addS(k)}
    else if(e.key==='Backspace'&&!e.target.value&&k>0){e.preventDefault();d.steps.splice(k,1);drawS(k-1)}};
  $('#oT').onclick=e=>{const b=e.target.closest('[data-sx]');if(b){d.steps.splice(+b.dataset.sx,1);drawS()}};
  $('#oTA').onclick=()=>addS(d.steps.length-1);drawS();
  if(ed)$('#oDel').onclick=()=>{const old=own;own=own.filter(o=>o.id!==id);if(!own.length)fOwn=false;saveOwn();closeD();toast('Rezept gelöscht',()=>{own=old;saveOwn()})};
  $('#oOk').onclick=()=>{typed();const name=$('#oN').value.trim();
    if(!name){toast('Wie heißt das Rezept?');$('#oN').focus();return}
    if(R.some(r=>r.id!==d.id&&nq(r.name)===nq(name))){toast('Diesen Namen gibt es schon');return}
    if(!d.ings.length){toast('Mindestens eine Zutat angeben');return}
    const o={id:d.id,name,min:Math.max(1,Math.round(pNum($('#oM').value)||30)),srv:Math.max(1,Math.min(12,Math.round(pNum($('#oS').value)||2))),ings:d.ings,staples:$('#oG').value.trim(),
      steps:d.steps.map(clean).filter(Boolean)};
    own=ed?own.map(x=>x.id===d.id?o:x):[...own,o];if(!ed)ownDraft=null;saveOwn();openR(o.id);toast('„'+name+'“ gespeichert')};
  draw();if(!ed&&!d.name)setTimeout(()=>{const n=$('#oN');if(n)n.focus()},80)}
$('#ownAdd').onclick=()=>ownDlg(null);
syncOwn();

function openR(id,P){tasteEv(id,'o');
  const r0=R.find(r=>r.id===id),r=viewR(r0)||r0;P=P||portions;const e=evalR(r,P),f=P/r.srv;
  const short=shortOf(r,P),miss1=x=>short(x)>gx(x,f)*.1+1e-6;
  const rows=r.ings.map(x=>{
    const S=src(x.id,r),need=gx(x,f),g=S.g,vp=!x.opt&&g>=need*.9&&miss1(x),alt=isOld(S,need),c=vp||alt&&g>=need*.9?'orange':g<=0?(x.opt?'none':'red'):g<need*.9&&!x.opt?'orange':'green';
    const kq=kitch({...x,id:x.id},f,r),own1=S.sub?[qTxt(x,f),shortN(x.id),'']:kq,pcs=own1[2]?` <span class="mute">${esc(own1[2])}</span>`:'';
    const ak=ofFor(x.id),fk=fKey(x.id,own1[1]);
    return`<li class="${x.opt?'liopt':''}">${fk?fi(fk):'<i class="fi"></i>'}<span class="li-n"><b>${esc(own1[0])}</b> ${esc(own1[1])}${x.from?' <span class="mute">statt '+esc(K[x.from].name)+'</span>':''}${x.alt?' <span class="mute">→ '+esc(x.alt)+'</span>':''}${x.gf?' <span class="mute">→ '+esc(x.gf)+'</span>':''}${pcs}${x.opt?' <span class="mute">optional</span>':''}${ak?`<small class="ofl">${esc(ak.o.markt||'Angebot')} ${eur(ak.o.preis)}${ak.o.menge?' · '+esc(ak.o.menge):''}${ak.o.info?' · '+esc(ak.o.info):''}</small>`:''}</span>
      <span class="li-s t-${c}">${S.inc?'im '+esc(cleanName(S.vName))+' ✓':g>0?(S.sub?esc(S.vr?cleanName(S.vName):K[S.id].name)+' ':g<need*.9&&!x.opt?'nur ':'')+fmtAmt(g,'g')+(alt?' · abgelaufen':'')+(vp?' · verplant':c==='green'?' ✓':''):x.opt?'':'fehlt'}</span></li>`}).join('')+(r.repl||[]).map(o=>`<li><i class="fi"></i><span class="li-n">${esc(o.txt)} <span class="mute">statt ${esc(K[o.id].name)}</span></span><span class="li-s"></span></li>`).join('')
    +(r.extra||[]).map(x=>`<li class="${x.opt?'liopt':''}">${fKey(null,x.n)?fi(fKey(null,x.n)):'<i class="fi"></i>'}<span class="li-n"><b>${qLab(qS(x,f),x.q.unit)}</b> ${esc(x.n)}${x.opt?' <span class="mute">optional</span>':''}</span><span class="li-s t-${hasX(x)?'green':'red'}">${hasX(x)?'da ✓':x.opt?'':'fehlt'}</span></li>`).join('');
  const missing=[...r.ings.filter(x=>!x.opt&&miss1(x)),...missX(r)];
  const allBuy=[...r.ings.filter(x=>!x.opt),...(r.extra||[]).filter(x=>!x.opt)];
  openD(`<h2>${esc(r.name)}</h2>
  <div class="meta">${icon('clock','sm')} ${r.min} Min. ${BREAKFAST_R.has(r.name)?'<span>·</span> Frühstück':''}${dietTag(r)}</div>
  <div class="rstw">${starRow(r.id)}${daysAgo(r.id)!=null?`<span class="note">Zuletzt ${agoTxt(daysAgo(r.id))}${(rate[r.id]||{}).n>1?' · '+rate[r.id].n+'× gekocht':''}</span>`:''}</div>
  <div class="stepper big">${icon('users')}<button class="sec" id="dpM" aria-label="weniger Portionen">−</button><b id="dpN">${P}</b><button class="sec" id="dpP" aria-label="mehr Portionen">+</button></div>
  <div class="nut"><div><b>${e.kcal}</b><span>kcal</span></div><div><b>${e.p} g</b><span>Eiweiß</span></div><div><b>${e.ch} g</b><span>Kohlenhydr.</span></div><div><b>${e.f} g</b><span>Fett</span></div></div>
  <p class="note ctr">pro Portion${r.extra?', ohne '+esc(r.extra.map(x=>x.n).join(', ')):''}</p>
  ${(()=>{const pp=rPrice(r),tot=r.ings.filter(x=>!x.opt).reduce((a,x)=>a+gx(x,f)*(ofFor(x.id)||ppg(x.id)).e,0);return pp.e>0?`<p class="rprice">≈ <b>${eur(pp.e)}</b>${pp.e0-pp.e>=.01?` <s>${eur(pp.e0)}</s>`:''} pro Person · ≈ ${eur(tot)} für ${P} ${P===1?'Portion':'Portionen'}<small>${pp.own>=.5?'überwiegend Preise aus deinen Kassenbons':'Aldi-Regalpreise vom 19.12.2026 – deine Bons machen sie genauer'}</small></p>`:''})()}
  <h3>Zutaten</h3><ul class="ilist">${rows}</ul>
  ${r.drop&&r.drop.length?`<p class="note">${esc(DIET_NAME[r.mode])}: ohne ${r.drop.map(x=>esc(K[x.id].name)).join(', ')}</p>`:''}
  ${(fDiets.length||fGF)&&(noSet().on?viewNo(r0):1)&&!viewR(r0)?`<p class="warnline">Passt nicht zu deinem Filter: ${esc([...fDiets.map(d=>DIET_NAME[d]),fGF&&'Glutenfrei'].filter(Boolean).join(', '))}</p>`:''}
  ${noSet().on&&!viewNo(r0)?`<p class="warnline">Passt nicht für ${esc(noSet().who.join(', '))} – kein Ersatz möglich.</p>`:''}
  ${r.nodrop&&r.nodrop.length?`<p class="note">Für ${esc(noSet().who.join(', '))} weglassen: ${esc(r.nodrop.join(', '))}</p>`:''}
  ${r.staples?`<p class="spice"><span>+ ${esc(scaleTxt(r.staples,f))}${swTxt(r)?` <span class="mute">(${esc(swTxt(r))})</span>`:''}</span></p>`:''}
  ${r.steps.length?`<h3>So geht's</h3><ol class="steps">${r.steps.map(s=>{const ns=noStep(r,s);return`<li>${esc(scaleTxt(s,f))}${ns.length?` <span class="mute">(${esc(ns.join('; '))})</span>`:''}</li>`}).join('')}</ol>`:''}
  <div class="row">${r.steps.length?`<button class="pri" id="cookM">${icon('pot','sm')} Kochmodus</button>`:''}</div>
  <div class="acts"><button class="sec" id="cook">${icon('check')}Gekocht</button><button class="sec" id="eat">${icon('users')}Gegessen</button><button class="sec${isSav(id)?' on':''}" id="savB">${icon('save')}${isSav(id)?'Gespeichert':'Speichern'}</button>${allBuy.length?`<button class="sec" id="toShop">${icon('cart')}${missing.length?missing.length+' einkaufen':'Alle einkaufen'}</button>`:''}${r0.own?`<button class="sec" id="ownE">${icon('edit')}Ändern</button>`:''}</div>`);
  $('#dpM').onclick=()=>openR(id,Math.max(1,P-1));$('#dpP').onclick=()=>openR(id,Math.min(12,P+1));
  $('#cook').onclick=()=>cookDlg(r,P,per=>finishDlg(r,P,per));$('#eat').onclick=()=>eatDlg(r,P);
  $('#savB').onclick=()=>{togPS('sav',id);const b=$('#savB');if(b){b.classList.toggle('on',isSav(id));b.innerHTML=icon('save')+(isSav(id)?'Gespeichert':'Speichern')}};
  if(r0.own)$('#ownE').onclick=()=>ownDlg(r0.id);
  if(r.steps.length)$('#cookM').onclick=()=>{closeD();if(typeof cookMode==='function')cookMode(r,P)};
  // Einkaufen: fehlt nur ein Teil, wird gefragt – nur die fehlenden (abzüglich Vorrat) oder alle Zutaten in voller Rezeptmenge
  const toList=(L,full,back)=>{
    // dasselbe Rezept noch einmal: was jetzt nicht mehr gebraucht wird, fällt wieder weg
    const k='r:'+id;shop=shop.filter(s=>{if(s.done||!s.q||!s.q[k]||L.some(x=>x.id?x.id===s.ing:nameKey(x.n)===nameKey(s.name)))return true;s.q={...s.q};delete s.q[k];if(Object.keys(s.q).length)return true;delete s.q;return!!s.m});
    const n=addShop(L.map(x=>({name:x.n&&!x.no&&!x.from?x.n:K[x.id]?K[x.id].name:x.n,ing:x.id||null,q:buyQ(x,f,r,full?0:x.id?gx(x,f)-short(x):0),src:'r:'+id})).map(o=>({...o,q:{...o.q,p:P}})));toast(n?n+' auf die Einkaufsliste gesetzt':'Steht schon auf der Liste');if(back)openR(id,P)};
  if(allBuy.length)$('#toShop').onclick=()=>{
    if(!missing.length)return toList(allBuy,true);
    if(missing.length>=allBuy.length)return toList(missing,false);
    openD(`<h2>Was soll auf die Einkaufsliste?</h2>
    <p class="note">Es fehlen: ${esc(missing.map(x=>x.n||(K[x.id]?K[x.id].name:'')).join(', '))}</p>
    <div class="askb"><button class="pri" id="shMiss">Nur die fehlenden (${missing.length})</button><button class="sec" id="shAll">Alle Zutaten (${allBuy.length})</button><button class="sec" id="shNo">Zurück zum Rezept</button></div>`);
    $('#shMiss').onclick=()=>toList(missing,false,1);$('#shAll').onclick=()=>toList(allBuy,true,1);$('#shNo').onclick=()=>openR(id,P)};
}
$('#rList').onclick=e=>{if(typeof onRest==='function'&&onRest(e))return;if(tileTap(e))return;if(Date.now()-rSwT<250)return;const b=e.target.closest('.rc');if(b)openR(b.dataset.r)};

// Verbrauch nach dem Kochen: Mengen sind vorausgefüllt (Rezept x Portionen) und änderbar
function cookDlg(r,P,after){
  const f=P/r.srv,per=nOfRecipe(r,1); // Nährwerte, solange die optionalen Zutaten noch im Vorrat stehen
  const rows=r.ings.map(x=>({x,S:src(x.id,r)})).filter(o=>o.S.g>0&&!o.S.inc).map(({x,S})=>{
    const inv=stockOf(S).sort((a,b)=>left(a.exp)-left(b.exp));
    const u=inv[0].unit,stock=fromG(S.g,u,S.id);
    const pre=Math.min(roundU(fromG(gx(x,f),u,S.id),u),roundU(stock,u));
    return{x,id:S.id,u,stock,pre,vr:S.vr,nm:S.vr?cleanName(S.vName):K[S.id].name}});
  if(!rows.length){toast('Keine dieser Zutaten im Vorrat');if(after)after(per);return}
  openD(`<h2>Was hast du verbraucht?</h2><p class="note">Für ${P} Portion${P>1?'en':''} – anpassen, falls es anders war.</p>
  <div class="cook">${rows.map((o,k)=>`<div class="ck"><div><b>${esc(o.nm)}</b><div class="note">Vorrat ${fmtAmt(o.stock,o.u)} → danach <span data-after="${k}">${fmtAmt(Math.max(0,o.stock-o.pre),o.u)}</span></div></div>
    <div class="amt"><input data-c="${k}" inputmode="decimal" value="${String(o.pre).replace('.',',')}" aria-label="verbraucht ${esc(K[o.id].name)}"><span>${o.u==='Pck'?'Pck.':o.u}</span><button class="sec mini" data-all="${k}">alles</button></div></div>`).join('')}</div>
  <div class="row"><button class="pri" id="ckGo">Austragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  const box=$('#dlgIn');
  box.oninput=e=>{const k=e.target.dataset.c;if(k==null)return;const o=rows[k],v=pNum(e.target.value)||0;$(`[data-after="${k}"]`).textContent=fmtAmt(Math.max(0,o.stock-v),o.u)};
  box.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{const k=b.dataset.all,o=rows[k],inp=box.querySelector(`[data-c="${k}"]`);inp.value=String(Math.round(o.stock*100)/100).replace('.',',');inp.dispatchEvent(new Event('input',{bubbles:true}))});
  $('#ckGo').onclick=()=>{tasteEv(r.id,'k');
    const undo=snapshot();let gone=0;justOpened=[];
    rows.forEach((o,k)=>{const v=pNum(box.querySelector(`[data-c="${k}"]`).value)||0;if(v>0)gone+=consume(o.id,v*unitG(o.u,o.id),o.vr)});
    const op=justOpened.length?` · jetzt offen: ${justOpened.join(', ')}`:'';
    save();closeD();renderAll();toast('Verbrauch eingetragen'+(gone?`, ${gone} aufgebraucht`:'')+op,undo);if(after)after(per)};
}
// Menge (in g bzw. ml) abziehen – zuerst von dem, was am ehesten abläuft, über alle Einheiten hinweg.
let justOpened=[];
// first: dieser Eintrag zuerst (aus dem Vorrat gewählt), der Rest nach Datum
function consume(ing,g,vr,first){
  let rest=g;const n0=items.length;let add=0;
  for(const it of [...(first?[first]:[]),...stockOf({id:ing,vr}).filter(i=>i!==first).sort((a,b)=>left(a.exp)-left(b.exp))]){
    if(rest<=0)break;const have=toG(it),take=Math.min(have,rest);
    it.amt=Math.round((it.amt-fromG(take,it.unit,ing))*1000)/1000;rest-=take;
    if(it.amt>0.001&&toG(it)>=1){let t=it;
      if(boxed(it)&&typeof openInfo==='function'&&openInfo(it)){const c=Math.floor(it.amt+1e-3),fr=(it.amt-c)*unitG(it.unit,ing);if(fr<1){it.amt=c;continue}if(c>=1){t=splitOpen(it,c,fr);add++}}
      const inf=markOpen(t);if(inf)justOpened.push(it.name)}  // Rest übrig: Packung ist jetzt offen
  }
  items=items.filter(i=>!(i.ing===ing&&(i.amt<=0.001||toG(i)<1)));
  return n0+add-items.length;
}

// ================= Pin, Gespeichert und Vorschläge wegwischen =================
// Pin: Rezept bleibt oben in der Liste, solange es angepinnt ist. Gespeichert: eigener Reiter für gute Rezepte. Beides unabhängig.
let pinL=load('kk-pins',[]).filter(x=>typeof x==='string'),savL=load('kk-saved',[]).filter(x=>typeof x==='string');
const isPin=id=>pinL.includes(id),isSav=id=>savL.includes(id);
function storePS(){store('kk-pins',pinL);store('kk-saved',savL);autoBackup();if(curV==='mrk')renderSaved();else if(curV==='rez')renderRez()}
function togPS(kind,id){const r=R.find(x=>x.id===id);if(!r)return;const p=pinL.slice(),s=savL.slice(),pin=kind==='pin',on=!(pin?isPin(id):isSav(id));
  if(pin)pinL=on?[id,...pinL]:pinL.filter(x=>x!==id);else savL=on?[id,...savL]:savL.filter(x=>x!==id);if(pin&&!on)slots=null;storePS();
  const undo=()=>{pinL=p;savL=s;storePS()};
  // Nicht gespeichert: beim Anpinnen und beim Lösen fragen, sonst ist das Rezept ohne Pin nicht mehr leicht zu finden
  if(pin&&!isSav(id)){toast(on?'Angepinnt. Auch dauerhaft speichern?':`„${r.name}“ ist nicht gespeichert.`,on?null:undo,['Speichern',()=>{if(!isSav(id))togPS('sav',id)}]);return}
  toast(r.name+(pin?(on?' – angepinnt':' – Pin gelöst'):(on?' – gespeichert':' – nicht mehr gespeichert')),undo)}
const savBtn=id=>`<button class="rsav" data-sav="${id}" aria-pressed="${isSav(id)}" aria-label="${isSav(id)?'Nicht mehr speichern':'Speichern'}">${icon('save')}</button>`;
const tileTap=e=>{const p=e.target.closest('[data-pin]'),s=e.target.closest('[data-sav]');if(p)togPS('pin',p.dataset.pin);else if(s)togPS('sav',s.dataset.sav);return!!(p||s)};
function renderSaved(){const el=$('#mBody');if(!el)return;const L=savL.map(id=>R.find(r=>r.id===id)).filter(Boolean);
  el.innerHTML=L.length?L.map(r=>rCard(evalR(viewR(r)||r,portions))).join(''):`<div class="empty">Noch nichts gespeichert.<br><br><button class="pri" id="mGo">Zu den Rezepten</button></div>`;
  if($('#mGo'))$('#mGo').onclick=()=>show('rez')}
$('#mBody').onclick=e=>{if(tileTap(e))return;const b=e.target.closest('.rc');if(b)openR(b.dataset.r)};

// ---- Vorschläge: täglicher Wechsel und Wegwischen ----
// Reihenfolge je Tag neu: Vorrat (was da ist, was bald abläuft) + Nährstoffe, die diese Woche fehlen + Tageszufall;
// was gestern schon oben stand, rückt nach hinten. Innerhalb eines Tages bleibt die Reihenfolge gleich.
let shownD=load('kk-shown',{d:'',ids:[],prev:[]}),skipD=load('kk-skip',{d:'',ids:[]}),nutC={d:'',m:new Map()};
function daySync(){const t=today();if(shownD.d!==t){shownD={d:t,ids:[],prev:shownD.ids||[]};store('kk-shown',shownD)}if(skipD.d!==t)skipD={d:t,ids:[]};if(nutC.d!==t)nutC={d:t,m:new Map()}}
const isSkip=id=>skipD.d===today()&&skipD.ids.includes(id);
function dayRnd(id){let h=2166136261;for(const c of today()+id){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;return(h>>>0)/4294967296}
// gestern Gezeigtes pausiert einen Tag, außer es braucht etwas auf, das bald abläuft
const dayAdj=e=>dayRnd(e.r.id)*30-(!e.urg&&shownD.prev.includes(e.r.id)?100:0);
const DAYCAP=[6,8,8];                   // so viele je Gruppe (alles da / 1 fehlt / mehr fehlt), Rest hinter „weitere anzeigen“
// ---- Geschmack: lernt still aus Weiterblättern, Öffnen und Kochen/Essen ----
// Ereignis [Rezept-ID, Art, Tag seit 1970]; ältere zählen weniger (halbes Gewicht nach 45 Tagen). Nicht nur das Rezept,
// auch seine Hauptzutaten bekommen etwas ab: wer Fisch oft weiterblättert, sieht auch andere Fischgerichte seltener.
const TW={s:-.6,o:1.5,k:4},T_BASIC=new Set(['zwiebel','knoblauch','oel','gewuerz','butter','mehl','zucker','bruehe','salz','kraeuter','zitrone','essig','senf','sahne','milch','passiert','fruehlingszwiebel']);
let taste=load('kk-taste',[]).filter(x=>Array.isArray(x)&&x.length===3),tasteC=null;
// Von Hand festgelegt (Fenster „Dein Geschmack“): Zutat -> 1 mag ich, -1 mag ich weniger, 0 egal; geht vor dem Gelernten
let tasteSet=load('kk-tasteset',{})||{};
const dayNo=()=>Math.floor(new Date(today()+'T12:00').getTime()/864e5);
const mainIngs=r=>r.ings.filter(x=>!x.opt&&!T_BASIC.has(x.id)).map(x=>x.id);
function tasteEv(id,k){if(!R.some(r=>r.id===id))return;const t=dayNo();
  if((k==='o'||k==='k')&&taste.some(x=>x[0]===id&&x[1]===k&&x[2]===t))return; // einmal am Tag genügt
  taste.push([id,k,t]);if(taste.length>800)taste=taste.slice(-800);tasteC=null;store('kk-taste',taste)}
function tasteUnskip(id){const t=dayNo();for(let i=taste.length-1;i>=0;i--)if(taste[i][0]===id&&taste[i][1]==='s'&&taste[i][2]===t){taste.splice(i,1);tasteC=null;store('kk-taste',taste);return}}
function tasteMap(){const t=dayNo(),key=t+':'+taste.length;if(tasteC&&tasteC.key===key)return tasteC;const rr={},ia={},n={};
  for(const[id,k,d]of taste){const r=R.find(x=>x.id===id);if(!r)continue;const w=TW[k]*Math.pow(.5,Math.max(0,t-d)/45);rr[id]=(rr[id]||0)+w;
    const m=mainIngs(r);for(const i of m){ia[i]=(ia[i]||0)+w/m.length;n[i]=(n[i]||0)+1}}
  // Mittel je Zutat (mit Vorsicht bei wenigen Ereignissen), dann relativ zum Durchschnitt: wer alles gleich behandelt, verschiebt nichts
  let s=0,c=0;for(const i in ia){ia[i]/=n[i]+3;s+=ia[i]*n[i];c+=n[i]}const base=c?Math.max(0,s/c):0;for(const i in ia)ia[i]-=base;
  let rs=0,rc=0;for(const id in rr){rs+=rr[id];rc++}const rb=rc>20?Math.max(0,rs/rc):0;for(const id in rr)rr[id]-=rb;for(const i in tasteSet)if(K[i])ia[i]=tasteSet[i]*.45;return tasteC={key,rr,ia,n}}
// Zuschlag für die Reihenfolge, höchstens etwa ±30 (Vorrat und Ablaufdatum bleiben wichtiger)
// Typische Zutaten zählen mehr als Allerweltszutaten (Kartoffeln, Eier stecken in sehr vielen Rezepten)
let tIdf=null;const idf=i=>{if(!tIdf){tIdf={};const df={};for(const r of R)for(const x of new Set(mainIngs(r)))df[x]=(df[x]||0)+1;for(const x in df)tIdf[x]=Math.log(R.length/df[x])}return tIdf[i]||1};
function tasteOf(r){if(!taste.length&&!Object.keys(tasteSet).length)return 0;const T=tasteMap(),m=mainIngs(r),wt=m.reduce((s,i)=>s+idf(i),0),a=wt?m.reduce((s,i)=>s+(T.ia[i]||0)*idf(i),0)/wt:0;
  return 10*Math.tanh((T.rr[r.id]||0)/3)+20*Math.tanh(a/.25)}
// Übersicht: was die App gelernt hat. Daumen antippen verschiebt, der aktive Daumen noch einmal = egal
const tasteName=i=>KN[i]||shortN(i);
function tasteLists(){const T=tasteMap(),L=Object.keys(T.ia).filter(i=>K[i]&&(i in tasteSet?tasteSet[i]!==0:Math.abs(T.ia[i])>=.04&&T.n[i]>=3)); // erst ab drei Rezepten, sonst stehen Zufallsbeilagen da
  const w=i=>Math.abs(T.ia[i])*idf(i)+(i in tasteSet?10:0),o=f=>L.filter(f).sort((a,b)=>w(b)-w(a)||tasteName(a).localeCompare(tasteName(b),'de'));
  const cut=L=>L.filter((i,k)=>i in tasteSet||k<6);return{up:cut(o(i=>T.ia[i]>0)),down:cut(o(i=>T.ia[i]<0))}}
function tasteDlg(){
  openD(`<h2>Dein Geschmack</h2><div class="addrow"><input id="tsQ" placeholder="Zutat hinzufügen" autocomplete="off"></div><div id="tsL"></div><div class="row"><button class="sec" id="tsX">Zurücksetzen</button></div>`);
  const put=(i,v)=>{tasteSet={...tasteSet,[i]:v};tasteC=null;store('kk-tasteset',tasteSet);slots=null;renderRez();draw()};
  const row=(i,v)=>`<div class="tsr"><b>${esc(tasteName(i))}</b><button class="tsb" data-ts="${i}" data-tv="-1" aria-pressed="${v<0}" aria-label="${esc(tasteName(i))}: weniger davon">${icon('thumb')}</button><button class="tsb up" data-ts="${i}" data-tv="1" aria-pressed="${v>0}" aria-label="${esc(tasteName(i))}: mehr davon">${icon('thumb')}</button></div>`;
  const draw=()=>{const L=tasteLists(),n=L.up.length+L.down.length;$('#tsX').classList.toggle('hide',!n&&!taste.length);
    $('#tsL').innerHTML=(L.up.length?'<h3>Magst du</h3>'+L.up.map(i=>row(i,1)).join(''):'')+(L.down.length?'<h3>Magst du weniger</h3>'+L.down.map(i=>row(i,-1)).join(''):'')||'<div class="empty">Noch nichts gelernt.</div>'};
  $('#tsL').onclick=e=>{const b=e.target.closest('[data-ts]');if(!b)return;const v=+b.dataset.tv;put(b.dataset.ts,b.getAttribute('aria-pressed')==='true'?0:v)};
  suggest($('#tsQ'),sugFood(Object.values(K).filter(k=>IN_RECIPES.has(k.id)&&!T_BASIC.has(k.id))),x=>{put(x.o.id,1);$('#tsQ').value=''},false);
  $('#tsX').onclick=()=>{const a=taste,b=tasteSet;const set=(x,y)=>{taste=x;tasteSet=y;tasteC=null;slots=null;store('kk-taste',x);store('kk-tasteset',y);renderRez()};set([],{});closeD();toast('Geschmack zurückgesetzt',()=>set(a,b))};
  draw()}
function dayScore(e,gap){const k=e.r.id+(gap&&gap.low?gap.low.k:'');let v=nutC.m.get(k);
  if(v==null){v=nutriFit(e.r)*8;if(gap&&gap.low){const n=nOfRecipe(e.r,1)[NI[gap.low.k]]||0;v+=Math.min(1,n/(gap.low.goal/3))*45}nutC.m.set(k,v)}
  return e.score+v+dayAdj(e)+tasteOf(e.r)}
function noteShown(ids){const s=new Set(shownD.ids),n=s.size;for(const i of ids)s.add(i);if(s.size!==n&&s.size<=80){shownD.ids=[...s];store('kk-shown',shownD)}}
// Plätze: h = Rezepte, durch die an dieser Stelle geblättert wurde, i = das sichtbare
const slId=s=>s.h[s.i],slOf=id=>(slots||[]).find(s=>slId(s)===id),slHtml=s=>{const e=slP.E.get(slId(s));return s.t?topCard(e):rCard(e)};
const SLG=['Geht mit deinem Vorrat','Es fehlt 1 Zutat','Es fehlen mehrere Zutaten'];
// Ist eine Gruppe durchgeblättert, rücken andere Rezepte nach: dann darf die Überschrift nicht mehr „alles da“ versprechen
const slHead=g=>slots.some(s=>s.g===g&&Math.min(missN(slP.E.get(slId(s))),2)>g)?'Weitere Vorschläge':SLG[g];
// Nächstes Rezept für einen Platz: gleiche Gruppe zuerst, nichts doppelt, heute schon Weggewischtes erst ganz zum Schluss
function slPick(s,not){const used=new Set(slots.flatMap(x=>x.h));if(not)used.add(not);const g=e=>Math.min(missN(e),2),L=[...(s.t?topVar(slP.top,slots.filter(x=>x.t&&x!==s).map(x=>slP.E.get(slId(x))).filter(Boolean)):slP.full.filter(e=>g(e)===s.g)),...slP.full].filter(e=>!used.has(e.r.id));
  const e=L.find(e=>!isSkip(e.r.id))||L[0];return e?e.r.id:null}
const slPeek=(s,dir,not)=>s.h[s.i+dir]||slPick(s,not);
function slStep(s,dir,id){const old=slId(s);daySync();tasteEv(old,'s');tasteUnskip(id);
  if(s.h[s.i+dir]===id)s.i+=dir;else if(dir>0){s.h.push(id);s.i++}else s.h.unshift(id);
  skipD.ids=[...skipD.ids.filter(x=>x!==id&&x!==old),old];store('kk-skip',skipD);if(!mealAll)noteShown([id]);if(s.t){topKeep();widgetSync()}
  const w=RL.querySelector('.rw[data-r="'+old+'"]:not([data-pinned])');if(w)w.outerHTML=slHtml(s);
  const h=RL.querySelector('.rgh[data-g="'+s.g+'"]');if(h)h.textContent=slHead(s.g);
  const m=$('#rMore');if(m){const c=new Set(slots.map(slId)),n=slP.full.filter(e=>!c.has(e.r.id)&&!isSkip(e.r.id)&&missN(e)<=fMiss).length;m.textContent=n+' weitere anzeigen';m.classList.toggle('hide',!n)}}
// Kein anderes Rezept mehr da: Kachel verschwindet für heute
function slDrop(s){const id=slId(s),r=R.find(x=>x.id===id);daySync();skipD.ids=[...skipD.ids.filter(x=>x!==id),id];store('kk-skip',skipD);slots=slots.filter(x=>x!==s);renderRez();
  toast(r.name+' – heute weg',()=>{skipD.ids=skipD.ids.filter(x=>x!==id);store('kk-skip',skipD);slots=null;renderRez()})}
function skipRec(id,dir=1){const s=slOf(id);if(!s)return;const n=slPeek(s,dir);if(n)slStep(s,dir,n);else slDrop(s);return n}
let rLate=false,rSet=0,rSug=false,rDr=null,rSwT=0,slots=null,slotKey='',slP=null;const RL=$('#rList');
// Läuft gerade ein Wischen? Ohne Bewegung seit 2 s gilt es als abgebrochen
function rBusy(){return performance.now()<rSet||!!(rDr&&rDr.mode==='h'&&rDr.w.isConnected&&performance.now()-rDr.tr[rDr.tr.length-1][0]<2000)}
const rDone=()=>{rSet=0;if(rLate){rLate=false;renderRez()}};
const rNb=(d,dir)=>{if(dir in d.nb)return;const id=d.nb[dir]=slPeek(d.s,dir,d.nb[-dir]);if(!id)return;const t=document.createElement('div');t.innerHTML=slHtml({t:d.s.t,h:[id],i:0});
  const n=t.firstElementChild;n.className='rnb '+(dir>0?'nx':'pv');n.removeAttribute('data-r');n.setAttribute('aria-hidden','true');d.w.appendChild(n);d.el[dir]=n};
RL.addEventListener('pointerdown',e=>{if(rWig)rWig();const c=e.target.closest('.rw>.rc');if(!c||e.button>0||!rSug||rDr&&rBusy()&&rDr.id!==e.pointerId)return;const w=c.parentElement;if(w.dataset.pinned||w.classList.contains('drag'))return;const s=slOf(w.dataset.r);if(!s)return;
  rDr={c,w,s,nb:{},el:{},x:e.clientX,y:e.clientY,dx:0,mode:null,id:e.pointerId,tr:[[performance.now(),0]]}});
RL.addEventListener('pointermove',e=>{const d=rDr;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.mode){if(Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){d.mode='h';try{d.c.setPointerCapture(e.pointerId)}catch(_){}d.w.style.height=d.w.offsetHeight+'px';d.w.classList.add('drag')}else if(Math.abs(dy)>10)d.mode='v'}
  if(d.mode!=='h')return;e.preventDefault();d.dx=dx;const n=performance.now();d.tr.push([n,dx]);while(d.tr.length>2&&n-d.tr[0][0]>90)d.tr.shift();
  rNb(d,dx<0?1:-1);d.w.style.setProperty('--dx',dx+'px')});
const rEnd=e=>{const d=rDr;if(!d||e.pointerId!==d.id)return;rDr=null;if(d.mode!=='h')return;rSwT=Date.now();rSet=performance.now()+400;
  const a=d.tr[0],z=d.tr[d.tr.length-1],v=z[0]>a[0]?(z[1]-a[1])/(z[0]-a[0]):0,ok=e.type==='pointerup'&&(Math.abs(d.dx)>70||(Math.abs(v)>.4&&Math.abs(d.dx)>25&&v*d.dx>0)),dir=d.dx<0?1:-1,n=d.el[dir];
  d.w.classList.add('rel');if(ok)rSwDone();
  if(!ok){d.w.style.setProperty('--dx','0px');setTimeout(()=>{d.w.classList.remove('drag','rel');d.w.style.height='';d.w.querySelectorAll('.rnb').forEach(x=>x.remove());rDone()},190);return}
  if(n)d.w.style.height=n.offsetHeight+'px';d.w.style.setProperty('--dx',-dir*(d.w.offsetWidth+12)+'px');buzz();
  setTimeout(()=>{if(slots.includes(d.s)){if(d.nb[dir])slStep(d.s,dir,d.nb[dir]);else slDrop(d.s)}rDone()},190)};
RL.addEventListener('pointerup',rEnd);RL.addEventListener('pointercancel',rEnd);
// Trennung unter den Empfehlungen; Antippen zeigt an der ersten Karte darunter, wie das Wischen geht
const R_SEP=`<button class="rsep" id="rSep" aria-label="Weitere Rezepte. Wischen zeigt andere"><span class="rsl">${icon('chev')}<b>Weitere Rezepte</b>${icon('chev')}</span><small>Wischen zeigt andere</small></button>`;
RL.addEventListener('click',e=>{const b=e.target.closest('#rSep');if(b)rWiggle([...RL.querySelectorAll('.rw:not([data-pinned])')].find(w=>b.compareDocumentPosition(w)&4))});
// Karte rückt kurz zur Seite, die nächste schaut hervor – wie beim echten Wischen
let rWig=null;
function rWiggle(w){const s=w&&!w.classList.contains('drag')&&slOf(w.dataset.r);if(!s||rDr&&rBusy())return;if(rWig)rWig();
  const d={s,w,nb:{},el:{}},T=[];w.style.height=w.offsetHeight+'px';w.classList.add('drag','wig');rNb(d,1);
  rWig=()=>{rWig=null;T.forEach(clearTimeout);w.classList.remove('drag','wig');w.style.height='';w.style.removeProperty('--dx');w.querySelectorAll('.rnb').forEach(x=>x.remove())};
  void w.offsetWidth;w.style.setProperty('--dx','-64px');T.push(setTimeout(()=>w.style.setProperty('--dx','0px'),520),setTimeout(()=>rWig&&rWig(),900))}
// Von selbst nur, bis zum ersten Mal gewischt wurde, und einmal je App-Start
let rSwiped=!!load('kk-rswipe',0),rHintT=0,rHinted=false;
function rSwDone(){if(rSwiped)return;rSwiped=true;try{localStorage.setItem('kk-rswipe','1')}catch(_){}}
function rHint(){if(rSwiped||rHinted||!rSug)return;clearTimeout(rHintT);rHintT=setTimeout(()=>{
  const w=RL.querySelector('.rw:not([data-pinned])'),r=w&&w.getBoundingClientRect();
  if(rSwiped||rHinted||!rSug||!r||!r.height||r.top<0||r.top+60>innerHeight||document.hidden||curV!=='rez'||!$('#dlg').classList.contains('hide')||rBusy()||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  rHinted=true;rWiggle(w)},1200)}
// Tastatur: Pfeile blättern
RL.addEventListener('keydown',e=>{const c=e.target.closest('.rw>.rc'),dir=e.key==='ArrowRight'||e.key==='Delete'?1:e.key==='ArrowLeft'?-1:0;if(!dir||!c||!rSug||c.parentElement.dataset.pinned)return;e.preventDefault();
  const n=skipRec(c.dataset.r,dir),w=n&&RL.querySelector('.rw[data-r="'+n+'"] .rc');if(w)w.focus()});
// ================= Vorrat =================
let vCat='',vQ='';
// Suche im Vorrat: sucht immer in allen Lagerorten (Name, Zutat, Kategorie, Ort); alle Wörter müssen passen
const vHay=i=>nq([i.name,i.ing&&K[i.ing]?K[i.ing].name:'',catName(i.ing),LOCN[i.loc]||'',boxN(i)].join(' '));
const vHit=(i,ws)=>{const h=vHay(i);return ws.every(w=>h.includes(w))};
// Einträge desselben Produkts (gleicher Barcode oder Name) – nicht die ganze Gruppe: Spezi und Cola sind nicht „zusammen 1,3 l“
function sameItems(i){const k=nameKey(cleanName(i.name));return items.filter(x=>x.ing===i.ing&&((i.ean&&x.ean===i.ean)||nameKey(cleanName(x.name))===k))}
function sameNote(i){if(!i.ing)return'';const o=sameItems(i);if(o.length<2)return'';
  const u=i.unit,tot=o.reduce((s,x)=>s+fromG(toG(x),u,i.ing),0);return` · ${o.length}× im Vorrat, zusammen ${fmtAmt(roundU(tot,u),u)}`}
// Schrittweite fürs schnelle Ab-/Zubuchen: 100 g / 100 ml, bei kg/l 0,1, bei Stück, Dose, Packung … 1
const stepOf=u=>isCount(u)?1:(u==='g'||u==='ml')?100:.1;
let openSw=null,swHint=!load('kk-swhint',0);   // Wisch-Hinweis, bis einmal gewischt wurde
// Schritte beim Wischen: Gemüse, Obst, Dosen … auch halb und viertel, Eier und Scheiben nur ganz, Gramm/ml passend zur Packung.
// Mehr als da ist, wird nicht angeboten; der letzte Schritt heißt dann „alles“
function swSteps(i){const u=i.unit,a=i.amt,f=Math.max(i.amt0||0,a);let m,p;
  if(isCount(u)){const g=u==='Scheibe'||i.ing==='eier';m=g?[1,2,3]:[1,.5,.25];p=1}
  else{const k=u==='g'||u==='ml'?1:1000,t=f*k;m=t>1500?[500,250,100]:t>=300?[200,100,50]:t>=100?[100,50,25]:[20,10,5];p=t>1500?500:t>=300?100:t>=100?50:10;m=m.map(x=>x/k);p/=k}
  const L=m.filter(x=>x<a-1e-6);return{m:L.length<3?[a,...L]:L,p,all:L.length<3}}
const swLab=(v,u,sg)=>{const[a,b]=isCount(u)?[FR[v]||fmtNum(v),'']:fmtAmt(v,u).split(' ');return`<b>${sg}${esc(a)}</b>${b?`<small>${esc(b)}</small>`:''}`};
function itemRow(i){const d=left(i.exp),c=expCls(d),fr=fillR(i),st=swSteps(i),lb=(v,sg)=>swLab(v,i.unit,sg);
  return`<div class="sw${openSw===i.id?' open':''}" data-id="${i.id}"><div class="swa" aria-hidden="${openSw===i.id?'false':'true'}">
      ${st.m.map((v,k)=>`<button class="swm" data-sa="minus" data-sv="${v}" tabindex="-1" aria-label="${st.all&&!k?'Alles verbraucht':esc(fmtAmt(v,i.unit))+' weniger'}">${st.all&&!k?'<b class="al">alles</b>':lb(v,'−')}</button>`).join('')}<button class="swp" data-sa="plus" data-sv="${st.p}" tabindex="-1" aria-label="${esc(fmtAmt(st.p,i.unit))} mehr">${lb(st.p,'+')}</button><button class="swd" data-sa="del" tabindex="-1" aria-label="Löschen">${icon('trash')}</button></div>
    <button class="it ${c}" data-id="${i.id}">
      <i class="dot fl-${c}"></i>
      <span class="itx"><span class="n">${esc(i.name)}</span>
        <span class="d">${fmtAmt(i.amt,i.unit)}${i.amt0>i.amt?' von '+fmtAmt(i.amt0,i.unit):''}${(vQ.trim()||vCat)&&isNF(i.ing)?' · '+esc(boxN(i)):''}${i.ing||i.rest?'':' · <b class="open">nicht in Rezepten</b>'}${i.opened?' · <b class="open">offen</b>':''}${esc(sameNote(i))}</span>
        <span class="bar"><i class="${fillCls(fr)}" style="width:${Math.round(fr*100)}%"></i></span></span>
      <span class="pill ${c}">${leftShort(d,i.exp)}</span></button></div>`}
function renderVorrat(){
  renderVCat();
  const ws=nq(vQ).split(' ').filter(Boolean),hit=!!(ws.length||vCat),byExp=(a,b)=>left(a.exp)-left(b.exp)||a.name.localeCompare(b.name,'de');
  let H=items,near=false;
  if(hit){H=items.filter(i=>vHit(i,ws)&&(!vCat||catOf(i.ing)===vCat));
    // Nichts wörtlich gefunden („Tomaten“ statt „Tomate“): was die App als dieselbe Zutat kennt
    if(!H.length&&ws.length){const m=match(vQ);if(m)H=items.filter(i=>i.ing===m);near=H.length>0}}
  const shopB=`<div class="row"><button class="sec" id="vQshop">${icon('cart','sm')} Auf die Liste</button></div>`;
  if(hit&&!H.length){$('#kList').innerHTML=`<div class="empty">„${esc(vQ.trim())}“ ist nicht da.${shopB}</div>`;return}
  // Eine ausklappbare Gruppe je Schrank. Bei Suche oder Kategorie nur Schränke mit Treffern, alle offen
  const NFL=H.filter(i=>isNF(i.ing)),food=H.filter(i=>!isNF(i.ing)),hint=swHint?'<p class="note swhint">← Wischen: Menge ändern, löschen</p>':'';
  const nfBox=NFL.length?`<details class="nfbox" ${hit||nfOpenV?'open':''} ${hit?'':'id="vNF"'}><summary>Nicht essbar <b>${NFL.length}</b></summary>${NFL.sort((a,b)=>a.name.localeCompare(b.name,'de')).map(itemRow).join('')}</details>`:'';
  $('#kList').innerHTML=(hit?`<p class="note" role="status">${near?`Ähnlich wie „${esc(vQ.trim())}“`:H.length===1?'1 Treffer':H.length+' Treffer'}</p>`:unitAsk())+boxes().map(g=>{
    const L=food.filter(i=>boxOf(i).id===g.id).sort(byExp),old=L.filter(i=>left(i.exp)<0).length,soon=L.filter(i=>left(i.exp)<=3).length-old;
    if(hit&&!L.length)return'';
    return`<details class="lgrp" ${hit?'open':`data-g="${esc(g.id)}" ${vOpen[g.id]?'open':''}`}><summary><span class="lic loc-${g.loc}">${icon(g.loc)}</span><span class="gt"><b>${esc(g.name)}</b><span class="gc">${L.length}</span>${old?`<span class="gs old">${old} abgelaufen</span>`:''}${soon?`<span class="gs">${soon} bald</span>`:''}</span></summary>
      ${L.length?hint+L.map(itemRow).join(''):`<p class="note gempty">Leer.</p>`}</details>`}).join('')+nfBox+(near?shopB:'');
}
// Auf-/zugeklappt gilt nur, solange die App offen ist: bleibt beim Wechsel der Reiter, nach dem Schließen ist alles eingeklappt
const vOpen={};localStorage.removeItem('kk-vopen');
function foldAll(){for(const k in vOpen)delete vOpen[k];nfOpenV=false;openSw=null;ckF='';fMeal='';mealAll=false;$('#cStD').open=false;renderVorrat();renderCheck()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)foldAll()});
$('#kList').addEventListener('toggle',e=>{const g=e.target.closest&&e.target.dataset&&e.target.dataset.g;if(g&&e.target.classList.contains('lgrp')){vOpen[g]=e.target.open}},true);
let nfOpenV=false,nfOpenB=false;
$('#kList').addEventListener('toggle',e=>{if(e.target.id==='vNF')nfOpenV=e.target.open},true);
let vqT=null;$('#vQ').oninput=e=>{vQ=e.target.value;if(vQ.trim())vCat='';   // Suche gilt immer für den ganzen Vorrat
  $('#vQx').classList.toggle('hide',!vQ);openSw=null;clearTimeout(vqT);vqT=setTimeout(renderVorrat,120)};
$('#vQ').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('#vQx').onclick=()=>{vQ='';$('#vQ').value='';$('#vQx').classList.add('hide');renderVorrat()};
// Ungewöhnlich große Stückzahlen (z. B. „700 Flaschen“) nicht still ändern, sondern einmal nachfragen
const LIQW=/saft|drink|milch|wasser|schorle|limo|cola|bier|wein|sirup|essig|oel\b|sahne/i;
function unitSus(i){return !i.unitOk&&((['Flasche','Glas','Dose','Becher'].includes(i.unit)&&i.amt>=50)||(i.unit==='Stk'&&i.amt>=50&&i.ing&&K[i.ing]&&['gemuese','obst'].includes(K[i.ing].cat)))}
function unitAsk(){const L=items.filter(unitSus);if(!L.length)return'';
  return`<div class="uask"><b>Stimmt das?</b>${L.slice(0,4).map(i=>{const to=catOf(i.ing)==='getraenke'||LIQW.test(i.name)||['milch','pflanzendrink','proteindrink','saft','wasser','limo','bier','wein'].includes(i.ing)?'ml':'g';
    return`<div class="uq"><span>${esc(i.name)}: <b>${esc(fmtAmt(i.amt,i.unit))}</b></span><button class="pri mini" data-ufix="${i.id}" data-to="${to}">${esc(i.amt+' '+to)}</button><button class="sec mini" data-uok="${i.id}">Stimmt so</button></div>`}).join('')}</div>`}
$('#kList').addEventListener('click',e=>{const f=e.target.closest('[data-ufix]'),k=e.target.closest('[data-uok]');if(!f&&!k)return;e.stopPropagation();
  const i=items.find(x=>x.id===(f||k).dataset[f?'ufix':'uok']);if(!i)return;const undo=snapshot();
  if(f){i.unit=f.dataset.to;i.amt0=Math.max(i.amt,i.amt0||0);toast(`${i.name}: ${fmtAmt(i.amt,i.unit)}`,undo)}else{i.unitOk=true}save();renderAll()},true);
$('#kList').onclick=e=>{
  if(e.target.closest('#vQshop')){const n=vQ.trim();const n2=n.charAt(0).toUpperCase()+n.slice(1);if(n){const k=addShop([{name:n2,ing:match(n)}]);toast(k?`„${n2}“ steht auf der Einkaufsliste`:`„${n2}“ stand schon auf der Einkaufsliste`)}return}
  const a=e.target.closest('[data-sa]');if(a){swAct(a.closest('.sw').dataset.id,a.dataset.sa,+a.dataset.sv);return}
  const b=e.target.closest('.it');if(!b)return;
  if(Date.now()-swEnd<150)return;                                   // Klick direkt nach dem Wischen ignorieren
  if(openSw){closeSw();return}                                      // offene Zeile: Tippen schließt sie nur
  editDlg(items.find(i=>i.id===b.dataset.id))};
// ---- Seitlich wischen: −/+ und Löschen ----
const SWW=270;let drag=null,swEnd=0;
function closeSw(){if(!openSw)return false;const el=$(`.sw[data-id="${openSw}"]`);if(el){el.classList.remove('open');el.querySelector('.swa').setAttribute('aria-hidden','true')}openSw=null;return true}
function swAct(id,act,sv){const i=items.find(x=>x.id===id);if(!i)return;const undo=snapshot();
  if(act==='del'){closeSw();if(typeof goneDlg==='function'){goneDlg(i);return}items=items.filter(x=>x.id!==id);save();renderAll();toast(i.name+' gelöscht',undo);return}
  const st=sv||stepOf(i.unit),v=Math.round((i.amt+(act==='plus'?st:-st))*1000)/1000;
  if(v<=0){closeSw();goneDlg(i);return}
  // 2½ Dosen: zwei bleiben zu, die angebrochene wird ein eigener, offener Eintrag
  const fr=v%1;if(act==='minus'&&boxed(i)&&i.unit!=='Stk'&&v>1&&fr>.01&&fr<.99&&openInfo(i)){const o=splitOpen(i,Math.floor(v),fr*unitG(i.unit,i.ing)),inf=markOpen(o);save();renderAll();toast(`${i.name}: ${fmtAmt(i.amt,i.unit)} zu, ${fmtAmt(o.amt,o.unit)} offen`+(inf?` · ${leftTxt(left(o.exp))}`:''),undo);return}
  const inf=act==='minus'&&(!boxed(i)||v<1)?markOpen(i):null;
  i.amt=v;if(v>i.amt0)i.amt0=v;save();renderAll();toast(`${i.name}: noch ${fmtAmt(v,i.unit)}`+(inf?` · offen, ${leftTxt(left(i.exp))}`:''),undo)}
$('#kList').addEventListener('pointerdown',e=>{const it=e.target.closest('.sw>.it');if(!it||e.button>0)return;const sw=it.parentElement;
  drag={sw,it,x:e.clientX,y:e.clientY,base:sw.classList.contains('open')?-SWW:0,dx:0,tr:[[performance.now(),0]],mode:null,id:e.pointerId}});
$('#kList').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.mode){if(Math.abs(dx)>5&&Math.abs(dx)>Math.abs(dy)){drag.mode='h';try{drag.it.setPointerCapture(e.pointerId)}catch(_){}drag.it.style.transition='none';
      if(openSw&&openSw!==drag.sw.dataset.id)closeSw()}else if(Math.abs(dy)>10)drag.mode='v'}
  if(drag.mode!=='h')return;e.preventDefault();drag.dx=dx;const now=performance.now();drag.tr.push([now,dx]);while(drag.tr.length>2&&now-drag.tr[0][0]>90)drag.tr.shift();
  drag.it.style.transform=`translateX(${Math.min(12,Math.max(-SWW-36,drag.base+dx))}px)`});
const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.mode!=='h')return;
  d.it.style.transition='';d.it.style.transform='';// schneller Wisch (Tempo in px/ms) genügt auch auf kurzem Weg, sonst reichen 40 px in die jeweilige Richtung
  const a=d.tr[0],z=d.tr[d.tr.length-1],v=z[0]>a[0]?(z[1]-a[1])/(z[0]-a[0]):0;
  const open=e.type==='pointerup'&&Math.abs(v)>.3&&Math.abs(d.dx)>16?v<0:d.base?d.dx<40:d.dx<-40;swEnd=Date.now();
  d.sw.classList.toggle('open',open);d.sw.querySelector('.swa').setAttribute('aria-hidden',open?'false':'true');
  openSw=open?d.sw.dataset.id:(openSw===d.sw.dataset.id?null:openSw);
  if(open&&swHint){swHint=false;try{localStorage.setItem('kk-swhint','1')}catch(_){}$$('.swhint').forEach(h=>h.remove())}};
$('#kList').addEventListener('pointerup',endDrag);$('#kList').addEventListener('pointercancel',endDrag);
document.addEventListener('pointerdown',e=>{if(openSw&&!e.target.closest('.sw.open'))closeSw()},true);
$('#addBtn').onclick=()=>editDlg(null);
$('#boxBtn').onclick=boxDlg;

// Herkunft eines Vorratseintrags. „von“ steht seit Format 14 am Eintrag; bei älteren verraten es die übrigen Felder (raw = kam über „Einkauf prüfen“)
const VON={bon:['doc','Kassenbon (Foto)'],pdf:['doc','Kassenbon (PDF)'],scan:['scan','Barcode gescannt'],hand:['edit','Eigener Eintrag'],liste:['cart','Einkaufsliste abgehakt'],text:['copy','Liste eingefügt'],zettel:['cam','Einkaufszettel (Foto)'],rest:['pot','Reste vom Kochen'],
  altbon:['doc','Kassenbon'],alt:['copy','Kassenbon oder Liste']};
const vonOf=i=>VON[i.von]?i.von:i.rest?'rest':i.ean?'scan':i.ls?'liste':i.price!=null?'altbon':i.raw?'alt':'hand';
function vonHtml(i){const k=vonOf(i),[ic,t]=VON[k],D=d=>pd(d).toLocaleDateString('de-DE'),bon=['bon','pdf','altbon'].includes(k),kauf=bon&&i.vonD&&i.vonD!==i.added;
  const z=[kauf&&'gekauft am '+D(i.vonD),i.added&&'eingetragen am '+D(i.added),bon&&i.price!=null&&eur(i.price),k==='scan'&&i.ls&&'über die Einkaufsliste'].filter(Boolean).join(' · '),
    y=[i.brand,i.ean&&'Barcode '+i.ean,i.raw&&!i.ean&&nq(i.raw)!==nq(i.name)&&(bon?'auf dem Bon: ':'im Original: ')+i.raw].filter(Boolean).join(' · ');
  return`<div class="von" id="eVon">${icon(ic)}<div><b>${esc(t+(bon&&i.store?' · '+i.store:''))}</b>${[z,y].filter(Boolean).map(x=>`<small>${esc(x)}</small>`).join('')}</div></div>`}

// Bearbeiten / Eintragen: Ort, Rest-Menge, Datum, „Immer im Haus“
function editDlg(it,pre){
  const isNew=!it,OB=isNew&&!(pre&&pre.shopS)&&curV==='kue'&&!vQ.trim()&&!vCat?boxes().filter(b=>vOpen[b.id]):[],P=OB.length===1?OB[0]:null;  // P: der einzige aufgeklappte Schrank
  const o=it?clone(it):Object.assign({id:uid(),name:'',ing:null,loc:P?P.loc:'kuehl',amt:1,unit:'Stk',exp:'',added:today()},pre||{});
  if(P&&boxCls(P.loc)===boxCls(o.loc)){o.loc=P.loc;o.box=P.id}
  let prevUnit=o.unit;const pack={amt:o.amt,unit:o.unit};let preOpen=false;
  const isStaple=()=>o.ing&&staples.some(s=>s.ing===o.ing);
  const SH=o.shopS||null,VD=o.verdict||null;delete o.shopS;delete o.verdict;let more=false;
  const nameF=`<label class="lbl" for="eName">Name</label><input id="eName" value="${esc(o.name)}" placeholder="z. B. Paprika" autocomplete="off">`;
  openD(`<h2>${SH?'Gescannt für „'+esc(SH.name)+'“':isNew?'Eintragen':esc(o.name)}</h2>
  ${VD?`<div class="scanres ${VD.cls}"><p>${VD.cls==='ok'?icon('check','sm')+' ':''}${esc(VD.txt)}</p>${VD.n?`<small>Für „${esc(SH.name)}“ schon ${VD.n}× gescannt</small>`:''}</div>`:''}
  ${isNew?'':vonHtml(o)}
  ${isNew&&(o.brand||o.ean)?`<p class="note">${esc([o.brand,o.ean&&'Barcode '+o.ean].filter(Boolean).join(' · '))}</p>`:''}
  ${o.aldi&&o.aldi.p?`<p class="note aldinote">ALDI-Preis ${eur(o.aldi.p)}${o.aldi.per?' ('+eur(o.aldi.per)+' je '+(o.aldi.u==='Stk'?'Stück':o.aldi.u)+')':''}${o.aldi.aktion?' · Aktion':''} · Stand ${pd(o.aldi.stand).toLocaleDateString('de-DE')}</p>`:''}
  ${isNew?nameF:''}
  <label class="lbl" for="eAmt">${isNew?'Menge':'Noch übrig'}</label>
  <div class="amt"><input id="eAmt" inputmode="decimal" value="${String(Math.round(o.amt*100)/100).replace('.',',')}"><select id="eUnit" aria-label="Einheit">${unitOpts(o.unit)}</select></div>
  ${isNew&&o.ean?'<div id="eOpenBox" class="hide"></div>':''}
  ${isNew?'':`<div class="quick" id="eQ"><button class="sec" data-q="0">Alles verbraucht</button><button class="sec" data-q=".5">Hälfte davon</button><button class="sec" data-q="step" id="eStep"></button><button class="sec" data-q="plus" id="ePlus"></button><button class="sec" data-q="full">Wieder voll</button></div>
  <p class="note">Ursprünglich ${fmtAmt(o.amt0,o.unit)}</p>
  <div id="eOpenW"><button class="swt" id="eOpen" role="switch" aria-checked="false" aria-describedby="eOpenN"><span>Geöffnet</span><i></i></button><p class="note" id="eOpenN"></p></div>`}
  <label class="lbl" for="eDate">Haltbar bis</label><input id="eDate" type="date" value="${esc(o.exp||'')}">
  <div class="quick" id="eD">${[2,3,5,7,14,30,90].map(d=>`<button class="sec" data-d="${d}" aria-label="in ${d} Tagen">+${d}</button>`).join('')}</div>
  <p class="note" id="eHint" role="status"></p>
  ${boxes().length>6?`<label class="lbl" for="eLoc">Schrank</label><select id="eLoc">${boxOpts(boxOf(o).id)}</select>`
    :`<div class="lbl">Schrank</div><div class="segs" id="eLoc" role="group" aria-label="Schrank">${boxes().map(b=>`<button class="seg loc-${b.loc}" data-b="${esc(b.id)}" aria-pressed="${boxOf(o).id===b.id}">${icon(b.loc)}<span>${boxLab(b)}</span></button>`).join('')}</div>`}
  <p class="note" id="eBoxN" role="status"></p>
  <label class="tog"><input type="checkbox" id="eStaple" ${isStaple()?'checked':''} ${o.ing?'':'disabled'}> <span>Immer im Haus</span></label>
  ${isNew?'':'<div id="eSame"></div>'}
  <details class="bxmv edm" id="eDet" ${o.ing||o.rest||!o.name?'':'open'}><summary><span>${isNew?'Rezept-Zuordnung':'Name & Rezept-Zuordnung'}</span><small id="eIngN"></small></summary>
  ${isNew?'':nameF}<label class="lbl" for="eIng">Zählt in Rezepten als</label><select id="eIng">${catOpts(o.ing)}</select><div id="eVar"></div></details>
  <div class="row${SH?' hide':''}"><button class="pri" id="${SH?'eSaveX':'eSave'}">${isNew?'Eintragen':'Speichern'}</button>${isNew?'':'<button class="sec danger" id="eDel">Austragen</button>'}<button class="sec" data-close>Abbrechen</button></div>
  ${SH?`<div class="row col"><button class="pri" id="eSave">${VD&&VD.cls!=='ok'&&VD.cls!=='mute'?'Trotzdem abhaken':'Abhaken'} & in den Vorrat</button><button class="sec" id="eMore">Abhaken & noch eins scannen</button><button class="sec" id="eTick">Nur abhaken, nicht in den Vorrat</button>${VD&&VD.cls!=='ok'?'<button class="sec" id="eAgain">Anderes Produkt scannen</button>':''}<button class="sec" data-close>Abbrechen</button></div>`:''}`);
  // Nach einem Scan steht „Nächstes“ neben „Eintragen“: speichern und gleich weiter scannen
  if(isNew&&o.ean&&!SH){const b=document.createElement('button');b.className='sec';b.id='eNext';b.setAttribute('aria-label','Eintragen und nächsten Barcode scannen');b.innerHTML=icon('scan')+'Nächstes';b.onclick=()=>{more=true;$('#eSave').click();more=false};$('#eSave').after(b)}
  const setIng=(id,fromName)=>{o.ing=id||null;$('#eIng').value=o.ing||'';$('#eStaple').disabled=!o.ing;$('#eStaple').checked=!!isStaple();
    if(isNew&&o.ing){if(!o.locTouched)sugBox(locOf(o.ing,$('#eName').value));if(!o.expTouched)$('#eDate').value=defExp(o.ing,o.loc,$('#eName').value);
      if(!o.amtTouched){const sz=fromName?sizeOf($('#eName').value):null;if(sz){$('#eAmt').value=String(sz.amt).replace('.',',');$('#eUnit').value=sz.unit}
        else if(o.ean){const z=scanSize({},o.ing);$('#eAmt').value=String(z.amt).replace('.',',');$('#eUnit').value=z.unit}
        else{const du=defUnit(o.ing);$('#eUnit').value=du;const a=pNum($('#eAmt').value);if((du==='g'||du==='ml')&&(!a||a<=1))$('#eAmt').value=String(pw(o.ing))}prevUnit=$('#eUnit').value;stepLbl()}}};
  const stepLbl=()=>{const b=$('#eStep');if(!b)return;const u=$('#eUnit').value,t=isCount(u)?'1':(u==='g'||u==='ml')?'100 '+u:'0,1 '+u;b.textContent='−'+t;$('#ePlus').textContent='+'+t};
  // Einheit wechseln: Menge umrechnen (z. B. 1500 g -> 1,5 kg; 1 Pck Toast -> 20 Scheiben)
  $('#eUnit').onchange=()=>{const nu=$('#eUnit').value,cur=pNum($('#eAmt').value);const ing=$('#eIng').value||o.ing;
    // Stück → Gewicht nur bei kleinen Zahlen umrechnen (1 Pck → 250 g); „120 Stk“ war fast immer 120 g gemeint → Zahl bleibt
    const keep=isCount(prevUnit)&&!isCount(nu)&&cur>20;
    if(cur!=null&&cur>0&&!keep){$('#eAmt').value=String(roundU(fromG(cur*unitG(prevUnit,ing),nu,ing),nu)).replace('.',',')}prevUnit=nu;stepLbl()};
  // Vorschlag aus dem Namen. Der aufgeklappte Schrank bleibt, solange die Kühlung passt; sonst gewinnt der Name. Sonst bekäme frisches
  // Hackfleisch 90 Tage, nur weil der Tiefkühler offen war (umgekehrt wäre das Datum nur zu vorsichtig)
  const sugBox=l=>{const ok=P&&boxCls(P.loc)===boxCls(l);setLoc(ok?P.loc:l,true,ok?P.id:null);$('#eBoxN').textContent=P&&!ok?`Vorschlag nach dem Namen statt „${P.name}“`:''};
  let tkD=null;
  function setLoc(l,silent,box){const was=o.loc;o.loc=l;if(box)o.box=box;else if(isNew)delete o.box;o.box=boxOf(o).id;if($('#eLoc').tagName==='SELECT')$('#eLoc').value=o.box;else $$('#eLoc .seg').forEach(b=>b.setAttribute('aria-pressed',b.dataset.b===o.box));
    if(l==='tk'&&was!=='tk'&&!silent){const d=left($('#eDate').value);if(d<30){tkD=$('#eDate').value;$('#eDate').value=addDays(90);$('#eHint').textContent='Im Tiefkühler hält es länger: Datum auf +90 Tage gesetzt.'}}
    // Doch nicht einfrieren: das lange Datum nicht mitnehmen
    else if(was==='tk'&&l!=='tk'&&!silent){if(tkD!=null&&$('#eDate').value===addDays(90)){$('#eDate').value=tkD;$('#eHint').textContent=''}
      else if(isNew&&o.ing&&!o.expTouched)$('#eDate').value=defExp(o.ing,l,$('#eName').value);
      else if(!isNew)$('#eHint').textContent='Nicht mehr tiefgekühlt: Datum prüfen.';tkD=null}}
  stepLbl();
  $('#eName').oninput=()=>{const v=$('#eName').value,m=match(v);if(m&&m!==o.ing)setIng(m,true);if(isNew&&!o.locTouched&&isTK(v))sugBox('tk');
    if(isNew&&!detT)$('#eDet').open=!!v.trim()&&!o.ing;drawIng();drawOp()};
  let detT=false;$('#eDet summary').onclick=()=>{detT=true};
  suggest($('#eName'),sugFood(Object.values(K)));
  $('#eIng').onchange=()=>{setIng($('#eIng').value,false);drawVar();drawIng();drawOp()};
  // Variante (Kräuterquark, Fruchtjoghurt …): Hinweis und Freigabe „wie normale Zutat“
  const drawVar=()=>{const v=varOf($('#eName').value,$('#eIng').value),B=$('#eVar');if(!B)return;const ck=$('#eCookOk');if(ck)o.cookOk=ck.checked;
    B.innerHTML=v?`<p class="note varnote">${v==='herzhaft'?'Gewürzte Sorte':'Gesüßte Sorte'} – Rezepte nehmen sie nur als Ersatz bei ${v==='herzhaft'?'herzhaften':'süßen'} Gerichten.</p><label class="tg"><input type="checkbox" id="eCookOk" ${o.cookOk?'checked':''}> Trotzdem wie normale Zutat verwenden</label>`:''};
  drawVar();$('#eName').addEventListener('input',drawVar);
  const drawIng=()=>{const g=$('#eIng').value,v=varOf($('#eName').value,g);$('#eIngN').textContent=(g?K[g].name:'keine')+(v?v==='herzhaft'?' · gewürzt':' · gesüßt':'')};
  drawIng();
  const pickBox=id=>{o.locTouched=o.boxTouched=true;$('#eBoxN').textContent='';setLoc(boxById(id).loc,false,id)};
  if($('#eLoc').tagName==='SELECT')$('#eLoc').onchange=e=>pickBox(e.target.value);else $('#eLoc').onclick=e=>{const b=e.target.closest('.seg');if(b)pickBox(b.dataset.b)};
  // Vor „geöffnet“ merken, was im Fenster stand; beim Zurückschalten kommt es wieder, außer man hat es inzwischen selbst geändert
  let op0=null,opT=false;
  const opFridge=()=>{if(boxCls(o.loc)==='raum'){o.boxTouched=false;setLoc('kuehl',true)}},opKeep=()=>({exp:$('#eDate').value,loc:o.loc,box:o.box,bt:o.boxTouched,et:o.expTouched}),
    opBack=b=>{if(b&&!o.boxTouched&&o.box!==b.box){setLoc(b.loc,true,b.box);o.boxTouched=b.bt}};
  // Schalter „Geöffnet“: rechnet mit markOpen an einer Kopie und zeigt Datum und Schrank im Fenster; gespeichert wird erst mit „Speichern“
  const drawOp=()=>{const b=$('#eOpen');if(!b)return;const inf=typeof openInfo==='function'?openInfo({name:$('#eName').value,ing:$('#eIng').value||null}):null;
    $('#eOpenW').classList.toggle('hide',!inf&&!o.opened&&!it.opened);b.setAttribute('aria-checked',!!o.opened);
    $('#eOpenN').textContent=[o.opened?(it.opened?'Seit '+pd(o.opened).toLocaleDateString('de-DE'):''):it.opened?'Datum prüfen: galt für geöffnet':inf?`Hält offen ca. ${inf.days} ${inf.days===1?'Tag':'Tage'}`:'',inf&&(o.opened||!it.opened)?inf.hint:''].filter(Boolean).join(' · ')};
  if($('#eOpen'))$('#eOpen').onclick=()=>{opT=true;
    if(o.opened){delete o.opened;if(op0){if($('#eDate').value===op0.set)$('#eDate').value=op0.exp;opBack(op0);op0=null}}
    else if(it.opened)o.opened=it.opened;
    else{const t={...o,name:$('#eName').value,ing:$('#eIng').value||null,exp:$('#eDate').value};if(!markOpen(t))return;
      op0={...opKeep(),set:t.exp};o.opened=t.opened;$('#eDate').value=t.exp;if(t.loc==='kuehl')opFridge()}
    drawOp()};
  drawOp();
  $('#eAmt').oninput=()=>{o.amtTouched=true;chkOpen()};
  // Gescannt, aber weniger als die volle Packung: „Ist schon geöffnet“ mit Auswahl, wie lange es noch hält
  const drawOpen=()=>{const b=$('#eOpenBox');if(!b)return;
    const inf=typeof openInfo==='function'?openInfo({...o,ing:$('#eIng').value||o.ing}):null,rec=inf?inf.days:null;
    const L=[1,2,3,5,7,14];if(rec&&!L.includes(rec)){L.push(rec);L.sort((x,y)=>x-y)}
    b.innerHTML=preOpen?`<div class="lbl">Geöffnet – wie lange hält es noch?</div><div class="quick" id="eOD">${L.map(d=>`<button class="sec${d===rec?' rec':''}" data-od="${d}" aria-pressed="${o.odays===d}">${d} ${d===1?'Tag':'Tage'}</button>`).join('')}</div>
      ${inf?`<p class="note">Empfehlung: ca. ${rec} ${rec===1?'Tag':'Tage'} · ${esc(inf.hint)}</p>`:''}<p class="note"><button class="link" data-od="x">Doch nicht geöffnet</button></p>`
      :`<button class="sec openbtn" data-od="open">Ist schon geöffnet</button><p class="note">Weniger als die volle Packung (${fmtAmt(pack.amt,pack.unit)})</p>`};
  const notOpen=()=>{preOpen=false;delete o.opened;delete o.odays;$('#eDate').value=op0.exp;o.expTouched=op0.et;opBack(op0);op0=null};
  const setOD=d=>{o.odays=d;$('#eDate').value=addDays(d);o.expTouched=true};
  const chkOpen=()=>{const b=$('#eOpenBox');if(!b)return;const a=pNum($('#eAmt').value);
    const less=a!=null&&a>0&&$('#eUnit').value===pack.unit&&a<pack.amt-1e-9;
    if(!less&&preOpen){notOpen();drawOpen()}
    if(less&&!b.innerHTML)drawOpen();b.classList.toggle('hide',!less)};
  if($('#eOpenBox')){$('#eOpenBox').onclick=e=>{const t=e.target.closest('[data-od]');if(!t)return;const v=t.dataset.od;
    if(v==='open'){op0=opKeep();preOpen=true;o.opened=today();opFridge();const inf=typeof openInfo==='function'?openInfo({...o,ing:$('#eIng').value||o.ing}):null;setOD(inf?inf.days:3)}
    else if(v==='x')notOpen()
    else setOD(+v);drawOpen()};
    $('#eUnit').addEventListener('change',chkOpen)}
  $('#eDate').oninput=()=>{o.expTouched=true};
  $('#eD').onclick=e=>{const d=e.target.dataset.d;if(d){$('#eDate').value=addDays(+d);o.expTouched=true}};
  // Mehrfach vorhanden: überzählige Einträge direkt hier entfernen
  if(!isNew){const box=$('#eSame'),draw=()=>{const L=sameItems(it).filter(x=>x.id!==it.id);
      box.innerHTML=L.length?`<div class="lbl">${L.length+1}× im Vorrat</div><ul class="ilist"><li><span class="li-n"><b>${fmtAmt(it.amt,it.unit)}</b> ${esc(boxN(it))}</span><span class="li-s">dieser</span></li>${L.map(x=>`<li><span class="li-n"><b>${fmtAmt(x.amt,x.unit)}</b> ${esc(boxN(x))}${x.exp?' · '+esc(leftShort(left(x.exp),x.exp)):''}</span><button class="x" data-same="${x.id}" aria-label="Eintrag entfernen">${icon('x')}</button></li>`).join('')}</ul><div class="row"><button class="sec" id="eOnly">Nur diesen behalten</button></div>`:''};
    const rm=ids=>{const undo=snapshot();items=items.filter(x=>!ids.includes(x.id));save();renderAll();draw();toast(ids.length>1?ids.length+' Einträge entfernt':'Eintrag entfernt',()=>{undo();if(box.isConnected)draw()})};
    box.onclick=e=>{const b=e.target.closest('[data-same]');if(b)rm([b.dataset.same]);else if(e.target.closest('#eOnly'))rm(sameItems(it).filter(x=>x.id!==it.id).map(x=>x.id))};draw()}
  // Austragen, „Alles verbraucht“ und Menge 0: immer dieselbe Frage (aufgebraucht oder weggeworfen)
  const gone=pre=>{const real=items.find(i=>i.id===o.id);if(real)goneDlg(real,pre,()=>editDlg(real))};
  if(!isNew)$('#eQ').onclick=e=>{const q=e.target.dataset.q;if(q==null)return;if(q==='0'){gone();return}const cur=pNum($('#eAmt').value)||0;
    const u=$('#eUnit').value,full=fromG(o.amt0*unitG(o.unit,o.ing),u,o.ing),st=isCount(u)?1:(u==='g'||u==='ml')?100:.1;
    const v=q==='full'?roundU(full,u):q==='step'?Math.max(0,Math.round((cur-st)*100)/100):q==='plus'?Math.round((cur+st)*100)/100:roundU(cur*.5,u);$('#eAmt').value=String(v).replace('.',',')};
  $('#eSave').onclick=()=>{
    const name=$('#eName').value.trim();if(!name){if(!isNew)$('#eDet').open=true;$('#eName').focus();return}
    const amt=pNum($('#eAmt').value),unit=$('#eUnit').value;
    // „Immer im Haus“
    const st=$('#eStaple').checked,ing=$('#eIng').value||null,setSt=()=>{
    if(ing&&st&&!staples.some(s=>s.ing===ing))staples.push(stapleDef(ing));
    if(ing&&!st)staples=staples.filter(s=>s.ing!==ing)};
    if(!isNew&&(amt==null||amt<=0)){gone(setSt);return}
    const undo=snapshot();setSt();
    const rec={...o,name:isNew?cleanName(name):name,ing,unit,amt:amt==null||amt<=0?1:amt,exp:$('#eDate').value};
    delete rec.amtTouched;delete rec.expTouched;delete rec.locTouched;delete rec.boxTouched;delete rec.aldi;if(o.boxTouched)boxLearn(ing,o.box);
    {const v=varOf(rec.name,rec.ing),ck=$('#eCookOk');if(v){rec.var=v;rec.cookOk=!!(ck&&ck.checked)}else{delete rec.var;delete rec.cookOk}}
    delete rec.odays;if(!isNew&&(rec.amt!==it.amt||rec.unit!==it.unit))rec.unitOk=true;
    rec.amt0=isNew?(o.ean&&rec.unit===pack.unit&&rec.amt<pack.amt?pack.amt:rec.amt):isCount(it.unit)!==isCount(unit)?rec.amt:Math.max(rec.amt,roundU(fromG(o.amt0*unitG(it.unit,it.ing||ing),unit,ing),unit));
    // Weniger übrig als vorher: Packung wurde angebrochen
    let whole=false;const autoOpen=!isNew&&!opT&&!rec.opened&&toG(rec)<toG(it)-0.5&&!o.expTouched&&!(whole=boxed(rec)&&rec.unit===it.unit&&rec.amt>=1)?markOpen(rec):null;
    if(autoOpen&&o.boxTouched){rec.loc=o.loc;rec.box=o.box}   // selbst gewählter Schrank bleibt
    if(isNew&&o.ean){prodCache[o.ean]={...(prodCache[o.ean]||{}),name:rec.name,brand:o.brand||'',ing:rec.ing,mine:{amt:rec.amt0,unit:rec.unit}};saveP()}
    if(isNew)rec.von=o.ean?'scan':'hand';
    if(isNew&&SH){rec.ls=today();if(SH.pid&&items.some(i=>i.id===SH.pid))(SH.pids=SH.pids||[]).push(rec.id);else SH.pid=rec.id;SH.done=true}
    // Gescanntes ALDI-Produkt: Regalpreis zählt wie ein Bon-Preis für Rezeptpreise und Budget (Aktionspreise nicht)
    if(isNew&&o.aldi&&o.aldi.p&&!o.aldi.aktion&&ing)recordPrices([{ing,name:rec.name,price:o.aldi.p,amt:o.aldi.amt||rec.amt0,unit:o.aldi.amt?o.aldi.unit:rec.unit}],'ALDI (Scan)');
    if(isNew){items.push(rec);recordBuy([rec])}else{items[items.findIndex(i=>i.id===o.id)]=rec;
      if(whole&&rec.amt%1>.01&&openInfo(rec))markOpen(splitOpen(rec,Math.floor(rec.amt),rec.amt%1*unitG(rec.unit,ing)))} // 2½ Dosen: 2 bleiben zu, eine ist offen
    if(!isNew&&it.ing!==ing)learn(name,{ing,loc:rec.loc});
    if(SH){save();closeD();renderAll();toast(`${name}: ${fmtAmt(rec.amt,rec.unit)} → ${boxN(rec)} · „${SH.name}“ abgehakt`,undo);if(more)scanFor(SH);return}
    save();closeD();renderAll();toast(isNew?name+' eingetragen':autoOpen||rec.opened&&!it.opened?'Gespeichert · '+openMsg(rec,autoOpen):'Gespeichert',undo);if(more)startSerie()};
  if(SH){$('#eMore').onclick=()=>{more=true;$('#eSave').click()};
    $('#eTick').onclick=()=>{const undo=snapshot();SH.done=true;ownBought(SH.name);save();closeD();renderAll();toast(`„${SH.name}“ abgehakt`,undo)};
    if($('#eAgain'))$('#eAgain').onclick=()=>{closeD();scanFor(SH)}}
  if(!isNew)$('#eDel').onclick=()=>gone();
  if(isNew&&!o.name)setTimeout(()=>{const x=$('#eName');if(x)x.focus()},50);
  if(isNew&&o.ing&&!o.exp)setIng(o.ing,false);
}

// ================= Barcode-Scan + Open Food Facts =================
let qr=null;
let scanRun=0,scanCb=null,scanM=false; // scanM = Serie: Kamera bleibt an, alles sammelt sich und wird danach zusammen geprüft
// Die Bibliothek verkleinert den Ausschnitt auf Bildschirmpixel – feine Striche verschwimmen. Hier wird die volle Kameraauflösung genutzt.
// Braucht disableFlip:true (Spiegeln würde sonst neben die vergrößerte Fläche zeichnen)
function sharpScan(q){const v=$('#reader video'),c=q.canvasElement,x=q.context,g=q.qrRegion;if(!v||!c||!x||!g||!v.clientWidth)return;
  const k=Math.min(4,1200/g.width,v.videoWidth/v.clientWidth);if(!(k>1))return;
  c.width=Math.round(g.width*k);c.height=Math.round(g.height*k);x.scale(k,k)}
async function stopQr(q){try{await q.stop()}catch(e){}try{q.clear()}catch(e){}}
async function stopScan(){scanRun++;scanM=false;$('#scan').classList.add('hide');const q=qr;qr=null;if(q&&q.kkReady)await stopQr(q)}   // startet die Kamera noch, schaltet der Start-Code sie ab
$('#scanX').onclick=()=>scnEnd();
// Licht nur anbieten, wenn die Kamera es kann
function scanTorch(q){let c=null;try{c=q.getRunningTrackCapabilities()}catch(e){}$('#scanL').classList.toggle('hide',!(c&&c.torch))}
async function startScan(onCode,msg,multi){
  const run=++scanRun,seen={};scanCb=onCode;scanM=!!multi;scnBar();$('#scanN').value='';$('#scanL').classList.add('hide');$('#scanL').setAttribute('aria-pressed',false);
  $('#scan').classList.remove('hide');$('#scanMsg').innerHTML=msg||'Barcode in den Rahmen halten';
  if(!window.Html5Qrcode){$('#scanMsg').textContent='Scanner nicht geladen. Nummer unten eintippen.';return}
  const F=Html5QrcodeSupportedFormats;
  // UPC-E fehlt absichtlich: kommt im deutschen Handel nicht vor und liest halbe EAN-Codes falsch
  const q=qr=new Html5Qrcode('reader',{formatsToSupport:[F.EAN_13,F.EAN_8,F.UPC_A],experimentalFeatures:{useBarCodeDetectorIfSupported:true},verbose:false});
  let done=false;
  const su=q.setupUi;if(su)q.setupUi=function(...a){su.apply(this,a);sharpScan(this)};   // sobald die Arbeitsfläche angelegt ist
  try{await q.start({facingMode:'environment'},{fps:12,disableFlip:true,videoConstraints:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080},advanced:[{focusMode:'continuous'}]},qrbox:(w,h)=>({width:Math.max(50,Math.min(300,w*.85)|0),height:Math.max(50,Math.min(160,h*.4)|0)})},
      async code=>{if(done||run!==scanRun)return;
        // Serie: dasselbe Produkt zählt erst wieder, wenn es kurz aus dem Bild war
        if(multi){const n=Date.now(),l=seen[code]||0;seen[code]=n;if(n-l<2000)return;if(navigator.vibrate)navigator.vibrate(60);onCode(code);return}
        done=true;if(navigator.vibrate)navigator.vibrate(60);await stopScan();onCode(code)},()=>{});
    q.kkReady=true;if(run!==scanRun)await stopQr(q);else scanTorch(q);                    // während des Kamerastarts abgebrochen
  }catch(err){if(run===scanRun)$('#scanMsg').textContent='Keine Kamera. Zugriff für die App erlauben oder die Nummer eintippen.'}
}
$('#scanBtn').onclick=()=>addDlg();
// Nummer von Hand, wenn der Barcode zerknittert ist: Prüfziffer fängt Tippfehler ab
const eanOk=c=>/^(\d{8}|\d{12,13})$/.test(c)&&[...c].reverse().reduce((s,x,i)=>s+x*(i%2?3:1),0)%10===0;
$('#scanF').onsubmit=async e=>{e.preventDefault();const c=$('#scanN').value.replace(/\D/g,'');
  if(!eanOk(c)){$('#scanMsg').textContent=c?'Nummer stimmt nicht – alle Ziffern unter dem Barcode':'Ziffern unter dem Barcode eintippen';$('#scanN').focus();return}
  const go=scanCb;if(scanM){$('#scanN').value='';if(go)go(c);return}$('#scanN').blur();await stopScan();if(go)go(c)};
$('#scanL').onclick=async()=>{const b=$('#scanL'),v=$('#reader video'),t=v&&v.srcObject&&v.srcObject.getVideoTracks()[0],on=b.getAttribute('aria-pressed')!=='true';if(!t)return;
  try{await t.applyConstraints({advanced:[{torch:on},{focusMode:'continuous'}]});b.setAttribute('aria-pressed',on)}catch(e){b.classList.add('hide')}};
// ================= Widget auf dem Startbildschirm =================
// Empfehlung des Tages (wie oben in den Rezepten) und die Einträge, die zuerst ablaufen. Die Tage rechnet das Widget selbst.
let wsT=0;
function widgetData(){const M=mealNow(),top=slots&&slP&&slots.find(s=>s.t);let e=top&&slP.E.get(slId(top));
  if(!e){const all=R.map(viewR).filter(Boolean).map(r=>evalR(r,portions)).filter(x=>x.have.length>0&&mealRank(x.r,M)===0&&!isSkip(x.r.id));e=topRank(all)[0]||all.sort((a,b)=>missN(a)-missN(b)||b.score-a.score)[0]}
  const w=MEALS[M][2]||'heute',mc=e?missN(e):0;
  return{label:w.charAt(0).toUpperCase()+w.slice(1),rec:e?{id:e.r.id,name:e.r.name,meta:e.r.min+' Min. · '+(mc?(mc===1?'1 Zutat fehlt':mc+' Zutaten fehlen'):'alles da'),date:today()}:null,
    items:items.filter(i=>i.exp&&!isNF(i.ing)&&i.loc!=='tk').sort((a,b)=>a.exp.localeCompare(b.exp)).slice(0,12).map(i=>({n:cleanName(i.name),e:i.exp}))}}
function widgetSync(now){if(!WIDGET)return;clearTimeout(wsT);const go=()=>{try{WIDGET.setData({data:JSON.stringify(widgetData())}).catch(()=>{})}catch(e){}};if(now)go();else wsT=setTimeout(go,1500)}
window.kkWidgetSync=widgetSync;
window.kkWidgetOpen=v=>{v=String(v||'');closeD();if(v.startsWith('r:')){const id=v.slice(2);show('rez');if(R.some(r=>r.id===id))openR(id)}else show(v==='kue'?'kue':'rez')};
setTimeout(()=>widgetSync(true),2500);
// Barcode: erst die mitgelieferte Produktliste (www/eans/NN.json, offline), dann Open Food Facts online
// Produktliste in 100 Teilen nach den letzten zwei Ziffern – geladen wird nur der Teil, der gebraucht wird
const eanDB={};
async function eanLocal(ean){
  const k=ean.slice(-2);if(!eanDB[k]){try{eanDB[k]=await (await fetch('eans/'+k+'.json')).json()}catch(e){eanDB[k]={}}}
  const D=eanDB[k],r=D[ean]||D['0'+ean]||D[ean.replace(/^0+/,'')];if(!r)return null;
  const [name,brand,pq,pu,ing,kcal,pr,ch,f]=r;
  // Trinkfertige Protein-Drinks stehen in der Liste teils als Pulver, Milch oder Schokolade
  const trink=(!ing||['proteinpulver','milch','schokolade','pudding'].includes(ing))&&bonProtein(nameKey((brand||'')+' '+name),pu?{amt:+pq,unit:pu}:null)==='proteindrink'&&(pr==null||pr<25);
  return{name,brand,qty:'',pq,pu,ing:trink?'proteindrink':ing&&K[ing]?ing:null,cats:'',nut:kcal!=null?{kcal,p:pr,ch,f}:null,src:'lokal'}}
async function eanOnline(ean){
  try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),8000);
    const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(ean)+'.json?fields=product_name,product_name_de,generic_name_de,brands,quantity,product_quantity,product_quantity_unit,nutriments,categories_tags',{signal:ctl.signal});
    const j=await r.json();if(!(j&&j.status===1&&j.product))return null;const q=j.product,n=q.nutriments||{};
    const p={name:(q.product_name_de||q.product_name||q.generic_name_de||'').trim(),brand:(q.brands||'').split(',')[0].trim(),qty:q.quantity||'',pq:num(q.product_quantity),pu:q.product_quantity_unit||'',
       cats:(q.categories_tags||[]).join(' '),nut:{kcal:num(n['energy-kcal_100g']),p:num(n.proteins_100g),ch:num(n.carbohydrates_100g),f:num(n.fat_100g)}};
    if(Object.values(p.nut).every(v=>v===null))p.nut=null;return p.name?p:null}catch(e){return null}}
// ALDI-Sortiment (aldi.json, Stand siehe Datei): Regalpreis zu bekannten Barcodes und Auswahlliste für unbekannte Barcodes
let aldiDB=null;
async function aldiData(){if(!aldiDB){try{aldiDB=await (await fetch('aldi.json')).json()}catch(e){aldiDB={p:[],e:{}}}}return aldiDB}
const aldiRec=(r,stand)=>r?{n:r[0],b:r[1],amt:r[2],unit:r[3],p:r[4],per:r[5],u:r[6],aktion:!!r[7],stand}:null;
async function aldiOf(ean){const D=await aldiData(),e=D.e||{};const i=e[ean]??e['0'+ean]??e[ean.replace(/^0+/,'')];return i==null?null:aldiRec(D.p[i],D.stand)}
const aldiName=n=>cleanName(String(n).replace(/\s*\d+([.,]\d+)?\s*(kg|g|ml|l)\b/i,'').replace(/\s+,/g,',').replace(/,\s*$/,'').trim());
// Unbekannter Barcode: passendes ALDI-Produkt antippen – die App merkt sich den Barcode
function aldiPick(ean,hint){return new Promise(async res=>{const D=await aldiData();if(!D.p||!D.p.length)return res(null);
  let done=false;const fin=v=>{if(!done){done=true;res(v)}};
  openD(`<h2>Barcode noch unbekannt</h2><p class="note">Ist es ein ALDI-Produkt? Einmal antippen – beim nächsten Scan kennt die App es. Barcode ${esc(ean)}</p>
  <input id="apQ" placeholder="Produkt suchen, z. B. Milch, Salami" autocomplete="off" value="${esc(hint||'')}"><div id="apL" class="aplist"></div>
  <div class="row"><button class="sec" id="apNo">Nicht dabei – selbst eintragen</button></div>`);
  const draw=()=>{const q=nq($('#apQ').value).split(' ').filter(w=>w.length>1),L=$('#apL');if(!L)return;
    if(!q.length){L.innerHTML='<p class="note">Ein paar Buchstaben vom Produktnamen eintippen.</p>';return}
    let hits=[];for(let i=0;i<D.p.length;i++){const r=D.p[i],t=nq(r[0]+' '+r[1]);if(q.every(w=>t.includes(w)))hits.push(i)}
    const sc=i=>{const n=nq(D.p[i][0]);return (n.startsWith(q[0])?0:n.split(' ').some(w=>w.startsWith(q[0]))?1:2)*1000+n.length};hits=hits.sort((x,y)=>sc(x)-sc(y)).slice(0,40);
    L.innerHTML=hits.map(i=>{const r=D.p[i];return`<button class="apitem" data-i="${i}"><b>${esc(r[0])}</b><small>${esc([r[1],eur(r[4])].filter(Boolean).join(' · '))}</small></button>`}).join('')||'<p class="note">Nichts gefunden – anders schreiben oder selbst eintragen.</p>';
    $$('#apL .apitem').forEach(b=>b.onclick=()=>{const r=D.p[+b.dataset.i];fin({name:aldiName(r[0]),brand:r[1],pq:r[2],pu:r[3],qty:r[2]?r[2]+' '+r[3]:'',cats:'',nut:null,src:'aldi',aldi:aldiRec(r,D.stand)})})};
  $('#apQ').oninput=draw;draw();setTimeout(()=>{const q=$('#apQ');if(q)q.focus()},50);
  $('#apNo').onclick=()=>fin(null)})}
// Menge aus dem Produkt immer in g bzw. ml (kg/l/cl umgerechnet); ohne Angabe die übliche Packungsgröße
const LIQ=new Set(['milch','pflanzendrink','sahne','oel','essig','sojasauce','saft','wasser','limo','bier','wein','spirituosen']);
function scanSize(p,ing){
  if(p.mine)return p.mine;
  const gm=(a,u)=>{u=String(u||'').toLowerCase();if(!(a>0))return null;
    if(u==='kg')return{amt:a*1000,unit:'g'};if(u==='l')return{amt:a*1000,unit:'ml'};if(u==='cl')return{amt:a*10,unit:'ml'};
    if(u==='g'||u==='ml')return{amt:a,unit:u};return null};
  const t=String(p.qty||'').toLowerCase().replace(/(\d),(\d)/g,'$1.$2');let m=t.match(/(\d+(?:\.\d+)?)\s*cl(?![a-z])/);
  let sz=gm(num(p.pq),p.pu)||(m&&gm(+m[1],'cl'));
  if(!sz){const z=sizeOf(p.qty||'')||sizeOf(p.name||'');if(z)sz=z.unit==='g'||z.unit==='ml'||z.unit==='kg'||z.unit==='l'?gm(z.amt,z.unit):z}
  if(sz)return toPref(ing,Math.round(sz.amt*10)/10,sz.unit);
  const liq=LIQ.has(ing)||catOf(ing)==='getraenke'||/beverages|getranke|drinks|milks/.test(p.cats||'');
  if(UPREF[ing]==='Stk')return{amt:1,unit:'Stk'};const pw=ing&&K[ing]&&K[ing].pw;return{amt:pw||(liq?1000:100),unit:liq?'ml':'g'}}
// Kalorien je 100 g, über denen ein gescanntes Produkt nicht diese Zutat sein kann (Waffeleier sind keine Eier, Röstzwiebeln keine Zwiebeln)
const KMAX={erbsen:150,eier:265,milch:130,joghurt:210,quark:260,pflanzendrink:110,wein:200,bier:110,apfel:130,birne:130,banane:150,orange:110,trauben:130,beeren:130,kiwi:110,exoten:180,steinobst:130,mango:130,ananas:130,granatapfel:130,kirschen:130,pfirsich:130,pflaumen:130,melone:90,zitrone:120,
 tomate:100,paprika:100,zwiebel:100,moehre:100,gurke:60,zucchini:60,aubergine:80,pilze:100,spinat:120,brokkoli:100,blumenkohl:100,kohl:120,kohlrabi:80,lauch:100,salat:70,sellerie:100,kuerbis:110,radieschen:100,bohnen:150,ingwer:130,knoblauch:200,mais:170,kraeuter:120,haehnchen:300,kartoffel:160,passiert:170,sojasauce:330};
const KMIN={gouda:130,nudeln:140,butter:300,mehl:200,zucker:200};const FRUIT=new Set([...FGR,'apfel','birne','banane','trauben','beeren','orange','kiwi']);
// Nährwerte mit vertauschten kJ/kcal über Eiweiß, Kohlenhydrate und Fett geradeziehen
const scanKcal=n=>{const m=4*(n.p||0)+4*(n.ch||0)+9*(n.f||0);return m>15&&n.kcal>m*1.8?m:n.kcal};
const scanPas=(id,p)=>{if(!id||!p.nut||p.nut.kcal==null||(id==='butter'&&/butter$/.test(norm(p.name||'').trim())))return true;if(id==='gouda'&&p.nut.ch>12&&!(p.nut.p>=18))return false; // Cheeseburger, Käsesnacks
  const k=scanKcal(p.nut);return!(k>(KMAX[id]||1e9)||k<(KMIN[id]||0))};
function scanIng(p){if(p.mine&&p.ing&&K[p.ing])return p.ing;const id=fein(scanIng0(p),p.name);if(!p.mine&&id==='eier'&&/schoko|waffel|nougat|marzipan|likoer|salat|praline|aufstrich|pulver|baiser/.test(norm(p.name)))return null;if(scanPas(id,p))return id;
  if(id==='nudeln')return'fertiggericht';const n=p.name?matchInfo(p.name).id:null,nm=norm(p.name||'');
  if((id==='wein'||id==='bier')&&p.nut.p==null)return id; // nur kJ statt kcal hinterlegt
  if(FRUIT.has(id)&&n!=='marmelade'&&scanKcal(p.nut)>180&&(p.nut.f||0)<6&&(p.nut.ch||0)>45&&!/riegel|schnitte|bonbon|keks|kuchen|sirup|saft|jelly|gelee|pulver|sauce|gummi|\bgold\b/.test(nm))return'trockenobst';
  if(n&&n!==id&&scanPas(n,p))return n;return id==='kraeuter'?'gewuerz':null}
function scanIng0(p){
  if(p.ing&&K[p.ing])return p.ing;if(!p.name)return null;
  const c=typeof CATMAP!=='undefined'&&(p.cats||'').split(' ').reverse().map(x=>CATMAP[x]).find(x=>x&&K[x]);if(c)return c;
  const a=matchInfo(p.name);if(a.score>=.75)return a.id;
  return matchInfo(p.name+' '+(p.cats||'').replace(/[a-z]{2}:/g,' ').replace(/-/g,' ')).id||null}
async function getProd(ean,still){
  let p=prodCache[ean];
  if(!p||!p.name){
    if(!still)openD(`<h2>Suche Produkt …</h2><p class="note">Barcode ${esc(ean)}</p>`);
    p=await eanLocal(ean)||await eanOnline(ean);
    if(p){prodCache[ean]=p;saveP()}
  }
  if(p&&p.name&&!('aldi' in p)){p.aldi=await aldiOf(ean);prodCache[ean]=p;saveP()}
  return p||{name:''}}
// ----- Mehrere Produkte nacheinander scannen, danach alles in „Einkauf prüfen“ -----
let scnL=[],scnP=new Set();
function scnBar(){const n=scnL.reduce((a,d)=>a+d.qty,0),b=$('#scanX');b.innerHTML=scanM&&n?`${icon('check','sm')} ${n} prüfen`:'Abbrechen';b.className=scanM&&n?'pri big':'sec'}
function startSerie(L){scnL=L||[];startScan(scnAdd,scnL.length?'Weiter scannen':'Barcode in den Rahmen halten',true)}
function scnAdd(ean){const L=scnL,old=L.find(d=>d.ean===ean),say=t=>{if(scanM&&L===scnL)$('#scanMsg').textContent=t;scnBar()};
  if(old){old.qty++;old.amt=roundU(old.amt+old.pk.amt,old.unit);say(`${old.qty}× ${old.name}`);return}
  const d={ean,name:'Barcode '+ean,noName:true,qty:1,lines:1,ing:null,amt:1,unit:'Stk',pk:{amt:1,unit:'Stk'},loc:'kuehl',exp:'',take:true,scan:true,bought:0};L.push(d);say('Suche …');
  const job=getProd(ean,true).catch(()=>({})).then(p=>{p=p||{};const ing=scanIng(p),sz=scanSize(p,ing),name=p.aldi&&p.aldi.n?aldiName(p.aldi.n):p.name;
    if(!name){say('Unbekannt – Name gleich beim Prüfen');return}
    const loc=locOf(ing,name+' '+(p.cats||'')),q=d.qty;
    Object.assign(d,{name,noName:false,ing,sure:!!ing,brand:p.brand,aldi:p.aldi||null,nut:p.nut&&p.nut.kcal!=null?{kcal:p.nut.kcal||0,p:p.nut.p||0,ch:p.nut.ch||0,f:p.nut.f||0}:null,
      amt:roundU(sz.amt*q,sz.unit),unit:sz.unit,pk:{amt:sz.amt,unit:sz.unit},loc,exp:defExp(ing,loc,name),there:items.some(i=>i.ean===ean||(ing&&i.ing===ing)),bought:ing?buyCount(ing):0});
    say(`${name} · ${fmtAmt(d.amt,d.unit)}`)}).finally(()=>scnP.delete(job));scnP.add(job)}
// Was ein gescanntes Produkt zusätzlich mitbringt; merkt Name, Zutat und Größe für den nächsten Scan
function scnRec(d){const full=d.unit===d.pk.unit?Math.max(d.amt,roundU(d.pk.amt*d.qty,d.unit)):d.amt,v=varOf(d.name,d.ing);
  prodCache[d.ean]={...(prodCache[d.ean]||{}),name:d.name,brand:d.brand||'',ing:d.ing,mine:{amt:d.unit===d.pk.unit?d.pk.amt:d.amt/d.qty,unit:d.unit}};saveP();
  if(d.aldi&&d.aldi.p&&!d.aldi.aktion&&d.ing)recordPrices([{ing:d.ing,name:d.name,price:d.aldi.p,amt:d.aldi.amt||d.pk.amt,unit:d.aldi.amt?d.aldi.unit:d.pk.unit}],'ALDI (Scan)');
  return{ean:d.ean,amt0:full,...(d.brand?{brand:d.brand}:{}),...(d.nut?{nut:d.nut}:{}),...(d.open?{opened:today()}:{}),...(v?{var:v}:{})}}
async function scnEnd(){const m=scanM,L=scnL;await stopScan();if(!m||!L.length)return;
  if(scnP.size){bonShow('load','Produkte werden gesucht …');const run=bonRun;await Promise.race([Promise.all([...scnP]),new Promise(f=>setTimeout(f,8000))]);if(run!==bonRun)return}
  dupBon=null;curBonKeys=null;curStore='';bonInf=null;bonSeen=null;diff=L;renderDiff()}
$('#bonMore').onclick=()=>{const L=diff,c=bonChg===diff;$('#bonW').classList.add('hide');startSerie(L);if(c)bonChg=L};
async function lookup(ean){
  let p=await getProd(ean);
  if(!p.name){const a=await aldiPick(ean);if(a){p=a;prodCache[ean]=p;saveP()}}
  const ing=scanIng(p),sz=scanSize(p,ing);
  const nut=p.nut&&p.nut.kcal!=null?{kcal:p.nut.kcal||0,p:p.nut.p||0,ch:p.nut.ch||0,f:p.nut.f||0}:null;
  editDlg(null,{name:p.aldi&&p.aldi.n?aldiName(p.aldi.n):p.name,ing,loc:locOf(ing,p.name+' '+(p.cats||'')),ean,brand:p.brand,nut,amt:sz.amt,unit:sz.unit,amtTouched:!!p.name,aldi:p.aldi||null});
  if(!p.name){toast('Barcode noch unbekannt – Namen eintragen, beim nächsten Scan kennt die App das Produkt');setTimeout(()=>{const n=$('#eName');if(n)n.focus()},50)}
}

// ================= Einkaufsliste =================
// Mengen stehen je Herkunft in s.q ({'r:Rezept-ID': {amt,unit}, hand: …}): dasselbe Rezept nochmal antippen ersetzt seine Menge, verschiedene Rezepte zählen zusammen
const qLab=(a,u)=>u==='Stk'?fmtAmt(a,u).replace(/Stk$/,'Stück'):u==='Zehe'&&a>1?fmtAmt(a,u)+'n':fmtAmt(a,u);
// Ohne Angabe: eine übliche Einheit (1 l Milch, 1 Pck. Hackfleisch, 1 Stück Brot)
function defQ(s){const ing=s.ing||match(s.name),k=ing&&K[ing];if(!k||isNF(ing))return{amt:1,unit:'Stk'};
  const u=k.unit;return{amt:1,unit:PIECE.has(ing)||(!u&&k.cat==='backwaren')?'Stk':u&&u!=='g'&&u!=='ml'?u:'Pck'}}
// s.fix = von Hand geänderte Gesamtmenge, gilt bis ein Rezept die Menge neu setzt
function shopQ(s){if(s.fix)return qLab(s.fix.amt,s.fix.unit);if(!s.q||!Object.keys(s.q).length){const d=defQ(s);return qLab(d.amt,d.unit)}const t={};for(const k in s.q||{}){const{amt,unit}=s.q[k];t[unit]=(t[unit]||0)+amt}return Object.entries(t).map(([u,a])=>qLab(a,u)).join(' + ')}
const isKName=(n,ing)=>!!(ing&&K[ing]&&nq(K[ing].name)===nq(n));
function addShop(list){let n=0;for(const o of list){const key=nameKey(o.name);
  let s=shop.find(s=>!s.done&&(nameKey(s.name)===key||(o.ing&&s.ing===o.ing&&(isKName(s.name,s.ing)||isKName(o.name,o.ing)))));
  const neu=!s;if(neu){s={id:uid(),name:o.name,ing:o.ing||null,done:false};shop.push(s)}else if(isKName(s.name,s.ing)&&!isKName(o.name,o.ing))s.name=o.name;
  if(!o.src||(!neu&&!s.q))s.m=true; // s.m = selbst eingetragen, bleibt beim Entfernen eines Rezepts stehen
  let ch=false;if(o.q&&o.q.amt>0){const k=o.src||'hand',v=s.q&&s.q[k];ch=!v||v.amt!==o.q.amt||v.unit!==o.q.unit;if(ch){s.q={...s.q,[k]:o.q};delete s.fix}}
  if(neu||ch)n++}
  save();renderShop();return n}
const upU=(v,u)=>u==='g'||u==='ml'?Math.ceil(v/5-1e-6)*5:u==='EL'||u==='TL'?Math.ceil(v*2-1e-6)/2:Math.max(1,Math.ceil(v-.05));
// Was man im Laden als Stück, Dose, Flasche … kauft, steht auch so auf der Liste
const buyG=(id,g)=>PIECE.has(id)?{amt:upU(g/pw(id),'Stk'),unit:'Stk'}:K[id].unit&&isCount(K[id].unit)?{amt:upU(g/pw(id),K[id].unit),unit:K[id].unit}:{amt:Math.max(10,Math.ceil(g/10-1e-6)*10),unit:K[id].unit==='l'?'ml':'g'};
// Rezepte und Plan, die auf der Liste stehen: need = ihr ganzer Bedarf je Vorrats-Zutat (g), got = was davon schon zum Kauf notiert ist. skip = Herkunft, die nicht zählt.
// Einträge aus älteren Versionen ohne Portionszahl (p) bleiben außen vor
function listNeeds(skip){const need={},got={},src_=new Map();
  for(const s of shop)if(!s.done)for(const k in s.q||{}){const v=s.q[k];if(k===skip||!(k==='plan'||(k.startsWith('r:')&&v.p)))continue;
    src_.set(k,v.p);if(s.ing)got[s.ing]=(got[s.ing]||0)+rG(v.amt,v.unit,s.ing)}
  const use=(rid,P)=>{const r0=R.find(r=>r.id===rid);if(!r0)return;const r=viewR(r0)||r0;for(const x of r.ings)if(!x.opt){const id=src(x.id,r).id;need[id]=(need[id]||0)+gx(x,P/r.srv)}};
  for(const[k,p]of src_)if(k!=='plan')use(k.slice(2),p);else if(plan&&plan.days)for(const x of plan.days)use(x.rid,plan.port);
  return{need,got}}
// Gramm, die für Rezept r (P Portionen) noch auf die Liste müssen: Bedarf aller Rezepte zusammen, der Vorrat wird nur einmal abgezogen
function shortOf(r,P){const L=listNeeds('r:'+r.id);return x=>{const n=gx(x,P/r.srv),S=src(x.id,r);
  return Math.min(n,Math.max(0,(L.need[S.id]||0)+n-S.g-(L.got[x.id]||0)-(S.id!==x.id?L.got[S.id]||0:0)))}}
// Was für ein Rezept (Faktor f = gewünschte Portionen) noch gekauft werden muss: Bedarf minus Vorrat (have, in g), in der Einheit des Rezepts; Stück, Dosen, Packungen aufgerundet
function buyQ(x,f,r,have=x.id?src(x.id,r).g:0){
  if(!x.id)return{amt:upU(qS(x,f),x.q.unit),unit:x.q.unit};
  if(x.q&&!x.no&&!x.from&&x.q.unit!=='EL'&&x.q.unit!=='TL'){const u=x.q.unit;return{amt:upU(Math.max(0,qS(x,f)-have/rG(1,u,x.id)),u),unit:u}}
  return buyG(x.id,gx(x,f)-have)}
// „3 Milch“, „500 g Hack“ -> Menge und Name
function shopIn(t){t=t.trim();if(/^\d+([.,]\d+)?\s*(x\s+|[a-zäöü]+\.?\s+|\s)\S/i.test(t)){const p=parseIng(t.replace(/^(\d+)\s*x\s+/i,'$1 '),true);if(p&&!p.spice)return{name:p.n.charAt(0).toUpperCase()+p.n.slice(1),ing:p.id||match(p.n),q:{amt:p.amt,unit:p.unit}}}
  return{name:t,ing:match(t)}}
// Einkaufsliste nach Gängen im Laden sortiert, Erledigtes unten; daneben letzter Preis und aktuelles Angebot
const AISLE=[['obst','Obst & Gemüse'],['gemuese','Obst & Gemüse'],['backwaren','Brot & Backwaren'],['milch','Kühlregal'],['kaese','Kühlregal'],['fleisch','Fleisch & Fisch'],['fisch','Fleisch & Fisch'],
 ['feinkost','Kühlregal'],['trocken','Nudeln, Reis & Konserven'],['konserven','Nudeln, Reis & Konserven'],['saucen','Öl, Saucen & Gewürze'],['aufstrich','Frühstück & Aufstriche'],['suess','Süßes & Snacks'],
 ['getraenke','Getränke'],['tk','Tiefkühl'],['nonfood','Drogerie & Haushalt']];
const aisleOf=s=>{const c=catOf(s.ing||match(s.name));const i=AISLE.findIndex(a=>a[0]===c);return i<0?AISLE.length:i};
// Aus welchen Rezepten (oder dem Wochenplan) ein Eintrag stammt
function shopSrc(s){return Object.entries(s.q||{}).map(([k,v])=>{if(k==='plan')return{k,plan:true,n:'Wochenplan',v};const x=k.startsWith('r:')&&R.find(r=>r.id===k.slice(2));return x?{k,id:x.id,n:x.name,v}:null}).filter(Boolean)}
// Jedes Rezept auf der Liste bekommt eine eigene Farbe (Reihenfolge, in der es auf die Liste kam)
const RCOL=['#E5432D','#2F7FC1','#3C8F4B','#8A56B3','#C8741A','#148584','#C23B78','#5C6BC0'];
const srcKey=x=>x.plan?'plan':x.id;
function shopCols(){const m={};let n=0;for(const s of shop)for(const x of shopSrc(s)){const k=srcKey(x);if(!(k in m))m[k]=n++}return m}
const goSrc=x=>{if(x.plan){closeD();show('pla')}else openR(x.id,x.v.p||portions)};
// Rezept von der Liste nehmen: bei einem Eintrag (only) oder bei allen offenen Zutaten. Mengen anderer Rezepte und selbst Eingetragenes bleiben
function dropSrc(k,only){const undo=snapshot();let n=0;
  shop=shop.filter(x=>{if(x.done||!x.q||!(k in x.q)||(only&&x.id!==only.id))return true;n++;const q={...x.q};delete q[k];delete x.fix;
    if(Object.keys(q).length){x.q=q;return true}delete x.q;return!!x.m});
  save();renderShop();closeD();return{n,undo}}
function askDrop(s,x){const L=shop.filter(i=>!i.done&&i.q&&x.k in i.q),rest=L.filter(i=>i.id!==s.id);
  const one=()=>{const{undo}=dropSrc(x.k,s);toast(`„${s.name}“ für ${x.n} entfernt`,undo)},all=()=>{const{n,undo}=dropSrc(x.k);toast(`${x.n}: ${n} ${n===1?'Zutat':'Zutaten'} entfernt`,undo)};
  if(!rest.length){one();return}
  openD(`<h2>${esc(x.n)} entfernen?</h2>
  <p class="note">Außerdem auf der Liste dafür: ${esc(rest.map(i=>i.name).join(', '))}</p>
  <div class="askb"><button class="pri" id="dAll">Ganzes Rezept entfernen (${L.length} Zutaten)</button><button class="sec" id="dOne">Nur ${esc(s.name)} (${esc(qLab(x.v.amt,x.v.unit))})</button><button class="sec" data-close>Abbrechen</button></div>`);
  $('#dAll').onclick=all;$('#dOne').onclick=one}
function shopDlg(s){const L=shopSrc(s),cols=shopCols(),V=Object.values(s.q||{}),one=s.fix||(V.length?V.every(v=>v.unit===V[0].unit)?{amt:V.reduce((a,v)=>a+v.amt,0),unit:V[0].unit}:null:defQ(s)),cur=one||V[0];
  openD(`<h2>${esc(s.name)}</h2>
  <div class="sqe"><button class="sec" id="qM" aria-label="weniger">−</button><input id="qA" inputmode="decimal" value="${String(Math.round(cur.amt*100)/100).replace('.',',')}" aria-label="Menge"><button class="sec" id="qP" aria-label="mehr">+</button><select id="qU" aria-label="Einheit">${[...new Set([...UNITS,cur.unit])].map(u=>`<option value="${u}" ${u===cur.unit?'selected':''}>${u==='Stk'?'Stück':u}</option>`).join('')}</select></div>
  ${one?'':`<p class="note">Bisher: ${esc(shopQ(s))}</p>`}
  ${L.length?`<h3>Für</h3>${L.map((x,i)=>`<div class="srow2"><button class="gsi" data-go="${i}"><span>${esc(x.n)}<small>${esc(qLab(x.v.amt,x.v.unit))}${x.v.p?' · '+x.v.p+' Port.':''}</small></span><i class="rdot" style="background:${RCOL[cols[srcKey(x)]%RCOL.length]}">${icon('pot','sm')}</i></button><button class="x" data-rm="${i}" aria-label="${esc(x.n)} entfernen">${icon('x')}</button></div>`).join('')}`:''}
  ${s.done?'':`<button class="sec qscan" id="qScan">${icon('scan')} Barcode scannen</button>`}
  <div class="row"><button class="pri" id="qOk">Speichern</button><button class="sec danger" id="qDel">${icon('trash','sm')} Von der Liste</button></div>`);
  const A=$('#qA'),st=d=>{const u=$('#qU').value,n=u==='g'||u==='ml'?50:u==='kg'||u==='l'?.5:1,v=Math.max(n,(pNum(A.value)||0)+d*n);A.value=String(Math.round(v*100)/100).replace('.',',')};
  $('#qM').onclick=()=>st(-1);$('#qP').onclick=()=>st(1);
  const keep=()=>{const v=pNum(A.value);if(!(v>0)){toast('Menge fehlt');return false}if(!one||v!==+A0||$('#qU').value!==cur.unit)s.fix={amt:v,unit:$('#qU').value};save();renderShop();closeD();return true},A0=pNum(A.value);
  $('#qOk').onclick=keep;if($('#qScan'))$('#qScan').onclick=()=>{if(keep())scanFor(s)};
  $('#qDel').onclick=()=>{if(L.length===1&&!s.m&&!(s.q&&s.q.hand)){askDrop(s,L[0]);return}const undo=snapshot();shop=shop.filter(x=>x.id!==s.id);save();renderShop();closeD();toast('Entfernt',undo)};
  $$('#dlgIn [data-go]').forEach(b=>b.onclick=()=>goSrc(L[+b.dataset.go]));$$('#dlgIn [data-rm]').forEach(b=>b.onclick=()=>askDrop(s,L[+b.dataset.rm]))}
// ---- Abgehaktes direkt in den Vorrat (Schalter über der Liste) ----
// Der Vorratseintrag merkt sich mit „ls“, dass er von der Liste kommt: Enthaken nimmt ihn wieder raus, ein Kassenbon ersetzt ihn (keine Doppelungen)
let toStock=load('kk-tostock',false);
$('#sStock').onclick=()=>{toStock=!toStock;store('kk-tostock',toStock);autoBackup();drawStock();toast(toStock?'Abgehaktes kommt jetzt in den Vorrat':'Abgehaktes bleibt nur auf der Liste')};
const drawStock=()=>$('#sStock').setAttribute('aria-checked',toStock);
function shopAmt(s,ing){const V=s.fix?[s.fix]:Object.values(s.q||{});if(!V.length)return defQ(s);
  const same=V.every(v=>v.unit===V[0].unit),sum=V.reduce((a,v)=>a+v.amt,0);if(same&&UNITS.includes(V[0].unit))return{amt:sum,unit:V[0].unit};
  return{amt:Math.round(V.reduce((a,v)=>a+rG(v.amt,v.unit,ing),0)),unit:'g'}}
function tick(s){
  if(s.done){const ids=new Set([s.pid,...(s.pids||[])].filter(Boolean)),all=items.filter(x=>ids.has(x.id)),undo=snapshot();s.done=false;delete s.pid;delete s.pids;
    const used=x=>x.opened||(x.amt0!=null&&Math.abs(x.amt-x.amt0)>1e-9),L=all.filter(x=>!used(x)),keep=all.length-L.length;
    if(all.length){const rm=new Set(L.map(x=>x.id));items=items.filter(x=>!rm.has(x.id));save();renderAll();
      toast((L.length?(L.length>1?`${L.length} Einträge wieder aus dem Vorrat genommen`:`„${L[0].name}“ wieder aus dem Vorrat genommen`):'Haken entfernt')+(keep?` · ${keep} schon angebrochen, bleibt im Vorrat`:''),undo)}else{save();renderShop()}return}
  const ing=s.ing||match(s.name);
  if(!toStock||isNF(ing)){s.done=true;ownBought(s.name);save();renderShop();return}
  const undo=snapshot(),q=shopAmt(s,ing),loc=locOf(ing,s.name),it={id:uid(),name:s.name,ing:ing||null,loc,amt:q.amt,amt0:q.amt,unit:q.unit,exp:defExp(ing,loc,s.name),added:today(),ls:today(),von:'liste'};
  items.push(it);s.done=true;s.pid=it.id;save();renderAll();toast(`${s.name}: ${fmtAmt(it.amt,it.unit)} → ${boxN(it)}`,undo)}
// Passender Eintrag, der in den letzten 3 Tagen über die Liste in den Vorrat kam
const fromList=a=>items.find(i=>i.ls&&i.ls>=addDays(-3)&&((a.ing&&!isNF(a.ing)&&i.ing===a.ing)||nameKey(i.name)===nameKey(cleanName(a.name))));
function renderShop(){
  drawStock();$('#ausSum').textContent=eur(monSum());
  const open=shop.filter(s=>!s.done),done=shop.filter(s=>s.done);
  $('#sCount').textContent=open.length||'';
  // Kacheln in Laufreihenfolge im Laden; Kachel antippen = erledigt, Menge antippen = ändern, Topf oben = Rezept öffnen (je Rezept einer, ab dem vierten steht ein +)
  const cols=shopCols(),tile=s=>{const ic=fKey(s.ing||match(s.name),s.name),L=shopSrc(s);
    const C=L.map(x=>RCOL[cols[srcKey(x)]%RCOL.length]),N=L.length,cut=N>3?3:N,two=C.slice(0,4),st=100/two.length;
    const bd=N&&!s.done?` style="--bd:${N>1?`linear-gradient(90deg,${two.map((c,i)=>`${c} ${i*st}% ${(i+1)*st}%`).join(',')})`:`linear-gradient(${C[0]},${C[0]})`}"`:'';
    const sym=N&&!s.done?`<div class="srs">${L.slice(0,cut).map((x,i)=>`<button class="srl" data-sr="${s.id}" data-i="${i}" style="background:${C[i]}" aria-label="${x.plan?'':'Rezept '}${esc(x.n)} öffnen">${icon('pot')}</button>`).join('')}${N>3?`<button class="srl more" data-sq="${s.id}" aria-label="alle ${N} Rezepte zeigen">+</button>`:''}</div>`:'';
    return`<div class="stile${s.done?' done':''}${ic?'':' noi'}${N&&!s.done?' rz':''}${N>1&&!s.done?' rz2':''}"${bd}><button class="stm" data-s="${s.id}" aria-pressed="${s.done}">${ic?fi(ic):''}<span class="sn">${esc(s.name).replace(/\//g,'/<wbr>')}</span></button>
      ${s.done&&s.pid&&items.some(i=>i.id===s.pid)?`<small class="inst">im Vorrat ✓</small>`:''}<button class="sq" data-sq="${s.id}" aria-label="Menge ${esc(shopQ(s))} ändern">${esc(shopQ(s))}</button>${sym}</div>`};
  // Zutaten eines Rezepts stehen nebeneinander, gemeinsame am Übergang zum nächsten Rezept; alles andere danach. Innerhalb nach Laufreihenfolge im Laden
  const ord=new Map(open.map(s=>{const k=shopSrc(s).map(x=>cols[srcKey(x)]).sort((a,b)=>a-b);return[s.id,k.length?[k[0],k.length>1?1:0]:[999,0]]}));
  open.sort((a,b)=>ord.get(a.id)[0]-ord.get(b.id)[0]||ord.get(a.id)[1]-ord.get(b.id)[1]||aisleOf(a)-aisleOf(b)||a.name.localeCompare(b.name,'de'));
  $('#sList').innerHTML=shop.length?(open.length?`<div class="stg">${open.map(tile).join('')}</div>`:`<div class="sdone">${icon('check')} Alles erledigt</div>`)
    +(done.length?`<div class="sdh"><span>Erledigt</span><button class="x" id="sClear" aria-label="Erledigte löschen">${icon('trash')}</button></div><div class="stg">${done.map(tile).join('')}</div>`:'')
    :`<div class="sempty">${fi('shopping-cart')}<span>Noch leer</span></div>`;
  $('#sCopy').classList.toggle('hide',!open.length);
}
$('#sAdd').onclick=()=>{const n=$('#sName').value.trim();if(!n)return;addShop([shopIn(n)]);$('#sName').value=''};
suggest($('#sName'),sugFood(Object.values(K)));
$('#sName').onkeydown=e=>{if(e.key==='Enter')$('#sAdd').click()};
// Kachel gedrückt halten → Barcode scannen und prüfen, ob das Produkt zur Liste passt
let lpT=null,lpDone=false,lpXY=null;
$('#sList').addEventListener('pointerdown',e=>{const b=e.target.closest('.stm');if(!b||e.target.closest('[data-sq],[data-sr]'))return;const s=shop.find(x=>x.id===b.dataset.s);if(!s||s.done)return;
  lpXY=[e.clientX,e.clientY];clearTimeout(lpT);lpT=setTimeout(()=>{lpT=null;lpDone=true;if(navigator.vibrate)navigator.vibrate(40);scanFor(s)},550)});
const lpStop=()=>{clearTimeout(lpT);lpT=null};
$('#sList').addEventListener('pointerup',lpStop);$('#sList').addEventListener('pointercancel',lpStop);$('#sList').addEventListener('pointerleave',lpStop);
$('#sList').addEventListener('pointermove',e=>{if(lpT&&lpXY&&Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>12)lpStop()});
$('#sList').addEventListener('contextmenu',e=>{if(e.target.closest('.stm'))e.preventDefault()});
function scanFor(s){startScan(code=>scanShop(s,code),`Scanne für <b>${esc(s.name)}</b>`)}
function scanVerdict(s,p,ing){const want=s.ing||match(s.name);
  if(!p.name)return{cls:'mute',txt:'Produkt unbekannt – es wird trotzdem für die Liste gezählt.'};
  if(want&&ing===want)return{cls:'ok',txt:`Passt zu „${s.name}“`};
  if(!want||!ing){const a=new Set(nameKey(s.name).split(' ').filter(w=>w.length>=4)),hit=nameKey(p.name).split(' ').some(w=>[...a].some(x=>w.includes(x)||x.includes(w)&&w.length>=4));
    return hit?{cls:'ok',txt:`Passt zu „${s.name}“`}:{cls:'warn',txt:`Nicht sicher, ob das zu „${s.name}“ passt.`}}
  if(catOf(ing)===catOf(want))return{cls:'warn',txt:`Ähnlich, aber nicht dasselbe: das ist ${K[ing].name}, auf der Liste steht „${s.name}“.`};
  return{cls:'bad',txt:`Das ist eher ${K[ing].name} – nicht „${s.name}“.`}}
async function scanShop(s,ean){
  let p=await getProd(ean);if(!p.name){const a=await aldiPick(ean,s.name);if(a){p=a;prodCache[ean]=p;saveP()}}
  const want=s.ing||match(s.name),ing=scanIng(p)||(!p.name?want:null),sz=scanSize(p,ing),v=scanVerdict(s,p,ing);
  v.n=(s.pids||[]).length+(s.pid&&s.done?1:0);
  const nut=p.nut&&p.nut.kcal!=null?{kcal:p.nut.kcal||0,p:p.nut.p||0,ch:p.nut.ch||0,f:p.nut.f||0}:null;
  editDlg(null,{name:p.aldi&&p.aldi.n?aldiName(p.aldi.n):p.name?cleanName(p.name):s.name,ing:ing||want||null,loc:locOf(ing||want,(p.name||s.name)+' '+(p.cats||'')),ean,brand:p.brand,nut,amt:sz.amt,unit:sz.unit,amtTouched:true,shopS:s,verdict:v,aldi:p.aldi||null})}
$('#sList').onclick=e=>{
  if(lpDone){lpDone=false;return}
  if(e.target.closest('#sClear')){const undo=snapshot();shop=shop.filter(s=>!s.done);save();renderShop();toast('Erledigte gelöscht',undo);return}
  const g=e.target.closest('[data-sq]'),w=e.target.closest('[data-sr]');
  if(g){shopDlg(shop.find(x=>x.id===g.dataset.sq));return}
  if(w){const s=shop.find(x=>x.id===w.dataset.sr),L=shopSrc(s);goSrc(L[+w.dataset.i]);return}
  const b=e.target.closest('[data-s]'),s=b&&shop.find(x=>x.id===b.dataset.s);if(s)tick(s)};
$('#sCopy').onclick=async()=>{const t=shop.filter(s=>!s.done).map(s=>[shopQ(s),s.name].filter(Boolean).join(' ')).join('\n');if(!t){toast('Nichts offen');return}
  toast(await copyText(t)?'Liste kopiert – in der Netto-App einfügen':'Kopieren ging nicht')};

// ================= Check (Ampel) =================
const CKT=[['leer','Leer','red'],['knapp','Knapp','orange'],['exp','Läuft ab','orange'],['gut','Gut','green']];
let ckF='',ckBuy=[];
// Leeres zuerst, dann nach Knappheit aufsteigend (Anteil an der Mindestmenge), dann was am frühesten abläuft
function checkList(){const L={leer:[],knapp:[],exp:[],gut:[]},low=new Set(),de=(a,b)=>a.name.localeCompare(b.name,'de');
  for(const s of staples){const st=stapleState(s);if(st.cls==='green'||!K[s.ing]&&!stOwn(s))continue;
    if(stOwn(s)){L.leer.push({k:'leer',ing:null,own:true,name:s.name,cls:'red',buy:true,q:0,txt:'nichts mehr da'});continue}low.add(s.ing);
    const k=st.cls==='red'?'leer':'knapp',it=items.filter(i=>i.ing===s.ing).sort((a,b)=>left(a.exp)-left(b.exp))[0];
    L[k].push({k,ing:s.ing,name:stName(s),cls:st.cls,buy:true,it:k==='knapp'?it:null,q:s.min>0?st.have/s.min:0,
      txt:k==='leer'?'nichts mehr da':`<b class="t-orange">noch ${fmtAmt(st.have,s.unit)}</b> von mind. ${fmtAmt(s.min,s.unit)}`})}
  for(const i of items){if(catOf(i.ing)==='nonfood')continue;const d=left(i.exp),cl=expCls(d),soon=cl==='red'||cl==='orange';if(!soon&&low.has(i.ing))continue;
    L[soon?'exp':'gut'].push({k:soon?'exp':'gut',ing:i.ing,name:i.name,cls:soon?cl:'green',it:i,q:d,txt:fmtAmt(i.amt,i.unit)+' · '+(soon?`<b class="t-${cl}">${leftTxt(d)}</b>`:leftTxt(d))})}
  for(const k in L)L[k].sort((a,b)=>a.q-b.q||de(a,b));
  return L}
function renderCheck(){
  if(typeof renderWaste==='function')renderWaste();
  const L=checkList(),F=ckF&&!L[ckF].length?(ckF=''):ckF;
  // Kacheln sind Filter: antippen zeigt sofort genau diese Sachen, nochmal antippen alles, was Aufmerksamkeit braucht
  $('#lights').innerHTML=CKT.map(([k,n,cl])=>`<button class="light ${cl}" data-ck="${k}" aria-pressed="${F===k}" ${L[k].length?'':'disabled'}><b>${L[k].length}</b><span>${n}</span></button>`).join('');
  const onList=r=>shop.some(x=>!x.done&&(r.own?nameKey(x.name)===nameKey(r.name):x.ing===r.ing));
  const row=r=>`<div class="crow">${r.it?`<button class="crb" data-ei="${r.it.id}" aria-label="${esc(r.name)} ändern">`:'<span class="crb">'}<i class="dot fl-${r.cls}"></i>
    <span class="cn"><b>${esc(r.name)}</b><span class="note">${r.txt}</span></span>${r.it?'</button>':'</span>'}
    ${r.buy?(onList(r)?`<span class="cok">${icon('check','sm')} Auf der Liste</span>`:`<button class="sec mini" data-buy="${esc(r.own?'':r.ing)}" data-bn="${esc(r.name)}">${icon('cart','sm')} Kaufen</button>`)
      :r.ing&&r.k==='exp'?`<button class="sec mini" data-ri="${r.ing}">${icon('pot','sm')} Rezepte</button>`:''}</div>`;
  const grp=(F?[F]:['leer','knapp','exp']).filter(k=>L[k].length);
  const buy=[...L.leer,...L.knapp].filter(r=>(!F||r.k===F)&&!onList(r));
  $('#cList').innerHTML=(buy.length>1?`<button class="pri cbuy" id="cShop">${icon('cart')} Alle ${buy.length} auf die Einkaufsliste</button>`:'')
    +(grp.length?grp.map(k=>{const t=CKT.find(x=>x[0]===k);return`<h3 class="t-${t[2]}">${t[1]}</h3><div class="card">${L[k].map(row).join('')}</div>`}).join('')
      :L.gut.length?`<div class="sdone">${icon('check')} Alles da, nichts läuft ab</div>`:`<div class="sempty"><span>Vorrat ist noch leer</span></div>`);
  ckBuy=buy;
  $('#cStN').textContent=staples.length;
  $('#cSt').innerHTML=staples.length?staples.map((s,k)=>{const st=stapleState(s);return`<div class="crow"><i class="dot fl-${st.cls}"></i>
    <span class="cn"><b>${esc(stName(s))}</b><span class="note t-${st.cls}">${esc(st.txt)}${s.name&&K[s.ing]&&s.name!==K[s.ing].name?' · zählt als '+esc(K[s.ing].name):''}</span></span>
    ${stOwn(s)?(items.some(i=>nameKey(i.name)===nameKey(s.name))?'':`<span class="seg2 sown"><button data-so="${k}" data-v="0" aria-pressed="${st.cls==='green'}">Da</button><button data-so="${k}" data-v="1" aria-pressed="${st.cls==='red'}">Leer</button></span>`)
      :`<span class="minf" title="Ab dieser Menge gilt es als knapp"><span class="note">min.</span><input data-mi="${k}" inputmode="decimal" value="${String(s.min).replace('.',',')}" aria-label="Mindestmenge ${esc(stName(s))}"><span class="note">${s.unit}</span></span>`}
    <button class="x" data-sx="${k}" aria-label="entfernen">${icon('x')}</button></div>`}).join('')
    :'<p class="note">Noch nichts ausgewählt.</p>';
  $('#cSt').classList.toggle('stl',staples.length>0);
  // Was oft gekauft wird, aber noch kein Stammartikel ist
  const cnt={};for(const h of hist)if(h.d>=addDays(-60))cnt[h.ing]=(cnt[h.ing]||0)+1;
  const sug=Object.entries(cnt).filter(([i,n])=>n>=3&&K[i]&&catOf(i)!=='nonfood'&&!staples.some(s=>s.ing===i)).sort((a,b)=>b[1]-a[1]).slice(0,8);
  $('#cSug').innerHTML=sug.length?`<h3>Kaufst du oft</h3><div class="chips wrapc">${sug.map(([i,n])=>`<button class="chip" data-sg="${i}">+ ${esc(K[i].name)} <span class="mute">${n}×</span></button>`).join('')}</div>`:'';
}
$('#lights').onclick=e=>{const b=e.target.closest('[data-ck]');if(!b)return;ckF=ckF===b.dataset.ck?'':b.dataset.ck;renderCheck()};
$('#cList').onclick=e=>{const r=e.target.closest('[data-ri]'),ed=e.target.closest('[data-ei]'),by=e.target.closest('[data-buy]');
  if(by){const g=by.dataset.buy;addShop([{name:g?K[g].name:by.dataset.bn,ing:g||null}]);renderAll();return}
  if(e.target.closest('#cShop')){const n=addShop(ckBuy.map(x=>({name:x.name,ing:x.ing})));renderAll();toast(n+' auf die Einkaufsliste gesetzt');return}
  if(r){fIng=r.dataset.ri;fMiss=9;chips($('#fMiss'),[[0,'Alles da'],[1,'max. 1 fehlt'],[2,'max. 2 fehlen'],[9,'alle']],()=>fMiss,v=>fMiss=v);show('rez');renderRez()}
  if(ed)editDlg(items.find(i=>i.id===ed.dataset.ei))};
$('#cSt').onchange=e=>{const k=e.target.dataset.mi;if(k!=null){const v=pNum(e.target.value);if(v!=null&&v>=0){staples[k].min=v;save();renderAll()}}};
$('#cSt').onclick=e=>{const o=e.target.closest('[data-so]');if(o){const x=staples[o.dataset.so];x.leer=o.dataset.v==='1';x.inV=false;save();renderAll();return}
  const b=e.target.closest('[data-sx]');if(b){const undo=snapshot();staples.splice(+b.dataset.sx,1);save();renderAll();toast('Entfernt',undo)}};
$('#cSug').onclick=e=>{const b=e.target.closest('[data-sg]');if(!b)return;const ing=b.dataset.sg;if(!staples.some(s=>s.ing===ing)){staples.push(stapleDef(ing));save();renderAll();toast(K[ing].name+' ist jetzt Stammartikel')}};
// Suchfeld: Vorschlag antippen oder frei eintippen. Was es im Katalog nicht gibt, wird zugeordnet oder als eigener Eintrag angelegt
const stHas=ing=>staples.some(s=>s.ing===ing);
const stKL=()=>Object.values(K).filter(k=>catOf(k.id)!=='nonfood');
function stAdd(ing,name){const n=name||K[ing].name;$('#cAddQ').value='';
  if(ing&&stHas(ing)){toast(`${K[ing].name} ist schon dabei`);return}
  const own=!ing&&'eigen:'+nameKey(name);if(own&&stHas(own)){toast(`${name} ist schon dabei`);return}
  const undo=snapshot();staples.push(ing?{...stapleDef(ing),...(name&&nq(name)!==nq(K[ing].name)?{name}:{})}:{ing:own,name,min:1,unit:'Stk'});save();renderAll();toast(n+' hinzugefügt',undo)}
suggest($('#cAddQ'),q=>sugTop(stKL(),q,k=>[k.nq||(k.nq=nq(k.name)),k.als||(k.als=k.al.join(' '))],6).map(k=>({v:k.name,s:stHas(k.id)?'schon dabei':'',o:k})),x=>stAdd(x.o.id),false);
function stNew(){const t=$('#cAddQ').value.trim().replace(/\s+/g,' ');if(!t){$('#cAddQ').focus();return}
  const q=nq(t),ex=Object.values(K).find(k=>nq(k.name)===q||k.al.some(a=>nq(a)===q));if(ex&&catOf(ex.id)!=='nonfood'){stAdd(ex.id,t);return}
  stSort(t)}
function stSort(t){const mi=matchInfo(t),G=[...new Set([mi.id,...sugTop(stKL(),nq(t),k=>[nq(k.name),k.al.join(' ')],3).map(k=>k.id)])].filter(i=>i&&K[i]&&catOf(i)!=='nonfood').slice(0,4);
  openD(`<h2>„${esc(t)}“ einordnen</h2>
  <p class="note">Zugeordnet zählt die App deinen Vorrat davon mit und schlägt Rezepte vor.</p>
  ${G.length?`<span class="lbl">Meintest du</span><div class="chips wrapc">${G.map(i=>`<button class="chip" data-stg="${i}">${esc(K[i].name)}</button>`).join('')}</div>`:''}
  <label class="lbl" for="stQ">Gehört zu</label><input id="stQ" type="search" placeholder="Zutat suchen, z. B. Joghurt" autocomplete="off">
  <select id="stS" aria-label="Zutat aus Liste wählen">${catOpts('','oder aus der Liste wählen …')}</select>
  <span class="lbl">Passt nirgends?</span><button class="sec big stown" id="stOwn">Als eigenen Eintrag anlegen</button>
  <p class="note">Zum Beispiel Klopapier oder Katzenfutter. Du tippst dann selbst auf „Da“ oder „Leer“.</p>`);
  const go=i=>{if(!i)return;learn(t,{...learnedOf(t),ing:i});closeD();stAdd(i,t)};
  $$('#dlgIn [data-stg]').forEach(b=>b.onclick=()=>go(b.dataset.stg));$('#stS').onchange=e=>{const i=e.target.value;if(i&&catOf(i)==='nonfood'){closeD();stAdd(null,t)}else go(i)};
  suggest($('#stQ'),sugFood(stKL()),x=>go(x.o.id));
  $('#stOwn').onclick=()=>{closeD();stAdd(null,t)}}
$('#cAdd').onclick=stNew;$('#cAddQ').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();stNew()}});
const addSet=set=>{let n=0;for(const[ing,min,unit]of set)if(!staples.some(s=>s.ing===ing)){staples.push({ing,min,unit});n++}save();renderAll();toast(n?n+' Stammartikel hinzugefügt':'Schon alle drin')};
$('#cSetB').onclick=()=>addSet(BREAKFAST);$('#cSetG').onclick=()=>addSet(BASICS);

// ================= Kassenbon / Einkauf einlesen =================
// Bon-Zeilen ohne Ware (Pfand, Rabatte, Zahlung …) – Wortgrenzen, damit „Hähnchenbrust“, „Pfannengemüse“, „Kasseler“ nicht rausfallen
const SKIP=/pfand|leergut|rabatt|^stimmt so|(^|[\s\-])(zwsu|leerg|coupon|gutschein|summe|kartenzahlung|zahlung|rueckgeld|mwst|brutto|netto|ersparnis|payback|punkte|bonus|steuer|ust|filiale|kasse|beleg|terminal|datum|eur|euro|spende|aufrundung|aufrunden|treuepunkte|treuerabatt|preisnachlass|preisvorteil|nachlass|lidl plus|sofortrabatt|kundenkarte|deutschlandcard)\b/;
// Texterkennungs-Fehler in Produktnamen korrigieren: „4509“ -> „450g“, „Minis37,5>9“ -> „37,5g“, „ı“ -> „i“
const ocrFix=n=>n.replace(/ı/g,'i').replace(/(\d)\s?,\s(\d)/g,'$1,$2').replace(/(\d{2,4})9(?=\s|$)/g,'$1g').replace(/[>›»]9(?=\s|$)/g,'g').replace(/^[^A-Za-zÄÖÜäöü0-9]+/,'').trim();
// Mengen- und Gewichtszeilen stehen je nach Markt über (Edeka, Netto, Aldi) oder unter dem Artikel (REWE, Penny, Lidl, Kaufland).
// Entschieden wird rechnerisch: Menge × Einzelpreis muss den Artikelpreis ergeben. Passt beides, gilt die Mehrheit auf diesem Bon.
function parseBon(text,ocr){
  const v={o:0,u:0},r=parseBon1(text,ocr,'',v);
  return v.o&&v.u?r:(v.tie?parseBon1(text,ocr,v.o>v.u?'o':v.u>v.o?'u':'',{}):r)}
const bonPrice=x=>parseFloat(String(x).replace(/\s/g,'').replace(',','.'));
function parseBon1(text,ocr,dir,vote){
  const L=String(text).split(/\r?\n/).map(l=>l.replace(/[|_~]+/g,' ').trim()).filter(Boolean);
  const out=[],pend=[];let mul=null,inItems=false,last=null,lastSkip=false,bare='',at=0,bareAt=0;
  // Für das Prüf-Fenster: un = Zeilen, mit denen nichts anzufangen war, sk = Pfand/Rabatt, tot/sum = Summenprobe
  out.un=[];out.sk=[];out.tot=0;out.sum=null;out.z=[];   // z: dieselben Zeilen mit ihrer Stelle auf dem Bon (li)
  const drop=()=>{if(bare&&inItems){out.un.push(bare);out.z.push({li:bareAt,un:bare})}bare=''},endP=x=>{const m=x.match(/(-?\d{1,4},\d\d)(-)?\s*(?:€|EUR)?\s*[*"°]?\s*(?:[A-Za-z0-9]{1,2})?\s*\*?\s*$/);return m?bonPrice(m[2]?'-'+m[1]:m[1]):null};
  const skip=x=>{let p=endP(x);if(ocr&&p>0&&/rabatt|preisvorteil|nachlass|coupon|gutschein|ersparnis/i.test(x))p=-p;if(p!=null){out.sk.push({name:x.replace(/\s+-?\d{1,4},\d\d-?\s*(?:€|EUR)?\s*[*"°]?\s*(?:[A-Za-z0-9]{1,2})?\s*\*?\s*$/,'').trim()||x,price:p});out.z.push({li:at,sk:out.sk[out.sk.length-1].name,price:p});out.tot+=p}};
  const near=(a,b)=>a!=null&&b!=null&&Math.abs(a-b)<=.021;
  // Foto: sicher erkannte Produkte vor dem ersten lesbaren Preis nachtragen (Preis war nur unleserlich)
  const start=()=>{if(!inItems){inItems=true;out.push(...pend)}};
  const put=(it,m)=>{if(m.w)it.w=m.w;else it.qty=m.q;it.mq=1};
  const item=(name,price,tax,m)=>{start();tax=String(tax||'').toUpperCase().replace('8','B').replace('4','A');
    last={name,qty:1,price,tax,li:at};if(m)put(last,m);out.push(last);lastSkip=false};
  const clean=x=>{if(ocr)x=ocrFix(x);
    return x.replace(/\s+/g,' ').replace(/^\d{5,}\s+(?=\D)/,'').replace(/^[*#>•-]+\s*/,'').replace(/\s+(DS|ST|FL|STK|BT|PK|GL|SB)$/i,'').trim()};
  for(let li=0;li<L.length;li++){const raw=L[at=li];
    const l=raw.replace(/(\d)\s?[,.;]\s?(\d\d)(?!\d)/g,'$1,$2');   // „2.69“, „2 ,69“, „0;99“ -> „2,69“
    const n=norm(l).replace(/\s+/g,' ');
    if(/^(summe|zu zahlen|gesamt(summe|betrag)?|total|endsumme|endbetrag|rechnungsbetrag)\b/.test(n)){drop();out.sum=endP(l);break}
    if(/^(zwischensumme|zw ?summe|posten|anzahl|artikelanzahl)\b/.test(n)){mul=null;drop();continue}
    const l1=l.replace(/\s+/g,' ');
    // Reine Mengen-/Gewichtszeile: „2 Stk x 2,39“, „3 x 0,49“, „0,480 kg x 1,29 EUR/kg“, „2 * 3,99 7,98 B“; auch „kg x 0,336 1,79 €/kg“
    let m=null,rest='';
    const wa=l1.match(/^(?:gewicht:?\s*)?(\d{1,3}[,.]\d{1,3})\s*kg\s*(?:[x×X*à@]\s*)?(\d+,\d\d)\s*(?:eur|€)?\s*(?:\/\s*(?:1\s*)?kg)?(.*)$/i);
    if(wa)m={w:parseFloat(wa[1].replace(',','.')),e:bonPrice(wa[2]),below:0},rest=wa[3];
    else{const q=l1.match(/^(\d{1,3})\s*(stk|stck|st|5tk|stueck|stück)?\.?\s*[x×X*]\s*(-?\d+,\d\d)(?!\d)\s*(?:eur|€)?(.*)$/i);
      if(q&&+q[1]>0)m={q:+q[1],e:bonPrice(q[3]),stk:!!q[2]},rest=q[4];
      // Foto: „2 Stk x 2,45“ kommt auch als „25tkx ‚45“ oder „35Stk x 249“. Die Rechnung entscheidet, welche Lesart stimmt
      const s=ocr&&l1.match(/^\D{0,2}(\d{1,3})\s*([5s$§]{1,2}\s?[tl1i]k)\.?\s*[^\d]{0,4}?(\d{0,3}\s?[,.]?\s?\d{2})?\D{0,3}$/i);
      if(s){const Q=[+s[1],...(/^\d+5$/.test(s[1])?[+s[1].slice(0,-1)]:[]),...(s[1].length>1?[+s[1][0]]:[])].filter(x=>x>0),z=(s[3]||'').replace(/\D/g,''),e=z.length>2?+z/100:null,P=last&&!lastSkip&&!last.mq?last.price:null,ganz=q=>P!=null&&q>1&&Math.abs(P*100/q-Math.round(P*100/q))<.01;
        const w=Q.find(q=>e!=null&&near(q*e,P)),q=w||Q.filter(q=>q<100).sort((a,b)=>a-b).find(ganz)||Math.min(...Q);
        m={q,e:w||P==null?e||0:ganz(q)?P/q:e||0,stk:true};rest='';
        // Preis der Artikelzeile unleserlich: aus Menge und Einzelpreis ergänzen
        if(last&&!lastSkip&&!last.mq&&last.price==null&&e!=null&&q>1){last.price=Math.round(q*e*100)/100;last.gerechnet=true}}}
    if(m){m.t=Math.round((m.w||m.q)*m.e*100)/100;rest=rest.trim();
      const rp=rest.match(/^(-?\d{1,3},\d\d)\s*(?:€|EUR)?\s*[*"°]?\s*([A-Za-z0-9]{1,2})?\s*\*?$/);
      const rn=!rp&&rest.match(/^([^\d\s].*?)\s+(-?\d{1,3},\d\d)\s*(?:€|EUR)?\s*[*"°]?\s*([A-Za-z0-9]{1,2})?\s*\*?$/);
      if(rp&&bare){if(!SKIP.test(norm(bare)))item(clean(bare),bonPrice(rp[1]),/^[AB48]$/i.test(rp[2]||'')?rp[2]:'',m);bare='';mul=null;continue}  // Kaufland: Name, darunter Menge und Gesamtpreis
      if(rn&&!SKIP.test(norm(rn[1]))&&bonPrice(rn[2])>0){item(clean(rn[1]),bonPrice(rn[2]),/^[AB48]$/i.test(rn[3]||'')?rn[3]:'',m);mul=null;drop();continue} // dm: „2x 0,65 Riegel 1,30“
      drop();
      const up=last&&!lastSkip&&!last.mq&&near(last.price,m.t);
      // Preis des nächsten Artikels ansehen, um „oben“ und „unten“ zu unterscheiden
      let nx=null;for(let k=li+1;k<L.length&&k<li+3;k++){const z=L[k].replace(/(\d)\s?[,.;]\s?(\d\d)(?!\d)/g,'$1,$2').match(/[A-Za-zÄÖÜäöüß]{3}.*?\s(-?\d{1,3},\d\d)\s*(?:€|EUR)?\s*[*"°]?\s*(?:[A-Za-z0-9]{1,2})?\s*\*?\s*$/);if(z&&!/^\d+[,.]?\d*\s*(kg|stk|x)/i.test(L[k])){nx=bonPrice(z[1]);break}}
      const dn=near(nx,m.t);
      if(up&&dn)vote.tie=1;else if(up)vote.u=(vote.u||0)+1;else if(dn)vote.o=(vote.o||0)+1;
      if(up&&!(dn&&dir==='o')){put(last,m);mul=null;continue}
      if(dn){mul=m;start();continue}
      // Rechnet sich nirgends (Preis unleserlich, Rabatt eingerechnet): Schreibweise entscheidet
      if(m.stk||m.w){if(last&&!lastSkip&&!last.mq)put(last,m);mul=null;continue}
      mul=lastSkip?null:m;start();continue}
    if(inItems&&SKIP.test(n)){mul=null;drop();
      if(last&&!lastSkip&&/pfand|leergut/.test(n)&&endP(l1)>0)last.pf=true;   // Pfand direkt unter dem Artikel: Es ist ein Getränk
      skip(l1);
      lastSkip=true;continue}       // Pfand-/Leergut-/Rabattzeile samt ihrer Mengenzeile überspringen
    if(/^(sofort)?storno\b/.test(n)){drop();continue}
    let name,price=null,tax='';
    const gap=ocr&&l.match(/^(.*?[A-Za-zÄÖÜäöüß].*?)\s{3,}(.*)$/);    // Foto: Name | große Lücke | Preis
    if(gap){name=gap[1];const pm=gap[2].match(/(-?\d{1,3},\d\d)(?!.*\d,\d\d)/);if(pm)price=parseFloat(pm[1].replace(',','.'));
      // Komma als „7“ oder gar nicht gelesen: „1729 B“, „129 B“ -> 1,29 (nur mit Steuerkennzeichen dahinter)
      else{const z=gap[2].match(/^(\d{1,2})7(\d\d)(?:\s+[AB48]{1,2}|[AB]{1,2})\s*$/i)||gap[2].match(/^(\d{1,2})(\d\d)(?:\s+[AB48]{1,2}|[AB]{1,2})\s*$/i);if(z)price=+(z[1]+'.'+z[2])}
      const tm=gap[2].match(/\b([AB48])\s*$/i);if(tm)tax=tm[1]}
    else{const m=l1.match(/^(.+?)\s+(-?\d{1,3},\d\d-?)\s*(?:€|EUR)?\s*[*"°]?\s*([A-Za-z0-9]{1,2})?\s*\*?\s*$/);
      if(!m){drop();bareAt=li;bare=/[a-zäöüß]{3}/i.test(l1)&&(inItems||!SKIP.test(n))?l1:'';if(/\d,\d\d/.test(bare))drop();continue}                 // Name ohne Preis: Menge und Preis können darunter stehen
      name=m[1];price=bonPrice(m[2].endsWith('-')?'-'+m[2].slice(0,-1):m[2]);tax=/^[AB48]$/i.test((m[3]||'')[0]||'')&&!/\d\d/.test(m[3]||'')?m[3][0]:''}
    drop();
    const gq=gap&&gap[2].match(/^(\d{1,3},\d\d)\s*[x×X*]\s*(\d{1,3})\s+(\d{1,3},\d\d)/),gm=gq&&near(bonPrice(gq[1])*+gq[2],bonPrice(gq[3]))?{q:+gq[2]}:null;   // Foto, Lidl: Name | 0,89 x 2  1,78
    // Lidl: Menge in derselben Zeile – „Vollmilch 0,99 x 2   1,98 A“; auch „Bananen 0,858 kg x 1,19 €/kg 1,02“
    let im=null;const iq=name.match(/^(.*?[A-Za-zÄÖÜäöüß].*?)\s+(\d{1,3},\d\d)\s*(?:€|EUR)?\s*[x×X*]\s*(\d{1,3})$/),iw=name.match(/^(.*?[A-Za-zÄÖÜäöüß].*?)\s+(\d{1,3}[,.]\d{1,3})\s*kg\s*[x×X*]\s*\d+,\d\d\s*(?:€|EUR)?\s*(?:\/\s*kg)?$/i),iv=name.match(/^(.*?[A-Za-zÄÖÜäöüß].*?)\s+(\d{1,2})\s*[x×X*]\s*(\d{1,3},\d\d)$/);
    if(iq){name=iq[1];im={q:+iq[3]}}else if(iw){name=iw[1];im={w:parseFloat(iw[2].replace(',','.'))}}else if(iv&&near(+iv[2]*bonPrice(iv[3]),price)){name=iv[1];im={q:+iv[2]}}
    name=clean(name);
    if(price!=null&&price<0){const k=nameKey(name),x=k&&out.map(o=>nameKey(o.name)===k&&near(o.price,-price)).lastIndexOf(true);if(x>=0&&k){const[o]=out.splice(x,1);out.z.push({li:o.li,sk:o.name,price:o.price,st:1},{li,sk:name,price,st:1});mul=null;lastSkip=true;continue}}   // storniert
    if(price==null&&!inItems){if(gap&&/\d/.test(gap[2])&&!SKIP.test(norm(name))&&matchInfo(name).score>=.9)pend.push({name,qty:1,price:null,tax:'',li});continue}                              // ohne Preis nur innerhalb des Artikelblocks
    if((price!=null&&price<=0)||SKIP.test(norm(name))||!/[a-zäöüß]{3}|[A-ZÄÖÜ][a-zäöüß]\./i.test(name.replace(/^7\s?up/i,'cola'))){if(inItems){if(/[a-zäöüß]{3}/i.test(name)||(price!=null&&price<0))skip(l1);else{out.un.push(l1);out.z.push({li,un:l1})}}mul=null;lastSkip=true;continue}
    item(name,price,tax,im||gm||mul);mul=null;
  }
  for(const o of out){delete o.mq;out.tot+=o.price||0}
  out.tot=Math.round(out.tot*100)/100;
  return out;
}
async function pdfText(buf){
  if(!window.pdfjsLib)throw new Error('PDF-Leser fehlt');
  pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js';
  const pdf=await pdfjsLib.getDocument({data:buf}).promise;const lines=[];
  for(let p=1;p<=pdf.numPages;p++){
    const tc=await (await pdf.getPage(p)).getTextContent();const rows=[];
    for(const it of tc.items){if(!it.str||!it.str.trim())continue;const y=it.transform[5],x=it.transform[4];
      let r=rows.find(r=>Math.abs(r.y-y)<=3);if(!r){r={y,parts:[]};rows.push(r)}r.parts.push({x,s:it.str})}
    rows.sort((a,b)=>b.y-a.y).forEach(r=>lines.push(r.parts.sort((a,b)=>a.x-b.x).map(p=>p.s.trim()).join(' ')));
  }
  return lines.join('\n');
}
// Foto vorbereiten: verkleinern/vergrößern, Graustufen, Kontrast strecken
function loadImg(blob){return new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{res(im);setTimeout(()=>URL.revokeObjectURL(u),1000)};im.onerror=()=>rej(new Error('Bild nicht lesbar'));im.src=u})}
function prepImg(im){
  const W=Math.max(1600,Math.min(2200,im.naturalWidth)),s=W/im.naturalWidth,H=Math.round(im.naturalHeight*s);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,W,H);
  const d=cx.getImageData(0,0,W,H),p=d.data,hist=new Uint32Array(256);
  for(let i=0;i<p.length;i+=4){const g=(p[i]*.299+p[i+1]*.587+p[i+2]*.114)|0;p[i]=g;hist[g]++}
  const tot=W*H;let lo=0,hi=255,acc=0;// nur 0,3 % abschneiden: auf einem sauberen Bon ist die Schrift selbst oft weniger als 3 % der Fläche
  for(;lo<255;lo++){acc+=hist[lo];if(acc>tot*.003)break}acc=0;for(;hi>0;hi--){acc+=hist[hi];if(acc>tot*.03)break}
  if(hi-lo<60){lo=hist.findIndex(x=>x>0);hi=Math.max(hi,lo+1)}
  const k=255/Math.max(1,hi-lo);
  for(let i=0;i<p.length;i+=4){const v=Math.max(0,Math.min(255,(p[i]-lo)*k));p[i]=p[i+1]=p[i+2]=v}
  cx.putImageData(d,0,0);return cv;
}
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Texterkennung konnte nicht geladen werden'));document.head.appendChild(s)});
const prog=v=>{const b=$('#ocrBar');if(v==null){b.classList.add('hide');return}b.classList.remove('hide');b.firstElementChild.style.width=Math.round(v*100)+'%'};
async function ocrText(blob,bon){
  if(!window.Tesseract)await loadScript('vendor/tesseract/tesseract.min.js');
  const base=new URL('vendor/tesseract/',location.href).href;
  const im=await loadImg(blob);
  // gzip:false: Der Android-Build entpackt Dateien mit der Endung .gz und benennt sie um. Die Sprachdatei heißt deshalb ohne .gz; ihr Inhalt ist gepackt, Tesseract erkennt das selbst.
  // Tesseract meldet Ladefehler nur an errorHandler, createWorker selbst bliebe sonst für immer hängen. Ohne jeden Fortschritt ist nach 45 s Schluss.
  let uhr;const w=await new Promise((res,rej)=>{let aus=false;
    const ende=()=>{if(aus)return;aus=true;clearTimeout(uhr);rej(new Error('Texterkennung startet nicht. App neu öffnen und noch einmal versuchen.'))},lebt=()=>{clearTimeout(uhr);if(!aus)uhr=setTimeout(ende,45e3)};lebt();
    Tesseract.createWorker('deu',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base.replace(/\/$/,''),gzip:false,workerBlobURL:false,errorHandler:ende,
      logger:m=>{if(!aus)lebt();if(m.status==='recognizing text')prog(.15+m.progress*.85);else if(!aus&&/load|init/.test(m.status||''))prog(.05+(m.progress||0)*.1)}})
      .then(w=>{if(aus){w.terminate();return}aus=true;clearTimeout(uhr);res(w)},ende)});
  try{await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
    const les=async cv=>(await w.recognize(cv)).data.text;
    if(!bon)return await les(prepImg(im));
    // Kassenbon: zuerst geradegezogen lesen. Stimmt die Bonsumme, ist es fertig; sonst zusätzlich das ganze Foto lesen und das bessere Ergebnis nehmen
    const wert=t=>{const L=parseBon(t,true);return(L.sum!=null&&Math.abs(L.sum-L.tot)<.02&&L.length?1000:0)+L.reduce((s,o)=>s+(o.price!=null?1:.3)+(matchInfo(o.name).score>=.75?.7:0),0)-L.un.length*.3};
    let t='',a=-1;try{const bl=bonBlatt(im);if(bl){t=await les(bl);a=wert(t)}}catch(e){}
    if(a<1000){const u=await les(prepImg(im));if(wert(u)>a)t=u}
    return t}
  finally{w.terminate()}
}
// Welcher Markt? Kopfzeile, sonst Eigenmarken auf dem Bon („JA!“ gibt es nur bei REWE), sonst Name weiter unten.
// „Netto“ steht als Steuerspalte auf jedem Bon und zählt nur oben oder als „Netto Marken-Discount“
function marktOf(t){t=String(t);const N=/\b(netto|lidl|rewe|edeka|aldi|kaufland|penny|norma|globus|marktkauf)\b/i,Z=t.split(/\r?\n/).filter(l=>l.trim()),kopf=Z.slice(0,6).filter(l=>!/steuer|brutto|mwst/i.test(l)).join('\n');
  const m=(kopf.match(N)||[])[1]||(/^\W*(ja[!|]\s?[a-zäöü]|rewe\b)/im.test(t)||/^\W*R\s?E\s?W?\s?E\b/m.test(kopf)?'rewe':/^\W*k-?(classic|bio)\b/im.test(t)?'kaufland':/\b(milbona|dulano)\b/i.test(t)?'lidl':/\b(milsani|gutbio)\b/i.test(t)?'aldi':/\bgut\s?&\s?g(ü|ue)nstig|^\W*g\s?&\s?g\b/im.test(t)?'edeka':/\b(gutes land|hofmaier|biobio|marken-?discount)\b/i.test(t)?'netto':(t.replace(/\bnetto\b/gi,'').match(N)||[])[1])||'';
  return m.toLowerCase()==='rewe'?'REWE':m&&m[0].toUpperCase()+m.slice(1).toLowerCase()}
async function handleBon(file){
  const isPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name||'');
  bonShow('load',isPdf?'Kassenbon wird gelesen …':'Texterkennung läuft – das dauert beim ersten Mal ein paar Sekunden …');prog(.02);
  const run=bonRun;   // geschlossen oder etwas Neues geöffnet: spätes Ergebnis verwerfen
  try{
    const t=isPdf?await pdfText(new Uint8Array(await file.arrayBuffer())):await ocrText(file,true);if(run!==bonRun)return;
    window.__kkLast=t;curStore=marktOf(t);
    const L=parseBon(t,!isPdf);prog(null);
    // Fotografierter Einkaufszettel ohne Preise: als Liste lesen, wenn die meisten Zeilen Lebensmittel sind
    if(!L.length){const Z=t.split(/\r?\n/).map(l=>l.replace(/[|_~]+/g,' ').replace(/^[^A-Za-zÄÖÜäöü0-9]+/,'').replace(/^[oO0]\s+(?=[A-Za-zÄÖÜäöü])/,'').trim()).filter(l=>/[a-zäöüß]{3}/i.test(l)&&!/^(einkaufs?|einkaufs ?(zettel|liste)|liste)\W*$/i.test(l)),n=Z.filter(l=>matchInfo(l).score>=.75).length;if(n>=2&&n>=Z.length*.5){curStore='';bonVon='zettel';check(Z,false);return}}
    if(!L.length){bonShow('leer',isPdf?'In der Datei stehen keine Artikel mit Preis.':'Bon flach hinlegen, gut ausleuchten, ganz ins Bild nehmen.');return}
    bonVon=isPdf?'pdf':'bon';check(L,true);
  }catch(e){if(run===bonRun)bonShow('leer','Konnte nicht gelesen werden: '+(e.message||e))}
}
$('#bon').onchange=e=>{const f=e.target.files[0];if(f)handleBon(f);e.target.value=''};
$('#bonCam').onchange=e=>{const f=e.target.files[0];if(f)handleBon(f);e.target.value=''};
// Geteiltes: Vorrat oder Liste bleibt dahinter stehen, von woanders geht es zur Liste
const bonView=()=>show(curV==='kue'?'kue':'ein');
window.kkSharedFile=json=>{try{const o=JSON.parse(json);const bin=atob(o.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const f=new File([u],o.name||'geteilt',{type:o.mime||''});closeD();bonAsk(()=>{bonView();handleBon(f)},'Verwerfen, neuen Bon öffnen')}catch(e){toast('Geteilte Datei nicht lesbar')}};
window.kkSharedPdf=b64=>window.kkSharedFile(JSON.stringify({b64,mime:'application/pdf',name:'bon.pdf'}));

// ----- Hinzufügen: ein Fenster für alle Wege in den Vorrat; „Kassenbon“ im Einkauf zeigt dieselben Kacheln ohne Barcode -----
const ADDW={scan:['scan','Barcode scannen'],cam:['cam','Kassenbon fotografieren'],file:['doc','PDF / Bild'],text:['copy','Liste / Text einfügen'],hand:['edit','Von Hand']};
const addTiles=L=>`<div class="addg">${L.map((k,n)=>`<button class="${n?'sec':'pri'} addt" data-add="${k}">${icon(ADDW[k][0])}<span>${ADDW[k][1]}</span></button>`).join('')}</div>`;
const addDlg=bon=>openD(`<h2>${bon?'Kassenbon':'Hinzufügen'}</h2>`+addTiles(bon?['cam','file','text']:['scan','cam','file','text','hand']));
// Kamera und Dateiauswahl lassen das Fenster offen: wer dort abbricht, steht wieder vor den Kacheln
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const k=b.dataset.add;
  if(k==='cam')$('#bonCam').click();else if(k==='file')$('#bon').click();else if(k==='text')bonShow('text');
  else{closeD();if(bonVis())bonEnd();if(k==='scan')startSerie();else editDlg(null)}});
$('#bonBtn').onclick=()=>addDlg(true);

// ----- Fenster „Einkauf prüfen“: text = Eingabe, load = wird gelesen, res = Ergebnis, leer = nichts gefunden -----
let bonVon='text',bonM='',bonRun=0,bonChg=null,bonSeen=null,bonF=null,bonOwn=false,bonLate=false;
const bonPin=new WeakMap(),bonExp=new WeakSet(),bonVis=()=>!$('#bonW').classList.contains('hide');
function bonShow(m,msg){const W=$('#bonW');bonRun++;bonM=m;
  if(m!=='res')closeD();
  if(!bonVis()){bonF=document.activeElement;W.classList.remove('hide');$('#toast').classList.add('hide')}
  if(m!=='load')prog(null);
  $('#bonT').textContent={text:'Liste einfügen',load:'Wird gelesen',res:'Einkauf prüfen',leer:'Nichts gefunden'}[m];
  $('#pMsg').textContent=msg||'';$('#pTxtBox').classList.toggle('hide',m!=='text');
  for(const i of['#bonS','#pDo'])$(i).classList.toggle('hide',m!=='res');
  if(m!=='res'){diff=[];$('#pList').innerHTML='';$('#pDup').classList.add('hide')}
  $('#bonN').classList.toggle('hide',m!=='leer');$('#bonN').innerHTML=m==='leer'?addTiles(['cam','file','text','hand']):'';
  $('#bonB').scrollTop=0;(m==='text'?$('#pTxt'):W).focus({preventScroll:true})}
function bonEnd(){bonRun++;prog(null);diff=[];dupBon=null;curBonKeys=null;bonInf=null;bonM='';$('#pList').innerHTML='';$('#bonW').classList.add('hide');if(bonF&&bonF.isConnected)bonF.focus({preventScroll:true});bonF=null}
const bonDirty=()=>bonVis()&&bonM==='res'&&diff.length>0&&bonChg===diff;
// go: was nach dem Verwerfen kommt (z. B. ein neu geteilter Bon); ohne Änderungen ohne Nachfrage
function bonAsk(go,yes){if(!bonDirty()){go();return}
  openD(`<h2>Änderungen verwerfen?</h2><div class="row"><button class="pri" id="bkStay">Weiter prüfen</button><button class="sec danger" id="bkDrop">${yes||'Verwerfen'}</button></div>`);
  $('#bkStay').onclick=closeD;$('#bkDrop').onclick=()=>{closeD();go()}}
function bonClose(){if(bonM!=='res'){bonEnd();return}
  if(bonDirty()){bonAsk(()=>{bonEnd();$('#pTxt').value=''});return}
  const s=[diff,dupBon,curBonKeys,curStore,window.__kkLast,bonInf];bonEnd();$('#pTxt').value='';
  toast('Einkauf nicht übernommen',()=>{[diff,dupBon,curBonKeys,curStore,window.__kkLast,bonInf]=s;renderDiff()})}
$('#bonX').onclick=bonClose;

let diff=[],dupBon=null,curBonKeys=null,curStore='',bonInf=null;
// Unbekanntes Getränk auf dem Bon? Pfand darunter ist sicher, Liter/ml, Flasche/Dose und Weinwörter sind starke Hinweise. Dann zeigen statt ausblenden
const GETR=new Set(['proteindrink','milch','pflanzendrink','joghurt']);
function drinkHint(o,mi,t19){
  if(mi.learned)return mi;const isG=mi.id&&(catOf(mi.id)==='getraenke'||GETR.has(mi.id)),n=nameKey(o.name),raw=String(o.name);
  if(o.pf)return isG?{...mi,trink:true}:{id:'limo',score:.7,trink:true};           // Pfand gibt es nur auf Getränke
  if(mi.score>=.75||!t19||o.tax!==t19)return mi;
  if(/\b(trocken|halbtrocken|feinherb|lieblich|brut|extra dry|qba|doc|docg|igt|igp|aoc|riserva|reserva|crianza|cuvee|rosso|bianco|rosato|blanc|noir|rouge|spaetlese|kabinett|auslese|winzer\w*|weingut|tinto|vino|vin|secco|frizzante|spumante)\b/.test(n))return{id:'wein',score:.7,trink:true};
  if(/\b(vol|gin|rum|vodka|wodka|whisk\w*|korn|brandy|cognac|grappa|tequila|bitter|aperitif|schnaps|obstler|obstbrand|likoer\w*)\b/.test(n))return{id:'spirituosen',score:.7,trink:true};
  if(/\b(pils\w*|lager|export|hell|helles|dunkel|weizen|weisse|ale|ipa|stout|bock|kellerbier|braeu|brauerei|radler)\b|braeu\b/.test(n))return{id:'bier',score:.7,trink:true};
  const z=sizeOf(raw);
  if((z&&(z.unit==='ml'||z.unit==='l'))||/\d[,.]\d+\s*L?\s*(DS|FL|PET|EW|MW|KA)?\s*$|\b(PET|EW|MW|Dose|Flasche|Fl\.|Kasten)\b/.test(raw))return isG?{...mi,trink:true}:{id:null,score:0,trink:true};
  return isG?{...mi,trink:true}:{id:null,score:0,frag:true}}                       // 19 %, aber kein Hinweis: Getränk oder Haushalt? -> nachfragen
// Packungsgrößen, die nicht auf dem Bon stehen: gelernt > Abgleich mit der Produktliste > üblicher Wert (mit „ca.“)
// Gelernte Größen hängen am Stückpreis: „JA! GOUDA“ für 2,45 € ist eine andere Packung als für 4,99 €
const pkL=l=>l&&l.pk?[].concat(l.pk):[],stP=d=>d.price>0?Math.round(d.price/(d.qty||1)*100)/100:null;
function pkFor(d){const L=pkL(learnedOf(d.name)),p=stP(d);if(!L.length)return null;if(p==null)return L[0];
  const N=L.filter(x=>x.p).map(x=>[Math.abs(Math.log(p/x.p)),x]).sort((a,b)=>a[0]-b[0])[0];return N&&N[0]<.22?N[1]:L.find(x=>!x.p)||null}
async function bonGr(){const D=diff,mg=d=>d.unit==='g'||d.unit==='ml',offen=d=>!d.amtU&&!d.gw&&mg(d)&&!sizeOf(d.name);
  for(const d of D)if(offen(d)){const l=pkFor(d);if(l){d.amt=Math.round(l.amt*d.qty);d.unit=l.unit;d.pq='gelernt'}else d.pq='ca'}
  renderDiff();const L=await grLaden();let n=0;grScans(prodCache);
  for(const d of D){await new Promise(r=>setTimeout(r));if(diff!==D)return;
    // Brötchen und Pizza zählen in Stück: belegtes Packungsgewicht umrechnen (340 g -> ca. 6), wenn keine Anzahl auf dem Bon steht
    if(d.ing&&!d.pq&&d.unit==='Stk'&&!d.amtU&&!d.gw&&!d.hid&&!sizeOf(d.name)&&!/^\s*\d/.test(d.name)){const b=grBeleg(d.name,curStore,d.price>0?d.price/d.qty:null),t=b&&b.sicher&&toPref(d.ing,b.amt,b.unit);if(t&&t.unit==='Stk'&&t.amt>1){d.amt=t.amt*d.qty;d.pq='ca';d.pw=b.wie;n++}continue}
    if(d.pq!=='ca'&&d.pq!=='gelernt'&&d.ing||d.hid||isNF(d.ing)||d.amtU||d.gw)continue;
    const ing0=d.ing,x=groesse(L,d.name,d.ing,curStore,d.price>0?d.price/d.qty:null);if(!x||diff!==D||d.ing!==ing0||d.amtU)continue;if(d.ing){d.alt=x.alt;d.altU=x.unit;n++}
    if(d.pq==='gelernt'||!(x.sicher||x.brauchbar))continue;
    if(!d.ing){if(!x.ing||!K[x.ing]||d.changed)continue;d.ing=x.ing;d.guess=true;d.off=true;d.loc=locOf(x.ing,d.name);d.exp=defExp(x.ing,d.loc,d.name);if(sizeOf(d.name)){n++;continue}d.unit=defUnit(x.ing);if(!mg(d)){n++;continue}}
    d.amt=x.amt*d.qty;d.unit=x.unit;d.pq=x.sicher?'liste':'ca';d.pw=x.wie;d.alt=x.alt;d.altU=x.unit;n++}
  if(!n||diff!==D)return;
  // nicht dazwischenfunken, während jemand gerade ein Feld bearbeitet
  const los=()=>{if(diff!==D||!bonVis())return;const a=document.activeElement;if(a&&$('#pList').contains(a)&&/INPUT|SELECT/.test(a.tagName)&&a.type!=='checkbox'){setTimeout(los,800);return}renderDiff()};los()}
function check(lines,fromBon){
  const seen=new Map();
  let src=fromBon?lines:lines.map((l,li)=>{l=l.replace(/^[\s\-•*·–]+/,'');const m=l.match(/^(\d{1,2})\s*[x×]\s+/i);return{name:(m?l.slice(m[0].length):l).trim(),qty:m&&+m[1]||1,li}}).filter(o=>o.name.length>1&&!/^https?:/i.test(o.name));
  // Gleicher Artikel mehrmals auf dem Bon -> eine Zeile mit Gesamtmenge
  const byKey=new Map();
  for(const o of src){const k=nameKey(cleanName(o.name)),p=byKey.get(k),z={li:o.li||0,price:o.price,qty:o.qty||1};
    if(p){p.pos.push(z);p.qty+=(o.qty||1);p.lines=(p.lines||1)+1;if(o.pf)p.pf=true;if(o.price!=null)p.price=(p.price||0)+o.price;if(o.w)p.w=(p.w||0)+o.w}else byKey.set(k,{...o,qty:o.qty||1,pos:[z]})}
  src=[...byKey.values()];
  // Wurde dieser Bon schon einmal eingelesen? (gleiche Artikel innerhalb von 21 Tagen)
  // Welcher Buchstabe steht für 19 %? Netto/REWE: A, Edeka/Lidl/Aldi: B – steht unten auf dem Bon. Unbekanntes mit 19 % ist fast nie etwas zu essen
  const t19=fromBon?((String(window.__kkLast||'').match(/(?:^|\n)\s*([AB])\s*[=:]?\s*19(?:[,.]0+)?\s*%/)||[])[1]||''):'',t7=t19?(t19==='A'?'B':'A'):'B';
  bonInf=fromBon?{un:lines.un||[],sk:lines.sk||[],z:lines.z||[],tot:lines.tot,sum:lines.sum}:null;
  dupBon=null;
  if(fromBon&&src.length>=3){const keys=new Set(src.map(o=>nameKey(cleanName(o.name))));
    for(const b of bons){if(b.d<addDays(-21))continue;const inter=b.k.filter(k=>keys.has(k)).length,sim=inter/Math.max(keys.size,b.k.length);
      if(sim>=.75){dupBon=b;break}}}
  curBonKeys=fromBon?src.map(o=>nameKey(cleanName(o.name))):null;
  diff=src.map(o=>{const mi=drinkHint(o,matchInfo(o.name),t19);const ing=(mi.id==='nonfood'&&mi.score<.75)?null:mi.id;const key=ing&&!isNF(ing)?ing:nameKey(o.name);if(!fromBon&&seen.has(key)){seen.get(key).push(...o.pos.map(z=>({...z,name:o.name})));return null}seen.set(key,o.pos);
    const sz=sizeOf(o.name);let amt=1,unit='Stk';
    if(o.w){const g=Math.round(o.w*1000);if(g>=1000){amt=Math.round(o.w*1000)/1000;unit='kg'}else{amt=g;unit='g'}}
    else if(sz&&sz.unit!=='Stk'){amt=Math.round(sz.amt*(o.qty||1)*1000)/1000;unit=sz.unit}else if(sz){amt=sz.amt*(o.qty||1);unit='Stk'}else if(ing==='broetchen'&&/^\d{1,2}\s+[a-zäöü]/i.test(o.name)){amt=parseInt(o.name,10)*(o.qty||1)}   // „6 Bauernbrötchen“
    else{amt=o.qty||1;unit=defUnit(ing);if(unit==='g'||unit==='ml')amt=Math.round(amt*pw(ing))}
    if(unit==='kg'){amt=Math.round(amt*1000);unit='g'}else if(unit==='l'){amt=Math.round(amt*1000);unit='ml'}
    ({amt,unit}=toPref(ing,amt,unit));
    const there=items.some(i=>ing?i.ing===ing:nameKey(i.name)===nameKey(o.name));
    const sure=mi.score>=.75,guess=!sure&&!!ing;
    const nonfood=catOf(ing)==='nonfood';
    const hid=!!t19&&o.tax===t19&&!mi.learned&&!ing;                       // 19 % ohne Hinweis: anzeigen, aber nicht anhaken
    const take=dupBon||nonfood||hid?false:((sure||(guess&&mi.score>=.65))||(!ing&&o.tax===t7)||!fromBon);
    const loc=mi.loc||locOf(ing,o.name);
    return{name:o.name,price:fromBon&&o.price!=null?o.price:null,qty:o.qty||1,lines:o.lines||1,ing,sure,guess,learned:mi.learned,there,take,hid,amt,unit,loc,exp:defExp(ing,loc,o.name),tax:o.tax,pos:o.pos,gw:!!o.w,bought:ing?buyCount(ing):0}}).filter(Boolean);
  renderDiff();if(fromBon)bonGr();
  // Unbekannte Lebensmittel online nachschlagen (nur als Vorschlag)
  if(fromBon&&navigator.onLine!==false){const unk=diff.map((d,k)=>[d,k]).filter(([d])=>!d.ing&&!d.hid).slice(0,8);
    unk.forEach(async([d,k])=>{const g=await offGuess(d.name);if(g&&diff[k]===d&&!d.ing&&!d.changed){d.ing=g;d.guess=true;d.off=true;d.loc=locOf(g,d.name);d.exp=defExp(g,d.loc,d.name);if(catOf(g)!=='nonfood')d.take=true;renderDiff()}})}
}
// Gruppe eines Artikels. Wer selbst zuordnet, behält den Artikel an seiner Stelle (bonPin), sonst springt er beim Ändern weg
const bonG=d=>isNF(d.ing)?'nf':!d.ing?'unk':d.sure||d.changed?'ok':'gs';
const bonLine=d=>[d.ing?K[d.ing].name:d.changed?'ohne Zuordnung':'',(d.pq==='ca'&&!d.amtU?'ca. ':'')+fmtAmt(d.amt,d.unit),d.price>0&&d.qty>1?d.qty+' × '+eur(d.price/d.qty):'',boxN(d),d.exp?'bis\u00a0'+(left(d.exp)>300?d.exp.slice(5,7)+'/'+d.exp.slice(0,4):dDE(d.exp)):''].filter(Boolean).join(' · ');
function bonCount(){const n={ok:0,gs:0,unk:0,nf:0};for(const d of diff)n[bonG(d)]++;const t=diff.filter(d=>d.take).length,rest=!t&&curBonKeys&&!dupBon;
  $('#bonS').innerHTML=[['ok','erkannt'],['gs','unsicher'],['unk','nicht erkannt']].map(([g,l])=>`<button class="bst ${g}" data-g="${g}" ${n[g]?'':'disabled'}><b>${n[g]}</b> ${l}</button>`).join('');
  const b=$('#pTake');b.textContent=t?t+' übernehmen':rest?'Nur Liste und Ausgaben':'Nichts ausgewählt';b.disabled=!t&&!rest;return n}
// Wie auf dem Zettel (Standard): Zeile für Zeile mit Nummer und Preis, zum Abhaken neben dem Papier. Sonst nach Erkennung gruppiert
let bonOrd=load('kk-bonord','z');
function renderDiff(){
  if(!diff.length){bonShow('leer','Keine Artikel im Text gefunden.');return}
  const P=$('#pList'),B=$('#bonB'),ae=document.activeElement,inP=P.contains(ae);
  // Online-Vorschlag kommt an, während gerade getippt oder ausgewählt wird: erst danach neu zeichnen
  if(diff===bonSeen&&bonVis()&&!bonOwn&&inP&&/^(SELECT|INPUT)$/.test(ae.tagName)&&ae.type!=='checkbox'){bonLate=true;bonCount();return}
  bonLate=false;const y=B.scrollTop,fo=inP&&Object.entries(ae.dataset)[0],neu=diff!==bonSeen||!bonVis();
  if(neu){bonSeen=diff;bonShow('res')}
  $('#bonMore').classList.toggle('hide',!diff.some(d=>d.scan));
  $('#pDup').classList.toggle('hide',!dupBon);
  if(dupBon)$('#pDup').innerHTML=`<b>Schon eingelesen</b> am ${esc(pd(dupBon.d).toLocaleDateString('de-DE'))} (${dupBon.k.length} Artikel). Deshalb ist nichts angehakt. <button class="sec" id="bonAll">Trotzdem anhaken</button>`;
  const n=bonCount(),L={unk:[],gs:[],ok:[],nf:[]};diff.forEach((d,k)=>L[bonPin.get(d)||bonG(d)].push(k));
  const zet=bonOrd==='z'&&!diff.some(d=>d.scan),row=(k,g,nr)=>{const d=diff[k],x=bonExp.has(d),sel=g==='unk'||g==='gs',tags=[d.changed&&d.ing?['','zugeordnet']:d.guess&&d.off&&!d.changed?['gs','online']:0,d.lines>1?['multi',d.lines+'× auf dem Bon']:0,d.there?['old','schon da']:0].filter(Boolean),
      ing=`<select data-m="${k}" aria-label="Zutat für ${esc(d.name)}" ${sel||x?'':'data-lazy="1"'}>${sel||x?catOpts(d.ing,sel?'Zutat wählen …':undefined):`<option value="${d.ing||''}" selected>${d.ing?esc(K[d.ing].name):''}</option>`}</select>`,
      st=u=>esc(fmtAmt(roundU(fromG(stockG(d.ing),d.unit,d.ing)+u,d.unit),d.unit));
    const tg=tags.map(t=>`<span class="tag ${t[0]}">${t[1]}</span>`).join('');
    return`<div class="df ${d.take?'':'off'}${nr?' zr '+g:''}">
    <div class="dtop"><label class="dck"><input type="checkbox" data-k="${k}" ${d.take?'checked':''} aria-label="${esc(d.name)} übernehmen"></label>
      <button class="dmo" data-x="${k}" aria-expanded="${x}">${nr?`<span class="zn">${nr}</span>`:''}<span class="dn">${(nr?d.pos[0].qty:d.qty)>1?(nr?d.pos[0].qty:d.qty)+'× ':''}${esc(d.name)}<small>${esc(bonLine(d))}</small>${nr&&tg?`<span class="ztg">${tg}</span>`:''}</span>${nr?(d.pos[0].price!=null?`<span class="zp">${eur(d.pos[0].price)}</span>`:curBonKeys?'<span class="zp zq">Preis?</span>':''):tg}${icon('chev','sm')}</button></div>
    ${d.scan&&(d.noName||d.named)?`<input class="dnm" data-n="${k}" value="${d.noName?'':esc(d.name)}" placeholder="Name, z. B. Tomatensoße" aria-label="Name für Barcode ${d.ean}" autocomplete="off">`:''}${d.hid&&!d.ing&&!d.changed?`<div class="chips wrapc dqk">${[['limo','Limo'],['bier','Bier'],['wein','Wein'],['spirituosen','Schnaps'],['saft','Saft'],['wasser','Wasser']].map(([v,t])=>`<button class="chip" data-gk="${k}" data-dr="${v}">${t}</button>`).join('')}<button class="chip" data-nf="${k}">Nicht essbar</button></div>`:''}${sel?ing:''}<div class="dctl${x?'':' hide'}">${d.alt&&d.alt.length>1?`<div class="dpk"><span class="lbl">Welche Packung?${d.qty>1?` (${d.qty} Stück)`:''}</span><div class="chips wrapc">${[...new Set([...d.alt,...((d.unit===d.altU)?[Math.round(d.amt/d.qty)]:[])])].sort((a,b)=>a-b).map(a=>`<button class="chip" data-pk="${k}" data-g="${a}" aria-pressed="${d.unit===d.altU&&Math.abs(a*d.qty-d.amt)<1}">${esc(fmtAmt(a,d.altU))}</button>`).join('')}</div></div>`:''}${sel?'':ing}
      <span class="amt sm"><input data-a="${k}" inputmode="decimal" value="${String(d.amt).replace('.',',')}" aria-label="Menge"><select data-u="${k}" aria-label="Einheit">${unitOpts(d.unit)}</select></span>
      <select data-l="${k}" aria-label="Ort">${boxOpts(boxOf(d).id)}</select>
      <input type="date" data-e="${k}" value="${esc(d.exp)}" aria-label="Haltbar bis">
      ${d.scan&&openInfo({...d})?`<label class="dop"><input type="checkbox" data-o="${k}" ${d.open?'checked':''}> Schon geöffnet</label>`:''}
      ${curBonKeys&&fromList(d)?'<small class="have">Ersetzt den Eintrag von der Einkaufsliste</small>':d.there&&d.ing?`<small class="have">Im Vorrat: ${st(0)} → danach ${st(d.amt)}</small>`:''}${d.pw&&!d.amtU?`<small>Packung wie „${esc(d.pw)}“</small>`:d.pq==='gelernt'?'<small>Packung wie von dir eingetragen</small>':''}${d.ing?`<small>${esc(catName(d.ing))}${d.bought>=2?` · ${d.bought}× gekauft`:''}</small>`:''}
    </div></div>`};
  const grp=(g,t)=>L[g].length?`<section class="bgr" id="bg-${g}"><h3>${t} ${n[g]?`<b>${n[g]}</b>`:icon('check','sm')}</h3>${L[g].map(k=>row(k,g)).join('')}</section>`:'';
  // Summenprobe: gelesene Artikel + Pfand − Rabatt müssen die Bonsumme ergeben
  const sd=bonInf&&bonInf.sum!=null?Math.round((bonInf.sum-bonInf.tot)*100)/100:null,
    sumH=sd==null?'':Math.abs(sd)<.02?`<p class="bsum good">${icon('check','sm')} Bonsumme stimmt: ${eur(bonInf.sum)}</p>`:`<p class="bsum bad">Bonsumme ${eur(bonInf.sum)}, gelesen ${eur(bonInf.tot)} (Differenz ${eur(Math.abs(sd))})</p>`;
  // Zeilen in der Reihenfolge des Zettels; derselbe Artikel weiter unten bekommt dort eine eigene Zeile, die auf die erste verweist
  const zettel=()=>{let i=0;const N=new Map(),Z=[...diff.flatMap((d,k)=>(d.pos||[{li:k}]).map((p,j)=>({li:p.li,k,j,p}))),...((bonInf&&bonInf.z)||[])].sort((a,b)=>a.li-b.li);
    return Z.map(z=>{if(z.un)return`<div class="df zl zun"><span class="zn">?</span><span class="dn">${esc(z.un)}<small>nicht lesbar</small></span></div>`;
      if(z.sk!=null)return`<div class="df zl${z.st?' zst':''}"><span class="zn"></span><span class="dn">${esc(z.sk)}${z.st?'<small>storniert</small>':''}</span><span class="zp">${eur(z.price)}</span></div>`;
      const d=diff[z.k],nr=++i;if(z.j)return`<div class="df zl"><span class="zn">${nr}</span><span class="dn">${z.p.qty>1?z.p.qty+'× ':''}${esc(z.p.name||d.name)}<small>bei Nr. ${N.get(d)} mitgezählt</small></span>${z.p.price!=null?`<span class="zp">${eur(z.p.price)}</span>`:''}</div>`;
      N.set(d,nr);return row(z.k,bonPin.get(d)||bonG(d),nr)}).join('')+(bonInf&&bonInf.sum!=null?`<div class="df zl zsum"><span class="zn"></span><span class="dn">Summe</span><span class="zp">${eur(bonInf.sum)}</span></div>`:'')};
  const seg=diff.some(d=>d.scan)?'':`<div class="seg2 zord" role="group" aria-label="Reihenfolge"><button data-zo="z" aria-pressed="${zet}">Wie auf dem Zettel</button><button data-zo="g" aria-pressed="${!zet}">Nach Erkennung</button></div>`;
  P.innerHTML=seg+sumH+(zet?`<div class="zet">${zettel()}</div>`:grp('unk','Nicht erkannt')+(bonInf&&bonInf.un.length?`<div class="df bun"><b>Zeilen ohne lesbaren Artikel</b>${bonInf.un.map(l=>`<code>${esc(l)}</code>`).join('')}</div>`:'')+grp('gs','Unsicher')+grp('ok','Erkannt')+(L.nf.length?`<details class="nfbox" id="bNF" ${nfOpenB?'open':''}><summary>Nicht essbar <b>${L.nf.length}</b><small>Kommt nicht in den Vorrat, hakt aber die Einkaufsliste ab</small></summary>${L.nf.map(k=>row(k,'nf')).join('')}</details>`:'')
    +(bonInf&&bonInf.sk.length?`<details class="nfbox"><summary>Pfand und Rabatt <b>${bonInf.sk.length}</b></summary>${bonInf.sk.map(l=>`<div class="bsk"><span>${esc(l.name)}</span><span>${eur(l.price)}</span></div>`).join('')}</details>`:''));
  if(!neu){B.scrollTop=y;if(fo){const f=$(`#pList [data-${fo[0]}="${fo[1]}"]`);if(f)f.focus({preventScroll:true})}}
}
// Zähler antippen springt zum nächsten Artikel dieser Art, nach dem letzten wieder zum ersten
$('#bonS').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const B=$('#bonB'),y=x=>x.getBoundingClientRect().top-B.getBoundingClientRect().top-4,h=$('#bg-'+b.dataset.g),
  L=h?[h]:[...$$('#pList .df')].filter(x=>x.querySelector('[data-k]')&&bonG(diff[x.querySelector('[data-k]').dataset.k])===b.dataset.g),s=(B.scrollTop+B.clientHeight<B.scrollHeight-2&&L.find(x=>y(x)>8))||L[0];if(s)B.scrollTop+=y(s)};
$('#pList').addEventListener('click',e=>{const b=e.target.closest('[data-zo]');if(!b||b.dataset.zo===bonOrd)return;bonOrd=b.dataset.zo;store('kk-bonord',bonOrd);renderDiff();$('#bonB').scrollTop=0});
$('#pDup').onclick=e=>{if(!e.target.closest('#bonAll'))return;for(const d of diff)if(d.ing&&!isNF(d.ing))d.take=true;bonChg=diff;renderDiff()};
$('#pList').addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const d=diff[b.dataset.x],x=!bonExp.has(d),R=b.closest('.df'),m=R.querySelector('[data-lazy]');
  if(x)bonExp.add(d);else bonExp.delete(d);b.setAttribute('aria-expanded',x);R.querySelector('.dctl').classList.toggle('hide',!x);
  if(x&&m){m.innerHTML=catOpts(d.ing);delete m.dataset.lazy}});
// Vor dem Ändern (capture): Platz festhalten, Ergebnis als geändert merken. Danach: Zähler und Kurzzeile nachziehen
$('#pList').addEventListener('change',e=>{const s=e.target.dataset,k=s.k??s.m??s.l??s.u??s.a??s.e;if(k==null)return;const d=diff[k];if(s.a!=null||s.u!=null)d.amtU=true;bonChg=diff;bonOwn=true;setTimeout(()=>{bonOwn=false});if(s.m!=null&&!bonPin.has(d))bonPin.set(d,bonG(d))},true);
$('#pList').addEventListener('focusout',()=>{if(bonLate)setTimeout(()=>{if(bonLate&&diff.length&&bonVis())renderDiff()},400)});
// Packungsgröße antippen
$('#pList').addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(!b)return;const d=diff[b.dataset.pk];bonChg=diff;d.unit=d.altU;d.amt=+b.dataset.g*d.qty;d.amtU=true;renderDiff()});
// Schnellwahl bei unbekannten Artikeln mit 19 %: Getränkeart oder „nicht essbar“
$('#pList').addEventListener('click',e=>{const b=e.target.closest('[data-gk],[data-nf]');if(!b)return;const D=b.dataset,d=diff[D.gk??D.nf];bonChg=diff;
  if(D.nf!=null)Object.assign(d,{ing:'nonfood',changed:true,take:false});
  else{d.ing=D.dr;d.changed=true;d.take=true;delete d.box;d.loc=locOf(d.ing,d.name);d.exp=defExp(d.ing,d.loc,d.name);if(!sizeOf(d.name)){d.unit=defUnit(d.ing);d.amt=d.unit==='ml'||d.unit==='g'?Math.round((d.qty||1)*pw(d.ing)):d.qty||1}}
  renderDiff()});
$('#pBtn').onclick=()=>{window.__kkLast='';curStore='';bonVon='text';check($('#pTxt').value.split(/\n|;/))};
$('#pList').addEventListener('toggle',e=>{if(e.target.id==='bNF')nfOpenB=e.target.open},true);
$('#pList').onchange=e=>{const t=e.target,ds_=t.dataset;
  if(ds_.k!=null){diff[ds_.k].take=t.checked;t.closest('.df').classList.toggle('off',!t.checked)}
  if(ds_.e!=null)diff[ds_.e].exp=t.value;
  if(ds_.n!=null){const d=diff[ds_.n],v=t.value.trim();if(v){const m=match(v);d.name=v;d.noName=false;d.named=true;d.take=true;if(m&&!d.changed){d.ing=m;d.changed=true;d.loc=locOf(m,v);delete d.box;d.exp=defExp(m,d.loc,v);if(!sizeOf(v)){d.unit=defUnit(m);d.amt=(isCount(d.unit)?1:pw(m))*d.qty;d.pk={amt:d.amt/d.qty,unit:d.unit}}}}renderDiff();return}
  if(ds_.o!=null){const d=diff[ds_.o],inf=openInfo({...d});d.open=t.checked;if(t.checked){d.exp0=d.exp;if(inf)d.exp=addDays(inf.days);if(d.loc!=='tk'){d.loc='kuehl';delete d.box}}else{d.exp=d.exp0||d.exp;delete d.box;d.loc=locOf(d.ing,d.name)}renderDiff();return}
  if(ds_.a!=null){const v=pNum(t.value);if(v!=null)diff[ds_.a].amt=v}
  if(ds_.l!=null){const d=diff[ds_.l];d.box=t.value;d.loc=boxById(d.box).loc;d.locChanged=true;if(d.loc==='tk'&&d.exp&&left(d.exp)<30){d.exp=addDays(90)}renderDiff()}
  if(ds_.u!=null){const d=diff[ds_.u],nu=t.value;d.amt=roundU(fromG(d.amt*unitG(d.unit,d.ing),nu,d.ing),nu);d.unit=nu;renderDiff()}
  if(ds_.m!=null){const d=diff[ds_.m];d.ing=t.value||null;d.changed=true;if(d.ing){if(!d.locChanged){delete d.box;d.loc=locOf(d.ing,d.name)}d.exp=defExp(d.ing,d.loc,d.name);d.take=catOf(d.ing)!=='nonfood';if(!sizeOf(d.name)){d.unit=defUnit(d.ing)}}renderDiff()}};
$('#pList').addEventListener('change',e=>{const s=e.target.dataset,k=s.a??s.e;if(k!=null&&diff[k])e.target.closest('.df').querySelector('.dn small').textContent=bonLine(diff[k]);if(diff.length)bonCount()});
$('#pTake').onclick=()=>{
  const nn=diff.findIndex(d=>d.take&&d.noName);if(nn>=0){const f=$(`#pList [data-n="${nn}"]`);if(f){f.focus();f.scrollIntoView({block:'center'})}toast('Bitte noch benennen oder Haken entfernen');return}
  const undo=snapshot();
  diff.filter(d=>d.amtU&&!d.scan&&d.amt>0&&(d.unit==='g'||d.unit==='ml')).forEach(d=>learn(d.name,{...(learnedOf(d.name)||{ing:d.ing,loc:d.loc}),pk:[{amt:Math.round(d.amt/(d.qty||1)),unit:d.unit,...(stP(d)?{p:stP(d)}:{})},...pkL(learnedOf(d.name)).filter(x=>x.p&&stP(d)&&Math.abs(Math.log(stP(d)/x.p))>=.22)].slice(0,6)}));
  diff.filter(d=>d.changed||d.locChanged||(d.off&&d.take)).forEach(d=>learn(d.name,{ing:d.ing,loc:d.loc}));
  diff.filter(d=>d.take&&d.locChanged).forEach(d=>boxLearn(d.ing,d.box));
  const add=diff.filter(d=>d.take).map(d=>({id:uid(),name:cleanName(d.name),raw:d.name,ing:d.ing,loc:d.loc,box:d.box,amt:d.amt,amt0:d.amt,unit:d.unit,exp:d.exp,added:today(),...(d.price!=null?{price:d.price,store:curStore||undefined}:{}),...(d.scan?{...scnRec(d),von:'scan'}:{von:bonVon,...(curBonKeys?{vonD:bonDate(window.__kkLast||'')}:{})})}));
  // Schon über die Einkaufsliste eingetragen? Dann ersetzt der Bon den Eintrag; bereits Verbrauchtes wird abgezogen
  let swapped=0;if(curBonKeys)for(const a of add){const o=fromList(a);if(!o)continue;const used=Math.max(0,toG({...o,amt:o.amt0})-toG(o));
    if(used>0)a.amt=Math.max(0,roundU(a.amt-fromG(used,a.unit,a.ing),a.unit));items=items.filter(i=>i!==o);for(const s of shop)if(s.pid===o.id)delete s.pid;swapped++}
  items.push(...add.filter(a=>a.amt>0));recordBuy(add);if(typeof recordPrices==='function')recordPrices(diff.filter(d=>d.take&&d.price!=null),curStore);
  if(curBonKeys&&!dupBon)recordSpend(diff,window.__kkLast||'',curStore);
  if(curBonKeys&&add.length)bons.push({d:today(),k:curBonKeys});if(bons.length>60)bons=bons.slice(-60);
  // passende Einträge auf der Einkaufsliste abhaken
  // Nicht Essbares kommt nicht in den Vorrat, wird aber abgehakt, wenn der Name passt („Geb.Kerzen“ -> Geburtstagskerzen)
  const nf=curBonKeys&&!dupBon?diff.filter(d=>isNF(d.ing)):[],words=t=>nameKey(t).split(' ').filter(w=>w.length>=5);
  const same=(a,b)=>words(a).some(x=>words(b).some(y=>x===y||x.endsWith(y)||y.endsWith(x)||(x.length>=7&&y.startsWith(x))||(y.length>=7&&x.startsWith(y))));
  let ticked=0;for(const s of shop){if(s.done)continue;const si=s.ing||match(s.name);
    if(add.some(a=>(s.ing&&!isNF(s.ing)&&a.ing===s.ing)||nameKey(a.name)===nameKey(s.name))||((!si||isNF(si))&&nf.some(d=>same(d.name,s.name)))){s.done=true;ownBought(s.name);ticked++}}
  save();bonEnd();$('#pTxt').value='';renderAll();
  toast([add.length?add.length+' Artikel'+' im Vorrat':'Eingelesen',ticked?ticked+' abgehakt':'',swapped?swapped+' ersetzt':''].filter(Boolean).join(' · '),undo)};

// ================= Einstellungen (Zahnrad): Geschmack, Sicherung, App =================
async function bkExport(){
  if(FS){const p='KuehlschrankKoch/sicherung-'+today()+'.json';
    try{await FS.writeFile({path:p,data:backupJSON(),directory:'DOCUMENTS',encoding:'utf8',recursive:true});toast('Gespeichert: Dokumente/'+p)}catch(e){toast('Speichern ging nicht: '+(e.message||e))}return}
  const b=new Blob([backupJSON()],{type:'application/json'}),fn='kuehlschrank-sicherung-'+today()+'.json';
  // iPhone: Teilen-Menü mit „In Dateien sichern“; Herunterladen klappt dort als Home-Bildschirm-App nicht zuverlässig
  if(IOS&&navigator.canShare){const f=new File([b],fn,{type:'application/json'});if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=fn;
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
async function bkImport(f){
  let r;try{r=readBackup(JSON.parse(await f.text()))}catch(err){toast('Diese Datei ist keine gültige Sicherung.');return false}
  const{d,newer,fv}=r;const ids=new Set(items.map(i=>i.id));if(d.settings&&Array.isArray(d.settings.schraenke)){
    if(!items.length&&localStorage.getItem(BOX_KEY)===null)boxC=clone(d.settings.schraenke.filter(b=>b&&b.id&&b.name&&b.loc)); // leere App: Schränke wie in der Sicherung, auch gelöschte
    for(const b of d.settings.schraenke)if(b&&b.id&&b.name&&b.loc){const h=boxById(b.id);if(!h)boxes().push(b);else if(LOCS.some(l=>l.id===h.id&&l.name===h.name)&&!boxes().some(x=>x.name===b.name))h.name=b.name}boxM={...(d.settings.schrankMerk||{}),...boxMerk()};boxSave()}
  const add=(d.items||[]).filter(i=>i&&i.id&&i.name&&!ids.has(i.id)).map(migrate);
  items.push(...add);Object.assign(prodCache,d.products||{});Object.assign(learned,d.learned||{});store(LSK.learned,learned);
  // Vorgaben, die hier noch niemand geändert hat, weichen der Sicherung; alles andere bleibt und wird nur ergänzt
  if(Array.isArray(d.staples)&&JSON.stringify(staples)===JSON.stringify(BREAKFAST.map(([ing,min,unit])=>({ing,min,unit}))))staples=[];
  if(d.portions>0&&localStorage.getItem(LSK.srv)===null){portions=d.portions;store(LSK.srv,portions)}
  if(Array.isArray(d.hist)){const c={},key=h=>h.ing+'|'+h.d;for(const h of hist)c[key(h)]=(c[key(h)]||0)+1;for(const h of d.hist)if(h&&h.ing&&h.d&&!(c[key(h)]-->0))hist.push(h);hist.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);hist=hist.slice(-1500)}
  if(Array.isArray(d.bons)){const k=new Set(bons.map(b=>JSON.stringify([b.d,b.k])));for(const b of d.bons)if(b&&b.d&&!k.has(JSON.stringify([b.d,b.k])))bons.push(b);bons.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);bons=bons.slice(-60)}
  if(Array.isArray(d.staples))for(const s of d.staples)if(!staples.some(x=>x.ing===s.ing))staples.push(s);
  if(Array.isArray(d.shop)){const sid=new Set(shop.map(x=>x.id));for(const x of d.shop)if(x&&x.id&&!sid.has(x.id))shop.push(x)}
  // Personen und Tagebuch ergänzen (vorhandene Einträge bleiben)
  let np=0;if(Array.isArray(d.users)){const U=load('kk-users',[]),L=load('kk-log',{});
    for(const u of d.users)if(u&&u.id&&!U.some(x=>x.id===u.id)){U.push(u);np++}
    for(const uid in d.dlog||{})for(const day in d.dlog[uid]){L[uid]=L[uid]||{};const have=new Set((L[uid][day]||[]).map(e=>e.id));
      L[uid][day]=[...(L[uid][day]||[]),...d.dlog[uid][day].filter(e=>e&&!have.has(e.id))]}
    noC=null;store('kk-users',U);store('kk-log',L);if(!load('kk-user',null)&&U.length)store('kk-user',U.some(u=>u.id===d.activeUser)?d.activeUser:U[0].id);users=U;dlog=L;hUid=load('kk-user',null)}
  if(d.ratings&&typeof d.ratings==='object'){rate={...d.ratings,...rate};store('kk-rate',rate);rateC=null}
  if(Array.isArray(d.recipes)){const k=new Set(own.map(o=>o.id));for(const o of d.recipes)if(o&&o.id&&!k.has(o.id))own.push(o);store('kk-recipes',own);syncOwn()}
  if(Array.isArray(d.waste)){const k=new Set(waste.map(w=>w.d+w.name));for(const w of d.waste)if(w&&!k.has(w.d+w.name))waste.push(w);store('kk-waste',waste)}
  if(d.prices&&typeof d.prices==='object'){for(const k in d.prices)if(!prices[k])prices[k]=d.prices[k];store('kk-prices',prices);priceVer++;rpCache.clear()}
  if(Array.isArray(d.spend)){const k=new Set(spend.map(x=>x.d+x.store+x.total));for(const x of d.spend)if(x&&!k.has(x.d+x.store+x.total))spend.push(x);saveSp()}
  // Budget, Plan und Einstellungen nur, wenn hier noch nichts festgelegt ist
  if(!budget&&d.budget){budget=d.budget;store('kk-budget',budget)}
  if(!plan&&d.plan)store('kk-plan',d.plan);
  if(d.settings&&typeof d.settings==='object')for(const k in SETK)if(k!=='schraenke'&&k!=='schrankMerk'&&d.settings[k]!==undefined&&localStorage.getItem(SETK[k])===null)store(SETK[k],d.settings[k]);
  setReload();
  save();saveP();renderAll();
  toast(add.length+(add.length===1?' Eintrag':' Einträge')+(np?` und ${np} Person${np>1?'en':''}`:'')+' geladen'+(newer?` · Sicherung aus neuerer App (Format ${fv}), Unbekanntes übersprungen`:''));return true}
function bkDlg(){
  let last=null;try{last=localStorage.getItem('kk-bk-last')}catch(e){}
  const when=last?new Date(last).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):null;
  openD(`<h2>Einstellungen</h2>
  <button class="sec setb" id="tasteBtn">${icon('thumb')}<span>Dein Geschmack</span>${icon('chev','sm')}</button>
  <h3>Sicherung</h3>
  <p class="note">${FS?`Läuft automatisch${when?` · zuletzt ${esc(when)}`:''}<br>Dokumente/KuehlschrankKoch/sicherung.json`:'Im Browser bitte ab und zu selbst speichern.'}</p>
  <div class="bkst"><span><b>${items.length}</b>im Vorrat</span><span><b>${staples.length}</b>Stammartikel</span><span><b>${shop.filter(s=>!s.done).length}</b>auf der Einkaufsliste</span><span><b>${own.length}</b>eigene Rezepte</span></div>
  <div class="row"><button class="pri" id="bExp">Speichern</button><label class="sec btnl">Laden<input type="file" id="bImp" accept=".json,application/json" hidden></label></div>
  <p class="note">Laden ergänzt nur, was fehlt.</p>
  <h3>App</h3><p class="note" id="bVer">${APP?'Version …':HOME?'Als App auf dem Home-Bildschirm':'Läuft im Browser'}</p>
  ${APP?'<div class="row"><button class="sec" id="bUpd">Nach Update suchen</button></div>':!HOME&&(IOS||instEv)?'<div class="row"><button class="sec" id="bInst">Als App installieren</button></div>':''}`);
  if($('#bInst'))$('#bInst').onclick=instDlg;
  $('#tasteBtn').onclick=tasteDlg;
  $('#bExp').onclick=bkExport;
  $('#bImp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f&&await bkImport(f))closeD()};
  if(APP){APP.getInfo().then(i=>{const el=$('#bVer');if(el)el.textContent='Version '+i.version}).catch(()=>{});
    $('#bUpd').onclick=async()=>{closeD();toast('Suche nach Updates …');await checkUpdate(true);
      const u=$('#upd');if(u&&!u.classList.contains('hide')){if($('#dlg').classList.contains('hide'))u.querySelector('a').click()}else toast('Du hast schon die neueste Version.')}}}
$('#logo').onclick=bkDlg;

// ================= Navigation & Kopf =================
// Vier Bereiche auf einem Drehrad: wischen dreht endlos (Rezepte → Vorrat → Einkauf → Tag → Rezepte), die Mitte öffnet die Unterpunkte.
const SECS=[
 {id:'rez',name:'Rezepte',ic:'<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20M9 6.5c0-1.2 1-1.8 1-3M14 6.5c0-1.2 1-1.8 1-3"/>',subs:[['rez','Rezepte'],['mrk','Gespeichert']]},
 {id:'vor',name:'Vorrat',ic:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M6 10h12M9 5.5v2M9 13v3"/>',subs:[['kue','Bestand'],['chk','Check']]},
 {id:'ein',name:'Einkauf',ic:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.5h11l2.2-8.5H6.1"/>',subs:[['ein','Liste'],['pla','Plan']]},
 {id:'tag',name:'Tag',ic:'<path d="M4 21V10M8 21V5M12 21v-8M16 21V8M20 21v-5"/>',subs:[['heu','Heute'],['woc','Woche'],['zie','Ziele']]}];
const SUBIC={pla:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',mrk:'<path d="M6 4h12v17l-6-4.500L6 21z"/>',aus:'<path d="M4 20h16"/><path d="M6 20v-6M10 20V9M14 20v-4M18 20V5"/>',rez:'<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20"/>',ang:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
 kue:'<path d="M4 7h16M4 12h16M4 17h10"/>',chk:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',ein:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.5h11l2.2-8.5H6.1"/>',
 heu:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',woc:'<path d="M4 21V10M8 21V5M12 21v-8M16 21V8M20 21v-5"/>',zie:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'};
// Seiten ohne eigenen Reiter: gehören zu diesem Reiter, „Zurück“ führt dorthin
let ausFrom='';const PARENT={aus:'ein',ang:'pla'},tabOf=v=>PARENT[v]||v;
const secOf=v=>SECS.findIndex(s=>s.subs.some(x=>x[0]===tabOf(v)));
const NSEC=SECS.length,NSLOT=20,STEP=18; // NSLOT*STEP = 360, NSLOT durch NSEC teilbar
let rot=0,dOff=0,dDir=1,secI=0,curV='rez';const lastSub=SECS.map(s=>s.subs[0][0]);
$('#dItems').innerHTML=Array.from({length:NSLOT},(_,k)=>{const S=SECS[k%NSEC];return`<button class="di" data-k="${k}" aria-label="${S.name}"><span class="dc"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${S.ic}</svg></span><span class="dl">${S.name}</span></button>`}).join('');
function placeDial(){const open=!$('#bub').classList.contains('hide');
  $$('.di').forEach(el=>{const a=+el.dataset.k*STEP+rot+dOff,n=((a%360)+540)%360-180,th=a,d=Math.abs(n)/STEP,on=d<.05,vis=d<2.05,dup=n<-1.5*STEP; // aktiver Bereich genau in der Mitte, daneben die Nachbarn; der vierte steht blasser an beiden Rändern
    el.style.transform=`rotate(${th}deg) translateY(calc(-1 * var(--dr))) rotate(${-th}deg)`;el.style.opacity=d<=1?1:d<=2?1.2-.2*d:Math.max(0,3-d)*.8;el.style.pointerEvents=vis?'':'none';el.tabIndex=vis&&!dup?0:-1;
    el.classList.toggle('on',on);el.classList.toggle('open',on&&open);el.setAttribute('aria-current',on?'page':'false');el.setAttribute('aria-hidden',vis&&!dup?'false':'true')})}
function renderSub(){const S=SECS[secI],el=$('#subnav'),one=S.subs.length<2;el.classList.toggle('hide',one);document.body.classList.toggle('hasSub',!one);document.body.classList.toggle('noSub',one);
  const t=$('#secTitle');t.classList.toggle('hide',!one);t.textContent=one?S.subs[0][1]:'';
  el.innerHTML=S.subs.map(([v,n])=>`<button role="tab" data-v="${v}" aria-selected="${v===tabOf(curV)}">${n}</button>`).join('')}
// renderAll baut nur die sichtbare Ansicht neu auf, die anderen erst beim Öffnen – sonst ruckelt jeder Tipp auf −/+
const VIEWS={rez:()=>renderRez(),mrk:()=>renderSaved(),kue:()=>renderVorrat(),chk:()=>renderCheck(),ein:()=>renderShop(),pla:()=>renderPlan(),ang:()=>renderAngebote(),aus:()=>renderAus(),heu:()=>renderHeute(),woc:()=>renderTag('woc'),
  zie:()=>{const a=document.activeElement;if(!(a&&a.tagName==='INPUT'&&$('#zBody').contains(a)))renderTag('zie')}}; // angefangene Eingabe nicht überschreiben
function show(v){if(v!=='aus')ausFrom='';if(v==='heu'||v==='woc'||v==='zie'){users=load('kk-users',users);dlog=load('kk-log',dlog);hUid=load('kk-user',hUid)}if(VIEWS[v])VIEWS[v]();
  $$('main>section').forEach(s=>s.classList.toggle('hide',s.id!=='v-'+v));curV=v;
  const si=secOf(v);if(si>=0){lastSub[si]=tabOf(v);if(si!==secI){const d=(si-secI+NSEC)%NSEC;rot-=(d===NSEC-1?-1:d===2?2*dDir:d)*STEP;secI=si}}
  closeBub();placeDial();renderSub();scrollTo(0,0);document.dispatchEvent(new Event('kk-view'))}
const buzz=()=>{try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}};
const step=d=>{buzz();dDir=d<0?-1:1;show(lastSub[((secI+d)%NSEC+NSEC)%NSEC]);dDir=1};
// Blasen mit Unterpunkten
function closeBub(){const b=$('#bub');if(b.classList.contains('hide'))return false;b.classList.add('hide');b.setAttribute('aria-hidden','true');b.innerHTML='';placeDial();return true}
function subInfo(v){const c=counts();const food=items.filter(i=>!isNF(i.ing)).length,soon=c.expRed+c.expOrange,open=shop.filter(s=>!s.done).length;
  return{rez:'aus deinem Vorrat',pla:plan&&plan.days&&plan.days.length?dDE(plan.start)+'–'+dDE(shiftD(plan.start,plan.n-1)):'noch keiner',ang:activeOffers().length+' Stück',kue:food===1?'1 Artikel':food+' Artikel',chk:soon?soon+' laufen bald ab':'alles im grünen Bereich',ein:open?open+' offen':'nichts offen',heu:'Essen & Trinken',woc:'Verlauf & Schnitt',zie:'Gewicht & Ziel'}[v]||''}
function openBub(){const S=SECS[secI],b=$('#bub');
  const act=S.id==='vor'?`<button class="bact" data-a="scan">${icon('plus')}Hinzufügen</button>`:S.id==='tag'?'':'';
  b.innerHTML=act+`<div class="brow n${S.subs.length}">${S.subs.map(([v,n])=>`<button class="bb" data-v="${v}" aria-current="${v===tabOf(curV)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${SUBIC[v]}</svg><b>${n}</b><small>${esc(subInfo(v))}</small></button>`).join('')}</div>`;
  b.classList.remove('hide');b.setAttribute('aria-hidden','false');placeDial()}
$('#bub').onclick=e=>{const a=e.target.closest('[data-a]');if(a){closeBub();show('kue');$('#scanBtn').click();return}
  const v=e.target.closest('[data-v]');if(v){show(v.dataset.v);return}closeBub()};
$('#subnav').onclick=e=>{const b=e.target.closest('[data-v]');if(b&&b.dataset.v!==curV)show(b.dataset.v)};
// Drehrad: Tippen und Wischen
let dSw=null,dSwT=0;
// Vorrat gedrückt halten: sofort den Barcode-Scanner öffnen
let dlpT=0;const dlpStop=()=>{clearTimeout(dlpT);dlpT=0};
$('#dial').addEventListener('pointerdown',e=>{dSw={x:e.clientX,y:e.clientY,id:e.pointerId};dlpStop();const b=e.target.closest('.di');
  if(b&&!tuck&&SECS[+b.dataset.k%NSEC].id==='vor')dlpT=setTimeout(()=>{dlpT=0;dSw=null;dSwT=Date.now();buzz();closeBub();show('kue');startSerie()},480)});
$('#dial').addEventListener('contextmenu',e=>e.preventDefault());
// Beim Wischen dreht das Rad mit dem Finger mit (0,12° je Pixel), beim Loslassen rastet es ein
$('#dial').addEventListener('pointermove',e=>{if(dlpT&&dSw&&Math.hypot(e.clientX-dSw.x,e.clientY-dSw.y)>10)dlpStop();if(!dSw||e.pointerId!==dSw.id||tuck)return;const dx=e.clientX-dSw.x;if(Math.abs(dx)<6&&!dSw.mv)return;
  if(!dSw.mv){dSw.mv=true;$('#dial').classList.add('noanim');try{$('#dial').setPointerCapture(e.pointerId)}catch(_){}}
  dOff=Math.max(-STEP*1.2,Math.min(STEP*1.2,dx*0.12));placeDial()});
$('#dial').addEventListener('pointerup',e=>{dlpStop();if(!dSw||e.pointerId!==dSw.id)return;const dx=e.clientX-dSw.x,dy=e.clientY-dSw.y,mv=dSw.mv;dSw=null;
  $('#dial').classList.remove('noanim');dOff=0;
  if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)){dSwT=Date.now();closeBub();step(dx<0?1:-1)}else{if(mv)dSwT=Date.now();placeDial()}});
$('#dial').addEventListener('pointercancel',()=>{dlpStop();dSw=null;dOff=0;$('#dial').classList.remove('noanim');placeDial()});
$('#dial').onclick=e=>{if(Date.now()-dSwT<350)return;const b=e.target.closest('.di');if(!b)return;
  const th=+b.dataset.k*STEP+rot,n=((th%360)+540)%360-180;
  if(Math.abs(n)<1){if(SECS[secI].subs.length<2)scrollTo({top:0,behavior:'smooth'});else if(!closeBub())openBub()}else step(Math.round(n/STEP))};
// Ausklappbare Filterzeilen: zugeklappt zeigt die Zeile die gewählten Filter als Kurztext
function foldSum(d){const t=[...d.querySelectorAll('.fbody [aria-pressed=true]')].filter(b=>{const h=b.closest('.hide');return!h||!d.contains(h)}).map(b=>{const sp=b.querySelector('span');return(sp||b).textContent.replace(/\u00ad/g,'').replace(/\s+/g,' ').trim()}).filter(t=>t&&!/^(alle|egal|max\. 1 fehlt|läuft bald ab|läuft zuerst ab|ablauf|haltbarkeit)$/i.test(t));
  const el=d.querySelector('summary .fs');if(el)el.textContent=t.join(' · ');}
$$('details.fold').forEach(d=>{foldSum(d);new MutationObserver(()=>foldSum(d)).observe(d.querySelector('.fbody'),{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']})});
// Beim Runterscrollen einziehen, beim Hochscrollen (oder ganz oben) wieder zeigen; Tippen auf den Rest holt es zurück
let lastY=scrollY,tuck=false;
const setTuck=t=>{if(t)idleT();if(t===tuck)return;tuck=t;$('#dial').classList.toggle('tucked',t)};
// 2,5 Sekunden nichts gemacht (kein Scrollen, Tippen, Finger auf dem Bildschirm) -> das Rad kommt von selbst zurück
let idT=null,finger=false;
function idleT(){clearTimeout(idT);idT=setTimeout(()=>{if(!tuck)return;if(finger||/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName||'')){idleT();return}setTuck(false)},2500)}
addEventListener('touchstart',()=>{finger=true;if(tuck)idleT()},{passive:true});
for(const ev of['touchend','touchcancel'])addEventListener(ev,e=>{finger=e.touches.length>0;if(tuck)idleT()},{passive:true});
addEventListener('scroll',()=>{if(tuck)idleT()},{passive:true});
addEventListener('scroll',()=>{const y=scrollY,dy=y-lastY;if(Math.abs(dy)<6)return;lastY=y;
  if(!$('#bub').classList.contains('hide'))return;setTuck(dy>0&&y>40)},{passive:true});
document.addEventListener('kk-view',()=>{lastY=scrollY;setTuck(false)});
$('#dial').addEventListener('click',e=>{if(tuck){e.stopImmediatePropagation();setTuck(false)}},true);
$('#dial').classList.add('noanim');placeDial();renderSub();requestAnimationFrame(()=>requestAnimationFrame(()=>$('#dial').classList.remove('noanim')));
// Zurück (Samsung-Zurücktaste / Wischgeste): erst Fenster schließen, dann zur ersten Unterseite des Bereichs, dann zu „Rezepte“, dann App in den Hintergrund
function goBack(){
  if(!$('#scan').classList.contains('hide')){scnEnd();return true}
  if(!$('#dlg').classList.contains('hide')){closeD();return true}
  if(bonVis()){bonClose();return true}
  if(closeBub())return true;
  if(closeSw())return true;
  const cur=$$('main>section').find(s=>!s.classList.contains('hide'));
  const v=cur?cur.id.slice(2):'rez',up=v==='aus'&&ausFrom||PARENT[v]||(SECS[secOf(v)]||SECS[0]).subs[0][0];
  if(v!==up){show(up);return true}
  if(v!=='rez'){show('rez');return true}
  return false}
if(APP)APP.addListener('backButton',()=>{if(!goBack())Promise.resolve().then(()=>APP.minimizeApp()).catch(()=>APP.exitApp())});
document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()});
function renderStat(){const c=counts(),n=c.stRed+c.stOrange,soon=c.expRed+c.expOrange;
  $$('.di').forEach(el=>{if(SECS[+el.dataset.k%NSEC].id!=='vor')return;let bd=el.querySelector('.badge');if(!soon){if(bd)bd.remove();return}
    if(!bd){bd=document.createElement('span');bd.className='badge';el.appendChild(bd)}// gleiche Farben wie im Vorrat: rot = bis morgen oder abgelaufen, orange = in 2–3 Tagen
    bd.classList.toggle('ora',!c.expRed);bd.textContent=soon;el.setAttribute('aria-label','Vorrat – '+soon+(soon===1?' läuft':' laufen')+' bald ab'+(c.expRed?', davon '+c.expRed+' dringend':''))});
  $('#stat').innerHTML=`<button class="hs red" data-go="chk"><i></i>${c.expRed} läuft ab</button><button class="hs orange" data-go="chk"><i></i>${c.expOrange} bald</button>`
    +(n?`<button class="hs cart" data-go="chk">${icon('cart','sm')}${n} kaufen</button>`:'')+`<button class="hs green" data-go="chk"><i></i>${c.green} ok</button>`}
$('#stat').onclick=e=>{if(e.target.closest('[data-go]'))show('chk')};
// ================= Erweiterungen =================
// Top-Rezept nach Nährwert-Lücken, Kochmodus, Reste, Weggeworfen-Statistik,
// Preise vom Kassenbon, Woche & Ziele, Suche über alles. Nutzt die globalen Daten und Helfer aus app.js.

// ================= Nährwert-Lücken der Woche → Top-Rezept =================
// Vergleicht die eingetragenen Tage der letzten 7 Tage (ohne heute, sonst heute) mit dem Tagesziel der aktiven Person.
function weekGap(){
  const u=curU();if(!u)return null;const G=goals(u);
  let days=[...Array(7)].map((_,i)=>shiftD(today(),-(i+1))).filter(d=>dayL(u.id,d).length);
  if(!days.length&&dayL(u.id,today()).length)days=[today()];
  if(!days.length)return null;
  const n=NZERO();for(const d of days)nAdd(n,daySum(u.id,d).n);
  const cand=[['p','Eiweiß',G.p,'g'],['fib','Ballaststoffe',G.fib,'g'],['vitc','Vitamin C',G.ref.vitc,'mg'],['fe','Eisen',G.ref.fe,'mg'],['ca','Calcium',G.ref.ca,'mg']]
    .map(([k,name,goal,unit])=>({k,name,unit,goal,ratio:n[NI[k]]/(goal*days.length)}));
  // Zuerst Eiweiß und Ballaststoffe; Vitamine/Mineralstoffe nur, wenn die Einträge überhaupt Werte dafür haben
  const macro=cand.slice(0,2).filter(c=>c.ratio<0.8).sort((a,b)=>a.ratio-b.ratio)[0];
  const micro=cand.slice(2).filter(c=>c.ratio>0.02&&c.ratio<0.6).sort((a,b)=>a.ratio-b.ratio)[0];
  const low=macro||micro||null;
  return{u,days:days.length,low,all:cand}}
function topRank(all){
  if(!all||!all.length)return[];
  const gap=weekGap(),ok=all.filter(e=>e.miss.length===0&&e.low.length===0&&!e.old);
  const so=new Set(ok);
  const per=e=>{const n=nOfRecipe(e.r,1);return gap&&gap.low?n[NI[gap.low.k]]:0};
  const sc=e=>e.score+(gap&&gap.low?per(e)/gap.low.goal*220:0)+dayAdj(e)+tasteOf(e.r);
  const S=new Map(all.map(e=>[e,sc(e)])),o=L=>L.sort((a,b)=>S.get(b)-S.get(a));
  const re=all.filter(e=>!so.has(e)&&e.miss.length<=1);
  return[...o(ok),...o(re.filter(e=>!e.old)),...o(re.filter(e=>e.old)),...o(all.filter(e=>e.miss.length>1)).sort((a,b)=>a.miss.length-b.miss.length)]}   // kaum Vorrat: was am wenigsten Einkauf braucht
// Drei Empfehlungen, möglichst verschieden: Hauptzutat ist die erste Zutat, dazu Fleisch und Fisch
const topKey=r=>mainIngs(r).filter((x,i)=>!i||K[x]&&TOPCAT.has(K[x].cat)),TOPCAT=new Set(['fleisch','fisch']);
// 2 = gleiche Hauptzutat, 1 = die Hauptzutat des einen steckt auch im anderen, 0 = verschieden
const topSame=(a,b)=>{const x=topKey(a.r),y=topKey(b.r),m=mainIngs(a.r),n=mainIngs(b.r);return x.some(i=>y.includes(i))?2:x.some(i=>n.includes(i))||y.some(i=>m.includes(i))?1:0};
// Andere Hauptzutat als „have“ zuerst; Abgelaufenes nur, wenn sonst nichts da ist
const topVar=(L,have)=>{const g=e=>(e.old?9:0)+have.reduce((s,h)=>s+topSame(h,e),0);return[...L].sort((a,b)=>g(a)-g(b))};
// Einmal gewählt, bleiben sie den Tag über stehen, auch nach Wischen und Neustart, solange Vorrat und Filter gleich sind
let topD=load('kk-top',null);
function topThree(L,every,k){const E=new Map(every.map(e=>[e.r.id,e])),t=today();if(!topD||topD.d!==t||!topD.m)topD={d:t,m:{}};
  let h=0;for(const c of JSON.stringify([k,fMiss,fStar,fProt,fWho,fDiets,fBase,fTime,fGF,[...noSet().ids],noSet().txt,items.map(i=>[i.ing,i.amt,i.unit,i.exp,i.var,i.cookOk])]))h=h*31+c.charCodeAt(0)|0;
  const T=(topD.m[h]||[]).filter(id=>E.has(id)&&!isSkip(id)).map(id=>E.get(id));
  while(T.length<3){const e=topVar(L.filter(e=>!T.includes(e)),T)[0];
    if(!e||T.length&&(e.old||T.filter(x=>topSame(x,e)>1).length>1))break; // nie dreimal dasselbe, dann lieber weniger
    T.push(e)}
  const ids=T.map(e=>e.r.id);ids.k=h;return ids}
function topKeep(){if(!slots||!slP)return;const v=slots.filter(s=>s.t).map(slId),m={...topD.m};if(String(m[slP.topK])===String(v))return;
  delete m[slP.topK];const k=Object.keys(m);if(k.length>11)delete m[k[0]];m[slP.topK]=v;topD={d:today(),m};store('kk-top',topD)}
function topCard(best){
  const gap=weekGap(),per=e=>{const n=nOfRecipe(e.r,1);return gap&&gap.low?n[NI[gap.low.k]]:0};
  const urgent=items.filter(i=>best.r.ings.some(x=>src(x.id).id===i.ing)&&left(i.exp)<=3&&left(i.exp)>=0).map(i=>i.name);
  const why=[];
  if(gap&&gap.low){const v=per(best);why.push(`+${fmtN(v)} ${gap.low.unit} ${gap.low.name}, fehlt dir diese Woche`)}
  if(urgent.length)why.push('verbraucht '+urgent.slice(0,3).join(', '));
  if(!why.length)why.push(missN(best)>1?missN(best)+' fehlen':missN(best)||best.old?'fast alles da':'alles da');
  return`<div class="rw" data-r="${best.r.id}"><button class="rc top" data-r="${best.r.id}"><div class="rch">${hTit(best.r.name)}</div>
    <div class="topwhy">${esc(why.join(' · '))}</div>
    <div class="meta">${icon('clock','sm')} ${best.r.min} Min. <span>·</span> ${best.kcal} kcal <span>·</span> ${best.p} g Eiweiß</div><div class="meta m2">${rpTag(best.r).replace(' <span>·</span> ','')}${cardDiet(best.r)}${rateTag(best.r.id)}</div><div class="ings">${cardIngs(best.r)}</div></button>${savBtn(best.r.id)}${pinBtn(best.r.id)}</div>`}

// ================= Reste =================
const isRest=i=>!!i.rest;
function restHtml(){
  const L=items.filter(isRest).sort((a,b)=>left(a.exp)-left(b.exp));if(!L.length)return'';
  return`<div class="rest"><div class="toplb">Reste zuerst</div>${L.map(i=>`<div class="restr"><span><b>${esc(i.rest.name)}</b><small>${fmtAmt(i.amt,'Portion')} · ${leftTxt(left(i.exp))}</small></span>
    <button class="sec mini" data-rest="${i.id}">Gegessen</button></div>`).join('')}</div>`}
function onRest(e){const b=e.target.closest('[data-rest]');if(!b)return false;
  const i=items.find(x=>x.id===b.dataset.rest);if(!i)return true;
  const eat=L=>{const undo=snapLog(),sum=L.reduce((a,x)=>a+x[1],0)||1;
    if(i.rest.n)for(const[u,p]of L){const d0=hDate;hDate=today();addEntry(u,{kind:'recipe',name:i.rest.name+' (Rest)',desc:fmtAmt(p,'Portion'),amt:p,rid:i.rest.rid,n:i.rest.n.map(v=>v==null?v:v*p)});hDate=d0}
    i.amt=Math.round((i.amt-sum)*100)/100;if(i.amt<=0.01)items=items.filter(x=>x!==i);
    save();renderAll();toast((L.length?'Eingetragen für '+L.map(x=>users.find(u=>u.id===x[0]).name).join(' und '):'Rest gegessen')+(i.amt>0.01?` · noch ${fmtAmt(i.amt,'Portion')}`:' · alles weg'),undo)};
  if(users.length<2){eat(users.length?[[users[0].id,Math.min(1,i.amt)]]:[]);return true}
  const me=(curU()||{}).id;
  openD(`<h2>Wer hat gegessen?</h2><p class="note">${esc(i.rest.name)} · ${fmtAmt(i.amt,'Portion')} da</p>
  <div class="ehs">${users.map(x=>`<label class="eh"><input type="checkbox" data-ru="${x.id}" ${x.id===me||i.amt>=users.length?'checked':''}> <span>${esc(x.name)}</span><input type="number" inputmode="decimal" step="0.5" min="0.5" value="${String(Math.min(1,i.amt))}" data-rp="${x.id}" aria-label="Portionen"> <span class="mute">Port.</span></label>`).join('')}</div>
  <div class="row"><button class="pri" id="reOk">Eintragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  $('#reOk').onclick=()=>{const L=$$('[data-ru]').filter(b=>b.checked).map(b=>[b.dataset.ru,pNum($(`[data-rp="${b.dataset.ru}"]`).value)||1]),sum=L.reduce((a,x)=>a+x[1],0);
    if(!L.length){toast('Niemand ausgewählt');return}if(sum>i.amt+.01){toast(`Es sind nur noch ${fmtAmt(i.amt,'Portion')} da`);return}closeD();eat(L)};
  return true}

// Nach dem Kochen: wer hat gegessen, und bleiben Reste übrig?
function finishDlg(r,P,per=nOfRecipe(r,1)){
  const me=(curU()||{}).id;cooked(r.id);renderRez();
  openD(`<h2>Guten Appetit!</h2><p class="note">${esc(r.name)} · ${P} Portion${P>1?'en':''} gekocht</p>
  <div class="lbl">Wie hat es geschmeckt?</div>${starRow(r.id)}
  ${users.length?`<div class="lbl">Wer hat gegessen?</div><div class="ehs">${users.map(x=>`<label class="eh"><input type="checkbox" data-fu="${x.id}" ${x.id===me?'checked':''}> <span>${esc(x.name)}</span><input type="number" inputmode="decimal" step="0.5" min="0.5" value="1" data-fp="${x.id}" aria-label="Portionen"> <span class="mute">Port.</span></label>`).join('')}</div>`:''}
  <div class="lbl">Reste übrig?</div>
  <div class="stepper">${icon('kuehl')}<button class="sec" id="frM" aria-label="weniger">−</button><b id="frN">0</b><button class="sec" id="frP" aria-label="mehr">+</button><span>Portionen in den Kühlschrank (3 Tage haltbar)</span></div>
  <div class="row"><button class="pri" id="frOk">Speichern</button><button class="sec" data-close>Überspringen</button></div>`);
  let rest=0;const eaten=()=>$$('[data-fu]').filter(b=>b.checked).reduce((a,b)=>a+(pNum($(`[data-fp="${b.dataset.fu}"]`).value)||0),0);
  const setR=v=>{rest=Math.max(0,Math.min(20,Math.round(v*2)/2));$('#frN').textContent=String(rest).replace('.',',')};
  setR(Math.max(0,P-(users.length?eaten():P)));
  $('#dlgIn').oninput=()=>setR(Math.max(0,P-eaten()));
  $('#frM').onclick=()=>setR(rest-1);$('#frP').onclick=()=>setR(rest+1);
  $('#frOk').onclick=()=>{const undo=snapLog();let c=0;
    for(const b of $$('[data-fu]'))if(b.checked){const p=pNum($(`[data-fp="${b.dataset.fu}"]`).value)||1;const d0=hDate;hDate=today();
      addEntry(b.dataset.fu,{kind:'recipe',name:r.name,desc:String(p).replace('.',',')+' Portion(en)',amt:p,rid:r.id,n:per.map(v=>v*p)});hDate=d0;c++}
    if(rest>0)items.push({id:uid(),name:'Reste: '+r.name,ing:null,loc:'kuehl',amt:rest,amt0:rest,unit:'Portion',exp:addDays(3),added:today(),von:'rest',rest:{rid:r.id,name:r.name,n:per}});
    save();saveH();closeD();renderAll();toast([c?`Für ${c} ${c===1?'Person':'Personen'} eingetragen`:'',rest?`${String(rest).replace('.',',')} Portion${rest>1?'en':''} Reste im Kühlschrank`:''].filter(Boolean).join(' · ')||'Gespeichert',undo)}}

// ================= Kochmodus =================
let ckm=null;
// Je Schritt: Mengen der Zutaten, die hier zum ersten Mal vorkommen, und kurze Erklärungen aus kochhilfe.js
// Flüssigkeits-, Löffel- und Grammangaben im Text auf die gewählten Portionen umrechnen („800 ml Brühe“ für 2 -> 1,6 l für 4)
const scaleTxt=(s,f)=>Math.abs(f-1)<.01?s:String(s).replace(/(\d+(?:,\d+)?)\s(ml|l|g|EL|TL)(?![a-zäöüß])/g,(m,a,u)=>{const v=+a.replace(',','.')*f;
  return u==='ml'||u==='g'||u==='l'?fmtAmt(u==='l'?Math.round(v*100)*10:v<50?Math.round(v):Math.round(v/10)*10,u==='l'?'ml':u):(Math.max(.5,Math.round(v*2)/2)+' '+u).replace('.5',',5')});
// Zutat so, wie man sie in der Küche sagt: „1½ Zwiebeln“, „2 Zehen Knoblauch“, „270 g Passierte Tomaten“. Gibt [Menge, Name, Gramm-Zusatz]
const KN={gouda:'Käse',speck:'Speck',sojasauce:'Sojasauce',bohnen:'Grüne Bohnen',wraps:'Wraps',trockenobst:'Nüsse',mais:'Mais',pommes:'Pommes',pizza:'Pizza',parmesan:'Parmesan',camembert:'Camembert',chips:'Chips',dips:'Dip',oliven:'Oliven',honig:'Honig',marmelade:'Marmelade',muesli:'Müsli',sellerie:'Sellerie',
  radieschen:'Radieschen',orange:'Orangen',couscous:'Couscous',pflanzendrink:'Haferdrink',ketchup:'Ketchup',mayo:'Mayo',pudding:'Pudding',baguette:'Baguette',obstkonserve:'Kompott',steinobst:'Steinobst',croissant:'Croissant',kekse:'Kekse',saft:'Saft',bier:'Bier',wein:'Wein',algen:'Nori',fleischersatz:'Fleischersatz',paniermehl:'Paniermehl',zucker:'Zucker',polenta:'Polenta',chili:'Chili',salat:'Salat',linsen:'Rote Linsen'};
const KSTK={eier:['Ei','Eier'],zwiebel:['Zwiebel','Zwiebeln'],paprika:['Paprika','Paprika'],gurke:['Gurke','Gurken'],zucchini:['Zucchini','Zucchini'],apfel:['Apfel','Äpfel'],banane:['Banane','Bananen'],avocado:['Avocado','Avocados'],zitrone:['Zitrone','Zitronen'],brokkoli:['Brokkoli','Brokkoli'],lauch:['Stange Lauch','Stangen Lauch'],mozzarella:['Kugel Mozzarella','Kugeln Mozzarella']};
// Sammelzutaten heißen wie im Rezepttext (Lachs, Thunfisch, Erbsen, Apfelmus …)
const KTXT={fisch:['Seelachs','Kabeljau','Matjes','Zander','Sardinen'],lachs:['Räucherlachs'],kohl:['Weißkohl','Wirsing','Chinakohl','Grünkohl'],tkgemuese:['Edamame'],couscous:['Bulgur'],radieschen:['Rote Bete'],trockenobst:['Walnüsse','Rosinen','Chiasamen'],nudeln:['Spaghetti','Lasagneplatten','Cannelloni','Reisnudeln','Spätzle'],pommes:['Kroketten'],wuerstchen:['Currywurst'],schwein:['Schnitzel']};
function kitch(x,f,r){const S=src(x.id,r),id=S.id||x.id,same=id===x.id,g=gx(x,f);
  const hay=(r?r.name+' '+r.steps.join(' '):'').toLowerCase(),alt=same&&!x.from&&r&&(KTXT[id]||[]).find(w=>w!=='Currywurst'&&hay.includes(w.toLowerCase()));
  if(x.q&&!x.no&&!x.from)return[qLab(qS(x,f),x.q.unit).replace(' Stück',''),x.n||KN[id]||shortN(id),''];
  const gr=v=>fmtAmt(v>=100?Math.round(v/10)*10:v>=20?Math.round(v/5)*5:Math.max(1,Math.round(v)),K[id].unit==='l'?'ml':'g');
  if(id==='knoblauch'){const n=Math.max(1,Math.round(g/5));return[String(n),(n>1?'Zehen':'Zehe')+' Knoblauch','']}
  if(KSTK[id]){const n=id==='eier'?Math.max(1,Math.round(g/pw(id))):Math.max(.5,Math.round(g/pw(id)*2)/2);return[fmtAmt(n,'Stk').replace(/ Stk$/,''),KSTK[id][n>1?1:0],gr(g)]}
  return[gr(g),alt||KN[id]||shortN(id),'']}
const kitLi=(x,f,r,extra)=>{const[a,n,z]=kitch(x,f,r);return`<li><b>${esc(a)}</b><span>${esc(n)}${z?` <small>${esc(z)}</small>`:''}${gfTxt(x)}${extra||''}</span></li>`};
const kitX=(x,f)=>`<li><b>${esc(qLab(qS(x,f),x.q.unit).replace(' Stück',''))}</b><span>${esc(x.n)}</span></li>`;
// Vorbereiten steht vor dem Garen
const KH_PREP=new Set(['zwiebel','tomate','roeschen','avocado','kuerbis','suess','aushoehlen','zucchinihohl','dose','ausdruecken']);
function cookHelp(r,P){
  const f=P/r.srv,T=r.steps.map(s=>norm(s).replace(/\b(min|ca|mind|std)\./g,'$1').replace(/tomatenmark/g,'mark').replace(/[^a-z0-9. ]/g,' ').replace(/\s+/g,' ').trim()),used=new Set(),done=new Set();
  const ing=r.ings.filter(x=>!x.opt||src(x.id).g>0),gOf=id=>{const x=ing.find(y=>y.id===id);return x?gx(x,f):0};
  const words=x=>[...new Set([x.id,x.from,x.no].filter(Boolean).flatMap(id=>[...noStems(id),...(KOCHWORT[id]||[])]).concat(x.n?nq(x.n).split(' ').filter(w=>w.length>=4):[]))];
  const label=x=>kitLi(x,f,r,x.opt?' <small>optional</small>':'');
  const out=T.map((t,i)=>{const am=[];
    const allg=/\bgemuese\b/.test(t)?'gemuese':/\bobst\b/.test(t)?'obst':'';
    for(const x of ing)if(!used.has(x)){const w=words(x);if(allg&&catOf(x.id)===allg&&(!['knoblauch','kartoffel','kraeuter','ingwer','zitrone'].includes(x.id)||!T.some(y=>noWord(y,w)))){used.add(x);am.push(label(x));continue}if(x.id==='passiert'&&!ing.some(y=>y.id==='tomate'))w.push('tomaten');if(noWord(t,w)){used.add(x);am.push(label(x))}}
    for(const x of r.extra||[])if(!used.has(x)&&noWord(t,nq(x.n).split(' ').filter(w=>w.length>=4))){used.add(x);am.push(kitX(x,f))}
    const c={t,g:gOf,has:id=>ing.some(x=>x.id===id),name:r.name},tip=[];
    for(const[k,re,txt,no]of KOCHHILFE){if(tip.length>=3)break;if(done.has(k)||!re.test(t)||(no&&no.test(t)))continue;done.add(k);tip.push([KH_PREP.has(k)?0:1,typeof txt==='function'?txt(c):txt])}
    // Mengenangabe aus „Außerdem“ (z. B. 300 ml Brühe), wenn sie im Schritt selbst fehlt
    const br=/\bbruehe\b/.test(t)&&!/\d (ml|l)\b/.test(t)&&!used.has('br')&&(r.staples||'').match(/\d+(?:,\d+)?\s(?:ml|l) [^,]*[Bb]rühe/);if(br){used.add('br');am.push(scaleTxt(br[0],f).replace(/^([\d,]+ m?l) (.*)$/,(m,a,n)=>`<li><b>${esc(a)}</b><span>${esc(n)}</span></li>`))}
    return{am,tip:tip.sort((a,b)=>a[0]-b[0]).map(x=>x[1])}});
  // Reis oder Nudeln stehen nur beim Servieren: rechtzeitig daran erinnern
  for(const[id,w]of[['reis','reis'],['nudeln','nudeln']]){if(!ing.some(x=>x.id===id))continue;const i=T.findIndex(t=>new RegExp('\\b'+w).test(t));
    if(i>0&&/servieren|gekocht/.test(T[i])&&!T.some(t=>new RegExp(w+'[^.]*(kochen|mitroest|garen)|'+w+' dazugeben').test(t))){const m=T[i].match(/(\d+) min/),k=m&&+m[1]>=10?i:Math.max(0,i-1),h=KOCHHILFE.find(h=>h[0]===id);
      out[k].tip.unshift(`Jetzt nebenbei ${id==='reis'?'den Reis':'die Nudeln'} aufsetzen. ${h[2]({t:'',g:gOf})}`);out[k].tip=out[k].tip.slice(0,3);
      if(k!==i){const z=label(ing.find(x=>x.id===id)),j=out[i].am.indexOf(z);if(j>=0){out[i].am.splice(j,1);out[k].am.push(z)}}}}
  // was in keinem Schritt genannt wird
  out.rest=[...ing.filter(x=>!used.has(x)).map(label),...(r.extra||[]).filter(x=>!used.has(x)).map(x=>kitX(x,f))];
  out.st=used.has('br')?stSplit(r.staples).filter(p=>!/\d.*brühe/i.test(p)).join(', '):r.staples||'';
  return out}
function cookMode(r,P){
  const f=P/r.srv,steps=r.steps.map(s0=>{const ns=noStep(r,s0),s=scaleTxt(s0,f);return ns.length?`${s} (${ns.join('; ')})`:s});
  // Alle Zutaten in der Reihenfolge der Schritte, der aktuelle ist hervorgehoben
  const ingAll=(help,cur)=>help.map((h,i)=>h.am.length?`<li class="kih${i===cur?' now':''}">Schritt ${i+1}</li>${h.am.join('')}`:'').join('')
    +(help.rest.length||help.st?`<li class="kih">Außerdem</li>${help.rest.join('')}${help.st?`<li class="kst"><span>${esc(scaleTxt(help.st,f))}</span></li>`:''}`:'');
  let el=$('#ckm');if(!el){el=document.createElement('div');el.id='ckm';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el)}
  ckm={r,P,i:0,steps,timers:{},lock:null};const help=cookHelp(r,P);
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>{if(ckm)ckm.lock=l;else l.release()}).catch(()=>{})}catch(e){}
  const draw=()=>{const i=ckm.i,all=ckm.all===i,s=steps[i],h=help[i],last=i===steps.length-1;
    const mins=[...new Set([...s.matchAll(/(\d+)(?:\s*[–-]\s*(\d+))?\s*(Min|Minuten|Std|Stunde)/gi)].map(m=>(+(m[2]||m[1]))*(/st/i.test(m[3])?60:1)))].slice(0,3);
    el.innerHTML=`<div class="ckh"><button class="gear" id="ckX" aria-label="Kochmodus beenden">${icon('x')}</button><div><b>${esc(r.name)}</b><small>${P} Portion${P>1?'en':''}</small></div></div>
      <div class="ckbar"><i style="width:${(i+1)/steps.length*100}%"></i></div>
      <div class="ckn">Schritt ${i+1} von ${steps.length}</div>
      <div class="ckb"><div class="kitc"><div class="kitt" role="tablist" aria-label="Zutaten"><button role="tab" data-kz="0" aria-selected="${!all}">Für diesen Schritt</button><button role="tab" data-kz="1" aria-selected="${all}">Alle Zutaten</button></div>
        ${all?`<ul class="kit">${ingAll(help,i)}</ul>`:h.am.length?`<ul class="kit">${h.am.join('')}</ul>`:'<p class="kit0">Nichts Neues</p>'}</div>
      <div class="cks">${esc(s)}</div>
      ${h.tip.length?`<ul class="ckh2">${h.tip.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div>
      ${mins.length?`<div class="cktm">${mins.map(m=>`<button class="sec" data-tm="${m}">${icon('clock','sm')} ${m} Min. Timer</button>`).join('')}</div>`:''}
      <div id="ckRun"></div>
      <div class="ckf"><button class="sec" id="ckB" ${i?'':'disabled'}>‹ Zurück</button><button class="pri" id="ckN">${last?'Fertig ✓':'Weiter ›'}</button></div>`;
    drawT();
    $('#ckX').onclick=()=>endCook(false);$('#ckB').onclick=()=>{ckm.i=Math.max(0,i-1);draw()};
    $('#ckN').onclick=()=>{if(last)endCook(true);else{ckm.i++;draw()}};
    el.querySelectorAll('[data-kz]').forEach(b=>b.onclick=()=>{ckm.all=b.dataset.kz==='1'?i:null;draw()});
    el.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>{const m=+b.dataset.tm,k='t'+Date.now();ckm.timers[k]={label:m+' Min.',end:Date.now()+m*60000};drawT()})};
  el.classList.remove('hide');draw();
  ckm.iv=setInterval(drawT,1000);
}
function drawT(){if(!ckm)return;const box=$('#ckRun');if(!box)return;const now=Date.now();
  box.innerHTML=Object.entries(ckm.timers).map(([k,t])=>{const s=Math.max(0,Math.round((t.end-now)/1000));
    if(s===0&&!t.rang){t.rang=true;ring()}
    return`<div class="ckt ${s===0?'done':''}"><span>${icon('clock','sm')} ${t.label}</span><b>${s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'fertig!'}</b><button class="sec mini" data-tx="${k}" aria-label="Timer entfernen">${icon('x','sm')}</button></div>`}).join('');
  box.querySelectorAll('[data-tx]').forEach(b=>b.onclick=()=>{delete ckm.timers[b.dataset.tx];drawT()})}
function ring(){try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}
  try{const a=new (window.AudioContext||window.webkitAudioContext)();[0,.35,.7].forEach(t=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=880;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.25,a.currentTime+t);o.start(a.currentTime+t);o.stop(a.currentTime+t+.25)})}catch(e){}
  toast('Timer abgelaufen')}
function endCook(done){if(!ckm)return;const{r,P}=ckm;clearInterval(ckm.iv);try{ckm.lock&&ckm.lock.release()}catch(e){}ckm=null;
  $('#ckm').classList.add('hide');if(done)cookDlg(r,P,per=>finishDlg(r,P,per))}

// ================= Weggeworfen-Statistik =================
let waste=load('kk-waste',[]);
const saveW=()=>{store('kk-waste',waste);if(typeof autoBackup==='function')autoBackup()};
function wasteEur(i){if(i.price!=null&&i.amt0>0)return i.price*(i.amt/i.amt0);const lp=lastPrice(i.ing||nameKey(i.name));if(!lp)return null;
  const g=lp.amt&&lp.unit?lp.amt*unitG(lp.unit,i.ing):null,gi=i.amt*unitG(i.unit,i.ing);return g&&gi&&i.ing?lp.eur*Math.min(3,gi/g):lp.eur*(i.amt0>0?i.amt/i.amt0:1)}
// pre: läuft beim Austragen mit (z. B. „Immer im Haus“); back: „Abbrechen“ führt zurück ins Artikel-Fenster
function goneDlg(i,pre,back){
  const exp=left(i.exp)<0;
  openD(`<h2>${esc(i.name)} austragen</h2><p class="note">Wo ist es gelandet?</p>
  <div class="gone"><button class="sec" id="gEat">${icon('check')}<b>Aufgebraucht</b><small>gegessen oder verkocht</small></button>
  <button class="sec ${exp?'pref':''}" id="gWaste">${icon('trash')}<b>Weggeworfen</b><small>${exp?'war abgelaufen':'schlecht geworden'}</small></button></div>
  <div class="row"><button class="sec" ${back?'id="gBack"':'data-close'}>Abbrechen</button></div>`);
  if(back)$('#gBack').onclick=back;
  const go=w=>{const undo=snapshot(),w0=waste.slice();if(pre)pre();items=items.filter(x=>x.id!==i.id);
    if(w){const e=wasteEur(i);waste.push({d:today(),name:i.name,ing:i.ing||null,amt:i.amt,unit:i.unit,part:i.amt0>0?Math.round(i.amt/i.amt0*100)/100:null,eur:e!=null?Math.round(e*100)/100:null,expired:exp});if(waste.length>2000)waste=waste.slice(-2000);saveW()}
    save();closeD();renderAll();toast(i.name+(w?' als weggeworfen erfasst':' ausgetragen'),()=>{undo();waste=w0;saveW();renderAll()})};
  $('#gEat').onclick=()=>go(false);$('#gWaste').onclick=()=>go(true)}
// Check: nur eine Zahlenzeile, die Einzelheiten stehen in der Monatsübersicht
function renderWaste(){const box=$('#wasteBox');if(!box)return;
  const L=waste.filter(w=>w.d.slice(0,7)===today().slice(0,7)),e=L.reduce((a,w)=>a+(w.eur||0),0);
  box.innerHTML=`<button class="wline" id="wasteGo">${icon('trash')}<span>Weggeworfen <small>${pd(today()).toLocaleDateString('de-DE',{month:'long'})}</small></span><b>${L.length}×${e>0?' · '+eur(e):''}</b>${icon('chev','sm')}</button>`;
  $('#wasteGo').onclick=()=>{show('aus');ausFrom='chk'}}
// Einzelheiten zu Weggeworfenem als HTML (ohne eigene Handler: Aufklappen macht <details>). m: Monat JJJJ-MM, sonst der laufende
function wasteDetails(m){m=m||today().slice(0,7);
  const pm=shiftD(m+'-01',-1).slice(0,7);
  const cur=waste.filter(w=>w.d.slice(0,7)===m),prev=waste.filter(w=>w.d.slice(0,7)===pm);
  const sum=L=>L.reduce((a,w)=>a+(w.eur||0),0),known=L=>L.filter(w=>w.eur!=null).length;
  const top={};for(const w of waste.filter(w=>w.d>=addDays(-90))){const k=w.ing?K[w.ing].name:w.name;top[k]=(top[k]||0)+1}
  const topL=Object.entries(top).sort((a,b)=>b[1]-a[1]).slice(0,3);
  const mon=pd(m+'-01').toLocaleDateString('de-DE',{month:'long'});
  // Diesen Monat nach Produkt zusammengefasst, und Hinweise für alles, was wiederholt im Müll landet
  const byP={};for(const w of cur){const k=w.ing&&K[w.ing]?K[w.ing].name:w.name;const r=byP[k]=byP[k]||{n:0,e:0,k:0};r.n++;if(w.eur!=null){r.e+=w.eur;r.k++}}
  const curL=Object.entries(byP).sort((a,b)=>b[1].n-a[1].n||b[1].e-a[1].e);
  const hints=wasteHints();
  return`<h3>Weggeworfen</h3><div class="wcard">${curL.length?`<p class="wsum">Im ${esc(mon)}: ${curL.slice(0,4).map(([n,r])=>`<b>${r.n}× ${esc(n)}</b>${r.k?' ≈ '+eur(r.e):''}`).join(', ')}${curL.length>4?' …':''}</p>`:''}
    ${hints.length?`<div class="whints">${hints.map(h=>`<p>💡 ${h}</p>`).join('')}</div>`:''}
    <div class="wnum"><div><b>${cur.length}</b><span>${cur.length===1?'Sache':'Sachen'} im ${esc(mon)}</span></div><div><b>${known(cur)?eur(sum(cur)):'–'}</b><span>${known(cur)<cur.length&&known(cur)?'mind. ':''}Wert</span></div>
    <div><b>${prev.length}</b><span>im Vormonat${known(prev)?' · '+eur(sum(prev)):''}</span></div></div>
    ${waste.length?`${topL.length?`<p class="note">Am häufigsten (90 Tage): ${topL.map(([n,c])=>esc(n)+' '+c+'×').join(', ')}</p>`:''}
    <details class="wl"><summary>Zuletzt weggeworfen</summary>${waste.slice(-8).reverse().map(w=>`<div class="wr"><span>${esc(w.name)}<small>${dDE(w.d)}${w.expired?' · abgelaufen':''}</small></span><b>${w.eur!=null?eur(w.eur):''}</b></div>`).join('')}</details>`
    :'<p class="note">Noch nichts weggeworfen.</p>'}
    <p class="note">Wert laut Kassenbons</p></div>`}

// ================= Ausgaben (Monatsübersicht aus den Kassenbons) =================
let spend=load('kk-spend',[]);const saveSp=()=>store('kk-spend',spend);
const SPG=[['obst','Obst & Gemüse',['obst','gemuese']],['fleisch','Fleisch, Wurst & Fisch',['fleisch','fisch']],['milch','Milch, Käse & Eier',['milch','kaese']],
  ['brot','Brot & Backwaren',['backwaren']],['vorrat','Vorrat & Fertiges',['trocken','konserven','saucen','feinkost','aufstrich','tk']],['suess','Süßes & Snacks',['suess']],
  ['getraenke','Getränke',['getraenke']],['nonfood','Drogerie & Haushalt',['nonfood']],['rest','Pfand & Sonstiges',[]]];
const spGrp=ing=>{const c=catOf(ing);const g=c&&SPG.find(x=>x[2].includes(c));return g?g[0]:'rest'};
// Datum vom Bon lesen (TT.MM.JJ oder TT.MM.JJJJ), sonst heute
function bonDate(t){const now=today();for(const m of String(t).matchAll(/\b(\d{1,2})\. ?(\d{1,2})\. ?(\d{4}|\d{2})\b/g)){let y=+m[3];if(y<100)y+=2000;
    const d=`${y}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}`;if(+m[2]>=1&&+m[2]<=12&&+m[1]>=1&&+m[1]<=31&&d<=now&&d>=addDays(-400))return d}return now}
function bonTotal(t){const m=String(t).replace(/\s+/g,' ').match(/\b(summe|zu zahlen|gesamtbetrag|gesamt|total)\b\s*(\[\d+\])?\s*(eur|€)?\s*(\d{1,4},\d\d)/i);return m?parseFloat(m[4].replace(',','.')):null}
function recordSpend(lines,text,storeName){const cats={};let sum=0;
  if(!storeName){const m=String(text).match(/\b(netto|lidl|rewe|edeka|aldi|kaufland|penny|norma|globus|marktkauf|dm|rossmann)\b/i);if(m){storeName=m[1][0].toUpperCase()+m[1].slice(1).toLowerCase();if(storeName==='Rewe')storeName='REWE';if(storeName==='Dm')storeName='dm'}}
  for(const d of lines){if(d.price==null)continue;const g=spGrp(d.ing);cats[g]=Math.round(((cats[g]||0)+d.price)*100)/100;sum+=d.price}
  const tot=bonTotal(text),total=Math.round((tot!=null&&tot>=sum-0.01?tot:sum)*100)/100;if(!(total>0))return;
  if(tot!=null&&tot-sum>0.004)cats.rest=Math.round(((cats.rest||0)+tot-sum)*100)/100;
  const d=bonDate(text);if(spend.some(x=>x.d===d&&x.store===(storeName||'')&&Math.abs(x.total-total)<0.005))return;
  spend.push({id:uid(),d,store:storeName||'',total,cats,n:lines.filter(x=>x.price!=null).length});if(spend.length>1500)spend=spend.slice(-1500);saveSp()}
// Ältere Bons (vor dieser Funktion) grob aus den gespeicherten Preisen nachbilden – nur Lebensmittel, die übernommen wurden
if(!spend.length&&!load('kk-spend-bf',false)){try{const P=load('kk-prices',{}),G={};
  for(const k in P)for(const x of P[k]||[]){const key=x.d+'|'+(x.store||'');const r=G[key]=G[key]||{id:uid(),d:x.d,store:x.store||'',total:0,cats:{},n:0,est:true};
    const g=spGrp(K[k]?k:null);r.cats[g]=Math.round(((r.cats[g]||0)+(x.eur||0))*100)/100;r.total=Math.round((r.total+(x.eur||0))*100)/100;r.n++}
  spend=Object.values(G).filter(r=>r.total>0).sort((a,b)=>a.d<b.d?-1:1);saveSp()}catch(e){}store('kk-spend-bf',true)}
let ausM=today().slice(0,7);
// Summe des laufenden Monats für den Knopf „Ausgaben“ über der Liste
const monSum=()=>{const m=today().slice(0,7);return spend.reduce((a,x)=>x.d.slice(0,7)===m?a+x.total:a,0)};
document.addEventListener('click',e=>{if(e.target.closest('[data-mon]'))show('aus')});
function renderAus(){const el=$('#ausBody');if(!el)return;
  const mon=m=>pd(m+'-01').toLocaleDateString('de-DE',{month:'long',year:'numeric'}),shM=(m,n)=>{let y=+m.slice(0,4),mo=+m.slice(5,7)-1+n;y+=Math.floor(mo/12);mo=((mo%12)+12)%12;return y+'-'+String(mo+1).padStart(2,'0')};
  const inM=m=>spend.filter(x=>x.d.slice(0,7)===m),sum=L=>L.reduce((a,x)=>a+x.total,0);
  const L=inM(ausM).sort((a,b)=>a.d<b.d?1:-1),tot=sum(L),pv=sum(inM(shM(ausM,-1)));
  const cats={},stores={};for(const x of L){for(const g in x.cats)cats[g]=(cats[g]||0)+x.cats[g];const st=x.store||'ohne Laden';stores[st]=(stores[st]||0)+x.total}
  const CL=SPG.map(([k,n])=>[n,cats[k]||0]).filter(x=>x[1]>0.004).sort((a,b)=>b[1]-a[1]),mx=Math.max(...CL.map(x=>x[1]),1);
  const W=waste.filter(w=>w.d.slice(0,7)===ausM),wE=W.reduce((a,w)=>a+(w.eur||0),0);
  const six=[...Array(6)].map((_,i)=>shM(ausM,i-5)),sv=six.map(m=>sum(inM(m))),smx=Math.max(...sv,1);
  const pvEst=inM(shM(ausM,-1)).some(x=>x.est),diff=pv>0&&tot>0&&!pvEst?Math.round((tot/pv-1)*100):null,isNow=ausM===today().slice(0,7);
  el.innerHTML=`<button class="sec mini aback" id="ausB">‹ Zurück</button><div class="mnav"><button class="sec mini" id="ausP" aria-label="Vormonat">‹</button><b>${esc(mon(ausM))}</b><button class="sec mini" id="ausN" aria-label="Nächster Monat" ${isNow?'disabled':''}>›</button></div>
    <div class="wcard aus"><div class="wnum"><div><b>${eur(tot)}</b><span>${L.length} ${L.length===1?'Einkauf':'Einkäufe'}</span></div>
      <div><b>${pv>0?eur(pv):'–'}</b><span>Vormonat${diff!=null?`<br><b class="${diff>0?'t-red':'t-green'}" style="font-size:.85rem">${diff>0?'+':''}${diff} %</b>`:''}</span></div>
      <div><b>${wE>0?eur(wE):W.length?W.length+'×':'0 €'}</b><span>weggeworfen</span></div></div>
    ${CL.length?`<h3>Wofür</h3>${CL.map(([n,v])=>`<div class="sbar"><span>${esc(n)}</span><i style="width:${Math.max(3,v/mx*100)}%"></i><b>${eur(v)}</b></div>`).join('')}`:''}
    ${Object.keys(stores).length>1?`<h3>Wo</h3><p class="note">${Object.entries(stores).sort((a,b)=>b[1]-a[1]).map(([s,v])=>esc(s)+' '+eur(v)).join(' · ')}</p>`:''}
    <h3>Letzte 6 Monate</h3><div class="cols">${six.map((m,i)=>`<button class="col${m===ausM?' on':''}" data-m="${m}"><i style="height:${sv[i]?Math.max(4,sv[i]/smx*100):0}%"></i><small>${pd(m+'-01').toLocaleDateString('de-DE',{month:'short'}).replace('.','')}</small><span>${sv[i]?Math.round(sv[i])+' €':''}</span></button>`).join('')}</div>
    ${L.length?`<details class="wl"><summary>Einkäufe im ${esc(mon(ausM).split(' ')[0])}</summary>${L.map(x=>`<div class="wr"><span>${esc(x.store||'Einkauf')}<small>${dDE(x.d)}${x.n?' · '+x.n+' Artikel':''}${x.est?' · aus früheren Bons, nur Lebensmittel':''}</small></span><b>${eur(x.total)}</b><button class="x" data-del="${x.id}" aria-label="Einkauf löschen">${icon('trash')}</button></div>`).join('')}</details>`
      :`<p class="note">${spend.length?'In diesem Monat noch kein Kassenbon eingelesen.':'Noch keine Ausgaben. Lies unter „Liste“ einen Kassenbon ein – Summe, Datum und Laden werden übernommen.'}</p>`}
    <p class="note">Zählt eingelesene Kassenbons. Einkäufe ohne Bon fehlen.</p></div>${typeof wasteDetails==='function'?wasteDetails(ausM):''}`;
  $('#ausB').onclick=()=>show(ausFrom||'ein');$('#ausP').onclick=()=>{ausM=shM(ausM,-1);renderAus()};$('#ausN').onclick=()=>{if(!isNow){ausM=shM(ausM,1);renderAus()}};
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ausM=b.dataset.m;renderAus()});
  el.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const x=spend.find(y=>y.id===b.dataset.del);if(!x)return;const old=spend.slice();spend=spend.filter(y=>y!==x);saveSp();renderAus();
    toast(`Einkauf vom ${dDE(x.d)} gelöscht`,()=>{spend=old;saveSp();renderAus()})})}

function wasteHints(){const since=addDays(-60),W=waste.filter(w=>w.d>=since&&w.ing&&K[w.ing]&&!isNF(w.ing)),G={};
  for(const w of W)(G[w.ing]=G[w.ing]||[]).push(w);
  const out=[];for(const ing in G){const L=G[ing];if(L.length<2)continue;const nm=esc(K[ing].name),bought=hist.filter(h=>h.ing===ing&&h.d>=since).length;
    const exp=L.filter(w=>w.expired).length,parts=L.map(w=>w.part).filter(x=>x!=null),avg=parts.length?parts.reduce((a,b)=>a+b,0)/parts.length:null,e=L.reduce((a,w)=>a+(w.eur||0),0);
    const cat=catOf(ing),rate=bought?Math.min(1,L.length/bought):null;
    let tip=avg!=null&&avg<0.8&&avg>0?'wird oft nur angebrochen weggeworfen – lieber die kleinere Packung':
      cat==='backwaren'?'lieber einen Teil gleich einfrieren':cat==='obst'||cat==='gemuese'?'lieber öfter und dafür weniger kaufen':
      exp>=L.length/2?'läuft meist ab, bevor es weg ist – kleinere Packung oder seltener kaufen':'kauft ihr oft zu viel – lieber weniger auf einmal';
    out.push({s:L.length+(rate||0),t:`<b>${nm}</b>: ${L.length}× weggeworfen${bought?` (von ${bought}× gekauft)`:''} in 2 Monaten${e>0?' ≈ '+eur(e):''}. ${tip[0].toUpperCase()+tip.slice(1)}.`})}
  return out.sort((a,b)=>b.s-a.s).slice(0,3).map(x=>x.t)}
// ================= Preise vom Kassenbon =================
let prices=load('kk-prices',{});
const savePr=()=>store('kk-prices',prices);
function recordPrices(list,storeName){const d=today();
  for(const x of list){const k=x.ing||nameKey(cleanName(x.name));if(!k)continue;const qty=x.qty||1;
    (prices[k]=prices[k]||[]).push({d,eur:Math.round(x.price/qty*100)/100,amt:Math.round(x.amt/qty*1000)/1000,unit:x.unit,store:storeName||'',name:cleanName(x.name)});
    if(prices[k].length>12)prices[k]=prices[k].slice(-12)}
  priceVer++;rpCache.clear();savePr()}
// Euro je Gramm/ml: eigene Kassenbons der letzten 4 Monate (Median, also echte Preise aus deiner Gegend), sonst Richtpreis
function ppg(id){const L=(prices[id]||[]).filter(x=>x.d>=addDays(-120)&&x.eur>0&&x.amt>0&&x.unit);
  const v=L.map(x=>x.eur/Math.max(1,toG({amt:x.amt,unit:x.unit,ing:id}))).filter(x=>x>0&&x<1).sort((a,b)=>a-b);
  if(v.length)return{e:v[Math.floor(v.length/2)],own:true};
  const P=typeof PRICE!=='undefined'&&PRICE[id];if(!P)return{e:0.006,own:false,guess:true};
  return{e:P[1]==='Stk'?P[0]/Math.max(1,pw(id)):P[0]/1000,own:false}}
// Heute gültiges Angebot je Zutat, umgerechnet auf Euro je Gramm/ml (nur wenn die Packungsgröße bekannt ist)
// Sammelgruppen: ein Angebot (Ente, Meersalz) sagt nichts über die Zutat im Rezept
const NOPR=new Set(['fleisch_sonst','gewuerz','kraeuter','gemuese_sonst','obst_sonst','suessstoff','trockenobst','fertiggericht','feinkostsalat']);
// t = Tag, für den gerechnet wird (Wochenplan: Einkaufstag)
let ofC={};
function ofNow(t=today()){const k=today()+'|'+scanned.map(o=>[o.name,o.preis,o.von,o.bis,o.ing].join()).join(';');if(ofC.k!==k)ofC={k,d:{}};if(ofC.d[t])return ofC.d[t];const m={};
  for(const o of activeOffers()){if(!o.ing||o.np||NOPR.has(o.ing)||(o.von&&o.von>t)||(o.bis&&o.bis<t)||!(o.preis>0))continue;const z=o.kg?null:sizeOf(o.menge||'')||sizeOf(o.name),g=z?toG({...z,ing:o.ing}):0,e=o.kg?o.kg/1000:g>0?o.preis/g:0;
    if(e>0&&e<1&&(!m[o.ing]||e<m[o.ing].e))m[o.ing]={e,o}}
  return ofC.d[t]={k:t+'|'+k,m}}
// Angebot zählt nur, wenn es wirklich unter dem üblichen Preis liegt
const ofFor=(id,t)=>{const a=ofNow(t).m[id];const e=ppg(id).e;return a&&a.e<e*.97&&a.e>e*.3?a:null}; // unter 30 % des üblichen Preises ist fast immer eine falsche Zuordnung
// Preis pro Person (nur Pflicht-Zutaten; Salz, Pfeffer, Öl aus dem Vorrat zählen nicht)
const rpCache=new Map();let priceVer=0;
function rPrice(r,t){const k=r.id+'|'+(r.mode||'')+'|'+r.srv+'|'+r.ings.map(x=>x.id+(x.g||0)).join()+'|'+priceVer+'|'+ofNow(t).k;if(rpCache.has(k))return rpCache.get(k);let e=0,e0=0,own=0,n=0;const of=[];
  for(const x of r.ings){if(x.opt)continue;const p=ppg(x.id),a=ofFor(x.id,t),g=gx(x,1/r.srv);e0+=g*p.e;e+=g*(a?a.e:p.e);if(a)of.push(x.id);n++;if(p.own)own++}
  const v={e:Math.round(e*100)/100,e0:Math.round(e0*100)/100,of,own:n?own/n:0};rpCache.set(k,v);return v}
const ofTag=p=>p.of.length?` <span class="dtag oft">${p.of.length} im Angebot</span>`:'';
const rpTag=r=>{const p=rPrice(r);return p.e>0?` <span>·</span> ≈ ${eur(p.e)} p. P.${ofTag(p)}`:''};
// Budget: Betrag, Zeitraum (Woche/Monat), für wen (alle zusammen/pro Person) und wofür (geplante Gerichte/gesamter Einkauf)
let budget=load('kk-budget',null);
function perMeal(){if(!budget||!(budget.amt>0))return null;const wk=budget.per==='monat'?budget.amt*12/52:budget.amt;
  const ppl=budget.who==='alle'?Math.max(1,load('kk-users',[]).length||planP()):1,share=budget.scope==='alles'?0.5:1;
  return wk/ppl*share/7}
// done: läuft nach dem Speichern (z. B. Rezepte nach Budget sortieren)
function budgetDlg(done){const b=budget||{amt:'',per:'woche',who:'alle',scope:'gerichte'},U=load('kk-users',[]);
  openD(`<h2>Budget</h2><p class="note">Damit schlägt die App Gerichte vor, die ins Budget passen und eure Nährwertziele erreichen.</p>
  <label class="fl">Betrag in €<input id="bA" type="number" inputmode="decimal" value="${b.amt||''}" placeholder="z. B. 60"></label>
  <div class="lbl">Zeitraum</div><div class="seg2" id="bP"><button data-v="woche" aria-pressed="${b.per!=='monat'}">pro Woche</button><button data-v="monat" aria-pressed="${b.per==='monat'}">pro Monat</button></div>
  <div class="lbl">Für wen gilt das Budget?</div><div class="seg2" id="bW"><button data-v="alle" aria-pressed="${b.who!=='person'}">alle zusammen${U.length>1?' ('+U.map(u=>esc(u.name)).join(' & ')+')':''}</button><button data-v="person" aria-pressed="${b.who==='person'}">pro Person</button></div>
  <div class="lbl">Wofür?</div><div class="seg2" id="bS"><button data-v="gerichte" aria-pressed="${b.scope!=='alles'}">nur die geplanten Gerichte</button><button data-v="alles" aria-pressed="${b.scope==='alles'}">gesamter Einkauf</button></div>
  <p class="note" id="bInfo"></p>
  <div class="row"><button class="pri" id="bOk">Speichern</button>${budget?'<button class="sec" id="bDel">Budget entfernen</button>':''}<button class="sec" data-close>Abbrechen</button></div>`);
  const st={per:b.per,who:b.who==='person'?'person':'alle',scope:b.scope||'gerichte'};
  const info=()=>{const a=pNum($('#bA').value);if(!(a>0)){$('#bInfo').textContent='';return}const old=budget;budget={amt:a,...st};const m=perMeal();budget=old;
    $('#bInfo').textContent=`≈ ${eur(m)} pro Person und Hauptgericht${st.scope==='alles'?' (die Hälfte des Einkaufs für Hauptgerichte gerechnet)':''}`};
  [['#bP','per'],['#bW','who'],['#bS','scope']].forEach(([id,k])=>$(id).onclick=e=>{const t=e.target.closest('[data-v]');if(!t)return;st[k]=t.dataset.v;$$(id+' [data-v]').forEach(x=>x.setAttribute('aria-pressed',x===t));info()});
  $('#bA').oninput=info;info();
  $('#bOk').onclick=()=>{const a=pNum($('#bA').value);if(!(a>0)){toast('Betrag eingeben');return}budget={amt:a,...st};store('kk-budget',budget);closeD();autoBackup();toast('Budget gespeichert');renderAll();renderPlan();if(typeof done==='function')done(budget)};
  if($('#bDel'))$('#bDel').onclick=()=>{budget=null;store('kk-budget',null);autoBackup();closeD();renderAll();renderPlan()}}
// Nährwert-Güte eines Gerichts für die Ziele: Eiweiß und Ballaststoffe je Portion im Verhältnis zum Tagesziel/3
function nutriFit(r){const u=curU(),G=u?goals(u):{p:60,fib:30};const n=nOfRecipe(r,1);
  return Math.min(1,n[NI.p]/(G.p/3))*1.2+Math.min(1,(n[NI.fib]||0)/(G.fib/3))+(n[NI.kcal]>0&&u?Math.max(0,1-Math.abs(n[NI.kcal]-G.kcal/3)/(G.kcal/3)):0)*.6}
const lastPrice=k=>{const L=k&&prices[k];return L&&L.length?L[L.length-1]:null};
function priceHint(s,om){const k=s.ing||match(s.name),lp=lastPrice(k)||lastPrice(nameKey(s.name)),o=k&&om[k];const out=[];
  // Preis je kg aus dem Bon, damit Angebote mit anderer Packungsgröße vergleichbar sind
  const lpKg=lp&&lp.amt&&lp.unit&&UMASS[lp.unit]?lp.eur/(lp.amt*UMASS[lp.unit]/1000):null;
  if(o){let sv='';if(o.kg&&lpKg&&lpKg>o.kg*1.03)sv=` · ${Math.round((1-o.kg/lpKg)*100)} % günstiger je kg`;
    else if(!o.kg&&lp&&o.preis!=null&&lp.eur>o.preis+0.04&&(!o.menge||!lp.amt))sv=` · spart ${eur(lp.eur-o.preis)}`;
    out.push(`<b class="ofr">Angebot ${esc(o.markt)}: ${eur(o.preis)}${o.menge?' / '+esc(o.menge):''}${sv}</b>`)}
  if(lp)out.push(`zuletzt ${eur(lp.eur)}${lpKg&&lp.amt?` (${eur(lpKg)}/${lp.unit==='ml'||lp.unit==='l'?'l':'kg'})`:''}${lp.store?' bei '+esc(lp.store):''}`);
  return out.length?`<small class="ph">${out.join(' · ')}</small>`:''}

// ================= Tag › Woche und Ziele =================
let wDate=today();
function renderTag(v){const el=$(v==='woc'?'#wBody':'#zBody');if(!el)return;const u=curU();
  renderUsers(v);if(!u){noUser(el);return}
  const G=goals(u);if(v==='woc')renderWoche(el,u,G);else renderZiele(el,u,G)}
function renderWoche(el,u,G){
  const ws=weekStart(wDate),days=[...Array(7)].map((_,i)=>shiftD(ws,i)),isCur=ws===weekStart(today());
  const vals=days.map(d=>{const s=daySum(u.id,d);return{d,n:s.n,ml:s.ml,has:dayL(u.id,d).length>0}}),logged=vals.filter(v=>v.has);
  const avg=k=>logged.length?logged.reduce((a,v)=>a+v.n[NI[k]],0)/logged.length:0;
  const mx=Math.max(G.kcal*1.3,...vals.map(v=>v.n[NI.kcal]));
  const kw=(()=>{const d=pd(ws);d.setDate(d.getDate()+3);const y=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-y)/864e5-3+(y.getDay()+6)%7)/7)})();
  const rows=[['Kalorien',avg('kcal'),G.kcal,'kcal','ca'],['Eiweiß',avg('p'),G.p,'g','min'],['Ballaststoffe',avg('fib'),G.fib,'g','min'],['Zucker',avg('sugar'),G.sugar,'g','max'],['Salz',avg('salt'),G.salt,'g','max']];
  const mc=(v,g,k)=>k==='max'?(v>g?'red':v>g*0.8?'orange':'green'):k==='min'?(v>=g?'green':v>=g*0.6?'orange':''):(v>g*1.15?'orange':v>=g*0.7?'green':'');
  const sum=logged.reduce((a,v)=>a+v.n[NI.kcal],0),bal=sum-G.tee*logged.length;
  const gap=isCur?weekGap():null;
  el.innerHTML=`<div class="hdate"><button class="sec mini" id="wPrev" aria-label="Woche zurück">‹</button><button class="sec mini dt">KW ${kw} · ${dDE(ws)}–${dDE(shiftD(ws,6))}</button><button class="sec mini" id="wNext" aria-label="Woche vor" ${isCur?'disabled':''}>›</button>${isCur?'':'<button class="sec mini" id="wToday">Heute</button>'}</div>
  <div class="hcard"><div class="wk">${vals.map(v=>`<button class="wd ${v.d===today()?'cur':''}" data-wd="${v.d}"><div class="wb"><i style="height:${v.n[NI.kcal]/mx*100}%" class="${v.n[NI.kcal]>G.kcal*1.05?'red':v.has?'green':''}"></i><s style="bottom:${G.kcal/mx*100}%"></s></div><span>${pd(v.d).toLocaleDateString('de-DE',{weekday:'short'})}</span></button>`).join('')}</div>
  <p class="note">${logged.length?`<b>${bal<=0?'−':'+'}${Math.abs(Math.round(bal)).toLocaleString('de-DE')} kcal</b> zum Bedarf ≈ ${(Math.abs(bal)/7000).toLocaleString('de-DE',{maximumFractionDigits:2})} kg ${bal<=0?'weniger':'mehr'}`:'Noch nichts eingetragen'}</p></div>
  ${logged.length?`<h3>Durchschnitt pro Tag</h3><div class="hmac">${rows.map(([t,v,g,u2,k])=>`<div class="hm"><span>${t}</span><b>${fmtN(v)} ${u2}</b><span class="mute">${k==='max'?'max. ':k==='min'?'mind. ':'ca. '}${Math.round(g)} ${u2}</span>${bar(v,g,mc(v,g,k))}</div>`).join('')}</div>`:''}
  ${gap&&gap.low?`<div class="gapnote">${icon('star','sm')} <span>Es fehlt <b>${esc(gap.low.name)}</b> (${Math.round(gap.low.ratio*100)} %)</span> <button class="sec mini" data-go="rez">Passendes Rezept</button></div>`:''}`;
  $('#wPrev').onclick=()=>{wDate=shiftD(ws,-7);renderDay()};$('#wNext').onclick=()=>{if(!isCur){wDate=shiftD(ws,7);renderDay()}};if($('#wToday'))$('#wToday').onclick=()=>{wDate=today();renderDay()};
  el.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{if(b.dataset.wd<=today()){hDate=b.dataset.wd;show('heu')}});
  const go=el.querySelector('[data-go]');if(go)go.onclick=()=>show(go.dataset.go)}
// Person ändern, speichern, neu zeichnen, rückgängig machbar
function patchU(id,p,msg){const i=users.findIndex(x=>x.id===id);if(i<0)return;const old=clone(users[i]);Object.assign(users[i],p);saveH();renderDay();
  toast(msg,()=>{const k=users.findIndex(x=>x.id===id);if(k<0)return;users[k]=old;saveH();renderDay()})}
// Gewicht: gerechnet wird immer mit u.kg. Steht es nicht im Verlauf (früher im Profil geändert), ist sein Tag unbekannt:
// beim Überschreiben wandert es ohne Datum nach u.kgOhne, statt verloren zu gehen oder ein erfundenes Datum zu bekommen
const wLast=u=>(u.wlog||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)).pop();
const kgLoose=u=>{const l=wLast(u);return u.kg>0&&(!l||l.kg!==u.kg)};
const kgKeep=u=>kgLoose(u)&&!(u.kgOhne||[]).includes(u.kg)?{kgOhne:[...(u.kgOhne||[]),u.kg]}:{};
const weighIn=(u,v,keep=true)=>patchU(u.id,{...(keep?kgKeep(u):{}),wlog:(u.wlog||[]).filter(x=>x.d!==today()).concat({d:today(),kg:v}),kg:v},`${fmtNum(v)} kg eingetragen`);
function renderZiele(el,u,G){
  // Angefangene Eingaben überstehen das Neuzeichnen
  const dr=el.dataset.u===u.id?['#zKg','#zGoal'].map(s=>{const i=$(s);return i&&i.value!==i.defaultValue?i.value:null}):[];el.dataset.u=u.id;
  const L=(u.wlog||[]).slice().sort((a,b)=>a.d.localeCompare(b.d)),plan=u.plan||0,loose=kgLoose(u),old=(u.kgOhne||[]);
  const first=L[0],last=L[L.length-1],diff=first&&last&&L.length>1?last.kg-first.kg:null;
  const goalKg=u.zielKg||null,toGo=goalKg?u.kg-goalKg:null,thin=goalKg&&bmiOf({...u,kg:goalKg})<18.5;
  const perWeek=(G.tee-G.kcal)*7/7000,weeks=toGo&&perWeek&&Math.sign(toGo)===Math.sign(perWeek)?Math.abs(toGo/perWeek):null;
  const de=v=>v.toLocaleString('de-DE'),dir=plan>0?'ab':plan<0?'zu':'';
  // kleines Liniendiagramm
  let svg='';if(L.length>1){const W=340,H=140,P=24,ks=L.map(x=>x.kg).concat(goalKg?[goalKg]:[]),lo=Math.min(...ks)-0.5,hi=Math.max(...ks)+0.5,t0=pd(L[0].d)-0,t1=Math.max(pd(last.d)-0,t0+864e5);
    const X=d=>P+(pd(d)-t0)/(t1-t0)*(W-2*P),Y=kg=>H-P-(kg-lo)/(hi-lo)*(H-2*P);
    svg=`<svg viewBox="0 0 ${W} ${H}" class="wchart" role="img" aria-label="Gewichtsverlauf von ${fmtNum(first.kg)} auf ${fmtNum(last.kg)} kg">
      ${goalKg?`<line x1="${P}" x2="${W-P}" y1="${Y(goalKg)}" y2="${Y(goalKg)}" class="gl"/><text x="${W-P}" y="${Y(goalKg)-5}" text-anchor="end" class="gt">Ziel ${fmtNum(goalKg)} kg</text>`:''}
      <polyline points="${L.map(x=>X(x.d)+','+Y(x.kg)).join(' ')}" class="ln"/>${L.map(x=>`<circle cx="${X(x.d)}" cy="${Y(x.kg)}" r="3.5" class="pt"/>`).join('')}
      <text x="${P}" y="${H-6}" class="gt">${dDE(L[0].d)}</text><text x="${W-P}" y="${H-6}" text-anchor="end" class="gt">${dDE(last.d)}</text></svg>`}
  el.innerHTML=`<div class="hcard"><div class="hk"><div><b>${fmtNum(u.kg)}</b><span> kg${loose?'':' · '+dDE(last.d)}</span></div>${diff!=null&&!loose?`<div class="hrest ${diff>0&&plan>0?'over':''}">${diff>0?'+':''}${fmtNum(diff)} kg seit ${dDE(first.d)}</div>`:''}</div>
    ${loose&&last?`<div class="zdiff"><p>Gerechnet wird mit <b>${fmtNum(u.kg)} kg</b> (Profil).<br>Letzter Eintrag ${dDE(last.d)}: <b>${fmtNum(last.kg)} kg</b><br>Was stimmt?</p><div class="zdb"><button class="sec" id="zUseP">${fmtNum(u.kg)} kg heute</button><button class="sec" id="zUseL">${fmtNum(last.kg)} kg</button></div></div>`:''}
    ${svg||''}
    <div class="wgin"><input id="zKg" inputmode="decimal" placeholder="Heute" aria-label="Gewicht heute in kg"><span>kg</span><button class="pri" id="zSave">Eintragen</button></div>
    ${L.length+old.length>1?`<details class="wl" ${$('#zLog')&&$('#zLog').open?'open':''} id="zLog"><summary>Alle Einträge (${L.length+old.length})</summary>${L.slice().reverse().map(x=>`<div class="wr"><span>${pd(x.d).toLocaleDateString('de-DE')}</span><b>${fmtNum(x.kg)} kg</b></div>`).join('')}${old.map(k=>`<div class="wr"><span>ohne Datum</span><b>${fmtNum(k)} kg</b></div>`).join('')}</details>`:''}
    <p class="note">1–2 kg Schwankung am Tag sind normal.</p></div>
  <div class="hcard"><div class="lbl">Ziel</div><div class="zseg" role="group" aria-label="Ziel">${[['ab',500,'Abnehmen'],['',0,'Halten'],['zu',-300,'Zunehmen']].map(([k,v,t])=>`<button class="sec" data-pl="${k===dir?plan:v}" aria-pressed="${k===dir}">${t}</button>`).join('')}</div>
    ${dir==='ab'?`<div class="lbl">Weniger pro Tag</div><div class="zseg" role="group" aria-label="Weniger pro Tag">${PLANS.filter(p=>p[0]>0).map(([v])=>`<button class="sec" data-pl="${v}" aria-pressed="${v===plan}">−${v} kcal</button>`).join('')}</div>`:''}
    <div class="zrow">${[[de(G.kcal),'Tagesziel'],[de(G.tee),'Bedarf'],[de(G.bmr),'Grundumsatz']].map(([v,t])=>`<div><b>${v} <i>kcal</i></b><small>${t}</small></div>`).join('')}</div>
    ${perWeek?`<p class="note">Etwa ${Math.abs(perWeek).toLocaleString('de-DE',{maximumFractionDigits:2})} kg pro Woche ${perWeek>0?'weniger':'mehr'}</p>`:''}
    ${plan>0&&bmiOf(u)<18.5?'<p class="warnline">BMI unter 18,5: Die App rechnet hier ohne Defizit. Sprich eine Gewichtsabnahme bitte mit einer Ärztin oder einem Arzt ab.</p>':G.plan>0&&G.tee-plan<G.bmr?'<p class="warnline">Das Ziel würde unter den Grundumsatz fallen – die App setzt es deshalb auf den Grundumsatz.</p>':''}
    <label class="lbl" for="zGoal">Zielgewicht</label><div class="wgin"><input id="zGoal" inputmode="decimal" placeholder="keins" value="${goalKg?fmtNum(goalKg):''}"><span>kg</span><button class="sec" id="zGoalS">Speichern</button></div>
    ${toGo!=null?`<p class="note">${Math.abs(toGo)<0.3?'Ziel erreicht – super!':`Noch ${fmtNum(Math.round(Math.abs(toGo)*10)/10)} kg ${toGo>0?'runter':'rauf'}.${weeks?` Etwa ${Math.ceil(weeks)} Wochen (bis ca. ${dDE(addDays(Math.ceil(weeks*7)))}).`:thin?'':` Dafür oben „${toGo>0?'Abnehmen':'Zunehmen'}“ wählen.`}`}</p>`:''}
    ${thin?'<p class="warnline">Dieses Zielgewicht liegt unter BMI 18,5 (Untergewicht).</p>':''}
    <p class="note">Berechnet nach den Richtwerten der DGE.</p></div>`;
  ['#zKg','#zGoal'].forEach((s,k)=>{if(dr[k]!=null)$(s).value=dr[k]});
  $('#zSave').onclick=()=>{const v=pNum($('#zKg').value);if(!v||v<25||v>350){toast('Bitte ein Gewicht in kg eingeben');return}$('#zKg').value='';weighIn(u,v)};
  $('#zGoalS').onclick=()=>{const v=pNum($('#zGoal').value),k=v&&v>=25&&v<=350?v:null;if(k==null&&$('#zGoal').value.trim()){toast('Bitte ein Gewicht in kg eingeben');return}$('#zGoal').value=$('#zGoal').defaultValue;patchU(u.id,{zielKg:k},k?'Zielgewicht gespeichert':'Zielgewicht entfernt')};
  if($('#zUseP'))$('#zUseP').onclick=()=>weighIn(u,u.kg,false);
  if($('#zUseL'))$('#zUseL').onclick=()=>patchU(u.id,{...kgKeep(u),kg:last.kg},`Gerechnet wird mit ${fmtNum(last.kg)} kg`);
  el.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const p=+b.dataset.pl;if(p!==plan)patchU(u.id,{plan:p},(PLANS.find(x=>x[0]===p)||PLANS[0])[1])})}

// ================= Suche über alles =================
function gSearch(){
  let el=$('#gs');if(!el){el=document.createElement('div');el.id='gs';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Suche');document.body.appendChild(el)}
  el.innerHTML=`<div class="gsh"><label class="search">${icon("search")}<input id="gsQ" type="search" placeholder="Vorrat, Rezepte, Einkaufsliste …" autocomplete="off"></label><button class="sec" id="gsX">Fertig</button></div><div id="gsR" class="gsr"></div>`;
  el.classList.remove('hide');const q=$('#gsQ');setTimeout(()=>q.focus(),50);
  const draw=()=>{const t=q.value.trim(),R_=$('#gsR');if(t.length<2){R_.innerHTML='<p class="note pad"></p>';return}
    const ws=nq(t).split(' ').filter(Boolean);
    const inv=items.filter(i=>vHit(i,ws)).sort((a,b)=>left(a.exp)-left(b.exp)).slice(0,8);
    const flt=fAlw().map(x=>x[2]).join(' · '),rec=R.map(viewR).filter(Boolean).map(r=>({r,m:matchR(r,t)})).filter(x=>x.m>0).sort((a,b)=>b.m-a.m).slice(0,8);
    const sh=shop.filter(s=>ws.every(w=>nq(s.name).includes(w)));
    R_.innerHTML=(inv.length?`<h3>Im Vorrat (${inv.length})</h3>${inv.map(i=>`<button class="gsi" data-gi="${i.id}"><span>${esc(i.name)}<small>${fmtAmt(i.amt,i.unit)} · ${esc(boxN(i))}</small></span><span class="pill ${expCls(left(i.exp))}">${leftShort(left(i.exp),i.exp)}</span></button>`).join('')}`:'')
      +(rec.length?`<h3>Rezepte (${rec.length})${flt?` <small>${esc(flt)}</small>`:''}</h3>${rec.map(x=>{const e=evalR(x.r,portions);return`<button class="gsi" data-gr="${x.r.id}"><span>${esc(x.r.name)}<small>${x.r.min} Min. · ${e.miss.length?e.miss.length+' fehlt':'alles da'}</small></span>${icon('chev','sm')}</button>`}).join('')}`:'')
      +(sh.length?`<h3>Auf der Einkaufsliste (${sh.length})</h3>${sh.map(s=>`<button class="gsi" data-gs="1"><span>${esc(s.name)}<small>${shopQ(s)?esc(shopQ(s))+' · ':''}${s.done?'abgehakt':'offen'}</small></span>${icon('cart','sm')}</button>`).join('')}`:'')
      +(!inv.length&&!rec.length&&!sh.length?`<p class="note pad">Nichts gefunden zu „${esc(t)}“.${flt?'<br>Rezepte: '+esc(flt):''}</p>`:'')
      +`<button class="sec addsh" data-ga="1">${icon('cart','sm')} „${esc(t)}“ auf die Einkaufsliste</button>`};
  q.oninput=draw;draw();
  // Treffer öffnen sich über der Suche; beim Schließen steht sie wieder da (Stand neu gezeichnet)
  let last='';gsBack=()=>{const R_=$('#gsR'),y=R_.scrollTop;draw();R_.scrollTop=y;const b=last&&R_.querySelector(last);if(b)b.focus({preventScroll:true});last=''};
  const close=()=>el.classList.add('hide');
  $('#gsX').onclick=close;
  $('#gsR').onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.gi){const i=items.find(x=>x.id===b.dataset.gi);last=`[data-gi="${b.dataset.gi}"]`;if(i)editDlg(i)}
    else if(b.dataset.gr){last=`[data-gr="${b.dataset.gr}"]`;openR(b.dataset.gr)}
    else if(b.dataset.gs){close();show('ein')}
    else if(b.dataset.ga){const t=q.value.trim();const n=addShop([shopIn(t)]);toast(n?t+' steht auf der Einkaufsliste':'Steht schon auf der Liste');draw()}}}
let gsBack=null;
new MutationObserver(()=>{if($('#dlg').classList.contains('hide')&&gsOpen()&&gsBack)gsBack()}).observe($('#dlg'),{attributes:true,attributeFilter:['class']});
document.addEventListener('kk-view',()=>{const g=$('#gs');if(g)g.classList.add('hide')}); // Seitenwechsel beendet die Suche
const gsOpen=()=>{const el=$('#gs');return el&&!el.classList.contains('hide')};
const ckOpen=()=>{const el=$('#ckm');return el&&!el.classList.contains('hide')};

// Zurück-Taste: erst Suche bzw. Kochmodus schließen
const _goBack=goBack;
goBack=function(){if(gsOpen()&&!ckOpen()&&$('#dlg').classList.contains('hide')){$('#gs').classList.add('hide');return true}if(ckOpen()){endCook(false);return true}return _goBack()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(gsOpen()||ckOpen())){e.stopImmediatePropagation();goBack()}},true);
$('#gsBtn').onclick=gSearch;

// Kategorie-Zeile im Vorrat: nur was da ist. Häufig genutzte stehen vorne; sortiert wird beim Start, damit beim Tippen nichts springt
const VCATN={obst:'Obst',gemuese:'Gemüse',milch:'Milch & Eier',kaese:'Käse',fleisch:'Fleisch & Wurst',fisch:'Fisch',backwaren:'Brot',feinkost:'Fertiges',trocken:'Nudeln & Reis',aufstrich:'Marmelade & Aufstrich',konserven:'Konserven',saucen:'Saucen & Öl',tk:'Tiefkühl',suess:'Süßes',getraenke:'Getränke'};
const vCnt=load('kk-vfcnt',{}),VCATK=Object.keys(VCATN).sort((a,b)=>(vCnt[b]||0)-(vCnt[a]||0));
function renderVCat(){const have=new Set(items.map(i=>catOf(i.ing))),L=VCATK.filter(k=>have.has(k)),el=$('#vCat');if(!L.includes(vCat))vCat='';
  el.classList.toggle('hide',!L.length);
  el.innerHTML=L.map(k=>`<button class="chip" data-c="${k}" aria-pressed="${k===vCat}">${VCATN[k]}${k===vCat?icon('x','sm'):''}</button>`).join('')}
$('#vCat').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;const c=b.dataset.c;
  if(vCat===c)vCat='';else{vCat=c;vCnt[c]=(vCnt[c]||0)+1;store('kk-vfcnt',vCnt);clearTimeout(vqT);vQ='';$('#vQ').value='';$('#vQx').classList.add('hide')}
  openSw=null;renderVorrat();const n=$(`#vCat [data-c="${c}"]`);if(n){n.focus({preventScroll:true});n.scrollIntoView({block:'nearest',inline:'nearest'})}};
function renderAll(){renderStat();if(VIEWS[curV])VIEWS[curV]()}
renderStat();for(const k in VIEWS)VIEWS[k]();

// Geteilter Text (Einkaufszettel) aus einer anderen App; MainActivity ruft das auf
window.kkShared=text=>{text=String(text||'');if(!text.trim())return;closeD();bonAsk(()=>{bonView();$('#pTxt').value=text;curStore='';bonVon='text';check(text.split(/\n|;|,(?=\s*\D)/))},'Verwerfen, neue Liste öffnen')};

// Nach Neuinstallation: Sicherung aus „Dokumente“ anbieten
if(FS&&!items.length){FS.readFile({path:BK_PATH,directory:'DOCUMENTS',encoding:'utf8'}).then(r=>{
  const j=JSON.parse(r.data),{d}=readBackup(j);if(!d.items||!d.items.length||items.length)return;
  const when=j.gespeichert||j.saved;
  openD(`<h2>Sicherung gefunden</h2><p>${when?'Vom '+esc(new Date(when).toLocaleString('de-DE'))+' mit ':'Mit '}${d.items.length} Einträgen${j.appVersion?' (App '+esc(j.appVersion)+')':''}. Wiederherstellen?</p>
  <div class="row"><button class="pri" id="rsY">Wiederherstellen</button><button class="sec" data-close>Nein</button></div>`);
  $('#rsY').onclick=()=>{restore(j);closeD();renderAll();toast(items.length+' Einträge wiederhergestellt')};
}).catch(()=>{})}

// ================= Update-Hinweis =================
const REPO='floflo3215/kuehlschrank-koch';
let lastCheck=0,shownTag=null;
async function checkUpdate(force){
  if(!APP||(!force&&Date.now()-lastCheck<3*3600e3))return;lastCheck=Date.now();
  try{
    const info=await APP.getInfo();
    const r=await fetch('https://api.github.com/repos/'+REPO+'/releases/latest');if(!r.ok)return;
    const rel=await r.json();const n=parseInt(String(rel.tag_name||'').split('.').pop(),10);
    const apk=(rel.assets||[]).find(a=>/\.apk$/.test(a.name));
    if(!(n>parseInt(info.build,10)&&apk&&/^https:\/\/github\.com\//.test(apk.browser_download_url)))return;
    const url=apk.browser_download_url,tag=String(rel.tag_name);
    const u=$('#upd');u.innerHTML='<a href="#"><span>Neue Version '+esc(tag)+' verfügbar</span><span>Installieren</span></a>';u.classList.remove('hide');
    u.querySelector('a').onclick=e=>{e.preventDefault();updDlg(url,tag,rel.body)};
    if(shownTag!==tag){shownTag=tag;let skip=null;try{skip=localStorage.getItem('kk-upd-skip')}catch(e){}if(skip!==tag&&$('#dlg').classList.contains('hide'))updDlg(url,tag,rel.body)}
  }catch(e){}
}
function updDlg(url,tag,notes){
  openD(`<h2>Update verfügbar</h2><p>Version <b>${esc(tag)}</b> ist da. Deine Daten bleiben beim Aktualisieren erhalten.</p>
  ${notes?`<p class="note">${esc(notes)}</p>`:''}
  <div class="row"><button class="pri" id="uGo">Jetzt aktualisieren</button><button class="sec" id="uLater">Später</button></div><p class="note" id="uMsg"></p>`);
  $('#uLater').onclick=()=>{try{localStorage.setItem('kk-upd-skip',tag)}catch(e){}closeD()};
  $('#uGo').onclick=async()=>{
    if(!UPD){location.href=url;return}
    $('#uGo').disabled=true;$('#uMsg').textContent='Wird heruntergeladen …';
    try{const r=await UPD.install({url});
      if(r&&r.needsPermission){$('#uMsg').textContent='Bitte „Apps aus dieser Quelle installieren“ für Kühlschrank-Koch erlauben, dann zurückkommen und nochmal tippen.';$('#uGo').disabled=false}
      else $('#uMsg').textContent='Der Android-Installer ist offen. Tippe dort auf „Aktualisieren“.';
    }catch(e){$('#uMsg').textContent=(e&&e.message)||'Download fehlgeschlagen.';$('#uGo').disabled=false}
  };
}
// Web-App: Dateien für den Betrieb ohne Internet bereithalten, neue Fassung anbieten statt mitten im Tippen neu zu laden
let swT=0;
function swCheck(){if(CAP||!navigator.serviceWorker||!navigator.serviceWorker.controller||Date.now()-swT<6e5)return;swT=Date.now();navigator.serviceWorker.controller.postMessage('pruefen')}
if(!CAP&&navigator.serviceWorker){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>setTimeout(swCheck,4000)).catch(()=>{});
  navigator.serviceWorker.addEventListener('message',e=>{if(!e.data)return;if(e.data.fassung==='fehler'){swT=0;return}if(e.data.fassung!=='neu')return;   // ohne Netz: beim nächsten Öffnen wieder versuchen
   
    const u=$('#upd');u.innerHTML='<a href="#"><span>Neue Version ist da</span><span>Laden</span></a>';u.classList.remove('hide');u.querySelector('a').onclick=x=>{x.preventDefault();location.reload()}})}
if(!CAP)document.addEventListener('visibilitychange',()=>{if(!document.hidden)swCheck()});
// iPhone im Browser: Safari löscht gespeicherte Daten nach 7 Tagen ohne Besuch, auf dem Home-Bildschirm nicht
function instDlg(){
  if(instEv){const e=instEv;instEv=null;closeD();e.prompt();return}
  openD(`<h2>Als App installieren</h2>
  <ol class="inst"><li>Tippe auf das Teilen-Symbol <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg>. Bei neueren iPhones steckt es hinter „…“.</li><li>Wähle <b>Zum Home-Bildschirm</b> und tippe auf <b>Hinzufügen</b>.</li><li>Öffne die App ab jetzt über das Symbol <b>Koch</b>.</li></ol>
  <p class="note">Wichtig: Im Browser kann dein iPhone den Vorrat nach 7 Tagen ohne Besuch löschen. In der App bleibt er.</p>
  ${items.length||shop.length?'<p class="note">Schon etwas eingetragen? Die App startet leer. Speichere hier zuerst eine Sicherung und lade sie danach in der App unter Einstellungen.</p><div class="row"><button class="sec" id="inBk">Sicherung speichern</button></div>':''}
  <div class="row"><button class="pri" id="inOk">Verstanden</button></div>`);
  if($('#inBk'))$('#inBk').onclick=bkExport;$('#inOk').onclick=()=>{store('kk-inst',today());$('#upd').classList.add('hide');closeD()}}
if(IOS&&!HOME&&!(load('kk-inst','')>=addDays(-7))){const u=$('#upd');u.innerHTML='<a href="#"><span>Als App installieren</span><span>So geht’s</span></a>';u.classList.remove('hide');u.querySelector('a').onclick=e=>{e.preventDefault();instDlg()}}
checkUpdate(true);
if(APP)APP.addListener('appStateChange',s=>{if(s.isActive){checkUpdate(false);dayCheck();renderAll()}});

// Für Tests im Browser
window.__kk={marktOf,get pins(){return pinL},get saved(){return savL},togPS,skipRec,tasteDlg,tasteLists,get tasteSet(){return tasteSet},set tasteSet(v){tasteSet=v;tasteC=null},widgetData,tasteOf,tasteEv,get taste(){return taste},set taste(v){taste=v;tasteC=null},get slots(){return slots},dayScore,get shownD(){return shownD},get skipD(){return skipD},resetDay(){shownD=load('kk-shown',shownD);skipD=load('kk-skip',skipD)},scanShop,scanFor,tick,get shop(){return shop},lookup,scanSize,scanIng,matchInfo,sizeOf,get prodCache(){return prodCache},ownDlg,parseIng,openR,cookMode,cookHelp,backupJSON,restore,viewR,viewNo,noChanged,gerichte,R,K,show,saving,editDlg,get items(){return items},parseOffers,offerMap,activeOffers,buildPlan,planNeeds,makePlan,get plan(){return plan},goals,bmrOf,nOfRecipe,daySum,get users(){return users},get dlog(){return dlog},viewR,dietIng,openR,setDiet,get fDiets(){return fDiets},matchR,get hist(){return hist},get bons(){return bons},buyCount,check,startSerie,scnAdd,get diff(){return diff},get dupBon(){return dupBon},sameNote,cleanName,parseBon,matchInfo,sizeOf,evalR,fmtAmt,consume,toG,src,catName,get items(){return items},set items(v){items=v.map(migrate);save();renderAll()},stapleState,get staples(){return staples}};
}
