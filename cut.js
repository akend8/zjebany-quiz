// Wycinanie twarzy z selfie na telefonie (MediaPipe, pliki leżą u nas w vendor/mp).
// cutFace(file) -> Promise<dataURL webp/png z przezroczystym tłem | null>
(function(){
  const BASE=new URL('vendor/mp/',location.href).href;
  let prep=null;
  function cutPrep(){
    if(prep)return prep;
    prep=(async()=>{
      const V=await import(BASE+'vision_bundle.mjs');
      const fs=await V.FilesetResolver.forVisionTasks(BASE.replace(/\/$/,''));
      const mk=async(cpu)=>{
        const d=cpu?'CPU':'GPU';
        const seg=await V.ImageSegmenter.createFromOptions(fs,{baseOptions:{modelAssetPath:BASE+'selfie_segmenter.tflite',delegate:d},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
        const det=await V.FaceLandmarker.createFromOptions(fs,{baseOptions:{modelAssetPath:BASE+'face_landmarker.task',delegate:d},runningMode:'IMAGE',numFaces:1});
        return{seg,det};
      };
      try{return await mk(false)}catch(e){return await mk(true)}
    })();
    prep.catch(()=>{prep=null});
    return prep;
  }
  function loadImg(file){return new Promise((ok,no)=>{const im=new Image(),u=URL.createObjectURL(file);im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=no;im.src=u})}
  async function cutFace(file){
    const [{seg,det},im]=await Promise.all([cutPrep(),loadImg(file)]);
    // zmniejsz do max 720 px, żeby telefon liczył szybko
    const k=Math.min(1,720/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k);
    const src=document.createElement('canvas');src.width=w;src.height=h;src.getContext('2d').drawImage(im,0,0,w,h);
    const fl=(det.detect(src).faceLandmarks||[])[0];
    if(!fl)return null;
    const OV=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
    const pts=OV.map(k=>[fl[k].x*w,fl[k].y*h]);
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),fx0=Math.min(...xs),fx1=Math.max(...xs),fy0=Math.min(...ys),fy1=fl[152].y*h,fw=fx1-fx0,fh=fy1-fy0;
    const cx=(fx0+fx1)/2,ear=(fl[234].y+fl[454].y)/2*h,top=fy0-fh*.55,bot=fy1+fh*.03,bh=bot-top,bw=bh*.8;
    const r=seg.segment(src);const m=r.confidenceMasks&&r.confidenceMasks[0];
    if(!m){r.close&&r.close();return null}
    const mw=m.width,mh=m.height,M=m.getAsFloat32Array().slice();r.close&&r.close();
    const W=240,H=300,out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d');
    x.drawImage(src,cx-bw/2,top,bw,bh,0,0,W,H);
    // maska "tylko głowa": owal twarzy (lekko powiększony) + nad uszami pas na włosy; dół kończy się na brodzie
    const hm=document.createElement('canvas');hm.width=W;hm.height=H;const hx=hm.getContext('2d'),sx=W/bw,sy=H/bh,tx=p=>(p[0]-(cx-bw/2))*sx,ty=p=>(p[1]-top)*sy;
    const ccx=pts.reduce((a,p)=>a+p[0],0)/pts.length,ccy=pts.reduce((a,p)=>a+p[1],0)/pts.length;
    const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');try{g.filter='blur(2px)'}catch(e){}g.fillStyle='#fff';g.beginPath();return g};
    const og=mk();pts.forEach((p,k)=>{const q=[ccx+(p[0]-ccx)*1.05,ccy+(p[1]-ccy)*1.03];k?og.lineTo(tx(q),ty(q)):og.moveTo(tx(q),ty(q))});og.closePath();og.fill();
    const jl=[fl[172].x*w,fl[172].y*h],jr=[fl[397].x*w,fl[397].y*h],hg=mk();
    [[cx-fw*1.1,top-fh],[cx+fw*1.1,top-fh],[cx+fw*1.1,ear],jr,jl,[cx-fw*1.1,ear]].forEach((p,k)=>k?hg.lineTo(tx(p),ty(p)):hg.moveTo(tx(p),ty(p)));hg.closePath();hg.fill();
    const OM=og.getImageData(0,0,W,H).data,HM=hg.getImageData(0,0,W,H).data;
    const D=x.getImageData(0,0,W,H),P=D.data;let on=0;
    for(let j=0;j<H;j++){const yy=top+(j+.5)/H*bh;
      for(let i=0;i<W;i++){const xx=cx-bw/2+(i+.5)/W*bw,o=(j*W+i)*4;
        let a=0;if(xx>=0&&yy>=0&&xx<w&&yy<h){const v=M[Math.min(mh-1,Math.floor(yy/h*mh))*mw+Math.min(mw-1,Math.floor(xx/w*mw))];a=Math.min(1,Math.max(0,(v-.35)/.3))}
        a=Math.max(OM[o+3]/255,a*HM[o+3]/255);
        if(a>.5)on++;P[o+3]=Math.round(P[o+3]*a)}}
    if(on<W*H*.08)return null; // prawie nic nie wycięło -> zostaje zwykłe selfie
    x.putImageData(D,0,0);
    let u=out.toDataURL('image/webp',.82);
    if(!u.startsWith('data:image/webp')){u=out.toDataURL('image/png');if(u.length>190000){const s2=document.createElement('canvas');s2.width=180;s2.height=225;s2.getContext('2d').drawImage(out,0,0,180,225);u=s2.toDataURL('image/png')}}
    return u;
  }
  window.cutPrep=cutPrep;window.cutFace=cutFace;
})();
