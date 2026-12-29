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
 // The two newly traced north pools. Smooth their ends near existing bridge
 // landings so all original crossings retain dry, usable approaches.
 [[20,null,null],[40,2015,2241],[64,1940,2292],[80,1918,2324],[112,1904,2349],[144,1903,2370],[176,1903,2387],[208,1909,2397],[240,1927,2398],[272,1942,2399],[304,1942,2399],[336,1952,2397],[352,1980,2396],[368,2057,2394],[384,2066,2389],[394,2080,2330],[404,2095,2235],[412,null,null]],
 [[475,null,null],[496,2055,2180],[512,2043,2231],[528,2030,2276],[544,2023,2293],[576,2020,2314],[608,2022,2332],[640,2020,2349],[672,2015,2352],[704,2015,2364],[736,2020,2370],[768,2046,2372],[784,2071,2369],[800,2118,2348],[816,2136,2260],[841,null,null]],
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
// The canal runs east-west from the west garden to the lower Rune-water
// basin. Each knot was taken from the second blue markup. Its rounded blind
// end and curved banks are part of the same navigable water body.
const CANAL_KNOTS=[[682,1738,1738],[696,1725,1756],[720,1712,1778],[744,1707,1790],[768,1709,1833],[792,1707,1846],[840,1704,1861],[864,1702,1861],[888,1704,1860],[912,1719,1859],[936,1745,1859],[960,1747,1856],[1008,1732,1862],[1056,1717,1861],[1128,1717,1856],[1200,1727,1851],[1248,1745,1851],[1296,1752,1851],[1368,1747,1851],[1440,1747,1851],[1488,1745,1850],[1536,1725,1844],[1608,1720,1839],[1680,1709,1841],[1728,1704,1854],[1752,1702,1887],[1776,1697,1900],[1848,1690,1902],[1896,1677,1902],[1944,1644,1907],[1992,1641,1917],[2016,1650,1916],[2040,1681,1915],[2064,1713,1913],[2088,1743,1911],[2112,1754,1908],[2160,1764,1900],[2210,1792,1900]];
const CANAL_X0=CANAL_KNOTS[0][0],CANAL_X1=CANAL_KNOTS.at(-1)[0];
function canalTrace(x,i){
 let k=CANAL_KNOTS,j=0;while(j<k.length-2&&x>k[j+1][0])j++;
 let a=k[j],b=k[j+1],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0]))),u=t*t*(3-2*t);
 return a[i]*(1-u)+b[i]*u+Math.sin(x*.081+i)*1.1*Math.sin(Math.PI*Math.max(0,Math.min(1,(x-CANAL_X0)/20)))
}
const CANAL_CACHE=[1,2].map(i=>Float32Array.from({length:CANAL_X1-CANAL_X0+2},(_,n)=>canalTrace(CANAL_X0+n,i)));
function canalBank(x,side){let v=Math.max(0,Math.min(CANAL_X1-CANAL_X0,x-CANAL_X0)),i=Math.floor(v),f=v-i,a=CANAL_CACHE[side===-1?0:1];return a[i]*(1-f)+a[i+1]*f}
function mainWaterWet(x,y){return x>streamBank(y,-1)&&x<streamBank(y,1)}
function canalWet(x,y){return x>CANAL_X0&&x<CANAL_X1&&y>canalBank(x,-1)&&y<canalBank(x,1)}
function streamWet(x,y){return mainWaterWet(x,y)||canalWet(x,y)}
function streamShoreClear(x,y,pad=0){for(let [dx,dy] of [[0,0],[-pad,0],[pad,0],[0,-pad],[0,pad],[-pad,-pad],[-pad,pad],[pad,-pad],[pad,pad]])if(streamWet(x+dx,y+dy))return false;return true}
function makeRiverBridges(){
 let list=HOMESTEAD_BRIDGE_Y.map((y,i)=>{
  let left=Infinity,right=-Infinity;for(let j=-26;j<=26;j+=2){left=Math.min(left,originalStreamBank(y+j,-1));right=Math.max(right,originalStreamBank(y+j,1))}
  return {id:'bridge-'+(i+1),y,left:left-22,right:right+22,half:25}
 });
 const x=1366,half=50;let top=Infinity,bottom=-Infinity;
 for(let dx=-half;dx<=half;dx+=2){top=Math.min(top,canalBank(x+dx,-1));bottom=Math.max(bottom,canalBank(x+dx,1))}
 list.push({id:'bridge-4',vertical:true,x,y:(top+bottom)/2,top:top-30,bottom:bottom+33,half});
 return list
}
function bridgeIn(b,x,y,pad=0){return b.vertical?y>=b.top-pad&&y<=b.bottom+pad&&Math.abs(x-b.x)<=b.half+pad:x>=b.left-pad&&x<=b.right+pad&&Math.abs(y-b.y)<=b.half+pad}
function bridgeRails(b,x,y){return b.vertical?y>b.top&&y<b.bottom&&Math.abs(Math.abs(x-b.x)-(b.half-2))<2.8:x>b.left&&x<b.right&&Math.abs(Math.abs(y-b.y)-(b.half-2))<2.8}
function bridgeDeck(s,x,y,pad=0){return s.river?.bridges.some(b=>bridgeIn(b,x,y,pad))}
function riverAt(s,x,y){return streamWet(x*32+16,y*32+16)}
function riverBridgeAt(s,x,y){return !!bridgeDeck(s,x*32+16,y*32+16)}
function riverDistance(p,a){
 if(!scene?.river)return Infinity;
 if(streamWet(a.x,a.y))return 0;let best=Infinity;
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
 if(y<r+3||y>H-r-3||!streamWet(x,y))return false;
 return streamWet(x-r,y)&&streamWet(x+r,y)&&streamWet(x,y-r)&&streamWet(x,y+r)&&streamWet(x-r*.707,y-r*.707)&&streamWet(x+r*.707,y-r*.707)&&streamWet(x-r*.707,y+r*.707)&&streamWet(x+r*.707,y+r*.707)
}
function fishWaterLine(a,b,r,H){
 let n=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/5);
 for(let i=0;i<=n;i++){let f=i/Math.max(1,n);if(!fishWaterPoint(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,r,H))return false}return true
}
let runeFishNavigation=null;
function fishNav(H){
 if(runeFishNavigation?.H===H)return runeFishNavigation;
 let step=FISH_NAV_STEP,minX=650,W=Math.ceil((2460-minX)/step)+1,rows=Math.ceil(H/step)+1,grid=new Int32Array(W*rows).fill(-1),nodes=[];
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
 const H=Math.min(s?.H||80,80)*32,key=d.id+':'+i,states=s.fishMotion??=(new Map());let f=states.get(key);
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
 if(end>1600&&start<1950){
  let lo=Math.max(CANAL_X0+Math.max(0,inset),minX),hi=Math.min(CANAL_X1,maxX);
  if(hi>lo){c.moveTo(hi,canalBank(hi,-1)+inset);for(let x=hi;x>=lo;x-=4)c.lineTo(x,canalBank(x,-1)+inset);c.lineTo(lo,canalBank(lo,-1)+inset);
   for(let x=lo;x<=hi;x+=4)c.lineTo(x,Math.max(canalBank(x,-1)+inset,canalBank(x,1)-inset));c.lineTo(hi,canalBank(hi,1)-inset);c.closePath()}
 }
}
function paintRuneWater(c,s){
 const H=s.H*32;
 // Damp, rounded bedrock banks taper into the grass; no rectangular tile teeth.
 for(let [pad,color] of [[-19,'#3b503d'],[-13,'#565848'],[-8,'#6a6a58']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,-16);c.clip();hearthTextureFill(c,2,.83,18*32,0,61*32,H);c.restore();
 for(let [pad,color] of [[-3,'#394e4a'],[0,'#183e47'],[3,'#31666b'],[10,'#285c66'],[18,'#23515f']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,2);c.clip();hearthTextureFill(c,3,.72,18*32,0,61*32,H);c.restore();
 // Irregular individually faceted bank stones embedded in the shoreline.
 for(let side of [-1,1])for(let y=8;y<H-12;y+=12+Math.floor(hash(y,side,779)*12)){
  let x=streamBank(y,side)+side*(5+hash(y,side,78)*6),n=hash(y,side,423),r=4+n*9;
  if(n<.40||canalWet(x,y)||bridgeDeck(s,x,y,15))continue;
  homesteadRock(c,x,y,r*(.8+n*.55),Math.floor(n*4),true)
 }
 for(let side of [-1,1])for(let x=CANAL_X0+6;x<CANAL_X1;x+=12+Math.floor(hash(x,side,771)*13)){let n=hash(x,side,423),y=canalBank(x,side)+side*(5+n*6);if(n<.36||mainWaterWet(x,y)||bridgeDeck(s,x,y,17))continue;homesteadRock(c,x,y,(4+n*9),Math.floor(n*4),true)}
 c.save();streamPath(c,H,1);c.clip();
 // Ribbon-like ripples follow the stream rather than tile rows.
 for(let y=10;y<H;y+=11){let n=hash(y,88,135),side=n>.5?1:-1,x=streamCenter(y)+(n-.5)*(streamHalf(y)*1.65),len=7+hash(y,37,12)*24;
  c.strokeStyle=n>.73?'#6ab1ad72':'#76b4b335';c.lineWidth=n>.6?1.7:1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+clamp((streamCenter(y+len)-streamCenter(y))*.55,-5,5)+side*3,y+len*.5,x+clamp(streamCenter(y+len)-streamCenter(y),-8,8),y+len);c.stroke()
 }
 // Broad basins carry scattered soft glints with no repetitive lanes.
 for(let y=32;y<2490;y+=10){let hw=streamHalf(y);if(hw<70)continue;for(let i=0;i<Math.floor(hw/37);i++){let n=hash(y,i,631),x=streamBank(y,-1)+12+n*(hw*2-24),l=4+hash(y,i,632)*15;c.strokeStyle='#92c7c342';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.5,y-1.5,x+l,y);c.stroke()}}
 for(let x=CANAL_X0+15;x<CANAL_X1;x+=14){let n=hash(x,71,9),y=canalBank(x,-1)+9+n*Math.max(0,canalBank(x,1)-canalBank(x,-1)-18);c.strokeStyle='#92c7c342';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y-2,x+13,y+1);c.stroke()}
 // Visible cobbles under the shallows, and occasional reeds at the margins.
 for(let y=18;y<H;y+=17){let n=hash(y,89,913),side=n>.5?1:-1,x=streamCenter(y)+side*(streamHalf(y)-6-n*7);c.fillStyle='#5f8e864d';c.beginPath();c.ellipse(x,y,3+n*4,4+n*4,0,0,Math.PI*2);c.fill()}
 c.restore()
}
function drawHearthRiver(c,s,x0,y0,x1,y1){
 if(!s.river)return;let fish=riverFishFrame(s,clock);if(x1*32<CANAL_X0-32||x0*32>79*32)return;
 let H=s.H*32,start=Math.max(0,y0*32-24),end=Math.min(H,(y1+1)*32+24);
 c.save();streamPath(c,H,2,start,end,x0*32-32,(x1+1)*32+32);c.clip();
 for(let i=Math.floor(start/38);i<Math.ceil(end/38);i++){let n=hash(i,42,63),y=i*38+((clock*9+n*27)%38),x=streamCenter(y)+(n-.5)*streamHalf(y)*1.5;
  c.strokeStyle='#b0dedb66';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y+5,x+clamp(streamCenter(y+12)-streamCenter(y),-5,5),y+12);c.stroke()}
 if(start<1950&&end>1600)for(let i=Math.floor(Math.max(CANAL_X0,x0*32-30)/35);i<=Math.ceil(Math.min(CANAL_X1,(x1+1)*32+30)/35);i++){let x=i*35+(clock*6%35),n=hash(i,27,62),y=canalBank(x,-1)+n*(canalBank(x,1)-canalBank(x,-1));c.strokeStyle='#b0dedb55';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+8,y-2,x+15,y);c.stroke()}
 for(let q of fish)if(q.x>=x0*32-35&&q.x<=(x1+1)*32+35&&q.y>=start-30&&q.y<=end+30)drawSpeciesFish(c,q.d,q.x,q.y,q.angle,1,clock,false)
 drawWaterfrontWater(c,s,x0,y0,x1,y1);c.restore();
 for(let b of s.river.bridges){if(b.vertical){if(b.bottom<start-35||b.top>end+35||b.x<x0*32-80||b.x>(x1+1)*32+80)continue;c.save();c.translate(b.x,b.y);c.rotate(Math.PI/2);drawWoodCrossing(c,{left:b.top-b.y,right:b.bottom-b.y,y:0,half:b.half});c.restore()}else{if(b.y<start-35||b.y>end+35)continue;drawWoodCrossing(c,b)}}
 if(s.rowDock&&s.rowDock.y>=start-45&&s.rowDock.y<=end+45)drawRowDock(c,s)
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
