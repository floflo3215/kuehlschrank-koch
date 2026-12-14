'use strict';
// Kühlschrank-Koch – App-Logik. Braucht data.js (C, K, R) und vendor/html5-qrcode.min.js.
{
// ---------- Hilfen ----------
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ds=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ds(new Date());
const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return ds(d)};
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const left=s=>{if(!s)return 999;const t=new Date();t.setHours(0,0,0,0);return Math.round((pd(s)-t)/864e5)};
const leftTxt=n=>n>=999?'ohne Datum':n<0?'abgelaufen':n===0?'läuft heute ab':n===1?'läuft morgen ab':'noch '+n+' Tage';
const cls=n=>n<=1?'bad':n<=3?'warn':'ok';
const norm=s=>String(s).toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};

// Produktname -> Katalog-ID (längster Treffer gewinnt; kurze Begriffe nur am Wortanfang)
function match(line){
  const n=' '+norm(line).replace(/[^a-z ]/g,' ')+' ';let best=null,bl=0;
  for(const c of Object.values(K))for(const a of c.al){
    const hit=a.length>=5?n.includes(a):new RegExp('[^a-z]'+a.replace(' ','\\s+')).test(n);
    if(hit&&a.length>bl){best=c.id;bl=a.length}
  }
  return best;
}
const clean=l=>l.replace(/^[\s\-•*·–]+/,'').replace(/^\d+([.,]\d+)?\s*(x|×|stk\.?|stück|g|kg|ml|l|packung|pck\.?|dose|dosen)?\s+/i,'').replace(/\s+\d+([.,]\d+)?\s*(g|kg|ml|l|stk\.?|stück)\s*$/i,'').trim();

// ---------- Android-Funktionen (Capacitor) ----------
const CAP=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform();
const plug=n=>CAP?(Capacitor.Plugins[n]||Capacitor.registerPlugin(n)):null;
const FS=plug('Filesystem'),APP=plug('App');
const BK_PATH='KuehlschrankKoch/sicherung.json';
const backupJSON=()=>JSON.stringify({v:1,saved:new Date().toISOString(),items,products:prodCache},null,1);
let bkT;
function autoBackup(){if(!FS)return;clearTimeout(bkT);bkT=setTimeout(()=>{
  FS.writeFile({path:BK_PATH,data:backupJSON(),directory:'DOCUMENTS',encoding:'utf8',recursive:true}).catch(()=>{})},1500)}

// ---------- Speicher (in der App auf diesem Gerät) ----------
const LS='kk-items',LSP='kk-products';
let items=[],prodCache={};
try{items=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){items=[]}
try{prodCache=JSON.parse(localStorage.getItem(LSP)||'{}')}catch(e){prodCache={}}
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(items))}catch(e){}autoBackup()};
const saveP=()=>{try{localStorage.setItem(LSP,JSON.stringify(prodCache))}catch(e){}};
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

function newItem(name,exp,extra){const ing=(extra&&extra.ing!==undefined)?extra.ing:match(name);
  return Object.assign({id:uid(),name:name.trim(),ing,added:today(),exp:exp||(ing?addDays(K[ing].days):'')},extra||{},{ing})}

