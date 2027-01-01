// Ostatnia runda „Pełny kufel”: lew dolewa piwo (t.nal: 1 lew barman z kuflem, 2 złote krany, 3 latająca beczka).
// final.js pyta plan() o to, kiedy i jak długo leje się do którego kufla, i w tym czasie sam podnosi piwo. Ruch to tylko transform i opacity.
(()=>{
const im=(n,c,s='')=>`<img class="${c}" src="fx/${n}.webp" alt="" style="${s}">`;
const LEW=`${im('lew-bar','nI')}${im('lew-okulary','nO')}`;
const HOME=1400,OFF=118,LIP=205;// miejsce lwa, odległość środka lwa od strumienia (1), odległość środka beczki od kranika (3)
const mid=(i,n,cw)=>800+(i-n/2)*cw+(12+cw*.77)/2;
const wheel='<svg viewBox="-30 -30 60 60"><circle r="23" fill="none" stroke="#3d1206" stroke-width="12"/><circle r="23" fill="none" stroke="#c2273c" stroke-width="8"/><path d="M0-21V21M-21 0H21" stroke="#3d1206" stroke-width="9"/><path d="M0-21V21M-21 0H21" stroke="#c2273c" stroke-width="5"/><circle r="8" fill="#ffe2a0" stroke="#7d5312" stroke-width="3"/></svg>';
const nozzle='<svg viewBox="0 0 60 60"><path d="M14 0H46V16C46 26 39 28 39 38V52H21V38C21 28 14 26 14 16Z" fill="#d9a33a" stroke="#4a2c06" stroke-width="3"/><path d="M21 3V16C21 25 27 28 27 38V50" stroke="#ffe9b8" stroke-width="5" fill="none"/><path d="M17 52H43V59H17Z" fill="#a8701d" stroke="#4a2c06" stroke-width="3"/></svg>';
const keg=`<svg class="nV" viewBox="-300 120 560 230"><defs><linearGradient id="nW1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a45"/><stop offset=".3" stop-color="#a5622a"/><stop offset="1" stop-color="#4f2810"/></linearGradient><linearGradient id="nG1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset=".5" stop-color="#d9a33a"/><stop offset="1" stop-color="#7d5312"/></linearGradient></defs>
<g stroke="#4a2c06" stroke-width="3" fill="url(#nG1)"><path d="M-206 214H-150V272H-206L-226 284V202Z"/></g>
<path d="M-160 188Q0 150 152 188V298Q0 336-160 298Z" fill="url(#nW1)" stroke="#2f1606" stroke-width="4"/>
<g fill="none" stroke="#3a1c08" stroke-width="3" opacity=".7"><path d="M-160 210Q0 182 152 210M-160 232Q0 218 152 232M-160 255Q0 262 152 255M-160 277Q0 302 152 277"/></g>
<g fill="url(#nG1)" stroke="#4a2c06" stroke-width="2.5"><path d="M-136 182Q-122 177-108 175V311Q-122 309-136 304Z"/><path d="M-62 170Q-48 168-34 167V319Q-48 318-62 316Z"/><path d="M34 167Q48 168 62 170V316Q48 318 34 319Z"/><path d="M100 174Q114 177 128 181V305Q114 309 100 312Z"/></g>
<ellipse cx="152" cy="243" rx="26" ry="55" fill="#b9793a" stroke="#2f1606" stroke-width="4"/><ellipse cx="153" cy="243" rx="18" ry="43" fill="#d39a58"/>
<path d="M150 262H196Q212 262 212 278V322H198V286Q198 280 190 280H150Z" fill="url(#nG1)" stroke="#4a2c06" stroke-width="3"/><path d="M176 262V238M162 236H190" stroke="#4a2c06" stroke-width="11" stroke-linecap="round"/><path d="M176 262V238M162 236H190" stroke="#c2273c" stroke-width="6" stroke-linecap="round"/></svg>`;
const wing='<svg class="nS" viewBox="0 0 190 130"><path d="M186 104C150 118 96 124 58 108 74 106 84 102 92 96 62 98 34 88 20 70 40 74 56 72 70 66 40 60 16 40 6 12 62 46 130 40 176 62Z" fill="#fff6dc" stroke="#8a6420" stroke-width="4" stroke-linejoin="round"/><path d="M92 96C116 96 140 92 160 84M70 66C100 76 130 76 158 72" stroke="#c9a04a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
const MK={1:()=>`<div class="nW"><div class="nF"><div class="nB">${im('lew-tulow','nI')}${im('lew-okulary','nO')}<div class="nA">${im('lew-dlon','nD')}${im('lew-rekaw','nE')}</div>${im('lew-pola','nU')}</div></div></div>`,
 2:(n,cw)=>`<div class="nW"><div class="nB">${LEW}</div></div><div class="nR"><i class="l"></i><i class="r"></i></div>${Array.from({length:n},(_,i)=>`<div class="nT" style="left:${mid(i,n,cw).toFixed(1)}px">${nozzle}<b>${wheel}</b></div>`).join('')}<div class="nZ"><u></u></div><div class="nP">${im('lew-lapa','')}</div>`,
 3:()=>`<div class="nW"><div class="nB"><div class="nJ">${'<i></i>'.repeat(6)}</div><div class="nN"></div>${wing}${LEW}${keg}${im('lew-lapa','nP')}</div></div>`};
const TR={nW:x=>`translateX(${x.toFixed(1)}px)`,nF:s=>`scaleX(${s})`,nB:([y,a])=>`translateY(${y}px) rotate(${a}deg)`,nA:([x,y,a,z])=>`translate(${x}px,${y}px) rotate(${a}deg) scale(${z})`,nD:p=>`rotate(${p[4]}deg)`,nO:y=>`translateY(${y}px)`};
// ręka: przesunięcie, obrót i wielkość całego przedramienia, na końcu obrót samego nadgarstka
const IDLE=[0,0,0,1,0],POUR=[8,-46,14,1.22,30],POUR2=[8,-49,15,1.22,39],SWING=[4,-26,8,1.12,12],LYK=[[35,-34,-12,1.15,-24],[35,-37,-14,1.15,-33]],ZDROWIE=[10,-44,-9,1.15,-6];
// P: [[ms, wartość, przebieg do następnej klatki]]
function run(r,el,f,P){if(!el||P.length<2)return;const T=P[P.length-1][0];el.style.transform=f(P[P.length-1][1]);r.__na.push(el.animate(P.map(([t,v,z])=>({offset:Math.min(1,t/T),transform:f(v),easing:z||'ease-in-out'})),{duration:T}))}
const say=(r,B,txt,t0,t1)=>{const m=B.querySelector('.nM');m.textContent=txt;r.__na.push(m.animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'none',offset:.12},{opacity:1,transform:'none',offset:.88},{opacity:0,transform:'scale(.9)'}],{duration:t1-t0,delay:t0,fill:'backwards',easing:'ease-out'}))};
const later=(r,ms,f)=>r.__s.push(setTimeout(f,ms));

