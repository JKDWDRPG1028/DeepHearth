"use strict";
// Worldroot: an original, persistent class-specific branching constellation.
// Every node has a real stat or combat effect and consumes one discovered orb.
const ROOT_ROUTES={
 rogue:[
 ['Poison','#91c36b','Venom','poison',['attack','armorPen','agility','hit','poisonRes'],'Viperheart Razors','Mantle of the Green Adder','fang'],
 ['Shadow','#ab91dc','Night','ambush',['crit','dodgeChance','speed','cooldown','power1'],'Eclipse Twins','Cloak of the Unseen Moon','needle'],
 ['Blood','#d17b80','Crimson','bleed',['lifeSteal','physicalDamage','hp','attackPower','power2'],'Sanguine Reavers','Mantle of the Crimson Oath','curve']],
 berserker:[
 ['Fury','#e7a35b','Furnace','fury',['attack','strength','attackPower','power1','energy'],'Twin Furnace Axes','Mantle of the Battlefire','double'],
 ['Ruin','#d27b84','Riven','bleed',['armorPen','crit','damage','power2','hit'],'Bloodwake Cleavers','Cloak of the Riven Host','beard'],
 ['Stoneblood','#a9b8a7','Granite','fortify',['hp','armor','stamina','resist','regen'],'Mountain Oath Axes','Mantle of Granite Kings','jotunbreaker']],
 archer:[
 ['Farshot','#e5c481','Falcon','precision',['crit','hit','attackPower','attack','armorPen'],'Farstar Warbow','Cloak of the Golden Falcon','solar'],
 ['Wildvenom','#9dc77a','Briar','poison',['agility','power1','attack','poisonRes','cooldown'],'Thornveil Bow','Mantle of the Briar Crown','ember'],
 ['Stormhunt','#82b9db','Tempest','lightning',['petPower','petSpeed','speed','power2','attack'],'Thunder Antler Bow','Cloak of the Wild Tempest','rime']],
 templar:[
 ['Aegis','#a3b8cd','Citadel','fortify',['armor','blockChance','blockValue','hp','defense'],'Vow of the Silver Bastion','Mantle of the Citadel','tower'],
 ['Sunfire','#e6bb73','Solar','holy',['spellPower','spellCrit','power1','healPower','manaRegen'],'Dawnforged Judgment','Cloak of the Sun Cathedral','crown'],
 ['Retribution','#b6a3db','Vigil','retaliate',['parry','attackPower','power2','cooldown','resist'],'Oathbreaker’s Toll','Mantle of the Vigilant','anvil']],
 sorcerer:[
 ['Frost','#83cbe0','Glacial','frost',['spellPower','spellCrit','frostRes','power2','manaRegen'],'Scepter of the Frozen Oracle','Mantle of the Ice Stars','wintercrown'],
 ['Inferno','#e38e5c','Ember','fire',['spellPower','spellCrit','power1','fireRes','mana'],'Scepter of the Eternal Pyre','Cloak of the Ember Seraph','brazier'],
 ['Storm','#b8acd9','Astral','lightning',['spellPower','spellCrit','cooldown','attack','manaRegen'],'Rod of the Thunder Choir','Mantle of the Starstorm','spire']],
 knight:[
 ['Blademaster','#d9bb85','Sword','precision',['strength','attackPower','crit','armorPen','power1'],'Gilded Lion Greatblade','Mantle of the Lion Banner','dirgeblade'],
 ['Ironhold','#9eafbe','Iron','fortify',['hp','armor','parry','defense','stamina'],'Citadel Greatsword','Cloak of the Iron Hold','fork'],
 ['Warcaller','#b0c583','Banner','cleave',['power2','attack','petPower','energy','cooldown'],'Blade of the Host','Mantle of the Warcaller','fracture']],
 cleric:[
 ['Renewal','#a4d0a7','Verdant','renew',['healPower','hp','spirit','manaRegen','regen'],'Living Reliquary','Mantle of the Green Saint','reliquary'],
 ['Radiance','#e9d196','Daybreak','holy',['spellPower','spellCrit','power1','healPower','mana'],'Halo of the First Light','Cloak of the Dawn Choir','seraph'],
 ['Graveward','#b2a6d4','Sepulchre','grave',['resist','armor','power2','stamina','cooldown'],'Sepulchral Morningstar','Mantle of the Kindly Dead','palesaint']]
};
const ROOT_EFFECT_DESC={
 poison:'Successful hits can coat enemies in venom for 4 seconds.',ambush:'First strikes against untouched foes gain bonus damage. Genuine stealth openings double that bonus, restore energy once per stealth activation, and briefly stun at rank 3.',bleed:'Successful strikes can inflict a 4-second bleed.',fury:'Successful hits can ignite a short attack-speed burst.',fortify:'Gain additional maximum health and armor.',precision:'Critical strikes deal additional damage.',lightning:'Successful hits can arc to a nearby enemy.',holy:'Hits can release radiant force and restore a little health.',retaliate:'Blocking an incoming hit empowers your next strike.',frost:'Hits can chill an enemy and apply frost damage over time.',fire:'Hits can ignite an enemy for 4 seconds.',cleave:'Hits can cleave a second nearby enemy.',renew:'Successful attacks can restore health.',grave:'Damage against wounded enemies increases.'
};
// Existing ceilings remain the primary curve; small post-ceiling gains reward deep routes.
const ROOT_SOFT_CAPS={precision:23,retaliate:15,ambush:26,grave:22,fury:35,holy:35};
function rootTail(k,n){return Math.max(0,n-(ROOT_SOFT_CAPS[k]??Infinity))}
function rootPrecision(n){return Math.min(.40,n*.018)+Math.min(.035,rootTail('precision',n)*.0025)}
function rootRetaliation(n){return Math.min(.45,n*.03)+Math.min(.10,rootTail('retaliate',n)*.005)}
function rootAmbushPower(n){return Math.min(.65,n*.025)+Math.min(.025,rootTail('ambush',n)*.0025)}
function rootGravePower(n){return Math.min(.38,n*.018)+Math.min(.03,rootTail('grave',n)*.003)}
function rootHolyPower(n){return Math.min(.30,.07+n*.012)+Math.min(.025,rootTail('holy',n)*.003)}
function rootFuryDuration(n){return 2+Math.min(.2,rootTail('fury',n)*.05)}
function rootDotPower(n){return (.11+Math.min(.42,n*.012))*(.86-.30*Math.min(1,n/30))}
function rootEffectText(k,n){
 if(n<=0)return ROOT_EFFECT_DESC[k];
 let pct=v=>Math.round(v*1000)/10+'%',chance=pct(Math.min(.60,.12+n*.014)),dot=pct(rootDotPower(n));
 switch(k){
 case 'poison':case 'bleed':case 'fire':case 'frost':return chance+' chance per successful hit; each of four 1s ticks deals '+dot+' of hit damage. '+(k==='frost'?'Also slows for 2.5s. ':'')+'Refresh extends duration without resetting the next tick; no stacking.';
 case 'ambush':return pct(rootAmbushPower(n))+' bonus damage on a first strike; doubled out of stealth. Stealth opener restores '+Math.min(20,2+n)+' energy once per stealth activation'+(n>=3?' and briefly stuns.':'.');
 case 'fury':return chance+' chance on hit: '+rootFuryDuration(n).toFixed(2)+'s fury (+33% attack speed); at least 0.8s between proc windows.';
 case 'fortify':return '+'+pct(n*.012)+' maximum HP and +'+pct(n*.02)+' armor.';
 case 'precision':return '+'+pct(rootPrecision(n))+' multiplier on critical hits.';
 case 'lightning':case 'cleave':return chance+' chance to hit one nearby secondary foe for '+pct(Math.min(.60,.22+n*.015))+' of damage dealt.';
 case 'holy':return chance+' chance: extra '+pct(rootHolyPower(n))+' hit damage and healing equal to 5% of damage dealt.';
 case 'retaliate':return 'Block to empower your next strike within 4s by '+pct(rootRetaliation(n))+'.';
 case 'renew':return chance+' chance to heal '+pct(Math.min(.05,.012+n*.002))+' of maximum HP on hit.';
 case 'grave':return '+'+pct(rootGravePower(n))+' damage against targets below 50% health.';
 }return ROOT_EFFECT_DESC[k]
}
const ROOT_STAT_LABEL={physicalDamage:'Physical damage',poisonRes:'Poison resistance',fireRes:'Fire resistance',frostRes:'Frost resistance',attack:'Attack speed',power1:'Signature 1 power',power2:'Signature 2 power'};
const ROOT_PERCENT=new Set(['attack','armorPen','crit','hit','dodgeChance','cooldown','lifeSteal','power1','power2','resist','poisonRes','fireRes','frostRes','spellCrit','blockChance','parry','petPower','petSpeed']);
const ROOT_BRANCH_SIZE=120;
const ROOT_STEPS=[1,2,3,4,5,6,7,9,10,13]; // 60 nodes per route, ten growth depths.
function rootSeed(s){let h=2166136261;for(let ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
function rootRandom(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function rootTreeFor(id){
 const rand=rootRandom(rootSeed(id+'-worldroot')),nodes=[],byId=new Map(),routes=ROOT_ROUTES[id],angle0=(rand()-.5)*.4-Math.PI/2;
 for(let b=0;b<3;b++){
  let route=routes[b],angle=angle0+b*2*Math.PI/3+(rand()-.5)*.18,prev=[],index=0;
  for(let depth=1;depth<=10;depth++){
   const count=ROOT_STEPS[depth-1],radius=39+depth*35+rand()*12,layer=[];
   for(let j=0;j<count;j++){
    let spread=count===1?0:(j/(count-1)-.5)*1.67,theta=angle+spread+Math.sin(depth*.85+b)*.13+(rand()-.5)*.095;
    let rad=radius+(rand()-.5)*22, x=480+Math.cos(theta)*rad,y=480+Math.sin(theta)*rad;
    let parents=prev.slice().sort((a,z)=>(a.x-x)**2+(a.y-y)**2-((z.x-x)**2+(z.y-y)**2));
    let req=parents.length?[parents[0].id]:[];if(parents[1]&&rand()<.36)req.push(parents[1].id);
    let capstone=depth===10&&j===Math.floor(count/2),major=capstone||depth===1||((depth>=3)&&(j===Math.floor(count*.35)||j===count-1&&depth%2===0));
    let stat=route[4][Math.floor(rand()*route[4].length)],amount=capstone?4:major?2:ROOT_PERCENT.has(stat)?1:2;
    if(stat==='lifeSteal')amount=capstone?2:major?1:.35;
    if(stat.endsWith('Res')||stat==='crit'||stat==='spellCrit'||stat==='dodgeChance'||stat==='blockChance'||stat==='parry'||stat==='hit')amount*=.5;
    let titles=['Seed','Thread','Talon','Bough','Fang','Knot','Grasp','Branch','Thorn','Crown','Heart','Rune','Vow','Vein','Echo','Star','Root','Iron','Flame','Morrow'];
    let n={id:b+'-'+index,b,depth,x,y,req,major,capstone,stat,amount,effect:major?route[3]:null,effectAmount:capstone?3:major?1:0,name:capstone?route[0]+' · Worldroot Crown':route[2]+' '+titles[(index*7+depth+b*3)%titles.length]+' '+(index+1)};
    index++;nodes.push(n);layer.push(n);byId.set(n.id,n)
   }prev=layer
  }
  // Smaller irregular shoots branch from the established roots. Their origin,
  // curvature, number of links and length vary independently across trees.
  let lane=nodes.filter(n=>n.b===b),candidates=lane.filter(n=>n.depth>1&&n.depth<10);
  for(let attempts=0;index<ROOT_BRANCH_SIZE&&attempts<25000;attempts++){
   let a=candidates[Math.floor(rand()*candidates.length)],theta=rand()*Math.PI*2,r=17+rand()*19,x=a.x+Math.cos(theta)*r,y=a.y+Math.sin(theta)*r,dx=x-480,dy=y-480,rad=Math.hypot(dx,dy),delta=Math.atan2(Math.sin(Math.atan2(dy,dx)-angle),Math.cos(Math.atan2(dy,dx)-angle));
   if(rad<75||rad>415||Math.abs(delta)>.92||nodes.some(n=>Math.hypot(n.x-x,n.y-y)<15))continue;
   let nearby=lane.filter(n=>n!==a&&n.depth<=a.depth&&Math.hypot(n.x-x,n.y-y)<39),req=[a.id];if(nearby.length&&rand()<.35)req.push(nearby[Math.floor(rand()*nearby.length)].id);
   let stat=route[4][Math.floor(rand()*route[4].length)],major=rand()<.24,amount=major?2:ROOT_PERCENT.has(stat)?1:2;if(stat==='lifeSteal')amount=major?1:.35;if(stat.endsWith('Res')||['crit','spellCrit','dodgeChance','blockChance','parry','hit'].includes(stat))amount*=.5;
   let labels=['Filament','Bud','Tendril','Claw','Twist','Spur','Tress','Fiber','Shoot','Leaf','Whorl','Sprig','Burr','Curl','Braid','Crest'];
   let n={id:b+'-'+index,b,depth:Math.min(10,a.depth+1),x,y,req,major,capstone:false,stat,amount,effect:major?route[3]:null,effectAmount:major?1:0,name:route[2]+' '+labels[Math.floor(rand()*labels.length)]+' '+(index+1)};
   index++;lane.push(n);nodes.push(n);byId.set(n.id,n);if(n.depth<10&&rand()<.65)candidates.push(n)
  }
 }
 return {id,nodes,byId,routes}
}
const ROOT_TREES=Object.fromEntries(Object.keys(ROOT_ROUTES).map(id=>[id,rootTreeFor(id)]));
function rootLegacyRaw(){return localStorage.getItem(LEGACY_SAVE_KEY)??localStorage.getItem('deephearth-v160')??localStorage.getItem('deephearth-v159')??localStorage.getItem('deephearth-v158')??localStorage.getItem('deephearth-v157')??localStorage.getItem('deephearth-v156')??localStorage.getItem('deephearth-v155')??localStorage.getItem('deephearth-v1')}
function normRootHero(p){p.rootNodes ||= [];p.rootRewards ||= [];return p}
function validRootSave(s){return Object.entries(s.chars||{}).every(([id,p])=>{
 let t=ROOT_TREES[id],ns=p.rootNodes||[],rw=p.rootRewards||[];if(!t||!Array.isArray(ns)||ns.length>t.nodes.length||!Array.isArray(rw)||new Set(ns).size!==ns.length||new Set(rw).size!==rw.length)return false;
 let owned=new Set();for(let k of ns){let n=t.byId.get(k);if(!n||n.req.length&&!n.req.some(q=>owned.has(q)))return false;owned.add(k)}
 if([p.run,p.frontier?.run].filter(Boolean).some(run=>run.enemies.some(e=>e.rootScale!=null&&(!Number.isInteger(e.rootScale)||e.rootScale<0||e.rootScale>t.nodes.length)||e.talentMini&&(!ENEMIES[e.type]?.talentMini||!/^worldroot-mini-[01]$/.test(e.id)))))return false;
 return rw.every(b=>Number.isInteger(b)&&b>=0&&b<3&&ns.some(k=>t.byId.get(k)?.capstone&&t.byId.get(k).b===b))
})}
const rootCache=new WeakMap();
function rootBonuses(p){let ns=p.rootNodes||[],old=rootCache.get(p);if(old?.count===ns.length&&old?.list===ns)return old;let mods={},fx={};for(let id of ns){let n=ROOT_TREES[p.classId]?.byId.get(id);if(!n)continue;mods[n.stat]=(mods[n.stat]||0)+n.amount;if(n.effect)fx[n.effect]=(fx[n.effect]||0)+n.effectAmount}let b={list:ns,count:ns.length,mods,fx};rootCache.set(p,b);return b}
function rootMod(p,k){return rootBonuses(p).mods[k]||0}
function rootFx(k){return player?rootBonuses(player).fx[k]||0:0}
function rootStatFinish(s,p){let f=rootBonuses(p),v=f.mods.physicalDamage||0;
 if(v){s.physicalDamage*=1+v/100;if(p.classId!=='sorcerer'&&p.classId!=='cleric')s.damage*=1+v/100}
 let fort=f.fx.fortify||0;if(fort){s.hp=Math.round(s.hp*(1+fort*.012));s.armor*=1+fort*.02}
 return s
}
INGREDIENTS.talentOrb={name:'Talent Orb',source:'Ordinary enemies 0.75%; minibosses 18%; floor guardians 30%; settlement 25%; completed Loom 30%; daily arena 25%; fishing casts 0.75%; dungeon pots 0.25%; threat bonuses on new floors; or combine ten fragments.',icon:'✺',fixedGrade:4};
const ROOT_ORB_RATE=.18,ROOT_ORB_GRADE=4;
const ROOT_FRAGMENT_GRADE=2,ROOT_FRAGMENT_COST=10;
const ROOT_REWARD_ODDS=Object.freeze({normal:.0075,miniboss:ROOT_ORB_RATE,boss:.30,settlement:.25,puzzle:.30,arena:.25,fishing:.0075,pot:.0025});
const ROOT_FRAGMENT_ODDS=Object.freeze([.01,.02,.04,.07,.12]);
INGREDIENTS.talentFragment={name:'Shattered Talent Orb',source:'Enemy kills: Common 1%, Uncommon 2%, Rare 4%, Epic 7%, Legendary 12%. Combine 10 into one Talent Orb in Worldroot.',icon:'♦',fixedGrade:ROOT_FRAGMENT_GRADE};
function rootRoll(source,random=Math.random){return Object.hasOwn(ROOT_REWARD_ODDS,source)&&random()<ROOT_REWARD_ODDS[source]}
function rootFragmentRate(e){let d=ENEMIES[e?.type];if(!d||d.tier===3||e.talentMini||d.talentMini||e.wardStone||e.livingFoe)return 0;return ROOT_FRAGMENT_ODDS[Math.max(0,Math.min(4,Math.floor(e.enemyRarity||0)))]||0}
function rootFragmentRoll(e,random=Math.random){let chance=rootFragmentRate(e);return chance>0&&random()<chance}
function rootGroundOrb(p,source,random=Math.random){if(!rootRoll(source,random))return false;drop(p.x,p.y,'ingredient',{ingredient:'talentOrb',grade:ROOT_ORB_GRADE,amount:1});notify('TALENT ORB FOUND!',3.5);log('Talent Orb discovered • '+source,'#b698ed');return true}
function rootGrantOrb(source,random=Math.random){if(!rootRoll(source,random)||!addMat('talentOrb',ROOT_ORB_GRADE,1))return false;log('Talent Orb found • '+source,'#b698ed');return true}
function rootFragmentDrop(e,direct=false,random=Math.random){if(!rootFragmentRoll(e,random))return false;if(direct){if(!addMat('talentFragment',ROOT_FRAGMENT_GRADE,1))return false;log('Shattered Talent Orb recovered',MATERIAL_GRADES[ROOT_FRAGMENT_GRADE][1])}else drop(e.x,e.y,'ingredient',{ingredient:'talentFragment',grade:ROOT_FRAGMENT_GRADE,amount:1});return true}
function rootFragmentCount(){return matCount('talentFragment',ROOT_FRAGMENT_GRADE)}
function rootAtomic(action){
 if(!player||lootTransaction||loadWarning||frameFault||saveConflict)return false;
 let p=normRootHero(player),old={ingredients:{...save.home.ingredients},nodes:p.rootNodes.slice(),rewards:p.rootRewards.slice(),cosmetics:p.cosmeticBag.slice(),hp:p.hp,energy:p.energy,mana:p.mana};
 let ok=false;try{ok=action()&&persist(true)}catch(e){console.warn('Worldroot transaction cancelled',e)}
 if(ok)return true;
 save.home.ingredients=old.ingredients;p.rootNodes=old.nodes;p.rootRewards=old.rewards;p.cosmeticBag=old.cosmetics;p.hp=old.hp;p.energy=old.energy;p.mana=old.mana;rootCache.delete(p);
 notify('Worldroot change cancelled — save unavailable',4);return false
}
function rootCombineFragments(n=1){if(!player||inCombatSafe()||!Number.isSafeInteger(n)||n<1||n>Math.floor(rootFragmentCount()/ROOT_FRAGMENT_COST)||matCount('talentOrb',ROOT_ORB_GRADE)>Number.MAX_SAFE_INTEGER-n)return false;
 if(!rootAtomic(()=>useMat('talentFragment',ROOT_FRAGMENT_GRADE,n*ROOT_FRAGMENT_COST)&&addMat('talentOrb',ROOT_ORB_GRADE,n)))return false;
 notify('Forged '+n+' Talent Orb'+(n===1?'':'s'),3);log('Forged '+n+' Talent Orb'+(n===1?'':'s'),'#b698ed');return true
}
function rootFragmentControls(){let n=rootFragmentCount(),count=Math.floor(n/ROOT_FRAGMENT_COST),blocked=!count||inCombatSafe();return '<div class="root-fragments"><small>Shattered Talent Orbs: '+n+' · 10 fragments = 1 orb</small><div><button id="rootCombine" '+(blocked?'disabled':'')+'>Combine 10</button>'+(count>1?'<button id="rootCombineAll" '+(blocked?'disabled':'')+'>Combine all ('+count+')</button>':'')+'</div></div>'}
function rootBindCombine(refresh){let one=$('rootCombine'),all=$('rootCombineAll');if(one)one.onclick=()=>{if(rootCombineFragments(1))refresh()};if(all)all.onclick=()=>{if(rootCombineFragments(Math.floor(rootFragmentCount()/ROOT_FRAGMENT_COST)))refresh()}}
const ROOT_MINI=[],ROOT_NORMAL=[];
for(let [name,shape,color,hp,damage,speed,attack,tier,art] of [
 ['Scourge Husk','undead','#889a76',1.08,1.04,1.03,'melee',0,'husk'],
 ['Grave Ghoul','undead','#a49b78',.92,1.1,1.37,'charge',0,'ghoul'],
 ['Scourge Bonecaller','hood','#a4b6a6',1.23,1.12,.82,'ranged',1,'bonecaller'],
 ['Undead Tombguard','skeleton','#c3b69e',1.40,1.18,.75,'slam',1,'tombguard'],
 ['Skeletal Warden of Roots','skeleton','#b5b89a',3.5,1.52,.82,'slam',2,'warden'],
 ['Gravetide Harvester','undead','#8eaa9a',3.2,1.48,1.02,'charge',2,'harvester'],
 ['Scourge Oathbreaker','dwarf','#a2a5aa',3.8,1.60,.78,'slam',2,'oathbreaker'],
 ['Deadroot Hexer','hood','#ae94c9',3.1,1.50,.88,'ranged',2,'hexer'],
 ['Marrowfang Abomination','undead','#beb094',3.8,1.55,.92,'poison',2,'abomination']
]){let d={id:ENEMIES.length,name,shape,color,hp,damage,speed,attack,tier,rootArt:art,talentMini:tier===2};ENEMIES.push(d);(d.talentMini?ROOT_MINI:ROOT_NORMAL).push(d.id)}
function addWorldrootEnemies(s,packed){
 if(packed?.worldrootGenerated)return;
 // Existing snapshots receive the two new encounters only on unfinished floors.
 if(s.bossDead)return;
 let random=rootRandom((s.seed^0x55e0ff3)>>>0),rooms=s.rooms.filter((r,i)=>i>1&&dist(roomCenter(r),s.start)>240&&s.enemies.every(e=>e.id!=='boss'||dist(roomCenter(r),e)>160));
 for(let i=0;i<2;i++){let idx=Math.floor(random()*rooms.length),r=rooms.splice(idx,1)[0];if(!r)continue;let options=[];
 for(let y=r.y+1;y<r.y+r.h-1;y++)for(let x=r.x+1;x<r.x+r.w-1;x++){let pt={x:x*32+16,y:y*32+18};if(s.map[y*s.W+x]===1&&s.props.every(p=>dist(p,pt)>30)&&s.enemies.every(e=>dist(e,pt)>35))options.push(pt)}
 if(!options.length){for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){let pt={x:x*32+16,y:y*32+18};if(s.map[y*s.W+x]===1&&s.enemies.every(e=>dist(e,pt)>26)&&s.props.every(p=>dist(p,pt)>20))options.push(pt)}}
 if(!options.length)continue;
 let d=ENEMIES[ROOT_MINI[Math.floor(random()*ROOT_MINI.length)]],e=makeEnemy(d,options[Math.floor(random()*options.length)],s.floor,'worldroot-mini-'+i);e.talentMini=true;s.enemies.push(e)
 }
 if(!packed){let eligible=s.enemies.filter(e=>e.id.startsWith('e')&&ENEMIES[e.type].tier<2);for(let i=0;i<eligible.length;i++){if(random()>.14)continue;let old=eligible[i],d=ENEMIES[ROOT_NORMAL[Math.floor(random()*ROOT_NORMAL.length)]],e=makeEnemy(d,old,s.floor,old.id);Object.assign(old,e)}}
 s.worldrootGenerated=true;
}
function rootEnemySource(e,s=scene){
 let d=ENEMIES[e?.type];if(!d||!s||s.home||s.arena||s.living||e.wardStone||e.adaptiveSummon||e.livingFoe)return null;
 if(e.talentMini||d.talentMini)return !s.secretKind&&!s.lake&&e.talentMini&&d.talentMini?'miniboss':null;
 if(d.tier===3)return !s.secretKind&&!s.lake&&e.id==='boss'?'boss':null;
 return d.tier<3?'normal':null
}
function rootEnemyChance(source){return player?.frontier?(['miniboss','boss'].includes(source)?.05:ROOT_REWARD_ODDS[source]*.5):ROOT_REWARD_ODDS[source]*(scene?.adaptive?.v===2?adaptiveFactor('talent'):1)}
function rootOrbDrop(e,random=Math.random){let source=rootEnemySource(e);return !!source&&random()<rootEnemyChance(source)}
function rootDrop(e,random=Math.random){
 // Called only on a real, first kill (kill marks dead before rewards and persists afterwards).
 if(!scene||scene.home||scene.arena||scene.lake||scene.living||e.adaptiveSummon||e.wardStone||e.livingFoe)return false;
 let source=rootEnemySource(e);
 if(source==='miniboss'||source==='boss')return rootOrbDrop(e,random)&&rootGroundOrb(e,source,()=>0);
 // Complete orbs and fragments are independent rolls. Never suppress fragment chances.
 let orb=source==='normal'&&rootOrbDrop(e,random)&&rootGroundOrb(e,'normal',()=>0),fragment=rootFragmentDrop(e,false,random);
 return !!(orb||fragment)
}
function rootAvailable(n,p=player){return !!n&&!p.rootNodes.includes(n.id)&&(!n.req.length||n.req.some(k=>p.rootNodes.includes(k)))}
function rootRewardStage(b){
 let p=normRootHero(player),tree=ROOT_TREES[p.classId],node=tree.nodes.find(n=>n.capstone&&n.b===b);if(!node||!p.rootNodes.includes(node.id)||p.rootRewards.includes(b))return false;
 let missing=['weapon','cloak'].map(slot=>SKIN_BY_ID.get('worldroot:'+p.classId+':'+b+':'+slot)).filter(d=>!allOwnedSkins().some(it=>it.skinId===d.id));
 if(p.cosmeticBag.length+missing.length>COSMETIC_PACK_SIZE)return false;
 for(let d of missing)p.cosmeticBag.push(makeCosmetic(d));p.rootRewards.push(b);return true
}
function rootReward(b){
 if(!player||inCombatSafe())return false;
 let p=normRootHero(player),node=ROOT_TREES[p.classId].nodes.find(n=>n.capstone&&n.b===b);if(!node||!p.rootNodes.includes(node.id)||p.rootRewards.includes(b))return false;
 let missing=['weapon','cloak'].filter(slot=>!allOwnedSkins().some(it=>it.skinId==='worldroot:'+p.classId+':'+b+':'+slot)).length;
 if(p.cosmeticBag.length+missing>COSMETIC_PACK_SIZE){notify('Free space in your appearance pouch to claim the pair.');return false}
 if(!rootAtomic(()=>rootRewardStage(b)))return false;notify('WORLDROOT HEIRLOOMS UNLOCKED!',4);return true
}
function rootUnlock(id){let p=normRootHero(player),n=ROOT_TREES[p.classId].byId.get(id);if(!rootAvailable(n,p)||inCombatSafe()||matCount('talentOrb',ROOT_ORB_GRADE)<1)return false;
 let claimed=false;
 if(!rootAtomic(()=>{if(!useMat('talentOrb',ROOT_ORB_GRADE,1))return false;p.rootNodes.push(id);rootCache.delete(p);clampResources();if(n.capstone)claimed=rootRewardStage(n.b);return true}))return false;
 if(claimed)notify('WORLDROOT HEIRLOOMS UNLOCKED!',4);else if(n.capstone)notify('Crown unlocked — claim heirlooms when pouch has space',4);return true
}
// The specialized hit effects never recursively generate more talent procs.
let rootAmbushUntil=0,rootAmbushRefunded=false,rootFuryReady=0;
const rootDots=new WeakMap(),rootMarked=new WeakSet(),rootOpening=new WeakSet();
function rootCaptureAmbush(){if(player?.classId==='rogue'&&guildStealth()){rootAmbushUntil=clock+1.25;rootAmbushRefunded=false}}
function rootOutgoing(e,critical){let mult=1,amb=rootFx('ambush'),prec=rootFx('precision'),grave=rootFx('grave');
 if(amb&&!rootMarked.has(e)&&e.hp>=e.max-1e-6){rootOpening.add(e);mult+=rootAmbushPower(amb)*(rootAmbushUntil>0&&clock<=rootAmbushUntil?2:1)}
 else rootOpening.delete(e);
 if(prec&&critical)mult+=rootPrecision(prec);
 if(grave&&e.hp<e.max*.5)mult+=rootGravePower(grave);
 if(buff.rootRetaliation>0){mult+=rootRetaliation(rootFx('retaliate'));buff.rootRetaliation=0}
 return mult
}
function rootApplyDot(e,k,damage,color,source='passive'){
 let dots=rootDots.get(e)||{},old=dots[k];
 // A stronger active Blood Razors bleed retains its own remaining duration;
 // ordinary bleed refreshes cannot erase it or extend that stronger effect forever.
 if(old?.source==='razors'&&source==='passive'&&old.damage>damage)return;
 dots[k]={left:4,next:old?.next??1,damage:Math.max(.5,damage),color,source};rootDots.set(e,dots)
}
function rootOnHit(e,dealt,critical,origin){
 if(dealt<=0||scene!==origin)return;let fresh=rootOpening.has(e)&&!rootMarked.has(e);rootOpening.delete(e);rootMarked.add(e);
 let amb=rootFx('ambush');if(fresh&&amb&&rootAmbushUntil>0&&clock<=rootAmbushUntil){if(!rootAmbushRefunded){player.energy=Math.min(stat().maxEnergy,player.energy+Math.min(20,2+amb));rootAmbushRefunded=true}if(!e.dead&&amb>=3){interruptEnemy(e);e.stun=Math.max(e.stun||0,ENEMIES[e.type].tier===3?.35:Math.min(2,.4+amb*.15))}}
 let f=rootBonuses(player).fx,rand=Math.random,proc=k=>f[k]&&rand()<Math.min(.60,.12+f[k]*.014);
 // Healing is an on-hit benefit even when the triggering hit was lethal.
 if(e.dead){if(proc('renew'))healHero(stat().hp*Math.min(.05,.012+f.renew*.002));if(proc('holy'))healHero(dealt*.05);return}
 for(let [k,col] of [['poison','#a5d36f'],['bleed','#c86d79'],['fire','#ee9a65'],['frost','#8ecfe4']])if(proc(k)){rootApplyDot(e,k,dealt*rootDotPower(f[k]),col);if(k==='frost')e.slow=Math.max(e.slow||0,2.5);addFloat(e.x,e.y-35,k==='bleed'?'Bleeding':k==='poison'?'Venom':k==='fire'?'Ignited':'Chilled',col)}
 if(proc('fury')&&clock>=rootFuryReady){let duration=rootFuryDuration(f.fury);buff.fury=Math.max(buff.fury||0,duration);rootFuryReady=clock+duration+.8}
 if(proc('renew'))healHero(stat().hp*Math.min(.05,.012+f.renew*.002));
 if(proc('holy')){healHero(dealt*.05);damageEnemy(e,dealt*rootHolyPower(f.holy),'#f1d18f')}
 for(let k of ['cleave','lightning'])if(proc(k)&&scene===origin){let t=scene.enemies.find(q=>q!==e&&!q.dead&&!q.wardStone&&dist(e,q)<(k==='cleave'?70:105)&&lineClear(e,q));if(t)damageEnemy(t,dealt*Math.min(.60,.22+f[k]*.015),k==='lightning'?'#a8d7ef':'#e5c28d')}
}
function tickRootDots(dt){let origin=scene;for(let e of scene.enemies){if(e.dead)continue;let dots=rootDots.get(e);if(!dots)continue;for(let k in dots){let d=dots[k],elapsed=Math.min(dt,d.left);d.left-=dt;d.next-=elapsed;while(d.next<=1e-8){d.next+=1;damageEnemy(e,d.damage,d.color);if(scene!==origin||e.dead)break}if(scene!==origin||e.dead)break;if(d.left<=1e-8)delete dots[k]}if(scene!==origin)return}}
function resetRootDots(s){for(let e of s?.enemies||[]){rootDots.delete(e);rootMarked.delete(e);rootOpening.delete(e)}rootAmbushUntil=0;rootAmbushRefunded=false;rootFuryReady=0}
// Two independent trainer oath choices for every existing class.
const ROOT_OATHS={
 berserker:[['Frenzy','Rage of the Forge','rootFrenzy','Gain 5 seconds of fury and strike nearby foes.'],['Bloodguard','Scarlet Bulwark','rootBloodguard','Heal 12% of maximum health and gain a four-second shield.']],
 archer:[['Stormshot','Thunder Volley','rootVolley','Strike up to three nearby targets at bow range.'],['Piercing Hunt','Hunting Mark','rootMark','A precise shot and a 4-second crippling slow.']],
 templar:[['Runeguard','Rune Bastion','rootBastion','Gain a 6-second shield and restore 10% health.'],['Sunbreaker','Solar Verdict','rootSolar','Radiant burst and interrupt nearby casting enemies.']],
 rogue:[['Hemomancer','Blood Razors','rootRazors','Strike twice and inflict a four-second bleed.'],['Nightstalker','Midnight Cut','rootMidnight','Strike from shadow, stun and interrupt the target.']],
 sorcerer:[['Stormbinder','Chain Tempest','rootChain','Lightning arcs to up to four enemies.'],['Spellshield','Astral Sanctuary','rootSanctuary','A five-second shield and 22% mana restoration, capped at 48 mana per activation.']],
 knight:[['Executioner','Felling Stroke','rootFelling','Heavy strike; deals double damage below 35% enemy health.'],['Vanguard','Shieldless Stand','rootStand','Gain a protective ward and interrupt nearby foes.']],
 cleric:[['Lifeweaver','Wellspring','rootWell','Restore health and gain a four-second shield.'],['Exorcist','Banishing Light','rootBanish','Holy area damage with bonus damage against undead.']]
};
for(let [id,arr] of Object.entries(ROOT_OATHS))for(let [name,skill,kind,desc] of arr){PATHS[id].push([name,skill,kind]);PATH_DESC[kind]=desc}
const ROOT_TARGETED=new Set(['rootVolley','rootMark','rootRazors','rootMidnight','rootChain','rootFelling']);
function rootOathTarget(kind){
 if(!ROOT_TARGETED.has(kind))return null;
 let range=['rootVolley','rootMark','rootChain'].includes(kind)?165:78;
 // Same line/range criteria as the attack itself. Ward stones are legitimate single-target strikes.
 let targets=scene.enemies.filter(e=>!e.dead&&dist(e,player)<=range&&lineClear(player,e));
 if(kind==='rootVolley'||kind==='rootChain')targets=targets.filter(e=>!e.wardStone);
 return targets.sort((a,b)=>Number(warded(a))-Number(warded(b))||Number(!!b.wardStone)-Number(!!a.wardStone)||dist(a,player)-dist(b,player))[0]||null
}
function rootOath(kind,st,p){if(!kind.startsWith('root'))return false;
 let ranged=['archer','sorcerer'].includes(cl.id),tar=ROOT_TARGETED.has(kind)?rootOathTarget(kind):nearestEnemy(ranged?165:78),school=usesMana()?'arcane':'physical',d=(usesMana()?Math.max(st.magicDamage,st.damage):st.physicalDamage)*p,
 near=(r,o=player)=>scene.enemies.filter(e=>!e.dead&&!e.wardStone&&dist(e,o)<r&&lineClear(player,e)),hit=(e,m,col='#e6bd8b')=>e?heroHit(e,d*m,school,col):0;
 switch(kind){
 case 'rootFrenzy':buff.fury=Math.max(buff.fury||0,5);near(73).slice(0,4).forEach(e=>hit(e,1.15));break;
 case 'rootBloodguard':healHero(st.hp*.12*p);buff.shield=Math.max(buff.shield||0,4);break;
 case 'rootVolley':if(tar)[tar,...near(90,tar).filter(e=>e!==tar)].slice(0,3).forEach(e=>hit(e,1.35,'#acd8f0'));break;
 case 'rootMark':if(tar&&hit(tar,2.1)>0)tar.slow=Math.max(tar.slow||0,4);break;
 case 'rootBastion':buff.shield=Math.max(buff.shield||0,6);healHero(st.hp*.1*p);break;
 case 'rootSolar':near(83).slice(0,5).forEach(e=>{if(hit(e,1.35,'#f0d488'))interruptEnemy(e)});break;
 case 'rootRazors':if(tar){let n=hit(tar,1.1,'#cb7283');if(!tar.dead)n+=hit(tar,.65,'#cb7283');if(!tar.dead&&n>0){rootApplyDot(tar,'bleed',n*.12,'#cb7283','razors')}}break;
 case 'rootMidnight':if(tar&&hit(tar,1.65,'#be9fe6')){interruptEnemy(tar);tar.stun=Math.max(tar.stun||0,ENEMIES[tar.type].tier===3?.35:3)}break;
 case 'rootChain':if(tar)[tar,...near(112,tar).filter(e=>e!==tar)].slice(0,4).forEach(e=>hit(e,1.42,'#acd9ee'));break;
 case 'rootSanctuary':buff.shield=Math.max(buff.shield||0,5);player.mana=Math.min(st.mana,player.mana+Math.min(48,st.mana*.22));break;
 case 'rootFelling':if(tar)hit(tar,tar.hp<tar.max*.35?3.2:1.6);break;
 case 'rootStand':buff.shield=Math.max(buff.shield||0,4);near(72).slice(0,4).forEach(e=>{if(hit(e,.9))interruptEnemy(e)});break;
 case 'rootWell':healHero((st.hp*.19+st.healPower)*p);buff.shield=Math.max(buff.shield||0,4);break;
 case 'rootBanish':near(88).slice(0,5).forEach(e=>hit(e,['skeleton','undead','hood'].includes(ENEMIES[e.type].shape)?2.0:1.35,'#f5dc9e'));break
 }burst(player.x,player.y-12,'#e4d0a5',16);return true
}
const ROOT_CLOAK_STYLE={
 poison:['living',[[-7,0],[-12,2],[-15,6],[-12,11],[-15,17],[-10,15],[-7,23],[-3,18],[0,25],[4,19],[8,23],[11,15],[15,17],[12,6],[7,0]]],
 ambush:['eclipse',[[-6,0],[-11,1],[-13,5],[-10,12],[-13,24],[-7,21],[-4,26],[0,17],[4,26],[7,21],[13,24],[10,12],[13,5],[6,0]]],
 bleed:['ragged',[[-8,0],[-14,3],[-14,8],[-11,14],[-13,24],[-8,20],[-3,25],[3,18],[8,23],[13,20],[11,11],[15,5],[8,0]]],
 fury:['flame',[[-8,0],[-15,3],[-17,8],[-12,15],[-15,22],[-8,20],[-5,26],[0,21],[5,26],[10,20],[15,22],[12,15],[17,8],[15,3],[8,0]]],
 fortify:['fur',[[-7,0],[-14,1],[-17,5],[-15,10],[-12,13],[-13,18],[-10,22],[-4,23],[0,22],[6,24],[11,22],[14,18],[12,13],[16,8],[14,2],[7,0]]],
 precision:['phoenix',[[-6,0],[-14,2],[-18,6],[-13,9],[-16,13],[-11,15],[-12,20],[-6,18],[-4,24],[0,20],[4,24],[6,18],[12,20],[11,15],[16,13],[13,9],[18,6],[14,2],[6,0]]],
 lightning:['astral',[[-6,0],[-12,1],[-14,6],[-9,12],[-12,20],[-5,23],[-2,18],[0,26],[5,19],[9,23],[12,15],[9,9],[14,5],[7,0]]],
 holy:['ivory',[[-6,0],[-12,1],[-16,5],[-15,10],[-11,15],[-10,21],[-5,24],[0,23],[5,24],[10,21],[11,15],[15,10],[16,5],[12,1],[6,0]]],
 retaliate:['banner',[[-8,0],[-13,1],[-14,6],[-9,12],[-9,22],[-5,24],[0,20],[5,24],[9,22],[9,12],[14,6],[13,1],[8,0]]],
 frost:['silk',[[-7,0],[-12,1],[-16,5],[-14,14],[-13,23],[-7,19],[-2,24],[0,19],[3,25],[7,19],[13,23],[14,14],[16,5],[12,1],[7,0]]],
 fire:['lava',[[-7,0],[-13,2],[-17,6],[-13,11],[-16,18],[-11,16],[-9,24],[-3,19],[0,26],[5,18],[10,24],[13,17],[17,18],[13,11],[17,6],[13,2],[7,0]]],
 cleave:['leather',[[-9,0],[-15,3],[-15,8],[-10,10],[-12,19],[-5,25],[-1,23],[3,22],[11,19],[10,10],[15,8],[15,3],[9,0]]],
 renew:['leaf',[[-7,0],[-12,2],[-15,5],[-12,12],[-14,17],[-10,19],[-7,24],[0,21],[7,24],[10,19],[14,17],[12,12],[15,5],[12,2],[7,0]]],
 grave:['ash',[[-6,0],[-10,1],[-13,4],[-9,12],[-12,25],[-7,22],[-2,20],[1,26],[5,21],[10,23],[12,19],[9,12],[13,4],[10,1],[6,0]]]
};
const ROOT_FX_ART={poison:'nature',ambush:'void',bleed:'blood',fury:'fire',fortify:'frost',precision:'holy',lightning:'arcane',holy:'holy',retaliate:'arcane',frost:'frost',fire:'fire',cleave:'nature',renew:'nature',grave:'void'};
function registerRootSkins(){
 for(let [id,rs] of Object.entries(ROOT_ROUTES))rs.forEach((r,b)=>{
 let rnd=rootRandom(rootSeed(id+b+'silk')),base=r[1],dark=fineRGB(base,'#0b1014',.85),mid=fineRGB(base,'#242128',.47),light=fineRGB(base,'#fff5d4',.58),trim=fineRGB(base,'#927e5a',.49),glow=fineRGB(base,'#fff8dd',.23),fx=ROOT_FX_ART[r[3]],shape=[[-6,0],[-10-Round(rnd()*4),1],[-12-Round(rnd()*3),5],[-11,10]];
 function Round(v){return Math.round(v)}
 let left=-11-rnd()*3,right=11+rnd()*3,len=21+rnd()*4;
 // Unique hem geometry for each motif: lobes, split tails, tapering strips, or feather pennants.
 for(let j=0;j<7;j++){let x=left+(right-left)*j/6,y=len-(Math.abs(x)/14)*(b===1?6:3)+(rnd()-.5)*4+(j%2===0?2:-2);shape.push([Round(x*10)/10,Round(y*10)/10])}
 shape.push([12,10],[12+Round(rnd()*3),5],[10+Round(rnd()*3),1],[6,0]);
 let [kind,cut]=ROOT_CLOAK_STYLE[r[3]],variation=(rootSeed(id+b)%7-3)*.055;
 shape=cut.map(([x,y],i)=>[x*(1+variation)+(i%3===0&&y>8?variation*5:0),y*(1-variation*.7)+(y>10?(rnd()-.5)*1.4:0)]);
 if(id==='rogue'&&r[3]==='ambush'){dark='#0e111c';mid='#282039';light='#a2a3c9';trim='#63518a';glow='#b9a7f7'}
 if(r[3]==='bleed'){dark='#241017';mid='#5e2330';light='#c0827e';trim='#b66254';glow='#ff7788'}
 if(r[3]==='poison'){dark='#101f1a';mid='#345c3a';light='#c7d7a0';trim='#8c9c59';glow='#92e86f'}
 if(r[3]==='fire'||r[3]==='fury'){dark='#21181d';mid='#71342b';light='#f6c897';trim='#b88b50';glow='#ff8b46'}
 let cloak={title:r[6],shape,kind,motif:['rune','seraph','shadow','feather','sun','stars'][rootSeed(id+b)%6],hood:true},
 width=id==='berserker'?7.8+b*.45:id==='rogue'?2.4+b*.3:id==='knight'?3.8+b*.20:5.5+b*.38,
 weapon={title:r[5],profile:r[7],width,reach:id==='rogue'?1.7:id==='knight'?1.4:1.55,mat:0};
 if(id==='archer'){let t=[[[0,0],[3,-5],[4,-10],[0,-17],[-6,-21],[-9,-18]],[[0,0],[2,-4],[-1,-10],[-4,-14],[-3,-18],[-10,-20]],[[0,0],[4,-4],[6,-9],[3,-14],[-4,-19],[-11,-17]]][b];weapon={...weapon,top:t,bottom:t.map(([x,y])=>[x+(b===1?1:0),-y]),width:b===1?2:3,style:['solar','root','prism'][b],detail:['wings','branches','shards'][b]}}
 for(let [slot,name,design] of [['weapon',r[5],weapon],['cloak',r[6],cloak]]){
 let d={id:'worldroot:'+id+':'+b+':'+slot,classId:id,slot:slot==='weapon'?'Weapon skin':'Cloak skin',name,rarity:6,tier:3,variant:b,value:1800,color:glow,elemental:true,elementalStyle:b,treeReward:true,elementalArt:{name,dark,mid,light,trim,glow,fx,texture:slot==='cloak'?['brocade','feather','runes'][b]:'metal',hood:slot==='cloak',design}};COSMETICS.push(d);SKIN_BY_ID.set(d.id,d)
 }
 })
}
registerRootSkins();
// Render the actual in-game chart, not a static concept art. Root paths retain
// their stable position across sessions and have their own organic bends.
function drawRootTree(c,tree,owned=[],selected=null){
 c.save();c.fillStyle='#101615';c.fillRect(0,0,960,960);
 let bg=c.createRadialGradient(480,480,30,480,480,670);bg.addColorStop(0,'#26352c');bg.addColorStop(.43,'#17231e');bg.addColorStop(1,'#101419');c.fillStyle=bg;c.fillRect(0,0,960,960);
 let rand=rootRandom(rootSeed(tree.id+'bark'));
 for(let i=0;i<2600;i++){let x=rand()*960,y=rand()*960;c.fillStyle=rand()<.5?'rgba(175,158,109,.033)':'rgba(0,0,0,.11)';c.fillRect(x,y,1+rand()*3,1+rand()*2)}
 let set=new Set(owned);
 for(let n of tree.nodes){let col=tree.routes[n.b][1],prev=n.req.length?n.req.map(k=>tree.byId.get(k)):[{x:480,y:480,id:null}];for(let a of prev){let active=set.has(n.id)&&(!a.id||set.has(a.id)),avail=!set.has(n.id)&&(!a.id||set.has(a.id)),rng=rootRandom(rootSeed(tree.id+n.id+(a.id||''))),dx=n.x-a.x,dy=n.y-a.y,offset=(rng()-.5)*.47;
 c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(a.x+dx*.36-dy*offset,a.y+dy*.36+dx*offset,n.x-dx*.34+dy*offset,n.y-dy*.34-dx*offset,n.x,n.y);c.lineWidth=active?5:3.3;c.strokeStyle='rgba(0,0,0,.50)';c.stroke();c.lineWidth=active?2.6:avail?1.8:1.15;c.strokeStyle=active?col:avail?'#cabd99':fineRGB(col,'#657067',.70);c.globalAlpha=active?1:avail?.8:.70;c.stroke();c.globalAlpha=1}}
 for(let n of tree.nodes){let color=tree.routes[n.b][1],own=set.has(n.id),avail=!own&&(!n.req.length||n.req.some(k=>set.has(k))),r=n.capstone?13:n.major?8.4:5.4;
 if(own||n.capstone||avail){let halo=c.createRadialGradient(n.x,n.y,1,n.x,n.y,r*2.8);halo.addColorStop(0,color+(own?'85':'37'));halo.addColorStop(1,color+'00');c.fillStyle=halo;c.fillRect(n.x-r*3,n.y-r*3,r*6,r*6)}
 c.beginPath();if(n.capstone||n.major){for(let j=0;j<8;j++){let a=j*Math.PI/4-Math.PI/2,sz=r*(j%2===0?1:.83),x=n.x+Math.cos(a)*sz,y=n.y+Math.sin(a)*sz;j?c.lineTo(x,y):c.moveTo(x,y)}c.closePath()}else c.arc(n.x,n.y,r,0,Math.PI*2);
 c.fillStyle=own?color:avail?'#556158':'#202823';c.fill();c.strokeStyle=own?'#fff0d1':avail?'#e1cc9a':n.capstone?color:fineRGB(color,'#738078',.72);c.lineWidth=own?2.3:avail?1.8:1.2;c.stroke();
 if(n.major){c.fillStyle=own?'#152019':color;c.globalAlpha=own||avail?1:.55;c.font=(n.capstone?'bold 13':'10')+'px serif';c.textAlign='center';c.textBaseline='middle';c.beginPath();c.moveTo(n.x,n.y-(n.capstone?5:2.1));c.lineTo(n.x+(n.capstone?3.5:1.5),n.y);c.lineTo(n.x,n.y+(n.capstone?5:2.1));c.lineTo(n.x-(n.capstone?3.5:1.5),n.y);c.closePath();c.fill();c.globalAlpha=1}
 if(selected===n.id){c.beginPath();c.arc(n.x,n.y,r+5,0,Math.PI*2);c.strokeStyle='#f8e0a4';c.lineWidth=2.5;c.stroke()}
 }
 let g=c.createRadialGradient(475,470,0,480,480,37);g.addColorStop(0,'#756547');g.addColorStop(.45,'#31473b');g.addColorStop(1,'#17211f');c.beginPath();c.arc(480,480,38,0,Math.PI*2);c.fillStyle=g;c.fill();c.strokeStyle='#c2a66b';c.lineWidth=2.6;c.stroke();
 c.strokeStyle='#e3c482';c.lineWidth=3.1;c.lineCap='round';c.beginPath();c.moveTo(480,458);c.lineTo(480,498);c.moveTo(480,474);c.lineTo(466,459);c.moveTo(480,474);c.lineTo(494,459);c.moveTo(480,491);c.lineTo(464,502);c.moveTo(480,491);c.lineTo(496,502);c.stroke();c.fillStyle='#f4d59a';c.beginPath();c.arc(480,479,3,0,Math.PI*2);c.fill();
 for(let b=0;b<3;b++){let ns=tree.nodes.filter(n=>n.b===b&&n.depth===10&&+n.id.split("-")[1]<60),cx=ns.reduce((s,n)=>s+n.x,0)/ns.length,cy=ns.reduce((s,n)=>s+n.y,0)/ns.length,d=Math.hypot(cx-480,cy-480),x=480+(cx-480)/d*450,y=480+(cy-480)/d*450;c.fillStyle=tree.routes[b][1];c.font='bold 20px Georgia';c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#111817';c.lineWidth=5;c.strokeText(tree.routes[b][0],x,y);c.fillText(tree.routes[b][0],x,y)}
 c.restore()
}
let rootView={scale:1,x:0,y:0,selected:null,hero:null};
function rootPanel(){
 normRootHero(player);let tree=ROOT_TREES[player.classId];if(rootView.hero!==player){rootView={scale:1,x:0,y:0,selected:null,hero:player}}

 openPanel('worldroot',header('Worldroot · '+cl.name)+'<div class="root-status"><strong style="color:#c9adeb">✺ '+matCount('talentOrb',4)+' Talent Orbs</strong><span>'+player.rootNodes.length+' / '+tree.nodes.length+' nodes</span></div>'+rootFragmentControls()+'<small class="root-pressure">'+esc(adaptiveSummary())+' One orb per connected node.</small><div class="root-routebar">'+tree.routes.map((r,b)=>'<button data-rootbranch="'+b+'" style="color:'+r[1]+'">'+esc(r[0])+' · '+player.rootNodes.filter(k=>k.startsWith(b+"-")).length+'/'+ROOT_BRANCH_SIZE+'</button>').join('')+'</div><div class="root-mapwrap"><canvas id="rootChart" width="960" height="960" aria-label="Worldroot talent tree"></canvas><div class="root-zoom"><button id="rootMinus" aria-label="Zoom out">−</button><button id="rootFit">Fit</button><button id="rootPlus" aria-label="Zoom in">+</button></div></div><div id="rootDetails"></div><div class="root-rewardlist">'+tree.routes.map((r,b)=>{let earned=player.rootNodes.includes(tree.nodes.find(n=>n.capstone&&n.b===b).id);return '<div><span style="color:'+r[1]+'">'+esc(r[0])+'</span><small>'+esc(r[5]+' & '+r[6])+'</small>'+(player.rootRewards.includes(b)?'<small>Claimed</small>':earned?'<button data-rootclaim="'+b+'">Claim both</button>':'<small>Reach its crown at depth 10</small>')+'</div>'}).join('')+'</div>');
 closeButton();rootBindCombine(rootPanel);let cv=$('rootChart'),c=cv.getContext('2d'),paint=()=>{c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,960,960);c.setTransform(rootView.scale,0,0,rootView.scale,rootView.x,rootView.y);drawRootTree(c,tree,player.rootNodes,rootView.selected);c.setTransform(1,0,0,1,0,0)};
 function zoom(f,cx=480,cy=480){let old=rootView.scale,next=Math.max(1,Math.min(6,old*f));rootView.x=cx-(cx-rootView.x)*next/old;rootView.y=cy-(cy-rootView.y)*next/old;rootView.scale=next;bound();paint()}
 function bound(){let min=960-960*rootView.scale;rootView.x=Math.max(min,Math.min(0,rootView.x));rootView.y=Math.max(min,Math.min(0,rootView.y))}
 function selectNode(n){rootView.selected=n?.id||null;paint();rootDetail(tree)}
 $('rootPlus').onclick=()=>zoom(1.45);$('rootMinus').onclick=()=>zoom(1/1.45);$('rootFit').onclick=()=>{rootView.scale=1;rootView.x=rootView.y=0;paint()};
 document.querySelectorAll('[data-rootbranch]').forEach(el=>el.onclick=()=>{let b=+el.dataset.rootbranch,n=tree.nodes.find(n=>n.b===b&&!player.rootNodes.includes(n.id)&&rootAvailable(n))||tree.nodes.find(n=>n.b===b&&n.capstone);rootView.scale=2.5;rootView.x=480-n.x*2.5;rootView.y=480-n.y*2.5;bound();selectNode(n)});
 document.querySelectorAll('[data-rootclaim]').forEach(el=>el.onclick=()=>{rootReward(+el.dataset.rootclaim);rootPanel()});
 let pointers=new Map(),moved=false,start=null;
 const point=e=>{let r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*960/r.height}};
 cv.addEventListener('pointerdown',e=>{e.preventDefault();cv.setPointerCapture?.(e.pointerId);let p=point(e);pointers.set(e.pointerId,p);if(pointers.size===1){start=p;moved=false}else moved=true});
 cv.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;let p=point(e),old=pointers.get(e.pointerId);if(pointers.size===2){let q=[...pointers.entries()].find(([k])=>k!==e.pointerId)[1],a=Math.hypot(old.x-q.x,old.y-q.y),b=Math.hypot(p.x-q.x,p.y-q.y);if(a>3)zoom(b/a,(p.x+q.x)/2,(p.y+q.y)/2)}else{if(Math.hypot(p.x-start.x,p.y-start.y)>10)moved=true;if(moved){rootView.x+=p.x-old.x;rootView.y+=p.y-old.y;bound();paint()}}pointers.set(e.pointerId,p)});
 cv.addEventListener('pointerup',e=>{let p=point(e);if(pointers.size===1&&!moved){let x=(p.x-rootView.x)/rootView.scale,y=(p.y-rootView.y)/rootView.scale,n=tree.nodes.slice().sort((a,b)=>(a.x-x)**2+(a.y-y)**2-(b.x-x)**2-(b.y-y)**2)[0];if(n&&Math.hypot(n.x-x,n.y-y)<Math.max(11,24/rootView.scale))selectNode(n)}pointers.delete(e.pointerId)});
 cv.addEventListener('pointercancel',()=>{pointers.clear();moved=true});cv.addEventListener('wheel',e=>{e.preventDefault();let p=point(e);zoom(e.deltaY<0?1.2:1/1.2,p.x,p.y)},{passive:false});
 paint();rootDetail(tree)
}
function rootDetail(tree){let n=tree.byId.get(rootView.selected),el=$('rootDetails');if(!el)return;if(!n){el.innerHTML='<p class="root-hint">Tap a node to inspect. Drag to pan; pinch or use + to zoom. Select a branch to jump to its next available talent.</p>';return}
 let got=player.rootNodes.includes(n.id),avail=rootAvailable(n),amount=n.amount,stat=ROOT_STAT_LABEL[n.stat]||STAT_NAMES[n.stat]||n.stat,can=avail&&!inCombatSafe()&&matCount('talentOrb',4)>0;
 el.innerHTML='<div class="root-selection"><strong style="color:'+tree.routes[n.b][1]+'">'+esc(n.name)+'</strong><small>Depth '+n.depth+' · '+(n.capstone?'Crown talent':n.major?'Notable':'Minor talent')+'</small><span>+'+amount+(ROOT_PERCENT.has(n.stat)?' points':'%')+' '+esc(stat)+'</span>'+rootEffectiveNodeHtml(n,got)+(n.effect?'<small>'+esc(rootEffectText(n.effect,(rootBonuses(player).fx[n.effect]||0)+(got?0:n.effectAmount)))+' (effect rank +'+n.effectAmount+')</small>':'')+(n.capstone?'<small>Unlocks the branch weapon and cloak.</small>':'')+'<button id="rootUnlock" '+(!can?'disabled':'')+'>'+ (got?'Unlocked':!avail?'Requires connected talent':inCombatSafe()?'Leave combat to invest':!matCount('talentOrb',4)?'Requires Talent Orb':'Invest 1 Talent Orb')+'</button></div>';
 let q=$('rootUnlock')||el.querySelector('#rootUnlock');if(q)q.onclick=()=>{if(rootUnlock(n.id))rootPanel()}
}
