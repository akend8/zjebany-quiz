// Trzy gry: stoper, pole minowe, głuchy telefon na rysunki. Dokładają się do ekranów z cztery.js.
// Tak samo jak tam: ekran wynika tylko ze stanu t, a miny, cel i hasło trafiają na stronę dopiero przy odkryciu.
(()=>{
const {e,fit,imF,sz,tog,replay,Q}=window.ZQ_C4.kit;
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const qr=()=>{const c=window.ZQ_C4.qr?.();return c?`<div class="g5q"><div class="qr">${c}</div></div>`:''};
const odm=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c,pkt=n=>`${n} ${odm(n,'punkt','punkty','punktów')}`,sek=n=>`${n} ${odm(n,'sekunda','sekundy','sekund')}`;
const dwa=n=>n.toFixed(2).replace('.',',');
const faces=P=>{const k=P.length>9?.66:P.length>6?.76:1;return`<div class="gF" style="--k:${k}">${P.map(p=>`<i data-id="${e(p.id)}">${p.face}<b style="font-size:${imF(p.name,15*k+2.4)}">${e(p.name)}</b><u>✓</u></i>`).join('')}</div>`};
const mark=(r,S)=>r.querySelectorAll('.gF i').forEach(x=>tog(x,'on',S?.includes(x.dataset.id)));
// Ile czasu już minęło, żeby po odświeżeniu TV animacja ruszyła od właściwego miejsca
const since=(r,t0)=>r.style.setProperty('--e',-Math.max(0,(Date.now()-t0)/1000).toFixed(2)+'s');

// 1. Stoper: t={ph:'wait'|'run'|'show',pl,sent:[id],t0,sec,res:[{id,s,d,w}]}; sec i res dopiero w 'show', d=s-sec, w=punkty
const kr=Array.from({length:60},(_,i)=>{const a=i*Math.PI/30,s=Math.sin(a),c=-Math.cos(a),b=i%5?86:81;return`M${(100+s*91).toFixed(1)} ${(100+c*91).toFixed(1)}L${(100+s*b).toFixed(1)} ${(100+c*b).toFixed(1)}`}).join('');
function pins(t){const N=t.res.length,w=N>12?19:N>8?21:25,R=t.res.filter(x=>x.s!=null).sort((a,b)=>a.s-b.s),M=Math.max(.6,...R.map(x=>Math.abs(x.d))),
  L=[...R.map(x=>({x,a:Math.sign(x.d)*Math.sqrt(Math.abs(x.d)/M)*52})),...t.res.filter(x=>x.s==null).map(x=>({x,a:66}))];
  L.forEach((p,i)=>{p.up=i%2===0;p.X=p.a});
  for(const up of [true,false]){const A=L.filter(p=>p.up===up),m=75-w/2;for(let k=0;k<200;k++){for(let i=1;i<A.length;i++){const g=w-(A[i].X-A[i-1].X);if(g>0){A[i].X+=g/2;A[i-1].X-=g/2}}for(const p of A)p.X=Math.max(-m,Math.min(m,p.X))}}
  const o=[...L].sort((a,b)=>(b.x.s==null?1e9:Math.abs(b.x.d))-(a.x.s==null?1e9:Math.abs(a.x.d)));o.forEach((p,j)=>p.j=j);
  return`<svg viewBox="-75 -28 150 56" aria-hidden="true">${L.map(p=>`<path d="M${p.a.toFixed(1)} 0L${p.X.toFixed(1)} ${p.up?-8:8}" stroke="#e9b949" stroke-width=".5" style="--j:${p.j}"/>`).join('')}</svg><div class="oL"><span>◀ za szybko</span><span>za wolno ▶</span></div><s class="oC"></s>${L.filter(p=>p.x.s!=null).map(p=>`<u style="left:${(p.a+75).toFixed(1)}vh;--j:${p.j}"></u>`).join('')}${L.map(p=>{const q=t.pl.find(y=>y.id===p.x.id);return`<div class="oN${p.up?' up':''}${p.x.w?' w':''}" style="left:${(p.X+75).toFixed(1)}vh;--w:${w-1.5}vh;--j:${p.j}">${q.face}${p.x.w?`<em>+${p.x.w}</em>`:''}<b>${e(q.name)}</b>${p.x.s==null?'<span>bez wyniku</span>':`<span>${dwa(p.x.s)} s</span>`}</div>`}).join('')}`}
const stoper={
  html:q=>`<div class="oQ">${Q(q)}</div><div class="oA"><div class="oW"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#5d3b0d"/><circle cx="100" cy="100" r="97" fill="#e9b949"/><circle cx="100" cy="100" r="92" fill="#fff3d6"/><path d="${kr}" stroke="#5a1623" stroke-width="2"/></svg><i class="oH"></i><div class="oD"><b>0</b><b>1</b><b>2</b><b>3</b></div><div class="oX"><img src="lew.webp" alt=""></div></div><div class="oP"><div class="oT"></div>${''}<div class="gW"></div></div></div><div class="oR"></div>`,
  sync(r,q,t){const fin=t.ph==='show',run=t.ph==='run';
    if(run&&r.__t0!==t.t0){r.__t0=t.t0;since(r,t.t0)}tog(r,'run',run);tog(r,'fin',fin);
    set(r.querySelector('.oT'),run?'<b>Liczcie w głowie!</b><small>Klikaj STOP na telefonie, gdy minie czas</small>':fin?'':'<b>Telefony do ręki!</b><small>Zegar pokaże się tylko na 3 sekundy</small>','in');
    set(r.querySelector('.gW'),fin?'':faces(t.pl)+(run?'':qr()));mark(r,t.sent);
    set(r.querySelector('.oQ'),fin?`<div class="c4Q" style="font-size:5.6vh">Cel: ${sek(t.sec)}</div>`:Q(q));
    set(r.querySelector('.oR'),fin?pins(t):'')}
};

// 2. Pole minowe: t={who:{name,face},open:{nr:'ok'|'bad'},pot,res:'take'|'boom'|'all',map:['ok'|'bad']}; map dopiero na końcu
const fit2=(n,max,w,k=.86)=>{const s=String(n),one=w/(.69*s.length);if(one>=max*.8)return Math.min(max,one).toFixed(2)+'vh';const L=Math.max(...s.split(/\s+/).map(x=>x.length),Math.ceil(s.length/2)+1);return Math.min(max*k,w/(.69*L)).toFixed(2)+'vh'};
const BUM='<svg viewBox="-50 -50 100 100" aria-hidden="true"><path fill="#ff7a1a" d="M0-48 9-26 30-38 25-15 48-10 28 3 42 24 19 20 14 45 0 27-15 45-18 20-42 25-28 3-48-9-25-15-31-38-9-26Z"/><path fill="#ffd23f" d="M0-28 6-14 19-22 15-8 29-4 16 3 24 15 11 12 7 27 0 16-9 26-11 12-25 14-16 2-29-6-15-9-18-23-6-14Z"/></svg>';
// bardzo długie słowo (np. nazwisko) dostaje całą szerokość pola, a nie tylko miejsce obok numerka
const poleF=n=>{const a=fit2(n,5,25),w=Math.max(...String(n).split(/\s+/).map(sz))*1.05,f=Math.min(3.9,31/w,31*1.75/(sz(String(n))*1.05));return f>parseFloat(a)+.3&&parseFloat(a)<3.4?`class="dl" style="font-size:${f.toFixed(2)}vh"`:`style="font-size:${a}"`};
const pole={
  html:q=>`${Q(q)}<div class="pA"><div class="pG">${q.tiles.map((n,i)=>`<div class="pT" style="--i:${i}"><u>${i+1}</u><b ${poleF(n)}>${e(n)}</b><div class="pO"></div></div>`).join('')}</div><div class="aS pS"><div class="aC"></div><div class="pP"></div><div class="pM"></div></div></div>`,
  sync(r,q,t,o){const fin=!!t.res;
    [...r.querySelectorAll('.pT')].forEach((x,i)=>{const v=t.open[i],l=!v&&fin?t.map[i]:'';tog(x,'ok',v==='ok');tog(x,'bad',v==='bad');tog(x,'lok',l==='ok');tog(x,'lbad',l==='bad');
      set(x.querySelector('.pO'),v==='ok'?'<em>+1</em>':v==='bad'?`${BUM}<i>💣</i>`:l==='bad'?'<i>💣</i>':'')});
    set(r.querySelector('.aC'),`<small>${fin?'Koniec':'Wybiera'}</small>${t.who.face}<b class="aN" style="font-size:${fit(t.who.name,5,36)}">${e(t.who.name)}</b>`);
    set(r.querySelector('.pP'),t.res==='boom'?`<b class="z">${t.loss?'−'+t.loss:'BUM!'}</b><small>${t.loss?'Mina zabiera '+pkt(t.loss):'Punkty z tej rundy przepadły'}</small>`:fin?`<b class="g">+${t.pot}</b><small>${t.res==='all'?'Całe pole czyste!':'Zabrane w porę'}</small>`:`<b>${t.pot}</b><small>${t.pot?odm(t.pot,'punkt','punkty','punktów')+' do zabrania':'punktów na razie'}</small>`,o?'in':'');
    set(r.querySelector('.pM'),fin?'':`<span>${'💣'.repeat(q.mines||3)}</span><small class="pL">${(l=>l?`Mina: <b>−${l} pkt</b>`:'Mina bez kary')((t.pot+1)*(t.mul??1))}</small>`);tog(r,'pBoom',t.res==='boom')}
};

// 3. Głuchy telefon: t={ph:'wait'|'work'|'show',st:0..3,n:2|4,pl,sent:[id],t0,len,no,all,word,L:[{k:'d',by,l:[{c,p}]}|{k:'t',by,x}],open,res:''|'ok'|'bad'}; word i L dopiero w 'show', po jednym
const IK=['✏️','💬'],W=1000,H=700,CW=760;
function draw(c,L,anim){const k=JSON.stringify(L);if(c.__k===k)return;c.__k=k;cancelAnimationFrame(c.__f);const x=c.getContext('2d');x.setTransform(CW/W,0,0,CW/W,0,0);x.clearRect(0,0,W,H);x.lineCap=x.lineJoin='round';x.lineWidth=13;
  const S=[];for(const l of L){if(l.p.length===1)S.push([l.c,l.p[0],[l.p[0][0]+.1,l.p[0][1]]]);for(let i=1;i<l.p.length;i++)S.push([l.c,l.p[i-1],l.p[i]])}
  const to=(a,b)=>{for(let i=a;i<b;i++){x.strokeStyle=S[i][0];x.beginPath();x.moveTo(...S[i][1]);x.lineTo(...S[i][2]);x.stroke()}};
  if(!anim)return to(0,S.length);const D=Math.min(2200,500+S.length*7),t0=performance.now()+250;let at=0;const go=t=>{if(!c.isConnected)return;const n=Math.max(0,Math.min(S.length,Math.ceil((t-t0)/D*S.length)));if(n>at){to(at,n);at=n}if(at<S.length)c.__f=requestAnimationFrame(go)};c.__f=requestAnimationFrame(go)}
const gluchy={
  html:()=>'<div class="yA"></div><div class="yB"></div>',
  sync(r,q,t,o){const A=r.querySelector('.yA'),B=r.querySelector('.yB'),fin=t.ph==='show';tog(r,'fin',fin);
    if(!fin){set(B,'');r.__no=null;const w=t.ph==='work',d=t.st%2===0;if(w&&r.__t0!==t.t0){r.__t0=t.t0;since(r,t.t0)}r.style.setProperty('--len',(t.len||45)+'s');
      set(A,`<div class="yT${w?'':' s'}">${w?`<small>Etap ${t.st+1} z ${t.n}</small><b>${d?'Rysujcie!':'Piszcie, co widzicie!'}</b>`:'<small>Każdy dostaje na telefon swoje hasło</small><b>Telefony do ręki!</b>'}</div><div class="yK">${Array.from({length:t.n},(_,i)=>`<i class="${!w?'':i<t.st?'was':i===t.st?'now':''}">${IK[i%2]}</i>`).join('<u>▸</u>')}</div>${w?'<div class="yZ"><i></i></div>':''}<div class="gW">${faces(t.pl)}${w?'':qr()}</div><p>${w?(d?(t.st?'Rysujesz to, co napisała poprzednia osoba. Bez liter!':'Rysujesz swoje hasło. Bez liter!'):'Widzisz tylko rysunek. Co to może być?'):'Rysunek, opis, rysunek, opis. Zobaczymy, co zostanie z hasła'}</p>`);mark(r,t.sent);return}
    set(A,'');const nr=t.no+'|'+t.word;
    if(r.__no!==nr){r.__no=nr;B.__h='';B.innerHTML=`<div class="yH"><div class="yW"><small>Hasło ${t.all>1?`${t.no} z ${t.all}`:''}</small><b style="font-size:${fit(t.word,6.2,78)}">${e(t.word)}</b></div><div class="yR"></div></div><div class="yC">${Array.from({length:t.n/2},(_,i)=>`${i?'<u>▸</u>':''}<div class="yD" data-i="${i*2}"><div class="yP"><canvas width="${CW}" height="${CW*.7}"></canvas><s>✏️</s></div><div class="yF"></div><div class="yX"><s>💬</s></div></div>`).join('')}</div>`;o=null}
    B.querySelectorAll('.yD').forEach(x=>{const i=+x.dataset.i,a=t.open>i?t.L[i]:null,b=t.open>i+1?t.L[i+1]:null,by=l=>t.pl.find(p=>p.id===l.by)||{name:'?',face:''},P=x.querySelector('.yP'),c=P.querySelector('canvas');
      tog(P,'on',a);if(a)draw(c,a.l,!!o&&o.open<=i);else if(c.__k){cancelAnimationFrame(c.__f);c.__k='';c.getContext('2d').clearRect(0,0,W,H)}
      set(x.querySelector('.yF'),a?`${by(a).face}<b>${e(by(a).name)}</b>`:'','in');
      const T=x.querySelector('.yX');tog(T,'on',b);set(T,b?`${by(b).face}<div class="yS"><small>${e(by(b).name)}</small><b style="font-size:${fit2(b.x,4.4,43,.76)}">${e(b.x)}</b></div>`:'<s>💬</s>',b&&o?'in':'');tog(T,'ok',b&&t.res==='ok'&&i+2===t.n);tog(T,'bad',b&&t.res==='bad'&&i+2===t.n)});
    set(B.querySelector('.yR'),t.res?`<b class="${t.res==='ok'?'':'z'}">${t.res==='ok'?'Przetrwało!':'Przepadło!'}</b><small>${t.res==='ok'?`+1 punkt dla ${t.n===2?'obu osób':'całej czwórki'}`:'Bez punktów'}</small>`:'','in')}
};
Object.assign(window.ZQ_C4.M,{stoper,pole,gluchy});
})();
