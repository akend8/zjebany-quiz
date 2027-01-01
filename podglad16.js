// Lew oddaje tron: trzy nowe wersje do wyboru i obecna dla porównania (podglad.html?tron). W grze bez zmian, dopóki Adrian nie wybierze.
(()=>{
const $=s=>document.querySelector(s),{sfx,face}=window.__pg.kit;window.ZQ_C4.sfx=sfx;const fam=/[?&]rodzinny/.test(location.search);
const N=[['m','Mocny','#ff4d6d','😎'],['k','Kinga','#4cc9f0','🤠'],['u','Wujek','#e9b949','🧔'],['p','Piter','#3ddc97','🥴'],['n','Natka','#ffd23f','🤪'],['s','Seba','#c77dff','😜'],['a','Ciocia Halina','#ff9f1c','👵'],['b','Bartek','#80ed99','🤓'],['c','Aleksandra','#f15bb5','😇'],['d','Dziadek','#9bf6ff','👴'],['f','Zosia','#ffadad','👧'],['g','Olek','#a0c4ff','👦']];
const pic=x=>{const c=document.createElement('canvas');c.width=c.height=260;const k=c.getContext('2d');k.font='220px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(x,130,142);return c.toDataURL('image/png')};
let ile=6,v=1,kto=0,tm=0;
const box=()=>{let b=$('.fnB');if(!b){($('.tv')||document.body).insertAdjacentHTML('beforeend','<div class="fnB" style="position:fixed;inset:0 0 var(--bh,8vh) 0;z-index:900;overflow:hidden;background:#1c0b08"></div>');b=$('.fnB')}return b};
const stop=()=>{clearTimeout(tm);const b=box();(b.querySelector('.ltS')||b.querySelector('.tS'))?.__stop?.();b.replaceChildren()};
function graj(t0){stop();const P=N.slice(0,ile).map(([id,name,color])=>({id,name,color,face:face({id,name,color,score:0})})),w=P[kto%ile],o={win:w,all:P,v:v||1,fam,t0:t0||Date.now()};bar();return(v?window.ZQ_KOR:window.ZQ_TRON).show(box(),o)}
const bar=()=>{$('#c4P').innerHTML=`<button type="button" data-m class="s">☰ Wszystkie</button><button type="button" data-g class="y">▶ Jeszcze raz</button><button type="button" data-k>Inny zwycięzca</button>${[1,2,3].filter(x=>x!==v).map(x=>`<button type="button" data-v="${x}">Wersja ${x}</button>`).join('')}${v?'<button type="button" data-v="0">Jak teraz</button>':''}`};
document.head.insertAdjacentHTML('beforeend','<style>#wyM .il{display:flex!important;justify-content:center;gap:10px;margin-top:1.4vh}#wyM .il button.on{outline:3px solid #e9b949}#wyM .g{grid-template-columns:repeat(auto-fit,minmax(max(220px,28%),1fr))!important}#wyM .g button,#wyM .o button{padding:10px}#wyM img{display:block;width:100%;border-radius:9px;margin-bottom:8px}</style>');
document.body.insertAdjacentHTML('beforeend',`<div id="wyM"><h1>Lew oddaje tron: która wersja?</h1><div class="g">${[[1,'1. Sala tronowa','złoty tron w sali z podium'],[2,'2. Tron z kufli','piwnica z beczkami, reszta podnosi kufle'],[3,'3. Królewski portret','kto wygra, wisi w złotej ramie na ścianie']].map(x=>`<button type="button" data-v="${x[0]}"><img src="film/tron-${x[0]}.webp" alt="">${x[1]}<small>${x[2]}</small></button>`).join('')}</div><div class="o"><button type="button" data-v="0">Jak teraz w grze, dla porównania</button></div><div class="il">${[2,6,12].map(n=>`<button type="button" data-n="${n}" class="${n===6?'on':''}">${n===2?'2 osoby':n+' osób'}</button>`).join('')}</div></div><div id="c4P" hidden></div>`);
const M=$('#wyM'),B=$('#c4P');new ResizeObserver(()=>document.documentElement.style.setProperty('--bh',B.offsetHeight+'px')).observe(B);
document.addEventListener('click',ev=>{const b=ev.target.closest('#wyM button,#c4P button');if(!b)return;const d=b.dataset;
  if(d.n){ile=+d.n;M.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x===b));return}
  if('m' in d){stop();M.hidden=false;B.hidden=true;return}
  if('k' in d)kto++;
  if(d.v){v=+d.v;if(!M.hidden){$('#unBtn')?.click();M.hidden=true;B.hidden=false;if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}}
  graj()});
N.forEach(n=>window.__pg.pic?.({payload:{name:n[1],img:pic(n[3])}}));[1,2,3].forEach(x=>window.ZQ_KOR.preload(x));
window.__tr={graj,box,set:(a,b,c)=>{v=a;ile=b;kto=c||0;M.hidden=true;B.hidden=false}};
})();
