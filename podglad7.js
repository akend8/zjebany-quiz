// Ostatnia runda w czterech wyglądach i trzy zakończenia do wypróbowania (podglad.html?final): na dole przyciski jak na pilocie, osobno Twój telefon. Nie ma jej jeszcze w grze.
(()=>{
if(!window.__final)return;
const e=window.ZQ_C4.kit.e,$=s=>document.querySelector(s),{sfx,face}=window.__pg.kit;window.ZQ_C4.sfx=sfx;
// id, imię, kolor, buźka, punkty z gry
const N=[['m','Mocny','#ff4d6d','😎',9],['u','Wujek','#e9b949','🧔',21],['k','Kinga','#4cc9f0','🤠',16],['p','Piter','#3ddc97','🥴',14],['n','Natka','#ffd23f','🤪',8],['s','Seba','#c77dff','😜',6]];
const XL=[...N,['a','Ciocia Halina','#ff9f1c','👵',13],['b','Bartek','#80ed99','🤓',12],['c','Aleksandra','#f15bb5','😇',11],['d','Dziadek','#9bf6ff','👴',7],['f','Zosia','#ffadad','👧',5],['g','Olek','#a0c4ff','👦',3]];
const pic=x=>{const c=document.createElement('canvas');c.width=c.height=260;const k=c.getContext('2d');k.font='220px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(x,130,142);return c.toDataURL('image/png')};
const QS=[['Ile kości ma dorosły człowiek?',['106','206','306','406'],1],['Z czego robi się tequilę?',['Z kaktusa','Z kukurydzy','Z agawy','Z trzciny cukrowej'],2],['Ile serc ma ośmiornica?',['Jedno','Dwa','Trzy','Osiem'],2],['W którym roku Polska weszła do Unii Europejskiej?',['1999','2002','2004','2007'],2],['Z iloma państwami graniczy Polska?',['Z 5','Z 6','Z 7','Z 8'],2],['Ile strun ma zwykła gitara?',['4','5','6','8'],2],['Która planeta jest największa?',['Saturn','Jowisz','Neptun','Ziemia'],1],['Jaki pierwiastek ma symbol Fe?',['Fluor','Fosfor','Żelazo','Złoto'],2]];
// Co robią pozostali: d = dobrze, z = źle
const SC={u:'dzddzdzd',k:'ddzdzddd',p:'zdzddzdd',n:'dddzdzdd',s:'zdzddddz',a:'dzdzdzdd',b:'zddzddzd',c:'dzdzddzd',d:'zzddzddz',f:'ddzzdddz',g:'zdddzzdd'};
const SENT=[['u',3.4],['k',2.6],['p',5.2],['n',4.1],['s',6.6],['a',7.4],['b',3.1],['c',4.8],['d',8.3],['f',2.2],['g',5.9]];
let t=null,m={},L=[],tm=[],mode='',big=false;const VN={schody:1,kufle:2,mur:1,droga:3};
const at=(ms,f)=>tm.push(setTimeout(f,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
const box=()=>{let b=$('.fnB');if(!b){($('.tv')||document.body).insertAdjacentHTML('beforeend','<div class="fnB"></div>');b=$('.fnB')}return b};
const paint=()=>{const d=window.ZQ_FINAL.show(box(),t);bar();return d};
const best=P=>P.reduce((a,b)=>b.pts>a.pts?b:a);
const men=()=>(big?XL:N).map(([id,name,color,,pts])=>({id,name,color,pts,pos:0,face:face({id,name,color,score:0})})).sort((a,b)=>b.pts-a.pts);
let nal=0;function start(k,v,nl=0){clr();nal=nl;mode=[k,v,nl];m={};window.ZQ_FINAL&&box().querySelector('.tS')?.__stop?.();box().replaceChildren();const P=men(),fam=/[?&]rodzinny/.test(location.search);
  if(v){P.forEach((p,i)=>p.pos=[6,7,5,8,4,7][i%6]);t={ph:'go',look:k,pl:P,no:7,fam,v};crown(P[3].id);return}
  t={ph:'start',look:k,nal,v:VN[k],pl:P,no:0,fam};if(KU)P.forEach((p,i)=>p.pos=[3,2,1,0,2,1][i%6]);paint()}
const nx=o=>({look:t.look,nal,v:t.v,fam:t.fam,pl:t.pl,no:t.no,...o}),dbl=p=>window.ZQ_FINAL.dbl(t.pl,p);
function ask(){clr();const q=QS[t.no%QS.length];m.my=null;m.q=q;t.pl.forEach(p=>p.d=0);t=nx({ph:'q',no:t.no+1,text:q[0],opts:q[1],t0:Date.now(),len:20,sent:[],duel:t.duel});sfx.whoosh();paint();
  SENT.forEach(([id,s])=>{if(t.duel?t.duel.includes(id):t.pl.some(p=>p.id===id))at(s*1000,()=>sent(id))})}
const sent=id=>{if(t.ph==='q'&&!t.sent.includes(id)){t.sent=[...t.sent,id];sfx.tick();paint()}};
function show(){clr();const pick={},n=t.no-1,ok=m.q[2],bad=(ok+1+n)%4===ok?(ok+1)%4:(ok+1+n)%4;
  t.pl.forEach((p,i)=>{if(t.duel&&!t.duel.includes(p.id))return;if(p.id==='m'){if(m.my!=null)pick.m=m.my;return}const c=t.duel?'z':SC[p.id][n%8];pick[p.id]=c==='d'?ok:(bad+(i%3?0:1))%4===ok?bad:(bad+(i%3?0:1))%4});
  t={...t,ph:'show',ok,pick,sent:[]};paint();sfx[pick.m===ok?'ok':pick.m==null?'whoosh':'bad']()}
function go(){const w=[];
  if(t.duel){const R=t.duel.filter(id=>t.pick[id]===t.ok);t.pl.forEach(p=>p.d=0);t=nx({ph:'go',duel:t.duel});if(R.length===1)return crown(R[0]);sfx.whoosh();return paint()}
  t.pl=t.pl.map(p=>{const pos=Math.min(8,p.pos+(t.pick[p.id]===t.ok?(dbl(p)?2:1):0));if(pos===8)w.push(p.id);return{...p,pos,d:pos-p.pos}});
  t=nx({ph:'go'});sfx.whoosh();const D=paint();if(w.length===1)at(D+900,()=>crown(w[0]));if(w.length>1)at(D+700,()=>{t={...t,duel:w};sfx.whoosh();paint()})}
function crown(id){const b=best(t.pl);if(t.duel)t.pl.forEach(p=>{if(p.id!==id&&p.pos===8)p.pos=7});t=nx({ph:'win',win:id,w0:Date.now(),best:{name:b.name,pts:b.pts}});paint()}
const A={adv(){const R=[...new Set(t.pl.map(p=>p.pts))].sort((a,b)=>b-a);t.ph='adv';t.pl=t.pl.map(p=>{const d=Math.max(0,3-R.indexOf(p.pts));return{...p,pos:d,d}});sfx.whoosh();paint()},ask,show,go,tel,again:()=>start(...mode),
  // dwie osoby tuż przed końcem, reszta blisko: jedno pytanie do finału
  skip(){clr();t.pl=t.pl.map((p,i)=>{const pos=p.id==='m'||!i?7:5+i%2;return{...p,d:pos-p.pos,pos}});t=nx({ph:'go'});sfx.whoosh();paint()}};
// ?kufle: bez pytań, same dolewki. Każdy przycisk to jedna runda.
const KU=/[?&]kufle\b/.test(location.search);
const lej=ile=>{clr();if(t.ph==='win'||t.pl.some(p=>p.pos>=8))t.pl=t.pl.map((p,i)=>({...p,pos:[3,2,1,0,2,1][i%6]}));const n=t.pl.length,no=t.no+1,S=ile==='all'?t.pl.map(p=>p.id):ile==='nikt'?[]:ile==='win'?t.pl.slice(0,3).map(p=>p.id):t.pl.filter((p,i)=>(i*5+no*3)%n<Math.max(2,Math.round(n*.55))).map(p=>p.id),W=t.pl[(no*2)%Math.min(3,n)].id;
  if(ile==='win'){t.pl=t.pl.map((p,i)=>({...p,d:0,pos:p.id===W?7:4+i%3}));t={...t,ph:'q',no,text:' ',opts:['a','b','c','d'],t0:Date.now(),sent:[]};window.ZQ_FINAL.show(box(),{...t,ph:'adv'})}
  t.pl=t.pl.map(p=>{const pos=Math.min(ile==='win'?8:7,p.pos+(S.includes(p.id)?(dbl(p)?2:1):0));return{...p,pos,d:pos-p.pos}});
  t=nx({ph:'go',no:no+1});sfx.whoosh();paint()};
A.kilka=()=>lej('kilka');A.all=()=>lej('all');A.nikt=()=>lej('nikt');A.win=()=>lej('win');
const bar=()=>{const b=$('#c4P');if(!b||!t)return;const mine=t.duel?t.duel.includes('m'):true;
  L=t.ph==='start'?[['adv','▶ Rozdaj przewagę','y']]:t.ph==='adv'?[['skip','⏩ Od razu końcówka','s'],['ask','Pierwsze pytanie ▶','y']]:t.ph==='q'?[...(mine?[['tel',m.my==null?'📱 Twój telefon: odpowiedz':'📱 Zmień odpowiedź',m.my==null?'y':'s']]:[]),['show','Pokaż odpowiedź ▶',m.my==null&&mine?'s':'y']]:t.ph==='show'?[['go',t.duel?'Kto wygrał? ▶':'Kto idzie dalej? ▶','y']]:t.ph==='win'?[['again','Zagraj jeszcze raz ▶','y']]:t.pl.some(p=>p.pos===8)&&!t.duel?[['','Mamy to…']]:[['ask',t.duel?'Pytanie dogrywki ▶':'Następne pytanie ▶','y']];
  if(KU)L=[['kilka','🍺 Kilka osób dobrze','y'],['all','Wszyscy dobrze','s'],['nikt','Nikt nie trafił','s'],['win','Ktoś wygrywa','s']];
  b.innerHTML='<button type="button" data-m class="s">☰ Menu</button>'+L.map((x,i)=>x[0]?`<button type="button" data-i="${i}" class="${x[2]||''}">${x[1]}</button>`:`<span>${x[1]}</span>`).join('')};
// Telefon gracza: sam wybór odpowiedzi
function tel(){const T=$('#tel'),B=T.querySelector('.tb'),me=t.pl.find(p=>p.id==='m');let my=m.my;
  const d=()=>{B.innerHTML=`<h3>Mocny</h3><h4>${e(t.text)}</h4><div class="oo">${t.opts.map((x,i)=>`<button type="button" data-o="${i}" class="${my===i?'on':''}"><b>${'ABCD'[i]}</b>${e(x)}</button>`).join('')}</div><p>${t.duel?'Dogrywka. Wygrywa ta osoba, która jako jedyna odpowie dobrze.':dbl(me)?'Jesteś z tyłu, więc dobra odpowiedź liczy się podwójnie.':'Dobra odpowiedź przesuwa Cię dalej, zła nic nie zabiera.'}</p><button type="button" class="ok" data-ok${my==null?' disabled':''}>Wyślij</button>`};d();
  B.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.o)my=+b.dataset.o;else if('ok' in b.dataset&&my!=null){if(t.ph==='q'){m.my=my;sent('m')}T.hidden=true;return bar()}d()};T.hidden=false}
document.head.insertAdjacentHTML('beforeend','<style>.tv .fnB{z-index:900;bottom:var(--bh,8vh)}#tel{position:fixed;inset:0;z-index:1600;display:grid;place-items:center;background:rgba(8,3,4,.72);font-family:Montserrat,sans-serif}#tel[hidden]{display:none!important}#tel .tf{position:relative;width:min(92vw,58vh);height:94vh;border-radius:5vh;padding:3.4vh 3vh 2.6vh;background:#0f1116;border:1.1vh solid #2b2f3a;box-shadow:0 0 0 .4vh #565d6e,0 3vh 8vh #000;overflow:auto;color:#fff}#tel .tb{display:grid;gap:2vh;align-content:center;min-height:100%;text-align:center}#tel h3{margin:0;font-size:3.6vh;color:#ff4d6d}#tel h4{margin:0;font-size:3.7vh;line-height:1.15}#tel p{margin:0;font-size:2.7vh;line-height:1.35;font-weight:600;color:#d9dde6}#tel button{font:800 3.1vh/1.15 Montserrat,sans-serif;color:#fff;background:#1b1f28;border:.4vh solid #3a4050;border-radius:2vh;padding:1.4vh 1.6vh}#tel .oo{display:grid;gap:1.2vh}#tel .oo button{display:flex;align-items:center;gap:1.6vh;text-align:left}#tel .oo b{flex:none;width:5vh;height:5vh;border-radius:50%;display:grid;place-items:center;background:#e9b949;color:#2a1503}#tel .oo .on{background:#5a1623;border-color:#e9b949}#tel .ok{background:#157a3c;border-color:#35c26a}#tel .ok:disabled{opacity:.4}#tel .tx{position:absolute;right:1.6vh;top:1.4vh;padding:.7vh 1.7vh;z-index:5;background:#b3202f;border:0}</style>');
const MN=KU?[['Kto dolewa piwo?',[['kufle',0,'🦁 Lew barman','nowa ręka: chodzi za kuflami i nalewa każdemu ze swojego',1],['kufle',0,'🚰 Złote krany','lew ciągnie za dźwignię, piwo leci rurą do kranów',2],['kufle',0,'🛢️ Latająca beczka','lew przelatuje nad kuflami i dolewa w locie',3],['kufle',0,'🍺 Jak teraz w grze','piwo leci samo, bez lwa',0]]]]:[['Jak ma wyglądać?',[['schody',0,'🪜 Schody do tronu','ten już znasz'],['kufle',0,'🍺 Pełny kufel','każdy ma swój kufel, dobra odpowiedź dolewa'],['mur',0,'🏰 Szturm na zamek','każdy wspina się po swojej drabinie'],['droga',0,'🗺️ Droga do korony','plansza z polami jak w grze']]],['Jak ma się skończyć?',[['schody',1,'👑 Po królewsku','lew grzecznie schodzi i oddaje koronę'],['schody',2,'🤪 Na wariata','lew nie chce zejść i wylatuje z tronu'],['schody',3,'🎭 Kurtyna','zasłona, werble i nowa osoba na tronie']]]];
document.head.insertAdjacentHTML('beforeend','<style>#wyM h2{margin:2.2vh 0 1.2vh;font:800 clamp(17px,3.4vh,30px)/1.2 Montserrat,sans-serif;color:#ffe2a0;text-align:center}#wyM .il{display:flex;justify-content:center;gap:10px;margin-top:2vh}#wyM .il button.on{outline:3px solid #e9b949}#wyM{overflow:auto}</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>${KU?'Lew dolewa piwo':'Ostatnia runda: wybierz wygląd i zakończenie'}</h1>${MN.map(([h,G])=>`<h2>${h}</h2><div class="g">${G.map(x=>`<button type="button" data-k="${x[0]}" data-v="${x[1]}" data-nl="${x[4]||0}">${x[2]}<small>${x[3]}</small></button>`).join('')}</div>`).join('')}<div class="il"><button type="button" data-il="0" class="on">6 osób</button><button type="button" data-il="1">12 osób</button></div></div><div id="c4P" hidden></div><div id="tel" hidden><div class="tf"><button type="button" class="tx" data-x aria-label="Zamknij">✕</button><div class="tb"></div></div></div>`);
const M=$('#wyM'),Bb=$('#c4P'),TT=$('#tel');new ResizeObserver(()=>document.documentElement.style.setProperty('--bh',Bb.offsetHeight+'px')).observe(Bb);
M.addEventListener('click',ev=>{const i=ev.target.closest('[data-il]');if(i){big=i.dataset.il==='1';M.querySelectorAll('[data-il]').forEach(x=>x.classList.toggle('on',x===i));return}const b=ev.target.closest('[data-k]');if(!b)return;$('#unBtn')?.click();M.hidden=true;Bb.hidden=false;start(b.dataset.k,+b.dataset.v,+b.dataset.nl);if(KU)at(1300,A.kilka);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
Bb.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if('m' in b.dataset){clr();box().querySelector('.tS')?.__stop?.();M.hidden=false;Bb.hidden=true;return}const x=L[+b.dataset.i];if(x)A[x[0]]()});
TT.addEventListener('click',ev=>{if(ev.target===TT||ev.target.closest('[data-x]'))TT.hidden=true});
XL.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:pic(n[3])}}));
window.__g7={set big(x){big=x},get t(){return t},get m(){return m},A,start,paint,set:x=>{t=x;return paint()}};
})();
