// Śmieszne ludziki z głową z selfie (V1.041)
(function(){
const SK='#f2c29b',K='#111';
const LN=(d,c,w)=>`<path d="${d}" fill="none" stroke="${K}" stroke-width="${w+4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const SH=(d,c)=>`<path d="${d}" fill="${c}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`;
const EL=(cx,cy,rx,ry,c)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${K}" stroke-width="2.5"/>`;
const ARMS=(l,r,c,w,extra='')=>`<g class="aL">${LN(l,c,w)}</g><g class="aR">${LN(r,c,w)}${extra}</g>`;
const B=[
 {n:'sumo',svg:LN('M38 110 L35 132',SK,13)+LN('M62 110 L65 132',SK,13)+ARMS('M25 70 Q8 84 15 100','M75 70 Q92 84 85 100',SK,11)+EL(50,86,32,30,SK)+'<circle cx="50" cy="88" r="1.8" fill="#111"/>'+SH('M19 98 Q50 110 81 98 L80 110 Q50 124 20 110Z','#1e3a8a')+SH('M44 112 L56 112 L55 128 L45 128Z','#1e3a8a')},
 {n:'balet',svg:LN('M45 106 L43 131',SK,5)+LN('M55 106 L57 131',SK,5)+EL(42,133,5,3,'#f472b6')+EL(58,133,5,3,'#f472b6')+ARMS('M41 60 Q24 68 16 54','M59 60 Q76 68 84 54',SK,5)+SH('M39 52 L61 52 L59 96 L41 96Z','#f9a8d4')+SH('M20 98 L28 88 L36 96 L44 87 L50 95 L56 87 L64 96 L72 88 L80 98 Q50 112 20 98Z','#fbcfe8')},
 {n:'pakier',svg:LN('M42 110 L39 133',SK,12)+LN('M58 110 L61 133',SK,12)+ARMS('M29 60 L11 72 L15 47','M71 60 L89 72 L85 47',SK,11,'')+EL(13,64,6,7,SK)+EL(87,64,6,7,SK)+SH('M25 55 Q50 48 75 55 L64 100 L36 100Z',SK)+'<path d="M38 66 Q44 72 50 66 Q56 72 62 66 M44 82 L56 82 M44 90 L56 90" fill="none" stroke="#111" stroke-width="1.8"/>'+SH('M36 98 L64 98 L62 110 L50 115 L38 110Z','#dc2626')},
 {n:'bobas',svg:LN('M40 106 L37 124',SK,13)+LN('M60 106 L63 124',SK,13)+ARMS('M30 70 Q16 78 19 92','M70 70 Q84 78 81 92',SK,10)+EL(50,82,25,27,SK)+SH('M25 90 Q50 85 75 90 L71 110 Q50 122 29 110Z','#ffffff')+'<circle cx="50" cy="97" r="3" fill="#f472b6" stroke="#111" stroke-width="1.5"/>'},
 {n:'super',svg:SH('M33 54 L67 54 L86 130 L14 130Z','#dc2626')+LN('M43 104 L41 130',  '#2563eb',10)+LN('M57 104 L59 130','#2563eb',10)+EL(40,132,7,4,'#dc2626')+EL(60,132,7,4,'#dc2626')+ARMS('M36 60 Q22 72 36 86','M64 60 Q78 72 64 86','#2563eb',9)+SH('M34 52 L66 52 L64 102 L36 102Z','#2563eb')+SH('M41 64 L59 64 L55 78 L50 82 L45 78Z','#facc15')+'<text x="50" y="76" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="12" fill="#dc2626">Z</text>'+SH('M36 92 L64 92 L64 104 L36 104Z','#dc2626')},
 {n:'baba',svg:LN('M40 120 L40 133',SK,9)+LN('M60 120 L60 133',SK,9)+ARMS('M31 62 Q14 80 23 97','M69 62 Q86 80 77 97',SK,11)+SH('M30 52 Q50 48 70 52 Q97 94 85 124 L15 124 Q3 94 30 52Z','#a855f7')+'<g fill="#fde047" stroke="#111" stroke-width="1"><circle cx="30" cy="80" r="3"/><circle cx="70" cy="96" r="3"/><circle cx="24" cy="108" r="3"/><circle cx="76" cy="114" r="3"/><circle cx="64" cy="70" r="3"/></g>'+SH('M38 74 L62 74 L66 118 L34 118Z','#ffffff'),x:'<i class="curl"><b></b><b></b><b></b></i>',head:true},
 {n:'kibic',svg:LN('M43 106 L41 132','#1d4ed8',10)+LN('M57 106 L59 132','#1d4ed8',10)+ARMS('M34 60 Q20 74 26 90','M66 60 Q84 66 86 50',SK,8)+SH('M32 52 L68 52 L66 108 L34 108Z','#ffffff')+'<rect x="33" y="72" width="33" height="9" style="fill:var(--c)" stroke="#111" stroke-width="1.5"/>'+SH('M36 52 L46 52 L66 92 L58 96Z','#dc2626'),x:'<i class="beer">🍺</i>'},
 {n:'dres',svg:LN('M43 104 L40 132','#1f2937',11)+'<path d="M46 106 L44 130 M60 106 L62 130" stroke="#fff" stroke-width="1.6"/>'+LN('M57 104 L60 132','#1f2937',11)+ARMS('M34 60 Q20 76 28 92','M66 60 Q80 76 72 92','#1f2937',9)+SH('M32 52 L68 52 L66 106 L34 106Z','#374151')+'<path d="M50 52 L50 106" stroke="#d1d5db" stroke-width="1.5"/><path d="M36 58 L36 100 M39 58 L39 100 M42 58 L42 100" stroke="#fff" stroke-width="1.4"/>'}
];
window.ZQ_BODIES=B.length;
// h = wysokość ludzika, cls = animacja, extra = dodatki (korona, puchar...), body = wymuszone ciało
window.DUDE=function(p,cls,extra,body,avFn){
  if(!p)return'';const n=B.length;let b=Number.isInteger(body)?body:Number.isInteger(p.body)?p.body:[...String(p.id||p.name)].reduce((a,c)=>a+c.charCodeAt(0),0)%n;const D=B[b%n];
  return `<span class="dude b-${D.n} ${cls||''}" style="--c:${p.color||'#ff2a3a'}"><span class="dIn"><svg viewBox="0 0 100 140">${D.svg}</svg>${D.x&&!D.head?D.x:''}<span class="dHead">${avFn(p,'dh')}${D.x&&D.head?D.x:''}</span>${extra||''}</span></span>`;
};
})();
