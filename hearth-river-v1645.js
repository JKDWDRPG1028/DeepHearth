"use strict";
/* The Rune-water is a continuous, naturally meandering woodland stream.
   All art, navigation and fish movement use the same analytic banks. */
const HOMESTEAD_BRIDGE_Y=[17,31,49,79,95].map(y=>y*32);
const STREAM_MAX_Y=102*32;
const STREAM_KNOTS=[[0,67,2.3],[10,63,4.5],[17,64,1.9],[24,68,3.1],[31,73,2.1],[39,79,5.2],[49,77,2.2],[55,70,3.4],[62,64,2.6],[70,65,4.9],[79,72,2.0],[87,81,4.7],[95,84,2.2],[102,81,2.5]];
function runeInterpolate(k,v,i){let j=0;while(j<k.length-2&&v>k[j+1][0])j++;let a=k[j],b=k[j+1],t=Math.max(0,Math.min(1,(v-a[0])/(b[0]-a[0]))),u=t*t*(3-2*t);return a[i]*(1-u)+b[i]*u}
function originalStreamCenter(y){return runeInterpolate(STREAM_KNOTS,y/32,1)*32}
function originalStreamHalf(y){return runeInterpolate(STREAM_KNOTS,y/32,2)*32}
// East-bank bulges digitized from the blue markup. The opposite bank
// retains the old waterline, preserving the town and all original crossings.
const RH_EAST_BAYS=[[0,70],[1,73.6],[2.5,77.4],[5,77.2],[8,75.2],[11,70.7],[14,67.8],[17,64],[20,67.8],[22,73],[24,77.3],[25.5,78.5],[27,77.9],[30,75],[31,70],[49,77],[52,78],[54,82.8],[56.5,86.3],[59.5,88],[63,88.5],[66,87.6],[69,84.8],[72.5,82.6],[75,78.5],[77,74],[79,72],[102,81]];
function originalStreamBank(y,side){let base=originalStreamCenter(y)+side*(originalStreamHalf(y)+3*Math.sin(y*.045+side)+1.5*Math.sin(y*.13+side*2));let t=y/32;return side===1&&(t<=14||t>=20&&t<=30||t>=52&&t<=78)?Math.max(base,runeInterpolate(RH_EAST_BAYS,t,1)*32+1.5*Math.sin(y*.075)):base}
const STREAM_BANK_CACHE=[-1,1].map(side=>Float32Array.from({length:STREAM_MAX_Y+2},(_,y)=>originalStreamBank(y,side)));
function streamBank(y,side){let a=STREAM_BANK_CACHE[side===-1?0:1],v=clamp(y,0,STREAM_MAX_Y),i=Math.floor(v),t=v-i;return a[i]*(1-t)+a[i+1]*t}
function streamCenter(y){return (streamBank(y,-1)+streamBank(y,1))*.5}
function streamHalf(y){return (streamBank(y,1)-streamBank(y,-1))*.5}
const CANAL_KNOTS=[[1.35,61.6,0],[1.8,61.6,3.3],[3.2,61.5,5.0],[5.5,62,4.1],[8,62,3.0],[12,62.2,2.0],[16,62.5,1.7],[24,64.5,2.8],[35,63,1.9],[43,61,2.8],[53,61,1.8],[60,60,2.1],[65,61,2.2],[69,60,2.5]];
const CANAL_X0=CANAL_KNOTS[0][0]*32,CANAL_X1=CANAL_KNOTS.at(-1)[0]*32;
const RH_CANAL_INLET=[[17,61.7],[18.5,60.5],[20.2,57.4],[23,56.7],[26.8,55.8],[30.4,54.7],[32.7,53.8],[34.8,51.1],[36,51.2],[36.8,53.1],[37.8,60.7],[39,62]];
function canalTrace(x,side){let t=x/32,base=(runeInterpolate(CANAL_KNOTS,t,1)+side*runeInterpolate(CANAL_KNOTS,t,2))*32+Math.min(1,(x-CANAL_X0)/25)*Math.sin(x*.071+side)*2;return side===-1&&t>=17&&t<=39?Math.min(base,runeInterpolate(RH_CANAL_INLET,t,1)*32):base}
const CANAL_CACHE=[-1,1].map(side=>Float32Array.from({length:CANAL_X1-CANAL_X0+2},(_,n)=>canalTrace(CANAL_X0+n,side)));
function canalBank(x,side){let v=clamp(x-CANAL_X0,0,CANAL_X1-CANAL_X0),i=Math.floor(v),f=v-i,a=CANAL_CACHE[side===-1?0:1];return a[i]*(1-f)+a[i+1]*f}
function mainWaterWet(x,y){return x>streamBank(y,-1)&&x<streamBank(y,1)}
function canalWet(x,y){return x>CANAL_X0&&x<CANAL_X1&&y>canalBank(x,-1)&&y<canalBank(x,1)}
function streamWet(x,y){return mainWaterWet(x,y)||canalWet(x,y)}
function streamShoreClear(x,y,pad=0){for(let [dx,dy] of [[0,0],[-pad,0],[pad,0],[0,-pad],[0,pad],[-pad,-pad],[-pad,pad],[pad,-pad],[pad,pad]])if(streamWet(x+dx,y+dy))return false;return true}
function makeRiverBridges(){let list=HOMESTEAD_BRIDGE_Y.map((y,i)=>{let left=Infinity,right=-Infinity,half=39;for(let j=-half;j<=half;j+=2){left=Math.min(left,streamBank(y+j,-1));right=Math.max(right,streamBank(y+j,1))}return {id:'bridge-'+(i+1),y,left:left-27,right:right+27,half}});for(let [i,X] of [16,39,59].entries()){let x=X*32,half=37,top=Infinity,bottom=-Infinity;for(let j=-half;j<=half;j+=2){top=Math.min(top,canalBank(x+j,-1));bottom=Math.max(bottom,canalBank(x+j,1))}list.push({id:'canal-'+i,vertical:true,x,y:(top+bottom)/2,top:top-27,bottom:bottom+27,half})}return list}
function bridgeIn(b,x,y,pad=0){return b.vertical?y>=b.top-pad&&y<=b.bottom+pad&&Math.abs(x-b.x)<=b.half+pad:x>=b.left-pad&&x<=b.right+pad&&Math.abs(y-b.y)<=b.half+pad}
function bridgeRails(b,x,y){return b.vertical?y>b.top&&y<b.bottom&&Math.abs(Math.abs(x-b.x)-(b.half-2))<2.8:x>b.left&&x<b.right&&Math.abs(Math.abs(y-b.y)-(b.half-2))<2.8}
function bridgeDeck(s,x,y,pad=0){return s.river?.bridges.some(b=>bridgeIn(b,x,y,pad))}
function riverAt(s,x,y){return streamWet(x*32+16,y*32+16)}
function riverBridgeAt(s,x,y){return !!bridgeDeck(s,x*32+16,y*32+16)}
function riverDistance(p,a){
 if(!scene?.river)return Infinity;
 if(homeWaterWet(scene,a.x,a.y))return 0;let best=Infinity;for(let q of scene.terrainCuts||[])best=Math.min(best,Math.max(0,Math.hypot(a.x-q.x,a.y-q.y)-q.r));
 for(let d=-54;d<=54;d+=4){let y=a.y+d,left=streamBank(y,-1),right=streamBank(y,1);best=Math.min(best,Math.hypot(a.x-clamp(a.x,left,right),d));
  let x=a.x+d;if(x>=CANAL_X0&&x<=CANAL_X1)best=Math.min(best,Math.hypot(a.y-clamp(a.y,canalBank(x,-1),canalBank(x,1)),d))}
 return best
}
// Organic random swimming: independent two-dimensional destinations, local
// turns and longer journeys between the connected basins and narrow streams.
// A compact connected water graph models the whole branching pond, not just
// a single north-south strip. Direct swims remain random and continuous;
// long journeys use a safe graph route, then shortcut straight wet segments.
const FISH_NAV_R=10,FISH_NAV_STEP=10;
function fishWaterPoint(x,y,r,H){
 if(y<r+3||y>H-r-3)return false;
 const s=scene?.homestead&&scene.H*32===H?scene:null;
 let d=r*.707;return homeWaterWet(s,x,y)&&homeWaterWet(s,x-r,y)&&homeWaterWet(s,x+r,y)&&homeWaterWet(s,x,y-r)&&homeWaterWet(s,x,y+r)&&homeWaterWet(s,x-d,y-d)&&homeWaterWet(s,x+d,y-d)&&homeWaterWet(s,x-d,y+d)&&homeWaterWet(s,x+d,y+d)
}
function fishWaterLine(a,b,r,H){
 let n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/5);
 for(let i=0;i<=n;i++){let f=i/Math.max(1,n);if(!fishWaterPoint(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,r,H))return false}return true
}
let runeFishNavigation=null;
function fishNav(H){
 if(runeFishNavigation?.H===H)return runeFishNavigation;
 let step=FISH_NAV_STEP,cuts=scene?.homestead?scene.terrainCuts||[]:[],minX=Math.min(CANAL_X0,...cuts.map(q=>q.x-q.r-12)),maxX=Math.max(3100,...cuts.map(q=>q.x+q.r+12)),W=Math.ceil((maxX-minX)/step)+1,rows=Math.ceil(H/step)+1,grid=new Int32Array(W*rows).fill(-1),nodes=[];
 for(let j=0;j<rows;j++)for(let i=0;i<W;i++){let x=minX+i*step,y=j*step;if(fishWaterPoint(x,y,FISH_NAV_R,H)){grid[j*W+i]=nodes.length;nodes.push({x,y,i,j,edges:[]})}}
 for(let n of nodes)for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
  let i=n.i+dx,j=n.j+dy;if(i<0||j<0||i>=W||j>=rows)continue;let idx=grid[j*W+i];if(idx>=0&&fishWaterLine(n,nodes[idx],FISH_NAV_R,H))n.edges.push(idx)
 }
 // Keep a single connected component; this also protects against a future
 // alteration that could isolate a tiny pocket of shoreline.
 let seen=new Uint8Array(nodes.length),groups=[];
 for(let i=0;i<nodes.length;i++)if(!seen[i]){let q=[i];seen[i]=1;for(let k=0;k<q.length;k++)for(let e of nodes[q[k]].edges)if(!seen[e]){seen[e]=1;q.push(e)}groups.push(q)}
 groups.sort((a,b)=>b.length-a.length);let connected=groups[0]||[],valid=new Uint8Array(nodes.length);for(let k of connected)valid[k]=1;
 return runeFishNavigation={H,W,rows,minX,step,grid,nodes,connected,valid,groups:groups.map(g=>g.length),parents:new Int32Array(nodes.length),queue:new Int32Array(nodes.length)}
}
function fishRandomPoint(f,H){
 const g=fishNav(H),k=g.connected[Math.floor(f.rand()*g.connected.length)],p=g.nodes[k],x=p.x+(f.rand()-.5)*8,y=p.y+(f.rand()-.5)*8;
 return fishWaterPoint(x,y,f.r,H)&&fishWaterLine(p,{x,y},f.r,H)?{x,y}:{x:p.x,y:p.y}
}
function fishNearestNode(p,g,r,H){
 let i=Math.round((p.x-g.minX)/g.step),j=Math.round(p.y/g.step),best=-1,dist=Infinity;
 for(let d=0;d<=6;d++){for(let dy=-d;dy<=d;dy++)for(let dx=-d;dx<=d;dx++){
  if(d&&Math.max(Math.abs(dx),Math.abs(dy))!==d||i+dx<0||i+dx>=g.W||j+dy<0||j+dy>=g.rows)continue;
  let k=g.grid[(j+dy)*g.W+i+dx];if(k<0||!g.valid[k])continue;let n=g.nodes[k],l=Math.hypot(p.x-n.x,p.y-n.y);
  if(l<dist&&fishWaterLine(p,n,r,H)){best=k;dist=l}
 }if(best>=0&&d>=2)break}
 return best
}
function fishGraphPath(a,b,r,H){
 const g=fishNav(H),start=fishNearestNode(a,g,r,H),end=fishNearestNode(b,g,r,H);
 if(start<0||end<0)return null;
 let prev=g.parents,q=g.queue,head=0,tail=1;q[0]=start;prev.fill(-2);prev[start]=-1;
 while(head<tail&&prev[end]===-2){let k=q[head++];for(let j of g.nodes[k].edges)if(prev[j]===-2){prev[j]=k;q[tail++]=j}}
 if(prev[end]===-2)return null;
 let path=[b];for(let k=end;k>=0;k=prev[k])path.push(g.nodes[k]);path.push(a);path.reverse();
 let result=[],i=0;while(i<path.length-1){let j=Math.min(path.length-1,i+42);while(j>i+1&&!fishWaterLine(path[i],path[j],r,H))j--;result.push({x:path[j].x,y:path[j].y});i=j}return result
}
function fishPlan(f,H){
 const a={x:f.x,y:f.y};
 if(!f.rand||!Number.isFinite(a.x+a.y))return [];
 if(f.rand()<.68)for(let i=0;i<16;i++){let theta=f.rand()*Math.PI*2,dist=22+f.rand()*165,q={x:a.x+Math.cos(theta)*dist,y:a.y+Math.sin(theta)*dist};if(fishWaterPoint(q.x,q.y,f.r,H)&&fishWaterLine(a,q,f.r,H)&&fishNearestNode(q,fishNav(H),f.r,H)>=0)return [q]}
 for(let i=0;i<4;i++){let b=fishRandomPoint(f,H);if(fishWaterLine(a,b,f.r,H))return [b];let route=fishGraphPath(a,b,f.r,H);if(route?.length)return route}
 return []
}
function riverSwim(d,i,p,t,s=scene){
 const H=(s?.H||102)*32,key=d.id+':'+i,states=s.fishMotion??=(new Map());let f=states.get(key);
 if(!f){
  let rand=rng(((s.fishSwimSeed??=(Math.random()*0x7fffffff)|0)^(d.index+1)*73856093^(i+1)*19349663)>>>0);
  f={rand,r:Math.min(FISH_NAV_R,d.size*.64+4),angle:rand()*Math.PI*2,speed:13+rand()*12+(35-d.size)*.14,path:[],last:t,pause:0};Object.assign(f,fishRandomPoint(f,H));states.set(key,f)
 }
 let dt=clamp(t-f.last,0,2);f.last=t;while(dt>1e-6){
  let step=Math.min(.1,dt);dt-=step;
  if(f.pause>0){f.pause-=step;continue}
  if(!f.path.length){f.path=fishPlan(f,H);if(!f.path.length){f.pause=.2;continue}}
  let q=f.path[0],dx=q.x-f.x,dy=q.y-f.y,a=Math.atan2(dy,dx),dist=Math.hypot(dx,dy),turn=Math.atan2(Math.sin(a-f.angle),Math.cos(a-f.angle));
  f.angle+=clamp(turn,-step*6,step*6);
  let amt=Math.min(dist,f.speed*step*(.92+.08*Math.sin(t*2+d.index)));
  if(dist<.01){f.path.shift();continue}
  let x=f.x+dx/dist*amt,y=f.y+dy/dist*amt;
  if(!fishWaterPoint(x,y,f.r,H)){f.path=[];continue}
  f.x=x;f.y=y;
  if(dist<=amt+.001){f.path.shift();if(!f.path.length&&f.rand()<.22)f.pause=.15+f.rand()*.65}
 }
 return {x:f.x,y:f.y,angle:f.angle}
}
function riverFishFrame(s,t){
 let fish=[],keys=new Set();for(let d of POND_FISH_SPECIES)for(let i=0,n=save.home.fishPond[d.id]||0;i<n;i++){keys.add(d.id+':'+i);fish.push({d,...riverSwim(d,i,null,t,s)})}
 if(s.fishMotion)for(let k of s.fishMotion.keys())if(!keys.has(k))s.fishMotion.delete(k);
 return fish
}
function streamPath(c,H,inset=0,start=0,end=H,minX=CANAL_X0-25,maxX=CANAL_X1+25){
 c.beginPath();
 for(let y=start;y<=end;y+=4){let x=streamBank(y,-1)+inset;if(y===start)c.moveTo(x,y);else c.lineTo(x,y)}
 c.lineTo(streamBank(end,-1)+inset,end);for(let y=end;y>=start;y-=4)c.lineTo(streamBank(y,1)-inset,y);c.lineTo(streamBank(start,1)-inset,start);c.closePath();
 // Same nonzero winding as the main river. The union removes the internal
 // seam at the mouth, and all stones/vegetation respect that union.
 if(end>1550&&start<2200){
  let lo=Math.max(CANAL_X0+Math.max(0,inset),minX),hi=Math.min(CANAL_X1,maxX);
  if(hi>lo){c.moveTo(hi,canalBank(hi,-1)+inset);for(let x=hi;x>=lo;x-=4)c.lineTo(x,canalBank(x,-1)+inset);c.lineTo(lo,canalBank(lo,-1)+inset);
   for(let x=lo;x<=hi;x+=4)c.lineTo(x,Math.max(canalBank(x,-1)+inset,canalBank(x,1)-inset));c.lineTo(hi,canalBank(hi,1)-inset);c.closePath()}
 }
}
// The pond and all player-carved circles are one nonzero-winding surface.
// A low-resolution outline trace is used solely for shoreline shading. It
// follows the exterior of the union, never the edge of an individual cut.
function runeWaterUnion(c,s,inset=0){
 streamPath(c,s.H*32,inset);
 appendTerraformPath(c,s,inset,s.terrainCuts||[]);
}
function runeWaterOutline(s,bounds=null){
 const step=2,l=bounds?Math.max(0,Math.floor((bounds.l-42)/step)*step):0,t=bounds?Math.max(0,Math.floor((bounds.t-42)/step)*step):0,
 r=bounds?Math.min(s.W*32,Math.ceil((bounds.r+42)/step)*step):s.W*32,b=bounds?Math.min(s.H*32,Math.ceil((bounds.b+42)/step)*step):s.H*32,
 W=Math.ceil((r-l)/step),H=Math.ceil((b-t)/step),mask=imageCanvas(W,H),mc=mask.getContext('2d');
 mc.scale(1/step,1/step);mc.translate(-l,-t);runeWaterUnion(mc,s);mc.fillStyle='#fff';mc.fill();
 const data=mc.getImageData(0,0,W,H).data,wet=new Uint8Array(W*H);
 for(let i=0;i<wet.length;i++)wet[i]=data[i*4+3]>=128?1:0;
 // Marching squares: top/right/bottom/left midpoints of each cell.
 const cases=[[],[3,0],[0,1],[3,1],[1,2],[3,0,1,2],[0,2],[3,2],[2,3],[2,0],[0,1,2,3],[2,1],[1,3],[1,0],[0,3],[]],ox=[1,1.5,1,.5],oy=[.5,1,1.5,1],segments=[];
 for(let y=0;y<H-1;y++)for(let x=0,i=y*W;x<W-1;x++,i++){
  let k=wet[i]+2*wet[i+1]+4*wet[i+W+1]+8*wet[i+W];
  if(k===0||k===15)continue;
  const e=cases[k];for(let j=0;j<e.length;j+=2)segments.push([l+(x+ox[e[j]])*step,t+(y+oy[e[j]])*step,l+(x+ox[e[j+1]])*step,t+(y+oy[e[j+1]])*step]);
 }
 // Release the large transient canvas promptly on mobile.
 mask.width=1;mask.height=1;
 return segments
}
function runeWaterOutlinePath(c,segments){
 c.beginPath();for(let p of segments){c.moveTo(p[0],p[1]);c.lineTo(p[2],p[3])}
}
function paintExpandedRuneWater(c,s,bounds=null){
 const W=s.W*32,H=s.H*32,outline=runeWaterOutline(s,bounds);
 c.save();c.lineCap='round';c.lineJoin='round';
 // Same pigments and terrain atlas as the original pond. Stroke the true
 // shared exterior to keep shallows and banks off the internal joins.
 for(let [width,color] of [[38,'#3b503d'],[26,'#565848'],[16,'#6a6a58']]){
  runeWaterOutlinePath(c,outline);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 c.save();runeWaterUnion(c,s,-16);c.clip();hearthTextureFill(c,2,.83,0,0,W,H);c.restore();
 runeWaterOutlinePath(c,outline);c.lineWidth=6;c.strokeStyle='#394e4a';c.stroke();
 runeWaterUnion(c,s);c.fillStyle='#23515f';c.fill();
 c.save();runeWaterUnion(c,s);c.clip();
 for(let [width,color] of [[36,'#285c66'],[20,'#31666b'],[6,'#183e47']]){
  runeWaterOutlinePath(c,outline);c.lineWidth=width;c.strokeStyle=color;c.stroke()
 }
 // The same world-aligned texture; no extra tint or per-circle overlay.
 hearthTextureFill(c,3,.72,0,0,W,H);
 runeWaterOutlinePath(c,outline);c.lineWidth=4;c.strokeStyle='#183e47';c.stroke();
 c.restore();c.restore()
}
function runeExtraWaterGlints(c,s,l,t,r,b,moving=false){
 const step=23,seen=new Set();
 for(let q of terraVisibleCuts(s,l,t,r,b,16)){
  for(let j=Math.floor(Math.max(t,q.y-q.r)/step);j<=Math.ceil(Math.min(b,q.y+q.r)/step);j++)for(let i=Math.floor(Math.max(l,q.x-q.r)/step);i<=Math.ceil(Math.min(r,q.x+q.r)/step);i++){
   let key=i+':'+j;if(seen.has(key))continue;seen.add(key);
   const n=hash(i,j,631),x=i*step+n*15,y=j*step+(moving?(clock*5+hash(i,j,632)*step)%step:hash(i,j,632)*18);
   if(streamWet(x,y)||!terraformCutWet(s,x,y)||n<.28)continue;
   let len=4+hash(i,j,633)*15;c.strokeStyle=moving?'#b0dedb44':'#92c7c342';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.5,y-1.5,x+len,y);c.stroke()
  }
 }
}
function paintRuneWater(c,s,bounds=null){
 const H=s.H*32;
 const edited=!!s.terrainCuts?.length;
 if(edited)paintExpandedRuneWater(c,s,bounds);else{
 // Damp, rounded bedrock banks taper into the grass; no rectangular tile teeth.
 for(let [pad,color] of [[-19,'#3b503d'],[-13,'#565848'],[-8,'#6a6a58']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,-16);c.clip();hearthTextureFill(c,2,.83,0,0,s.W*32,H);c.restore();
 for(let [pad,color] of [[-3,'#394e4a'],[0,'#183e47'],[3,'#31666b'],[10,'#285c66'],[18,'#23515f']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,2);c.clip();hearthTextureFill(c,3,.72,0,0,s.W*32,H);c.restore();
 }
 // Irregular individually faceted bank stones embedded in the shoreline.
 for(let side of [-1,1])for(let y=8;y<H-12;y+=12+Math.floor(hash(y,side,779)*12)){
  let x=streamBank(y,side)+side*(5+hash(y,side,78)*6),n=hash(y,side,423),r=4+n*9;
  if(n<.40||canalWet(x,y)||bridgeDeck(s,x,y,15)||edited&&terraformCutWet(s,x,y))continue;
  homesteadRock(c,x,y,r*(.8+n*.55),Math.floor(n*4),true)
 }
 for(let side of [-1,1])for(let x=CANAL_X0+6;x<CANAL_X1;x+=12+Math.floor(hash(x,side,771)*13)){let n=hash(x,side,423),y=canalBank(x,side)+side*(5+n*6);if(n<.36||mainWaterWet(x,y)||bridgeDeck(s,x,y,17)||edited&&terraformCutWet(s,x,y))continue;homesteadRock(c,x,y,(4+n*9),Math.floor(n*4),true)}
 c.save();if(edited)runeWaterUnion(c,s);else streamPath(c,H,1);c.clip();
 // Ribbon-like ripples follow the stream rather than tile rows.
 for(let y=10;y<H;y+=11){let n=hash(y,88,135),side=n>.5?1:-1,x=streamCenter(y)+(n-.5)*(streamHalf(y)*1.65),len=7+hash(y,37,12)*24;
  c.strokeStyle=n>.73?'#6ab1ad72':'#76b4b335';c.lineWidth=n>.6?1.7:1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+clamp((streamCenter(y+len)-streamCenter(y))*.55,-5,5)+side*3,y+len*.5,x+clamp(streamCenter(y+len)-streamCenter(y),-8,8),y+len);c.stroke()
 }
 // Broad basins carry scattered soft glints with no repetitive lanes.
 for(let y=32;y<H;y+=10){let hw=streamHalf(y);if(hw<70)continue;for(let i=0;i<Math.floor(hw/37);i++){let n=hash(y,i,631),x=streamBank(y,-1)+12+n*(hw*2-24),l=4+hash(y,i,632)*15;c.strokeStyle='#92c7c342';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y-1.5,x+l,y);c.stroke()}}
 for(let x=CANAL_X0+15;x<CANAL_X1;x+=14){let n=hash(x,71,9),y=canalBank(x,-1)+9+n*Math.max(0,canalBank(x,1)-canalBank(x,-1)-18);c.strokeStyle='#92c7c342';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y-2,x+13,y+1);c.stroke()}
 // Visible cobbles under the shallows, and occasional reeds at the margins.
 for(let y=18;y<H;y+=17){let n=hash(y,89,913),side=n>.5?1:-1,x=streamCenter(y)+side*(streamHalf(y)-6-n*7);if(edited&&terraformCutWet(s,x,y))continue;c.fillStyle='#5f8e864d';c.beginPath();c.ellipse(x,y,3+n*4,4+n*4,0,0,Math.PI*2);c.fill()}
 if(edited)runeExtraWaterGlints(c,s,bounds?bounds.l-24:0,bounds?bounds.t-24:0,bounds?bounds.r+24:s.W*32,bounds?bounds.b+24:H);
 c.restore()
}
function drawHearthRiver(c,s,x0,y0,x1,y1){
 if(!s.river)return;let fish=riverFishFrame(s,clock);if(!s.terrainCuts?.length&&(x1*32<CANAL_X0-32||x0*32>94*32))return;
 let H=s.H*32,start=Math.max(0,y0*32-24),end=Math.min(H,(y1+1)*32+24);
 c.save();streamPath(c,H,2,start,end,x0*32-32,(x1+1)*32+32);appendTerraformPath(c,s,1,terraVisibleCuts(s,x0*32-32,start,(x1+1)*32+32,end));c.clip();
 for(let i=Math.floor(start/38);i<Math.ceil(end/38);i++){let n=hash(i,42,63),y=i*38+((clock*9+n*27)%38),x=streamCenter(y)+(n-.5)*streamHalf(y)*1.5;
  c.strokeStyle='#b0dedb66';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y+5,x+clamp(streamCenter(y+12)-streamCenter(y),-5,5),y+12);c.stroke()}
 if(start<2200&&end>1550)for(let i=Math.floor(Math.max(CANAL_X0,x0*32-30)/35);i<=Math.ceil(Math.min(CANAL_X1,(x1+1)*32+30)/35);i++){let x=i*35+(clock*6%35),n=hash(i,27,62),y=canalBank(x,-1)+n*(canalBank(x,1)-canalBank(x,-1));c.strokeStyle='#b0dedb55';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y-2,x+15,y);c.stroke()}
 if(s.terrainCuts?.length)runeExtraWaterGlints(c,s,x0*32-32,start,(x1+1)*32+32,end,true);
 for(let q of fish)if(q.x>=x0*32-35&&q.x<=(x1+1)*32+35&&q.y>=start-30&&q.y<=end+30)drawSpeciesFish(c,q.d,q.x,q.y,q.angle,1,clock,false)
 drawWaterfrontWater(c,s,x0,y0,x1,y1);c.restore();
 for(let b of s.river.bridges){if(b.vertical){if(b.bottom<start-35||b.top>end+35||b.x<x0*32-80||b.x>(x1+1)*32+80)continue;c.save();c.translate(b.x,b.y);c.rotate(Math.PI/2);drawWoodCrossing(c,{left:b.top-b.y,right:b.bottom-b.y,y:0,half:b.half});c.restore()}else{if(b.y<start-35||b.y>end+35)continue;drawWoodCrossing(c,b)}}
 if(s.rowDock&&s.rowDock.y>=start-45&&s.rowDock.y<=end+45)drawRowDock(c,s)
}
function drawWoodCrossing(c,b){
 const x=b.left,w=b.right-b.left,y=b.y,h=b.half*2;
 c.save();c.fillStyle='#101d20a0';c.fillRect(x-6,y-h/2-5,w+12,h+16);
 c.fillStyle='#514f46';c.fillRect(x,y-h/2,w,h);
 for(let j=0;j<w;j+=21)for(let k=0;k<4;k++){let xx=x+j+(k%2?8:0),yy=y-h/2+5+k*(h-10)/4,ww=Math.min(20,x+w-xx);if(ww<=0)continue;let color=tone('#a3a08b',Math.floor(hash(j,k,731)*30)-15);c.fillStyle=color;c.fillRect(xx,yy,ww-1,(h-10)/4-1);c.fillStyle='#d1c4a3';c.fillRect(xx,yy,ww-2,1);c.fillStyle='#514e4577';c.fillRect(xx,yy+(h-10)/4-2,ww-1,1)}
 for(let side of [-1,1]){let yy=y+side*(h/2-3);rect(c,x,yy-4,w,8,'#4e514f');for(let i=0;i<w;i+=16){let ww=Math.min(15,w-i);rect(c,x+i,yy-4,ww,6,tone('#848779',Math.floor(hash(i,side,72)*22)-11));rect(c,x+i,yy-4,ww,1,'#c7bea1')}for(let xx of [x+3,x+w-7]){rect(c,xx-3,yy-6,12,12,'#383d3a');rect(c,xx-2,yy-7,10,8,'#a4a38d');rect(c,xx-1,yy-7,8,2,'#d2c7ac')}}
 c.restore();
}
