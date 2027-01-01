/* Edytor (komputer i telefon): kategorie z przeciąganiem, tabela pytań, formularze wg rodzaju pytania, quizy. */
{
const VER='1.239';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COLORS=['#ff4d6d','#ffd23f','#3ddc97','#4cc9f0','#ff9f1c','#c77dff','#f72585','#90e0ef'];
const mmss=s=>{s=Math.max(0,Math.round(+s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const mm1=s=>{const t=Math.max(0,Math.round((+s||0)*10)),m=Math.floor(t/600);return m+':'+((t-m*600)/10).toFixed(1).padStart(4,'0').replace('.',',')};
function toast(t){$$('.toast').forEach(x=>x.remove());const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),2400)}
const fail=e=>{console.error(e);toast('Nie udało się zapisać. Sprawdź internet.')};
$('#ver').textContent='V'+VER;

let bgm=null,bgW=null,bgD=0,tpSel=null;let db=null,assets=null,cats=[],qs=[],quizzes=null,pens=null,pensFam=null,ready={c:0,q:0};
let tab='q',curQz=localStorage.getItem('zq-edit-quiz')||'',sel=null,selQ=null,checked=new Set(),search='',rightMode=null,drag=null;
let ed=null; // edytowane pytanie {id,type,d}
// Telefon: jeden ekran naraz (kategorie > pytania > formularz), z obsługą przycisku „wstecz”
const MQ=matchMedia('(max-width:760px)'),isM=()=>MQ.matches;
let mCat=false,pSec=0,mDepth=0,mSkip=false;
// Układ na komputerze (od V1.193). Poprzedni jest jeszcze pod pc.html?stary. Telefon zawsze ma swój.
const NWU=!new URLSearchParams(location.search).has('stary'),nw=()=>NWU&&!isM();
const flush=()=>{if(ed?.dirty)save(true)}; // zapis przed zamknięciem, gdy zegar autozapisu jeszcze czeka
const mLevel=()=>tab!=='q'?0:rightMode||ed?2:mCat||search?1:0;
function mSync(){document.body.dataset.mv=['side','center','right'][mLevel()];document.body.dataset.tab=tab;document.body.classList.toggle('srch',!!search);if(!isM()){mDepth=0;return}
  const l=mLevel();if(l>mDepth)for(let i=mDepth;i<l;i++)history.pushState({zq:i+1},'');else if(l<mDepth){mSkip=true;history.go(l-mDepth)}mDepth=l}
function mUp(){if(rightMode||ed){flush();ed=null;edC=null;selQ=null;rightMode=null}else if(search){search='';$('#search').value=''}else mCat=false}
addEventListener('popstate',()=>{if(!isM())return;if(mSkip){mSkip=false;return}const B=$('.pvBig');if(B){B.remove();return}const o=$('.ov');if(o){o.remove();history.pushState({zq:mDepth},'');return}
  mDepth=Math.max(0,mDepth-1);if(mLevel()>mDepth){mUp();render()}});
addEventListener('focusin',e=>document.body.classList.toggle('kb',e.target.matches?.('textarea,input:not([type=checkbox]):not([type=file]):not([type=range])')));addEventListener('focusout',()=>document.body.classList.remove('kb'));
MQ.addEventListener('change',()=>{mDepth=0;$('#app').innerHTML='';lastRK='';render()});
let edC=null; // edytowana kategoria {id|null,d}

const catOf=id=>cats.find(c=>c.id===id);
const kids=id=>cats.filter(c=>c.parent===id);
const tops=()=>{const z=quizList().find(x=>x.id===curQz);return cats.filter(c=>(!c.parent||!catOf(c.parent))&&(nw()||!z?.cats||z.cats.includes(c.id)))};
const quizList=()=>quizzes&&quizzes.length?quizzes:[{id:'zjeb',name:'Zjeb-any Quiz',style:'zjeb',cats:null}];
const cF=(c,k)=>!!(c&&(c[k]||catOf(c.parent)?.[k]));
const qIn=id=>{const ids=new Set([id,...kids(id).map(x=>x.id)]);return qs.filter(q=>ids.has(q.cat))};
// kategoria z piosenkami: wg ustawienia albo dlatego, że większość jej pytań ma piosenkę
const muzC=c=>{if(!c)return false;const k=kids(c.id);if(k.length)return k.every(muzC);if(cF(c,'lyrics')||cF(c,'rev')||c.kind==='music')return true;const A=qs.filter(q=>q.cat===c.id);return A.length>0&&A.filter(q=>q.audioId).length>A.length/2};
const byT=(a,b)=>(a.createdAt||0)-(b.createdAt||0);
const curZ=()=>quizList().find(x=>x.id===curQz)||null;
const inQz=(q,z)=>!z||!q.quizzes||q.quizzes.includes(z.id);
const multiQ=()=>quizList().length>1;
const qzIco=z=>ZQquiz.ico(z,quizList()),qzCol=z=>`--qc:${ZQquiz.col(z,quizList())}`;
async function setQz(ids,fn){const all=quizList().map(z=>z.id);const one=async id=>{const q=qs.find(x=>x.id===id);if(!q)return;let L=fn(q.quizzes?q.quizzes.filter(x=>all.includes(x)):all.slice());L=all.filter(x=>L.includes(x));const v=L.length===all.length?null:L;if(JSON.stringify(v)===JSON.stringify(q.quizzes??null))return;const {id:_,...d}=q;d.quizzes=v;await db.doc('questions/'+id).set(d);if(ed?.id===id)ed.d.quizzes=v};
  for(let i=0;i<ids.length;i+=6)await Promise.all(ids.slice(i,i+6).map(one))}
// pytanie naprawdę gra w quizie: jest w nim zaznaczone i jego kategoria też tam jest
const plays=(q,z)=>{const c=catOf(q.cat);return inQz(q,z)&&(!c||zHas(z,c))};
/* Rozegrane quizy (z.done = kiedy odhaczony). One i ich pytania chowają się na listach, dopóki nie klikniesz „Pokaż”.
   Pojedyncze pytanie można odhaczyć samo: q.was 1 = rozegrane, 0 = jednak nie. W widoku jednego quizu nic się nie chowa, jest tylko znaczek. */
let showWas=localStorage.getItem('zq-edit-was')==='1',WAS=new Set();const zOpen=new Set();
const liveQz=()=>{const L=quizList().filter(z=>!z.done);return L.length?L:quizList()},seenQz=()=>showWas?quizList():liveQz();
const wasIn=q=>quizList().filter(z=>z.done&&plays(q,z)),isWas=q=>q.was===1||q.was!==0&&wasIn(q).length>0;
const wasUpd=()=>{WAS=quizList().some(z=>z.done)||qs.some(q=>q.was)?new Set(qs.filter(isWas).map(q=>q.id)):new Set()};
const wasOff=q=>!showWas&&!curQz&&WAS.has(q.id);
// nowe pytanie nie wchodzi do quizów już rozegranych, bo od razu by się schowało
const newQz=()=>{const L=liveQz();return L.length===quizList().length?null:L.map(z=>z.id)};
const fresh=d=>{delete d.was;if(newQz()){const L=newQz();d.quizzes=d.quizzes?d.quizzes.filter(x=>L.includes(x)):L}return d};
const setWas=async(ids,v)=>{for(let i=0;i<ids.length;i+=6)await Promise.all(ids.slice(i,i+6).map(async id=>{const q=qs.find(x=>x.id===id);if(!q)return;const {id:_,...d}=q;if(v||wasIn(q).length)d.was=v?1:0;else delete d.was;await db.doc('questions/'+id).set(d);if(ed?.id===id){if('was' in d)ed.d.was=d.was;else delete ed.d.was}}))};
async function markDone(i,on){const Z=quizList().map(x=>({...x})),z=Z[i];if(!z)return;if(on)z.done=Date.now();else delete z.done;zOpen.delete(z.id);
  if(on&&curQz===z.id){curQz='';localStorage.setItem('zq-edit-quiz','');sel=null}
  const n=qs.filter(q=>plays(q,z)).length;await saveQuizzes(Z);render();toast(on?`„${z.name}” odhaczony. Schowany razem z ${n} pyt.`:`„${z.name}” wraca na listy`)}
// dokłada kategorię do quizu, ale reszta jej pytań zostaje wyłączona (włączają się tylko te z keep)
async function catInto(cid,zid,keep){const z=quizList().find(x=>x.id===zid),c=catOf(cid);if(!z||!c||zHas(z,c))return;const top=c.parent&&catOf(c.parent)?c.parent:c.id;
  await setQz(qIn(top).filter(q=>!keep.includes(q.id)&&inQz(q,z)).map(q=>q.id),L=>L.filter(x=>x!==zid));
  await saveQuizzes(quizList().map(x=>x.id===zid?{...x,cats:[...x.cats,top]}:x))}
async function qzAdd(ids,zid){for(const cid of new Set(ids.map(id=>qs.find(q=>q.id===id)?.cat)))await catInto(cid,zid,ids);await setQz(ids,L=>L.concat(zid))}
const qzChips=(q,attr)=>seenQz().map(z=>{const on=plays(q,z);return `<button type="button" class="qzc${on?' on':''}" ${attr}="${esc(z.id)}" style="${qzCol(z)}" aria-pressed="${on}" title="${esc(z.name)}: ${on?'jest, kliknij żeby wyłączyć':'nie ma, kliknij żeby dodać'}"><i>${qzIco(z)}</i><span>${esc(z.name)}</span></button>`}).join('');

/* ---------- rodzaje pytań ---------- */
const TYPES=[
 {k:'text',i:'📝',n:'Zwykłe',d:'Pytanie i odpowiedź na głos'},
 {k:'img',i:'🖼️',n:'Obrazek',d:'Zdjęcie, po odpowiedzi może się obrócić w drugie'},
 {k:'abcd',i:'🔠',n:'4 odpowiedzi',d:'Zdjęcie albo samo pytanie i odpowiedzi A, B, C, D'},
 {k:'zoom',i:'🔍',n:'Zbliżenie',d:'Zdjęcie od mocnego zbliżenia, 3→0 pkt'},
 {k:'music',i:'🎵',n:'Muzyczne',d:'Piosenka 1/3/5 s, potem teledysk'},
 {k:'rev',i:'🔄',n:'Od tyłu',d:'Piosenka puszczona od tyłu'},
 {k:'lyrics',i:'🎤',n:'Karaoke',d:'Fragment tekstu + 2 podpowiedzi',flag:'lyrics'},
 {k:'video',i:'🎬',n:'Co się stanie?',d:'Filmik zatrzymany w ważnym momencie'},
 {k:'faces',i:'🤪',n:'Krzywe mordy',d:'Zmiksowane twarze, 4→1 pkt',flag:'faces'},
 {k:'trzy',i:'🧩',n:'Trzy w jednym',d:'Obrazek, w którym siedzą 3 powiedzenia',flag:'trzy'},
 {k:'vote',i:'🗳️',n:'Kto z nas…?',d:'Głosowanie telefonami, bez punktów',flag:'vote'},
 {k:'num',i:'🔢',n:'Zgadnij liczbę',d:'Wpisują na telefonach, najbliższy wygrywa',flag:'num'},
 {k:'map',i:'🗺️',n:'Gdzie to jest?',d:'Pinezka na mapie Polski',flag:'map'},
 {k:'duel',i:'⚔️',n:'Pojedynek / Licytacja',d:'Wymienianie na czas',flag:['duel','auc']},
 {k:'bomb',i:'💣',n:'Bomba',d:'Temat do wymieniania, podają sobie przedmiot',flag:'bomb'},
 {k:'draw',i:'✏️',n:'Kalambury',d:'Hasło do narysowania na telefonie',flag:'draw'},
 {k:'mina',i:'😜',n:'Zrób taką minę',d:'Wszyscy robią selfie z miną i głosują',flag:'mina'},
 {k:'rys',i:'🎨',n:'Wszyscy rysują',d:'Każdy rysuje to samo, potem głosowanie',flag:'rys'},
 {k:'tele',i:'🧠',n:'Telepatia',d:'Dwie osoby wpisują po 5 słów',flag:'tele'},
 {k:'tylem',i:'🙈',n:'Tyłem do TV',d:'Ekipa tłumaczy hasła, 60 sekund',flag:'tylem'},
 {k:'szp',i:'🕵️',n:'Szpieg',d:'Każdy zna miejsce, tylko szpieg nie',flag:'szp'},
 {k:'gp',i:'🅿️',n:'Gra na P',d:'Opisywanie haseł samymi słowami na P',flag:'gp'},
 {k:'ank',i:'📊',n:'Pytaliśmy 100 zjebów',d:'Tablica z odpowiedziami, gra cały stół',flag:'ank'},
 {k:'znik',i:'👀',n:'Co zniknęło?',d:'12 rzeczy na stole, jedna znika',flag:'znik'},
 {k:'wiem',i:'⚖️',n:'Więcej czy mniej',d:'5 etapów, można zabrać punkty albo ryzykować',flag:'wiem'},
 {k:'nitka',i:'🧶',n:'Po nitce do kłębka',d:'4 podpowiedzi po kolei, 4→1 pkt',flag:'nitka'},
 {k:'malarz',i:'🖌️',n:'Fałszywy malarz',d:'Wspólny rysunek, jedna osoba nie zna hasła',flag:'malarz'},
 {k:'skala',i:'🧭',n:'Skala',d:'Jedno skojarzenie, reszta ustawia wskazówkę',flag:'skala'},
 {k:'tabu',i:'🤐',n:'Zakazane słowa',d:'Tłumaczenie haseł bez pięciu słów, 60 sekund',flag:'tabu'},
 {k:'kolej',i:'🔀',n:'Ustaw po kolei',d:'Pięć rzeczy, jedna dobra kolejność',flag:'kolej'},
 {k:'globus',i:'🌍',n:'Globus',d:'Pinezka na globusie, gdzie leży państwo',flag:'globus'},
 {k:'stoper',i:'⏱️',n:'Stoper',d:'Zegar znika, każdy klika STOP na telefonie',flag:'stoper'},
 {k:'pole',i:'💥',n:'Pole minowe',d:'Sześć dobrych pól i trzy miny',flag:'pole'},
 {k:'gluchy',i:'📞',n:'Głuchy telefon',d:'Rysunek, opis, rysunek, opis, każdy na swoim telefonie',flag:'gluchy'},
 {k:'zkola',i:'🔤',n:'Hasło z koła',d:'Koło, litery i zakryte hasło, pula do 6 pkt',flag:'zkola'},
 {k:'czarna',i:'🕯️',n:'Czarne historie',d:'Dziwna historia i pytania na tak lub nie',flag:'czarna'},
 {k:'cialo',i:'🦴',n:'Gdzie to masz?',d:'Pinezka na ciele: kość, mięsień albo narząd',flag:'cialo'},
 {k:'dom',i:'🏠',n:'Fachowiec',d:'Pinezka na domu w 3D: rynna, murłata, syfon',flag:'dom'},
 {k:'buzia',i:'💄',n:'Mejk-Ap',d:'Pinezka na buzi: bronzer, róż, kurze łapki',flag:'buzia'},
 {k:'podaj',i:'🔨',n:'Podaj mi…',d:'Cztery zdjęcia, jedno dobre: majzel, zalotka',flag:'podaj'},
];
// cztery kategorie z wierszami zamiast jednej odpowiedzi (q.items): ile wierszy ma formularz, ile trzeba do gry i jak wygląda wiersz
const G5=['malarz','skala','tabu','kolej','globus','stoper','pole','gluchy','zkola','czarna','cialo','dom','buzia','podaj'],C4=['ank','znik','wiem','nitka'],C4N={ank:5,znik:12,wiem:6,nitka:4,kolej:5,pole:9,czarna:2},C4MIN={ank:3,znik:6,wiem:3,nitka:4},C4W={ank:[1,3,'odpowiedź','odpowiedzi','odpowiedzi'],znik:[1,3,'rzecz','rzeczy','rzeczy'],wiem:[1,3,'rzecz','rzeczy','rzeczy'],nitka:[1,3,'podpowiedź','podpowiedzi','podpowiedzi']};
const c4Num=v=>{const s=String(v??'').replace(/[\s\u00a0]/g,'').replace(',','.');return s!==''&&isFinite(s)};
const c4Row=(k,r)=>{const a=(Array.isArray(r)?r:[r]).map(x=>String(x??'').trim());return k==='ank'||k==='nitka'?!!a[0]:k==='znik'?!!a[1]:!!a[1]&&c4Num(a[2])};
const c4Ok=q=>{const k=typeOf(q);return(Array.isArray(q.items)?q.items:[]).filter(r=>c4Row(k,r)).slice(0,C4N[k])};
const c4Tx=(k,n)=>`${n} ${C4W[k][n===1?2:n%10>1&&n%10<5&&(n<12||n>14)?3:4]}`;
const TY=k=>TYPES.find(t=>t.k===k)||TYPES[0];
const CMODES=[['','📝 Zwykła'],['zoom','🔍 Zbliżenia (nowe pytania od razu jako zbliżenie)'],['quote','💬 Cytaty (każda linijka osobno)'],['faces','🤪 Krzywe mordy'],['trzy','🧩 Trzy w jednym (3 powiedzenia)'],['rev','🔄 Piosenki od tyłu'],['lyrics','🎤 Karaoke (tekst piosenki)'],['duel','⚔️ Pojedynek 1 na 1'],['auc','💰 Licytacja'],['bomb','💣 Bomba'],['draw','✏️ Kalambury'],['mina','😜 Zrób taką minę (telefony)'],['rys','🎨 Wszyscy rysują (telefony)'],['tele','🧠 Telepatia we dwoje (telefony)'],['tylem','🙈 Tyłem do TV (60 sekund)'],['szp','🕵️ Szpieg (telefony)'],['gp','🅿️ Gra na P we dwoje (60 sekund)'],['ank','📊 Pytaliśmy 100 zjebów (tablica)'],['znik','👀 Co zniknęło?'],['wiem','⚖️ Więcej czy mniej'],['nitka','🧶 Po nitce do kłębka'],['malarz','🖌️ Fałszywy malarz (telefony)'],['skala','🧭 Skala (telefony)'],['tabu','🤐 Zakazane słowa we dwoje (60 sekund)'],['kolej','🔀 Ustaw po kolei'],['globus','🌍 Globus (telefony)'],['stoper','⏱️ Stoper (telefony)'],['pole','💥 Pole minowe'],['gluchy','📞 Głuchy telefon na rysunki (telefony)'],['zkola','🔤 Hasło z koła'],['czarna','🕯️ Czarne historie'],['cialo','🦴 Gdzie to masz? (telefony)'],['dom','🏠 Fachowiec: dom w 3D (telefony)'],['buzia','💄 Mejk-Ap: buzia w 3D (telefony)'],['podaj','🔨 Podaj mi…: cztery zdjęcia'],['fin','👑 Ostatnia runda (telefony, 4 odpowiedzi)'],['vote','🗳️ Kto z nas…? (telefony)'],['num','🔢 Zgadnij liczbę (telefony)'],['map','🗺️ Mapa (telefony)']];
const CFLAGS=CMODES.map(m=>m[0]).filter(Boolean);
const catMode=c=>CFLAGS.find(f=>c?.[f])||'';
function typeOf(q){const c=catOf(q.cat);
  for(const f of ['map','num','vote','bomb','draw','mina','rys','tele','tylem','szp','gp','lyrics','faces','trzy',...C4,...G5])if(cF(c,f))return f;
  if(cF(c,'duel')||cF(c,'auc'))return'duel';
  if(Array.isArray(q.wrong))return'abcd';if(q.videoId)return'video';if(q.audioId)return(q.audioRev||cF(c,'rev'))?'rev':'music';if(q.zoom)return'zoom';if(q.imageId)return'img';return'text'}
function suggestType(catId){const c=catOf(catId);
  for(const f of ['map','num','vote','bomb','draw','mina','rys','tele','tylem','szp','gp','lyrics','faces','trzy','rev',...C4,...G5])if(cF(c,f))return f;
  if(cF(c,'fin'))return'abcd';if(cF(c,'duel')||cF(c,'auc'))return'duel';if(cF(c,'zoom'))return'zoom';
  const L=qIn(catId).concat(c?.parent?qIn(c.parent):[]);if(!L.length)return'text';
  const cnt={};L.forEach(q=>{const t=typeOf(q);cnt[t]=(cnt[t]||0)+1});return Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0]}
const catBadge=c=>{const f=k=>cF(c,k);if(f('vote')||f('num')||f('map')||f('mina')||f('rys')||f('tele')||f('szp')||f('malarz')||f('skala')||f('globus')||f('stoper')||f('gluchy')||f('cialo')||f('dom')||f('buzia')||f('fin'))return'<span class="bd ph">TELEFONY</span>';if(f('duel')||f('auc')||f('bomb')||f('draw')||f('tylem')||f('gp')||f('znik')||f('tabu'))return'<span class="bd tm">NA CZAS</span>';if(f('lyrics')||f('rev'))return'<span class="bd mu">MUZYKA</span>';return''};
function catIcon(c){if(!c)return'';if(c.icon)return c.icon;const p=catOf(c.parent);const f=k=>cF(c,k);
  if(f('map'))return'🗺️';if(f('vote'))return'🗳️';if(f('num'))return'🔢';if(f('auc'))return'💰';if(f('bomb'))return'💣';if(f('draw'))return'✏️';if(f('mina'))return'😜';if(f('rys'))return'🎨';if(f('tele'))return'🧠';if(f('tylem'))return'🙈';if(f('szp'))return'🕵️';if(f('gp'))return'🅿️';if(f('ank'))return'📊';if(f('znik'))return'👀';if(f('wiem'))return'⚖️';if(f('nitka'))return'🧶';for(const k of G5)if(f(k))return TY(k).i;if(f('fin'))return'👑';if(f('duel'))return'⚔️';if(f('lyrics'))return'🎤';if(f('rev'))return'🔄';if(f('trzy'))return'🧩';if(f('faces'))return'🤪';if(f('quote'))return'💬';
  const n=(c.name+' '+(p?.name||'')).toLowerCase();for(const [re,ic] of [[/piłk|futbol|klub|mecz/,'⚽'],[/muz|piosen|melod|ucho/,'🎵'],[/emoji/,'😀'],[/film|kino|serial/,'🎬'],[/herb|staroc/,'🛡️'],[/focus|zdj|foto/,'📸'],[/cytat|wielcy/,'💬'],[/geograf|mapa|miast/,'🌍']])if(re.test(n))return ic;
  const L=qIn(c.id);if(L.some(q=>q.audioId))return'🎵';if(L.some(q=>q.videoId))return'🎬';if(L.some(q=>q.imageId))return'🖼️';return'❓'}
const qTags=(q,bare)=>{const t=[],ty=typeOf(q);if(setNr(q)&&!bare)t.push(`<span class="t y">Zestaw ${setNr(q)}</span>`);if(ty!=='text')t.push(`<span class="t${ty==='zoom'?' y':ty==='music'||ty==='rev'||ty==='lyrics'?' v':ty==='video'?' b':''}">${esc(TY(ty).n)}</span>`);
  if(q.answerImageId)t.push('<span class="t g">+ obrazek odp.</span>');if(q.audioVideo||q.ansVideoId)t.push('<span class="t g">+ teledysk</span>');if(q.ytId)t.push('<span class="t g">+ YouTube</span>');
  if(bare)return t.join('');if(sel&&!catOf(sel)?.parent&&catOf(q.cat)?.parent===sel)t.unshift(`<span class="t">${esc(catOf(q.cat).name)}</span>`);if(search)t.unshift(`<span class="t">${esc(catOf(q.cat)?.name||'?')}</span>`);return t.join('')};
// rodzaje, w których odpowiedzi nie ma z założenia, nie świecą na czerwono
const NOANS=['vote','bomb','draw','mina','rys','tele','tylem','gp','duel'];
const triL=q=>String(q.answer||'').split('\n').map(x=>x.trim()).filter(Boolean);
// nowe gry: czego brakuje w pytaniu i co pokazać na liście
const tabL=q=>String(q.text||'').split('\n').map(l=>{const i=l.indexOf(':');return i<1?[l.trim()]:[l.slice(0,i).trim(),...l.slice(i+1).split(/[,;]/).map(x=>x.trim()).filter(Boolean)]}).filter(a=>a[0]);
const kolL=q=>(Array.isArray(q.items)?q.items:[]).filter(r=>String(r?.[1]??'').trim()).slice(0,5);
const polL=q=>Array.from({length:9},(_,i)=>String((Array.isArray(q.items)?q.items:[])[i]??'').trim()),stoS=q=>{const m=String(q.answer||'').replace(/\s/g,'').match(/\d+(?:[.,]\d+)?/),v=m?Math.round(parseFloat(m[0].replace(',','.'))):0;return v>=5&&v<=90?v:0},gluL=q=>String(q.text||'').split('\n').map(x=>x.trim()).filter(Boolean);
const endsL=q=>[0,1].map(i=>String(q.ends?.[i]??'').trim());
// Hasło z koła: ułożone na kafelkach tak samo jak na TV; k to wielkość kafelka
const ZKO_K=5,zkoU=q=>{const a=String(q.answer||'').trim();return window.ZQ_ZKOLA&&/[a-ząćęłńóśźż]/i.test(a)?window.ZQ_ZKOLA.uloz(a):null};
const podL=q=>[0,1,2,3].map(i=>[0,1].map(j=>String(q.items?.[i]?.[j]??'').trim()));
const g5Miss=q=>{const k=typeOf(q);return k==='malarz'?q.answer?'':'brak hasła':k==='skala'?endsL(q).every(Boolean)?'':'wpisz oba końce':k==='tabu'?!tabL(q).length?'wpisz hasła':tabL(q).some(a=>a.length<2)?'brak zakazanych słów':'':k==='kolej'?kolL(q).length<5?`za mało rzeczy: ${kolL(q).length} z 5`:endsL(q).every(Boolean)?'':'wpisz, od czego do czego':k==='stoper'?!q.text?'wpisz zadanie':stoS(q)?'':'wpisz sekundy, od 5 do 90':k==='pole'?(n=>!q.text?'wpisz pytanie':n?`brakuje pól: ${n}`:'')(polL(q).filter(x=>!x).length):k==='gluchy'?gluL(q).length>2?'':'wpisz minimum 3 hasła':k==='zkola'?(u=>!u?'brak hasła':u.k<ZKO_K?'hasło za długie na TV':'')(zkoU(q)):k==='czarna'?!String(q.text||'').trim()?'wpisz historię':String(q.answer||'').trim()?'':'brak rozwiązania':k==='podaj'?!String(q.text||'').trim()?'wpisz, co podać':(n=>n?`brakuje zdjęć: ${n}`:'')(podL(q).filter(a=>!a[0]||!a[1]).length):CEL[k]?!q.cel?'wybierz miejsce':!q.text?'wpisz pytanie':q.answer?'':'wpisz nazwę':q.kraj?'':'wybierz państwo'};
const g5Qa=q=>{const k=typeOf(q),m=g5Miss(q);return m?`<span class="qa miss">${m}</span>`:`<span class="qa">${k==='kolej'?esc(kolL(q).map(r=>r[1]).join(', ')):k==='skala'?'':k==='tabu'?c4Tx2(tabL(q).length):k==='stoper'?stoS(q)+' s':k==='pole'?esc(polL(q).slice(0,6).join(', '))+' · 💣 '+esc(polL(q).slice(6).join(', ')):k==='gluchy'?c4Tx2(gluL(q).length):esc(q.answer)}</span>`};
const c4Tx2=n=>`${n} ${n===1?'hasło':n%10>1&&n%10<5&&(n<12||n>14)?'hasła':'haseł'}`;
const qtTxt=q=>typeOf(q)==='tabu'?tabL(q).map(a=>a[0]).join(', '):typeOf(q)==='gluchy'?gluL(q).join(', '):q.text;
const qaTxt=q=>G5.includes(typeOf(q))?g5Qa(q):C4.includes(typeOf(q))?c4Qa(q):typeOf(q)==='trzy'?triL(q).length>1?`<span class="qa">${esc(triL(q).join(' · '))}</span>`:'<span class="qa miss">wpisz powiedzenia</span>':q.answer?`<span class="qa">${esc(q.answer)}</span>`:NOANS.includes(typeOf(q))?'<span class="qa"></span>':'<span class="qa miss">brak odpowiedzi</span>';
const c4Qa=q=>{const k=typeOf(q),n=c4Ok(q).length;return n<C4MIN[k]||k==='nitka'&&!q.answer?`<span class="qa miss">${k==='nitka'&&!q.answer?'brak odpowiedzi':`za mało wierszy: ${n} z ${C4MIN[k]}`}</span>`:`<span class="qa">${k==='nitka'?esc(q.answer):c4Tx(k,n)}</span>`};
// nowe pytanie dostaje tyle punktów, ile mają wszystkie inne w tej kategorii
const catPts=c=>{const v=[...new Set(qs.filter(q=>q.cat===c).map(q=>+q.points||1))];return v.length===1?v[0]:1};
const exSum=t=>`<div class="sum">Punkty dostaje najbliższa osoba. Trafienie ${t} to 1 pkt więcej.</div>`;
const ptsTxt=q=>{const ty=typeOf(q);if(ty==='ank')return'3→1';if(ty==='wiem')return'1→5';if(ty==='nitka')return'4→1';if(ty==='zoom'||ty==='music'||ty==='rev')return'3→1';if(ty==='faces')return'3→0';if(ty==='vote'||ty==='bomb')return'–';if(ty==='draw')return'2+1';if(ty==='tele')return'0→5';if(ty==='trzy')return'0→3';if(ty==='szp')return'3/4';if(ty==='malarz'||ty==='skala')return'3';if(ty==='kolej')return'3/1';if(ty==='pole')return'0→6';if(ty==='zkola')return'1→6';if(ty==='czarna')return'3→1';if(CEL[ty])return(q.points||2)+'/1';if(ty==='num'||ty==='map'||ty==='stoper'){const v=+q.points||(ty==='num'?1:2);return v+'/'+(v+1)}if(ty==='tabu')return'0→'+(tabL(q).length||0);if(ty==='tylem'||ty==='gp')return'0→'+(String(q.text||'').split(/\n+/).filter(x=>x.trim()).length||0);return esc(q.points||1)};

/* ---------- start ---------- */
(async()=>{
  await ZQ.requireLogin();db=ZQ.db;assets=ZQ.assets;
  setTimeout(()=>window.ZQlimit?.start(),1500);window.ZQmiejsce?.start(db);
  db.collection('settings').onSnapshot(s=>{ready.s=1;const d=s.docs.find(x=>x.id==='penalties');pens=d?(d.data().list||[]):null;pensFam=d?(d.data().family||[]):null;penPk=d?.data().pick||null;penPkF=d?.data().pickFam||null;const z=s.docs.find(x=>x.id==='quizzes');quizzes=z?(z.data().list||[]):null;const mz=s.docs.find(x=>x.id==='music');if(bgD)return;const nb=mz?mz.data():null;const same=JSON.stringify(nb)===JSON.stringify(bgm);bgm=nb;if(!(same&&tab==='p'))render()});
  window.ZQfix?.();
  let subDone=false;const subOnce=()=>{if(subDone||!ready.c||!ready.q)return;subDone=true;window.ZQfixSub?.(qs,cats)};
  db.collection('categories').orderBy('createdAt').onSnapshot(s=>{cats=s.docs.map(d=>({id:d.id,...d.data()})).map(c=>window.ZQfixCat?.(c)||c).sort(byT);ready.c=1;render();subOnce()},fail);
  db.collection('questions').orderBy('createdAt').onSnapshot(s=>{qs=s.docs.map(d=>({id:d.id,...d.data()})).map(q=>window.ZQfixPod?.(q)||q).sort(byT);ready.q=1;render();window.ZQfixZoom?.(qs);revSoon();subOnce()},fail);
})();

/* ---------- render ---------- */
let rT=0;function render(){cancelAnimationFrame(rT);rT=requestAnimationFrame(draw)}
function draw(){
  const mv0=document.body.dataset.mv;mSync();if(isM()&&mv0!==document.body.dataset.mv)requestAnimationFrame(()=>{const s=$(document.body.dataset.mv==='right'?'#right':document.body.dataset.mv==='center'?'#center':null);if(s)s.scrollTop=0});
  $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
  if(document.body.classList.toggle('nw',nw())&&NWU)$('.logo small').textContent='edytor V'+VER;
  if(!ready.c||!ready.q)return;
  wasUpd();
  if(packName&&ready.s)askPack();
  if(askPtsOn&&ready.s)askPts();
  const keep=document.activeElement&&document.activeElement.closest('.right,.col,.pens')&&document.activeElement.matches('input,textarea,select');
  if(tab==='z'){nw()?nwQuiz():drawQuizzes();return mbFill()}
  if(tab==='p')return drawPens();
  const T=tops();if(sel&&sel!==HID&&!catOf(sel))sel=null;if(!sel&&!search&&T.length)sel=T[0].id;
  let app=$('#app .main');
  if(!app){$('#app').innerHTML='<div class="main"><aside class="side" id="side"></aside><section class="center" id="center"></section><aside class="right" id="right"></aside></div>';app=$('#app .main')}
  if(nw())nwSide(T);else drawSide(T);drawCenter();if(!keep&&(rKey()!==lastRK||nw()&&!ed&&rightMode!=='cat'))drawRight();
}
/* pytania, których nie pokaże żaden quiz: albo ich kategorii nie ma w żadnym quizie, albo są przypisane do quizu bez tej kategorii */
const HID='*ukryte',zHas=(z,c)=>!z.cats||z.cats.includes(c.id)||z.cats.includes(c.parent);
const isHid=q=>{const c=catOf(q.cat);return !isFin(c)&&!WAS.has(q.id)&&(!c||!quizList().some(z=>zHas(z,c)&&inQz(q,z)))};
const hidQs=()=>qs.filter(isHid);
function drawHid(){const L=hidQs(),Z=liveQz(),G=new Map();for(const q of L){const t=catOf(q.cat)?q.cat:null;if(!G.has(t))G.set(t,[]);G.get(t).push(q)}
  return `<div class="ch"><button type="button" class="btn mOnly" data-mback>‹ Kategorie</button><h1>🙈 Tych pytań nikt nie zobaczy</h1><span class="crumb">${L.length} pyt.</span></div>
  ${L.length?'<p class="sum">Są zapisane, ale nie wylosuje ich żaden quiz. Kliknij żółty przycisk, żeby je włączyć, albo kliknij pytanie, żeby je zmienić.</p>':'<div class="empty"><b>👌</b>Każde pytanie jest w jakimś quizie.</div>'}
  ${[...G].map(([t,Q])=>{const c=catOf(t),p=c&&catOf(c.parent),H=c?Z.filter(z=>zHas(z,c)):[];return `<div class="hidG"><div class="hidH"><b>${c?esc(catIcon(c))+' '+(p?esc(p.name)+' › ':'')+esc(c.name):'❓ Bez kategorii'}</b><span class="sum">${Q.length} pyt. ${!c?'Ich kategoria została usunięta. Otwórz pytanie i wybierz inną.':H.length?`Kategoria gra w: ${H.map(z=>esc(z.name)).join(', ')}, ale te pytania są tam wyłączone.`:'Tej kategorii nie ma w żadnym quizie.'}</span>
    ${c?`<div class="hidB">${Z.map(z=>{const h=zHas(z,c);return `<button type="button" class="btn sm yel" data-hidfix="${h?'q':'c'}|${esc(t)}|${esc(z.id)}">${h?'Włącz te pytania w':'Dodaj kategorię do'}: ${qzIco(z)} ${esc(z.name)}</button>`}).join('')}</div>`:''}</div>
    <div class="tbl hid">${Q.map(q=>`<div class="tr${q.id===selQ?' on':''}" data-q="${esc(q.id)}"><span class="thumb">${qMini(q)||esc(TY(typeOf(q)).i)}</span><span class="qt">${esc(qtTxt(q))}</span>${qaTxt(q)}</div>`).join('')}</div></div>`}).join('')}`}
function drawSide(T){
  const Z=quizList(),z=Z.find(x=>x.id===curQz);
  const row=(c,sub)=>{const n=qIn(c.id).filter(q=>inQz(q,z)&&!wasOff(q)).length;return `<div class="cat${sub?' sub':''}${c.id===sel&&!search?' on':''}" draggable="true" data-cat="${esc(c.id)}"><span class="h">⋮⋮</span><span class="ic">${esc(catIcon(c))}</span><span class="nm">${esc(c.name)}</span>${sub?'':catBadge(c)}<span class="n">${n}</span></div>`};
  $('#side').innerHTML=`<div class="lab">Quiz</div><select class="in" id="qzSel" style="margin:0 0 10px"><option value="">📚 Wszystkie pytania</option>${(o=>Z.filter(x=>!x.done).map(o).join('')+(Z.some(x=>x.done)?`<optgroup label="✓ Rozegrane">${Z.filter(x=>x.done).map(o).join('')}</optgroup>`:''))(x=>`<option value="${esc(x.id)}"${x.id===curQz?' selected':''}>${qzIco(x)} ${esc(x.name)}</option>`)}</select>
   ${hidQs().length?`<div class="cat hidC${sel===HID&&!search?' on':''}" data-cat="${HID}"><span class="ic">🙈</span><span class="nm">Nikt nie zobaczy</span><span class="n">${hidQs().length}</span></div>`:''}
   <div class="lab">Kategorie <span class="sum" style="margin-left:auto;letter-spacing:0;text-transform:none">przeciągaj ⋮⋮</span></div>
   ${noFin(T).map(c=>row(c,false)+kids(c.id).map(k=>row(k,true)).join('')).join('')||'<p class="sum" style="padding:8px">Brak kategorii w tym quizie.</p>'}
   <button type="button" class="addc" id="addCat">+ Nowa kategoria</button>
   ${T.some(isFin)?`<div class="lab fnL">Na koniec gry</div>${T.filter(isFin).map(c=>row(c,false)).join('')}`:''}
   ${z?.cats?'<p class="sum" style="padding:8px 4px">Widzisz tylko kategorie z tego quizu. Resztę dodasz w zakładce 🎮 Quizy.</p>':''}`;
}
// ostatnia runda: gotowe zestawy po 15 pytań, numer zestawu wynika z numeru pytania z paczki
const FIN_SET=15,setNr=q=>{const m=/^zq-fin-(\d+)$/.exec(q.id);return m?Math.ceil(m[1]/FIN_SET):0};
let finZ='',finBusy=0;
const finZq=()=>{const Z=liveQz();if(nw()&&curZ())return curZ();return Z.find(z=>z.id===(finZ||curQz))||Z[0]};
function drawSets(A){const G=new Map();for(const q of A){const n=setNr(q);if(n)G.set(n,[...(G.get(n)||[]),q])}if(!G.size)return'';
  const Z=liveQz(),z=finZq(),many=Z.length>1&&!(nw()&&curZ());
  return `<div class="desc sets"><b>Gotowe zestawy</b><p>${many?'1. Wybierz quiz.':'Kliknij zestaw, a wejdzie do quizu.'}</p>${many?`<div class="qzs big">${Z.map(x=>`<button type="button" class="qzc${x===z?' on':''}" data-finz="${esc(x.id)}" style="${qzCol(x)}" aria-pressed="${x===z}"><i>${qzIco(x)}</i><span>${esc(x.name)}</span></button>`).join('')}</div><p>2. Kliknij zestaw, a wejdzie do tego quizu. Drugie kliknięcie go wyjmuje.</p>`:''}
    <div class="setG">${[...G].sort((a,b)=>a[0]-b[0]).map(([n,L])=>{const k=L.filter(q=>plays(q,z)).length,all=k===L.length,In=many?Z.filter(x=>x!==z&&L.every(q=>plays(q,x))):[],was=L.every(q=>WAS.has(q.id));
      return `<button type="button" data-fset="${n}" class="${all?'on':k?'part':''}${was?' was':''}" style="${qzCol(z)}" aria-pressed="${all}"${finBusy?' disabled':''}><b>Zestaw ${n}</b><small>${finBusy===n?'Zapisuję…':all?'✓ gra':k?`${k} z ${L.length}`:was?'✓ rozegrany':`${L.length} pytań`}</small>${In.length?`<i title="Ten zestaw jest też w: ${esc(In.map(x=>x.name).join(', '))}">też w: ${In.map(qzIco).join(' ')}</i>`:''}</button>`}).join('')}</div></div>`}
async function finSet(n){const z=finZq(),L=qs.filter(q=>catOf(q.cat)&&setNr(q)===n);if(!L.length||finBusy)return;const ids=L.map(q=>q.id),out=L.every(q=>plays(q,z));finBusy=n;render();
  try{if(out)await setQz(ids,x=>x.filter(i=>i!==z.id));else await qzAdd(ids,z.id);toast(out?`Zestaw ${n} wyjęty z: ${z.name}`:`Zestaw ${n} gra w: ${z.name}`)}catch(e){fail(e)}finally{finBusy=0;render()}}
/* Ostatnia runda nie jest zwykłą kategorią: nie ma jej w menu na TV i nie liczy się do kategorii ani pytań quizu.
   W quizie ma swoje pudełko z wyborem zestawu, a w „Pytaniach” stoi osobno na końcu listy. */
const isFin=c=>!!c&&cF(c,'fin'),noFin=L=>L.filter(c=>!isFin(c)),qNoFin=L=>L.filter(q=>!isFin(catOf(q.cat))),finCat=()=>cats.find(c=>c.fin);
const finOf=z=>qs.filter(q=>isFin(catOf(q.cat))&&plays(q,z));
function finTxt(z){const L=finOf(z);if(!L.length)return'';const N=[...new Set(L.map(setNr).filter(Boolean))].sort((a,b)=>a-b),w=L.filter(q=>!setNr(q)).length;
  return N.length?(N.length>1?'zestawy '+N.slice(0,-1).join(', ')+' i '+N.at(-1):'zestaw '+N[0])+(w?` i ${w} ${nwPl(w,'własne','własne','własnych')}`:''):`${w} ${nwPl(w,'własne pytanie','własne pytania','własnych pytań')}`}
function finBox(z){const c=finCat(),t=finTxt(z),n=finOf(z).length,G=new Map();if(c)for(const q of qIn(c.id)){const k=setNr(q);if(k)G.set(k,[...(G.get(k)||[]),q])}
  return `<div class="fnB${t?' on':''}"><div class="fnH"><i>👑</i><div><b>Ostatnia runda</b><small>${t?`${t.startsWith('zestawy')?'Grają':'Gra'} ${t}${/^\d/.test(t)?'':`, ${n} ${nwPl(n,'pytanie','pytania','pytań')}`}`:'Na razie wyłączona'}</small></div>${c?'<button type="button" class="btn sm" data-zfinq>Pytania ›</button>':''}</div>
  ${G.size?`<div class="sum">Finał o tron na sam koniec gry, poza kategoriami. Wybierz jeden zestaw.</div><div class="fnS">${[...G].sort((a,b)=>a[0]-b[0]).map(([k,L])=>{const x=L.filter(q=>plays(q,z)).length,all=x===L.length,In=quizList().filter(y=>y!==z&&L.some(q=>plays(q,y))),D=In.filter(y=>y.done),A=In.filter(y=>!y.done);
      return `<button type="button" data-zfin="${esc(z.id)}|${k}" class="${all?'on':x?'part':D.length?'was':''}" aria-pressed="${all}"${finBusy?' disabled':''} title="Zestaw ${k}${In.length?', jest też w: '+esc(In.map(y=>y.name).join(', ')):''}"><b>${k}</b><small>${finBusy===z.id+k?'…':all?'✓ gra':x?`${x} z ${L.length}`:D.length?'był '+D.map(qzIco).join(''):A.length?'też '+A.map(qzIco).join(''):'wolny'}</small></button>`}).join('')}</div>${t?`<button type="button" class="btn sm fnX" data-zfin="${esc(z.id)}|0"${finBusy?' disabled':''}>Wyłącz ostatnią rundę</button>`:''}`
   :c?'<div class="sum">Finał o tron na sam koniec gry, poza kategoriami. Włącz pytania w „Pytania ›”.</div>':'<div class="sum">Finał o tron na sam koniec gry. Nie masz jeszcze do niego pytań.</div><a class="btn sm" href="?paczka=ostatnia-runda">📦 Dodaj 10 gotowych zestawów</a>'}</div>`}
// jeden zestaw na quiz: wybór nowego wyjmuje poprzedni, a 0 wyłącza całą ostatnią rundę
async function finPick(zid,n){const z=quizList().find(x=>x.id===zid),c=finCat();if(!z||!c||finBusy)return;const Q=qIn(c.id),add=n?Q.filter(q=>setNr(q)===n):[],off=n&&add.length&&add.every(q=>plays(q,z)),out=Q.filter(q=>plays(q,z)&&(!n||off&&setNr(q)===n||!off&&setNr(q)&&setNr(q)!==n)).map(q=>q.id);finBusy=zid+n;render();
  try{if(out.length)await setQz(out,L=>L.filter(x=>x!==zid));if(n&&!off)await qzAdd(add.map(q=>q.id),zid);toast(n&&!off?`Ostatnia runda: zestaw ${n}`:'Ostatnia runda wyłączona')}catch(e){fail(e)}finally{finBusy=0;render()}}
const visibleQs=()=>nw()?nwList():catQs().filter(q=>!wasOff(q));
function catQs(){
  if(search){const s=search.toLowerCase();return qs.filter(q=>(q.text||'').toLowerCase().includes(s)||(q.answer||'').toLowerCase().includes(s)||(q.note||'').toLowerCase().includes(s))}
  if(!sel)return[];const c=catOf(sel),z=curZ();return (c?.parent?qs.filter(q=>q.cat===sel):qIn(sel)).filter(q=>inQz(q,z))}
function drawCenter(){
  if(nw())return nwCenter();
  if(sel===HID&&!search){checked.clear();$('#center').innerHTML=drawHid();return}
  const c=catOf(sel),A0=catQs(),L=A0.filter(q=>!wasOff(q)),Z=seenQz(),LV=liveQz(),nW=curQz?0:A0.filter(q=>WAS.has(q.id)).length;
  for(const id of [...checked])if(!qs.some(q=>q.id===id&&!wasOff(q)))checked.delete(id);
  let h='';
  if(search)h+=`<div class="ch"><h1>🔍 „${esc(search)}”</h1><span class="crumb">${L.length} wyników</span><span style="flex:1"></span><button type="button" class="btn" id="clrSearch">✕ Wyczyść</button></div>`;
  else if(c){const top=c.parent?catOf(c.parent):c,inZ=z=>!z.cats||z.cats.includes(top.id),ks=kids(c.id),A=qIn(c.id);
    h+=`<div class="ch"><button type="button" class="btn mOnly" data-mback>‹ Kategorie</button><h1>${esc(catIcon(c))} ${c.parent?`<span style="color:var(--m)">${esc(top.name)} ›</span> `:''}${esc(c.name)}</h1><span class="crumb">${L.length} pyt.${ks.length?' · '+ks.length+' podkategorie':''}</span><span style="flex:1"></span><button type="button" class="btn" id="editCat">✏️ Ustawienia kategorii</button></div>
    <div class="bar">${Z.length>1?`<span class="sum">W quizach:</span>${Z.map(z=>`<span class="chip${inZ(z)?'':' off'}" style="${qzCol(z)}" data-memb="${esc(z.id)}" title="Kliknij, żeby dodać albo usunąć">${inZ(z)?'✓':'✗'} ${qzIco(z)} ${esc(z.name)}${A.length?` <b class="cnt">${A.filter(q=>plays(q,z)).length}/${A.length}</b>`:''}</span>`).join('')}`:''}${Z.length>1&&A.some(q=>LV.some(z=>plays(q,z)))?'<button type="button" class="btn sm" id="qzNone" title="Wyłącza wszystkie pytania tej kategorii we wszystkich quizach. Pytania zostają w edytorze.">☐ Odznacz wszystkie pytania</button>':''}<span class="sp"></span>${muzC(c)?'<button type="button" class="btn" data-piootw>🎬 Przygotuj piosenki</button>':'<button type="button" class="btn" id="bulkImg">🖼️ Wiele zdjęć</button>'}<button type="button" class="btn red" id="addQ">+ Pytanie</button></div>
    ${A.some(setNr)?drawSets(A):LV.length>1&&A.length&&!A.some(q=>LV.some(z=>plays(q,z)))?`<div class="desc pickQ"><b>Wybierz pytania</b>Na razie żadne nie gra. Klikaj przy pytaniu ${LV.map(z=>`${qzIco(z)} (${esc(z.name)})`).join(' albo ')}, a wejdzie do tego quizu.</div>`:''}
    ${c.desc?`<div class="desc"><b>Opis na TV</b>${esc(c.desc)}</div>`:''}`}
  else h+=`<div class="empty"><b>?!</b>Dodaj pierwszą kategorię po lewej.</div>`;
  if(checked.size)h+=`<div class="bulk"><b>Zaznaczone: ${checked.size}</b><select id="bMoveSel"><option value="">↪ Przenieś do…</option>${cats.filter(x=>!x.parent||!catOf(x.parent)).map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`+kids(t.id).map(k=>`<option value="${esc(k.id)}">   › ${esc(k.name)}</option>`).join('')).join('')}</select>
    <select id="bPtsSel"><option value="">🎯 Ustaw punkty…</option>${[1,2,3,5].map(p=>`<option>${p}</option>`).join('')}</select>${multiQ()?`<select id="bQzSel"><option value="">🎮 W quizach…</option><option value="*">We wszystkich quizach</option>${LV.map(z=>`<option value="only:${esc(z.id)}">Tylko: ${qzIco(z)} ${esc(z.name)}</option>`).join('')}${LV.map(z=>`<option value="add:${esc(z.id)}">+ Dodaj do: ${qzIco(z)} ${esc(z.name)}</option><option value="rm:${esc(z.id)}">− Usuń z: ${qzIco(z)} ${esc(z.name)}</option>`).join('')}</select>`:''}<button type="button" class="btn sm" id="bWas">${[...checked].every(id=>WAS.has(id))?'↺ Nierozegrane':'✓ Rozegrane'}</button><button type="button" class="btn sm" id="bDup">⧉ Duplikuj</button><button type="button" class="btn sm danger" id="bDel">🗑 Usuń</button><span class="sp" style="flex:1"></span><button type="button" class="btn sm" id="bNone">Odznacz</button></div>`;
  if((c||search)&&nW)h+=`<div class="wasB"><span>✓ Rozegrane pytania: <b>${nW}</b>${showWas?'':', schowane'}</span><button type="button" class="btn sm" data-was>${showWas?'Schowaj':'Pokaż'}</button></div>`;
  if(c||search){
    h+=L.length?`<div class="tbl${multiQ()?' mq':''}" style="--qn:${Math.min(4,Math.max(2,Z.length))}"><div class="th"><input type="checkbox" id="chkAll"${L.length&&L.every(q=>checked.has(q.id))?' checked':''} title="Zaznacz wszystkie"><span></span><span>#</span><span>Obraz</span><span>Pytanie</span><span>Odpowiedź</span><span>Pkt</span><span>Typ</span>${multiQ()?'<span>Quizy</span>':''}</div>
    ${L.map((q,i)=>`<div class="tr${q.id===selQ?' on':''}${WAS.has(q.id)?' was':''}" draggable="${search?'false':'true'}" data-q="${esc(q.id)}"><input type="checkbox" data-chk="${esc(q.id)}"${checked.has(q.id)?' checked':''}><span class="h">${search?'':'⋮⋮'}</span><span class="no">${i+1}</span><span class="thumb">${qMini(q)||esc(TY(typeOf(q)).i)}</span><span class="qt">${esc(qtTxt(q))}</span>${qaTxt(q)}<span class="pts">${ptsTxt(q)}</span><span class="tg">${WAS.has(q.id)?`<span class="wasT" title="To pytanie już było">✓ było ${wasIn(q).map(qzIco).join(' ')}</span>`:''}${qTags(q)}</span>${multiQ()?`<span class="qzs">${qzChips(q,'data-qtog')}</span>`:''}</div>`).join('')}</div>
    ${search?'':'<p class="sum">Przeciągnij ⋮⋮, żeby zmienić kolejność (w grze pytania lecą po kolei). <span class="dOnly">Przeciągnij pytanie na kategorię po lewej, żeby je przenieść.</span><span class="mOnly">Żeby przenieść pytanie, zaznacz je i wybierz „Przenieś do…”.</span></p>'}`
    :`<div class="empty"><b>0</b>${nW?'Wszystko, co tu było, jest już rozegrane.':search?'Nic nie znalazłem.':'Brak pytań. Kliknij „+ Pytanie”.'}</div>`}
  $('#center').innerHTML=h;
}

/* ---------- prawy panel ---------- */
let lastRK='';const rKey=()=>[rightMode,ed?.id,ed?.type,edC?.id,ed||edC?'':sel,nw()?curQz:''].join('|');
function drawRight(){
  const R=$('#right');if(!R)return;const rk0=lastRK;lastRK=rKey();if(nw()&&rk0!==lastRK)R.scrollTop=0;
  if(rightMode==='cat')return drawCatForm(R);
  if(ed)return drawQForm(R);
  if(nw())return nwSum(R);
  const c=catOf(sel);
  R.innerHTML=`<div class="empty" style="margin:auto"><b>👈</b>Kliknij pytanie, żeby je edytować${c?`,<br>albo dodaj nowe do „${esc(c.name)}”.<br><br><button type="button" class="btn red" id="addQ2">+ Pytanie</button>`:'.'}</div>`;
}
function newQ(type,cat){const c=catOf(cat),def=c?.def||'';
  const d={cat,text:type==='nitka'?(def||'Co to jest?'):type==='music'||type==='rev'?(def||'Jaka to melodia?'):type==='video'?(def||'Co się stanie?'):type==='trzy'?(def||'Jakie trzy powiedzenia tu siedzą?'):type==='szp'?(def||'Kto jest szpiegiem?'):type==='globus'||type==='skala'||type==='gluchy'||type==='podaj'||CEL[type]?'':def,answer:'',note:'',hint:'',points:type==='draw'||type==='mina'||type==='rys'||type==='znik'||type==='globus'||type==='stoper'||type==='podaj'||CEL[type]?2:catPts(cat),ends:type==='skala'||type==='kolej'?['','']:null,kraj:null,cel:null,geo:null,zoom:type==='zoom'?{x:.5,y:.5}:null,imageId:null,answerImageId:null,audioId:null,audioRev:type==='rev',audioStart:0,audioVideo:false,audioAnsStart:0,audioCytEnd:0,videoId:null,videoStart:0,videoStop:0,ansVideoId:null,ansVideoStart:0,ytId:null,ytStart:0,wrong:type==='abcd'?['','','']:null,items:C4.includes(type)||type==='szp'||type==='kolej'||type==='pole'||type==='czarna'||type==='podaj'?[]:null,unit:'',about:false,quizzes:curZ()&&multiQ()?[curZ().id]:newQz(),createdAt:Date.now()};
  ed={id:null,type,d,saved:''};selQ=null;rightMode='q';render();drawRight();if(!isM())setTimeout(()=>$('#fText')?.focus(),50)}
// Karaoke: na jednej piosence zaznacza się cytat (początek i koniec) i miejsce, od którego po cytacie leci teledysk
function karForm(d){const V=d.audioVideo,A=+d.audioStart||0,E=+d.audioCytEnd||0,N=+d.audioAnsStart||0,cyt=E>A,co=V?'Teledysk':'Dalej',nu=(k,o)=>!o?'':`<span class="nud"><button type="button" class="btn sm" data-nud="${k}|-0.2" aria-label="Wcześniej o 0,2 sekundy">−0,2</button><button type="button" class="btn sm" data-nud="${k}|0.2" aria-label="Później o 0,2 sekundy">+0,2</button></span>`;
  return `<div class="f karF"><div class="l">Cytat i ${V?'teledysk':'dalszy ciąg'} <small>(puść piosenkę wyżej i klikaj w dobrym momencie)</small></div>
