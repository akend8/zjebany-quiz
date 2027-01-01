// „Gdzie to masz?” w 3D na TV: jedna postać, która się obraca, twarze graczy na patykach i prześwietlenie z odpowiedzią.
// Ekran wynika tylko ze stanu t. Nazwa miejsca, warstwa i złote miejsce trafiają na stronę dopiero w 'show'.
(()=>{
if(!window.ZQ_C4)return;
const {e,imF,tog,replay}=window.ZQ_C4.kit,D3=window.ZQ_3D,RAD=Math.PI/180,PH=71.8,PW=60; // panel z postacią w vh
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const qr=()=>{const c=window.ZQ_C4.qr?.();return c?`<div class="g5q"><div class="qr">${c}</div></div>`:''};
const faces=P=>{const k=P.length>9?.66:P.length>6?.76:1;return`<div class="gF" style="--k:${k}">${P.map(p=>`<i data-id="${e(p.id)}">${p.face}<b style="font-size:${imF(p.name,k<.7?13.7:15.1,2.6)}">${e(p.name)}</b><u>✓</u></i>`).join('')}</div>`};
const roz=(s,m,w)=>Math.min(m,Math.sqrt(w/String(s).length)).toFixed(2)+'vh';
// nazwa w jednym wierszu, a bardzo długa w dwóch równych
const nazwa=s=>{const n=String(s).length,j=Math.min(8,92/(n*.7));return(j>=5?j:Math.min(6.6,184/(n*.72))).toFixed(2)+'vh'};
const krok=n=>n>8?.5:n>5?.65:.8; // co ile sekund wpada kolejna pinezka
const kol=P=>P.map((p,i)=>i).sort((i,j)=>((P[i].a+45)%360)-((P[j].a+45)%360)); // kolejność: od przodu dookoła
const lerp=(a,b,k)=>a+(b-a)*k,gl=k=>k<=0?0:k>=1?1:k*k*(3-2*k),kr=a=>((a%360)+540)%360-180;

// ----- jedna scena na całą kategorię: to samo płótno wędruje do kolejnych pytań -----
let G=null;
function scena(){if(G)return G;const cv=document.createElement('canvas');G={cv,S:null,kat:0,al:1,zoom:1,fok:[0,.865,0],cel:null,war:null,wolno:0,n:0};
  try{G.S=new D3.Scena(cv,{dpr:1.5});G.S.poch=.07;G.S.H=1.92;const g=G;D3.postac(G.S).then(()=>{g.ok=true}).catch(()=>{setTimeout(()=>{if(G===g&&!g.ok)G.box?bezKarty():G=null},4000)})}catch{bezKarty()}return G}
// Bez karty graficznej (albo gdy TV zupełnie nie wyrabia): dwa gotowe zdjęcia postaci na zmianę, a w odpowiedzi zdjęcie miejsca
function bezKarty(){if(G.brak)return;const S=new D3.Rzut();S.poch=.07;S.H=1.92;try{G.S?.g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}G.cv.remove();G.brak=true;G.S=S;S.rozmiar=(w,h)=>{S.w=w;S.h=h};S.obj={};S.usun=()=>{};if(G.box)zdjecia()}
const zdjecia=()=>{G.box.insertAdjacentHTML('afterbegin','<img class="hcF" src="cialo/3d/stoi_p.webp" alt=""><img class="hcF" src="cialo/3d/stoi_t.webp" alt=""><img class="hcD" alt="">');wymiar()};
// Rozgrzewka przy opisie kategorii: postać i trzy warstwy trafiają na kartę graficzną, zanim otworzy się pytanie
function grzej(){const g=scena();if(g.brak||g.grz)return;g.grz=1;const W=['kosci','miesnie','narzady'],nast=()=>{const w=W.shift();if(!w||G!==g||g.brak)return;(g.S.obj[w]?Promise.resolve():D3.warstwa(g.S,w)).then(()=>{if(G===g&&!g.box?.isConnected)D3.przeswietl(g.S,w,.5,.5)}).catch(()=>{}).then(()=>setTimeout(nast,350))};const czek=()=>{if(G!==g||g.brak)return;g.ok?(rozrysuj(g),setTimeout(nast,300)):setTimeout(czek,150)};czek()}
// pierwsza klatka jest najcięższa (wysłanie siatek), więc idzie na płótno, którego jeszcze nie widać
const rozrysuj=g=>{if(!g.S.w){g.S.rozmiar(Math.round(innerHeight*PW/100),Math.round(innerHeight*PH/100));D3.przeswietl(g.S,null,1)}};
const zwolnij=()=>{if(!G||G.box?.isConnected)return;try{G.S?.g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}G=null;D3.zapomnij()};
// Drobiazgi (strzemiączko, przysadka) dostają złotą obwódkę, żeby było je widać z kanapy
function obw(c){const q=window.ZQ_CIALO3.punkty(c),a=window.ZQ_M3[c].k*RAD,o=[Math.sin(a),0,Math.cos(a)];let m=-1e9,w=0;for(let i=0;i<q.length;i+=3){const d=q[i]*o[0]+q[i+2]*o[2]+(q[i]>0?8:0);if(d>m){m=d;w=i}}
  let n=0,x=0,y=0,z=0,r=0;for(const f of [0,1])for(let i=0;i<q.length;i+=3){const d=Math.hypot(q[i]-q[w],q[i+1]-q[w+1],q[i+2]-q[w+2]);if(d<60){if(f)r=Math.max(r,Math.hypot(q[i]-x/n,q[i+1]-y/n,q[i+2]-z/n));else{n++;x+=q[i];y+=q[i+1];z+=q[i+2]}}}return r<45?[x/n/1e3,y/n/1e3,z/n/1e3]:null}
// Kule z twarzami: w bok od pinezki, tak żeby nie zasłaniały miejsca, i rozsunięte
function kule(L,kat,d,wsp){const m=G.S.H/PH,g=(d+.4)*m,o=L.map(p=>{const a=(wsp?kat:p.a)*RAD,R=[Math.cos(a),0,-Math.sin(a)],x=p.x*R[0]+p.z*R[2],s=x<0?-1:1;return{p,s,R,b:[p.x+R[0]*s*.2+p.n[0]*.05,p.y+.05,p.z+R[2]*s*.2+p.n[2]*.05]}});
  for(let k=0;k<160;k++){for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){const A=o[i].b,B=o[j].b,y=B[1]-A[1]||.004*(j%2?1:-1);let x,z,r;if(wsp){const R=o[i].R,u=(B[0]-A[0])*R[0]+(B[2]-A[2])*R[2]||.003;r=Math.hypot(u,y);x=u*R[0];z=u*R[2]}else{x=B[0]-A[0]||.003;z=B[2]-A[2];r=Math.hypot(x,y,z)}if(r<g){const q=(g-r)/2/(r||.01);A[0]-=x*q;A[1]-=y*q*1.2;A[2]-=z*q;B[0]+=x*q;B[1]+=y*q*1.2;B[2]+=z*q}}
    for(const A of o)A.b[1]=Math.max(.06,Math.min(1.68,A.b[1]))}
  return o.map(A=>A.b)}
function pinezki(box,t,zyw){const Y=box.querySelector('.hcY');if(!t.P){Y.replaceChildren();G.pin=null;return}const kl=t.P.map(p=>p.id).join()+t.t0;if(G.pin?.kl===kl&&Y.firstChild)return;
  const d=t.P.length>8?5.4:6.6,K=kol(t.P);Y.innerHTML=t.P.map((p,i)=>`<div class="hcN" data-id="${e(p.id)}" style="--d:${d}vh;--c:${e(p.kol||'#ffe2a0')}"><s></s><u></u><b>${t.pl.find(q=>q.id===p.id)?.face||''}</b></div>`).join('');
  G.pin={kl,d,K,t0:zyw?performance.now():-1e9,L:t.P.map((p,i)=>({x:p.x/1e3,y:p.y/1e3,z:p.z/1e3,a:p.a,n:[0,0,1],j:K.indexOf(i),el:Y.children[i]}))};G.pin.b=null}
// Pod kołem kar, zwiastunem i zdjęciami pułapki modelu nie widać, więc po kilku pierwszych klatkach stoi i nie obciąża TV
function klatka(now){if(!G?.box?.isConnected){if(G)G.leci=false;return}requestAnimationFrame(klatka);if(window.ZQ_SYL?.gra||G.dr>3&&document.querySelector('#penOv,#annc,.pul:not(.puOut)')){G.t=0;return}const dt=Math.min(60,now-(G.t||now))/1e3;
  // TV nie wyrabia: mniejsza rozdzielczość, w ostateczności co druga klatka
  if(G.ok&&dt>0){G.wolno=lerp(G.wolno,dt>.038?1:0,.05);if(++G.n>50&&G.wolno>.6&&(G.S.skala||1)>.5){G.S.skala=(G.S.skala||1)-.2;G.n=0;G.wolno=0;wymiar()}
    G.zle=lerp(G.zle||0,dt>.13?1:0,.04);if(G.n>40&&G.zle>.85&&!window.ZQ_3DTEST)bezKarty()}
  G.t=now;const S=G.S,t=G.st;if(!S||!S.w||!(G.ok||G.brak))return;G.dr++;if(G.ks===undefined)G.ks=now;const P=G.pin,s=(now-G.f0)/1e3;let cel=null,al=1,zo=1,fo=[0,.865,0];
  if(t.ph==='pins'&&P?.L.length){const q=(now-P.t0)/1e3,st=krok(P.L.length),i=Math.floor((q-.1)/st);if(i<P.L.length)cel=t.P[P.K[Math.max(0,i)]].a;else if(q<P.L.length*st+1)cel=t.P[P.K[P.L.length-1]].a}
  if(t.ph==='show'){const M=window.ZQ_M3[t.cel];cel=M.k+(s>1?Math.sin((s-1)*.75)*24*gl((s-1)/2):0);al=lerp(1,G.war==='miesnie'?.12:.34,gl((s-.5)/.9));
    // na zmianę: cała postać i zbliżenie na miejsce
    const b=M.b,w=Math.hypot(b[3]-b[0],b[5]-b[2]),z=G.ob?3.6:Math.max(1.15,Math.min(3.4,Math.min(1.02/Math.max(b[4]-b[1],.12),.86/Math.max(w,.12)))),f=(s-5.8)/11,u=f<0?0:f%1,k=gl(u*11/1.5)*(1-gl((u*11-6)/1.5));zo=lerp(1,z,k);const c=G.ob||[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],v=z>1.3?1:.6;fo=[c[0]*k*v,lerp(.865,c[1],k*v),c[2]*k*v]}
  if(cel===null)G.v=lerp(G.v||0,t.ph==='pins'?26:30,1-Math.exp(-dt*3));else{const r=kr(cel-G.kat);G.v=Math.max(-300,Math.min(300,r*(t.ph==='show'?4.2:7)))}
  G.kat+=G.v*dt;if(G.brak){zo=1;fo=[0,.865,0];const p=cel===null?now%10000<5000:Math.abs(kr(cel))<=90;G.kat=p?0:180;const F=G.box.querySelectorAll('.hcF');F[0].style.opacity=p?1:0;F[1].style.opacity=p?0:1}S.patrz(G.kat);S.zoom=zo;S.fok=fo;G.zo=zo;
  if(G.brak)S.macierz();else if(t.ph==='show'&&S.obj.cel&&S.obj[G.war]){const m=.45+.3*Math.sin(s*5)*(s<6?1:.35);D3.przeswietl(S,G.war,al,m)}else D3.przeswietl(S,null,1);
  const vh=G.h/PH,O=S.rzut([0,0,0]);G.box.querySelector('.hcO').style.transform=`translate(${O[0].toFixed(1)}px,${O[1].toFixed(1)}px) scale(${zo.toFixed(3)})`;
  const C=G.box.querySelector('.hcC'),ob=t.ph==='show'&&S.obj.cel&&s>1.1&&G.ob;C.style.opacity=ob?1:0;if(ob){const [x,y]=S.rzut(ob);C.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1+.16*Math.sin(s*5)).toFixed(3)})`}
  if(P){const wsp=t.ph==='show',kl=wsp?'s':'p';
    if(P.dla!==kl){P.dla=kl;if(!P.norm){P.norm=1;P.L.forEach(p=>{if(G.brak){const a=p.a*RAD;p.n=[Math.sin(a),0,Math.cos(a)];return}const Q=[p.x,p.y,p.z],k=S.obj.skora&&['skora','boks'].filter(q=>S.obj[q])[p.y>.75&&p.y<.98&&Math.abs(p.x)<.19?1:0];if(k)p.n=S.normalna(k,Q)})}P.z=P.b;P.b=kule(P.L,wsp?window.ZQ_M3[t.cel].k:0,P.d,wsp);P.tz=now}
    const ok=S.oko(),st=krok(P.L.length),mz=gl((now-P.tz)/900);
    P.L.forEach((p,i)=>{const q=(now-P.t0)/1e3-.45-p.j*st,h=q<=0?0:q>=.34?1:1-(1-q/.34)**3,B=P.b[i],Z=P.z?.[i]||B,b=[0,1,2].map(j=>lerp(Z[j],B[j],mz)),A=S.rzut([p.x,p.y,p.z]),C=S.rzut(b),n=p.n[0]*ok[0]+p.n[1]*ok[1]+p.n[2]*ok[2],w=Math.max(.16,Math.min(1,.16+(n+.3)*2.4));
      const x=lerp(A[0],C[0],h),y=lerp(A[1],C[1],h)-(1-h)*vh*9,dx=x-A[0],dy=y-A[1],l=Math.hypot(dx,dy),E=p.el.children;p.el.style.opacity=h?1:0;p.el.style.zIndex=Math.round((C[2]+1)*100);
      E[0].style.transform=`translate(${A[0].toFixed(1)}px,${A[1].toFixed(1)}px) rotate(${Math.atan2(dy,dx).toFixed(4)}rad) scaleX(${(l/100).toFixed(4)})`;E[0].style.opacity=w;E[1].style.transform=`translate(${A[0].toFixed(1)}px,${A[1].toFixed(1)}px)`;E[1].style.opacity=w;
      E[2].style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(.6+.4*h).toFixed(3)})`;E[2].style.opacity=Math.max(.35,w)})}}
