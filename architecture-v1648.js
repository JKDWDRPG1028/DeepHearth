"use strict";
// Upgrade stale architecture markup before the game binds its action handlers.
function ensureArchitectHUD(){
 const old=document.getElementById('architectDock');
 if(old){
  if(!document.getElementById('architectToolbelt'))old.outerHTML="<aside id=\"architectToolbelt\" aria-label=\"Architecture controls\" hidden><button id=\"archCycle\" class=\"action\" aria-label=\"Next furnishing\" title=\"Next furnishing\" hidden><span aria-hidden=\"true\">\u21c4</span><small>Next</small></button><button id=\"archRotate\" class=\"action\" aria-label=\"Rotate furnishing\" title=\"Rotate furnishing\" hidden><span aria-hidden=\"true\">\u21bb</span><small>Rotate</small></button><button id=\"archSurface\" class=\"action\" aria-label=\"Place on floor\" title=\"Place on floor\" hidden><span aria-hidden=\"true\">\u25a4</span><small id=\"archSurfaceLabel\">Floor</small></button><button id=\"archCancel\" class=\"action\" aria-label=\"Cancel move\" title=\"Cancel move\" hidden><span aria-hidden=\"true\">\u00d7</span><small>Cancel</small></button><button id=\"archDone\" class=\"action\" aria-label=\"Exit architecture mode\" title=\"Exit architecture mode\"><span aria-hidden=\"true\">\u2713</span><small>Done</small></button></aside>";
  else old.remove();
 }
 const map=document.getElementById('mapwrap');
 if(map&&!document.getElementById('architectInfo'))map.insertAdjacentHTML('beforeend',"<div id=\"architectInfo\" hidden><strong id=\"architectStatus\"></strong><small id=\"architectHint\"></small></div>");
}
ensureArchitectHUD();