function plan(r,t,{was,Q,cw,n}){const v=t.nal,B=r.querySelector('.kB'),$=c=>B.querySelector('.'+c),key=`${t.ph}|${t.no}|${n}`,nowa=r.__nk!==key;
  if(B.__k!==v+'|'+n){B.__k=v+'|'+n;B.innerHTML=MK[v](n,cw)+'<div class="nM"></div>';$('nW').style.transform=TR.nW(v===3?-520:HOME);}
  B.classList.toggle('qr',!!r.querySelector('.fS>.fGo'));
  if(!nowa&&!Q.length)return{at:{},end:Math.max(0,(r.__ne||0)-Date.now())};
  r.__nk=key;(r.__na||[]).forEach(a=>a.cancel());r.__na=[];B.classList.remove('lot','ok');
  const pusto=!Q.length&&t.ph==='go'&&was&&!t.duel&&!t.nx;if(!Q.length&&!pusto)return{at:{},end:0};
  // od lewej do prawej, a kto właśnie dobija do pełna, ten na końcu
  const P=t.pl.map((p,i)=>({id:p.id,x:mid(i,n,cw),k:p.pos-(was?.[p.id]||0),top:p.pos>=window.ZQ_FINAL.TOP})).filter(p=>p.k>0),L=v===3?P:[...P.filter(p=>!p.top),...P.filter(p=>p.top)],full=L.some(p=>p.top);if(!L.length&&!pusto)return{at:{},end:0};// cofnięty wynik: piwa ubywa bez lwa
  const R=(v===1?barman:v===2?krany:beczka)(r,t,B,$,L,full);r.__ne=Date.now()+R.end;return R}

