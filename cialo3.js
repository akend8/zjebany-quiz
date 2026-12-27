// „Gdzie to masz?” w 3D: liczenie trafień (pilot) i ekran z ciałem do kręcenia (telefon gracza).
// Pinezka = {x,y,z (mm na skórze), a, b (stopnie: skąd patrzył gracz)}. Liczy się miejsce pod palcem, tak jak je widać.
(()=>{
const TOL=1.5,RAD=Math.PI/180,D3=()=>window.ZQ_3D;
const pkt={};const punkty=k=>pkt[k]||(pkt[k]=new Int16Array(Uint8Array.from(atob(window.ZQ_M3[k].q),c=>c.charCodeAt(0)).buffer));
// Ile cm obok: promień z oka przez pinezkę mija miejsce. Gdy z tej strony miejsca nie widać, liczy się zwykła odległość
function traf(cel,p){const M=window.ZQ_M3[cel],q=punkty(cel),a=p.a*RAD,b=p.b*RAD,o=[Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)],i=((p.a%360)+360)%360/15,gl=Math.max(M.g[Math.floor(i)%24]&&M.g[Math.ceil(i)%24]?Math.max(M.g[Math.floor(i)%24],M.g[Math.ceil(i)%24]):M.g[Math.round(i)%24])*10;
  let m=1e9,w=1e9;for(let k=0;k<q.length;k+=3){const x=q[k]-p.x,y=q[k+1]-p.y,z=q[k+2]-p.z,r=x*x+y*y+z*z,g=-(x*o[0]+y*o[1]+z*o[2]);if(r<w)w=r;if(gl&&g<=gl&&g>-40){const d=r-g*g;if(d<m)m=d}}
  const cm=v=>Math.max(0,Math.sqrt(Math.max(0,v))-M.r*.6)/10,d=m<1e9?cm(m):Math.max(3,cm(w)),ok=m<1e9&&d<=TOL;return{ok,d:ok?0:Math.max(2,Math.round(d))}}
// Trafienie = v pkt dla każdego. Gdy nie trafi nikt, najbliższa pinezka dostaje 1 pkt
function wynik(cel,pins,v=2){const R=pins.map(p=>({...p,...traf(cel,p),w:0})),ok=R.some(r=>r.ok),m=Math.min(...R.map(r=>r.d));R.forEach(r=>{r.w=r.ok?v:!ok&&r.d===m?1:0});return R.sort((a,b)=>b.w-a.w||a.d-b.d)}

// Telefon: jeden palec kręci ciałem, dwa palce przybliżają i przesuwają, kliknięcie stawia pinezkę
function tel(box,{pin=null,wyslij}={}){
  box.innerHTML=`<div class="hcT"><div class="hcV"><canvas></canvas><i class="hcI" hidden><svg viewBox="0 0 40 56" aria-hidden="true"><path d="M20 55C16 42 3 33 3 19a17 17 0 0 1 34 0c0 14-13 23-17 36Z" fill="#e9b949" stroke="#3a0d17" stroke-width="3"/><circle cx="20" cy="19" r="7" fill="#b3202f"/></svg></i><p class="hcL">Wczytuję postać…</p><button type="button" class="hcZ" hidden>🔍 Oddal</button><p class="hcH"></p></div><div class="hcU"><button type="button" class="hcW" disabled>Wybierz miejsce</button></div></div>`;
  const $=s=>box.querySelector(s),V=$('.hcV'),P=$('.hcI'),SR=[0,.865,0];let S,nor=null,done=false,brudne=true,auto=!pin,vk=0,cel=null,t0=0,zyje=true,odk=null;
  try{S=new(D3().Scena)($('canvas'),{dpr:2.5})}catch{box.querySelector('.hcL').textContent='Ten telefon nie pokaże postaci. Kliknij „To nie ja” i postaw pinezkę na telefonie sąsiada.';return{get pin(){return null},odblokuj(){}}}
  if(pin)S.patrz(pin.a);
  const ile=()=>S.h/(S.H/S.zoom); // piksele na metr
  const stan=()=>{const W=$('.hcW');W.disabled=!pin||done;W.textContent=done?'Wysłane ✓':pin?'✓ Tutaj!':'Wybierz miejsce';$('.hcH').textContent=pin?'Popraw kliknięciem albo wyślij':'Kręć palcem i kliknij miejsce'};
  const rys=()=>{if(odk&&S.obj.cel&&S.obj[odk.w]){const q=Math.min(1,(performance.now()-odk.t)/900);D3().przeswietl(S,odk.w,1-q*(odk.w==='miesnie'?.88:.66),.5);if(q<1)brudne=true}else S.rysuj();const Q=pin&&[pin.x/1e3,pin.y/1e3,pin.z/1e3];P.hidden=!pin||!S.obj.skora;if(!P.hidden){const [x,y]=S.rzut(Q),o=S.oko();nor=nor||S.normalna('skora',Q);const tyl=nor[0]*o[0]+nor[1]*o[1]+nor[2]*o[2]<-.12;P.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;P.classList.toggle('tyl',tyl)}$('.hcZ').hidden=S.zoom<1.05};
  const lim=()=>{S.poch=Math.max(-.45,Math.min(.6,S.poch));S.zoom=Math.max(1,Math.min(7,S.zoom));const f=S.fok,w=1-1/S.zoom;f[1]=Math.max(.865-.9*w,Math.min(.865+.9*w,f[1]));const r=Math.hypot(f[0],f[2]),m=.34*Math.min(1,w*1.6);if(r>m){f[0]*=m/(r||1);f[2]*=m/(r||1)}};
  const petla=t=>{if(!zyje)return;if(!box.isConnected){zyje=false;S.g.getExtension('WEBGL_lose_context')?.loseContext();return}requestAnimationFrame(petla);const dt=Math.min(50,t-t0)/1e3;t0=t;
    if(auto){S.kat+=dt*.55;brudne=true}else if(!g&&Math.abs(vk)>.02){S.kat+=vk*dt;vk*=Math.exp(-dt*3.4);brudne=true}
    if(cel){const k=Math.min(1,(t-cel.t)/420),e=1-(1-k)**3;S.zoom=cel.z0+(cel.z1-cel.z0)*e;S.poch=cel.p0*(1-e*cel.pp);if(cel.da)S.kat=cel.k0+cel.da*e;for(let i=0;i<3;i++)S.fok[i]=cel.f0[i]+(cel.f1[i]-cel.f0[i])*e;if(k===1)cel=null;brudne=true}
    if(brudne&&S.w){brudne=false;rys()}};
  const jedz=(z1,f1,pp=0)=>{cel={t:performance.now(),z0:S.zoom,z1,f0:[...S.fok],f1,p0:S.poch,pp};vk=0};
  // odpowiedź na telefonie: ciało robi się szklane, obraca się do złotego miejsca i dalej można nim kręcić
  const odkryj=c=>{const M=window.ZQ_M3[c];done=true;auto=false;return Promise.all([D3().warstwa(S,M.w),D3().cel(S,c)]).then(()=>{const b=M.b,k0=S.kat,cl=[0,1,2].map(i=>(b[i]+b[i+3])/2),sz=Math.max(b[4]-b[1],Math.hypot(b[3]-b[0],b[5]-b[2]),.1),z=Math.max(1,Math.min(3,.95/sz)),r=((-M.k*RAD-k0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;odk={w:M.w,t:performance.now()};jedz(z,z<1.05?[...SR]:cl,1);cel.k0=k0;cel.da=r;brudne=true})};
  const klik=(cx,cy)=>{if(done||!S.obj.skora)return;const r=V.getBoundingClientRect(),x=cx-r.left,y=cy-r.top;const Q=S.traf(['skora','boks'],x,y);if(!Q)return;auto=false;
    pin={x:Math.round(Q[0]*1e3),y:Math.round(Q[1]*1e3),z:Math.round(Q[2]*1e3),a:S.skad()[0],b:S.skad()[1]};nor=null;stan();if(S.zoom<1.6)jedz(2.7,Q);brudne=true;P.classList.remove('hop');void P.offsetWidth;P.classList.add('hop')};
  const pt=new Map();let g=null;const dwa=()=>{const [a,b]=[...pt.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}};
  const przes=(dx,dy)=>{S.macierz();const R=S.R,k=ile();for(let i=0;i<3;i++)S.fok[i]+=-R[i*3]*dx/k+R[i*3+1]*dy/k};
  V.onpointerdown=ev=>{if(ev.target.closest('button'))return;ev.preventDefault();try{V.setPointerCapture(ev.pointerId)}catch{}pt.set(ev.pointerId,[ev.clientX,ev.clientY]);auto=false;vk=0;cel=null;g={x:ev.clientX,y:ev.clientY,x0:ev.clientX,y0:ev.clientY,t:performance.now(),ruch:pt.size>1||!!g?.ruch,L:[]};if(pt.size>1)Object.assign(g,dwa())};
  V.onpointermove=ev=>{if(!pt.has(ev.pointerId)||!g)return;pt.set(ev.pointerId,[ev.clientX,ev.clientY]);
    if(pt.size>1){const n=dwa(),r=V.getBoundingClientRect(),z=S.zoom;g.ruch=true;S.zoom=Math.max(1,Math.min(7,z*n.d/(g.d||n.d)));
      // punkt między palcami zostaje pod palcami
      const px=g.m[0]-r.left-S.w/2,py=g.m[1]-r.top-S.h/2,q=S.zoom/z;przes(n.m[0]-g.m[0]-px*(q-1),n.m[1]-g.m[1]-py*(q-1));Object.assign(g,n);lim();brudne=true;return}
    if(!g.ruch&&Math.hypot(ev.clientX-g.x0,ev.clientY-g.y0)<9)return;const dx=ev.clientX-g.x,dy=ev.clientY-g.y,t=performance.now();g.ruch=true;g.x=ev.clientX;g.y=ev.clientY;
    const da=dx/(ile()*.17);S.kat+=da;g.L.push([t,da]);while(g.L.length&&t-g.L[0][0]>90)g.L.shift();
    if(S.zoom>1.15)przes(0,dy);else S.poch+=dy/S.h*1.5;lim();brudne=true};
  const up=ev=>{if(!pt.delete(ev.pointerId)||!g)return;if(pt.size){const [q]=pt.values();g={...g,x:q[0],y:q[1],ruch:true,L:[]};return}const c=g;g=null;if(!c.ruch){if(ev.type==='pointerup')klik(ev.clientX,ev.clientY);return}const t=performance.now(),L=c.L.filter(q=>t-q[0]<90);vk=L.length>1?Math.max(-7,Math.min(7,L.reduce((s,q)=>s+q[1],0)/.09)):0};
  V.onpointerup=up;V.onpointercancel=up;V.onwheel=ev=>{ev.preventDefault();auto=false;cel=null;const r=V.getBoundingClientRect(),z=S.zoom,px=ev.clientX-r.left-S.w/2,py=ev.clientY-r.top-S.h/2;S.zoom=Math.max(1,Math.min(7,z*(ev.deltaY<0?1.18:1/1.18)));const q=S.zoom/z;przes(-px*(q-1),-py*(q-1));lim();brudne=true};
  $('.hcZ').onclick=()=>jedz(1,[...SR],1);
  $('.hcW').onclick=()=>{if(!pin||done)return;done=true;stan();wyslij?.({...pin})};
  stan();new ResizeObserver((_,o)=>{if(!box.isConnected)return o.disconnect();S.rozmiar(V.clientWidth,V.clientHeight);brudne=true}).observe(V);S.rozmiar(V.clientWidth,V.clientHeight);
  D3().postac(S).then(()=>{$('.hcL')?.remove();brudne=true}).catch(()=>{const l=$('.hcL');if(l)l.textContent='Nie wczytało się. Odśwież stronę.'});requestAnimationFrame(petla);
  return{get pin(){return pin},odblokuj(){done=false;stan()},odkryj,S,pokaz(a,f,z){auto=false;S.patrz(a);S.poch=0;if(f)S.fok=[...f];S.zoom=z||1;brudne=true}}}
// pinezka z telefonu: same liczby w rozsądnym zakresie
const pin=v=>{const p={};for(const [k,a,b] of [['x',-700,700],['y',-60,1850],['z',-500,500],['a',0,360],['b',-90,90]]){const n=+v?.[k];if(!(n>=a&&n<=b))return null;p[k]=Math.round(n)}return p};
window.ZQ_CIALO3={pin,traf,wynik,tel,punkty,podpis:'Model ciała: BodyParts3D © DBCLS, CC BY 4.0'};
})();