// All identifiers append to the original catalogue; existing discoveries keep their IDs.
const ARCHITECT={id:'architect',name:'Eirik Stonewright',job:'Architect',desc:'Reshape the Hearth with earned furnishings.'};
CRAFTSMEN.push(ARCHITECT);
// Architecture is a permanent starting service, not a rescue reward.
function residentArchitect(s){
 if(!s.home.craftsmen.includes('architect'))s.home.craftsmen.push('architect');
 if(s.home.archPlacements)delete s.home.archPlacements.npcarchitect;
 return s
}
const ARCH_ORIGINAL_COUNT=DECORS.length,ARCH_RATE=.03;
const ARCH_COLLECTIONS=['Stone & Mountain','The Nine Winds','Runes & Riddles','The Deep Wilds','The World Tree','Kings & Clans','The Silent Sea','Fire & Forge','The Night Sky','Herbs & Healing','Beasts & Spirits','Songs & Sagas'];
const ARCH_CHAPTERS=['First Light','Ancient Roads','Forgotten Names','The Wanderer','Hidden Doors','Winter’s Oath','The Last Watch','Embers of Dawn','The Broken Crown','Voices Below','The Waking Stone','The Long Night','Letters from Afar','A Seafarer’s Tale','The Silver Key','The Lost Sanctuary','Echoes of Spring','The Golden Thorn','The Forgotten Pact','The Final Chronicle'];
const ARCH_COLORS=['#9e5546','#3e7782','#67538c','#879c5f','#ba914c','#7a503e','#487a63','#b3a17d'];
const ARCH_SHELVES=[],ARCH_BOOKS=[],ARCH_ORNAMENTS=[];
function archAdd(d){d.id=DECORS.length;DECORS.push(d);return d}
for(let i=0;i<12;i++){
 ARCH_SHELVES.push(archAdd({name:ARCH_COLLECTIONS[i]+' Bookshelf',type:'archShelf',wing:'library',archKind:'shelf',collection:i,variant:i,rarity:3}));
 for(let b=0;b<20;b++)ARCH_BOOKS.push(archAdd({name:ARCH_COLLECTIONS[i]+' — '+ARCH_CHAPTERS[b],type:'archVolume',wing:'library',archKind:'volume',collection:i,book:b,variant:b,rarity:b===19?5:b>=15?3:1}));
}
const ARCH_TYPES=[['dagger','ornamental dagger'],['sword','display sword'],['axe','ceremonial axe'],['shield','ornamental shield'],['helm','display helmet'],['boots','ornamental boots'],['gloves','decorative gauntlets'],['pot','flower pot'],['stein','tankard'],['mug','mug'],['bottle','mead bottle'],['candle','candle'],['plate','engraved plate'],['table','empty table'],['chair','chair'],['stool','stool']];
for(let t=0;t<ARCH_TYPES.length;t++)for(let v=0;v<8;v++){
 let [shape,name]=ARCH_TYPES[t],style=['Oakbound','Ironmark','Copperleaf','Frostvale','Embercrest','Silverthorn','Runeweave','Kingsgold'][v];
 ARCH_ORNAMENTS.push(archAdd({name:style+' '+name,type:'archOrnament',wing:'hall',archKind:'ornament',shape,variant:v,rarity:v===7?5:v>=5?3:1}));
}
function validArchitectSave(s){
 let a=s.home?.archPlacements;if(a==null)return true;
 return typeof a==='object'&&!Array.isArray(a)&&Object.entries(a).every(([k,v])=>/^[\w:.-]{1,100}$/.test(k)&&v&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.x>=32&&v.x<=(v.zone==='cellar'?(CELLAR_W-1)*32:4416)&&v.y>=32&&v.y<=(v.zone==='cellar'?(CELLAR_H-1)*32:3263)&&(v.zone==null||v.zone==='home'||v.zone==='cellar')&&Number.isInteger(v.turn)&&v.turn>=0&&v.turn<4&&(v.scale==null||Number.isFinite(v.scale)&&v.scale>=.25&&v.scale<=2.5)&&(!v.surface||typeof v.surface==='object'&&typeof v.surface.key==='string'&&Number.isInteger(v.surface.slot)&&v.surface.slot>=0&&v.surface.slot<24))
}
function addArchitectFinds(s,packed){
 if(packed||s.home||s.secretKind)return;
 let owned=new Set(save.home.decor),seen=dungeonReachable(s),positions=[];
 for(let k of seen){let x=k%s.W,y=Math.floor(k/s.W),p={x:x*32+16,y:y*32+16};if(dist(p,s.start)>125&&s.rooms.some((r,i)=>i>0&&r!==s.rooms[s.rooms.length-1]&&x>r.x&&x<r.x+r.w-1&&y>r.y&&y<r.y+r.h-1)&&s.props.every(q=>q.used||dist(p,q)>40)&&s.enemies.every(e=>e.dead||dist(e,p)>35)&&s.architecture.every(q=>dist(q,p)>26))positions.push(p)}
 let rand=rng(s.seed^0x475d2a31),n=0;
 function place(props){if(!positions.length)return;let p=positions[Math.floor(rand()*positions.length)];positions=positions.filter(q=>dist(p,q)>48);s.props.push({...p,...props,id:'arch-find-'+n++,used:false})}
 function find(list,rate){if(rand()>=rate)return;let candidates=list.filter(d=>!owned.has(d.id));if(!candidates.length)return;let weight=d=>d.rarity>=5?.23:d.rarity>=3?.62:1,total=candidates.reduce((n,d)=>n+weight(d),0),roll=rand()*total,d=candidates.find(q=>(roll-=weight(q))<=0)||candidates[candidates.length-1];owned.add(d.id);place({type:'decor',decor:d.id})}
 // Furnishing discovery remains independent of the resident architect.
 find(ARCH_SHELVES,.10);find(ARCH_BOOKS,.65);find(ARCH_BOOKS,.12);find(ARCH_ORNAMENTS,.85);find(ARCH_ORNAMENTS,.20);
}
const ARCH_LEGACY_MOVABLE=new Set(['table','chair','stool','bench','bed','bedside','shelf','cabinet','chest','statue','anvil','plant','book','lamp','lantern','rug','barrel','stove','forge','fireplace','crate','vase','weaponRack','rack','horn','shield','banner','gardenOre','gardenHerb','gardenBench','workstation','bankChest','archShelf','archStack','archOrnament','archDisplay','constructionPiece']);
// Freestanding objects are real props; only the underlying terrain and structural
// map elements are immutable. Keep the existing furnishing IDs for old saves.
const ARCH_EXTRA_MOVABLE=new Set(['homesteadTree','homesteadFern','homesteadFlowers','homesteadStone','homesteadBankPlant','gardenTree','gardenBrush','gardenRock','gardenPlot','gardenFence','gardenSign','runehavenSign','runehavenLamp','runehavenStall','runehavenWorkshop','runehavenPillar','torch','wallLamp','wallShelf','counterEmpty','cask','curtain','bar','food','trophyHead','lectern','fountain','conquestDisplay','conquestLedger','hiddenRelic','vendor','trainer','sagaNPC','guildVendor','craftsman','runehavenResident','desk','armchair','pantry','emptyBar','snug','tapestry','post','pillar','pot','brazier']);
const ARCH_MOVABLE=new Set([...ARCH_LEGACY_MOVABLE,...ARCH_EXTRA_MOVABLE]);
const ARCH_FREE_STANDING_FIXED=new Set(['runehavenSign','runehavenLamp','runehavenStall','runehavenWorkshop','runehavenPillar','torch']);
function architectPerson(p){return !!p&&(['vendor','trainer','sagaNPC','guildVendor','runehavenResident'].includes(p.type)||p.type==='craftsman'&&p.homeNPC)}
function archService(p){return architectPerson(p)&&p.type!=='runehavenResident'||p.node||['bankChest','workstation','stairs','arenaDoor','palacePortal','conquestLedger','conquestDisplay','hiddenRelic','rowDock','hearthPond'].includes(p.type)}
function archCanRotate(p){return !!p&&!architectPerson(p)&&!['gardenSign','runehavenSign','runehavenLamp','torch','wallLamp'].includes(p.type)}
// Footprint used for selecting/placing, independent of the actual movement collider.
// Non-solid flowers, townsfolk and existing crop beds remain non-solid in play.
function archPrepareExtra(p){
 if(!ARCH_EXTRA_MOVABLE.has(p.type))return;
 if(ARCH_FREE_STANDING_FIXED.has(p.type))p.archFixed=false;
 let w=p.fw||0,d=p.fd||0;
 if(architectPerson(p)){w=22;d=16}
 else if(p.type==='homesteadTree'||p.type==='gardenTree'){w=Math.max(24,(p.radius||25)*.84);d=Math.max(15,(p.radius||25)*.48)}
 else if(p.type==='homesteadStone'||p.type==='gardenRock'){w=Math.max(12,(p.radius||9)*1.5);d=Math.max(9,(p.radius||9)*.9)}
 else if(['homesteadFern','homesteadFlowers','homesteadBankPlant','gardenBrush'].includes(p.type)){w=(p.size||16)*1.02;d=Math.max(9,w*.58)}
 else if(p.type==='gardenPlot'){w=84;d=50;p.archCentered=true}
 else if(p.type==='gardenSign'||p.type==='runehavenSign'){w=16;d=10}
 else if(['torch','wallLamp','runehavenLamp'].includes(p.type)){w=16;d=11}
 else if(p.type==='wallShelf'){w=p.w||p.size||60;d=10}
 else if(p.type==='food'){w=30;d=14;p.archSmall=true}
 if(!w||!d){w=Math.min(70,p.size||22);d=Math.max(10,w*.45)}
 p.archFootW=w;p.archFootD=d;
}
// Furniture only: leave the architecture, carpets, water, resource nodes and workstations alone.
const HEARTH_FURNITURE_SCALE=.75;
const HEARTH_COMPACT_FURNITURE=new Set(['table','bench','chair','stool','bed','bedside','shelf','cabinet','chest','barrel','crate','gardenBench','archShelf','archStack','archDisplay','counterEmpty']);
function compactHearthFurniture(p){
 if(p.archFixed||p.homeNPC||p.ground||p.furnitureScale)return;
 if(!HEARTH_COMPACT_FURNITURE.has(p.type)&&!(p.type==='archOrnament'&&['table','chair','stool'].includes(p.shape)))return;
 p.furnitureScale=HEARTH_FURNITURE_SCALE;p.furnitureW=p.fw||0;p.furnitureD=p.fd||0;
 p.fw=p.furnitureW*p.furnitureScale;p.fd=p.furnitureD*p.furnitureScale;
}
function architectKey(p){if(p.cellarStack||p.cellarInstance)return p.archKey;return p.decor!=null?'f'+p.decor:p.archKind==='stack'?'stack-'+p.collection:p.archKey||(ARCH_EXTRA_MOVABLE.has(p.type)&&p.id?p.id:null)||(['gardenOre','gardenHerb','gardenBench','workstation','bankChest'].includes(p.type)?p.id:'base:'+p.type+':'+Math.round(p.x*10)+':'+Math.round(p.y*10))}
function architectMovable(p){return stockAvailable(p)&&!p.used&&!p.hidden&&(!p.archFixed||ARCH_FREE_STANDING_FIXED.has(p.type))&&ARCH_MOVABLE.has(p.type)&&(p.type!=='craftsman'||p.homeNPC)}
function architectName(p){let names={homesteadTree:'Tree',homesteadFern:'Fern / bush',homesteadFlowers:'Wildflowers',homesteadStone:'Rock',homesteadBankPlant:'Bank plant',gardenBrush:'Bush',gardenRock:'Rock',runehavenLamp:'Street lamp',runehavenStall:'Market stall',runehavenWorkshop:p.style==='rack'?'Workshop rack':'Workshop bench',runehavenPillar:'Freestanding pillar',vendor:'Trader',trainer:'Class trainer',sagaNPC:'Saga keeper',gardenSign:p.text+' sign',runehavenSign:p.text+' sign',counterEmpty:'Counter',conquestLedger:'Conquest ledger',conquestDisplay:'Trophy display',hiddenRelic:'Covenant stone'};return p.name||DECORS[p.decor]?.name||(p.type==='craftsman'?CRAFTSMEN.find(c=>c.id===p.craft)?.name:null)||names[p.type]||p.type.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase())}
function archCanScale(p){return !!p&&!p.cellarStack&&!p.archFixed&&!p.node&&!p.homeNPC&&!architectPerson(p)&&!archService(p)}
function archScaleBounds(p){return p.bridgeModule?[50,200]:[25,250]}
function archScaleValue(p){let n=p?.archScale;return Number.isFinite(n)&&n>0?n:1}
function archNormalizeScale(n,p){if(!archCanScale(p))return 1;let [lo,hi]=archScaleBounds(p);return Math.round(clamp(Number.isFinite(n)?n:1,lo/100,hi/100)*20)/20}
function archDims(p,turn=p.archTurn||0){let w=p.archFootW??p.archW??p.fw??0,d=p.archFootD??p.archD??p.fd??0;if(p.ground){w=p.w||p.size||40;d=p.h||p.size||40}if(!w||!d){w=p.archSmall?12:Math.min(38,p.size||20);d=p.archSmall?10:Math.max(12,w*.40)}let scale=archScaleValue(p);return turn%2?[d*scale,w*scale]:[w*scale,d*scale]}
function archRect(p,x=p.x,y=p.y,turn=p.archTurn||0){let [w,d]=archDims(p,turn);return {l:x-w/2,r:x+w/2,t:p.ground||p.archCentered?y-d/2:y-d,b:p.ground||p.archCentered?y+d/2:y}}
function archOverlap(a,b,pad=0){return a.l<b.r+pad&&a.r>b.l-pad&&a.t<b.b+pad&&a.b>b.t-pad}
function archSet(p,x,y,turn){p.x=x;p.y=y;p.archTurn=turn;let w=p.archW??p.fw??0,d=p.archD??p.fd??0;p.archW=w;p.archD=d;if(w&&d){p.fw=turn%2?d:w;p.fd=turn%2?w:d}}
function archSurface(p){return ['table','archDisplay'].includes(p.type)||p.type==='archOrnament'&&p.shape==='table'}
function archSlots(p){let sf=(p.furnitureScale||1)*archScaleValue(p),w=p.furnitureW||p.archW||p.fw||64,cols=Math.max(1,Math.min(6,Math.floor(w/15))),out=[];for(let row=0;row<(w>=64?2:1);row++)for(let i=0;i<cols;i++)out.push({dx:(i-(cols-1)/2)*14*sf,dy:(row*8-5)*sf});return out}
function archRotateXY(x,y,t){return t===1?[-y,x]:t===2?[-x,-y]:t===3?[y,-x]:[x,y]}
function archResolveSurfaces(s){
 let map=new Map(s.props.filter(archSurface).map(p=>[architectKey(p),p]));
 for(let p of s.props.filter(p=>p.archSurface)){let a=map.get(p.archSurface.key),slot=a&&archSlots(a)[p.archSurface.slot];if(!a||!slot){delete p.archSurface;delete p.archDrawY;delete p.archSortY;continue}let [dx,dy]=archRotateXY(slot.dx,slot.dy,a.archTurn||0);p.x=a.x+dx;p.y=a.y-(a.fd||20)*archScaleValue(a)/2+dy;p.archDrawY=p.y-14*(a.furnitureScale||1)*archScaleValue(a);p.archSortY=a.y+.1+p.archSurface.slot*.01}
}
function archIsSmall(d){return d.archKind==='ornament'&&!['table','chair','stool'].includes(d.shape)}
function archDecorProp(d,x,y){let small=archIsSmall(d),dims=d.archKind==='shelf'?[48,18]:d.archKind==='volume'?[12,8]:d.shape==='table'?[62,29]:d.shape==='chair'?[21,15]:d.shape==='stool'?[16,12]:[0,0];return {id:'f'+d.id,decor:d.id,name:d.name,type:d.type,archKind:d.archKind,collection:d.collection,shape:d.shape,variant:d.variant,x,y,fw:dims[0],fd:dims[1],archSmall:small,homeDecor:true}}
function buildArchitectHearth(s){
 let owned=new Set(save.home.decor),placements=save.home.archPlacements||{},props=s.props,baseCount=props.length;
 for(let [i,[x,y]] of [[15,80.8],[33,80.8],[15,92.3],[33,92.3],[36,80.8],[58.7,80.8],[36,92.3],[58.7,92.3],[15,94.7],[36,94.7],[58.7,94.7]].entries())props.push({id:'collection-lamp-'+i,type:'torch',x:x*32,y:y*32,size:24,fw:0,fd:0,archFixed:true});
 residentArchitect(save);props.push({id:'npcarchitect',type:'craftsman',craft:'architect',name:ARCHITECT.name,homeNPC:true,archFixed:true,x:s.start.x+83,y:s.start.y+13,fw:0,fd:0});
 // Twelve independently earned cases, with a temporary pile in each empty bay.
 for(let i=0;i<12;i++){let d=ARCH_SHELVES[i],x=(17.2+(i%6)*2.8)*32,y=(82.2+Math.floor(i/6)*5.6)*32,books=ARCH_BOOKS.filter(b=>b.collection===i&&owned.has(b.id)).map(b=>b.book);
  if(owned.has(d.id))props.push({...archDecorProp(d,x,y),books});else if(books.length)props.push({id:'stack-'+i,type:'archStack',archKind:'stack',collection:i,name:ARCH_COLLECTIONS[i]+' book stacks',x,y,fw:30,fd:15,books,homeDecor:true})}
 // Museum display stands only appear when the collection they hold is found.
 for(let t=0;t<13;t++){
  let group=ARCH_ORNAMENTS.slice(t*8,t*8+8),got=group.filter(d=>owned.has(d.id));if(!got.length)continue;
  let x=(37.7+(t%4)*5.5)*32,y=(82.35+Math.floor(t/4)*2.95)*32,key='display-'+t,stand={id:key,archKey:key,type:'archDisplay',archKind:'display',x,y,fw:118,fd:32,homeDecor:true};
  props.push(stand);for(let d of got){let p=archDecorProp(d,x,y);p.archSurface={key,slot:d.variant};props.push(p)}
 }
 for(let t=13;t<16;t++)for(let v=0;v<8;v++){let d=ARCH_ORNAMENTS[t*8+v];if(owned.has(d.id))props.push(archDecorProp(d,(15.8+v*5.1)*32,(95.5+(t-13)*1.8)*32))}
 // Stable keys use original coordinates; moving a functional node never changes its resource ID.
 if(s.runehaven){runehavenCollections(s,props.slice(baseCount));legacyHearthProps(s)}for(let p of props)compactHearthFurniture(p);if(s.runehaven){rhSafeFixtures(s);addRunehavenResidents(s)}for(let p of props)archPrepareExtra(p);appendCellarSupplies(s);
 for(let p of props)if(!p.cellarStack&&(architectMovable(p)||archSurface(p))){p.archKey=architectKey(p);p.archW=p.fw||0;p.archD=p.fd||0;if(['horn','book'].includes(p.type)&&p.fw<22)p.archSmall=true}
 // Apply custom positions as saved, even when decorations overlap, cross a road, or sit against a wall.
 // Invalid coordinates or missing tabletop attachments still recover safely.
 s.archPlacementRecoveries=[];
 for(let p of props)p.archZone=p.cellarDefault?'cellar':'home';
 let byKey=new Map(props.filter(p=>p.archKey).map(p=>[p.archKey,p]));
 for(let p of props.filter(p=>!p.cellarStack&&architectMovable(p)&&placements[p.archKey])){
  let a=placements[p.archKey],original={...p},zone=a.zone||'home';if(!archCanRotate(p)&&ARCH_EXTRA_MOVABLE.has(p.type))a={...a,turn:0};
  if(zone==='cellar'&&(archService(p)||architectPerson(p))){s.archPlacementRecoveries.push(architectName(p));continue}
  if(a.surface&&p.archSmall){let target=byKey.get(a.surface.key);if(!target||!archSurface(target)||!archSlots(target)[a.surface.slot]){s.archPlacementRecoveries.push(architectName(p));continue}p.archSurface=a.surface}else delete p.archSurface;
  if(!archValid(zone==='cellar'?CELLAR_BOUNDS:s,p,a.x,a.y,a.turn)){Object.assign(p,original);s.archPlacementRecoveries.push(architectName(p));continue}
  p.archScale=archNormalizeScale(a.scale,p);archSet(p,a.x,a.y,a.turn);p.archZone=zone;p.archPlaced=true;
 }
 // Tabletop children travel with their parent, including across the stairs.
 for(let p of props)if(p.archSurface){let target=byKey.get(p.archSurface.key);if(target)p.archZone=target.archZone}
 archResolveSurfaces(s);s.cellarStored=props.filter(p=>p.archZone==='cellar');s.props=props.filter(p=>p.archZone!=='cellar');return s
}

