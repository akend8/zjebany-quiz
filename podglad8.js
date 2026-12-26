// Siedem poprawek wyglądu do obejrzenia (podglad.html?wyglad2): menu na start i przełącznik „jak było” / „nowe”
(()=>{
const I=[['p1','Mocny','#ff4d6d','😎',5],['p2','Natka','#ffd23f','🤪',12],['p3','Piter z Radomia','#3ddc97','🥴',3],['p4','Kinga','#4cc9f0','🤠',7],['p5','Bartek','#fb923c','🧐',9],['p6','Ola','#c084fc','😜',-2],['p7','Wujek Staszek','#94a3b8','🥸',4],['p8','Zosia','#f472b6','🤓',8],['p9','Marek','#a3e635','🤡',6]];
const face=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
const P=I.map(([id,name,color,,score])=>({id,name,color,score,st:{ok:2,bad:1,self:0,row:0,best:1,brow:0,trap:0}}));
const C=[['vo','Kto z nas…?','#fb7185','🗳️',{vote:true,all:true}],['nu','Zgadnij liczbę','#94a3b8','🔢',{num:true,all:true}],['mi','Zrób taką minę','#fde047','😜',{mina:true,all:true}],['ma','Gdzie to jest?','#22c55e','🗺️',{map:true,all:true}],['sz','Szpieg','#38bdf8','🕵️',{szp:true,all:true}],['zq-prawda','Prawda czy pierdolenie','#0f9d8a','🤥'],['wi','Wielcy ludzie','#a855f7','💬'],['zq-emoji','Emoji film','#f59e0b','🎬'],['ks','Kalambury','#22c55e','✏️',{draw:true}]].map(([id,name,color,icon,o])=>({id,name,color,icon,parent:'',...o}));
const V=q=>({cats:C,avail:C.map((c,i)=>({id:c.id,n:6+i})),q:q||null,pre:[],quiz:{name:'Mocny Wieczór'}});
let v=1,g=0,tm=[],n=6;const send=(o,q)=>window.__pg.state({payload:{g:'w'+g,v:++v,players:P.slice(0,n),used:[],current:'p1',picker:'p2',traps:[],quiz:{style:'zjeb',name:'Mocny Wieczór'},...o,view:V(q)}});
const at=(ms,f)=>tm.push(setTimeout(f,ms)),Q=(cat,text,o)=>({id:'q'+cat+g,cat,text,points:2,...o});
// odpowiedzi z telefonów przychodzą po kolei, żeby było widać, jak zapalają się twarze
const fon=(cat,text,key,val,o={})=>{const q=Q(cat,text,o),b={phase:'question',qId:q.id,catId:cat},got={};send({...b,[key]:{}},q);P.slice(0,n).forEach((p,i)=>at(1800+i*800,()=>{got[p.id]=val(i);send({...b,[key]:{...got}},q)}))};
const tg=(cat,text,key,base={})=>{const q=Q(cat,text),b={phase:'question',qId:q.id,catId:cat},got={};send({...b,tg:{...base,[key]:{}}},q);P.slice(0,n).forEach((p,i)=>at(1800+i*800,()=>{got[p.id]=1;send({...b,tg:{...base,[key]:{...got}}},q)}))};
const wynik=(ok,d)=>{const q=Q('zq-emoji','🏠🎄👦😱'),b={qId:q.id,catId:'zq-emoji'};send({phase:'question',...b},q);at(1800,()=>send({phase:'answer',...b,last:ok?'ok':'bad',fx:{id:'f'+v,type:ok?'ok':'bad',p:'p1',d,txt:ok?'':'Mózg poszedł po piwo i nie wrócił'},players:P.slice(0,n).map(p=>p.id==='p1'?{...p,score:p.score+d}:p)},{...q,answer:'Kevin sam w domu'}))};
const L=['Pijesz do dna','Pokazujesz ostatnie zdjęcie z galerii, bez przewijania','Dzwonisz do mamy i mówisz, że ją kochasz','Tańczysz 20 sekund bez muzyki','+1','Mówisz komplement każdemu przy stole','−1','Robisz 10 pompek','Opowiadasz swój największy obciach','+3','Zamieniasz się koszulką z sąsiadem','−3','Śpiewasz refren ulubionej piosenki','Szot z zamkniętymi oczami','−5'],pt=L.map(t=>/^[+−]\d$/.test(t)?+t.replace('−','-'):0);
const kara=k=>{const q=Q('wi','Kto to powiedział?');send({phase:'question',qId:q.id,catId:'wi'},q);at(600,()=>send({phase:'question',qId:q.id,catId:'wi',pen:{id:'k'+v,p:'p1',list:L,pt,k,d:pt[k]}},q))};
const S={
 f1(){fon('vo','Kto z nas pierwszy zaśnie przy stole?','votes',i=>P[(i*2+1)%n].id)},
 f2(){fon('nu','Ile schodów ma Pałac Kultury?','guesses',i=>1000+i*300)},
 f3(){tg('mi','Teściowa wchodzi bez pukania','sent')},
 f4(){fon('ma','Gdzie leży Pcim?','pins',i=>({lat:50+i*.4,lon:18+i*.5}),{geo:{lat:49.75,lon:19.97}})},
 f5(){tg('sz','','seen',{st:'deal',out:[]})},
 d1(){wynik(true,3)},d2(){wynik(false,-3)},
 s1(){send({phase:'category'})},s2(){n=9;send({phase:'category'})},
 k1(){send({phase:'wheel',wheel:null,picker:null});at(1600,()=>send({phase:'wheel',wheel:{target:'p3',spin:'s'+v},picker:null}))},
 p1(){const q=Q('zq-prawda','Kleopatra żyła bliżej czasów iPhone’a niż budowy Wielkiej Piramidy.',{opts:['Prawda','Pierdolenie']}),b={qId:q.id,catId:q.cat};send({phase:'question',...b},q);at(3200,()=>send({phase:'answer',...b,optPick:0,last:'ok',fx:{id:'f'+v,type:'ok',p:'p1',d:2},players:P.slice(0,n).map(p=>p.id==='p1'?{...p,score:p.score+2}:p)},{...q,optOk:0,answer:'Prawda',why:'Piramida była dla niej starsza niż ona dla nas.'}))},
 z1(){kara(1)},z2(){kara(9)}};
const M=[['1. Gry z telefonami',[['f1','🗳️ Kto z nas'],['f2','🔢 Zgadnij liczbę'],['f3','😜 Miny'],['f4','🗺️ Mapa'],['f5','🕵️ Szpieg']]],['2. Dobrze, źle i odpowiedź',[['d1','👍 Dobrze'],['d2','👎 Źle']]],['3. Pasek punktów',[['s1','6 graczy'],['s2','9 graczy']]],['4. Koło fortuny',[['k1','🎡 Zakręć']]],['5. Prawda czy pierdolenie',[['p1','🤥 Pytanie i odpowiedź']]],['7. Wynik koła kary',[['z1','🥃 Kara'],['z2','🎉 Punkty']]],['8. Pilot',[['pil','📱 Pilot']]]];
document.body.insertAdjacentHTML('beforeend',`<div id="wyM">${M.map(([t,B])=>`<h1>${t}</h1><div class="g">${B.map(([k,x])=>`<button type="button" data-k="${k}">${x}</button>`).join('')}</div>`).join('')}</div><div class="wyC" hidden><button type="button" data-m>☰ Menu</button><button type="button" data-t></button></div><div class="pil8" hidden><img alt="Pilot"></div>`);
const E=document.getElementById('wyM'),K=document.querySelector('.wyC'),X=document.querySelector('.pil8');let last=null,old=false;
const clean=()=>{tm.forEach(clearTimeout);tm=[];document.querySelectorAll('.verdict,.pFly,.ptSp,#penOv').forEach(e=>e.remove())};
const play=()=>{clean();X.hidden=last!=='pil';window.ZQ_W4=!old;document.documentElement.classList.toggle('w4',!old);K.querySelector('[data-t]').textContent=old?'✨ Pokaż nowe':'↺ Pokaż, jak było';if(last==='pil'){X.firstChild.src='fx/pilot-'+(old?'bylo':'nowy')+'.webp';return}document.querySelector('.tv #stage')?.replaceChildren();g++;n=6;S[last]()};window.__w8={play:(k,o)=>{last=k;old=!!o;E.hidden=true;K.hidden=false;play()}};
const menu=()=>{clean();E.hidden=false;K.hidden=true;X.hidden=true};
E.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;document.getElementById('unBtn')?.click();last=b.dataset.k;old=false;E.hidden=true;K.hidden=false;play();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
K.addEventListener('click',e=>{if(e.target.closest('[data-m]'))menu();else if(e.target.closest('[data-t]')){old=!old;play()}});
setTimeout(()=>{I.forEach(x=>window.__pg.pic?.({payload:{name:x[1],img:face(x[3])}}));send({phase:'ready'})},300);
})();
