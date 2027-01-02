// Koniec ostatniej rundy: lew schodzi z tronu i oddaje miejsce osobie, która wygrała, a potem dziękuje za grę.
// ZQ_TRON.show(box,{win:{id,name,color,face,pts},best:{name,pts},all:[{id,name,color,face}],v:1|2|3,fam,t0}) – v: 1 po królewsku, 2 na wariata, 3 kurtyna.
// Cała scena to jedna oś czasu w animacjach transform/opacity; po odświeżeniu TV (t0 w przeszłości) wskakuje we właściwe miejsce.
(()=>{
const {e}=window.ZQ_C4.kit,W=1600,H=900,TX=1130;// środek tronu
const im=(n,s,c='')=>`<img class="${c}" src="fx/${n}.webp" alt="" style="${s}">`,pc=(x,y,w,h)=>`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
const THR=`<svg class="tT" viewBox="0 0 660 900" aria-hidden="true"><defs><linearGradient id="tG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".45" stop-color="#d9a33a"/><stop offset="1" stop-color="#7d5312"/></linearGradient><radialGradient id="tV" cx=".5" cy=".3" r=".85"><stop offset="0" stop-color="#a3202f"/><stop offset=".6" stop-color="#6b1220"/><stop offset="1" stop-color="#2d070f"/></radialGradient><pattern id="tP" width="76" height="76" patternUnits="userSpaceOnUse"><path d="M0 0L76 76M76 0L0 76" stroke="#3f0a14" stroke-width="3" opacity=".75"/><circle cx="38" cy="38" r="5" fill="#d9a33a"/><circle r="5" fill="#d9a33a"/><circle cx="76" r="5" fill="#d9a33a"/><circle cy="76" r="5" fill="#d9a33a"/><circle cx="76" cy="76" r="5" fill="#d9a33a"/></pattern></defs><path id="tO" d="M58 900V262C58 150 160 118 330 34c170 84 272 116 272 228v638Z" fill="#2a1703"/><path d="M70 900V266C70 162 168 132 330 50c162 82 260 112 260 216v634Z" fill="url(#tG)"/><path d="M112 900V286c0-82 84-106 218-172 134 66 218 90 218 172v614Z" fill="#4a2f08"/><path d="M120 900V290c0-78 80-100 210-164 130 64 210 86 210 164v610Z" fill="url(#tV)"/><path d="M120 900V290c0-78 80-100 210-164 130 64 210 86 210 164v610Z" fill="url(#tP)"/><g fill="url(#tG)" stroke="#2a1703" stroke-width="5"><circle cx="70" cy="252" r="34"/><circle cx="590" cy="252" r="34"/><circle cx="196" cy="128" r="17"/><circle cx="464" cy="128" r="17"/></g></svg>`;
const ARM=`<svg class="zTA" viewBox="0 0 660 330" aria-hidden="true"><g stroke="#2a1703" stroke-width="5" fill="url(#tG)"><path d="M10 330V96h84v234ZM566 330V96h84v234Z"/><rect x="0" y="56" width="106" height="46" rx="20"/><rect x="554" y="56" width="106" height="46" rx="20"/><circle cx="52" cy="40" r="34"/><circle cx="608" cy="40" r="34"/></g></svg>`;
const lion=`<div class="zTL"><div class="zTB">${im('fin-lew','inset:0;width:100%;height:100%')}<div class="zTM">${im('lew-okulary',pc(37.556,31,24.556,7.778),'tOk')}${im('lew-kufel',pc(25,65.111,41.778,32.778),'tKu')}</div></div></div>`;
const RAY=`<svg class="zTR" viewBox="-100 -100 200 200" aria-hidden="true"><path fill="#ffd97a" fill-opacity=".22" d="${Array.from({length:16},(_,i)=>{const a=i*Math.PI/8,b=a+.19,p=x=>`${(100*Math.sin(x)).toFixed(1)} ${(-100*Math.cos(x)).toFixed(1)}`;return`M0 0L${p(a)} ${p(b)}Z`}).join('')}"/></svg>`;
// Płaszcz w kolorze osoby, która wygrała: sukno barwione raz na płótnie, reszta obrazu bez zmian
const C={},load=n=>C[n]||(C[n]=(async()=>{const i=new Image();i.src=`fx/${n}.webp`;await i.decode();return i})().catch(x=>{delete C[n];throw x})),RB={};
// gotowa bitmapa rozpakowuje się poza głównym wątkiem; zwykły obrazek płótno rozpakowałoby dopiero przy rysowaniu i TV by na chwilę stanął
const mapa=async n=>{try{return await createImageBitmap(await(await fetch(`fx/${n}.webp`)).blob())}catch{return load(n)}};
const robe=color=>RB[color]||(RB[color]=(async()=>{const[a,b]=await Promise.all(['fin-plaszcz','fin-sukno'].map(mapa)),cv=()=>{const c=document.createElement('canvas');c.width=c.height=800;return c},c=cv(),m=cv(),k=c.getContext('2d'),g=m.getContext('2d');c.className='zTC';g.drawImage(b,0,0);g.globalCompositeOperation='source-in';g.fillStyle=color;g.fillRect(0,0,800,800);
  k.drawImage(a,0,0);k.globalCompositeOperation='color';k.drawImage(m,0,0);k.globalCompositeOperation='soft-light';k.globalAlpha=.6;k.drawImage(m,0,0);k.globalAlpha=1;k.globalCompositeOperation='destination-in';k.drawImage(a,0,0);return c})().catch(x=>{delete RB[color];throw x}));
const fz=(s,max,w)=>Math.min(max,w/(.62*Math.max(4,String(s).length))).toFixed(1)+'px';
const IO='cubic-bezier(.45,0,.3,1)',OUT='cubic-bezier(.2,.8,.3,1)',IN='cubic-bezier(.6,0,.9,.5)';

// Osie czasu w ms. Lew stoi domyślnie na tronie, a L to jego miejsce po zejściu.
// Popiersie nie ma nóg, więc postacie kołyszą się tuż przy dolnej krawędzi i nigdy nie odrywają się od niej. S(x,y,r) to jeden krok.
const S=(x,y,r=0,s=1)=>`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`,L=S(-770,70,0,.86),K0=S(0,0),KS=1.42,KW=S(0,6,0,KS);
const V={
 1:{end:8200,say:[[500,2300,'No dobra, tron jest Twój!']],thx:6900,name:5300,rays:5200,
  L:[[0,'none'],[2450,'none',IO],[2720,S(-130,8,-5,.98),IO],[3000,S(-270,20,4,.95),IO],[3280,S(-430,36,-5,.92),IO],[3560,S(-590,52,4,.89),IO],[3840,S(-740,66,-3,.86),IO],[4050,L]],
  Z:2450,Y:4560,W:[[0,S(860,40)],[3450,S(860,40),IO],[3720,S(640,30,5),IO],[3990,S(430,20,-5),IO],[4260,S(210,10,5),IO],[4560,S(0,0,-3),IO],[4720,'translate(0,8px) scale(1.04,.96)',OUT],[4900,'none']],
  K:[[0,K0],[1700,K0,IO],[2350,S(0,-190,-4),'ease-in-out'],[3500,S(0,-180,4,1.2),'ease-in-out'],[4950,S(0,-196,0,KS),IN],[5300,KW],[5400,S(0,-12,0,KS),'ease-in'],[5500,KW]],
  C:[[700,2300],[6700,8300]],snd:[[800,'clink'],[2500,'whoosh'],[3500,'whoosh'],[4600,'stamp'],[5300,'win'],[6800,'clink']]},
 2:{end:7700,say:[[400,2100,'Ja się stąd nie ruszam!'],[5000,6300,'Dobra, dobra, już nic nie mówię!']],thx:6500,name:3900,rays:3700,
  L:[[0,'none'],[2250,'none','ease-out'],[2330,S(-50,0,-8),'linear'],[2900,S(-1500,120,-38)],[2910,S(-770,800,0,.86)],[4300,S(-770,800,0,.86),OUT],[4750,S(-770,44,0,.86),IO],[4950,L]],
  Z:2250,Y:2270,W:[[0,S(1100,60,16)],[1750,S(1100,60,16),'linear'],[2270,S(46,0,-9),OUT],[2480,S(-26,6,-4),IO],[2800,'none']],
  K:[[0,K0],[2250,K0,'cubic-bezier(.1,.7,.5,1)'],[2850,S(-60,-270,-330,1.2),IN],[3500,S(26,8,-704,KS),OUT],[3600,S(24,-10,-704,KS),'ease-in'],[3700,S(26,8,-704,KS)],[5300,S(26,8,-704,KS),IO],[5700,S(0,6,-720,KS)]],
  O:[[0,'none'],[4300,'none'],[4310,'translate(1.5%,63%) rotate(3deg)'],[6300,'translate(1.5%,63%) rotate(3deg)',IO],[6800,'none']],
  C:[[500,1900],[6500,8100]],snd:[[650,'clink'],[1750,'whoosh'],[2270,'bad'],[3500,'win'],[4400,'whoosh'],[6500,'clink']]},
 3:{end:8600,say:[[500,1900,'Kto po mnie? Patrzcie!']],thx:7200,name:5600,rays:5300,
  L:[[0,'none'],[3000,'none'],[3010,L]],Z:3000,
  Y:0,W:[[0,S(1300,0)],[3000,S(1300,0)],[3010,'none']],K:[[0,K0],[3000,K0],[3010,KW]],
  F:[[0,'scaleX(0)'],[1900,'scaleX(0)',IO],[2700,'scaleX(1)'],[5000,'scaleX(1)',IO],[5900,'scaleX(.0)']],
  C:[[700,2300],[7000,8600]],snd:[[850,'clink'],[1900,'whoosh'],[2900,'drum'],[5000,'win'],[7000,'clink']]}};
const kf=(A,end,p='transform')=>{const q=A[A.length-1][0]<end?[...A,[end,A[A.length-1][1]]]:A;return q.map(([t,v,z])=>({offset:Math.min(1,t/end),[p]:v,...(z?{easing:z}:{})}))};
const fade=(a,b,end,d=220)=>[[0,0],[a,0],[a+d,1],...(b?[[b,1],[b+d,0]]:[]),[end,b?0:1]];

function show(box,o){const v=V[o.v]||V[1],w=o.win,D=v.end,T0=o.t0||Date.now(),thx=o.fam?'Dzięki za wspólną grę!':'Dzięki za grę, zjeby!',N=o.all||[],st=matchMedia('(prefers-reduced-motion:reduce)').matches;
  box.innerHTML=`<div class="tS">${RAY}${THR}<div class="tWi"><div class="zTB"><i class="tF">${w.face}</i>${im('lew-kufel',pc(25,65.111,41.778,32.778),'tKu')}</div></div>${lion}${ARM}<img class="zTK" src="fx/fin-korona.webp" alt=""><div class="tX"><small>Na tronie zasiada</small><b style="font-size:${fz(w.name,140,740)}">${e(w.name)}</b>${o.best?`<span>Najwięcej punktów w całej grze: <u>${e(o.best.name)}, ${o.best.pts} pkt</u></span>`:''}</div>${v.say.map((s,i)=>`<p class="tQ${s[0]>4000?' l':''}" data-s="${i}">${e(s[2])}</p>`).join('')}<p class="tQ l big">${e(thx)}</p>${v.F?'<div class="zTZ l"></div><div class="zTZ r"></div><div class="tG">Kto teraz siada na tronie?</div>':''}<div class="zTE">${N.map((p,i)=>`<i style="--i:${i}">${p.face}<b>${e(p.name)}</b></i>`).join('')}</div></div>`;
  const r=box.firstElementChild,$=s=>r.querySelector(s),el=st?D+2000:Date.now()-T0;robe(w.color||'#8d2035').then(c=>$('.tWi .zTB').prepend(c)).catch(()=>{});
  const fit=()=>{const k=Math.min(box.clientWidth/W,box.clientHeight/H);r.style.transform=`translate(${((box.clientWidth-W*k)/2).toFixed(1)}px,${((box.clientHeight-H*k)/2).toFixed(1)}px) scale(${k.toFixed(4)})`};fit();new ResizeObserver((_,q)=>r.isConnected?fit():q.disconnect()).observe(box);
  const an=(x,A,p)=>{if(!x||!A)return;const a=x.animate(kf(A,Math.max(D,A[A.length-1][0]),p),{duration:Math.max(D,A[A.length-1][0]),fill:'both'});a.currentTime=Math.max(0,el)};
  an($('.zTL'),v.L);an($('.tWi'),v.W);an($('.zTK'),v.K);an($('.tOk'),v.O);
  $('.zTL').animate([{zIndex:2},{zIndex:2,offset:v.Z/D},{zIndex:5,offset:Math.min(1,v.Z/D+.001)},{zIndex:5}],{duration:D,fill:'both'}).currentTime=Math.max(0,el);
  if(v.Y)$('.tWi').animate([{zIndex:5},{zIndex:5,offset:v.Y/D},{zIndex:2,offset:v.Y/D+.001},{zIndex:2}],{duration:D,fill:'both'}).currentTime=Math.max(0,el);
  const up='translateY(-4%) rotate(-10deg)',cup=[[0,'none']];v.C.forEach(([a,b])=>cup.push([a,'none',IO],[a+520,up,'ease-in-out'],[a+760,'translateY(-3.2%) rotate(-7deg)','ease-in-out'],[b-500,up,IO],[b,'none']));an($('.zTL .tKu'),cup);an($('.tWi .tKu'),[[0,'none'],[v.C[1][0]+80,'none',IO],...cup.slice(-4).map(x=>[x[0]+80,x[1],x[2]])]);
  an($('.zTR'),fade(v.rays,0,D,600),'opacity');an($('.tX'),fade(v.name,0,D,350),'opacity');an($('.tX b'),[[0,'translateX(-60px)'],[v.name,'translateX(-60px)',OUT],[v.name+450,'none']]);
  r.querySelectorAll('.tQ[data-s]').forEach((x,i)=>{const s=v.say[i];an(x,fade(s[0],s[1],D),'opacity');an(x,[[0,'scale(.5)'],[s[0],'scale(.5)','cubic-bezier(.2,1.5,.4,1)'],[s[0]+320,'none']])});
  an($('.tQ.big'),fade(v.thx,0,D),'opacity');an($('.tQ.big'),[[0,'scale(.5)'],[v.thx,'scale(.5)','cubic-bezier(.2,1.5,.4,1)'],[v.thx+380,'none']]);
  $('.zTE').querySelectorAll('i').forEach((x,i)=>{const a=v.thx+500+i*70;an(x,fade(a,0,a+400,250),'opacity');an(x,[[0,'translateY(60px)'],[a,'translateY(60px)',OUT],[a+380,'none']])});
  if(v.F){an($('.zTZ.l'),v.F);an($('.zTZ.r'),v.F);an($('.tG'),fade(2900,4900,D),'opacity');an($('.tG'),[[0,'scale(.8)'],[2900,'scale(.8)','ease-out'],[4900,'scale(1.06)']])}
  const fx=window.ZQ_C4.sfx,I=v.snd.filter(x=>x[0]>=el-60).map(([t,n])=>setTimeout(()=>{if(r.isConnected)fx?.[n]?.(n==='drum'?2:undefined)},Math.max(0,t-el)));r.__stop=()=>I.forEach(clearTimeout);
  return D}
// Obrazki i płaszcz szykują się wcześniej, żeby samo wejście nie przycięło
window.ZQ_TRON={show,robe:async c=>{const a=await robe(c);if(!a.isConnected)return a;const b=a.cloneNode();b.getContext('2d').drawImage(a,0,0);return b},preload:color=>{['fin-lew','fin-korona','lew-kufel','lew-okulary'].forEach(n=>load(n).catch(()=>{}));if(color)robe(color).catch(()=>{})}};
})();
