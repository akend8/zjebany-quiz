// Ostatnia runda „Schody do tronu” do wypróbowania (podglad.html?final): na dole przyciski jak na pilocie, osobno Twój telefon. Nie ma jej jeszcze w grze.
(()=>{
if(!window.__final)return;
const e=window.ZQ_C4.kit.e,$=s=>document.querySelector(s),{sfx,face}=window.__pg.kit;window.ZQ_C4.sfx=sfx;
// id, imię, kolor, buźka, punkty z gry
const N=[['m','Mocny','#ff4d6d','😎',9],['u','Wujek','#e9b949','🧔',21],['k','Kinga','#4cc9f0','🤠',16],['p','Piter','#3ddc97','🥴',14],['n','Natka','#ffd23f','🤪',8],['s','Seba','#c77dff','😜',6]];
const XL=[...N,['a','Ciocia Halina','#ff9f1c','👵',13],['b','Bartek','#80ed99','🤓',12],['c','Aleksandra','#f15bb5','😇',11],['d','Dziadek','#9bf6ff','👴',7],['f','Zosia','#ffadad','👧',5],['g','Olek','#a0c4ff','👦',3]];
const pic=x=>{const c=document.createElement('canvas');c.width=c.height=260;const k=c.getContext('2d');k.font='220px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(x,130,142);return c.toDataURL('image/png')};
const QS=[['Ile kości ma dorosły człowiek?',['106','206','306','406'],1],['Z czego robi się tequilę?',['Z kaktusa','Z kukurydzy','Z agawy','Z trzciny cukrowej'],2],['Ile serc ma ośmiornica?',['Jedno','Dwa','Trzy','Osiem'],2],['W którym roku Polska weszła do Unii Europejskiej?',['1999','2002','2004','2007'],2],['Z iloma państwami graniczy Polska?',['Z 5','Z 6','Z 7','Z 8'],2],['Ile strun ma zwykła gitara?',['4','5','6','8'],2],['Która planeta jest największa?',['Saturn','Jowisz','Neptun','Ziemia'],1],['Jaki pierwiastek ma symbol Fe?',['Fluor','Fosfor','Żelazo','Złoto'],2]];
// Co robią pozostali: d = dobrze, z = źle, D = dobrze z ryzykiem, Z = źle z ryzykiem
const SC={u:'dzddzdzd',k:'dDzdzddd',p:'zDZDdzDd',n:'DdDZDZdD',s:'zDzDDddz',a:'dzdzdzdd',b:'zddzddzd',c:'DzDzdDzd',d:'zzdDzdDz',f:'dDzZdDdz',g:'zdDdzzDd'};
const SENT=[['u',3.4],['k',2.6],['p',5.2],['n',4.1],['s',6.6],['a',7.4],['b',3.1],['c',4.8],['d',8.3],['f',2.2],['g',5.9]];
let t=null,m={},L=[],tm=[],mode='';
const at=(ms,f)=>tm.push(setTimeout(f,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
const box=()=>{let b=$('.fnB');if(!b){($('.tv')||document.body).insertAdjacentHTML('beforeend','<div class="fnB"></div>');b=$('.fnB')}return b};
const paint=()=>{const d=window.ZQ_FINAL.show(box(),t);bar();return d};
const best=P=>P.reduce((a,b)=>b.pts>a.pts?b:a);
function start(k){clr();mode=k;m={};box().replaceChildren();const S=k==='duzo'?XL:N;
  const P=S.map(([id,name,color,,pts])=>({id,name,color,pts,pos:0,face:face({id,name,color,score:0})})).sort((a,b)=>b.pts-a.pts);
  t={ph:'start',pl:P,no:0};if(k==='dogrywka'){P.forEach(p=>p.pos={u:7,m:6,k:5,p:4,n:6,s:3}[p.id]);t.ph='go';paint();at(900,()=>{P.forEach(p=>{const d={u:1,m:2}[p.id]||0;p.pos+=d;p.d=d});at(paint()+300,()=>{t={...t,duel:['u','m']};sfx.whoosh();paint()});sfx.whoosh()});return}
  paint()}
const lead=()=>Math.max(...t.pl.map(p=>p.pos));
function ask(){clr();const q=QS[t.no%QS.length];m.my=null;m.rk=false;m.q=q;t.pl.forEach(p=>p.d=0);t={ph:'q',pl:t.pl,no:t.no+1,text:q[0],opts:q[1],t0:Date.now(),len:20,sent:[],duel:t.duel};sfx.whoosh();paint();
  SENT.forEach(([id,s])=>{if(t.duel?t.duel.includes(id):t.pl.some(p=>p.id===id))at(s*1000,()=>sent(id))})}
const sent=id=>{if(t.ph==='q'&&!t.sent.includes(id)){t.sent=[...t.sent,id];sfx.tick();paint()}};
function show(){clr();const pick={},risk={},n=t.no-1,ok=m.q[2],bad=(ok+1+n)%4===ok?(ok+1)%4:(ok+1+n)%4,mx=lead();
  t.pl.forEach((p,i)=>{if(t.duel&&!t.duel.includes(p.id))return;if(p.id==='m'){if(m.my!=null){pick.m=m.my;if(m.rk)risk.m=1}return}const c=t.duel?'z':SC[p.id][n%8];pick[p.id]=/d/i.test(c)?ok:(bad+(i%3?0:1))%4===ok?bad:(bad+(i%3?0:1))%4;if(/[DZ]/.test(c)&&p.pos<mx&&!t.duel)risk[p.id]=1});
  t={...t,ph:'show',ok,pick,risk,sent:[]};paint();sfx[pick.m===ok?'ok':pick.m==null?'whoosh':'bad']()}
function go(){const w=[];
  if(t.duel){const R=t.duel.filter(id=>t.pick[id]===t.ok);t.pl.forEach(p=>p.d=0);t={ph:'go',pl:t.pl,no:t.no,duel:t.duel};if(R.length===1)return crown(R[0]);sfx.whoosh();return paint()}
  t.pl=t.pl.map(p=>{const a=t.pick[p.id],r=t.risk[p.id],d=a==null?0:a===t.ok?(r?2:1):(r?-1:0),pos=Math.min(8,Math.max(0,p.pos+d));if(pos===8)w.push(p.id);return{...p,pos,d:pos-p.pos}});
  t={ph:'go',pl:t.pl,no:t.no};sfx.whoosh();const D=paint();if(w.length===1)at(D+900,()=>crown(w[0]));if(w.length>1)at(D+700,()=>{t={...t,duel:w};sfx.whoosh();paint()})}
function crown(id){const b=best(t.pl);if(t.duel)t.pl.forEach(p=>{if(p.id!==id&&p.pos===8)p.pos=7});t={ph:'win',pl:t.pl,no:t.no,win:id,best:{name:b.name,pts:b.pts}};paint();sfx.win()}
const A={adv(){const R=[...new Set(t.pl.map(p=>p.pts))].sort((a,b)=>b-a);t.ph='adv';t.pl=t.pl.map(p=>{const d=Math.max(0,3-R.indexOf(p.pts));return{...p,pos:d,d}});sfx.whoosh();paint()},ask,show,go,tel,again:()=>start(mode)};
const bar=()=>{const b=$('#c4P');if(!b||!t)return;const mine=t.duel?t.duel.includes('m'):true;
  L=t.ph==='start'?[['adv','▶ Rozdaj przewagę','y']]:t.ph==='adv'?[['ask','Pierwsze pytanie ▶','y']]:t.ph==='q'?[...(mine?[['tel',m.my==null?'📱 Twój telefon: odpowiedz':'📱 Zmień odpowiedź',m.my==null?'y':'s']]:[]),['show','Pokaż odpowiedź ▶',m.my==null&&mine?'s':'y']]:t.ph==='show'?[['go',t.duel?'Kto wygrał? ▶':'Na schody ▶','y']]:t.ph==='win'?[['again','Zagraj jeszcze raz ▶','y']]:t.pl.some(p=>p.pos===8)&&!t.duel?[['','Ktoś wchodzi na tron…']]:[['ask',t.duel?'Pytanie dogrywki ▶':'Następne pytanie ▶','y']];
  b.innerHTML='<button type="button" data-m class="s">☰ Menu</button>'+L.map((x,i)=>x[0]?`<button type="button" data-i="${i}" class="${x[2]||''}">${x[1]}</button>`:`<span>${x[1]}</span>`).join('')};
// Telefon gracza: wybór odpowiedzi i „Ryzykuję”
function tel(){const T=$('#tel'),B=T.querySelector('.tb'),me=t.pl.find(p=>p.id==='m'),can=!t.duel&&me.pos<lead();let my=m.my,rk=m.rk&&can;
  const d=()=>{B.innerHTML=`<h3>Mocny</h3><h4>${e(t.text)}</h4><div class="oo">${t.opts.map((x,i)=>`<button type="button" data-o="${i}" class="${my===i?'on':''}"><b>${'ABCD'[i]}</b>${e(x)}</button>`).join('')}</div>${t.duel?'<p>Dogrywka. Wygrywa ta osoba, która jako jedyna odpowie dobrze.</p>':can?`<button type="button" class="ryz${rk?' on':''}" data-r>🔥 Ryzykuję${rk?' ✓':''}<small>dobrze: 2 schodki w górę, źle: 1 w dół</small></button>`:'<p>Prowadzisz, więc tu nie ma przycisku „Ryzykuję”. Reszta Cię goni.</p>'}<button type="button" class="ok" data-ok${my==null?' disabled':''}>Wyślij</button>`};d();
  B.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.o)my=+b.dataset.o;else if('r' in b.dataset)rk=!rk;else if('ok' in b.dataset&&my!=null){if(t.ph==='q'){m.my=my;m.rk=rk;sent('m')}T.hidden=true;return bar()}d()};T.hidden=false}
document.head.insertAdjacentHTML('beforeend','<style>.tv .fnB{z-index:900;bottom:var(--bh,8vh)}#tel{position:fixed;inset:0;z-index:1600;display:grid;place-items:center;background:rgba(8,3,4,.72);font-family:Montserrat,sans-serif}#tel[hidden]{display:none!important}#tel .tf{position:relative;width:min(92vw,58vh);height:94vh;border-radius:5vh;padding:3.4vh 3vh 2.6vh;background:#0f1116;border:1.1vh solid #2b2f3a;box-shadow:0 0 0 .4vh #565d6e,0 3vh 8vh #000;overflow:auto;color:#fff}#tel .tb{display:grid;gap:2vh;align-content:center;min-height:100%;text-align:center}#tel h3{margin:0;font-size:3.6vh;color:#ff4d6d}#tel h4{margin:0;font-size:3.7vh;line-height:1.15}#tel p{margin:0;font-size:2.7vh;line-height:1.35;font-weight:600;color:#d9dde6}#tel button{font:800 3.1vh/1.15 Montserrat,sans-serif;color:#fff;background:#1b1f28;border:.4vh solid #3a4050;border-radius:2vh;padding:1.4vh 1.6vh}#tel .oo{display:grid;gap:1.2vh}#tel .oo button{display:flex;align-items:center;gap:1.6vh;text-align:left}#tel .oo b{flex:none;width:5vh;height:5vh;border-radius:50%;display:grid;place-items:center;background:#e9b949;color:#2a1503}#tel .oo .on{background:#5a1623;border-color:#e9b949}#tel .ryz small{display:block;font-weight:600;font-size:2.3vh;margin-top:.5vh;color:#d9dde6}#tel .ryz.on{background:#a83a06;border-color:#ffb347}#tel .ryz.on small{color:#fff}#tel .ok{background:#157a3c;border-color:#35c26a}#tel .ok:disabled{opacity:.4}#tel .tx{position:absolute;right:1.6vh;top:1.4vh;padding:.7vh 1.7vh;z-index:5;background:#b3202f;border:0}</style>');
const MN=[['cala','🏆 Zagraj całą rundę','sześć osób, grasz jako Mocny z samego dołu'],['dogrywka','⚔️ Dogrywka','dwie osoby weszły na tron naraz'],['duzo','👨‍👩‍👧‍👦 Dwanaście osób','czy wszyscy mieszczą się na schodach']];
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>Ostatnia runda: Schody do tronu</h1><div class="g">${MN.map(x=>`<button type="button" data-k="${x[0]}">${x[1]}<small>${x[2]}</small></button>`).join('')}</div></div><div id="c4P" hidden></div><div id="tel" hidden><div class="tf"><button type="button" class="tx" data-x aria-label="Zamknij">✕</button><div class="tb"></div></div></div>`);
const M=$('#wyM'),Bb=$('#c4P'),TT=$('#tel');new ResizeObserver(()=>document.documentElement.style.setProperty('--bh',Bb.offsetHeight+'px')).observe(Bb);
M.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;$('#unBtn')?.click();M.hidden=true;Bb.hidden=false;start(b.dataset.k);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
Bb.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if('m' in b.dataset){clr();M.hidden=false;Bb.hidden=true;return}const x=L[+b.dataset.i];if(x)A[x[0]]()});
TT.addEventListener('click',ev=>{if(ev.target===TT||ev.target.closest('[data-x]'))TT.hidden=true});
XL.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:pic(n[3])}}));
window.__g7={get t(){return t},get m(){return m},A,start,paint,set:x=>{t=x;return paint()}};
})();
