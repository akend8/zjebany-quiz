// Przedstawienie graczy. W grze działa galeria (ZQ_ZAPV w tv.html), krol i karta są tylko na stronie z przykładami. Rusza się tylko położenie, rozmiar i przezroczystość gotowych warstw.
// Każda wersja dostaje { el, P, tag, D, t0, esc, face, TX, sfx, at } i sama buduje swój ekran. Czas na gracza (D) jest wspólny, bo pilot liczy z niego długość całości.
(()=>{
const E='cubic-bezier(.3,.7,.2,1)',POP='cubic-bezier(.2,1.35,.4,1)';
const go=(e,k,o)=>e&&e.animate(k,{fill:'both',easing:'linear',...o});
const intro=(i,n)=>i===0?'W narożniku numer jeden…':i===n-1?'I na koniec…':'Przed państwem…';
const fs=(t,max,w)=>Math.min(max,w/(.68*Math.max(3,t.length))).toFixed(1)+'vh';
const crown='<svg class="zKr" viewBox="0 0 100 62" aria-hidden="true"><path d="M6 56 2 16l24 17L50 2l24 31 24-17-4 40z" fill="#f2c14e" stroke="#7a4d10" stroke-width="3" stroke-linejoin="round"/><path d="M7 47h86v11H7z" fill="#c8902f" stroke="#7a4d10" stroke-width="3"/><circle cx="50" cy="52" r="4" fill="#b3202f"/><circle cx="27" cy="52" r="3.4" fill="#ffe9b8"/><circle cx="73" cy="52" r="3.4" fill="#ffe9b8"/></svg>';
const lamb=()=>{let d='M0 0H1600V60',n=8,w=200;for(let i=n;i>0;i--)d+=`Q${i*w-w/2} 175 ${(i-1)*w} 60`;return `<svg class="zLb" viewBox="0 0 1600 130" preserveAspectRatio="none" aria-hidden="true"><path d="${d}Z" fill="#7a1020" stroke="#e9b949" stroke-width="9"/><path d="M0 0H1600V30H0Z" fill="#4a0a14"/><path d="M0 32H1600" stroke="#ffe2a0" stroke-width="5"/></svg>`};

// 1. Wejście króla: kurtyna, reflektor, korona spada na głowę
function krol(c){const {el,P,tag,D,t0,esc,face,at,sfx}=c,n=P.length;el.classList.add('zA');
  el.innerHTML=`<div class="zSc"><i class="zRef"></i><i class="zPod"></i>${P.map((p,i)=>`<div class="zP" style="--c:${esc(p.color)}"><div class="zH">${face(p,'zF')}${crown}</div><b class="zN" style="font-size:${fs(p.name,12,112)}">${esc(p.name)}</b><em>${esc(tag[i])}</em></div>`).join('')}</div><i class="zK l"></i><i class="zK r"></i>${lamb()}<div class="zT">${P.map((p,i)=>`<span>${intro(i,n)}</span>`).join('')}</div><div class="anGo">${esc(c.end)}</div>`;
  const [L,R]=el.querySelectorAll('.zK'),o={delay:t0*1000,duration:D*1000,iterations:n};
  const cur=s=>[{transform:'none',offset:0},{transform:'none',offset:.15,easing:'cubic-bezier(.5,0,.2,1)'},{transform:`translateX(${s*84}%)`,offset:.36},{transform:`translateX(${s*84}%)`,offset:.885,easing:'cubic-bezier(.6,0,.4,1)'},{transform:'none',offset:1}];
  go(L,cur(-1),o);go(R,cur(1),o);
  const T=el.querySelectorAll('.zT span');
  el.querySelectorAll('.zP').forEach((x,i)=>{const s=(t0+i*D)*1000;
    go(T[i],[{opacity:0,transform:'translateY(2vh)'},{opacity:1,transform:'none',offset:.25},{opacity:1,offset:.7},{opacity:0,transform:'translateY(-2vh)'}],{delay:s,duration:1000,easing:E});
    go(x,[{opacity:0},{opacity:1,offset:.02},{opacity:1,offset:.98},{opacity:0}],{delay:s+500,duration:D*1000-500});
    go(x.querySelector('.zF'),[{transform:'translateY(5vh) scale(.8)'},{transform:'none'}],{delay:s+1000,duration:650,easing:POP});
    go(x.querySelector('.zKr'),[{opacity:0,transform:'translate(-50%,-46vh) rotate(-24deg)',easing:'cubic-bezier(.5,0,.9,.6)'},{opacity:1,offset:.08},{transform:'translate(-50%,0) rotate(-5deg)',offset:.6},{transform:'translate(-50%,-3.4vh) rotate(-9deg)',offset:.78},{opacity:1,transform:'translate(-50%,0) rotate(-5deg)'}],{delay:s+1750,duration:800});
    go(x.querySelector('.zN'),[{opacity:0,transform:'scale(1.7)'},{opacity:1,transform:'none'}],{delay:s+1350,duration:420,easing:POP});
    go(x.querySelector('em'),[{opacity:0,transform:'translateY(2.4vh)'},{opacity:1,transform:'none'}],{delay:s+2300,duration:450,easing:E});
    at(s+700,()=>sfx.whoosh());at(s+1450,()=>sfx.stamp());at(s+2200,()=>sfx.ok())});
  go(el.querySelector('.anGo'),[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{delay:(t0+n*D)*1000,duration:500,easing:POP});
  // koniec: kurtyna rozsuwa się prosto na koło fortuny, które już stoi pod spodem
  new MutationObserver((_,m)=>{if(!el.classList.contains('out'))return;m.disconnect();[[L,-1],[R,1]].forEach(([k,s])=>go(k,[{transform:getComputedStyle(k).transform},{transform:`translateX(${s*103}%)`}],{duration:580,easing:'cubic-bezier(.5,0,.3,1)'}));go(el.querySelector('.zLb'),[{transform:'none'},{transform:'translateY(-105%)'}],{delay:120,duration:460,easing:'ease-in'})}).observe(el,{attributes:true,attributeFilter:['class']});
}

// 2. Karta postaci: karta wlatuje, odwraca się, pokazuje statystyki, a potem ląduje na stole obok reszty
const ST={z:['Mózg','Morda','Wątroba'],f:['Wiedza','Humor','Apetyt']};
function karta(c){const {el,P,tag,D,t0,esc,face,at,sfx}=c,n=P.length;el.classList.add('zB');
  const stat=()=>{const v=[Math.ceil(Math.random()*24),76+Math.floor(Math.random()*24),25+Math.floor(Math.random()*60)].sort(()=>Math.random()-.5);return ST[c.fam?'f':'z'].map((t,i)=>`<div class="zS"><span>${t}</span><u><i style="--v:${v[i]/100}"></i></u><b>${v[i]}</b></div>`).join('')};
  el.innerHTML=`<div class="zW">${P.map((p,i)=>`<div class="zC" style="--c:${esc(p.color)}"><div class="zCf"><div class="zCa"><span class="zNr">${i+1}</span>${face(p,'zF')}<b class="zN" style="font-size:${fs(p.name,7.4,47)}">${esc(p.name)}</b><em>${esc(tag[i])}</em>${stat()}</div><div class="zCb"></div></div></div>`).join('')}</div><div class="anGo">${esc(c.end)}</div>`;
  const per=n<=6?n:Math.ceil(n/2),rows=Math.ceil(n/per),k0=Math.min(.21,1.32/n),kE=Math.min(rows>1?.44:.62,2.95/per),x0=i=>(i-(n-1)/2)*(52*k0+1.6),y0=39.5,
    pe=i=>{const r=Math.floor(i/per),m=r===rows-1?n-r*per:per;return[(i-r*per-(m-1)/2)*(52*kE+2.6),(r-(rows-1)/2)*(74*kE+3)+9]};
  const tr=(x,y,k)=>`translate(${x.toFixed(1)}vh,${y.toFixed(1)}vh) scale(${k.toFixed(3)})`,fin=(t0+n*D)*1000;
  el.querySelectorAll('.zC').forEach((x,i)=>{const s=(t0+i*D)*1000,big=tr(0,-9,1),out=(D-.75)*1000,side=i%2?-1:1,F=x.querySelector('.zCf');x.style.zIndex=n-i;
    go(x,[{opacity:0,transform:`translate(${side*125}vh,-4vh) rotate(${side*14}deg)`},{opacity:1,offset:.05},{opacity:1,transform:big}],{delay:s,duration:750,easing:'cubic-bezier(.15,.8,.3,1)'});
    go(F,[{transform:`rotateY(${side*180}deg)`},{transform:'rotateY(0deg)'}],{delay:s+450,duration:750,easing:'cubic-bezier(.4,0,.2,1)'});
    x.querySelectorAll('.zS').forEach((b,j)=>{go(b.querySelector('i'),[{transform:'scaleX(0)'},{transform:'scaleX(var(--v))'}],{delay:s+1500+j*380,duration:520,easing:E});go(b.querySelector('b'),[{opacity:0},{opacity:1}],{delay:s+1900+j*380,duration:160});at(s+1500+j*380,()=>sfx.tick())});
    setTimeout(()=>{if(!x.isConnected||el.dataset.stop)return;x.style.zIndex=1;go(x,[{transform:big},{transform:tr(x0(i),y0,k0)}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)'})},s+out);
    setTimeout(()=>{if(!x.isConnected||el.dataset.stop)return;const [a,b]=pe(i);go(x,[{transform:tr(x0(i),y0,k0)},{transform:tr(a,b,kE)}],{delay:i*50,duration:650,easing:POP})},fin);
    at(s,()=>sfx.whoosh());at(s+1050,()=>sfx.stamp());at(s+out,()=>sfx.whoosh())});
  go(el.querySelector('.anGo'),[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{delay:fin+350,duration:500,easing:POP});
}

// 3. Galeria królewska: kamera jedzie wzdłuż ściany i staje przy każdym portrecie
function galeria(c){const {el,P,tag,D,t0,esc,face,at,sfx}=c,n=P.length,G=60;el.classList.add('zG');
  el.innerHTML=`<div class="zWl">${'<i></i>'.repeat(3)}</div>${P.map((p,i)=>`<div class="zO" style="--c:${esc(p.color)}"><i class="zLp"></i><i class="zLs"></i><div class="zRm">${face(p,'zF')}</div><div class="zTb"><small>${intro(i,n)}</small><b style="font-size:${fs(p.name,8,62)}">${esc(p.name)}</b><em>${esc(tag[i])}</em></div></div>`).join('')}<div class="zO zEn"><div class="anGo">${esc(c.end)}</div></div>`;
  const W=el.querySelector('.zWl'),mv=1000,PRE=350;
  [...el.querySelectorAll('.zO')].forEach((x,i)=>{
    // portret żyje przez cztery przystanki: za ekranem, obok, na środku, obok
    // w ruchu tylko położenie: z widocznością w tych samych klatkach przeglądarka liczyłaby portret sama, a ścianę karta graficzna, i szarpałoby
    const st=k=>(t0+k*D)*1000;
    [[2,1,i-1],[1,0,i],[0,-1,i+1],[-1,-2,i+2]].forEach(([a,b,k])=>{if(k<0||k>n)return;const f=()=>{if(!x.isConnected||el.dataset.stop)return;const m=go(x,[{transform:`translateX(${a*G}vw)`},{transform:`translateX(${b*G}vw)`}],{duration:mv,easing:'cubic-bezier(.45,0,.2,1)'});if(b===-2)m.onfinish=()=>{x.style.visibility='hidden'}};setTimeout(f,st(k))});
    // portret najpierw się maluje, leżąc na środku prawie niewidoczny (dwa pierwsze zanim ekran się pojawi, kolejne w czasie postoju), potem czeka z boku
    const s=i>1?st(i-1)-2200:0,put=(o,v,k)=>{if(x.isConnected&&!el.dataset.stop){x.style.opacity=o;x.style.visibility=v;x.style.transform=`translateX(${k*G}vw)`}};
    if(i>1){put('','hidden',2);setTimeout(()=>put('.004','visible',0),s)}else put('.004','visible',0);
    setTimeout(()=>put('','visible',Math.min(2,i+1)),s+PRE);
    if(i<n){go(x.querySelector('.zLs'),[{opacity:0},{opacity:1,offset:.12},{opacity:.35,offset:.2},{opacity:1,offset:.32},{opacity:1}],{delay:st(i)+900,duration:700});
      go(x.querySelector('.zTb'),[{opacity:0,transform:'translateY(3vh)'},{opacity:1,transform:'none'}],{delay:st(i)+1250,duration:450,easing:E});
      at(st(i),()=>sfx.whoosh());at(st(i)+950,()=>sfx.tick());at(st(i)+1300,()=>sfx.ok())}});
  // napis końcowy nie wystaje z boku przy ostatnim graczu, pojawia się dopiero w drodze
  go(el.querySelector('.anGo'),[{opacity:0},{opacity:1}],{delay:(t0+n*D)*1000+150,duration:450});
  // ściana powtarza się co G, więc przesunięta wygląda tak samo: jej druga połowa maluje się, zanim ruszy kamera
  W.style.transform=`translateX(-${G}vw)`;setTimeout(()=>{W.style.transform=''},PRE);
  for(let k=0;k<=n;k++)setTimeout(()=>{if(W.isConnected&&!el.dataset.stop)go(W,[{transform:'none'},{transform:`translateX(-${G}vw)`}],{duration:mv,easing:'cubic-bezier(.45,0,.2,1)'})},(t0+k*D)*1000);
}
window.ZQ_ZAP={krol,karta,galeria};
})();
