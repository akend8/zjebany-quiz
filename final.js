// Ostatnia runda w czterech wyglądach (t.look: schody, kufle, mur, droga). Pełny ekran rysowany na płótnie 1600x900, które skaluje się do telewizora.
// Ekran wynika tylko ze stanu t: {ph:'start'|'adv'|'q'|'show'|'go'|'win',pl:[{id,name,color,face,pts,pos,d}],no,text,opts,t0,len,sent:[id],ok,pick:{id:nr},x2:{id:1},duel:[id],win:id,best:{name,pts},look,v,fam}
// W grze ('start') dochodzi rd:{id:1}: kto jest gotowy na telefonie, wtedy na ekranie jest też kod QR. nx = kto właśnie wygrał, także w dogrywce.
// nal: 1, 2 albo 3 = w kuflach dolewa lew (nalej.js), bez tego piwo leci samo.
// pos = schodek (0 to podłoga, 8 to tron), d = ostatnia zmiana, x2 = kto traci 2 lub więcej i za dobrą odpowiedź idzie o 2; ok i pick trafiają na stronę dopiero w 'show'. 'win' rysuje tron.js.
(()=>{
const {e,tog,replay}=window.ZQ_C4.kit;
const W=1600,H=900,TOP=8,FLOOR=280,STEP=146,X0=30,BASE=46,RISE=57;
const col=k=>k<=0?[X0,FLOOR]:k>=TOP?[X0+FLOOR+STEP*(TOP-1),238]:[X0+FLOOR+STEP*(k-1),STEP];
const lvl=k=>BASE+RISE*Math.min(TOP,Math.max(0,k));
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const odm=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const TRON='<svg class="fTr" viewBox="0 0 230 340" aria-hidden="true"><defs><linearGradient id="fnG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#a8701d"/></linearGradient><radialGradient id="fnV" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#b3202f"/><stop offset="1" stop-color="#4a0c18"/></radialGradient></defs><path d="M28 330V128C28 78 70 56 115 34c45 22 87 44 87 94v202Z" fill="#3d2508"/><path d="M34 330V130c0-46 40-66 81-86 41 20 81 40 81 86v200Z" fill="url(#fnG)"/><path d="M52 330V136c0-36 30-52 63-68 33 16 63 32 63 68v194Z" fill="url(#fnV)"/><g fill="#e9b949"><circle cx="85" cy="150" r="5"/><circle cx="145" cy="150" r="5"/><circle cx="115" cy="180" r="5"/><circle cx="85" cy="210" r="5"/><circle cx="145" cy="210" r="5"/></g><circle cx="34" cy="126" r="15" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/><circle cx="196" cy="126" r="15" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/><path d="M8 236h30v98H8zM192 236h30v98h-30z" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/><path d="M36 262h158v34H36z" fill="#c62a3b" stroke="#3d2508" stroke-width="4"/><path d="M36 296h158v38H36z" fill="url(#fnG)" stroke="#3d2508" stroke-width="4"/></svg>';
const stairs=()=>Array.from({length:TOP+1},(_,k)=>{const [x,w]=col(k);return`<div class="fSt${k===TOP?' t':k?'':' z'}" style="left:${x}px;width:${w}px;height:${lvl(k)}px">${k&&k<TOP?`<b>${k}</b>`:''}</div>`}).join('');
const KOR='<img class="fKr" src="fx/fin-korona.webp" alt="">';
// Wspinaczka na mur: każdy ma własną drabinę
const mW=n=>Math.min(200,1500/n),mX=(i,n)=>800+(i-(n-1)/2)*mW(n),mY=k=>34+k*69;
const mur=n=>`<div class="mS"></div><div class="mM"><div class="fnmB">${'<i></i>'.repeat(11)}</div></div>${Array.from({length:n},(_,i)=>`<div class="mD" style="left:${(mX(i,n)-34).toFixed(1)}px">${'<i></i>'.repeat(TOP-1)}</div>`).join('')}${KOR}`;
// Droga: plansza z ośmioma polami, na końcu korona
const DR=[[170,58],[520,62],[800,62],[1080,62],[1385,168],[1190,352],[900,352],[610,352],[280,520]];
const DP=`M170 ${H-50}H1180C1480 ${H-50} 1500 ${H-340} 1210 ${H-340}H560C330 ${H-340} 300 ${H-420} 280 ${H-505}`;
const droga=()=>`<svg class="dS" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g fill="none" stroke-linecap="round">${[['#2a0a10',116],['#e9b949',102],['#6b1a2a',86]].map(([c,w])=>`<path d="${DP}" stroke="${c}" stroke-width="${w}"/>`).join('')}<path d="${DP}" stroke="#a8404f" stroke-width="5" stroke-dasharray="4 26"/></g>${DR.map(([x,y],k)=>k&&k<TOP?`<g transform="translate(${x} ${H-y+4})"><ellipse rx="86" ry="36" fill="#34090f"/><ellipse rx="78" ry="31" cy="-3" fill="#f3cf78"/><text y="15" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="40" fill="#5a1623">${k}</text></g>`:'').join('')}<g transform="translate(${DR[TOP][0]} ${H-DR[TOP][1]+4})"><ellipse rx="170" ry="60" cy="14" fill="#2a0a10"/><ellipse rx="160" ry="54" cy="6" fill="#c8902f"/><ellipse rx="140" ry="44" fill="#8d2035"/></g></svg>${KOR}`;
// Kufle: piwo to jeden klocek przesuwany w górę za szkłem
const kufle=(n,t)=>(t.nal?'<div class="kB"></div>':'')+'<div class="kL"></div>';
const SCN={schody:()=>`${TRON}<img class="fLw" src="lew.webp" alt="">${stairs()}`,mur,droga,kufle};
const SAY={schody:['Schody do tronu','Dobra odpowiedź to schodek w górę. Kto pierwszy na tronie, ten wygrywa.','schodek','schodki','schodków','Do tronu'],mur:['Szturm na zamek','Dobra odpowiedź to szczebel w górę. Kto pierwszy na górze, wygrywa.','szczebel','szczeble','szczebli','Do szczytu'],droga:['Droga do korony','Dobra odpowiedź to jedno pole dalej. Kto pierwszy przy koronie, ten wygrywa.','pole','pola','pól','Do korony'],kufle:['Pełny kufel','Dobra odpowiedź dolewa piwa. Pierwszy pełny kufel wygrywa.','kreska','kreski','kresek','Do pełna']};
const HTML=(t)=>`<div class="fn l-${t.look}${t.nal?` nal n${t.nal}`:''}"><div class="fS"><div class="fHd"></div>${SCN[t.look](t.pl.length,t)}<div class="fPl"></div></div><div class="fQ"><div class="fTm"><b></b><span><i></i></span><u></u></div><div class="fX"></div><div class="fO"></div><div class="fL"></div><div class="fR"></div></div><div class="fWn"></div></div>`;
const dbl=(P,p)=>Math.max(...P.map(x=>x.pos))-p.pos>1;

// Rozstawienie twarzy: im więcej osób na schodku, tym mniejsze; na podłodze mieści się 12
const SZ={a:[112,154],b:[94,130],c:[66,94]};
const PL={schody:placeS,mur:P=>{const n=P.length,z=n<7?'a':n<13?'b':'c';return Object.fromEntries(P.map((p,i)=>[p.id,{x:Math.round(mX(i,n)),y:mY(Math.min(TOP,p.pos)),z,h:SZ[z][0],w:Math.round(mW(n)-4)}]))},
 droga:P=>{const G={},out={};for(const p of P)(G[p.pos]||(G[p.pos]=[])).push(p);for(const k in G){const L=G[k],n=L.length,[x,y]=DR[Math.min(TOP,k)],big=+k===0,c=n<3?n:n<5&&!big?2:big&&n>6?4:3,z=n<2?'a':n<4||(big&&n<7)?'b':'c',cw=big?Math.min(116,332/c):n<2?170:n<3?108:80,rh=z==='c'?100:140;L.forEach((p,i)=>{const r=Math.floor(i/c),m=Math.min(c,n-r*c);out[p.id]={x:Math.round(x+(i%c-(m-1)/2)*cw+(big?14:0)),y:Math.round(y+(big?0:30)+r*rh),z,h:SZ[z][0],w:Math.round(cw-2)}})}return out}};
function placeS(P){const G={},out={};for(const p of P)(G[Math.min(TOP,Math.max(0,p.pos))]||(G[Math.min(TOP,Math.max(0,p.pos))]=[])).push(p);
  for(const k in G){const L=G[k],n=L.length,[x,w]=col(+k),big=+k===0||+k===TOP,c=+k===TOP?Math.min(n,3):big?(n<3?n:n<7?2:3):n<4?1:2,z=+k===TOP?(n<3?'a':'c'):big?(n<3?'a':n<7?'b':'c'):n<2?'a':n<4?'b':'c',cw=big?Math.min(140,w/c):w/c,room=H-lvl(+k)-(+k<6?200:24),rh=Math.min(SZ[z][1],(room-SZ[z][1])/Math.max(1,Math.ceil(n/c)-1)||SZ[z][1]);
    L.forEach((p,i)=>{const r=Math.floor(i/c),inR=Math.min(c,n-r*c);out[p.id]={x:Math.round(x+w/2+(i%c-(inR-1)/2)*cw),y:Math.round(lvl(+k)+8+r*rh+(+k===TOP?46:0)),z,h:SZ[z][0],w:Math.round(cw-4)}})}
  return out}
const T=(o,s=1,r=0)=>`translate(${o.x-70}px,${-o.y}px) scale(${s}) rotate(${r}deg)`;
const MID={schody:k=>{const [x,w]=col(k);return{x:x+w/2,y:lvl(k)+8}},mur:(k,b)=>({x:b.x,y:mY(k)}),droga:k=>({x:DR[k][0],y:DR[k][1]+(k?30:0)})};
// Jeden skok na schodek; przy podwójnym kroku i na starcie kilka pod rząd
function move(x,a,b,from,to,delay,z0,look){const s0=z0/b.h;if(from===to){if(a.x!==b.x||a.y!==b.y||s0!==1)x.animate([{transform:T(a,s0)},{transform:T(b)}],{duration:350,easing:'ease-out'});return 350}
  const K=[{transform:T(a,s0),easing:'cubic-bezier(.2,.7,.4,1)'}],n=Math.abs(to-from),up=look==='mur'?26:62;let p=a;
  for(let i=1;i<=n;i++){const q=i===n?b:MID[look](from+i,b),at=j=>(i-1+j)/n;K.push({transform:T({x:(p.x+q.x)/2,y:Math.max(p.y,q.y)+up},1.06,look==='mur'?(i%2?7:-7):4),offset:at(.55),easing:'cubic-bezier(.6,0,.8,.4)'},{transform:T(q),offset:at(1),easing:'cubic-bezier(.2,.7,.4,1)'});p=q}
  const D=430*n;x.animate(K,{duration:D,delay,fill:'backwards'});return delay+D}

// Kolejność ruchów po odpowiedzi: od dołu do góry, tak żeby na końcu ruszał się ten, kto jest najbliżej
const order=(t,was)=>[...t.pl].filter(p=>was[p.id]!=null&&p.pos!==was[p.id]).sort((a,b)=>a.pos-b.pos).map(p=>p.id);
const tag=(t,p)=>t.ph==='start'?`${p.pts}<small> pkt</small>`:(t.ph==='adv'||t.ph==='go')&&p.d?'+'+p.d:'';
const tcl=(t,p,h)=>(h?'in ':'')+(t.ph==='start'?'p':p.d>1&&t.ph==='go'?'x':'');
function mugs(r,t,o){const B=r.querySelector('.kL'),n=t.pl.length,was=o?Object.fromEntries(o.pl.map(p=>[p.id,p.pos])):{},Q=o?order(t,was):[],gap=Math.min(420,2400/Math.max(1,Q.length)),cw=Math.min(236,1540/n);let end=0;(r.__s||[]).forEach(clearTimeout);r.__s=[];B.style.setProperty('--cw',cw.toFixed(1)+'px');[...B.children].forEach(x=>{if(!t.pl.some(p=>p.id===x.dataset.id))x.remove()});const N=t.nal&&window.ZQ_NALEJ?window.ZQ_NALEJ.plan(r,t,{was:o?was:null,Q,cw,n}):null;if(N)end=N.end;
  t.pl.forEach(p=>{let x=[...B.children].find(y=>y.dataset.id===p.id);const f=k=>`translateY(${(100-Math.min(TOP,k)/TOP*100).toFixed(1)}%)`;
    if(!x){B.insertAdjacentHTML('beforeend',`<div class="kK" data-id="${e(p.id)}"><div class="kG"><u class="fnkS"></u><div class="kI"><i style="transform:${f(p.pos)}"><s></s></i></div><div class="kO"></div>${'<b></b>'.repeat(TOP-1)}</div><div class="kF">${p.face}<b>${e(p.name)}</b><em></em></div></div>`);x=B.lastElementChild;x.querySelector('.kF>b').style.fontSize=Math.max(17,Math.min(26,(cw-18)/(.7*p.name.length))).toFixed(1)+'px'}
    const i=N&&!N.at[p.id]?-1:Q.indexOf(p.id),dl=i<0?0:N?N.at[p.id][0]:500+i*gap,b=x.querySelector('.kI i');b.style.transform=f(p.pos);tog(x,'z',!p.pos);tog(x,'nr',t.ph==='start'&&!!t.rd&&!t.rd[p.id]);
    if(i>=0){const d=N?N.at[p.id][1]:520+260*(p.pos-was[p.id]);const lej=[b.animate([{transform:f(was[p.id])},{transform:f(p.pos)}],{duration:d,delay:dl+120,fill:'backwards',easing:'cubic-bezier(.3,.2,.4,1)'}),x.querySelector('.fnkS').animate(N?[{opacity:1,transform:'scaleY(0)',easing:'ease-in'},{opacity:1,transform:'scaleY(1)',offset:120/(d+160)},{opacity:1,transform:'scaleY(1)',offset:d/(d+160)},{opacity:1,transform:'translateY(100%) scaleY(0)'}]:[{opacity:0,transform:'scaleY(0)'},{opacity:1,transform:'scaleY(1)',offset:.18},{opacity:1,transform:'scaleY(1)',offset:.86},{opacity:0,transform:'scaleY(1)'}],{duration:d+(N?160:120),delay:dl})];if(N)r.__na.push(...lej);end=Math.max(end,dl+d+120);r.__s.push(setTimeout(()=>window.ZQ_C4.sfx?.tick?.(),dl+120));if(p.pos>=TOP)r.__s.push(setTimeout(()=>{tog(x,'full',true);window.ZQ_C4.sfx?.clink?.()},dl+d))}else tog(x,'full',p.pos>=TOP);
    const m=x.querySelector('em'),h=tag(t,p);set(m,h,'in');m.className=tcl(t,p,h);m.style.animationDelay=(t.ph==='start'?0:dl/1000).toFixed(2)+'s'});return end}

function people(r,t,o){if(t.look==='kufle')return mugs(r,t,o);const B=r.querySelector('.fPl'),L=PL[t.look](t.pl),old=o?PL[t.look](o.pl):null,was=o?Object.fromEntries(o.pl.map(p=>[p.id,p.pos])):{},go=!!o&&t.pl.some(p=>p.pos!==was[p.id]);
  [...B.children].forEach(x=>{if(!L[x.dataset.id])x.remove()});
  const Q=go?order(t,was):[],gap=Math.min(260,1900/Math.max(1,Q.length));let end=0;(r.__s||[]).forEach(clearTimeout);r.__s=[];
  t.pl.forEach(p=>{let x=[...B.children].find(y=>y.dataset.id===p.id);const b=L[p.id];
    if(!x){B.insertAdjacentHTML('beforeend',`<div class="fP" data-id="${e(p.id)}">${p.face}<b>${e(p.name)}</b><em></em></div>`);x=B.lastElementChild}
    const z0=old?.[p.id]?.h||b.h,a=old?.[p.id];x.className='fP '+b.z+(t.ph==='start'&&t.rd&&!t.rd[p.id]?' nr':'');x.style.transform=T(b);x.style.zIndex=20+Math.round(b.y/40);x.style.setProperty('--w',b.w+'px');
    const f=b.z==='a'?25:b.z==='b'?22:18;x.querySelector('b').style.fontSize=Math.max(b.z==='c'?15:18,Math.min(f,(b.w-6)/(.72*p.name.length))).toFixed(1)+'px';
    const i=Q.indexOf(p.id),dl=i<0?0:500+i*gap;
    if(a)end=Math.max(end,move(x,a,b,was[p.id],p.pos,dl,z0,t.look));
    if(i>=0)for(let j=0;j<p.pos-was[p.id];j++)r.__s.push(setTimeout(()=>window.ZQ_C4.sfx?.tick?.(),dl+430*(j+.9)));
    const m=x.querySelector('em'),h=tag(t,p);set(m,h,'in');m.className=tcl(t,p,h);m.style.animationDelay=t.ph==='start'?'0s':(dl/1000-.35).toFixed(2)+'s'});
  return end}

const title=t=>{const S=SAY[t.look];if(t.ph==='start')return[S[0],t.rd?'Zeskanujcie kod i kliknijcie swoje imię':'Punkty z całej gry dają przewagę na start'];if(t.nx&&t.ph==='go')return[`${t.pl.find(p=>p.id===t.nx)?.name} wygrywa!`,'Brawa!'];if(t.ph==='adv')return[S[0],S[1]];if(t.duel)return['Dogrywka!',`${t.duel.map(id=>t.pl.find(p=>p.id===id)?.name).join(', ').replace(/, ([^,]*)$/,' i $1')} walczą o tron`];
  const m=Math.max(...t.pl.map(p=>p.pos)),l=TOP-m,L=t.pl.filter(p=>p.pos===m),X=t.pl.filter(p=>dbl(t.pl,p));return l<=0?[`${L[0].name} wygrywa!`,'Brawa!']:[L.length===1?`Prowadzi ${L[0].name}`:'Łeb w łeb!',`${S[5]} ${odm(l,'został','zostały','zostało').replace(/^został$/,t.look==='droga'?'zostało':t.look==='kufle'?'została':'został')} ${l} ${odm(l,S[2],S[3],S[4])}${X.length?`. Kto jest daleko z tyłu, ${t.look==='kufle'?'dostaje':'idzie'} teraz podwójnie.`:''}`]};
const fz=(s,max,w)=>Math.min(max,w/(.6*Math.max(4,String(s).length))).toFixed(1)+'px';

function sync(r,t,o){const Q=t.ph==='q'||t.ph==='show',win=t.ph==='win';tog(r,'q',Q);tog(r,'show',t.ph==='show');tog(r,'win',win);
  if(win){clearTimeout(r.__h);clearInterval(r.__t);if(r.__w===t.win)return 0;r.__w=t.win;const w=t.pl.find(p=>p.id===t.win);return (window.ZQ_KOR||window.ZQ_TRON).show(r.querySelector('.fWn'),{win:w,best:t.best,all:t.pl,v:t.v||1,fam:t.fam,t0:t.w0})}
  if(r.__w){r.__w=null;const x=r.querySelector('.fWn');x.firstElementChild?.__stop?.();x.replaceChildren()}
  const qr=t.ph==='start'&&t.rd&&window.ZQ_C4.qr?.()||'';if(r.__qr!==qr){r.__qr=qr;r.querySelector('.fS>.fGo')?.remove();if(qr)r.querySelector('.fS').insertAdjacentHTML('beforeend',`<div class="fGo">${qr}</div>`)}
  if(!Q){t.pl.forEach(p=>p.pos>=TOP&&grzej(p.color));const end=people(r,t,o&&o.pl),h=title(t),X=r.querySelector('.fHd'),wd=t.look==='schody'?900:t.nal?1100:1240,mx=t.look==='schody'?72:62;
    clearTimeout(r.__h);const put=()=>set(X,`<b style="font-size:${fz(h[0],mx,wd)}">${e(h[0])}</b><span>${e(h[1])}</span>`,'in');
    if((t.ph==='go'||t.nal&&t.ph==='adv'&&end)&&o&&!t.duel){set(X,'');r.__h=setTimeout(put,end)}else put();return end}
  const P=t.duel?t.pl.filter(p=>t.duel.includes(p.id)):t.pl,A=r.querySelector('.fO'),L=r.querySelector('.fL');
  if(r.__no!==t.no){r.__no=t.no;set(r.querySelector('.fTm b'),t.duel?'Dogrywka':`Pytanie ${t.no}`);const X=r.querySelector('.fX');X.textContent=t.text;X.style.fontSize=t.text.length<34?'62px':t.text.length<70?'50px':'42px';replay(X,'in');
    const m=Math.max(...t.opts.map(x=>x.length)),s=m>34?32:m>22?38:m>13?46:56;A.innerHTML=t.opts.map((x,i)=>`<div class="fA" style="--i:${i}"><b>${'ABCD'[i]}</b><span style="font-size:${s}px">${e(x)}</span><div class="fW"></div></div>`).join('');
    const qr=window.ZQ_C4.qr?.();L.__h='';L.innerHTML=P.map(p=>`<i data-id="${e(p.id)}" style="--f:${P.length>9?88:P.length>6?104:118}px">${p.face}<b>${e(p.name)}</b><u>✓</u>${!t.duel&&dbl(t.pl,p)?'<s>×2</s>':''}</i>`).join('')+(qr?`<div class="fKod">${qr}</div>`:'')}
  L.querySelectorAll('i').forEach(x=>tog(x,'on',t.sent?.includes(x.dataset.id)));
  const B=r.querySelector('.fTm i'),U=r.querySelector('.fTm u');clearInterval(r.__t);
  if(t.ph==='q'){const len=t.len||20;if(r.__t0!==t.t0){r.__t0=t.t0;B.style.animation='none';void B.offsetWidth;B.style.animation=`fnB ${len}s ${-Math.max(0,(Date.now()-t.t0)/1000).toFixed(2)}s linear both`}
    let was=null;const go=()=>{if(!r.isConnected)return clearInterval(r.__t);const l=Math.max(0,Math.ceil(len-(Date.now()-t.t0)/1000));if(l===was)return;was=l;U.textContent=l||'Czas!';tog(U,'z',!l);if(l<=5){replay(U,'hot');if(l)window.ZQ_C4.sfx?.btick?.()}if(!l)clearInterval(r.__t)};go();r.__t=setInterval(go,200)}
  else U.textContent='';
  const G=t.ph==='show'?P.filter(p=>t.pick[p.id]!=null):[],ok=p=>t.pick[p.id]===t.ok,K=G.filter(p=>ok(p)&&!t.duel&&dbl(t.pl,p));
  set(r.querySelector('.fR'),t.ph!=='show'?'':`<span>${G.some(ok)?`Dobrze: ${G.filter(ok).length} z ${P.length}`:'Nikt nie trafił!'}</span>${K.length?`<span class="x">×2: ${K.map(p=>p.name).join(', ').length<34?K.map(p=>e(p.name)).join(', '):`${K.length} ${odm(K.length,'osoba','osoby','osób')}`}</span>`:''}`);
  [...A.children].forEach((x,i)=>{const s=t.ph==='show';tog(x,'ok',s&&i===t.ok);tog(x,'no',s&&i!==t.ok);const F=s?P.filter(p=>t.pick[p.id]===i):[];set(x.querySelector('.fW'),F.map((p,j)=>`<i style="--j:${j};--f:${F.length>7?66:80}px;--g:${F.length>8?Math.floor((660-66)/(F.length-1)-66):6}px">${p.face}${i===t.ok&&!t.duel&&dbl(t.pl,p)?'<u>×2</u>':''}</i>`).join(''))});return 0}

function fit(r){const b=r.parentNode;if(!b)return;const k=Math.min(b.clientWidth/W,b.clientHeight/H);r.style.transform=`translate(${((b.clientWidth-W*k)/2).toFixed(1)}px,${((b.clientHeight-H*k)/2).toFixed(1)}px) scale(${k.toFixed(4)})`}
// W grze na tronie jest nowa sala (koron.js), stara scena (tron.js) zostaje dla strony z przykładami
const grzej=c=>window.ZQ_KOR?window.ZQ_KOR.preload(1,c):window.ZQ_TRON.preload(c);
window.ZQ_FINAL={TOP,dbl,show(box,t){t={look:'schody',...t};let r=box.querySelector('.fn');if(!r||r.dataset.l!==t.look+(t.nal||'')){box.innerHTML=HTML(t);box.firstElementChild.dataset.l=t.look+(t.nal||'');grzej();r=box.firstElementChild;const x=r;new ResizeObserver((_,o)=>x.isConnected?fit(x):o.disconnect()).observe(box);fit(r)}
  const o=r.__o,end=sync(r,t,o?{pl:{pl:o.pl}}:null);r.__o=structuredClone(t);return end}};
})();
