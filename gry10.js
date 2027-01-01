// „Fachowiec” i „Mejk-Ap” na TV (dom i buzia w 3D, twarze graczy na patykach) oraz „Podaj mi majzel!” i „Podaj mi zalotkę!” (cztery zdjęcia).
// Ekran wynika tylko ze stanu t. Nazwa miejsca, złoto i podpisy zdjęć trafiają na stronę dopiero w 'show'.
(()=>{
if(!window.ZQ_C4||!window.ZQ_PIN)return;
const {e,imF,tog,replay}=window.ZQ_C4.kit,Z=window.ZQ_PIN,RAD=Math.PI/180,PH=71.8;
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const qr=()=>{const c=window.ZQ_C4.qr?.();return c?`<div class="g5q"><div class="qr">${c}</div></div>`:''};
const faces=P=>{const k=P.length>9?.66:P.length>6?.76:1;return`<div class="gF" style="--k:${k}">${P.map(p=>`<i data-id="${e(p.id)}">${p.face}<b style="font-size:${imF(p.name,k<.7?13.7:15.1,2.6)}">${e(p.name)}</b><u>✓</u></i>`).join('')}</div>`};
const roz=(s,m,w)=>Math.min(m,Math.sqrt(w/String(s).length)).toFixed(2)+'vh';
const nazwa=s=>{const n=String(s).length,j=Math.min(8,82/(n*.7));return(j>=5?j:Math.min(6.4,164/(n*.72))).toFixed(2)+'vh'};
const krok=n=>n>8?.6:n>5?.75:.95,lerp=(a,b,k)=>a+(b-a)*k,gl=k=>k<=0?0:k>=1?1:k*k*(3-2*k),kr=a=>((a%360)+540)%360-180;
// kolejność pinezek: najpierw te na całym domu, potem bez dachu i w środku, a w każdej grupie dookoła
const kol=P=>P.map((p,i)=>i).sort((i,j)=>(P[i].w||0)-(P[j].w||0)||((P[i].a+45)%360)-((P[j].a+45)%360));

// ----- jedna scena na kategorię: to samo płótno wędruje do kolejnych pytań. TV bez 3D dostaje gotowe zdjęcia (dom/min, buzia/min) -----
let G=null;
function scena(typ){if(G&&G.typ===typ)return G;if(G)zwolnij(true);const T=Z.TYPY[typ],cv=document.createElement('canvas');const g=G={typ,T,cv,S:null,kat:0,poch:T.poch,wolno:0,n:0};
  try{g.S=T.nowa(cv,{dpr:1.5});g.S.H=T.HTV;g.S.fok=[...T.fok];g.S.poch=T.poch;g.S.wczytaj().then(()=>{g.ok=true}).catch(()=>{if(G===g)g.brak=true})}catch{g.brak=true}return g}
function zwolnij(na){if(!G||!na&&G.box?.isConnected)return;try{G.S?.g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}G.cv.remove();G=null}
// Kule z twarzami: w bok od pinezki, tak żeby nie zasłaniały miejsca, i rozsunięte
function kule(L,kat,d,wsp){const H=G.S.H,F=G.T.fok,m=H/PH,s0=H/1.92,g=(d+.4)*m,o=L.map(p=>{const a=(wsp?kat:p.a)*RAD,R=[Math.cos(a),0,-Math.sin(a)],x=(p.x-F[0])*R[0]+(p.z-F[2])*R[2],s=x<0?-1:1;return{p,R,b:[p.x+R[0]*s*.2*s0+p.n[0]*.05*s0,p.y+.07*s0,p.z+R[2]*s*.2*s0+p.n[2]*.05*s0]}});
  for(let k=0;k<160;k++){for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){const A=o[i].b,B=o[j].b,y=B[1]-A[1]||.004*s0*(j%2?1:-1);let x,z,r;if(wsp){const R=o[i].R,u=(B[0]-A[0])*R[0]+(B[2]-A[2])*R[2]||.003*s0;r=Math.hypot(u,y);x=u*R[0];z=u*R[2]}else{x=B[0]-A[0]||.003*s0;z=B[2]-A[2];r=Math.hypot(x,y,z)}if(r<g){const q=(g-r)/2/(r||.01*s0);A[0]-=x*q;A[1]-=y*q*1.2;A[2]-=z*q;B[0]+=x*q;B[1]+=y*q*1.2;B[2]+=z*q}}
    for(const A of o)A.b[1]=Math.max(F[1]-H*.42,Math.min(F[1]+H*.42,A.b[1]))}
  return o.map(A=>A.b)}
function pinezki(box,t,zyw){const Y=box.querySelector('.hcY');if(!t.P){Y.replaceChildren();G.pin=null;return}const kl=t.P.map(p=>p.id).join()+t.t0;if(G.pin?.kl===kl&&Y.firstChild)return;
  const d=t.P.length>8?5.4:6.6,K=kol(t.P);Y.innerHTML=t.P.map(p=>`<div class="hcN" data-id="${e(p.id)}" style="--d:${d}vh;--c:${e(p.kol||'#ffe2a0')}"><s></s><u></u><b>${t.pl.find(q=>q.id===p.id)?.face||''}</b></div>`).join('');
  G.pin={kl,d,K,t0:zyw?performance.now():-1e9,L:t.P.map((p,i)=>({q:p,a:p.a,n:[Math.sin(p.a*RAD)*Math.cos(p.b*RAD),Math.sin(p.b*RAD),Math.cos(p.a*RAD)*Math.cos(p.b*RAD)],j:K.indexOf(i),el:Y.children[i]}))};G.pin.b=null}
function klatka(now){const g=G;if(!g?.box?.isConnected){if(g)g.leci=false;return}requestAnimationFrame(klatka);if(window.ZQ_SYL?.gra||g.dr>3&&document.querySelector('#penOv,#annc,.pul:not(.puOut)')){g.t=0;return}const dt=Math.min(60,now-(g.t||now))/1e3;
  // TV nie wyrabia: mniejsza rozdzielczość
  if(g.ok&&dt>0){g.wolno=lerp(g.wolno,dt>.038?1:0,.05);if(++g.n>50&&g.wolno>.6&&(g.S.skala||1)>.5){g.S.skala=(g.S.skala||1)-.2;g.n=0;g.wolno=0;wymiar()}}
  g.t=now;const S=g.S,t=g.st,T=g.T;if(!S||!S.w||!g.ok)return;g.dr++;const P=g.pin,s=(now-g.f0)/1e3,F=T.fok;let cel=null,po=T.poch,zo=1,fo=F,poz=0;
  if(P&&P.L[0]&&P.L[0].x===undefined)P.L.forEach(p=>{[p.x,p.y,p.z]=T.scena(S,p.q)});
  if(t.ph==='pins'&&P?.L.length){const q=(now-P.t0)/1e3,st=krok(P.L.length),i=Math.max(0,Math.floor((q-.1)/st));if(q<P.L.length*st+1.4){const x=t.P[P.K[Math.min(i,P.L.length-1)]];cel=x.a;po=Math.max(T.pmin,Math.min(1,x.b*RAD));poz=x.w||0}else poz=Math.max(0,...t.P.map(x=>x.w||0))}
  if(t.ph==='show'){const M=T.M()[t.cel],m=Z.srodek(T,S,t.cel);cel=M.k+(s>1.4?Math.sin((s-1.4)*.7)*(g.typ==='dom'?16:20)*gl((s-1.4)/2):0);po=M.p;poz=M.pz||0;
    // na zmianę: zbliżenie na miejsce i całość
    const z=Math.max(1.12,Math.min(g.typ==='dom'?3:3.6,S.H/(m.r*2.6+S.H*.06))),f=(s-1.2)/12,u=f<0?0:f%1,k=gl(u*12/1.6)*(1-gl((u*12-7.5)/1.6));zo=lerp(1,z,k);const v=(1-1/zo)/(1-1/z||1);fo=[0,1,2].map(i=>lerp(F[i],m.c[i],Math.min(1,v)*(z>1.3?1:.5)))}
  if(cel===null){if(T.hustawka){const c=Math.sin((now-(g.h0??=now))/1500)*T.hustawka*.7;g.v=kr(c-g.kat)*3}else g.v=lerp(g.v||0,20,1-Math.exp(-dt*3))}else{g.h0=undefined;g.v=Math.max(-260,Math.min(260,kr(cel-g.kat)*(t.ph==='show'?3.6:6)))}
  g.kat+=(g.v||0)*dt;g.poch=lerp(g.poch,po,1-Math.exp(-dt*4));S.patrz(g.kat);S.poch=g.poch;S.zoom=zo;S.fok=fo;
  if(S.plyn){S.poziom=poz;S.plyn(dt)}
  if(t.ph==='show'&&g.cel)Z.odslon(g.typ,S,s-.7);else S.rysuj();
  const vh=g.h/PH,C=g.box.querySelector('.hcC'),M=t.ph==='show'&&T.M()[t.cel],m=M&&Z.srodek(T,S,t.cel),maly=m&&m.r*zo/S.H<.075;C.style.opacity=maly&&s>1.2?1:0;if(maly){const [x,y]=S.rzut(m.c);C.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1+.16*Math.sin(s*5)).toFixed(3)})`}
  if(P){const wsp=t.ph==='show',kl=wsp?'s':'p';
    if(P.dla!==kl){P.dla=kl;if(!P.norm){P.norm=1;if(S.obj?.skora)P.L.forEach(p=>p.n=S.normalna('skora',[p.x,p.y,p.z]))}P.w=P.b;P.b=kule(P.L,wsp?T.M()[t.cel].k:0,P.d,wsp);P.tz=now}
    const ok=S.oko(),st=krok(P.L.length),mz=gl((now-P.tz)/900);
    P.L.forEach((p,i)=>{const q=(now-P.t0)/1e3-.45-p.j*st,h=q<=0?0:q>=.34?1:1-(1-q/.34)**3,B=P.b[i],Z0=P.w?.[i]||B,b=[0,1,2].map(j=>lerp(Z0[j],B[j],mz)),A=S.rzut([p.x,p.y,p.z]),C=S.rzut(b),n=p.n[0]*ok[0]+p.n[1]*ok[1]+p.n[2]*ok[2],w=Math.max(.16,Math.min(1,.16+(n+.35)*2.4));
      const x=lerp(A[0],C[0],h),y=lerp(A[1],C[1],h)-(1-h)*vh*9,dx=x-A[0],dy=y-A[1],l=Math.hypot(dx,dy),E=p.el.children;p.el.style.opacity=h?1:0;p.el.style.zIndex=Math.round((C[2]+1)*100);
      E[0].style.transform=`translate(${A[0].toFixed(1)}px,${A[1].toFixed(1)}px) rotate(${Math.atan2(dy,dx).toFixed(4)}rad) scaleX(${(l/100).toFixed(4)})`;E[0].style.opacity=w;E[1].style.transform=`translate(${A[0].toFixed(1)}px,${A[1].toFixed(1)}px)`;E[1].style.opacity=w;
      E[2].style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(.6+.4*h).toFixed(3)})`;E[2].style.opacity=Math.max(.35,w)})}}
