"use strict";
// Deephearth v1.5: original, class-specific attribute and derived stat system.
// Every equipment affix and talent uses one of these named, implemented stats.
const ATTR_BASE={
 berserker:[16,11,15,0,9],archer:[8,18,11,0,10],templar:[14,8,19,11,12],
 rogue:[10,19,10,0,9],sorcerer:[4,8,9,20,15],knight:[18,8,17,0,9],cleric:[9,8,13,17,19]
};
const PRIMARY=['strength','agility','stamina','intellect','spirit'];
const MANA_CLASSES=new Set(['templar','sorcerer','cleric']);
const PARRY_CLASSES=new Set(['berserker','rogue','templar','knight','cleric']);
const ELEMENTS=['fire','frost','poison','lightning','nature','shadow','arcane'];
const RES_KEYS=ELEMENTS.map(e=>e+'Res');
const PERCENT_STATS=new Set(['crit','spellCrit','hit','spellHit','dodgeChance','parry','blockChance','find','goldFind','fishFortune','petPower','petSpeed','cooldown','attack','resist','armorPen','lifeSteal','power1','power2','power3','skillcd1','skillcd2','skillcd3',...RES_KEYS]);
const STAT_DESC={
 strength:'Physical attack power and shield block value',agility:'Physical critical chance, evasion, armor and finesse attack power',stamina:'Maximum health',intellect:'Mana capacity, spell power and spell critical chance',spirit:'Health recovery and mana recovery',
 damage:'Base weapon damage',attackPower:'Physical weapon and technique damage',spellPower:'Magical attack and spell damage',healPower:'Strength of healing and magical wards',hp:'Maximum health',armor:'Reduces physical damage',crit:'Physical critical strike chance',spellCrit:'Spell critical strike chance',hit:'Physical accuracy before enemy level and defense',spellHit:'Spell accuracy before enemy level',weaponSkill:'Reliability of physical attacks against enemy defense',attack:'Basic attack speed',defense:'Reduces direct enemy hit and critical chance',dodgeChance:'Passive chance to evade direct physical attacks',parry:'Chance to deflect direct melee strikes',blockChance:'Chance to block a direct physical attack with a shield',blockValue:'Damage absorbed by a successful shield block',resist:'General damage resistance',fireRes:'Resistance to fire damage',frostRes:'Resistance to frost damage',poisonRes:'Resistance to venom and toxic damage',lightningRes:'Resistance to lightning damage',natureRes:'Resistance to nature damage',shadowRes:'Resistance to shadow magic',arcaneRes:'Resistance to arcane magic',
 regen:'Health recovery outside combat',maxEnergy:'Maximum energy for movement and physical abilities',energy:'Energy recovered per second',mana:'Maximum spellcasting mana',manaRegen:'Mana recovered per second between spells',mana5:'Mana restored every five seconds, even during casting',speed:'Movement speed',dodge:'Dash distance',cooldown:'All ability cooldown recovery',armorPen:'Ignores a portion of enemy armor',lifeSteal:'Heals from actual damage inflicted by your own attacks',find:'Improves equipment rarity rolls',goldFind:'Bonus currency recovered from loot and fishing',petPower:'Companion attack damage',petSpeed:'Companion movement speed',fishFortune:'Improves fishing equipment chance and rarity; furnishing odds unchanged',power1:'First signature ability potency',power2:'Second signature ability potency',power3:'Survival ability potency',skillcd1:'First signature cooldown recovery',skillcd2:'Second signature cooldown recovery',skillcd3:'Survival ability cooldown recovery'
};
Object.assign(STAT_NAMES,{strength:'Strength',agility:'Agility',stamina:'Stamina',intellect:'Intellect',spirit:'Spirit',damage:'Weapon damage',attackPower:'Attack power',spellPower:'Spell power',healPower:'Healing power',hp:'Maximum health',crit:'Physical critical chance',spellCrit:'Spell critical chance',hit:'Physical hit chance',spellHit:'Spell hit chance',weaponSkill:'Weapon skill',defense:'Defense skill',dodgeChance:'Passive evasion',parry:'Parry chance',blockChance:'Block chance',blockValue:'Block value',fireRes:'Fire resistance',frostRes:'Frost resistance',poisonRes:'Poison resistance',lightningRes:'Lightning resistance',natureRes:'Nature resistance',shadowRes:'Shadow resistance',arcaneRes:'Arcane resistance',resist:'General resistance',mana:'Maximum mana',manaRegen:'Mana regeneration',mana5:'Mana per 5 sec',maxEnergy:'Maximum energy',goldFind:'Gold find',armorPen:'Armor penetration',lifeSteal:'Life steal',petPower:'Companion power',petSpeed:'Companion speed',fishFortune:'Fishing fortune',power3:'Survival potency',skillcd3:'Survival recovery'});
const SURVIVAL={
 berserker:{name:'Last Stand',short:'Stand',icon:'ᛏ',cost:20,cd:27,duration:4.5,desc:'Heal 8% of maximum health and reduce all incoming damage by 32% for 4.5 seconds.'},
 archer:{name:'Windstep',short:'Wind',icon:'➶',cost:22,cd:29,duration:4,desc:'Move 28% faster and gain 25 percentage points of direct physical evasion for 4 seconds.'},
 templar:{name:'Ancestral Guard',short:'Guard',icon:'⛨',cost:24,cd:29,duration:4.5,desc:'Restore a small amount of health, reduce all damage by 38% and increase shield block chance by 45 points for 4.5 seconds.'},
 rogue:{name:'Ash Veil',short:'Veil',icon:'◐',cost:19,cd:25,duration:3,desc:'Gain 42 points of direct physical evasion, 20% movement speed and 25% damage reduction for 3 seconds.'},
 sorcerer:{name:'Rune Ward',short:'Ward',icon:'ᛟ',cost:30,cd:34,duration:5,desc:'Conjure a ward for 5 seconds that absorbs 30% of maximum health plus a bonus from healing power.'},
 knight:{name:'Rallying Roar',short:'Rally',icon:'ᚦ',cost:19,cd:25,duration:4.5,desc:'Slow foes within 100 pixels and reduce all incoming damage by 35% for 4.5 seconds.'},
 cleric:{name:'Sanctuary',short:'Sanct.',icon:'✚',cost:25,cd:30,duration:5,desc:'Regenerate 3% maximum health each second and reduce damage by 30% for 5 seconds.'}
};
// Melee training offsets the unavoidable exposure required to land attacks.
 // Only direct melee/projectile damage receives this protection; ground hazards,
 // traps and damage-over-time still demand avoidance. No save fields are needed.
