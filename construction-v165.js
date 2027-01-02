"use strict";
// Stable IDs are appended after all older furnishings and waterfront entries.
// These are independent finds: they never enter the old furniture/loot pools.
const CELLAR_W=108,CELLAR_H=100,CELLAR_BOUNDS={W:CELLAR_W,H:CELLAR_H};
const CONSTRUCTION_GROUPS=[
 {key:'paving',name:'Carved hexagonal paving block',short:'Hexagonal paving',count:300,variants:6,r:0,w:32,d:32,ground:true,x:150,y:284,cols:25,dx:34,dy:35,bundle:[3,5]},
 {key:'sack',name:'Grain sack',short:'Grain sacks',count:30,variants:6,r:0,w:24,d:18,x:1250,y:284,cols:6,dx:48,dy:48,bundle:[1,2]},
 {key:'barrel',name:'Oak ale barrel',short:'Closed barrels',count:40,variants:5,r:0,w:30,d:23,x:1728,y:284,cols:8,dx:48,dy:48,bundle:[1,2]},
 {key:'crate',name:'Timber box',short:'Wooden boxes',count:30,variants:6,r:0,w:33,d:25,x:2350,y:284,cols:6,dx:48,dy:48,bundle:[1,2]},
 {key:'openBarrel',name:'Open oak barrel',short:'Open barrels',count:30,variants:5,r:0,w:30,d:23,x:2816,y:284,cols:6,dx:48,dy:48,bundle:[1,2]},
 {key:'roofFront',name:'Tavern roof edge — front',short:'Roof edges · front',count:70,variants:5,r:0,w:66,d:42,x:152,y:910,cols:14,dx:72,dy:70,bundle:[3,5],roof:'front'},
 {key:'roofAngleL',name:'Tavern roof edge — left corner',short:'Roof edges · left corner',count:70,variants:5,r:0,w:66,d:42,x:1272,y:910,cols:14,dx:72,dy:70,bundle:[3,5],roof:'angleL'},
 {key:'roofAngleR',name:'Tavern roof edge — right corner',short:'Roof edges · right corner',count:70,variants:5,r:0,w:66,d:42,x:2392,y:910,cols:14,dx:72,dy:70,bundle:[3,5],roof:'angleR'},
 {key:'roofLeft',name:'Tavern roof edge — left side',short:'Roof edges · left side',count:70,variants:5,r:0,w:54,d:48,x:152,y:1520,cols:14,dx:72,dy:70,bundle:[3,5],roof:'left'},
 {key:'roofRight',name:'Tavern roof edge — right side',short:'Roof edges · right side',count:70,variants:5,r:0,w:54,d:48,x:1272,y:1520,cols:14,dx:72,dy:70,bundle:[3,5],roof:'right'},
 {key:'castle',name:'Castle stonework',short:'Castle blocks',count:100,variants:10,r:0,w:44,d:34,x:156,y:2160,cols:20,dx:52,dy:57,bundle:[2,4]},
 {key:'cherry',name:'Blossoming cherry tree',short:'Cherry trees',count:10,variants:5,r:1,w:55,d:36,x:1450,y:2180,cols:5,dx:105,dy:126,bundle:[1,1]},
 {key:'swords',name:'Pile of weathered swords',short:'Rusty sword piles',count:10,variants:5,r:1,w:48,d:35,x:2230,y:2180,cols:5,dx:80,dy:85,bundle:[1,1]},
 {key:'skull',name:'Ancient dragon skull',short:'Dragon skulls',count:2,variants:2,r:2,w:66,d:45,x:2890,y:2180,cols:2,dx:120,dy:100,bundle:[1,1]},
];
const CONSTRUCTION_START=DECORS.length,CONSTRUCTION_BY_ID=new Map(),CONSTRUCTION_BY_KEY=new Map(CONSTRUCTION_GROUPS.map(g=>[g.key,g]));
const CASTLE_NAMES=['Ashlar wall block','Beveled foundation','Rune-carved battlement','Weathered corner stone','Stone pillar base','Arch springer','Crenellated cap','Mossy rubble block','Carved window lintel','Buttress stone'];
for(let g of CONSTRUCTION_GROUPS){g.items=[];for(let i=0;i<g.count;i++){let v=i%g.variants,d=archAdd({name:g.key==='castle'?CASTLE_NAMES[v]:g.name,type:'constructionPiece',wing:'cellar',archKind:'construction',construction:g.key,variant:v,copy:i,rarity:g.r});g.items.push(d);CONSTRUCTION_BY_ID.set(d.id,d)}}
// Preserve every legacy ID, then append repeatable templates.
const LEGACY_CONSTRUCTION_TOTAL=CONSTRUCTION_BY_ID.size;
const ROOF_ADDITIONS=[
 ...[15,30,45,60,75].flatMap(a=>[-1,1].map(side=>['roofSlope'+a+(side<0?'L':'R'),a+'° sloped eave · '+(side<0?'left':'right'),'slope',a,side])),
 ['roofInL','Inside valley corner · left','valley',45,-1],['roofInR','Inside valley corner · right','valley',45,1],
 ['roofRoundL','Rounded outer corner · left','round',45,-1],['roofRoundR','Rounded outer corner · right','round',45,1],
 ['roofHipL','Hip corner · left','hip',45,-1],['roofHipR','Hip corner · right','hip',45,1],
 ['roofRidge','Straight ridge cap','ridge',0,1],['roofRidgeL','Diagonal ridge cap · left','ridge',30,-1],['roofRidgeR','Diagonal ridge cap · right','ridge',30,1],
 ['roofGableL','Gable end · left','gable',45,-1],['roofGableR','Gable end · right','gable',45,1],
 ['roofT','T-junction ridge','junction',0,1],['roofCross','Cross-junction ridge','cross',0,1],
 ['roofFill','Full field shingle panel','fill',0,1],['roofHalf','Half-width shingle panel','half',0,1],['roofTip','Pointed turret cap','tip',0,1]
];
const MYSTICAL_ADDITIONS=[
 // name, silhouette, palette, rarity, category, size (small objects fit tables)
 ['Astral crystal ball','orb',0,3,'Arcane relics',1],['Bloodmoon scrying sphere','orb',1,4,'Arcane relics',1],['Eye of the Void','eye',2,5,'Arcane relics',1],['Runic standing mirror','mirror',0,3,'Arcane relics',0],['Moonstone portal mirror','mirror',3,4,'Arcane relics',0],['Celestial armillary','armillary',3,3,'Arcane relics',0],['Brass orrery','orrery',4,3,'Arcane relics',0],['Starseeker telescope','telescope',4,2,'Arcane relics',0],['Enchanted hourglass','hourglass',0,2,'Arcane relics',1],['Sands of eternity','hourglass',3,4,'Arcane relics',1],
 ['Amethyst mana cluster','crystal',0,2,'Arcane relics',1],['Verdant soul cluster','crystal',5,2,'Arcane relics',1],['Obsidian ward obelisk','obelisk',2,3,'Arcane relics',0],['Runic frost obelisk','obelisk',3,3,'Arcane relics',0],['Floating spell codex','book',0,4,'Arcane relics',1],['Ancient grimoire','book',1,2,'Arcane relics',1],['Sealed scroll bundle','scroll',4,1,'Arcane relics',1],['Wizard’s staff stand','staff',0,2,'Arcane relics',0],['Caged will-o’-wisp','cage',3,4,'Arcane relics',1],['Soul lantern','lantern',5,3,'Arcane relics',1],
 ['Moonwater retort','retort',3,2,'Alchemy & tower',1],['Alchemist’s alembic','alembic',4,2,'Alchemy & tower',0],['Copper distiller','distiller',4,2,'Alchemy & tower',0],['Witch’s brewing cauldron','cauldron',5,2,'Alchemy & tower',0],['Ember cauldron','cauldron',1,3,'Alchemy & tower',0],['Elixir bottle rack','rack',0,1,'Alchemy & tower',0],['Potion flask of starlight','flask',3,2,'Alchemy & tower',1],['Crimson potion vial','flask',1,1,'Alchemy & tower',1],['Herbal mortar and pestle','mortar',5,1,'Alchemy & tower',1],['Dried spell herbs','herbs',5,1,'Alchemy & tower',1],
 ['Wax-sealed apothecary jar','jar',4,1,'Alchemy & tower',1],['Preserved wyrm egg','egg',1,3,'Alchemy & tower',1],['Ancient specimen jar','specimen',5,3,'Alchemy & tower',1],['Rune-carved lectern','lectern',4,2,'Alchemy & tower',0],['Astronomer’s desk','desk',3,2,'Alchemy & tower',0],['Wizard’s carved bookshelf','shelf',0,2,'Alchemy & tower',0],['Floating candle trio','candles',3,3,'Alchemy & tower',1],['Grand brass candelabrum','candles',4,2,'Alchemy & tower',0],['Arcane summoning circle','circle',0,3,'Alchemy & tower',0],['Ancient protection seal','circle',5,3,'Alchemy & tower',0],
 ['High king’s throne','throne',1,3,'Kingdom treasures',0],['Frost queen’s throne','throne',3,4,'Kingdom treasures',0],['Crown of the Nine Stars','crown',4,4,'Kingdom treasures',1],['Sovereign’s sceptre','sceptre',4,3,'Kingdom treasures',1],['Royal jewel coffer','coffer',1,3,'Kingdom treasures',1],['Dragonbone reliquary','coffer',2,4,'Kingdom treasures',1],['Golden chalice','chalice',4,2,'Kingdom treasures',1],['Silver sacrificial bowl','bowl',3,2,'Kingdom treasures',1],['Knight’s armor display','armor',4,2,'Kingdom treasures',0],['Rune guardian statue','statue',3,3,'Kingdom treasures',0],
 ['Obsidian raven statue','raven',2,3,'Kingdom treasures',0],['Ancient dragon idol','dragon',1,4,'Kingdom treasures',0],['Moon goddess statue','statue',0,4,'Kingdom treasures',0],['Sunburst royal banner','banner',4,2,'Kingdom treasures',0],['Midnight kingdom banner','banner',2,2,'Kingdom treasures',0],['Gilded brazier','brazier',1,2,'Kingdom treasures',0],['Frostfire brazier','brazier',3,3,'Kingdom treasures',0],['Rune fountain','fountain',3,3,'Kingdom treasures',0],['Enchanted garden pedestal','pedestal',5,2,'Kingdom treasures',0],['Ancient stone archway','arch',0,3,'Kingdom treasures',0]
];
function addRepeatTemplate(g){
 g.items=[];g.count=1;g.variants=1;g.copy=0;
 CONSTRUCTION_GROUPS.push(g);CONSTRUCTION_BY_KEY.set(g.key,g);
 const d=archAdd({name:g.name,type:'constructionPiece',wing:'cellar',archKind:'construction',construction:g.key,variant:0,copy:0,rarity:g.r});
 g.items.push(d);CONSTRUCTION_BY_ID.set(d.id,d);
}
for(const [key,name,shape,angle,side] of ROOF_ADDITIONS)addRepeatTemplate({key,name,short:name,roof:shape,angle,side,r:0,w:64,d:42,bundle:[3,5],category:'Roof workshop'});
for(const [i,[name,shape,palette,r,category,small]] of MYSTICAL_ADDITIONS.entries())addRepeatTemplate({key:'mystic'+i,name,short:name,mystic:shape,palette,r,category,small:!!small,ground:shape==='circle',w:small?22:shape==='circle'?64:44,d:small?14:shape==='circle'?64:30,bundle:[1,1]});
// Additional named, distinct paving and bridge patterns. IDs append to v1.64.2.
const PAVING_ADDITIONS=[
 ['Weathered grey riverstone','granite','#838781','#b8b9a9'],['Honey sandstone pebble','sand','#b09266','#ddc398'],['Black basalt riverstone','basalt','#484e52','#848e92'],['Frost-white marble pebble','marble','#abbcbc','#e0e6db'],
 ['Red jasper stepping stone','jasper','#935c4c','#d1a07d'],['Dark volcanic pebble','basalt','#574e48','#928576'],['Golden limestone pebble','sand','#a89c7b','#dbcfa8'],['Blue slate roundstone','slate','#667884','#a9b8bd'],
 ['Smooth river cobble','granite','#7b8277','#c1c6ad'],['Moss-grown woodland stone','moss','#606c53','#abb18c'],['Silver granite pebble','granite','#7d898e','#c7cecd'],['Crimson granite pebble','granite','#945f58','#d1a096'],
 ['White-veined black marble','marble','#484b4d','#d8d0b9'],['Jade-veined riverstone','marble','#597866','#ccd9b2'],['Blue sodalite pebble','jasper','#3e6479','#d0b37c'],['Burgundy-veined jasper','jasper','#80515a','#cead97'],
 ['Weathered slate rune stone','rune','#596570','#a6b8b7'],['Ancient granite rune stone','rune','#777a6c','#d3bb88'],['Moonstone rune pebble','rune','#8c8ea3','#c5cce1'],['Sunstone rune pebble','rune','#a77a4c','#e4c582'],
 ['Dwarven tumbled limestone','sand','#827a68','#baaf98'],['Gold-flecked obsidian stone','obsidian','#41454a','#bfaa79'],['Sea-green serpentine pebble','marble','#587f73','#a1c3ae'],['Ivory limestone roundstone','sand','#b6b09e','#e7d7b8'],
 ['Ancient rounded flagstone','slate','#938c74','#ccc2a9'],['Moss-edged rounded flagstone','moss','#6f7a56','#b8c091'],['Iron-grey rounded flagstone','slate','#64696b','#a7aeab'],['Rose quartz tumbled stone','marble','#ad858e','#e1c1c5'],
 ['Weathered knot-carved stone','knot','#797b6e','#cabd9b'],['Gold-veined royal stone','obsidian','#73603d','#cbb276'],['Star-flecked lapis roundstone','obsidian','#46546b','#a5c3d5'],['Amethyst tumbled stone','jasper','#665676','#c7aed7'],
 ['Woodland creek pebble','moss','#808d73','#bac2a8'],['Ivory marble medallion stone','marble','#b6b9ae','#e9dbba'],['Black marble medallion stone','marble','#49464d','#cbb58e'],['Dragon-carved sandstone','rune','#966d50','#dbc093']
];
const BRIDGE_ADDITIONS=[
 ['Oak plank bridge section','plank','#946b43','#d1a675'],['Dark ironwood bridge section','plank','#59463b','#a98b67'],['Silver birch bridge section','plank','#b2a188','#e4cfac'],['Rope-bound timber bridge section','rope','#927248','#d7be7d'],
 ['Grey stone bridge section','stone','#777e78','#c0c2b2'],['Sandstone bridge section','stone','#b49261','#e4c68e'],['Black basalt bridge section','stone','#4a5359','#a4a9a9'],['Royal marble bridge section','stone','#acb3b6','#deded0'],
 ['Dwarven iron grate bridge section','grate','#55636a','#b4b8b4'],['Gold-inlaid rune bridge section','rune','#77705e','#e6c371'],['Frost rune bridge section','rune','#647c91','#c6e4ec'],['Mossy woodland bridge section','stone','#67785c','#aebc8e']
];
for(const [i,[name,pattern,base,light]] of PAVING_ADDITIONS.entries())addRepeatTemplate({key:'pave'+i,name,short:name,paving:true,pattern,base,light,r:0,category:'Paving stones',ground:true,w:32,d:32,bundle:[3,5]});
for(const [i,[name,pattern,base,light]] of BRIDGE_ADDITIONS.entries())addRepeatTemplate({key:'bridge'+i,name,short:name,bridge:true,pattern,base,light,r:0,category:'Bridge modules',ground:true,w:48,d:48,bundle:[3,5]});
// Append wildlands IDs after all existing v1.64.4 IDs (never reorder).
for(const [i,[kind,name,w,d,colors,accent,style]] of WILDLAND_ADDITIONS.entries()){
 const bundle=kind==='rune'?[1,2]:kind==='rock'?[1,3]:kind==='shrub'?[2,4]:[3,5];
 addRepeatTemplate({key:'wild'+i,name,short:name,wild:kind,colors,accent,style,r:kind==='rune'?2:0,category:WILD_SECTIONS[kind],w,d,bundle});
}
const CONSTRUCTION_TOTAL=CONSTRUCTION_BY_ID.size;
const STOCK_TYPES=[],STOCK_BY_ID=new Map(),STOCK_ID_BY_VARIANT=new Map(),STOCK_SECTIONS=[],STOCK_BY_NAME=new Map();
for(const g of CONSTRUCTION_GROUPS){
 for(let v=0;v<g.variants;v++){
  const d=g.items.find(d=>d.variant===v);if(!d)continue;
  const section=g.category||(g.key==='paving'?'Paving stones':g.roof?'Roof workshop':'Building materials');
  // All same-named cosmetic variants share one physical bay; their actual
  // quantities and existing placed artwork are still stored separately.
  const entry={id:d.id,d,g,section,name:d.name};let slot=STOCK_BY_NAME.get(d.name);
  if(!slot){slot={...entry,variants:[]};STOCK_BY_NAME.set(d.name,slot);STOCK_TYPES.push(slot)}
  slot.variants.push(entry);entry.slot=slot;STOCK_BY_ID.set(d.id,entry);STOCK_ID_BY_VARIANT.set(g.key+':'+v,d.id)
 }
}
let stockY=322;
for(const section of ['Building materials','Paving stones','Bridge modules','Roof workshop','Arcane relics','Alchemy & tower','Kingdom treasures',...Object.values(WILD_SECTIONS)]){
 const slots=STOCK_TYPES.filter(a=>a.section===section),rows=Math.ceil(slots.length/24);
 STOCK_SECTIONS.push({name:section,y:stockY-100,rows,slots});
 slots.forEach((a,i)=>{a.x=224+(i%24)*132;a.y=stockY+Math.floor(i/24)*162;for(const v of a.variants){v.x=a.x;v.y=a.y}});
 stockY+=rows*162+44;
}
function stockId(d){return STOCK_ID_BY_VARIANT.get(d.construction+':'+d.variant)}
function normalizeCellarStock(s){
 const h=s.home;if(h.cellarStock!=null)return s;
 h.cellarStock={};h.cellarPieces={};
 for(const id of new Set(h.decor)){
  const d=CONSTRUCTION_BY_ID.get(id);if(!d||((h.archPlacementLayout===HEARTH_LAYOUT||h.archPlacementLayout===7)&&h.archPlacements?.['f'+id]))continue;
  const k=stockId(d);h.cellarStock[k]=(h.cellarStock[k]||0)+1;
 }
 return s
}
function rawStockCount(id){return save.home.cellarStock?.[id]||0}
function stockCount(id){let a=STOCK_BY_ID.get(id);return a?a.slot.variants.reduce((n,v)=>n+rawStockCount(v.id),0):0}
function visibleStockCount(id){let a=STOCK_BY_ID.get(id),held=STOCK_BY_ID.get(architectMode?.stockId);return Math.max(0,stockCount(id)-(a&&held&&a.slot===held.slot?1:0))}
function availableStockVariant(id){let a=STOCK_BY_ID.get(id);return a?.slot.variants.find(v=>rawStockCount(v.id)>(architectMode?.stockId===v.id?1:0))||a}

