// Zwiastun filmowy: około 40 sekund jak w kinie, z twarzami i imionami graczy. W grze leci po selfie (tvZwi w game.js), do obejrzenia też na podglad.html?film
// ZQ_ZWI({el,P,fam,quiz,esc,face,at,dz,lekki,mu,rez}): mu to wybrana muzyka z ZQ_DZ.MU, rez to zdjęcie reżysera. Funkcja buduje ujęcia w el i zwraca czas całości w ms
(()=>{
// role po „w roli”, bez rodzaju męskiego i żeńskiego; obok tło, które do nich pasuje
const R=[
  [['mózgu operacji. Mózgu nie odnaleziono','labor'],['tykającej wątroby','szpital'],['eksperta od wszystkiego i od niczego','tablica'],['ostatniej trzeźwej osoby. Krótko','bar'],['chodzącej wymówki','droga'],['Wikipedii po trzech piwach','biblioteka'],['postrachu monopolowego','sklep'],['głosu rozsądku. Nikt go nie słucha','mikrofon'],['czarnego konia. Bardziej osła','wyscigi'],['osoby, która wykłóci się o każdy punkt','sad'],['strzelca na oślep','tarcza'],['zjeba wieczoru','cyrk']],
  [['mózgu operacji','labor'],['eksperta od sałatek','kuchnia'],['osoby, która zawsze ma rację','sad'],['głosu rozsądku. Nikt go nie słucha','mikrofon'],['czarnego konia wieczoru','wyscigi'],['eksperta od wszystkiego','tablica'],['strażnika pilota','salon'],['postrachu krzyżówek','krzyzowka'],['gwiazdy kanapy','garderoba'],['osoby, która wie, ale nie powie','noc'],['mistrza drzemki po obiedzie','sypialnia'],['legendy rodzinnych zdjęć','muzeum']]];
// najważniejsza rzecz na tle stoi po prawej; gdy po prawej jest twarz, tło odbija się: osobny plik (z napisami) albo samo lustro
const PLIK='labor szpital droga salon krzyzowka sypialnia'.split(' '),LUSTRO='biblioteka mikrofon wyscigi sad tarcza kuchnia noc'.split(' ');
let cx=null;const szer=t=>{cx=cx||document.createElement('canvas').getContext('2d');cx.font='900 100px Montserrat';return Math.max(.6,cx.measureText(t).width/100)};
const go=(e,k,o)=>e?.animate(k,{fill:'both',easing:'cubic-bezier(.2,.8,.3,1)',...o});
const wczytaj=L=>{const m=wczytaj.m=wczytaj.m||{};L.forEach(u=>{if(!m[u]){const i=new Image;i.src=u;i.decode?.().catch(()=>{});m[u]=i}})};
wczytaj(['fx/lew-tlo.webp','film/korona-hd.webp']);
window.ZQ_ZWI=({el,P,fam,quiz='',esc,face,at,dz,lekki,mu={w:16e3,t:3200,b:[1,1.25,1.5,1.75]},rez=''})=>{
  const n=P.length,S=[...R[fam?1:0]].sort(()=>Math.random()-.5),W=innerWidth/innerHeight*100,rola=i=>S[i%S.length];
  // rozmiar imienia w vh: tak duże, jak się da, ale mieści się w swojej części ekranu
  const fs=(t,max,w)=>Math.min(max,w/szer(t)).toFixed(2);
  el.classList.add('zwi');el.innerHTML='<div class="zwiK"></div><i class="zwiB a"></i><i class="zwiB b"></i>';const K=el.firstChild;
  go(el.querySelector('.zwiB.a'),[{transform:'translateY(-100%)'},{transform:'none'}],{duration:700});go(el.querySelector('.zwiB.b'),[{transform:'translateY(100%)'},{transform:'none'}],{duration:700});
  // muzyka: mu.w ms cichego wstępu, potem wejście i cięcia równo z bębnem co mu.t ms
  let t=0,mz=null;at(0,()=>{mz=dz?.film(mu)});
  // jedno ujęcie: twarde cięcie, poprzednie znika dopiero, gdy nowe już stoi; 'wol' = nowe samo się rozjaśnia nad poprzednim
  const kadr=(ms,html,f,k='')=>{const s=t;at(s,()=>{const d=document.createElement('div');d.className='zwiS '+k;d.innerHTML=html;K.append(d);const st=()=>{while(K.firstChild&&K.firstChild!==d&&d.isConnected)K.firstChild.remove()};k==='wol'?setTimeout(st,1250):st();f?.(d,ms)});t+=ms};
  const jazda=(d,ms,a=1.04,b=1.13)=>{if(!lekki)d.querySelectorAll('.zwiT').forEach(x=>{const m=x.dataset.m?-1:1;go(x,[{transform:`scale(${a*m},${a})`},{transform:`scale(${b*m},${b})`}],{duration:ms+200,easing:'linear'})})};
  // odb: tło ma mieć najważniejszą rzecz po lewej
  const img=(s,odb)=>`<img class="zwiT" src="sceny/${s}${odb&&PLIK.includes(s)?'-l':''}.webp" alt=""${odb&&LUSTRO.includes(s)?' data-m="1" style="transform:scaleX(-1)"':''}>`,tlo=(s,odb)=>img(s,odb)+'<i class="zwiC"></i>';
  wczytaj([...new Set(P.flatMap((_,i)=>{const s=rola(i)[1];return PLIK.includes(s)?[s,s+'-l']:[s]}).concat('kino','tron',...(fam?['karty','teleturniej','stadion']:['wzory','impreza','scena'])))].map(x=>`sceny/${x}.webp`).concat(rez||[]));
  const napis=(d,ms,cz=0)=>{jazda(d,ms);d.querySelectorAll('.zwiN').forEach((x,i)=>go(x,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none',offset:.22},{opacity:1,offset:.86},{opacity:0,transform:'scale(1.03)'}],{duration:ms-60-cz,delay:cz+i*180,easing:'ease-out'}))};
  // 1. plansza przed zwiastunem
  const I=[.24,.25,.265,.245].map(x=>x*mu.w),jasno=(d,ms=1000)=>go(d,[{opacity:0},{opacity:1}],{duration:ms,easing:'ease-in-out'}); // plansze przenikają się powoli, bez twardych cięć
  kadr(I[0],`<div class="zwiO"><small>Zwiastun dla widzów</small><b>${fam?'OD 0 DO 100 LAT':'OD 0,5 PROMILA'}</b><span>${fam?'i dla cioci, która zaraz przyjdzie':'Trzeźwi oglądają na własną odpowiedzialność'}</span></div>`,(d,ms)=>{go(d.firstChild,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.9},{opacity:0}],{duration:ms,easing:'linear'})});
  // 2. wytwórnia
  kadr(I[1],`<div class="zwiL"><span class="zwiR"><img src="fx/lew-tlo.webp" alt=""></span><b>LEW Z KUFLEM PICTURES</b><small>przedstawia</small></div>`,(d,ms)=>{jasno(d,500);go(d.querySelector('.zwiR'),[{opacity:0,transform:'scale(.86)'},{opacity:1,transform:'scale(.95)',offset:.3},{opacity:1,transform:'scale(1.05)'}],{duration:ms,easing:'ease-out'});d.querySelectorAll('b,small').forEach((x,i)=>go(x,[{opacity:0,transform:'translateY(3vh)'},{opacity:1,transform:'none'}],{duration:700,delay:700+i*400}))},'wol');
  // 3. napisy z offu
  const T=fam?['NIEKTÓRE RODZINY GRAJĄ W KARTY…','…A TRAFIŁO SIĘ WAM TO']:['NA ŚWIECIE SĄ MĄDRZY LUDZIE…','…ALE DZIŚ PRZYSZLIŚCIE WY'];
  const linia=(x,max=11)=>`<b class="zwiN" style="font-size:${fs(x,max,W*.86/1.14)}vh">${x}</b>`;
  kadr(I[2],tlo(fam?'karty':'wzory')+linia(T[0]),(d,ms)=>{jasno(d,1200);napis(d,ms,800)},'wol');
  kadr(I[3],tlo(fam?'teleturniej':'impreza')+linia(T[1]),(d,ms)=>{jasno(d,900);napis(d,ms,450)},'wol');
  // 4. obsada: jedna osoba na ujęcie, przy dużej ekipie po dwie albo trzy
  const na=n>18?4:n>12?3:n>7?2:1,G=[];for(let i=0;i<n;i+=na)G.push(P.slice(i,i+na).map((p,j)=>[p,i+j]));
  const D=mu.t*mu.b[na-1]; // cięcie zawsze równo z bębnem
  G.forEach((g,i)=>{const kl=na>1?'gr':['l','r'][i%2],w=na>1?W*.86/g.length-6:W*.4;
    kadr(D,(na>1?`<div class="zwiG">${g.map(([,k],j)=>{const l=j<g.length/2;return`<span><span class="${rola(k)[1]==='sklep'?'c':l?'':'r'}">${img(rola(k)[1],l)}</span></span>`}).join('')}</div><i class="zwiC gr"></i>`:tlo(rola(g[0][1])[1],i%2))+`<div class="zwiP ${kl}">${g.map(([p,k])=>`<div class="zwiF" style="--c:${esc(p.color)}"><span class="zwiH">${face(p)}</span><span class="zwiD"><b style="font-size:${fs(p.name.toUpperCase(),na>1?9:17,w/1.05)}vh">${esc(p.name.toUpperCase())}</b><small>w roli</small><em>${rola(k)[0]}</em></span></div>`).join('')}</div>`,(d,ms)=>{
      jazda(d,ms,i%2?1.1:1.01,i%2?1.01:1.1);const x=na>1?0:i%2?1:-1;
      d.querySelectorAll('.zwiH').forEach((h,j)=>go(h,[{opacity:0,transform:`translateX(${x*9}vh) scale(1.12)`},{opacity:1,transform:'none'}],{duration:900,delay:j*110}));
      d.querySelectorAll('.zwiD').forEach((h,j)=>go(h,[{opacity:0,transform:`translateX(${-x*8}vh)`},{opacity:1,transform:'none'}],{duration:420,delay:140+j*110}))})});
  // 5. korona: ostatnie ujęcie gaśnie, sala powoli się rozjaśnia, korona zjeżdża w smudze światła, a napis czeka, aż stanie
  // cięcia dalej równo z muzyką, która tu tylko przycicha
  const r=(ms,k=1)=>Math.max(1,Math.round(ms/mu.t/k))*mu.t*k,wl=mu.t>2e3,KO=wl?4300:r(4200),E=wl?[7000,2600,700]:[r(7000,2),r(2600,2),r(700,mu.t>600?1:2)];
  at(t,()=>dz?.glos(mz,.5,1.3));at(t+E[0]-200,()=>dz?.glos(mz,.95,.8)); // KO: kiedy korona staje; E: ile trwa korona, hasło i jedna twarz
  kadr(E[0],`<div class="zwiA">${tlo('tron')}<i class="zwiSw"></i><i class="zwiBl"></i><img class="zwiQ" src="film/korona-hd.webp" alt="">${linia('JEDNA KORONA',12)}<i class="zwiNo"></i></div>`,(d,ms)=>{
    go(d,[{opacity:0},{opacity:1}],{duration:800,easing:'linear'});jazda(d,ms,1.01,1.08);
    go(d.querySelector('.zwiNo'),[{opacity:1},{opacity:0}],{duration:1500,delay:800,easing:'ease-in-out'});
    go(d.querySelector('.zwiSw'),[{opacity:0},{opacity:1}],{duration:1300,delay:1500,easing:'ease-in-out'});
    go(d.querySelector('.zwiQ'),[{transform:'translateY(-78vh) rotate(-7deg)'},{transform:'translateY(-22vh) rotate(3deg)',offset:.62},{transform:'none'}],{duration:KO-1700,delay:1700,easing:'cubic-bezier(.3,.2,.4,1)'});
    go(d.querySelector('.zwiBl'),[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:.45,transform:'scale(1.06)'}],{duration:1500,delay:KO-60});
    go(d.querySelector('.zwiN'),[{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'none'}],{duration:800,delay:KO+100})},'wol');
  kadr(E[1],tlo(fam?'stadion':'scena')+linia(fam?'ZERO TAKTYKI':'ZERO WSTYDU',14),(d,ms)=>{go(d,[{opacity:0},{opacity:1}],{duration:450,easing:'linear'});napis(d,ms)},'wol');
  // 6. twarze wszystkich graczy, coraz bliżej (bez błysków: zmienia się tylko twarz na ciemnym tle); od 9 osób po dwie, od 17 po trzy
  const nq=n>16?3:n>8?2:1,q=E[2];for(let i=0;i<n;i+=nq){const g=P.slice(i,i+nq),z=1+.3*i/n;
    kadr(q,`<i class="zwiC"></i><span class="zwiX" style="--n:${g.length}">${g.map(p=>face(p)).join('')}</span>`,d=>go(d.querySelector('.zwiX'),[{transform:`scale(${z})`},{transform:`scale(${z+.07})`}],{duration:q,easing:'linear'}),'cm')}
  // 7. tytuł
  const w=Math.min(17,W*.92/n-1.6);
  kadr(6200,`${tlo('kino')}<div class="zwiE"><b style="font-size:${fs('MOCNY WIECZÓR',19,W*.84/1.1)}vh">MOCNY WIECZÓR</b><span class="zwiW" style="--w:${w.toFixed(1)}vh">${P.map(p=>`<span>${face(p)}</span>`).join('')}</span><strong>DZIŚ W TYM SALONIE</strong><small>${fam?'Podczas zdjęć nie ucierpiał żaden sernik.':'Podczas zdjęć nie ucierpiało żadne zwierzę. Wątroby owszem.'}</small></div>`,(d,ms)=>{jasno(d,700);jazda(d,ms);
    go(d.querySelector('.zwiE>b'),[{opacity:0,transform:'scale(1.16)'},{opacity:1,transform:'none'}],{duration:900,delay:250});
    d.querySelectorAll('.zwiW>span').forEach((x,i)=>go(x,[{opacity:0,transform:'translateY(9vh)'},{opacity:1,transform:'none'}],{duration:600,delay:1000+i*90}));
    d.querySelectorAll('strong,small').forEach((x,i)=>go(x,[{opacity:0},{opacity:1}],{duration:700,delay:2100+i*700}))});
  // 8. reżyseria: prowadzący zaprasza do zabawy
  const kto=fam?'ADRIAN':'MOCNY';
  kadr(8000,`<div class="zwiV"><span class="zwiVf"><img src="${esc(rez||'fx/lew-tlo.webp')}" alt=""></span><i></i></div><div class="zwiVt"><small>REŻYSERIA</small><b style="font-size:${fs(kto,24,W*.42)}vh">${kto}</b><em>Zapraszam do zabawy!</em></div>`,(d,ms)=>{
    // powoli: tytuł gaśnie, wyłania się zdjęcie, potem napisy jeden po drugim
    jasno(d,1200);if(!lekki)go(d.querySelector('.zwiVf img'),[{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:ms,easing:'linear'});go(d.querySelector('.zwiV'),[{opacity:0},{opacity:1}],{duration:1600,delay:700,easing:'ease-in-out'});
    d.querySelectorAll('.zwiVt>*').forEach((x,i)=>go(x,[{opacity:0,transform:'translateY(2.5vh)'},{opacity:1,transform:'none'}],{duration:1000,delay:[2000,2700,3900][i]}))},'wol');
  at(t-2400,()=>dz?.cisza(mz,3));
  return t};
})();
