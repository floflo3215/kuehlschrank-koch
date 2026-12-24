// Prüft die Tabelle belegter Packungsgrößen (www/groessen-beleg.js) samt Gegenbeispielen. Aufruf: node tests/groessen-beleg-test.js (braucht jsdom, siehe zuordnung-test.js)
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const www=path.join(__dirname,'..','www')+path.sep,index=fs.readFileSync(www+'index.html','utf8');
const w=new JSDOM(index.replace(/<script[^>]*><\/script>/g,''),{runScripts:'outside-only',url:'http://localhost/'}).window;
w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.scrollTo=()=>{};w.requestAnimationFrame=()=>0;w.fetch=()=>Promise.reject(new Error('offline'));
const files=index.match(/<script src="(?!vendor)[^"]+"/g).map(s=>s.slice(13,-1));
try{w.eval('window.__b=(...a)=>grBeleg(...a);window.__l=()=>[grbLesen(),K];'+files.map(f=>fs.readFileSync(www+f,'utf8')).join('\n;\n'))}catch(e){/* App-Start braucht ein echtes Gerät */}
let bad=0,n=0;const f=t=>{bad++;console.log('FEHLER  '+t)};
// Aufbau: jede Zeile lesbar, Zutat bekannt, und jeder Artikel findet mit seinem eigenen Namen und Preis seine Größe
const[T,K]=w.__l();for(const x of T){n++;if(x.ing&&!K[x.ing])f('Zutat unbekannt: '+x.ing+' ('+x.wie+')');
  for(const g of x.g){const r=w.__b((x.b.includes('ja')?'ja ':x.b.slice(0,1).join(' ')+' ')+x.muss.map(m=>m[0]).join(' '),x.m==='*'?'REWE':x.m,g.p||null);if(!r||!r.alt.includes(g.a)||g.p&&r.amt!==g.a&&!r.alt.includes(g.a))f(x.wie+' '+g.a+' -> '+JSON.stringify(r))}}
// [Bon-Name, Markt, Stückpreis, Größe oder null (= kein Treffer), sicher]
for(const[name,m,p,a,s]of[
  ['SALAMI GER.','REWE',2.19,100,1],['SCHINKEN NUGGETZ','REWE',2.99,150,1],['LEICHTSCHINKEN','REWE',2.79,150,0],['SCHWIIZER BERGK.','REWE',3.21,150,0],['RAEUCHER SCHINKE','REWE',2.49,100,0],
  ['JA! GOUDA JUNG','REWE',2.45,400,1],['JA! GOUDA JUNG','REWE',1.89,250,1],['JA! GOUDA JUNG','REWE',3.79,450,1],['JA! GOUDA JUNG','REWE',null,400,0],['GERAMONT CR. LEI','REWE',3.49,200,1],['ZIEGENWEICHK.RO','REWE',1.99,180,1],
  ['ALTENBURGER','REWE',2.99,150,0],['VOLLKORNTOAST','REWE',.89,500,1],['BUTTERTOAST','REWE',.89,500,1],['BIO VOLLKORNBROE','REWE',2.19,340,1],['6 BAUERNBROETCH.','REWE',1.19,360,1],['HAEHN.NUGGETS TK','REWE',3.99,500,1],['HAEHN.NUGGETS TK','REWE',2.49,300,1],
  ['MINI PIZ.MARGH.','REWE',2.49,360,1],['FEIGENSENFSAUCE','REWE',3.39,90,0],['GEWUERZGURKEN','REWE',1.79,360,1],['HARMONIE ENTKOFF','REWE',4.99,500,1],['JA! BUTTERK.SCHEI','REWE',2.45,400,1],
  ['Milbona Gouda jung','Lidl',2.49,400,1],['Hofm. Salami ger.','Netto',1.99,200,1],['Gutes Land Buttermilch','Netto',.79,500,1],
  // zwischen zwei Größen oder zwei Marken: nur „ca.“
  ['JA! GOUDA JUNG','REWE',2.15,250,0],['GOUDA JUNG','REWE',2.45,400,0],['HAEHN.NUGGETS TK','REWE',3.49,500,0],
  // Gegenbeispiele: andere Sorte, anderer Markt, Größe auf dem Bon, ganz anderer Preis
  ['GOUDA MITTELALT','REWE',2.89,300,1],['GOUDA ALT','REWE',2.45,null],['JA! GOUDA GERIEBEN','REWE',1.79,null],['GOUDA XXL','REWE',7.99,null],['LAUGENBROETCHEN','REWE',1.19,null],['6 LAUGENBR.','REWE',2.59,null],['BIO BAUERNBROETCH.','REWE',1.99,480,0],
  ['JA! GOUDA JUNG','Lidl',2.45,null],['VOLLKORNTOAST','Lidl',.89,null],['GOUDA JUNG','Aldi',2.45,null],['ZIEGENWEICHK.RO','Penny',1.99,null],['GOUDA JUNG','',2.45,null],['JA! GOUDA JUNG','',2.45,400,1],
  ['JA! GOUDA JUNG 250G','REWE',2.45,null],['JA! MOZZ. 125G','REWE',.89,null],['SPAGHETTIGERICHT','REWE',.69,null],['SALAMI SPITZENQ.','REWE',1.79,null],['BUTTERSCHINKEN','REWE',2.59,null],['PIZZA SALAMI','REWE',2.29,null],['PIZZA MARGH.','REWE',2.59,null],
  ['VEG.NUGGETS','REWE',3.99,null],['CHILI CHEESE NUGGETS','REWE',2.49,null],['LACHSSCHINKEN','REWE',1.89,100,1],['MILCH 3,5%','REWE',1.09,null],['SENFSAUCE','REWE',1.99,null],['HARMONIE','REWE',4.99,null],['ALTENBURGER SENF','REWE',1.29,null],['SALAMI GE','REWE',2.19,null],['Butter','REWE',2.39,250,0],['JA! BUTTER','REWE',2.39,250,1],['KRAEUTER','REWE',1.69,null]]){
  n++;const r=w.__b(name,m,p);if(a===null?r:!r||r.amt!==a||!!r.sicher!==!!s||!r.alt.includes(a))f(`${name} (${m||'?'}, ${p}) -> ${r?r.amt+(r.sicher?' sicher':' ca.')+' ['+r.alt+'] '+r.wie:'nichts'}, erwartet ${a===null?'nichts':a+(s?' sicher':' ca.')}`)}
console.log(`Belegte Größen: ${n} Fälle, ${bad} Fehler, ${T.length} Tabellenzeilen`);process.exit(bad?1:0);
