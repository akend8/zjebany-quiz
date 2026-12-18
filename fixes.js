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
})();