function stockAvailable(p){return !p.cellarStack||visibleStockCount(p.decor)>0}
function stockProp(a){
 return {...constructionProp(a.d),id:'stock:'+a.id,archKey:'stock:'+a.id,name:a.name,cellarStack:true,x:a.x,y:a.y,archSmall:false,ground:false,archFootW:48,archFootD:40}
}
function stockInstance(a,key){
 return {...constructionProp(a.d),id:key,archKey:key,cellarInstance:true,name:a.name,x:a.x,y:a.y}
}
function newStockInstance(p){let a=availableStockVariant(p.decor),key;do{key='piece:'+uid()}while(save.home.cellarPieces[key]||save.home.archPlacements?.[key]);return stockInstance(a,key)}
function commitStockInstance(m,p){
 if(m.stockId==null)return;
 let h=save.home;h.cellarStock[m.stockId]--;h.cellarPieces[p.archKey]=m.stockId;m.stockId=null
}
function constructionProp(d){let g=CONSTRUCTION_BY_KEY.get(d.construction),i=d.copy;return {id:'f'+d.id,decor:d.id,type:'constructionPiece',name:d.name,construction:d.construction,variant:d.variant,archKind:'construction',cellarDefault:true,homeDecor:true,archPlaced:true,bridgeModule:!!g.bridge,wildland:!!g.wild,pavingModule:!!g.paving||g.key==='paving',archSmall:!!g.small,ground:!!g.ground,w:g.w,h:g.d,archFootW:g.w,archFootD:g.d,fw:0,fd:0,x:g.x==null?160:g.x+(i%g.cols)*g.dx,y:g.y==null?240:g.y+Math.floor(i/g.cols)*g.dy}}
function appendCellarSupplies(s){
 normalizeCellarStock(save);
 for(const id of new Set(save.home.decor)){let d=CONSTRUCTION_BY_ID.get(id);if(d&&save.home.archPlacements?.['f'+id])s.props.push(constructionProp(d))}
 for(const [key,id] of Object.entries(save.home.cellarPieces)){const a=STOCK_BY_ID.get(id);if(a)s.props.push(stockInstance(a,key))}
 for(const a of STOCK_TYPES)s.props.push(stockProp(a))
}
function validConstructionSave(s){
 const h=s.home,record=q=>q&&typeof q==='object'&&!Array.isArray(q);
 if(h.cellarStock!=null||h.cellarPieces!=null){
  if(!record(h.cellarStock)||!record(h.cellarPieces)||Object.entries(h.cellarStock).some(([id,n])=>!STOCK_BY_ID.has(Number(id))||String(Number(id))!==id||!Number.isSafeInteger(n)||n<0))return false;
  if(Object.entries(h.cellarPieces).some(([key,id])=>!/^piece:[a-z0-9]+$/.test(key)||!STOCK_BY_ID.has(id)||!h.archPlacements?.[key]))return false;
 }
 for(let p of Object.values(s.chars)){if(p.inCellar!=null&&typeof p.inCellar!=='boolean')return false;for(let r of [p.run,p.frontier?.run])if(r)for(let q of r.props||[]){
  if(q.constructionItems!=null){let a=q.constructionItems;if(q.type!=='decor'||!Array.isArray(a)||a.length<1||a.length>5||a[0]!==q.decor||new Set(a).size!==a.length||a.some(id=>!CONSTRUCTION_BY_ID.has(id)))return false}
  if(q.stockAmount!=null&&(q.type!=='decor'||q.constructionItems!=null||!STOCK_BY_ID.has(q.decor)||!Number.isInteger(q.stockAmount)||q.stockAmount<1||q.stockAmount>12))return false
 }}
 return true
}
function addConstructionFinds(s,packed){
 if(packed||s.home||s.secretKind||!s.rooms?.length)return;
 let rand=rng(s.seed^0x63F2A197),spots=[],seen=dungeonReachable(s);
 for(let k of seen){let x=k%s.W,y=Math.floor(k/s.W),p={x:x*32+16,y:y*32+16};if(dist(p,s.start)<120||!s.rooms.some((r,i)=>i>0&&r!==s.rooms[s.rooms.length-1]&&x>r.x&&x<r.x+r.w-1&&y>r.y&&y<r.y+r.h-1))continue;if(s.props.some(q=>dist(q,p)<35)||s.enemies.some(e=>!e.dead&&dist(e,p)<29)||s.architecture.some(q=>dist(q,p)<26))continue;spots.push(p)}
 // Keep building bundles plentiful; add an independent chance of arcane/royal finds.
 const building=STOCK_TYPES.filter(a=>!a.g.mystic&&!a.g.bridge&&!a.g.paving&&!a.g.wild),magic=STOCK_TYPES.filter(a=>a.g.mystic),paving=STOCK_TYPES.filter(a=>a.g.paving||a.g.key==='paving'),bridges=STOCK_TYPES.filter(a=>a.g.bridge),wild=STOCK_TYPES.filter(a=>a.g.wild&&a.g.wild!=='rune'),runes=STOCK_TYPES.filter(a=>a.g.wild==='rune');
 const weight=a=>a.g.mystic?[1,1,.72,.42,.20,.10][a.g.r]||.1:a.g.roof?2.3:a.g.key==='paving'?3:a.g.key==='skull'?.10:1;
 function place(list,i){if(!spots.length)return;let roll=rand()*list.reduce((n,a)=>n+weight(a),0),a=list.find(a=>(roll-=weight(a))<=0)||list[list.length-1],g=a.g,bundle=balanceSupplyBundle(g),n=bundle[0]+Math.floor(rand()*(bundle[1]-bundle[0]+1));
  let variant=a.variants[Math.floor(rand()*a.variants.length)];let spot=spots.splice(Math.floor(rand()*spots.length),1)[0];spots=spots.filter(q=>dist(q,spot)>45);s.props.push({...spot,id:'construction-'+i,type:'decor',decor:variant.id,stockAmount:n,used:false})
 }
 let count=1+(rand()<.72?1:0)+(rand()<.38?1:0);
 for(let i=0;i<count;i++)place(building,i);
 if(rand()<.80)place(magic,3);if(rand()<.25)place(magic,4);if(rand()<.90)place(paving,5);if(rand()<.75)place(bridges,6);
 // Independent supply rolls: preserve the previous drop pools and random draws.
 place(wild,7);if(rand()<.75)place(wild,8);if(rand()<.38)place(runes,9);
 let focus=balanceBuilderPool(s);if(focus.length&&spots.length){let focusRand=rng(s.seed^0x771cba93),chance=balanceBuilderChance(focus);if(focusRand()<chance){let old=rand;rand=focusRand;place(focus,10);rand=old}}
}
function takeConstructionFind(p){
 if(!CONSTRUCTION_BY_ID.has(p.decor))return false;if(p.used)return true;
 normalizeCellarStock(save);let h=save.home,total=0;
 const add=(id,n)=>{const d=CONSTRUCTION_BY_ID.get(id),k=stockId(d);h.cellarStock[k]=Math.min(Number.MAX_SAFE_INTEGER,(h.cellarStock[k]||0)+n);total+=n};
 if(p.stockAmount!=null)add(p.decor,p.stockAmount);
 else { // Previously generated caches retain their original unique IDs and no duplicate credit.
  let owned=new Set(h.decor);
  for(const id of p.constructionItems||[p.decor])if(CONSTRUCTION_BY_ID.has(id)&&!owned.has(id)){h.decor.push(id);owned.add(id);add(id,1)}
 }
 p.used=true;if(total)balanceRecordDiscovery(p.decor);let name=CONSTRUCTION_BY_ID.get(p.decor).name;if(total){notify('Cellar supplies · '+name+' ×'+total,2.6);log(name+' ×'+total+' sent to the cellar','#c3b58e')}else log('These supplies are already collected');return true
}
function constructionSummary(){
 normalizeCellarStock(save);let total=Object.values(save.home.cellarStock).reduce((n,v)=>n+v,0),found=STOCK_TYPES.filter(a=>stockCount(a.id)>0).length;
 return '<div class="item"><div><strong>Builder’s Cellar · '+total.toLocaleString()+' in stock</strong><small>'+found+' stocked item types / '+STOCK_TYPES.length+' possible. Find repeating supplies indefinitely; one marked slot per item type shows its total quantity across cosmetic variants. Walk down the Rune-water Gallery stairs in architecture mode to carry one item upstairs.</small></div></div><details><summary>Available building supplies</summary>'+STOCK_SECTIONS.map(s=>'<h3>'+esc(s.name)+'</h3>'+s.slots.map(a=>'<div class="item"><span>'+esc(a.name)+'</span><strong>'+stockCount(a.id)+'</strong></div>').join('')).join('')+'</details>'
}
// The entrance sits in the north-centre of the Rune-water Gallery, as marked.
function addCellarEntry(s){let r=s.rooms.find(r=>r.source==='Rune-water Gallery')||s.rooms.find(r=>r.name==='Rune-water Gallery');if(!r)return s;let x=r.cx,y=r.cy-54,found=null;
 for(let j=0;j<7&&!found;j++)for(let i of [0,-1,1,-2,2,-3,3]){let a=x+i*12,b=y+j*12;if(rhInside(r,a,b)&&homesteadTerrainPass(s,a,b,18)&&homesteadTerrainPass(s,a,b+42,9)&&!s.props.some(p=>!p.used&&p.fw>0&&p.fd>0&&Math.hypot(p.x-a,p.y-b)<38)){found={x:a,y:b};break}}
 if(!found)found={x:r.cx,y:r.cy};s.cellarEntry={...found,id:'builder-cellar-down',type:'cellarStairs',down:true,archFixed:true};s.props.push(s.cellarEntry);return s
}
function buildBuilderCellar(surface){
 if(surface.cellarScene)return surface.cellarScene;
 let W=CELLAR_W,H=CELLAR_H,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),seen=new Set(),props=surface.cellarStored||[];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let edge=x===1||x===W-2||y===1||y===H-2;map[y*W+x]=edge?2:1;floorStyle[y*W+x]=1;seen.add(y*W+x)}
 let stairs={id:'builder-cellar-up',type:'cellarStairs',x:W*16,y:104,down:false,archFixed:true},start={x:stairs.x,y:stairs.y+56};props.push(stairs);
 for(const [i,sec] of STOCK_SECTIONS.entries()){props.push({id:'cellar-label-'+i,type:'cellarLabel',name:sec.name,x:W*16,y:sec.y,archFixed:true});props.push({id:'cellar-label-west-'+i,type:'cellarLabel',name:sec.name,x:286,y:sec.y,archFixed:true})}
 for(const y of [222,stockY-24])for(const x of [110,3340])props.push({id:'cellar-pier-'+x+'-'+y,type:'cellarPier',x,y,fw:0,fd:0,archFixed:true,size:24});
 let c={W,H,map,floorStyle,seen,home:true,cellar:true,layoutVersion:HEARTH_LAYOUT,start,props,enemies:[],loot:[],rooms:[{x:2,y:2,w:W-4,h:H-4,name:'Builder’s Cellar'}],architecture:[],biome:0,seed:53172,stairs,surface,bossDead:true};surface.cellarScene=c;return c;
}
let cellarTransitLock=false;
function cellarTransition(mag=1){if(!player||current!=='home'||paused||rowBoatActive()||scene.arena)return false;let origin=scene,stairs=origin.cellar?origin.stairs:origin.cellarEntry;if(!stairs)return false;let d=dist(stairs,player);if(cellarTransitLock){if((mag<.08&&d>22)||d>90)cellarTransitLock=false;return false}if(mag<.08||d>17)return false;cellarTransitLock=true;let down=!origin.cellar;
 if(architectActive()&&architectMode.held&&(archService(architectMode.held)||architectPerson(architectMode.held))){archRestoreHeld();notify('Services stay in the Hearth');}
 let target=down?buildBuilderCellar(origin):origin.surface;
 scene=target;
 let at=down?target.start:{x:target.cellarEntry.x,y:target.cellarEntry.y+42};player.x=at.x;player.y=at.y;if(pet){pet.x=player.x-18;pet.y=player.y+12}phase=0;near=null;particles=[];floating=[];
 if(architectMode){architectMode.terraform=false;architectMode.terraAim=null;architectMode.itemAim=null;architectMode.scene=target;architectMode.cachedCandidate=null;architectMode.index=0;syncArchitectUI()}
 persist();updateUI();return true
}
// Original finely shaded, high-resolution pixel-painting. Each master is
// cached once; repeated building pieces cost a single image draw.
const CONSTRUCTION_ART=new Map();
function csPath(c,a){c.beginPath();c.moveTo(a[0][0],a[0][1]);for(let i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);c.closePath()}
function csPoly(c,a,col,stroke=null){csPath(c,a);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.65;c.stroke()}}
function csGrad(c,x,y,x2,y2,colors){let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function csEllipse(c,x,y,rx,ry,col,stroke){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.65;c.stroke()}}
function csLine(c,pts,col,w=.8){c.beginPath();c.moveTo(...pts[0]);for(let p of pts.slice(1))c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function csPatina(c,a,rand,n,col1='#f2d8a3',col2='#302a24'){c.save();csPath(c,a);c.clip();let l=Math.min(...a.map(q=>q[0])),t=Math.min(...a.map(q=>q[1])),r=Math.max(...a.map(q=>q[0])),b=Math.max(...a.map(q=>q[1]));for(let i=0;i<n;i++){let x=l+rand()*(r-l),y=t+rand()*(b-t);c.globalAlpha=.11+rand()*.19;c.fillStyle=rand()<.46?col1:col2;c.fillRect(x,y,.35+rand()*1.9,.45+rand()*.85)}c.restore()}
function csStone(c,a,rand,base=0){let y=Math.min(...a.map(p=>p[1])),b=Math.max(...a.map(p=>p[1])),palette=[['#a6a38f','#817f70','#5a625e'],['#b2a799','#817c73','#5c5a54'],['#9aa3a0','#747e7c','#555d5a'],['#989383','#716b60','#514e45']][base%4];csPoly(c,a,csGrad(c,0,y,0,b,palette),'#3e4240');csPatina(c,a,rand,80,'#e3dccc','#353e3b');csLine(c,[a[0],a[1]],'#cec8b294',1);csLine(c,[a[a.length-2],a[a.length-1]],'#494a42',1)}
function csBarrel(c,rand,v,open){let a=[[-11,-29],[-15,-20],[-14,-6],[-9,1],[9,1],[14,-6],[15,-19],[11,-29]];csEllipse(c,2,1,17,6,'#171b1870');csPoly(c,a,csGrad(c,-15,0,15,0,['#453223','#a17344','#c49a63','#805333','#392a21']),'#2d241e');c.save();csPath(c,a);c.clip();for(let x=-13;x<=14;x+=4){csLine(c,[[x*.8,-29],[x,-15],[x*.87,1]],'#4a3226',.65);csLine(c,[[x*.8+1,-29],[x+1,-15],[x*.87+1,1]],'#ccaa74',.6);for(let j=0;j<5;j++){let y=-24+rand()*22;csLine(c,[[x+rand()*2,y],[x+rand()*2,y+2+rand()*5]],'#63432c',.45)}}c.restore();for(let y of [-23,-7]){csEllipse(c,0,y,14.8,3.5,'#3b403c','#211f1b');csPoly(c,[[-14,y-1],[-13,y+3],[0,y+5],[13,y+3],[14,y-1],[0,y+1]],csGrad(c,0,y-1,0,y+5,['#a4a49a','#6a6c65','#353e3d']));for(let x of [-8,5])csEllipse(c,x,y+2,1,1,'#bdb8a0')};csEllipse(c,0,-29,11.6,5,'#4a3425','#30251f');
 if(open){csEllipse(c,0,-29,9.5,3.8,'#211e1b');csEllipse(c,0,-28,8,2.4,v%2?'#3e3528':'#4e3d29');csLine(c,[[-10,-29],[-7,-32],[2,-33],[9,-30]],'#d1aa72',1.1);if(v%3===1)for(let i=0;i<6;i++)csEllipse(c,-7+rand()*14,-30+rand()*4,.8,.5,'#ab9869')}
 else{csEllipse(c,0,-29,10,4.1,csGrad(c,0,-33,0,-25,['#d1ad78','#977048','#5b3e2a']));for(let y=-32;y<-25;y+=2)csLine(c,[[-Math.sqrt(Math.max(0,1-((y+29)/4)**2))*10,y],[Math.sqrt(Math.max(0,1-((y+29)/4)**2))*10,y]],'#60432b',.5);csEllipse(c,3,-29,1.4,.8,'#513a27')}}
function csCrate(c,rand,v){csEllipse(c,2,0,21,7,'#14171370');let front=[[-16,-22],[16,-22],[16,0],[-16,0]],side=[[16,-22],[23,-29],[23,-7],[16,0]],top=[[-16,-22],[-9,-29],[23,-29],[16,-22]];csPoly(c,front,csGrad(c,-16,-22,16,0,['#b38b5a','#89613e','#4d3627']),'#34271f');csPoly(c,side,'#5a4230','#34271f');csPoly(c,top,'#b69a6a','#523e2c');for(let y=-17;y<0;y+=5){csLine(c,[[-16,y],[16,y]],'#493222',.7);csLine(c,[[-15,y+1],[15,y+1]],'#c09864',.7)}for(let x=-13;x<17;x+=8)csLine(c,[[x,-22],[x+7,-29]],'#6c5036');for(let x of [-16,12])csPoly(c,[[x,-22],[x+4,-22],[x+4,0],[x,0]],'#765235','#c29b69');csPoly(c,[[-15,-21],[-11,-21],[15,-2],[11,-2]],'#795636','#c3a171');csPatina(c,front,rand,120);for(let x of [-14,14])for(let y of [-20,-2])csEllipse(c,x,y,.7,.7,'#c0b5a0');if(v%2===0){csLine(c,[[-5,-12],[0,-16],[5,-12],[0,-8],[-5,-12]],'#432e23',.8)}}
function csSack(c,rand,v){csEllipse(c,2,0,17,5,'#1b1b176b');let a=[[-7,-25],[-12,-20],[-15,-9],[-10,1],[6,2],[13,-4],[14,-14],[7,-23],[4,-26]];csPoly(c,a,csGrad(c,-12,-22,12,1,['#d9c49a','#b39b70','#766246','#4f4331']),'#4d4231');csPatina(c,a,rand,140,'#f1d9ac','#6b573e');for(let [x,y] of [[-8,-20],[-10,-15],[-9,-7],[5,-18],[8,-7],[1,-1]])csLine(c,[[x,y],[x+2,y+4],[x+1,y+6]],'#69563d78',.7);csLine(c,[[-11,-2],[-7,-1],[0,0],[7,-1]],'#ead1a2',.65);let knot=[[-6,-24],[-7,-32],[-2,-29],[4,-32],[6,-24]];csPoly(c,knot,'#aa946b','#594b36');csLine(c,[[-7,-25],[-2,-24],[6,-26],[9,-21]],'#68523b',1.4);csLine(c,[[1,-25],[-3,-19]],'#d8c39a');if(v%2)csLine(c,[[-4,-13],[4,-12],[6,-8],[-2,-7],[-4,-13]],'#735c43',.65)}
function csRoof(c,g,rand,v){
 // Five separate silhouettes, all sharing the same aged overlapping shingles.
 let face=g.roof,mirror=face==='angleR'||face==='right';c.save();if(mirror)c.scale(-1,1);
 let A,B,C,D;if(face==='front'){A=[-33,-40];B=[33,-40];C=[33,-6];D=[-33,-6]}else if(face==='angleL'||face==='angleR'){A=[-26,-47];B=[29,-38];C=[34,-6];D=[-32,-15]}else{A=[-12,-52];B=[17,-35];C=[15,0];D=[-28,-17]}
 csPoly(c,[A,B,C,D],csGrad(c,0,A[1],0,C[1],['#624635','#9a6c43','#543c2e']),'#322a24');let lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],at=(u,t)=>lerp(lerp(A,B,u),lerp(D,C,u),t);
 let rows=5,cols=face==='front'||face.startsWith('angle')?7:4;
 if(adRoofFacet(c,A,B,C,D,cols,rows,true,0,v,7)){c.restore();return}
 for(let r=0;r<rows;r++){for(let j=-1;j<cols;j++){let u0=Math.max(0,(j+(r%2)*.5)/cols),u1=Math.min(1,(j+1+(r%2)*.5)/cols);if(u1<=u0)continue;let t0=r/rows,t1=(r+1)/rows,bl=at(u0,t1),br=at(u1,t1),tl=at(u0,t0),tr=at(u1,t0),col=['#906342','#755036','#ae7c4c','#805c3d','#62462f','#9d7049'][(j+r+v+12)%6];csPoly(c,[tl,tr,br,[br[0]-.4,br[1]+.6],bl],csGrad(c,tl[0],tl[1],bl[0],bl[1],[tone(col,17),col,tone(col,-26)]),'#382a22');for(let k=1;k<4;k++)csLine(c,[at(u0+(u1-u0)*k*.23,t0+.018),at(u0+(u1-u0)*k*.23,t1-.012)],'#c39b6955',.42);csLine(c,[bl,br],'#2f261f',1.05)}}
 csPatina(c,[A,B,C,D],rand,240,'#dec095','#2b2821');
 let board=[D,C,[C[0],C[1]+7],[D[0],D[1]+7]];csPoly(c,board,csGrad(c,0,D[1],0,D[1]+8,['#d5a674','#795335','#3f2d24']),'#372821');csLine(c,[D,C],'#deb485',1.2);for(let i=0;i<12;i++){let p=lerp(D,C,(i+.5)/12),q=lerp(D,C,(i+1)/12);csLine(c,[[p[0]-2,p[1]+3],[p[0],p[1]+1.5],[q[0]-1,q[1]+4]],'#c79863',.7);if(i%4===0)csEllipse(c,p[0],p[1]+5,.75,.75,'#b0a08b')}csLine(c,[A,B],'#c69b70',1.35);c.restore()
}
function csTree(c,rand,v){csEllipse(c,3,0,28,12,'#26332166');let trunk=[[-5,0],[-10,-12],[-4,-31],[-7,-44],[-1,-62],[4,-61],[3,-43],[8,-31],[5,-16],[10,-2],[4,2]];csPoly(c,trunk,csGrad(c,-8,-20,9,-25,['#6e4437','#a57956','#4b372d']),'#49362e');for(let i=0;i<7;i++){let x=-18+rand()*36,y=-54-rand()*12;csLine(c,[[0,-21],[x*.45,-36],[x,y]],'#51382e',2.6);csLine(c,[[0,-22],[x*.45,-36],[x,y]],'#ad805e',.8)}let lobes=[[-21,-55,15,12],[17,-60,19,15],[-9,-72,18,14],[6,-75,20,14],[25,-48,14,12],[-25,-44,14,11],[0,-48,20,17]];for(let i=0;i<lobes.length;i++){let [x,y,rx,ry]=lobes[i];csEllipse(c,x,y,rx,ry,csGrad(c,x-rx,y-ry,x+rx,y+ry,['#b16f82','#d39aa5','#a46578','#644e57']),'#644453')}
 for(let i=0;i<740;i++){let [x,y,rx,ry]=lobes[Math.floor(rand()*lobes.length)],a=rand()*Math.PI*2,r=Math.sqrt(rand()),xx=x+Math.cos(a)*rx*r,yy=y+Math.sin(a)*ry*r,light=yy<y,colors=light?['#e8babe','#c88e9e','#f2d3ce','#d3a2ad','#9d6479']:['#ad748b','#834e68','#c78d9e','#e0a3b0','#624b59'];csEllipse(c,xx,yy,.6+rand()*1.75,.5+rand()*1.3,colors[Math.floor(rand()*colors.length)]);if(i%9===0)csEllipse(c,xx-.5,yy-.7,.55,.4,'#f5d6cb')}
 for(let i=0;i<20;i++)csEllipse(c,-27+rand()*54,-2+rand()*4,.7,.35,'#cb8e9b')
}
function csSwords(c,rand,v){csEllipse(c,1,-2,26,10,'#24201c85');for(let i=0;i<6;i++){c.save();c.translate(-13+rand()*26,-8+rand()*10);c.rotate((i-2)*.51+rand()*.4);let length=22+rand()*10;csPoly(c,[[-2,6],[-2,-length+5],[0,-length],[3,-length+5],[3,6]],csGrad(c,-2,0,3,0,['#777d78','#c1bc9d','#8a7361','#53483c']),'#3c3330');for(let j=0;j<12;j++)csEllipse(c,-1.2+rand()*3,-length+6+rand()*(length-2),.5+rand(),.7+rand(),'#a15836aa');csLine(c,[[-6,5],[6,5]],'#837047',2.2);csLine(c,[[0,7],[0,14]],'#5a4130',3);for(let k=7;k<14;k+=2)csLine(c,[[-1,k],[1,k+1]],'#b09363',.55);csEllipse(c,0,14.5,2,1.7,'#917b54','#42372c');c.restore()}}
function csSkull(c,rand,v){csEllipse(c,0,-1,34,11,'#201e1b80');let bone=csGrad(c,-25,-49,25,-1,['#e1d3b1','#b7a989','#8a7d64','#4e493e']),jaw=[[-26,-27],[-33,-12],[-18,-3],[20,-3],[32,-13],[24,-28],[12,-18],[-12,-18]];csPoly(c,jaw,bone,'#524a39');
 for(let i of [-1,1]){c.save();c.scale(i,1);csPoly(c,[[10,-44],[20,-55],[26,-68],[27,-56],[24,-45],[32,-36],[22,-29]],csGrad(c,10,-42,28,-67,['#a8987a','#d8c6a1','#5b5344']),'#5d5342');csLine(c,[[16,-45],[22,-53],[26,-64]],'#e1ccaa',1);c.restore()}
 let a=[[-15,-51],[-24,-45],[-26,-34],[-17,-23],[-14,-10],[-6,1],[6,1],[14,-10],[17,-23],[26,-34],[24,-45],[15,-51]];csPoly(c,a,bone,'#514a38');csPatina(c,a,rand,180,'#e9dfca','#6a5e4b');for(let i of [-1,1]){c.save();c.scale(i,1);csPoly(c,[[4,-37],[17,-43],[21,-35],[13,-29],[6,-31]],'#302d27','#7e715a');csLine(c,[[4,-37],[17,-43],[21,-35]],'#d2c3a6',1.5);csPoly(c,[[3,-19],[9,-15],[4,-9]],'#544b3d');for(let k=0;k<5;k++){let x=6+k*3.3,y=-4-Math.abs(k-2)*1.3;csPoly(c,[[x,y],[x+3,y-1],[x+1.4,y+4]],'#d7caaa','#867a63')}c.restore()}
 csLine(c,[[0,-48],[-2,-39],[1,-28],[-1,-16]],'#f0dfba',1.2);csPoly(c,[[-3,-11],[0,-15],[3,-11],[1,-6],[-1,-6]],'#3e382f');csLine(c,[[-22,-45],[-16,-48],[-9,-46]],'#dfd1b3',1)
}
function csCastle(c,rand,v){csEllipse(c,3,1,23,7,'#21231e70');let shape=v===4?[[-17,-23],[17,-23],[14,0],[-14,0]]:v===5?[[-20,-16],[-9,-35],[15,-35],[20,0],[-20,0]]:v===6||v===2?[[-21,-27],[-13,-27],[-13,-20],[-5,-20],[-5,-27],[4,-27],[4,-20],[12,-20],[12,-27],[21,-27],[21,0],[-21,0]]:v===7?[[-21,-18],[-12,-27],[5,-24],[19,-30],[23,-12],[15,0],[-17,0]]:v===9?[[-20,-8],[-6,-33],[15,-33],[21,0],[-20,0]]:[[-21,-25],[21,-25],[21,0],[-21,0]];
 let top=[shape[0],shape[1],[shape[1][0]+5,shape[1][1]-5],[shape[0][0]+5,shape[0][1]-5]];csStone(c,shape,rand,v);if([0,1,3,4,8].includes(v))csStone(c,top,rand,(v+1)%4);if([0,1,3,8].includes(v)){for(let y=-18;y<0;y+=9)csLine(c,[[-20,y],[20,y]],'#4d5049',1);for(let x of [-8,10])csLine(c,[[x,-25],[x,-18]],'#454b46');csLine(c,[[1,-18],[1,-9]],'#454b46');csLine(c,[[-10,-9],[-10,0]],'#454b46')}
 if([2,4,8].includes(v)){csPoly(c,[[-8,-18],[8,-18],[8,-5],[-8,-5]],'#595b52','#b4afa0');csLine(c,[[0,-16],[0,-7],[-4,-10],[4,-14],[-4,-14]],'#c8b48a',.9)}if(v===7||v===3)for(let i=0;i<35;i++)csEllipse(c,-20+rand()*40,-2-rand()*7,.5+rand()*1.7,.6,['#606746','#7d8055','#9b9c6c'][i%3])
}
function constructionMaster(d){let g=CONSTRUCTION_BY_KEY.get(d.construction),key=g.key+':'+d.variant+((g.wild&&wildDetailReady())||adConstructionReady(g)||detailConstructionKey(g,d.variant)&&hdAtlasEntry(detailConstructionKey(g,d.variant))?':detail':''),existing=CONSTRUCTION_ART.get(key);if(existing){if(g.roof&&adMaterialReady())adRoofCacheTouch(key);return existing}
 let can=document.createElement('canvas'),res=g.roof&&adMaterialReady()?4:2;can.width=80*res;can.height=120*res;let c=can.getContext('2d');c.scale(res,res);c.translate(40,85);const rand=rng(172224+CONSTRUCTION_GROUPS.indexOf(g)*512+d.variant*137);
 if(drawArchitectureDetail(c,g,d)||drawFurnishingConstructionDetail(c,g,d)){CONSTRUCTION_ART.set(key,can);return can}
 if(g.key==='paving'){let a=[[-16,0],[-8,-16],[8,-16],[16,0],[8,16],[-8,16]],b=a.map(([x,y])=>[x*.88,y*.88]);csPoly(c,a,'#48493f','#252d29');csStone(c,b,rand,d.variant);csLine(c,[[-7,-14],[7,-14],[14,0]],'#cec5aa',.9);csLine(c,[[14,1],[7,14],[-7,14]],'#565a4e',1.1);let m=[[-5,0],[0,-7],[5,0],[0,7],[-5,0]];if(d.variant%3===0){csLine(c,m,'#595a4f',.8);csLine(c,[[0,-7],[0,7]],'#a6a38c',.65)}else if(d.variant%3===1){csLine(c,[[-8,-4],[-1,-1],[2,-4],[9,1]],'#5c6055',.65)}}
 else if(g.key==='sack')csSack(c,rand,d.variant);else if(g.key==='barrel'||g.key==='openBarrel')csBarrel(c,rand,d.variant,g.key==='openBarrel');else if(g.key==='crate')csCrate(c,rand,d.variant);else if(g.wild){if(!drawWildlandDetail(c,g))drawWildlandMaster(c,g,rand)}else if(g.paving)csNaturalPaving(c,g,rand);else if(g.bridge)csInfrastructure(c,g,rand);else if(g.mystic)csMystic(c,g,rand);else if(g.roof&&g.angle!=null)csRoofExpanded(c,g,rand);else if(g.roof)csRoof(c,g,rand,d.variant);else if(g.key==='cherry')csTree(c,rand,d.variant);else if(g.key==='swords')csSwords(c,rand,d.variant);else if(g.key==='skull')csSkull(c,rand,d.variant);else csCastle(c,rand,d.variant);
 if(g.mystic){
  // Fine, deterministic pigment grain in opaque sprite surfaces. Preserve edges.
  const img=c.getImageData(0,0,can.width,can.height),px=img.data,grain=rng(54231+CONSTRUCTION_GROUPS.indexOf(g)*41);
  for(let i=0;i<px.length;i+=4){if(px[i+3]<200)continue;const delta=Math.floor(grain()*13)-6;for(let j=0;j<3;j++)px[i+j]=Math.max(0,Math.min(255,px[i+j]+delta))}
  c.putImageData(img,0,0)
 }
 CONSTRUCTION_ART.set(key,can);if(g.roof&&adMaterialReady())adRoofCacheTouch(key);return can
}
function drawConstruction(c,p,d=CONSTRUCTION_BY_ID.get(p.decor)){if(!d)return;let g=CONSTRUCTION_BY_KEY.get(d.construction);c.save();c.translate(Math.round(p.x),Math.round(p.archDrawY??p.y));let scale=p.archScale||1;c.scale(scale,scale);if(p.archTurn){if(g.ground||(g.roof&&g.angle!=null))c.rotate(p.archTurn*Math.PI/2);else if(p.archTurn===2)c.scale(-1,1);else c.scale(p.archTurn===3?-0.82:0.82,1)}if(!drawArchitectureDetail(c,g,d)&&!drawFurnishingConstructionDetail(c,g,d)&&(!g.wild||!drawWildlandDetail(c,g))){const can=constructionMaster(d);c.drawImage(can,-40,-85,80,120)}c.restore()}
function drawCellarStair(c,p){let x=p.x,y=p.y;c.save();c.translate(x,y);csPoly(c,[[-27,-22],[27,-22],[27,20],[-27,20]],'#343c3a','#161d20');csPoly(c,[[-23,-19],[23,-19],[23,17],[-23,17]],'#262b29','#c0b79c');for(let i=0;i<7;i++){let yy=-16+i*4.4,k=p.down?i:6-i;rect(c,-19,yy,38,4.5,tone('#79796d',k*8-25));rect(c,-19,yy,38,1,tone('#bfb69c',k*4-10));rect(c,-19,yy+3.5,38,1,'#363c38')}for(let side of [-1,1]){rect(c,side===-1?-27:22,-22,5,42,'#74776b');rect(c,side===-1?-27:22,-22,2,41,'#c1baa4')}csLine(c,[[-25,-21],[25,-21]],'#c8bca1',1.2);c.font='bold 9px Georgia';c.fillStyle='#e9c98e';c.textAlign='center';c.fillText(p.down?'Builder’s Cellar ↓':'Hearth ↑',0,-29);c.restore()}
function drawCellarTerrain(c,s,x0,y0,x1,y1){
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let v=s.map[y*s.W+x];if(!v)continue;let va=Math.floor(hash(x,y,s.seed)*9),e=edgeMask(s,x,y,v),[wm,zm]=neighborMasks(s,x,y);c.drawImage(innTile(v,va,e,wm,zm,true),x*32,y*32);if(v===1&&((x+y*3)%5===0)){rect(c,x*32+5,y*32+10,5,1,'#d8c29615');rect(c,x*32+16,y*32+22,3,1,'#24282130')}}
 // Connected, stone-paved corridors with individual short branches to each supply bay.
 function lane(x,y,w,h){if(x+w<viewX-40||x>viewX+VW+40||y+h<viewY-40||y>viewY+VH+40)return;rect(c,x,y,w,h,'#534f43');rect(c,x+3,y+3,w-6,h-6,'#79735f');rect(c,x+4,y+4,w-8,h-8,'#665f4e');if(w>h){for(let xx=Math.max(x+5,Math.floor((viewX-x)/32)*32+x);xx<Math.min(x+w-5,viewX+VW+35);xx+=32)rect(c,xx,y+5,1,h-10,'#3e3b32')}else{for(let yy=Math.max(y+5,Math.floor((viewY-y)/32)*32+y);yy<Math.min(y+h-5,viewY+VH+35);yy+=32)rect(c,x+5,yy,w-10,1,'#3e3b32')}}
 lane(82,160,40,stockY-180);lane(1722,160,40,stockY-180);lane(82,164,CELLAR_W*16-64,35);
 for(const sec of STOCK_SECTIONS){for(let row=0;row<sec.rows;row++){const first=sec.slots[row*24],last=sec.slots[Math.min(sec.slots.length,(row+1)*24)-1],y=first.y+48;lane(82,y,last.x-82+45,34);for(const a of sec.slots.slice(row*24,(row+1)*24))lane(a.x-13,a.y+12,26,48)}}
 return true
}
function drawCellarLabel(c,p){c.save();c.font='bold 12px Georgia';c.textAlign='center';let w=c.measureText(p.name).width+18;rect(c,p.x-w/2,p.y-17,w,22,'#29261fe8');rect(c,p.x-w/2,p.y-17,w,1,'#b49c65');c.fillStyle='#e8d8ac';c.fillText(p.name,p.x,p.y-2);c.restore()}

