/* Miniaturki w edytorze. Lista pokazuje małe obrazki zamiast całych zdjęć. Małą wersję robi raz sama przeglądarka
   i ją zapamiętuje, więc duże zdjęcie pobiera się z serwera tylko za pierwszym razem. Gra i TV z tego nie korzystają. */
window.ZQmini=(()=>{
  const MAX=480,NAZ='zq-mini-1',M=new Map(),W=new Map(),Q=[];let box=null,leci=0;
  const nasze=id=>!!id&&!/^(sfx|narzedzia)\//.test(id),adres=id=>new URL('mini/'+encodeURIComponent(id),location.href).href;
  const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const pudlo=()=>box||(box=(window.caches?caches.open(NAZ):Promise.resolve(null)).catch(()=>null));
  async function maly(b){
    const z=await createImageBitmap(b),s=Math.min(1,MAX/Math.max(z.width,z.height));if(s===1&&b.size<6e4){z.close();return b}
    const c=document.createElement('canvas');c.width=Math.max(1,Math.round(z.width*s));c.height=Math.max(1,Math.round(z.height*s));
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(z,0,0,c.width,c.height);z.close();
    return new Promise((ok,no)=>c.toBlob(v=>v?ok(v):no(new Error('miniatura')),'image/webp',.82))}
  async function zapisz(id,b){const m=await maly(b);if(!M.has(id))M.set(id,URL.createObjectURL(m));const p=await pudlo();if(p)await p.put(adres(id),new Response(m,{headers:{'content-type':m.type||'image/webp'}})).catch(()=>{});return M.get(id)}
  // najwyżej sześć dużych zdjęć naraz
  const kolej=f=>new Promise((ok,no)=>{Q.push(()=>f().then(ok,no).finally(()=>{leci--;dalej()}));dalej()}),dalej=()=>{while(leci<6&&Q.length){leci++;Q.shift()()}};
  function daj(id){
    if(M.has(id))return Promise.resolve(M.get(id));if(W.has(id))return W.get(id);
    const p=(async()=>{const b=await pudlo(),r=b&&await b.match(adres(id)).catch(()=>null);if(r){M.set(id,URL.createObjectURL(await r.blob()));return M.get(id)}
      return kolej(async()=>{const r=await fetch(ZQ.imgUrl(id),{cache:'force-cache'});if(!r.ok)throw new Error(r.status);return zapisz(id,await r.blob())})})().finally(()=>W.delete(id));
    W.set(id,p);return p}
  // gdy miniatury nie da się zrobić, wchodzi zwykłe zdjęcie, tak jak dawniej
  const wstaw=im=>{const id=im.dataset.mi;daj(id).catch(()=>ZQ.imgUrl(id)).then(u=>{if(im.dataset.mi===id&&!im.getAttribute('src'))im.src=u})};
  const io=new IntersectionObserver(L=>{for(const x of L)if(x.isIntersecting){io.unobserve(x.target);wstaw(x.target)}},{rootMargin:'300px'});
  const szukaj=n=>{if(n.nodeType!==1)return;if(n.matches('img[data-mi]:not([src])'))io.observe(n);for(const i of n.querySelectorAll('img[data-mi]:not([src])'))io.observe(i)};
  new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)szukaj(n)}).observe(document.documentElement,{childList:true,subtree:true});
  // świeżo wgrane zdjęcie: miniatura powstaje od razu z pliku, bez pobierania
  const A=window.ZQ?.assets,up=A?.upload;if(up)A.upload=async function(b){const r=await up.apply(this,arguments);if(r?.id&&/^image\//.test(b?.type||''))zapisz(r.id,b).catch(()=>{});return r};
  return{html:(id,at='')=>!nasze(id)?`<img src="${e(id?ZQ.imgUrl(id):'')}" alt="" loading="lazy" ${at}>`:`<img data-mi="${e(id)}"${M.has(id)?` src="${M.get(id)}"`:''} alt="" ${at}>`,daj,nasze}
})();
