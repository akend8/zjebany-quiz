// Zwiastun filmowy: około 40 sekund jak w kinie, z twarzami i imionami graczy. Na razie tylko na stronie z przykładami (podglad.html?film)
// ZQ_ZWI({el,P,fam,quiz,esc,face,at,dz,lekki}) buduje ujęcia w el i zwraca czas całości w ms
(()=>{
const R=[ // role po „w roli”, bez rodzaju męskiego i żeńskiego
  ['mózgu operacji. Mózgu nie odnaleziono','tykającej wątroby','eksperta od wszystkiego i od niczego','ostatniej trzeźwej osoby. Krótko','chodzącej wymówki','Wikipedii po trzech piwach','postrachu monopolowego','głosu rozsądku. Nikt go nie słucha','czarnego konia. Bardziej osła','osoby, która wykłóci się o każdy punkt','strzelca na oślep','zjeba wieczoru'],
  ['mózgu operacji','eksperta od sałatek','osoby, która zawsze ma rację','głosu rozsądku. Nikt go nie słucha','czarnego konia wieczoru','eksperta od wszystkiego','strażnika pilota','postrachu krzyżówek','gwiazdy kanapy','osoby, która wie, ale nie powie','mistrza drzemki po obiedzie','legendy rodzinnych zdjęć']];
const TL=['noc','stadion','scena','budowa','kino','garderoba'];
let cx=null;const szer=t=>{cx=cx||document.createElement('canvas').getContext('2d');cx.font='900 100px Montserrat';return Math.max(.6,cx.measureText(t).width/100)};
const go=(e,k,o)=>e?.animate(k,{fill:'both',easing:'cubic-bezier(.2,.8,.3,1)',...o});
const wczytaj=L=>{const m=wczytaj.m=wczytaj.m||{};L.forEach(u=>{if(!m[u]){const i=new Image;i.src=u;i.decode?.().catch(()=>{});m[u]=i}})};
wczytaj([...TL.map(t=>`sceny/${t}.webp`),'fx/lew-tlo.webp','film/korona-hd.webp']);
window.ZQ_ZWI=({el,P,fam,quiz='',esc,face,at,dz,lekki})=>{
  const n=P.length,S=[...R[fam?1:0]].sort(()=>Math.random()-.5),W=innerWidth/innerHeight*100,rola=i=>S[i%S.length];
  // rozmiar imienia w vh: tak duże, jak się da, ale mieści się w swojej części ekranu
  const fs=(t,max,w)=>Math.min(max,w/szer(t)).toFixed(2);
  el.classList.add('zwi');el.innerHTML='<div class="zwiK"></div><i class="zwiB a"></i><i class="zwiB b"></i>';const K=el.firstChild;
  go(el.querySelector('.zwiB.a'),[{transform:'translateY(-100%)'},{transform:'none'}],{duration:700});go(el.querySelector('.zwiB.b'),[{transform:'translateY(100%)'},{transform:'none'}],{duration:700});
  // muzyka: 8,88 s spokojnego wstępu, potem bębny co 0,776 s; koniec to osobny plik, ułożony pod ostatnie ujęcia
  const TAKT=776;let t=0,mz=null;at(0,()=>{mz=dz?.graj('zw-muzyka')});
  // jedno ujęcie: twarde cięcie, poprzednie znika dopiero, gdy nowe już stoi
  const kadr=(ms,html,f,k='')=>{const s=t;at(s,()=>{const d=document.createElement('div');d.className='zwiS '+k;d.innerHTML=html;K.append(d);while(K.children.length>1)K.firstChild.remove();f?.(d,ms)});t+=ms};
  const jazda=(d,ms,a=1.04,b=1.13)=>{if(!lekki)go(d.querySelector('.zwiT'),[{transform:`scale(${a})`},{transform:`scale(${b})`}],{duration:ms+200,easing:'linear'})};
  const tlo=s=>`<img class="zwiT" src="sceny/${s}.webp" alt=""><i class="zwiC"></i>`;
  const napis=(d,ms)=>{jazda(d,ms);d.querySelectorAll('.zwiN').forEach((x,i)=>go(x,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none',offset:.22},{opacity:1,offset:.86},{opacity:0,transform:'scale(1.03)'}],{duration:ms-60,delay:i*180,easing:'ease-out'}))};
  // 1. plansza przed zwiastunem
  kadr(2500,`<div class="zwiO"><small>Zwiastun dla widzów</small><b>${fam?'OD 0 DO 100 LAT':'OD 0,5 PROMILA'}</b><span>${fam?'i dla cioci, która zaraz przyjdzie':'Trzeźwi oglądają na własną odpowiedzialność'}</span></div>`,(d,ms)=>{go(d.firstChild,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.9},{opacity:0}],{duration:ms,easing:'linear'})});
  // 2. wytwórnia
  kadr(2300,`<div class="zwiL"><span class="zwiR"><img src="fx/lew-tlo.webp" alt=""></span><b>LEW Z KUFLEM PICTURES</b><small>przedstawia</small></div>`,(d,ms)=>{go(d.querySelector('.zwiR'),[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none',offset:.3},{opacity:1,transform:'scale(1.05)'}],{duration:ms});d.querySelectorAll('b,small').forEach((x,i)=>go(x,[{opacity:0,transform:'translateY(3vh)'},{opacity:1,transform:'none'}],{duration:600,delay:500+i*300}))});
  // 3. napisy z offu
  const T=fam?['NIEKTÓRE RODZINY GRAJĄ W KARTY…','…A TRAFIŁO SIĘ WAM TO']:['NA ŚWIECIE SĄ MĄDRZY LUDZIE…','…ALE DZIŚ PRZYSZLIŚCIE WY'];
  const linia=(x,max=11)=>`<b class="zwiN" style="font-size:${fs(x,max,W*.86/1.14)}vh">${x}</b>`;
  kadr(2100,tlo('noc')+linia(T[0]),napis);
  kadr(1980,tlo('kino')+linia(T[1]),napis);
  // 4. obsada: jedna osoba na ujęcie, przy dużej ekipie po dwie albo trzy
  const na=n>18?4:n>12?3:n>7?2:1,G=[];for(let i=0;i<n;i+=na)G.push(P.slice(i,i+na).map((p,j)=>[p,i+j]));
  const D=TAKT*[4,5,6,7][na-1]; // cięcie zawsze równo z bębnem
  G.forEach((g,i)=>{const kl=na>1?'gr':['l','r'][i%2],w=na>1?W*.86/g.length-6:W*.46;
    kadr(D,tlo(TL[(i+1)%TL.length])+`<div class="zwiP ${kl}">${g.map(([p,k])=>`<div class="zwiF" style="--c:${esc(p.color)}"><span class="zwiH">${face(p)}</span><span class="zwiD"><b style="font-size:${fs(p.name.toUpperCase(),na>1?9:17,w/1.05)}vh">${esc(p.name.toUpperCase())}</b><small>w roli</small><em>${rola(k)}</em></span></div>`).join('')}</div>`,(d,ms)=>{
      dz?.graj('zw-bum',{gl:i?.4:.75});jazda(d,ms,i%2?1.12:1.02,i%2?1.03:1.12);const x=na>1?0:i%2?1:-1;
      d.querySelectorAll('.zwiH').forEach((h,j)=>go(h,[{opacity:0,transform:`translateX(${x*9}vh) scale(1.12)`},{opacity:1,transform:'none'}],{duration:900,delay:j*110}));
      d.querySelectorAll('.zwiD').forEach((h,j)=>go(h,[{opacity:0,transform:`translateX(${-x*8}vh)`},{opacity:1,transform:'none'}],{duration:420,delay:140+j*110}))})});
  // 5. korona spada
  at(t,()=>{dz?.cisza(mz,.18);dz?.graj('zw-koniec')});
  kadr(2500,`${tlo('scena')}<img class="zwiQ" src="film/korona-hd.webp" alt="">${linia('JEDNA KORONA',12)}`,(d,ms)=>{napis(d,ms);go(d.querySelector('.zwiQ'),[{transform:'translateY(-70vh) rotate(-16deg)',easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none',offset:.2},{transform:'translateY(-2.4vh)',offset:.27},{transform:'none',offset:.34},{transform:'none'}],{duration:ms})});
  kadr(1500,tlo('stadion')+linia(fam?'ZERO TAKTYKI':'ZERO WSTYDU',14),napis);
  // 6. szybkie twarze, coraz bliżej (bez błysków: zmienia się tylko twarz na ciemnym tle)
  const Q0=[...P].sort(()=>Math.random()-.5),Q=[0,1,2,3,4].map(i=>Q0[i%n]),q=360;
  Q.forEach((p,i)=>kadr(q,`<i class="zwiC"></i><span class="zwiX">${face(p)}</span>`,d=>go(d.querySelector('.zwiX'),[{transform:`scale(${1+i*.05})`},{transform:`scale(${1.08+i*.05})`}],{duration:q,easing:'linear'}),'cm'));
  // 7. tytuł
  const w=Math.min(17,W*.92/n-1.6),koniec=t;
  kadr(5200,`${tlo('kino')}<div class="zwiE"><b style="font-size:${fs('MOCNY WIECZÓR',19,W*.84/1.1)}vh">MOCNY WIECZÓR</b><span class="zwiW" style="--w:${w.toFixed(1)}vh">${P.map(p=>`<span>${face(p)}</span>`).join('')}</span><strong>DZIŚ W TYM SALONIE</strong><small>${fam?'Podczas zdjęć nie ucierpiał żaden sernik.':'Podczas zdjęć nie ucierpiało żadne zwierzę. Wątroby owszem.'}</small></div>`,(d,ms)=>{jazda(d,ms);
    go(d.querySelector('.zwiE>b'),[{opacity:0,transform:'scale(1.5)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.5,0,.8,.6)'});
    d.querySelectorAll('.zwiW>span').forEach((x,i)=>go(x,[{opacity:0,transform:'translateY(9vh)'},{opacity:1,transform:'none'}],{duration:420,delay:520+i*70}));
    d.querySelectorAll('strong,small').forEach((x,i)=>go(x,[{opacity:0},{opacity:1}],{duration:500,delay:1350+i*550}))});
  return t};
})();
