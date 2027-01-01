// Pułapka. W grze działa Rozkaz króla (ZQ_PULV w tv.html), list i piwo są tylko na stronie z przykładami. Pusto = stary baner.
// Rusza się tylko położenie, rozmiar i przezroczystość gotowych warstw. Chwila wejścia pierwszych zdjęć jest taka jak dotąd. W grze (c.zyje) trwa bez końca, zdejmuje ją trapEnd w game.js.
(()=>{
const OUT='cubic-bezier(.3,.7,.2,1)',POP='cubic-bezier(.2,1.35,.4,1)',IO='cubic-bezier(.45,0,.2,1)';
const go=(e,k,o)=>e&&e.animate(k,{fill:'both',easing:'linear',...o});
const fit=(t,max,w)=>Math.min(max,w/(.66*Math.max(3,String(t).length))).toFixed(1)+'vh';
const T0=5000,GAP=900;// zdjęcia wchodzą od 5. sekundy, co 0,9 s
const foto=(c,cls)=>c.ph.map((f,i)=>`<span class="puF ${cls}" style="left:${(50+f.x-f.w/2).toFixed(1)}vw;top:${(47+f.y-f.h/2).toFixed(1)}vh;width:${f.w}vw;height:${f.h}vh;z-index:${3+i}"><img src="${c.esc(f.src)}" alt="" style="object-position:${f.pos}${f.all?';object-fit:contain':''}"></span>`).join('');
const plate=c=>`<span class="puB">${c.face(c.p)}<b style="font-size:${fit(c.p.name+' pije!',8.4,96)}">${c.esc(c.p.name)} pije!</b></span>`;
const showPlate=(c,d)=>go(c.v.querySelector('.puB'),[{opacity:0,transform:'translate(-50%,18vh)'},{opacity:1,transform:'translate(-50%,0)'}],{delay:d,duration:600,easing:POP});
// zdjęcia są rozpakowane i narysowane prawie niewidocznie (opacity .004), zanim wejdą, żeby wejście nie przycinało
const Z=.004;
const each=(c,f)=>c.v.querySelectorAll('.puF').forEach((e,i)=>{const d=T0+i*GAP;e.firstChild.decode?.().catch(()=>{});f(e,i,d);c.at(d+250,()=>c.sfx.whoosh?.())});

// Pułapka trwa, aż prowadzący kliknie na pilocie. Gdy zdjęć jest więcej niż 4, co chwilę wchodzi następny zestaw: ładuje się, gdy stary jeszcze wisi
const WISI=9000;
function dalsze(c,cls,wejdz){if(!c.next)return;const v=c.v;let stare=[...v.querySelectorAll('.puF')];
  const runda=()=>{const t=document.createElement('template');t.innerHTML=foto({...c,ph:c.next()},cls);const nowe=[...t.content.children];v.querySelector('.puB').before(...nowe);
    const gotowe=Promise.all(nowe.map(e=>e.firstChild.decode().catch(()=>{}).then(()=>{e.style.opacity=Z})));
    c.at(WISI,()=>Promise.race([gotowe,new Promise(r=>setTimeout(r,5000))]).then(()=>c.at(0,()=>{
      const S=stare;stare=nowe;S.forEach((e,i)=>go(e,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-9vh)'}],{delay:i*110,duration:420,easing:'ease-in',fill:'forwards'}));
      c.at(900,()=>S.forEach(e=>e.remove()));
      nowe.forEach((e,i)=>{const d=420+i*GAP;wejdz(e,i,d);c.at(d+250,()=>c.sfx.whoosh?.())});
      c.at(420+nowe.length*GAP,runda)})))};
  c.at(T0+c.ph.length*GAP,runda)}

// 1. Rozkaz króla: król zsuwa okulary i podnosi kufel, rozwija się pergamin z wyrokiem, potem zdjęcia wieszają się na ścianie w złotych ramach
const LW=[['lew-okulary',37.556,31,24.556,7.778],['lew-kufel',25,65.111,41.778,32.778]];
function krol(c){const {v,p,esc,at,sfx,ph}=c;v.classList.add('puK');
  v.innerHTML=`<span class="puW"></span><span class="puL"><img src="fx/lew-tlo.webp" alt="">${LW.map(([n,x,y,w,h],i)=>`<img class="${i?'kuf':'oku'}" src="fx/${n}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">`).join('')}</span><span class="puP"><i class="pap"></i><i class="wal g"></i><i class="wal d"></i><span class="tx"><small>Rozkaz króla</small><strong>PUŁAPKA!</strong>${c.face(p)}<b style="font-size:${fit(p.name,8.6,52)}">${esc(p.name)}</b><em>pije!</em></span><i class="pie"></i></span>${foto(c,'zl')}${ph.length?plate(c):''}`;
  const q=s=>v.querySelector(s),kuf=q('.kuf'),oku=q('.oku');
  go(q('.puL'),[{opacity:0,transform:'translateX(12vh)'},{opacity:1,transform:'none'}],{duration:600,easing:OUT});
  const H='74vh',o={delay:350,duration:750,easing:IO};
  go(q('.pap'),[{transform:'scaleY(0)'},{transform:'none'}],o);go(q('.wal.d'),[{transform:`translateY(-${H})`},{transform:'none'}],o);
  go(q('.puP'),[{opacity:0},{opacity:1}],{delay:200,duration:200});
  [...q('.tx').children].forEach((e,i)=>go(e,[{opacity:0,transform:i===1?'scale(1.9)':'translateY(2.5vh)'},{opacity:1,transform:'none'}],{delay:[900,1150,1750,1900,2300][i],duration:i===1?380:420,easing:i===1?POP:OUT}));
  go(q('.pie'),[{opacity:0,transform:'scale(2.6) rotate(-30deg)'},{opacity:1,offset:.5},{opacity:1,transform:'rotate(-12deg)'}],{delay:3000,duration:340,easing:'cubic-bezier(.5,0,.8,.6)'});
  at(350,()=>sfx.whoosh?.());at(1200,()=>sfx.stamp?.());at(3300,()=>sfx.stamp?.());
  const dn='translate(1.5%,63%) rotate(1.6deg)',up='translateY(-4%) rotate(-10deg)';
  const zdrowie=d=>{go(oku,[{transform:'none'},{transform:dn,offset:.2},{transform:dn,offset:.75},{transform:'none'}],{delay:d,duration:2600,easing:IO,fill:'none'});go(kuf,[{transform:'none'},{transform:up,offset:.3},{transform:'translateY(-3.4%) rotate(-7.5deg)',offset:.45},{transform:up,offset:.7},{transform:'none'}],{delay:d+200,duration:2500,easing:IO,fill:'none'})};
  if(!ph.length){if(c.zyje){const w=()=>{zdrowie(0);at(3900,w)};at(1700,w)}else for(let d=1700;d<c.dur-3500;d+=3900)zdrowie(d);return}
  zdrowie(1700);
  go(q('.puP'),[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14vh)'}],{delay:T0-450,duration:450,easing:'ease-in',fill:'forwards'});
  go(q('.puL'),[{opacity:1},{opacity:0}],{delay:T0-350,duration:500,fill:'forwards'});
  const wies=(e,i,d)=>go(e,[{opacity:Z,transform:`translateY(-26vh) rotate(${i%2?4:-4}deg)`},{opacity:1,offset:.25},{opacity:1,transform:`translateY(1.2vh) rotate(${i%2?-1.4:1.4}deg)`,offset:.6},{opacity:1,transform:'none'}],{delay:d,duration:800,easing:OUT});
  each(c,wies);dalsze(c,'zl',wies);
  showPlate(c,T0+ph.length*GAP);
}

// 2. List gończy: plakat z twarzą spada na deski, pieczątka z wyrokiem, a zdjęcia przypinają się jako dowody
function list(c){const {v,p,esc,at,sfx,ph}=c;v.classList.add('puG');
  v.innerHTML=`<span class="puW"></span><span class="puP"><i class="gw l"></i><i class="gw r"></i><small>List gończy</small>${c.face(p)}<b style="font-size:${fit(p.name,10,62)}">${esc(p.name)}</b><em>za wpadnięcie w pułapkę</em><strong>PIJE!</strong></span>${foto(c,'po')}${ph.length?plate(c):''}`;
  const q=s=>v.querySelector(s);
  go(q('.puP'),[{opacity:0,transform:'translateY(-30vh) rotate(9deg) scale(1.5)'},{opacity:1,offset:.3},{opacity:1,transform:'rotate(-2.4deg)'}],{delay:250,duration:520,easing:'cubic-bezier(.4,0,.6,1)'});
  at(700,()=>sfx.stamp?.());
  go(q('.puP strong'),[{opacity:0,transform:'rotate(-24deg) scale(3)'},{opacity:1,offset:.5},{opacity:1,transform:'rotate(-14deg)'}],{delay:2300,duration:340,easing:'cubic-bezier(.5,0,.8,.6)'});
  at(2600,()=>sfx.stamp?.());
  if(!ph.length)return;
  go(q('.puP'),[{opacity:1,transform:'rotate(-2.4deg)'},{opacity:0,transform:'rotate(-7deg) scale(.7)'}],{delay:T0-400,duration:450,easing:'ease-in',fill:'forwards'});
  each(c,(e,i,d)=>{const r=[-2.2,1.8,-1.4,2.4][i%4],s=ph[i].x<0?-1:1;go(e,[{opacity:Z,transform:`translate(${s*60}vw,${i%2?30:-30}vh) rotate(${s*50}deg) scale(1.3)`},{opacity:1,offset:.12},{opacity:1,transform:`rotate(${r}deg)`}],{delay:d,duration:650,easing:'cubic-bezier(.2,.8,.3,1)'})});
  showPlate(c,T0+ph.length*GAP);
}

// 3. Zalewa nas piwo: ekran napełnia się jak kufel, twarz unosi się na pianie, zdjęcia wypływają od dołu. W rodzinnym zamiast piwa jest kompot.
function piwo(c){const {v,p,esc,at,sfx,ph}=c;v.classList.add('puZ');if(c.fam)v.classList.add('kom');
  const R=i=>(i*37%97)/97;
  let d='M0 80';const n=16,w=1600/n;for(let i=0;i<n;i++){const h=26+R(i+3)*44;d+=`Q${i*w+w/2} ${80-h*1.7} ${(i+1)*w} ${80-(i%2)*8}`}
  v.innerHTML=`<span class="puW"></span><strong>PUŁAPKA!</strong><span class="puN"><svg viewBox="0 0 1600 150" preserveAspectRatio="none" aria-hidden="true"><path d="${d}V150H0Z"/></svg><i class="ply"></i>${Array.from({length:12},(_,i)=>`<i class="bb" style="left:${(3+R(i+1)*94).toFixed(1)}%;--s:${(1.4+R(i+7)*2.4).toFixed(1)}vh"></i>`).join('')}</span><span class="puP">${c.face(p)}<b style="font-size:${fit(p.name+' pije!',9.4,110)}">${esc(p.name)} pije!</b></span>${foto(c,'ba')}${ph.length?plate(c):''}`;
  const q=s=>v.querySelector(s),N=q('.puN'),P=q('.puP');
  go(q(':scope>strong'),[{opacity:0,transform:'scale(1.9)'},{opacity:1,transform:'none'}],{delay:250,duration:380,easing:POP});at(300,()=>sfx.stamp?.());
  go(N,[{transform:'translateY(112vh)'},{transform:'translateY(58vh)'}],{delay:700,duration:2300,easing:IO});at(800,()=>sfx.whoosh?.());
  go(P,[{opacity:0,transform:'translate(-50%,70vh)'},{opacity:1,offset:.2},{opacity:1,transform:'translate(-50%,0)'}],{delay:800,duration:2250,easing:IO});
  go(P.firstElementChild,[{transform:'translateY(-.8vh) rotate(-4deg)'},{transform:'translateY(1vh) rotate(4deg)'}],{duration:1300,iterations:Math.round(c.dur/1300),direction:'alternate',easing:'ease-in-out'});
  v.querySelectorAll('.bb').forEach((b,i)=>go(b,[{opacity:0,transform:'translateY(60vh)'},{opacity:.75,offset:.2},{opacity:.75,offset:.85},{opacity:0,transform:'translateY(6vh)'}],{delay:1500+R(i+11)*3000,duration:2600+R(i+5)*2200,iterations:ph.length?2:4}));
  if(!ph.length)return;
  go(q(':scope>strong'),[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-12vh)'}],{delay:T0-500,duration:400,easing:'ease-in',fill:'forwards'});
  go(N,[{transform:'translateY(58vh)'},{transform:'translateY(-16vh)'}],{delay:T0-500,duration:1500,easing:IO,fill:'forwards'});
  go(P,[{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-40vh)'}],{delay:T0-450,duration:750,easing:'ease-in',fill:'forwards'});
  each(c,(e,i,dl)=>go(e,[{opacity:Z,transform:`translateY(80vh) rotate(${i%2?9:-9}deg)`},{opacity:1,offset:.15},{opacity:1,transform:`rotate(${[-1.6,1.4,1.2,-1.4][i%4]}deg)`}],{delay:dl,duration:950,easing:'cubic-bezier(.2,.9,.3,1.06)'}));
  showPlate(c,T0+ph.length*GAP);
}
// obrazki króla czekają w pamięci, także po odświeżeniu TV w środku gry
if(window.ZQ_TV)setTimeout(()=>['lew-tlo','lew-okulary','lew-kufel'].forEach(n=>{const i=new Image();i.src=`fx/${n}.webp`;(window.__puI=window.__puI||[]).push(i);i.decode?.().catch(()=>{})}),4000);
window.ZQ_PUL={krol,list,piwo};
})();