function drawCellarPier(c,p){let x=p.x,y=p.y;c.save();c.translate(x,y);csEllipse(c,4,0,23,10,'#15181470');csPoly(c,[[-18,-12],[18,-12],[18,4],[-18,4]],'#4f514a','#292e2c');csPoly(c,[[-13,-45],[13,-45],[13,-11],[-13,-11]],csGrad(c,-13,-35,13,-12,['#a69f88','#77796b','#424945']),'#343e3b');for(let yy=-39;yy<-12;yy+=7){csLine(c,[[-12,yy],[12,yy]],'#474d47',.9);csLine(c,[[-12,yy+1],[12,yy+1]],'#beb6a080',.65)}csPoly(c,[[-18,-48],[18,-48],[18,-40],[-18,-40]],'#777b6c','#b9b19b');csPoly(c,[[-19,-50],[-12,-56],[12,-56],[19,-50],[18,-48],[-18,-48]],'#9b9986','#555a53');csLine(c,[[-9,-28],[0,-19],[9,-28],[0,-36],[-9,-28]],'#c6b281',1);csLine(c,[[0,-36],[0,-19]],'#c6b281',.9);rect(c,-8,-42,16,5,'#8d6c44');rect(c,-7,-39,14,12,'#584832');rect(c,-5,-37,10,8,'#db9e50');rect(c,-3,-36,5,6,'#ffdf8f');rect(c,-1,-39,2,13,'#4a4736');glow(c,0,-32,52,'#e3a6532f');c.restore()}

