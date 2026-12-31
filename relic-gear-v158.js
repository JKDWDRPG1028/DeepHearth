"use strict";
// Heirlooms of the Deep: original physical equipment. Existing regional
// set IDs, recipes, cosmetic IDs and the ordinary rarity table are untouched.
const HEIRLOOM_SLOTS=['Helm','Shoulders','Chest','Bracers','Legs','Boots'];
const HEIRLOOM_PARTS={Helm:'Crown',Shoulders:'Mantle',Chest:'Cuirass',Bracers:'Bracers',Legs:'Legguards',Boots:'Treads'};
const HEIRLOOM_SETS=[
 ['bloodhowl','berserker','Bloodhowl','#b65a4b',[['damage',4,'+4% strike damage'],['lifeSteal',3,'+3 percentage points life steal'],['wounded',12,'Deal 12% more strike damage to foes below half health']]],
 ['ironhide','berserker','Ironhide','#aa987c',[['armor',8,'+8% armor'],['guardReduce',8,'Take 8% less remaining damage while holding Block'],['guardResource',8,'Successful held blocks restore 8 energy (5s recovery)']]],
 ['emberwrath','berserker','Emberwrath','#e98f58',[['fireRes',8,'+8 percentage points fire resistance'],['critEmber',12,'Critical strikes cleave one nearby foe for 12% of damage dealt (5s recovery)'],['critFlare',22,'Critical strikes erupt in fire, dealing 22% of damage dealt to up to 3 nearby foes (9s recovery)']]],
 ['farstrider','archer','Farstrider','#a9b77e',[['damage',4,'+4% strike damage'],['far',10,'Deal 10% more strike damage from at least 96 world pixels away'],['critEcho',30,'Distant critical strikes ricochet into one nearby enemy for 30% of damage dealt (6s recovery)']]],
 ['thornwarden','archer','Thornwarden','#6eae81',[['dodgeChance',3,'+3 percentage points dodge chance'],['avoidResource',7,'A successful evasion restores 7 energy (5s recovery)'],['avoidSlow',3,'A successful evasion slows nearby foes for 3 seconds (8s recovery)']]],
 ['rimequiver','archer','Rimequiver','#86c5d9',[['frostRes',8,'+8 percentage points frost resistance'],['critChill',3,'Critical strikes chill their target for 3 seconds (5s recovery)'],['slowed',12,'Deal 12% more strike damage to slowed or rooted foes']]],
 ['dawnshield','templar','Dawnshield','#d6bd78',[['armor',8,'+8% armor'],['guardResource',7,'Successful held blocks restore 7 energy and half as much mana (5s recovery)'],['guardPulse',34,'Successful held blocks pulse holy damage around you (34% of strike damage to up to 3 enemies, 9s recovery)']]],
 ['sunhammer','templar','Sunhammer','#daa665',[['damage',4,'+4% strike damage'],['critHeal',8,'Critical strikes heal for 8% of damage dealt (4s recovery)'],['wounded',12,'Deal 12% more strike damage to foes below half health']]],
 ['thunderward','templar','Thunderward','#9aaddc',[['lightningRes',8,'+8 percentage points lightning resistance'],['guardCharge',5,'A successful held block empowers your next strike within 5 seconds by 10% (5s recovery)'],['charged',18,'Charged strikes now deal 18% additional damage instead of 10%']]],
 ['dreadstalker','rogue','Dreadstalker','#92a66b',[['poisonBoost',20,'Dash-knife poison deals 20% more damage (6% becomes 7.2% maximum HP per tick)'],['interruptEnergy',12,'Successful interrupts restore 12 energy (3s recovery)'],['poisonStealth',20,'20% chance to enter Stealth for 15 seconds after killing a poisoned foe (12s recovery; enemy detection still applies)']]],
 ['shadowweave','rogue','Shadowweave','#a691bf',[['dodgeChance',3,'+3 percentage points dodge chance'],['avoidResource',7,'Successful evasion restores 7 energy (5s recovery)'],['avoidCharge',5,'Evasion empowers your next strike within 5 seconds by 15% (5s recovery)']]],
 ['gravefang','rogue','Gravefang','#b9868b',[['crit',3,'+3 percentage points critical chance'],['wounded',8,'Deal 8% more strike damage to foes below half health'],['critEnergy',9,'Critical strikes restore 9 energy (5s recovery)']]],
 ['rimecaller','sorcerer','Rimecaller','#92c9df',[['frostRes',8,'+8 percentage points frost resistance'],['critChill',3,'Critical spells chill their target for 3 seconds (5s recovery)'],['slowed',12,'Deal 12% more spell damage to slowed or rooted foes']]],
 ['emberseer','sorcerer','Emberseer','#dc9061',[['spellCrit',3,'+3 percentage points spell critical chance'],['critEmber',15,'Critical spells singe one nearby foe for 15% of damage dealt (5s recovery)'],['critFlare',24,'Critical spells erupt in fire for 24% of damage dealt to up to 3 nearby foes (9s recovery)']]],
 ['stormscribe','sorcerer','Stormscribe','#a69fdc',[['manaRegen',10,'+10% mana regeneration'],['critMana',8,'Critical spells restore 8 mana (5s recovery)'],['critEcho',28,'Critical spells arc into one nearby foe for 28% of damage dealt (6s recovery)']]],
 ['stoneguard','knight','Stoneguard','#ac9d86',[['armor',8,'+8% armor'],['guardReduce',8,'Take 8% less remaining damage while holding Block'],['guardPulse',34,'Successful held blocks shock nearby foes (34% of strike damage to up to 3 enemies, 9s recovery)']]],
 ['oathbreaker','knight','Oathbreaker','#a66a67',[['damage',4,'+4% strike damage'],['close',8,'Deal 8% more strike damage to foes within 40 world pixels'],['wounded',10,'Deal 10% more strike damage to foes below half health']]],
 ['stormblade','knight','Stormblade','#9faed6',[['lightningRes',8,'+8 percentage points lightning resistance'],['critEcho',22,'Critical strikes arc into one nearby enemy for 22% of damage dealt (6s recovery)'],['critEnergy',9,'Critical strikes restore 9 energy (5s recovery)']]],
 ['lifewarden','cleric','Lifewarden','#a9c58e',[['hp',5,'+5% maximum health'],['critHeal',10,'Critical strikes heal for 10% of damage dealt (4s recovery)'],['lowHeal',12,'While below 50% health, strikes heal an additional 12% of damage dealt (5s recovery)']]],
 ['sunrelic','cleric','Sunrelic','#d9bc83',[['damage',4,'+4% holy strike damage'],['critMana',7,'Critical strikes restore 7 mana (5s recovery)'],['critFlare',22,'Critical strikes release holy light for 22% of damage dealt to up to 3 nearby foes (9s recovery)']]],
 ['veilkeeper','cleric','Veilkeeper','#a697cc',[['shadowRes',8,'+8 percentage points shadow resistance'],['areaReduce',8,'Take 8% less damage from area attacks'],['guardResource',8,'Successful held blocks restore 8 energy and 4 mana (5s recovery)']]]
].map(([id,classId,name,color,bonuses])=>({id,classId,name,color,bonuses}));
const HEIRLOOM_BY_ID=new Map(HEIRLOOM_SETS.map(d=>[d.id,d]));
const UNIQUE_POWERS=[
 {id:'unburied',name:'Ring of the Unburied',slots:['Ring I','Ring II'],color:'#a5b6b3',desc:'Once every 120 seconds, survive an otherwise fatal hit or damaging ailment with exactly 1 HP.'},
 {id:'winterfang',name:'Winterfang',slots:['Weapon'],color:'#9cdef1',desc:'Critical strikes have a 15% chance to freeze up to 4 nearby foes for 1.8 seconds. Bosses are chilled instead. 8-second recovery.'},
 {id:'wanderer',name:'Boots of the Wanderer',slots:['Boots'],color:'#a2ba8c',desc:'Actually evading an incoming attack by dashing or dodging restores 10 energy. 4-second recovery.'},
 {id:'fallenking',name:'Pendant of the Fallen King',slots:['Necklace'],color:'#b78dbd',desc:'Strike damage increases as health decreases, up to 15% additional damage near death.'},
 {id:'bloodbound',name:'Bloodbound Gauntlets',slots:['Bracers'],color:'#d7877d',desc:'Strikes against foes already below half health restore an additional 8% of damage dealt as health.'}
];
const UNIQUE_BY_ID=new Map(UNIQUE_POWERS.map(d=>[d.id,d]));
const HEIRLOOM_RATES={boss:[.075,.035],elite:[.006,.003],enemy:[.0018,.0009]};
const HEIRLOOM_COOLDOWNS=new Set(['unburied','winterfang','wanderer','guardResource','guardPulse','guardCharge','avoidResource','avoidSlow','avoidCharge','critEmber','critFlare','critEcho','critHeal','critEnergy','critMana','critChill','interruptEnergy','poisonStealth','lowHeal']);
function heirloomSet(it){return it&&HEIRLOOM_BY_ID.get(it.heirloomSet)}
function uniquePower(it){return it&&UNIQUE_BY_ID.get(it.uniquePower)}
function heirloomGear(it){return !!(heirloomSet(it)||uniquePower(it))}
function setPieceName(d,slot){return d.name+' '+HEIRLOOM_PARTS[slot]}
function uniqueItemName(d,c){return d.id==='winterfang'?d.name+' · '+baseName('Weapon',c):d.name}
function validHeirloomItem(it){
 if(!it)return true;
 if(it.heirloomSet==null&&it.uniquePower==null)return true;
 if(it.heirloomSet!=null&&it.uniquePower!=null||isCosmetic(it)||it.set!=null||it.starter===true)return false;
 let c=CLASSES.find(c=>c.id===it.classId);if(!c)return false;
 if(it.heirloomSet!=null){let d=heirloomSet(it);return !!d&&d.classId===it.classId&&HEIRLOOM_SLOTS.includes(it.slot)&&it.rarity===4&&it.name===setPieceName(d,it.slot)}
 let d=uniquePower(it);return !!d&&d.slots.includes(it.slot)&&it.rarity===6&&it.name===uniqueItemName(d,c)
}
function validHeirloomSave(s){
 return Object.values(s.chars).every(p=>p.heirloomReady==null||p.heirloomReady&&typeof p.heirloomReady==='object'&&!Array.isArray(p.heirloomReady)&&Object.entries(p.heirloomReady).every(([k,v])=>HEIRLOOM_COOLDOWNS.has(k)&&Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000))
}
function makeHeirloomSet(level,d,slot,c){let it=makeItem(level,4,slot,c);it.heirloomSet=d.id;it.name=setPieceName(d,slot);return it}
function makeUniqueGear(level,d,slot,c){let it=makeItem(level,6,slot,c);it.uniquePower=d.id;it.name=uniqueItemName(d,c);return it}
function rollHeirloomGear(level,c,source,rand=Math.random,bonus=1){
 let rates=HEIRLOOM_RATES[source];if(!rates)return null;
 let n=rand();if(n<rates[0]*bonus){let defs=HEIRLOOM_SETS.filter(d=>d.classId===c.id),d=defs[Math.floor(rand()*defs.length)],slot=HEIRLOOM_SLOTS[Math.floor(rand()*HEIRLOOM_SLOTS.length)];return makeHeirloomSet(level,d,slot,c)}
 if(n<(rates[0]+rates[1])*bonus){let d=UNIQUE_POWERS[Math.floor(rand()*UNIQUE_POWERS.length)],slot=d.slots[Math.floor(rand()*d.slots.length)];return makeUniqueGear(level,d,slot,c)}
 return null
}
function dropHeirloom(e){
 if(!e||scene?.living||scene?.arena||e.wardStone||!e.dead||current!=='dungeon')return null;
 let tier=ENEMIES[e.type].tier,source=tier===3?'boss':tier===2?'elite':'enemy';
 let it=rollHeirloomGear(Math.max(1,e.level),cl,source,Math.random,adaptiveFactor("heirloom"));if(it){drop(e.x,e.y,'gear',{item:it});log((it.heirloomSet?'Set piece: ':'Unique: ')+it.name,RARITIES[it.rarity][1])}return it
}
function heirloomCounts(p){
 let counts={};for(let slot of HEIRLOOM_SLOTS){let it=p?.gear?.[slot],d=heirloomSet(it);if(d&&d.classId===p.classId&&it.slot===slot&&itemCondition(it)>0)counts[d.id]=(counts[d.id]||0)+1}return counts
}
function heirloomCount(p,id){return heirloomCounts(p)[id]||0}
function heirloomEffects(p=player){
 let effects={},counts=heirloomCounts(p);
 for(let [id,count] of Object.entries(counts)){let d=HEIRLOOM_BY_ID.get(id);for(let i=0;i<3;i++)if(count>=2*(i+1)){let [k,v]=d.bonuses[i];effects[k]=(effects[k]||0)+v}}
 return effects
}
function equippedPower(id,p=player){
 return !!p&&Object.entries(p.gear||{}).some(([slot,it])=>it?.uniquePower===id&&it.classId===p.classId&&UNIQUE_BY_ID.get(id)?.slots.includes(slot)&&itemCondition(it)>0)
}
function heirloomStatBonuses(s,p){
 let f=heirloomEffects(p);
 for(let key of ['armor','hp','manaRegen'])if(f[key])s[key]=key==='hp'?Math.round(s[key]*(1+f[key]/100)):s[key]*(1+f[key]/100);
 for(let [k,cap] of Object.entries({crit:65,spellCrit:65,dodgeChance:32,lifeSteal:20,fireRes:60,frostRes:60,lightningRes:60,shadowRes:60}))if(f[k])s[k]=Math.min(cap,(s[k]||0)+f[k]);
 if(f.damage){let v=1+f.damage/100;for(let k of ['damage','physicalDamage','magicDamage'])s[k]*=v}
 return s
}
function heirloomCombat(){return !!player&&!!scene&&combatLocation()&&!scene.living&&!livingBrawl()}
function heirloomReady(k){return (player.heirloomReady?.[k]||0)<=Date.now()}
function heirloomCooldown(k,sec){player.heirloomReady??={};player.heirloomReady[k]=Date.now()+sec*1000}
function heirloomProc(k,sec){if(!heirloomReady(k))return false;heirloomCooldown(k,sec);return true}
function heirloomFloat(text,color='#afdbbf'){addFloat(player.x,player.y-44,text,color)}
function heirloomResources(energy,mana=0){
 let st=stat(),e=player.energy,m=player.mana||0;player.energy=Math.min(st.maxEnergy,e+energy);player.mana=Math.min(st.mana,m+mana);
 return player.energy-e+player.mana-m
}
function heirloomOutgoing(e,s){
 if(!heirloomCombat())return 1;
 let a=heirloomEffects(),bonus=0,wounded=e.hp<e.max*.5;
 if(wounded)bonus+=a.wounded||0;
 if(dist(e,player)>=96)bonus+=a.far||0;if(dist(e,player)<=40)bonus+=a.close||0;
 if(e.slow>0||e.guildRoot>0)bonus+=a.slowed||0;
 if(equippedPower('fallenking'))bonus+=15*(1-clamp(player.hp/s.hp,0,1));
 if(buff.heirloomGuard>0&&a.guardCharge){bonus+=a.charged||10;buff.heirloomGuard=0}
 if(buff.heirloomEvade>0&&a.avoidCharge){bonus+=15;buff.heirloomEvade=0}
 return 1+Math.min(30,bonus)/100
}
function heirloomLifeSteal(wounded){return heirloomCombat()&&wounded&&equippedPower('bloodbound')?.08:0}
function heirloomTargets(origin,exclude,n,range){
 return scene.enemies.filter(q=>q!==exclude&&!q.dead&&!q.wardStone&&!warded(q)&&dist(q,origin)<=range&&lineClear(origin,q)).sort((a,b)=>dist(a,origin)-dist(b,origin)).slice(0,n)
}
function heirloomPulse(origin,exclude,n,range,damage,school,color){
 let start=scene;for(let e of heirloomTargets(origin,exclude,n,range)){if(scene!==start||paused)break;damageEnemy(e,outgoingMitigation(e,damage,school,stat().armorPen),color)}
}
function heirloomChill(e,duration){if(!e||e.dead||e.wardStone||warded(e))return;e.slow=Math.max(e.slow||0,duration);burst(e.x,e.y-10,'#9cdef1',6)}
function heirloomHit(e,dealt,critical){
 if(!heirloomCombat()||dealt<=0)return;let a=heirloomEffects(),s=stat();
 if(a.lowHeal&&player.hp<s.hp*.5&&heirloomProc('lowHeal',5)){healHero(dealt*a.lowHeal/100);heirloomFloat('Lifewarden')}
 if(!critical)return;
 if(a.critHeal&&player.hp<s.hp&&heirloomProc('critHeal',4)){healHero(dealt*a.critHeal/100);heirloomFloat('Renewal')}
 if(a.critEnergy&&player.energy<s.maxEnergy&&heirloomProc('critEnergy',5))heirloomResources(a.critEnergy);
 if(a.critMana&&player.mana<s.mana&&heirloomProc('critMana',5))heirloomResources(0,a.critMana);
 if(a.critChill&&!e.dead&&heirloomProc('critChill',5))heirloomChill(e,a.critChill);
 if(equippedPower('winterfang')&&heirloomReady('winterfang')&&Math.random()<.15){
  let targets=heirloomTargets(e,null,4,84);
  if(targets.length){heirloomCooldown('winterfang',8);for(let q of targets){if(ENEMIES[q.type].tier===3||scene.arena){heirloomChill(q,2)}else{q.stun=Math.max(q.stun||0,1.8);interruptEnemy(q,false);q.charge=null;burst(q.x,q.y-12,'#a9e7f3',8)}}heirloomFloat('Winterfang','#a9e7f3')}
 }
 if(a.critEcho&&(!a.far||dist(e,player)>=96)&&heirloomTargets(e,e,1,84).length&&heirloomProc('critEcho',6))heirloomPulse(e,e,1,84,dealt*a.critEcho/100,'lightning','#b5c7ff');
 if(a.critEmber&&heirloomTargets(e,e,1,78).length&&heirloomProc('critEmber',5))heirloomPulse(e,e,1,78,dealt*a.critEmber/100,'fire','#e39961');
 if(a.critFlare&&heirloomTargets(e,e,3,88).length&&heirloomProc('critFlare',9))heirloomPulse(e,e,3,88,dealt*a.critFlare/100,cl.id==='cleric'?'arcane':'fire',cl.id==='cleric'?'#e8d898':'#edac66')
}
function heirloomAvoid(){
 if(!heirloomCombat())return;let s=stat(),a=heirloomEffects();
 if(equippedPower('wanderer')&&player.energy<s.maxEnergy&&heirloomProc('wanderer',4)){heirloomResources(10);heirloomFloat('Wanderer +10 EN')}
 if(a.avoidResource&&player.energy<s.maxEnergy&&heirloomProc('avoidResource',5))heirloomResources(a.avoidResource);
 if(a.avoidSlow&&heirloomTargets(player,null,4,100).length&&heirloomProc('avoidSlow',8)){for(let e of heirloomTargets(player,null,4,100))heirloomChill(e,a.avoidSlow)}
 if(a.avoidCharge&&heirloomProc('avoidCharge',5))buff.heirloomEvade=a.avoidCharge
}
function heirloomIncoming(v,kind,held){
 if(!heirloomCombat())return v;let a=heirloomEffects();
 if(held&&a.guardReduce)v*=1-a.guardReduce/100;if(kind==='area'&&a.areaReduce)v*=1-a.areaReduce/100;
 return v
}
function heirloomGuarded(){
 if(!heirloomCombat())return;let a=heirloomEffects(),s=stat();
 if(a.guardResource&&(player.energy<s.maxEnergy||player.mana<s.mana)&&heirloomProc('guardResource',5)){heirloomResources(a.guardResource,usesMana()?Math.floor(a.guardResource/2):0);heirloomFloat('Guard renewed')}
 if(a.guardCharge&&heirloomProc('guardCharge',5))buff.heirloomGuard=a.guardCharge;
 if(a.guardPulse&&heirloomTargets(player,null,3,68).length&&heirloomProc('guardPulse',9))heirloomPulse(player,null,3,68,s.damage*a.guardPulse/100,cl.id==='templar'?'arcane':'physical','#e7c898')
}
function heirloomInterrupted(){
 if(!heirloomCombat())return;let n=heirloomEffects().interruptEnergy||0;if(n&&player.energy<stat().maxEnergy&&heirloomProc('interruptEnergy',3)){heirloomResources(n);heirloomFloat('Dreadstalker +'+n+' EN')}
}
function heirloomPoisonFactor(){return 1+(heirloomEffects().poisonBoost||0)/100}
function heirloomKilled(e,poisoned){
 if(!poisoned||!heirloomCombat()||scene.arena||!e.dead||guildStealth())return;let n=heirloomEffects().poisonStealth||0;
 if(n&&heirloomReady('poisonStealth')&&Math.random()*100<n){heirloomCooldown('poisonStealth',12);buff.stealth=15;buff.heirloomStealth=15;beginStealthRecon();if(guildStealth())notify('Dreadstalker · Stealth',2);persist()}
}
// Save the lethal-hit cooldown per character, never per item. Swapping or reloading
// rings cannot refresh it. Already-incurred lethal damage becomes exactly 1 HP.
function heirloomCheatDeath(v){
 if(!heirloomCombat()||v<player.hp||!equippedPower('unburied')||!heirloomProc('unburied',120))return false;
 player.hp=1;invul=Math.max(invul,.7);buff.heirloomLastStand=.7;cast=null;lastHit=clock;heirloomFloat('Unburied • 1 HP','#d6e4dd');notify('Ring of the Unburied saved you!',3);persist();return true
}
function heirloomItemText(it,p=player){
 let d=heirloomSet(it),u=uniquePower(it);
 if(d)return d.name+' set · '+heirloomCount(p,d.id)+'/6 active';
 if(u)return 'Unique power: '+u.desc;
 return ''
}
function heirloomPowerHtml(it,p=player){
 let d=heirloomSet(it),u=uniquePower(it);
 if(u){let active=equippedPower(u.id,p),left=Math.max(0,Math.ceil(((p.heirloomReady?.[u.id]||0)-Date.now())/1000));
 return '<section class="heirloom-detail"><b style="color:'+u.color+'">Unique power</b><small>'+esc(u.desc)+'</small><small class="'+(active?'positive':'muted')+'">'+(active?(left?'Recovering · '+left+'s':'Equipped · active'):'Equip to activate')+'</small></section>'}
 if(!d)return '';
 let count=heirloomCount(p,d.id);
 return '<section class="heirloom-detail"><b style="color:'+d.color+'">'+esc(d.name)+' · '+count+'/6 equipped</b><div class="heirloom-parts">'+HEIRLOOM_SLOTS.map(k=>'<span class="'+(p.gear[k]?.heirloomSet===d.id&&itemCondition(p.gear[k])>0?'heirloom-worn':'')+'">'+esc(slotName(k))+'</span>').join('')+'</div>'+d.bonuses.map((b,i)=>'<small class="'+(count>=2*(i+1)?'positive':'muted')+'">'+(2*(i+1))+' pieces · '+esc(b[2])+'</small>').join('')+'</section>'
}
function heirloomStatsHtml(){
 return '<section class="stat-group"><h3>Heirloom equipment</h3>'+HEIRLOOM_SETS.filter(d=>d.classId===cl.id).map(d=>heirloomPowerHtml({heirloomSet:d.id})).join('')+UNIQUE_POWERS.filter(u=>equippedPower(u.id)).map(u=>heirloomPowerHtml({uniquePower:u.id})).join('')+'<small class="muted">Only equipped pieces above 0 condition count. Named powers and set effects cannot roll on ordinary gear.</small></section>'
}
