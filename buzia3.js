// Głowa kobiety w 3D do gry „Mejk-Ap”: siatki i tekstury z buzia/, makijaż i złote miejsca nakładane maską w shaderze.
// Układ jak w cialo3d.js (metry, y w górę, przód patrzy na +z), oczy są na wysokości ok. 0,51.
(()=>{
const D3=window.ZQ_3D;if(!D3)return;
const BAZA='buzia/',V='?v=1',FOK=[0,.502,.03];
const VS=`precision highp float;attribute vec4 p;attribute vec3 n;attribute vec2 u;uniform mat4 M;uniform mat3 R;uniform vec3 o;uniform float s;varying vec3 N;varying vec2 U;varying float A;
void main(){vec3 q=o+p.xyz*s;A=p.w;U=u;N=R*n;gl_Position=M*vec4(q,1.);}`;
// to samo światło co przy ciele; mk: ile makijażu, ile złota, ile połysku (tylko na skórze, w.y=1)
const FS=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 N;varying vec2 U;varying float A;uniform sampler2D t,m;uniform vec4 c,w,z;uniform vec3 mk;
void main(){vec4 b=texture2D(t,U);if(b.a<w.w)discard;vec4 k=texture2D(m,U);float g=k.a*w.y,zl=smoothstep(.2,.55,g)*mk.y;vec3 B=mix(b.rgb,k.rgb,g*mk.x*.82);B=mix(B,vec3(1.,.73,.16),zl*.9);vec3 d=B*c.rgb;d*=d;vec3 n=normalize(gl_FrontFacing?N:-N);
float a=A*A*.55+A*.45,l=dot(n,vec3(-.42,.5,.757)),h=n.y*.5+.5;
vec3 L=mix(vec3(max(l,0.)),vec3(smoothstep(-.35,1.,l)*1.02,smoothstep(-.16,1.,l),smoothstep(-.1,1.,l)*.97),w.y);
vec3 e=L*vec3(.98,.9,.8)*(.3+.7*a)+mix(vec3(.17,.10,.10),vec3(.30,.28,.31),h)*a+vec3(.62,.40,.24)*max(dot(n,vec3(.9,.1,.1)),0.)*.42*a;
float f=1.-max(n.z,0.),r=f*f*f,sp=pow(max(dot(n,normalize(vec3(-.42,.5,1.757))),0.),w.z);
vec3 q=d*e+vec3(1.,.9,.78)*(sp*(z.x+g*mk.z*mk.x*.5)*a)+vec3(1.,.72,.45)*(r*z.y*(.3+.7*a))+vec3(.5,.3,.03)*zl*.28;q=mix(q,q*q*(3.-2.*q),.18);gl_FragColor=vec4(sqrt(clamp(q,0.,1.))*c.a,c.a);}`;
const STYL={oczy:{ciecie:.5,polysk:110,moc:.8,brzeg:0},skora:{sss:1,polysk:24,moc:.09,brzeg:.14},rzesy:{ciecie:.3,moc:0,brzeg:0},wlosy:{ciecie:.42,polysk:16,moc:.06,brzeg:.06,kolor:[1.05,.86,.74]}};
class Buzia extends D3.Scena{
  constructor(cv,o){super(cv,o);this.H=.345;this.fok=[...FOK];this.mk=[0,0,0];cv.addEventListener('webglcontextrestored',()=>{this.pusta();const c=this.cel;this.cel=null;if(c)this.maska(c)})}
  start(){const g=this.g,sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS)&&!g.isContextLost())throw Error(g.getShaderInfoLog(x));return x},p=this.pr=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,VS));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));['p','n','u'].forEach((n,i)=>g.bindAttribLocation(p,i,n));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw Error(g.getProgramInfoLog(p));g.useProgram(p);this.U=Object.fromEntries(['M','R','o','s','t','c','w','z','m','mk'].map(n=>[n,g.getUniformLocation(p,n)]));g.uniform1i(this.U.t,0);g.uniform1i(this.U.m,1);g.enable(g.DEPTH_TEST);g.clearColor(0,0,0,0);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);this.pusta()}
  // bez maski: jeden przezroczysty piksel
  pusta(){const g=this.g;g.activeTexture(g.TEXTURE1);this.mt=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.mt);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));this.par();g.activeTexture(g.TEXTURE0)}
  par(){const g=this.g;for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v)}
  wczytaj(){return Promise.all(Object.keys(STYL).map(k=>this.dodaj(k,BAZA+k+'.c3'+V,{...STYL[k],tex:BAZA+k+'.webp'+V})))}
  maska(k){this.cel=k;return D3.obr(BAZA+'m/'+k+'.webp'+V).then(i=>{if(this.cel!==k||this.zgub)return;const g=this.g;g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.mt);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,i);this.par();g.activeTexture(g.TEXTURE0);this.jest=k})}
  zmaz(){this.cel=this.jest=null;this.mk=[0,0,0]}
  rysuj(){const g=this.g;if(this.zgub)return;g.uniform3f(this.U.mk,...(this.jest?this.mk:[0,0,0]));super.rysuj(['oczy','skora','rzesy','wlosy'])}
  // punkt pod palcem w metrach sceny; włosy zasłaniają skórę, ale liczy się skóra
  klik(px,py){return this.traf(['skora'],px,py)}
}
window.ZQ_BUZ={Buzia,FOK,maska:k=>D3.obr(BAZA+'m/'+k+'.webp'+V),wczesniej:()=>Promise.all(Object.keys(STYL).flatMap(k=>[D3.plik(BAZA+k+'.c3'+V),D3.obr(BAZA+k+'.webp'+V)]))};
})();
