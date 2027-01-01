"use strict";
// Secret societies, rare discoveries, and the World Tree. All probabilities
// are per newly generated frontier floor until the guild recruiter joins
// the Hearth. An unfinished initiation can still be retried after discovery.
const GUILD_DATA={
 thief:{name:"Thieves Guild",leader:"LOKI",classes:["rogue"],color:"#c29ae6",chance:.03,arch:"gratedNiche",zone:"The Gilded Veil",targets:[8,12,16,19,22],verb:"Pickpocket"},
 hunter:{name:"Hunters Guild",leader:"BALDUR",classes:["archer"],color:"#a3c57c",chance:.03,arch:"niche",zone:"The Thornwood Trial",targets:[2,1,14,20,21],verb:"Hunt"},
 fighter:{name:"Fighters Guild",leader:"TYR",classes:["berserker","knight","templar"],color:"#e3a570",chance:.03,arch:"niche",zone:"Hall of the Iron Oath",targets:[2,4,14,17,21,23],verb:"Slay"},
 mage:{name:"Order of the World Tree",leader:"ODIN",classes:["sorcerer"],color:"#9fe7dc",chance:.03,arch:"grate",zone:"The Rootwater Sanctum",targets:[],verb:"Recover"},
 eldr:{name:"Radiant Covenant",leader:"Eldr",classes:["cleric"],color:"#e9d9a0",chance:.03,arch:"door",zone:"Sanctum of the First Dawn",targets:[],verb:"Recover"},
 reroll:{name:"The Veiled Artisan",leader:"The Nameless",color:"#d0c8b9",chance:.08,arch:"wallLadder",zone:"Chamber of Fate"},
 market:{name:"Black Market",leader:"Varg Blackcoin",color:"#d9bc78",chance:.10,arch:"door",zone:"Black Market"}
};
const WORLD_TREE_SHARD_GOAL=30,WORLD_TREE_SHARD_RATE=.10,PALACE_DECOR_RATE=.075;
const PALACE_COLLECTION=Array.from({length:96},(_,i)=>{let types=[["banner","Silken standard"],["statue","Celestial statue"],["lamp","Starfire lamp"],["rug","Woven constellation"],["shelf","Royal archive"],["table","Moonstone table"],["plant","World Tree sapling"],["chest","Gilded coffer"],["shield","Aesir crest"],["chair","Royal seat"],["book","Astral manuscript"],["crystal","Runestone"]];let [type,name]=types[i%12];return {id:i,type,name:["Dawn","Aurora","Starlit","Amber","Silver","Verdant","Ivory","Sovereign"][Math.floor(i/12)]+" "+name}});
const GUILD_PROP_TYPES=["guildGate","guildExit","guildLeader","guildVendor","guildTrap","guildTreasure","worldShard","eldrRelic","palaceDecor","palacePortal","bankChest","marketVendor","marketCounter","marketDisplay","breakablePot"];
let secretParent=null,guildPulse=0;
function guildFor(id){return Object.keys(GUILD_DATA).find(k=>GUILD_DATA[k].classes?.includes(id))}
const HUNTER_DOUBLE_CHANCE=.15;
const HUNTER_TASKS=[
 {type:2,need:40,title:'The Bone Harvest'},
 {type:1,need:40,title:'Silk and Fang'},
 {type:14,need:40,title:'The Cinder Hunt'},
 {type:20,need:30,title:'Stalk the Stalker'},
 {type:21,need:25,title:'Hearts of Stone',final:true}
];
function migrateArcherGuild(p){
 let g=p.guild;
 if(p.classId!=='archer'||g.kind==='hunter')return;
 // Retain already-earned items and permanent bonuses. An old archer's
 // Loki initiation does not confer Baldur's new membership.
 if(g.joined||g.discovered||g.rep||g.step||g.count)p.legacyThief={rep:g.rep||0,step:g.step||0,count:g.count||0,joined:!!g.joined};
 for(let run of [p.run,p.frontier?.run].filter(Boolean)){
  let removed=run.props.filter(q=>q.type==='guildGate'&&q.kind==='thief');
  for(let gate of removed){for(let l of gate.side?.loot||[])run.loot.push({...l,x:gate.x,y:gate.y});if(p.secretActive===gate.id){p.secretActive=null;p.pos={x:gate.x,y:gate.y}}}
  run.props=run.props.filter(q=>!removed.includes(q));
 }
 p.guild={kind:'hunter',joined:false,discovered:false,rep:0,step:0,count:0,shards:0,cooldowns:{},rewards:[]}
}
function normGuildHero(p){p.bank ||= [];p.skins ||= {};p.cosmeticBag ||= [];normTrials(p);p.guild ||= {};migrateArcherGuild(p);migrateClericGuild(p);let g=p.guild;g.kind=guildFor(p.classId);g.joined=!!g.joined;let kind=guildFor(p.classId);g.discovered=!!g.discovered||g.joined||[p.run,p.frontier?.run].some(r=>r?.props?.some(q=>q.type==="guildGate"&&q.kind===kind&&(q.side||q.id===p.secretActive)));g.rep=Math.max(0,Math.floor(g.rep||0));g.step=Math.max(0,Math.floor(g.step||0));g.count=Math.max(0,Math.floor(g.count||0));g.shards=Math.min(50,Math.max(0,Math.floor(g.shards||0)));g.cooldowns ||= {};delete g.cooldowns.pocket;g.rewards ||= [];g.pocketMaster=Math.min(100,Math.max(0,Math.floor(Number(g.pocketMaster)||0)));g.pocketReward=!!g.pocketReward;g.huntReward=!!g.huntReward;g.eldrReward=!!g.eldrReward;p.secretActive ||= null;normDash(p);return normArenaHero(p)}
function normGuildSave(s){s.home.palace ||= {unlocked:false,decor:[]};s.home.guilds ||= [];for(let p of Object.values(s.chars)){normGuildHero(p);let k=guildFor(p.classId);if(p.guild.joined&&k&&!s.home.guilds.includes(k))s.home.guilds.push(k)}preserveOdinProgress(s);if(!s.chars.rogue?.guild?.joined)s.home.guilds=s.home.guilds.filter(k=>k!=='thief');if(!s.home.palace.unlocked){let eligible=Object.values(s.chars).find(p=>p.guild.kind==="mage"&&p.guild.joined&&p.guild.shards>=WORLD_TREE_SHARD_GOAL);if(eligible){s.home.palace.unlocked=true;eligible.guild.rep+=250}}return migrateLegacyWaymarks(normalizeBlueprints(normalizeSharedBank(normalizeArenaSave(normalizePets(normalizeHidden(normalizeConquests(normCosmetics(s))))))))}
function isHub(){return current==="home"||current==="palace"}
function guildJoined(k=guildFor(cl?.id)){return !!player?.guild?.joined&&guildFor(cl.id)===k}
function guildDiscovered(k=guildFor(player?.classId)){return !!player?.guild?.discovered&&guildFor(player.classId)===k}
// Stable, seeded placement on a connected, walkable floor. Used as a safety
// net when a floor has no suitable decorative wall entrance.
function guaranteedGuildGate(s,kind,rand){
 let primary=guildGatePoint(s,kind,rand);
 // Reachability via the same grid used by normal dungeon pathing.
 const start=Math.floor(s.start.y/32)*s.W+Math.floor(s.start.x/32),reachable=new Set([start]),queue=[start];
 for(let i=0;i<queue.length;i++){let at=queue[i],x=at%s.W,y=Math.floor(at/s.W);for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let xx=x+dx,yy=y+dy,k=yy*s.W+xx;if(xx<1||yy<1||xx>=s.W-1||yy>=s.H-1||s.map[k]!==1||reachable.has(k))continue;reachable.add(k);queue.push(k)}}
 if(primary&&reachable.has(Math.floor(primary.y/32)*s.W+Math.floor(primary.x/32)))return primary;
 const type=GUILD_DATA[kind].arch,spot=k=>({x:(k%s.W)*32+16,y:Math.floor(k/s.W)*32+16});
 let candidates=queue.filter(k=>type==="grate"||s.map[k-s.W]===2).map(spot).filter(p=>s.props.every(q=>q.used||dist(q,p)>30)&&dist(p,s.start)>100);
 if(!candidates.length)candidates=queue.filter(k=>type==="grate"||s.map[k-s.W]===2).map(spot).filter(p=>s.props.every(q=>q.used||dist(q,p)>23));
 if(!candidates.length)candidates=queue.map(spot).filter(p=>s.props.every(q=>q.used||dist(q,p)>23));
 if(!candidates.length)candidates=[spot(start)];
 let p=candidates[Math.floor(rand()*candidates.length)];return {...p,ax:p.x,ay:type==="grate"?p.y:p.y-17,arch:type,added:true}
}
function ensureKnownGuildGate(s){
 let k=guildFor(player?.classId);
 if(!k||!guildDiscovered(k)||player.guild.joined||s.props.some(p=>p.type==="guildGate"&&p.kind===k))return;
 let p=guaranteedGuildGate(s,k,rng(s.seed^0x58b38d72));
 s.props.push({...p,id:"guildGate-"+k,type:"guildGate",kind:k});
}