// Expanded roof geometry uses the original tavern's timber and shingle palette.
// All facets share aligned staggered rows, with seam and fascia highlights.
function csRoofFacet(c,rand,A,B,C,D,cols=7,rows=5,fascia=true,shade=0){
 if(adRoofFacet(c,A,B,C,D,cols,rows,fascia,shade))return;
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],at=(u,t)=>mix(mix(A,B,u),mix(D,C,u),t);
 csPoly(c,[A,B,C,D],'#614433','#322a24');
 for(let r=0;r<rows;r++)for(let j=-1;j<cols;j++){
  let u0=Math.max(0,(j+(r%2)*.5)/cols),u1=Math.min(1,(j+1+(r%2)*.5)/cols);if(u1<=u0)continue;
  const t0=r/rows,t1=(r+1)/rows,tl=at(u0,t0),tr=at(u1,t0),br=at(u1,t1),bl=at(u0,t1),base=['#906342','#755036','#ae7c4c','#805c3d','#62462f','#9d7049'][(j+r+12)%6],col=tone(base,shade);
  csPoly(c,[tl,tr,br,bl],csGrad(c,tl[0],tl[1],bl[0]+.1,bl[1]+.1,[tone(col,17),col,tone(col,-26)]),'#382a22');
  for(let k=1;k<4;k++)csLine(c,[at(u0+(u1-u0)*k*.23,t0+.025),at(u0+(u1-u0)*k*.23,t1-.015)],'#c39b6955',.42);
  csLine(c,[bl,br],'#30261f',.85)
 }
 csPatina(c,[A,B,C,D],rand,160,'#dec095','#2b2821');
 if(fascia){csPoly(c,[D,C,[C[0],C[1]+6],[D[0],D[1]+6]],csGrad(c,0,D[1],0,D[1]+7,['#d5a674','#795335','#3f2d24']),'#372821');csLine(c,[D,C],'#deb485',1.1)}
 csLine(c,[A,B],'#c69b70',1.1)
}
function csRoofExpanded(c,g,rand){
 c.save();if(g.side<0)c.scale(-1,1);
 const facet=(a,b,cc,d,n=7,r=5,f=true,sh=0)=>csRoofFacet(c,rand,a,b,cc,d,n,r,f,sh);
 const ridge=(pts)=>{if(adRoofRidge(c,pts))return;csLine(c,pts,'#39291f',7);csLine(c,pts,'#9a6b43',5);csLine(c,pts.map(([x,y])=>[x,y-1.5]),'#d1a278',1.3);for(let i=0;i<pts.length-1;i++){let [x,y]=pts[i], [xx,yy]=pts[i+1],n=Math.max(1,Math.floor(Math.hypot(xx-x,yy-y)/8));for(let j=1;j<n;j++){let t=j/n,a=x+(xx-x)*t,b=y+(yy-y)*t;csLine(c,[[a-2,b-2],[a+2,b+2]],'#4c382a',.8)}}};
 if(g.roof==='slope'){
  const rad=g.angle*Math.PI/180,dx=30*Math.cos(rad),dy=30*Math.sin(rad),px=-16*Math.sin(rad),py=16*Math.cos(rad),cy=-21;
  // Preserve the panel thickness perpendicular to the eave: steep tiles
  // remain a usable shingle surface instead of collapsing into a thin strip.
  facet([-dx-px,cy-dy-py],[dx-px,cy+dy-py],[dx+px,cy+dy+py],[-dx+px,cy-dy+py],7,5)
 }else if(g.roof==='valley'){
  facet([-32,-43],[0,-23],[0,0],[-35,-20],4,4,true,-15);
  facet([0,-23],[32,-43],[35,-20],[0,0],4,4,true,0);
  csLine(c,[[0,-23],[0,0]],'#352720',3);csLine(c,[[1,-22],[1,-1]],'#bd8e5d',1)
 }else if(g.roof==='round'){
  let outer=[],inner=[];for(let i=0;i<=4;i++){let t=i*Math.PI/8;outer.push([-34+68*Math.sin(t),-6-32*(1-Math.cos(t))]);inner.push([-34+36*Math.sin(t),-36-25*(1-Math.cos(t))])}
  for(let i=0;i<4;i++)facet(inner[i],inner[i+1],outer[i+1],outer[i],2,5,true,i*4-8);
 }else if(g.roof==='hip'){
  facet([-30,-12],[0,-53],[0,-53],[0,-1],4,5,true,-16);
  facet([0,-53],[31,-17],[35,-4],[0,-1],4,5,true,0);ridge([[0,-53],[0,-1]])
 }else if(g.roof==='ridge'){
  let dy=g.angle?17:0;facet([-33,-24-dy],[33,-24+dy],[33,-9+dy],[-33,-9-dy],7,2,false);facet([-33,-24-dy],[33,-24+dy],[33,-38+dy],[-33,-38-dy],7,2,false,-17);ridge([[-33,-24-dy],[33,-24+dy]])
 }else if(g.roof==='gable'){
  facet([-30,-13],[4,-51],[34,-31],[7,-1],5,5);csPoly(c,[[-30,-13],[4,-51],[7,-1]],'#514035','#2b2420');csLine(c,[[-30,-13],[4,-51],[7,-1]],'#bc8c5c',3)
 }else if(g.roof==='junction'||g.roof==='cross'){
  facet([-34,-36],[34,-36],[34,-6],[-34,-6],7,5,false);facet([-15,-58],[15,-58],[15,-20],[-15,-20],3,5,false,-8);if(g.roof==='cross')facet([-15,-20],[15,-20],[15,8],[-15,8],3,4,false);ridge([[-34,-23],[34,-23]]);ridge([[0,-58],[0,g.roof==='cross'?8:-23]])
 }else if(g.roof==='tip'){
  facet([-1,-66],[1,-66],[33,-5],[-33,-5],6,7);csLine(c,[[0,-66],[0,-5]],'#d4a16e',1.5);csEllipse(c,0,-69,3,4,'#a98a53','#352a21')
 }else{
  let w=g.roof==='half'?17:33;facet([-w,-47],[w,-47],[w,-1],[-w,-1],g.roof==='half'?4:7,6,g.roof!=='fill')
 }
 c.restore()
}

