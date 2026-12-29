// Dwie gry: hasło z koła (kręcisz, podajesz literę, zgadujesz zakryte hasło) i czarne historie (zagadka na pytania „tak / nie”). Dokładają się do ekranów z cztery.js.
// Ekran wynika tylko ze stanu t. Zakryta litera to w stanie 0, a podpowiedzi i rozwiązanie historii pojawiają się w stanie dopiero przy odkryciu.
// Pilot i edytor wczytują z tego pliku tylko pierwszą część: pola koła, litery i układanie hasła na kafelkach.
(()=>{
// Pola koła zgodnie z ruchem wskazówek: liczba = tyle dokłada do puli, B = bankrut, S = stop, G = litera gratis
const POLA=[1,'B',2,1,3,'S',1,2,'G',1,2,1],NAZ={B:'BANKRUT',S:'STOP',G:'GRATIS'},MAXP=6;
// Litery na klawiaturze: bez ogonków, bo A odsłania też Ą, a Z także Ż i Ź
const ABC=[...'ABCDEFGHIJKLMNOPRSTUWYZ'],SAM='AEIOUY',OG={Ą:'A',Ć:'C',Ę:'E',Ł:'L',Ń:'N',Ó:'O',Ś:'S',Ź:'Z',Ż:'Z'},baza=c=>OG[c]||c;
// Dzieli hasło na wiersze tak, żeby kafelki wyszły jak największe
function uloz(s){const W=String(s).toUpperCase().replace(/[^A-ZĄĆĘŁŃÓŚŹŻ0-9\s-]/g,'').split(/\s+/).filter(Boolean),L=Math.max(...W.map(w=>w.length));let best=null;
  for(let c=L;c<=Math.max(L,18);c++){const R=[];for(const w of W){const l=R[R.length-1];if(l&&l.length+1+w.length<=c)R[R.length-1]+=' '+w;else R.push(w)}
    const n=Math.max(...R.map(x=>x.length)),k=Math.min(10,(108-(n-1)*.8)/n,(33.4-(R.length-1)*.9)/R.length/1.16);if(!best||k>best.k+.05)best={k,R}}
  return best}
// Cyfry, kreski i litery, których nie ma na klawiaturze (Q, V, X), widać od początku
const zakryj=(R,op,all)=>R.map(w=>[...w].map(c=>c===' '?' ':all||!ABC.includes(baza(c))||op.includes(baza(c))?c:0));
window.ZQ_ZKOLA={POLA,NAZ,ABC,SAM,MAXP,baza,uloz,zakryj};
})();
(()=>{
if(!window.ZQ_C4)return;
const {e,sz,fit,tog,replay,Q}=window.ZQ_C4.kit,{POLA,NAZ,ABC,SAM,MAXP}=window.ZQ_ZKOLA;
const podp=t=>{const w=sz(String(t||''))*1.04,f=98/w;return`<div class="c4Q" style="font-size:${Math.min(5.6,f<3.5?Math.min(3.8,2*88/w):f).toFixed(2)}vh${f<3.5?';white-space:normal;text-align:center;max-width:108vh;padding:.8vh 5vh':''}">${e(t)}</div>`};
const set=(x,h,c)=>{if(!x||x.__h===h)return;x.__h=h;x.innerHTML=h;if(c)replay(x,c)};
const sklej=s=>e(s).replace(/(^|\s)([a-z0-9−]{1,2})\s/gi,'$1$2\u00a0').replace(/\s(\d+)/g,'\u00a0$1');
const pkt=n=>`${n} ${n===1?'punkt':n%10>1&&n%10<5&&(n%100<12||n%100>14)?'punkty':'punktów'}`;
const KOL={1:['#7a1626','#571019'],2:['#a8661a','#8a5012'],3:['#ffd873','#ffd873'],B:['#0c0c10','#0c0c10'],S:['#c22536','#c22536'],G:['#157a3c','#157a3c']};
const pt=(r,a)=>{const x=(a-90)*Math.PI/180;return`${(50+r*Math.cos(x)).toFixed(2)} ${(50+r*Math.sin(x)).toFixed(2)}`};
const kolo=()=>{const a=360/POLA.length;return`<svg viewBox="0 0 100 100" aria-hidden="true">${POLA.map((f,i)=>{const s=(i-.5)*a,z=(i+.5)*a,c=KOL[f][i%2],n=typeof f==='number';
  return`<path d="M50 50L${pt(49.5,s)}A49.5 49.5 0 0 1 ${pt(49.5,z)}Z" fill="${c}" stroke="#e9b949" stroke-width=".7"/><g transform="rotate(${i*a} 50 50)">${n?`<text x="50" y="18.4" text-anchor="middle" font-size="13" fill="${f===3?'#3a0d17':'#fff3d6'}">+${f}</text>`:`<text transform="translate(50 4.2) rotate(90)" x="0" y="${f==='B'?1.7:2.1}" font-size="${f==='B'?4.8:6}" fill="#fff">${NAZ[f]}</text>`}</g>`}).join('')}</svg>`};
// t={ph:'turn'|'run'|'let'|'say'|'end',who:{name,face},ang,f,pot,used:[litery],bad:[litery, których nie ma],L:[[0|litera|' ']],k:rozmiar,msg:[tekst,'g'|'z'|''],gain,out:traci kolejkę}
const zkola={
  html:q=>`<div class="kzA"><div class="kzW"><div class="kzR"></div><div class="kzS">${kolo()}</div><div class="kzH"><img src="lew.webp" alt=""></div><div class="kzF"></div><div class="kzP"></div></div><div class="kzK"></div></div><div class="kzD">${podp(q.text)}<div class="kzB"></div><div class="kzL">${ABC.map(c=>`<i data-l="${c}"${SAM.includes(c)?' class="sam"':''}>${c}</i>`).join('')}</div><div class="kzN"><div class="kzC"><small>Pula</small>${Array.from({length:MAXP},(_,i)=>`<u style="--i:${i}"></u>`).join('')}<b></b></div><p></p></div></div>`,
  sync(r,q,t,o){const S=r.querySelector('.kzS'),run=t.ph==='run',fin=t.ph==='end',B=r.querySelector('.kzB');
    // koło kręci się tylko na żywo; po odświeżeniu TV od razu stoi na swoim miejscu
    if(S.__a!==t.ang){S.style.transition=o&&run?'':'none';S.__a=t.ang;S.style.transform=`rotate(${t.ang||0}deg)`}
    tog(r,'run',run);tog(r,'fin',fin);tog(r,'say',t.ph==='say');
    const f=run?null:t.f;set(r.querySelector('.kzF'),f==null?'':`<b class="k${f}">${typeof f==='number'?'+'+f:NAZ[f]}</b>`);
    const nk=t.L.map(w=>w.length).join();
    if(B.__n!==nk){B.__n=nk;B.style.setProperty('--w',t.k.toFixed(2)+'vh');B.innerHTML=t.L.map(w=>`<div>${w.map(c=>c===' '?'<s></s>':'<i></i>').join('')}</div>`).join('');o=null}
    let n=0;const T=[...B.querySelectorAll('i')];t.L.flat().filter(c=>c!==' ').forEach((c,i)=>{const x=T[i];if(!x||(x.__c||0)===c)return;x.__c=c;if(!c){x.innerHTML='';x.className='';return}x.style.setProperty('--d',o?(n++*(fin?.05:.24)).toFixed(2)+'s':'0s');x.className=o?'on zyw':'on';x.innerHTML=`<b>${e(c)}</b>`});
    r.querySelectorAll('.kzL i').forEach(x=>{const c=x.dataset.l;tog(x,'was',t.used.includes(c));tog(x,'brak',t.bad.includes(c))});
    r.querySelectorAll('.kzC u').forEach((x,i)=>tog(x,'on',i<t.pot));r.querySelector('.kzC b').textContent=pkt(t.pot);
    set(r.querySelector('.kzK'),`${t.who.face}<div><small>${fin?'Zgarnia pulę':t.out?'Traci kolejkę':t.ph==='say'?'Zgaduje hasło':t.ph==='let'?'Podaje literę':'Kręci'}</small><b style="font-size:${fit(t.who.name,4.6,28)}">${e(t.who.name)}</b></div>${t.gain?`<em class="${t.gain>0?'g':'z'}">${t.gain>0?'+':'−'}${Math.abs(t.gain)}</em>`:''}`,o?'in':'');
    const p=r.querySelector('.kzN p');p.className=t.msg[1]||'';set(p,sklej(t.msg[0]),o?'in':'')}
};

// Czarne historie: t={ph:'ask'|'end',n:ile pytań,last:''|'t'|'n'|'b',log:['t'|'n'|'b'],hints:[podpowiedzi],pts,sol,who:{name,face}|null}; sol i who dopiero w 'end'
const ODP={t:'TAK',n:'NIE',b:'BEZ ZNACZENIA'},wiel=(s,w,h,max)=>Math.min(max,Math.sqrt(w*h/(String(s).length*.74))).toFixed(2)+'vh';
const czarna={
  html:q=>`<div class="khK"><i class="khM"></i><div class="khT">${sklej(q.text)}</div><div class="khX"></div><div class="khR"></div></div><div class="khS"><div class="khP"></div><div class="khO"></div><div class="khL"></div></div>`,
  sync(r,q,t,o){const fin=t.ph==='end',T=r.querySelector('.khT'),X=r.querySelector('.khX'),R=r.querySelector('.khR');tog(r,'fin',fin);
    T.style.fontSize=wiel(q.text,98,fin?17:t.hints.length?33:46,fin?4.6:7);
    set(X,fin?'':t.hints.map(h=>`<p>💡 ${sklej(h)}</p>`).join(''),o?'in':'');
    set(R,fin?`<small>Rozwiązanie</small><b style="font-size:${wiel(t.sol,92,24,6.4)}">${sklej(t.sol)}</b>`:'',o?'in':'');
    set(r.querySelector('.khP'),fin?t.who?`<small>Rozwiązuje</small>${t.who.face}<b style="font-size:${fit(t.who.name,5,38)}">${e(t.who.name)}</b><em>+${t.pts}</em>`:'<small>Koniec</small><b>Nikt nie zgadł</b>':`<small>Kto rozwiąże, dostaje</small><b class="n">${t.pts}</b><small>${t.pts===1?'punkt':'punkty'}</small>`,o?'in':'');
    const O=r.querySelector('.khO');if(fin)set(O,'');else if(!t.last)set(O,'<p>Pytajcie tak, żeby dało się odpowiedzieć „tak” albo „nie”</p>');else if(O.__n!==t.n){O.__h='';set(O,`<b class="${t.last}">${ODP[t.last]}</b>`,o?'in':'')}O.__n=t.n;
    set(r.querySelector('.khL'),t.n?`<small>${t.n} ${t.n===1?'pytanie':t.n%10>1&&t.n%10<5&&(t.n%100<12||t.n%100>14)?'pytania':'pytań'}</small><div>${t.log.slice(-24).map(x=>`<i class="${x}"></i>`).join('')}</div>`:'')}
};
Object.assign(window.ZQ_C4.M,{zkola,czarna});
})();