function retireGuildGates(s){
 let k=guildFor(player?.classId);
 if(!s||!k||!player.guild.joined)return;
 const retired=s.props.filter(p=>p.type==="guildGate"&&p.kind===k&&p.id!==player.secretActive&&!p.side?.loot?.length);
 if(!retired.length)return;
 s.props=s.props.filter(p=>!retired.includes(p));
 if(s.architecture)s.architecture=s.architecture.filter(a=>!retired.some(p=>p.added&&a.type===p.arch&&Math.hypot(a.x-p.ax,a.y-p.ay)<2));
}

function guildFloorPoint(s,rand,avoid=75){
 let rooms=s.rooms.slice(1),valid=p=>s.map[Math.floor(p.y/32)*s.W+Math.floor(p.x/32)]===1&&dist(p,s.start)>avoid&&s.props.every(q=>q.used||dist(p,q)>35)&&s.enemies.every(e=>e.dead||dist(e,p)>27);
 for(let i=0;i<180;i++){let r=rooms[Math.floor(rand()*rooms.length)],x=r.x+1+Math.floor(rand()*Math.max(1,r.w-2)),y=r.y+1+Math.floor(rand()*Math.max(1,r.h-2)),p={x:x*32+16,y:y*32+16};if(valid(p))return p}
 return null
}
function guildGatePoint(s,kind,rand){
 let type=GUILD_DATA[kind].arch,near=s.architecture.filter(a=>a.type===type).map(a=>({a,x:a.x,y:type==="grate"?a.y:a.y+17})).filter(p=>s.map[Math.floor(p.y/32)*s.W+Math.floor(p.x/32)]===1&&dist(p,s.start)>120&&s.props.every(q=>q.used||dist(q,p)>28));
 if(near.length){let p=near[Math.floor(rand()*near.length)];return {x:p.x,y:p.y,ax:p.a.x,ay:p.a.y,arch:type,added:false}}
 // Very small floors can lack an example of a given decorative entrance.
 // Use a real wall frontage, or a clear floor tile for the sewer grate.
 let candidates=[];for(let y=2;y<s.H-2;y++)for(let x=2;x<s.W-2;x++){if(s.map[y*s.W+x]!==1||type!=="grate"&&s.map[(y-1)*s.W+x]!==2)continue;let p={x:x*32+16,y:y*32+16};if(dist(p,s.start)>150&&s.props.every(q=>q.used||dist(q,p)>37)&&s.architecture.every(q=>dist(q,p)>24))candidates.push(p)}
 if(!candidates.length)return null;let p=candidates[Math.floor(rand()*candidates.length)];return {...p,ax:p.x,ay:type==="grate"?p.y:p.y-17,arch:type,added:true}
}
function addGuildFloor(s,packed){
 if(s.secretKind||s.home)return;
 if(!packed?.guildGenerated){
  let random=rng(s.seed^0x6743b119),roll=rng(s.seed^0x5a3f706d),types=["reroll",guildFor(player?.classId)].filter(Boolean);
  if(!player?.frontier){for(let k of types){let hit=roll()<chaosHiddenRate(s,GUILD_DATA[k].chance);if((hit||k!=="reroll"&&legacyOf(player).guildClues>=25)&&(k==="reroll"||!player?.guild?.joined)){let p=guaranteedGuildGate(s,k,random);if(p)s.props.push({...p,id:"guildGate-"+k,type:"guildGate",kind:k})}}
   if(guildJoined("mage")&&player.guild.shards<WORLD_TREE_SHARD_GOAL&&(roll()<WORLD_TREE_SHARD_RATE||legacyOf(player).shardClues>=10)){let p=guildFloorPoint(s,random);if(p)s.props.push({...p,id:"worldShard",type:"worldShard"})}
   addEldrRelic(s);if(save.home.palace.unlocked&&roll()<PALACE_DECOR_RATE){let available=PALACE_COLLECTION.filter(d=>!save.home.palace.decor.includes(d.id)),p=guildFloorPoint(s,random);if(p&&available.length)s.props.push({...p,id:"palaceDecor",type:"palaceDecor",decorIndex:available[Math.floor(random()*available.length)].id})}
  }
  for(let i=0,n=5+Math.floor(random()*5);i<n;i++){let p=guildFloorPoint(s,random);if(p)s.props.push({...p,id:"guildTrap-"+i,type:"guildTrap",trap:i%3,hard:false})}
 }
 // Retry only unfinished initiations; no new entrances after recruitment.
 retireGuildGates(s);
 ensureKnownGuildGate(s);
 s.guildGenerated=true;
 for(let p of s.props.filter(p=>p.type==="guildGate")){if(!s.architecture.some(a=>a.type===p.arch&&Math.hypot(a.x-p.ax,a.y-p.ay)<2))s.architecture.push({x:p.ax,y:p.ay,type:p.arch,variant:0})}
}
function secretPack(s){return {...(s.kaldhavn?{kaldhavnLayout:s.kaldhavnLayout}:{}),enemies:s.enemies.map(e=>({...e})),loot:s.loot.map(l=>({...l})),spent:s.props.filter(p=>p.used).map(p=>p.id),seen:Array.from(s.seen),pos:{x:player.x,y:player.y}}}
function secretScene(parent,gate){
 if(gate.kind==="eldr")return buildEldrScene(parent,gate);if(gate.coinRoom)return buildCoinScene(parent,gate);if(gate.living)return buildLivingScene(parent,gate);if(gate.kind==="wonder")return buildWonderScene(parent,gate);
 if(gate.waySeed!=null)parent={...parent,seed:gate.waySeed,floor:isHiddenKind(gate.kind)?parent.floor:gate.wayFloor};
 if(gate.kind===PET_GATE)return buildPetSanctuary(parent,gate);if(gate.kind==="runeTrial")return buildTrialScene(parent,gate);if(isHiddenKind(gate.kind))return buildHiddenScene(parent,gate);if(isVault(gate.kind))return buildVaultScene(parent,gate);if(gate.kind==="market")return buildMarketScene(parent,gate);
 let kind=gate.kind,small=kind==="reroll",shortcut=!small&&gate.sanctuary===true,W=small?15:48,H=small?15:34,map=new Uint8Array(W*H),props=[],rooms=[],enemies=[],loot=[],seed=(parent.seed^((kind.length+1)*71331))>>>0,random=rng(seed);
 let carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*W+i]=1},room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)},point=(x,y)=>({x:x*32+16,y:y*32+16});
 let add=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 if(small){room("Chamber of Fate",3,3,9,9);add("return","guildExit",7,10);add("recruit","guildLeader",7,5,{kind});add("t1","torch",4,4);add("t2","torch",10,4)}
 else{
  room("Threshold",3,24,8,7);room("Hall of Snares",15,23,11,8);room("Trial chamber",29,19,13,10);room("The long passage",28,5,12,9);room("Inner sanctum",7,3,15,13);
  carve(10,26,6,3);carve(25,25,5,3);carve(34,13,3,7);carve(21,8,8,3);
  if(shortcut)add("return","guildExit",14,12);else add("return","guildExit",5,28);add("recruit","guildLeader",14,6,{kind});
  if(!shortcut)for(let [i,[x,y]] of [[12,27],[19,26],[27,26],[35,17],[33,10],[24,9]].entries())add("trial-"+i,"guildTrap",x,y,{trap:i%3,hard:true});
  for(let [i,[x,y]] of [[4,25],[9,25],[16,24],[24,24],[30,20],[40,20],[29,6],[38,6],[8,4],[20,4],[8,14],[20,14]].entries())add("torch-"+i,"torch",x,y);
  if(kind==="hunter"&&!shortcut){for(let [i,[x,y]] of [[14,26],[17,27],[22,24],[24,28],[28,25],[32,25],[37,21],[39,27],[35,14],[31,10],[28,9],[22,10],[17,9]].entries())add("hunt-trap-"+i,"guildTrap",x,y,{trap:(i+1)%3,hard:true})}
  if(kind==="mage"){for(let x=30;x<=39;x++)for(let y=22;y<=23;y++)map[y*W+x]=3;for(let x=9;x<=11;x++)for(let y=9;y<=13;y++)map[y*W+x]=3;for(let x=17;x<=19;x++)for(let y=9;y<=13;y++)map[y*W+x]=3;}
  if(kind==="thief"){for(let [i,[x,y]] of [[9,5],[11,5],[17,5],[19,5],[8,8],[20,8],[9,13],[19,13],[12,14],[16,14]].entries())add("hoard-"+i,"guildTreasure",x,y,{silver:i%3===0})}
  if(!shortcut&&kind==="hunter"){let ids=[14,18,20,21,12,17,20,19];for(let [i,[x,y]] of [[18,25],[23,28],[30,21],[33,27],[39,25],[35,11],[30,8],[18,8]].entries()){let e=makeEnemy(ENEMIES[ids[i]],point(x,y),parent.floor,"hunt-guard-"+i);enemies.push(e)}}
  if(!shortcut&&(kind==="fighter"||kind==="mage")){let ids=kind==="fighter"?[4,12,17,19,21]:[10,15,16,22];for(let [i,[x,y]] of [[21,25],[31,26],[38,25],[35,12],[30,8]].entries()){let type=ids[Math.floor(random()*ids.length)],e=makeEnemy(ENEMIES[type],point(x,y),parent.floor,"guard-"+i);enemies.push(e)}}
  if(kind==="fighter"){for(let [i,[x,y]] of [[10,5],[18,5],[8,12],[20,12]].entries())add("arms-"+i,"guildTreasure",x,y,{arms:true})}
 }
 let floor=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!floor[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>floor[(y+dy)*W+x+dx]===1||floor[(y+dy)*W+x+dx]===3)))map[y*W+x]=2;
 let side=gate.side; if(side){enemies=side.enemies||enemies;loot=side.loot||[];for(let p of props)if(side.spent?.includes(p.id))p.used=true;for(let e of enemies){if(!e.dead&&(e.aggro||e.wind>0||e.hp<e.max)){e.hp=e.max;e.x=e.originX;e.y=e.originY}upgradeEnemy(e,seed)}}
 if(!side)for(let e of enemies)upgradeEnemy(e,seed);
 let s={W,H,map,props,rooms,enemies,loot,biome:kind==="hunter"?1:kind==="mage"?1:kind==="thief"?4:kind==="fighter"?3:0,start:small?point(7,9):shortcut?point(14,9):point(6,27),floor:parent.floor,seed,seen:new Set(side?.seen||[]),home:false,bossDead:false,secretKind:kind,gateId:gate.id};
 s.architecture=buildArchitecture(s);return s
}
function transitionTo(s,pos=s.start){if(rowBoatMode)rowBoatReturn(true);resetCombat();buff={};cast=null;hazards=[];shots=[];particles=[];floating=[];player.statuses={};scene=s;player.x=pos.x;player.y=pos.y;if(pet){pet.x=player.x-18;pet.y=player.y+10}near=null;lastHit=0;repairLoot();updateVisibility()}
function publicGate(kind){return kind==="wonder"||kind===PET_GATE||kind==="reroll"||kind==="market"||kind==="runeTrial"||isVault(kind)||isHiddenKind(kind)}
function enterGuildGate(gate,restore=false){
 if(!gate||scene.secretKind||!scene.props.includes(gate)||!restore&&inCombat())return false;if(!publicGate(gate.kind)&&(guildFor(cl.id)!==gate.kind||player.guild.joined&&!restore&&!gate.side?.loot?.length))return false;
 if(!restore&&isVault(gate.kind)){gate.waySeen=true;if(!gate.unlocked&&!conquestCounts().keys[vaultIndex(gate.kind)]){persist();notify("Requires "+VAULTS[vaultIndex(gate.kind)].key+" · passage recorded");return false}}if(!vaultCanEnter(gate,restore))return false;refreshWaymark(gate);let newlyDiscovered=!publicGate(gate.kind)&&!guildDiscovered(gate.kind);
 if(!publicGate(gate.kind)){
  player.guild.discovered=true;
  // Preserve any legacy shortcut or initiation as saved. New shortcuts
  // are no longer created, because the recruiter resides at home.
 }
 if(!restore&&!gate.side&&!gate.oathVisited){gate.oathVisited=true;oathEvent('secret',{gate})}if(gate.kind==="wonder"&&!restore)gate.livingReturn={x:player.x,y:player.y};secretParent=scene;let enter=secretScene(scene,gate);player.secretActive=gate.id;current="dungeon";transitionTo(enter,restore&&gate.side?.pos&&(!enter.kaldhavn||gate.side.kaldhavnLayout===enter.kaldhavnLayout)?gate.side.pos:enter.start);if(!walkable(player.x,player.y)){player.x=enter.start.x;player.y=enter.start.y}if(!restore){let talentGift=recordHiddenVisit(gate);wonderVisit(gate);livingVisit(gate);persist();notify(gate.coinRoom?COIN_ROOM_NAME:gate.living?livingName(gate):gate.kind==="wonder"?WONDER_BY_ID[gate.wonder].name:newlyDiscovered?GUILD_DATA[gate.kind].zone+" · initiation discovered":GUILD_DATA[gate.kind].zone,4);if(talentGift)notify("Kaldhavn discovered!\nTALENT ORB FOUND!",4)}return true
}
function saveSecretVisit(){if(!secretParent||!scene?.secretKind)return null;let gate=secretParent.props.find(p=>p.id===scene.gateId);if(gate)gate.side=secretPack(scene);return {parent:secretParent,gate}}
function exitGuildGate(saveNow=true){
 if(scene?.living)livingBeforeExit();if(secretParent)resetEncounter(scene);let result=saveSecretVisit();if(!result)return false;let {parent,gate}=result;secretParent=null;player.secretActive=null;retireGuildGates(parent);transitionTo(parent,gate.livingReturn||gate.wayReturn||{x:gate.x,y:gate.y});delete gate.wayReturn;delete gate.livingReturn;if(gate.kind==="wonder"&&!gate.coinRoom){parent.props=parent.props.filter(p=>p!==gate);if(gate.added)parent.architecture=parent.architecture.filter(a=>a.type!==gate.arch||Math.hypot(a.x-gate.ax,a.y-gate.ay)>=2)}if(!walkable(player.x,player.y)){let p=lootSpot(gate.x,gate.y,parent.start);player.x=p.x;player.y=p.y}if(saveNow){persist();notify("Returned to the dungeon")}return true
}
function restoreGuildGate(){if(current!=="dungeon"||!player.secretActive)return;let gate=scene.props.find(p=>p.id===player.secretActive&&p.type==="guildGate");if(!gate||!enterGuildGate(gate,true))player.secretActive=null}
function guildTrialReady(){return scene.secretKind==="reroll"||scene.enemies.every(e=>e.dead)}
function guildPrompt(p){let prompt=coinPrompt(p)||livingPrompt(p)||wonderPrompt(p)||arenaPrompt(p)||petSanctuaryPrompt(p)||trialPrompt(p)||hiddenPrompt(p)||conquestPrompt(p);if(prompt)return prompt;if(p.type==="guildGate"&&!publicGate(p.kind)&&guildDiscovered(p.kind))return "Enter "+GUILD_DATA[p.kind].name;return ({guildGate:({market:"Enter the Black Market",reroll:"Climb the hidden ladder",thief:"Slip through the barred door",hunter:"Enter the concealed hunting lodge",fighter:"Enter the open doorway",mage:"Descend the storm drain",eldr:"Enter the sealed radiant chapel"})[p.kind],marketVendor:"Trade with Varg Blackcoin",breakablePot:"Break pot",guildExit:"Return to the dungeon",guildLeader:"Speak with "+GUILD_DATA[p.kind]?.leader,guildVendor:"Speak with "+GUILD_DATA[p.kind]?.leader+" · Recruiter & rewards",eldrRelic:"Recover "+(ELDR_TASKS[p.relicIndex]?.relic||"sacred treasure"),worldShard:"Recover a World Tree shard",palaceDecor:"Recover "+PALACE_COLLECTION[p.decorIndex]?.name,bankChest:"Open bank chest",palacePortal:current==="palace"?"Return to the Hearth":"Enter the World Tree Palace"})[p.type]||""}
function guildInteract(p){
 if(coinInteract(p)||livingInteract(p)||wonderInteract(p))return true;
 if(arenaInteract(p))return true;if(petSanctuaryInteract(p))return true;if(p.type==="trialLoom"){trialPanel();return true}if(hiddenInteract(p))return true;switch(p.type){
 case "vaultChest":openVaultChest(p);return true;
 case "conquestDisplay":case "conquestLedger":conquestPanel();return true;
 case "marketVendor":marketPanel();return true;
 case "breakablePot":breakDungeonPot(p);return true;
 case "guildGate":if(isVault(p.kind)){if(inCombat()){notify("Cannot enter during combat");return true}enterGuildGate(p);return true}if(!publicGate(p.kind)&&guildFor(cl.id)!==p.kind){notify("This entrance is sealed to your class");return true}if(!publicGate(p.kind)&&player.guild.joined&&!p.side?.loot?.length){retireGuildGates(scene);notify(GUILD_DATA[p.kind].leader+" awaits at your Hearth");persist();return true}if(!enterGuildGate(p))notify("Cannot enter during combat");return true;
 case "guildExit":if(scene.secretKind==="wonder"){exitGuildGate();return true}if(inCombat())notify("Escape combat first");else exitGuildGate();return true;
 case "guildLeader":if(inCombat()||!guildTrialReady()){notify("Clear the trial chambers first");return true}if(p.kind==="reroll")rerollPanel(p);else guildPanel(p);return true;
 case "guildVendor":if(p.kind!==guildFor(cl.id)){notify("This guild serves other dwarven disciplines");return true}guildPanel(p);return true;
 case "bankChest":bankPanel();return true;
 case "palacePortal":travelPalace(current!=="palace");return true;
 case "eldrRelic":collectEldrRelic(p);return true;
 case "worldShard":if(p.used)return true;if(!guildJoined("mage")||player.guild.shards>=WORLD_TREE_SHARD_GOAL){notify("Only Odin's initiated may collect shards");return true}p.used=true;player.guild.shards++;player.guild.rep+=25;if(player.guild.shards===WORLD_TREE_SHARD_GOAL){save.home.palace.unlocked=true;player.guild.rep+=250;notify("The World Tree Palace has opened!",5)}else notify("World Tree shard · "+player.guild.shards+" / "+WORLD_TREE_SHARD_GOAL);persist();return true;
 case "palaceDecor":if(p.used)return true;if(!save.home.palace.unlocked)return true;p.used=true;if(!save.home.palace.decor.includes(p.decorIndex)){save.home.palace.decor.push(p.decorIndex);notify(PALACE_COLLECTION[p.decorIndex].name+" sent to the palace",4)}persist();return true;
 }return false
}
function guildTrapTick(){if(current!=="dungeon")return;let origin=scene;for(let p of origin.props){if(scene!==origin||paused)break;if(p.type!=="guildTrap"||p.used||dist(p,player)>20)continue;p.used=true;let school=["physical","fire","nature"][p.trap%3],col=["#dfb8a2","#f48d45","#9cca58"][p.trap%3];burst(p.x,p.y-6,col,p.hard?28:18);shake=Math.max(shake,p.hard?7:4);let n=Math.max(stat().hp*(p.hard?.52:.26),18+origin.floor*(p.hard?6:3));if(player.pet==="fox")queuePetVisual("fox",player);damagePlayer(n*petTrapFactor()*chaosTrapFactor(origin),school,"area",origin.floor,false);if(scene===origin)notify(p.hard?"Deadly trap exploded!":"Trap exploded!",1.3);persist()}}
function guildTask(){let k=guildFor(cl.id),g=player.guild,d=GUILD_DATA[k];if(k==="eldr")return eldrTask(g);if(k==="mage")return g.shards>=WORLD_TREE_SHARD_GOAL?{need:12,name:"Odin’s trials · Defeat 12 elite or boss enemies",elite:true}:null;if(k==="hunter"){let t=HUNTER_TASKS[g.step];if(t)return {...t,name:t.title+" · Slay "+t.need+" × "+ENEMIES[t.type].name};let type=d.targets[(g.step-HUNTER_TASKS.length)%d.targets.length];return {type,need:40,name:"Master hunt · Slay 40 × "+ENEMIES[type].name}}
 let type=d.targets[g.step%d.targets.length],need=(k==="thief"?3:7)+Math.min(7,Math.floor(g.step/d.targets.length)*2)+(g.step%3);return {type,need,name:d.verb+" "+need+" × "+ENEMIES[type].name}}