// Original cached, shaded miniature illustrations for the Wizard's Tower
// and the kingdom. Different silhouettes, materials and palettes, not icons.
const MYSTIC_PALETTES=[
 ['#493b61','#795a9e','#d4a9f4'],['#543038','#aa5250','#ffbc91'],['#2c3448','#53657a','#a8b6cd'],
 ['#294e68','#589cbb','#c8f2ed'],['#65502e','#b28b4c','#f4d999'],['#345145','#6a9367','#cbdea0']
];
function csMystic(c,g,rand){
 const [dark,mid,light]=MYSTIC_PALETTES[g.palette],metal=csGrad(c,-18,-40,17,-6,['#433527','#b59358','#ead3a0','#766042']),wood=csGrad(c,-20,-30,20,0,['#a57b50','#684a34','#3a2c25']),stone=csGrad(c,-20,-50,20,0,['#b7b2a1','#777b73','#464c4b']),glass=csGrad(c,-13,-36,14,0,[light,mid,dark,'#252b36']);
 const P=(pts,col,stroke='#302d2e')=>csPoly(c,pts,col,stroke),E=(x,y,rx,ry,col,stroke)=>csEllipse(c,x,y,rx,ry,col,stroke),L=(pts,col,w=1)=>csLine(c,pts,col,w),R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},gem=(x,y,w,h)=>{P([[x,y-h],[x+w,y-h*.15],[x+w*.55,y+h*.65],[x-w*.55,y+h*.65],[x-w,y-h*.15]],glass,'#2b3035');P([[x,y-h],[x-w*.45,y],[x,y+h*.65],[x+w*.45,y]],light+'77');L([[x-w*.65,y-h*.2],[x,y-h],[x+w*.5,y-h*.25]],light,1.2)},base=(w=15,y=0)=>{E(1,y,w,5,'#171b1a80');E(0,y-3,w,4,metal,'#3d3328');R(-w+3,y-8,w*2-6,4,dark);E(0,y-8,w-3,3,metal,'#42372b')},rune=(x,y,k=1)=>{L([[x-4*k,y+5*k],[x,y-5*k],[x+4*k,y+5*k],[x-4*k,y+1*k],[x+4*k,y+1*k]],light,.85*k)},bottle=(x,y,w=8,h=23)=>{R(x-3,y-h,6,6,metal);P([[x-3,y-h+5],[x+3,y-h+5],[x+w,y-8],[x+w-1,y],[x-w+1,y],[x-w,y-8]],glass,'#2d3237');L([[x-w+2,y-8],[x-2,y-h+8]],light,.9);R(x-3,y-7,6,3,'#cfbb8b')},book=(x,y,w=24,h=15)=>{P([[x-w/2,y-h],[x,y-h-4],[x+w/2,y-h],[x+w/2,y-2],[x,y],[x-w/2,y-2]],'#d7c497');P([[x-w/2-1,y-h-1],[x,y-h+2],[x+w/2+1,y-h-1],[x+w/2+1,y-5],[x,y-2],[x-w/2-1,y-5]],mid,'#3c2a2b');L([[x,y-h+2],[x,y-2]],light,1);for(let j=0;j<3;j++)L([[x-w/2+3,y-h+3+j*2],[x-3,y-h+4+j*2]],'#d5c49c',.6)},stand=(w=18,h=35)=>{base(w);P([[-w*.4,-7],[w*.4,-7],[w*.30,-h],[ -w*.30,-h]],stone);E(0,-h,w,5,metal,'#5c5346')};
 E(1,1,g.small?12:25,g.small?4:8,'#16191b60');
 switch(g.mystic){
 case 'orb':case 'eye':base(12);E(0,-14,9,4,metal,'#59442c');E(0,-26,12,12,glass,'#252733');E(-4,-30,4,4,light+'aa');if(g.mystic==='eye'){E(0,-26,8,4,light);E(0,-26,2,4,dark)}else{L([[-7,-24],[-2,-21],[4,-24],[7,-29]],light+'b0',.8);for(let i=0;i<6;i++)E(-7+rand()*14,-32+rand()*12,.8,.8,light)}break;
 case 'mirror':base(20);R(-3,-55,6,48,metal);E(0,-39,20,30,metal,'#3b3329');E(0,-39,15,25,glass,'#332f3c');L([[-10,-49],[1,-60],[5,-62]],light,1.5);L([[-9,-30],[9,-49]],light+'99',1);rune(0,-38,1.1);break;
 case 'armillary':case 'orrery':stand(18,18);E(0,-28,23,8,'#302c2d',mid);for(let i=0;i<3;i++){c.save();c.translate(0,-38);c.rotate(i*Math.PI/3);c.beginPath();c.ellipse(0,0,20,9,0,0,Math.PI*2);c.strokeStyle=i===0?'#d4b675':'#947847';c.lineWidth=1.6;c.stroke();c.restore()}E(0,-38,5,5,light,mid);if(g.mystic==='orrery'){E(17,-36,4,4,mid);E(-13,-45,3,3,'#bda16c')}break;
 case 'telescope':base(17);for(let x of [-17,0,17])L([[0,-34],[x,-2]],'#9f7946',3);c.save();c.translate(0,-37);c.rotate(-.6);P([[-21,-7],[20,-5],[20,5],[-21,7]],metal);E(20,0,3,7,glass,'#453c30');R(-24,-8,5,16,dark);R(11,-7,4,14,'#ebcb87');c.restore();break;
 case 'hourglass':base(11);R(-11,-34,22,3,metal);for(let x of [-9,9])R(x,-31,2,22,metal);P([[-7,-31],[7,-31],[2,-22],[7,-13],[-7,-13],[-2,-22]],'#6f9ab372',light);P([[-6,-14],[6,-14],[0,-19]],mid);L([[0,-24],[0,-17]],light,.7);break;
 case 'crystal':for(let i=0;i<5;i++){let x=(i-2)*6;gem(x,-7-(2-Math.abs(i-2))*6,6,12+(2-Math.abs(i-2))*6)}break;
 case 'obelisk':base(18);P([[-11,-8],[-10,-53],[0,-66],[10,-53],[11,-8]],stone);P([[0,-61],[8,-52],[9,-9],[0,-9]],dark);for(let y of [-47,-32,-17])rune(-3,y,.9);break;
 case 'book':book(0,g.palette===0?-9:0,30,21);if(g.palette===0){E(0,-4,14,3,mid+'50');rune(0,-29,.9)}break;
 case 'scroll':for(let i=0;i<3;i++){c.save();c.translate(-7+i*7,-i*3);c.rotate(-.4);R(-5,-20,10,20,'#ceb68a');R(-6,-20,12,3,'#e9d4a7');R(-5,-11,10,3,mid);E(0,-1,5,2,'#ad9065');c.restore()}break;
 case 'staff':base(18);for(let i=0;i<3;i++){let x=-10+i*10;L([[x,0],[x+4,-58]],'#a17b4c',3);gem(x+4,-60,5,8);L([[x-2,-42],[x+5,-42]],light,1)}break;
 case 'cage':case 'lantern':base(12);E(0,-24,10,13,glass);for(let x of [-10,-4,4,10])L([[x*.6,-38],[x,-24],[x*.6,-10]],'#ad8a54',1.5);E(0,-38,9,3,metal);E(0,-23,4,6,light);E(0,-42,3,4,'#49453d','#b8a06c');break;
 case 'retort':base(10);E(-3,-14,11,12,glass,'#314041');L([[1,-24],[3,-32],[18,-28],[20,-21]],light,3);L([[3,-32],[18,-28],[20,-21]],mid,1);E(21,-18,2,3,light);break;
 case 'alembic':case 'distiller':base(23);E(-10,-20,13,16,metal,'#4d3528');P([[-17,-28],[-3,-28],[0,-38],[-20,-38]],metal);L([[-10,-38],[-10,-48],[16,-47],[16,-18]],'#b68c4b',4);L([[-10,-47],[16,-46],[16,-18]],'#ead29d',1);bottle(17,-3,7,17);if(g.mystic==='distiller')for(let i=0;i<5;i++)E(10,-38+i*4,8,2,'#a67c4f','#5b4231');break;
 case 'cauldron':for(let x of [-14,14])L([[x,-7],[x*1.1,1]],'#403d38',4);E(0,-13,22,17,stone,'#262b2a');E(0,-26,22,7,'#222528','#a19b85');E(0,-26,18,5,mid);for(let i=0;i<8;i++)E(-14+rand()*28,-29+rand()*6,1.5,1,light);L([[-19,-29],[-23,-39],[0,-46],[23,-39],[19,-29]],'#817a67',2);break;
 case 'rack':P([[-23,-32],[23,-32],[23,0],[-23,0]],wood);for(let i=0;i<4;i++)bottle(-16+i*10,-4,5,20+(i%2)*5);R(-24,-5,48,5,wood);break;
 case 'flask':bottle(0,0,10,31);break;
 case 'mortar':E(0,-7,13,8,stone,'#3b3c32');E(0,-13,13,4,'#44483c','#a3a58b');E(0,-13,9,2,mid);L([[3,-11],[12,-25]],'#a9a488',5);L([[3,-12],[11,-24]],'#d8d3b8',1);break;
 case 'herbs':for(let i=0;i<7;i++){let x=-13+i*4;L([[0,0],[x,-22]],'#8f8b52',1.5);for(let j=0;j<3;j++)E(x*.7+(j%2?3:-2),-9-j*5,4,2, j%2?light:mid)}L([[-5,-4],[5,-6]],'#b39561',2);break;
 case 'jar':case 'egg':case 'specimen':base(12);E(0,-18,12,17,g.mystic==='egg'?stone:glass,'#2c3234');R(-9,-35,18,4,metal);if(g.mystic==='egg'){for(let i=0;i<13;i++)E(-7+rand()*14,-27+rand()*16,1.5,1,mid)}else if(g.mystic==='specimen'){L([[-3,-7],[4,-13],[-5,-19],[5,-26],[0,-29]],light,3);E(0,-28,4,3,mid)}else R(-6,-20,12,7,'#c7ae79');break;
 case 'lectern':stand(14,30);P([[-22,-42],[22,-42],[16,-28],[-16,-28]],wood);book(0,-31,31,14);break;
 case 'desk':case 'shelf':if(g.mystic==='shelf'){P([[-24,-63],[24,-63],[24,0],[-24,0]],wood);R(-19,-58,38,53,'#292425');for(let y of [-42,-23,-4]){R(-22,y,44,4,metal);for(let i=0;i<7;i++){R(-17+i*5,y-13,4,13,[mid,light,'#895d41','#843e40'][i%4]);R(-17+i*5,y-11,4,1,'#d4b882')}}}else{for(let x of [-19,16])R(x,-27,5,27,wood);P([[-24,-34],[24,-34],[29,-26],[-29,-26]],wood);R(-27,-25,54,6,metal);book(-10,-31,18,10);bottle(13,-30,4,14);R(-15,-17,30,9,wood)}break;
 case 'candles':base(g.small?12:17);for(let i=-1;i<=1;i++){let x=i*10,y=-18-Math.abs(i)*-6-(g.small?0:14);L([[0,-8],[x,y+5]],'#ba9456',2);R(x-2,y-10,4,12,'#d5c6a0');E(x,y-14,3,6,mid);E(x,y-15,1.5,3,light)}break;
 case 'circle':E(0,0,32,27,'#1e252866');for(let r of [29,23,15]){c.beginPath();c.ellipse(0,0,r,r*.84,0,0,Math.PI*2);c.lineWidth=1.4;c.strokeStyle=r===23?light:mid;c.stroke()}for(let i=0;i<8;i++){let a=i*Math.PI/4;rune(Math.cos(a)*24,Math.sin(a)*20,.65)}P([[0,-15],[13,9],[-13,9]],mid+'33',light);break;
 case 'throne':base(24);P([[-21,-6],[-25,-48],[-17,-67],[0,-60],[17,-67],[25,-48],[21,-6]],metal);P([[-17,-14],[-16,-50],[0,-59],[16,-50],[17,-14]],glass);R(-22,-19,44,7,metal);for(let x of [-22,19])R(x,-29,5,27,metal);rune(0,-46,1.4);break;
 case 'crown':base(13);P([[-13,-14],[-15,-29],[-6,-22],[0,-34],[6,-22],[15,-29],[13,-14]],metal);for(let x of [-9,0,9])gem(x,-19,3,4);break;
 case 'sceptre':c.save();c.rotate(.55);L([[0,0],[0,-40]],'#bfa165',3);gem(0,-43,8,10);E(0,-32,6,2,metal);c.restore();break;
 case 'coffer':P([[-18,-20],[18,-20],[18,0],[-18,0]],wood);P([[-18,-20],[-12,-28],[12,-28],[18,-20]],glass);for(let x of [-17,13])R(x,-20,4,20,metal);R(-5,-14,10,9,metal);gem(0,-10,2.5,4);break;
 case 'chalice':case 'bowl':base(10);R(-2,-14,4,10,metal);E(0,-19,12,g.mystic==='bowl'?8:13,metal,'#45392e');E(0,g.mystic==='bowl'?-24:-30,12,4,dark,'#d9c08d');gem(0,-18,2,3);break;
 case 'armor':base(20);R(-2,-56,4,50,wood);E(0,-51,10,12,metal,'#342d29');R(-8,-50,16,3,dark);P([[-19,-38],[-9,-44],[9,-44],[19,-38],[14,-11],[-14,-11]],metal);P([[-9,-39],[9,-39],[6,-16],[-6,-16]],mid);for(let x of [-19,19])E(x,-35,8,6,metal);rune(0,-27,1.1);break;
 case 'statue':base(21);P([[-16,-8],[-10,-46],[0,-57],[10,-46],[16,-8]],stone);E(0,-57,9,12,stone,'#464e4b');P([[-10,-45],[-20,-23],[-11,-28],[-5,-38]],stone);L([[10,-45],[16,-23],[9,-23]],light,2);gem(0,-34,5,7);break;
 case 'raven':case 'dragon':base(16);P([[-5,-8],[-12,-18],[-10,-31],[-2,-43],[6,-40],[10,-30],[6,-10]],stone);P([[-7,-33],[-25,-46],[-18,-22],[-5,-14]],glass);P([[6,-33],[22,-48],[16,-24],[7,-15]],glass);P([[6,-39],[17,-34],[7,-31]],metal);E(5,-38,2,2,light);if(g.mystic==='dragon'){L([[2,-43],[-4,-55],[4,-50]],light,2);L([[4,-10],[20,-6],[24,-15]],mid,4)}break;
 case 'banner':base(12);R(-2,-66,4,60,metal);R(-23,-61,46,3,metal);P([[-19,-57],[19,-57],[19,-13],[0,-3],[-19,-13]],glass);L([[-16,-56],[-16,-15],[0,-7],[16,-15],[16,-56]],'#d0b47c',1.5);rune(0,-33,2);break;
 case 'brazier':stand(16,25);E(0,-29,20,8,metal,'#4b3c2c');E(0,-32,17,5,dark);for(let i=0;i<7;i++){let x=-12+i*4;P([[x-4,-29],[x,-45-rand()*11],[x+4,-31]],i%2?mid:light,'#00000000')}break;
 case 'fountain':base(25);E(0,-8,29,12,stone);E(0,-12,24,9,mid,'#a3a89b');stand(11,32);E(0,-34,14,5,mid);for(let side of [-1,1])L([[0,-52],[side*7,-47],[side*19,-15]],light,2);gem(0,-49,4,7);break;
 case 'pedestal':stand(22,35);for(let y of [-27,-16])rune(0,y,1);E(0,-39,18,6,mid,'#c0bb9f');gem(0,-47,9,13);break;
 case 'arch':base(27);for(let x of [-23,23]){P([[x-6,-5],[x+6,-5],[x+6,-53],[x-6,-53]],stone);for(let y=-45;y<0;y+=10)L([[x-6,y],[x+6,y]],'#444b47',1)}for(let i=0;i<9;i++){let a=Math.PI+i*Math.PI/9,b=a+Math.PI/9;P([[Math.cos(a)*29,-46+Math.sin(a)*29],[Math.cos(b)*29,-46+Math.sin(b)*29],[Math.cos(b)*17,-46+Math.sin(b)*17],[Math.cos(a)*17,-46+Math.sin(a)*17]],stone)}gem(0,-67,5,6);break;
 }
}
function drawCellarStock(c,p){
 const a=STOCK_BY_ID.get(p.decor),count=visibleStockCount(p.decor);if(!a)return;const x=p.x,y=p.y;
 c.save();
 // Empty bays remain visible with a faint specimen silhouette and a zero.
 csEllipse(c,x,y+3,39,11,'#232724','#9f8b5e');
 c.globalAlpha=count?1:.23;drawConstruction(c,{...p,decor:availableStockVariant(p.decor).id,archDrawY:y-(a.g.ground||a.g.angle>=45?25:5)});c.globalAlpha=1;
 c.font='bold 12px Georgia';c.textAlign='center';let label='×'+count.toLocaleString(),w=Math.max(29,c.measureText(label).width+12);
 rect(c,x-w/2,y+8,w,17,count?'#302b23':'#242729');rect(c,x-w/2,y+8,w,1,count?'#d5b475':'#77776d');c.fillStyle=count?'#f9e0a0':'#b0afa2';c.fillText(label,x,y+21);
 c.font='10px Georgia';let name=a.name.replace('Tavern roof edge — ','Roof · ').replace('Carved hexagonal paving block','Hex paving');
 while(name.length>4&&c.measureText(name).width>120)name=name.slice(0,-2)+'…';
 let nw=c.measureText(name).width+8;rect(c,x-nw/2,y+25,nw,15,'#242724e8');c.fillStyle=count?'#f1e6cc':'#aeafa4';c.fillText(name,x,y+36);c.restore()
}

