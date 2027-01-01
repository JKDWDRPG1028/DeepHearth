"use strict";
/* Runehaven: original organic stone settlement. Polygon walls, openings,
   roads, scenery and collision use the same world-coordinate geometry. */
const RUNEHAVEN_ROOMS=[
 ['Grand Mead Hall',32,23,25.5,23,'apsidal','s','mead'],
 ['Arrival Vestibule',40,41,12,10,'round','ns','arrival'],
 ['The Ember Taproom',10.5,30,14,15,'lobed','e','mead'],
 ['Kitchen & Pantry',10,12,13.5,14,'bevel','s','mead'],
 ['Provision Cellar',9,49,12,13,'bevel','s','store'],
 ['Guest Chamber I',23,5.5,9,8,'round','s','guest'],
 ['Guest Chamber II',34,5.5,9,8,'round','s','guest'],
 ['Guest Chamber III',45,5.5,9,8,'round','s','guest'],
 ['Guest Chamber IV',55,5.5,9,8,'round','s','guest'],
 ['Hall of Sagas',105,51,25,15,'apsidal','n','saga'],
 ['Hall of Conquests',122,71,25,17,'apsidal','n','saga'],
 ['Vault Relic Gallery',99,72,16,17,'jewel','n','saga'],
 ['Library of Runes',24,46,17,15,'lobed','n','library'],
 ['Blacksmith',86,11,15,13,'forge','s','forge'],
 ['Leatherworker',105,12,15,14,'circle','s','leather'],
 ['Tailor',124,10.5,15,14,'lobed','s','tailor'],
 ['Winter Garden',9.5,74,13,14,'circle','e','garden'],
 ['Hearthside Retreat',53,24,12,13,'circle','w','guest'],
 ['Relic Vault',59,41.5,12,10,'circle','w','vault'],
 ['Alchemist’s Laboratory',91,32,15,13,'lobed','n','alchemy'],
 ['Jewelcrafter’s Workshop',110,32,15,13,'jewel','n','jewel'],
 ['Rune-water Gallery',49,53,14,11,'lobed','w','garden'],
 ['Stonewright’s Atelier',128,32,12,13,'circle','n','architect'],
 ['Guild Embassy',127,51,17,15,'bevel','n','saga'],
 ['The Twelvefold Library',29,78,22,16,'apsidal','n','library'],
 ['Curiosity Gallery',50,79,17,17,'jewel','n','vault'],
 ['Furnishing Gallery',32,94,46,11,'lobed','n','store']
];
const RH_PALETTE={mead:['#827b69','#605f57','#c49c62'],arrival:['#81918a','#52676b','#c5aa75'],guest:['#8f8270','#686159','#c3ac7c'],store:['#77746b','#5b5e55','#a69f83'],saga:['#78868b','#58646c','#c6ac71'],library:['#8b8475','#605f59','#c8a87b'],forge:['#776f64','#5c5855','#be8653'],leather:['#8c8172','#665e53','#b99a68'],tailor:['#858a87','#5e6666','#c7ae80'],alchemy:['#798e7b','#53665e','#a8bb83'],jewel:['#7c8696','#565e73','#b8b7ab'],architect:['#86847b','#60605d','#bd9c64'],vault:['#818492','#595c6d','#cead64'],garden:['#87927e','#596d5d','#a8b58c']};
function rhInside(r,x,y){if(x<r.l||x>r.r||y<r.t||y>r.b)return false;let yes=false;for(let i=0,j=r.poly.length-1;i<r.poly.length;j=i++){let a=r.poly[i],b=r.poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}return yes}
// Traced from the player's full-map annotation (image map begins at y=587).
// Polygon and marked entry points are registered to the original 138x102 world.
const RH_PLAYER_OUTLINES={
 'Hearthside Retreat':{edge:[[224,656],[245,658],[260,665],[276,680],[290,700],[306,721],[317,740],[304,747],[282,753],[252,753],[246,732],[240,716],[237,700],[230,676]],entries:[[236,711]]},
 'Blacksmith':{edge:[[409,599],[452,600],[462,606],[473,624],[485,650],[490,664],[481,674],[458,679],[430,679],[411,670],[403,653],[403,628]],entries:[[443,677]]},
 'Leatherworker':{edge:[[489,597],[527,594],[554,596],[566,605],[576,627],[585,653],[582,670],[567,682],[544,685],[523,680],[504,665],[496,650],[493,620]],entries:[[540,684]]},
 'Tailor':{edge:[[578,602],[603,596],[635,593],[666,594],[688,597],[699,611],[701,636],[695,661],[689,677],[664,678],[639,677],[616,670],[601,658],[590,640]],entries:[[640,677]]},
 'Alchemist’s Laboratory':{edge:[[425,711],[454,708],[465,716],[482,718],[490,708],[508,710],[521,719],[516,741],[517,759],[507,776],[485,786],[464,790],[442,783],[421,768],[412,752],[416,730]],entries:[[474,716]]},
 'Jewelcrafter’s Workshop':{edge:[[540,709],[557,709],[562,718],[575,719],[584,709],[604,712],[618,719],[620,742],[620,764],[619,786],[601,787],[576,785],[558,791],[543,786],[529,778],[525,761],[528,741],[531,724]],entries:[[569,717]]},
 'Hall of Sagas':{edge:[[465,800],[493,801],[551,801],[580,800],[589,807],[600,820],[605,843],[603,862],[593,880],[577,890],[553,891],[526,891],[501,887],[480,875],[466,859],[461,842],[462,820]],entries:[[463,810],[592,807],[588,885]]},
 'Library of Runes':{edge:[[65,792],[80,779],[92,783],[94,790],[116,790],[144,786],[166,783],[171,801],[174,820],[172,840],[162,853],[147,862],[130,866],[111,868],[92,858],[80,844],[78,827],[80,810]],entries:[[79,821]]}
};
const RH_MARKED_ENTRIES={
 'Winter Garden':[[89,966],[59,1005]],
 'Provision Cellar':[[77,821],[46,874]],
 'Hall of Conquests':[[630,910],[598,994]]
};
function rhFullMark(p){return [p[0]/(708/138)*32,(p[1]-587)/(528/102)*32]}
function rhSmoothEdge(points){let a=points.map(rhFullMark),out=[];for(let i=0;i<a.length;i++){let p=a[i],q=a[(i+1)%a.length];out.push([p[0]*.84+q[0]*.16,p[1]*.84+q[1]*.16],[p[0]*.16+q[0]*.84,p[1]*.16+q[1]*.84])}return out}
function rhDoorForMark(r,point,gap=43){let best=null,dd=Infinity;for(let i=0;i<r.poly.length;i++){let a=r.poly[i],b=r.poly[(i+1)%r.poly.length],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy)||1,t=clamp(((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(length*length),0,1),x=a[0]+t*dx,y=a[1]+t*dy,d=Math.hypot(x-point[0],y-point[1]);if(d<dd){dd=d;best={x,y,tx:dx/length,ty:dy/length}}}
 let {x,y,tx,ty}=best,nx=ty,ny=-tx;if(nx*(x-r.cx)+ny*(y-r.cy)<0){nx=-nx;ny=-ny}let d=Math.abs(nx)>Math.abs(ny)?nx<0?'w':'e':ny<0?'n':'s';return {x,y,d,nx,ny,tx,ty,angle:Math.atan2(ty,tx),gap}
}
function rhRoom(spec,old){let [name,X,Y,w,h,kind,doors,theme]=spec,x=X*32,y=Y*32,rx=w*16,ry=h*16,k=kind==='circle'?2:kind==='round'?2.6:kind==='lobed'?2.7:kind==='apsidal'?3.25:kind==='forge'?4.1:kind==='jewel'?3.5:5.4,pts=[],trace=RH_PLAYER_OUTLINES[name];
 if(trace){pts=rhSmoothEdge(trace.edge);let l=Math.min(...pts.map(p=>p[0])),r=Math.max(...pts.map(p=>p[0])),t=Math.min(...pts.map(p=>p[1])),b=Math.max(...pts.map(p=>p[1]));x=(l+r)/2;y=(t+b)/2;rx=(r-l)/2;ry=(b-t)/2;X=x/32;Y=y/32;w=rx/16;h=ry/16}
 else for(let i=0;i<160;i++){let a=2*Math.PI*i/160,co=Math.cos(a),si=Math.sin(a);let scallop=kind==='lobed'?1-.065*Math.pow(Math.sin(a*2),2)+.04*Math.sin(a*3)*Math.pow(Math.sin(a*2),2):kind==='apsidal'?1-.055*Math.pow(Math.sin(a*2),2):kind==='forge'?1-.10*Math.pow(Math.sin(a*2),4):kind==='jewel'?1-.085*Math.pow(Math.sin(a*2),2):1;pts.push([x+Math.sign(co)*Math.pow(Math.abs(co),2/k)*rx*scallop,y+Math.sign(si)*Math.pow(Math.abs(si),2/k)*ry*scallop])}
 let poly=[];for(let i=0;i<pts.length;i++){let a=pts[i],b=pts[(i+1)%pts.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/7);for(let j=0;j<n;j++)poly.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
 let r={name:name==='Rune-water Gallery'?'River Conservatory':name,source:name,wing:old?.wing||'hall',x:X-w/2,y:Y-h/2,w,h,cx:x,cy:y,l:x-rx,r:x+rx,t:y-ry,b:y+ry,poly,theme,stone:true,doors:[],walls:[]},gap=theme==='mead'&&w>20?57:43;
 let marked=trace?.entries||RH_MARKED_ENTRIES[name];
 if(marked)for(let mark of marked)r.doors.push(rhDoorForMark(r,rhFullMark(mark),gap));
 else for(let d of doors){let nx=d==='w'?-1:d==='e'?1:0,ny=d==='n'?-1:d==='s'?1:0;r.doors.push({d,x:d==='w'?r.l:d==='e'?r.r:x,y:d==='n'?r.t:d==='s'?r.b:y,nx,ny,tx:ny,ty:-nx,angle:nx?Math.PI/2:0,gap})}
 for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;if(r.doors.some(d=>{let dx=mx-d.x,dy=my-d.y;return Math.abs(dx*d.nx+dy*d.ny)<26&&Math.abs(dx*d.tx+dy*d.ty)<d.gap}))continue;r.walls.push({p:a,q:b})}
 return r
}
function rhWallNear(s,x,y,r=0){let a=s.wallBins.get(Math.floor(x/128)+1000*Math.floor(y/128))||[];return a.some(e=>segmentDist(x,y,e.p,e.q)<11+r)}
function runehavenIndoor(s,x,y){if(rhWallNear(s,x,y))return 2;return s.rooms.some(r=>rhInside(r,x,y))?1:0}
function runehavenTerrainPass(s,x,y,r=8){if(x-r<32||y-r<32||x+r>(s.W-1)*32||y+r>(s.H-1)*32||rhWallNear(s,x,y,r))return false;
 for(let [dx,dy] of [[0,0],[-r,0],[r,0],[0,-r],[0,r],[-r*.707,-r*.707],[r*.707,r*.707],[-r*.707,r*.707],[r*.707,-r*.707]]){let a=x+dx,b=y+dy;if(s.river.bridges.some(q=>bridgeRails(q,a,b))||homeWaterWet(s,a,b)&&!bridgeDeck(s,a,b,-3)&&!rowDockDeck(s,a,b,-2)&&!customBridgeDeck(s,a,b)||homesteadPondWet(s,a,b)&&!homesteadDock(s,a,b))return false}
 return true
}
function rhNearRoom(rooms,p){return rooms.reduce((best,r)=>{let x=clamp(p.x,r.x*32,(r.x+r.w)*32),y=clamp(p.y,r.y*32,(r.y+r.h)*32),d=Math.hypot(x-p.x,y-p.y);return !best||d<best.d?{r,d}:best},null)?.r}
function rhPut(p,r,x,y){p.x=x;p.y=y;for(let i=0;i<80&&!rhInside(r,p.x,p.y);i++){p.x+=(r.cx-p.x)*.065;p.y+=(r.cy-p.y)*.065}return p}
function rhRoomProp(p,old,r){let u=clamp((p.x/32-old.x)/old.w,.03,.97)-.5,v=clamp((p.y/32-old.y)/old.h,.04,.96)-.5;return rhPut(p,r,r.cx+u*r.w*32*.86,r.cy+v*r.h*32*.84)}
function rhSet(s,id,name,dx=0,dy=0){let p=s.props.find(p=>p.id===id),r=s.rooms.find(r=>r.source===name);if(p&&r)rhPut(p,r,r.cx+dx*32,r.cy+dy*32)}
let rhLandscapeCache=null;
function rhMigrateLayout(){if(save.home.archPlacementLayout!==HEARTH_LAYOUT){if(Object.keys(save.home.archPlacements||{}).length)save.home.archPreviousLayout={version:save.home.archPlacementLayout||6,placements:save.home.archPlacements};if(save.home.archPlacementLayout!==7)save.home.archPlacements={};save.home.archPlacementLayout=HEARTH_LAYOUT}}
function buildRunehaven(old){
 const W=138,H=102,rooms=RUNEHAVEN_ROOMS.map(a=>rhRoom(a,old.rooms.find(r=>r.name===a[0]))),s={...old,W,H,props:[],rooms,architecture:[],map:new Uint8Array(W*H),indoor:new Uint8Array(W*H),floorStyle:new Uint8Array(W*H),vhTheme:new Uint8Array(W*H),homestead:true,runehaven:true,layoutVersion:HEARTH_LAYOUT,paths:[],river:{bridges:makeRiverBridges()},ponds:[],seed:734981,start:{x:40*32,y:42*32},grove:{x:10*32,y:87*32},wallBins:new Map()};
 for(let r of rooms)for(let e of r.walls){let p=e.p,q=e.q;for(let y=Math.floor((Math.min(p[1],q[1])-40)/128);y<=Math.floor((Math.max(p[1],q[1])+40)/128);y++)for(let x=Math.floor((Math.min(p[0],q[0])-40)/128);x<=Math.floor((Math.max(p[0],q[0])+40)/128);x++){let k=x+1000*y;(s.wallBins.get(k)||s.wallBins.set(k,[]).get(k)).push(e)}}
 // Keep collected pieces and service identities. Old structural beams, wall
 // windows and thresholds are replaced by the newly drawn masonry architecture.
 for(let p of old.props){if(['hearthPond','gardenDoor','threshold','window'].includes(p.type)||p.type.startsWith('vh'))continue;
  let a=rhNearRoom(old.rooms,p),r=rooms.find(q=>q.source===a?.name);if(!r)continue;
  let copy={...p};if(copy.decor==null&&ARCH_LEGACY_MOVABLE.has(copy.type)&&architectMovable(copy)&&!copy.archKey&&!['gardenOre','gardenHerb','gardenBench','workstation','bankChest'].includes(copy.type))copy.archKey='runehaven:base:'+copy.type+':'+Math.round(copy.x*10)+':'+Math.round(copy.y*10);s.props.push(rhRoomProp(copy,a,r))
 }
 rhSet(s,'merchant','Arrival Vestibule',3,-2);rhSet(s,'keeper','Arrival Vestibule',-3,-2);rhSet(s,'trainer','Arrival Vestibule',3,2.6);rhSet(s,'portal','Arrival Vestibule',0,-3);rhSet(s,'bank','Relic Vault',0,-2);rhSet(s,'worldTreePortal','Arrival Vestibule',-3,2);rhSet(s,'tyr-arena','Guild Embassy',0,-4);rhSet(s,'fire','Grand Mead Hall',0,-8);rhSet(s,'alchemyStation','Alchemist’s Laboratory',0,0);rhSet(s,'jewelStation','Jewelcrafter’s Workshop',0,0);
 for(let [i,p] of s.props.filter(p=>p.type==='guildVendor').entries()){let r=rooms.find(r=>r.source==='Guild Embassy');p.x=r.cx+((i%3)-1)*110;p.y=r.cy-80+Math.floor(i/3)*75}
 for(let [id,name] of [['smith','Blacksmith'],['leather','Leatherworker'],['tailor','Tailor'],['alchemy','Alchemist’s Laboratory'],['jewel','Jewelcrafter’s Workshop']])rhSet(s,'npc'+id,name,2,-2);
// Fixed artisanal work areas are not collectible furniture rewards.
 // Their placement creates a shop-specific perimeter while allowing unlocked
 // furnishings and the actual crafting NPC to remain usable in the middle.
 for(let [craft,name,theme] of [['smith','Blacksmith','forge'],['leather','Leatherworker','leather'],['tailor','Tailor','tailor'],['alchemy','Alchemist’s Laboratory','alchemy'],['jewel','Jewelcrafter’s Workshop','jewel'],['architect','Stonewright’s Atelier','architect']]){
 let r=rooms.find(r=>r.source===name);for(let [i,[dx,dy,style]] of [[-3.4,-2.8,'rack'],[3.4,-2.8,'rack'],[-3.8,1.3,'workbench'],[3.8,1.3,'workbench'],[0,4,'supply']].entries()){
  if(craft==='architect'&&i===4)continue;
  let p={id:'artisan-'+craft+'-'+i,type:'runehavenWorkshop',x:r.cx+dx*32,y:r.cy+dy*32,fw:style==='workbench'?68:52,fd:22,size:68,variant:i,theme,style,outdoor:false,archFixed:true};rhPut(p,r,p.x,p.y);s.props.push(p)
 }
 }

 if(rhLandscapeCache){rhMigrateLayout();return {...s,...rhLandscapeCache.fixed,props:s.props.concat(rhLandscapeCache.props.map(p=>({...p})))}}
 const fixedStart=s.props.length;
 const road=(a,w=57)=>s.paths.push({points:pathPoints(a),width:w});
 // River crossings anchor the streets. The main arcade, market spine and
 // southern garden trail each have distinct destinations.
 let bridge=s.river.bridges;for(let b of bridge){if(b.vertical)road([[b.x/32,b.top/32-2],[b.x/32,b.top/32],[b.x/32,b.bottom/32],[b.x/32,b.bottom/32+2]],72);else road([[b.left/32-2,b.y/32],[b.left/32,b.y/32],[b.right/32,b.y/32],[b.right/32+2,b.y/32]],76)}
 let L=i=>[bridge[i].left/32-2,bridge[i].y/32],R=i=>[bridge[i].right/32+2,bridge[i].y/32];
 // Hand-traced close-up: white lines describe the two road edges.
 const close=(p)=>[(p[0]+553)/16.2,(p[1]+45)/16.2],zr=(points,w=60)=>road(points.map(close),w);
 road([[20,10.4],[30,10.5],[41,10.5],[52,10.5],[57,12],L(0)],59);
 road([[18,19],[19,20],[18.4,38],[19,38],[35,35.5],[39,35.5]],60);
 // Arrival's vertical path, with a curved approach around the Conservatory.
 zr([[92,695],[90,720],[86,755],[84,796],[78,828],[78,889]],66);
 road([[39,46.6],[39,57],[39,bridge[6].top/32-1]],56);
 // Main west-east road. The north retreat, bank and dock connect at soft junctions.
 zr([[103,504],[163,500],[186,489],[212,503],[288,504],[391,502],[472,501],[510,487],[557,455]],67);
 road([[39,35.5],[40.5,34.0]],65);
 road([[68.5,30.9],L(1)],65);
 zr([[185,340],[186,405],[186,468],[185,492]],56);
 zr([[407,230],[413,253],[436,298],[457,358],[475,419],[480,453],[470,483],[472,500]],55);
 road([[60,17],L(0)],54);
 // Bank's side approach then curve beneath the vault and into the east bridge.
 zr([[260,505],[266,530],[270,561],[276,600],[280,640],[294,670],[316,694],[348,713],[398,725],[444,737],[473,750],[518,752],[581,738],[624,748]],62);
 // Curved dock branch rather than a squared-off connector.
 zr([[461,505],[485,521],[512,548],[539,572],[584,581],[631,580]],54);
 road([[67,38],[70,39],[rowDockSpec().x/32,39]],48);
 // The moved bridge is precisely on the yellow crossing. Smooth approaches
 // enter from the road beneath the bank and branch toward two southern streets.
 const cb=bridge[7];
 road([[62,49],[67,50],L(2)],54);
 zr([[511,751],[474,768],[455,795],[434,831],[418,867]],59);
 road([[cb.x/32+.5,56.2],[cb.x/32,cb.top/32-1]],62);
 zr([[190,1032],[237,1036],[286,1031],[329,1024],[359,1013],[374,997],[387,976]],62);
 road([[cb.x/32,cb.bottom/32+1],[cb.x/32-.4,63.8],[cb.x/32-.2,66.2]],60);
 zr([[401,978],[399,1010],[397,1044],[405,1075],[426,1110],[457,1143],[485,1180],[508,1220]],63);
 road([[65.2,75],[64.5,77.7],L(3)],56);
 zr([[304,1048],[340,1048],[367,1060],[386,1090],[411,1120],[438,1151]],55);
 // East artisan and guild market roads avoid the newly expanded rooms.
 road([R(0),[79,20.6],[97,21.3],[112,22],[127,21.8],[134,21]],81);
 road([R(1),[81,27],[82,22],[90,22]],58);
 road([[133.5,22],[136,36.7],[133,40.2],[122,40.2],[114,40],[102,40.1],[91,40.2],[86,44.1],R(2)],47);
 road([[120.5,40.5],[120.3,59],[116.5,61.4],[126,61.5],[135,61.7]],60);
 road([R(2),[87,52.2],[89.5,58.5],[90.5,61],[98,61.5],[109,61.5],[116.5,61.4]],55);
 road([[90.5,61],[90.5,70],[90.2,78],[91,81],R(3)],54);
 // New farm is off the southern path. The restored road is continuous.
 road([[116,62],[116,84],[115.5,88],[111.5,91.5],[107.5,94.2],[101.5,94.9],R(4)],61);
 // West canal/Cellar route follows the white return bend.
 road([[9,55.5],[8.8,56.5],[11,57.1],[14.4,57.1],[16,58.4],[16,bridge[5].top/32-1]],56);
 road([[16,bridge[5].bottom/32+1],[18,69],[27,69],[39,bridge[6].bottom/32+1],[47,68.4],[53.5,68],[cb.x/32-1.3,cb.bottom/32+1]],56);
 road([[10.5,80.5],[18,86.7],[32,87],[49,87],[61,87],[68,91],L(4)],51);
 // Garden's two marked openings connect to the archive route and southern walk.
 road([[17,73],[19,74.4],[20,75.1]],46);
 road([[11.2,81],[12.5,83.7],[16,86]],50);
 // Spur from each exact door to the nearest road. Connections are part of
 // the map, not decoration. Door clearance is reserved from furniture.
 for(let r of rooms)for(let d of r.doors){let dir=[d.nx,d.ny],a=[d.x/32,d.y/32],b=[a[0]+dir[0]*2.0,a[1]+dir[1]*2.0],near=null,dist=Infinity;for(let path of s.paths)for(let q of path.points){let v=Math.hypot(q[0]/32-b[0],q[1]/32-b[1]);if(v<dist){dist=v;near=q.map(n=>n/32)}}if(near)road([a,b,near],58)}
 const add=(type,id,x,y,extra={})=>{let p={type,id,x:x*32,y:y*32,fw:0,fd:0,outdoor:true,...extra};s.props.push(p);return p};
 for(let [id,x,y,rx,ry,dir] of [['pond-west',95,89,3.9,2.8,1],['pond-east',128,88,4.1,3,-1]]){s.ponds.push({id,x:x*32,y:y*32,rx:rx*32,ry:ry*32,seed:x});add('gardenPond',id,x,y+dir*(ry+.7),{node:'pond',name:'Silverfin pond',variant:0})}
 for(let [i,[x,y]] of [[128,81],[132,80],[134,83],[132,94],[129,96]].entries())add('gardenOre','ore-'+i,x,y,{node:'ore',name:'Mountain vein',fw:27,fd:17,variant:i});
 for(let [i,[x,y]] of [[100,85],[103,85],[106,85],[109,85],[112,85],[115,85],[118,85],[121,85],[124,85],[101,97],[109.6,98],[127.3,97.8]].entries()){let ingredient=['sage','root','bloom'][i%3];add('gardenHerb','herb-'+i,x,y,{node:'herb',ingredient,name:INGREDIENTS[ingredient].name,fw:19,fd:12,variant:i})}
 s.farm={x:119.2*32,y:96.1*32,w:12*32,h:7*32};for(let i=0;i<6;i++)add('gardenPlot','plot-'+i,115.7+(i%3)*3.4,94.4+Math.floor(i/3)*3.3,{node:'plot',name:'Barley plot '+(i+1),variant:i});
 for(let i=0;i<10;i++){if(i===4||i===5)continue;for(let yy of [92.55,99.65])add('gardenFence','farm-'+i+'-'+yy,113.7+i*1.22,yy,{fw:30,fd:6})}
 for(let [id,x,y,t] of [['farmSign',119.2,91.7,'FARM'],['mineSign',128,94,'QUARRY'],['pondSign',97,92.5,'FISHING'],['groveSign',10,85,'GROVE'],['marketSign',80,20,'MARKET'],['hallSign',39,34,'HALL'],['archiveSign',39,70,'ARCHIVES'],['guildSign',116,42,'GUILDS']])add('gardenSign',id,x,y,{text:t});
 for(let [i,[x,y]] of [[10,86],[18,56],[45,35],[57,56],[82,19],[95,23],[119,23],[95,60],[66,88],[87,82]].entries())if(!runehavenIndoor(s,x*32,y*32)&&streamShoreClear(x*32,y*32,35))add('gardenBench','river-bench-'+i,x,y,{fw:38,fd:12});
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let k=y*W+x,px=x*32+16,py=y*32+16,v=runehavenIndoor(s,px,py);s.indoor[k]=v;s.map[k]=x===0||x===W-1||y===0||y===H-1?0:v||((streamWet(px,py)&&!bridgeDeck(s,px,py)||homesteadPondWet(s,px,py))?3:1);s.floorStyle[k]=v===1?1:7}
 s.props.push({id:'indoor-fish-pond',type:'hearthPond',river:true,x:streamCenter(bridge[1].y),y:bridge[1].y,fw:0,fd:0,ground:true});
 for(let [name,label] of [['Blacksmith','FORGE'],['Leatherworker','LEATHER'],['Tailor','TAILOR'],['Alchemist’s Laboratory','ALCHEMY'],['Jewelcrafter’s Workshop','JEWELS'],['Stonewright’s Atelier','ARCHITECT'],['Guild Embassy','GUILDS'],['Relic Vault','BANK'],['The Twelvefold Library','BOOKS'],['Grand Mead Hall','MEAD HALL']]){
 let r=rooms.find(r=>r.source===name),d=r.doors[0],horizontal=d.d==='n'||d.d==='s',x=d.x/32+(horizontal?-d.gap/32-1.05:d.d==='w'?-.75:.75),y=d.y/32+(horizontal?(d.d==='n'?-.75:.75):-d.gap/32-1.05);add('runehavenSign','shop-'+label,x,y,{text:label,archFixed:true});
 }
 // Street furniture and market awnings introduce intimate gathering spots
 // along the main street; all are authentic world objects and never loot.
 for(let [i,[x,y]] of [[82,24.4],[96.7,18.7],[115.4,18.7],[103,24.4],[121.4,24.7],[132.9,18.5]].entries())if(!runehavenIndoor(s,x*32,y*32)&&streamShoreClear(x*32,y*32,50))add('runehavenStall','market-stall-'+i,x,y,{fw:55,fd:26,variant:i,archFixed:true});
 for(let [i,[x,y]] of [[19.5,37],[36.9,35.4],[46.7,35],[59.1,35.8],[80.5,19.7],[89,23.7],[100,21],[109,24.1],[121,20],[132,23.7],[96,41.2],[114,43.7],[134,40],[92,61.3],[115,62.8],[53,68],[39,68.5],[16,68.5],[65,78],[82,79.5],[91,94],[39,86.8],[17,88]].entries())if(!runehavenIndoor(s,x*32,y*32)&&streamShoreClear(x*32,y*32,16)&&!s.river.bridges.some(b=>bridgeIn(b,x*32,y*32,27)))add('runehavenLamp','city-lamp-'+i,x,y,{variant:i,archFixed:true});
 for(let [i,[x,y]] of [[26,17],[38,17],[26,29],[38,29],[46,52],[52,52],[97,47],[113,47],[97,55],[113,55]].entries()){let a=runehavenIndoor(s,x*32,y*32);if(a===1)s.props.push({id:'stone-pier-'+i,type:'runehavenPillar',outdoor:true,fw:22,fd:16,x:x*32,y:y*32,variant:i,archFixed:true})}
 addHomesteadWoodland(s,add);s.props=s.props.filter(p=>!p.type.startsWith('homestead')||streamShoreClear(p.x,p.y,(p.radius||p.size||8)+14));
 // Every original discovery remains preserved; old layout coordinates are
 // archived once (a different map cannot safely reuse absolute positions).
 rhMigrateLayout();
 const fixed={};for(let k of ['rooms','map','indoor','floorStyle','vhTheme','paths','pathBins','river','ponds','farm','grove','wallBins'])fixed[k]=s[k];
 rhLandscapeCache={fixed,props:s.props.slice(fixedStart).map(p=>({...p}))};
 return s
}
function rhSafeFixtures(s){
 const solid=[],service=p=>p.homeNPC||['vendor','bankChest','guildVendor','trainer','sagaNPC','stairs','arenaDoor','workstation','conquestLedger','hiddenRelic'].includes(p.type);
 const nearDoor=(r,x,y,w)=>r.doors.some(d=>Math.hypot(d.x-x,d.y-y)<65+w/2);
 // Keep fixed services clear, and vertically sorted pieces on dry terrain.
 // Small pieces on shelves and rugs intentionally coexist with furniture.
 let items=s.props.filter(p=>!p.outdoor&&!p.archSurface&&p.type!=='hearthPond'&&(p.fw>0&&p.fd>0||service(p))).sort((a,b)=>Number(service(b))-Number(service(a)));
 for(let p of items){let r=s.rooms.find(r=>rhInside(r,p.x,p.y))||s.rooms.reduce((a,b)=>Math.hypot(a.cx-p.x,a.cy-p.y)<Math.hypot(b.cx-p.x,b.cy-p.y)?a:b),w=Math.max(p.fw||0,service(p)?29:10),h=Math.max(p.fd||0,service(p)?22:10);
 let ok=(x,y)=>rhInside(r,x,y)&&!nearDoor(r,x,y,w)&&[[-w/2,-h],[w/2,-h],[-w/2,0],[w/2,0],[0,-h/2]].every(([dx,dy])=>runehavenIndoor(s,x+dx,y+dy)===1&&streamShoreClear(x+dx,y+dy,8))&&!solid.some(q=>Math.abs(x-q.x)<(w+q.w)/2+7&&Math.abs(y-h/2-(q.y-q.h/2))<(h+q.h)/2+7);
 if(!ok(p.x,p.y)){let best=null,d=Infinity;for(let y=r.t+24;y<r.b-20;y+=16)for(let x=r.l+24;x<r.r-20;x+=16){let dd=Math.hypot(p.x-x,p.y-y);if(dd<d&&ok(x,y)){best=[x,y];d=dd}}if(best)[p.x,p.y]=best}
 solid.push({x:p.x,y:p.y,w,h});
 }
}
function runehavenCollections(s,list){let rooms=s.rooms,find=n=>rooms.find(r=>r.source===n);for(let p of list){if(p.id==='npcarchitect'){let r=find('Arrival Vestibule');rhPut(p,r,r.cx+2.5*32,r.cy+.2*32);continue}
 let name=p.x<35*32?'The Twelvefold Library':'Curiosity Gallery';if(p.y>=94*32)name='Furnishing Gallery';let r=find(name),old=name==='The Twelvefold Library'?{x:14,y:80,w:20,h:13}:name==='Curiosity Gallery'?{x:35,y:80,w:25,h:13}:{x:14,y:94,w:46,h:6};rhRoomProp(p,old,r)}
}
function rhPath(c,pts){c.beginPath();for(let [i,p] of pts.entries())i?c.lineTo(...p):c.moveTo(...p);c.closePath()}
function rhStonePattern(c,l,t,w,h,base,seed,step=25){let rnd=rng(seed);for(let yy=t-step;yy<t+h+step;){let row=step*(.75+rnd()*.32),xx=l-step-rnd()*step;
 while(xx<l+w+step){let ww=step*(1.05+rnd()*.85),a=1+rnd()*2,b=1+rnd()*3,clr=tone(base,Math.floor(rnd()*26)-13);c.fillStyle='#414846';c.fillRect(xx,yy,ww,row);poly(c,[[xx+1,yy+a],[xx+ww-b,yy+1],[xx+ww-1,yy+row-3],[xx+ww-4,yy+row-1],[xx+2,yy+row-2]],clr);
 c.strokeStyle='#c1bfa24b';c.lineWidth=1.5;c.beginPath();c.moveTo(xx+3,yy+a+1);c.lineTo(xx+ww-b-2,yy+3);c.stroke();
 if(rnd()<.35){c.strokeStyle='#444c494e';c.lineWidth=1;c.beginPath();c.moveTo(xx+ww*.55,yy+row*.12);c.lineTo(xx+ww*.48,yy+row*.42);c.lineTo(xx+ww*.67,yy+row*.56);c.stroke()}if(rnd()<.16){c.fillStyle='#53624745';c.fillRect(xx+3,yy+row-5,ww*.45,3)}xx+=ww}
 yy+=row
}}
function rhRoadPath(c,a){c.beginPath();a.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p))}
function paintRunehavenRoads(c,s){
 for(let [extra,col] of [[15,'#334c37'],[9,'#666b57'],[2,'#454d49']])for(let a of s.paths){c.lineWidth=a.width+extra;c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;rhRoadPath(c,a);c.stroke()}
 // Cobble each street in its actual outline, use varied stone sizes and
 // weathered joints; overlaps share the same world-aligned texture.
 let tex=imageCanvas(256,256),tc=tex.getContext('2d');rhStonePattern(tc,0,0,256,256,'#92917c',913,14);let pat=c.createPattern(tex,'repeat');for(let a of s.paths){c.strokeStyle=pat;c.lineWidth=a.width-5;c.lineCap='round';c.lineJoin='round';rhRoadPath(c,a);c.stroke()}
 // Paving details at major civic spaces, including market circulation.
 for(let [x,y,r] of [[39,35.8,55],[95,21.5,79],[113,41.7,57],[39,69,50],[112,62,52]]){x*=32;y*=32;if(streamWet(x,y))continue;ellipse(c,x,y,r+5,r+5,'#4a5148');ellipse(c,x,y,r,r,'#a2a08b');ellipse(c,x,y,r-5,r-5,pat);rhMedallion(c,x,y,r*.63,'#9f8e62','#626e67')}
}
function rhMedallion(c,x,y,r,edge,fill){c.save();c.translate(x,y);c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.strokeStyle=edge;c.lineWidth=3;c.stroke();c.beginPath();c.arc(0,0,r-7,0,Math.PI*2);c.stroke();for(let i=0;i<8;i++){let a=i*Math.PI/4;c.save();c.rotate(a);poly(c,[[0,-r+9],[-r*.12,-r*.41],[0,-r*.16],[r*.12,-r*.41]],edge);c.restore()}poly(c,[[0,-r*.31],[r*.31,0],[0,r*.31],[-r*.31,0]],edge);c.restore()}
function rhMasonry(c,r){let pal=RH_PALETTE[r.theme]||RH_PALETTE.mead;
 // Foundational footing, deep cast shadow, actual stone floor.
 c.save();c.translate(5,8);rhPath(c,r.poly);c.strokeStyle='#272d2c99';c.lineWidth=31;c.stroke();c.restore();
 rhPath(c,r.poly);c.fillStyle=pal[0];c.fill();c.save();c.clip();rhStonePattern(c,r.l,r.t,r.r-r.l,r.b-r.t,pal[0],Math.round(r.cx+r.cy),28);
 // Double-inlaid perimeter follows the organic outline. The center retains
 // wide walkable aisles and the original earned furnishings.
 c.save();c.translate(r.cx,r.cy);c.scale(.91,.90);c.translate(-r.cx,-r.cy);rhPath(c,r.poly);c.strokeStyle='#393f3d';c.lineWidth=8;c.stroke();c.strokeStyle=pal[2];c.lineWidth=2;c.stroke();c.scale(1,1);c.restore();
 if(['mead','saga','arrival','library','vault'].includes(r.theme))rhMedallion(c,r.cx,r.cy,Math.min(r.w,r.h)*5.1,pal[2],pal[1]);
 if(['forge','leather','tailor','alchemy','jewel','architect'].includes(r.theme)){let x=r.cx,y=r.cy;rhMedallion(c,x,y-4,36,pal[2],pal[1]);}
 if(r.theme==='garden'){for(let dir of [-1,1])for(let i=0;i<5;i++){let xx=r.cx+(i-2)*r.w*4.7,yy=r.cy+dir*r.h*9;ellipse(c,xx,yy,18,12,'#465c4c');ellipse(c,xx,yy,14,9,'#5d6e50');for(let k=0;k<5;k++)ellipse(c,xx+Math.sin(k*2.4)*10,yy+Math.cos(k*2.4)*6,3,3,['#bfc288','#799b63','#a591c3'][k%3])}}
 if(r.theme==='forge'){for(let j=0;j<3;j++){let xx=r.cx+(j-1)*52,yy=r.cy-r.h*9;rect(c,xx-19,yy-17,38,34,'#423f39');rect(c,xx-15,yy-13,30,26,'#77716a');rect(c,xx-11,yy-9,22,18,'#81573c')}}
 if(r.theme==='jewel'||r.theme==='vault'){for(let d of [-1,1]){c.strokeStyle=pal[2];c.lineWidth=2;c.beginPath();c.moveTo(r.cx-r.w*8,r.cy+d*42);c.lineTo(r.cx+r.w*8,r.cy+d*42);c.stroke()}}

 c.restore();
 // Continuous stone wall segments. Each stone is facet-lit; the lower
 // stone course has moss, while the cap is carved with bronze insets.
 for(let [i,e] of r.walls.entries()){let a=e.p,b=e.q,dx=b[0]-a[0],dy=b[1]-a[1],ang=Math.atan2(dy,dx),len=Math.hypot(dx,dy);c.save();c.translate(a[0],a[1]);c.rotate(ang);rect(c,-.5,-13,len+1,26,'#3b4140');rect(c,-.5,-10,len+1,20,tone(pal[1],Math.round(hash(i,r.cx,3)*18)-8));rect(c,.3,-10,len+.6,2,'#bdbea3');rect(c,.5,7,len+.5,4,'#303936');if(i%2===0){rect(c,0,-7,1,13,'#303a38');rect(c,1,-6,1,10,'#a1a394')}if(i%5===0)rect(c,1,-1,Math.max(1,len-2),2,pal[2]);if(i%4===0){rect(c,1,3,len-1,1,"#c0b9a050");rect(c,2,-7,len-2,1,"#393d3977")}c.restore()}
 // Vines follow the walls, spill down on the outer foundation, and do not
 // create walk-blocking decorative objects.
 for(let i=0;i<r.poly.length;i+=14){let p=r.poly[i];if(r.doors.some(d=>Math.hypot(p[0]-d.x,p[1]-d.y)<70)||hash(i,r.cy,18)<.25)continue;let a=Math.atan2(p[1]-r.cy,p[0]-r.cx),nx=Math.cos(a),ny=Math.sin(a),tx=-ny,ty=nx;c.strokeStyle='#3c593b';c.lineWidth=2;c.beginPath();c.moveTo(p[0]+nx*6,p[1]+ny*6);for(let j=0;j<10;j++){let off=Math.sin(j*.81)*8;c.lineTo(p[0]+nx*(j*4-3)+tx*off,p[1]+ny*(j*4-3)+ty*off)}c.stroke();for(let j=0;j<10;j++){let off=Math.sin(j*.81)*8,xx=p[0]+nx*(j*4-3)+tx*off,yy=p[1]+ny*(j*4-3)+ty*off;ellipse(c,xx+tx*3,yy+ty*3,5.5,3.2,['#4a693c','#799357','#a1a461'][j%3])}}
 // Buttressed archways: open between pillars, inlaid keystone threshold.
 for(let d of r.doors){let horizontal=d.d==='n'||d.d==='s';c.save();c.translate(d.x,d.y);c.rotate(d.angle||0);rect(c,-d.gap,-12,d.gap*2,24,'#525b56');rect(c,-d.gap,-8,d.gap*2,16,'#a0a18c');for(let x=-d.gap;x<d.gap;x+=9)rect(c,x,-8,1,16,'#666d62');rect(c,-d.gap,-11,2*d.gap,2,pal[2]);rect(c,-d.gap,9,2*d.gap,2,pal[2]);for(let x of [-d.gap-3,d.gap+3]){ellipse(c,x+3,8,16,9,'#28363188');rhPillar(c,x,0,pal)}
 // Carved voussoirs span each open doorway, seen as a low stone arch
 // from directly overhead. The walkable opening is between its piers.
 c.save();c.translate(0,-9);c.scale(1,.38);for(let j=0;j<13;j++){let a=Math.PI+j*Math.PI/13,b=Math.PI+(j+1)*Math.PI/13,rr=d.gap+12,rr2=d.gap-3;poly(c,[[Math.cos(a)*rr,Math.sin(a)*rr],[Math.cos(b)*rr,Math.sin(b)*rr],[Math.cos(b)*rr2,Math.sin(b)*rr2],[Math.cos(a)*rr2,Math.sin(a)*rr2]],j===6?pal[2]:tone('#92988a',j%2?6:-9));}c.restore();c.restore()}
 // Glowing inset windows in the actual walls, and engraved stone piers.
 for(let i=5;i<r.poly.length;i+=Math.max(18,Math.round(r.poly.length/12))){let p=r.poly[i];if(r.doors.some(d=>Math.hypot(p[0]-d.x,p[1]-d.y)<85))continue;let q=r.poly[(i+1)%r.poly.length],a=Math.atan2(q[1]-p[1],q[0]-p[0]);c.save();c.translate(...p);c.rotate(a);rect(c,-12,-9,24,18,'#333f43');rect(c,-10,-7,20,14,pal[2]);rect(c,-8,-5,16,10,r.theme==='garden'||r.theme==='alchemy'?'#83b8ac':'#c4a164');for(let j=-6;j<7;j+=6)rect(c,j,-5,2,10,'#5f6b62');c.restore()}
}
function rhPillar(c,x,y,pal){c.save();c.translate(x,y);poly(c,[[-13,-10],[-8,-15],[8,-15],[13,-10],[13,10],[8,15],[-8,15],[-13,10]],'#39423d');poly(c,[[-10,-9],[-6,-13],[6,-13],[10,-9],[10,8],[6,12],[-6,12],[-10,8]],'#9b9e8d');rect(c,-6,-11,3,21,'#c5c5a8');rect(c,5,-9,3,18,'#626e62');rect(c,-9,-3,18,3,pal[2]);poly(c,[[0,-7],[5,0],[0,6],[-5,0]],pal[1]);c.restore()}
function paintRunehavenBuildings(c,s){for(let r of s.rooms)rhMasonry(c,r)}
function drawRunehavenDetail(c,p){let x=p.x,y=p.y;
 if(p.type==='runehavenWorkshop'){
  let w=p.style==='workbench'?68:52,theme=p.theme,colors={forge:['#a2a3a0','#bf7a4b','#64615b'],leather:['#b68d61','#80614b','#d1ac7e'],tailor:['#a06774','#587e83','#c9ac72'],alchemy:['#6eac88','#9c83ba','#c3a961'],jewel:['#6cadd0','#ad83c1','#bdac67'],architect:['#c4b593','#a38a55','#84918a']}[theme];ellipse(c,x+3,y+1,w*.58,7,'#222f2c65');
  if(p.style==='rack'){rect(c,x-w/2,y-38,w,38,'#463a2c');rect(c,x-w/2+2,y-36,w-4,34,'#766047');for(let j=0;j<3;j++){rect(c,x-w/2+3,y-33+j*12,w-6,2,'#bc9e6e');for(let i=0;i<5;i++){let xx=x-w/2+7+i*(w-14)/4,yy=y-35+j*12;rhCraftItem(c,xx,yy,theme,colors,i+j)}}rect(c,x-w/2,y-38,w,3,'#d0b185')}
  else{rect(c,x-w/2,y-16,w,16,'#503d2e');rect(c,x-w/2+2,y-15,w-4,12,'#a28155');rect(c,x-w/2-2,y-24,w+4,11,'#715b40');rect(c,x-w/2-1,y-24,w+2,2,'#c6ad7c');for(let i=0;i<5;i++){let xx=x-w/2+8+i*(w-16)/4;rhCraftItem(c,xx,y-21,theme,colors,i+p.variant)}rect(c,x-w/2+3,y-12,3,11,'#382e25');rect(c,x+w/2-6,y-12,3,11,'#382e25')}
  return
 }

 if(p.type==='runehavenSign'){ellipse(c,x,y,10,4,'#273a2f80');rect(c,x-2,y-24,4,24,'#594d38');rect(c,x-32,y-34,64,17,'#313c3b');rect(c,x-31,y-33,62,15,'#64573d');rect(c,x-29,y-31,58,11,'#343b34');rect(c,x-31,y-34,62,1,'#d4bc86');c.save();c.font='bold 8px Georgia';c.textAlign='center';c.fillStyle='#f1ddb2';c.fillText(p.text,x,y-23);c.restore();return}
 if(p.type==='runehavenPillar'){ellipse(c,x+4,y+2,17,7,'#17252280');rect(c,x-14,y-12,28,13,'#333f3e');rect(c,x-11,y-16,22,14,'#70796f');rect(c,x-9,y-43,18,28,'#6f776c');rect(c,x-8,y-42,4,25,'#a0a594');rect(c,x+5,y-41,3,25,'#404b46');rect(c,x-12,y-46,24,8,'#a4a18b');rect(c,x-13,y-47,26,3,'#c6ba97');rect(c,x-10,y-36,20,3,'#b29662');poly(c,[[x,y-34],[x+5,y-27],[x,y-20],[x-5,y-27]],'#b9aa80');return}
 if(p.type==='runehavenLamp'){ellipse(c,x,y,16,7,'#263b2c85');rect(c,x-6,y-4,12,5,'#777d70');rect(c,x-2,y-39,4,36,'#66543b');rect(c,x-1,y-38,1,31,'#b69a67');rect(c,x-9,y-45,18,15,'#423c32');rect(c,x-6,y-43,12,10,'#e3ac62');rect(c,x-1,y-43,2,10,'#6d503a');poly(c,[[x-12,y-45],[x,y-53],[x+12,y-45]],'#666d63');rect(c,x-8,y-45,16,1,'#d6b782');let g=c.createRadialGradient(x,y-38,2,x,y-38,24);g.addColorStop(0,'#ffbd5750');g.addColorStop(1,'#ffa84c00');c.fillStyle=g;c.fillRect(x-24,y-62,48,48);return}
 if(p.type==='runehavenStall'){let colors=['#9a5e45','#4f7770','#96834f','#71748c','#876269','#658359'],col=colors[p.variant%6];ellipse(c,x,y+1,37,15,'#2c3c3177');rect(c,x-30,y-21,60,21,'#58402c');rect(c,x-29,y-21,58,4,'#b09160');for(let i=0;i<7;i++)rect(c,x-27+i*8,y-16,7,14,tone('#826043',i%2?0:11));for(let dx of [-28,26]){rect(c,x+dx,y-49,4,48,'#52422f');rect(c,x+dx,y-49,1,45,'#c7a374')}poly(c,[[x-35,y-54],[x+35,y-54],[x+28,y-31],[x-28,y-31]],col);for(let i=0;i<7;i++){let xx=x-35+i*10;poly(c,[[xx,y-54],[xx+5,y-54],[xx+4.5,y-34],[xx+.8,y-34]],tone(col,30));}rect(c,x-28,y-34,56,3,'#e1cda2');for(let i=0;i<7;i++)rect(c,x-28+i*8,y-31,7,4,tone(col,-17));for(let i=0;i<5;i++){let xx=x-22+i*11;ellipse(c,xx,y-19,4,3,['#b5a26c','#7b9a66','#b07851','#d0b593','#768e91'][i])}return}
}
// Residents use short, walkable routes, not enemy AI or extra progression.
const RUNEHAVEN_RESIDENT_ROUTES=[[[86,21.5],[94,21.5]],[[113,22],[120,22]],[[39,49],[39,55]],[[90,61],[101,61.7]]];
function addRunehavenResidents(s){
 for(let [i,[a,b]] of RUNEHAVEN_RESIDENT_ROUTES.entries()){
  let x=(a[0]+b[0])*16,y=(a[1]+b[1])*16;
  // Pick a genuinely walkable point on the established route.
  for(let j=0;j<=20;j++){let t=j/20,xx=(a[0]+(b[0]-a[0])*t)*32,yy=(a[1]+(b[1]-a[1])*t)*32;if(runehavenTerrainPass(s,xx,yy,8)&&!s.props.some(p=>p.fw>0&&p.fd>0&&Math.abs(xx-p.x)<p.fw/2+9&&Math.abs(yy-p.y+p.fd/2)<p.fd/2+9)){x=xx;y=yy;break}}
  s.props.push({id:'runehaven-resident-'+i,type:'runehavenResident',name:['Market wanderer','Traveling artisan','Hearth resident','Village visitor'][i],variant:i,residentClass:[1,3,2,6][i],x,y,dir:2,fw:0,fd:0,route:[a,b]})
 }
}
function tickRunehavenResidents(s){
 if(!s?.runehaven)return;
 for(let p of s.props){if(p.type!=='runehavenResident')continue;if(p.archPlaced||architectActive()){p.walking=false;continue}
  let [a,b]=p.route,t=(Math.sin(clock*.1+p.variant*2)+1)/2,x=(a[0]+(b[0]-a[0])*t)*32,y=(a[1]+(b[1]-a[1])*t)*32;
  if(!runehavenTerrainPass(s,x,y,8)||s.props.some(q=>q!==p&&!q.used&&(q.fw>0&&q.fd>0&&Math.abs(x-q.x)<q.fw/2+9&&Math.abs(y-q.y+q.fd/2)<q.fd/2+9||architectPerson(q)&&Math.hypot(x-q.x,y-q.y)<23))){p.walking=false;continue}
  let dx=x-p.x,dy=y-p.y;p.walking=Math.hypot(dx,dy)>.02;if(p.walking){face(p,dx,dy);p.x=x;p.y=y}
 }
}

function rhCraftItem(c,x,y,theme,colors,i){let col=colors[i%colors.length];if(theme==='forge'){poly(c,[[x-4,y-2],[x-3,y-7],[x+3,y-7],[x+4,y-4],[x+1,y-2]],col);rect(c,x,y-2,2,3,'#4a392a')}else if(theme==='leather'||theme==='tailor'){rect(c,x-4,y-6,8,5,col);ellipse(c,x+4,y-3,2,3,tone(col,-19));rect(c,x-3,y-5,5,1,tone(col,24))}else if(theme==='alchemy'){rect(c,x-1,y-8,2,3,'#d0c2a0');ellipse(c,x,y-3,3,4,col);rect(c,x-1,y-5,1,3,'#d6ddba')}else if(theme==='jewel'){poly(c,[[x,y-7],[x+4,y-4],[x+2,y],[x-2,y],[x-4,y-4]],col);rect(c,x-1,y-6,2,2,'#e4e2c8')}else{rect(c,x-4,y-6,8,6,'#d6c49b');rect(c,x-3,y-4,5,1,'#8c8062');rect(c,x-1,y-3,3,1,'#8c8062')}}