// ---------- Rezeptlogik ----------
let fMiss=1,fSort='ablauf';
function evalR(r){
  const have=[],miss=[],used=[];let urg=0,kcal=0,p=0,ch=0,f=0;
  for(const x of r.ings){
    const inv=items.filter(i=>i.ing===x.id).sort((a,b)=>left(a.exp)-left(b.exp))[0];
    const n=(inv&&inv.nut)||K[x.id];
    if(inv){have.push(x);used.push(inv);const d=left(inv.exp);if(d<=4)urg+=(5-Math.max(d,0))*(x.opt?0.5:1)}
    else if(!x.opt)miss.push(x);
    if(inv||!x.opt){kcal+=(n.kcal||0)*x.g/100;p+=(n.p||0)*x.g/100;ch+=(n.ch||0)*x.g/100;f+=(n.f||0)*x.g/100}
  }
  const req=r.ings.filter(x=>!x.opt).length,s=r.srv;
  return{r,have,miss,used,urg,score:(req-miss.length)/req*100+urg*12-miss.length*20+have.length*2,
    kcal:Math.round(kcal/s),p:Math.round(p/s),ch:Math.round(ch/s),f:Math.round(f/s)};
}
function renderRez(){
  const all=R.map(evalR).filter(e=>e.have.length>0);
  let L=all.filter(e=>e.miss.length<=fMiss),near=false;
  const by={ablauf:(a,b)=>b.score-a.score,protein:(a,b)=>b.p-a.p||b.score-a.score,kcal:(a,b)=>a.kcal-b.kcal,zeit:(a,b)=>a.r.min-b.r.min};
  if(!L.length&&all.length){L=all.sort(by.ablauf).slice(0,6);near=true}else L.sort(by[fSort]);
  $('#rList').innerHTML=(near?'<p class="note" style="margin-top:12px">Dafür fehlt noch etwas. Diese Rezepte kommen am nächsten dran:</p>':'')+(L.length?L.map(e=>{
    const urgent=e.used.filter(i=>left(i.exp)<=2);
    return`<button class="rc" data-r="${e.r.id}"><h3>${esc(e.r.name)}</h3>
    <div class="meta"><span>${e.r.min} Min.</span><span>${e.kcal} kcal</span><span>${e.p} g Eiweiß</span><span>pro Portion</span></div>
    <div class="ings">${e.r.ings.map(x=>{const inv=e.used.find(i=>i.ing===x.id);const d=inv?left(inv.exp):999;
      if(!inv)return x.opt?'':`<span class="ing miss">${esc(K[x.id].name)} fehlt</span>`;
      return`<span class="ing ${d<=1?'urg':d<=3?'warn':''}">${esc(K[x.id].name)}</span>`}).join('')}</div>
    ${urgent.length?`<div class="why">Verbraucht: ${urgent.map(i=>esc(i.name)+' ('+leftTxt(left(i.exp))+')').join(', ')}</div>`:''}
    </button>`}).join(''):`<div class="empty">${items.length?'Mit den aktuellen Filtern passt kein Rezept. Lass mehr fehlende Zutaten zu.':'Dein Kühlschrank ist noch leer. Scanne unter „Kühlschrank“ einen Barcode oder lies unter „Einkauf“ deinen Einkaufszettel ein.'}</div>`);
}
function chips(el,opts,get,set){
  el.innerHTML=opts.map(([v,t])=>`<button class="chip" data-v="${v}" aria-pressed="${get()==v}">${t}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;set(isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v);chips(el,opts,get,set);renderRez()};
}
chips($('#fMiss'),[[0,'Alles da'],[1,'max. 1 fehlt'],[2,'max. 2 fehlen'],[9,'alle']],()=>fMiss,v=>fMiss=v);
chips($('#fSort'),[['ablauf','Läuft bald ab'],['protein','Viel Eiweiß'],['kcal','Wenig kcal'],['zeit','Schnell']],()=>fSort,v=>fSort=v);

// ---------- Dialoge ----------
const openD=h=>{$('#dlgIn').innerHTML=h;$('#dlg').classList.remove('hide')};
const closeD=()=>$('#dlg').classList.add('hide');
$('#dlg').onclick=e=>{if(e.target.id==='dlg')closeD()};
let tT;function toast(t,undo){$('#tTxt').textContent=t;$('#tUndo').classList.toggle('hide',!undo);$('#toast').classList.remove('hide');$('#tUndo').onclick=()=>{undo();$('#toast').classList.add('hide')};clearTimeout(tT);tT=setTimeout(()=>$('#toast').classList.add('hide'),6000)}

function openR(id){
  const e=evalR(R.find(r=>r.id===id));
  openD(`<h2>${esc(e.r.name)}</h2><div class="meta"><span>${e.r.min} Min.</span><span>${e.r.srv} Portion${e.r.srv>1?'en':''}</span></div>
  <div class="nut"><div><b>${e.kcal}</b><span>kcal</span></div><div><b>${e.p} g</b><span>Eiweiß</span></div><div><b>${e.ch} g</b><span>Kohlenhydr.</span></div><div><b>${e.f} g</b><span>Fett</span></div></div>
  <div class="note">Pro Portion. Gescannte Produkte zählen mit ihren echten Nährwerten, der Rest mit Durchschnittswerten.</div>
  <h3 style="margin:16px 0 8px">Zutaten</h3><div class="ings">${e.r.ings.map(x=>{const inv=e.used.find(i=>i.ing===x.id);return`<span class="ing ${inv?'':'miss'}">${x.g} g ${esc(K[x.id].name)}${x.opt?' (optional)':''}</span>`}).join('')}</div>
  ${e.r.staples?`<p class="note">Aus dem Vorrat: ${esc(e.r.staples)}</p>`:''}
  <h3 style="margin:16px 0 4px">So geht's</h3><ol>${e.r.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <div class="row"><button class="pri" id="cook">Gekocht: Zutaten austragen</button><button class="sec" id="close">Schließen</button></div>`);
  $('#close').onclick=closeD;
  $('#cook').onclick=()=>{const gone=e.used.slice();items=items.filter(i=>!gone.includes(i));save();closeD();renderAll();
    toast(gone.length+' Zutat'+(gone.length==1?'':'en')+' ausgetragen',()=>{items.push(...gone);save();renderAll()})};
}
$('#rList').onclick=e=>{const b=e.target.closest('.rc');if(b)openR(b.dataset.r)};

// ---------- Kühlschrank ----------
$('#cat').innerHTML=Object.values(K).map(c=>`<option value="${esc(c.name)}">`).join('');
$('#aName').oninput=()=>{const m=match($('#aName').value);if(m)$('#aDate').value=addDays(K[m].days)};
$('#aBtn').onclick=()=>{const n=$('#aName').value.trim();if(!n)return;items.push(newItem(n,$('#aDate').value));save();$('#aName').value='';$('#aDate').value='';renderAll()};
$('#aName').onkeydown=e=>{if(e.key==='Enter')$('#aBtn').click()};
function renderKue(){
  const L=items.slice().sort((a,b)=>left(a.exp)-left(b.exp));
  $('#kList').innerHTML=L.length?L.map(i=>{const d=left(i.exp);return`<div class="it ${cls(d)}"><div><div class="n">${esc(i.name)}</div><div class="d">${leftTxt(d)}${i.ing?'':' · in keinem Rezept'}</div></div>
  <input type="date" value="${esc(i.exp)}" data-id="${i.id}" aria-label="Ablaufdatum ${esc(i.name)}"><button class="x" data-del="${i.id}" aria-label="${esc(i.name)} entfernen">×</button></div>`}).join(''):'<div class="empty">Noch nichts eingetragen.</div>';
}
$('#kList').onchange=e=>{const i=items.find(x=>x.id===e.target.dataset.id);if(i){i.exp=e.target.value;save();renderAll()}};
$('#kList').onclick=e=>{const id=e.target.dataset.del;if(!id)return;const i=items.find(x=>x.id===id);items=items.filter(x=>x!==i);save();renderAll();toast(i.name+' entfernt',()=>{items.push(i);save();renderAll()})};

// ---------- Barcode-Scan + Open Food Facts ----------
let qr=null;
async function stopScan(){$('#scan').classList.add('hide');if(qr){try{await qr.stop()}catch(e){}try{qr.clear()}catch(e){}qr=null}}
$('#scanX').onclick=stopScan;
$('#scanBtn').onclick=async()=>{
  if(!window.Html5Qrcode){toast('Scanner konnte nicht geladen werden.');return}
  $('#scan').classList.remove('hide');$('#scanMsg').textContent='Barcode in den Rahmen halten';
  const F=Html5QrcodeSupportedFormats;
  qr=new Html5Qrcode('reader',{formatsToSupport:[F.EAN_13,F.EAN_8,F.UPC_A,F.UPC_E],experimentalFeatures:{useBarCodeDetectorIfSupported:true},verbose:false});
  let done=false;
  try{
    await qr.start({facingMode:'environment'},{fps:12,qrbox:(w,h)=>({width:Math.min(300,w*.85)|0,height:Math.min(160,h*.4)|0})},
      async code=>{if(done)return;done=true;if(navigator.vibrate)navigator.vibrate(60);await stopScan();lookup(code)},()=>{});
  }catch(err){
    $('#scanMsg').textContent='Kamera nicht verfügbar. Erlaube den Kamerazugriff in den Browser-Einstellungen (die App muss über https geöffnet sein).';
  }
};
async function lookup(ean){
  let p=prodCache[ean];
  if(!p){
    openD(`<h2>Suche Produkt …</h2><p class="note">Barcode ${esc(ean)}</p>`);
    try{
      const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(ean)+'.json?fields=product_name,product_name_de,generic_name_de,brands,quantity,nutriments,categories_tags',{signal:AbortSignal.timeout?AbortSignal.timeout(8000):undefined});
      const j=await r.json();
      if(j&&j.status===1&&j.product){const q=j.product,n=q.nutriments||{};
        p={name:(q.product_name_de||q.product_name||q.generic_name_de||'').trim(),brand:(q.brands||'').split(',')[0].trim(),qty:q.quantity||'',
           cats:(q.categories_tags||[]).join(' '),
           nut:{kcal:num(n['energy-kcal_100g']),p:num(n.proteins_100g),ch:num(n.carbohydrates_100g),f:num(n.fat_100g)}};
        if(Object.values(p.nut).every(v=>v===null))p.nut=null;
        prodCache[ean]=p;saveP();
      }
    }catch(e){p={name:'',offline:true}}
  }
  addDlg(ean,p||{name:''});
}
function addDlg(ean,p){
  const ing=match(p.name+' '+(p.cats||'').replace(/(en|de):/g,' ').replace(/-/g,' '));
  const opts=['<option value="">– keine Zuordnung –</option>'].concat(Object.values(K).map(c=>`<option value="${c.id}" ${c.id===ing?'selected':''}>${esc(c.name)}</option>`)).join('');
  const exp=ing?addDays(K[ing].days):addDays(7);
  const n=p.nut;
  openD(`<h2>${p.name?'Produkt gefunden':'Unbekanntes Produkt'}</h2>
  <p class="note">${p.offline?'Keine Verbindung, bitte Namen selbst eintragen. ':p.name?'':'Dieser Barcode ist nicht in Open Food Facts, bitte Namen eintragen. '}Barcode ${esc(ean)}${p.brand?' · '+esc(p.brand):''}${p.qty?' · '+esc(p.qty):''}</p>
  <div class="lbl">Name</div><input id="sName" value="${esc(p.name)}" placeholder="z. B. Gouda">
  <div class="lbl">Für Rezepte zählt es als</div><select id="sIng">${opts}</select>
  <div class="lbl">Haltbar bis</div><input id="sDate" type="date" value="${exp}">
  <div class="quick">${[2,3,5,7,14,30].map(d=>`<button class="sec" data-d="${d}">+${d} Tage</button>`).join('')}</div>
  ${n?`<div class="nut"><div><b>${n.kcal??'–'}</b><span>kcal/100 g</span></div><div><b>${n.p??'–'}</b><span>Eiweiß</span></div><div><b>${n.ch??'–'}</b><span>Kohlenhydr.</span></div><div><b>${n.f??'–'}</b><span>Fett</span></div></div>`:''}
  <div class="row"><button class="pri" id="sSave">In den Kühlschrank</button><button class="sec" id="sAgain">Nächsten scannen</button><button class="sec" id="close">Abbrechen</button></div>`);
  $('#sName').oninput=()=>{const m=match($('#sName').value);if(m){$('#sIng').value=m;$('#sDate').value=addDays(K[m].days)}};
  $('#sIng').onchange=()=>{const m=$('#sIng').value;if(m)$('#sDate').value=addDays(K[m].days)};
  $('#dlgIn').querySelector('.quick').onclick=e=>{const d=e.target.dataset.d;if(d)$('#sDate').value=addDays(+d)};
  const store=()=>{const name=$('#sName').value.trim()||(p.name||'Produkt '+ean);
    const nut=n&&n.kcal!==null?{kcal:n.kcal||0,p:n.p||0,ch:n.ch||0,f:n.f||0}:null;
    if(!p.name&&$('#sName').value.trim()){prodCache[ean]={name:$('#sName').value.trim(),nut:null};saveP()}
    items.push(newItem(name,$('#sDate').value,{ing:$('#sIng').value||null,ean,nut}));save();renderAll();closeD();toast(name+' eingetragen')};
  $('#sSave').onclick=store;
  $('#sAgain').onclick=()=>{store();$('#scanBtn').click()};
  $('#close').onclick=closeD;
}

