// Sceny do podglądu nowego wyglądu (podglad.html)
(()=>{
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠']];
const face=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color],i)=>({id,name,color,score:[5,2,3,0][i],st:{ok:3-i,bad:i*2,self:i===1?3:0,row:0,best:i===0?4:1,brow:0,trap:i===2?2:0}}));
const C=[['a','Piłka nożna','#3ddc97','⚽'],['b','Szybkie ucho','#f72585','🎵',{kind:'music'}],['c','Znani Nieznani','#fb923c','🕵️'],['d','Wielcy ludzie','#a855f7','💬',{quote:true}],['e','Zgadnij liczbę','#94a3b8','🔢',{all:true,num:true}],['f','Film z obrazka','#38bdf8','🎬'],['g','Gdzie to jest?','#22c55e','🗺️',{all:true}],['h','Kalambury','#f59e0b','✏️'],['i','Bomba','#ef4444','💣',{all:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o}));
const Q={id:'q1',cat:'c',text:'Kto to jest?',imageId:'krol.webp',points:3};
const V=(q)=>({cats:C,avail:C.map((c,i)=>({id:c.id,n:4+i})),q:q||null,pre:['krol.webp'],quiz:{name:'Podgląd'}});
let v=1,g=0,tm=[];const send=(o,q)=>window.__pg.state({payload:{g:'pg'+g,v:++v,players:P,used:[],picker:'p1',current:'p2',quiz:{style:'zjeb',name:'Podgląd'},...o,view:V(q)}});
// Propozycje powitań do wyboru; w grze działa pierwsza z każdej listy (HELLO w game.js)
const HI={zjeb:[null,
 ['Siema zjeby!','Piłka, muza, filmy i wasze brudne sekrety. Po tym quizie połowa z was przestanie się do siebie odzywać, a druga połowa będzie miała kaca.','Zaraz zasady, skupcie się choć raz'],
 ['No siema, zjeby!','Proste: ja pytam, wy pierdolicie głupoty, a punkty dostaje ten, kto przypadkiem trafi. Najlepszy zostaje królem wieczoru, najgorszy zostaje zjebem.','Zaraz zasady, polejcie sobie'],
 ['Siema zjeby!','To quiz dla ludzi, którzy myślą, że są mądrzy. Za chwilę wyjdzie, kto tu ma mózg, a kto tylko miejsce na czapkę.','Zaraz zasady, nie zaśnijcie']],
family:[null,
 ['Witajcie!','Dziś sprawdzimy, kto w tej rodzinie naprawdę wszystko wie, a kto tylko tak mówi. Nagrodą jest chwała do następnego spotkania.','Za chwilę krótkie zasady'],
 ['Kochana rodzinko!','Talerze na bok, uszy do góry! Przed nami quiz dla małych i dużych. Nie ma ocen, nie ma dwójek, są za to punkty i dużo śmiechu.','Za chwilę krótkie zasady'],
 ['Dobry wieczór!','Zapraszamy na teleturniej, w którym każdy jest gwiazdą. Każdy odpowie, każdy się pośmieje, a wygra tylko jeden.','Zaraz zasady, prosimy o ciszę na sali']]};
const hiN={zjeb:-1,family:-1};
const hi=(st,key,t)=>{const n=hiN[st]=(hiN[st]+1)%HI[st].length;window.ZQ_HELLO=HI[st][n];send({phase:'intro',introHi:true,quiz:{style:st,name:'Podgląd'}});const b=document.querySelector(`#pgB [data-k="${key}"]`);if(b)b.textContent=`${t} ${n+1}/${HI[st].length}`};
const at=(ms,f)=>tm.push(setTimeout(f,ms));
const S={
 hiZ(){hi('zjeb','hiZ','Powitanie 18+')},
 hiR(){hi('family','hiR','Powitanie rodzinne')},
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
const go=k=>{tm.forEach(clearTimeout);tm=[];document.querySelectorAll('.verdict,.pFly,.ptSp').forEach(e=>e.remove());document.getElementById('annc')?.remove();if(['hiZ','hiR','podium','zasady','selfie','gracze'].includes(k))g++;S[k]()};window.__pgGo=go;
const B=document.getElementById('pgB');for(const [k,t] of T){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.k=k;b.onclick=()=>{document.getElementById('unBtn')?.click();b.blur();go(k)};B.append(b)}
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));send({phase:'ready'});document.getElementById('unBtn')?.addEventListener('click',()=>setTimeout(()=>go('hiZ'),400))},300);
})();
