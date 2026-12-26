// Dwie nowe gry do wypróbowania (podglad.html?dwie): hasło z koła i czarne historie. Na dole przyciski jak na pilocie, osobno podgląd samego pilota. Nie są jeszcze w grze.
(()=>{
if(!window.__dwie)return;
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠'],['p5','Seba','#c77dff','😜']];
const e=window.ZQ_C4.kit.e,$=s=>document.querySelector(s),{POLA,ABC,SAM,MAXP,baza,uloz,zakryj}=window.ZQ_ZKOLA;
const pic=x=>{const c=document.createElement('canvas');c.width=c.height=260;const k=c.getContext('2d');k.font='220px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(x,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color])=>({id,name,color,score:0,st:{ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0}}));
const K={
 zkola:{ic:'🔤',c:'#e9b949',n:'Hasło z koła',s:'kręcisz, podajesz literę, zgadujesz hasło',tag:'Pula do 6 pkt',
  d:['Kręcisz kołem i podajesz literę. Jest w haśle? Pula rośnie i grasz dalej. Nie ma? Kręci następny zjeb.\nHasło = cała pula, do 6 pkt · Złe hasło = −2','Kręcisz kołem i podajesz literę. Jest w haśle? Pula rośnie i grasz dalej. Nie ma? Kręci następna osoba.\nHasło = cała pula, do 6 pkt · Złe hasło = −2'],
  q:[{text:'Mądrość ludowa',sol:'Kto pije i pali, ten nie ma robali'},{f:1,text:'Powiedzenie',sol:'Gdzie kucharek sześć, tam nie ma co jeść'},{text:'Kłamstwo z każdej imprezy',sol:'Ostatni kielon i do domu'},{f:1,text:'Film na święta',sol:'Kevin sam w domu'}]},
 czarna:{ic:'🕯️',c:'#7f9bd8',n:'Czarne historie',s:'dziwna historia i pytania na tak lub nie',tag:'Do 3 pkt',
  d:['Na ekranie jest dziwna historia, a Wy pytacie, co się stało. Prowadzący mówi tylko „tak”, „nie” albo „bez znaczenia”.\nKto rozwiąże = 3 pkt · Każda podpowiedź = 1 pkt mniej','Na ekranie jest dziwna historia, a Wy pytacie, co się stało. Prowadzący mówi tylko „tak”, „nie” albo „bez znaczenia”.\nKto rozwiąże = 3 pkt · Każda podpowiedź = 1 pkt mniej'],
  q:[{text:'Facet wchodzi do baru i prosi o wodę. Barman wyciąga na niego strzelbę. Facet mówi „dziękuję” i wychodzi.',sol:'Facet miał czkawkę. Barman go wystraszył i mu przeszło.',h:['Woda miała mu w czymś pomóc','Barman wcale nie był zły']},
   {f:1,text:'Na łące leżą marchewka, szalik i dwa węgielki. Nikt ich tam nie położył.',sol:'Stał tam bałwan i się roztopił.',h:['Ważna jest pora roku','Kiedyś te rzeczy były wyżej']},
   {text:'Janusz wrócił nad ranem, żona spała. Nic nie powiedział, a ona i tak wiedziała, gdzie był.',sol:'Na czole miał pieczątkę z klubu.',h:['Wystarczyło na niego spojrzeć','Janusz spał w tym klubie na barze']},
   {f:1,text:'Mieszka na 10. piętrze. Sam wjeżdża windą tylko na 7. i dalej idzie schodami. Gdy pada, wjeżdża na samą górę.',sol:'Jest niski i nie sięga do „10”. Gdy pada, naciska przycisk parasolem.',h:['Winda działa bez zarzutu','Ważne jest, co nosi, gdy pada']}]}
};
const CT=f=>Object.entries(K).map(([id,k])=>({id,name:k.n,color:k.c,icon:k.ic,parent:'',desc:k.d[f],all:true}));
const {sfx,face}=window.__pg.kit;window.ZQ_C4.sfx=sfx;let PL=[];
let v=1,g=1,tm=[],kind='',qi={},q=null,t=null,m={},hist=[],L=[];
const at=(ms,f)=>tm.push(setTimeout(f,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
const send=x=>window.__pg.state({payload:{g:'g9'+g,v:++v,players:P,used:[],picker:'p2',current:'p2',quiz:{style:q?.f?'family':'zjeb',name:'Podgląd'},...x,view:{cats:CT(q?.f?1:0),avail:Object.keys(K).map(id=>({id,n:9})),q:x.phase==='question'?{id:q.id,cat:kind,text:q.text}:null,pre:['lew.webp'],quiz:{name:'Podgląd'}}}});
const paint=()=>{const w=$('.tv .qWrap');if(!t)return;if(!w||w.dataset.q&&w.dataset.q!==q.id)return at(60,paint);w.dataset.q=q.id;const tg=w.querySelector('#qpts');if(tg){tg.textContent=K[kind].tag;tg.hidden=false}let b=w.querySelector('.c4B');if(!b){w.classList.add('c4W');w.removeAttribute('style');[...w.children].slice(1).forEach(x=>x.remove());w.insertAdjacentHTML('beforeend','<div class="c4B"></div>');b=w.lastElementChild}
  window.ZQ_C4.show(b,kind,{id:q.id,text:q.text},t);bar()};
const put=(x,s)=>{Object.assign(t,x);if(s)sfx[s]();paint()},mark=()=>hist.push(JSON.stringify([t,m]));
const start=()=>{PL=P.map(p=>({id:p.id,name:p.name,color:p.color,face:face(p)}));hist=[];m={i:1};send({phase:'question',qId:q.id,catId:kind});
  if(kind==='zkola'){const u=uloz(q.sol);m.R=u.R;m.S=[...new Set(u.R.join('').replace(/[^A-ZĄĆĘŁŃÓŚŹŻ]/g,'').split('').map(baza))];t={ph:'turn',who:PL[1],ang:0,f:null,pot:1,used:[],bad:[],L:zakryj(u.R,[]),k:u.k,msg:['Zakręć kołem!',''],gain:0}}
  else t={ph:'ask',n:0,last:'',log:[],hints:[],pts:3};paint()};
// Hasło z koła
const kto=()=>PL[m.i].name,nast=()=>{m.i=(m.i+1)%PL.length;m.wait=0;put({ph:'turn',who:PL[m.i],f:null,gain:0,out:0,msg:[`Teraz kręci ${kto()}`,'']})};
const oddaj=ms=>{m.wait=1;t.out=1;at(ms,nast);paint()};
const odkryj=c=>{const used=[...t.used,c];return{used,L:zakryj(m.R,used)}},ile=c=>[...m.R.join('')].filter(x=>baza(x)===c).length,razy=n=>n===1?'jest raz':`jest ${n} razy`,caly=()=>m.S.every(c=>t.used.includes(c));
const land=()=>{const f=m.f;m.wait=0;
  if(f==='B'){put({ph:'turn',f,pot:1,msg:['Bankrut! W puli zostaje 1 punkt','z']},'bad');return oddaj(2600)}
  if(f==='S'){put({ph:'turn',f,msg:['Stop! Tracisz kolejkę','z']},'bad');return oddaj(2400)}
  if(f==='G'){const Z=m.S.filter(c=>!t.used.includes(c)),c=Z[Math.floor(Math.random()*Z.length)];put({ph:'turn',f,...odkryj(c),msg:[`Litera gratis: ${c}. Grasz dalej!`,'g']},'ok');if(caly())wygr();return}
  put({ph:'let',f,msg:[`Podaj literę. Spółgłoska dokłada ${f} pkt`,'']},'ok')};
const wygr=()=>{clr();m.wait=0;put({ph:'end',f:null,L:zakryj(m.R,[],1),gain:t.pot,msg:['Mamy hasło!','g']},'win')};
const A={
 start,again:()=>{clr();pick(kind,1)},undo:()=>{const h=hist.pop();if(!h)return;clr();[t,m]=JSON.parse(h);m.wait=0;paint()},pil:()=>{$('#tel').hidden=false;pilot()},
 spin:()=>{mark();let i;do i=Math.floor(Math.random()*POLA.length);while(t.used.length<2&&typeof POLA[i]!=='number');m.f=POLA[i];m.wait=1;const now=t.ang%360,to=(-i*30%360+360)%360;
  put({ph:'run',f:null,gain:0,ang:t.ang-now+360*5+to+Math.round(Math.random()*18-9),msg:['Koło się kręci…','']},'whoosh');let x=0,s=70;while(x<3700){at(x,()=>sfx.tick());x+=s;s*=1.115}at(4250,land)},
 lit:c=>{if(t.ph!=='let'||t.used.includes(c))return;mark();const n=ile(c),f=t.f;if(!n){put({f:null,ph:'turn',used:[...t.used,c],bad:[...t.bad,c],msg:[`Nie ma litery ${c}`,'z']},'bad');return oddaj(2000)}
  const s=SAM.includes(c),pot=s?t.pot:Math.min(MAXP,t.pot+f);put({f:null,ph:'turn',...odkryj(c),pot,msg:[`${c} ${razy(n)}! ${s?'Samogłoska nic nie dokłada':pot>t.pot?`Pula rośnie o ${pot-t.pot}`:'Pula jest już pełna'}`,'g']},'ok');if(caly())at(1200,wygr)},
 say:()=>{mark();put({ph:'say',f:null,msg:['Cisza, padnie hasło!','']},'whoosh')},yes:()=>{mark();wygr()},
 no:()=>{mark();put({ph:'turn',gain:-2,msg:['Złe hasło, minus 2 punkty','z']},'bad');oddaj(2600)},
 // Czarne historie
 odp:x=>{mark();put({last:x,n:t.n+1,log:[...t.log,x]},x==='t'?'ok':x==='n'?'tick':'whoosh')},pod:()=>{mark();put({hints:q.h.slice(0,t.hints.length+1),pts:t.pts-1},'whoosh')},
 kto:()=>{m.kto=1;bar()},ktoN:()=>{m.kto=0;bar()},ma:i=>{mark();m.kto=0;put({ph:'end',sol:q.sol,who:PL[i]},'win')},nikt:()=>{mark();m.kto=0;put({ph:'end',sol:q.sol,who:null},'whoosh')}
};
const btns=()=>{const U=hist.length?[['undo','↶ Cofnij','s']]:[],Z=[['again','Następny przykład ▶','y']];
  return !t?[['start','▶ Start','y']]:
   kind==='zkola'?(t.ph==='end'?[...Z,...U]:m.wait?[['',t.ph==='run'?'Kręci się…':'Za chwilę następna osoba'],...U]:t.ph==='let'?[...ABC.map(c=>['lit',c,t.used.includes(c)?'off':SAM.includes(c)?'b':'',c]),...U]:t.ph==='say'?[['yes','✓ Dobre hasło','g'],['no','✗ Złe hasło','r'],...U]:[['spin',`🎡 Kręci ${kto()}`,'y'],['say','💡 Zgaduje hasło','g'],...U]):
   t.ph==='end'?[...Z,...U]:m.kto?[...PL.map((p,i)=>['ma',e(p.name),'g',i]),['nikt','Nikt, pokaż rozwiązanie','s'],['ktoN','Wróć','s']]:[['odp','✓ Tak','g','t'],['odp','✗ Nie','r','n'],['odp','Bez znaczenia','s','b'],...(t.hints.length<2?[['pod',`💡 Podpowiedź (zostanie ${t.pts-1} pkt)`,'']]:[]),['kto','🏆 Ktoś zgadł / koniec','y'],...U]};
const bh=(x,i)=>x[0]?`<button type="button" data-i="${i}" class="${x[2]||''}"${x[2]==='off'?' disabled':''}>${x[1]}</button>`:`<span>${x[1]}</span>`;
const bar=()=>{const b=$('#c4P');if(!b)return;L=btns();b.classList.toggle('lit',L[0]?.[0]==='lit');b.innerHTML='<button type="button" data-m class="s">☰ Menu</button>'+(t&&t.ph!=='end'?'<button type="button" data-p class="s">📱 Pilot</button>':'')+L.map(bh).join('');pilot()};
// Tak będzie wyglądał pilot: prowadzący cały czas widzi rozwiązanie, goście nie
const pilot=()=>{const T=$('#tel');if(!T||T.hidden)return;const lit=L[0]?.[0]==='lit',M=L.map((x,i)=>[x,i]),b=M.map(([x,i])=>bh(x,i));
  T.querySelector('.tb').innerHTML=t?`<p class="w">Widzisz tylko Ty</p><h4>${e(q.sol)}</h4>${kind==='zkola'?`<p>${e(t.msg[0])}</p>`:`<p>${e(q.text)}</p>`}<div class="${lit?'kb':'bb'}">${(lit?b.filter((_,i)=>L[i][0]==='lit'):b).join('')}</div>${lit?`<div class="bb">${b.filter((_,i)=>L[i][0]!=='lit').join('')}</div>`:''}`:'<p>Najpierw kliknij Start</p>'};
const pick=(k,nx)=>{clr();kind=k;g++;qi[k]=nx?((qi[k]||0)+1)%K[k].q.length:qi[k]||0;q={...K[k].q[qi[k]],id:k+qi[k]+'_'+g};t=null;m={};hist=[];$('#tel').hidden=true;$('.tv #stage')?.replaceChildren();send({phase:'desc',catId:k});bar()};
document.head.insertAdjacentHTML('beforeend','<style>#c4P .b,#tel .b{background:#2b3a5e}#c4P .off,#tel .off{opacity:.25}#c4P.lit{gap:.5vh;justify-content:safe center}#c4P.lit button:not([data-m]):not([data-p]):not(.s){padding:0;min-width:max(33px,5vh)}.tv .kzL i{cursor:pointer;pointer-events:auto}#tel{position:fixed;inset:0;z-index:1600;display:grid;place-items:center end;padding-right:4vw;pointer-events:none;font-family:Montserrat,sans-serif}#tel[hidden]{display:none!important}#tel .tf{pointer-events:auto;position:relative;width:min(92vw,50vh);height:88vh;border-radius:5vh;padding:7vh 2.6vh 2.6vh;background:#0f1116;border:1.1vh solid #2b2f3a;box-shadow:0 0 0 .4vh #565d6e,0 3vh 8vh #000;overflow:auto;color:#fff}#tel .tb{display:grid;gap:2vh;align-content:start;text-align:center}#tel h4{margin:0;font-size:3.5vh;line-height:1.2;color:#ffe2a0}#tel p{margin:0;font-size:2.4vh;line-height:1.35;font-weight:600;color:#d9dde6}#tel .w{color:#e9b949;font-weight:800;font-size:2.1vh}#tel button{font:800 2.7vh Montserrat,sans-serif;color:#fff;background:#5a1623;border-radius:1.6vh;padding:1.9vh 1vh}#tel .bb{display:grid;gap:1.3vh}#tel .bb span{font-weight:800;font-size:2.5vh;color:#e9b949}#tel .kb{display:grid;grid-template-columns:repeat(5,1fr);gap:1vh}#tel .y{background:#e9b949;color:#2a1503}#tel .g{background:#157a3c}#tel .r{background:#b3202f}#tel .s{background:#2b2f3a}#tel .tx{position:absolute;right:1.4vh;top:1.2vh;padding:.9vh 1.8vh;background:#b3202f}</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>Dwie nowe gry. Wybierz i klikaj jak na pilocie</h1><div class="g">${Object.entries(K).map(([k,x])=>`<button type="button" data-k="${k}">${x.ic} ${x.n}<small>${x.s}</small></button>`).join('')}</div></div><div id="c4P" hidden></div><div id="tel" hidden><div class="tf"><button type="button" class="tx" data-x aria-label="Zamknij">✕</button><div class="tb"></div></div></div>`);
const M=$('#wyM'),Bb=$('#c4P'),T=$('#tel'),klik=ev=>{const b=ev.target.closest('[data-i]');if(!b)return;const x=L[+b.dataset.i];if(x)A[x[0]](x[3])};
M.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;$('#unBtn')?.click();M.hidden=true;Bb.hidden=false;pick(b.dataset.k);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
Bb.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if('m' in b.dataset){clr();T.hidden=true;M.hidden=false;Bb.hidden=true;return}if('p' in b.dataset){T.hidden=!T.hidden;return pilot()}klik(ev)});
T.addEventListener('click',ev=>{if(ev.target.closest('[data-x]'))T.hidden=true;else klik(ev)});
// w przykładzie literę można też kliknąć prosto na ekranie
document.addEventListener('click',ev=>{const b=ev.target.closest?.('.tv .kzL [data-l]');if(b&&t&&!m.wait)A.lit(b.dataset.l)},true);
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:pic(n[3])}}));send({phase:'ready'})},300);
window.__g9={get t(){return t},get m(){return m},get L(){return L},pick,A};
})();
