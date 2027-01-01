/* Quiz testowy (pomysł Adriana): pilot sam przechodzi przez najcięższe miejsca gry, a TV mierzy płynność i na koniec pokazuje wynik.
   Jeden plik dla pilota (kolejka kroków) i dla TV (pomiar, plansze). Stan siedzi w S.test = {run,tab,i,t,et,q,cia,fin,wyn}.
   Pytania dobierają się zawsze tak samo, żeby przy drugim teście TV miał piosenki już w pamięci i nie pobierał ich z Supabase. */
window.ZQ_TEST=(()=>{
const NAZ={zwiastun:'Zwiastun',kolo:'Koło fortuny',kat:'Wybór kategorii',ucho:'Piosenka z płytą',teledysk:'Monety i teledysk',karaoke:'Karaoke',wczyt:'Wczytanie modelu 3D',pulapka:'Pułapka',model:'Model 3D',kary:'Koło kar',lew:'Lew nalewa piwo',skrot:'Podsumowanie',podium:'Podium',tron:'Tron'},KOL=Object.keys(NAZ);
const uid=()=>Math.random().toString(36).slice(2,10),esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),G=()=>window.ZQ_GRA;
const l1=x=>x.toFixed(1).replace('.',','),l2=x=>x.toFixed(2).replace('.',',');

/* ---------------- pilot ---------------- */
let TAB='';try{TAB=sessionStorage.getItem('zq-tab')||uid();sessionStorage.setItem('zq-tab',TAB)}catch{TAB=uid()}
const id=(n,k)=>n.players[k].id,pyt=k=>n=>G().qOf(n.test.q[k]);
const opis=(k,gracz)=>n=>{const q=pyt(k)(n);Object.assign(n,{current:id(n,gracz),catId:q.cat,catParent:null,phase:'desc',nq:q.id,selfPick:false})};
const klik=a=>()=>G().klik({a});
const karCzas=S=>{const q=pyt(1)(S),c=Math.max(0,(+q?.audioCytEnd||0)-(+q?.audioStart||0));return Math.min(36e3,19e3+c*1e3)};
// piny na modelu: pierwszy trafia, reszta stoi obok
function piny(n){const q=pyt(2)(n),M=window.ZQ_M3?.[q.cel];if(!M)return{};const B=new Int16Array(Uint8Array.from(atob(M.q),c=>c.charCodeAt(0)).buffer),a=Math.max(0,M.g.findIndex(x=>x>0))*15,P={};
  n.players.forEach((p,i)=>{if(i<5)P[p.id]={x:B[0]+[0,70,-60,20,-90][i],y:B[1]+[0,90,-110,160,40][i],z:B[2],a,b:0}});return P}
// r: zmiana stanu, po: kliknięcie tego samego przycisku, co w zwykłej grze, c: ile czekać, az: na co czekać, gdy: czy krok w ogóle jest
const KROKI=[
  {e:'start',c:6500},
  {e:'zwiastun',po:()=>G().send('announce',{z:'film'}),c:S=>G().zwiT(S.players.length)-600},
  {e:'kolo',r:n=>Object.assign(n,{phase:'wheel',wheel:null,picker:null,current:null,selfPick:false}),c:1800},
  {r:n=>{n.wheel={target:id(n,0),spin:uid()};n.current=null},c:8200},
  {e:'kat',r:n=>Object.assign(n,{phase:'category',current:id(n,0),catParent:null}),c:4500},
  {r:opis(0,0),c:4500},
  {e:'ucho',po:klik('draw'),c:6000},
  {r:n=>{n.play={id:uid(),step:2}},c:8000},
  {e:'teledysk',po:klik('right'),c:2e4},
  {e:'karaoke',po:klik('next'),c:3000},
  {r:opis(1,1),c:4000},
  {po:klik('draw'),c:2000},
  {po:klik('lekAgain'),c:8000},
  {po:klik('right'),c:karCzas},
  {po:klik('next'),c:2500},
  {e:'wczyt',r:opis(2,2),c:4500},
  {e:'pulapka',po:klik('draw'),c:12e3},
  {e:'model',po:klik('trapGo'),c:2500},
  {gdy:S=>S.test.cia,po:klik('ciaGo'),c:2500},
  {gdy:S=>S.test.cia,r:n=>{n.tg.pins=piny(n)},c:3500},
  {gdy:S=>S.test.cia,po:klik('ciaPins'),c:5000},
  {gdy:S=>S.test.cia,po:klik('ciaEnd'),c:9000},
  {gdy:S=>!S.test.cia,po:klik('wrong'),c:7000},
  {e:'kary',r:n=>{n.penDue=id(n,3)},po:klik('penSpin'),c:11e3},
  {gdy:S=>S.test.fin,e:'lew',po:klik('finNew'),c:4500},
  {gdy:S=>S.test.fin,r:n=>{const F=n.fin;F.ph='adv';n.players.forEach((p,i)=>{F.pos[p.id]=F.d[p.id]=[7,5,6,4,3,2][i]??1})},c:5500},
  {gdy:S=>S.test.fin,r:n=>{n.fin.no++;G().finAsk(n,pyt(3)(n))},c:3000},
  {gdy:S=>S.test.fin,r:n=>odp(n,n.players.length>>1),c:1500},
  {gdy:S=>S.test.fin,r:n=>odp(n,n.players.length),c:1500},
  {gdy:S=>S.test.fin,po:klik('finShow'),c:3800},
  {gdy:S=>S.test.fin,po:klik('finGo'),c:1e4},
  {e:'skrot',po:()=>G().skrGo(G().S.fin?G().S.players[0].id:null,true),c:8e4,az:S=>S.phase==='end',max:15e4},
  {e:'podium',c:16e3},
  {e:'tron',po:klik('finPlain'),c:14500},
  {e:'wynik'}];
// odpowiadają po kolei, jak z telefonów: pierwsza, druga i czwarta osoba dobrze
function odp(n,ile){const o=G().optsOf(pyt(3)(n)).ok;n.players.slice(0,ile).forEach((p,i)=>{n.fin.pick[p.id]=[0,1,3].includes(i)?o:(o+1+i%3)%4})}
const czas=(k,S)=>typeof k.c==='function'?k.c(S):k.c||0;
function krok(i){while(KROKI[i].gdy&&!KROKI[i].gdy(G().S))i++;const k=KROKI[i];
  G().act(n=>{Object.assign(n.test,{i,t:Date.now()});if(k.e)n.test.et=k.e;k.r?.(n)});try{k.po?.()}catch(e){console.error('quiz testowy',i,e)}}
// po odświeżeniu pilota test idzie dalej od tego samego miejsca; druga karta z pilotem niczego nie klika
setInterval(()=>{const S=G()?.pilot&&G().S,t=S?.test;if(!t||t.tab!==TAB||t.et==='wynik'||!G().qs.length)return;const k=KROKI[t.i],d=Date.now()-t.t;
  if(k.az?k.az(S)||d>k.max:d>=czas(k,S))krok(t.i+1)},200);

function dobierz(){const {qs,catOf,cFlag,optsOf}=G(),f=(q,k)=>cFlag(catOf(q.cat),k),L=qs.filter(q=>catOf(q.cat)).sort((a,b)=>a.id<b.id?-1:1),
    film=q=>q.audioId&&(q.ansVideoId||q.audioVideo),rev=q=>q.audioRev||f(q,'rev'),wez=(...W)=>{for(const w of W){const q=L.find(w);if(q)return q}return null};
  const a=wez(q=>film(q)&&!rev(q)&&!f(q,'lyrics'),q=>film(q)&&!f(q,'lyrics'),q=>q.audioId&&!f(q,'lyrics'),q=>q.imageId&&q.text&&!f(q,'fin')),
    b=wez(q=>f(q,'lyrics')&&film(q)&&+q.audioCytEnd>+q.audioStart,q=>f(q,'lyrics')&&film(q),q=>f(q,'lyrics')&&q.audioId,q=>film(q)&&q!==a,q=>q.imageId&&q.text&&q!==a&&!f(q,'fin')),
    c=wez(q=>f(q,'cialo')&&q.cel,q=>q.imageId&&q.text&&q!==a&&q!==b&&!f(q,'fin'));
  return a&&b&&c?{L,f,a,b,c,fin:wez(q=>f(q,'fin')&&q.text&&!q.imageId&&optsOf(q))}:null}
function start(){const g=G();if(!g.tv)return g.toast('Najpierw połącz telewizor');const D=dobierz();if(!D)return g.toast(g.qs.length?'Za mało pytań na test':'Wczytuję pytania, kliknij za chwilę');
  const {L,f,a,b,c,fin}=D,cia=f(c,'cialo'),QZ=g.quiz,num=L.find(q=>f(q,'num')&&q.text&&g.numVal(q.answer)>0),txt=L.find(q=>q.text?.length>25&&!q.imageId&&!q.audioId&&!f(q,'fin')&&!g.tgK(q));
  // gracze z ostatniej gry razem z ich selfie, a brakujących dopisuje test
  const N=[];for(const x of [...g.gracze,'Ania','Bartek','Kasia','Tomek','Ola','Marek']){const t=String(x||'').trim();if(t&&!N.some(y=>y.toLowerCase()===t.toLowerCase())&&(N.length<6||g.gracze.includes(x))&&N.length<8)N.push(t)}
  const W=[4,6,3,2,1,0,2,1],was=g.S,now=Date.now(),P=N.map((name,i)=>({id:uid(),name,score:W[i],color:g.PCOL[i%g.PCOL.length],body:i%8,st:{ok:[5,6,4,3,2,2,3,2][i],bad:[3,2,4,5,7,6,4,5][i],self:i%3,row:i?0:2,best:[2,4,2,1,1,2,1,1][i],brow:0,trap:[0,1,0,2,0,1,0,0][i],kar:[0,1,0,1,3,1,0,1][i]}}));
  if(cia)g.model(c);const obok=L.find(q=>q.cat===c.cat&&q!==c),uz=[...L.filter(q=>q!==a&&q!==b&&q!==c&&q!==obok&&!f(q,'fin')).slice(0,4),...(obok?[obok]:[])].map(q=>q.id);
  const kat=Object.values(Object.groupBy?Object.groupBy(L.filter(q=>!f(q,'fin')&&!g.tgK(q)),q=>q.cat):{})[0]?.[0]?.cat||a.cat;
  g.S={g:uid(),v:0,gt:now,t0:now-133*6e4,syl:was?.syl,...(was?.gfx?{gfx:was.gfx,lite:was.lite}:{})};
  g.act(n=>Object.assign(n,{quiz:{id:null,name:'Quiz testowy',style:QZ?.style||'zjeb',cats:QZ?.cats?[...new Set([...QZ.cats,a.cat,b.cat,c.cat,...(fin?[fin.cat]:[])])]:null},mode:'solo',players:P,phase:'intro',introHi:false,introSelfie:true,used:uz,traps:[c.id],trapDone:uz.slice(0,2),picker:null,current:null,wheel:null,pen:null,penDue:null,np:37,
    lid:[P[1].id,P[0].id,P[1].id],kt:{[kat]:{ok:1,bad:4}},...(txt?{my:{p:P[2].id,q:txt.id,ms:143e3,ok:false}}:{}),...(num?{wt:{p:P[4].id,q:num.id,dal:Math.round(g.numVal(num.answer)*37+5),ma:g.numVal(num.answer),k:1.5}}:{}),
    test:{run:uid(),tab:TAB,i:0,t:now,et:'start',q:[a.id,b.id,c.id,fin?.id||null],cia,fin:!!fin}}));g.sendPics()}
function koniec(){const g=G(),was=g.S;g.S={g:uid(),v:0,gt:Date.now(),t0:Date.now(),syl:was?.syl,...(was?.gfx?{gfx:was.gfx,lite:was.lite}:{})};g.act(n=>{n.phase='setup'})}
const odbierz=v=>{const S=G().S;if(v?.run&&S?.test?.run===v.run&&!S.test.wyn&&Array.isArray(v.L))G().act(n=>{n.test.wyn=v})};
const zostalo=S=>KROKI.slice(S.test.i).reduce((s,k)=>s+(k.gdy&&!k.gdy(S)?0:czas(k,S)),0);
function ekran(S,B){const t=S.test,w=t.wyn;
  if(w){const O=ogolnie(w);return{h:`<h2>🧪 Wynik testu</h2><p class="lead">${esc(O.t)}</p><div class="box tsT">${w.L.map(x=>{const o=ocena(x,w.hz);return`<div class="o${o.k}"><b>${esc(NAZ[x.e]||x.e)}</b><span>${o.t}</span><small>${opisX(x)}</small></div>`}).join('')}</div><p class="note">${esc(pobrane(w))}</p>`,bar:B('tstKop','📋 Kopiuj wynik')+B('tstKon','Koniec','alt')}}
  if(t.et==='wynik')return{h:'<h2>🧪 Koniec testu</h2><p class="lead">Czekam na wynik z telewizora…</p>',bar:B('tstKon','Zamknij bez wyniku','alt')};
  const k=KOL.indexOf(t.et),L=KOL.filter(e=>e!=='lew'||t.fin);
  return{h:`<h2>🧪 Quiz testowy</h2><p class="lead">Wszystko leci samo. Patrz na TV, a tej strony nie zamykaj i nie blokuj telefonu. Zostało około ${Math.max(1,Math.round(zostalo(S)/6e4))} min.</p><div class="box tsL">${L.map(e=>{const i=KOL.indexOf(e);return`<div class="${i<k?'ok':i===k?'on':''}">${i<k?'✓':i===k?'▶':'·'} ${NAZ[e]}</div>`}).join('')}</div>`,bar:B('tstKon','✕ Przerwij test','alt',' data-sure="1"')}}
async function kopiuj(){const t=tekst(G().S?.test?.wyn);let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove()}G().toast(ok?'Skopiowane. Teraz wklej to w rozmowie':'Nie udało się skopiować, zrób zdjęcie ekranu')}
const klikT=a=>a==='tstGo'?start():a==='tstKon'?koniec():a==='tstKop'?kopiuj():undefined;

