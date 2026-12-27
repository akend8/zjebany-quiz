// „Gdzie to masz?”: wspólna część dla pilota i telefonów. Liczenie trafień i ekran z ciałem na telefonie gracza.
// Pinezka = {s:'f'|'b' (przód albo tył), x, y} w pikselach obrazka 900 na 2160; 12 px = 1 cm.
(()=>{
const W=900,H=2160,CM=12,TOL=1.5,OBOK=20;
const srodek=(P,x,y)=>P.some(p=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=p[i],b=p[i+1],d=p[j],e=p[j+1];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c});
const brzeg=(P,x,y)=>{let m=1e9;for(const p of P)for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=p[j],b=p[j+1],u=p[i]-a,v=p[i+1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));m=Math.min(m,Math.hypot(x-a-t*u,y-b-t*v))}return m};
// Jak daleko pinezka jest od miejsca. Zła strona ciała to zawsze pudło i liczy się jak 20 cm dalej
function traf(cel,pin){const M=window.ZQ_MIEJSCA[cel],zla=!M.s.includes(pin.s),o=M[zla?M.s[0]:pin.s].p,x=zla?W-pin.x:pin.x,d=srodek(o,x,pin.y)?0:brzeg(o,x,pin.y)/CM;
  return{d:zla?Math.round(d)+OBOK:d<=TOL?0:Math.max(2,Math.round(d)),zla,ok:!zla&&d<=TOL}}
// Trafienie = v pkt dla każdego. Gdy nie trafi nikt, najbliższa pinezka dostaje 1 pkt
function wynik(cel,pins,v=2){const R=pins.map(p=>({...p,...traf(cel,p),w:0})),ok=R.some(r=>r.ok),m=Math.min(...R.map(r=>r.d));R.forEach(r=>{r.w=r.ok?v:!ok&&r.d===m?1:0});return R.sort((a,b)=>b.w-a.w||a.d-b.d)}

