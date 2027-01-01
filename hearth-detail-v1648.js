"use strict";
// Deephearth original detailed furnishing atlases. Render at the chosen
// architecture scale, not at one fixed baked-in game resolution.
const HD_MYSTIC_BOXES=[
 [29,39],[29,39],[30,40],[45,74],[45,74],[48,58],[48,56],[50,57],[24,35],[24,35],
 [30,37],[30,37],[39,71],[39,71],[34,33],[31,23],[30,28],[46,72],[28,43],[27,44],
 [31,37],[48,54],[48,54],[49,48],[49,48],[48,45],[24,36],[20,32],[29,27],[29,30],
 [26,37],[28,39],[28,40],[48,55],[58,53],[48,70],[33,39],[45,65],[64,55],[64,55],
 [54,76],[54,76],[31,28],[31,46],[36,29],[36,31],[23,33],[33,20],[45,76],[45,73],
 [42,65],[47,60],[43,71],[43,73],[43,73],[45,55],[45,55],[59,61],[43,63],[66,82]
];
const HD_LEGACY_BOXES={sack:[27,33],barrel:[34,39],crate:[36,35],openBarrel:[34,39],swords:[51,37],skull:[70,46],cherry:[78,83]};
const HD_DEFAULT_WIDTH={bench:64,table:62,rug:80,horn:25,banner:35,rack:50,statue:35,shield:27,shelf:48,book:20,lamp:25,cabinet:47,chest:45,anvil:46,plant:48,chair:29,stool:17,bed:58,bedside:30,wallLamp:20,cask:53,curtain:46,stove:72,bar:79,food:22,trophyHead:35,lantern:25,lectern:42,fountain:92};
const HD_HEIGHT_CAP={bench:38,table:80,horn:30,banner:65,rack:69,statue:76,shield:40,shelf:76,book:24,lamp:53,cabinet:76,chest:45,anvil:50,plant:61,chair:48,stool:25,bed:90,bedside:47,wallLamp:32,cask:70,curtain:55,stove:86,bar:65,food:24,trophyHead:43,lantern:38,lectern:61,fountain:80};
const HD_ORNAMENT_BOX={dagger:[26,19],sword:[27,27],axe:[24,27],shield:[22,23],helm:[22,23],boots:[20,19],gloves:[20,19],pot:[21,24],stein:[16,18],mug:[16,16],bottle:[15,22],candle:[13,22],plate:[22,15],table:[65,42],chair:[25,37],stool:[19,25]};
// Subtle material palettes retain the original painterly texture and color
// contrast instead of overlaying flat colors. Material variants share silhouettes.
const HD_TONES=[
 [1,1,1,1],[.84,.90,.96,.9],[1.05,1.07,1.12,.76],[1.09,1.05,.92,.89],
 [.65,.68,.72,.7],[1.11,.95,.83,1.13],[.92,1.03,1.09,.95],[1.14,.96,.78,1.02],
 [1.02,1.08,1.16,.48],[1.20,1.08,.79,1.05],[.80,1.05,1.30,.73],[1.24,.88,.77,1.13],
 [.87,.86,.73,.75],[.96,.99,.84,.84],[.73,.78,.92,.86],[1.06,.87,.77,.93],
 [.90,.94,.97,.58],[.79,.93,1.28,.92],[.67,.69,.79,.75],[1.20,1.07,1.02,1.20]
];
const HD_ORNAMENT_TONES=[0,1,7,10,11,8,6,9];
const hdTintCache=new Map(),HD_TINT_LIMIT=112;
function hdAtlasEntry(key){
 const m=key.match(/^mystic(\d+)$/);if(m){const r=HD_MYSTIC_RECTS[Number(m[1])];return r&&dhReady(hdMysticAtlas)?[hdMysticAtlas,r]:null}
 const r=HD_FURN_RECTS[key];return r&&dhReady(hdFurnAtlas)?[hdFurnAtlas,r]:null;
}
function hearthDetailReady(){return dhReady(hdMysticAtlas)&&dhReady(hdFurnAtlas)}
function hdTint(key,variant){
 const a=hdAtlasEntry(key);if(!a)return null;
 const v=((Number(variant)||0)%20+20)%20;if(!v)return a;
 const cacheKey=key+':'+v;
 if(hdTintCache.has(cacheKey)){const out=hdTintCache.get(cacheKey);hdTintCache.delete(cacheKey);hdTintCache.set(cacheKey,out);return out}
 const [im,[sx,sy,w,h]]=a,d=imageCanvas(w,h),k=d.getContext('2d');k.drawImage(im,sx,sy,w,h,0,0,w,h);
 const pixels=k.getImageData(0,0,w,h),p=pixels.data,[r,g,b,sat]=HD_TONES[v];
 for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const l=p[i]*.299+p[i+1]*.587+p[i+2]*.114;
  p[i]=Math.max(0,Math.min(255,(l+(p[i]-l)*sat)*r));p[i+1]=Math.max(0,Math.min(255,(l+(p[i+1]-l)*sat)*g));p[i+2]=Math.max(0,Math.min(255,(l+(p[i+2]-l)*sat)*b));
 }
 k.putImageData(pixels,0,0);
 const out=[d,[0,0,w,h]];hdTintCache.set(cacheKey,out);
 if(hdTintCache.size>HD_TINT_LIMIT)hdTintCache.delete(hdTintCache.keys().next().value);
 return out;
}
function hdDraw(c,key,x,y,maxW,maxH,v=0,ground=false,stretch=false,shadow=false){
 const a=hdTint(key,v);if(!a)return false;
 const [im,[sx,sy,sw,sh]]=a,k=Math.min(maxW/sw,maxH/sh),w=stretch?maxW:Math.max(1,Math.round(sw*k)),h=stretch?maxH:Math.max(1,Math.round(sh*k));
 c.save();c.imageSmoothingEnabled=false;
 if(shadow){c.fillStyle='#211b1b44';c.beginPath();c.ellipse(x+1,y,Math.max(2,w*.42),Math.max(2,Math.min(7,w*.12)),0,0,Math.PI*2);c.fill()}
 c.drawImage(im,sx,sy,sw,sh,Math.round(x-w/2),Math.round(ground?y-h/2:y-h),Math.round(w),Math.round(h));c.restore();return true
}
function detailConstructionKey(g,v=0){
 if(g.mystic)return g.key;
 if(!HD_LEGACY_BOXES[g.key])return null;
 let key='legacy_'+g.key;
 if(v%2&&['barrel','crate','sack'].includes(g.key))key+='Alt';
 return key;
}
function drawFurnishingConstructionDetail(c,g,d){
 const v=d.variant||0,key=detailConstructionKey(g,v);if(!key)return false;
 const box=g.mystic?HD_MYSTIC_BOXES[Number(g.key.slice(6))]:HD_LEGACY_BOXES[g.key];if(!box)return false;
 return hdDraw(c,key,0,g.ground?0:2,box[0],box[1],g.mystic?0:[0,1,2,4,7,9][v%6],!!g.ground,false,!g.small&&!g.ground);
}
function detailedFixtureKey(p){
 const v=p.variant||0,type=p.type;
 if(type==='table'){
  if(p.visual==='forge'||v===17)return 'special_forge';
  if(p.visual==='leatherdesk'||v===18)return 'special_leather';
  if(p.visual==='tailordesk'||v===19)return 'special_loom';
  if(p.visual==='desk'||v===15||v===16)return v===16?'special_scholar':'extra_desk';
  if(p.visual==='feastTable')return 'special_feast';
 }
 if(type==='bench'&&(p.visual==='cushionBench'||v%3===1))return 'special_bench';
 if(type==='shelf'&&(p.visual==='shelfAlt'||v%3===0))return 'special_shelf';
 if(type==='cabinet'&&(p.visual==='pantry'||v>=6))return 'special_pantry';
 if(type==='rug'&&v%2)return 'special_rug';
 if(type==='lamp'&&!p.wallMounted)return 'special_crystalLamp';
 if(type==='lamp'&&p.wallMounted)return 'furn_wallLamp';
 return HD_DEFAULT_WIDTH[type]?'furn_'+type:null;
}
function drawDetailedHearthFixture(c,p,t){
 if(p.decor==null||p.decor<0||p.decor>=ARCH_ORIGINAL_COUNT)return false;
 let key=detailedFixtureKey(p);if(!key)return false;
 // Existing furniture size is the source of truth, independent of the
 // architecture slider (which is applied by drawArchitectObject).
 let w=p.size||p.w||HD_DEFAULT_WIDTH[p.type],h=HD_HEIGHT_CAP[p.type]||w;
 if(p.type==='rug'){
  w=p.w||p.size||80;h=p.h||Math.round(w*.58);
  if(p.vertical)[w,h]=[h,w];
  return hdDraw(c,key,p.x,p.y,w,h,p.variant,true,true,false);
 }
 if(p.type==='curtain')w=p.w||w;
 if(p.type==='lamp'&&p.wallMounted)h=35;
 // Match older furnishing widths, cap tall silhouettes while protecting
 // proportion. The compact miniature anvil and books remain miniature.
 h=Math.min(h,Math.max(w*1.66,25));
 if(p.type==='bench'&&w>70){h=Math.max(h,Math.min(63,w*.42));return hdDraw(c,key,p.x,p.y,w,h,p.variant,false,true,!!(p.fw&&p.fd))}
 return hdDraw(c,key,p.x,p.y,w,h,p.variant,false,false,!!(p.fw&&p.fd)&&!p.wallMounted);
}
function drawDetailedOrnament(c,p){
 const shape=p.shape||'dagger',box=HD_ORNAMENT_BOX[shape];if(!box)return false;
 const key='orn_'+shape;if(!hdAtlasEntry(key))return false;
 const t=p.archTurn||0;c.save();c.translate(Math.round(p.x),Math.round(p.archDrawY??p.y));
 if(t%2)c.scale(.78,1);if(t>=2)c.scale(-1,1);
 // Flower pots keep their blooming contents, using the already detailed wildflowers.
 if(shape==='pot'&&wildDetailReady()){
  const flower=CONSTRUCTION_BY_KEY.get('wild'+(21+(p.variant||0)%7));
  if(flower){c.save();c.translate(0,-10);drawWildlandDetail(c,{...flower,w:18,d:10});c.restore()}
 }
 const ok=hdDraw(c,key,0,1,box[0],shape==='pot'?17:box[1],HD_ORNAMENT_TONES[(p.variant||0)%8],false,false,['table','chair','stool'].includes(shape));
 c.restore();return ok
}