// Decorative placement is intentionally permissive. The finite map limits are
// also the save format limits. Terrain collision is a separate system.
function archLimits(s){return {l:32,t:32,r:Math.min(4416,s.W*32-32),b:Math.min(3263,s.H*32-32)}}
function archValid(s,p,x,y,turn,opts={}){
 let a=archLimits(s);return Number.isFinite(x)&&Number.isFinite(y)&&x>=a.l&&x<=a.r&&y>=a.t&&y<=a.b&&Number.isInteger(turn)&&turn>=0&&turn<4
}
function archClamp(s,x,y){let a=archLimits(s);return {x:clamp(x,a.l,a.r),y:clamp(y,a.t,a.b)}}
// Decorations can be placed anywhere. Functional objects snap to an open
// terrain anchor so that NPCs, storage and harvest nodes remain usable.
function archServiceAnchor(s,p,x,y){
 if(!archService(p)&&!architectPerson(p))return {x,y};
 const can=(a,b)=>archValid(s,p,a,b,0)&&homesteadTerrainPass(s,a,b,8)&&!s.props.some(q=>q!==p&&!q.used&&!q.hidden&&(archService(q)||architectPerson(q))&&Math.hypot(q.x-a,q.y-b)<24);
 if(can(x,y))return {x,y};
 let best=null,score=Infinity;
 for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){let a=x+i*8,b=y+j*8,d=i*i+j*j;if(d<score&&can(a,b)){best={x:a,y:b};score=d}}
 if(best)return best;
 let here=archClamp(s,player.x,player.y);if(can(here.x,here.y))return here;
 // Dense service clusters are unusual. Keep the original valid position if
 // no clear nearby anchor exists rather than hide a service in solid terrain.
 let o=architectMode?.original;return o?{x:o.x,y:o.y}:{x,y};
}

