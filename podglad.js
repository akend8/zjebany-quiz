// Sceny do podglądu nowego wyglądu (podglad.html)
(()=>{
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
const go=k=>{tm.forEach(clearTimeout);tm=[];document.querySelectorAll('.verdict,.pFly,.ptSp,.catFx,.catPick').forEach(e=>e.remove());document.getElementById('annc')?.remove();if(['hiZ','hiR','podium','zasady','selfie','gracze'].includes(k))g++;S[k]()};window.__pgGo=go;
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
  C.splice(0,C.length,...[['pn','Piłka nożna','#3ddc97','⚽'],['fo','Focus','#38bdf8','📷',{zoom:true,desc:'Zdjęcie z tak bliska, że chuja widać. Im szybciej zgadniesz, tym więcej punktów.\nNajwiększe zbliżenie = 3 pkt · Po oddaleniu = 2 pkt · Drugie oddalenie = 1 pkt'}],['wl','Wielcy ludzie','#a855f7','💬',{quote:true}],['fi','Filmy','#f59e0b','🎬'],['mu','MUZZA','#f72585','🎵',{kind:'music'}],['du','Pojedynek (1vs1)','#ef4444','⚔️',{duel:true,desc:'Wybierasz ofiarę i na zmianę wymieniacie rzeczy z tematu. 10 sekund na odpowiedź. Kto się zatnie, ten frajer.'}],['bo','Bomba','#fb923c','💣',{bomb:true,all:true,desc:'Podajecie sobie przedmiot i każdy rzuca hasło z tematu. Bomba pierdolnie, kiedy zechce. Kto ją trzyma, kręci kołem kary.'}],['ka','Kalambury','#22c55e','✏️'],['li','Zgadnij liczbę','#94a3b8','🔢',{all:true,num:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o})));
  const M=[['p5','Bartek','#a78bfa','🥸'],['p6','Ola','#fb7185','😇'],['p7','Marek','#34d399','🤓'],['p8','Zosia','#fbbf24','🤩']],all=P.slice();
  M.forEach(([id,name,color])=>all.push({id,name,color,score:0,st:{}}));let n=4;
  const lew=()=>{P.splice(0,P.length,...all.slice(0,4));send({phase:'ready'});const b=document.querySelector('.readyP');if(!b)return;[...b.children].slice(n).forEach(e=>e.remove());
    while(b.children.length<n){const p=all[b.children.length],e=document.createElement('span');e.style.cssText=`--c:${p.color};animation-delay:.05s`;e.textContent=p.name;b.append(e)}};
  const brzdek=()=>{try{const x=window.__brz||(window.__brz=new AudioContext()),t=x.currentTime+.8;[2093,3136,4699].forEach((f,i)=>{const o=x.createOscillator(),g=x.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.07-i*.018,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+1.1-i*.25);o.connect(g).connect(x.destination);o.start(t);o.stop(t+1.2)})}catch{}};
  const wej=(id,f)=>{P.splice(0,P.length,...all.slice(0,4));send({phase:'category'});at(1500,()=>send({phase:'desc',catId:id}));if(f)at(6400,f)};
  const E=[['fi','🎬 Filmy'],['mu','🎵 MUZZA'],['bo','💣 Bomba'],['pn','⚽ Piłka nożna'],['fo','📷 Focus'],['du','⚔️ Pojedynek']];
  E.forEach(([id])=>S['w_'+id]=()=>wej(id));
  S.w_all=()=>{const f=i=>E[i]&&wej(E[i][0],()=>f(i+1));f(0)};
  S.lew=()=>{n=4;lew()};S.dol=()=>{const st=document.getElementById('krolP')?.classList.contains('on');if(!st){n=4;lew();return at(1500,()=>S.dol())}n=n>7?4:n+1;lew();at(150,()=>window.ZQ_LEW.toast(brzdek))};
  T.splice(0,T.length,...E.map(([id,t])=>['w_'+id,t]),['w_all','▶ Wszystkie'],['lew','🦁 Lew'],['dol','👋 Ktoś dołącza']);
  setTimeout(()=>{window.ZQ_LEW.start();document.querySelectorAll('.pgB button').forEach(b=>/^(lew|dol)$/.test(b.dataset.k)&&b.classList.add('lw'));
    document.getElementById('unBtn')?.addEventListener('click',()=>setTimeout(()=>screen.orientation?.lock?.('landscape').catch(()=>{}),500))},0);
}
const B=document.getElementById('pgB');for(const [k,t] of T){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.k=k;b.onclick=()=>{document.getElementById('unBtn')?.click();b.blur();go(k)};B.append(b)}
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));send({phase:'ready'});document.getElementById('unBtn')?.addEventListener('click',()=>setTimeout(()=>{if(!g&&!window.__ruch)go('hiZ')},400))},300);
})();
