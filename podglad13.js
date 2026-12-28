// „Fachowiec”, „Podaj mi majzel!”, „Podaj mi zalotkę!” i „Mejk-Ap” do wypróbowania (podglad.html?fach): przyciski jak na pilocie i telefon gracza.
(()=>{
if(!window.__fach)return;
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠'],['p5','Seba','#c77dff','😜']];
const e=window.ZQ_C4.kit.e,$=s=>document.querySelector(s),Z=window.ZQ_PIN,Q=window.ZQ_PRZ13;
const pic=x=>{const c=document.createElement('canvas');c.width=c.height=260;const k=c.getContext('2d');k.font='220px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(x,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color])=>({id,name,color,score:0,st:{ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0}}));
// typ: silnik 3D albo zdjęcia; D: opis wulgarny i rodzinny
const K={
 dom:{n:'Fachowiec',i:'🏠',k:'#e07a3f',typ:'dom',ek:'dom3',D:['Masz na telefonie dom. Kręcisz nim, zdejmujesz dach, wchodzisz do środka i klikasz, gdzie jest dana rzecz. Zaraz wyjdzie, kto zna się na budowie, a kto był tam tylko po flaszkę.','Masz na telefonie dom. Kręcisz nim, zdejmujesz dach, zaglądasz do środka i klikasz, gdzie jest dana rzecz. Potem wszyscy widzą, kto gdzie wskazał.'],p:'Trafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt'},
 majzel:{n:'Podaj mi majzel!',i:'🔨',k:'#c9a227',ek:'foto4',D:['Majster krzyczy po swojemu, a Ty podajesz. Na ekranie są cztery zdjęcia. Wybierz dobre narzędzie, zanim dostaniesz nim w łeb.','Majster krzyczy po swojemu, a Ty podajesz. Na ekranie są cztery zdjęcia. Wybierz to narzędzie, o które prosi.'],p:'Dobra odpowiedź = 2 pkt',przed:'Podaj mi'},
 zalotka:{n:'Podaj mi zalotkę!',i:'👠',k:'#e0508c',ek:'foto4',D:['Ona woła z łazienki, a Ty szukasz. Na ekranie są cztery zdjęcia. Panowie, powodzenia, kurwa.','Ona woła z łazienki, a Ty szukasz. Na ekranie są cztery zdjęcia. Wybierz to, o co prosi.'],p:'Dobra odpowiedź = 2 pkt',przed:'Podaj mi'},
 buzia:{n:'Mejk-Ap',i:'💄',k:'#d6336c',typ:'buzia',ek:'buzia3',D:['Masz na telefonie kobiecą buzię. Kręcisz nią i klikasz, gdzie się co nakłada. Panowie, czas pokazać, że czasem patrzycie jej w twarz.','Masz na telefonie kobiecą buzię. Kręcisz nią i klikasz, gdzie się co nakłada. Potem wszyscy widzą, kto gdzie wskazał.'],p:'Trafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt'}};
const CT=f=>Object.entries(K).map(([id,c])=>({id,name:c.n,color:c.k,icon:c.i,parent:'',desc:c.D[f]+'\n'+c.p,all:!!c.typ}));
const INNE=[['Muzyka','🎵'],['Filmy','🎬'],['Gdzie to jest?','🗺️'],['Kalambury','✏️']].map(([name,icon],i)=>({id:'in'+i,name,icon,color:['#ff4d6d','#4cc9f0','#3ddc97','#ffd23f'][i],parent:'',desc:''}));
const {sfx,face}=window.__pg.kit;window.ZQ_C4.sfx=sfx;let PL=[];
let v=1,g=1,tm=[],kt='dom',qi={},q=null,t=null,my=null,hist=[],L=[];
const at=(ms,f)=>tm.push(setTimeout(f,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
const send=x=>window.__pg.state({payload:{g:'g13'+g,v:++v,players:P,used:[],picker:'p2',current:'p2',quiz:{style:q?.f?'family':'zjeb',name:'Podgląd'},...x,view:{cats:[...INNE.slice(0,2),...CT(q?.f?1:0),...INNE.slice(2)],avail:[...INNE.map(c=>({id:c.id,n:9})),...Object.keys(K).map(k=>({id:k,n:Q[k].length}))],q:x.phase==='question'?{id:q.id,cat:kt,text:q.text}:null,pre:['lew.webp'],quiz:{name:'Podgląd'}}}});
const paint=()=>{const w=$('.tv .qWrap');if(!t)return;if(!w||w.dataset.q&&w.dataset.q!==q.id)return at(60,paint);w.dataset.q=q.id;const tg=w.querySelector('#qpts');if(tg){tg.textContent=K[kt].typ?'Trafienie 2 pkt':'2 pkt';tg.hidden=false}let b=w.querySelector('.c4B');if(!b){w.classList.add('c4W');w.removeAttribute('style');[...w.children].slice(1).forEach(x=>x.remove());w.insertAdjacentHTML('beforeend','<div class="c4B"></div>');b=w.lastElementChild}
  window.ZQ_C4.show(b,K[kt].ek,{id:q.id,text:q.text,przed:K[kt].przed,co:(q.co||'')+'!'},t);bar()};
const put=(x,s)=>{hist.push(JSON.stringify(t));Object.assign(t,x);if(s)sfx[s]();paint()};
const sent=id=>{if(t?.ph==='work'&&!t.sent.includes(id)){t.sent=[...t.sent,id];sfx.tick();paint()}};
// pinezka wymyślonego gracza: punkt danego miejsca, który widać najlepiej z jego ulubionej strony
const zMiejsca=(id,k)=>{const T=K[kt].typ,M=Z.TYPY[T].M()[id],p=Z.punkty(T,id),a=((M.k%360)+360)%360,b=Math.round(M.p*57.3),r=a*Math.PI/180,o=[Math.sin(r)*Math.cos(M.p),Math.sin(M.p),Math.cos(r)*Math.cos(M.p)],V=[];for(let i=0;i<p.length;i+=3)V.push([p[i]*o[0]+p[i+1]*o[1]+p[i+2]*o[2],i]);V.sort((x,y)=>y[0]-x[0]);const i=V[Math.floor(V.length*.05*k)][1];return{x:p[i],y:p[i+1],z:p[i+2],a,b,w:M.pz||0}};
const piny=()=>[...(my?[{id:'p1',...my}]:[]),...Object.entries(q.P).filter(([id])=>t.sent.includes(id)).map(([id,m],k)=>({id,...zMiejsca(m,k)}))].map(p=>({...p,kol:P.find(y=>y.id===p.id)?.color}));
const reszta=(d,co)=>['p3','p2','p5','p4'].filter(p=>!t.sent.includes(p)).forEach((p,i)=>at(d+i*co,()=>sent(p)));
const adr=n=>`narzedzia/${n}.webp?v=1`;
const A={
 start(){PL=P.map(p=>({id:p.id,name:p.name,color:p.color,face:face(p)}));hist=[];my=null;send({phase:'question',qId:q.id,catId:kt});t=K[kt].typ?{ph:'wait',pl:PL,sent:[]}:{ph:'q',op:q.op.map(adr),wy:null};paint()},
 go(){put({ph:'work',t0:Date.now(),len:30},'whoosh');reszta(2600,1900)},
 pins(){clr();$('#tel').hidden=true;const l=piny();put({ph:'pins',P:l});const k=Z.krok(l.length)*1000;l.forEach((_,i)=>at(500+i*k,()=>sfx.tick()))},
 show(){clr();const R=Z.wynik(K[kt].typ,q.cel,t.P);PL.forEach(p=>{if(!R.some(r=>r.id===p.id))R.push({id:p.id,brak:1,w:0})});put({ph:'show',cel:q.cel,nazwa:q.nazwa,note:q.note,R},'whoosh');at(1500,()=>R.some(r=>r.w===2)?sfx.win():sfx.ok())},
 wy(i){clr();put({wy:i},'tick');at(900,()=>{Object.assign(t,{ph:'show',ok:q.ok,nz:q.nz,note:q.note});i===q.ok?sfx.win():sfx.bad?.();paint()})},
 undo(){const h=hist.pop();if(!h)return;clr();t=JSON.parse(h);if(t.ph==='work'){t.t0=Date.now();reszta(1500,1500)}paint()},
 again(){pick()},tel(){tel()}
};
const bar=()=>{const b=$('#c4P');if(!b)return;const U=['undo','↶ Cofnij','s'],D=['again','Następne pytanie ▶','y'];
  L=!t?[['start','▶ Start','y']]:!K[kt].typ?(t.ph==='show'?[D,U]:t.wy!==null?[]:[...'ABCD'].map((x,i)=>['wy',x+(i===q.ok?' ✓':''),i===q.ok?'g':'',i])):t.ph==='wait'?[['go','▶ Rusza czas','y']]:t.ph==='work'?[...(my?[]:[['tel','📱 Twój telefon: kliknij miejsce','g']]),['pins','Pokaż pinezki ▶',t.sent.length>=4?'y':'s'],U]:t.ph==='pins'?[['show','Gdzie to jest? ▶','y'],U]:[D,U];
  b.innerHTML='<button type="button" data-m class="s">☰ Menu</button>'+L.map((x,i)=>`<button type="button" data-i="${i}" class="${x[2]||''}">${x[1]}</button>`).join('')};
// Telefon gracza: ten sam ekran, który dostaną goście
function tel(){const T=$('#tel'),B=T.querySelector('.tb');T.hidden=false;B.innerHTML=`<h4>${e(q.text)}</h4><div class="tc"></div>`;window.__T=Z.tel(B.querySelector('.tc'),K[kt].typ,{pin:my,wyslij:p=>{my=p;setTimeout(()=>{T.hidden=true;B.innerHTML='';sent('p1');bar()},500)}})}
const wczytaj=()=>{if(K[kt].typ){Z.grzej(K[kt].typ);if(kt==='buzia')window.ZQ_3D.obr(`buzia/m/${q.cel}.webp?v=1`).catch(()=>{})}else{Z.zwolnij();q.op.forEach(n=>new Image().src=adr(n))}};
const pick=(k,i)=>{const nowa=k!==undefined;clr();g++;if(nowa)kt=k;qi[kt]=i??((qi[kt]??-1)+1)%Q[kt].length;q={...Q[kt][qi[kt]],id:kt+qi[kt]+'_'+g};q.text=q.text||`Podaj mi ${q.co}!`;t=null;my=null;hist=[];$('#tel').hidden=true;$('.tv #stage')?.replaceChildren();const op=()=>{t=null;send({phase:'desc',catId:kt});bar();at(700,wczytaj)};if(!nowa){t=null;return A.start(),wczytaj()}$('#c4P').innerHTML='';send({phase:'category'});at(1500,op)};
document.head.insertAdjacentHTML('beforeend','<style>#wyM .g{grid-template-columns:repeat(2,1fr)!important}@media(max-width:620px){#wyM .g{grid-template-columns:1fr!important}}#tel{position:fixed;inset:0;z-index:1600;display:grid;place-items:center;background:rgba(8,3,4,.72);font-family:Montserrat,sans-serif}#tel[hidden]{display:none!important}#tel .tf{position:relative;box-sizing:border-box;width:min(96vw,62vh);height:97vh;border-radius:4vh;padding:2vh;background:#0f1116;border:.9vh solid #2b2f3a;box-shadow:0 0 0 .4vh #565d6e,0 3vh 8vh #000;color:#fff}#tel .tb{display:flex;flex-direction:column;gap:1.4vh;height:100%}#tel h4{margin:0;padding:.4vh 7vh .4vh 0;font-size:max(14px,3.1vh);line-height:1.2;color:#ffe2a0}#tel .tc{flex:1;min-height:0}#tel .tx{position:absolute;right:1.6vh;top:1.4vh;z-index:5;font:800 max(14px,2.6vh) Montserrat,sans-serif;padding:.9vh 1.7vh;color:#fff;background:#b3202f;border:0;border-radius:1.4vh}@media(max-height:560px){.hcU button{min-height:40px;font-size:14px}.hcT{gap:6px}.hcZ{min-height:36px}.hcH{padding:8px 8px 5px;font-size:12px}.hdZ button{min-height:32px;font-size:11px}.hcZ.hdO{top:52px}}</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>Cztery nowe kategorie. Wybierz jedną i klikaj jak na pilocie</h1><div class="g">${Object.entries(K).map(([k,c])=>`<button type="button" data-k="${k}">${c.i} ${e(c.n)}<small>${Q[k].length} pytań na próbę, wulgarne i rodzinne</small></button>`).join('')}</div></div><div id="c4P" hidden></div><div id="tel" hidden><div class="tf"><button type="button" class="tx" data-x aria-label="Zamknij">✕</button><div class="tb"></div></div></div>`);
const M=$('#wyM'),Bb=$('#c4P'),T=$('#tel');
M.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;$('#unBtn')?.click();M.hidden=true;Bb.hidden=false;pick(b.dataset.k);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
Bb.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if('m' in b.dataset){clr();T.hidden=true;M.hidden=false;Bb.hidden=true;return}const x=L[+b.dataset.i];if(x)A[x[0]](x[3])});
T.addEventListener('click',ev=>{if(ev.target===T||ev.target.closest('[data-x]')){T.hidden=true;T.querySelector('.tb').innerHTML=''}});
Z.TYPY.dom.wczesniej().then(()=>Z.TYPY.buzia.wczesniej()).catch(()=>{});
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:pic(n[3])}}));send({phase:'ready'})},300);
window.__g13={get t(){return t},get q(){return q},set my(p){my=p},pick,A,K,Q,zMiejsca:(k,id,n)=>{const o=kt;kt=k;const r=zMiejsca(id,n);kt=o;return r}};
})();
