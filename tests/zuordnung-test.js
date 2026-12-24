// Prüft die automatische Produkt-Zuordnung (matchInfo) gegen bekannte Fälle.
// Aufruf: node tests/zuordnung-test.js   (braucht einmalig: npm install --no-save jsdom; bewusst nicht in package.json, damit der APK-Build unverändert bleibt)
// Fälle mit drittem Feld true sind „weich“: nur Info, kein Fehler, wenn sie abweichen.
const fs=require('fs'),path=require('path');const {JSDOM}=require('jsdom');
const www=path.join(__dirname,'..','www')+path.sep;
const html=fs.readFileSync(www+'index.html','utf8').replace(/<script[^>]*><\/script>/g,'');
const dom=new JSDOM(html,{runScripts:'outside-only',url:'http://localhost/'});const w=dom.window;
w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});w.scrollTo=()=>{};w.requestAnimationFrame=()=>0;w.fetch=()=>Promise.reject(new Error('offline'));
const files=fs.readFileSync(www+'index.html','utf8').match(/<script src="(?!vendor)[^"]+"/g).map(s=>s.slice(13,-1));
try{w.eval('window.__m=x=>matchInfo(x);'+files.map(f=>fs.readFileSync(www+f,'utf8')).join('\n;\n'))}catch(e){/* App-Start braucht ein echtes Gerät; matchInfo ist schon da */}
if(typeof w.__m!=='function'){console.error('matchInfo nicht gefunden');process.exit(2)}
const F=JSON.parse(fs.readFileSync(path.join(__dirname,'zuordnung-faelle.json'),'utf8'));let bad=0,soft=0;
for(const [name,want,weich] of F){const m=w.__m(name);const got=m.score>=.75?m.id:null;
  if(got!==want){if(weich){soft++;console.log('  (weich) '+name+' -> '+got+' ('+(+m.score).toFixed(2)+'), erwartet '+want)}else{bad++;console.log('FEHLER  '+name+' -> '+got+' ('+(+m.score).toFixed(2)+'), erwartet '+want)}}}
console.log(`${F.length} Fälle, ${bad} Fehler, ${soft} weiche Abweichungen`);process.exit(bad?1:0);