let architectMode=null;
function architectActive(){return !!(save.home.craftsmen.includes('architect')&&architectMode&&scene===architectMode.scene&&(scene.homestead||scene.cellar)&&current==='home')}
function architectOpen(){
 let owned=save.home.decor,books=ARCH_BOOKS.filter(d=>owned.includes(d.id)).length,shelves=ARCH_SHELVES.filter(d=>owned.includes(d.id)).length;
 openPanel('architect',header('Eirik Stonewright')+'<p>Make this Hearth your own. Walk up to furniture, trees, shrubs, stones, lamps, fences, stalls or other people, then grab and carry them. Eirik stays in the arrival hall so architecture is always accessible. Place decorations anywhere on the Hearth, including paths, bridge edges, indoors and overlapping other decorations. Small treasures can sit on tables. Carry furnishings up or down the Builder’s Cellar stairs without leaving architecture mode. Each marked stock spot holds all copies of one item type, even if its cosmetic finish varies. Tap Water, aim at the ground, drag the small right-side slider to set the brush diameter, and tap Carve to confirm. Undo restores the last cut. While carrying a decoration, the same slider adjusts its size; tap the ground to aim precisely. Find bridges and paving in dungeons, carry them upstairs, and snap them together. After placing stock paving, bridge pieces or wildland decorations, Repeat reserves another discovered copy from the same cellar plot without another trip. Grab one to carry; the number shows how many remain. Cancel returns the reserved copy to stock. Moved objects are walk-through; services snap to nearby reachable ground. Walls and water still block movement. Your changes are shared by all characters.</p>'+((scene.archPlacementRecoveries||[]).length?'<p class="muted">Some saved locations or tabletop attachments are unavailable. Those objects remain at their default positions.</p>':'')+'<div class="item"><div>Bookshelves <strong>'+shelves+' / 12</strong><br>Books <strong>'+books+' / 240</strong></div></div><div class="foot"><button id="startArchitecture" class="primary">Activate architecture mode</button></div>');
 closeButton();$('startArchitecture').onclick=()=>{if(!scene?.homestead||!save.home.craftsmen.includes('architect'))return;closePanel();releaseBlock();architectMode={scene,held:null,turn:0,index:0,last:''};syncArchitectUI()}
}
function architectCandidates(){if(!architectActive())return [];let list=scene.props.filter(p=>architectMovable(p)&&!terraformSubmergedProp(scene,p)&&dist(p,player)<Math.max(72,archDims(p)[0]/2+52,archDims(p)[1]+44));return list.sort((a,b)=>dist(a,player)-dist(b,player)||architectKey(a).localeCompare(architectKey(b)))}
function architectNearest(){let list=architectCandidates();return list.length?list[(architectMode.index||0)%list.length]:null}
function archCandidate(force=false){
 let mode=architectMode,token=[Math.round(player.x/4),Math.round(player.y/4),player.dir,mode.turn,mode.floor,archScaleValue(mode.held),mode.itemAim?.x,mode.itemAim?.y].join(':');if(!force&&mode.cachedCandidate?.token===token&&clock-mode.cachedCandidate.at<.15&&mode.cachedCandidate.prop===mode.held)return mode.cachedCandidate.value;let value=archCandidateRaw();mode.cachedCandidate={token,at:clock,prop:mode.held,value};return value
}
function archCandidateRaw(){
 let m=architectMode,p=m.held,dir=[[0,-1],[1,0],[0,1],[-1,0]][player.dir]||[0,1],[w,d]=archDims(p,m.turn),r=28+w/2,center=p.ground||p.archCentered,x=Math.round((player.x+dir[0]*r)/8)*8,y=Math.round((player.y+(dir[1]===1?28+(center?d/2:d):dir[1]===-1?-28-(center?d/2:0):center?0:d/2))/8)*8;
 if(p.bridgeModule||p.pavingModule)return infrastructureCandidate(scene,p,m,dir);
 if(m.itemAim&&archCanScale(p)){x=Math.round(m.itemAim.x);y=Math.round(m.itemAim.y);if(Math.hypot(x-player.x,y-player.y)>240)return {x,y,ok:false,reason:'Move closer to the placement'};}
 if(p.archSmall&&!m.floor){let surfaces=scene.props.filter(archSurface).filter(a=>dist(a,{x,y})<65&&dist(a,player)<95).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}));for(let a of surfaces){let key=architectKey(a),slots=archSlots(a).map((slot,i)=>{let [dx,dy]=archRotateXY(slot.dx,slot.dy,a.archTurn||0);return {x:a.x+dx,y:a.y-(a.fd||20)*archScaleValue(a)/2+dy,slot:i}}).filter(slot=>archValid(scene,p,slot.x,slot.y,m.turn)&&!scene.props.some(q=>q.archSurface?.key===key&&q.archSurface.slot===slot.slot)).sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}));if(slots[0])return {...slots[0],surface:{key,slot:slots[0].slot},ok:true}}}
 let at=archClamp(scene,x,y);at=archServiceAnchor(scene,p,at.x,at.y);return {...at,ok:archValid(scene,p,at.x,at.y,m.turn)}
}
function archRestoreHeld(){let m=architectMode;if(!m?.held)return;let p=m.held,origin=m.originScene||m.scene;if(m.stockId!=null){m.stockId=null;m.held=null;m.itemAim=null;m.children=[];m.originScene=null;m.cachedCandidate=null;return}Object.assign(p,m.original);p.archScale=m.original.archScale??1;if(!m.original.archSurface)delete p.archSurface;if(!m.original.archDrawY)delete p.archDrawY;if(!m.original.archSortY)delete p.archSortY;origin.props.push(p,...m.children);if(p.bridgeModule)rebuildCustomBridges(origin);m.held=null;m.itemAim=null;m.children=[];m.originScene=null;m.cachedCandidate=null;archResolveSurfaces(origin)}
function architectCancel(){if(!architectActive())return;archRestoreHeld();architectMode.index=0;syncArchitectUI()}
function architectEnd(){if(!architectMode)return;flushTerrainNavigation(scene?.cellar?scene.surface:scene);archRestoreHeld();architectMode=null;syncArchitectUI();persist()}
function architectInteract(){
 if(!architectActive())return;
 let m=architectMode;if(m.terraform){terraformCommit();return}if(!m.held){let p=architectNearest();if(!p){notify('Move closer to a movable object or person');return}if(p.cellarStack){if(!stockAvailable(p))return;m.held=newStockInstance(p);m.itemAim=null;m.stockId=m.held.decor;m.originScene=scene;m.original={...m.held};m.turn=0;m.floor=false;m.children=[];m.cachedCandidate=null;syncArchitectUI();return}if(!bridgeGrabSafe(scene,p)){notify('Step onto land or another bridge before grabbing this section');return}m.held=p;m.itemAim=null;m.originScene=scene;m.original={...p};m.turn=p.archTurn||0;m.floor=false;m.children=scene.props.filter(q=>q.archSurface?.key===architectKey(p));scene.props=scene.props.filter(q=>q!==p&&!m.children.includes(q));if(p.bridgeModule)rebuildCustomBridges(scene);delete p.archSurface;delete p.archDrawY;delete p.archSortY;syncArchitectUI();return}
 let p=m.held,a=archCandidate(true);if(!a.ok){notify(a.reason||'Choose a location within the Hearth');return}
 let key=architectKey(p);archSet(p,a.x,a.y,m.turn);if(a.surface)p.archSurface=a.surface;else delete p.archSurface;
 scene.props.push(p,...m.children);if(p.bridgeModule)rebuildCustomBridges(scene);
 let place=save.home.archPlacements??={},zone=scene.cellar?'cellar':'home';p.archPlaced=true;p.archZone=zone;archResolveSurfaces(scene);place[key]={x:p.x,y:p.y,turn:m.turn,scale:archScaleValue(p),zone,...(a.surface?{surface:a.surface}:{})};for(let child of m.children){child.archZone=zone;child.archPlaced=true;place[architectKey(child)]={x:clamp(child.x,32,zone==='cellar'?(CELLAR_W-1)*32:4416),y:clamp(child.y,32,zone==='cellar'?(CELLAR_H-1)*32:3263),turn:child.archTurn||0,scale:archScaleValue(child),zone,surface:child.archSurface}}if(m.stockId!=null&&(p.bridgeModule||p.pavingModule||p.wildland)){m.repeatStock=STOCK_BY_ID.get(m.stockId).slot.id;m.repeatTurn=m.turn;m.repeatScale=archScaleValue(p)}commitStockInstance(m,p);m.held=null;m.itemAim=null;m.children=[];m.originScene=null;m.cachedCandidate=null;m.index=0;persist();syncArchitectUI();notify('Placed '+architectName(p),1.5)
}
function syncArchitectUI(){
 let active=architectActive(),dock=$('architectToolbelt'),info=$('architectInfo');if(!dock)return;dock.hidden=!active;if(info)info.hidden=!active;$('game').classList.toggle('architect-mode',active);let interact=$('interact'),label=active?(architectMode.terraform?'Carve':architectMode.held?'Place':'Grab'):'Interact';interact.querySelector('small').textContent=label;interact.setAttribute('aria-label',label);if(!active){syncArchSizePanel(false);return}
 let m=architectMode;
 if(!scene.runehaven)m.terraform=false;syncArchSizePanel(true);
 let water=$('archWater'),repeat=$('archRepeat');repeat.hidden=!!m.held||!!m.terraform||!scene.runehaven||m.repeatStock==null||stockCount(m.repeatStock)<1;water.hidden=!scene.runehaven||!!m.held;water.querySelector('small').textContent=m.terraform?'Objects':'Water';
 $('archRotate').querySelector('small').textContent=m.terraform?'Size':'Rotate';$('archCycle').querySelector('small').textContent=m.terraform?'Undo':'Cycle';
 $('archRotate').setAttribute('aria-label',m.terraform?'Change circular brush size':'Rotate held item');$('archCycle').setAttribute('aria-label',m.terraform?'Undo last terrain cut':'Cycle nearby objects');
 if(m.terraform){
  let a=terraCandidate();$('architectStatus').textContent='Water · diameter '+a.r*2;$('architectHint').textContent=a.ok?'Tap ground to aim · Carve to confirm':a.reason+' · Tap ground to aim';$('architectHint').style.color=a.ok?'#bcefeb':'#ffa494';
  $('archRotate').hidden=false;$('archCancel').hidden=true;$('archCycle').hidden=!scene.terrainCuts?.length;$('archSurface').hidden=true;return
 }
 let list=m.held?[]:architectCandidates(),p=m.held||list.length&&list[(m.index||0)%list.length];
 $('architectStatus').textContent=p?(m.held?'Carrying: ':'Grab: ')+architectName(p)+(p.cellarStack?' · '+visibleStockCount(p.decor)+' available':''):'Architecture';$('archRotate').hidden=!m.held||!archCanRotate(m.held);$('archCancel').hidden=!m.held;$('archCycle').hidden=!!m.held||list.length<2;$('archSurface').hidden=!m.held?.archSmall;
 $('archSurfaceLabel').textContent=m.floor?'Table':'Floor';$('archSurface').setAttribute('aria-label',m.floor?'Use tabletop':'Place on floor');$('archSurface').title=m.floor?'Use tabletop':'Place on floor';
 let hint=$('architectHint');if(m.held){let candidate=archCandidate(),ok=candidate.ok;hint.textContent=(ok?'Place here':candidate.reason||'Map edge')+(archCanRotate(m.held)?' · '+(m.turn*90)+'°':'')+(archCanScale(m.held)?' · '+Math.round(archScaleValue(m.held)*100)+'%':'');hint.style.color=ok?'#e0c79b':'#ffa494'}else{hint.textContent=p?(list.length>1?'Grab or cycle':'Tap Grab'):'Approach an object or person';hint.style.color='#c2b9a9'}
}
function syncArchSizePanel(active){
 const panel=$('archSizePanel'),slider=$('archSizeSlider');if(!panel||!slider)return;
 const m=architectMode,water=!!(active&&m?.terraform&&scene?.runehaven),held=active&&m?.held&&archCanScale(m.held)?m.held:null;
 panel.hidden=!water&&!held;if(panel.hidden)return;
 const [min,max]=water?[8,192]:archScaleBounds(held),value=water?2*(m.terraRadius||8):Math.round(archScaleValue(held)*100),mode=water?'Water':'Item',step=water?4:5;
 if(slider.min!==String(min))slider.min=String(min);if(slider.max!==String(max))slider.max=String(max);if(slider.step!==String(step))slider.step=String(step);if(slider.value!==String(value))slider.value=String(value);
 slider.setAttribute('aria-label',water?'Water removal diameter':'Held decoration size percent');
 $('archSizeLabel').textContent=mode;$('archSizeValue').textContent=water?value+'px':value+'%';
}
function archSizeInput(e){
 if(!architectActive())return;let m=architectMode,n=Number(e.target.value);if(!Number.isFinite(n))return;
 if(m.terraform){m.terraRadius=clamp(Math.round(n/4)*2,4,96);m.terraCached=null}
 else if(m.held&&archCanScale(m.held)){m.held.archScale=archNormalizeScale(n/100,m.held);m.cachedCandidate=null}
 syncArchitectUI()
}
function architectRepeat(){
 if(!architectActive()||!scene.runehaven||architectMode.terraform||architectMode.held)return;
 let m=architectMode,id=m.repeatStock;if(id==null||stockCount(id)<1)return;
 m.held=newStockInstance({decor:id});m.held.archScale=archNormalizeScale(m.repeatScale,m.held);m.itemAim=null;m.stockId=m.held.decor;m.originScene=scene;m.original={...m.held};m.turn=m.repeatTurn||0;m.floor=false;m.children=[];m.cachedCandidate=null;syncArchitectUI()
}
function architectRotate(){if(architectActive()&&architectMode.terraform){terraformSize();return}if(architectActive()&&architectMode.held&&archCanRotate(architectMode.held)){architectMode.turn=(architectMode.turn+1)%4;syncArchitectUI()}}
function architectCycle(){if(architectActive()&&architectMode.terraform){terraformUndo();return}if(architectActive()&&!architectMode.held){architectMode.index++;syncArchitectUI()}}
function architectToggleSurface(){if(architectActive()&&architectMode.held){architectMode.floor=!architectMode.floor;syncArchitectUI()}}
function architectHearthSummary(){let a=save.home.decor,books=ARCH_BOOKS.filter(d=>a.includes(d.id)).length,shelves=ARCH_SHELVES.filter(d=>a.includes(d.id)).length,ornaments=ARCH_ORNAMENTS.filter(d=>a.includes(d.id)).length;return '<div class="item"><div><strong>Architecture & collections</strong><small>Visit Eirik Stonewright in the Arrival Vestibule near the Hearth spawn to enter architecture mode. · '+shelves+'/12 shelves · '+books+'/240 books · '+ornaments+'/128 ornaments. The southern Collection Hall is reached from the Companion Grove.</small></div></div>'}
// Compact original pixel art: hard silhouettes, carved timber, recessed shelves,
// individual spines, contrasting metal materials, and tiny collectible details.
function archInk(c,x,y,w,h,col){rect(c,Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)),col)}
function archBook(c,x,y,w,h,col,b){archInk(c,x,y-h,w,h,'#241b20');archInk(c,x+1,y-h+1,w-2,h-2,col);archInk(c,x+1,y-h+2,w-2,1,tone(col,35));archInk(c,x+w-2,y-h+2,1,h-4,tone(col,-25));if(b%3===0)archInk(c,x+1,y-h+4,w-2,1,'#e0ba79');if(b%4===0)archInk(c,x+1,y-3,w-2,1,'#d3af74')}
function archShelfArt(c,p){
 let x=p.x,y=p.y,t=p.archTurn||0,col=ARCH_COLORS[p.collection%8],w=t%2?28:53,h=59;
 ellipse(c,x+3,y-2,w*.55,8,'#1c171c61');
 archInk(c,x-w/2-2,y-h,w+4,h,'#211920');archInk(c,x-w/2,y-h+2,w,h-4,'#543728');archInk(c,x-w/2+2,y-h+5,w-4,h-10,'#251e20');
 for(let side of [-1,1]){let xx=x+side*(w/2-3);archInk(c,xx-2,y-h+3,4,h-4,'#956037');archInk(c,xx-1,y-h+4,1,h-6,'#cb985b');for(let z=0;z<4;z++)archInk(c,xx-1,y-h+9+z*12,2,2,'#d0a55e')}
 for(let row=0;row<4;row++){let yy=y-h+17+row*12;archInk(c,x-w/2+4,yy,w-8,3,'#775034');archInk(c,x-w/2+4,yy,w-8,1,'#bf8751');for(let i=0;i<5;i++){let b=row*5+i;if(!p.books?.includes(b))continue;let bw=t%2?3:7,xx=x-w/2+5+i*(t%2?4:8),bh=7+b%3;archBook(c,xx,yy,bw,bh,ARCH_COLORS[(b+p.collection)%8],b)}}
 archInk(c,x-w/2-3,y-h-3,w+6,5,'#503123');archInk(c,x-w/2-2,y-h-3,w+4,1,'#ca945c');archInk(c,x-w/2+7,y-h-1,w-14,2,col);archInk(c,x-w/2-1,y-3,6,5,'#37251f');archInk(c,x+w/2-5,y-3,6,5,'#37251f')
}
function archStackArt(c,p){let x=p.x,y=p.y;ellipse(c,x,y,19,5,'#251e2070');for(let [i,b] of (p.books||[]).entries()){let col=ARCH_COLORS[(b+p.collection)%8],pile=Math.floor(i/5),level=i%5,xx=x-17+pile*10+(level%2),yy=y-level*4-(pile%2)*5;archInk(c,xx,yy-4,12,4,'#292023');archInk(c,xx+1,yy-3,10,2,col);archInk(c,xx+2,yy-2,8,1,'#e0cfa4');archInk(c,xx,yy-4,12,1,tone(col,20))}}
function archWood(c,x,y,w,d,h,variant=0){let a=['#8c603d','#5c544a','#a16e42','#635b51','#865034','#7d7471','#735741','#b28b50'][variant%8];ellipse(c,x+1,y,w*.56,Math.max(4,d*.32),'#20191d70');
 for(let xx of [x-w/2+3,x+w/2-8]){archInk(c,xx,y-h/2,6,h/2+2,'#402a24');archInk(c,xx+1,y-h/2,2,h/2,'#88613b')}
 archInk(c,x-w/2-2,y-h-d+3,w+4,d+4,'#2b2021');archInk(c,x-w/2,y-h-d,w,d,a);archInk(c,x-w/2,y-h-d,w,2,tone(a,42));archInk(c,x-w/2,y-h-3,w,5,tone(a,-32));archInk(c,x-w/2+2,y-h-2,w-4,1,tone(a,18));for(let i=1;i<4;i++){let yy=y-h-d+Math.floor(d*i/4);archInk(c,x-w/2+2,yy,w-4,1,tone(a,-18));for(let j=0;j<3;j++)archInk(c,x-w/2+5+(j*23+i*7)%(Math.max(8,w-10)),yy-2,8,1,tone(a,14))}for(let xx of [x-w/2+4,x+w/2-6])archInk(c,xx,y-h-1,2,2,'#c4ad7c')
}
function archOrnamentArt(c,p){
 if(drawDetailedOrnament(c,p))return;
 let x=p.x,y=p.archDrawY??p.y,v=p.variant||0,t=p.archTurn||0,shape=p.shape||'dagger',col=ARCH_COLORS[v%8],steel=['#aeb5b5','#7f8e91','#cea06b','#a9cbcd','#9f775e','#cdd8d7','#88a7a1','#e2bf76'][v%8],dark=tone(steel,-48);
 if(shape==='table'||shape==='chair'||shape==='stool'){let [w,d]=archDims(p,t);if(shape==='chair'){archInk(c,x-w/2,y-30,w,22,'#302022');archInk(c,x-w/2+2,y-28,w-4,21,'#936940');archInk(c,x-w/2+4,y-26,w-8,17,col);archInk(c,x-w/2+4,y-25,w-8,1,tone(col,30));archWood(c,x,y,w,d,8,v)}else archWood(c,x,y,w,d,shape==='table'?12:6,v);return}
 c.save();c.translate(Math.round(x),Math.round(y));if(t===1||t===3)c.scale(.78,1);if(t>=2)c.scale(-1,1);ellipse(c,0,1,7,3,'#21191d58');let r=(a,b,w,h,k)=>archInk(c,a,b,w,h,k),blade=(len)=>{r(-1,-len,3,len-5,'#26232b');r(0,-len+1,1,len-7,steel);r(1,-len+3,1,len-9,dark);r(-4,-6,9,3,'#30262a');r(-3,-6,7,1,'#d0aa63');r(-1,-3,3,4,'#785239');r(-2,0,5,2,'#b69057')};
 if(shape==='dagger'||shape==='sword'){c.rotate(.8);blade(shape==='sword'?23:15)}
 else if(shape==='axe'){c.rotate(.52);r(-1,-17,3,19,'#32252a');r(0,-16,1,17,'#af7949');poly(c,[[-1,-17],[-8,-19],[-10,-15],[-9,-10],[-4,-10],[0,-13]],'#2a252c');poly(c,[[-2,-16],[-8,-17],[-9,-14],[-8,-11],[-3,-12]],steel);r(-8,-17,3,1,'#e0d8c9')}
 else if(shape==='shield'){poly(c,[[-8,-17],[7,-17],[8,-9],[5,-3],[0,1],[-6,-3],[-9,-9]],'#2a242b');poly(c,[[-6,-15],[6,-15],[6,-8],[3,-4],[0,-1],[-4,-4],[-7,-8]],col);r(-6,-14,12,1,steel);r(-1,-13,2,11,steel);r(-5,-9,10,2,steel);r(-1,-10,3,3,'#e5c785')}
 else if(shape==='helm'){r(-7,-13,14,12,'#24232a');r(-5,-16,10,4,dark);r(-5,-13,10,9,steel);r(-6,-8,12,2,'#24252b');r(-1,-8,3,8,dark);r(-5,-13,4,2,'#e0d8bf');r(-6,-3,3,3,steel);r(4,-3,3,3,steel)}
 else if(shape==='boots'||shape==='gloves'){for(let q of [-6,2]){r(q,-10,5,10,'#27202a');r(q+1,-9,3,7,col);r(q-1,-3,7,4,dark);r(q,-8,4,1,steel);r(q,-3,5,1,steel)}}
 else if(shape==='pot'){r(-6,-8,12,3,'#332323');r(-5,-6,10,6,'#67412c');r(-4,-5,8,5,col);r(-4,-7,8,1,'#d5a369');for(let k=0;k<4;k++){let xx=-4+k*3,hh=7+(k+v)%4;r(xx,-hh-7,1,hh,'#587548');r(xx-2,-hh-8,5,3,['#da9a69','#d9b77e','#bd718d','#9cc0bd'][v%4]);r(xx,-hh-8,1,1,'#f5db8c')}}
 else if(shape==='stein'||shape==='mug'){r(-5,-10,10,11,'#2b2226');r(-4,-9,8,9,col);r(-4,-9,8,2,steel);r(-4,-2,8,1,dark);r(5,-7,4,6,'#34262a');r(5,-6,2,4,steel);r(-2,-9,1,7,tone(col,35));if(shape==='stein')r(-4,-12,8,2,steel)}
 else if(shape==='bottle'){r(-2,-16,4,6,'#262128');r(-3,-17,6,2,'#b08f5f');r(-4,-10,8,11,'#23252a');r(-3,-9,6,9,col);r(-3,-7,1,5,tone(col,42));r(-2,-5,4,3,'#c8aa77')}
 else if(shape==='candle'){r(-5,-2,10,3,'#54412b');r(-2,-12,4,10,'#d8c29a');r(-1,-12,1,10,'#f6e1b7');r(0,-15,1,3,'#3d3029');r(-2,-18,4,4,'#da913f');r(-1,-18,2,3,'#fff0a4')}
 else if(shape==='plate'){ellipse(c,0,-5,9,6,'#32292c');ellipse(c,0,-5,8,5,steel);ellipse(c,0,-5,5,3,dark);ellipse(c,0,-5,4,2,col);r(-1,-6,2,2,'#e2bd79')}
 c.restore()
}
function drawArchitectObject(c,p){
 if(p.archKind==='construction')return drawConstruction(c,p);
 const scale=archScaleValue(p);if(scale===1)return drawArchitectObjectBase(c,p);
 const y=p.archDrawY??p.y;c.save();c.translate(p.x,y);c.scale(scale,scale);c.translate(-p.x,-y);
 try{drawArchitectObjectBase(c,p)}finally{c.restore()}
}
function drawArchitectObjectBase(c,p){
 const sf=p.furnitureScale;
 if(!sf)return drawArchitectObjectRaw(c,p);
 // Positions and colliders are already compact; draw the original asset under a single scale
 // transform at its foot, keeping its pixels, rotation, height and placement aligned.
 c.save();c.translate(p.x,p.y);c.scale(sf,sf);c.translate(-p.x,-p.y);
 let q={...p,fw:(p.fw||0)/sf,fd:(p.fd||0)/sf,archW:(p.archW||0)/sf,archD:(p.archD||0)/sf};
 if(p.archDrawY!=null)q.archDrawY=p.y+(p.archDrawY-p.y)/sf;
 try{drawArchitectObjectRaw(c,q)}finally{c.restore()}
}
function drawArchitectNPC(c,p){
 if(p.type==='runehavenResident'){let d=CLASSES[p.residentClass]||CLASSES[0];dwarf(c,p.x,p.y,d,p.dir??2,p.walking?clock*3+p.variant:0,0,false,.88);return}
 if(p.type==='guildVendor'){drawGuildProp(c,p);return}
 if(p.type==='sagaNPC'||p.type==='trainer'){drawSagaProp(c,p);return}
 if(p.type==='vendor'){dwarf(c,p.x,p.y,CLASSES[2],2,0,0,false);rect(c,p.x-5,p.y-43,10,8,'#332d22');rect(c,p.x-4,p.y-42,8,6,'#cbaa65');c.font='9px system-ui';c.textAlign='center';c.fillStyle='#f4d18a';c.fillText('Trader',p.x,p.y-46);return}
 let npc=CRAFTSMEN.find(q=>q.id===p.craft);if(!npc)return;
 let m={...CLASSES[3],color:npc.id==='smith'?'#8b6445':npc.id==='leather'?'#626e4a':'#8c617b',id:npc.id==='smith'?'berserker':npc.id==='leather'?'archer':'cleric',beard:'#b39a77'};
 dwarf(c,p.x,p.y,m,2,0,0,false);rect(c,p.x-2,p.y-39,4,5,'#dfc490')
}
function drawArchitectObjectRaw(c,p){
 if(p.archKind==='construction')return drawConstruction(c,p);if(p.legacyTrophy)return drawLegacyTrophy(c,p);
 if(architectPerson(p))return drawArchitectNPC(c,p);if(p.archKind==='shelf')return archShelfArt(c,p);if(p.archKind==='stack')return archStackArt(c,p);if(p.archKind==='ornament')return archOrnamentArt(c,p);if(p.archKind==='display')return archWood(c,p.x,p.y,p.fw,p.fd,14,1);
 let t=p.archTurn||0;
 if(p.type==='gardenPlot'){c.save();c.translate(p.x,p.y);c.rotate(t*Math.PI/2);c.translate(-p.x,-p.y);drawHomesteadProp(c,p);c.restore();return}
 if(p.type==='gardenFence'){drawHomesteadProp(c,{...p,vertical:!!p.vertical!==!!(t%2)});return}
 if(p.type==='rug'&&t){c.save();let x=p.x,y=p.y;c.translate(x,y);c.rotate(t*Math.PI/2);c.translate(-x,-y);vhFixture(c,p,clock);c.restore();return}
 // Keep vertical furniture upright. Side views use a foreshortened projection;
 // front/back and left/right use the existing hand-painted texture.
 c.save();if(t){c.translate(p.x,p.y);c.scale((t>=2?-1:1)*(t%2?Math.max(.44,Math.min(1.25,(p.archD||18)/(p.archW||30))):1),1);c.translate(-p.x,-p.y)}
 let q={...p,y:p.archDrawY??p.y,fw:p.archW||p.fw,fd:p.archD||p.fd};if(q.outdoor||q.type.startsWith('runehaven'))drawHomesteadProp(c,q);else if(q.type==='workstation')drawProfessionStation(c,q);else if(GUILD_PROP_TYPES.includes(q.type))drawGuildProp(c,q);else vhFixture(c,q,clock);c.restore()
}
function drawArchitectFind(c,p,d){if(d.archKind==='construction'){c.save();c.translate(p.x,p.y);let sf=d.construction==='cherry'||d.construction==='skull'||d.construction.startsWith('roof')?.47:.75;c.scale(sf,sf);drawConstruction(c,{...p,x:0,y:0},d);c.restore();let amount=p.stockAmount||p.constructionItems?.length||1;if(amount>1){c.font='bold 8px Georgia';c.fillStyle='#e9d8b4';c.textAlign='center';c.fillText('×'+amount,p.x,p.y+10)}return}if(drawWaterfrontFind(c,p,d))return;if(d.archKind==='volume'){archBook(c,p.x-6,p.y,13,12,ARCH_COLORS[d.collection%8],d.book);return}let obj=archDecorProp(d,p.x,p.y);if(d.archKind==='shelf'){c.save();c.translate(p.x,p.y);c.scale(.64,.64);c.translate(-p.x,-p.y);archShelfArt(c,obj);c.restore()}else drawArchitectObject(c,obj)}
function drawArchitectCarry(c){
 if(!architectActive())return;let m=architectMode;if(m.terraform){drawTerraformPreview(c,scene);return}if(!m.held){let p=architectNearest();if(!p)return;let r=archRect(p);c.save();c.strokeStyle='#f4d68d';c.lineWidth=1;c.setLineDash([3,3]);c.strokeRect(r.l-3,r.t-3,r.r-r.l+6,r.b-r.t+6);c.restore();return}
 let a=archCandidate(),p={...m.held,archDrawY:undefined,archSurface:undefined};archSet(p,a.x,a.y,m.turn);let r=archRect(p);c.save();c.strokeStyle=a.ok?'#e0c79b':'#ff8b7b';c.fillStyle=a.ok?'#d4bd7b26':'#e8716344';if(p.pavingModule){c.beginPath();c.ellipse(p.x,p.y,(r.r-r.l)/2,(r.b-r.t)/2,0,0,Math.PI*2);c.fill();c.stroke()}else{c.fillRect(r.l,r.t,r.r-r.l,r.b-r.t);c.strokeRect(r.l,r.t,r.r-r.l,r.b-r.t)}c.globalAlpha=.78;if(a.surface){let target=scene.props.find(q=>architectKey(q)===a.surface.key);if(target)p.archDrawY=p.y-14*(target.furnitureScale||1)*archScaleValue(target)}drawArchitectObject(c,p);c.restore()
}
