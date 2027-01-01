/* V1.224 miejsce na pliki: prawdziwa liczba z Supabase (lista plików w magazynie), a nie suma z samych pytań (tylko edytor)
   V1.226 sprzątanie nieużywanych plików i szacunek, ile jedna gra pobierze z limitu */
(()=>{
const LIM=1000,KEY='zq-pliki',CO=6*36e5,MB=1048576,B='images';
const PROJ='https://supabase.com/dashboard/project/'+(String(window.ZQ_CONFIG?.url||'').match(/\/\/([a-z0-9]+)\./)?.[1]||'_')+'/sql/new';
const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),rd=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return{}}},wr=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// S.F: rozmiary plików, S.ok: lista przyszła z Supabase (są w niej też pliki, których nie ma już żadne pytanie)
let S=rd(),D={},txt='',box=null,busy=null,sql='',T0={};S.F||(S.F={}); // T0: kiedy plik został wgrany
const PL=/"([a-z0-9]{6,24}\.(?:jpe?g|png|webp|gif|mp3|m4a|aac|wav|ogg|opus|flac|webm|weba|mp4|mov|m4v|mpeg|xwav|[a-z0-9]{2,5}))"/g;
const ids=()=>new Set([...txt.matchAll(PL)].map(m=>m[1]));
const mb=b=>{const x=b/MB;return(x<10&&x>.05?x.toFixed(1).replace('.',','):Math.round(x))+' MB'};
const suma=L=>L.reduce((a,id)=>a+(S.F[id]||0),0);
async function lista(){const st=window.ZQ?.sb?.storage;if(!st)return null;const F={},T={};let n=0;
  for(let i=0;i<50;i++){const {data,error}=await st.from(B).list('',{limit:1000,offset:n,sortBy:{column:'name',order:'asc'}});if(error)throw error;if(!data?.length)break;n+=data.length;for(const f of data)if(f.id){F[f.name]=+f.metadata?.size||0;T[f.name]=Date.parse(f.created_at)||0}}
  if(!n)return null;T0=T;return F}
// pliki, o których lista jeszcze nie wie (świeżo wgrane albo brak połączenia), sprawdzam po jednym
async function brakuje(){const T=[...ids()].filter(id=>!(id in S.F));for(let i=0;i<T.length;i+=6)await Promise.all(T.slice(i,i+6).map(async id=>{try{const r=await fetch(ZQ.imgUrl(id),{method:'HEAD',cache:'no-store'}),n=+r.headers.get('content-length');if(r.ok&&n)S.F[id]=n}catch{}}))}
function licz(sila){return busy||(busy=(async()=>{try{if(sila||!S.ok||Date.now()-S.t>CO){try{const F=await lista();if(F){S.F=F;S.ok=1;S.t=Date.now();S.nie=0}else if(S.ok&&sila)S.nie=1}catch(e){if(S.ok)S.nie=1;console.warn('miejsce',e?.message)}}await brakuje();wr()}finally{busy=null;chip()}})())}
const muz=()=>D.settings?.find(x=>x.id==='music')||{};
function dane(){const U=ids(),A=S.ok?Object.keys(S.F):[...U].filter(id=>id in S.F),m=muz(),T=new Set([...(m.list||[]).map(x=>x?.id),m.wheel?.id,m.trap?.id,m.id].filter(Boolean)),img=id=>/\.(jpe?g|png|webp|gif)$/.test(id),uz=A.filter(id=>U.has(id));
  return{all:suma(A),nie:A.filter(id=>!U.has(id)&&!txt.includes(id)),tlo:uz.filter(id=>T.has(id)&&!img(id)),pio:uz.filter(id=>!T.has(id)&&!img(id)),zdj:uz.filter(img)}}