function barman(r,t,B,$,L,full){const at={},X=[[0,HOME]],F=[[0,1]],A=[[0,IDLE]],Y=[[0,[0,0]]];
  if(!L.length){A.push([350,IDLE],[850,LYK[0]],[1850,LYK[1]],[2350,IDLE]);run(r,$('nA'),TR.nA,A);run(r,$('nD'),TR.nD,A);run(r,$('nB'),TR.nB,[[0,[0,0]],[350,[0,0]],[850,[0,-2]],[1850,[0,-4]],[2350,[0,0]]]);say(r,B,'Nikt nie trafił? To piję sam!',150,2350);return{at,end:2250}}
  const T=(d,f)=>Math.max(200,Math.min(640,170+d*.5))*f,D=(p,f)=>(620+250*(p.k-1))*f,tor=f=>{let x=HOME,T0=0;const S=[];for(const p of L){const s=p.x<OFF+150?-1:1,c=p.x-s*OFF,a=T0+T(Math.abs(c-x),f)+(f===1?60:0);S.push({p,s,c,t0:T0,a,d:D(p,f)});x=c;T0=a+130*f+D(p,f)+70*f}return[S,T0]};
  let f0=1,[S,end]=tor(1);if(end>6800){f0=6800/end;[S,end]=tor(f0)}
  let x=HOME,s0=1;for(const{p,s,c,t0,a,d}of S){const f=c<x?-1:1,b=t0||1;
    X.push([b,x],[a,c]);if(Math.abs(c-x)>330&&f!==s0){F.push([b,s0],[b+150,f]);s0=f}if(s!==s0){const z=Math.max(F[F.length-1][0]+1,a-130);F.push([z,s0],[z+129,s]);s0=s}
    Y.push([b,[0,0]],[(b+a)/2,[-12,f*s*2.5]],[a,[0,0]],[a+130,[0,5*s]],[a+120+d,[0,6*s]],[a+120+d+75*f0,[0,0]]);
    A.push([a-10,t0?SWING:IDLE],[a+130,POUR],[a+120+d,POUR2]);at[p.id]=[Math.round(a+110),Math.round(d)];A.push([a+120+d+75*f0,SWING]);x=c}
  const g=300+Math.abs(HOME-x)*.32;X.push([end+10,x],[end+g,HOME]);if(s0!==1)F.push([end+10,s0],[end+170,1]);F.push([end+g,1]);
  Y.push([end+10,[0,0]],[end+g/2,[-12,2.5]],[end+g,[0,0]]);A.push([Math.max(end+g,A[A.length-1][0]+120),IDLE]);
  const mono=K=>{const o=[];for(const k of K)if(!o.length||k[0]>o[o.length-1][0])o.push(k);return o};
  if(full){later(r,end-150,()=>B.classList.add('ok'));const T=A[A.length-1][0];A.push([T+300,ZDROWIE],[T+900,ZDROWIE],[T+1250,IDLE])}
  run(r,$('nW'),TR.nW,mono(X));run(r,$('nF'),TR.nF,mono(F));run(r,$('nB'),TR.nB,mono(Y));run(r,$('nA'),TR.nA,mono(A));run(r,$('nD'),TR.nD,mono(A));return{at,end:end+g-120}}

