// Żywy lew: król z ekranu startowego pocięty na części (tło, powieki, okulary, łapa z kuflem). Mruga, a gdy ktoś dołącza, zsuwa okulary, puszcza oko i podnosi kufel.
(()=>{
const L={lwO:['lew-okulary',37.556,31,24.556,7.778],lwPl:['lew-powieka-l',41.667,31.778,5.444,4],lwPp:['lew-powieka-p',53.333,31.778,5.444,4],lwK:['lew-kufel',25,65.111,41.778,32.778]};
const src=n=>`fx/${n}.webp`,im=(k,c)=>{const[n,x,y,w,h]=L[k];return`<img class="${c}" src="${src(n)}" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">`};
let el=null,busy=0,q=0;
const a=(e,K,d)=>e.animate(K,{duration:d,fill:'none'});
const on=()=>el&&el.classList.contains('on')&&!document.hidden;
const blink=()=>el.querySelectorAll('.lwP').forEach(e=>a(e,[{transform:'scaleY(0)'},{transform:'scaleY(1)',offset:.4},{transform:'scaleY(1)',offset:.6},{transform:'scaleY(0)'}],260));
const sway=()=>a(el.querySelector('.lwK'),[{transform:'none',easing:'ease-in-out'},{transform:'translateY(-.5%) rotate(-2.6deg)',offset:.45,easing:'ease-in-out'},{transform:'none'}],2600);
function toast(snd){
 if(!on())return;if(busy){q=1;return}busy=1;
 const d=2900,E='cubic-bezier(.3,0,.2,1)',o=(ms,f,easing=E)=>({offset:ms/d,easing,...f});
 const dn={transform:'translate(1.5%,63%) rotate(1.6deg)'},n={transform:'none'};
 a(el.querySelector('.lwO'),[o(0,n),o(420,dn),o(1950,dn),o(2500,n),o(d,n)],d);
 const z={transform:'scaleY(0)'},c={transform:'scaleY(1)'};
 a(el.querySelector('.lwP.p'),[o(0,z,'linear'),o(760,z),o(900,c),o(1380,c),o(1540,z),o(d,z)],d);
 const up={transform:'translateY(-4%) rotate(-10deg)'},u2={transform:'translateY(-3.4%) rotate(-7.5deg)'};
 a(el.querySelector('.lwK'),[o(0,n),o(160,{transform:'translateY(.4%) rotate(1.2deg)'}),o(800,up),o(1000,u2,'ease-in-out'),o(1900,up,'ease-in-out'),o(2550,n),o(d,n)],d);
 a(el.querySelector('.lwX'),[o(0,{opacity:0,transform:'scale(.2)'}),o(780,{opacity:0,transform:'scale(.2)'},'ease-out'),o(900,{opacity:1,transform:'scale(1)'},'ease-out'),o(1300,{opacity:0,transform:'scale(1.2)'}),o(d,{opacity:0,transform:'scale(1.2)'})],d);
 snd?.();setTimeout(()=>{busy=0;if(q){q=0;toast(snd)}},d+80);
}
async function start(){
 const old=document.getElementById('krolP');if(!old||el?.isConnected)return;
 await Promise.all(['lew-tlo',...Object.values(L).map(v=>v[0])].map(n=>{const i=new Image();i.src=src(n);return i.decode().catch(()=>{})}));
 const d=document.createElement('div');d.className=old.className+' lew';d.id='krolP';
 d.innerHTML=`<img src="${src('lew-tlo')}" alt="" style="inset:0;width:100%;height:100%">${im('lwPl','lwP l')}${im('lwPp','lwP p')}${im('lwO','lwO')}${im('lwK','lwK')}<i class="lwX"></i>`;
 el=d;old.replaceWith(d);
 if(start.t)return;start.t=1;
 const next=()=>{setTimeout(()=>{if(on()&&!busy)blink();next()},2600+Math.random()*2800)};next();
 setInterval(()=>{if(on()&&!busy)sway()},8200);
}
window.ZQ_LEW={start,toast,blink:()=>on()&&blink(),sway:()=>on()&&sway()};
})();
