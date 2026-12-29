// Nowe przejścia i efekty na TV. Działają tylko wtedy, gdy strona ustawi window.ZQ_EF, np. {przejscie:'losowo',monety:1,korona:1,seria:1} (przejście: ostrza, karty, proporce albo losowo).
// Wszystko rusza się samym położeniem, obrotem, rozmiarem i przezroczystością, na gotowych obrazkach.
(()=>{
const EF=window.ZQ_EF=window.ZQ_EF||{},vh=()=>innerHeight/100,an=(e,k,d,o)=>e.animate(k,{duration:d,fill:'both',...o});
const el=(c,h='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;return e};
for(const n of ['ef-moneta','ef-plomien','ef-karta','ef-korona']){const i=new Image();i.src=`fx/${n}.webp`;i.decode?.().catch(()=>{})}

// monety i korona w locie: dosc() kończy je od razu razem z dźwiękami
const LT=new Set(),po=(f,ms)=>{const t=setTimeout(()=>{LT.delete(t);f()},ms);LT.add(t)};
EF.dosc=()=>{LT.forEach(clearTimeout);LT.clear();document.querySelectorAll('.efM,.efC,.efN').forEach(e=>e.remove())};

// ----- 1. przejście między ekranami: zasłona zamyka się, pod nią powstaje nowy ekran, zasłona odjeżdża -----
let Z=null;
const lew=(z,t)=>{const l=el('efL');z.append(l);an(l,[{transform:'scale(.3) rotate(-25deg)',opacity:0},{transform:'scale(1.08) rotate(3deg)',opacity:1,offset:.7},{transform:'none',opacity:1}],380,{delay:t,easing:'ease-out'});return()=>an(l,[{transform:'none',opacity:1},{transform:'scale(1.35)',opacity:0}],260,{easing:'ease-in'})};
const RODZ={
  ostrza(z){const n=7,L=Array.from({length:n},(_,i)=>{const b=el('efB'+(i%2?' b':''));b.style.left=-18+i*22+'vw';z.append(b);an(b,[{transform:'translateX(-170vw) skewX(-14deg)'},{transform:'translateX(0) skewX(-14deg)'}],430,{delay:(n-1-i)*36,easing:'cubic-bezier(.35,0,.2,1)'});return b}),l=lew(z,470);
    return{d:680,out(){l();L.forEach((b,i)=>an(b,[{transform:'translateX(0) skewX(-14deg)'},{transform:'translateX(170vw) skewX(-14deg)'}],520,{delay:90+(n-1-i)*42,easing:'cubic-bezier(.6,0,.75,.4)'}));return 90+6*42+520}}},
  karty(z){const T=el('efT'),L=[];z.append(T);for(let r=0;r<3;r++)for(let c=0;c<4;c++){const k=el('efK');k.style.left=c*25-.2+'vw';k.style.top=r*33.33-.33+'vh';k.rc=r+c;z.append(k);L.push(k)}
    const O=L.map((_,i)=>i).sort(()=>Math.random()-.5);L.forEach((k,i)=>{const dx=(1.5-i%4)*25,dy=(2.6-Math.floor(i/4))*40;an(k,[{transform:`translate(${dx}vw,${dy}vh) rotate(${Math.round(Math.random()*160-80)}deg) scale(.45)`,opacity:1},{transform:'none',opacity:1}],360,{delay:O[i]*30,easing:'cubic-bezier(.2,.8,.3,1)'})});an(T,[{opacity:0},{opacity:1}],120,{delay:560});
    return{d:720,out(){T.remove();L.forEach(k=>an(k,[{transform:'perspective(120vh) rotateY(0)',opacity:1},{transform:'perspective(120vh) rotateY(90deg)',opacity:1}],280,{delay:60+k.rc*70,easing:'ease-in'}));return 60+5*70+280}}},
  proporce(z){const K=[2,1,3,0,4],L=K.map((c,i)=>{const p=el('efP','<i></i><u></u>');p.style.left=c*20-.3+'vw';z.append(p);an(p,[{transform:'translateY(-134vh)'},{transform:'translateY(1.6vh)',offset:.78},{transform:'none'}],520,{delay:i*52,easing:'cubic-bezier(.3,.1,.3,1)'});return p});
    return{d:760,out(){L.forEach((p,i)=>an(p,[{transform:'none'},{transform:'translateY(2vh)',offset:.18},{transform:'translateY(-134vh)'}],520,{delay:60+i*52,easing:'cubic-bezier(.5,0,.8,.5)'}));return 60+4*52+520}}},
};
// losowo: każde przejście wypada raz na trzy, nigdy dwa razy z rzędu to samo
let worek=[],ost='';
const los=()=>{if(!worek.length){worek=Object.keys(RODZ).sort(()=>Math.random()-.5);if(worek[0]===ost)worek.push(worek.shift())}return ost=worek.shift()};
EF.zaslon=()=>{const f=RODZ[EF.przejscie==='losowo'&&!Z?los():EF.przejscie];if(!f||Z)return 0;EF.dosc();document.querySelectorAll('.ldrMsg').forEach(e=>e.remove());const z=el('efZ');document.body.append(z);Z={z,...f(z)};EF.sfx?.whoosh?.();Z.t=setTimeout(EF.odslon,Z.d+1800);return Z.d};
EF.odslon=()=>{if(!Z)return;const o=Z;Z=null;clearTimeout(o.t);const t=o.out();EF.sfx?.whoosh?.();setTimeout(()=>o.z.remove(),t+60)};

// ----- 2. monety: jedna moneta to jeden punkt. cele=[{x,y}], krok(i,ile) po każdej, koniec() po ostatniej -----
const luk=(a,b,h,n=9)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return[a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t-4*h*t*(1-t)]});
EF.lec=(d,od,cele,krok,koniec)=>{const v=vh(),n=Math.max(1,Math.min(Math.abs(d),8,Math.floor(30/cele.length))),wart=i=>Math.floor((i+1)*Math.abs(d)/n)-Math.floor(i*Math.abs(d)/n);let last=0;
  const moneta=()=>{const m=el('efM','<i></i>');document.body.append(m);m.firstChild.animate([{transform:'rotateY(0)'},{transform:'rotateY(360deg)'}],{duration:620+Math.random()*200,iterations:Infinity});return m};
  cele.forEach((c,j)=>{for(let i=0;i<n;i++){const m=moneta(),k=j*n+i,N=cele.length*n,t0=k*Math.min(120,900/N);let K,T,hit;
    if(d>0){const a=Math.PI*(1.15+.7*(N>1?k/(N-1):.5)),s={x:od.x+Math.cos(a)*v*(16+N*1.3),y:od.y+Math.sin(a)*v*15},L=luk(s,c,v*9);
      K=[{transform:`translate(${od.x}px,${od.y}px) scale(.2)`,opacity:0,offset:0,easing:'cubic-bezier(.2,1.3,.4,1)'},{transform:`translate(${s.x}px,${s.y}px) scale(1)`,opacity:1,offset:.3},{transform:`translate(${s.x}px,${s.y-v}px) scale(1)`,opacity:1,offset:.42},...L.slice(1).map(([x,y],q)=>({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1-.52*(q+1)/8).toFixed(3)})`,opacity:1,offset:.42+.58*((q+1)/8)**.8}))];T=1250;hit=t0+T}
    else{const sx=(Math.random()-.5)*v*30,L=luk(c,{x:c.x+sx,y:innerHeight+v*8},v*(16+Math.random()*10));K=L.map(([x,y],q)=>({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(.5+.5*Math.min(1,q/3)).toFixed(3)})`,opacity:1}));T=1150;hit=t0+80}
    an(m,K,T,{delay:t0});last=Math.max(last,hit);po(()=>{krok(j,wart(i));EF.sfx?.[d>0?'coin':'tick']?.()},hit);po(()=>m.remove(),t0+T+30)}});
  po(koniec,last+20)};

