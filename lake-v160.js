"use strict";
/* The Lake of the Forgotten. Original fixed geography, a separate save domain
   from dungeon runs. All coastline art and navigation share the same curves. */
const LAKE_W=136,LAKE_H=112,LAKE_WIDTH=LAKE_W*32,LAKE_HEIGHT=LAKE_H*32,LAKE_GATE={x:2160,y:80};
const LAKE_HOURS=3600000,LAKE_NODE_CD=6*LAKE_HOURS,LAKE_FISH_CD=4*LAKE_HOURS,LAKE_ENEMY_CD=12*LAKE_HOURS;
const LAKE_ISLANDS=[
 {id:'ironstone',name:'Ironstone Island',x:1020,y:740,rx:380,ry:325,seed:1.72,dir:0,theme:'ore',offset:1,foes:[5,17,21,11,5],ore:5,herb:1},
 {id:'verdant',name:'The Verdant Isle',x:3230,y:760,rx:415,ry:360,seed:2.2,dir:Math.PI,theme:'verdant',offset:0,foes:[1,7,13,18,1],ore:1,herb:5},
 {id:'frostfang',name:'Frostfang Island',x:2070,y:1480,rx:340,ry:365,seed:4.1,dir:-Math.PI/2,theme:'frost',offset:2,foes:[10,14,15,20,23],ore:3,herb:2},
 {id:'forgotten',name:'The Forgotten Shore',x:1030,y:2220,rx:410,ry:410,seed:5.05,dir:0,theme:'ruins',offset:2,foes:[2,4,12,19,16,4],ore:2,herb:3},
 {id:'thornwood',name:'Thornwood Island',x:3250,y:2260,rx:465,ry:370,seed:6.2,dir:Math.PI,theme:'thorn',offset:3,foes:[7,14,13,17,20,21],ore:3,herb:4},
 {id:'lonely',name:'The Lonely Isle',x:2100,y:2940,rx:350,ry:285,seed:7.6,dir:-Math.PI/2,theme:'peaceful',offset:0,foes:[],ore:1,herb:3}
];
const LAKE_FISHING=[
 ['reed-north','Reed beds','reed',1550,475,4],['north-shallows','Northern shallows','shallow',2530,340,5],
 ['iron-bank','Ironstone cove','shallow',1490,870,4],['green-reeds','Verdant reeds','reed',2690,910,4],
 ['glasswater','Glasswater reach','deep',2160,650,3],['west-deep','Deepwater shoal','deep',1750,1150,3],
 ['east-deep','Eastwater shoal','deep',2810,1430,3],['frostshore','Frostfang shoals','shallow',2400,1850,4],
 ['old-piers','Drowned piers','ruins',1515,1830,3],['barrow-reef','Barrow reef','ruins',1550,2630,3],
 ['thorn-cove','Briar cove','reed',2750,2540,4],['southern-deep','Southern depths','deep',2180,2210,3],
 ['lonely-shoal','Lonely Isle shallows','shallow',1660,3000,5],['moon-reef','Moonlit reef','ruins',2740,3040,3],
 ['hidden-spring','Secluded spring','secluded',2580,2785,2],['starwater','Starwater hollow','secluded',1880,2590,2]
];
const LAKE_HABITAT={shallow:{label:'Shallow water',color:'#a7d0a1',w:[1.35,1.15,1,.85,.7,.65,.55,.5],exclusive:.18},reed:{label:'Reed beds',color:'#8bbf80',w:[1,1.2,1.2,1,.85,.8,.65,.55],exclusive:.22},deep:{label:'Deep water',color:'#8acbdf',w:[.65,.9,1.2,1.35,1.45,1.45,1.4,1.25],exclusive:.28},ruins:{label:'Sunken ruins',color:'#c4b1e7',w:[.85,.9,1.1,1.2,1.35,1.4,1.45,1.5],exclusive:.30},secluded:{label:'Secluded waters',color:'#e1cd8f',w:[.65,.8,1.1,1.2,1.5,1.65,1.7,1.65],exclusive:.35}};
function lakeContour(i,a){return 1+.11*Math.sin(a*3+i.seed)+.065*Math.sin(a*5+i.seed*2)+.038*Math.sin(a*9-i.seed)+.016*Math.sin(a*17+i.seed)}
function lakeIslandDist(i,x,y){let dx=(x-i.x)/i.rx,dy=(y-i.y)/i.ry,a=Math.atan2(dy,dx);return (Math.hypot(dx,dy)-lakeContour(i,a))*Math.min(i.rx,i.ry)}
function lakeWest(y){return 285+95*Math.sin(y/360)+65*Math.sin(y/140+1)+26*Math.sin(y/63)}
function lakeEast(y){return LAKE_WIDTH-305+92*Math.sin(y/340+1)+48*Math.cos(y/120)+24*Math.sin(y/60)}
function lakeSouth(x){return LAKE_HEIGHT-185+60*Math.sin(x/200)+50*Math.sin(x/115+2)}
function lakeNorth(x){let d=Math.abs(x-LAKE_GATE.x);return 25+200*Math.pow(Math.min(1,d/1600),.65)+65*Math.sin(x/220)**2-120*Math.exp(-Math.pow(d/90,4))}
function lakeLandDist(x,y){let n=Math.min(x-lakeWest(y),lakeEast(y)-x,lakeSouth(x)-y,y-lakeNorth(x));for(let i of LAKE_ISLANDS)n=Math.min(n,lakeIslandDist(i,x,y));return n}
function lakeWet(x,y){return x>=0&&y>=0&&x<LAKE_WIDTH&&y<LAKE_HEIGHT&&lakeLandDist(x,y)>0}
function lakeWaterPoint(x,y,r=0){return x>r+5&&y>r+5&&x<LAKE_WIDTH-r-5&&y<LAKE_HEIGHT-r-5&&lakeLandDist(x,y)>r*1.3&&[[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>lakeWet(x+a,y+b))}
function lakeDockGeometry(i){let a=i.dir,dx=Math.cos(a),dy=Math.sin(a),r=lakeContour(i,a),x=i.x+i.rx*r*dx,y=i.y+i.ry*r*dy;
 // Each landing projects out from the exact irregular shoreline.
 return {id:'dock-'+i.id,type:'lakeDock',island:i.id,name:i.name+' dock',x:x-dx*25,y:y-dy*25,shoreX:x,shoreY:y,dx,dy,mx:x+dx*94,my:y+dy*94,angle:a,deck:67}}
const LAKE_DOCKS=LAKE_ISLANDS.map(lakeDockGeometry);
function lakeDockAt(id){return LAKE_DOCKS.find(d=>d.id===id)}
function lakeDockDeck(d,x,y,pad=0){let dx=x-d.shoreX,dy=y-d.shoreY,u=dx*d.dx+dy*d.dy,v=-dx*d.dy+dy*d.dx;return u>=-40-pad&&u<=d.deck+pad&&Math.abs(v)<=19+pad}
function lakeWalkable(x,y,r=8){if(x<r+16||y<r+16||x>LAKE_WIDTH-r-16||y>LAKE_HEIGHT-r-16)return false;for(let [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r],[r*.707,r*.707],[-r*.707,-r*.707],[r*.707,-r*.707],[-r*.707,r*.707]])if(lakeWet(x+a,y+b)&&!LAKE_DOCKS.some(d=>lakeDockDeck(d,x+a,y+b,-2)))return false;
 return !(scene?.solidProps||scene?.props||[]).some(p=>p.solid&&Math.abs(x-p.x)<p.solid*.9+r&&Math.abs(y-p.y+(p.depth||0)*.3)<p.solid*.65+r)}
