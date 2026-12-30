// Wspólny silnik gier z pinezką w 3D: „Fachowiec” (dom) i „Mejk-Ap” (buzia). Liczenie trafień (pilot) i ekran telefonu gracza.
// Pinezka = {x,y,z (dom: cm, buzia: mm), a,b (stopnie: skąd patrzył gracz), w (dom: 0 cały, 1 bez dachu, 2 środek)}.
(()=>{
const RAD=Math.PI/180,FD=[0,.235,0],FB=[0,.502,.03];
const DR=['krokiew','jetka','murlata','platew','slup','miecz','wymian','lata','kontrlata','kleszcze'];
// drobne miejsca wymagają dokładniejszej pinezki (dom: cm, buzia: mm)
const TOL={stopien:5,podstopien:5,oscieze:8,kapinos:6,szpros:10,obrzeze:10,rynhak:10,czyszczak:12,papa:8,chudziak:8,membrana:8,welna:10,szpilka:12,odpow:12,zawor_b:10,pompa_ob:12,tralka:10,dach_went:15,
 rook:2.5,daith:2.5,conch:2.5,antitragus:2.5,snug:2.5,industrial:3,aegyo:2.5,lipflip:2.5,kacik_z:3,bridge:3,bunny:3,kolumella:3,nostril:3,labret:3,snake:3,brodkowa:3};
const TYPY={
  dom:{M:()=>window.ZQ_DOM_M,nowa:(cv,o)=>new window.ZQ_DOM.Dom(cv,o),wczesniej:()=>window.ZQ_DOM.wczesniej(),fok:FD,H:(w,h)=>Math.max(.93,.99*h/w),HTV:.92,kat:-25,poch:.4,pmin:-.3,pmax:1.25,promien:.36,zmax:9,zklik:2.6,pion:2.2,bok:.5,gora:[-.02,.62],poziomy:['Cały dom','Bez dachu','Środek'],
    tol:c=>TOL[c]||(DR.includes(c)?8:20),gl:15,tyl:-20,opis:d=>d<100?`${Math.max(5,Math.round(d/5)*5)} cm obok`:`${(d/100).toFixed(1).replace('.',',')} m obok`,
    klik:(S,x,y)=>{const q=S.traf(x,y);return q&&q.map(v=>Math.round(v*100))},scena:(S,p)=>S.do3([p.x/100,p.y/100,p.z/100]),pudelko:(S,b)=>[S.do3(b.slice(0,3)),S.do3(b.slice(3))],zakres:[-1200,1500],
    napis:{gdzie:'Obracaj palcem i kliknij miejsce',czekaj:'Stawiam dom…',brak:'Ten telefon nie pokaże domu.',hasla:['Pokażcie to na telefonach!','Kręcisz domem, zdejmujesz dach, klikasz'],start:'Każdy dostanie na telefon ten dom',patrz:['No to patrzymy…','Kto był na budowie, a kto tylko z piwem?']}},
  buzia:{M:()=>window.ZQ_BUZ_M,nowa:(cv,o)=>new window.ZQ_BUZ.Buzia(cv,o),wczesniej:()=>window.ZQ_BUZ.wczesniej(),fok:FB,H:(w,h)=>Math.max(.3,.232*h/w),HTV:.345,kat:20,poch:.03,pmin:-.5,pmax:.6,promien:.09,zmax:7,zklik:2.4,pion:1.15,bok:.12,gora:[.33,.66],hustawka:55,
    tol:c=>TOL[c]||4,gl:8,tyl:-4,opis:d=>`${Math.max(.5,d/10).toFixed(1).replace('.',',')} cm obok`,
    klik:(S,x,y)=>{const q=S.klik(x,y);return q&&q.map(v=>Math.round(v*1e3))},scena:(S,p)=>[p.x/1e3,p.y/1e3,p.z/1e3],pudelko:(S,b)=>[b.slice(0,3).map(v=>v/1e3),b.slice(3).map(v=>v/1e3)],zakres:[-400,900],
    napis:{gdzie:'Obracaj palcem i kliknij miejsce',czekaj:'Wczytuję buzię…',brak:'Ten telefon nie pokaże buzi.',hasla:['Pokażcie to na telefonach!','Kręcisz głową, klikasz miejsce i wysyłasz'],start:'Każdy dostanie na telefon tę buzię',patrz:['No to patrzymy…','Kto się maluje, a kto tylko udaje?']}}
};
const pkt={},punkty=(t,c)=>pkt[t+c]||(pkt[t+c]=new Int16Array(Uint8Array.from(atob(TYPY[t].M()[c].q),x=>x.charCodeAt(0)).buffer));
// Trafione, gdy pinezka stoi przy miejscu albo gdy miejsce jest tuż pod palcem, patrząc tak jak gracz
function traf(t,cel,p){const T=TYPY[t],M=T.M()[cel],q=punkty(t,cel),a=p.a*RAD,b=p.b*RAD,o=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],gl=(M.gl||0)*100+T.gl,lz=M.r*.6;let w=1e12,m=1e12;
  for(let k=0;k<q.length;k+=3){const x=q[k]-p.x,y=q[k+1]-p.y,z=q[k+2]-p.z,r=x*x+y*y+z*z,g=-(x*o[0]+y*o[1]+z*o[2]);if(r<w)w=r;if(g>=T.tyl&&g<=gl&&r-g*g<m)m=r-g*g}
  const d=Math.max(0,Math.min(Math.sqrt(w),m<1e12?Math.sqrt(Math.max(0,m)):1e6)-lz),ok=d<=T.tol(cel);return{ok,d:ok?0:Math.round(Math.max(d,1))}}
// Trafienie = v pkt dla każdego. Gdy nie trafi nikt, najbliższa pinezka dostaje 1 pkt
function wynik(t,cel,pins,v=2){const R=pins.map(p=>({...p,...traf(t,cel,p),w:0})),ok=R.some(r=>r.ok),m=Math.min(...R.map(r=>r.d));R.forEach(r=>{r.w=r.ok?v:!ok&&r.d===m?1:0;if(!r.ok)r.op=TYPY[t].opis(r.d)});return R.sort((a,b)=>b.w-a.w||a.d-b.d)}
const pin=(t,v)=>{const p={},[a,b]=TYPY[t].zakres;for(const [k,x,y] of [['x',a,b],['y',a,b],['z',a,b],['a',0,360],['b',-90,90],['w',0,2]]){const n=+(v?.[k]??(k==='w'?0:NaN));if(!(n>=x&&n<=y))return null;p[k]=Math.round(n)}return p};
const srodek=(T,S,c)=>{const [a,b]=T.pudelko(S,T.M()[c].b);return{c:[0,1,2].map(i=>(a[i]+b[i])/2),r:Math.max(Math.abs(b[1]-a[1]),Math.hypot(b[0]-a[0],b[2]-a[2]))}};
// jak wygląda odpowiedź po s sekundach: dom zdejmuje dach i ściany, na buzi pojawia się makijaż
const odslon=(t,S,s)=>{if(t==='dom')S.rysuj(Math.min(1,Math.max(0,s-.3)/.5)*(.34+.2*Math.sin(s*5)));else{const k=Math.min(1,Math.max(0,s)/.5),z=s<2.6?1:.5+.5*Math.cos((s-2.6)*1.5);S.mk=[k,k*z,1];S.rysuj()}};

// Telefon: jeden palec obraca, dwa palce przybliżają i przesuwają, kliknięcie stawia pinezkę
function tel(box,typ,{pin:p0=null,wyslij}={}){const T=TYPY[typ],N=T.napis;
  box.innerHTML=`<div class="hcT"><div class="hcV"><canvas></canvas><i class="hcI" hidden><svg viewBox="0 0 40 56" aria-hidden="true"><path d="M20 55C16 42 3 33 3 19a17 17 0 0 1 34 0c0 14-13 23-17 36Z" fill="#e9b949" stroke="#3a0d17" stroke-width="3"/><circle cx="20" cy="19" r="7" fill="#b3202f"/></svg></i><p class="hcL">${N.czekaj}</p>${T.poziomy?`<div class="hdZ">${T.poziomy.map((n,i)=>`<button type="button" data-w="${i}">${n}</button>`).join('')}</div>`:''}<button type="button" class="hcZ${T.poziomy?' hdO':''}" hidden>🔍 Oddal</button><p class="hcH"></p></div><div class="hcU"><button type="button" class="hcW" disabled>Wybierz miejsce</button></div></div>`;
  const $=s=>box.querySelector(s),V=$('.hcV'),P=$('.hcI');let S,pin=p0,nor=null,done=false,brudne=true,auto=!pin,vk=0,cel=null,t0=0,zyje=true,odk=null,got=false;
  try{S=T.nowa($('canvas'),{dpr:2.5})}catch{$('.hcL').textContent=N.brak+' Kliknij „To nie ja” i postaw pinezkę na telefonie sąsiada.';return{get pin(){return null},odblokuj(){},odkryj(){return Promise.resolve()}}}
  S.fok=[...T.fok];S.patrz(pin?pin.a:T.kat);S.poch=pin?pin.b*RAD:T.poch;if(pin&&T.poziomy)S.poziom=pin.w;
  const ile=()=>S.h/(S.H/S.zoom),stan=()=>{const W=$('.hcW');W.disabled=!pin||done;W.textContent=done?'Wysłane ✓':pin?'✓ Tutaj!':'Wybierz miejsce';$('.hcH').textContent=pin?'Popraw kliknięciem albo wyślij':N.gdzie;box.querySelectorAll('.hdZ button').forEach(b=>b.classList.toggle('on',+b.dataset.w===S.poziom))};
  const rys=()=>{if(odk){odslon(typ,S,(performance.now()-odk)/1e3);brudne=true}else S.rysuj();P.hidden=!pin||!got;if(!P.hidden){const Q=T.scena(S,pin),[x,y]=S.rzut(Q),o=S.oko();if(!nor)nor=S.obj?.skora?S.normalna('skora',Q):[Math.sin(pin.a*RAD)*Math.cos(pin.b*RAD),Math.sin(pin.b*RAD),Math.cos(pin.a*RAD)*Math.cos(pin.b*RAD)];const n=nor[0]*o[0]+nor[1]*o[1]+nor[2]*o[2];P.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;P.classList.toggle('tyl',n<-.12||!!T.poziomy&&pin.w!==S.poziom&&!odk)}$('.hcZ').hidden=S.zoom<1.05};
  const lim=()=>{S.poch=Math.max(T.pmin,Math.min(T.pmax,S.poch));S.zoom=Math.max(1,Math.min(T.zmax,S.zoom));const f=S.fok,w=1-1/S.zoom,b=T.bok*Math.min(1,w*1.6);for(const i of [0,2])f[i]=Math.max(T.fok[i]-b,Math.min(T.fok[i]+b,f[i]));f[1]=Math.max(T.fok[1]+(T.gora[0]-T.fok[1])*w,Math.min(T.fok[1]+(T.gora[1]-T.fok[1])*w,f[1]))};
  const petla=t=>{if(!zyje)return;if(!box.isConnected){zyje=false;S.g.getExtension('WEBGL_lose_context')?.loseContext();return}requestAnimationFrame(petla);const dt=Math.min(50,t-t0)/1e3;t0=t;if(!got)return;
    if(auto){if(T.hustawka)S.patrz(Math.sin(t/1700)*T.hustawka*.6);else S.kat+=dt*.4;brudne=true}else if(!g&&Math.abs(vk)>.02){S.kat+=vk*dt;vk*=Math.exp(-dt*3.4);brudne=true}
    if(cel){const k=Math.min(1,(t-cel.t)/(cel.ms||420)),e=1-(1-k)**3;S.zoom=cel.z0+(cel.z1-cel.z0)*e;S.poch=cel.p0+(cel.p1-cel.p0)*e;if(cel.da)S.kat=cel.k0+cel.da*e;for(let i=0;i<3;i++)S.fok[i]=cel.f0[i]+(cel.f1[i]-cel.f0[i])*e;if(k===1)cel=null;brudne=true}
    if(S.plyn&&S.plyn(dt))brudne=true;
    if(brudne&&S.w){brudne=false;rys()}};
  const jedz=(z1,f1,p1=S.poch,ms)=>{cel={t:performance.now(),z0:S.zoom,z1,f0:[...S.fok],f1:[...f1],p0:S.poch,p1,ms};vk=0};
  // odpowiedź na telefonie: obraca się do złotego miejsca i dalej można kręcić
  const odkryj=c=>{const M=T.M()[c];done=true;auto=false;return Promise.resolve(typ==='dom'?(S.cel=c,S.celA=1,S.poziom=M.pz,stan()):S.maska(c)).then(()=>{const m=srodek(T,S,c),z=Math.max(1,Math.min(typ==='dom'?3:3.4,S.H/(m.r*2.4+.02))),r=((-M.k*RAD-S.kat)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;odk=performance.now();jedz(z,z<1.05?T.fok:m.c,M.p,900);cel.k0=S.kat;cel.da=r||1e-6;brudne=true})};
  const klik=(cx,cy)=>{if(done||!got)return;const r=V.getBoundingClientRect(),Q=T.klik(S,cx-r.left,cy-r.top);if(!Q)return;auto=false;const [a,b]=S.skad();
    pin={x:Q[0],y:Q[1],z:Q[2],a,b,w:S.poziom||0};nor=null;stan();if(S.zoom<T.zklik*.6)jedz(T.zklik,T.scena(S,pin));brudne=true;P.classList.remove('hop');void P.offsetWidth;P.classList.add('hop')};
  const pt=new Map();let g=null;const dwa=()=>{const [a,b]=[...pt.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}};
  const przes=(dx,dy)=>{S.macierz();const R=S.R,k=ile();for(let i=0;i<3;i++)S.fok[i]+=-R[i*3]*dx/k+R[i*3+1]*dy/k};
  V.onpointerdown=ev=>{if(ev.target.closest('button'))return;ev.preventDefault();try{V.setPointerCapture(ev.pointerId)}catch{}pt.set(ev.pointerId,[ev.clientX,ev.clientY]);auto=false;vk=0;cel=null;g={x:ev.clientX,y:ev.clientY,x0:ev.clientX,y0:ev.clientY,ruch:pt.size>1||!!g?.ruch,L:[]};if(pt.size>1)Object.assign(g,dwa())};
  V.onpointermove=ev=>{if(!pt.has(ev.pointerId)||!g)return;pt.set(ev.pointerId,[ev.clientX,ev.clientY]);
    if(pt.size>1){const n=dwa(),r=V.getBoundingClientRect(),z=S.zoom;g.ruch=true;S.zoom=Math.max(1,Math.min(T.zmax,z*n.d/(g.d||n.d)));const px=g.m[0]-r.left-S.w/2,py=g.m[1]-r.top-S.h/2,q=S.zoom/z;przes(n.m[0]-g.m[0]-px*(q-1),n.m[1]-g.m[1]-py*(q-1));Object.assign(g,n);lim();brudne=true;return}
    if(!g.ruch&&Math.hypot(ev.clientX-g.x0,ev.clientY-g.y0)<9)return;const dx=ev.clientX-g.x,dy=ev.clientY-g.y,t=performance.now();g.ruch=true;g.x=ev.clientX;g.y=ev.clientY;
    const da=dx/(ile()*T.promien);S.kat+=da;g.L.push([t,da]);while(g.L.length&&t-g.L[0][0]>90)g.L.shift();
    if(S.zoom>T.pion)przes(0,dy);else S.poch+=dy/S.h*2.2;lim();brudne=true};
  const up=ev=>{if(!pt.delete(ev.pointerId)||!g)return;if(pt.size){const [q]=pt.values();g={...g,x:q[0],y:q[1],ruch:true,L:[]};return}const c=g;g=null;if(!c.ruch){if(ev.type==='pointerup')klik(ev.clientX,ev.clientY);return}const t=performance.now(),L=c.L.filter(q=>t-q[0]<90);vk=L.length>1?Math.max(-7,Math.min(7,L.reduce((s,q)=>s+q[1],0)/.09)):0};
  V.onpointerup=up;V.onpointercancel=up;V.onwheel=ev=>{ev.preventDefault();auto=false;cel=null;const r=V.getBoundingClientRect(),z=S.zoom,px=ev.clientX-r.left-S.w/2,py=ev.clientY-r.top-S.h/2;S.zoom=Math.max(1,Math.min(T.zmax,z*(ev.deltaY<0?1.18:1/1.18)));const q=S.zoom/z;przes(-px*(q-1),-py*(q-1));lim();brudne=true};
  $('.hcZ').onclick=()=>jedz(1,T.fok,T.poch);
  box.querySelectorAll('.hdZ button').forEach(b=>b.onclick=()=>{if(odk)return;S.poziom=+b.dataset.w;auto=false;stan();brudne=true});
  $('.hcW').onclick=()=>{if(!pin||done)return;done=true;stan();wyslij?.({...pin})};
  const roz=()=>{S.H=T.H(V.clientWidth||1,V.clientHeight||1);S.rozmiar(V.clientWidth,V.clientHeight);brudne=true};stan();new ResizeObserver((_,o)=>{if(!box.isConnected)return o.disconnect();roz()}).observe(V);roz();
  S.wczytaj().then(()=>{got=true;$('.hcL')?.remove();brudne=true}).catch(()=>{const l=$('.hcL');if(l)l.textContent='Nie wczytało się. Odśwież stronę.'});requestAnimationFrame(petla);
  return{get pin(){return pin},odblokuj(){done=false;stan()},odkryj,S,get got(){return got},rzut:p=>S.rzut(T.scena(S,p)),pokaz(a,b,f,z,w){auto=false;cel=null;vk=0;S.patrz(a);S.poch=b;S.fok=[...(f||T.fok)];S.zoom=z||1;if(w!==undefined){S.poziom=w;stan()}brudne=true}}}
window.ZQ_PIN={TYPY,traf,wynik,punkty,pin,tel,srodek,odslon};
})();
