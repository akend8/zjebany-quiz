// Cztery nowe kategorie do wypróbowania (podglad.html?cztery): na dole przyciski jak na pilocie. W prawdziwej grze jeszcze ich nie ma.
(()=>{
if(!window.__czt)return;
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠']];
const face=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color])=>({id,name,color,score:0,st:{ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0}}));
const K={
 ank:{ic:'📊',c:'#e9b949',n:['Pytaliśmy 100 zjebów','Pytaliśmy 100 osób'],all:true,d:['Zadaliśmy głupie pytanie, a Wy zgadujecie, co ludzie odpowiadali. Każdy po kolei rzuca jedną odpowiedź.\nNajczęstsza = 3 pkt · Druga = 2 · Reszta = 1 · Trzy X i koniec','Zadaliśmy proste pytanie, a Wy zgadujecie, co ludzie odpowiadali. Każdy po kolei podaje jedną odpowiedź.\nNajczęstsza = 3 pkt · Druga = 2 · Reszta = 1 · Trzy X i koniec'],
  q:[{text:'Co robisz na kacu?',board:[['Leżę i umieram',34],['Piję colę',25],['Jem coś tłustego',18],['Przysięgam, że już nie piję',14],['Szukam telefonu',9]]},{text:'Co mówisz policji przy kontroli?',board:[['Nic nie piłem',38],['Dzień dobry, panie władzo',24],['Spieszę się do domu',17],['Nie widziałem znaku',13],['Żona rodzi',8]]},{f:1,text:'Bez czego nie ma Wigilii?',board:[['Barszcz',31],['Karp',27],['Pierogi',20],['Opłatek',14],['Kevin w telewizji',8]]}]},
 znik:{ic:'👀',c:'#38bdf8',n:['Co zniknęło?','Co zniknęło?'],d:['Patrzysz na stół przez 10 sekund. Potem coś z niego zniknie, jak wypłata po weekendzie. Powiedz co.\n15 sekund na odpowiedź · Dobrze = 2 pkt','Patrzysz na stół przez 10 sekund. Potem jedna rzecz zniknie, a reszta zmieni miejsca. Powiedz, czego brakuje.\n15 sekund na odpowiedź · Dobrze = 2 pkt'],
  q:[{text:'Stół po imprezie',items:[['🍺','Piwo'],['🍕','Pizza'],['🔑','Klucze'],['📱','Telefon'],['🎤','Mikrofon'],['🦆','Kaczka'],['🧦','Skarpeta'],['🍋','Cytryna'],['🥒','Ogórek'],['👠','Szpilka'],['🎲','Kostka'],['🚬','Papieros']]},{f:1,text:'Lodówka babci',items:[['🥚','Jajko'],['🧀','Ser'],['🥛','Mleko'],['🥕','Marchewka'],['🍅','Pomidor'],['🍎','Jabłko'],['🥩','Mięso'],['🥦','Brokuł'],['🍰','Ciasto'],['🐟','Ryba'],['🍯','Miód'],['🍋','Cytryna']]}]},
 wiem:{ic:'⚖️',c:'#3ddc97',n:['Więcej czy mniej','Więcej czy mniej'],d:['Mówisz, czy następna rzecz ma więcej czy mniej. Możesz grać dalej albo spierdalać z punktami.\nEtap 1 = 1 pkt · Etap 5 = 5 pkt · Pudło zabiera tyle samo','Mówisz, czy następna rzecz ma więcej czy mniej. Możesz grać dalej albo zabrać punkty.\nEtap 1 = 1 pkt · Etap 5 = 5 pkt · Pudło zabiera tyle samo'],
  q:[{text:'Co ma więcej metrów wysokości?',unit:'m',items:[['🏢','Pałac Kultury',237],['🗼','Wieża Eiffla',330],['🏙️','Burdż Chalifa',828],['🗽','Statua Wolności',93],['🏛️','Krzywa Wieża w Pizie',56],['🌉','Most Golden Gate',227]]},{f:1,text:'Co ma więcej kalorii w 100 g?',unit:'kcal',about:true,items:[['🍌','Banan',90],['🍟','Frytki',310],['🍫','Czekolada',540],['🥒','Ogórek',15],['🍉','Arbuz',30],['🍩','Pączek',400]]}]},
 nitka:{ic:'🧶',c:'#e8394b',n:['Po nitce do kłębka','Po nitce do kłębka'],d:['Cztery podpowiedzi, jedna odpowiedź. Im dłużej czekasz, tym mniej dostajesz, jak w małżeństwie.\nKolejno za 4, 3, 2 i 1 pkt · Pudło zabiera tyle samo','Cztery podpowiedzi, jedna odpowiedź. Im szybciej zgadniesz, tym więcej punktów.\nKolejno za 4, 3, 2 i 1 pkt · Pudło zabiera tyle samo'],
  q:[{text:'Co to jest?',hints:['Przychodzi rano','Obiecujesz, że to ostatni raz','Lubi rosół','Boli od niego łeb'],answer:'Kac'},{text:'Kto to jest?',hints:['Zawsze wie lepiej','Wpada bez zapowiedzi','Szuka kurzu','Jest matką, ale nie Twoją'],answer:'Teściowa'},{f:1,text:'Co to jest?',hints:['Ma igły, ale nie szyje','Raz w roku mieszka w salonie','Śmieci na dywan','Pod nią leżą prezenty'],answer:'Choinka'}]}
};
const CT=f=>Object.entries(K).map(([id,k])=>({id,name:k.n[f],color:k.c,icon:k.ic,parent:'',desc:k.d[f],all:!!k.all}));
const {sfx,face:faceHTML}=window.__pg.kit;window.ZQ_C4.sfx=sfx;
let v=1,g=1,tm=[],kind='',qi={},q=null,t=null,cur=0,hist=[];
const at=(ms,f)=>tm.push(setTimeout(f,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
const send=o=>window.__pg.state({payload:{g:'c4'+g,v:++v,players:P,used:[],picker:'p2',current:P[cur].id,quiz:{style:q?.f?'family':'zjeb',name:'Podgląd'},...o,view:{cats:CT(q?.f?1:0),avail:Object.keys(K).map(id=>({id,n:9})),q:o.phase==='question'?{id:q.id,cat:kind,text:q.text}:null,pre:['lew.webp'],quiz:{name:'Podgląd'}}}});
const mix=L=>{const a=[...L];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const TAG={ank:'Od 1 do 3 pkt',znik:'Za 2 pkt',wiem:'Do 5 pkt',nitka:'Od 4 do 1 pkt'};
const draw=()=>{const w=document.querySelector('.tv .qWrap');if(!t)return;if(!w||w.dataset.q&&w.dataset.q!==q.id)return at(60,draw);w.dataset.q=q.id;const tg=w.querySelector('#qpts');if(tg){tg.textContent=TAG[kind];tg.hidden=false}let b=w.querySelector('.c4B');if(!b){w.classList.add('c4W');w.removeAttribute('style');[...w.children].slice(1).forEach(x=>x.remove());w.insertAdjacentHTML('beforeend','<div class="c4B"></div>');b=w.lastElementChild}
  if(kind==='ank'){t.face=faceHTML(P[cur]);t.name=P[cur].name}window.ZQ_C4.show(b,kind,q,t);bar()};
const set=(o,s)=>{hist.push(JSON.stringify([t,cur]));Object.assign(t,o);if(s)sfx[s]();draw()};
const start=()=>{send({phase:'question',qId:q.id,catId:kind});hist=[];
  t=kind==='ank'?{open:[],x:0,end:false,got:[]}:kind==='wiem'?{k:0,open:0,g:'',res:'',pot:0,had:0}:kind==='nitka'?{h:1,res:''}:(()=>{const f=mix(q.items.map((_,i)=>i)),gone=f[Math.random()*12|0];let o=mix(f.filter(i=>i!==gone));return{ph:'look',first:f,ord:o,gone,ok:false}})();
  draw();if(kind==='znik')at(10600,hide)};
const hide=()=>{clr();set({ph:'hide'},'whoosh');at(2300,()=>set({ph:'ask'},'whoosh'))};
const got=(n,p)=>{const G=t.got.map(x=>[...x]),i=G.findIndex(x=>x[0]===n);i<0?G.push([n,p]):G[i][1]+=p;return G.sort((a,b)=>b[1]-a[1])};
const A={
 open:i=>{const o=[...t.open,i],G=got(P[cur].name,window.ZQ_C4.PTS(i)),all=o.length>=q.board.length;set({open:o,got:G},'ok');at(1300,()=>{if(all)return set({end:true},'win');cur=(cur+1)%4;draw()})},
 miss:()=>{const x=t.x+1;set({x},'bad');at(1500,()=>{if(x>=3)return set({end:true},'whoosh');cur=(cur+1)%4;draw()})},
 end:()=>set({end:true},'whoosh'),
 hide,zok:()=>set({ph:'show',ok:true},'win'),zbad:()=>set({ph:'show',ok:false},'bad'),
 more:()=>say('w'),less:()=>say('m'),next:()=>set({k:t.k+1,g:'',res:''},'whoosh'),take:()=>set({res:'take'},'win'),
 hint:()=>set({h:t.h+1},'stamp'),nok:()=>set({res:'ok'},'win'),nbad:()=>set({res:'bad'},'bad'),
 undo:()=>{clr();const h=hist.pop();if(!h)return;[t,cur]=JSON.parse(h);draw()},
 peek:()=>{peek=true;bar()},
 again:()=>{clr();pick(kind,1)},start
};
const say=d=>{set({g:d},'tick');sfx.drum(.8);bar(true);at(950,()=>{const a=q.items[t.k][2],b=q.items[t.k+1][2],ok=d==='w'?b>a:b<a,last=t.k+2>=q.items.length;
  ok?set({open:t.k+1,res:'ok',pot:t.pot+1},'ok'):set({open:t.k+1,res:'bad',had:t.pot,pot:0},'bad');if(ok&&last)at(1200,()=>set({res:'take'},'win'))})};
let L=[],peek=false;const pk=x=>peek?['',x,'t']:['peek','👁 Podejrzyj','s'];
const bar=wait=>{const b=document.getElementById('c4P');if(!b)return;const f=q?.f,U=[['undo','↶ Cofnij','s']],Z=[['again','Następny przykład ▶','y']];
  L=!t?[['start','▶ Start','y']]:wait?[]:
   kind==='ank'?(t.end?Z:[...q.board.map(([a],i)=>t.open.includes(i)?null:['open',a,'',i]).filter(Boolean),['miss','❌ Nie ma','r'],['end','Koniec','s']]):
   kind==='znik'?(t.ph==='look'?[['hide','Zasłoń już teraz','y']]:t.ph==='ask'?[['zok','✓ Dobrze','g'],['zbad','✗ Źle','r'],pk('Zniknęło: '+q.items[t.gone][1])]:t.ph==='show'?Z:[]):
   kind==='wiem'?(t.res==='ok'?(t.k+2<q.items.length?[['next','Gra dalej ▶','y'],['take','💰 Zabiera '+t.pot,'g']]:[]):t.res?Z:[['more','▲ Więcej','y'],['less','▼ Mniej','y'],...(t.pot?[['take','💰 Zabiera '+t.pot,'g']]:[])]):
   (t.res?Z:[...(t.h<4?[['hint','Następna podpowiedź','y']]:[]),['nok','✓ Dobrze','g'],['nbad','✗ Źle','r'],pk('Odpowiedź: '+q.answer)]);
  if(t&&hist.length&&kind!=='znik')L=[...L,...U];
  b.innerHTML='<button type="button" data-m class="s">☰ Menu</button>'+L.map((x,i)=>x[0]?`<button type="button" data-i="${i}" class="${x[2]||''}">${x[1]}</button>`:`<span>${x[1]}</span>`).join('')};
const pick=(k,nx)=>{clr();kind=k;g++;qi[k]=nx?((qi[k]||0)+1)%K[k].q.length:qi[k]||0;const f=q?.f;q={...K[k].q[qi[k]],id:k+qi[k]+'_'+g};t=null;cur=0;hist=[];peek=false;document.querySelector('.tv #stage')?.replaceChildren();
  if(nx&&!!f===!!q.f)return start();send({phase:'desc',catId:k});bar()};
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>Cztery nowe kategorie. Wybierz i klikaj jak na pilocie</h1><div class="g">${Object.entries(K).map(([k,x])=>`<button type="button" data-k="${k}">${x.ic} ${x.n[0]}<small>${{ank:'jak Familiada, gra cały stół',znik:'na pamięć, 10 sekund',wiem:'grasz dalej albo zabierasz',nitka:'cztery podpowiedzi'}[k]}</small></button>`).join('')}</div></div><div id="c4P" hidden></div>`);
const M=document.getElementById('wyM'),B=document.getElementById('c4P');
M.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;document.getElementById('unBtn')?.click();M.hidden=true;B.hidden=false;pick(b.dataset.k);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
B.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('m' in b.dataset){clr();M.hidden=false;B.hidden=true;return}const x=L[+b.dataset.i];if(x)A[x[0]](x[3])});
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));send({phase:'ready'})},300);
window.__c4={get t(){return t},pick,A};
})();
