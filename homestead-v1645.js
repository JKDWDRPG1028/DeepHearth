"use strict";
/* Hearthstead: one connected, handcrafted landscape made from the existing
   room plans. The original Grand Mead Hall interiors are never re-arranged
   for the stream. Collision, doors, resources and art share this design. */
const HEARTH_LAYOUT=8,HEARTH_SHIFT_EAST=18,HEARTH_GROUND_ENTRY={x:115.5*32,y:88*32};
const HOME_DISTRICTS=[
 {id:'longhouse',x0:7,x1:58,y0:4,y1:52,dx:0,dy:0},
 {id:'guild',x0:59,x1:114,y0:4,y1:37,dx:18,dy:0},
 {id:'craft',x0:59,x1:85,y0:38,y1:52,dx:18,dy:5},
 {id:'south',x0:15,x1:58,y0:53,y1:66,dx:0,dy:7},
 {id:'greenhouse',x0:59,x1:85,y0:53,y1:66,dx:18,dy:7}
];
function districtAt(x,y){return HOME_DISTRICTS.find(b=>x>=b.x0&&x<b.x1+1&&y>=b.y0&&y<b.y1+1)}
let hearthLandscape=null;
const HOMESTEAD_DOORS=[
 // True openings at facade edges, intentionally outside furnishings.
 [59,26,1,3],[76,26,1,3],[7,26,1,3],[41,53,3,1],
 [41,59,3,1],[88,38,3,1],[80,42,3,1],[88,42,3,1],[97,42,3,1],[88,58,3,2],
 [116,37,3,1],[131,12,1,3],[16,68,1,2]
];
function pathPoints(a){let result=[];for(let i=0;i<a.length-1;i++){let p=a[Math.max(0,i-1)],b=a[i],c=a[i+1],d=a[Math.min(a.length-1,i+2)];let n=Math.max(4,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*3));
 for(let j=0;j<n;j++){let t=j/n,t2=t*t,t3=t2*t;result.push([32*.5*((2*b[0])+(-p[0]+c[0])*t+(2*p[0]-5*b[0]+4*c[0]-d[0])*t2+(-p[0]+3*b[0]-3*c[0]+d[0])*t3),32*.5*((2*b[1])+(-p[1]+c[1])*t+(2*p[1]-5*b[1]+4*c[1]-d[1])*t2+(-p[1]+3*b[1]-3*c[1]+d[1])*t3)])}
 }result.push(a[a.length-1].map(n=>n*32));return result}