const wymiar=()=>{const b=G.box;if(!b||!G.S)return;G.h=b.clientHeight;G.S.rozmiar(b.clientWidth,b.clientHeight)};
function postac(r,t,zyw){const box=r.querySelector('.hcP');if(!box)return;scena();
  if(G.box!==box){G.box=box;G.dr=0;if(G.brak)zdjecia();else box.prepend(G.cv);G.pin=null;G.S.usun('cel');G.cel=null;G.kat=zyw?-70:0;G.v=0;requestAnimationFrame(wymiar);wymiar()}
  const f=t.ph+(t.t0||'');if(G.fk!==f){G.fk=f;G.f0=performance.now()-(zyw?0:2600)}G.st=t;
  if(t.ph==='show'&&G.cel!==t.cel){const M=window.ZQ_M3[t.cel],c=G.cel=t.cel;G.ob=obw(c);G.S.usun('cel');if(G.war&&G.war!==M.w)G.S.usun(G.war);G.war=M.w;if(G.brak){const D=G.box.querySelector('.hcD');D.src=`cialo/3d/min/${c}.webp`;D.style.opacity=1}else Promise.all([G.S.obj[M.w]?0:D3.warstwa(G.S,M.w),D3.cel(G.S,c)]).then(()=>{if(G.cel!==c)G.S.usun('cel')}).catch(()=>{})}
  if(t.ph!=='show'&&G.cel){G.S.usun('cel');G.cel=null;const D=box.querySelector('.hcD');if(D)D.style.opacity=0}
  pinezki(box,t,zyw&&t.ph==='pins');if(!G.leci){G.leci=true;G.t=0;requestAnimationFrame(klatka)}}
