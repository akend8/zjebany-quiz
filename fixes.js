/* Jednorazowe poprawki opisów kategorii z dawnych importów. Zmienia tylko pola, których nikt nie ruszał. */
(function(){
const KEY='zq-fix-desc-1';
const FIX=[
 {id:'zq-mus-rev',f:'desc',old:'Piosenka puszczona od tyłu. Brzmi jak opętanie, ale to hit. 1 s = 3 pkt, 3 s = 2 pkt, 5 s = 1 pkt.',v:'Piosenka puszczona od tyłu. Brzmi jak opętanie, ale to hit. 3 s = 3 pkt, 5 s = 2 pkt, 10 s = 1 pkt.'},
 {id:'zq-mus-rev',f:'famName',old:'',v:'Piosenki od tyłu'},
 {id:'zq-mus-rev',f:'famDesc',old:'',v:'Piosenka puszczona od tyłu. Zgadnij tytuł albo wykonawcę. 3 s = 3 pkt, 5 s = 2 pkt, 10 s = 1 pkt.'},
 {id:'zq-mus-lyr',f:'famName',old:'',v:'Karaoke'},
 {id:'zq-num',f:'desc',old:'Każdy mówi na głos swoją liczbę. Kto będzie najbliżej, zgarnia punkty. Strzelać wolno, mądrzyć się nie.',v:'Zeskanujcie kod QR z TV i wpiszcie swoją liczbę na telefonie. Kto będzie najbliżej, zgarnia punkty. Strzelać wolno, mądrzyć się nie.'},
 {id:'zq-map',f:'famName',old:'',v:'Gdzie to jest?'},
 {id:'zq-vote',f:'famDesc',old:'',v:'Zeskanujcie kod QR z TV i zagłosujcie telefonami. Kogo wybierzecie, ten kręci kołem kary. Punktów tu nie ma, jest tylko zabawa.'},
];
let done=false;
function run(){if(done||localStorage.getItem(KEY)||!window.ZQ?.db)return;done=true;
  const un=ZQ.db.collection('categories').onSnapshot(async s=>{if(s.metadata?.fromCache)return;if(!s.docs.length){done=false;return}try{un&&un()}catch{}
    const by={};s.docs.forEach(d=>by[d.id]=d.data());const ch={};
    for(const x of FIX){const c=by[x.id];if(!c)continue;if((c[x.f]||'')!==x.old)continue;(ch[x.id]=ch[x.id]||{...c})[x.f]=x.v}
    try{for(const id in ch)await ZQ.db.doc('categories/'+id).set(ch[id]);localStorage.setItem(KEY,'1');if(Object.keys(ch).length)console.log('Poprawione opisy:',Object.keys(ch))}catch(e){console.error(e);done=false}
  },e=>{console.error(e);done=false});}
window.ZQfix=run;
// Do V1.146 edytor na komputerze liczył punkt zbliżenia od całej ramki 388×260, razem z czarnymi pasami po bokach zdjęcia.
// Takie punkty przeliczamy raz na punkt na samym zdjęciu; v:2 = już dobrze.
const W=388,H=260,busy=new Set();
const old=z=>z&&!z.v&&!(z.x===.5&&z.y===.5)&&Math.abs(z.x*W*5-Math.round(z.x*W*5))<.01;
const size=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok([i.naturalWidth,i.naturalHeight]);i.onerror=no;i.src=src});
window.ZQfixPoint=(z,iw,ih)=>{const w=Math.min(W,H*iw/ih);return{x:Math.min(1,Math.max(0,(z.x*W-(W-w)/2)/w)),y:z.y,v:2}};
window.ZQfixZoom=async list=>{
  for(const {id,...d} of list||[]){if(!d.imageId||!old(d.zoom)||busy.has(id))continue;busy.add(id);
    try{const [iw,ih]=await size(ZQ.imgUrl(d.imageId));await ZQ.db.doc('questions/'+id).set({...d,zoom:window.ZQfixPoint(d.zoom,iw,ih)});console.log('Poprawiony punkt zbliżenia:',d.answer||id)}catch(e){console.error(e);busy.delete(id)}}
};
})();
