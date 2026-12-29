// Sylwester: zegar do północy w rogu, odliczanie na cały ekran i fajerwerki. Gra pod spodem stoi bez zmian.
// Fajerwerki to gotowe obrazki, które tylko rosną, opadają i gasną, więc TV nie rysuje ich od nowa w każdej klatce.
(()=>{
const el=(c,h='')=>{const e=document.createElement('div');e.className=c;e.innerHTML=h;return e},an=(e,k,d,o)=>e.animate(k,{duration:d,fill:'both',...o});
const KOL=[['#fff6d8','#ffd76a','#e98f1c'],['#ffe0e6','#ff5b7a','#b3122f'],['#e6fbff','#5cd2ff','#1d6fd1'],['#f1ffe6','#7ee06a','#1d9a4a'],['#fdeaff','#d98bff','#7a2fd1']];
let SPR=null;
// jeden wybuch: smugi od środka i iskry na końcach
function wybuch([a,b,c],n){const S=560,k=document.createElement('canvas');k.width=k.height=S;const x=k.getContext('2d');x.translate(S/2,S/2);x.globalCompositeOperation='lighter';x.lineCap='round';
  for(const [ile,r0,r1,w] of n?[[34,70,262,5],[24,40,180,4]]:[[26,30,250,6],[40,120,215,3]])for(let i=0;i<ile;i++){const t=(i+Math.random()*.6)/ile*Math.PI*2,r=r1*(.86+Math.random()*.14),X=Math.cos(t),Y=Math.sin(t),g=x.createLinearGradient(X*r0,Y*r0,X*r,Y*r);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.55,c);g.addColorStop(.9,b);g.addColorStop(1,a);x.strokeStyle=g;x.lineWidth=w;x.beginPath();x.moveTo(X*r0,Y*r0);x.lineTo(X*r,Y*r);x.stroke();
    const q=x.createRadialGradient(X*r,Y*r,0,X*r,Y*r,w*2.6);q.addColorStop(0,'#fff');q.addColorStop(.4,a);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.beginPath();x.arc(X*r,Y*r,w*2.6,0,7);x.fill()}
  return new Promise(ok=>k.toBlob(B=>ok(URL.createObjectURL(B)),'image/webp',.9))}
// obrazki powstają po jednym, z przerwami, żeby TV nie przyciął
const grzej=()=>SPR||(SPR=(async()=>{const L=[];for(const K of KOL)for(const n of [0,1]){await new Promise(r=>setTimeout(r,110));const u=await wybuch(K,n),i=new Image();i.src=u;await i.decode().catch(()=>{});L.push(u)}return L})());
const tarcza=()=>{let h='<svg viewBox="-50 -50 100 100" aria-hidden="true"><defs><linearGradient id="syg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c4"/><stop offset=".5" stop-color="#e9b949"/><stop offset="1" stop-color="#8a5a14"/></linearGradient><radialGradient id="syr"><stop offset="0" stop-color="#7a1c30"/><stop offset="1" stop-color="#2a0810"/></radialGradient></defs><circle r="49.4" fill="#4a2f0c"/><circle r="48.6" fill="url(#syg)"/><circle r="44.6" fill="#4a2f0c"/><circle r="44" fill="url(#syr)"/>';
  for(let i=0;i<60;i++){const t=i/60*Math.PI*2,r=i%5?41.6:40;h+=`<line x1="${(r*Math.sin(t)).toFixed(2)}" y1="${(-r*Math.cos(t)).toFixed(2)}" x2="${(43*Math.sin(t)).toFixed(2)}" y2="${(-43*Math.cos(t)).toFixed(2)}" stroke="#e9b949" stroke-width="${i%5?.4:1}"/>`}
  ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>{const t=i/12*Math.PI*2;h+=`<text x="${(35*Math.sin(t)).toFixed(2)}" y="${(-35*Math.cos(t)+2).toFixed(2)}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="${i?5:7}" fill="${i?'#e9c98a':'#ffe9b8'}">${n}</text>`});return h+'</svg>'};