<div class="tl"><button type="button" class="btn sm" data-mark="audioStart"><b>1</b> Cytat od tutaj</button><b>${mm1(A)}</b>${nu('audioStart',1)}</div>
<div class="tl"><button type="button" class="btn sm" data-mark="audioCytEnd"><b>2</b> Cytat do tutaj</button><b${cyt?'':' class="no"'}>${cyt?mm1(E):'nie ustawiony'}</b>${nu('audioCytEnd',cyt)}</div>
<div class="tl"><button type="button" class="btn sm" data-mark="audioAnsStart"><b>3</b> ${co} od tutaj</button><b${N?'':' class="no"'}>${N?mm1(N):cyt?'zaraz po cytacie':mm1(V?0:A)}</b>${N&&cyt?'<button type="button" class="btn sm x" data-kar0="1">✕</button>':''}</div>
<div class="tl karP"><button type="button" class="btn sm" data-karp="cyt" ${cyt?'':'disabled'}>▶ Cytat${cyt?` ${(E-A).toFixed(1).replace('.',',')} s`:''}</button><button type="button" class="btn sm" data-clip="audioStart|1">▶ Podpowiedź</button><button type="button" class="btn sm" data-karp="dalej">▶ ${co}</button></div>
<div class="sum">${cyt?`Po odpowiedzi TV puści ten cytat, a słowa zapalą się po kolei. Potem ${V?'wejdzie teledysk':'poleci dalej sama piosenka'}. Podpowiedź 1 s gra od początku cytatu.`:`Zaznacz koniec cytatu, żeby po odpowiedzi TV najpierw puścił cytat ze słowami. Bez tego ${V?'od razu wejdzie teledysk':'poleci sama piosenka'}.`}${V?'':' <b>Ten plik nie ma obrazu.</b> Jeśli chcesz teledysk, wgraj mp4.'}</div></div>`}
const QDEF={text:'',answer:'',note:'',hint:'',points:1,geo:null,zoom:null,imageId:null,answerImageId:null,audioId:null,audioRev:false,audioStart:0,audioVideo:false,audioAnsStart:0,audioCytEnd:0,videoId:null,videoStart:0,videoStop:0,ansVideoId:null,ansVideoStart:0,ytId:null,ytStart:0,wrong:null,items:null,ends:null,kraj:null,cel:null,unit:'',about:false,quizzes:null};
function openQ(id){flush();const q=qs.find(x=>x.id===id);if(!q)return;const {id:_,...d}=q;ed={id,type:typeOf(q),d:{...QDEF,...JSON.parse(JSON.stringify(d))},saved:'ok'};selQ=id;rightMode='q';render();drawRight()}
// zmiana rodzaju: plik, którego nowy rodzaj nie używa, znika z pytania; po powrocie do poprzedniego rodzaju wraca
const T_FILES={text:[],img:['imageId'],abcd:['imageId'],zoom:['imageId'],music:['audioId'],rev:['audioId'],video:['videoId']};
function swapMedia(t){const K=T_FILES[t];if(!K)return;const M=ed.stash=ed.stash||{};for(const k of ['imageId','audioId','videoId']){if(!K.includes(k)){if(ed.d[k]){M[k]=ed.d[k];ed.d[k]=null}}else if(!ed.d[k]&&M[k])ed.d[k]=M[k]}}
function pickType(cat,cb){const rec=suggestType(cat);const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="pk"><h2>Jakie pytanie dodajesz?</h2><p>Formularz pokaże tylko to, co potrzebne. Podpowiadam rodzaj pasujący do kategorii „${esc(catOf(cat)?.name||'')}”.</p><div class="types">${TYPES.map(t=>`<button type="button" class="ty${t.k===rec?' rec':''}" data-ty="${t.k}">${t.k===rec?'<span class="tag">PODPOWIEDŹ</span>':''}<b>${t.i}</b><h4>${esc(t.n)}</h4><span>${esc(t.d)}</span></button>`).join('')}</div><div style="text-align:right;margin-top:14px"><button type="button" class="btn" data-ty="">Anuluj</button></div></div>`;
  o.onclick=e=>{const b=e.target.closest('[data-ty]');if(e.target===o||b){o.remove();document.removeEventListener('keydown',k);if(b?.dataset.ty)cb(b.dataset.ty)}};
  const k=e=>{if(e.key==='Escape'){o.remove();document.removeEventListener('keydown',k)}};document.addEventListener('keydown',k);document.body.append(o)}

