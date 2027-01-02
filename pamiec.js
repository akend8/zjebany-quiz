/* TV zapamiętuje pobraną muzykę w tle (Cache Storage), żeby przy następnej grze nie pobierać jej drugi raz z Supabase.
   Gdy przeglądarka na to nie pozwala albo brakuje miejsca, muzyka gra tak jak dawniej, prosto z adresu. */
window.ZQ_PAM=(()=>{
const NAZWA='zq-muzyka',MAX=400e6,ZAPAS=150e6;
let pob=0,skl=null,lista=[],naStart=null,wyl=false;const mam=new Map(),trwa=new Map(),url=new Map(),stop=new Map();
const klucz=id=>location.origin+'/__muzyka/'+encodeURIComponent(id),idZ=r=>decodeURIComponent(new URL(r.url).pathname.split('/').pop());
const czas=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
// gdy pamięć TV nie odpowiada, po 3 sekundach gramy bez niej
const otw=()=>skl||(skl=czas((async()=>{try{if(!window.caches)return null;const c=await caches.open(NAZWA);for(const k of await c.keys()){const r=await c.match(k);mam.set(idZ(k),+r?.headers.get('x-b')||0)}naStart=[...mam.keys()];navigator.storage?.persist?.().catch(()=>{});return c}catch(e){console.warn('pamięć muzyki',e?.name);return null}})(),3000));
const suma=()=>[...mam.values()].reduce((a,b)=>a+b,0);
async function miejsce(n){if(suma()+n>MAX)return false;try{const e=await navigator.storage?.estimate?.();if(e?.quota&&e.quota-e.usage-n<ZAPAS)return false}catch{}return true}
// lista utworów z pilota: to, czego już na niej nie ma, zwalnia miejsce na TV
async function ustaw(L){lista=[...L];const c=await otw();if(!c||!lista.length)return;for(const id of [...mam.keys()])if(!lista.includes(id)){mam.delete(id);try{await c.delete(klucz(id))}catch{}}}
const gotowy=id=>url.get(id)||'';
// adres gotowy do grania; równoległe prośby o ten sam utwór czekają na jedno pobranie
function wez(id,adres){if(url.has(id))return Promise.resolve(url.get(id));if(trwa.has(id))return trwa.get(id);
  const st=new AbortController();stop.set(id,st);
  const p=(async()=>{const c=await otw();let b=null;
    try{const r=c&&await czas(c.match(klucz(id)),3000);if(r)b=await czas(r.blob(),4000);if(b&&!b.size)b=null}catch{}
    if(!b){const f=await fetch(adres,{signal:st.signal});if(!f.ok)throw new Error('muzyka '+f.status);b=await f.blob();pob+=b.size;
      if(c&&await miejsce(b.size))try{await c.put(klucz(id),new Response(b,{headers:{'content-type':b.type||'audio/mpeg','x-b':String(b.size)}}));mam.set(id,b.size);const r=await c.match(klucz(id));if(r)b=await r.blob()}catch(e){console.warn('pamięć muzyki',e?.name)}}
    const a=URL.createObjectURL(b);url.set(id,a);for(const [k,v] of url){if(url.size<=3)break;if(k!==id&&k!==gra){url.delete(k);URL.revokeObjectURL(v)}}
    return a})().finally(()=>{trwa.delete(id);stop.delete(id)});
  trwa.set(id,p);return p}
let gra='';
// plik z pamięci nie chce grać: wyrzucam go i do końca wieczoru gram prosto z adresu
async function zly(id){wyl=true;mam.delete(id);const c=await otw();try{await c?.delete(klucz(id))}catch{}}
// wolne łącze: przerywam pobieranie całego pliku, bo muzyka gra już prosto z adresu
return{ustaw,gotowy,wez,zly,przerwij:id=>stop.get(id)?.abort(),gram:id=>{gra=id},get wyl(){return wyl},get pob(){return pob},info:()=>naStart&&lista.length?[lista.filter(id=>mam.has(id)).length,lista.length,naStart.filter(id=>lista.includes(id)).length,Math.round(suma()/1e6)]:null}})();
