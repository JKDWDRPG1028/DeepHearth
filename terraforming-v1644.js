"use strict";
// Circular brush records are compact, shared by every character, and never
// change the original terrain raster or the permanent building geometry.
const TERRAFORM_RADII=Array.from({length:47},(_,i)=>4+i*2),TERRAFORM_MAX=4096,TERRAIN_BIN=96;
function validTerraformSave(s){
 let cuts=s.home.terrainCuts;if(cuts==null)return true;
 return Array.isArray(cuts)&&cuts.length<=TERRAFORM_MAX&&cuts.every(q=>q&&Number.isInteger(q.x)&&Number.isInteger(q.y)&&TERRAFORM_RADII.includes(q.r)&&q.x-q.r>=32&&q.y-q.r>=32&&q.x+q.r<=4384&&q.y+q.r<=3232)
}
function terrainBinKey(x,y){return Math.floor(x/TERRAIN_BIN)+1000*Math.floor(y/TERRAIN_BIN)}
function terrainBinAdd(map,obj,l,t,r,b){for(let y=Math.floor(t/TERRAIN_BIN);y<=Math.floor(b/TERRAIN_BIN);y++)for(let x=Math.floor(l/TERRAIN_BIN);x<=Math.floor(r/TERRAIN_BIN);x++){let k=x+y*1000;if(!map.has(k))map.set(k,[]);map.get(k).push(obj)}}
function initTerraform(s){
 s.terrainCuts=(save.home.terrainCuts??=[]).map(q=>({...q}));rebuildTerrainCuts(s,true);rebuildCustomBridges(s);return s
}
function rebuildTerrainCuts(s,initial=false){
 s.terrainCutBins=new Map();for(let q of s.terrainCuts||[])terrainBinAdd(s.terrainCutBins,q,q.x-q.r,q.y-q.r,q.x+q.r,q.y+q.r);
 s.terrainRevision=(s.terrainRevision||0)+1;if(s.fishMotion)for(const [key,f] of s.fishMotion){if(!homeWaterWet(s,f.x,f.y))s.fishMotion.delete(key);else f.path=[]}if(initial){runeFishNavigation=null;s.terrainNavDirty=false}else{s.terrainNavDirty=true}
}
function terraformCutWet(s,x,y){return !!s?.terrainCutBins?.get(terrainBinKey(x,y))?.some(q=>(x-q.x)**2+(y-q.y)**2<q.r*q.r)}
function homeWaterWet(s,x,y){return streamWet(x,y)||terraformCutWet(s,x,y)}
function rebuildCustomBridges(s){
 if(!s?.homestead)return;
 s.customBridgeBins=new Map();for(let p of s.props||[])if(p.bridgeModule&&!p.cellarStack&&!p.used&&!p.hidden){let b=archRect(p);terrainBinAdd(s.customBridgeBins,{p,...b},b.l,b.t,b.r,b.b)}
 s.terrainRevision=(s.terrainRevision||0)+1
}
function customBridgeDeck(s,x,y,skip=null){return !!s?.customBridgeBins?.get(terrainBinKey(x,y))?.some(q=>q.p!==skip&&x>=q.l-.1&&x<=q.r+.1&&y>=q.t-.1&&y<=q.b+.1)}
function naturalBridgeDeck(s,x,y){return bridgeDeck(s,x,y,-3)||rowDockDeck(s,x,y,-2)}
function terraformSubmergedProp(s,p){
 // Natural vegetation is not destroyed. Undo exposes it again. User-placed
 // decorations remain where they were, and fixed services are protected.
 return !!(s?.homestead&&!p.archPlaced&&['homesteadTree','homesteadFern','homesteadFlowers','homesteadStone','homesteadBankPlant','gardenTree','gardenBrush','gardenRock'].includes(p.type)&&terraformCutWet(s,p.x,p.y))
}
function terraCircleRect(q,l,t,r,b,pad=0){return Math.hypot(q.x-clamp(q.x,l,r),q.y-clamp(q.y,t,b))<q.r+pad}
function terraHitsBuilding(s,q){
 for(let r of s.rooms){if(!terraCircleRect(q,r.l,r.t,r.r,r.b,14))continue;if(rhInside(r,q.x,q.y))return true;
  for(let i=0;i<r.poly.length;i++)if(segmentDist(q.x,q.y,r.poly[i],r.poly[(i+1)%r.poly.length])<q.r+14)return true
 }return false
}
function terraCircleFits(s,q,actor=player){
 if(!s?.runehaven)return 'Terraforming is only available at the Hearth';
 if(q.x-q.r<32||q.y-q.r<32||q.x+q.r>(s.W-1)*32||q.y+q.r>(s.H-1)*32)return 'Keep the circle inside the map';
 if(s.terrainCuts.length>=TERRAFORM_MAX)return 'Terrain edit limit reached';
 if(actor&&Math.hypot(q.x-actor.x,q.y-actor.y)>240)return 'Move closer to the highlighted land';
 if(actor&&Math.hypot(q.x-actor.x,q.y-actor.y)<q.r+15)return 'Move outside the circle before carving';
 if(terraHitsBuilding(s,q))return 'Buildings and walls are protected';
 for(let b of s.river.bridges)if(b.vertical?terraCircleRect(q,b.x-b.half,b.top,b.x+b.half,b.bottom,14):terraCircleRect(q,b.left,b.y-b.half,b.right,b.y+b.half,14))return 'Existing crossings are protected';
 if(rowDockReserved(s,q.x,q.y,q.r+14))return 'The fishing dock is protected';
 let f=s.farm;if(f&&terraCircleRect(q,f.x-f.w/2,f.y-f.h/2,f.x+f.w/2,f.y+f.h/2,12))return 'The farm is protected';
 if(s.props.some(p=>!p.used&&(archService(p)||p.type==='cellarStairs'||p.pavingModule||p.archPlaced&&!p.bridgeModule&&p.fw>0)&&Math.hypot(p.x-q.x,p.y-q.y)<q.r+(p.pavingModule?Math.max(...archDims(p))/2+1:Math.max(16,...archDims(p).map(v=>v/2)))))return 'Move the furnishing or service away first';
 // Tiny cuts can shape the shoreline without needing a fish-sized opening.
 // Require a shared wet disk of proportional size, and at least some dry land.
 let connected=false,land=false,step=Math.max(1,Math.min(8,Math.floor(q.r/4))),throat=Math.min(12,Math.max(1,q.r*.3));
 for(let dy=-q.r;dy<=q.r;dy+=step)for(let dx=-q.r;dx<=q.r;dx+=step){
  let dd=Math.hypot(dx,dy);if(dd>q.r-Math.min(1,q.r*.15))continue;
  let x=q.x+dx,y=q.y+dy,wet=homeWaterWet(s,x,y);if(!wet)land=true;
  if(!connected&&wet&&dd<=q.r-throat&&[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[.707,-.707],[-.707,.707],[-.707,-.707]].every(([a,b])=>homeWaterWet(s,x+a*throat,y+b*throat)))connected=true;
 }
 if(!land)return 'The circle is already water';
 if(!connected)return 'Overlap the existing pond or canal';
 return ''
}
function terraCandidate(force=false){
 let m=architectMode,r=m.terraRadius||8,dir=[[0,-1],[1,0],[0,1],[-1,0]][player.dir]||[0,1],target=m.terraAim||{x:player.x+dir[0]*(r+25),y:player.y+dir[1]*(r+25)};
 let q={x:Math.round(target.x),y:Math.round(target.y),r},token=[q.x,q.y,r,Math.round(player.x),Math.round(player.y),scene.terrainRevision].join(':');
 if(!force&&m.terraCached?.token===token)return m.terraCached.value;
 let reason=terraCircleFits(scene,q),value={...q,ok:!reason,reason};m.terraCached={token,value};return value
}
function flushTerrainNavigation(s){
 if(s?.homestead&&s.terrainNavDirty){runeFishNavigation=null;s.terrainNavDirty=false}
}
function terraformToggle(){
 if(!architectActive()||!scene.runehaven||architectMode.held)return;
 let m=architectMode;m.terraform=!m.terraform;m.terraAim=null;m.terraCached=null;m.terraRadius??=8;syncArchitectUI()
}
function terraformSize(){let m=architectMode;let sizes=[4,8,16,24,32,48,64,96];m.terraRadius=sizes.find(r=>r>(m.terraRadius||8))||4;m.terraCached=null;syncArchitectUI()}
function terraformAim(e){
 if(!architectActive()||paused)return;
 let m=architectMode,water=m.terraform&&scene.runehaven,item=m.held&&archCanScale(m.held);
 if(!water&&!item)return;
 if(e.cancelable)e.preventDefault();let rect=canvas.getBoundingClientRect(),target={x:viewX+(e.clientX-rect.left)*VW/rect.width,y:viewY+(e.clientY-rect.top)*VH/rect.height};
 if(water){m.terraAim=target;m.terraCached=null}else{m.itemAim=target;m.cachedCandidate=null}
 syncArchitectUI()
}
function terraformCommit(){
 let q=terraCandidate(true);if(!q.ok){notify(q.reason);return false}
 let cut={x:q.x,y:q.y,r:q.r};scene.terrainCuts.push(cut);save.home.terrainCuts.push({...cut});rebuildTerrainCuts(scene);architectMode.terraCached=null;persist();syncArchitectUI();notify('Waterway expanded',1.8);return true
}
function terraformUndo(){
 if(!scene.terrainCuts?.length){notify('No terrain cuts to undo');return false}
 scene.terrainCuts.pop();save.home.terrainCuts.pop();rebuildTerrainCuts(scene);architectMode.terraCached=null;persist();syncArchitectUI();notify('Last terrain cut restored',1.8);return true
}
// Modular ground placement uses a common 16-pixel snap lattice. The explicit
// deck footprint is the very same rectangle used by collision and the preview.
function infrastructureCandidate(s,p,m,dir){
 let [w,d]=archDims(p,m.turn),reach=14+(dir[0]?w:d)/2,target=m.itemAim||{x:player.x+dir[0]*reach,y:player.y+dir[1]*reach},snap=p.pavingModule?1:archScaleValue(p)===1?16:2;
 let x=Math.round(target.x/snap)*snap,y=Math.round(target.y/snap)*snap;
 let at=archClamp(s,x,y);x=at.x;y=at.y;let b=archRect(p,x,y,m.turn),reason='';
 if(Math.hypot(x-player.x,y-player.y)>240)reason='Move closer to the placement';
 if(b.l<32||b.t<32||b.r>(s.W-1)*32||b.b>(s.H-1)*32)reason='Map edge';
 if(!reason&&s.homestead){
  let nx=Math.max(2,Math.ceil(w/Math.max(1,Math.min(7,w/4)))),ny=Math.max(2,Math.ceil(d/Math.max(1,Math.min(7,d/4))));
  outer:for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   let xx=b.l+w*i/nx,yy=b.t+d*j/ny;
   if(p.pavingModule&&((xx-x)/(w/2))**2+((yy-y)/(d/2))**2>1.02)continue;
   if(rhWallNear(s,xx,yy,1)){reason='Avoid structural walls';break outer}
   if(p.pavingModule&&homeWaterWet(s,xx,yy)&&!naturalBridgeDeck(s,xx,yy)&&!customBridgeDeck(s,xx,yy)){reason='Paving needs land or a bridge';break outer}
  }
  if(p.bridgeModule&&!reason){
   // Allow modular mixed-material construction from a bank/deck. A slight
   // overlap or shared edge is valid; disconnected floating platforms are not.
   let touching=false;
   for(let yy=b.t-3;yy<=b.b+4;yy+=5)for(let xx=b.l-3;xx<=b.r+4;xx+=5)if(!homeWaterWet(s,xx,yy)||naturalBridgeDeck(s,xx,yy)||customBridgeDeck(s,xx,yy))touching=true;
   if(!touching)reason='Connect the bridge to land or another deck';
  }
 }
 return {x,y,ok:!reason,reason}
}
function bridgeGrabSafe(s,p){
 if(!s.homestead||!p.bridgeModule)return true;
 for(const [dx,dy] of [[0,0],[-8,0],[8,0],[0,-8],[0,8],[-5,-5],[5,-5],[-5,5],[5,5]]){
  let x=player.x+dx,y=player.y+dy;if(homeWaterWet(s,x,y)&&!naturalBridgeDeck(s,x,y)&&!customBridgeDeck(s,x,y,p))return false
 }return true
}
function terraVisibleCuts(s,l,t,r,b,pad=0){return (s.terrainCuts||[]).filter(q=>q.x+q.r+pad>=l&&q.x-q.r-pad<=r&&q.y+q.r+pad>=t&&q.y-q.r-pad<=b)}
function appendTerraformPath(c,s,inset=0,list=s.terrainCuts||[],adaptive=false){
 for(let q of list){let r=q.r-inset*(adaptive?Math.min(1,q.r/32):1);if(r>0){c.moveTo(q.x+r,q.y);c.arc(q.x,q.y,r,0,-Math.PI*2,true);c.closePath()}}
}
function terraClipOutsideNatural(c,s,l,t,r,b){
 // Clip away the natural main channel and the canal independently; unlike
 // even-odd on both in one path this correctly handles their confluence.
 let y0=Math.max(0,Math.floor(t)-8),y1=Math.min(s.H*32,Math.ceil(b)+8);
 c.beginPath();c.rect(l-100,t-100,r-l+200,b-t+200);c.moveTo(streamBank(y0,-1),y0);for(let y=y0;y<=y1;y+=2)c.lineTo(streamBank(y,-1),y);c.lineTo(streamBank(y1,-1),y1);for(let y=y1;y>=y0;y-=2)c.lineTo(streamBank(y,1),y);c.lineTo(streamBank(y0,1),y0);c.closePath();c.clip('evenodd');
 let x0=Math.max(CANAL_X0,l-8),x1=Math.min(CANAL_X1,r+8);
 if(x1>x0){c.beginPath();c.rect(l-100,t-100,r-l+200,b-t+200);c.moveTo(x0,canalBank(x0,-1));for(let x=x0;x<=x1;x+=2)c.lineTo(x,canalBank(x,-1));c.lineTo(x1,canalBank(x1,-1));for(let x=x1;x>=x0;x-=2)c.lineTo(x,canalBank(x,1));c.lineTo(x0,canalBank(x0,1));c.closePath();c.clip('evenodd')}
}
function drawTerraformWater(c,s,x0,y0,x1,y1){
 if(!s.terrainCuts?.length)return;let l=x0*32-32,t=y0*32-32,r=(x1+2)*32,b=(y1+2)*32,list=terraVisibleCuts(s,l,t,r,b,18);if(!list.length)return;
 c.save();terraClipOutsideNatural(c,s,l,t,r,b);
 // Rounded shoreline bands ONLY on dry land. Then cover the entire new
 // water disk, including its overlap with the old pond: the old bank is
 // erased at the mouth rather than leaving a dark line across the inlet.
 for(let [inset,color] of [[-13,'#42523f'],[-8,'#626655'],[-4,'#3b5650']]){
  c.beginPath();appendTerraformPath(c,s,inset,list,true);c.fillStyle=color;c.fill()
 }
 c.restore();
 c.beginPath();appendTerraformPath(c,s,0,list);c.fillStyle='#23515f';c.fill();
 c.save();terraClipOutsideNatural(c,s,l,t,r,b);
 for(let [inset,color] of [[0,'#285c66'],[6,'#2b626b'],[13,'#23515f']]){
  c.beginPath();appendTerraformPath(c,s,inset,list,true);c.fillStyle=color;c.fill()
 }
 c.restore();
 c.save();c.beginPath();appendTerraformPath(c,s,1,list);c.clip();
 if(typeof hearthTextureFill==='function')hearthTextureFill(c,3,.43,l,t,r-l,b-t);
 for(let y=Math.floor(t/17)*17;y<=b;y+=17)for(let x=Math.floor(l/28)*28;x<r;x+=28){let n=hash(x,y,312),xx=x+(clock*4+n*22)%28,yy=y+n*11;if(!terraformCutWet(s,xx,yy))continue;c.strokeStyle=n>.66?'#a4d5d44e':'#84b9b235';c.lineWidth=.9;c.beginPath();c.moveTo(xx,yy);c.quadraticCurveTo(xx+5,yy-2,xx+12,yy);c.stroke()}
 c.restore()
}
function drawTerraformPreview(c,s){
 if(!architectActive()||!architectMode.terraform||!s.runehaven)return;
 let q=terraCandidate(),l=q.x-q.r-3,t=q.y-q.r-3,r=q.x+q.r+3,b=q.y+q.r+3;
 c.save();c.beginPath();c.arc(q.x,q.y,q.r,0,Math.PI*2);c.clip();terraClipOutsideNatural(c,s,l,t,r,b);
 for(let p of terraVisibleCuts(s,l,t,r,b)){c.beginPath();c.rect(l-40,t-40,r-l+80,b-t+80);c.moveTo(p.x+p.r,p.y);c.arc(p.x,p.y,p.r,0,Math.PI*2);c.closePath();c.clip('evenodd')}
 c.fillStyle=q.ok?'#4fdde27a':'#e2716380';c.fillRect(l,t,r-l,b-t);c.restore();
 c.save();c.strokeStyle=q.ok?'#a5fbf1':'#ff8b7b';c.lineWidth=1.6;c.setLineDash([5,3]);c.beginPath();c.arc(q.x,q.y,q.r,0,Math.PI*2);c.stroke();c.setLineDash([]);c.beginPath();let cross=Math.min(5,q.r*.5);c.moveTo(q.x-cross,q.y);c.lineTo(q.x+cross,q.y);c.moveTo(q.x,q.y-cross);c.lineTo(q.x,q.y+cross);c.stroke();c.restore()
}
function drawPlacedInfrastructure(c,s,visible){
 if(!s.homestead)return;
 for(let p of s.props)if(p.bridgeModule&&!p.cellarStack&&!p.used&&visible(p.x,p.y,100))drawConstruction(c,p);
 for(let p of s.props.filter(p=>p.pavingModule&&!p.cellarStack&&!p.used&&visible(p.x,p.y,130)).sort((a,b)=>archScaleValue(b)-archScaleValue(a)))drawConstruction(c,p)
}