const wymiar=()=>{const b=G?.box;if(!b||!G.S)return;G.h=b.clientHeight;G.S.rozmiar(b.clientWidth,b.clientHeight)};
function postac(r,typ,t,zyw){const box=r.querySelector('.hcP');if(!box)return;const g=scena(typ);
  if(g.box!==box){g.box=box;g.dr=0;box.prepend(g.cv);g.pin=null;g.cel=null;if(g.S){g.S.cel=null;g.S.zmaz?.()}g.kat=zyw?(typ==='dom'?-70:-30):0;g.v=0;requestAnimationFrame(wymiar);wymiar()}
  if(g.brak){const w=t.ph==='show'?t.cel:'_'+(typ==='dom'&&t.ph==='pins'?Math.max(0,...(t.P||[]).map(x=>x.w||0)):0);let i=box.querySelector('.hdN');if(!i){i=document.createElement('img');i.className='hdN';i.alt='';box.append(i)}const u=`${typ}/min/${w}.webp`;if(i.dataset.u!==u){i.dataset.u=u;i.src=u}return}
  const f=t.ph+(t.t0||'');if(g.fk!==f){g.fk=f;g.f0=performance.now()-(zyw?0:2600)}g.st=t;
  if(t.ph==='show'&&g.cel!==t.cel){g.cel=t.cel;if(typ==='dom'){g.S.cel=t.cel;g.S.celA=1}else g.S.maska(t.cel)}
  if(t.ph!=='show'&&g.cel){g.cel=null;g.S.cel=null;g.S.zmaz?.()}
  pinezki(box,t,zyw&&t.ph==='pins');if(!g.leci){g.leci=true;g.t=0;requestAnimationFrame(klatka)}}