// Original miniature pavement and bridge masters. Identical nominal footprints
// across each family make mixing patterns and snapping contiguous runs possible.
function csInfrastructure(c,g,rand){
 const w=g.w,h=g.d,l=-w/2,t=-h/2,r=w/2,b=h/2,base=g.base,light=g.light,dark=tone(base,-36);
 const R=(x,y,ww,hh,col)=>{c.fillStyle=col;c.fillRect(x,y,ww,hh)},P=(pts,col,stroke='#30352f')=>csPoly(c,pts,col,stroke),L=(pts,col,width=.7)=>csLine(c,pts,col,width);
 const box=(x,y,ww,hh,col=base)=>{R(x,y,ww,hh,tone(col,-29));R(x+.65,y+.65,ww-1.3,hh-1.3,csGrad(c,x,y,x+ww,y+hh,[tone(col,19),col,tone(col,-15)]));L([[x+1,y+hh-1],[x+1,y+1],[x+ww-1,y+1]],tone(col,38),.65)};
 const poly=[[l,t],[r,t],[r,b],[l,b]];
 c.save();csPath(c,poly);c.clip();R(l,t,w,h,dark);
 if(g.bridge){
  if(g.pattern==='plank'||g.pattern==='rope'){
   for(let y=t;y<b;y+=8){box(l,y,w,8,tone(base,Math.floor(rand()*18)-9));for(let j=0;j<6;j++){let x=l+2+rand()*(w-6),yy=y+2+rand()*4;L([[x,yy],[Math.min(r-1,x+5+rand()*10),yy+.3]],tone(base,-24),.45)}for(let x of [l+4,r-4])csEllipse(c,x,y+4,.8,.8,'#302b25')}
  }else if(g.pattern==='grate'){
   R(l,t,w,h,'#23363b');for(let x=l+2;x<r;x+=7){R(x,t,3,h,base);R(x,t,1,h,light)}for(let y=t+2;y<b;y+=8){R(l,y,w,3,base);R(l,y,w,1,light)}
  }else{
   for(let y=t;y<b;y+=12)for(let x=l-(Math.round((y-t)/12)%2)*9;x<r;x+=18)box(x,y,18,12,tone(base,Math.floor(rand()*15)-7));
   if(g.pattern==='rune'){R(-5,t,10,h,tone(base,-22));for(let y=t+7;y<b;y+=13){L([[-3,y+4],[0,y-4],[3,y+4],[-3,y]],light,1);L([[0,y-4],[0,y+4]],light,.7)}}
  }
  // Flush edge bands and rivets; no rail collider interrupts mixed modules.
  for(let x of [l,r-4]){R(x,t,4,h,dark);R(x+.8,t,1.8,h,light);for(let y=t+4;y<b;y+=12)csEllipse(c,x+2,y,.75,.75,'#d1c3a2')}
  if(g.pattern==='rope'){for(let x of [l+5,r-5])for(let y=t;y<b;y+=4)L([[x-1,y],[x+1,y+2]],light,1.4)}
 }else if(g.pattern==='ashlar'){
  for(let y=t;y<b;y+=8)for(let x=l-((y-t)/8%2)*8;x<r;x+=16)box(x,y,16,8,tone(base,Math.floor(rand()*15)-7));
 }else if(g.pattern==='herring'||g.pattern==='chevron'){
  for(let y=t-14;y<b+16;y+=8)for(let x=l-16;x<r+16;x+=16){
   let flip=((y-t+14)/8)%2<1,pts=flip?[[x,y],[x+8,y+8],[x+16,y],[x+8,y-8]]:[[x,y],[x+8,y-8],[x+16,y],[x+8,y+8]];
   P(pts,tone(base,Math.floor(rand()*22)-11));L([pts[0],pts[1],pts[2]],light,.75)
  }
 }else if(g.pattern==='cobble'){
  for(let y=t-4;y<b+4;y+=8)for(let x=l-4;x<r+5;x+=8){let xx=x+((Math.round((y-t+4)/8)%2)*4),yy=y+rand()*1.5;csEllipse(c,xx,yy,4.2,3.7,tone(base,Math.floor(rand()*26)-13),'#44483e');L([[xx-2,yy-2],[xx,yy-3],[xx+2,yy-2]],light,.6)}
 }else if(g.pattern==='check'){
  for(let y=0;y<4;y++)for(let x=0;x<4;x++)box(l+x*8,t+y*8,8,8,(x+y)%2?base:light);
 }else if(g.pattern==='octagon'){
  for(let y=t;y<b;y+=16)for(let x=l;x<r;x+=16){P([[x+4,y],[x+12,y],[x+16,y+4],[x+16,y+12],[x+12,y+16],[x+4,y+16],[x,y+12],[x,y+4]],base);L([[x,y+4],[x+4,y],[x+12,y]],light,1);P([[x+16,y-4],[x+20,y],[x+16,y+4],[x+12,y]],light)}
 }else if(g.pattern==='flag'||g.pattern==='step'){
  if(g.pattern==='step'){P([[-14,-6],[-9,-13],[6,-15],[14,-9],[15,5],[8,14],[-9,13],[-15,5]],csGrad(c,-12,-12,12,13,[light,base,dark]));L([[-12,-6],[-9,-12],[6,-13]],light,1)}
  else{box(l,t,32,32);L([[-16,-3],[-4,-5],[1,6],[16,8]],dark,1.6);L([[2,-16],[-4,-5],[-8,16]],dark,1.1);L([[-15,-2],[-4,-4],[1,7],[16,9]],light,.5)}
 }else{
  box(l,t,32,32);R(l+2,t+2,w-4,1,light);R(l+2,b-3,w-4,1,light);
  if(g.pattern==='rune'){for(let x of [-8,0,8])L([[x-3,8],[x,-9],[x+4,2],[x-3,2]],light,1.2)}
  if(g.pattern==='knot'){for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.beginPath();c.moveTo(0,-13);c.bezierCurveTo(14,-13,14,9,0,9);c.bezierCurveTo(-11,9,-12,-8,0,-8);c.strokeStyle=light;c.lineWidth=1.25;c.stroke();c.restore()}}
  if(g.pattern==='star'){for(let i=0;i<8;i++){let a=i*Math.PI/4;L([[0,0],[Math.cos(a)*12,Math.sin(a)*12]],light,.9);csEllipse(c,Math.cos(a)*12,Math.sin(a)*12,1,1,light)}csEllipse(c,0,0,3,3,light)}
  if(g.pattern==='medallion'){csEllipse(c,0,0,12,12,base,light);csEllipse(c,0,0,9,9,dark,light);P([[0,-8],[4,-3],[8,0],[4,3],[0,8],[-4,3],[-8,0],[-4,-3]],light);P([[0,-4],[4,0],[0,4],[-4,0]],base)}
 }
 csPatina(c,poly,rand,g.bridge?200:110,light,dark);c.restore()
}

