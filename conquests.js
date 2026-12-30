"use strict";
// Legends of the Deep: append-only IDs preserve all existing bestiary records.
const LEGENDS=[
 {name:"Hroth, the Hollow Crown",trophy:"Hollow Crown",shape:"dwarf",color:"#bba46b",element:"shadow",attack:"slam",hp:3.4,damage:1.28,speed:.78,pattern:"Grave seals erupt in a cross."},
 {name:"Skarn, the Thunderheart",trophy:"Thunderheart Core",shape:"golem",color:"#b0aa81",element:"lightning",attack:"slam",hp:3.7,damage:1.20,speed:.67,pattern:"A rolling ring of thunder strikes."},
 {name:"Veyra, the Ash Widow",trophy:"Widow's Fang",shape:"spider",color:"#9a7159",element:"poison",attack:"poison",hp:3.0,damage:1.19,speed:1.04,pattern:"Lingering poison pools spread across the chamber."},
 {name:"Grimnar, the Rimefang",trophy:"Rimefang Pelt",shape:"wolf",color:"#9aafb5",element:"frost",attack:"charge",hp:3.0,damage:1.30,speed:1.18,pattern:"A freezing rush leaves a trail of ice."},
 {name:"Myr, the Eyeless",trophy:"Eye of the Unseen",shape:"hood",color:"#9b83ba",element:"shadow",attack:"ranged",hp:3.1,damage:1.25,speed:.84,pattern:"Delayed shadow echoes target your last position."},
 {name:"Uldrak, the Emberbound",trophy:"Emberbound Heart",shape:"golem",color:"#bb7756",element:"fire",attack:"slam",hp:3.5,damage:1.32,speed:.73,pattern:"Fire erupts in a widening fan."}
];
const VAULTS=[
 {id:"vaultKings",name:"Vault of Kings",relic:"Crown of the First Jarl",key:"Kingly Seal",color:"#c7a35e",element:"lightning",shape:"dwarf",guardian:"The Gilded Sentinel",attack:"slam",biome:0},
 {id:"vaultAncestors",name:"Vault of Ancestors",relic:"Ancestor's Rune Tablet",key:"Ancestral Seal",color:"#8cb3ad",element:"frost",shape:"golem",guardian:"The Oathkeeper",attack:"frost",biome:2},
 {id:"vaultMagi",name:"Vault of Magi",relic:"Astral Orrery",key:"Astral Seal",color:"#b09acb",element:"shadow",shape:"hood",guardian:"The Starless Savant",attack:"ranged",biome:4},
 {id:"vaultFallen",name:"Vault of the Fallen",relic:"Broken Standard",key:"Ashen Seal",color:"#b87e68",element:"fire",shape:"skeleton",guardian:"The Last Captain",attack:"slam",biome:3},
 {id:"vaultWild",name:"Vault of the Wild",relic:"Antler of the Elder Grove",key:"Verdant Seal",color:"#91b17b",element:"nature",shape:"wolf",guardian:"The Briar Warden",attack:"charge",biome:1}
];
const LEGEND_RATE=.03,VAULT_RATE=.03,LEGEND_FIRST=ENEMIES.length;
LEGENDS.forEach((l,i)=>ENEMIES.push({id:LEGEND_FIRST+i,...l,tier:2}));
const GUARDIAN_FIRST=ENEMIES.length;
VAULTS.forEach((v,i)=>{ENEMIES.push({id:GUARDIAN_FIRST+i,name:v.guardian,shape:v.shape,color:v.color,hp:3.7,damage:1.37,speed:.84,attack:v.attack,tier:2});GUILD_DATA[v.id]={name:v.name,zone:v.name,color:v.color,arch:"door",chance:VAULT_RATE/VAULTS.length}});
GUILD_PROP_TYPES.push("vaultChest","conquestDisplay","conquestLedger","conquestMonument");
function vaultIndex(k){return VAULTS.findIndex(v=>v.id===k)}
function isVault(k){return vaultIndex(k)>=0}
function legendIndex(e){let n=e.type-LEGEND_FIRST;return n>=0&&n<LEGENDS.length?n:-1}
function guardianIndex(e){let n=e.type-GUARDIAN_FIRST;return n>=0&&n<VAULTS.length?n:-1}
function conquestEnemy(e){return legendIndex(e)>=0||guardianIndex(e)>=0}
function normalizeConquests(s){s.home.conquests??={legends:Array(LEGENDS.length).fill(0),vaults:Array(VAULTS.length).fill(0),keys:Array(VAULTS.length).fill(0)};return s}
function validConquests(s){
 let h=s.home.conquests,counts=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isSafeInteger(v)&&v>=0);
 if(h!=null&&(!counts(h.legends,LEGENDS.length)||!counts(h.vaults,VAULTS.length)||!counts(h.keys,VAULTS.length)))return false;
 for(let p of Object.values(s.chars))for(let r of [p.run,p.frontier?.run].filter(Boolean))for(let g of r.props.filter(p=>p.type==="guildGate"&&isVault(p.kind))){
  if(g.unlocked!=null&&typeof g.unlocked!=="boolean"||g.side&&!g.unlocked||r===p.run&&p.secretActive===g.id&&!g.unlocked)return false;
 }
 return true
}
function validVaultKey(l){return l.type==="vaultKey"&&Number.isInteger(l.keyIndex)&&l.keyIndex>=0&&l.keyIndex<VAULTS.length}
function conquestCounts(){return save.home.conquests}
function addConquestFloor(s,packed){
 // One seeded roll per new forward floor. Loading/revisiting does not reroll.
 s.conquestsGenerated=true;if(packed||player?.frontier||s.home||s.secretKind)return;
 let roll=rng(s.seed^0x65a8fd3b),place=rng(s.seed^0x2e457b3d);
 if(roll()<LEGEND_RATE){let i=Math.floor(roll()*LEGENDS.length),p=guildFloorPoint({...s,rooms:s.rooms.filter((r,j)=>j!==15)},place,160);if(p){let e=makeEnemy(ENEMIES[LEGEND_FIRST+i],p,s.floor,"wandering-legend-0");e.element=LEGENDS[i].element;e.enemyRarity=4;s.enemies.push(e)}}
 if(roll()<chaosHiddenRate(s,VAULT_RATE)){let i=Math.floor(roll()*VAULTS.length),v=VAULTS[i],p=guaranteedGuildGate(s,v.id,place);s.props.push({...p,id:"ancientVault",type:"guildGate",kind:v.id,unlocked:false});if(!s.architecture.some(a=>a.type===p.arch&&Math.hypot(a.x-p.ax,a.y-p.ay)<2))s.architecture.push({x:p.ax,y:p.ay,type:p.arch,variant:0})}
}
function conquestReward(e){
 if(scene.secretKind)return;let i=legendIndex(e),d=ENEMIES[e.type],c=conquestCounts();
 if(i>=0){let first=c.legends[i]===0;c.legends[i]++;dropGear(e,.65);notify(first?LEGENDS[i].trophy+" sent to the Hall of Conquests!":d.name+" defeated again!",4);log(first?"New trophy: "+LEGENDS[i].trophy:"Legend defeated • "+d.name)}
 // Key chances don't depend on Magic Find; equipment rolls remain unchanged.
 let chance=i>=0?.20:d.tier===3?.015:d.tier===2?.0015:.0001;
 if(!player.frontier&&Math.random()<chance){let keyIndex=integer(0,VAULTS.length-1);drop(e.x,e.y,"vaultKey",{keyIndex,wait:.8});notify(VAULTS[keyIndex].key+" dropped!",4)}
}
function takeVaultKey(l){if(!validVaultKey(l))return false;conquestCounts().keys[l.keyIndex]++;log(VAULTS[l.keyIndex].key+" added to shared key ring");notify("Ancient vault key recovered!",3);return true}
function vaultCanEnter(p,restore){
 let i=vaultIndex(p.kind);if(i<0)return true;
 if(p.unlocked)return true;if(restore)return false;
 if(conquestCounts().keys[i]<1){notify("Requires "+VAULTS[i].key,3);return false}
 conquestCounts().keys[i]--;p.unlocked=true;log(VAULTS[i].key+" consumed");return true
}
function buildVaultScene(parent,gate){
 let i=vaultIndex(gate.kind),v=VAULTS[i],W=43,H=33,map=new Uint8Array(W*H),props=[],rooms=[],enemies=[],loot=[],seed=(parent.seed^Math.imul(i+1,0x2a9f391))>>>0;
 const point=(x,y)=>({x:x*32+16,y:y*32+16}),carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++)map[j*W+k]=1},room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)},add=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 room("Seal vestibule",3,24,9,6);room("Hall of trials",16,21,12,9);room("Guardian's chamber",30,10,10,12);room("Relic sanctum",15,3,12,12);
 carve(11,26,6,3);carve(27,24,9,3);carve(34,21,3,4);carve(26,10,5,3);
 // Distinct colored masonry, a dedicated treasury, and dangerous but avoidable traps.
 add("return","guildExit",5,27);add("vault-prize","vaultChest",21,6,{kind:v.id});
 for(let [j,[x,y]] of [[13,27],[20,25],[26,23],[35,23],[34,13],[28,11]].entries())add("vault-trap-"+j,"guildTrap",x,y,{trap:(j+i)%3,hard:true});
 for(let [j,[x,y]] of [[4,25],[10,25],[17,22],[26,22],[31,11],[38,11],[31,20],[38,20],[16,4],[25,4],[16,13],[25,13]].entries())add("vault-torch-"+j,"torch",x,y);
 for(let [j,[x,y]] of [[17,6],[24,6],[17,12],[24,12]].entries())add("vault-hoard-"+j,"guildTreasure",x,y,{silver:(i+j)%2===0});
 // Original themed monuments lend each vault its own identity.
 for(let [j,[x,y]] of [[31,12],[38,12],[31,20],[38,20],[17,5],[25,5]].entries())add("vault-monument-"+j,"conquestMonument",x,y,{index:i,collection:"vault",kind:v.id});
 let g=makeEnemy(ENEMIES[GUARDIAN_FIRST+i],point(35,16),parent.floor,"vault-guardian");g.element=v.element;g.enemyRarity=2;enemies.push(g);
 const supporting=[[19,20,17],[4,15,23],[16,22,10],[14,19,21],[7,13,20]][i];
 for(let [j,[x,y]] of [[20,24],[25,27],[32,19]].entries())enemies.push(makeEnemy(ENEMIES[supporting[j]],point(x,y),parent.floor,"vault-watch-"+j));
 let base=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!base[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>base[(y+dy)*W+x+dx]===1)))map[y*W+x]=2;
 let side=gate.side;if(side){enemies=side.enemies;loot=side.loot;for(let p of props)if(side.spent.includes(p.id))p.used=true;for(let e of enemies)if(!e.dead&&(e.aggro||e.wind>0||e.hp<e.max)){e.hp=e.max;e.x=e.originX;e.y=e.originY;e.aggro=false;e.wind=0;e.intent=null;e.charge=null}}
 for(let e of enemies)upgradeEnemy(e,seed);
 let s={W,H,map,props,rooms,enemies,loot,biome:v.biome,start:point(6,27),floor:parent.floor,seed,seen:new Set(side?.seen||[]),home:false,bossDead:false,secretKind:gate.kind,gateId:gate.id};
 s.architecture=buildArchitecture(s);return s
}
function openVaultChest(p){
 let i=vaultIndex(scene.secretKind);if(i<0||p.used||!scene.props.includes(p))return false;
 if(inCombat()||scene.enemies.some(e=>!e.dead)){notify("Defeat every vault guardian and sentry first",3);return false}
 p.used=true;let c=conquestCounts(),first=c.vaults[i]===0;c.vaults[i]++;let v=VAULTS[i];
 // Guaranteed Epic+ prize, two normal rolls and a chance at a blueprint.
 drop(p.x,p.y,"gear",{item:makeItem(scene.floor,Math.max(4,rollGearRarity(stat().find,.85)),pick(slots(cl)))});for(let n=0;n<2;n++)dropGear({...p,level:scene.floor},.25);if(first||Math.random()<.45){let slot=pick(slots(cl)),rarity=Math.max(2,rollGearRarity(stat().find,.8,true));drop(p.x,p.y,"recipe",{recipe:{id:uid(),slot,rarity,level:scene.floor,classId:cl.id,name:PREFIX[rarity]+" "+baseName(slot,cl)}})}
 drop(p.x,p.y,"currency",{amount:Math.round((scene.floor+4)*75)});drop(p.x,p.y,"material",{amount:2});
 drop(p.x,p.y,"ingredient",{ingredient:REGIONS[v.biome].mat,grade:Math.max(1,qualityGrade("mining",scene.floor)),amount:2});
 burst(p.x,p.y-12,v.color,24);notify(first?v.relic+" sent to your Hearth!":v.name+" plundered!",4);log(first?"New vault relic: "+v.relic:"Vault rewards released");persist();return true
}
// A predictable tell and recovery window, with no unavoidable screen-wide damage.
function planConquestAttack(e,d,forceSpecial=false){
 if(!conquestEnemy(e))return false;e.conquestTurns=(e.conquestTurns||0)+1;if(!forceSpecial&&e.conquestTurns%3!==1)return false;
 let i=legendIndex(e),g=guardianIndex(e),k=i>=0?i:[0,3,4,5,2][g],x=player.x,y=player.y,dx=x-e.x,dy=y-e.y,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n;
 e.wind=1.02;e.intent={kind:"conquest",time:1.02,aim:{x:ux,y:uy},range:170,x,y};e.cd=3.4;
 const add=(a,b,r,delay,life=.25,mul=1.03,type="blast")=>{enemyHazard(a,b,r,delay,life,e.damage*mul,d.color,type,e.element,e.level);hazards[hazards.length-1].caster=e.id};
 if(k===0){add(x,y,33,1.04);for(let [a,b] of [[44,0],[-44,0],[0,44],[0,-44]])add(x+a,y+b,24,1.40)}
 if(k===1){add(e.x,e.y,47,1.05);for(let j=0;j<4;j++){let a=j*Math.PI/2;add(e.x+Math.cos(a)*73,e.y+Math.sin(a)*73,25,1.58)}}
 if(k===2){add(x,y,34,1.03,2.4,.88,"poison");add(x-uy*48,y+ux*48,27,1.6,2.3,.8,"poison");add(x+uy*48,y-ux*48,27,1.6,2.3,.8,"poison")}
 if(k===3){for(let j=0;j<3;j++)add(x+ux*(j-1)*46,y+uy*(j-1)*46,26,1.02+j*.27)}
 if(k===4){add(x,y,32,1.05);add(x+uy*45,y-ux*45,27,1.52);add(x-uy*45,y+ux*45,27,1.83)}
 if(k===5){for(let j=-1;j<=1;j++)add(x-uy*j*44,y+ux*j*44,28,1.02+Math.abs(j)*.36)}
 return true
}
function addConquestDisplays(add){
 const c=conquestCounts();
 // Compact, wall-backed cabinetry leaves every route through the gallery clear.
 const legendX=[91.5,95.1,98.7,104.3,107.9,111.5],vaultX=[91.5,96.5,101.5,106.5,111.5];
 LEGENDS.forEach((l,i)=>add("conquestDisplay",legendX[i],6.9,52,50,22,{index:i,collection:"legend",owned:c.legends[i]>0}));
 VAULTS.forEach((v,i)=>add("conquestDisplay",vaultX[i],24.9,52,50,22,{index:i,collection:"vault",owned:c.vaults[i]>0}));
 add("conquestLedger",90.5,18.5,37,30,12,{id:"conquest-ledger"});
 for(let y of [8.8,18.8,26.8,35.8])for(let x of [89.65,112.35])add("torch",x,y,26,0,0);
 for(let [x,y] of [[86.5,11.5],[99.5,21.5]])add("threshold",x,y,90,0,0,{w:90,ground:true,vertical:x===86.5});
}
function conquestPrompt(p){if(p.type==="vaultChest")return "Unseal the ancient treasury";if(p.type==="conquestLedger")return "Read the conquest ledger";if(p.type==="conquestDisplay"){let t=p.collection==="legend"?LEGENDS[p.index].trophy:VAULTS[p.index].relic;return p.owned?"Inspect "+t:"Empty display · "+t;}if(p.type==="guildGate"&&isVault(p.kind)){let v=VAULTS[vaultIndex(p.kind)];return p.unlocked?"Enter "+v.name:"Unlock "+v.name+" · "+v.key}}
function conquestPanel(){
 let c=conquestCounts(),l=c.legends.filter(n=>n>0).length,v=c.vaults.filter(n=>n>0).length;
 let html=header("Hall of Conquests")+'<div class="profession-banner"><b>'+ (l+v)+' / '+(LEGENDS.length+VAULTS.length)+' trophies displayed</b><small>Shared by all seven dwarves. Visit the new wing east of the Hall of Sagas.</small></div><h3>Wandering legends · '+l+' / '+LEGENDS.length+'</h3>'+LEGENDS.map((d,i)=>'<div class="recipe-card"><strong style="color:'+d.color+'">'+esc(d.name)+'</strong><small>'+esc(d.pattern)+'<br>'+ (c.legends[i]?'Trophy: '+esc(d.trophy)+' · '+c.legends[i]+' slain':'Trophy not yet earned')+'</small></div>').join('')+'<h3>Ancient vaults · '+v+' / '+VAULTS.length+'</h3><p class="muted">Each matching seal opens one ancient vault; unlocked doors remain open for that expedition. Keys are shared between characters.</p>'+VAULTS.map((d,i)=>'<div class="recipe-card"><strong style="color:'+d.color+'">'+esc(d.name)+'</strong><small>'+esc(d.key)+' × '+c.keys[i]+' · '+c.vaults[i]+' cleared<br>'+(c.vaults[i]?esc(d.relic)+' displayed':'Relic not yet recovered')+'</small></div>').join('');
 openPanel("conquests",html);closeButton()
}
function conquestSummary(){let c=conquestCounts();return '<div class="recipe-card"><strong>Hall of Conquests</strong><small>'+ (c.legends.filter(Boolean).length+c.vaults.filter(Boolean).length)+' / 11 trophies · '+c.keys.reduce((a,b)=>a+b,0)+' ancient keys</small><button id="viewConquests">Conquest ledger</button></div>'}
function drawConquestInlay(c,p){/* No oversized floor platforms. */}
function drawConquestProp(c,p){
 let x=p.x,y=p.y;
 if(p.type==="guildGate"&&isVault(p.kind)){let v=VAULTS[vaultIndex(p.kind)];rect(c,p.ax-12,p.ay-28,24,6,"#40382f");rect(c,p.ax-10,p.ay-27,20,3,v.color);poly(c,[[p.ax,p.ay-23],[p.ax+5,p.ay-17],[p.ax,p.ay-11],[p.ax-5,p.ay-17]],p.unlocked?"#d4c9aa":v.color);rect(c,p.ax-1,p.ay-17,2,5,"#221f24");return true}
 if(p.type==="vaultChest"){let v=VAULTS[vaultIndex(p.kind)];prop(c,x,y,"chest",2,clock);rect(c,x-13,y-21,26,3,v.color);rect(c,x-4,y-17,8,7,"#ab8b4d");rect(c,x-1,y-15,2,4,"#211e20");glow(c,x,y-14,36,v.color+"35");return true}
 if(p.type==="conquestLedger"){shadow(c,x,y,16);rect(c,x-10,y-23,20,24,"#684630");rect(c,x-13,y-26,26,7,"#9f7445");rect(c,x-16,y-35,32,13,"#332b26");poly(c,[[x-14,y-33],[x-2,y-35],[x,y-31],[x+2,y-35],[x+14,y-33],[x+14,y-24],[x,y-22],[x-14,y-24]],"#cfb991");for(let j=0;j<3;j++){rect(c,x-11,y-32+j*3,8,1,"#86785b");rect(c,x+3,y-32+j*3,8,1,"#86785b")}return true}
 if(p.type==="conquestMonument"){let v=VAULTS[p.index];shadow(c,x,y,15);rect(c,x-15,y-6,30,8,"#292c31");rect(c,x-12,y-35,24,31,"#50515a");rect(c,x-14,y-38,28,5,"#77767b");rect(c,x-8,y-31,4,20,"#77767b");poly(c,[[x,y-31],[x+8,y-21],[x,y-11],[x-8,y-21]],v.color);rect(c,x-1,y-26,2,10,"#292c31");return true}
 if(p.type!=="conquestDisplay")return false;
 let a=p.collection==="legend"?LEGENDS:VAULTS,d=a[p.index],col=d.color;shadow(c,x,y,22);
 // Full-height oak cabinet: recessed charcoal backing, bronze inlay, fitted lower doors.
 rect(c,x-27,y-72,54,73,"#211b1b");vhOak(c,x-25,y-70,50,69,"#694832",p.index,true);
 rect(c,x-21,y-64,42,39,"#292b2c");rect(c,x-19,y-62,38,35,"#394041");
 rect(c,x-23,y-25,46,3,"#c69a60");rect(c,x-23,y-22,46,2,"#38271e");
 for(let k of [-20,1]){vhOak(c,x+k,y-19,19,16,"#6c4a33",p.index,true);vhCarve(c,x+k+2,y-17,15,10,"#8a633f",true);rect(c,x+k+8,y-7,3,2,"#b19a72")}
 rect(c,x-27,y-70,54,4,"#ad8050");rect(c,x-27,y-2,54,3,"#382c24");
 for(let k of [-23,23]){rect(c,x+k-1,y-66,3,42,"#9b764e");rect(c,x+k-2,y-66,5,4,"#c6a064")}
 rect(c,x-8,y-68,16,3,p.owned?col:"#aa8b5b");
 if(!p.owned){rect(c,x-9,y-29,18,2,"#827354");return true}
 // Individual silhouettes, not recolors of a single trophy.
 c.save();c.translate(x,y-26);
 const gem=(xx,yy,w,h,color)=>poly(c,[[xx,yy-h],[xx+w,yy],[xx,yy+h],[xx-w,yy]],color);
 const bar=(xx,yy,w,h,color)=>rect(c,xx,yy,w,h,color);
 if(p.collection==="legend"){switch(p.index){
 case 0:poly(c,[[-19,-4],[-20,-23],[-10,-13],[-6,-30],[0,-19],[6,-30],[10,-13],[20,-23],[19,-4]],col);bar(-15,-8,30,4,"#645037");gem(0,-11,5,6,"#8b667c");break;
 case 1:gem(0,-17,16,23,"#555c62");gem(0,-17,11,18,col);poly(c,[[2,-34],[-7,-16],[2,-16],[-3,-2],[12,-23],[3,-23]],"#f6e0a0");break;
 case 2:poly(c,[[-14,-5],[-17,-26],[-8,-38],[2,-30],[-2,-14],[9,-4],[3,0]],col);poly(c,[[2,-6],[9,-22],[8,-36],[16,-27],[16,-13],[8,0]],"#d1b598");break;
 case 3:poly(c,[[-20,-12],[-18,-28],[-10,-24],[-5,-32],[5,-32],[10,-24],[18,-28],[21,-12],[13,-1],[-13,-1]],col);poly(c,[[-9,-21],[9,-21],[5,-6],[-5,-6]],"#596974");bar(-9,-21,4,3,"#a7e5ef");bar(5,-21,4,3,"#a7e5ef");break;
 case 4:poly(c,[[-20,-18],[-10,-29],[10,-29],[20,-18],[10,-7],[-10,-7]],"#4c405e");gem(0,-18,12,10,col);gem(0,-18,4,8,"#2e203c");break;
 case 5:poly(c,[[-14,-27],[-5,-29],[0,-20],[7,-31],[16,-25],[18,-15],[0,0],[-18,-15]],"#7a4036");gem(0,-15,9,14,"#d0804b");gem(1,-14,4,8,"#f5c37c");break;
 }}else{switch(p.index){
 case 0:poly(c,[[-20,-5],[-19,-25],[-8,-15],[0,-33],[8,-15],[19,-25],[20,-5]],col);bar(-21,-7,42,5,"#786442");for(let j=-12;j<=12;j+=12)gem(j,-12,4,4,"#c36352");break;
 case 1:bar(-16,-35,32,34,"#535f65");bar(-13,-32,26,28,col);for(let j=0;j<3;j++){bar(-6,-28+j*8,2,7,"#45565a");bar(-6,-28+j*8,11,2,"#405256")}break;
 case 2:c.strokeStyle=col;c.lineWidth=3;for(let a of [0,.8,-.8]){c.beginPath();c.ellipse(0,-18,20,8,a,0,Math.PI*2);c.stroke()}gem(0,-18,7,8,"#d6c8e5");bar(-2,-7,4,7,col);break;
 case 3:bar(-2,-38,4,38,"#9e9077");poly(c,[[2,-35],[19,-29],[14,-7],[8,-15],[2,-9]],col);poly(c,[[4,-28],[13,-24],[7,-18]],"#c4b08c");break;
 case 4:poly(c,[[-4,0],[-6,-14],[-18,-25],[-19,-38],[-12,-31],[-10,-24],[-8,-35],[-4,-23],[0,-15],[4,-23],[8,-35],[10,-24],[12,-31],[19,-38],[18,-25],[6,-14],[4,0]],col);break;
 }}
 c.restore();return true
}
function drawConquestEnemy(c,e,scale){if(!conquestEnemy(e))return;let i=legendIndex(e),col=i>=0?"#d3a35f":VAULTS[guardianIndex(e)].color;c.save();c.strokeStyle=col;c.lineWidth=2;c.setLineDash([3,3]);c.beginPath();c.ellipse(e.x,e.y-1,17*scale,8*scale,0,0,Math.PI*2);c.stroke();c.setLineDash([]);for(let j=0;j<3;j++)rect(c,e.x-8+j*7,e.y-48*scale,4,4,col);c.restore()}
function drawVaultKey(c,l){let col=VAULTS[l.keyIndex].color;glow(c,l.x,l.y-6,19,col+"55");rect(c,l.x-6,l.y-11,8,7,col);rect(c,l.x-4,l.y-9,4,3,"#272631");rect(c,l.x,l.y-7,11,3,col);rect(c,l.x+7,l.y-5,2,3,col);rect(c,l.x+10,l.y-5,2,3,col)}
