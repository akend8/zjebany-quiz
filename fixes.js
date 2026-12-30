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
// V1.149: nowe opisy wybrane przez Adriana z raportu (numery 30–46)
const KEY2='zq-fix-desc-2';
const FIX2=[
 {id:'3k4tyaohoxjcbjor3u8e',f:'desc',old:'Herby klubów piłkarskich sprzed lat. Zgadnij, jaka to drużyna! Po odpowiedzi stary herb zamieni się w obecny.',v:'Herb z czasów, gdy Twój stary miał jeszcze włosy. Powiedz, co to za klub.'},
 {id:'xkhnvzhxn1sdd74fqjyf',f:'desc',old:'',v:'Cztery mordy sklejone w jedną. Wygląda jak Ty w niedzielę rano. Zgadnij, kto tam siedzi.\n4 twarze = 3 pkt · 3 twarze = 2 pkt · 2 twarze = 1 pkt'},
 {id:'ju63bfc225',f:'famDesc',old:'',v:'Cztery znane twarze wymieszane jak sałatka jarzynowa. Zgadnij, kogo tu wrzuciliśmy.\n4 twarze = 3 pkt · 3 twarze = 2 pkt · 2 twarze = 1 pkt'},
 {id:'m73gv06y2dul7c5kh5i9',f:'desc',old:'',v:'Zdjęcie z tak bliska, że chuja widać. Im szybciej zgadniesz, tym więcej punktów.\nNajwiększe zbliżenie = 3 pkt · Po oddaleniu = 2 pkt · Drugie oddalenie = 1 pkt'},
 {id:'m73gv06y2dul7c5kh5i9',f:'famDesc',old:'',v:'Zdjęcie z tak bliska, że nawet okulary babci nie pomogą. Im szybciej zgadniesz, tym więcej punktów.\nNajwiększe zbliżenie = 3 pkt · Po oddaleniu = 2 pkt · Drugie oddalenie = 1 pkt'},
 {id:'zq-emoji',f:'desc',old:'Film zapisany samymi emoji. Zgadnij tytuł!',v:'Film opowiedziany samymi emoji, jak SMS od pijanej byłej. Podaj tytuł.'},
 {id:'zq-emoji',f:'famDesc',old:'',v:'Cały film zapisany samymi emoji, jak wiadomość od cioci. Podaj tytuł.'},
 {id:'zq-filmimg',f:'desc',old:'Na obrazku jest scena, która nawiązuje do znanego filmu. Zgadnij, jaki to film! 2 punkty.',v:'Jedna scena, zero podpowiedzi. Oglądałeś, tylko byłeś wtedy najebany. Co to za film?'},
 {id:'zq-filmimg',f:'famDesc',old:'',v:'Na obrazku jest scena, która nawiązuje do znanego filmu. Zgadnij, jaki to film! 2 punkty.'},
 {id:'zq-mus-1s',f:'desc',old:'Leci fragment piosenki. 1 sekunda = 3 pkt, 3 sekundy = 2 pkt, 5 sekund = 1 pkt. Zgadnij tytuł albo wykonawcę, zanim zrobi się za łatwo.',v:'Leci kawałek piosenki, krótki jak Twój ostatni związek. Podaj tytuł i wykonawcę.\n1 sekunda = 3 pkt · 3 sekundy = 2 pkt · 5 sekund = 1 pkt'},
 {id:'zq-mus-1s',f:'famDesc',old:'',v:'Leci kawałek piosenki, krótki jak drzemka przed obiadem. Podaj tytuł i wykonawcę.\n1 sekunda = 3 pkt · 3 sekundy = 2 pkt · 5 sekund = 1 pkt'},
 {id:'zq-mus-rev',f:'desc',old:'Piosenka puszczona od tyłu. Brzmi jak opętanie, ale to hit. 3 s = 3 pkt, 5 s = 2 pkt, 10 s = 1 pkt.',v:'Piosenka puszczona od dupy strony. Brzmi jak egzorcyzmy, a to hit. Podaj tytuł albo wykonawcę.\n3 sekundy = 3 pkt · 5 sekund = 2 pkt · 10 sekund = 1 pkt'},
 {id:'zq-mus-rev',f:'famDesc',old:'Piosenka puszczona od tyłu. Zgadnij tytuł albo wykonawcę. 3 s = 3 pkt, 5 s = 2 pkt, 10 s = 1 pkt.',v:'Piosenka puszczona od tyłu. Brzmi jak odkurzacz, a to wielki hit. Podaj tytuł albo wykonawcę.\n3 sekundy = 3 pkt · 5 sekund = 2 pkt · 10 sekund = 1 pkt'},
 {id:'zq-mus-lyr',f:'desc',old:'Na ekranie fragment tekstu znanej piosenki. Bez podpowiedzi 3 pkt. Podpowiedź 1: sekunda utworu (−1 pkt). Podpowiedź 2: słowna wskazówka (−1 pkt).',v:'Czytam tekst jak ostatni pijak, a Ty mówisz, co to za piosenka. Każda podpowiedź kosztuje punkt.\nBez podpowiedzi = 3 pkt · 1 podpowiedź = 2 pkt · 2 podpowiedzi = 1 pkt'},
 {id:'zq-mus-lyr',f:'famDesc',old:'',v:'Czytam piosenkę jak wiersz na akademii. Powiedz, co to za utwór. Każda podpowiedź kosztuje punkt.\nBez podpowiedzi = 3 pkt · 1 podpowiedź = 2 pkt · 2 podpowiedzi = 1 pkt'},
 {id:'zq-duel',f:'desc',old:'',v:'Wybierasz ofiarę i na zmianę wymieniacie rzeczy z tematu. 10 sekund na odpowiedź. Kto się zatnie, ten frajer.'},
 {id:'zq-duel',f:'famDesc',old:'',v:'Wybierasz rywala, może być nawet teściowa. Na zmianę wymieniacie rzeczy z tematu. 10 sekund na odpowiedź.'},
 {id:'zq-bomb',f:'desc',old:'',v:'Podajecie sobie przedmiot i każdy rzuca hasło z tematu. Bomba pierdolnie, kiedy zechce. Kto ją trzyma, kręci kołem kary.'},
 {id:'zq-bomb',f:'famDesc',old:'',v:'Podajecie sobie przedmiot i każdy rzuca hasło z tematu. Bomba wybucha, kiedy zechce. Kto ją trzyma, kręci kołem kary.'},
 {id:'zq-draw',f:'desc',old:'',v:'Rysujesz palcem na telefonie, a wszyscy widzą to na TV. Tak, kutasa też rozpoznają. Macie 60 sekund.\nZgadujący = 2 pkt · Rysujący = 1 pkt'},
 {id:'zq-draw',f:'famDesc',old:'',v:'Rysujesz palcem na telefonie, a rodzina zgaduje, czy to koń, czy wujek. Macie 60 sekund.\nZgadujący = 2 pkt · Rysujący = 1 pkt'},
 {id:'zq-vote',f:'desc',old:'Zeskanujcie kod QR z TV i zagłosujcie telefonami. Kogo ekipa wybierze, ten kręci kołem kary. Punktów tu nie ma, jest tylko wstyd.',v:'Głosujecie telefonami, szczerze i bez litości. Kogo wybierzecie, ten kręci kołem kary. Punktów nie ma, jest tylko wstyd.'},
 {id:'zq-vote',f:'famDesc',old:'Zeskanujcie kod QR z TV i zagłosujcie telefonami. Kogo wybierzecie, ten kręci kołem kary. Punktów tu nie ma, jest tylko zabawa.',v:'Głosujecie telefonami, kto najbardziej pasuje. Kogo wybierzecie, ten kręci kołem kary. Obrażać się nie wolno.'},
 {id:'zq-num',f:'desc',old:'Zeskanujcie kod QR z TV i wpiszcie swoją liczbę na telefonie. Kto będzie najbliżej, zgarnia punkty. Strzelać wolno, mądrzyć się nie.',v:'Nikt tego, kurwa, nie wie, więc strzelaj. Wpisz liczbę na telefonie. Kto najbliżej, bierze punkty.'},
 {id:'zq-num',f:'famDesc',old:'',v:'Nikt tego nie wie, nawet ojciec, który wie wszystko. Wpisz liczbę na telefonie. Kto najbliżej, bierze punkty.'},
 {id:'zq-map',f:'desc',old:'Zeskanujcie kod QR z TV i postawcie pinezkę na mapie Polski. Kto będzie najbliżej, zgarnia punkty. Kto wskaże Bałtyk w Tatrach, wiadomo.',v:'Postaw pinezkę na mapie Polski. Miałeś to na geografii, ale byłeś na wagarach. Kto najbliżej, bierze punkty.'},
 {id:'zq-map',f:'famDesc',old:'',v:'Postaw pinezkę na mapie Polski. Bez nawigacji i bez pytania taty. Kto najbliżej, bierze punkty.'},
];
// V1.189: w Polu minowym mina zabiera punkty (życzenie Adriana)
const KEY3='zq-fix-desc-3';
const FIX3=[
 {id:'zq-pol',f:'desc',old:'Dziewięć pól, a trzy to miny. Odkrywasz po jednym i zbierasz punkty. Możesz przestać albo iść dalej, aż pierdolnie.\n1 pkt za dobre pole · Mina zabiera punkty z tej rundy',v:'Dziewięć pól, a trzy to miny. Odkrywasz po jednym i zbierasz punkty. Możesz przestać albo iść dalej, aż pierdolnie.\n1 pkt za dobre pole · Mina zabiera tyle, o ile grasz'},
 {id:'zq-pol',f:'famDesc',old:'Dziewięć pól, a trzy to miny. Odkrywasz po jednym i zbierasz punkty. Możesz przestać, kiedy chcesz.\n1 pkt za dobre pole · Mina zabiera punkty z tej rundy',v:'Dziewięć pól, a trzy to miny. Odkrywasz po jednym i zbierasz punkty. Możesz przestać, kiedy chcesz.\n1 pkt za dobre pole · Mina zabiera tyle, o ile grasz'},
];
let done=false;
function run(){const L=[...(localStorage.getItem(KEY)?[]:FIX),...(localStorage.getItem(KEY2)?[]:FIX2),...(localStorage.getItem(KEY3)?[]:FIX3)];if(done||!L.length||!window.ZQ?.db)return;done=true;
  const un=ZQ.db.collection('categories').onSnapshot(async s=>{if(s.metadata?.fromCache)return;if(!s.docs.length){done=false;return}try{un&&un()}catch{}
    const by={};s.docs.forEach(d=>by[d.id]=d.data());const ch={};
    for(const x of L){const c=ch[x.id]||by[x.id];if(!c||(c[x.f]||'').trim()!==x.old)continue;(ch[x.id]=ch[x.id]||{...c})[x.f]=x.v}
    try{for(const id in ch)await ZQ.db.doc('categories/'+id).set(ch[id]);localStorage.setItem(KEY,'1');localStorage.setItem(KEY2,'1');localStorage.setItem(KEY3,'1');if(Object.keys(ch).length)console.log('Poprawione opisy:',Object.keys(ch))}catch(e){console.error(e);done=false}
  },e=>{console.error(e);done=false});}
