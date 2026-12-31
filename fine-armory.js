"use strict";
// Original high-density armory painting. Coordinates remain in world units;
// actual cosmetic artwork is sampled at three pixels per original art pixel.
const FINE_SCALE=3,FINE_PAD=24,FINE_W=108,FINE_H=94;
const ELEMENTAL_PALETTES=[
 ['#221b1d','#69382c','#e0ac76','#bc8c4f','#ff7a36','fire'],
 ['#15232c','#436b83','#d3e8e7','#829fa8','#7fdbff','frost'],
 ['#24171b','#a0442a','#ffdb9c','#c79750','#ff9c36','fire'],
 ['#16212d','#58899e','#f3ffff','#adb8ba','#68dcff','frost']
];
const ELEMENTAL_WEAPONS={
 berserker:[['Cindermaw Cleavers','beard',7.3,1.85],['Glacierbite Crescents','crescent',7.2,1.85],['Surtur’s Twin Furnaces','double',8.6,2.00],['Fang of the Polar Titan','jotunbreaker',8.3,2.00]],
 archer:[['Scorchwing Longbow','ember',3,1.38],['Silverpine Warbow','rime',2,1.40],['Dawn of the Firelands','solar',3,1.55],['Winterstar Greatbow','glacier',3,1.56]],
 templar:[['Ember Bastion','bastion',5.8,1.65],['Rimebound Verdict','anvil',5.9,1.65],['Crown of the Furnace','crown',6.5,1.88],['Glacial Citadel','tower',6.5,1.82]],
 rogue:[['Ashfang Dirks','fang',2.8,1.85],['Hoarfrost Stilettos','needle',2.65,2.05],['Twin Dragon Razors','soulreaper',3.4,2.10],['Sablewinter Sabres','curve',3.2,2.15]],
 sorcerer:[['Cinder Oracle','brazier',5,1.25],['Frostspire Scepter','spire',4.9,1.30],['Heart of the Inferno','sun',6.1,1.37],['Crown of Deep Winter','wintercrown',6.2,1.40]],
 knight:[['Volcanic Oathblade','fracture',3.9,1.38],['Frostglass Claymore','crystal',3.65,1.40],['Sundering Dawn','dirgeblade',4.2,1.55],['Winter’s Final Edict','fork',4.0,1.52]],
 cleric:[['Ashen Sanctifier','flange',4.8,1.62],['Frost Reliquary','reliquary',4.7,1.65],['Sunheart Benediction','seraph',5.9,1.78],['Halo of the Northern Star','palesaint',5.8,1.80]]
};
// Data construction runs once before save validation; new IDs never affect
// the identity or rolled rarity of an existing appearance.
function makeElementalSkins(){
 return Object.entries(ELEMENTAL_WEAPONS).flatMap(([classId,items])=>items.map(([name,profile,width,reach],i)=>{
  let [dark,mid,light,trim,glow,fx]=ELEMENTAL_PALETTES[i],rarity=i<2?4:6,design={title:name,profile,width,reach,mat:0};
  if(classId==='archer'){let top=[[[0,0],[3,-6],[4,-12],[-1,-19],[-6,-22],[-8,-19]],[[0,0],[2,-6],[1,-13],[-4,-20],[-10,-23],[-9,-19]],[[0,0],[5,-6],[7,-13],[3,-20],[-6,-25],[-11,-22]],[ [0,0],[5,-7],[3,-14],[-4,-23],[-10,-27],[-13,-22]]][i];
   design={...design,top,bottom:top.map(([x,y])=>[x,-y]),style:i%2?'prism':'lava',detail:['embers','shards','wings','crowns'][i]};
  }
  return {id:'elemental:'+classId+':'+i,classId,slot:'Weapon skin',name,color:glow,rarity,tier:i<2?2:3,variant:i,value:rarity===4?1000:1800,elemental:true,elementalStyle:i,elementalArt:{name,dark,mid,light,trim,glow,fx,texture:fx,hood:false,design}};
 }));
}
const fineArtCache=new Map();
function fineRGB(hex,to,amt){return '#'+artMix(colorRGB(hex),colorRGB(to),amt).map(v=>v.toString(16).padStart(2,'0')).join('')}
function finePath(c,pts){c.beginPath();for(let [i,[x,y]] of pts.entries())i?c.lineTo(x,y):c.moveTo(x,y);c.closePath()}
function fineStroke(c,pts,col,w=.38){c.beginPath();for(let [i,[x,y]] of pts.entries())i?c.lineTo(x,y):c.moveTo(x,y);c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
function fineGem(c,x,y,r,s,tick=0){let pts=[[x,y-r],[x+r*.76,y],[x,y+r],[x-r*.76,y]],g=c.createLinearGradient(x-r,y-r,x+r,y+r);g.addColorStop(0,s.light);g.addColorStop(.45,s.glow);g.addColorStop(1,s.dark);finePath(c,pts);c.fillStyle=g;c.fill();c.strokeStyle=s.trim;c.lineWidth=.26;c.stroke();fineStroke(c,[[x,y-r*.78],[x,y+r*.7]],s.light,.22)}
function fineMetal(c,pts,s,width,centerY=0){
 let g=c.createLinearGradient(-width,centerY,width,centerY);g.addColorStop(0,s.dark);g.addColorStop(.13,s.light);g.addColorStop(.24,s.mid);g.addColorStop(.50,s.dark);g.addColorStop(.63,s.mid);g.addColorStop(.86,s.light);g.addColorStop(1,s.dark);
 finePath(c,pts);c.fillStyle=g;c.fill();c.strokeStyle=fineRGB(s.dark,'#11151b',.5);c.lineJoin='round';c.lineWidth=.65;c.stroke();
 c.save();finePath(c,pts);c.clip();fineStroke(c,pts.concat([pts[0]]),s.light,.32);c.restore()
}
function fineMotif(c,x,y,r,s,mode){
 c.save();c.translate(x,y);let col=s.trim;
 if(mode===0){fineStroke(c,[[-r,-r],[0,0],[-r,r],[r,r],[0,0],[r,-r],[-r,-r]],col,.28)}
 else if(mode===1){for(let a=0;a<6;a++){let t=a*Math.PI/3;fineStroke(c,[[0,0],[Math.cos(t)*r,Math.sin(t)*r]],col,.28)}}
 else if(mode===2){fineStroke(c,[[-r,0],[0,-r],[r,0],[0,r],[-r,0]],col,.32);fineGem(c,0,0,r*.43,s)}
 else {fineStroke(c,[[-r,r],[-r,-r],[0,0],[r,-r],[r,r]],col,.26)}
 c.restore()
}
function fineAura(c,pts,s,tick,elemental){
 if(!s.fx)return;let count=elemental?10:3;
 c.save();for(let i=0;i<count;i++){let p=pts[(i*5+tick)%pts.length],k=(i%3)*.25+.2,dx=Math.sin(i*3.1+tick)*1.4,dy=Math.cos(i*4.3+tick)*1.7;c.globalAlpha=elemental?.65:.32;fineStroke(c,[p,[p[0]+dx,p[1]+dy]],s.glow,elemental?.48:.28);if(elemental){c.fillStyle=s.light;c.fillRect(p[0]+dx,p[1]+dy,k,k)}}c.restore()
}
function fineBlade(c,d,q,s,len,tick){
 let large=d.elemental,reach=Math.min(large?(d.classId==='knight'?27:17):(d.classId==='knight'?19:12),len*q.reach),start=d.classId==='knight'?1.4:.65,L=reach-start,w=q.width;
 if(large)reach=Math.max(reach,d.classId==='knight'?24:14),L=reach-start;
 let prof=ARMORY_BLADE_PROFILES[q.profile]||ARMORY_BLADE_PROFILES.straight,pts=prof.map(([u,v])=>[u*w,start+v*L]);
 fineStroke(c,[[0,-2.6],[0,start]],s.dark,2);fineStroke(c,[[0,-2.4],[0,start]],'#77624d',1.35);for(let v=-2.2;v<start;v+=.63)fineStroke(c,[[-.72,v],[.72,v+.27]],s.trim,.28);
 fineGem(c,0,-2.6,.85,s);
 fineMetal(c,pts,s,w);
 c.save();finePath(c,pts);c.clip();fineStroke(c,[[0,start+.5],[0,start+L*.82]],s.dark,.8);
 fineStroke(c,[[-.34,start+.8],[-.34,start+L*.80]],large?s.glow:s.trim,.36);
 fineStroke(c,[[.3,start+1],[.12,start+L*.85]],s.light,.24);
 for(let i=0;i<(large?6:3);i++){let v=start+L*(.20+i*(large?.10:.18));fineMotif(c,0,v,Math.min(w*.40,.8),s,(i+d.variant)%4)}
 if(large&&d.elementalStyle%2===0){for(let i=0;i<3;i++){let v=start+L*(.20+i*.23);fineStroke(c,[[-w*.65,v],[0,v+1.3],[-w*.4,v+3.1]],s.glow,.32)}}
 c.restore();
 let g=w+(d.classId==='knight'?1.4:.85);
 fineMetal(c,[[-g,start-.2],[-g*.85,start+1.15],[-g*.25,start+.62],[0,start+.16],[g*.25,start+.62],[g*.85,start+1.15],[g,start-.2],[g*.71,start-.65],[-g*.71,start-.65]],s,g);
 fineGem(c,0,start,.85,s,tick);if(large||d.frostSet)for(let side of [-1,1])fineGem(c,side*g*.74,start,.46,s);
 if(d.guildSkin==='thiefDaggers'){for(let i=0;i<4;i++){let y=start+L*(.34+i*.17),x=w*.72;fineStroke(c,[[x,y],[x+.3,y+.9],[x+.35,y+1.55]],'#70a945',.48);fineGem(c,x+.35,y+1.55,.34,{...s,glow:'#85e36d'})}}
 fineAura(c,pts,s,tick,large)
}
function fineHead(c,d,q,s,len,tick,icon){
 let axe=d.classId==='berserker',staff=d.classId==='sorcerer',large=d.elemental,reach=len*q.reach;
 if(large)reach=Math.max(reach,staff?17:axe?10.5:9.0);
 let tail=staff?(icon?-10:-4.5):-2.25,hs=q.width*(axe?1.12:staff?.96:.95),vs=hs*(staff?1.02:axe?.82:.80);
 fineStroke(c,[[0,tail],[0,reach]],s.dark,2.55);let shaft=c.createLinearGradient(-1.2,0,1.2,0);shaft.addColorStop(0,s.dark);shaft.addColorStop(.28,'#b39a77');shaft.addColorStop(.55,'#655140');shaft.addColorStop(1,s.dark);c.fillStyle=shaft;c.fillRect(-1.05,tail,2.1,reach-tail);
 for(let i=tail+.65;i<Math.min(reach-vs,tail+6);i+=.70){fineStroke(c,[[-1,i],[1,i+.35]],s.trim,.28)}
 fineGem(c,0,tail,.82,s);
 let shape=ARMORY_HEAD_PROFILES[q.profile]||ARMORY_HEAD_PROFILES.block;
 if(axe&&large){
  // Long swept cutting edges, shaped beard and a distinct socket/spike.
  shape=[
   [[-.55,-.38],[-.16,-.28],[.15,-.44],[.92,-1.08],[1.22,-.65],[1.27,.06],[1.04,.86],[.58,1.17],[.39,.62],[.64,.46],[.21,.17],[-.20,.35],[-.65,.22],[-.91,-.07]],
   [[-.63,-.22],[-.15,-.30],[.31,-.62],[.58,-1.09],[1.04,-.97],[1.27,-.33],[1.24,.34],[.88,.94],[.38,1.07],[.60,.54],[.45,.17],[.10,.29],[-.71,.30],[-1.03,.03]],
   [[-1.23,-.9],[-.82,-.43],[-.30,-.15],[-.13,-.47],[.13,-.47],[.30,-.15],[.82,-.43],[1.23,-.9],[1.36,-.2],[1.11,.68],[.66,1.04],[.57,.58],[.16,.23],[-.16,.23],[-.57,.58],[-.66,1.04],[-1.11,.68],[-1.36,-.2]],
   [[-1.30,-.88],[-.77,-.61],[-.30,-.20],[0,-.62],[.30,-.20],[.77,-.61],[1.30,-.88],[1.17,-.15],[1.34,.41],[.92,.94],[.51,1.08],[.60,.60],[.10,.34],[0,.64],[-.10,.34],[-.60,.60],[-.51,1.08],[-.92,.94],[-1.34,.41],[-1.17,-.15]]
  ][d.elementalStyle];
 }
 let pts=shape.map(([u,v])=>[u*hs,reach+v*vs]);
 fineMetal(c,pts,s,hs,reach);
 c.save();finePath(c,pts);c.clip();
 for(let side of [-1,1]){
  let edge=side*hs;
  fineStroke(c,[[edge*.91,reach-vs*.58],[edge*.82,reach],[edge*.65,reach+vs*.53]],s.light,.44);
  fineStroke(c,[[edge*.48,reach-vs*.48],[edge*.63,reach-vs*.03],[edge*.40,reach+vs*.48]],large?s.glow:s.trim,large?.50:.30);
  if(large||d.tier>=3)for(let k=0;k<3;k++)fineMotif(c,edge*.66,reach-vs*.39+k*vs*.39,.62,s,(k+d.variant+1)%4);
 }
 if(d.frostSet&&q.profile!=='wintercrown'){
  // The undead collection retains skull relief and icy eyes.
  fineMetal(c,[[-1.5,reach-1.65],[-2,reach-.4],[-1,reach+1.6],[1,reach+1.6],[2,reach-.4],[1.5,reach-1.65]],s,2);
  for(let k of [-1,1])fineGem(c,k*.85,reach-.25,.35,s);
  fineStroke(c,[[-.6,reach+1],[.6,reach+1]],s.dark,.4)
 }else{fineGem(c,0,reach,Math.min(hs*.36,2.4),s,tick)}
 c.restore();
 if(['ring','orbit','moon','crown','wintercrown'].includes(q.profile)){
  for(let j=0;j<5;j++){let a=j*Math.PI*2/5;fineGem(c,Math.cos(a)*hs*.62,reach+Math.sin(a)*vs*.61,.6,s)}
 }
 fineStroke(c,[[-1.2,reach-vs-.5],[1.2,reach-vs-.5]],s.trim,.65);
 fineAura(c,pts,s,tick,large)
}
function fineBow(c,d,gx,gy,sign,attack,tick,icon=false){
 let q=archerDesign(d),s=archerMaterial(d);c.save();c.translate(gx,gy);c.scale(sign,1);if(d.elemental)c.scale(.58,.58);let end1=q.top.at(-1),end2=q.bottom.at(-1),draw=attack?[-14,-3]:[Math.min(end1[0],end2[0])+2,0];
 fineStroke(c,[end1,draw,end2],fineRGB(s.light,s.dark,.32),.31);
 if(attack){fineStroke(c,[draw,[9,-3]],s.trim,.38);finePath(c,[[9,-3],[6,-4.1],[6,-1.9]]);c.fillStyle=s.light;c.fill()}
 for(let limb of [q.top,q.bottom]){
  for(let i=0;i<limb.length-1;i++){let a=limb[i],b=limb[i+1],t=i/(limb.length-1),w=(q.width===3?2.5:q.width===2?1.9:1.3)*(1-.62*t);fineStroke(c,[a,b],s.dark,w*2+.55);fineStroke(c,[a,b],s.mid,w*1.55);fineStroke(c,[[a[0]+.48,a[1]],[b[0]+.48,b[1]]],s.light,w*.43);fineStroke(c,[[a[0]-.25,a[1]],[b[0]-.25,b[1]]],d.elemental?s.glow:s.trim,.40);
   if(i>0){fineGem(c,a[0],a[1],Math.max(.55,w*.52),s,tick);if(d.elemental||q.detail==='wings'||q.detail==='forks'||q.detail==='spikes'||q.detail==='frostWyrm'){
    let sg=Math.sign(a[1]),xx=a[0],yy=a[1],aura=d.elemental?1.15:.80;
    fineMetal(c,[[xx-1,yy+sg*1.8],[xx+1,yy-sg*1.3],[xx+5*aura,yy-sg*3.8],[xx+3*aura,yy+sg*.4]],s,4,yy);
    fineStroke(c,[[xx+.4,yy],[xx+3.5*aura,yy-sg*2.5]],s.glow,.32)
   }}
  }
  fineAura(c,limb,s,tick,d.elemental)
 }
 fineStroke(c,[[0,-2.5],[0,2.5]],s.dark,2.45);fineStroke(c,[[0,-2.5],[0,2.5]],'#80694e',1.5);for(let y=-2;y<=2;y+=.62)fineStroke(c,[[-.8,y],[.8,y+.23]],s.trim,.26);fineGem(c,0,0,.72,s,tick);c.restore()
}
function fineWeapon(c,d,rig,tick=0,icon=false){
 if(d.classId==='archer'){fineBow(c,d,rig[0],rig[1],rig[2],!!rig[3],tick,icon);return}
 let [gx,gy,tx,ty,flip]=rig,q=armoryDesign(d),s=armoryMaterial(d),dx=tx-gx,dy=ty-gy,len=Math.hypot(dx,dy)||1;
 c.save();c.translate(gx,gy);c.transform(-dy/len*flip,dx/len*flip,dx/len,dy/len,0,0);
 if(['knight','rogue'].includes(d.classId))fineBlade(c,d,q,s,len,tick);else fineHead(c,d,q,s,len,tick,icon);
 c.restore()
}
function fineRasterCanvas(r){let cv=imageCanvas(r.w,r.h),c=cv.getContext('2d'),im=c.createImageData(r.w,r.h);im.data.set(r.a);c.putImageData(im,0,0);return cv}
function fineCape(c,d,cx,cy,bank,tick,icon=false){
 // Re-evaluate the actual garment silhouette and embroidery on a 3x grid.
 let r=capeRaster(FINE_W*FINE_SCALE,FINE_H*FINE_SCALE,(d),(cx+FINE_PAD)*FINE_SCALE,(cy+FINE_PAD)*FINE_SCALE,bank,tick,FINE_SCALE,icon),a=r.a;
 for(let y=1;y<r.h-1;y++)for(let x=1;x<r.w-1;x++){let i=(y*r.w+x)*4;if(a[i+3]<200)continue;let n=skinHash(x,y,d.tier*97+d.variant),u=(x-(cx+FINE_PAD)*FINE_SCALE)/FINE_SCALE,t=(y-(cy+FINE_PAD)*FINE_SCALE)/FINE_SCALE;
  let fold=Math.sin((u+Math.sin(t*.33)*.65)/(1+t*.026)*1.7),ridge=Math.pow(Math.max(0,fold),5),crease=Math.pow(Math.max(0,-fold),3);
  let v=(n-.5)*10+((x+y)%3===0?3:-1)+(t>1?ridge*14-crease*11:0);for(let j=0;j<3;j++)a[i+j]=Math.max(0,Math.min(255,a[i+j]+v))}
 let cv=fineRasterCanvas(r);c.save();c.imageSmoothingEnabled=true;c.drawImage(cv,-FINE_PAD,-FINE_PAD,FINE_W,FINE_H);c.restore()
}
function fineBodyCanvas(a){return fineRasterCanvas({w:60,h:46,a})}
function fineCosmeticFrame(data,plain,n,row,weapon,cloak,raw,tick){
 let a=data.data,bank=Math.floor(row%30/10),attack=row%10===9,pose=bank*2+(attack?1:0),id=CLASSES[n].id,original=a.slice(),base=plain?.data;
 if(cloak&&base)for(let y=17;y<=42;y++)for(let x=0;x<60;x++){let i=(y*60+x)*4;if(Math.abs(raw[i]-base[i])+Math.abs(raw[i+1]-base[i+1])+Math.abs(raw[i+2]-base[i+2])>24||raw[i+3]!==base[i+3])a.set(base.subarray(i,i+4),i)}
 let rigs=id==='archer'?[ARCHER_GRIPS[pose]]:ARMORY_RIG[id][pose];
 if(weapon){if(id==='archer')eraseOriginalArcherBow(a,pose);else for(let rig of rigs)armoryErase(a,original,weapon,rig)}
 let cv=imageCanvas(FINE_W*FINE_SCALE,FINE_H*FINE_SCALE),c=cv.getContext('2d');c.scale(FINE_SCALE,FINE_SCALE);c.translate(FINE_PAD,FINE_PAD);c.imageSmoothingEnabled=false;
 let body=fineBodyCanvas(a),cx=0,cy=0;
 if(cloak){let [hx,hy]=HOOD_ANCHORS[id][pose];cx=bank===1?hx-4:hx;cy=Math.max(18,hy+8);if(bank!==2)fineCape(c,cloak,cx,cy,bank,tick)}
 c.drawImage(body,0,0);
 if(cloak){
  if(bank===2){fineCape(c,cloak,cx,cy,bank,tick);let retain=a.slice();for(let y=0;y<46;y++)for(let x=0;x<60;x++){if(y<cy+1||y>=42||Math.abs(x-cx)>11&&y<31||id==='templar'&&x<cx-7&&y>=19&&y<39)continue;retain[(y*60+x)*4+3]=0}c.drawImage(fineBodyCanvas(retain),0,0)}
  else{let m=archerMaterial(cloak);for(let x of bank===0?[cx-5,cx+5]:[cx+6])fineGem(c,x,cy+1,.62,m)}
  let hood=a.slice();archerHood(hood,original,cloak,pose,tick);for(let i=0;i<hood.length;i+=4){if(hood[i]===a[i]&&hood[i+1]===a[i+1]&&hood[i+2]===a[i+2]&&hood[i+3]===a[i+3])hood[i+3]=0}c.drawImage(fineBodyCanvas(hood),0,0)
 }
 if(weapon){for(let rig of rigs){if(id==='archer')fineWeapon(c,weapon,[...rig,attack],tick);else fineWeapon(c,weapon,rig,tick)}
  let hands=new Uint8ClampedArray(60*46*4);if(id==='archer')restoreArcherHand(hands,original,pose);else for(let rig of rigs)armoryRestoreHand(hands,original,rig);c.drawImage(fineBodyCanvas(hands),0,0)
 }
 return cv
}
function fineIconSource(d){
 let cached=fineArtCache.get(d.id);if(cached)return cached;
 let cv=imageCanvas(FINE_W*FINE_SCALE,FINE_H*FINE_SCALE),c=cv.getContext('2d');c.scale(FINE_SCALE,FINE_SCALE);c.translate(FINE_PAD,FINE_PAD);
 if(d.slot==='Cloak skin')fineCape(c,d,30,9,2,1,true);
 else if(d.classId==='archer')fineWeapon(c,d,[32,24,1,false],1,true);
 else {let blade=['knight','rogue'].includes(d.classId),staff=d.classId==='sorcerer';fineWeapon(c,d,blade?[26,40,36,14,1]:staff?[28,40,28,23,1]:[22,39,33,18,1],1,true)}
 let p=c.getImageData(0,0,cv.width,cv.height).data,x0=cv.width,x1=0,y0=cv.height,y1=0;
 for(let y=0;y<cv.height;y++)for(let x=0;x<cv.width;x++)if(p[(y*cv.width+x)*4+3]>45){x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)}
 let w=x1-x0+1,h=y1-y0+1;cached={cv,x0,y0,w,h};if(fineArtCache.size>=48)fineArtCache.delete(fineArtCache.keys().next().value);fineArtCache.set(d.id,cached);return cached
}
function drawFineCosmeticIcon(c,d){
 let cv=c.canvas;if(cv.width!==96||cv.height!==96){cv.width=96;cv.height=96;c=cv.getContext('2d')}cv.style?.setProperty('image-rendering','auto');
 c.clearRect(0,0,96,96);c.imageSmoothingEnabled=true;let r=fineIconSource(d),z=Math.min(81/r.w,82/r.h),w=r.w*z,h=r.h*z;
 if(r.w>0&&r.h>0)c.drawImage(r.cv,r.x0,r.y0,r.w,r.h,(96-w)/2,(90-h)/2,w,h);
 c.fillStyle=RARITIES[d.rarity][1];c.fillRect(82,82,10,10);c.fillStyle='#f5e9cf';c.fillRect(85,85,4,4)
}
