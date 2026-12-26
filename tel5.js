// Wspólne dla pilota, TV i telefonów gości: tarcza skali, kartka do jednej kreski, blok do całego rysunku.
(()=>{
const pt=(v,R)=>{const a=(v*1.8+180)*Math.PI/180;return`${(300+R*Math.cos(a)).toFixed(1)} ${(300+R*Math.sin(a)).toFixed(1)}`};
// v = 0..100 od lewej do prawej; cel=1 rysuje zielone pole, bez niego wskazówkę
window.ZQ_TARCZA=(v,cel)=>`<svg class="tarcza" viewBox="0 0 600 330" aria-hidden="true"><path d="M10 300A290 290 0 0 1 590 300Z" fill="#fff3d6" stroke="#e9b949" stroke-width="10"/>${cel?`<path d="M300 300L${pt(Math.max(0,v-5),284)}A284 284 0 0 1 ${pt(Math.min(100,v+5),284)}Z" fill="#35c26a"/>`:`<path d="M300 300L${pt(v,270)}" stroke="#c81e3a" stroke-width="14" stroke-linecap="round"/>`}<circle cx="300" cy="300" r="26" fill="#5a1623" stroke="#e9b949" stroke-width="7"/></svg>`;
// Z punktu dotyku na wartość skali
window.ZQ_TARCZA_V=(svg,x,y)=>{const r=svg.getBoundingClientRect(),k=600/r.width,a=Math.atan2(Math.max(0,300-(y-r.top)*k),(x-r.left)*k-300);return Math.max(0,Math.min(100,Math.round((1-a/Math.PI)*100)))};
// Kartka 1000 x 700: stare kreski i jedna nowa. st.p = punkty nowej kreski
window.ZQ_KARTKA=(cv,lines,color,st,on)=>{const x=cv.getContext('2d');let dn=0;
  const seg=(c,P,a)=>{x.strokeStyle=c;x.lineWidth=13;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(...P[a]);if(P.length===1)x.lineTo(P[0][0]+.1,P[0][1]);for(let i=a+1;i<P.length;i++)x.lineTo(...P[i]);x.stroke()};
  const all=()=>{x.fillStyle='#fff8e6';x.fillRect(0,0,1000,700);for(const l of lines)seg(l.c,l.p,0);if(st.p)seg(color,st.p,0)};
  const at=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1000,Math.round((e.clientX-r.left)/r.width*1000))),Math.max(0,Math.min(700,Math.round((e.clientY-r.top)/r.height*700)))]};
  cv.onpointerdown=e=>{e.preventDefault();if(st.p)return;cv.setPointerCapture(e.pointerId);dn=1;st.p=[at(e)];seg(color,st.p,0)};
  cv.onpointermove=e=>{if(!dn)return;e.preventDefault();const p=at(e),l=st.p[st.p.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<7)return;st.p.push(p);seg(color,st.p,st.p.length-2)};
  cv.onpointerup=cv.onpointercancel=()=>{if(!dn)return;dn=0;on()};
  all();return{undo(){st.p=null;dn=0;all()},get(){let p=st.p;if(p.length>90){const n=p.length-1;p=Array.from({length:90},(_,i)=>p[Math.round(i/89*n)])}return p}}};
// Rysunek jako krótki napis: numer koloru i po 4 znaki na punkt (x i y w systemie 36), kreski oddzielone kropką
const COL=['#1d1d1f','#d92b3a','#1f8a46','#1d5fd1','#e39a12'],MAX=3600,z=n=>Math.max(0,Math.round(n)).toString(36).padStart(2,'0');
const seg=(x,c,P,a)=>{x.strokeStyle=c;x.beginPath();x.moveTo(...P[a]);if(P.length===1)x.lineTo(P[0][0]+.1,P[0][1]);for(let i=a+1;i<P.length;i++)x.lineTo(...P[i]);x.stroke()};
const kartka=(cv,L)=>{const x=cv.getContext('2d');x.setTransform(cv.width/1000,0,0,cv.height/700,0,0);x.fillStyle='#fff8e6';x.fillRect(0,0,1000,700);x.lineWidth=13;x.lineCap=x.lineJoin='round';for(const l of L)seg(x,l.c,l.p,0);return x};
window.ZQ_RYS={COL,
  // za długi rysunek traci co któryś punkt, aż się zmieści
  enc(L){const f=k=>L.map(l=>l.c+l.p.filter((_,i)=>i%k===0||i===l.p.length-1).map(p=>z(p[0])+z(p[1])).join('')).join('.');let k=1,s=f(1);while(s.length>MAX&&k<40)s=f(++k);return s.length>MAX?s.slice(0,s.lastIndexOf('.',MAX)):s},
  ok:s=>typeof s==='string'&&s.length<=MAX&&/^[0-4]([0-9a-z]{4})+(\.[0-4]([0-9a-z]{4})+)*$/.test(s),
  dec:s=>window.ZQ_RYS.ok(s)?s.split('.').map(l=>({c:COL[+l[0]],p:l.slice(1).match(/.{4}/g).map(p=>[Math.min(1000,parseInt(p.slice(0,2),36)),Math.min(700,parseInt(p.slice(2),36))])})):[],
  show:kartka};
// Blok 1000 x 700 na cały rysunek. st = {L:[{c:numer koloru,p:[[x,y]]}],c:wybrany kolor}, więc po odświeżeniu ekranu rysunek zostaje
window.ZQ_BLOK=(cv,st,on)=>{let x,cur=null;const all=()=>{x=kartka(cv,st.L.map(l=>({c:COL[l.c],p:l.p})));on?.()};
  const at=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1000,Math.round((e.clientX-r.left)/r.width*1000))),Math.max(0,Math.min(700,Math.round((e.clientY-r.top)/r.height*700)))]};
  cv.onpointerdown=e=>{e.preventDefault();if(cur)return;cv.setPointerCapture(e.pointerId);cur={c:st.c,p:[at(e)],id:e.pointerId};st.L.push(cur);seg(x,COL[cur.c],cur.p,0);on?.()};
  cv.onpointermove=e=>{if(cur?.id!==e.pointerId)return;e.preventDefault();const p=at(e),l=cur.p[cur.p.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])<9)return;cur.p.push(p);seg(x,COL[cur.c],cur.p,cur.p.length-2)};
  cv.onpointerup=cv.onpointercancel=e=>{if(cur?.id===e.pointerId){delete cur.id;cur=null}};
  all();return{undo(){cur=null;st.L.pop();all()},clear(){cur=null;st.L=[];all()}}};
})();