/* ---------------- wspólne: ocena i tekst wyniku ---------------- */
// hz = ile klatek na sekundę ten ekran w ogóle potrafi pokazać; krótkie zatrzymanie przy zmianie ekranu (do ćwierć sekundy) jest niewidoczne
const fps=x=>x.t?x.n/x.t*1e3:0;
function ocena(x,hz){const r=fps(x)/(hz||60),gub=x.v>50?x.vd/x.v:0;return r<.5||x.max>1200||gub>.25?{k:2,t:'zacina się'}:r<.8||x.max>250||gub>.08?{k:1,t:'drobne przycięcia'}:{k:0,t:'płynnie'}}
function ogolnie(w){const Z=w.L.filter(x=>ocena(x,w.hz).k===2),D=w.L.filter(x=>ocena(x,w.hz).k===1),im=A=>A.map(x=>NAZ[x.e]||x.e).join(', ');return Z.length?{k:2,t:'Zacina się: '+im(Z)+'.'}:D.length?{k:1,t:'Prawie wszystko płynnie. Drobne przycięcia: '+im(D)+'.'}:{k:0,t:'Wszystko poszło płynnie.'}}
const stalX=x=>x.max>=100?`stał ${l2(x.max/1e3)} s`:'bez zatrzymań',opisX=x=>`${Math.round(fps(x))} klatek na sekundę, ${x.max>=100?'najdłużej ':''}${stalX(x)}`;
const pobrane=w=>`Pobrane z Supabase: piosenki i teledyski ${w.mb[0]} MB, muzyka w tle ${w.mb[1]} MB.`;
function tekst(w){if(!w)return'';const d=w.dev;return[`QUIZ TESTOWY ${d.wer}, ${d.kiedy}, wygląd ${d.gfx}`,`TV: ${d.ua}, ekran ${d.ekr}, ${w.hz} Hz, rdzenie ${d.cpu}, pamięć ${d.ram}, zajęte ${d.js}${d.cast?', Cast':''}`,`Graczy: ${d.os}. ${pobrane(w)}`,
  ...w.L.map(x=>`${NAZ[x.e]||x.e}: ${ocena(x,w.hz).t}, ${l1(fps(x))} kl/s, ${Math.round(x.t/1e3)} s, zatrzymań ${x.z}, najdłuższe ${x.top.map(([m,o])=>`${l2(m/1e3)} s w ${l1(o/1e3)}`).join(' i ')||'brak'}${x.v?`, film zgubił ${x.vd} z ${x.v}`:''}`)].join('\n')}