// Ekran na telefonie: pierwsze kliknięcie stawia pinezkę i przybliża, następne ją poprawia. Dwa palce też przybliżają
function tel(box,{pin=null,wyslij}={}){
  box.innerHTML=`<div class="hbT"><div class="hbV"><div class="hbS"><img alt="" draggable="false"><i class="hbI" hidden><svg viewBox="0 0 40 56" aria-hidden="true"><path d="M20 55C16 42 3 33 3 19a17 17 0 0 1 34 0c0 14-13 23-17 36Z" fill="#e9b949" stroke="#3a0d17" stroke-width="3"/><circle cx="20" cy="19" r="7" fill="#b3202f"/></svg></i></div><span class="hbL"></span><button type="button" class="hbZ" hidden>🔍 Oddal</button><p class="hbH">Kliknij miejsce na ciele</p></div><div class="hbU"><button type="button" class="hbO"></button><button type="button" class="hbW" disabled>Wyślij</button></div></div>`;
  const $=s=>box.querySelector(s),V=$('.hbV'),S=$('.hbS'),I=$('img'),P=$('.hbI'),A={f:null,b:null};
  let side=pin?.s||'f',s=1,x=0,y=0,f=1,done=false;const pt=new Map();let g=null;
  const src=k=>`cialo/skora_${k}.webp`;
  // maska: czy w danym miejscu jest ciało, żeby pinezka nie wisiała w powietrzu
  for(const k of 'fb'){const m=new Image();m.onload=()=>{const c=document.createElement('canvas');c.width=W/4;c.height=H/4;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(m,0,0,W/4,H/4);A[k]=q.getImageData(0,0,W/4,H/4).data};m.src=src(k)}
  const jest=(a,b)=>{const d=A[side];if(!d)return true;const i=Math.round(a/4),j=Math.round(b/4);return i>=0&&j>=0&&i<W/4&&j<H/4&&d[(j*W/4+i)*4+3]>90};
  const przy=(a,b)=>{if(jest(a,b))return[a,b];for(let r=8;r<=72;r+=8)for(let k=0;k<24;k++){const u=a+r*Math.cos(k*Math.PI/12),v=b+r*Math.sin(k*Math.PI/12);if(jest(u,v))return[Math.round(u),Math.round(v)]}return null};
  const lim=()=>{const w=V.clientWidth,h=V.clientHeight,bw=W*f*s,bh=H*f*s;x=bw<=w?(w-bw)/2:Math.min(0,Math.max(w-bw,x));y=bh<=h?(h-bh)/2:Math.min(0,Math.max(h-bh,y))};
  const put=an=>{lim();S.classList.toggle('an',!!an);S.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(f*s).toFixed(4)})`;$('.hbZ').hidden=s<1.05;
    P.hidden=!pin||pin.s!==side;if(pin){P.style.left=pin.x+'px';P.style.top=pin.y+'px'}P.style.transform=`scale(${(1/(f*s)).toFixed(4)})`};
  // po zmianie wielkości okienka środek widoku zostaje w tym samym miejscu ciała
  let vw=0,vh=0;const miara=()=>{const w=V.clientWidth,h=V.clientHeight;if(!h)return;const a=vw?(vw/2-x)/(f*s):W/2,b=vh?(vh/2-y)/(f*s):H/2;f=Math.min(h/H,w/W);x=w/2-a*f*s;y=h/2-b*f*s;vw=w;vh=h;put()};
  const strona=k=>{side=k;I.src=src(k);$('.hbL').textContent=k==='f'?'Przód':'Tył';$('.hbO').textContent=k==='f'?'🔄 Pokaż tył':'🔄 Pokaż przód'};
  const stan=()=>{const W=$('.hbW');W.disabled=!pin||done;W.textContent=done?'Wysłane ✓':pin?'✓ Tutaj!':'Wybierz miejsce';$('.hbH').textContent=pin?'Popraw kliknięciem albo wyślij':'Kliknij miejsce na ciele'};
  const zoom=(k,a,b,an)=>{const w=V.clientWidth,h=V.clientHeight;s=k;x=w/2-a*f*s;y=h/2-b*f*s;put(an)};
  const klik=(cx,cy)=>{if(done)return;const r=V.getBoundingClientRect(),p=przy(Math.round((cx-r.left-x)/(f*s)),Math.round((cy-r.top-y)/(f*s)));if(!p)return;pin={s:side,x:p[0],y:p[1]};stan();s<1.6?zoom(2.8,p[0],p[1],1):put();P.classList.remove('hop');void P.offsetWidth;P.classList.add('hop')};
  V.onpointerdown=ev=>{if(ev.target.closest('button'))return;ev.preventDefault();try{V.setPointerCapture(ev.pointerId)}catch{}pt.set(ev.pointerId,[ev.clientX,ev.clientY]);const q=[...pt.values()];g={t:Date.now(),x0:ev.clientX,y0:ev.clientY,ruch:pt.size>1||!!g?.ruch&&pt.size>1,x,y,s,d:q.length>1?Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]):0,m:q.length>1?[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2]:null}};
  V.onpointermove=ev=>{if(!pt.has(ev.pointerId)||!g)return;pt.set(ev.pointerId,[ev.clientX,ev.clientY]);const q=[...pt.values()],r=V.getBoundingClientRect();
    if(q.length>1&&g.d){const d=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]),m=[(q[0][0]+q[1][0])/2,(q[0][1]+q[1][1])/2],k=Math.max(1,Math.min(6,g.s*d/g.d)),a=(g.m[0]-r.left-g.x)/g.s,b=(g.m[1]-r.top-g.y)/g.s;g.ruch=true;s=k;x=m[0]-r.left-a*k;y=m[1]-r.top-b*k;return put()}
    const dx=ev.clientX-g.x0,dy=ev.clientY-g.y0;if(!g.ruch&&Math.hypot(dx,dy)<10)return;g.ruch=true;x=g.x+dx;y=g.y+dy;put()};
  const up=ev=>{if(!pt.delete(ev.pointerId)||!g)return;if(!pt.size){const c=g;g=null;if(!c.ruch&&ev.type==='pointerup')klik(ev.clientX,ev.clientY)}else{const q=[...pt.values()][0];g={...g,x0:q[0],y0:q[1],x,y,s,d:0,ruch:true}}};
  V.onpointerup=up;V.onpointercancel=up;V.onwheel=ev=>{ev.preventDefault();const r=V.getBoundingClientRect(),a=(ev.clientX-r.left-x)/s,b=(ev.clientY-r.top-y)/s;s=Math.max(1,Math.min(6,s*(ev.deltaY<0?1.2:1/1.2)));x=ev.clientX-r.left-a*s;y=ev.clientY-r.top-b*s;put()};
  $('.hbZ').onclick=()=>{s=1;put(1)};
  $('.hbO').onclick=()=>{S.classList.remove('an');V.classList.remove('obr2');void V.offsetWidth;V.classList.add('obr2');setTimeout(()=>{strona(side==='f'?'b':'f');s=1;put()},150)};
  $('.hbW').onclick=()=>{if(!pin||done)return;done=true;stan();wyslij?.({...pin})};
  strona(side);stan();new ResizeObserver((_,o)=>box.isConnected?miara():o.disconnect()).observe(V);miara();
  return{get pin(){return pin},odblokuj(){done=false;stan()},widok:(k,a,b)=>{if(k!==side)strona(k);zoom(a?2.4:1,a||W/2,b||H/2,1)},scena:S}}
window.ZQ_CIALO={W,H,CM,traf,wynik,tel,podpis:'Model ciała: BodyParts3D © DBCLS, CC BY 4.0'};
})();
