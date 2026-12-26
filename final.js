// Ostatnia runda: schody do tronu. Pełny ekran rysowany na płótnie 1600x900, które skaluje się do telewizora.
// Ekran wynika tylko ze stanu t: {ph:'start'|'adv'|'q'|'show'|'go'|'win',pl:[{id,name,color,face,pts,pos,d}],no,text,opts,t0,len,sent:[id],ok,pick:{id:nr},risk:{id:1},duel:[id],win:id,best:{name,pts}}
// pos = schodek (0 to podłoga, 8 to tron), d = ostatnia zmiana; ok, pick i risk trafiają na stronę dopiero w 'show'.
(()=>{
const {e,tog,replay}=window.ZQ_C4.kit;
const W=1600,H=900,TOP=8,FLOOR=280,STEP=146,X0=30,BASE=46,RISE=57;
const col=k=>k<=0?[X0,FLOOR]:k>=TOP?[X0+FLOOR+STEP*(TOP-1),238]:[X0+FLOOR+STEP*(k-1),STEP];
const lvl=k=>BASE+RISE*Math.min(TOP,Math.max(0,k));
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const odm=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const TRON='<svg class="fTr" viewBox="0 0 230 340" aria-hidden="true"><defs><linearGradient id="fnG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#a8701d"/></linearGradient><radialGradient id="fnV" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#b3202f"/><stop offset="1" stop-color="#4a0c18"/></radialGradient></defs><path d="M28 330V128C28 78 70 56 115 34c45 22 87 44 87 94v202Z" fill="#3d2508"/><path d="M34 330V130c0-46 40-66 81-86 41 20 81 40 81 86v200Z" fill="url(#fnG)"/><path d="M52 330V136c0-36 30-52 63-68 33 16 63 32 63 68v194Z" fill="url(#fnV)"/><g fill="#e9b949"><circle cx="85" cy="150" r="5"/><circle cx="145" cy="150" r="5"/><circle cx="115" cy="180" r="5"/><circle cx="85" cy="210" r="5"/><circle cx="145" cy="210" r="5"/></g><circle cx="34" cy="126" r="15" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/><circle cx="196" cy="126" r="15" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/><path d="M8 236h30v98H8zM192 236h30v98h-30z" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/><path d="M36 262h158v34H36z" fill="#c62a3b" stroke="#3d2508" stroke-width="4"/><path d="M36 296h158v38H36z" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/></svg>';
const RAY=`<svg class="fRy" viewBox="-100 -100 200 200" aria-hidden="true"><path fill="#ffd97a" fill-opacity=".3" d="${Array.from({length:14},(_,i)=>{const a=i*Math.PI/7,b=a+.2,p=x=>`${(100*Math.sin(x)).toFixed(1)} ${(-100*Math.cos(x)).toFixed(1)}`;return`M0 0L${p(a)} ${p(b)}Z`}).join('')}"/></svg>`;
const stairs=()=>Array.from({length:TOP+1},(_,k)=>{const [x,w]=col(k);return`<div class="fSt${k===TOP?' t':k?'':' z'}" style="left:${x}px;width:${w}px;height:${lvl(k)}px">${k&&k<TOP?`<b>${k}</b>`:''}</div>`}).join('');
const HTML=`<div class="fn"><div class="fS"><div class="fHd"></div>${RAY}${TRON}<img class="fLw" src="lew.webp" alt="">${stairs()}<div class="fPl"></div></div><div class="fQ"><div class="fTm"><b></b><span><i></i></span><u></u></div><div class="fX"></div><div class="fO"></div><div class="fL"></div><div class="fR"></div></div></div>`;

// Rozstawienie twarzy: im więcej osób na schodku, tym mniejsze; na podłodze mieści się 12
const SZ={a:[112,154],b:[94,130],c:[66,94]};
function place(P){const G={},out={};for(const p of P)(G[Math.min(TOP,Math.max(0,p.pos))]||(G[Math.min(TOP,Math.max(0,p.pos))]=[])).push(p);
  for(const k in G){const L=G[k],n=L.length,[x,w]=col(+k),big=+k===0||+k===TOP,c=+k===TOP?Math.min(n,3):big?(n<3?n:n<7?2:3):n<4?1:2,z=+k===TOP?(n<3?'a':'c'):big?(n<3?'a':n<7?'b':'c'):n<2?'a':n<4?'b':'c',cw=big?Math.min(140,w/c):w/c,room=H-lvl(+k)-(+k<6?200:24),rh=Math.min(SZ[z][1],(room-SZ[z][1])/Math.max(1,Math.ceil(n/c)-1)||SZ[z][1]);
    L.forEach((p,i)=>{const r=Math.floor(i/c),inR=Math.min(c,n-r*c);out[p.id]={x:Math.round(x+w/2+(i%c-(inR-1)/2)*cw),y:Math.round(lvl(+k)+8+r*rh+(+k===TOP?46:0)),z,h:SZ[z][0],w:Math.round(cw-4)}})}
  return out}
const T=(o,s=1,r=0)=>`translate(${o.x-70}px,${-o.y}px) scale(${s}) rotate(${r}deg)`;
const mid=k=>{const [x,w]=col(k);return{x:x+w/2,y:lvl(k)+8}};
// Jeden skok na schodek; przy ryzyku i na starcie kilka pod rząd
function move(x,a,b,from,to,delay,z0){const s0=z0/b.h;if(from===to){if(a.x!==b.x||a.y!==b.y||s0!==1)x.animate([{transform:T(a,s0)},{transform:T(b)}],{duration:350,easing:'ease-out'});return 350}
  const K=[{transform:T(a,s0),easing:'cubic-bezier(.2,.7,.4,1)'}],d=Math.sign(to-from),n=Math.abs(to-from);let p=a;
  for(let i=1;i<=n;i++){const q=i===n?b:mid(from+d*i),at=j=>(i-1+j)/n;if(d>0)K.push({transform:T({x:(p.x+q.x)/2,y:Math.max(p.y,q.y)+62},1.06,4),offset:at(.5),easing:'cubic-bezier(.6,0,.8,.4)'},{transform:T(q),offset:at(1),easing:'cubic-bezier(.2,.7,.4,1)'});
    else K.push({transform:T({x:p.x-24,y:p.y+26},1,-16),offset:at(.3),easing:'ease-in'},{transform:T(q,1,8),offset:at(.72)},{transform:T({x:q.x,y:q.y+14},1,-3),offset:at(.86)},{transform:T(q),offset:at(1)});p=q}
  const D=(d>0?430:620)*n;x.animate(K,{duration:D,delay,fill:'backwards'});return delay+D}

function people(r,t,o){const B=r.querySelector('.fPl'),L=place(t.pl),old=o?place(o.pl):null,was=o?Object.fromEntries(o.pl.map(p=>[p.id,p.pos])):{},go=!!o&&t.pl.some(p=>p.pos!==was[p.id]);
  [...B.children].forEach(x=>{if(!L[x.dataset.id])x.remove()});
  // najpierw spadają ci, którym ryzyko nie wyszło, potem skaczą reszta, od dołu do tronu
  const Q=go?[...t.pl].filter(p=>was[p.id]!=null&&p.pos!==was[p.id]).sort((a,b)=>(a.pos>was[a.id])-(b.pos>was[b.id])||a.pos-b.pos).map(p=>p.id):[],gap=Math.min(260,1900/Math.max(1,Q.length));let end=0;(r.__s||[]).forEach(clearTimeout);r.__s=[];
  t.pl.forEach(p=>{let x=[...B.children].find(y=>y.dataset.id===p.id);const b=L[p.id];
    if(!x){B.insertAdjacentHTML('beforeend',`<div class="fP" data-id="${e(p.id)}">${p.face}<b>${e(p.name)}</b><em></em></div>`);x=B.lastElementChild}
    const z0=old?.[p.id]?.h||b.h,a=old?.[p.id];x.className='fP '+b.z;x.style.transform=T(b);x.style.zIndex=20+Math.round(b.y/40);x.style.setProperty('--w',b.w+'px');
    const f=b.z==='a'?25:b.z==='b'?22:18;x.querySelector('b').style.fontSize=Math.max(b.z==='c'?15:18,Math.min(f,(b.w-6)/(.72*p.name.length))).toFixed(1)+'px';
    const i=Q.indexOf(p.id),dl=i<0?0:500+i*gap;
    if(a)end=Math.max(end,move(x,a,b,was[p.id],p.pos,dl,z0));
    if(i>=0){const n=Math.abs(p.pos-was[p.id]),up=p.pos>was[p.id];for(let j=0;j<n;j++)r.__s.push(setTimeout(()=>window.ZQ_C4.sfx?.[up?'tick':'bad']?.(),dl+(up?430:620)*(j+(up?.9:.6))))}
    const m=x.querySelector('em'),h=t.ph==='start'?`${p.pts}<small> pkt</small>`:(t.ph==='adv'||t.ph==='go')&&p.d?(p.d>0?'+':'−')+Math.abs(p.d):'';set(m,h,'in');m.className=(h?'in ':'')+(t.ph==='start'?'p':p.d<0?'m':p.d>1&&t.ph==='go'?'x':'');m.style.animationDelay=t.ph==='start'?'0s':(dl/1000-.35).toFixed(2)+'s'});
  return end}

const M={title:t=>t.ph==='win'?'':t.ph==='start'?['Schody do tronu','Punkty z całej gry dają przewagę na start']:t.ph==='adv'?['Schody do tronu','Dobra odpowiedź to schodek w górę. Kto pierwszy na tronie, ten wygrywa.']:t.duel?['Dogrywka!',`${t.duel.map(id=>t.pl.find(p=>p.id===id)?.name).join(', ').replace(/, ([^,]*)$/,' i $1')} walczą o tron`]:(()=>{const m=Math.max(...t.pl.map(p=>p.pos)),l=TOP-m,L=t.pl.filter(p=>p.pos===m);return l<=0?[`${L[0].name} na tronie!`,'Brawa!']:[L.length===1?`Prowadzi ${L[0].name}`:'Łeb w łeb!',l===1?'Do tronu został jeden schodek':`Do tronu ${odm(l,'został','zostały','zostało')} ${l} ${odm(l,'schodek','schodki','schodków')}`]})()};
const fz=(s,max,w)=>Math.min(max,w/(.6*Math.max(4,String(s).length))).toFixed(1)+'px';

function sync(r,t,o){const Q=t.ph==='q'||t.ph==='show',win=t.ph==='win';tog(r,'q',Q);tog(r,'show',t.ph==='show');tog(r,'win',win);
  let end=0;if(!Q){end=people(r,t,o&&o.pl);const h=M.title(t),w=t.pl.find(p=>p.id===t.win),X=r.querySelector('.fHd');
    clearTimeout(r.__h);const put=()=>set(X,win?`<small>Na tronie zasiada</small><b class="n" style="font-size:${fz(w.name,150,760)}">${e(w.name)}</b>${t.best?`<span>Najwięcej punktów w całej grze: <u>${e(t.best.name)}, ${t.best.pts} pkt</u></span>`:''}`:`<b style="font-size:${fz(h[0],72,900)}">${e(h[0])}</b><span>${e(h[1])}</span>`,'in');
    if(t.ph==='go'&&o&&!t.duel){set(X,'');r.__h=setTimeout(put,end)}else put();
    r.querySelectorAll('.fP').forEach(x=>tog(x,'w',win&&x.dataset.id===t.win));return end}
  const P=t.duel?t.pl.filter(p=>t.duel.includes(p.id)):t.pl,A=r.querySelector('.fO'),L=r.querySelector('.fL');
  if(r.__no!==t.no){r.__no=t.no;set(r.querySelector('.fTm b'),t.duel?'Dogrywka':`Pytanie ${t.no}`);const X=r.querySelector('.fX');X.textContent=t.text;X.style.fontSize=t.text.length<34?'62px':t.text.length<70?'50px':'42px';replay(X,'in');
    const m=Math.max(...t.opts.map(x=>x.length)),s=m>34?32:m>22?38:m>13?46:56;A.innerHTML=t.opts.map((x,i)=>`<div class="fA" style="--i:${i}"><b>${'ABCD'[i]}</b><span style="font-size:${s}px">${e(x)}</span><div class="fW"></div></div>`).join('');
    const qr=window.ZQ_C4.qr?.();L.__h='';L.innerHTML=P.map(p=>`<i data-id="${e(p.id)}" style="--f:${P.length>9?88:P.length>6?104:118}px">${p.face}<b>${e(p.name)}</b><u>✓</u></i>`).join('')+(qr?`<div class="fKod">${qr}</div>`:'')}
  L.querySelectorAll('i').forEach(x=>tog(x,'on',t.sent?.includes(x.dataset.id)));
  const B=r.querySelector('.fTm i'),U=r.querySelector('.fTm u');clearInterval(r.__t);
  if(t.ph==='q'){const len=t.len||20;if(r.__t0!==t.t0){r.__t0=t.t0;B.style.animation='none';void B.offsetWidth;B.style.animation=`fnB ${len}s ${-Math.max(0,(Date.now()-t.t0)/1000).toFixed(2)}s linear both`}
    let was=null;const go=()=>{if(!r.isConnected)return clearInterval(r.__t);const l=Math.max(0,Math.ceil(len-(Date.now()-t.t0)/1000));if(l===was)return;was=l;U.textContent=l||'Czas!';tog(U,'z',!l);if(l<=5){replay(U,'hot');if(l)window.ZQ_C4.sfx?.btick?.()}if(!l)clearInterval(r.__t)};go();r.__t=setInterval(go,200)}
  else U.textContent='';
  const G=t.ph==='show'?P.filter(p=>t.pick[p.id]!=null):[],ok=p=>t.pick[p.id]===t.ok,K=G.filter(p=>t.risk?.[p.id]),k1=K.filter(ok).length;
  set(r.querySelector('.fR'),t.ph!=='show'?'':`<span>${G.some(ok)?`Dobrze: ${G.filter(ok).length} z ${P.length}`:'Nikt nie trafił!'}</span>${K.length?`<span>🔥 Ryzyko: ${k1?`${k1} ${odm(k1,'udane','udane','udanych')}`:''}${k1&&K.length>k1?', ':''}${K.length>k1?`${K.length-k1} ${odm(K.length-k1,'pudło','pudła','pudeł')}`:''}</span>`:''}`);
  [...A.children].forEach((x,i)=>{const s=t.ph==='show';tog(x,'ok',s&&i===t.ok);tog(x,'no',s&&i!==t.ok);const F=s?P.filter(p=>t.pick[p.id]===i):[];set(x.querySelector('.fW'),F.map((p,j)=>`<i style="--j:${j};--f:${F.length>7?66:80}px;--g:${F.length>8?Math.floor((660-66)/(F.length-1)-66):6}px">${p.face}${t.risk?.[p.id]?'<u>🔥</u>':''}</i>`).join(''))});return 0}

function fit(r){const b=r.parentNode;if(!b)return;const k=Math.min(b.clientWidth/W,b.clientHeight/H);r.style.transform=`translate(${((b.clientWidth-W*k)/2).toFixed(1)}px,${((b.clientHeight-H*k)/2).toFixed(1)}px) scale(${k.toFixed(4)})`}
window.ZQ_FINAL={TOP,show(box,t){let r=box.querySelector('.fn');if(!r){box.innerHTML=HTML;r=box.firstElementChild;const x=r;new ResizeObserver((_,o)=>x.isConnected?fit(x):o.disconnect()).observe(box);fit(r)}
  const o=r.__o,end=sync(r,t,o?{pl:{pl:o.pl}}:null);r.__o=structuredClone(t);return end}};
})();
