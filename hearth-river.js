"use strict";
/* The Rune-water is a continuous, naturally meandering woodland stream.
   All art, navigation and fish movement use the same analytic banks. */
const HOMESTEAD_BRIDGE_Y=[13.5,27.5,53.5].map(y=>y*32);
const STREAM_KNOTS=[[0,64.5],[7,67.6],[14,66.0],[21,69.8],[28,67.2],[36,64.6],[43,68.4],[51,70.8],[59,67.3],[67,65.4],[74,68.7],[82,71.1]];
function originalStreamCenter(y){
 let t=Math.max(0,Math.min(82,y/32)),i=0;while(i<STREAM_KNOTS.length-2&&t>STREAM_KNOTS[i+1][0])i++;
 let a=STREAM_KNOTS[i],b=STREAM_KNOTS[i+1],p=STREAM_KNOTS[Math.max(0,i-1)],q=STREAM_KNOTS[Math.min(STREAM_KNOTS.length-1,i+2)],u=(t-a[0])/(b[0]-a[0]),m=(b[1]-p[1])/(b[0]-p[0])*(b[0]-a[0]),n=(q[1]-a[1])/(q[0]-a[0])*(b[0]-a[0]);
 return 32*((2*u*u*u-3*u*u+1)*a[1]+(u*u*u-2*u*u+u)*m+(-2*u*u*u+3*u*u)*b[1]+(u*u*u-u*u)*n);
}
function originalStreamHalf(y){return 35+7*Math.sin(y/143+.5)+5*Math.sin(y/67+1.7)+9*Math.pow(Math.max(0,Math.sin(y/240)),4)}
function originalStreamBank(y,side){return originalStreamCenter(y)+side*(originalStreamHalf(y)+2.1*Math.sin(y*.063+side)+1.6*Math.sin(y*.12+side*3))}
// The user's cyan outline, registered against the actual game map, is
// digitized into world coordinates. Keep the original bridge and neck.
const RUNE_POOLS=[
 [[1082,null,null],[1104,2048,2113],[1120,2031,2233],[1148,2018,2300],[1180,2012,2335],[1212,2014,2353],[1244,2027,2361],[1292,2050,2357],[1340,2064,2348],[1388,2076,2326],[1420,2085,2294],[1452,2101,2282],[1484,2121,2281],[1500,2131,2274],[1532,2158,2298],[1564,2189,2317],[1596,2211,2315],[1612,2225,2313],[1644,2220,2309],[1668,2213,2300],[1686,null,null]],
 [[1744,null,null],[1772,2173,2272],[1788,2080,2302],[1804,1987,2319],[1836,1957,2402],[1868,1954,2429],[1900,1955,2429],[1932,1960,2421],[1964,1971,2406],[1996,1985,2387],[2028,2000,2360],[2044,2005,2352],[2060,2012,2353],[2092,2025,2374],[2124,2031,2373],[2172,2032,2365],[2204,2032,2368],[2236,2032,2384],[2284,2026,2410],[2316,2023,2415],[2348,2021,2415],[2380,2030,2412],[2412,2045,2400],[2444,2074,2380],[2460,2109,2365],[2476,2169,2333],[2496,null,null]]
];
function shorelineKnots(points){
 return [-1,1].map(side=>{
  const k=points.map(([y,l,r])=>[y,(side===-1?l:r)??originalStreamBank(y,side)]);
  const slopes=k.slice(0,-1).map((p,i)=>(k[i+1][1]-p[1])/(k[i+1][0]-p[0]));
  const derivative=(i)=>i===0||i===k.length-1?(originalStreamBank(k[i][0]+1,side)-originalStreamBank(k[i][0]-1,side))/2:slopes[i-1]*slopes[i]<=0?0:2*slopes[i-1]*slopes[i]/(slopes[i-1]+slopes[i]);
  return k.map((p,i)=>[...p,derivative(i)]);
 })
}
const POOL_SHORES=RUNE_POOLS.map(shorelineKnots);
function traceBank(y,side){
 for(let pool of POOL_SHORES){let k=pool[side===-1?0:1];if(y<k[0][0]||y>k[k.length-1][0])continue;
  let i=0;while(i<k.length-2&&y>k[i+1][0])i++;
  let [a,x,m]=k[i],[b,z,n]=k[i+1],l=b-a,t=(y-a)/l;
  return (2*t*t*t-3*t*t+1)*x+(t*t*t-2*t*t+t)*m*l+(-2*t*t*t+3*t*t)*z+(t*t*t-t*t)*n*l+Math.sin(y*.071+side)*1.7+Math.sin(y*.151+side*2)*.9;
 }
 return originalStreamBank(y,side)
}
const STREAM_MAX_Y=82*32;
const STREAM_BANK_CACHE=[-1,1].map(side=>Float32Array.from({length:STREAM_MAX_Y+2},(_,y)=>traceBank(y,side)));
function streamBank(y,side){let a=STREAM_BANK_CACHE[side===-1?0:1],v=clamp(y,0,STREAM_MAX_Y),i=Math.floor(v),t=v-i;return a[i]*(1-t)+a[i+1]*t}
function streamCenter(y){return (streamBank(y,-1)+streamBank(y,1))*.5}
function streamHalf(y){return (streamBank(y,1)-streamBank(y,-1))*.5}
function streamShoreClear(x,y,pad=0){for(let v of [y-pad,y,y+pad])if(x>streamBank(v,-1)-pad&&x<streamBank(v,1)+pad)return false;return true}
function streamWet(x,y){return x>streamBank(y,-1)&&x<streamBank(y,1)}
function makeRiverBridges(){return HOMESTEAD_BRIDGE_Y.map((y,i)=>{
 let left=Infinity,right=-Infinity;for(let j=-26;j<=26;j+=2){left=Math.min(left,originalStreamBank(y+j,-1));right=Math.max(right,originalStreamBank(y+j,1))}
 return {id:'bridge-'+(i+1),y,left:left-22,right:right+22,half:25};
})}
function bridgeDeck(s,x,y,pad=0){return s.river?.bridges.some(b=>x>=b.left-pad&&x<=b.right+pad&&Math.abs(y-b.y)<=b.half+pad)}
function riverAt(s,x,y){return streamWet(x*32+16,y*32+16)}
function riverBridgeAt(s,x,y){return !!bridgeDeck(s,x*32+16,y*32+16)}
function riverDistance(p,a){
 if(!scene?.river)return Infinity;let best=Infinity;
 for(let dy=-54;dy<=54;dy+=6){let y=a.y+dy,left=streamBank(y,-1),right=streamBank(y,1);best=Math.min(best,Math.hypot(a.x-clamp(a.x,left,right),dy))}
 return best
}
// Organic random swimming: independent two-dimensional destinations, local
// turns and longer journeys between the connected basins and narrow streams.
function fishWaterBounds(y,r){
 let l=Math.max(streamBank(y,-1),streamBank(y-r,-1),streamBank(y+r,-1)),h=Math.min(streamBank(y,1),streamBank(y-r,1),streamBank(y+r,1));
 if(h-l<2*r+3){l=streamBank(y,-1);h=streamBank(y,1);r=Math.min(r,Math.max(4,(h-l-4)*.5))}
 return [l+r,h-r]
}
function fishWaterPoint(x,y,r,H){if(y<r+5||y>H-r-5)return false;let [l,h]=fishWaterBounds(y,r);return x>=l&&x<=h}
function fishWaterLine(a,b,r,H){
 let n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/6);
 for(let i=0;i<=n;i++){let f=i/Math.max(1,n);if(!fishWaterPoint(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,r,H))return false}return true
}
function fishRandomPoint(f,H){
 let y,l,h;for(let j=0;j<60;j++){y=f.r+10+f.rand()*(H-2*f.r-20);[l,h]=fishWaterBounds(y,f.r);if(f.rand()*480<h-l)break}
 return {x:l+(h-l)*f.rand(),y}
}
function fishPlan(f,H){
 const a={x:f.x,y:f.y};let b=null;
 // Local targets are chosen in any direction, not constrained to the centre.
 if(f.rand()<.72)for(let i=0;i<16;i++){let theta=f.rand()*Math.PI*2,dist=22+f.rand()*150,q={x:a.x+Math.cos(theta)*dist,y:a.y+Math.sin(theta)*dist};if(fishWaterPoint(q.x,q.y,f.r,H)&&fishWaterLine(a,q,f.r,H)){b=q;break}}
 if(!b)b=fishRandomPoint(f,H);
 if(fishWaterLine(a,b,f.r,H))return [b];
 // Every height has one continuous water interval. Generate a route through
 // the interior, then shortcut straight portions that remain submerged.
 let [l,h]=fishWaterBounds(a.y,f.r),u=clamp((a.x-l)/Math.max(1,h-l),0,1),[l2,h2]=fishWaterBounds(b.y,f.r),v=clamp((b.x-l2)/Math.max(1,h2-l2),0,1),steps=Math.max(1,Math.ceil(Math.abs(b.y-a.y)/10)),path=[a];
 for(let j=1;j<steps;j++){let t=j/steps,y=a.y+(b.y-a.y)*t,[lo,hi]=fishWaterBounds(y,f.r),k=clamp(u+(v-u)*t+.11*Math.sin(t*Math.PI*2),.04,.96);path.push({x:lo+(hi-lo)*k,y})}path.push(b);
 let result=[],i=0;while(i<path.length-1){let j=Math.min(path.length-1,i+36);while(j>i+1&&!fishWaterLine(path[i],path[j],f.r,H))j--;result.push(path[j]);i=j}return result
}
function riverSwim(d,i,p,t,s=scene){
 const H=(s?.H||80)*32,key=d.id+':'+i,states=s.fishMotion??=(new Map());let f=states.get(key);
 if(!f){
  let rand=rng(((s.fishSwimSeed??=(Math.random()*0x7fffffff)|0)^(d.index+1)*73856093^(i+1)*19349663)>>>0);
  f={rand,r:Math.min(19,d.size*.64+4),angle:rand()*Math.PI*2,speed:13+rand()*12+(35-d.size)*.14,path:[],last:t,pause:0};Object.assign(f,fishRandomPoint(f,H));states.set(key,f)
 }
 let dt=clamp(t-f.last,0,2);f.last=t;while(dt>1e-6){
  let step=Math.min(.1,dt);dt-=step;
  if(f.pause>0){f.pause-=step;continue}
  if(!f.path.length)f.path=fishPlan(f,H);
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
 let fish=[],keys=new Set();for(let d of FISH_SPECIES)for(let i=0,n=save.home.fishPond[d.id]||0;i<n;i++){keys.add(d.id+':'+i);fish.push({d,...riverSwim(d,i,null,t,s)})}
 if(s.fishMotion)for(let k of s.fishMotion.keys())if(!keys.has(k))s.fishMotion.delete(k);
 return fish
}
function streamPath(c,H,inset=0){
 c.beginPath();for(let y=0;y<=H;y+=4){let x=streamBank(y,-1)+inset;if(y===0)c.moveTo(x,y);else c.lineTo(x,y)}
 for(let y=H;y>=0;y-=4)c.lineTo(streamBank(y,1)-inset,y);c.closePath()
}
function paintRuneWater(c,s){
 const H=s.H*32;
 // Damp, rounded bedrock banks taper into the grass; no rectangular tile teeth.
 for(let [pad,color] of [[-19,'#3b503d'],[-13,'#565848'],[-8,'#6a6a58']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,-16);c.clip();hearthTextureFill(c,2,.83,56*32,0,23*32,H);c.restore();
 for(let [pad,color] of [[-3,'#394e4a'],[0,'#183e47'],[3,'#31666b'],[10,'#285c66'],[18,'#23515f']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,2);c.clip();hearthTextureFill(c,3,.72,56*32,0,23*32,H);c.restore();
 // Irregular individually faceted bank stones embedded in the shoreline.
 for(let side of [-1,1])for(let y=8;y<H-12;y+=12+Math.floor(hash(y,side,779)*12)){
  let x=streamBank(y,side)+side*(5+hash(y,side,78)*6),n=hash(y,side,423),r=4+n*9;
  if(n<.40||s.river.bridges.some(b=>Math.abs(b.y-y)<b.half+13))continue;
  homesteadRock(c,x,y,r*(.8+n*.55),Math.floor(n*4),true)
 }
 c.save();streamPath(c,H,1);c.clip();
 // Ribbon-like ripples follow the stream rather than tile rows.
 for(let y=10;y<H;y+=11){let n=hash(y,88,135),side=n>.5?1:-1,x=streamCenter(y)+(n-.5)*(streamHalf(y)*1.65),len=7+hash(y,37,12)*24;
  c.strokeStyle=n>.73?'#6ab1ad72':'#76b4b335';c.lineWidth=n>.6?1.7:1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+clamp((streamCenter(y+len)-streamCenter(y))*.55,-5,5)+side*3,y+len*.5,x+clamp(streamCenter(y+len)-streamCenter(y),-8,8),y+len);c.stroke()
 }
 // Broad basins carry scattered soft glints with no repetitive lanes.
 for(let y=1106;y<2490;y+=10){let hw=streamHalf(y);if(hw<70)continue;for(let i=0;i<Math.floor(hw/37);i++){let n=hash(y,i,631),x=streamBank(y,-1)+12+n*(hw*2-24),l=4+hash(y,i,632)*15;c.strokeStyle='#92c7c342';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y-1.5,x+l,y);c.stroke()}}
 // Visible cobbles under the shallows, and occasional reeds at the margins.
 for(let y=18;y<H;y+=17){let n=hash(y,89,913),side=n>.5?1:-1,x=streamCenter(y)+side*(streamHalf(y)-6-n*7);c.fillStyle='#5f8e864d';c.beginPath();c.ellipse(x,y,3+n*4,4+n*4,0,0,Math.PI*2);c.fill()}
 c.restore()
}
function drawHearthRiver(c,s,x0,y0,x1,y1){
 if(!s.river)return;let fish=riverFishFrame(s,clock);if(x1*32<56*32||x0*32>79*32)return;let H=s.H*32,start=Math.max(0,y0*32-24),end=Math.min(H,(y1+1)*32+24);
 c.save();c.beginPath();for(let y=start;y<=end;y+=4){let x=streamBank(y,-1)+3;if(y===start)c.moveTo(x,y);else c.lineTo(x,y)}for(let y=end;y>=start;y-=4)c.lineTo(streamBank(y,1)-3,y);c.closePath();c.clip();
 // Quiet flowing reflections and every collected fish, independent of rarity.
 for(let i=Math.floor(start/38);i<Math.ceil(end/38);i++){let n=hash(i,42,63),y=i*38+((clock*9+n*27)%38),x=streamCenter(y)+(n-.5)*streamHalf(y)*1.5;
  c.strokeStyle='#b0dedb66';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y+5,x+clamp(streamCenter(y+12)-streamCenter(y),-5,5),y+12);c.stroke()}
 for(let q of fish)if(q.x>=x0*32-35&&q.x<=(x1+1)*32+35&&q.y>=start-30&&q.y<=end+30)drawSpeciesFish(c,q.d,q.x,q.y,q.angle,1,clock,false)
 c.restore();
 for(let b of s.river.bridges){if(b.y<start-35||b.y>end+35)continue;drawWoodCrossing(c,b)}
}
function drawWoodCrossing(c,b){
 const x=Math.round(b.left),w=Math.round(b.right-b.left),y=b.y,h=b.half*2;
 // Dry-foot stone abutments, cast shadow, perpendicular oak deck planks,
 // structural stringers and low rails. The central lane is completely empty.
 rect(c,x-6,y-h/2-5,w+12,h+12,'#34413c69');
 for(let a of [x-5,x+w-10]){rect(c,a,y-h/2-4,15,h+8,'#424744');for(let j=0;j<4;j++){let yy=y-h/2-2+j*(h/4+1);rect(c,a+1,yy,13,Math.min(13,y+h/2+3-yy),'#888478');rect(c,a+2,yy,11,1,'#b1a48b')}}
 rect(c,x,y-h/2,w,h,'#473b2f');for(let j=0;j<w;j+=7){let col=tone('#99764e',Math.floor(hash(j,b.y,7)*25)-13),ww=Math.min(6,w-j);rect(c,x+j,y-h/2+3,ww,h-6,col);rect(c,x+j,y-h/2+3,1,h-6,tone(col,19));rect(c,x+j+ww-1,y-h/2+4,1,h-8,'#5e4837');for(let k=0;k<3;k++){let yy=y-h/2+7+hash(j,k,81)*(h-14);rect(c,x+j+2,yy,Math.min(3,ww-2),1,'#694e384d')}}
 for(let sy of [-1,1]){let yy=y+sy*(h/2-2);rect(c,x,yy-2,w,5,'#624835');rect(c,x,yy-2,w,1,'#b29064');for(let j=3;j<w;j+=27){rect(c,x+j-2,yy-4,5,8,'#533c2d');rect(c,x+j-1,yy-4,3,3,'#b39a78');rect(c,x+j,yy-1,1,1,'#e0caa1')}}
}
