/* V1.224 miejsce na pliki: prawdziwa liczba z Supabase (lista plików w magazynie), a nie suma z samych pytań (tylko edytor) */
(()=>{
const LIM=1000,KEY='zq-pliki',CO=6*36e5,MB=1048576,B='images';
const PROJ='https://supabase.com/dashboard/project/'+(String(window.ZQ_CONFIG?.url||'').match(/\/\/([a-z0-9]+)\./)?.[1]||'_')+'/sql/new';
const $=s=>document.querySelector(s),rd=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return{}}},wr=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// S.F: rozmiary plików, S.ok: lista przyszła z Supabase (są w niej też pliki, których nie ma już żadne pytanie)
let S=rd(),D={},txt='',box=null,busy=null,sql='';S.F||(S.F={});
const PL=/"([a-z0-9]{6,24}\.(?:jpe?g|png|webp|gif|mp3|m4a|aac|wav|ogg|opus|flac|webm|weba|mp4|mov|m4v|mpeg|xwav|[a-z0-9]{2,5}))"/g;
const ids=()=>new Set([...txt.matchAll(PL)].map(m=>m[1]));
const mb=b=>{const x=b/MB;return(x<10&&x>.05?x.toFixed(1).replace('.',','):Math.round(x))+' MB'};
const suma=L=>L.reduce((a,id)=>a+(S.F[id]||0),0);
async function lista(){const st=window.ZQ?.sb?.storage;if(!st)return null;const F={};let n=0;
  for(let i=0;i<50;i++){const {data,error}=await st.from(B).list('',{limit:1000,offset:n,sortBy:{column:'name',order:'asc'}});if(error)throw error;if(!data?.length)break;n+=data.length;for(const f of data)if(f.id)F[f.name]=+f.metadata?.size||0}
  return n?F:null}
// pliki, o których lista jeszcze nie wie (świeżo wgrane albo brak połączenia), sprawdzam po jednym
async function brakuje(){const T=[...ids()].filter(id=>!(id in S.F));for(let i=0;i<T.length;i+=6)await Promise.all(T.slice(i,i+6).map(async id=>{try{const r=await fetch(ZQ.imgUrl(id),{method:'HEAD',cache:'no-store'}),n=+r.headers.get('content-length');if(r.ok&&n)S.F[id]=n}catch{}}))}
function licz(sila){return busy||(busy=(async()=>{try{if(sila||!S.ok||Date.now()-S.t>CO){try{const F=await lista();if(F){S.F=F;S.ok=1;S.t=Date.now();S.nie=0}else if(S.ok&&sila)S.nie=1}catch(e){if(S.ok)S.nie=1;console.warn('miejsce',e?.message)}}await brakuje();wr()}finally{busy=null;chip()}})())}
function dane(){const U=ids(),A=S.ok?Object.keys(S.F):[...U].filter(id=>id in S.F),m=D.settings?.find(x=>x.id==='music')||{},T=new Set([...(m.list||[]).map(x=>x?.id),m.wheel?.id,m.trap?.id,m.id].filter(Boolean)),img=id=>/\.(jpe?g|png|webp|gif)$/.test(id),uz=A.filter(id=>U.has(id));
  return{all:suma(A),nie:A.filter(id=>!U.has(id)),tlo:uz.filter(id=>T.has(id)&&!img(id)),pio:uz.filter(id=>!T.has(id)&&!img(id)),zdj:uz.filter(img)}}
function chip(){const t=$('#usageTxt');if(!t)return;const a=dane().all,p=Math.min(100,a/MB/LIM*100),b=$('#usageBar');t.textContent=S.ok?`zajęte ${Math.round(a/MB)} z ${LIM} MB`:`ponad ${mb(a)}, kliknij`;b.style.width=Math.max(p,1)+'%';b.style.background=p>90?'#ff4d6d':p>70?'#ffd23f':'#3ddc97';$('#usage').title=S.ok?'Miejsce na pliki w Supabase. Kliknij, żeby zobaczyć, co ile zajmuje':'To tylko pliki z pytań. Kliknij, żeby połączyć z Supabase i widzieć całość'}
const wiersz=(n,L,op='')=>`<div class="limP"><div><b>${n}</b><span>${mb(suma(L))}</span></div><div class="ubar"><i style="width:${Math.max(1,suma(L)/MB/LIM*100)}%;background:${op?'#ffd23f':'#3ddc97'}"></i></div><small>${op||(L.length===1?'1 plik':'plików: '+L.length)}</small></div>`;
function wynik(){const d=dane(),w=LIM-d.all/MB;return`<h2>💾 ${w>0?'Wolne '+Math.round(w)+' MB':'Miejsce się skończyło'}</h2><p>Zajęte ${Math.round(d.all/MB)} z ${LIM} MB. Liczba prosto z Supabase.</p>
  ${wiersz('Piosenki i teledyski w pytaniach',d.pio)}${wiersz('Muzyka w tle',d.tlo)}${wiersz('Zdjęcia',d.zdj)}${d.nie.length?wiersz('Nieużywane',d.nie,`Plików: ${d.nie.length}. Zostały po usuniętych albo podmienionych pytaniach.`):''}
  <p class="limS">Stan z ${new Date(S.t).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}.${S.nie?' Teraz nie udało się odświeżyć.':''}</p>
  <div class="foot"><button type="button" class="btn" data-mj="x">Zamknij</button><button type="button" class="btn red" data-mj="odsw">↻ Odśwież</button></div>`}