// Individual rounded river/field stones, rather than square paving sections.
// Each master gets a deterministic irregular contour, bevel, mineral texture,
// weathered fissures and material-specific surface details.
function csNaturalPaving(c,g,rand){
 const n=22,pts=[],base=g.base,light=g.light,shape=Number(g.key.slice(4))||0,rx=14.2+rand()*1.4,ry=12.8+rand()*2.5,phase=rand()*Math.PI*2;
 for(let i=0;i<n;i++){let a=i*Math.PI*2/n,r=1+.06*Math.sin(a*3+phase)+.045*Math.sin(a*5-phase)+.025*(rand()-.5);pts.push([Math.cos(a)*rx*r,Math.sin(a)*ry*r])}
 const inner=pts.map(([x,y])=>[x*.83-0.25,y*.83-.4]),outline=pts.map(([x,y])=>[x,y+1.3]);
 csEllipse(c,1.3,2.1,rx+.6,ry*.91,'#1d251f55');
 csPoly(c,outline,tone(base,-52),'#292d29');csPoly(c,pts,csGrad(c,-11,-13,10,13,[tone(light,-5),base,tone(base,-36)]),'#41463e');
 csPoly(c,inner,csGrad(c,-11,-12,9,12,[tone(base,38),tone(base,12),base,tone(base,-14)]));
 c.save();csPath(c,inner);c.clip();
 // Layer weathering: irregular, tiny pigment flecks rather than a tiled texture.
 for(let i=0;i<155;i++){let x=(rand()-.5)*30,y=(rand()-.5)*28,r=.2+rand()*.55;csEllipse(c,x,y,r,r*.7,rand()<.55?tone(light,-10)+'55':tone(base,-24)+'66')}
 if(['marble','jasper','slate','sand'].includes(g.pattern)){
  const count=g.pattern==='marble'?3:g.pattern==='slate'?3:2;
  for(let i=0;i<count;i++){let y=-11+i*8+rand()*3,points=[];for(let x=-16;x<=16;x+=3)points.push([x,y+Math.sin(x*.22+i*1.8+phase)*(g.pattern==='marble'?3.5:1.8)+rand()*1.5]);
   csLine(c,points,g.pattern==='marble'?light+'80':tone(base,-26)+'88',g.pattern==='marble'?1.1:.65);
   if(g.pattern==='jasper')csLine(c,points.map(([x,y])=>[x,y+1.2]),light+'44',.7)
  }
 }
 if(g.pattern==='granite'||g.pattern==='obsidian'||g.pattern==='basalt')for(let i=0;i<19;i++){let x=(rand()-.5)*25,y=(rand()-.5)*22,rr=.35+rand()*.5;csPoly(c,[[x-rr,y],[x,y-rr],[x+rr,y],[x,y+rr*.8]],rand()<.5?light+'95':tone(base,-40)+'88')}
 if(g.pattern==='moss')for(let i=0;i<60;i++){let a=phase+rand()*2.8,r=.68+rand()*.4,x=Math.cos(a)*rx*r,y=Math.sin(a)*ry*r;csEllipse(c,x,y,.6+rand()*1,.6+rand()*.55,['#60714a','#788457','#a2a56e','#4e6241'][i%4]+'c0')}
 if(g.pattern==='rune'||g.pattern==='knot'){
  const motif=g.pattern==='knot'?[[0,-7],[6,-3],[6,3],[0,7],[-6,3],[-6,-3],[0,-7],[-3,0],[0,3],[3,0],[0,-3]]:[[-5,5],[-2,-6],[1,4],[-5,-1],[5,-1],[2,-5],[5,5]];
  csLine(c,motif,tone(base,-43),1.3);csLine(c,motif.map(([x,y])=>[x-.25,y-.4]),light+'9c',.55)
 }
 // One or two natural hairline cracks and dark crevices on worn rim.
 for(let i=0;i<2;i++){let a=phase+i*2.3,x=Math.cos(a)*12,y=Math.sin(a)*11;csLine(c,[[x,y],[x*.77-1,y*.76],[x*.48,y*.52+1]],tone(base,-32)+'9c',.55)}
 c.restore();
 csLine(c,pts.filter((p,i)=>i>=10&&i<=16),light+'95',.7);
 csPatina(c,inner,rand,75,light,tone(base,-29))
}
