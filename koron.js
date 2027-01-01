// Lew oddaje tron. W grze od V1.238 wersja 1 (sala tronowa, wybór Adriana z 1 stycznia 2027), pozostałe tylko w przykładach: ZQ_KOR.show(box,{win:{id,name,color,face},all:[{id,name,color,face}],v:1|2|3,fam,t0}) – v: 1 sala tronowa, 2 tron z kufli, 3 królewski portret.
// Jedna oś czasu w animacjach transform/opacity, po odświeżeniu TV (t0 w przeszłości) wskakuje we właściwe miejsce. Płótno 1600x900, tło na cały ekran.
(()=>{
const {e}=window.ZQ_C4.kit,W=1600,H=900;
const im=(n,s,c='')=>`<img class="${c}" src="fx/${n}.webp" alt="" style="${s}">`,pc=(x,y,w,h)=>`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
const MC=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const S=(x,y,r=0,s=1)=>`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`,fz=(s,max,w)=>Math.min(max,w/(.66*Math.max(4,String(s).length))).toFixed(1)+'px';
const IO='cubic-bezier(.45,0,.3,1)',OUT='cubic-bezier(.2,.8,.3,1)',IN='cubic-bezier(.6,0,.9,.5)';
// Popiersie nie ma nóg: dół zawsze chowa się za cokołem z imieniem albo za krawędzią ekranu, dlatego najpierw schodzi w dół, a dopiero potem idzie w bok.
const krok=(t0,x0,x1,y,n,dt,s=1)=>Array.from({length:n},(_,i)=>[t0+dt*(i+1),S(x0+(x1-x0)*(i+1)/n,y+(i%2?0:8),i===n-1?0:i%2?4:-4,s),IO]);
const LX=-556,K0='none',KS=1.42;
const V={
 1:{bg:'sceny/sala.webp',th:'tron-zloty',say:['No dobra, tron jest Twój!','No dobra, tron jest Twój!'],lud:['Reszta dworu bije brawo','Reszta dworu bije brawo'],nad:['Na tronie zasiada','Na tronie zasiada'],thx:['Dzięki za grę, zjeby!','Dzięki za wspólną grę!']},
 2:{bg:'sceny/piwnica.webp',th:'tron-kufle',say:['Tron Twój, ale kufel mój!','Tron Twój, ale kufel mój!'],lud:['Reszta stawia kolejkę','Reszta stawia kolejkę'],nad:['Na tronie z kufli zasiada','Na tronie z kufli zasiada'],thx:['Na zdrowie, zjeby!','Zdrowie! Dzięki za grę!']},
 3:{bg:'sceny/galeria.webp',say:['Dobra, złażę ze ściany!','Dobra, złażę ze ściany!'],lud:['Może następnym razem','Może następnym razem'],nad:['Mocny Wieczór','Mocny Wieczór'],thx:['Dzięki za grę, zjeby!','Dzięki za wspólną grę!']}};
// Czasy w ms: say = lew mówi, zej = lew schodzi, we = wchodzi zwycięzca, kor = korona ląduje, nm = imię, lud = reszta graczy, thx = podziękowanie
const T={say:900,say2:3300,zej:3500,we:5300,kor:8000,nm:8300,lud:9300,thx:10300,end:12000};
const kf=(A,D,p)=>{const q=A[A.length-1][0]<D?[...A,[D,A[A.length-1][1]]]:A;return q.map(([t,v,z])=>({offset:Math.min(1,t/D),[p]:v,...(z?{easing:z}:{})}))};
const fade=(a,b,d=300)=>[[0,0],[a,0],[a+d,1],...(b?[[b,1],[b+d,0]]:[])];
const C={},load=n=>C[n]||(C[n]=(async()=>{const i=new Image();i.src=n;await i.decode();return i})().catch(x=>{delete C[n];throw x}));
const plik=v=>[V[v].bg,...(V[v].th?[`fx/${V[v].th}.webp`,`fx/${V[v].th}-p.webp`]:['fx/rama.webp'])];
const lion=c=>`<div class="ltB ${c}"><div class="ltR">${im('fin-lew','inset:0;width:100%;height:100%')}<div class="ltM">${im('lew-okulary',pc(37.556,31,24.556,7.778),'ltOk')}${im('lew-kufel',pc(25,65.111,41.778,32.778),'ltK')}</div></div></div>`;
// Reszta graczy: po prawej, w równych rzędach, nigdy na tronie
const imie=(s,max,w)=>{s=String(s);const x=s.length>10&&/\s/.test(s)?Math.max(...s.split(/\s+/).reduce((a,y)=>{const o=a[a.length-1];o&&(o+' '+y).length<=Math.ceil(s.length*.62)?a[a.length-1]=o+' '+y:a.push(y);return a},[]).map(y=>y.length)):s.length;return Math.max(15.5,Math.min(max,w/(.66*Math.max(4,x)))).toFixed(1)};
const lud=(N,v,f)=>{const n=N.length,k=n<2?1:n<5?2:3,h=n<2?210:n<3?170:n<5?160:n<7?122:n<10?112:96;return n?`<div class="ltL" style="--k:${k};--h:${h}px"><small>${e(V[v].lud[f])}</small>${N.map(p=>`<i>${p.face}${v===2?'<img src="fx/kufelek.webp" alt="">':''}<b style="font-size:${imie(p.name,h>150?26:20,404/k-18)}px">${e(p.name)}</b></i>`).join('')}</div>`:''};

function show(box,o){const v=V[o.v]?+o.v:1,X=V[v],f=o.fam?1:0,w=o.win,D=T.end,T0=o.t0||Date.now(),N=(o.all||[]).filter(p=>p.id!==w.id),st=matchMedia('(prefers-reduced-motion:reduce)').matches,d=new Date(),por=v===3;
  const ja=`<div class="ltB ltW"><div class="ltR"><i class="ltF">${w.face}</i>${im('lew-kufel',pc(25,65.111,41.778,32.778),'ltK')}</div></div>`,kor='<img class="ltC" src="fx/fin-korona.webp" alt="">';
  box.innerHTML=`<div class="ltS ltv${v}"><img class="ltG" src="${X.bg}" alt=""><i class="ltV"></i><div class="ltZ">
   ${por?`<div class="ltO"><i class="ltP"></i>${lion('ltA')}${ja}${kor}<i class="ltY"></i></div><img class="ltT" src="fx/rama.webp" alt="">${lion('ltD')}`
    :`<i class="ltE"></i><img class="ltT" src="fx/${X.th}.webp" alt=""><div class="ltN">${lion('ltD')}${ja}</div><img class="ltT ltQ" src="fx/${X.th}-p.webp" alt="">${kor}`}
   <div class="ltH"><span class="a">${por?'Lew, król wieczoru':'Lew, jeszcze na tronie'}</span><span class="a c">${por?'Miejsce na ścianie wolne!':'Tron wolny!'}</span><span class="b"><small>${e(X.nad[f])}${por?`, ${d.getDate()} ${MC[d.getMonth()]} ${d.getFullYear()}`:''}</small><b style="font-size:${fz(w.name,por?62:76,por?520:660)}">${e(w.name)}</b></span></div>
   ${lud(N,v,f)}<p class="ltq s">${e(X.say[f])}</p><p class="ltq t">${e(X.thx[f])}</p>${Array.from({length:12},(_,i)=>`<u class="lti" style="--a:${i*30+(i%2)*9}deg"></u>`).join('')}</div></div>`;
  const r=box.firstElementChild,z=r.querySelector('.ltZ'),$=s=>r.querySelector(s),el=st?D+3000:Date.now()-T0;
  window.ZQ_TRON.robe(w.color||'#8d2035').then(c=>$('.ltW .ltR').prepend(c)).catch(()=>{});
  const fit=()=>{const k=Math.min(box.clientWidth/W,box.clientHeight/H);z.style.transform=`translate(${((box.clientWidth-W*k)/2).toFixed(1)}px,${((box.clientHeight-H*k)/2).toFixed(1)}px) scale(${k.toFixed(4)})`};fit();new ResizeObserver((_,q)=>r.isConnected?fit():q.disconnect()).observe(box);
  const an=(x,A,p='transform')=>{if(!x||!A)return;const L=Math.max(D,A[A.length-1][0]),a=x.animate(kf(A,L,p),{duration:L,fill:'both'});a.currentTime=Math.max(0,el)};
  if(por){
    an($('.ltA'),[[0,K0],[T.zej-250,K0,IO],[T.zej,S(0,-14),IN],[T.zej+900,S(0,620,-5)]]);
    an($('.ltD'),[[0,S(0,640)],[T.zej+1100,S(0,640),OUT],[T.zej+1700,S(0,-16),IO],[T.zej+1950,K0]]);
    an($('.ltW'),[[0,S(0,640)],[T.we+500,S(0,640),OUT],[T.we+1500,S(0,-12,-2),IO],[T.we+1800,K0]]);
    an($('.ltC'),[[0,K0],[T.zej-250,K0,IO],[T.zej+500,S(0,-16,-5),'ease-in-out'],[T.we+600,S(0,-22,4,1.1),'ease-in-out'],[T.kor-350,S(0,-26,0,KS),IN],[T.kor,S(0,0,0,KS)],[T.kor+110,S(0,-10,0,KS),'ease-in'],[T.kor+220,S(0,0,0,KS)]]);
    an($('.ltY'),[[0,0],[T.kor+150,0],[T.kor+230,.85,'ease-out'],[T.kor+1000,0]],'opacity');
  }else{
    // Lew: z tronu w dół za cokół, potem w bok; zwycięzca odwrotnie
    an($('.ltD'),[[0,K0],[T.zej-200,K0,IO],[T.zej+100,S(0,-10),IO],[T.zej+550,S(-30,128,-3,.94),IO],...krok(T.zej+550,-30,LX,128,5,270,.86),[T.zej+2100,S(LX,120,0,.86)]]);
    an($('.ltW'),[[0,S(1500,128)],[T.we-520,S(1500,128)],...krok(T.we-520,1500,30,128,9,240),[T.we+1900,S(0,128),IO],[T.we+2300,S(0,-8),IO],[T.we+2500,K0]]);
    an($('.ltC'),[[0,K0],[T.zej-900,K0,IO],[T.zej-250,S(0,-96,-4),'ease-in-out'],[T.we+600,S(0,-88,4,1.2),'ease-in-out'],[T.kor-350,S(0,-104,0,KS),IN],[T.kor,S(0,0,0,KS)],[T.kor+110,S(0,-12,0,KS),'ease-in'],[T.kor+220,S(0,0,0,KS)]]);
    // W drodze postać idzie przed podłokietnikami, na tronie siedzi za nimi
    $('.ltN').animate([{zIndex:2},{zIndex:2,offset:(T.zej+120)/D},{zIndex:4,offset:(T.zej+121)/D},{zIndex:4,offset:(T.we+2250)/D},{zIndex:2,offset:(T.we+2251)/D},{zIndex:2}],{duration:D,fill:'both'}).currentTime=Math.max(0,el);
    an($('.ltE'),[[0,.35],[T.kor-200,.35],[T.kor+400,1]],'opacity');
  }
  const P=por?'.ltO .ltK,.ltD .ltK':'.ltK',up='translateY(-4%) rotate(-10deg)';r.querySelectorAll(P).forEach(x=>{const ja=x.closest('.ltW'),q=ja?100:0;an(x,[[0,'none'],...(ja?[]:[[1300,'none',IO],[1800,up,'ease-in-out'],[2500,up,IO],[3000,'none']]),[T.thx+q,'none',IO],[T.thx+520+q,up,'ease-in-out'],[T.thx+1100+q,up,IO],[T.thx+1600+q,'none']])});
  const poj=(x,a,b)=>{an(x,fade(a,b),'opacity');an(x,[[0,'scale(.6)'],[a,'scale(.6)','cubic-bezier(.2,1.4,.4,1)'],[a+380,'none']])};poj($('.ltq.s'),T.say,T.say2);poj($('.ltq.t'),T.thx,0);
  an($('.ltH .a'),[[0,1],[T.zej,1],[T.zej+400,0]],'opacity');an($('.ltH .c'),fade(T.zej+1000,T.we+1500),'opacity');an($('.ltH .b'),fade(T.nm,0,450),'opacity');an($('.ltH b'),[[0,'translateY(26px)'],[T.nm,'translateY(26px)',OUT],[T.nm+600,'none']]);
  if($('.ltL')){an($('.ltL small'),fade(T.lud,0),'opacity');r.querySelectorAll('.ltL>i').forEach((x,i)=>{const a=T.lud+150+i*90;an(x,fade(a,0,260),'opacity');an(x,[[0,'translateY(70px)'],[a,'translateY(70px)',OUT],[a+450,'none']]);const m=x.querySelector(':scope>img');if(m){const b=T.thx+i*40;an(m,[[0,'none'],[b,'none',IO],[b+450,'translateY(-26%) rotate(-16deg)','ease-in-out'],[b+1000,'translateY(-22%) rotate(-10deg)',IO],[b+1500,'none']])}})}
  r.querySelectorAll('.lti').forEach((x,i)=>{const R=`rotate(${i*30+(i%2)*9}deg)`;an(x,[[0,`${R} translateX(60px) scale(.2)`],[T.kor,`${R} translateX(60px) scale(.2)`,OUT],[T.kor+900,`${R} translateX(${i%2?330:260}px) scale(1)`]]);an(x,[[0,0],[T.kor,0],[T.kor+60,1],[T.kor+500,1],[T.kor+900,0]],'opacity')});
  const fx=window.ZQ_C4.sfx,I=[[1500,'clink'],[T.zej+500,'whoosh'],[T.we+(por?600:1900),'whoosh'],[T.kor,'win'],[T.thx+500,'clink']].filter(x=>x[0]>=el-60).map(([t,n])=>setTimeout(()=>{if(r.isConnected)fx?.[n]?.()},Math.max(0,t-el)));r.__stop=()=>I.forEach(clearTimeout);
  return D}
window.ZQ_KOR={show,T,preload:(v,color)=>{plik(v).forEach(n=>load(n).catch(()=>{}));window.ZQ_TRON.preload(color)}};
})();