/* ---------------- TV: pomiar ---------------- */
let R=null,raf=0,ost=0,iv=0;const KL='zq-tst';
const nowy=e=>({e,n:0,t:0,z:0,max:0,top:[],v:0,vd:0});
function petla(t){raf=requestAnimationFrame(petla);const d=t-ost;ost=t;const x=R?.x;if(!x||d<=0||document.hidden)return;x.n++;x.t+=d;R.h[Math.min(60,Math.round(d))]++;
  if(d>x.max)x.max=d;if(d>100){x.z++;if(x.top.length<3||d>x.top[2][0]){x.top.push([Math.round(d),Math.round(x.t-d)]);x.top.sort((a,b)=>b[0]-a[0]);x.top.length=Math.min(3,x.top.length)}}}
// zgubione klatki filmu: przeglądarka liczy je sama
function filmy(){for(const v of document.querySelectorAll('video')){if(v.paused||v.muted)continue;const q=v.getVideoPlaybackQuality?.();if(!q)continue;const p=R.vid.get(v)||[q.totalVideoFrames,q.droppedVideoFrames];if(R.x){R.x.v+=Math.max(0,q.totalVideoFrames-p[0]);R.x.vd+=Math.max(0,q.droppedVideoFrames-p[1])}R.vid.set(v,[q.totalVideoFrames,q.droppedVideoFrames])}
  const m=performance.memory?.usedJSHeapSize;if(m>R.js)R.js=m}
