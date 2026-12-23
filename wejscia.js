// Wejścia kategorii: krótka animacja w czasie, gdy wybrany kafelek stoi na środku i zmienia się ekran. Gry nie wydłuża.
// 0–0,95 s kafelek leci na środek, 1,85 s gaśnie, około 2,2 s powstaje następny ekran.
(()=>{
const D=3300,EO='cubic-bezier(.2,.8,.3,1)',EI='cubic-bezier(.6,0,.9,.5)',IO='cubic-bezier(.5,0,.2,1)';
['pilka','plyta','bomba','miecz'].forEach(n=>{const i=new Image();i.src=`fx/${n}.svg`});
// an(element,[[ms,{transform,opacity},easing do następnej klatki],...])
const an=(el,K)=>{K=K.map(k=>[...k]);if(K[0][0]>0)K.unshift([0,K[0][1]]);const z=K[K.length-1];if(z[0]<D)K.push([D,z[1]]);const a=el.animate(K.map(([t,f,e])=>({offset:t/D,easing:e||'linear',...f})),{duration:D,fill:'both'});a.currentTime=performance.now()-T0;return a};
let T0=0;
const mk=(p,cls,html='',css='')=>{const e=document.createElement('i');e.className=cls;e.innerHTML=html;e.style.cssText=css;p.append(e);return e};
const T=(x='0',y='0',more='')=>({transform:`translate(${x},${y}) ${more}`});
const img=n=>`<img src="fx/${n}.svg" alt="">`;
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
 }};
// Najpierw rodzaj kategorii, potem nazwa. Podkategoria bez własnego wejścia bierze je od głównej.
const key=c=>{if(!c)return'';if(c.bomb)return'bomba';if(c.duel)return'miecze';if(c.zoom)return'aparat';if(c.auc)return'-';if(c.kind==='music'||c.rev||c.lyrics)return'plyta';const n=String(c.name||'').toLowerCase();
 if(/muz|piosen|karaoke/.test(n))return'plyta';if(/film|serial|kino/.test(n))return'kurtyna';if(/piłk|pilk/.test(n))return'pilka';return''};
window.ZQ_CATFX=({w,c,top},snd)=>{
 const flag=key(top),k=['miecze','-','bomba'].includes(flag)?flag:key(c)||flag;if(!FX[k])return;
 document.querySelectorAll('.catFx').forEach(e=>e.remove());
 // Budowanie dopiero, gdy kafelek już leci: start jego ruchu nie przycina. Zegar liczony od kliknięcia.
 const go=performance.now(),t0=snd.T0();
 setTimeout(()=>{if(!w.isConnected)return;const b=document.createElement('div'),f=document.createElement('div');b.className='catFx';f.className='catFx fr';T0=go;
  document.querySelector('.tv').append(b,f);FX[k](b,f,w,{...snd,at:(d,fn)=>{if(snd.on())fn(t0+d)}});
  setTimeout(()=>{b.remove();f.remove()},D-120)},140);
};
})();
