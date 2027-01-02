/* Piosenki i teledyski na TV: zamiast całego pliku TV ściąga sam fragment do zgadywania (F) i to, co leci po odpowiedzi (A).
   Sama piosenka (mp3) jest mała i kosztowna w krojeniu, więc pobiera się raz w całości i służy do obu.
   Robi to osobny wątek (kawalki-w.js), a gotowe kawałki zostają w pamięci TV na następne gry.
   Gdy się nie uda, TV gra prosto z adresu, tak jak dawniej. */
window.ZQ_KAW=(()=>{
const SEK=45,CZEKA=7000;
let w=null,nieme=0,zle=0,akt=null,nr=0;const cz=new Map(),L=[0,0,0]; // gotowe, w tym z pamięci, bajty
const sygn=q=>[q.id,q.audioId,q.preAV,q.audioStart,q.audioAnsStart,q.preAVs,q.cytEnd,q.lyr].join('|');
const wszystkie=m=>{for(const x of cz.values())x.nie(new Error(m));cz.clear()};
// wątek bez pracy od razu się zamyka i oddaje pamięć (TV ma jej mało)
const zamknij=()=>{w?.terminate();w=null};
function watek(){if(w)return w;w=new Worker('kawalki-w.js?v=1.225');w.onerror=e=>{zle=9;wszystkie('wątek '+(e.message||''))};
  w.onmessage=({data:d})=>{if(d.wolny){if(!cz.size)zamknij();return}const x=cz.get(d.n);if(!x)return;cz.delete(d.n);if(d.err){x.nie(new Error(d.err));return}L[0]++;if(d.pam)L[1]++;L[2]+=d.b||0;x.ok({u:URL.createObjectURL(d.blob),t:d.T[d.T.length-1],T:d.T,video:d.video,dl:d.dl})};return w}
const pyt=(a,o)=>new Promise((ok,nie)=>{const n=++nr;a.n=n;cz.set(n,{ok,nie});watek().postMessage({...o,n})});
const stop=a=>{if(a?.n&&cz.has(a.n)){cz.delete(a.n);zamknij()}};
function zwolnij(a){if(!a)return;stop(a);a.bl=true;for(const x of [a.F,a.A])if(x)URL.revokeObjectURL(x.u)}
function przyg(q,img){if(!q?.audioId||zle>1||nieme>1||!window.Worker)return null;const k=sygn(q);if(akt?.k===k)return akt;zwolnij(akt);
  const a=akt={k,q:q.id,F:null,A:null,bl:false,n:0},s=+q.audioStart||0,cyt=q.lyr&&q.cytEnd>s+.4?+q.cytEnd:0,vid=q.preAV,aid=vid||q.audioId,N=vid?+q.preAVs||cyt||0:+q.audioAnsStart||cyt||s;
  const blad=e=>{if(akt===a&&!a.bl){a.bl=true;if(!/wolne łącze|za wolno/.test(e?.message))zle++;stop(a);console.warn('kawałki:',e?.message)}throw e};
  try{
    const film=vid===q.audioId,cala=T=>pyt(a,{id:q.audioId,adres:img(q.audioId),K:[],T,cale:true});
    a.gotF=q.audioRev?Promise.resolve(null):Promise.race([film?pyt(a,{id:q.audioId,adres:img(q.audioId),K:[[s,Math.max(s+5.7,cyt+.6)]],T:[s],audio:true}):cala([s]),new Promise((_,r)=>setTimeout(()=>r(new Error('za wolno')),CZEKA))]).then(x=>a.bl?null:a.F=x).catch(blad);
    a.gotA=a.gotF.then(()=>{if(a.bl||akt!==a)throw new Error('nieaktualne');const T=cyt?[s,cyt,N]:[N];if(!vid)return a.F?{...a.F,T,t:N}:cala(T);return pyt(a,{id:aid,adres:img(aid),K:[...(cyt?[[s,cyt+.6]]:[]),[N,N+SEK]],T,audio:false,ost:true})}).then(x=>{if(a.bl)return null;zle=0;return a.A=x}).catch(blad);
    a.gotF.catch(()=>{});a.gotA.catch(()=>{});return a}
  catch(e){a.bl=true;zle=9;return null}}
// kawałki dla pytania, które jest na ekranie (albo nic, gdy gra leci prosto z adresu)
const dla=q=>akt&&!akt.bl&&q&&akt.q===q.id?akt:null;
// po odpowiedzi nie ma na co czekać: albo kawałek już jest, albo teledysk leci prosto z adresu
function odp(q){const a=dla(q);if(!a)return null;if(a.A)return a.A;stop(a);a.bl=true;return null}
// fragment ma zagrać teraz, a jeszcze go nie ma: nie blokuję łącza, piosenka leci prosto z adresu
const teraz=q=>{const a=dla(q);if(a&&!a.F){stop(a);a.bl=true}};
// TV nie umie zagrać kawałka: to pytanie leci z adresu, a po drugim takim razie wszystkie następne
const zly=q=>{const a=dla(q);nieme++;if(a){stop(a);a.bl=true}};
return{przyg,dla,odp,teraz,zly,info:()=>nr?[zle>1||nieme>1?0:1,L[0],L[1],Math.round(L[2]/1e6)]:null}})();
