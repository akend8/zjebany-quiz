// Muzyka do zwiastuna i skrótu: pliki z film/, grane co do ułamka sekundy przez Web Audio
// Sama muzyka, bez żadnych efektów. Jeden ciągły plik na utwór: w ms przytłumionego wstępu, potem 60 s od mocnego wejścia
// wy = ten sam utwór z dłuższym spokojnym wstępem, gdy w zwiastunie jest jeszcze plansza „Występują”
// MU: w = ile ms trwa wstęp, t = uderzenie w ms, b = ile uderzeń trwa ujęcie z 1, 2, 3 albo 4 osobami
window.ZQ_DZ=(()=>{let C=null,G=[];const B={};
const R={}; // pobrane pliki, jeszcze nierozpakowane
const ctx=()=>C||(C=new (window.AudioContext||window.webkitAudioContext)()); // w grze film dostaje dźwięk gry (uzyj): dwa naraz to za dużo dla przystawki TV
const pobierz=n=>R[n]||(R[n]=fetch(`film/${n}.mp3?v=3`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).catch(()=>{delete R[n]}));
const wczytaj=L=>Promise.all(L.map(n=>B[n]||(B[n]=pobierz(n).then(a=>{delete R[n];return ctx().decodeAudioData(a)}).then(b=>B[n].b=b).catch(()=>{delete B[n]}))));
// graj(nazwa,{gl głośność, od sekundy pliku, za ile sekund}); brak pliku = cisza, film leci dalej
const graj=(n,{gl=1,od=0,za=0}={})=>{const b=B[n]?.b;if(!b)return null;const c=ctx();c.resume?.();const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=gl;s.connect(g).connect(c.destination);s.start(c.currentTime+za,od);const h={s,g,gl};G.push(h);s.onended=()=>{G=G.filter(x=>x!==h)};return h};
const glos=(h,v,d=.25)=>{if(!h)return;const p=h.g.gain,t=ctx().currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+d)};
const cisza=(h,d=.2)=>{if(!h)return;glos(h,0,d);try{h.s.stop(ctx().currentTime+d+.05)}catch{}};
const MU=[
 {id:'akcja',n:'Akcja',p:'mu-akcja',w:16000,t:400,b:[8,10,12,14],wy:{p:'mu-akcja-w',w:22000}},
 {id:'rock',n:'Rock',p:'mu-rock',w:16286,t:428.6,b:[8,10,12,14]},
 {id:'latino',n:'Latino',p:'mu-latino',w:16805,t:466.9,b:[8,9,10,12]},
 {id:'lunapark',n:'Lunapark',p:'mu-lunapark',w:16552,t:827.6,b:[4,5,6,7]},
 {id:'klub',n:'Klub',p:'mu-klub',w:16440,t:411,b:[8,10,12,14]},
 {id:'moja',n:'Moja piosenka',w:16000,t:3200,b:[1,1.25,1.5,1.75],od:0,wy:{w:22000}}],
 mu=id=>MU.find(m=>m.id===id)||MU[0];
// muzyka od pierwszej planszy; własna piosenka gra najpierw stłumiona i otwiera się, gdy wchodzą gracze
const petla=(h,m)=>{if(h&&m.id!=='moja'){h.s.loopStart=m.w/1000;h.s.loopEnd=(m.w+Math.floor(6e4/(m.t*16))*16*m.t)/1000;h.s.loop=true}return h};
const film=(m,dluga)=>{if(m.id!=='moja')return dluga?petla(graj(m.p,{gl:.95}),m):graj(m.p,{gl:.95});const b=B.moja?.b;if(!b)return null;const w=m.w/1000,s0=m.od-w,h=graj('moja',{gl:.4,od:Math.max(0,s0),za:Math.max(0,-s0)});const c=ctx(),f=c.createBiquadFilter(),t=c.currentTime;f.type='lowpass';f.frequency.setValueAtTime(320,t);f.frequency.setValueAtTime(320,t+w*.6);f.frequency.exponentialRampToValueAtTime(1500,t+w-.25);f.frequency.setValueAtTime(20000,t+w);h.s.disconnect();h.s.connect(f).connect(h.g);const p=h.g.gain;p.setValueAtTime(.4,t+w-.25);p.linearRampToValueAtTime(.02,t+w-.02);p.setValueAtTime(.9,t+w);return h};
// skrót: wstęp gra przy odliczaniu 3, 2, 1, a mocne wejście trafia w tytuł (za = za ile sekund ma być tytuł)
const skrot=(m,za=0)=>{const od=(m.id==='moja'?m.od:m.w/1000)-za,h=graj(m.id==='moja'?'moja':m.p,{gl:m.id==='moja'?.75:.7,od:Math.max(0,od),za:Math.max(0,-od)});
  // długi skrót: po pełnych taktach muzyka wraca do mocnego wejścia, bez przerwy
  return petla(h,m)};
// kilka sekund na próbę
let pr=null;const proba=m=>{cisza(pr,.1);pr=skrot(m);const h=pr;if(h)setTimeout(()=>cisza(h,1.5),1e4);return h};
const wlasna=a=>{delete B.moja;const o=B.moja={};return ctx().decodeAudioData(a).then(b=>{o.b=b;return b.duration}).catch(()=>{delete B.moja;return 0})};
// obrazy filmów: pobrane czekają spakowane, rozpakowuje się tylko najbliższe ujęcie, a po filmie wszystko znika z pamięci (mało pamięci w przystawce TV)
const O=new Map(),obr={pob:L=>L.forEach(u=>{if(!u||O.has(u))return;const i=new Image;i.src=u;O.set(u,i)}),rozp:h=>{const L=[...h.matchAll(/ src="([^"]+)"/g)].map(m=>m[1]).filter(u=>/\.webp|^https?:/.test(u));obr.pob(L);L.forEach(u=>O.get(u).decode?.().catch(()=>{}))},czysc:()=>O.clear()};
return{MU,mu,obr,uzyj(c){if(!C)C=c},film,skrot,proba,wlasna,maMoja:()=>!!B.moja?.b,potrzebne:m=>[m.p].filter(Boolean),pobierz,zwolnij(n){delete B[n]},wczytaj,graj,glos,cisza,wznow:()=>ctx().resume?.(),stop(d=.15){G.forEach(h=>cisza(h,d));G=[]},ile:()=>G.length}})();
