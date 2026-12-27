// „Gdzie to masz?”: ciało na TV, pinezki z telefonów i odpowiedź. Dokłada się do ekranów z cztery.js, liczenie jest w cialo.js.
// Ekran wynika tylko ze stanu t. Nazwa miejsca, warstwa i podświetlenie trafiają na stronę dopiero w 'show'.
(()=>{
if(!window.ZQ_C4)return;
const {e,tog,replay}=window.ZQ_C4.kit,{W,H,CM}=window.ZQ_CIALO;
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const qr=()=>{const c=window.ZQ_C4.qr?.();return c?`<div class="g5q"><div class="qr">${c}</div></div>`:''};
const FH=69,PX=FH/H; // wysokość postaci w vh i ile vh ma piksel obrazka
const faces=P=>`<div class="gF" style="--k:${P.length>9?.66:P.length>6?.76:1}">${P.map(p=>`<i data-id="${e(p.id)}">${p.face}<b>${e(p.name)}</b><u>✓</u></i>`).join('')}</div>`;
const roz=(s,m,w)=>{const n=String(s).length;return Math.min(m,Math.sqrt(w/n)).toFixed(2)+'vh'};
// Twarze rozsuwają się tak, żeby na siebie nie wchodziły, a kreska pokazuje dokładne miejsce
function pinezki(t,s){const L=t.P.map((p,j)=>({p,j,ax:p.x*PX,ay:p.y*PX})).filter(a=>a.p.s===s),d=t.P.length>8?5.2:6.4,g=d+.5,w=W*PX;
  L.forEach((a,i)=>{const lewo=a.ax<w/2;a.x=a.ax+(lewo?-1:1)*(4.4+i*.3);a.y=a.ay-3.4+i*.2});
  for(let k=0;k<260;k++){for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],x=b.x-a.x||.01,y=b.y-a.y||.01,r=Math.hypot(x,y);if(r<g){const m=(g-r)/2/r;a.x-=x*m;a.y-=y*m;b.x+=x*m;b.y+=y*m}}
    // twarz nie zasłania żadnego wskazanego miejsca
    for(const a of L){for(const b of L){const x=a.x-b.ax||.01,y=a.y-b.ay||.01,r=Math.hypot(x,y),q=d/2+1.1;if(r<q){a.x+=x*(q-r)/r;a.y+=y*(q-r)/r}}a.x=Math.max(d/2-1,Math.min(w-d/2+1,a.x));a.y=Math.max(d/2-.4,Math.min(FH-d/2,a.y))}}
  return`<svg viewBox="0 0 ${w.toFixed(2)} ${FH}" aria-hidden="true">${L.map(a=>`<g style="--j:${a.j}"><path d="M${a.ax.toFixed(2)} ${a.ay.toFixed(2)}L${a.x.toFixed(2)} ${a.y.toFixed(2)}" stroke="#1a0508" stroke-width=".8"/><path d="M${a.ax.toFixed(2)} ${a.ay.toFixed(2)}L${a.x.toFixed(2)} ${a.y.toFixed(2)}" stroke="${e(a.p.kol||'#ffe2a0')}" stroke-width=".4"/><circle cx="${a.ax.toFixed(2)}" cy="${a.ay.toFixed(2)}" r=".72" fill="${e(a.p.kol||'#ffe2a0')}" stroke="#1a0508" stroke-width=".3"/></g>`).join('')}</svg>${L.map(a=>`<div class="hbN" data-id="${e(a.p.id)}" style="left:${a.x.toFixed(2)}vh;top:${a.y.toFixed(2)}vh;--d:${d}vh;--j:${a.j}">${t.pl.find(p=>p.id===a.p.id)?.face||''}</div>`).join('')}`}
// Lupa: ta sama postać, tylko powiększona tak, żeby miejsce wypełniło kółko
function lupa(t){const M=window.ZQ_MIEJSCA[t.cel],s=M.s[0],[x,y,w,h]=M[s].b,D=38,r=Math.max(26*CM,Math.min(66*CM,Math.max(w,h)*1.25)),k=D/r,cx=x+w/2,cy=y+h/2;
  return`<div class="hbC"><div style="width:${(W*k).toFixed(2)}vh;height:${(H*k).toFixed(2)}vh;left:${(D/2-cx*k).toFixed(2)}vh;top:${(D/2-cy*k).toFixed(2)}vh"><img class="sk" src="cialo/skora_${s}.webp" alt=""><img src="cialo/${M.w}_${s}.webp" alt=""><img class="ce" src="cialo/cel_${t.cel}_${s}.webp" alt="" style="left:${(x/W*100).toFixed(3)}%;top:${(y/H*100).toFixed(3)}%;width:${(w/W*100).toFixed(3)}%;height:${(h/H*100).toFixed(3)}%"></div></div>`}
