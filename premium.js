// Mocny Wieczór – tryb Premium na TV (V1.117)
// Tło 3D rysowane na canvasie: scena w ciemności, ruchome reflektory, podłoga z siatką w perspektywie,
// kurz w świetle i rozmyte światełka (bokeh). Działa tylko gdy <html> ma klasę "prem".
(function(){
let cv=null,cx=null,on=false,raf=0,last=0,P=[],W=0,H=0;
const t0=performance.now();
const rnd=(a,b)=>a+Math.random()*(b-a);
function mk(y){return{x:Math.random(),y:y==null?Math.random():y,z:Math.random(),vx:rnd(-.004,.004),vy:rnd(-.012,-.003),warm:Math.random()<.3,ph:Math.random()*6.3}}
function size(){if(!cv)return;const k=Math.min(1,900/Math.max(1,innerHeight))*.6;W=cv.width=Math.max(320,innerWidth*k|0);H=cv.height=Math.max(180,innerHeight*k|0)}
function init(){cv=document.createElement('canvas');cv.id='premBg';cx=cv.getContext('2d');size();P=Array.from({length:80},()=>mk())}

function beam(ox,oy,ang,len,wid,col,a){
  const ex=ox+Math.sin(ang)*len,ey=oy+Math.cos(ang)*len,nx=Math.cos(ang)*wid,ny=-Math.sin(ang)*wid;
  const g=cx.createLinearGradient(ox,oy,ex,ey);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.55,`rgba(${col},${a*.35})`);g.addColorStop(1,`rgba(${col},0)`);
  cx.fillStyle=g;cx.beginPath();cx.moveTo(ox-nx*.04,oy-ny*.04);cx.lineTo(ox+nx*.04,oy+ny*.04);cx.lineTo(ex+nx,ey+ny);cx.lineTo(ex-nx,ey-ny);cx.closePath();cx.fill();
  return [ex,ey];
}
function pool(x,y,r,col,a){const g=cx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(1,`rgba(${col},0)`);cx.fillStyle=g;cx.save();cx.translate(x,y);cx.scale(1,.28);cx.translate(-x,-y);cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.restore()}

function draw(T){
  cx.globalCompositeOperation='source-over';
  let g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0c0b10');g.addColorStop(.62,'#08080b');g.addColorStop(1,'#020203');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  // kamera lekko płynie
  const camX=Math.sin(T*.11)*W*.03,hz=H*(.66+Math.sin(T*.07)*.01),vx=W/2+camX;
  // podłoga: poświata przy horyzoncie
  g=cx.createLinearGradient(0,hz,0,H);g.addColorStop(0,'rgba(255,40,55,.22)');g.addColorStop(.25,'rgba(120,10,20,.12)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,hz,W,H-hz);
  // podłoga: siatka w perspektywie
  cx.lineWidth=Math.max(1,H/450);
  for(let i=-26;i<=26;i++){const xb=vx+i*W*.16,xt=vx+i*W*.012;const a=.16*(1-Math.abs(i)/27);cx.strokeStyle=`rgba(255,60,75,${a})`;cx.beginPath();cx.moveTo(xt,hz);cx.lineTo(xb,H);cx.stroke()}
  const sp=(T*.22)%1;
  for(let k=0;k<16;k++){const p=(k+sp)/16,y=hz+(H-hz)*Math.pow(p,2.4);cx.strokeStyle=`rgba(255,60,75,${(.05+p*.28).toFixed(3)})`;cx.beginPath();cx.moveTo(0,y);cx.lineTo(W,y);cx.stroke()}
  // linia horyzontu
  g=cx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(255,42,58,0)');g.addColorStop(.5,'rgba(255,90,100,.55)');g.addColorStop(1,'rgba(255,42,58,0)');cx.fillStyle=g;cx.fillRect(0,hz-1,W,Math.max(2,H/300));
  // reflektory (światło dodawane)
  cx.globalCompositeOperation='lighter';
  const L=[[.12,'255,50,62',.2,.9],[.37,'255,225,210',.09,1.7],[.63,'255,225,210',.09,2.6],[.88,'255,50,62',.2,3.4]];
  for(const [px,col,a,ph] of L){const ang=Math.sin(T*.23+ph)*.42+(px-.5)*-.5;const [ex,ey]=beam(W*px+camX*.5,-H*.06,ang,H*1.15,W*.13,col,a);pool(ex,Math.min(ey,H*.97),W*.16,col,a*1.4)}
  // kurz i bokeh
  for(const p of P){p.x+=p.vx*.33;p.y+=p.vy*.33;if(p.y<-.05||p.x<-.05||p.x>1.05)Object.assign(p,mk(1.05));
    const r=(1.5+p.z*p.z*16)*(H/540),x=p.x*W+camX*(p.z*1.5),y=p.y*H,a=(.04+.2*p.z)*(.65+.35*Math.sin(T*1.3+p.ph));
    const gg=cx.createRadialGradient(x,y,0,x,y,r);const c=p.warm?'255,210,190':'255,70,85';gg.addColorStop(0,`rgba(${c},${a.toFixed(3)})`);gg.addColorStop(1,`rgba(${c},0)`);cx.fillStyle=gg;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill()}
  // winieta
  cx.globalCompositeOperation='source-over';
  g=cx.createRadialGradient(W/2,H*.45,H*.25,W/2,H*.5,W*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.78)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
}
function frame(t){raf=requestAnimationFrame(frame);if(t-last<33)return;last=t;try{draw((t-t0)/1000)}catch(e){}}
function attach(){const tv=document.querySelector('.tv');if(tv&&cv&&cv.parentNode!==tv)tv.prepend(cv)}

// błysk światła przy zmianie ekranu
let lastScene='';
function sweep(){const tv=document.querySelector('.tv');if(!tv)return;const s=document.createElement('i');s.className='premSweep';tv.append(s);setTimeout(()=>s.remove(),1300)}
const mo=new MutationObserver(()=>{const st=document.getElementById('stage');if(!on||!st)return;const k=st.className.includes('sceneIn')?st.innerHTML.length+'|'+st.firstElementChild?.className:'';if(k&&k!==lastScene&&st.classList.contains('sceneIn')){lastScene=k;sweep()}});

window.PREM={
  sync(v){v=!!v;if(v===on){if(on)attach();return}on=v;
    if(on){if(!cv)init();attach();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);const st=document.getElementById('stage');if(st)mo.observe(st,{attributes:true,attributeFilter:['class']})}
    else{cancelAnimationFrame(raf);cv&&cv.remove();mo.disconnect()}}
};
addEventListener('resize',size);
})();