const mb=()=>[window.ZQ_KAW?.info()?.[3]||0,Math.round((window.ZQ_PAM?.pob||0)/1e6)];
function rusz(run){zatrzymaj();let D=null;try{D=JSON.parse(localStorage.getItem(KL)||'null')}catch{}
  // po odświeżeniu TV zostają wyniki wcześniejszych miejsc
  R={run,et:null,x:null,L:D?.run===run?D.L:[],h:D?.run===run?D.h:Array(61).fill(0),mb0:mb(),mb1:D?.run===run?D.mb:[0,0],js:0,vid:new WeakMap(),wys:0};ost=performance.now();raf=requestAnimationFrame(petla);iv=setInterval(filmy,500)}
function zatrzymaj(){cancelAnimationFrame(raf);clearInterval(iv);clearInterval(R?.wys);R=null;document.querySelectorAll('.tsE,.tsC').forEach(e=>e.remove())}
const pob=()=>mb().map((x,i)=>Math.max(0,x-R.mb0[i])+R.mb1[i]);
function etap(e){if(R.x?.n){const L=R.L.filter(x=>x.e!==R.x.e);L.push({...R.x,t:Math.round(R.x.t),max:Math.round(R.x.max)});R.L=L}R.et=e;R.x=NAZ[e]?nowy(e):null;try{localStorage.setItem(KL,JSON.stringify({run:R.run,L:R.L,h:R.h,mb:pob()}))}catch{}}
function raport(S){let s=0,all=R.h.reduce((a,b)=>a+b,0),d=16;for(let i=1;i<61;i++){s+=R.h[i];if(s>all*.15){d=i;break}}const hz=[24,25,30,50,60,120].reduce((a,b)=>Math.abs(b-1e3/d)<Math.abs(a-1e3/d)?b:a),n=navigator,k=new Date(),z=x=>String(x).padStart(2,'0');
  return{run:R.run,hz,L:R.L,mb:pob(),dev:{wer:'V'+G().wer,kiedy:`${k.getFullYear()}-${z(k.getMonth()+1)}-${z(k.getDate())} ${z(k.getHours())}:${z(k.getMinutes())}`,gfx:G().gfx==='lite'?'lekki':'zwykły',ua:(n.userAgent.match(/Chrome\/[\d]+/)||['?'])[0].replace('/',' ')+(/CrKey\/([\d.]+)/.test(n.userAgent)?' CrKey '+RegExp.$1:'')+(/Android ([\d.]+)/.test(n.userAgent)?' Android '+RegExp.$1:''),ekr:`${innerWidth}x${innerHeight} x${devicePixelRatio}`,cpu:n.hardwareConcurrency||'?',ram:n.deviceMemory?n.deviceMemory+' GB':'?',js:R.js?Math.round(R.js/1e6)+' MB':'?',cast:!!window.ZQ_CAST,os:S.players.length}}}
