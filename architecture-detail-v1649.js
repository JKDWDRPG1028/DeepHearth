"use strict";
// Detailed structural art is independent of stock, placement, and geometry.
// Each roof facet is material-mapped onto the original vertices; other pieces
// use individually painted cutouts or full-bleed deck textures.
const AD_CASTLE_BOX=[[47,32],[47,32],[43,30],[47,32],[39,29],[41,39],[43,30],[46,33],[47,32],[43,38]];
function adSpriteReady(){return typeof adStoneAtlas!=='undefined'&&dhReady(adStoneAtlas)}
function adMaterialReady(){return typeof adMaterialAtlas!=='undefined'&&dhReady(adMaterialAtlas)}
function adConstructionReady(g){
 return g.roof||g.bridge?adMaterialReady():g.paving||g.key==='paving'||g.key==='castle'?adSpriteReady():false
}
function adKey(g,d){
 if(g.paving)return 'pave'+Number(g.key.slice(4));
 if(g.key==='paving')return 'hex'+d.variant;
 if(g.key==='castle')return 'castle'+d.variant;
 if(g.bridge)return g.key;
 return null
}
function adSprite(c,key,x,y,w,h,center=true,stretch=false){
 if(!adSpriteReady())return false;const r=AD_STONE_RECTS[key];if(!r)return false;
 let [sx,sy,sw,sh]=r,k=Math.min(w/sw,h/sh),ww=stretch?w:Math.max(1,sw*k),hh=stretch?h:Math.max(1,sh*k);
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(adStoneAtlas,sx,sy,sw,sh,x-ww/2,y-(center?hh/2:hh),ww,hh);c.restore();return true
}
function adDeck(c,g){
 if(!adMaterialReady())return false;const rect=AD_MATERIAL_RECTS[g.key];if(!rect)return false;
 const [sx,sy,sw,sh]=rect,w=g.w,d=g.d;
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 // Deck artwork exactly covers the existing collision rectangle. The source
 // contains north/south-open surface, so adjacent pieces do not have gaps.
 c.drawImage(adMaterialAtlas,sx,sy,sw,sh,-w/2,-d/2,w,d);c.restore();return true
}
function drawArchitectureDetail(c,g,d){
 if(g.bridge)return adDeck(c,g);
 if(g.paving)return adSprite(c,adKey(g,d),0,0,32,32,true,false);
 if(g.key==='paving')return adSprite(c,adKey(g,d),0,0,32,32,true,true);
 if(g.key==='castle'){
  const box=AD_CASTLE_BOX[d.variant];return !!box&&adSprite(c,adKey(g,d),0,2,box[0],box[1],false,true)
 }
 return false
}
// Material tile canvases are decoded lazily. Cached samples remain small;
// every roof template is drawn once into its normal construction master.
const AD_ROOF_MASTER_KEYS=new Set(),AD_ROOF_MASTER_LIMIT=28;
function adRoofCacheTouch(key){AD_ROOF_MASTER_KEYS.delete(key);AD_ROOF_MASTER_KEYS.add(key);if(AD_ROOF_MASTER_KEYS.size>AD_ROOF_MASTER_LIMIT){const first=AD_ROOF_MASTER_KEYS.values().next().value;AD_ROOF_MASTER_KEYS.delete(first);CONSTRUCTION_ART.delete(first)}}
const AD_MATERIAL_CACHE=new Map(),AD_ROOF_VARIANTS=[[1,1,1],[.93,.92,.9],[1.07,1.035,.94],[.86,.89,.91],[1.04,.94,.84]];
function adMaterial(key,variant=0){
 if(!adMaterialReady())return null;
 const cacheKey=key+':'+variant;if(AD_MATERIAL_CACHE.has(cacheKey))return AD_MATERIAL_CACHE.get(cacheKey);
 const r=AD_MATERIAL_RECTS[key];if(!r)return null;
 const [sx,sy,w,h]=r,d=imageCanvas(w,h),c=d.getContext('2d');
 c.drawImage(adMaterialAtlas,sx,sy,w,h,0,0,w,h);
 if(variant){let p=c.getImageData(0,0,w,h),a=p.data,scale=AD_ROOF_VARIANTS[variant%5];for(let i=0;i<a.length;i+=4){a[i]=Math.min(255,a[i]*scale[0]);a[i+1]=Math.min(255,a[i+1]*scale[1]);a[i+2]=Math.min(255,a[i+2]*scale[2])}c.putImageData(p,0,0)}
 AD_MATERIAL_CACHE.set(cacheKey,d);return d
}
function adMix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function adQuadAt(q,u,v){return adMix(adMix(q[0],q[1],u),adMix(q[3],q[2],u),v)}
// Map a texture rectangle onto a precise quadrilateral in affine triangles.
// Texture distortion is local to the facet, not the outline. A tiny clip
// overlap prevents antialias pinholes, and the outer clip preserves geometry.
function adTri(c,im,src,dst){
 const [s0,s1,s2]=src,[p0,p1,p2]=dst,det=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);
 const area=(p1[0]-p0[0])*(p2[1]-p0[1])-(p2[0]-p0[0])*(p1[1]-p0[1]);if(Math.abs(det)<1e-6||Math.abs(area)<1e-6)return;
 const a=((p1[0]-p0[0])*(s2[1]-s0[1])-(p2[0]-p0[0])*(s1[1]-s0[1]))/det,
 b=((p1[1]-p0[1])*(s2[1]-s0[1])-(p2[1]-p0[1])*(s1[1]-s0[1]))/det,
 cc=(-(p1[0]-p0[0])*(s2[0]-s0[0])+(p2[0]-p0[0])*(s1[0]-s0[0]))/det,
 d=(-(p1[1]-p0[1])*(s2[0]-s0[0])+(p2[1]-p0[1])*(s1[0]-s0[0]))/det,e=p0[0]-a*s0[0]-cc*s0[1],f=p0[1]-b*s0[0]-d*s0[1];
 // Expand the triangle clip by half a master pixel to eliminate seams.
 const cx=(p0[0]+p1[0]+p2[0])/3,cy=(p0[1]+p1[1]+p2[1])/3;
 const expanded=dst.map(([x,y])=>{const len=Math.hypot(x-cx,y-cy)||1;return [x+.23*(x-cx)/len,y+.23*(y-cy)/len]});
 c.save();csPath(c,expanded);c.clip();c.transform(a,b,cc,d,e,f);c.drawImage(im,0,0);c.restore()
}
function adWarp(c,im,q,source,steps=4){
 if(!im)return false;
 const [sx,sy,sw,sh]=source;
 c.save();csPath(c,q);c.clip();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 // A parallelogram needs only two triangles; taper/hips/curves get a mesh.
 const deviation=Math.hypot(q[0][0]+q[2][0]-q[1][0]-q[3][0],q[0][1]+q[2][1]-q[1][1]-q[3][1]);
 const n=deviation<.1?1:steps;
 for(let yy=0;yy<n;yy++)for(let xx=0;xx<n;xx++){
  const u0=xx/n,u1=(xx+1)/n,v0=yy/n,v1=(yy+1)/n;
  const a=adQuadAt(q,u0,v0),b=adQuadAt(q,u1,v0),d=adQuadAt(q,u0,v1),cc=adQuadAt(q,u1,v1);
  const sa=[sx+sw*u0,sy+sh*v0],sb=[sx+sw*u1,sy+sh*v0],sd=[sx+sw*u0,sy+sh*v1],sc=[sx+sw*u1,sy+sh*v1];
  adTri(c,im,[sa,sb,sc],[a,b,cc]);adTri(c,im,[sa,sc,sd],[a,cc,d])
 }
 c.restore();return true
}
function adRoofFacet(c,A,B,C,D,cols=7,rows=5,fascia=true,shade=0,variant=0,boardH=6){
 const shingle=adMaterial('shingle',variant),timber=adMaterial('timber',variant);if(!shingle||!timber)return false;
 const q=[A,B,C,D];csPoly(c,q,'#634734','#32291f');
 // Crop proportionally for narrow panels and shorter run courses. Tile the
 // texture in material space when a facet has more than five rows.
 const ratioX=Math.min(1,cols/7),ratioY=Math.min(1,rows/5),src=[0,0,shingle.width*ratioX,shingle.height*ratioY];
 if(rows>5){const cut=5/rows,left=adQuadAt(q,0,cut),right=adQuadAt(q,1,cut);adWarp(c,shingle,[A,B,right,left],src,4);adWarp(c,shingle,[left,right,C,D],[0,0,src[2],shingle.height*(rows-5)/5],4)}
 else adWarp(c,shingle,q,src,4);
 if(shade){c.save();csPath(c,q);c.clip();c.fillStyle=shade<0?'rgba(27,20,18,'+Math.min(.33,-shade/73)+')':'rgba(235,203,159,'+Math.min(.14,shade/95)+')';c.fillRect(-90,-110,180,200);c.restore()}
 // Old top seam and edge geometry remain the original coordinates.
 csLine(c,[A,B],'#ccb18a9c',.8);
 if(fascia){
  const board=[D,C,[C[0],C[1]+boardH],[D[0],D[1]+boardH]];
  csPoly(c,board,'#705034','#36281f');
  adWarp(c,timber,board,[0,timber.height*.18,timber.width,Math.max(8,timber.height*.20)],2);
  csPoly(c,board,'rgba(55,31,20,.20)');
  csLine(c,[D,C],'#d4ab7d',.75);csLine(c,[board[2],board[3]],'#372820',.8)
 }
 return true
}
function adRoofRidge(c,pts){
 const wood=adMaterial('timber');if(!wood)return false;
 for(let i=0;i<pts.length-1;i++){
  const a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.1)continue;
  const px=-(b[1]-a[1])/len*3.1,py=(b[0]-a[0])/len*3.1,q=[[a[0]-px,a[1]-py],[b[0]-px,b[1]-py],[b[0]+px,b[1]+py],[a[0]+px,a[1]+py]];
  csPoly(c,q,'#553723','#3e291e');adWarp(c,wood,q,[0,wood.height*.35,wood.width,wood.height*.19],1);
  csLine(c,[q[0],q[1]],'#d7b28b',.8);csLine(c,[q[3],q[2]],'#32241b',.7);
  for(let j=1,n=Math.max(1,Math.floor(len/8));j<n;j++){const t=j/n,p=adMix(q[0],q[1],t),r=adMix(q[3],q[2],t);csLine(c,[p,r],'#49321fba',.65)}
 }
 return true
}
