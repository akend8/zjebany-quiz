// Sceny do podglądu nowego wyglądu (podglad.html)
(()=>{
if(window.__czt||window.__gry||window.__wy2||window.__wy3)return; // te przykłady mają swoje pliki podglad4.js i podglad5.js
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠']];
const face=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color],i)=>({id,name,color,score:[5,2,3,0][i],st:{ok:3-i,bad:i*2,self:i===1?3:0,row:0,best:i===0?4:1,brow:0,trap:i===2?2:0}}));
const C=[['a','Piłka nożna','#3ddc97','⚽'],['b','Szybkie ucho','#f72585','🎵',{kind:'music'}],['c','Znani Nieznani','#fb923c','🕵️'],['d','Wielcy ludzie','#a855f7','💬',{quote:true}],['e','Zgadnij liczbę','#94a3b8','🔢',{all:true,num:true}],['f','Film z obrazka','#38bdf8','🎬'],['g','Gdzie to jest?','#22c55e','🗺️',{all:true}],['h','Kalambury','#f59e0b','✏️'],['i','Bomba','#ef4444','💣',{all:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o}));
const Q={id:'q1',cat:'c',text:'Kto to jest?',imageId:'krol.webp',points:3};
const V=(q)=>({cats:C,avail:C.map((c,i)=>({id:c.id,n:4+i})),q:q||null,pre:['krol.webp'],quiz:{name:'Podgląd'}});
let v=1,g=0,tm=[];const send=(o,q)=>window.__pg.state({payload:{g:'pg'+g,v:++v,players:P,used:[],picker:'p1',current:'p2',quiz:{style:'zjeb',name:'Podgląd'},...o,view:V(q)}});
const hi=st=>send({phase:'intro',introHi:true,quiz:{style:st,name:'Podgląd'}});
const at=(ms,f)=>tm.push(setTimeout(f,ms));
const S={
 hiZ(){hi('zjeb')},
 hiR(){hi('family')},
 zasady(){send({phase:'intro'})},
 selfie(){send({phase:'intro',introSelfie:true})},
 gracze(){send({phase:'intro',introSelfie:true});at(1200,()=>window.__pg.announce?.({payload:{}}));at(1200+(.4+4*4.8)*1000+2900,()=>S.kolo())},
 gracz(){send({phase:'pick'})},
 kategoria(){send({phase:'pick'});at(3200,()=>send({phase:'category'}));at(6200,()=>send({phase:'desc',catId:'b'}))},
 kolo(){send({phase:'wheel',wheel:null,picker:null});at(900,()=>send({phase:'wheel',wheel:{target:'p3',spin:'s'+v},picker:null}))},
 dobrze(){const q={...Q,id:'dobrze'};send({phase:'question',qId:q.id},q);at(2200,()=>send({phase:'answer',qId:q.id,last:'ok',fx:{id:'f'+v,type:'ok',p:'p2',d:3},players:P.map(p=>p.id==='p2'?{...p,score:5}:p)},{...q,answer:'Król wieczoru'}))},
 pudlo(){const q={...Q,id:'pudlo'};send({phase:'question',qId:q.id},q);at(2200,()=>send({phase:'answer',qId:q.id,last:'bad',fx:{id:'f'+v,type:'bad',p:'p2',d:-3,txt:'Mózg poszedł po piwo i nie wrócił'},players:P.map(p=>p.id==='p2'?{...p,score:-1}:p)},{...q,answer:'Król wieczoru'}))},
 podium(){send({phase:'end'})}};
