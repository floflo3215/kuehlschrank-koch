// Packungsgröße zu einem Bon-Namen: Abgleich mit der mitgelieferten Produktliste (www/eans/groessen.txt, aus Open Food Facts, ODbL).
// „GERAMONT CR. LEI“ -> Geramont Cremig-leicht, 200 g. Abkürzungen und abgeschnittene Wörter zählen als Wortanfang.
let grL=null,grAB=null;   // grAB: Abkürzungen aus app.js
const grNorm=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss').replace(/[éèê]/g,'e').replace(/[áàâ]/g,'a');
const grLaden=()=>grL||(grL=fetch('eans/groessen.txt').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{const L=[];let m='';
  for(const z of t.split('\n')){if(z[0]==='#'){m=z.slice(1);continue}if(!z)continue;const a=z.indexOf('|'),b=z.lastIndexOf('|'),n=z.slice(0,a);L.push({m,n,s:' '+m+' '+n+' ',ing:z.slice(a+1,b),g:z.slice(b+1).split(',').map(x=>{const[a,c]=x.split('*');return[a,+c||1]})})}
  // Ein langer Text statt 150.000 Einzelvergleiche: hält die Suche auch am Handy flott
  L.ab=[];let o=0;L.txt=L.map(x=>{L.ab.push(o);o+=x.s.length+1;return x.s}).join('\n');return L}).catch(()=>{grL=null;return[]}));
// Eigenmarken: helfen beim passenden Markt und schaden bei einem anderen
const GRM={REWE:/^(ja|rewe|beste wahl|feine welt|wilhelm brandenburg)\b/,Penny:/^(penny|san fabio|muehlenhof|naturgut|best moments|zarter genuss)\b/,Lidl:/^(milbona|dulano|kania|freeway|solevita|combino|crownfield|bellarom|favorina|vitasia|freshona|chef select|saskia|perlenbacher|belbake|snack day|alesto|vemondo|lidl)\b/,
  Aldi:/^(milsani|gut bio|gutbio|meine metzgerei|ofenfrisch|golden seafood|cucina|bio smiley|aldi|hofer|farmer|choceur|moreno|river|almare|knusperone|mamia|trader joe|back family|bbq|wonnemeyer|landbeck|gourmet|nur nur natur)\b/,
  Edeka:/^(edeka|gut guenstig|gut und guenstig|gut gunstig|elkos)\b/,Netto:/^(bio ?bio|gutes land|gut ponholz|mondo italiano|ladylike|beste ernte|netto|hofmaier|vegeta|satori|kornmuehle|buesumer|paradieso)\b/,Kaufland:/^(k classic|k bio|k take|k favourites|kaufland)\b/};
const grLev=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,f=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue}if(++f>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}return f+(a.length-i)+(b.length-j)<=1};
function grWort(name){return String(name).replace(/\d+([.,]\d+)?\s*(kg|g|ml|cl|l|er|st|stk)\b\.?/gi,' ').split(/[\s\/&,+-]+|(?<=\.)/).map(w=>w.trim()).filter(w=>/[a-zäöüß]/i.test(w)).map(w=>{const dot=/\.$/.test(w),r=grNorm(w).replace(/[^a-z]/g,'');
  const e=typeof bonExpand==='function'?grNorm(bonExpand(w,grAB)).split(/[^a-z]+/).filter(x=>x.length>2&&x!==r):[];return{r,dot,e}}).filter(w=>w.r.length>1||w.e.length)}
