// Wątek obok TV: z piosenki albo teledysku w internecie ściąga same potrzebne bajty i składa z nich krótki plik (patrz kawalki.js)
importScripts('wytnij.js?v=2');
const BL=262144,NAZWA='zq-kawalki',MAX=300e6,ZAPAS=150e6,DUZO=30e6,WOLNO=5000;
// źródło, które pyta serwer o dokładne kawałki pliku. Serwer bez obsługi kawałków = błąd, a TV gra wtedy jak dawniej
function zrodlo(adres){const M=new Map(),ab=new AbortController();let roz=0,ost=-9,ile=2,audio=false;const st={b:0,n:0};
  const wez=async(i,n)=>{const a=i*BL,e=Math.min(roz,a+n*BL)-1,r=await fetch(adres,{headers:{Range:`bytes=${a}-${e}`},signal:ab.signal});if(r.status!==206){ab.abort();throw new Error('kawalki '+r.status)}const t=performance.now(),u=new Uint8Array(await r.arrayBuffer());
    // wolne łącze: lepiej od razu puścić piosenkę prosto z adresu, niż czekać na cały kawałek
    if(audio&&u.length>2e5&&u.length*8/(performance.now()-t)<WOLNO){ab.abort();throw new Error('wolne łącze')}if(u.length!==e-a+1)throw new Error('krótki kawałek');st.b+=u.length;st.n++;for(let k=0;k*BL<u.length;k++)M.set(i+k,u.subarray(k*BL,(k+1)*BL))};
  return{adres,st,ab,M,rozmiar:()=>roz,wiecej:x=>{audio=x;ile=x?2:4},async getSize(){if(roz)return roz;const r=await fetch(adres,{method:'HEAD',signal:ab.signal}),n=+r.headers.get('content-length');if(!r.ok||!n)throw new Error('rozmiar '+r.status);return roz=n},
    async read(s,e){const A=Math.floor(s/BL),B=Math.floor((e-1)/BL);for(let i=A;i<=B;i++)if(!M.has(i)){let n=1;const max=Math.max(i===ost+1?ile:1,B-i+1);while(n<max&&(i+n)*BL<roz&&!M.has(i+n))n++;await wez(i,n);ost=i+n-1}
      const o=new Uint8Array(e-s);for(let i=A;i<=B;i++){const u=M.get(i),p=i*BL,f=Math.max(s,p),t=Math.min(e,p+u.length);o.set(u.subarray(f-p,t-p),f-s)}return o}}}
let Z=null;const koniec=()=>{Z?.ab.abort();Z=null},trwa=new Map();
const skl=()=>self.caches?caches.open(NAZWA).catch(()=>null):null;
async function zapisz(c,k,blob,o){try{const e=await navigator.storage?.estimate?.();if(e?.quota&&e.quota-e.usage-blob.size<ZAPAS)return;
  const K=await c.keys();let suma=blob.size;const R=[];for(const q of K){const r=await c.match(q),b=+r?.headers.get('x-b')||0;suma+=b;R.push([q,b])}
  for(const [q,b] of R){if(suma<=MAX)break;await c.delete(q);suma-=b}
  await c.put(k,new Response(blob,{headers:{'content-type':blob.type,'x-b':String(blob.size),'x-o':JSON.stringify(o)}}))}catch(x){console.warn('kawałki',x?.name)}}
onmessage=async e=>{const d=e.data;
  const {n,id,adres,K,T,audio,ost,cale}=d,t0=performance.now();trwa.set(n,1);const zyje=()=>trwa.has(n);
  try{const c=await skl(),k=location.origin+'/__kawalki/'+encodeURIComponent(id)+'/'+(cale?'cale':audio?'d':'f')+K.flat().map(x=>Math.round(x*100)).join('-'),r=c&&await c.match(k).catch(()=>null);
    if(r){const blob=await r.blob(),o=JSON.parse(r.headers.get('x-o')||'{}');if(blob.size&&o.T){postMessage({n,blob,...o,...(cale?{T}:{}),pam:1,b:0});return}}
    if(cale){const ab=new AbortController(),q=await fetch(adres,{signal:ab.signal});if(!q.ok||+q.headers.get('content-length')>DUZO){ab.abort();throw new Error('plik '+q.status)}const blob=await q.blob();if(!zyje())return;postMessage({n,blob,T,b:blob.size});if(c)await zapisz(c,k,blob,{T});return}
    if(!Z||Z.adres!==adres){koniec();Z=zrodlo(adres)}const z=Z,b0=z.st.b;z.wiecej(!!audio);
    await z.getSize();const w=await ZQ_TNIJ({getSize:z.getSize,read:z.read,maxCacheSize:2*2**20,prefetchProfile:'none'},K,()=>{},audio,dl=>{if(!audio&&z.rozmiar()/dl*K.reduce((a,[x,y])=>a+y-x,0)>DUZO)throw new Error('za duży kawałek')});
    if(!zyje())return;const o={T:T.map(w.czas),video:w.video,dl:w.dl};postMessage({n,blob:w.blob,...o,b:z.st.b-b0,ms:Math.round(performance.now()-t0)});
    if(ost)koniec();if(c)await zapisz(c,k,w.blob,o)}
  catch(x){if(zyje()){koniec();postMessage({n,err:String(x?.message||x).slice(0,120)})}}finally{trwa.delete(n);if(!trwa.size)postMessage({wolny:1})}};