const T=[['hiZ','Powitanie 18+'],['hiR','Powitanie rodzinne'],['zasady','Zasady'],['selfie','Selfie'],['gracze','Przedstawienie graczy'],['kolo','Koło'],['gracz','Wybór gracza'],['kategoria','Kategoria'],['dobrze','Dobrze!'],['pudlo','Pudło'],['podium','Podium']];
const go=k=>{tm.forEach(clearTimeout);tm=[];document.querySelectorAll('.verdict,.pFly,.ptSp,.catFx,.catPick').forEach(e=>e.remove());document.getElementById('annc')?.remove();document.querySelector('.tv #stage')?.classList.remove('trapHold');if(['hiZ','hiR','podium','zasady','selfie','gracze'].includes(k))g++;S[k]()};window.__pgGo=go;
// Pułapka dla edytora: dostaje zdjęcia jednego quizu i pokazuje po 4, tak żeby po kolei przeszły wszystkie
if(window.__pul){
  let D=null,K=[],nr=0,run=0,kto=0;const q0={...Q,id:'pq'};
  const wez=()=>{const L=D.tpp;if(L.length<=4)return L;if(K.length<4){const R=L.filter(x=>!K.includes(x));for(let i=R.length;i;){const j=Math.floor(Math.random()*i--);[R[i],R[j]]=[R[j],R[i]]}K=[...K,...R]}return K.splice(0,4)};
  const czeka=u=>new Promise(ok=>{const i=new Image();i.onload=i.onerror=ok;i.src=u;setTimeout(ok,6000)});
  const stan=(F,fx)=>window.__pg.state({payload:{g:'pul',v:++v,players:P,used:[],phase:'question',qId:'pq',catId:'c',current:'p'+(kto%4+1),picker:'p'+((kto+1)%4+1),quiz:{style:D.z.style,name:D.z.name},...(fx?{fx:{id:'t'+ ++nr,type:'trap',p:'p'+(kto%4+1)}}:{}),view:{...V(q0),tpp:F,tpf:D.tpf,tpfit:D.tpfit,tpar:D.tpar,trs:D.trs}}});
  // od = od razu zdjęcia, bez pięciu sekund z królem
  window.__pulGo=async od=>{if(!D)return;const my=++run,F=wez();await Promise.all(F.map(czeka));if(my!==run)return;document.querySelectorAll('.verdict').forEach(e=>e.remove());
    document.getElementById('unlock')?.click();kto++;stan(F);await new Promise(r=>setTimeout(r,250));if(my!==run)return;stan(F,true);
    if(od)requestAnimationFrame(()=>document.querySelector('.verdict.pul')?.getAnimations({subtree:true}).forEach(a=>{a.currentTime=(+a.currentTime||0)+4500}))};
  window.__pulSet=d=>{D=d;K=[];window.__pulGo(false)};
  N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));return}
// Menu kategorii dla edytora: dostaje prawdziwe kategorie i pytania, a kafelek z podkategoriami da się otworzyć
if(window.__menu){
  let D=null,sub=null;const show=()=>{const o={phase:'category',catParent:sub,players:P,picker:'p1',current:'p2'},qz={id:D.z.id,name:D.z.name,style:D.z.style,cats:D.z.cats||null},view=window.ZQ_PV(D.cats,D.qs,qz,o);
    window.__pg.state({payload:{g:'menu',v:++v,re:v,used:[],...o,quiz:qz,view}});
    document.querySelector('.pvUp')?.remove();if(sub)document.body.insertAdjacentHTML('beforeend','<button type="button" class="pvUp">‹ Całe menu</button>')};
  window.__pvSet=d=>{D=JSON.parse(d);if(sub&&!D.cats.some(c=>c.id===sub))sub=null;show()};
  document.addEventListener('click',e=>{if(e.target.closest('.pvUp')){sub=null;return show()}const t=e.target.closest('.tile.fold');if(t){sub=t.dataset.c;show()}});
  N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));document.fonts?.ready.then(()=>dispatchEvent(new Event('resize')));return}
