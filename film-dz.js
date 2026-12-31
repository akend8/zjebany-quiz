// Muzyka do zwiastuna i skrótu: pliki z film/, grane co do ułamka sekundy przez Web Audio
window.ZQ_DZ=(()=>{let C=null,G=[];const B={};
const ctx=()=>C||(C=new (window.AudioContext||window.webkitAudioContext)());
const wczytaj=L=>Promise.all(L.map(n=>B[n]||(B[n]=fetch(`film/${n}.mp3?v=1`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(a=>ctx().decodeAudioData(a)).then(b=>B[n].b=b).catch(()=>{delete B[n]}))));
// graj(nazwa,{gl głośność, od sekundy pliku, za ile sekund}); brak pliku = cisza, film leci dalej
const graj=(n,{gl=1,od=0,za=0}={})=>{const b=B[n]?.b;if(!b)return null;const c=ctx();c.resume?.();const s=c.createBufferSource(),g=c.createGain();s.buffer=b;g.gain.value=gl;s.connect(g).connect(c.destination);s.start(c.currentTime+za,od);const h={s,g,gl};G.push(h);s.onended=()=>{G=G.filter(x=>x!==h)};return h};
const glos=(h,v,d=.25)=>{if(!h)return;const p=h.g.gain,t=ctx().currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(v,t+d)};
const cisza=(h,d=.2)=>{if(!h)return;glos(h,0,d);try{h.s.stop(ctx().currentTime+d+.05)}catch{}};
return{wczytaj,graj,glos,cisza,wznow:()=>ctx().resume?.(),stop(){G.forEach(h=>cisza(h,.15));G=[]},ile:()=>G.length,
 ZW:['zw-muzyka','zw-koniec','zw-bum'],SK:['sk-pianino','sk-traba','sk-badum','sk-korona','sk-werble']}})();
