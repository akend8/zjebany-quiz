// Nowe przejścia i efekty do obejrzenia (podglad.html?efekty): menu na start i przełącznik „jak było” / „nowe”
(()=>{
const I=[['p1','Mocny','#ff4d6d','😎',9],['p2','Natka','#ffd23f','🤪',11],['p3','Piter','#3ddc97','🥴',3],['p4','Kinga','#4cc9f0','🤠',7],['p5','Bartek','#fb923c','🧐',5],['p6','Ola','#c084fc','😜',2]];
const buzia=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
const nowi=()=>I.map(([id,name,color,,score])=>({id,name,color,score,st:{ok:2,bad:1,self:0,row:0,best:1,brow:0,trap:0}}));
const C=[['zq-emoji','Emoji film','#f59e0b','🎬'],['wi','Wielcy ludzie','#a855f7','💬'],['zq-prawda','Prawda czy pierdolenie','#0f9d8a','🤥'],['vo','Kto z nas…?','#fb7185','🗳️',{vote:true,all:true}],['ma','Gdzie to jest?','#22c55e','🗺️',{map:true,all:true}],['sz','Szpieg','#38bdf8','🕵️',{szp:true,all:true}],['ks','Kalambury','#84cc16','✏️',{draw:true}],['mi','Zrób taką minę','#fde047','😜',{mina:true,all:true}],['nu','Zgadnij liczbę','#94a3b8','🔢',{num:true,all:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o}));
const V=q=>({cats:C,avail:C.map((c,i)=>({id:c.id,n:6+i})),q:q||null,pre:[],quiz:{name:'Mocny Wieczór'}}),EF=window.ZQ_EF;
window.ZQ_W4=true;document.documentElement.classList.add('w4');
let v=1,g=0,tm=[],P=nowi();const send=(o,q)=>window.__pg.state({payload:{g:'e'+g,v:++v,players:P.map(p=>({...p,st:{...p.st}})),used:[],current:'p1',picker:'p2',traps:[],quiz:{style:'zjeb',name:'Mocny Wieczór'},...o,view:V(q)}});
const at=(ms,f)=>tm.push(setTimeout(f,ms));
const PYT=[['🏠🎄👦😱','Kevin sam w domu'],['🚢🧊💔','Titanic'],['🦁👑','Król Lew']];let nr=0;
// jedna odpowiedź: kto, ile punktów i co ma się stać potem
const odp=(kto,d,{t=700,row,dalej}={})=>{const [text,answer]=PYT[nr++%3],q={id:'q'+g+'-'+nr,cat:'zq-emoji',text,points:3},b={qId:q.id,catId:'zq-emoji',current:kto[0]};
  at(t,()=>send({phase:'question',...b},q));
  at(t+2300,()=>{P.forEach(p=>{if(kto.includes(p.id)){p.score+=d;p.st.row=d>0?row||p.st.row+1:0}});send({phase:'answer',...b,last:d>0?'ok':'bad',fx:{id:'f'+v,type:d>0?'ok':'bad',p:kto[0],also:kto.slice(1),d,txt:d>0?'':'Mózg poszedł po piwo i nie wrócił'}},{...q,answer})});
  if(dalej)at(t+2300+dalej,()=>send({phase:'category',current:kto[0]}))};
const przejscie=()=>{EF.monety=EF.korona=EF.seria=0;const q={id:'t'+g,cat:'zq-emoji',text:'🏠🎄👦😱',points:3},b={qId:q.id,catId:q.cat};send({phase:'question',...b},q);at(1300,()=>send({phase:'answer',...b,last:'ok'},{...q,answer:'Kevin sam w domu'}));at(3300,()=>send({phase:'category'}))};
const twarze=()=>P.map(p=>({html:window.__pg.kit.face(p),imie:p.name}));
const S={
 t1(){EF.przejscie='ostrza';przejscie()},t2(){EF.przejscie='karty';przejscie()},t3(){EF.przejscie='proporce';przejscie()},
 m1(){EF.monety=1;odp(['p3'],3)},m2(){EF.monety=1;odp(['p3','p4','p5','p6'],2)},m3(){EF.monety=1;odp(['p4'],-3)},
 k1(){EF.monety=EF.korona=1;odp(['p1'],3)},
 s1(){EF.monety=EF.seria=1;P[3].st.row=2;odp(['p4'],2)},s2(){EF.monety=EF.seria=1;P[3].st.row=4;odp(['p4'],-2)},
 w1(){EF.przejscie='ostrza';EF.monety=EF.korona=EF.seria=1;P[0].st.row=2;odp(['p1'],3,{dalej:8200})},
 n1(){const q={id:'n'+g,cat:'zq-emoji',text:'🏠🎄👦😱',points:3};send({phase:'question',qId:q.id,catId:q.cat},q);ZQ_SYL.grzej();const ile=16;ZQ_SYL.zegar(Date.now()+ile*1000);at(4000,()=>{ZQ_SYL.zegar(0);ZQ_SYL.odlicz({zostalo:ile-4,twarze:twarze(),sfx:window.__pg.kit.sfx,trwa:20})})},
};
const M=[['1. Przejście po odpowiedzi, trzy do wyboru',[['t1','⚔️ Złote ostrza'],['t2','🃏 Talia kart'],['t3','🚩 Proporce']]],['2. Punkty jako złote monety',[['m1','🪙 +3'],['m2','🪙 Cztery osoby po +2'],['m3','💸 −3']]],['3. Korona zmienia głowę',[['k1','👑 Nowy lider']]],['4. Trzy dobre z rzędu',[['s1','🔥 Seria w ogniu'],['s2','🧯 Koniec serii']]],['Wszystko razem',[['w1','✨ 1, 2, 3 i 4 naraz']]],['5. Sylwester',[['n1','🎆 Odliczanie do północy']]]];
document.body.insertAdjacentHTML('beforeend',`<div id="wyM">${M.map(([t,B])=>`<h1>${t}</h1><div class="g">${B.map(([k,x])=>`<button type="button" data-k="${k}">${x}</button>`).join('')}</div>`).join('')}</div><div class="wyC" hidden><button type="button" data-m>☰ Menu</button><button type="button" data-p>↻ Jeszcze raz</button><button type="button" data-t></button></div>`);
const E=document.getElementById('wyM'),K=document.querySelector('.wyC');let last=null,old=false;
const clean=()=>{tm.forEach(clearTimeout);tm=[];EF.stop();ZQ_SYL.stop();ZQ_SYL.zegar(0);document.querySelectorAll('.verdict,.pFly,.ptSp,.ldrMsg').forEach(e=>e.remove())};
const play=()=>{clean();EF.przejscie='';EF.monety=EF.korona=EF.seria=0;const t=K.querySelector('[data-t]');t.hidden=last==='n1';t.textContent=old?'✨ Pokaż nowe':'↺ Pokaż, jak było';
  // nowa rozgrywka: najpierw spokojny ekran z tablicą punktów, żeby pierwszy efekt nie zlał się z wejściem
  g++;nr=0;P=nowi();S[last]();if(old){EF.przejscie='';EF.monety=EF.korona=EF.seria=0}};
window.__w12={play:(k,o)=>{last=k;old=!!o;E.hidden=true;K.hidden=false;play()},EF};
E.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;document.getElementById('unBtn')?.click();last=b.dataset.k;old=false;E.hidden=true;K.hidden=false;play();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
K.addEventListener('click',e=>{if(e.target.closest('[data-m]')){clean();E.hidden=false;K.hidden=true}else if(e.target.closest('[data-p]'))play();else if(e.target.closest('[data-t]')){old=!old;play()}});
setTimeout(()=>{I.forEach(x=>window.__pg.pic?.({payload:{name:x[1],img:buzia(x[3])}}));send({phase:'ready'})},300);
})();
