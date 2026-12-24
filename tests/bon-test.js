// Prüft Kassenbons: Produktkürzel -> Zutat und Mengen-/Gewichtszeilen der Märkte.
// Aufruf: node tests/bon-test.js   (braucht einmalig: npm install --no-save jsdom)
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const www=path.join(__dirname,'..','www')+path.sep,roh=fs.readFileSync(www+'index.html','utf8');
const w=new JSDOM(roh.replace(/<script[^>]*><\/script>/g,''),{runScripts:'outside-only',url:'http://localhost/'}).window;
w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.scrollTo=()=>{};w.requestAnimationFrame=()=>0;w.fetch=()=>Promise.reject(new Error('offline'));
const files=roh.match(/<script src="(?!vendor)[^"]+"/g).map(s=>s.slice(13,-1));
try{w.eval('window.__m=x=>matchInfo(x);window.__p=x=>parseBon(x);'+files.map(f=>fs.readFileSync(www+f,'utf8')).join('\n;\n'))}catch(e){/* App-Start braucht ein echtes Gerät */}
let bad=0;const D=JSON.parse(fs.readFileSync(path.join(__dirname,'bon-faelle.json'),'utf8'));
for(const g of ['echt','netto','typisch']){let ok=0,off=0;for(const [n,want] of D[g]){const m=w.__m(n),id=m.score>=.75?m.id:null;if(id&&want.includes(id))ok++;else if(!id)off++;else{bad++;console.log('FALSCH  '+n+' -> '+id+', erwartet '+want.join('/'))}}
  console.log(`${g}: ${ok} von ${D[g].length} richtig, ${off} unsicher`)}
let fo=0,fn=0;for(const [s,t,want] of require('./bon-formate.js')){if(!want)continue;fn++;const r=w.__p(t);
  if(r.length===want.length&&want.every((e,i)=>r[i].name.includes(e[0])&&r[i].qty===e[1]&&Math.abs(r[i].price-e[2])<.001&&(r[i].w||0)===(e[3]||0)))fo++;else{bad++;console.log('FORMAT  '+s+': '+JSON.stringify(r))}}
console.log(`Bon-Formate: ${fo} von ${fn} richtig`);process.exit(bad?1:0);