const krok=(n,t)=>`<li><i>${n}</i><div>${t}</div></li>`;
function kroki(){return`<h2>💾 Miejsce na pliki</h2><p>Teraz edytor widzi tylko pliki z pytań, a w Supabase leżą też stare. Żeby pokazywał całość, połącz go raz.</p><ol class="limK">
  ${krok(1,'Kliknij: <button type="button" class="btn" data-mj="kop">📋 Kopiuj tekst</button>')}${krok(2,`Otwórz: <a class="btn" href="${PROJ}" target="_blank" rel="noopener">SQL Editor ↗</a>`)}${krok(3,'Wklej tam skopiowany tekst.')}${krok(4,'Kliknij <b>Run</b>. Na dole pokaże się „Gotowe!”.')}${krok(5,'Wróć tutaj i kliknij „Sprawdź”.')}</ol>
  <p class="limS">To darmowe. Niczego nie kasuje i nie zmienia w pytaniach.</p><div class="limE" hidden></div><div class="foot"><button type="button" class="btn" data-mj="x">Nie teraz</button><button type="button" class="btn red" data-mj="spr">Sprawdź</button></div>`}
const wez=async()=>{if(!sql){const t=await (await fetch('miejsce.sql?v='+Date.now())).text();if(/zalogowany widzi/.test(t))sql=t}return sql};
const rys=()=>{const p=box?.firstElementChild;if(!p)return;p.innerHTML=S.ok?wynik():kroki();if(!S.ok)wez().catch(()=>{})};
const err=t=>{const e=box?.querySelector('.limE');if(e){e.textContent=t;e.hidden=!t}};
function zam(){box?.remove();box=null}
function okno(){if(box)return;box=document.createElement('div');box.className='ov';box.innerHTML='<div class="pk pack lim" role="dialog" aria-label="Miejsce na pliki"></div>';const m=$('#menu');if(m)m.hidden=true;document.body.append(box);rys();
  if(!S.ok||Date.now()-S.t>6e4)licz(1).then(()=>{if(box&&S.ok)rys()});
  box.onclick=async e=>{if(e.target===box)return zam();const b=e.target.closest('[data-mj]');if(!b)return;const a=b.dataset.mj;if(a==='x')return zam();
    if(a==='kop'){try{const t=await wez();if(!t)throw 0;await navigator.clipboard.writeText(t);b.textContent='✓ Skopiowane'}catch{err('Nie udało się skopiować. Spróbuj jeszcze raz.')}return}
    const t=b.textContent;b.disabled=true;b.textContent='Sprawdzam…';err('');await busy;await licz(1);if(!box)return;if(S.ok)return rys();b.disabled=false;b.textContent=t;err('Supabase jeszcze nie pokazuje plików. Sprawdź, czy po „Run” pokazało się „Gotowe!”, i kliknij jeszcze raz.')}}
addEventListener('keydown',e=>{if(e.key==='Escape')zam()});
document.addEventListener('click',e=>{if(e.target.closest('#usage,#mMiejsce'))okno()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.id==='usage'){e.preventDefault();okno()}});
// pytania, kategorie i ustawienia mam już w pamięci edytora, więc to nic nie pobiera
let tm=null;const J={};
window.ZQmiejsce={start(db){for(const c of ['questions','categories','settings'])db.collection(c).onSnapshot(s=>{D[c]=s.docs.map(d=>({id:d.id,...d.data()}));J[c]=JSON.stringify(D[c]);if(Object.keys(J).length<3)return;clearTimeout(tm);tm=setTimeout(()=>{txt=J.questions+J.categories+J.settings;licz()},1200)})},okno,licz,dane};
})();