function guildEvent(kind,e){if(!guildJoined()||guildFor(cl.id)!==kind||scene.secretKind)return;let g=player.guild;if(kind==='thief'&&!g.pocketReward&&g.pocketMaster<100)g.pocketMaster++;let t=guildTask();if(t&&(t.elite?ENEMIES[e.type].tier>=2:e.type===t.type)&&g.count<t.need){g.count++;if(g.count===t.need)notify("Guild assignment complete",3)}if(kind==='thief'&&g.pocketMaster===100&&!g.pocketReward)notify("One Hundred Shadows complete · return to Loki",4)}
function grantGuildSkins(ids){if(player.cosmeticBag.length+ids.length>COSMETIC_PACK_SIZE)return false;for(let id of ids){let d=SKIN_BY_ID.get(id);player.cosmeticBag.push(makeCosmetic(d));player.stats.cosmetics=(player.stats.cosmetics||0)+1}return true}
function claimThiefMaster(p){let g=player.guild;if(!guildJoined('thief')||!guildAccess(p)||g.pocketMaster<100||g.pocketReward)return false;if(!grantGuildSkins(['guild:thief:daggers','guild:thief:cloak'])){notify("Free two appearance slots first");return false}g.pocketReward=true;g.rep+=350;xp(Math.round(requiredXP(player.level)*.30));persist();notify("Loki’s Nightfire and Venom awarded!",5);return true}
function turnGuildTask(p){let g=player.guild,k=guildFor(cl.id),t=guildTask();if(!t||!guildAccess(p)||!g.joined||g.count<t.need)return false;
 if(k==="eldr")return eldrTurnIn(p);
 if(k==='hunter'&&t.final&&!g.huntReward){if(player.bag.length>=PACK_SIZE||player.cosmeticBag.length+2>COSMETIC_PACK_SIZE){notify("Free one equipment and two appearance slots");return false}let it=makeItem(player.level,6,'Relic');it.name="Baldur’s Oathstone";let f=(.8+it.level*.23)*(1+6*.23+6*6*.035);it.stats.damage=Math.max(it.stats.damage||0,Math.round(f*2.6));it.stats.attack=Math.max(it.stats.attack||0,Math.round(f*.85*10)/10);it.stats.crit=Math.max(it.stats.crit||0,Math.round(f*.55*10)/10);it.stats.hp=Math.max(it.stats.hp||0,Math.round(f*4));it.source="Hunters Guild · Hearts of Stone";player.bag.push(it);grantGuildSkins(['guild:hunter:bow','guild:hunter:cloak']);g.huntReward=true;g.rep+=400;notify("Baldur’s legendary rewards secured!",4)}
 g.count=0;g.step++;g.rep+=k==="mage"?100:k==='hunter'?140+Math.min(100,g.step*10):60+Math.min(40,g.step*5);xp(Math.round(requiredXP(player.level)*(k==='hunter'?.25:.12)));persist();return true}
