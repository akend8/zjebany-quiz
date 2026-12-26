// Wspólne dla pilota i telefonów gości: tarcza skali i kartka do jednej kreski.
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
})();