window.ZQfix=run;
// Do V1.146 edytor na komputerze liczył punkt zbliżenia od całej ramki 388×260, razem z czarnymi pasami po bokach zdjęcia.
// Takie punkty przeliczamy raz na punkt na samym zdjęciu; v:2 = już dobrze.
const W=388,H=260,busy=new Set();
const old=z=>z&&!z.v&&!(z.x===.5&&z.y===.5)&&Math.abs(z.x*W*5-Math.round(z.x*W*5))<.01;
const size=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok([i.naturalWidth,i.naturalHeight]);i.onerror=no;i.src=src});
window.ZQfixPoint=(z,iw,ih)=>{const w=Math.min(W,H*iw/ih);return{x:Math.min(1,Math.max(0,(z.x*W-(W-w)/2)/w)),y:z.y,v:2}};
// V1.199: literówka w odpowiedzi, poprawiamy tylko wtedy, gdy nikt jej jeszcze nie ruszył
let litD=false;const LIT=[['lh6fbe3c39t0dveu9k32','persolany','personalny']];
window.ZQfixLit=async list=>{if(litD||!list?.length)return;
  for(const [id,a,b] of LIT){const q=list.find(x=>x.id===id);if(!q)continue;litD=true;if(!String(q.answer||'').includes(a))continue;const {id:_,...d}=q;try{await ZQ.db.doc('questions/'+id).set({...d,answer:d.answer.replace(a,b)})}catch(e){console.error(e);litD=false}}};