const F={
 // wiersze pytania: k = rodzaj, H = opisy pól, W = szerokości kolumn
 rows:(k,l,H,W,a=0,b=C4N[k])=>`<div class="f"><div class="l">${l}</div><div class="itL">${Array.from({length:b-a},(_,x)=>{const i=a+x,r=(ed.d.items||[])[i],A=Array.isArray(r)?r:[r];return `<div class="itR" style="grid-template-columns:18px ${W}"><i>${x+1}</i>${H.map((h,j)=>`<input class="in" data-it="${i}|${j}" aria-label="${x+1}. ${esc(h)}" placeholder="${x?'':esc(h)}"${/^\d/.test(h)?' inputmode="decimal"':''} value="${esc(A[j]??'')}">`).join('')}</div>`}).join('')}</div></div>`,
 text:(l,h='')=>`<div class="f"><label for="fText">${l} ${h}</label><textarea class="in" id="fText" data-k="text"${ed.type==='tylem'?' style="min-height:112px"':ed.type==='gp'?' style="min-height:150px"':ed.type==='tabu'?' style="min-height:230px" placeholder="Kac: piwo, głowa, rano, wódka, pić"':ed.type==='gluchy'?' style="min-height:230px" placeholder="Teściowa na nartach"':ed.type==='podaj'?' placeholder="Podaj mi majzel!"':''}>${esc(ed.d.text)}</textarea></div>`,
 ans:(l='Odpowiedź',h='<small>(widzisz ją tylko Ty)</small>',ph='')=>`<div class="f"><label for="fAns">${l} ${h}</label><input class="in" id="fAns" data-k="answer" value="${esc(ed.d.answer)}" placeholder="${esc(ph)}"></div>`,
 pts:(L=[1,2,3,5])=>`<div class="f"><div class="l">Punkty</div><div class="seg" id="fPts">${L.map(p=>`<button type="button" data-p="${p}" class="${(+ed.d.points||1)===p?'on':''}">${p}</button>`).join('')}</div></div>`,
 note:(l='Notatka dla Ciebie <small>(żart, podpowiedź, TV jej nie pokazuje)</small>')=>`<div class="f"><label for="fNote">${l}</label><input class="in" id="fNote" data-k="note" value="${esc(ed.d.note)}"></div>`,
 img:(k='imageId',l='Zdjęcie',zoom=false)=>`<div class="f"><div class="l">${l}</div>${ed.d[k]?`<div class="media" ${zoom?'id="zImg" style="cursor:crosshair"':''}><img src="${esc(ZQ.imgUrl(ed.d[k]))}" alt="">${zoom&&ed.d.zoom?'<i class="zpin" hidden></i>':''}<button type="button" class="btn sm x" data-rm="${k}">✕ Usuń</button></div>`:`<label class="drop" data-drop="${k}">Kliknij albo upuść tu zdjęcie<input type="file" accept="image/*" data-file="${k}" hidden></label>`}</div>`,
 ends:(l,a,b)=>`<div class="f"><div class="l">${l}</div><div class="row2 ends">${[a,b].map((p,i)=>`<input class="in" data-end="${i}" aria-label="${i?'Prawy':'Lewy'} koniec" placeholder="${esc(p)}" value="${esc(ed.d.ends?.[i]??'')}">`).join('')}</div></div>`,
 file:(k,l,acc,hint)=>`<div class="f"><div class="l">${l}</div>${ed.d[k]?`<div class="media${/audio/.test(acc)&&!ed.d.audioVideo?' au':''}"><video id="v_${k}" src="${esc(ZQ.imgUrl(ed.d[k]))}" controls preload="metadata" style="${/audio/.test(acc)&&!ed.d.audioVideo?'max-height:60px':''}"></video><button type="button" class="btn sm x" data-rm="${k}">✕ Usuń</button></div>`:`<label class="drop" data-drop="${k}">${hint}<input type="file" accept="${acc}" data-file="${k}" hidden></label>`}</div>`,
};
const qzF=d=>seenQz().map(z=>{const on=plays(d,z);return `<button type="button" class="qzc${on?' on':''}" data-edqz="${esc(z.id)}" style="${qzCol(z)}" aria-pressed="${on}"><i>${qzIco(z)}</i><span>${esc(z.name)}</span></button>`}).join('');
function drawQForm(R){
  const t=TY(ed.type),d=ed.d,c=catOf(d.cat),q=ed.id?qs.find(x=>x.id===ed.id):null;
  const need=t.flag&&!(Array.isArray(t.flag)?t.flag.some(f=>cF(c,f)):cF(c,t.flag));
  const N=nw(),catSel=`<select class="in" id="fCat" aria-label="Kategoria">${cats.filter(x=>!x.parent||!catOf(x.parent)).map(t=>`<option value="${esc(t.id)}"${t.id===d.cat?' selected':''}>${esc(t.name)}</option>`+kids(t.id).map(k=>`<option value="${esc(k.id)}"${k.id===d.cat?' selected':''}>   › ${esc(k.name)}</option>`).join('')).join('')}</select>`;
  const wasF=()=>{const w=wasIn(d);return `<label class="chk wasF"><input type="checkbox" id="fWas"${isWas(d)?' checked':''}> <span>✓ Rozegrane <small>${w.length?`(było w: ${w.map(z=>qzIco(z)+' '+esc(z.name)).join(', ')})`:'(chowa się na liście)'}</small></span></label>`};
  let h=N?nwFormTop(t,catSel):`<div class="rh"><button type="button" class="btn mOnly" data-mback>‹ Wróć</button><h2>${ed.id?'Pytanie '+(visibleQs().findIndex(x=>x.id===ed.id)+1||''):'Nowe pytanie'}</h2><span class="saved${ed.saved==='ok'?' ok':''}" id="saved">${ed.saved==='ok'?'zapisane ✓':ed.saved==='busy'?'zapisuję…':ed.id?'':'zapisze się samo, jak coś wpiszesz'}</span></div>
  <div class="tyh" id="chType">${t.i} ${esc(t.n)}<small>zmień rodzaj ▾</small></div>`;
  h+=`${need?`<div class="warn">Ta kategoria nie jest ustawiona jako „${esc(t.n)}”, więc w grze pytanie zadziała jak zwykłe. Zmień tryb w ✏️ Ustawieniach kategorii.</div>`:''}
  <div class="tvp" id="tvp"></div>`;
  const ty=ed.type,fin=cF(c,'fin');
  if(ty==='text')h+=F.text('Pytanie')+F.ans()+F.pts()+F.img('answerImageId','Obrazek po odpowiedzi <small>(opcjonalnie)</small>')+F.note();
  else if(ty==='img')h+=F.img('imageId','Zdjęcie')+F.text('Pytanie')+F.ans()+F.pts()+F.img('answerImageId','Obrazek po odpowiedzi <small>(np. aktualny herb, obróci się)</small>')+F.note();
  else if(ty==='abcd')h+=(fin?'<div class="sum">To pytanie gra tylko w ostatniej rundzie. Każdy odpowiada na swoim telefonie, a dobra odpowiedź to krok bliżej tronu.</div>':F.img('imageId','Zdjęcie <small>(opcjonalnie)</small>'))+F.text('Pytanie')+F.ans('Dobra odpowiedź','<small>(litery A, B, C, D gra miesza sama)</small>')+`<div class="f"><div class="l">Złe odpowiedzi <small>(${fin?'wpisz trzy':'od jednej do trzech'})</small></div>${[0,1,2].map(i=>`<input class="in" style="margin-bottom:6px" data-w="${i}" aria-label="Zła odpowiedź ${i+1}" value="${esc((d.wrong||[])[i]||'')}">`).join('')}</div>`+(fin?'':F.pts()+F.img('answerImageId','Obrazek po odpowiedzi <small>(opcjonalnie, np. ta rzecz w użyciu)</small>'))+F.note();
  else if(ty==='zoom')h+=F.img('imageId','Zdjęcie <small>(kliknij na zdjęciu, od którego miejsca ma być zbliżenie)</small>',true)+(d.imageId&&d.zoom?`<div class="f"><div class="l">Dokładnie tak pokaże TV: 3, 2, 1, 0 pkt</div><div class="zlv">${[[14,3],[7,2],[3.5,1],[1,0]].map(([s,p])=>`<div><div class="w"><img src="${esc(ZQ.imgUrl(d.imageId))}" data-z="${s}" alt=""></div>${p} pkt</div>`).join('')}</div></div>`:'')+F.text('Pytanie')+F.ans()+F.img('answerImageId','Obrazek po odpowiedzi <small>(opcjonalnie)</small>')+F.note();
  else if(ty==='music'||ty==='rev')h+=F.file('audioId','Piosenka <small>(mp3, albo mp4 z teledyskiem)</small>','audio/*,video/*,.mp4','Kliknij albo upuść tu mp3 / mp4')+(d.audioId?`<div class="f"><div class="l">Fragment pytania</div><div class="tl"><button type="button" class="btn sm" data-mark="audioStart">⏱ Start tutaj</button><b>od ${mm1(d.audioStart)}</b></div><div class="tl">Tak zagra TV: ${(ty==='rev'?[3,5,10]:[1,3,5]).map(n=>ty==='rev'?`<button type="button" class="btn sm" data-revplay="${n}">🔄 ${n} s</button>`:`<button type="button" class="btn sm" data-clip="audioStart|${n}">▶ ${n} s</button>`).join('')}${ty==='rev'?`<button type="button" class="btn sm" data-clip="audioStart|10">▶ To samo normalnie</button>`:''}</div>${ty==='rev'?`<div class="sum">TV bierze kawałek od ${mm1(d.audioStart)} i puszcza go od tyłu: 3, 5 albo 10 sekund.</div>`:''}</div>${d.ansVideoId?'':`<div class="f"><div class="l">${d.audioVideo?'Po odpowiedzi leci teledysk z tego pliku':'Po odpowiedzi leci piosenka (20 s)'}</div><div class="tl"><button type="button" class="btn sm" data-mark="audioAnsStart">⏱ Odpowiedź od tutaj</button><b>od ${mm1(d.audioVideo?d.audioAnsStart:d.audioAnsStart||d.audioStart)}</b><button type="button" class="btn sm" data-clip="audioAnsStart|8">▶ Odsłuchaj</button></div></div>`}`:'')+F.ans('Odpowiedź','<small>(wpisze się sama z nazwy pliku)</small>','Wykonawca – Tytuł')+`<div class="f"><div class="l">Punkty</div><div class="sum">${ty==='rev'?'Od tyłu: 3 s = 3 pkt, 5 s = 2 pkt, 10 s = 1 pkt':'1 s = 3 pkt, 3 s = 2 pkt, 5 s = 1 pkt'} (ustawiasz na pilocie w trakcie gry)</div></div>`+(d.audioVideo?'':F.file('ansVideoId','Teledysk po odpowiedzi <small>(opcjonalnie, osobny plik mp4)</small>','video/*','Kliknij albo upuść tu mp4')+(d.ansVideoId?`<div class="tl"><button type="button" class="btn sm" data-mark="ansVideoStart">⏱ Teledysk od tutaj</button><b>od ${mm1(d.ansVideoStart)}</b><button type="button" class="btn sm" data-clip="ansVideoStart|8">▶ Odsłuchaj</button></div>`:''))+F.img('answerImageId','Okładka po odpowiedzi <small>(opcjonalnie)</small>')+`<div class="f"><label for="fText">Tekst na TV <small>(np. Jaka to melodia?)</small></label><input class="in" id="fText" data-k="text" value="${esc(d.text)}"></div>`+F.note();
  else if(ty==='lyrics')h+=F.text('Fragment tekstu','<small>(każda linijka osobno, pokaże się jak cytat)</small>')+F.ans('Odpowiedź','','Wykonawca – Tytuł')+`<div class="f"><label for="fHint">Podpowiedź słowna <small>(−1 pkt)</small></label><input class="in" id="fHint" data-k="hint" value="${esc(d.hint)}" placeholder="Np. Wokalista ma ksywę od ptaka"></div>`+F.file('audioId','Piosenka <small>(mp4 z teledyskiem albo mp3)</small>','audio/*,video/*,.mp4','Kliknij albo upuść tu mp4 / mp3')+(d.audioId?karForm(d):'')+`<div class="sum">Czytasz Ty, a słowa pojawiają się na TV. Za 3 pkt od razu, każda podpowiedź −1 pkt. Pudło = minus tyle, ile było do wzięcia.</div>`+F.note();
  else if(ty==='video')h+=F.file('videoId','Filmik <small>(max 50 MB)</small>','video/*','Kliknij albo upuść tu filmik')+(d.videoId?`<div class="f"><div class="l">Gdzie zacząć i gdzie zatrzymać</div><div class="tl"><button type="button" class="btn sm" data-mark="videoStart">⏱ Start tutaj</button><b>${mmss(d.videoStart)}</b><button type="button" class="btn sm" data-mark="videoStop">⏸ Stop tutaj</button><b>${d.videoStop?mmss(d.videoStop):'nie ustawiony'}</b></div></div>`:'')+F.text('Pytanie')+F.ans()+F.pts()+F.note();
  else if(ty==='faces')h+=F.img('imageId','Zdjęcie zmiksowanych twarzy')+F.text('Pytanie')+F.ans('Czyje to twarze?','<small>(imiona)</small>')+`<div class="sum">Punkty: 4 twarze = 3 pkt, 3 = 2, 2 = 1, 1 = 0.</div>`+F.img('answerImageId','Zdjęcie po odpowiedzi <small>(np. prawdziwe twarze, pokaże się paskami)</small>')+F.note();
  else if(ty==='trzy')h+=F.img('imageId','Obrazek')+`<div class="f"><div class="l">Powiedzenia na tym obrazku <small>(każde w osobnym polu)</small></div>${[0,1,2].map(i=>`<input class="in" style="margin-bottom:6px" data-tri="${i}" aria-label="Powiedzenie ${i+1}" placeholder="${['Np. Baba z wozu, koniom lżej','Drugie powiedzenie','Trzecie powiedzenie'][i]}" value="${esc(String(d.answer||'').split('\n')[i]||'')}">`).join('')}</div><div class="sum">Każde odgadnięte to 1 pkt, więc komplet daje 3. Na pilocie klikasz to, co gracz powiedział, i od razu widać to na TV.</div>`+F.note();
  else if(ty==='vote')h+=F.text('Pytanie','<small>(np. Kto z nas pierwszy zaśnie na imprezie?)</small>')+`<div class="sum">Bez punktów. Każdy głosuje telefonem, wygrany kręci kołem kary.</div>`+F.note();
  else if(ty==='num')h+=F.text('Pytanie')+F.ans('Prawidłowa liczba','','Np. 1966')+F.pts()+exSum('co do sztuki')+F.note();
  else if(ty==='map'){h+=F.text('Pytanie','<small>(np. Gdzie leży Pcim?)</small>')+`<div class="f"><div class="l">Prawidłowe miejsce <small>(kliknij na mapie)</small></div><div id="fMap"></div><div class="sum">${d.geo?`Zaznaczone: ${d.geo.lat.toFixed(3)}, ${d.geo.lon.toFixed(3)}`:'Nie zaznaczono jeszcze miejsca'}</div></div>`+F.ans('Odpowiedź na TV','','Np. Pcim, małopolskie')+F.pts()+exSum('do 10 km od celu')+F.note()}
  else if(ty==='duel')h+=F.text('Temat do wymieniania','<small>(np. Wymieniajcie kluby Ekstraklasy)</small>')+F.ans('Przykładowe odpowiedzi','<small>(dla Ciebie)</small>')+F.pts()+F.note();
  else if(ty==='bomb')h+=F.text('Temat','<small>(np. Marki samochodów)</small>')+`<div class="sum">Bez punktów. Na kim wybuchnie, ten kręci kołem kary.</div>`+F.note();
  else if(ty==='draw')h+=F.text('Hasło do narysowania')+`<div class="sum">Zgadujący dostaje 2 pkt, rysujący 1 pkt.</div>`+F.note();
  else if(ty==='mina')h+=F.text('Mina do zrobienia','<small>(np. Właśnie widzisz rachunek za wesele)</small>')+F.pts([1,2,3])+`<div class="sum">Każdy robi selfie telefonem, potem głosowanie. Punkty dostaje najlepsza mina.</div>`+F.note();
  else if(ty==='rys')h+=F.text('Co rysują','<small>(wszyscy to samo)</small>')+F.pts([1,2,3])+`<div class="sum">Każdy ma 30 sekund na swoim telefonie, potem głosowanie. Punkty dostaje najlepszy rysunek.</div>`+F.note();
  else if(ty==='tele')h+=F.text('Temat','<small>(np. Co Polak zawsze bierze na wakacje?)</small>')+`<div class="sum">Dwie osoby wpisują po 5 słów. Każde wspólne słowo to 1 pkt dla obu. Ta sama para nie gra dwa razy z rzędu.</div>`+F.note();
  else if(ty==='tylem')h+=F.text('Hasła','<small>(każde w osobnej linijce, najlepiej 3)</small>')+`<div class="sum">60 sekund na wszystkie. Każde zgadnięte hasło to 1 pkt, więc ile haseł, tyle punktów do wzięcia.</div>`+F.note();
  else if(ty==='szp')h+=F.ans('Miejsce','<small>(widzą je wszyscy oprócz szpiega)</small>','Np. 🏋️ Siłownia')+`<div class="f"><label for="fSpq">Twoje pytania o to miejsce <small>(każde w osobnej linijce, mogą zostać puste)</small></label><textarea class="in" id="fSpq" data-spq style="min-height:150px" placeholder="Np. Po czym poznać, że ktoś jest tam pierwszy raz?">${esc((d.items||[]).join('\n'))}</textarea></div><div class="sum">Gra miesza je z gotowymi pytaniami, które pasują do każdego miejsca. Pytanie widać na TV, więc nie może zdradzać miejsca. Wskazanie szpiega: +3 albo −3 pkt. Szpieg zgaduje miejsce: +4 albo −4 pkt. Po pierwszej próbie, dobrej czy złej, runda się kończy.</div>`+F.note();
  else if(ty==='gp')h+=F.text('Hasła','<small>(jedno słowo w linijce, najlepiej 5)</small>')+`<div class="sum">60 sekund na wszystkie. Jedna osoba opisuje hasła tylko słowami na P, druga zgaduje. Ile haseł zgadną, tyle punktów dostają obie. Ta sama para nie gra dwa razy z rzędu.</div>`+F.note();
  else if(ty==='ank')h+=F.text('Pytanie','<small>(np. Co robisz na kacu?)</small>')+F.rows(ty,'Odpowiedzi na tablicy <small>(od 3 do 5, obok ile osób na 100 tak powiedziało)</small>',['Odpowiedź','34'],'1fr 68px')+`<div class="sum">Kolejność na TV gra ustawi sama, od największej liczby. Najczęstsza odpowiedź to 3 pkt, druga 2 pkt, reszta po 1. Trzy pudła kończą rundę.</div>`+F.note();
  else if(ty==='znik')h+=F.text('Co to za miejsce','<small>(np. Stół po imprezie)</small>')+F.rows(ty,'Rzeczy <small>(od 6 do 12, najpierw emoji, potem nazwa)</small>',['🍺','Piwo'],'58px 1fr')+F.pts([1,2,3])+`<div class="sum">Gra sama miesza kolejność i sama wybiera, co zniknie, więc za każdym razem jest inaczej. Emoji na komputerze: klawisz Windows i kropka.</div>`+F.note();
  else if(ty==='wiem')h+=F.text('Pytanie','<small>(np. Co ma więcej metrów wysokości?)</small>')+F.rows(ty,'Rzeczy <small>(najlepiej 6: emoji, nazwa, liczba)</small>',['🗼','Wieża Eiffla','330'],'52px 1fr 86px')+`<div class="row2"><div class="f"><label for="fUnit">Jednostka</label><input class="in" id="fUnit" data-k="unit" value="${esc(d.unit||'')}" placeholder="Np. m, kg, zł"></div><div class="f"><div class="l">Liczby</div><label class="chk"><input type="checkbox" id="fAbout"${d.about?' checked':''}> z dopiskiem „około”</label></div></div><div class="sum">Gra idzie po kolei: druga rzecz kontra pierwsza, trzecia kontra druga i tak dalej. Etap 1 to 1 pkt, etap 5 to 5 pkt, a pudło zabiera tyle samo. Sąsiednie liczby nie mogą być równe.</div>`+F.note();
  else if(ty==='nitka')h+=F.ans('Hasło do odgadnięcia','','Np. Kac')+F.rows(ty,'Podpowiedzi <small>(4, od najtrudniejszej do najłatwiejszej)</small>',['Podpowiedź'],'1fr')+F.text('Pytanie na TV','<small>(np. Co to jest?, Kto to?, Jaki to film?)</small>')+`<div class="sum">Pierwsza podpowiedź to gra za 4 pkt, każda następna o 1 pkt mniej. Pudło zabiera tyle, o ile się gra.</div>`+F.note();
  else if(ty==='malarz')h+=F.text('Temat','<small>(widzą go wszyscy, też malarz, np. Impreza rodzinna)</small>')+F.ans('Hasło','<small>(dostają je na telefon wszyscy oprócz malarza)</small>','Np. Wesele')+`<div class="sum">Każdy dorysowuje po jednej kresce do wspólnego obrazka, potem głosowanie. Kto wskaże malarza, dostaje 3 pkt. Jeśli malarz się nie wyda, 3 pkt dostaje on.</div>`+F.note();
  else if(ty==='skala')h+=F.ends('Dwa końce skali <small>(przeciwieństwa)</small>','Np. Obciach','Np. Szpan')+`<div class="sum">Miejsce celu gra losuje sama, za każdym razem inne. Jedna osoba widzi cel i mówi skojarzenie, reszta ustawia wskazówki na telefonach. Najbliższa wskazówka to 3 pkt. Jeśli ktoś trafi w sam cel, 3 pkt dostaje też osoba, która podpowiadała.</div>`+F.note();
  else if(ty==='tabu')h+=F.text('Hasła i zakazane słowa','<small>(jedno hasło w linijce: hasło, dwukropek, pięć słów po przecinku)</small>')+`<div class="sum">Najlepiej 5 haseł, na wszystkie jest 60 sekund. Każde zgadnięte to 1 pkt dla obu osób. Osoba, która zgaduje, siada tyłem do TV. Ta sama para nie gra dwa razy z rzędu.</div>`+F.note();
  else if(ty==='kolej')h+=F.text('Pytanie','<small>(np. Ustaw filmy od najstarszego)</small>')+F.ends('Podpisy na TV <small>(z lewej i z prawej)</small>','Np. najstarszy','Np. najnowszy')+F.rows(ty,'Pięć rzeczy <small>(wpisz w dobrej kolejności: emoji, nazwa, wartość)</small>',['🎬','Miś','1980'],'52px 1fr 104px')+`<div class="sum">Gra sama miesza kolejność. Wartość (rok, waga, cena) TV pokaże dopiero po odpowiedzi. Komplet to 3 pkt, dwie rzeczy zamienione miejscami to 1 pkt, gorzej −1 pkt.</div>`+F.note();
  else if(ty==='globus')h+=`<div class="f"><label for="fKraj">Państwo</label><select class="in" id="fKraj"><option value="">${window.ZQ_SWIAT?'wybierz z listy':'wczytuję listę…'}</option>${krajL().map(c=>`<option value="${esc(c.id)}"${c.id===d.kraj?' selected':''}>${esc(c.name)}</option>`).join('')}</select></div>`+F.text('Pytanie na TV','<small>(wpisze się samo)</small>')+F.pts([1,2,3])+`<div class="sum">Każdy kręci globusem na telefonie i stawia pinezkę. Punkty dostaje najbliższa. Pinezka w samym państwie to 0 km.</div>`+F.note();
  else if(ty==='stoper')h+=F.text('Zadanie','<small>(np. Zatrzymaj na 17 sekundach albo zagadka: Tyle sekund, ile miesięcy ma rok)</small>')+F.ans('Ile to sekund','<small>(od 5 do 90, TV pokaże to dopiero na końcu)</small>','Np. 12')+F.pts([1,2,3])+`<div class="sum">Zegar widać tylko przez 3 sekundy, potem każdy liczy w głowie i klika STOP na telefonie. Punkty dostaje ten, kto trafił najbliżej, a za trafienie do 0,1 s od celu jest 1 pkt więcej.</div>`+F.note();
  else if(ty==='pole')h+=F.text('Pytanie','<small>(np. Leżą nad Wisłą)</small>')+F.rows(ty,'Sześć dobrych pól <small>(pasują do pytania)</small>',['Kraków'],'1fr',0,6)+F.rows(ty,'Trzy miny 💣 <small>(nie pasują, ale brzmią podobnie)</small>',['Poznań'],'1fr',6,9)+`<div class="sum">Gra sama miesza pola. Każde dobre to 1 pkt, można przestać w każdej chwili. Mina zabiera tyle, o ile się gra: na pierwszym polu 1 pkt, na czwartym 4 pkt.</div>`+F.note();
  else if(ty==='gluchy')h+=F.text('Hasła','<small>(jedno w linijce, najlepiej 8)</small>')+`<div class="sum">Każdy dostaje inne hasło. Gdy graczy jest więcej niż haseł, gra dobierze brakujące z innych pytań tej kategorii. Hasło przetrwało: 1 pkt dla każdego, kto przy nim był.</div>`+F.note();
  else if(ty==='zkola')h+=F.ans('Hasło','<small>(zakryte na TV, najlepiej od 15 do 40 liter)</small>','Np. Gdzie kucharek sześć, tam nie ma co jeść')+F.text('Podpowiedź na TV','<small>(co to jest, np. Powiedzenie, Film na święta)</small>')+`<div class="sum">Gra cały stół po kolei. Trafiona spółgłoska dokłada do puli tyle, ile pokazało koło, samogłoska tylko się odsłania. Kto zgadnie hasło, bierze całą pulę, od 1 do 6 pkt. Złe hasło to −2 pkt.</div>`+F.note();
  else if(ty==='czarna')h+=F.text('Historia','<small>(widzą ją wszyscy, najlepiej 2 albo 3 zdania)</small>')+`<div class="f"><label for="fAns">Rozwiązanie <small>(widzisz je tylko Ty, TV pokaże je na końcu)</small></label><textarea class="in" id="fAns" data-k="answer" placeholder="Np. Miał czkawkę, a barman go wystraszył.">${esc(d.answer)}</textarea></div>`+F.rows(ty,'Dwie podpowiedzi <small>(jeśli chcesz, najpierw słabsza)</small>',['Barman wcale nie był zły'],'1fr')+`<div class="sum">Goście pytają, a Ty na pilocie klikasz „Tak”, „Nie” albo „Bez znaczenia”. Kto rozwiąże, dostaje 3 pkt, a każda podpowiedź zabiera z tego 1 pkt.</div>`+F.note();
  else if(CEL[ty]){const D=CEL[ty];h+=`<div class="f"><label for="fCel">${D.l}</label><select class="in" id="fCel"><option value="">${D.M()?'wybierz z listy':'wczytuję listę…'}</option>${celL(ty).map(([n,L])=>`<optgroup label="${n}">${L.map(([k,x])=>`<option value="${k}"${k===d.cel?' selected':''}>${esc(x)}</option>`).join('')}</optgroup>`).join('')}</select></div>`+F.text('Pytanie na TV','<small>(wpisze się samo, ale możesz zmienić na podchwytliwe)</small>')+F.ans('Nazwa po odpowiedzi','<small>(TV pokaże ją razem z miejscem)</small>',D.ph)+F.pts([1,2,3])+`<div class="sum">${D.s} Gdy nie trafi nikt, najbliższa osoba ma 1 pkt.</div>`+F.note('Ciekawostka <small>(krótka, TV pokaże ją pod nazwą)</small>')}
  else if(ty==='podaj')h+=F.text('Co woła','<small>(TV pokaże to obok zdjęć)</small>')+`<div class="f"><div class="l">Cztery zdjęcia <small>(pierwsze jest dobre, litery gra miesza sama)</small></div><div class="itL">${podL(d).map((a,i)=>`<div class="podR${i?'':' ok'}"><button type="button" class="podI" data-pod="${i}" aria-label="Zdjęcie ${i+1}">${a[1]?`<img src="${esc(ZQ.imgUrl(a[1]))}" alt="">`:'<span>+ zdjęcie</span>'}</button><div><small>${i?'Zła '+i:'✓ Dobra odpowiedź'}</small><input class="in" data-it="${i}|0" aria-label="Nazwa ${i+1}" placeholder="${['Majzel, czyli przecinak','Dłuto','Punktak','Łom'][i]}" value="${esc(a[0])}"></div></div>`).join('')}</div></div>`+F.pts([1,2,3])+`<div class="sum">Odpowiada jedna osoba: mówi literę, a Ty ją klikasz na pilocie. Nazwy TV pokaże dopiero po odpowiedzi.</div>`+F.note('Ciekawostka <small>(krótka, TV pokaże ją po odpowiedzi)</small>');
  if(!N){if(multiQ())h+=`<div class="f"><div class="l">W których quizach <small>(kliknij, żeby włączyć albo wyłączyć)</small></div><div class="qzs big">${qzF(d)}</div></div>`;
    if(ed.id)h+=wasF();
    h+=`<div class="f"><label for="fCat">Kategoria</label>${catSel}</div>`}
  h+=`<div class="foot">${ed.id?`<button type="button" class="btn" id="qDup">⧉ Duplikuj</button><button type="button" class="btn danger" id="qDel">🗑 Usuń</button>`:''}${N?'':'<button type="button" class="btn" id="qClose">Zamknij</button>'}</div>`;
  R.innerHTML=h;tvPrev();
  if(ty==='map'&&window.ZQ_GEO){const G=window.ZQ_GEO;let pin='';if(d.geo){const [x,y]=G.xy(d.geo.lat,d.geo.lon);pin=`<circle cx="${x}" cy="${y}" r="18" fill="#ffd23f" stroke="#fff" stroke-width="5"/>`}
    $('#fMap').innerHTML=G.svg(pin,'geoSvg');$('#geoSvg').onclick=e=>{ed.d.geo=G.pt(e,$('#geoSvg'));save();drawRight()}}
  const zi=$('#zImg');if(zi)zi.onclick=e=>{if(e.target.closest('button'))return;const im=zi.querySelector('img'),r=im.getBoundingClientRect(),f=picFit(im);if(!f)return;const in1=v=>Math.min(1,Math.max(0,v));ed.d.zoom={x:in1((e.clientX-r.left-f.ox)/f.w),y:in1((e.clientY-r.top-f.oy)/f.h),v:2};save();drawRight()};
  zoomFit(R);
}
// Zdjęcie w ramce (object-fit: contain): gdzie naprawdę leży i jak duże jest
function picFit(im){const bw=im.clientWidth,bh=im.clientHeight,iw=im.naturalWidth,ih=im.naturalHeight;if(!iw||!bw)return null;const k=Math.min(bw/iw,bh/ih);return{bw,bh,w:iw*k,h:ih*k,ox:(bw-iw*k)/2,oy:(bh-ih*k)/2}}
// Ten sam wzór co tvZoom w game.js: wybrany punkt ląduje na środku ekranu
function zoomFit(root){
  const z=ed?.d?.zoom;if(!z)return;const once=(im,f)=>{if(im.complete&&im.naturalWidth)f();else im.addEventListener('load',f,{once:true})};
  // na telefonie formularz jest jeszcze schowany, gdy zdjęcie jest już gotowe: czekamy, aż dostanie rozmiar
  const fit=(im,f,n=0)=>{const p=picFit(im);if(p)f(p);else if(n<90&&im.isConnected)requestAnimationFrame(()=>fit(im,f,n+1))};
  root.querySelectorAll('img[data-z]').forEach(im=>once(im,()=>fit(im,f=>{const s=+im.dataset.z;im.style.transformOrigin='0 0';im.style.transform=s>1?`translate(${f.bw/2-(f.ox+z.x*f.w)*s}px,${f.bh/2-(f.oy+z.y*f.h)*s}px) scale(${s})`:'none'})));
  const pin=root.querySelector('.zpin'),im=pin?.parentNode.querySelector('img');if(im)once(im,()=>fit(im,f=>{pin.style.left=im.offsetLeft+f.ox+z.x*f.w+'px';pin.style.top=im.offsetTop+f.oy+z.y*f.h+'px';pin.hidden=false}));
}
// Globus: mapa świata dochodzi dopiero przy takim pytaniu. Nazwy w liczbie mnogiej dostają „leżą”.
let swP=null;const swiat=()=>window.ZQ_SWIAT?Promise.resolve():swP||(swP=new Promise((ok,no)=>{const s=document.createElement('script');s.src='swiat.js?v='+VER;s.onload=ok;s.onerror=()=>{swP=null;no()};document.head.append(s)}));
const krajL=()=>(window.ZQ_SWIAT?.list||[]).slice().sort((a,b)=>a.name.localeCompare(b.name,'pl'));
const krajQ=n=>`Gdzie ${/^(Niemcy|Włochy|Chiny|Węgry|Czechy|Indie|Filipiny|Malediwy|Seszele|Bahamy|Bermudy|Kajmany|Komory|Falklandy|Mariany|Wyspy|Zjednoczone|Stany|Brytyjskie Wyspy|Francuskie)/.test(n)?'leżą':'leży'} ${n}?`;
// Gry z pinezką: lista miejsc dochodzi dopiero przy takim pytaniu, a podgląd pokazuje miejsce z bliska tak jak TV po odpowiedzi
const skrypt={},dolacz=(src,jest)=>jest()?Promise.resolve():skrypt[src]||(skrypt[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src+'?v='+VER;s.onload=ok;s.onerror=()=>{skrypt[src]=null;no()};document.head.append(s)}));
const mala=n=>n[0].toLowerCase()+n.slice(1);
const CEL={
 cialo:{l:'Miejsce na ciele',src:'cialo/miejsca3d.js',M:()=>window.ZQ_M3,min:'cialo/3d/min/',ph:'Np. Śledziona',G:[['Kości',m=>m.w==='kosci'],['Mięśnie',m=>m.w==='miesnie'],['Narządy',m=>m.w==='narzady']],s:'Każdy stawia na telefonie pinezkę na postaci w gaciach. Trafienie (też do 1,5 cm obok) daje punkty każdemu, kto trafił.',
  q:n=>`Gdzie ${/^(Nerki|Nadnercza|Żebra|Kręgi|Zęby)/.test(n)?'są':'jest'} ${mala(n)}?`},
 dom:{l:'Miejsce w domu',src:'dom/miejsca.js',M:()=>window.ZQ_DOM_M,min:'dom/min/',ph:'Np. Murłata',G:[['Na zewnątrz',m=>!m.pz],['Więźba, po zdjęciu dachu',m=>m.pz===1],['W środku',m=>m.pz===2]],s:'Każdy kręci na telefonie domem, może zdjąć dach albo zajrzeć do środka, i stawia pinezkę. Trafienie daje punkty każdemu, kto trafił.',
  q:n=>`Gdzie ${/^(Szprosy|Rynhaki|Kotwy|Kleszcze|Tralki)/.test(n)?'są':'jest'} ${mala(n).replace(/, czyli .*/,'')}?`},
 buzia:{l:'Miejsce na buzi',src:'buzia/miejsca.js',M:()=>window.ZQ_BUZ_M,min:'buzia/min/',ph:'Np. Bronzer',G:[['Makijaż',(m,k)=>BZ_K.includes(k)],['Zmarszczki i części twarzy',(m,k)=>!BZ_K.includes(k)&&!BZ_P.includes(k)],['Kolczyki',(m,k)=>BZ_P.includes(k)]],s:'Każdy kręci na telefonie buzią i stawia pinezkę. Trafienie daje punkty każdemu, kto trafił.',
  q:(n,k)=>BZ_P.includes(k)||BZ_R.includes(k)?`Gdzie się robi ${mala(n)}?`:BZ_K.includes(k)?`Gdzie idzie ${mala(n)}?`:`Gdzie ${/^(Brwi|Kurze|Królicze|Poduszeczki|Zmarszczki)/.test(n)?'są':'jest'} ${mala(n)}?`}};
