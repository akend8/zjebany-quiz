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
        const det=await V.FaceDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:BASE+'blaze_face_short_range.tflite',delegate:d},runningMode:'IMAGE',minDetectionConfidence:.5});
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
    const faces=det.detect(src).detections||[];
    if(!faces.length)return null;
    const f=faces.map(d=>d.boundingBox).sort((a,b)=>b.width*b.height-a.width*a.height)[0];
    const r=seg.segment(src);const m=r.confidenceMasks&&r.confidenceMasks[0];
    if(!m){r.close&&r.close();return null}
    const mw=m.width,mh=m.height,M=m.getAsFloat32Array().slice();r.close&&r.close();
    // kadr: głowa z włosami i kawałek szyi
    const cx=f.originX+f.width/2,cy=f.originY+f.height*.5,bh=f.height*2.05,bw=bh*.8,top=f.originY-f.height*.88,ex=f.width*.55,ey=f.height*.56;
    const W=240,H=300,out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d');
    x.drawImage(src,cx-bw/2,top,bw,bh,0,0,W,H);
    const D=x.getImageData(0,0,W,H),P=D.data;let on=0;
    for(let j=0;j<H;j++){const sy=top+(j+.5)/H*bh;
      for(let i=0;i<W;i++){const sx=cx-bw/2+(i+.5)/W*bw,o=(j*W+i)*4;
        let a=0;if(sx>=0&&sy>=0&&sx<w&&sy<h){const v=M[Math.min(mh-1,Math.floor(sy/h*mh))*mw+Math.min(mw-1,Math.floor(sx/w*mw))];a=Math.min(1,Math.max(0,(v-.35)/.3))}
        // tylko głowa: pod środkiem twarzy owal żuchwy (bez szyi i ramion), wyżej włosy w szerokości głowy
        const sd=Math.min(1,Math.max(0,(f.width*1.05-Math.abs(sx-cx))/(f.width*.15)));let hd=sd;if(sy>cy){const q=Math.hypot((sx-cx)/ex,(sy-cy)/ey),ov=Math.min(1,Math.max(0,(1.06-q)/.12));hd=Math.max(ov,sd*Math.min(1,Math.max(0,1-(sy-cy)/(f.height*.4))))}
        a*=hd;if(a>.5)on++;P[o+3]=Math.round(P[o+3]*a)}}
    if(on<W*H*.08)return null; // prawie nic nie wycięło -> zostaje zwykłe selfie
    x.putImageData(D,0,0);
    let u=out.toDataURL('image/webp',.82);
    if(!u.startsWith('data:image/webp')){u=out.toDataURL('image/png');if(u.length>190000){const s2=document.createElement('canvas');s2.width=180;s2.height=225;s2.getContext('2d').drawImage(out,0,0,180,225);u=s2.toDataURL('image/png')}}
    return u;
  }
  window.cutPrep=cutPrep;window.cutFace=cutFace;
})();