window.ZQfixZoom=async list=>{
  await window.ZQfixPts(list);window.ZQfixLit(list);
  for(const {id,...d} of list||[]){if(!d.imageId||!old(d.zoom)||busy.has(id))continue;busy.add(id);
    try{const [iw,ih]=await size(ZQ.imgUrl(d.imageId));await ZQ.db.doc('questions/'+id).set({...d,zoom:window.ZQfixPoint(d.zoom,iw,ih)});console.log('Poprawiony punkt zbliżenia:',d.answer||id)}catch(e){console.error(e);busy.delete(id)}}
};
// V1.181: gdy podkategorie Pojedynku i Licytacji zniknęły, a edytor nie widział wszystkich pytań (limit 1000), część pytań
// została w skasowanej podkategorii. Takie pytania przechodzą do kategorii głównej.
// V1.201: Telepatia ma 5 słów. Opis zapisany w bazie mówi jeszcze o trzech, więc poprawiamy go przy wczytaniu.
// V1.203: za trafienie w punkt jest 3 pkt, więc dopisujemy to do zasad trzech kategorii. Własnych opisów to nie rusza.
const EX={num:'Co do sztuki',map:'Do 10 km od celu',stoper:'Do 0,1 s od celu'};
window.ZQfixCat=c=>{const k=Object.keys(EX).find(k=>c[k]);if(!c.tele&&!k)return c;
  const f=c.tele?x=>x.replace(/\b(3|trzy) słowa/g,'5 słów'):x=>x.replace(/\s*(Kto najbliżej, bierze punkty\.|Najbliżej = 2 pkt)\s*$/,'\nNajbliżej = 2 pkt · '+EX[k]+' = 3 pkt'),g=x=>typeof x==='string'?f(x):x;
  return{...c,desc:g(c.desc),famDesc:g(c.famDesc),def:g(c.def)}};