const opis=r=>r.brak?'bez pinezki':r.ok?'Trafione!':r.zla?'zła strona ciała':`${r.d} cm obok`;
const lista=t=>{const n=t.R.length,k=n>12?.72:n>6?.84:1;return`<div class="hbR${n>6?' dw':''}" style="--k:${k}">${t.R.map((r,i)=>{const p=t.pl.find(y=>y.id===r.id)||{name:'?',face:''};return`<div class="${r.w?'w':''}" style="--j:${i}">${p.face}<p><b>${e(p.name)}</b><span>${r.w&&!r.ok?`najbliżej, ${opis(r)}`:opis(r)}</span></p>${r.w?`<em>+${r.w}</em>`:''}</div>`}).join('')}</div>`};
// t={ph:'wait'|'work'|'pins'|'show',pl,sent:[id],t0,len,P:[{id,s,x,y,kol}] (od 'pins'),cel,nazwa,note,R:[{id,ok,d,zla,w}] (w 'show')}
const cialo={
  html:()=>`<div class="hbA"><div class="hbL1"><div class="hbQ"></div><div class="hbD"></div></div><div class="hbP">${['f','b'].map(s=>`<div class="hbF" data-s="${s}"><u>${s==='f'?'Przód':'Tył'}</u><img class="sk" src="cialo/skora_${s}.webp" alt=""><div class="hbX"></div><div class="hbY"></div></div>`).join('')}</div></div><small class="hbK">${e(window.ZQ_CIALO.podpis)}</small>`,
  sync(r,q,t,o){const fin=t.ph==='show',pin=t.ph==='pins'||fin,work=t.ph==='work',D=r.querySelector('.hbD');
    if(work&&r.__t0!==t.t0){r.__t0=t.t0;r.style.setProperty('--e',-Math.max(0,(Date.now()-t.t0)/1000).toFixed(2)+'s')}r.style.setProperty('--len',(t.len||30)+'s');
    tog(r,'fin',fin);tog(r,'pin',pin);tog(r,'zyw',!!o);
    set(r.querySelector('.hbQ'),fin?`<div class="hbW1"><b style="font-size:${roz(t.nazwa,7.4,1250)}">${e(t.nazwa)}</b><span>${e(t.note)}</span></div>`:`<div class="hbG" style="font-size:${roz(q.text,7.2,t.pl.length>6?1450:1750)}">${e(q.text)}</div>`,o&&fin?'in':'');
    set(D,fin?`<div class="hbE">${lupa(t)}${lista(t)}</div>`:pin?'<div class="hbM"><b>No to patrzymy…</b><span>Kto wie, gdzie to jest, a kto strzelał?</span></div>':`<div class="hbM"><b>${work?'Pokażcie to na telefonach!':'Telefony do ręki!'}</b><span>${work?'Klikasz miejsce na ciele i wysyłasz':'Każdy dostanie na telefon tego typa'}</span></div>${work?'<div class="hbB"><i></i></div>':''}<div class="gW">${faces(t.pl)}${work?'':qr()}</div>`);
    if(!pin)r.querySelectorAll('.gF i').forEach(x=>tog(x,'on',t.sent?.includes(x.dataset.id)));
    r.querySelectorAll('.hbF').forEach(F=>{const s=F.dataset.s,M=fin&&window.ZQ_MIEJSCA[t.cel],c=M&&M[s];
      set(F.querySelector('.hbY'),pin?pinezki(t,s):'');
      set(F.querySelector('.hbX'),M?`<img src="cialo/${M.w}_${s}.webp" alt="">${c?`<img class="ce" src="cialo/cel_${t.cel}_${s}.webp" alt="" style="left:${(c.b[0]/W*100).toFixed(3)}%;top:${(c.b[1]/H*100).toFixed(3)}%;width:${(c.b[2]/W*100).toFixed(3)}%;height:${(c.b[3]/H*100).toFixed(3)}%">`:''}`:'');
      F.querySelectorAll('.hbN').forEach(x=>{const w=fin&&t.R.find(y=>y.id===x.dataset.id);tog(x,'w',w&&w.w);tog(x,'z',w&&!w.w)})})}
};
Object.assign(window.ZQ_C4.M,{cialo});
})();
