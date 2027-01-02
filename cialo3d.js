// Ciało w 3D dla gry „Gdzie to masz?”: czyste WebGL, bez bibliotek. Używają go telefon gracza i TV.
// Układ: metry, y w górę, przód postaci patrzy na +z, lewa strona ciała to +x. Pliki .c3 leżą w cialo/3d/.
(()=>{
const MIN=[-.4,-.05,-.4],SK=1.85,BAZA='cialo/3d/';
const VS=`precision highp float;attribute vec4 p;attribute vec3 n;attribute vec2 u;attribute vec3 k;uniform mat4 M;uniform mat3 R;uniform vec3 o;uniform float s,gr,ur;varying vec3 N,P;varying vec2 U;varying vec3 K;varying float A;
void main(){vec3 q=o+p.xyz*s+n*gr;A=p.w;U=u*ur;K=k;N=R*n;P=q;gl_Position=M*vec4(q,1.);}`;
// światło: ciepłe z lewej z góry, chłodne odbicie z prawej, jasna krawędź; skóra dostaje czerwony półcień
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 N,P;varying vec2 U;varying vec3 K;varying float A;uniform sampler2D t;uniform vec4 c;uniform vec4 w;uniform vec4 z;
void main(){vec4 b=w.x>.5?texture2D(t,U):vec4(1.);if(b.a<w.w)discard;vec3 B=b.rgb;if(z.z>.5){float y=P.y,m=.0006;vec3 zl=vec3(.84,.61,.19),cz=vec3(.44,.08,.15);B=mix(B,zl,smoothstep(.9565-m,.9565+m,y));B=mix(B,cz,smoothstep(.0016+m,.0016-m,abs(y-.9625))+smoothstep(.0016+m,.0016-m,abs(y-.9795)));B=mix(B,zl*.93,smoothstep(.768+m,.768-m,y));B=mix(B,vec3(.27,.04,.09),smoothstep(.0014+m,.0014-m,abs(y-.7695)));}vec3 d=B*c.rgb*K;d*=d;vec3 n=normalize(gl_FrontFacing?N:-N);
float a=A*A*.55+A*.45,l=dot(n,vec3(-.42,.5,.757)),h=n.y*.5+.5;
vec3 L=mix(vec3(max(l,0.)),vec3(smoothstep(-.35,1.,l)*1.02,smoothstep(-.16,1.,l),smoothstep(-.1,1.,l)*.97),w.y);
vec3 e=L*vec3(.98,.9,.8)*(.3+.7*a)+mix(vec3(.17,.10,.10),vec3(.27,.26,.30),h)*a+vec3(.62,.40,.24)*max(dot(n,vec3(.9,.1,.1)),0.)*.42*a;
float f=1.-max(n.z,0.),r=f*f*f;float sp=pow(max(dot(n,normalize(vec3(-.42,.5,1.757))),0.),w.z);
vec3 q=d*e+vec3(1.,.9,.78)*(sp*z.x*a)+vec3(1.,.72,.45)*(r*z.y*(.3+.7*a));q=mix(q,q*q*(3.-2.*q),.18);float al=c.a*(z.w>.5?.22+.95*pow(1.-max(n.z,0.),1.4):1.);al=min(al,1.);gl_FragColor=vec4(sqrt(clamp(q,0.,1.))*al,al);}`;
const pob={};const plik=n=>pob[n]||(pob[n]=fetch(n).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()}).catch(e=>{delete pob[n];throw e}));
const obr=n=>pob[n]||(pob[n]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>(i.decode?i.decode():Promise.resolve()).then(()=>ok(i),()=>ok(i));i.onerror=()=>{delete pob[n];no(Error(n))};i.src=n}));
// tekstura jako gotowa bitmapa: rozpakowuje się poza głównym wątkiem (zwykły obrazek karta rozpakowałaby dopiero przy wysyłaniu i TV by na chwilę stanął); telefony zostają przy zwykłym obrazku
const bit=n=>!window.ZQ_TV?obr(n):fetch(n).then(r=>{if(!r.ok)throw Error(n);return r.blob()}).then(b=>createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'})).catch(()=>obr(n));
function rozpakuj(b){const v=new DataView(b),L=v.getUint32(4,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,L)));let o=8+L;h.p=new Uint16Array(b,o,h.n*4);o+=h.n*8;h.nr=new Int8Array(b,o,h.n*4);o+=h.n*4;if(h.uv){h.u=new Uint16Array(b,o,h.n*2);o+=h.n*4}if(h.kol){h.k=new Uint8Array(b,o,h.n*4);o+=h.n*4}h.i=h.n<65536?new Uint16Array(b,o,h.t*3):new Uint32Array(b,o,h.t*3);return h}
// sam rzut: wystarcza do pinezek na nieruchomych obrazkach, gdy TV nie ma 3D
class Rzut{
  constructor(){this.kat=0;this.poch=0;this.zoom=1;this.fok=[0,.865,0];this.H=1.86;this.w=this.h=0}
  // rzut równoległy: ile metrów ma wysokość okna
  macierz(){const a=this.kat,b=this.poch,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);const R=[ca,sa*sb,-sa*cb,0,cb,sb,sa,-ca*sb,ca*cb];this.R=R;const mh=this.H/this.zoom,mw=mh*this.w/this.h,x=2/mw,y=2/mh,z=-1/2.2;
    // środek okna patrzy na punkt fok
    const f=this.fok,T=[0,1,2].map(i=>-(R[i]*f[0]+R[3+i]*f[1]+R[6+i]*f[2]));this.T=T;return[R[0]*x,R[1]*y,R[2]*z,0,R[3]*x,R[4]*y,R[5]*z,0,R[6]*x,R[7]*y,R[8]*z,0,T[0]*x,T[1]*y,T[2]*z,1]}
  // punkt 3D -> piksele okna i głębokość (większa = bliżej)
  rzut(p){const R=this.R,T=this.T,k=this.h/(this.H/this.zoom);const q=i=>R[i]*p[0]+R[3+i]*p[1]+R[6+i]*p[2]+T[i];return[this.w/2+q(0)*k,this.h/2-q(1)*k,q(2)]}
  patrz(a){this.kat=-a*Math.PI/180}
  skad(){const [x,y,z]=this.oko(),g=180/Math.PI;return[Math.round((Math.atan2(x,z)*g+360)%360),Math.round(Math.asin(Math.max(-1,Math.min(1,y)))*g)]}
  // kierunek, z którego patrzymy (od ciała do oka), w układzie ciała
  oko(){const R=this.R;return[R[2],R[5],R[8]]}
}
class Scena extends Rzut{
  constructor(cv,{dpr=2}={}){super();this.cv=cv;this.maxDpr=dpr;const g=this.g=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!g)throw Error('webgl');
    this.u32=!!g.getExtension('OES_element_index_uint');this.vao=g.getExtension('OES_vertex_array_object');this.obj={};cv.addEventListener('webglcontextlost',e=>{e.preventDefault();this.zgub=true});cv.addEventListener('webglcontextrestored',()=>{this.zgub=false;this.start();const O=this.obj;this.obj={};for(const k in O)if(O[k].src)this.dodaj(k,...O[k].src)});this.start()}
  start(){const g=this.g,sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(x));return x},p=this.pr=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));['p','n','u','k'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw Error(g.getProgramInfoLog(p));g.useProgram(p);this.U=Object.fromEntries(['M','R','o','s','gr','ur','t','c','w','z'].map(n=>[n,g.getUniformLocation(p,n)]));g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
  // siatka z pliku; st: kolor, tekstura, sss (miękkie światło skóry), polysk, moc, brzeg, alfa, ciecie
  async dodaj(id,url,st={}){const [b,im]=await Promise.all([plik(url),st.tex?bit(st.tex):null]);if(this.zgub)return;const g=this.g,h=rozpakuj(b),buf=(t,a)=>{const x=g.createBuffer();g.bindBuffer(t,x);g.bufferData(t,a,g.STATIC_DRAW);return x},o={n:h.t*3,typ:h.n<65536?g.UNSIGNED_SHORT:g.UNSIGNED_INT,meta:h,st:{...st},src:[url,st],wid:st.wid!==false,alfa:1};
    if(h.n>65535&&!this.u32)throw Error('u32');o.b=[buf(g.ARRAY_BUFFER,h.p),buf(g.ARRAY_BUFFER,h.nr),h.u?buf(g.ARRAY_BUFFER,h.u):null,h.k?buf(g.ARRAY_BUFFER,h.k):null];o.ib=buf(g.ELEMENT_ARRAY_BUFFER,h.i);
    if(im){o.t=g.createTexture();g.bindTexture(g.TEXTURE_2D,o.t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);im.close?.();g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const a=g.getExtension('EXT_texture_filter_anisotropic');if(a)g.texParameteri(g.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4)}
    this.obj[id]=o;return o}
  usun(id){const o=this.obj[id],g=this.g;if(!o)return;o.b.forEach(b=>b&&g.deleteBuffer(b));g.deleteBuffer(o.ib);if(o.t)g.deleteTexture(o.t);delete this.obj[id]}
  rozmiar(w,h){const d=Math.min(this.maxDpr,devicePixelRatio||1)*(this.skala||1),W=Math.max(1,Math.round(w*d)),H=Math.max(1,Math.round(h*d));this.w=w;this.h=h;if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}}
  // kliknięty piksel -> punkt na skórze; gdy obok ciała, najbliższy punkt do 44 px
  traf(ids,px,py){let w=null,m=-9;for(const dok of [1,0]){for(const id of ids){const r=this.obj[id]&&this._traf(id,px,py,dok);if(r&&r[1]>m){m=r[1];w=r[0]}}if(w)return w}return null}
  _traf(id,px,py,dok){const o=this.obj[id];this.macierz();const {p,i,nr,n,t}=o.meta,R=this.R,T=this.T,k=this.h/(this.H/this.zoom),X=(px-this.w/2)/k,Y=(this.h/2-py)/k,S=SK/65535;if(!o.xy||o.xy.length!==n*3)o.xy=new Float32Array(n*3);const q=o.xy;
    for(let a=0;a<n;a++){const x=MIN[0]+p[a*4]*S,y=MIN[1]+p[a*4+1]*S,z=MIN[2]+p[a*4+2]*S;q[a*3]=R[0]*x+R[3]*y+R[6]*z+T[0];q[a*3+1]=R[1]*x+R[4]*y+R[7]*z+T[1];q[a*3+2]=R[2]*x+R[5]*y+R[8]*z+T[2]}
    let best=-9,hit=null;for(let f=0;f<t*3;f+=3){const a=i[f]*3,b=i[f+1]*3,c=i[f+2]*3,x1=q[a]-X,y1=q[a+1]-Y,x2=q[b]-X,y2=q[b+1]-Y,x3=q[c]-X,y3=q[c+1]-Y,A=x2*y3-x3*y2,B=x3*y1-x1*y3,C=x1*y2-x2*y1;if(!((A>=0&&B>=0&&C>=0)||(A<=0&&B<=0&&C<=0)))continue;const s=A+B+C;if(!s)continue;const z=(A*q[a+2]+B*q[b+2]+C*q[c+2])/s;if(z>best){best=z;hit=[A/s,B/s,C/s,i[f],i[f+1],i[f+2]]}}
    const pt=a=>[MIN[0]+p[a*4]*S,MIN[1]+p[a*4+1]*S,MIN[2]+p[a*4+2]*S];if(hit){const P=[0,1,2].map(e=>hit[0]*pt(hit[3])[e]+hit[1]*pt(hit[4])[e]+hit[2]*pt(hit[5])[e]);return[P,best]}if(dok)return null;
    let m=44/k,w=-1;m*=m;for(let a=0;a<n;a++){const nz=R[2]*nr[a*4]+R[5]*nr[a*4+1]+R[8]*nr[a*4+2];if(nz<-10)continue;const d=(q[a*3]-X)**2+(q[a*3+1]-Y)**2;if(d<m){m=d;w=a}}return w<0?null:[pt(w),-m]}
  // normalna skóry najbliżej punktu
  normalna(id,P){const {p,nr,n}=this.obj[id].meta,S=SK/65535;let m=9,w=0;for(let a=0;a<n;a++){const d=(MIN[0]+p[a*4]*S-P[0])**2+(MIN[1]+p[a*4+1]*S-P[1])**2+(MIN[2]+p[a*4+2]*S-P[2])**2;if(d<m){m=d;w=a}}return[nr[w*4]/127,nr[w*4+1]/127,nr[w*4+2]/127]}
  rysuj(kol,dalej){const g=this.g;if(this.zgub||!this.w)return;const M=this.macierz(),U=this.U;g.viewport(0,0,this.cv.width,this.cv.height);g.clear(dalej?g.DEPTH_BUFFER_BIT:g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(U.M,false,M);g.uniformMatrix3fv(U.R,false,this.R);g.uniform3f(U.o,...MIN);g.uniform1f(U.s,SK);
    for(const id of kol||Object.keys(this.obj)){const o=this.obj[id];if(!o||!o.wid||o.alfa<=.004)continue;const s=o.st,pr=o.alfa<.996;
      const rys=()=>{o.b.forEach((b,i)=>{if(!b){g.disableVertexAttribArray(i);i===3?g.vertexAttrib3f(3,1,1,1):g.vertexAttrib2f(2,0,0);return}g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(i);i===0?g.vertexAttribPointer(0,4,g.UNSIGNED_SHORT,true,8,0):i===1?g.vertexAttribPointer(1,3,g.BYTE,true,4,0):i===2?g.vertexAttribPointer(2,2,g.UNSIGNED_SHORT,true,4,0):g.vertexAttribPointer(3,3,g.UNSIGNED_BYTE,true,4,0)});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,o.ib);g.drawElements(g.TRIANGLES,o.n,o.typ,0)};
      const c=s.kolor||[1,1,1];g.uniform4f(U.c,c[0],c[1],c[2],o.alfa);g.uniform4f(U.w,o.t?1:0,s.sss??0,s.polysk||20,s.ciecie||0);g.uniform4f(U.z,s.moc??.12,s.brzeg??.12,s.pasy||0,pr&&s.szklo?1:0);g.uniform1f(U.gr,s.gruby||0);g.uniform1f(U.ur,o.meta.ur||1);if(o.t){g.bindTexture(g.TEXTURE_2D,o.t)}
      if(s.nad){g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-2,-4)}if(s.nawierzch)g.disable(g.DEPTH_TEST);
      if(pr){ // przezroczyste ciało: najpierw sama głębokość, potem jedna warstwa koloru
        g.colorMask(false,false,false,false);rys();g.colorMask(true,true,true,true);g.enable(g.BLEND);g.depthFunc(g.LEQUAL);rys();g.depthFunc(g.LESS);g.disable(g.BLEND)}else rys();
      if(s.nawierzch)g.enable(g.DEPTH_TEST);if(s.nad)g.disable(g.POLYGON_OFFSET_FILL)}}
}
// cała postać: najpierw ciało, potem dodatki; każda część pojawia się, gdy się wczyta
const STYL={oczy:{tex:'oczy',polysk:90,moc:.9,brzeg:0},skora:{tex:'skora',sss:1,polysk:26,moc:.1,brzeg:.16,szklo:1},boks:{tex:'boks',pasy:1,polysk:12,moc:.05,brzeg:.1,szklo:1},brwi:{tex:'brwi',ciecie:.35,kolor:[1.9,1.4,1.1],moc:0,brzeg:0},wlosy:{tex:'wlosy',ciecie:.4,kolor:[.8,.62,.5],polysk:14,moc:.05,brzeg:.05}};
const WAR={kosci:{tex:'ziarno',polysk:16,moc:.06},miesnie:{tex:'wlokna',polysk:30,moc:.2},narzady:{tex:'ziarno',polysk:30,moc:.24}};
const st=(o)=>({...o,tex:BAZA+o.tex+'.webp'});
const postac=S=>Promise.all(['skora','boks','oczy','wlosy','brwi'].map(k=>S.dodaj(k,BAZA+k+'.c3',st(STYL[k]))));
const warstwa=(S,k)=>S.dodaj(k,BAZA+k+'.c3',st(WAR[k]));
const cel=(S,k)=>S.dodaj('cel',BAZA+'cel/'+k+'.c3',{kolor:[1.08,.72,.13],polysk:22,moc:.42,brzeg:.5,nad:1});
const wczesniej=(w,k)=>{const P=['skora','boks','oczy','wlosy','brwi'].flatMap(n=>[plik(BAZA+n+'.c3'),obr(BAZA+n+'.webp')]);if(w)P.push(plik(BAZA+w+'.c3'),obr(BAZA+WAR[w].tex+'.webp'));if(k)P.push(plik(BAZA+'cel/'+k+'.c3'));return Promise.all(P)};
// prześwietlenie: warstwa, na niej złote miejsce (widać je też zza kości), na końcu ciało jak ze szkła
const przeswietl=(S,w,al,moc=.55)=>{const O=S.obj;for(const k of ['skora','boks'])if(O[k])O[k].alfa=al;for(const k of ['oczy','brwi','wlosy'])if(O[k])O[k].wid=al>.6;
  if(al>.996||!O[w])return S.rysuj(['oczy','skora','boks','brwi','wlosy']);S.rysuj([w,'cel']);if(O.cel&&moc>0){const a=O.cel.alfa;O.cel.alfa=moc;S.rysuj(['cel'],true);O.cel.alfa=a}S.rysuj(['oczy','skora','boks','brwi','wlosy'],true)};
const zapomnij=()=>{for(const k in pob)delete pob[k]};
window.ZQ_3D={zapomnij,Rzut,przeswietl,postac,warstwa,cel,wczesniej,Scena,plik,obr,rozpakuj,MIN,SK,BAZA};
})();
