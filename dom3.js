// Dom w 3D do gry „Fachowiec”: siatka z dom/dom.c3, trzy poziomy (cały, bez dachu, środek), złote miejsca i kliknięcia.
// Układ na zewnątrz: metry domu, y w górę, front patrzy na +z. Silnik i światło z cialo3d.js.
(()=>{
const D3=window.ZQ_3D;if(!D3)return;
const {MIN,SK}=D3,PLIK='dom/dom.c3?v=2',PRZ=[0,1.4,-.3];
const BOK={p:[0,1],t:[0,-1],r:[1,0],l:[-1,0]};
class Dom extends D3.Scena{
  constructor(cv,o){super(cv,o);this.poch=.4;this.fok=[0,.235,0];this.H=.93;this.poziom=0;this.al={d:1,w:0,s:0,p:1,t:1,r:1,l:1};this.cel=null;this.celA=1;cv.addEventListener('webglcontextrestored',()=>{this.b=null;this.meta&&this.wgraj()})}
  async wczytaj(){const b=await D3.plik(PLIK);this.meta=D3.rozpakuj(b);this.S=this.meta.S;this.wgraj();this.zakres={};for(const k in this.meta.cz){const L=this.meta.cz[k],a=L[0][1],z=L[L.length-1];this.zakres[k]=[a,z[1]+z[2]-a]}}
  wgraj(){const g=this.g,h=this.meta,buf=(t,a)=>{const x=g.createBuffer();g.bindBuffer(t,x);g.bufferData(t,a,g.STATIC_DRAW);return x};if(h.n>65535&&!this.u32)throw Error('u32');this.b=[buf(g.ARRAY_BUFFER,h.p),buf(g.ARRAY_BUFFER,h.nr),buf(g.ARRAY_BUFFER,h.k)];this.ib=buf(g.ELEMENT_ARRAY_BUFFER,h.i);this.typ=h.n<65536?g.UNSIGNED_SHORT:g.UNSIGNED_INT;this.baj=h.n<65536?2:4}
  // metry domu <-> układ sceny
  do3(p){return[0,1,2].map(i=>(p[i]+PRZ[i])*this.S)}
  z3(q){return[0,1,2].map(i=>q[i]/this.S-PRZ[i])}
  // które części widać na danym poziomie; w środku znikają ściany, które stoją od strony patrzącego
  cele(pz){this.macierz();const o=this.oko(),A={d:pz?0:1,w:pz===1?1:0,s:pz?1:0};for(const k in BOK){const [x,z]=BOK[k];A[k]=pz===2&&x*o[0]+z*o[2]>-.12?0:1}return A}
  // płynne przejście między poziomami; true = jeszcze trwa
  plyn(dt,A=this.cele(this.poziom)){let r=false;for(const k in A){const d=A[k]-this.al[k];if(Math.abs(d)<.004){this.al[k]=A[k];continue}this.al[k]+=Math.sign(d)*Math.min(Math.abs(d),dt*4.5);r=true}return r}
  stan(st,alfa,cel){const g=this.g,U=this.U;g.uniform4f(U.c,cel?1.08:1,cel?.74:1,cel?.13:1,alfa);g.uniform4f(U.w,0,0,cel?22:16,0);g.uniform4f(U.z,cel?.42:.05,cel?.45:.04,0,0)}
  tasma(z){const g=this.g;for(const [a,n] of z)g.drawElements(g.TRIANGLES,n*3,this.typ,a*3*this.baj)}
  maluj(z,alfa,cel){const g=this.g;this.stan(0,alfa,cel);if(cel){g.disableVertexAttribArray(3);g.vertexAttrib3f(3,1,1,1)}else g.enableVertexAttribArray(3);
    if(alfa<.996){g.colorMask(false,false,false,false);this.tasma(z);g.colorMask(true,true,true,true);g.enable(g.BLEND);g.depthFunc(g.LEQUAL);this.tasma(z);g.depthFunc(g.LESS);g.disable(g.BLEND)}else this.tasma(z)}
  rysuj(moc=0){const g=this.g;if(this.zgub||!this.w||!this.b)return;const M=this.macierz(),U=this.U,A=this.al,o=this.oko();g.viewport(0,0,this.cv.width,this.cv.height);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(U.M,false,M);g.uniformMatrix3fv(U.R,false,this.R);g.uniform3f(U.o,...MIN);g.uniform1f(U.s,SK);g.uniform1f(U.gr,0);g.uniform1f(U.ur,1);
    const at=(i,b,n,t,nm)=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,t,nm,i?4:8,0)};at(0,this.b[0],4,g.UNSIGNED_SHORT,true);at(1,this.b[1],3,g.BYTE,true);at(3,this.b[2],3,g.UNSIGNED_BYTE,true);g.disableVertexAttribArray(2);g.vertexAttrib2f(2,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,this.ib);
    const boki=Object.keys(BOK).sort((a,b)=>(BOK[a][0]*o[0]+BOK[a][1]*o[2])-(BOK[b][0]*o[0]+BOK[b][1]*o[2])),K=['s','w',...boki,'d'],C=this.cel&&this.zlote(this.cel);
    for(const k of K)if(A[k]>=.996)this.maluj([this.zakres[k]],1);
    if(C&&this.celA>.01){g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(-2,-4);this.maluj(C,this.celA,true);g.disable(g.POLYGON_OFFSET_FILL)}
    for(const k of K)if(A[k]>.004&&A[k]<.996)this.maluj([this.zakres[k]],A[k]);
    if(C&&moc>.01){g.clear(g.DEPTH_BUFFER_BIT);this.maluj(C,moc,true)}}
  zlote(n){if(this.zlN===n)return this.zlZ;const T=window.ZQ_DOM_M[n].t,Z=[];for(const k in this.meta.cz)for(const [t,a,i] of this.meta.cz[k])if(T.includes(t)||T.includes(t+'@'+k)){const o=Z[Z.length-1];if(o&&o[0]+o[1]===a)o[1]+=i;else Z.push([a,i])}this.zlN=n;return this.zlZ=Z}
  // piksel -> punkt na tym, co akurat widać (metry domu) i nazwa części; obok domu: najbliższy róg do 40 px
  traf(px,py){this.macierz();const {p,i,n}=this.meta,R=this.R,T=this.T,k=this.h/(this.H/this.zoom),X=(px-this.w/2)/k,Y=(this.h/2-py)/k,S=SK/65535,q=this.xy||(this.xy=new Float32Array(n*3)),A=this.cele(this.poziom);
    for(let a=0;a<n;a++){const x=MIN[0]+p[a*4]*S,y=MIN[1]+p[a*4+1]*S,z=MIN[2]+p[a*4+2]*S;q[a*3]=R[0]*x+R[3]*y+R[6]*z+T[0];q[a*3+1]=R[1]*x+R[4]*y+R[7]*z+T[1];q[a*3+2]=R[2]*x+R[5]*y+R[8]*z+T[2]}
    let best=-9,hit=null,m=(40/k)**2,bl=-1;for(const kk in A){if(!A[kk])continue;const [a0,ile]=this.zakres[kk];for(let f=a0*3;f<(a0+ile)*3;f+=3){const a=i[f]*3,b=i[f+1]*3,c=i[f+2]*3,x1=q[a]-X,y1=q[a+1]-Y,x2=q[b]-X,y2=q[b+1]-Y,x3=q[c]-X,y3=q[c+1]-Y,r=x1*x1+y1*y1;if(r<m){m=r;bl=i[f]}const D=x2*y3-x3*y2,B=x3*y1-x1*y3,C=x1*y2-x2*y1;if(!((D>=0&&B>=0&&C>=0)||(D<=0&&B<=0&&C<=0)))continue;const s=D+B+C;if(!s)continue;const z=(D*q[a+2]+B*q[b+2]+C*q[c+2])/s;if(z>best){best=z;hit=[D/s,B/s,C/s,i[f],i[f+1],i[f+2]]}}}
    const pt=a=>[MIN[0]+p[a*4]*S,MIN[1]+p[a*4+1]*S,MIN[2]+p[a*4+2]*S];if(hit)return this.z3([0,1,2].map(e=>hit[0]*pt(hit[3])[e]+hit[1]*pt(hit[4])[e]+hit[2]*pt(hit[5])[e]));return bl<0?null:this.z3(pt(bl))}
}
window.ZQ_DOM={Dom,PRZ,PLIK,wczesniej:()=>D3.plik(PLIK)};
})();
