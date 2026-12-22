// Sceny do podglądu nowego wyglądu (podglad.html)
(()=>{
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠']];
const face=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color],i)=>({id,name,color,score:[5,2,3,0][i],st:{ok:3-i,bad:i*2,self:i===1?3:0,row:0,best:i===0?4:1,brow:0,trap:i===2?2:0}}));
const C=[['a','Piłka nożna','#3ddc97','⚽'],['b','Szybkie ucho','#f72585','🎵',{kind:'music'}],['c','Znani Nieznani','#fb923c','🕵️'],['d','Wielcy ludzie','#a855f7','💬',{quote:true}],['e','Zgadnij liczbę','#94a3b8','🔢',{all:true,num:true}],['f','Film z obrazka','#38bdf8','🎬'],['g','Gdzie to jest?','#22c55e','🗺️',{all:true}],['h','Kalambury','#f59e0b','✏️'],['i','Bomba','#ef4444','💣',{all:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o}));
const Q={id:'q1',cat:'c',text:'Kto to jest?',imageId:'krol.webp',points:3};
const V=(q)=>({cats:C,avail:C.map((c,i)=>({id:c.id,n:4+i})),q:q||null,pre:['krol.webp'],quiz:{name:'Podgląd'}});
let v=1,g=0,tm=[];const send=(o,q)=>window.__pg.state({payload:{g:'pg'+g,v:++v,players:P,used:[],picker:'p1',current:'p2',quiz:{style:'zjeb',name:'Podgląd'},...o,view:V(q)}});
const at=(ms,f)=>tm.push(setTimeout(f,ms));
const S={
 zasady(){send({phase:'intro'})},
 selfie(){send({phase:'intro',introSelfie:true})},
 gracze(){send({phase:'intro',introSelfie:true});at(1200,()=>window.__pg.announce?.({payload:{}}));at(1200+(.4+4*4.8)*1000+2900,()=>S.kolo())},
 gracz(){send({phase:'pick'})},
 kategoria(){send({phase:'category'});at(2600,()=>send({phase:'desc',catId:'b'}))},
 kolo(){send({phase:'wheel',wheel:null,picker:null});at(900,()=>send({phase:'wheel',wheel:{target:'p3',spin:'s'+v},picker:null}))},
 dobrze(){send({phase:'question',qId:'q1'},Q);at(2200,()=>send({phase:'answer',qId:'q1',last:'ok',fx:{id:'f'+v,type:'ok',p:'p2',d:3},players:P.map(p=>p.id==='p2'?{...p,score:5}:p)},{...Q,answer:'Król wieczoru'}))},
 pudlo(){send({phase:'question',qId:'q1'},Q);at(2200,()=>send({phase:'answer',qId:'q1',last:'bad',fx:{id:'f'+v,type:'bad',p:'p2',d:-3,txt:'Mózg poszedł po piwo i nie wrócił'},players:P.map(p=>p.id==='p2'?{...p,score:-1}:p)},{...Q,answer:'Król wieczoru'}))},
 podium(){send({phase:'end'})}};
const T=[['zasady','Zasady'],['selfie','Selfie'],['gracze','Przedstawienie graczy'],['kolo','Koło'],['gracz','Wybór gracza'],['kategoria','Kategoria'],['dobrze','Dobrze!'],['pudlo','Pudło'],['podium','Podium']];
const go=k=>{tm.forEach(clearTimeout);tm=[];document.querySelectorAll('.verdict,.pFly,.ptSp').forEach(e=>e.remove());document.getElementById('annc')?.remove();if(['podium','zasady','selfie','gracze'].includes(k))g++;S[k]()};window.__pgGo=go;
const B=document.getElementById('pgB');for(const [k,t] of T){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{document.getElementById('unBtn')?.click();b.blur();go(k)};B.append(b)}
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:face(n[3])}}));send({phase:'ready'});document.getElementById('unBtn')?.addEventListener('click',()=>setTimeout(()=>go('zasady'),400))},300);
})();
