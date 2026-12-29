"use strict";
/* A purpose-built longhouse. The floor plan and display coordinates are
   stable; only the furnishings collected on expeditions are switched on. */
function designInn(){
 const W=116,H=67,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),props=[],rooms=[],architecture=[],owned=new Set(save.home.decor),slots={};
 const room=(name,wing,x,y,w,h,stone=false)=>{let r={name,wing,x,y,w,h,stone};rooms.push(r);carve(x,y,w,h,stone);return r};
 function carve(x,y,w,h,stone=false){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){map[j*W+i]=1;floorStyle[j*W+i]=stone?1:0}}
 function hor(x1,x2,y,w=3,stone=false){carve(x1,y,x2-x1+1,w,stone)}
 function ver(y1,y2,x,w=3,stone=false){carve(x,y1,w,y2-y1+1,stone)}
 room('Grand Mead Hall','hall',30,19,26,19);
 room('Arrival Vestibule','hall',37,41,12,10,true);
 room('The Ember Taproom','hall',8,19,19,16);
 room('Kitchen & Pantry','hall',8,5,19,11,true);
 room('Provision Cellar','workshop',8,38,19,13,true);
 room('Guest Chamber I','hall',30,5,6,10);
 room('Guest Chamber II','hall',37,5,6,10);
 room('Guest Chamber III','hall',44,5,6,10);
 room('Guest Chamber IV','hall',51,5,6,10);
 room('Hall of Sagas','trophy',60,5,24,11,true);
 room('Hall of Conquests','trophy',89,5,24,16,true);
 room('Vault Relic Gallery','trophy',89,23,24,14,true);
 room('Library of Runes','library',60,19,24,16);
 room('Blacksmith','workshop',60,39,7,12,true);
 room('Leatherworker','workshop',68,39,7,12);
 room('Tailor','workshop',76,39,8,12);
 room('Winter Garden','garden',60,55,24,10,true);
 room('Hearthside Retreat','hall',29,42,6,9);
 room('Relic Vault','trophy',51,42,6,9,true);
 room('Alchemist’s Laboratory','workshop',29,55,13,10,true);
 room('Jewelcrafter’s Workshop','workshop',44,55,13,10,true);
 const pr=FISH_POND_ROOM,pt=FISH_POND_TILES;room('Rune-water Gallery','garden',pr.x,pr.y,pr.w,pr.h,true);
 // Three-tile aisles, connected by actual door openings and passage floors.
 hor(26,30,26);hor(55,60,26);ver(15,19,36);ver(15,19,48);hor(30,56,16,2);for(let x of [32,39,46,53])ver(14,16,x,2);
 ver(15,19,16,3,true);ver(34,38,16,3,true);ver(37,41,41,3,true);
 hor(34,37,45,2);hor(48,51,45,2,true);ver(15,19,70,3,true);
 ver(34,39,70,3,true);hor(60,83,36,2,true);for(let x of [62,70,79])ver(37,39,x,3,true);
 hor(83,89,10,3,true);ver(20,23,98,3,true);
 ver(50,55,70,3,true);hor(26,30,34,2);
 ver(50,53,41,3,true);hor(34,51,53,2,true);ver(54,55,34,3,true);ver(54,55,49,3,true);
 carve(49,38,2,1,true);hor(26,34,53,2,true);
 // Exposed perimeter and room dividers are real solid masonry/timber.
 let base=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!base[y*W+x]&&[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]].some(([a,b])=>base[(y+b)*W+x+a]===1))map[y*W+x]=2;
 for(let y=pt.y;y<pt.y+pt.h;y++)for(let x=pt.x;x<pt.x+pt.w;x++)map[y*W+x]=3;
 // Stone hearth recess, bedroom thresholds, and library reading alcoves.
 for(let y=19;y<=22;y++)for(let x=40;x<=46;x++)floorStyle[y*W+x]=1;
 for(let y=19;y<=21;y++){map[y*W+39]=2;map[y*W+46]=2}
 for(let y=19;y<=23;y++){map[y*W+67]=2;map[y*W+76]=2}
 for(let y=31;y<=34;y++){map[y*W+67]=2;map[y*W+76]=2}
 // The stone kitchen has working counters on one side and a distinct pantry.
 for(let y=5;y<=10;y++)map[y*W+15]=2;
 for(let y=39;y<=50;y++)for(let x=60;x<=66;x++)floorStyle[y*W+x]=1;
 // Slate band around the garden fountain and connected greenhouse entrance.
 for(let y=55;y<=64;y++)for(let x=70;x<=73;x++)floorStyle[y*W+x]=1;
 let ix=0;function add(type,x,y,size=56,fw=0,fd=0,extra={}){let p={id:'inn'+ix++,type,x:x*32,y:y*32,size,fw,fd,variant:0,...extra};props.push(p);return p}
 function slot(type,x,y,size,fw=0,fd=0,extra={}){(slots[type]??=[]).push({x,y,size,fw,fd,...extra})}
 const series=(type,n,fn)=>{for(let i=0;i<n;i++){let s=fn(i);slot(type,...s)}};
 // Permanent structure, not collectible furniture. A fireplace, stone chimney,
 // walls, windows, posts, built-in serving worktops and empty display shelving.
 add('fireplace',43,22.1,156,144,35,{id:'fire'});
 add('stairs',43,48.9,32,0,0,{id:'portal'});
 add('hearthPond',pt.x+pt.w/2,pt.y+pt.h/2,pt.w*32,0,0,{id:'indoor-fish-pond',w:pt.w*32,h:pt.h*32,ground:true});
 for(let x of [pr.x+2,pr.x+pr.w-3])add('window',x,pr.y+.18,44);
 add('gardenDoor',49.5,37.2,44,0,0,{id:'hallGroundsDoor',name:'Hearth grounds'});
 add('workstation',35.5,58.2,66,62,21,{id:'alchemyStation',craft:'alchemy'});
 add('workstation',50.5,58.2,66,62,21,{id:'jewelStation',craft:'jewel'});
 for(let x of [31,40,46,55])add('window',x,55.18,40);
 for(let x of [31.5,40,46.5,55])add('wallShelf',x,56.3,70,0,0,{w:66});
 for(let x of [33,53])add('window',x,19.18,49,0,0);
 for(let x of [11,16,22,25])add('window',x,19.15,42);
 for(let x of [62.5,67,75,81])add('window',x,19.2,42);
 for(let x of [63,69,75,81])add('window',x,55.15,46);
 for(let x of [33,40,47,54])add('window',x,5.15,34);
 for(let x of [12,21])add('window',x,5.15,38);
 for(let x of [63,68,74,81])add('window',x,5.12,40);
 for(let x of [32,39,46,53]){add('threshold',x+1,15.35,64,0,0,{w:64,ground:true})}
 for(let [x,y] of [[28.5,27.5],[57.8,27.5],[42.5,39.7],[37.5,17.5],[49.5,17.5],[17.5,17.4],[17.4,36.5],[71.5,17.5],[71.5,37.8],[71.5,53.2]]){add('threshold',x,y,90,0,0,{w:90,ground:true,vertical:x===28.5||x===57.8});}
 // The empty bar has room for an innkeeper behind it; the stove and casks
 // are recoverable. Kitchen work surfaces run along the back wall.
 add('counterEmpty',13.3,23.2,155,142,28,{w:155,visual:'emptyBar'});add('counterEmpty',11.5,8.1,116,104,25,{w:116});add('counterEmpty',21.5,8.1,116,104,25,{w:116});
 // Fitted ledges provide permanent physical support for future loose items.
 for(let x of [11,15,19,23])add('wallShelf',x,20.35,70,0,0,{w:70});
 for(let x of [32.4,36.3,50.2,54])add('wallShelf',x,21.0,62,0,0,{w:58});
 for(let x of [62,66,70,74,78,82])add('wallShelf',x,6.1,62,0,0,{w:64});
 for(let x of [62,64.5,70,73.2,78.5,81])add('wallShelf',x,20.55,68,0,0,{w:65});
 for(let x of [31.5,38.5,45.5,52.5])add('wallShelf',x,6.6,59,0,0,{w:54});
 for(let x of [62.2,70.2,78.3])add('counterEmpty',x+1,41.3,75,66,18,{w:73});add('wallShelf',63.6,42.55,110,0,0,{w:125});
 // The central hall has a wide ceremonial aisle, table clusters to either
 // side, small intimate seating, and coordinated rugs beneath them.
 const tables=[
 [34.8,25.2,140,126,36,{visual:'feastTable'}],[51.2,25.2,140,126,36,{visual:'feastTable'}],[34.8,32.5,140,126,36,{visual:'feastTable'}],[51.2,32.5,140,126,36,{visual:'feastTable'}],
 [32.9,36.4,68,57,25,{visual:'snug'}],[53.1,36.4,68,57,25,{visual:'snug'}],
 [22.1,24.8,120,108,31,{visual:'feastTable'}],[21.8,31.2,120,108,31,{visual:'feastTable'}],[13,30.0,80,68,22,{visual:'snug'}],
 [17.6,27.3,72,60,23,{visual:'snug'}],
 [31.8,47.1,62,50,22,{visual:'snug'}],[33,11.8,47,38,16,{visual:'snug'}],[40,11.8,47,38,16,{visual:'desk'}],[47,11.8,47,38,16,{visual:'snug'}],[54,11.8,47,38,16,{visual:'desk'}],
 [63.7,29.4,84,70,22,{visual:'desk'}],[80,29.4,84,70,22,{visual:'desk'}],[63.5,47.8,77,63,22,{visual:'forge'}],[71.5,47.8,77,63,22,{visual:'leatherdesk'}],[79.8,47.8,77,63,22,{visual:'tailordesk'}]
 ];tables.forEach(t=>slot('table',...t));
 for(let i of [0,1,2,3,6,7]){let [x,y,w]=tables[i];slot('bench',x,y+1.16,w-9,w-20,16,{visual:'feastBench'});slot('bench',x,y-1.86,w-9,w-20,16,{visual:'feastBench',back:true})}
 for(let [x,y,w] of [[35.6,37.2,70],[47.35,36.85,70],[10.2,33.1,64],[25.1,33.1,64],[39.3,49.6,70],[46.7,49.6,70],[65,62,70],[79,62,70]])slot('bench',x,y,w,w-13,14,{visual:'cushionBench'});
 const rugs=[[34.8,25.0,165,128],[51.2,25.0,165,128],[34.8,32.3,165,128],[51.2,32.3,165,128],[43,28.0,104,220],[43,37.0,102,50],[22.1,24.7,144,118],[21.8,31.0,144,118],[13,30,106,105],[17.6,27.2,95,79],[43,44.5,105,93],[31.8,47.3,110,102],[33,10.8,125,106],[40,10.8,125,106],[47,10.8,125,106],[54,10.8,125,106],[63.7,29,131,92],[80,29,131,92],[72,24.0,85,105],[54,47.0,95,96]];
 rugs.forEach(([x,y,w,h])=>slot('rug',x,y,w,0,0,{w,h,ground:true}));
 // Drinking horns sit on built-in shelves, never floating where a table
 // hasn't yet been discovered.
 for(let i=0;i<20;i++){let x=[11,15,19,23,32.4,36.3,50.2,54][i%8],col=Math.floor(i/8);slot('horn',x+(col-1)*.58,i%8<4?20.14:20.82,24,0,0,{scale:.72})}
 // Saga gallery: five double-sided display banks, north and south
 // banners, flanking shields, and statues in a perimeter colonnade.
 series('rack',20,i=>{let x=[61.5,63.2,64.9,69.1,70.8,72.5,76.9,78.6,80.3,82][i%10];return [x,i<10?7.4:11.9,50,43,14]});
 series('banner',20,i=>{let special=[[36.5,20.05],[49.5,20.05],[10.0,19.6],[26.0,19.6],[40.0,42.0],[48.0,42.0]];if(i<6)return [...special[i],42,0,0,{wallMounted:true}];let j=i-6;return [61.4+(j%7)*3.45,j<7?5.8:10.45,35,j<7?0:22,j<7?0:8,{wallMounted:j<7}]});
 series('shield',20,i=>{let special=[[34.8,20.1],[51.2,20.1],[10.1,20.5],[25.3,20.5]];if(i<4)return [...special[i],27,0,0,{wallMounted:true}];let j=i-4;return [62+(j%8)*2.85,j<8?6.9:11.4,27,0,0,{wallMounted:true}]});
 series('statue',20,i=>{let a=[[31.0,22.5],[55.0,22.5],[38.15,42.5],[47.8,42.5],[90.4,7.5],[111.6,7.5]];if(i<6)return [...a[i],35,24,17];let j=i-6;return [61.5+(j%7)*3.4,j<7?9.05:14.5,32,22,15]});
 // Bookcases and cabinetry are lined against wall faces and placed in
 // double reading stacks, leaving a broad reading aisle through the center.
 series('shelf',20,i=>{let a=[[61.6,21.6],[63.25,21.6],[64.9,21.6],[78.4,21.6],[80.05,21.6],[81.7,21.6],[61.6,33.7],[63.25,33.7],[64.9,33.7],[78.4,33.7],[80.05,33.7],[81.7,33.7],[69.1,23.4],[70.75,23.4],[72.4,23.4],[34.5,13.8],[41.5,13.8],[48.5,13.8],[55.5,13.8],[33.8,43.9]][i];return [...a,48,42,15,{visual:i%3===0?'shelfAlt':'shelf'}]});
 series('cabinet',20,i=>i<6?[[61.5,24.7],[63.3,24.7],[65.1,24.7],[78.4,24.7],[80.2,24.7],[82,24.7]][i].concat([47,40,14]):i<12?[9.3+(i-6)*2.8,14.5,48,40,14,{visual:'pantry'}]:[9.7+(i-12)*2.17,40.1,48,40,13,{visual:'pantry'}]);
 series('book',20,i=>{let x=[62,64.5,70,73.2,78.5,81][i%6],col=Math.floor(i/6);return [x+(col-1.5)*.47,20.47,20,0,0,{visual:'bookDetail'}]});
 series('lamp',20,i=>i<8?[61.3+i*3,22.5,26,0,0,{scale:.8,wallMounted:i===2||i===5}]:i<12?[31.5+(i-8)*7,6.45,26,0,0,{scale:.8}]:[62.5+(i-12)*2.8,34.6,26,0,0,{scale:.8,wallMounted:i===17}]);
 // Provision chests arranged in banks, not in the smith's work aisle.
 series('chest',20,i=>i<14?[9.7+(i%7)*2.45,i<7?43.3:49.1,50,44,15]:[61.5+(i-14)*3.95,50.1,42,36,14]);
 // Working anvils and miniatures on the fitted workshop display shelves.
 for(let i=0;i<2;i++)slot('anvil',62.4+i*2.3,44.8,49,43,20);
 for(let i=2;i<20;i++){let g=Math.floor((i-2)/9),j=(i-2)%9;slot('anvil',61.3+j*.52,g?42.32:40.65,15,0,0)}
 // Garden beds are arranged around a central stone path and the rear wall.
 series('plant',20,i=>{let a=[[61.5,57.1],[64,57.1],[66.5,57.1],[69,57.1],[75,57.1],[77.5,57.1],[80,57.1],[82.5,57.1],[61.5,63.9],[64,63.9],[68,63.9],[76,63.9],[80,63.9],[82.5,63.9],[62,60.5],[67,60.5],[77,60.5],[82,60.5],[68.5,58.9],[75.5,58.9]][i];return [...a,57,47,17,{visual:i%3===0?'ivyPlanter':'plant'}]});
 // New practical objects: beds, small seating, curtains, working hearths,
 // barrel racks, meals, trophies and reading stations.
 series('bed',8,i=>[31.55+Math.floor(i/2)*7+(i%2)*2.7,8.45,58,47,68]);
 series('chair',12,i=>{let a=[[31.6,12.8],[38.6,12.8],[45.6,12.8],[52.6,12.8],[39.95,24.2],[46.05,24.2],[39.95,25.55],[46.05,25.55],[11.6,24.15],[13.5,24.15],[63.7,30.55],[80,30.55]][i];return [...a,29,21,15,{visual:'armchair'}]});
 series('cask',5,i=>[[10.3,21.7],[15.8,21.7],[10.8,46],[15.6,46],[22.4,46]][i].concat([53,47,17]));
 series('curtain',8,i=>i<4?[33+i*7,5.25,36,0,0,{w:46}]:[62.5+(i-4)*6,19.22,36,0,0,{w:48}]);
 series('stove',2,i=>[i?24:19,10.0,72,62,23]);
 series('bar',3,i=>[[11.8,26.2],[24.9,11.0],[17.1,11.0]][i].concat([79,70,18,{visual:i===0?'bar':'prep'}]));
 series('food',8,i=>i<4?[10.4+i*.73,7.0,22,0,0]:[20.4+(i-4)*.73,7.0,22,0,0]);
 series('trophyHead',8,i=>i===0?[13.0,19.75,40,0,0]:i===1?[22.0,19.75,40,0,0]:[62.4+(i-2)*3.8,5.58,34,0,0,{scale:.84}]);
 series('lantern',8,i=>i<4?[32.2+i*7,14.2,25,0,0]:[61.5+(i-4)*6.7,37.2,25,0,0]);
 series('lectern',5,i=>[[62,27.1],[69,27.1],[74,27.1],[81.5,27.1],[54,46.0]][i].concat([42,34,14]));
 series('bedside',4,i=>[32.90+i*7,7.85,30,24,17]);
 slot('fountain',72,61.1,92,76,39);
 // Decor styles preserve the old discovery identities. Every discovery has
 // one stable, context-appropriate slot, with no need to regenerate saves.
 for(const d of DECORS){if(!owned.has(d.id))continue;let a=slots[d.type]?.[d.variant];if(!a)continue;let {x,y,size,fw,fd,...extra}=a;add(d.type,x,y,size,fw,fd,{...extra,id:'f'+d.id,variant:d.variant,decor:d.id,homeDecor:true})}
 // Rescued craftspeople occupy accessible spaces at their own workstations.
 for(let i=0;i<CRAFTSMEN.length;i++){let a=CRAFTSMEN[i];if(a.id==='architect')continue;if(save.home.craftsmen.includes(a.id)){if(i<3){add('craftsman',64.8+i*8,43.3,40,0,0,{id:'npc'+a.id,craft:a.id,homeNPC:true});let d=DECORS.find(q=>q.type==='table'&&q.variant===17+i);if(d&&!owned.has(d.id)){let a=slots.table[17+i],{x,y,size,fw,fd,...ex}=a;add('table',x,y,size,fw,fd,ex)}}else add('craftsman',i===3?37.2:52.2,59.5,40,0,0,{id:'npc'+a.id,craft:a.id,homeNPC:true})}}
 // Rescue unlocks working equipment as well as the station. These are
 // functional fixtures, not free rolls in the collectible furnishing system.
 if(save.home.craftsmen.includes('alchemy')){
  add('shelf',31.2,58.0,55,47,17,{visual:'shelfAlt'});add('cabinet',40.1,58.0,51,43,17,{visual:'pantry'});
  add('rug',35.4,62.4,107,0,0,{w:111,h:79,ground:true,variant:4});
  add('table',35.4,62.5,85,71,22,{visual:'desk'});add('chair',35.4,63.65,29,22,14,{visual:'armchair'});
  add('plant',31.1,63.4,54,41,15,{visual:'ivyPlanter'});add('stove',40.0,63.3,58,46,22);
 }
 if(save.home.craftsmen.includes('jewel')){
  add('cabinet',46.1,58.0,51,43,16,{visual:'pantry'});add('shelf',55.0,58.0,52,45,16,{visual:'shelfAlt'});
  add('rug',50.5,62.4,112,0,0,{w:113,h:79,ground:true,variant:8});
  add('table',50.5,62.5,85,71,22,{visual:'desk'});add('chair',50.5,63.65,29,22,14,{visual:'armchair'});
  add('chest',46.1,63.2,49,42,16,{homeDecor:true});add('anvil',55.0,63.0,47,39,19);
 }
 addConquestDisplays(add);addHiddenRelic(add);
 for(let r of rooms){let xx=r.x+r.w/2;for(let [x,y] of [[r.x+.62,r.y+.8],[r.x+r.w-.62,r.y+.8]])add('torch',x,y,26,0,0);if(r.w>=14){for(let x of [r.x+4,r.x+r.w-4])add('torch',x,r.y+r.h-1.0,26,0,0)}}
 return enhanceValhalla({W,H,map,floorStyle,props,rooms,architecture,enemies:[],loot:[],biome:0,start:{x:43*32,y:45.5*32},floor:0,seen:new Set(),home:true,bossDead:false,layoutVersion:4,slots});
}