addEventListener('resize',()=>{if(G?.box?.isConnected)wymiar()});

const opis=r=>r.brak?'bez pinezki':r.ok?'Trafione!':`${r.d} cm obok`;
const lista=t=>{const n=t.R.length,k=n>12?.72:n>6?.86:1;return`<div class="hbR hcR${n>6?' dw':''}" style="--k:${k}">${t.R.map((r,i)=>{const p=t.pl.find(y=>y.id===r.id)||{name:'?',face:''};return`<div class="${r.w?'w':''}" style="--j:${i}">${p.face}<p><b>${e(p.name)}</b><span>${r.w&&!r.ok?`najbliżej, ${opis(r)}`:opis(r)}</span></p>${r.w?`<em>+${r.w}</em>`:''}</div>`}).join('')}</div>`};
// długie pytanie i dwuwierszowe imiona: lewa strona trochę maleje, zamiast wchodzić na pasek z kategorią
const ciasno=(r,k)=>{const L=r.querySelector('.hbL1');if(!L||r.__c===k||!L.clientHeight)return;r.__c=k;const D=[...L.children];D.forEach(x=>x.style.zoom='');const h=D.reduce((a,x)=>a+x.offsetHeight,0)+innerHeight*.03,z=Math.min(1,L.clientHeight/h);if(z<1)D.forEach(x=>x.style.zoom=z.toFixed(3))};
// t={ph:'wait'|'work'|'pins'|'show',pl,sent:[id],t0,len,P:[{id,x,y,z (mm),a,b (stopnie),kol}] (od 'pins'),cel,nazwa,note,R:[{id,ok,d,w}] (w 'show')}
const cialo={
  html:()=>`<div class="hbA"><div class="hbL1"><div class="hbQ"></div><div class="hbD"></div></div><div class="hcP"><div class="hcO"></div><div class="hcC"></div><div class="hcY"></div></div></div><small class="hbK hcK">${e(window.ZQ_CIALO3.podpis)}</small>`,
  sync(r,q,t,o){const fin=t.ph==='show',pin=t.ph==='pins'||fin,work=t.ph==='work',D=r.querySelector('.hbD');
    if(work&&r.__t0!==t.t0){r.__t0=t.t0;r.style.setProperty('--e',-Math.max(0,(Date.now()-t.t0)/1000).toFixed(2)+'s')}r.style.setProperty('--len',(t.len||30)+'s');
    tog(r,'fin',fin);tog(r,'pin',pin);tog(r,'zyw',!!o);
    set(r.querySelector('.hbQ'),fin?`<div class="hbW1"><b style="font-size:${nazwa(t.nazwa)}">${e(t.nazwa)}</b><span>${e(t.note)}</span></div>`:`<div class="hbG" style="font-size:${roz(q.text,7.2,t.pl.length>6?1450:1750)}">${e(q.text)}</div>`,o&&fin?'in':'');
    set(D,fin?`<div class="hbE">${lista(t)}</div>`:pin?'<div class="hbM"><b>No to patrzymy…</b><span>Kto wie, gdzie to jest, a kto strzelał?</span></div>':`<div class="hbM"><b>${work?'Pokażcie to na telefonach!':'Telefony do ręki!'}</b><span>${work?'Kręcisz ciałem, klikasz miejsce i wysyłasz':'Każdy dostanie na telefon tego typa'}</span></div>${work?'<div class="hbB"><i></i></div>':''}<div class="gW">${faces(t.pl)}${work?'':qr()}</div>`);
    if(!pin)r.querySelectorAll('.gF i').forEach(x=>tog(x,'on',t.sent?.includes(x.dataset.id)));
    ciasno(r,t.ph+t.pl.length+innerHeight);
    postac(r,t,!!o);r.querySelectorAll('.hcN').forEach(x=>{const w=fin&&t.R.find(y=>y.id===x.dataset.id);tog(x,'w',w&&w.w);tog(x,'z',w&&!w.w)})}
};
Object.assign(window.ZQ_C4.M,{cialo});Object.assign(window.ZQ_CIALO3,{krok,grzej,zwolnij,bezKarty:()=>{scena();bezKarty()}});window.ZQ_CIALO3.scenaTV=()=>G;
})();
