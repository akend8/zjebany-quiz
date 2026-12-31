// Zwiastun filmowy i skrót wieczoru do obejrzenia (podglad.html?film). Gracze, pytanie i rysunki są zmyślone
(()=>{
const I=[['p1','Mocny','#ff4d6d','😎',14],['p2','Natka','#ffd23f','🤪',12],['p3','Piter','#3ddc97','🥴',6],['p4','Kinga','#4cc9f0','🤠',16],['p5','Bartek','#fb923c','🧐',9],['p6','Ola','#c084fc','😜',11],['p7','Ciocia Grażyna','#f472b6','🥳',7],['p8','Janusz','#a3e635','🤓',5],['p9','Wojtek','#38bdf8','😴',8],['p10','Magda','#facc15','😇',10],['p11','Zbyszek','#f87171','🤡',3],['p12','Ewa','#34d399','👽',4]];
const buzia=e=>{const c=document.createElement('canvas');c.width=c.height=260;const x=c.getContext('2d');x.font='220px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(e,130,142);return c.toDataURL('image/png')};
// trzy bazgroły, jak z telefonów gości
const bazgrol=f=>{const c=document.createElement('canvas');c.width=600;c.height=480;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.fillRect(0,0,600,480);x.lineWidth=9;x.lineCap=x.lineJoin='round';const l=(k,...p)=>{x.strokeStyle=k;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a+Math.sin(b)*5,b+Math.cos(a)*5):x.moveTo(a,b));x.stroke()},o=(k,a,b,r,s=1)=>{x.strokeStyle=k;x.beginPath();for(let i=0;i<=26;i++){const t=i/25*Math.PI*2,q=r*(1+Math.sin(i*2.1)*.05);x.lineTo(a+Math.cos(t)*q*s,b+Math.sin(t)*q)}x.stroke()};f(l,o);return c.toDataURL('image/png')};
const RYS=()=>[
 {p:'p3',co:'Rower',img:bazgrol((l,o)=>{o('#1d1d1f',150,330,85);o('#1d1d1f',440,310,58);l('#d4202f',[150,330],[250,200],[400,215],[440,310]);l('#d4202f',[250,200],[290,330],[150,330]);l('#d4202f',[400,215],[380,130],[450,110]);l('#1d1d1f',[210,170],[290,180])})},
 {p:'p6',co:'Krowa',img:bazgrol((l,o)=>{o('#1d1d1f',300,250,95,1.6);o('#1d1d1f',500,170,52);l('#1d1d1f',[190,320],[180,430]);l('#1d1d1f',[250,340],[255,440]);l('#1d1d1f',[350,340],[345,425]);l('#1d1d1f',[420,315],[430,440]);l('#1d1d1f',[470,125],[450,80]);l('#1d1d1f',[530,125],[555,82]);o('#f08bb0',300,365,24);o('#6b4a2a',250,230,30);o('#6b4a2a',350,270,22);l('#1d1d1f',[150,220],[90,170],[100,260])})},
 {p:'p5',co:'Titanic',img:bazgrol((l,o)=>{l('#1d1d1f',[90,270],[150,370],[430,370],[510,250],[90,270]);l('#d4202f',[200,265],[200,170],[245,170],[245,262]);l('#d4202f',[300,262],[300,150],[345,150],[345,258]);l('#1d6fd1',[30,400],[110,380],[190,405],[280,382],[370,406],[460,384],[570,404]);l('#7ac4ea',[490,390],[530,200],[570,300],[590,390])})}];
const D=n=>({pytan:48,pudel:19,pulapek:7,minut:164,seria:{p:'p4',ile:5},wtopa:{p:'p3',pyt:'Ile lat żył najstarszy człowiek świata?',dal:340,ma:122},korona:['p1','p4','p2','p4','p1','p6'].slice(0,n<4?4:6).map(p=>n<4&&p==='p4'?'p3':p),rysunki:RYS(),magnes:{p:'p6',ile:3}});
const C=[['zq-emoji','Emoji film','#f59e0b','🎬'],['wi','Wielcy ludzie','#a855f7','💬'],['ks','Kalambury','#84cc16','✏️']].map(([id,name,color,icon])=>({id,name,color,icon,parent:''}));
window.ZQ_W4=true;document.documentElement.classList.add('w4');
let v=1,g=0,tm=[],P=[],el=null,last=null;const at=(ms,f)=>tm.push(setTimeout(f,ms));
const send=(o,fam)=>window.__pg.state({payload:{g:'k'+g,v:++v,players:P.map(p=>({...p,st:{...p.st}})),used:[],current:'p1',picker:'p2',traps:[],quiz:{style:fam?'family':'zjeb',name:'Mocny Wieczór'},...o,view:{cats:C,avail:C.map((c,i)=>({id:c.id,n:6+i})),q:null,pre:[],quiz:{name:'Mocny Wieczór'}}}});
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const stop=()=>{ZQ_DZ.stop();tm.forEach(clearTimeout);tm=[];el?.remove();el=null};
// co: z = zwiastun, s = skrót; n = ilu graczy; fam = quiz rodzinny; lekki = tryb lekki
const graj=({co,n=6,fam=false,lekki=false})=>{stop();g++;P=I.slice(0,n).map(([id,name,color,,score],i)=>({id,name,color,score,st:{ok:5+i%3,bad:3,self:i%2,row:0,best:i===3?5:2,brow:0,trap:i===5?3:1}}));
  send({phase:'ready'},fam);const o=el=document.createElement('div');document.body.append(o);
  const T=(co==='z'?window.ZQ_ZWI:window.ZQ_SKR)({el:o,P,fam,esc,face:window.__pg.kit.face,sfx:window.__pg.kit.sfx,at,dz:ZQ_DZ,lekki,D:co==='s'?D(n):null});
  // pod spodem czeka już to, co byłoby dalej w grze: po skrócie podium, po zwiastunie ekran startowy
  at(T-500,()=>{if(co==='s')send({phase:'end'},fam)});at(T,()=>o.classList.add('out'));at(T+650,()=>{o.remove();if(el===o)el=null});return T};
const M=[['🎬 Zwiastun filmowy (na początku gry)',[['z',{co:'z'},'Zjebany'],['zf',{co:'z',fam:true},'Rodzinny'],['z12',{co:'z',n:12},'12 osób']]],['📽️ Skrót wieczoru (tuż przed podium)',[['s',{co:'s'},'Zjebany'],['sf',{co:'s',fam:true},'Rodzinny'],['s12',{co:'s',n:12},'12 osób']]]],K0={};M.forEach(([,B])=>B.forEach(([k,o])=>K0[k]=o));
document.body.insertAdjacentHTML('beforeend',`<div id="wyM">${M.map(([t,B])=>`<h1>${t}</h1><div class="g">${B.map(([k,,x])=>`<button type="button" data-k="${k}">${x}</button>`).join('')}</div>`).join('')}</div><div class="wyC" hidden><button type="button" data-m>☰ Menu</button><button type="button" data-p>↻ Jeszcze raz</button></div>`);
const E=document.getElementById('wyM'),K=document.querySelector('.wyC');
// film rusza, gdy muzyka jest już pobrana, a najpóźniej po 6 sekundach
let nrR=0;const rusz=()=>{stop();const k=++nrR,o=K0[last];Promise.race([ZQ_DZ.wczytaj(o.co==='z'?ZQ_DZ.ZW:ZQ_DZ.SK),new Promise(r=>setTimeout(r,6000))]).then(()=>{if(k===nrR&&!K.hidden)graj(o)})};
window.__w15={graj,stop,schowaj(){E.hidden=true;K.hidden=true}};
E.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;document.getElementById('unBtn')?.click();last=b.dataset.k;E.hidden=true;K.hidden=false;ZQ_DZ.wznow();rusz();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})});
K.addEventListener('click',e=>{if(e.target.closest('[data-m]')){stop();E.hidden=false;K.hidden=true}else if(e.target.closest('[data-p]'))rusz()});
ZQ_DZ.wczytaj([...ZQ_DZ.ZW,...ZQ_DZ.SK]);
setTimeout(()=>{I.forEach(x=>window.__pg.pic?.({payload:{name:x[1],img:buzia(x[3])}}));P=I.slice(0,6).map(([id,name,color,,score])=>({id,name,color,score,st:{}}));send({phase:'ready'})},300);
})();