function segmentDist(px,py,a,b){let dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-a[0]-t*dx,py-a[1]-t*dy)}
function makePathBins(paths){
 let bins=new Map(),size=128;
 for(let a of paths)for(let i=1;i<a.points.length;i++){let p=a.points[i-1],q=a.points[i],pad=a.width/2+100,entry={p,q,w:a.width/2};
  for(let y=Math.floor((Math.min(p[1],q[1])-pad)/size);y<=Math.floor((Math.max(p[1],q[1])+pad)/size);y++)for(let x=Math.floor((Math.min(p[0],q[0])-pad)/size);x<=Math.floor((Math.max(p[0],q[0])+pad)/size);x++){let k=x+1000*y;(bins.get(k)||bins.set(k,[]).get(k)).push(entry)}
 }return bins
}
function pathDistance(s,x,y){let n=Infinity,items=(s.pathBins||=makePathBins(s.paths)).get(Math.floor(x/128)+1000*Math.floor(y/128))||[];for(let a of items)n=Math.min(n,segmentDist(x,y,a.p,a.q)-a.w);return n}
function homesteadIndoor(s,x,y){if(s.runehaven)return runehavenIndoor(s,x,y);let tx=Math.floor(x/32),ty=Math.floor(y/32);return tx>=0&&ty>=0&&tx<s.W&&ty<s.H?s.indoor[ty*s.W+tx]:0}
function homesteadTerrainPass(s,x,y,r=8){if(s.runehaven)return runehavenTerrainPass(s,x,y,r);
 for(let [dx,dy] of [[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r*.707,-r*.707],[r*.707,r*.707],[-r*.707,r*.707],[r*.707,-r*.707]]){
  let px=x+dx,py=y+dy,tx=Math.floor(px/32),ty=Math.floor(py/32);
  if(tx<1||ty<1||tx>=s.W-1||ty>=s.H-1||s.indoor[ty*s.W+tx]===2)return false;
  if(s.river.bridges.some(b=>bridgeRails(b,px,py)))return false;
  if(streamWet(px,py)&&!bridgeDeck(s,px,py,-3)&&!rowDockDeck(s,px,py,-2)||homesteadPondWet(s,px,py)&&!homesteadDock(s,px,py))return false
 }return true
}
function homesteadPondWet(s,x,y){return s.ponds?.some(p=>pondNorm(p,x,y)<1)}
function homesteadDock(s,x,y){return s.ponds.some(p=>{let dir=p.id==='pond-west'?1:-1,offset=dir*(y-p.y);return Math.abs(x-p.x)<=15&&offset>=p.ry-25&&offset<=p.ry+30})}
function pondNorm(p,x,y){let dx=(x-p.x)/p.rx,dy=(y-p.y)/p.ry,a=Math.atan2(dy,dx);return Math.hypot(dx,dy)/(1+.10*Math.sin(a*3+p.seed)+.07*Math.sin(a*5+p.seed)+.02*Math.sin(a*13+p.seed))}
function homesteadPath(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))}
function homesteadExterior(s){
 const W=138,H=102,N=W*H,inside=new Uint8Array(N),map=new Uint8Array(N).fill(1),floorStyle=new Uint8Array(N),theme=new Uint8Array(N);
 const original=s;
 // Cut the old continuous structure into several coherent wings. Move every
 // room and its original furnishings together, never individual dining sets.
 for(let b of HOME_DISTRICTS)for(let y=b.y0;y<=b.y1;y++)for(let x=b.x0;x<=b.x1;x++){
  if(x>=original.W||y>=original.H)continue;let old=y*original.W+x,k=(y+b.dy)*W+x+b.dx,v=original.map[old];
  if(v===1||v===3){inside[k]=1;floorStyle[k]=original.floorStyle[old]||0;theme[k]=original.vhTheme[old]||0;if(v===3)floorStyle[k]=1}
 }
 // A southern collection wing: the original compound is untouched.
 for(let y=80;y<=99;y++)for(let x=14;x<=59;x++){if(x===34&&y<94||y===93&&x!==25&&x!==26&&x!==46&&x!==47)continue;let k=y*W+x;inside[k]=1;floorStyle[k]=0;theme[k]=0}
 for(let y=85;y<=87;y++)inside[y*W+34]=1;
 // Walls follow the existing room divisions; country paths replace only
 // the connectors between independent compound buildings.
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!inside[y*W+x]){
  let k=y*W+x;for(let [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]])if(inside[(y+dy)*W+x+dx]===1){inside[k]=2;theme[k]=theme[(y+dy)*W+x+dx];break}
 }
 for(let [x,y,w,h] of [...HOMESTEAD_DOORS,[25,79,3,1],[46,79,3,1]])for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)inside[yy*W+xx]=0;
 let props=[];for(let p of original.props){
  if(p.type==='hearthPond'||p.type==='gardenDoor')continue;let b=districtAt(p.x/32,p.y/32);if(!b)throw Error('Unassigned Hearth fixture: '+p.id);
  props.push({...p,x:p.x+b.dx*32,y:p.y+b.dy*32})
 }
 let rooms=original.rooms.map(r=>{let b=districtAt(r.x,r.y);if(!b)throw Error('Unassigned Hearth room '+r.name);return {...r,x:r.x+b.dx,y:r.y+b.dy,name:r.name==='Rune-water Gallery'?'Quiet Gallery':r.name}});
 rooms.push({name:'The Twelvefold Library',wing:'library',x:14,y:80,w:20,h:13,stone:false},{name:'Curiosity Gallery',wing:'hall',x:35,y:80,w:25,h:13,stone:false},{name:'Furnishing Gallery',wing:'hall',x:14,y:94,w:46,h:6,stone:false});
 // Relic vault treasury, separate guild recruiter hall and training service.
 const move=(id,x,y)=>{let p=props.find(q=>q.id===id);if(p){p.x=x*32;p.y=y*32}};
 move('bank',54.4,49.4);move('trainer',120,16.4);let gi=0;
 for(let p of props.filter(p=>p.type==='guildVendor')){p.x=(111.4+gi++*3.6)*32;p.y=13.1*32}
 if(hearthLandscape)return {...original,...hearthLandscape.static,props:props.concat(hearthLandscape.props.map(p=>({...p})))};
 let baseCount=props.length,b=makeRiverBridges(),paths=[];
 const road=(a,width=53)=>paths.push({points:pathPoints(a),width});
 // Paths arrive at each bridge's centre on both banks. Curves and branches
 // provide landmark-to-landmark connections rather than decorative stripes.
 let left=i=>b[i].left/32,right=i=>b[i].right/32;
 road([[59,27.5],[left(1)-1.8,27.5],[left(1),27.5],[right(1),27.5],[right(1)+1.9,27.5],[76.6,27.5],[78,27.5]],64);
 road([[60.1,27.5],[60.5,21],[61.4,16],[left(0)-1.5,13.5],[left(0),13.5],[right(0),13.5],[right(0)+2,13.5],[75.7,19],[76.1,27.5]],44);
 road([[60.1,27.5],[59.8,34],[60.7,41],[61.8,47],[left(2)-1.6,53.5],[left(2),53.5],[right(2),53.5],[right(2)+1.4,53.5],[77.2,55],[88.9,58.5]],55);
 road([[43,51.8],[1366/32,54],[1366/32,58.6],[42.5,59.8]],66);
 road([[43,58.9],[47,59],[51,58.9],[53,59.1]],37);
 road([[88.9,38],[88.9,42.8]],62);road([[81.5,43],[81.5,40.5],[88.9,40.1],[98.5,40.7],[98.5,43]],45);road([[88.9,55.9],[88.9,60.8]],60);
 road([[76.1,27.5],[75.9,36.5],[76.2,44],[77.1,52.4],[77.2,55]],45);
 road([[88.9,58.5],[99,58.7],[104.5,55],[110,53],[118.6,53],[130.1,53.8]],51);
 road([[116.9,36.8],[116.9,40.1],[117.4,45],[118.6,53],[118,62.1],[121.8,66],[120.3,72.4]],50);
 road([[131.2,13.5],[134.2,17],[134.3,28],[133.7,37],[131.5,43.8],[130.1,53.8]],43);
 road([[7.7,27.5],[4.9,28.8],[5.4,39],[6.7,49.4],[12,55],[18.8,54.4],[19.4,56.9],[19.8,59.8],[20.5,60.6]],43);
 road([[20.5,60.6],[14.5,60],[12.6,66.5],[16.2,73.1],[23,74.4],[31,74.4],[38.5,72]],37);
 road([[59,61],[60.8,69],[57.5,74],[45.5,75],[38.5,72]],39);
 road([[104.5,55],[105.5,50.5],[108.7,49.2]],40);
 road([[31,74.4],[27,76.8],[26.5,79.7]],52);road([[38.5,72],[45,75.5],[47.5,79.7]],52);
 road([[121,65],[123.5,62.6],[126,61.2]],37);
 let home={...original,W,H,props,rooms,map,indoor:inside,floorStyle,vhTheme:theme,layoutVersion:HEARTH_LAYOUT,homestead:true,paths,river:{bridges:b},ponds:[],grove:{x:22*32,y:73.5*32},seed:316397};
 const outdoor=(type,id,x,y,ex={})=>{let p={type,id,x:x*32,y:y*32,fw:0,fd:0,outdoor:true,...ex};props.push(p);return p};
 // A single game world: the old node IDs, 7-cast pond stocks, planted
 // grades and 12-hour recovery timestamps are kept, only their positions move.
 for(let [id,x,y,rx,ry,dir] of [['pond-west',109.8,45.6,3.9,2.75,1],['pond-east',127.1,66.7,4.1,3,-1]]){
  let p={id,x:x*32,y:y*32,rx:rx*32,ry:ry*32,seed:x};home.ponds.push(p);
  outdoor('gardenPond',id,x,y+dir*(ry+.7),{node:'pond',name:'Silverfin pond',variant:0})
 }
 for(let [i,[x,y]] of [[121.4,41.8],[124.3,40.7],[127.1,42.3],[128.6,45.6],[124.5,46]].entries())outdoor('gardenOre','ore-'+i,x,y,{node:'ore',name:'Mountain vein',fw:27,fd:17,variant:i});
 for(let [i,[x,y,id]] of [[106.5,51.2,'sage'],[109.1,50.4,'root'],[112,51.5,'bloom'],[115.4,50.4,'sage'],[120.2,50.3,'bloom'],[123.3,50.4,'root'],[126.5,51.1,'root'],[132.2,51.2,'sage'],[133.1,57.9,'bloom'],[125.1,58.1,'root'],[121.8,59.3,'sage'],[111.4,65.7,'bloom']].entries())outdoor('gardenHerb','herb-'+i,x,y,{node:'herb',ingredient:id,name:INGREDIENTS[id].name,fw:19,fd:12,variant:i});
 // Paired crop beds, with real gaps between rows and along all sides.
 const farm={x:112.6*32,y:59.1*32,w:11.6*32,h:7.3*32};home.farm=farm;
 for(let i=0;i<6;i++)outdoor('gardenPlot','plot-'+i,109.3+(i%3)*3.35,57.2+Math.floor(i/3)*3.4,{node:'plot',name:'Barley plot '+(i+1),variant:i});
 for(let i=0;i<10;i++){let x=107.3+i*1.16;if(i!==4&&i!==5){outdoor('gardenFence','farmN'+i,x,55.35,{fw:30,fd:6});outdoor('gardenFence','farmS'+i,x,62.85,{fw:30,fd:6})}}
 for(let i=0;i<7;i++){if(i===3)continue;outdoor('gardenFence','farmW'+i,106.9,56+i,{vertical:true,fw:7,fd:28});outdoor('gardenFence','farmE'+i,118.2,56+i,{vertical:true,fw:7,fd:28})}
 outdoor('gardenSign','farmSign',113.2,54.6,{text:'FARM'});outdoor('gardenSign','mineSign',121.7,48.9,{text:'QUARRY'});outdoor('gardenSign','pondSign',106.9,49.2,{text:'FISHING'});
 outdoor('gardenSign','groveSign',20.4,71.6,{text:'GROVE'});outdoor('gardenSign','eastSign',75.2,25.7,{text:'GUILDS'});
 outdoor('gardenSign','hallSign',59.6,25.5,{text:'HALL'});outdoor('gardenSign','craftSign',86.8,57.2,{text:'FORGES'});
 outdoor('gardenBench','groveBench',21,72.1,{fw:38,fd:12});
 outdoor('gardenBench','riverBench',60.3,25.1,{fw:38,fd:12});
 outdoor('gardenBench','riverBench2',73.8,48.1,{fw:38,fd:12});
 // Map data is a coarse minimap representation only. Actual movement uses
 // analytic banks, dock shape and real floor/wall/fixture collision.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let k=y*W+x,px=x*32+16,py=y*32+16;if(inside[k]){map[k]=inside[k];continue}if(x===0||y===0||x===W-1||y===H-1)map[k]=0;else if(streamWet(px,py)&&!bridgeDeck(home,px,py)||homesteadPondWet(home,px,py))map[k]=3;else{map[k]=1;floorStyle[k]=pathDistance(home,px,py)<0?7:6}}
 props.push({id:'indoor-fish-pond',type:'hearthPond',river:true,x:streamCenter(b[1].y),y:b[1].y,fw:0,fd:0,ground:true});
 addHomesteadWoodland(home,outdoor);
 // Forest fringe south of the old map: avoid annex walls, paths and water.
 for(let i=0;i<210;i++){let x=3+hash(i,1,140)*132,y=81+hash(i,2,140)*19;if(homesteadIndoor(home,x*32,y*32)||pathDistance(home,x*32,y*32)<45||streamWet(x*32,y*32)||x>=13&&x<=60)continue;
  if(props.some(p=>p.type==='homesteadTree'&&dist(p,{x:x*32,y:y*32})<50))continue;outdoor('homesteadTree','south-tree-'+i,x,y,{fw:17,fd:13,radius:23+hash(i,3,140)*14,variant:i%8,treeSeed:i*131+1463})}

 // Clear only the vegetation and rocks displaced by the traced pools.
 for(let i=props.length-1;i>=baseCount;i--){let p=props[i];if(!['homesteadTree','homesteadFern','homesteadStone','homesteadFlowers'].includes(p.type))continue;let pad=(p.radius||p.size||8)*.75+15;if(!streamShoreClear(p.x,p.y,pad)||home.river.bridges.some(b=>bridgeIn(b,p.x,p.y,pad+16)))props.splice(i,1)}

 for(let y=44;y<H*32-28;y+=23)for(let side of [-1,1]){let n=hash(y,side,716),x=streamBank(y,side)+side*(11+n*26);if(n<.37||bridgeDeck(home,x,y,65)||pathDistance(home,x,y)<10||!streamShoreClear(x,y,6))continue;
  outdoor('homesteadBankPlant','bankPlant-'+y+'-'+side,x/32,y/32,{variant:n>.78?9:n>.62?10:7,size:17+n*20})
 }

 // Install the short dock spur after the original woodland RNG has run.
 // The established landscape remains identical outside this small landing.
 road([[60.1,37.8],[61.2,37.8],[rowDockSpec().x/32,ROW_DOCK_Y/32]],36);
 home.pathBins=null;
 for(let y=Math.floor(ROW_DOCK_Y/32)-2;y<=Math.floor(ROW_DOCK_Y/32)+2;y++)for(let x=58;x<=64;x++){let k=y*W+x;if(!inside[k]&&map[k]===1&&pathDistance(home,x*32+16,y*32+16)<0)floorStyle[k]=7}
 const {props:allProps,enemies,loot,seen,start,architecture,...fixed}=home;hearthLandscape={static:fixed,props:allProps.slice(baseCount).map(p=>({...p}))};
 return home
}
function addHomesteadWoodland(s,add){
 // Loose stands, clear sightlines along roads, bridges, fishing docks and
 // building entrances. Canopy silhouettes never hang over the bridges.
 const rand=rng(683674),w=s.W*32,h=s.H*32,trees=[];
 function clear(x,y,pad){
  if(x<28||y<28||x>w-28||y>h-28||s.river.bridges.some(b=>bridgeIn(b,x,y,pad+45))||pathDistance(s,x,y)<pad+15||Math.abs(x-originalStreamCenter(y))<originalStreamHalf(y)+pad+23||s.ponds.some(p=>Math.hypot((x-p.x)/(p.rx+pad+15),(y-p.y)/(p.ry+pad+15))<1)||s.props.some(p=>p.outdoor&&Math.hypot(x-p.x,y-p.y)<pad+32))return false;
  if(Math.abs(x-s.grove.x)<142&&Math.abs(y-s.grove.y)<60)return false;
  for(let dy=-pad-28;dy<=pad+28;dy+=24)for(let dx=-pad-23;dx<=pad+23;dx+=24)if(homesteadIndoor(s,x+dx,y+dy))return false;
  return true
 }
 for(let i=0;i<2450;i++){
  let x=36+rand()*(w-72),y=48+rand()*(h-96),edge=Math.min(x,y,w-x,h-y),radius=24+rand()*17;
  let forest=edge<150||x<7*32||y>72*32||x>132*32||x>58*32&&x<63*32||x>72*32&&x<77*32;
  if((forest?rand()>.88:rand()>.31)||!clear(x,y,radius*.92)||trees.some(p=>Math.hypot(p.x-x,p.y-y)<(p.radius+radius)*.78))continue;
  // Leave open ground between buildings and agricultural features.
  if(x>104*32&&x<132*32&&y>39*32&&y<72*32)continue;
  let p=add('homesteadTree','woodland-tree-'+trees.length,x/32,y/32,{fw:17,fd:13,radius,variant:Math.floor(rand()*8),treeSeed:Math.floor(rand()*1e6)});trees.push(p)
 }
 for(let i=0;i<2050;i++){
  let x=28+rand()*(w-56),y=32+rand()*(h-64);if(!clear(x,y,5)||trees.some(p=>Math.hypot(p.x-x,p.y-y)<p.radius*.36)||x>106*32&&x<132*32&&y>39*32&&y<72*32)continue;
  let n=rand();if(n<.5)add('homesteadFern','fern-'+i,x/32,y/32,{variant:Math.floor(rand()*5),size:11+rand()*15});
  else if(n<.72)add('homesteadStone','stone-'+i,x/32,y/32,{variant:Math.floor(rand()*5),radius:6+rand()*12,fw:10,fd:7});
  else add('homesteadFlowers','flowers-'+i,x/32,y/32,{variant:Math.floor(rand()*4),size:9+rand()*13})
 }
}
function homesteadRock(c,x,y,r,variant=0,wet=false){
 const a=r*.91,base=wet?'#68796d':'#74786b',seed=Math.round(x+y+variant*13);
 ellipse(c,x+2,y+r*.32,r*1.08,r*.45,'#253c3266');
 let pts=[[x-r,y+r*.15],[x-r*.74,y-r*.58],[x-r*.25,y-r*.86],[x+r*.35,y-r*.79],[x+r*.88,y-r*.24],[x+r*.93,y+r*.29],[x+r*.42,y+r*.62],[x-r*.55,y+r*.55]];
 poly(c,pts,'#3c4942');poly(c,[[x-r*.8,y+r*.02],[x-r*.62,y-r*.5],[x-r*.2,y-r*.72],[x+a*.35,y-r*.67],[x+r*.57,y-r*.24],[x+r*.08,y+r*.06]],tone(base,12));poly(c,[[x-r*.8,y+r*.08],[x+r*.08,y+r*.06],[x+r*.72,y-r*.18],[x+r*.81,y+r*.26],[x+r*.37,y+r*.51],[x-r*.5,y+r*.42]],tone(base,-13));
 if(r>7){poly(c,[[x-r*.66,y-r*.46],[x-r*.26,y-r*.65],[x+r*.09,y-r*.58],[x-r*.2,y-r*.38]],tone(base,37));rect(c,x-r*.42,y-r*.08,r*.35,1,'#455347');if(hash(seed,81,19)>.35)poly(c,[[x-r*.77,y-r*.15],[x-r*.4,y-r*.31],[x-r*.25,y-r*.12],[x-r*.46,y+r*.08]],'#67794c')}
}
function pathBand(c,a,w,color){
 let edges=[[],[]];for(let i=0;i<a.points.length;i++){let [x,y]=a.points[i],p=a.points[Math.max(0,i-1)],q=a.points[Math.min(a.points.length-1,i+1)],angle=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2;
  for(let side of [-1,1]){let jitter=3*Math.sin(x*.075+y*.053+side)+2*Math.sin(x*.133-y*.17+side*2),r=w*.5+jitter;edges[side===-1?0:1].push([x+side*Math.cos(angle)*r,y+side*Math.sin(angle)*r])}
 }
 c.fillStyle=color;c.beginPath();edges[0].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));edges[1].reverse().forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill();
 // Blend each junction into its neighboring paths, without dark end-cap lines.
 for(let i of [0,a.points.length-1]){let [x,y]=a.points[i];c.beginPath();c.arc(x,y,w*.48,0,Math.PI*2);c.fill()}
}
function pathTexture(c,a){
 for(let i=0;i<a.points.length;i++){let [x,y]=a.points[i],prev=a.points[Math.max(0,i-1)],next=a.points[Math.min(i+1,a.points.length-1)],dir=Math.atan2(next[1]-prev[1],next[0]-prev[0]);
  for(let j=0;j<4;j++){let n=hash(i,j+14,x|0),off=(n-.5)*(a.width-8),px=x+Math.cos(dir+Math.PI/2)*off,py=y+Math.sin(dir+Math.PI/2)*off,len=2+hash(i,j,218)*6;
   rect(c,px,py,len,1+hash(j,i,8)*2,n>.51?'#6c664b51':'#c6ad776a');if(n>.82)rect(c,px-1,py-1,2,1,'#dbbd858c')
  }
 }
}
function homesteadPondPath(c,p,scale=1){c.beginPath();for(let i=0;i<=96;i++){let a=i/96*Math.PI*2,r=(1+.10*Math.sin(a*3+p.seed)+.07*Math.sin(a*5+p.seed)+.02*Math.sin(a*13+p.seed))*scale,x=p.x+Math.cos(a)*p.rx*r,y=p.y+Math.sin(a)*p.ry*r;if(i)c.lineTo(x,y);else c.moveTo(x,y)}c.closePath()}
function paintFishingPond(c,p){
 for(let [scale,color] of [[1.12,'#4b563e'],[1.07,'#6b6b58'],[1,'#234d55'],[.97,'#3b7479'],[.85,'#2a626e'],[.69,'#215461']]){homesteadPondPath(c,p,scale);c.fillStyle=color;c.fill()}
 c.save();homesteadPondPath(c,p,.96);c.clip();hearthTextureFill(c,3,.61,p.x-p.rx-8,p.y-p.ry-8,p.rx*2+16,p.ry*2+16);for(let i=0;i<80;i++){let a=i*2.399,n=hash(i,p.seed,22),r=Math.sqrt(n)*.93,x=p.x+Math.cos(a)*p.rx*r,y=p.y+Math.sin(a)*p.ry*r;rect(c,x,y,4+n*9,1,'#8cc5c04d')}c.restore();
 for(let i=0;i<32;i++){let a=i*2.399,n=hash(i,p.seed,22),x=p.x+Math.cos(a)*p.rx*1.04,y=p.y+Math.sin(a)*p.ry*1.04;if(Math.abs(x-p.x)<15&&Math.abs(y-p.y)>p.ry*.8)continue;if(n>.4)homesteadRock(c,x,y,5+n*7,i,true)}
}
const HOMESTEAD_CANVAS_SCALE=.75;
const hearthTextureTiles=new Map();
function hearthTexture(c,index){
 if(!dhReady(hearthTerrainAtlas))return null;
 if(!hearthTextureTiles.has(index)){
  // Mirrored edges disappear into adjacent repeats. The 192px source tile
  // is doubled with nearest-neighbor pixels to match the game's native art.
  let d=imageCanvas(768,768),m=d.getContext('2d');m.imageSmoothingEnabled=false;
  let sx=index%2*192,sy=Math.floor(index/2)*192;
  for(let y=0;y<2;y++)for(let x=0;x<2;x++){m.save();m.translate(x*384+(x?384:0),y*384+(y?384:0));m.scale(x?-1:1,y?-1:1);m.drawImage(hearthTerrainAtlas,sx,sy,192,192,0,0,384,384);m.restore()}
  hearthTextureTiles.set(index,d)
 }return c.createPattern(hearthTextureTiles.get(index),'repeat')
}
function hearthTextureFill(c,index,alpha,x,y,w,h){let tex=hearthTexture(c,index);if(!tex)return;c.save();c.globalAlpha=alpha;c.fillStyle=tex;c.fillRect(x,y,w,h);c.restore()}