// ---------- Einkauf einlesen ----------
let diff=[];
function check(lines){
  const seen=new Set();
  diff=lines.map(clean).filter(l=>l.length>1&&!/^https?:/i.test(l)).map(l=>{const ing=match(l);const key=ing||norm(l);if(seen.has(key))return null;seen.add(key);
    const there=items.some(i=>ing?i.ing===ing:norm(i.name)===norm(l));
    return{name:l,ing,there,take:!there,exp:ing?addDays(K[ing].days):''}}).filter(Boolean);
  const nNew=diff.filter(d=>!d.there).length;
  $('#pMsg').textContent=diff.length?`${diff.length} Produkte erkannt, davon ${nNew} neu. Haken setzen, Datum prüfen, übernehmen.`:'Keine Produkte gefunden.';
  $('#pList').innerHTML=diff.map((d,k)=>`<div class="df"><input type="checkbox" data-k="${k}" ${d.take?'checked':''} aria-label="${esc(d.name)} übernehmen">
  <div><div>${esc(d.name)}</div><span class="tag ${d.there?'old':d.ing?'':'unk'}">${d.there?'schon da':d.ing?'neu':'neu · unbekannt'}</span></div>
  <input type="date" data-e="${k}" value="${esc(d.exp)}" aria-label="Ablaufdatum"></div>`).join('');
  $('#pDo').classList.toggle('hide',!diff.length);
}
$('#pBtn').onclick=()=>check($('#pTxt').value.split(/\n|;/));
$('#pList').onchange=e=>{const t=e.target;if(t.dataset.k)diff[t.dataset.k].take=t.checked;if(t.dataset.e)diff[t.dataset.e].exp=t.value};
$('#pTake').onclick=()=>{const add=diff.filter(d=>d.take).map(d=>newItem(d.name,d.exp));items.push(...add);save();
  diff=[];$('#pList').innerHTML='';$('#pDo').classList.add('hide');$('#pTxt').value='';$('#pMsg').textContent=add.length+' Produkte im Kühlschrank eingetragen.';renderAll()};

