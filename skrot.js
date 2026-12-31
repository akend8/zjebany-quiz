// Skrót wieczoru: krótki film na taśmie, tuż przed podium. Na razie tylko na stronie z przykładami (podglad.html?film)
// ZQ_SKR({el,P,fam,esc,face,sfx,at,dz,lekki,D}) gdzie D to dane z wieczoru; scena bez danych po prostu wypada. Zwraca czas całości w ms.
// D={pytan,dobrych,pudel,pulapek,minut, seria:{p,ile}, wtopa:{p,pyt,dal,ma}, korona:[p,…], rysunki:[{p,co,img}], magnes:{p,ile}}
(()=>{
const go=(e,k,o)=>e?.animate(k,{fill:'both',easing:'cubic-bezier(.2,.8,.3,1)',...o});
let cx=null;const szer=t=>{cx=cx||document.createElement('canvas').getContext('2d');cx.font='900 100px Montserrat';return Math.max(.6,cx.measureText(t).width/100)};
const odm=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const L0=['sceny/kino.webp','sceny/scena.webp','sceny/noc.webp','sceny/stadion.webp','sceny/budowa.webp','film/korona-hd.webp','fx/ef-plomien.webp'];L0.forEach(u=>{const i=new Image;i.src=u;i.decode?.().catch(()=>{})});
window.ZQ_SKR=({el,P,fam,esc,face,sfx,at,dz,lekki,D})=>{
  const W=innerWidth/innerHeight*100,G=id=>P.find(p=>p.id===id);
  // kto wyszedł w trakcie gry, tego scena wypada
  D={...D};for(const k of ['seria','wtopa','magnes'])if(!G(D[k]?.p))D[k]=null;D.korona=(D.korona||[]).filter(G).filter((x,i,a)=>x!==a[i-1]);D.rysunki=(D.rysunki||[]).filter(r=>G(r.p));
  const fs=(t,max,w)=>Math.min(max,w/szer(t)).toFixed(2);
  const imie=(p,max=9,w=W*.3)=>`<b class="skrI" style="font-size:${fs(p.name,max,w)}vh">${esc(p.name)}</b>`;
  el.classList.add('skr');if(lekki)el.classList.add('lek');
  el.innerHTML='<div class="skrK"></div>'+(lekki?'':'<i class="skrZ"></i>');const K=el.firstChild;let t=0,nr=0,mz=null; // mz: pianino jak w niemym kinie, ścisza się pod trąbkę
  const cich=(ms,v=.28)=>{dz?.glos(mz,v,.12);at(ms,()=>dz?.glos(mz,.8,.5))};
  // klatka taśmy wjeżdża od dołu i wypycha poprzednią; w ekranie są najwyżej dwie
  const kl=(ms,tlo,html,f)=>{const s=t,k=++nr;at(s,()=>{const d=document.createElement('div');d.className='skrF';d.innerHTML=`<i class="skrP"></i><i class="skrP r"></i><div class="skrO">${tlo?`<img class="skrT" src="sceny/${tlo}.webp" alt=""><i class="skrC"></i>`:''}<div class="skrW">${html}</div></div><small class="skrN">MOCNY ${String(k).padStart(2,'0')} ▸</small>`;
    const o=K.lastElementChild;K.append(d);if(o){go(d,[{transform:'translateY(104%)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.6,0,.2,1)'});go(o,[{transform:'none'},{transform:'translateY(-104%)'}],{duration:620,easing:'cubic-bezier(.6,0,.2,1)'}).finished.then(()=>o.remove()).catch(()=>{})}
    f?.(d,ms)});t+=ms};
  const wejdz=(x,d,k)=>go(x,k||[{opacity:0,transform:'translateY(4vh)'},{opacity:1,transform:'none'}],{duration:480,delay:d});
  const bum=(x,d)=>go(x,[{opacity:0,transform:'scale(1.7)'},{opacity:1,transform:'scale(.95)',offset:.65},{opacity:1,transform:'none'}],{duration:360,delay:d,easing:'ease-out'});
  const tyt=(x,y='')=>`<h2 style="font-size:${fs(x+y,9,W*.68)}vh">${x}${y?`<u>${y}</u>`:''}</h2>`;
  // 3, 2, 1 jak na starej taśmie
  kl(2250,'','<div class="skrS"><i class="skrG"></i><b>3</b><b>2</b><b>1</b></div>',d=>{go(d.querySelector('.skrG'),[{transform:'rotate(0)'},{transform:'rotate(1080deg)'}],{duration:2250,easing:'linear'});d.querySelectorAll('b').forEach((x,i)=>{at(i*750,()=>sfx.btick());go(x,[{opacity:0},{opacity:1,offset:.02},{opacity:1,offset:.98},{opacity:0}],{duration:750,delay:i*750,easing:'linear'})})});
  // tytuł i liczby
  const N=[[D.pytan,odm(D.pytan,'pytanie','pytania','pytań')],[D.pudel,odm(D.pudel,'pudło','pudła','pudeł')],[D.pulapek,odm(D.pulapek,'pułapka','pułapki','pułapek')]].filter(x=>x[0]>0),g=Math.floor((D.minut||0)/60),mi=(D.minut||0)%60;
  if(D.minut)N.push([g?`${g}:${String(mi).padStart(2,'0')}`:mi,g?'na zegarze':odm(mi,'minuta','minuty','minut')]);
  kl(4600,'kino',`<h1 style="font-size:${fs('SKRÓT WIECZORU',15,W*.72)}vh">SKRÓT WIECZORU</h1><p>${fam?'czyli najlepsze momenty':'czyli co tu się, kurwa, działo'}</p><div class="skrL">${N.map(([a,b])=>`<span><b>${a}</b><small>${b}</small></span>`).join('')}</div>`,d=>{mz=dz?.graj('sk-pianino',{gl:.8});bum(d.querySelector('h1'),350);wejdz(d.querySelector('p'),900);d.querySelectorAll('.skrL span').forEach((x,i)=>{bum(x,1400+i*420)})});
  // najlepsza seria
  if(D.seria?.ile>2){const p=G(D.seria.p),k=Math.min(8,D.seria.ile);
    kl(4700,'stadion',`${tyt('NAJLEPSZA SERIA')}<div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,11,W*.4)}<div class="skrM" style="--n:${k}">${'<img src="fx/ef-plomien.webp" alt="">'.repeat(k)}</div><strong>${D.seria.ile} dobrych z rzędu</strong><em>${fam?'Nie do zatrzymania':'Mózg nie pytał wątroby o zdanie'}</em></div></div>`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrA'),550,[{opacity:0,transform:'translateX(-14vh)'},{opacity:1,transform:'none'}]);wejdz(d.querySelector('.skrI'),700);
      const F=[...d.querySelectorAll('.skrM img')],s=1100,q=Math.min(260,1500/k);F.forEach((x,i)=>{go(x,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.2)',offset:.6},{opacity:1,transform:'none'}],{duration:320,delay:s+i*q});if(!lekki)at(s+i*q+340,()=>x.isConnected&&x.animate([{transform:'none'},{transform:'scale(.94,1.08)'}],{duration:380+i*37,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}))});
      const e=s+k*q+150;bum(d.querySelector('strong'),e);at(e,()=>dz?.graj('sk-korona',{gl:.7}));wejdz(d.querySelector('em'),e+450)})}
  // wtopa
  if(D.wtopa){const w=D.wtopa,p=G(w.p),l=typeof w.dal==='number'&&typeof w.ma==='number',f=x=>typeof x==='number'?x.toLocaleString('pl-PL'):x,B=l?`Pomyłka tylko o ${f(Math.abs(w.dal-w.ma))}`:'';
    kl(5600,'noc',`${tyt('WTOPA WIECZORU')}<div class="skrQ">${esc(w.pyt)}</div><div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,8,W*.36)}<span class="skrV zl"><small>odpowiedź</small><b>${esc(f(w.dal))}</b></span></div><div class="skrD dr"><span class="skrV"><small>prawda</small><b>${esc(f(w.ma))}</b></span></div></div><em>${B||(fam?'Liczy się odwaga':'Google płacze')}</em>`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrQ'),650);wejdz(d.querySelector('.skrA'),1300);wejdz(d.querySelector('.skrI'),1450);bum(d.querySelector('.zl'),2050);bum(d.querySelector('.dr .skrV'),3050);at(3050,()=>{cich(2300);dz?.graj('sk-traba',{gl:.9})});wejdz(d.querySelector('.skrW>em'),3750)})}
  // korona: przelatuje po głowach, a na końcu ucieka w górę, żeby nie zdradzić wyniku
  if(D.korona.length>2){const ids=[...new Set(D.korona)].slice(0,6),H=D.korona.filter(x=>ids.includes(x)).filter((x,i,a)=>x!==a[i-1]).slice(-7),il=D.korona.length-1,kr=Math.min(24,W*.8/ids.length-3),k0=Math.min(560,3000/H.length);
    kl(1500+H.length*k0+1700,'scena',`${tyt('KORONA ZMIENIAŁA GŁOWĘ ',`${il} ${il===1?'RAZ':'RAZY'}`)}<div class="skrB" style="--h:${kr.toFixed(1)}vh">${ids.map(i=>`<span>${face(G(i))}<b style="font-size:${fs(G(i).name,4.6,kr+3)}vh">${esc(G(i).name)}</b></span>`).join('')}<img class="skrX" src="film/korona-hd.webp" alt=""></div><em>${fam?'A gdzie wyląduje na koniec?':'A na czyim łbie wyląduje na koniec?'}</em>`,d=>{
      wejdz(d.querySelector('h2'),350);const S=[...d.querySelectorAll('.skrB>span')],x=d.querySelector('.skrX'),st=kr+4;S.forEach((s,i)=>wejdz(s,500+i*80));
      const X=i=>((ids.indexOf(H[i])-(ids.length-1)/2)*st).toFixed(1),s0=1200,kl_=[{transform:`translate(${X(0)}vh,-70vh)`,easing:'cubic-bezier(.4,0,1,1)'}],sum=(H.length+1)*k0;let c=k0;
      H.forEach((_,i)=>{kl_.push({transform:`translate(${X(i)}vh,0)`,offset:c/sum,easing:'cubic-bezier(.3,0,.6,1)'});at(s0+c,()=>{dz?.graj('sk-korona',{gl:.6});S[ids.indexOf(H[i])]?.animate([{transform:'none'},{transform:'translateY(1.6vh)'},{transform:'none'}],{duration:220})});
        if(i<H.length-1){const a=+X(i),b=+X(i+1);kl_.push({transform:`translate(${((a+b)/2).toFixed(1)}vh,-9vh)`,offset:(c+k0*.5)/sum,easing:'cubic-bezier(.4,0,.7,1)'})}c+=k0});
      kl_.push({transform:`translate(${X(H.length-1)}vh,-90vh)`});go(x,kl_,{duration:sum,delay:s0,easing:'linear'});wejdz(d.querySelector('em'),s0+sum-k0*.4)})}
  // rysunki
  if(D.rysunki.length){const Y=D.rysunki.slice(0,3);
    kl(4300+Y.length*450,'',`${tyt('GALERIA SZTUKI')}<div class="skrY n${Y.length}">${Y.map(r=>`<figure><span class="skrU"><img src="${esc(r.img)}" alt=""></span><figcaption><b>„${esc(r.co)}”</b><small>${esc(G(r.p)?.name||'')}</small></figcaption></figure>`).join('')}</div><em>${fam?'Muzeum już dzwoniło':'Muzeum już dzwoniło. Prosiło, żeby przestać'}</em>`,d=>{d.classList.add('gal');wejdz(d.querySelector('h2'),350);d.querySelectorAll('figure').forEach((x,i)=>{const s=850+i*750;go(x,[{opacity:0,transform:`translateY(-12vh) rotate(${[-6,4,-3][i]}deg)`},{opacity:1,transform:`rotate(${[2.5,-2,1.6][i]}deg)`,offset:.5},{opacity:1,transform:`rotate(${[-1.2,1,-.8][i]}deg)`}],{duration:800,delay:s})});const e=850+Y.length*750+200;wejdz(d.querySelector('.skrW>em'),e);at(e+350,()=>{cich(1300);dz?.graj('sk-badum',{gl:.85})})})}
  // magnes na pułapki
  if(D.magnes?.ile>1){const p=G(D.magnes.p),k=Math.min(6,D.magnes.ile);
    kl(4200,'budowa',`${tyt('MAGNES NA PUŁAPKI')}<div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,11,W*.4)}<div class="skrM kuf">${'<i>🍺</i>'.repeat(k)}</div><strong>${D.magnes.ile} ${odm(D.magnes.ile,'pułapka','pułapki','pułapek')}</strong><em>${fam?'Tyle szczęścia naraz':'Wątroba prosi o urlop'}</em></div></div>`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrA'),550,[{opacity:0,transform:'translateX(-14vh)'},{opacity:1,transform:'none'}]);wejdz(d.querySelector('.skrI'),700);d.querySelectorAll('.skrM i').forEach((x,i)=>{bum(x,1100+i*300)});const e=1100+k*300+200;bum(d.querySelector('strong'),e);wejdz(d.querySelector('em'),e+450)})}
  // koniec: korona wisi, światło gaśnie, pod spodem czeka podium
  kl(3600,'kino',`<div class="skrE"><img src="film/korona-hd.webp" alt=""><h1 style="font-size:${fs('KTO ZAKŁADA KORONĘ?',13,W*.76)}vh">KTO ZAKŁADA KORONĘ?</h1></div>`,d=>{go(d.querySelector('.skrE img'),[{opacity:0,transform:'translateY(-60vh)'},{opacity:1,transform:'none'}],{duration:1000,delay:450});dz?.cisza(mz,.5);at(750,()=>dz?.graj('sk-werble'));bum(d.querySelector('h1'),1450)});
  return t};
})();