// V1.206: poprawione treści pytań „Podaj mi…” (narzedzia/poprawki.js). Tylko gdy całe pytanie jest jeszcze takie jak w paczce, więc zmian Adriana to nie rusza.
window.ZQfixPod=q=>{const P=q&&window.ZQ_POPR?.[q.id];if(!P)return q;const j=JSON.stringify,K=Object.keys(P);return K.every(k=>j(q[k])===j(P[k][0]))?{...q,...Object.fromEntries(K.map(k=>[k,P[k][1]]))}:q};
// V1.203: równe punkty w kategorii (życzenie Adriana). Raz, jednym zapisem razem ze znacznikiem w bazie, żeby późniejsze zmiany z edytora zostały.
const PTS={wielcyludzie01:[1,2],'zq-stare':[1,2],'zq-gwiazdka':[1,2],'zq-prawda':[1,2],'zq-auc':[2,3]},KEYP='zq-fix-pts-1';let ptsD=false;
window.ZQfixPts=async list=>{if(ptsD||!list?.length||localStorage.getItem(KEYP))return;ptsD=true;
  try{if(!(await ZQ.db.doc('settings/fixpts1').get()).exists){
      const L=list.filter(q=>PTS[q.cat]&&(+q.points||1)===PTS[q.cat][0]);
      await ZQ.db.many([...L.map(({id,...d})=>({coll:'questions',id,data:{...d,points:PTS[d.cat][1]}})),{coll:'settings',id:'fixpts1',data:{at:Date.now(),n:L.length}}]);console.log('Wyrównane punkty:',L.length)}
    localStorage.setItem(KEYP,'1')}catch(e){console.error(e);ptsD=false}};
window.ZQfixSub=async(list,cats)=>{
  const has=id=>cats.some(c=>c.id===id),lost=(list||[]).filter(q=>{const p=/^(zq-duel|zq-auc)-/.exec(q.cat||'')?.[1];return p&&!has(q.cat)&&has(p)});
  for(let i=0;i<lost.length;i+=8)await Promise.all(lost.slice(i,i+8).map(async({id,...d})=>{try{await ZQ.db.doc('questions/'+id).set({...d,cat:/^zq-(duel|auc)/.exec(d.cat)[0]})}catch(e){console.error(e)}}));
};
})();