function krany(r,t,B,$,L,full){const at={},LV=1215,puls=(el,K,o)=>r.__na.push(el.animate(K,{fill:'backwards',...o}));
  const lev=(T,o1,o2)=>{const K=(a,b)=>[{transform:a},{transform:b,offset:o1,easing:'linear'},{transform:b,offset:o2},{transform:a}],o={duration:T,easing:'cubic-bezier(.4,0,.3,1)'};puls($('nZ'),K('rotate(8deg)','rotate(-34deg)'),o);puls($('nP'),K('translate(0,0) rotate(0deg)','translate(-76px,18px) rotate(-16deg)'),o);puls($('nB'),K('rotate(0deg)','translateX(-14px) rotate(-2.5deg)'),o)};
  if(!L.length){lev(1500,.3,.5);B.querySelectorAll('.nT b').forEach(b=>puls(b,[{transform:'rotate(0deg)'},{transform:'rotate(14deg)'},{transform:'rotate(-12deg)'},{transform:'rotate(8deg)'},{transform:'rotate(0deg)'}],{duration:420,delay:450}));say(r,B,'Nikt nie trafił? To kran zakręcony!',300,2500);return{at,end:2400}}
  let end=0;const last=L.filter(p=>!p.top),max=a=>Math.max(0,...a);
  for(const p of L){const go=q=>430+Math.abs(q.x-LV)*.42,d=900+330*(p.k-1),dl=p.top&&last.length?max(last.map(q=>go(q)+900+330*(q.k-1)))+250:go(p);at[p.id]=[Math.round(dl),d];end=Math.max(end,dl+d)}
  const T=end+620;lev(T,300/T,(end-60)/T);
  for(const[c,o]of[['l','100%'],['r','0']]){const el=$('nR').querySelector('.'+c),Q=L.filter(p=>c==='l'?p.x<LV:p.x>=LV);if(!Q.length)continue;
    puls(el,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:(c==='l'?620:160)/(T-260)},{transform:'scaleX(1)',opacity:1,offset:(end-200)/(T-260)},{transform:'scaleX(1)',opacity:0}],{duration:T-260,delay:260,easing:'linear'})}
  const K=[...B.querySelectorAll('.nT b')];for(const p of L){const i=t.pl.findIndex(q=>q.id===p.id),[dl,d]=at[p.id];puls(K[i],[{transform:'rotate(0deg)'},{transform:'rotate(180deg)',offset:.26},{transform:'rotate(180deg)',offset:.8},{transform:'rotate(0deg)'}],{duration:d+320,delay:Math.max(0,dl-170),easing:'ease-in-out'})}
  if(full)later(r,end-100,()=>B.classList.add('ok'));return{at,end:end+150}}

function beczka(r,t,B,$,L,full){const at={};B.classList.add('lot');
  if(!L.length){const m=$('nN');m.textContent='Nikt nie trafił? To lecę dalej!';m.style.display='block';run(r,$('nW'),TR.nW,[[0,-360,'linear'],[3300,2560]]);run(r,$('nB'),TR.nB,[[0,[0,-2]],[900,[14,2]],[1900,[-6,-2]],[3300,[0,-2]]]);later(r,3300,()=>B.classList.remove('lot'));return{at,end:2500}}
  $('nN').style.display='none';
  const tor=f=>{let x=-420,T=0;const S=[];for(const p of L){const c=p.x-LIP,d=(600+250*(p.k-1))*f,a=T+Math.max(230,Math.min(900,140+(c-16-x)*.62))*f;S.push({p,c,a,d});x=c+16;T=a+d+130}return[S,T]};
  let[S,T]=tor(1);if(T>6000)[S,T]=tor(6000/T);
  const X=[[0,-420,'cubic-bezier(.3,.4,.5,1)']],Y=[[0,[-26,7]]];
  for(const{p,c,a,d}of S){X.push([a,c-14,'linear'],[a+d+120,c+14,'cubic-bezier(.45,0,.4,1)']);Y.push([a,[0,0]],[a+d/2,[7,-1.5]],[a+d+120,[0,1]]);at[p.id]=[Math.round(a+20),Math.round(d)]}
  const e=T+900;X[X.length-1][2]='cubic-bezier(.6,0,.9,.6)';X.push([e,2080]);Y.push([T+300,[-10,-7]],[e,[-40,-10]]);
  run(r,$('nW'),TR.nW,X);run(r,$('nB'),TR.nB,Y);$('nW').style.transform=TR.nW(-520);later(r,e,()=>B.classList.remove('lot'));if(full)later(r,T-200,()=>B.classList.add('ok'));return{at,end:e-250}}
window.ZQ_NALEJ={plan};
})();
