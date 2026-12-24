// Bonfoto geradeziehen: zerknittertes, gewölbtes oder schattiges Papier wird Zeile für Zeile auf ein sauberes weißes Blatt gesetzt.
// 1. Schrift vom Schatten trennen, 2. Buchstaben zu Wortgruppen verketten (folgt der Wölbung), 3. Preise rechts der richtigen Zeile links zuordnen, 4. gerade neu zeichnen.
function bonBlatt(im){
  const w0=im.naturalWidth||im.width,h1=im.naturalHeight||im.height,sc=Math.min(Math.max(1400,Math.min(2000,w0))/w0,Math.sqrt(6e6/(w0*h1))),W=Math.round(w0*sc),H=Math.round(h1*sc),N=W*H;   // höchstens 6 Mio. Punkte, sonst wird es am Handy eng
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,W,H);
  const p=cx.getImageData(0,0,W,H).data,g=new Uint8Array(N);for(let i=0;i<N;i++)g[i]=(p[i*4]*77+p[i*4+1]*150+p[i*4+2]*29)>>8;
  // --- Wo liegt das Papier? Helle Kacheln, größte zusammenhängende Fläche; Tisch, Stoff und Hand bleiben außen vor ---
  const K=Math.max(12,Math.round(W/70)),kw=Math.ceil(W/K),kh=Math.ceil(H/K),kv=new Uint8Array(kw*kh);
  for(let y=0;y<kh;y++)for(let x=0;x<kw;x++){const v=[];for(let j=y*K;j<Math.min(H,(y+1)*K);j+=3)for(let i=x*K;i<Math.min(W,(x+1)*K);i+=3)v.push(g[j*W+i]);v.sort((a,b)=>a-b);kv[y*kw+x]=v[v.length*.7|0]||0}
  const kz=new Uint32Array(256);for(const v of kv)kz[v]++;let ot=0,ob=-1,m0=0,m1=0;{const ges=kv.length,sum=kv.reduce((t,v)=>t+v,0);let n=0,s=0;for(let t=0;t<255;t++){n+=kz[t];s+=t*kz[t];if(!n||n===ges)continue;const a=s/n,b=(sum-s)/(ges-n),q=n*(ges-n)*(a-b)**2;if(q>ob){ob=q;ot=t;m0=a;m1=b}}}
  let pap=null;if(m0<m1*.68){const ks=new Int32Array(kw*kh);let gr=0,id=0;const gross=new Set();for(let i=0;i<ks.length;i++){if(ks[i]||kv[i]<=ot)continue;id++;const q=[i];ks[i]=id;let n=0;while(q.length){const c=q.pop(),x=c%kw,y=(c-x)/kw;n++;for(const[u,v]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){if(u<0||v<0||u>=kw||v>=kh)continue;const k=v*kw+u;if(!ks[k]&&kv[k]>ot){ks[k]=id;q.push(k)}}}if(n>ks.length*.015)gross.add(id);gr=Math.max(gr,n)}
    if(gr>ks.length*.12){pap=new Uint8Array(ks.length);
      // Dunkle Falten zerteilen das Papier: Hülle um alle größeren hellen Flächen
      const pk=[];for(let y=0;y<kh;y++)for(let x=0;x<kw;x++)if(gross.has(ks[y*kw+x]))pk.push([x,y]);pk.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
      const kr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),halb=P=>{const h=[];for(const q of P){while(h.length>1&&kr(h[h.length-2],h[h.length-1],q)<=0)h.pop();h.push(q)}h.pop();return h},hu=[...halb(pk),...halb([...pk].reverse())];
      for(let y=0;y<kh;y++)for(let x=0;x<kw;x++)if(hu.every((a,i)=>kr(a,hu[(i+1)%hu.length],[x,y])>=0))pap[y*kw+x]=1}}
  const drin=(x,y)=>!pap||pap[Math.min(kh-1,y/K|0)*kw+Math.min(kw-1,x/K|0)]===1;
  // --- Schwelle je Umgebung (Sauvola) ---
  const R=Math.round(W/50),sa=new Float64Array(W),sq=new Float64Array(W),bin=new Uint8Array(N),mit=new Uint8Array(N);
  const zeile=(y,f)=>{for(let x=0,o=y*W;x<W;x++){const v=g[o+x];sa[x]+=f*v;sq[x]+=f*v*v}};
  for(let y=0;y<R&&y<H;y++)zeile(y,1);
  for(let y=0;y<H;y++){if(y+R<H)zeile(y+R,1);if(y-R-1>=0)zeile(y-R-1,-1);const hz=Math.min(H,y+R+1)-Math.max(0,y-R);let a=0,b=0;for(let x=0;x<R&&x<W;x++){a+=sa[x];b+=sq[x]}
    for(let x=0;x<W;x++){if(x+R<W){a+=sa[x+R];b+=sq[x+R]}if(x-R-1>=0){a-=sa[x-R-1];b-=sq[x-R-1]}
      const n=hz*(Math.min(W,x+R+1)-Math.max(0,x-R)),m=a/n,s=Math.sqrt(Math.max(0,b/n-m*m)),i=y*W+x;mit[i]=m;bin[i]=g[i]<m*(1+.22*(s/110-1))&&drin(x,y)?1:0}}
  // --- zusammenhängende Flecken ---
  const lab=new Int32Array(N),C=[null],st=new Int32Array(N);
  const fuell=i=>{const id=C.length;let t=0,x0=W,x1=0,y0=H,y1=0,n=0,hell=0,ko=0;st[t++]=i;lab[i]=id;
    while(t){const q=st[--t],x=q%W,y=(q-x)/W;n++;hell+=mit[q];ko+=g[q]/Math.max(1,mit[q]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){const u=x+dx,v=y+dy;if(u<0||v<0||u>=W||v>=H)continue;const k=v*W+u;if(bin[k]&&!lab[k]){lab[k]=id;st[t++]=k}}}
    C.push({id,x0,x1:x1+1,y0,y1:y1+1,w:x1+1-x0,h:y1+1-y0,n,hell:hell/n,ko:ko/n})};
  for(let i=0;i<N;i++)if(bin[i]&&!lab[i])fuell(i);
  // --- übliche Buchstabenhöhe: häufigste Höhe unter buchstabenähnlichen Flecken ---
  const hist=new Float32Array(400);for(const c of C)if(c&&c.h>=W/130&&c.h<W/14&&c.w<c.h*1.5&&c.w>c.h*.12&&c.n>c.h*c.w*.12)hist[c.h]++;
  let h0=0,best=0;for(let h=5;h<390;h++){let s=0;const r=Math.max(1,h*.1|0);for(let k=-r;k<=r;k++)s+=hist[h+k]||0;if(s>best){best=s;h0=h}}
  if(best<25)return null;
  // Buchstaben, die mit einer Falte oder einem Schatten zusammenhängen: mit strengerer Schwelle wieder heraustrennen
  for(const f of[.8,.72,.64,.56])for(let k=1,n=C.length;k<n;k++){const c=C[k];if(!c||(c.h<=h0*1.6&&c.w<=h0*9))continue;C[k]=null;
    for(let y=c.y0;y<c.y1;y++)for(let x=c.x0;x<c.x1;x++){const i=y*W+x;if(lab[i]===k){lab[i]=0;bin[i]=g[i]<mit[i]*f?1:0}}
    for(let y=c.y0;y<c.y1;y++)for(let x=c.x0;x<c.x1;x++){const i=y*W+x;if(bin[i]&&!lab[i])fuell(i)}}
  const hells=C.filter(c=>c&&c.h>h0*.6&&c.h<h0*1.5).map(c=>c.hell).sort((a,b)=>a-b),papier=hells[hells.length*.6|0]||200;
  // Druckfarbe ist deutlich dunkler als eine Falte: Grenze aus den üblichen Buchstaben
  const kos=C.filter(c=>c&&c.h>h0*.75&&c.h<h0*1.3&&c.w>h0*.3&&c.w<h0*1.2).map(c=>c.ko).sort((a,b)=>a-b),tinte=(kos[kos.length>>1]||.5)+.14;
  const B=C.filter(c=>c&&c.h>=h0*.55&&c.h<=h0*1.6&&c.w<=h0*9&&c.n>=c.h*c.w*.1&&c.hell>papier*.5&&c.ko<tinte).sort((a,b)=>a.x0-b.x0);
  for(const c of B){c.cy=(c.y0+c.y1)/2;c.li=null;c.re=null}
  // --- Buchstaben zu Gruppen verketten ---
  const nach=(a,b,G)=>{const dx=b.x0-a.x1,dy=Math.abs(b.cy-a.cy);return dx>-h0*.35&&dx<G*h0&&dy<h0*(.42+Math.max(0,dx)/h0*.06)?Math.max(0,dx)+3*dy:1e9};
  for(let i=0;i<B.length;i++){const a=B[i];let m=1e9;for(let j=i+1;j<B.length&&B[j].x0<a.x1+h0*1.7;j++){const k=nach(a,B[j],1.7);if(k<m){m=k;a.re=B[j]}}
    if(a.re&&(!a.re.li||m<a.re.kl)){if(a.re.li)a.re.li.re=null;a.re.li=a;a.re.kl=m}else a.re=null}
  let G=[];const seg=L=>{const s={L,x0:L[0].x0,x1:Math.max(...L.map(c=>c.x1))};s.cy=L.reduce((t,c)=>t+c.cy,0)/L.length;return s};
  for(const c of B)if(!c.li){const L=[];for(let k=c;k;k=k.re)L.push(k);G.push(seg(L))}
  // --- Gruppen derselben Zeile mit mittlerer Lücke („3 Stk x     2,19“), Neigung der Gruppe fortgesetzt ---
  const steig=(L,x)=>{if(L.length<3)return L.reduce((t,c)=>t+c.cy,0)/L.length;const n=L.length,mx=L.reduce((t,c)=>t+c.x0,0)/n,my=L.reduce((t,c)=>t+c.cy,0)/n;let a=0,b=0;for(const c of L){a+=(c.x0-mx)*(c.cy-my);b+=(c.x0-mx)**2}
    const k=Math.max(-.12,Math.min(.12,b?a/b:0));return my+k*(x-mx)};
  for(let z=true;z;){z=false;let m=.5*h0,A=null,E=null;for(const a of G)for(const b of G){if(a===b)continue;const dx=b.x0-a.x1;if(dx<-h0*.3||dx>4.6*h0)continue;const x=(a.x1+b.x0)/2,dy=Math.abs(steig(a.L.slice(-7),x)-steig(b.L.slice(0,7),x));if(dy+dx*.04<m){m=dy+dx*.04;A=a;E=b}}
    if(A){const s=seg([...A.L,...E.L]);G=G.filter(q=>q!==A&&q!==E);G.push(s);z=true}}
  // Krümel: einzelne Flecken ohne Nachbarn weg
  G=G.filter(s=>s.L.length>=3||(s.L.length===2&&s.x1-s.x0>h0*.8)).filter(s=>s.L.some(c=>c.w>c.h*.38)&&s.L.reduce((t,c)=>t+c.w/c.h,0)/s.L.length>.27);   // Stoffmuster und Falten: nur schmale Striche
  if(G.length<4)return null;
  const xs=G.flatMap(s=>s.L.map(c=>c.x0)).sort((a,b)=>a-b),li=xs[xs.length*.02|0],re=xs[xs.length*.98|0],mi=li+(re-li)*.58;
  const LI=G.filter(s=>s.x0<=mi).sort((a,b)=>a.cy-b.cy);let RE=G.filter(s=>s.x0>mi).sort((a,b)=>a.cy-b.cy);
  // Muster neben dem Papier: alles, was erst rechts vom üblichen Zeilenende beginnt
  const en=RE.map(s=>s.x1).sort((a,b)=>a-b),rand=en[en.length>>1]||re;RE=RE.filter(s=>s.x0<rand);
  // Neigung der Schrift in der Nachbarschaft sagt voraus, wie weit der Preis rechts höher oder tiefer steht
  const neig=s=>{const L=s.L,n=L.length,mx=L.reduce((t,c)=>t+c.x0,0)/n;let a=0,b=0;for(const c of L){a+=(c.x0-mx)*(c.cy-s.cy);b+=(c.x0-mx)**2}return Math.max(-.15,Math.min(.15,a/b))};
  const lang=LI.filter(s=>s.L.length>=6).map(s=>[s.cy,neig(s)]);
  for(const s of LI){const N=lang.map(([y,k])=>[Math.abs(y-s.cy),k]).sort((a,b)=>a[0]-b[0]).slice(0,7).map(x=>x[1]).sort((a,b)=>a-b);s.k=N[N.length>>1]||0;s.mx=(s.x0+s.x1)/2}
  const kurz=RE.filter(s=>s.L.length>=4).map(s=>[s.cy,neig(s)]);
  for(const s of RE){const N=kurz.map(([y,k])=>[Math.abs(y-s.cy),k]).sort((a,b)=>a[0]-b[0]).slice(0,9).map(x=>x[1]).sort((a,b)=>a-b);s.k=N.length>4?N[N.length>>1]:null}
  // --- Preise zuordnen: der Versatz zwischen links und rechts ändert sich von Zeile zu Zeile nur wenig ---
  const T=RE.map((r,i)=>LI.map((l,j)=>({i,j,d:(r.cy-l.cy)/h0,e:(r.k==null?l.k:(l.k+r.k)/2)*((r.x0+r.x1)/2-l.mx)/h0})).filter(o=>Math.abs(o.d-o.e*.6)<1.5&&r.x0>LI[o.j].x1-h0*.3)),alle=[];
  for(let i=0;i<RE.length;i++)for(const o of T[i]){o.k=.3*Math.abs(o.d-o.e)+i*.7;o.v=null;
    for(let q=i-1;q>=Math.max(0,i-4);q--)for(const u of T[q]){if(u.j>=o.j)continue;const k=u.k+(i-q-1)*.7+Math.abs(o.d-u.d)+.3*Math.abs(o.d-o.e);if(k<o.k){o.k=k;o.v=u}}alle.push(o)}
  let e=null,mk=1e9;for(const o of alle){const k=o.k+(RE.length-1-o.i)*.7;if(k<mk){mk=k;e=o}}
  const paar=new Map();for(;e;e=e.v)paar.set(LI[e.j],RE[e.i]);
  const frei=new Set(RE);for(const r of paar.values())frei.delete(r);
  const Z=[...LI.map(l=>[l,...(paar.has(l)?[paar.get(l)]:[])]),...[...frei].map(r=>[r])].sort((a,b)=>a[0].cy-b[0].cy);
  // --- neu zeichnen ---
  const HB=36,k=HB/h0,PZ=Math.round(HB*2.1),BW=Math.round((re-li+h0*4)*k)+80,BH=PZ*(Z.length+1),out=new Uint8ClampedArray(BW*BH*4).fill(255);
  for(const s of G){const L=s.L.sort((a,b)=>a.x0-b.x0),cy=L.map((_,i)=>{const n=L.slice(Math.max(0,i-3),i+4).map(c=>c.cy).sort((a,b)=>a-b);return n[n.length>>1]}),cxs=L.map(c=>(c.x0+c.x1)/2);
    s.mitte=x=>{if(x<=cxs[0])return cy[0];for(let i=1;i<L.length;i++)if(x<=cxs[i]){const t=(x-cxs[i-1])/Math.max(1,cxs[i]-cxs[i-1]);return cy[i-1]*(1-t)+cy[i]*t}return cy[L.length-1]};
    s.ids=new Set(L.map(c=>c.id))}
  // Punkte, Kommas, Umlautstriche: gehören zur nächstgelegenen Zeile und müssen dicht an einem Buchstaben stehen
  for(const c of C){if(!c||c.h>=h0*.55||c.n<h0*h0*.006||c.ko>tinte+.08||c.w>h0*1.1)continue;const x=(c.x0+c.x1)/2,y=(c.y0+c.y1)/2;let b=null,m=h0*.85;
    for(const s of G){const mn=c.w>c.h*1.6?.7:0;if(x<s.x0-h0*(.3+mn)||x>s.x1+h0*.6)continue;const d=Math.abs(y-s.mitte(x));if(d<m&&s.L.some(q=>x>q.x0-h0*(.75+mn)&&x<q.x1+h0*.75)){m=d;b=s}}
    if(b)b.ids.add(c.id)}
  Z.forEach((z,zi)=>{const yb=PZ*zi+PZ;for(const s of z){const{mitte,ids}=s;
    const X0=Math.round((s.x0-li)*k)+40-Math.round(HB*1.3),X1=Math.round((s.x1-li)*k)+40+Math.round(HB*.7);
    for(let X=Math.max(0,X0);X<Math.min(BW,X1);X++){const x=(X-40)/k+li,m=mitte(x);for(let Y=-HB;Y<HB;Y++){const y=m+Y/k,ix=Math.floor(x),iy=Math.floor(y);if(ix<1||iy<1||ix>=W-2||iy>=H-2)continue;
      let nah=false;for(let a=-1;a<=2&&!nah;a++)for(let b=-1;b<=2;b++)if(ids.has(lab[(iy+a)*W+ix+b])){nah=true;break}
      if(!nah)continue;const i=iy*W+ix,u=x-ix,v=y-iy,val=(g[i]*(1-u)+g[i+1]*u)*(1-v)+(g[i+W]*(1-u)+g[i+W+1]*u)*v,
        q=Math.max(0,Math.min(1,(val/Math.max(1,mit[i])-.5)/.42))*255,o=((yb+Y)*BW+X)*4;if(q<out[o])out[o]=out[o+1]=out[o+2]=q}}}});
  const bl=document.createElement('canvas');bl.width=BW;bl.height=BH;bl.getContext('2d').putImageData(new ImageData(out,BW,BH),0,0);return bl}
