// Cztery kolejne gry: fałszywy malarz, skala, zakazane słowa, ustaw po kolei. Dokładają się do ekranów z cztery.js.
// Tak samo jak tam: ekran wynika tylko ze stanu t, a hasło, cel i dobra kolejność trafiają na stronę dopiero przy odkryciu.
(()=>{
const {e,imF,sz,fit,tog,replay,Q}=window.ZQ_C4.kit;
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
// Kod do telefonów daje gra (ZQ_C4.qr); w przykładach go nie ma
const qr=t=>{const c=window.ZQ_C4.qr?.();return c?`<div class="g5q">${t?`<small>${t}</small>`:''}<div class="qr">${c}</div></div>`:''};
const pts=n=>n===1?'punkt':n>1&&n<5?'punkty':'punktów';

// 1. Fałszywy malarz: t={ph:'deal'|'draw'|'vote'|'show',pl:[{id,name,color,face}],seen:[id],lines:[{c,p:[[x,y]]}],turn:id,n,all,voted:[id],got:{id:głosy},fake,word,pts:{id:n},hit}
const W=1000,H=700;
const seg=(x,L,a,b)=>{const P=L.p;x.strokeStyle=L.c;x.lineWidth=13;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(...P[a]);if(P.length===1)x.lineTo(P[0][0]+.1,P[0][1]);for(let i=a+1;i<=b;i++)x.lineTo(...P[i]);x.stroke()};
function paint(r,L,anim){const c=r.querySelector('canvas'),x=c.getContext('2d'),k=JSON.stringify(L);if(r.__k===k)return;const old=r.__L||[],one=anim&&L.length===old.length+1&&JSON.stringify(L.slice(0,-1))===JSON.stringify(old);
  cancelAnimationFrame(r.__f);r.__k=k;r.__L=L;x.clearRect(0,0,W,H);const N=one?L.slice(0,-1):L;for(const l of N)seg(x,l,0,l.p.length-1);if(!one)return;
  const l=L[L.length-1],n=l.p.length-1,t0=performance.now(),D=Math.min(900,260+n*14);let at=0;const go=t=>{const to=Math.min(n,Math.ceil((t-t0)/D*n)||0);if(to>at||!n){seg(x,l,at,to);at=to}if(at<n)r.__f=requestAnimationFrame(go)};r.__f=requestAnimationFrame(go)}
const malarz={
  html:q=>`<div class="mA"><div class="mT"><small>Temat</small><b style="font-size:${fit(q.text,5,58)}">${e(q.text)}</b></div><div class="mP"><canvas width="${W}" height="${H}"></canvas><div class="mQ"></div></div></div><div class="mS"><div class="mH"></div><div class="mF"></div><div class="mB"></div></div>`,
  sync(r,q,t,o){paint(r,t.lines||[],!!o);const P=t.pl,cur=P.find(p=>p.id===t.turn)||{name:'?',face:''},fk=P.find(p=>p.id===t.fake),fin=t.ph==='show';
    set(r.querySelector('.mQ'),t.ph==='deal'?`${qr()}<p>Zeskanuj kod, kliknij swoje imię<br>i przytrzymaj kartę. Nikomu nie pokazuj!</p>`:t.ph==='wait'?'<b>🖌️</b><p>Za chwilę każdy dostanie to samo hasło.<br>Tylko jedna osoba go nie dostanie.</p>':'');
    set(r.querySelector('.mH'),t.ph==='wait'?'<small>Fałszywy malarz</small><b>Weźcie telefony do ręki!</b>':t.ph==='deal'?'<small>Najpierw</small><b>Sprawdźcie hasło na telefonach</b>':t.ph==='draw'?`<small>Kreska ${t.n} z ${t.all}</small>${cur.face}<b style="font-size:${fit('Rysuje '+cur.name,5.6,62)}">Rysuje ${e(cur.name)}</b>`:t.ph==='vote'?'<small>Głosujcie na telefonach</small><b>Kto ściemnia?</b>':`<small>Hasło</small><b class="g" style="font-size:${fit(t.word,8,62)}">${e(t.word)}</b>`,'in');
    const F=r.querySelector('.mF');F.style.setProperty('--k',P.length>8?.66:P.length>6?.8:1);
    set(F,P.map(p=>`<i data-id="${e(p.id)}" style="--c:${e(p.color)}">${p.face}<b style="font-size:${imF(p.name,15*(P.length>8?.66:P.length>6?.8:1)+.6)}">${e(p.name)}</b><em></em></i>`).join(''));
    [...F.children].forEach((x,i)=>{const p=P[i],v=t.got?.[p.id]||0,d=t.pts?.[p.id]||0,em=x.querySelector('em');tog(x,'now',t.ph==='draw'&&p.id===t.turn);tog(x,'fk',fin&&p.id===t.fake);tog(x,'dim',fin&&p.id!==t.fake&&!d);
      set(em,fin?(d?`+${d}`:v?`${v} ${v===1?'głos':v<5?'głosy':'głosów'}`:''):(t.ph==='vote'?t.voted:t.ph==='deal'?t.seen:[])?.includes(p.id)?'✓':'','in');tog(em,'p',fin&&!!d)});
    tog(r,'side',t.ph==='draw');
    set(r.querySelector('.mB'),fin?`<b class="${t.hit?'':'z'}" style="font-size:${fit(t.hit?'Malarz złapany!':'Malarz się nie wydał!',5.2,64)}">${t.hit?'Malarz złapany!':'Malarz się nie wydał!'}</b><small>Ściemniał: ${e(fk?.name)}</small>`:t.ph==='vote'?`<small>Głosy: ${t.voted.length} z ${P.length}</small>`:t.ph==='deal'?`<small>Sprawdzone: ${t.seen.length} z ${P.length}</small>`:t.ph==='wait'?'':'<small>Jedna osoba nie zna hasła</small>','in')}
};

// 2. Skala: t={ph:'clue'|'guess'|'show',pl,who:id,sent:[id],pos:{id:0..100},tgt,win:[id],near}
const A=v=>v*1.8-90,pol=(v,R)=>{const a=(v*1.8+180)*Math.PI/180;return[600+R*Math.cos(a),600+R*Math.sin(a)]};
const sec=(a,b,R)=>{const p=pol(Math.max(0,a),R),q=pol(Math.min(100,b),R);return`M600 600L${p.map(n=>n.toFixed(1))}A${R} ${R} 0 0 1 ${q.map(n=>n.toFixed(1))}Z`};
const tick=Array.from({length:21},(_,i)=>{const a=pol(i*5,572),b=pol(i*5,i%5?550:532);return`M${a.map(n=>n.toFixed(1))}L${b.map(n=>n.toFixed(1))}`}).join('');
// napis na końcu skali: liczy się najdłuższe słowo, bo reszta przechodzi do następnej linii
const endF=x=>Math.min(4.9,27/Math.max(...String(x).split(/\s+/).map(w=>w.length)),String(x).length>16?3.4:9).toFixed(2)+'vh';
const skala={
  html:q=>`<div class="sE l"><b style="font-size:${endF(q.ends[0])}">${e(q.ends[0])}</b></div><div class="sE r"><b style="font-size:${endF(q.ends[1])}">${e(q.ends[1])}</b></div>
    <div class="sD"><svg viewBox="0 0 1200 600" aria-hidden="true"><path d="${sec(0,100,596)}" fill="#5d3b0d"/><path d="${sec(0,100,590)}" fill="#e9b949"/><path d="${sec(0,100,578)}" fill="#fff3d6"/><path d="${tick}" stroke="#a8701d" stroke-width="6"/><g class="sG"></g></svg>
      <div class="sC"><svg viewBox="0 0 1200 600" aria-hidden="true"><path d="${sec(0,100,540)}" fill="#7a1626"/>${[12.5,37.5,62.5,87.5].map(v=>`<path d="${sec(v-6.25,v+6.25,540)}" fill="#8f1a2e"/>`).join('')}<path d="${sec(0,100,540)}" fill="none" stroke="#e9b949" stroke-width="7"/></svg></div><div class="sN"></div><img class="sL" src="lew.webp" alt=""></div><div class="sM"></div><div class="sX"></div><div class="sQ"></div>`,
  sync(r,q,t,o){const P=t.pl,w=P.find(p=>p.id===t.who),R=P.filter(p=>p.id!==t.who),fin=t.ph==='show';
    set(r.querySelector('.sG'),fin?`<path d="${sec(t.tgt-5,t.tgt+5,540)}" fill="#35c26a"/><path d="M600 600L${pol(t.tgt,540).map(n=>n.toFixed(1))}" stroke="#0f5a2c" stroke-width="5"/>`:'');
    set(r.querySelector('.sM'),fin?`<div class="sW"><small>${t.win.length>1?'Najbliżej, remis':'Najbliżej'}</small><b style="font-size:${fit(t.win.map(i=>P.find(p=>p.id===i)?.name).join(', '),5,40)}">${e(t.win.map(i=>P.find(p=>p.id===i)?.name).join(', '))}</b><em>+3</em></div>`:`${w.face}<div><small>${t.ph==='clue'?'Wymyśla skojarzenie':'Podpowiada'}</small><b style="font-size:${fit(w.name,5,34)}">${e(w.name)}</b></div>`,'in');
    set(r.querySelector('.sX'),fin?`<div class="sW"><small>Podpowiedź: ${e(w.name)}</small><b style="font-size:${t.near?4.6:3.9}vh">${t.near?'W punkt!':'Za daleko, bez punktów'}</b>${t.near?'<em>+3</em>':''}</div>`:t.ph==='guess'?`<small>Ustawcie wskazówkę na telefonach</small><div class="sF" style="--k:${R.length>6?.68:R.length>3?.84:1}">${R.map(p=>`<i data-id="${e(p.id)}">${p.face}<u>✓</u></i>`).join('')}</div>`:'<small>Reszta słucha i kombinuje</small>','in');
    set(r.querySelector('.sQ'),fin?'':qr(t.ph==='clue'?`Kod skanuje ${e(w.name)}`:''));
    r.querySelectorAll('.sF i').forEach(x=>tog(x,'on',t.sent.includes(x.dataset.id)));
    // wskazówki blisko siebie dostają różną długość, żeby twarze na siebie nie wchodziły
    const N=r.querySelector('.sN');if(!fin)set(N,'');else{const L=R.filter(p=>t.pos[p.id]!=null).sort((a,b)=>t.pos[a.id]-t.pos[b.id]),used=[];
      set(N,L.map((p,i)=>{const v=t.pos[p.id];let k=0;while(k<3&&used.some(u=>u[1]===k&&Math.abs(u[0]-v)<[9,12,17,30][k]))k++;used.push([v,k]);return`<i class="${t.win.includes(p.id)?'w':''}" style="--a:${A(v).toFixed(1)}deg;--b:${(-A(v)).toFixed(1)}deg;--r:${[44,33.5,23,13][k]}vh;--j:${i};--c:${e(p.color)}"><s></s><u>${p.face}</u></i>`}).join(''))}
    tog(r,'fin',fin)}
};

// 3. Zakazane słowa: t={ph:'wait'|'run'|'end',pl:[kto tłumaczy,kto zgaduje],n,all,ok,card:[hasło,zakazane...],i,was:'ok'|'bad'|'skip',len,left}
const card=(c,all)=>`<div class="tW"><b style="font-size:${fit(c[0],10,82)}">${e(c[0])}</b></div><small>Tego nie wolno powiedzieć</small><div class="tZ">${c.slice(1).map(x=>`<i style="font-size:${fit(x,4.4,36)}"><span>${e(x)}</span></i>`).join('')}</div>`;
const tabu={
  html:q=>`<div class="tL"><div class="tC"><b></b><small>sekund</small></div><div class="tB"><i></i></div></div><div class="tM"><div class="tK"></div></div><div class="tR"><small>Zgadnięte</small><b class="tN">0</b><div class="tP"></div></div>`,
  sync(r,q,t,o){const [a,b]=t.pl,M=r.querySelector('.tM'),K=t.ph==='run'?card(t.card):t.ph==='pick'?`<div class="tV">${a.face}<b>${e(a.name)}</b><small>tłumaczy</small></div><div class="tA">▶</div><div class="tV"><u>?</u><b>Kto zgaduje?</b><small>${t.ban?`${e(t.ban)} pauzuje,<br>ta para grała ostatnio`:'Wybierz jedną osobę'}</small></div>`:t.ph==='wait'?`<div class="tV">${a.face}<b>${e(a.name)}</b><small>tłumaczy</small></div><div class="tA">▶</div><div class="tV">${b.face}<b>${e(b.name)}</b><small>zgaduje, siada tyłem do TV</small></div>`:`<div class="tE"><small>Koniec!</small><b>${t.ok?`+${t.ok}`:'0'}</b><p>${t.ok?`${e(a.name)} i ${e(b.name)}: po ${t.ok} ${pts(t.ok)}`:'Tym razem bez punktów'}</p></div>`;
    const k=t.ph+(t.i??'');if(M.dataset.k!==k){const old=M.querySelector('.tK:not(.out)');if(old&&o?.ph==='run'){old.className='tK out '+(t.was||'');setTimeout(()=>old.remove(),620)}else old?.remove();M.dataset.k=k;M.insertAdjacentHTML('beforeend',`<div class="tK ${t.ph}">${K}</div>`)}
    const N=r.querySelector('.tN');if(N.textContent!==String(t.ok||0)){N.textContent=t.ok||0;replay(N,'in')}
    set(r.querySelector('.tP'),Array.from({length:t.all},()=>'<i></i>').join(''));[...r.querySelectorAll('.tP i')].forEach((x,i)=>{const s=t.log?.[i];tog(x,'ok',s==='ok');tog(x,'bad',s==='bad')});
    const bar=r.querySelector('.tB i'),c=r.querySelector('.tC b');clearInterval(r.__c);
    if(t.ph==='run'){if(bar.dataset.t!==String(t.t0)){bar.dataset.t=t.t0;bar.style.animation='none';void bar.offsetWidth;bar.style.animation=`tBar ${t.len}s linear ${((t.t0-Date.now())/1000).toFixed(2)}s both`}
      const f=()=>{if(!r.isConnected)return clearInterval(r.__c);const s=Math.max(0,Math.ceil(t.len-(Date.now()-t.t0)/1000));if(c.textContent!==String(s)){c.textContent=s;tog(c.parentNode,'hot',s<=10)}};f();r.__c=setInterval(f,200)}
    else{bar.style.animation='none';bar.style.transform=t.ph==='end'?'scaleX(0)':'none';delete bar.dataset.t;c.textContent=t.ph==='end'?0:t.len;tog(c.parentNode,'hot',false)}
    tog(r,'end',t.ph==='end')}
};

// 4. Ustaw po kolei: q.tiles=[[ikonka,nazwa]] pomieszane, q.ends=[od,do]; t={put:[numer kafelka],ph:'ask'|'show',val:[wartość],right:[miejsce kafelka],bad:ile źle,d}
// nazwa na karcie: długa w dwóch wierszach, a najdłuższe słowo zawsze mieści się w szerokości
const kF=n=>fit(String(n).split(/\s+/).reduce((a,w)=>w.length>a.length?w:a,''),String(n).length>13&&/\s/.test(String(n).trim())?2.9:3.7,26);
const kolej={
  html:q=>`${Q(q)}<div class="kW"><div class="kE"><b>${e(q.ends[0])}</b><i></i><b>${e(q.ends[1])}</b></div>${q.tiles.map((_,i)=>`<div class="kS" style="--i:${i}"><b>${i+1}</b></div>`).join('')}${q.tiles.map(([ic,n],i)=>`<div class="kT" style="--i:${i};--n:${i}"><u>${'ABCDE'[i]}</u><i>${ic}</i><b style="font-size:${kF(n)}">${e(n)}</b><em></em><s></s></div>`).join('')}<div class="kR"></div></div>`,
  sync(r,q,t,o){const fin=t.ph==='show',T=[...r.querySelectorAll('.kT')];clearTimeout(r.__k2);
    const pos=(L,up)=>T.forEach((x,i)=>{const s=L.indexOf(i);x.style.setProperty('--s',s<0?i:s);tog(x,'up',s>=0)});
    pos(t.put);tog(r,'fin',fin);
    T.forEach((x,i)=>{const s=t.put.indexOf(i),ok=fin&&t.right[i]===s;x.style.setProperty('--w',s*.4+'s');{const m=x.querySelector('em');set(m,fin?e(t.val[i]):'');m.style.fontSize=String(t.val?.[i]||'').length>11?Math.max(2.3,42/String(t.val[i]).length).toFixed(2)+'vh':''}tog(x,'ok',ok);tog(x,'bad',fin&&!ok)});
    const R=r.querySelector('.kR');if(!fin)return set(R,'');
    const say=()=>set(R,`<b class="${t.bad===0?'g':t.bad===2?'':'z'}">${t.bad===0?'Komplet!':t.bad===2?'Jeden błąd':'Nie ta kolejność'}</b><small>${t.d>0?'+'+t.d+' '+pts(t.d):t.d<0?'−'+-t.d+' '+pts(-t.d):'bez punktów'}</small>`,'in');
    // najpierw widać, co było źle, dopiero potem kafelki przechodzą na dobre miejsca
    const fix=()=>{say();if(t.bad)pos(t.right.map((_,s)=>t.right.indexOf(s)))};
    if(o&&o.ph!=='show')r.__k2=setTimeout(fix,3000);else fix()}
};
// 5. Globus: t={ph:'ask'|'show',pl,sent:[id],v0:{lon,lat},kraj,name,res:[{id,km,lat,lon,d}]} od najbliższej pinezki; kraj, name i res dopiero w 'show'
const kmT=n=>n===0?'trafione!':(n<1e4?String(n):String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0'))+' km';
const near=(a,b)=>{let d=b-a;while(d>180)d-=360;while(d<-180)d+=360;return a+d};
const globus={
  html:q=>`<div class="gL"><canvas width="760" height="760"></canvas><svg class="gV" viewBox="-1 -1 2 2" aria-hidden="true"></svg><div class="gI"></div></div><div class="gR"><div class="gQ" style="font-size:${Math.min(6.4,78/(sz(q.text)*1.04)).toFixed(2)}vh">${e(q.text)}</div><div class="gB"></div></div>`,
  sync(r,q,t,o){const cv=r.querySelector('canvas'),S=window.ZQ_SWIAT,fin=t.ph==='show',I=r.querySelector('.gI'),V=r.querySelector('.gV'),B=r.querySelector('.gB');if(!S)return;
    const k=t.ph+(t.kraj||'');if(r.__g!==k){r.__g=k;cancelAnimationFrame(r.__f);const v0={lon:t.v0.lon,lat:t.v0.lat,z:1},size=n=>{if(cv.width!==n)cv.width=cv.height=n};
      clearTimeout(r.__z);
      // na wejściu lekka wersja, ostra dopiero, gdy ekran już stoi
      if(!fin){I.innerHTML=V.innerHTML='';size(560);S.draw(cv,{...v0,lo:1});r.__z=setTimeout(()=>{if(r.isConnected){size(760);S.draw(cv,v0)}},1300)}
      else{const c=S.by[t.kraj],v1={lon:near(v0.lon,c.lon),lat:Math.max(-70,Math.min(70,c.lat)),z:Math.max(1.15,Math.min(4.6,.34/Math.max(.02,Math.sin(Math.min(1.5,c.r))))),hi:t.kraj};
        const end=()=>{size(760);S.draw(cv,v1);globPins(r,t,v1,c)};
        if(!o||o.ph!=='ask')end();else{const D=1900,t0=performance.now();I.innerHTML=V.innerHTML='';size(440);const go=n=>{if(!r.isConnected)return;const p=Math.min(1,Math.max(0,(n-t0)/D)),m=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,z=Math.pow(v1.z,Math.max(0,p-.45)/.55);if(p>=1)return end();S.draw(cv,{lon:v0.lon+(v1.lon-v0.lon)*m,lat:v0.lat+(v1.lat-v0.lat)*m,z,lo:1,hi:p>.55?t.kraj:''});r.__f=requestAnimationFrame(go)};r.__f=requestAnimationFrame(go)}}}
    if(!fin)set(B,`<small>Kręćcie globusem na telefonach i stawiajcie pinezki</small><div class="gW"><div class="gF" style="--k:${t.pl.length>6?.76:1}">${t.pl.map(p=>`<i data-id="${e(p.id)}">${p.face}<b style="font-size:${imF(p.name,(t.pl.length>6?11.4:15)+2.4)}">${e(p.name)}</b><u>✓</u></i>`).join('')}</div>${qr()}</div>`,'in');
    else{const N=t.res.length,h=Math.min(8.6,47/Math.max(1,N)).toFixed(1);set(B,`<div class="gO" style="--h2:${h}vh">${t.res.map((x,i)=>{const p=t.pl.find(y=>y.id===x.id);return`<p class="${x.d?'w':''}" style="--j:${N-1-i}">${p.face}<b>${e(p.name)}</b><span>${kmT(x.km)}${x.km&&x.at?`<small>${e(x.at)}</small>`:''}</span>${x.d?`<em>+${x.d}</em>`:''}</p>`}).join('')||'<p>Nikt nie postawił pinezki</p>'}</div>`)}
    r.querySelectorAll('.gF i').forEach(x=>tog(x,'on',t.sent.includes(x.dataset.id)));tog(r,'fin',fin)}
};
// Pinezki: kropka w prawdziwym miejscu, twarz obok niej. To, co wypada poza widok, ląduje na brzegu globusa
function globPins(r,t,v,c){const S=window.ZQ_SWIAT,I=r.querySelector('.gI'),V=r.querySelector('.gV'),out=.93;
  const P=t.res.map(x=>{let [a,b,d]=S.proj(v,x.lat,x.lon);const l=Math.hypot(a,b)||1,off=d<0||l>out;if(off){a=a/l*out;b=b/l*out}return{p:t.pl.find(y=>y.id===x.id),x:a,y:b,X:a*(off?1:1),Y:b-(off?0:.16),off}});
  for(let n=0;n<60;n++)for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i],b=P[j],dx=b.X-a.X||.01*(j-i),dy=b.Y-a.Y||.01,d=Math.hypot(dx,dy);if(d<.25){const m=(.25-d)/2/d;a.X-=dx*m;a.Y-=dy*m;b.X+=dx*m;b.Y+=dy*m}}
  for(const a of P){const l=Math.hypot(a.X,a.Y);if(l>.95){a.X*=.95/l;a.Y*=.95/l}}
  V.innerHTML=P.map(a=>`<g opacity="${a.off?0:1}"><path d="M${a.x.toFixed(3)} ${a.y.toFixed(3)}L${a.X.toFixed(3)} ${a.Y.toFixed(3)}" stroke="${e(a.p.color)}" stroke-width=".014"/><circle cx="${a.x.toFixed(3)}" cy="${a.y.toFixed(3)}" r=".022" fill="${e(a.p.color)}" stroke="#fff" stroke-width=".008"/></g>`).join('');
  const m=c.r<.05?S.proj(v,c.lat,c.lon):null;
  I.innerHTML=(m?`<s style="left:${(50+m[0]*50).toFixed(2)}%;top:${(50+m[1]*50).toFixed(2)}%"></s>`:'')+P.map((a,i)=>`<i class="${a.off?'off':''}" style="left:${(50+a.X*50).toFixed(2)}%;top:${(50+a.Y*50).toFixed(2)}%;--j:${i}">${a.p.face}</i>`).join('')}
Object.assign(window.ZQ_C4.M,{malarz,skala,tabu,kolej,globus});
})();