function chip(){dispatchEvent(new Event('zq-pliki'));const t=$('#usageTxt');if(!t)return;const a=dane().all,p=Math.min(100,a/MB/LIM*100),b=$('#usageBar');t.textContent=S.ok?`zajęte ${Math.round(a/MB)} z ${LIM} MB`:`ponad ${mb(a)}, kliknij`;b.style.width=Math.max(p,1)+'%';b.style.background=p>90?'#ff4d6d':p>70?'#ffd23f':'#3ddc97';$('#usage').title=S.ok?'Miejsce na pliki w Supabase. Kliknij, żeby zobaczyć, co ile zajmuje':'To tylko pliki z pytań. Kliknij, żeby połączyć z Supabase i widzieć całość'}
const wiersz=(n,L,op='')=>`<div class="limP"><div><b>${n}</b><span>${mb(suma(L))}</span></div><div class="ubar"><i style="width:${Math.max(1,suma(L)/MB/LIM*100)}%;background:${op?'#ffd23f':'#3ddc97'}"></i></div><small>${op||(L.length===1?'1 plik':'plików: '+L.length)}</small></div>`;
function wynik(){const d=dane(),w=LIM-d.all/MB;return`<h2>💾 ${w>0?'Wolne '+Math.round(w)+' MB':'Miejsce się skończyło'}</h2><p>Zajęte ${Math.round(d.all/MB)} z ${LIM} MB. Liczba prosto z Supabase.</p>
  ${wiersz('Piosenki i teledyski w pytaniach',d.pio)}${wiersz('Muzyka w tle',d.tlo)}${wiersz('Zdjęcia',d.zdj)}${d.nie.length?wiersz('Nieużywane',d.nie,`Plików: ${d.nie.length}. Zostały po usuniętych albo podmienionych pytaniach.`)+'<button type="button" class="btn spB" data-mj="spz">🧹 Zobacz i posprzątaj</button>':''}
  <p class="limS">Stan z ${new Date(S.t).toLocaleString('pl-PL',{day:'numeric',month:'numeric',hour:'2-digit',minute:'2-digit'})}.${S.nie?' Teraz nie udało się odświeżyć.':''}</p>
  <div class="foot"><button type="button" class="btn" data-mj="x">Zamknij</button><button type="button" class="btn red" data-mj="odsw">↻ Odśwież</button></div>`}
/* Sprzątanie: lista plików, których nie ma w żadnym zapisie w bazie. Kasuje się dopiero po zaznaczeniu i drugim kliknięciu. */
const DOBA=864e5,rodz=id=>/\.(mp4|mov|m4v|webm|mpeg)$/.test(id)?0:/\.(jpe?g|png|webp|gif)$/.test(id)?2:1,GR=[['🎬','Teledyski i filmy','Film'],['🎵','Piosenki i dźwięki','Dźwięk'],['🖼️','Zdjęcia','Zdjęcie']];
const ileP=n=>n===1?'1 plik':n%10>1&&n%10<5&&(n%100<10||n%100>20)?n+' pliki':n+' plików';
let P=null; // {L: nieużywane, W: zaznaczone, mlode: wgrane w ostatniej dobie, et: lista|pewny|usuwam, n: ile już}
// świeży odczyt całej bazy, nie tylko tego, co edytor ma w pamięci
async function baza(){let t='',n=0;for(let i=0;i<60;i++){const {data,error}=await ZQ.sb.from('docs').select('coll,id,data').order('coll').order('id').range(n,n+499);if(error)throw error;if(!data?.length)break;n+=data.length;t+=JSON.stringify(data);if(data.length<500)break}if(!n)throw new Error('pusta baza');return t}
async function szukaj(){const F=await lista();if(!F)throw new Error('brak listy');const b=await baza();if(/"coll":"questions"/.test(b)===false)throw new Error('brak pytań');S.F=F;S.ok=1;S.t=Date.now();S.nie=0;wr();chip();
  const N=Object.keys(F).filter(id=>!b.includes(id)&&!txt.includes(id)),st=N.filter(id=>T0[id]&&Date.now()-T0[id]>DOBA);return{L:st.sort((a,c)=>rodz(a)-rodz(c)||F[c]-F[a]),mlode:N.length-st.length}}