// ---------- Sicherung ----------
$('#bExp').onclick=async()=>{
  if(FS){const p='KuehlschrankKoch/sicherung-'+today()+'.json';
    try{await FS.writeFile({path:p,data:backupJSON(),directory:'DOCUMENTS',encoding:'utf8',recursive:true});toast('Gespeichert: Dokumente/'+p)}catch(e){toast('Speichern ging nicht: '+(e.message||e))}
    return}
  const b=new Blob([backupJSON()],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='kuehlschrank-sicherung-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('#bImp').onchange=async e=>{const f=e.target.files[0];if(!f)return;
  try{const j=JSON.parse(await f.text());const ids=new Set(items.map(i=>i.id));let n=0;
    for(const i of (j.items||[]))if(i&&i.id&&i.name&&!ids.has(i.id)){items.push(i);n++}
    Object.assign(prodCache,j.products||{});save();saveP();renderAll();toast(n+' Einträge geladen');
  }catch(err){toast('Diese Datei ist keine gültige Sicherung.')}
  e.target.value=''};

// ---------- Navigation ----------
function show(v){document.querySelectorAll('main>section').forEach(s=>s.classList.toggle('hide',s.id!=='v-'+v));document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));scrollTo(0,0)}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.v)};
function renderStat(){const u=items.filter(i=>left(i.exp)<=2).length;
  $('#stat').innerHTML=`<span><b>${items.length}</b> Sachen im Kühlschrank</span>`+(u?`<span class="u"><b>${u}</b> bald weg</span>`:'')}
