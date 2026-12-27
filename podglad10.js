// Gra „Gdzie to masz?” do wypróbowania (podglad.html?cialo): na dole przyciski jak na pilocie, osobno telefon gracza. Nie jest jeszcze w grze.
(()=>{
if(!window.__cialo)return;
const N=[['p1','Mocny','#ff4d6d','😎'],['p2','Natka','#ffd23f','🤪'],['p3','Piter','#3ddc97','🥴'],['p4','Kinga','#4cc9f0','🤠'],['p5','Seba','#c77dff','😜']];
const e=window.ZQ_C4.kit.e,$=s=>document.querySelector(s),Z=window.ZQ_CIALO_PRZ;
const pic=x=>{const c=document.createElement('canvas');c.width=c.height=260;const k=c.getContext('2d');k.font='220px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(x,130,142);return c.toDataURL('image/png')};
const P=N.map(([id,name,color])=>({id,name,color,score:0,st:{ok:0,bad:0,self:0,row:0,best:0,brow:0,trap:0}}));
const D=['Na TV stoi typ w gaciach, a Ty pokazujesz na telefonie, gdzie jest dana kość, mięsień albo narząd. Potem wszyscy widzą, kto się zna, a kto wsadził śledzionę w kolano.\nTrafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt','Na TV stoi postać, a Ty pokazujesz na telefonie, gdzie jest dana kość, mięsień albo narząd. Potem wszyscy widzą, kto gdzie wskazał.\nTrafienie = 2 pkt · Nikt nie trafił? Najbliżej = 1 pkt'];
const CT=f=>[{id:'cialo',name:'Gdzie to masz?',color:'#e9b949',icon:'🦴',parent:'',desc:D[f],all:true}];
const {sfx,face}=window.__pg.kit;window.ZQ_C4.sfx=sfx;let PL=[];
let v=1,g=1,tm=[],qi=-1,q=null,t=null,my=null,hist=[],L=[];
const at=(ms,f)=>tm.push(setTimeout(f,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
const send=x=>window.__pg.state({payload:{g:'g10'+g,v:++v,players:P,used:[],picker:'p2',current:'p2',quiz:{style:q?.f?'family':'zjeb',name:'Podgląd'},...x,view:{cats:CT(q?.f?1:0),avail:[{id:'cialo',n:Z.length}],q:x.phase==='question'?{id:q.id,cat:'cialo',text:q.text}:null,pre:['lew.webp'],quiz:{name:'Podgląd'}}}});
const paint=()=>{const w=$('.tv .qWrap');if(!t)return;if(!w||w.dataset.q&&w.dataset.q!==q.id)return at(60,paint);w.dataset.q=q.id;const tg=w.querySelector('#qpts');if(tg){tg.textContent='Trafienie 2 pkt';tg.hidden=false}let b=w.querySelector('.c4B');if(!b){w.classList.add('c4W');w.removeAttribute('style');[...w.children].slice(1).forEach(x=>x.remove());w.insertAdjacentHTML('beforeend','<div class="c4B"></div>');b=w.lastElementChild}
  window.ZQ_C4.show(b,'cialo',{id:q.id,text:q.text},t);bar()};
const put=(x,s)=>{hist.push(JSON.stringify(t));Object.assign(t,x);if(s)sfx[s]();paint()};
const sent=id=>{if(t?.ph==='work'&&!t.sent.includes(id)){t.sent=[...t.sent,id];sfx.tick();paint()}};
// obrazki odpowiedzi wczytują się w tle, żeby nie skoczyły przy odkryciu
const wczytaj=()=>{const M=window.ZQ_MIEJSCA[q.cel];for(const s of 'fb')new Image().src=`cialo/${M.w}_${s}.webp`;for(const s of M.s)new Image().src=`cialo/cel_${q.cel}_${s}.webp`};
const piny=()=>[...(my?[{id:'p1',...my}]:[]),...Object.entries(q.P).filter(([id])=>t.sent.includes(id)).map(([id,[s,x,y]])=>({id,s,x,y}))].map(p=>({...p,kol:P.find(y=>y.id===p.id).color}));
const A={
 start(){PL=P.map(p=>({id:p.id,name:p.name,color:p.color,face:face(p)}));hist=[];my=null;send({phase:'question',qId:q.id,catId:'cialo'});t={ph:'wait',pl:PL,sent:[]};paint();wczytaj()},
 go(){put({ph:'work',t0:Date.now(),len:30},'whoosh');['p3','p2','p5','p4'].forEach((p,i)=>at(2600+i*1900,()=>sent(p)))},
 pins(){clr();$('#tel').hidden=true;const l=piny();put({ph:'pins',P:l});l.forEach((_,i)=>at(400+i*550,()=>sfx.tick()))},
 show(){clr();const R=window.ZQ_CIALO.wynik(q.cel,t.P);PL.forEach(p=>{if(!R.some(r=>r.id===p.id))R.push({id:p.id,brak:1,w:0})});put({ph:'show',cel:q.cel,nazwa:q.nazwa,note:q.note,R},'whoosh');at(1500,()=>R.some(r=>r.w===2)?sfx.win():sfx.ok())},
 undo(){const h=hist.pop();if(!h)return;clr();t=JSON.parse(h);if(t.ph==='work'){t.t0=Date.now();['p3','p2','p5','p4'].filter(p=>!t.sent.includes(p)).forEach((p,i)=>at(1500+i*1500,()=>sent(p)))}paint()},
 again(){pick()},tel(){tel()}
};
const bar=()=>{const b=$('#c4P');if(!b)return;const U=['undo','↶ Cofnij','s'];
  L=!t?[['start','▶ Start','y']]:t.ph==='wait'?[['go','▶ Rusza czas','y']]:t.ph==='work'?[...(my?[]:[['tel','📱 Twój telefon: kliknij miejsce','g']]),['pins','Pokaż pinezki ▶',t.sent.length>=4?'y':'s'],U]:t.ph==='pins'?[['show','Gdzie to jest? ▶','y'],U]:[['again','Następne pytanie ▶','y'],U];
  b.innerHTML='<button type="button" data-m class="s">☰ Menu</button>'+L.map((x,i)=>`<button type="button" data-i="${i}" class="${x[2]||''}">${x[1]}</button>`).join('')};
// Telefon gracza: ten sam ekran, który dostaną goście
function tel(){const T=$('#tel'),B=T.querySelector('.tb');T.hidden=false;B.innerHTML=`<h4>${e(q.text)}</h4><div class="tc"></div>`;window.ZQ_CIALO.tel(B.querySelector('.tc'),{pin:my,wyslij:p=>{my=p;setTimeout(()=>{T.hidden=true;sent('p1');bar()},500)}})}
const pick=i=>{clr();g++;const f=q?.f;qi=i??(qi+1)%Z.length;q={...Z[qi],id:'cialo'+qi+'_'+g};t=null;my=null;hist=[];$('#tel').hidden=true;$('.tv #stage')?.replaceChildren();send({phase:'desc',catId:'cialo'});bar()};
document.head.insertAdjacentHTML('beforeend','<style>#wyM .g{grid-template-columns:repeat(auto-fit,minmax(max(190px,26%),1fr))!important}#wyM a{font:800 clamp(14px,2.6vh,28px)/1.3 Montserrat,sans-serif;color:#ffe2a0}#tel{position:fixed;inset:0;z-index:1600;display:grid;place-items:center;background:rgba(8,3,4,.72);font-family:Montserrat,sans-serif}#tel[hidden]{display:none!important}#tel .tf{position:relative;box-sizing:border-box;width:min(96vw,62vh);height:97vh;border-radius:4vh;padding:2vh;background:#0f1116;border:.9vh solid #2b2f3a;box-shadow:0 0 0 .4vh #565d6e,0 3vh 8vh #000;color:#fff}#tel .tb{display:flex;flex-direction:column;gap:1.4vh;height:100%}#tel h4{margin:0;padding:.4vh 7vh .4vh 0;font-size:max(14px,3.1vh);line-height:1.2;color:#ffe2a0}#tel .tc{flex:1;min-height:0}#tel .tx{position:absolute;right:1.6vh;top:1.4vh;z-index:5;font:800 max(14px,2.6vh) Montserrat,sans-serif;padding:.9vh 1.7vh;color:#fff;background:#b3202f;border:0;border-radius:1.4vh}@media(max-height:560px){.hbU button{min-height:40px;font-size:14px}.hbT{gap:6px}.hbV .hbZ{min-height:36px}.hbV .hbH{padding:8px 8px 5px;font-size:12px}}</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>🦴 Gdzie to masz? Wybierz pytanie i klikaj jak na pilocie</h1><div class="g">${Z.map((x,i)=>`<button type="button" data-k="${i}">${e(x.text)}<small>${x.f?'wersja rodzinna':'wersja wulgarna'}</small></button>`).join('')}</div></div><div id="c4P" hidden></div><div id="tel" hidden><div class="tf"><button type="button" class="tx" data-x aria-label="Zamknij">✕</button><div class="tb"></div></div></div>`);
const M=$('#wyM'),Bb=$('#c4P'),T=$('#tel');
M.addEventListener('click',ev=>{const b=ev.target.closest('[data-k]');if(!b)return;$('#unBtn')?.click();M.hidden=true;Bb.hidden=false;pick(+b.dataset.k);if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
Bb.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if('m' in b.dataset){clr();T.hidden=true;M.hidden=false;Bb.hidden=true;return}const x=L[+b.dataset.i];if(x)A[x[0]](x[3])});
T.addEventListener('click',ev=>{if(ev.target===T||ev.target.closest('[data-x]'))T.hidden=true});
setTimeout(()=>{N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:pic(n[3])}}));send({phase:'ready'})},300);
window.__g10={get t(){return t},get q(){return q},set my(p){my=p},pick,A};
})();
