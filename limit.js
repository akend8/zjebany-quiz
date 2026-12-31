/* V1.213 licznik pobierania: ile zostało z darmowego limitu Supabase i kiedy się zeruje (tylko edytor) */
(()=>{
const LIM=5,DZIEN=15,KEY='zq-limit',CO=30*6e4,ORG='https://supabase.com/dashboard/org/_/usage';
const PROJ='https://supabase.com/dashboard/project/'+(String(window.ZQ_CONFIG?.url||'').match(/\/\/([a-z0-9]+)\./)?.[1]||'_')+'/sql/new';
const E=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return{}}},wr=o=>{S=o;try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
let S=rd();if(S.blad==='http'&&/not available yet/i.test(S.opis||''))S.blad='niema';let box=null,busy=null,sql='';
const wez=async()=>{if(!sql){const t=await (await fetch('limit.sql?v='+Date.now())).text();if(/zq_limit/.test(t))sql=t}return sql};
const $=s=>document.querySelector(s),MC=['stycznia','lutego','marca','kwietnia','maja','czerwca','lipca','sierpnia','września','października','listopada','grudnia'];
const okres=(t=new Date())=>{const y=t.getUTCFullYear(),m=t.getUTCMonth()-(t.getUTCDate()<DZIEN?1:0);return[new Date(Date.UTC(y,m,DZIEN)),new Date(Date.UTC(y,m+1,DZIEN))]};
const dt=d=>d.getUTCDate()+' '+MC[d.getUTCMonth()];
const gb=x=>x.toFixed(x<10?1:0).replace('.',','),ile=x=>x<1?Math.round(x*1000)+' MB':x.toFixed(2).replace('.',',')+' GB';
const rpc=async(n,a)=>{const sb=window.ZQ?.sb;if(!sb?.rpc)return{blad:'brak_funkcji'};
  try{const {data,error}=await sb.rpc(n,a||{});if(error)return{blad:error.code==='PGRST202'||/could not find the function/i.test(error.message||'')?'brak_funkcji':'siec',opis:error.message};return data}catch(e){return{blad:'siec',opis:e?.message}}};
const pam=v=>/cach/i.test(v)&&!/(un|non|not|no)[-_ ]?cach/i.test(v);
// katalog mówi, w jakich jednostkach i pod jakimi nazwami Supabase podaje pobieranie
async function katalog(){if(S.kat&&Date.now()-S.kat.t<30*864e5)return S.kat;const r=await rpc('zq_limit',{});const L=(r?.dane?.data||[]).filter(x=>/egress/i.test(x.id)&&x.attributes?.status!=='deprecated');
  if(!L.length)return{L:[{id:'egress'}],r};return{t:Date.now(),L:L.slice(0,4).map(x=>({id:x.id,div:x.attributes?.display_divisor||0}))}}
const naGB=(n,div)=>div?n/div:n>1e5?n/1e9:n;
async function licz(){const [od,do_]=okres(),K=await katalog();if(K.r?.blad&&K.r.blad!=='siec')return K.r;
  const R=await Promise.all(K.L.map(m=>rpc('zq_limit',{p_miernik:m.id,p_od:od.toISOString()})));const zle=R.find(r=>r?.blad||r?.status!==200);if(zle)return zle.blad?zle:{blad:/not available yet/i.test(zle.opis||'')?'niema':'http',status:zle.status,opis:zle.opis};
  let a=0,b=0,roz=false;const D={};
  R.forEach((r,i)=>{const m=K.L[i],A=r.dane?.data?.attributes||{},doda=(o,fn)=>{const V=o?.variants||[];if(pam(m.id)){roz=true;fn(o?.quantity||0,1)}else if(V.length)for(const v of V){const c=pam(v.variant);if(c)roz=true;fn(v.quantity||0,c)}else fn(o?.quantity||0,0)};
    doda(A.summary,(n,c)=>{c?a+=naGB(n,m.div):b+=naGB(n,m.div)});
    for(const x of A.buckets||[])doda(x,n=>{const k=String(x.start_at).slice(0,10);D[k]=(D[k]||0)+naGB(n,m.div)})});
  return{ok:1,t:Date.now(),od:+od,do:+do_,a,b,roz,dni:Object.entries(D).sort((x,y)=>x[0]<y[0]?-1:1),kat:K.t?K:null}}
function odswiez(){return busy||(busy=(async()=>{try{const r=await licz();if(r?.ok)wr(r);else if(r?.blad==='siec'&&S.ok)S.nie=r.opis||'brak sieci';else wr({blad:r?.blad||'siec',status:r?.status,opis:r?.opis,t:Date.now()})}finally{busy=null;chip();if(box)rys()}})())}
const stare=()=>!S.t||Date.now()-S.t>(S.ok?CO:S.blad==='niema'?864e5:36e5)||(S.ok&&Date.now()>=S.do);
const zost=()=>Math.max(0,LIM-Math.max(S.a,S.b));
function chip(){const e=$('#limit');if(!e)return;const B=$('#limitBar'),T=$('#limitTxt');e.classList.toggle('puste',!S.ok);
  if(!S.ok){T.textContent=S.blad==='niema'?'zużycie ↗':/^brak/.test(S.blad||'brak')?'ile zostało? Połącz':'licznik: sprawdź';B.style.width='0';e.title=S.blad==='niema'?'Otwiera stronę zużycia w Supabase':'Ile pobierania zostało w darmowym limicie Supabase';return}
  const u=Math.max(S.a,S.b),p=Math.min(100,u/LIM*100);T.textContent=u>=LIM?'limit wykorzystany':`zostało ${gb(zost())} z ${LIM} GB`;B.style.width=Math.max(p,1)+'%';B.style.background=p>90?'#ff4d6d':p>70?'#ffd23f':'#3ddc97';e.title=`Pobieranie z Supabase. Zeruje się ${dt(new Date(S.do))}. Kliknij, żeby zobaczyć więcej`}
const pas=(n,x,op)=>{const p=Math.min(100,x/LIM*100);return`<div class="limP"><div><b>${n}</b><span>${ile(x)} z ${LIM} GB</span></div><div class="ubar"><i style="width:${Math.max(p,1)}%;background:${p>90?'#ff4d6d':p>70?'#ffd23f':'#3ddc97'}"></i></div><small>${op}</small></div>`};
function wynik(){const u=Math.max(S.a,S.b),dni=Math.max(1,(S.t-S.od)/864e5),tempo=u/dni,na=tempo>0?(LIM-u)/tempo:1e9,kon=new Date(S.t+na*864e5),D=S.dni||[],dz=new Date().toISOString().slice(0,10),dzis=D.find(x=>x[0]===dz)?.[1],mx=D.reduce((m,x)=>x[1]>(m?.[1]??-1)?x:m,null),mxt=mx&&mx[1]>0?`${ile(mx[1])} (${dt(new Date(mx[0]+'T00:00Z'))})`:'';
  return`<h2>🌐 ${u>=LIM?'Limit wykorzystany':'Zostało '+ile(zost())}</h2><p>Licznik zeruje się ${dt(new Date(S.do))}.</p>
  ${S.roz?pas('Zdjęcia, piosenki i filmiki',S.a,'Rośnie, gdy TV gra i gdy przeglądasz edytor. Supabase nazywa to „Cached Egress”.')+pas('Reszta',S.b,'Pytania i pliki pobierane pierwszy raz.'):pas('Pobieranie razem',S.a+S.b,'Supabase nie podał osobno zdjęć i piosenek, więc to jest suma.')}
  <ul class="limI">${dzis!=null?`<li>Dziś: <b>${ile(dzis)}</b></li>`:''}${mxt?`<li>Najcięższy dzień: <b>${mxt}</b></li>`:''}<li>${u>=LIM?'Supabase najpierw wysyła maila i daje czas, a potem może zablokować pobieranie.':+kon>=S.do?'Przy takim tempie <b>starczy do końca</b>.':`Przy takim tempie starczy <b>do ${dt(kon)}</b>.`}</li></ul>
  <p class="limS">Stan z ${new Date(S.t).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}. Supabase podaje to z opóźnieniem.${S.nie?' Teraz nie udało się odświeżyć.':''}</p>
  <div class="foot"><button type="button" class="btn" data-lim="x">Zamknij</button><a class="btn" href="${ORG}" target="_blank" rel="noopener">Supabase ↗</a><button type="button" class="btn red" data-lim="odsw">↻ Odśwież</button></div>`}
const krok=(n,t)=>`<li><i>${n}</i><div>${t}</div></li>`;
function cz1(){return`<h2>🌐 Ile pobierania zostało</h2><p>Trzeba raz połączyć licznik z Supabase. Najlepiej na komputerze, to darmowe i nie rusza gry ani pytań.</p><div class="limC">Część 1 z 2</div><ol class="limK">
  ${krok(1,`Kliknij: <button type="button" class="btn" data-lim="kop">📋 Kopiuj tekst</button>`)}${krok(2,`Otwórz: <a class="btn" href="${PROJ}" target="_blank" rel="noopener">SQL Editor ↗</a>`)}${krok(3,'Wklej tam skopiowany tekst.')}${krok(4,'Kliknij <b>Run</b>. Na dole pokaże się „Gotowe!”.')}${krok(5,'Wróć tutaj i kliknij „Dalej”.')}</ol>
  <div class="limE" hidden></div><div class="foot"><button type="button" class="btn" data-lim="x">Nie teraz</button><button type="button" class="btn red" data-lim="dalej">Dalej</button></div>`}
function cz2(){return`<h2>🌐 Ile pobierania zostało</h2><p>Teraz klucz, który pozwala tylko czytać zużycie.</p><div class="limC">Część 2 z 2</div><ol class="limK">
  ${krok(1,`Otwórz: <a class="btn" href="https://supabase.com/dashboard/account/tokens" target="_blank" rel="noopener">Access Tokens ↗</a>`)}${krok(2,'Kliknij <b>Generate new token</b>.')}${krok(3,'Wpisz nazwę <b>Licznik</b>.')}${krok(4,'<b>Expires in</b>: wybierz jak najdłużej, najwyżej rok.')}${krok(5,'<b>Resource access</b>: wybierz <b>Organization</b>, a potem swoją.')}${krok(6,'<b>Permissions</b>: kliknij <b>Preset</b> i wybierz opcję bez dostępu (<b>No access</b>).')}${krok(7,'Rozwiń <b>Project</b>.')}${krok(8,'Przy <b>Usage analytics</b> ustaw <b>Read</b>.')}${krok(9,'Rozwiń <b>Account and organization</b>.')}${krok(10,'Przy <b>Organization settings</b> ustaw <b>Read</b>.')}${krok(11,'Kliknij <b>Review access</b>.')}${krok(12,'Kliknij <b>Create token</b>.')}
  ${krok(13,'Skopiuj klucz.')}${krok(14,'Wklej klucz tutaj:<input id="limK" type="text" style="-webkit-text-security:disc" placeholder="sbp_…" autocomplete="off" spellcheck="false">')}${krok(15,`Otwórz: <a class="btn" href="${ORG}" target="_blank" rel="noopener">stronę zużycia ↗</a>`)}${krok(16,'Skopiuj jej adres z góry przeglądarki.')}${krok(17,'Wklej adres tutaj:<input id="limO" type="text" placeholder="https://supabase.com/dashboard/org/…" autocomplete="off" spellcheck="false">')}${krok(18,'Kliknij „Połącz” na dole.')}</ol>
  <p class="limS">🔒 Klucza nikomu nie wysyłaj, mnie na czacie też nie. Zapisze się zaszyfrowany w Twojej bazie, a nie w przeglądarce.</p>
  <div class="limE" hidden></div><div class="foot"><button type="button" class="btn" data-lim="x">Nie teraz</button><button type="button" class="btn red" data-lim="polacz">Połącz</button></div>`}
const opisB=()=>S.blad==='http'?({401:'Supabase nie przyjął klucza. Mógł wygasnąć albo skopiował się niecały. Zrób nowy.',403:'Klucz nie ma zgody na czytanie zużycia. Zrób nowy i ustaw Read przy Organization settings i przy Usage analytics.',404:'Supabase nie zna tej organizacji. Sprawdź wklejony adres strony zużycia.',429:'Za dużo zapytań naraz. Spróbuj za kilka minut.'}[S.status]||`Supabase odpowiedział błędem ${S.status}.`):'Nie udało się połączyć z Supabase. Sprawdź internet i spróbuj jeszcze raz.';
function zly(){return`<h2>🌐 Licznik nie działa</h2><p>${E(opisB())}</p>${S.opis?`<p class="limS">Szczegóły: ${E(S.opis)}</p>`:''}<div class="foot"><button type="button" class="btn" data-lim="x">Zamknij</button><button type="button" class="btn" data-lim="nowy">Nowy klucz</button><button type="button" class="btn red" data-lim="odsw">↻ Jeszcze raz</button></div>`}
function niema(){return`<h2>🌐 Supabase jeszcze tego nie podaje</h2><p>Klucz jest dobry i zostaje zapisany. Supabase nie włączył jeszcze podawania zużycia. Licznik sprawdza to raz dziennie, gdy otwierasz edytor, i ruszy sam, jak to włączą.</p><p>Do tego czasu przycisk na górze edytora otwiera stronę zużycia. Patrz tam na „Cached Egress”.</p><div class="foot"><button type="button" class="btn" data-lim="x">Zamknij</button><a class="btn red" href="${ORG}" target="_blank" rel="noopener">Zobacz zużycie ↗</a></div>`}
function rys(w){const p=box.firstElementChild;p.innerHTML=w==='nowy'?cz2():S.ok?wynik():S.blad==='brak_klucza'?cz2():!S.blad||S.blad==='brak_funkcji'?cz1():S.blad==='niema'?niema():zly();p.scrollTop=0;if(p.querySelector('[data-lim=kop]'))wez().catch(()=>{})}
const err=t=>{const e=box?.querySelector('.limE');if(e){e.textContent=t;e.hidden=!t;if(t)e.scrollIntoView({block:'nearest'})}};
function okno(){if(box)return;box=document.createElement('div');box.className='ov';box.innerHTML='<div class="pk pack lim" role="dialog" aria-label="Ile pobierania zostało"></div>';const menu=$('#menu');if(menu)menu.hidden=true;document.body.append(box);rys();if(stare()||!S.ok)odswiezCicho();
  box.onclick=async e=>{if(e.target===box&&!box.querySelector('input'))return zam();const b=e.target.closest('[data-lim]');if(!b)return;const a=b.dataset.lim;
    if(a==='x')return zam();if(a==='nowy')return rys('nowy');
    if(a==='kop'){try{const t=await wez();if(!t)throw 0;await navigator.clipboard.writeText(t);b.textContent='✓ Skopiowane'}catch{err('Nie udało się skopiować. Spróbuj jeszcze raz.')}return}
    const t=b.textContent;b.disabled=true;b.textContent='Sprawdzam…';err('');
    if(a==='dalej'){const r=await rpc('zq_limit',{p_miernik:'egress'});if(r?.blad==='brak_funkcji')err('Supabase jeszcze tego nie ma. Sprawdź, czy po „Run” pokazało się „Gotowe!”, i kliknij „Dalej” jeszcze raz.');else if(r?.blad==='siec')err('Nie udało się połączyć. Spróbuj jeszcze raz.');else{if(r?.blad)wr({blad:'brak_klucza',t:Date.now()});else await odswiez();if(box)rys();chip();return}}
    else if(a==='polacz'){const k=box.querySelector('#limK'),o=box.querySelector('#limO'),org=(o.value.trim().match(/\/org\/([a-z0-9-]+)/i)||o.value.trim().match(/^([a-z0-9-]{3,64})$/i)||[])[1];
      if(!/^sbp_[A-Za-z0-9_]{20,}$/.test(k.value.trim()))err('Klucz zaczyna się od „sbp_”. Skopiuj go w całości.');else if(!org||org==='_')err('To nie jest adres strony zużycia. Ma mieć w środku „/org/” i nazwę.');
      else{const r=await rpc('zq_limit_ustaw',{p_klucz:k.value.trim(),p_org:org});if(r==='ok'){k.value='';wr({t:0});await odswiez();if(box)rys();return}
        err(r==='zly_klucz'?'Ten klucz wygląda na niepełny. Skopiuj go jeszcze raz.':r==='zly_link'?'Ten adres nie pasuje. Skopiuj go jeszcze raz.':r?.blad==='brak_funkcji'?'Najpierw zrób część 1.':'Nie udało się zapisać. Spróbuj jeszcze raz.')}}
    else if(a==='odsw'){await odswiez();return}
    b.disabled=false;b.textContent=t}}
// przy wpisywaniu klucza okno nie może się samo przerysować
const odswiezCicho=async()=>{const b=box;const bylo=S.blad;const r=await licz();if(box!==b||!b||b.querySelector('input'))return;if(r?.ok)wr(r);else if(!(r?.blad==='siec'&&S.ok))wr({blad:r?.blad||'siec',status:r?.status,opis:r?.opis,t:Date.now()});chip();if(S.ok||S.blad!==bylo&&(bylo||S.blad!=='brak_funkcji'))rys()};
function zam(){box?.remove();box=null}
addEventListener('keydown',e=>{if(e.key==='Escape'&&box&&!box.querySelector('input'))zam()});
const klik=()=>{if(S.blad==='niema'){const m=$('#menu');if(m)m.hidden=true;open(ORG,'_blank','noopener')}else okno()};
document.addEventListener('click',e=>{if(e.target.closest('#limit,#mLimit'))klik()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.id==='limit'){e.preventDefault();klik()}});
const start=()=>{chip();if(stare())odswiez()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.ok&&stare())odswiez()});
window.ZQlimit={start,okno,licz};
})();
