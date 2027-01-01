// Skrót wieczoru: krótki film na taśmie, tuż przed podium. W grze leci po ostatniej rundzie, a bez niej od razu przed podium (tvSkr w game.js), do obejrzenia też na podglad.html?film
// ZQ_SKR({el,P,fam,esc,face,at,dz,lekki,D,mu}) gdzie D to dane z wieczoru; scena bez danych po prostu wypada. Zwraca czas całości w ms.
// D={pytan,dobrych,pudel,pulapek,minut, seria:{p,ile}, wtopa:{p,pyt,dal,ma}, korona:[p,…], rysunki:[{p,co,img}], mysl:{p,pyt,s,ok}, kat:{n,i,ok,bad}, kary:{p,ile}, magnes:{p,ile}, win: kto wygrał ostatnią rundę}
// ZQ_SKR.karta(el,{P,fam,esc,face,win}) to plansza przed filmem: pokazuje się od razu, a muzyka wczytuje się pod nią
(()=>{
const go=(e,k,o)=>e?.animate(k,{fill:'both',easing:'cubic-bezier(.2,.8,.3,1)',...o});
let cx=null;const szer=t=>{cx=cx||document.createElement('canvas').getContext('2d');cx.font='900 100px Montserrat';return Math.max(.6,cx.measureText(t).width/100)};
const odm=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const L0=['sceny/tron.webp','sceny/sala.webp','sceny/kino.webp','sceny/stadion.webp','sceny/wzory.webp','sceny/noc.webp','sceny/sypialnia-l.webp','film/korona-hd.webp','fx/ef-plomien.webp'];// pobierają się dopiero przed filmem (grzej), nie przy starcie TV
const grzej=()=>window.ZQ_DZ?.obr.pob(L0);
const los=L=>L[Math.floor(Math.random()*L.length)];
// ile ma stać plansza od chwili, gdy pojawi się ostatni napis: im dłuższy tekst, tym dłużej
const czyt=(...t)=>Math.max(3600,1900+t.join(' ').length*62);
// teksty: [zjebany, rodzinny]; za każdym razem losuje się inny
const X={
 tyt:[['czyli co tu się, kurwa, działo','czyli dowody, których już nie skasujecie','czyli powód, żeby jutro nie odbierać telefonu'],['czyli najlepsze momenty','czyli co będziemy wspominać przy obiedzie','czyli kto dziś błyszczał, a kto prawie']],
 cel:[[['Gołębie z rynku miałyby lepszy wynik','Strzelanie z zamkniętymi oczami dałoby tyle samo'],['Rzut monetą wyszedłby taniej','Połowa wiedzy, połowa bimbru'],['Jak na ilość wypitego, to szacun','Lepiej niż na maturze'],['Kto wam, kurwa, podpowiadał?','Za mądrze. Ktoś tu nie pił']],[['Najważniejsze, że było wesoło','Liczy się odwaga, nie wynik'],['Rzut monetą dałby tyle samo','Pół na pół, jak pizza'],['Więcej wiemy, niż nie wiemy','Pani od polskiego byłaby dumna'],['Ktoś tu uważał na lekcjach','Same piątki w dzienniczku']]],
 ser:[['Mózg nie pytał wątroby o zdanie','Albo geniusz, albo telefon pod stołem','Reszta w tym czasie szukała własnych butów','Nobel z wiedzy barowej jest już w drodze'],['Encyklopedia dzwoniła, prosi o autograf','Ktoś tu odrabiał lekcje','Reszta tylko patrzyła i klaskała','Nie do zatrzymania']],
 wto:[['Prawie, kurwa, w punkt','Kalkulator poprosił o azyl','Pani od matmy właśnie się przeżegnała','Google płacze'],['Prawie w punkt','Kalkulator poprosił o urlop','Pani od matematyki udaje, że nie widzi','Liczy się odwaga']],
 rys:[['Muzeum już dzwoniło. Prosiło, żeby przestać','Wartość rynkowa: dwa piwa i przeprosiny','Sanepid zamknął tę galerię po pięciu minutach','Picasso obejrzał i zasłonił oczy'],['Muzeum już dzwoniło','Do powieszenia na lodówce','Picasso prosi o lekcje','Wartość: bezcenne']],
 mys:[[['Tyle czekania na takie gówno','I tak, kurwa, źle','Można było od razu strzelać'],['Powoli, ale w punkt','Mózg ładował się na starym kablu','Opłacało się nie usnąć']],[['Liczą się chęci','Warto było pomarzyć'],['Powoli, ale w punkt','Cierpliwość popłaca']]],
 kat:[['Umarła szybko, ale bolało','Kwiaty prosimy składać w podstawówce','Zamiast kwiatów rodzina prosi o flaszkę','Zginęła z rąk ludzi, którzy byli pewni'],['Prosimy o minutę ciszy i jedną powtórkę','Do poprawki w przyszłym roku','Przydałyby się korepetycje']],
 kar:[['Koło już mówi po imieniu','Karta stałego klienta jest w drodze','Dla kogoś to kara, a dla kogoś hobby','Wysoki sąd prosi, żeby już przestać'],['Koło już mówi po imieniu','Karta stałego klienta jest w drodze','Wysoki sąd prosi, żeby już przestać']],
 mag:[['Wątroba prosi o urlop','Jak leży jedno gówno na drodze, to wiadomo, kto wdepnie','Pułapki same się przysuwają'],['Tyle szczęścia naraz','Pułapki same się przysuwają']],
 kor:[['Przechodnia bardziej niż pilot od telewizora','Zmieniała głowy częściej niż barman kufle'],['Przechodnia jak pilot od telewizora','Nikt nie zdążył jej nagrzać']]};
// plansza przed filmem: mówi, co się stało i co teraz będzie
const KA=5600;// tyle stoi plansza, gdy muzyka jest już gotowa
function karta(el,{P,fam,esc,face,win}){const W=innerWidth/innerHeight*100,p=P.find(x=>x.id===win),h=p?'WYGRYWA!':'TO JUŻ WSZYSTKIE PYTANIA';
  el.insertAdjacentHTML('beforeend',`<div class="skrKa"><img class="skrT" src="sceny/tron.webp" alt=""><i class="skrC"></i><div class="skrW">${p?`<span class="skrA">${face(p)}<img class="skrKo" src="film/korona-hd.webp" alt=""></span><h1 style="font-size:${Math.min(13,W*.8/szer(p.name+' '+h)).toFixed(2)}vh"><u>${esc(p.name)}</u> ${h}</h1>`:`<img class="skrKo s" src="film/korona-hd.webp" alt=""><h1 style="font-size:${Math.min(13,W*.8/szer(h)).toFixed(2)}vh">${h}</h1>`}<p>${p?'Koronacja za chwilę.':fam?'Zanim korona trafi na czyjąś głowę,':'Zanim korona trafi na czyjś łeb,'}<br><b>${p?'Najpierw zobaczcie':'zobaczcie'}, co tu się dziś ${fam?'działo':'odjebało'}</b></p></div></div>`);
  const d=el.lastElementChild,q=x=>d.querySelector(x);go(d,[{opacity:0},{opacity:1}],{duration:700,easing:'ease'});
  if(p)go(q('.skrA'),[{opacity:0,transform:'translateY(5vh)'},{opacity:1,transform:'none'}],{duration:700,delay:450});
  go(q('.skrKo'),[{opacity:0,transform:'translateY(-30vh)'},{opacity:1,transform:'none'}],{duration:1100,delay:900,easing:'cubic-bezier(.3,0,.3,1)'});if(p)setTimeout(()=>q('.skrKo')?.animate([{transform:'none'},{transform:'translateY(-1.6vh)'}],{duration:1300,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}),2050);
  go(q('h1'),[{opacity:0,transform:'translateY(4vh)'},{opacity:1,transform:'none'}],{duration:700,delay:750});go(q('p'),[{opacity:0,transform:'translateY(4vh)'},{opacity:1,transform:'none'}],{duration:700,delay:1700});return d}
window.ZQ_SKR=({el,P,fam,esc,face,at,dz,lekki,D,mu,kurtyna})=>{
  const W=innerWidth/innerHeight*100,G=id=>P.find(p=>p.id===id);
  // kto wyszedł w trakcie gry, tego scena wypada
  D={...D};for(const k of ['seria','wtopa','magnes','kary','mysl'])if(!G(D[k]?.p))D[k]=null;D.korona=(D.korona||[]).filter(G).filter((x,i,a)=>x!==a[i-1]);D.rysunki=(D.rysunki||[]).filter(r=>G(r.p));
  const kon=D.win?'A TERAZ PODIUM!':'KTO ZAKŁADA KORONĘ?',F=fam?1:0;
  const fs=(t,max,w)=>Math.min(max,w/szer(t)).toFixed(2);
  const imie=(p,max=9,w=W*.3)=>`<b class="skrI" style="font-size:${fs(p.name,max,w)}vh">${esc(p.name)}</b>`;
  grzej();el.classList.add('skr');if(lekki)el.classList.add('lek');
  const Ka=el.querySelector('.skrKa')||karta(el,{P,fam,esc,face,win:D.win});
  el.insertAdjacentHTML('beforeend','<div class="skrK"></div>'+(lekki?'':'<i class="skrZ"></i>'));const K=el.querySelector('.skrK');let t=KA,nr=0;
  const mz=dz?.skrot(mu,KA/1000+2.25); // muzyka gra już pod planszą, a mocne wejście trafia w tytuł; poza nią film nie ma żadnych dźwięków
  // klatka taśmy wjeżdża od dołu i wypycha poprzednią; w ekranie są najwyżej dwie
  const kl=(ms,tlo,html,f)=>{const s=t,k=++nr,obrz=(tlo?` src="sceny/${tlo}.webp"`:'')+html;at(Math.max(0,s-1700),()=>dz?.obr.rozp(obrz));at(s,()=>{const d=document.createElement('div');d.className='skrF';d.innerHTML=`<i class="skrP"></i><i class="skrP r"></i><div class="skrO">${tlo?`<img class="skrT" src="sceny/${tlo}.webp" alt=""><i class="skrC"></i>`:''}<div class="skrW">${html}</div></div><small class="skrN">MOCNY ${String(k).padStart(2,'0')} ▸</small>`;
    const o=K.lastElementChild||Ka;K.append(d);go(d,[{transform:'translateY(104%)'},{transform:'none'}],{duration:760,easing:'cubic-bezier(.6,0,.2,1)'});go(o,[{transform:'none'},{transform:'translateY(-104%)'}],{duration:760,easing:'cubic-bezier(.6,0,.2,1)'}).finished.then(()=>o.remove()).catch(()=>{});
    f?.(d,ms)});t+=Math.round(ms)};
  const wejdz=(x,d,k)=>go(x,k||[{opacity:0,transform:'translateY(4vh)'},{opacity:1,transform:'none'}],{duration:560,delay:d});
  const bum=(x,d)=>go(x,[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'scale(.96)',offset:.65},{opacity:1,transform:'none'}],{duration:420,delay:d,easing:'ease-out'});
  const zBoku=[{opacity:0,transform:'translateX(-14vh)'},{opacity:1,transform:'none'}];
  const tyt=(x,y='')=>`<h2 style="font-size:${fs(x+y,9,W*.68)}vh">${x}${y?`<u>${y}</u>`:''}</h2>`;
  const em=(x,w=W*.72)=>{const d=szer(x)*4.8>w;return`<em style="font-size:${(d?Math.min(4.8,w*1.8/szer(x)):4.8).toFixed(2)}vh;max-width:${w.toFixed(0)}vh">${esc(x)}</em>`};
  // 3, 2, 1 jak na starej taśmie
  kl(2250,'','<div class="skrS"><i class="skrG"></i><b>3</b><b>2</b><b>1</b></div>',d=>{go(d.querySelector('.skrG'),[{transform:'rotate(0)'},{transform:'rotate(1080deg)'}],{duration:2250,easing:'linear'});d.querySelectorAll('b').forEach((x,i)=>{go(x,[{opacity:0},{opacity:1,offset:.02},{opacity:1,offset:.98},{opacity:0}],{duration:750,delay:i*750,easing:'linear'})})});
  // tytuł i liczby
  const N=[[D.pytan,odm(D.pytan,'pytanie','pytania','pytań')],[D.pudel,odm(D.pudel,'pudło','pudła','pudeł')],[D.pulapek,odm(D.pulapek,'pułapka','pułapki','pułapek')]].filter(x=>x[0]>0),g=Math.floor((D.minut||0)/60),mi=(D.minut||0)%60;
  if(D.minut)N.push([g?`${g}:${String(mi).padStart(2,'0')}`:mi,g?'na zegarze':odm(mi,'minuta','minuty','minut')]);
  {const raz=(D.dobrych||0)+(D.pudel||0),c=raz>7?Math.round(D.dobrych/raz*100):0,zd=raz>7?`Celność ${c}%. ${los(X.cel[F][c<35?0:c<52?1:c<75?2:3])}`:'',e=1500+N.length*520+250;
   kl(e+czyt(zd,N.map(x=>x[1]).join(' ')),'kino',`<h1 style="font-size:${fs('SKRÓT WIECZORU',15,W*.72)}vh">SKRÓT WIECZORU</h1><p>${los(X.tyt[F])}</p><div class="skrL">${N.map(([a,b])=>`<span><b>${a}</b><small>${b}</small></span>`).join('')}</div>${zd?em(zd):''}`,d=>{bum(d.querySelector('h1'),350);wejdz(d.querySelector('p'),900);d.querySelectorAll('.skrL span').forEach((x,i)=>{bum(x,1500+i*520)});if(zd)wejdz(d.querySelector('em'),e)})}
  // najlepsza seria
  if(D.seria?.ile>2){const p=G(D.seria.p),k=Math.min(8,D.seria.ile),s=1100,q=Math.min(300,1700/k),e=s+k*q+150,o=los(X.ser[F]);
    kl(e+600+czyt(o,'dobrych z rzędu'),'stadion',`${tyt('NAJLEPSZA SERIA')}<div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,11,W*.4)}<div class="skrM" style="--n:${k}">${'<img src="fx/ef-plomien.webp" alt="">'.repeat(k)}</div><strong>${D.seria.ile} ${odm(D.seria.ile,'dobra','dobre','dobrych')} z rzędu</strong></div></div>${em(o)}`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrA'),550,zBoku);wejdz(d.querySelector('.skrI'),700);
      [...d.querySelectorAll('.skrM img')].forEach((x,i)=>{go(x,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.2)',offset:.6},{opacity:1,transform:'none'}],{duration:320,delay:s+i*q});if(!lekki)at(s+i*q+340,()=>x.isConnected&&x.animate([{transform:'none'},{transform:'scale(.94,1.08)'}],{duration:380+i*37,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}))});
      bum(d.querySelector('strong'),e);wejdz(d.querySelector('em'),e+600)})}
  // wtopa: najpierw samo pytanie, po chwili odpowiedź, a na końcu prawda
  if(D.wtopa){const w=D.wtopa,p=G(w.p),l=typeof w.dal==='number'&&typeof w.ma==='number',f=x=>typeof x==='number'?x.toLocaleString('pl-PL'):x,o=(l?`Pomyłka tylko o ${f(Math.abs(w.dal-w.ma))}. `:'')+los(X.wto[F]),s1=1000+Math.min(4200,Math.max(2200,String(w.pyt).length*55)),s2=s1+1900,s3=s2+1100;
    kl(s3+czyt(o),'wzory',`${tyt('WTOPA WIECZORU')}<div class="skrQ">${esc(w.pyt)}</div><div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,8,W*.36)}<span class="skrV zl"><small>odpowiedź</small><b style="font-size:${fs(f(w.dal),11,W*.25)}vh">${esc(f(w.dal))}</b></span></div><div class="skrD dr"><span class="skrV"><small>prawda</small><b style="font-size:${fs(f(w.ma),11,W*.25)}vh">${esc(f(w.ma))}</b></span></div></div>${em(o)}`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrQ'),750);wejdz(d.querySelector('.skrA'),s1-700);wejdz(d.querySelector('.skrI'),s1-500);bum(d.querySelector('.zl'),s1);bum(d.querySelector('.dr .skrV'),s2);wejdz(d.querySelector('em'),s3)})}
  // rysunki
  if(D.rysunki.length){const Y=D.rysunki.slice(0,3),o=los(X.rys[F]),e=850+Y.length*1350+200;
    kl(e+czyt(o),'',`${tyt('GALERIA SZTUKI')}<div class="skrY n${Y.length}">${Y.map(r=>`<figure><span class="skrU"><img src="${esc(r.img)}" alt=""></span><figcaption><b>„${esc(r.co)}”</b><small>${esc(G(r.p)?.name||'')}</small></figcaption></figure>`).join('')}</div>${em(o)}`,d=>{d.classList.add('gal');wejdz(d.querySelector('h2'),350);d.querySelectorAll('figure').forEach((x,i)=>{go(x,[{opacity:0,transform:`translateY(-12vh) rotate(${[-6,4,-3][i]}deg)`},{opacity:1,transform:`rotate(${[2.5,-2,1.6][i]}deg)`,offset:.5},{opacity:1,transform:`rotate(${[-1.2,1,-.8][i]}deg)`}],{duration:800,delay:850+i*1350})});wejdz(d.querySelector('em'),e)})}
  // najdłuższe myślenie: zegar dobija do czasu, a potem wychodzi, czy było warto
  if(D.mysl){const m=D.mysl,p=G(m.p),o=los(X.mys[F][m.ok?1:0]),s1=900+Math.min(4200,Math.max(2000,String(m.pyt).length*50)),cz=`${Math.floor(m.s/60)}:${String(m.s%60).padStart(2,'0')}`,L=[.3,.55,.75,.9].map(k=>Math.round(m.s*k)).map(x=>`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`);
    kl(s1+2300+czyt(o),'sypialnia-l',`${tyt('NAJDŁUŻSZE MYŚLENIE')}<div class="skrQ">${esc(m.pyt)}</div><div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,9,W*.36)}<span class="skrH">${[...L,cz].map(x=>`<b>${x}</b>`).join('')}</span></div><span class="skrV ${m.ok?'':'zl'} wy"><b>${m.ok?'DOBRZE':'ŹLE'}</b></span></div>${em(o)}`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrQ'),750);wejdz(d.querySelector('.skrA'),s1-700);wejdz(d.querySelector('.skrI'),s1-500);
      const Z=[...d.querySelectorAll('.skrH b')];Z.forEach((x,i)=>i<Z.length-1?go(x,[{opacity:1},{opacity:1}],{duration:190,delay:s1+i*190,fill:'none'}):go(x,[{opacity:0,transform:'scale(1.35)'},{opacity:1,transform:'none'}],{duration:380,delay:s1+i*190}));bum(d.querySelector('.wy'),s1+1500);wejdz(d.querySelector('em'),s1+2300)})}
  // kategoria, w której szło najgorzej, dostaje nagrobek
  if(D.kat){const k=D.kat,o=los(X.kat[F]),r=`dobre: ${k.ok}, złe: ${k.bad}`;
    kl(3300+czyt(o,r),'noc',`${tyt('MINUTA CISZY')}<div class="skrGr"><i>🕯️</i><div class="skrGk"><small>${fam?'Tu odpoczywa nasza wiedza':'Tu leży nasza wiedza'}</small><span>${esc(k.i||'🪦')}</span><b style="font-size:${fs(k.n,7.5,54)}vh">${esc(k.n)}</b><strong>${r}</strong></div><i>🕯️</i></div>${em(o)}`,d=>{wejdz(d.querySelector('h2'),350);go(d.querySelector('.skrGk'),[{transform:'translateY(75vh)'},{transform:'none'}],{duration:1300,delay:700,easing:'cubic-bezier(.3,.1,.2,1)'});d.querySelectorAll('.skrGr>i').forEach(x=>wejdz(x,2100));bum(d.querySelector('.skrGk strong'),2500);wejdz(d.querySelector('em'),3300)})}
  // stały klient koła kar albo magnes na pułapki: wygrywa to, czego było więcej
  {const A=D.kary?.ile>1&&D.kary.ile>=(D.magnes?.ile||0),x=A?D.kary:D.magnes;if(x?.ile>1){const p=G(x.p),k=Math.min(6,x.ile),o=los((A?X.kar:X.mag)[F]),e=1100+k*340+200,r=A?`${x.ile} razy pod kołem kar`:`${x.ile} ${odm(x.ile,'pułapka','pułapki','pułapek')}`;
    kl(e+600+czyt(o,r),A?'sad':'bar',`${tyt(A?'STAŁY KLIENT KOŁA KAR':'MAGNES NA PUŁAPKI')}<div class="skrR"><span class="skrA">${face(p)}</span><div class="skrD">${imie(p,11,W*.4)}<div class="skrM kuf">${`<i>${A?'🎡':fam?'💣':'🍺'}</i>`.repeat(k)}</div><strong>${r}</strong></div></div>${em(o)}`,d=>{wejdz(d.querySelector('h2'),350);wejdz(d.querySelector('.skrA'),550,zBoku);wejdz(d.querySelector('.skrI'),700);d.querySelectorAll('.skrM i').forEach((y,i)=>{bum(y,1100+i*340)});bum(d.querySelector('strong'),e);wejdz(d.querySelector('em'),e+600)})}}
  // korona: przelatuje po głowach, a na końcu ucieka w górę, żeby nie zdradzić wyniku
  if(D.korona.length>2){const ids=[...new Set(D.korona)].slice(0,6),H=D.korona.filter(x=>ids.includes(x)).filter((x,i,a)=>x!==a[i-1]).slice(-7),il=D.korona.length-1,kr=Math.min(24,W*.8/ids.length-3),k0=Math.min(820,5200/H.length),s0=1500,sum=(H.length+1)*k0,o=los(X.kor[F]);
    kl(s0+sum+300+czyt(o),'tron',`${tyt('KORONA ZMIENIAŁA GŁOWĘ ',`${il} ${il===1?'RAZ':'RAZY'}`)}<div class="skrB" style="--h:${kr.toFixed(1)}vh">${ids.map(i=>`<span>${face(G(i))}<b style="font-size:${fs(G(i).name,4.6,kr+3)}vh">${esc(G(i).name)}</b></span>`).join('')}<img class="skrX" src="film/korona-hd.webp" alt=""></div>${em(o)}`,d=>{
      wejdz(d.querySelector('h2'),350);const S=[...d.querySelectorAll('.skrB>span')],x=d.querySelector('.skrX'),st=kr+4;S.forEach((s,i)=>wejdz(s,500+i*80));
      const X=i=>((ids.indexOf(H[i])-(ids.length-1)/2)*st).toFixed(1),kl_=[{transform:`translate(${X(0)}vh,-70vh)`,easing:'cubic-bezier(.4,0,1,1)'}];let c=k0;
      H.forEach((_,i)=>{kl_.push({transform:`translate(${X(i)}vh,0)`,offset:c/sum,easing:'cubic-bezier(.3,0,.6,1)'});at(s0+c,()=>{S[ids.indexOf(H[i])]?.animate([{transform:'none'},{transform:'translateY(1.6vh)'},{transform:'none'}],{duration:220})});
        if(i<H.length-1){const a=+X(i),b=+X(i+1);kl_.push({transform:`translate(${((a+b)/2).toFixed(1)}vh,-9vh)`,offset:(c+k0*.5)/sum,easing:'cubic-bezier(.4,0,.7,1)'})}c+=k0});
      kl_.push({transform:`translate(${X(H.length-1)}vh,-90vh)`});go(x,kl_,{duration:sum,delay:s0,easing:'linear'});wejdz(d.querySelector('em'),s0+sum)})}
  if(kurtyna){// koniec: kurtyna zamyka się na ostatniej klatce. Identyczna wisi już na podium (podSala w game.js), więc tam tylko się rozsuwa
    at(t,()=>{el.insertAdjacentHTML('beforeend',`<div class="sala skrKu"><i class="pdZ l"></i><i class="pdZ r"></i><i class="pdN"></i><b class="pdX" style="font-size:${fs(kon,13,W*.8)}vh">${kon}</b></div>`);const d=el.lastElementChild,q=x=>d.querySelector(x),e={duration:1500,easing:'cubic-bezier(.45,0,.25,1)'};
      go(q('.l'),[{transform:'translateX(-101%)'},{transform:'none'}],e);go(q('.r'),[{transform:'translateX(101%)'},{transform:'none'}],e);go(q('.pdN'),[{transform:'translateY(-101%)'},{transform:'none'}],{duration:900});go(q('.pdX'),[{opacity:0,transform:'translateY(5vh)'},{opacity:1,transform:'none'}],{duration:700,delay:1500})});
    t+=4300;return t}
  // koniec: korona wisi, pod spodem czeka podium
  kl(4600,'kino',`<div class="skrE"><img src="film/korona-hd.webp" alt=""><h1 style="font-size:${fs(kon,13,W*.76)}vh">${kon}</h1></div>`,d=>{go(d.querySelector('.skrE img'),[{opacity:0,transform:'translateY(-60vh)'},{opacity:1,transform:'none'}],{duration:1200,delay:500});bum(d.querySelector('h1'),1700)});
  at(t-1300,()=>dz?.cisza(mz,1.9));
  return t};
window.ZQ_SKR.grzej=grzej;
window.ZQ_SKR.karta=karta;
})();