function spis(){const g=[0,1,2].map(r=>P.L.filter(id=>rodz(id)===r));
  return`<h2>🧹 Nieużywane pliki</h2>${P.L.length?`<p>Nie ma ich w żadnym pytaniu, w muzyce ani w pułapkach. Odznacz te, które mają zostać.</p>${g.map((L,r)=>L.length?`<div class="spG"><label class="spH"><input type="checkbox" data-spg="${r}"><span>${GR[r][0]} ${GR[r][1]}<small>${ileP(L.length)}, ${mb(suma(L))}</small></span></label><div class="spL">${L.map(id=>`<div class="spR" data-spr="${id}"><label><input type="checkbox" data-sp="${id}"${P.W.has(id)?' checked':''}><span>${GR[r][2]}, ${mb(S.F[id])}<small>wgrane ${new Date(T0[id]).toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric'})}</small></span></label><button type="button" class="btn sm" data-mj="pod" data-id="${id}">Pokaż</button></div>`).join('')}</div></div>`:'').join('')}<p class="limS">„Pokaż” pobiera ten jeden plik z limitu.${P.mlode?` Pominięte: ${ileP(P.mlode)} z ostatniej doby, na wszelki wypadek.`:''}</p>`:`<p>Nie ma czego sprzątać.${P.mlode?` ${ileP(P.mlode)} z ostatniej doby zostawiam na wszelki wypadek.`:''}</p>`}
  <div class="limE" hidden></div><div class="foot"><button type="button" class="btn" data-mj="wr">Wróć</button>${P.L.length?`<button type="button" class="btn red" data-mj="us"></button>`:''}</div>`}
function spSum(){const b=box?.querySelector('[data-mj=us]'),W=[...P.W];if(!b)return;b.disabled=!W.length;b.textContent=W.length?`🗑 Usuń ${ileP(W.length)}, ${mb(suma(W))}`:'Nic nie zaznaczone';
  box.querySelectorAll('[data-spg]').forEach(x=>{const L=P.L.filter(id=>rodz(id)===+x.dataset.spg),n=L.filter(id=>P.W.has(id)).length;x.checked=n===L.length;x.indeterminate=n>0&&n<L.length})}
const pewny=()=>{const W=[...P.W];return`<h2>Usunąć na zawsze?</h2><p>${ileP(W.length)}, ${mb(suma(W))}. Tego nie da się cofnąć.</p><ul class="limI"><li>Twoje pytania, muzyka i pułapki zostają bez zmian.</li><li>Jeśli kiedyś wgrasz starą kopię quizu, może w niej brakować tych plików.</li></ul><div class="limE" hidden></div><div class="foot"><button type="button" class="btn" data-mj="sl">Nie, wróć</button><button type="button" class="btn danger" data-mj="tak">Tak, usuń na zawsze</button></div>`};
const wrzuc=h=>{const p=box?.firstElementChild;if(p){p.innerHTML=h;p.scrollTop=0}};
async function usun(){const W=[...P.W],pok=n=>wrzuc(`<h2>🧹 Usuwam…</h2><p>${n} z ${W.length}. Nie zamykaj tej strony.</p><div class="limP"><div class="ubar"><i style="width:${Math.max(2,n/W.length*100)}%;background:#3ddc97"></i></div></div>`);pok(0);let pad='',uz=0;
  // tuż przed kasowaniem sprawdzam bazę jeszcze raz: plik, który ktoś właśnie dodał do pytania, zostaje
  try{const b=await baza(),K=W.filter(id=>!b.includes(id)&&!txt.includes(id));uz=W.length-K.length;for(let i=0;i<K.length;i+=40){const {error}=await ZQ.sb.storage.from(B).remove(K.slice(i,i+40));if(error)throw error;pok(Math.min(W.length,i+40))}}catch(e){pad=e?.message||'błąd';console.warn('sprzątanie',pad)}
  const przed={...S.F};await busy;await licz(1);const zn=S.nie?[]:W.filter(id=>!(id in S.F)),zb=zn.reduce((a,id)=>a+(przed[id]||0),0);P=null;if(!box)return;
  const ost=W.length-zn.length-uz;wrzuc(`<h2>${zn.length?'✓ Posprzątane':'Nic się nie usunęło'}</h2><p>${zn.length?`Usunięte: ${ileP(zn.length)}. Zwolniło się ${mb(zb)}.`:pad||S.nie?'Brak połączenia z Supabase. Spróbuj jeszcze raz.':'Supabase nie pozwolił usunąć plików.'}${uz?` Zostawione, bo są już w użyciu: ${ileP(uz)}.`:''}${zn.length&&ost>0?` Nie udało się: ${ileP(ost)}. Spróbuj jeszcze raz.`:''}</p><div class="foot"><button type="button" class="btn red" data-mj="wr">Gotowe</button></div>`)}
/* Ile mniej więcej pobierze jedna gra na TV, który nic jeszcze nie pamięta. Q: pytania quizu, sek: ile czasu gra muzyka w tle */
function gra(Q,sek){const F=S.F,sz=id=>F[id]||0,m=muz();let pio=0,zdj=0;if(!Object.keys(F).length||!D.questions)return null;
  // z długiego pliku TV bierze tylko kawałek, a długości nie znam, więc liczę typowy teledysk (około 3,5 minuty)
  const kaw=(id,s,dal)=>{const b=sz(id);return dal<30&&b<25e6?b:b*Math.min(1,(s+6)/Math.max(215,dal+50))};
  for(const q of Q){const I=new Set([...JSON.stringify(q).matchAll(PL)].map(x=>x[1])),a=q.audioId;
    if(a&&!/\//.test(a)){const v=q.ansVideoId||(q.audioVideo?a:null),st=+q.audioStart||0,cy=+q.audioCytEnd>st?+q.audioCytEnd-st:0,N=q.ansVideoId?+q.ansVideoStart||0:+q.audioAnsStart||0,cl=q.revClip?.id;I.delete(a);if(v)I.delete(v);if(cl)I.delete(cl);
      if(q.rev&&cl)pio+=sz(cl);else if(v!==a||q.rev)pio+=sz(a);if(v)pio+=v===a?kaw(a,45+(cy?cy*2:q.rev?0:6),Math.max(st,N)):kaw(v,45,N);else if(q.rev&&cl)pio+=sz(a)}
    for(const id of I)rodz(id)===2?zdj+=sz(id)*2:pio+=sz(id)} // zdjęcia pobiera TV i pilot
  const TP=m.trapPics||[],tp=TP.reduce((x,id)=>x+sz(id),0);if(TP.length)zdj+=tp/TP.length*Math.min(TP.length,20);
  const M=(m.list||[]).map(x=>x.id).filter(Boolean),ml=suma(M);let tlo=M.length?ml/M.length*Math.min(M.length,Math.ceil(sek/180)):0;tlo+=sz(m.trap?.id)+sz(m.wheel?.id);
  const r=b=>{const x=b/1e6;return x<10?Math.round(x):x<100?Math.round(x/5)*5:Math.round(x/10)*10};return{all:r(pio+zdj+tlo),pio:r(pio),tlo:r(tlo),zdj:r(zdj)}}
const krok=(n,t)=>`<li><i>${n}</i><div>${t}</div></li>`;
function kroki(){return`<h2>💾 Miejsce na pliki</h2><p>Teraz edytor widzi tylko pliki z pytań, a w Supabase leżą też stare. Żeby pokazywał całość, połącz go raz.</p><ol class="limK">
  ${krok(1,'Kliknij: <button type="button" class="btn" data-mj="kop">📋 Kopiuj tekst</button>')}${krok(2,`Otwórz: <a class="btn" href="${PROJ}" target="_blank" rel="noopener">SQL Editor ↗</a>`)}${krok(3,'Wklej tam skopiowany tekst.')}${krok(4,'Kliknij <b>Run</b>. Na dole pokaże się „Gotowe!”.')}${krok(5,'Wróć tutaj i kliknij „Sprawdź”.')}</ol>
  <p class="limS">To darmowe. Niczego nie kasuje i nie zmienia w pytaniach.</p><div class="limE" hidden></div><div class="foot"><button type="button" class="btn" data-mj="x">Nie teraz</button><button type="button" class="btn red" data-mj="spr">Sprawdź</button></div>`}
const wez=async()=>{if(!sql){const t=await (await fetch('miejsce.sql?v='+Date.now())).text();if(/zalogowany widzi/.test(t))sql=t}return sql};
const rys=()=>{const p=box?.firstElementChild;if(!p)return;p.innerHTML=S.ok?wynik():kroki();if(!S.ok)wez().catch(()=>{})};
const err=t=>{const e=box?.querySelector('.limE');if(e){e.textContent=t;e.hidden=!t}};
function zam(){if(P?.et==='usuwam')return;box?.remove();box=null;P=null}
function okno(){if(box)return;box=document.createElement('div');box.className='ov';box.innerHTML='<div class="pk pack lim" role="dialog" aria-label="Miejsce na pliki"></div>';const m=$('#menu');if(m)m.hidden=true;document.body.append(box);rys();
  if(!S.ok||Date.now()-S.t>6e4)licz(1).then(()=>{if(box&&S.ok&&!P)rys()});
  box.onclick=async e=>{if(e.target===box)return zam();const b=e.target.closest('[data-mj]');if(!b)return;const a=b.dataset.mj;if(a==='x')return zam();
    if(a==='spz'){P={L:[],W:new Set(),et:'szukam'};const ja=P;wrzuc('<h2>🧹 Nieużywane pliki</h2><p>Sprawdzam, które pliki są jeszcze gdzieś używane…</p>');try{await busy;const r=await szukaj();if(!box||P!==ja)return;P={...r,W:new Set(r.L),et:'lista'};wrzuc(spis());spSum()}catch(e){console.warn('sprzątanie',e?.message);if(box&&P===ja){P=null;wrzuc('<h2>🧹 Nieużywane pliki</h2><p>Nie udało się teraz sprawdzić bazy, więc niczego nie usuwam. Spróbuj za chwilę.</p><div class="foot"><button type="button" class="btn" data-mj="wr">Wróć</button></div>')}}return}
    if(a==='wr'){P=null;return rys()}
    if(a==='sl'){P.et='lista';wrzuc(spis());return spSum()}
    if(a==='us'){P.et='pewny';return wrzuc(pewny())}
    if(a==='tak'){P.et='usuwam';return usun()}
    if(a==='pod'){const id=b.dataset.id,w=b.closest('.spR'),s=w.querySelector('.spV');if(s){s.remove();b.textContent='Pokaż';return}const u=esc(ZQ.imgUrl(id)),d=document.createElement('div');d.className='spV';d.innerHTML=rodz(id)===2?`<img src="${u}" alt="">`:rodz(id)===0?`<video src="${u}" controls playsinline autoplay></video>`:`<audio src="${u}" controls autoplay></audio>`;w.append(d);b.textContent='Schowaj';return}
    if(a==='kop'){try{const t=await wez();if(!t)throw 0;await navigator.clipboard.writeText(t);b.textContent='✓ Skopiowane'}catch{err('Nie udało się skopiować. Spróbuj jeszcze raz.')}return}
    const t=b.textContent;b.disabled=true;b.textContent='Sprawdzam…';err('');await busy;await licz(1);if(!box)return;if(S.ok)return rys();b.disabled=false;b.textContent=t;err('Supabase jeszcze nie pokazuje plików. Sprawdź, czy po „Run” pokazało się „Gotowe!”, i kliknij jeszcze raz.')}}
document.addEventListener('change',e=>{if(!P||!box?.contains(e.target))return;const t=e.target.dataset;if(t.sp)e.target.checked?P.W.add(t.sp):P.W.delete(t.sp);else if(t.spg){for(const id of P.L)if(rodz(id)===+t.spg){e.target.checked?P.W.add(id):P.W.delete(id);const x=box.querySelector(`[data-sp="${id}"]`);if(x)x.checked=e.target.checked}}else return;spSum()});
addEventListener('keydown',e=>{if(e.key==='Escape')zam()});
document.addEventListener('click',e=>{if(e.target.closest('#usage,#mMiejsce'))okno()});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.id==='usage'){e.preventDefault();okno()}});
// pytania, kategorie i ustawienia mam już w pamięci edytora, więc to nic nie pobiera
let tm=null;const J={};
window.ZQmiejsce={start(db){for(const c of ['questions','categories','settings'])db.collection(c).onSnapshot(s=>{D[c]=s.docs.map(d=>({id:d.id,...d.data()}));J[c]=JSON.stringify(D[c]);if(Object.keys(J).length<3)return;clearTimeout(tm);tm=setTimeout(()=>{txt=J.questions+J.categories+J.settings;licz()},1200)})},okno,licz,dane,gra};
})();