let O=null,T=[];const at=(ms,f)=>T.push(setTimeout(f,ms));
const stop=()=>{T.forEach(clearTimeout);T=[];O?.remove();O=null};
// ile sekund zostało (0 do 15 s), twarze=[{html,imie}], rok, sfx, koniec()
async function odlicz({zostalo=15,twarze=[],rok,sfx={},trwa=26,lekko,koniec}={}){stop();const O1=O=el('syO');rok=rok||new Date(Date.now()+864e5*7).getFullYear();
  O.innerHTML=`<div class="syC">${tarcza()}<div class="syH"></div></div><div class="syN"></div><div class="syN"></div><div class="syT">Kieliszki w dłoń!</div>`;document.body.append(O);an(O,[{opacity:0},{opacity:1}],450);
  const H=O.querySelector('.syH'),N=O.querySelectorAll('.syN'),t0=performance.now();let was=-zostalo*6;H.style.transform=`rotate(${was}deg)`;const L=grzej();
  for(let i=Math.ceil(zostalo);i>0;i--)at(Math.max(0,(zostalo-i)*1000),()=>{const a=N[i%2],b=N[1-i%2],do_=-(i-1)*6;a.textContent=i;a.classList.toggle('d2',i>9);
    an(a,[{transform:'scale(1.7)',opacity:0},{transform:'scale(.96)',opacity:1,offset:.6},{transform:'none',opacity:1}],320,{easing:'ease-out'});if(b.textContent)an(b,[{transform:'none',opacity:1},{transform:'scale(.5)',opacity:0}],220);
    an(H,[{transform:`rotate(${was}deg)`},{transform:`rotate(${do_}deg)`}],1000,{easing:'cubic-bezier(.3,1.5,.5,1)'});was=do_;i<=10?sfx.btick?.():sfx.tick?.()});
  at(zostalo*1000,async()=>{sfx.bboom?.();const S=await L;if(O!==O1)return;const w=el('syW');O.append(w);
    [...O.children].forEach(x=>{if(x!==w)x.className==='syC'?an(x,[{transform:'none',opacity:1},{transform:'scale(1.6)',opacity:0}],380).finished.then(()=>x.remove()).catch(()=>{}):x.remove()});
    an(w,[{opacity:.95},{opacity:0}],700).finished.then(()=>w.remove()).catch(()=>{});
    const R=el('syR',[...String(rok)].map(c=>`<b>${c}</b>`).join('')),Z=el('syZy','Szczęśliwego Nowego Roku!'),F=el('syF'+(twarze.length>7?' duzo':''),twarze.map(t=>`<span>${t.html}<em style="font-style:normal"></em><u>🥂</u></span>`).join(''));
    [...F.children].forEach((e,i)=>e.querySelector(':scope>em').textContent=twarze[i].imie);const nieb=el('syNb');O.append(nieb,R,Z,F);
    [...R.children].forEach((b,i)=>an(b,[{transform:'translateY(-70vh) rotate(-12deg)',opacity:0},{transform:'translateY(2vh)',opacity:1,offset:.7},{transform:'none',opacity:1}],720,{delay:120+i*110,easing:'cubic-bezier(.3,.1,.3,1)'}));
    an(Z,[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],500,{delay:800,easing:'cubic-bezier(.2,1.4,.4,1)'});
    [...F.children].forEach((s,i)=>{an(s,[{transform:'translateY(30vh)'},{transform:'none'}],560,{delay:1000+i*70,easing:'cubic-bezier(.2,1.2,.4,1)'});s.querySelector(':scope>u').animate([{transform:'rotate(-10deg)'},{transform:'rotate(14deg) translateY(-1.4vh)'}],{duration:620+i*35,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})});
    sfx.win?.();
    // salwy: gęsto na początku i na końcu, w środku spokojniej
    const salwa=()=>{if(O!==O1)return;const W=innerWidth,v=innerHeight/100,k=Math.floor(Math.random()*5),x=W*(.08+Math.random()*.84),y=v*(10+Math.random()*34),m=.62+Math.random()*.5,r=el('syK');nieb.append(r);
      an(r,[{transform:`translate(${x}px,${v*104}px)`,opacity:1},{transform:`translate(${x}px,${y}px)`,opacity:.9}],620,{easing:'cubic-bezier(.2,.7,.5,1)'});
      at(600,()=>{r.remove();if(Math.random()<.6)sfx.boom?.();(lekko?[0]:[0,1]).forEach(j=>{const b=el('syB');b.style.backgroundImage=`url(${S[(j?(k+1+Math.floor(Math.random()*4))%5:k)*2+j]})`;nieb.append(b);const s=m*(j?.62:1),q=Math.random()*360;
        an(b,[{transform:`translate(${x}px,${y}px) rotate(${q}deg) scale(${.05*s})`,opacity:1,easing:'cubic-bezier(.1,.7,.3,1)'},{transform:`translate(${x}px,${y+v}px) rotate(${q}deg) scale(${s})`,opacity:1,offset:.42},{transform:`translate(${x}px,${y+v*7}px) rotate(${q}deg) scale(${s*1.08})`,opacity:0}],1700,{delay:j*90}).finished.then(()=>b.remove()).catch(()=>{})})})};
    for(let t=100;t<trwa*1000-2600;t+=(t<6000?330:t>trwa*1000-7000?260:620)*(lekko?2:1))at(t+Math.random()*160,salwa);
    at(trwa*1000,()=>{if(O!==O1)return;an(O1,[{opacity:1},{opacity:0}],600).finished.then(()=>{if(O===O1)stop();koniec?.()}).catch(()=>{})})});
}
// zegar w rogu: ile do północy (do = czas w ms)
let Zd=0;
function zegar(do_){Zd=do_;const j=document.querySelector('.syZ');document.body.classList.toggle('syOn',!!do_);if(!do_)return j?.remove();if(j)return;const z=el('syZ','Do północy<b></b>');document.body.append(z);const f=()=>{if(!z.isConnected)return;const s=Math.max(0,Math.ceil((Zd-Date.now())/1000)),h=Math.floor(s/3600),m=Math.floor(s/60)%60;z.lastChild.textContent=(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s%60).padStart(2,'0');setTimeout(f,1000-Date.now()%1000+15)};f()}
// gra = odliczanie albo fajerwerki zasłaniają cały ekran (modele 3D pod spodem wtedy stoją)
window.ZQ_SYL={odlicz,zegar,stop,grzej,get gra(){return !!O}};
})();
