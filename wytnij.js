// Wycina z piosenki albo teledysku same potrzebne kawałki, w przeglądarce, bez ponownego kodowania (szybko i bez straty jakości).
// ZQ_TNIJ(plik,[[od,do],…]) → {blob, video, czas:t=>nowa sekunda, dl}. Kawałki lecą w pliku jeden po drugim.
// Plikiem może być też źródło {getSize,read} (TV czyta tak z internetu same potrzebne bajty). bezObrazu: sam dźwięk.
// Obraz da się uciąć tylko na pełnej klatce, więc kawałek zaczyna się odrobinę wcześniej; czas() to uwzględnia.
self.ZQ_TNIJ=(()=>{
let M=null;const lib=()=>M||(M=import('./vendor/mediabunny/mediabunny.min.mjs').catch(e=>{M=null;throw e}));
// kawałki, które prawie się stykają, zostają jednym
const scal=(K,dl)=>{const L=K.map(([a,b])=>[Math.max(0,a),Math.min(dl,b)]).filter(([a,b])=>b>a+.05);if(L.length<2)return L;const [x,y]=L;return Math.max(x[0],y[0])-Math.min(x[1],y[1])<6?[[Math.min(x[0],y[0]),Math.max(x[1],y[1])]]:L};
const otworz=async f=>{const m=await lib(),I=new m.Input({source:f.read?new m.CustomSource(f):new m.BlobSource(f),formats:m.ALL_FORMATS});return{m,I,v:await I.getPrimaryVideoTrack(),a:await I.getPrimaryAudioTrack(),dl:await I.computeDuration()}};
async function tnij(f,K,krok=()=>{},bezObrazu=false,spr=()=>{}){
  const O_=await otworz(f),{m,I,a,dl}=O_,v=bezObrazu?null:O_.v;if(!a)throw new Error('Ten plik nie ma dźwięku');
  spr(dl);const L=scal(K,dl);if(!L.length)throw new Error('Pusty kawałek');
  const mp3=!O_.v&&a.codec==='mp3',T=new m.BufferTarget(),O=new m.Output({format:mp3?new m.Mp3OutputFormat():new m.Mp4OutputFormat({fastStart:'in-memory'}),target:T});
  const vs=v&&new m.EncodedVideoPacketSource(v.codec),as=new m.EncodedAudioPacketSource(a.codec);
  if(vs)O.addVideoTrack(vs,{rotation:v.rotation});O.addAudioTrack(as);await O.start();
  const vc=v&&await v.getDecoderConfig(),ac=await a.getDecoderConfig(),vk=v&&new m.EncodedPacketSink(v),ak=new m.EncodedPacketSink(a),mapa=[];
  let baza=0,nv=0,na=0;
  for(const [i,[od,do_]] of L.entries()){
    const k=v?await vk.getKeyPacket(od,{verifyKeyPackets:true})||await vk.getFirstPacket():null,s=k?Math.max(0,k.timestamp):Math.max(0,od-(mp3?.3:.05));let kon=s;
    if(v){for(let p=k;p;p=await vk.getNextPacket(p)){if(p.timestamp>=do_)break;if(p.timestamp<s-1e-6)continue;await vs.add(p.clone({timestamp:p.timestamp-s+baza,sequenceNumber:nv}),nv?undefined:{decoderConfig:vc});nv++;kon=Math.max(kon,p.timestamp+p.duration)}krok((i+.6)/L.length)}
    const stop=v?Math.min(do_,kon):do_;let ka=s;
    for(let p=await ak.getPacket(s)||await ak.getFirstPacket();p;p=await ak.getNextPacket(p)){if(p.timestamp<s-1e-3)continue;if(p.timestamp>=stop)break;await as.add(p.clone({timestamp:p.timestamp-s+baza,sequenceNumber:na}),na?undefined:{decoderConfig:ac});na++;ka=Math.max(ka,p.timestamp+p.duration)}
    kon=Math.max(kon,ka);mapa.push([od,do_,s,baza]);baza+=kon-s;krok((i+1)/L.length)}
  await O.finalize();I.dispose?.();
  const typ=v?'video/mp4':mp3?'audio/mpeg':'audio/mp4',blob=new File([T.buffer],'piosenka.'+(v?'mp4':mp3?'mp3':'m4a'),{type:typ});
  return{blob,video:!!v,dl:baza,czas:t=>{const x=mapa.find(([a,b])=>t>=a-.01&&t<=b+.01)||mapa[0];return Math.round((t-x[2]+x[3])*100)/100}}}
tnij.opis=async f=>{const {I,v,a,dl}=await otworz(f);const o={dl,video:v?.codec||null,audio:a?.codec||null,w:v?.displayWidth,h:v?.displayHeight};I.dispose?.();return o};
return tnij})();