function renderAll(){renderStat();renderRez();renderKue()}
renderAll();

// Geteilter Text aus einer anderen App (z. B. Netto-Einkaufszettel über „Teilen“); MainActivity ruft das auf
window.kkShared=text=>{text=String(text||'');if(!text.trim())return;closeD();show('ein');$('#pTxt').value=text;check(text.split(/\n|;|,(?=\s*\D)/))};

// Nach Neuinstallation: Sicherung aus „Dokumente“ anbieten
if(FS&&!items.length){FS.readFile({path:BK_PATH,directory:'DOCUMENTS',encoding:'utf8'}).then(r=>{
  const j=JSON.parse(r.data);if(!j.items||!j.items.length||items.length)return;
  openD(`<h2>Sicherung gefunden</h2><p>Vom ${esc(new Date(j.saved).toLocaleString('de-DE'))} mit ${j.items.length} Einträgen. Wiederherstellen?</p>
  <div class="row"><button class="pri" id="rsY">Wiederherstellen</button><button class="sec" id="close">Nein</button></div>`);
  $('#close').onclick=closeD;$('#rsY').onclick=()=>{items=j.items;Object.assign(prodCache,j.products||{});save();saveP();closeD();renderAll();toast(items.length+' Einträge wiederhergestellt')};
}).catch(()=>{})}

// Update-Hinweis: neueste Version auf GitHub prüfen
const REPO='floflo3215/kuehlschrank-koch';
if(APP)APP.getInfo().then(async info=>{
  const r=await fetch('https://api.github.com/repos/'+REPO+'/releases/latest');if(!r.ok)return;
  const rel=await r.json();const n=parseInt(String(rel.tag_name||'').split('.').pop(),10);
  const apk=(rel.assets||[]).find(a=>/\.apk$/.test(a.name));
  if(n>parseInt(info.build,10)&&apk&&/^https:\/\//.test(apk.browser_download_url)){
    const u=$('#upd');u.innerHTML='<a target="_blank" rel="noopener"><span>Neue Version '+esc(rel.tag_name)+' verfügbar</span><span>Laden</span></a>';
    u.querySelector('a').href=apk.browser_download_url;u.classList.remove('hide')}
}).catch(()=>{});
}