// Przykłady do obejrzenia (podglad.html?ruch): wejścia kategorii i żywy lew
if(window.__ruch){
  C.splice(0,C.length,...[['pn','Piłka nożna','#3ddc97','⚽'],['fo','Focus','#38bdf8','📷',{zoom:true,desc:'Zdjęcie z tak bliska, że chuja widać. Im szybciej zgadniesz, tym więcej punktów.\nNajwiększe zbliżenie = 3 pkt · Po oddaleniu = 2 pkt · Drugie oddalenie = 1 pkt'}],['wl','Wielcy ludzie','#a855f7','💬',{quote:true}],['fi','Filmy','#f59e0b','🎬'],['mu','MUZZA','#f72585','🎵',{kind:'music'}],['du','Pojedynek (1vs1)','#ef4444','⚔️',{duel:true,desc:'Wybierasz ofiarę i na zmianę wymieniacie rzeczy z tematu. 10 sekund na odpowiedź. Kto się zatnie, ten frajer.'}],['li','Licytacja','#eab308','🔨',{auc:true}],['bo','Bomba','#fb923c','💣',{bomb:true,all:true,desc:'Podajecie sobie przedmiot i każdy rzuca hasło z tematu. Bomba pierdolnie, kiedy zechce. Kto ją trzyma, kręci kołem kary.'}],['ka','Kalambury','#22c55e','✏️',{draw:true}],['kt','Kto z nas…?','#fb7185','👉',{vote:true,all:true}],['zg','Zgadnij liczbę','#94a3b8','🔢',{all:true,num:true}],['gd','Gdzie to jest?','#14b8a6','🗺️',{all:true,map:true}],['st','Do czego to służyło?','#b45309','🕰️'],['gw','Jedna gwiazdka','#facc15','⭐',{quote:true}],['pr','Prawda czy pierdolenie','#60a5fa','🤥'],['mi','Zrób taką minę','#fde047','😜',{mina:true}],['ry','Wszyscy rysują','#4ade80','🎨',{rys:true}],['te','Telepatia','#a78bfa','🧠',{tele:true}],['ty','Tyłem do TV','#f472b6','🙈',{tylem:true}],['in','Inna kategoria','#c084fc','🎯']].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o})));
  const I=['Mocny','Natka','Piter','Kinga','Bartek','Ola','Marek','Zosia'];let n=0;
  const lew=k=>{if(document.getElementById('setN')?.isConnected){n=k;return window.__pg.names({payload:{n:I.slice(0,n)}})}send({phase:'setup'});at(1300,()=>{n=k;window.__pg.names({payload:{n:I.slice(0,n)}})})};
  // Płyta: pytanie z muzyką, płyta kręci się 6 s, staje, a po odpowiedzi kręci się dalej (muzyki tu nie ma, są same obrazy)
  const pq={id:'pl',cat:'mu',text:'Co to za piosenka?',audioId:'brak.mp3',points:3},kr=(on,rev)=>{const v=document.getElementById('qimg');v?.classList.toggle('spin',on);v?.classList.toggle('rev',!!(on&&rev))};
  S.plyta=()=>{send({phase:'question',catId:'mu',qId:'pl'},pq);at(1500,()=>kr(true));at(7500,()=>kr(false));at(9000,()=>kr(true,true));at(12500,()=>kr(false))};
  const wej=(id,f)=>{send({phase:'category'});at(1500,()=>send({phase:'desc',catId:id}));if(f)at(6400,f)};
  const E=C.map(c=>[c.id,c.icon+' '+c.name.replace(' (1vs1)','')]);
  E.forEach(([id])=>S['w_'+id]=()=>wej(id));
  S.w_all=()=>{const f=i=>E[i]&&wej(E[i][0],()=>f(i+1));f(0)};
  S.lew=()=>lew(4);S.dol=()=>lew(n>7||!document.getElementById('setN')?4:n+1);
  T.splice(0,T.length,['plyta','💿 Nowa płyta'],['dol','🦁 Lew: wpisz imię'],['w_all','▶ Wszystkie wejścia'],...E.map(([id,t])=>['w_'+id,t]));
  setTimeout(()=>{document.querySelectorAll('.pgB button').forEach(b=>/^(dol|plyta)$/.test(b.dataset.k)&&b.classList.add('lw'));
    document.getElementById('unBtn')?.addEventListener('click',()=>setTimeout(()=>screen.orientation?.lock?.('landscape').catch(()=>{}),500))},0);
}
// Przykłady do obejrzenia (podglad.html?wyglad): przedstawienie graczy w trzech wersjach i ekrany 15 do 20 z raportu
if(window.__wyg){
  P.push(...[['p5','Bartek','#fb923c','🧐',1,1],['p6','Ola','#c084fc','😜',1,2]].map(([id,name,color,e,score,bad])=>{N.push([id,name,color,e]);return{id,name,color,score,st:{ok:1,bad,self:0,row:0,best:1,brow:0,trap:0}}}));
  C.find(c=>c.id==='f').name='Filmy';
  C.push(...[['fs','Emoji film','#38bdf8','😀',{parent:'f'}],['fz','Film z obrazka','#f59e0b','🖼️',{parent:'f'}],['du','Pojedynek','#ef4444','⚔️',{duel:true}],['li','Licytacja','#eab308','🔨',{auc:true}],['ty','Tyłem do TV','#38bdf8','🙈',{tylem:true}],['mp','Gdzie to jest?','#22c55e','🗺️',{all:true,map:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o})));
  const cur={current:'p1',picker:'p2'},z={quiz:{style:'zjeb',name:'Mocny Wieczór'}},qs=(cat,text,o)=>({id:'w'+cat,cat,text,points:2,...o});
  const geo={lat:49.67,lon:19.98},pins={p1:{lat:49.95,lon:20.05},p2:{lat:49.8,lon:20.45},p3:{lat:50.05,lon:20.3},p4:{lat:49.85,lon:19.6},p5:{lat:52.2,lon:21},p6:{lat:53.6,lon:18.2}};
  const wh=3,zap=(v,f)=>{window.ZQ_ZAPV=v;const pl={players:P.slice(0,wh)};send({phase:'intro',introSelfie:true,...z,...pl});at(900,()=>window.__pg.announce?.({payload:{}}));at(900+(1+wh*4.8)*1000+2900,()=>send({phase:'wheel',wheel:null,picker:null,...z,...pl}))};
  const L=['Pijesz do dna','Pokazujesz ostatnie zdjęcie z galerii, bez przewijania','Dzwonisz do mamy i mówisz, że ją kochasz','Tańczysz 20 sekund bez muzyki','+1','Mówisz komplement każdemu przy stole','−1','Robisz 10 pompek','Opowiadasz swój największy obciach','+3','Zamieniasz się koszulką z sąsiadem','−3','Śpiewasz refren ulubionej piosenki','Szot z zamkniętymi oczami','−5'],pt=L.map(t=>/^[+−]\d$/.test(t)?+t.replace('−','-'):0);
  let kk=1;
  // pułapka: zdjęcia są tu narysowane, w grze lecą zdjęcia z edytora
  const FT=[1,2,3,4].map(i=>`fx/foto${i}.svg`),pul=w=>{window.ZQ_PULV=w;const q=qs('w','Pytanie z pułapką');const o={phase:'question',qId:q.id,catId:'c',current:'p1',picker:'p2',...z};
    window.__pg.state({payload:{g:'pg'+g,v:++v,players:P,used:[],...o,fx:{id:'t'+v,type:'trap',p:'p1'},view:{...V(q),tpp:FT,tpar:{[FT[0]]:1.5,[FT[1]]:.727,[FT[2]]:1.5,[FT[3]]:1.5}}}})};
  Object.assign(S,{p1(){pul('krol')},p2(){pul('list')},p3(){pul('piwo')},p0(){pul('')},z1(){zap('krol')},z2(){zap('karta')},z3(){zap('galeria')},z0(){zap('galeria')},
    w15(){send({phase:'category',catParent:'f',...cur,...z})},
    w16(){send({phase:'question',qId:'wdu',catId:'du',...cur,...z},qs('du','Wymieniajcie stadiony piłkarskie'))},
    w16b(){const q=qs('li','Kluby w Ekstraklasie',{points:3}),o={phase:'question',qId:q.id,catId:'li',...cur,...z};send({...o,auc:{}},q);at(4500,()=>send({...o,auc:{bid:5,who:'p3'}},q));at(6500,()=>send({...o,auc:{bid:7,who:'p1'}},q))},
    w17(){const q=qs('du','Wymieniajcie stadiony piłkarskie'),o={phase:'question',qId:q.id,catId:'du',...cur,...z},d=(turn,n)=>send({...o,duel:{a:'p1',b:'p3',turn,n,tid:'t'+v}},q);d('p1',0);at(4000,()=>d('p3',1));at(8000,()=>d('p1',2))},
    w17b(){send({phase:'question',qId:'wty',catId:'ty',...cur,...z,tg:{}},qs('ty','Kserokopiarka\nHipopotam\nKolejka do lekarza',{points:1}))},
    w18(){const q=qs('mp','Gdzie leży Pcim?',{geo}),o={phase:'question',qId:q.id,catId:'mp',...cur,...z};send(o,q);const R=Object.entries(pins).map(([p,l])=>({p,km:Math.round(window.ZQ_GEO.km(l,geo))})).sort((a,b)=>a.km-b.km);
      at(4500,()=>send({...o,phase:'answer',last:'ok',pins,mapRes:R},{...q,answer:'Pcim'}))},
    w19(){send({phase:'end',...z})},
    w20(){send({phase:'question',qId:'wmp',catId:'mp',...cur,...z},qs('mp','Gdzie leży Pcim?',{geo}));at(700,()=>{kk=kk===1?4:kk===4?10:1;send({phase:'question',qId:'wmp',catId:'mp',...cur,...z,pen:{id:'k'+v,p:'p2',list:L,pt,k:kk,d:pt[kk]}},qs('mp','Gdzie leży Pcim?',{geo}))})}});
  const U=[['p1','👑 1. Rozkaz króla','wybrana, już w grze'],['p2','📜 2. List gończy','plakat i pieczątka'],['p3','🍺 3. Zalewa nas piwo','ekran jak kufel']],
    A=[['z1','🎭 1. Wejście króla','kurtyna, reflektor i korona'],['z2','🃏 2. Karta postaci','karta ze statystykami'],['z3','🖼️ 3. Galeria królewska','wybrana, już w grze']],
    W=[['w15','15. Podkategorie'],['w16','16. Wybór rywala'],['w16b','16. Licytacja'],['w17','17. Pojedynek'],['w17b','17. Tyłem do TV'],['w18','18. Mapa'],['w19','19. Podium'],['w20','20. Koło kary']],
    bt=([k,t,d])=>`<button type="button" data-k="${k}">${t}${d?`<small>${d}</small>`:''}</button>`;
  document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>Pułapka, trzy wersje</h1><div class="g">${U.map(bt).join('')}</div><h1>Przedstawienie graczy, trzy wersje</h1><div class="g">${A.map(bt).join('')}</div><h1>Nowe ekrany, już w grze</h1><div>${W.map(bt).join('')}</div></div><div class="wyC" hidden><button type="button" data-m>☰ Menu</button><button type="button" data-t></button></div>`);
  const M=document.getElementById('wyM'),K=document.querySelector('.wyC');let last=null,now=false;
  const play=()=>{window.ZQ_W3=!now;document.documentElement.classList.toggle('w3',!now);K.querySelector('[data-t]').textContent=now?'✨ Pokaż nowe':'↺ Pokaż, jak było';document.getElementById('penOv')?.remove();document.querySelector('.tv #stage')?.replaceChildren();g++;go(now&&last[0]==='z'?'z0':now&&last[0]==='p'?'p0':last)};
  M.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;document.getElementById('unBtn')?.click();last=b.dataset.k;now=false;M.hidden=true;K.hidden=false;play();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
  K.addEventListener('click',e=>{if(e.target.closest('[data-m]')){tm.forEach(clearTimeout);tm=[];document.getElementById('annc')?.remove();document.getElementById('penOv')?.remove();M.hidden=false;K.hidden=true}else if(e.target.closest('[data-t]')){now=!now;play()}});
}
const B=document.getElementById('pgB');for(const [k,t] of T){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.k=k;b.onclick=()=>{document.getElementById('unBtn')?.click();b.blur();go(k)};B.append(b)}
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));send({phase:'ready'});document.getElementById('unBtn')?.addEventListener('click',()=>setTimeout(()=>{if(!g&&!window.__ruch&&!window.__wyg)go('hiZ')},400))},300);
})();
