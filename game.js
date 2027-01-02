{
const ZL=[[14,3],[7,2],[3.5,1],[1,0]];
const PCOL=['#ff4d6d','#ffd23f','#3ddc97','#4cc9f0','#ff9f1c','#c77dff','#f72585','#90e0ef','#b5e48c','#ffadad','#fdffb6','#a0c4ff'];
const MOCK=['Ja pierdolę, co to było?!','Mózg ci się wylogował, kurwa','Zjeb tygodnia, gratulacje!','Matka cię upuściła w dzieciństwie?','Ty serio za darmo oddychasz?','Kurwa, nawet pies by wiedział','IQ jak temperatura w lodówce','Siadaj, pała, i spierdalaj do ławki','Odpowiedź z dupy, prosto z serca','Ktoś ci płaci za te głupoty?','Szkoła z ciebie płacze','Sraczka intelektualna w pełnej krasie','Tego już nie odzobaczymy, debilu','Wstydź się, ćwoku','Gratulacje, jesteś najgłupszym ogniwem'];
const $=s=>document.querySelector(s);
// Liczby po polsku (12 345,6) bez toLocaleString: jego pierwsze użycie zatrzymuje TV
const nPL=(x,d)=>{const n=+x,[a,b]=(d==null?String(+Math.abs(n).toFixed(3)):Math.abs(n).toFixed(d)).split('.');return(n<0?'-':'')+(a.length>4?a.replace(/\B(?=(\d{3})+$)/g,'\u00a0'):a)+(b?','+b:'')};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const DUEL_S=10,AUC_S=60;
const PEN_DEF=['Pijesz kolejkę','Zaśpiewaj refren dowolnej piosenki','Do końca rundy mówisz z ruskim akcentem','10 pajacyków, już!','Opowiedz najgorszy suchar, jaki znasz','Pijesz z łokcia','Komplement dla osoby po lewej','Przez rundę mówisz o sobie w trzeciej osobie'];
const MOCK_FAM=['Ojej, nie tym razem!','Było blisko… a w sumie to nie','Następnym razem pójdzie lepiej!','Pudło jak stąd do Zakopanego','Mózg poszedł na herbatkę','Nawet kot by wiedział','Hmm, odważna teoria','Ale za to ładnie się uśmiechasz','Szkoda, punktów nie będzie','Spokojnie, nikt nie widział. Wszyscy widzieli'];
const PEN_FAM=['Zaśpiewaj refren dowolnej piosenki','Do końca rundy mówisz jak robot','10 pajacyków, już!','Opowiedz suchara','Komplement dla osoby po lewej','Zrób minę jak na zdjęciu do dowodu','Naśladuj zwierzę, reszta zgaduje jakie','Przez rundę mówisz o sobie w trzeciej osobie','Zatańcz 10 sekund','Powiedz łamaniec językowy 3 razy szybko'];
// odmiana po liczbie: 1 punkt, 2 punkty, 5 punktów
const odm=(n,a,b,c)=>{n=Math.abs(n);return n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c};
const pktT=d=>(d>0?'+':'−')+Math.abs(d)+' '+odm(d,'punkt','punkty','punktów');
let pens=null,pensFam=null,penPick=null,penPickF=null,quizzes=null,draftQuiz=null,bgMus=null;
const fam=()=>S?.quiz?.style==='family';
const TX=(z,f)=>fam()?f:z;
const APP='Mocny Wieczór';
const qName=()=>S?.quiz?.name||'Zjeb-any Quiz';
// Koło kary: 5 stałych pól z punktami i najwyżej 10 zadań zaznaczonych w edytorze (bez zaznaczenia: pierwsze 10 z listy)
const PEN_PTS=[1,3,-1,-3,-5],PEN_MAX=10;
const penList=()=>{const L=fam()?(pensFam&&pensFam.length?pensFam:PEN_FAM):(pens&&pens.length?pens:PEN_DEF),k=fam()?penPickF:penPick;return(k?L.filter(x=>k.includes(x)):L).slice(0,PEN_MAX)};
const mixed=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// punkty stoją co kilka pól, żeby nie leżały obok siebie
function penWheel(){
  const T=mixed(penList()),P=mixed(PEN_PTS),n=T.length+P.length,at=new Set(P.map((_,i)=>Math.floor(i*n/P.length))),list=[],pt=[];
  for(let i=0;i<n;i++){const d=at.has(i)?P.pop():0;list.push(d?pktT(d):T.pop());pt.push(d)}
  const k=Math.floor(Math.random()*n);return{list,pt,k,d:pt[k]};
}
// punkty z koła kary dopisują się raz, gdy koło stanie
function penAdd(n){const P=n.pen,p=P?.d&&!P.done&&n.players.find(x=>x.id===P.p);if(!p)return false;p.score+=P.d;P.done=true;return true}
let penT=0;
function penPay(id){if(S?.pen?.id===id&&S.pen.d&&!S.pen.done)act(n=>{penAdd(n);n.fx={id:uid(),type:n.pen.d>0?'plus':'minus',p:n.pen.p,d:n.pen.d}})}
const quizList=()=>quizzes&&quizzes.length?quizzes:[{id:'zjeb',name:'Zjeb-any Quiz',style:'zjeb',cats:null}];
// quiz wybrany do nowej gry; bez wyboru pierwszy, który nie jest odhaczony w edytorze jako rozegrany
// Quiz bez żadnego pytania nie wskakuje sam, a po kliknięciu pilot ostrzega. Liczymy raz na zmianę danych.
let qzM=null;const qzPusty=z=>{if(!qs.length||!cats.length||!z)return false;if(qzM?.q!==qs||qzM.c!==cats||qzM.z!==quizzes)qzM={q:qs,c:cats,z:quizzes,m:{}};
  return qzM.m[z.id]??=(()=>{const ok=new Set(cats.filter(c=>inQuiz(c,z)).map(c=>c.id));return!qs.some(q=>ok.has(q.cat)&&qOK(q,z))})()};
// pierwszy ekran pilota: rozegrane quizy siedzą schowane pod jednym przyciskiem
let qzRoz=false;
function qzWyb(){const Z=quizList(),A=Z.filter(z=>!z.done),R=Z.filter(z=>z.done),on=dQz(),otw=qzRoz||!A.length||!!on?.done;
  const b=z=>`<button type="button" data-qz="${esc(z.id)}" class="${on===z?'on':''}"${z.done||qzPusty(z)?' style="opacity:.6"':''}>${ZQquiz.ico(z,Z)} ${esc(z.name)}${qzPusty(z)?' · pusty':z.done?' · ✓ rozegrany':''}</button>`;
  return`<label>Który quiz gramy?</label>${A.length?`<div class="seg${Z.length>2?' qzL':''}">${A.map(b).join('')}</div>`:''}${R.length?`${A.length&&!on?.done?`<button type="button" class="qzR" data-qzr aria-expanded="${otw}">✓ Rozegrane (${R.length})<i>${otw?'▴':'▾'}</i></button>`:''}${otw?`<div class="seg qzL">${R.map(b).join('')}</div>`:''}`:''}`}
let draftTap=false;const dQz=()=>quizList().find(x=>x.id===draftQuiz&&(draftTap||!x.done&&!qzPusty(x)))||quizList().find(z=>!z.done&&!qzPusty(z))||quizList().find(z=>!z.done)||quizList()[0];
const inQuiz=(c,qz)=>{qz=qz===undefined?S?.quiz:qz;if(!qz?.cats)return true;return !!c&&(qz.cats.includes(c.id)||qz.cats.includes(c.parent))};
function rec(n,pid,ok){const p=n.players?.find(x=>x.id===pid);if(!p)return;const t=p.st||(p.st={ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0});
  if(ok){t.ok++;t.row++;t.best=Math.max(t.best,t.row);t.brow=0}else{t.bad++;t.row=0;t.brow++;if(t.brow>=2)n.penDue=pid}}
// pułapka odpala się raz na pytanie, także po cofnięciu i ponownym wejściu
// Pułapka nie wyskakuje w pierwszych 3 pytaniach gry ani na pierwszym pytaniu z kategorii: przenosi się wtedy na jedno z następnych z tej samej kategorii
function trapMove(n,qid){
  const q=qOf(qid),c=catOf(q?.cat),used=new Set(n.used||[]);if(!c||(used.size>3&&(n.used||[]).some(id=>id!==qid&&qOf(id)?.cat===q.cat)))return;
  const free=qs.filter(x=>x.id!==qid&&!used.has(x.id)&&!n.traps.includes(x.id)&&qOK(x,n.quiz)&&inQuiz(catOf(x.cat),n.quiz)),same=free.filter(x=>x.cat===q.cat);
  const to=rnd(same.length?same:c.parent?free.filter(x=>x.cat===c.parent||catOf(x.cat)?.parent===c.parent):[]);
  n.traps=[...n.traps.filter(id=>id!==qid),...(to?[to.id]:[])];
}
// trapOn: pułapka trwa, aż prowadzący kliknie na pilocie; do tego czasu TV pokazuje zdjęcia, a telefony gości czekają
const trapLive=()=>!!S&&S.phase==='question'&&!!S.qId&&S.trapOn===S.qId;
function trapCheck(n,qid){n.trapHit=n.trapOn=null;if((n.traps||[]).includes(qid)&&!(n.trapDone||[]).includes(qid))trapMove(n,qid);if((n.traps||[]).includes(qid)&&!(n.trapDone||[]).includes(qid)){n.trapDone=[...(n.trapDone||[]),qid];n.trapHit=n.trapOn=qid;const p=n.players.find(x=>x.id===n.current);if(p){(p.st||(p.st={ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0})).trap++}n.fx={id:uid(),type:'trap',p:n.current}}}
function catGroups(){
  const P=playable(),G=new Map();
  for(const x of P){const top=x.c.parent||x.c.id;if(!G.has(top))G.set(top,{c:catOf(top)||x.c,n:0,kids:[]});const g=G.get(top);g.n+=x.n;g.kids.push(x)}
  // kafelki stoją w kolejności z edytora, także gdy kategoria ma same podkategorie
  const L=V()?V().cats:cats,at=new Map(L.map((c,i)=>[c.id,i]));
  return [...G.values()].map(g=>({...g,folder:g.kids.some(k=>k.c.id!==g.c.id)})).sort((a,b)=>(at.get(a.c.id)??0)-(at.get(b.c.id)??0));
}
const qOK=(q,qz)=>{qz=qz===undefined?S?.quiz:qz;return !q.quizzes||!qz?.id||q.quizzes.includes(qz.id)};
const cFlag=(c,k)=>!!(c&&(c[k]||catOf(c.parent)?.[k]));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const pickQ=(L,cid)=>L.length?(cFlag(catOf(cid),'random')?rnd(L):[...L].sort((a,b)=>(a.createdAt||0)-(b.createdAt||0))[0]):undefined;
let db=null,chan=null,chanCode=null,tvOnline=false,cats=[],qs=[],S=null,mode=null,root=null,lastV='',saving=false,dirty=false,wheelRot=0,seenFx=null,seenSpin=null,zoomTimer=null;

const V=()=>mode==='tv'?(S?.view||{cats:[],q:null,avail:[]}):null;
const catOf=id=>(V()?V().cats:cats).find(c=>c.id===id);
const qOf=id=>V()?(V().q?.id===id?V().q:null):qs.find(q=>q.id===id);
const pl=id=>S?.players?.find(p=>p.id===id);
const img=id=>ZQ.imgUrl(id);
const catLabel=c=>{const p=c&&c.parent&&catOf(c.parent);return p?p.name+' · '+c.name:(c?.name||'')};
function playable(){if(V())return V().avail.map(a=>({c:catOf(a.id),n:a.n})).filter(x=>x.c);const used=new Set(S?.used||[]);return cats.filter(c=>inQuiz(c)&&!cFlag(c,'fin')).map(c=>({c,n:qs.filter(q=>q.cat===c.id&&!used.has(q.id)&&qOK(q)).length})).filter(x=>x.n>0)}
const MUS=[[1,3],[3,2],[5,1]],MUSR=[[3,3],[5,2],[10,1]];const MZ=q=>(q?.audioRev||cFlag(catOf(q?.cat),'rev'))?MUSR:MUS;const MUSMAX=MUS.length-1;
const gfxOf=()=>S?.gfx==='lite'||(!S?.gfx&&S?.lite)?'lite':'norm';
const nHints=()=>(S?.hints?.sec?1:0)+(S?.hints?.txt?1:0);
// Pytanie z odpowiedziami A, B, C, D: dobra odpowiedź + złe. Kolejność liter wynika z pytania i gry, więc pilot i TV widzą to samo, a w następnej grze jest inna.
// Kategorie, w których coś się robi: mina (selfie), rys (wszyscy rysują), tele (telepatia we dwoje), tylem (tyłem do TV), szp (szpieg), gp (gra na P). Ich stan siedzi w S.tg.
// Cztery kategorie z własnym ekranem na TV (cztery.js): ank (tablica odpowiedzi), znik (co zniknęło), wiem (więcej czy mniej), nitka (po nitce do kłębka). Dane pytania siedzą w q.items, stan też w S.tg.
const C4K=['ank','znik','wiem','nitka'],isC4=k=>C4K.includes(k),C4MIN={ank:3,znik:6,wiem:3,nitka:4};
// Gry z gry4.js: malarz (fałszywy malarz), skala, tabu (zakazane słowa), kolej (ustaw po kolei), globus. Z gry6.js: stoper, pole (pole minowe), gluchy (głuchy telefon na rysunki). Z gry7.js: zkola (hasło z koła), czarna (czarne historie). Z gry9.js: cialo (gdzie to masz). Z gry10.js: dom (fachowiec), buzia (mejk-ap), podaj (cztery zdjęcia: podaj mi majzel, podaj mi zalotkę)
const G5K=['malarz','skala','tabu','kolej','globus','stoper','pole','gluchy','zkola','czarna','cialo','dom','buzia','podaj'],isG5=k=>G5K.includes(k);
// Gry z pinezką w 3D: jedna mechanika, trzy postacie
const isG8=k=>k==='cialo'||k==='dom'||k==='buzia';
const TGK=['mina','rys','tele','tylem','szp','gp',...C4K,...G5K],tgK=q=>{const c=catOf(q?.cat);return c&&TGK.find(k=>cFlag(c,k))||''},tgGal=k=>k==='mina'||k==='rys';
const OPT_NO=['duel','auc','vote','num','map','bomb','draw','lyrics','faces','trzy',...TGK];
// Trzy w jednym: obrazek, w którym siedzą powiedzenia. Odpowiedź ma każde w osobnej linijce, a numery odgadniętych siedzą w S.tg.ok
const triOf=q=>{if(!cFlag(catOf(q?.cat),'trzy'))return null;const L=String(q.answer||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,3);return L.length>1?L:null};
function optsOf(q){
  if(!q?.answer||!Array.isArray(q.wrong))return null;const c=catOf(q.cat);if(OPT_NO.some(k=>cFlag(c,k)))return null;
  const ok=String(q.answer).trim(),L=[ok,...q.wrong.map(x=>String(x||'').trim()).filter(Boolean).slice(0,3)];if(L.length<2)return null;
  let h=2166136261;for(const ch of q.id+'|'+(S?.g||''))h=Math.imul(h^ch.charCodeAt(0),16777619);
  const I=L.map((_,i)=>i);for(let i=I.length-1;i>0;i--){h=Math.imul(h^(h>>>15),2246822519)>>>0;const j=h%(i+1);[I[i],I[j]]=[I[j],I[i]]}
  if(L.length===2)I.sort((a,b)=>/^(prawda|tak)$/i.test(L[b])-/^(prawda|tak)$/i.test(L[a]));
  return{L:I.map(i=>L[i]),ok:I.indexOf(0)};
}
const qValue=q=>tgK(q)==='nitka'?Math.max(1,5-(S.tg?.h||1)):cFlag(catOf(q?.cat),'lyrics')?Math.max(1,3-nHints()):q?.audioId?MZ(q)[Math.min(S.zoomStep||0,MUSMAX)][1]:q?.zoom?ZL[Math.min(S.zoomStep||0,3)][1]:(+q?.points||1);
const qLoss=q=>tgK(q)==='kolej'?1:q?.zoom||q?.audioId||cFlag(catOf(q?.cat),'lyrics')||tgK(q)==='nitka'?Math.max(1,qValue(q)):(+q?.points||1);

/* ---------------- mount ---------------- */
function mount(){
  const m=window.ZQ_TV?'tv':(location.hash||'').slice(1);
  const next=m==='tv'||m==='pilot'?m:null;
  if(next===mode)return;
  mode=next;
  document.body.classList.toggle('game',!!mode);
  if(root){root.remove();root=null}
  if(!mode)return;
  root=document.createElement('div');root.id='game';document.body.append(root);
  if(mode==='tv')tvInit();else pilRender();
  start();
}
let started=false;
async function start(){
  if(started)return;started=true;
  if(mode==='tv'){tvConnect();return}
  await ZQ.requireLogin();db=ZQ.db;
  try{const L=JSON.parse(localStorage.getItem('zq-state')||'null');if(L&&L.g)S=L}catch{}
  db.collection('categories').onSnapshot(s=>{cats=s.docs.map(d=>({id:d.id,...d.data()})).map(c=>window.ZQfixCat?.(c)||c);draw()},e=>console.error(e));
  db.collection('questions').onSnapshot(s=>{qs=s.docs.map(d=>({id:d.id,...d.data()})).map(q=>window.ZQfixPod?.(q)||q);draw();window.ZQfixZoom?.(qs)},e=>console.error(e));window.ZQfix?.();
  db.collection('settings').onSnapshot(s=>{const d=s.docs.find(x=>x.id==='penalties');pens=d?(d.data().list||[]):null;pensFam=d?(d.data().family||[]):null;penPick=d?.data().pick||null;penPickF=d?.data().pickFam||null;const z=s.docs.find(x=>x.id==='quizzes');quizzes=z?(z.data().list||[]):null;const m=s.docs.find(x=>x.id==='music');bgMus=m?m.data():null;draw();try{send()}catch{}},e=>console.error(e));
  const code=localStorage.getItem('zq-code');if(code)pilJoin(code);
  castInit();
  draw();
}
// gt = kiedy gra powstała. Starsza gra z zapomnianej karty nie może nadpisać nowszej.
// dane dla chwili napięcia (wyglad5.js): czyja twarz i czy to pytanie dla jednej osoby
// pytanie, w którym gra więcej niż jedna osoba
const grupowa=q=>{const c=catOf(q?.cat);return!c||!!tgK(q)||['all','duel','auc','vote','num','map','bomb','draw','trzy','faces','fin'].some(k=>cFlag(c,k))};
const napi=n=>{const q=qOf(S?.qId);return{p:(n.players||[]).find(x=>x.id===n.fx?.p),lite:gfxOf()==='lite',wszyscy:grupowa(q),face:faceHTML,txt:TX('No i','I jest'),sfx}};
function take(d){
  if(S&&d.g!==S.g&&(d.gt||0)<(S.gt||0))return;
  if(S&&d.g===S.g&&(d.v||0)<=(S.v||0))return;
  S=JSON.parse(JSON.stringify(d));draw();if(S.phase==='intro')window.__slSync?.();
}
// Pilot otwarty w dwóch kartach: druga karta przejmuje nowszy stan z pierwszej
function adopt(raw){try{const L=JSON.parse(raw??localStorage.getItem('zq-state')??'null');if(L?.g&&(!S||(L.g===S.g?(L.v||0)>(S.v||0):(L.gt||0)>(S.gt||0)))){S=L;return true}}catch{}return false}
addEventListener('storage',e=>{if(mode==='pilot'&&e.key==='zq-state'&&e.newValue&&adopt(e.newValue))softDraw()});
/* --- co kilka sekund TV mówi, który ekran pokazuje; gdy coś zgubiło się po drodze, pilot wysyła stan jeszcze raz --- */
let tvSeen=0,lastSend=0,staleG=false,atN=0;
const idleG=()=>['setup','end'].includes(S?.phase||'setup');
setInterval(()=>{if(mode==='tv'&&chan&&(!idleG()||atN++%4===0))chan.send({type:'broadcast',event:'tvat',payload:{g:S?.g||null,v:S?.v||0,gt:S?.gt||0,q:1,mz:window.ZQ_PAM?.info()||undefined,dz:[actx?.state||'brak',+(navigator.userAgent.match(/Chrome\/(\d+)/)||[])[1]||0],kw:window.ZQ_KAW?.info()||undefined}})},5000);
setInterval(()=>{if(mode==='pilot'&&!document.hidden&&tvOnline&&tvSeen&&Date.now()-tvSeen>(idleG()?50000:18000)){tvOnline=false;softDraw()}},3000);
// szybkie potwierdzenia: TV od razu mówi, którą wersję ma (q:1). Gdy nie potwierdzi, pilot po około sekundzie wysyła ją jeszcze raz.
let tvQ=false,tvMa={g:null,v:0},ackT=0,ackN=0,ackV=0,ackMs=300;
const ackCzas=()=>Math.min(2500,Math.max(800,ackMs*2+350))*(1+ackN*.3),ackJest=()=>tvMa.g===S?.g&&tvMa.v>=(S?.v||0);
function ackGo(){clearTimeout(ackT);if(mode!=='pilot'||!tvQ||!tvOnline||!S?.g||ackJest())return;if(ackV!==S.v){ackV=S.v;ackN=0}if(ackN>6)return;ackT=setTimeout(()=>{if(ackJest()||!tvOnline||!S?.g)return;if(ackV===S.v)ackN++;send()},ackCzas())}
let tvOk=0;
function tvPotw(m){clearTimeout(tvOk);tvOk=setTimeout(()=>{const x=m||S;chan?.send({type:'broadcast',event:'tvat',payload:{g:x?.g||null,v:x?.v||0,gt:x?.gt||0,q:1}})},60)}
function tvAt(t){
  if(!t)return;tvSeen=Date.now();if(t.kw)tvKw=t.kw;if(t.dz)tvDz=t.dz;if(t.mz&&String(t.mz)!==String(tvMz)){tvMz=t.mz;if(S?.menu)setTimeout(softDraw,0)}if(t.q){tvQ=true;if(t.g===S?.g&&t.v===S?.v&&!ackJest()&&!ackN)ackMs+=(Math.min(3000,Date.now()-lastSend)-ackMs)*.3}tvMa={g:t.g,v:t.v||0};if(ackJest())clearTimeout(ackT);const a=tvOnline,b=staleG;tvOnline=true;staleG=false;
  if(S?.g){if(t.g!==S.g&&(t.gt||0)>(S.gt||0))staleG=true;else if(t.g===S.g&&(t.v||0)>(S.v||0)){if(adopt())softDraw()}else if((t.g!==S.g||(t.v||0)<(S.v||0))&&Date.now()-lastSend>1500)send()}
  if(a!==tvOnline||b!==staleG)softDraw();
}
// odświeżenie w tle nie może zabrać klawiatury przy wpisywaniu imion
function softDraw(){if(mode==='pilot'&&root?.contains(document.activeElement)&&document.activeElement.matches('input')){const e=root.querySelector('.tvS');if(e)e.outerHTML=tvLabel();return}draw()}
const tvLabel=()=>chan&&tvOnline?'<span class="tvS on">● TV</span>':`<span class="tvS">○ TV ${chan?'czekam':'brak'}</span>`;
/* --- telefon prowadzącego nie gaśnie w trakcie gry --- */
let wkL=null,wkB=false;
async function stayOn(){
  const on=!document.hidden&&(mode==='tv'||mode==='pilot'&&!!S&&(!idleG()||!!S.test));// TV też: niektóre telewizory włączają w trakcie gry wygaszacz
  if(!on){if(wkL&&!document.hidden){wkL.release().catch(()=>{});wkL=null}return}
  if(wkL||wkB||!navigator.wakeLock)return;wkB=true;
  try{const w=wkL=await navigator.wakeLock.request('screen');w.addEventListener('release',()=>{if(wkL===w)wkL=null})}catch{}finally{wkB=false}
}
/* --- Cast (przycisk przesyłania na TV) --- */
let castReady=false,castMsg='',tvRep=null,tvMz=null,tvKw=null,tvDz=null; // tvMz: ile utworów w tle pamięta TV (pamiec.js)
const CAST_ERR={cancel:'Nie wybrano telewizora.',receiver_unavailable:'Telefon nie widzi telewizora, na którym można odpalić grę.',timeout:'Telewizor nie odpowiedział na czas.',session_error:'Telewizor odmówił uruchomienia gry.',channel_error:'Zerwane połączenie z telewizorem.',api_not_initialized:'Przesyłanie jeszcze się ładuje, spróbuj za chwilę.',extension_missing:'Ta przeglądarka nie obsługuje przesyłania.'};
async function castGo(){try{castMsg='Szukam telewizora…';draw();await cast.framework.CastContext.getInstance().requestSession();castMsg=''}catch(e){const c=String(e?.code||e||'');castMsg='✗ '+(CAST_ERR[c]||'Nie udało się połączyć.')+' (kod: '+c+')';console.error(e)}draw()}
function castInfo(){try{return{NO_DEVICES_AVAILABLE:'Nie widzę jeszcze telewizora w tym Wi-Fi',NOT_CONNECTED:'✓ Telewizor widoczny',CONNECTING:'Łączę…',CONNECTED:'✓ Połączono'}[cast.framework.CastContext.getInstance().getCastState()]||''}catch{return''}}
function castInit(){
  const id=window.ZQ_CONFIG?.castAppId;if(!id||window.ZQ_TV||castInit.done)return;castInit.done=true;
  window.__onGCastApiAvailable=ok=>{
    if(!ok)return;
    const cc=cast.framework.CastContext.getInstance();
    cc.setOptions({receiverApplicationId:id,autoJoinPolicy:chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED});
    const hello=()=>{const ss=cc.getCurrentSession();if(!ss)return;castMsg='';
      let code=chanCode||String(1000+Math.floor(Math.random()*9000));
      ss.sendMessage('urn:x-cast:zq',{code}).catch(e=>console.error(e));
      if(code!==chanCode)pilJoin(code);else{chan?.send({type:'broadcast',event:'ping',payload:{}});send()}
      setTimeout(()=>{ss.sendMessage('urn:x-cast:zq',{code}).catch(()=>{})},2500)};
    cc.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED,e=>{
      if(e.sessionState==='SESSION_STARTED'||e.sessionState==='SESSION_RESUMED')hello()});
    cc.addEventListener(cast.framework.CastContextEventType.CAST_STATE_CHANGED,()=>draw());
    castReady=true;draw();
  };
  const sc=document.createElement('script');sc.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';document.head.append(sc);
}
function pilMap(q){const G=window.ZQ_GEO;if(!G||!q?.geo||!cFlag(catOf(q.cat),'map'))return'';const [gx,gy]=G.xy(q.geo.lat,q.geo.lon);
  const pins=Object.entries(S?.pins||{}).map(([id,ll])=>{const p=pl(id);if(!p)return'';const [x,y]=G.xy(ll.lat,ll.lon);return `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${gx.toFixed(0)}" y2="${gy.toFixed(0)}" stroke="${esc(p.color)}" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="24" fill="${esc(p.color)}" stroke="#fff" stroke-width="5"/>`}).join('');
  return `<div class="pmap">${G.svg(pins+`<circle cx="${gx.toFixed(0)}" cy="${gy.toFixed(0)}" r="38" fill="#f5c542" stroke="#fff" stroke-width="7"/><text x="${gx.toFixed(0)}" y="${(gy+16).toFixed(0)}" text-anchor="middle" font-size="46">⭐</text>`)}</div>`}
/* --- łączenie telefon <-> TV (kanał z kodem) --- */
let tvBuf={q:null,pin:{},vote:{},guess:{}};
const numVal=a=>{const m=String(a||'').replace(/\s/g,'').match(/-?\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(',','.')):null};
// TV pamięta pinezki i głosy z telefonów i wysyła je ponownie, dopóki pilot ich nie ma (np. pilot był chwilę w tle)
function tvFlush(){if(mode!=='tv'||!chan||!S||S.phase!=='question'||tvBuf.q!==S.qId)return;
  for(const v of Object.values(tvBuf.pin)){const h=S.pins?.[v.from];if(!h||Math.abs(h.lat-v.lat)>1e-6||Math.abs(h.lon-v.lon)>1e-6)chan.send({type:'broadcast',event:'pin',payload:v})}
  for(const v of Object.values(tvBuf.vote)){if(S.votes?.[v.from]!==v.to)chan.send({type:'broadcast',event:'vote',payload:v})}for(const v of Object.values(tvBuf.guess||{})){if(S.guesses?.[v.from]!==v.v)chan.send({type:'broadcast',event:'guess',payload:v})}}
setInterval(tvFlush,2500);
// Zdjęcia i rysunki z telefonów żyją tylko w pamięci TV. Jak TV czegoś nie dostał, prosi telefon jeszcze raz; jak pilot przegapił, TV mu przypomina.
let shots={q:null,im:{}},tgBuf={q:null,gvote:{},words:{}};
function shotUrl(d){const m=/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(d||'');if(!m||m[2].length>400000)return null;try{const b=atob(m[2]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return URL.createObjectURL(new Blob([a],{type:m[1]}))}catch{return null}}
setInterval(()=>{if(mode!=='tv'||!chan||!S?.qId||!['question','answer'].includes(S.phase))return;const k=tgK(qOf(S.qId)),say=(event,payload)=>chan.send({type:'broadcast',event,payload});if(!k)return;const T=S.tg||{},im=shots.q===S.qId?shots.im:{};
  if(tgGal(k)){const miss=(T.ord||Object.keys(T.sent||{})).filter(p=>!im[p]);if(miss.length)say('shotget',{q:S.qId,ids:miss});
    if(S.phase==='question'&&T.st!=='vote')for(const p of Object.keys(im))if(!T.sent?.[p])say('shotok',{q:S.qId,from:p})}
  if(S.phase!=='question'||tgBuf.q!==S.qId)return;
  if(T.st==='vote')for(const v of Object.values(tgBuf.gvote))if(T.votes?.[v.from]!==v.to)say('gvote',v);
  if(k==='tele'&&T.b)for(const v of Object.values(tgBuf.words))if(!T.words?.[v.from])say('words',v)},2500);
document.addEventListener('visibilitychange',()=>{if(document.hidden||mode!=='pilot')return;stayOn();if(tvSeen)tvSeen=Date.now();if(adopt())softDraw();if(!chanCode||!ZQ.sb)return;if(!chan||chan.state!=='joined')pilJoin(chanCode);else send()});
function pilJoin(code){
  code=String(code).replace(/\D/g,'').slice(0,4);if(code.length!==4)return toast('Kod ma 4 cyfry');
  if(chan){ZQ.sb.removeChannel(chan);chan=null}
  chanCode=code;tvOnline=false;tvSeen=0;localStorage.setItem('zq-code',code);
  chan=ZQ.sb.channel('zq-'+code,{config:{broadcast:{self:false,ack:false}}});
  chan.on('broadcast',{event:'hello'},()=>{tvOnline=true;send();sendPics();draw();namesSend(true)});
  chan.on('broadcast',{event:'pic'},({payload:v})=>{if(savePic(v?.name,v?.img))draw()});
  chan.on('broadcast',{event:'vhello'},()=>send());
  chan.on('broadcast',{event:'tvat'},({payload:t})=>tvAt(t));
  chan.on('broadcast',{event:'sk'},({payload:v})=>{if(S?.sk&&v?.run===S.sk.run&&!S.sk.T&&v.T>0)act(n=>{n.sk.T=+v.T;n.sk.t1=Date.now()})});
  chan.on('broadcast',{event:'tstrep'},({payload:v})=>window.ZQ_TEST?.odbierz(v));
  chan.on('broadcast',{event:'tvrep'},({payload:r})=>{tvRep=r&&r.why!=='ok'?r:null;draw()});
  chan.on('broadcast',{event:'pin'},({payload:v})=>{if(!S||S.phase!=='question'||!v?.from||!S.players?.some(p=>p.id===v.from)||!(isFinite(v.lat)&&isFinite(v.lon))||!cFlag(catOf(qOf(S.qId)?.cat),'map'))return;act(n=>{n.pins={...(n.pins||{}),[v.from]:{lat:+v.lat,lon:+v.lon}}})});
  chan.on('broadcast',{event:'guess'},({payload:v})=>{if(!S||S.phase!=='question'||!v?.from||!S.players?.some(p=>p.id===v.from)||!isFinite(v.v)||!cFlag(catOf(qOf(S.qId)?.cat),'num'))return;if(S.guesses?.[v.from]===v.v)return;act(n=>{n.guesses={...(n.guesses||{}),[v.from]:+v.v}})});
  chan.on('broadcast',{event:'vote'},({payload:v})=>{if(!S||S.phase!=='question'||!v?.from||!S.players?.some(p=>p.id===v.to)||!cFlag(catOf(qOf(S.qId)?.cat),'vote'))return;if(S.votes?.[v.from]===v.to)return;act(n=>{n.votes={...(n.votes||{}),[v.from]:v.to}})});
  chan.on('broadcast',{event:'shot'},({payload:v})=>tgShot(v));chan.on('broadcast',{event:'shotok'},({payload:v})=>tgShot(v));
  chan.on('broadcast',{event:'gvote'},({payload:v})=>tgVote(v));chan.on('broadcast',{event:'words'},({payload:v})=>tgWords(v));chan.on('broadcast',{event:'spyseen'},({payload:v})=>spySeen(v));chan.on('broadcast',{event:'g5'},({payload:v})=>g5In(v));
  chan.subscribe(st=>{if(st==='SUBSCRIBED'){chan.send({type:'broadcast',event:'ping',payload:{}});send()}draw()});
}
/* --- miny, rysunki i telepatia: pilot zbiera, kto już wysłał; same zdjęcia trzyma TV --- */
const tgQ=(v,ok)=>S&&S.phase==='question'&&v?.from&&v.q===S.qId&&ok(tgK(qOf(S.qId)))&&S.players?.some(p=>p.id===v.from);
function tgShot(v){if(!tgQ(v,tgGal)||S.tg?.st==='vote'||S.tg?.sent?.[v.from])return;act(n=>{n.tg={...(n.tg||{}),sent:{...(n.tg?.sent||{}),[v.from]:1}}})}
function tgVote(v){if(!tgQ(v,tgGal)||S.tg?.st!=='vote'||v.from===v.to||!S.tg.ord.includes(v.to)||S.tg.votes?.[v.from]===v.to)return;act(n=>{n.tg.votes={...(n.tg.votes||{}),[v.from]:v.to}})}
// V1.201: Telepatia ma 5 słów (pomysł Adriana). Tyle samo pól jest w vote.html.
const TELE_N=5;
const tgPair=()=>S?.tg?.b?[S.current,S.tg.b]:[];
// Telepatia, Gra na P i Zakazane słowa: ta sama para nie gra dwa razy z rzędu (V1.203). lastPair zapisuje się przy wyniku, więc cofnięcie wyniku też ją cofa
const PAIRK=['tele','gp','tabu'],pairKey=(a,b)=>[a,b].sort().join('|');
const pairBan=id=>!!S?.lastPair&&S.players.length>2&&S.lastPair===pairKey(S.current,id);
const pairOut=()=>S.players.find(p=>p.id!==S.current&&pairBan(p.id));
const pairPick=()=>`<div class="pick">${S.players.filter(p=>p.id!==S.current).map(p=>{const x=pairBan(p.id);return `<button type="button" data-tgwith="${esc(p.id)}" style="--c:${esc(p.color)}${x?';opacity:.4':''}">${esc(p.name)}${x?' <small>ta para grała ostatnio</small>':''}</button>`}).join('')}</div>`;
// Trafienie w punkt w Zgadnij liczbę, Gdzie to jest? i Stoperze: 1 pkt więcej niż za najbliżej
const EXACT={num:0,map:10,stoper:.1},exPts=(k,d,v)=>d<=EXACT[k]?v+1:v;
function tgWords(v){if(!tgQ(v,k=>k==='tele')||!tgPair().includes(v.from)||!Array.isArray(v.w)||S.tg.words?.[v.from])return;
  const w=Array.from({length:TELE_N},(_,i)=>String(v.w[i]||'').trim().slice(0,40));act(n=>{const T=n.tg;T.words={...(T.words||{}),[v.from]:w};const [a,b]=[T.words[n.current],T.words[T.b]];if(a&&b)T.m=tgMatch(a,b)})}
// To samo słowo mimo wielkości liter, ogonków, literówki albo innej końcówki. Prowadzący i tak może poprawić ręcznie.
const tgNorm=x=>String(x||'').toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[^a-z0-9]/g,'');
function tgSame(a,b){a=tgNorm(a);b=tgNorm(b);if(!a||!b)return false;if(a===b)return true;const m=Math.min(a.length,b.length),d=Math.abs(a.length-b.length);if(m<4)return false;
  let k=0;while(k<m&&a[k]===b[k])k++;if(d<=3&&k>=Math.max(4,m-2)&&m-k<=2)return true;
  if(d>1||m<5&&!d)return false;let i=k,x=a.length-1,y=b.length-1;while(x>=i&&y>=i&&a[x]===b[y]){x--;y--}return x-i<=0&&y-i<=0}
// Hasło z kilku wyrazów: „ogorek kiszony” to „ogórki kiszone”, a „tort” to „tort weselny” (V1.201)
function tgPart(a,b){const W=x=>String(x||'').split(/[\s,.\/-]+/).filter(w=>tgNorm(w).length>2);let A=W(a),B=W(b);if(!A.length||!B.length)return false;if(A.length>B.length)[A,B]=[B,A];return A.every(x=>B.some(y=>tgNorm(x)===tgNorm(y)||tgSame(x,y)))}
function tgMatch(A,B){const u=new Set(),m=A.map(()=>-1);for(const f of [(a,b)=>tgNorm(a)&&tgNorm(a)===tgNorm(b),tgSame,tgPart])A.forEach((a,i)=>{if(m[i]>=0)return;const j=B.findIndex((b,j)=>!u.has(j)&&f(a,b));if(j>=0){m[i]=j;u.add(j)}});return m}
function preIds(cur){
  const used=new Set(S?.used||[]),ids=[];
  if(cur?.answerImageId)ids.push(cur.answerImageId);
  const nq=S?.phase==='desc'&&qOf(S.nq);if(nq?.imageId)ids.push(nq.imageId);if(nq&&tgK(nq)==='podaj')ids.push(...podO(nq)?.im||[]);
  for(const c of cats){if(cFlag(c,'random'))continue;const nx=qs.filter(q=>q.cat===c.id&&!used.has(q.id)&&qOK(q)).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0))[0];if(nx?.imageId)ids.push(nx.imageId)}
  return ids.slice(0,40);
}
const CR=(p,to)=>[new RegExp('(?<![\\p{L}])'+p+'(?![\\p{L}])','giu'),to],L='\\p{L}*';
const CENS=[CR('s?kurw'+L,'kurczę'),CR('pierdoleni[ea]','ściema'),CR('(?:wy|s|za|po|od|roz|przy|na)?pierd'+L,'kurczę'),CR('zajeb'+L,'super'),CR('zjeban'+L,'zakręcony'),CR('zjeb(?:ów|y|ami|om|ach)','gamoni'),CR('zjeb'+L,'gamoń'),CR('pojeb'+L,'szalony'),CR(L+'jeb'+L,'***'),CR(L+'chuj'+L,'***'),CR('pizd'+L,'***'),CR('dup(a|y|ie|ę|ą|ach|om)','pup$1'),CR('dup(?:ek|ka|ki|kiem|ku|ków)','gamoń'),CR('sra(?:ć|m|sz|ł|ła|li|ją|nie)?','***'),CR('cip'+L,'***'),CR('suk(?:a|i|o)','***'),CR('po pijaku','na wesoło'),CR('kielon'+L,'soczek')];
const clean=t=>typeof t==='string'?CENS.reduce((a,[re,to])=>a.replace(re,(m,g)=>{const x=to.replace('$1',typeof g==='string'?g:'');return m[0]!==m[0].toLowerCase()?x[0].toUpperCase()+x.slice(1):x}),t):t;
// ikonka kategorii: własna z edytora albo dobrana automatycznie
function catIcon(c){if(!c)return'';if(c.icon)return c.icon;const p=catOf(c.parent);
  const f=k=>cFlag(c,k);if(f('map'))return'🗺️';if(f('vote'))return'🗳️';if(f('num'))return'🔢';if(f('auc'))return'💰';if(f('bomb'))return'💣';if(f('draw'))return'✏️';if(f('mina'))return'😜';if(f('rys'))return'🎨';if(f('tele'))return'🧠';if(f('tylem'))return'🙈';if(f('szp'))return'🕵️';if(f('gp'))return'🅿️';if(f('ank'))return'📊';if(f('znik'))return'👀';if(f('wiem'))return'⚖️';if(f('nitka'))return'🧶';if(f('malarz'))return'🖌️';if(f('skala'))return'🧭';if(f('tabu'))return'🤐';if(f('kolej'))return'🔀';if(f('globus'))return'🌍';if(f('stoper'))return'⏱️';if(f('pole'))return'💥';if(f('gluchy'))return'📞';if(f('zkola'))return'🔤';if(f('czarna'))return'🕯️';if(f('cialo'))return'🦴';if(f('dom'))return'🏠';if(f('buzia'))return'💄';if(f('podaj'))return'🔨';if(f('fin'))return'👑';if(f('duel'))return'⚔️';if(f('lyrics'))return'🎤';if(f('rev'))return'🔄';if(f('trzy'))return'🧩';if(f('faces'))return'🤪';if(f('quote'))return'💬';
  const n=(c.name+' '+(p?.name||'')).toLowerCase();
  const R=[[/piłk|futbol|klub|mecz/,'⚽'],[/muz|piosen|melod|ucho/,'🎵'],[/emoji/,'😀'],[/film|kino|serial/,'🎬'],[/herb|staroc/,'🛡️'],[/focus|zdj|foto/,'📸'],[/cytat|wielcy/,'💬'],[/geograf|mapa|miast/,'🌍'],[/jedzen|kuchn/,'🍔'],[/gr[ay]|gier/,'🎮'],[/my|nas|ekip/,'🍻']];
  for(const [re,ic] of R)if(re.test(n))return ic;
  const ids=new Set([c.id,...cats.filter(x=>x.parent===c.id).map(x=>x.id)]),Q=qs.filter(q=>ids.has(q.cat));
  if(Q.some(q=>q.audioId))return'🎵';if(Q.some(q=>q.videoId))return'🎬';if(Q.some(q=>q.imageId))return'🖼️';return'❓'}
const ALLPLAY=c=>['auc','num','map','vote','bomb','mina','rys','szp','ank','malarz','skala','globus','stoper','gluchy','zkola','czarna','cialo','dom','buzia'].some(k=>cFlag(c,k));
const revIdOf=q=>q.revClip&&q.revClip.a===q.audioId&&q.revClip.from===(+q.audioStart||0)?q.revClip.id:null;
// zdjęcia do pułapki wybrane dla tego quizu
// (quiz testowy bierze tylko 6, żeby nie zużywać limitu)
const viewTpp=()=>S?.test?(bgMus?.trapPics||[]).slice(0,6):(bgMus?.trapPics||[]).filter(id=>{const z=bgMus?.trapPicQ?.[id];return !z||z.includes(S?.quiz?.id)});
function viewFor(){
  const q=qOf(S?.qId);let vq=null;
  if(q){vq={preAI:q.answerImageId||null,preAV:(q.ansVideoId||(q.audioVideo?q.audioId:null))||null,preAVs:q.ansVideoId?(+q.ansVideoStart||0):(+q.audioAnsStart||0),id:q.id,cat:q.cat,text:q.text,imageId:q.imageId||null,audioId:q.audioId||null,audioRev:!!(q.audioRev||cFlag(catOf(q.cat),'rev')),revId:revIdOf(q),hint:(S.hints?.txt||S.phase==='answer')?(q.hint||''):'',audioStart:+q.audioStart||0,audioAnsStart:+q.audioAnsStart||0,cytEnd:+q.audioCytEnd||0,lyr:!!cFlag(catOf(q.cat),'lyrics'),videoId:q.videoId||null,videoStart:+q.videoStart||0,videoStop:+q.videoStop||0,zoom:q.zoom||null,points:q.points};if(S.phase==='answer'){vq.ytId=q.ytId||null;vq.ansVideoId=q.ansVideoId||(q.audioVideo?q.audioId:null);vq.ansVideoStart=q.ansVideoId?(+q.ansVideoStart||0):(+q.audioAnsStart||0);vq.ytStart=+q.ytStart||0;vq.answer=q.answer;vq.answerImageId=q.answerImageId||null;vq.geo=q.geo||null}}
  const O=q&&optsOf(q);if(O){vq.opts=fam()?O.L.map(clean):O.L;if(S.phase==='answer'){vq.optOk=O.ok;if(q.cat==='zq-prawda')vq.why=q.note||''}}
  if(fam()&&vq)for(const k of ['text','answer','note','hint','why'])if(vq[k])vq[k]=clean(vq[k]);
  if(vq&&tgK(q)==='szp')vq.loc=fam()?clean(q.answer||''):q.answer||'';
  const c4=tgK(q);if(vq&&isC4(c4))Object.assign(vq,c4View(q,c4));if(vq&&isG5(c4))Object.assign(vq,g5View(q,c4));
  const R3=vq&&triOf(q);if(R3)vq.tri=R3.map((t,i)=>S.phase==='answer'||S.tg?.ok?.includes(i)?fam()?clean(t):t:'');
  const famC=c=>fam()?{...c,name:clean(c.famName||c.name),desc:clean(c.famDesc||c.desc||''),def:clean(c.def||'')}:c;
  // opis kategorii: TV dostaje samo adres dźwięku następnej piosenki od tyłu, żeby odwrócić ją przed pytaniem
  const nq=S?.phase==='desc'&&qOf(S.nq),nx=nq?.audioId&&(nq.audioRev||cFlag(catOf(nq.cat),'rev'))?{audioId:nq.audioId,revId:revIdOf(nq),audioStart:+nq.audioStart||0}:null;
  return{nx,fin:finView(),cats:cats.map(famC).map(c=>({icon:catIcon(cats.find(x=>x.id===c.id)||c),all:ALLPLAY(c),duel:cFlag(c,'duel'),auc:cFlag(c,'auc'),bomb:cFlag(c,'bomb'),draw:cFlag(c,'draw'),...Object.fromEntries(TGK.filter(k=>cFlag(c,k)).map(k=>[k,true])),lyrics:cFlag(c,'lyrics'),rev:cFlag(c,'rev'),vote:cFlag(c,'vote'),num:cFlag(c,'num'),map:cFlag(c,'map'),id:c.id,name:c.name,color:c.color,parent:c.parent||'',desc:c.desc||'',def:c.def||'',quote:!!c.quote,faces:!!c.faces,trzy:!!cFlag(c,'trzy'),zoom:!!c.zoom,kind:qs.some(q=>q.cat===c.id&&q.videoId)?'video':qs.some(q=>q.cat===c.id&&q.audioId)?'music':''})),q:vq,avail:playable().map(x=>({id:x.c.id,n:x.n})),pre:S?.test?[]:preIds(q),bg:bgMus?(bgMus.list||(bgMus.id?[{id:bgMus.id}]:[])).map(x=>x.id).filter(Boolean):[],bgn:bgMus?(bgMus.list||(bgMus.id?[bgMus]:[])).filter(x=>x?.id).map(x=>x.name||''):[],bgv:bgMus?.vol??.3,trs:bgMus?.trap?.id||null,rez:bgMus?.rez?.id||null,tpp:viewTpp(),tpf:bgMus?.trapFocus||{},tpfit:bgMus?.trapFit||{},tpar:bgMus?.trapAR||{},wh:bgMus?.wheel?.id||null};
}
// Podgląd menu kategorii w edytorze liczy się tym samym kodem co w prawdziwej grze
window.ZQ_PV=(C,Q,quiz,o)=>{const k=[cats,qs,S,mode];cats=C;qs=Q;S={...o,quiz,used:[]};mode='pilot';try{return{...viewFor(),pre:[],bg:[],bgn:[]}}finally{[cats,qs,S,mode]=k}};
function sendPics(){if(!chan||!S?.players)return;S.players.forEach((p,i)=>{const u=picOf(p);if(u)setTimeout(()=>chan?.send({type:'broadcast',event:'pic',payload:{name:p.name,img:u}}),150*i)})}
function send(){
  if(!S)return;try{localStorage.setItem('zq-state',JSON.stringify(S))}catch{}
  if(!chan)return;lastSend=Date.now();
  // głuchy telefon: rysunki i hasła zostają na pilocie, TV i telefony dostają w view tylko to, co teraz potrzebne
  const {W,wd,...tg}=S.tg||{},{fin,...st}=S;
  chan.send({type:'broadcast',event:'state',payload:{...st,...(W?{tg}:{}),now:Date.now(),view:viewFor()}}).catch?.(e=>console.error(e));ackGo();
}
function tvConnect(forced){
  if(forced){localStorage.setItem('zq-tvcode',forced);if(chan){ZQ.sb.removeChannel(chan);chan=null}}
  let code=localStorage.getItem('zq-tvcode');
  if(!code){code=String(1000+Math.floor(Math.random()*9000));localStorage.setItem('zq-tvcode',code)}
  chanCode=code;tvRender();setTimeout(qrSVG,1500);
  if(!ZQ.sb){return}
  chan=ZQ.sb.channel('zq-'+code,{config:{broadcast:{self:false}}});
  chan.on('broadcast',{event:'state'},({payload})=>{if(payload&&payload.g){tvOnline=true;sylAt(payload.now);
    const go=()=>{const was=S;take(payload);window.ZQ_TEST?.stan(S);if(S!==was)stAt=Date.now();tvPotw();sylTv();for(const k in g5Buf)if(g5Got(g5Buf[k].v))delete g5Buf[k]};
    if(window.ZQ_W5?.napiecie&&window.ZQ_5?.trzymaj(S,payload,go,napi(payload)))return tvPotw(payload);go()}});
  chan.on('broadcast',{event:'pic'},({payload:v})=>{if(v?.skip&&pkey(v.name)){SKIP[pkey(v.name)]=1;try{localStorage.setItem('zq-skip',JSON.stringify(SKIP))}catch{}picArrived();return}if(savePic(v?.name,v?.img)){delete SKIP[pkey(v.name)];picArrived()}});
  chan.on('broadcast',{event:'pin'},({payload:v})=>{if(!v?.from||S?.phase!=='question')return;if(tvBuf.q!==S.qId)tvBuf={q:S.qId,pin:{},vote:{},guess:{}};tvBuf.pin[v.from]=v});
  chan.on('broadcast',{event:'draw'},({payload:v})=>{if(!v||!S||v.q!==S.qId)return;if(drawS.q!==S.qId)drawS={q:S.qId,st:[]};if(v.clear){drawS.st=[];drawAll();return}const p=v.p||[];if(!p.length)return;const s={c:v.c,w:v.w,p};drawS.st.push(s);const cv=$('#dcv');if(cv){cv.dataset.d=1;drawSeg(cv,s,0)}});
  chan.on('broadcast',{event:'guess'},({payload:v})=>{if(!v?.from||S?.phase!=='question')return;if(tvBuf.q!==S.qId)tvBuf={q:S.qId,pin:{},vote:{},guess:{}};tvBuf.guess[v.from]=v});
  chan.on('broadcast',{event:'vote'},({payload:v})=>{if(!v?.from||S?.phase!=='question')return;if(tvBuf.q!==S.qId)tvBuf={q:S.qId,pin:{},vote:{},guess:{}};tvBuf.vote[v.from]=v});
  chan.on('broadcast',{event:'shot'},({payload:v})=>{const u=v?.from&&v.q&&shotUrl(v.img);if(!u)return;if(shots.q!==v.q){Object.values(shots.im).forEach(x=>URL.revokeObjectURL(x));shots.q=v.q;shots.im={}}if(shots.im[v.from])return URL.revokeObjectURL(u);shots.im[v.from]=u;if(S?.qId===v.q&&S.tg?.st)tvGame()});
  for(const ev of ['gvote','words'])chan.on('broadcast',{event:ev},({payload:v})=>{if(!v?.from||S?.phase!=='question'||v.q!==S.qId)return;if(tgBuf.q!==S.qId)tgBuf={q:S.qId,gvote:{},words:{}};tgBuf[ev][v.from]=v});
  chan.on('broadcast',{event:'g5'},({payload:v})=>{if(v?.from&&v.k&&(v.q==='fin'||v.q===S?.qId)&&!g5Got(v))g5Buf[v.k+v.from]={v,n:0}});
  chan.on('broadcast',{event:'bgNext'},({payload})=>window.__bgNext?.(payload?.d||1));
  chan.on('broadcast',{event:'slide'},({payload})=>{if(S?.phase==='intro')window.__slGo?.(payload?.d||1)});
  chan.on('broadcast',{event:'announce'},({payload:v})=>{if(mode==='tv')v?.z==='film'&&window.ZQ_ZWI?tvZwi():tvAnnounce()});
  chan.on('broadcast',{event:'names'},({payload:v})=>{if(mode==='tv'&&Array.isArray(v?.n)&&(S?.phase||'setup')==='setup'){if(!tvOnline){tvOnline=true;tvRender()}setNamesShow(v.n.slice(0,20).map(x=>String(x||'').trim().slice(0,40)),true)}});
  chan.on('broadcast',{event:'picsClear'},()=>{PICS={};SKIP={};try{localStorage.removeItem('zq-pics');localStorage.removeItem('zq-skip')}catch{}tvPhaseKey='';tvRender()});
  chan.on('broadcast',{event:'vhello'},()=>{if(S&&S.g)setTimeout(()=>{const old=x=>x?.age!=null?{...x,age:x.age+Date.now()-stAt}:x,w=S.view;chan?.send({type:'broadcast',event:'state',payload:w?{...S,view:{...w,q:old(w.q),fin:old(w.fin)}}:S})},300)});
  chan.on('broadcast',{event:'ping'},()=>{tvOnline=true;tvRender();chan.send({type:'broadcast',event:'hello',payload:{}})});
  chan.subscribe(st=>{if(st==='SUBSCRIBED')chan.send({type:'broadcast',event:'hello',payload:{}})});
}
function draw(){if(mode==='tv')tvRender();else if(mode==='pilot')pilRender()}
window.addEventListener('hashchange',mount);

/* ---------------- state writes (pilot) ---------------- */
function act(fn){
  const was=S,n=JSON.parse(JSON.stringify(S||{}));fn(n);n.v=(S?.v||0)+1;
  if(was?.phase==='question'&&n.phase==='answer'){UNDO={g:n.g,q:n.qId,s:was,after:Object.fromEntries(n.players.map(p=>[p.id,p.score]))};try{localStorage.setItem('zq-undo',JSON.stringify(UNDO))}catch{}}
  if(was?.phase==='question'&&n.phase==='answer'&&was.tg?.b&&PAIRK.includes(tgK(qOf(was.qId))))n.lastPair=pairKey(was.current,was.tg.b);
  skrLog(was,n);
  S=n;stayOn();pilRender();send();
}
/* ---------------- skrót wieczoru (skrot.js) ---------------- */
// Przez całą grę pilot notuje: ile było pytań, największą pomyłkę w liczbach i kto kiedy prowadził. „Cofnij wynik” cofa też te notatki
function skrLog(was,n){
  if(!n.players)return;
  const q=qOf(n.qId);
  if(n.phase==='question'&&(was?.phase!=='question'||was.qId!==n.qId))n.tq=Date.now();
  // kto ile razy kręcił kołem kar
  if(n.pen?.id&&n.pen.id!==was?.pen?.id){const p=n.players.find(x=>x.id===n.pen.p);if(p){const t=p.st||(p.st={ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0});t.kar=(t.kar||0)+1}}
  if(was?.phase==='question'&&n.phase==='answer'){n.np=(n.np||0)+1;
    // zwykłe pytania dla jednej osoby: dobre i złe w każdej kategorii oraz najdłuższe myślenie (powyżej 6 minut to raczej przerwa)
    if(q&&(n.last==='ok'||n.last==='bad')&&!grupowa(q)){const ok=n.last==='ok',k={ok:0,bad:0,...n.kt?.[q.cat]},ms=Date.now()-(n.tq||0);k[n.last]++;n.kt={...n.kt,[q.cat]:k};
      if(!q.audioId&&!q.videoId&&!q.zoom&&ms>=35e3&&ms<36e4&&ms>(n.my?.ms||0))n.my={p:n.current,q:n.qId,ms,ok}}
    const r=n.numRes?.at(-1),v=r?numVal(qOf(n.qId)?.answer):null;
    if(v!=null&&Math.abs(r.g)<1e9){const k=Math.abs(Math.log10((Math.abs(r.g)+1)/(Math.abs(v)+1)));if(k>.2&&k>(n.wt?.k||0))n.wt={p:r.p,q:n.qId,dal:r.g,ma:v,k:+k.toFixed(3)}}}
  const [a,b]=[...n.players].sort((x,y)=>y.score-x.score),l=a&&a.score>0&&a.score>(b?.score??-1e9)?a.id:null;
  if(l&&l!==n.lid?.at(-1))n.lid=[...(n.lid||[]),l].slice(-40)}
let skrF=true,skT=0;try{skrF=localStorage.getItem('zq-skr')!=='0'}catch{}
// Skrót leci raz: drugi raz dopiero, gdy od poprzedniego było nowe pytanie. TV odsyła, ile film potrwa; gdy milczy, gra idzie dalej sama
// Po ostatniej rundzie prowadzący ma przycisk zawsze (reczny), też po kilku pytaniach i drugi raz na życzenie
function skrGo(win,reczny){
  if(S.sk||!reczny&&!skrBedzie())return false;
  const P=S.players,st=p=>p.st||{},naj=k=>{const p=P.reduce((a,p)=>(st(p)[k]||0)>(st(a)[k]||0)?p:a,P[0]);return{p:p.id,ile:st(p)[k]||0}},w=S.wt&&qOf(S.wt.q),czy=t=>fam()?clean(t):t,my=S.my&&qOf(S.my.q),
    kt=Object.entries(S.kt||{}).map(([id,x])=>({c:catOf(id),...x})).filter(x=>x.c&&x.ok+x.bad>2&&x.bad>x.ok).sort((a,b)=>a.ok/(a.ok+a.bad)-b.ok/(b.ok+b.bad)||b.bad-a.bad)[0];
  const D={pytan:(S.np||0)+(S.fin?.used?.length||0),dobrych:P.reduce((a,p)=>a+(st(p).ok||0),0),pudel:P.reduce((a,p)=>a+(st(p).bad||0),0),pulapek:(S.trapDone||[]).length,minut:Math.round((Date.now()-(S.t0||S.gt||Date.now()))/6e4),seria:naj('best'),magnes:naj('trap'),kary:naj('kar'),korona:S.lid||[],win:win||S.fin?.win||null,wtopa:w?{p:S.wt.p,pyt:czy(w.text),dal:S.wt.dal,ma:S.wt.ma}:null,
    mysl:my?.text?{p:S.my.p,pyt:czy(my.text),s:Math.round(S.my.ms/1000),ok:S.my.ok}:null,kat:kt?{n:czy(kt.c.name),i:catIcon(kt.c),ok:kt.ok,bad:kt.bad}:null};
  act(n=>{if(win)finWin(n,win);n.menu=false;n.sk={run:uid(),t0:Date.now(),D}});return true}
function skrTim(){clearTimeout(skT);const k=S?.sk;if(k)skT=setTimeout(skrKoniec,Math.max(0,(k.T?k.t1+k.T-600:k.t0+7000)-Date.now()))}
function skrKoniec(){clearTimeout(skT);if(!S?.sk)return;act(n=>{n.sk=null;n.skNp=n.np||0;penAdd(n);n.pen=null;n.penDue=null;n.phase='end'})}
const skrBylo=()=>S.skNp===(S.np||0),skrBedzie=()=>skrF&&!!S.np&&!skrBylo();
// „Cofnij wynik”: stan sprzed kliknięcia Dobrze/Źle
let UNDO=null;try{UNDO=JSON.parse(localStorage.getItem('zq-undo')||'null')}catch{}
const canUndo=()=>S?.phase==='answer'&&!!UNDO&&UNDO.g===S.g&&UNDO.q===S.qId;
function undoRes(){
  const U=UNDO;clearTimeout(penT);UNDO=null;
  act(n=>{const cur=Object.fromEntries(n.players.map(p=>[p.id,p.score])),P=n.pen,look={gfx:n.gfx,lite:n.lite,gt:n.gt,syl:n.syl};
    for(const k of Object.keys(n))delete n[k];Object.assign(n,JSON.parse(JSON.stringify(U.s)),look);
    // punkty poprawione ręcznie już po wyniku zostają, punkty z koła kary znikają razem z karą
    for(const p of n.players)if(U.after[p.id]!=null&&cur[p.id]!=null)p.score+=cur[p.id]-U.after[p.id]-(P?.done&&P.p===p.id?P.d:0);
    n.menu=false;n.fx=null;n.re=uid();if(n.duel)n.duel.tid=null;if(n.auc?.run)n.auc.run=uid();if(n.drawT)n.drawT=uid();if(n.lek)n.lek.all=true;if(n.tg?.w){const {u=[]}=n.tg,p=u.pop();if(p)n.tg={...p,u}}});
}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2200)}

/* ---------------- SYLWESTER ---------------- */
// S.syl={z:północ, p:koniec próby, rok}. Czasy są z telefonu prowadzącego, bo zegar TV może się spóźniać albo spieszyć.
let sylL=[],sylI=0,sylD=0;
const SYLP=15000,SYLT=26000;
// różnica zegarów telefonu i TV: z ostatnich wiadomości bierzemy tę, która doszła najszybciej
const sylAt=t=>{if(t>0){sylL.push(t-Date.now());if(sylL.length>8)sylL.shift()}};
const sylCele=(Y=S)=>[Y?.syl?.z,Y?.syl?.p].filter(t=>t>0).sort((a,b)=>a-b);
// TV pamięta zegar u siebie: po odświeżeniu odlicza sam, nawet gdy telefon prowadzącego śpi
let sylM=null;try{sylM=JSON.parse(localStorage.getItem('zq-tvsyl')||'null')}catch{}
function sylPam(off){
  const M=sylCele().some(t=>t-Date.now()-off>-SYLT)?{syl:S.syl,off:Math.round(off/500)*500,players:(S.players||[]).map(p=>({id:p.id,name:p.name,color:p.color}))}:null,a=JSON.stringify(M),b=JSON.stringify(sylM);
  if(a===b)return;sylM=M;try{M?localStorage.setItem('zq-tvsyl',a):localStorage.removeItem('zq-tvsyl')}catch{}
}
function sylTv(){
  const K=window.ZQ_SYL;if(mode!=='tv'||!K)return;
  const off=sylL.length?Math.max(...sylL):sylM?.off||0,now=Date.now()+off;if(S)sylPam(off);
  const Y=S||sylM,L=sylCele(Y);
  if(sylD&&!L.includes(sylD)){sylD=0;K.stop();duckUntil=0;tvBg();document.querySelectorAll('[data-sym]').forEach(e=>{e.muted=false;delete e.dataset.sym})}
  const t=L.find(x=>x-now>-SYLT-1500),left=t-now;
  // zegar stoi w rogu przy punktach, więc pasek z punktami trzeba wtedy ułożyć jeszcze raz
  const zeg=t=>{const b=document.body.classList,j=b.contains('syOn');K.zegar(t);b.toggle('syFn',S?.phase==='final');if(j!==b.contains('syOn'))tvScore()};
  if(!t){zeg(0);clearInterval(sylI);sylI=0;if(!S)sylM=null;return}
  if(!sylI)sylI=setInterval(sylTv,250);
  if(left>SYLP){K.grzej();return zeg(t-off)}
  zeg(0);if(sylD===t||left<-9000)return;sylD=t;
  duckUntil=Date.now()+left+SYLT;tvBg();document.querySelectorAll('video,audio').forEach(e=>{if(!e.muted&&!e.paused){e.muted=true;e.dataset.sym=1}});
  K.odlicz({zostalo:Math.max(0,left/1000),rok:Y.syl.rok,twarze:(Y.players||[]).map(p=>({html:faceHTML(p),imie:p.name})),sfx,trwa:SYLT/1000,lekko:gfxOf()==='lite',koniec(){duckUntil=0;tvBg();document.querySelectorAll('[data-sym]').forEach(e=>{e.muted=false;delete e.dataset.sym})}});
}
// pilot: od 27 do 31 grudnia w Menu jest ramka „Sylwester”, a sam zegar do północy włącza się 31 grudnia
const sylPn=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()};
const sylTrwa=()=>sylCele().some(t=>t-Date.now()<SYLP+6000&&t-Date.now()>-SYLT);
function sylBox(B){
  const d=new Date(),M=d.getMonth(),D=d.getDate();const trwa=sylTrwa();if(!trwa&&!(M===11&&D>=27))return'';
  const on=S.syl?.z>Date.now(),dz=M===11&&D===31;
  return `<div class="box"><div class="lab">🎆 Sylwester</div><div class="act">${trwa?B('sylX','✕ Przerwij odliczanie','bad'):`${dz?B('sylZ',on?'✓ Zegar do północy działa<small>kliknij, żeby go wyłączyć</small>':'🕛 Włącz zegar do północy',on?'ok':''):''}${B('sylP','🎆 Odliczanie na próbę<small>20 sekund i fajerwerki</small>','alt')}`}</div><div class="note">${trwa?'Leci na TV. Gra czeka pod spodem.':dz?(on?'Zegar jest w rogu TV. O północy odliczanie i fajerwerki włączą się same. Tuż przed północą nie zaczynaj nowego pytania.':'Po włączeniu w rogu TV pokaże się zegar, a o północy same ruszą odliczanie i fajerwerki.'):'Zegar do północy włączysz tutaj 31 grudnia. Dziś możesz zrobić próbę.'}</div></div>`;
}
function sylClk(a){
  const now=Date.now(),rok=new Date(now+7*864e5).getFullYear(),z=S.syl?.z>now?S.syl.z:0;let Y;
  if(a==='sylZ')Y={z:z?0:sylPn(),rok};
  else if(a==='sylP'){if(z&&z-now<90000)return toast('Zaraz północ, odliczanie ruszy samo');Y={z,p:now+20000,rok}}
  else Y={z:sylTrwa()&&z&&z-now<SYLP+6000?0:z,rok};
  act(n=>{n.syl=Y.z||Y.p?Y:null});clearTimeout(window.__sylT);if(Y.p)window.__sylT=setTimeout(softDraw,20000+SYLT+300);
}

/* ---------------- PILOT ---------------- */
let draftPlayers=null,draftMode='solo';
try{const D=JSON.parse(localStorage.getItem('zq-draft')||'null');if(D){if(Array.isArray(D.p)&&D.p.length)draftPlayers=D.p;if(D.m)draftMode=D.m;if(D.q)draftQuiz=D.q}}catch{}
const saveDraft=()=>{try{localStorage.setItem('zq-draft',JSON.stringify({p:draftPlayers,m:draftMode,q:draftQuiz}))}catch{}};
let PICS={};try{PICS=JSON.parse(localStorage.getItem('zq-pics')||'{}')||{}}catch{PICS={}}
const pkey=n=>String(n||'').trim().toLowerCase();
const picOf=p=>p?PICS[pkey(p.name)]:null;
const isCut=u=>/^data:image\/(webp|png)/.test(u||'');
function AV(p,cls=''){if(!p)return'';const u=picOf(p);return u?`<img class="av ${cls}${isCut(u)?' cut':''}" src="${esc(u)}" alt="">`:`<span class="av ini ${cls}" style="--c:${esc(p.color)}">${esc([...String(p.name||'?').trim()][0]||'?').toUpperCase()}</span>`}
function savePic(name,img){if(typeof img!=='string'||!/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(img)||img.length>200000||!pkey(name))return false;PICS[pkey(name)]=img;try{localStorage.setItem('zq-pics',JSON.stringify(PICS))}catch{}return true}
function shrinkPic(file,cb){const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{const c=document.createElement('canvas'),W=240,H=300,sw=Math.min(im.width,im.height*.8),sh=sw/.8;c.width=W;c.height=H;c.getContext('2d').drawImage(im,(im.width-sw)/2,(im.height-sh)*.4,sw,sh,0,0,W,H);URL.revokeObjectURL(u);cb(c.toDataURL('image/jpeg',.74))};im.src=u}
function picArrived(){if(mode==='tv'){tvScore();const b=$('#selfies');if(b)b.innerHTML=selfieChips();paradeSync();if(['pick','wheel'].includes(S?.phase)&&!(S.wheel&&S.wheel.done===false)){tvPhaseKey=''}tvRender()}else draw()}
let SKIP={};try{SKIP=JSON.parse(localStorage.getItem('zq-skip')||'{}')||{}}catch{}
// Każdy gracz dostaje inny strój (start listy zależy od składu, żeby co grę było inaczej)
const dudeBody=p=>{const L=S?.players||[],i=L.findIndex(x=>x.id===p?.id);return i<0?undefined:i+[...L.map(x=>x.id).join('')].reduce((a,c)=>a+c.charCodeAt(0),0)};
// Nowy wygląd: zamiast ludzików twarz w złotej ramce
const NOWE=!!window.ZQ_NOWE;if(NOWE)document.documentElement.classList.add('nowe');
const faceHTML=(p,cls='',extra='')=>`<span class="fc ${cls}" style="--c:${esc(p?.color)}"><i class="fcW"></i><i class="fcR"></i><span class="fcF${isCut(picOf(p))?' cut':''}">${AV(p,'fa')}</span>${extra}</span>`;
// W3 (od V1.164): duże podkategorie, twarze przy rywalu i licytacji, mapa na całą wysokość, jaśniejsze podium, złote koło kary. Style w wyglad3.css
const W3=()=>!!window.ZQ_W3,bigAV=p=>W3()?faceHTML(p):AV(p,'c');
// W4: siedem poprawek wyglądu z przeglądu z 26 grudnia. Style w wyglad4.css
const W4=()=>!!window.ZQ_W4;
// największa czcionka (vh), przy której najdłuższe słowo mieści się w szerokości w, a całość w l liniach
const fit4=(t,w,l,max)=>{const W=String(t).split(/\s+/).map(txtW),sum=W.reduce((a,b)=>a+b+.28,0);return Math.min(max,w/Math.max(...W),w*l*.86/sum).toFixed(2)};
// gry z telefonami: duży kod po lewej, a obok twarze, które zapalają się, gdy ktoś wyśle
const fon4=(b,t,L,cls='')=>{const n=L.length,k=n>6?Math.ceil(n/2):n||1,cw=Math.min(20,96/k),h=n>6?Math.min(10.4,cw-3.4):Math.min(14,cw-3.4);
  return `<div class="fon4${n>6?' r2':''}${cls?' '+cls:''}"><div class="qr" id="vqr"></div><div class="fonI"><b>${b}</b><p>${t}</p>${n?`<div class="fonF" style="--k:${k};--cw:${cw.toFixed(1)}vh;--fh:${h.toFixed(1)}vh">${L.map(p=>`<span data-tgp="${esc(p.id)}">${faceHTML(p)}<em style="font-size:${fit4(p.name,cw-.8,2,2.8)}vh">${esc(p.name)}</em></span>`).join('')}</div>`:''}<div class="fonC" id="tgCnt"></div></div></div>`};
const faceRow=(L,cls=()=>'',extra=()=>'')=>{const n=L.length,per=n>7?Math.ceil(n/2):n||1,h=Math.min(n>7?11:n>5?18:22,150/per-4.5),cw=Math.min(150/per,h+9),fs=t=>Math.min(n>7?3:3.6,(cw-1.6)/Math.max(...String(t).split(/\s+/).map(txtW))).toFixed(2);return `<div class="fRow${n>7?' duzo':''}" style="--n:${n};--k:${per};--fh:${h.toFixed(1)}vh;--cw:${cw.toFixed(1)}vh">${L.map((p,i)=>`<span class="${cls(p)}" style="--c:${esc(p.color)};--i:${i}">${faceHTML(p,'',extra(p))}<b style="font-size:${fs(p.name)}vh">${esc(p.name)}</b></span>`).join('')}</div>`};
// Twarze do wyboru w grach dla dwojga; ostatni partner jest przygaszony, z krótkim wyjaśnieniem pod spodem
const pairRow=()=>{const o=pairOut();return faceRow(S.players.filter(p=>p.id!==S.current),p=>p===o?'off':'los')+(o?`<div class="pairN">${esc(o.name)} tym razem pauzuje, bo ta para grała ostatnio</div>`:'')};
const DU=(p,cls,extra,body)=>NOWE?faceHTML(p,cls,extra):window.DUDE?window.DUDE(p,cls,extra,body??dudeBody(p),AV):AV(p,'vd');
function paradeSync(){const pr=document.getElementById('parade');if(!pr||!window.DUDE)return;for(const p of S?.players||[]){if(!picOf(p))continue;const ex=pr.querySelector(`[data-pp="${CSS.escape(p.id)}"]`);if(ex){const im=ex.querySelector('.dHead img');if(im&&im.getAttribute('src')!==picOf(p)){im.src=picOf(p);im.classList.toggle('cut',isCut(picOf(p)));im.parentNode.classList.toggle('cut',isCut(picOf(p)))}else if(!im){const h=ex.querySelector('.dHead');if(h){h.innerHTML=AV(p,'dh')+(h.querySelector('.curl')?.outerHTML||'');h.classList.toggle('cut',isCut(picOf(p)))}}continue}pr.insertAdjacentHTML('beforeend',`<span data-pp="${esc(p.id)}">${DU(p,'run')}</span>`)}}
function selfieChips(){return (S?.players||[]).map(p=>{const h=!!picOf(p),k=!h&&SKIP[pkey(p.name)];return `<div class="sch${h?' has':k?' skip':''}"><i class="sQ" style="--c:${esc(p.color)}">${h?'📸':k?'–':'?'}</i><span>${esc(p.name)}</span><em>${h?'✓ jest':k?'bez selfie':'⏳ czeka'}</em></div>`}).join('')}
let scoreOpen=false,ansOpen=null;
const pTimerStart={};
setInterval(()=>{const el=document.getElementById('pTimer');if(!el||mode!=='pilot')return;const k=el.dataset.from;if(!pTimerStart[k])pTimerStart[k]=Date.now();const left=Math.max(0,+el.dataset.len-(Date.now()-pTimerStart[k])/1000);el.textContent=left>0?Math.ceil(left)+' s':'CZAS!';el.classList.toggle('over',left<=0);if(left<=0&&S?.tg?.run===k&&tgOver!==k){tgOver=k;draw()}},200);
function scoreHTML(){
  if(!S?.players)return'';
  return `<div class="sc">${S.players.map(p=>`<div class="${p.id===S.current?'cur':''}" style="--c:${esc(p.color)}">${AV(p,'s')}<span>${esc(p.name)}</span><b>${p.score}</b><label class="selfBtn" title="Selfie">📸<input type="file" accept="image/*" capture="user" data-selfie="${esc(p.id)}" hidden></label><button type="button" data-adj="-1" data-p="${esc(p.id)}">−1</button><button type="button" data-adj="1" data-p="${esc(p.id)}">+1</button></div>`).join('')}</div><p class="note">Plusy i minusy tutaj to ręczna poprawka punktów. 📸 robi selfie za gracza bez telefonu.</p>`;
}
function codeBox(){return `${castReady?'<div class="box castBox"><div class="lab">Przesyłanie na TV (to samo Wi-Fi)</div><button type="button" data-a="castGo" style="width:100%">📺 Połącz z TV</button><div class="note">'+esc(castMsg||castInfo())+'</div></div>':''}<div class="box"><div class="lab">Kod z telewizora</div><div class="two"><input type="text" inputmode="numeric" maxlength="4" id="tvCode" value="${esc(chanCode||'')}" placeholder="np. 4821" style="font-size:22px;text-align:center"><button type="button" data-a="join">Połącz</button></div><div class="note">${chan?(tvOnline?'✓ Telewizor połączony':'Czekam na telewizor z kodem '+esc(chanCode)+'…'):'Nie połączono'}</div></div>`}
let anUntil=0; // do kiedy na TV trwa przedstawienie graczy
let zapF=true;try{zapF=localStorage.getItem('zq-zap')!=='gal'}catch{} // po selfie: zwiastun filmowy albo galeria
function pilRender(){
  if(mode!=='pilot'||!root)return;
  const ph=S?.phase||'setup';
  const who=pl(S?.current),pk=pl(S?.picker);
  // bk: cofanie (zawsze na górze po lewej), h: treść, bar: główne przyciski (zawsze na dole)
  let h='',bar='',bk=null;
  const B=(a,t,c='',x='')=>`<button type="button" class="${c}" data-a="${a}"${x}>${t}</button>`;
  const names=(at,L,sm=()=>'')=>`<div class="pick">${L.map(p=>`<button type="button" data-${at}="${esc(p.id)}" style="--c:${esc(p.color)}">${esc(p.name)}${sm(p)}</button>`).join('')}</div>`;
  if(ph==='setup'){
    if(!draftPlayers)draftPlayers=(S?.players?.map(p=>p.name))||['',''];saveDraft();
    h=`<h2>Nowa gra</h2><p class="lead">Na telewizorze otwórz adres <b>is.gd/zjebquiz</b> (albo ${esc(location.host+location.pathname.replace(/index\.html$/,''))}tv). Pokaże się 4-cyfrowy kod.</p>${codeBox()}
    ${quizList().length>1?qzWyb():''}${qzPusty(dQz())?'<p class="hint" style="color:#ffb347;font-weight:800">⚠️ W tym quizie nie ma jeszcze żadnego pytania. Wybierz inny albo włącz pytania w edytorze.</p>':''}<div class="seg" id="gm"><button type="button" data-m="solo" class="${draftMode==='solo'?'on':''}">Osoby</button><button type="button" data-m="team" class="${draftMode==='team'?'on':''}">Drużyny</button></div>
    <label>${draftMode==='team'?'Drużyny':'Gracze'}</label>
    <div class="plist">${draftPlayers.map((n,i)=>`<div><input type="text" data-i="${i}" value="${esc(n)}" placeholder="${draftMode==='team'?'Nazwa drużyny':'Imię'} ${i+1}"><button type="button" data-rm="${i}">Usuń</button></div>`).join('')}</div><p class="hint dupM" id="dupM" hidden></p>
    <div class="act">${B('addp','+ Dodaj '+(draftMode==='team'?'drużynę':'gracza'),'alt')}</div>${window.ZQ_TEST?`<div class="act" style="margin-top:26px">${B('tstGo','🧪 Quiz testowy<small>sprawdza płynność na TV, sam leci około 6 minut</small>','alt')}</div>`:''}<p class="verN">Wersja ${esc(document.getElementById('zqVer')?.textContent||'')}</p>`;
    bar=B('go','Start gry!');setTimeout(namesSend,300);
  }else if(ph==='ready'){
    h=`<h2>Gotowi?</h2><p class="lead">Na TV wisi ekran ${esc(APP)}. Jak wszyscy siedzą, odpal show: ruszy powitanie i muzyka.</p>`;
    bar=B('startShow','▶ Start');
  }else if(ph==='intro'){
    if(S.introHi&&!S.introSelfie){h=`<h2>Powitanie na TV</h2><p class="lead">Na ekranie wisi powitanie i krótki opis gry. Pogadaj z ekipą, a jak będziecie gotowi, odpal zasady.</p>`;bar=B('toCards','▶ Pokaż zasady')}
    else if(!S.introSelfie){
      h=`<h2>Zasady na TV</h2><p class="lead">Lecą same, karta po karcie. Na końcu wszystkie zostają na ekranie i czekają na Ciebie.</p><div class="box"><div class="lab">Przewijanie kart</div><div class="row2">${B('slPrev','◀ Poprzednia','alt')}${B('slNext','Następna ▶','alt')}</div></div>`;
      bar=B('toSelfie','📸 Zróbmy selfie');
    }else{const hv=S.players.filter(p=>picOf(p)).length,on=Date.now()<anUntil;
      h=`<h2>📸 Selfie</h2><p class="lead">${on?`Na TV leci ${zapF?'zwiastun':'przedstawienie graczy'}. Po nim koło fortuny włączy się samo.`:`Na TV jest kod. Każdy skanuje go telefonem, klika swoje imię i robi selfie. Potem ${zapF?'puść zwiastun':'przedstaw graczy'}, a koło fortuny włączy się samo.`}</p><div class="box"><div class="lab">Selfie: ${hv} z ${S.players.length}</div><div class="pick c2">${S.players.map(p=>`<button type="button" disabled style="--c:${esc(p.color)};opacity:1">${esc(p.name)} <small>${picOf(p)?'✓':'⏳'}</small></button>`).join('')}</div></div>`;
      if(on)bar=B('toWheel','⏭ Pomiń, od razu koło','alt');else{bk=['toRules','Zasady'];h+=`<div class="box"><div class="lab">Co leci po selfie</div><div class="row2">${[['film','🎬 Zwiastun'],['gal','🖼️ Galeria']].map(([k,l])=>B('zap_'+k,l,zapF===(k==='film')?'ok':'alt')).join('')}</div></div>`;bar=B('announce',zapF?'🎬 Puść zwiastun':'🎤 Przedstaw graczy')}}
  }else if(ph==='wheel'){
    const t=S.wheel?.target&&pl(S.wheel.target);
    h=`<h2>${TX('Koło fortuny zjebów','Koło fortuny')}</h2>${t?`<div class="whoP" style="--c:${esc(t.color)}"><small>Wylosowane</small><b>${esc(t.name)}</b><small>Wybiera kategorię i odpowiada.</small></div><div class="mini">${B('spin','🎡 Kręć jeszcze raz','alt')}</div>`:'<p class="lead">Losujemy, kto zaczyna.</p>'}`;
    bar=t?B('wheelGo','Dalej: wybór kategorii ▶'):B('spin','🎡 Kręć kołem!');
  }else if(ph==='pick'){
    h=`<h2>${esc(pk?.name)} wybiera</h2><p class="lead">Kto teraz odpowiada? Wybranie siebie to ryzyko: za błąd minus podwójnie.</p>
    <div class="pick lg">${S.players.map(p=>{const blk=p.id===S.picker&&S.lastSelf===p.id;return `<button type="button" data-who="${esc(p.id)}" style="--c:${esc(p.color)}${blk?';opacity:.4':''}">${esc(p.name)} <small>${blk?'nie siebie 2x z rzędu':p.id===S.picker?'siebie, ryzyko x2':p.score+' pkt'}</small></button>`}).join('')}</div>`;
  }else if(ph==='category'){
    const P=playable(),G=P.length?catGroups():[],F=S.catParent&&G.find(g=>g.c.id===S.catParent);
    bk=F?['folderUp','Wszystkie kategorie']:pk?['backPick','Zmień gracza']:null;
    h=`<h2>${F?esc(F.c.name):'Kategoria'}</h2><p class="lead">Wybiera <b>${esc((pk||who)?.name)}</b>, odpowiada <b>${esc(who?.name)}</b>${S.selfPick?' (ryzyko x2)':''}.</p>`;
    if(!P.length){const f=finQs().length;h+='<p class="lead">Nie ma już pytań.</p>'+(f?`<div class="mini">${B('end','Od razu podium','alt')}</div>`:'');bar=f?B('finNew','👑 Ostatnia runda ▶'):B('end','Koniec gry ▶')}
    else h+=`<div class="pick cat">${F?F.kids.map(({c,n})=>`<button type="button" data-cat="${esc(c.id)}" style="--c:${esc(c.color)}">${c.id===F.c.id?'Ogólne':esc(c.name)} <small>${n} pyt.</small></button>`).join(''):G.map(g=>g.folder?`<button type="button" data-folder="${esc(g.c.id)}" style="--c:${esc(g.c.color)}">${esc(g.c.name)} › <small>${g.kids.length} podkat. · ${g.n} pyt.</small></button>`:`<button type="button" data-cat="${esc(g.c.id)}" style="--c:${esc(g.c.color)}">${esc(g.c.name)} <small>${g.n} pyt.</small></button>`).join('')}</div>`;
  }else if(ph==='desc'){
    bk=['backCat','Inna kategoria'];
    h=`<h2>${esc(catLabel(catOf(S.catId)))}</h2><p class="lead">Na TV widać opis kategorii. Odpowiada <b>${esc(who?.name)}</b>${S.selfPick?' (ryzyko x2)':''}.</p>`;
    bar=B('draw','🎲 Losuj pytanie');
  }else if(ph==='question'||ph==='answer'){
    const q=qOf(S.qId),qc=catOf(q?.cat),f=k=>cFlag(qc,k),val=qValue(q),loss=(S.selfPick?2:1)*qLoss(q),firstTry=!S.picker,ask=ph==='question';
    const tg=tgK(q),c4=isC4(tg),T=c4?{...c4Def(tg),...(S.tg||{})}:S.tg||{},LI=c4?c4Items(q,tg):[],c4Bad=c4&&LI.length<C4MIN[tg],TR=triOf(q),noAns=TR&&ask||tg==='tabu'||tg==='gluchy'||tg==='czarna'&&ask||(tg==='skala'||tg==='pole'||tg==='globus'&&!q?.note)&&ask||c4&&(tg==='ank'||tg==='wiem'||tg==='znik'&&!T.first)||(tg&&!c4&&!isG5(tg)||f('duel')||f('auc')||f('vote'))&&!q?.answer&&!q?.note;
    const spyA=()=>`<div class="lab">Miejsce, zna je każdy oprócz szpiega</div><div class="val ans">${esc(q?.answer||'(brak, wpisz w edytorze)')}</div>${q?.note?`<div class="note">${esc(q.note)}</div>`:''}${T.spy?ask?`<details class="spyD"><summary>Kto jest szpiegiem?</summary><b>${esc(pl(T.spy)?.name)}</b></details>`:`<div class="lab" style="margin-top:10px">Szpieg</div><div class="val">${esc(pl(T.spy)?.name)}</div>`:''}`;
    const ansBox=isG5(tg)?g5Ans(q,tg,T,ask):tg==='szp'?spyA():`<div class="lab">Odpowiedź</div><div class="val ans"${TR?' style="white-space:pre-line;text-align:left;font-size:19px;line-height:1.35"':''}>${esc(TR?TR.map((t,i)=>(T.ok?.includes(i)?'✓ ':'✗ ')+t).join('\n'):tg==='znik'&&T.first?'Zniknęło: '+(LI[T.gone]||[]).join(' '):q?.answer||(q?.answerImageId?'Na zdjęciu':'(brak, wpisz w edytorze)'))}</div>${q?.answerImageId?`<img src="${img(q.answerImageId)}" alt="">`:''}${pilMap(q)}${q?.note?`<div class="note">${esc(q.note)}</div>`:''}`;
    const wT=tg==='zkola'?pl(zkoTurn()):who;h=`<div class="whoP one" style="--c:${esc(wT?.color)}"><small>${esc(catLabel(qc))}</small><b>${esc(wT?.name)}</b>${S.selfPick?'<em>ryzyko x2</em>':''}</div>${S.trapHit===S.qId?`<div class="box trapBox">🥃 PUŁAPKA! ${esc(who?.name)} pije</div>`:''}
    ${noAns?'':ask?`<details class="ansd"${ansOpen===S.qId?' open':''}><summary><span class="s0">👁 Podejrzyj ${tg==='szp'?'miejsce':'odpowiedź'}</span><span class="s1">👁 Schowaj ${tg==='szp'?'miejsce':'odpowiedź'}</span><small>widzisz ${tg==='szp'?'je':'ją'} tylko Ty</small></summary><div class="box">${ansBox}</div></details>`:`<div class="box">${ansBox}</div>`}
    ${tg==='szp'||tg==='czarna'&&ask?'':isG5(tg)?(([a,b])=>`<div class="box"><div class="lab">${a}</div><div class="val" style="white-space:pre-line">${b}</div></div>`)(g5Ask(q,tg,T,ask)):`<div class="box"><div class="lab">${tg==='tylem'?'Hasła, widzi je cała ekipa':tg==='gp'?'Hasła, widzi je tylko osoba, która opisuje':tg==='mina'||tg==='rys'?'Hasło':'Pytanie'}</div><div class="val" style="white-space:pre-line">${tg==='tylem'||tg==='gp'?qLines(q).map((t,i)=>`${T.ok?.includes(i)?'✓':ask&&!T.bad?.includes(i)?'·':'✗'} ${esc(t)}`).join('\n'):esc(q?.text||qc?.def||'')}</div>${q?.imageId?`<img src="${img(q.imageId)}" alt="">`:''}</div>`}`;
    if(ask)bk=['undoQ','Inna kategoria'];
    if(ask&&f('duel')){
      const D=S.duel;
      if(!D?.b)h+=`<div class="box"><div class="lab">Pojedynek: ${esc(who?.name)} wybiera rywala</div>${names('duel',S.players.filter(p=>p.id!==S.current))}</div>`;
      else{const t=pl(D.turn),o=pl(D.turn===D.a?D.b:D.a);
        h+=`<div class="box duelP"><div class="lab">${esc(pl(D.a)?.name)} vs ${esc(pl(D.b)?.name)} · podanych: ${D.n}</div><div class="val">${D.tid?'Teraz':'Zaczyna'}: <b style="color:${esc(t?.color)}">${esc(t?.name)}</b> ${D.tid?`<span class="ptimer" id="pTimer" data-from="${esc(D.tid)}" data-len="${DUEL_S}"></span>`:''}</div>${D.tid?'':'<p class="hint" style="margin:6px 0">Przeczytaj temat na głos. Zegar ruszy dopiero, gdy klikniesz Start.</p>'}</div>`;
        bar=!D.tid?B('duelGo',`▶ Start<small>${DUEL_S} s, zaczyna ${esc(t?.name)}</small>`):B('duelOk',`✓ Dobra<small>teraz ${esc(o?.name)}</small>`,'ok')+B('duelOut',`✗ ${esc(t?.name)} odpada<small>wygrywa ${esc(o?.name)}</small>`,'bad')}
    }else if(ask&&f('draw')){
      h+=`<div class="box"><div class="lab">✏️ Rysuje ${esc(who?.name)}</div>${S.drawT?`<div class="lab" style="margin-top:8px">Kto zgadł? (+2, rysujący +1)</div>${names('drawwin',S.players.filter(p=>p.id!==S.current))}`:`<p class="hint" style="margin:6px 0">${esc(who?.name)} skanuje kod QR z TV i klika „To ja rysuję”. Hasło widzi tylko na swoim telefonie. Jak będzie gotowe, odpal czas.</p>`}</div>`;
      bar=S.drawT?`<button type="button" class="bad" data-drawwin="-">Nikt nie zgadł</button>`:B('drawGo',`▶ Start ${DRAW_S} s`);
    }else if(ask&&f('bomb')){
      const M=S.bomb;
      if(!M){h+=`<div class="box"><div class="lab">💣 Bomba</div><p class="hint" style="margin:6px 0">Dajcie komuś przedmiot do ręki. Po odpaleniu bomba wybuchnie w losowym momencie (20–60 s). Nikt nie wie kiedy, nawet Ty.</p></div>`;bar=B('bombGo','💣 Odpal bombę')}
      else if(!M.boom){h+='<div class="box"><div class="lab">Tyka… podawajcie przedmiot!</div></div>';bar=B('bombBoom','💥 Wybuchło (ręcznie)','alt')}
      else h+=`<div class="box"><div class="lab">💥 BUM! Na kim wybuchło?</div>${names('bombp',S.players)}</div>`;
    }else if(ask&&f('auc')){
      const A=S.auc||{bid:0};
      if(!A.run){h+=`<div class="box"><div class="lab">1. Ile wymienicie?</div><div class="stepper">${B('bidDown','−')}<b>${A.bid||0}</b>${B('bidUp','+')}</div></div>
        <div class="box"><div class="lab">2. Kto daje najwięcej?</div><div class="pick c2">${S.players.map(p=>`<button type="button" data-aucwho="${esc(p.id)}" class="${A.who===p.id?'on':''}" style="--c:${esc(p.color)}">${esc(p.name)}</button>`).join('')}</div></div>`;
        bar=A.who&&A.bid?B('aucStart',`▶ Start ${AUC_S} s<small>${esc(pl(A.who)?.name)} wymienia ${A.bid}</small>`):'<button type="button" disabled>Ustaw liczbę i wybierz gracza</button>'}
      else{h+=`<div class="box duelP"><div class="lab">${esc(pl(A.who)?.name)} wymienia</div><div class="val"><b style="font-size:1.5em">${A.count} / ${A.bid}</b> <span class="ptimer" id="pTimer" data-from="${esc(A.run)}" data-len="${AUC_S}"></span></div><div class="mini">${B('aucMinus','−1, pomyłka','alt')}</div></div>`;
        bar=B('aucPlus','+1 dobra','ok')+B('aucFail','✗ Nie dał rady','bad')}
    }else if(ask&&c4Bad){
      h+=`<div class="box"><p class="hint" style="margin:6px 0;color:#ff4d6d">To pytanie jest niedokończone (${LI.length} z minimum ${C4MIN[tg]} wierszy). Uzupełnij je w edytorze albo wróć i wybierz inną kategorię.</p></div>`;bar='<button type="button" disabled>Nie da się zagrać</button>';
    }else if(ask&&tg==='ank'){
      h+=`<div class="box duelP"><div class="lab">Teraz odpowiada · pudła: ${T.x} z 3</div><div class="val"><b style="color:${esc(pl(T.turn)?.color)}">${esc(pl(T.turn)?.name)}</b></div></div>
      <div class="box"><div class="lab">Kliknij odpowiedź, która padła</div><div class="act c4L">${LI.map(([t],i)=>{const on=T.open.includes(i);return `<button type="button" data-a="c4Open" data-n="${i}" class="${on?'on':''}"${on?' disabled':''}><span>${on?'✓ ':''}${esc(fam()?clean(t):t)}</span><small>+${c4Pts(i)} pkt</small></button>`}).join('')}</div></div>
      <div class="mini">${T.u?.length?B('c4Undo','↶ Cofnij ostatni klik','alt'):''}${B('c4End','Zakończ rundę','alt',' data-sure="1"')}</div>`;
      bar=B('c4Miss',`✗ Nie ma na tablicy<small>potem ${esc(pl(c4Next(S,T.turn))?.name)}</small>`,'bad');
    }else if(ask&&tg==='znik'){
      const w={wait:`${esc(who?.name)} patrzy na TV przez ${C4LOOK} sekund. Potem jedna rzecz zniknie sama.`,look:'Patrzy i zapamiętuje. Zasłoni się samo.',hide:'Coś właśnie znika…',ask:`Czego brakuje? ${C4ASK} sekund na odpowiedź.`}[T.ph];
      h+=`<div class="box duelP"><p class="hint" style="margin:6px 0">${w}</p>${T.ph==='look'||T.ph==='ask'?`<div class="val"><span class="ptimer" id="pTimer" data-from="${esc(T.run+T.ph)}" data-len="${T.ph==='look'?C4LOOK:C4ASK}"></span></div>`:''}${T.ph==='ask'?`<div class="mini">${B('c4Start','🔁 Od nowa','alt',' data-sure="1"')}</div>`:''}</div>`;
      bar=T.ph==='wait'?B('c4Start',`▶ Start<small>${C4LOOK} sekund patrzenia</small>`):T.ph==='look'?B('c4Hide','Zasłoń już teraz','alt'):T.ph==='hide'?'<button type="button" disabled>⏳ Chwila…</button>':B('right',`✓ Dobrze<small>+${val} pkt</small>`,'ok')+B('wrong',`✗ Źle<small>${firstTry?'bez kary':'−'+loss+' pkt'}</small>`,'bad');
    }else if(ask&&tg==='wiem'){
      const [,an,av]=LI[T.k],[,bn,bv]=LI[T.k+1],u=q.unit?' '+esc(q.unit):'',m=c4Mul(),nx=T.k+2,ls=n=>m?`pudło −${n*m}`:'pudło 0',fm=n=>esc(nPL(n));
      h+=`<div class="box duelP"><div class="lab">Etap ${T.k+1} z ${LI.length-1}${T.pot?` · ma ${T.pot} pkt`:''}</div><div class="val">${esc(an)}: <b>${fm(av)}${u}</b></div><div class="val">${esc(bn)}: ${T.res?`<b>${fm(bv)}${u}</b>`:'<b>?</b> <small>więcej czy mniej?</small>'}</div>${T.res?'<p class="hint" style="margin:6px 0">Dobrze! Zabiera punkty czy ryzykuje dalej?</p>':''}</div>${T.u?.length?`<div class="mini">${B('c4Undo','↶ Cofnij ostatni klik','alt')}</div>`:''}`;
      bar=T.res?B('c4Take',`💰 Zabiera<small>+${T.pot} pkt</small>`,'ok')+B('c4Go',`Gra dalej ▶<small>trafi +${nx}, ${ls(nx)}</small>`):B('c4More',`▲ Więcej<small>${esc(bn)}</small>`)+B('c4Less',`▼ Mniej<small>${esc(bn)}</small>`);
    }else if(ask&&tg==='nitka'){
      h+=`<div class="box"><div class="lab">Podpowiedzi na TV: ${T.h} z 4</div>${LI.map((t,i)=>`<p class="hint" style="margin:6px 0${i<T.h?';color:#ffe9b8':';opacity:.55'}">${i<T.h?'✓':'·'} ${esc(fam()?clean(t):t)}</p>`).join('')}<div class="act" style="margin-top:8px">${T.h<4?B('c4Hint',`🧶 Następna podpowiedź<small>potem gra za ${4-T.h} pkt</small>`):''}</div>${T.u?.length?`<div class="mini">${B('c4Undo','↶ Cofnij podpowiedź','alt')}</div>`:''}</div>`;
      bar=B('right',`✓ Dobrze<small>+${val} pkt</small>`,'ok')+B('wrong',`✗ Źle<small>${firstTry?'bez kary':'−'+loss+' pkt'}</small>`,'bad');
    }else if(ask&&tg==='tylem'){
      const W=qLines(q),n=(T.ok||[]).length,over=T.run&&tgOver===T.run;
      if(!T.run){h+=`<div class="box"><div class="lab">🙈 ${esc(who?.name)} siada tyłem do TV</div><p class="hint" style="margin:6px 0">Po kliknięciu hasło pokaże się na TV i ruszy zegar. Ekipa tłumaczy, ale nie mówi hasła ani jego części. Każde zgadnięte to 1 pkt.</p></div>`;bar=B('tylGo',`▶ Start ${TYL_S} s`)}
      else{if(!pTimerStart[T.run])pTimerStart[T.run]=T.t0||Date.now();
        h+=`<div class="box duelP"><div class="lab">Hasło ${n+1} z ${W.length} · zgadnięte: ${n}</div><div class="val"><b style="font-size:1.4em">${esc(W[T.ord[0]]||'')}</b> <span class="ptimer" id="pTimer" data-from="${esc(T.run)}" data-len="${TYL_S}"></span></div><div class="mini">${over?B('tylOk','✓ Zdążyli jeszcze z tym','alt'):B('tylEnd','Zakończ wcześniej','alt',' data-sure="1"')}</div></div>`;
        bar=over?B('tylEnd',`Koniec czasu ▶<small>${n?'+'+n+' pkt':'nic nie zgadnięte'}</small>`):B('tylOk','✓ Zgadnięte<small>+1 pkt</small>','ok')+B('tylSkip',`↻ Pomiń<small>wróci na końcu</small>`,'alt')}
    }else if(ask&&tg==='tele'){
      if(!T.b)h+=`<div class="box"><div class="lab">🧠 Z kim ${esc(who?.name)} ma telepatię?</div>${pairPick()}</div>`;
      else{const [a,b]=tgPair().map(pl),WA=T.words?.[a?.id],WB=T.words?.[b?.id],n=tgHits(T);
        if(T.m){h+=`<div class="box"><div class="lab">Co jest tym samym? Popraw, jeśli trzeba</div><p class="hint" style="margin:6px 0">Nad przyciskami są słowa pierwszej osoby (${esc(a?.name)}). Kliknij pasujące słowo, które wpisała druga osoba (${esc(b?.name)}). Drugie kliknięcie odznacza.</p>${WA.map((w,i)=>`<div class="tgM"><b>${esc(w||'(puste)')}</b><div class="pick">${WB.map((x,j)=>T.m[i]===j||T.m[i]<0&&!T.m.includes(j)?`<button type="button" data-tgm="${i},${j}" class="${T.m[i]===j?'on':''}">${T.m[i]===j?'✓ ':''}${esc(x||'(puste)')}</button>`:'').join('')}</div></div>`).join('')}</div>`;
          bar=B('teleShow',`Pokaż na TV ▶<small>${n?'+'+n+' pkt dla obu osób':'zero trafień, bez punktów'}</small>`)}
        else{h+=`<div class="box"><div class="lab">🧠 ${esc(a?.name)} ${WA?'✓':'⏳'} i ${esc(b?.name)} ${WB?'✓':'⏳'}</div><p class="hint" style="margin:6px 0">Skanują kod z TV i wpisują po ${TELE_N} słów. Nie mogą się naradzać. Każde wspólne słowo to 1 pkt dla obu osób.</p></div><details class="box"><summary class="lab">Bez telefonów? Wpisz wynik ręcznie</summary><p class="hint" style="margin:6px 0">Niech oboje zapiszą po ${TELE_N} słów na kartce. Ile jest wspólnych?</p><div class="pick c2">${Array.from({length:TELE_N+1},(_,k)=>k).map(k=>`<button type="button" data-tgn="${k}">${k}</button>`).join('')}</div></details>`;
          bar='<button type="button" disabled>⏳ Czekam na telefony…</button>'}}
    }else if(ask&&isG5(tg)&&g5Bad(q,tg)){h+=`<div class="box"><p class="hint" style="margin:6px 0;color:#ff4d6d">${g5Bad(q,tg)} Uzupełnij je w edytorze albo wróć i wybierz inną kategorię.</p></div>`;bar='<button type="button" disabled>Nie da się zagrać</button>'
    }else if(ask&&isG5(tg)&&(tg!=='malarz'||T.st&&T.st!=='deal')){const X=g5Pil(q,tg,T,B,names);h+=X[0];bar=X[1]
    }else if(ask&&(tg==='szp'||tg==='malarz')){const mal=tg==='malarz';
      const IN=spyIn(S),n=IN.filter(p=>T.seen?.[p.id]).length,no=IN.filter(p=>!T.seen?.[p.id]),nm=id=>`<b style="color:${esc(pl(id)?.color)}">${esc(pl(id)?.name)}</b>`,risk=(w,x)=>`<small>trafi +${w}, pudło −${x??w}</small>`;
      if(!q?.answer){h+=`<div class="box"><p class="hint" style="margin:6px 0;color:#ff4d6d">To pytanie nie ma wpisanego ${mal?'hasła':'miejsca'}. Dopisz je w edytorze albo wróć i wybierz inną kategorię.</p></div>`;bar='<button type="button" disabled>Nie da się zagrać</button>'}
      else if(!T.st){h+=`<div class="box"><div class="lab">${mal?'🖌️':'🕵️'} Kto gra?</div><div class="pick c2">${S.players.map(p=>{const on=IN.includes(p);return `<button type="button" data-spyin="${esc(p.id)}" class="${on?'on':''}" style="--c:${esc(p.color)}">${on?'✓ ':''}${esc(p.name)}</button>`}).join('')}</div><p class="hint" style="margin:10px 0 0">Kliknij osobę, żeby ją wyłączyć, na przykład tę, która prowadzi. Potem każdy dostanie na telefon ${mal?'to samo hasło, a jedna wylosowana osoba dowie się, że ściemnia':'to samo miejsce, a jedna wylosowana osoba dowie się, że jest szpiegiem'}.</p></div>`;
        bar=IN.length<SPY_MIN?`<button type="button" disabled>Potrzebne są minimum ${SPY_MIN} osoby</button>`:B('spyDeal',`▶ Rozdaj hasła<small>grających: ${IN.length}</small>`)}
      else if(T.st==='deal'&&spyPeek&&T.seen&&pl(spyPeek)){const me=pl(spyPeek);
        h=`<div class="whoP one" style="--c:${esc(me.color)}"><small>Daj ten telefon osobie</small><b>${esc(me.name)}</b></div><div class="box"><button type="button" class="spyC${spyHold?' on':''}" data-hold><span class="f">🤫<b>Przytrzymaj palec</b>żeby zobaczyć hasło</span><span class="r">${spyCard(T.spy===me.id,fam()?clean(q.answer):q.answer,mal)}</span></button><p class="hint" style="margin:10px 0 0">Puść palec, a hasło się schowa.</p></div>`;
        bk=['spyPeekNo','Wróć'];bar=B('spyPeekOk','✓ Zapamiętane, oddaję telefon','ok')}
      else if(T.st==='deal'){h+=`<div class="box"><div class="lab">📱 Hasło zobaczyli: ${n} z ${IN.length}</div><p class="hint" style="margin:6px 0">Każdy skanuje kod z TV, klika swoje imię i przytrzymuje kartę.</p><div class="pick c2">${IN.map(p=>`<button type="button" disabled style="--c:${esc(p.color)};opacity:1">${esc(p.name)} <small>${T.seen?.[p.id]?'✓':'⏳'}</small></button>`).join('')}</div></div>
        ${no.length?`<details class="box"${spyDet?' open':''} data-spydet><summary class="lab">Ktoś bez telefonu? Pokaż mu hasło na pilocie</summary><div style="margin-top:8px">${names('spyshow',no)}</div></details>`:''}<div class="mini">${B('spyDeal','🔁 Rozdaj od nowa','alt',' data-sure="1"')}</div>`;
        bar=no.length?B('spyGo',`Zacznij bez reszty<small>${no.length>3?'nie widziało: '+no.length+(no.length===4?' osoby':' osób'):'nie widzieli: '+esc(no.map(p=>p.name).join(', '))}</small>`,'alt',' data-sure="1"'):B('spyGo','▶ Zaczynamy<small>wszyscy znają swoje hasło</small>')}
      else if(T.acc){const {p,to}=T.acc;bk=['spyNo','Wróć do pytań'];
        h+=!p?`<div class="box"><div class="lab">🕵️ Kto zgaduje, kto jest szpiegiem?</div>${names('spya',IN)}</div>`:!to?`<div class="box"><div class="lab">🕵️ Kogo podejrzewa ${esc(pl(p)?.name)}?</div>${names('spyb',IN.filter(x=>x.id!==p))}</div>`:`<div class="box duelP"><div class="lab">🕵️ Podejrzenie</div><div class="val">${nm(p)} mówi, że szpiegiem jest ${nm(to)}</div><p class="hint" style="margin:6px 0">Trafi: +${SPY_P} pkt. Pudło: −${SPY_P} pkt. Tak czy inaczej runda się kończy.</p></div>`;
        bar=to?B('spyChk',`Sprawdź ▶${risk(SPY_P)}`):''}
      else if(T.loc){bk=['spyNo','Wróć do pytań'];
        h+=`<div class="box duelP"><div class="lab">📍 Szpieg zgaduje miejsce</div><div class="val">Szpieg to ${nm(T.spy)}</div><p class="hint" style="margin:6px 0">Dobra odpowiedź: <b style="color:#ffd23f">${esc(q.answer)}</b></p>${q.note?`<p class="hint" style="margin:6px 0">${esc(q.note)}</p>`:''}<p class="hint" style="margin:6px 0">Niech powie miejsce na głos. Potem runda się kończy.</p></div>`;
        bar=B('spyLocOk',`✓ Zgadł<small>+${SPY_L} pkt</small>`,'ok')+B('spyLocNo',`✗ Nie zgadł<small>−${SPY_L} pkt</small>`,'bad')}
      else{const nx=pl(T.ord[T.n%T.ord.length]);
        h+=`<div class="box duelP"><div class="lab">Pytanie ${T.n} · odpowiada ${nm(T.ask.p)}</div><div class="val spyQt">${esc(T.ask.t)}</div><div class="mini">${B('spyOther','🔀 Inne pytanie','alt')}</div></div>
        <div class="box"><div class="lab">Ktoś chce zaryzykować?</div><div class="act">${B('spyAcc',`🕵️ Wskazuje szpiega${risk(SPY_P)}`,'alt')}${B('spyLoc',`📍 Szpieg zgaduje miejsce${risk(SPY_L)}`,'alt')}</div></div>
        <div class="mini">${B('spyEnd','Koniec rundy, nikt nie zgadł','alt',' data-sure="1"')}</div>`;
        bar=B('spyNext',`Następne pytanie ▶<small>odpowiada ${esc(nx?.name)}</small>`)}
    }else if(ask&&tg==='gp'){
      const W=qLines(q),n=(T.ok||[]).length,over=T.run&&tgOver===T.run,b=pl(T.b);
      if(!T.b)h+=`<div class="box"><div class="lab">🅿️ Kto zgaduje hasła, które opisuje ${esc(who?.name)}?</div>${pairPick()}</div>`;
      else if(!T.run){h+=`<div class="box"><div class="lab">🅿️ ${esc(who?.name)} opisuje, ${esc(b?.name)} zgaduje</div><p class="hint" style="margin:6px 0">${esc(who?.name)} skanuje kod z TV i klika „To ja opisuję”. Hasła widzi tylko na swoim telefonie i opisuje je samymi słowami na P. Jak będzie gotowe, odpal czas.</p><div class="mini">${B('gpShow',T.show?'✓ Hasła będą widoczne na TV':'📺 Bez telefonu? Pokaż hasła na TV',T.show?'ok':'alt')}</div>${T.show?`<p class="hint" style="margin:6px 0">${esc(b?.name)} siada tyłem do telewizora.</p>`:''}</div>`;bar=B('gpGo',`▶ Start ${GP_S} s`)}
      else{if(!pTimerStart[T.run])pTimerStart[T.run]=T.t0||Date.now();
        h+=`<div class="box duelP"><div class="lab">Hasło ${n+(T.bad||[]).length+1} z ${W.length} · zgadnięte: ${n}</div><div class="val"><b style="font-size:1.4em">${esc(W[T.ord[0]]||'')}</b> <span class="ptimer" id="pTimer" data-from="${esc(T.run)}" data-len="${GP_S}"></span></div><div class="mini">${over?B('gpOk','✓ Zdążyli jeszcze z tym','alt'):B('gpBad','🚫 Padło słowo nie na P','alt')+B('gpEnd','Zakończ wcześniej','alt',' data-sure="1"')}</div></div>`;
        bar=over?B('gpEnd',`Koniec czasu ▶<small>${n?'+'+n+' pkt dla obu osób':'nic nie zgadnięte'}</small>`):B('gpOk','✓ Zgadnięte<small>+1 pkt dla obu</small>','ok')+B('gpSkip','↻ Pomiń<small>wróci na końcu</small>','alt')}
    }else if(ask&&tg){
      const mi=tg==='mina',n=Object.keys(T.sent||{}).length,of=S.players.length,pt=+q?.points||1,nv=Object.keys(T.votes||{}).length;
      const hand=`<details class="box"><summary class="lab">Bez telefonów? Wybierz zwycięzcę ręcznie</summary><div class="lab" style="margin-top:8px">Kto wygrywa? (+${pt})</div>${names('tgwin',S.players)}</details>`;
      if(T.st!=='vote'){h+=`<div class="box"><div class="lab">${mi?'📸 Miny':'🎨 Rysunki'}: ${n} z ${of}</div><p class="hint" style="margin:6px 0">${mi?'Każdy skanuje kod z TV, robi selfie z miną i wysyła.':'Każdy skanuje kod z TV i ma 30 sekund na rysunek.'} Potem pokażesz wszystko na TV i zagłosujecie.</p><div class="pick c2">${S.players.map(p=>`<button type="button" disabled style="--c:${esc(p.color)};opacity:1">${esc(p.name)} <small>${T.sent?.[p.id]?'✓':'⏳'}</small></button>`).join('')}</div></div>${hand}`;
        bar=n>1?B('tgOpen',`Pokaż na TV i głosujcie ▶<small>${mi?'miny':'rysunki'}: ${n} z ${of}</small>`):`<button type="button" disabled>⏳ Czekam na ${mi?'miny':'rysunki'}, potrzebne minimum 2</button>`}
      else{h+=`<div class="box"><div class="lab">🗳️ Głosy: ${nv} z ${of+1}</div><p class="hint" style="margin:6px 0">Telefony same przeszły na głosowanie. Na siebie głosować nie można. Najwięcej głosów = +${pt} pkt.</p></div><div class="box"><div class="lab">Twój głos (prowadzący)</div><div class="pick c2">${T.ord.map((id,i)=>`<button type="button" data-tghost="${esc(id)}" class="${T.votes?.host===id?'on':''}"${mi?` style="--c:${esc(pl(id)?.color)}"`:''}>${i+1}. ${mi?esc(pl(id)?.name):'rysunek'}</button>`).join('')}</div></div>${hand}`;
        bar=nv?B('tgEnd',`✓ Koniec, pokaż wyniki<small>głosy: ${nv} z ${of+1}</small>`):'<button type="button" disabled>⏳ Czekam na głosy…</button>'}
    }else if(ask&&(f('vote')||f('map')||f('num'))){
      const k=f('vote')?'vote':f('map')?'map':'num',n=Object.keys((k==='vote'?S.votes:k==='map'?S.pins:S.guesses)||{}).length,of=S.players.length+(k==='vote'?1:0),pt=+q?.points||(k==='map'?2:1);
      const T={vote:['Głosy','Znajomi skanują kod QR z TV i głosują telefonami. Kogo wybiorą, ten kręci kołem kary. Bez punktów.'],map:['Pinezki',`Znajomi skanują kod QR z TV i stawiają pinezkę na mapie. Najbliżej = +${pt} pkt, a do ${EXACT.map} km od celu +${pt+1}.`],num:['Odpowiedzi',`Znajomi skanują kod QR z TV i wpisują liczbę na telefonie. Nikt nie widzi cudzych odpowiedzi. Najbliżej = +${pt} pkt, a trafienie co do sztuki +${pt+1}.`]}[k];
      const err=k==='map'&&!q?.geo?'To pytanie nie ma zaznaczonego miejsca na mapie. Dodaj je w edytorze.':k==='num'&&numVal(q?.answer)==null?'Odpowiedź w tym pytaniu nie zawiera liczby. Popraw ją w edytorze.':'';
      h+=`<div class="box"><div class="lab">${T[0]}: ${n} z ${of}</div><p class="hint" style="margin:6px 0">${T[1]}</p>${err?`<p class="hint" style="color:#ff4d6d">${err}</p>`:''}</div>`;
      if(k==='vote')h+=`<div class="box"><div class="lab">Twój głos (prowadzący)</div><div class="pick c2">${S.players.map(p=>`<button type="button" data-hvote="${esc(p.id)}" class="${S.votes?.host===p.id?'on':''}" style="--c:${esc(p.color)}">${esc(p.name)}</button>`).join('')}</div></div>`;
      if(k==='num')h+=`<details class="box"${numDet===S.qId?' open':''} data-numdet><summary class="lab">Ktoś bez telefonu? Wybierz zwycięzcę ręcznie</summary><div class="mini">${B('numX',numX===S.qId?`✓ Trafienie co do sztuki: +${pt+1}`:`Trafienie co do sztuki? Kliknij: +${pt+1}`,numX===S.qId?'ok':'alt')}</div><div class="lab" style="margin-top:8px">${numX===S.qId?'Kto trafił':'Kto był najbliżej'}? (+${numX===S.qId?pt+1:pt})</div>${names('numwin',S.players)}<div class="mini"><button type="button" class="alt" data-numwin="-">Nikt, pokaż odpowiedź</button></div></details>`;
      bar=n&&!err?B(k+'End',`✓ Koniec, pokaż wyniki<small>${T[0].toLowerCase()}: ${n} z ${of}</small>`):`<button type="button" disabled>${err?'Nie da się rozstrzygnąć':'⏳ Czekam na telefony…'}</button>`;
    }else if(ask){
      const st=Math.min(S.zoomStep||0,3),tools=[];
      if(f('lyrics')){const H=S.hints||{},on=S.lek?.q===S.qId;
        h+=`<div class="box"><div class="lab">🎤 Tekst czytasz Ty</div><div class="act">${on?'':B('lekAgain','▶ Pokazuj tekst na TV')}</div>${on?`<div class="row2">${B('lekAgain','🔁 Od początku','alt')}${S.lek.all?'':B('lekAll','Cały tekst','alt')}</div>`:''}</div>
        <div class="box"><div class="lab">Podpowiedzi, każda −1 pkt</div><div class="act">${H.txt?'':B('hintTxt','💡 Daję podpowiedź','alt')}${q?.audioId?B('hintSec',H.sec?'🎵 Zagraj jeszcze raz 1 s':'🎵 1 s utworu','alt'):''}</div>${H.txt?`<div class="val" style="color:#ffd23f">💡 ${esc(q?.hint||'Powiedz im swoją podpowiedź')}</div>`:''}</div>`}
      if(q?.videoId)tools.push(B('vplay','▶ Puść filmik do stopu'));
      if(q?.audioId&&!f('lyrics')){const z=MZ(q),m=Math.min(st,MUSMAX);tools.push(B('play',`▶ Zagraj ${z[m][0]} s<small>za ${z[m][1]} pkt</small>`));if(st<MUSMAX)tools.push(B('longer',`Dłuższy fragment: ${z[st+1][0]} s<small>za ${z[st+1][1]} pkt</small>`,'alt'))}
      if(q?.zoom&&st<3)tools.push(B('zoomOut','🔍 Oddal zdjęcie','alt'));
      if(tools.length)h+=`<div class="box"><div class="lab">Na TV</div><div class="act">${tools.join('')}</div></div>`;
      const bad=B('wrong',(qc?.faces?'✗ Żadnej':'✗ Źle')+`<small>${firstTry?'bez kary':'−'+loss+' pkt'}</small>`,'bad');
      const OP=optsOf(q),n3=(T.ok||[]).length;
      if(TR&&q?.note)h+=`<div class="box"><div class="lab">Notatka, widzisz ją tylko Ty</div><div class="note">${esc(q.note)}</div></div>`;
      bar=TR?`<p>Co odgadł? Kliknięte od razu widać na TV</p><div class="bO b3">${TR.map((t,i)=>`<button type="button" data-a="tri" data-n="${i}" class="${T.ok?.includes(i)?'on':''}"><b>${T.ok?.includes(i)?'✓':i+1}</b><span>${esc(fam()?clean(t):t)}</span></button>`).join('')}</div>${n3?B('triEnd',`✓ Koniec, resztę pokaż<small>+${n3} pkt</small>`,'ok'):B('wrong',`✗ Nic nie odgadł<small>${firstTry?'bez kary':'−'+loss+' pkt'}</small>`,'bad')}`:OP?`<p>Co powiedział gracz?</p><div class="bO">${OP.L.map((t,i)=>`<button type="button" data-a="opt" data-n="${i}"><b>${'ABCD'[i]}</b><span>${esc(fam()?clean(t):t)}</span></button>`).join('')}</div>${B('wrong','✗ Nie wie','alt sl')}`:qc?.faces?`<p>Ile twarzy odgadł?</p><div class="b5">${[4,3,2,1].map(k=>B('faces',`${k}<small>+${k-1}</small>`,'ok',` data-n="${k}"`)).join('')}${bad}</div>`:B('right',`✓ Dobrze<small>+${val} pkt</small>`,'ok')+bad;
    }else{
      const nx=S.last==='ok'?esc((pl(S.tg?.top)||who)?.name)+' wybiera dalej':S.picker?esc(pk?.name)+' wybiera ponownie':'znowu koło fortuny',due=S.penDue&&!S.pen,PN=S.pen;if(canUndo())bk=['undoA','Cofnij wynik'];
      if(due)h=`<div class="box penBox"><div class="lab">Czas na karę</div><div class="val">${esc(pl(S.penDue)?.name)} kręci kołem kary</div><div class="mini">${B('next','Bez kary, dalej','alt')}</div></div>`+h;
      if(PN)h=`<div class="box penBox"><div class="lab">${PN.d>0?'Szczęście ma':'Kara dla'} ${esc(pl(PN.p)?.name)}</div><div class="val">${esc(PN.list[PN.k])}</div>${PN.d?`<div class="note">${PN.done?'✓ Punkty dopisane.':'Punkty dopiszą się same, jak koło stanie.'}</div>`:''}</div>`+h;
      bar=due?B('penSpin','🎡 Kręć kołem kary'):B('next',`Dalej ▶<small>${nx}</small>`);
    }
  }else if(ph==='final'){({h,bar,bk}=finPil(B));
  }else if(ph==='end'){
    // po ostatniej rundzie można wrócić do lwa, a bez niej lew oddaje tron osobie z największą liczbą punktów
    const [a,b]=finTop(),kto=S.fin?.win?pl(S.fin.win):a&&!(b&&b.score===a.score)?a:null,lew=!!kto;if(S.fin?.win)bk=['finBack','Ostatnia runda'];
    h=`<h2>Koniec gry!</h2><p class="lead">Na TV leci podium.${lew?' Na sam koniec lew oddaje tron osobie, która wygrała, i dziękuje za grę.':''}</p>${lew?`<div class="mini">${B('newgame','Nowa gra','alt',' data-sure="1"')}</div>`:''}`;
    bar=lew?B('finPlain',`👑 Lew oddaje tron ▶<small>${esc(kto.name)}</small>`):B('newgame','Nowa gra','',' data-sure="1"');
  }
  if(trapLive()){const ile=(viewTpp()||[]).length;
    h=`<div class="whoP one" style="--c:${esc(who?.color)}"><small>${esc(catLabel(catOf(qOf(S.qId)?.cat)))}</small><b>${esc(who?.name)}</b></div><div class="box trapBox">🥃 PUŁAPKA! ${esc(who?.name)} pije</div><p class="lead">${ile>4?'Na TV lecą zdjęcia i co chwilę się zmieniają.':ile?'Na TV są zdjęcia.':'Na TV król ogłasza wyrok.'} Gra i telefony gości czekają, aż klikniesz.</p>`;
    bar=B('trapGo','▶ Koniec pułapki, gramy')}
  skrTim();
  if(S?.sk){bk=null;h=`<h2>🎞️ Podsumowanie wieczoru</h2><p class="lead">Na TV leci film z tego wieczoru${S.sk.T?`, razem około ${Math.round(S.sk.T/1e4)*10} s`:''}. Po nim podium włączy się samo.</p>`;bar=B('skSkip','⏭ Pomiń podsumowanie','alt')}
  const tst=!!(S?.test&&window.ZQ_TEST);if(tst){bk=null;({h,bar}=ZQ_TEST.ekran(S,B))}
  const bgN=(bgMus?.list||(bgMus?.id?[bgMus]:[])).length,menu=S?.menu&&ph!=='setup'&&!tst;
  if(menu){bk=['menu','Wróć do gry'];bar='';
    h=`<h2>Menu</h2>${sylBox(B)}${bgN>1?`<div class="box"><div class="lab">Muzyka w tle</div><div class="row2">${B('bgPrev','⏮ Poprzedni','alt')}${B('bgNext','Następny ⏭','alt')}</div>${tvMz?`<div class="note">💾 TV pamięta ${tvMz[0]} z ${tvMz[1]} utworów i nie pobiera ich drugi raz. Z poprzednich gier: ${tvMz[2]}.</div>`:''}${tvDz?`<div class="note">🔊 TV: Chrome ${+tvDz[1]||'?'}, ${tvDz[0]==='running'?'dźwięki gry działają':'telewizor blokuje dźwięki gry'}.</div>`:''}${tvKw?`<div class="note">🎬 ${tvKw[0]?'Z piosenek i teledysków TV pobiera tylko potrzebny kawałek'+(tvKw[3]?`, od startu razem ${tvKw[3]} MB`:tvKw[2]?', a dzisiejsze miał już w pamięci':'')+'.':'Ten TV pobiera piosenki i teledyski w całości.'}</div>`:''}</div>`:''}
    <div class="box"><div class="lab">Wygląd TV</div><div class="row2">${[['lite','🪶 Lekki'],['norm','⚪ Zwykły']].map(([k,l])=>B('gfx_'+k,l,gfxOf()===k?'ok':'alt')).join('')}</div></div>${codeBox()}
    ${['final','end','ready','intro'].includes(ph)?'':finQs().length?`<div class="box"><div class="lab">Koniec wieczoru</div><div class="act">${B('finNew',`👑 Ostatnia runda<small>pytań: ${finQs().length}</small>`,'',' data-sure="1"')}</div><div class="note">Punkty z gry dają przewagę na start, a wygrać może każdy.</div></div>`:`<div class="box"><div class="lab">Koniec wieczoru</div><div class="note">👑 Ostatnia runda nie ma jeszcze pytań w tym quizie. Zaznacz je w edytorze w kategorii „Ostatnia runda”.</div></div>`}
    <div class="box"><div class="lab">Gra</div><div class="act">${ph==='intro'||ph==='ready'?'':B('toWheel','Skocz do koła fortuny','alt')}<a class="btnA" href="pc.html">✏️ Edytor pytań</a>${B('end','Zakończ grę i pokaż podium','alt',' data-sure="1"')}${B('newgame','Nowa gra (kasuje wyniki)','bad',' data-sure="1"')}</div></div><p class="verN">Wersja ${esc(document.getElementById('zqVer')?.textContent||'')}</p>`}
  if(menu&&!['end','ready','intro','final'].includes(ph))h=h.replace('<div class="box"><div class="lab">Gra</div>',m=>`<div class="box"><div class="lab">🎞️ Podsumowanie, gdy kończysz bez ostatniej rundy</div><div class="row2">${[['skr1','Leci'],['skr0','Bez podsumowania']].map(([k,l])=>B(k,l,skrF===(k==='skr1')?'ok':'alt')).join('')}</div></div>`+m);
  const rep=tvRep?`<div class="box"><div class="lab">⚠️ TV: teledysk nie ruszył</div><div class="note">${esc(tvRep.q)}<br>${esc([tvRep.why,'t='+tvRep.t,'r'+tvRep.ready,'n'+tvRep.net,tvRep.w+'x'+tvRep.h,tvRep.err].filter(Boolean).join(' · '))}</div></div>`:'';
  const old=staleG&&ph!=='setup'?`<div class="box penBox"><div class="lab">Na TV leci nowsza gra</div><div class="note">Ktoś odpalił ją w innym oknie albo na innym telefonie. Ta gra jest starsza, więc TV jej nie słucha.</div><div class="mini">${B('takeTv','Pokaż tę grę na TV','alt',' data-sure="1"')}</div></div>`:'';
  const tv=tvLabel();
  const top=`<div class="bar">${bk?`<button type="button" class="bk" data-a="${bk[0]}">‹ ${esc(bk[1])}</button>`:ph==='setup'?'<a class="bk" href="pc.html">‹ Edytor</a>':'<span></span>'}<span class="barR">${tv}${ph!=='setup'&&!menu&&!tst?'<button type="button" data-a="menu">☰ Menu</button>':''}</span></div>`;
  // nowe przyciski na dole przez chwilę nie reagują, żeby podwójne kliknięcie nie przeskoczyło ekranu
  const scr=[ph,S?.sk?.run,ph==='final'?S.fin.ph+(S.fin.run||''):'',S?.qId,trapLive(),S?.pen?.id,menu,S?.introHi,S?.introSelfie,S?.catParent].join(),sig=(bar.match(/data-(a|drawwin)="[^"]*"/g)||[]).join();
  if(sig!==barSig){const ms=/trapGo/.test(sig)?1500:450;barSig=sig;barLock=Date.now()+ms;clearTimeout(barT);barT=setTimeout(()=>root?.querySelector('.pBar')?.classList.remove('lock'),ms)}
  root.innerHTML=`<div class="pil">${top}<div class="pBody">${old}${rep}${h}${ph!=='setup'&&!menu&&!tst?`<details class="scd"${scoreOpen?' open':''}><summary>Punktacja i poprawki</summary>${scoreHTML()}</details>`:''}</div>${bar?`<div class="pBar${Date.now()<barLock?' lock':''}">${bar}</div>`:''}</div>`;
  if(scr!==pilScr){pilScr=scr;scrollTo(0,0)}
  if(ph==='setup')dupCheck();
  root.querySelector('details.scd')?.addEventListener('toggle',e=>{scoreOpen=e.target.open});
  root.querySelector('details.ansd')?.addEventListener('toggle',e=>{ansOpen=e.target.open?S.phase==='final'?S.fin.q:S.qId:null});
}
// To samo imię dwa razy = wspólne selfie i pomyłki w punktach, dlatego gra na to nie pozwala
const dupName=L=>{const u=new Set();for(const x of L){const k=pkey(x);if(!k)continue;if(u.has(k))return x.trim();u.add(k)}return''};
function dupCheck(){const d=dupName(draftPlayers||[]),m=root?.querySelector('#dupM');if(!m)return;m.hidden=!d;m.textContent=d?`Imię „${d}” jest dwa razy. Dopisz coś, na przykład „${d} 2” albo pierwszą literę nazwiska.`:'';
  root.querySelectorAll('.plist input').forEach(i=>i.classList.toggle('dup',!!d&&pkey(i.value)===pkey(d)))}
let barSig='',barLock=0,barT=0,pilScr='';
// Najbliżsi (także przy remisie) dostają punkty; wybiera dalej pierwszy z nich
function closest(n,R,k,v,txt){const win=R.filter(r=>r[k]===R[0][k]).map(r=>r.p).filter(id=>n.players.some(x=>x.id===id));
  for(const w of win){n.players.find(x=>x.id===w).score+=v;rec(n,w,true)}
  n.current=win[0];n.last='ok';n.fx={id:uid(),type:'ok',p:win[0],also:win.slice(1),d:v,txt:win.length>1?'REMIS! '+txt.replace(/^.*?!\s*/,''):txt}}
/* --- 100 zjebów, co zniknęło, więcej czy mniej, po nitce --- */
// Gotowe wiersze pytania: bez pustych, tablica od najczęstszej odpowiedzi
function c4Items(q,k){const L=(Array.isArray(q?.items)?q.items:[]).map(r=>(Array.isArray(r)?r:[r]).map(x=>String(x??'').trim()));
  if(k==='ank')return L.map(r=>[r[0],numVal(r[1])||0]).filter(r=>r[0]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  if(k==='znik')return L.map(r=>[r[0]||'❔',r[1]]).filter(r=>r[1]).slice(0,12);
  if(k==='wiem')return L.map(r=>[r[0]||'❔',r[1],numVal(r[2])]).filter(r=>r[1]&&r[2]!=null).slice(0,6);
  return L.map(r=>r[0]).filter(Boolean).slice(0,4)}
const c4Def=k=>({ank:{open:[],x:0,turn:S.current,got:{}},znik:{ph:'wait'},wiem:{k:0,open:0,g:'',res:'',pot:0},nitka:{h:1},zkola:{ph:'turn',turn:S.current,ang:0,f:null,pot:1,used:[],bad:[],msg:['Zakręć kołem!',''],gain:0,out:0,got:{}},czarna:{last:'',log:[],n:0,h:0}})[k];
// pierwszy gracz z koła nie ma kary za pudło, a wybranie siebie liczy się podwójnie, tak samo jak w innych kategoriach
const c4Mul=()=>S.picker?S.selfPick?2:1:0,c4Pts=i=>i===0?3:i===1?2:1;
// TV dostaje tylko to, co już wolno pokazać: reszta odpowiedzi w ogóle do niego nie leci
function c4View(q,k){const L=c4Items(q,k),T={...c4Def(k),...(S.tg||{})},A=S.phase==='answer',w=fam()?r=>Array.isArray(r)?r.map(clean):clean(r):r=>r;
  const items=k==='ank'?L.map((r,i)=>A||T.open.includes(i)?w(r):null):k==='znik'?T.ph==='wait'?[]:L.map(w):k==='wiem'?L.map((r,i)=>w(A||i<=T.open?r:[r[0],r[1],null])):L.map((r,i)=>A||i<T.h?w(r):null);
  return{items,unit:String(q.unit||''),about:!!q.about}}
// każdy ruch zapamiętuje poprzedni stan, więc na pilocie da się go cofnąć
function c4Act(fn){const k=tgK(qOf(S.qId));act(n=>{const {u=[],...was}={...c4Def(k),...(n.tg||{})};n.tg={...JSON.parse(JSON.stringify(was)),u:[...u,was].slice(-14)};fn(n,n.tg)})}
const c4Got=(n,a,b)=>{for(const p of n.players)p.score+=(b?.[p.id]||0)-(a?.[p.id]||0)};
function c4Undo(){act(n=>{const T=n.tg,p=T?.u?.pop();if(!p)return;c4Got(n,T.got,p.got);n.tg={...p,u:T.u};n.fx=null})}
const c4Next=(n,id)=>{const i=n.players.findIndex(p=>p.id===id);return n.players[(i+1)%n.players.length].id};
// koniec tablicy: dalej wybiera ten, kto uzbierał najwięcej
function c4AnkEnd(n){const T=n.tg,W=Object.entries(T.got).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);n.phase='answer';T.end=true;for(const [id] of W)rec(n,id,true);T.top=W[0]?.[0]||null;n.last=W.length?'ok':'none'}
function c4Take(n){const T=n.tg,p=n.players.find(x=>x.id===n.current);T.res='take';n.phase='answer';p.score+=T.pot;n.last='ok';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:T.pot}}
let c4Clk=0;
function c4Click(a,b){
  if(a==='c4Undo')return c4Undo();
  if(Date.now()-c4Clk<350)return;c4Clk=Date.now();
  const q=qOf(S.qId),k=tgK(q),L=c4Items(q,k),i=+b.dataset.n;
  if(a==='c4Open')return c4Act((n,T)=>{if(T.open.includes(i))return;const v=c4Pts(i),p=n.players.find(x=>x.id===T.turn);T.open.push(i);T.got[T.turn]=(T.got[T.turn]||0)+v;p.score+=v;n.fx={id:uid(),type:'plus',p:p.id,d:v};if(T.open.length>=L.length)c4AnkEnd(n);else T.turn=c4Next(n,T.turn)});
  if(a==='c4Miss')return c4Act((n,T)=>{n.fx=null;T.x++;if(T.x>=3)c4AnkEnd(n);else T.turn=c4Next(n,T.turn)});
  if(a==='c4End')return c4Act(n=>{n.fx=null;c4AnkEnd(n)});
  if(a==='c4Start')return c4Act((n,T)=>{const f=mixed(L.map((_,i)=>i)),gone=rnd(f);let o=mixed(f.filter(x=>x!==gone));Object.assign(T,{ph:'look',run:uid(),t0:Date.now(),first:f,ord:o,gone,u:[]})});
  if(a==='c4Hide')return c4Act((n,T)=>{Object.assign(T,{ph:'hide',t0:Date.now(),u:[]})});
  if(a==='c4More'||a==='c4Less')return c4Act((n,T)=>{const x=L[T.k][2],y=L[T.k+1][2],up=a==='c4More';T.g=up?'w':'m';T.open=T.k+1;
    if(up?y>=x:y<=x){T.pot=T.k+1;T.res='ok';if(T.k+2>=L.length){T.auto=1;c4Take(n)}return}
    const p=n.players.find(x=>x.id===n.current),l=(T.k+1)*c4Mul();T.res='bad';T.had=T.pot;T.pot=0;T.loss=l;n.phase='answer';p.score-=l;n.last='bad';rec(n,p.id,false);n.fx={id:uid(),type:'bad',p:p.id,d:-l,txt:rnd(fam()?MOCK_FAM:MOCK)}});
  if(a==='c4Go')return c4Act((n,T)=>{T.k++;T.g='';T.res=''});
  if(a==='c4Take')return c4Act(c4Take);
  if(a==='c4Hint')return c4Act((n,T)=>{T.h=Math.min(4,T.h+1)});
}
// „Co zniknęło?”: 10 sekund patrzenia i zmiana za kurtyną idą same, nawet gdy telefon na chwilę zgasł
setInterval(()=>{if(mode!=='pilot'||S?.phase!=='question'||!S.tg?.t0||tgK(qOf(S.qId))!=='znik')return;const d=Date.now()-S.tg.t0;
  if(S.tg.ph==='look'&&d>C4LOOK*1000+500)act(n=>Object.assign(n.tg,{ph:'hide',t0:Date.now()}));
  else if(S.tg.ph==='hide'&&d>2300)act(n=>Object.assign(n.tg,{ph:'ask',t0:0}))},250);
const C4LOOK=10,C4ASK=15;
const TYL_S=60;let tgOver=null,tylT=0;
const tgHits=T=>T?.n??(T?.m||[]).filter(x=>x>=0).length;
function tylFin(n){const v=n.tg.ok.length,q=qOf(n.qId),p=n.players.find(x=>x.id===n.current);n.phase='answer';n.tg.end=1;
  if(v){p.score+=v;n.last='ok';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:v}}
  else{const l=n.picker?(n.selfPick?2:1)*qLoss(q):0;p.score-=l;n.last='bad';rec(n,p.id,false);n.fx={id:uid(),type:'bad',p:p.id,d:-l,txt:rnd(fam()?MOCK_FAM:MOCK)}}}
/* --- szpieg: wszyscy znają miejsce, jedna losowa osoba nie. S.tg: st (deal = rozdawanie, play = pytania), spy, seen, ord i n (kolejka), ask (kto i na co odpowiada), acc (podejrzenie), clr (oczyszczeni), loc (szpieg zgaduje) --- */
const SPY_P=3,SPY_L=4,SPY_MIN=3;let numDet=null,numX=null,spyPeek=null,spyHold=false,spyDet=false,spyClk=0;
const spyIn=n=>(n?.players||[]).filter(p=>!(n.tg?.st?n.tg.out:n.spyOut||[]).includes(p.id));
const spyCard=(spy,loc,mal)=>mal?spy?'🖌️<b>Ty ściemniasz!</b>Nie znasz hasła. Patrz, co rysują inni, i udawaj, że wiesz.':`🖌️<b>${esc(loc)}</b>To jest hasło. Jedna osoba go nie zna i będzie udawać.`:spy?'🕵️<b>Jesteś szpiegiem!</b>Nie znasz miejsca. Słuchaj innych i udawaj, że wiesz.':`📍<b>${esc(loc)}</b>To jest miejsce. Jedna osoba go nie zna, bo jest szpiegiem.`;
// Pytania prowadzącego, dobre do każdego miejsca. Własne pytania miejsca siedzą w q.items.
const SPQ=['Jak często tam bywasz?','Z kim najlepiej tam iść?','Jak się tam ubrać?','Jaka pora dnia jest tam najlepsza?','Co tam najczęściej słychać?','Jak tam pachnie?','Co warto zabrać ze sobą?','Ile czasu tam się zwykle siedzi?','Ile pieniędzy trzeba mieć przy sobie?','Co tam najbardziej denerwuje?','Czy dzieci się tam nudzą?','Czego nie wypada tam robić?','Da się tam zjeść coś dobrego?','Jak się czujesz, kiedy stamtąd wychodzisz?','Lepiej iść tam w pojedynkę czy w grupie?','Kogo lepiej tam nie zabierać?','Co by było, gdyby nagle zgasło tam światło?','O czym się tam rozmawia?','Jest tam raczej ciepło czy zimno?','Trzeba tam stać w kolejce?','Kto tam rządzi?','Co najłatwiej tam zgubić?','Nadaje się to miejsce na pierwszą randkę?','Można tam przyjść z psem?','Jaka muzyka by tam pasowała?','Czym najlepiej tam dojechać?','Dałoby się tam przespać całą noc?','Jaką minę mają tam ludzie?','Czy babcia czułaby się tam dobrze?','Co robisz tam z rękami?','Ile osób się tam zmieści?','Co warto by tam zmienić?','Ile gwiazdek dajesz temu miejscu i za co?','Co mówisz, kiedy tam wchodzisz?','Czy można tam biegać?','Wolisz to miejsce latem czy zimą?'];
const SPQZ=['Ile promili to tam w sam raz?','Kto z ekipy pierwszy by tam coś odjebał?','Dałoby się tam uprawiać seks?','Za co najszybciej stamtąd wypierdolą?','Poszłoby się tam na kacu?','Da się tam spokojnie wysrać?','Co najłatwiej byłoby stamtąd zajebać?','Trzeba się po tym miejscu umyć?','Jak bardzo wstyd się przyznać, że się tam było?','Kogo z tego pokoju widzisz tam najczęściej?'];
function spyAsk(n,same){const T=n.tg,q=qOf(n.qId),own=(Array.isArray(q?.items)?q.items:[]).map(x=>String(x||'').trim()).filter(Boolean),gen=n.quiz?.style==='family'?SPQ:[...SPQ,...SPQZ];
  if(!same){T.n++}let A=own.filter(t=>!T.used.includes(t)),G=gen.filter(t=>!T.used.includes(t));if(!A.length&&!G.length){T.used=[];A=own;G=gen}
  // na zmianę: pytanie pasujące do miejsca i ogólne, żeby szpieg nie miał za łatwo
  const L=(T.used.length%2?A:G).length?(T.used.length%2?A:G):A.length?A:G,t=rnd(L);T.used.push(t);T.ask={p:T.ord[(T.n-1)%T.ord.length],t}}
function spySeen(v){if(!tgQ(v,k=>k==='szp'||k==='malarz')||S.tg?.run!==v.r||!S.tg.st||S.tg.seen[v.from]||!spyIn(S).some(p=>p.id===v.from))return;act(n=>{n.tg.seen[v.from]=1})}
function spyEnd(n,end,p,d,txt){const T=n.tg,x=p&&n.players.find(y=>y.id===p);n.phase='answer';T.end=end;T.loc=0;if(!x){T.acc=null;n.last='none';n.fx=null;return}
  x.score+=d;n.current=p;n.last=d>0?'ok':'bad';rec(n,p,d>0);n.fx={id:uid(),type:d>0?'ok':'bad',p,d,txt}}
function spyClick(a){
  if(Date.now()-spyClk<350)return;spyClk=Date.now();
  if(a==='spyPeekNo'){spyPeek=null;return pilRender()}
  if(a==='spyPeekOk'){const id=spyPeek;spyPeek=null;spyHold=false;return act(n=>{n.tg.seen[id]=1})}
  if(a==='spyDeal'){spyPeek=null;spyDet=false;return act(n=>{const out=n.tg?.st?n.tg.out:(n.spyOut||[]).filter(id=>n.players.some(p=>p.id===id)),IN=n.players.filter(p=>!out.includes(p.id));if(IN.length<SPY_MIN)return;
    n.fx=null;n.tg={st:'deal',run:uid(),out,spy:rnd(IN).id,seen:{},ord:mixed(IN.map(p=>p.id)),n:0,used:[]}})}
  if(a==='spyGo'){spyPeek=null;return act(n=>{const T=n.tg;if(tgK(qOf(n.qId))==='malarz'){const k=T.ord.length;Object.assign(T,{st:'draw',lines:[],votes:{},i:0,all:k>6?k:2*k});return}T.st='play';spyAsk(n)})}
  if(a==='spyNext')return act(n=>{n.fx=null;spyAsk(n)});
  if(a==='spyOther')return act(n=>{n.fx=null;spyAsk(n,1)});
  if(a==='spyAcc')return act(n=>{n.fx=null;n.tg.acc={}});
  if(a==='spyLoc')return act(n=>{n.fx=null;n.tg.loc=1});
  if(a==='spyNo')return act(n=>{n.tg.acc=null;n.tg.loc=0});
  if(a==='spyChk')return act(n=>{const T=n.tg,{p,to}=T.acc||{},x=n.players.find(y=>y.id===p),z=n.players.find(y=>y.id===to);if(!x||!z)return;
    return to===T.spy?spyEnd(n,'acc',p,SPY_P,'SZPIEG ZŁAPANY!'):spyEnd(n,'acc',p,-SPY_P,`${z.name} nie jest szpiegiem!`)});
  if(a==='spyLocOk')return act(n=>spyEnd(n,'loc',n.tg.spy,SPY_L,'SZPIEG ZGADŁ!'));
  if(a==='spyLocNo')return act(n=>spyEnd(n,'loc',n.tg.spy,-SPY_L,'Szpieg nie ma pojęcia, gdzie jest'));
  if(a==='spyEnd')return act(n=>spyEnd(n,'none'));
}
// Karta z hasłem na pilocie: widać ją tylko, dopóki ktoś trzyma palec
document.addEventListener('pointerdown',e=>{const c=mode==='pilot'&&e.target.closest?.('[data-hold]');if(!c)return;spyHold=true;c.classList.add('on')});
for(const ev of ['pointerup','pointercancel','blur'])addEventListener(ev,()=>{if(!spyHold)return;spyHold=false;document.querySelector('.spyC.on')?.classList.remove('on')});
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('[data-hold]'))e.preventDefault()});
document.addEventListener('toggle',e=>{if(e.target.dataset?.spydet!=null)spyDet=e.target.open;if(e.target.dataset?.numdet!=null)numDet=e.target.open?S?.qId:null},true);
/* --- gra na P: jedna osoba opisuje hasła samymi słowami na P, druga zgaduje. Ile haseł, tyle punktów dla obu --- */
const GP_S=60;
const gpAll=q=>tgK(q)==='tabu'?tabCards(q).map(c=>c[0]):qLines(q);
function gpFin(n){const T=n.tg,v=T.ok.length,N=gpAll(qOf(n.qId)).length,I=[n.current,T.b];n.phase='answer';T.end=1;if(!v){n.last='none';n.fx=null;return}
  for(const id of I){const p=n.players.find(x=>x.id===id);if(p){p.score+=v;rec(n,id,true)}}n.last='ok';n.fx={id:uid(),type:'ok',p:I[0],also:[I[1]],d:v,txt:v===N?'PERFEKCJA!':'PIĘKNIE!'}}
function gpClick(a){
  if(a==='gpShow')return act(n=>{n.tg.show=n.tg.show?0:1});
  if(a==='gpGo')return act(n=>{Object.assign(n.tg,{run:uid(),t0:Date.now(),ord:gpAll(qOf(n.qId)).map((_,i)=>i),ok:[],bad:[],log:[],n:0,was:''})});
  if(a==='gpEnd')return act(gpFin);
  if(Date.now()-tylT<450)return;tylT=Date.now();
  if(a==='gpSkip')return act(n=>{const T=n.tg;T.ord.push(T.ord.shift());T.was='skip';T.n++});
  if(a==='gpOk'||a==='gpBad')return act(n=>{const T=n.tg;const w=a==='gpOk'?'ok':'bad';T[w].push(T.ord.shift());T.log.push(w);T.was=w;T.n++;if(!T.ord.length)gpFin(n)});
}
/* --- pięć gier z gry4.js. Stan w S.tg: malarz {st:deal|draw|vote,spy,ord,lines,i,all,votes}, skala {ph,who,pos}, zakazane słowa jak gra na P, kolejność {put}, globus {pins} --- */
const MAL_P=3,SKA_P=3,SKA_NEAR=5,g5S=v=>String(v??'').trim();let g5Clk=0;
// Liczby z numeru pytania i gry: pilot, TV i telefony mają to samo, a w następnej grze jest inaczej
function g5Rnd(q){let h=2166136261;for(const c of q.id+'|'+(S?.g||''))h=Math.imul(h^c.charCodeAt(0),16777619);return n=>{h=Math.imul(h^(h>>>15),2246822519)>>>0;return h%n}}
const g5Ends=q=>[0,1].map(i=>g5S(q?.ends?.[i])),skaTgt=q=>6+g5Rnd(q)(89);
// zakazane słowa: każda linijka to „hasło: słowo, słowo, słowo”
const tabCards=q=>qLines(q).map(l=>{const i=l.indexOf(':');return i<1?[l]:[l.slice(0,i).trim(),...l.slice(i+1).split(/[,;]/).map(x=>x.trim()).filter(Boolean).slice(0,5)]}).filter(c=>c.length>1);
const kolL=q=>(Array.isArray(q?.items)?q.items:[]).map(r=>[0,1,2].map(i=>g5S(r?.[i]))).filter(r=>r[1]).map(r=>[r[0]||'❔',r[1],r[2]]).slice(0,5);
// kafelki A–E: na którym miejscu powinien stać każdy z nich; nigdy nie leżą od razu dobrze ani dokładnie odwrotnie
function kolOrd(q){const r=g5Rnd(q),o=[0,1,2,3,4];for(let t=0;t<12;t++){for(let i=4;i>0;i--){const j=r(i+1);[o[i],o[j]]=[o[j],o[i]]}if(o.filter((x,i)=>x===i).length<2&&o.join()!=='4,3,2,1,0')break}return o}
const g5Bad=(q,k)=>k==='skala'?g5Ends(q).every(Boolean)?'':'Ta skala nie ma wpisanych obu końców.':k==='tabu'?tabCards(q).length?'':'To pytanie nie ma haseł z zakazanymi słowami.':k==='kolej'?kolL(q).length===5?'':'To pytanie nie ma pięciu rzeczy do ułożenia.':k==='globus'?q?.kraj?'':'To pytanie nie ma wybranego państwa.':k==='stoper'?stoSec(q)?'':'To pytanie nie ma wpisanej liczby sekund, od 5 do 90.':k==='pole'?poleL(q).length===9?'':'To pytanie nie ma sześciu dobrych pól i trzech min.':k==='gluchy'?qLines(q).length?'':'To pytanie nie ma wpisanych haseł.':k==='zkola'?zkoU(q)?'':'To pytanie nie ma wpisanego hasła.':k==='czarna'?g5S(q?.text)&&g5S(q?.answer)?'':'Ta historia nie ma wpisanej treści albo rozwiązania.':isG8(k)?q?.cel&&(!G8M[k].M()||G8M[k].M()[q.cel])?'':'To pytanie nie ma wybranego miejsca.':k==='podaj'?podO(q)?'':'To pytanie nie ma czterech zdjęć z nazwami.':'';
// Podaj mi: w edytorze pierwsze zdjęcie jest dobre, a litery A, B, C, D miesza gra
function podO(q){const L=[0,1,2,3].map(i=>[0,1].map(j=>g5S(q?.items?.[i]?.[j])));if(L.some(r=>!r[0]||!r[1]))return null;const r=g5Rnd(q),I=[0,1,2,3];for(let i=3;i>0;i--){const j=r(i+1);[I[i],I[j]]=[I[j],I[i]]}return{L:I.map(i=>L[i][0]),im:I.map(i=>L[i][1]),ok:I.indexOf(0)}}
function g5View(q,k){const A=S.phase==='answer',T=S.tg||{},w=t=>fam()?clean(t):t;
  if(k==='zkola'){const u=zkoU(q);return u?{k:u.k,L:window.ZQ_ZKOLA.zakryj(u.R,T.used||[],A)}:{}}
  if(k==='czarna')return{hints:czaH(q).slice(0,T.h||0).map(w),...(A?{sol:w(g5S(q.answer))}:{})};
  if(k==='podaj'){const o=podO(q),m=g5S(q.text).match(/^(Podaj mi|Podajcie mi|Zrób mi|Wymuruj mi|Połącz mi to na|Uszyj mi)\s+(.+)$/i);return o?{przed:m?w(m[1]):'',co:w(m?m[2]:g5S(q.text)),op:o.im,...(A?{nz:o.L.map(w),ok:o.ok,note:w(g5S(q.note))}:{})}:{}}
  // miejsce leci do TV, gdy nikt już nie może ruszyć pinezki: TV wczytuje wtedy obrazki odpowiedzi
  if(isG8(k))return A?{cel:q.cel,nazwa:w(g5S(q.answer)),note:w(g5S(q.note))}:T.ph==='work'?{age:Date.now()-T.t0,len:CIA_S}:T.ph==='pins'?{pre:q.cel}:{};
  if(k==='stoper')return A?{sec:stoSec(q)}:T.ph==='run'?{age:Date.now()-T.t0}:{};
  if(k==='pole'){const L=poleL(q),o=L.length===9?poleOrd(q):[];return{tiles:o.map(i=>w(L[i])),...(A?{map:o.map(i=>i>5?'bad':'ok')}:{})}}
  if(k==='gluchy')return gluView(T,w);
  if(k==='malarz')return{loc:w(q.answer||'')};
  if(k==='skala')return{ends:g5Ends(q).map(w),tgt:skaTgt(q)};
  if(k==='tabu'){const C=tabCards(q);return{text:'',n:C.length,card:!A&&T.run&&T.ord?.length?C[T.ord[0]].map(w):null}}
  if(k==='kolej'){const L=kolL(q),o=L.length===5?kolOrd(q):[];return{ends:g5Ends(q).map(w),tiles:o.map(i=>[L[i][0],w(L[i][1])]),...(A?{val:o.map(i=>w(L[i][2])),ord:o}:{})}}
  return A?{kraj:q.kraj}:{}}
// Mapa świata (59 KB) i miejsca na ciele (128 KB) dochodzą dopiero, gdy są potrzebne
const dolacz=(src,is)=>{let p=null;return()=>is()?Promise.resolve():p||(p=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src+'?'+(document.querySelector('script[src*="game.js"]')?.src.split('?')[1]||'');s.onload=ok;s.onerror=()=>{s.remove();setTimeout(()=>{p=null},3000);no()};document.head.append(s)}))};
const swiat=dolacz('swiat.js',()=>window.ZQ_SWIAT),miejsca=dolacz('cialo/miejsca3d.js',()=>window.ZQ_M3),domM=dolacz('dom/miejsca.js',()=>window.ZQ_DOM_M),buzM=dolacz('buzia/miejsca.js',()=>window.ZQ_BUZ_M),dolDraw=f=>f().then(()=>draw()).catch(()=>setTimeout(draw,3500));
// i: ikonka, M: miejsca, mam: ich wczytanie, pin i licz: sprawdzenie pinezki z telefonu i punkty, op: co widzi prowadzący przy pudle
const G8M={cialo:{i:'🦴',M:()=>window.ZQ_M3,mam:miejsca,co:'Miejsce',pin:v=>window.ZQ_CIALO3.pin(v),licz:(c,L,v)=>window.ZQ_CIALO3.wynik(c,L,v),op:x=>x.d+' cm obok',gdzie:'Gdzie to jest? ▶',wcz:'⏳ Wczytuję ciało…'},
 dom:{i:'🏠',M:()=>window.ZQ_DOM_M,mam:domM,co:'Miejsce',pin:v=>window.ZQ_PIN.pin('dom',v),licz:(c,L,v)=>window.ZQ_PIN.wynik('dom',c,L,v),op:x=>x.op,gdzie:'Gdzie to jest? ▶',wcz:'⏳ Wczytuję dom…'},
 buzia:{i:'💄',M:()=>window.ZQ_BUZ_M,mam:buzM,co:'Miejsce',pin:v=>window.ZQ_PIN.pin('buzia',v),licz:(c,L,v)=>window.ZQ_PIN.wynik('buzia',c,L,v),op:x=>x.op,gdzie:'Gdzie to jest? ▶',wcz:'⏳ Wczytuję buzię…'}};
const swiatDraw=()=>{if(!window.ZQ_SWIAT)dolDraw(swiat)};
/* --- ostatnia runda (final.js, tron.js): cała gra daje tylko przewagę na start, a wygrywa ten, kto pierwszy dojdzie do 8. Pytania z odpowiedziami A, B, C, D z kategorii z flagą fin.
   Stan S.fin: {look,ph:start|adv|q|show|go|win,rd:{id:1},pos,d,no,q,run,t0,used,pick:{id:nr},fix,ok,duel,nx,prev,win,w0,plain,back}. Do TV i telefonów leci tylko view.fin. --- */
const FIN_TOP=8,FIN_S=20,FIN_N={schody:['Schody do tronu','schodek','schodki','schodków'],kufle:['Pełny kufel','kreska','kreski','kresek']};
const finQs=()=>qs.filter(q=>{const c=catOf(q.cat);return cFlag(c,'fin')&&inQuiz(c)&&q.text&&!q.imageId&&!q.audioId&&!q.videoId&&qOK(q)&&optsOf(q)});
const finLeft=F=>{const u=new Set(F?.used||[]);return finQs().filter(q=>!u.has(q.id))};
const finDbl=(F,id)=>!F.duel&&Math.max(...S.players.map(p=>F.pos[p.id]||0))-(F.pos[id]||0)>1;
const finWho=F=>S.players.filter(p=>!F.duel||F.duel.includes(p.id));
const finNm=L=>L.map(p=>p.name).join(', ').replace(/, ([^,]*)$/,' i $1');
const finTop=()=>[...S.players].sort((a,b)=>b.score-a.score);
const finKr=(F,n)=>n+' '+FIN_N[F.look][n===1?1:n%10>1&&n%10<5&&(n<12||n>14)?2:3];
const finNow=()=>!['final','end'].includes(S?.phase)?null:mode==='tv'?S.view?.fin:S.fin;
function finView(){const F=S?.fin;if(!F?.ph||!['final','end'].includes(S.phase))return null;
  const {look,ph,rd,pos,d,no,run,duel,nx,win,plain,fix}=F,o={look,ph,rd,pos,d,no,run,duel,nx,win,plain,fix},q=(ph==='q'||ph==='show')&&qOf(F.q),w=t=>fam()?clean(t):t;
  if(q){Object.assign(o,{text:w(q.text),opts:optsOf(q).L.map(w),sent:Object.keys(F.pick),len:FIN_S,x2:finWho(F).filter(p=>finDbl(F,p.id)).map(p=>p.id)});if(ph==='show')Object.assign(o,{ok:F.ok,pick:F.pick})}
  if(ph==='q')o.age=Date.now()-F.t0;if(ph==='win')o.age=Date.now()-F.w0;return o}
// Zawsze kufle z lwem barmanem, to symbol tego quizu (schody zostają w kodzie, ale gra ich nie losuje)
function finNew(n){n.skNp=null;n.fin={look:'kufle',ph:'start',rd:{},pos:{},d:{},no:0,used:n.fin?.used||[],pick:{},back:n.phase};n.menu=false;n.phase='final'}
function finAsk(n,q){const F=n.fin;Object.assign(F,{ph:'q',q:q.id,used:[...F.used,q.id],run:uid(),t0:Date.now(),pick:{},d:{},fix:0,ok:null,prev:null,nx:null})}
function finGo(n){const F=n.fin,hit=id=>F.pick[id]===F.ok;F.prev={pos:F.pos,duel:F.duel||null};F.d={};F.ph='go';F.nx=null;
  if(F.duel){const R=F.duel.filter(hit);if(R.length===1)F.nx=R[0];else if(R.length)F.duel=R;return}
  const pos={...F.pos};for(const p of n.players)if(hit(p.id)){const a=F.pos[p.id]||0,b=Math.min(FIN_TOP,a+(finDbl(F,p.id)?2:1));pos[p.id]=b;F.d[p.id]=b-a}
  F.pos=pos;const W=n.players.filter(p=>pos[p.id]>=FIN_TOP).map(p=>p.id);if(W.length===1)F.nx=W[0];else if(W.length)F.duel=W}
// pytania się skończyły: wygrywa ten, kto zaszedł najdalej, a przy remisie ma więcej punktów z gry
const finBest=F=>[...finWho(F)].sort((a,b)=>(F.pos[b.id]||0)-(F.pos[a.id]||0)||b.score-a.score)[0];
// kolejność na koniec: ostatnia runda, skrót wieczoru, podium, a na samym końcu lew oddaje tron i dziękuje za grę
function finWin(n,id){const F=n.fin;F.last={nx:F.nx||null};Object.assign(F,{win:id,nx:id})}
function finTron(n){Object.assign(n.fin,{ph:'win',w0:Date.now(),run:uid()});n.phase='final'}
function finBack(n){const F=n.fin;
  if(n.phase==='end'){n.phase='final';F.nx=F.last?.nx||null;F.win=null;return}
  if(F.plain){n.phase='end';n.fin=null;return}
  if(F.ph==='win'){F.ph='go';n.phase='end'}
  else if(F.ph==='go'){F.ph='show';F.pos=F.prev.pos;F.duel=F.prev.duel;F.nx=null;F.d={}}
  else if(F.ph==='show'){F.ph='q';F.fix=1;F.t0=Date.now()-(FIN_S+1)*1000}
  else if(F.ph==='q'){F.no--;F.ph=F.no?'go':'adv';F.d={};F.prev=null;F.nx=null}
  else if(F.ph==='adv'){F.ph='start';F.pos={};F.d={}}
  else{n.phase=F.back||'pick';n.fin={used:F.used};n.re=uid()}}
function finGot(v){const F=S?.phase==='final'&&finNow();if(!F||F.ph==='win')return true;if(v.k==='gin')return!!F.rd?.[v.from];if(v.k==='gout')return!F.rd?.[v.from];
  return v.k!=='fa'||F.ph!=='q'||!!F.fix||F.run!==v.r||(F.sent?F.sent.includes(v.from):F.pick[v.from]!=null)}
function finIn(v){if(finGot(v)||!S.players.some(p=>p.id===v.from))return;
  if(v.k==='fa'){if(Number.isInteger(v.i)&&v.i>=0&&v.i<4&&finWho(S.fin).some(p=>p.id===v.from))act(n=>{n.fin.pick[v.from]=v.i});return}
  act(n=>{const rd={...n.fin.rd};if(v.k==='gin')rd[v.from]=1;else delete rd[v.from];n.fin.rd=rd})}
function finPil(B){
  const F=S.fin,ph=F.ph,P=finWho(F),chips=(L,f)=>`<div class="pick c2">${L.map(p=>`<button type="button" disabled style="--c:${esc(p.color)};opacity:1">${esc(p.name)} <small style="white-space:nowrap">${f(p)}</small></button>`).join('')}</div>`,
    tab=()=>chips([...S.players].sort((a,b)=>(F.pos[b.id]||0)-(F.pos[a.id]||0)||b.score-a.score),p=>`${F.pos[p.id]||0} z ${FIN_TOP}`);
  if(ph==='win')return{bk:['finBack','Podium'],h:`<h2>👑 ${esc(pl(F.win)?.name)} na tronie</h2><p class="lead">Na TV lew oddaje tron i dziękuje za grę. To już koniec wieczoru.</p>`,bar:B('newgame','Nowa gra','',' data-sure="1"')};
  if(ph==='start'){const n=S.players.filter(p=>F.rd[p.id]).length,q=finLeft(F).length;
    return{bk:['finBack','Wróć do gry'],h:`<h2>Ostatnia runda</h2><p class="lead"><b>${FIN_N[F.look][0]}.</b> Punkty z gry dają tylko przewagę na start, wygrać może każdy.</p><div class="box"><div class="lab">📱 Telefony gotowe: ${n} z ${S.players.length}</div><div class="note">Każdy skanuje kod z TV i klika swoje imię. Kto nie ma telefonu, powie odpowiedź Tobie.</div>${chips(S.players,p=>F.rd[p.id]?'✓':'⏳')}</div>${q<10?`<div class="box penBox"><div class="lab">Mało pytań: ${q}</div><div class="note">Najlepiej mieć zaznaczone 12 lub więcej. Jak się skończą, wygra ta osoba, która zaszła najdalej.</div></div>`:''}`,bar:B('finAdv',`▶ Rozdaj przewagę<small>telefony: ${n} z ${S.players.length}</small>`)}}
  if(ph==='adv')return{bk:['finBack','Telefony'],h:`<h2>${FIN_N[F.look][0]}</h2><p class="lead">Przewaga za punkty z gry: 1. miejsce ${finKr(F,3)}, 2. miejsce 2, 3. miejsce 1. Wygrywa ta osoba, która pierwsza ma ${FIN_TOP}.</p><div class="box"><div class="lab">Start</div>${tab()}</div>`,bar:B('finAsk','Pierwsze pytanie ▶')};
  const q=qOf(F.q),O=q&&optsOf(q),L=O?O.L.map(t=>fam()?clean(t):t):[],abc=i=>`${'ABCD'[i]}. ${esc(L[i])}`,head=F.duel?`Dogrywka: ${esc(finNm(P))}`:`Pytanie ${F.no}`;
  if((ph==='q'||ph==='show')&&!O)return{bk:null,h:`<h2>${head}</h2><p class="lead">Wczytuję pytanie…</p>`,bar:''};
  if(ph==='q'){const miss=P.filter(p=>F.pick[p.id]==null),man=p=>F.fix||!F.rd[p.id],
      row=p=>`<div class="finR" style="--c:${esc(p.color)}"><b>${esc(p.name)}</b>${L.map((_,i)=>`<button type="button" data-a="finPut" data-p="${esc(p.id)}" data-n="${i}" class="${F.pick[p.id]===i?'on':''}" aria-label="${esc(p.name)}: ${'ABCD'[i]}">${'ABCD'[i]}</button>`).join('')}</div>`,M=P.filter(man),T=P.filter(p=>!man(p));
    return{bk:F.fix?null:['finBack','Cofnij'],h:`<h2>${head}</h2><details class="ansd"${ansOpen===F.q?' open':''}><summary><span class="s0">👁 Podejrzyj odpowiedź</span><span class="s1">👁 Schowaj odpowiedź</span><small>widzisz ją tylko Ty</small></summary><div class="box"><div class="val ans">${abc(O.ok)}</div>${q.note?`<div class="note">${esc(q.note)}</div>`:''}</div></details>
      <div class="box"><div class="lab">Pytanie${F.fix?'':` <b id="pTimer" class="pT" data-from="${esc(F.run)}" data-len="${FIN_S}">${FIN_S} s</b>`}</div><div class="val">${esc(fam()?clean(q.text):q.text)}</div><div class="note">${L.map((_,i)=>abc(i)).join('<br>')}</div></div>
      ${M.length?`<div class="box"><div class="lab">${F.fix?'Popraw odpowiedzi':'Bez telefonu: kliknij, co mówią'}</div>${M.map(row).join('')}</div>`:''}${T.length?`<div class="box"><div class="lab">📱 Na telefonach</div>${chips(T,p=>F.pick[p.id]!=null?'✓':'⏳')}<details class="finX"><summary>Komuś padł telefon? Kliknij za niego</summary>${T.map(row).join('')}</details></div>`:''}${F.fix?'':`<div class="mini">${B('finSkip','🔁 Inne pytanie','alt')}</div>`}`,
      bar:B('finShow',`Pokaż odpowiedź ▶<small>${miss.length?'czekamy: '+esc(miss.length<4?finNm(miss):miss.length+' z '+P.length):'wszyscy odpowiedzieli'}</small>`,miss.length&&!F.fix?'alt':'')}}
  if(ph==='show'){const G=P.filter(p=>F.pick[p.id]===F.ok),Z=P.filter(p=>F.pick[p.id]!==F.ok);
    return{bk:['finBack','Popraw odpowiedzi'],h:`<h2>${head}</h2><div class="box"><div class="lab">Odpowiedź</div><div class="val ans">${abc(F.ok)}</div>${q?.note?`<div class="note">${esc(q.note)}</div>`:''}</div><div class="box"><div class="lab">✓ Dobrze</div><div class="val">${G.length?esc(finNm(G)):'Nikt'}</div>${Z.length?`<div class="lab" style="margin-top:10px">✗ Źle albo bez odpowiedzi</div><div class="note">${esc(finNm(Z))}</div>`:''}</div>`,bar:B('finGo',F.duel?'Kto wygrał? ▶':'Kto idzie dalej? ▶')}}
  const e=!F.nx&&!finLeft(F).length,w=pl(F.nx)||e&&finBest(F),mx=Math.max(...S.players.map(p=>F.pos[p.id]||0)),lead=S.players.filter(p=>(F.pos[p.id]||0)===mx);
  return{bk:F.prev?['finBack','Cofnij']:null,h:`<h2>${w?`👑 ${esc(w.name)} wygrywa!`:F.duel?'Dogrywka!':'Kto idzie dalej'}</h2><p class="lead">${e?`Pytania się skończyły, więc wygrywa ta osoba, która zaszła najdalej.`:w?`Dalej ${skrBylo()?'będzie podium':'puść podsumowanie wieczoru. Po nim podium włączy się samo'}, a na samym końcu lew odda tron.`:F.duel?`${esc(finNm(P))} walczą o tron. Wygrywa ta osoba, która jako jedyna odpowie dobrze.`:`${lead.length>1?(lead.length>3?`Łeb w łeb, na czele ${lead.length===4?'są 4 osoby':'jest '+lead.length+' osób'}`:'Łeb w łeb: '+esc(finNm(lead))):'Prowadzi '+esc(lead[0].name)}. Kto traci 2 lub więcej, za dobrą odpowiedź idzie podwójnie.`}</p><div class="box"><div class="lab">${FIN_N[F.look][0]}</div>${tab()}</div>${w?`<div class="mini">${skrBylo()?B('finSkr','🎞️ Podsumowanie jeszcze raz','alt'):B('finCrown','⏭ Bez podsumowania, od razu podium','alt')}</div>`:''}`,
    bar:w?skrBylo()?B('finCrown','🏆 Podium i nagrody ▶'):B('finSkr','🎞️ Pokaż podsumowanie ▶'):B('finAsk',F.duel?'Pytanie dogrywki ▶':'Następne pytanie ▶')}}
function finClick(a,b){const F=S.fin;
  if(a==='finNew')return act(n=>{penAdd(n);n.pen=null;n.penDue=null;n.sk=null;finNew(n)});
  if(a==='finPlain'){if(F?.win&&F.ph==='go')return act(finTron);const [x,y]=finTop();if(!x||y&&y.score===x.score)return;return act(n=>{n.fin={look:'schody',ph:'win',plain:1,win:x.id,nx:x.id,w0:Date.now(),run:uid(),rd:{},pos:{},d:{},used:[],pick:{}};n.phase='final'})}
  if(!F?.ph)return;
  if(a==='finBack')return act(finBack);
  if(a==='finAdv'&&F.ph==='start'){const R=[...new Set(S.players.map(p=>p.score))].sort((x,y)=>y-x);return act(n=>{const G=n.fin;G.ph='adv';for(const p of n.players)G.pos[p.id]=G.d[p.id]=Math.max(0,3-R.indexOf(p.score))})}
  if(a==='finAsk'&&(F.ph==='adv'||F.ph==='go')||a==='finSkip'&&F.ph==='q'){const q=rnd(finLeft(F));if(!q){toast('Nie ma już innych pytań');return}return act(n=>{if(a==='finAsk')n.fin.no++;finAsk(n,q)})}
  if(a==='finPut'&&F.ph==='q'){const id=b.dataset.p,i=+b.dataset.n;return act(n=>{const K=n.fin.pick;if(K[id]===i)delete K[id];else K[id]=i})}
  if(a==='finShow'&&F.ph==='q'){const O=optsOf(qOf(F.q));return act(n=>{n.fin.ph='show';n.fin.ok=O.ok;n.fin.fix=0})}
  if(a==='finGo'&&F.ph==='show')return act(finGo);
  if((a==='finCrown'||a==='finSkr')&&F.ph==='go'){const w=F.nx||finBest(F).id;return a==='finSkr'&&skrGo(w,true)||act(n=>{finWin(n,w);n.phase='end'})}}
// Ekran na TV: osobna warstwa nad całą sceną. Zegar i zakończenie liczą się od wieku z pilota, więc odświeżenie TV niczego nie zaczyna od nowa.
let finR={k:'',t:0},finK='',finP='';
function tvFinal(){
  const tv=document.querySelector('.tv'),M=window.ZQ_C4,F=S?.phase==='final'&&S.view?.fin;if(F&&['q','show'].includes(F.ph)&&!F.opts)return;let b=tv?.querySelector(':scope>.fnB');
  if(!F||!M||!window.ZQ_FINAL){if(b){b.querySelector('.tS,.ltS')?.__stop?.();b.remove()}finK=finP='';return}
  M.sfx=sfx;M.qr=qrSVG;const pics=S.players.map(p=>(picOf(p)||'').length).join(),key=JSON.stringify([{...F,age:0},pics]);if(b&&key===finK)return;
  if(b&&finP&&finP.split('|')[1]!==pics){b.querySelector('.tS,.ltS')?.__stop?.();b.replaceChildren()}
  if(!b){tv.insertAdjacentHTML('beforeend','<div class="fnB on"></div>');b=tv.lastElementChild;finP=''}
  const was=finP.split('|')[0],R=F.run+F.ph;finK=key;finP=F.ph+(F.nx?'!':'')+'|'+pics;if(F.age!=null&&finR.k!==R)finR={k:R,t:Date.now()-F.age};
  const L=finTop(),best=L[0]&&!F.plain&&L[0].id!==F.win?{name:L[0].name,pts:L[0].score}:null;
  window.ZQ_FINAL.show(b,{...F,nal:F.look==='kufle'&&!F.plain?1:0,pl:L.map(p=>({id:p.id,name:p.name,color:p.color,pts:p.score,pos:F.pos[p.id]||0,d:F.d[p.id]||0,face:faceHTML(p)})),t0:finR.t,w0:finR.t,best,v:1,fam:fam()});
  if(was&&was.replace('!','')!==F.ph){if(F.ph==='show')F.sent.some(id=>F.pick[id]===F.ok)?sfx.ok():sfx.bad();else if(F.ph!=='win')sfx.whoosh()}}
// Wiadomości z telefonów: line = kreska, mv = głos na malarza, pos = wskazówka, geo = pinezka, gin i gout = gotowość, stop = czas stopera, gw = rysunek albo opis, cia = pinezka na ciele. Telefon i TV powtarzają je, aż pilot potwierdzi.
let g5Buf={},stAt=Date.now();
function g5Got(v){if(v.q==='fin')return finGot(v);const T=S?.tg||{};if(S?.phase!=='question'||v.q!==S.qId)return true;const k=v.k;
  if(k==='line')return T.st!=='draw'||T.run!==v.r||T.i!==v.i;if(k==='mv')return T.st!=='vote'||T.run!==v.r||T.votes?.[v.from]===v.to;
  if(k==='pos')return T.ph!=='guess'||T.pos?.[v.from]===v.v;
  if(k==='gin')return!!T.ph||!!T.rd?.[v.from];if(k==='gout')return!!T.ph||!T.rd?.[v.from];if(k==='stop')return T.ph!=='run'||T.run!==v.r||T.sent?.[v.from]!=null;if(k==='gw')return T.ph!=='work'||T.run!==v.r||T.i!==v.i||!!T.sent?.[v.from];
  if(k==='cia'){const p=T.pins?.[v.from];return T.ph!=='work'||T.run!==v.r||!!p&&p.s===v.s&&p.x===v.x&&p.y===v.y&&(p.w||0)===(v.w||0)}
  if(k==='geo'){const p=T.pins?.[v.from];return !!p&&p.lat===v.lat&&p.lon===v.lon}return true}
setInterval(()=>{if(mode!=='tv'||!chan)return;for(const [k,b] of Object.entries(g5Buf))if(g5Got(b.v)||b.n++>5)delete g5Buf[k];else chan.send({type:'broadcast',event:'g5',payload:b.v})},2500);
const g5Line=p=>{const c=(x,m)=>Math.max(0,Math.min(m,Math.round(x)));return Array.isArray(p)&&p.length&&p.length<=120&&p.every(a=>Array.isArray(a)&&isFinite(a[0])&&isFinite(a[1]))?p.map(a=>[c(a[0],1000),c(a[1],700)]):null};
// kolor gracza, trochę ciemniejszy, żeby żółty było widać na kartce (tak samo w vote.html)
const malInk=c=>/^#[0-9a-f]{6}$/i.test(c||'')?'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.7).toString(16).padStart(2,'0')).join(''):'#111';
const malTurn=T=>T.ord[T.i%T.ord.length];
function g5In(v){if(v?.q==='fin')return finIn(v);if(!v?.from||!S?.players?.some(p=>p.id===v.from)||g5Got(v))return;const k=tgK(qOf(S.qId)),T=S.tg||{},IN=T.ord||[];
  if(k==='malarz'&&v.k==='line'){const d=g5Line(v.p);if(d&&v.from===malTurn(T))act(n=>{const T=n.tg;T.lines.push({p:v.from,i:T.i,d});if(++T.i>=T.all)T.st='vote'})}
  else if(k==='malarz'&&v.k==='mv'){if(v.from!==v.to&&IN.includes(v.from)&&IN.includes(v.to))act(n=>{n.tg.votes={...n.tg.votes,[v.from]:v.to}})}
  else if(k==='skala'&&v.k==='pos'){if(v.from!==T.who&&isFinite(v.v))act(n=>{n.tg.pos={...n.tg.pos,[v.from]:Math.max(0,Math.min(100,Math.round(v.v)))}})}
  else if((k==='stoper'||k==='gluchy'||isG8(k))&&(v.k==='gin'||v.k==='gout'))act(n=>{const rd={...n.tg?.rd};if(v.k==='gin')rd[v.from]=1;else delete rd[v.from];n.tg={...n.tg,rd}})
  else if(k==='stoper'&&v.k==='stop'){if(v.ms>=1000&&v.ms<6e5)act(n=>{n.tg.sent[v.from]=Math.round(v.ms)})}
  else if(k==='gluchy'&&v.k==='gw'){if(IN.includes(v.from))act(n=>gluPut(n,v.from,T.i%2?{x:g5S(v.x).replace(/\s+/g,' ').slice(0,60)}:{d:window.ZQ_RYS.ok(v.d)?v.d:''}))}
  else if(isG8(k)&&v.k==='cia'){const p=G8M[k].pin(v);if(p)act(n=>{n.tg.pins={...n.tg.pins,[v.from]:p}})}
  else if(k==='globus'&&v.k==='geo'&&isFinite(v.lat)&&isFinite(v.lon))act(n=>{n.tg={...(n.tg||{}),pins:{...(n.tg?.pins||{}),[v.from]:{lat:+v.lat,lon:+v.lon}}}})}
function malEnd(n){const T=n.tg,got={},pts={};for(const [a,b] of Object.entries(T.votes)){got[b]=(got[b]||0)+1;if(b===T.spy)pts[a]=MAL_P}
  const V=Object.values(got),mx=Math.max(...V),hit=got[T.spy]===mx&&V.filter(x=>x===mx).length===1;let W=Object.keys(pts);if(!hit){pts[T.spy]=MAL_P;W=[T.spy,...W]}
  for(const id of W){n.players.find(x=>x.id===id).score+=MAL_P;rec(n,id,true)}Object.assign(T,{got,pts,hit,top:W[0]});n.phase='answer';n.current=W[0];n.last='ok';n.fx={id:uid(),type:'ok',p:W[0],also:W.slice(1),d:MAL_P,txt:hit?'MALARZ ZŁAPANY!':'ALE ŚCIEMA!'}}
/* --- stoper, pole minowe, głuchy telefon (ekrany w gry6.js). Stan: stoper {rd,ph:run,run,t0,sent:{id:ms},res}, pole {open,pot,res},
   głuchy {rd,ph:work|show,run,ord,n,i,t0,sent,wd,W,no,open,R,got}: łańcuch c zaczyna ord[c], a etap i robi w nim ord[c+i] --- */
const GLU_MIN=3,GLU_S=[45,25],stoSec=q=>{const v=numVal(q?.answer);return v>=5&&v<=90?Math.round(v):0};
// pole minowe: w pytaniu najpierw sześć dobrych pól, potem trzy miny, a gra sama je miesza
const poleL=q=>{const L=(Array.isArray(q?.items)?q.items:[]).slice(0,9).map(x=>g5S(Array.isArray(x)?x[0]:x));return L.every(Boolean)?L:[]};
function poleOrd(q){const r=g5Rnd(q),o=[0,1,2,3,4,5,6,7,8];for(let i=8;i>0;i--){const j=r(i+1);[o[i],o[j]]=[o[j],o[i]]}return o}
function poleTake(n,res){const T=n.tg,p=n.players.find(x=>x.id===n.current);T.res=res;p.score+=T.pot;n.phase='answer';n.last='ok';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:T.pot,txt:res==='all'?'CZYSTE POLE!':'W PORĘ!'}}
// Hasła na rundę: z tego pytania, a gdy graczy jest więcej, brakujące z innych pytań tej kategorii
function gluWords(q,m){const L=mixed(qLines(q)),U=new Set(L.map(pkey));if(L.length<m)for(const w of mixed(qs.filter(x=>x.cat===q.cat&&x.id!==q.id).flatMap(qLines)))if(!U.has(pkey(w))){U.add(pkey(w));L.push(w)}
  return Array.from({length:m},(_,i)=>L[i%L.length])}
const gluC=(T,id)=>{const m=T.ord.length;return(T.ord.indexOf(id)-T.i%m+m)%m},gluWho=(T,c)=>Array.from({length:T.n},(_,s)=>T.ord[(c+s)%T.ord.length]);
function gluView(T,w){
  if(T.ph==='work'){const give={};for(const id of T.ord)if(!T.sent[id]){const c=gluC(T,id),L=T.W[c];give[id]=!T.i?{w:w(T.wd[c])}:T.i%2?{d:L[T.i-1]?.d||''}:{x:w(L[T.i-1]?.x||L[T.i-3]?.x||T.wd[c])}}return{text:'',age:Date.now()-T.t0,len:GLU_S[T.i%2],give}}
  if(T.ph==='show'){const by=gluWho(T,T.no);return{text:'',word:w(T.wd[T.no]),L:T.W[T.no].slice(0,T.open).map((x,i)=>i%2?{k:'t',by:by[i],x:w(x.x||'Bez opisu')}:{k:'d',by:by[i],d:x.d})}}
  return{text:''}}
function gluNext(n){const T=n.tg;T.W.forEach(L=>{if(!L[T.i])L[T.i]=T.i%2?{x:''}:{d:''}});if(++T.i>=T.n)Object.assign(T,{ph:'show',no:0,open:0,R:{},sent:{}});else Object.assign(T,{sent:{},t0:Date.now()})}
function gluPut(n,id,x){const T=n.tg;T.W[gluC(T,id)][T.i]=x;T.sent[id]=1;if(T.ord.every(p=>T.sent[p]))gluNext(n)}
function gluPts(n,c,d){const T=n.tg;for(const id of gluWho(T,c)){const p=n.players.find(x=>x.id===id);if(p){T.got[id]=(T.got[id]||0)+d;p.score+=d}}}
// koniec: dalej wybiera ten, kto uratował najwięcej haseł
function gluEnd(n){const T=n.tg,W=Object.entries(T.got).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);n.phase='answer';for(const [id] of W)rec(n,id,true);T.top=W[0]?.[0]||null;if(T.top)n.current=T.top;n.last=W.length?'ok':'none'}
// czyjś telefon zgasł albo stracił zasięg: 8 sekund po czasie gra idzie dalej sama
setInterval(()=>{const T=S?.tg;if(mode==='pilot'&&S?.phase==='question'&&T?.W&&T.ph==='work'&&Date.now()-T.t0>(GLU_S[T.i%2]+8)*1000)act(gluNext)},1000);
/* --- hasło z koła i czarne historie (ekrany w gry7.js). Stan: zkola {ph:turn|run|let|say|end,turn,ang,f,pot,used,bad,msg,gain,out,got,w:[kiedy,co]}, czarna {last,log,n,h}.
   Zakryte litery, podpowiedzi i rozwiązanie nie lecą do TV przed odkryciem. Koło losuje pilot, a TV tylko je kręci. --- */
const ZKO_MAX=6,ZKO_BAD=2,CZA_P=3,CZA_H=2;let zkoMem=[];
function zkoU(q){const Z=window.ZQ_ZKOLA,x=g5S(fam()?clean(q?.answer):q?.answer);if(!Z||!/[a-ząćęłńóśźż]/i.test(x))return null;if(zkoMem[0]!==x)zkoMem=[x,Z.uloz(x)];return zkoMem[1]}
// w haśle z koła gra się po kolei, więc na pasku punktów i na pilocie świeci osoba, która teraz kręci
const zkoTurn=()=>S?.phase==='question'&&S.tg?.turn&&tgK(qOf(S.qId))==='zkola'?S.tg.turn:S?.current;
const zkoS=u=>[...new Set([...u.R.join('')].map(window.ZQ_ZKOLA.baza).filter(c=>window.ZQ_ZKOLA.ABC.includes(c)))],zkoAll=(T,u)=>zkoS(u).every(c=>T.used.includes(c)),czaH=q=>(Array.isArray(q?.items)?q.items:[]).slice(0,CZA_H).map(x=>g5S(Array.isArray(x)?x[0]:x)).filter(Boolean),czaP=T=>CZA_P-(T.h||0);
// co się dzieje samo, gdy minie czas: koło staje, kolejka przechodzi dalej albo ostatnia litera kończy hasło
const zkoW=(T,ms,x)=>{T.w=[Date.now()+ms,x]};
function zkoGo(n){const T=n.tg,x=T.w[1],u=zkoU(qOf(n.qId));delete T.w;n.fx=null;if(!u)return;
  if(x==='win')return zkoWin(n);
  if(x==='next'){T.turn=c4Next(n,T.turn);return void Object.assign(T,{ph:'turn',f:null,gain:0,out:0,msg:[`Teraz kręci ${n.players.find(p=>p.id===T.turn)?.name}`,'']})}
  const f=T.f=T.hit;delete T.hit;T.ph='turn';
  if(f==='B'){Object.assign(T,{pot:1,out:1,msg:['Bankrut! W puli zostaje 1 punkt','z']});return zkoW(T,2600,'next')}
  if(f==='S'){Object.assign(T,{out:1,msg:['Stop! Tracisz kolejkę','z']});return zkoW(T,2400,'next')}
  if(f==='G'){const c=rnd(zkoS(u).filter(c=>!T.used.includes(c)));T.used.push(c);T.msg=[`Litera gratis: ${c}. Grasz dalej!`,'g'];if(zkoAll(T,u))zkoW(T,1400,'win');return}
  Object.assign(T,{ph:'let',msg:[`Podaj literę, spółgłoska +${f}`,'']})}
function zkoWin(n){const T=n.tg,p=n.players.find(x=>x.id===T.turn);Object.assign(T,{ph:'end',f:null,gain:T.pot,out:0,msg:['Mamy hasło!','g']});p.score+=T.pot;n.current=p.id;n.phase='answer';n.last='ok';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:T.pot,txt:'MAMY HASŁO!'}}
setInterval(()=>{const w=S?.tg?.w;if(mode!=='pilot'||!w||S.phase!=='question'||tgK(qOf(S.qId))!=='zkola')return;const d=w[0]-Date.now();if(d<=0||d>9000)act(zkoGo)},100);
function g7Click(a,b,q){
  const Z=window.ZQ_ZKOLA,x=b.dataset.n;
  if(/^zko/.test(a)){const u=zkoU(q);if(!u||S.tg?.w)return;
    if(a==='zkoSpin')return c4Act((n,T)=>{let i;do i=Math.floor(Math.random()*Z.POLA.length);while(T.used.length<2&&typeof Z.POLA[i]!=='number');n.fx=null;
      // w tę stronę pole i staje pod wskaźnikiem, zawsze po pięciu pełnych obrotach
      Object.assign(T,{ph:'run',hit:Z.POLA[i],f:null,gain:0,out:0,msg:['Koło się kręci…',''],ang:T.ang-T.ang%360+1800+(360-i*30)%360+Math.round(Math.random()*18-9)});zkoW(T,4400,'land')});
    if(a==='zkoLit'){if(S.tg?.ph!=='let'||S.tg.used.includes(x))return;return c4Act((n,T)=>{const k=[...u.R.join('')].filter(c=>Z.baza(c)===x).length,f=T.f,o=T.pot;n.fx=null;T.used.push(x);Object.assign(T,{ph:'turn',f:null});
      if(!k){T.bad.push(x);Object.assign(T,{out:1,msg:[`Nie ma litery ${x}`,'z']});return zkoW(T,2000,'next')}
      const s=Z.SAM.includes(x);if(!s)T.pot=Math.min(ZKO_MAX,o+f);
      T.msg=[`${x} ${k===1?'jest raz':`jest ${k} razy`}! ${s?'Samogłoska nic nie dokłada':T.pot>o?`Pula rośnie o ${T.pot-o}`:'Pula jest już pełna'}`,'g'];if(zkoAll(T,u))zkoW(T,1400,'win')})}
    if(a==='zkoSay')return c4Act((n,T)=>{n.fx=null;Object.assign(T,{ph:'say',f:null,gain:0,msg:['Cisza, padnie hasło!','']})});
    if(a==='zkoYes')return c4Act(zkoWin);
    if(a==='zkoNo')return c4Act((n,T)=>{const p=n.players.find(x=>x.id===T.turn);p.score-=ZKO_BAD;T.got[p.id]=(T.got[p.id]||0)-ZKO_BAD;n.fx={id:uid(),type:'plus',p:p.id,d:-ZKO_BAD};Object.assign(T,{ph:'turn',gain:-ZKO_BAD,out:1,msg:['Złe hasło, minus 2 punkty','z']});zkoW(T,2600,'next')});
    return}
  if(a==='czaOdp')return c4Act((n,T)=>{n.fx=null;T.last=x;T.n++;T.log=[...T.log,x].slice(-24)});
  if(a==='czaHint')return c4Act((n,T)=>{n.fx=null;T.h=Math.min(czaH(q).length,T.h+1)});
  if(a==='czaMa')return c4Act((n,T)=>{const p=n.players.find(y=>y.id===x),d=czaP(T);if(!p)return;T.win=p.id;p.score+=d;n.current=p.id;n.phase='answer';n.last='ok';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d,txt:'ROZGRYZIONE!'}});
  if(a==='czaNikt')return c4Act(n=>{n.phase='answer';n.last='none';n.fx=null})}
// Pilot: przy haśle z koła odpowiedź jest do podejrzenia i wychodzi na wierzch dopiero, gdy ktoś zgaduje. Przy czarnych historiach prowadzący musi ją widzieć cały czas.
function g7Pil(q,k,T,B){
  const off=t=>`<button type="button" disabled>${t}</button>`,undo=T.u?.length?B('c4Undo','↶ Cofnij ostatni klik','alt'):'',w=x=>esc(fam()?clean(x):x);
  if(k==='zkola'){const Z=window.ZQ_ZKOLA,p=pl(T.turn),nm=`<b style="color:${esc(p?.color)}">${esc(p?.name)}</b>`,nx=esc(pl(c4Next(S,T.turn))?.name);
    return[`<div class="box duelP"><div class="lab">🔤 W puli: ${T.pot} z ${ZKO_MAX} pkt</div><div class="val">${T.ph==='say'?'Zgaduje':T.ph==='let'?'Podaje literę':'Kręci'}: ${nm}</div>${T.ph==='say'?`<div class="val ans">${w(g5S(q.answer))}</div><p class="hint" style="margin:6px 0">Czy padło dokładnie to hasło? Złe zabiera ${ZKO_BAD} pkt i dalej kręci ${nx}.</p>`:`<p class="hint" style="margin:6px 0">${esc(T.msg[0])}</p>`}${undo?`<div class="mini">${undo}</div>`:''}</div>`,
      T.w?off(T.ph==='run'?'🎡 Koło się kręci…':T.w[1]==='next'?`⏳ Zaraz kręci ${nx}`:'⏳ Chwila…'):
      T.ph==='let'?`<p>Jaką literę podaje ${esc(p?.name)}? Bez ogonków, A odsłania też Ą</p><div class="zkoK">${Z.ABC.map(c=>`<button type="button" data-a="zkoLit" data-n="${c}" class="${Z.SAM.includes(c)?'sam':''}"${T.used.includes(c)?' disabled':''}>${c}</button>`).join('')}</div>`:
      T.ph==='say'?B('zkoYes',`✓ Dobre hasło<small>+${T.pot} pkt</small>`,'ok')+B('zkoNo',`✗ Złe hasło<small>−${ZKO_BAD} pkt</small>`,'bad'):
      B('zkoSpin',`🎡 Kręć<small>${esc(p?.name)}</small>`)+B('zkoSay',`💡 Zgaduje hasło<small>+${T.pot} albo −${ZKO_BAD}</small>`,'ok')]}
  const H=czaH(q),d=czaP(T);
  return[`<div class="box"><div class="lab">Rozwiązanie, widzisz je tylko Ty</div><div class="val ans">${w(g5S(q.answer))}</div>${q.note?`<div class="note">${esc(q.note)}</div>`:''}</div>
    ${undo?`<div class="mini">${undo}</div>`:''}
    ${H.length?`<div class="box"><div class="lab">Podpowiedzi, każda −1 pkt</div>${H.slice(0,T.h).map(h=>`<p class="hint" style="margin:6px 0;color:#ffe9b8">✓ ${w(h)}</p>`).join('')}${T.h<H.length?`<div class="act">${B('czaHint',`💡 ${w(H[T.h])}<small>potem gra jest za ${d-1} pkt</small>`,'alt')}</div>`:''}</div>`:''}
    <div class="box"><div class="lab">🏆 Ktoś rozwiązał? Kliknij, kto (+${d})</div><div class="pick c2">${S.players.map(p=>`<button type="button" data-a="czaMa" data-n="${esc(p.id)}" style="--c:${esc(p.color)}">${esc(p.name)}</button>`).join('')}</div><div class="mini">${B('czaNikt','Nikt, pokaż rozwiązanie','alt',' data-sure="1"')}</div></div>
    <div class="box"><div class="lab">Historia, przeczytaj ją na głos</div><div class="val">${w(g5S(q.text))}</div></div>`,
    `<p>Odpowiadasz na pytania${T.n?` · było ich ${T.n}`:''}</p><div class="czaO">${B('czaOdp','✓ Tak','ok',' data-n="t"')}${B('czaOdp','✗ Nie','bad',' data-n="n"')}${B('czaOdp','Bez znaczenia','alt',' data-n="b"')}</div>`]}
function g6Click(a,b,q){
  if(a==='stoGo')return act(n=>{n.tg={rd:n.tg?.rd||{},ph:'run',run:uid(),t0:Date.now(),sent:{}}});
  if(a==='stoHand'){const id=b.dataset.n,ms=Date.now()-S.tg.t0;return S.tg.sent[id]==null&&act(n=>{n.tg.sent[id]=ms})}
  if(a==='stoAgain'||a==='gluAgain')return act(n=>{c4Got(n,n.tg?.got,null);n.tg={rd:n.tg?.rd||{}}});
  if(a==='stoEnd')return act(n=>{const T=n.tg,g=stoSec(q),v=+q.points||2,R=Object.entries(T.sent).map(([id,ms])=>{const s=Math.round(ms/10)/100,d=+(s-g).toFixed(2);return{p:id,id,s,d,k:Math.abs(d)}}).filter(r=>n.players.some(p=>p.id===r.p)).sort((x,y)=>x.k-y.k);if(!R.length)return;
    T.res=[...R.map(r=>({id:r.id,s:r.s,d:r.d,w:r.k===R[0].k?exPts('stoper',r.k,v):0})),...n.players.filter(p=>T.rd[p.id]&&T.sent[p.id]==null).map(p=>({id:p.id,s:null}))];n.phase='answer';closest(n,R,'k',exPts('stoper',R[0].k,v),R[0].k<=EXACT.stoper?'IDEALNIE!':'NAJBLIŻEJ! '+nPL(R[0].k)+' s')});
  if(a==='poleHit'){const i=+b.dataset.n;return c4Act((n,T)=>{T.open=T.open||{};if(T.open[i])return;const bad=poleOrd(q)[i]>5;T.open[i]=bad?'bad':'ok';n.fx=null;
    if(!bad){T.pot=(T.pot||0)+1;if(T.pot===6)poleTake(n,'all');return}
    // mina zabiera tyle, o ile gracz właśnie grał (jak w „Więcej czy mniej”)
    const p=n.players.find(x=>x.id===n.current),l=((T.pot||0)+1)*c4Mul();T.pot=0;T.loss=l;p.score-=l;T.res='boom';n.phase='answer';n.last='bad';rec(n,p.id,false);n.fx={id:uid(),type:'bad',p:p.id,d:-l,txt:rnd(fam()?MOCK_FAM:MOCK)}})}
  if(a==='poleTake')return c4Act(n=>poleTake(n,'take'));
  if(a==='gluGo')return act(n=>{const rd=n.tg?.rd||{},ord=mixed(n.players.filter(p=>rd[p.id]).map(p=>p.id));if(ord.length<GLU_MIN)return;n.tg={rd,ph:'work',run:uid(),ord,n:ord.length>3?4:2,i:0,t0:Date.now(),sent:{},wd:gluWords(q,ord.length),W:ord.map(()=>[]),got:{}}});
  if(a==='gluSkip')return act(gluNext);
  if(a==='gluOpen')return act(n=>{const T=n.tg;n.fx=null;if(T.open<T.n)T.open++});
  if(a==='gluOk'||a==='gluBad')return act(n=>{const T=n.tg,c=T.no;if(T.R[c]!=null)return;T.R[c]=a==='gluOk'?1:0;if(T.R[c]){gluPts(n,c,1);n.fx={id:uid(),type:'plus',p:gluWho(T,c)[0],d:1}}else n.fx=null;if(c+1>=T.ord.length)gluEnd(n)});
  if(a==='gluCh')return act(n=>{n.fx=null;n.tg.no++;n.tg.open=0});
  if(a==='gluBack')return act(n=>{const T=n.tg;n.fx=null;if(T.R[T.no]!=null){if(T.R[T.no])gluPts(n,T.no,-1);delete T.R[T.no]}else if(T.open)T.open--;else if(T.no){T.no--;T.open=T.n}});
  if(a==='gluEnd')return act(gluEnd)}
// Pilot dla tych trzech gier
function g6Pil(q,k,T,B){
  const off=t=>`<button type="button" disabled>${t}</button>`,all=S.players,rd=T.rd||{},r=all.filter(p=>rd[p.id]).length,chk=(L,on)=>`<div class="pick c2">${L.map(p=>`<button type="button" disabled style="--c:${esc(p.color)};opacity:1">${esc(p.name)} <small>${on(p.id)?'✓':'⏳'}</small></button>`).join('')}</div>`;
  if(k==='stoper'){
    if(T.ph!=='run')return[`<div class="box"><div class="lab">⏱️ Telefony gotowe: ${r} z ${all.length}</div><p class="hint" style="margin:6px 0">Każdy skanuje kod z TV i klika swoje imię. Potem odpalasz zegar. Ktoś bez telefonu? Niech powie STOP na głos, a Ty klikniesz za niego.</p>${chk(all,id=>rd[id])}</div>`,B('stoGo',`▶ Rusza zegar<small>telefony: ${r} z ${all.length}</small>`)];
    const n=Object.keys(T.sent).length,H=all.filter(p=>!rd[p.id]),W=all.filter(p=>rd[p.id]&&T.sent[p.id]==null);
    return[`<div class="box"><div class="lab">⏱️ Liczą w głowie, STOP: ${n}</div>${chk(all.filter(p=>rd[p.id]),id=>T.sent[id]!=null)}</div>${H.length?`<div class="box"><div class="lab">Bez telefonu: kliknij, gdy ktoś mówi STOP</div><div class="pick c2">${H.map(p=>`<button type="button" data-a="stoHand" data-n="${esc(p.id)}" style="--c:${esc(p.color)}"${T.sent[p.id]!=null?' disabled':''}>${T.sent[p.id]!=null?'✓ ':'✋ '}${esc(p.name)}</button>`).join('')}</div></div>`:''}<div class="mini">${B('stoAgain','🔁 Zegar od nowa','alt',' data-sure="1"')}</div>`,
      n?B('stoEnd',`Pokaż wynik ▶<small>${W.length?'jeszcze liczy: '+esc(W.map(p=>p.name).join(', ')):'STOP: '+n}</small>`,W.length?'alt':'',W.length?' data-sure="1"':''):off('⏳ Liczą…')]}
  if(k==='pole'){const L=poleL(q),o=poleOrd(q),O=T.open||{},p=T.pot||0,nm=esc(pl(S.current)?.name);
    return[`<div class="box"><div class="lab">💥 ${nm} wybiera pole. Kliknij je</div><p class="hint" style="margin:6px 0">Miny widzisz tylko Ty. Teraz gra o ${p+1} pkt: ${(l=>l?`mina to −${l} pkt`:'mina jest bez kary, bo to pierwsze pytanie')((p+1)*c4Mul())}.</p><div class="poleP">${o.map((i,x)=>`<button type="button" data-a="poleHit" data-n="${x}" class="${O[x]?'on':i>5?'m':''}"${O[x]?' disabled':''}><small>${x+1}</small>${esc(fam()?clean(L[i]):L[i])}<small>${O[x]?'✓ odkryte':i>5?'💣 mina':'czyste'}</small></button>`).join('')}</div>${T.u?.length?`<div class="mini">${B('c4Undo','↶ Cofnij ostatnie pole','alt')}</div>`:''}</div>`,p?B('poleTake',`💰 ${nm} zabiera punkty<small>+${p} pkt</small>`,'ok'):off('Pierwsze pole trzeba odkryć')]}
  // głuchy telefon
  if(!T.ph)return[`<div class="box"><div class="lab">📞 Gotowi: ${r} z ${all.length}</div><p class="hint" style="margin:6px 0">Każdy skanuje kod z TV i klika swoje imię. Gra ten, kto ma przy imieniu ✓. Potrzebne są minimum ${GLU_MIN} osoby, każda ze swoim telefonem.</p>${chk(all,id=>rd[id])}</div>`,
    r<GLU_MIN?off(`Potrzebne minimum ${GLU_MIN} osoby`):B('gluGo',`▶ Rozdaj hasła<small>${r<all.length?'bez telefonu nie grają: '+esc(all.filter(p=>!rd[p.id]).map(p=>p.name).join(', ')):'grają wszyscy'}</small>`,r<all.length?'alt':'',r<all.length?' data-sure="1"':'')];
  const P=T.ord.map(pl).filter(Boolean),m=T.ord.length;
  if(T.ph==='work'){const n=Object.keys(T.sent).length,d=T.i%2===0,key=T.run+T.i;if(!pTimerStart[key])pTimerStart[key]=T.t0;
    return[`<div class="box duelP"><div class="lab">Etap ${T.i+1} z ${T.n}</div><div class="val">${d?'✏️ Rysują':'💬 Piszą, co widzą'} <span class="ptimer" id="pTimer" data-from="${esc(key)}" data-len="${GLU_S[T.i%2]}"></span></div><p class="hint" style="margin:6px 0">Gdy wszyscy wyślą albo minie czas, gra sama idzie dalej.</p>${chk(P,id=>T.sent[id])}</div><div class="mini">${B('gluAgain','🔁 Od początku','alt',' data-sure="1"')}</div>`,B('gluSkip',`Dalej bez reszty<small>wysłane: ${n} z ${m}</small>`,'alt',' data-sure="1"')]}
  const c=T.no,R=T.R[c],nx=['Pokaż rysunek ▶','Co z tego wyszło? ▶',T.n>2?'Pokaż rysunek ▶':'','Ostatni opis ▶'][T.open],W=gluWho(T,c),V=T.W[c];
  return[`<div class="box"><div class="lab">Hasło ${c+1} z ${m}</div><div class="val ans">${esc(T.wd[c])}</div>${V.slice(0,T.open).map((x,i)=>`<div class="val">${i%2?'💬':'✏️'} <b style="color:${esc(pl(W[i])?.color)}">${esc(pl(W[i])?.name)}</b>${i%2?': '+esc(x.x||'bez opisu'):''}</div>`).join('')}${T.open===T.n&&R==null?`<p class="hint" style="margin:8px 0 0">Czy ostatni opis to dalej to samo hasło? Ty decydujesz. Jeśli tak, po 1 pkt dostają: ${esc(W.map(x=>pl(x)?.name).join(', '))}.</p>`:''}</div><div class="mini">${c||T.open?B('gluBack','↶ Cofnij','alt'):''}${B('gluEnd','Zakończ rundę','alt',' data-sure="1"')}</div>`,
    T.open<T.n?B('gluOpen',nx):R==null?B('gluOk',`✓ Przetrwało<small>+1 pkt, osób: ${W.length}</small>`,'ok')+B('gluBad','✗ Przepadło<small>bez punktów</small>','bad'):B('gluCh','Następne hasło ▶')]}
/* --- gry z pinezką w 3D: gdzie to masz (gry9.js, cialo3.js, cialo3d.js), fachowiec i mejk-ap (gry10.js, pin3d.js, dom3.js, buzia3.js). Stan: {rd,ph:work|pins,run,t0,pins:{id:{x,y,z (ciało i buzia: mm, dom: cm),a,b (skąd patrzył),w (dom: widok)}},res}. Trafienie daje q.points każdemu, a gdy nie trafi nikt, najbliższa pinezka ma 1 pkt --- */
const CIA_S=30;
function g8Click(a,q){const D=G8M[tgK(q)];
  if(a==='ciaGo')return act(n=>{n.tg={rd:n.tg?.rd||{},ph:'work',run:uid(),t0:Date.now(),pins:{}}});
  if(a==='ciaPins')return act(n=>{n.tg.ph='pins'});
  if(a==='ciaBack')return act(n=>{Object.assign(n.tg,{ph:'work',run:uid(),t0:Date.now()})});
  if(a==='ciaAgain')return act(n=>{n.tg={rd:n.tg?.rd||{}}});
  if(a==='ciaEnd'){if(!D?.M()?.[q?.cel])return;return act(n=>{const T=n.tg,v=+q.points||2,L=Object.entries(T.pins).filter(([id])=>n.players.some(p=>p.id===id)).map(([id,p])=>({id,...p})),R=D.licz(q.cel,L,v),W=R.filter(r=>r.w);
    T.res=[...R.map(({id,ok,d,w,op})=>({id,ok,d,w,...(op?{op}:{})})),...n.players.filter(p=>!T.pins[p.id]).map(p=>({id:p.id,brak:1,w:0}))];n.phase='answer';n.last=W.length?'ok':'none';n.fx=null;if(!W.length)return;
    for(const r of W){n.players.find(p=>p.id===r.id).score+=r.w;rec(n,r.id,true)}n.current=W[0].id;n.fx={id:uid(),type:'ok',p:W[0].id,also:W.slice(1).map(r=>r.id),d:W[0].w,txt:W[0].ok?'TRAFIONE!':'NAJBLIŻEJ!'}})}}
function g8Pil(q,T,B,chk){const D=G8M[tgK(q)],M=D.M();
  const off=t=>`<button type="button" disabled>${t}</button>`,all=S.players,m=all.length,v=+q?.points||2,P=T.pins||{},n=all.filter(p=>P[p.id]).length,r=all.filter(p=>T.rd?.[p.id]).length;if(!M)dolDraw(D.mam);
  if(!T.ph)return[`<div class="box"><div class="lab">${D.i} Telefony gotowe: ${r} z ${m}</div><p class="hint" style="margin:6px 0">Każdy skanuje kod z TV i klika swoje imię. Ktoś bez telefonu? Postawi pinezkę na cudzym, gdy tamta osoba już wyśle swoją.</p>${chk(all,id=>T.rd?.[id])}</div>`,B('ciaGo',`▶ Rusza czas<small>telefony: ${r} z ${m}</small>`)];
  if(T.ph==='work'){if(!pTimerStart[T.run])pTimerStart[T.run]=T.t0;
    return[`<div class="box duelP"><div class="lab">${D.i} Pinezki: ${n} z ${m} <span class="ptimer" id="pTimer" data-from="${esc(T.run)}" data-len="${CIA_S}"></span></div><p class="hint" style="margin:6px 0">Trafienie: +${v} pkt dla każdego. Nikt nie trafi? Najbliższa osoba ma +1 pkt. Po czasie też można jeszcze wysłać, dopóki nie pokażesz pinezek.</p>${chk(all,id=>P[id])}</div><div class="mini">${B('ciaAgain','🔁 Od nowa','alt',' data-sure="1"')}</div>`,
      B('ciaPins',n?`Pokaż pinezki ▶<small>wysłane: ${n} z ${m}</small>`:'Nikt nic nie wysłał, dalej',n===m?'':'alt',n?'':' data-sure="1"')]}
  return[`<div class="box"><div class="lab">${D.i} Na TV widać pinezki: ${n}</div><p class="hint" style="margin:6px 0">Teraz nikt już nic nie zmieni. Pogadajcie, kto ma rację, i pokaż odpowiedź.</p><div class="mini">${B('ciaBack','↶ Wróć, ktoś jeszcze nie wysłał','alt')}</div></div>`,M?B('ciaEnd',D.gdzie):off(D.wcz)]}
function g5Click(a,b){
  if(Date.now()-g5Clk<(a==='kolPut'?120:a==='stoHand'?0:350))return;g5Clk=Date.now();const q=qOf(S.qId);
  if(/^(sto|pole|glu)/.test(a))return g6Click(a,b,q);
  if(/^(zko|cza)/.test(a))return g7Click(a,b,q);
  if(/^cia/.test(a))return g8Click(a,q);
  if(a==='malSkip')return act(n=>{const T=n.tg;if(++T.i>=T.all)T.st='vote'});
  if(a==='malUndo')return act(n=>{const T=n.tg,l=T.lines.pop();if(!l)return;T.i=l.i;T.st='draw';T.votes={}});
  if(a==='malVote')return act(n=>{n.tg.st='vote'});
  if(a==='malMore')return act(n=>{const T=n.tg;T.all=T.i+T.ord.length;T.st='draw'});
  if(a==='malEnd')return act(malEnd);
  if(a==='skaGo')return act(n=>{n.tg={ph:'guess',who:n.current,pos:{}}});
  if(a==='skaBack')return act(n=>{n.current=n.tg.who;n.tg=null});
  if(a==='skaEnd')return act(n=>{const T=n.tg,t=skaTgt(q),R=Object.entries(T.pos).map(([p,v])=>({p,d:Math.abs(v-t)})).sort((a,b)=>a.d-b.d);if(!R.length)return;
    n.phase='answer';T.win=R.filter(r=>r.d===R[0].d).map(r=>r.p);T.near=R[0].d<=SKA_NEAR;closest(n,R,'d',SKA_P,R[0].d?'NAJBLIŻEJ!':'IDEALNIE!');
    const w=T.near&&n.players.find(x=>x.id===T.who);if(w){w.score+=SKA_P;rec(n,w.id,true);n.fx.sub=w.name+' +'+SKA_P+' za skojarzenie'}});
  if(a==='kolPut'){const i=+b.dataset.n;return act(n=>{const P=n.tg?.put||[];n.tg={put:P.includes(i)?P.filter(x=>x!==i):P.length<5?[...P,i]:P}})}
  if(a==='kolOk')return act(n=>{const T=n.tg,o=kolOrd(q),bad=T.put.filter((x,s)=>o[x]!==s).length,p=n.players.find(x=>x.id===n.current),d=bad===0?3:bad===2?1:-(S.picker?(S.selfPick?2:1)*qLoss(q):0);if(T.put.length<5)return;
    Object.assign(T,{bad,d});p.score+=d;n.phase='answer';n.last=d>0?'ok':'bad';rec(n,p.id,d>0);n.fx={id:uid(),type:d>0?'ok':'bad',p:p.id,d,txt:bad===0?'KOMPLET!':d>0?'PRAWIE!':rnd(fam()?MOCK_FAM:MOCK)}});
  if(a==='gloEnd'){const W=window.ZQ_SWIAT,v=+q?.points||2;if(!W||!W.by[q?.kraj])return;return act(n=>{const T=n.tg,R=Object.entries(T.pins||{}).map(([p,x])=>({p,id:p,km:W.km(x.lat,x.lon,q.kraj),lat:x.lat,lon:x.lon,at:W.at(x.lat,x.lon)?.name||'ocean'})).sort((a,b)=>a.km-b.km);if(!R.length)return;
    R.forEach(x=>{if(x.km===R[0].km)x.d=v});T.res=R;n.phase='answer';closest(n,R,'km',v,R[0].km?'NAJBLIŻEJ! '+nPL(R[0].km)+' km':'TRAFIONE!')})}
}
// Co widzi prowadzący: odpowiedź do podejrzenia i treść pytania
function g5Ans(q,k,T,ask){const nm=id=>`<b style="color:${esc(pl(id)?.color)}">${esc(pl(id)?.name)}</b>`,note=q?.note?`<div class="note">${esc(q.note)}</div>`:'';
  if(k==='malarz')return`<div class="lab">Hasło, zna je każdy oprócz malarza</div><div class="val ans">${esc(q?.answer||'(brak, wpisz w edytorze)')}</div>${note}${T.spy?ask?`<details class="spyD"><summary>Kto ściemnia?</summary><b>${esc(pl(T.spy)?.name)}</b></details>`:`<div class="lab" style="margin-top:10px">Ściemniał</div><div class="val">${nm(T.spy)}</div>`:''}`;
  if(k==='skala')return`<div class="lab">Wskazówki, cel: ${skaTgt(q)}</div>${Object.entries(T.pos||{}).sort((a,b)=>Math.abs(a[1]-skaTgt(q))-Math.abs(b[1]-skaTgt(q))).map(([p,v])=>`<div class="val">${nm(p)}: ${v}</div>`).join('')}${note}`;
  if(k==='kolej')return`<div class="lab">Dobra kolejność: ${esc(g5Ends(q).join(' → '))}</div>${kolL(q).map((r,i)=>{const o=kolOrd(q);return`<div class="val">${i+1}. ${esc(r[0])} ${esc(r[1])} <small style="color:#ffd23f">${'ABCDE'[o.indexOf(i)]}${r[2]?' · '+esc(r[2]):''}</small></div>`}).join('')}${note}`;
  if(k==='globus')return`<div class="lab">Państwo</div><div class="val ans">${esc(q?.answer||'')}</div>${(T.res||[]).map(x=>`<div class="val">${nm(x.id)}: ${x.km?nPL(x.km)+' km':'trafione'}</div>`).join('')}${note}`;
  if(k==='stoper')return`<div class="lab">Cel</div><div class="val ans">${stoSec(q)} s</div>${(T.res||[]).map(x=>`<div class="val">${nm(x.id)}: ${x.s==null?'bez wyniku':nPL(x.s,2)+' s'}</div>`).join('')}${note}`;
  if(k==='pole'){const L=poleL(q);return`<div class="lab">Dobre pola</div><div class="val">${esc(L.slice(0,6).join(', '))}</div><div class="lab" style="margin-top:10px">Miny</div><div class="val">${esc(L.slice(6).join(', '))}</div>${note}`}
  if(k==='zkola')return`<div class="lab">Hasło</div><div class="val ans">${esc(q?.answer||'(brak, wpisz w edytorze)')}</div>${note}`;
  if(k==='czarna')return`<div class="lab">Rozwiązanie</div><div class="val ans">${esc(q?.answer||'(brak, wpisz w edytorze)')}</div>${T.win?`<div class="val">Rozwiązuje: ${nm(T.win)}</div>`:''}${note}`;
  if(k==='podaj'){const o=podO(q),i=o?.ok;return o?`<div class="lab">Dobre zdjęcie</div><div class="val ans">${'ABCD'[i]}. ${esc(o.L[i])}</div>${!ask&&S.optPick!=null&&S.optPick!==i?`<div class="val">Wybrane: ${'ABCD'[S.optPick]}. ${esc(o.L[S.optPick])}</div>`:''}${note}`:'<div class="lab">Brakuje zdjęć</div>'}
  if(isG8(k))return`<div class="lab">Miejsce</div><div class="val ans">${esc(q?.answer||'(brak, wpisz w edytorze)')}</div>${(T.res||[]).map(x=>`<div class="val">${nm(x.id)}: ${x.brak?'bez pinezki':x.ok?'trafione':G8M[k].op(x)}</div>`).join('')}${note}`;
  return note||'<div class="lab">Koniec rundy</div>'}
const g5Ask=(q,k,T,ask)=>k==='gluchy'?['Głuchy telefon',ask?'Każdy dostaje inne hasło i nie zna haseł innych osób. Zobaczysz je na końcu, razem ze wszystkimi.':(T.wd||[]).map((x,i)=>`${T.R?.[i]?'✓':'✗'} ${esc(x)}`).join('\n')]:k==='skala'?['Skala',esc(g5Ends(q).join(' ↔ '))]:k==='tabu'?['Hasła, widzi je cała ekipa oprócz osoby, która zgaduje',gpAll(q).map((t,i)=>`${T.ok?.includes(i)?'✓':ask&&!T.bad?.includes(i)?'·':'✗'} ${esc(t)}`).join('\n')]:[k==='malarz'?'Temat, widać go na TV':k==='zkola'?'Podpowiedź na TV':k==='czarna'?'Historia':'Pytanie',esc(q?.text||'')];
// Przyciski i opis na pilocie: [treść, dolny pasek, przycisk „wróć”]
function g5Pil(q,k,T,B,names){
  const nm=id=>`<b style="color:${esc(pl(id)?.color)}">${esc(pl(id)?.name)}</b>`,off=t=>`<button type="button" disabled>${t}</button>`,who=pl(S.current),chk=(L,on)=>`<div class="pick c2">${L.map(p=>`<button type="button" disabled style="--c:${esc(p.color)};opacity:1">${esc(p.name)} <small>${on(p.id)?'✓':'⏳'}</small></button>`).join('')}</div>`;
  if(k==='malarz'){const IN=spyIn(S),nv=Object.keys(T.votes).length;
    if(T.st==='draw')return[`<div class="box duelP"><div class="lab">🖌️ Kreska ${T.i+1} z ${T.all}</div><div class="val">Rysuje ${nm(malTurn(T))}</div><p class="hint" style="margin:6px 0">Telefon tej osoby sam pokaże obrazek. Dorysowuje jedną kreskę i wysyła. Bez telefonu? Można rysować na cudzym.</p><div class="mini">${T.lines.length?B('malUndo','↶ Cofnij kreskę','alt'):''}${B('malSkip','Pomiń tę osobę','alt')}</div></div>`,T.lines.length>1?B('malVote',`Głosujcie już ▶<small>kresek: ${T.lines.length}</small>`,'alt',' data-sure="1"'):off('⏳ Czekam na kreskę')];
    return[`<div class="box"><div class="lab">🗳️ Kto ściemniał? Głosy: ${nv} z ${IN.length}</div><p class="hint" style="margin:6px 0">Najpierw się pokłóćcie, potem głosujecie na telefonach. Dobry głos: +${MAL_P} pkt. Malarz się nie wydał: +${MAL_P} pkt dla niego.</p>${chk(IN,id=>T.votes[id])}</div>${nv?'':`<div class="mini">${T.lines.length?B('malUndo','↶ Cofnij kreskę','alt'):''}${B('malMore','🖌️ Jeszcze jedna kolejka','alt')}</div>`}`,nv?B('malEnd',`✓ Koniec, pokaż wynik<small>głosy: ${nv} z ${IN.length}</small>`):off('⏳ Czekam na głosy…')]}
  if(k==='skala'){
    if(T.ph!=='guess')return[`<div class="box"><div class="lab">🧭 ${esc(who?.name)} wymyśla skojarzenie</div><p class="hint" style="margin:6px 0">${esc(who?.name)} skanuje kod z TV, klika swoje imię i widzi, gdzie jest cel. Mówi na głos jedno skojarzenie, które tam pasuje. Potem reszta ustawia wskazówki.</p></div><details class="box"${spyDet?' open':''} data-spydet><summary class="lab">Bez telefonu? Pokaż cel na pilocie</summary><button type="button" class="spyC${spyHold?' on':''}" data-hold style="margin-top:8px"><span class="f">🧭<b>Przytrzymaj palec</b>żeby zobaczyć cel</span><span class="r">${window.ZQ_TARCZA(skaTgt(q),1)}<b style="font-size:17px">${esc(g5Ends(q).join(' ↔ '))}</b></span></button></details>`,B('skaGo','Skojarzenie padło ▶<small>reszta ustawia wskazówki</small>')];
    const R=S.players.filter(p=>p.id!==T.who),n=Object.keys(T.pos).length;
    return[`<div class="box"><div class="lab">🧭 Wskazówki: ${n} z ${R.length}</div><p class="hint" style="margin:6px 0">Każdy oprócz ${nm(T.who)} ustawia wskazówkę na telefonie. Najbliżej: +${SKA_P} pkt. Jeśli ktoś trafi w cel, ${esc(pl(T.who)?.name)} też dostaje +${SKA_P}.</p>${chk(R,id=>T.pos[id]!=null)}</div>${n?'':`<div class="mini">${B('skaBack','↶ Jeszcze bez wskazówek','alt')}</div>`}`,n?B('skaEnd',`Odsłoń ▶<small>wskazówki: ${n} z ${R.length}</small>`):off('⏳ Czekam na wskazówki…')]}
  if(k==='tabu'){const W=tabCards(q),n=(T.ok||[]).length,over=T.run&&tgOver===T.run,b=pl(T.b);
    if(!T.b)return[`<div class="box"><div class="lab">🤐 Kto zgaduje hasła, które tłumaczy ${esc(who?.name)}?</div>${pairPick()}</div>`,''];
    if(!T.run)return[`<div class="box"><div class="lab">🤐 ${esc(who?.name)} tłumaczy, ${esc(b?.name)} zgaduje</div><p class="hint" style="margin:6px 0">${esc(b?.name)} siada tyłem do TV. Hasło i pięć zakazanych słów widać na TV, więc reszta pilnuje. Padnie zakazane słowo, hasło przepada.</p></div>`,B('gpGo',`▶ Start ${GP_S} s`)];
    if(!pTimerStart[T.run])pTimerStart[T.run]=T.t0||Date.now();const c=W[T.ord[0]]||[];
    return[`<div class="box duelP"><div class="lab">Hasło ${n+(T.bad||[]).length+1} z ${W.length} · zgadnięte: ${n}</div><div class="val"><b style="font-size:1.4em">${esc(c[0])}</b> <span class="ptimer" id="pTimer" data-from="${esc(T.run)}" data-len="${GP_S}"></span></div><p class="hint" style="margin:6px 0;color:#ff9aa1">Zakazane: ${esc(c.slice(1).join(', '))}</p><div class="mini">${over?B('gpOk','✓ Zdążyli jeszcze z tym','alt'):B('gpBad','🚫 Padło zakazane słowo','alt')+B('gpEnd','Zakończ wcześniej','alt',' data-sure="1"')}</div></div>`,over?B('gpEnd',`Koniec czasu ▶<small>${n?'+'+n+' pkt dla obu osób':'nic nie zgadnięte'}</small>`):B('gpOk','✓ Zgadnięte<small>+1 pkt dla obu</small>','ok')+B('gpSkip','↻ Pomiń<small>wróci na końcu</small>','alt')]}
  if(k==='kolej'){const L=kolL(q),o=kolOrd(q),P=T.put||[],E=g5Ends(q),l=(S.selfPick?2:1)*qLoss(q);
    return[`<div class="box"><div class="lab">🔀 ${P.length<5?`Co jest na ${P.length+1}. miejscu?`:'Ułożone, można sprawdzić'}</div><p class="hint" style="margin:6px 0">Od: <b>${esc(E[0])}</b> do: <b>${esc(E[1])}</b>. Klikaj po kolei to, co mówi ${esc(who?.name)}. Drugie kliknięcie cofa.</p><div class="act c4L">${o.map((i,x)=>{const s=P.indexOf(x);return`<button type="button" data-a="kolPut" data-n="${x}" class="${s<0?'':'on'}"><span>${'ABCDE'[x]} · ${esc(L[i][0])} ${esc(fam()?clean(L[i][1]):L[i][1])}</span><small>${s<0?'':(s+1)+'. miejsce'}</small></button>`}).join('')}</div></div>`,P.length<5?off(`Wybierz ${P.length+1}. miejsce`):B('kolOk',`Sprawdź ▶<small>komplet +3, jeden błąd +1, gorzej ${S.picker?'−'+l:'bez kary'}</small>`)]}
  if(k==='stoper'||k==='pole'||k==='gluchy')return g6Pil(q,k,T,B);
  if(k==='zkola'||k==='czarna')return g7Pil(q,k,{...c4Def(k),...T},B);
  if(isG8(k))return g8Pil(q,T,B,chk);
  if(k==='podaj'){const o=podO(q),l=(S.selfPick?2:1)*qLoss(q);return[`<div class="box"><p class="hint" style="margin:6px 0">Na TV są te same cztery zdjęcia. ${esc(who?.name)} mówi literę, Ty ją klikasz. Dobra: +${qValue(q)} pkt.</p></div>`,
    `<p>Co wybiera ${esc(who?.name)}?</p><div class="bO bP">${o.im.map((u,i)=>`<button type="button" data-a="opt" data-n="${i}"><img src="${esc(img(u))}" alt=""><b>${'ABCD'[i]}</b></button>`).join('')}</div>${B('wrong',`✗ Nie wie<small>${S.picker?'−'+l+' pkt':'bez kary'}</small>`,'alt sl')}`]}
  const n=Object.keys(T.pins||{}).length,v=+q?.points||2;if(!window.ZQ_SWIAT)swiatDraw();
  return[`<div class="box"><div class="lab">🌍 Pinezki: ${n} z ${S.players.length}</div><p class="hint" style="margin:6px 0">Każdy skanuje kod z TV, kręci globusem i stawia pinezkę. Najbliżej: +${v} pkt. W samym państwie: 0 km.</p>${chk(S.players,id=>T.pins?.[id])}</div>`,!n?off('⏳ Czekam na pinezki…'):window.ZQ_SWIAT?B('gloEnd',`✓ Koniec, pokaż wynik<small>pinezki: ${n} z ${S.players.length}</small>`):off('⏳ Wczytuję mapę świata…')]}
function triFin(n,N){const v=n.tg.ok.length,p=n.players.find(x=>x.id===n.current);p.score+=v;n.last='ok';n.phase='answer';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:v,txt:v===N?'KOMPLET!':`${v} Z ${N}!`}}
function teleFin(n){const v=tgHits(n.tg),I=[n.current,n.tg.b];n.phase='answer';if(!v){n.last='none';n.fx=null;return}
  for(const id of I){const p=n.players.find(x=>x.id===id);if(p){p.score+=v;rec(n,id,true)}}n.last='ok';n.fx={id:uid(),type:'ok',p:I[0],also:[I[1]],d:v,txt:v>=TELE_N?'PEŁNA TELEPATIA!':'TELEPATIA!'}}
function tgFin(n,R){const q=qOf(n.qId);n.phase='answer';n.tg={...(n.tg||{})};if(!R.length){n.last='none';n.fx=null;return}n.tg.win=R.filter(r=>r.k===R[0].k).map(r=>r.p);closest(n,R,'k',+q?.points||1,tgK(q)==='mina'?'NAJLEPSZA MINA!':'NAJLEPSZY RYSUNEK!')}
function pilClick(e){
  const b=e.target.closest('button');if(!b||mode!=='pilot'||b.closest('.pBar.lock'))return;
  // kasowanie i kończenie gry dopiero po drugim kliknięciu
  if(b.dataset.sure&&!b.classList.contains('sure')){const t=b.textContent;b.classList.add('sure');b.textContent='Na pewno? Kliknij jeszcze raz';setTimeout(()=>{b.classList.remove('sure');b.textContent=t},3000);return}
  const a=b.dataset.a;
  if(b.dataset.qz){draftQuiz=b.dataset.qz;draftTap=true;return pilRender()}
  if(b.dataset.qzr!=null){qzRoz=!qzRoz;return pilRender()}
  if(b.dataset.m){draftMode=b.dataset.m;return pilRender()}
  if(b.dataset.rm){draftPlayers.splice(+b.dataset.rm,1);namesSend();return pilRender()}
  if(b.dataset.adj){const d=+b.dataset.adj,id=b.dataset.p;return act(n=>{const p=n.players.find(x=>x.id===id);p.score+=d;n.fx={id:uid(),type:d>0?'plus':'minus',p:id,d}})}
  if(b.dataset.who){const id=b.dataset.who;if(id===S.picker&&S.lastSelf===id){toast('Siebie nie można wybrać drugi raz z rzędu');return}return act(n=>{n.prevSelf=n.lastSelf||null;n.lastSelf=id===n.picker?id:null;if(id===n.picker){const p=n.players.find(x=>x.id===id);if(p)(p.st||(p.st={ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0})).self++}n.current=id;n.catParent=null;n.selfPick=id===n.picker;n.phase='category'})}
  if(b.dataset.duel){const id=b.dataset.duel;return act(n=>{n.duel={a:n.current,b:id,turn:n.current,tid:null,n:0}})}
  if(b.dataset.aucwho){const id=b.dataset.aucwho;return act(n=>{n.auc={...(n.auc||{bid:0}),who:id}})}
  if(b.dataset.hvote){const id=b.dataset.hvote;return act(n=>{n.votes={...(n.votes||{}),host:id}})}
  if(b.dataset.vtip){const id=b.dataset.vtip;return act(n=>{n.vtip=id})}
  if(b.dataset.drawwin){const id=b.dataset.drawwin;return act(n=>{n.phase='answer';n.drawT=null;n.drawBy=n.current;if(id==='-'){n.last='none';n.fx=null;return}const g=n.players.find(x=>x.id===id),d=n.players.find(x=>x.id===n.current);if(g)g.score+=2;if(d)d.score+=1;rec(n,id,true);n.current=id;n.last='ok';n.fx={id:uid(),type:'ok',p:id,d:2,txt:'ZGADŁ!',sub:d?d.name+' +1 za rysunek':''}})}
  if(b.dataset.spyin){const id=b.dataset.spyin;return act(n=>{const o=new Set(n.spyOut||[]);o.has(id)?o.delete(id):o.add(id);n.spyOut=[...o]})}
  if(b.dataset.spyshow){spyPeek=b.dataset.spyshow;spyHold=false;pilRender();scrollTo(0,0);return}
  if(b.dataset.spya){const id=b.dataset.spya;return act(n=>{n.tg.acc={p:id}})}
  if(b.dataset.spyb){const id=b.dataset.spyb;return act(n=>{n.tg.acc.to=id})}
  if(b.dataset.tgwith){const id=b.dataset.tgwith;if(pairBan(id)){toast('Ta para grała już ostatnio. Wybierz kogoś innego');return}return act(n=>{n.tg={b:id}})}
  if(b.dataset.tgm){const [i,j]=b.dataset.tgm.split(',').map(Number);return act(n=>{const m=n.tg.m,on=m[i]===j;m.forEach((x,k)=>{if(x===j)m[k]=-1});m[i]=on?-1:j})}
  if(b.dataset.tgn){const k=+b.dataset.tgn;return act(n=>{n.tg.n=k;teleFin(n)})}
  if(b.dataset.tghost){const id=b.dataset.tghost;return act(n=>{n.tg.votes={...(n.tg.votes||{}),host:id}})}
  if(b.dataset.tgwin){const id=b.dataset.tgwin;return act(n=>tgFin(n,[{p:id,k:0}]))}
  if(b.dataset.bombp){const id=b.dataset.bombp;return act(n=>{n.phase='answer';n.last='ok';n.penDue=id;n.bombP=id;n.fx=null})}
  if(b.dataset.numwin){const id=b.dataset.numwin,q=qOf(S.qId),X=numX===S.qId,v=(+q?.points||1)+(X?1:0);return act(n=>{n.phase='answer';if(id==='-'){n.last='none';n.fx=null;return}const p=n.players.find(x=>x.id===id);p.score+=v;n.current=id;n.last='ok';rec(n,id,true);n.fx={id:uid(),type:'ok',p:id,d:v,txt:X?'IDEALNIE!':'NAJBLIŻEJ!'}})}
  if(b.dataset.folder){const id=b.dataset.folder;return act(n=>{n.catParent=id})}
  if(a==='folderUp')return act(n=>{n.catParent=null});
  if(b.dataset.cat){const id=b.dataset.cat,c=catOf(id),par=catOf(c?.parent);
    if(par&&(par.duel||par.auc)&&!c.desc){const used=new Set(S.used||[]),q=pickQ(qs.filter(x=>x.cat===id&&!used.has(x.id)&&qOK(x)),id);
      if(q)return act(n=>{n.catId=id;n.catParent=null;n.qId=q.id;n.duel=null;n.auc=null;n.bomb=null;n.bombP=null;n.drawT=null;n.tg=null;n.zoomStep=0;n.optPick=null;n.hints=null;n.votes=null;n.vtip=null;n.pins=null;n.mapRes=null;n.guesses=null;n.numRes=null;n.play=null;n.vplay=null;n.phase='question';n.used=[...(n.used||[]),q.id];trapCheck(n,q.id)})}
    return act(n=>{n.catId=id;n.catParent=null;n.phase='desc';const u=new Set(n.used||[]);n.nq=pickQ(qs.filter(x=>x.cat===id&&!u.has(x.id)&&qOK(x)),id)?.id||null})}
  if(/^tst/.test(a||''))return window.ZQ_TEST?.klik(a);
  if(a==='castGo')return castGo();
  if(a==='join'){pilJoin(root.querySelector('#tvCode').value);return pilRender()}
  if(a==='menu'){S.menu=!S.menu;return pilRender()}
  if(/^syl[ZPX]$/.test(a))return sylClk(a);
  if(a==='addp'){draftPlayers.push('');pilRender();const ins=root.querySelectorAll('.plist input');ins[ins.length-1]?.focus();return}
  if(a==='bgNext'||a==='bgPrev'){chan?.send({type:'broadcast',event:'bgNext',payload:{d:a==='bgPrev'?-1:1}});toast(a==='bgPrev'?'Poprzedni utwór':'Następny utwór');return}
  if(a==='slPrev'||a==='slNext'){chan?.send({type:'broadcast',event:'slide',payload:{d:a==='slNext'?1:-1}});return}
  if(a==='clearPics'){PICS={};SKIP={};try{localStorage.removeItem('zq-pics');localStorage.removeItem('zq-skip')}catch{}chan?.send({type:'broadcast',event:'picsClear',payload:{}});toast('Selfie wyczyszczone');return pilRender()}
  if(a==='go'){
    if(qzPusty(dQz()))return toast('Ten quiz jest pusty. Wybierz inny albo włącz pytania w edytorze.');
    const names=draftPlayers.map(s=>s.trim()).filter(Boolean);
    if(names.length<2)return toast('Potrzeba minimum 2 graczy');
    if(dupName(names)){dupCheck();return toast('Dwa takie same imiona: '+dupName(names))}
    PICS={};SKIP={};try{localStorage.removeItem('zq-pics');localStorage.removeItem('zq-skip')}catch{}chan?.send({type:'broadcast',event:'picsClear',payload:{}});
    const QZ=dQz();
    S={g:uid(),v:0,gt:Date.now(),t0:Date.now(),syl:S?.syl};UNDO=null;
    return act(n=>{n.quiz={id:QZ.id,name:QZ.name||'Quiz',style:QZ.style||'zjeb',cats:QZ.cats||null};n.mode=draftMode;const bd=[0,1,2,3,4,5,6,7].sort(()=>Math.random()-.5);n.players=names.map((name,i)=>({id:uid(),name,score:0,color:PCOL[i%PCOL.length],body:bd[i%bd.length]}));n.phase='ready';n.used=[];n.picker=null;n.current=null;n.wheel=null;n.pen=null;n.penDue=null;n.trapDone=[];const by={};for(const q of qs)if(inQuiz(catOf(q.cat),n.quiz)&&qOK(q,n.quiz))(by[q.cat]=by[q.cat]||[]).push(q.id);for(const k of Object.keys(by)){const par=catOf(k)?.parent;if(par&&by[k].length<5){(by[par]=by[par]||[]).push(...by[k]);delete by[k]}}n.traps=Object.values(by).map(rnd)})
  }
  if(a==='startShow'){anUntil=0;return act(n=>{n.phase='intro';n.introHi=true;n.introSelfie=false})}
  if(a==='toCards'){chan?.send({type:'broadcast',event:'slide',payload:{d:'go'}});return act(n=>{n.introHi=false})}
  if(a==='toSelfie'){chan?.send({type:'broadcast',event:'slide',payload:{d:'selfie'}});return act(n=>{n.introSelfie=true})}
  if(a==='toRules'){chan?.send({type:'broadcast',event:'slide',payload:{d:-1}});return act(n=>{n.introSelfie=false})}
  if(a==='zap_film'||a==='zap_gal'){zapF=a==='zap_film';try{localStorage.setItem('zq-zap',zapF?'film':'gal')}catch{}return pilRender()}
  if(a==='announce'){if(Date.now()<anUntil)return;const T=zapF?zwiT(S.players.length)-600:anTotal(S.players.length);anUntil=Date.now()+T;chan?.send({type:'broadcast',event:'announce',payload:zapF?{z:'film'}:{}});toast(zapF?'Zwiastun leci na TV, potem koło fortuny':'Zapowiedź leci na TV, potem koło fortuny');clearTimeout(window.__anW);pilRender();window.__anW=setTimeout(()=>{anUntil=0;if(S.phase==='intro')act(n=>{n.menu=false;n.phase='wheel';n.wheel=null;n.picker=null;n.current=null;n.selfPick=false})},T);return}
  if(/^gfx_/.test(a)){const k=a.slice(4);return act(n=>{n.gfx=k;n.lite=k==='lite'})}
  if(a==='takeTv'){staleG=false;return act(n=>{n.gt=Date.now()})}
  if(a==='undoA')return canUndo()?undoRes():undefined;
  if(a==='toWheel'){anUntil=0;clearTimeout(window.__anW);return act(n=>{penAdd(n);n.pen=null;n.penDue=null;n.menu=false;n.sk=null;n.phase='wheel';n.wheel=null;n.picker=null;n.current=null;n.selfPick=false})}
  if(a==='spin')return act(n=>{const t=rnd(n.players).id;n.wheel={target:t,spin:uid()};n.current=null});
  if(a==='wheelGo')return act(n=>{n.lastSelf=null;n.catParent=null;n.current=n.wheel.target;n.picker=null;n.selfPick=false;n.phase='category'});
  if(a==='backCat')return act(n=>{n.phase='category'});
  if(a==='trapGo')return trapLive()?act(n=>{n.trapOn=null;n.tq=Date.now()}):undefined;
  if(a==='undoQ')return act(n=>{c4Got(n,n.tg?.got,null);n.duel=null;n.auc=null;n.bomb=null;n.bombP=null;n.drawT=null;n.tg=null;n.used=(n.used||[]).filter(x=>x!==n.qId);n.qId=null;n.play=null;n.vplay=null;n.phase='category'});
  if(a==='backPick')return act(n=>{n.lastSelf=n.prevSelf||null;n.phase='pick';n.current=null;n.selfPick=false});
  if(a==='draw'){
    const used=new Set(S.used||[]),L=qs.filter(q=>q.cat===S.catId&&!used.has(q.id)&&qOK(q));
    if(!L.length)return toast('Brak pytań w tej kategorii');
    const q=L.find(x=>x.id===S.nq)||pickQ(L,S.catId);return act(n=>{n.qId=q.id;n.duel=null;n.auc=null;n.bomb=null;n.bombP=null;n.drawT=null;n.tg=null;n.zoomStep=0;n.optPick=null;n.hints=null;n.votes=null;n.vtip=null;n.pins=null;n.mapRes=null;n.guesses=null;n.numRes=null;n.play=null;n.vplay=null;n.phase='question';n.used=[...(n.used||[]),q.id];trapCheck(n,q.id)});
  }
  if(a==='duelGo')return act(n=>{n.duel.tid=uid();n.duel.t0=Date.now()});
  if(a==='duelOk')return act(n=>{const D=n.duel;D.n++;D.turn=D.turn===D.a?D.b:D.a;D.tid=uid();D.t0=Date.now()});
  if(a==='duelOut'){const q=qOf(S.qId),v=+q?.points||1;return act(n=>{const D=n.duel,w=D.turn===D.a?D.b:D.a,p=n.players.find(x=>x.id===w);p.score+=v;n.current=w;n.last='ok';n.phase='answer';D.winner=w;rec(n,w,true);rec(n,D.turn,false);D.tid=null;n.fx={id:uid(),type:'ok',p:w,d:v,txt:'WYGRYWA!'}})}
  if(a==='bidUp')return act(n=>{n.auc={...(n.auc||{}),bid:Math.min(99,(n.auc?.bid||0)+1)}});
  if(a==='bidDown')return act(n=>{n.auc={...(n.auc||{}),bid:Math.max(0,(n.auc?.bid||0)-1)}});
  if(a==='aucStart')return act(n=>{n.auc.run=uid();n.auc.t0=Date.now();n.auc.count=0;n.current=n.auc.who});
  if(a==='aucMinus')return act(n=>{n.auc.count=Math.max(0,(n.auc.count||0)-1)});
  if(a==='aucPlus'){const q=qOf(S.qId),v=+q?.points||1;return act(n=>{const A=n.auc;A.count=(A.count||0)+1;if(A.count>=A.bid){const p=n.players.find(x=>x.id===A.who);p.score+=v;n.current=A.who;n.last='ok';n.phase='answer';A.done='ok';rec(n,A.who,true);A.run=null;n.fx={id:uid(),type:'ok',p:A.who,d:v,txt:'DAŁ RADĘ!'}}})}
  if(a==='aucFail'){const q=qOf(S.qId),l=+q?.points||1;return act(n=>{const A=n.auc,p=n.players.find(x=>x.id===A.who);p.score-=l;n.current=A.who;n.last='bad';n.phase='answer';A.done='bad';rec(n,A.who,false);A.run=null;n.fx={id:uid(),type:'bad',p:A.who,d:-l,txt:rnd(fam()?MOCK_FAM:MOCK)}})}
  if(a==='penSpin'){act(n=>{const pid=n.penDue;n.pen={id:uid(),p:pid,...penWheel()};n.penDue=null;const p=n.players.find(x=>x.id===pid);if(p?.st)p.st.brow=0});clearTimeout(penT);if(S.pen.d)penT=setTimeout(penPay,6600,S.pen.id);return}
  if(a==='numX'){numX=numX===S.qId?null:S.qId;return pilRender()}
  if(a==='numEnd'){const q=qOf(S.qId),v=+q?.points||1,val=numVal(q?.answer);if(val==null)return;return act(n=>{const R=Object.entries(n.guesses||{}).map(([p,g])=>({p,g,d:Math.abs(g-val)})).sort((a,b)=>a.d-b.d);n.numRes=R;n.phase='answer';if(!R.length){n.last='none';n.fx=null;return}
    closest(n,R,'d',exPts('num',R[0].d,v),R[0].d===0?'IDEALNIE!':'NAJBLIŻEJ!')})}
  if(a==='drawGo')return act(n=>{n.drawT=uid()});
  if(/^c4/.test(a||''))return c4Click(a,b);
  if(a==='tylGo')return act(n=>{n.tg={run:uid(),t0:Date.now(),ord:qLines(qOf(n.qId)).map((_,i)=>i),ok:[]}});
  if(a==='tylOk'){if(Date.now()-tylT<450)return;tylT=Date.now();return act(n=>{const T=n.tg;T.ok.push(T.ord.shift());if(!T.ord.length)tylFin(n)})}
  if(a==='tylSkip'){if(Date.now()-tylT<450)return;tylT=Date.now();return act(n=>{n.tg.ord.push(n.tg.ord.shift())})}
  if(a==='tylEnd')return act(tylFin);
  if(/^spy/.test(a||''))return spyClick(a);
  if(/^gp/.test(a||''))return gpClick(a);
  if(/^(mal|ska|kol|glo|sto|pole|glu|zko|cza|cia)[A-Z]/.test(a||''))return g5Click(a,b);
  if(a==='teleShow')return act(teleFin);
  if(a==='tgOpen')return act(n=>{const T=n.tg,o=Object.keys(T.sent||{});for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}T.st='vote';T.ord=o;T.votes={}});
  if(a==='tgEnd')return act(n=>{const c={};for(const t of Object.values(n.tg.votes||{}))c[t]=(c[t]||0)+1;tgFin(n,Object.entries(c).map(([p,k])=>({p,k:-k})).sort((a,b)=>a.k-b.k))});
  if(a==='bombGo')return act(n=>{n.bomb={id:uid(),dur:20+Math.floor(Math.random()*41)}});
  if(a==='bombBoom')return act(n=>{if(n.bomb)n.bomb.boom=true});
  if(a==='mapEnd'){const q=qOf(S.qId),v=+q?.points||2,G=window.ZQ_GEO;if(!q?.geo||!G)return;return act(n=>{const R=Object.entries(n.pins||{}).map(([p,ll])=>({p,km:Math.round(G.km(ll,q.geo))})).sort((a,b)=>a.km-b.km);n.mapRes=R;n.phase='answer';if(!R.length){n.last='none';return}
    closest(n,R,'km',exPts('map',R[0].km,v),(R[0].km<=EXACT.map?'W PUNKT! ':'NAJBLIŻEJ! ')+R[0].km+' km')})}
  if(a==='voteEnd')return act(n=>{const c={};for(const t of Object.values(n.votes||{}))c[t]=(c[t]||0)+1;const mx=Math.max(0,...Object.values(c)),win=Object.keys(c).filter(k=>c[k]===mx);n.vwin=win;n.phase='answer';n.last='ok';
    if(win.length){const w=rnd(win);n.penDue=w;n.fx={id:uid(),type:'vote',p:w}}});
  if(a==='hintSec')return act(n=>{n.hints={...(n.hints||{}),sec:true};n.play={id:uid(),step:0}});
  if(a==='lekAgain')return act(n=>{n.lek={id:uid(),q:n.qId}});
  if(a==='lekAll')return act(n=>{n.lek={id:uid(),q:n.qId,all:true}});
  if(a==='hintTxt')return act(n=>{n.hints={...(n.hints||{}),txt:true}});
  if(a==='vplay')return act(n=>{n.vplay=uid()});
  if(a==='play')return act(n=>{n.play={id:uid(),step:Math.min(n.zoomStep||0,3)}});
  if(a==='longer')return act(n=>{n.zoomStep=Math.min(MUSMAX,(n.zoomStep||0)+1);n.play={id:uid(),step:n.zoomStep}});
  if(a==='zoomOut')return act(n=>{n.zoomStep=Math.min(3,(n.zoomStep||0)+1)});
  if(a==='faces'){const k=+b.dataset.n,v=k-1;return act(n=>{const p=n.players.find(x=>x.id===n.current);p.score+=v;n.last='ok';n.phase='answer';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:v,faces:k}})}
  if(a==='tri'){if(Date.now()-tylT<350)return;tylT=Date.now();const i=+b.dataset.n,N=triOf(qOf(S.qId))?.length||3;return act(n=>{const T=n.tg=n.tg||{};T.ok=T.ok||[];if(T.ok.includes(i))T.ok=T.ok.filter(x=>x!==i);else{T.ok.push(i);if(T.ok.length===N)triFin(n,N)}})}
  if(a==='triEnd')return act(n=>triFin(n,triOf(qOf(S.qId))?.length||3));
  const OP=a==='opt'?tgK(qOf(S.qId))==='podaj'?podO(qOf(S.qId)):optsOf(qOf(S.qId)):null,ok=OP?+b.dataset.n:null;
  if(a==='right'||OP&&ok===OP.ok){const q=qOf(S.qId),v=qValue(q);return act(n=>{n.optPick=ok;const p=n.players.find(x=>x.id===n.current);p.score+=v;n.last='ok';n.phase='answer';rec(n,p.id,true);n.fx={id:uid(),type:'ok',p:p.id,d:v}})}
  if(a==='wrong'||OP){const q=qOf(S.qId),l=S.picker?(S.selfPick?2:1)*qLoss(q):0;return act(n=>{n.optPick=ok;if(isC4(tgK(q)))n.tg={...(n.tg||{}),loss:l};const p=n.players.find(x=>x.id===n.current);p.score-=l;n.last='bad';n.phase='answer';rec(n,p.id,false);n.fx={id:uid(),type:'bad',p:p.id,d:-l,txt:rnd(fam()?MOCK_FAM:MOCK)}})}
  if(a==='mock')return act(n=>{const p=n.players.find(x=>x.id===n.current);if(!p)return;p.score-=1;n.fx={id:uid(),type:'mock',p:p.id,d:-1,txt:rnd(fam()?MOCK_FAM:MOCK)}});
  if(a==='next'){
    // „Bez kary, dalej” kasuje karę na dobre i liczenie pudeł zaczyna się od nowa
    const pen0=n=>{penAdd(n);n.pen=null;const p=n.penDue&&n.players.find(x=>x.id===n.penDue);if(p?.st)p.st.brow=0;n.penDue=null};
    if(!playable().length)return !finQs().length&&skrGo()||act(n=>{pen0(n);if(finQs().length)finNew(n);else n.phase='end'});
    return act(n=>{pen0(n);
      if(n.last==='ok'){n.picker=n.tg?.top||n.current;n.phase='pick'}
      else if(n.picker){n.phase='pick'}
      else{n.phase='wheel';n.wheel=null;n.current=null}
      n.selfPick=false;
    });
  }
  if(a?.startsWith('fin'))return finClick(a,b);
  if(a==='skSkip')return skrKoniec();
  if(a==='skr1'||a==='skr0'){skrF=a==='skr1';try{localStorage.setItem('zq-skr',skrF?'1':'0')}catch{}return pilRender()}
  if(a==='end')return skrGo()||act(n=>{penAdd(n);n.pen=null;n.penDue=null;n.menu=false;n.sk=null;n.phase='end'});
  if(a==='newgame'){draftPlayers=S?.players?.map(p=>p.name)||null;draftMode=S?.mode||'solo';S={g:uid(),v:0,gt:Date.now(),t0:Date.now(),syl:S?.syl};UNDO=null;return act(n=>{n.phase='setup'})}
}
document.addEventListener('click',pilClick);
// dla quizu testowego (testq.js): stan gry i te same przyciski, które klika prowadzący
window.ZQ_GRA={get S(){return S},set S(x){S=x;UNDO=null},get pilot(){return mode==='pilot'},get tv(){return!!chan&&tvOnline},get qs(){return qs},get quiz(){return dQz()},get gracze(){return draftPlayers||[]},get gfx(){return gfxOf()},get wer(){return document.querySelector('script[src*="game.js"]')?.src.split('v=')[1]||''},
  act,toast,qOf,catOf,cFlag,tgK,optsOf,numVal,PCOL,sendPics,finAsk,skrGo,zwiT:n=>zwiT(n),model:q=>G8M[tgK(q)]?.mam().catch(()=>{}),send:(event,payload)=>chan?.send({type:'broadcast',event,payload}),klik(d){const b=document.createElement('button');Object.assign(b.dataset,d);return pilClick({target:b})}};
document.addEventListener('change',e=>{const id=e.target?.dataset?.selfie;if(mode!=='pilot'||!id||!e.target.files?.[0])return;const p=pl(id);shrinkPic(e.target.files[0],img=>{if(p&&savePic(p.name,img)){chan?.send({type:'broadcast',event:'pic',payload:{name:p.name,img}});toast('Selfie '+p.name+' zapisane');draw()}})});
document.addEventListener('input',e=>{if(mode==='pilot'&&e.target.matches('.plist input')){draftPlayers[+e.target.dataset.i]=e.target.value;saveDraft();dupCheck();clearTimeout(nmT);nmT=setTimeout(namesSend,1500)}});
// Wpisane imię leci na TV po wyjściu z pola, dodaniu gracza albo chwili przerwy w pisaniu
let nmT=0,nmL='';
function namesSend(all){clearTimeout(nmT);if(mode!=='pilot'||!chan||!draftPlayers||(S?.phase||'setup')!=='setup')return;const n=draftPlayers.map(x=>String(x||'').trim()),k=S?.g+JSON.stringify(n);if(all!==true&&k===nmL)return;nmL=k;chan.send({type:'broadcast',event:'names',payload:{n}})}
document.addEventListener('focusout',e=>{if(e.target.matches?.('.plist input'))setTimeout(namesSend,60)});

/* ---------------- TV ---------------- */
let actx=null,tvPhaseKey='',lastTvPh=null;
// po wyjściu z odpowiedzi muzyka/teledysk gra jeszcze chwilę w tle i powoli cichnie
function fadeKill(el,rm){const v0=el.volume||1;let k=0;const f=setInterval(()=>{k+=1/35;el.volume=Math.max(0,v0*(1-k*k));if(k>=1){clearInterval(f);el.pause();el.volume=1;if(rm){try{el.removeAttribute('src');el.load()}catch{}el.remove()}}},100)}
let tailUntil=0,filmUntil=0; // filmUntil: do kiedy leci zwiastun albo skrót; wtedy gra tylko muzyka filmu
function tailMedia(){
  karStop();
  const v=document.getElementById('avid');if((v&&!v.paused&&!v.muted)||!au.paused)tailUntil=Date.now()+3700;
  if(v&&!v.paused&&!v.muted){v.removeAttribute('id');v.classList.remove('castV');v.style.cssText='position:fixed;width:1px;height:1px;opacity:0;pointer-events:none';document.body.append(v);fadeKill(v,true)}
  else if(v&&v.paused){v.removeAttribute('src');v.load();v.remove()}
  clipOff();if(!au.paused)fadeKill(au,false)
}
// teledysk dobiega końca pliku (kawałek z okna „Przygotuj piosenki” ma 45 s): dźwięk cichnie przez ostatnie 2 sekundy, zamiast się urwać
document.addEventListener('timeupdate',e=>{const v=e.target;if(v.id!=='avid'||v.muted||v.paused||v.dataset.gas||!(v.duration>20)||v.duration-v.currentTime>2.4)return;v.dataset.gas=1;
  const f=setInterval(()=>{if(v.id!=='avid'||!v.isConnected||v.paused)return clearInterval(f);const k=Math.min(1,(v.duration-v.currentTime-.15)/2);v.volume=k>0?Math.max(.01,k*k):.01},50)},true);
// Płyta przy pytaniu z muzyką: gramofon z ramieniem (style w ruch.css). W trybie lekkim zostaje prosta płyta.
function discHTML(){
  if(gfxOf()==='lite')return '<div id="qimg" class="vinyl"><i></i></div>';
  const R=(a,b)=>(a+Math.random()*(b-a)).toFixed(2),eq=Array.from({length:14},(_,i)=>`<i style="--d:${R(.28,.5)}s;--o:-${R(0,.5)}s;--a:${R(.45,.95)};--b:${R(.35,.8)}"></i>`).join('');
  return `<div id="qimg" class="vinyl v2"><i class="vE">${eq}</i><i class="vT"><i class="vG"></i><i class="vD"><img src="fx/gramofon.webp" alt=""></i><i class="vS"></i><img class="vA" src="fx/ramie.svg" alt=""></i>${[[9,'♪',-4],[84,'♫',4],[19,'♫',-6]].map(([x,z,d],i)=>`<i class="vN" style="left:${x}%;--o:${(i*.85).toFixed(2)}s;--x:${d}vh">${z}</i>`).join('')}</div>`}
// Imiona z pilota na ekranie startowym: wskakują po kolei, a lew wita każde kuflem
let setNames=[];
const lewToast=()=>{if(!window.__menu)window.ZQ_LEW?.toast(()=>sfx.clink())};
function setNamesShow(n,hi){
  const b=$('#setN'),old=setNames;if(n)setNames=n;if(!b)return;
  const L=setNames.map((x,i)=>[x,i]).filter(x=>x[0]);[...b.children].slice(L.length).forEach(e=>e.remove());
  L.forEach(([x,i],k)=>{let e=b.children[k];if(!e){e=document.createElement('span');if(!hi)e.style.animation='none';b.append(e)}e.style.setProperty('--c',PCOL[i%PCOL.length]);if(e.textContent!==x)e.textContent=x});
  if(hi&&setNames.some((x,i)=>x&&!old[i]))lewToast();
}
function tvInit(){
  root.innerHTML=`<div class="tv"><img class="krolP" id="krolP" src="krol.webp" alt=""><div class="stage" id="stage"></div><div class="score" id="tvScore"></div><div class="nowP" id="nowP"><i class="vinyl"></i><span><small class="npL">Teraz gra</small><b id="nowPt"></b></span></div></div><div class="unlock" id="unlock"><button type="button" id="unBtn">Start ekranu (dźwięk + pełny ekran)</button></div>`;
  const ub=$('#unBtn');ub.focus();
  const unlock=()=>{if(!$('#unlock'))return;try{actx=new (window.AudioContext||window.webkitAudioContext)();window.ZQ_DZ?.uzyj(actx)}catch{};try{document.documentElement.requestFullscreen?.().catch(()=>{})}catch{};window.ZQ_DZ?.wznow();$('#unlock').remove();removeEventListener('keydown',unlock,true);try{tvBg()}catch{}};
  $('#unlock').onclick=unlock;addEventListener('keydown',unlock,true);
  tvPhaseKey='';tvRender();if(!window.__menu){window.ZQ_LEW?.start();['fx/gramofon.webp','fx/ramie.svg'].forEach(s=>{(new Image()).src=s})}
  if(window.ZQ_CAST&&window.cast?.framework){
    $('#unlock')?.remove();try{actx=new (window.AudioContext||window.webkitAudioContext)();window.ZQ_DZ?.uzyj(actx)}catch{}
    const ctx=cast.framework.CastReceiverContext.getInstance();
    ctx.addCustomMessageListener('urn:x-cast:zq',e=>{const c=String(e.data?.code||'').replace(/\D/g,'').slice(0,4);if(c.length===4&&c!==chanCode)tvConnect(c)});
    ctx.start({disableIdleTimeout:true,skipPlayersLoad:true});
  }
  if(sylM)sylTv();
}
function tone(f,d,type='square',vol=.08,slide=0){if(!actx)return;const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+d)}
let mixOut=null,nBuf=null;
function mix(){if(!actx)return null;if(!mixOut){const c=actx.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=4;const m=actx.createGain();m.gain.value=.9;c.connect(m);m.connect(actx.destination);mixOut=c;const L=actx.sampleRate;nBuf=actx.createBuffer(1,L,L);const d=nBuf.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1}return mixOut}
function env(g,t,a,v,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
function osc(f,t,d,{type='sine',vol=.1,a=.005,lp=0,slide=0,vib=0}={}){const out=mix();if(!out)return;const o=actx.createOscillator(),g=actx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  if(vib){const l=actx.createOscillator(),lg=actx.createGain();l.frequency.value=vib;lg.gain.value=f*.03;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+d+a+.05)}
  let n=o;if(lp){const f2=actx.createBiquadFilter();f2.type='lowpass';f2.frequency.value=lp;o.connect(f2);n=f2}n.connect(g);g.connect(out);env(g,t,a,vol,d);o.start(t);o.stop(t+a+d+.05)}
function noise(t,d,{vol=.2,bp=2000,q=1,to=0}={}){const out=mix();if(!out)return;const s=actx.createBufferSource();s.buffer=nBuf;const f=actx.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(bp,t);if(to)f.frequency.exponentialRampToValueAtTime(to,t+d);f.Q.value=q;const g=actx.createGain();s.connect(f);f.connect(g);g.connect(out);env(g,t,.004,vol,d);s.start(t,Math.random()*.5);s.stop(t+d+.05)}
function bell(f,t,vol=.12,d=.9){osc(f,t,d,{vol});osc(f*2.01,t,d*.6,{vol:vol*.35});osc(f*3.02,t,d*.35,{vol:vol*.15})}
const T0=()=>actx?actx.currentTime+.01:0;
const sfx={
  stamp(){const t=T0();if(!mix())return;noise(t,.12,{vol:.55,bp:180,q:.7});osc(90,t,.25,{type:'sine',vol:.35,slide:40})},
  drum(d){const t=T0();if(!mix())return;let k=0,x=0;const part=()=>{for(const e=Math.min(d,x+1);x<e;x+=.055)noise(t+x,.05,{vol:.05+.25*(x/d),bp:900+((k++)%2)*300,q:.9});if(x<d)setTimeout(part,600)};part();noise(t+d,.9,{vol:.5,bp:5000,q:.4});osc(98,t+d,.5,{vol:.35})},
  ok(){const t=T0();if(!mix())return;bell(1046.5,t,.14,.6);bell(1568,t+.12,.13,1.1);[523.3,659.3,784].forEach(f=>osc(f,t+.12,.9,{type:'triangle',vol:.05,a:.02}))},
  bad(){const t=T0();if(!mix())return;[140,147].forEach(f=>osc(f,t,.65,{type:'sawtooth',vol:.11,a:.01,lp:900}));osc(70,t,.65,{type:'square',vol:.05,lp:400})},
  mock(){const t=T0();if(!mix())return;[392,370,349.2,329.6].forEach((f,i)=>{const last=i===3;osc(f/2,t+i*.42,last?1.1:.34,{type:'sawtooth',vol:.09,a:.03,lp:1100,vib:last?6:0})})},
  tick(){const t=T0();if(!mix())return;osc(1250,t,.05,{vol:.08,slide:900})},
  click(t){if(!mix())return;noise(t??T0(),.025,{vol:.35,bp:3200,q:2});osc(2200,t??T0(),.015,{type:'triangle',vol:.03})},
  spin(dur=5.3){if(!mix())return;const t0=T0();let t=0,gap=.035;const part=()=>{for(const e=Math.min(dur-.2,t+.8);t<e;gap*=1.075){this.click(t0+t);t+=gap}if(t<dur-.2)setTimeout(part,400)};part()},
  win(){const t=T0();if(!mix())return;[[523.3,0],[659.3,.14],[784,.28],[1046.5,.42]].forEach(([f,dt])=>osc(f,t+dt,dt===.42?1.2:.16,{type:'sawtooth',vol:.07,a:.01,lp:2400}));[523.3,659.3,784].forEach(f=>osc(f,t+.42,1.2,{type:'triangle',vol:.05,a:.02}));bell(2093,t+.42,.06,1.2)},
  boom(){const t=T0();if(!mix())return;noise(t,1.6,{vol:.6,bp:120,q:.5,to:60});osc(55,t,1.2,{type:'sawtooth',vol:.15,lp:300,slide:30})},
  btick(){const t=T0();if(!mix())return;osc(1100,t,.07,{vol:.32,slide:700});osc(2200,t,.03,{type:'square',vol:.12})},
  bboom(){const t=T0();if(!mix())return;noise(t,2.2,{vol:1,bp:110,q:.4,to:50});noise(t,.35,{vol:.7,bp:1800,q:.7,to:400});osc(48,t,1.8,{type:'sawtooth',vol:.4,lp:300,slide:25});osc(70,t,.6,{vol:.6,slide:30})},
  coin(){const t=T0();if(!mix())return;osc(2349,t,.09,{vol:.06});osc(3520,t+.035,.22,{vol:.05})},
  clink(){const t=T0()+.8;if(!mix())return;[2093,3136,4699].forEach((f,i)=>osc(f,t,1.1-i*.25,{vol:.08-i*.02}))},
  whoosh(){const t=T0();if(!mix())return;noise(t,.45,{vol:.18,bp:300,q:.8,to:3500})},
};
// ryk lwa (film/ryk-*.mp3) przy zwycięzcy na podium: ZQ_RYK={pod:'d2'}; gdy plik się nie pobrał, gra stary dźwięk
const RYK={},rykWez=n=>RYK[n]||(RYK[n]=actx?fetch(`film/ryk-${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(a=>actx.decodeAudioData(a)).then(b=>RYK[n]={b}).catch(()=>{delete RYK[n]}):null);
sfx.ryk=(n,zam,gl=.8)=>{const b=n&&RYK[n]?.b;if(!b){if(n)rykWez(n);return zam?.()}if(!mix())return;const s=actx.createBufferSource(),g=actx.createGain();s.buffer=b;g.gain.value=gl;s.connect(g).connect(mix());s.start(T0())};
// podczas filmu milczą dźwięki ekranu, który czeka pod spodem; odliczanie do północy słychać zawsze
for(const k in sfx){const f=sfx[k];sfx[k]=(...a)=>{if(Date.now()<filmUntil&&!document.querySelector('.syO'))return;return f.apply(sfx,a)}}
if(window.ZQ_EF)window.ZQ_EF.sfx=sfx;
if(window.__pg)window.__pg.kit={sfx,ryk:rykWez,face:p=>faceHTML(p)}; // tylko strona z przykładami
function confetti(n=36){if(mode==='tv')return;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const fr=document.createDocumentFragment(),all=[];for(let i=0;i<n;i++){const b=document.createElement('i');b.className='boom';b.style.left=innerWidth/2+'px';b.style.top=innerHeight*.45+'px';b.style.background=PCOL[i%PCOL.length];const a=Math.random()*Math.PI*2,r=innerHeight*(.25+Math.random()*.6);b.style.setProperty('--x',Math.cos(a)*r*1.4+'px');b.style.setProperty('--y',Math.sin(a)*r+'px');fr.append(b);all.push(b)}document.body.append(fr);setTimeout(()=>all.forEach(b=>b.remove()),1700)}
function bgDots(){return `<div class="bg">${Array.from({length:8},(_,i)=>`<i style="width:${10+i*4}vh;height:${10+i*4}vh;left:${(i*23)%95}%;top:${(i*41)%85}%;background:${PCOL[i]};animation-delay:${-i*1.1}s"></i>`).join('')}</div>`}
function ledRing(){let h='';for(let i=0;i<32;i++){const t=i/32*Math.PI*2;h+=`<circle cx="${(50+47*Math.cos(t)).toFixed(2)}" cy="${(50+47*Math.sin(t)).toFixed(2)}" r="1.15" class="${i%2?'la':'lb'}"/>`}const on=k=>`<svg class="leds ledOn ${k}" viewBox="0 0 100 100">${h}</svg>`;return `<svg class="leds" viewBox="0 0 100 100">${h}</svg>${on('onA')}${on('onB')}`}
// szerokość napisu w jednostkach czcionki, żeby imię na kole mieściło się między lwem a buźką
let mCx=null;const txtW=t=>{mCx=mCx||document.createElement('canvas').getContext('2d');mCx.font='800 100px Montserrat';return Math.max(1,mCx.measureText(t).width/100)};
// Koło w wersji W4: imiona duże, od brzegu, w razie potrzeby w dwóch liniach, a buźki bliżej lwa
const wAr4=n=>Math.max(2.6,Math.min(5.4,17.4*Math.tan(Math.min(Math.PI/2.4,Math.PI/n))*.8));
function wheelSVG4(L){
  const n=L.length,a=360/n,R=50,shade=['#7a1626','#34100f','#571019'],t2=Math.tan(Math.min(Math.PI/2.4,Math.PI/n)),ar=wAr4(n),r0=17.4+ar+1.6,r1=43.4,w=r1-r0,room=2*(r0+1)*t2*.84;
  const pt=(r,t)=>`${(50+r*Math.cos(t)).toFixed(3)} ${(50+r*Math.sin(t)).toFixed(3)}`;let defs='';
  const segs=L.map((p,i)=>{const s=(i*a-90)*Math.PI/180,e=((i+1)*a-90)*Math.PI/180,m=(i+.5)*a-90,big=a>180?1:0,u=picOf(p),W=String(p.name||'?').trim().split(/\s+/).flatMap(x=>x.match(/[^-]+-?|-+/g)),J=A=>A.join(' ').replace(/- /g,'-');
    let best={f:0};for(let k=1;k<=W.length;k++){const T=[J(W.slice(0,k)),J(W.slice(k))].filter(Boolean),f=Math.min(6,w/Math.max(...T.map(txtW)),room/(T.length*1.04));if(f>best.f+.15||k===W.length&&f>=best.f)best={f,T}}
    const f=best.f,ax=67.4,face=u?`<image href="${esc(u)}" x="${(ax-ar).toFixed(2)}" y="${(50-ar).toFixed(2)}" width="${(2*ar).toFixed(2)}" height="${(2*ar).toFixed(2)}" ${isCut(u)?'preserveAspectRatio="xMidYMid meet"':`clip-path="url(#wd${i})" preserveAspectRatio="xMidYMid slice"`} transform="rotate(90 ${ax} 50)"/>`:`<text x="${ax}" y="50" transform="rotate(90 ${ax} 50)" text-anchor="middle" dominant-baseline="central" font-weight="900" font-size="${(ar*1.15).toFixed(2)}" fill="${esc(p.color)}">${esc(([...W[0]][0]||'?').toUpperCase())}</text>`;
    defs+=`<clipPath id="wd${i}"><circle cx="${ax}" cy="50" r="${ar.toFixed(2)}"/></clipPath>`;
    return `<path d="M50 50 L${pt(R,s)} A${R} ${R} 0 ${big} 1 ${pt(R,e)}Z" fill="${shade[n%2&&n>1&&i===n-1?2:i%2]}"/><path d="M${pt(R,s)} A${R} ${R} 0 ${big} 1 ${pt(R,e)} L${pt(45.4,e)} A45.4 45.4 0 ${big} 0 ${pt(45.4,s)}Z" fill="${esc(p.color)}"/><g transform="rotate(${m.toFixed(3)} 50 50)" font-family="Montserrat"><g class="wmF"><circle cx="${ax}" cy="50" r="${(ar+.6).toFixed(2)}" fill="#1a0a08" stroke="#e9b949" stroke-width=".6"/>${face}</g>${best.T.map((x,j)=>`<text x="${(50+(r0+r1)/2).toFixed(2)}" y="${(50+(j-(best.T.length-1)/2)*f*1.04).toFixed(2)}" text-anchor="middle" dominant-baseline="central" font-weight="900" font-size="${f.toFixed(2)}" fill="#fff3d6">${esc(x)}</text>`).join('')}</g><line x1="50" y1="50" x2="${pt(R,s).replace(' ','" y2="')}" stroke="#e9b949" stroke-width=".6"/>`}).join('');
  return `<svg viewBox="0 0 100 100" id="wsvg" style="transform:rotate(${wheelRot}deg)"><defs>${defs}</defs>${segs}<circle cx="50" cy="50" r="10" fill="#0d0e12" stroke="#e9b949" stroke-width="1.2"/></svg>`;
}
function wheelSVG(players){
  const n=players.length,a=360/n,R=50,shade=['#1c1e24','#26282f','#202228'];
  const ar=Math.max(3.2,Math.min(7,36*Math.sin(Math.PI/n)*.78)),ra=43-ar-.7,r0=13.8,r1=ra-ar-1.8,rn=(r0+r1)/2;
  let defs='';
  const segs=players.map((p,i)=>{const s=(i*a-90)*Math.PI/180,e=((i+1)*a-90)*Math.PI/180,m=((i+.5)*a-90),mr=m*Math.PI/180;
    const pt=(r,t)=>`${(50+r*Math.cos(t)).toFixed(3)} ${(50+r*Math.sin(t)).toFixed(3)}`;
    const big=a>180?1:0,fs=Math.max(1.7,Math.min(4.2,(r1-r0)/txtW(p.name))).toFixed(2);
    const ax=50+ra*Math.cos(mr),ay=50+ra*Math.sin(mr),u=picOf(p);
    defs+=`<clipPath id="wc${i}"><circle cx="${ax.toFixed(2)}" cy="${ay.toFixed(2)}" r="${ar.toFixed(2)}"/></clipPath>`;
    const avatar=u?`<image href="${esc(u)}" x="${(ax-ar).toFixed(2)}" y="${(ay-ar).toFixed(2)}" width="${(2*ar).toFixed(2)}" height="${(2*ar).toFixed(2)}" ${isCut(u)?'preserveAspectRatio="xMidYMid meet"':`clip-path="url(#wc${i})" preserveAspectRatio="xMidYMid slice"`} transform="rotate(${m+90} ${ax.toFixed(2)} ${ay.toFixed(2)})"/>`:`<text x="${ax.toFixed(2)}" y="${ay.toFixed(2)}" transform="rotate(${m+90} ${ax.toFixed(2)} ${ay.toFixed(2)})" text-anchor="middle" dominant-baseline="central" font-family="Montserrat" font-weight="900" font-size="${(ar*1.1).toFixed(2)}" fill="${esc(p.color)}">${esc(([...String(p.name).trim()][0]||'?').toUpperCase())}</text>`;
    return `<path d="M50 50 L${pt(R,s)} A${R} ${R} 0 ${big} 1 ${pt(R,e)}Z" fill="${shade[i%(n%2&&n>1?3:2)]}"/>`+
      `<path d="M${pt(R,s)} A${R} ${R} 0 ${big} 1 ${pt(R,e)} L${pt(44,e)} A44 44 0 ${big} 0 ${pt(44,s)}Z" fill="${esc(p.color)}"/>`+
      `<circle cx="${ax.toFixed(2)}" cy="${ay.toFixed(2)}" r="${(ar+.7).toFixed(2)}" fill="#0d0e12" stroke="${esc(p.color)}" stroke-width=".7"/>${avatar}`+
      `<text x="${(50+rn*Math.cos(mr)).toFixed(2)}" y="${(50+rn*Math.sin(mr)).toFixed(2)}" transform="rotate(${m} ${(50+rn*Math.cos(mr)).toFixed(2)} ${(50+rn*Math.sin(mr)).toFixed(2)})" text-anchor="middle" dominant-baseline="central" font-family="Montserrat" font-weight="800" font-size="${fs}" fill="#f4f4f6">${esc(p.name)}</text>`+
      `<line x1="50" y1="50" x2="${pt(R,s).replace(' ','" y2="')}" stroke="#e9b949" stroke-width=".55" opacity=".9"/>`}).join('');
  return `<svg viewBox="0 0 100 100" id="wsvg" style="transform:rotate(${wheelRot}deg)"><defs>${defs}<radialGradient id="wshade" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>${segs}<circle cx="50" cy="50" r="50" fill="url(#wshade)"/><circle cx="50" cy="50" r="10" fill="#0d0e12" stroke="#e9b949" stroke-width="1.2"/></svg>`;
}
// Kafelki kategorii: po 3 w rzędzie, a gdy się nie dzieli równo, układ symetryczny bez samotnego kafelka. Od 13 po 4, od 17 po 5.
const tileRows=n=>({1:[1],2:[2],4:[2,2],7:[2,3,2],8:[3,2,3],10:[3,2,2,3],13:[3,4,3,3],14:[4,3,3,4]})[n]||(k=>Array.from({length:Math.ceil(n/k)},(_,i)=>Math.min(k,n-i*k)))(n<=12?3:n<=16?4:5);
// Praca jest pocięta na kawałki (yield): przy budowaniu na zapas idą po jednym, więc TV ani na moment nie staje.
function* fitGen(b){
  const sc=$('#tvScore'),lim=(sc&&!sc.hidden?sc.getBoundingClientRect().top:innerHeight)-innerHeight*.02;
  b.style.maxHeight='none';
  const T=[...b.querySelectorAll('.tile')],N=T.map(t=>t.querySelector('.tName'));
  const fk=[innerWidth,innerHeight,Math.round(lim),[...b.parentNode.children].map(x=>x===b?0:x.offsetHeight).join('/'),document.fonts?.status,T.map(t=>t.dataset.c+(t.querySelector('.tAll')?1:0)+(t.classList.contains('fold')?1:0)).join()].join('|'),mem=fitMem.get(fk);
  if(mem){if(b.dataset.fk===fk)return;b.dataset.fk=fk;b.style.setProperty('--fz',mem.f);T.forEach((t,i)=>{t.style.minHeight=mem.h;if(N[i])N[i].style.fontSize=mem.n[i]});return}
  // najpierw wszystkie odczyty, potem wszystkie zapisy (bez szarpania układu)
  const eq=function*(){T.forEach((t,i)=>{t.style.minHeight='';if(N[i])N[i].style.fontSize=''});yield;
    const r=N.map(n=>n?[n.scrollWidth,n.clientWidth]:null);
    N.forEach((n,i)=>{if(n&&r[i][0]>r[i][1]+1)n.style.fontSize=`calc(var(--tn) * ${Math.max(.55,r[i][1]/r[i][0]*.97).toFixed(3)})`});yield;
    const m=Math.max(0,...T.map(t=>t.offsetHeight));T.forEach(t=>t.style.minHeight=m+'px')};
  let f=1;b.style.setProperty('--fz',f);yield* eq();
  // tablica stoi na środku, więc za wysoka ucieka też górą: liczy się miejsce od górnej krawędzi ekranu, a nie od jej początku
  // u góry zostaje wyraźny margines, bo niektóre telewizory ucinają brzegi obrazu
  const mt=innerHeight*.045;
  for(let i=0;i<9;i++){yield;const R=b.getBoundingClientRect();if(R.bottom<=lim+1&&R.top>=mt-1)break;const g=(lim-Math.max(R.top,mt))/R.height;f=Math.max(.3,f*Math.max(.5,g<.9?(g+(lim-R.top)/R.height)/2:Math.min(.98,(g+1)/2)));b.style.setProperty('--fz',f);yield* eq()}
  b.dataset.fk=fk;fitMem.set(fk,{f,h:T[0]?.style.minHeight||'',n:N.map(n=>n?.style.fontSize||'')});
}
function fitBoard(){const b=document.querySelector('.tv #stage .board');if(b)for(const _ of fitGen(b));}
const fitMem=new Map();
addEventListener('resize',()=>{if(mode==='tv')fitBoard()});
let seenPen=null,penRot=0;
// Koło kary w stylu koła fortuny: złota obręcz z lampkami, lew w środku, bordowe pola, cały tekst zadania w dwóch lub trzech wierszach
function penSVG3(L,pt){const tw=txtW,n=L.length||1,a=360/n,R=50,C=n%2?['#7a1628','#2a1210','#4c0f1c']:['#7a1628','#2a1210'],r0=13.4,r1=48.4,W=r1-r0;
  const segs=L.map((t,i)=>{const v=pt[i]||0,s0=(i*a-90)*Math.PI/180,e=((i+1)*a-90)*Math.PI/180,m=(i+.5)*a-90,col=v>0?'#e9b949':v<0?'#0b0707':C[n%2&&i===n-1?2:i%2],P=(r,t)=>`${(50+r*Math.cos(t)).toFixed(2)} ${(50+r*Math.sin(t)).toFixed(2)}`;
    let tx;if(v)tx=[(v>0?'+':'−')+Math.abs(v)+' pkt'];
    // najkrótszy podział na wiersze, w którym litery są największe, a wiersze mieszczą się w klinie
    let fs=v?5:0;if(!v){const w=String(t).split(/\s+/),wd=new Map(),txtW=x=>{let y=wd.get(x);if(y==null)wd.set(x,y=tw(x));return y};for(let k=1;k<=3;k++){const lim=Math.max(...w.map(txtW),txtW(t)/k*1.12),ln=[];for(const x of w){const y=ln.length?ln[ln.length-1]+' '+x:x;if(ln.length&&txtW(y)<=lim)ln[ln.length-1]=y;else ln.push(x)}
      const f=Math.min(3.5,W/Math.max(...ln.map(txtW)),2*(r0+W*.34)*Math.sin(Math.min(a,90)*Math.PI/360)*.96/(ln.length*1.08));if(f>fs){fs=f;tx=ln}}}
    const x=50+r1-(v?9.6:.6),an=v?'middle':'end';
    return `<path d="M50 50 L${P(R,s0)} A${R} ${R} 0 ${a>180?1:0} 1 ${P(R,e)}Z" fill="${col}" stroke="#e9b949" stroke-width=".45"/><g transform="rotate(${m.toFixed(2)} 50 50)" font-family="Montserrat" font-weight="${v?900:800}" font-size="${fs.toFixed(2)}" fill="${v>0?'#2a1503':v<0?'#ff9a9a':'#fff3d6'}" text-anchor="${an}">${tx.map((l,j)=>`<text x="${x}" y="${(50+(j-(tx.length-1)/2)*fs*1.08).toFixed(2)}" dominant-baseline="central">${esc(l)}</text>`).join('')}</g>`}).join('');
  const led=(k,c)=>`<svg class="pLed ${c}" viewBox="0 0 100 100">${Array.from({length:12},(_,i)=>{const t=(i*2+k)*15*Math.PI/180;return `<circle cx="${(50+47.9*Math.cos(t)).toFixed(2)}" cy="${(50+47.9*Math.sin(t)).toFixed(2)}" r="1.05"/>`}).join('')}</svg>`;
  return `<i class="pRim"></i>${led(0,'bg')}${led(1,'bg')}${led(0,'la')}${led(1,'lb')}<svg viewBox="0 0 100 100" id="psvg">${segs}</svg><i class="pHub"></i><i class="pPtr"></i>`}
function tvPen(){
  const P=S?.pen;let o=$('#penOv');
  if(!P){o?.remove();seenPen=null;return}
  if(P.id===seenPen)return;seenPen=P.id;o?.remove();
  const L=P.list||[],n=L.length||1,a=360/n,R=50,cols=['#9f1239','#6d28d9','#0369a1','#b45309','#0f766e','#a21caf','#3730a3'];
  const pt=P.pt||[],d=P.d||0;let ci=0;
  const segs=L.map((t,i)=>{const v=pt[i]||0,s0=(i*a-90)*Math.PI/180,e=((i+1)*a-90)*Math.PI/180,m=(i+.5)*a-90,lab=v?(v>0?'+':'−')+Math.abs(v)+' pkt':t.length>16?t.slice(0,15)+'…':t;
    return `<path d="M50 50 L${50+R*Math.cos(s0)} ${50+R*Math.sin(s0)} A${R} ${R} 0 ${a>180?1:0} 1 ${50+R*Math.cos(e)} ${50+R*Math.sin(e)}Z" fill="${v>0?'#f2c14e':v<0?'#0c0a09':cols[ci++%cols.length]}" stroke="#fff" stroke-opacity=".5" stroke-width=".4"/><text x="${50+R*.58}" y="50" transform="rotate(${m} 50 50)" text-anchor="middle" dominant-baseline="middle" font-family="Montserrat" font-weight="${v?900:800}" font-size="${v?5:3}" fill="${v>0?'#2a1503':v<0?'#ff8f8f':'#fff'}">${esc(lab)}</text>`}).join('');
  o=document.createElement('div');o.id='penOv';o.className='penOv'+(W3()?' p3':'')+(W4()?' p4':'');
  o.innerHTML=`<h2>🎡 Koło kary: <em>${esc(pl(P.p)?.name)}</em></h2><div class="penW"><i class="penPtr"></i><svg viewBox="0 0 100 100" id="psvg">${segs}<circle cx="50" cy="50" r="7" fill="#f5c542" stroke="#7a5a00" stroke-width=".8"/></svg></div><div class="penRes" id="penRes"></div>`;
  if(W3()){o.querySelector('.penW').innerHTML=penSVG3(L,pt);let k=0;const t=setInterval(()=>{const w=document.querySelector('.p3 .penW');if(!w||++k>60)return clearInterval(t);w.classList.toggle('ledB')},250)}
  document.body.append(o);
  const svg=$('#psvg');penRot=Math.ceil(penRot/360)*360+360*6+(360-(P.k+.5)*a)+(Math.random()-.5)*a*.5;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{svg.style.transform=`rotate(${penRot}deg)`}));
  wheelSnd(5);
  // wynik powstaje niewidoczny pod koniec kręcenia, gdy i tak widać już, gdzie koło stanie, na koniec tylko się pokazuje
  const r=o.querySelector('#penRes');
  setTimeout(()=>{if(!o.isConnected)return;const p=pl(P.p),sc=(p?.score||0)+(d&&!S.pen?.done?d:0);r.classList.add('vPre');
    if(W4()){const t=d?(d>0?'+':'−')+Math.abs(d)+' '+odm(d,'punkt','punkty','punktów'):String(L[P.k]||'');
      r.innerHTML=`<span class="wyr"><i class="wyW g"></i><i class="wyW d"></i><span class="wyT"><small>${d>0?'Łaska króla':d<0?'Król zabiera':'Rozkaz króla'}</small>${faceHTML(p)}<b>${esc(p?.name)}</b><strong style="font-size:${fit4(t,64,d?1:t.length>60?4:3,d?10.5:6.6)}vh">${esc(t)}</strong>${d?`<em>Teraz ma ${sc<0?'−':''}${Math.abs(sc)} pkt</em>`:''}</span></span>`;return}
    r.innerHTML=`${window.DUDE?DU(p,'drink','<i class="glass">'+(d>0?'🎉':d<0?'💸':fam()?'🥤':'🥃')+'</i>'):''}<div class="${d>0?'plus':''}">${d?(d>0?'+':'−')+Math.abs(d)+' '+odm(d,'punkt','punkty','punktów')+`<small>${esc(p?.name)} ma teraz ${sc<0?'−':''}${Math.abs(sc)} pkt</small>`:esc(L[P.k]||'')}</div>`},4300);
  setTimeout(()=>{if(!o.isConnected)return;
    if(W4()){const w=o.querySelector('.penW'),b=w.getBoundingClientRect(),vh=innerHeight/100;r.classList.remove('vPre');o.classList.add('done');
      const op={duration:650,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'};w.animate([{transform:'none'},{transform:`translate(${(43*vh-b.left-b.width/2).toFixed(1)}px,${(50*vh-b.top-b.height/2).toFixed(1)}px)`}],op);o.querySelector('h2').animate([{opacity:1},{opacity:0}],{...op,duration:250});
      if(d>0)sfx.ok();else{sfx.bad();setTimeout(()=>{if(o.isConnected)sfx.mock()},600)}return}
    const mv=[o.querySelector('h2'),o.querySelector('.penW')],y0=mv.map(e=>{const b=e.getBoundingClientRect();return b.top+b.height/2});
    r.classList.remove('vPre');o.classList.add('done');
    mv.forEach((e,i)=>{const b=e.getBoundingClientRect(),y=y0[i]-(b.top+b.height/2);e.animate([{transform:`translateY(${y}px) scale(1)`,opacity:1},{}],{duration:600,easing:'cubic-bezier(.3,.7,.3,1)'})});
    if(d>0)sfx.ok();else{sfx.bad();setTimeout(()=>{if(o.isConnected)sfx.mock()},600)}},5300);
}
// miejsca od 4 w dół: gdy nie mieszczą się w jednym rzędzie, idą mniejszą czcionką, żeby nagrody nie wyszły poza ekran
const restMany=L=>L.reduce((s,p)=>s+26.6+3*txtW(p.name),0)>166;
// Podium w sali tronowej: odsłania je kurtyna, którą kończy się skrót wieczoru, a miejsca wjeżdżają po kolei. el = ile sekund temu się zaczęło, więc odświeżenie TV niczego nie powtarza
const POD={kurt:1.3,t3:3.1,t2:4.9,t1:7.2,rest:8.8,nag:10};let podT=[];
function podSala(st,{R,rk,pk,top,endT,fw}){
  const fresh=window.__endG!==S.g;if(fresh){window.__endG=S.g;window.__endT0=Date.now()}const el=(Date.now()-(window.__endT0||0))/1000,d=x=>(x-el).toFixed(2)+'s',W=innerWidth/innerHeight*100;
  const fs=(t,max,w)=>Math.min(max,w/txtW(t)).toFixed(2),T={0:POD.t1,1:POD.t2,2:POD.t3},H=fw?{0:33,1:27,2:22.5}:{0:32,1:25.5,2:20},dl=R.length>3,nag=awardsHTML(POD.nag-3-el),pusto=!dl&&!nag;
  const pre=fw?'Podium wieczoru':TX('A zjebem wieczoru… znaczy mistrzem zostaje…','A zwycięzcą zostaje…'),kon=fw?'A TERAZ PODIUM!':'KTO ZAKŁADA KORONĘ?',i=endT.indexOf(': ');
  st.innerHTML=`<div class="endScr sala${pusto?' pusto':''}${fw?' zFin':''}"><img class="pdT" src="sceny/sala.webp" alt=""><i class="pdC"></i>
  <h1 class="pdH"><span class="a" style="--d:${d(POD.kurt+.9)};--d2:${d(POD.t1-.1)};font-size:${fs(pre,7,W*.86)}vh">${pre}</span><span data-w style="--d:${d(POD.t1+.5)};font-size:${fs(endT,9,W*.86)}vh">${esc(endT.slice(0,i+2))}<u>${esc(endT.slice(i+2))}</u></span></h1>
  <div class="pdP"><i class="pdG" style="--d:${d(POD.t1+.6)}"></i>${top.map(p=>{const r=R.indexOf(p),k=rk(p);return`<div class="pdK k${k+1}" style="--d:${d(T[r])};--w:${H[r]+(pusto?8:0)}vh">${faceHTML(p)}<div class="pdB"><i>${k+1}</i><b style="font-size:${fs(p.name,5,r?42:48)}vh">${esc(p.name)}</b><strong>${pk(p,1)}</strong>${fw?`<em>cała gra: ${p.score} pkt</em>`:''}</div></div>`}).join('')}</div>
  ${dl?`<div class="rest r3${restMany(R.slice(3))?' many':''}" data-w style="--d:${d(POD.rest)}">${R.slice(3).map(p=>`<span style="--c:${esc(p.color)}"><i>${rk(p)+1}</i>${faceHTML(p)}<b>${esc(p.name)}</b><em>${pk(p)}${fw?` <small>${p.score} pkt</small>`:''}</em></span>`).join('')}</div>`:''}${nag}
  <i class="pdZ l" style="--d:${d(POD.kurt)}"></i><i class="pdZ r" style="--d:${d(POD.kurt)}"></i><i class="pdN" style="--d:${d(POD.kurt+.5)}"></i><b class="pdX" style="--d:${d(POD.kurt-.5)};font-size:${fs(kon,13,W*.8)}vh">${kon}</b></div>`;
  if(!fresh)return;window.ZQ_KOR?.preload(1,top[0]?.color);podT.forEach(clearTimeout);if(window.ZQ_RYK?.pod){rykWez(ZQ_RYK.pod);tailUntil=Math.max(tailUntil,Date.now()+(POD.t1+4.2)*1e3)}// muzyka w tle czeka, aż wybrzmi ryk
  const at=(t,f)=>setTimeout(()=>{if(S?.phase==='end')f()},t*1000);
  podT=[at(POD.t3,()=>sfx.whoosh()),at(POD.t2,()=>sfx.whoosh()),at(POD.t1,()=>sfx.whoosh()),at(POD.t1+.6,()=>sfx.ryk(window.ZQ_RYK?.pod,()=>sfx.win()))]}
function awardsHTML(off=0){
  const P=S.players||[],st=p=>p.st||{},best=(k,min=1)=>{let m=null;for(const p of P)if((st(p)[k]||0)>=min&&(!m||(st(p)[k]||0)>(st(m)[k]||0)))m=p;return m};
  const A=[[TX('💩','😅'),TX('Największy Zjeb wieczoru','Pechowiec wieczoru'),best('bad'),p=>st(p).bad+' '+odm(st(p).bad,'zła odpowiedź','złe odpowiedzi','złych odpowiedzi')],['🧠','Geniusz',best('best',2),p=>'seria '+st(p).best+' z rzędu'],['🎲','Hazardzista',best('self'),p=>st(p).self+'× wybrał siebie'],['🥃','Król kielonków',best('trap'),p=>st(p).trap+' '+odm(st(p).trap,'pułapka','pułapki','pułapek')]].filter(x=>x[2]);
  // po ostatniej rundzie o miejscach decydują schody, więc najwięcej punktów z całej gry to osobna nagroda (przy remisie punkty i tak widać pod każdą osobą)
  const F=S.view?.fin,M=Math.max(0,...P.map(p=>p.score||0)),kr=P.filter(p=>p.score===M);if(F?.win&&!F.plain&&M&&kr.length===1)A.splice(1,0,['👑','Król punktów',kr[0],()=>M+' pkt w całej grze']);
  if(A.length>4)A.splice(A.findIndex(x=>x[1]==='Hazardzista'),1);
  if(!A.length)return'';
  const nf=t=>{const n=A.length,[m,w]=n>3?[3.6,18.5]:n>2?[3.6,36]:[5,54];return Math.min(m,w/Math.max(...String(t).split(/\s+/).map(txtW))).toFixed(2)};// najdłuższe słowo imienia ma się zmieścić w karcie
  if(W3())return `<div class="awards a3 n${A.length}">${A.map((x,i)=>`<div style="--c:${esc(x[2].color)};animation-delay:${off+3+i*1.2}s">${faceHTML(x[2],'',`<i class="bdg">${x[0]}</i>`)}<span class="aT"><b>${x[1]}</b><em style="font-size:${nf(x[2].name)}vh">${esc(x[2].name)}</em><small>${esc(x[3](x[2]))}</small></span></div>`).join('')}</div>`;
  return `<div class="awards">${A.map((x,i)=>`<div style="--c:${esc(x[2].color)};animation-delay:${off+3+i*1.2}s">${i===0&&window.DUDE&&best('bad')===x[2]?DU(x[2],'baby','<i class="bottle">🍼</i>',7):`<span>${x[0]}</span>`}<b>${x[1]}</b><em>${esc(x[2].name)}</em><small>${esc(x[3](x[2]))}</small></div>`).join('')}</div>`;
}
// Korona lidera: zmienia właściciela dopiero, gdy punkty dolecą na tablicę
let crownId=null,crownG=null,crownHold=0;
const leadId=()=>{const R=[...(S?.players||[])].sort((a,b)=>b.score-a.score);return R[0]&&R[0].score>0&&R[0].score>(R[1]?.score??-1e9)?R[0].id:null};
function crownUpd(quiet){
  window.ZQ_EF?.ogniska?.(S?.players||[]);
  const n=leadId(),old=crownId;crownId=n;const EF=window.ZQ_EF,was=EF?.korona&&!quiet&&old&&old!==n&&gfxOf()!=='lite'&&$(`#tvScore [data-p="${CSS.escape(old)}"] .crw`)?.getBoundingClientRect();
  document.querySelectorAll('#tvScore .ldr').forEach(e=>{if(e.dataset.p!==n){e.classList.remove('ldr');e.querySelector('.crw')?.remove()}});
  const e=n&&$(`#tvScore [data-p="${CSS.escape(n)}"]`);if(!e||e.classList.contains('ldr'))return;
  e.classList.add('ldr');e.insertAdjacentHTML('afterbegin',`<u class="crw${quiet?'':' drop'}">👑</u>`);
  if(quiet||!old||old===n)return;
  if(was?.width){const c=e.querySelector('.crw');c.classList.remove('drop');c.style.opacity=0;const f=pl(n);EF.koronaLot(was,c.getBoundingClientRect(),faceHTML(f),f.name,()=>{const k=$(`#tvScore [data-p="${CSS.escape(n)}"] .crw`);if(k)k.style.opacity=''});return}
  const z=e.getBoundingClientRect(),t=document.createElement('div');t.className='ldrMsg';t.textContent=`👑 ${pl(n)?.name} na prowadzeniu!`;
  EF.przy(t,z);sfx.whoosh();setTimeout(()=>t.remove(),2800);
}
// Do wejścia banera tablica pokazuje stary wynik, żeby nie zdradzała, czy odpowiedź była dobra
let fxHold=null;
const scoreOf=p=>{const f=S.fx;return fxBootDone&&f&&f.d&&(S.phase==='answer'||f.id===fxHold)&&(f.type==='ok'||f.type==='bad')&&(f.id!==seenFx||f.id===fxHold)&&[f.p,...(f.also||[])].includes(p.id)?p.score-f.d:p.score};
// Pasek wyników: gdy imiona nie wchodzą w jeden rząd albo są ucięte, najpierw się zwęża, a potem dzieli na dwa równe rzędy, żeby nikt nie został sam w drugim
let scSig='',scLvl=0;
function tvScore(){
  const el=$('#tvScore');if(!el)return;
  const show=S?.players&&!['setup','ready','intro','final','end'].includes(S.phase);
  el.hidden=!show;if(!show)return;
  const cu=zkoTurn();const draw=()=>{const k=scLvl===3?Math.ceil(S.players.length/2):99;el.classList.toggle('many',scLvl>0);el.classList.toggle('tight',scLvl===2);el.classList.toggle('r2',scLvl===3);el.style.setProperty('--k',k);
  el.innerHTML=[...S.players].map((p,i)=>{const og=window.ZQ_EF?.ogien?.(p,scoreOf(p)!==p.score||Date.now()<crownHold)||'';return `${i===k?'<s class="brk"></s>':''}<div class="${p.id===cu?'cur':''}${p.id===S.picker&&p.id!==cu?' pk':''}${og?' efH':''}" data-p="${esc(p.id)}" style="--c:${esc(p.color)}">${og}${picOf(p)||W4()?AV(p,'s'):'<i></i>'}<span class="sNm">${esc(p.name)}</span><b>${scoreOf(p)}</b></div>`}).join('')};
  const sig=JSON.stringify([W4(),document.body.classList.contains('syOn'),innerWidth,innerHeight,document.fonts?.status,S.players.map(p=>[p.name,!!picOf(p)])]);
  if(sig===scSig)draw();
  else for(scSig=sig,scLvl=S.players.length>6?1:0;;scLvl++){draw();const d=el.querySelectorAll('div');if(scLvl===3||!d.length||d[0].offsetTop===d[d.length-1].offsetTop&&![...el.querySelectorAll('.sNm')].some(x=>x.scrollWidth>x.clientWidth+1))break}
  if(crownG!==S.g){crownG=S.g;crownHold=0;crownId=leadId()}
  const wait=Date.now()<crownHold||(fxBootDone&&S.fx&&S.fx.id!==seenFx);
  if(wait){const e=crownId&&$(`#tvScore [data-p="${CSS.escape(crownId)}"]`);if(e){e.classList.add('ldr');e.insertAdjacentHTML('afterbegin','<u class="crw">👑</u>')}}
  else crownUpd(crownId===leadId()||!fxBootDone);
}
// po odświeżeniu TV litery dochodzą chwilę później i są innej szerokości, więc rzędy trzeba policzyć jeszcze raz
document.fonts?.addEventListener?.('loadingdone',()=>{scSig='';if($('#tvScore')&&S&&!document.querySelector('.verdict,.pFly'))tvScore()});
// powtórzone kolory kategorii dostają na TV wolny kolor z palety
function tileCols(L){const u=new Set();return L.map(x=>{let c=x.c.color;if(!c||u.has(c.toLowerCase()))c=PCOL.find(k=>!u.has(k)&&!L.some(y=>y.c.color===k))||c||PCOL[0];u.add(c.toLowerCase());return {...x,col:c}})}
const catTile=(x,inF)=>`<div class="tile${inF?'':x.sub?' fold':''}" data-c="${esc(x.c.id)}" style="--c:${esc(x.col||x.c.color)}"><span class="tIco">${esc(x.c.icon||'🎯')}</span><span class="tName">${esc(x.name)}</span><span class="tMeta">${x.c.all?'<span class="tAll">👥 Grają wszyscy</span>':''}<small>${x.sub?'▸ '+esc(x.sub)+' · ':''}${x.n} pyt.</small></span></div>`;
// Ekran kategorii powstaje po cichu wcześniej, kafelek po kafelku, gdy na TV i tak nic się nie rusza (wybór gracza, wynik koła).
// Samo przejście tylko go odsłania, dlatego nie zatrzymuje obrazu.
function catModel(){
  const G=catGroups();if(mode==='tv'&&G.some(g=>g.c.cialo||g.kids?.some(k=>k.c.cialo)))skanImg();
  const F=S.phase==='category'&&S.catParent&&G.find(g=>g.c.id===S.catParent)||null;
  const T=tileCols(F?F.kids.map(k=>({c:k.c,n:k.n,name:k.c.id===F.c.id?'Ogólne':k.c.name,sub:''})):G.map(g=>({c:g.c,n:g.n,name:g.c.name,sub:g.folder?g.kids.length+' podkat.':''})));
  return{F,T,rows:tileRows(T.length),sig:JSON.stringify([F?.c.id,innerWidth,innerHeight,T.map(x=>[x.c.id,x.n,x.name,x.sub,x.col,!!x.c.all,x.c.icon])])};
}
function catFrame({F,rows}){
  const fd=F&&(F.c.desc||((F.c.duel||F.c.auc)?autoDesc(F.c):''));
  return `<div class="catPre"><div class="catScr" style="text-align:center"><div class="catHd"></div><div class="catR">${F?`<p class="folderT" style="--c:${esc(F.c.color)}">${esc(F.c.name)}</p>${fd?`<p class="folderD">${esc(fd)}</p>`:''}`:''}<div class="board${W3()&&rows.reduce((a,b)=>a+b,0)<4?' few':''}" style="--cols:${Math.max(...rows)};--rows:${rows.length}">${rows.map((_,i)=>`<div class="bRow" style="--i:${i}"></div>`).join('')}</div></div></div></div>`;
}
const catHead=(who,pk,risk)=>`${NOWE&&who?faceHTML(who,'hero'):AV(who,'hero')}<p class="big">Odpowiada <em>${esc(who?.name)}</em>${pk&&pk.id!==who?.id?`<span class="dot"> · </span>kategorię wybiera <em>${esc(pk.name)}</em>`:''}</p>${risk?'<div class="risk">Ryzyko x2!</div>':''}`;
let preT=0,ledT=0;
// quiet: na ekranie koła kafelki tylko się mierzą (TV ich nie rysuje), a rysują się dopiero, gdy koło stanie
function preCat(ms,quiet){
  clearTimeout(preT);const ok=()=>['pick','wheel'].includes(S?.phase)&&!scT;
  preT=setTimeout(()=>{
    const st=$('#stage');if(!st||!ok())return;const M=catModel(),old=st.querySelector(':scope>.catPre');if(!M.T.length)return;if(old?.dataset.sig===M.sig){if(!quiet){const L=[...old.querySelectorAll('.tile')],go=()=>{const t=L.shift();if(!t||!old.isConnected||!ok())return;t.classList.add('sh');preT=setTimeout(go,60)};go()}return}old?.remove();
    st.insertAdjacentHTML('beforeend',catFrame(M));
    const w=st.lastElementChild;w.classList.toggle('quiet',!!quiet);const R=w.querySelectorAll('.bRow'),at=M.rows.flatMap((n,i)=>Array(n).fill(i));let i=0,g=null;
    // nagłówek na próbę: ma tę samą wysokość co prawdziwy, więc wymiary kafelków będą gotowe na wejście
    w.querySelector('.catHd').innerHTML=catHead(S.players[0],S.players[1],false);
    const step=()=>{if(!w.isConnected||!ok())return;
      if(i<M.T.length){R[at[i]].insertAdjacentHTML('beforeend',catTile(M.T[i],false));i++;preT=setTimeout(step,70)}
      else if(!g){w.dataset.sig=M.sig;g=fitGen(w.querySelector('.board'));preT=setTimeout(step,70)}
      else if(!g.next().done)preT=setTimeout(step,50)};
    step()},ms);
}
// Rozgrzewka: kafelki kategorii układają się po jednym, niewidocznie, w czasie powitania. Pierwsze wejście w kategorie nie przycina.
// Wybrana kategoria: kafelek spokojnie płynie na środek, chwilę stoi, a dopiero potem wchodzi następny ekran.
// Kopia ma od razu docelowy rozmiar (zoom) i jest tylko pomniejszona, więc TV rysuje ją raz.
const PICK_MS=1850;
function catPick(st){
  const scr=st.querySelector('.catScr'),c=catOf(S?.catId);if(!scr||!c)return 0;
  const t=scr.querySelector(`.tile[data-c="${CSS.escape(c.id)}"]`)||scr.querySelector(`.tile[data-c="${CSS.escape(c.parent||'')}"]`);if(!t)return 0;
  const b=t.closest('.board'),r=t.getBoundingClientRect(),k=Math.min(2.3,innerWidth*.62/r.width,innerHeight*.56/r.height);
  const w=document.createElement('div');w.className='catPick';w.style.cssText=b.style.cssText+';max-height:none';
  w.innerHTML='<div class="cpIn"><div class="catScr"><div class="board"></div></div></div>';
  const x=t.cloneNode(true);x.style.cssText+=`;zoom:${k};width:${r.width}px;height:${r.height}px;min-height:0`;
  const inn=w.firstChild,bd=w.querySelector('.board');bd.style.cssText=b.style.cssText+';max-height:none';bd.append(x);
  inn.style.cssText=`--dx:${(r.left+r.width/2-innerWidth/2).toFixed(1)}px;--dy:${(r.top+r.height/2-innerHeight*.46).toFixed(1)}px;--ds:${(1/k).toFixed(4)}`;
  document.querySelector('.tv').append(w);t.style.visibility='hidden';scr.classList.add('catOut');sfx.whoosh();
  // Wejście kategorii (wejscia.js), w trybie lekkim wyłączone
  if(gfxOf()!=='lite')window.ZQ_CATFX?.({w,c,top:catOf(c.parent)},{T0,osc,noise,on:()=>!!mix()});
  setTimeout(catPickEnd,PICK_MS);return PICK_MS+330;
}
function catPickEnd(){const w=document.querySelector('.catPick');if(!w||w.classList.contains('bye'))return;w.classList.add('bye');setTimeout(()=>w.remove(),480)}
let warmKey='';
function warmCats(){
  const ok=()=>['ready','intro'].includes(S?.phase);
  if(mode!=='tv'||!ok())return;
  const G=catGroups(),k=G.map(g=>g.c.id).join();if(!k||k===warmKey)return;warmKey=k;
  const L=G.map(g=>({c:g.c,n:g.n,name:g.c.name,sub:g.folder?g.kids.length+' podkat.':''}));
  document.getElementById('warm')?.remove();
  const w=document.createElement('div');w.id='warm';w.setAttribute('aria-hidden','true');
  w.innerHTML=`<div class="catScr"><div class="catR"><div class="board" style="--cols:${Math.max(...tileRows(L.length))}"></div></div></div>`;
  document.querySelector('.tv')?.append(w);
  const b=w.querySelector('.board'),T=tileCols(L);let i=0;
  const step=()=>{if(!w.isConnected)return;if(!ok()||i>=L.length){setTimeout(()=>w.remove(),ok()?400:0);if(i<L.length)warmKey='';return}
    b.insertAdjacentHTML('beforeend',catTile(T[i],false));i++;setTimeout(step,180)};
  setTimeout(step,1500);
}
// Zasady jako karty: każda wpada na środek, odwraca się, a potem ląduje na stole obok reszty
const RULES=()=>fam()?[
  ['🎡','Koło fortuny','Losuje, kto zaczyna.'],['🎙️','Na głos','Mówisz odpowiedź na głos. Bez ściągania!'],['👉','Dobrze? Wybierasz','Kto odpowiada teraz i z jakiej kategorii.'],['😅','Pudło','Tracisz punkty, a wybiera dalej ten, kto wybierał.'],
  ['🎲','Ryzyk-fizyk','Wybierasz siebie? Za błąd tracisz podwójnie.'],['🎯','Koło zadań','Dwa pudła z rzędu i masz zabawne zadanie.'],['🥃','Pułapka','Czai się w każdej kategorii. Trafisz? Pijesz.'],['👥','Grają wszyscy','Żółta plakietka: gra cała rodzina, czasem telefonem.']
]:[
  ['🎡','Koło zjebów','Losuje, kto zaczyna.'],['🎙️','Gadaj na głos','Żadnego googlowania, zjeby!'],['👉','Dobrze? Rządzisz','Wybierasz, kto teraz i z jakiej kategorii.'],['💀','Pudło','Tracisz punkty i wszyscy się z ciebie śmieją.'],
  ['🎲','Ryzyk-fizyk','Wybierasz siebie? Za błąd tracisz podwójnie.'],['🎯','Koło kary','Dwa pudła z rzędu i kręcisz. Bez dyskusji.'],['🥃','Pułapka','Czai się w każdej kategorii. Trafisz? Pijesz.'],['👥','Grają wszyscy','Żółta plakietka: gra cała ekipa, czasem telefonem.']
];
const selfieHTML=()=>`<div class="selfieBox later" id="sBox"><div class="sqr" id="sqr"></div><div class="sTxt"><h2>📸 Czas na selfie!</h2><p>Zeskanujcie kod telefonem, kliknijcie swoje imię i zróbcie selfie. Buźki pojawią się w grze.</p><div class="schs" id="selfies">${selfieChips()}</div><div class="parade" id="parade"></div></div></div>`;
// Powitanie: co to w ogóle jest. Stoi na ekranie, aż prowadzący kliknie „Pokaż zasady”.
const HELLO=()=>fam()?['Kochana rodzinko!','Talerze na bok, uszy do góry! Przed nami quiz dla małych i dużych. Nie ma ocen, nie ma dwójek, są za to punkty i dużo śmiechu.','Za chwilę krótkie zasady']
  :['Siema zjeby!','Proste: ja pytam, wy pierdolicie głupoty, a punkty dostaje ten, kto przypadkiem trafi. Najlepszy zostaje królem wieczoru, najgorszy zostaje zjebem.','Zaraz zasady, polejcie sobie'];
// Kod QR liczy się raz na kod gry (to ciężka praca dla TV), ekrany wstawiają gotowy rysunek
let qrC={u:'',h:''};
function qrSVG(){const u=new URL('vote.html#'+chanCode,location.href).href;if(qrC.u!==u&&window.qrcode){const Q=qrcode(0,'M');Q.addData(u);Q.make();qrC={u,h:Q.createSvgTag({cellSize:4,margin:2,scalable:true})}}return qrC.h}
function rulesShow(st){
  const R=RULES(),H=HELLO(),N=R.length,cols=4;
  const card=(x,i)=>{const c=i%cols,row=Math.floor(i/cols);return `<div class="rk" style="--sx:${((c-(cols-1)/2)*42).toFixed(1)}vh;--sy:${row?20:-14.5}vh;--sr:${[-2.2,1.4,-1,2,1.6,-1.8,2.2,-1.2][i%8]}deg;--fx:${i%2?70:-70}vw;--fr:${i%2?35:-35}deg"><div class="rkF"><div class="rkA"><i class="rkN">${i+1}</i><span class="rkI">${x[0]}</span><b${x[1].length>14?' class="l"':''}>${esc(x[1])}</b><p>${esc(x[2])}</p></div><div class="rkB"></div></div></div>`};
  st.innerHTML=`<div class="rl"><div class="rdy wl"><div class="rdyT"><h1>${esc(H[0])}</h1><p class="wlP">${esc(H[1])}</p><p class="wlN">${esc(H[2])}</p></div></div><h2 class="rlT">${TX('Zasady dla zjebów','Zasady gry')}</h2><p class="rlE">🏆 ${TX('Najwięcej punktów wygrywa. Powodzenia, zjeby!','Najwięcej punktów wygrywa. Miłej zabawy!')}</p></div>${selfieHTML()}`;
  $('#sqr').innerHTML=qrSVG();
  sfx.whoosh();clearTimeout(window.__slT);
  let k=-1;const box=st.querySelector('.rl'),K=[],end=box.querySelector('.rlE'),sb=$('#sBox'),later=(f,ms)=>{clearTimeout(window.__slT);window.__slT=setTimeout(()=>{if(box.isConnected)f()},ms)};
  // karty powstają po jednej, gdy powitanie już stoi, więc jego wejście nie przycina
  const add=()=>{end.insertAdjacentHTML('beforebegin',card(R[K.length],K.length));K.push(end.previousElementSibling)},rest=()=>{if(box.isConnected&&K.length<N){add();setTimeout(rest,70)}};
  setTimeout(rest,900);
  // k: -1 powitanie, 0..N-1 karta na środku, N cały stół (stoi, aż prowadzący kliknie selfie), N+1 selfie
  let mt=0;
  const deal=(n,back)=>{const e=K[n];e.classList.remove('set','fly','fly2');e.classList.toggle('nb',!!back);e.classList.add('mid');sfx.whoosh();if(!back)setTimeout(()=>sfx.tick?.(),650);later(()=>show(n+1),4000)};
  const show=(n,back)=>{while(K.length<N)add();const was=k;k=Math.max(0,Math.min(N+1,n));clearTimeout(mt);clearTimeout(window.__slT);
    box.classList.add('on');krolSync();box.classList.toggle('all',k===N);box.classList.toggle('gone',k>N);sb.classList.toggle('later',k<=N);sb.classList.toggle('big',k>N);
    let glide=false;
    K.forEach((e,i)=>{const mid=e.classList.contains('mid'),set=e.classList.contains('set');
      if(i<k){if(!set){e.classList.remove('mid','nb');e.classList.add('set',mid?'fly':'fly2');glide=true}else if(was>N)e.classList.remove('fly','fly2')}
      else e.classList.remove('mid','nb','set','fly','fly2')});
    if(k<N){if(glide){sfx.tick?.();mt=setTimeout(()=>{if(box.isConnected)deal(k)},850)}else if(was<0){mt=setTimeout(()=>{if(box.isConnected)deal(k)},450)}else deal(k,back)}else if(k===N){if(glide)setTimeout(()=>sfx.ok(),700)}else sfx.ok()};
  window.__slGo=d=>{if(d==='selfie')show(N+1);else if(k<0){if(d==='go'||d>0)show(0)}else if(d!=='go'&&(d<0||k<N))show(k+d,d<0)};
  // gdy kliknięcie „selfie” albo „zasady” zgubiło się po drodze, ekran i tak dogania stan gry
  window.__slSync=()=>{if(!box.isConnected)return;if(S.introSelfie){if(k<=N)show(N+1)}else if(k>N)show(N)};
  if(S?.introSelfie)show(N+1);else if(!S?.introHi)later(()=>show(0),700);
}
// Opis kategorii: linijki „coś = 3 pkt · coś = 2 pkt” zamieniają się w kafelki z punktami
function descHTML(c,who){
  const L=String(c?.desc||autoDesc(c)||'').split(/\n+/).map(x=>x.trim()).filter(Boolean);
  const chips=l=>{const P=l.split(/\s*·\s*/).map(x=>x.match(/^(.{1,28}?)\s*=\s*([+−-]?\d+)\s*(pkt)?$/));return P.length>1&&P.every(Boolean)?`<div class="dsC">${P.map((m,i)=>`<div style="animation-delay:${(.5+i*.14).toFixed(2)}s"><b>${esc(m[2])}<small>pkt</small></b><span>${esc(m[1])}</span></div>`).join('')}</div>`:''};
  return `<div class="ds" style="--c:${esc(c?.color)}"><span class="dsI">${esc(c?.icon||'🎯')}</span><h2>${esc(c?.name)}</h2>${L.map((l,i)=>chips(l)||`<p class="${/^(Źle|Pudło)/.test(l)?'neg':''}" style="animation-delay:${(.2+i*.12).toFixed(2)}s">${esc(l)}</p>`).join('')}${S.selfPick?'<div class="risk">'+esc(who?.name)+' gra o podwójną stawkę!</div>':''}</div>`;
}
// Lew stoi obok sceny przez trzy pierwsze ekrany (kod, gracze, powitanie); wymieniają się tylko napisy po lewej.
function krolSync(){
  const el=$('#krolP'),ph=S?.phase||'setup';if(!el)return;
  el.classList.toggle('on',ph==='setup'||ph==='ready'||(NOWE&&ph==='intro'&&!!S.introHi&&!S.introSelfie&&!$('#stage .rl.on')));
}
const RDY=['setup','ready'];
// Między ekranem z kodem a listą graczy tytuł zostaje i tylko zjeżdża na nowe miejsce
function rdySwap(st,html,keep){
  const logo=()=>st.querySelector('.rdyT>.readyLogo'),top=e=>e.offsetTop+e.parentNode.offsetTop,o=keep&&logo(),y=o?top(o):0,t=o?.getAnimations?.()[0]?.currentTime;
  st.innerHTML=html;if(!o)return;
  const n=logo(),T=n.parentNode,a=n.getAnimations?.()[0],d=y-top(n);
  T.classList.add('rdyIn');if(a&&t!=null)a.currentTime=t;
  if(d)T.animate?.([{transform:`translateY(${d}px)`},{transform:'none'}],{duration:600,easing:'cubic-bezier(.3,.7,.2,1)'});
}
// Zmiana ekranu na TV: stary gaśnie, dopiero potem powstaje nowy. Budowanie wypada, gdy nic się nie rusza, więc go nie widać.
let scT=0,scGo=false;
function sceneLeave(st,ph,kph){
  if(!tvPhaseKey||!st.firstChild||$('#unlock')||document.hidden)return 0;
  const was=lastTvPh==='answer'?'question':lastTvPh;
  if(RDY.includes(was)&&RDY.includes(ph)&&st.querySelector('.rdyT>.readyLogo')){st.classList.add('rdyOut');return 240}
  if((was===kph&&kph==='question'&&tvPhaseKey.split('|')[4]===String(S?.qId??'')))return 0;
  if(was==='category'&&(ph==='desc'||ph==='question')){const d=catPick(st);if(d)return d}
  if(was==='question')document.querySelector('video.castV')?.classList.remove('on');
  // zasłona zabiera ze sobą baner i lecące punkty, więc na nowym ekranie wynik jest już gotowy. Gdy banera jeszcze nie było, wejdzie na nowym ekranie
  if(lastTvPh==='answer'&&ph!=='question'&&gfxOf()!=='lite'){const d=window.ZQ_EF?.zaslon?.();if(d){if(!fxHold){fxTm.forEach(clearTimeout);fxTm.clear()}setTimeout(()=>{if(!fxHold){fxCancel();crownUpd(true)}},d-40);return d}}
  st.classList.remove('sceneIn');st.classList.add('sceneOut');return 240;
}
function tvRender(){
  if(mode!=='tv'||!root)return;{const g=gfxOf();document.documentElement.classList.toggle('lite',g==='lite');}
  krolSync();setTimeout(krolSync,0);
  setTimeout(tvBg,0);
  setTimeout(warmCats,0);setTimeout(trapGrzej,1500);
  const st=$('#stage');if(!st)return;
  const ph=S?.phase||'setup';
  const kph=ph==='answer'?'question':ph;
  if(podMu&&ph!=='end')podMu.stop();
  if(S?.sk)tvSkr();else if(ph!=='intro')anStop();else if(S.introSelfie)filmWarm('akcja');
  if(ph==='answer')rysZap();if(ph==='category'&&S.np>1)window.ZQ_DZ?.pobierz('mu-rock');if(ph==='final'||ph==='answer'&&S.np>1&&!V()?.avail?.length)window.ZQ_SKR?.grzej?.();
  const key=[tvOnline,chanCode,S?.g,kph,S?.qId,S?.catId,S?.current,S?.picker,ph==='category'?playable().length+'/'+(S.catParent||''):'',ph==='pick'?S.players.length:'',S?.re||''].join('|');
  tvScore();
  const who=pl(S?.current),pk=pl(S?.picker);
  if(ph==='intro'&&!S.introHi&&!S.introSelfie)window.__slGo?.('go');
  if(key!==tvPhaseKey&&!scGo){
    if(scT)return;
    const d=sceneLeave(st,ph,kph);
    if(d){scT=setTimeout(()=>{scT=0;scGo=true;try{tvRender()}finally{scGo=false;st.classList.remove('sceneOut')}},d);return}
  }
  const prevPh=lastTvPh;lastTvPh=ph;
  if(key!==tvPhaseKey){
    if(prevPh==='answer'&&ph!=='answer'){if(ph==='question')ansAbort();else tailMedia();document.getElementById('avid')?.classList.contains('castV')&&document.getElementById('avid').remove();document.querySelector('.castIris')?.remove()}
    const keep=RDY.includes(ph)&&st.classList.contains('rdyOut');
    if(kph!=='question'){clipStop();revStop()}
    tvPhaseKey=key;catPickEnd();st.classList.remove('sceneIn','sceneOut','rdyOut');if(!keep)st.classList.add('scenePre');
    // wejście rusza dopiero, gdy nowy ekran jest policzony i narysowany
    {const go=()=>{if(!st.classList.contains('scenePre'))return;window.ZQ_EF?.odslon?.();st.classList.remove('scenePre');void st.offsetWidth;st.classList.add('sceneIn')};requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(go)));clearTimeout(window.__preT);window.__preT=setTimeout(go,700)}
    if(ph==='ready')rdySwap(st,`${bgDots()}<div class="rdy"><div class="rdyT"><h1 class="logo readyLogo">${esc(APP)}</h1>${S?.quiz?.name?`<p class="appSub">${esc(S.quiz.name)}</p>`:''}<p class="sub">Zaraz zaczynamy…</p><div class="readyP">${(S.players||[]).map((p,i)=>`<span style="--c:${esc(p.color)};animation-delay:${.4+i*.12}s">${esc(p.name)}</span>`).join('')}</div></div></div>`,keep),setNames.some(Boolean)||setTimeout(lewToast,900),setNames=[];
    else if(ph==='setup')rdySwap(st,`${bgDots()}<div class="rdy"><div class="rdyT"><h1 class="logo readyLogo">${esc(APP)}</h1>${S?.quiz?.name?`<p class="appSub">${esc(S.quiz.name)}</p>`:''}<p class="sub">${tvOnline?'Prowadzący wpisuje graczy na telefonie…':'Wpisz ten kod w telefonie prowadzącego:'}</p>${tvOnline?'<div class="readyP" id="setN"></div>':`<div class="code">${esc(chanCode||'')}</div>`}</div></div>`,keep),setNamesShow();
    else if(ph==='intro'&&NOWE)rulesShow(st);
    else if(ph==='intro'){
      const t=TX('Siema zjeby!','Witajcie!');
      st.innerHTML=`${bgDots()}<div><h1 class="hello">${[...t].map((ch,i)=>`<span style="animation-delay:${i*80}ms">${ch===' '?'&nbsp;':esc(ch)}</span>`).join('')}</h1>
      <div class="slides wait" id="slides">${(fam()?[
        ['🎉','Co to jest?','Rodzinny teleturniej przy stole. Pytania o was, muzykę, filmy i wszystko, co się da.','intro'],
        ['📜','A teraz zasady','Krótko i na temat, żeby nikt nie marudził.','intro'],
        ['🎙️','Odpowiadacie na głos','Prowadzący sprawdza i daje punkty. Bez ściągania!'],
        ['🎡','Koło fortuny','Losuje, kto zaczyna. Jak pierwsza osoba się pomyli, kręcimy jeszcze raz.'],
        ['👉','Dobrze? Ty wybierasz','Kto odpowiada teraz i z jakiej kategorii. Zasady i punkty każdej kategorii pokażą się na ekranie.'],
        ['🎲','Ryzyk-fizyk','Możesz wybrać siebie, ale nie dwa razy z rzędu. Za błąd tracisz podwójnie.'],
        ['😅','Pudło?','Kto się pomyli, traci punkty. Wybiera dalej ten, kto wybierał.'],
        ['👥','Grają wszyscy','Kategorie z żółtą plakietką to zabawy dla całej rodziny: bomba, kalambury, licytacja, głosowanie i inne.'],
        ['📱','Telefony w dłoń','W niektórych zabawach głosujecie, wpisujecie liczby albo stawiacie pinezki na mapie telefonem. Kod pojawi się na ekranie.'],
        ['🎯','Koło zadań','Dwie złe odpowiedzi z rzędu? Kręcisz kołem i robisz zabawne zadanie.'],
        ['🏆','Do ostatniego pytania','Gramy, aż skończą się pytania. Wygrywa najmądrzejsza głowa przy stole, a na koniec są nagrody.']
      ]:[
        ['🤡','Co to za gówno?','Teleturniej dla największych zjebów w okolicy. Pytania o was, piłkę, muzykę i inne głupoty. Mózg opcjonalny.','intro'],
        ['📜','A teraz poznacie zasady','Skupcie się choć raz w życiu.','intro'],
        ['🎙️','Odpowiadacie na głos','Prowadzący sprawdza i daje punkty. Bez googlowania, zjeby!'],
        ['🎡','Koło fortuny zjebów','Losuje, kto zaczyna. Jak pierwszy wylosowany spudłuje, kręcimy jeszcze raz.'],
        ['👉','Dobrze? Ty rządzisz','Wybierasz, kto odpowiada teraz i z jakiej kategorii. Zasady i punkty każdej kategorii pokażą się na ekranie.'],
        ['🎲','Ryzyk-fizyk','Możesz wybrać siebie, ale nie dwa razy z rzędu. Za błąd tracisz podwójnie.'],
        ['💀','Pudło','Kto spudłuje, traci punkty i zostaje publicznie wyśmiany. Wybiera dalej ten, kto wybierał.'],
        ['👥','Grają wszyscy','Kategorie z żółtą plakietką to gry dla całej ekipy: bomba, kalambury, licytacja, głosowanie i inne.'],
        ['📱','Telefony w dłoń','W niektórych grach głosujecie, wpisujecie liczby albo stawiacie pinezki na mapie telefonem. Kod pojawi się na ekranie.'],
        ['🎯','Koło kary','Dwa pudła z rzędu? Kręcisz kołem kary i robisz, co wypadnie. Bez dyskusji.'],
        ['🥃','Pułapka!','W każdej kategorii czai się jedno pytanie-pułapka. Trafisz na nie? Pijesz.'],
        ['🏆','Do ostatniego pytania','Gramy, aż skończą się pytania. Wygrywa największy mózg wśród zjebów, a na koniec są nagrody.']
      ]).map((r,i)=>`<div class="slide${i===0?' on':''}${r[3]?' big':''}"><div class="sIco">${r[0]}</div><h2>${r[1]}</h2><p>${r[2]}</p></div>`).join('')}<div class="sDots">${Array.from({length:fam()?11:12},(_,i)=>`<i class="${i===0?'on':''}"></i>`).join('')}</div></div></div><div class="selfieBox later" id="sBox"><div class="sqr" id="sqr"></div><div class="sTxt"><h2>📸 Czas na selfie!</h2><p>Zeskanujcie kod telefonem, kliknijcie swoje imię i zróbcie selfie. Buźki pojawią się w grze.</p><div class="schs" id="selfies">${selfieChips()}</div><div class="parade" id="parade"></div></div></div>`;
      $('#sqr').innerHTML=qrSVG();
      sfx.whoosh();
      clearTimeout(window.__slT);{let si=0,started=false;const DUR=[9000,5000];
        const els=()=>{const box=$('#slides');return box?[box,box.querySelectorAll('.slide'),box.querySelectorAll('.sDots i')]:null};
        const start=()=>{const e=els();if(!e)return;started=true;e[0].classList.remove('wait');e[0].classList.add('pop');$('.tv .hello')?.classList.add('up');sfx.whoosh();clearTimeout(window.__slT);window.__slT=setTimeout(()=>show(1),DUR[0])};
        const finish=()=>{const e=els();if(!e)return;si=e[1].length;e[0].classList.add('gone');$('#sBox')?.classList.remove('later');$('#sBox')?.classList.add('big');$('.tv .hello')?.classList.add('small');sfx.ok()};
        const show=to=>{const e=els();if(!e)return;clearTimeout(window.__slT);const [box,L,D]=e;
          if(to>=L.length){if(si<L.length)finish();return}
          to=Math.max(0,to);
          if(box.classList.contains('gone')){box.classList.remove('gone');$('#sBox')?.classList.add('later');$('#sBox')?.classList.remove('big');$('.tv .hello')?.classList.remove('small')}
          si=to;L.forEach((x,i)=>x.classList.toggle('on',i===si));D.forEach((x,i)=>x.classList.toggle('on',i===si));sfx.whoosh();window.__slT=setTimeout(()=>show(si+1),DUR[si]||7000)};
        window.__slGo=d=>{if(d==='selfie'){clearTimeout(window.__slT);if(!started){started=true;const e=els();if(e){e[0].classList.remove('wait');$('.tv .hello')?.classList.add('up')}}if(si<(els()?.[1].length||0))finish();return}if(!started){if(d>0)start();return}show(si+d)};
        if(S?.introSelfie)setTimeout(()=>window.__slGo('selfie'),300);
        window.__slT=setTimeout(start,3800)}
    }
    else if(ph==='wheel'){
      st.innerHTML=W4()?`<div class="wheelBox whB4"><div class="whL4"><h2>${TX('Koło fortuny zjebów','Koło fortuny')}</h2><div id="wres"></div></div><div class="wheel neo"><div class="rim"></div>${ledRing()}${wheelSVG4(S.players)}<div class="hubLew"></div><div class="ptr"></div></div></div>`:`<div class="wheelBox${S.players.length>6?' many':''}"><h2>${TX('Koło fortuny zjebów','Koło fortuny')}</h2><div class="wheel neo"><div class="rim"></div>${ledRing()}${wheelSVG(S.players)}<div class="hubLew"></div><div class="ptr"></div></div><div id="wres"></div></div>`;
      seenSpin=null;preCat(1100,true);
      clearInterval(ledT);ledT=setInterval(()=>{const w=document.querySelector('.tv .wheel.neo');if(w)w.classList.toggle('ledB');else clearInterval(ledT)},250);
    }
    else if(ph==='pick'){st.innerHTML=`<div><p class="big"><em>${esc(pk?.name)}</em> wybiera, kto teraz odpowiada</p><div class="cards${S.players.length>5?' many':''}${S.players.length>8?' xs':''}" style="--k:${Math.ceil(S.players.length/2)}">${S.players.map((p,i)=>`<div class="card" style="--c:${esc(p.color)};animation-delay:${i*90}ms">${NOWE?faceHTML(p):AV(p,'c')}${esc(p.name)}<small>${p.id===S.picker?(S.lastSelf===p.id?'siebie już nie':'siebie = ryzyko x2'):p.score+' pkt'}</small></div>`).join('')}</div></div>`;preCat(1000)}
    else if(ph==='category'){
      const M=catModel(),pre=st.querySelector(':scope>.catPre');let w=pre?.dataset.sig===M.sig?pre:null;
      if(w)[...st.children].forEach(x=>{if(x!==w)x.remove()});
      else{st.innerHTML=catFrame(M);w=st.firstElementChild;const R=w.querySelectorAll('.bRow');M.rows.reduce((k,n,i)=>{R[i].innerHTML=M.T.slice(k,k+n).map(x=>catTile(x,!!M.F)).join('');return k+n},0)}
      clearTimeout(preT);w.querySelector('.catHd').innerHTML=catHead(who,pk,S.selfPick);
      w.classList.add('on');
      requestAnimationFrame(fitBoard);
    }
    else if(ph==='desc'){
      const c=catOf(S.catId);
      if(NOWE)st.innerHTML=descHTML(c,who)+(c?.kind==='music'&&!c.lyrics&&gfxOf()!=='lite'?'<div class="discW" aria-hidden="true"><img src="fx/gramofon.webp" alt=""><img src="fx/ramie.svg" alt=""></div>':'');else st.innerHTML=`${bgDots()}<div class="catHero" style="--c:${esc(c?.color)}"><h2>${esc(c?.name)}</h2><p>${esc(c?.desc||autoDesc(c))}</p>${S.selfPick?'<div class="risk">'+esc(who?.name)+' gra o podwójną stawkę!</div>':''}</div>`;
      sfx.whoosh();
      setTimeout(()=>{const n=V()?.nx;if(n&&actx&&S?.phase==='desc')revSeg(n).catch(e=>console.error(e))},900);
      // globus: mapa świata wczytuje się, kiedy opis już stoi, żeby pytanie otworzyło się bez przycięcia
      setTimeout(()=>{if(S?.phase==='desc'&&V()?.cats.find(c=>c.id===S.catId)?.globus)swiat().catch(()=>{})},1600);
      if(c?.cialo)setTimeout(()=>{if(S?.phase==='desc'&&S.catId===c.id)window.ZQ_CIALO3.grzej()},1600);else window.ZQ_CIALO3?.zwolnij?.();
      // dom i buzia: siatki trafiają na kartę graficzną przy opisie, a miejsca do liczenia dochodzą po cichu
      const p3=c?.dom?'dom':c?.buzia?'buzia':'';if(p3)setTimeout(()=>{if(S?.phase==='desc'&&S.catId===c.id){window.ZQ_PIN.grzej(p3);G8M[p3].mam().catch(()=>{})}},1600);else window.ZQ_PIN?.zwolnij?.();
    }
    else if(ph==='question'||ph==='answer'){
      const q=qOf(S.qId),c=catOf(q?.cat);
      st.innerHTML=`${c?.lyrics?kNotes():''}<div class="qWrap"><div class="qTop${(catLabel(c)+(c?.all||c?.duel?'':who?.name||'')).length+(S.selfPick?10:0)+(q?.audioId?14:0)>45?' sm':''}"><span class="tag" style="--c:${esc(c?.color)}">${esc(catLabel(c))}</span>${c?.duel?'<span class="tag w">Pojedynek 1 na 1</span>':c?.auc?'<span class="tag w">Licytacja dla wszystkich</span>':c?.all?'<span class="tag w">Grają wszyscy</span>':c?.tele||c?.gp||c?.tabu?'<span class="tag w">Gra we dwoje</span>':`<span class="tag w">${c?.tylem?'Zgaduje: '+esc(who?.name):c?.draw?'Rysuje: '+esc((pl(ph==='answer'?S.drawBy:null)||who)?.name):'Odpowiada: '+esc(who?.name)}</span>${S.selfPick&&!c?.draw?'<span class="tag" style="--c:#ff4d6d">Ryzyko x2</span>':''}`}<span class="tag y" id="qpts"></span></div>
      ${q?.imageId?`<div class="qImg"><img id="qimg" src="${img(q.imageId)}" alt="" style="opacity:0"><div class="zpts" id="zpts" hidden></div><img id="aimg" alt="" hidden></div>`:q?.videoId?`<div class="qImg vidBox"><video id="qvid" playsinline preload="auto"></video><div class="whatnext" id="whatnext" hidden>Co się stanie?!</div></div>`:q?.audioId&&!c?.lyrics?`<div class="qImg vbox">${discHTML()}<img id="aimg" alt="" hidden></div>`:'<div></div>'}
      <div style="display:grid;gap:2vh;justify-items:center">${c?.quote||c?.lyrics?quoteHTML(q,c):`<div class="qText${c?.szp||c?.gp?'':!c?.tylem&&(q?.text||'').length>110?' long':q?.text&&!c?.draw&&!c?.tylem&&!/[\p{L}\p{N}]/u.test(q.text)?' emo':''}">${c?.szp?'':c?.gp?'Tylko słowa na <b class="gpP">P</b>!':c?.tylem?'Tłumaczcie, ale nie mówcie hasła<br>ani jego części!':c?.draw?'✏️ '+esc(who?.name)+' rysuje, zgadujcie!':q?.tri?'':esc(q?.text||c?.def||(c?.faces?'Kto to jest?':''))}</div>`}<div id="hintSlot"></div><div id="ansSlot"></div></div>${q?.opts?optHTML(q):q?.tri?triHTML(q):''}</div>`;
      clipOff()?.pause();revStop();au.pause();if(q?.videoId)tvVidInit(q);
      if(q?.audioId){auGotuj(q);if(q.audioRev&&actx)revSeg(q).catch(e=>console.error(e))}
      if(!q?.imageId&&(!q?.audioId||c?.lyrics)&&!q?.videoId){const w=st.querySelector('.qWrap');w.style.gridTemplateRows=q?.opts?'auto auto auto auto':'auto auto';w.style.alignContent='center'}
      if(q?.opts)st.querySelector('.qWrap').classList.add('abcd',q.imageId||q.videoId||q.audioId?'side':'full');
      if(W4()&&q?.opts&&q.cat==='zq-prawda'){const w=st.querySelector('.qWrap');w.classList.add('why4');w.style.gridTemplateRows='';w.insertAdjacentHTML('beforeend','<div class="whyT" id="whyT"></div>')}
      if(q?.tri)st.querySelector('.qWrap').classList.add('abcd','tri3',q.imageId?'side':'full');
      const im=$('#qimg');if(im){im.onload=()=>tvZoom();im.onerror=()=>{im.style.opacity=1};if(im.complete)tvZoom()}
    }
    else if(ph==='final')st.innerHTML='';
    else if(ph==='end'){
      const FW=S.view?.fin,fw=FW?.win&&!FW.plain?FW:null,fq=p=>p.id===fw.win?99:fw.pos[p.id]||0,pk=(p,s='')=>fw?`${fw.pos[p.id]||0} ${s?'<small>z 8</small>':'z 8'}`:`${p.score} ${s?'<small>pkt</small>':'pkt'}`,R=[...S.players].sort((a,b)=>fw?fq(b)-fq(a)||b.score-a.score:b.score-a.score),rk=p=>fw?R.indexOf(p):R.filter(x=>x.score>p.score).length,W1=R.filter(p=>rk(p)===0),endT=W1.length>1?'Remis: '+W1.map(p=>p.name).join(', ').replace(/, ([^,]*)$/,' i $1'):TX('Mistrz zjebów','Mistrz quizu')+': '+(R[0]?.name||''),top=[R[1],R[0],R[2]].filter(Boolean),H={0:'48vh',1:'36vh',2:'26vh'};
      if(window.ZQ_POD)podSala(st,{R,rk,pk,top,endT,fw});else{
      const fresh=window.__endG!==S.g;if(fresh){window.__endG=S.g;window.__endT0=Date.now()-(fw?9500:0)}const el=(Date.now()-(window.__endT0||0))/1000,rv=el<9,DL={2:1-el,1:2.8-el,0:6.2-el},WIN=6.2-el;
      st.innerHTML=`<div class="endScr${rv?' reveal':''}" style="text-align:center;width:100%;--win:${WIN.toFixed(2)}s;--el:${(-el).toFixed(2)}s;--t1o:${(5.9-el).toFixed(2)}s"><h1 class="endT"><span class="t1">${TX('A zjebem wieczoru… znaczy mistrzem zostaje…','A zwycięzcą zostaje…')}</span><span class="t2" style="font-size:${Math.min(9,240/Math.max(1,endT.length)).toFixed(1)}vh">${esc(endT)}</span></h1>
      ${rv?'<i class="spot"></i>':''}<div class="podium">${top.map(p=>{const r=R.indexOf(p),k=rk(p);return `<div class="${k===0?'first':k===2?'th':'sd'}${p.name.length>10?' ln':''}" data-r="${k+1}" style="--c:${esc(p.color)};height:${H[r]};animation-delay:${rv?DL[r].toFixed(2):(2-r)*.5}s">${window.DUDE?DU(p,k===0?'win':'',k===0?'<i class="crown">👑</i><i class="troph">🏆</i>':''):AV(p,'pod')}${esc(p.name)}<b>${pk(p,1)}</b></div>`}).join('')}</div>
      ${R.length>3&&W3()?`<div class="rest r3${restMany(R.slice(3))?' many':''}">${R.slice(3).map(p=>`<span style="--c:${esc(p.color)}"><i>${rk(p)+1}</i>${faceHTML(p)}<b>${esc(p.name)}</b><em>${pk(p)}</em></span>`).join('')}</div>`:R.length>3?`<p class="rest">${R.slice(3).map((p,i)=>`${rk(p)+1}. ${esc(p.name)} (${pk(p)})`).join(' · ')}</p>`:''}${awardsHTML(rv?5-el:0)}</div>`;
      if(fresh&&rv){sfx.drum(6);[1,2.8].forEach(x=>setTimeout(()=>sfx.whoosh(),x*1000));setTimeout(()=>{confetti(180);sfx.win()},6300);setTimeout(()=>confetti(120),7600)}else setTimeout(()=>{confetti(140);sfx.win()},1200);}
    }
  }
  if(ph==='wheel')tvWheel();
  if(ph==='question'||ph==='answer'){tvZoom();ansWarmLater();tvAnswer();tvTri();tvPlay();tvPreload();tvGame()}
  else{au.pause();cancelAnimationFrame(vRaf)}
  tvPreImgs();
  tvFinal();
  tvPen();
  tvFx();
  if(window.ZQ_5&&window.ZQ_W5){const q=ph==='question'||ph==='answer'?qOf(S?.qId):null,c=catOf(q?.cat||S?.catId);window.ZQ_5.ekran({S,c,par:catOf(c?.parent),q,who,fl:(x,k)=>cFlag(x,k),face:faceHTML,esc,lite:gfxOf()==='lite'})}
}
const bgA=new Audio();bgA.volume=0;let bgT=null,bgKey='',bgI=0,bgL=[],bgW=null;
// utwór w tle: z pamięci TV, a gdy go tam nie ma, pobrany raz w całości. Do tego czasu gra poprzedni
let bgId='',bgCz=false;
function bgUst(id){bgId=id;bgCz=false;const P=window.ZQ_PAM,d=img(id);if(!P||P.wyl){bgA.src=d;return}P.gram(id);const g=P.gotowy(id);if(g){bgA.src=g;return}
  bgCz=true;P.wez(id,d).catch(()=>d).then(u=>{if(bgId!==id||!bgCz)return;bgCz=false;bgA.src=u;tvBg()});
  // nie ma co czekać na cały plik: po 5 sekundach muzyka leci prosto z adresu
  clearTimeout(bgW5);bgW5=setTimeout(()=>{if(bgId!==id||!bgCz)return;bgCz=false;bgA.src=d;P.przerwij(id);tvBg()},5000)}
// niesłyszalny ton: telewizor albo soundbar usypia dźwięk po chwili ciszy i zjada potem początek krótkiego fragmentu piosenki
let czT=null;function czuwaj(){if(czT||!window.ZQ_CAST||actx?.state!=='running')return;const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=22;g.gain.value=.003;o.connect(g).connect(actx.destination);o.start();czT=o}
// strażnik: muzyka ma grać, a stoi. Najpierw próbuję ją ruszyć, potem wczytuję od nowa prosto z adresu
let bgW5=0,bgOn=false,bgSt=0,bgSp=-1;
setInterval(()=>{if(mode!=='tv')return;stayOn();if(actx?.state==='suspended'&&!$('#unlock'))actx.resume().catch(()=>{});
  czuwaj();
  if(!bgOn||bgCz||!bgId||$('#unlock')){bgSt=0;bgSp=-1;return}
  if(!bgA.paused&&bgA.currentTime!==bgSp){bgSp=bgA.currentTime;bgSt=0;return}
  bgSt++;if(bgA.paused&&bgSt%4){bgA.play().catch(()=>{});return}
  if(bgSt%4===0){const id=bgId;window.ZQ_PAM?.zly(id);bgA.src=img(id);bgA.load();bgA.play().catch(()=>{});tvBg()}},4000);
bgA.addEventListener('error',()=>{if(!/^blob:/.test(bgA.src)||!window.ZQ_PAM)return;const id=bgId;ZQ_PAM.zly(id);bgUst(id);tvBg()});
let bgPos=0,npSeen='',npT=null,npQ=false,npW=null;
// „Teraz gra” nie zasłania napisów: zwęża się do wolnego miejsca, a gdy go nie ma, czeka na ekran, na którym się zmieści
function npFit(){const np=$('#nowP');if(!np||!npQ&&!np.classList.contains('on'))return;const W=innerWidth,H=innerHeight,x0=W*.016;let m=W*.264;
  for(const e of document.querySelectorAll('#stage .tag,#stage h1,#stage h2')){const b=e.getBoundingClientRect();if(b.width&&b.top<H*.075&&b.bottom>H*.01&&b.right>x0&&b.left<m)m=b.left}
  const w=m-x0-W*.008;if(w<W*.13){np.classList.remove('on');npQ=true;clearTimeout(npT);return}
  np.style.maxWidth=Math.min(w,W*.24)+'px';if(npQ){npQ=false;np.classList.add('on');clearTimeout(npT);npT=setTimeout(()=>np.classList.remove('on'),10000)}}
bgA.addEventListener('playing',()=>{if(bgCz)return;const k=bgKey+'|'+bgI;if(k===npSeen)return;npSeen=k;const v=V(),np=$('#nowP');if(!np)return;
  const nm=String((v?.bgn||[])[bgI]||'').replace(/\.[a-z0-9]{2,4}$/i,'').replace(/[_]+/g,' ').trim();$('#nowPt').textContent=nm||'Muzyka';
  np.classList.remove('on');void np.offsetWidth;npQ=true;npFit()});
bgA.addEventListener('timeupdate',()=>{if(!bgA.paused&&bgA.currentTime>0&&!bgCz)bgPos=bgA.currentTime;
  // następny utwór pobiera się pod koniec tego, żeby nie było ciszy
  const P=window.ZQ_PAM,nx=bgL[(bgI+1)%bgL.length];if(P&&!P.wyl&&nx&&nx!==bgId&&!bgCz&&bgA.duration-bgA.currentTime<25&&!P.gotowy(nx))P.wez(nx,img(nx)).catch(()=>{})});
window.__bgNext=(d=1)=>{if(bgL.length<2)return;bgPos=0;bgI=(bgI+(d<0?bgL.length-1:1))%bgL.length;const pl=!bgA.paused;bgUst(bgL[bgI]);if(pl&&!bgCz)bgA.play().catch(()=>{});tvBg()};
bgA.addEventListener('ended',()=>{bgPos=0;if(bgL.length>1){bgI=(bgI+1)%bgL.length;bgUst(bgL[bgI]);if(!bgCz)bgA.play().catch(()=>{});setTimeout(tvBg,0)}});
let duckUntil=0;
function tvBg(){const v=V(),L=Array.isArray(v?.bg)?v.bg:(v?.bg?[v.bg]:[]),ph=S?.phase||'setup';
  const q=v?.q,qc=q&&catOf(q.cat),loud=!!(q&&(q.audioId||q.videoId||q.preAV||q.ytId||qc?.bomb||qc?.lyrics));
  let on=!!L.length&&!$('#unlock')&&(['intro','wheel','pick','category','desc','final','end'].includes(ph)||((ph==='question'||ph==='answer')&&!loud))&&!S?.pen;
  {const w=Math.max(tailUntil,filmUntil);if(on&&Date.now()<w){clearTimeout(bgW);bgW=setTimeout(tvBg,w-Date.now()+50);on=false}}
  if(!on)$('#nowP')?.classList.remove('on');else if(npQ||$('#nowP')?.classList.contains('on')){clearTimeout(npW);requestAnimationFrame(npFit);npW=setTimeout(npFit,900)}
  bgOn=on&&+(v?.bgv??.3)>0;
  const tgt=on?Math.max(0,Math.min(1,+(v?.bgv??.3)))*(Date.now()<duckUntil?.35:1):0,k=L.join(',');
  if(k&&k!==bgKey){bgKey=k;bgL=L;bgI=0;bgPos=0;bgA.loop=L.length===1;window.ZQ_PAM?.ustaw(L);bgUst(L[0])}
  else if(k&&bgL[bgI]&&!bgCz&&(on||!loud||!window.ZQ_CAST)&&(bgId!==bgL[bgI]||!bgA.getAttribute('src')))bgUst(bgL[bgI]);
  clearInterval(bgT);if(on&&bgA.paused&&!bgCz&&bgA.getAttribute('src')){const want=bgPos;const fix=()=>{if(want>1&&Math.abs(bgA.currentTime-want)>2&&(!bgA.duration||want<bgA.duration-1))try{bgA.currentTime=want}catch{}};fix();bgA.play().then(fix).catch(()=>{})}
  bgT=setInterval(()=>{const d=tgt-bgA.volume,st=on?.02:.015;if(Math.abs(d)<=st){bgA.volume=tgt;clearInterval(bgT);if(!on){bgA.pause();if(loud&&window.ZQ_CAST&&!bgCz){bgA.removeAttribute('src');bgA.load()}}return}bgA.volume=Math.max(0,Math.min(1,bgA.volume+Math.sign(d)*st))},60)}
const whA=new Audio();let whT=null;
const trA=new Audio();let trT=null;
let trapUsed=[];
const trapDur=()=>(V()?.tpp||[]).length?25000:15000;
// Układ zdjęć pułapki: pionowe w pionie, poziome w poziomie, jak najwięcej ekranu.
// Zapowiedź graczy jak przed walką (pilot: 🎤 Przedstaw graczy na TV)
// Karaoke: prowadzący czyta sam, a słowa pojawiają się na TV jedno po drugim w tempie spokojnego czytania (pilot: ▶ Pokazuj tekst na TV)
let lkKey='',lkT=0;
function lkSync(q){const key=S.phase!=='question'?'':S.lek?.q===q.id?q.id+'|'+S.lek.id:'wait|'+q.id;if(key===lkKey)return;lkKey=key;clearTimeout(lkT);
  const W=()=>[...document.querySelectorAll('.tv .quotes .lyr .w')],bq=document.querySelector('.tv .quotes .lyr');
  if(!key||S.lek?.all&&S.lek.q===q.id){bq?.classList.remove('lyW');W().forEach(w=>{w.classList.add('on');w.classList.remove('now')});return}
  bq?.classList.add('lyW');W().forEach(w=>w.classList.remove('on','now'));if(key.startsWith('wait|'))return;
  // czas na słowo zależy od długości; po przecinku, kropce i na końcu linijki krótki oddech
  const L=qLines(q).map(l=>l.split(/\s+/).filter(Boolean)),D=lyT(L);let i=0;
  const step=()=>{const w=W();if(i>=w.length){w[i-1]?.classList.remove('now');return}w[i-1]?.classList.remove('now');w[i].classList.add('on','now');lkT=setTimeout(step,D[i]||450);i++};
  const wait=()=>{if(document.querySelector('.tv .trapHold')||document.querySelector('.tv .verdict.trapV'))lkT=setTimeout(wait,400);else step()};
  lkT=setTimeout(wait,300)}
const AND=4.8,ANT0=1,anTotal=n=>(ANT0+n*AND)*1000+2900; // ANT0: ekran najpierw spokojnie się pojawia, potem rusza kamera
// Pominięcie z pilota: zapowiedź zasłania ekran, aż koło będzie gotowe pod spodem, i dopiero gaśnie
function anStop(){const el=document.getElementById('annc');if(!el||el.dataset.stop||el.classList.contains('out'))return;el.dataset.stop='1';clearTimeout(window.__anT);if(el.dataset.film)filmStop(el);document.querySelector('.tv')?.classList.remove('zapOn');setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),600)},750)}
function tvAnnounce(){const tv=document.querySelector('.tv');if(!tv||!S?.players?.length)return;document.getElementById('annc')?.remove();clearTimeout(window.__anT);tv.classList.remove('zapOn');
  const TG=fam()?['Mistrz kanapy','Król pilota','Ekspert od pierogów','Zawsze ma rację','Spec od krzyżówek','Gwiazda wieczoru','Niepokonany w chińczyka','Pogromca sałatek','Legenda rodzinnych zdjęć','Mistrz drzemki']
    :['Mistrz wymówek','Pije za trzech','Zna odpowiedź, ale nie powie','Król pudła','Legenda osiedla','Ekspert od wszystkiego','Waga ciężka, mózg lekki','Niepokonany w kłótniach','Zawsze ostatni do baru','Postrach Wikipedii','Mózg jak sito, wątroba jak stal','Specjalista od zgadywania'];
  const tg=[...TG].sort(()=>Math.random()-.5),P=[...S.players].sort(()=>Math.random()-.5),D=AND;
  const el=document.createElement('div');el.id='annc';el.className='annc';
  const live=f=>()=>{if(el.isConnected&&!el.dataset.stop)f()},Z=window.ZQ_ZAP?.[window.ZQ_ZAPV];
  if(Z){el.classList.add('z3');tv.append(el);Z({el,P,tag:P.map((_,i)=>tg[i%tg.length]),D,t0:ANT0,esc,face:faceHTML,fam:fam(),end:TX('ZACZYNAMY, ZJEBY!','ZACZYNAMY!'),sfx,at:(ms,f)=>setTimeout(live(f),ms)});setTimeout(live(()=>tv.classList.add('zapOn')),850)}
  else{
  el.innerHTML=`<i class="anBeam"></i>${P.map((p,i)=>`<div class="anP ${i%2?'r':'l'}" style="--d:${(.4+i*D).toFixed(2)}s;--hold:${(D-.35).toFixed(2)}s;--c:${esc(p.color)}"><span class="anHd">${NOWE?faceHTML(p):AV(p,'anA')}</span><span class="anTx"><small>${i===0?'W narożniku numer jeden…':i===P.length-1?'I na koniec…':'Przed państwem…'}</small><b>${esc(p.name)}</b><em>${esc(tg[i%tg.length])}</em></span></div>`).join('')}<div class="anGo" style="--d:${(.4+P.length*D).toFixed(2)}s">${TX('ZACZYNAMY, ZJEBY!','ZACZYNAMY!')}</div>`;
  tv.append(el);
  P.forEach((p,i)=>{const t=(.4+i*D)*1000;setTimeout(live(()=>sfx.whoosh()),t);setTimeout(live(()=>sfx.stamp()),t+350);setTimeout(live(()=>sfx.ok()),t+500)});}
  const end=((Z?ANT0:.4)+P.length*D)*1000;setTimeout(live(()=>{sfx.win();confetti(120)}),end+200);
  // zostaje na ekranie, aż pod spodem stanie koło (anStop); samo znika tylko, gdy pilot zamilknie
  window.__anT=setTimeout(()=>{tv.classList.remove('zapOn');el.classList.add('out');setTimeout(()=>el.remove(),600)},end+9000)}
// Zwiastun filmowy (zwiastun.js) zamiast galerii. Pilot nie ma tego pliku, więc długość dla muzyki „Akcja” liczy tym samym wzorem
const zwiT=n=>{const na=n>18?4:n>12?3:n>7?2:1,nq=n>16?3:n>8?2:1;return(n>1?67400:62600)+Math.ceil(n/na)*400*[8,10,12,14][na-1]+Math.ceil(n/nq)*800};
// zwiastun ma planszę „Występują”, więc bierze utwór z dłuższym spokojnym początkiem (wy)
const filmM=id=>{const m=window.ZQ_DZ.mu(id);return id==='akcja'?{...m,...m.wy}:m};
// muzyka filmu pobiera się wcześniej, żeby weszła równo z obrazem; po filmie zwalnia pamięć
const filmMu={};
function filmWarm(id){const d=window.ZQ_DZ;if(!d||filmMu[id])return filmMu[id];const r=V()?.rez;if(r&&id==='akcja')(new Image()).src=img(r);return filmMu[id]=d.wczytaj(d.potrzebne(filmM(id)))}
// po skrócie muzyka gra dalej, aż na podium wyjdzie zwycięzca, i cichnie tuż przed rykiem; gdy podium zniknie wcześniej, kończy się od razu
let podMu=null;
function filmStop(el){const id=el.dataset.film,d=window.ZQ_DZ,za=id==='rock'&&window.ZQ_POD&&S?.phase==='end'?(POD.t1+.3)*1e3:0;filmUntil=Date.now()+(za?za+100:id==='akcja'?700:0);
  const cisza=(s=.9)=>{clearTimeout(podMu?.t);podMu=null;d?.stop(s);setTimeout(()=>{if(document.getElementById('annc')?.dataset.film===id)return;d?.zwolnij(filmM(id).p);d?.obr.czysc();filmMu[id]=null},1500)};
  if(za)podMu={t:setTimeout(cisza,za),stop:()=>{filmUntil=0;cisza()}};else cisza();tvBg()}
// wspólna oprawa zwiastuna i skrótu: własna warstwa nad ekranem, scena pod spodem schowana, gra tylko muzyka filmu
function tvFilm(id,klasa,rob,przed){const tv=document.querySelector('.tv');if(!tv||!S?.players?.length)return;document.getElementById('annc')?.remove();clearTimeout(window.__anT);tv.classList.remove('zapOn');ZQ_DZ.stop();
  const el=document.createElement('div');el.id='annc';el.dataset.film=id;el.className=klasa;document.body.append(el);filmUntil=Date.now()+18e4;przed?.(el);tvBg();
  const live=f=>()=>{if(el.isConnected&&!el.dataset.stop)f()},at=(ms,f)=>setTimeout(live(f),ms);
  at(900,()=>tv.classList.add('zapOn'));
  Promise.race([filmWarm(id),new Promise(r=>setTimeout(r,3000))]).then(live(()=>{
    const T=rob({el,esc,face:faceHTML,fam:fam(),at,dz:ZQ_DZ,mu:filmM(id),lekki:gfxOf()==='lite'});filmUntil=Date.now()+T+800;
    // zostaje na ekranie, aż pod spodem stanie następny ekran (anStop); samo znika tylko, gdy pilot zamilknie
    window.__anT=setTimeout(()=>{tv.classList.remove('zapOn');filmStop(el);el.classList.add('out');setTimeout(()=>el.remove(),650)},T+9000)}))}
const tvZwi=()=>tvFilm('akcja','zwi',o=>ZQ_ZWI({...o,dod:{wyst:1,gosc:1,rec:1,poj:1,rezy:1},P:[...S.players].sort(()=>Math.random()-.5),rez:V()?.rez?img(V().rez):''}));
let skRun=null;
function tvSkr(){const k=S.sk;if(k.run===skRun)return;skRun=k.run;if(!window.ZQ_SKR||(S.now||0)-k.t0>5000)return;
  ansAbort();// napisy „3 z rzędu”, piosenka i film z odpowiedzi nie wchodzą na skrót
  if(window.ZQ_RYK?.pod)rykWez(ZQ_RYK.pod);
  tvFilm('rock','skr',o=>{const T=ZQ_SKR({...o,kurtyna:!!window.ZQ_POD,P:S.players,D:{...k.D,rysunki:rysWyb()}});[0,900,2200].forEach(ms=>setTimeout(()=>chan?.send({type:'broadcast',event:'sk',payload:{run:k.run,T:T-ms}}),ms));return T},el=>{el.classList.add('skr');ZQ_SKR.karta(el,{P:S.players,fam:fam(),esc,face:faceHTML,win:k.D.win})})}
// rysunki gości do skrótu: małe kopie zostają na TV, też po odświeżeniu
let rysL={g:null,L:[]};try{rysL=JSON.parse(localStorage.getItem('zq-rys')||'null')||rysL}catch{}
let rysK='';
function rysZap(){const q=qOf(S.qId),k=tgK(q),kal=cFlag(catOf(q?.cat),'draw'),key=[S.g,S.qId,S.tg?.win].join();if(!q||rysK===key||k!=='rys'&&!kal)return;rysK=key;
  if(rysL.g!==S.g)rysL={g:S.g,L:[]};const qid=S.qId,co=String(q.text||q.answer||'').slice(0,40),c=()=>{const x=document.createElement('canvas');x.width=480;x.height=270;const y=x.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,480,270);return x},
    add=(p,x)=>{rysL.L=[...rysL.L.filter(r=>r.q!==qid||r.p!==p),{q:qid,p,co,img:x.toDataURL('image/jpeg',.8)}].slice(-12);try{localStorage.setItem('zq-rys',JSON.stringify(rysL))}catch{}};
  if(kal){if(drawS.q!==qid||!drawS.st.length)return;const x=c();drawS.st.forEach(s=>drawSeg(x,s,0));return add(S.drawBy||S.current,x)}
  if(shots.q!==qid)return;const I=Object.keys(shots.im),w=(S.tg?.win||[]).filter(i=>shots.im[i])[0],r=rnd(I.filter(i=>i!==w));
  for(const p of [w,r])if(p){const i=new Image;i.onload=()=>{const x=c();x.getContext('2d').drawImage(i,0,0,480,270);add(p,x)};i.src=shots.im[p]}}
// najwyżej trzy: najpierw z różnych pytań
function rysWyb(){if(rysL.g!==S?.g)return[];const A=[...rysL.L].sort(()=>Math.random()-.5),o=[];for(const r of A)if(!o.some(x=>x.q===r.q))o.push(r);for(const r of A)if(!o.includes(r))o.push(r);return o.slice(0,3)}
function trapLayout(A){const R=innerWidth/innerHeight||16/9,W=100*R,H=92,g=-1,n=A.length,I=[...A.keys()];
  if(n===4&&A.filter(a=>a<1).length===1){const p=A.findIndex(a=>a<1),L=I.filter(i=>i!==p),o=[];o[p]=[-33,0,33,90];o[L[0]]=[17,-22,56,44];o[L[1]]=[1,22,32,42];o[L[2]]=[34,22,32,42];return o}
  const parts=[];(function go(rest,acc){if(!rest.length){parts.push(acc);return}const [f,...o]=rest;go(o,[...acc,[f]]);o.forEach((x,k)=>go(o.filter((_,j)=>j!==k),[...acc,[f,x]]))})(I,[]);
  let best=null;
  for(const part of parts)for(const col of [1,0]){
    // col: bloki to kolumny (para = dwa zdjęcia jedno pod drugim); row: bloki to wiersze
    const L=col?H:W,ext=part.map(b=>b.length===1?(col?A[b[0]]*H:W/A[b[0]]):(col?(H-g)/(1/A[b[0]]+1/A[b[1]]):(W-g)/(A[b[0]]+A[b[1]])));
    const sum=ext.reduce((a,b)=>a+b,0),room=(col?W:H)-g*(part.length-1),sc=Math.min(1,room/sum);
    let area=0,mn=1e9;part.forEach((b,k)=>b.forEach(i=>{const e=ext[k]*sc,ar=col?e*e/A[i]:e*e*A[i];area+=ar;mn=Math.min(mn,ar)}));area=area*.5+mn*n*.5;
    if(!best||area>best.area)best={area,part,col,ext,sc}}
  const {part,col,ext,sc}=best,ord=[...part.keys()],sg=ord.filter(k=>part[k].length===1),pr=ord.filter(k=>part[k].length===2),seq=sg.length?[sg[0],...pr,...sg.slice(1)]:pr;
  const tot=seq.reduce((a,k)=>a+ext[k]*sc,0)+g*(seq.length-1);let pos=-tot/2;const out=[];
  for(const k of seq){const e=ext[k]*sc,b=part[k],c=pos+e/2;
    if(b.length===1){const i=b[0];out[i]=col?[c,0,e,e/A[i]]:[0,c,e*A[i],e]}
    else{let [i,j]=b;if(col&&A[i]<A[j])[i,j]=[j,i];const si=col?e/A[i]:e*A[i],sj=col?e/A[j]:e*A[j],t=-(si+sj+g)/2;
      if(col){out[i]=[c,t+si/2,e,si];out[j]=[c,t+si+g+sj/2,e,sj]}else{out[i]=[t+si/2,c,si,e];out[j]=[t+si+g+sj/2,c,sj,e]}}
    pos+=e+g}
  return out.map(([x,y,w,h])=>[+(x/R).toFixed(1),+y.toFixed(1),+(w/R).toFixed(1),+h.toFixed(1)])}
function trapPick(L,n,ost=[]){const out=[];if(!L.length)return out;let pool=L.filter(x=>!trapUsed.includes(x));
  while(out.length<n){if(!pool.length){trapUsed=trapUsed.filter(x=>out.includes(x));pool=L.filter(x=>!out.includes(x)&&!ost.includes(x));if(!pool.length)pool=L.filter(x=>!out.includes(x));if(!pool.length)pool=[...L]}
    const x=pool.splice(Math.floor(Math.random()*pool.length),1)[0];out.push(x);trapUsed.push(x)}return out}
// zdjęcia na najbliższą pułapkę są losowane i pobierane wcześniej, żeby nie czekały na internet dopiero na pułapce
let trapGot=null;
function trapGrzej(){const L=V()?.tpp||[];if(!L.length||S?.test||!['wheel','category','desc','pick'].includes(S?.phase)||!(S.traps||[]).some(x=>!(S.trapDone||[]).includes(x)))return;
  if(trapGot?.k.every(id=>L.includes(id)))return;const k=trapPick(L,Math.min(4,L.length));trapGot={k,im:k.map(id=>{const i=new Image();i.src=img(id);return i})}}
const trapWez=L=>{const g=trapGot;trapGot=null;return g&&g.k.length===Math.min(4,L.length)&&g.k.every(id=>L.includes(id))?g.k:trapPick(L,Math.min(4,L.length))};
function trapSnd(d){const id=V()?.trs;if(!id)return;duckUntil=Date.now()+d*1000;tvBg();if(d<1e6)setTimeout(tvBg,d*1000+60);
  clearInterval(trT);try{trA.pause()}catch{};trA.src=img(id);trA.loop=true;trA.currentTime=0;trA.volume=1;trA.play().catch(()=>{});
  const t0=Date.now();trT=setInterval(()=>{const el=(Date.now()-t0)/1000;if(el>=d){trA.pause();clearInterval(trT);return}if(el>d-.8)trA.volume=Math.max(0,(d-el)/.8)},50)}
function wheelSnd(d){duckUntil=Date.now()+d*1000;if(mode==='tv'){tvBg();setTimeout(tvBg,d*1000+60)}const id=V()?.wh;if(!id){sfx.spin(d);return}
  clearInterval(whT);try{whA.pause()}catch{};if(!whA.src.endsWith(id))whA.src=img(id);whA.currentTime=0;whA.volume=1;whA.play().catch(()=>{});
  const t0=Date.now();whT=setInterval(()=>{const el=(Date.now()-t0)/1000;if(el>=d){whA.pause();clearInterval(whT);return}if(el>d-.8)whA.volume=Math.max(0,(d-el)/.8)},50)}
function autoDesc(c){
  if(!c)return'';
  if(c.duel)return'POJEDYNEK 1 na 1! Wybierasz rywala i na zmianę wymieniacie rzeczy z tematu.\nNa każdą odpowiedź 10 sekund. Kto się zatnie, powtórzy albo nie zdąży, odpada. Zwycięzca bierze punkty.';
  if(c.draw)return'KALAMBURY! Rysujący skanuje kod z TV i dostaje hasło na telefon. Rysuje palcem, a rysunek pojawia się na telewizorze.\nReszta zgaduje na głos, macie 60 sekund. Kto zgadnie: 2 pkt, rysujący: 1 pkt.';
  if(c.tylem)return'TYŁEM DO TV! Siadasz tyłem do telewizora, a reszta tłumaczy Ci hasła z ekranu.\nNie wolno mówić hasła ani jego części. Macie 60 sekund, każde zgadnięte hasło to 1 pkt. Zero haseł = pudło.';
  if(c.szp)return`Każdy dostaje na telefon to samo miejsce. Tylko jedna osoba go nie zna, bo jest szpiegiem i musi udawać. Prowadzący pyta, Wy odpowiadacie.\nWskażesz szpiega = ${SPY_P} pkt · Szpieg zgadnie miejsce = ${SPY_L} pkt · Pudło zabiera tyle samo i kończy rundę`;
  if(c.gp)return'Wybierasz osobę do zgadywania i opisujesz jej hasła tylko słowami na P. Padnie inne słowo? Hasło przepada.\n60 sekund · Każde zgadnięte hasło = 1 pkt dla obu osób';
  if(c.tele)return'TELEPATIA! Wybierasz drugą osobę. Oboje wpisujecie na telefonach po 5 słów na ten sam temat.\nBez narad i podglądania. Każde wspólne słowo to 1 pkt dla obu osób.';
  if(c.zkola)return TX('Kręcisz kołem i podajesz literę. Jest w haśle? Pula rośnie i grasz dalej. Nie ma? Kręci następny zjeb.','Kręcisz kołem i podajesz literę. Jest w haśle? Pula rośnie i grasz dalej. Nie ma? Kręci następna osoba.')+`\nHasło = cała pula, do ${ZKO_MAX} pkt · Złe hasło = −${ZKO_BAD}`;
  if(c.czarna)return`Na ekranie jest dziwna historia, a Wy pytacie, co się stało. Prowadzący mówi tylko „tak”, „nie” albo „bez znaczenia”.\nKto rozwiąże = ${CZA_P} pkt · Każda podpowiedź = 1 pkt mniej`;
  if(c.cialo)return TX('Na TV stoi typ w gaciach, a Ty pokazujesz na telefonie, gdzie jest dana kość, mięsień albo narząd. Potem wszyscy widzą, kto się zna, a kto wsadził śledzionę w kolano.','Na TV stoi postać, a Ty pokazujesz na telefonie, gdzie jest dana kość, mięsień albo narząd. Potem wszyscy widzą, kto gdzie wskazał.')+'\nTrafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt';
  if(c.dom)return TX('Masz na telefonie dom. Kręcisz nim, zdejmujesz dach, wchodzisz do środka i klikasz, gdzie jest dana rzecz. Zaraz wyjdzie, kto zna się na budowie, a kto był tam tylko po flaszkę.','Masz na telefonie dom. Kręcisz nim, zdejmujesz dach, zaglądasz do środka i klikasz, gdzie jest dana rzecz. Potem wszyscy widzą, kto gdzie wskazał.')+'\nTrafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt';
  if(c.buzia)return TX('Masz na telefonie kobiecą buzię. Kręcisz nią i klikasz, gdzie się co nakłada. Panowie, czas pokazać, że czasem patrzycie jej w twarz.','Masz na telefonie kobiecą buzię. Kręcisz nią i klikasz, gdzie się co nakłada. Potem wszyscy widzą, kto gdzie wskazał.')+'\nTrafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt';
  if(c.podaj)return'Ktoś woła, że czegoś potrzebuje, a Ty podajesz. Na ekranie są cztery zdjęcia bez podpisów. Wybierz to, o co prosi.\nDobra odpowiedź = 2 pkt';
  if(c.ank)return'Zadaliśmy pytanie, a Wy zgadujecie, co ludzie odpowiadali. Każdy po kolei podaje jedną odpowiedź.\nNajczęstsza = 3 pkt · Druga = 2 · Reszta = 1 · Trzy X i koniec';
  if(c.znik)return'Patrzysz na stół przez 10 sekund. Potem jedna rzecz zniknie, a reszta zmieni miejsca. Powiedz, czego brakuje.\n15 sekund na odpowiedź';
  if(c.wiem)return'Mówisz, czy następna rzecz ma więcej czy mniej. Możesz grać dalej albo zabrać punkty.\nEtap 1 = 1 pkt · Etap 5 = 5 pkt · Pudło zabiera tyle samo';
  if(c.nitka)return'Cztery podpowiedzi, jedna odpowiedź. Im szybciej zgadniesz, tym więcej punktów.\nKolejno za 4, 3, 2 i 1 pkt · Pudło zabiera tyle samo';
  if(c.mina)return'ZRÓB TAKĄ MINĘ! Na TV jest hasło, każdy robi telefonem selfie z tą miną.\nPotem oglądacie wszystkie naraz i głosujecie. Najlepsza mina zgarnia punkty.';
  if(c.rys)return'WSZYSCY RYSUJĄ! Każdy rysuje na telefonie to samo hasło, macie po 30 sekund.\nPotem galeria na TV i głosowanie. Najlepszy rysunek zgarnia punkty.';
  if(c.bomb)return'BOMBA dla wszystkich! Na ekranie jest temat. Podajecie sobie przedmiot i każdy, kto go trzyma, rzuca hasło z tematu.\nBomba wybucha w losowym momencie. Na kim wybuchnie, ten kręci kołem kary!';
  if(c.auc)return'LICYTACJA dla wszystkich! Licytujecie, kto wymieni więcej rzeczy z tematu.\nKto da najwięcej, ma 60 sekund, żeby to wymienić. Uda się: punkty. Nie uda się: minus.';
  if(c.trzy)return'W jednym obrazku siedzą trzy powiedzenia. Znajdź je i powiedz na głos.\nKomplet = 3 pkt · Dwa = 2 pkt · Jedno = 1 pkt';
  if(c.faces)return TX('Na zdjęciu kilka twarzy zlepionych w jedną krzywą mordę. Zgadnij, kto tam siedzi.','Na zdjęciu kilka twarzy zlepionych w jedną. Zgadnij, kto tam jest.')+'\n4 twarze = 3 pkt · 3 twarze = 2 pkt · 2 twarze = 1 pkt';
  if(c.zoom)return'Pokażę zdjęcie w ogromnym zbliżeniu. Zgadniesz od razu: 3 pkt.\nKażde oddalenie to punkt mniej. Na całym zdjęciu już tylko 0.\nŹle? Tracisz tyle, ile było do zgarnięcia (minimum 1).';
  if(c.lyrics)return TX('KARAOKE PO PIJAKU!','KARAOKE!')+' Prowadzący czyta tekst piosenki, a słowa pojawiają się na ekranie.\nZgadniesz od razu: 3 pkt. Każda podpowiedź to minus 1 pkt. Pudło = minus tyle, ile było do wzięcia.';
  if(c.kind==='music'&&c.rev)return'Puszczam piosenkę OD TYŁU. Zgadnij tytuł albo wykonawcę.\n3 sekundy = 3 pkt · 5 sekund = 2 pkt · 10 sekund = 1 pkt\nŹle? Tracisz tyle, ile było do zgarnięcia.';
  if(c.kind==='music')return'Puszczam kawałek piosenki. Zgadnij tytuł albo wykonawcę.\n1 sekunda = 3 pkt · 3 sekundy = 2 pkt · 5 sekund = 1 pkt\nŹle? Tracisz tyle, ile było do zgarnięcia.';
  if(c.kind==='video')return'Puszczam filmik i zatrzymuję go w najlepszym momencie.\nZgadnij, co się zaraz stanie!';
  if(c.quote)return'Przeczytam cytat. Zgadnij, kto to powiedział.';
  return (c.def?c.def+'\n':'')+'Odpowiadasz na głos. Dobrze? Zgarniasz punkty i wybierasz, kto dalej.';
}
const qLines=q=>String(q?.text||'').split(/\n+/).map(x=>x.trim().replace(/^[„"“”«»]+|[„"“”«»]+$/g,'').trim()).filter(Boolean);
// Nutki płynące po bokach w Karaoke. Tylko transform i opacity, żeby TV się nie męczył
const NUTA=['<path d="M9 3v12.2A4 3.2 0 1 0 11 18V8.2c2.6.5 4.2 2 4.6 4.6 1.6-4-.6-7-4.6-7.8V3z"/>','<path d="M8 4v11.3A3.6 2.9 0 1 0 10 18V8.4l8-1.8v6.7a3.6 2.9 0 1 0 2 2.7V2.2z"/>'];
const kNotes=()=>`<div class="kNt" aria-hidden="true">${[[3,7,9,0],[9,5,11,1],[14,6,10,0],[5.5,4.5,12,1],[1.5,6,10.5,1],[94,7,10,1],[88,5,12,0],[83,6,9.5,1],[91.5,4.5,11,0],[96.5,6,11.5,0]].map(([x,h,t,k],i)=>`<i style="left:${x}vw;width:${h}vh;height:${h}vh;animation-duration:${t}s;animation-delay:${(-t*((i*.37)%1)).toFixed(2)}s;color:${['#e9b949','#ffe2a0','#e05a6e'][i%3]}"><svg viewBox="0 0 24 24" fill="currentColor">${NUTA[k]}</svg></i>`).join('')}</div>`;
// cytaty: największe litery, przy których wszystkie ramki zmieszczą się razem z odpowiedzią (szerokość napisu 128vh, wysokość 46vh)
const cytF=L=>{const W=L.map(l=>l.split(/\s+/).map(txtW));for(let f=6;f>2.8;f-=.2){let h=(L.length-1)*2.2;for(const w of W){let n=1,x=0;for(const a of w){const b=a*f;if(x&&x+.28*f+b>126){n++;x=b}else x+=(x?.28*f:0)+b}h+=n*f*1.2+5.4}if(h<=46)return +f.toFixed(1)}return 2.8};
function quoteHTML(q,c){
  const L=qLines(q);
  const len=L.join(' ').length,fs0=len>450&&L.length>3?2.8:len>320?3.2:len>200?3.8:len>110?4.6:6,fs=c.lyrics?fs0:Math.max(fs0,cytF(L));
  if(c.lyrics)return `<div class="qLead"><span class="kMic">🎤</span>${esc(c.def||'Co to za piosenka?')}</div><div class="quotes" style="--fs:${fs}vh"><blockquote class="lyr">${L.map(l=>`<div class="lyL">${l.split(/\s+/).filter(Boolean).map(w=>`<span class="w">${esc(w)}</span>`).join(' ')}</div>`).join('')}</blockquote></div>`;
  return `<div class="qLead">${esc(c.def||(c.lyrics?'Co to za piosenka?':'Kto to powiedział?'))}</div><div class="quotes${fs<3?' tight':''}" style="--fs:${fs}vh">${L.map((l,i)=>`<blockquote style="animation-delay:${.3+i*.9}s">${esc(l)}</blockquote>`).join('')}</div>`;
}
function tvWheel(){
  const w=S.wheel,svg=$('#wsvg');if(!svg)return;
  if(!w||w.spin===seenSpin)return;
  const first=seenSpin===null&&tvLoadedOnce;seenSpin=w.spin;
  const i=S.players.findIndex(p=>p.id===w.target),n=S.players.length,a=360/n;
  const base=Math.ceil(wheelRot/360)*360+360*6,target=base+(360-(i+.5)*a)+(Math.random()-.5)*a*.6;
  wheelRot=target;
  const res=$('#wres');res.innerHTML='';
  svg.style.transform=`rotate(${wheelRot}deg)`;
  wheelSnd(5.4);const tick=null;
  setTimeout(()=>{clearInterval(tick);res.innerHTML=W4()?`<div class="win win4"><small>Zaczyna</small><em style="font-size:${fit4(pl(w.target)?.name||'',66,2,12)}vh">${esc(pl(w.target)?.name).replace(/ (\S) /g,' $1\u00a0')}</em></div>`:`<div class="win">Zaczyna: <em>${esc(pl(w.target)?.name)}</em>!</div>`;preCat(500);{const wb=document.querySelector('.wheelBox');wb?.querySelector('.rider')?.remove();wb?.querySelectorAll('.wmF').forEach(e=>e.style.display='none');if(wb&&NOWE)wb.querySelector('.wheel').insertAdjacentHTML('beforeend',`<span class="rider"${W4()?` style="--rh:${((18.4+wAr4(S.players.length))*1.3).toFixed(1)}vh"`:''}>${faceHTML(pl(w.target),'hub')}</span>`);else if(wb&&window.DUDE)wb.insertAdjacentHTML('beforeend',`<span class="rider">${DU(pl(w.target),'ride','<i class="cart">'+(Math.random()<.5?'🛒':'🐎')+'</i>')}</span>`)}confetti();sfx.win()},5600);
}
let tvLoadedOnce=true;
function tvZoom(){
  const q=qOf(S.qId),im=$('#qimg'),z=$('#zpts'),pts=$('#qpts');
  const step=S.phase==='answer'?3:Math.min(S.zoomStep||0,3);
  const hs=$('#hintSlot');if(hs){const h=S.phase==='question'&&q?.hint&&(!catOf(q?.cat)?.lyrics||S.hints?.txt)?q.hint:'';if(hs.dataset.h!==h){hs.dataset.h=h;hs.innerHTML=h?`<div class="hintT">💡 ${esc(h)}</div>`:'';if(h)sfx.whoosh()}}
  if(pts&&catOf(q?.cat)?.lyrics){pts.textContent=`Za ${Math.max(1,3-nHints())} pkt`;pts.hidden=S.phase==='answer'}
  if(catOf(q?.cat)?.lyrics)lkSync(q);else if(lkKey){lkKey='';clearTimeout(lkT)}
  if(catOf(q?.cat)?.lyrics){}else if(pts&&catOf(q?.cat)?.faces){pts.textContent='Za 1 do 3 pkt';pts.hidden=S.phase==='answer'}
  else if(pts)pts.textContent=q?.audioId?(S.phase==='answer'?'':`Fragment ${MZ(q)[Math.min(step,MUSMAX)][0]} s · za ${MZ(q)[Math.min(step,MUSMAX)][1]} pkt`):q?.zoom?(S.phase==='answer'?'':`Za ${ZL[step][1]} pkt`):(()=>{const cc=catOf(q?.cat);return cFlag(cc,'draw')?'Za 2 pkt':cFlag(cc,'tylem')?'1 pkt za hasło':q?.tri?S.phase==='answer'?'':'1 pkt za powiedzenie':cFlag(cc,'tele')?'1 pkt za wspólne słowo':cFlag(cc,'szp')?S.phase==='answer'?'':`Szpieg ${SPY_P} pkt · miejsce ${SPY_L} pkt`:cFlag(cc,'gp')?'1 pkt za hasło dla obu':cFlag(cc,'ank')?'Od 1 do 3 pkt':cFlag(cc,'wiem')?'Do 5 pkt':cFlag(cc,'nitka')?'Od 4 do 1 pkt':cFlag(cc,'tabu')?'1 pkt za hasło dla obu':cFlag(cc,'kolej')?'Do 3 pkt':cFlag(cc,'malarz')||cFlag(cc,'skala')?'Za 3 pkt':cFlag(cc,'globus')?`Za ${+q?.points||2} pkt`:cFlag(cc,'num')||cFlag(cc,'map')||cFlag(cc,'stoper')?(v=>`Najbliżej ${v} pkt · w punkt ${v+1}`)(+q?.points||(cFlag(cc,'num')?1:2)):cFlag(cc,'pole')?'1 pkt za pole':cFlag(cc,'gluchy')?'1 pkt za hasło':cFlag(cc,'zkola')?`Pula do ${ZKO_MAX} pkt`:cFlag(cc,'czarna')?`Do ${CZA_P} pkt`:isG8(TGK.find(k=>cFlag(cc,k)))?`Trafienie ${+q?.points||2} pkt`:cFlag(cc,'bomb')||cFlag(cc,'vote')?'':`Za ${+q?.points||1} pkt`})();
  if(pts&&!catOf(q?.cat)?.faces&&!catOf(q?.cat)?.lyrics)pts.hidden=!pts.textContent;
  if(pts&&catOf(q?.cat)?.vote)pts.hidden=true;
  if(!im||!q)return;
  if(!im.naturalWidth)return;
  if(!q.zoom){im.style.transform='';im.style.opacity=1;return}
  const iw=im.naturalWidth,ih=im.naturalHeight,sc=ZL[step][0];
  const bw=im.clientWidth,bh=im.clientHeight;
  const k=Math.min(bw/iw,bh/ih),ox=(bw-iw*k)/2+q.zoom.x*iw*k,oy=(bh-ih*k)/2+q.zoom.y*ih*k;
  const tf=sc>1?`translate(${bw/2-ox*sc}px,${bh/2-oy*sc}px) scale(${sc})`:'none';
  im.style.transformOrigin='0 0';
  if(!im.dataset.ready){im.style.transition='none';im.style.transform=tf;void im.offsetWidth;im.style.transition='';im.dataset.ready=1}
  im.style.transform=tf;im.style.opacity=1;
  if(z){z.hidden=S.phase==='answer';z.textContent=`Zbliżenie ${step+1}/4`}
}
const au=new Audio();let seenPlay=null;
// Od tyłu: z piosenki zostaje w pamięci tylko 10 s od ustawionego startu, już odwrócone. TV gra zawsze ten sam początek fragmentu co w edytorze: 3 s = start..start+3 itd.
const revSegs=new Map();let revOn=null;
function revSeg(q){
  const from=+q.audioStart||0,key=(q.revId||q.audioId)+'@'+from;if(revSegs.has(key))return revSegs.get(key);
  const p=(async()=>{
    // edytor przygotował już 10 s od tyłu jako osobny mały plik; oryginał zostaje cały, bo leci w odpowiedzi
    if(q.revId)try{const f=await fetch(img(q.revId));if(f.ok)return await actx.decodeAudioData(await f.arrayBuffer())}catch(e){console.error(e)}
    const b=await actx.decodeAudioData(await (await fetch(img(q.audioId))).arrayBuffer()),r=b.sampleRate,n=Math.min(b.length,Math.round(10*r)),a=Math.min(Math.round(from*r),b.length-n),o=actx.createBuffer(b.numberOfChannels,n,r);
    // odwracanie po 2 sekundy, z przerwą na narysowanie obrazu
    for(let c=0;c<b.numberOfChannels;c++){const x=b.getChannelData(c),y=o.getChannelData(c);for(let i=0;i<n;i+=2*r){for(let j=i,e=Math.min(n,i+2*r);j<e;j++)y[j]=x[a+n-1-j];await new Promise(k=>setTimeout(k,16))}}
    return o})();
  revSegs.set(key,p);p.catch(()=>revSegs.delete(key));while(revSegs.size>6)revSegs.delete(revSegs.keys().next().value);
  return p;
}
function revStop(){const o=revOn;revOn=null;if(!o)return;try{const t=actx.currentTime;o.g.gain.cancelScheduledValues(t);o.g.gain.setValueAtTime(1,t);o.g.gain.linearRampToValueAtTime(0,t+.12);o.src.stop(t+.14)}catch{}}
// Niektóre telewizory nie wpuszczają dźwięku z miksera gry. Wtedy piosenka od tyłu gra jako zwykły plik
async function mikser(){if(!actx)return false;if(actx.state!=='running')try{await Promise.race([actx.resume(),new Promise(r=>setTimeout(r,700))])}catch{}return actx.state==='running'}
function wav(b,od,ile){const r=b.sampleRate,k=Math.min(2,b.numberOfChannels),a=Math.max(0,Math.round(od*r)),n=Math.min(b.length-a,Math.round(ile*r)),D=new DataView(new ArrayBuffer(44+n*k*2)),T=(o,t)=>[...t].forEach((c,i)=>D.setUint8(o+i,c.charCodeAt(0)));
  T(0,'RIFF');D.setUint32(4,36+n*k*2,true);T(8,'WAVEfmt ');D.setUint32(16,16,true);D.setUint16(20,1,true);D.setUint16(22,k,true);D.setUint32(24,r,true);D.setUint32(28,r*k*2,true);D.setUint16(32,k*2,true);D.setUint16(34,16,true);T(36,'data');D.setUint32(40,n*k*2,true);
  const C=Array.from({length:k},(_,c)=>b.getChannelData(c));for(let i=0,o=44;i<n;i++)for(let c=0;c<k;c++,o+=2)D.setInt16(o,Math.max(-1,Math.min(1,C[c][a+i]))*32767,true);return new Blob([D],{type:'audio/wav'})}
let wavU='';
// gotowy dźwięk z miksera gry: d sekund od chwili od
function grajBuf(b,od,d,rev){const v=$('#qimg'),src=actx.createBufferSource(),g=actx.createGain(),t=actx.currentTime,K=rev?['spin','rev']:['spin'];src.buffer=b;src.connect(g);g.connect(actx.destination);const me=revOn={src,g};
  v?.classList.add(...K);src.start(0,od,d);g.gain.setValueAtTime(1,t+Math.max(0,d-.2));g.gain.linearRampToValueAtTime(0,t+d);
  src.onended=()=>{if(revOn===me)revOn=null;if(!revOn)v?.classList.remove('spin','rev')}}
// drugie kliknięcie „Zagraj” przy tym samym pytaniu idzie inną drogą (mikser albo odtwarzacz), więc gdy TV jedną z nich milczy, druga zagra
let grT={q:'',n:0};const innaDroga=q=>{grT=grT.q===q.id?{q:q.id,n:grT.n+1}:{q:q.id,n:1};return grT.n%2===0};
async function playRev(q,dur,inna){
  const id=seenPlay,mine=()=>S?.qId===q.id&&S.phase==='question'&&seenPlay===id;clipStop();revStop();
  if(!actx)return;try{
  const b=await revSeg(q);if(!mine())return;const ma=!inna&&await mikser();if(!mine())return;const d=Math.min(dur,b.duration);
  if(ma){grajBuf(b,b.duration-d,d,true);return}
  if(wavU)URL.revokeObjectURL(wavU);wavU=URL.createObjectURL(wav(b,b.duration-d,d));auUst(wavU);playClip(0,d,au)}catch(e){console.error(e)}
}
async function playMix(f,q,d){const id=seenPlay,mine=()=>S?.qId===q.id&&S.phase==='question'&&seenPlay===id;
  try{const r=await(await fetch(f.u)).blob();if(!mine())return true;if(r.size>1.5e6||!await mikser())return false;const b=await actx.decodeAudioData(await r.arrayBuffer());if(!mine())return true;clipStop();revStop();grajBuf(b,f.t,d);return true}catch(e){console.warn('mikser',e?.name);return false}}
// mp4 jako piosenka: ten sam element gra fragment i potem teledysk (jedno pobieranie zamiast dwóch)
function clipEl(){const q=qOf(S?.qId);return q?.preAV&&q.preAV===q.audioId&&preV&&!preV.dataset.kaw&&preV.dataset.id===q.audioId?preV:au}
// TV ściąga z piosenki tylko potrzebne kawałki (kawalki.js). Gdy się nie da, bierze cały plik prosto z adresu
const kaw=q=>window.ZQ_KAW?.dla(q)||null,kawA=q=>window.ZQ_KAW?.odp(q)||null;
function auUst(u){if(au.dataset.u===u&&au.getAttribute('src'))return;au.dataset.u=u;au.preload='auto';au.src=u;au.load()}
function auGotuj(q){const teraz=()=>S?.qId===q.id&&S.phase==='question',prosto=()=>{if(window.ZQ_CAST||q.preAV!==q.audioId)auUst(img(q.audioId));tvPreload()};
  const k=S.phase==='question'?window.ZQ_KAW?.przyg(q,img):kaw(q);if(!k){if(teraz())prosto();return}
  au.removeAttribute('src');k.gotF.then(f=>{if(f&&teraz()&&kaw(q)===k&&au.paused)auUst(f.u)}).catch(()=>{if(teraz())prosto()});k.gotA.then(()=>{if(S?.qId===q.id)tvPreload()}).catch(()=>{if(teraz())tvPreload()})}
let clip=null; // fragment, który właśnie gra i jest pilnowany, żeby skończył się o czasie
// Koniec pilnowania. Musi iść przed teledyskiem: ten sam element gra dalej od innego miejsca i pilnowanie zatrzymałoby go od razu.
function clipOff(){const c=clip;clip=null;if(!c)return null;cancelAnimationFrame(c.raf);clearTimeout(c.t);clearInterval(c.fade);c.el.onplaying=null;if(c.ans||S?.phase!=='answer')c.disc?.classList.remove('spin');return c.el}
function clipFade(c){cancelAnimationFrame(c.raf);clearTimeout(c.t);if(c.fade)return;let k=0;c.fade=setInterval(()=>{c.el.volume=Math.max(0,1-(k+=.25));if(k>=1){clipOff();c.el.pause();c.el.volume=1}},30)}
function clipStop(){if(clip?.on)clipFade(clip);else clipOff()?.pause()}
function playClip(start,dur,el){
  el=el||clipEl();revStop();const old=clipOff(),v=$('#qimg');if(old&&old!==el){old.pause();old.volume=1}
  if(el!==au)au.pause();else if(!au.getAttribute('src')){const cq=qOf(S?.qId);if(cq?.audioId)au.src=img(cq.audioId)}
  const from=+start||0,end=from+dur,c=clip={el,disc:v,ans:S?.phase==='answer',on:false,raf:0,t:0,fade:0},mine=()=>clip===c;let began=false;
  const watch=()=>{if(!mine())return;if(el.currentTime>=end-.1){clipFade(c);return}c.raf=requestAnimationFrame(watch)};
  const playNow=()=>{if(began||!mine())return;began=true;
    el.onplaying=()=>{el.onplaying=null;if(!mine())return;c.on=true;v?.classList.add('spin');c.raf=requestAnimationFrame(watch);c.t=setTimeout(()=>{if(mine())clipFade(c)},dur*1000+5000)};
    const p=el.play();if(p&&p.catch)p.catch(e=>console.error(e))};
  const go=()=>{if(!mine())return;el.muted=false;el.volume=1;
    if(Math.abs(el.currentTime-from)>.05){el.addEventListener('seeked',playNow,{once:true});setTimeout(playNow,2500);try{el.currentTime=from}catch{playNow()}}else playNow()};
  if(el.readyState>=1)go();else el.addEventListener('loadedmetadata',go,{once:true});
}
let seenV=null,vRaf=0;
function tvVidInit(q){
  const v=$('#qvid');if(!v)return;seenV=null;cancelAnimationFrame(vRaf);
  v.src=img(q.videoId);v.addEventListener('loadedmetadata',()=>{try{v.currentTime=q.videoStart||0}catch{}},{once:true});
}
function tvVidPlay(){
  const q=qOf(S.qId),v=$('#qvid');if(!q?.videoId||!v||S.phase!=='question')return;
  if(!S.vplay||S.vplay===seenV)return;seenV=S.vplay;
  $('#whatnext').hidden=true;cancelAnimationFrame(vRaf);
  try{v.currentTime=q.videoStart||0}catch{}
  const p=v.play();if(p&&p.catch)p.catch(e=>console.error(e));
  const stop=q.videoStop||0;
  const watch=()=>{if(v.currentTime>=stop){v.pause();try{v.currentTime=stop}catch{};$('#whatnext').hidden=false;sfx.bad();return}vRaf=requestAnimationFrame(watch)};
  if(stop)vRaf=requestAnimationFrame(watch);
}
// płyta się kręci, a z kawałka piosenki nic nie słychać (TV go nie umie zagrać): od razu leci cała piosenka prosto z adresu
function pilnuj(q,id,d){const c=clip,t0=Date.now();let on=0;const t=setInterval(()=>{if(clip!==c||seenPlay!==id||S?.qId!==q.id||S.phase!=='question')return clearInterval(t);
  const B=au.webkitAudioDecodedByteCount,licznik=bgA.webkitAudioDecodedByteCount>0;if(c.on&&!on)on=Date.now();
  if(!au.error&&!(on&&licznik&&B===0&&Date.now()-on>450)&&!(!on&&Date.now()-t0>2500)){if(on&&(B>0||Date.now()-on>1500))clearInterval(t);return}
  clearInterval(t);window.ZQ_KAW?.zly(q);clipOff();auUst(img(q.audioId));playClip(q.audioStart,d,au)},150)}
function tvPlay(){
  tvVidPlay();
  const q=qOf(S.qId);if(!q?.audioId||S.phase!=='question')return;
  const pl=S.play;if(!pl||pl.id===seenPlay)return;seenPlay=pl.id;
  const inna=innaDroga(q);if(q.audioRev)playRev(q,MZ(q)[Math.min(pl.step,MUSMAX)][0],inna);else{const d=MZ(q)[Math.min(pl.step,MUSMAX)][0],k=kaw(q);let raz=false;
    const graj=()=>{if(raz||seenPlay!==pl.id||S?.qId!==q.id||S.phase!=='question')return;raz=true;const f=kaw(q)?.F,el=()=>{if(seenPlay!==pl.id||S?.qId!==q.id||S.phase!=='question')return;auUst(f.u);playClip(f.t,d,au);pilnuj(q,pl.id,d)};if(f&&inna)playMix(f,q,d).then(ok=>ok||el());else if(f)el();else{window.ZQ_KAW?.teraz(q);if(au.dataset.u!==img(q.audioId))au.removeAttribute('src');tvPreload();playClip(q.audioStart,d)}};
    if(k&&!k.F){k.gotF.then(graj,graj);setTimeout(graj,1200)}else graj()}
}
// od 7 osób wyniki stoją w dwóch kolumnach
const two=L=>L.length>6?` two" style="--n:${Math.ceil(L.length/2)}`:'';
let tvT={k:null,t:0,len:0,last:-1};
const DRAW_S=60;let drawS={q:null,st:[]};
function drawSeg(cv,s,from){const x=cv.getContext('2d'),W=cv.width,H=cv.height;x.lineCap='round';x.lineJoin='round';x.strokeStyle=s.c||'#111';x.lineWidth=(s.w||6)*W/1000;x.beginPath();const p=s.p;for(let i=from;i<p.length;i++){const X=p[i][0]*W/1000,Y=p[i][1]*H/1000;if(i===from)x.moveTo(X,Y);else x.lineTo(X,Y)}if(p.length-from===1)x.lineTo(p[from][0]*W/1000+.1,p[from][1]*H/1000);x.stroke()}
function drawAll(){const cv=$('#dcv');if(!cv)return;if(!drawS.st.length&&!cv.dataset.d)return;cv.dataset.d=1;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);for(const s of drawS.st)drawSeg(cv,s,0)}
let bombT={id:null,t:0,dur:0,boom:false,next:0};
function bombRun(B){if(bombT.id!==B.id){bombT={id:B.id,t:Date.now(),dur:B.dur*1000,boom:false,next:0}}}
setInterval(()=>{if(mode!=='tv'||!bombT.id||bombT.boom||S?.bomb?.id!==bombT.id||S.phase!=='question')return;const el=Date.now()-bombT.t;
  if(el>=bombT.dur||S.bomb.boom){bombT.boom=true;sfx.bboom();const g=$('#gbox');if(g)g.dataset.k='';tvGame();document.body.classList.add('bombFlash');setTimeout(()=>document.body.classList.remove('bombFlash'),700);return}
  if(Date.now()>=bombT.next){sfx.btick();bombT.next=Date.now()+Math.max(150,1000*(1-el/bombT.dur)+100)}},60);
// Galeria: tyle kolumn, żeby zdjęcia były jak największe
function galFit(n,asp,W,H,gap,cap){let b={w:0,c:1};for(let c=1;c<=n;c++){const r=Math.ceil(n/c),w=Math.min((W-gap*(c-1))/c,((H-gap*(r-1))/r-cap)*asp);if(w>b.w)b={w,c}}return b}
let tylSeen='',gpN=0;
// Szpieg na TV: kod i lista gotowych, potem pytania. Miejsce i szpieg pojawiają się dopiero po zakończeniu rundy.
let spySeenK='';
function spyTv(T,ask,q){const IN=spyIn(S),nm=(id,x='')=>`<b style="color:${esc(pl(id)?.color)}">${esc(pl(id)?.name)}</b>${x}`,card=(id,t)=>`<div class="dcard" style="--c:${esc(pl(id)?.color)}">${bigAV(pl(id))}<b>${esc(pl(id)?.name)}</b><small>${t}</small></div>`;
  if(!ask){const W=T.end==='acc'?S.last==='ok'?`Szpiega złapał gracz ${nm(S.current)}`:`Pudło! ${nm(S.current)} wskazuje: ${nm(T.acc?.to)}`:T.end==='loc'?S.last==='ok'?'Szpieg odgadł miejsce':'Szpieg nie odgadł miejsca':'Nikt nie złapał szpiega';
    return{html:`<div class="spyR"><div class="spyF">${faceHTML(pl(T.spy),'','<i class="fcSt">SZPIEG</i>')}<b style="color:${esc(pl(T.spy)?.color)}">${esc(pl(T.spy)?.name)}</b></div><div class="spyL"><small>Miejsce</small><b style="font-size:${Math.min(11,80/Math.max(1,txtW(String(q?.answer||'')))).toFixed(1)}vh">${esc(q?.answer||'')}</b><span>${W}</span></div></div>`}}
  const sg=[T.run,T.st,T.n,T.ask?.t,T.acc?.p,T.acc?.to,T.loc].join();if(spySeenK!==sg){if(T.acc?.to)sfx.drum(1);else if(T.loc||T.acc)sfx.stamp();else if(spySeenK)sfx.whoosh();spySeenK=sg}
  if(W4()&&(!T.st||T.st==='deal')){const d=T.st==='deal';return{html:fon4(d?'Kim jesteś?':'Telefony w dłoń!',d?'Zeskanuj kod, kliknij swoje imię i przytrzymaj kartę. Nikomu nie pokazuj!':'Zaraz każdy dostanie to samo miejsce. Tylko jedna osoba będzie szpiegiem.',IN),cnt:d?`${IN.filter(p=>T.seen[p.id]).length} z ${IN.length} gotowe`:' '}}
  if(!T.st||T.st==='deal'){const d=T.st==='deal';return{html:`<div class="vote spyD"><div class="qr" id="vqr"></div><div class="vinfo"><b>${d?'Kim jesteś?':'Weźcie telefony do ręki!'}</b><span>${d?'Zeskanuj kod, kliknij swoje imię<br>i przytrzymaj kartę. Nikomu nie pokazuj!':'Zaraz każdy dostanie to samo miejsce.<br>Tylko jedna osoba będzie szpiegiem.'}</span>${d?`<div class="vcnt" id="tgCnt"></div><div class="tgWho">${IN.map(p=>`<span data-tgp="${esc(p.id)}">${AV(p,'s')}</span>`).join('')}</div>`:''}</div></div>`,cnt:d?`${IN.filter(p=>T.seen[p.id]).length} / ${IN.length} gotowe`:''}}
  if(T.acc&&!T.acc.p)return{html:`<div class="gmsg">Ktoś chyba wie, kto jest szpiegiem…</div>${faceRow(IN,()=>'hop')}`};
  if(T.acc&&!T.acc.to)return{html:`<div class="gmsg">${nm(T.acc.p)} wskazuje szpiega…</div>${faceRow(IN.filter(p=>p.id!==T.acc.p),()=>'hop')}`};
  if(T.acc)return{html:`<div class="duel tele">${card(T.acc.p,'oskarża')}<div class="vs"><div class="spyX">👉</div><small>Trafi: +${SPY_P} pkt<br>Pudło: −${SPY_P} pkt</small></div>${card(T.acc.to,'szpieg?')}</div>`};
  if(T.loc)return{html:`<div class="spyS"><img class="spyIm" src="fx/szpieg.svg" alt=""><div class="gmsg">Szpieg się ujawnia<br>i zgaduje miejsce!</div><div class="gmsg small">Trafi: +${SPY_L} pkt. Pudło: −${SPY_L} pkt.</div></div>`};
  const p=pl(T.ask?.p),t=T.ask?.t||'';
  return{html:`<div class="spyG"><div class="spyF">${faceHTML(p)}<b style="color:${esc(p?.color)}">${esc(p?.name)}</b></div><div class="spyP" style="font-size:${t.length>44?5.6:t.length>28?6.6:7.6}vh">${esc(t)}</div></div><div class="spyW">${IN.map(x=>`<span class="${x.id===p?.id?'on':''}">${AV(x,'s')}</span>`).join('')}</div>`}}
function tgTv(k,q,g){const T=S.tg||{},ask=S.phase==='question',vh=innerHeight/100,cur=pl(S.current);
  if(k==='tylem'){const W=qLines(q);
    if(!ask)return{html:`<div class="tylR">${W.map((t,i)=>`<div class="${T.ok?.includes(i)?'ok':'no'}" style="animation-delay:${(.2+i*.25).toFixed(2)}s"><i>${T.ok?.includes(i)?'✓':'✗'}</i>${esc(t)}</div>`).join('')}</div>`};
    if(!T.run)return{html:`<div class="tylS">${bigAV(cur)}<div class="gmsg"><b style="color:${esc(cur?.color)}">${esc(cur?.name)}</b><br>siada tyłem do telewizora!</div><div class="gmsg small">${TYL_S} sekund, ${W.length} ${W.length===1?'hasło':W.length<5?'hasła':'haseł'}. Każde to 1 punkt.</div></div>`};
    const w=W[T.ord[0]]||'',lw=Math.max(...w.split(/\s+/).map(x=>x.length),1),fs=Math.min(17,118/(.74*lw),w.length>17?12:17),sg=T.run+T.ok.length;
    if(tylSeen!==sg){if(tylSeen.startsWith(T.run)&&T.ok.length)sfx.ok();else sfx.whoosh();tylSeen=sg}
    return{html:`<div class="tyl"><div class="tylW" style="font-size:${fs.toFixed(1)}vh">${esc(w)}</div><div class="tylT"><div class="timer" id="tvTimer"></div><div class="tylD">${W.map((_,i)=>`<i class="${i<T.ok.length?'ok':''}">${i<T.ok.length?'✓':''}</i>`).join('')}</div></div></div>`,run:T.run}}
  if(k==='tele'){if(!T.b)return{html:`<div class="gmsg">${W4()?`<b style="color:${esc(cur?.color)}">${esc(cur?.name)}</b>`:esc(cur?.name)} wybiera, z kim ma telepatię…</div>${W4()?pairRow():''}`};
    const B=pl(T.b),card=p=>`<div class="dcard" data-tgp="${esc(p?.id)}" style="--c:${esc(p?.color)}">${bigAV(p)}<b>${esc(p?.name)}</b><small class="t0">myśli…</small><small class="t1">✓ gotowe</small></div>`;
    if(ask)return{html:`<div class="duel tele">${card(cur)}<div class="vs"><div class="qr" id="vqr"></div><small>Wpiszcie po ${TELE_N} słów.<br>Bez podglądania!</small></div>${card(B)}</div>`,cnt:' '};
    const A=T.words?.[S.current],C=T.words?.[T.b],n=tgHits(T),end=`<div class="gmsg teleN"${A&&C&&T.n==null?` style="animation-delay:${(.4+TELE_N*.5).toFixed(1)}s"`:''}>${n?`Wspólne słowa: <b>${n}</b>`:'Zero wspólnych. Gadajcie ze sobą częściej!'}</div>`;if(!A||!C||T.n!=null)return{html:end};
    const u=new Set(T.m.filter(x=>x>=0)),rest=C.map((_,j)=>j).filter(j=>!u.has(j)),R=A.map((w,i)=>T.m[i]>=0?[w,C[T.m[i]],1]:null).filter(Boolean).concat(A.map((w,i)=>T.m[i]>=0?null:w).filter(w=>w!=null).map((w,i)=>[w,C[rest[i]]??'',0]));
    return{html:`<div class="teleR"><div class="tH" style="--c:${esc(cur?.color)}">${esc(cur?.name)}</div><div></div><div class="tH" style="--c:${esc(B?.color)}">${esc(B?.name)}</div>${R.map(([x,y,ok],i)=>{const d=`style="animation-delay:${(.3+i*.5).toFixed(1)}s"`,c=ok?'hit':'';const z=w=>`<div class="tW ${c}" ${d}><span style="font-size:${Math.max(2.45,Math.min(4.2,98/Math.max(1,w.length))).toFixed(2)}vh">${esc(w||'…')}</span></div>`;return `${z(x)}<i class="${c}" ${d}>${ok?'=':'≠'}</i>${z(y)}`}).join('')}</div>${end}`}}
  if(k==='szp')return spyTv(T,ask,q);
  if(k==='gp'){const W=qLines(q),B=pl(T.b),card=(p,t)=>`<div class="dcard" style="--c:${esc(p?.color)}">${bigAV(p)}<b>${esc(p?.name)}</b><small>${t}</small></div>`;
    if(!ask)return{html:`<div class="tylR${W.length>4?' sm':''}">${W.map((t,i)=>`<div class="${T.ok?.includes(i)?'ok':'no'}" style="animation-delay:${(.2+i*.2).toFixed(2)}s"><i>${T.ok?.includes(i)?'✓':'✗'}</i>${esc(t)}</div>`).join('')}</div>`};
    if(!T.b)return{html:`<div class="gmsg"><b style="color:${esc(cur?.color)}">${esc(cur?.name)}</b> wybiera, kto zgaduje…</div>${W3()?pairRow():''}`};
    if(!T.run)return{html:`<div class="duel tele">${card(cur,'opisuje')}<div class="vs">${T.show?'<div class="gpB">P</div>':`<div class="qr" id="vqr"></div>`}<small>${T.show?`${esc(B?.name)} siada<br>tyłem do TV!`:`Kod skanuje tylko<br>${esc(cur?.name)}`}</small></div>${card(B,'zgaduje')}</div>`};
    const done=T.ok.length+T.bad.length,sg=T.run+done,dots=`<div class="tylD">${W.map((_,i)=>`<i class="${i<T.ok.length?'ok':i<done?'no':''}">${i<T.ok.length?'✓':i<done?'✗':''}</i>`).join('')}</div>`,tm='<div class="timer" id="tvTimer"></div>';
    if(tylSeen!==sg){if(tylSeen.startsWith(T.run)&&done)T.ok.length>gpN?sfx.ok():sfx.bad();else sfx.whoosh();tylSeen=sg;gpN=T.ok.length}
    if(T.show){const w=W[T.ord[0]]||'';return{html:`<div class="tyl"><div class="tylW" style="font-size:${Math.min(17,118/(.74*Math.max(w.length,1))).toFixed(1)}vh">${esc(w)}</div><div class="tylT">${tm}${dots}</div></div>`,run:T.run}}
    return{html:`<div class="duel tele gpR">${card(cur,'opisuje')}<div class="vs">${tm}${dots}</div>${card(B,'zgaduje')}</div>`,run:T.run}}
  // miny i rysunki
  const mi=k==='mina',asp=mi?.8:16/9,im=shots.q===S.qId?shots.im:{},gap=1.6*vh;
  const tile=(id,i,w,o={})=>{const p=pl(id),nm=o.name?esc(p?.name):'';return `<div class="gT ${o.cls||''}" style="--c:${esc(p?.color)};width:${w.toFixed(0)}px;animation-delay:${(i*.09).toFixed(2)}s">${o.num?`<em>${o.num}</em>`:''}${im[id]?`<img src="${im[id]}" alt="" style="height:${(w/asp).toFixed(0)}px">`:`<div class="gW" style="height:${(w/asp).toFixed(0)}px">⏳</div>`}${nm||o.v!=null?`<b>${nm}${o.v!=null&&!(o.sm&&!o.v)?` <span>${o.sm?o.v:o.v+' '+(o.v===1?'głos':o.v%10>1&&o.v%10<5&&(o.v<10||o.v>20)?'głosy':'głosów')}</span>`:''}</b>`:''}</div>`};
  if(W4()&&ask&&T.st!=='vote')return{html:fon4(mi?'Zróbcie taką minę!':'Wszyscy rysują!',mi?'Zeskanuj kod, zrób selfie z tą miną i wyślij.':'Zeskanuj kod. Masz 30 sekund na rysunek.',S.players),cnt:`${Object.keys(T.sent||{}).length} z ${S.players.length} gotowe`};
  if(ask&&T.st!=='vote')return{html:`<div class="vote"><div class="qr" id="vqr"></div><div class="vinfo"><b>${mi?'Zróbcie taką minę!':'Wszyscy rysują!'}</b><span>Zeskanuj kod telefonem.<br>${mi?'Zrób selfie z tą miną i wyślij.':'Masz 30 sekund na rysunek.'}</span><div class="vcnt" id="tgCnt"></div><div class="tgWho">${S.players.map(p=>`<span data-tgp="${esc(p.id)}">${AV(p,'s')}</span>`).join('')}</div></div></div>`,cnt:`${Object.keys(T.sent||{}).length} / ${S.players.length} gotowe`};
  const bh=g.getBoundingClientRect().height,H=Math.min(bh>20*vh?bh:54*vh,66*vh);
  if(ask){const n=T.ord.length,f=galFit(n,asp,Math.min(innerWidth*.72,128*vh),H,gap,mi?5*vh:0);
    return{html:`<div class="galV"><div class="gal" style="gap:${gap.toFixed(0)}px;grid-template-columns:repeat(${f.c},auto)">${T.ord.map((id,i)=>tile(id,i,f.w,{num:i+1,name:mi})).join('')}</div><div class="galI"><div class="qr" id="vqr"></div><b>Głosujcie telefonami!</b><div class="vcnt" id="tgCnt"></div></div></div>`,cnt:`${Object.keys(T.votes||{}).length} / ${S.players.length+1} głosów`}}
  const win=(T.win||[]).filter(id=>pl(id)),c={};for(const t of Object.values(T.votes||{}))c[t]=(c[t]||0)+1;const v=id=>T.votes&&T.st==='vote'?c[id]||0:null,O=(T.ord||Object.keys(T.sent||{})).filter(id=>!win.includes(id)).sort((a,b)=>(c[b]||0)-(c[a]||0)),W=Math.min(innerWidth*.9,160*vh);
  if(!win.some(id=>im[id]))return{html:`<div class="gmsg">🏆 ${win.map(id=>`<b style="color:${esc(pl(id).color)}">${esc(pl(id).name)}</b>`).join(' i ')}</div>`};
  const hw=O.length?W*(win.length>1?.62:.48):W,hf=galFit(win.length,asp,hw,H-2*vh,gap,6*vh),of=O.length?galFit(O.length,asp,W-Math.min(hw,hf.w*Math.min(hf.c,win.length)+gap*(hf.c-1))-5*vh,H,gap*.8,4.4*vh):null;
  return{html:`<div class="galV"><div class="gal" style="gap:${gap.toFixed(0)}px;grid-template-columns:repeat(${hf.c},auto)">${win.map((id,i)=>tile(id,i,hf.w,{name:1,v:v(id),cls:'win'})).join('')}</div>${of?`<div class="gal rest" style="gap:${(gap*.8).toFixed(0)}px;grid-template-columns:repeat(${of.c},auto)">${O.map((id,i)=>tile(id,i+2,Math.min(of.w,hf.w*.7),{name:1,sm:1,v:v(id)})).join('')}</div>`:''}</div>`}}
// Podpisy pinezek na mapie: każdy szuka wolnego miejsca wokół swojej kropki, dalsze dostają kreskę
const PFS=40;
function pinLabels(L,gx,gy){const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3],box=(x,y,w,h)=>[x-w/2,y-h/2,x+w/2,y+h/2];
  const T=[box(gx,gy,70,70),...L.filter(Boolean).map(l=>box(l[0],l[1],44,44))],out=[];
  L.forEach((l,i)=>{if(!l)return;const [x,y,t]=l,w=txtW(t)*PFS+18,h=PFS+8;let b=null;
    for(const d of [0,46,92,140,190]){for(const [ux,uy] of [[0,-1],[0,1],[1,0],[-1,0],[.8,-.8],[-.8,-.8],[.8,.8],[-.8,.8]]){const cx=x+ux*(28+d+(ux?w/2:0)),cy=y+uy*(28+d+h/2),q=box(cx,cy,w,h);if(q[0]<-6||q[1]<-6||q[2]>1006||q[3]>960||T.some(z=>hit(q,z)))continue;b={x:cx,y:cy,far:d>0,q};break}if(b)break}
    b||={x,y:y-28-h/2,q:box(x,y-28-h/2,w,h)};T.push(b.q);out[i]=b});return out}
const pinSVG=(p,x,y,gx,gy,i,l)=>`<g class="pinA" style="animation-delay:${(.3+i*.35).toFixed(2)}s"><line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${gx.toFixed(0)}" y2="${gy.toFixed(0)}" stroke="${esc(p.color)}" stroke-width="4" stroke-dasharray="10 8" opacity=".7"/>${l.far?`<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${l.x.toFixed(0)}" y2="${l.y.toFixed(0)}" stroke="#fff" stroke-width="3" opacity=".75"/>`:''}<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="17" fill="${esc(p.color)}" stroke="#fff" stroke-width="5"/><text x="${l.x.toFixed(0)}" y="${l.y.toFixed(0)}" text-anchor="middle" dominant-baseline="central" font-family="Montserrat" font-weight="900" font-size="${PFS}" fill="#fff" stroke="#1a0709" stroke-width="10" stroke-linejoin="round" paint-order="stroke">${esc(p.name)}</text></g>`;
// Ekran jednej z czterech kategorii z cztery.js. Wynik zależy tylko od stanu, a kolejne kroki (werble, odkrycie) TV odgrywa sam.
let c4Tm=[];
function c4Tv(k,q){
  const w=document.querySelector('.tv .qWrap'),M=window.ZQ_C4;if(!w||!M||!q?.items&&!isG5(k))return;
  let b=w.querySelector('.c4B');if(!b){w.classList.add('c4W');w.removeAttribute('style');[...w.children].slice(1).forEach(x=>x.remove());b=document.createElement('div');b.className='c4B';w.append(b)}
  if(isG5(k))return g5Tv(b,k,q,S.tg||{},S.phase==='answer');
  const {u,...T}={...c4Def(k),...(S.tg||{})},A=S.phase==='answer',res=A?S.last==='ok'?'ok':'bad':'',L=q.items;let t,Q=q;
  if(k==='ank'){const p=pl(T.turn);Q={...q,board:L};t={open:T.open,x:T.x,end:!!T.end,face:p?faceHTML(p):'',name:p?.name||'',got:Object.entries(T.got).map(([id,v])=>[pl(id)?.name||'',v]).sort((a,b)=>b[1]-a[1])}}
  else if(k==='znik')t={ph:A?'show':T.ph,first:T.first||[],ord:T.ord||[],gone:T.gone,ok:res==='ok',run:T.run};
  else if(k==='wiem')t={k:T.k,open:T.open,g:T.g,res:T.res,pot:T.pot,had:T.had||0,loss:T.loss,mul:c4Mul()};
  else{Q={...q,hints:L};t={h:T.h,res,loss:T.loss}}
  const key=JSON.stringify([t,A&&L]);if(b.dataset.k===key)return;const o=b.__t;b.dataset.k=key;b.__t=t;
  c4Tm.forEach(clearTimeout);c4Tm=[];M.sfx=sfx;
  const at=(ms,f)=>c4Tm.push(setTimeout(()=>b.isConnected&&f(),ms)),show=x=>M.show(b,k,Q,x);
  if(k==='wiem'&&o&&!o.g&&t.g&&t.k===o.k){const auto=t.res==='take';show({...o,g:t.g});sfx.tick();sfx.drum(.8);
    at(950,()=>{show(auto?{...t,res:'ok'}:t);if(t.res!=='bad')sfx.ok()});if(auto)at(2200,()=>{show(t);sfx.whoosh()});return}
  show(t);if(!o)return;
  if(k==='ank'){if(t.open.length>o.open.length)sfx.ok();else if(t.x>o.x)sfx.bad();if(t.end&&!o.end)at(t.x>o.x||t.open.length>o.open.length?1300:0,()=>t.got.length?sfx.win():sfx.whoosh())}
  else if(k==='nitka'&&t.h>o.h)sfx.stamp();
  else if(k!=='znik'||t.ph!==o.ph)sfx.whoosh();
}
// „Gdzie to masz?”: postać i warstwy trafiają na kartę graficzną już przy opisie (grzej), a złote miejsce wczytuje się przy pinezkach
const ciaImg=cel=>{miejsca().then(()=>{const M=window.ZQ_M3[cel];if(M)return window.ZQ_3D.wczesniej(M.w,cel)}).catch(()=>{});window.ZQ_CIALO3.grzej()};
// zdjęcia do wejścia kategorii (rentgen w wejscia.js), gdy taka kategoria jest w menu
let skanP=0;const skanImg=()=>{if(skanP)return;skanP=1;for(const n of ['sp','st','kp','kt']){const i=new Image();i.src=`cialo/3d/we_${n}.webp`;i.decode?.().catch(()=>{})}};
// Gry z gry4.js i gry6.js. Hasło malarza, cel skali, państwo, dobra kolejność, miny i cel stopera trafiają na stronę TV dopiero przy odkryciu.
let g5R={k:null,t:0},stoR=null;
// Stoper: zegar tyka nierówno, żeby mylić
function stoTick(run,ms){stoR=run;setTimeout(()=>{if(stoR!==run||S?.phase!=='question'||S.tg?.run!==run||Date.now()-g5R.t>12e4)return;sfx.tick();stoTick(run,420+Math.random()*950)},ms)}
function g5Tv(b,k,q,T,A){
  const M=window.ZQ_C4,key=JSON.stringify([T,A,S.current,S.spyOut,q.card,Object.values(PICS).map(x=>x.length)]);if(b.dataset.k===key)return;
  if(k==='globus'&&!window.ZQ_SWIAT)swiat().then(()=>{b.dataset.k='';if(b.isConnected)tvGame()}).catch(()=>setTimeout(()=>{if(b.isConnected){b.dataset.k='';tvGame()}},3500));
  if(k==='dom'||k==='buzia'){const D=G8M[k];window.ZQ_PIN.grzej(k);if(k==='buzia'&&(q.pre||q.cel))window.ZQ_BUZ.maska(q.pre||q.cel).catch(()=>{});if(A&&!D.M()){D.mam().then(()=>b.isConnected&&tvGame()).catch(()=>setTimeout(()=>b.isConnected&&tvGame(),3500));return}D.mam().catch(()=>{})}
  if(k==='cialo'){ciaImg(q.pre||q.cel);if(A&&!window.ZQ_M3){miejsca().then(()=>b.isConnected&&tvGame()).catch(()=>setTimeout(()=>b.isConnected&&tvGame(),3500));return}}
  const P=L=>L.map(p=>({id:p.id,name:p.name,color:p.color,face:faceHTML(p)})),o=b.__t;let t;
  if(k==='malarz')t={ph:A?'show':T.st||'wait',pl:P(S.players.filter(p=>T.st?T.ord.includes(p.id):!(S.spyOut||[]).includes(p.id))),seen:Object.keys(T.seen||{}),lines:(T.lines||[]).map(l=>({c:malInk(pl(l.p)?.color),p:l.d})),turn:T.st==='draw'?malTurn(T):null,n:Math.min(T.all||0,(T.i||0)+1),all:T.all,voted:Object.keys(T.votes||{}),got:T.got,pts:T.pts,hit:T.hit,...(A?{fake:T.spy,word:q.loc}:{})};
  else if(k==='skala')t={ph:A?'show':T.ph||'clue',pl:P(S.players),who:T.who||S.current,sent:Object.keys(T.pos||{}),pos:A?T.pos:{},win:T.win||[],near:T.near,...(A?{tgt:q.tgt}:{})};
  else if(k==='tabu'){if(T.run&&g5R.k!==T.run)g5R={k:T.run,t:Date.now()};t={ph:A?'end':T.run?'run':T.b?'wait':'pick',ban:!A&&!T.b&&pairOut()?.name||'',pl:P([pl(S.current),pl(T.b)].filter(Boolean)),ok:(T.ok||[]).length,all:q.n,card:q.card,i:T.n||0,was:T.was,len:GP_S,t0:g5R.t,log:T.log||[]}}
  else if(k==='kolej'){if(q.tiles?.length!==5)return;t={ph:A?'show':'ask',put:T.put||[],val:q.val,right:q.ord,bad:T.bad,d:T.d}}
  else if(k==='stoper'){if(T.ph==='run'&&g5R.k!==T.run){g5R={k:T.run,t:Date.now()-(q.age||0)};if(!A)stoTick(T.run,Math.max(500,3600-(q.age||0)))}t={ph:A?'show':T.ph==='run'?'run':'wait',pl:P(S.players),sent:Object.keys((T.ph?T.sent:T.rd)||{}),t0:g5R.t,...(A?{sec:q.sec,res:T.res||[]}:{})}}
  else if(isG8(k)){if(T.ph==='work'&&g5R.k!==T.run)g5R={k:T.run,t:Date.now()-(q.age||0)};if(A&&!G8M[k].M()[q.cel])return;
    t={ph:A?'show':T.ph||'wait',pl:P(S.players),sent:Object.keys((T.ph?T.pins:T.rd)||{}),t0:g5R.t,len:q.len,P:T.ph==='pins'||A?Object.entries(T.pins||{}).filter(([id])=>pl(id)).map(([id,p])=>({id,...p,kol:pl(id).color})):[],...(A?{cel:q.cel,nazwa:q.nazwa||'',note:q.note||'',R:T.res||[]}:{})}}
  // cztery zdjęcia: najpierw widać, co wybrał gracz, a po chwili, które było dobre
  else if(k==='podaj'){if(q.op?.length!==4)return;const wy=A?S.optPick??null:null,cz=A&&wy!=null&&o?.ph==='q'&&!b.__pod;if(!A)b.__pod=0;t={ph:A&&!cz?'show':'q',op:q.op.map(img),wy,...(A&&!cz?{ok:q.ok,nz:q.nz||[],note:q.note||''}:{})}}
  else if(k==='pole'){if(q.tiles?.length!==9)return;const w=pl(S.current)||{};t={who:{name:w.name||'',face:faceHTML(w)},open:T.open||{},pot:T.pot||0,loss:T.loss,mul:c4Mul(),res:A?T.res:'',map:q.map}}
  else if(k==='gluchy'){const r=T.run+'|'+T.i;if(T.ph==='work'&&g5R.k!==r)g5R={k:r,t:Date.now()-(q.age||0)};const O=T.ph?T.ord.map(pl).filter(Boolean):S.players;
    t=T.ph==='show'?{ph:'show',n:T.n,pl:P(O),no:T.no+1,all:T.ord.length,word:q.word||'',open:T.open,L:(q.L||[]).map(l=>l.k==='d'?{k:'d',by:l.by,l:window.ZQ_RYS.dec(l.d)}:l),res:T.R?.[T.no]==null?'':T.R[T.no]?'ok':'bad'}:{ph:T.ph||'wait',st:T.i||0,n:T.n||(S.players.length>3?4:2),pl:P(O),sent:Object.keys((T.ph?T.sent:T.rd)||{}),t0:g5R.t,len:q.len}}
  else if(k==='zkola'){if(!q.L)return;T={...c4Def(k),...T};const w=pl(T.turn)||{};t={ph:A?'end':T.ph,who:{name:w.name||'',face:faceHTML(w)},ang:T.ang,f:T.f,pot:T.pot,used:T.used,bad:T.bad,L:q.L,k:q.k,msg:T.msg,gain:T.gain,out:T.out}}
  else if(k==='czarna'){T={...c4Def(k),...T};const w=pl(T.win);t={ph:A?'end':'ask',n:T.n,last:T.last,log:T.log,hints:q.hints||[],pts:czaP(T),...(A?{sol:q.sol||'',who:w?{name:w.name,face:faceHTML(w)}:null}:{})}}
  else t={ph:A?'show':'ask',pl:P(S.players),sent:Object.keys(T.pins||{}),v0:{lon:15,lat:28},...(A?{kraj:q.kraj,res:T.res||[]}:{})};
  b.dataset.k=key;b.__t=t;c4Tm.forEach(clearTimeout);c4Tm=[];M.sfx=sfx;M.qr=qrSVG;const at=(ms,f)=>c4Tm.push(setTimeout(()=>b.isConnected&&f(),ms));
  M.show(b,{dom:'dom3',buzia:'buzia3',podaj:'foto4'}[k]||k,q,t);if(!o)return;
  if(k==='podaj'){if(t.ph==='q'&&t.wy!=null){sfx.tick();at(1000,()=>{b.__pod=1;b.dataset.k='';tvGame()})}else if(t.ph!==o.ph)A?S.last==='ok'?sfx.win():sfx.bad():sfx.whoosh();return}
  if(k==='pole'){if(t.res){if(!o.res)t.res==='boom'?sfx.bad():sfx.win()}else if(Object.keys(t.open).length>Object.keys(o.open).length)sfx.ok();else sfx.whoosh();return}
  if(k==='stoper'&&A&&o.ph!=='show'){sfx.whoosh();t.res.forEach((_,i)=>at(500+i*450,()=>i===t.res.length-1?sfx.win():sfx.tick()));return}
  if(k==='zkola'){
    if(t.ph==='run'){if(t.ang===o.ang)return;sfx.whoosh();let x=0,s=70;while(x<3700){at(x,()=>sfx.tick());x+=s;s*=1.115}return}
    if(t.ph==='end')return o.ph==='end'?0:sfx.win();
    if(o.ph==='run')return t.msg[1]==='z'?sfx.bad():sfx.ok();
    if(t.used.length>o.used.length)return t.bad.length>o.bad.length?sfx.bad():sfx.ok();
    if(t.gain<0&&!o.gain)return sfx.bad();if(t.ph!==o.ph)sfx.whoosh();return}
  if(isG8(k)){if(t.ph===o.ph){if(t.sent.length>o.sent.length)sfx.tick();return}
    if(t.ph==='pins'){const s=(k==='cialo'?window.ZQ_CIALO3:window.ZQ_PIN).krok(t.P.length)*1000;t.P.forEach((_,i)=>at(500+i*s,()=>sfx.tick()))}else{sfx.whoosh();if(A)at(1500,()=>t.R.some(r=>r.ok)?sfx.win():t.R.some(r=>r.w)?sfx.ok():sfx.bad())}return}
  if(k==='czarna'){if(t.ph!==o.ph||t.hints.length!==o.hints.length)sfx.whoosh();else if(t.n>o.n)t.last==='t'?sfx.ok():t.last==='n'?sfx.tick():sfx.whoosh();return}
  if(k==='gluchy'&&t.ph==='show'){if(t.res&&!o.res)t.res==='ok'?sfx.win():sfx.bad();else if(t.open!==o.open||t.no!==o.no||t.ph!==o.ph)sfx.whoosh();return}
  if(A&&o.ph!=='show'&&o.ph!=='end'){if(k==='malarz')at(500,()=>sfx.win());else if(k==='skala'){sfx.drum(1);at(1700,()=>sfx.win())}else if(k==='tabu')t.ok?sfx.win():sfx.whoosh();else if(k==='kolej'){sfx.drum(2);at(3000,()=>t.d>0?sfx.win():sfx.bad())}else{sfx.drum(1.6);at(2000,()=>sfx.win())}return}
  if(t.ph!==o.ph)sfx.whoosh();
  else if(k==='tabu'){if(t.i>o.i)sfx[t.was==='ok'?'ok':t.was==='bad'?'bad':'whoosh']()}
  else if((t.lines||t.sent||t.put||[]).length!==(o.lines||o.sent||o.put||[]).length||t.voted&&t.voted.length>o.voted.length||t.seen&&t.seen.length>o.seen.length)sfx.tick();
}
function tvGame(){
  const q=qOf(S?.qId),c=catOf(q?.cat);const duel=c?.duel,auc=c?.auc;
  const vote=c?.vote,map=c?.map,G=window.ZQ_GEO,num=c?.num,bomb=c?.bomb,drw=c?.draw;
  const tg=tgK(q);if(isC4(tg)||isG5(tg)){tvT.k=null;return c4Tv(tg,q)}if(!duel&&!auc&&!vote&&!num&&!bomb&&!drw&&!tg&&!(map&&G))return;
  if(num&&S.phase!=='question'&&!(S.numRes||[]).length)return;
  const w=document.querySelector('.qWrap');if(!w)return;
  let g=$('#gbox');if(!g){g=document.createElement('div');g.id='gbox';g.className='gbox';w.insertBefore(g,w.children[1]);w.children[2]?.tagName==='DIV'&&!w.children[2].className&&!w.children[2].children.length&&w.children[2].remove();w.style.gridTemplateRows='auto minmax(0,1fr) auto';w.style.alignContent=''}
  let html='',tk=null,len=0,tgCnt='';w.classList.toggle('qHide',!!duel&&!S.duel?.b||(tg==='tele'||tg==='gp')&&!S.tg?.b);w.classList.toggle('tgAns',tg==='szp'||(tg==='tylem'||tg==='gp')&&S.phase==='answer');w.classList.toggle('mapB',W3()&&!!map);w.classList.toggle('mapL',(q?.text||'').length>32);w.classList.toggle('drAns',!!drw&&S.phase==='answer');
  if(tg){const X=tgTv(tg,q,g);html=X.html;tgCnt=X.cnt||'';if(X.run){tk=X.run;len=TYL_S}}
  else if(duel){const D=S.duel;
    if(!D?.b)html=`<div class="gmsg">${W3()?`<b style="color:${esc(pl(S.current)?.color)}">${esc(pl(S.current)?.name)}</b>`:esc(pl(S.current)?.name)} wybiera rywala…</div>${W3()?faceRow(S.players.filter(p=>p.id!==S.current),()=>'los'):''}`;
    else{const A=pl(D.a),B=pl(D.b);const card=(p,on)=>`<div class="dcard${on?' on':''}${D.winner===p?.id?' win':''}" style="--c:${esc(p?.color)}">${bigAV(p)}<b>${esc(p?.name)}</b></div>`;
      html=`<div class="duel">${card(A,D.turn===D.a&&!D.winner)}<div class="vs">VS<small>${D.n} podanych</small>${D.winner?'':D.tid?'<div class="timer" id="tvTimer"></div>':`<div class="timer">${DUEL_S}</div>`}</div>${card(B,D.turn===D.b&&!D.winner)}</div>${D.winner?`<div class="gmsg">Wygrywa ${esc(pl(D.winner)?.name)}!</div>`:''}`;
      if(!D.winner&&D.tid){tk=D.tid;len=DUEL_S}}
  }else if(map){const np=Object.keys(S.pins||{}).length,url=new URL('vote.html#'+chanCode,location.href).href;
    if(S.phase==='question'&&W4()){html=`<div class="vote"><div class="mapq">${G.svg()}</div><div class="vinfo">${fon4('Postawcie pinezki!','Zeskanuj kod telefonem.',S.players,'map4')}</div></div>`;tgCnt=`${np} z ${S.players.length} gotowe`}
    else if(S.phase==='question')html=`<div class="vote"><div class="mapq">${G.svg()}</div><div class="vinfo"><div class="qr" id="vqr"></div><b>Postawcie pinezki!</b><span>Zeskanuj kod telefonem</span><div class="vcnt">${np} / ${S.players.length} pinezek</div></div></div>`;
    else{const g=q?.geo,R=S.mapRes||[];if(g){const [gx,gy]=G.xy(g.lat,g.lon);
      const LB=W3()?pinLabels(R.map(r=>S.pins[r.p]&&pl(r.p)?[...G.xy(S.pins[r.p].lat,S.pins[r.p].lon),pl(r.p).name]:null),gx,gy):[];
      const pins=R.map((r,i)=>{const ll=S.pins[r.p],p=pl(r.p);if(!ll||!p)return'';const [x,y]=G.xy(ll.lat,ll.lon);if(W3())return pinSVG(p,x,y,gx,gy,i,LB[i]);return `<g class="pinA" style="animation-delay:${(.3+i*.35).toFixed(2)}s"><line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${gx.toFixed(0)}" y2="${gy.toFixed(0)}" stroke="${esc(p.color)}" stroke-width="4" stroke-dasharray="10 8" opacity=".8"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="16" fill="${esc(p.color)}" stroke="#fff" stroke-width="4"/><text x="${x.toFixed(0)}" y="${(y-26).toFixed(0)}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="34" fill="#fff" stroke="#04071d" stroke-width="8" paint-order="stroke">${esc(p.name)}</text></g>`}).join('');
      const star=`<g class="pinStar"><circle cx="${gx.toFixed(0)}" cy="${gy.toFixed(0)}" r="26" fill="#f5c542" stroke="#fff" stroke-width="6"/><text x="${gx.toFixed(0)}" y="${(gy+12).toFixed(0)}" text-anchor="middle" font-size="34">⭐</text></g>`;
      html=`<div class="vote"><div class="mapq">${G.svg(pins+star)}</div><div class="vres mres${two(R)}">${R.map((r,i)=>`<div class="vrow${r.km===R[0].km?' win':''}" style="--c:${esc(pl(r.p)?.color)};animation-delay:${(.3+i*.35).toFixed(2)}s">${AV(pl(r.p),'s')}<span>${esc(pl(r.p)?.name)}</span><b>${r.km} km</b></div>`).join('')}</div></div>`}}
  }else if(drw){if(drawS.q!==S.qId)drawS={q:S.qId,st:[]};
    html=`<div class="drawBox"><canvas id="dcv" width="1600" height="900"></canvas>${S.phase==='question'?`<div class="dside"><div class="qr" id="vqr"></div><span>Rysujący skanuje kod</span>${S.drawT?'<div class="timer" id="tvTimer"></div>':''}</div>`:''}</div>`;
    if(S.phase==='question'&&S.drawT){tk=S.drawT;len=DRAW_S}
  }else if(bomb){const B=S.bomb;
    if(S.phase==='answer')html=`<div class="bombBox fin"><div class="bomb dead">💥</div><div class="gmsg">BUM! <b style="color:${esc(pl(S.bombP)?.color)}">${esc(pl(S.bombP)?.name)}</b> kręci kołem kary!</div></div>`;
    else if(!B)html=`<div class="bombBox"><div class="bomb">💣</div><div class="gmsg small">Weźcie przedmiot do ręki. Kto go trzyma, rzuca hasło i podaje dalej!</div></div>`;
    else{bombRun(B);const bm=bombT.boom||B.boom;html=`<div class="bombBox"><div class="bomb ${bm?'dead':'tick'}">${bm?'💥':'💣'}</div><div class="gmsg">${bm?'BUM!':'Tyka… podawajcie!'}</div></div>`}
  }else if(num){const ng=Object.keys(S.guesses||{}).length,R=S.numRes||[],fmt=x=>nPL(x);
    if(S.phase==='question'&&W4()){html=fon4('Wpiszcie liczbę!','Zeskanuj kod telefonem. Nikt nie widzi cudzych odpowiedzi.',S.players);tgCnt=`${ng} z ${S.players.length} gotowe`}
    else if(S.phase==='question')html=`<div class="vote"><div class="qr" id="vqr"></div><div class="vinfo"><b>Wpiszcie liczbę na telefonach!</b><span>Zeskanuj kod telefonem.<br>Nikt nie widzi cudzych odpowiedzi.</span><div class="vcnt">${ng} / ${S.players.length} odpowiedzi</div></div></div>`;
    else html=`<div class="vres mres${two(R)}">${R.map((r,i)=>`<div class="vrow${r.d===R[0].d?' win':''}" style="--c:${esc(pl(r.p)?.color)};animation-delay:${(2.9+i*.3).toFixed(2)}s">${AV(pl(r.p),'s')}<span>${esc(pl(r.p)?.name)}</span><b>${fmt(r.g)}</b></div>`).join('')}</div>`;
  }else if(vote){const V=S.votes||{},nv=Object.keys(V).length,url=new URL('vote.html#'+chanCode,location.href).href;
    if(S.phase==='question'&&W4()){html=fon4('Głosujcie telefonami!','Zeskanuj kod i wybierz jedną osobę. Prowadzący też głosuje.',S.players);tgCnt=`${nv} z ${S.players.length+1} głosów`}
    else if(S.phase==='question')html=`<div class="vote"><div class="qr" id="vqr"></div><div class="vinfo"><b>Głosujcie telefonami!</b><span>Zeskanuj kod albo wejdź na<br><em>${esc(url.replace(/^https?:\/\//,''))}</em></span><div class="vcnt">${nv} / ${S.players.length+1} głosów</div></div></div>`;
    else{const cnt={};for(const t of Object.values(V))cnt[t]=(cnt[t]||0)+1;const mx=Math.max(1,...Object.values(cnt));
      html=`<div class="vres${two(S.players)}">${[...S.players].sort((a,b)=>(cnt[b.id]||0)-(cnt[a.id]||0)).map((p,i)=>`<div class="vrow${(S.vwin||[]).includes(p.id)?' win':''}" style="--c:${esc(p.color)};--w:${((cnt[p.id]||0)/mx*100).toFixed(0)}%;animation-delay:${(i*.25).toFixed(2)}s">${AV(p,'s')}<span>${esc(p.name)}</span><i></i><b>${cnt[p.id]||0}</b></div>`).join('')}</div>`}
  }else{const A=S.auc||{};
    if(!A.run&&!A.done&&W3())html=`<div class="gmsg">${A.who&&A.bid?`<b style="color:${esc(pl(A.who)?.color)}">${esc(pl(A.who)?.name)}</b> wymieni <b class="gd">${A.bid}</b>`:A.bid?`Stawka: <b class="gd">${A.bid}</b>`:'Licytacja! Kto wymieni więcej?'}</div>${faceRow(S.players,p=>A.who?p.id===A.who?'on':'off':'hop',p=>p.id===A.who&&A.bid?`<i class="bid">${A.bid}</i>`:'')}`;
    else if(!A.run&&!A.done)html=`<div class="gmsg">Licytacja!${A.who&&A.bid?`<br><b style="color:${esc(pl(A.who)?.color)}">${esc(pl(A.who)?.name)}</b> wymieni <b>${A.bid}</b>`:A.bid?`<br>Stawka: <b>${A.bid}</b>`:'<br>Kto wymieni więcej?'}</div>`;
    else{html=`<div class="auc"><div class="acount"><b>${A.count||0}</b><span>/ ${A.bid}</span></div><div class="gmsg small">${esc(pl(A.who)?.name)} wymienia</div>${A.done?'':'<div class="timer" id="tvTimer"></div>'}</div>`;if(!A.done){tk=A.run;len=AUC_S}}
  }
  const key=html+'|'+tk;if(g.dataset.k!==key){g.dataset.k=key;g.innerHTML=html;const qr=$('#vqr');if(qr)qr.innerHTML=qrSVG();drawAll()}
  if(W4()){const V=vote?S.votes:num?S.guesses:map?S.pins:null;w.classList.toggle('fonW',!!(vote||num||g.querySelector('.fon4'))&&!map);if(V&&S.phase==='question')for(const x of g.querySelectorAll('[data-tgp]'))x.classList.toggle('ok',V[x.dataset.tgp]!=null)}
  if(tgCnt){const e=$('#tgCnt');if(e&&e.textContent!==tgCnt)e.textContent=tgCnt;if(tg)for(const x of g.querySelectorAll('[data-tgp]'))x.classList.toggle('ok',!!S.tg?.sent?.[x.dataset.tgp]||!!S.tg?.words?.[x.dataset.tgp]||!!S.tg?.seen?.[x.dataset.tgp])}
  if(tk&&tvT.k!==tk){tvT={k:tk,t:Date.now(),len,last:-1}}
  if(!tk)tvT.k=null;
  tvTick();
}
function tvTick(){
  const el=$('#tvTimer');if(!el||!tvT.k)return;
  const left=Math.max(0,tvT.len-(Date.now()-tvT.t)/1000),sec=Math.ceil(left);
  el.textContent=left>0?sec:'CZAS!';el.classList.toggle('over',left<=0);el.classList.toggle('hurry',left>0&&left<=3);
  el.style.setProperty('--p',(left/tvT.len*100)+'%');
  if(sec!==tvT.last){if(sec<=3&&sec>0)sfx.tick();if(sec===0&&tvT.last>0)sfx.bad();tvT.last=sec}
}
setInterval(()=>{if(mode==='tv')tvTick()},150);
const KAR_W=1500;
let preV=null;const preImgs=new Map();
function tvPreImgs(){
  for(const id of V()?.pre||[]){if(preImgs.has(id))continue;const i=new Image();i.decoding='async';i.src=img(id);i.decode?.().catch(()=>{});preImgs.set(id,i)}
}
/* Cast: przystawka ma jeden sprzętowy odtwarzacz, więc przed teledyskiem zwalniamy resztę,
   a film dostaje osobną warstwę bez przezroczystości, zaokrągleń i animacji (inaczej bywa niewidoczny) */
function castFree(){for(const a of [bgA,au,whA,trA]){try{a.pause();a.removeAttribute('src');a.load()}catch{}}}
function castReport(q,v,why){const o={why,q:String(q?.answer||'').slice(0,40),t:+(v.currentTime||0).toFixed(1),ready:v.readyState,net:v.networkState,w:v.videoWidth,h:v.videoHeight,err:v.error?v.error.code+' '+String(v.error.message||'').slice(0,80):'',paused:v.paused};chan?.send({type:'broadcast',event:'tvrep',payload:o})}
// Film w przystawce zajmuje osobną warstwę, a jej włączenie na chwilę zatrzymuje obraz. Dlatego najpierw zapada czerń (dwie gładkie połówki, gotowe wcześniej),
// film włącza się pod nią i dopiero po ćwierć sekundy połówki się rozsuwają
function castKurt(){document.querySelectorAll('.castIris').forEach(e=>e.remove());const d=document.createElement('div');d.className='castIris';d.innerHTML='<i></i><i></i>';return d}
function castOdsl(v,d){d.classList.add('on');v.classList.add('on');setTimeout(()=>d.classList.add('go'),280);setTimeout(()=>d.remove(),1150)}
function castVid(q){
  document.getElementById('avid')?.remove();document.querySelector('.castIris')?.remove();castFree();
  const disc=q.answerImageId?null:document.querySelector('#qimg.vinyl'),iris=castKurt();
  const v=document.createElement('video');v.id='avid';v.className='castV';v.playsInline=true;v.preload='auto';v.dataset.id=q.ansVideoId;
  const fit=()=>{const b=document.querySelector('.qImg')?.getBoundingClientRect();if(!b||!b.width)return;const c=[b.left+5,b.top+5,b.width-10,b.height-10].map(Math.round),k=c.join();if(k!==v.dataset.k){v.dataset.k=k;const pos=`left:${c[0]}px;top:${c[1]}px;width:${c[2]}px;height:${c[3]}px`;v.style.cssText=pos;iris.style.cssText=pos}};
  // najpierw płyta się rozkręca i znika, potem film otwiera się od środka
  const show=()=>{if(disc){disc.classList.remove('spin');disc.classList.add('warp');sfx.whoosh?.()}setTimeout(()=>{if(!mine())return;fit();castOdsl(v,iris)},disc?950:0)};
  let z=kawA(q),from=z?z.t:+q.ansVideoStart||0;
  let seen=false,tries=0;const mine=()=>v.isConnected&&S?.qId===q.id&&S.phase==='answer';
  const play=()=>{if(!mine())return;const p=v.play();if(p&&p.catch)p.catch(e=>{if(mine())castReport(q,v,'play '+(e?.name||e))})};
  v.addEventListener('loadedmetadata',()=>{if(from)try{v.currentTime=from}catch{}play()},{once:true});
  v.addEventListener('timeupdate',()=>{if(!seen&&v.currentTime>from+.3){seen=true;show();castReport(q,v,'ok')}});
  v.addEventListener('error',()=>{if(mine())castReport(q,v,'error')});
  document.querySelector('.tv').append(v,iris);fit();{const f=setInterval(()=>mine()?fit():clearInterval(f),400)}v.src=z?z.u:img(q.ansVideoId);
  const chk=()=>{if(seen||!mine())return;castReport(q,v,'stoi');if(++tries<3){if(v.error||v.readyState<1){if(z){z=null;from=+q.ansVideoStart||0}v.src=img(q.ansVideoId);v.load();v.addEventListener('loadedmetadata',()=>{if(from)try{v.currentTime=from}catch{}play()},{once:true})}else play();setTimeout(chk,6000)}else{v.remove();iris.remove()}};
  setTimeout(chk,7000);
}
/* Karaoke po odpowiedzi: najpierw leci śpiewany cytat, a jego słowa zapalają się w tempie piosenki, potem wchodzi teledysk.
   Tytuł pokazuje się dopiero parę sekund po wejściu teledysku, żeby w trakcie śpiewania nikt go nie widział.
   Plik bez obrazu: po cytacie gra dalej sama piosenka. Bez zaznaczonego końca cytatu od razu teledysk (sama piosenka idzie zwykłą drogą). */
let kar=null;const KAR_TYT=4000;
const karCyt=q=>!!(q?.lyr&&q.audioId&&q.cytEnd>(+q.audioStart||0)+.4);
const karOn=q=>!!(q?.lyr&&q.audioId&&(q.ansVideoId||karCyt(q)));
const lyT=L=>L.flatMap(l=>l.map((w,i)=>240+w.length*38+(/[.!?…]$/.test(w)?450:/[,;:]$/.test(w)?250:0)+(i===l.length-1?350:0)));
function karStop(){const k=kar;kar=null;if(k){clearInterval(k.iv);clearInterval(k.fd);k.tm.forEach(clearTimeout)}}
function karAns(q){
  karStop();const tok=ansTok,cast=!!window.ZQ_CAST,vid=q.ansVideoId,cyt=karCyt(q),z=kawA(q),A=z&&cyt?z.T[0]:+q.audioStart||0,E=cyt?z?z.T[1]:+q.cytEnd:0,N=z?z.t:+q.audioAnsStart||E||A;
  const f=S.fx,baner=fxBootDone&&f&&f.id!==seenFx&&(f.type==='ok'||f.type==='bad'),czekaj=baner?KAR_W+(f.type==='bad'?5700:2900):500;
  const k=kar={iv:0,fd:0,tm:[]},mine=()=>kar===k&&ansTok===tok&&S?.qId===q.id&&S.phase==='answer',at=(ms,fn)=>k.tm.push(setTimeout(()=>{if(mine())fn()},ms));
  const now=()=>performance.now(),t0=now(),W=[...document.querySelectorAll('.tv .quotes .lyr .w')],bq=document.querySelector('.tv .quotes .lyr');
  let v,gotowe=false,stan='czeka',zegar=0,ost=-1,ruch=0,lit=0;
  if(vid){
    document.getElementById('avid')?.remove();if(cast)castFree();else au.pause();
    v=!cast&&preV?.dataset.id===vid&&!!preV.dataset.kaw===!!z?preV:null;preV=null;
    if(!v){v=document.createElement('video');v.dataset.id=vid;v.preload='auto';v.playsInline=true;v.src=z?z.u:img(vid)}
    v.id='avid';if(cast)v.className='castV';else v.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:0;pointer-events:none';
    v.pause();document.querySelector('.tv').append(v);if(cast)v.addEventListener('error',()=>{if(mine())castReport(q,v,'error')});
  }else{v=au;v.pause();auUst(z?z.u:img(q.audioId))}
  const skok=(t,fn)=>{let d=false;const g=()=>{if(d||!mine())return;d=true;fn()},s=()=>{if(!mine())return;if(!v.seeking&&Math.abs(v.currentTime-t)<.05)return g();v.addEventListener('seeked',g,{once:true});try{v.currentTime=t}catch{g()}};if(v.readyState>=1)s();else v.addEventListener('loadedmetadata',s,{once:true})};
  const graj=()=>{v.muted=false;v.volume=1;const p=v.play();if(p&&p.catch)p.catch(e=>{if(mine()){console.error(e);if(cast&&vid)castReport(q,v,'play '+(e?.name||e))}})};
  const cicho=fn=>{let i=0;clearInterval(k.fd);k.fd=setInterval(()=>{if(!mine())return clearInterval(k.fd);v.volume=Math.max(0,1-(i+=.2));if(i>=1){clearInterval(k.fd);fn()}},45)};
  // tytuł czeka schowany, a pokaże się nawet wtedy, gdy film albo dźwięk nie ruszy
  let tyt=false;const tytul=()=>{if(tyt||!mine())return;tyt=true;const e=document.querySelector('.tv #ansSlot .ans');if(e){e.classList.remove('kCz','kCo');sfx.whoosh?.()}};
  skok(cyt?A:N,()=>{gotowe=true});
  // początek każdego słowa jako część długości cytatu
  const D=lyT(qLines(q).map(l=>l.split(/\s+/).filter(Boolean))),sum=D.reduce((a,b)=>a+b,0)||1;let s=0;const P=D.map(d=>{const x=s/sum;s+=d;return x});
  const slowa=n=>{while(lit<n&&lit<W.length){W[lit-1]?.classList.remove('now');W[lit].classList.add('sg','now');lit++}};
  if(cyt)at(baner?KAR_W+700:0,()=>{bq?.classList.add('lyS');const h=document.querySelector('.tv .qWrap .qLead');if(h)h.innerHTML='<span class="kMic">🎤</span>'+TX('Drzyjcie ryje!','Śpiewamy wszyscy!')});
  const koniec=()=>{
    if(cyt){slowa(W.length);at(500,()=>W[W.length-1]?.classList.remove('now'))}
    if(zegar){stan='koniec';clearInterval(k.iv);at(900,tytul);return}
    const dalej=!cyt||Math.abs(v.currentTime-N)<.6;
    if(vid){stan='film';clearInterval(k.iv);film(dalej)}
    else{stan='dalej';at(KAR_TYT-1500,tytul);const g=()=>{const od=v.currentTime;k.iv=setInterval(()=>{if(!mine())return clearInterval(k.iv);if(v.ended||v.currentTime>=od+30){clearInterval(k.iv);cicho(()=>{v.pause();v.volume=1})}},200)};clearInterval(k.iv);if(dalej)g();else cicho(()=>{v.pause();skok(N,()=>{graj();g()})})}
  };
  // cytat gaśnie, a na jego miejscu otwiera się teledysk
  const film=dalej=>{
    let a=false,b=dalej;const go=()=>{if(a&&b)pokaz()};at(KAR_TYT+4000,tytul);
    const w=document.querySelector('.tv .qWrap');w?.classList.add('kGas');at(340,()=>{a=true;go()});
    if(!dalej)cicho(()=>{v.pause();skok(N,()=>{b=true;go()})});
  };
  const pokaz=()=>{
    const w=document.querySelector('.tv .qWrap');if(!w)return;const box=document.createElement('div');box.className='qImg ytBox kBox';
    w.classList.add('kFilm');w.children[1]?.classList.length||!w.children[1]?w.insertBefore(box,w.children[1]||null):w.children[1].replaceWith(box);w.style.gridTemplateRows='';w.style.alignContent='';
    sfx.whoosh?.();at(KAR_TYT,tytul);
    if(!cast){v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000';v.classList.add('fromDisc');box.append(v);graj();return}
    const iris=castKurt();document.querySelector('.tv').append(iris);let c0='';
    const fit=()=>{const b=box.getBoundingClientRect();if(!b.width)return;const c=[b.left+5,b.top+5,b.width-10,b.height-10].map(Math.round),x=c.join();if(x!==c0){c0=x;const pos=`left:${c[0]}px;top:${c[1]}px;width:${c[2]}px;height:${c[3]}px`;v.style.cssText=pos;iris.style.cssText=pos}};
    fit();graj();at(750,()=>{fit();castOdsl(v,iris);const z=setInterval(()=>mine()?fit():clearInterval(z),400);const t=v.currentTime;at(5000,()=>castReport(q,v,v.currentTime>t+.5?'ok':'stoi'))});
  };
  k.iv=setInterval(()=>{
    if(!mine())return karStop();const n=now();
    if(stan==='czeka'){
      if(n-t0<czekaj||S.pen)return;
      if(!cyt){if(gotowe)koniec();else if(n-t0>czekaj+15000){tytul();karStop();if(cast)castReport(q,v,'stoi')}return}
      if(gotowe){stan='cytat';ruch=n;ost=v.currentTime;graj()}else if(n-t0>czekaj+6000){stan='cytat';zegar=n;if(cast&&vid)castReport(q,v,'stoi')}
      return}
    // gdy dźwięk nie ruszy, słowa i tak zapalą się w tym samym tempie, tylko z zegara
    if(!zegar){if(Math.abs(v.currentTime-ost)>.01){ost=v.currentTime;ruch=n}else if(n-ruch>(ost<=A+.1?4000:8000)&&!v.ended){v.pause();zegar=n-Math.max(0,ost-A)*1000}}
    const t=zegar?(n-zegar)/1000:v.currentTime-A,dl=E-A;
    slowa(P.filter(x=>x*dl<=t+.06).length);
    if(t>=dl-.03||!zegar&&v.ended)koniec();
  },60);
}
function tvPreload(){
  if(window.ZQ_CAST)return;
  const q=qOf(S?.qId);const id=q?.preAV,k=kaw(q),z=k?.A;if(k&&!z)return;
  if(!id||S.phase==='answer'&&document.getElementById('avid')?.dataset.id===id){return}
  if(preV&&preV.dataset.id===id)return;
  preV=document.createElement('video');preV.dataset.id=id;preV.preload='auto';preV.playsInline=true;preV.muted=true;
  preV.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;opacity:0;transition:opacity .5s';if(z)preV.dataset.kaw=1;
  {const p=preV;p.addEventListener('loadedmetadata',()=>{try{p.currentTime=z?z.t:+q.preAVs||0}catch{}},{once:true})}
  preV.src=z?z.u:img(id);preV.load();
}
// po odpowiedzi ramka ze zdjęciem, płytą albo filmem zostaje tej samej wielkości, a werdykt i odpowiedź wchodzą w pasek pytania
function lockBox(q){const bx=document.querySelector('.tv .qImg'),w=document.querySelector('.tv .qWrap'),qt=document.querySelector('.tv .qText'),gq=catOf(q?.cat);
  if(!bx||!w||w.dataset.lock||bx.parentElement!==w||!qt||!q?.answer||q.tri||q.ytId||gq?.num||gq?.draw||gq?.quote||gq?.lyrics)return;
  w.dataset.lock=1;w.style.setProperty('--qh',qt.offsetHeight+'px');w.style.gridTemplateRows=`auto ${bx.offsetHeight}px auto`}
// Zdjęcie z odpowiedzią jest wczytane wcześniej, a paski twarzy leżą już narysowane (niewidoczne) na pytaniu, więc przy odkrywaniu TV tylko je przesuwa
const STRIPS=4;
function ansWarm(q){
  const id=q?.answerImageId||q?.preAI,box=document.querySelector('.tv .qImg'),ai=$('#aimg');if(!id||!box||!ai||ai.dataset.id===id)return;
  ai.dataset.id=id;const src=img(id);ai.src=src;ai.decode?.().catch(()=>{});
  if(!catOf(q.cat)?.faces)return;
  // zasłona: gotowe twarze leżą pod czarną płytą i pod zdjęciem z pytania. Samo „prawie przezroczyste” było widać na TV pod kątem
  if($('#qimg')){box.classList.add('zasl');box.insertAdjacentHTML('beforeend','<i class="plyta"></i>')}
  ai.classList.add('vPre');ai.hidden=false;
  box.insertAdjacentHTML('beforeend',`<div class="strips vPre">${Array.from({length:STRIPS},(_,i)=>`<div class="strip" style="left:${i*100/STRIPS}%;width:${100/STRIPS}%;animation-delay:${i*.18}s"><img src="${esc(src)}" alt="" style="left:${-i*100}%;width:${STRIPS*100}%"></div>`).join('')}</div>`);
}
let aWt=0;
function ansWarmLater(){clearTimeout(aWt);if(S.phase!=='question')return;const id=S.qId;aWt=setTimeout(()=>{if(S?.qId===id&&S.phase==='question')ansWarm(qOf(id))},1800)}
// „Cofnij wynik”: wszystko, co odpowiedź zdążyła zaplanować albo pokazać, znika od razu
let ansTok=0;
function ansAbort(){ansTok++;karStop();fxCancel();clipOff()?.pause();au.pause();const v=document.getElementById('avid');if(v){v.pause();v.remove()}tvScore()}
// Odpowiedzi A, B, C, D na TV: najpierw podświetla się wybrana, potem dobra na zielono (sama przezroczystość i gotowe warstwy)
function optHTML(q){const m=Math.max(...q.opts.map(t=>t.length));return `<div class="opts n${q.opts.length}${m>42?' o3':m>26?' o2':m>16?' o1':''}" id="opts">${q.opts.map((t,i)=>`<div class="opt" style="--i:${i}"><b>${'ABCD'[i]}</b><span>${esc(t)}</span></div>`).join('')}</div>`}
const OPT_T=1500;
// Trzy w jednym na TV: tabliczki ze znakiem zapytania obok obrazka. Tekst trafia na stronę dopiero, gdy wolno go pokazać
function triHTML(q){return `<div class="tri" id="tri3">${q.tri.map((_,i)=>`<div class="tr" style="--i:${i}"><b>${i+1}</b><span>?</span></div>`).join('')}</div>`}
function tvTri(){
  const q=qOf(S.qId),L=[...document.querySelectorAll('#tri3 .tr')];if(!q?.tri||!L.length)return;let k=0;
  L.forEach((e,i)=>{const t=q.tri[i],s=!t?'':S.tg?.ok?.includes(i)?'ok':'no';if((e.dataset.s||'')===s)return;
    e.dataset.s=s;e.querySelector('.ta')?.remove();if(!s)return;const d=s==='no'?.4+.6*k++:0;
    e.insertAdjacentHTML('beforeend',`<div class="ta ${s}${t.length>40?' m2':t.length>26?' m1':''}" style="animation-delay:${d}s"><b>${s==='ok'?'✓':'✗'}</b><span>${esc(t)}</span></div>`);
    if(s==='ok')sfx.ok();else setTimeout(()=>{if(e.isConnected&&e.dataset.s==='no')sfx.whoosh()},d*1000)});
}
function optReveal(q,live){
  const L=[...document.querySelectorAll('#opts .opt')];if(!L.length||q.optOk==null)return;const k=S.optPick;
  if(k!=null&&L[k]){L[k].classList.add('pick');sfx.tick?.()}
  setTimeout(()=>{if(!live())return;L.forEach((e,i)=>{e.classList.add(i===q.optOk?'ok':i===k?'no':'dim')})},k!=null?OPT_T:300);
}
function tvAnswer(){
  const slot=$('#ansSlot');if(!slot)return;
  if(S.phase!=='answer'){slot.innerHTML='';slot.dataset.q='';return}
  if(slot.dataset.q===S.qId)return;
  slot.dataset.q=S.qId;const q=qOf(S.qId),tok=++ansTok,live=()=>ansTok===tok&&S?.qId===q?.id&&S.phase==='answer';clipStop();revStop();lockBox(q);if(q?.opts)optReveal(q,live);if(karOn(q))karAns(q);
  const fx=S.fx,D=0;slot.dataset.fx=fx?.id||'';
  // pytanie i odpowiedzi zostają, a jedno zdanie wchodzi, gdy zniknie baner
  if(W4()&&$('#whyT')){slot.innerHTML='';const y=$('#whyT');y.classList.remove('on');y.innerHTML=q?.why?`<b>Dlaczego?</b><span style="font-size:${fit4(q.why,118,2,4.6)}vh">${esc(q.why)}</span>`:'';if(q?.why)setTimeout(()=>{if(live())y.classList.add('on')},OPT_T+900);return}
  setTimeout(()=>{if(!live())return;
  lockBox(q);
  const gc=catOf(q?.cat);const aDel=Math.max(q?.opts?(S.optPick!=null?OPT_T:300)/1000:0,karOn(q)?0:q?.preAV?5:q?.answerImageId?(gc?.faces||q.zoom?2.3:1.9):0);slot.innerHTML=q?.tri||gc?.szp?'':((gc?.duel||gc?.auc||gc?.vote||gc?.bomb||tgK(q))||q?.answerImageId)&&!q?.answer?'':`<div class="ans${karOn(q)?q.ansVideoId?' kCz kCo':' kCz':''}${(L=>L>85?' a3':L>55?' a2':L>32?' a1':'')((q?.answer||'').length)}" style="animation-delay:${aDel}s"><small>Poprawna odpowiedź</small>${q?.opts&&q.optOk!=null?'ABCD'[q.optOk]+': ':''}${esc(q?.answer||'Mówi prowadzący')}</div>`;
  {const qt=document.querySelector('.tv .qText'),a=slot.querySelector('.ans'),med=q?.ansVideoId||q?.videoId||q?.preAV||q?.audioVideo||q?.audioId,wait=med?Math.max(aDel,S.last==='bad'?7:5.5):aDel;
   if(qt&&a&&!q?.ytId&&(!med||document.querySelector('.tv .qWrap')?.dataset.lock)&&!qt.classList.contains('emo')&&!gc?.num&&!gc?.draw){a.remove();a.style.animationDelay='0s';setTimeout(()=>{if(live()&&qt.isConnected)qt.replaceWith(a)},wait*1000)}}
  if(gc?.num){const m=String(q?.answer||'').replace(/\s/g,'').match(/-?\d+(?:[.,]\d+)?/),val=m?parseFloat(m[0].replace(',','.')):null,unit=String(q?.answer||'').replace(/[-\d\s.,]+/,'').trim(),dec=m&&/[.,]/.test(m[0])?m[0].split(/[.,]/)[1].length:0;
    if(val!=null){slot.innerHTML=`<div class="ans numc"><small>Prawidłowa liczba</small><b id="numv">0</b> ${esc(unit)}</div>`;const el=$('#numv'),t0=performance.now(),D=2600;
      const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,4);if(el){el.textContent=nPL(val*e,dec);if(k<1)requestAnimationFrame(step);else{sfx.ok();confetti(50)}}};requestAnimationFrame(step);sfx.whoosh()}}
  if(karOn(q)){}
  else if(q?.ytId||q?.ansVideoId){
    const disc=q.ansVideoId&&!q.answerImageId?document.querySelector('#qimg.vinyl'):null;
    if(disc&&window.ZQ_CAST){disc.classList.add('spin')}else if(disc){disc.classList.remove('spin');disc.classList.add('warp');sfx.whoosh?.();setTimeout(()=>{if(live())au.pause()},900)}else
    au.pause();
    setTimeout(()=>{if(!live())return;const v=$('#qvid');v?.pause?.();
      let box=document.querySelector('.qImg');
      if(!box){const w=document.querySelector('.qWrap');if(!w)return;box=document.createElement('div');box.className='qImg';w.insertBefore(box,w.children[1]||null);w.style.gridTemplateRows='';w.style.alignContent=''}
      box.classList.remove('flipOut','flipIn');box.classList.add('ytBox');
      if(q.ansVideoId&&window.ZQ_CAST){castVid(q);return}
      if(q.ansVideoId){
        const z=kawA(q),od=z?z.t:+q.ansVideoStart||0;let v2=preV&&preV.dataset.id===q.ansVideoId&&!!preV.dataset.kaw===!!z?preV:null;preV=null;
        const go=()=>{v2.muted=false;let done=false;const start=()=>{if(done)return;done=true;if(disc){v2.style.transition='none';v2.classList.add('fromDisc')}requestAnimationFrame(()=>{v2.style.opacity=1})};const p=v2.play();setTimeout(start,700);if(p&&p.then)p.then(()=>{v2.requestVideoFrameCallback?v2.requestVideoFrameCallback(()=>start()):start()}).catch(e=>{console.error(e);start()});else start()};
        if(v2){v2.id='avid';box.append(v2);if(v2.readyState>=1){if(Math.abs(v2.currentTime-od)>.2)try{v2.currentTime=od}catch{};go()}else v2.addEventListener('loadedmetadata',()=>{try{v2.currentTime=od}catch{};go()},{once:true})}
        else{box.insertAdjacentHTML('beforeend',`<video id="avid" playsinline preload="auto" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;opacity:0;transition:opacity .5s"></video>`);v2=$('#avid');v2.addEventListener('loadedmetadata',()=>{try{v2.currentTime=od}catch{};go()},{once:true});v2.src=z?z.u:img(q.ansVideoId)}
        setTimeout(()=>{for(const c of [...box.children])if(c!==v2)c.remove()},600);
        return}
      box.innerHTML=`<iframe src="https://www.youtube.com/embed/${encodeURIComponent(q.ytId)}?autoplay=1&start=${+q.ytStart||0}&rel=0&controls=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
    },q.answerImageId?3200:q.ansVideoId?(disc&&!window.ZQ_CAST?1300:500):1200);
  }
  else if(q?.audioId)setTimeout(()=>{if(!live())return;const z=kawA(q);auUst(z?z.u:img(q.audioId));playClip(z?z.t:q.audioAnsStart||q.audioStart,q.lyr?30:20,au)},q.answerImageId?900:300);
  if(q?.videoId&&!q.ytId&&!q.ansVideoId){const v=$('#qvid');if(v){cancelAnimationFrame(vRaf);const w=$('#whatnext');if(w)w.hidden=true;setTimeout(()=>{if(!live())return;try{v.currentTime=q.videoStop||0}catch{};const p=v.play();if(p&&p.catch)p.catch(e=>console.error(e))},800)}}
  const box=document.querySelector('.qImg'),ai=$('#aimg');
  if(q?.answerImageId&&box&&ai){
    ansWarm(q);
    const swap=()=>{if(!live())return;const o=$('#qimg');if(o)o.hidden=true;box.querySelector('.plyta')?.remove();box.classList.remove('zasl');ai.hidden=false;ai.classList.remove('vPre');confetti(60)},wrap=box.querySelector('.strips');
    if(wrap){
      setTimeout(()=>{if(!live())return;sfx.whoosh();wrap.classList.remove('vPre');$('#qimg')?.classList.add('peel');
        setTimeout(()=>{if(!live())return;swap();setTimeout(()=>wrap.remove(),60)},STRIPS*180+900)},500);
    }else
    setTimeout(()=>{if(!live())return;box.classList.add('flipOut');sfx.whoosh();
      setTimeout(()=>{swap();box.classList.remove('flipOut');box.classList.add('flipIn')},600)},q.zoom?900:500);
  }
  },D);
}
// timery banera i lecących punktów, żeby dało się je skasować przy cofnięciu wyniku
const fxTm=new Set();
const fxSet=(f,ms)=>{const t=setTimeout(()=>{fxTm.delete(t);f()},ms);fxTm.add(t);return t};
function fxCancel(){fxHold=null;fxTm.forEach(clearTimeout);fxTm.clear();fxW=null;crownHold=0;document.querySelectorAll('.verdict,.pFly,.ptSp,.ldrMsg').forEach(e=>e.remove());window.ZQ_EF?.dosc?.();$('#stage')?.classList.remove('trapHold')}
// nowa pułapka zasłania cały ekran, więc kończy się od razu, gdy gra poszła dalej (odpowiedź albo powrót do kategorii)
function trapEnd(v){v.classList.add('puOut');setTimeout(()=>v.remove(),520);clearTimeout(window.__trapT);
  const st=$('#stage');if(st){st.classList.remove('trapHold','sceneIn');void st.offsetWidth;st.classList.add('sceneIn')}
  if(!trA.paused){clearInterval(trT);const t0=Date.now(),v0=trA.volume;trT=setInterval(()=>{const k=1-(Date.now()-t0)/600;if(k<=0){trA.pause();clearInterval(trT)}else trA.volume=v0*k},50)}
  if(V()?.trs){duckUntil=0;tvBg()}}
let trapQ=null;
function tvFx(){
  if(!S)return;const f=S.fx,tr=document.querySelector('.verdict.pul:not(.puOut)');
  if(tr&&(S.phase!=='question'||S.qId!==tr.dataset.q||tr.dataset.zyje&&!trapLive()))trapEnd(tr);
  const wroc=()=>{if(trapLive()&&trapQ!==S.qId)showFx({type:'trap',p:S.current})};// TV odświeżony w środku pułapki
  if(!fxBootDone){fxBootDone=true;seenFx=f?.id??null;return wroc()}
  if(!f||f.id===seenFx)return;seenFx=f.id;if(f.type!=='trap')wroc();
  const W=f.type==='vote'?2400:(f.type==='ok'||f.type==='bad')&&S.phase==='answer'&&karOn(qOf(S.qId))?KAR_W:(f.type==='ok'||f.type==='bad')&&S.phase==='answer'?(tgK(qOf(S.qId))==='mina'||tgK(qOf(S.qId))==='rys'?4200:tgK(qOf(S.qId))==='tele'?S.tg?.n!=null?2000:1500+TELE_N*500:isC4(tgK(qOf(S.qId)))?S.tg?.auto?4600:S.tg?.res==='take'?2400:3400:isG5(tgK(qOf(S.qId)))?{malarz:4400,skala:4400,tabu:1600,kolej:5600,globus:4200+(S.tg?.res||[]).length*160,stoper:1500+(S.tg?.res||[]).length*450,pole:S.tg?.res==='boom'?1900:1300,gluchy:0,zkola:2600,czarna:5200,cialo:3600+(S.tg?.res||[]).length*120,dom:4200+(S.tg?.res||[]).length*120,buzia:4200+(S.tg?.res||[]).length*120,podaj:S.optPick!=null?4300:3400}[tgK(qOf(S.qId))]:qOf(S.qId)?.tri?(S.tg?.ok||[]).length>=qOf(S.qId).tri.length?1500:3600:qOf(S.qId)?.answerImageId||qOf(S.qId)?.opts?3600:2800):0;
  crownHold=Date.now()+W+3500;fxHold=W?f.id:null;fxSet(()=>showFx(f),W);
  if(W)fxSet(()=>fxWarm(f),W-900);
}
// Baner Dobrze/Źle powstaje niemal niewidoczny chwilę przed wejściem. TV ma go już narysowanego i tylko przesuwa gotowy obrazek.
const fxLow=()=>{const q=S.phase==='answer'?qOf(S.qId):null;return !!(q&&!karOn(q)&&(q.ansVideoId||q.ytId||q.videoId||(q.audioVideo&&q.audioId)))};
let fxW=null;
// przy remisie na banerze są wszyscy zwycięzcy
const fxWho=f=>{const L=[f.p,...(f.also||[])].map(id=>pl(id)?.name).filter(Boolean);return L.length>3?L.slice(0,2).join(', ')+' i '+(L.length-2)+' więcej':L.join(', ').replace(/, ([^,]*)$/,' i $1')};
function fxBanner(f,low){
  const p=pl(f.p),v=document.createElement('div'),bad=f.type==='bad';v.className='verdict fx vPre'+(bad?' long':'')+(low?' low':'');
  if(f.type==='vote'){v.innerHTML=`<div class="trap">🏆 ${esc(p?.name)}!<small>Ekipa zdecydowała. Koło kary czeka</small></div>`;return v}
  const stamp='<i class="fcSt">'+TX('ZJEB!','PUDŁO!')+'</i>',O=(S.players||[]).filter(x=>x.id!==p?.id).sort(()=>Math.random()-.5).slice(0,2);
  const tl=f.faces?0:String(f.txt||'').length;
  v.innerHTML=bad?`${p?`<span class="dRow">${O[0]?faceHTML(O[0],'lol pl','<i class="ha">😂</i>'):''}${faceHTML(p,'drop',stamp)}${O[1]?faceHTML(O[1],'lol pr','<i class="ha">😂</i>'):''}</span>`:''}<div class="bad">${TX('CO ZA ZJEB!','PUDŁO!')}<small>${esc(p?.name)}${f.d?'':' · bez kary'}</small></div>${f.txt?`<p class="mockT">${esc(f.txt)}</p>`:''}`
    :`${p?`<span class="dRow">${faceHTML(p,+f.d>=3?'flip':'dance')}</span>`:''}<div class="ok"${tl>11?` style="font-size:${(137/tl).toFixed(1)}vh"`:''}>${f.faces?f.faces+'/4!':f.txt?esc(f.txt):'DOBRZE!'}<small>${esc(fxWho(f))} +${f.d}${f.sub?' · '+esc(f.sub):''}</small></div>`;
  return v;
}
// Baner nie zasłania poprawnej odpowiedzi: staje nad nią albo pod nią, a gdy miejsca jest mało, jest trochę mniejszy
function fxPlace(v,low){
  // galeria min i rysunków: na zdjęciach widać zwycięzcę, więc baner staje pod nimi, w miejscu hasła
  const gal=!low&&S.phase==='answer'&&tgGal(tgK(qOf(S.qId)))&&document.querySelector('.tv .galV');
  if(gal){
    v.querySelector('.dRow')?.remove();const vh=innerHeight/100,e=v.querySelector('.ok'),sc=$('#tvScore'),top=gal.getBoundingClientRect().bottom+vh,end=(sc&&!sc.hidden?sc.getBoundingClientRect().top:innerHeight)-vh;
    if(e){const h=e.offsetHeight,k=Math.min(1,Math.max(.5,(end-top)/h));e.style.zoom=k.toFixed(3);e.style.boxSizing='border-box';e.style.minWidth=((document.querySelector('.tv .qWrap .qText')?.offsetWidth||0)/k).toFixed(0)+'px';v.style.cssText+=`;align-content:start;padding:${(top+Math.max(0,end-top-h*k)/2).toFixed(0)}px 0 0`}
    return;
  }
  const q=S.phase==='answer'?qOf(S.qId):null,w4=W4()&&document.querySelector('.tv .qWrap.why4 .opts'),a=w4||W4()&&document.querySelector('.tv .nD .nA')||document.querySelector('.tv .qWrap .ans:not(.numc)');if(!a||!q||low||document.querySelector('.tv #stage .qImg'))return;
  const vh=innerHeight/100,K=[...v.children],A=a.getBoundingClientRect(),sc=$('#tvScore'),end=(sc&&!sc.hidden?sc.getBoundingClientRect().top:innerHeight)-vh;
  const t=Math.min(...K.map(e=>e.offsetTop)),b=Math.max(...K.map(e=>e.offsetTop+e.offsetHeight));
  if(!A.height||b<A.top-1.5*vh||t>A.bottom+vh)return;
  const up=A.top-3.5*vh,dn=w4?0:end-A.bottom-1.5*vh,H=Math.max(up,dn),k=Math.min(1,H/(b-t));
  K.forEach(e=>e.style.zoom=k.toFixed(3));
  v.style.cssText+=`;align-content:start;gap:${(2.2*k).toFixed(2)}vh;padding:${((up>=dn?2*vh:A.bottom+1.5*vh)+Math.max(0,H-(b-t)*k)/2).toFixed(0)}px 0 0`;
}
function fxChip(f,low){const n=+f.d,c=document.createElement('div');c.className='pFly vPre '+(n<0?'neg':'pos')+(low?' low':'');c.textContent=(n>0?'+':'−')+Math.abs(n);return c}
function fxWarm(f){if(seenFx!==f.id||!NOWE)return;const low=f.type!=='vote'&&fxLow();fxW={id:f.id,v:low?null:fxBanner(f),ch:f.d&&!(window.ZQ_EF?.monety&&f.type!=='vote'&&gfxOf()!=='lite')?fxChip(f,low):null};if(fxW.v){document.body.append(fxW.v);fxPlace(fxW.v,low)}if(fxW.ch)document.body.append(fxW.ch);const w=fxW;setTimeout(()=>{if(fxW===w)fxW=null;if(w.v?.classList.contains('vPre'))w.v.remove();if(w.ch?.classList.contains('vPre'))w.ch.remove()},5000)}
function showFx(f){
  fxHold=null;
  const p=pl(f.p),st=$('#stage');
  const el=$(`#tvScore [data-p="${CSS.escape(f.p||'')}"]`);
  const bump=()=>{const e=$(`#tvScore [data-p="${CSS.escape(f.p||'')}"]`);if(e){e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}};
  if(f.type==='plus'||f.type==='minus'){bump();crownHold=0;crownUpd();return}
  // punkty lecą na tablicę: do czasu przylotu tablica pokazuje stary wynik
  const fly=(f.type==='ok'||f.type==='bad')&&f.d&&el;
  const cells=()=>[f.p,...(f.also||[])].map(id=>$(`#tvScore [data-p="${CSS.escape(id||'')}"]`)).filter(Boolean);
  if(fly)cells().forEach(c=>{const b=c.querySelector('b');if(b){const n=pl(c.dataset.p)?.score??0;b.dataset.n=n;b.textContent=n-(+f.d||0)}});
  else tvScore();
  const cq=S.phase==='answer'?qOf(S.qId):null,low=fxLow(),pre=fxW?.id===f.id?fxW:null;
  const v=NOWE&&(f.type==='ok'||f.type==='bad')||f.type==='vote'?pre?.v||fxBanner(f,low):Object.assign(document.createElement('div'),{className:'verdict'});
  if(f.type==='ok'){fxSet(()=>confetti(),220);sfx.ok()}
  else if(f.type==='bad'){sfx.bad();if(!low&&p)fxSet(()=>sfx.stamp(),650);fxSet(()=>sfx.mock(),700)}
  else if(f.type==='vote'){sfx.ok();fxSet(()=>sfx.mock(),600)}
  else if(f.type==='trap'){trapQ=S.qId;const PU=window.ZQ_PUL?.[window.ZQ_PULV],zyje=trapLive()&&!!PU,TP=V()?.tpp||[],pk=trapWez(TP),ph=pk.length?1:0,dur=zyje?Infinity:trapDur();let ost=pk;
    const uklad=pk=>trapLayout(pk.map(id=>V()?.tpfit?.[id]==='contain'?1.6:(+V()?.tpar?.[id]||1.5))),SL=uklad(pk);
    const fot=(pk,SL)=>pk.map((id,i)=>{const all=V()?.tpfit?.[id]==='contain',[x,y,w,h]=SL[i];return{src:img(id),x,y,w,h,all,pos:all?'50% 50%':(V()?.tpf?.[id]||[50,35]).join('% ')+'%'}});
    if(PU){v.classList.add('pul');v.dataset.q=S.qId||'';if(zyje)v.dataset.zyje='1';
      PU({v,p,fam:fam(),dur,zyje,esc,sfx,face:faceHTML,at:(ms,f)=>fxSet(()=>v.isConnected&&!v.classList.contains('puOut')&&f(),ms),ph:fot(pk,SL),
        next:zyje&&TP.length>4?()=>{ost=trapPick(TP,4,ost);return fot(ost,uklad(ost))}:null});
      if(!zyje)fxSet(()=>v.classList.add('puOut'),dur-550)}
    else{v.innerHTML=`${ph?`<div class="trapPile">${pk.map((id,i)=>{const sd=Math.random()<.5?-1:1;return `<img class="trapPic" src="${esc(img(id))}" alt="" style="width:${SL[i][2]}vw;height:${SL[i][3]}vh;object-position:${(V()?.tpf?.[id]||[50,35]).join('% ')}%;${V()?.tpfit?.[id]==='contain'?'object-fit:contain!important;object-position:50% 50%!important;background:#0b0b0d;':''}--x:${(SL[i][0]+Math.random()*4-2).toFixed(1)}vw;--y:${(SL[i][1]+Math.random()*4-2).toFixed(1)}vh;--r:${(Math.random()*6-3).toFixed(1)}deg;--fx:${(sd*(70+Math.random()*20)).toFixed(0)}vw;--fy:${(Math.random()*80-40).toFixed(0)}vh;--fr:${(sd*(40+Math.random()*60)).toFixed(0)}deg;--d:${(5+i*.9).toFixed(1)}s">`}).join('')}</div>`:''}<div class="trap">🥃 PUŁAPKA!<small>${esc(p?.name)} pije!</small></div>`;v.classList.add('long');if(dur>5000)v.classList.add('trapL');if(dur<20000)v.classList.add('trapS');if(ph)v.classList.add('withPic');}
    if(V()?.trs)trapSnd(dur/1000);else{sfx.bad();fxSet(()=>sfx.ok(),500)}confetti(80);
    if(ph&&!PU)pk.forEach((_,i)=>fxSet(()=>{if(v.isConnected)sfx.whoosh?.()},(5+i*.9)*1000+300));
    if(st){st.classList.add('trapHold');clearTimeout(window.__trapT);if(!zyje)window.__trapT=fxSet(()=>{st.classList.remove('trapHold','sceneIn');void st.offsetWidth;st.classList.add('sceneIn')},dur)}}
  else if(f.type==='mock'){v.innerHTML=`<div class="mock">${esc(f.txt)}<small>${esc(p?.name)} −1</small></div>`;sfx.mock();st?.classList.remove('shake');void st?.offsetWidth;st?.classList.add('shake')}
  const qt=low&&(f.type==='ok'||f.type==='bad')?document.querySelector('.tv .qText'):null;
  if(qt){lockBox(cq);const w=String(f.type==='bad'?f.txt||'':'').split(/\s+/).filter(Boolean);
    qt.classList.remove('vrd','ok','bad');void qt.offsetWidth;qt.classList.add('vrd',f.type);
    qt.innerHTML=`<b>${f.type==='bad'?TX('CO ZA ZJEB!','PUDŁO!'):(f.faces?f.faces+'/4!':f.txt?esc(f.txt):'DOBRZE!')}</b> <em>${esc(fxWho(f))}</em>${w.length?`<span>${w.map((x,i)=>`<i style="animation-delay:${(.5+i*.12).toFixed(2)}s">${esc(x)}</i>`).join(' ')}</span>`:''}`}
  else{if(!v.isConnected){document.body.append(v);if(v.classList.contains('fx'))fxPlace(v,low)}requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('vPre')));if(!v.dataset.zyje)fxSet(()=>v.remove(),f.type==='bad'?6000:f.type==='trap'?trapDur():3000)}
  const EF=window.ZQ_EF,gaz=()=>{if(EF?.seria&&f.type==='ok')[f.p,...(f.also||[])].forEach(id=>{const q=pl(id),t=$(`#tvScore [data-p="${CSS.escape(id||'')}"]`);if(q?.st?.row===3||q?.st?.row===5)if(t)EF.wGazie(q,t.getBoundingClientRect())})};
  if(fly&&EF?.monety&&gfxOf()!=='lite'){const n=+f.d;
    fxSet(()=>{const C=cells();if(!C.length)return;const pt=e=>{const z=(e.querySelector('.av')||e).getBoundingClientRect();return{x:z.left+z.width/2,y:z.top+z.height/2}},b=v.isConnected&&v.querySelector('.ok,.bad')?.getBoundingClientRect(),
      od=b?.width?{x:b.left+b.width/2,y:b.top}:{x:innerWidth/2,y:innerHeight*.45},ids=C.map(c=>c.dataset.p);
      EF.lec(n,od,C.map(pt),(j,w)=>{const c=$(`#tvScore [data-p="${CSS.escape(ids[j])}"]`),b=c?.querySelector('b');if(b?.dataset.n!=null)b.textContent=+b.textContent+Math.sign(n)*w;if(c){c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump')}},
        ()=>{cells().forEach(c=>{const b=c.querySelector('b');if(b&&b.dataset.n!=null){b.textContent=b.dataset.n;delete b.dataset.n}boomPts(c,n)});crownHold=0;fxSet(crownUpd,40);fxSet(gaz,130)})},f.type==='bad'?1500:1000)}// po kolei, żeby wszystko naraz nie zatrzymało obrazu
 
  else if(fly){const n=+f.d,ch=pre?.ch||fxChip(f,low);
    fxSet(()=>{if(!ch.isConnected)document.body.append(ch);ch.classList.remove('vPre');sfx.whoosh?.()},f.type==='bad'?1300:900);
    fxSet(()=>{const t=$(`#tvScore [data-p="${CSS.escape(f.p||'')}"]`);if(!t){ch.remove();return}
      const a=ch.getBoundingClientRect(),z=t.getBoundingClientRect();
      ch.style.transform=`translate(${z.left+z.width/2-(a.left+a.width/2)}px,${z.top+z.height/2-(a.top+a.height/2)}px) scale(.35)`;ch.classList.add('go');
      fxSet(()=>{ch.remove();cells().forEach(c=>{const b=c.querySelector('b');if(b&&b.dataset.n!=null){b.textContent=b.dataset.n;delete b.dataset.n}boomPts(c,n)});bump();crownHold=0;crownUpd();sfx.tick?.()},900)},f.type==='bad'?1900:1500)}
  else{bump();fxSet(()=>{crownHold=0;if(S)crownUpd()},1200)}
}
// rozbłysk przy wyniku, gdy punkty dolecą
function boomPts(t,n){
  t.classList.remove('gain','loss');void t.offsetWidth;t.classList.add(n<0?'loss':'gain');setTimeout(()=>t.classList.remove('gain','loss'),1300);
  if(n<0||gfxOf()==='lite')return;
  const z=t.getBoundingClientRect(),w=document.createElement('div');w.className='ptSp';w.style.left=z.left+z.width/2+'px';w.style.top=z.top+z.height/2+'px';
  w.innerHTML=Array.from({length:10},(_,i)=>{const a=Math.PI*(1.08+i/9*.84),d=innerHeight*(.09+Math.random()*.09);return `<i style="--x:${(Math.cos(a)*d*1.3).toFixed(0)}px;--y:${(Math.sin(a)*d).toFixed(0)}px"></i>`}).join('');
  document.body.append(w);setTimeout(()=>w.remove(),900);
}
let fxBootDone=false;
addEventListener('resize',()=>{if(mode==='tv'&&S&&(S.phase==='question'))tvZoom()});

mount();
}

// Mały numer wersji w rogu (z ?v= w tagu skryptu); na TV go nie ma, wersję widać w Menu pilota
(()=>{if(window.ZQ_TV)return;const s=document.querySelector('script[src*="game.js"]');const v=s&&new URL(s.src,location.href).searchParams.get('v');if(!v)return;
const d=document.createElement('div');d.id='zqVer';d.textContent='V'+v;
d.style.cssText='position:fixed;top:4px;right:8px;z-index:99999;font:600 11px/1 system-ui,sans-serif;color:#fff;opacity:.35;pointer-events:none;letter-spacing:.5px';
(document.body?Promise.resolve():new Promise(r=>addEventListener('DOMContentLoaded',r))).then(()=>document.body.appendChild(d))})();
