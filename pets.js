"use strict";
/* Wild Oaths: discoverable companions. The collection is shared by the
   longhouse, but starting a new dwarf always uses Raven or Wolf. */
const PET_SANCTUARY_RATE=.01, PET_BY_ID=new Map(PETS.map(p=>[p.id,p]));
const STARTER_PETS=PETS.filter(p=>p.starter),RARE_PETS=PETS.filter(p=>!p.starter);
const PET_TIMERS={bear:18,drake:12,tortoise:30,hawk:16,bat:14,serpent:10,owl:16};
const PET_GATE="petSanctuary";
GUILD_DATA[PET_GATE]={name:"Wild Sanctuary",zone:"Wild Sanctuary · Trial of the Bond",color:"#c0dbad",arch:"door",chance:PET_SANCTUARY_RATE};
GUILD_PROP_TYPES.push("wildCompanion");
function starterPet(id){return !!PET_BY_ID.get(id)?.starter}
function petOwned(id,s=save){return starterPet(id)||!!s?.home?.companions?.includes(id)}
function ownedPetCount(s=save){return STARTER_PETS.length+(s.home.companions||[]).length}
function normalizePets(s){
 // Preserve a player's original panther instead of deleting a companion
 // already selected by a previous release. New saves do not receive it.
 if(!Array.isArray(s.home.companions)){s.home.companions=[];if(Object.values(s.chars).some(p=>p.pet==="panther"))s.home.companions.push("panther")}
 for(let p of Object.values(s.chars)){p.petTimers??={};if(!petOwned(p.pet,s))p.pet="raven"}
 return s
}
function validPetSave(s){
 let a=s.home.companions,legacy=a==null;
 if(!legacy&&(!Array.isArray(a)||new Set(a).size!==a.length||!a.every(id=>PET_BY_ID.has(id)&&!starterPet(id))))return false;
 for(let p of Object.values(s.chars)){
  if(!starterPet(p.pet)&&!(legacy&&p.pet==="panther")&&!a?.includes(p.pet))return false;
  if(p.petTimers!=null&&(!p.petTimers||typeof p.petTimers!=="object"||Array.isArray(p.petTimers)||!Object.entries(p.petTimers).every(([id,n])=>Object.hasOwn(PET_TIMERS,id)&&Number.isSafeInteger(n)&&n>=0)))return false;
  for(let r of [p.run,p.frontier?.run].filter(Boolean)){
   let gates=r.props.filter(q=>q.type==="guildGate"&&q.kind===PET_GATE);
   if(gates.length>1)return false;
   for(let g of gates){if(!PET_BY_ID.has(g.companionId)||starterPet(g.companionId)||g.petBonded!=null&&typeof g.petBonded!=="boolean"||g.petBonded&&!a?.includes(g.companionId)||g.side?.spent?.includes("wild-companion")&&!g.petBonded)return false}
   for(let e of r.enemies.concat(...r.props.filter(q=>q.side).map(q=>q.side.enemies||[]))){let v=e.petVenom;if(v!=null&&(!v||typeof v!=="object"||!Number.isFinite(v.left)||v.left<0||v.left>4||!Number.isFinite(v.tick)||v.tick<0||v.tick>1.01||!Number.isFinite(v.damage)||v.damage<0||v.damage>1e9))return false}
  }
 }
 return true
}
function petFromSave(id,pick){
 let prior=save.chars[id];if(!prior)return starterPet(pick)?pick:"raven";
 let safe=["home","garden","palace"].includes(prior.location);
 return safe&&petOwned(pick)?pick:petOwned(prior.pet)?prior.pet:"raven"
}
function titlePets(id){
 let prior=save.chars[id];if(!prior)return STARTER_PETS;
 if(!["home","garden","palace"].includes(prior.location))return PETS.filter(p=>p.id===prior.pet);
 return PETS.filter(p=>petOwned(p.id))
}
function petDefinition(){return PET_BY_ID.get(player?.pet)||PET_BY_ID.get("raven")}
function petReady(id,now=Date.now()){return now>=(player.petTimers?.[id]||0)}
function petSpend(id,now=Date.now()){player.petTimers??={};player.petTimers[id]=Math.floor(now+PET_TIMERS[id]*1000)}
function petCooldown(id,now=Date.now()){return Math.max(0,(player.petTimers?.[id]||0)-now)/1000}
function summonPet(id){let p=PET_BY_ID.get(id);if(!p||!petOwned(id)||!player||!["home","garden","palace"].includes(current))return false;player.pet=id;pet={...p,x:player.x-18,y:player.y+8,dir:1,side:1,cd:0,phase:0,moving:false};resetPetVisual(pet);persist();notify(p.name+" accompanies you",3);return true}
function companionPanel(){
 let here=["home","garden","palace"].includes(current),html=header("Companions")+ '<div class="profession-banner"><b>'+ownedPetCount()+' / '+PETS.length+' bonded</b><small>One companion accompanies each dwarf. Collection shared at the Hearth.</small></div><p class="muted">Raven and Wolf are starter choices. Discover the others in the depths: a single 1% roll per new floor, then survive an explosive trap sanctuary. No companion collects loot.</p>'+(here?'':'<p class="warning">Return to the Hearth, grounds or palace to change your companion.</p>')+'<div class="wild-pet-list">'+PETS.map(p=>{let owned=petOwned(p.id),active=player.pet===p.id,cd=active?petCooldown(p.id):0;return '<div class="wild-pet-card '+(active?'selected':'')+' '+(!owned?'locked':'')+'"><canvas width="68" height="64" data-wild-preview="'+p.id+'" data-wild-locked="'+(!owned?'1':'0')+'"></canvas><div><strong style="color:'+p.color+'">'+esc(p.name)+'</strong><small>'+esc(p.role)+' · '+(active?'Active':owned?'Bonded':'Undiscovered')+'</small><b class="wild-pet-ability">'+esc(p.ability)+'</b><small>'+esc(p.desc)+'</small>'+(cd>0?'<small>Recovery '+Math.ceil(cd)+'s</small>':'')+(owned&&!active&&here?'<button data-summon-pet="'+p.id+'">Summon</button>':'')+'</div></div>'}).join('')+'</div>';
 openPanel("companions",html);closeButton();document.querySelectorAll("[data-wild-preview]").forEach(e=>{let c=e.getContext("2d");if(!c)return;c.save();if(e.dataset.wildLocked==="1")c.filter="grayscale(1) brightness(.40)";petArt(c,34,51,e.dataset.wildPreview,0,1,1.33);c.restore()});
 document.querySelectorAll("[data-summon-pet]").forEach(b=>b.onclick=()=>{if(summonPet(b.dataset.summonPet))companionPanel()})
}
// One independent roll on a new frontier floor; avoid duplicates and avoid
// rerolling saved floors/revisits. Existing dungeon RNG streams are untouched.
function addPetSanctuaryFloor(s,packed){
 if(s.home||s.secretKind)return;
 if(!packed&&!player?.frontier){let candidates=RARE_PETS.filter(p=>!petOwned(p.id)),r=rng(s.seed^0x38d761bf);
  if(candidates.length&&r()<PET_SANCTUARY_RATE){let p=guaranteedGuildGate(s,PET_GATE,rng(s.seed^0x74bc910d)),d=candidates[Math.floor(r()*candidates.length)];s.props.push({...p,id:"wild-sanctuary",type:"guildGate",kind:PET_GATE,companionId:d.id,petBonded:false})}
 }
 // All saved entrances remain at their original position, even across
 // other character discoveries. Reuse the existing door facade.
 for(let p of s.props.filter(q=>q.type==="guildGate"&&q.kind===PET_GATE))if(!s.architecture.some(a=>a.type===p.arch&&Math.hypot(a.x-p.ax,a.y-p.ay)<2))s.architecture.push({type:p.arch,x:p.ax,y:p.ay,variant:4});
}
function petSanctuaryGate(){return scene?.secretKind===PET_GATE&&secretParent?.props.find(p=>p.id===scene.gateId&&p.kind===PET_GATE)}
function buildPetSanctuary(parent,gate){
 const W=48,H=34,map=new Uint8Array(W*H),props=[],rooms=[],enemies=[],d=PET_BY_ID.get(gate.companionId)||RARE_PETS[0];
 let seed=(parent.seed^0x4ba9dd37^Math.imul(PETS.indexOf(d)+1,0x251932e7))>>>0,r=rng(seed),point=(x,y)=>({x:x*32+16,y:y*32+16});
 let carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*W+i]=1},room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)},add=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 // One connected serpentine route. Each lane has a randomly chosen
 // traversable gap: a careful adventurer can reach the animal without damage.
 room("The Hidden Threshold",3,23,9,8);room("Briarwire Gallery",16,23,12,8);room("Fang and Flint",32,19,12,12);room("The Trial of Pawprints",30,4,14,10);room("Sanctuary of the Wild",5,3,15,13);
 carve(12,25,4,3);carve(28,25,4,3);carve(36,14,3,5);carve(20,8,10,3);
 let start=point(6,27),end=point(12,6),side=gate.side,claimed=!!gate.petBonded||petOwned(d.id);
 add("return","guildExit",5,28);add("bond-torch-l","torch",9,6);add("bond-torch-r","torch",15,6);if(!claimed)add("wild-companion","wildCompanion",12,6,{companionId:d.id,kind:PET_GATE});
 let traps=new Set(),trapIndex=0;
 function trap(x,y){let k=y*W+x;if(map[k]!==1||traps.has(k)||Math.hypot(x-start.x/32,y-start.y/32)<2.6||Math.hypot(x-end.x/32,y-end.y/32)<3)return;traps.add(k);add("wild-trap-"+trapIndex++,"guildTrap",x,y,{trap:Math.floor(r()*3),hard:true,wild:true})}
 // Constrictions have different open lanes; random traps in larger chambers
 // flank a deliberately reserved continuous track. No hidden untelegraphed
 // damage, impossible walls, or auto-complete route.
 function horBelt(x,y){let gap=Math.floor(r()*3);for(let j=0;j<3;j++)if(j!==gap)trap(x,y+j)}
 function verBelt(x,y){let gap=Math.floor(r()*3);for(let j=0;j<3;j++)if(j!==gap)trap(x+j,y)}
 horBelt(13,25);horBelt(15,25);horBelt(29,25);horBelt(31,25);verBelt(36,15);verBelt(36,18);horBelt(21,8);horBelt(24,8);horBelt(27,8);
 // A reserve path through each chamber keeps randomized decoration and
 // secondary plates from sealing it. Traps in corridors still require turns.
 let roomCandidates=[];
 for(let q of rooms.slice(1,4))for(let y=q.y+1;y<q.y+q.h-1;y++)for(let x=q.x+1;x<q.x+q.w-1;x++){
  if(q.name==="Briarwire Gallery"&&(y===26||x===16||x===27))continue;
  if(q.name==="Fang and Flint"&&(y===26||x===37))continue;
  if(q.name==="The Trial of Pawprints"&&(x===37||y===9))continue;
  roomCandidates.push([x,y])
 }
 for(let i=0,n=12+Math.floor(r()*7);i<n&&roomCandidates.length;i++){let j=Math.floor(r()*roomCandidates.length),[x,y]=roomCandidates.splice(j,1)[0];trap(x,y)}
 // Verify a dry connected safe route at the tile centres, removing the
 // latest secondary hazards only in the rare event a rolled layout seals it.
 function safeRoute(){let a=Math.floor(start.y/32)*W+Math.floor(start.x/32),b=Math.floor(end.y/32)*W+Math.floor(end.x/32),seen=new Set([a]),q=[a];for(let i=0;i<q.length;i++){let k=q[i];if(k===b)return true;for(let j of [k-1,k+1,k-W,k+W])if(map[j]===1&&!traps.has(j)&&!seen.has(j)){seen.add(j);q.push(j)}}return false}
 while(!safeRoute()&&traps.size){let p=props.filter(p=>p.type==="guildTrap").at(-1);if(!p)break;traps.delete(Math.floor(p.y/32)*W+Math.floor(p.x/32));props.splice(props.indexOf(p),1)}
 for(let q of rooms){for(let [x,y] of [[q.x+1,q.y+1],[q.x+q.w-2,q.y+1],[q.x+1,q.y+q.h-2],[q.x+q.w-2,q.y+q.h-2]])if(!traps.has(y*W+x))add("wild-torch-"+props.length,"torch",x,y)}
 let floor=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!floor[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>floor[(y+dy)*W+x+dx]===1)))map[y*W+x]=2;
 let s={W,H,map,props,rooms,enemies,loot:side?.loot||[],biome:d.biome??1,seed,start,floor:parent.floor,seen:new Set(side?.seen||[]),home:false,bossDead:false,secretKind:PET_GATE,gateId:gate.id,wildCompanion:d.id};
 // Spent plates and partially explored sanctuary survive exit/death/reload.
 if(side)for(let p of s.props)if(side.spent?.includes(p.id))p.used=true;
 s.architecture=buildArchitecture(s).filter(a=>!["dais","door","wallLadder","grate"].includes(a.type));return s
}
function petSanctuaryPrompt(p){
 if(p.type==="guildGate"&&p.kind===PET_GATE)return petOwned(p.companionId)?"Enter the explored Wild Sanctuary":"Enter a concealed Wild Sanctuary";
 if(p.type==="wildCompanion")return "Approach "+PET_BY_ID.get(p.companionId)?.name;
 return ""
}
function bondWildPet(p){
 let gate=petSanctuaryGate(),d=PET_BY_ID.get(p?.companionId);
 if(!gate||!d||d.starter||p.used||!scene.props.includes(p)||p.companionId!==gate.companionId||dist(p,player)>52||!lineClear(player,p)||inCombat()||gate.petBonded)return false;
 if(petOwned(d.id)){p.used=true;gate.petBonded=true;persist();notify(d.name+" is already safe at the Hearth");return true}
 save.home.companions.push(d.id);p.used=true;gate.petBonded=true;persist();log("Bonded with "+d.name);notify("RARE COMPANION FOUND!\n"+d.name,6);
 openPanel("newCompanion",header("A new bond forged")+'<div class="wild-bond"><canvas id="bondPreview" width="150" height="112"></canvas><h2 style="color:'+d.color+'">'+esc(d.name)+'</h2><p>'+esc(d.ability)+' · '+esc(d.desc)+'</p><p class="muted">Your companion is permanently available to all your dwarves at the Hearth. Return there to summon it.</p><button id="bondClose" class="primary">Continue</button></div>');let el=$("bondPreview");if(el)petArt(el.getContext("2d"),75,86,d.id,0,1,2.5);$("bondClose").onclick=closePanel;closeButton();return true
}
function petSanctuaryInteract(p){if(p.type==="wildCompanion"){bondWildPet(p);return true}return false}
function drawPetSanctuaryProp(c,p){
 if(p.type==="guildGate"&&p.kind===PET_GATE){let x=p.ax,y=p.ay,claimed=petOwned(p.companionId);let col=claimed?"#918c77":"#d8bd7b"; // engraved paw seal, not a distant beacon
  rect(c,x-6,y-21,12,11,"#292f2b");rect(c,x-5,y-20,10,9,"#6c6c55");pe(c,x,y-14,3,2,col);for(let a of [-4,-1,2,5])rect(c,x+a-1,y-19,2,3,col);return true
 }
 if(p.type==="guildTrap"&&p.wild){let x=p.x,y=p.y,col=["#bd9b72","#c56b43","#a0b67a"][p.trap%3];rect(c,x-12,y-10,24,20,"#20262b");rect(c,x-11,y-10,22,18,"#737478");rect(c,x-9,y-8,18,14,"#393d43");rect(c,x-8,y-7,16,1,"#89817b");for(let k of [-9,7])for(let j of [-8,6])rect(c,x+k,y+j,2,2,"#b4a588");vhDiamond(c,x,y-1,6,6,col);vhDiamond(c,x,y-1,3,3,"#34333b");rect(c,x-1,y-2,2,2,"#d6b779");return true}
 if(p.type==="wildCompanion"){let d=PET_BY_ID.get(p.companionId);if(!d)return true;let x=p.x,y=p.y;
  pe(c,x,y+4,32,17,"#18201f");pe(c,x,y+1,31,16,"#585c50");pe(c,x,y-1,28,14,"#8a8062");pe(c,x,y-1,25,12,"#333e36");pe(c,x,y-1,20,9,"#2a352f");for(let i=0;i<12;i++){let a=i*Math.PI/6,rx=Math.round(x+Math.cos(a)*26),ry=Math.round(y+Math.sin(a)*13)-1;rect(c,rx-1,ry-1,3,3,i%3===0?"#e3c884":"#ae9661")}glow(c,x,y-13,64,d.color+"48");petArt(c,x,y,d.id,clock*4,1,1.25);return true}
 return false
}
function petTrapFactor(){return player?.pet==="fox"?.78:1}
function petMoveFactor(){return player?.pet==="elk"&&!inCombat()?1.08:1}
function petMeleeGuard(v,kind,now=Date.now()){
 if(player?.pet!=="bear"||kind!=="melee"||v<=0||!petReady("bear",now)||!pet||dist(pet,player)>150)return v;
 petSpend("bear",now);queuePetVisual("bear",player);addFloat(player.x,player.y-43,"Stoneguard","#dcb27c");return v*.72
}
function petMiningBonus(random=Math.random){
 if(player?.pet!=="beetle"||random()>=.15)return "";
 let raw=random()<.35,id=raw?"raw_"+themedStoneKey(random,null):random()<.7?"ore":"gem",grade=raw?qualityGrade("mining",player.maxFloor,random):0;addMat(id,grade);queuePetVisual("beetle",player);let msg=matLabel(id,grade);log("Gem Seeker · "+msg);return msg
}
function petHitDamage(d,foe,damage,random=Math.random){
 if(d.id==="wolf"&&foe.hp/foe.max<.40){queuePetVisual("wolf",foe);return damage*1.35;}
 if(d.id==="panther"&&random()<.25){queuePetVisual("panther",foe);addFloat(foe.x,foe.y-37,"Night Pounce",d.color);return damage*1.75}
 return damage
}
function petStrikeSpecial(d,e,base,now=Date.now()){
 if(!Object.hasOwn(PET_TIMERS,d.id)||!petReady(d.id,now)||current!=="dungeon"||!e)return false;
 let origin=scene,trigger=false,st=stat();
 if(d.id==="drake"){
  let other=scene.enemies.filter(o=>o!==e&&!o.dead&&dist(o,e)<64&&lineClear(e,o)).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,3);
  if(other.length){trigger=true;burst(e.x,e.y-8,d.color,12);for(let o of other){if(scene!==origin)break;damageEnemy(o,outgoingMitigation(o,base*.55,"fire",0),d.color)}}
 }else if(d.id==="hawk"){
  if(player.energy<st.maxEnergy-1||st.mana>0&&(player.mana||0)<st.mana-1){trigger=true;player.energy=Math.min(st.maxEnergy,player.energy+8);if(st.mana>0)player.mana=Math.min(st.mana,(player.mana||0)+st.mana*.04)}
 }else if(d.id==="bat"&&!e.dead){
  trigger=true;if(ENEMIES[e.type].tier===3)e.slow=Math.max(e.slow||0,.8);else{e.stun=Math.max(e.stun||0,1.2);interruptEnemy(e);e.charge=null}
 }else if(d.id==="serpent"&&!e.dead){
  trigger=true;e.petVenom={left:4,tick:1,damage:Math.min(1e9,outgoingMitigation(e,base*.90/4,"poison",0))};
 }else if(d.id==="owl"){
  let waits=[0,1,3].map(i=>({i,left:cd[i]}));
  for(let q of waits){if(q.i===3)continue;let a=equippedTrial(q.i);if(a){q.trial=a.id;q.left=Math.max(0,(player.trialReady[a.id]||0)-now)/1000}}
  let a=waits.sort((a,b)=>b.left-a.left)[0];if(a.left>0){trigger=true;if(a.trial)player.trialReady[a.trial]=Math.max(now,player.trialReady[a.trial]-1500);else cd[a.i]=Math.max(0,cd[a.i]-1.5)}
 }
 if(trigger){petSpend(d.id,now);queuePetVisual(d.id,["hawk","owl"].includes(d.id)?player:e);addFloat(player.x,player.y-39,d.ability,d.color);return true}return false
}
function tickPetVenom(dt){
 if(current!=="dungeon")return;let origin=scene;
 for(let e of scene.enemies){if(scene!==origin||paused)break;if(e.dead||!e.petVenom)continue;let v=e.petVenom;if(!e.aggro){delete e.petVenom;continue}let step=Math.min(dt,v.left);v.left=Math.max(0,v.left-step);v.tick-=step;if(v.tick<=1e-7){v.tick=1;damageEnemy(e,v.damage,"#a9c875")}if(v.left<=1e-7||e.dead)delete e.petVenom}
}
function tickPetSupport(now=Date.now()){
 if(current!=="dungeon"||player?.pet!=="tortoise"||!inCombat()||!petReady("tortoise",now)||!pet||dist(pet,player)>140)return false;
 let st=stat();if(player.hp>=st.hp*.40)return false;petSpend("tortoise",now);let healed=healHero(st.hp*.05);if(healed>0)queuePetVisual("tortoise",player);addFloat(player.x,player.y-38,"Mossward +"+Math.round(healed),"#a7d795");return healed>0
}
function drawPetTrapSense(c){
 if(current!=="dungeon"||player?.pet!=="raven")return;
 for(let p of scene.props){if(p.type!=="guildTrap"||p.used||dist(p,player)>150||!lineClear(player,p))continue;c.save();c.strokeStyle="#ffffff";c.lineWidth=1;c.setLineDash([3,3]);c.lineDashOffset=-clock*9;c.beginPath();c.ellipse(p.x,p.y-1,15,11,0,0,Math.PI*2);c.stroke();c.setLineDash([]);vhDiamond(c,p.x,p.y-20,3,4,"#ffffff");c.restore()}
}