const MELEE_TRAINING={
 berserker:{melee:.23,projectile:.10,reach:6,dash:64,dashCost:13,dashCD:2.45,bossDamage:.10,sustain:.09,sustainCap:.016,label:'Blooded resilience'},
 templar:{melee:.30,projectile:.19,reach:7,dash:62,dashCost:13,dashCD:2.55,bossDamage:.14,sustain:.045,sustainCap:.009,label:'Shield discipline'},
 rogue:{melee:.20,projectile:.09,reach:7,dash:69,dashCost:12,dashCD:2.15,bossDamage:.08,sustain:.05,sustainCap:.009,label:'Evasive footwork'},
 knight:{melee:.26,projectile:.14,reach:11,dash:64,dashCost:13,dashCD:2.45,bossDamage:.28,sustain:.07,sustainCap:.012,label:'Steel discipline'},
 cleric:{melee:.22,projectile:.12,reach:6,dash:64,dashCost:13,dashCD:2.45,bossDamage:.10,sustain:.10,label:'Sacred fortitude'}
};
function meleeTraining(c=cl){return MELEE_TRAINING[c.id]||null}
function meleeRecovery(dealt){let t=meleeTraining();if(!t||dealt<=0||!combatLocation())return;let healed=healHero(cl.id==='cleric'?dealt*t.sustain:Math.min(dealt*t.sustain,stat().hp*t.sustainCap));if(healed>=1)addFloat(player.x,player.y-38,'+'+Math.round(healed),'#9ad0a3')}
function attackReach(c=cl){return c.range+8+(meleeTraining(c)?.reach||0)+eldrBasicReach(c)}
function usesMana(c=cl){return MANA_CLASSES.has(c.id)}
function shieldEquipped(){return cl.id==='templar'&&!!player.gear['Off-hand']}
function statFor(c,p){
 const l=Math.max(1,p.level||1),n=l-1,growth=1+n*.045,base=ATTR_BASE[c.id],mag=MANA_CLASSES.has(c.id),parry=PARRY_CLASSES.has(c.id),shield=c.id==='templar'&&!!p.gear['Off-hand'];
 let bonus={},mods=p.mods||{};for(let it of Object.values(p.gear||{})){if(!it||!it.stats)continue;for(let [k,v] of Object.entries(effectiveItemStats(it)))if(Number.isFinite(v))bonus[k]=(bonus[k]||0)+v*(itemCondition(it)===0?.5:1)}
 const b=k=>(bonus[k]||0)/(PERCENT_STATS.has(k)?1+Math.max(0,l-20)*.018:1),m=k=>(Number.isFinite(mods[k])?mods[k]:0)+(p.fishingSkills?.[k]||0)+rootMod(p,k),flat=(k,v)=>Math.max(0,(v+b(k))*(1+m(k)/100)),pct=(k,v=0)=>Math.max(0,v+b(k)+m(k));
 let rootOverflow=0,regionCounts=REGIONS.map((_,i)=>setCount(p,i)),late=p.rootNodes?.length?heirloomEffects(p):{},lateResist=regionCounts.filter(n=>n>=2).length*2;const rootCap=(k,v,cap,slope=1)=>{let later=k==='resist'?lateResist:['crit','spellCrit','dodgeChance','lifeSteal','fireRes','frostRes','lightningRes','shadowRes'].includes(k)?late[k]||0:0;rootOverflow+=Math.min(Math.max(0,rootMod(p,k)),Math.max(0,(v+later-cap)/Math.max(.000001,slope)));return Math.min(v,cap)};const s={};PRIMARY.forEach((k,i)=>s[k]=flat(k,base[i]+(i===3&&!mag?0:n*[.28,.28,.33,.34,.24][i])));
 let str=s.strength-base[0],agi=s.agility-base[1],sta=s.stamina-base[2],intel=s.intellect-base[3],spi=s.spirit-base[4];
 let finesse=c.id==='archer'||c.id==='rogue';
 s.hp=Math.round(flat('hp',c.hp*growth+sta*3.1));
 s.attackPower=flat('attackPower',5+str*(finesse?.55:1.0)+agi*(finesse?1.15:.28));
 s.spellPower=flat('spellPower',mag?5+intel*.82:0);
 s.healPower=flat('healPower',mag?3+intel*.28+spi*.35:0);
 s.weaponDamage=flat('damage',c.damage*growth);
 s.physicalDamage=(s.weaponDamage+s.attackPower*.52)*(c.id==="templar"||c.id==="cleric"?1+Math.min(.10,Math.max(0,l-15)*.007):1);
 s.magicDamage=s.weaponDamage+s.spellPower*.65;
 // Cleric uses the stronger of physical or holy scaling without summing both power pools.
 s.damage=c.id==='sorcerer'?s.magicDamage:c.id==='cleric'?Math.max(s.physicalDamage,s.weaponDamage+s.spellPower*.85):s.physicalDamage;
 s.armor=flat('armor',(c.armor==='Heavy'?13:c.armor==='Leather'?7:3)*growth+agi*.42);
 s.crit=rootCap('crit',pct('crit',c.id==='rogue'?6:5)+agi*.14,65);
 s.spellCrit=rootCap('spellCrit',pct('spellCrit',mag?5:0)+intel*.16+(c.id==='sorcerer'?b('crit')+m('crit'):0),65);
 s.hit=clamp(rootCap('hit',pct('hit',92),99),5,99);s.spellHit=clamp(rootCap('spellHit',pct('spellHit',94),99),5,99);
 s.weaponSkill=flat('weaponSkill',l*5);s.defense=flat('defense',l*5);
 s.dodgeChance=rootCap('dodgeChance',pct('dodgeChance',c.id==='rogue'?8:c.id==='archer'?6:3)+agi*.15,32);
 s.parry=parry?rootCap('parry',pct('parry',c.id==='knight'?7:c.id==='templar'?5:3),30):0;
 s.blockChance=shield?rootCap('blockChance',pct('blockChance',14),60):0;s.blockValue=shield?flat('blockValue',4+str*.30+n*.3):0;
 s.regen=flat('regen',.16+spi*.035);s.maxEnergy=Math.round(flat('maxEnergy',100));s.energy=flat('energy',4.1);
 s.mana=mag?Math.round(flat('mana',100+intel*2.0)):0;
 s.manaRegen=mag?flat('manaRegen',1.45+spi*.12):0;s.mana5=mag?flat('mana5',2):0;
 s.speed=rootCap('speed',flat('speed',c.speed),c.speed*1.48,(c.speed+b('speed'))/100);let baseDash=meleeTraining(c)?.dash||54;s.dodge=rootCap('dodge',flat('dodge',baseDash),112,(baseDash+b('dodge'))/100);
 for(let k of ['find','goldFind','fishFortune','petPower','petSpeed','cooldown','attack','resist','armorPen','lifeSteal','power1','power2','power3','skillcd1','skillcd2','skillcd3',...RES_KEYS])s[k]=pct(k);
 for(let [k,cap] of Object.entries({find:175,goldFind:300,fishFortune:100,petPower:250,petSpeed:100,cooldown:150,attack:150,resist:42,armorPen:75,lifeSteal:20,power3:75,...Object.fromEntries(RES_KEYS.map(k=>[k,60]))}))s[k]=rootCap(k,s[k],cap);
 for(let i=0;i<REGIONS.length;i++){let count=regionCounts[i];if(count>=2)s.resist=Math.min(42,s.resist+2);if(count>=3){s.physicalDamage*=1.03;s.magicDamage*=1.03;s.damage*=1.03}}s.rootOverflow=rootOverflow;s.rootMastery=12*rootOverflow/(rootOverflow+35);s.rootRecovery=20*rootOverflow/(rootOverflow+35);if(mag){s.mana=Math.round(s.mana*(1+s.rootMastery/100));s.mana5*=1+s.rootMastery/200}else{s.maxEnergy=Math.round(s.maxEnergy*(1+s.rootMastery/100));s.energy*=1+s.rootMastery/200}s.regen*=1+s.rootRecovery/100;return rootStatFinish(heirloomStatBonuses(s,p),p)
}
function resourceKey(){return usesMana()?'mana':'energy'}
function resourceMax(st,k=resourceKey()){return k==='mana'?st.mana:st.maxEnergy}
function ensureResources(){let st=stat();player.hp=clamp(player.hp,1,st.hp);player.energy=clamp(Number.isFinite(player.energy)?player.energy:st.maxEnergy,0,st.maxEnergy);player.mana=clamp(Number.isFinite(player.mana)?player.mana:st.mana,0,st.mana);if(!Number.isFinite(player.lastManaCast))player.lastManaCast=-9999}
function clampResources(){let st=stat();player.hp=Math.min(player.hp,st.hp);player.energy=clamp(player.energy||0,0,st.maxEnergy);player.mana=clamp(player.mana||0,0,st.mana)}
function spendAbility(n){let k=resourceKey();if((player[k]||0)<n){notify('Not enough '+k);return false}player[k]-=n;if(k==='mana')player.lastManaCast=clock;return true}
function healHero(n){let before=player.hp;player.hp=Math.min(stat().hp,player.hp+Math.max(0,n));return player.hp-before}
function gainGold(n){let a=Math.max(0,Math.round(n*(1+Math.min(300,stat().goldFind)/100)));player.gold+=a;return a}
function physicalClass(c){return c.id!=='sorcerer'}
function eligibleStats(c){
 let a=['agility','stamina','spirit','hp','armor','speed','regen','maxEnergy','energy','dodge','dodgeChance','defense','find','goldFind','petPower','petSpeed','fishFortune','resist',...RES_KEYS,'cooldown','attack','lifeSteal','power1','power2','power3','skillcd1','skillcd2','skillcd3','damage'];
 if(physicalClass(c))a.push('strength','attackPower','crit','hit','weaponSkill','armorPen');
 if(usesMana(c))a.push('intellect','spellPower','spellCrit','spellHit','healPower','mana','manaRegen','mana5');
 if(PARRY_CLASSES.has(c.id))a.push('parry');if(c.id==='templar')a.push('blockChance','blockValue');return a
}
const FAVORED={
 berserker:['strength','stamina','attackPower','crit','attack','lifeSteal','parry'],
 archer:['agility','attackPower','hit','weaponSkill','speed','crit','dodgeChance'],
 templar:['stamina','strength','defense','armor','blockChance','blockValue','resist','mana'],
 rogue:['agility','strength','attack','crit','dodgeChance','hit','armorPen'],
 sorcerer:['intellect','spellPower','spellCrit','spellHit','mana','manaRegen','cooldown'],
 knight:['strength','stamina','attackPower','defense','parry','armorPen'],
 cleric:['spirit','intellect','healPower','mana5','mana','spellPower','regen']
};
const AFFIX_MULT={strength:.85,agility:.85,stamina:1.1,intellect:1,spirit:.95,hp:5,damage:1.25,attackPower:1.3,spellPower:1.3,healPower:1,armor:1.45,crit:.34,spellCrit:.34,hit:.38,spellHit:.38,weaponSkill:.6,defense:.65,dodgeChance:.32,parry:.30,blockChance:.48,blockValue:1.15,resist:.42,fireRes:.65,frostRes:.65,poisonRes:.65,lightningRes:.65,natureRes:.65,shadowRes:.65,arcaneRes:.65,regen:.10,maxEnergy:2.1,energy:.12,mana:2.8,manaRegen:.13,mana5:.35,speed:1.4,dodge:1.35,cooldown:.42,attack:.65,armorPen:.55,lifeSteal:.3,find:.7,goldFind:1.1,petPower:.9,petSpeed:.8,fishFortune:.9,power1:.58,power2:.58,power3:.58,skillcd1:.55,skillcd2:.55,skillcd3:.55};
function rollItemAffixes(stats,c,slot,f,r){
 let pool=eligibleStats(c),off=['damage','attackPower','spellPower','crit','spellCrit','hit','spellHit','weaponSkill','attack','armorPen','lifeSteal'],def=['armor','hp','defense','dodgeChance','parry','blockChance','blockValue','resist',...RES_KEYS],util=['find','goldFind','fishFortune','petPower','petSpeed','energy','mana5','manaRegen','cooldown','speed','dodge','power3','skillcd3'];
 let pref=slot==='Weapon'||slot==='Off-hand'&&c.id!=='templar'?off:slot==='Off-hand'||['Helm','Chest','Legs','Shoulders','Bracers'].includes(slot)?def:['Necklace','Ring I','Ring II','Relic','Cloak'].includes(slot)?util:FAVORED[c.id];
 let count=Math.min(6,1+Math.floor(r/2)),used=new Set(Object.keys(stats));
 for(let i=0;i<count;i++){let avail=pool.filter(k=>!used.has(k)),fav=avail.filter(k=>pref.includes(k)||FAVORED[c.id].includes(k));let k=pick(i===0&&fav.length?fav:avail);if(!k)break;used.add(k);let v=Math.round(f*(AFFIX_MULT[k]||.7)*(.75+Math.random()*.5)*100)/100;stats[k]=Math.max(.02,v)}
}
function itemStatScore(it,c=cl){let weights={hp:.18,damage:2,attackPower:1.05,spellPower:c.id==='sorcerer'?1.65:1.1,healPower:c.id==='cleric'?1.5:.65,armor:1.2,strength:1.45,agility:1.5,stamina:1.15,intellect:1.3,spirit:1.05,crit:1.5,spellCrit:1.5,hit:1.05,spellHit:1.05,weaponSkill:.7,defense:.7,regen:4,energy:2.5,manaRegen:3,mana5:1.3,maxEnergy:.4,mana:.35,speed:.3,dodge:.35,find:.5,goldFind:.28,fishFortune:.28,blockValue:1.1,blockChance:1.4,lifeSteal:2.1,armorPen:1.1,petPower:.5,petSpeed:.25};let valid=new Set(eligibleStats(c));return Object.entries(effectiveItemStats(it)).reduce((n,[k,v])=>n+((valid.has(k)||c.id==='sorcerer'&&k==='crit')?v*(weights[k]??1)*(FAVORED[c.id].includes(k)?1.12:1):0),0)}
function upgradeText(key,val){return '+'+val.toFixed(1)+(PERCENT_STATS.has(key)?' pp':'%')+' '+(key==='crit'&&cl&&cl.id==='sorcerer'?STAT_NAMES.spellCrit:STAT_NAMES[key]||key)}
function itemStatText(it,includeHeirloom=true){if(isCosmetic(it))return skinClassName(it)+' only · Appearance only; no attributes';return Object.entries(it.stats||{}).filter(([k,v])=>Number.isFinite(v)).map(([k,v])=>'+'+(Math.round(v*100)/100)+(PERCENT_STATS.has(k)?'%':'')+' '+(k==='crit'&&it.classId==='sorcerer'?STAT_NAMES.spellCrit:STAT_NAMES[k]||k)).join(' · ')+(it.rune?' · Rune: '+runeDescription(it):'')+socketSummary(it)+(includeHeirloom&&heirloomGear(it)?' · '+heirloomItemText(it):'')}
function selectTalentOptions(pending){
 if(pending.options)return pending.options;
 const eligible=eligibleStats(cl),fav=FAVORED[cl.id].filter(k=>eligible.includes(k)),abilities=['power1','power2','power3','skillcd1','skillcd2','skillcd3'],utility=['power3','skillcd3','find','goldFind','fishFortune','petPower','petSpeed','speed','dodge','regen','maxEnergy','energy',...RES_KEYS,'resist'];
 let options=[],seed=(player.seed||1)+pending.level*991+(pending.asc?79031:0),random=rng(seed),rotate=(a,n)=>a[(n%a.length+a.length)%a.length],pools=[eligible,pending.asc?abilities:fav,pending.asc?fav:utility.filter(k=>eligible.includes(k))],rotation=pending.asc?Math.floor(pending.level/5):pending.level;
 // Cyclic access to all eligible attributes: each level/ascension offers a
 // comprehensive-pool pick, alongside a class priority and utility/ability.
 for(let i=0;i<3;i++){let pool=pools[i].filter(k=>eligible.includes(k)&&!options.some(o=>o.key===k));if(!pool.length)pool=eligible.filter(k=>!options.some(o=>o.key===k));let key=rotate(pool,rotation+(i===0?0:i===1?3:11));
 let rarity=pending.asc?rollAscensionRarity(random):0,amount=pending.asc?Math.min(2,.85+rarity*.18+random()*.25):.5+random();amount=Math.max(.5,Math.min(2,Math.round(amount*10)/10));
 let skillKey=abilities.includes(key),skillNum=Number(key.slice(-1)),name=pending.asc?(skillKey?(skillNum===3?SURVIVAL[cl.id].name:cl.skills[skillNum-1][0])+(key.startsWith('power')?' Mastery':' Discipline'):pick(TALENT_CLASS[cl.id])+' '+pick(TALENT_WORDS))+' '+pending.level+'-'+(i+1):STAT_NAMES[key];
 options.push({key,rarity,amount,name,id:pending.level+':'+(pending.asc?'A':'N')+':'+i})
 }pending.options=options;persist();return options
}
// Full character sheet is available separately from the pack so the mobile
// inventory remains compact. Values are effective, not raw unconsumed affixes.
function characterStatsPanel(){
 let st=stat(),groups=[
 ['Primary attributes',PRIMARY.filter(k=>k!=='intellect'||usesMana())],
 ['Offense',['weaponDamage',...(cl.id==='cleric'?['damage']:[]),...(physicalClass(cl)?['attackPower','physicalDamage','crit','hit','weaponSkill','armorPen']:[]),'attack','lifeSteal',...(usesMana()?['spellPower','magicDamage','spellCrit','spellHit','healPower']:[])]],
 ['Defense',['hp','armor','defense','dodgeChance',...(PARRY_CLASSES.has(cl.id)?['parry']:[]),...(cl.id==='templar'?['blockChance','blockValue']:[]),'resist',...RES_KEYS]],
 ['Resources and movement',['regen','maxEnergy','energy',...(usesMana()?['mana','manaRegen','mana5']:[]),'speed','dodge','cooldown']],
 ['Exploration and companion',['find','goldFind','fishFortune','petPower','petSpeed']],
 ['Ability upgrades',['power1','skillcd1','power2','skillcd2','power3','skillcd3']]
 ];
 let labels={damage:'Holy mace damage',weaponDamage:'Weapon damage',physicalDamage:'Physical damage',magicDamage:'Magical damage'},desc={damage:'Mace strikes deal magical damage with the stronger of physical damage or weapon damage + 85% spell power; uses spell hit and spell crit',weaponDamage:'Base weapon output before power',physicalDamage:'Damage before enemy armor and critical hits',magicDamage:'Base spell attack damage before enemy resistance'};
 let html=header('Character statistics')+'<div class="stats-summary"><b>Level '+player.level+' · '+esc(cl.name)+'</b><button id="statsBack">Inventory</button><button id="statsCodex">Abilities</button><button id="statsRoot">Worldroot</button></div>';
 html+='<section class="stat-group"><h3>Adaptive Depths</h3><div class="stat-row"><span><small>'+esc(adaptiveSummary())+'</small></span></div></section>';
 let t=meleeTraining();if(t)html+='<section class="stat-group"><h3>'+t.label+'</h3><div class="stat-row"><span><strong>Melee training</strong><small>Direct melee damage −'+Math.round(t.melee*100)+'%, projectile damage −'+Math.round(t.projectile*100)+'%. Ground hazards, traps and ailments are unchanged.</small></span></div><div class="stat-row"><span><strong>Close-quarters mastery</strong><small>Basic boss strikes deal '+Math.round(t.bossDamage*100)+'% more damage. '+(cl.id==='cleric'?'Each successful basic mace hit restores 10% of actual damage dealt (before healing cap at full health).':'Primary basic hits restore a small amount of health.')+' After 8 seconds safely out of combat, recover at least 0.45% health per second. Dash costs '+t.dashCost+' energy and has a brief 0.315-second total evasion window.</small></span></div></section>';
 if(guildJoined("eldr"))html+='<section class="stat-group"><h3>Radiant Covenant</h3><div class="stat-row"><span><strong>Rejuvenation</strong><small>'+esc(ELDR_PASSIVE_DESC)+'</small></span></div></section>';
 for(let [label,keys] of groups){html+='<section class="stat-group"><h3>'+label+'</h3>'+keys.map(k=>'<div class="stat-row"><span><strong>'+esc(labels[k]||STAT_NAMES[k])+'</strong><small>'+esc(desc[k]||STAT_DESC[k]||'')+'</small></span><b>'+Number(st[k]||0).toFixed(['hp','maxEnergy','mana'].includes(k)?0:1)+(PERCENT_STATS.has(k)?'%':'')+'</b></div>').join('')+'</section>'}
 if(guildJoined('hunter'))html+='<section class="stat-group"><h3>Guild passive</h3><div class="stat-row"><span><strong>Twin Shot</strong><small>Basic bow shots can fire a second full-damage arrow. Always active.</small></span><b>15%</b></div></section>';html+='<section class="stat-group"><h3>Companion · '+esc(petDefinition().name)+'</h3><div class="stat-row"><span><strong>'+esc(petDefinition().ability)+'</strong><small>'+esc(petDefinition().desc)+'</small></span></div><button id="statsPets">Companion collection</button></section>';html+=heirloomStatsHtml()+trialPassiveHtml()+fishingSkillHtml();let rt=rootBonuses(player);if(rt.count)html+='<section class="stat-group"><h3>Worldroot · '+rt.count+' nodes</h3>'+Object.entries(rt.fx).map(([k,v])=>'<div class="stat-row"><span><strong>'+esc(k[0].toUpperCase()+k.slice(1))+' · Rank '+v+'</strong><small>'+esc(rootEffectText(k,v))+'</small></span></div>').join('')+'</section>';if(player.talents.length)html+='<section class="stat-group"><h3>Level & Ascension talents</h3>'+player.talents.map(t=>'<div class="stat-row"><span><strong>'+esc(t.name||STAT_NAMES[t.key]||t.key)+'</strong><small>'+esc(upgradeText(t.key,t.amount))+'</small></span></div>').join('')+'</section>';openPanel('stats',html);closeButton();$('statsBack').onclick=()=>gearPanel();$('statsCodex').onclick=trialCodex;$('statsRoot').onclick=rootPanel;$('statsPets').onclick=companionPanel
}