const BZ_K=['rozswietlacz','bronzer','roz','korektor','konturowka','szminka','eyeliner','cien','aegyo','foxy','bok_nosa'],BZ_P=['monroe','medusa','septum','helix','tragus','nostril','bridge','labret','snake','rook','daith','conch','antitragus','industrial','snug'],BZ_R=['aegyo','foxy','bok_nosa','lipflip'];
const celL=t=>{const M=CEL[t].M();return M?CEL[t].G.map(([n,f])=>[n,Object.keys(M).filter(k=>f(M[k],k)).map(k=>[k,M[k].n]).sort((a,b)=>a[1].localeCompare(b[1],'pl'))]):[]};
const celN=(t,k)=>(CEL[t].M()?.[k]?.n||'').replace(/ \(.*/,''),celQ=(t,k)=>CEL[t].q(celN(t,k),k);
const celPic=(t,k)=>`<div class="celP${t==='cialo'?'':' kw'}">${CEL[t].M()?.[k]?`<img src="${CEL[t].min+k}.webp" alt="">`:''}</div>`;
// Podaj mi: gotowe zdjęcia z gry (narzedzia/lista.js) albo własne z telefonu i komputera
const narz=()=>dolacz('narzedzia/lista.js',()=>window.ZQ_NARZ),podNaz=u=>(window.ZQ_NARZ||[]).find(x=>`narzedzia/${x[0]}.webp`===u);
function podSet(i,u,x){const L=podL(ed.d),byl=podNaz(L[i][1]);if(x&&(!L[i][0]||byl&&L[i][0]===byl[1]))L[i][0]=x[1];if(x&&!i&&(!ed.d.text.trim()||byl&&ed.d.text===`Podaj mi ${byl[3]}!`))ed.d.text=`Podaj mi ${x[3]}!`;L[i][1]=u;ed.d.items=L;save();drawRight()}
async function podPick(i){try{await narz()}catch{return toast('Nie udało się wczytać zdjęć. Odśwież stronę.')}if(ed?.type!=='podaj')return;
  const my=ed,uz=podL(ed.d).map(a=>a[1]),o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="pk"><h2>${i?'Zdjęcie do złej odpowiedzi':'Zdjęcie dobrej odpowiedzi'}</h2><p>Wybierz gotowe albo wgraj swoje.</p><label class="drop">📷 Wgraj swoje zdjęcie<input type="file" accept="image/*" data-podf hidden></label>${[['n','Narzędzia'],['k','Kosmetyki, buty, torebki, włosy']].map(([g,n])=>`<h4 class="podH">${n}</h4><div class="podG">${window.ZQ_NARZ.filter(x=>x[2]===g).map(x=>`<button type="button" data-podn="${x[0]}"${uz.includes(`narzedzia/${x[0]}.webp`)?' class="uz"':''}><img src="narzedzia/${x[0]}.webp" alt="" loading="lazy"><span>${esc(x[1])}</span></button>`).join('')}</div>`).join('')}<div style="text-align:right;margin-top:14px"><button type="button" class="btn" data-podn="">Anuluj</button></div></div>`;
  const end=()=>{o.remove();document.removeEventListener('keydown',k,true)},k=e=>{if(e.key==='Escape'){e.stopPropagation();end()}};document.addEventListener('keydown',k,true);
  o.onclick=e=>{const b=e.target.closest('[data-podn]');if(e.target===o)return end();if(!b)return;end();const x=window.ZQ_NARZ.find(y=>y[0]===b.dataset.podn);if(x&&ed===my)podSet(i,`narzedzia/${x[0]}.webp`,x)};
  o.querySelector('[data-podf]').onchange=async e=>{const f=e.target.files[0];if(!f)return;end();toast('Wgrywam zdjęcie…');try{const a=await assets.upload(await shrink(f,1000));if(ed!==my)return;toast('Wgrane ✓');podSet(i,a.id)}catch(x){fail(x)}};
  document.body.append(o)}
// obrazek na listę: mała wersja z mini.js, a rysunki miejsc na ciele i w domu prosto z dysku
const qMini=q=>{const t=typeOf(q),id=q.imageId||(t==='podaj'?podL(q)[0][1]:'');if(id)return ZQmini.html(id);const u=qPic(q);return u?`<img src="${esc(u)}" alt="" loading="lazy">`:''};
const qPic=q=>{if(q.imageId)return ZQ.imgUrl(q.imageId);const t=typeOf(q);if(t==='podaj'){const u=podL(q)[0][1];return u?ZQ.imgUrl(u):''}return(t==='dom'||t==='buzia')&&q.cel?CEL[t].min+encodeURIComponent(q.cel)+'.webp':''};
function g5Prev(p,d,ty){const e=ty==='podaj'?`<div class="q">${esc(d.text||'…')}</div><div class="p-pod">${podL(d).map((a,i)=>`<i class="${i?'':'ok'}">${a[1]?`<img src="${esc(ZQ.imgUrl(a[1]))}" alt="">`:'?'}</i>`).join('')}</div>`:CEL[ty]?`${celPic(ty,d.cel)}<div class="q">${esc(d.text||'…')}</div><small class="g5s">${esc(d.answer||'…')}</small>`:ty==='malarz'?`<div style="font-size:38px;line-height:1.1">🖌️</div><div class="q">${esc(d.text||'…')}</div><small class="g5s">Na telefonach: ${esc(d.answer||'…')}</small>`:ty==='skala'?`${skalaSvg}<div class="g5e"><b>${esc(d.ends?.[0]||'…')}</b><b>${esc(d.ends?.[1]||'…')}</b></div>`:ty==='tabu'?(a=>`<div class="q">${esc(a[0]||'…')}</div><div class="po p-tab">${[0,1,2,3,4].map(i=>`<i>${esc(a[i+1]||'…')}</i>`).join('')}</div>`)(tabL(d)[0]||[]):ty==='kolej'?`<div class="q">${esc(d.text||'…')}</div><div class="po p-kol">${[0,1,2,3,4].map(i=>{const r=(d.items||[])[i]||[];return`<i><u>${esc(r[0]||'❔')}</u>${esc(r[1]||'…')}<b>${esc(r[2]||'')}</b></i>`}).join('')}</div>`:ty==='stoper'?`<div style="font-size:44px;line-height:1.1">⏱️</div><div class="q">${esc(d.text||'…')}</div><small class="g5s">Cel: ${stoS(d)?stoS(d)+' s':'…'}, widać go dopiero na końcu</small>`:ty==='pole'?`<div class="q">${esc(d.text||'…')}</div><div class="po p-pol">${polL(d).map((x,i)=>`<i class="${i>5?'m':''}">${i>5?'💣 ':''}${esc(x||'…')}</i>`).join('')}</div>`:ty==='gluchy'?`<div style="font-size:30px;line-height:1.2">✏️ ▸ 💬 ▸ ✏️ ▸ 💬</div><div class="q">${esc(gluL(d)[0]||'…')}</div><small class="g5s">${gluL(d).length>1?'i jeszcze '+c4Tx2(gluL(d).length-1)+', każdy dostaje inne':'Każdy dostaje inne hasło'}</small>`:ty==='zkola'?(u=>`<div class="q">${esc(d.text||'Jakie to hasło?')}</div><div class="p-zko">${u?u.R.map(w=>`<p>${[...w].map(c=>c===' '?'<s></s>':`<i>${esc(c)}</i>`).join('')}</p>`).join(''):'<p><i>…</i></p>'}</div><small class="g5s">Na TV litery są zakryte</small>`)(zkoU(d)):ty==='czarna'?`<div style="font-size:26px;line-height:1.1">🕯️</div><div class="q">${esc(d.text||'…')}</div><small class="g5s">Rozwiązanie na końcu: ${esc(d.answer||'…')}</small>`:`<canvas id="gloP" width="300" height="300"></canvas><div class="q">${esc(d.text||'…')}</div>`;
  p.innerHTML=`<span class="lb">PODGLĄD NA TV${ty==='globus'||ty==='podaj'||CEL[ty]?' · PO ODPOWIEDZI':''}</span>${e}`;const q=p.querySelector('.q');if(q)for(let f=16;f>7&&q.scrollHeight>q.clientHeight+1;f-=.5)q.style.fontSize=f+'px';
  if(CEL[ty]&&!CEL[ty].M())return dolacz(CEL[ty].src,CEL[ty].M).then(()=>{if(ed?.type===ty)drawRight()}).catch(()=>toast('Nie udało się wczytać listy miejsc. Odśwież stronę.'));
  if(ty==='globus'){const S=window.ZQ_SWIAT;if(!S)return swiat().then(()=>{if(ed?.type==='globus')drawRight()}).catch(()=>toast('Nie udało się wczytać listy państw. Odśwież stronę.'));const c=S.by[d.kraj];S.draw($('#gloP'),c?{lon:c.lon,lat:Math.max(-70,Math.min(70,c.lat)),z:Math.max(1.1,Math.min(4,.3/Math.max(.02,Math.sin(Math.min(1.5,c.r))))),hi:c.id}:{lon:15,lat:28,z:1})}}
const skalaSvg='<svg viewBox="0 0 200 104" style="width:56%"><path d="M4 100A96 96 0 0 1 196 100Z" fill="#8f1a2e" stroke="#e9b949" stroke-width="5"/><path d="M100 100L140 20" stroke="#ffe2a0" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="9" fill="#e9b949"/></svg>';
function tvPrev(){const p=$('#tvp');if(!p||!ed)return;const d=ed.d,ty=ed.type;
  if(G5.includes(ty))return g5Prev(p,d,ty);
  const img=d.imageId?`<div class="pim"><img src="${esc(ZQ.imgUrl(d.imageId))}" alt="" ${ty==='zoom'&&d.zoom?'data-z="14"':''}></div>`:'';
  if(C4.includes(ty)){const L=(d.items||[]).filter(r=>ty==='wiem'?String(r?.[1]??'').trim():c4Row(ty,r)).slice(0,C4N[ty]),x=r=>Array.isArray(r)?r:[r];
    p.innerHTML=`<span class="lb">PODGLĄD NA TV</span><div class="q">${esc(ty==='nitka'?d.answer||'…':d.text||'…')}</div><div class="po p-${ty}">${(ty==='ank'?[...L].sort((a,b)=>(parseFloat(b[1])||0)-(parseFloat(a[1])||0)):L).map(r=>ty==='ank'?`<i>${esc(r[0])}<b>${esc(r[1]||'?')}</b></i>`:ty==='znik'?`<i><u>${esc(r[0]||'❔')}</u>${esc(r[1])}</i>`:ty==='wiem'?`<i>${esc(r[0]||'❔')} ${esc(r[1])}<b>${c4Num(r[2])?esc(r[2]):'?'}</b></i>`:`<i>${esc(x(r)[0])}</i>`).join('')}</div>`;return}
  if(ty==='szp'||ty==='gp'){const L=ty==='szp'?[d.answer||'…']:String(d.text||'').split('\n').map(x=>x.trim()).filter(Boolean);
    p.innerHTML=`<span class="lb">${ty==='szp'?'NA TELEFONACH, OPRÓCZ SZPIEGA':'NA TELEFONIE OSOBY, KTÓRA OPISUJE'}</span><div style="font-size:40px;line-height:1.1">${ty==='szp'?'📍':'🅿️'}</div><div class="q">${esc(ty==='szp'?L[0]:L.join(' · ')||'…')}</div>`;const e=p.querySelector('.q');for(let f=16;f>8&&e.scrollHeight>e.clientHeight+1;f-=.5)e.style.fontSize=f+'px';return}
  p.innerHTML=`<span class="lb">PODGLĄD NA TV${ty==='zoom'?' · start 3 pkt':''}</span>${ty==='music'||ty==='rev'?'<div style="font-size:46px">💿</div>':ty==='video'?'<div style="font-size:46px">🎬</div>':img}<div class="q">${esc(ty==='lyrics'?(d.text||'').split('\n').map(l=>'„'+l+'”').join('\n'):d.text||'…')}</div>${ty==='abcd'?`<div class="po">${[d.answer,...(d.wrong||[])].filter((x,i)=>i<2||String(x||'').trim()).map((x,i)=>`<i class="${i?'':'ok'}">${esc(x||'…')}</i>`).join('')}</div>`:ty==='trzy'?`<div class="po p-tri">${[0,1,2].map(i=>`<i>${esc(String(d.answer||'').split('\n')[i]||'?')}</i>`).join('')}</div>`:''}`;zoomFit(p);
  // długi tekst: mniejsza czcionka, żeby podgląd nie ucinał końca
  const q=p.querySelector('.q');for(let f=16;f>6&&q.scrollHeight>q.clientHeight+1;f-=.5)q.style.fontSize=f+'px'}

/* zapis pytania */
let sT=0;
function save(now){if(!ed)return;clearTimeout(sT);if(!now){ed.dirty=true;sT=setTimeout(()=>save(true),700);return}ed.dirty=false;
  const d=ed.d,ty=ed.type;
  if(ty==='skala')d.text=endsL(d).every(Boolean)?endsL(d).join(' ↔ '):endsL(d).join('');if(ty!=='skala'&&ty!=='kolej')d.ends=null;else if(!Array.isArray(d.ends))d.ends=['',''];if(ty!=='globus')d.kraj=null;if(!CEL[ty])d.cel=null;
  const c4=C4.includes(ty)||ty==='kolej'||ty==='pole'||ty==='czarna'||ty==='zkola'||ty==='podaj';if(!ed.id&&(ty==='nitka'||ty==='szp'&&!(d.answer||'').trim()||ty==='trzy'&&!triL(d).length||!(d.text||'').trim())&&!d.imageId&&!d.audioId&&!d.videoId&&!(c4&&((d.answer||'').trim()||(d.items||[]).some(r=>[].concat(r).some(x=>String(x||'').trim())))))return;
  if(ty==='szp'){d.unit='';d.about=false;if(!(d.text||'').trim())d.text='Kto jest szpiegiem?';if(!Array.isArray(d.items))d.items=[]}else if(ty==='zkola'){d.unit='';d.about=false;d.items=null;if(!(d.text||'').trim())d.text='Jakie to hasło?'}else if(ty==='kolej'||ty==='pole'||ty==='czarna'||ty==='podaj'){d.unit='';d.about=false;if(!Array.isArray(d.items))d.items=[];if(ty==='podaj')d.answer=podL(d)[0][0]}else if(!c4){d.items=null;d.unit='';d.about=false}else if(!Array.isArray(d.items))d.items=[];
  if(ty==='zoom'||ty==='music'||ty==='rev'||ty==='lyrics')d.points=3;
  if(ty==='trzy'||ty==='tabu'||ty==='pole'||ty==='gluchy')d.points=1;if(ty==='malarz'||ty==='skala'||ty==='kolej'||ty==='czarna')d.points=3;if(ty==='zkola')d.points=6;
  if(ty==='rev')d.audioRev=true;else if(ty==='music')d.audioRev=false;
  if(ty!=='zoom')d.zoom=null;else if(!d.zoom)d.zoom={x:.5,y:.5};
  if(ty!=='map')d.geo=null;
  if(ty!=='abcd')d.wrong=null;else if(!Array.isArray(d.wrong))d.wrong=['','',''];
  if(!d.audioId){d.audioVideo=false;d.audioStart=0;d.audioAnsStart=0;d.audioCytEnd=0}
  if(ty!=='lyrics')d.audioCytEnd=0;
  if(!d.videoId){d.videoStart=0;d.videoStop=0}if(!d.ansVideoId)d.ansVideoStart=0;
  const isNew=!ed.id;if(isNew){ed.id=db.collection('questions').doc().id;selQ=ed.id}
  const id=ed.id,data=JSON.parse(JSON.stringify(d));ed.saved='busy';const s=$('#saved');if(s){s.textContent='zapisuję…';s.className='saved'}
  db.doc('questions/'+id).set(data).then(()=>{if(ed?.id===id){ed.saved='ok';const s=$('#saved');if(s){s.textContent='zapisane ✓';s.className='saved ok'}}if(isNew){const c=catOf(data.cat),z=nw()&&curZ();if(!search&&c&&sel!==c.id&&sel!==c.parent)sel=c.id;if(z&&c&&!zHas(z,c)&&data.quizzes?.includes(z.id))nwRun(()=>qzAdd([id],z.id)).then(nwFormUpd);nwFormUpd();render()}}).catch(fail)}
async function shrink(f,m=2400){const bmp=await createImageBitmap(f);const s=Math.min(1,m/Math.max(bmp.width,bmp.height));const cv=document.createElement('canvas');cv.width=Math.round(bmp.width*s);cv.height=Math.round(bmp.height*s);cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);return await new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error('blob')),'image/jpeg',.85))}
async function putFile(k,f){if(!f||!ed)return;const img=/image/.test(f.type);const isVid=/^video\//.test(f.type)||/\.(mp4|mov)$/i.test(f.name);
  if(!img&&f.size>50e6)return toast('Plik za duży (max 50 MB)');
  const myEd=ed;toast(img?'Wgrywam zdjęcie…':'Wgrywam plik… chwilę');
  try{const blob=img?await shrink(f):f;const a=await assets.upload(blob);if(ed!==myEd)return;ed.d[k]=a.id;
    if(k==='audioId'){ed.d.audioVideo=isVid;ed.d.audioStart=0;ed.d.audioAnsStart=0;ed.d.audioCytEnd=0;if(!ed.d.answer.trim())ed.d.answer=f.name.replace(/\.[^.]+$/,'').replace(/_+/g,' ').trim()}
    if(k==='imageId'&&ed.type==='zoom'&&!ed.d.zoom)ed.d.zoom={x:.5,y:.5};
    toast('Wgrane ✓');save(true);drawRight()}catch(e){fail(e)}}

/* ---------- formularz kategorii ---------- */
function openCat(id){const c=id?catOf(id):null;edC={id:id||null,d:c?JSON.parse(JSON.stringify((({id,...r})=>r)(c))):{name:'',icon:'',desc:'',def:'',famName:'',famDesc:'',color:COLORS[cats.length%COLORS.length],parent:'',createdAt:Date.now()}};rightMode='cat';ed=null;selQ=null;render();drawRight();if(!isM()||!id)setTimeout(()=>$('#cName')?.focus(),50)}
function drawCatForm(R){const d=edC.d,mode=catMode(d),hasKids=edC.id&&kids(edC.id).length;
  R.innerHTML=`<div class="rh"><button type="button" class="btn mOnly" data-mback>‹ Wróć</button><h2>${edC.id?'Ustawienia kategorii':'Nowa kategoria'}</h2></div>
  <div class="f"><label for="cName">Nazwa</label><input class="in" id="cName" value="${esc(d.name)}" placeholder="Np. Piłka nożna"></div>
  <div class="row2"><div class="f"><label for="cIcon">Ikonka na TV</label><input class="in" id="cIcon" value="${esc(d.icon||'')}" placeholder="⚽ (puste = sama dobiorę)"></div>
  <div class="f"><label for="cPar">Należy do</label><select class="in" id="cPar"${hasKids?' disabled title="Ma podkategorie"':''}><option value="">Nic (kategoria główna)</option>${cats.filter(t=>!t.parent&&t.id!==edC.id).map(t=>`<option value="${esc(t.id)}"${t.id===d.parent?' selected':''}>${esc(t.name)}</option>`).join('')}</select></div></div>
  <div class="f"><label for="cMode">Tryb kategorii <small>(jak się w nią gra)</small></label><select class="in" id="cMode">${CMODES.map(([k,n])=>`<option value="${k}"${k===mode?' selected':''}>${n}</option>`).join('')}</select>${d.parent&&catMode(catOf(d.parent))?`<div class="sum" style="margin-top:4px">Dziedziczy też tryb kategorii nadrzędnej.</div>`:''}</div>
  <div class="f"><div class="l">Kolejność pytań</div><label class="chk"><input type="checkbox" id="cRand"${d.random?' checked':''}> 🔀 Losowo (odznacz = po kolei, jak ustawione)</label>${d.parent&&catOf(d.parent)?.random?`<div class="sum" style="margin-top:4px">Kategoria nadrzędna jest losowa, więc ta też.</div>`:''}</div>
  <div class="f"><label for="cDesc">Opis na TV <small>(zasady, pokażą się przed pytaniami)</small></label><textarea class="in" id="cDesc">${esc(d.desc||'')}</textarea></div>
  <div class="f"><label for="cDef">Stałe pytanie <small>(wpisze się samo w nowe pytania)</small></label><input class="in" id="cDef" value="${esc(d.def||'')}" placeholder="Np. Co to za drużyna?"></div>
  <div class="f"><div class="l">Kolor</div><div class="colors" id="cCol">${COLORS.map(x=>`<button type="button" style="--c:${x}" data-col="${x}" class="${x===d.color?'on':''}" aria-label="${x}"></button>`).join('')}</div></div>
  <details><summary class="sum" style="cursor:pointer">👨‍👩‍👧 Wersja do quizu rodzinnego (opcjonalnie)</summary><div class="f" style="margin-top:8px"><label for="cFamName">Nazwa rodzinna</label><input class="in" id="cFamName" value="${esc(d.famName||'')}"></div><div class="f" style="margin-top:8px"><label for="cFamDesc">Opis rodzinny</label><textarea class="in" id="cFamDesc">${esc(d.famDesc||'')}</textarea></div></details>
  <div class="foot">${edC.id?`<button type="button" class="btn danger" id="cDel">🗑 Usuń kategorię</button>`:''}<button type="button" class="btn" id="cCancel">Anuluj</button><button type="button" class="btn red" id="cSave">Zapisz</button></div>`}
async function saveCat(){const d=edC.d;d.name=$('#cName').value.trim();if(!d.name)return toast('Wpisz nazwę');
  d.icon=$('#cIcon').value.trim();d.desc=$('#cDesc').value.trim();d.def=$('#cDef').value.trim();d.famName=$('#cFamName').value.trim();d.famDesc=$('#cFamDesc').value.trim();if(!$('#cPar').disabled)d.parent=$('#cPar').value;
  const m=$('#cMode').value;for(const f of CFLAGS)d[f]=f===m;d.random=$('#cRand').checked;
  try{const isNew=!edC.id,r=isNew?db.collection('categories').doc():db.doc('categories/'+edC.id);await r.set(d);
    if(isNew&&!d.parent){const z=quizList().find(x=>x.id===curQz);if(z?.cats&&quizzes){z.cats.push(r.id);await db.doc('settings/quizzes').set({list:quizzes})}}
    sel=r.id;edC=null;rightMode=null;toast(isNew?'Nowa kategoria!':'Zapisane');render()}catch(e){fail(e)}}

/* ---------- układ na komputerze ---------- */
// Układanie quizu: widać wszystkie pytania kategorii, a każde ma jeden guzik „Dodaj”. Z prawej stoi podsumowanie quizu.
let fil='all',catS='',lastChk=null,shK=false,undoD=null,undoT=0,zSel='';
const stay=new Set(),pend=new Map(),sumO=new Set(),fold=new Set(JSON.parse(localStorage.getItem('zq-edit-fold')||'[]'));
const nwPl=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&(n%100<12||n%100>14)?b:c;
const nwNorm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
const nwCopy=L=>JSON.parse(JSON.stringify(L));
// zapisy idą po kolei: dwa szybkie kliknięcia w kategorii, której jeszcze nie ma w quizie, nie mogą się minąć
let nwQ=Promise.resolve();const nwRun=f=>nwQ=nwQ.then(f).catch(fail);
const nwIn=(q,z)=>{const k=z.id+'|'+q.id;return pend.has(k)?pend.get(k):plays(q,z)};
// nowa kategoria, filtr albo szukanie: lista od góry
const nwTop=()=>{fil='all';stay.clear();lastChk=null;const C=$('#center');if(C)C.scrollTop=0};
const NW_MAX=300;
function nwBase(){
  if(search){const s=nwNorm(search);return qs.filter(q=>nwNorm([q.text,q.answer,q.note,...(Array.isArray(q.items)?q.items.flat():[])].join('\n')).includes(s))}
  if(!sel||sel===HID)return[];return catOf(sel)?.parent?qs.filter(q=>q.cat===sel):qIn(sel)}
function nwFil(){const z=curZ(),L=liveQz(),was=q=>WAS.has(q.id);
  return z?[['all','Wszystkie',q=>!was(q)||nwIn(q,z)],['in','W tym quizie',q=>nwIn(q,z)],['out','Jeszcze nie',q=>!was(q)&&!nwIn(q,z)],['was','Rozegrane',was]]
    :[['all','Wszystkie',q=>!was(q)],['in','W quizach',q=>!was(q)&&L.some(x=>plays(q,x))],['out','W żadnym',q=>!was(q)&&!L.some(x=>plays(q,x))],['was','Rozegrane',was]]}
// pytanie kliknięte przed chwilą zostaje na miejscu, choć nie pasuje już do filtra: lista nie skacze pod myszką
function nwList(B=nwBase()){const f=nwFil().find(x=>x[0]===fil)[2],L=B.filter(q=>f(q)||stay.has(q.id));return search?L.slice(0,NW_MAX):L}

function nwSide(T){
  const S=$('#side');if(!S)return;const Z=quizList(),z=curZ(),s=nwNorm(catS),hit=c=>nwNorm(c.name).includes(s);
  if(!S.querySelector('.nwS'))S.innerHTML=`<div class="nwS"><div id="nwZ"></div><div class="nwCs"><input class="in" id="catS" type="search" placeholder="Szukaj kategorii" aria-label="Szukaj kategorii" autocomplete="off" value="${esc(catS)}"><button type="button" class="btn" id="addCat" title="Nowa kategoria">+</button></div></div><div id="nwC"></div>`;
  const op=x=>`<option value="${esc(x.id)}"${x.id===curQz?' selected':''}>${qzIco(x)} ${esc(x.name)}</option>`,D=Z.filter(x=>x.done);
  const P=`<div class="lab">${z?'Układasz quiz':'Pokazujesz'}</div><select class="in${z?' on':''}" id="qzSel" style="${z?qzCol(z):''}" aria-label="Quiz"><option value="">📚 Wszystkie pytania</option>${Z.filter(x=>!x.done).map(op).join('')}${D.length?`<optgroup label="✓ Rozegrane">${D.map(op).join('')}</optgroup>`:''}</select>`;
  const zb=$('#nwZ');if(zb._h!==P)zb.innerHTML=zb._h=P;
  const row=(c,sub,K=[])=>{const A=qIn(c.id),k=z?A.filter(q=>nwIn(q,z)).length:0,n=A.filter(q=>!WAS.has(q.id)||z&&nwIn(q,z)).length,open=fold.has(c.id)||K.some(x=>x.id===sel)||!!s;
    return `<div class="cat${sub?' sub':''}${c.id===sel&&!search?' on':''}${z&&!k?' nil':''}" draggable="true" data-cat="${esc(c.id)}" title="${esc(c.name)}">${K.length?`<button type="button" class="fd${open?' o':''}" data-fold="${esc(c.id)}" aria-expanded="${open}" aria-label="Podkategorie">▸</button>`:'<span class="fd"></span>'}<span class="ic">${esc(catIcon(c))}</span><span class="nm">${esc(c.name)}</span><span class="n">${z?`<b>${k}</b> z ${n}`:n}</span></div>${open?K.map(x=>row(x,true)).join(''):''}`};
  const H=z||s?0:hidQs().length;
  $('#nwC').innerHTML=(H?`<div class="cat hidC${sel===HID&&!search?' on':''}" data-cat="${HID}"><span class="fd"></span><span class="ic">🙈</span><span class="nm">Nikt nie zobaczy</span><span class="n">${H}</span></div>`:'')
    +((F=>{const lst=L=>L.map(c=>{const K=kids(c.id);if(!s||hit(c))return row(c,false,K);const M=K.filter(hit);return M.length?row(c,false,M):''}).join(''),a=lst(noFin(T)),b=lst(F);return a+(b?`<div class="lab fnL">Na koniec gry</div>${b}`:'')})(T.filter(isFin))||`<p class="sum" style="padding:8px">${s?'Nie ma takiej kategorii.':'Dodaj pierwszą kategorię plusem.'}</p>`);
}

function nwCenter(){
  const C=$('#center');if(!C)return;
  if(sel===HID&&!search){checked.clear();C.innerHTML=`<div class="nwP">${drawHid()}</div>`;return}
  const c=catOf(sel),z=curZ(),Z=liveQz(),B=nwBase(),FL=nwFil(),L=nwList(B),mq=multiQ(),have=new Set(B.map(q=>q.id));
  for(const id of [...checked])if(!have.has(id))checked.delete(id);
  if(!c&&!search){C.innerHTML='<div class="empty"><b>?!</b>Dodaj pierwszą kategorię po lewej.</div>';return}
  const top=c?.parent&&catOf(c.parent),n=z?B.filter(q=>nwIn(q,z)).length:0,one=z||Z[0];
  const cnt=z?`<b style="${qzCol(z)}">${n}</b> z ${B.length} w quizie`:`${B.length} pyt.`;
  const h1=search?`🔍 „${esc(search)}”`:`${esc(catIcon(c))} ${top?`<span>${esc(top.name)} ›</span> `:''}${esc(c.name)}`;
  const memb=!z&&!search&&Z.length>1?`<div class="nwM">${Z.map(x=>{const on=zHas(x,c),k=B.filter(q=>plays(q,x)).length;return `<button type="button" class="chip${on?'':' off'}" style="${qzCol(x)}" data-memb="${esc(x.id)}" title="${esc(x.name)}: ${on?`gra ${k} z ${B.length} pytań, kliknij, żeby wyjąć kategorię z quizu`:'kliknij, żeby dodać kategorię do quizu'}">${qzIco(x)} ${on?k:'✗'}</button>`}).join('')}${B.some(q=>Z.some(x=>plays(q,x)))?'<button type="button" class="btn sm" id="qzNone" title="Wyłącza wszystkie pytania tej kategorii we wszystkich quizach. Pytania zostają w edytorze.">☐ Odznacz</button>':''}</div>`:'';
  const filt=`<div class="nwF"><div class="nwSeg" role="group" aria-label="Filtr">${FL.map(([k,l,f])=>`<button type="button" data-fil="${k}" class="${fil===k?'on':''}" aria-pressed="${fil===k}">${l} <b>${B.filter(f).length}</b></button>`).join('')}</div>${memb}</div>`;
  const bulk=()=>`<div class="bulk nwF"><b>Zaznaczone: ${checked.size}</b>${z?`<button type="button" class="btn sm nwGo" data-nwbulk="1">+ Dodaj do quizu</button><button type="button" class="btn sm" data-nwbulk="">Wyjmij</button>`:''}<select id="bMoveSel" aria-label="Przenieś do kategorii"><option value="">↪ Przenieś do…</option>${cats.filter(x=>!x.parent||!catOf(x.parent)).map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`+kids(t.id).map(k=>`<option value="${esc(k.id)}">   › ${esc(k.name)}</option>`).join('')).join('')}</select><select id="bPtsSel" aria-label="Punkty"><option value="">🎯 Punkty…</option>${[1,2,3,5].map(p=>`<option>${p}</option>`).join('')}</select>${mq&&!z?`<select id="bQzSel" aria-label="Quizy"><option value="">🎮 W quizach…</option><option value="*">We wszystkich quizach</option>${Z.map(x=>`<option value="only:${esc(x.id)}">Tylko: ${qzIco(x)} ${esc(x.name)}</option>`).join('')}${Z.map(x=>`<option value="add:${esc(x.id)}">+ Dodaj do: ${qzIco(x)} ${esc(x.name)}</option><option value="rm:${esc(x.id)}">− Usuń z: ${qzIco(x)} ${esc(x.name)}</option>`).join('')}</select>`:''}<button type="button" class="btn sm" id="bWas">${[...checked].every(id=>WAS.has(id))?'↺ Nierozegrane':'✓ Rozegrane'}</button><button type="button" class="btn sm" id="bDup" title="Zrób kopie">⧉ Kopia</button><button type="button" class="btn sm danger" id="bDel">🗑 Usuń</button><button type="button" class="btn sm" id="bNone" style="margin-left:auto" title="Odznacz wszystko">✕</button></div>`;
  const oth=q=>quizList().filter(x=>x!==z&&plays(q,x)).map(x=>`<i title="${esc(x.name)}${x.done?' (rozegrany)':''}">${qzIco(x)}</i>`).join('');
  const add=q=>{const on=nwIn(q,z);return `<button type="button" class="nwA${on?' on':''}" data-nwadd="${esc(q.id)}" aria-pressed="${on}" title="${on?'Kliknij, żeby wyjąć z quizu':'Dodaj do: '+esc(z.name)}">${on?'✓ W quizie':'+ Dodaj'}</button>`};
  const tag=q=>`${WAS.has(q.id)?`<em class="was">✓ było ${wasIn(q).map(qzIco).join(' ')}</em>`:''}${setNr(q)?`<em>Zestaw ${setNr(q)}</em>`:''}${search||!top&&catOf(q.cat)?.parent?`<em>${esc(catOf(q.cat)?.name||'?')}</em>`:''}`;
  const all=L.length&&L.every(q=>checked.has(q.id));
  C.innerHTML=`<div class="nwH"><div class="ch"><h1>${h1}</h1><span class="crumb">${cnt}</span><span style="flex:1"></span>${search?'<button type="button" class="btn sm" id="clrSearch">✕ Wyczyść szukanie</button>':'<button type="button" class="btn sm" id="editCat">✏️ Kategoria</button>'+(muzC(c)?'<button type="button" class="btn sm" data-piootw>🎬 Przygotuj piosenki</button>':'<button type="button" class="btn sm" id="bulkImg">🖼️ Wiele zdjęć</button>')+'<button type="button" class="btn sm red" id="addQ">+ Pytanie</button>'}</div>
    ${checked.size?bulk():filt}
    <div class="th"><input type="checkbox" id="chkAll"${all?' checked':''} title="Zaznacz wszystkie na liście"><span>#</span><span></span><span>Pytanie</span><span>Odpowiedź</span><span>Pkt</span><span class="tg">Typ</span>${z?'<span>Też w</span><span></span>':mq?'<span>Quizy</span>':''}</div></div>
   <div class="nwP">${!search&&B.some(setNr)?drawSets(B):''}
   ${L.length?`<div class="tbl">${L.map((q,i)=>`<div class="tr${q.id===selQ?' on':''}${WAS.has(q.id)?' was':''}${checked.has(q.id)?' ck':''}" draggable="${search?'false':'true'}" data-q="${esc(q.id)}"><input type="checkbox" data-chk="${esc(q.id)}"${checked.has(q.id)?' checked':''} aria-label="Zaznacz pytanie ${i+1}"><span class="no"><b>${i+1}</b>${search?'':'<span class="h" title="Przeciągnij, żeby zmienić kolejność">⋮⋮</span>'}</span><span class="thumb">${qMini(q)||esc(TY(typeOf(q)).i)}</span><span class="qt">${tag(q)}${esc(qtTxt(q))}</span>${qaTxt(q)}<span class="pts">${ptsTxt(q)}</span><span class="tg">${qTags(q,true)}</span>${z?`<span class="oth">${oth(q)}</span>${add(q)}`:mq?`<span class="qzs">${qzChips(q,'data-qtog')}</span>`:''}</div>`).join('')}</div>`
    :`<div class="empty"><b>0</b>${search?'Nic nie znalazłem.':!B.length?'Brak pytań. Kliknij „+ Pytanie”.':fil==='in'?'Nic z tej kategorii jeszcze tu nie gra.':fil==='out'?'Wszystko z tej kategorii już gra.':fil==='was'?'Nic z tej kategorii nie było jeszcze grane.':'Wszystko, co tu było, jest już rozegrane.'}${fil!=='all'?'<br><br><button type="button" class="btn" data-fil="all">Pokaż wszystkie</button>':''}</div>`}
   ${L.length>=NW_MAX&&search?`<p class="sum">Pokazuję pierwsze ${NW_MAX}. Wpisz coś więcej, żeby zawęzić.</p>`:''}
   ${L.length?`<p class="sum nwK"><span><kbd>↑</kbd> <kbd>↓</kbd> otwiera sąsiednie pytanie</span>${z?'<span><kbd>D</kbd> dodaje je do quizu</span>':''}<span><kbd>Shift</kbd> i klik zaznacza od–do</span><span><kbd>Esc</kbd> zamyka</span><span>Przeciągnij pytanie, żeby zmienić kolejność albo kategorię</span></p>`:''}</div>`;
  C.style.setProperty('--qn',String(Math.min(5,Math.max(2,seenQz().length))));C.classList.toggle('qz1',!!z);C.classList.toggle('one',!z&&!mq);
}

// podsumowanie quizu z prawej, gdy żadne pytanie nie jest otwarte
const nwMin=L=>{let s=0;for(const q of L){const c=catOf(q.cat);if(cF(c,'fin'))return QSEC_FIN;const t=typeOf(q);s+=(QSEC[t==='duel'&&cF(c,'auc')?'auc':t]||60)+QSEC_KARY}return s};
const nwQs=z=>qs.filter(q=>catOf(q.cat)&&nwIn(q,z));
function nwSum(R){
  const z=curZ();
  if(!z){const card=x=>{const L=nwQs(x),s=quizSec(L);return `<button type="button" class="nwZc" data-nwz="${esc(x.id)}" style="${qzCol(x)}"><i>${qzIco(x)}</i><span><b>${esc(x.name)}</b><small>${qNoFin(L).length} pyt.${s?' · około '+minTxt(s):''}</small></span><u>Układaj ›</u></button>`};
    R.innerHTML=`<div class="rh"><h2>Który quiz układasz?</h2></div><p class="sum" style="margin:0">Wybierz quiz, a przy każdym pytaniu pojawi się guzik „Dodaj”. Możesz też kliknąć pytanie, żeby je zmienić.</p>${liveQz().map(card).join('')}`;return}
  const L0=nwQs(z),s=quizSec(L0),L=qNoFin(L0),G=new Map();for(const q of L){const c=catOf(q.cat),t=c.parent&&catOf(c.parent)?c.parent:c.id;if(!G.has(t))G.set(t,[]);G.get(t).push(q)}
  const T=cats.filter(c=>G.has(c.id)),E=z.cats?noFin(z.cats.map(catOf).filter(c=>c&&!G.has(c.id))):[],FC=finCat(),FT=FC&&finTxt(z);
  R.innerHTML=`<div class="rh nwSh" style="${qzCol(z)}"><h2>${qzIco(z)} ${esc(z.name)}</h2><button type="button" class="btn sm" data-nwz="" title="Wróć do wszystkich pytań">✕</button></div>
   <div class="nwN" style="${qzCol(z)}"><div><b>${L.length}</b><small>${nwPl(L.length,'pytanie','pytania','pytań')}</small></div><div><b>${T.length}</b><small>${nwPl(T.length,'kategoria','kategorie','kategorii')}</small></div><div><b>${s?minTxt(s):'–'}</b><small>około, bez przerw</small></div></div>
   ${T.length?`<div class="nwG">${T.map(c=>{const Q=G.get(c.id),o=sumO.has(c.id);return `<div class="nwGr"><button type="button" class="fd${o?' o':''}" data-sumo="${esc(c.id)}" aria-expanded="${o}" aria-label="Pokaż pytania">▸</button><button type="button" class="nwGc" data-sumc="${esc(c.id)}" title="Otwórz tę kategorię"><span>${esc(catIcon(c))} ${esc(c.name)}</span><small>${Q.length} pyt. · ${Math.max(1,Math.round(nwMin(Q)/60))} min</small></button></div>${o?`<div class="nwGl">${Q.map(q=>`<div><button type="button" data-sumq="${esc(q.id)}">${esc(qtTxt(q)||q.answer||'(bez tekstu)')}${q.answer&&!(qtTxt(q)||'').includes(q.answer)?` <small>${esc(q.answer)}</small>`:''}</button><button type="button" class="x" data-nwadd="${esc(q.id)}" title="Wyjmij z quizu" aria-label="Wyjmij z quizu">✕</button></div>`).join('')}</div>`:''}`}).join('')}</div>`:'<div class="empty" style="padding:26px 10px"><b>0</b>Ten quiz jest jeszcze pusty. Wybierz kategorię z lewej i klikaj „+ Dodaj” przy pytaniach.</div>'}
   ${FC?`<button type="button" class="fnR${FT?' on':''}" data-sumc="${esc(FC.id)}" title="Otwórz ostatnią rundę"><i>👑</i><span><b>Ostatnia runda</b><small>${FT||'wyłączona, kliknij, żeby wybrać zestaw'}</small></span></button>`:''}
   ${E.length?`<div class="sum nwE">🙈 Na TV się nie pokażą, bo nie mają włączonych pytań: <b>${E.map(c=>esc(c.name)).join(', ')}</b></div>`:''}`;
}
// góra formularza: strzałki i quizy; odświeża się osobno, żeby nie ruszać pól, w których ktoś pisze
function nwFormQz(){
  const d=ed.d,L=visibleQs(),i=ed.id?L.findIndex(x=>x.id===ed.id):-1,z=curZ(),on=z&&(ed.id?nwIn({...d,id:ed.id},z):inQz(d,z)),w=wasIn(d);
  const chips=seenQz().filter(x=>x!==z).map(x=>{const y=plays(d,x);return `<button type="button" class="qzc${y?' on':''}" data-edqz="${esc(x.id)}" style="${qzCol(x)}" aria-pressed="${y}"><i>${qzIco(x)}</i><span>${esc(x.name)}</span></button>`}).join('');
  return [`<div class="rh nwRh"><button type="button" class="btn sm" data-nwnav="-1" title="Poprzednie pytanie (strzałka w górę)" aria-label="Poprzednie pytanie"${i>0?'':' disabled'}>↑</button><button type="button" class="btn sm" data-nwnav="1" title="Następne pytanie (strzałka w dół)" aria-label="Następne pytanie"${i>=0&&i<L.length-1?'':' disabled'}>↓</button><h2>${ed.id?`Pytanie ${i>=0?`${i+1} <small>z ${L.length}</small>`:''}`:'Nowe pytanie'}</h2><span class="saved${ed.saved==='ok'?' ok':''}" id="saved">${ed.saved==='ok'?'zapisane ✓':ed.saved==='busy'?'zapisuję…':ed.id?'':'zapisze się samo'}</span><button type="button" class="btn sm" id="qClose" title="Zamknij (Esc)" aria-label="Zamknij">✕</button></div>`,
  multiQ()||z?`<div class="nwQz">${z?`<button type="button" class="nwA${on?' on':''}" data-edqz="${esc(z.id)}" style="${qzCol(z)}" aria-pressed="${on}">${on?ed.id?'✓ Gra w':'✓ Wejdzie do':'+ Dodaj do'}: ${qzIco(z)} ${esc(z.name)}</button>`:''}${chips?`<div class="l">${z?'Inne quizy':'W których quizach'}</div><div class="qzs big">${chips}</div>`:''}${ed.id?`<label class="chk wasF"><input type="checkbox" id="fWas"${isWas(d)?' checked':''}> <span>✓ Rozegrane <small>${w.length?`(było w: ${w.map(x=>qzIco(x)+' '+esc(x.name)).join(', ')})`:'(chowa się na liście)'}</small></span></label>`:''}</div>`:'']}
function nwFormUpd(){if(!nw()||!ed)return;const [a,b]=nwFormQz(),R=$('#right'),x=R?.querySelector('.nwRh'),y=R?.querySelector('.nwQz');if(x)x.outerHTML=a;if(y)y.outerHTML=b}
const nwFormTop=(t,catSel)=>nwFormQz().join('')+`<div class="row2 nwTc"><div><div class="l">Rodzaj</div><div class="tyh" id="chType">${t.i} ${esc(t.n)}<small>▾</small></div></div><div><div class="l">Kategoria</div>${catSel}</div></div>`;

/* kliknięcia w nowym układzie; true = załatwione */
function nwTog(ids,on){const z=curZ();if(!z)return;const Q=ids.map(id=>qs.find(q=>q.id===id)).filter(Boolean);if(!Q.length)return;if(on==null)on=!nwIn(Q[0],z);
  const W=Q.filter(q=>nwIn(q,z)!==on).map(q=>q.id),k=id=>z.id+'|'+id;if(!W.length)return;
  for(const id of W){pend.set(k(id),on);stay.add(id)}if(W.includes(ed?.id))nwFormUpd();render();
  return nwRun(async()=>{try{if(on)await qzAdd(W,z.id);else await setQz(W,L=>L.filter(x=>x!==z.id))}finally{for(const id of W)if(pend.get(k(id))===on)pend.delete(k(id));if(W.includes(ed?.id))nwFormUpd();render()}})}
function nwPick(id,shift,on){const L=visibleQs().map(q=>q.id),a=L.indexOf(lastChk||selQ),b=L.indexOf(id);
  if(shift&&a>=0&&b>=0)for(let i=Math.min(a,b);i<=Math.max(a,b);i++)on?checked.add(L[i]):checked.delete(L[i]);else on?checked.add(id):checked.delete(id);lastChk=id}
function nwNav(step){const L=visibleQs();if(!L.length)return;const i=L.findIndex(q=>q.id===selQ),j=i<0?(step>0?0:L.length-1):i+step;if(!L[j])return;openQ(L[j].id);
  requestAnimationFrame(()=>requestAnimationFrame(()=>$('.tbl .tr.on')?.scrollIntoView({block:'nearest'})))}
function nwClick(b,e){
  const D=b.dataset;
  if(D.fold!=null){fold.has(D.fold)?fold.delete(D.fold):fold.add(D.fold);localStorage.setItem('zq-edit-fold',JSON.stringify([...fold]));nwSide(tops());return true}
  if(D.cat){nwTop();return false}
  if(D.fil){nwTop();fil=D.fil;checked.clear();render();return true}
  if(D.nwadd){nwTog([D.nwadd]);return true}
  if(D.edqz&&D.edqz===curQz&&ed){if(ed.id)nwTog([ed.id]);else{const L=ed.d.quizzes||quizList().map(z=>z.id);ed.d.quizzes=L.includes(curQz)?L.filter(x=>x!==curQz):[...L,curQz];nwFormUpd()}return true}
  if(D.nwbulk!=null){const I=[...checked],on=!!D.nwbulk;checked.clear();nwTog(I,on);toast(on?`Dodane do quizu: ${I.length}`:`Wyjęte z quizu: ${I.length}`);return true}
  if(D.nwnav){nwNav(+D.nwnav);return true}
  if(D.nwz!=null){flush();curQz=D.nwz;localStorage.setItem('zq-edit-quiz',curQz);checked.clear();nwTop();if(tab!=='q'){tab='q';ed=null;edC=null;selQ=null;rightMode=null;$('#app').innerHTML=''}if(D.nwzc)sel=D.nwzc;search='';$('#search').value='';render();return true}
  if(D.sumo){sumO.has(D.sumo)?sumO.delete(D.sumo):sumO.add(D.sumo);render();return true}
  if(D.sumc||D.sumq){const q=D.sumq&&qs.find(x=>x.id===D.sumq);search='';$('#search').value='';nwTop();checked.clear();sel=q?q.cat:D.sumc;if(q){openQ(q.id);requestAnimationFrame(()=>requestAnimationFrame(()=>$('.tbl .tr.on')?.scrollIntoView({block:'center'})))}else render();return true}
  if(D.q&&(e.shiftKey||e.ctrlKey||e.metaKey)&&!e.target.closest('input')){nwPick(D.q,e.shiftKey,e.shiftKey||!checked.has(D.q));render();return true}
  if(D.zpick){zSel=D.zpick;render();return true}
  if(D.z2){const i=quizList().findIndex(z=>z.id===zSel),Z=quizList(),z=Z[i];if(!z)return true;const c=D.z2,L=z.cats||cats.filter(x=>!x.parent||!catOf(x.parent)).map(x=>x.id),out=L.includes(c);z.cats=out?L.filter(x=>x!==c):[...L,c];if(!out&&!qIn(c).some(q=>inQz(q,z)))toast('Kategoria jest w quizie. Kliknij ją i wybierz pytania.');saveQuizzes(Z);return true}
  return false}
document.addEventListener('click',e=>{shK=e.shiftKey},true);

/* usuwanie z „Cofnij”: pytanie wraca pod tym samym numerem, więc na swoje miejsce i do tych samych quizów */
function nwUndo(txt,D){undoD=D;$$('.nwU').forEach(x=>x.remove());clearTimeout(undoT);const d=document.createElement('div');d.className='nwU';d.innerHTML=`<span>${esc(txt)}</span><button type="button" class="btn sm">↺ Cofnij</button>`;d.querySelector('button').onclick=undoGo;document.body.append(d);undoT=setTimeout(()=>d.remove(),30000)}
async function undoGo(){const D=undoD;if(!D)return;undoD=null;clearTimeout(undoT);$$('.nwU').forEach(x=>x.remove());
  try{for(const {id,...c} of D.C||[])await db.doc('categories/'+id).set(c);for(let i=0;i<D.Q.length;i+=6)await Promise.all(D.Q.slice(i,i+6).map(({id,...q})=>db.doc('questions/'+id).set(q)));toast('Przywrócone')}catch(err){undoD=D;fail(err)}render()}
async function nwDel(ids){const Q=nwCopy(ids.map(id=>qs.find(q=>q.id===id)).filter(Boolean));if(!Q.length)return;
  if(ed&&ids.includes(ed.id)){clearTimeout(sT);ed=null;selQ=null;rightMode=null}
  const L=visibleQs(),i=L.findIndex(q=>q.id===Q[0].id);lastChk=null;
  try{for(let k=0;k<Q.length;k+=6)await Promise.all(Q.slice(k,k+6).map(q=>db.doc('questions/'+q.id).delete()))}catch(err){fail(err)}
  const gone=Q.filter(q=>!qs.some(x=>x.id===q.id));if(gone.length)nwUndo(gone.length>1?`Usunięte pytania: ${gone.length}`:`Usunięte pytanie${i>=0?' '+(i+1):''}`,{Q:gone});render()}
document.addEventListener('keydown',e=>{if(!nw()||tab!=='q'||$('.ov'))return;const t=e.target,typ=t.matches?.('input:not([type=checkbox]),textarea,select');
  if(typ){if(e.key==='Escape'){if(t.id==='catS'&&catS){t.value=catS='';nwSide(tops())}else if(t.id!=='search')t.blur()}
    if(e.key==='Enter'&&t.id==='catS'){const x=$('#nwC .cat');if(x&&catS){x.click();t.value=catS='';t.blur()}}return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&undoD){e.preventDefault();return undoGo()}
  if(e.ctrlKey||e.metaKey||e.altKey||t.closest?.('video,audio'))return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();nwNav(e.key==='ArrowDown'?1:-1)}
  else if(e.key.toLowerCase()==='d'&&selQ&&curZ())nwTog([selQ])});

/* zakładka „Quizy”: lista z lewej, obok wybrany quiz w całości */
function nwQuiz(){
  const Z=quizList();let i=Z.findIndex(z=>z.id===zSel);if(i<0)i=Math.max(0,Z.findIndex(z=>z.id===curQz),0);if(Z[i].done&&!zSel)i=Math.max(0,Z.findIndex(z=>!z.done));const z=Z[i];zSel=z.id;
  const dt=t=>new Date(t).toLocaleDateString('pl-PL',{day:'numeric',month:'numeric'}),inf=x=>{const L=nwQs(x),s=quizSec(L);return `${qNoFin(L).length} pyt.${finTxt(x)?' + 👑':''}${s?' · około '+minTxt(s):''}<span data-zmb="${esc(x.id)}" data-k="s" hidden></span>`};
  const card=x=>`<button type="button" class="nwZc${x===z?' on':''}" data-zpick="${esc(x.id)}" style="${qzCol(x)}" aria-pressed="${x===z}"><i>${qzIco(x)}</i><span><b>${esc(x.name)}</b><small>${x.done?'grany '+dt(x.done)+' · ':''}${inf(x)}</small></span></button>`;
  const A=Z.filter(x=>!x.done),D=Z.filter(x=>x.done).sort((a,b)=>b.done-a.done);
  const list=`<div class="lab">Twoje quizy</div>${A.map(card).join('')}<button type="button" class="addc" id="zNew">+ Nowy quiz</button>${D.length?`<div class="lab" style="margin-top:16px">✓ Rozegrane</div>${D.map(card).join('')}`:''}`;
  const T=noFin(cats.filter(c=>!c.parent||!catOf(c.parent))),L0=nwQs(z),s=quizSec(L0),L=qNoFin(L0),nI=c=>qIn(c.id).filter(q=>inQz(q,z)).length,In=T.filter(c=>zHas(z,c)),Out=T.filter(c=>!zHas(z,c)),E=In.filter(c=>!nI(c));
  const head=`<div class="zNm"><button type="button" class="zIc" data-zico="${i}" style="${qzCol(z)}" title="Zmień ikonkę quizu" aria-label="Zmień ikonkę quizu"><i>${qzIco(z)}</i><small>zmień</small></button><input class="in" data-zname="${i}" value="${esc(z.name)}" aria-label="Nazwa quizu"></div>
    <div class="nwN" style="${qzCol(z)}"><div><b>${L.length}</b><small>${nwPl(L.length,'pytanie','pytania','pytań')}</small></div><div><b>${In.length-E.length}</b><small>${nwPl(In.length-E.length,'kategoria','kategorie','kategorii')}</small></div><div title="Liczone z rodzaju pytań, przy około 6 osobach, razem z zasadami, selfie i podium"><b>${s?minTxt(s):'–'}</b><small>około, bez przerw</small></div></div>
    <div class="zMb" data-zmb="${esc(z.id)}" hidden></div>
    <button type="button" class="btn red" data-nwz="${esc(z.id)}" style="justify-content:center">✏️ Układaj pytania</button>
    <div class="seg"><button type="button" data-zstyle="${i}:zjeb" class="${z.style!=='family'?'on':''}">🔞 Wulgarny</button><button type="button" data-zstyle="${i}:family" class="${z.style==='family'?'on':''}">👨‍👩‍👧 Rodzinny</button></div>
    <label class="chk zDn"><input type="checkbox" data-zdone="${i}"${z.done?' checked':''}> <span>✓ Rozegrany <small>${z.done?dt(z.done):'(chowa quiz i jego pytania)'}</small></span></label>`;
  const foot=`<div class="sum">📺 Tak będzie na TV, kliknij, żeby powiększyć.</div>${Z.length>1?`<button type="button" class="btn sm danger" data-zdel="${i}">🗑 Usuń quiz</button>`:''}`;
  const kaf=(c,on)=>{const k=nI(c),n=qIn(c.id).length;return `<div class="nwKc${on?k?' on':' on zero':''}"><button type="button" class="nwKn" ${on?`data-nwz="${esc(z.id)}" data-nwzc="${esc(c.id)}" title="Otwórz pytania tej kategorii"`:`data-z2="${esc(c.id)}" title="Dodaj kategorię do quizu"`}><i>${esc(catIcon(c))}</i><span>${esc(c.name)}</span><small>${on?`<b>${k}</b> z ${n}`:n}</small></button><button type="button" class="nwKx" data-z2="${esc(c.id)}" title="${on?'Usuń z quizu':'Dodaj do quizu'}" aria-label="${on?'Usuń z quizu':'Dodaj do quizu'}: ${esc(c.name)}">${on?'✕':'+'}</button></div>`};
  const body=`<h3>W quizie<small>${In.length}</small></h3><div class="sum">Kliknij kategorię, żeby wybrać z niej pytania. Kolejność na TV jest taka jak na liście w „Pytaniach”.</div>${E.length?`<div class="sum nwE">🙈 Na TV się nie pokażą, bo nie mają włączonych pytań: <b>${E.map(c=>esc(c.name)).join(', ')}</b></div>`:''}<div class="nwKg">${In.map(c=>kaf(c,true)).join('')||'<div class="sum">Jeszcze nic. Kliknij kategorię niżej.</div>'}</div>
    ${finBox(z)}
    ${tpBox(z)}
    ${Out.length?`<h3 style="margin-top:14px">Poza quizem<small>${Out.length}</small></h3><div class="sum">Kliknij, żeby dodać.</div><div class="nwKg">${Out.map(c=>kaf(c,false)).join('')}</div>`:''}
    <label class="sum nwAl"><input type="checkbox" data-zall="${i}"${!z.cats?' checked':''}> Wszystkie kategorie, też te dodane później</label>`;
  let R=$('#app>.nwQ');
  if(!R){$('#app').innerHTML=`<div class="nwQ"><aside class="side" id="nwQl"></aside><section class="nwQa"><div class="zHd"></div><div class="pv" data-pv="${esc(z.id)}"><iframe src="podglad.html?menu&v=${VER}" title="Podgląd menu kategorii na TV" tabindex="-1"></iframe><button type="button" class="pvO" data-pvbig="${esc(z.id)}" aria-label="Powiększ podgląd menu na TV"><span>⤢</span></button></div><div class="zFt"></div></section><section class="nwQb"></section></div>`;R=$('#app>.nwQ');pvBind(R.querySelector('.pv'))}
  R.querySelector('#nwQl').innerHTML=list;R.querySelector('.zHd').innerHTML=head;R.querySelector('.zFt').innerHTML=foot;R.querySelector('.nwQb').innerHTML=body;
  const pv=R.querySelector('.pv');pv.dataset.pv=z.id;pv.querySelector('.pvO').dataset.pvbig=z.id;pvAll()}

/* ---------- przeciąganie ---------- */
async function reorder(list,fromId,toId,after){const L=list.slice(),i=L.findIndex(x=>x.id===fromId);if(i<0)return;const [it]=L.splice(i,1);let j=L.findIndex(x=>x.id===toId);if(j<0)return;if(after)j++;L.splice(j,0,it);
  const T=list.map(x=>x.createdAt||0).sort((a,b)=>a-b);for(let k=1;k<T.length;k++)if(T[k]<=T[k-1])T[k]=T[k-1]+1;
  return L.map((x,k)=>({x,t:T[k]})).filter(o=>o.x.createdAt!==o.t)}
async function writeOrder(coll,ch){for(const {x,t} of ch){const {id,...d}=x;d.createdAt=t;await db.doc(coll+'/'+id).set(d)}}
document.addEventListener('dragstart',e=>{const r=e.target.closest?.('[data-q],[data-cat],[data-zc]');if(!r)return;
  drag=r.dataset.q?{k:'q',id:r.dataset.q}:r.dataset.cat?{k:'c',id:r.dataset.cat}:{k:'z',id:r.dataset.zc,from:r.dataset.zfrom||''};
  if(drag.k==='q'&&checked.has(drag.id)&&checked.size>1)drag.many=[...checked];
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',drag.id);r.classList.add('dragging')});
document.addEventListener('dragend',()=>{drag=null;$$('.dragging,.dz-before,.dz-after,.dz-into,.over').forEach(x=>x.classList.remove('dragging','dz-before','dz-after','dz-into','over'))});
function dzClear(){$$('.dz-before,.dz-after,.dz-into,.over').forEach(x=>x.classList.remove('dz-before','dz-after','dz-into','over'))}
function zoneFor(e){if(!drag)return null;
  if(drag.k==='z'){const col=e.target.closest('[data-zcol]');return col?{el:col,cls:'over'}:null}
  const c=e.target.closest('.cat:not(.hidC)');const t=e.target.closest('.tbl:not(.hid) .tr');
  if(drag.k==='q'){if(c)return{el:c,cls:'dz-into'};if(t&&!search&&t.dataset.q!==drag.id&&!drag.many){const b=t.getBoundingClientRect();return{el:t,cls:e.clientY<b.top+b.height/2?'dz-before':'dz-after'}}return null}
  if(drag.k==='c'&&c&&c.dataset.cat!==drag.id){const me=catOf(drag.id),tg=catOf(c.dataset.cat),b=c.getBoundingClientRect(),y=(e.clientY-b.top)/b.height;
    const canInto=!tg.parent&&!kids(drag.id).length&&me.parent!==tg.id;
    if(canInto&&y>.3&&y<.7)return{el:c,cls:'dz-into'};return{el:c,cls:y<.5?'dz-before':'dz-after'}}
  return null}
document.addEventListener('dragover',e=>{const z=zoneFor(e);dzClear();if(!z)return;e.preventDefault();z.el.classList.add(z.cls)});
document.addEventListener('drop',e=>{const z=zoneFor(e);dzClear();if(!z||!drag)return;e.preventDefault();const D=drag;drag=null;dropOn(z,D)});
async function dropOn(z,D){
  try{
  if(D.k==='z'){const zid=z.el.dataset.zcol,Z=quizzes&&quizzes.length?quizzes:quizList();const zq=Z.find(x=>x.id===zid);if(!zq)return;if(!zq.cats)return toast('Ten quiz ma już wszystkie kategorie');if(!zq.cats.includes(D.id))zq.cats.push(D.id);if(D.from&&D.from!==zid){const f=Z.find(x=>x.id===D.from);if(f?.cats)f.cats=f.cats.filter(x=>x!==D.id)}await saveQuizzes(Z);return}
  if(D.k==='q'){const ids=D.many||[D.id];
    if(z.cls==='dz-into'){const cid=z.el.dataset.cat;for(const id of ids){const q=qs.find(x=>x.id===id);if(q&&q.cat!==cid){const {id:_,...d}=q;d.cat=cid;await db.doc('questions/'+id).set(d)}}if(ed&&ids.includes(ed.id))ed.d.cat=cid;toast(ids.length>1?`Przeniesione: ${ids.length}`:'Przeniesione do „'+catOf(cid).name+'”');checked.clear();render();return}
    const ch=await reorder(visibleQs(),D.id,z.el.dataset.q,z.cls==='dz-after');if(ch?.length){await writeOrder('questions',ch);if(ed){const m=ch.find(o=>o.x.id===ed.id);if(m)ed.d.createdAt=m.t}}return}
  if(D.k==='c'){const me=catOf(D.id),tg=catOf(z.el.dataset.cat);
    if(z.cls==='dz-into'){const {id,...d}=me;d.parent=tg.id;await db.doc('categories/'+id).set(d);toast('„'+me.name+'” jest teraz w „'+tg.name+'”');return}
    const np=tg.parent||'';if((me.parent||'')!==np){if(np&&kids(me.id).length)return toast('Kategoria z podkategoriami nie może być podkategorią');const {id,...d}=me;d.parent=np;await db.doc('categories/'+id).set(d);me.parent=np}
    const sib=cats.filter(c=>(c.parent&&catOf(c.parent)?c.parent:'')===np).sort(byT);const ch=await reorder(sib,me.id,tg.id,z.cls==='dz-after');if(ch?.length)await writeOrder('categories',ch);return}
  }catch(err){fail(err)}}
/* palcem: przytrzymaj ⋮⋮ i przesuń */
let tDrag=null;
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const h=e.target.closest?.('.h'),r=h?.closest('[data-q],.cat[data-cat]');if(!r)return;e.preventDefault();
  drag=r.dataset.q?{k:'q',id:r.dataset.q}:{k:'c',id:r.dataset.cat};r.classList.add('dragging');h.setPointerCapture?.(e.pointerId);tDrag={r,z:null,y:e.clientY,x:e.clientX,box:r.closest('.center,.side')};tDrag.t=setInterval(()=>{const b=tDrag.box?.getBoundingClientRect();if(!b)return;if(tDrag.y<b.top+70)tDrag.box.scrollTop-=12;else if(tDrag.y>b.bottom-90)tDrag.box.scrollTop+=12},16)});
document.addEventListener('pointermove',e=>{if(!tDrag)return;tDrag.y=e.clientY;const t=document.elementFromPoint(e.clientX,e.clientY);dzClear();const z=t?zoneFor({target:t,clientY:e.clientY}):null;tDrag.z=z;if(z)z.el.classList.add(z.cls)});
const tEnd=ok=>{if(!tDrag)return;const {z,r,t}=tDrag,D=drag;clearInterval(t);tDrag=null;drag=null;r.classList.remove('dragging');dzClear();if(ok&&z&&D)dropOn(z,D)};
document.addEventListener('pointerup',()=>tEnd(true));document.addEventListener('pointercancel',()=>tEnd(false));
document.addEventListener('dragstart',e=>{if(isM())e.preventDefault()},true);

/* ---------- quizy ---------- */
async function saveQuizzes(Z){try{await db.doc('settings/quizzes').set({list:Z});quizzes=Z;render()}catch(e){fail(e)}}
// wybór ikonki quizu; ikonka innego quizu jest zajęta, żeby dwa nie wyglądały tak samo
function pickIco(i){const Z=quizList(),z=Z[i];if(!z)return;const my=qzIco(z),busy=new Map(Z.filter(x=>x!==z).map(x=>[qzIco(x),x.name]));const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="pk pkI"><h2>Ikonka quizu „${esc(z.name)}”</h2><p>Będzie widać ją przy pytaniach i na pilocie. Wyszarzone ma już inny quiz.</p><div class="icG">${ZQquiz.PICK.map(e=>`<button type="button" data-ic="${e}" class="${e===my?'on':''}"${busy.has(e)?` disabled title="Ma ją quiz ${esc(busy.get(e))}"`:''}>${e}</button>`).join('')}</div><div style="text-align:right;margin-top:14px"><button type="button" class="btn" data-ic="">Anuluj</button></div></div>`;
  const off=()=>{o.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')off()};
  o.onclick=e=>{const b=e.target.closest('[data-ic]');if(e.target!==o&&!b)return;off();if(b?.dataset.ic)saveQuizzes(quizList().map(x=>x.id===z.id?{...x,ico:b.dataset.ic}:x))};document.addEventListener('keydown',k);document.body.append(o)}
// Ile potrwa quiz: sekundy na jedno pytanie danego rodzaju, razem z wyborem osoby, opisem kategorii, odpowiedzią i punktami (przy ok. 6 osobach)
const QSEC={text:60,img:60,abcd:60,zoom:75,faces:75,music:75,rev:80,lyrics:90,video:75,trzy:90,duel:90,auc:100,bomb:120,draw:120,vote:90,num:85,map:85,globus:90,mina:120,rys:130,tele:110,tylem:100,gp:90,tabu:100,szp:340,ank:150,znik:60,wiem:80,nitka:75,malarz:240,skala:120,kolej:90,stoper:60,pole:90,gluchy:270,zkola:190,czarna:240,cialo:90,dom:90,buzia:90,podaj:60};
// Do tego: pułapki i koła kary (średnio na pytanie), początek z zasadami i selfie razem z podium oraz ostatnia runda, w której gra tylko część pytań
const QSEC_KARY=8,QSEC_START=480,QSEC_FIN=360;
function quizSec(L){let s=0,fin=false;for(const q of L){const c=catOf(q.cat);if(cF(c,'fin')){fin=true;continue}const t=typeOf(q);s+=(QSEC[t==='duel'&&cF(c,'auc')?'auc':t]||60)+QSEC_KARY}return s||fin?s+QSEC_START+(fin?QSEC_FIN:0):0}
// szacunek, ile jedna gra tego quizu pobierze z limitu Supabase (na TV, który nic jeszcze nie pamięta)
const mbGra=z=>{const L=nwQs(z);if(!L.length)return null;const cicho=q=>{const c=catOf(q.cat);return !(q.audioId||q.videoId||q.ansVideoId||cF(c,'bomb')||cF(c,'lyrics'))};return window.ZQmiejsce?.gra?.(L.map(q=>q.audioId?{...q,rev:!!(q.audioRev||cF(catOf(q.cat),'rev'))}:q),quizSec(L.filter(cicho)))};
const mbSp=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0MB';
function mbFill(){if(tab!=='z')return;const Z=quizList(),M=new Map();$$('[data-zmb]').forEach(e=>{const id=e.dataset.zmb;if(!M.has(id)){const z=Z.find(x=>x.id===id);M.set(id,z?mbGra(z):null)}const g=M.get(id);e.hidden=!g;if(!g)return e.textContent='';
  if(e.dataset.k){e.textContent=` · 📶 ${mbSp(g.all)}`;return}
  e.title='Szacunek dla TV, który nie ma jeszcze żadnych plików tego quizu';e.innerHTML=`📶 Jedna gra pobierze około <b>${mbSp(g.all)}</b><small>${[['muzyka w tle',g.tlo],['piosenki i teledyski',g.pio],['zdjęcia',g.zdj]].filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>`${x[0]} ${mbSp(x[1])}`).join(', ')}. Na miesiąc masz ${mbSp(5000)}.</small>`})}
addEventListener('zq-pliki',()=>mbFill());
const minTxt=s=>{const m=s/60,r=m<60?Math.max(5,Math.round(m/5)*5):Math.round(m/10)*10,h=Math.floor(r/60);return [h?h+' h':'',r%60?r%60+' min':''].filter(Boolean).join(' ').replace(/ /g,'\u00a0')};
function drawQuizzes(){const Z=quizList(),V=[...Z.keys()].filter(i=>!Z[i].done||zOpen.has(Z[i].id)).sort((a,b)=>!!Z[a].done-!!Z[b].done),DN=[...Z.keys()].filter(i=>Z[i].done).sort((a,b)=>Z[b].done-Z[a].done),dt=t=>new Date(t).toLocaleDateString('pl-PL',{day:'numeric',month:'numeric'}),T0=cats.filter(c=>!c.parent||!catOf(c.parent)),T=noFin(T0),n=id=>qIn(id).length,at=c=>cats.indexOf(catOf(c.parent)||c)*1e4+cats.indexOf(c);
  const qList=z=>{const S=new Set();for(const c of (z.cats?z.cats.map(catOf).filter(Boolean):T0))for(const q of qIn(c.id))if(inQz(q,z))S.add(q);return [...S]},qcount=z=>qNoFin(qList(z)).length,qTime=z=>{const s=quizSec(qList(z));return s?'około\u00a0'+minTxt(s):''},nz=(id,z)=>{const a=qIn(id),b=a.filter(q=>inQz(q,z)).length;return b===a.length?b:`${b} z ${a.length}`};
  const inTv=(c,z)=>qIn(c.id).some(q=>inQz(q,z));
  const all=`<h3>📚 Wszystkie kategorie<small>${T.length}</small></h3><div class="sum">Przeciągnij kategorię do quizu obok.</div>${T.map(c=>`<div class="card" draggable="true" data-zc="${esc(c.id)}"><span class="h">⋮⋮</span>${esc(catIcon(c))} ${esc(c.name)}<span class="n">${n(c.id)}</span></div>`).join('')}`;
  // lista w quizie stoi w tej samej kolejności co kafelki na TV
  const LZ=Z.map(z=>z.cats?noFin(z.cats.map(catOf).filter(Boolean)).sort((a,b)=>at(a)-at(b)):null);
  const head=(z,i)=>`<div class="zNm"><button type="button" class="zIc" data-zico="${i}" style="${qzCol(z)}" title="Zmień ikonkę quizu" aria-label="Zmień ikonkę quizu"><i>${qzIco(z)}</i><small>zmień</small></button><input class="in" data-zname="${i}" value="${esc(z.name)}" aria-label="Nazwa quizu"></div><div class="sum">${(LZ[i]||T).length} kat. · ${qcount(z)} pyt.${finTxt(z)?' · 👑 '+finTxt(z):''}</div>${qTime(z)?`<div class="zTm" title="Liczone z rodzaju pytań, przy około 6 osobach, razem z zasadami, selfie i podium">⏱ ${qTime(z)} <small>bez przerw</small></div>`:''}<div class="zMb" data-zmb="${esc(z.id)}" hidden></div><label class="chk zDn"><input type="checkbox" data-zdone="${i}"${z.done?' checked':''}> <span>✓ Rozegrany <small>${z.done?dt(z.done):'(chowa quiz i jego pytania)'}</small></span></label>`;
  const doneC=`<h3>✓ Rozegrane<small>${DN.length}</small></h3><div class="sum">Schowane na listach razem ze swoimi pytaniami. Nic się nie skasowało.</div>${DN.map(i=>{const z=Z[i],o=zOpen.has(z.id);return `<div class="zDc" style="${qzCol(z)}"><i>${qzIco(z)}</i><div><b>${esc(z.name)}</b><small>${dt(z.done)} · ${qcount(z)} pyt.${qTime(z)?' · '+qTime(z):''}<span data-zmb="${esc(z.id)}" data-k="s" hidden></span></small></div><button type="button" class="btn sm" data-zopen="${esc(z.id)}">${o?'Schowaj':'Pokaż'}</button><button type="button" class="btn sm" data-zback="${i}" title="Odznacz, quiz i jego pytania wrócą na listy">↺ Cofnij</button></div>`}).join('')}`;
  const body=(z,i)=>{const L=LZ[i],off=(L||T).filter(c=>!inTv(c,z));return `${off.length?`<div class="sum pvN">🙈 Na TV się nie pokażą, bo nie mają włączonych pytań: <b>${off.map(c=>esc(c.name)).join(', ')}</b></div>`:''}
    <div class="seg"><button type="button" data-zstyle="${i}:zjeb" class="${z.style!=='family'?'on':''}">🔞 Wulgarny</button><button type="button" data-zstyle="${i}:family" class="${z.style==='family'?'on':''}">👨‍👩‍👧 Rodzinny</button></div>
    <label class="sum" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-zall="${i}"${!L?' checked':''}> Wszystkie kategorie (też te dodane później)</label>
    ${L?L.map(c=>`<div class="card${inTv(c,z)?'':' offTv'}" draggable="true" data-zc="${esc(c.id)}" data-zfrom="${esc(z.id)}"><span class="h">⋮⋮</span>${esc(catIcon(c))} ${esc(c.name)}<span class="n" title="pytań w tym quizie">${nz(c.id,z)}</span><button type="button" class="x" data-zrm="${i}:${esc(c.id)}" title="Usuń z quizu">✕</button></div>`).join('')+`<div class="zone dOnly">Upuść tutaj, żeby dodać</div><select class="in" data-zadd="${i}"><option value="">+ Dodaj kategorię…</option>${T.filter(c=>!z.cats.includes(c.id)).map(c=>`<option value="${esc(c.id)}">${esc(catIcon(c))} ${esc(c.name)}</option>`).join('')}</select>`:'<div class="sum">Gra ze wszystkich kategorii. Odznacz, żeby wybrać ręcznie.</div>'}
    ${finBox(z)}
    ${tpBox(z)}
    ${Z.length>1?`<button type="button" class="btn sm danger" data-zdel="${i}" style="margin-top:auto">🗑 Usuń quiz</button>`:''}`};
  // podglądy zostają na miejscu, wymienia się tylko reszta kolumny: ramka z TV nie ładuje się od nowa po każdym kliknięciu
  const key=V.map(i=>Z[i].id).join()+'|'+DN.length,R=$('#app>.qz');
  if(R&&R.dataset.key===key){R.querySelector('.zAll').innerHTML=all;if(DN.length)R.querySelector('.zDone').innerHTML=doneC;R.querySelectorAll('.col[data-zcol]').forEach((c,k)=>{const i=V[k];c.querySelector('.zHd').innerHTML=head(Z[i],i);c.querySelector('.zBd').innerHTML=body(Z[i],i)})}
  else{$('#app').innerHTML=`<div class="qz" data-key="${esc(key)}">
  <div class="col dOnly zAll">${all}</div>
  ${V.map(i=>[Z[i],i]).map(([z,i])=>`<div class="col zCol" style="${qzCol(z)}" data-zcol="${esc(z.id)}"><div class="zHd">${head(z,i)}</div><div class="pv" data-pv="${esc(z.id)}"><iframe src="podglad.html?menu&v=${VER}" title="Podgląd menu kategorii na TV" tabindex="-1"></iframe><button type="button" class="pvO" data-pvbig="${esc(z.id)}" aria-label="Powiększ podgląd menu na TV"><span>⤢</span></button></div><div class="sum">📺 Tak będzie na TV, kliknij, żeby powiększyć. Kolejność zmienisz w „Pytaniach”, przeciągając kategorie za ⋮⋮.</div><div class="zBd">${body(z,i)}</div></div>`).join('')}
  ${DN.length?`<div class="col zDone">${doneC}</div>`:''}
  <button type="button" class="newq" id="zNew"><b>+</b><span style="font:900 16px Montserrat;color:#cfd1d8">Nowy quiz</span><span class="sum">np. „Wigilia u babci” albo „Kawalerski Piotrka”</span></button></div>`;
    $$('#app .pv').forEach(pvBind)}
  pvAll()}
/* podgląd menu kategorii: prawdziwy ekran TV (podglad.html?menu) w ramce 1280x720, tylko pomniejszony */
const PVW=1280,PVH=720;
const pvData=id=>{const z=quizList().find(x=>x.id===id);return z&&JSON.stringify({z,cats,qs:qs.map(q=>({id:q.id,cat:q.cat,quizzes:q.quizzes||null,createdAt:q.createdAt||0,imageId:q.imageId||null,audioId:q.audioId||null,videoId:q.videoId||null}))})};
function pvSet(box){const f=box.querySelector('iframe'),set=f?.contentWindow?.__pvSet;if(!set)return;const d=pvData(box.dataset.pv);if(!d||box._d===d)return;box._d=d;try{set(d)}catch(err){console.error(err)}
  const z=quizList().find(x=>x.id===box.dataset.pv);box.classList.toggle('empty',!f.contentDocument.querySelector('.tile'));box.classList.add('ok');box.setAttribute('aria-label','Menu kategorii: '+(z?.name||''))}
const pvAll=()=>$$('.pv').forEach(pvSet);
const pvRO=new ResizeObserver(L=>{for(const e of L)e.target.querySelector('iframe').style.transform=`scale(${e.contentRect.width/PVW})`});
function pvBind(box){box.querySelector('iframe').addEventListener('load',()=>{box._d='';pvSet(box)});if(!box.closest('.pvBig'))pvRO.observe(box)}
function pvClose(){const o=$('.pvBig');if(!o)return;o.remove();if(o.dataset.h){mSkip=true;history.back()}}
function pvFit(){const o=$('.pvBig');if(!o)return;const b=o.querySelector('.pv'),w=innerWidth,h=innerHeight,rot=isM()&&h>w,m=isM()?8:40,top=rot?0:56;
  // telefon trzymany pionowo: obraz leży bokiem, żeby był jak największy
  const k=rot?Math.min((w-2*m)/PVH,(h-2*m-60)/PVW):Math.min((w-2*m)/PVW,(h-m-top)/PVH);
  b.style.cssText=`width:${PVW}px;height:${PVH}px;transform:translate(-50%,-50%) rotate(${rot?90:0}deg) scale(${k});top:calc(50% + ${rot?-30:top/2-m/4}px)`;o.classList.toggle('rot',rot)}
function pvOpen(id){const z=quizList().find(x=>x.id===id);if(!z)return;const o=document.createElement('div');o.className='ov pvBig';
  o.innerHTML=`<div class="pvT"><b>${qzIco(z)} ${esc(z.name)}</b><span class="sum">Kafelek z podkategoriami możesz kliknąć.</span><button type="button" class="btn red" data-pvx>✕ Zamknij</button></div><div class="pv" data-pv="${esc(id)}"><iframe src="podglad.html?menu&v=${VER}" title="Podgląd menu kategorii na TV"></iframe></div>`;
  document.body.append(o);pvBind(o.querySelector('.pv'));pvFit();if(isM()){o.dataset.h='1';history.pushState({zq:mDepth,pv:1},'')}
  o.onclick=e=>{if(e.target===o||e.target.closest('[data-pvx]'))pvClose()}}
addEventListener('resize',pvFit);
addEventListener('message',e=>{if(e.origin===location.origin&&e.data==='pv-close')pvClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')pvClose()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pvbig]');if(b)pvOpen(b.dataset.pvbig)});
/* koło kary: 5 pól z punktami jest zawsze, do tego najwyżej 10 zadań z listy */
const PEN_PTS=['+1','+3','−1','−3','−5'],PEN_MAX=10;let penF=false,penPk=null,penPkF=null;
const penLst=()=>(penF?pensFam:pens)||[],penPck=()=>{const L=penLst(),k=penF?penPkF:penPk;return(k?L.filter(x=>k.includes(x)):L).slice(0,PEN_MAX)};
const penTidy=x=>x.replace(/^\s*(?:[-–—•*]|\d{1,2}[.)])\s+/,'').trim();
async function penSet(L,P){const o={list:pens||[],family:pensFam||[],pick:penPk,pickFam:penPkF};if(!L.length)P=null;if(penF){o.family=L;o.pickFam=P}else{o.list=L;o.pick=P}
  try{await db.doc('settings/penalties').set(o);pens=o.list;pensFam=o.family;penPk=o.pick;penPkF=o.pickFam;render()}catch(err){fail(err)}}
function penCol(){const L=penLst(),P=penPck(),n=P.length;
  return `<h3>🎯 Koło kary</h3><div class="sum">Kręci nim ten, kto ma 2 pudła z rzędu. Koło ma najwyżej <b>15 pól</b>: 5 z punktami i do ${PEN_MAX} zadań z listy.</div>
  <b class="lbl">Zawsze w kole (punkty dopisują się same)</b><div class="penP">${PEN_PTS.map(x=>`<span class="${x[0]==='+'?'up':''}">${x}</span>`).join('')}</div>
  <div class="seg" style="margin-top:12px"><button type="button" data-penf="0" class="${penF?'':'on'}">🔞 Wulgarny</button><button type="button" data-penf="1" class="${penF?'on':''}">👨‍👩‍👧 Rodzinny</button></div>
  <div class="penN${n>=PEN_MAX?' full':''}"><b>${n} z ${PEN_MAX}</b> zadań w kole<small>${!L.length?'Lista jest pusta, więc gra bierze gotowe zadania.':n>=PEN_MAX&&L.length>n?'Koło pełne. Żeby wstawić inne, najpierw coś odznacz.':n<PEN_MAX&&L.length>n?'Kliknij kółko przy zadaniu, żeby je wstawić.':n<PEN_MAX?`Jest miejsce na jeszcze ${PEN_MAX-n}.`:''}</small></div>
  <div class="penL">${L.map((x,i)=>{const on=P.includes(x);return `<div class="penR${on?' on':''}"><button type="button" class="penC" data-pentog="${i}" aria-pressed="${on}" title="${on?'Jest w kole, kliknij, żeby wyjąć':'Kliknij, żeby wstawić do koła'}">${on?'✓':''}</button><textarea rows="1" data-pened="${i}" aria-label="Zadanie">${esc(x)}</textarea><button type="button" class="penX" data-pendel="${i}" title="Usuń z listy">✕</button></div>`}).join('')}</div>
  <b class="lbl">Dodaj zadania</b><textarea class="in" id="penNew" placeholder="Każde zadanie w nowej linijce, możesz wkleić kilka naraz"></textarea><button type="button" class="btn red" id="penAdd">+ Dodaj do listy</button>`}
const penGrow=()=>$$('.penL textarea').forEach(t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'});
/* Zdjęcia do pułapki. bgm.trapPicQ[zdjęcie] = quizy, w których gra. Bez wpisu gra we wszystkich, także w tych, które dopiero powstaną.
   Tryb zaznaczania (tpM) przypisuje wiele zdjęć naraz. Rozegrane quizy są schowane pod przyciskiem, tak jak na listach pytań. */
let tpM=false,tpAll=false,tpU=null;const tpC=new Set();
const tpHas=(id,z)=>{const q=bgm?.trapPicQ?.[id];return !q||q.includes(z.id)},tpZs=()=>tpAll?quizList():liveQz(),tpPl=n=>n+' '+nwPl(n,'zdjęcie','zdjęcia','zdjęć');
const tpAt=id=>liveQz().filter(z=>tpHas(id,z)),tpNone=id=>!tpAt(id).length;
function tpQ(id){const L=liveQz(),I=tpAt(id);return !I.length?'⚠ żaden':I.length===L.length&&L.length>1?'wszystkie':I.length===1?qzIco(I[0])+' '+esc(I[0].name||'Quiz'):I.map(qzIco).join(' ')}
const tpGr=()=>{const P=bgm?.trapPics||[],L=liveQz();return [['all','Wszystkie',P],['each',L.length>1?'W każdym quizie':'W quizie '+(L[0]?.name||''),P.filter(id=>tpAt(id).length===L.length)],['none','Bez quizu',P.filter(tpNone)]].filter(([k,,l])=>k==='all'||l.length&&l.length<P.length)};
const tpChips=()=>`<b>Zaznacz:</b>${tpGr().map(([k,n,l])=>`<button type="button" class="btn sm${l.length===tpC.size&&l.every(x=>tpC.has(x))?' on':''}" data-tpgr="${k}">${esc(n)} (${l.length})</button>`).join('')}`;
const tpMore=()=>{const n=quizList().filter(z=>z.done).length;return n&&liveQz().length<quizList().length?`<button type="button" class="btn sm" data-tpall>${tpAll?'Schowaj rozegrane quizy':`Pokaż rozegrane quizy (${n})`}</button>`:''};
function tpPan(){const n=tpC.size,L=tpZs();
  return `<div class="tpBh"><b>${n?'Zaznaczone: '+tpPl(n):'Kliknij zdjęcia, które chcesz przypisać'}</b><button type="button" class="btn sm red" data-tpmode="0">Gotowe</button></div>
  ${n?`<small class="hint">W których quizach mają się pokazywać?</small>${L.map(z=>{const c=[...tpC].filter(id=>tpHas(id,z)).length,st=c===n?'all':c?'some':'none';return `<div class="tpR" style="${qzCol(z)}"><button type="button" class="tpZ ${st}" data-tpz="${esc(z.id)}" aria-pressed="${st==='all'}"><i>${st==='all'?'✓':st==='some'?'–':''}</i><span>${qzIco(z)} ${esc(z.name||'Quiz')}</span><small>${st==='all'?'są tu':st==='some'?`${c} z ${n}`:'nie ma'}</small></button>${quizList().length>1?`<button type="button" class="btn sm" data-tponly="${esc(z.id)}">Tylko tu</button>`:''}</div>`}).join('')}${tpMore()}`:''}
  ${tpU?`<div class="tpUn"><span>${esc(tpU.t)}</span><button type="button" class="btn sm" id="tpUndo">↺ Cofnij</button></div>`:''}`}
const tpThumb=(id,i)=>`<div class="tpT${(bgm?.trapAR?.[id]||1.5)<1?' pi':''}${!tpM&&tpSel===id?' sel':''}${tpM&&tpC.has(id)?' on':''}${tpNone(id)?' no':''}" data-tpsel="${esc(id)}" title="${tpM?'Kliknij, żeby zaznaczyć':'Kliknij, żeby ustawić kadr i quizy'}">${ZQmini.html(id,`style="object-position:${(bgm?.trapFocus?.[id]||[50,35]).join('% ')}%"`)}<i class="ck">✓</i><button type="button" class="btn sm danger" data-tprm="${i}" aria-label="Usuń zdjęcie">✕</button><span class="q">${tpQ(id)}</span></div>`;
// pudełko w „Quizach”: które zdjęcia wyskoczą przy pułapce w tym quizie; kliknięte zdjęcie otwiera się w ustawieniach
const tpAllZ=new Set();
function tpBox(z){const P=(bgm?.trapPics||[]).filter(id=>tpHas(id,z)),N=12,all=tpAllZ.has(z.id)||P.length<=N+1,L=all?P:P.slice(0,N);
  return `<div class="fnB tpBx${P.length?' on':''}"><div class="fnH"><i>🥃</i><div><b>Zdjęcia do pułapki</b><small>${P.length?`${tpPl(P.length)}${P.length>4?', TV losuje 4 naraz':''}`:'Brak, pułapka jest bez zdjęć'}</small></div><button type="button" class="btn sm" data-tpgo2="">${P.length?'Zmień':'Wybierz'} ›</button></div>
  ${P.length?`<div class="tpL">${L.map(id=>`<button type="button" class="tpT${(bgm?.trapAR?.[id]||1.5)<1?' pi':''}" data-tpgo2="${esc(id)}" title="Ustaw kadr i quizy tego zdjęcia" aria-label="Ustaw to zdjęcie">${ZQmini.html(id,`style="object-position:${(bgm?.trapFocus?.[id]||[50,35]).join('% ')}%"`)}</button>`).join('')}</div><div class="tl">${P.length>N+1?`<button type="button" class="btn sm" data-tpall2="${esc(z.id)}">${all?'Pokaż mniej':`Pokaż wszystkie (${P.length})`}</button>`:''}<button type="button" class="btn sm" data-tpshow="${esc(z.id)}">▶ Zobacz jak na TV</button></div>`:''}</div>`}
// odświeża same zaznaczenia i napisy, bez rysowania zdjęć od nowa
function tpPaint(){const G=$('#tpG');if(!G||!tpM||!$('#tpB'))return render();
  G.querySelectorAll('.tpT').forEach(e=>{const id=e.dataset.tpsel;e.classList.toggle('on',tpC.has(id));e.classList.toggle('no',tpNone(id));e.querySelector('.q').innerHTML=tpQ(id)});
  $('#tpCh').innerHTML=tpChips();$('#tpB').innerHTML=tpPan()}
function tpSet(fn,t){const all=quizList().map(z=>z.id),Q={...(bgm?.trapPicQ||{})};tpU={Q:bgm?.trapPicQ||{},t};
  for(const id of tpC){const cur=new Set(fn(Q[id]?Q[id].filter(x=>all.includes(x)):all)),v=all.filter(x=>cur.has(x));if(v.length===all.length)delete Q[id];else Q[id]=v}
  return saveBg({trapPicQ:Q},tpPaint)}
function tpSec(){const P=bgm?.trapPics||[],L=liveQz(),many=quizList().length>1;
  return `<div class="f tpHd"><b>📸 Zdjęcia z popijaw${P.length?` (${P.length})`:''}</b>${tpM?'':'<p class="hint" style="margin:4px 0">Przy pułapce, po 5 sekundach samego napisu, TV rzuca na ekran 4 losowe zdjęcia przypisane do quizu, w którym gracie, a po około 10 sekundach następne. Leci tak, aż klikniesz na pilocie „Koniec pułapki”. Quiz bez zdjęć ma samego króla z wyrokiem.</p>'}</div>
  ${tpM?`<div class="tl tpCh" id="tpCh">${tpChips()}</div>`:`<div class="tl"><label class="btn sm">➕ Dodaj zdjęcia<input type="file" id="tpIn" accept="image/*" multiple hidden></label>${many&&P.length?'<button type="button" class="btn sm red" data-tpmode="1">☑️ Przypisz do quizów</button>':''}</div>
  <div class="tpPv"><b class="lbl">👁 Pokaż pułapkę tak jak na TV</b><div class="tl">${L.map(z=>`<button type="button" class="btn sm" data-tpshow="${esc(z.id)}">▶ ${qzIco(z)} ${esc(z.name||'Quiz')} <small>${tpPl(P.filter(id=>tpHas(id,z)).length)}</small></button>`).join('')}</div></div>
  ${P.length?'<p class="hint" style="margin:8px 0 0">Kliknij zdjęcie, żeby ustawić jego kadr, obrót i quizy.</p>':''}`}
  <div class="tpG${tpM?' tpOn':''}" id="tpG">${P.map(tpThumb).join('')}</div>${tpM?`<div class="tpB" id="tpB">${tpPan()}</div>`:''}`}
// podgląd pułapki: ten sam ekran co na TV, z prawdziwymi zdjęciami i dźwiękiem, na zmyślonym graczu
function tpShow(id){const z=quizList().find(x=>x.id===id);if(!z)return;const P=(bgm?.trapPics||[]).filter(x=>tpHas(x,z)),u=x=>ZQ.imgUrl(x),M=k=>Object.fromEntries(P.filter(x=>bgm?.[k]?.[x]!=null).map(x=>[u(x),bgm[k][x]]));
  const o=document.createElement('div');o.className='ov pvBig pvPul';
  o.innerHTML=`<div class="pvT"><b>${qzIco(z)} ${esc(z.name||'Quiz')}</b><span class="sum">${P.length?`${tpPl(P.length)} w tym quizie, TV losuje 4 naraz.`:'Ten quiz nie ma zdjęć, więc pułapka jest bez nich.'}</span>${P.length>4?'<button type="button" class="btn" data-tpgo="1">🔀 Inne <span>zdjęcia</span></button>':''}<button type="button" class="btn" data-tpgo="">▶ Od <span>początku</span><em>nowa</em></button><button type="button" class="btn red" data-pvx>✕<span> Zamknij</span></button></div><div class="pv"><iframe src="podglad.html?pulapka&v=${VER}" title="Podgląd pułapki na TV" allow="autoplay"></iframe></div>`;
  document.body.append(o);const f=o.querySelector('iframe');f.onload=()=>{f.contentWindow.__pulSet?.({z:{name:z.name,style:z.style},tpp:P.map(u),tpf:M('trapFocus'),tpfit:M('trapFit'),tpar:M('trapAR'),trs:bgm?.trap?.id?u(bgm.trap.id):null});o.querySelector('.pv').classList.add('ok')};
  pvFit();if(isM()){o.dataset.h='1';history.pushState({zq:mDepth,pv:1},'')}
  o.onclick=e=>{const g=e.target.closest('[data-tpgo]');if(g)return f.contentWindow.__pulGo?.(!!g.dataset.tpgo);if(e.target===o||e.target.closest('[data-pvx]'))pvClose()}}
function drawPens(){
  const old=[...document.querySelectorAll('.pens .col')].map(c=>c.scrollTop),pn=$('#penNew')?.value,ws=window.scrollY,ps=$('.pens')?.scrollTop||0;
  $('#app').innerHTML=`<div class="psec mOnly">${['🎯 Kary','🎶 Muzyka','🎡 Koło','🥃 Pułapka'].map((n,i)=>`<button type="button" data-psec="${i}" class="${i===pSec?'on':''}">${n}</button>`).join('')}</div><div class="pens" data-s="${pSec}"><div class="col">${penCol()}</div>
  <div class="col"><h3>🎶 Muzyka w tle</h3><div class="sum">Leci cicho na TV przez całą grę, utwory po kolei w kółko. Cichnie tylko przy pytaniach z muzyką, filmikiem, karaoke, bombą i przy kołach.</div>
  ${ML().map((t,i,a)=>`<div class="f bgRow" data-bgi="${i}"><div class="tl"><span class="bgH" title="Przeciągnij, żeby zmienić kolejność" style="cursor:grab;padding:0 6px;font-size:1.3em;opacity:.7;user-select:none">⠿</span><b>${i+1}.</b><input data-bgnm="${i}" value="${esc(t.name||'Utwór')}" title="Nazwa widoczna na TV" style="flex:1;min-width:0"><button type="button" class="btn sm" data-bgmv="${i}:-1" ${i?'':'disabled'}>▲</button><button type="button" class="btn sm" data-bgmv="${i}:1" ${i<a.length-1?'':'disabled'}>▼</button><button type="button" class="btn sm danger" data-bgrm="${i}">✕</button></div><audio controls preload="none" src="${esc(ZQ.imgUrl(t.id))}" style="width:100%"></audio></div>`).join('')}
  <label class="btn ${ML().length?'':'red'}">🎵 Dodaj utwory (mp3)<input type="file" id="bgIn" accept="audio/*" multiple hidden></label>
  ${ML().length?`<div class="f" style="margin-top:10px"><label for="bgVol">Głośność na TV: <b id="bgVolT">${Math.round((bgm.vol??.3)*100)}%</b></label><input type="range" id="bgVol" min="5" max="80" step="5" value="${Math.round((bgm.vol??.3)*100)}" style="width:100%"></div>`:'<div class="sum" style="margin-top:8px">Najlepiej utwory bez śpiewu, 2–3 minuty.</div>'}
  </div><div class="col"><h3>🎬 Twoje zdjęcie do zwiastuna</h3><div class="sum">Zwiastun leci na TV po selfie. Na jego końcu jest plansza „Reżyseria”, a na niej to zdjęcie. Bez zdjęcia jest tam lew z kuflem.</div>
  <div class="tl" style="align-items:center;gap:12px;margin-bottom:18px">${bgm?.rez?.id?`<img src="${esc(ZQ.imgUrl(bgm.rez.id))}" alt="Zdjęcie reżysera" style="width:92px;height:92px;object-fit:cover;object-position:50% 20%;border-radius:12px">`:''}<label class="btn${bgm?.rez?.id?' sm':''}">📷 ${bgm?.rez?.id?'Zmień':'Dodaj swoje zdjęcie'}<input type="file" id="rezIn" accept="image/*" hidden></label>${bgm?.rez?.id?'<button type="button" class="btn sm danger" id="rezDel">✕ Usuń</button>':''}</div>
  <h3>🎡 Dźwięk koła fortuny</h3><div class="sum">Gra przez czas kręcenia kołem (ok. 5 s) i cichnie na końcu. Bez pliku zostaje standardowe tykanie.</div>
  ${bgm?.wheel?.id?`<div class="f"><b>${esc(bgm.wheel.name||'Dźwięk')}</b><audio controls preload="none" src="${esc(ZQ.imgUrl(bgm.wheel.id))}" style="width:100%"></audio></div><div class="tl"><label class="btn sm">🔁 Zmień<input type="file" id="whIn" accept="audio/*" hidden></label><button type="button" class="btn sm danger" id="whDel">✕ Wróć do tykania</button></div>`:`<label class="btn">🎵 Wgraj dźwięk koła<input type="file" id="whIn" accept="audio/*" hidden></label>`}<div class="f" style="margin-top:10px"><b>Gotowe dźwięki koła</b></div>${WHB.map(([f,n])=>`<div class="tl" style="align-items:center;gap:6px;margin:4px 0"><audio controls preload="none" src="sfx/${f}.mp3" style="height:32px;flex:1;min-width:0"></audio><button type="button" class="btn sm${bgm?.wheel?.id==='sfx/'+f+'.mp3'?' on':''}" data-whb="${f}" data-whn="${esc(n)}">${bgm?.wheel?.id==='sfx/'+f+'.mp3'?'✓ '+esc(n):'Użyj: '+esc(n)}</button></div>`).join('')}
  </div><div class="col"><h3>🥃 Pułapka</h3><b class="lbl">Dźwięk</b><p class="hint">Gra w kółko, kiedy na TV wyskakuje „PUŁAPKA!”, aż klikniesz na pilocie „Koniec pułapki”. Do tego czasu pytanie i telefony gości czekają, a ekipa pije. Bez pliku zostaje zwykły efekt.</p>
  ${bgm?.trap?.id?`<div class="f"><b>${esc(bgm.trap.name||'Dźwięk')}</b><audio controls preload="none" src="${esc(ZQ.imgUrl(bgm.trap.id))}" style="width:100%"></audio></div><div class="tl"><label class="btn sm">🔁 Zmień<input type="file" id="trIn" accept="audio/*" hidden></label><button type="button" class="btn sm danger" id="trDel">✕ Usuń</button></div>`:`<label class="btn">🎵 Wgraj dźwięk pułapki<input type="file" id="trIn" accept="audio/*" hidden></label>`}
  ${tpSec()}
  ${!tpM&&tpSel&&(bgm?.trapPics||[]).includes(tpSel)?(()=>{const fc=bgm?.trapFocus?.[tpSel]||[50,35];return `<div class="f" id="tpOne" style="margin-top:10px"><b>Kadr zdjęcia</b><p class="hint" style="margin:4px 0">Kliknij na zdjęciu w miejsce, które ma być na środku (np. twarze). Po prawej widać, jak wyjdzie na TV.</p>
  <div style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"><div style="position:relative;display:inline-block;cursor:crosshair" id="tpFull"><img src="${esc(ZQ.imgUrl(tpSel))}" alt="" style="display:block;max-width:240px;max-height:220px"><i style="position:absolute;left:${fc[0]}%;top:${fc[1]}%;width:16px;height:16px;margin:-8px;border:3px solid #ff2a3a;border-radius:50%;box-shadow:0 0 0 2px #fff;pointer-events:none"></i></div>
  <div style="width:${(bgm?.trapAR?.[tpSel]||1.5)<1&&bgm?.trapFit?.[tpSel]!=='contain'?'130px;aspect-ratio:.7':'220px;aspect-ratio:1.9'};border:4px solid #fff;border-bottom-width:10px;border-radius:4px;overflow:hidden;background:#000"><img src="${esc(ZQ.imgUrl(tpSel))}" alt="" style="width:100%;height:100%;${bgm?.trapFit?.[tpSel]==='contain'?'object-fit:contain;object-position:50% 50%':`object-fit:cover;object-position:${fc[0]}% ${fc[1]}%`}"></div></div>
  <div class="tl" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-tprot="1">↻ Obróć w prawo</button><button type="button" class="btn sm" data-tprot="3">↺ Obróć w lewo</button>
  <button type="button" class="btn sm${bgm?.trapFit?.[tpSel]==='contain'?'':' on'}" data-tpfit="cover" title="Zdjęcie wypełnia całą ramkę, brzegi mogą się uciąć">⬛ Wypełnij ramkę</button><button type="button" class="btn sm${bgm?.trapFit?.[tpSel]==='contain'?' on':''}" data-tpfit="contain" title="Widać całe zdjęcie, wolne miejsce jest ciemne">🖼️ Całe zdjęcie</button></div>
  <div class="f" style="margin-top:10px"><b>W których quizach?</b><div class="tl" style="gap:6px;margin-top:6px;flex-wrap:wrap">${tpZs().map(z=>{const on=tpHas(tpSel,z);return `<button type="button" class="btn sm${on?' on':''}" data-tpq="${esc(z.id)}">${on?'✓ ':''}${qzIco(z)} ${esc(z.name||'Quiz')}</button>`}).join('')}${tpMore()}</div></div>
  <button type="button" class="btn sm" data-tpsel="" style="margin-top:6px">Gotowe</button></div>`})():''}
  <div class="f" style="margin-top:10px"><b>Gotowe dźwięki pułapki</b></div>${TRB.map(([f,n])=>`<div class="tl" style="align-items:center;gap:6px;margin:4px 0"><audio controls preload="none" src="sfx/${f}.mp3" style="height:32px;flex:1;min-width:0"></audio><button type="button" class="btn sm${bgm?.trap?.id==='sfx/'+f+'.mp3'?' on':''}" data-trb="${f}" data-trn="${esc(n)}">${bgm?.trap?.id==='sfx/'+f+'.mp3'?'✓ '+esc(n):'Użyj: '+esc(n)}</button></div>`).join('')}</div></div></div>`
  penGrow();document.querySelectorAll('.pens .col').forEach((c,i)=>{if(old[i])c.scrollTop=old[i]});
  if(pn&&$('#penNew'))$('#penNew').value=pn;
  window.scrollTo(0,ws);if(ps)$('.pens').scrollTop=ps;
  const miss=(bgm?.trapPics||[]).filter(id=>!bgm?.trapAR?.[id]);
  if(miss.length&&!arBusy){arBusy=true;Promise.all(miss.map(id=>new Promise(ok=>{const im=new Image();im.onload=()=>ok([id,+(im.naturalWidth/im.naturalHeight).toFixed(3)]);im.onerror=()=>ok(null);im.src=ZQ.imgUrl(id)})))
    .then(r=>{const m=Object.fromEntries(r.filter(Boolean));if(Object.keys(m).length)return saveBg({trapAR:{...(bgm?.trapAR||{}),...m}})}).finally(()=>{arBusy=false})}}
let arBusy=false;

/* ---------- kliknięcia ---------- */
document.addEventListener('click',async e=>{
  const b=e.target.closest('button,[data-q],[data-cat],[data-memb],label.drop,#chType');
  if(!e.target.closest('.more'))$('#menu').hidden=true;
  if(!b)return;
  if(b.dataset.mback!==undefined){if(history.state?.zq&&mDepth)history.back();else{mUp();render()}return}
  if(b.dataset.psec){pSec=+b.dataset.psec;$$('.psec button').forEach(x=>x.classList.toggle('on',x===b));$('.pens').dataset.s=pSec;penGrow();scrollTo(0,0);return}
  if(b.id==='mImport'){$('#impIn').click();$('#menu').hidden=true;return}
  if(b.dataset.zfin){const [z,n]=b.dataset.zfin.split('|');return finPick(z,+n)}
  if(b.dataset.tpall2){const k=b.dataset.tpall2;tpAllZ.has(k)?tpAllZ.delete(k):tpAllZ.add(k);return render()}
  if(b.dataset.tpgo2!=null){const id=b.dataset.tpgo2,many=quizList().length>1;pSec=3;tpU=null;tpAll=false;tpC.clear();tpSel=id||null;tpM=!id&&many&&!!(bgm?.trapPics||[]).length;$('[data-tab=p]').click();requestAnimationFrame(()=>requestAnimationFrame(()=>(id&&$('#tpOne')||$('.tpHd'))?.scrollIntoView({block:'start'})));return}
  if(b.dataset.zfinq!=null){const c=finCat();if(!c)return;if(!nw())curQz='';$('[data-tab=q]').click();requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelector(`[data-cat="${CSS.escape(c.id)}"]`)?.click()));return}
  if(b.dataset.tab){flush();ed=null;edC=null;rightMode=null;selQ=null;mCat=false;tab=b.dataset.tab;$('#app').innerHTML='';return render()}
  if(b.id==='moreBtn'){$('#menu').hidden=!$('#menu').hidden;return}
  if(b.id==='mLogout'){await ZQ.sb.auth.signOut();location.reload();return}
  if(b.id==='mBackup'){const data=JSON.stringify({uwaga:'W tym pliku są pytania, kategorie, quizy, kary i ustawienia (muzyka w tle, koło, pułapka). Zdjęcia, piosenki i filmy zostają na serwerze, tutaj są tylko ich numery.',categories:cats,questions:qs,penalties:pens,penaltiesFamily:pensFam,penaltiesPick:penPk,penaltiesPickFam:penPkF,quizzes,music:bgm},null,1),a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='mocny-wieczor-kopia-'+new Date().toISOString().slice(0,10)+'.json';a.click();$('#menu').hidden=true;toast('Kopia pobrana. Zdjęcia, piosenki i filmy zostają na serwerze, w pliku ich nie ma.');return}
  if(nw()&&nwClick(b,e))return;
  if(b.dataset.cat&&!e.target.closest('.h')){if(ed){flush();ed=null;selQ=null;rightMode=null}sel=b.dataset.cat;mCat=true;search='';$('#search').value='';checked.clear();if(rightMode==='cat'){rightMode=null;edC=null}return render()}
  if(b.id==='addCat')return openCat(null);
  if(b.id==='editCat')return openCat(sel);
  if(b.id==='clrSearch'){search='';$('#search').value='';return render()}
  if(b.id==='addQ'||b.id==='addQ2'){const cat=sel;return cF(catOf(cat),'fin')?newQ('abcd',cat):pickType(cat,t=>newQ(t,cat))}
  if(b.id==='bulkImg'){$('#bulkIn').click();return}
  if(b.dataset.hidfix){const [k,t,zid]=b.dataset.hidfix.split('|'),z=quizList().find(x=>x.id===zid);if(!z)return;b.disabled=true;const Q=hidQs().filter(q=>q.cat===t);
    try{if(k==='c')await saveQuizzes(quizList().map(x=>x.id===zid?{...x,cats:x.cats?[...x.cats,t]:null}:x));const left=Q.filter(q=>!inQz(q,z)).map(q=>q.id);if(left.length)await setQz(left,L=>L.concat(zid));toast(`${Q.length} pyt. gra teraz w: ${z.name}`)}catch(err){fail(err)}return render()}
  if(b.dataset.memb){const z=quizzes&&quizzes.find(x=>x.id===b.dataset.memb),c=catOf(sel),top=c.parent?c.parent:c.id;if(!z)return;if(!z.cats)z.cats=cats.filter(x=>!x.parent).map(x=>x.id);if(z.cats.includes(top))z.cats=z.cats.filter(x=>x!==top);else{z.cats.push(top);const A=qIn(top);if(A.length&&!A.some(q=>inQz(q,z)))toast('Kategoria jest w quizie, ale bez pytań. Klikaj '+qzIco(z)+' przy pytaniach')}return saveQuizzes(quizzes)}
  if(b.dataset.finz){finZ=b.dataset.finz;return render()}
  if(b.dataset.fset)return finSet(+b.dataset.fset);
  if(b.dataset.was!=null){showWas=!showWas;localStorage.setItem('zq-edit-was',showWas?'1':'');return render()}
  if(b.id==='bWas'){const I=[...checked],on=!I.every(id=>WAS.has(id));b.disabled=true;try{await setWas(I,on);toast(on?`Odhaczone jako rozegrane: ${I.length}`:`Wracają na listę: ${I.length}`)}catch(err){fail(err)}checked.clear();return render()}
  if(b.id==='qzNone'){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent=nw()?'Na pewno?':'Na pewno odznaczyć wszystkie?';return}b.disabled=true;b.textContent='Odznaczam…';try{const K=liveQz().map(z=>z.id);await setQz(qIn(sel).map(q=>q.id),L=>L.filter(x=>!K.includes(x)));toast('Odznaczone. Teraz klikaj pytania po jednym')}catch(err){fail(err)}return render()}
  if(b.dataset.q&&!e.target.closest('input,.h'))return openQ(b.dataset.q);
  if(b.id==='bNone'){checked.clear();return render()}
  if(b.id==='bDup'){for(const id of checked){const q=qs.find(x=>x.id===id);if(!q)continue;const {id:_,...d}=q;fresh(d).createdAt=Date.now()+Math.random();await db.collection('questions').doc().set(d)}toast('Zduplikowane: '+checked.size);checked.clear();return render()}
  if(b.id==='bDel'&&nw()){const I=[...checked];checked.clear();return nwDel(I)}
  if(b.id==='bDel'){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Na pewno usunąć '+checked.size+'?';return}for(const id of checked)await db.doc('questions/'+id).delete();toast('Usunięte: '+checked.size);if(ed&&checked.has(ed.id)){ed=null;rightMode=null}checked.clear();return render()}
  /* panel pytania */
  if(b.dataset.pod&&ed)return podPick(+b.dataset.pod);
  if(b.id==='chType'){return pickType(ed.d.cat,t=>{ed.type=t;swapMedia(t);if((t==='music'||t==='rev')&&!ed.d.text)ed.d.text='Jaka to melodia?';save();drawRight()})}
  if(b.dataset.qtog){const qid=b.closest('.tr').dataset.q,zid=b.dataset.qtog;const q=qs.find(x=>x.id===qid),z=quizList().find(x=>x.id===zid);if(!q||!z)return;b.classList.toggle('on');try{if(plays(q,z))await setQz([qid],L=>L.filter(x=>x!==zid));else await qzAdd([qid],zid)}catch(err){fail(err)}return render()}
  if(b.dataset.edqz){const zid=b.dataset.edqz,all=quizList().map(z=>z.id);let L=ed.d.quizzes?ed.d.quizzes.slice():all.slice();const z=quizList().find(x=>x.id===zid),c=catOf(ed.d.cat);if(plays(ed.d,z))L=L.filter(x=>x!==zid);else{L=L.concat(zid);if(c&&!zHas(z,c))await catInto(c.id,zid,[ed.id])}ed.d.quizzes=all.every(x=>L.includes(x))?null:all.filter(x=>L.includes(x));if(!L.length)toast('Tego pytania nie ma teraz w żadnym quizie');save(true);return drawRight()}
  if(b.dataset.p){ed.d.points=+b.dataset.p;save();return drawRight()}
  if(b.dataset.rm){const k=b.dataset.rm;ed.d[k]=null;if(k==='imageId')ed.d.zoom=ed.type==='zoom'?{x:.5,y:.5}:null;if(k==='audioId')ed.d.audioVideo=false;save(true);return drawRight()}
  if(b.dataset.mark){const k=b.dataset.mark,v=$(k.startsWith('audio')?'#v_audioId':k.startsWith('ansVideo')?'#v_ansVideoId':'#v_videoId');if(!v)return;const t=Math.round(v.currentTime*10)/10;if(k==='videoStop'&&t<=ed.d.videoStart)return toast('Stop musi być po starcie');if(k==='audioCytEnd'&&t<(+ed.d.audioStart||0)+.5)return toast('Koniec cytatu musi być po jego początku');if(k==='audioAnsStart'&&ed.type==='lyrics'&&!t)return toast('Przesuń piosenkę do miejsca, od którego ma lecieć');ed.d[k]=t;const zc=k==='audioStart'&&ed.d.audioCytEnd&&ed.d.audioCytEnd<t+.5;if(zc)ed.d.audioCytEnd=0;save(true);toast(zc?'Początek: '+mm1(t)+'. Teraz zaznacz koniec cytatu':'Ustawione: '+mm1(t));const keep=v.currentTime,gra=ed.type==='lyrics'&&k==='audioStart'&&!v.paused;drawRight();const nv=$('#'+v.id);if(nv){nv.currentTime=keep;if(gra)nv.play().catch(()=>{})}return}
  if(b.dataset.nud){const [k,x]=b.dataset.nud.split('|'),d=ed.d,v=$('#v_audioId');const t=Math.max(0,Math.round(((+d[k]||0)+ +x)*10)/10),A=k==='audioStart'?t:+d.audioStart||0,E=k==='audioCytEnd'?t:+d.audioCytEnd||0;if(E&&E<A+.5)return toast('Cytat musi mieć co najmniej pół sekundy');d[k]=t;save(true);drawRight();const n=$('#v_audioId');if(n)k==='audioStart'?pvClip(n,t,1.5):pvClip(n,Math.max(A,t-1.5),t-Math.max(A,t-1.5));return}
  if(b.dataset.kar0){ed.d.audioAnsStart=0;save(true);return drawRight()}
  if(b.dataset.karp){const d=ed.d,v=$('#v_audioId'),A=+d.audioStart||0,E=+d.audioCytEnd||0;if(!v)return;if(b.dataset.karp==='cyt')pvClip(v,A,E-A);else pvClip(v,+d.audioAnsStart||E||(d.audioVideo?0:A),8);return}
  if(b.dataset.revplay){revPlay(+b.dataset.revplay);return}
  if(b.dataset.clip){const [k,n]=b.dataset.clip.split('|'),v=$(k==='ansVideoStart'?'#v_ansVideoId':'#v_audioId'),d=ed.d;if(v)pvClip(v,(k==='audioAnsStart'&&!d.audioVideo?d.audioAnsStart||d.audioStart:d[k])||0,+n);return}
  if(b.id==='qClose'){flush();ed=null;selQ=null;rightMode=null;return render()}
  if(b.id==='qDup'){const d=fresh({...ed.d});d.createdAt=Date.now();const r=db.collection('questions').doc();await r.set(JSON.parse(JSON.stringify(d)));toast('Zduplikowane');return openQ(r.id)}
  if(b.id==='qDel'&&nw())return nwDel([ed.id]);
  if(b.id==='qDel'){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Na pewno usunąć?';return}await db.doc('questions/'+ed.id).delete();ed=null;selQ=null;rightMode=null;toast('Usunięte');return render()}
  /* kategoria */
  if(b.dataset.col){edC.d.color=b.dataset.col;$$('#cCol button').forEach(x=>x.classList.toggle('on',x===b));return}
  if(b.id==='cCancel'){edC=null;rightMode=null;return render()}
  if(b.id==='cSave')return saveCat();
  if(b.id==='cDel'){const ids=[edC.id,...kids(edC.id).map(x=>x.id)],Q=qs.filter(q=>ids.includes(q.cat));if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent=Q.length||ids.length>1?`Usunąć razem z ${Q.length} pyt.${ids.length>1?' i '+(ids.length-1)+' podkat.':''}?`:'Na pewno?';return}
    const back=nw()?{Q:nwCopy(Q),C:nwCopy(ids.map(catOf).filter(Boolean))}:null;
    try{for(const q of Q)await db.doc('questions/'+q.id).delete();for(const id of ids.slice(1))await db.doc('categories/'+id).delete();await db.doc('categories/'+edC.id).delete();sel=null;edC=null;rightMode=null;if(back)nwUndo('Usunięta kategoria: '+back.C[0].name,back);else toast('Kategoria usunięta');render()}catch(err){fail(err)}return}
  /* quizy */
  if(b.dataset.zback)return markDone(+b.dataset.zback,false);
  if(b.dataset.zopen){const id=b.dataset.zopen;zOpen.has(id)?zOpen.delete(id):zOpen.add(id);render();if(zOpen.has(id))setTimeout(()=>document.querySelector(`[data-zcol="${CSS.escape(id)}"]`)?.scrollIntoView({behavior:'smooth',block:'start',inline:'center'}),120);return}
  if(b.dataset.zico)return pickIco(+b.dataset.zico);
  if(b.dataset.zstyle){const [i,s]=b.dataset.zstyle.split(':'),Z=quizList();Z[+i].style=s;return saveQuizzes(Z)}
  if(b.dataset.zrm){const [i,id]=b.dataset.zrm.split(':'),Z=quizList();Z[+i].cats=Z[+i].cats.filter(x=>x!==id);return saveQuizzes(Z)}
  if(b.dataset.zdel){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Na pewno usunąć ten quiz?';return}const Z=quizList(),z=Z[+b.dataset.zdel];
    // po skasowaniu rozegranego quizu jego pytania dalej są rozegrane
    const W=z?.done?qs.filter(q=>q.was==null&&plays(q,z)&&wasIn(q).length===1).map(q=>q.id):[];if(W.length){b.disabled=true;b.textContent='Usuwam…';try{await setWas(W,true)}catch(err){fail(err);return render()}}
    Z.splice(+b.dataset.zdel,1);return saveQuizzes(Z)}
  if(b.id==='zNew'){const Z=quizList();Z.push({id:zSel=Math.random().toString(36).slice(2,10),name:'Nowy quiz',style:'family',cats:[]});await saveQuizzes(Z);setTimeout(()=>{const ins=$$('[data-zname]');ins[ins.length-1]?.select()},100);return}
  if(b.dataset.penf!=null){penF=b.dataset.penf==='1';return drawPens()}
  if(b.dataset.pentog!=null){const L=penLst(),x=L[+b.dataset.pentog],P=penPck();if(P.includes(x))return penSet(L,P.filter(y=>y!==x));if(P.length>=PEN_MAX)return toast('W kole zmieści się '+PEN_MAX+' zadań. Najpierw odznacz inne.');return penSet(L,[...P,x])}
  if(b.dataset.pendel!=null){if(!b.classList.contains('sure')){$$('.penX.sure').forEach(x=>{x.classList.remove('sure');x.textContent='✕'});b.classList.add('sure');b.textContent='Usuń?';return}const L=penLst(),x=L[+b.dataset.pendel];return penSet(L.filter(y=>y!==x),penPck().filter(y=>y!==x))}
  if(b.id==='penAdd'){const t=$('#penNew'),L=penLst(),P=penPck(),low=new Set(L.map(x=>x.toLowerCase())),N=[];let dup=0;for(const x of t.value.split('\n').map(penTidy)){if(!x)continue;if(low.has(x.toLowerCase())){dup++;continue}low.add(x.toLowerCase());N.push(x)}
    if(!N.length)return toast(dup?'To zadanie już jest na liście':'Wpisz zadanie');const free=Math.max(0,PEN_MAX-P.length),into=N.slice(0,free);t.value='';await penSet([...L,...N],[...P,...into]);
    return toast(`Dodane: ${N.length}${into.length<N.length?`. Do koła weszło ${into.length}, reszta czeka na liście`:''}${dup?`. Pominięte powtórki: ${dup}`:''}`)}
});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.pened!=null)return penGrow();
  if(t.id==='search'){search=t.value.trim();selQ=selQ;checked.clear();if(nw())nwTop();return render()}
  if(t.id==='catS'){catS=t.value.trim();return nwSide(tops())}
  if(t.dataset.tri&&ed){const A=String(ed.d.answer||'').split('\n'),W=[0,1,2].map(i=>A[i]||'');W[+t.dataset.tri]=t.value.replace(/\n/g,' ');ed.d.answer=W.join('\n').replace(/\s+$/,'');save();tvPrev();return}
  if(t.dataset.w&&ed){const W=[0,1,2].map(i=>(ed.d.wrong||[])[i]||'');W[+t.dataset.w]=t.value;ed.d.wrong=W;save();tvPrev();return}
  if(t.dataset.spq!=null&&ed){ed.d.items=t.value.split('\n').map(x=>x.trim()).filter(Boolean);save();return}
  if(t.dataset.end&&ed){const E=[0,1].map(i=>ed.d.ends?.[i]||'');E[+t.dataset.end]=t.value;ed.d.ends=E;save();tvPrev();return}
  if(t.dataset.it&&ed){const [i,j]=t.dataset.it.split('|').map(Number),L=Array.isArray(ed.d.items)?ed.d.items:[];for(let n=0;n<=i;n++)if(L[n]==null)L[n]=ed.type==='nitka'||ed.type==='pole'||ed.type==='czarna'?'':ed.type==='wiem'||ed.type==='kolej'?['','','']:['',''];if(ed.type==='nitka'||ed.type==='pole'||ed.type==='czarna')L[i]=t.value;else{L[i]=[...L[i]];L[i][j]=t.value}ed.d.items=L;save();tvPrev();return}
  if(t.id==='fAbout'&&ed){ed.d.about=t.checked;save();return}
  if(t.dataset.k&&ed){ed.d[t.dataset.k]=t.value;save();if(t.dataset.k==='text'||ed.type==='abcd'||ed.type==='nitka'||ed.type==='szp'||ed.type==='malarz'||ed.type==='stoper'||ed.type==='zkola'||ed.type==='czarna'||ed.type==='podaj'||CEL[ed.type])tvPrev();return}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset?.pened!=null){e.preventDefault();e.target.blur()}});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.dataset.pened!=null){const L=penLst().slice(),i=+t.dataset.pened,x=L[i],v=t.value.replace(/\s+/g,' ').trim();if(x==null||v===x)return;if(!v||L.some((y,j)=>j!==i&&y.toLowerCase()===v.toLowerCase())){t.value=x;penGrow();return toast(v?'To zadanie już jest na liście':'Puste zadanie. Usuń je krzyżykiem.')}const P=penPck().map(y=>y===x?v:y);L[i]=v;await penSet(L,P);return toast('Zapisane')}
  if(t.id==='fCel'&&ed){const T=ed.type,k=t.value,n=celN(T,k),wk=ed.d.cel,was=wk?celN(T,wk):'';ed.d.cel=n?k:null;if(n){if(!ed.d.text.trim()||was&&ed.d.text===celQ(T,wk))ed.d.text=celQ(T,k);if(!ed.d.answer.trim()||ed.d.answer===was){ed.d.answer=n;if(was&&was!==n)ed.d.note=''}}save();return drawRight()}
  if(t.id==='fKraj'&&ed){const c=window.ZQ_SWIAT?.by[t.value];ed.d.kraj=c?c.id:null;ed.d.answer=c?c.name:'';if(c&&(!ed.d.text.trim()||/^Gdzie leż[yą] /.test(ed.d.text)))ed.d.text=krajQ(c.name);save();return drawRight()}
  if(t.dataset.zdone){return markDone(+t.dataset.zdone,t.checked)}
  if(t.id==='fWas'&&ed){const q={...ed.d,id:ed.id};if(t.checked||wasIn(q).length)ed.d.was=t.checked?1:0;else delete ed.d.was;save(true);toast(t.checked?'Odhaczone jako rozegrane':'Wraca na listę');return}
  if(t.id==='qzSel'){curQz=t.value;localStorage.setItem('zq-edit-quiz',curQz);if(nw()){checked.clear();nwTop()}else sel=null;return render()}
  if(t.dataset.chk&&nw()){nwPick(t.dataset.chk,shK,t.checked);return drawCenter()}
  if(t.dataset.chk){t.checked?checked.add(t.dataset.chk):checked.delete(t.dataset.chk);return drawCenter()}
  if(t.id==='chkAll'){const L=visibleQs();if(t.checked)L.forEach(q=>checked.add(q.id));else checked.clear();return drawCenter()}
  if(t.id==='bMoveSel'&&t.value){const cid=t.value;for(const id of checked){const q=qs.find(x=>x.id===id);if(q){const {id:_,...d}=q;d.cat=cid;await db.doc('questions/'+id).set(d)}}toast('Przeniesione: '+checked.size);checked.clear();return render()}
  if(t.id==='bQzSel'&&t.value){const v=t.value,[op,zid]=v.split(':'),I=[...checked];const K=liveQz().map(z=>z.id);if(op==='only')await setQz(I,L=>L.filter(x=>x===zid||!K.includes(x)));if(op==='rm')await setQz(I,L=>L.filter(x=>x!==zid));else for(const x of v==='*'?K:[zid])await qzAdd(I,x);toast('Zmienione: '+checked.size);checked.clear();return render()}
  if(t.id==='bPtsSel'&&t.value){const p=+t.value;for(const id of checked){const q=qs.find(x=>x.id===id);if(q){const {id:_,...d}=q;d.points=p;await db.doc('questions/'+id).set(d)}}toast('Punkty ustawione: '+checked.size);checked.clear();return render()}
  if(t.id==='fCat'&&ed){ed.d.cat=t.value;save(true);return drawRight()}
  if(t.dataset.file){putFile(t.dataset.file,t.files[0]);return}
  if(t.id==='bulkIn'){const fs=[...t.files];t.value='';if(!fs.length||!sel)return;const c=catOf(sel),zoom=cF(c,'zoom'),inZq=nw()&&curZ();let i=0;if(inZq)await nwRun(()=>catInto(c.id,inZq.id,[]));
    for(const f of fs){i++;toast(`Wgrywam ${i} z ${fs.length}…`);try{const a=await assets.upload(await shrink(f));await db.collection('questions').doc().set({cat:sel,text:c.def||'',answer:'',note:'',hint:'',points:zoom?3:catPts(sel),zoom:zoom?{x:.5,y:.5}:null,imageId:a.id,answerImageId:null,quizzes:inZq?[inZq.id]:newQz(),createdAt:Date.now()+i})}catch(err){fail(err)}}
    toast('Dodane zdjęcia: '+fs.length+'. Uzupełnij odpowiedzi.');return}
  if(t.dataset.zadd!==undefined&&t.value){const Z=quizList(),z=Z[+t.dataset.zadd];if(z.cats&&!z.cats.includes(t.value))z.cats.push(t.value);return saveQuizzes(Z)}
  if(t.dataset.zname!==undefined){const Z=quizList();Z[+t.dataset.zname].name=t.value.trim()||'Quiz';return saveQuizzes(Z)}
  if(t.dataset.zall!==undefined){const Z=quizList(),z=Z[+t.dataset.zall];z.cats=t.checked?null:cats.filter(x=>!x.parent).map(x=>x.id);return saveQuizzes(Z)}
});
/* upuszczanie plików na pola */
document.addEventListener('dragover',e=>{const d=e.target.closest?.('[data-drop]');if(d&&!drag&&e.dataTransfer.types.includes('Files')){e.preventDefault();d.classList.add('over')}});
document.addEventListener('dragleave',e=>{const d=e.target.closest?.('[data-drop]');if(d)d.classList.remove('over')});
document.addEventListener('drop',e=>{const d=e.target.closest?.('[data-drop]');if(d&&e.dataTransfer.files.length){e.preventDefault();d.classList.remove('over');putFile(d.dataset.drop,e.dataTransfer.files[0])}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.ov')&&ed&&!e.target.matches('input,textarea')){ed=null;selQ=null;rightMode=null;render()}});
const ML=()=>bgm?.list||(bgm?.id?[{id:bgm.id,name:bgm.name}]:[]);
const TRB=[['pulapka-dramat','Dramat'],['pulapka-syrena','Syrena']];
const WHB=[['kolo-teleturniej','Teleturniej'],['werble','Werble'],['ruletka','Ruletka'],['bandyta','Jednoręki bandyta']];
// zapisy idą po kolei: kolejne kliknięcie w trakcie zapisu dopisuje się zaraz po nim, więc szybkie klikanie nic nie gubi
async function saveBg(o,paint){bgm={...(bgm||{}),list:ML(),vol:bgm?.vol??.3,wheel:bgm?.wheel||null,...o};delete bgm.id;delete bgm.name;paint?.();bgD=1;
  bgW??=(async()=>{try{while(bgD){bgD=0;await db.doc('settings/music').set(bgm)}}finally{bgD=0;bgW=null}})();
  try{await bgW;(paint||render)()}catch(err){console.error(err);toast('Nie udało się zapisać')}}
const nm=f=>f.name.replace(/\.[^.]+$/,'');
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='bgIn'&&t.files.length){const fs=[...t.files];t.value='';const add=[];for(const [i,f] of fs.entries()){if(f.size>50e6){toast(f.name+': za duży (max 50 MB)');continue}toast(`Wgrywam ${i+1} z ${fs.length}…`);try{add.push({id:(await assets.upload(f)).id,name:nm(f)})}catch(err){console.error(err);toast('Nie udało się wgrać '+f.name)}}if(add.length){await saveBg({list:[...ML(),...add]});toast('Dodane utwory: '+add.length)}}
  if(t.dataset?.bgnm!=null){const L=ML(),i=+t.dataset.bgnm;if(L[i]){L[i]={...L[i],name:t.value.trim()||L[i].name};await saveBg({list:L});toast('Zapisano nazwę')}return}
  if(t.id==='tpIn'&&t.files.length){const fs=[...t.files];t.value='';const add=[];for(const [i,f] of fs.entries()){toast(`Wgrywam zdjęcie ${i+1}/${fs.length}…`);try{add.push((await assets.upload(await shrink(f))).id)}catch(err){console.error(err);toast('Nie udało się wgrać '+f.name)}}if(add.length){const o={trapPics:[...(bgm?.trapPics||[]),...add]};
      // przy kilku quizach nowe zdjęcia czekają bez quizu, od razu zaznaczone, z panelem do wyboru
      if(quizList().length>1){o.trapPicQ={...(bgm?.trapPicQ||{}),...Object.fromEntries(add.map(id=>[id,[]]))};tpM=true;tpSel=null;tpU=null;tpC.clear();add.forEach(id=>tpC.add(id))}
      await saveBg(o);toast(tpM?'Dodane: '+tpPl(add.length)+'. Wybierz quizy':'Zdjęcia dodane');if(tpM)requestAnimationFrame(()=>requestAnimationFrame(()=>[...$$('.tpT')].find(e=>e.dataset.tpsel===add[0])?.scrollIntoView({block:'center'})))}return}
  if(t.id==='rezIn'&&t.files[0]){const f=t.files[0];t.value='';toast('Wgrywam zdjęcie…');try{await saveBg({rez:{id:(await assets.upload(await shrink(f,1200))).id}});toast('Zdjęcie do zwiastuna gotowe')}catch(err){console.error(err);toast('Nie udało się wgrać zdjęcia')}return}
  if(t.id==='trIn'&&t.files[0]){const f=t.files[0];t.value='';if(f.size>50e6)return toast('Plik za duży (max 50 MB)');toast('Wgrywam dźwięk…');try{await saveBg({trap:{id:(await assets.upload(f)).id,name:nm(f)}});toast('Dźwięk pułapki gotowy')}catch(err){console.error(err);toast('Nie udało się wgrać')}return}
  if(t.id==='whIn'&&t.files[0]){const f=t.files[0];t.value='';if(f.size>50e6)return toast('Plik za duży (max 50 MB)');toast('Wgrywam dźwięk…');try{await saveBg({wheel:{id:(await assets.upload(f)).id,name:nm(f)}});toast('Dźwięk koła gotowy')}catch(err){console.error(err);toast('Nie udało się wgrać')}}
  if(t.id==='bgVol'&&bgm){await saveBg({vol:+t.value/100});toast('Głośność zapisana')}});
document.addEventListener('input',e=>{if(e.target.id==='bgVol')$('#bgVolT').textContent=e.target.value+'%'});
document.addEventListener('click',async e=>{const ff=e.target.closest('#tpFull');if(ff&&tpSel){const R=ff.getBoundingClientRect(),x=Math.round(Math.max(0,Math.min(100,(e.clientX-R.left)/R.width*100))),y=Math.round(Math.max(0,Math.min(100,(e.clientY-R.top)/R.height*100)));return saveBg({trapFocus:{...(bgm?.trapFocus||{}),[tpSel]:[x,y]}})}
  const b=e.target.closest('[data-bgmv],[data-bgrm],#whDel,[data-whb],#trDel,#rezDel,[data-trb],[data-tprm],[data-tpsel],[data-tpfit],[data-tprot],[data-tpq],[data-tpmode],[data-tpgr],[data-tpz],[data-tponly],[data-tpall],#tpUndo,[data-tpshow]');if(!b)return;
  if(b.dataset.tpshow)return tpShow(b.dataset.tpshow);
  if(b.dataset.tpall!=null){tpAll=!tpAll;return tpM?tpPaint():render()}
  if(b.dataset.tpmode){tpM=b.dataset.tpmode==='1';tpSel=null;tpU=null;tpAll=false;tpC.clear();render();if(tpM)requestAnimationFrame(()=>requestAnimationFrame(()=>$('.tpHd')?.scrollIntoView({block:'start'})));return}
  if(tpM&&b.dataset.tpsel){const k=b.dataset.tpsel;tpC.has(k)?tpC.delete(k):tpC.add(k);tpU=null;return tpPaint()}
  if(b.dataset.tpgr){const l=tpGr().find(x=>x[0]===b.dataset.tpgr)?.[2]||[],same=l.length===tpC.size&&l.every(x=>tpC.has(x));tpC.clear();if(!same)l.forEach(x=>tpC.add(x));tpU=null;return tpPaint()}
  if(b.dataset.tpz&&tpC.size){const k=b.dataset.tpz,z=quizList().find(x=>x.id===k),on=[...tpC].every(id=>tpHas(id,z));return tpSet(L=>on?L.filter(x=>x!==k):[...L,k],`${tpPl(tpC.size)}: ${on?'już nie w':'dodane do'} „${z.name||'Quiz'}”`)}
  if(b.dataset.tponly&&tpC.size){const k=b.dataset.tponly;return tpSet(()=>[k],`${tpPl(tpC.size)}: tylko w „${quizList().find(x=>x.id===k)?.name||'Quiz'}”`)}
  if(b.id==='tpUndo'&&tpU){const Q=tpU.Q;tpU=null;return saveBg({trapPicQ:Q},tpPaint)}
  if(b.dataset.tpq&&tpSel){const L=quizList().map(q=>q.id),Q={...(bgm?.trapPicQ||{})};let cur=Q[tpSel]?[...Q[tpSel]]:[...L];const k=b.dataset.tpq;cur=cur.includes(k)?cur.filter(x=>x!==k):[...cur,k];if(L.every(x=>cur.includes(x)))delete Q[tpSel];else Q[tpSel]=cur;return saveBg({trapPicQ:Q})}
  if(b.dataset.tpfit&&tpSel){const F={...(bgm?.trapFit||{})};if(b.dataset.tpfit==='contain')F[tpSel]='contain';else delete F[tpSel];return saveBg({trapFit:F})}
  if(b.dataset.tprot&&tpSel){if(b.disabled)return;b.disabled=true;toast('Obracam…');try{const old=tpSel,q=+b.dataset.tprot;
      const im=new Image();im.crossOrigin='anonymous';await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=ZQ.imgUrl(old)});
      const cv=document.createElement('canvas');cv.width=im.naturalHeight;cv.height=im.naturalWidth;const x=cv.getContext('2d');x.translate(cv.width/2,cv.height/2);x.rotate(q*Math.PI/2);x.drawImage(im,-im.naturalWidth/2,-im.naturalHeight/2);
      const blob=await new Promise((ok,no)=>cv.toBlob(v=>v?ok(v):no(new Error('blob')),'image/jpeg',.88));const nid=(await assets.upload(blob)).id;
      const L=[...(bgm?.trapPics||[])],i=L.indexOf(old);if(i<0)return;L[i]=nid;
      const Fo={...(bgm?.trapFocus||{})},Ft={...(bgm?.trapFit||{})};if(Fo[old]){const [fx,fy]=Fo[old];Fo[nid]=q===1?[100-fy,fx]:[fy,100-fx];delete Fo[old]}if(Ft[old]){Ft[nid]=Ft[old];delete Ft[old]}const Qq={...(bgm?.trapPicQ||{})};if(Qq[old]){Qq[nid]=Qq[old];delete Qq[old]}
      tpSel=nid;await saveBg({trapPics:L,trapFocus:Fo,trapFit:Ft,trapPicQ:Qq});toast('Obrócone')}catch(err){console.error(err);toast('Nie udało się obrócić')}finally{b.disabled=false}return}
  if(b.dataset.tprm!=null){e.stopPropagation()}else if(b.dataset.tpsel!=null){tpSel=b.dataset.tpsel||null;render();if(tpSel)requestAnimationFrame(()=>requestAnimationFrame(()=>$('#tpOne')?.scrollIntoView({block:'nearest'})));return}
  if(b.dataset.tprm!=null){const L=[...(bgm?.trapPics||[])],[x]=L.splice(+b.dataset.tprm,1),Q={...(bgm?.trapPicQ||{})};delete Q[x];return saveBg({trapPics:L,trapPicQ:Q})}
  if(b.id==='rezDel')return saveBg({rez:null});
  if(b.id==='trDel')return saveBg({trap:null});
  if(b.dataset.trb){toast('Ustawiono dźwięk pułapki');return saveBg({trap:{id:'sfx/'+b.dataset.trb+'.mp3',name:b.dataset.trn}})}
  if(b.dataset.whb){toast('Ustawiono dźwięk koła');return saveBg({wheel:{id:'sfx/'+b.dataset.whb+'.mp3',name:b.dataset.whn}})}
  if(b.dataset.bgmv){const [i,d]=b.dataset.bgmv.split(':').map(Number),L=[...ML()];[L[i],L[i+d]]=[L[i+d],L[i]];return saveBg({list:L})}
  if(b.dataset.bgrm){const i=+b.dataset.bgrm,L=[...ML()];if(!confirm('Usunąć „'+(L[i]?.name||'utwór')+'” z muzyki w tle?'))return;L.splice(i,1);return saveBg({list:L})}
  if(b.id==='whDel')return saveBg({wheel:null})});
let revCtx=null,revNode=null;const revCache=new Map();
// Odsłuch równo tyle sekund, ile zagra TV; po wszystkim suwak wraca na początek fragmentu
let pvC=null;
function pvStop(){const c=pvC;pvC=null;if(c){cancelAnimationFrame(c.raf);c.v.pause()}try{revNode?.stop()}catch{}revNode=null}
function pvClip(v,from,dur){
  pvStop();const c=pvC={v,raf:0},mine=()=>pvC===c&&v.isConnected;let began=false;
  const watch=()=>{if(!mine())return;const t=v.currentTime;if(v.paused||t<from-.5||t>from+dur+1.5){pvC=null;return}if(t>=from+dur-.03){pvC=null;v.pause();v.currentTime=from;return}c.raf=requestAnimationFrame(watch)};
  const play=()=>{if(began||!mine())return;began=true;v.play().then(()=>{if(mine())watch()}).catch(e=>console.error(e))};
  const go=()=>{if(!mine())return;if(Math.abs(v.currentTime-from)<.02)return play();v.addEventListener('seeked',play,{once:true});v.currentTime=from};
  if(v.readyState>=1)go();else{v.addEventListener('loadedmetadata',go,{once:true});v.load()}
}
async function revPlay(dur){const id=ed?.d?.audioId,from=+ed?.d?.audioStart||0;if(!id)return;pvStop();
  revCtx=revCtx||new (window.AudioContext||window.webkitAudioContext)();await revCtx.resume();
  if(!revCache.has(id))toast('Wczytuję piosenkę od tyłu…');
  try{let b=revCache.get(id);if(!b){b=await revCtx.decodeAudioData(await (await fetch(ZQ.imgUrl(id))).arrayBuffer());for(let c=0;c<b.numberOfChannels;c++)b.getChannelData(c).reverse();revCache.clear();revCache.set(id,b)}
    if(ed?.d?.audioId!==id)return;pvStop();
    const src=revCtx.createBufferSource();src.buffer=b;src.connect(revCtx.destination);revNode=src;src.start(0,Math.max(0,b.duration-from-dur),dur)}
  catch(e){console.error(e);toast('Nie udało się odtworzyć od tyłu')}}
/* Piosenka od tyłu: osobny mały plik z 10 sekundami już puszczonymi od tyłu. TV nie musi wtedy przerabiać całej piosenki.
   Oryginał (d.audioId) zostaje nietknięty, bo to on leci jako teledysk w odpowiedzi. */
const isRev=q=>!!(q&&q.audioId&&(q.audioRev||cF(catOf(q.cat),'rev'))),revOK=q=>q.revClip&&q.revClip.a===q.audioId&&q.revClip.from===(+q.audioStart||0);
function wavOf(b){const n=b.length,v=new DataView(new ArrayBuffer(44+n*2)),x=b.getChannelData(0),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]))*32767,true);return new Blob([v.buffer],{type:'audio/wav'})}
async function revCut(id,from){const f=id instanceof Blob?id:await fetch(ZQ.imgUrl(id));if(f.ok===false)throw new Error('plik '+f.status);const R=32000,b=await new OfflineAudioContext(1,1,R).decodeAudioData(await f.arrayBuffer());
  const n=Math.min(b.length,10*b.sampleRate),a=Math.min(Math.round(from*b.sampleRate),b.length-n),o=new OfflineAudioContext(1,Math.max(1,Math.round(n/b.sampleRate*R)),R),t=o.createBuffer(b.numberOfChannels,n,b.sampleRate);
  for(let c=0;c<b.numberOfChannels;c++)t.copyToChannel(b.getChannelData(c).slice(a,a+n).reverse(),c);const s=o.createBufferSource();s.buffer=t;s.connect(o.destination);s.start();return wavOf(await o.startRendering())}
const revBad=new Map();let revBusy=false,revT=null;
const revTodo=()=>qs.filter(q=>isRev(q)&&!revOK(q)&&(revBad.get(q.id+q.audioId)||0)<2&&(ed?.id===q.id||!isM()));
function revSoon(ms=2500){clearTimeout(revT);revT=setTimeout(revRun,ms)}
async function revRun(){if(revBusy||!db||!window.OfflineAudioContext)return;const q=revTodo()[0];if(!q)return;if(ed?.id===q.id&&ed.dirty)return revSoon();
  revBusy=true;const a=q.audioId,from=+q.audioStart||0;
  try{const up=await assets.upload(await revCut(a,from)),now=qs.find(x=>x.id===q.id);
    if(now&&now.audioId===a&&(+now.audioStart||0)===from){const clip={id:up.id,a,from};if(ed?.id===q.id)ed.d.revClip=clip;const {id:_,...d}=now;await db.doc('questions/'+q.id).set({...d,revClip:clip});const left=revTodo().length;if(!left)toast('Piosenki od tyłu przygotowane dla TV ✓')}}
  catch(e){console.error('Fragment od tyłu:',q.answer||q.id,e);const k=q.id+a;revBad.set(k,(revBad.get(k)||0)+1)}
  revBusy=false;if(revTodo().length)revSoon(400)}
// V1.088 przeciąganie utworów w tle
document.addEventListener('mousedown',e=>{const h=e.target.closest('.bgH');if(h)h.closest('.bgRow').draggable=true});
document.addEventListener('dragstart',e=>{const r=e.target.closest?.('.bgRow');if(!r)return;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/bgi',r.dataset.bgi);r.style.opacity='.4'});
document.addEventListener('dragend',e=>{const r=e.target.closest?.('.bgRow');if(r){r.draggable=false;r.style.opacity=''}document.querySelectorAll('.bgRow').forEach(x=>x.style.boxShadow='')});
document.addEventListener('dragover',e=>{const r=e.target.closest('.bgRow');if(!r||![...e.dataTransfer.types].includes('text/bgi'))return;e.preventDefault();const up=e.clientY<r.getBoundingClientRect().top+r.offsetHeight/2;document.querySelectorAll('.bgRow').forEach(x=>x.style.boxShadow='');r.style.boxShadow=up?'0 -3px 0 #ff2a3a':'0 3px 0 #ff2a3a';r.dataset.up=up?'1':''});
document.addEventListener('drop',e=>{const r=e.target.closest('.bgRow');if(!r)return;const f=e.dataTransfer.getData('text/bgi');if(f==='')return;e.preventDefault();
  const from=+f;let to=+r.dataset.bgi+(r.dataset.up?0:1);const L=ML();if(from<to)to--;if(to===from)return;const [x]=L.splice(from,1);L.splice(to,0,x);saveBg({list:L});toast('Kolejność zapisana')});
/* import z pliku .json (paczki pytań i kopie) */
$('#impIn').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f||!db)return;
  let J;try{J=JSON.parse(await f.text())}catch(err){console.error(err);return toast('Import się nie udał')}
  await importJSON(J)};
async function importJSON(J){
  try{
    let n=0;
    for(const c of J.categories||[]){const {id,parentName,adopt,...d}=c;
      if(parentName){const p=cats.find(x=>!x.parent&&x.name.trim().toLowerCase()===parentName.trim().toLowerCase());if(!p){toast('Nie ma kategorii '+parentName);continue}d.parent=p.id}
      await db.doc('categories/'+id).set(d);n++;
      if(adopt&&d.parent){for(const q of qs.filter(x=>x.cat===d.parent&&!x.lyrics)){const {id:qid,...qd}=q;await db.doc('questions/'+qid).set({...qd,cat:id})}}}
    const Q=J.questions||[],files=q=>q.imageData||q.answerImageData||q.audioData;let at=0;
    const one=async q=>{
      toast(`Importuję ${++at} z ${Q.length}…`);
      const {id,imageData,answerImageData,quizStyle,...d}=q;
      if(quizStyle){const L=(quizzes||[]).filter(z=>!z.done&&(z.style||'zjeb')===quizStyle).map(z=>z.id);d.quizzes=L.length?L:null}
      if(d.audioData){const b=await (await fetch(d.audioData)).blob();d.audioId=(await assets.upload(b)).id;delete d.audioData}
      if(answerImageData){const b=await (await fetch(answerImageData)).blob();d.answerImageId=(await assets.upload(b)).id}
      if(imageData){const b=await (await fetch(imageData)).blob();const a=await assets.upload(b);d.imageId=a.id}
      await db.doc('questions/'+id).set(d);n++
    };
    // pytania bez plików idą po 8 naraz, z plikami po jednym
    const lite=Q.filter(q=>!files(q));for(let i=0;i<lite.length;i+=8)await Promise.all(lite.slice(i,i+8).map(one));
    for(const q of Q.filter(files))await one(q);
    if(Array.isArray(J.penalties)&&J.penalties.length){const full=Array.isArray(J.penaltiesFamily);await db.doc('settings/penalties').set({list:J.penalties,family:full?J.penaltiesFamily:(pensFam||[]),pick:Array.isArray(J.penaltiesPick)?J.penaltiesPick:null,pickFam:full?(Array.isArray(J.penaltiesPickFam)?J.penaltiesPickFam:null):penPkF})}
    if(Array.isArray(J.quizzes)&&J.quizzes.length){await db.doc('settings/quizzes').set({list:J.quizzes})}
    if(J.music&&typeof J.music==='object'){const {id,name,...m}=J.music;await db.doc('settings/music').set(m)}
    toast(`Zaimportowane: ${n}`);return true;
  }catch(err){console.error(err);toast('Import się nie udał');return false}}

/* gotowa paczka z linku: pc.html?paczka=nazwa (pliki w paczki/). Dokłada tylko to, czego jeszcze nie ma, więc poprawki w edytorze zostają */
let packName=(new URLSearchParams(location.search).get('paczka')||'').replace(/[^a-z0-9-]/g,'');
// paczka z „merge”: podkategorie podanych kategorii znikają, a ich pytania przechodzą wyżej. Najpierw przenosiny, dopiero potem kasowanie pustych podkategorii.
// To, które pytanie gra w którym quizie, zostaje bez zmian
async function mergeCats(ids){for(const pid of ids){const p=catOf(pid),K=p?kids(pid):[];if(!K.length)continue;const sub=new Set(K.map(k=>k.id)),Z=[];let ch=false;
    for(const z of quizList()){const own=z.cats?.filter(x=>sub.has(x))||[];if(!own.length){Z.push(z);continue}ch=true;const had=z.cats.includes(pid);
      if(!had)await setQz(qIn(pid).filter(q=>!own.includes(q.cat)&&inQz(q,z)).map(q=>q.id),L=>L.filter(x=>x!==z.id));
      Z.push({...z,cats:z.cats.filter(x=>!sub.has(x)).concat(had?[]:pid)})}
    const Q=qs.filter(q=>sub.has(q.cat));for(let i=0;i<Q.length;i+=8)await Promise.all(Q.slice(i,i+8).map(({id,...d})=>db.doc('questions/'+id).set({...d,cat:pid})));
    if(ch)await saveQuizzes(Z);
    if(!p.random){const {id,...d}=p;await db.doc('categories/'+pid).set({...d,random:true})}
    for(const k of K)await db.doc('categories/'+k.id).delete()}}
async function askPack(){const nm=packName;packName='';history.replaceState(history.state,'',location.pathname+location.hash);
  let J;try{const r=await fetch(`paczki/${nm}.json`);if(!r.ok)throw Error(r.status);J=await r.json()}catch(err){console.error(err);return toast('Nie ma takiej paczki')}
  const MG=(J.merge||[]).filter(id=>kids(id).length),MK=MG.flatMap(kids),MQ=qs.filter(q=>MK.some(k=>k.id===q.cat)).length,up=id=>MK.find(k=>k.id===id)?.parent||id;
  J.categories=(J.categories||[]).filter(c=>!cats.some(x=>x.id===c.id));const all=J.questions.length;const ids=J.questions.map(q=>q.id);
  // to samo pytanie wpisane ręcznie też pomijamy, tak samo pytania do kategorii, której już nie ma
  const nz=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),same=(a,b)=>{const f=(J.byAnswer||[]).includes(a.cat)?'answer':'text';return J.byAnswer&&nz(a[f])&&nz(a[f])===nz(b[f])};
  J.questions=J.questions.filter(q=>(catOf(q.cat)||J.categories.some(c=>c.id===q.cat))&&!qs.some(x=>x.id===q.id||up(x.cat)===q.cat&&same(q,x))).map(q=>({...q,quizzes:[]}));
  const gr=[...new Set(J.questions.map(q=>q.cat))].map(id=>catOf(id)||J.categories.find(c=>c.id===id)).map(c=>({c,n:J.questions.filter(q=>q.cat===c.id).length})),nmOf=c=>{const m=catOf(c.parent);return (c.icon||'')+' '+(m?m.name+' › ':'')+c.name},pyt=n=>n===1?'pytanie':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'pytania':'pytań';
  const many=gr.length>1,go=c=>{if(c){tab='q';sel=c.id;search='';mCat=!many;render();if(many)setTimeout(()=>$(`#side [data-cat="${CSS.escape(c.id)}"]`)?.scrollIntoView({block:'center'}),350)}};
  // paczka z „usun”: łatwe pytania, które można przy okazji skasować; tylko niezmienione i tylko te, które nie grają w żadnym quizie
  const US=(J.usun||[]).map(([id,t])=>qs.find(q=>q.id===id&&q.text===t)).filter(q=>q&&!quizList().some(z=>inQz(q,z)));
  if(!J.questions.length&&!MG.length&&!US.length){go(catOf(qs.find(x=>ids.includes(x.id))?.cat));return toast('Masz już całą tę paczkę')}
  const first=gr[0]?.c||catOf(MG[0])||catOf(US[0]?.cat);
  const o=document.createElement('div');o.className='ov';o.innerHTML=`<div class="pk pack"><h2>${esc(many?(J.icon||'📦')+' '+(J.name||'Gotowa paczka'):(first?.icon||'📦')+' '+(first?.name||'Gotowa paczka'))}</h2>${MG.length?`<p>Bez podkategorii: <b>${MG.map(id=>esc(catOf(id).name)).join('</b> i <b>')}</b>. Pytania z podkategorii (${MQ}) przejdą do głównej kategorii i dalej będą grały w tych samych quizach.</p>`:''}${J.opis?`<p>${esc(J.opis)}</p>`:''}<p>Pytań do dodania: <b>${J.questions.length}</b>${J.questions.length<all?` (resztę już masz)`:''}. ${MG.length?'Nowe':'Wszystkie'} będą odznaczone. ${J.questions.length&&J.questions.every(setNr)?`Po dodaniu wybierasz quiz i klikasz zestaw, a wchodzi od razu ${FIN_SET} pytań.`:'Po dodaniu sam klikasz przy każdym pytaniu, w którym quizie ma być.'}</p>${!many&&J.questions[0]?.imageData?`<div class="pkG">${J.questions.slice(0,8).map(q=>q.imageData?`<img src="${q.imageData}" alt="">`:'').join('')}</div>`:many?`<div class="pkT cnt">${gr.map(g=>`<div>${esc(nmOf(g.c))}<b>${g.n} ${pyt(g.n)}</b></div>`).join('')}</div>`:`<div class="pkT">${J.questions.slice(0,3).map(q=>`<div>${esc(q.text)}<b>${esc(q.answer)}</b></div>`).join('')}</div>`}${US.length?`<label class="pkU"><input type="checkbox" id="pkUs"><span>Usuń przy okazji ${US.length} ${US.length===1?'łatwe pytanie':US.length%10>1&&US.length%10<5&&(US.length%100<12||US.length%100>14)?'łatwe pytania':'łatwych pytań'}<small>${esc(US.slice(0,4).map(q=>'„'+q.text+'”').join(', '))}${US.length>4?' i podobne':''}. Żadne z nich nie jest w quizie.</small></span></label>`:''}<div class="foot"><button type="button" class="btn" data-pk="0">Nie teraz</button><button type="button" class="btn red" data-pk="1">${MG.length?'Połącz i dodaj':'Dodaj'}</button></div></div>`;
  document.body.append(o);const pkB=o.querySelector('[data-pk="1"]'),pkN=()=>{const u=$('#pkUs')?.checked;pkB.textContent=MG.length?'Połącz i dodaj':!J.questions.length?`Usuń łatwe (${US.length})`:u?'Dodaj i usuń łatwe':'Dodaj';pkB.disabled=!J.questions.length&&!MG.length&&!u};if(US.length){pkN();o.onchange=pkN}o.onclick=async e=>{const b=e.target.closest('[data-pk]');if(!b)return;if(b.dataset.pk==='0')return o.remove();
    o.querySelectorAll('button').forEach(x=>x.disabled=true);b.textContent=MG.length?'Łączę…':'Dodaję…';try{if(MG.length)await mergeCats(MG)}catch(err){o.remove();return fail(err)}const cz=US.length&&$('#pkUs')?.checked,ok=!J.questions.length||await importJSON(J);if(!ok)return o.remove();
    if(cz){pkB.textContent='Usuwam łatwe…';const Q=JSON.parse(JSON.stringify(US)),U=async()=>{for(let i=0;i<Q.length;i+=6)await Promise.all(Q.slice(i,i+6).map(q=>db.doc('questions/'+q.id).delete()))};try{await U()}catch(err){fail(err)}const G=Q.filter(q=>!qs.some(x=>x.id===q.id));if(ed&&G.some(q=>q.id===ed.id)){ed=null;selQ=null;rightMode=null}if(G.length)nwUndo(`Usunięte łatwe pytania: ${G.length}`,{Q:G})}
    o.remove();if(!J.questions.length)return go(first);toast(J.questions.some(setNr)?'Dodane. Teraz wybierz quiz i kliknij zestaw':'Dodane. Teraz klikaj pytania po jednym');go(first)}}
