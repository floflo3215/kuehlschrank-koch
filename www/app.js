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
const FS=plug('Filesystem'),APP=plug('App'),UPD=plug('KKUpdate');

// ================= Symbole =================
const IC={
 pot:'<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M2 10h20M9 6.5c0-1.2 1-1.8 1-3M14 6.5c0-1.2 1-1.8 1-3"/>',
 kuehl:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M6 10h12M9 5.5v2M9 13v3"/>',
 kammer:'<path d="M8 3h8M7 6h10v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M7 11h10"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 suess:'<circle cx="12" cy="12" r="4.6"/><path d="M8.8 8.8 4.2 4.2m0 0-1.2 4m1.2-4 4-1.2M15.2 15.2l4.6 4.6m0 0 1.2-4m-1.2 4-4 1.2M10 10.5l4 3"/>',
 tk:'<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5"/>',
 light:'<rect x="8" y="2" width="8" height="20" rx="4"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="17" r="1.5"/>',
 cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.5h11l2.2-8.5H6.1"/>',
 scan:'<path d="M3 7V4h3M21 7V4h-3M3 17v3h3M21 17v3h-3M7 8v8M10 8v8M13 8v8M17 8v8"/>',
 cam:'<path d="M4 7.5h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
 doc:'<path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 12h7M9 16h7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.9.2 5 2 5 4.9"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
 x:'<path d="M6 6l12 12M18 6 6 18"/>'
};
const icon=(n,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;

// ================= Lagerorte, Stückgewichte =================
const LOCS=[{id:'kuehl',name:'Kühlschrank',lab:'Kühl&shy;schrank'},{id:'kammer',name:'Speisekammer',lab:'Speise&shy;kammer'},{id:'tk',name:'Tiefkühler',lab:'Tief&shy;kühler'},{id:'suess',name:'Süßigkeiten',lab:'Süßig&shy;keiten'}];
const LOCN=Object.fromEntries(LOCS.map(l=>[l.id,l.name]));
const DEFLOC={};
'mais kidney kichererbsen passiert nudeln reis haferflocken mehl linsen kokosmilch knoblauch zwiebel kartoffel banane brot toast wraps apfel pesto gnocchi trockenobst'.split(' ').forEach(i=>DEFLOC[i]='kammer');
'pommes pizza'.split(' ').forEach(i=>DEFLOC[i]='tk');
const catOf=ing=>ing&&K[ing]?K[ing].cat:null;
const isNF=ing=>catOf(ing)==='nonfood';
const catName=ing=>{const c=catOf(ing);return c&&CATS[c]?CATS[c][0]:''};
const defLoc=ing=>DEFLOC[ing]||(catOf(ing)&&CATS[catOf(ing)]?CATS[catOf(ing)][1]:'kuehl');
const isTK=name=>/(^|[^a-z])(tk|tiefk|tiefgek|gefr|frost|iglo|frosta)/.test(norm(name));
// Standard-Ablaufdatum: 0 Tage = ohne Datum (z. B. Drogerie); im Tiefkühler mindestens 90 Tage
function defExp(ing,loc){if(!ing)return'';const k=K[ing],d=k.days;if(!d)return'';return addDays(loc==='tk'&&k.cat!=='tk'?Math.max(90,d):d)}
// Gewicht eines Stücks bzw. einer typischen Packung in g – damit lassen sich „Stk“ und Gramm umrechnen
const PW={eier:60,paprika:150,zwiebel:80,tomate:90,zucchini:250,gurke:350,moehre:80,kartoffel:100,apfel:150,banane:120,avocado:170,zitrone:80,
 brokkoli:400,salat:300,lauch:250,knoblauch:5,fruehlingszwiebel:100,mozzarella:125,feta:200,tofu:200,haehnchen:400,wraps:370,toast:500,brot:500,
 frischkaese:200,joghurt:500,quark:500,schmand:200,gouda:400,butter:250,kochschinken:200,speck:125,wuerstchen:400,hack:500,passiert:500,
 kidney:250,mais:140,kichererbsen:265,kokosmilch:400,nudeln:500,reis:1000,mehl:1000,linsen:500,haferflocken:500,pesto:190,gnocchi:500,
 pommes:750,pizza:350,spinat:450};
const PIECE=new Set(['eier','paprika','zwiebel','gurke','zucchini','apfel','banane','avocado','zitrone','brokkoli','salat','lauch','mozzarella','tofu','feta']);
const pw=ing=>(K[ing]&&K[ing].pw)||PW[ing]||100;
// Einheiten: Gewicht/Volumen werden umgerechnet, Zähleinheiten über das Stück- bzw. Packungsgewicht der Zutat
const UNITS=['g','kg','ml','l','Stk','Pck','Dose','Glas','Becher','Flasche','Bund','Beutel','Scheibe'];
const UMASS={g:1,kg:1000,ml:1,l:1000};
const SLICE={toast:25,brot:45,gouda:20,parmesan:10,kochschinken:15,salami:8,aufschnitt:12,camembert:30,broetchen:30,baguette:30,kuchen:80};
const isCount=u=>!UMASS[u];
const unitG=(u,ing)=>UMASS[u]||(u==='Scheibe'?(SLICE[ing]||20):pw(ing));
const toG=it=>it.amt*unitG(it.unit,it.ing);
const fromG=(g,unit,ing)=>g/unitG(unit,ing);
const roundU=(v,u)=>u==='g'||u==='ml'?Math.round(v):(u==='kg'||u==='l')?Math.round(v*100)/100:Math.max(.25,Math.round(v*4)/4);
const defUnit=ing=>ing&&K[ing]&&K[ing].unit?K[ing].unit:'Stk';
const FR={0.25:'¼',0.5:'½',0.75:'¾'};
const PL={Dose:'Dosen',Flasche:'Flaschen',Scheibe:'Scheiben',Glas:'Gläser'};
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
  const t=String(s).toLowerCase().replace(/(\d),(\d)/g,'$1.$2');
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
let items=load(LSK.items,[]),prodCache=load(LSK.prod,{}),learned=load(LSK.learned,{}),shop=load(LSK.shop,[]),portions=load(LSK.srv,2),hist=load(LSK.hist,[]),bons=load(LSK.bons,[]);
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
migSuess();

const BK_PATH='KuehlschrankKoch/sicherung.json';
const backupJSON=()=>JSON.stringify({v:3,saved:new Date().toISOString(),items,products:prodCache,learned,staples,shop,portions,hist,bons},null,1);
let bkT;
function autoBackup(){if(!FS)return;clearTimeout(bkT);bkT=setTimeout(()=>{
  FS.writeFile({path:BK_PATH,data:backupJSON(),directory:'DOCUMENTS',encoding:'utf8',recursive:true}).then(()=>{try{localStorage.setItem('kk-bk-last',new Date().toISOString())}catch(e){}}).catch(()=>{})},1500)}
function migSuess(){if(localStorage.getItem('kk-mig-suess'))return;let n=0;for(const i of items)if(i.loc==='kammer'&&catOf(i.ing)==='suess'&&i.ing!=='trockenobst'){i.loc='suess';n++}
  try{localStorage.setItem('kk-mig-suess','1')}catch(e){}if(n)store(LSK.items,items)}
function save(){store(LSK.items,items);store(LSK.staples,staples);store(LSK.shop,shop);store(LSK.hist,hist);store(LSK.bons,bons);autoBackup()}
// Kaufverlauf: wie oft wurde etwas in den letzten 60 Tagen gekauft?
function recordBuy(list){const d=today();for(const o of list)if(o.ing)hist.push({ing:o.ing,d});if(hist.length>1500)hist=hist.slice(-1500)}
function buyCount(ing,days=60){const lim=addDays(-days);return hist.filter(h=>h.ing===ing&&h.d>=lim).length}
const saveP=()=>store(LSK.prod,prodCache);
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
function restore(j){
  if(Array.isArray(j.items))items=j.items.filter(i=>i&&i.name).map(migrate);
  Object.assign(prodCache,j.products||{});Object.assign(learned,j.learned||{});
  if(Array.isArray(j.staples))staples=j.staples;if(Array.isArray(j.shop))shop=j.shop;if(j.portions)portions=j.portions;if(Array.isArray(j.hist))hist=j.hist;if(Array.isArray(j.bons))bons=j.bons;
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
const learnedOf=name=>{const v=learned[nameKey(name)];return v==null?null:(typeof v==='string'?{ing:v||null}:v)};
const learn=(name,o)=>{const k=nameKey(name);if(!k)return;learned[k]=o;store(LSL,learned)};
const STOP=new Set(['ds','st','fl','stk','bio','rot','gruen','gelb','frisch','clas','classic','mini','minis','xxl','gut','guenstig','beutel','dose','glas','packung','pck','natur','original','fein','extra','und','mit','der','die','das','fuer','von','ohne','light','eur','ja']);
function toks(s){
  const raw=String(s).replace(/([a-zäöüß])([A-ZÄÖÜ])/g,'$1 $2');          // „SchlossRadlAF“ -> „Schloss Radl AF“
  const glued=[...String(s).matchAll(/[A-Za-zÄÖÜäöüß]*[a-zäöüß][A-ZÄÖÜ][A-Za-zÄÖÜäöüß]*/g)].map(m=>norm(m[0])).filter(w=>w.length>=4&&w.length<=10);
  const parts=raw.split(/(?<=\.)|\s+|-/).filter(Boolean);
  const out=[];
  for(const p of parts){
    const abbr=/\.$/.test(p);
    for(let t of norm(p).replace(/\d+([.,]\d+)?\s*(x\s*\d+([.,]\d+)?)?\s*(g|kg|ml|l|st|er|stk)?(?![a-z])/g,' ').split(/[^a-z]+/)){
      if(t.length<2||STOP.has(t))continue;
      if(ABBR[t])for(const w of ABBR[t].split(' '))out.push({t:w,abbr});
      else if(t.length>=3)out.push({t,abbr});
    }
  }
  for(const g of glued)if(!out.some(o=>o.t===g))out.push({t:g,abbr:false,glued:true});
  return out;
}
function bigr(w){const r=[];for(let i=0;i<w.length-1;i++)r.push(w.slice(i,i+2));return r}
function dice(a,b){const A=bigr(a),B=bigr(b);let m=0;const used=B.slice();for(const x of A){const i=used.indexOf(x);if(i>=0){m++;used.splice(i,1)}}return 2*m/(A.length+B.length)}
const subseq=(t,a)=>{let i=0;for(const ch of a)if(ch===t[i])i++;return i===t.length};
const PLS=['s','n','e','en','er','es','nen'];
function simTok(o,a){
  const t=o.t;
  if(o.pair&&(o.abbr||o.pair[0].length>=4)){const[x,y]=o.pair;                                                   // „Fruehl.“+„zwiebeln“ -> fruehlingszwiebel
    if(x.length>=3&&y.length>=3&&a.startsWith(x)&&a.indexOf(y.slice(0,Math.min(y.length,6)),x.length)>=0)return 1.02;}
  if(t===a)return 1;
  if(a.length>=4&&(PLS.some(x=>t===a+x)||PLS.some(x=>a===t+x)))return .97;          // Einzahl/Mehrzahl: Avocado/Avocados, Tomate/Tomaten
  const minP=o.abbr?3:4;
  if(t.length>=minP&&a.startsWith(t))return .7+.2*(t.length/a.length);           // Abkürzung: „Kart.“ -> kartoffel
  if(a.length>=4&&t.length>a.length&&t.endsWith(a))return .9;                      // Kopfwort am Ende: Rispen|tomaten, Apfel|saft
  if(a.length===3&&t.length>=6&&t.endsWith(a))return .85;                          // Kräuter|tee, Speise|eis, Raps|oel
  if(a.length>=4&&t.length>a.length&&t.startsWith(a))return .75;                  // nur Bestimmungswort: Saft|schinken
  if(a.length>=5&&t.includes(a))return .7;                                         // mittendrin
  if(((o.abbr&&t.length>=3)||t.length>=4)&&t[0]===a[0]&&subseq(t,a)&&t.length/a.length>=.4)return .55+.25*(t.length/a.length); // „Zwb.“ -> zwiebel
  if(a.length>=5&&t.length>=5){const d=dice(t,a);if(d>=.6)return d*.9}            // Tippfehler / Texterkennung
  return 0;
}
const RAW=new Set(['gemuese','obst']);
const IN_RECIPES=new Set(R.flatMap(r=>r.ings.map(x=>x.id)));
function matchInfo(name){
  const L=learnedOf(name);if(L)return{id:L.ing||null,score:L.ing?1:0,learned:true,loc:L.loc};
  const T=toks(name),line=' '+nameKey(name)+' ';
  // Rang: frühere Wörter zuerst (auf dem Bon steht das Produkt vorn, Sorte/Geschmack dahinter), Abkürzungen zuletzt
  T.forEach((t,i)=>t.rank=(t.abbr?50:0)+i);
  // auch benachbarte Teile zusammen prüfen: „Hä.Brustf.“ -> haebrustf
  const cand=T.slice();for(let i=0;i<T.length-1;i++)cand.push({t:T[i].t+T[i+1].t,abbr:T[i].abbr||T[i+1].abbr,pair:[T[i].t,T[i+1].t],rank:Math.min(T[i].rank,T[i+1].rank)});
  let best=null,bs=0;
  for(const c of Object.values(K))for(const a of c.al){
    let sc=0,rk=99;
    if(a.includes(' ')){if(line.includes(' '+a+' ')){sc=1;rk=-1}}
    else for(const t of cand){const v=simTok(t,a);if(v>sc+1e-9||(Math.abs(v-sc)<1e-9&&v>0&&t.rank<rk)){sc=v;rk=t.rank}}
    if(sc<=0)continue;
    // Gleichstand im selben Wort: längerer Begriff (Rucola > Cola). Zwischen Wörtern: Verarbeitetes schlägt rohes Obst/Gemüse (Baguette > Knoblauch), dann frühere Wortstelle
    const raw=RAW.has(c.cat)?1:0;
    const better=!best||sc>bs+1e-9||(Math.abs(sc-bs)<1e-9&&(rk===best.rk?a.length>best.len:(raw<best.raw||(raw===best.raw&&rk<best.rk))));
    if(better){bs=sc;best={id:c.id,len:a.length,rk,raw}}
  }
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
const stockG=ing=>items.filter(i=>i.ing===ing).reduce((s,i)=>s+toG(i),0);
// Fehlt die Rezeptzutat, darf ein naher Ersatz einspringen (Brötchen statt Brot, Pute statt Hähnchen …)
const SUBST={brot:['broetchen','baguette','toast'],toast:['brot','broetchen'],haehnchen:['pute','haehnchenteile'],gouda:['parmesan'],
  kochschinken:['aufschnitt'],speck:['kochschinken'],nudeln:[],passiert:[],schmand:['sahne'],joghurt:['quark'],quark:['joghurt'],tomate:[],salat:[],wuerstchen:['salami']};
function src(id){const g=stockG(id);if(g>0)return{id,g,sub:false};for(const s of SUBST[id]||[]){const h=stockG(s);if(h>0)return{id:s,g:h,sub:true}}return{id,g:0,sub:false}}
const soonest=ing=>Math.min(999,...items.filter(i=>i.ing===ing).map(i=>left(i.exp)));
// Standard-Mindestmenge für „Immer im Haus“
function stapleDef(ing){const u=PIECE.has(ing)?'Stk':(K[ing]&&K[ing].unit)||'g';
  if(u==='l')return{ing,min:.5,unit:'l'};if(u==='kg')return{ing,min:.25,unit:'kg'};
  if(isCount(u))return{ing,min:u==='Stk'?2:1,unit:u};return{ing,min:Math.round(pw(ing)/4/10)*10||50,unit:'g'}}
function stapleState(s){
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
const openD=h=>{$('#toast').classList.add('hide');$('#dlgIn').innerHTML=XBTN+h;$('#dlg').classList.remove('hide');$('#dlgIn').scrollTop=0};
const closeD=()=>$('#dlg').classList.add('hide');
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg'||e.target.closest('[data-close]'))closeD()});
let tT;
function toast(t,undo){$('#tTxt').textContent=t;$('#tUndo').classList.toggle('hide',!undo);$('#toast').classList.remove('hide');
  $('#tUndo').onclick=()=>{undo();$('#toast').classList.add('hide')};clearTimeout(tT);tT=setTimeout(()=>$('#toast').classList.add('hide'),6000)}
const snapshot=()=>{const s=clone({items,staples,shop,hist,bons});return()=>{items=s.items;staples=s.staples;shop=s.shop;hist=s.hist;bons=s.bons;save();renderAll()}};
const catOpts=(sel,emptyTxt='unbekannt / ohne Zuordnung')=>`<option value="">${emptyTxt}</option>`+Object.entries(CATS).map(([cid,[cn]])=>
  `<optgroup label="${esc(cn)}">`+Object.values(K).filter(k=>k.cat===cid).sort((a,b)=>a.name.localeCompare(b.name,'de')).map(c=>`<option value="${c.id}" ${c.id===sel?'selected':''}>${esc(c.name)}</option>`).join('')+'</optgroup>').join('');
const locOpts=sel=>LOCS.map(l=>`<option value="${l.id}" ${l.id===sel?'selected':''}>${l.name}</option>`).join('');
const unitOpts=sel=>UNITS.map(u=>`<option value="${u}" ${u===sel?'selected':''}>${u==='Pck'?'Packung':u}</option>`).join('');
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){
  const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e2){}ta.remove();return ok}}

// ================= Rezepte =================
let fMiss=1,fSort='ablauf',fBreak=false,fIng=null;
const BREAKFAST_R=new Set(['Rührei mit Tomaten auf Toast','Overnight Oats mit Joghurt','Bananen-Hafer-Pancakes','Avocado-Ei-Brot','Apfel-Zimt-Quark','Eiersalat-Brot','Gemüse-Omelett','Shakshuka',...R.filter(r=>r.fr).map(r=>r.name)]);
// ---- Ernährungs-Filter (bleibt gespeichert, bis man ihn ändert) ----
// Zutat: m = Fleisch, f = Fisch, t = tierisch aber vegetarisch (Milch, Ei, Käse, Honig …), v = vegan
const DIET_T=new Set(['eier','butter','joghurt','quark','schmand','milch','sahne','pudding','honig','mayo','kekse','kuchen','croissant','schokolade','pizza','pesto','eis','feinkostsalat','dips','fertiggericht','tkfertig']);
const dietIng=id=>{const c=catOf(id);if(c==='fleisch'||id==='gummi')return'm';if(c==='fisch')return'f';if(c==='kaese'||DIET_T.has(id))return't';return'v'};
const DIETS=[['alle','Alle'],['veg','Vegetarisch'],['vegan','Vegan'],['pesc','Pescetarisch'],['fisch','Mit Fisch'],['fleisch','Mit Fleisch']];
const DIET_NAME=Object.fromEntries(DIETS);
const VEGAN_SWAP={milch:'pflanzendrink',butter:'margarine',sahne:'pflanzendrink'};   // bei „Vegan“ automatisch getauscht
let fDiet=(()=>{try{const d=localStorage.getItem('kk-diet');return DIETS.some(x=>x[0]===d)?d:'alle'}catch(e){return'alle'}})();
const dietOk=(c,m)=>m==='veg'?c!=='m'&&c!=='f':m==='vegan'?c==='v':m==='pesc'?c!=='m':true;
// Rezept so, wie es zum Filter passt: unpassende optionale Zutaten fallen weg, bei vegan Milch/Butter/Sahne getauscht; passt es nicht -> null
function viewR(r){
  if(fDiet==='alle')return r;
  if(fDiet==='fisch')return r.ings.some(x=>!x.opt&&dietIng(x.id)==='f')?r:null;
  if(fDiet==='fleisch')return r.ings.some(x=>!x.opt&&dietIng(x.id)==='m')?r:null;
  const ings=[],drop=[];
  for(let x of r.ings){if(fDiet==='vegan'&&VEGAN_SWAP[x.id])x={...x,id:VEGAN_SWAP[x.id],from:x.id};
    if(dietOk(dietIng(x.id),fDiet))ings.push(x);else if(x.opt)drop.push(x);else return null}
  return{...r,ings,drop};
}
// Kennzeichnung fürs Rezept (nach Filter): vegan / vegetarisch / Fisch / Fleisch
function dietTag(r){const c=new Set(r.ings.filter(x=>!x.opt).map(x=>dietIng(x.id)));
  return c.has('m')?'':c.has('f')?'<span class="dtag fish">Fisch</span>':c.has('t')?'<span class="dtag veg">vegetarisch</span>':'<span class="dtag vegan">vegan</span>'}
function setDiet(d){fDiet=d;try{localStorage.setItem('kk-diet',d)}catch(e){}renderDietChips();renderRez()}
function renderDietChips(){const el=$('#fDiet');if(el)el.innerHTML=DIETS.map(([v,t])=>`<button class="chip${v!=='alle'?' dc-'+v:''}" data-d="${v}" aria-pressed="${fDiet===v}">${t}</button>`).join('');
  const lg=$('#logo');if(lg)lg.classList.toggle('flt',fDiet!=='alle')}
function evalR(r,P){
  const f=P/r.srv,have=[],miss=[],low=[];let urg=0,kcal=0,p=0,ch=0,fat=0,can=Infinity;
  for(const x of r.ings){
    const S=src(x.id),g=S.g,need=x.g*f;
    const inv=items.filter(i=>i.ing===S.id).sort((a,b)=>left(a.exp)-left(b.exp))[0];
    const n=(inv&&inv.nut)||K[S.id];
    if(g>0){have.push(x);const d=soonest(S.id);if(d<=4)urg+=(5-Math.max(d,0))*(x.opt?.5:1);
      if(!x.opt){if(g<need*.9)low.push(x);can=Math.min(can,g/(x.g/r.srv))}}
    else if(!x.opt){miss.push(x);can=0}
    if(g>0||!x.opt){kcal+=(n.kcal||0)*x.g/100;p+=(n.p||0)*x.g/100;ch+=(n.ch||0)*x.g/100;fat+=(n.f||0)*x.g/100}
  }
  const req=r.ings.filter(x=>!x.opt).length;
  return{r,have,miss,low,urg,can:can===Infinity?0:Math.floor(can+1e-9),
    score:(req-miss.length)/req*100+urg*12-miss.length*20-low.length*8+have.length*2,
    kcal:Math.round(kcal/r.srv),p:Math.round(p/r.srv),ch:Math.round(ch/r.srv),f:Math.round(fat/r.srv)};
}
function ingChip(x,P,r){
  const S=src(x.id),g=S.g,need=x.g*P/r.srv;
  if(g<=0)return x.opt?'':`<span class="ing red">${esc(K[x.id].name)}${x.from?' <i>statt '+esc(K[x.from].name)+'</i>':''}</span>`;
  const d=soonest(S.id),c=g<need*.9&&!x.opt?'orange':d<=1?'hot':d<=3?'warm':'green';
  return`<span class="ing ${c}">${esc(K[S.id].name)}${S.sub?' <i>statt '+esc(K[x.id].name)+'</i>':x.from?' <i>statt '+esc(K[x.from].name)+'</i>':''}</span>`;
}
function renderRez(){
  $('#pNum').textContent=portions;
  const all=R.map(viewR).filter(Boolean).map(r=>evalR(r,portions)).filter(e=>e.have.length>0&&(!fBreak||BREAKFAST_R.has(e.r.name))&&(!fIng||e.r.ings.some(x=>src(x.id).id===fIng||x.id===fIng)));
  const fehlt=e=>e.miss.length+e.low.length;
  let L=all.filter(e=>fehlt(e)<=fMiss),near=false;
  const by={ablauf:(a,b)=>b.score-a.score,protein:(a,b)=>b.p-a.p||b.score-a.score,kcal:(a,b)=>a.kcal-b.kcal,zeit:(a,b)=>a.r.min-b.r.min};
  if(!L.length&&all.length){L=all.sort(by.ablauf).slice(0,6);near=true}else L.sort(by[fSort]);
  $('#fIng').innerHTML=fIng?`<button class="chip on" id="fIngX">mit ${esc(K[fIng].name)} ${icon('x','sm')}</button>`:'';
  if(fIng)$('#fIngX').onclick=()=>{fIng=null;renderRez()};
  $('#rList').innerHTML=(near?'<p class="note pad">Dafür fehlt noch etwas. Diese Rezepte kommen am nächsten dran:</p>':'')+(L.length?L.map(e=>{
    const urgent=items.filter(i=>e.r.ings.some(x=>src(x.id).id===i.ing)&&left(i.exp)<=2);
    const pc=e.can>=portions?'green':e.can>0?'orange':'red';
    return`<button class="rc" data-r="${e.r.id}">
      <div class="rch"><h3>${esc(e.r.name)}</h3><span class="pill ${pc}">${e.can>0?'reicht für '+Math.min(e.can,20)+(e.can>20?'+':'')+' Port.':'fehlt was'}</span></div>
      <div class="meta">${icon('clock','sm')} ${e.r.min} Min. <span>·</span> ${e.kcal} kcal <span>·</span> ${e.p} g Eiweiß <span class="mute">pro Portion</span>${dietTag(e.r)}</div>
      <div class="ings">${e.r.ings.map(x=>ingChip(x,portions,e.r)).join('')}</div>
      ${urgent.length?`<div class="why">Verbraucht: ${urgent.map(i=>esc(i.name)+' ('+leftTxt(left(i.exp))+')').join(', ')}</div>`:''}
    </button>`}).join(''):`<div class="empty">${items.length?(fDiet!=='alle'?`Mit dem Filter „${DIET_NAME[fDiet]}“ und deinem Vorrat passt gerade kein Rezept. <button class="sec mini" id="fDietX">Filter aus</button>`:'Mit den aktuellen Filtern passt kein Rezept.'):'Noch nichts im Vorrat. Scanne einen Barcode, lies einen Kassenbon ein oder trage etwas unter „Vorrat“ ein.'}</div>`);
  const fx=$('#fDietX');if(fx)fx.onclick=()=>setDiet('alle');
}
function chips(el,opts,get,set){
  el.innerHTML=opts.map(([v,t])=>`<button class="chip" data-v="${v}" aria-pressed="${get()==v}">${t}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;set(isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v);chips(el,opts,get,set);renderRez()};
}
chips($('#fMiss'),[[0,'Alles da'],[1,'max. 1 fehlt'],[2,'max. 2 fehlen'],[9,'alle']],()=>fMiss,v=>fMiss=v);
chips($('#fSort'),[['ablauf','Läuft bald ab'],['protein','Viel Eiweiß'],['kcal','Wenig kcal'],['zeit','Schnell']],()=>fSort,v=>fSort=v);
$('#fBreak').onclick=()=>{fBreak=!fBreak;$('#fBreak').setAttribute('aria-pressed',fBreak);renderRez()};
$('#fDiet').onclick=e=>{const b=e.target.closest('[data-d]');if(b)setDiet(b.dataset.d)};
renderDietChips();
const setPortions=n=>{portions=Math.max(1,Math.min(12,n));store(LSK.srv,portions);renderRez()};
$('#pMinus').onclick=()=>setPortions(portions-1);$('#pPlus').onclick=()=>setPortions(portions+1);

function openR(id,P){
  const r0=R.find(r=>r.id===id),r=viewR(r0)||r0;P=P||portions;const e=evalR(r,P),f=P/r.srv;
  const rows=r.ings.map(x=>{
    const S=src(x.id),need=x.g*f,g=S.g,c=g<=0?(x.opt?'none':'red'):g<need*.9&&!x.opt?'orange':'green';
    const pcs=PIECE.has(x.id)?` <span class="mute">(≈${fmtAmt(Math.max(.25,Math.round(need/pw(x.id)*4)/4),'Stk')})</span>`:'';
    return`<li><span class="dot ${c}"></span><span class="li-n">${Math.round(need)} g ${esc(K[x.id].name)}${x.from?' <span class="mute">statt '+esc(K[x.from].name)+'</span>':''}${pcs}${x.opt?' <span class="mute">optional</span>':''}</span>
      <span class="li-s">${g>0?(S.sub?esc(K[S.id].name)+': ':'da: ')+fmtAmt(g,'g'):x.opt?'':'fehlt'}</span></li>`}).join('');
  const missing=r.ings.filter(x=>!x.opt&&src(x.id).g<x.g*f*.9);
  openD(`<h2>${esc(r.name)}</h2>
  <div class="meta">${icon('clock','sm')} ${r.min} Min. ${BREAKFAST_R.has(r.name)?'<span>·</span> Frühstück':''}${dietTag(r)}</div>
  <div class="stepper big">${icon('users')}<button class="sec" id="dpM" aria-label="weniger Portionen">−</button><b id="dpN">${P}</b><button class="sec" id="dpP" aria-label="mehr Portionen">+</button><span>Portion${P>1?'en':''}</span></div>
  <div class="nut"><div><b>${e.kcal}</b><span>kcal</span></div><div><b>${e.p} g</b><span>Eiweiß</span></div><div><b>${e.ch} g</b><span>Kohlenhydr.</span></div><div><b>${e.f} g</b><span>Fett</span></div></div>
  <p class="note">Nährwerte pro Portion. Mengen unten für ${P} Portion${P>1?'en':''}.</p>
  <h3>Zutaten</h3><ul class="ilist">${rows}</ul>
  ${r.drop&&r.drop.length?`<p class="note">Für „${esc(DIET_NAME[fDiet])}“ weggelassen: ${r.drop.map(x=>esc(K[x.id].name)).join(', ')}</p>`:''}
  ${r.staples?`<p class="note">Aus dem Vorrat: ${esc(r.staples)}</p>`:''}
  <h3>So geht's</h3><ol class="steps">${r.steps.map(s=>{const sk=(r.drop||[]).filter(x=>{const w=K[x.id].name.split(/[ /(,]/)[0];return w.length>=4&&s.toLowerCase().includes(w.toLowerCase().slice(0,4))});
    return`<li>${esc(s)}${sk.length?` <span class="mute">(entfällt: ${sk.map(x=>esc(K[x.id].name)).join(', ')})</span>`:''}</li>`}).join('')}</ol>
  <div class="row"><button class="pri" id="cook">Gekocht: Verbrauch eintragen</button>
  ${missing.length?`<button class="sec" id="toShop">${icon('cart','sm')} Fehlendes auf Einkaufsliste</button>`:''}
  <button class="sec" data-close>Schließen</button></div>`);
  $('#dpM').onclick=()=>openR(id,Math.max(1,P-1));$('#dpP').onclick=()=>openR(id,Math.min(12,P+1));
  $('#cook').onclick=()=>cookDlg(r,P);
  if(missing.length)$('#toShop').onclick=()=>{const n=addShop(missing.map(x=>({name:K[x.id].name,ing:x.id})));toast(n?n+' auf die Einkaufsliste gesetzt':'Steht schon auf der Liste')};
}
$('#rList').onclick=e=>{const b=e.target.closest('.rc');if(b)openR(b.dataset.r)};

// Verbrauch nach dem Kochen: Mengen sind vorausgefüllt (Rezept x Portionen) und änderbar
function cookDlg(r,P){
  const f=P/r.srv;
  const rows=r.ings.map(x=>({x,S:src(x.id)})).filter(o=>o.S.g>0).map(({x,S})=>{
    const inv=items.filter(i=>i.ing===S.id).sort((a,b)=>left(a.exp)-left(b.exp));
    const u=inv[0].unit,stock=fromG(S.g,u,S.id);
    const pre=Math.min(roundU(fromG(x.g*f,u,S.id),u),roundU(stock,u));
    return{x,id:S.id,u,stock,pre}});
  if(!rows.length){toast('Keine dieser Zutaten im Vorrat');return}
  openD(`<h2>Was hast du verbraucht?</h2><p class="note">Vorausgefüllt für ${P} Portion${P>1?'en':''}. Passe an, was du wirklich genommen hast – der Rest bleibt im Vorrat.</p>
  <div class="cook">${rows.map((o,k)=>`<div class="ck"><div><b>${esc(K[o.id].name)}</b><div class="note">Vorrat ${fmtAmt(o.stock,o.u)} → danach <span data-after="${k}">${fmtAmt(Math.max(0,o.stock-o.pre),o.u)}</span></div></div>
    <div class="amt"><input data-c="${k}" inputmode="decimal" value="${String(o.pre).replace('.',',')}" aria-label="verbraucht ${esc(K[o.id].name)}"><span>${o.u==='Pck'?'Pck.':o.u}</span><button class="sec mini" data-all="${k}">alles</button></div></div>`).join('')}</div>
  <div class="row"><button class="pri" id="ckGo">Austragen</button><button class="sec" data-close>Abbrechen</button></div>`);
  const box=$('#dlgIn');
  box.oninput=e=>{const k=e.target.dataset.c;if(k==null)return;const o=rows[k],v=pNum(e.target.value)||0;$(`[data-after="${k}"]`).textContent=fmtAmt(Math.max(0,o.stock-v),o.u)};
  box.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{const k=b.dataset.all,o=rows[k],inp=box.querySelector(`[data-c="${k}"]`);inp.value=String(Math.round(o.stock*100)/100).replace('.',',');inp.dispatchEvent(new Event('input',{bubbles:true}))});
  $('#ckGo').onclick=()=>{
    const undo=snapshot();let gone=0;
    rows.forEach((o,k)=>{const v=pNum(box.querySelector(`[data-c="${k}"]`).value)||0;if(v>0)gone+=consume(o.id,v*unitG(o.u,o.id))});
    save();closeD();renderAll();toast('Verbrauch eingetragen'+(gone?`, ${gone} aufgebraucht`:''),undo)};
}
// Menge (in g bzw. ml) abziehen – zuerst von dem, was am ehesten abläuft, über alle Einheiten hinweg.
function consume(ing,g){
  let rest=g;
  for(const it of items.filter(i=>i.ing===ing).sort((a,b)=>left(a.exp)-left(b.exp))){
    if(rest<=0)break;const have=toG(it),take=Math.min(have,rest);
    it.amt=Math.round((it.amt-fromG(take,it.unit,ing))*1000)/1000;rest-=take;
  }
  const before=items.length;items=items.filter(i=>!(i.ing===ing&&(i.amt<=0.001||toG(i)<1)));
  return before-items.length;
}

// ================= Vorrat =================
let curLoc='kuehl',vSort='ablauf';
function sameNote(i){if(!i.ing)return'';const o=items.filter(x=>x.ing===i.ing);if(o.length<2)return'';
  const u=i.unit,tot=o.reduce((s,x)=>s+fromG(toG(x),u,i.ing),0);return` · ${o.length}× im Vorrat, zusammen ${fmtAmt(roundU(tot,u),u)}`}
// Schrittweite fürs schnelle Ab-/Zubuchen: 100 g / 100 ml, bei kg/l 0,1, bei Stück, Dose, Packung … 1
const stepOf=u=>isCount(u)?1:(u==='g'||u==='ml')?100:.1;
let openSw=null,swHint=false;
function itemRow(i){const d=left(i.exp),c=expCls(d),fr=fillR(i),cn=catName(i.ing),st=fmtAmt(stepOf(i.unit),i.unit);
  return`<div class="sw${openSw===i.id?' open':''}" data-id="${i.id}"><div class="swa" aria-hidden="${openSw===i.id?'false':'true'}">
      <button class="swm" data-sa="minus" tabindex="-1"><b>−</b>${esc(st)}</button><button class="swp" data-sa="plus" tabindex="-1"><b>+</b>${esc(st)}</button><button class="swd" data-sa="del" tabindex="-1">${icon('trash')}Löschen</button></div>
    <button class="it ${c}" data-id="${i.id}">
      <span class="lic loc-${i.loc}">${icon(i.loc)}</span>
      <span class="itx"><span class="n">${esc(i.name)}</span>
        <span class="d">${fmtAmt(i.amt,i.unit)}${i.amt0>i.amt?' von '+fmtAmt(i.amt0,i.unit):''}${cn&&vSort!=='kat'?' · '+esc(cn):''}${i.ing?'':' · ohne Zuordnung'}${esc(sameNote(i))}</span>
        <span class="bar"><i class="${fillCls(fr)}" style="width:${Math.round(fr*100)}%"></i></span></span>
      <span class="pill ${c}">${leftShort(d,i.exp)}</span></button></div>`}
function renderVorrat(){
  const food=items.filter(i=>!isNF(i.ing));
  $('#segLoc').innerHTML=[...LOCS,{id:'alle',name:'Alle'}].map(l=>{const n=l.id==='alle'?food.length:food.filter(i=>i.loc===l.id).length;
    return`<button class="seg loc-${l.id}" data-l="${l.id}" aria-pressed="${curLoc===l.id}">${l.id!=='alle'?icon(l.id):''}<span>${l.lab||l.name}</span><b>${n}</b></button>`}).join('');
  $$('#vSort .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vSort));
  const all=items.filter(i=>curLoc==='alle'||i.loc===curLoc);
  let L=all.filter(i=>!isNF(i.ing));const NFL=all.filter(i=>isNF(i.ing));
  const byExp=(a,b)=>left(a.exp)-left(b.exp)||a.name.localeCompare(b.name,'de');
  const nfBox=NFL.length?`<details class="nfbox" ${nfOpenV?'open':''} id="vNF"><summary>Nicht essbar <b>${NFL.length}</b><small>Drogerie, Haushalt, Tierfutter – zählt nicht als Vorrat</small></summary>${NFL.sort((a,b)=>a.name.localeCompare(b.name,'de')).map(itemRow).join('')}</details>`:'';
  if(!L.length){$('#kList').innerHTML=`<div class="empty">${curLoc==='alle'?'Noch nichts eingetragen.':curLoc==='suess'?'Noch keine Süßigkeiten eingetragen. Schokolade, Kekse, Chips & Co. landen beim Bon-Einlesen automatisch hier.':'Hier ist noch nichts. Tippe auf „Eintragen“ oder scanne einen Barcode.'}</div>`+nfBox;return}
  if(vSort==='kat'){const order=Object.keys(CATS);const g={};for(const i of L){const c=catOf(i.ing)||'_';(g[c]=g[c]||[]).push(i)}
    $('#kList').innerHTML=[...order,'_'].filter(c=>g[c]).map(c=>`<h4 class="grp">${esc(c==='_'?'Ohne Zuordnung':CATS[c][0])} <span>${g[c].length}</span></h4>`+g[c].sort(byExp).map(itemRow).join('')).join('')+nfBox;return}
  L.sort(vSort==='name'?(a,b)=>a.name.localeCompare(b.name,'de'):byExp);
  $('#kList').innerHTML=(swHint&&L.length?'<p class="note swhint">Tipp: Eintrag nach links wischen für −/+ und Löschen.</p>':'')+L.map(itemRow).join('')+nfBox;
}
let nfOpenV=false,nfOpenB=false;
$('#kList').addEventListener('toggle',e=>{if(e.target.id==='vNF')nfOpenV=e.target.open},true);
$('#vSort').onclick=e=>{const b=e.target.closest('.chip');if(b){vSort=b.dataset.v;renderVorrat()}};
$('#segLoc').onclick=e=>{const b=e.target.closest('.seg');if(b){curLoc=b.dataset.l;renderVorrat()}};
$('#kList').onclick=e=>{
  const a=e.target.closest('[data-sa]');if(a){swAct(a.closest('.sw').dataset.id,a.dataset.sa);return}
  const b=e.target.closest('.it');if(!b)return;
  if(Date.now()-swEnd<400)return;                                   // Klick direkt nach dem Wischen ignorieren
  if(openSw){closeSw();return}                                      // offene Zeile: Tippen schließt sie nur
  editDlg(items.find(i=>i.id===b.dataset.id))};
// ---- Seitlich wischen: −/+ und Löschen ----
const SWW=222;let drag=null,swEnd=0;
function closeSw(){if(!openSw)return false;const el=$(`.sw[data-id="${openSw}"]`);if(el){el.classList.remove('open');el.querySelector('.swa').setAttribute('aria-hidden','true')}openSw=null;return true}
function swAct(id,act){const i=items.find(x=>x.id===id);if(!i)return;const undo=snapshot();
  if(act==='del'){items=items.filter(x=>x.id!==id);openSw=null;save();renderAll();toast(i.name+' gelöscht',undo);return}
  const st=stepOf(i.unit),v=Math.round((i.amt+(act==='plus'?st:-st))*1000)/1000;
  if(v<=0){items=items.filter(x=>x.id!==id);openSw=null;save();renderAll();toast(i.name+' aufgebraucht – ausgetragen',undo);return}
  i.amt=v;if(v>i.amt0)i.amt0=v;save();renderAll();toast(`${i.name}: noch ${fmtAmt(v,i.unit)}`,undo)}
$('#kList').addEventListener('pointerdown',e=>{const it=e.target.closest('.sw>.it');if(!it||e.button>0)return;const sw=it.parentElement;
  drag={sw,it,x:e.clientX,y:e.clientY,base:sw.classList.contains('open')?-SWW:0,dx:0,mode:null,id:e.pointerId}});
$('#kList').addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.mode){if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.2){drag.mode='h';try{drag.it.setPointerCapture(e.pointerId)}catch(_){}drag.it.style.transition='none';
      if(openSw&&openSw!==drag.sw.dataset.id)closeSw()}else if(Math.abs(dy)>8)drag.mode='v'}
  if(drag.mode!=='h')return;e.preventDefault();drag.dx=dx;
  drag.it.style.transform=`translateX(${Math.min(12,Math.max(-SWW-36,drag.base+dx))}px)`});
const endDrag=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.mode!=='h')return;
  d.it.style.transition='';d.it.style.transform='';const open=d.base+d.dx<-SWW/3;swEnd=Date.now();
  d.sw.classList.toggle('open',open);d.sw.querySelector('.swa').setAttribute('aria-hidden',open?'false':'true');
  openSw=open?d.sw.dataset.id:(openSw===d.sw.dataset.id?null:openSw);
  if(open&&swHint){swHint=false;try{localStorage.setItem('kk-swhint','1')}catch(_){}const h=$('.swhint');if(h)h.remove()}};
$('#kList').addEventListener('pointerup',endDrag);$('#kList').addEventListener('pointercancel',endDrag);
document.addEventListener('pointerdown',e=>{if(openSw&&!e.target.closest('.sw.open'))closeSw()},true);
$('#addBtn').onclick=()=>editDlg(null);
$('#cat').innerHTML=Object.values(K).map(c=>`<option value="${esc(c.name)}">`).join('');

// Bearbeiten / Eintragen: Ort, Rest-Menge, Datum, „Immer im Haus“
function editDlg(it,pre){
  const isNew=!it;const o=it?clone(it):Object.assign({id:uid(),name:'',ing:null,loc:curLoc==='alle'?'kuehl':curLoc,locTouched:!pre&&curLoc!=='alle',amt:1,unit:'Stk',exp:'',added:today()},pre||{});
  let prevUnit=o.unit;
  const isStaple=()=>o.ing&&staples.some(s=>s.ing===o.ing);
  openD(`<h2>${isNew?'Eintragen':esc(o.name)}</h2>
  ${o.brand||o.ean?`<p class="note">${esc([o.brand,o.ean&&'Barcode '+o.ean].filter(Boolean).join(' · '))}</p>`:''}
  <label class="lbl" for="eName">Name</label><input id="eName" list="cat" value="${esc(o.name)}" placeholder="z. B. Paprika" autocomplete="off">
  <label class="lbl" for="eIng">Zählt in Rezepten als</label><select id="eIng">${catOpts(o.ing)}</select>
  <div class="lbl">Ort</div><div class="segs" id="eLoc">${LOCS.map(l=>`<button class="seg loc-${l.id}" data-l="${l.id}" aria-pressed="${o.loc===l.id}">${icon(l.id)}<span>${l.lab}</span></button>`).join('')}</div>
  <div class="lbl">${isNew?'Menge':'Noch übrig'}</div>
  <div class="amt"><input id="eAmt" inputmode="decimal" value="${String(Math.round(o.amt*100)/100).replace('.',',')}" aria-label="Menge"><select id="eUnit" aria-label="Einheit">${unitOpts(o.unit)}</select></div>
  ${isNew?'':`<div class="quick" id="eQ"><button class="sec" data-q="0">Alles verbraucht</button><button class="sec" data-q=".5">Hälfte davon</button><button class="sec" data-q="step" id="eStep"></button><button class="sec" data-q="plus" id="ePlus"></button><button class="sec" data-q="full">Wieder voll</button></div>
  <p class="note">Ursprünglich ${fmtAmt(o.amt0,o.unit)}${o.added?' · eingetragen am '+pd(o.added).toLocaleDateString('de-DE'):''}</p>`}
  <label class="lbl" for="eDate">Haltbar bis</label><input id="eDate" type="date" value="${esc(o.exp||'')}">
  <div class="quick" id="eD">${[2,3,5,7,14,30,90].map(d=>`<button class="sec" data-d="${d}">+${d}</button>`).join('')}</div>
  <p class="note" id="eHint"></p>
  <label class="tog"><input type="checkbox" id="eStaple" ${isStaple()?'checked':''} ${o.ing?'':'disabled'}> <span>Immer im Haus haben – Bescheid geben, wenn es knapp wird</span></label>
  <div class="row"><button class="pri" id="eSave">${isNew?'Eintragen':'Speichern'}</button>${isNew?'':'<button class="sec danger" id="eDel">Weggeworfen / leer</button>'}<button class="sec" data-close>Abbrechen</button></div>`);
  const setIng=(id,fromName)=>{o.ing=id||null;$('#eIng').value=o.ing||'';$('#eStaple').disabled=!o.ing;$('#eStaple').checked=!!isStaple();
    if(isNew&&o.ing){if(!o.locTouched)setLoc(isTK($('#eName').value)?'tk':defLoc(o.ing),true);if(!o.expTouched)$('#eDate').value=defExp(o.ing,o.loc);
      if(!o.amtTouched){const sz=fromName?sizeOf($('#eName').value):null;if(sz){$('#eAmt').value=String(sz.amt).replace('.',',');$('#eUnit').value=sz.unit}
        else{$('#eUnit').value=defUnit(o.ing)}prevUnit=$('#eUnit').value;stepLbl()}}};
  const stepLbl=()=>{const b=$('#eStep');if(!b)return;const u=$('#eUnit').value,t=isCount(u)?'1':(u==='g'||u==='ml')?'100 '+u:'0,1 '+u;b.textContent='−'+t;$('#ePlus').textContent='+'+t};
  // Einheit wechseln: Menge umrechnen (z. B. 1500 g -> 1,5 kg; 1 Pck Toast -> 20 Scheiben)
  $('#eUnit').onchange=()=>{const nu=$('#eUnit').value,cur=pNum($('#eAmt').value);const ing=$('#eIng').value||o.ing;
    if(cur!=null&&cur>0){$('#eAmt').value=String(roundU(fromG(cur*unitG(prevUnit,ing),nu,ing),nu)).replace('.',',')}prevUnit=nu;stepLbl()};
  function setLoc(l,silent){const was=o.loc;o.loc=l;$$('#eLoc .seg').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));
    if(l==='tk'&&was!=='tk'&&!silent){const d=left($('#eDate').value);if(d<30){$('#eDate').value=addDays(90);$('#eHint').textContent='Im Tiefkühler hält es länger: Datum auf +90 Tage gesetzt.'}}}
  stepLbl();
  $('#eName').oninput=()=>{const v=$('#eName').value,m=match(v);if(m&&m!==o.ing)setIng(m,true);if(isNew&&!o.locTouched&&isTK(v))setLoc('tk')};
  $('#eIng').onchange=()=>setIng($('#eIng').value,false);
  $('#eLoc').onclick=e=>{const b=e.target.closest('.seg');if(b){o.locTouched=true;setLoc(b.dataset.l)}};
  $('#eAmt').oninput=()=>{o.amtTouched=true};
  $('#eDate').oninput=()=>{o.expTouched=true};
  $('#eD').onclick=e=>{const d=e.target.dataset.d;if(d){$('#eDate').value=addDays(+d);o.expTouched=true}};
  if(!isNew)$('#eQ').onclick=e=>{const q=e.target.dataset.q;if(q==null)return;const cur=pNum($('#eAmt').value)||0;
    const u=$('#eUnit').value,full=fromG(o.amt0*unitG(o.unit,o.ing),u,o.ing),st=isCount(u)?1:(u==='g'||u==='ml')?100:.1;
    const v=q==='full'?roundU(full,u):q==='step'?Math.max(0,Math.round((cur-st)*100)/100):q==='plus'?Math.round((cur+st)*100)/100:q==='0'?0:roundU(cur*.5,u);$('#eAmt').value=String(v).replace('.',',')};
  $('#eSave').onclick=()=>{
    const name=$('#eName').value.trim();if(!name){$('#eName').focus();return}
    const amt=pNum($('#eAmt').value),unit=$('#eUnit').value;
    const undo=snapshot();
    // „Immer im Haus“
    const st=$('#eStaple').checked,ing=$('#eIng').value||null;
    if(ing&&st&&!staples.some(s=>s.ing===ing))staples.push(stapleDef(ing));
    if(ing&&!st)staples=staples.filter(s=>s.ing!==ing);
    if(!isNew&&(amt==null||amt<=0)){items=items.filter(i=>i.id!==o.id);save();closeD();renderAll();toast(name+' ausgetragen',undo);return}
    const rec={...o,name:isNew?cleanName(name):name,ing,unit,amt:amt==null||amt<=0?1:amt,exp:$('#eDate').value};
    delete rec.amtTouched;delete rec.expTouched;delete rec.locTouched;
    rec.amt0=isNew?rec.amt:Math.max(rec.amt,roundU(fromG(o.amt0*unitG(it.unit,it.ing||ing),unit,ing),unit));
    if(isNew){items.push(rec);recordBuy([rec])}else items[items.findIndex(i=>i.id===o.id)]=rec;
    if(!isNew&&it.ing!==ing)learn(name,{ing,loc:rec.loc});
    save();closeD();renderAll();toast(isNew?name+' eingetragen':'Gespeichert',undo)};
  if(!isNew)$('#eDel').onclick=()=>{const undo=snapshot();items=items.filter(i=>i.id!==o.id);save();closeD();renderAll();toast(o.name+' entfernt',undo)};
  if(isNew&&!o.name)setTimeout(()=>$('#eName').focus(),50);
  if(isNew&&o.ing&&!o.exp)setIng(o.ing,false);
}

// ================= Barcode-Scan + Open Food Facts =================
let qr=null;
async function stopScan(){$('#scan').classList.add('hide');if(qr){try{await qr.stop()}catch(e){}try{qr.clear()}catch(e){}qr=null}}
$('#scanX').onclick=stopScan;
$('#scanBtn').onclick=async()=>{
  if(!window.Html5Qrcode){toast('Scanner konnte nicht geladen werden.');return}
  $('#scan').classList.remove('hide');$('#scanMsg').textContent='Barcode in den Rahmen halten';
  const F=Html5QrcodeSupportedFormats;
  qr=new Html5Qrcode('reader',{formatsToSupport:[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E],experimentalFeatures:{useBarCodeDetectorIfSupported:true},verbose:false});
  let done=false;
  try{await qr.start({facingMode:'environment'},{fps:12,qrbox:(w,h)=>({width:Math.min(300,w*.85)|0,height:Math.min(160,h*.4)|0})},
      async code=>{if(done)return;done=true;if(navigator.vibrate)navigator.vibrate(60);await stopScan();lookup(code)},()=>{});
  }catch(err){$('#scanMsg').textContent='Kamera nicht verfügbar. Bitte den Kamerazugriff für die App erlauben.'}
};
async function lookup(ean){
  let p=prodCache[ean];
  if(!p){
    openD(`<h2>Suche Produkt …</h2><p class="note">Barcode ${esc(ean)}</p>`);
    try{
      const ctl=new AbortController();setTimeout(()=>ctl.abort(),8000);
      const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(ean)+'.json?fields=product_name,product_name_de,generic_name_de,brands,quantity,nutriments,categories_tags',{signal:ctl.signal});
      const j=await r.json();
      if(j&&j.status===1&&j.product){const q=j.product,n=q.nutriments||{};
        p={name:(q.product_name_de||q.product_name||q.generic_name_de||'').trim(),brand:(q.brands||'').split(',')[0].trim(),qty:q.quantity||'',
           cats:(q.categories_tags||[]).join(' '),nut:{kcal:num(n['energy-kcal_100g']),p:num(n.proteins_100g),ch:num(n.carbohydrates_100g),f:num(n.fat_100g)}};
        if(Object.values(p.nut).every(v=>v===null))p.nut=null;prodCache[ean]=p;saveP();}
    }catch(e){}
  }
  p=p||{name:''};
  const ing=p.name?(matchInfo(p.name).score>=.75?matchInfo(p.name).id:matchInfo(p.name+' '+(p.cats||'').replace(/[a-z]{2}:/g,' ').replace(/-/g,' ')).id):null;
  const sz=sizeOf(p.qty||'')||sizeOf(p.name);
  const nut=p.nut&&p.nut.kcal!=null?{kcal:p.nut.kcal||0,p:p.nut.p||0,ch:p.nut.ch||0,f:p.nut.f||0}:null;
  editDlg(null,{name:p.name,ing,loc:isTK(p.name+' '+(p.cats||''))?'tk':defLoc(ing),ean,brand:p.brand,nut,amt:sz?sz.amt:1,unit:sz?sz.unit:defUnit(ing)});
  if(!p.name)toast('Produkt nicht gefunden – bitte Namen eintragen');
}

// ================= Einkaufsliste =================
function addShop(list){let n=0;for(const o of list){const k=o.ing||nameKey(o.name);
  if(shop.some(s=>!s.done&&(s.ing||nameKey(s.name))===k))continue;shop.push({id:uid(),name:o.name,ing:o.ing||null,done:false});n++}
  save();renderShop();return n}
function renderShop(){
  const open=shop.filter(s=>!s.done).length;
  $('#sCount').textContent=open?open+' offen':'';
  $('#sList').innerHTML=shop.length?shop.map(s=>`<label class="sh ${s.done?'done':''}"><input type="checkbox" data-s="${s.id}" ${s.done?'checked':''}><span>${esc(s.name)}</span><button class="x" data-sd="${s.id}" aria-label="${esc(s.name)} löschen">${icon('x')}</button></label>`).join('')
    :'<p class="note">Leer. Fehlendes aus Rezepten oder knappe Vorräte aus dem Check landen hier.</p>';
}
$('#sAdd').onclick=()=>{const n=$('#sName').value.trim();if(!n)return;addShop([{name:n,ing:match(n)}]);$('#sName').value=''};
$('#sName').onkeydown=e=>{if(e.key==='Enter')$('#sAdd').click()};
$('#sList').onchange=e=>{const s=shop.find(x=>x.id===e.target.dataset.s);if(s){s.done=e.target.checked;save();renderShop()}};
$('#sList').onclick=e=>{const b=e.target.closest('[data-sd]');if(b){e.preventDefault();shop=shop.filter(s=>s.id!==b.dataset.sd);save();renderShop()}};
$('#sCopy').onclick=async()=>{const t=shop.filter(s=>!s.done).map(s=>s.name).join('\n');if(!t){toast('Nichts offen');return}
  toast(await copyText(t)?'Liste kopiert – in der Netto-App einfügen':'Kopieren ging nicht')};
$('#sClear').onclick=()=>{const undo=snapshot();shop=shop.filter(s=>!s.done);save();renderShop();toast('Erledigte gelöscht',undo)};

// ================= Check (Ampel) =================
function renderCheck(){
  const c=counts();
  const sub=(a,at,b,bt)=>[a?a+' '+at:'',b?b+' '+bt:''].filter(Boolean).join('<br>')||'—';
  $('#lights').innerHTML=`<div class="light red"><b>${c.expRed+c.stRed}</b><span>${sub(c.expRed,'läuft ab',c.stRed,'leer')}</span></div>
    <div class="light orange"><b>${c.expOrange+c.stOrange}</b><span>${sub(c.expOrange,'bald fällig',c.stOrange,'knapp')}</span></div>
    <div class="light green"><b>${c.green+c.stGreen}</b><span>alles gut</span></div>`;
  const exp=items.filter(i=>['red','orange'].includes(expCls(left(i.exp)))).sort((a,b)=>left(a.exp)-left(b.exp));
  $('#cExp').innerHTML=exp.length?exp.map(i=>{const d=left(i.exp),cl=expCls(d);return`<div class="crow"><span class="dot ${cl}"></span>
    <span class="cn"><b>${esc(i.name)}</b><span class="note">${LOCN[i.loc]} · ${fmtAmt(i.amt,i.unit)} · ${leftTxt(d)}</span></span>
    ${i.ing?`<button class="sec mini" data-ri="${i.ing}">Rezepte</button>`:''}<button class="sec mini" data-ei="${i.id}">Ändern</button></div>`}).join('')
    :'<p class="note">Nichts läuft in den nächsten 3 Tagen ab.</p>';
  $('#cSt').innerHTML=staples.length?staples.map((s,k)=>{const st=stapleState(s);return`<div class="crow"><span class="dot ${st.cls}"></span>
    <span class="cn"><b>${esc(K[s.ing]?K[s.ing].name:s.ing)}</b><span class="note">${esc(st.txt)}</span></span>
    <span class="minf" title="Ab dieser Menge gilt es als knapp"><span class="note">min.</span><input data-mi="${k}" inputmode="decimal" value="${String(s.min).replace('.',',')}" aria-label="Mindestmenge ${esc(K[s.ing]?K[s.ing].name:'')}"><span class="note">${s.unit}</span></span>
    <button class="x" data-sx="${k}" aria-label="entfernen">${icon('x')}</button></div>`}).join('')
    :'<p class="note">Noch keine Stammartikel. Füge unten welche hinzu oder nimm ein fertiges Set.</p>';
  $('#cSt').classList.toggle('stl',staples.length>0);
  $('#cAddSel').innerHTML=catOpts('','Zutat wählen …');
  // Was oft gekauft wird, aber noch kein Stammartikel ist
  const cnt={};for(const h of hist)if(h.d>=addDays(-60))cnt[h.ing]=(cnt[h.ing]||0)+1;
  const sug=Object.entries(cnt).filter(([i,n])=>n>=3&&K[i]&&catOf(i)!=='nonfood'&&!staples.some(s=>s.ing===i)).sort((a,b)=>b[1]-a[1]).slice(0,8);
  $('#cSug').innerHTML=sug.length?`<h3>Kaufst du oft</h3><p class="note">In den letzten 60 Tagen mehrmals gekauft – als „Immer im Haus“ übernehmen?</p><div class="chips wrapc">${sug.map(([i,n])=>`<button class="chip" data-sg="${i}">+ ${esc(K[i].name)} <span class="mute">${n}×</span></button>`).join('')}</div>`:'';
}
$('#cExp').onclick=e=>{const r=e.target.closest('[data-ri]'),ed=e.target.closest('[data-ei]');
  if(r){fIng=r.dataset.ri;fMiss=9;chips($('#fMiss'),[[0,'Alles da'],[1,'max. 1 fehlt'],[2,'max. 2 fehlen'],[9,'alle']],()=>fMiss,v=>fMiss=v);show('rez');renderRez()}
  if(ed)editDlg(items.find(i=>i.id===ed.dataset.ei))};
$('#cSt').onchange=e=>{const k=e.target.dataset.mi;if(k!=null){const v=pNum(e.target.value);if(v!=null&&v>=0){staples[k].min=v;save();renderAll()}}};
$('#cSt').onclick=e=>{const b=e.target.closest('[data-sx]');if(b){const undo=snapshot();staples.splice(+b.dataset.sx,1);save();renderAll();toast('Entfernt',undo)}};
$('#cSug').onclick=e=>{const b=e.target.closest('[data-sg]');if(!b)return;const ing=b.dataset.sg;if(!staples.some(s=>s.ing===ing)){staples.push(stapleDef(ing));save();renderAll();toast(K[ing].name+' ist jetzt Stammartikel')}};
$('#cAdd').onclick=()=>{const ing=$('#cAddSel').value;if(!ing||staples.some(s=>s.ing===ing))return;
  staples.push(stapleDef(ing));save();renderAll()};
const addSet=set=>{let n=0;for(const[ing,min,unit]of set)if(!staples.some(s=>s.ing===ing)){staples.push({ing,min,unit});n++}save();renderAll();toast(n?n+' Stammartikel hinzugefügt':'Schon alle drin')};
$('#cSetB').onclick=()=>addSet(BREAKFAST);$('#cSetG').onclick=()=>addSet(BASICS);
$('#cShop').onclick=()=>{const low=staples.filter(s=>stapleState(s).cls!=='green').map(s=>({name:K[s.ing].name,ing:s.ing}));
  if(!low.length){toast('Alles ausreichend da');return}const n=addShop(low);toast(n?n+' auf die Einkaufsliste gesetzt':'Steht schon alles auf der Liste')};

// ================= Kassenbon / Einkauf einlesen =================
// Bon-Zeilen ohne Ware (Pfand, Rabatte, Zahlung …) – Wortgrenzen, damit „Hähnchenbrust“, „Pfannengemüse“, „Kasseler“ nicht rausfallen
const SKIP=/pfand|leergut|rabatt|(^|[\s\-])(leerg|coupon|gutschein|summe|kartenzahlung|zahlung|rueckgeld|mwst|brutto|netto|ersparnis|payback|punkte|bonus|steuer|ust|filiale|kasse|beleg|terminal|datum|eur|euro)\b/;
// Texterkennungs-Fehler in Produktnamen korrigieren: „4509“ -> „450g“, „Minis37,5>9“ -> „37,5g“, „ı“ -> „i“
const ocrFix=n=>n.replace(/ı/g,'i').replace(/(\d)\s?,\s(\d)/g,'$1,$2').replace(/(\d{2,4})9(?=\s|$)/g,'$1g').replace(/[>›»]9(?=\s|$)/g,'g').replace(/^[^A-Za-zÄÖÜäöü0-9]+/,'').trim();
function parseBon(text,ocr){
  const L=String(text).split(/\r?\n/).map(l=>l.replace(/[|_~]+/g,' ').trim()).filter(Boolean);
  const out=[];let qty=1,inItems=false,last=null,lastSkip=false;
  for(const raw of L){
    const l=raw.replace(/(\d)\s?[,.;]\s?(\d\d)(?!\d)/g,'$1,$2');   // „2.69“, „2 ,69“, „0;99“ -> „2,69“
    const n=norm(l).replace(/\s+/g,' ');
    if(/^(summe|zu zahlen|gesamt|total)\b/.test(n))break;
    const l1=l.replace(/\s+/g,' ');
    // REWE & Co.: Menge/Gewicht steht UNTER dem Artikel – „2 Stk x 2,39“, „0,480 kg x 1,29 EUR/kg“
    const qa=l1.match(/^(\d{1,3})\s*(stk|stck|st|5tk)\.?\s*[x×X*]\s*-?\d+,\d\d\b/i);
    if(qa){if(last&&!lastSkip)last.qty=+qa[1];continue}
    const wa=l1.match(/^(\d{1,3}[,.]\d{1,3})\s*kg\s*[x×X*]\s*\d+,\d\d\s*(eur|€)?\s*\/\s*kg/i);
    if(wa){if(last&&!lastSkip)last.w=parseFloat(wa[1].replace(',','.'));continue}
    // Netto & Co.: Menge steht ÜBER dem Artikel – „3 x 0,49“
    const q=l1.match(/^(\d{1,2})\s*[x×X*]\s*-?\d+,\d\d\b/);if(q){qty=+q[1];inItems=true;continue}
    if(inItems&&SKIP.test(n)){qty=1;lastSkip=true;continue}       // Pfand-/Leergut-/Rabattzeile samt ihrer Mengenzeile überspringen
    let name,price=null,tax='';
    const gap=ocr&&l.match(/^(.*?[A-Za-zÄÖÜäöüß].*?)\s{3,}(.*)$/);    // Foto: Name | große Lücke | Preis
    if(gap){name=gap[1];const pm=gap[2].match(/(-?\d{1,3},\d\d)/);if(pm)price=parseFloat(pm[1].replace(',','.'));const tm=gap[2].match(/\b([AB48])\s*$/i);if(tm)tax=tm[1]}
    else{const m=l.replace(/\s+/g,' ').match(/^(.+?)\s+(-?\d{1,3},\d\d)\s*[*"°]?\s*([AaBb48])?\s*$/);if(!m)continue;name=m[1];price=parseFloat(m[2].replace(',','.'));tax=m[3]||''}
    if(ocr)name=ocrFix(name);
    name=name.replace(/\s+/g,' ').replace(/\s+(DS|ST|FL|STK|BT|PK|GL|SB)$/i,'').trim();
    if(price==null&&!inItems)continue;                              // ohne Preis nur innerhalb des Artikelblocks
    if((price!=null&&price<=0)||SKIP.test(norm(name))||!/[a-zäöüß]{3}/i.test(name)){qty=1;lastSkip=true;continue}
    inItems=true;
    tax=String(tax).toUpperCase().replace('8','B').replace('4','A');
    last={name,qty,price,tax};out.push(last);qty=1;lastSkip=false;
  }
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
  const tot=W*H;let lo=0,hi=255,acc=0;for(;lo<255;lo++){acc+=hist[lo];if(acc>tot*.03)break}acc=0;for(;hi>0;hi--){acc+=hist[hi];if(acc>tot*.03)break}
  const k=255/Math.max(1,hi-lo);
  for(let i=0;i<p.length;i+=4){const v=Math.max(0,Math.min(255,(p[i]-lo)*k));p[i]=p[i+1]=p[i+2]=v}
  cx.putImageData(d,0,0);return cv;
}
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Texterkennung konnte nicht geladen werden'));document.head.appendChild(s)});
const prog=v=>{const b=$('#ocrBar');if(v==null){b.classList.add('hide');return}b.classList.remove('hide');b.firstElementChild.style.width=Math.round(v*100)+'%'};
async function ocrText(blob){
  if(!window.Tesseract)await loadScript('vendor/tesseract/tesseract.min.js');
  const base=new URL('vendor/tesseract/',location.href).href;
  const cv=prepImg(await loadImg(blob));
  const w=await Tesseract.createWorker('deu',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base.replace(/\/$/,''),workerBlobURL:false,
    logger:m=>{if(m.status==='recognizing text')prog(.15+m.progress*.85);else if(/load|init/.test(m.status||''))prog(.05+(m.progress||0)*.1)}});
  try{await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});const r=await w.recognize(cv);return r.data.text}
  finally{w.terminate()}
}
async function handleBon(file){
  show('ein');prog(.02);
  const isPdf=file.type==='application/pdf'||/\.pdf$/i.test(file.name||'');
  $('#pMsg').textContent=isPdf?'Kassenbon wird gelesen …':'Texterkennung läuft – das dauert beim ersten Mal ein paar Sekunden …';
  try{
    const t=isPdf?await pdfText(new Uint8Array(await file.arrayBuffer())):await ocrText(file);
    window.__kkLast=t;const L=parseBon(t,!isPdf);prog(null);
    if(!L.length){$('#pMsg').textContent='Auf dem Bon wurden keine Artikel gefunden. Tipp: Bon flach hinlegen, gut ausleuchten, ganz ins Bild nehmen.';return}
    check(L,true);
  }catch(e){prog(null);$('#pMsg').textContent='Konnte nicht gelesen werden: '+(e.message||e)}
}
$('#bon').onchange=e=>{const f=e.target.files[0];if(f)handleBon(f);e.target.value=''};
$('#bonCam').onchange=e=>{const f=e.target.files[0];if(f)handleBon(f);e.target.value=''};
window.kkSharedFile=json=>{try{const o=JSON.parse(json);const bin=atob(o.b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  closeD();handleBon(new File([u],o.name||'geteilt',{type:o.mime||''}))}catch(e){toast('Geteilte Datei nicht lesbar')}};
window.kkSharedPdf=b64=>window.kkSharedFile(JSON.stringify({b64,mime:'application/pdf',name:'bon.pdf'}));

let diff=[],dupBon=null,curBonKeys=null;
function check(lines,fromBon){
  const seen=new Set();
  let src=fromBon?lines:lines.map(l=>l.replace(/^[\s\-•*·–]+/,'').replace(/^(\d+)\s*(x|×)\s+/i,(m,a)=>'').trim()).filter(l=>l.length>1&&!/^https?:/i.test(l)).map(name=>({name,qty:1}));
  // Gleicher Artikel mehrmals auf dem Bon -> eine Zeile mit Gesamtmenge
  const byKey=new Map();
  for(const o of src){const k=nameKey(cleanName(o.name));const p=byKey.get(k);
    if(p){p.qty+=(o.qty||1);p.lines=(p.lines||1)+1;if(o.price!=null)p.price=(p.price||0)+o.price;if(o.w)p.w=(p.w||0)+o.w}else byKey.set(k,{...o,qty:o.qty||1})}
  src=[...byKey.values()];
  // Wurde dieser Bon schon einmal eingelesen? (gleiche Artikel innerhalb von 21 Tagen)
  dupBon=null;
  if(fromBon&&src.length>=3){const keys=new Set(src.map(o=>nameKey(cleanName(o.name))));
    for(const b of bons){if(b.d<addDays(-21))continue;const inter=b.k.filter(k=>keys.has(k)).length,sim=inter/Math.max(keys.size,b.k.length);
      if(sim>=.75){dupBon=b;break}}}
  curBonKeys=fromBon?src.map(o=>nameKey(cleanName(o.name))):null;
  diff=src.map(o=>{const mi=matchInfo(o.name);const ing=(mi.id==='nonfood'&&mi.score<.75)?null:mi.id;const key=ing||nameKey(o.name);if(!fromBon&&seen.has(key))return null;seen.add(key);
    const sz=sizeOf(o.name);let amt=1,unit='Stk';
    if(o.w){const g=Math.round(o.w*1000);if(g>=1000){amt=Math.round(o.w*1000)/1000;unit='kg'}else{amt=g;unit='g'}}
    else if(sz&&sz.unit!=='Stk'){amt=Math.round(sz.amt*(o.qty||1)*1000)/1000;unit=sz.unit}else if(sz){amt=sz.amt*(o.qty||1);unit='Stk'}else{amt=o.qty||1;unit=defUnit(ing)}
    const there=items.some(i=>ing?i.ing===ing:nameKey(i.name)===nameKey(o.name));
    const sure=mi.score>=.75,guess=!sure&&!!ing;
    const nonfood=catOf(ing)==='nonfood';
    const take=dupBon?false:nonfood?false:((sure||(guess&&mi.score>=.65))||(!ing&&o.tax==='B')||!fromBon);
    const loc=mi.loc||(isTK(o.name)?'tk':defLoc(ing));
    return{name:o.name,qty:o.qty||1,lines:o.lines||1,ing,sure,guess,learned:mi.learned,there,take,amt,unit,loc,exp:defExp(ing,loc),tax:o.tax,bought:ing?buyCount(ing):0}}).filter(Boolean);
  renderDiff();
  // Unbekannte Lebensmittel online nachschlagen (nur als Vorschlag)
  if(fromBon&&navigator.onLine!==false){const unk=diff.map((d,k)=>[d,k]).filter(([d])=>!d.ing&&d.tax!=='A').slice(0,8);
    unk.forEach(async([d,k])=>{const g=await offGuess(d.name);if(g&&diff[k]===d&&!d.ing&&!d.changed){d.ing=g;d.guess=true;d.off=true;d.loc=isTK(d.name)?'tk':defLoc(g);d.exp=defExp(g,d.loc);if(catOf(g)!=='nonfood')d.take=true;renderDiff()}})}
}
function renderDiff(){
  const nRec=diff.filter(d=>d.ing).length,nRez=diff.filter(d=>d.ing&&IN_RECIPES.has(d.ing)).length,nNon=diff.filter(d=>catOf(d.ing)==='nonfood').length;
  $('#pDup').classList.toggle('hide',!dupBon);
  if(dupBon)$('#pDup').innerHTML=`<b>Dieser Bon wurde schon eingelesen</b> – am ${esc(pd(dupBon.d).toLocaleDateString('de-DE'))} mit ${dupBon.k.length} Artikeln. Damit nichts doppelt im Vorrat landet, ist nichts angehakt. Wenn du wirklich noch einmal dasselbe gekauft hast, hake die Artikel an.`;
  const nFood=diff.length-nNon,nFoodRec=nRec-nNon;
  $('#pMsg').textContent=diff.length?`${diff.length} Artikel gelesen: ${nFood} Lebensmittel, davon ${nFoodRec} erkannt (${nRez} kommen in Rezepten vor)${nNon?`. ${nNon} nicht essbare Artikel aussortiert`:''}. Zuordnung prüfen, Haken setzen, übernehmen.`:'Keine Produkte gefunden.';
  const row=(d,k)=>{const tag=d.changed?(d.ing?['','zugeordnet']:['unk','nicht in Rezepten']):d.sure?['','erkannt']:d.guess?['gs',d.off?'Vorschlag (online)':'ähnlich?']:['unk','unbekannt'];
    return`<div class="df ${d.take?'':'off'}">
    <label class="dtop"><input type="checkbox" data-k="${k}" ${d.take?'checked':''}><span class="dn">${d.qty>1?d.qty+'× ':''}${esc(d.name)}${d.ing?`<small>${esc(K[d.ing].name)} · ${esc(catName(d.ing))}</small>`:''}${d.there&&d.ing?`<small class="have">Schon im Vorrat: ${esc(fmtAmt(roundU(fromG(stockG(d.ing),d.unit,d.ing),d.unit),d.unit))} → danach ${esc(fmtAmt(roundU(fromG(stockG(d.ing),d.unit,d.ing)+d.amt,d.unit),d.unit))}</small>`:''}</span><span class="tag ${tag[0]}">${tag[1]}</span>${d.lines>1?`<span class="tag multi">${d.lines}× auf dem Bon</span>`:''}${d.bought>=2?`<span class="tag often">oft gekauft (${d.bought}×)</span>`:''}${d.there?'<span class="tag old">schon da</span>':''}</label>
    <div class="dctl">
      <select data-m="${k}" aria-label="Zutat">${catOpts(d.ing)}</select>
      <select data-l="${k}" aria-label="Ort">${locOpts(d.loc)}</select>
      <span class="amt sm"><input data-a="${k}" inputmode="decimal" value="${String(d.amt).replace('.',',')}" aria-label="Menge"><select data-u="${k}" aria-label="Einheit">${unitOpts(d.unit)}</select></span>
      <input type="date" data-e="${k}" value="${esc(d.exp)}" aria-label="Haltbar bis">
    </div></div>`};
  const idx=diff.map((d,k)=>k),fk=idx.filter(k=>!isNF(diff[k].ing)),nk=idx.filter(k=>isNF(diff[k].ing));
  $('#pList').innerHTML=fk.map(k=>row(diff[k],k)).join('')+(nk.length?`<details class="nfbox" id="bNF" ${nfOpenB?'open':''}><summary>Aussortiert: nicht essbar <b>${nk.length}</b><small>Drogerie, Haushalt, Tierfutter, Tüten … – kommt nicht in den Vorrat. Falsch aussortiert? Aufklappen und Zuordnung ändern.</small></summary>${nk.map(k=>row(diff[k],k)).join('')}</details>`:'');
  $('#pDo').classList.toggle('hide',!diff.length);
}
$('#pBtn').onclick=()=>check($('#pTxt').value.split(/\n|;/));
$('#pList').addEventListener('toggle',e=>{if(e.target.id==='bNF')nfOpenB=e.target.open},true);
$('#pList').onchange=e=>{const t=e.target,ds_=t.dataset;
  if(ds_.k!=null){diff[ds_.k].take=t.checked;t.closest('.df').classList.toggle('off',!t.checked)}
  if(ds_.e!=null)diff[ds_.e].exp=t.value;
  if(ds_.a!=null){const v=pNum(t.value);if(v!=null)diff[ds_.a].amt=v}
  if(ds_.l!=null){const d=diff[ds_.l];d.loc=t.value;d.locChanged=true;if(d.loc==='tk'&&d.exp&&left(d.exp)<30){d.exp=addDays(90)}renderDiff()}
  if(ds_.u!=null){const d=diff[ds_.u],nu=t.value;d.amt=roundU(fromG(d.amt*unitG(d.unit,d.ing),nu,d.ing),nu);d.unit=nu;renderDiff()}
  if(ds_.m!=null){const d=diff[ds_.m];d.ing=t.value||null;d.changed=true;if(d.ing){if(!d.locChanged)d.loc=isTK(d.name)?'tk':defLoc(d.ing);d.exp=defExp(d.ing,d.loc);d.take=catOf(d.ing)!=='nonfood';if(!sizeOf(d.name)){d.unit=defUnit(d.ing)}}renderDiff()}};
$('#pTake').onclick=()=>{
  const undo=snapshot();
  diff.filter(d=>d.changed||d.locChanged||(d.off&&d.take)).forEach(d=>learn(d.name,{ing:d.ing,loc:d.loc}));
  const add=diff.filter(d=>d.take).map(d=>({id:uid(),name:cleanName(d.name),raw:d.name,ing:d.ing,loc:d.loc,amt:d.amt,amt0:d.amt,unit:d.unit,exp:d.exp,added:today()}));
  items.push(...add);recordBuy(add);
  if(curBonKeys&&add.length)bons.push({d:today(),k:curBonKeys});if(bons.length>60)bons=bons.slice(-60);
  // passende Einträge auf der Einkaufsliste abhaken
  let ticked=0;for(const s of shop)if(!s.done&&add.some(a=>(s.ing&&a.ing===s.ing)||nameKey(a.name)===nameKey(s.name))){s.done=true;ticked++}
  save();diff=[];dupBon=null;curBonKeys=null;$('#pDup').classList.add('hide');$('#pList').innerHTML='';$('#pDo').classList.add('hide');$('#pTxt').value='';
  $('#pMsg').textContent=add.length+' Produkte eingetragen'+(ticked?`, ${ticked} auf der Einkaufsliste abgehakt`:'')+'.';renderAll();
  toast(add.length+' Produkte eingetragen',undo)};

// ================= Sicherung (versteckt hinter dem Kühlschrank-Symbol oben links) =================
async function bkExport(){
  if(FS){const p='KuehlschrankKoch/sicherung-'+today()+'.json';
    try{await FS.writeFile({path:p,data:backupJSON(),directory:'DOCUMENTS',encoding:'utf8',recursive:true});toast('Gespeichert: Dokumente/'+p)}catch(e){toast('Speichern ging nicht: '+(e.message||e))}return}
  const b=new Blob([backupJSON()],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='kuehlschrank-sicherung-'+today()+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
async function bkImport(f){
  try{const j=JSON.parse(await f.text());const ids=new Set(items.map(i=>i.id));const add=(j.items||[]).filter(i=>i&&i.id&&i.name&&!ids.has(i.id)).map(migrate);
    items.push(...add);Object.assign(prodCache,j.products||{});Object.assign(learned,j.learned||{});store(LSK.learned,learned);
    if(Array.isArray(j.staples))for(const s of j.staples)if(!staples.some(x=>x.ing===s.ing))staples.push(s);
    save();saveP();renderAll();toast(add.length+(add.length===1?' Eintrag':' Einträge')+' geladen');return true}catch(err){toast('Diese Datei ist keine gültige Sicherung.');return false}}
function bkDlg(){
  let last=null;try{last=localStorage.getItem('kk-bk-last')}catch(e){}
  const when=last?new Date(last).toLocaleString('de-DE',{dateStyle:'short',timeStyle:'short'}):null;
  openD(`<h2>Rezept-Filter</h2>
  <p class="note">Zeigt nur passende Rezepte – auch bei den Vorschlägen aus deinem Vorrat. Bleibt eingestellt, bis du ihn änderst.</p>
  <div class="chips wrapc" id="bDiet">${DIETS.map(([v,t])=>`<button class="chip" data-d="${v}" aria-pressed="${fDiet===v}">${t}</button>`).join('')}</div>
  <h2 class="h2b">Sicherung</h2>
  <p class="note">${FS?`Nach jeder Änderung speichert die App automatisch eine Sicherung unter <b>Dokumente/KuehlschrankKoch/sicherung.json</b>${when?` – zuletzt am ${esc(when)} Uhr`:''}.`:'Im Browser gibt es keine automatische Sicherung – speichere hier ab und zu eine Datei.'}</p>
  <div class="bkst"><span><b>${items.length}</b>im Vorrat</span><span><b>${staples.length}</b>Stammartikel</span><span><b>${shop.filter(s=>!s.done).length}</b>auf der Einkaufsliste</span><span><b>${Object.keys(learned).length}</b>gelernte Zuordnungen</span></div>
  <div class="row"><button class="pri" id="bExp">Sicherung jetzt speichern</button><label class="sec btnl">Sicherung laden<input type="file" id="bImp" accept=".json,application/json" hidden></label></div>
  <p class="note">„Speichern“ legt eine datierte Kopie an. „Laden“ ergänzt fehlende Einträge – was schon da ist, bleibt erhalten.</p>
  <h3>App</h3><p class="note" id="bVer">${APP?'Version …':'Browser-Version'}</p>
  ${APP?'<div class="row"><button class="sec" id="bUpd">Nach Update suchen</button></div>':''}`);
  $('#bDiet').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;setDiet(b.dataset.d);$$('#bDiet .chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.d===fDiet));toast(fDiet==='alle'?'Rezept-Filter aus':'Rezepte: '+DIET_NAME[fDiet])};
  $('#bExp').onclick=bkExport;
  $('#bImp').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f&&await bkImport(f))closeD()};
  if(APP){APP.getInfo().then(i=>{const el=$('#bVer');if(el)el.textContent='Version '+i.version}).catch(()=>{});
    $('#bUpd').onclick=async()=>{closeD();toast('Suche nach Updates …');await checkUpdate(true);
      const u=$('#upd');if(u&&!u.classList.contains('hide')){if($('#dlg').classList.contains('hide'))u.querySelector('a').click()}else toast('Du hast schon die neueste Version.')}}}
$('#logo').onclick=bkDlg;

// ================= Navigation & Kopf =================
function show(v){$$('main>section').forEach(s=>s.classList.toggle('hide',s.id!=='v-'+v));$$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));scrollTo(0,0)}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)};
// Zurück (Samsung-Zurücktaste / Wischgeste): erst Fenster schließen, dann zu „Rezepte“, dann App in den Hintergrund
function goBack(){
  if(!$('#scan').classList.contains('hide')){stopScan();return true}
  if(!$('#dlg').classList.contains('hide')){closeD();return true}
  if(closeSw())return true;
  const cur=$$('main>section').find(s=>!s.classList.contains('hide'));
  if(cur&&cur.id!=='v-rez'){show('rez');return true}
  return false}
if(APP)APP.addListener('backButton',()=>{if(!goBack())Promise.resolve().then(()=>APP.minimizeApp()).catch(()=>APP.exitApp())});
document.addEventListener('keydown',e=>{if(e.key==='Escape')goBack()});
function renderStat(){const c=counts(),n=c.stRed+c.stOrange;
  $('#stat').innerHTML=`<button class="hs red" data-go="chk"><i></i>${c.expRed} läuft ab</button><button class="hs orange" data-go="chk"><i></i>${c.expOrange} bald</button>`
    +(n?`<button class="hs cart" data-go="chk">${icon('cart','sm')}${n} kaufen</button>`:'')+`<button class="hs green" data-go="chk"><i></i>${c.green} ok</button>`}
$('#stat').onclick=e=>{if(e.target.closest('[data-go]'))show('chk')};
function renderAll(){renderStat();renderRez();renderVorrat();renderCheck();renderShop()}
renderAll();

// Geteilter Text (Einkaufszettel) aus einer anderen App; MainActivity ruft das auf
window.kkShared=text=>{text=String(text||'');if(!text.trim())return;closeD();show('ein');$('#pTxtBox').open=true;$('#pTxt').value=text;check(text.split(/\n|;|,(?=\s*\D)/))};

// Nach Neuinstallation: Sicherung aus „Dokumente“ anbieten
if(FS&&!items.length){FS.readFile({path:BK_PATH,directory:'DOCUMENTS',encoding:'utf8'}).then(r=>{
  const j=JSON.parse(r.data);if(!j.items||!j.items.length||items.length)return;
  openD(`<h2>Sicherung gefunden</h2><p>Vom ${esc(new Date(j.saved).toLocaleString('de-DE'))} mit ${j.items.length} Einträgen. Wiederherstellen?</p>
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
checkUpdate(true);
if(APP)APP.addListener('appStateChange',s=>{if(s.isActive){checkUpdate(false);renderAll()}});

// Für Tests im Browser
window.__kk={viewR,dietIng,openR,setDiet,get fDiet(){return fDiet},get hist(){return hist},get bons(){return bons},buyCount,check,get diff(){return diff},get dupBon(){return dupBon},sameNote,cleanName,parseBon,matchInfo,sizeOf,evalR,fmtAmt,consume,toG,src,catName,get items(){return items},set items(v){items=v.map(migrate);save();renderAll()},stapleState,get staples(){return staples}};
}
