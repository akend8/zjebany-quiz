// Cztery nowe kategorie: ankieta (100 zjebów), co zniknęło, więcej czy mniej, po nitce do kłębka.
// Każda ma html(q) i sync(root,q,t): ekran wynika tylko ze stanu t, więc cofnięcie i odświeżenie TV dają to samo.
// Odpowiedzi trafiają na stronę dopiero przy odkryciu, żeby nic nie prześwitywało na TV.
(()=>{
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const X='<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 20 80 80M80 20 20 80" stroke="#5a0b14" stroke-width="27" stroke-linecap="round"/><path d="M20 20 80 80M80 20 20 80" stroke="#ff3b47" stroke-width="18" stroke-linecap="round"/><path d="M22 18 40 36M78 18 60 36" stroke="#ff9aa1" stroke-width="5" stroke-linecap="round"/></svg>';
const fit=(t,max,w)=>Math.min(max,w/(.6*Math.max(4,String(t).length))).toFixed(2)+'vh';
// imię pod buźką: najdłuższe słowo mieści się w szerokości w (vh), a reszta przechodzi do drugiej linii
let mC;const sz=t=>{mC=mC||document.createElement('canvas').getContext('2d');mC.font='800 100px Montserrat,sans-serif';return mC.measureText(t).width/100};
const imF=(n,w,max=2.8)=>Math.max(1.9,Math.min(max,w/Math.max(1,...String(n||'').split(/\s+/).map(sz)))).toFixed(2)+'vh';
const tog=(x,c,on)=>x&&x.classList.toggle(c,!!on);
const replay=(x,c)=>{if(!x)return;if(x.classList.contains(c)){x.classList.remove(c);void x.offsetWidth}x.classList.add(c)};
const Q=q=>`<div class="c4Q" style="font-size:${fit(q.text,5.6,132)}">${e(q.text)}</div>`;
const PTS=i=>i===0?3:i===1?2:1;

// 1. Tablica: t={open:[numery],x:0..3,end,face,name,got:[[imię,punkty]]}
const ank={
  html:q=>`${Q(q)}<div class="aW"><div class="aL">${q.board.map((_,i)=>`<div class="aR"><div class="aF"><b>${i+1}</b></div><div class="aB"></div></div>`).join('')}</div><div class="aS"><div class="aC"></div><div class="aX">${`<i>${X}</i>`.repeat(3)}</div></div></div><div class="aBig">${X}</div>`,
  sync(r,q,t,o){let k=0;const hop=!!o&&!o.end&&(t.open.length>o.open.length||t.x>o.x);[...r.querySelectorAll('.aR')].forEach((x,i)=>{const hit=t.open.includes(i),on=hit||t.end;if(on&&!x.classList.contains('on')){const [a,n]=q.board[i];x.style.setProperty('--w',hit?'0s':(.35+(hop?1.3:0)+k++*.45)+'s');x.querySelector('.aB').innerHTML=`<span style="font-size:${fit(a,5.2,76)}">${e(a)}</span>${hit?`<em>+${PTS(i)}</em>`:''}<b>${n}</b>`}
      if(!on)x.querySelector('.aB').innerHTML='';tog(x,'on',on);tog(x,'late',on&&!hit)});
    r.querySelectorAll('.aX i').forEach((x,i)=>tog(x,'on',i<t.x));if(o&&t.x>o.x)replay(r.querySelector('.aBig'),'go');
    const c=r.querySelector('.aC'),h=t.end?`<small>W tej rundzie</small><div class="aG">${t.got.length?t.got.map(([n,p])=>`<p><span>${e(n)}</span><b>+${p}</b></p>`).join(''):'<p><span>Nikt nic nie trafił</span></p>'}</div>`:`<small>Teraz</small>${t.face}<b class="aN" style="font-size:${fit(t.name,5,36)}">${e(t.name)}</b>`;
    const put=()=>{if(c.dataset.h!==h){c.dataset.h=h;c.innerHTML=h;replay(c,'in')}};clearTimeout(r.__a);if(hop)r.__a=setTimeout(put,1300);else put()}
};

// 2. Co zniknęło: t={ph:'wait'|'look'|'hide'|'ask'|'show',first:[kolejność na początku],ord:[kolejność],gone,ok}
const LAB={wait:'Skup się!',look:'Patrz i zapamiętaj!',hide:'Coś znika…',ask:'Czego brakuje?'};
const znik={
  html:q=>`<div class="zH"><div class="c4Q"></div><div class="zS"><b></b></div></div><div class="zBar"><i></i></div><div class="zD"><div class="zI"></div><div class="zV l"></div><div class="zV r"></div><img class="zM" src="lew.webp" alt=""><div class="zW"></div></div>`,
  sync(r,q,t,o){const T=r.querySelector('.c4Q'),I=r.querySelector('.zI'),L=t.ph==='wait'?[]:t.ph==='look'?t.first:t.ord,k=L.join();
    T.textContent=t.ph==='show'?(t.ok?'Brawo, dobre oko!':'Ups, to było coś innego!'):t.ph==='wait'&&q.text||LAB[t.ph];
    const put=()=>{if(I.dataset.k===k)return;I.dataset.k=k;I.innerHTML=L.map(i=>`<span><i>${q.items[i][0]}</i><b>${e(q.items[i][1])}</b></span>`).join('')};
    // rzeczy zmieniają się dopiero, gdy kurtyna już zasłania stół
    clearTimeout(r.__z);if(t.ph==='hide'&&o)r.__z=setTimeout(put,750);else put();
    tog(r,'shut',t.ph==='hide'||t.ph==='wait');tog(r,'fin',t.ph==='show');
    const W=r.querySelector('.zW');if(t.ph==='show'){if(!W.innerHTML)W.innerHTML=`<i>${q.items[t.gone][0]}</i><small>Zniknęło:</small><b>${e(q.items[t.gone][1])}</b>`}else W.innerHTML='';
    const B=r.querySelector('.zBar i'),S=r.querySelector('.zS b'),s=t.ph==='look'?10:t.ph==='ask'?15:0;clearInterval(r.__s);
    const pk=t.ph+(t.run||'');if(r.dataset.ph!==pk){r.dataset.ph=pk;B.style.animation='none';void B.offsetWidth;if(s)B.style.animation=`zBar ${s}s linear both`;let n=s;S.textContent=s||'';tog(S.parentNode,'off',!s);
      if(s)r.__s=setInterval(()=>{if(!r.isConnected)return clearInterval(r.__s);n--;S.textContent=Math.max(0,n);if(n<=3&&n>0){replay(S.parentNode,'hot');window.ZQ_C4.sfx?.btick()}if(n<=0){clearInterval(r.__s);if(t.ph==='ask')window.ZQ_C4.sfx?.bad()}},1000)}}
};

// 3. Więcej czy mniej: t={k:lewa karta,open:ostatnia odkryta,g:''|'w'|'m',res:''|'ok'|'bad'|'take',pot,had:pula przed pudłem}; etap N: trafienie daje N punktów, pudło zabiera N
const num=n=>{const [a,b]=String(n).split('.');return (a.length>4?a.replace(/\B(?=(\d{3})+$)/g,' '):a)+(b?','+b:'')};
const wiem={
  html:q=>`${Q(q)}<div class="wT"><div class="wR">${q.items.map(([ic,n],i)=>`<div class="wC" style="--i:${i}"><i>${ic}</i><b style="font-size:${fit(n,5.2,50)}">${e(n)}</b><span class="wV"><u>?</u><em></em></span><s class="g"></s><s class="z"></s></div>`).join('')}</div><div class="wM"><b class="u">▲</b><b class="d">▼</b></div></div><div class="wP">${q.items.slice(1).map((_,i)=>`<i><b>${i+1}</b></i>`).join('')}<p></p><span class="wN"></span></div>`,
  sync(r,q,t,o){const C=[...r.querySelectorAll('.wC')],val=i=>`${q.about?'<small>około</small>':''}${num(q.items[i][2])}<small>${e(q.unit)}</small>`;
    r.style.setProperty('--k',t.k);
    C.forEach((x,i)=>{const on=i<=t.open,em=x.querySelector('em');if(on&&!em.innerHTML)em.innerHTML=val(i);if(!on)em.innerHTML='';tog(x,'on',on);tog(x,'ok',(t.res==='ok'||t.res==='take')&&i===t.k+1&&i===t.open);tog(x,'bad',t.res==='bad'&&i===t.open)});
    r.querySelector('.wM').dataset.g=t.g||'';
    const n=q.items.length-1,st=Math.min(n,t.k+1);
    r.querySelectorAll('.wP i').forEach((x,i)=>{tog(x,'on',i<t.pot);tog(x,'fall',t.res==='bad'&&i<t.had);tog(x,'up',t.res==='take'&&i<t.pot);tog(x,'now',!t.res&&i===t.k);x.style.setProperty('--j',i)});
    const p=r.querySelector('.wP p'),pk=n=>n===1?'punkt':n<5?'punkty':'punktów',ls=t.loss??st,ml=t.mul??1,m=t.res==='bad'?(ls?`Tracisz ${ls} ${pk(ls)}!`:'Pudło, ale bez kary!'):t.res==='take'?`Zabierasz ${t.pot} ${pk(t.pot)}!`:t.res==='ok'?(t.pot>=n?'Komplet!':`Zabierasz ${t.pot} czy ryzykujesz?`):`Grasz o ${st} ${pk(st)}`;
    r.querySelector('.wN').innerHTML=t.res==='ok'&&t.pot<n?`Dalej: trafisz <b>+${t.pot+1}</b> · pudło <b class="m">${ml?'−'+(t.pot+1)*ml:'0'}</b>`:'';
    if(p.textContent!==m){p.textContent=m;replay(p,'in')}}
};

// 4. Po nitce do kłębka: t={h:1..4,res:''|'ok'|'bad'}
const nitka={
  html:q=>`<svg class="nS" viewBox="0 0 1660 760" preserveAspectRatio="none" aria-hidden="true"><path d="M830 640C1400 700 1690 420 1560 70 1470-30 1300 90 1245 60S1050 30 1000 62 860 20 830 40 640 90 590 60 420 20 415 62 200 90 60 30" fill="none" stroke="#5a0b14" stroke-width="13"/><path d="M830 640C1400 700 1690 420 1560 70 1470-30 1300 90 1245 60S1050 30 1000 62 860 20 830 40 640 90 590 60 420 20 415 62 200 90 60 30" fill="none" stroke="#e8394b" stroke-width="7"/></svg>
    <div class="nC">${q.hints.map((_,i)=>`<div class="nK"><i class="nP"></i><div class="nF"><b>${4-i}</b><small>${4-i===1?'punkt':'punkty'}</small></div><div class="nB"></div></div>`).join('')}</div>
    <div class="nD"><div class="nG"></div><div class="nY"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="#8f1224"/><circle cx="100" cy="100" r="92" fill="none" stroke="#5a0b14" stroke-width="6"/><g fill="none" stroke="#e8394b" stroke-width="8" stroke-linecap="round"><path d="M22 74C70 30 140 26 180 66"/><path d="M14 98C66 52 146 48 188 92"/><path d="M16 122C70 76 142 74 187 116"/><path d="M60 24C28 78 34 144 74 184"/><path d="M84 14C52 74 58 148 100 190"/><path d="M110 12C82 74 88 146 126 186"/></g><g fill="none" stroke="#ff9aa1" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M40 60C80 34 130 32 164 56"/><path d="M30 112C80 72 140 72 176 106"/></g></svg><b>?</b></div><div class="nQ">${e(q.text||'')}</div><div class="nA"></div></div>`,
  sync(r,q,t,o){[...r.querySelectorAll('.nK')].forEach((x,i)=>{const on=i<t.h||!!t.res,B=x.querySelector('.nB');if(on&&!B.innerHTML)B.innerHTML=`<span style="font-size:${q.hints[i].length>34?'3.9vh':'4.5vh'}">${e(q.hints[i]).replace(/(^|\s)([a-z])\s/gi,'$1$2\u00a0')}</span>`;if(!on)B.innerHTML='';tog(x,'on',on);tog(x,'late',on&&i>=t.h);tog(x,'now',!t.res&&i===t.h-1)});
    const p=Math.max(1,5-t.h),G=r.querySelector('.nG'),h=t.res?(t.res==='ok'?`<small>Zdobywasz</small><b>+${p}</b>`:`<small>Tracisz</small><b>${(t.loss??p)?'−'+(t.loss??p):'0'}</b>`):`<small>Grasz za</small><b>${p}</b><small>${p===1?'punkt':'punkty'}</small>`;
    if(G.dataset.h!==h){G.dataset.h=h;G.innerHTML=h;replay(G,'in')}
    const A=r.querySelector('.nA');if(t.res){if(!A.innerHTML)A.innerHTML=`<b style="font-size:${fit(q.answer,9,66)}">${e(q.answer)}</b>`}else A.innerHTML='';tog(r,'fin',!!t.res);tog(r,'zle',t.res==='bad')}
};
const M={ank,znik,wiem,nitka};
// Układ liczony jest na pełny ekran (69vh). Gdy miejsca jest mniej, np. telefon z paskiem przeglądarki, całość się zmniejsza, zamiast nachodzić na siebie
const HH=69,vh=()=>{const p=document.createElement('i');p.style.cssText='position:fixed;height:100vh;width:0;visibility:hidden';document.body.append(p);const h=p.offsetHeight;p.remove();return h/100};
const fitBox=r=>{const b=r.parentNode;if(!b)return;const h=b.clientHeight,d=HH*vh(),k=h/d;if(k>=.995){r.style.height=r.style.width=r.style.transform=r.style.marginLeft='';return}
  const w=b.clientWidth/k;r.style.height=d+'px';r.style.width=w+'px';r.style.marginLeft=(b.clientWidth-w)/2+'px';r.style.transformOrigin='50% 0';r.style.transform=`scale(${k.toFixed(4)})`};
// Rysuje ekran kategorii w podanym miejscu; ponowne wywołanie z nowym stanem tylko go zmienia
window.ZQ_C4={PTS,M,kit:{e,fit,imF,sz,tog,replay,Q},show(box,kind,q,t){let r=box.querySelector('.c4');if(!r||r.dataset.q!==q.id){box.innerHTML=`<div class="c4 c4-${kind}" data-q="${e(q.id)}">${M[kind].html(q)}</div>`;r=box.firstElementChild;r.__t=null;fitBox(r);const x=r;new ResizeObserver((_,o)=>x.isConnected?fitBox(x):o.disconnect()).observe(box)}M[kind].sync(r,q,t,r.__t);r.__t=structuredClone(t);return r}};
})();
