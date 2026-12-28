// Wejścia kategorii: krótka animacja w czasie, gdy wybrany kafelek stoi na środku i zmienia się ekran. Gry nie wydłuża.
// 0–0,95 s kafelek leci na środek, 1,85 s gaśnie, około 2,2 s powstaje następny ekran.
(()=>{
const D=3300,EO='cubic-bezier(.2,.8,.3,1)',EI='cubic-bezier(.6,0,.9,.5)',IO='cubic-bezier(.5,0,.2,1)';
['pilka','plyta','bomba','miecz','mlotek','olowek','kredka1','kredka2','kredka3','reka','mapa','pinezka','kolumna','zebatka','mina1','mina2','mina3','mina4','glowa','gwiazda','szpieg'].forEach(n=>{const i=new Image();i.src=`fx/${n}.svg`});
// an(element,[[ms,{transform,opacity},easing do następnej klatki],...])
const an=(el,K)=>{K=K.map(k=>[...k]);if(K[0][0]>0)K.unshift([0,K[0][1]]);const z=K[K.length-1];if(z[0]<D)K.push([D,z[1]]);const a=el.animate(K.map(([t,f,e])=>({offset:t/D,easing:e||'linear',...f})),{duration:D,fill:'both'});a.currentTime=performance.now()-T0;return a};
let T0=0;
const mk=(p,cls,html='',css='')=>{const e=document.createElement('i');e.className=cls;e.innerHTML=html;e.style.cssText=css;p.append(e);return e};
const T=(x='0',y='0',more='')=>({transform:`translate(${x},${y}) ${more}`});
const img=n=>`<img src="fx/${n}.svg" alt="">`;
// kreska rysowana od lewej: ramka wjeżdża, a środek jedzie w drugą stronę, więc nic się nie przerysowuje
const kreska=(p,css,svg,t1,t2,out)=>{const o=mk(p,'wxQ',`<i>${svg}</i>`,css);an(o,[[t1,T('-101%')],[t2,T()],...(out?[[out,T()],[out+30,{...T(),opacity:0}]]:[])]);an(o.firstChild,[[t1,T('101%')],[t2,T()]])};
const fala=(n,h,am,col,w=9)=>{let d=`M0 ${h/2}`;for(let i=0;i<n;i++){const x=i*1000/n,s=1000/n;d+=`Q${(x+s/2).toFixed(1)} ${(h/2+(i%2?1:-1)*am(i/n)).toFixed(1)} ${(x+s).toFixed(1)} ${h/2}`}return `<svg viewBox="0 0 1000 ${h}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
const FX={
 kurtyna(b,f,w,s){
  for(const c of['l','r'])an(mk(b,'wxK '+c),[[650,{transform:'scaleX(0)'},IO],[1450,{transform:'scaleX(1)'}],[2330,{transform:'scaleX(1)'},IO],[3200,{transform:'scaleX(0)'}]]);
  an(mk(b,'wxV'),[[500,T(0,'-101%'),EO],[950,T()],[2550,T(),IO],[3250,T(0,'-101%')]]);
  s.at(.65,t=>s.noise(t,.75,{vol:.2,bp:500,q:.6,to:1400}));s.at(2.33,t=>s.noise(t,.8,{vol:.2,bp:1400,q:.6,to:450}));
 },
 plyta(b,f,w,s){
  const p=mk(b,'wxP',img('plyta'));an(p.firstChild,[[0,{transform:'rotate(-260deg)'}],[D,{transform:'rotate(460deg)'}]]);
  an(p,[[520,T('-105vw'),EO],[1250,T()],[2200,T(),EI],[2950,T('105vw')]]);
  [8,20,76,90,14,84].forEach((x,i)=>{const t=950+i*170;an(mk(b,'wxN',i%2?'♫':'♪',`left:${x}vw`),[[t,{...T(0,'0','rotate(-12deg)'),opacity:1},'ease-out'],[t+950,{...T(i%2?'2vw':'-2vw','-62vh','rotate(10deg)'),opacity:1}],[t+1350,{...T('0','-84vh','rotate(-6deg)'),opacity:0}]])});
  s.at(.6,t=>s.noise(t,.5,{vol:.14,bp:250,q:.7,to:900}));s.at(1.28,t=>{s.noise(t,.09,{vol:.4,bp:1500,q:2.5,to:3200});s.noise(t+.12,.1,{vol:.4,bp:3000,q:2.5,to:1100});s.noise(t+.26,.16,{vol:.4,bp:1200,q:2.5,to:3600})});
 },
 bomba(b,f,w,s){
  const m=mk(b,'wxM',img('bomba')),A={opacity:1},Z={opacity:0};
  an(m,[[560,{transform:'scale(.35)',opacity:.004},EO],[1000,{transform:'scale(1)',...A}],[1900,{transform:'scale(1)',...A},'ease-in'],[2080,{transform:'scale(1.12)',...A}],[2130,{transform:'scale(1.12)',...Z}]]);
  // lont: od szyjki bomby w prawo, znika kawałek po kawałku
  const P=[],N=12,B=(t,a,c,d,e)=>(1-t)**3*a+3*(1-t)**2*t*c+3*(1-t)*t*t*d+t**3*e;
  for(let i=0;i<=N;i++){const t=i/N;P.push([B(t,28.5,36,52,80),B(t,13,-4,2,27)])}
  const G=[];for(let i=0;i<N;i++){const[x,y]=P[i],[X,Y]=P[i+1],t=1050+(N-1-i)*(880/N),a=Math.atan2(Y-y,X-x);G.unshift([t,x,y]);
   const q=mk(b,'wxL','',`transform:translate(calc(50vw + ${((x+X)/2).toFixed(2)}vh),${((y+Y)/2).toFixed(2)}vh) rotate(${a.toFixed(3)}rad) scaleX(${(Math.hypot(X-x,Y-y)/3.0).toFixed(3)})`);
   an(q,[[760,{opacity:.004}],[950,A],[t,A],[t+45,Z]])}
  const k=mk(b,'wxI'),at=(x,y,o,sc=1)=>({transform:`translate(calc(50vw + ${x.toFixed(2)}vh),${y.toFixed(2)}vh) scale(${sc})`,opacity:o});
  an(k,[[940,at(...P[N],0,.4)],[1050,at(...P[N],1)],...G.map(([t,x,y])=>[t+58,at(x,y,1)]),[2060,at(...P[0],1,1.5)],[2100,at(...P[0],0,1.5)]]);
  [[28,40],[50,30],[72,42],[40,62],[62,64]].forEach(([x,y],i)=>an(mk(b,'wxD','',`left:${x}vw;top:${y}vh`),[[2120,{transform:'scale(.7)',...Z}],[2200,{transform:'scale(.8)',opacity:.9},'ease-out'],[3000+i*50,{transform:`translate(${(x-50)*.35}vw,-14vh) scale(1.7)`,...Z}]]));
  an(mk(b,'wxF'),[[1990,Z,'ease-in'],[2090,A],[2330,A,'ease-out'],[2800,Z]]);
  for(let i=0;i<6;i++)s.at(1.05+i*.16,t=>{s.osc(1100,t,.05,{vol:.2,slide:700})});s.at(1.05,t=>s.noise(t,.95,{vol:.09,bp:5200,q:.8}));
  s.at(2.03,t=>{s.noise(t,1.3,{vol:.8,bp:130,q:.4,to:55});s.noise(t,.3,{vol:.45,bp:1700,q:.7,to:400});s.osc(60,t,1.1,{vol:.5,slide:28})});
 },
 pilka(b,f,w,s){
  an(mk(b,'wxT'),[[600,T(0,'101%'),EO],[1050,T()],[2650,T(),IO],[3150,T(0,'101%')]]);
  const sh=mk(f,'wxC'),p=mk(f,'wxB',img('pilka'));an(p.firstChild,[[0,{transform:'rotate(-700deg)'}],[1500,{transform:'rotate(0deg)'}],[D,{transform:'rotate(520deg)'}]]);
  const at=(x,y,k)=>T(x+'vw',y+'vh',`scale(${k})`),FL=73;
  an(p,[[850,at(-16,96,.45),'cubic-bezier(.3,.5,.7,1)'],[1500,at(38,47,1),'cubic-bezier(.3,0,.8,.6)'],[1830,at(44,FL,1),'cubic-bezier(.2,.6,.6,1)'],[2120,at(56,44,1),'cubic-bezier(.4,0,.8,.5)'],[2420,at(71,FL,1),'cubic-bezier(.2,.6,.6,1)'],[2620,at(84,59,1),'cubic-bezier(.4,0,.8,.5)'],[2860,at(101,FL,1)],[3050,at(118,68,1)]]);
  const sa=(x,o,k)=>({transform:`translate(${x}vw,94vh) scale(${k})`,opacity:o});
  an(sh,[[1500,sa(38,0,.6)],[1830,sa(44,1,1)],[2120,sa(56,.35,.7)],[2420,sa(71,1,1)],[2620,sa(84,.5,.8)],[2860,sa(101,1,1)],[3050,sa(118,0,1)]]);
  an(mk(f,'wxU'),[[1490,{transform:'scale(.2)',opacity:.004},'ease-out'],[1600,{transform:'scale(1) rotate(12deg)',opacity:.95}],[1720,{transform:'scale(1.15) rotate(16deg)',opacity:0}]]);
  w.classList.add('wxHit');const k=w.querySelector('.cpIn>.catScr'),c='translate(-50%,-50%)';
  an(k,[[1500,{transform:c},'cubic-bezier(.15,.6,.5,1)'],[1850,{transform:`translate(48vw,-46vh) ${c} rotate(48deg) scale(.72)`}],[2100,{transform:`translate(95vw,-90vh) ${c} rotate(90deg) scale(.5)`}]]);
  s.at(1.5,t=>{s.noise(t,.12,{vol:.8,bp:170,q:.7});s.osc(150,t,.16,{vol:.6,slide:55});s.noise(t+.03,.5,{vol:.14,bp:700,q:.7,to:3000})});[1.83,2.42,2.86].forEach((x,i)=>s.at(x,t=>s.osc(120,t,.1,{vol:.3-i*.08,slide:60})));
 },
 aparat(b,f,w,s){
  [['a',-1,-1],['b',1,-1],['c',-1,1],['d',1,1]].forEach(([c,x,y])=>an(mk(f,'wxR '+c),[[640,{...T(x*47+'vw',y*40+'vh'),opacity:0},EO],[760,{...T(x*46+'vw',y*39+'vh'),opacity:1},EO],[1250,{...T(x*30+'vw',y*28+'vh'),opacity:1},'ease-in-out'],[1450,{...T(x*34+'vw',y*31+'vh'),opacity:1},'ease-in-out'],[1650,{...T(x*32+'vw',y*29.5+'vh'),opacity:1}],[2060,{...T(x*32+'vw',y*29.5+'vh'),opacity:1}],[2100,{...T(x*32+'vw',y*29.5+'vh'),opacity:0}]]));
  an(mk(f,'wxO','ƒ 1.8<b>AF ●</b>1/60'),[[800,{opacity:0}],[1000,{opacity:.95}],[2060,{opacity:.95}],[2100,{opacity:0}]]);
  an(mk(f,'wxZ a'),[[1930,T(0,'-101%'),'ease-in'],[2060,T()],[2380,T(),IO],[2720,T(0,'-101%')]]);an(mk(f,'wxZ b'),[[1930,T(0,'101%'),'ease-in'],[2060,T()],[2380,T(),IO],[2720,T(0,'101%')]]);
  an(mk(b,'wxW'),[[2300,{opacity:0}],[2380,{opacity:.55},'ease-out'],[3000,{opacity:0}]]);
  s.at(1.45,t=>{s.osc(2100,t,.06,{vol:.09});s.osc(2100,t+.12,.08,{vol:.09})});s.at(1.98,t=>{s.noise(t,.04,{vol:.6,bp:2600,q:1.6});s.noise(t+.09,.05,{vol:.5,bp:1500,q:1.4})});s.at(2.38,t=>s.noise(t,.05,{vol:.4,bp:2200,q:1.5}));
 },
 miecze(b,f,w,s){
  an(mk(b,'wxH l'),[[620,T('-101%'),EO],[1150,T()],[2360,T(),IO],[3050,T('-101%')]]);an(mk(b,'wxH r'),[[620,T('101%'),EO],[1150,T()],[2360,T(),IO],[3050,T('101%')]]);
  for(const d of[1,-1]){const m=(x,y,r)=>T(d*x+'vw',y+'vh',`rotate(${d*r}deg)`);an(mk(f,'wxG',img('miecz')),[[1250,m(-78,26,-30),'cubic-bezier(.5,0,.9,.6)'],[1800,m(-3.4,4,44),'ease-out'],[1880,m(-5.2,5,38),'ease-in-out'],[2060,m(-4.2,4.5,41)],[2360,m(-4.2,4.5,41),IO],[2960,m(-86,18,14)]])}
  an(mk(f,'wxU'),[[1790,{transform:'scale(.15)',opacity:.004},'ease-out'],[1880,{transform:'scale(1) rotate(14deg)',opacity:1}],[2080,{transform:'scale(1.25) rotate(20deg)',opacity:0}]]);
  s.at(1.42,t=>s.noise(t,.36,{vol:.18,bp:900,q:1,to:4200}));s.at(1.8,t=>{[2350,3170,4710].forEach((x,i)=>s.osc(x,t,1.1-i*.25,{vol:.09-i*.02}));s.noise(t,.07,{vol:.5,bp:4200,q:1.2})});s.at(2.36,t=>s.noise(t,.5,{vol:.14,bp:3000,q:.8,to:500}));
 },
 mlotek(b,f,w,s){
  const m=mk(f,'wxJ',img('mlotek')),r=(d,y=0)=>({transform:`translateY(${y}vh) rotate(${d}deg)`});
  an(m,[[700,r(62,-70),EO],[1080,r(46)],[1230,r(50),EI],[1400,r(-3)],[1450,r(4),'ease-in-out'],[1620,r(44),EI],[1780,r(-3)],[1830,r(3),'ease-in-out'],[2150,r(8)],[2700,r(70,-80)]]);
  const k=w.querySelector('.cpIn>.catScr'),c='translate(-50%,-50%)',q=y=>({transform:`${c} translateY(${y}vh) scale(${1+y*.012},${1-y*.02})`});an(k,[[1395,q(0)],[1440,q(2.4)],[1560,q(0)],[1775,q(0)],[1820,q(3.4)],[1950,q(0)]]);
  an(mk(b,'wxU big'),[[1770,{transform:'scale(.3)',opacity:.004},'ease-out'],[1880,{transform:'scale(1)',opacity:.95}],[2200,{transform:'scale(1.12) rotate(5deg)',opacity:0}]]);
  for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2+.2,x=Math.cos(a)*(46+i%3*9),y=Math.sin(a)*30;an(mk(f,'wxY'),[[1780,{transform:'translate(50vw,60vh) scale(.3)',opacity:.004}],[1800,{transform:'translate(50vw,60vh) scale(.6)',opacity:1},'cubic-bezier(.1,.7,.5,1)'],[2150,{transform:`translate(calc(50vw + ${x}vh),${50+y-14}vh) rotate(${i*40}deg)`,opacity:1},'cubic-bezier(.5,0,.9,.6)'],[2780+i*20,{transform:`translate(calc(50vw + ${x*1.35}vh),112vh) rotate(${i*90}deg)`,opacity:1}]])}
  [1.4,1.78].forEach((x,i)=>s.at(x,t=>{s.noise(t,.09,{vol:.7,bp:700,q:1.2});s.osc(190,t,.16,{vol:.5,slide:80})}));s.at(1.85,t=>[1900,2500,3100,2300].forEach((x,i)=>s.osc(x,t+i*.09,.18,{vol:.05})));
 },
 olowek(b,f,w,s,kr){
  const pp=mk(b,'wxA');an(pp,[[560,T('0','101%'),EO],[1020,T()],[2300,T(),IO],[3000,T('0','-101%')]]);
  const L=kr?[[7,980,1450,'#d63a4e','kredka1'],[76,1160,1650,'#3a78da','kredka2'],[88,1380,1880,'#37b45c','kredka3']]:[[7,980,1400,'#3a332e','olowek'],[82,1450,1950,'#3a332e','olowek']];
  L.forEach(([y,t1,t2,c,n],i)=>{kreska(pp,`left:8vw;top:${y-5}vh;width:84vw;height:12vh`,fala(18,140,()=>i%2?58:50,c,kr?20:11),t1,t2);
   const m=mk(f,'wxE',img(n)),at=(x,yy,r=24)=>T(x+'vw',yy+'vh',`rotate(${r}deg)`),K=[[t1-240,at(-20,y+26)],[t1,at(8,y+1),'linear']];for(let j=1;j<=9;j++)K.push([t1+(t2-t1)*j/9,at(8+84*j/9,y+1+(j%2?-3:3),24+(j%2?5:-5))]);K.push([t2+330,at(118,y-34,40)]);an(m,K);
   s.at(t1/1000,t=>{for(let j=0;j<7;j++)s.noise(t+j*(t2-t1)/7000,.05,{vol:.16,bp:j%2?3400:2600,q:1.6})})});
  s.at(.56,t=>s.noise(t,.4,{vol:.12,bp:1800,q:.6,to:4200}));s.at(2.3,t=>s.noise(t,.5,{vol:.14,bp:4200,q:.6,to:1200}));
 },
 kredki(b,f,w,s){FX.olowek(b,f,w,s,true)},
 rece(b,f,w,s){
  [[0,84],[180,84],[38,75],[-38,75],[142,75],[-142,75]].forEach(([g,d],i)=>{const a=g*Math.PI/180,fl=Math.abs(g)>90?-1:1,at=(k,o=1)=>({transform:`translate(calc(50vw - ${(Math.cos(a)*(d+k)).toFixed(1)}vh),${(46-Math.sin(a)*(d+k)).toFixed(1)}vh) rotate(${g}deg) scaleY(${fl})`,opacity:o}),q=i*45;
   an(mk(b,'wxS',img('reka')),[[620+q,at(66),EO],[1080+q,at(0)],[1360,at(7),EI],[1450,at(-2)],[1560,at(6),EI],[1650,at(-3)],[1760,at(5),EI],[1850,at(-10)],[2200,at(-8),EI],[2680,at(74)]])});
  [1.45,1.65,1.85].forEach((x,i)=>s.at(x,t=>s.osc(420+i*160,t,.09,{type:'triangle',vol:.2,slide:700+i*200})));s.at(.65,t=>s.noise(t,.4,{vol:.14,bp:400,q:.8,to:2200}));
 },
 liczby(b,f,w,s){
  const D5=[[3,8,1,5,7],[0,6,9,2,4],[5,1,7,3,8],[9,4,2,6,1],[2,7,5,0,3]];
  D5.forEach((d,i)=>{const t=1250+i*130,o=mk(b,'wxX','<i>'+d.map(x=>`<b>${x}</b>`).join('')+'</i>',`left:${i*20}vw`),u=i%2?1:-1;an(o.firstChild,[[600,T(0,'-150vh'),'cubic-bezier(.2,.5,.3,1)'],[t,T(0,'-23vh')],[t+90,T(0,'-26vh')]]);an(o,[[520,T(0,'-101%'),EO],[900+i*30,T()],[2320+i*30,T(),IO],[2960+i*50,T(0,u*101+'%')]])});
  for(let i=0;i<14;i++)s.at(.7+i*i*.004+i*.04,t=>s.osc(900,t,.03,{type:'square',vol:.05}));D5.forEach((_,i)=>s.at(1.25+i*.13,t=>{s.noise(t,.05,{vol:.35,bp:1300,q:1.5});s.osc(520+i*90,t,.09,{vol:.12})}));
 },
 pinezka(b,f,w,s){
  for(const c of['l','r'])an(mk(b,'wxmp '+c),[[600,{transform:'scaleX(0)'},EO],[1200,{transform:'scaleX(1)'}],[2360,{transform:'scaleX(1)'},IO],[3050,{transform:'scaleX(0)'}]]);
  const at=(y,sx=1,sy=1)=>T('87vw',y+'vh',`scale(${sx},${sy})`);an(mk(f,'wxpn',img('pinezka')),[[1180,at(-45),EI],[1480,at(68)],[1540,at(68,1.18,.8),'ease-out'],[1660,at(61,.95,1.05),'ease-in'],[1780,at(68)],[1820,at(68,1.06,.93)],[1900,at(68)],[2360,at(68),EI],[2720,at(-45)]]);
  [0,1].forEach(i=>an(mk(b,'wxrg'),[[1470+i*160,{transform:'translate(87vw,68vh) scale(.1,.045)',opacity:.004}],[1490+i*160,{transform:'translate(87vw,68vh) scale(.15,.07)',opacity:1},'ease-out'],[2250+i*60,{transform:'translate(87vw,68vh) scale(1,.45)',opacity:0}]]));
  s.at(.6,t=>s.noise(t,.5,{vol:.14,bp:1500,q:.6,to:3600}));s.at(1.22,t=>s.osc(1500,t,.25,{vol:.08,slide:500}));s.at(1.48,t=>{s.osc(220,t,.14,{vol:.5,slide:90});s.noise(t,.05,{vol:.35,bp:1800,q:1.4})});
 },
 kolumny(b,f,w,s){
  [0,1].forEach(i=>an(mk(b,'wxkl',img('kolumna'),i?'right:0':'left:0'),[[560+i*120,T(0,'104%'),'cubic-bezier(.2,.9,.4,1)'],[1220+i*120,T()],[2300,T(),EI],[2900,T(0,'104%')]]));
  [['”','left:19vw;top:64vh',-1],['”','right:19vw;top:2vh',1]].forEach(([z,c,d],i)=>an(mk(f,'wxcy',z,c),[[1280+i*170,{transform:`scale(2.2) rotate(${d*16}deg)`,opacity:.004},EI],[1450+i*170,{transform:'scale(1)',opacity:1}],[2060,{transform:'scale(1)',opacity:1},EI],[2360,{transform:`translate(${d*50}vw,${-d*20}vh) rotate(${d*30}deg)`,opacity:1}],[2400,{transform:`translate(${d*50}vw,${-d*20}vh) rotate(${d*30}deg)`,opacity:0}]]));
  s.at(.6,t=>s.noise(t,.8,{vol:.3,bp:90,q:.7}));[1.45,1.62].forEach(x=>s.at(x,t=>{s.osc(160,t,.2,{vol:.4,slide:70});s.osc(784,t,.7,{type:'triangle',vol:.05})}));
 },
 kola(b,f,w,s){
  [[5,16,56,1],[24,93,44,-1],[94,82,62,-1],[79,2,46,1],[99,30,38,1],[2,72,36,-1]].forEach(([x,y,z,d],i)=>{const g=mk(b,'wxkz',img('zebatka'),`left:${x}vw;top:${y}vh;width:${z}vh;height:${z}vh;margin:-${z/2}vh 0 0 -${z/2}vh`),q=x<50?-70:70;an(g,[[560+i*50,T(q+'vh'),EO],[1080+i*50,T()],[2200,T(),EI],[2750,T(q+'vh')]]);an(g.firstChild,[[0,{transform:'rotate(0deg)'}],[D,{transform:`rotate(${d*9000/z}deg)`}]])});
  [[22,20],[80,64],[60,92]].forEach(([x,y],i)=>an(mk(f,'wxD wh','',`left:${x}vw;top:${y}vh`),[[1250+i*220,{transform:'scale(.2)',opacity:.004}],[1330+i*220,{transform:'scale(.4)',opacity:.9},'ease-out'],[2150+i*220,{transform:'translateY(-26vh) scale(1.2)',opacity:0}]]));
  for(let i=0;i<8;i++)s.at(.75+i*.2,t=>{s.noise(t,.04,{vol:.3,bp:2400,q:3});s.osc(i%2?310:270,t,.05,{type:'square',vol:.07})});s.at(1.3,t=>s.noise(t,.6,{vol:.12,bp:5200,q:.6}));
 },
 gwiazdka(b,f,w,s){
  for(let i=0;i<5;i++){const x=18+i*16,m=mk(f,'wxgw',img('gwiazda')),at=(X,Y,k,r=0,o=1)=>({transform:`translate(${X}vw,${Y}vh) rotate(${r}deg) scale(${k})`,opacity:o}),t=760+i*90;
   an(m,i?[[t,at(x,86,.1,-60,.004),'cubic-bezier(.2,1.5,.4,1)'],[t+300,at(x,86,1)],[1950-i*110,at(x,86,1),EI],[2350-i*110,at(x+(i%2?5:-5),124,.8,i%2?150:-150)]]:[[t,at(x,86,.1,-60,.004),'cubic-bezier(.2,1.5,.4,1)'],[t+300,at(x,86,1)],[1830,at(x,86,1),IO],[2130,at(50,48,2.1,360)],[2330,at(50,48,1.95,360),EI],[2620,at(50,48,2.6,400,0)]])}
  for(let i=0;i<5;i++)s.at(.8+i*.09,t=>s.osc(880*1.122**i,t,.16,{type:'triangle',vol:.12}));[4,3,2,1].forEach((i,k)=>s.at(1.51+k*.11,t=>s.osc(520-k*70,t,.18,{type:'triangle',vol:.15,slide:260-k*30})));s.at(2.1,t=>{s.osc(196,t,.5,{type:'sawtooth',vol:.06,lp:900});s.osc(185,t+.02,.5,{type:'sawtooth',vol:.06,lp:900})});
 },
 wykres(b,f,w,s){
  const p=mk(b,'wxwk');an(p,[[540,T('101%'),EO],[1000,T()],[2380,T(),IO],[3020,T('-101%')]]);
  kreska(p,'left:0;top:0;width:100vw;height:16vh',fala(46,160,x=>8+70*x*x,'#b3152d',7),950,1850);kreska(p,'left:0;top:77vh;width:100vw;height:21vh',fala(58,200,x=>10+90*Math.abs(Math.sin(x*9))*x,'#1c3f8c',7),1050,1950);
  kreska(p,'left:0;top:20vh;width:100vw;height:54vh',fala(40,500,x=>60+185*Math.abs(Math.sin(x*13)),'#b3152d',12),1800,2250);
  s.at(.95,t=>{for(let i=0;i<13;i++)s.osc(i>8?1250:820,t+i*(.12-i*.004),.035,{vol:.1})});s.at(1.85,t=>s.osc(1000,t,.42,{type:'square',vol:.05}));s.at(2.38,t=>s.noise(t,.45,{vol:.16,bp:3800,q:.7,to:900}));
 },
 miny(b,f,w,s){
  [[10,30,44,1],[90,34,42,3],[16,84,40,2],[50,93,42,4],[85,86,44,1],[50,3,34,2]].forEach(([x,y,z,n],i)=>{const o=y<10?-70:75,a=(k,r)=>({transform:`translateY(${k}vh) rotate(${r}deg)`}),q=i*70;
   an(mk(b,'wxmi',img('mina'+n),`left:${x}vw;top:${y}vh;width:${z}vh;height:${z}vh;margin:-${z/2}vh 0 0 -${z/2}vh`),[[600+q,a(o,-20),'cubic-bezier(.2,1.35,.4,1)'],[1050+q,a(0,0),'ease-in-out'],[1300+q,a(-2,13),'ease-in-out'],[1600+q,a(0,-13),'ease-in-out'],[1900+q,a(-2,10)],[2200+q*.5,a(0,0),EI],[2700+q*.5,a(o*1.2,30)]]);s.at(.7+q/1000,t=>s.osc(260+i*60,t,.16,{type:'triangle',vol:.16,slide:620+i*70}))});
  s.at(1.5,t=>[392,494,392,494].forEach((x,i)=>s.osc(x,t+i*.09,.08,{type:'square',vol:.04})));
 },
 telepatia(b,f,w,s){
  [1,-1].forEach(d=>{const X=d>0?13:87,at=(x,r=0)=>({transform:`translateX(${x}vw) scaleX(${d}) rotate(${r}deg)`});an(mk(b,'wxhd',img('glowa'),`left:${X}vw`),[[560,at(-d*45),EO],[1080,at(0),'ease-in-out'],[1500,at(0,-3),'ease-in-out'],[2000,at(d*2,3)],[2280,at(0),EI],[2800,at(-d*50)]]);
   for(let i=0;i<3;i++)an(mk(f,'wxrg v','',''),[[1080+i*250,{transform:`translate(${X+d*4}vw,33vh) scale(.12)`,opacity:.004}],[1110+i*250,{transform:`translate(${X+d*5}vw,33vh) scale(.16)`,opacity:.95}],[1900+i*150,{transform:`translate(${X+d*26}vw,42vh) scale(.95)`,opacity:0}]])});
  an(mk(f,'wxI','','left:50vw;top:44vh'),[[1880,{transform:'scale(.2)',opacity:.004},'ease-out'],[2080,{transform:'scale(3)',opacity:1}],[2420,{transform:'scale(3.6)',opacity:0}]]);
  s.at(1.08,t=>{for(let i=0;i<4;i++){s.osc(520+i*80,t+i*.2,.3,{vol:.08,slide:1040+i*160,vib:12})}});s.at(1.95,t=>[1318,1760,2637].forEach((x,i)=>s.osc(x,t+i*.05,.6,{type:'triangle',vol:.06})));
 },
 obrot(b,f,w,s){
  const t=w.querySelector('.tile'),z=parseFloat(t.style.zoom)||1,W=parseFloat(t.style.width)*z,H=parseFloat(t.style.height)*z,k=w.querySelector('.cpIn>.catScr'),c='translate(-50%,-50%)',sx=x=>({transform:`scaleX(${x})`});
  an(k,[[1230,{transform:c},EI],[1390,{transform:c+' scaleX(0)'}]]);
  const o=mk(f,'wxbk','<b>🙈</b><u>Nie patrz!</u>',`width:${W}px;height:${H}px;margin:${-H/2}px 0 0 ${-W/2}px`);an(o,[[1390,sx(0),EO],[1580,sx(1)],[1740,sx(1.03)],[2140,sx(1),EI],[2300,sx(0)]]);
  an(mk(b,'wxsn'),[[900,{transform:'scale(.6)',opacity:0},'ease-out'],[1400,{transform:'scale(1) rotate(6deg)',opacity:.8}],[2150,{transform:'scale(1.05) rotate(16deg)',opacity:.8}],[2600,{transform:'scale(1.1) rotate(22deg)',opacity:0}]]);
  s.at(1.25,t=>s.noise(t,.3,{vol:.2,bp:600,q:.9,to:2600}));s.at(1.58,t=>{s.osc(330,t,.12,{type:'triangle',vol:.2});s.osc(247,t+.13,.22,{type:'triangle',vol:.2})});s.at(2.14,t=>s.noise(t,.25,{vol:.18,bp:2400,q:.9,to:600}));
 },
 // szpieg wygląda zza krawędzi z lewej, chowa się i wygląda z prawej
 szpieg(b,f,w,s){
  [[1,560],[-1,1450]].forEach(([d,t])=>{const at=(x,r)=>({transform:`translateX(${-d*x}vh) scaleX(${d}) rotate(${r}deg)`});an(mk(f,'wxsp '+(d>0?'l':'r'),img('szpieg')),[[t,at(64,-8),EO],[t+300,at(0,10),'ease-in-out'],[t+520,at(3,5),'ease-in-out'],[t+740,at(0,11),EI],[t+960,at(64,-8)]]);
   s.at(t/1000+.05,x=>{s.osc(d>0?196:233,x,.16,{type:'triangle',vol:.2});s.osc(d>0?233:294,x+.18,.3,{type:'triangle',vol:.2})})});
  s.at(2.42,t=>s.noise(t,.3,{vol:.16,bp:2200,q:.9,to:500}));
 },
 // rentgen: po bokach kafelka stoi postać z przodu i z tyłu, a linia zjeżdża w dół i zostawia sam szkielet
 skan(b,f,w,s){
  const a=1050,z=2150,L='linear',ob=n=>`<img src="cialo/3d/we_${n}.webp" alt="">`;
  [['p',-1],['t',1]].forEach(([n,d])=>{const o=mk(b,'wxsk '+(d<0?'l':'r'),`<i><i>${ob('s'+n)}</i></i><i><i>${ob('k'+n)}</i></i>`),[S,K]=o.children,ox=T(d*60+'vh');
   an(o,[[480,ox,EO],[980,T()],[2420,T(),EI],[2950,ox]]);
   an(S,[[a,T(0,'0%'),L],[z,T(0,'100%')]]);an(S.firstChild,[[a,T(0,'0%'),L],[z,T(0,'-100%')]]);an(K,[[a,T(0,'-100%'),L],[z,T(0,'0%')]]);an(K.firstChild,[[a,T(0,'100%'),L],[z,T(0,'0%')]])});
  an(mk(b,'wxbm'),[[a-160,{...T(0,'5vh','scaleX(0)'),opacity:1},EO],[a,{...T(0,'5vh','scaleX(1)'),opacity:1},L],[z,{...T(0,'95vh','scaleX(1)'),opacity:1}],[z+220,{...T(0,'95vh','scaleX(0)'),opacity:1}]]);
  s.at(.5,t=>s.noise(t,.4,{vol:.14,bp:500,q:.8,to:1800}));s.at(a/1000,t=>{s.osc(150,t,1.1,{type:'triangle',vol:.16,slide:520});s.noise(t,1.1,{vol:.05,bp:2400,q:3,to:5200})});[0,.13].forEach(x=>s.at(z/1000+x,t=>s.osc(1240,t,.09,{vol:.16})));
 },
 // Fachowiec: po obu stronach kafelka spadają warstwy cegieł, a na końcu mur się rozsuwa
 cegly(b,f,w,s){
  const N=7,row=o=>`<svg viewBox="0 0 300 100" preserveAspectRatio="none"><rect width="300" height="100" fill="#d9c7a8"/>${[0,1,2,3].map(i=>{const x=i*100-(o?50:0);return `<rect x="${x+3}" y="5" width="94" height="90" rx="4" fill="${['#b5482f','#a63f2a','#bf5537','#9c3a28'][(i*3+o*2)%4]}"/><rect x="${x+3}" y="5" width="94" height="16" rx="4" fill="#fff" opacity=".13"/><rect x="${x+3}" y="80" width="94" height="15" rx="4" fill="#000" opacity=".16"/>`}).join('')}</svg>`;
  for(const d of[-1,1]){const o=mk(b,'wxmu '+(d<0?'l':'r'));an(o,[[2260,T(),IO],[2980,T(d*102+'%')]]);
   for(let i=0;i<N;i++){const t=430+i*150+(d>0?60:0);an(mk(o,'wxce',row(i%2),`bottom:${(i*100/N).toFixed(3)}%`),[[t,T(0,'-104vh'),EI],[t+330,T()],[t+390,T(0,'-1.1vh')],[t+450,T()]])}}
  for(let i=0;i<N;i++)s.at((760+i*150)/1000,t=>{s.noise(t,.07,{vol:.34,bp:420+i*50,q:1.1});s.osc(120+i*9,t,.09,{type:'triangle',vol:.3,slide:62})});
  s.at(2.28,t=>s.noise(t,.65,{vol:.18,bp:260,q:.7,to:620}));
 },
 // Podaj mi…: narzędzia albo babskie rzeczy latają łukiem z jednej strony na drugą
 rzuty(b,f,w,s,c){
  const L=/zalot|bab|kobie|dam|mak|kosm/i.test(c?.name||'')?['👠','👜','💄','👗','💅','👒','👛','👠']:['🔨','🔧','🔩','⛏️','⚙️','📏','🔨','🔧'];
  L.forEach((n,i)=>{const d=i%2?-1:1,t=470+i*185,o=mk(i%3?b:f,'wxrz',`<i>${n}</i>`,`top:${[58,74,50,80,64,54,78,60][i]}vh`),h=[52,60,40,66,48,44,62,50][i];
   an(o,[[t,{...T(d>0?'-20vw':'104vw'),opacity:1}],[t+1150,{...T(d>0?'104vw':'-20vw'),opacity:1}]]);
   an(o.firstChild,[[t,T(0,'0',`rotate(${-40*d}deg)`),'cubic-bezier(.2,.7,.6,1)'],[t+575,T(0,`-${h}vh`,`rotate(${170*d}deg)`),'cubic-bezier(.4,0,.8,.3)'],[t+1150,T(0,'0',`rotate(${400*d}deg)`)]]);
   s.at(t/1000,x=>s.noise(x,.32,{vol:.13,bp:700+i*90,q:1,to:2400}))});
  s.at(2.05,t=>{s.osc(1900,t,.05,{vol:.12});s.osc(1420,t+.04,.16,{vol:.12});s.noise(t,.05,{vol:.3,bp:2600,q:1.4})});
 },
 // Mejk-Ap: odciski szminki jeden po drugim, a na końcu odlatują jak całusy
 calusy(b,f,w,s){
  [[7,58,-16],[80,16,14],[17,12,12],[74,62,-12],[2,30,20],[88,42,8],[25,68,-8],[66,4,-18]].forEach(([x,y,r],i)=>{const t=480+i*165,z=1+(i*5%3)*.16,q=`rotate(${r}deg)`;
   an(mk(b,'wxca','💋',`left:${x}vw;top:${y}vh`),[[t-1,{...T(0,'0',`${q} scale(${z*1.9})`),opacity:0}],[t,{...T(0,'0',`${q} scale(${z*1.9})`),opacity:.4},EO],[t+190,{...T(0,'0',`${q} scale(${z*.92})`),opacity:1}],[t+290,{...T(0,'0',`${q} scale(${z})`),opacity:1}],[2180+i*50,{...T(0,'0',`${q} scale(${z})`),opacity:1},'ease-in'],[2760+i*50,{...T(0,'-22vh',`${q} scale(${z*.7})`),opacity:0}]]);
   s.at(t/1000+.05,k=>{s.osc(620+i*45,k,.07,{vol:.16,slide:1500+i*60});s.noise(k+.05,.035,{vol:.24,bp:2300,q:2.2})})});
 },
 // litery P lecą w górę po obu stronach kafelka
 literaP(b,f,w,s){
  [6,88,20,74,12,82,2,93].forEach((x,i)=>{const t=560+i*150,u=i%2?1:-1,z=1+(i%3)*.25;an(mk(b,'wxN wxgp'+(i%3),'P',`left:${x}vw`),[[t,{...T(0,'0',`rotate(${-14*u}deg) scale(${z})`),opacity:1},'ease-out'],[t+900,{...T(0,'-66vh',`rotate(${10*u}deg) scale(${z})`),opacity:1}],[t+1300,{...T(0,'-92vh',`rotate(${-6*u}deg) scale(${z})`),opacity:0}]]);s.at(t/1000,x=>{s.noise(x,.04,{vol:.3,bp:500,q:1.2});s.osc(180+i*38,x,.09,{vol:.22,slide:120+i*30})})});
 },
 drzwi(b,f,w,s){
  for(const c of['l','r']){const d=c==='l'?-1:1;an(mk(b,'wxdr '+c,'<i></i><img src="lew.webp" alt="">'),[[620,T(d*101+'%'),EO],[1250,T()],[2340,T(),IO],[3080,T(d*101+'%')]])}
  s.at(1.18,t=>{s.osc(95,t,.3,{vol:.5,slide:45});s.noise(t,.12,{vol:.4,bp:260,q:.7})});s.at(2.34,t=>s.noise(t,.7,{vol:.14,bp:300,q:.7,to:900}));
 }};
// Najpierw rodzaj kategorii, potem nazwa. Podkategorie biorą wejście od głównej, a kategoria bez swojego motywu dostaje drzwi z lwem.
const FLAG=[['bomb','bomba'],['duel','miecze'],['zoom','aparat'],['auc','mlotek'],['draw','olowek'],['rys','kredki'],['vote','rece'],['num','liczby'],['map','pinezka'],['mina','miny'],['tele','telepatia'],['tylem','obrot'],['szp','szpieg'],['gp','literaP'],['ank','rece'],['znik','kurtyna'],['wiem','liczby'],['rev','plyta'],['lyrics','plyta'],['trzy','kredki'],['malarz','kredki'],['skala','rece'],['tabu','obrot'],['kolej','liczby'],['globus','pinezka'],['stoper','kola'],['pole','bomba'],['gluchy','kredki'],['zkola','kola'],['czarna','szpieg'],['cialo','skan'],['dom','cegly'],['buzia','calusy'],['podaj','rzuty']];
const NAME=[[/gwiazdk/,'gwiazdka'],[/prawda|ściem|sciem|fałsz/,'wykres'],[/służył|sluzyl|staroc|stare/,'kola'],[/muz|piosen|karaoke/,'plyta'],[/film|serial|kino|bajk/,'kurtyna'],[/piłk|pilk|sport/,'pilka']];
const key=c=>{if(!c)return'';const g=FLAG.find(([k])=>c[k]);if(g)return g[1];if(c.kind==='music')return'plyta';const n=String(c.name||'').toLowerCase(),m=NAME.find(([r])=>r.test(n));return m?m[1]:c.quote?'kolumny':c.faces?'miny':''};
window.ZQ_CATFX=({w,c,top},snd)=>{
 const k=key(top)||key(c)||'drzwi';
 document.querySelectorAll('.catFx').forEach(e=>e.remove());
 // Budowanie dopiero, gdy kafelek już leci: start jego ruchu nie przycina. Zegar liczony od kliknięcia.
 const go=performance.now(),t0=snd.T0();
 setTimeout(()=>{if(!w.isConnected)return;const b=document.createElement('div'),f=document.createElement('div');b.className='catFx';f.className='catFx fr';T0=go;
  document.querySelector('.tv').append(b,f);FX[k](b,f,w,{...snd,at:(d,fn)=>{if(snd.on())fn(t0+d)}},c);
  setTimeout(()=>{b.remove();f.remove()},D-120)},140);
};
})();
