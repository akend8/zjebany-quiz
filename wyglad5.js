// Wygląd 5: sceneria do kategorii (sceny/*.webp), twarz odpowiadającego obok pytania, chwila napięcia przed wynikiem i wystrój sylwestrowy.
// Włącza się przez window.ZQ_W5={sceny:1,twarz:1,napiecie:1,syl:1|'auto'}; bez tego gra wygląda jak dotąd.
(()=>{
const FL={kino:[],scena:['lyrics','rev'],budowa:['dom'],garderoba:['buzia'],noc:['szp','znik','czarna','pole'],mapa:['map','globus'],tablica:['draw','rys','malarz','gluchy','mina'],muzeum:['zoom','quote','faces'],bar:['vote','bomb','tele','tabu','gp','tylem','trzy']};
const ID={'zq-emoji':'kino','zq-filmimg':'kino','zq-maj':'budowa','zq-zal':'garderoba','zq-stare':'muzeum','zq-mus-1s':'scena','zq-mus-rev':'scena','zq-mus-lyr':'scena'};
const NM=[[/film|kino|serial/i,'kino'],[/muzz?[ayk]|muzyk|piosen|karaoke|melodi/i,'scena'],[/piłk|futbol|mecz|sport/i,'stadion'],[/majzel|budow|fachow/i,'budowa'],[/zalotk|mejk|makija/i,'garderoba']];
const SPEC=['duel','auc','all','tele','gp','tabu','tylem','draw','lyrics','vote','num','map','bomb','mina','rys','szp','ank','znik','wiem','nitka','trzy','malarz','skala','kolej','globus','stoper','pole','gluchy','zkola','czarna','cialo','dom','buzia','podaj','faces','fin'];
const cfg=()=>window.ZQ_W5||{};
const $=s=>document.querySelector(s);
// nazwa scenerii: najpierw kategoria nadrzędna (piłka, filmy, muzyka), potem znane kategorie i rodzaj gry
function scena(c,par,fl){
  if(!c)return'';const po=x=>NM.find(([r])=>r.test(x?.name||''))?.[1];
  if(ID[c.id])return ID[c.id];if(par&&po(par))return po(par);
  for(const k in FL)if(FL[k].some(f=>fl(c,f)))return k;
  return po(c)||'teleturniej';
}
let teraz='',nr=0,zap=0;
const adr=n=>`sceny/${n}.webp?v=1`;
// wybrane scenerie pobierają się po cichu na początku, żeby przy opisie kategorii były od ręki
const zapas=()=>{if(zap)return;zap=1;const L=cfg().sceny;if(Array.isArray(L))setTimeout(()=>L.forEach((n,i)=>setTimeout(()=>{(new Image()).src=adr(n)},i*400)),3000)};
function tlo(n,pyt){
  const tv=$('.tv');if(!tv)return;let b=tv.querySelector('.w5S');
  if(!b){if(!n)return;tv.insertAdjacentHTML('afterbegin','<div class="w5S"><img alt=""><img alt=""><i></i></div>');b=tv.firstElementChild;teraz=''}
  b.classList.toggle('py',!!pyt);if(n===teraz)return;teraz=n;const my=++nr,I=[...b.querySelectorAll('img')],a=I.find(x=>!x.classList.contains('on'))||I[0],o=I.find(x=>x!==a);
  if(!n){I.forEach(x=>x.classList.remove('on'));tv.classList.remove('w5Sc');return}
  b.dataset.n=n;a.src=adr(n);const ok=()=>{if(my!==nr)return;b.append(a,b.querySelector('i'));void a.offsetWidth;a.classList.add('on');tv.classList.add('w5Sc');setTimeout(()=>{if(my===nr)o.classList.remove('on')},720)};
  (a.decode?a.decode():Promise.resolve()).then(ok,ok);
}
const znaki=t=>{try{return[...new Intl.Segmenter('pl',{granularity:'grapheme'}).segment(t)].filter(x=>x.segment.trim()).length}catch{return[...t].length}};
function twarz(o){
  const w=$('.tv .qWrap');if(!w)return;const{q,c,who,S}=o,g=w.querySelector('.w5G');
  if(!w.dataset.w5){w.dataset.w5=1;
    if(!cfg().twarz||!q||!who||q.imageId||q.videoId||q.audioId||q.tri||SPEC.some(f=>o.fl(c,f)))return;
    const pu=w.children[1];if(!pu||pu.children.length)return;
    pu.className='w5G';pu.innerHTML=`<div class="w5R">${o.face(who)}</div><div class="w5B${who.name.length>11?' dl':''}">${o.esc(who.name)}</div>`;w.classList.add('w5t');
    const t=w.querySelector('.qText');if(t){const s=t.textContent.trim(),n=znaki(s),vw=innerWidth/innerHeight*100;t.style.setProperty('--w5f',(t.classList.contains('emo')?Math.min(24,(vw*.82-46.5-16)/n/1.36):(n<=50?7.6:n<=80?6.6:n<=120?5.6:n<=170?4.7:3.9)*(w.classList.contains('abcd')?.86:1)).toFixed(2)+'vh')}
    // imię stoi już pod twarzą
    [...w.querySelectorAll('.qTop .tag.w')].forEach(x=>{if(/^Odpowiada:/.test(x.textContent))x.remove()});
  }else if(g)g.className='w5G'+(S.phase==='answer'&&!document.querySelector('.w5N')?S.last==='ok'?' ok':S.last==='bad'?' zle':'':'');
}
// sylwester: girlanda na ekranach startu, menu i końca, balony na starcie i na podium, okulary 2027 lwa
const czas=()=>{const d=new Date,m=d.getMonth(),k=d.getDate();return m===11&&k===31||m===0&&k===1};
function wystroj(ph){
  const on=cfg().syl===1||cfg().syl==='auto'&&czas(),tv=$('.tv');let y=tv?.querySelector('.w5Y');if(!tv)return;
  if(!on){y?.remove();const s=$('#krolP span.lwO');if(s)s.querySelector('.w5L')?.remove();return}
  if(!y){tv.insertAdjacentHTML('beforeend',`<div class="w5Y"><div class="g">${['gir','gir0','gir1','gir2'].map(n=>`<img src="fx/syl-${n}.webp" alt="">`).join('')}</div><div class="b l"><img src="fx/syl-20.webp" alt=""></div><div class="b r"><img src="fx/syl-27.webp" alt=""></div></div>`);y=tv.querySelector('.w5Y');void y.offsetWidth}
  y.classList.toggle('g1',['setup','ready','desc'].includes(ph));y.classList.toggle('b1',ph==='end');okul();
}
function okul(){
  const o=$('#krolP .lwO');if(!o){if($('#krolP'))setTimeout(()=>$('#krolP .lwO')&&okul(),700);return}
  let s=o;if(o.tagName==='IMG'){s=document.createElement('span');s.className='lwO';s.style.cssText=o.style.cssText;o.removeAttribute('style');o.className='';o.replaceWith(s);s.append(o)}
  if(!s.querySelector('.w5L'))s.insertAdjacentHTML('beforeend','<img class="w5L" src="fx/syl-okulary.webp" alt="">');
}
// po każdym narysowaniu ekranu TV
function ekran(o){
  const C=cfg(),lite=o.lite,ph=o.S?.phase||'setup',gra=ph==='desc'||ph==='question'||ph==='answer';
  if(C.sceny&&!lite)zapas();
  const sc=C.sceny&&!lite&&gra?scena(o.c,o.par,o.fl):'';
  // sceny może być listą wybranych scenerii; pozostałe kategorie zostają na zwykłym tle
  tlo(Array.isArray(C.sceny)&&!C.sceny.includes(sc)?'':sc,ph!=='desc');
  if(ph==='question'||ph==='answer')twarz(o);
  wystroj(ph);
}
// chwila napięcia: wynik czeka 1,5 s, a na ekranie zostaje twarz w świetle. Każda inna zmiana od razu kończy czekanie.
let H=null;
const zdejmij=()=>{const e=$('.w5N');if(e){e.classList.add('ko');setTimeout(()=>e.remove(),260)}};
function trzymaj(S,n,go,o){
  if(H){if(n.phase==='answer'&&n.qId===H.q){H.go=go;return true}clearTimeout(H.t);H=null;zdejmij();return false}
  const f=n.fx;if(!cfg().napiecie||o.lite||!S||S.g!==n.g||S.phase!=='question'||n.phase!=='answer'||S.qId!==n.qId||!f||!/^(ok|bad)$/.test(f.type)||f.id===S.fx?.id||!o.p||o.wszyscy)return false;
  document.body.insertAdjacentHTML('beforeend',`<div class="w5N"><i></i><u></u><div>${o.face(o.p)}<p>${o.txt}<b></b><b></b><b></b></p></div></div>`);
  o.sfx?.drum?.(1.35);
  H={q:n.qId,go,t:setTimeout(()=>{const g=H.go;H=null;g();zdejmij()},1500)};return true;
}
window.ZQ_5={ekran,trzymaj,scena,LISTA:['kino','scena','budowa','garderoba','noc','mapa','tablica','muzeum','teleturniej','bar','stadion']};
})();