function hunterDoubleShot(aim,dmg,range,random=Math.random){if(!guildJoined('hunter')||random()>=HUNTER_DOUBLE_CHANCE)return false;let origin={x:player.x-aim.y*4,y:player.y+aim.x*4};if(tile(origin.x,origin.y)!==1)origin=player;launchBolt(origin,aim,365,range,dmg,"#b8df82",false,Math.random()<Math.min(.65,stat().crit/100),"physical",player.level);addFloat(player.x,player.y-36,"Twin shot","#b4cf83");return true}
function guildRank(rep){return ["Initiate","Sworn","Trusted","Exalted","Chosen"][rep>=1500?4:rep>=750?3:rep>=350?2:rep>=100?1:0]}
function guildAccess(p){return !!p&&scene.props.includes(p)&&dist(p,player)<65&&["guildLeader","guildVendor"].includes(p.type)&&p.kind===guildFor(cl.id)}
function guildPanel(p){
 let k=guildFor(cl.id),g=player.guild,d=GUILD_DATA[k],access=guildAccess(p),canJoin=access&&p.type==="guildLeader"&&scene.secretKind===k,t=guildTask(),ready=t&&g.count>=t.need;
 let ability=k==="eldr"?ELDR_PASSIVE_DESC:k==="hunter"?"Twin Shot: 15% chance on every basic bow shot to fire a second full-damage arrow, always active.":k==="thief"?"Stealth: 15 seconds, 30% slower movement, visible enemy sight cones and trap colors. Detection, attacking or dashing breaks stealth. Tap Stealth again to end it early. Six-second recovery begins when stealth ends (20 energy). Pickpocket once per living enemy while hidden (8 energy, no cooldown); even a failed attempt does not reveal you. Stolen loot is additional.":k==="fighter"?"Rally: +30% damage and +12 percentage points life steal for 12 seconds (75s recovery).":"Well of Knowledge: 30 seconds of one random blessing — +30% basic casting speed, a burning aura, or frost chains (120s recovery).";
 let html=header(d.name)+'<div class="profession-banner"><b>'+d.leader+' · '+(g.joined?guildRank(g.rep):'Uninitiated')+'</b><small>Reputation '+g.rep+' · '+esc(ability)+'</small></div>';
 if(g.joined)html+='<p class="muted">'+d.leader+' is permanently available at your Hearth for assignments and rewards. No further guild entrances are needed.</p>';else if(g.discovered)html+='<p class="muted">Initiation discovered. Finish the trial to recruit '+d.leader+' to your Hearth.</p>';
 if(!g.joined)html+='<p>Survive the hidden trial and swear your oath. This unlocks the guild ability and a the recruiter permanently at your Hearth.</p>'+(canJoin?'<button id="joinGuild" class="primary">Swear the oath</button>':'<p>Seek the hidden entrance in the depths.</p>');
 else{
  if(k==="mage")html+='<h3>Roots of eternity</h3><p>Recover 30 World Tree shards. Each newly generated frontier dungeon floor has a 10% chance to contain one after joining Odin. Each shard grants 25 reputation. At 30, a portal opens in the Hearth.</p><div class="progress"><i style="width:' +Math.min(100,g.shards/WORLD_TREE_SHARD_GOAL*100)+'%"></i></div><p>'+Math.min(g.shards,WORLD_TREE_SHARD_GOAL)+' / 30 shards</p>';
  if(k==="eldr")html+='<h3>Eldr’s sacred treasures</h3><p>Recover five unique relics, one assignment at a time. Each new dungeon floor has a 5% chance to hold the current relic. Turn each in to Eldr. Final rewards: Seraph’s Benediction mace and Mantle of the First Dawn, exclusive Godforged appearances.</p><p>'+Math.min(g.step,ELDR_TASKS.length)+' / '+ELDR_TASKS.length+' relics returned</p>'+(g.eldrReward?'<small>Divine appearances earned.</small>':'');
  if(t)html+='<h3>Assignment '+(g.step+1)+'</h3><p>'+esc(t.name)+(k==='eldr'?' · Search newly generated dungeon floors.':' · living dungeon enemies across all depths.')+'</p><div class="progress"><i style="width:'+Math.min(100,g.count/t.need*100)+'%"></i></div><p>'+g.count+' / '+t.need+'</p>'+(ready&&access?'<button id="turnGuild" class="primary">Report assignment</button>':'');
  if(k==="fighter")html+=arenaQuestHtml(p);
  if(k==='hunter')html+='<h3>Baldur’s Great Hunt</h3><p>'+Math.min(g.step,5)+' / 5 hunts completed · Final reward: Legendary Baldur’s Oathstone relic, Sunthorn bow appearance and Wildwood Mantle appearance.</p>'+(g.huntReward?'<small>Great Hunt rewards claimed. Repeatable master hunts remain.</small>':'');
  if(k==='thief')html+='<h3>One Hundred Shadows</h3><p>Successfully pickpocket 100 distinct living dungeon enemies. Failed attempts do not count. Reward: Venom of the Gilded Veil and Nightfire, Loki’s Mantle.</p><div class="progress"><i style="width:'+g.pocketMaster+'%"></i></div><p>'+g.pocketMaster+' / 100</p>'+(g.pocketReward?'<small>Rewards claimed.</small>':g.pocketMaster>=100&&access?'<button id="claimThiefMaster" class="primary">Claim both appearances</button>':'');
  html+='<button id="commissionBoard">Guild commissions · '+(GUILD_COMMISSIONS[k]||[]).filter(q=>g.commissions?.[q.id]?.state==='done').length+' / 12 fulfilled</button>';
  html+='<h3>Guild rewards</h3><p class="muted">One-time purchases, unlocked by reputation. Reputation is not spent.</p>'+guildRewardDefs().map((q,i)=>'<div class="recipe-card"><strong>'+esc(q.name)+'</strong><small>'+q.rep+' reputation · '+coin(q.cost)+' · '+esc(q.desc)+'</small><button data-guild-reward="'+i+'" '+(!access||g.rep<q.rep||player.gold<q.cost||g.rewards.includes(i)||q.gear&&player.bag.length>=PACK_SIZE?'disabled':'')+'>'+(g.rewards.includes(i)?'Claimed':'Purchase')+'</button></div>').join('');
 }
 openPanel("guild",html);closeButton();if($("commissionBoard"))$("commissionBoard").onclick=()=>guildCommissionPanel(p);if($("joinGuild"))$("joinGuild").onclick=()=>{if(!canJoin||!guildAccess(p)||g.joined||!guildTrialReady())return;g.joined=true;preserveOdinProgress(save);if(!save.home.guilds.includes(k))save.home.guilds.push(k);persist();notify(d.leader+" will meet you at the Hearth",4);guildPanel(p)};
 if($("reportArena"))$("reportArena").onclick=()=>{if(reportArenaQuest(p)&&!mandatory)guildPanel(p)};if($("turnGuild"))$("turnGuild").onclick=()=>{if(turnGuildTask(p)&&!mandatory)guildPanel(p)};if($("claimThiefMaster"))$("claimThiefMaster").onclick=()=>{if(claimThiefMaster(p)&&!mandatory)guildPanel(p)};
 document.querySelectorAll("[data-guild-reward]").forEach(b=>b.onclick=()=>{if(buyGuildReward(+b.dataset.guildReward,p))guildPanel(p)})
}
function guildRewardDefs(){let k=guildFor(cl.id);return [{name:"Sworn guild seal",rep:100,cost:900,desc:"+1% maximum health permanently",key:"hp"},{name:"Guild supply chest",rep:350,cost:2800,desc:"6 crafting scrap and 3 Uncommon regional ingredients",materials:true},{name:k==="mage"?"Odin's royal relic":k==="thief"?"Loki's shadow mantle":k==="hunter"?"Baldur's hunter seal":k==="eldr"?"Eldr’s dawn seal":"Tyr's oath ring",rep:750,cost:8500,desc:"Superior equipment at your character level",gear:true,slot:k==="mage"?"Relic":k==="thief"?"Cloak":"Ring I"},{name:"Chosen of the guild",rep:1500,cost:22000,desc:"+2% signature ability potency permanently",key:"power1",amount:2}]}
function buyGuildReward(i,p){let q=guildRewardDefs()[i],g=player.guild;if(!q||!guildAccess(p)||!g.joined||g.rep<q.rep||g.rewards.includes(i)||player.gold<q.cost||q.gear&&player.bag.length>=PACK_SIZE)return false;player.gold-=q.cost;g.rewards.push(i);if(q.key)player.mods[q.key]=(player.mods[q.key]||0)+(q.amount||1);if(q.materials){save.home.materials+=6;addMat(REGIONS[regionIndex(player.floor)].mat,1,3)}if(q.gear){let it=makeItem(player.level,3,q.slot);it.name=q.name;legacyStamp(it,"Guild reward");player.bag.push(it)}persist();return true}
const GUILD_STEALTH_RECOVERY=6000;
let guildStealthOwner=null,guildStealthSaveDue=false;
function guildAvailable(key){syncGuildStealthEnd();return key==="pocket"||(player.guild.cooldowns[key]||0)<=Date.now()}
function guildAbility(){if(architectActive()||rowBoatActive())return;if(!expeditionAction())return;if(blocking())return;
 if(scene?.living){notify("Guild abilities are not used in this encounter");return}
 if(!guildJoined()||paused||!combatLocation())return;let k=guildFor(cl.id),g=player.guild;if(k==="hunter"||k==="eldr")return;if(k==="thief"&&guildStealth()){breakGuildStealth();notify("Stealth ended");persist();updateGuildUI();return}if(!guildAvailable(k)){notify("Guild ability recovering");return}if(!spendAbility(k==="mage"?30:20))return;
 cancelFishing("Fishing interrupted — bait lost");if(k==="thief"){buff.stealth=15;strike=null;shots=shots.filter(s=>s.enemy);for(let e of scene.enemies){e.aggro=false;interruptEnemy(e);e.charge=null}delete g.cooldowns[k];notify("Stealth · 15 seconds");beginStealthRecon()}
 if(k==="fighter"){buff.guildRally=12;g.cooldowns[k]=Date.now()+75000;notify("Rally · damage and life steal")}
 if(k==="mage"){let effect=pick(["guildHaste","guildFire","guildFrost"]);buff[effect]=30;guildPulse=0;g.cooldowns[k]=Date.now()+120000;notify(({guildHaste:"Well of Knowledge · Quickened casting",guildFire:"Well of Knowledge · Flame aura",guildFrost:"Well of Knowledge · Frost chains"})[effect],4)}
 persist()
}
function guildStealth(){return (buff.stealth||0)>0}
// Track the owner outside transient buffs so changing floors, dying or leaving
// an instance also starts recovery, even if the scene resets the buff table.
function syncGuildStealthEnd(){
 if(!guildStealthOwner||(player===guildStealthOwner&&guildStealth()))return false;
 let owner=guildStealthOwner;guildStealthOwner=null;
 if(player===owner){buff.heirloomStealth=0;stealthRecon=null}
 if(owner.classId==="rogue"&&owner.guild?.joined){owner.guild.cooldowns.thief=Date.now()+GUILD_STEALTH_RECOVERY;guildStealthSaveDue=true;return true}
 return false
}
function breakGuildStealth(){
 if(guildStealth()&&!guildStealthOwner)guildStealthOwner=player;
 buff.stealth=0;buff.heirloomStealth=0;stealthRecon=null;
 return syncGuildStealthEnd()
}
function pickPocket(){if(!expeditionAction())return;
 if(scene?.living){notify("No loot to pickpocket in this encounter");return false}
 if(!guildJoined("thief")||paused||current!=="dungeon"||!guildStealth()){notify("Enter Stealth to pickpocket");return false}
 let targets=scene.enemies.filter(e=>!e.dead&&!e.wardStone&&!e.adaptiveSummon&&dist(e,player)<43&&lineClear(player,e)).sort((a,b)=>dist(a,player)-dist(b,player)),e=targets.find(e=>!e.pocketed);if(!e){notify(targets.length?"Already searched nearby enemies":"Get closer to a living enemy");return false}
 if(!guildAvailable("pocket"))return false;cancelFishing("Fishing interrupted — bait lost");if(!spendAbility(8))return false;e.pocketed=true;delete player.guild.cooldowns.pocket;let tier=ENEMIES[e.type].tier;
 if(Math.random()<.18){notify("Pickpocket failed — still hidden");persist();return false}
 guildEvent("thief",e);oathEvent('pocket',{e});let rarity=e.enemyRarity||0,coins=gainGold(Math.max(1,Math.round((2+e.level*.65)*(1+tier*.65+rarity*.25))));let chance=Math.min(.70,.08+tier*.095+Math.min(.18,e.level*.0025)+rarity*.055);
 if(Math.random()<chance){let r=rollGearRarity(stat().find,tier*.35+Math.min(1.15,e.level*.012)+rarity*.16,false,chaosReward("rarity"));let it=makeItem(e.level,r,pick(slots(cl)));if(player.bag.length<PACK_SIZE){legacyStamp(it,"Pickpocket");player.bag.push(it);player.stats.finds++;notify("Lifted "+it.name);log(RARITIES[r][0]+" pickpocket: "+it.name,RARITIES[r][1])}else{drop(player.x,player.y,"gear",{item:it});notify("Pack full — stolen item on ground")}}
 else notify("Lifted "+coin(coins)+" — no equipment");persist();return true
}
function guildTick(dt){
 if(!combatLocation())return;tickEldrRejuvenation(dt);if(current==="dungeon")guildTrapTick();guildPulse-=dt;if(guildPulse>0)return;
 if(buff.guildFire>0){guildPulse=1;for(let e of scene.enemies.filter(e=>!e.dead&&dist(e,player)<65&&lineClear(player,e))){heroHit(e,stat().magicDamage*.65,"fire","#ff9e56")}}
 else if(buff.guildFrost>0){guildPulse=4.5;for(let e of scene.enemies.filter(e=>!e.dead&&dist(e,player)<120&&lineClear(player,e))){e.guildRoot=ENEMIES[e.type].tier===3?.8:2.8;burst(e.x,e.y-8,"#a8e4ff",7)}}
}
function updateGuildUI(){
 let b=$("guildAction"),p=$("pocketAction");if(!b||!p||!player)return;
 syncGuildStealthEnd();
 let k=guildFor(cl.id),on=guildJoined()&&combatLocation()&&!scene?.living&&k!=="hunter"&&k!=="eldr",thief=k==="thief",hidden=thief&&guildStealth();
 b.classList.toggle("hidden",!on);
 p.classList.toggle("hidden",!on||!thief||current!=="dungeon"||scene?.lake||!hidden);
 b.classList.toggle("stealth-on",!!(on&&hidden));
 b.classList.toggle("guild-lit",!!(on&&!thief&&(k==="fighter"?buff.guildRally:Math.max(buff.guildHaste||0,buff.guildFire||0,buff.guildFrost||0))>0));
 p.classList.remove("guild-lit");
 if(!on){b.classList.remove("stealth-recovering");return}
 let name={thief:"Stealth",fighter:"Rally",mage:"Well"}[k],left=Math.max(0,(player.guild.cooldowns[k]||0)-Date.now())/1000,active=thief?buff.stealth:k==="fighter"?buff.guildRally:Math.max(buff.guildHaste||0,buff.guildFire||0,buff.guildFrost||0);
 let icon=thief&&left>0&&!hidden?String(Math.ceil(left)):{thief:"◈",fighter:"ᛏ",mage:"ᛟ"}[k],label=thief?"Stealth":active>0?Math.ceil(active)+"s":left>0?Math.ceil(left)+"s":name;
 let span=b.querySelector("span"),small=b.querySelector("small");
 if(span.textContent!==icon)span.textContent=icon;
 if(small.textContent!==label)small.textContent=label;
 b.classList.toggle("stealth-recovering",thief&&left>0&&!hidden);
 let aria=thief?(hidden?"End Stealth":left>0?"Stealth recovering": "Enter Stealth"):name;
 if(b.getAttribute?.("aria-label")!==aria)b.setAttribute("aria-label",aria)
}
function drawGuildAura(c){drawEldrAura(c);let col=buff.guildRally>0?"#eb955c":buff.guildFire>0?"#eb7a40":buff.guildFrost>0?"#9cddff":buff.guildHaste>0?"#ba9ce9":null;if(!col)return;c.save();c.strokeStyle=col;c.globalAlpha=.6;c.lineWidth=2;c.beginPath();c.ellipse(player.x,player.y-3,buff.guildFire>0?65:18,buff.guildFire>0?65:8,0,0,Math.PI*2);c.stroke();if(buff.guildFire>0){c.globalAlpha=.06;c.fillStyle=col;c.fill()}c.restore()}
function drawGuildProp(c,p){if(drawCoinProp(c,p)||drawLivingProp(c,p)||drawWonderProp(c,p))return;if(drawArenaProp(c,p))return;if(drawPetSanctuaryProp(c,p))return;if(drawTrialProp(c,p))return;if(drawHiddenProp(c,p))return;if(drawConquestProp(c,p))return;if(drawMarketProp(c,p))return;let x=p.x,y=p.y,k=p.kind,style=GUILD_DATA[k];if(p.type==="guildGate")return;if(p.type==="eldrRelic"){drawEldrRelic(c,p);return}
 if(p.type==="guildTrap"){rect(c,x-10,y-9,20,17,"#38333e");rect(c,x-9,y-8,18,15,"#6b6466");for(let i=-6;i<=6;i+=6)rect(c,x+i,y-5,2,10,p.hard?"#ab7956":"#4c454c");return}
 if(p.type==="bankChest"){prop(c,x,y,"chest",2,clock);rect(c,x-9,y-20,18,3,"#92bcb7");return}
 if(p.type==="guildTreasure"){if(p.arms){prop(c,x,y,"pillar",1,clock);rect(c,x-2,y-33,4,26,"#b9c3ca");return}for(let i=0;i<9;i++){let dx=(i*7%21)-10,dy=(i*11%12)-8;rect(c,x+dx,y+dy,8,5,p.silver?"#9eacb5":"#a67a37");rect(c,x+dx,y+dy,7,2,p.silver?"#e1e7e5":"#efc16a")}return}
 if(p.type==="worldShard"||p.type==="palaceDecor"||p.type==="palacePortal"){let col=p.type==="palacePortal"?"#9de5e8":"#b6f6da";let w=p.type==="palacePortal"?17:6,h=p.type==="palacePortal"?38:20;glow(c,x,y-h/2,w*3,col+"55");poly(c,[[x,y-h],[x+w,y-h*.55],[x+w*.6,y],[x-w*.6,y],[x-w,y-h*.55]],col);poly(c,[[x,y-h+3],[x+w*.45,y-h*.55],[x,y-3],[x-w*.45,y-h*.55]],"#37666d");return}
 if(p.type==="guildExit"){prop(c,x,y,"rune",0,clock);c.fillStyle="#e2d3ad";c.font="10px Georgia";c.textAlign="center";c.fillText("Return",x,y-12);return}
 if(p.type==="guildLeader"||p.type==="guildVendor"){let col=style?.color||"#bcb8b3";if(k==="reroll"||k==="thief"||k==="mage"){shadow(c,x,y,10);poly(c,[[x-9,y-26],[x,y-38],[x+9,y-26],[x+13,y-5],[x+7,y+1],[x-9,y+1],[x-13,y-5]],"#1b1b2a");poly(c,[[x-8,y-25],[x,y-34],[x+8,y-25],[x+9,y-7],[x,y-2],[x-9,y-7]],k==="mage"?"#405c65":"#464052");rect(c,x-5,y-24,10,8,"#171923");rect(c,x-4,y-22,2,2,col);rect(c,x+2,y-22,2,2,col);rect(c,x-1,y-14,2,8,col);if(k==="mage"){rect(c,x+13,y-37,3,37,"#897a5d");rect(c,x+11,y-39,7,6,col)}}else dwarf(c,x,y,CLASSES.find(q=>q.id===(k==="eldr"?"cleric":k==="hunter"?"archer":"knight")),2,0,0,true);c.font="bold 10px Georgia";c.textAlign="center";c.fillStyle=col;c.fillText(p.type==="guildVendor"?style.leader+" · Recruiter":style.leader,x,y-44);return}
}
function addHubGuildServices(h,palace=false){
 let place=(id,type,x,y,extra={})=>h.props.push({id,type,x:x*32+16,y:y*32+16,fw:0,fd:0,...extra});
 if(palace){place("bank","bankChest",19,22);place("portal","palacePortal",23,22);place("merchant","vendor",21,21);place("keeper","sagaNPC",25,21);place("trainer","trainer",27,22);for(let [i,k] of save.home.guilds.entries())place("guildVendor-"+k,"guildVendor",16+i*2,17,{kind:k,name:GUILD_DATA[k].leader})}
 else{place("bank","bankChest",46,47);if(save.home.palace.unlocked)place("worldTreePortal","palacePortal",43,43);for(let [i,k] of save.home.guilds.entries())place("guildVendor-"+k,"guildVendor",38+i*2,48,{kind:k,name:GUILD_DATA[k].leader})}
 if(!palace)addArenaDoor(h);return h
}
function buildPalace(){
 // A separate, walkable celestial residence with broad halls, annexes,
 // balconies of rootwater and 96 fixed, individually collected displays.
 let W=48,H=42,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),props=[],rooms=[],architecture=[];
 let carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){map[j*W+i]=1;floorStyle[j*W+i]=1}},room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)};
 room("Celestial audience hall",13,13,22,18);room("Hall of constellations",13,3,22,8);room("Moonlit archive",3,13,8,18);room("Royal treasury",37,13,8,18);room("Crown of the World Tree",13,33,22,7);room("Dawn terrace",3,3,8,8);room("Astral conservatory",37,3,8,8);
 carve(22,10,4,4);carve(10,20,4,4);carve(34,20,4,4);carve(22,30,4,4);carve(10,6,4,3);carve(34,6,4,3);
 let base=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!base[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>base[(y+dy)*W+x+dx]===1)))map[y*W+x]=2;
 let add=(id,type,x,y,extra={})=>props.push({id,type,x:x*32+16,y:y*32+16,fw:0,fd:0,...extra});
 for(let x of [15,32])for(let y of [15,19,24,28])add("column-"+x+"-"+y,"palaceColumn",x,y,{fw:22,fd:16});
 add("tree","palaceTree",24,5,{fw:38,fd:23});for(let x of [16,20,28,32])add("window-"+x,"palaceWindow",x,3);
 let serviceCoords=[[5,17],[5,23],[39,17],[39,23],[39,28]];
 for(let [i,c] of CRAFTSMEN.entries())if(c.id!=='architect'&&save.home.craftsmen.includes(c.id))add("npc"+c.id,"craftsman",...serviceCoords[i],{craft:c.id,homeNPC:true,size:40});
 for(let r of rooms){for(let x of [r.x+1,r.x+r.w-2])for(let y of [r.y+1,r.y+r.h-2])add("light-"+x+"-"+y,"torch",x,y)}
 // Wide, empty central aisle plus stable display positions along each wing.
 let spots=[];for(let r of rooms)for(let y=r.y+1;y<r.y+r.h-1;y+=2)for(let x=r.x+1;x<r.x+r.w-1;x+=2){if(r===rooms[0]&&y>=19&&y<=25)continue;if(serviceCoords.some(([a,b])=>Math.hypot(a-x,b-y)<1.7)||props.some(p=>Math.hypot(p.x/32-.5-x,p.y/32-.5-y)<1.15))continue;spots.push([x,y])}
 // Interleave across wings so each discovery has its own designated location.
 let ordered=[];for(let i=0;i<spots.length;i++)ordered.push(spots[(i*47)%spots.length]);if(new Set(ordered.map(q=>q.join(","))).size<96)ordered=spots;
 for(let id of save.home.palace.decor){let d=PALACE_COLLECTION[id],q=ordered[id];if(d&&q)add("royal-"+id,"royalFixture",...q,{decorIndex:id,homeDecor:true,fw:["rug","book","banner"].includes(d.type)?0:24,fd:["rug","book","banner"].includes(d.type)?0:13})}
 let s={W,H,map,floorStyle,rooms,props,architecture,enemies:[],loot:[],biome:1,start:{x:24*32+16,y:25*32+16},floor:0,seen:new Set(),home:true,palace:true,bossDead:false,seed:77129};return addHubGuildServices(s,true)
}
function travelPalace(enter){if(!save.home.palace.unlocked||enter&&current!=="home"||!enter&&current!=="palace")return false;current=enter?"palace":"home";transitionTo(enter?buildPalace():buildHome());persist();notify(enter?"World Tree Palace":"Your Hearth",3);return true}
function drawPalaceTile(c,s,x,y,v){let X=x*32,Y=y*32,n=hash(x,y,7511);rect(c,X,Y,32,32,v===2?"#2c3b49":"#40505a");if(v===2){rect(c,X,Y,32,7,"#819e9c");rect(c,X,Y+7,32,2,"#c4b98b");for(let j=10;j<32;j+=9){rect(c,X,Y+j,32,1,"#182830");rect(c,X+((j%2)*13),Y+j,1,9,"#182830")}rect(c,X,Y+28,32,4,"#1d2d36")}
 else{let central=x>=22&&x<=25&&y>=13&&y<=30,base=central?"#415870":n>.5?"#536b6b":"#4b6268";rect(c,X+1,Y+1,30,30,base);
 for(let i=0;i<19;i++){let a=Math.floor(hash(x*32+i,y,511)*29)+1,b=Math.floor(hash(y*32+i,x,551)*29)+1;rect(c,X+a,Y+b,2,1,tone(base,i%2?8:-10))}
 if(central&&(x===22||x===25)){let xx=X+(x===22?5:26);rect(c,xx,Y,2,32,"#b39b58");rect(c,xx+1,Y,1,32,"#e7d399")}rect(c,X+2,Y+2,28,1,"#76918c");rect(c,X+2,Y+29,28,1,"#293f46");if((x+y)%4===0){poly(c,[[X+16,Y+5],[X+27,Y+16],[X+16,Y+27],[X+5,Y+16]],"#789590");poly(c,[[X+16,Y+10],[X+22,Y+16],[X+16,Y+22],[X+10,Y+16]],"#c7b77e")}if(n<.1){rect(c,X+7,Y+11,2,2,"#c6e4db");rect(c,X+23,Y+21,2,1,"#a6ccca")}}
}
function drawRoyalFixture(c,p){let d=PALACE_COLLECTION[p.decorIndex],x=p.x,y=p.y,col=["#e8ce85","#adcfe9","#c7a8e6","#e8b179","#c9dce4","#97dcb3","#e4ddc1","#d4b7f0"][Math.floor(d.id/12)];c.save();if(d.type==="crystal"){glow(c,x,y-20,44,col+"50");poly(c,[[x,y-37],[x+10,y-22],[x+7,y-3],[x-7,y-3],[x-10,y-22]],col);poly(c,[[x,y-34],[x+4,y-21],[x,y-5],[x-4,y-21]],"#e8eeed")}
 else {innFixture(c,{...p,type:d.type,variant:d.id%7,size:d.type==="rug"?56:36,scale:1,w:48,h:32},clock);if(d.type==="lamp")glow(c,x,y-18,50,col+"55");rect(c,x-5,y-4,10,2,col)}c.restore()}
