"use strict";
// Secret entrances are independent of all ordinary loot and existing gate rolls.
const RUNE_SHOP_RATE=.01,SETTLEMENT_RATE=.02,RUNE_SERVICES=3;
GUILD_DATA.runecarver={name:"The Hidden Chisel",zone:"The Hidden Chisel",color:"#aab9ac",arch:"door",chance:RUNE_SHOP_RATE};
GUILD_DATA.kaldhavn={name:"Kaldhavn",zone:"Kaldhavn · Lost Settlement",color:"#bf9970",arch:"door",chance:SETTLEMENT_RATE};
GUILD_PROP_TYPES.push("hiddenCarver","hiddenMerchant","hiddenHerbalist","hiddenInnkeeper","hiddenElder","hiddenInscription","hiddenFixture","hiddenRelic","hiddenResident");
const RUNE_DEFS=[
 {id:"edge",name:"Ironfang",family:"weapon",stat:"damage",base:1.1,scale:.065,rar:.14,cap:8,mat:"iron",color:"#b9aba0"},
 {id:"haste",name:"Swiftwind",family:"weapon",stat:"attack",base:1.6,scale:.025,rar:.09,cap:4,mat:"thread",color:"#a1c2b6"},
 {id:"fury",name:"Bloodroot",family:"weapon",stat:"lifeSteal",base:.45,scale:.009,rar:.035,cap:1.5,mat:"bone",color:"#bd766e"},
 {id:"keen",name:"Hawk's Eye",family:"weapon",stat:"keen",base:.85,scale:.016,rar:.055,cap:2.5,mat:"hide",color:"#c1b480"},
 {id:"fire",name:"Ember Ward",family:"armor",stat:"fireRes",base:1.6,scale:.023,rar:.11,cap:4,mat:"ember",color:"#d68555"},
 {id:"frost",name:"Rime Ward",family:"armor",stat:"frostRes",base:1.6,scale:.023,rar:.11,cap:4,mat:"bone",color:"#9abccf"},
 {id:"poison",name:"Venom Ward",family:"armor",stat:"poisonRes",base:1.6,scale:.023,rar:.11,cap:4,mat:"hide",color:"#9fb16b"},
 {id:"lightning",name:"Storm Ward",family:"armor",stat:"lightningRes",base:1.6,scale:.023,rar:.11,cap:4,mat:"ore",color:"#c8bc80"},
 {id:"nature",name:"Briar Ward",family:"armor",stat:"natureRes",base:1.6,scale:.023,rar:.11,cap:4,mat:"root",color:"#7ea38a"},
 {id:"shadow",name:"Gloom Ward",family:"armor",stat:"shadowRes",base:1.6,scale:.023,rar:.11,cap:4,mat:"thread",color:"#a18abc"},
 {id:"iron",name:"Stoneheart",family:"armor",stat:"armor",base:1.3,scale:.09,rar:.24,cap:12,mat:"iron",color:"#9daeb5"},
 {id:"heart",name:"Mountain's Heart",family:"armor",stat:"stamina",base:.8,scale:.035,rar:.1,cap:4,mat:"gem",color:"#cc9e79"},
 {id:"flow",name:"Stillwater",family:"trinket",stat:"flow",base:.16,scale:.009,rar:.025,cap:.8,mat:"sage",color:"#85b1a9"},
 {id:"clarity",name:"Endless Wellspring",family:"trinket",stat:"capacity",base:2,scale:.1,rar:.3,cap:14,mat:"gem",color:"#8ca6c5"},
 {id:"resolve",name:"Oath of Resolve",family:"trinket",stat:"power3",base:.85,scale:.015,rar:.075,cap:3,mat:"bone",color:"#d0b785"}
];
const RUNE_BY_ID=new Map(RUNE_DEFS.map(d=>[d.id,d]));
const SETTLEMENT_MATERIALS=[
 {id:"dust",grade:1,amount:3,base:420},{id:"iron",grade:2,amount:2,base:1500},
 {id:"hide",grade:2,amount:2,base:1500},{id:"thread",grade:2,amount:2,base:1500},
 {id:"gem",grade:2,amount:1,base:1700},{id:"ember",grade:3,amount:1,base:3500},
 {id:"dust",grade:3,amount:1,base:4200},{id:"ore",grade:3,amount:1,base:3900}
];
const KALDHAVN_RESIDENTS=[
 {name:"Sten Gatewatch",classIndex:2,color:"#87978d",text:"The concealed gate opens only to travelers fortunate enough to discover its seam. Keep the path to our refuge in your memory; the deep is never the same twice."},
 {name:"Svala Copperbraid",classIndex:0,color:"#ab8661",text:"My family once mined the veins above. Here we mend our tools, share our stores, and keep the forge alive. Torfa trades the tools and heirlooms our smiths can spare."},
 {name:"Einar the Archivist",classIndex:6,color:"#a7a78b",text:"The three inscriptions tell how Kaldhavn endured. Elder Arvid will receive any traveler who has witnessed all three."},
 {name:"Hild Rootkeeper",classIndex:1,color:"#859c76",text:"The lamps sustain our moss beds, and the spring nourishes our roots. Yrsa gathers the rarest materials for travelers who can afford them."}
];
const KALDHAVN_INSCRIPTIONS=[
 {title:"The Founding Stone",text:"When the upper valleys froze, the stonefolk carried their fire below. No oath was worth more than the hand that kept it."},
 {title:"The Rootwater Accord",text:"The spring beneath the mountain was never owned. Every family tended its banks, and every traveler drank at its well."},
 {title:"The Last Lantern",text:"When the tunnels fell silent, the elders vowed to tend one unbroken flame. A traveler who bears witness to their three vows may carry the covenant beyond the deep."}
];
function isHiddenKind(k){return k==="runecarver"||k==="kaldhavn"}
function normalizeHidden(s){s.home.hiddenRealms??={shops:0,carvings:0,settlements:0,relic:false};return s}
function hiddenStats(){return save.home.hiddenRealms}
function runeFamily(it){if(it.slot==="Weapon"||it.slot==="Off-hand"&&["berserker","rogue"].includes(it.classId))return "weapon";if(["Necklace","Ring I","Ring II","Relic"].includes(it.slot)||it.slot==="Off-hand"&&it.classId==="cleric")return "trinket";return "armor"}
function runeBonus(it,id=it?.rune){
 let d=RUNE_BY_ID.get(id);if(!d||!it||it.starter||isCosmetic(it)||runeFamily(it)!==d.family)return null;
 let key=d.stat;if(key==="keen")key=it.classId==="sorcerer"?"spellCrit":"crit";
 if(key==="flow")key=MANA_CLASSES.has(it.classId)?"manaRegen":"energy";
 if(key==="capacity")key=MANA_CLASSES.has(it.classId)?"mana":"maxEnergy";
 let amount=Math.round(Math.min(d.cap,d.base+Math.max(0,it.level-1)*d.scale+it.rarity*d.rar)*100)/100;
 return {key,amount,def:d}
}
function effectiveItemStats(it){let b=runeBonus(it);if(!b&&!it?.sockets?.some(Boolean))return it?.stats||{};let values={...(it?.stats||{})};if(b)values[b.key]=(values[b.key]||0)+b.amount;return applySocketStats(it,values)}
function runeDescription(it,id=it?.rune){let b=runeBonus(it,id);return b?b.def.name+" · +"+b.amount+(PERCENT_STATS.has(b.key)?"%":"")+" "+(STAT_NAMES[b.key]||b.key):""}
function runeCost(it,id){let b=runeBonus(it,id);if(!b)return null;let grade=Math.min(5,MAT_GEAR_TIER[it.rarity]||0),amount=2+Math.floor(it.rarity/4),scrap=2+Math.floor(it.rarity/2);
 return {items:[["dust",grade,amount],[b.def.mat,grade,1]],scrap,gold:Math.ceil(1100+it.level*95+it.rarity*it.rarity*140)}
}
function validRuneItem(it){return validGearUpgradeItem(it)&&validHeirloomItem(it)&&validSocketItem(it)&&(it?.rune==null||typeof it.rune==="string"&&!!runeBonus(it))}
function validHiddenSave(s){
 let h=s.home.hiddenRealms,count=n=>Number.isSafeInteger(n)&&n>=0,obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
 if(h!=null&&(!obj(h)||![h.shops,h.carvings,h.settlements].every(count)||typeof h.relic!=="boolean"))return false;
 for(let p of Object.values(s.chars)){
  if(![...p.bag,...(p.cosmeticBag||[]),...Object.values(p.gear),...(p.bank||[]),...Object.values(p.skins||{})].every(validRuneItem))return false;
  for(let run of [p.run,p.frontier?.run].filter(Boolean)){
   if(!run.loot.every(l=>!l.item||validRuneItem(l.item)))return false;
   for(let g of run.props){
    if(![...(g.side?.loot||[])].every(l=>!l.item||validRuneItem(l.item)))return false;
    if(g.type!=="guildGate")continue;
    if(g.stock&&!g.stock.every(q=>validRuneItem(q.item)))return false;
    if(!isHiddenKind(g.kind))continue;
    if(g.hiddenVisited!=null&&typeof g.hiddenVisited!=="boolean"||g.side&&!g.hiddenVisited)return false;
    if(g.kind==="runecarver"){
     if(g.runeCharges!=null&&(!count(g.runeCharges)||g.runeCharges>RUNE_SERVICES)||g.side&&g.runeCharges==null)return false;
    }else{
     if(g.settlementRewarded!=null&&typeof g.settlementRewarded!=="boolean"||g.innRested!=null&&typeof g.innRested!=="boolean")return false;
     if(g.inscriptions!=null&&(!Array.isArray(g.inscriptions)||new Set(g.inscriptions).size!==g.inscriptions.length||!g.inscriptions.every(i=>Number.isInteger(i)&&i>=0&&i<3)))return false;
     if(g.materialSold!=null&&(!Array.isArray(g.materialSold)||new Set(g.materialSold).size!==g.materialSold.length||!g.materialSold.every(i=>Number.isInteger(i)&&i>=0&&i<SETTLEMENT_MATERIALS.length)))return false;
     if(g.settlementRewarded&&g.inscriptions?.length!==3)return false;
     if(g.settlementStock!=null&&(!Array.isArray(g.settlementStock)||g.settlementStock.length!==6||!g.settlementStock.every(q=>obj(q)&&obj(q.item)&&typeof q.item.id==="string"&&typeof q.item.name==="string"&&q.item.classId===p.classId&&slots(CLASSES.find(c=>c.id===p.classId)).includes(q.item.slot)&&count(q.item.level)&&q.item.level>=1&&q.item.level<=1000000&&count(q.item.rarity)&&q.item.rarity<14&&obj(q.item.stats)&&Object.values(q.item.stats).every(Number.isFinite)&&count(q.item.value)&&validRuneItem(q.item)&&count(q.price)&&q.price>0&&typeof q.sold==="boolean")))return false;
     if(g.side&&(!g.settlementStock||!g.inscriptions||!g.materialSold))return false;
    }
   }
  }
 }
 return true
}
function addHiddenRealmsFloor(s,packed){
 s.hiddenRealmsGenerated=true;
 if(packed||player?.frontier||s.home||s.secretKind)return;
 let random=rng(s.seed^0x5e670b91),placement=rng(s.seed^0x30a3cdef);
 for(let [k,rate] of [["runecarver",RUNE_SHOP_RATE],["kaldhavn",SETTLEMENT_RATE]]){
  if(random()>=chaosHiddenRate(s,rate))continue;
  let p=guaranteedGuildGate(s,k,placement);
  s.props.push({...p,id:"hidden-"+k,type:"guildGate",kind:k,hiddenVisited:false});
  if(!s.architecture.some(a=>a.type===p.arch&&Math.hypot(a.x-p.ax,a.y-p.ay)<2))s.architecture.push({x:p.ax,y:p.ay,type:p.arch,variant:0})
 }
}
function hiddenGate(kind=scene?.secretKind){return current==="dungeon"&&scene?.secretKind===kind&&isHiddenKind(kind)&&secretParent?.props.find(p=>p.id===scene.gateId&&p.kind===kind)}
function hiddenNear(type,r=70){return !!scene?.props.some(p=>p.type===type&&dist(p,player)<r)}
function recordHiddenVisit(gate){if(!isHiddenKind(gate.kind)||gate.hiddenVisited)return;gate.hiddenVisited=true;if(gate.kind==="runecarver"){gate.runeCharges=RUNE_SERVICES;hiddenStats().shops++;log("Discovered the Hidden Chisel")}else{hiddenStats().settlements++;log("Discovered Kaldhavn, the Lost Settlement");if(rootGrantOrb("settlement")){log("A Talent Orb was gifted upon discovering Kaldhavn","#b698ed");return true}}}
function settlementStock(parent,gate){
 if(gate.settlementStock)return gate.settlementStock;
 let random=rng(parent.seed^0x6efe1359^(Math.floor((gate.wayRestockAt||0)/604800000))),available=slots(cl),chosen=["Weapon","Chest","Boots","Cloak","Relic"],l=parent.floor;
 let stock=chosen.map(slot=>{let n=random(),r=n<.45?1:n<.83?2:n<.98?3:4,it=makeItem(l,r,slot);return {item:it,price:Math.max(120+l*30,it.value*4),sold:false}});
 let n=random(),r=n<.65?4:n<.9?5:n<.99?6:7,it=makeItem(l,r,available[Math.floor(random()*available.length)]);
 it.name="Kaldhavn "+baseName(it.slot,cl)+" of the Last Lantern";
 stock.push({item:it,price:Math.max(22000+l*400,it.value*32),sold:false});gate.settlementStock=stock;return stock
}
function buildHiddenScene(parent,gate){
 if(gate.kind==="kaldhavn")return buildKaldhavnScene(parent,gate);
 let k=gate.kind,town=k==="kaldhavn",W=town?48:20,H=town?34:17,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),props=[],rooms=[],seed=(parent.seed^(town?0x76b4aa12:0x3a2c8fe0))>>>0;
 const point=(x,y)=>({x:x*32+16,y:y*32+16});
 const carve=(x,y,w,h,wood=false)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){map[j*W+i]=1;floorStyle[j*W+i]=wood?0:1}};
 const room=(name,x,y,w,h,wood=false)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h,wood)},add=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 const fixture=(id,x,y,style,fw=0,fd=0,extra={})=>add(id,"hiddenFixture",x,y,{style,fw,fd,...extra});
 const torch=(id,x,y)=>add(id,"torch",x,y);
 if(!town){
  gate.runeCharges??=RUNE_SERVICES;
  room("Rune archive",3,3,14,10);carve(8,12,4,3,true);
  add("return","guildExit",9,13);add("carver","hiddenCarver",9,6);
  fixture("counter",9,7.2,"runebench",126,24);
  fixture("shelf-west",4,4.2,"books",52,15);fixture("shelf-east",15,4.2,"crystals",52,15);
  fixture("anvil",5,8.5,"anvil",27,18);fixture("tablet",14,8.5,"stone",26,19);
  fixture("rug",9,10,"inlay",0,0,{w:100,h:47,ground:true});
  for(let [j,[x,y]] of [[4,4],[15,4],[4,11],[15,11],[7,5],[12,5]].entries())torch("shop-torch-"+j,x,y)
 }else{
  settlementStock(parent,gate);gate.inscriptions??=[];gate.materialSold??=[];
  room("Hidden gatehouse",2,24,9,7);room("Inn of the Last Lantern",3,11,10,10,true);
  room("Copperbraid dwelling",3,3,5,6,true);room("Rootkeeper dwelling",9,3,5,6,true);carve(5,8,2,3,true);carve(10,8,2,3,true);carve(5,9,7,2,true);
  room("Rootwater Square",15,14,15,14);room("Stoneforged Exchange",33,13,12,10,true);
  room("Rootwater Apothecary",33,25,12,6,true);room("Council of the Deep",16,3,14,8);
  room("Ancestral Archive",34,3,11,7);
  carve(10,26,6,3);carve(12,17,4,3);carve(29,17,5,3);carve(28,26,6,3);carve(21,10,3,5);carve(29,6,6,3);carve(38,9,3,5);
  for(let y=20;y<24;y++)for(let x=20;x<25;x++)map[y*W+x]=3;
  add("return","guildExit",4,27);add("innkeeper","hiddenInnkeeper",7,13.8);add("armorer","hiddenMerchant",39,15.3);add("herbalist","hiddenHerbalist",39,26.4);add("elder","hiddenElder",22,5.5);
  add("resident0","hiddenResident",8,28,{index:0});add("resident1","hiddenResident",6,6.7,{index:1});add("resident2","hiddenResident",37,7,{index:2});add("resident3","hiddenResident",11.5,6.7,{index:3});
  add("lore0","hiddenInscription",17,16,{index:0});add("lore1","hiddenInscription",26,25,{index:1});add("lore2","hiddenInscription",40,5.5,{index:2});
  // Plazas, shop counters, private seating, gardens and archive shelving.
  fixture("dwellingBed1",4,4.6,"bed",33,43);fixture("dwellingBed2",10,4.6,"bed",33,43);
  fixture("dwellingChest1",6.8,4.3,"chest",30,17);fixture("dwellingChest2",12.7,4.3,"chest",30,17);
  fixture("dwellingRug1",5.5,7.5,"inlay",0,0,{ground:true,w:62,h:37});fixture("dwellingRug2",11.5,7.5,"inlay",0,0,{ground:true,w:62,h:37});
  fixture("inncounter",7,15,"counter",115,23);fixture("inncask",4,12.4,"casks",37,20);
  fixture("innfire",11,12.5,"hearth",42,20);fixture("innbench1",5,18.4,"table",47,22);fixture("innbench2",10.5,19.3,"table",47,22);
  fixture("innrug",8,19,"inlay",0,0,{ground:true,w:95,h:69});
  fixture("armcounter",39,16.5,"counter",130,24);fixture("armrack",34.6,14.5,"rack",37,19);fixture("armrack2",43.5,14.5,"rack",37,19);fixture("armforge",43,21,"anvil",36,23);
  fixture("herbcounter",39,27.6,"greenbench",130,23);fixture("plant1",34.2,26,"planter",34,20);fixture("plant2",43.5,26,"planter",34,20);
  fixture("councilrune",22,4.3,"stone",32,21);fixture("councilbench1",17.5,8.8,"bench",44,18);fixture("councilbench2",27.8,8.8,"bench",44,18);
  fixture("councilinlay",22.5,8,"inlay",0,0,{ground:true,w:105,h:55});
  fixture("archiveleft",35.3,4.5,"books",52,15);fixture("archiveright",43.3,4.5,"books",52,15);fixture("archivetable",40,8.5,"runebench",69,23);
  fixture("wellstones",22,19.5,"well",0,0);
  for(let [j,[x,y]] of [[16,23],[28,21],[18,26],[27,16]].entries())fixture("pillar-"+j,x,y,"pillar",19,16);
  for(let [j,[x,y]] of [[4,3.8],[7,3.8],[10,3.8],[13,3.8],[3,25],[9,25],[4,12],[11,12],[4,20],[11,20],[16,15],[28,15],[16,27],[28,27],[34,14],[43,14],[34,22],[43,22],[34,26],[43,26],[17,4],[28,4],[17,10],[28,10],[35,4],[43,4],[35,9],[43,9],[21,13],[31,18],[30,27]].entries())torch("town-torch-"+j,x,y);
 }
 let base=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!base[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>[1,3].includes(base[(y+dy)*W+x+dx]))))map[y*W+x]=2;
 let side=gate.side,s={W,H,map,floorStyle,props,rooms,enemies:[],loot:side?.loot||[],biome:town?1:0,start:town?point(5,27):point(9,12),floor:parent.floor,seed,seen:new Set(side?.seen||[]),home:false,hiddenSanctuary:true,bossDead:false,secretKind:k,gateId:gate.id};
 s.architecture=buildArchitecture(s).filter(a=>["pass"].includes(a.type));return s
}
function hiddenSolid(x,y,r){return !!scene?.hiddenSanctuary&&scene.props.some(p=>p.type==="hiddenFixture"&&p.fw>0&&p.fd>0&&Math.abs(x-p.x)<p.fw/2+r*.7&&Math.abs(y-(p.y-p.fd/2))<p.fd/2+r*.7)}
function eligibleRuneItems(){return [...Object.values(player.gear),...player.bag].filter(it=>it&&!isCosmetic(it)&&!it.starter&&it.classId===cl.id)}
function canPayRune(c){return c&&player.gold>=c.gold&&save.home.materials>=c.scrap&&c.items.every(([id,g,n])=>matCount(id,g)>=n)}
function carveRune(itemId,id){
 let gate=hiddenGate("runecarver"),it=eligibleRuneItems().find(i=>i.id===itemId),cost=it&&runeCost(it,id);
 if(!gate||!hiddenNear("hiddenCarver")||gate.runeCharges<=0||!it||it.rune===id||!canPayRune(cost))return false;
 player.gold-=cost.gold;save.home.materials-=cost.scrap;for(let [mat,g,n] of cost.items)useMat(mat,g,n);
 it.rune=id;gate.runeCharges--;hiddenStats().carvings++;clampResources();persist();notify("Carved "+RUNE_BY_ID.get(id).name+" into "+it.name,4);return true
}
function runeShopPanel(itemId=null){
 let gate=hiddenGate("runecarver");if(!gate||!hiddenNear("hiddenCarver"))return;
 let all=eligibleRuneItems(),it=all.find(i=>i.id===itemId),html=header("Ragna Flintscribe · The Hidden Chisel")+'<div class="profession-banner"><b>Rune carving · '+gate.runeCharges+' / '+RUNE_SERVICES+' engravings remaining</b><small>'+coin(player.gold)+' · '+save.home.materials+' scrap. One permanent rune per item. A new carving replaces the previous rune, never stacks.</small></div><p>Engraving is separate from base affixes. Rune strength depends on item level and rarity. Initiate gear cannot be carved.</p>';
 if(!all.length)html+='<p class="muted">No eligible equipment in your bag or worn gear.</p>';else html+='<label>Select equipment</label><select id="runeItem"><option value="">Choose equipment</option>'+all.map(q=>'<option value="'+esc(q.id)+'" '+(it===q?'selected':'')+'>'+esc(q.name)+' · '+RARITIES[q.rarity][0]+(q.rune?' · '+RUNE_BY_ID.get(q.rune)?.name:'')+'</option>').join('')+'</select>';
 if(it){html+='<div class="recipe-card"><b>'+esc(it.name)+'</b><small>'+esc(itemStatText(it))+'</small><small>'+(it.rune?'One existing rune; replacement consumes a charge.':'Uncarved')+'</small></div><h3>Available carvings</h3>';
 for(let d of RUNE_DEFS.filter(d=>d.family===runeFamily(it))){let cost=runeCost(it,d.id);html+='<div class="recipe-card"><strong style="color:'+d.color+'">'+esc(d.name)+'</strong><small>'+esc(runeDescription(it,d.id))+'</small><small>'+coin(cost.gold)+' · '+cost.scrap+' scrap ('+save.home.materials+' held)</small>'+cost.items.map(([m,g,n])=>'<small>'+esc(matLabel(m,g))+' '+matCount(m,g)+' / '+n+'</small>').join('')+'<button data-carve="'+d.id+'" '+(gate.runeCharges<=0||it.rune===d.id||!canPayRune(cost)?'disabled':'')+'>'+(it.rune===d.id?'Already carved':it.rune?'Replace rune':'Engrave rune')+'</button></div>'}}
 openPanel("runecarver",html);closeButton();if($("runeItem"))$("runeItem").onchange=()=>runeShopPanel($("runeItem").value);
 document.querySelectorAll("[data-carve]").forEach(b=>b.onclick=()=>{if(!it)return;let d=RUNE_BY_ID.get(b.dataset.carve);if(d&&confirm((it.rune?"Replace the current rune with ":"Carve ")+d.name+"? This consumes the listed materials, currency and one charge.")&&carveRune(it.id,d.id))runeShopPanel(it.id)})
}
function settlementVendorNear(){return !!hiddenGate("kaldhavn")&&hiddenNear("hiddenMerchant")}
function settlementPurchase(index){let g=hiddenGate("kaldhavn"),q=g?.settlementStock?.[index];if(!settlementVendorNear()||!q||q.sold||player.gold<q.price||player.bag.length>=PACK_SIZE)return false;player.gold-=q.price;player.bag.push({...q.item,stats:{...q.item.stats}});q.sold=true;persist();notify("Purchased "+q.item.name);return true}
function settlementMerchantPanel(){
 let g=hiddenGate("kaldhavn");if(!g||!settlementVendorNear())return;
 let html=header("Torfa Stonebreaker · Stoneforged Exchange")+'<div class="profession-banner"><b>Heirlooms of Kaldhavn</b><small>Limited stock · '+coin(player.gold)+' · '+player.bag.length+' / '+PACK_SIZE+' pack slots</small></div><button id="settlementSell">Sell equipment / repair</button>';
 for(let [i,q] of g.settlementStock.entries()){let it=q.item,r=RARITIES[it.rarity];html+='<div class="recipe-card"><strong style="color:'+r[1]+'">'+esc(it.name)+'</strong><small>'+r[0]+' · Lv '+it.level+' · '+esc(it.slot)+'</small><small>'+esc(itemStatText(it))+'</small><button data-settlement-buy="'+i+'" '+(q.sold||player.gold<q.price||player.bag.length>=PACK_SIZE?'disabled':'')+'>'+(q.sold?'Sold':'Buy · '+coin(q.price))+'</button></div>'}
 openPanel("settlementShop",html);closeButton();$("settlementSell").onclick=()=>inventoryPanel(null,true);document.querySelectorAll("[data-settlement-buy]").forEach(b=>b.onclick=()=>{if(settlementPurchase(+b.dataset.settlementBuy))settlementMerchantPanel()})
}
function settlementMatPrice(i){return SETTLEMENT_MATERIALS[i].base+scene.floor*(30+SETTLEMENT_MATERIALS[i].grade*15)}
function settlementBuyMat(i){let g=hiddenGate("kaldhavn"),m=SETTLEMENT_MATERIALS[i];if(!g||!hiddenNear("hiddenHerbalist")||!m||g.materialSold.includes(i)||player.gold<settlementMatPrice(i))return false;player.gold-=settlementMatPrice(i);addMat(m.id,m.grade,m.amount);g.materialSold.push(i);persist();notify(matLabel(m.id,m.grade)+" purchased");return true}
function settlementHerbalistPanel(){
 let g=hiddenGate("kaldhavn");if(!g||!hiddenNear("hiddenHerbalist"))return;let html=header("Yrsa Mosskeeper · Rootwater Apothecary")+'<p class="muted">Rare ingredients from old mining tunnels and the underground gardens. Each bundle can be bought only once. '+coin(player.gold)+'</p>';
 for(let [i,m] of SETTLEMENT_MATERIALS.entries())html+='<div class="recipe-card"><strong style="color:'+MATERIAL_GRADES[m.grade][1]+'">'+esc(matLabel(m.id,m.grade))+' × '+m.amount+'</strong><small>In shared material stores: '+matCount(m.id,m.grade)+'</small><button data-settlement-mat="'+i+'" '+(g.materialSold.includes(i)||player.gold<settlementMatPrice(i)?'disabled':'')+'>'+(g.materialSold.includes(i)?'Sold':'Buy · '+coin(settlementMatPrice(i)))+'</button></div>';
 openPanel("settlementSupplies",html);closeButton();document.querySelectorAll("[data-settlement-mat]").forEach(b=>b.onclick=()=>{if(settlementBuyMat(+b.dataset.settlementMat))settlementHerbalistPanel()})
}
function settlementRest(){let g=hiddenGate("kaldhavn"),cost=60+scene.floor*25;if(!g||!hiddenNear("hiddenInnkeeper")||g.innRested||player.gold<cost)return false;player.gold-=cost;g.innRested=true;let st=stat();player.hp=st.hp;player.energy=st.maxEnergy;player.mana=st.mana;player.statuses={};persist();notify("Rested at the Last Lantern",3);return true}
function settlementInnPanel(){let g=hiddenGate("kaldhavn");if(!g||!hiddenNear("hiddenInnkeeper"))return;let cost=60+scene.floor*25;openPanel("settlementInn",header("Bera · Inn of the Last Lantern")+'<p>There is a fire and a bed for anyone who finds our halls. Restores all health, energy and mana once during this visit.</p><button id="settlementRest" '+(g.innRested||player.gold<cost?'disabled':'')+'>'+(g.innRested?'Already rested':'Rest · '+coin(cost))+'</button>');closeButton();$("settlementRest").onclick=()=>{if(settlementRest())settlementInnPanel()}}
function readSettlementStone(p){let g=hiddenGate("kaldhavn"),l=KALDHAVN_INSCRIPTIONS[p.index];if(!g||!l||!scene.props.includes(p)||dist(p,player)>65)return false;
 if(!g.inscriptions.includes(p.index)){g.inscriptions.push(p.index);persist();log("Kaldhavn inscriptions "+g.inscriptions.length+" / 3")}
 openPanel("settlementStone",header(l.title)+'<p>'+esc(l.text)+'</p><div class="profession-banner"><small>'+g.inscriptions.length+' / 3 inscriptions witnessed. Return to Elder Arvid in the council chamber.</small></div>');closeButton();return true
}
function claimSettlementCovenant(){let g=hiddenGate("kaldhavn");if(!g||!hiddenNear("hiddenElder")||g.inscriptions.length!==3||g.settlementRewarded)return false;g.settlementRewarded=true;let first=!hiddenStats().relic;hiddenStats().relic=true;addMat("dust",2,1);addMat("iron",1,2);persist();notify(first?"Kaldhavn Covenant Stone sent to your Hearth!":"Covenant renewed · rare materials awarded",4);return true}
function settlementElderPanel(){
 let g=hiddenGate("kaldhavn");if(!g||!hiddenNear("hiddenElder"))return;
 let html=header("Elder Arvid · Council of the Deep")+'<p>Welcome, wanderer. Our refuge has stood beneath these mountains for generations. Visit the three inscriptions of our founding, our spring, and the last lantern. Carry our covenant back to your own Hearth.</p><h3>Witness the three vows</h3>'+KALDHAVN_INSCRIPTIONS.map((q,i)=>'<div class="recipe-card"><strong>'+esc(q.title)+'</strong><small>'+(g.inscriptions.includes(i)?"Witnessed":"Not yet witnessed")+'</small></div>').join("")+'<p class="muted">Reward: the permanent Kaldhavn Covenant Stone display, one Rare Rune Dust and two Uncommon Deepiron fragments. Only one reward per discovered settlement.</p><button id="settlementClaim" '+(g.inscriptions.length!==3||g.settlementRewarded?'disabled':'')+'>'+(g.settlementRewarded?'Covenant received':'Receive the covenant')+'</button>';
 openPanel("settlementElder",html);closeButton();$("settlementClaim").onclick=()=>{if(claimSettlementCovenant())settlementElderPanel()}
}
function hiddenRealmsPanel(){let h=hiddenStats();openPanel("hiddenRealms",header("Hidden Realms")+'<div class="recipe-card"><strong>The Hidden Chisel</strong><small>'+h.shops+' workshops discovered · '+h.carvings+' runes carved.</small><small>Secret door · 1% chance per new dungeon floor.</small></div><div class="recipe-card"><strong>Kaldhavn · Lost Settlement</strong><small>'+h.settlements+' settlements visited. '+(h.relic?"Covenant Stone displayed in the Vault Relic Gallery.":"Covenant Stone not yet discovered.")+'</small><small>Secret passage · '+(SETTLEMENT_RATE*100)+'% chance per new dungeon floor.</small></div>');closeButton()}
function hiddenPrompt(p){if(p.type==="guildGate"&&isHiddenKind(p.kind))return p.hiddenVisited?"Enter "+GUILD_DATA[p.kind].name:"Inspect concealed stone passage";return {hiddenCarver:"Speak with Ragna Flintscribe",hiddenMerchant:"Browse the Stoneforged Exchange",hiddenHerbalist:"Trade for rare ingredients",hiddenInnkeeper:"Rest at the Last Lantern",hiddenElder:"Speak with Elder Arvid",hiddenInscription:"Read "+KALDHAVN_INSCRIPTIONS[p.index]?.title,hiddenRelic:"Inspect the Covenant Stone",hiddenResident:"Speak with "+KALDHAVN_RESIDENTS[p.index]?.name}[p.type]||""}
function hiddenInteract(p){switch(p.type){case "hiddenCarver":runeShopPanel();return true;case "hiddenMerchant":settlementMerchantPanel();return true;case "hiddenHerbalist":settlementHerbalistPanel();return true;case "hiddenInnkeeper":settlementInnPanel();return true;case "hiddenElder":settlementElderPanel();return true;case "hiddenInscription":readSettlementStone(p);return true;case "hiddenRelic":hiddenRealmsPanel();return true;case "hiddenResident":{let d=KALDHAVN_RESIDENTS[p.index];if(d&&hiddenGate("kaldhavn")&&dist(p,player)<65){openPanel("settlementResident",header(d.name)+'<p>'+esc(d.text)+'</p>');closeButton()}return true}default:return false}}
function drawHiddenStone(c,x,y,owned=true){shadow(c,x,y,20);rect(c,x-20,y-8,40,10,"#2c3237");rect(c,x-17,y-22,34,15,"#666963");rect(c,x-20,y-24,40,5,"#a0987f");if(!owned)return;poly(c,[[x-12,y-25],[x-14,y-50],[x-8,y-59],[x+8,y-59],[x+14,y-50],[x+12,y-25]],"#444c4b");poly(c,[[x-9,y-27],[x-11,y-50],[x-6,y-56],[x+6,y-56],[x+11,y-50],[x+9,y-27]],"#81918a");rect(c,x-1,y-52,2,20,"#c1c7a5");for(let i=0;i<3;i++){rect(c,x-8,y-49+i*6,6,2,"#cadaac");rect(c,x+3,y-46+i*6,5,2,"#cadaac")}}
function drawHiddenProp(c,p){
 let x=p.x,y=p.y;
 if(p.type==="guildGate"&&isHiddenKind(p.kind)){
  // Faint masonry seam, no huge marker on an undiscovered secret.
  let xx=p.ax,yy=p.ay,col=p.hiddenVisited?GUILD_DATA[p.kind].color:"#77796d";
  rect(c,xx-13,yy-27,26,25,"#333538");for(let j=0;j<3;j++){rect(c,xx-12,yy-25+j*8,24,6,j%2?"#535660":"#62636b");rect(c,xx-10+(j%2)*7,yy-24+j*8,1,5,"#363942")}
  rect(c,xx-1,yy-22,2,16,col);rect(c,xx-4,yy-16,8,1,col);if(p.hiddenVisited)glow(c,xx,yy-10,22,col+"33");return true
 }
 if(p.type==="hiddenRelic"){drawHiddenStone(c,x,y,p.owned);return true}
 if(p.type==="hiddenInscription"){if(scene?.kaldhavn){drawKaldhavnInscription(c,p);return true}drawHiddenStone(c,x,y,true);let done=hiddenGate("kaldhavn")?.inscriptions?.includes(p.index);if(done)rect(c,x-5,y-18,10,2,"#c6be88");return true}
 if(p.type==="hiddenResident"){let d=KALDHAVN_RESIDENTS[p.index];if(!d)return true;dwarf(c,x,y,{...CLASSES[d.classIndex],color:d.color},2,0,0,false);c.font="bold 9px Georgia";c.textAlign="center";c.fillStyle="#d9c4a0";c.fillText(d.name,x,y-43);return true}
 if(["hiddenCarver","hiddenMerchant","hiddenHerbalist","hiddenInnkeeper","hiddenElder"].includes(p.type)){
  let styles={hiddenCarver:[6,"#788a82","Ragna Flintscribe"],hiddenMerchant:[5,"#987b5b","Torfa Stonebreaker"],hiddenHerbalist:[1,"#779575","Yrsa Mosskeeper"],hiddenInnkeeper:[0,"#bd9163","Bera"],hiddenElder:[6,"#bbb49a","Elder Arvid"]},[i,col,name]=styles[p.type];
  dwarf(c,x,y,{...CLASSES[i],color:col,beard:p.type==="hiddenElder"?"#d1c8b3":CLASSES[i].beard},2,0,0,false);
  c.font="bold 10px Georgia";c.textAlign="center";c.fillStyle="#e2cda0";c.fillText(name,x,y-44);return true
 }
 if(p.type!=="hiddenFixture")return false;
 let st=p.style;
 if(st==="inlay"){let w=p.w||80,h=p.h||45;rect(c,x-w/2,y-h/2,w,h,"#514b41");rect(c,x-w/2+2,y-h/2+2,w-4,h-4,"#967c53");rect(c,x-w/2+5,y-h/2+5,w-10,h-10,"#465d55");for(let i=-w/2+12;i<w/2-5;i+=16)poly(c,[[x+i,y-5],[x+i+4,y],[x+i,y+5],[x+i-4,y]],"#8b9a79");return true}
 if(["counter","greenbench","runebench"].includes(st)){let w=p.fw||70;shadow(c,x,y,w/2);rect(c,x-w/2,y-17,w,21,"#382c27");rect(c,x-w/2,y-24,w,12,st==="runebench"?"#6b746e":"#8c603d");rect(c,x-w/2+2,y-23,w-4,3,"#b0956c");for(let j=-w/2+5;j<w/2-10;j+=17){rect(c,x+j,y-9,13,8,"#74513d");rect(c,x+j+5,y-7,3,2,"#c3a46a")}
  for(let j=0;j<4;j++){let a=x-w/2+12+j*(w-18)/4;if(st==="greenbench"){rect(c,a,y-32,7,10,"#6a8467");rect(c,a+1,y-34,5,3,"#b0c18e")}else if(st==="runebench"){rect(c,a,y-30,10,7,"#59615e");rect(c,a+2,y-29,2,5,"#b5c5ac");rect(c,a+2,y-27,6,1,"#b5c5ac")}else{rect(c,a,y-29,9,6,"#b59872");rect(c,a+1,y-30,7,2,"#d4c0a0")}}return true}
 if(st==="well"){for(let dx of [-51,51])rect(c,x+dx-7,y-9,14,7,"#92968c");return true}
 if(st==="stone"){drawHiddenStone(c,x,y,true);return true}
 if(st==="pillar"){prop(c,x,y,"pillar",1,clock);return true}
 let type={books:"shelf",crystals:"cabinet",casks:"cask",hearth:"fireplace",table:"table",bench:"bench",rack:"rack",planter:"plant",anvil:"anvil",bed:"bed",chest:"chest"}[st]||"shelf";
 innFixture(c,{...p,type,variant:st==="crystals"?5:2,size:p.fw?Math.max(32,p.fw):40,visual:st==="books"?"shelfAlt":undefined},clock);
 if(st==="hearth")glow(c,x,y-16,47,"#fdb56c55");return true
}
function addHiddenRelic(add){add("hiddenRelic",107,32,55,44,17,{id:"kaldhavnCovenant",owned:hiddenStats().relic})}