// ----- 3. korona leci od starego lidera do nowego -----
EF.koronaLot=(a,b,face,imie,naKoniec)=>{const v=vh(),c=el('efC','<i>👑</i>'),L=luk({x:a.left+a.width/2,y:a.top+a.height/2},{x:b.left+b.width/2,y:b.top+b.height/2},v*30,11),k=b.height/(3.4*v)||1;document.body.append(c);
  an(c,L.map(([x,y],i)=>({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(k*(1+2.6*Math.sin(Math.PI*i/10))).toFixed(3)})`})),1150,{easing:'cubic-bezier(.45,.05,.45,1)'});an(c.firstChild,[{transform:'rotate(0)'},{transform:`rotate(${b.left>a.left?360:-360}deg)`}],1150,{easing:'ease-in-out'});
  EF.sfx?.whoosh?.();po(()=>{c.remove();naKoniec();EF.sfx?.win?.();
    const n=el('efN',`${face}<p><small>Korona zmienia głowę!</small><b></b></p>`);n.querySelector('b').textContent=imie+' prowadzi';document.body.append(n);
    an(n,[{transform:'translate(-50%,8vh) scale(.6)',opacity:0,offset:0,easing:'cubic-bezier(.2,1.3,.4,1)'},{transform:'translate(-50%,0)',opacity:1,offset:.13},{transform:'translate(-50%,0)',opacity:1,offset:.9},{transform:'translate(-50%,3vh)',opacity:0,offset:1}],3000);po(()=>n.remove(),3050)},1150)};

// ----- 4. seria: od trzeciej dobrej odpowiedzi z rzędu buźka na pasku płonie -----
// Do wejścia banera płomień zostaje taki, jaki był, żeby nie zdradzał, czy odpowiedź była dobra.
const pali={},OGN='<span class="efO"><i></i><i></i><i></i></span>';
EF.ogien=(p,czekaj)=>{if(!czekaj||!(p.id in pali))pali[p.id]=(p.st?.row||0)-(czekaj?1:0)>=3;return EF.seria&&pali[p.id]?OGN:''};
EF.ogniska=L=>{for(const p of L){const c=document.querySelector(`#tvScore [data-p="${CSS.escape(p.id)}"]`);if(!c)continue;const o=c.querySelector('.efO'),h=EF.ogien(p);c.classList.toggle('efH',!!h);if(h&&!o)c.insertAdjacentHTML('afterbegin',h);else if(!h&&o)o.remove()}};
EF.wGazie=(p,z)=>{const t=el('ldrMsg');t.textContent=`🔥 ${p.name}: ${p.st.row} z rzędu!`;EF.przy(t,z);setTimeout(()=>t.remove(),2800)};
// napis tuż nad paskiem z punktami, obok buźki (i jej płomienia), żeby nie zasłaniał odpowiedzi
EF.przy=(t,z)=>{document.body.append(t);const v=innerHeight/100,w=t.offsetWidth,g=document.getElementById('tvScore')?.getBoundingClientRect().top||z.top,P=z.left+9*v+w<innerWidth-2*v;t.style.left=(P?z.left+9*v+w/2:Math.max(2*v+w/2,z.left-1*v-w/2))+'px';t.style.bottom=innerHeight-Math.min(g+.8*v,z.top-.4*v)+'px'};
EF.stop=()=>{EF.dosc();document.querySelectorAll('.efZ').forEach(e=>e.remove());if(Z)clearTimeout(Z.t);Z=null};
})();