// preis = Euro für ein Stück; ref = üblicher Preis je kg oder Liter für die Zutat (preise.js): unplausible Packungen fallen zurück
let grOwn=new Map();   // selbst gescannte Produkte: Name ohne Marke -> Marke
const grKey=n=>grNorm(n).replace(/['’`]/g,'').replace(/\b\d+([.,]\d+)?\s*(kg|g|gr|ml|cl|l|liter|stueck|stk|er|x)\b/g,' ').replace(/[^a-z0-9% ]+/g,' ').replace(/\s+/g,' ').trim();
function grScans(P){grOwn=new Map();for(const p of Object.values(P||{}))if(p&&p.name){const m=grKey(p.brand||''),n=grKey(p.name);grOwn.set(m&&n.startsWith(m+' ')?n.slice(m.length+1):n,m)}}
// Belegte Größen (groessen-beleg.js) gehen vor; der Abgleich ergänzt dann nur weitere Packungen zur Auswahl
function groesse(L,name,ing,store,preis){const b=grBeleg(name,store,preis),x=grAbgleich(L,name,ing,store,preis);if(!b)return x;
  if(x&&x.unit===b.unit)for(const n of x.alt)if(b.alt.length<6&&n<=b.amt*4&&n>=b.amt/4&&b.alt.every(m=>Math.abs(m-n)>Math.min(m,n)*.11))b.alt.push(n);
  b.alt.sort((p,q)=>p-q);return b}
function grAbgleich(L,name,ing,store,preis){
  const pr=ing&&typeof PRICE!=='undefined'&&PRICE[ing],ref=pr&&pr[1]!=='Stk'?pr[0]:null,pw_=a=>{if(!preis||!ref)return 1;const q=Math.log(preis/a*1000/ref);return Math.exp(-q*q/.4)};
  const W=grWort(name);if(!W.length||!L.length)return null;
  W[W.length-1].dot=true;                                                              // das letzte Wort ist auf dem Bon oft abgeschnitten
  const N=L.length,P=new Map();
  const zeile=p=>{let a=0,b=N-1;while(a<b){const m=(a+b+1)>>1;if(L.ab[m]<=p)a=m;else b=m-1}return a};
  const alle=(t,f)=>{for(let p=L.txt.indexOf(t);p>=0;){const i=zeile(p);f(i,p);p=L.txt.indexOf(t,p+1)}};
  for(const w of W){const H=new Map(),setz=(i,q)=>{if(q>(H.get(i)||0))H.set(i,q)};
    for(const[t,v]of[[w.r,w.dot?.92:.6],...w.e.map(x=>[x,.95])]){if(t.length<2)continue;
      alle(' '+t,(i,p)=>setz(i,L.txt[p+1+t.length]===' '?1:t.length>=5?.95:v));
      if(t.length>=5){alle(t,i=>setz(i,.85));
        alle(' '+t.slice(0,4),(i,p)=>{if(H.get(i)>=.95)return;const x=L[i].s,k=p-L.ab[i],wort=x.slice(k+1,x.indexOf(' ',k+1));
          if(t.length>=6&&grLev(t,wort))setz(i,.88);else if(t.startsWith(wort)&&x.replace(/ /g,'').includes(t))setz(i,.95)})}}
    w.g=Math.log(N/(H.size+1))+.5;for(const[i,q]of H){const o=P.get(i)||[0,0];o[0]+=q*w.g;o[1]++;P.set(i,o)}}
  const ges=W.reduce((t,w)=>t+w.g,0),own=GRM[store];let C=[];
  // A: alle Packungsgrößen ähnlicher Produkte jeder Marke (klein, normal, XXL), zur Auswahl
  const A={};
  for(const[i,[sc,tr]]of P){const x=L[i];let p=sc/ges;
    if(p>=.22&&(!ing||!x.ing||x.ing===ing))for(const[g,c]of x.g){const n=parseInt(g,10);if(n>=20)A[g]=(A[g]||0)+Math.log2(1+c)*p*p*(.25+pw_(n))}
    if(p<.55)continue;
    const roh=p,rest=Math.max(0,x.n.split(' ').length-tr);p-=.035*rest;
    if(own&&own.test(x.m))p+=.07;else for(const k in GRM)if(k!==store&&GRM[k].test(x.m)){p-=.2;break}
    if(ing&&x.ing)p+=x.ing===ing?.12:-.18;const sc_=grOwn.has(x.n)&&(!x.m||!grOwn.get(x.n)||x.m.startsWith(grOwn.get(x.n).slice(0,4)));if(sc_)p+=.12;   // schon einmal gescannt
    C.push([p,x,roh>=.93&&!rest&&W.length>1,sc_])}
  if(!C.length)return null;C.sort((a,b)=>b[0]-a[0]);const top=C[0][0];if(top<.7)return null;
  C=C.filter(c=>c[0]>=top-.09).slice(0,40);
  const Z={};let all=0;for(const[p,x]of C)x.g.forEach(([g,c])=>{const v=Math.log2(1+c)*(p-top+.12)*pw_(parseInt(g,10));Z[g]=(Z[g]||0)+v;all+=v});
  if(!all)return null;
  const[g,v]=Object.entries(Z).sort((a,b)=>b[1]-a[1])[0];
  const I={};for(const[p,x]of C)if(x.ing)I[x.ing]=(I[x.ing]||0)+1;const bi=Object.entries(I).sort((a,b)=>b[1]-a[1])[0];
  // Sicher nur mit Beleg für die Marke: Eigenmarke des Marktes oder Markenname steht auf dem Bon; dazu müssen fast alle Bon-Wörter passen
  const T=C.filter(c=>c[1].g.some(z=>z[0]===g)),beleg=T.some(([,x,,z])=>z||x.m&&((own&&own.test(x.m))||W.some(w=>w.r.length>=4&&(' '+x.m).includes(' '+w.r))));
  const genau=C.length<=8&&T.some(c=>c[2]);   // seltenes Produkt, jedes Wort passt: gilt auch bei ungewöhnlichem Preis
  const marke=T.some(([,x])=>x.m&&!(own&&own.test(x.m))&&W.some(w=>w.r.length>=4&&(' '+x.m).includes(' '+w.r))),stimmt=!preis||!ref||marke||pw_(parseInt(g,10))>.25;
  const fam=/m$/.test(g);let G=parseInt(g,10),teuer=false;
  const alt=Object.entries(A).filter(([k])=>/m$/.test(k)===fam&&parseInt(k,10)%5===0).sort((a,b)=>b[1]-a[1]).map(([k])=>parseInt(k,10));
  // Passt der Preis klar nicht zur gefundenen Größe, aber gut zu einer anderen (XXL oder kleine Packung), gilt die andere
  // Nur bei Eigenmarken, nicht bei Obst und Gemüse (Preise schwanken): Markenware ist teurer als der übliche Preis, da führt der Vergleich in die Irre
  const eigen=own&&T.some(([,x])=>own.test(x.m))&&typeof K!=='undefined'&&K[ing]&&!/gemuese|obst|konserven|kartoffel/.test(K[ing].cat);
  if(eigen&&pw_(G)<.45){const wt=n=>pw_(n)*(A[n+(fam?'m':'')]||0),n=alt.slice(0,20).sort((a,b)=>wt(b)-wt(a))[0];if(n&&pw_(n)>pw_(G)*1.8){G=n;teuer=true}}
  const wahl=[G],neu=n=>n<=G*4&&n>=G/6&&wahl.every(m=>Math.abs(m-n)>Math.min(m,n)*.11);
  for(const n of alt)if(wahl.length<5&&neu(n))wahl.push(n);
  for(const f of[n=>n>=Math.max(...wahl)*1.5,n=>n<=Math.min(...wahl)*.67]){const n=alt.find(n=>f(n)&&neu(n));if(n)wahl.push(n)}   // große und kleine Packung gehören dazu
  return{alt:wahl.sort((a,b)=>a-b),amt:G,unit:fam?'ml':'g',sicher:!teuer&&beleg&&stimmt&&v/all>=.65&&top>=.95,brauchbar:teuer||genau||stimmt&&(top>=.85&&(v/all>=.4||beleg)||top>=.78&&bi&&bi[0]===ing),anteil:v/all,top,ing:bi&&bi[1]>=C.length*.5?bi[0]:null,wie:teuer?'':(C[0][1].m?C[0][1].m+' ':'')+C[0][1].n}}
