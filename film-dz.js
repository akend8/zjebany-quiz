// Muzyka do zwiastuna i skrótu: pliki z film/, grane co do ułamka sekundy przez Web Audio
// MU: wybór muzyki. w = ile ms trwa cichy wstęp w pliku, t = uderzenie w ms, b = ile uderzeń trwa ujęcie z 1, 2, 3 albo 4 osobami; plik, plik na sam koniec
window.ZQ_DZ=(()=>{let C=null,G=[];const B={};
const ctx=()=>C||(C=new (window.AudioContext||window.webkitAudioContext)());
const wczytaj=L=>Promise.all(L.map(n=>B[n]||(B[n]=fetch(`film/${n}.mp3?v=1`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(a=>ctx().decodeAudioData(a)).then(b=>B[n].b=b).catch(()=>{delete B[n]}))));
// graj(nazwa,{gl głośność, od sekundy pliku, za ile sekund}); brak pliku = cisza, film leci dalej
const graj=(n,{gl=1,od=0,za=0}={})=>{const b=B[n]?.b;if(!b)return null;const c=ctx();c.resume?.();const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=gl;s.connect(g).connect(c.destination);s.start(c.currentTime+za,od);const h={s,g,gl};G.push(h);s.onended=()=>{G=G.filter(x=>x!==h)};return h};
const glos=(h,v,d=.25)=>{if(!h)return;const p=h.g.gain,t=ctx().currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+d)};
const cisza=(h,d=.2)=>{if(!h)return;glos(h,0,d);try{h.s.stop(ctx().currentTime+d+.05)}catch{}};
const MU=[
 {id:'akcja',n:'Akcja',p:'mu-akcja',k:'mu-akcja-k',w:12800,t:400,b:[8,10,12,14]},
 {id:'rock',n:'Rock',p:'mu-rock',k:'mu-rock-k',w:12857,t:428.6,b:[8,10,12,14]},
 {id:'latino',n:'Latino',p:'mu-latino',k:'mu-latino-k',w:13070,t:466.9,b:[8,9,10,12]},
 {id:'lunapark',n:'Lunapark',p:'mu-lunapark',k:'mu-lunapark-k',w:13242,t:827.6,b:[4,5,6,7]},
 {id:'klub',n:'Klub',p:'mu-klub',k:'mu-klub-k',w:13152,t:411,b:[8,10,12,14]},
 {id:'orkiestra',n:'Orkiestra',p:'zw-muzyka',k:'zw-koniec',w:13000,t:776,b:[4,5,6,7],za:4.12,od:8.88},
 {id:'pianino',n:'Stare pianino',p:'sk-pianino',skr:1},
 {id:'moja',n:'Moja piosenka',w:13000,t:3200,b:[1,1.25,1.5,1.75],od:0}],
 WSP=['zw-bum','sk-traba','sk-badum','sk-korona','sk-werble'],mu=id=>MU.find(m=>m.id===id)||MU[0];
// muzyka od pierwszej planszy; własna piosenka gra najpierw stłumiona i otwiera się, gdy wchodzą gracze
const film=m=>{if(m.id!=='moja')return graj(m.p,{gl:.95,za:m.za||0});const b=B.moja?.b;if(!b)return null;const w=m.w/1000,s0=m.od-w,h=graj('moja',{gl:.4,od:Math.max(0,s0),za:Math.max(0,-s0)});const c=ctx(),f=c.createBiquadFilter(),t=c.currentTime;f.type='lowpass';f.frequency.setValueAtTime(320,t);f.frequency.setValueAtTime(320,t+w*.6);f.frequency.exponentialRampToValueAtTime(1500,t+w-.25);f.frequency.setValueAtTime(20000,t+w);h.s.disconnect();h.s.connect(f).connect(h.g);const p=h.g.gain;p.setValueAtTime(.4,t+w-.25);p.linearRampToValueAtTime(.02,t+w-.02);p.setValueAtTime(.9,t+w);return h};
// koniec zwiastuna od chwili T: korona (uderzenie po 0,5 s), hasło, werble i wejście tytułu
const finisz=(m,at,T,mz)=>{at(T,()=>cisza(mz(),.18));if(m.id==='orkiestra'){at(T,()=>graj('zw-koniec'));at(T+11e3,()=>graj('zw-bum',{gl:.7}));return}
 at(T+500,()=>graj('zw-bum'));at(T+2500,()=>graj('zw-bum',{gl:.8}));at(T+4e3,()=>graj('sk-werble',{od:1,gl:.9}));at(T+5800,()=>{graj('zw-bum',{gl:.8});const h=m.k?graj(m.k,{gl:.95}):graj('moja',{gl:.9,od:m.od});if(!m.k&&h)at(7e3,()=>cisza(h,3))})};
// skrót: od razu mocna część
const skrot=m=>m.id==='moja'?graj('moja',{gl:.75,od:m.od}):graj(m.p,{gl:m.skr?.8:.7,od:m.skr?0:m.od||m.w/1000});
// kilka sekund na próbę
let pr=null;const proba=m=>{cisza(pr,.1);pr=skrot(m);const h=pr;if(h)setTimeout(()=>cisza(h,1.5),1e4);return h};
const wlasna=a=>{delete B.moja;const o=B.moja={};return ctx().decodeAudioData(a).then(b=>{o.b=b;return b.duration}).catch(()=>{delete B.moja;return 0})};
return{MU,mu,WSP,film,finisz,skrot,proba,wlasna,maMoja:()=>!!B.moja?.b,potrzebne:m=>[...WSP,m.p,m.k].filter(Boolean),wczytaj,graj,glos,cisza,wznow:()=>ctx().resume?.(),stop(){G.forEach(h=>cisza(h,.15));G=[]},ile:()=>G.length}})();