let hearthGroundRaster=null,hearthRasterHasTexture=false,hearthDryRaster=null,hearthDryKey=null,hearthDryRandState=0,hearthRasterStamp=null,hearthRasterCuts=null,hearthRasterDryKey=null;
function buildHomesteadTerrain(s){
 const res=HOMESTEAD_CANVAS_SCALE,W=s.W*32,H=s.H*32,key=[W,H,!!s.runehaven,dhReady(hearthTerrainAtlas)].join(':');
 if(!hearthDryRaster||hearthDryKey!==key){
 const d=imageCanvas(W*res,H*res),c=d.getContext('2d');
 // A low-frequency hand-toned woodland palette with fine grain; the final
 // raster is rendered nearest-neighbour, matching the original pixel world.
 let im=c.createImageData(d.width,d.height),p=im.data,seed=362913,nx=Math.ceil(d.width/34)+2,ny=Math.ceil(d.height/34)+2,low=new Float32Array(nx*ny),rawRand=rng(seed);let calls=0,rand=()=>{calls++;return rawRand()};
 for(let i=0;i<low.length;i++)low[i]=rand();
 const clampByte=n=>Math.max(0,Math.min(255,n));
 for(let y=0;y<d.height;y++){let gy=Math.floor(y/34),fy=y/34-gy;fy=fy*fy*(3-2*fy);for(let x=0;x<d.width;x++){
  let gx=Math.floor(x/34),fx=x/34-gx;fx=fx*fx*(3-2*fx);let a=low[gy*nx+gx]*(1-fx)+low[gy*nx+gx+1]*fx,b=low[(gy+1)*nx+gx]*(1-fx)+low[(gy+1)*nx+gx+1]*fx,v=a*(1-fy)+b*fy,edge=Math.min(x,y,d.width-1-x,d.height-1-y),shade=(v-.5)*36+(rand()-.5)*9-Math.max(0,38-edge)*.63,i=(y*d.width+x)*4;
  p[i]=clampByte(72+shade);p[i+1]=clampByte(94+shade*1.15);p[i+2]=clampByte(53+shade*.69);p[i+3]=255
 }}
 c.putImageData(im,0,0);c.scale(res,res);c.imageSmoothingEnabled=false;hearthTextureFill(c,0,.77,0,0,W,H);
 // Forest litter, small clover patches and broad irregular fields. Their
 // positions are stable and their contours disappear under roads/buildings.
 for(let i=0;i<33000;i++){let x=rand()*W,y=rand()*H,n=rand();if(n>.72)rect(c,x,y,2+rand()*5,1+rand()*2,'#9ca26629');else if(n<.23)rect(c,x,y,2+rand()*4,1+rand()*2,'#253f2c3e');else{let xx=x|0,yy=y|0;rect(c,xx,yy,2,1,'#b0af703b');rect(c,xx+2,yy-2,1,2,'#6a824b76')}}
 // Stone foundations and cast shadows make each building feel rooted.
 if(!s.runehaven)for(let y=1;y<s.H-1;y++)for(let x=1;x<s.W-1;x++)if(s.indoor[y*s.W+x]){
  for(let [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]])if(!s.indoor[(y+dy)*s.W+x+dx]){
   let px=x*32,py=y*32;if(dx===1){rect(c,px+32,py,9,36,'#293c2c80');rect(c,px+32,py,4,32,'#716f56')}if(dy===1){rect(c,px,py+32,34,10,'#293c2c80');rect(c,px,py+32,32,5,'#716f56')}if(dx===-1)rect(c,px-4,py,4,32,'#786f56');if(dy===-1)rect(c,px,py-3,32,3,'#8a8160')
  }
 }
 for(let [dw,color] of [[14,'#526347'],[7,'#797553'],[0,'#927d5c'],[-10,'#9c8867']])for(let a of s.paths)pathBand(c,a,a.width+dw,color);let trail=hearthTexture(c,1);if(trail){c.save();c.globalAlpha=.85;for(let a of s.paths)pathBand(c,a,a.width-5,trail);c.restore()}for(let a of s.paths)pathTexture(c,a);
 if(s.runehaven)paintRunehavenRoads(c,s);
 hearthDryRaster=d;hearthDryKey=key;hearthDryRandState=(seed+Math.imul(calls,0x6D2B79F5))|0;
 }
 // Preserve the immutable dry terrain. For a single add/undo on an already
 // expanded pond, repaint only its affected rectangle; the original water
 // texture remains aligned in world coordinates. First/last cut uses a full
 // repaint so unedited saves retain the original shoreline exactly.
 const cuts=s.terrainCuts||[],prior=hearthRasterCuts,same=(a,b)=>a.x===b.x&&a.y===b.y&&a.r===b.r;
 let bounds=null;
 if(hearthGroundRaster&&hearthRasterDryKey===key&&prior){
  let n=Math.min(prior.length,cuts.length),prefix=0;while(prefix<n&&same(prior[prefix],cuts[prefix]))prefix++;
  if(prefix===n&&prior.length===cuts.length)return hearthGroundRaster;
  if(prior.length&&cuts.length&&prefix===n&&Math.abs(prior.length-cuts.length)===1){
   let q=(prior.length>cuts.length?prior:cuts)[n],pad=q.r+44;
   bounds={l:Math.max(0,Math.floor((q.x-pad)/4)*4),t:Math.max(0,Math.floor((q.y-pad)/4)*4),r:Math.min(W,Math.ceil((q.x+pad)/4)*4),b:Math.min(H,Math.ceil((q.y+pad)/4)*4)}
  }
 }
 const d=hearthGroundRaster&&hearthGroundRaster.width===Math.round(W*res)&&hearthGroundRaster.height===Math.round(H*res)?hearthGroundRaster:imageCanvas(W*res,H*res),rand=rng(hearthDryRandState);
 const patch=bounds?imageCanvas((bounds.r-bounds.l)*res,(bounds.b-bounds.t)*res):d,c=patch.getContext('2d');
 c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.save();
 if(bounds){const x=bounds.l*res,y=bounds.t*res,w=patch.width,h=patch.height;c.drawImage(hearthDryRaster,x,y,w,h,0,0,w,h);c.setTransform(res,0,0,res,-x,-y)}else{c.drawImage(hearthDryRaster,0,0);c.scale(res,res)}
 paintRuneWater(c,s,bounds);for(let p of s.ponds)if(!bounds||p.x+p.rx*1.2>=bounds.l&&p.x-p.rx*1.2<=bounds.r&&p.y+p.ry*1.2>=bounds.t&&p.y-p.ry*1.2<=bounds.b)paintFishingPond(c,p);
 // Farm loam and sparse ore scree lead to the pre-existing harvestable props.
 let f=s.farm;rect(c,f.x-f.w/2,f.y-f.h/2,f.w,f.h,'#6b6445');rect(c,f.x-f.w/2+5,f.y-f.h/2+5,f.w-10,f.h-10,'#76664c');hearthTextureFill(c,1,.84,f.x-f.w/2+5,f.y-f.h/2+5,f.w-10,f.h-10);
 for(let i=0;i<850;i++){let x=f.x-f.w/2+rand()*f.w,y=f.y-f.h/2+rand()*f.h;rect(c,x,y,2+rand()*4,1,'#3c432e49')}

 // Reeds and wildflowers along the shoreline, except at the bridge landings.
 for(let y=22;y<H-20;y+=19){for(let side of [-1,1]){let n=hash(y,side,518),x=streamBank(y,side)+side*(12+n*8);if(n<.38||bridgeDeck(s,x,y,25)||canalWet(x,y)||terraformCutWet(s,x,y))continue;for(let j=0;j<4;j++){let xx=x+(j-2)*3,yy=y+(j%2)*4;poly(c,[[xx,yy],[xx-2,yy-8-n*9],[xx+1,yy-6],[xx+2,yy]],'#435e3b');if(j%2===0)rect(c,xx-2,yy-8-n*9,3,4,'#92744a')}}}
 for(let x=CANAL_X0+12;x<CANAL_X1;x+=21)for(let side of [-1,1]){let n=hash(x,side,519),y=canalBank(x,side)+side*(9+n*7);if(n<.55||bridgeDeck(s,x,y,30)||mainWaterWet(x,y)||homesteadIndoor(s,x,y)||terraformCutWet(s,x,y))continue;for(let j=0;j<4;j++){let xx=x+j*3,yy=y+(j%2)*3;poly(c,[[xx,yy],[xx-2,yy-7-n*7],[xx+2,yy-5],[xx+2,yy]],'#435e3b')}}
 if(s.runehaven){if(bounds){for(let room of s.rooms)if(room.r+48>=bounds.l&&room.l-48<=bounds.r&&room.b+48>=bounds.t&&room.t-48<=bounds.b)rhMasonry(c,room)}else paintRunehavenBuildings(c,s)}
 c.restore();if(bounds){const dest=d.getContext('2d');dest.setTransform(1,0,0,1,0,0);dest.imageSmoothingEnabled=false;dest.drawImage(patch,bounds.l*res,bounds.t*res);patch.width=1;patch.height=1}hearthRasterCuts=cuts.map(q=>({...q}));hearthRasterDryKey=key;return d
}
function drawHomesteadTerrain(c,s){if(!hearthGroundRaster||hearthRasterStamp!==s.terrainWaterStamp||!hearthRasterHasTexture&&dhReady(hearthTerrainAtlas)){hearthGroundRaster=buildHomesteadTerrain(s);hearthRasterHasTexture=dhReady(hearthTerrainAtlas);hearthRasterStamp=s.terrainWaterStamp}c.save();c.imageSmoothingEnabled=false;c.drawImage(hearthGroundRaster,0,0,s.W*32,s.H*32);c.restore()}
function drawHomesteadTile(c,s,x,y){if(s.runehaven)return;let v=s.indoor[y*s.W+x];if(!v)return;let n=(dx,dy)=>s.indoor[(y+dy)*s.W+x+dx]||0,e=0,wm=0,zm=0;
 for(let [bit,dx,dy] of [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]]){let z=n(dx,dy);if(z!==v)e|=bit;if(z===1)wm|=bit;if(!z)zm|=bit}
 c.drawImage(vhTile(s,x,y,v,e,wm,zm),x*32,y*32)
}
// All foliage is newly drawn pixel artwork. Low-resolution cached crowns
// use layered irregular lobes, directional light and textured shadows.
const homesteadTreeCache=new Map();
function treeLobe(c,x,y,r,color,seed,aspect=.84){
 let pts=[];for(let j=0;j<23;j++){let a=j/23*Math.PI*2,rr=r*(.84+hash(j,seed,38)*.26);pts.push([Math.round(x+Math.cos(a)*rr),Math.round(y+Math.sin(a)*rr*aspect)])}poly(c,pts,color)
}
function homesteadTreeSprite(p){
 let id=p.treeSeed;if(homesteadTreeCache.has(id))return homesteadTreeCache.get(id);
 let radius=p.radius,ww=Math.ceil(radius*2.9),hh=Math.ceil(radius*3.6),d=imageCanvas(Math.ceil(ww/2),Math.ceil(hh/2)),c=d.getContext('2d'),r=radius/2,x=d.width/2,y=d.height-5,random=rng(id),v=p.variant;
 const colors=[['#2e482e','#42643b','#607a43','#829653'],['#37482b','#53663c','#78884a','#9fa05e'],['#3c4d32','#5f7745','#889b54','#b2b46c'],['#3c442c','#6c6a37','#948b45','#b5a45a'],['#263f30','#38553a','#4d6b45','#6c8754'],['#263d30','#395b42','#527d52','#799563'],['#2b4134','#3c5a43','#54744e','#749563'],['#304636','#456744','#638454','#87a569']][v];
 // The trunk and low branching silhouette are visible at the south edge.
 poly(c,[[x-r*.22,y],[x-r*.12,y-r*1.4],[x+r*.12,y-r*1.4],[x+r*.28,y],[x+.03*r,y+r*.09]],'#46382a');
 rect(c,x-r*.14,y-r*.91,Math.max(2,r*.12),r*.85,'#8b7451');poly(c,[[x-r*.18,y-r*.65],[x-r*.73,y-r*1.22],[x-r*.57,y-r*1.29],[x+r*.08,y-r*.83]],'#6d5b43');
 if(v<4){
  let cy=y-r*1.28,clusters=[];
  for(let i=0;i<10;i++){let a=i*2.399,rr=(i===0?0:r*(.18+random()*.57)),size=r*(.38+random()*.29);clusters.push([x+Math.cos(a)*rr,cy+Math.sin(a)*rr*.8,size,Math.floor(random()*10000)])}
  for(let [xx,yy,rr,seed] of clusters)treeLobe(c,xx,yy+1,rr+1,'#253d2c',seed);
  clusters.sort((a,b)=>a[1]-b[1]);
  for(let [xx,yy,rr,seed] of clusters){treeLobe(c,xx,yy,rr,colors[0],seed);treeLobe(c,xx-.5,yy-1,rr*.85,colors[1],seed+3);treeLobe(c,xx-rr*.21,yy-rr*.22,rr*.68,colors[2],seed+15);
   for(let i=0;i<10;i++){let a=random()*Math.PI*2,sr=random()*rr*.51,px=xx+Math.cos(a)*sr,py=yy+Math.sin(a)*sr*.73;
    if(py<yy+rr*.1)rect(c,Math.floor(px),Math.floor(py),1+(random()>.75?1:0),1,colors[random()>.45?3:2]);else if(random()>.5)rect(c,px,py,1,1,colors[0])
   }
  }
 }else{
  for(let j=0;j<6;j++){let yy=y-r*.77-j*r*.32,w=r*(1-j*.095),pts=[[x,yy-r*.94]];for(let k=0;k<7;k++){let t=k/6;pts.push([x-w*t+(k%2?1:-1),yy-r*.8+r*1.1*t])}for(let k=0;k<=10;k++){let t=k/10;pts.push([x-w+2*w*t,yy+Math.sin(k*2.3)*r*.16+1])}pts.push([x+w*.92,yy-r*.02],[x+r*.43,yy-r*.6]);poly(c,pts,colors[0]);poly(c,[[x,yy-r*.94],[x-w*.9,yy-r*.04],[x-r*.46,yy-r*.13],[x-r*.26,yy-r*.02],[x,yy-r*.25]],colors[2]);poly(c,[[x-.5,yy-r*.94],[x-w*.46,yy-r*.24],[x-r*.19,yy-r*.35],[x,yy-r*.32]],colors[3]);
   for(let i=0;i<10;i++){let px=x+(random()-.5)*w*1.5,py=yy-random()*r*.42;rect(c,px,py,1,1,colors[2])}
  }
 }
 const result={d,w:d.width*2,h:d.height*2,anchorY:y*2};homesteadTreeCache.set(id,result);return result
}
function landscapeAsset(c,index,x,y,w,hmax=Infinity){
 if(!dhReady(hearthLandscapeAtlas))return false;let [sx,sy,sw,sh]=HEARTH_LANDSCAPE_RECTS[index],scale=Math.min(w/sw,hmax/sh),ww=Math.round(sw*scale),hh=Math.round(sh*scale);
 c.save();c.imageSmoothingEnabled=false;c.drawImage(hearthLandscapeAtlas,sx,sy,sw,sh,Math.round(x-ww/2),Math.round(y-hh+2),ww,hh);c.restore();return true
}
function drawHomesteadProp(c,p){if(p.type.startsWith("runehaven")){drawRunehavenDetail(c,p);return}
 if(p.type==='homesteadTree'){ellipse(c,p.x+8,p.y+5,p.radius*1.03,p.radius*.43,'#25312974');let id=[0,1,4,0,2,3,2,3][p.variant];if(landscapeAsset(c,id,p.x,p.y,p.radius*2.25,p.radius*3.2))return;let a=homesteadTreeSprite(p);c.save();c.imageSmoothingEnabled=false;c.drawImage(a.d,Math.round(p.x-a.w/2),Math.round(p.y-a.anchorY),a.w,a.h);c.restore();return}
 if(p.type==='homesteadBankPlant'){if(landscapeAsset(c,p.variant,p.x,p.y,p.size,p.size*.85))return;homesteadRock(c,p.x,p.y,7,p.variant,true);return}
 if(p.type==='homesteadStone'){if(landscapeAsset(c,p.variant%2?8:9,p.x,p.y,p.radius*2.25,p.radius*1.7))return;homesteadRock(c,p.x,p.y,p.radius,p.variant);return}
 if(p.type==='homesteadFern'){if(landscapeAsset(c,[5,7,7,6,5][p.variant],p.x,p.y,p.size*1.7,p.size*1.25))return;let r=p.size||8;for(let i=-3;i<=3;i++){let x=p.x+i*r*.27,y=p.y-4-Math.abs(i)*.7;poly(c,[[p.x,p.y],[x-r*.18,y-r*.5],[x+r*.10,y-r*.85],[x+r*.25,y-r*.56],[x+r*.1,y]],i%2?'#637e47':'#4d6e40');rect(c,x,y-r*.6,2,1,'#8da55c')}return}
 if(p.type==='homesteadFlowers'){if(landscapeAsset(c,p.variant%2?11:6,p.x,p.y,p.size*1.5,p.size*1.15))return;for(let i=0;i<5;i++){let a=i*2.4,r=p.size*hash(i,p.variant,40),x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r*.55;rect(c,x,y-4,1,5,'#49683c');rect(c,x-1,y-5,3,2,['#d4cb87','#c4b6c9','#e0bca1','#c8d4b1'][p.variant]);rect(c,x,y-5,1,1,'#e5d29a')}return}
 if(p.type==='gardenPond'){let b=safePondForNode(p);if(b){let dir=p.id==='pond-west'?1:-1,y1=b.y+dir*(b.ry-25),y2=b.y+dir*(b.ry+31),top=Math.min(y1,y2),h=Math.abs(y2-y1);rect(c,p.x-15,top,30,h,'#4d3c2b');for(let j=0;j<h;j+=6){rect(c,p.x-13,top+j,26,5,tone('#99784e',Math.floor(hash(j,p.x,55)*27)-12));rect(c,p.x-13,top+j,26,1,'#c3a178')}for(let xx of [p.x-13,p.x+13]){rect(c,xx-2,top+1,4,h-2,'#624831');rect(c,xx-1,top+1,1,h-2,'#d1ac79')}return}}
 drawGroundProp(c,p)
}
function safePondForNode(p){return scene?.ponds?.find(q=>q.id===p.id)}
function homesteadCompanions(s,objects,visible){
 if(!s.homestead||!player)return;let list=PETS.filter(d=>petOwned(d.id)&&d.id!==player.pet);
 for(let [i,d] of list.entries()){let a=i*2.399+clock*(d.fly?.31:.12),r=24+Math.floor(i/4)*27,x=s.grove.x+Math.cos(a)*r,y=s.grove.y+Math.sin(a)*r*.52;if(!visible(x,y,80))continue;let dx=-Math.sin(a),dy=Math.cos(a)*.52,dir=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0,p={...d,x,y,dir,phase:clock*2+i,moving:true,side:dx>0?1:-1};objects.push({y,draw:()=>drawPetActor(ctx,p)})}
}
