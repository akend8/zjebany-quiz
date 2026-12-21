// Mocny Wieczór – Premium jako PROGRAM TV (V1.118)
// Tło: ciepłe smugi światła na czerni + ziarno filmu. Belka „NA ŻYWO” z zegarem.
// Przejścia telewizyjne (stingery) przy zmianie ekranu: kategorie, rozdział pytania, muzyka, odpowiedź, koło, finał.
(function(){
let cv=null,cx=null,on=false,raf=0,last=0,W=0,H=0,hud=null,grain=null,clkT=0,lastKey='',stgT=0;
const t0=performance.now();
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function size(){if(!cv)return;const k=.35;W=cv.width=Math.max(240,innerWidth*k|0);H=cv.height=Math.max(140,innerHeight*k|0)}
function noiseURL(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c.toDataURL('image/png')}
function init(){cv=document.createElement('canvas');cv.id='premBg';cx=cv.getContext('2d');size();
  grain=document.createElement('i');grain.className='premGrain';grain.style.setProperty('--grain',`url(${noiseURL()})`);
  hud=document.createElement('div');hud.className='premHud';hud.innerHTML='<div class="live"><i></i><b>NA ŻYWO</b><span>Mocny Wieczór</span></div><div class="clk"><b id="premClk"></b><span id="premDay"></span></div>'}
function clock(){const d=new Date(),c=document.getElementById('premClk'),y=document.getElementById('premDay');if(c)c.textContent=d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});if(y)y.textContent=d.toLocaleDateString('pl-PL',{weekday:'long'})}
function blob(x,y,r,col,a){const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);cx.fillStyle=g;cx.fillRect(x-r,y-r,r*2,r*2)}
function draw(T){
  cx.globalCompositeOperation='source-over';cx.fillStyle='#0b0a09';cx.fillRect(0,0,W,H);
  cx.globalCompositeOperation='lighter';
  blob(W*(.12+.06*Math.sin(T*.07)),H*(.95+.05*Math.cos(T*.05)),H*.9,'255,79,31',.16);
  blob(W*(.9+.05*Math.cos(T*.06)),H*(.05+.06*Math.sin(T*.09)),H*.75,'255,140,70',.08);
  blob(W*(.55+.25*Math.sin(T*.03)),H*(.5+.2*Math.cos(T*.04)),H*.6,'243,237,226',.025);
  // cienkie linie siatki programu
  cx.globalCompositeOperation='source-over';cx.strokeStyle='rgba(243,237,226,.035)';cx.lineWidth=1;
  for(let i=1;i<12;i++){const x=Math.round(W*i/12)+.5;cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,H);cx.stroke()}
  const g=cx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
}
function frame(t){raf=requestAnimationFrame(frame);if(t-last<66)return;last=t;try{draw((t-t0)/1000)}catch(e){}}
function attach(){const tv=document.querySelector('.tv');if(!tv||!cv)return;if(cv.parentNode!==tv)tv.prepend(cv);if(hud.parentNode!==tv)tv.append(hud);if(grain.parentNode!==tv)tv.append(grain)}

// ===== przejścia =====
function stg(cls,html,ms){const tv=document.querySelector('.tv');if(!tv)return;tv.querySelectorAll('.stg').forEach(e=>e.remove());const d=document.createElement('div');d.className='stg '+cls;d.innerHTML=html;tv.append(d);clearTimeout(stgT);stgT=setTimeout(()=>d.remove(),ms)}
const letters=t=>esc(t).split('').map((c,i)=>c===' '?' ':`<span style="animation-delay:${(.15+i*.035).toFixed(3)}s">${c}</span>`).join('');
function slab(t){stg('slab',`<i></i><i></i><i></i><b>${esc(t)}</b>`,1450)}
function chap(top,title,num){stg('chap',`<div class="hTop"></div><div class="hBot"></div><div class="cIn"><small>${esc(top)}</small><h3>${letters(title)}</h3><em></em></div>${num?`<div class="num">${esc(num)}</div>`:''}`,2300)}
function mus(title,sub){const bars=Array.from({length:42},(_,i)=>`<i style="--h:${(.35+Math.random()*.65).toFixed(2)};animation-delay:${(-Math.random()*.42).toFixed(2)}s;animation-duration:${(.28+Math.random()*.3).toFixed(2)}s"></i>`).join('');
  stg('mus',`<div class="eq">${bars}</div><div class="mIn"><div class="disc"></div><h3>${esc(title)}</h3><small>${esc(sub)}</small></div>`,2600)}
function ans(){stg('ans','<div class="bT"></div><div class="bB"></div><b>ODPOWIEDŹ</b>',1200)}

window.PREM={
  sync(v){v=!!v;if(v===on){if(on)attach();return}on=v;
    if(on){if(!cv)init();attach();clock();clearInterval(clkT);clkT=setInterval(clock,15000);cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
    else{cancelAnimationFrame(raf);clearInterval(clkT);[cv,hud,grain].forEach(e=>e&&e.remove());document.querySelectorAll('.stg').forEach(e=>e.remove());lastKey=''}},
  // wołane po każdym renderze TV z aktualnym stanem gry
  scene(S,api){if(!on||!S)return;const ph=S.phase||'';const key=ph+'|'+(S.qId||'')+'|'+(S.catParent||'')+'|'+(S.catShelf||'');
    if(key===lastKey)return;const prev=lastKey.split('|')[0],prevQ=lastKey.split('|')[1];lastKey=key;
    try{
      const q=api.qOf(S.qId),c=q&&api.catOf(q.cat),top=c&&c.parent?api.catOf(c.parent):null;
      const n=String((S.used||[]).length||1).padStart(2,'0');
      const dc=api.catOf(S.catId),dTop=dc&&dc.parent?api.catOf(dc.parent):null;
      if(ph==='category'&&prev!=='category')slab('Wybierz kategorię');
      else if(ph==='wheel'&&prev!=='wheel')slab('Koło fortuny');
      else if(ph==='pick'&&prev!=='pick')slab('Kto teraz?');
      else if(ph==='desc'&&prev!=='desc'&&dc)chap(dTop?dTop.name:'Kategoria',dc.name,'');
      else if(ph==='question'&&S.qId&&S.qId!==prevQ){
        const name=c?(top?top.name:c.name):'Pytanie',sub=c&&top?c.name:'';
        const music=!!(q&&(q.audioId||c&&(c.rev||c.lyrics)||top&&(top.rev||top.lyrics)));
        if(music)mus(c&&c.lyrics?'Karaoke':'Muzyka',(sub||name)+' · pytanie '+n);
        else if(prev==='desc')slab('Pytanie '+n);
        else chap('Pytanie nr '+n+(sub?' · '+sub:''),name,n)}
      else if(ph==='answer'&&prev==='question')ans();
      else if(ph==='end'&&prev!=='end')chap('Koniec programu','Wielki finał','');
    }catch(e){console.error(e)}}
};
addEventListener('resize',size);
})();
