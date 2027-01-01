"use strict";
// Adaptive Depths: measure permanent combat power against a depth-matched common
// equipment benchmark. Snapshot only on new frontier floors; never scale live.
const ADAPTIVE_TRAITS=Object.freeze({
 vampiric:['Vampiric','#da7887'],regenerating:['Regenerating','#a9d68c'],
 vengeful:['Vengeful','#e2ad69'],shielded:['Shielded','#89c4e6'],
 relentless:['Relentless','#c5b9a6'],volatile:['Volatile','#ed8661'],
 summoner:['Summoner','#bfa1df'],frenzied:['Frenzied','#efbc73'],frostbound:['Frostbound','#9adef3']
});
function adaptiveBenchmark(c,floor){
 let l=Math.max(1,floor),f=.8+l*.23,gear={},put=(slot,stats)=>gear[slot]={slot,stats,level:l,rarity:0,condition:100};
 put('Weapon',{damage:Math.round(3.5*f)});
 if(slots(c).includes('Off-hand'))put('Off-hand',{[c.id==='templar'?'armor':'damage']:Math.round(2.5*f)});
 let armor=Math.max(1,Math.round(f*(c.armor==='Heavy'?2.5:c.armor==='Leather'?1.8:1)));
 // A gradually filled set of ordinary gear, not a best-in-slot character.
 ['Chest','Legs','Helm','Boots','Shoulders','Bracers'].slice(0,Math.min(6,2+Math.floor(l/2))).forEach(slot=>put(slot,{armor,...(['Chest','Legs'].includes(slot)?{hp:Math.round(5*f)}:{})}));
 if(l>=4)put('Cloak',{resist:Math.round(1+f*.8),armor:Math.round(f)});
 if(l>=6)put('Ring I',{damage:Math.round(f*.65),hp:Math.round(f*2)});
 if(l>=8)put('Necklace',{hp:Math.round(f*2),crit:f*.2,spellCrit:f*.2});
 return statFor(c,{classId:c.id,level:l,gear,mods:{},rootNodes:[],fishingSkills:{}});
}
function adaptivePower(p,c,floor){
 let a=statFor(c,p),b=adaptiveBenchmark(c,floor),magic=c.id==='sorcerer'||c.id==='cleric';
 const offense=s=>s.damage*(1+(magic?s.spellCrit:s.crit)*.0075)*(1+s.attack*.01)*
  (magic?s.spellHit:s.hit)/100*(1+Math.min(1,s.armorPen/100)*.35)*
  (1+Math.min(200,s.power1+s.power2)*.0018+Math.min(150,s.cooldown)*.0016+Math.min(250,s.petPower)*.0007);
 const durable=s=>s.hp/(1-Math.min(.67,s.armor/(s.armor+62+floor*9))*.65)/
  (1-s.resist/100)/(1-RES_KEYS.reduce((n,k)=>n+(s[k]||0),0)/RES_KEYS.length/100*.45)/
  (1-Math.min(.45,(s.dodgeChance+s.parry+s.blockChance*.35)/100)*.55);
 let offenseRatio=offense(a)/Math.max(1,offense(b)),durability=durable(a)/Math.max(1,durable(b));
 // Approximate lasting proc/ability value, independently of temporary buffs,
 // current HP, bag contents, currency, cosmetics or loot-finding stats.
 let fx=rootBonuses(p).fx,procs=Object.values(fx).reduce((n,v)=>n+Math.max(0,v),0);
 let special=UNIQUE_POWERS.filter(d=>equippedPower(d.id,p)).length+Object.values(heirloomCounts(p)).reduce((n,v)=>n+Math.max(0,Math.floor(v/2)-1),0);
 let unlocked=Math.min(.24,special*.015+procs*.0008+(p.trialLearned?.length||0)*.006+(p.guild?.joined ? .025 : 0)+
  (p.ranks||[]).reduce((n,v)=>n+v,0)*.002+(p.path!=null ? .015 : 0));
 let utility=1+unlocked+Math.min(.08,a.lifeSteal*.003)+Math.min(.04,Math.max(0,a.energy/b.energy-1)*.04);
 let power=(.62*offenseRatio+.30*durability+.08)*utility;
 return {power:clamp(Number.isFinite(power)?power:1000,0,1000),offense:offenseRatio,durability,utility};
}
// Threat is committed only when generating a new frontier floor.
const THREAT_NAMES=['Dormant','Stirring','Hostile','Merciless','Overwhelming'];
const THREAT_LEVELS=[[0,0,0],[.25,.15,.10],[.50,.30,.20],[.75,.40,.35],[1,.50,.50]];
const THREAT_ROLES=Object.freeze({pursuer:['Pursuer','#f1b278'],defender:['Defender','#82c6e3'],healer:['Mender','#9adc9d'],executioner:['Executioner','#e6a095'],trapper:['Trapper','#eac077'],berserker:['Berserker','#ec827c'],necromancer:['Bonecaller','#bfabeb'],volatile:['Volatile','#ed8661']});
const THREAT_COMBOS=[['vampiric','berserker'],['shielded','necromancer'],['frostbound','pursuer'],['vengeful','volatile'],['vengeful','executioner'],['volatile','trapper'],['regenerating','defender'],['relentless','healer']];
function threatCap(floor){return floor<3?1:floor<6?2:floor<10?3:5}
function threatGearTarget(a){return a.power>=3.5?5:a.power>=2.5?4:a.power>=1.75?3:a.power>=1.2?2:1}
function threatState(p,floor,a){return p.legacy?.threat||{rank:Math.min(threatCap(floor),threatGearTarget(a),4),easy:0,lastDepth:0}}
function adaptiveProfile(p,c,floor,revisit=false,chaos=false,prior=null){
 let a=adaptivePower(p,c,floor);if(prior&&prior.power>a.power)a=prior;
 let rank=revisit?1:Math.min(threatCap(floor),threatState(p,floor,a).rank),[hp,damage,traits]=THREAT_LEVELS[rank-1];
 return {v:2,rank,power:a.power,excess:(rank-1)*.75,hp,damage,traits};
}
function adaptiveFloor(s,packed){
 if(packed){s.adaptive=packed.adaptive?{...packed.adaptive}:{v:1,legacy:true,power:1,excess:0,hp:0,damage:0,traits:0};return}
 let revisit=!!player.frontier||s.floor<player.maxFloor;
 let a=s.adaptive=adaptiveProfile(player,cl,s.floor,revisit,!!s.chaos,player.legacy?.nextDepth===s.floor?player.legacy.nextPower:null);
 if(!revisit){let l=legacyOf(player);l.threat??={rank:a.rank,easy:0,lastDepth:0}}
 for(let e of s.enemies){if(e.dead||e.wardStone)continue;let ratio=e.hp/e.max;e.max=Math.max(1,Math.round(e.max*(1+a.hp)));e.hp=Math.max(1,Math.round(e.max*ratio));e.damage*=1+a.damage}
 if(!a.traits)return;
 let rand=rng(s.seed^0x7864e331),eligible=s.enemies.filter(e=>!e.dead&&!e.wardStone&&!e.talentMini&&ENEMIES[e.type].tier<=1&&!conquestEnemy(e)&&!e.id.startsWith('loom-'));
 // Deterministic shuffle; independently of room, loot, and cosmetic generation.
 for(let i=eligible.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[eligible[i],eligible[j]]=[eligible[j],eligible[i]]}
 let limit=Math.ceil(eligible.length*a.traits),rooms=new Map(),count=0,types=Object.keys(ADAPTIVE_TRAITS),roles=Object.keys(THREAT_ROLES).filter(k=>k!=='volatile');
 for(let e of eligible){if(count>=limit)break;let i=s.rooms.findIndex(r=>e.x>=r.x*32&&e.x<(r.x+r.w)*32&&e.y>=r.y*32&&e.y<(r.y+r.h)*32);
  if(i<=0||(rooms.get(i)||0)>=(a.rank>=5?3:a.rank>=3?2:1))continue;
  if(s.floor>=10&&a.rank>=3&&(count===0||rand()<(a.rank>=5?.45:a.rank===4?.30:.18))){let combo=THREAT_COMBOS[Math.floor(rand()*THREAT_COMBOS.length)];[e.adaptiveTrait,e.adaptiveRole]=combo;if(e.adaptiveTrait==='frostbound')e.element='frost'}
  else if(rand()<.65)e.adaptiveRole=roles[Math.floor(rand()*roles.length)];
  else e.adaptiveTrait=types.filter(k=>k!=='frostbound')[Math.floor(rand()*(types.length-1))];
  rooms.set(i,(rooms.get(i)||0)+1);count++;
 }
}
function adaptiveFactor(kind,s=scene){let a=s?.adaptive,scale=a?.v===2?(a.rank-1)/4:clamp((a?.excess||0)/3,0,1);return 1+scale*((a?.v===2?{rarity:.30,heirloom:.25,gold:.25,mats:.25,talent:.25}:{rarity:.20,heirloom:.25,gold:.15,mats:.20})[kind]||0)}
function adaptiveSummary(){
 let s=current==='dungeon'&&!scene?.secretKind?scene:secretParent||dungeonState,a=s?.adaptive,up=adaptiveProfile(player,cl,(player.frontier?.floor||player.floor)+1,false,false,player.legacy?.nextDepth===(player.frontier?.floor||player.floor)+1?player.legacy.nextPower:null);
 let fmt=x=>Math.round(x*100)+'%',currentText=a?.v===2?'Current floor: Threat '+a.rank+' · '+THREAT_NAMES[a.rank-1]+' · +'+fmt(a.hp)+' health, +'+fmt(a.damage)+' damage.':a?'Current floor: previous difficulty snapshot.':'No active floor.';
 return currentText+' Next floor estimate: Threat '+up.rank+' · '+THREAT_NAMES[up.rank-1]+'. Adapts on descent, based on combat performance and permanent power.';
}
function validAdaptiveSave(s){
 for(let p of Object.values(s.chars||{}))for(let r of [p.run,p.frontier?.run].filter(Boolean)){
  let a=r.adaptive;if(a!=null&&(!a||![1,2].includes(a.v)||!Number.isFinite(a.power)||a.power<0||!Number.isFinite(a.excess)||a.excess<0||a.excess>3))return false;
  if(a?.v===1&&!['hp','damage','traits'].every((k,i)=>Number.isFinite(a[k])&&a[k]>=0&&a[k]<=[1.2,.6,.26][i]+1e-8))return false;
  if(a?.v===2&&(!Number.isInteger(a.rank)||a.rank<1||a.rank>5||!['hp','damage','traits'].every((k,i)=>a[k]===THREAT_LEVELS[a.rank-1][i])))return false;
  for(let e of r.enemies){
   if(e.adaptiveTrait!=null&&(!a||!Object.hasOwn(ADAPTIVE_TRAITS,e.adaptiveTrait)||e.wardStone||e.talentMini||ENEMIES[e.type].tier>1))return false;
   if(e.adaptiveRole!=null&&(!a||a.v!==2||!Object.hasOwn(THREAT_ROLES,e.adaptiveRole)||e.wardStone||e.talentMini||e.adaptiveSummon||ENEMIES[e.type].tier>1))return false;
   if(e.adaptiveSummon&&(!a||e.adaptiveTrait||e.adaptiveRole||!e.id.startsWith('echo-')||e.type!==2||typeof e.adaptiveOwner!=='string'||!r.enemies.some(q=>q.id===e.adaptiveOwner&&(q.adaptiveTrait==='summoner'||q.adaptiveRole==='necromancer'))))return false;
   for(let [k,max] of [['adaptiveShieldLeft',.08],['adaptiveShieldTimer',12],['adaptiveRegenDelay',2.5],['adaptiveRegenBudget',.12],['adaptiveRage',6],['adaptiveSummonTime',4],['threatWait',15]])if(e[k]!=null&&(!Number.isFinite(e[k])||e[k]<0||e[k]>max+1e-8))return false;
  }
 }return true
}
// Combat time and normalized health lost, only on genuine frontier combat.
function threatMetrics(s=scene){return s?.legacyRun?.threatMetrics}
function threatTick(dt){let m=threatMetrics();if(!m||!legacyFrontier()||resting||scouting)return;if(scene.enemies.some(e=>!e.dead&&!e.wardStone&&!e.adaptiveSummon&&e.aggro&&dist(e,player)<280))m.seconds=Math.min(1e7,m.seconds+dt)}
function threatDamage(n,s=scene,maxHp=stat().hp){let m=threatMetrics(s);if(m&&legacyFrontier(s)&&n>0)m.damage=Math.min(1e7,m.damage+n/Math.max(1,maxHp))}
function threatClear(s,l,run,live,cleared){
 let m=threatMetrics(s);if(!m||s.adaptive?.v!==2||l.threat?.lastDepth>=s.floor)return;
 let t=l.threat??={rank:s.adaptive.rank,easy:0,lastDepth:0},rank=s.adaptive.rank,units=live.filter(e=>e.dead).reduce((n,e)=>n+(e.id==='boss'?5:e.talentMini?3:1),0);
 let sufficient=cleared>=Math.ceil(live.length*.6)&&units>=8,quick=sufficient&&m.seconds>0&&m.seconds/units<=7&&m.damage/units<=.22&&!run.deaths;
 let hard=run.deaths>=2||(sufficient&&m.damage/units>.65&&m.seconds/units>8);
 // One step per floor. Two fast clears, or strong gear plus a convincing clear.
 let next=rank;if(hard){next=Math.max(1,rank-1);t.easy=0}
 else if(quick){t.easy=Math.min(2,(t.easy||0)+1);let target=threatGearTarget(run.peak||adaptivePower(player,cl,s.floor+1));if(t.easy>=2||target>rank){next=Math.min(5,rank+1);t.easy=0}}
 else {t.easy=0;let target=threatGearTarget(run.peak||adaptivePower(player,cl,s.floor+1));if(!run.deaths&&units>=5&&m.seconds>0&&m.seconds/units<=10&&m.damage/units<=.35&&target>rank)next=Math.min(5,rank+1)}
 t.rank=Math.min(threatCap(s.floor+1),next);t.lastDepth=s.floor;
 if(t.rank!==rank)log('Next floor threat: '+THREAT_NAMES[t.rank-1],'#eac991')
}
function threatRolePlan(e,d,canSee,distance){
 if(!e.adaptiveRole||!e.aggro||!canSee||e.threatWait>0||e.cd>0||e.wind>0||e.stun>0||e.charge||e.guildRoot>0||guildStealth()||scouting||scene.catastrophe||reactionIntent())return false;
 if(scene.enemies.some(q=>q!==e&&!q.dead&&q.wind>0&&q.intent?.threatRole&&dist(q,player)<260))return false;
 let role=e.adaptiveRole,aim=normalAim(e,false),wind,kind,ally=null;
 if(role==='pursuer'&&distance>=70&&distance<=190){wind=1.05;kind='charge'}
 else if(role==='healer'){ally=scene.enemies.filter(q=>q!==e&&!q.dead&&!q.wardStone&&!q.adaptiveSummon&&q.aggro&&q.hp<q.max*.72&&dist(q,e)<125&&lineClear(e,q)).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!ally)return false;wind=1.25;kind='heal'}
 else if(role==='executioner'&&distance<=80){wind=1.15;kind='threatStrike'}
 else if(role==='trapper'&&distance<=170){wind=1.15;kind='threatTrap'}
 else return false;
 // Replace a normal special, not a simultaneous attack. Pursuit and mending
 // can occur even when standard melee swings cannot reach.
 if(['executioner','trapper'].includes(role)&&basicPhase(e,d))return false;
 e.basicLeft=2;e.pressureWait=0;e.wind=wind;e.cd=wind+1.4;e.threatWait=role==='healer'?10:role==='pursuer'?9:12;
 e.intent={kind,aim,range:distance+5,time:wind,ally:ally?.id,threatRole:role};
 if(kind==='threatStrike'||kind==='threatTrap'){let x=kind==='threatStrike'?e.x:player.x+clamp(heroVelocity.x*.22,-30,30),y=kind==='threatStrike'?e.y:player.y+clamp(heroVelocity.y*.22,-30,30);enemyHazard(x,y,kind==='threatStrike'?62:42,wind+.06,kind==='threatTrap'?2.2:.28,adaptiveDamage(e)*(kind==='threatStrike'?2.3:1.1),'#ed9c64',kind==='threatTrap'?'poison':'blast',kind==='threatTrap'?'poison':enemySchool(d,e),e.level);hazards.at(-1).caster=e.id}
 addFloat(e.x,e.y-40,THREAT_ROLES[role][0],THREAT_ROLES[role][1]);face(e,aim.x,aim.y);return true
}
function adaptiveDamage(e){return e.damage*(e.adaptiveTrait==='vengeful'&&e.adaptiveRage>0?1.16:1)}
function adaptiveRecovery(e){return (e.adaptiveTrait==='frenzied'&&e.hp<e.max*.35&&!e.intent?1.12:1)*(e.adaptiveRole==='berserker'&&e.hp<e.max*.40&&!e.intent?1.22:1)}
function adaptiveStrike(e,n,school,kind,level,blockable=true){
 let origin=scene,hit=damagePlayer(n,school,kind,level,blockable);
 if(scene===origin&&hit>0&&e?.adaptiveTrait==='vampiric'&&!e.dead){let amount=Math.min(e.max-e.hp,e.max*.025,hit*.35);if(amount>.1){e.hp+=amount;addFloat(e.x,e.y-36,'+'+Math.round(amount),'#da7887')}}
 return hit
}
function adaptiveAbsorb(e,n){
 if(e.adaptiveRole!=='defender'&&scene?.adaptive?.v===2&&scene.enemies.some(q=>q!==e&&!q.dead&&q.adaptiveRole==='defender'&&q.aggro&&dist(q,e)<104&&lineClear(q,e)))n*=.80;
 if(e.adaptiveTrait==='regenerating')e.adaptiveRegenDelay=2.5;
 if(e.adaptiveTrait!=='shielded')return n;
 let left=e.adaptiveShieldLeft??.08,absorb=Math.min(n,left*e.max);
 if(absorb>0){e.adaptiveShieldLeft=Math.max(0,left-absorb/e.max);e.adaptiveShieldTimer=12;addFloat(e.x,e.y-37,'Ward '+Math.round(absorb),'#89c4e6')}
 return Math.max(0,n-absorb)
}
function adaptiveDeath(e){
 if(!scene?.adaptive||e.adaptiveSummon)return;
 for(let t of scene.enemies)if(t!==e&&!t.dead&&t.adaptiveTrait==='vengeful'&&dist(t,e)<110&&lineClear(t,e)){t.adaptiveRage=6;addFloat(t.x,t.y-40,'Vengeance','#e2ad69')}
 if((e.adaptiveTrait==='volatile'||e.adaptiveRole==='volatile')&&hazards.filter(h=>h.adaptiveVolatile).length<2){
  hazards.push({x:e.x,y:e.y,r:39,delay:1.25,totalDelay:1.25,life:.28,damage:e.damage*.65,color:'#ef9363',type:'blast',school:'fire',level:e.level,tick:0,hit:false,adaptiveVolatile:true});
 }
 // Once the summoner falls, its echo disappears; it never becomes farmable loot.
 for(let t of scene.enemies)if(t.adaptiveOwner===e.id&&!t.dead){t.hp=0;t.dead=true;burst(t.x,t.y-10,'#bfa1df',6)}
}
function adaptiveSummon(e,s){
 if(e.adaptiveSummoned||s.enemies.filter(q=>q.adaptiveSummon&&!q.dead).length>=2)return;
 let pos=null;for(let i=0;i<8;i++){let ang=i*Math.PI/4,p={x:e.x+Math.cos(ang)*42,y:e.y+Math.sin(ang)*42};
  if(walkable(p.x,p.y,7)&&lineClear(e,p)&&dist(p,player)>24&&s.enemies.every(q=>q.dead||dist(q,p)>19)){pos=p;break}}
 if(!pos)return;
 let t=makeEnemy(ENEMIES[2],pos,e.level,'echo-'+e.id);t.adaptiveSummon=true;t.adaptiveOwner=e.id;t.max=t.hp=Math.max(1,Math.round(e.max*.28));t.damage=e.damage*.35;
 t.enemyRarity=0;t.element=e.element;t.variantBalance=1;t.aggro=true;t.cd=1.2;
 if(s.chaos&&e.chaosBase)t.chaosBase={max:Math.max(1,Math.round(e.chaosBase.max*.28)),damage:e.chaosBase.damage*.35,armor:t.armor,magicResist:t.magicResist,element:e.chaosBase.element};
 s.enemies.push(t);e.adaptiveSummoned=true;burst(t.x,t.y-10,'#bfa1df',8);addFloat(e.x,e.y-42,'Summoned','#bfa1df')
}
function adaptiveTickEnemy(e,dt,s){
 let trait=e.adaptiveTrait;if(e.threatWait>0)e.threatWait=Math.max(0,e.threatWait-dt);if(!trait&&!e.adaptiveRole)return;
 if(trait==='vengeful')e.adaptiveRage=Math.max(0,(e.adaptiveRage||0)-dt);
 if(trait==='shielded'&&(e.adaptiveShieldLeft??.08)<.08){if(e.aggro)e.adaptiveShieldTimer=Math.max(0,(e.adaptiveShieldTimer??12)-dt);if(e.adaptiveShieldTimer<=0&&e.aggro){e.adaptiveShieldLeft=.08;e.adaptiveShieldTimer=12}}
 if(trait==='regenerating'){
  e.adaptiveRegenDelay=Math.max(0,(e.adaptiveRegenDelay||0)-dt);
  if(e.aggro&&e.adaptiveRegenDelay<=0&&e.hp<e.max){let f=Math.min(.0065*dt,e.adaptiveRegenBudget??.12,1-e.hp/e.max);e.hp+=e.max*f;e.adaptiveRegenBudget=Math.max(0,(e.adaptiveRegenBudget??.12)-f)}
 }
 if((trait==='summoner'||e.adaptiveRole==='necromancer')&&!e.adaptiveSummoned&&e.aggro&&!guildStealth()&&e.stun<=0&&lineClear(e,player)&&dist(e,player)<180){e.adaptiveSummonTime=Math.min(4,(e.adaptiveSummonTime||0)+dt);if(e.adaptiveSummonTime>=4)adaptiveSummon(e,s)}
}
function drawAdaptiveTrait(c,e,scale){
 let role=THREAT_ROLES[e.adaptiveRole],trait=ADAPTIVE_TRAITS[e.adaptiveTrait],name=role&&trait?[trait[0]+' · '+role[0],role[1]]:role||trait||(e.adaptiveSummon?['Echo','#c5a5e4']:null);if(!name)return;
 c.save();c.font='bold 8px sans-serif';c.textAlign='center';c.lineWidth=2.6;c.strokeStyle='#101219';c.fillStyle=name[1];let y=e.y-36*scale-9;c.strokeText(name[0],e.x,y);c.fillText(name[0],e.x,y);
 if(e.adaptiveTrait==='shielded'&&(e.adaptiveShieldLeft??.08)>0){c.strokeStyle='#9bd8e799';c.lineWidth=1;c.beginPath();c.ellipse(e.x,e.y-13,15*scale,18*scale,0,0,Math.PI*2);c.stroke()}
 c.restore()
}