/* punkty całych kategorii w jednym oknie: pc.html?punkty. Tylko kategorie, w których punkty ustawia się w pytaniu, najpierw te za 1 */
let askPtsOn=new URLSearchParams(location.search).has('punkty');
const PTS_FIX=['zoom','music','rev','lyrics','faces','trzy','vote','bomb','draw','tele','tylem','szp','gp','ank','wiem','nitka','malarz','skala','tabu','kolej','pole','gluchy','zkola','czarna'],PTS_TIP={'zq-gwiazdka':2,wielcyludzie01:2};
function askPts(){askPtsOn=false;history.replaceState(history.state,'',location.pathname+location.hash);
  const R=cats.map(c=>{const L=qs.filter(q=>q.cat===c.id&&!PTS_FIX.includes(typeOf(q))),v=[...new Set(L.map(q=>+q.points||1))];return{c,L,now:v.length===1?v[0]:0,one:v.includes(1)}}).filter(r=>r.L.length).sort((a,b)=>b.one-a.one);
  for(const r of R){const tip=/^starocie$/i.test(r.c.name)?2:PTS_TIP[r.c.id];r.tip=r.now===1&&tip?tip:0;r.set=r.tip||r.now}
  const ch=()=>R.filter(r=>r.set&&r.set!==r.now),pn=n=>n===1?'pytanie':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'pytania':'pytań';
  const row=(r,i)=>`<div class="ptR"><span><b>${esc((r.c.icon||'')+' '+(catOf(r.c.parent)?catOf(r.c.parent).name+' › ':'')+r.c.name)}</b><small>${r.L.length} ${pn(r.L.length)}, teraz ${r.now?'za '+r.now:'różnie'}${r.tip?' · <i>moja propozycja: '+r.tip+'</i>':''}</small></span><span class="seg">${[1,2,3,5].map(p=>`<button type="button" data-pt="${i}" data-v="${p}" class="${r.set===p?'on':''}">${p}</button>`).join('')}</span></div>`;
  const o=document.createElement('div');o.className='ov';const draw=()=>{const y=o.firstElementChild?.scrollTop||0,n=ch();o.innerHTML=`<div class="pk pack"><h2>🎯 Punkty za kategorię</h2><p>Kliknij, za ile ma być cała kategoria. Zapisze się dopiero, gdy klikniesz „Zapisz”.</p><div class="ptL">${R.map(row).join('')}</div><div class="foot"><button type="button" class="btn" data-pk="0">Nic nie zmieniaj</button><button type="button" class="btn red" data-pk="1"${n.length?'':' disabled'}>${n.length?`Zapisz (${n.reduce((a,r)=>a+r.L.length,0)} ${pn(n.reduce((a,r)=>a+r.L.length,0))})`:'Zapisz'}</button></div></div>`;o.firstElementChild.scrollTop=y};
  draw();document.body.append(o);o.onclick=async e=>{const t=e.target.closest('[data-pt]');if(t){R[+t.dataset.pt].set=+t.dataset.v;return draw()}const b=e.target.closest('[data-pk]');if(!b)return;if(b.dataset.pk==='0')return o.remove();
    const J=ch().flatMap(r=>r.L.map(q=>[q.id,r.set]));o.querySelectorAll('button').forEach(x=>x.disabled=true);let k=0;
    try{for(let i=0;i<J.length;i+=6){b.textContent=`Zapisuję ${Math.min(i+6,J.length)} z ${J.length}…`;await Promise.all(J.slice(i,i+6).map(async([id,p])=>{const q=qs.find(x=>x.id===id);if(!q)return;const {id:_,...d}=q;d.points=p;await db.doc('questions/'+id).set(d);k++}))}toast('Punkty zmienione: '+k)}catch(err){console.error(err);toast(`Zapisało się ${k} z ${J.length}. Spróbuj jeszcze raz`)}
    o.remove();render()}}