// plansza na początek i wynik na koniec; w trakcie mały napis w rogu, żeby na zdjęciu TV było wiadomo, które to miejsce
function plansza(html,k=''){document.querySelector('.tsE')?.remove();const e=document.createElement('div');e.className='tsE '+k;e.innerHTML=html;document.body.append(e);return e}
function stan(S){const t=S?.test;if(!t){if(R)zatrzymaj();return}
  if(R?.run!==t.run)rusz(t.run);if(t.et===R.et)return void(t.wyn&&clearInterval(R.wys));etap(t.et);
  const L=KOL.filter(e=>e!=='lew'||t.fin),i=L.indexOf(t.et);let c=document.querySelector('.tsC');
  if(t.et==='start')return void plansza('<div><small>Mocny Wieczór</small><b>Quiz testowy</b><p>Nic nie klikaj, wszystko leci samo.<br>Potrwa to około 6 minut, a na koniec zobaczysz wynik.</p></div>','tsP');
  if(i>=0){const p=document.querySelector('.tsE');if(p)setTimeout(()=>{p.classList.add('out');setTimeout(()=>p.remove(),950)},t.et==='zwiastun'?500:0);if(!c){c=document.createElement('div');c.className='tsC';document.body.append(c)}c.textContent=`Test ${i+1} z ${L.length}`;return}
  c?.remove();const w=t.wyn||raport(S),O=ogolnie(w);cancelAnimationFrame(raf);clearInterval(iv);
  plansza(`<div class="tsW"><h1 class="o${O.k}">${esc(O.t)}</h1><div class="tsR">${w.L.map(x=>{const o=ocena(x,w.hz);return`<div class="o${o.k}"><b>${NAZ[x.e]}</b><i><s style="transform:scaleX(${Math.min(1,fps(x)/w.hz).toFixed(3)})"></s></i><span>${Math.round(fps(x))} kl./s</span><span>${stalX(x)}</span><em>${o.t}</em></div>`}).join('')}</div><p>${esc(pobrane(w))} Ten sam wynik masz na telefonie, tam kliknij „Kopiuj wynik”.</p></div>`);
  if(!t.wyn){const wy=()=>G().send('tstrep',w);wy();R.wys=setInterval(wy,2500)}}
return{klik:klikT,ekran,odbierz,stan,NAZ,KROKI,tekst}})();