function palaceHearthSummary(){return save.home.palace.unlocked?'<div class="recipe-card"><strong>World Tree Palace</strong><small>'+save.home.palace.decor.length+' / '+PALACE_COLLECTION.length+' royal furnishings recovered. A portal stands in the arrival vestibule.</small></div>':''}
function rerollPanel(p,itId=null){
 if(!scene.secretKind||scene.secretKind!=="reroll"||dist(p,player)>65)return;let it=inventoryItem(itId),all=[...Object.values(player.gear),...player.bag].filter(i=>i&&!i.starter&&!i.rerolled&&Object.keys(i.stats).length);
 let html=header("The Nameless · Chamber of Fate")+'<p>Exchange one existing attribute for one of Fate’s five randomly offered class-appropriate attributes. These offers stay fixed for this chamber. One item per discovered chamber; each item may be reforged only once. The attribute value is recalculated using its original affix budget.</p>';
 if(p.used)html+='<p>The artisan has already worked his magic.</p>';else if(!all.length)html+='<p>No eligible equipment. Initiate gear cannot be reforged.</p>';else{html+='<label>Choose equipment</label><select id="rerollItem"><option value="">Select equipment</option>'+all.map(i=>'<option value="'+esc(i.id)+'" '+(it?.id===i.id?'selected':'')+'>'+esc(i.name)+' · '+RARITIES[i.rarity][0]+'</option>').join('')+'</select>';if(it&&all.includes(it)){html+='<div class="recipe-card"><small>'+esc(statsText(it))+'</small><label>Replace an attribute</label><select id="rerollFrom">'+Object.keys(it.stats).map(k=>'<option value="'+esc(k)+'">'+esc(STAT_NAMES[k]||k)+' · '+it.stats[k]+'</option>').join('')+'</select><label>New attribute</label><select id="rerollTo">'+fateOffers().map(k=>'<option value="'+k+'" '+(Object.hasOwn(it.stats,k)?'disabled':'')+'>'+esc(STAT_NAMES[k]||k)+(Object.hasOwn(it.stats,k)?' (already present)':'')+'</option>').join('')+'</select><button id="doReroll" class="primary">Exchange attribute</button></div>'}}
 openPanel("reroll",html);closeButton();if($("rerollItem"))$("rerollItem").onchange=()=>rerollPanel(p,$("rerollItem").value);if($("doReroll"))$("doReroll").onclick=()=>{let a=$("rerollFrom").value,b=$("rerollTo").value;if(confirm("Permanently replace "+(STAT_NAMES[a]||a)+" with "+(STAT_NAMES[b]||b)+"?")&&applyReroll(p,it.id,a,b)){closePanel();notify("Fate has reforged your equipment",3)}}
}
function applyReroll(p,id,a,b){let it=inventoryItem(id);if(scene.secretKind!=="reroll"||!scene.props.includes(p)||p.used||dist(p,player)>65||!it||it.starter||it.rerolled||!Object.hasOwn(it.stats,a)||Object.hasOwn(it.stats,b)||!fateOffers().includes(b))return false;let f=(.8+it.level*.23)*(1+it.rarity*.23+it.rarity*it.rarity*.035),budget=clamp(it.stats[a]/(AFFIX_MULT[a]||.7),f*.75,f*1.25);delete it.stats[a];it.stats[b]=Math.max(.02,Math.round(budget*(AFFIX_MULT[b]||.7)*100)/100);it.rerolled=true;p.used=true;clampResources();persist();return true}
function validateGuildSave(s){
 let obj=v=>v&&typeof v==="object"&&!Array.isArray(v),int=(v,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=a&&v<=b,point=p=>obj(p)&&Number.isFinite(p.x)&&Number.isFinite(p.y);
 let item=(it,id)=>obj(it)&&typeof it.id==="string"&&typeof it.name==="string"&&it.classId===id&&slots(CLASSES.find(c=>c.id===id)).includes(it.slot)&&int(it.rarity,0,13)&&int(it.level,1,1000000)&&obj(it.stats)&&Object.values(it.stats).every(Number.isFinite)&&Number.isFinite(it.value)&&it.value>=0;
 if(s.home.guilds!=null&&(!Array.isArray(s.home.guilds)||s.home.guilds.some(k=>!["thief","hunter","fighter","mage","eldr"].includes(k))||new Set(s.home.guilds).size!==s.home.guilds.length))return false;let palace=s.home.palace;if(palace!=null&&(!obj(palace)||typeof palace.unlocked!=="boolean"||!Array.isArray(palace.decor)||palace.decor.some(i=>!int(i,0,PALACE_COLLECTION.length-1))||new Set(palace.decor).size!==palace.decor.length))return false;
 for(let [id,p] of Object.entries(s.chars)){
  if(p.bank!=null&&(!Array.isArray(p.bank)||p.bank.length>BANK_SIZE||!p.bank.every(i=>item(i,id))))return false;
  if(p.guild!=null){let g=p.guild;if(!obj(g)||g.kind!=null&&g.kind!==guildFor(id)&&!(id==="cleric"&&g.kind==="mage")||g.eldrReward!=null&&typeof g.eldrReward!=="boolean"||g.pocketMaster!=null&&!int(g.pocketMaster,0,100)||g.pocketReward!=null&&typeof g.pocketReward!=="boolean"||g.huntReward!=null&&typeof g.huntReward!=="boolean"||typeof g.joined!=="boolean"||g.discovered!=null&&typeof g.discovered!=="boolean"||!int(g.rep)||!int(g.step)||!int(g.count)||!int(g.shards,0,50)||!obj(g.cooldowns)||!Object.values(g.cooldowns).every(n=>Number.isFinite(n)&&n>=0)||!Array.isArray(g.rewards)||g.rewards.some(i=>!int(i,0,3))||new Set(g.rewards).size!==g.rewards.length)return false}
  if(p.secretActive!=null&&(!p.run||typeof p.secretActive!=="string"||!p.run.props.some(q=>q.type==="guildGate"&&q.id===p.secretActive)))return false;
  for(let run of [p.run,p.frontier?.run].filter(Boolean))for(let prop of run.props){if(prop.type==="guildGate"){if(prop.sanctuary!=null&&typeof prop.sanctuary!=="boolean"||!GUILD_DATA[prop.kind]||!publicGate(prop.kind)&&guildFor(id)!==prop.kind&&!(id==="archer"&&prop.kind==="thief"&&p.guild?.kind==null)&&!(id==="cleric"&&prop.kind==="mage"&&(p.guild?.kind==="mage"||p.guild?.kind==null))||!point({x:prop.ax,y:prop.ay}))return false;if(prop.stock!=null&&(prop.kind!=="market"||!Array.isArray(prop.stock)||prop.stock.length!==8||!prop.stock.every(q=>obj(q)&&item(q.item,id)&&int(q.price,1)&&typeof q.sold==="boolean")||!prop.stock.some(q=>q.item.rarity>=6)))return false;let d=prop.side;if(d!=null){if(!obj(d)||(d.kaldhavnLayout!=null&&(prop.kind!=="kaldhavn"||d.kaldhavnLayout!==KALD_LAYOUT))||!point(d.pos)||!Array.isArray(d.enemies)||!d.enemies.every(e=>point(e)&&typeof e.id==="string"&&int(e.type,0,ENEMIES.length-1)&&enemyVariantValid(e)&&Number.isFinite(e.hp)&&Number.isFinite(e.max)&&e.max>0&&int(e.level,1)&&Number.isFinite(e.damage)&&Number.isFinite(e.originX)&&Number.isFinite(e.originY))||!Array.isArray(d.loot)||!d.loot.every(l=>point(l)&&typeof l.id==="string"&&(l.type==="gear"?item(l.item,id):l.type==="cosmetic"?validSkinItem(l.item):l.type==="recipe"?obj(l.recipe)&&l.recipe.classId===id:l.type==="fishRecipe"?FISH_BY_ID.has(l.fishId):l.type==="ingredient"?Object.hasOwn(INGREDIENTS,l.ingredient)&&int(l.grade,0,7)&&int(l.amount||1,1):(validChaosLoot(l)||validWhispLoot(l)||validVaultKey(l)||["currency","bait","material"].includes(l.type)&&int(l.amount,1))))||!Array.isArray(d.spent)||!d.spent.every(v=>typeof v==="string")||!Array.isArray(d.seen)||!d.seen.every(v=>int(v,0,(prop.kind==="kaldhavn"&&d.kaldhavnLayout===KALD_LAYOUT?48*72:48*34)-1)))return false}}else if(prop.type==="eldrRelic"&&(id!=="cleric"||!int(prop.relicIndex,0,ELDR_TASKS.length-1)))return false;else if(prop.type==="palaceDecor"&&!int(prop.decorIndex,0,PALACE_COLLECTION.length-1))return false;else if(prop.type==="guildTrap"&&!int(prop.trap,0,2))return false}
 }return true
}

function drawPalaceArchitecture(c,p){
 let x=p.x,y=p.y;
 if(p.type==="palaceColumn"){shadow(c,x,y,14);rect(c,x-13,y-5,26,6,"#26353d");rect(c,x-11,y-9,22,5,"#b7a66b");rect(c,x-8,y-41,16,32,"#778e96");rect(c,x-7,y-39,3,29,"#b4cbc4");rect(c,x+4,y-39,3,29,"#435d70");rect(c,x-12,y-46,24,7,"#bca76d");rect(c,x-10,y-45,20,2,"#efe1a3");poly(c,[[x,y-35],[x+5,y-27],[x,y-19],[x-5,y-27]],"#6ce4d5");glow(c,x,y-27,27,"#a1e7c43d");return}
 if(p.type==="palaceWindow"){rect(c,x-13,y-30,26,30,"#384c58");poly(c,[[x-11,y-2],[x-11,y-22],[x,y-34],[x+11,y-22],[x+11,y-2]],"#c8b477");poly(c,[[x-8,y-4],[x-8,y-20],[x,y-29],[x+8,y-20],[x+8,y-4]],"#76c8d8");rect(c,x-1,y-28,2,24,"#e2edcc");rect(c,x-8,y-14,16,2,"#e2edcc");glow(c,x,y-16,60,"#9be5df31");return}
 if(p.type==="palaceTree"){shadow(c,x,y,35);for(let [dx,dy] of [[-27,0],[23,-1],[-15,8],[13,9]]){c.strokeStyle="#7f8260";c.lineWidth=5;c.beginPath();c.moveTo(x,y-10);c.lineTo(x+dx,y+dy);c.stroke()}
 poly(c,[[x-15,y+4],[x-9,y-23],[x-5,y-55],[x-2,y-78],[x+9,y-66],[x+11,y-30],[x+17,y+4]],"#5b6253");poly(c,[[x-10,y+1],[x-3,y-29],[x+1,y-73],[x+6,y-50],[x+8,y+1]],"#a7ad74");for(let [dx,dy] of [[-28,-48],[-14,-67],[21,-55],[33,-42],[0,-78]]){c.strokeStyle="#a2ae80";c.lineWidth=5;c.beginPath();c.moveTo(x,y-35);c.lineTo(x+dx,y+dy);c.stroke();for(let i=0;i<15;i++){let xx=x+dx+(i*13%28)-14,yy=y+dy+(i*7%19)-10;rect(c,xx,yy,6,4,["#649885","#8cd6a8","#b9e6ae","#d8d998"][i%4])}}
 glow(c,x,y-47,69,"#b8eec54d");}
}

function drawFrostShackles(c,e){if(!(e.guildRoot>0))return;c.save();c.strokeStyle="#a4ddff";c.lineWidth=1.4;for(let i=0;i<6;i++){let a=i*Math.PI/3+clock*.6,x=e.x+Math.cos(a)*12,y=e.y-5+Math.sin(a)*6;c.beginPath();c.ellipse(x,y,4,2,a,0,Math.PI*2);c.stroke()}glow(c,e.x,e.y-4,21,"#93d9ff45");c.restore()}
