/* Warstwa danych: Supabase udające prosty magazyn dokumentów (kolekcja/dokument). */
{
const cfg=window.ZQ_CONFIG||{};
const ok=cfg.url&&!/WSTAW/.test(cfg.url);
const sb=ok?window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,autoRefreshToken:true}}):null;
window.ZQ_SB=sb;
const BUCKET='images';
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('');
const listeners={};
const cache={};
async function load(coll){
  // baza oddaje najwyżej 1000 wierszy na jedno zapytanie, więc dobieramy kolejne porcje, aż będą wszystkie
  const all=new Map();let from=0,total=null,n;
  do{
    const {data,error,count}=await sb.from('docs').select('id,data',from?undefined:{count:'exact'}).eq('coll',coll).order('id').range(from,from+999);
    if(error)throw error;
    for(const r of data)all.set(r.id,r);
    n=data.length;from+=n;total??=count;
  }while(n&&(total==null||from<total));
  cache[coll]=[...all.values()].map(r=>({id:r.id,data:r.data})).sort((a,b)=>(a.data.createdAt||0)-(b.data.createdAt||0));
  emit(coll);
}
function emit(coll){
  const docs=(cache[coll]||[]).map(r=>({id:r.id,exists:true,data:()=>r.data}));
  for(const fn of listeners[coll]||[])try{fn({docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false,hasPendingWrites:false}})}catch(e){console.error(e)}
}
function local(coll,id,data){
  const L=cache[coll]||(cache[coll]=[]);const i=L.findIndex(r=>r.id===id);
  if(data===null){if(i>=0)L.splice(i,1)}else if(i>=0)L[i]={id,data};else L.push({id,data});
  L.sort((a,b)=>(a.data.createdAt||0)-(b.data.createdAt||0));emit(coll);
}
function docRef(coll,id){
  return{id,path:coll+'/'+id,
    async set(data){const {error}=await sb.from('docs').upsert({coll,id,data,updated_at:new Date().toISOString()});if(error)throw error;local(coll,id,JSON.parse(JSON.stringify(data)))},
    async delete(){const {error}=await sb.from('docs').delete().eq('coll',coll).eq('id',id);if(error)throw error;local(coll,id,null)},
    async get(){const {data,error}=await sb.from('docs').select('data').eq('coll',coll).eq('id',id).maybeSingle();if(error)throw error;return{id,exists:!!data,data:()=>data?.data}}
  };
}
const db={
  collection(coll){const q={orderBy(){return q},limit(){return q},doc:(id)=>docRef(coll,id||rid()),
    onSnapshot(fn,err){(listeners[coll]||(listeners[coll]=[])).push(fn);if(cache[coll])setTimeout(()=>emit(coll),0);else load(coll).catch(e=>err?err(e):console.error(e));return()=>{listeners[coll]=listeners[coll].filter(f=>f!==fn)}}};return q},
  doc(path){const [c,id]=path.split('/');return docRef(c,id)},
  // wiele wierszy jednym zapytaniem: wchodzą wszystkie albo żaden, a ekran odświeża się raz
  async many(rows){const {error}=await sb.from('docs').upsert(rows.map(r=>({...r,updated_at:new Date().toISOString()})));if(error)throw error;
    for(const c of new Set(rows.map(r=>r.coll))){const L=cache[c];if(!L)continue;for(const r of rows)if(r.coll===c){const i=L.findIndex(x=>x.id===r.id),o={id:r.id,data:JSON.parse(JSON.stringify(r.data))};if(i>=0)L[i]=o;else L.push(o)}
      L.sort((a,b)=>(a.data.createdAt||0)-(b.data.createdAt||0));emit(c)}}
};
const assets={
  async upload(blob){const fx=String(blob.name||'').split('.').pop().toLowerCase(),MT={mp3:'audio/mpeg',m4a:'audio/mp4',aac:'audio/aac',wav:'audio/wav',ogg:'audio/ogg',oga:'audio/ogg',opus:'audio/ogg',flac:'audio/flac',weba:'audio/webm',mp4:'video/mp4',mov:'video/quicktime',webm:'video/webm',m4v:'video/mp4'};if(!blob.type&&MT[fx])blob=new Blob([blob],{type:MT[fx]});const t=blob.type||'',ext=/audio/.test(t)?((t.split('/')[1]||'mp3').replace('mpeg','mp3').replace('x-m4a','m4a').replace('mp4','m4a').replace(/[^a-z0-9]/g,'')||'mp3'):/video/.test(t)?((t.split('/')[1]||'mp4').replace('quicktime','mov').replace(/[^a-z0-9]/g,'')||'mp4'):'jpg';const path=rid()+'.'+ext;const {error}=await sb.storage.from(BUCKET).upload(path,blob,{contentType:blob.type||'image/jpeg',cacheControl:'31536000'});if(error)throw error;return{id:path,url:imgUrl(path)}}
};
function imgUrl(id){if(!id)return'';if(/^(sfx|narzedzia)\//.test(id))return new URL(id,location.href).href;if(!sb)return'';return sb.storage.from(BUCKET).getPublicUrl(id).data.publicUrl}
window.ZQ={db,assets,imgUrl,sb,configured:ok};

/* logowanie (tylko edytor i pilot) */
window.ZQ.requireLogin=function(){
  return new Promise(async resolve=>{
    if(!sb){const d=document.createElement('div');d.className='login';d.innerHTML='<div class="lbox"><h2>Brak konfiguracji</h2><p>Uzupełnij config.js (adres i klucz Supabase).</p></div>';document.body.append(d);return}
    const {data}=await sb.auth.getSession();
    if(data.session)return resolve(data.session);
    const d=document.createElement('div');d.className='login';
    d.innerHTML=`<form class="lbox"><h2>Mocny Wieczór</h2><p>Zaloguj się, żeby edytować pytania i prowadzić grę. Telewizor nie potrzebuje logowania.</p>
      <label for="lEmail">E-mail</label><input id="lEmail" type="email" autocomplete="email" required>
      <label for="lPass">Hasło</label><input id="lPass" type="password" autocomplete="current-password" required minlength="6">
      <p class="lerr" id="lErr"></p>
      <div class="row"><button type="button" id="lNew">Załóż konto</button><button type="submit" class="save">Zaloguj</button></div></form>`;
    document.body.append(d);
    const err=t=>d.querySelector('#lErr').textContent=t;
    const go=async(signup)=>{
      const email=d.querySelector('#lEmail').value.trim(),password=d.querySelector('#lPass').value;
      if(!email||password.length<6)return err('Wpisz e-mail i hasło (min. 6 znaków).');
      err('Chwila…');
      const r=signup?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});
      if(r.error)return err(r.error.message==='Invalid login credentials'?'Zły e-mail albo hasło.':r.error.message);
      if(!r.data.session)return err('Konto założone, ale trzeba je potwierdzić. Wyłącz „Confirm email” w Supabase i zaloguj się.');
      d.remove();resolve(r.data.session);
    };
    d.querySelector('form').onsubmit=e=>{e.preventDefault();go(false)};
    d.querySelector('#lNew').onclick=()=>go(true);
  });
};
}
/* Ikonka i kolor quizu, żeby dało się je odróżnić. Wybrana ręcznie (z.ico) wygrywa. Bez wyboru: najpierw pasująca do nazwy,
   potem zwykła dla rodzaju (🔞 / 👨‍👩‍👧), a gdy już zajęta, pierwsza wolna z listy, więc dwa quizy nigdy nie mają tej samej. */
