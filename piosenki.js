/* Przygotowanie piosenek przed wgraniem. Pliki zostają na urządzeniu (pamięć przeglądarki), tu się ich słucha i ustawia momenty.
   Dopiero „Gotowe” wycina potrzebne kawałki (wytnij.js), wgrywa je raz i tworzy pytanie.
   Otwiera je przycisk w kategoriach z muzyką, pozycja w menu albo link pc.html?piosenki */
(()=>{
const P=window.ZQpc,{ready,esc,toast,mm1,kids,catOf,cF,isM,quizList,liveQz,zHas,qzAdd,qzIco,qzCol,pvClip,pvStop,revCut,QDEF}=P;
const SEK=45,MAX=50e6; // ile teledysku po odpowiedzi; limit jednego pliku w Supabase
const MP3=[21,31]; // sama piosenka po odpowiedzi: zwykła i karaoke, tyle gra TV
let L=[],cur=null,kat=null,box=null,leci=false,dbp=null,pam=true;const url=new Map();
// --- pamięć na urządzeniu ---
const idb=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('zq-piosenki',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(m,f)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction('p',m),r=f(t.objectStore('p'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const zap=async x=>{if(!pam||x.st==='ok')return;const {id,file,name,cat,A,E,N,ans,text,hint,qz,w,t}=x;const v=2;try{await tx('readwrite',s=>s.put({id,file,name,cat,A,E,N,ans,text,hint,qz,w,t,v}))}catch(e){console.error(e);if(pam){pam=false;toast('Mało miejsca w przeglądarce. Nie zamykaj strony, zanim nie klikniesz „Gotowe”')}}};
const usun=async id=>{try{await tx('readwrite',s=>s.delete(id))}catch(e){console.error(e)}};
const zapS=x=>{clearTimeout(x.zt);x.zt=setTimeout(()=>zap(x),500)};
// --- pomocnicze ---
const muz=()=>P.cats.filter(c=>!kids(c.id).length&&P.muzC(c));
const rodz=x=>{const c=catOf(x.cat);return cF(c,'lyrics')?'kar':cF(c,'rev')?'rev':'mel'};
const gra=x=>x.w?SEK:MP3[rodz(x)==='kar'?1:0];
const tyt=n=>n.replace(/\.[^.]+$/,'').replace(/_+/g,' ').replace(/\s*[\[(][^\])]*(official|oficjaln|teledysk|lyric|video|audio|tekst|hd|4k|remaster)[^\])]*[\])]/gi,'').replace(/\s*\[[\w-]{11}\]\s*$/,'').replace(/\s+/g,' ').trim();
const mb=n=>n<1e6?'mniej niż 1 MB':Math.round(n/1e6)+' MB';
const kaw=x=>{const r=rodz(x),A=x.A||0,N=x.N??(r==='kar'&&x.E?x.E:A);return[[A,r==='kar'?(x.E||A+2)+.7:A+(r==='rev'?11:6)],[N,N+gra(x)+.5]]};
const ile=x=>{const d=x.d||0;if(!d)return 0;const [a,b]=kaw(x).map(([p,q])=>[p,Math.min(q,d)]);return Math.min(x.file.size,x.file.size*((a[1]-a[0]+Math.max(0,b[1]-b[0])+(x.w?6:0))/d))};
const brak=x=>{const r=rodz(x);if(!catOf(x.cat))return 'Wybierz kategorię.';if(x.A==null)return r==='kar'?'Ustaw, gdzie zaczyna się cytat.':'Ustaw, od którego miejsca gra pytanie.';if(r==='kar'&&!x.text.trim())return 'Wpisz fragment tekstu.';if(x.w&&x.N==null&&!(r==='kar'&&x.E))return 'Ustaw, od którego miejsca leci teledysk.';if(!x.ans.trim())return 'Wpisz odpowiedź.';return ''};
// gdzie trafiło pytanie: do quizów albo tylko do głównej bazy
const gdzie=x=>{const Z=quizList().filter(z=>x.qz.includes(z.id)).map(z=>`„${z.name}”`);return Z.length?`do głównej bazy i do: ${Z.join(', ')}`:'do głównej bazy, bez quizu'};
const Q=s=>box?.querySelector(s),ob=x=>{if(!url.has(x.id))url.set(x.id,URL.createObjectURL(x.file));return url.get(x.id)};
const STAN={czeka:'w kolejce…',tnie:'wycinam…',wgrywa:'wgrywam…'},praca=x=>!!STAN[x.st];
// --- okno ---
async function otworz(){
  if(box)return;if(muz().some(c=>c.id===P.sel))kat=P.sel;box=document.createElement('div');box.id='pio';box.setAttribute('role','dialog');box.setAttribute('aria-label','Przygotuj piosenki');
  box.innerHTML=`<div class="pioH"><button type="button" class="btn pioB" data-pio="lista">‹ Lista</button><h2>🎬 Przygotuj piosenki</h2><button type="button" class="btn" data-pio="x">Zamknij</button></div><div class="pioC"><div class="pioL"><label class="drop" id="pioDrop"><b>+ Wybierz pliki</b><br>mp4 z teledyskiem albo mp3, może być kilka naraz<input type="file" accept="audio/*,video/*,.mp4,.mp3" multiple hidden id="pioIn"></label><div id="pioR"></div></div><div class="pioD" id="pioD"></div></div>`;
  document.body.append(box);
  if(!L.length){try{L=(await tx('readonly',s=>s.getAll())).sort((a,b)=>a.t-b.t).map(x=>({...x,qz:x.v?x.qz:[],st:''}))}catch(e){console.error(e);pam=false}}
  if(!cur&&L.length&&!isM())cur=L[0].id;rys();wid()}
function zamknij(){pvStop();Q('#pioV')?.pause();box?.remove();box=null;url.forEach(u=>URL.revokeObjectURL(u));url.clear();L=L.filter(x=>x.st!=='ok')}
const X=()=>L.find(x=>x.id===cur);
function rys(){if(!box)return;const w=L.some(x=>x.st!=='ok');
  Q('#pioR').innerHTML=L.length?L.map(x=>{const b=brak(x);return `<button type="button" class="pioW${x.id===cur?' on':''}${x.st==='ok'?' ok':''}" data-piow="${x.id}"><b>${esc(x.ans||x.name)}</b><small>${x.st==='ok'?`✓ dodana ${esc(gdzie(x))}<br>${mb(x.file.size)} zmniejszone do ${mb(x.po)}`:x.st==='blad'?'⚠️ '+esc(x.blad):STAN[x.st]||(b?'do ustawienia':'ustawione, kliknij „Gotowe”')}</small></button>`}).join('')+(w?'<div class="sum">Te pliki są tylko na tym urządzeniu. Możesz zamknąć stronę i wrócić do nich później.</div>':''):'<ol class="pioP"><li>Wybierz pliki. Zostają na tym urządzeniu.</li><li>Puść piosenkę i ustaw momenty, ile razy chcesz. Limit się nie zużywa.</li><li>Kliknij „Gotowe”. Do edytora trafią tylko potrzebne kawałki.</li></ol>';
  box.classList.toggle('det',!!X())}
// odtwarzacz powstaje raz na piosenkę; przy zmianach rysuje się tylko część pod nim
function wid(){const D=Q('#pioD');if(!D)return;const x=X();pvStop();
  if(!x){D.innerHTML=`<div class="empty" style="margin:auto"><b>🎵</b>${L.length?'Wybierz piosenkę z listy.':'Najpierw wybierz pliki.'}</div>`;return}
  if(x.st==='ok'){D.innerHTML=`<div class="empty" style="margin:auto"><b>✓</b>„${esc(x.ans)}” jest w kategorii „${esc(catOf(x.cat)?.name||'')}”, dodana ${esc(gdzie(x))}.<br><button type="button" class="btn red" data-pio="pokaz" style="margin-top:14px">Pokaż w edytorze</button></div>`;return}
  D.innerHTML=`<video id="pioV" class="${x.w===false?'au':''}" controls playsinline preload="metadata" src="${ob(x)}"></video><div id="pioM"></div>`;
  const v=Q('#pioV');v.addEventListener('loadedmetadata',()=>{x.d=v.duration;const w=!!v.videoWidth;if(x.w!==w){x.w=w;v.classList.toggle('au',!w);zapS(x)}mom()},{once:true});v.addEventListener('error',()=>{x.st='blad';x.blad='Ta przeglądarka nie otwiera tego pliku';rys()},{once:true});
  mom()}
const wier=(x,k,nr,naz,brakT='nie ustawione')=>{const v=x[k];return `<div class="tl"><button type="button" class="btn sm" data-pioz="${k}"><b>${nr}</b> ${naz}</button><b${v==null?` class="${brakT==='nie ustawione'?'no':'kol'}"`:''}>${v==null?brakT:mm1(v)}</b>${v==null?'':`<span class="nud">${[-1,-.2,.2,1].map(d=>`<button type="button" class="btn sm" data-pion="${k}|${d}" aria-label="${d<0?'Wcześniej':'Później'} o ${String(Math.abs(d)).replace('.',',')} s">${d<0?'−':'+'}${String(Math.abs(d)).replace('.',',')}</button>`).join('')}</span>`}</div>`};
function mom(){const x=X(),M=Q('#pioM');if(!x||!M)return;const r=rodz(x),co=x.w===false?'Dalej':'Teledysk',b=brak(x),p=praca(x),T=r==='rev'?[3,5,10]:[1,3,5],y=ile(x),fo=document.activeElement?.id,ca=document.activeElement?.selectionStart;
  M.innerHTML=`<fieldset ${p?'disabled':''}>
<div class="f"><div class="l">Kategoria</div><div class="seg">${muz().map(c=>`<button type="button" data-pioc="${esc(c.id)}" class="${x.cat===c.id?'on':''}">${esc(c.name)}</button>`).join('')}</div></div>
<div class="f"><div class="l">Momenty <small>(puść wyżej i kliknij w dobrej chwili)</small></div>
${r==='kar'?wier(x,'A',1,'Cytat od tutaj')+wier(x,'E',2,'Cytat do tutaj')+wier(x,'N',3,co+' od tutaj',x.E?'zaraz po cytacie':'nie ustawione'):wier(x,'A',1,'Pytanie od tutaj')+wier(x,'N',2,co+' od tutaj',x.w===false?'to samo miejsce':'nie ustawione')}
<div class="tl pioT">Posłuchaj: ${x.A==null?'':r==='kar'?(x.E?'<button type="button" class="btn sm" data-piog="cyt">▶ Cytat</button>':'')+'<button type="button" class="btn sm" data-piog="1">▶ Podpowiedź 1 s</button>':T.map(n=>`<button type="button" class="btn sm" data-piog="${r==='rev'?'r':''}${n}">${r==='rev'?'🔄':'▶'} ${n} s</button>`).join('')}${x.N==null&&!x.E&&x.w!==false?'':`<button type="button" class="btn sm" data-piog="tel">▶ ${co} ${gra(x)} s</button>`}</div></div>
<div class="f"><label for="pioA">Odpowiedź</label><input class="in" id="pioA" data-piok="ans" value="${esc(x.ans)}" placeholder="Wykonawca – Tytuł"></div>
${r==='kar'?`<div class="f"><label for="pioX">Fragment tekstu <small>(każda linijka osobno)</small></label><textarea class="in" id="pioX" data-piok="text">${esc(x.text)}</textarea></div><div class="f"><label for="pioH">Podpowiedź słowna <small>(opcjonalnie)</small></label><input class="in" id="pioH" data-piok="hint" value="${esc(x.hint)}"></div>`:''}
<div class="f"><div class="l">W quizach <small>(nic nie zaznaczysz: trafi tylko do głównej bazy)</small></div><div class="qzs">${liveQz().map(z=>{const on=x.qz.includes(z.id);return `<button type="button" class="qzc${on?' on':''}" data-pioq="${esc(z.id)}" style="${qzCol(z)}" aria-pressed="${on}"><i>${qzIco(z)}</i><span>${esc(z.name)}</span></button>`}).join('')}</div></div></fieldset>
<div class="pioF"><div class="sum" id="pioS">${stopka(x)}</div><button type="button" class="btn red" data-pio="gotowe" ${b||p?'disabled':''}>${p?STAN[x.st]:'✂️ Gotowe'}</button><button type="button" class="btn" data-pio="usun" ${p?'disabled':''}>${x.pew?'Na pewno?':'Usuń'}</button></div>`;
  if(fo&&/^pio/.test(fo)){const e=document.getElementById(fo);if(e?.matches('input,textarea')){e.focus();try{e.setSelectionRange(ca,ca)}catch{}}}}
const stopka=x=>{const b=brak(x);if(x.st==='blad')return '⚠️ '+esc(x.blad);if(b)return b;const y=ile(x);return y?`Z ${mb(x.file.size)} pójdzie do Supabase około ${mb(y)}.`:'Wszystko ustawione.'};
function dodaj(F){const M=muz(),c0=kat||L.at(-1)?.cat||M[0]?.id||null;let n=0;
  for(const f of F){if(!/^(audio|video)\//.test(f.type)&&!/\.(mp4|mp3|m4a|mov|webm|ogg|wav)$/i.test(f.name))continue;const x={id:Math.random().toString(36).slice(2,12),file:f,name:f.name,cat:c0,A:null,E:null,N:null,ans:tyt(f.name),text:'',hint:'',qz:[],w:undefined,t:Date.now()+n,st:''};L.push(x);zap(x);if(!n++)cur=x.id}
  if(!n)return toast('To nie jest piosenka ani film');navigator.storage?.persist?.().catch(()=>{});rys();wid()}
// --- wycinanie i wgrywanie, po kolei ---
async function sprawdz(b,dl){const v=document.createElement('video'),u=URL.createObjectURL(b);v.preload='metadata';v.src=u;try{await new Promise((ok,no)=>{v.onloadedmetadata=ok;v.onerror=()=>no(new Error('plik'));setTimeout(()=>no(new Error('czas')),15e3)});if(Math.abs(v.duration-dl)>1.5)throw new Error('długość '+v.duration+' zamiast '+dl)}finally{v.removeAttribute('src');URL.revokeObjectURL(u)}}
const odsw=x=>{rys();if(x.id===cur)x.st==='ok'?wid():mom()};
async function kolej(){if(leci)return;const x=L.find(x=>x.st==='czeka');if(!x)return;leci=true;
  try{x.st='tnie';odsw(x);const r=rodz(x),K=kaw(x),w=await ZQ_TNIJ(x.file,K);
    if(w.blob.size>MAX)throw Object.assign(new Error('Kawałek ma ponad 50 MB. Weź plik w niższej jakości, np. 720p'),{pl:1});await sprawdz(w.blob,w.dl);
    const A=w.czas(x.A),E=r==='kar'&&x.E?w.czas(x.E):0,N=x.N==null?0:Math.max(.1,w.czas(x.N));
    x.st='wgrywa';odsw(x);const up=await P.assets.upload(w.blob);let clip=null;
    if(r==='rev')try{clip={id:(await P.assets.upload(await revCut(w.blob,A))).id,a:up.id,from:A}}catch(e){console.error(e)}
    const id=P.db.collection('questions').doc().id,c=catOf(x.cat),d={...JSON.parse(JSON.stringify(QDEF)),cat:x.cat,text:r==='kar'?x.text.trim():c?.def||'Jaka to melodia?',answer:x.ans.trim(),hint:r==='kar'?x.hint.trim():'',points:3,audioId:up.id,audioRev:r==='rev',audioStart:A,audioVideo:w.video,audioAnsStart:N,audioCytEnd:E,quizzes:[...x.qz],createdAt:Date.now(),...(clip?{revClip:clip}:{})};
    await P.db.doc('questions/'+id).set(d);
    for(const z of quizList().filter(z=>x.qz.includes(z.id)&&!zHas(z,c)))try{await qzAdd([id],z.id)}catch(e){console.error(e)}
    x.po=w.blob.size;x.qid=id;x.st='ok';usun(x.id);toast(`„${d.answer}” dodana ${gdzie(x)} ✓`)}
  catch(e){console.error(e);x.st='blad';x.blad=e?.pl?e.message:x.st==='wgrywa'?'Nie udało się wgrać. Sprawdź internet i kliknij „Gotowe” jeszcze raz':'Nie udało się wyciąć. Spróbuj jeszcze raz albo wgraj ten plik zwykłym sposobem'}
  leci=false;odsw(x);kolej()}
// --- klikanie ---
async function slu(k,x){const v=Q('#pioV');if(!v)return;
  if(k==='cyt')return pvClip(v,x.A,x.E-x.A);if(k==='tel')return pvClip(v,x.N??(rodz(x)==='kar'&&x.E?x.E:x.A??0),gra(x));if(k[0]!=='r')return pvClip(v,x.A,+k);
  pvStop();v.pause();const ctx=await P.audK(),key=x.id+'|'+x.A;
  try{if(slu.k!==key){toast('Odwracam piosenkę…');const w=await ZQ_TNIJ(x.file,[[x.A,x.A+10.5]]),b=await ctx.decodeAudioData(await (await revCut(w.blob,w.czas(x.A))).arrayBuffer());slu.k=key;slu.b=b}
    if(X()!==x||!box)return;P.odTylu(slu.b,+k.slice(1))}catch(e){console.error(e);toast('Nie udało się odtworzyć od tyłu')}}
document.addEventListener('click',e=>{if(!box)return;const b=e.target.closest('#pio button');if(!b)return;const d=b.dataset,x=X();
  if(d.piow){cur=d.piow;rys();wid();return}
  if(d.pio==='x')return zamknij();if(d.pio==='lista'){cur=null;rys();wid();return}
  if(!x)return;if(d.pio!=='usun')x.pew=0;
  if(d.pio==='pokaz'){zamknij();if(!P.pokaz(x.qid))toast('Jeszcze się wczytuje, spróbuj za chwilę');return}
  if(d.pio==='usun'){if(!x.pew){x.pew=1;return mom()}usun(x.id);L=L.filter(y=>y!==x);cur=isM()?null:L[0]?.id||null;rys();wid();return}
  if(d.pio==='gotowe'){if(brak(x))return;pvStop();Q('#pioV')?.pause();clearTimeout(x.zt);x.st='czeka';x.blad='';const n=L.find(y=>y.st===''&&y!==x);if(n&&!isM())cur=n.id;else if(isM())cur=null;rys();wid();kolej();return}
  if(d.pioc){x.cat=kat=d.pioc}
  else if(d.pioz||d.pion){const v=Q('#pioV'),[k,o]=d.pioz?[d.pioz]:d.pion.split('|'),t=Math.round(Math.min((x.d||1e9)-.5,Math.max(0,d.pioz?v.currentTime:x[k]+ +o))*10)/10;if(k==='E'&&t<(x.A||0)+.5)return toast('Koniec cytatu musi być po jego początku');x[k]=t;if(k==='A'&&x.E!=null&&x.E<t+.5)x.E=null;if(d.pion)pvClip(v,k==='E'?Math.max(x.A,t-2):t,2)}
  else if(d.pioq){x.qz=x.qz.includes(d.pioq)?x.qz.filter(z=>z!==d.pioq):[...x.qz,d.pioq]}
  else if(d.piog)return slu(d.piog,x);else return;
  if(x.st==='blad')x.st='';zapS(x);rys();mom()});
document.addEventListener('input',e=>{const k=e.target.dataset?.piok,x=box&&X();if(!k||!x)return;x[k]=e.target.value;if(x.st==='blad')x.st='';zapS(x);rys();Q('#pioS').innerHTML=stopka(x);Q('[data-pio=gotowe]').disabled=!!brak(x)||praca(x)});
document.addEventListener('change',e=>{if(e.target.id==='pioIn'){const F=[...e.target.files];e.target.value='';if(F.length)dodaj(F)}});
// upuszczanie plików na okno (przed obsługą zwykłego edytora)
for(const t of ['dragover','drop'])document.addEventListener(t,e=>{if(!box||!e.dataTransfer?.types?.includes('Files'))return;e.preventDefault();e.stopPropagation();if(t==='drop')dodaj([...e.dataTransfer.files])},true);
addEventListener('keydown',e=>{if(box&&e.key==='Escape'){e.stopPropagation();zamknij()}},true);
addEventListener('beforeunload',e=>{if(L.some(praca))e.preventDefault()});
// --- wejście ---
{const b=document.createElement('button');b.type='button';b.textContent='🎬 Przygotuj piosenki';b.dataset.piootw='';document.getElementById('menu').prepend(b)}
document.addEventListener('click',e=>{if(e.target.closest('[data-piootw]')){document.getElementById('menu').hidden=true;otworz()}});
if(new URLSearchParams(location.search).has('piosenki')){const i=setInterval(()=>{if(ready.c&&ready.q){clearInterval(i);otworz()}},200)}
window.ZQpiosenki={otworz};
})();