addEventListener('resize',()=>{if(G?.box?.isConnected)wymiar()});

const opis=r=>r.brak?'bez pinezki':r.ok?'Trafione!':r.op;
const lista=t=>{const n=t.R.length,k=n>12?.72:n>6?.86:1;return`<div class="hbR hcR${n>6?' dw':''}" style="--k:${k}">${t.R.map((r,i)=>{const p=t.pl.find(y=>y.id===r.id)||{name:'?',face:''};return`<div class="${r.w?'w':''}" style="--j:${i}">${p.face}<p><b>${e(p.name)}</b><span>${r.w&&!r.ok?`najbliżej, ${opis(r)}`:opis(r)}</span></p>${r.w?`<em>+${r.w}</em>`:''}</div>`}).join('')}</div>`};
const ciasno=(r,k)=>{const L=r.querySelector('.hbL1');if(!L||r.__c===k||!L.clientHeight)return;r.__c=k;const D=[...L.children];D.forEach(x=>x.style.zoom='');const h=D.reduce((a,x)=>a+x.offsetHeight,0)+innerHeight*.03,z=Math.min(1,L.clientHeight/h);if(z<1)D.forEach(x=>x.style.zoom=z.toFixed(3))};
// t={ph:'wait'|'work'|'pins'|'show',pl,sent:[id],t0,len,P:[{id,x,y,z,a,b,w,kol}] (od 'pins'),cel,nazwa,note,R:[{id,ok,op,w}] (w 'show')}
const gra=typ=>({
  html:()=>`<div class="hbA${typ==='dom'?' hdW':''}"><div class="hbL1"><div class="hbQ"></div><div class="hbD"></div></div><div class="hcP${typ==='dom'?' hdD':' hdB'}"><div class="hcC"></div><div class="hcY"></div></div></div>`,
  sync(r,q,t,o){const N=Z.TYPY[typ].napis,fin=t.ph==='show',pin=t.ph==='pins'||fin,work=t.ph==='work',D=r.querySelector('.hbD');
    if(work&&r.__t0!==t.t0){r.__t0=t.t0;r.style.setProperty('--e',-Math.max(0,(Date.now()-t.t0)/1000).toFixed(2)+'s')}r.style.setProperty('--len',(t.len||30)+'s');
    tog(r,'fin',fin);tog(r,'pin',pin);tog(r,'zyw',!!o);
    set(r.querySelector('.hbQ'),fin?`<div class="hbW1"><b style="font-size:${nazwa(t.nazwa)}">${e(t.nazwa)}</b><span>${e(t.note)}</span></div>`:`<div class="hbG" style="font-size:${roz(q.text,7.2,t.pl.length>6?1200:1500)}">${e(q.text)}</div>`,o&&fin?'in':'');
    set(D,fin?`<div class="hbE">${lista(t)}</div>`:pin?`<div class="hbM"><b>${N.patrz[0]}</b><span>${N.patrz[1]}</span></div>`:`<div class="hbM"><b>${work?N.hasla[0]:'Telefony do ręki!'}</b><span>${work?N.hasla[1]:N.start}</span></div>${work?'<div class="hbB"><i></i></div>':''}<div class="gW">${faces(t.pl)}${work?'':qr()}</div>`);
    if(!pin)r.querySelectorAll('.gF i').forEach(x=>tog(x,'on',t.sent?.includes(x.dataset.id)));
    ciasno(r,t.ph+t.pl.length+innerHeight);
    postac(r,typ,t,!!o);r.querySelectorAll('.hcN').forEach(x=>{const w=fin&&t.R.find(y=>y.id===x.dataset.id);tog(x,'w',w&&w.w);tog(x,'z',w&&!w.w)})}
});
// ----- cztery zdjęcia: t={ph:'q'|'show',op:[adres zdjęcia ×4],wy (co wybrał gracz),ok (dobra, dopiero w 'show'),nz:[nazwy, dopiero w 'show'],note} -----
// podpisany jest tylko dobry i wybrany obrazek: te same rzeczy wracają w innych pytaniach, więc cztery podpisy zdradzałyby następne
const foto={
  html:()=>`<div class="hdF"><div class="hdT"></div><div class="hdK"></div><div class="hdP"></div></div>`,
  sync(r,q,t,o){const fin=t.ph==='show';tog(r,'fin',fin);tog(r,'zyw',!!o);
    const co=String(q.co||''),n=co.length,dl=n>16||n>11&&/\s/.test(co),sl=Math.max(...co.split(/\s+/).map(x=>x.length),1);
    set(r.querySelector('.hdT'),`${q.przed?`<span>${e(q.przed)}</span>`:''}<b${dl?' class="dl"':''} style="font-size:${(dl?Math.min(7.4,94/sl,Math.sqrt((fin?1500:2300)/n)):Math.min(11,76/n)).toFixed(2)}vh">${e(co)}</b>`);
    set(r.querySelector('.hdK'),t.op.map((u,i)=>`<div class="hdI" style="--j:${i}"><div><img src="${e(u)}" alt=""><p></p></div><i>${'ABCD'[i]}</i></div>`).join(''));
    r.querySelectorAll('.hdI').forEach((x,i)=>{tog(x,'ok',fin&&i===t.ok);tog(x,'zle',fin&&i===t.wy&&i!==t.ok);tog(x,'nie',fin&&i!==t.ok);tog(x,'wy',!fin&&i===t.wy);set(x.querySelector('p'),fin&&(i===t.ok||i===t.wy)?e(t.nz[i]):'')});
    set(r.querySelector('.hdP'),fin?`<p>${e(t.note)}</p>`:'',o&&fin?'in':'')}
};
Object.assign(window.ZQ_C4.M,{dom3:gra('dom'),buzia3:gra('buzia'),foto4:foto});
Object.assign(Z,{krok,zwolnij,grzej:typ=>{const g=scena(typ);const c=()=>{if(G!==g||g.brak)return;if(!g.ok)return setTimeout(c,150);if(!g.S.w&&!g.box){g.S.rozmiar(Math.round(innerHeight*.8),Math.round(innerHeight*PH/100));g.S.rysuj()}};c()},scenaTV:()=>G});
})();