// Incoming and outgoing combat resolution. Avoidance applies only to direct
// eligible blows: standing in an area hazard is never escaped by a lucky parry.
function enemySchool(d,e){if(e?.element)return e.element;if(d.attack==='poison')return 'poison';if(d.attack==='frost'||d.id===10||d.id===26)return 'frost';if(d.id===9||d.id===27)return 'fire';if(d.id===16)return 'arcane';if([22,28].includes(d.id))return 'shadow';if(d.attack==='ranged'&&d.id!==12)return 'arcane';return 'physical'}
function enemyArmor(e){let d=ENEMIES[e.type],l=e.level||1;return Number.isFinite(e.armor)?e.armor:enemyStats(d,l).armor}
function enemyResistance(e){let d=ENEMIES[e.type],l=e.level||1;return Number.isFinite(e.magicResist)?e.magicResist:enemyStats(d,l).magicResist}
function outgoingMitigation(e,n,school,pen=0){
 let level=e.level||1;if(school==='physical'){let a=enemyArmor(e)*(1-Math.min(75,Math.max(0,pen))/100);return n*(1-Math.min(.62,a/(a+57+level*7)))}
 let r=enemyResistance(e);return n*(1-Math.min(.48,r/(r+100+level*6)))
}
function heroHit(e,num,school='physical',color='#ddd0b1',forcedCrit=null){
 if(!e||e.dead)return 0;if(e.wardStone){hitWardStone(e,num,color,forcedCrit===true);return 0}if(wardHit(e))return 0;let s=stat(),lv=e.level||1,d=ENEMIES[e.type];
 let chance=school==='physical'?s.hit+(s.weaponSkill-(lv*5+d.tier*2))*.42:s.spellHit+(player.level-lv)*1.4-d.tier;
 chance=clamp(chance,58,99);if(Math.random()*100>=chance){addFloat(e.x,e.y-27,'Miss','#cfc3ab');return 0}
 let critical=forcedCrit===null?Math.random()*100<(school==='physical'?s.crit:s.spellCrit):forcedCrit;
 let wounded=e.hp<e.max*.5,origin=scene,n=outgoingMitigation(e,num*rootOutgoing(e,critical)*heirloomOutgoing(e,s)*(critical?1.75:1)*(buff.guildRally>0?1.30:1)*(buff.trialFury>0?1.25:1),school,s.armorPen),dealt=damageEnemy(e,n,color,critical)||0;
 if(e.livingFoe&&e.dead)return dealt;
 let steal=Math.min(20,s.lifeSteal)/100+(buff.fury>0?.045:0)+(buff.guildRally>0?.12:0)+heirloomLifeSteal(wounded);if(steal>0&&dealt>0)healHero(dealt*steal);trialProc(e,dealt);if(scene===origin)heirloomHit(e,dealt,critical);if(scene===origin)rootOnHit(e,dealt,critical,origin);return dealt
}
let survivalBarrier=0,survivalPotency=1;
function survivalScale(){return Math.min(1.75,1+stat().power3/100)}
function survivalActive(){return (buff.survival||0)>0}
function survivalMove(){if(!survivalActive())return 1;return 1+(cl.id==='archer'?.28:cl.id==='rogue'?.20:0)*survivalPotency}
function survivalEvasion(){if(!survivalActive())return 0;return (cl.id==='archer'?25:cl.id==='rogue'?42:0)*survivalPotency}
function survivalBlock(){return survivalActive()&&cl.id==='templar'&&shieldEquipped()?45*survivalPotency:0}
function survivalReduce(){if(!survivalActive())return 0;return Math.min(.62,({berserker:.32,archer:0,templar:.38,rogue:.25,sorcerer:0,knight:.35,cleric:.30}[cl.id]||0)*survivalPotency)}
function survivalAbility(){if(architectActive()||rowBoatActive())return;if(!expeditionAction())return;if(blocking())return;
 if(livingBrawl()){notify("Fists only");return}
 if(!player||paused||!combatLocation()||cd[3]>0||cast)return;
 let s=SURVIVAL[cl.id],st=stat();if(!spendAbility(s.cost))return;cancelFishing('Fishing interrupted — bait lost');
 survivalPotency=survivalScale();buff.survival=s.duration;survivalBarrier=0;cd[3]=s.cd/(1+Math.min(150,st.cooldown+st.skillcd3)/100);
 if(cl.id==='berserker'){let gain=healHero(st.hp*.08*survivalPotency);if(gain>.1)addFloat(player.x,player.y-32,'+'+Math.round(gain),'#91e5a6')}
 if(cl.id==='templar'){let gain=healHero((st.hp*.035+st.healPower*.55)*survivalPotency);if(gain>.1)addFloat(player.x,player.y-32,'+'+Math.round(gain),'#91e5a6')}
 if(cl.id==='sorcerer')survivalBarrier=Math.min(st.hp*.65,(st.hp*.30+st.healPower*.6)*survivalPotency);
 if(cl.id==='knight')for(let e of scene.enemies){if(!e.dead&&dist(player,e)<100&&lineClear(player,e))e.slow=Math.max(e.slow||0,4.5)}
 markCooldown(3);burst(player.x,player.y-12,({berserker:'#e78a67',archer:'#a3d9ad',templar:'#e4ca8b',rogue:'#c7a5df',sorcerer:'#7acde3',knight:'#d4c9aa',cleric:'#d2f3a5'})[cl.id],25);notify(s.name,2)
}
function tickSurvival(dt,st){if(!survivalActive()){survivalBarrier=0;return}if(cl.id==='cleric')player.hp=Math.min(st.hp,player.hp+(st.hp*.03+st.healPower*.15)*survivalPotency*dt)}
function drawSurvivalAura(c){if(!survivalActive())return;let color=({berserker:'#ef925e',archer:'#92d6a6',templar:'#f4d889',rogue:'#c5a1e7',sorcerer:'#91dfff',knight:'#dec7a6',cleric:'#c9efa0'})[cl.id];c.save();c.globalAlpha=.70+.15*Math.sin(clock*8);c.strokeStyle=color;c.lineWidth=1.8;c.beginPath();c.ellipse(player.x,player.y-3,15,7,0,0,Math.PI*2);c.stroke();if(cl.id==='sorcerer'&&survivalBarrier>0){c.globalAlpha=.38;c.beginPath();c.ellipse(player.x,player.y-15,18,21,0,0,Math.PI*2);c.stroke()}c.restore()}
function receiveDamage(n,school='physical',kind='melee',enemyLevel=player.floor,blockable=true){
 if(!combatLocation()||!player)return 0;if(invul>0){if(dodgeTime>0&&n>0)heirloomAvoid();return 0}let st=stat(),direct=kind!=='area',physical=school==='physical',mixed=kind==='melee'&&ENEMY_ELEMENTS.includes(school),differ=st.defense-enemyLevel*5,v=n,block=false;
 if(direct){
  let miss=clamp(3+differ*.16,1,12);
  if(Math.random()*100<miss){addFloat(player.x,player.y-32,'Miss','#b8ccca');return 0}
  if(physical||mixed){let roll=Math.random()*100,evade=Math.min(65,st.dodgeChance+survivalEvasion()),parry=kind==='melee'?Math.min(30,st.parry):0;
   if(roll<evade){addFloat(player.x,player.y-32,'Evade','#aaddb8');heirloomAvoid();return 0}
   if(roll<evade+parry){addFloat(player.x,player.y-32,'Parry','#e0ceaa');return 0}
   block=shieldEquipped()&&Math.random()*100<Math.min(85,st.blockChance+survivalBlock())
  }
  if(Math.random()*100<clamp(4-differ*.18,0,12))v*=1.5
 }
 let armorReduction=Math.min(.67,st.armor/(st.armor+62+player.floor*9)),elementReduction=Math.min(.60,(st[school+'Res']||0)/100);if(physical)v*=1-armorReduction;else if(mixed)v*=.55*(1-armorReduction)+.45*(1-elementReduction);else v*=1-elementReduction;
 v*=1-Math.min(.42,st.resist/100);
 let training=meleeTraining();if(training&&direct){if(kind==='melee')v*=1-training.melee;else if(kind==='projectile')v*=1-training.projectile}
 
 // Limit stacked reductions, so the survival button matters without making
 // permanent immunity possible. Dash retains its short deliberate invulnerability.
 let reduction=1-(buff.shield>0?.52:0);reduction*=1-survivalReduce();reduction*=buff.trialGuard>0?.70:1;v*=Math.max(.23,reduction);
 if(block){if(rootFx('retaliate'))buff.rootRetaliation=4;let reduced=Math.min(v*.72,st.blockValue);v-=reduced;blockSparks();addFloat(player.x,player.y-44,'Block '+Math.round(reduced),'#eacb83')}
 if(survivalActive()&&survivalBarrier>0){let a=Math.min(survivalBarrier,v);survivalBarrier-=a;v-=a;addFloat(player.x,player.y-44,'Ward '+Math.round(a),'#91dfff');if(v<=.001){lastHit=clock;return 0}}
 v=trialAbsorb(v);if(v<=.001){lastHit=clock;return 0}v=petMeleeGuard(v,kind);v=Math.max(1,v);let held=blockable&&blocking()&&['melee','projectile','area'].includes(kind);if(held){if(rootFx('retaliate'))buff.rootRetaliation=4;let prevented=v*.60;v*=.40;blockSparks();addFloat(player.x,player.y-46,'Guard '+Math.round(prevented),'#f2d799')}v=heirloomIncoming(v,kind,held);let beforeHp=player.hp;if(heirloomCheatDeath(v))return Math.max(0,beforeHp-1);player.hp-=v;lastHit=clock;hurtFlash=.25;impact(2.5);addFloat(player.x,player.y-35,'−'+Math.round(v),'#f08076');burst(player.x,player.y-14,'#a84b45',4);if(cast){cast=null;notify('Hearthstone interrupted')}if(player.hp<=0)death();else{applyAilment(school,v);if(held)heirloomGuarded()}return v
}
function isBeacon(l){return l.type==='chaosOrb'&&validChaosLoot(l)||!!l.item&&(l.type==='cosmetic'||l.type==='gear'&&l.item.rarity>=4)}
function drawLootBeacon(c,l){
 if(!isBeacon(l))return;let orb=l.type==='chaosOrb',col=orb?CHAOS_TIERS[l.orb.tier][1]:RARITIES[l.item.rarity][1],h=(orb?44:63)+Math.sin(clock*3+l.x*.02)*4;
 c.save();c.globalAlpha=.94;
 let g=c.createLinearGradient(l.x,l.y-h,l.x,l.y);g.addColorStop(0,col+'00');g.addColorStop(.35,col+'46');g.addColorStop(.85,col+'da');g.addColorStop(1,col);
 c.fillStyle=g;c.fillRect(l.x-3,l.y-h,6,h);c.fillStyle=col;c.globalAlpha=.88;c.fillRect(l.x-1,l.y-h*.57,2,h*.57);
 c.globalAlpha=1;glow(c,l.x,l.y-3,24,col+'75');c.strokeStyle=col;c.lineWidth=1.4;c.beginPath();c.ellipse(l.x,l.y+1,12,5,0,0,Math.PI*2);c.stroke();
 poly(c,[[l.x,l.y-9],[l.x+5,l.y-4],[l.x,l.y],[l.x-5,l.y-4]],col);rect(c,l.x-1,l.y-8,2,2,'#fff1d4');c.restore()
}