function lakeLineClear(a,b){let n=Math.ceil(dist(a,b)/10);for(let i=1;i<n;i++){let x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(lakeWet(x,y)&&!LAKE_DOCKS.some(d=>lakeDockDeck(d,x,y)))return false}return true}
function lakeBoatHull(d,x,y,a){let axial=(d.length-d.width)*.5;return [[x,y],[x+Math.cos(a)*axial,y+Math.sin(a)*axial],[x-Math.cos(a)*axial,y-Math.sin(a)*axial]]}
function lakeBoatFit(d,x,y,a){let r=d.width*.5+2;return lakeBoatHull(d,x,y,a).every(([x,y])=>lakeWaterPoint(x,y,r)&&!LAKE_DOCKS.some(k=>lakeDockDeck(k,x,y,r)))}
function lakeCurrentIsland(p=player){return p&&LAKE_ISLANDS.find(i=>lakeIslandDist(i,p.x,p.y)<0)}
function lakeCombatActive(){return current==='lake'&&!!scene?.lake&&!rowBoatActive()}
function combatLocation(){return current==='dungeon'||lakeCombatActive()}
function lakeRecord(p=player){return p.lake??=( {boat:0,dock:null,aboard:true,x:LAKE_GATE.x,y:LAKE_GATE.y,angle:Math.PI/2,kills:{}} )}
function lakeStock(){return save.home.lakeStock??={}}
function lakeWait(p,now=Date.now()){return Math.max(0,(lakeStock()[p.id]?.until||0)-now)}
function lakeCharges(p,now=Date.now()){return lakeWait(p,now)>0?0:lakeStock()[p.id]?.charges??p.charges}
function spendLakeCharge(p,now=Date.now()){
 let n=lakeCharges(p,now);if(n<=0)return false;
 lakeStock()[p.id]=n===1?{until:now+LAKE_FISH_CD}:{charges:n-1};return true
}
function lakeGather(p,now=Date.now()){
 if(!lakeCombatActive()||!scene.props.includes(p)||!['lakeOre','lakeHerb'].includes(p.type)||dist(p,player)>60||!lakeLineClear(player,p)||lakeWait(p,now)>0)return false;
 if(inCombatSafe()){notify('Clear nearby enemies before gathering');return false}let ore=p.type==='lakeOre',job=ore?'mining':'herbalism',grade=qualityGrade(job,Math.min(player.maxFloor,player.level+2)),id=ore?'ore':p.ingredient;
 if(!addMat(id,grade))return false;lakeStock()[p.id]={until:now+LAKE_NODE_CD};trainProf(job);let msg=matLabel(id,grade);
 if(Math.random()<(ore?.18:.13)){let g=qualityGrade(job,player.maxFloor),extra=ore?'gem':'seed';if(addMat(extra,g))msg+=' + '+matLabel(extra,g)}
 if(ore){let stones=rawStoneDrops(Math.random,p.variant,player.maxFloor);if(stones.length)msg+=' + '+stones.join(' + ');let bonus=petMiningBonus();if(bonus)msg+=' + '+bonus}
 burst(p.x,p.y-7,MATERIAL_GRADES[grade][1],12);logMaterialBundle(msg);notify('Gathered '+msg,4);persist();return true
}
function validLakeSave(s){
 const obj=q=>q&&typeof q==='object'&&!Array.isArray(q),finite=Number.isFinite;
 let stock=s.home?.lakeStock;if(stock!=null&&(!obj(stock)||Object.keys(stock).length>100||Object.entries(stock).some(([id,q])=>!/^lake-(fish|ore|herb)-[a-z0-9-]+$/.test(id)||!obj(q)||q.until!=null&&(!finite(q.until)||q.until<0)||q.charges!=null&&(!Number.isInteger(q.charges)||q.charges<1||q.charges>5)||q.until==null&&q.charges==null)))return false;
 return Object.values(s.chars||{}).every(p=>{let l=p.lake;if(l==null)return p.location!=='lake';return obj(l)&&Number.isInteger(l.boat)&&l.boat>=0&&l.boat<5&&typeof l.aboard==='boolean'&&(l.dock==null||!!lakeDockAt(l.dock))&&(l.aboard||!!l.dock)&&finite(l.x)&&finite(l.y)&&l.x>=0&&l.x<LAKE_WIDTH&&l.y>=0&&l.y<LAKE_HEIGHT&&finite(l.angle)&&obj(l.kills)&&Object.keys(l.kills).length<=50&&Object.entries(l.kills).every(([id,t])=>/^lake-foe-[a-z]+-\d+$/.test(id)&&finite(t)&&t>=0)})
}
let lakeTerrain=null,lakeTerrainTextured=false,lakeGeography=null,lakeFoePulse=0;
function lakePlacedPoints(i){
 let d=LAKE_DOCKS.find(d=>d.island===i.id),rand=rng(Math.round(i.seed*10000)),reserved=[{x:d.x,y:d.y,r:85},{x:i.x,y:i.y,r:50}],props=[],enemies=[];
 let track={points:pathPoints([[d.x/32,d.y/32],[(d.x+i.x)/64+0.55,(d.y+i.y)/64-.5],[i.x/32,i.y/32]]),width:32},paths=[track],pathRef={paths,pathBins:makePathBins(paths)};
 const point=(margin,spacing)=>{for(let n=0;n<140;n++){let a=rand()*Math.PI*2,r=Math.sqrt(rand())*.82,x=i.x+i.rx*r*Math.cos(a),y=i.y+i.ry*r*Math.sin(a);if(lakeIslandDist(i,x,y)<-margin&&reserved.every(q=>Math.hypot(x-q.x,y-q.y)>q.r+spacing)&&pathDistance(pathRef,x,y)>spacing*.65){reserved.push({x,y,r:spacing});return {x,y}}}return null};
 let feature=point(80,58);if(feature)props.push({...feature,type:'lakeStructure',theme:i.theme,id:'feature-'+i.id,solid:36,depth:48});
 for(let n=0;n<i.foes.length;n++){let p=point(60,46);if(p)enemies.push({...p,type:i.foes[n],id:'lake-foe-'+i.id+'-'+n,island:i.id,offset:i.offset})}
 for(let [kind,count] of [['ore',i.ore],['herb',i.herb]])for(let n=0;n<count;n++){let p=point(42,24);if(p)props.push({...p,id:'lake-'+kind+'-'+i.id+'-'+n,type:kind==='ore'?'lakeOre':'lakeHerb',variant:Math.floor(rand()*6),ingredient:['sage','root','bloom'][Math.floor(rand()*3)]})}
 let treeCount=i.theme==='ore'?32:i.theme==='frost'?32:53;
 for(let n=0;n<treeCount;n++){let radius=16+rand()*16,p=point(28,radius*.8);if(p)props.push({...p,id:'tree-'+i.id+'-'+n,type:'homesteadTree',solid:Math.round(radius*.26),radius,variant:i.theme==='frost'?4+Math.floor(rand()*4):Math.floor(rand()*8),treeSeed:Math.floor(rand()*1000000),outdoor:true})}
 for(let n=0;n<60;n++){let p=point(14,7);if(!p)continue;props.push({...p,type:n<12?'homesteadStone':n%2?'homesteadFern':'homesteadFlowers',radius:7+rand()*8,size:11+rand()*10,variant:Math.floor(rand()*4),outdoor:true})}
 return {props,enemies,paths}
}
function lakeGeo(){
 if(lakeGeography)return lakeGeography;
 let map=new Uint8Array(LAKE_W*LAKE_H),floorStyle=new Uint8Array(map.length);
 for(let y=0;y<LAKE_H;y++)for(let x=0;x<LAKE_W;x++)map[y*LAKE_W+x]=lakeWet(x*32+16,y*32+16)?3:1;
 let parts=LAKE_ISLANDS.map(lakePlacedPoints),paths=parts.flatMap(p=>p.paths),props=parts.flatMap(p=>p.props),foes=parts.flatMap(p=>p.enemies);
 props.push(...LAKE_DOCKS.map(d=>({...d})));
 for(let [id,name,habitat,x,y,charges] of LAKE_FISHING){
  if(!lakeWaterPoint(x,y,30)){let found=null;for(let r=20;r<250&&!found;r+=20)for(let i=0;i<16&&!found;i++){let a=i*Math.PI/8,xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;if(lakeWaterPoint(xx,yy,30))found={x:xx,y:yy}}if(!found)continue;({x,y}=found)}
  props.push({id:'lake-fish-'+id,name,habitat,x,y,charges,type:'lakeFish'})
 }
 // Dense stands along inaccessible perimeter, with their foliage clear of water.
 let rand=rng(529980);for(let n=0;n<720;n++){let x=40+rand()*(LAKE_WIDTH-80),y=40+rand()*(LAKE_HEIGHT-80);if(x>lakeWest(y)-25&&x<lakeEast(y)+25&&y<lakeSouth(x)+25&&y>lakeNorth(x)-25)continue;if(lakeLandDist(x,y)>-16)continue;let radius=20+rand()*13;props.push({x,y,id:'shore-tree-'+n,type:'homesteadTree',radius,variant:Math.floor(rand()*8),treeSeed:Math.floor(rand()*1000000),outdoor:true})}
 return lakeGeography={map,floorStyle,paths,props,foes}
}
// A rotating set of elite patrols, drawn independently of ordinary island
// inhabitants and resource positions. Stable for the character's 12-hour window.
const LAKE_ELITE_ROSTER={
 ironstone:[['Granite Ravager',21,'nature'],['Ironbound Sentinel',19,'lightning']],
 verdant:[['Thornhide Colossus',21,'nature'],['Venomfang Alpha',20,'poison']],
 frostfang:[['Frostfang Behemoth',23,'frost'],['Wintermaw',20,'frost']],
 forgotten:[['Barrow High Warden',19,'shadow'],['Grave Oracle',22,'arcane']],
 thornwood:[['Briar Ravager',20,'poison'],['Ashen Colossus',21,'fire']]
};
function lakePatrolPoint(g,island,d,x,y){
 return lakeIslandDist(island,x,y)<-24&&Math.hypot(x-d.x,y-d.y)>150&&
  !g.solids.some(p=>Math.abs(x-p.x)<p.solid*.9+12&&Math.abs(y-p.y+(p.depth||0)*.3)<p.solid*.65+12)
}
function lakePatrolSegment(g,island,d,a,b){
 let steps=Math.ceil(dist(a,b)/5);for(let j=0;j<=steps;j++){let t=j/Math.max(1,steps);if(!lakePatrolPoint(g,island,d,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false}return true
}
function lakePatrolSpecs(g,now=Date.now(),p=player){
 let epoch=Math.floor(now/LAKE_ENEMY_CD),cls=CLASSES.findIndex(c=>c.id===p.classId),random=rng((epoch*7919+cls*9677+0x65a7fd)>>>0);
 let candidates=LAKE_ISLANDS.filter(i=>LAKE_ELITE_ROSTER[i.id]),count=2+(random()<.4?1:0),specs=[],geo={solids:g.props.filter(q=>q.solid)};
 while(candidates.length&&specs.length<count){
  let i=candidates.splice(Math.floor(random()*candidates.length),1)[0],d=LAKE_DOCKS.find(d=>d.island===i.id),valid=(x,y)=>lakePatrolPoint(geo,i,d,x,y),points=[];
  for(let n=0;n<220;n++){let a=random()*Math.PI*2,r=Math.sqrt(random())*.82,x=i.x+i.rx*r*Math.cos(a),y=i.y+i.ry*r*Math.sin(a);
   if(valid(x,y))points.push({x,y})
  }
  // A connected circular network of long, clear legs. At each visit the
  // patrol walks the loop in real time rather than teleporting between points.
  let route=null;
  for(let start of points){if(g.foes.some(e=>dist(e,start)<55))continue;let q=[start],at=start;
   for(let k=0;k<5;k++){let next=points.find(p=>dist(p,at)>85&&dist(p,at)<205&&q.every(v=>dist(v,p)>50)&&lakePatrolSegment(geo,i,d,at,p)&&lakePatrolSegment(geo,i,d,p,start));if(!next)break;q.push(next);at=next}
   if(q.length>=3&&q.reduce((sum,o,k)=>sum+dist(o,q[(k+1)%q.length]),0)>285){route=q;break}
  }
  if(!route)continue;
  let roster=LAKE_ELITE_ROSTER[i.id],[name,type,element]=roster[Math.floor(random()*roster.length)];
  specs.push({...route[0],id:'lake-foe-'+i.id+'-900',type,name,element,island:i.id,offset:3+Math.floor(random()*3),elite:true,route})
 }
 return specs
}
function lakeEnemy(spec,now=Date.now()){
 let level=spec.elite?Math.max(1,player.level+spec.offset):Math.max(1,Math.min(player.level+spec.offset,Math.max(2,player.maxFloor+3))),e=makeEnemy(ENEMIES[spec.type],spec,level,spec.id);
 e.island=spec.island;e.lakeSpec=spec;
 if(spec.elite){e.lakeElite=true;e.lakeName=spec.name;e.element=spec.element;e.enemyRarity=4;e.hp=e.max=Math.round(e.max*2.45);e.damage*=1.65;e.armor*=1.2;e.magicResist*=1.2;e.patrolIndex=1;e.dir=2;faceMotion(e,spec.route[1].x-e.x,spec.route[1].y-e.y)}
 e.dead=(lakeRecord().kills[spec.id]||0)>now;if(e.dead)e.hp=0;return e
}
function lakeEliteDockSafe(){let d=lakeDockAt(lakeRecord().dock);return !!d&&dist(player,d)<78}
function lakeEliteRetreat(e){
 if(!e.lakeElite||!lakeEliteDockSafe())return false;
 if(e.aggro){e.aggro=false;e.hp=e.max;e.x=e.originX;e.y=e.originY;e.patrolIndex=1;interruptEnemy(e);e.charge=null;e.cd=1.1;e.basicLeft=2;e.pressureWait=0;hazards=hazards.filter(h=>h.caster!==e.id);shots=shots.filter(q=>q.caster!==e.id)}
 return true
}
function tickLakePatrol(e,dt){
 let route=e.lakeSpec?.route;if(!route?.length)return;
 let n=e.patrolIndex??1,p=route[n%route.length],dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
 if(d<3){e.patrolIndex=(n+1)%route.length;return}
 let step=Math.min(d,42*dt),ox=e.x,oy=e.y;faceMotion(e,dx,dy);move(e,dx/d*step,dy/d*step,7);
 if(dist(e,{x:ox,y:oy})>.02)e.phase+=dt*5.6;
 else{e.patrolBlocked=(e.patrolBlocked||0)+dt;if(e.patrolBlocked>1.25){e.patrolBlocked=0;e.patrolIndex=(n+1)%route.length}}
}
function buildLake(){let g=lakeGeo(),now=Date.now(),eliteSpecs=lakePatrolSpecs(g,now);return {W:LAKE_W,H:LAKE_H,map:g.map,floorStyle:g.floorStyle,paths:g.paths,props:g.props.map(p=>({...p})),enemies:[...g.foes,...eliteSpecs].map(e=>lakeEnemy(e,now)),loot:[],architecture:[],rooms:[],lake:true,outdoors:true,home:false,seed:529980,biome:1,start:{...LAKE_GATE},floor:Math.max(1,player?.maxFloor||1),seen:new Set(g.map.keys()),bossDead:false,solidProps:g.props.filter(p=>p.solid),eliteEpoch:Math.floor(now/LAKE_ENEMY_CD)}}
function lakeKill(e){if(e.dead)return;let l=lakeRecord(),d=ENEMIES[e.type];e.dead=true;e.hp=0;l.kills[e.id]=Date.now()+LAKE_ENEMY_CD;if(rootEnemySource(e)==='normal'&&rootGrantOrb('normal'))notify('TALENT ORB FOUND!',3.5);rootFragmentDrop(e,true);player.stats.kills++;player.stats.bestiary[e.type]=(player.stats.bestiary[e.type]||0)+1;
 burst(e.x,e.y-9,d.color,11);gainGold(Math.max(2,Math.round((3+e.level*.8)*(d.tier===2?2:1)*(.6+Math.random()*.6)*(e.lakeElite?1.8:1))));
 let earned=Math.max(1,Math.round((4+e.level*1.1)*(d.tier===2?1.6:1)*Math.max(.12,1-Math.max(0,player.level-e.level-3)*.065)*(e.lakeElite?1.6:1)));xp(earned);
 if(e.lakeElite)log(e.lakeName+' defeated');
 if(Math.random()<.20)player.bait++;if(Math.random()<(e.lakeElite?.16:.09)){let item=makeItem(e.level,rollGearRarity(stat().find,-.3),pick(slots(cl)));if(player.bag.length<96)takeLoot({type:'gear',item});else{save.home.materials++;log('Pack full — recovered scrap instead')}}if(Math.random()<.04){let id=Math.random()<.5?'ore':'sage';addMat(id,qualityGrade(id==='ore'?'mining':'herbalism',player.maxFloor))}
 persist()
}
function lakeRespawn(dt){if(!scene?.lake)return;lakeFoePulse-=dt;if(lakeFoePulse>0)return;lakeFoePulse=5;let now=Date.now();
 for(let [i,e] of scene.enemies.entries())if(e.dead&&(lakeRecord().kills[e.id]||0)<=now&&dist(e,player)>260)scene.enemies[i]=lakeEnemy(e.lakeSpec,now);
 // A live visit does not suddenly replace enemies in sight. The next entry
 // into the lake picks the current rotation; kills use stable island IDs.
}
function lakeSavePosition(){let l=lakeRecord();l.aboard=rowBoatActive();l.x=player.x;l.y=player.y;if(l.aboard){l.boat=rowBoatMode.boat;l.angle=rowBoatMode.angle;l.dock=null}return {x:player.x,y:player.y}}
function lakeResetControls(){releaseBlock();cancelFishing('');endRest();resetCombat();hazards=[];shots=[];particles=[];floating=[];cast=null;buff={};player.statuses={};keys={};clearWalkPad();attackHeld=false;near=null;lastHit=0;phase=0}
function lakeChooseOwned(i){return WATER_BOATS[i]&&save.home.decor.includes(WATER_BOATS[i].id)?i:WATER_BOATS.find(d=>save.home.decor.includes(d.id))?.variant}
function lakeBoardAt(boat,x,y,angle){rowBoatMode={scene,boat,angle,stroke:0,rowing:false};player.x=x;player.y=y;player.dir=2;if(pet){pet.x=x;pet.y=y}syncWaterfrontUI()}
function lakeEnter(){
 if(current!=='home'||!rowBoatActive()||!hearthLakeGateNear()||paused)return false;
 let boat=rowBoatMode.boat;rowBoatMode=null;lakeResetControls();current="lake";scene=buildLake();let l=lakeRecord();Object.assign(l,{boat,dock:null,aboard:true,x:LAKE_GATE.x,y:LAKE_GATE.y,angle:Math.PI/2});lakeBoardAt(boat,l.x,l.y,l.angle);notify("Lake of the Forgotten",4);persist();return true
}
function hearthLakeGateNear(){return !!scene?.homestead&&player.y>=WATER_NAV_H-60&&Math.abs(player.x-streamCenter(player.y))<55}
function lakeNorthGateNear(){return !!scene?.lake&&player.y<150&&Math.abs(player.x-LAKE_GATE.x)<120}
function lakeHome(deathReturn=false){
 if(!scene?.lake)return false;rowBoatMode=null;lakeResetControls();current='home';scene=buildHome();let p=deathReturn?scene.start:scene.rowDock;player.x=p.x;player.y=p.y;if(pet){pet.x=p.x-18;pet.y=p.y+10}syncWaterfrontUI();persist();notify('Returned to the Hearth',3);return true
}
function lakeRowHome(){if(current!=='lake'||!rowBoatActive()||!lakeNorthGateNear())return false;let boat=rowBoatMode.boat;rowBoatMode=null;lakeResetControls();current='home';scene=buildHome();lakeBoardAt(boat,streamCenter(WATER_NAV_H-53),WATER_NAV_H-53,-Math.PI/2);persist();notify('Rune-water stream',3);return true}
function lakeDockNearby(){return LAKE_DOCKS.find(d=>Math.hypot(player.x-d.mx,player.y-d.my)<65)}
function lakeLand(d){if(!scene?.lake||!rowBoatActive()||!d||lakeDockNearby()!==d||paused)return false;let l=lakeRecord();l.boat=rowBoatMode.boat;l.dock=d.id;l.aboard=false;l.angle=d.angle;rowBoatMode=null;lakeResetControls();player.x=d.x;player.y=d.y;if(pet){pet.x=player.x;pet.y=player.y+14}syncWaterfrontUI();notify(d.name+' • boat moored',3);persist();return true}
function lakeReboard(d){let l=lakeRecord();if(!lakeCombatActive()||!d||d.id!==l.dock||dist(d,player)>60||inCombatSafe()||paused){notify('Return to your own dock after clearing danger');return false}let boat=lakeChooseOwned(l.boat);if(boat==null||!lakeBoatFit(WATER_BOATS[boat],d.mx,d.my,d.angle))return false;lakeResetControls();l.aboard=true;l.dock=null;lakeBoardAt(boat,d.mx,d.my,d.angle);persist();return true}
function lakeFishingNearby(){return scene?.props.filter(p=>p.type==='lakeFish'&&dist(p,player)<=104).sort((a,b)=>dist(a,player)-dist(b,player))[0]}
function lakeBoatAction(){
 if(paused||!rowBoatActive())return false;
 if(fishing)return reelFishing();
 if(scene.homestead&&hearthLakeGateNear())return lakeEnter();
 if(!scene.lake)return false;
 if(cast){cast=null;notify('Hearthstone cancelled');return false}
 if(lakeNorthGateNear())return lakeRowHome();
 let dock=lakeDockNearby();if(dock)return lakeLand(dock);
 let p=lakeFishingNearby();if(p)return startFishing(p);
 notify('Row to a fishing shoal or island dock',2);return false
}
function lakeOnFootInteract(){
 if(!lakeCombatActive())return false;
 let p=lakeNearest();if(!p){notify('Move closer to a resource or your dock');return true}
 if(p.type==='lakeDock')lakeReboard(lakeDockAt(p.id));else lakeGather(p);return true
}
function lakeNearest(){if(!lakeCombatActive())return null;return scene.props.filter(p=>['lakeDock','lakeHerb','lakeOre'].includes(p.type)&&dist(player,p)<=60&&lakeLineClear(player,p)).sort((a,b)=>dist(a,player)-dist(b,player))[0]||null}
function lakeUseHearthstone(){if(paused)return;cancelFishing('Fishing interrupted — bait lost');if(cast){cast=null;notify('Hearthstone cancelled');return}if(dash)return;if(Date.now()<player.hearthUntil){notify('Hearthstone ready in '+formatWait(player.hearthUntil-Date.now()));return}releaseBlock();cast={left:3};notify('Casting Hearthstone…',3)}
function lakeDeath(){
 if(!scene?.lake)return false;damageGear();player.stats.deaths++;player.gold=Math.floor(player.gold*.94);player.hp=Math.round(stat().hp*.36);player.energy=Math.round(stat().maxEnergy*.5);player.mana=Math.round(stat().mana*.5);lakeHome(true);mandatory=true;openPanel('death','<h2>Returned to the Hearth</h2><p>You fell exploring the Lake of the Forgotten. Your discoveries and dungeon progress are safe. Lost 6% of carried currency and 10% equipped gear condition.</p><button id="revive" class="primary">Rise again</button>');$('revive').onclick=()=>{mandatory=false;player.pending.length?showTalent():closePanel()};return true
}
function lakeRestore(){
 if(current!=='lake')return;let l=lakeRecord(),boat=lakeChooseOwned(l.boat);
 if(boat==null){current='home';scene=buildHome();player.x=scene.rowDock.x;player.y=scene.rowDock.y;return}
 if(l.aboard){let good=lakeBoatFit(WATER_BOATS[boat],l.x,l.y,l.angle);lakeBoardAt(boat,good?l.x:LAKE_GATE.x,good?l.y:LAKE_GATE.y,good?l.angle:Math.PI/2)}
 else{let d=lakeDockAt(l.dock);if(!d){lakeBoardAt(boat,LAKE_GATE.x,LAKE_GATE.y,Math.PI/2);return}let i=LAKE_ISLANDS.find(i=>i.id===d.island),good=lakeWalkable(l.x,l.y)&&lakeIslandDist(i,l.x,l.y)<0;player.x=good?l.x:d.x;player.y=good?l.y:d.y}
 if(pet){pet.x=player.x-15;pet.y=player.y+10}
}
function lakeCatchChance(base){let v=rowBoatMode?.boat;return Math.min(.97,base+(v===2?.065:v===4?.08:0))}
function lakeRollFish(p,random=Math.random){
 let h=LAKE_HABITAT[p.habitat],boat=rowBoatMode?.boat,boost=boat===3?1.28:1,w=FISH_WEIGHTS.map((a,i)=>a*h.w[i]*(i>=3?boost:1)),v=random()*w.reduce((a,b)=>a+b,0),g=7;
 for(let i=0;i<8;i++){v-=w[i];if(v<0){g=i;break}}let pool=FISH_BY_GRADE[g],unique=LAKE_FISH_SPECIES.find(d=>d.grade===g);return random()<h.exclusive?unique:pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]
}
function landLakeFish(f,random=Math.random){
 let d=lakeRollFish(f.spot,random);if(!d||!addMat(d.id,d.grade))return false;let recipe=null;if(random()<(f.spot.habitat==='ruins'?.12:.065)){let list=FISH_SPECIES.filter(q=>!fishRecipeKnown(q.id));if(d.lakeOnly&&!fishRecipeKnown(d.id)&&random()<.65)recipe=d;else if(list.length)recipe=list[Math.min(list.length-1,Math.floor(random()*list.length))];if(recipe)learnFishRecipe(recipe.id,false)}
 log('Caught '+matLabel(d.id,d.grade),MATERIAL_GRADES[d.grade][1]);notify('Caught '+matLabel(d.id,d.grade)+(recipe?'\nRecipe learned: '+recipe.dish:''),4);return true
}
function setBoatButton(button,icon,label,description,visible=true,disabled=false){
 button.hidden=!visible;button.disabled=disabled;
 button.querySelector('span').textContent=icon;button.querySelector('small').textContent=label;
 button.setAttribute('aria-label',description);button.title=description;
}
function lakeBoatPrompt(){
 let action=$('lakeBoatAction'),tip=$('boatHint'),ret=$('boatReturn');if(!action||!tip||!ret)return;
 let active=rowBoatActive(),bite=!!(active&&fishing?.stage==='bite');
 tip.hidden=!active;tip.classList.toggle('fishing-bite',bite);action.classList.toggle('fishing-bite',bite);
 let context={icon:'⇥',label:'Explore',description:'Explore',visible:false,disabled:false};
 let returning={icon:'⚓',label:'Return',description:'Return to dock'};
 let hint='';
 if(active&&scene.homestead){
  if(hearthLakeGateNear()){context={icon:'⇥',label:'Lake',description:'Enter the Lake of the Forgotten',visible:true};hint='Southern passage'}
  else hint='Row south to reach the lake';
 }else if(active&&scene.lake){
  returning={icon:'ᛟ',label:cast?'Cancel':'Hearthstone',description:cast?'Cancel Hearthstone cast':'Cast Hearthstone'};
  if(cast)hint='Hearthstone casting…';
  else if(fishing){context={icon:'🎣',label:bite?'Reel!':'Reel',description:bite?'REEL NOW!':'Reel fishing line',visible:true};hint=bite?'BITE! Reel now!':fishing.stage==='casting'?'Casting…':'Watch the bobber'}
  else if(lakeNorthGateNear()){context={icon:'⇤',label:'Stream',description:'Return to the Rune-water stream',visible:true};hint='Northern passage'}
  else {let dock=lakeDockNearby(),p=lakeFishingNearby();
   if(dock){context={icon:'⚓',label:'Land',description:'Dock and explore '+dock.name,visible:true};hint=dock.name}
   else if(p){let n=lakeCharges(p);context={icon:'🎣',label:n?'Cast':'Empty',description:n?'Cast fishing line at '+p.name:p.name+' depleted',visible:true,disabled:!n};hint=p.name+' · '+n+' casts · '+player.bait+' bait'+(lakeWait(p)?' · '+formatWait(lakeWait(p)):'')}
   else hint='Find a shoal or island dock';
  }
 }
 setBoatButton(ret,returning.icon,returning.label,returning.description,active);
 setBoatButton(action,context.icon,context.label,context.description,context.visible,!!context.disabled);tip.textContent=hint;
}

function lakePrompt(p){if(!p)return '';return p.type==='lakeDock'?(lakeRecord().dock===p.id?'Board your boat':'Boat is moored at another dock'):(lakeWait(p)?'Ready in '+formatWait(lakeWait(p)):p.type==='lakeOre'?'Mine lake ore':'Gather wild herbs')}
function lakeOutline(c,inset=0){
 // Intersect the actual shifted shoreline curves; avoid mismatched corners.
 let west=y=>lakeWest(y)+inset,east=y=>lakeEast(y)-inset,north=x=>lakeNorth(x)+inset,south=x=>lakeSouth(x)-inset;
 let corner=(fx,fy,y)=>{let x=fx(y);for(let i=0;i<40;i++){y=fy(x);x=fx(y)}return {x,y}};
 let nw=corner(west,north,200),ne=corner(east,north,200),se=corner(east,south,LAKE_HEIGHT-200),sw=corner(west,south,LAKE_HEIGHT-200);
 c.beginPath();c.moveTo(nw.x,nw.y);
 let trace=(a,b,point)=>{let n=Math.max(1,Math.ceil(Math.abs(b-a)/8));for(let k=1;k<n;k++){let q=point(a+(b-a)*k/n);c.lineTo(q[0],q[1])}};
 trace(nw.x,ne.x,x=>[x,north(x)]);c.lineTo(ne.x,ne.y);
 trace(ne.y,se.y,y=>[east(y),y]);c.lineTo(se.x,se.y);
 trace(se.x,sw.x,x=>[x,south(x)]);c.lineTo(sw.x,sw.y);
 trace(sw.y,nw.y,y=>[west(y),y]);c.closePath()
}
function lakeIslandPath(c,i,extra=0){c.beginPath();for(let k=0;k<=180;k++){let a=k*Math.PI/90,r=lakeContour(i,a),x=i.x+Math.cos(a)*(i.rx*r+extra),y=i.y+Math.sin(a)*(i.ry*r+extra);k?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}
function lakeIslandPaint(c,i){
 // Depth bands: submerged shelf, pale sandy tide line, rocky edge, dry soil.
 for(let [extra,color] of [[58,'#235e6c'],[36,'#327b80'],[18,'#478986'],[8,'#aaa17b'],[0,'#8d8264'],[-7,'#625c4c'],[-14,'#968963'],[-24,i.theme==='frost'?'#778785':i.theme==='ore'?'#6b7052':i.theme==='ruins'?'#6c7650':'#5a7647']]){lakeIslandPath(c,i,extra);c.fillStyle=color;c.fill()}
 c.save();lakeIslandPath(c,i,54);c.clip();c.globalAlpha=.19;hearthTextureFill(c,3,.52,i.x-i.rx-75,i.y-i.ry-75,i.rx*2+150,i.ry*2+150);c.restore();
 c.save();lakeIslandPath(c,i,-24);c.clip();hearthTextureFill(c,0,.75,i.x-i.rx*1.4,i.y-i.ry*1.4,i.rx*2.8,i.ry*2.8);
 if(i.theme==='frost'){c.globalAlpha=.22;c.fillStyle='#c7d7d2';c.fillRect(i.x-i.rx*1.2,i.y-i.ry*1.2,i.rx*2.4,i.ry*2.4);c.globalAlpha=1}
 if(i.theme==='ore'){c.globalAlpha=.40;hearthTextureFill(c,2,.68,i.x-i.rx*1.3,i.y-i.ry*1.3,i.rx*2.6,i.ry*2.6);c.globalAlpha=1}
 let r=rng(Math.round(i.seed*6273));for(let n=0;n<1900;n++){let x=i.x+(r()-.5)*i.rx*2.4,y=i.y+(r()-.5)*i.ry*2.4;rect(c,x,y,1+r()*5,1+r()*2,r()<.5?'#222f2540':'#b8b98545')}
 c.restore();
 // Shoreline stones and submerged reeds are individually shaded.
 let dock=LAKE_DOCKS.find(d=>d.island===i.id);for(let k=0;k<115;k++){let a=k*Math.PI*2/115,r=lakeContour(i,a),x=i.x+Math.cos(a)*i.rx*r,y=i.y+Math.sin(a)*i.ry*r;if(dist({x,y},dock)<68)continue;let n=hash(k,i.x,421);if(n>.29)homesteadRock(c,x,y,4+n*8,k+i.x,true);if(n>.83){for(let j=-2;j<=2;j++)poly(c,[[x+j*3,y-2],[x+j*3-1,y-13-n*6],[x+j*3+3,y-3]],'#697c48')}}
}
function buildLakeRaster(s){
 let W=LAKE_WIDTH,H=LAKE_HEIGHT,d=imageCanvas(W/2,H/2),c=d.getContext('2d');c.scale(.5,.5);c.imageSmoothingEnabled=false;
 c.fillStyle='#526c40';c.fillRect(0,0,W,H);hearthTextureFill(c,0,.85,0,0,W,H);
 for(let [inset,color] of [[-31,'#6a694f'],[-18,'#827755'],[-7,'#baab80'],[0,'#6b7770'],[5,'#4a8d89'],[24,'#337783'],[54,'#295e71'],[100,'#174759']]){lakeOutline(c,inset);c.fillStyle=color;c.fill()}
 c.save();lakeOutline(c,20);c.clip();hearthTextureFill(c,3,.52,0,0,W,H);
 // Slowly changing blue-green depths, underwater ledges and glints.
 let rand=rng(639721);for(let i=0;i<54;i++){let x=rand()*W,y=rand()*H,r=120+rand()*300,g=c.createRadialGradient(x,y,5,x,y,r);g.addColorStop(0,i%3===0?'#10304470':'#70bab32d');g.addColorStop(1,'#17475900');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
 for(let p of s.props.filter(p=>p.type==='lakeFish'&&p.habitat==='ruins'))for(let j=0;j<9;j++){let a=j*2.399,rr=30+j*8,x=p.x+Math.cos(a)*rr,y=p.y+Math.sin(a)*rr;poly(c,[[x-12,y-6],[x+6,y-11],[x+17,y-4],[x+14,y+8],[x-8,y+10]],'#456d7075');rect(c,x-9,y-6,20,3,'#7aa0a04a');if(j%3===0)rect(c,x-3,y-11,7,17,'#70969463')}
 for(let i=0;i<22000;i++){let x=rand()*W,y=rand()*H;rect(c,x,y,4+rand()*16,1+rand(),rand()<.32?'#c4e4d323':'#0e3b4d27')}
 c.restore();
 // Coast rocks anchor the land against the broad lake.
 for(let y=20;y<H-25;y+=25){for(let x of [lakeWest(y),lakeEast(y)])if(y>lakeNorth(x)&&y<lakeSouth(x)&&hash(x,y,42)>.26)homesteadRock(c,x,y,7+hash(y,x,32)*9,y+x,true)}
 for(let x=40;x<W-40;x+=25){let y=lakeSouth(x);if(x>lakeWest(y)&&x<lakeEast(y)&&hash(x,y,51)>.26)homesteadRock(c,x,y,6+hash(y,x,32)*9,y+x,true)}
 for(let i of LAKE_ISLANDS)lakeIslandPaint(c,i);
 for(let [dw,color] of [[10,'#62714d'],[4,'#7a7558'],[0,'#9d8969'],[-8,'#ae9977']])for(let a of s.paths)pathBand(c,a,a.width+dw,color);
 let trail=hearthTexture(c,1);if(trail){c.save();c.globalAlpha=.78;for(let a of s.paths)pathBand(c,a,a.width-5,trail);c.restore()}for(let a of s.paths)pathTexture(c,a);
 return d
}
function drawLakeTerrain(c,s){
 if(!lakeTerrain||!lakeTerrainTextured&&dhReady(hearthTerrainAtlas)){lakeTerrain=buildLakeRaster(s);lakeTerrainTextured=dhReady(hearthTerrainAtlas)}
 c.imageSmoothingEnabled=false;c.drawImage(lakeTerrain,0,0,LAKE_WIDTH,LAKE_HEIGHT);return true
}
function drawLakeDock(c,d){c.save();c.translate(d.shoreX,d.shoreY);c.rotate(d.angle);rect(c,-42,-22,d.deck+50,46,'#192d32a0');rect(c,-40,-19,d.deck+40,38,'#4b372b');for(let i=-39;i<d.deck;i+=6){rect(c,i,-17,5,34,tone('#a37d52',hash(i,d.x,78)*24-12));rect(c,i,-17,1,34,'#c3a07555')}for(let side of [-1,1])for(let x=-32;x<d.deck;x+=24){rect(c,x-3,side*16-4,6,9,'#3b3028');rect(c,x-3,side*16-5,6,3,'#ba955f')}rect(c,d.deck-2,-19,3,38,'#ca9c6460');c.restore()}
function drawLakeStructure(c,p){
 let x=p.x,y=p.y,t=p.theme;
 if(t==='ruins'||t==='ore'||t==='frost'){
  let col=t==='frost'?'#889b98':'#77776a';rect(c,x-45,y-46,90,49,'#283a2d80');
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){if(j>0&&(i>=2&&i<4||hash(i,j,p.x)>.88))continue;let xx=x-39+i*15+(j%2)*3,yy=y-17-j*13;rect(c,xx,yy,15,13,'#3d4640');rect(c,xx+1,yy+1,13,10,tone(col,hash(i,j,p.y)*28-14));rect(c,xx+1,yy+1,13,2,'#b3b4a270')}
  for(let j of [-1,1]){let xx=x+j*33;rect(c,xx-7,y-51,14,49,'#414941');rect(c,xx-5,y-53,10,47,col);rect(c,xx-6,y-53,13,4,'#adb0a4');rect(c,xx-9,y-6,19,6,'#545a4e')}
  for(let j=0;j<9;j++)homesteadRock(c,x+(hash(j,p.x,4)-.5)*96,y+hash(j,p.y,5)*16,4+hash(j,p.y,8)*6,j,true);
  if(t==='ore'){for(let j=0;j<5;j++)rockArt(c,x-18+j*9,y-7-j%2*5,j,true,true)}
  else if(t==='frost'){for(let j=0;j<4;j++)poly(c,[[x-12+j*9,y],[x-17+j*9,y-17-j*3],[x-7+j*9,y-20-j*3],[x-5+j*9,y]],'#8ebec6')}
  else{rect(c,x-13,y-9,26,7,'#6c655c');smallRune(c,x-1,y-8,'#b7b396')}
 }else{
  // A weathered timber cabin: layered mossy shingles, stone foundation,
  // inset dark doorway, beam joinery and chimney.
  let roof=t==='thorn'?'#3b4938':'#605343';rect(c,x-50,y-12,102,18,'#28322a80');rect(c,x-39,y-38,78,38,'#654e38');for(let j=0;j<5;j++){rect(c,x-38,y-38+j*7,76,6,tone('#92754e',j%2?5:-8));rect(c,x-38,y-38+j*7,76,1,'#c3a07055')}
  for(let xx of [x-39,x+33]){rect(c,xx,y-38,6,38,'#3d362a');rect(c,xx+1,y-38,2,38,'#b18c55')}
  rect(c,x-9,y-25,18,25,'#322e29');rect(c,x-7,y-24,14,24,'#4b3e2d');rect(c,x+4,y-11,2,2,'#a69962');rect(c,x-28,y-25,14,15,'#332f2b');rect(c,x-26,y-23,10,11,'#47747c');rect(c,x-22,y-23,2,11,'#94734c');rect(c,x-26,y-19,10,2,'#94734c');
  poly(c,[[x-49,y-34],[x-34,y-73],[x+29,y-73],[x+49,y-34]],'#2b3630');for(let j=0;j<6;j++){let yy=y-69+j*6,w=66+j*4;rect(c,x-w/2,yy,w,5,tone(roof,hash(j,p.x,12)*24-12));for(let i=0;i<w;i+=9)rect(c,x-w/2+i,yy+1,1,4,'#2f362e95');rect(c,x-w/2,yy,w,1,'#a0a16c40')}rect(c,x+18,y-78,13,25,'#565b51');for(let j=0;j<4;j++)rect(c,x+19,y-77+j*6,11,4,'#9a9985');rect(c,x+16,y-80,17,4,'#4b5148');rect(c,x-9,y,18,5,'#82765c');
  if(t==='peaceful'){rect(c,x-39,y+14,24,7,'#775e40');rect(c,x-38,y+21,3,4,'#40392b');rect(c,x-18,y+21,3,4,'#40392b')}
 }
}
function drawLakeProp(c,p,objects){
 if(p.type==='lakeDock'){drawLakeDock(c,p);return true}
 if(p.type==='lakeFish'){let h=LAKE_HABITAT[p.habitat],active=lakeCharges(p)>0;for(let k=0;k<3;k++){let r=9+18*((clock*.35+k/3)%1);c.strokeStyle=active?h.color+'91':'#65797c70';c.lineWidth=1;c.beginPath();c.ellipse(p.x,p.y,r,r*.52,0,0,Math.PI*2);c.stroke()}if(active){for(let j=0;j<3;j++){let a=clock*.42+j*2.3;ellipse(c,p.x+Math.cos(a)*13,p.y+Math.sin(a)*6,3,1.4,h.color+'9c')}}return true}
 if(p.type==='lakeOre'||p.type==='lakeHerb'){let ready=lakeWait(p)<=0;objects.push({y:p.y,draw:()=>{c.save();if(!ready)c.globalAlpha=.45;if(p.type==='lakeOre')rockArt(c,p.x,p.y,p.variant,true,ready);else shrubArt(c,p.x,p.y,p.variant,ready,p.ingredient);c.restore()}});return true}
 if(p.type==='lakeStructure'){objects.push({y:p.y,draw:()=>drawLakeStructure(c,p)});return true}
 if(p.type.startsWith('homestead')){objects.push({y:p.y,draw:()=>drawHomesteadProp(c,p)});return true}
 return false
}
function drawLakeBoat(c,s,visible){
 let l=lakeRecord(),d=WATER_BOATS[l.boat];if(!d)return;
 if(rowBoatActive()){if(visible(player.x,player.y,60))drawRowboat(c,d,player.x,player.y,rowBoatMode.angle,rowBoatMode.stroke,true,rowBoatMode.rowing)}
 else if(l.dock){let p=lakeDockAt(l.dock);if(p&&visible(p.mx,p.my,80)){drawRowboat(c,d,p.mx,p.my,p.angle,clock,false,false);c.strokeStyle='#c3ac80';c.lineWidth=1;c.beginPath();c.moveTo(p.mx,p.my);c.lineTo(p.shoreX+p.dx*p.deck,p.shoreY+p.dy*p.deck);c.stroke()}}
 if(visible(LAKE_GATE.x,LAKE_GATE.y,100)){c.font='bold 12px Georgia';c.textAlign='center';rect(c,LAKE_GATE.x-78,LAKE_GATE.y-30,156,20,'#16292ed8');c.fillStyle='#e1d4a5';c.fillText('↑ To the Hearth',LAKE_GATE.x,LAKE_GATE.y-16)}
 // animated surface glints, restricted to deep open water.
 for(let y=Math.floor(viewY/64)*64;y<viewY+VH+64;y+=64)for(let x=Math.floor(viewX/64)*64;x<viewX+VW+64;x+=64){let xx=x+hash(x,y,43)*50,yy=y+hash(y,x,45)*50;if(!lakeWaterPoint(xx,yy,12))continue;let a=(Math.sin(clock*.7+x+y)+1)*.5;rect(c,xx,yy,5+a*6,1,'rgba(154,216,209,'+(.10+a*.15)+')')}
}
function drawLakeGate(c){if(!scene?.homestead)return;let y=WATER_NAV_H-32,x=streamCenter(y);if(Math.abs(viewY+VH/2-y)>VH/2+70)return;ctx.save();ctx.font='bold 11px Georgia';ctx.textAlign='center';rect(c,x-72,y-18,144,21,'#192c30d9');c.fillStyle='#e1d4a5';c.fillText('↓ Lake of the Forgotten',x,y-4);c.restore()}
function lakeMapMarks(s,ox,oy,scale){
 for(let d of LAKE_DOCKS){mini.fillStyle=lakeRecord().dock===d.id?'#ffc66d':'#dbc28a';mini.fillRect(ox+d.shoreX/32*scale-1,oy+d.shoreY/32*scale-1,3,3)}
 for(let p of s.props.filter(p=>p.type==='lakeFish')){mini.fillStyle=lakeCharges(p)>0?LAKE_HABITAT[p.habitat].color:'#5b777a';mini.fillRect(ox+p.x/32*scale-1,oy+p.y/32*scale-1,2,2)}
 mini.fillStyle='#f0e0a6';mini.fillRect(ox+LAKE_GATE.x/32*scale-1,oy+LAKE_GATE.y/32*scale-1,3,3)
}
function lakeLabel(){let i=lakeCurrentIsland();return rowBoatActive()?'Lake of the Forgotten':i?.name||'Lake of the Forgotten'}
function lakeDepthLabel(){return rowBoatActive()?'Explore · fish · dock':scene.enemies.some(e=>e.lakeElite&&!e.dead&&e.island===lakeCurrentIsland()?.id)?'Elite patrol on island':lakeCurrentIsland()?.name||'Wilderness'}
