"use strict";
/* Living companions: pose banks, distance-linked gait, real directional banks,
   attack poses and exclusively cosmetic event-driven ability effects.
   Base pet combat, positioning, attack range and cooldowns are unchanged. */
const petMotionAtlas=new Image(),petArtFallback=petArt;
const PET_STRIDE={wolf:56,panther:58,bear:60,tortoise:42,elk:60,fox:52,beetle:43,serpent:48};
const PET_FLAP={raven:3.4,drake:2.7,hawk:3.1,bat:4.4,owl:2.6};
const PET_ATTACK_MOTION={raven:[.36,7],wolf:[.38,9],panther:[.43,12],bear:[.48,8],drake:[.47,7],tortoise:[.42,5],hawk:[.34,8],elk:[.45,10],fox:[.34,8],bat:[.32,6],beetle:[.36,6],serpent:[.40,8],owl:[.46,6]};
let petVisualEvents=[];
function livingPetReady(){return petMotionAtlas.complete&&petMotionAtlas.width>0}
function resetPetVisual(p=pet){petVisualEvents=[];if(p){p.motionTime=0;p.gait=0;p.attackLeft=0;p.attackDuration=0;p.attackDir=p.dir??2;p.attackAim=null;p.moving=false}}
function tickPetVisual(p,dt){if(!p)return;p.motionTime=(p.motionTime||0)+dt;p.attackLeft=Math.max(0,(p.attackLeft||0)-dt);for(let e of petVisualEvents)e.age+=dt;petVisualEvents=petVisualEvents.filter(e=>e.age<e.duration&&e.scene===scene)}
function advancePetGait(p,travel){if(!p||travel<=.015)return;p.gait=((p.gait||0)+travel/(PET_STRIDE[p.id]||55))%1}
function beginPetAttack(p,d,foe){
 if(!p||!foe)return;let duration=PET_ATTACK_MOTION[d.id]?.[0]||.4;let ax=foe.x-p.x,ay=foe.y-p.y,len=Math.hypot(ax,ay)||1;face(p,ax,ay);
 p.attackLeft=duration;p.attackDuration=duration;p.attackDir=p.dir;p.attackAim={x:ax/len,y:ay/len};p.attackDistance=Math.min(len,PET_ATTACK_MOTION[d.id]?.[1]||8);
 queuePetVisual(d.id,foe,false)
}
function queuePetVisual(id,target,special=true){
 if(!pet||typeof scene==="undefined"||!scene||!target||!Number.isFinite(target.x)||!Number.isFinite(target.y)||!PET_BY_ID.has(id))return;
 // Real game triggers only; these visuals never deal damage or grant resources.
 let duration=special?(id==="bear"||id==="tortoise"||id==="owl"?1.05:.72):.34;
 petVisualEvents.push({id,special,scene,age:0,duration,ox:pet.x,oy:pet.y-(PET_BY_ID.get(id).fly?21:8),x:target.x,y:target.y-9,dir:pet.dir});
 if(petVisualEvents.length>32)petVisualEvents.splice(0,petVisualEvents.length-32)
}
function motionPose(id,key){return PET_MOTION_RECTS[id]?.[key]||null}
// Draw transparent pose at a world-foot anchor. Generated frames use a
// shared body scale (not independently fitted boxes) to avoid body resizing.
function drawMotionPose(c,id,key,x,y,scale=1,flip=false){
 let f=motionPose(id,key);if(!f)return false;
 let [sx,sy,sw,sh,w,h,ax,ay]=f;
 c.save();c.translate(Math.round(x),Math.round(y));if(!!flip!==!!f[8])c.scale(-1,1);c.imageSmoothingEnabled=false;
 c.drawImage(petMotionAtlas,sx,sy,sw,sh,-Math.round(ax*scale),-Math.round(ay*scale),Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)));c.restore();return true
}
// Front/rear locomotion uses separately keyed animated distal limbs. The
// torso/head is stable and each near/far foot rises on the opposite beat.
function drawAxialGround(c,id,key,x,y,scale,gait,moving,attack,breathe){
 let f=motionPose(id,key);if(!f)return false;
 let [sx,sy,sw,sh,w,h,ax,ay]=f,serpent=id==="serpent";
 c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;
 let cx=-Math.round(ax*scale),cy=-Math.round(ay*scale),W=Math.round(w*scale),H=Math.round(h*scale);
 let pulse=Math.sin(gait*Math.PI*2),lift=attack?Math.round(2*scale):Math.round(Math.max(0,breathe)*scale);if(f[8])c.scale(-1,1);
 if(serpent){
  // Coils propagate a lateral wave rather than inventing legs.
  let n=9;for(let i=0;i<n;i++){let a=Math.round(sh*i/n),b=Math.round(sh*(i+1)/n),dy=Math.round(H*i/n),ey=Math.round(H*(i+1)/n);let dx=moving?Math.round(Math.sin(gait*Math.PI*2-i*.67)*scale*2*(i/n)):0;c.drawImage(petMotionAtlas,sx,sy+a,sw,b-a,cx+dx,cy+dy-lift,W,ey-dy)}
 }else{
  let cut=id==="tortoise"?.70:id==="beetle"?.57:id==="elk"?.66:.65,srcCut=Math.round(sh*cut),dstCut=Math.round(H*cut);
  // Draw lower half left and right as two independently articulated limb
  // groups. Overlap the seam by 1px beneath the upper body.
  for(let j=0;j<2;j++){let a=Math.floor(sw*j/2),b=Math.floor(sw*(j+1)/2),dx=Math.floor(W*j/2),end=Math.floor(W*(j+1)/2);
   let step=moving?Math.round(((j===0?pulse:-pulse)>0?Math.abs(pulse):0)*scale*2.5):0;
   let spread=moving?Math.round(Math.sin(gait*2*Math.PI+(j?Math.PI:0))*scale*.65):0;
   c.drawImage(petMotionAtlas,sx+a,sy+srcCut-1,b-a,sh-srcCut+1,cx+dx+(j===0?-spread:spread),cy+dstCut-step,end-dx,Math.max(1,H-dstCut+1));
  }
  c.drawImage(petMotionAtlas,sx,sy,sw,srcCut+1,cx,cy-lift,W,dstCut+1+lift);
 }
 c.restore();return true
}
// Front/rear birds and dragons flap both wings around fixed shoulder joints;
// their body and head stay stationary relative to the flight anchor.
function drawAxialFlight(c,id,key,x,y,scale,phase,attack){
 let f=motionPose(id,key);if(!f)return false;let [sx,sy,sw,sh,w,h,ax,ay]=f;
 c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;
 let W=Math.round(w*scale),H=Math.round(h*scale),cx=-Math.round(ax*scale),cy=-Math.round(ay*scale);
 let left=Math.floor(sw*.405),right=Math.ceil(sw*.595),dl=Math.round(W*.405),dr=Math.round(W*.595);
 let angle=Math.sin(phase*2*Math.PI)*(id==="bat"?.53:id==="drake"?.42:.48);
 for(let j=0;j<2;j++){let start=j?right:left*0,end=j?sw:left,dx=j?dr:0,ex=j?W:dl,pivotX=cx+(j?dr:dl),pivotY=cy+H*.48;
  c.save();c.translate(pivotX,pivotY);c.rotate((j?-1:1)*angle);c.scale(1-.09*Math.abs(angle),1);c.drawImage(petMotionAtlas,sx+start,sy,end-start,sh,cx+dx-pivotX,cy-pivotY,ex-dx,H);c.restore()
 }
 // A stable central body hides wing-root seams.
 c.drawImage(petMotionAtlas,sx+left-1,sy,right-left+2,sh,cx+dl-1,cy,dr-dl+2,H);
 if(attack){let k=Math.sin(Math.PI*attack);c.globalAlpha=k*.23;c.fillStyle=PET_BY_ID.get(id).color;c.fillRect(cx+Math.round(W*.47),cy+Math.round(H*.51),Math.max(1,Math.round(3*scale)),Math.max(1,Math.round(3*scale)))}
 c.restore();return true
}
petArt=function(c,x,y,id,phase=0,dir=1,scale=1,moving=false,side=1,state=null){
 let d=PET_BY_ID.get(id)||PET_BY_ID.get("raven"),M=PET_MOTION_RECTS[d.id];if(!livingPetReady()||!M){petArtFallback(c,x,y,id,phase,dir,scale,moving,side);return}
 let flight=d.fly,t=state?.motionTime??(Number.isFinite(phase)?phase/5:0),gait=state?.gait??((phase*.21)%1+1)%1,attack=state?.attackLeft>0?1-state.attackLeft/Math.max(.001,state.attackDuration):null;
 if(attack!=null)dir=state.attackDir??dir;let turn=dir===3,axis=dir===0||dir===2,key=dir===0?"north":"south",breathe=(Math.sin(t*Math.PI*1.3)+1)*.5;
 let p=PET_ATTACK_MOTION[d.id]||[.4,7],aim=state?.attackAim||direction(dir),lunge=attack!=null?Math.sin(Math.PI*clamp(attack,0,1))*Math.min(p[1],state?.attackDistance??p[1]):0;
 let bx=Math.round(x),by=Math.round(y);
 // Plane position is always fixed. Only the visual torso lunges; no hitbox,
 // collision, speed, or damage changes.
 c.save();pe(c,bx,by,Math.max(4,d.artW*.28*scale),Math.max(2,scale*3),flight?"#16182158":"#18151c68");
 let X=bx+Math.round(aim.x*lunge*scale),Y=by+Math.round(aim.y*lunge*.60*scale);
 if(flight){let f=(t*(PET_FLAP[d.id]||3.1))%1,bob=Math.round(Math.sin(f*Math.PI*2)*.85*scale),dive=attack!=null?Math.round(3*Math.sin(attack*Math.PI)*scale):0;Y-=Math.round(9*scale)+bob-dive;
  if(axis){
   if(attack!=null&&attack<.77&&M[key+"Attack"])drawMotionPose(c,d.id,key+"Attack",X,Y,scale);
   else if(M[key+"A"]&&M[key+"B"]){let k=f<.23?key+"A":f<.39?key:f<.72?key+"B":f<.87?key:key+"A";drawMotionPose(c,d.id,k,X,Y,scale)}
   else drawAxialFlight(c,d.id,key,X,Y,scale,f,attack??0)
  }else drawMotionPose(c,d.id,attack!=null&&attack<.77?"attack":f<.49?"strideA":"strideB",X,Y,scale,turn)
 }else if(attack!=null&&attack<.78){
  let k=axis?key+"Attack":"attack";if(!drawMotionPose(c,d.id,k,X,Y,scale,turn))drawAxialGround(c,d.id,key,X,Y,scale,gait,false,true,0)
 }else if(moving){
  let suffix=gait<.5?"A":"B",f=(gait*2)%1;
  if(axis){
   if(M[key+suffix]){
    // Independent authored opposite contact poses, with a neutral
    // passing frame when the limbs cross (not used by the slithering snake).
    let frame=d.id!=="serpent"&&f>.84?key:key+suffix;drawMotionPose(c,d.id,frame,X,Y,scale);
   }else drawAxialGround(c,d.id,key,X,Y,scale,gait,true,false,0)
  }else{
   let k="stride"+suffix;if(d.id==="serpent")drawMotionPose(c,d.id,k,X,Y,scale,turn);
   else if(f>.48&&f<.76){c.save();c.translate(X,Y);if(turn)c.scale(-1,1);drawAxialGround(c,d.id,k,0,0,scale,gait,true,false,0);c.restore()}
   else drawMotionPose(c,d.id,k,X,Y,scale,turn)
  }
 }else if(axis){
  drawAxialGround(c,d.id,key,X,Y,scale,0,false,false,breathe);
 }else if(d.id==="serpent"){
  // Serpents coil at rest and uncoil in the authored movement frames.
  let r=WILD_PET_RECTS[d.id],w=Math.round(d.artW*scale),h=Math.round(d.artH*scale),bh=Math.round(h+Math.max(0,breathe-.62)*2*scale);
  if(wildPetReady()&&r){c.save();c.translate(X,Y);if(turn)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(wildPetAtlas,...r,-Math.floor(w/2),-bh,w,bh);c.restore()}
  else drawMotionPose(c,d.id,"strideB",X,Y,scale,turn)
 }else{
  // Same illustrated body at a stop and at a step. Torso breathes
  // independently; feet and ground shadow stay fixed.
  c.save();c.translate(X,Y);if(turn)c.scale(-1,1);drawAxialGround(c,d.id,"strideB",0,0,scale,0,false,false,breathe);c.restore()
 }c.restore()
};
function drawPetActor(c,p){
 if(!p)return;petArt(c,p.x,p.y,p.id,p.phase||0,p.dir??2,1,!!p.moving,p.side||1,p);
 if(p.id==="elk"&&p.moving&&player&&!inCombat()){
  let t=p.motionTime||0,col="#80d4c9",aim=direction(p.dir);c.save();c.globalAlpha=.48;for(let i=0;i<3;i++){let len=4+i*6+(t*18)%5;rect(c,p.x-aim.x*len+(i%2?3:-3),p.y-aim.y*len,2,1+i%2,col)}c.restore()
 }
}
function drawPetVisuals(c){
 for(let e of petVisualEvents){
  if(e.scene!==scene)continue;let k=clamp(e.age/e.duration,0,1),alpha=(1-k)*.88,col=PET_BY_ID.get(e.id).color,x=e.x,y=e.y,ox=e.ox,oy=e.oy,d=e.id;
  c.save();c.globalAlpha=alpha;c.lineWidth=1.5;c.strokeStyle=col;c.fillStyle=col;
  let circle=(r,aspect=.68)=>{c.beginPath();c.ellipse(x,y,r,r*aspect,0,0,Math.PI*2);c.stroke()},spark=(a,b,r)=>{rect(c,a-r,b,2*r+1,1,col);rect(c,a,b-r,1,2*r+1,col)};
  if(!e.special){
   if(PET_BY_ID.get(d).fly){let t=Math.min(1,k*2.1),a=ox+(x-ox)*t,b=oy+(y-oy)*t;rect(c,a-1,b-1,3,3,col);if(d==="drake")rect(c,a-3,b,3,2,"#e9864a")}
   else{let a=Math.atan2(y-oy,x-ox),r=d==="bear"?12:d==="panther"?10:8;c.beginPath();c.arc(x,y,r,a+Math.PI-.55,a+Math.PI+.55);c.stroke();if(d==="wolf"||d==="fox"||d==="serpent"){rect(c,x-3,y-3,2,3,col);rect(c,x+2,y-2,2,3,col)}}
  }else if(d==="drake"){
   for(let i=0;i<7;i++){let a=i*2.39+k,rad=k*26;rect(c,x+Math.cos(a)*rad,y+Math.sin(a)*rad*.7-5,3,4,"#f4a45d");rect(c,x+Math.cos(a)*rad,y+Math.sin(a)*rad*.7-2,2,2,"#ffe1a0")}
   c.strokeStyle="#f79b4d";c.beginPath();c.moveTo(ox,oy);c.lineTo(x,y);c.stroke()
  }else if(d==="bear"||d==="fox"){
   c.strokeStyle=d==="bear"?"#d3b478":"#e9a163";circle(13+k*13);for(let i=0;i<6;i++){let a=i*Math.PI/3;vhDiamond(c,x+Math.cos(a)*(15+k*12),y+Math.sin(a)*(10+k*8),2,3,col)}
  }else if(d==="tortoise"||d==="beetle"||d==="owl"){
   for(let i=0;i<7;i++){let a=i*2.399+k*2,r=8+k*14;spark(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*.64-k*10),d==="tortoise"?2:3)}
   circle(10+k*13,.58)
  }else if(d==="hawk"){
   c.strokeStyle="#b6e3fa";c.lineWidth=1.7;c.beginPath();c.moveTo(ox,oy);for(let i=1;i<6;i++){let a=i/6;c.lineTo(ox+(x-ox)*a+(i%2?5:-5),oy+(y-oy)*a+(i%2?-4:4))}c.lineTo(x,y);c.stroke();spark(x,y,4)
  }else if(d==="bat"){for(let i=0;i<3;i++){c.globalAlpha=alpha*(1-i*.22);circle(7+k*22+i*5,.8)}}
  else if(d==="serpent"){for(let i=0;i<5;i++){let a=i*2.4;rect(c,x+Math.sin(a)*k*13,y-k*11+Math.cos(a)*8,2,3,"#a4d66d")}}
  else if(d==="wolf"||d==="panther"){c.strokeStyle=d==="wolf"?"#d56d60":"#c5a3ed";c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-7+i*5,y-8);c.lineTo(x-1+i*5,y+3);c.stroke()}}
  c.restore()
 }
}
petMotionAtlas.onload=()=>{refreshWildPetCanvases()};
petMotionAtlas.src=PET_MOTION_PNG;

let lastPetPreview=-10;
function tickPetPreviewAnimation(){
 if(!livingPetReady()||typeof panel==="undefined"||!["title","companions","newCompanion"].includes(panel)||clock-lastPetPreview<.13)return;
 lastPetPreview=clock;
 for(let e of document.querySelectorAll("[data-petpreview]")){let c=e.getContext("2d");if(c){c.clearRect(0,0,e.width,e.height);petArt(c,30,50,e.dataset.petpreview,clock*5,1)}}
 for(let e of document.querySelectorAll("[data-wild-preview]")){if(e.dataset.wildLocked==="1")continue;let c=e.getContext("2d");if(c){c.clearRect(0,0,e.width,e.height);petArt(c,34,51,e.dataset.wildPreview,clock*5,1,1.33)}}
 if(panel==="newCompanion"){let e=document.getElementById("bondPreview");if(e&&scene?.wildCompanion){let c=e.getContext("2d");if(c){c.clearRect(0,0,e.width,e.height);petArt(c,75,86,scene.wildCompanion,clock*5,1,2.5)}}}
}