if(isM())$('#menu').prepend($('#limit'),$('#usage'));
if(isM())$('.top>.btn.red').removeAttribute('target');
// V1.094 licznik miejsca na pliki
// dla osobnych okien edytora (piosenki.js): te same dane i funkcje, których używa edytor
const audK=async()=>{revCtx=revCtx||new (window.AudioContext||window.webkitAudioContext)();await revCtx.resume();return revCtx};
window.ZQpc={muzC,get cats(){return cats},get qs(){return qs},get db(){return db},get assets(){return assets},get sel(){return sel},ready,$,esc,toast,mm1,kids,catOf,cF,typeOf,plays,isM,quizList,pokaz(id){const q=qs.find(x=>x.id===id);if(!q)return false;flush();if(curZ()&&!plays(q,curZ())&&!nw()){curQz='';localStorage.setItem('zq-edit-quiz','')}search='';$('#search').value='';nwTop();checked.clear();if(tab!=='q'){tab='q';$('#app').innerHTML=''}edC=null;sel=q.cat;mCat=true;openQ(id);requestAnimationFrame(()=>requestAnimationFrame(()=>$('.tbl .tr.on')?.scrollIntoView({block:'center'})));return true},liveQz,curZ,multiQ,zHas,qzAdd,qzIco,qzCol,pvClip,pvStop,revCut,QDEF,audK,odTylu(b,n){pvStop();const s=revCtx.createBufferSource();s.buffer=b;s.connect(revCtx.destination);revNode=s;s.start(0,Math.max(0,b.duration-n),n)}};
}
