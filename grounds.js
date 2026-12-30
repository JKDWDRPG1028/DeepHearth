"use strict";
// A separate, persistent, walkable exterior connected to the Grand Mead Hall.
// All graphics are original pixel-art primitives rendered at native resolution.
const GARDEN_DOOR={x:49.5*32,y:37.2*32},GARDEN_RETURN={x:49.5*32,y:36.25*32};
const GROUNDS_START={x:23.5*32,y:4.5*32};
function designGrounds(){
 const W=48,H=38,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),props=[],rooms=[],architecture=[],seed=681337;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){map[y*W+x]=1;if(x===1||x===W-2||y===1||y===H-2)map[y*W+x]=2}
 const pt=(x,y)=>({x:x*32+16,y:y*32+16}),add=(type,id,x,y,ex={})=>{let p={type,id,...pt(x,y),fw:0,fd:0,...ex};props.push(p);return p};
 const path=(x,y,w,h,style=1)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map[j*W+i]===1)floorStyle[j*W+i]=style};
 path(22,2,3,33);path(4,10,40,2);path(4,24,40,2);path(10,11,2,15);path(35,12,2,14);path(19,3,9,4,2);
 // A roofed doorway/a stone landing, connected to the interior.
 add('gardenDoor','groundsExit',23,2,{name:'Grand Mead Hall',outdoor:true});
 // Two natural ponds with irregular, beveled banks. Shore nodes sit on dry land.
 function pond(cx,cy,rx,ry,id,sx,sy){for(let y=Math.floor(cy-ry-1);y<=cy+ry+1;y++)for(let x=Math.floor(cx-rx-1);x<=cx+rx+1;x++){let d=((x-cx)/rx)**2+((y-cy)/ry)**2;if(d<.96+hash(x,y,91)*.13){map[y*W+x]=3;floorStyle[y*W+x]=0}else if(d<1.5&&map[y*W+x]===1)floorStyle[y*W+x]=3}
 map[sy*W+sx]=1;floorStyle[sy*W+sx]=3;add('gardenPond',id,sx,sy,{node:'pond',name:'Silverfin pond',fw:0,fd:0})}
 pond(10,6,5.4,3.0,'pond-west',10,9);pond(37,30,6.5,3.6,'pond-east',37,26);
 // Quarry cluster: distinct shafts are independently timed. Leave a loop around them.
 path(32,3,12,6,4);
 [[33,4],[38,4],[42,5],[35,7],[40,8]].forEach(([x,y],i)=>add('gardenOre','ore-'+i,x,y,{node:'ore',name:'Mountain vein',fw:27,fd:17,variant:i}));
 // Herb walk and hedges, leave walkways open. Species fixed per plant.
 [[6,15,'sage'],[9,17,'root'],[14,15,'bloom'],[17,18,'sage'],[7,21,'bloom'],[13,21,'root'],[17,8,'root'],[27,7,'sage'],[29,15,'bloom'],[41,15,'root'],[39,20,'sage'],[29,30,'bloom']].forEach(([x,y,id],i)=>add('gardenHerb','herb-'+i,x,y,{node:'herb',ingredient:id,name:INGREDIENTS[id].name,fw:19,fd:12,variant:i}));
 // Six framed tilled plots, with an entry gate and roads around every bed.
 path(5,27,15,8,3);for(let i=0;i<6;i++){let x=7+(i%3)*4,y=29+Math.floor(i/3)*4;add('gardenPlot','plot-'+i,x,y,{node:'plot',name:'Barley plot '+(i+1),fw:0,fd:0,variant:i})}
 // Short fence runs around the planting beds; three openings for real access.
 for(let x=5;x<=19;x++)if(![10,11,12,15,16].includes(x))add('gardenFence','fenceN'+x,x,27,{fw:30,fd:6});
 for(let x=5;x<=19;x++)if(![10,11,12,15,16].includes(x))add('gardenFence','fenceS'+x,x,35,{fw:30,fd:6});
 for(let y=28;y<35;y++)if(y!==31&&y!==32){add('gardenFence','fenceW'+y,5,y,{vertical:true,fw:7,fd:28});add('gardenFence','fenceE'+y,19,y,{vertical:true,fw:7,fd:28})}
 // Stands of pines, boulders and ornamental grasses establish the perimeter.
 let trees=[[3,3],[4,6],[3,9],[3,14],[3,18],[3,22],[4,27],[3,33],[7,36],[15,36],[22,36],[28,35],[32,35],[43,35],[44,29],[45,24],[44,19],[45,14],[44,10],[45,3],[30,3],[28,4],[19,4],[16,3],[14,3],[5,12],[19,13],[20,22],[27,20],[31,22],[42,23],[25,31],[20,30]];
 for(let [i,[x,y]] of trees.entries())if(map[y*W+x]===1)add('gardenTree','tree'+i,x,y,{fw:25,fd:19,variant:i%3});
 for(let [i,[x,y]] of [[4,16],[15,19],[31,17],[43,22],[25,33],[31,7],[42,7],[17,14],[28,28]].entries())add('gardenRock','rock'+i,x,y,{fw:20,fd:12,variant:i%3});
 // Decorative undergrowth is separate from the twelve collectible shrubs.
 for(let [i,[x,y]] of [[3,5],[5,8],[15,8],[17,5],[4,13],[5,18],[8,19],[11,14],[16,20],[19,16],[19,21],[27,5],[29,9],[30,13],[32,18],[39,17],[43,17],[44,25],[42,32],[33,33],[31,29],[26,34],[21,33],[3,30],[4,34],[18,35],[20,28],[26,13],[27,23],[28,25]].entries())if(map[y*W+x]===1&&!floorStyle[y*W+x])add('gardenBrush','brush'+i,x,y,{variant:i%3});
 for(let [i,[x,y]] of [[19,6],[27,6],[13,9],[35,26],[16,26],[17,34]].entries())add('gardenBench','bench'+i,x,y,{fw:38,fd:12});
 for(let x=19;x<=27;x++)if(x!==23)add('gardenFacade','facade'+x,x,2,{variant:x%3,fw:31,fd:24});

 // Non-interactive signage and benches on the walkable trail.
 add('gardenSign','farmSign',13,26,{name:'Farm plots',text:'FARM'});
 add('gardenSign','mineSign',35,10,{name:'Quarry',text:'QUARRY'});
 add('gardenSign','pondSign',11,11,{name:'Fishing',text:'POND'});
 add('gardenSign','herbSign',16,12,{name:'Herb garden',text:'HERBS'});
 return {W,H,map,floorStyle,props,architecture,rooms,enemies:[],loot:[],seed,biome:0,start:{...GROUNDS_START},floor:0,seen:new Set(),home:true,outdoors:true,bossDead:false,layoutVersion:1}
}
function gardenNodeWait(p,now=Date.now()){return Math.max(0,(save.home.grounds.nodes[p.id]||0)-now)}
// Each pond has its own shared seven-cast stock. Spend one at cast time,
// and start the full recovery timer ONLY on the last cast.
function gardenPondCharges(p,now=Date.now()){
 if(p.node!=='pond'||gardenNodeWait(p,now)>0)return 0;
 return save.home.grounds.pondCharges[p.id]??HEARTH_POND_CHARGES
}
function spendGardenPondCharge(p,now=Date.now()){
 let count=gardenPondCharges(p,now);if(count<=0)return false;
 if(count===1){delete save.home.grounds.pondCharges[p.id];save.home.grounds.nodes[p.id]=now+NODE_TIMERS.pond}
 else save.home.grounds.pondCharges[p.id]=count-1;
 return true
}
function plotState(p){return save.home.grounds.plots[p.id]||null}
function atHearthGrounds(){return !!scene&&((current==='garden'&&scene.outdoors)||(current==='home'&&scene.homestead))}
function gatherNode(p,now=Date.now()){
 if(!atHearthGrounds()||!scene.props.includes(p)||dist(player,p)>60||!p.node||p.node==='plot'||gardenNodeWait(p,now)>0)return false;
 if(p.node==='pond')return startFishing(p,now);
 // Timers are wall-clock-based and shared across dwarves. Ore/herb nodes
 // recover one charge after 12 hours, including offline time.
 save.home.grounds.nodes[p.id]=now+NODE_TIMERS[p.node];
 let profession=p.node==='ore'?'mining':'herbalism';trainProf(profession);let grade=qualityGrade(profession,player.maxFloor),id=p.node==='herb'?p.ingredient:'ore';
 addMat(id,grade);let msg=matLabel(id,grade);
 if(p.node==='ore'&&Math.random()<.18){let r=qualityGrade('mining',player.maxFloor);addMat('gem',r);msg+=' + '+matLabel('gem',r)}
 if(p.node==='ore'){let stones=rawStoneDrops(Math.random,p.variant,player.maxFloor);if(stones.length)msg+=' + '+stones.join(' + ');let bonus=petMiningBonus();if(bonus)msg+=' + '+bonus}if(p.node==='herb'&&Math.random()<.13){let r=rollMatGrade();addMat('seed',r);msg+=' + '+matLabel('seed',r)}
 burst(p.x,p.y-6,MATERIAL_GRADES[grade][1],12);notify(msg,4);logMaterialBundle(msg);persist();return true
}
function plantPlot(p,grade,now=Date.now()){
 if(!atHearthGrounds()||!scene.props.includes(p)||p.node!=='plot'||dist(player,p)>60||plotState(p)||!Number.isInteger(grade)||grade<0||grade>7||!useMat('seed',grade,1))return false;
 save.home.grounds.plots[p.id]={grade,ready:now+NODE_TIMERS.plot};persist();notify('Barley planted • '+formatWait(NODE_TIMERS.plot));return true
}
function harvestPlot(p,now=Date.now()){
 let plot=plotState(p);if(!atHearthGrounds()||!scene.props.includes(p)||p.node!=='plot'||dist(player,p)>60||!plot||plot.ready>now)return false;
 addMat('grain',plot.grade);trainProf('farming',2);delete save.home.grounds.plots[p.id];persist();notify('Harvested '+matLabel('grain',plot.grade));burst(p.x,p.y-5,MATERIAL_GRADES[plot.grade][1],10);return true
}
function plotPanel(p){
 let plot=plotState(p),html=header(p.name)+'<div class="profession-banner">'+(plot?'<b>'+esc(matLabel('grain',plot.grade))+'</b><small>'+(plot.ready>Date.now()?'Growing · '+formatWait(plot.ready-Date.now()):'Ready to harvest')+'</small>':'<b>Empty tilled plot</b><small>Plant one seed. Harvest one barley ingredient of the same grade after it matures.</small>')+'</div>';
 if(plot){html+='<button id="harvest" class="primary" '+(plot.ready>Date.now()?'disabled':'')+'>Harvest barley</button>'}
 else html+=MATERIAL_GRADES.map((m,i)=>'<div class="item"><div><strong style="color:'+m[1]+'">'+m[0]+' barley seed</strong><small>Owned '+matCount('seed',i)+' · '+formatWait(NODE_TIMERS.plot)+' to grow</small></div><button data-plant="'+i+'" '+(!matCount('seed',i)?'disabled':'')+'>Plant</button></div>').join('');
 openPanel('plot',html);closeButton();if(plot)$('harvest').onclick=()=>{if(harvestPlot(p))closePanel();else plotPanel(p)};
 else document.querySelectorAll('[data-plant]').forEach(b=>b.onclick=()=>{if(plantPlot(p,+b.dataset.plant))closePanel();else plotPanel(p)})
}
function gardenPrompt(p){
 if(p.type==='gardenDoor')return current==='garden'?'Enter Grand Mead Hall':'Enter Hearth grounds';
 if(p.type==='workstation')return save.home.craftsmen.includes(p.craft)?'Use '+CRAFTSMEN.find(c=>c.id===p.craft).job+' station':'Craftsman missing — rescue in dungeon';
 if(p.node==='plot'){let state=plotState(p);return state?(state.ready<=Date.now()?'Harvest barley':'Growing • '+formatWait(state.ready-Date.now())):'Plant barley seeds'}
 let wait=gardenNodeWait(p);return wait?p.name+' • ready in '+formatWait(wait):p.node==='pond'?'Cast line • '+player.bait+' bait • '+gardenPondCharges(p)+' / '+HEARTH_POND_CHARGES+' casts':(p.node==='ore'?'Mine ore & gems':'Gather '+p.name)
}
function travelGrounds(enter){
 if(enter&&current!=='home'||!enter&&current!=='garden')return false;
 resetCombat();buff={};cast=null;hazards=[];shots=[];particles=[];floating=[];current=enter?'garden':'home';scene=enter?designGrounds():buildHome();let p=enter?scene.start:scene.homestead?HEARTH_GROUND_ENTRY:GARDEN_RETURN;
 player.x=p.x;player.y=p.y;player.dir=enter?2:0;pet.x=p.x-20;pet.y=p.y+10;near=null;persist();notify(enter?'The Hearth grounds':'Grand Mead Hall',2);return true
}
// Cached textured pixel tiles maintain a stable, grounded exterior palette.
const groundTileCache=new Map();
function groundsTile(v,style,x,y,s){
 let variant=Math.floor(hash(x,y,681)*12),edge=edgeMask(s,x,y,v);let pathEdge=0;if(v===1&&style===1){for(let [bit,dx,dy] of [[1,0,-1],[2,1,0],[4,0,1],[8,-1,0]])if(s.floorStyle[(y+dy)*s.W+x+dx]!==1)pathEdge|=bit}let key=[v,style,variant,edge,pathEdge].join(':');if(groundTileCache.has(key))return groundTileCache.get(key);
 let d=imageCanvas(32,32),c=d.getContext('2d'),random=(a,b)=>hash(a+variant*31,b+variant*17,83);c.imageSmoothingEnabled=false;
 let base=v===3?'#28676e':v===2?'#243c2a':style===1?'#8b7755':style===2?'#7e8377':style===3?'#6e6f44':style===4?'#73786e':tone('#496641',Math.floor((variant-5)*1.05));
 rect(c,0,0,32,32,base);
 for(let i=0;i<60;i++){let xx=Math.floor(random(i,1)*32),yy=Math.floor(random(i,3)*32),n=random(i,7),col=tone(base,Math.round(n*34-16));rect(c,xx,yy,v===3?4+Math.floor(n*8):1+Math.floor(n*3),1+Math.floor(n*2),col)}
 if(v===1&&style===0){for(let i=0;i<7;i++){let xx=Math.floor(random(i,13)*28)+1,yy=Math.floor(random(i,17)*27)+2;rect(c,xx,yy,1,3,'#304c30');rect(c,xx+1,yy-1,1,2,'#779053');if(random(i,19)>.86){rect(c,xx+2,yy-1,2,2,'#d8bc80')}}}
 if(v===1&&style===1){for(let [bit,xx,yy,w,h] of [[1,0,0,32,3],[2,29,0,3,32],[4,0,29,32,3],[8,0,0,3,32]])if(pathEdge&bit){rect(c,xx,yy,w,h,'#6d7850');for(let i=0;i<6;i++){let a=Math.floor(random(i,42)*w),b=Math.floor(random(i,47)*h);rect(c,xx+a,yy+b,1,1,'#94a268')}}for(let i=0;i<5;i++){let xx=Math.floor(random(i,31)*26)+2,yy=Math.floor(random(i,37)*27);rect(c,xx,yy,3,2,'#655945');rect(c,xx,yy,3,1,'#b39b73')}}
 if(v===1&&style===2){for(let j=0;j<4;j++){let off=j%2?8:0;for(let i=-1;i<3;i++){let xx=i*16+off,yy=j*8;rect(c,xx,yy,15,7,tone(base,Math.round(random(i,j)*20)-10));rect(c,xx,yy,15,1,'#a4a69a')}}}
 if(v===3){for(let [bit,xx,yy,w,h] of [[1,0,0,32,3],[2,29,0,3,32],[4,0,29,32,3],[8,0,0,3,32]])if(edge&bit){rect(c,xx,yy,w,h,'#a5aa77');rect(c,xx,yy,Math.max(1,w-1),Math.max(1,h-1),'#5e9b8e')}}
 if(v===2){for(let i=0;i<8;i++){let xx=(i%4)*9,yy=Math.floor(i/4)*16;rect(c,xx+1,yy+2,7,12,'#314b32');rect(c,xx+1,yy+2,7,2,'#466346')}}
 groundTileCache.set(key,d);return d
}
function shrubArt(c,x,y,variant,ready,kind='sage'){
 shadow(c,x,y,13);const colors=ready?['#253e2c','#3e613b','#598249','#89a858']:['#393f2c','#46503a','#606447','#71734d'];
 for(let i=0;i<9;i++){let a=i*2.39,b=3+(i%3)*3,xx=Math.round(x+Math.cos(a)*b),yy=Math.round(y-8+Math.sin(a)*5);poly(c,[[xx-7,yy+2],[xx-6,yy-4],[xx-2,yy-7],[xx+5,yy-5],[xx+7,yy+1],[xx+3,yy+5],[xx-4,yy+5]],colors[i%3]);rect(c,xx-3,yy-4,5,2,colors[3]);rect(c,xx+1,yy-1,3,1,colors[2])}
 if(ready){let col=kind==='root'?'#d68b4d':kind==='bloom'?'#b4a7e4':'#a9c98b';for(let i=0;i<6;i++){let xx=x-9+(i*7+variant)%19,yy=y-8-(i*3)%10;rect(c,xx-1,yy,4,3,'#293c30');rect(c,xx,yy,2,2,col);rect(c,xx,yy-1,1,1,tone(col,25))}}
}
function treeArt(c,p){
 let x=p.x,y=p.y,v=p.variant||0;ellipse(c,x+5,y+2,20,7,'#263c2d75');rect(c,x-4,y-23,8,23,'#433a2d');rect(c,x-3,y-22,3,20,'#8b6b48');rect(c,x+1,y-18,2,14,'#59472f');
 for(let j=0;j<4;j++){let yy=y-22-j*11,w=25-j*4;poly(c,[[x,yy-24],[x-w,yy+9],[x-w+5,yy+13],[x-7,yy+10],[x,yy+15],[x+7,yy+10],[x+w-4,yy+12],[x+w,yy+7]],['#203d31','#284b37','#31583c','#416747'][j]);poly(c,[[x-1,yy-22],[x-w+5,yy+6],[x-5,yy+3],[x+1,yy-5]],['#3d6043','#4b724b','#5b8154','#70915b'][j]);for(let i=0;i<5;i++){let xx=x-w+6+i*(w*2-12)/5;rect(c,Math.round(xx),yy+4+(i%2)*2,4,2,'#6c9160')}}
}
function rockArt(c,x,y,variant,ore=false,ready=true){
 shadow(c,x,y,16);poly(c,[[x-16,y-3],[x-12,y-16],[x-3,y-22],[x+9,y-18],[x+15,y-7],[x+11,y+2],[x-8,y+3]],'#464d4c');poly(c,[[x-14,y-6],[x-11,y-16],[x-3,y-21],[x+6,y-17],[x+1,y-9],[x-8,y-7]],'#858b80');poly(c,[[x-8,y-6],[x+1,y-9],[x+13,y-7],[x+9,y+1],[x-8,y+2]],'#5d635e');rect(c,x-10,y-15,8,2,'#aeb0a0');rect(c,x-4,y-18,3,2,'#b7bbac');rect(c,x+4,y-15,5,2,'#747c71');rect(c,x+8,y-11,3,4,'#3d4544');
 if(ore&&ready){let col=['#cbb882','#a4c6d5','#89bca6','#c99f84','#a5b2cf'][variant%5];for(let [dx,dy] of [[-8,-12],[3,-9],[7,-13],[-2,-5]]){poly(c,[[x+dx,y+dy-3],[x+dx+3,y+dy],[x+dx+1,y+dy+4],[x+dx-2,y+dy+2]],col);rect(c,x+dx,y+dy-2,1,2,'#e4dfbf')}}
}
function drawGardenDoor(c,p,outside=false){
 let x=p.x,y=p.y,w=outside?48:44,h=outside?60:51;shadow(c,x,y+2,25);rect(c,x-w/2,y-h+5,w,h,'#322b25');rect(c,x-w/2+2,y-h+8,w-4,h-7,'#695b49');
 for(let i=0;i<5;i++){let yy=y-h+9+i*9;rect(c,x-w/2+2,yy,7,8,'#a29a7f');rect(c,x+w/2-9,yy,7,8,'#a29a7f');rect(c,x-w/2+3,yy,5,1,'#c1b79b');rect(c,x+w/2-8,yy,5,1,'#c1b79b')}
 poly(c,[[x-15,y],[x-15,y-h+19],[x-8,y-h+9],[x+8,y-h+9],[x+15,y-h+19],[x+15,y]],'#332b25');for(let i=0;i<6;i++){rect(c,x-14+i*5,y-h+21,4,h-21,i%2?'#8d633e':'#936d46');rect(c,x-13+i*5,y-h+23,1,h-25,'#b18a5c')}
 rect(c,x-15,y-10,30,4,'#393d3c');rect(c,x-15,y-h+24,30,4,'#4d5150');rect(c,x+7,y-21,4,5,'#e4b878');rect(c,x-w/2-2,y-2,w+4,5,'#b2ac93');
 if(outside){poly(c,[[x-w/2-9,y-h+10],[x,y-h-10],[x+w/2+9,y-h+10]],'#493e31');poly(c,[[x-w/2-7,y-h+6],[x,y-h-13],[x+w/2+7,y-h+6]],'#6e5840');for(let i=0;i<5;i++)rect(c,x-19+i*8,y-h+1,7,2,'#9a805a')}
 c.save();c.font='8px system-ui';c.textAlign='center';c.fillStyle=outside?'#eee5c8':'#f2d29d';c.fillText(outside?'MEAD HALL':'GROUNDS',x,y-h-15);c.restore()
}
function drawProfessionStation(c,p){
 let x=p.x,y=p.y,active=save.home.craftsmen.includes(p.craft);shadow(c,x,y,32);rect(c,x-31,y-20,62,22,'#3f2d24');rect(c,x-32,y-33,64,18,'#765437');rect(c,x-31,y-33,62,3,'#bd9560');for(let i=0;i<4;i++){rect(c,x-29+i*15,y-28,14,10,'#91663f');rect(c,x-28+i*15,y-27,12,1,'#ba8955');rect(c,x-28+i*15,y-12,12,9,'#59402f')}
 if(active&&p.craft==='alchemy'){for(let i=0;i<5;i++){let xx=x-24+i*10,yy=y-35-(i%2)*4;rect(c,xx+1,yy-8,4,4,'#bbc8a9');rect(c,xx,yy-4,6,7,['#759957','#aa615c','#6d9da2','#9a84be','#b2a25b'][i]);rect(c,xx+1,yy-2,1,3,'#e2e9bd')}ellipse(c,x+25,y-34,9,5,'#282b2c');ellipse(c,x+25,y-36,7,3,'#61ab78')}
 if(active&&p.craft==='jewel'){for(let i=0;i<5;i++){let xx=x-23+i*10,col=['#b0c8d4','#d18882','#a6a4e5','#70b79d','#d5bc7e'][i];poly(c,[[xx,y-39],[xx+4,y-34],[xx,y-30],[xx-4,y-34]],col);rect(c,xx,y-37,1,2,'#ffedc6')}rect(c,x+20,y-34,8,5,'#a8a7a0');rect(c,x+23,y-41,2,9,'#654b36')}
 c.save();c.font='9px Georgia';c.textAlign='center';c.fillStyle=active?'#e6c996':'#a49883';c.fillText(p.craft==='alchemy'?'ALCHEMY':'JEWELCRAFT',x,y-47);c.restore()
}
function drawGroundProp(c,p){
 let x=p.x,y=p.y,now=Date.now(),ready=!p.node||gardenNodeWait(p,now)===0;
 if(p.type==='gardenDoor'){drawGardenDoor(c,p,true);return}
 if(p.type==='gardenTree'){treeArt(c,p);return}
 if(p.type==='gardenBrush'){shrubArt(c,x,y,p.variant||0,false);return}
 if(p.type==='gardenBench'){shadow(c,x,y,21);rect(c,x-19,y-17,38,4,'#48392c');rect(c,x-18,y-26,36,10,'#705335');rect(c,x-18,y-26,36,2,'#b9915b');rect(c,x-19,y-13,38,9,'#8a633e');rect(c,x-19,y-13,38,2,'#b89763');rect(c,x-15,y-5,5,8,'#4d3a2a');rect(c,x+10,y-5,5,8,'#4d3a2a');return}
 if(p.type==='gardenFacade'){rect(c,x-16,y-34,32,50,'#49413b');for(let j=0;j<5;j++){let yy=y-32+j*9;for(let i=0;i<2;i++){let xx=x-16+i*16;rect(c,xx,yy,15,8,j%2?'#7b7565':'#716f61');rect(c,xx+1,yy,13,1,'#a49a80')}}rect(c,x-16,y-39,32,6,'#413d37');rect(c,x-16,y-40,32,2,'#9c8a6a');if(p.variant===1){rect(c,x-8,y-27,16,21,'#3b372d');rect(c,x-6,y-25,12,17,'#52777a');rect(c,x-1,y-25,2,17,'#ba9b68');rect(c,x-6,y-18,12,2,'#ba9b68')}return}

 if(p.type==='gardenRock'||p.type==='gardenOre'){rockArt(c,x,y,p.variant||0,p.type==='gardenOre',ready)}
 else if(p.type==='gardenHerb'){shrubArt(c,x,y,p.variant||0,ready,p.ingredient)}
 else if(p.type==='gardenPond'){let dir=p.id==='pond-west'?-1:1,tip=y+dir*39,top=Math.min(y,tip)-8;rect(c,x-9,top,18,Math.abs(tip-y)+16,'#493c2c');for(let i=0;i<10;i++){let yy=top+2+i*5;rect(c,x-8,yy,16,4,i%2?'#9a784d':'#ad8858');rect(c,x-8,yy,16,1,'#d0ad73')}for(let xx of [x-10,x+8]){rect(c,xx,top-1,3,Math.abs(tip-y)+20,'#6b5136')}let r=10+Math.sin(clock*2)*3,ry=tip+dir*13;c.strokeStyle=ready?'#c6e5bd':'#5f8278';c.lineWidth=1;c.beginPath();c.ellipse(x,ry,r,3,0,0,Math.PI*2);c.stroke();}
 else if(p.type==='gardenPlot'){let state=plotState(p),mature=state&&state.ready<=now;rect(c,x-42,y-27,84,49,'#493723');rect(c,x-39,y-24,78,43,'#715136');rect(c,x-40,y-26,80,3,'#ad8250');rect(c,x-40,y+19,80,4,'#412e24');for(let j=0;j<4;j++){let yy=y-20+j*10;rect(c,x-36,yy,72,3,'#3f3028');rect(c,x-36,yy+3,72,1,'#99704a');if(state)for(let i=0;i<7;i++){let xx=x-33+i*11;rect(c,xx,yy-(mature?9:3),1,mature?10:5,mature?'#c6ac5d':'#78a35a');rect(c,xx-2,yy-(mature?8:2),5,mature?3:1,mature?'#e0c67b':'#88af60')}}}
 else if(p.type==='gardenFence'){if(p.vertical){rect(c,x-3,y-17,6,35,'#715436');rect(c,x-2,y-16,2,34,'#bc935e')}else{rect(c,x-16,y-10,32,5,'#715436');rect(c,x-16,y-10,32,1,'#c29661');rect(c,x-16,y-2,32,5,'#5b442f');rect(c,x-2,y-17,5,24,'#977043');rect(c,x-2,y-17,5,2,'#cfaa70')}return}
 else if(p.type==='gardenSign'){rect(c,x-2,y-20,4,22,'#5e4630');rect(c,x-19,y-28,38,13,'#6b4e31');rect(c,x-19,y-28,38,2,'#c9a46d');c.save();c.font='7px system-ui';c.textAlign='center';c.fillStyle='#efe0b5';c.fillText(p.text,x,y-19);c.restore();return}
 if(p.node){let state=p.node==='plot'?plotState(p):null,available=p.node==='plot'?!state||state.ready<=now:ready;let col=available?'#e5d4a0':'#9a9d84';let yy=y-(p.node==='plot'?32:p.node==='ore'?30:p.node==='herb'?26:24);rect(c,x-2,yy,5,5,'#27382b');rect(c,x-1,yy+1,3,3,col)}
}