window.ZQquiz=(()=>{
  const COL=['#ff5d6c','#3ddc97','#5aa9ff','#ffd23f','#c98bff','#ff9f43','#2dd4e8','#ff8ad1'];
  const NAZ=[[/wigili|święt|swiet|mikołaj|mikolaj|choink/i,'🎄'],[/sylwest|nowy rok/i,'🎆'],[/urodzin|imienin/i,'🎂'],[/kawaler/i,'🤵'],[/panie[nń]sk/i,'👰'],[/wesel|ślub|slub|rocznic/i,'💍'],[/hallo?ween/i,'🎃'],[/firm|prac[aęyo]|biur/i,'💼'],[/babci|dziad/i,'👵'],[/grill|działk|dzialk/i,'🍖'],[/dzieci|dzieciak/i,'🧸'],[/wakac|urlop|morz/i,'🏖️']];
  const POOL={zjeb:['🍻','😈','🔥','🤘','💣','🎉'],family:['🎉','🏠','🎁','🍰','🎈','⭐']};
  const PICK=['🔞','👨‍👩‍👧','🎄','🎆','🎂','🎉','🍻','🥃','🍕','🍖','🔥','💣','😈','🤡','💩','💀','👑','🦁','🐷','🦄','🤵','👰','💍','👵','👶','🧸','🏠','💼','🎓','🏖️','⚽','🏆','🎮','🎤','🎸','🎬','🚗','❤️','⭐','🎃'];
  const base=z=>z.style==='family'?'👨‍👩‍👧':'🔞';
  const all=L=>{const used=new Set(L.map(z=>z.ico).filter(Boolean)),M={},take=(z,i)=>{if(M[z.id]||!i||used.has(i))return;used.add(i);M[z.id]=i};
    for(const z of L)if(z.ico)M[z.id]=z.ico;
    for(const z of L)take(z,NAZ.find(([r])=>r.test(z.name||''))?.[1]);
    for(const z of L)take(z,base(z));
    for(const z of L)for(const i of [...POOL[z.style==='family'?'family':'zjeb'],...PICK])take(z,i);
    return M};
  return {ico:(z,L)=>all(L)[z.id]||base(z),col:(z,L)=>COL[Math.max(0,L.findIndex(x=>x.id===z.id))%COL.length],PICK};
})();
