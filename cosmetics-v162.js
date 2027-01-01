"use strict";
// Collectible physical weapon/cloak overlays. No combat stats and no unlock flag.
const COSMETIC_TIERS=[
 {rarity:1,boss:.0096,words:['Ash-Iron','Coppervein','Pinewood','Old Bronze','Hearthwoven','Mossweave','Stormhide'],colors:['#a7a9a0','#b77948','#9dba82','#cfba79','#a37655','#718c56','#617b8d']},
 {rarity:2,boss:.0024,words:['Glaciersteel','Seaborn','Moonstone','Deep Sapphire','Tidewoven','Ravencrest','Silverthread'],colors:['#82c3e1','#49b4c8','#c5d3dc','#657edb','#3f7f9c','#354d73','#a0c5d5']},
 {rarity:4,boss:.00035,words:['Amethyst','Duskforged','Witchfire','Night Crystal','Violet Oath','Duskwoven','Starveil'],colors:['#c28bed','#854ab4','#df99df','#7176d9','#8452bd','#513f83','#a4a4e5']},
 {rarity:6,boss:.00006,words:['Sunforged','Emberheart','Ancient Gold','Dragonfire','Royal Flame','Golden Knot','Bloodamber'],colors:['#ffc867','#f08e49','#dfb354','#f6694e','#b26b31','#e0b94f','#a53e35']},
 {rarity:8,boss:.0000075,words:['Bloodmoon','Worldbreaker','Crimson Star','Void Ruby','Oath of Ash','Vermilion','Eclipse'],colors:['#e75165','#f3948d','#ff667d','#a83769','#ad374b','#c45343','#6f385b']},
 {rarity:10,boss:.000001,words:['Aesir Light','Yggdrasil','Aurora','Celestial','Crown of Dawn','World Tree','Astral'],colors:['#fff0ad','#7bf5ce','#a6f1ee','#bfb6ff','#d6bd72','#75dbc1','#b4c1ed']},
 {"rarity":0,"boss":0,"artTier":0,"value":25,"words":["Weathered","Blackwood","Stonecut","Tarnished","Trailworn","Ragged","Furtrimmed"],"colors":["#918b79","#53504a","#858781","#85725f","#715547","#4e5750","#a28b67"]},
 {"rarity":3,"boss":0,"artTier":1,"value":290,"words":["Verdigris","Stormglass","Bogsilver","Marshborn","Mistguard","Rainwoven","Owlfeather"],"colors":["#547f79","#617e91","#939d89","#4a7152","#525d70","#79979a","#777966"]},
 {"rarity":5,"boss":0,"artTier":2,"value":1000,"words":["Gravegold","Hollowstar","Wyrmglass","Thornruby","Sable Oath","Bloodthorn","Midnight"],"colors":["#a88b62","#74739c","#567f8e","#a34c59","#444050","#89454e","#464e6d"]},
 {"rarity":7,"boss":0,"artTier":3,"value":3400,"words":["Magma Vein","Dawnsteel","Frostfire","Ancient Oak","Cinder Crown","Dwarven Sun","Forgeheart"],"colors":["#be5b30","#b7a36e","#488d9c","#78734b","#8e4836","#a08347","#a34b27"]},
 {"rarity":9,"boss":0,"artTier":4,"value":10000,"words":["Fateweaver","Voidglass","Runeblood","Soulforge","Runic Dusk","Frostshroud","Wyrmsoul"],"colors":["#6d4892","#49486d","#974957","#8a949a","#493c72","#65909c","#73534c"]},
 {"rarity":11,"boss":0,"artTier":5,"value":26000,"words":["Epoch","First Flame","Silver Eclipse","Astral Storm","Primordial Night","Sunken Star","Doomweave"],"colors":["#8d795e","#c27e36","#929ec1","#696a9f","#473952","#465d79","#8b4b39"]},
 {"rarity":12,"boss":0,"artTier":5,"value":42000,"words":["Everwinter","Ancient Thunder","Worldroot","Obsidian Halo","Eternal Ember","Evernight","Cold Star"],"colors":["#6d9db0","#927eaa","#58846c","#444959","#9d5238","#3b364e","#a9b5c0"]},
 {"rarity":13,"boss":0,"artTier":5,"value":80000,"words":["Godflame","Skybreaker","Dawn of Worlds","Niflheim","Crown of Ash","Heavenforge","Last Light"],"colors":["#b87c3e","#7f94b4","#d3b47b","#776a9c","#733b35","#7aa99c","#a7a1ad"]}
];
const COSMETIC_BOSS_RATES=[.012,.0105,.005,.004,.003,.0022,.0017,.0013,.001,.0008,.0006,.0005,.0004,.0003];
for(let t of COSMETIC_TIERS)t.boss=COSMETIC_BOSS_RATES[t.rarity];
const COSMETIC_CLASS_WORDS={
 berserker:['Cleaving Axes','Fell Axes','Twin Hatchets','Ravager Axes','Raider Mantle','Warcloak','Battle Cape'],
 archer:['Longbow','Hunting Bow','Recurve Bow','Runebow','Warden Mantle','Stalker Cape','Huntsman Cloak'],
 templar:['Warhammer','Judgment Hammer','Oathhammer','Runic Mallet','Guardian Mantle','Vigil Cape','Sentinel Cloak'],
 rogue:['Twin Daggers','Nightblades','Dirks','Fang Blades','Veiled Mantle','Silent Cape','Shadowcloak'],
 sorcerer:['Runic Staff','Crystal Staff','Magus Rod','Rune Scepter','Mystic Mantle','Seer Cape','Spellcloak'],
 knight:['Greatsword','Oathblade','Warblade','Runesword','Iron Mantle','Knightly Cape','Warden Cloak'],
 cleric:['Mace','Blessed Morningstar','Relic Hammer','Prayer Mace','Pilgrim Mantle','Sanctuary Cape','Blessed Cloak']
};
const SKIN_SLOTS=['Weapon skin','Cloak skin'],SKIN_BANK_SIZE=400,COSMETIC_PACK_SIZE=96;
const SKIN_CLASS_ACCENTS={berserker:'#a4523e',archer:'#749b4c',templar:'#c3b07e',rogue:'#55536f',sorcerer:'#658ace',knight:'#8d99a6',cleric:'#d9b978'};
function classSkinColor(base,id,cloth){let a=colorRGB(base),b=colorRGB(SKIN_CLASS_ACCENTS[id]),mix=cloth?.24:.13;return '#'+a.map((v,i)=>Math.round(v*(1-mix)+b[i]*mix).toString(16).padStart(2,'0')).join('')}
function skinMotif(id,x,y){
 let a=Math.abs(x),b=Math.abs(y);
 if(id==='berserker')return a===b&&a<=4;
 if(id==='archer')return b===Math.abs(a-3)&&a<=5&&y<=0;
 if(id==='templar')return (a===0&&b<=4)||(b===0&&a<=4);
 if(id==='rogue')return a+b===4&&x<=1;
 if(id==='sorcerer')return a+b===4||(a===0&&b<=2);
 if(id==='knight')return a===2&&b<=4||b===4&&a<=2;
 return (a===0||b===0||a===b)&&a+b<=6;
}
const COSMETICS=CLASSES.flatMap(c=>COSMETIC_TIERS.flatMap((t,ti)=>t.words.map((word,i)=>({id:c.id+':'+ti+':'+i,classId:c.id,rarity:t.rarity,tier:t.artTier??ti,extraStyle:ti>=6,variant:i,slot:SKIN_SLOTS[i<4?0:1],name:word+' '+COSMETIC_CLASS_WORDS[c.id][i],color:classSkinColor(t.colors[i],c.id,i>=4),value:t.value??[45,140,550,1800,6500,18000][ti]}))));
const GUILD_SKINS=[
 {id:'guild:hunter:bow',classId:'archer',slot:'Weapon skin',name:'Sunthorn, Bow of the Hunt',color:'#879954',guildSkin:'hunterBow',rarity:6,tier:3,variant:0,value:1800},
 {id:'guild:hunter:cloak',classId:'archer',slot:'Cloak skin',name:'Baldur’s Wildwood Mantle',color:'#5b7550',guildSkin:'hunterCloak',rarity:6,tier:3,variant:4,value:1800},
 {id:'guild:thief:daggers',classId:'rogue',slot:'Weapon skin',name:'Venom of the Gilded Veil',color:'#74a847',guildSkin:'thiefDaggers',rarity:6,tier:3,variant:0,value:1800},
 {id:'guild:eldr:mace',classId:'cleric',slot:'Weapon skin',name:'Seraph’s Benediction',color:'#e6ce91',guildSkin:'eldrMace',rarity:13,tier:3,variant:0,value:18000},
 {id:'guild:eldr:cloak',classId:'cleric',slot:'Cloak skin',name:'Mantle of the First Dawn',color:'#e9e0c7',guildSkin:'eldrCloak',rarity:13,tier:3,variant:4,value:18000},
 {id:'guild:thief:cloak',classId:'rogue',slot:'Cloak skin',name:'Nightfire, Loki’s Mantle',color:'#292027',guildSkin:'thiefCloak',rarity:6,tier:3,variant:4,value:1800}
]; // Quest rewards only: rollCosmetic still selects only ordinary class/tier IDs.
COSMETICS.push(...GUILD_SKINS);
const FROSTBOUND_SKINS=[
 {
  "id": "frost:berserker:epic:weapon",
  "classId": "berserker",
  "slot": "Weapon skin",
  "name": "Cryptcleaver Twins",
  "color": "#a0a9a4",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:berserker:epic:cloak",
  "classId": "berserker",
  "slot": "Cloak skin",
  "name": "Gravewolf War Mantle",
  "color": "#a0a9a4",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:berserker:legendary:weapon",
  "classId": "berserker",
  "slot": "Weapon skin",
  "name": "Skullwinter, the Jötun Breakers",
  "color": "#9cb5bf",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:berserker:legendary:cloak",
  "classId": "berserker",
  "slot": "Cloak skin",
  "name": "The Dead Jarl’s Shroud",
  "color": "#9cb5bf",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 },
 {
  "id": "frost:archer:epic:weapon",
  "classId": "archer",
  "slot": "Weapon skin",
  "name": "Gravetine Longbow",
  "color": "#829b90",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:archer:epic:cloak",
  "classId": "archer",
  "slot": "Cloak skin",
  "name": "Barrowstalker’s Mantle",
  "color": "#829b90",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:archer:legendary:weapon",
  "classId": "archer",
  "slot": "Weapon skin",
  "name": "Wyrmspine, Bow of the Hollow Hunt",
  "color": "#92a6bc",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:archer:legendary:cloak",
  "classId": "archer",
  "slot": "Cloak skin",
  "name": "Winter Wraith’s Pinions",
  "color": "#92a6bc",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 },
 {
  "id": "frost:templar:epic:weapon",
  "classId": "templar",
  "slot": "Weapon skin",
  "name": "Bell of the Fallen",
  "color": "#aca89e",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:templar:epic:cloak",
  "classId": "templar",
  "slot": "Cloak skin",
  "name": "Sepulchral Aegis",
  "color": "#aca89e",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:templar:legendary:weapon",
  "classId": "templar",
  "slot": "Weapon skin",
  "name": "Pale Bastion, the Ossuary Hammer",
  "color": "#a8beca",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:templar:legendary:cloak",
  "classId": "templar",
  "slot": "Cloak skin",
  "name": "The Hollow Order’s Standard",
  "color": "#a8beca",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 },
 {
  "id": "frost:rogue:epic:weapon",
  "classId": "rogue",
  "slot": "Weapon skin",
  "name": "Wraithfang Knives",
  "color": "#8b8d9a",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:rogue:epic:cloak",
  "classId": "rogue",
  "slot": "Cloak skin",
  "name": "The Silent Crypt",
  "color": "#8b8d9a",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:rogue:legendary:weapon",
  "classId": "rogue",
  "slot": "Weapon skin",
  "name": "Soulreapers of Niflheim",
  "color": "#8496ac",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:rogue:legendary:cloak",
  "classId": "rogue",
  "slot": "Cloak skin",
  "name": "Veil of the Unburied",
  "color": "#8496ac",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 },
 {
  "id": "frost:sorcerer:epic:weapon",
  "classId": "sorcerer",
  "slot": "Weapon skin",
  "name": "Staff of the Caged Revenant",
  "color": "#a4adc1",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:sorcerer:epic:cloak",
  "classId": "sorcerer",
  "slot": "Cloak skin",
  "name": "Rimebound Oracle’s Robe",
  "color": "#a4adc1",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:sorcerer:legendary:weapon",
  "classId": "sorcerer",
  "slot": "Weapon skin",
  "name": "Crown of the Last Winter",
  "color": "#9db6d2",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:sorcerer:legendary:cloak",
  "classId": "sorcerer",
  "slot": "Cloak skin",
  "name": "Mantle of the Fractured Moon",
  "color": "#9db6d2",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 },
 {
  "id": "frost:knight:epic:weapon",
  "classId": "knight",
  "slot": "Weapon skin",
  "name": "Tombguard Greatblade",
  "color": "#a5b0b2",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:knight:epic:cloak",
  "classId": "knight",
  "slot": "Cloak skin",
  "name": "Graveguard’s Grief",
  "color": "#a5b0b2",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:knight:legendary:weapon",
  "classId": "knight",
  "slot": "Weapon skin",
  "name": "Dirge of the Crownless",
  "color": "#a2b9c9",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:knight:legendary:cloak",
  "classId": "knight",
  "slot": "Cloak skin",
  "name": "The Kingless Host’s Mantle",
  "color": "#a2b9c9",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 },
 {
  "id": "frost:cleric:epic:weapon",
  "classId": "cleric",
  "slot": "Weapon skin",
  "name": "Mace of the Last Rites",
  "color": "#b0b8ac",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 0,
  "value": 550
 },
 {
  "id": "frost:cleric:epic:cloak",
  "classId": "cleric",
  "slot": "Cloak skin",
  "name": "Pall of the Penitent",
  "color": "#b0b8ac",
  "frostSet": true,
  "rarity": 4,
  "tier": 2,
  "variant": 4,
  "value": 550
 },
 {
  "id": "frost:cleric:legendary:weapon",
  "classId": "cleric",
  "slot": "Weapon skin",
  "name": "Ossuary of the Pale Saint",
  "color": "#b5c2c7",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 0,
  "value": 1800
 },
 {
  "id": "frost:cleric:legendary:cloak",
  "classId": "cleric",
  "slot": "Cloak skin",
  "name": "Fallen Seraph’s Funeral Wings",
  "color": "#b5c2c7",
  "frostSet": true,
  "rarity": 6,
  "tier": 3,
  "variant": 4,
  "value": 1800
 }
];
COSMETICS.push(...FROSTBOUND_SKINS,...makeElementalSkins());
const SKIN_BY_ID=new Map(COSMETICS.map(d=>[d.id,d]));
function skinDef(it){return it&&SKIN_BY_ID.get(it.skinId)}
function isCosmetic(it){return !!skinDef(it)}
function validSkinItem(it){let d=skinDef(it);return !!d&&typeof it.id==='string'&&it.id.length>0&&it.name===d.name&&it.classId===d.classId&&it.slot===d.slot&&it.rarity===d.rarity&&it.level===1&&it.value===d.value&&it.stats&&typeof it.stats==='object'&&!Array.isArray(it.stats)&&Object.keys(it.stats).length===0}
function makeCosmetic(d){return {id:uid(),skinId:d.id,classId:d.classId,slot:d.slot,name:d.name,rarity:d.rarity,level:1,stats:{},value:d.value}}
function skinClassName(it){return CLASSES.find(c=>c.id===it.classId)?.name||it.classId}
function normCosmetics(s){s.home.skinBank ||= [];for(let p of Object.values(s.chars)){p.skins ||= {};p.cosmeticBag ||= [];let old=p.bag.filter(isCosmetic);p.bag=p.bag.filter(it=>!isCosmetic(it));for(let it of old){delete it.cell;p.cosmeticBag.push(it)}}return s}
function validateCosmeticSave(s){
 if(s.home.skinBank!=null&&(!Array.isArray(s.home.skinBank)||s.home.skinBank.length>SKIN_BANK_SIZE||!s.home.skinBank.every(validSkinItem)))return false;
 for(let [id,p] of Object.entries(s.chars)){if(p.cosmeticBag!=null&&(!Array.isArray(p.cosmeticBag)||p.cosmeticBag.length+p.bag.filter(isCosmetic).length>COSMETIC_PACK_SIZE||!p.cosmeticBag.every(validSkinItem)))return false;if(p.skins!=null&&(!p.skins||typeof p.skins!=='object'||Array.isArray(p.skins)||!Object.entries(p.skins).every(([k,q])=>SKIN_SLOTS.includes(k)&&validSkinItem(q)&&q.classId===id&&q.slot===k)))return false}
 // Physical objects can occupy exactly one storage location. Include actual
 // drops in active/archived dungeon rooms, but not the ordinary merchant's stock.
 let ids=new Set(),add=it=>{if(!isCosmetic(it))return true;if(ids.has(it.id))return false;ids.add(it.id);return true};
 if(!(s.home.skinBank||[]).every(add))return false;
 for(let p of Object.values(s.chars)){if(!p.bag.every(add)||!(p.cosmeticBag||[]).every(add)||!Object.values(p.skins||{}).every(add))return false;for(let run of [p.run,p.frontier?.run].filter(Boolean)){for(let l of [...run.loot,...run.props.flatMap(q=>q.side?.loot||[])])if(l.type==='cosmetic'&&!add(l.item))return false}}
 return true
}
function cosmeticChance(source,tier){let d=COSMETIC_TIERS[tier];return d.boss*(source==='boss'?1:source==='enemy'?.04:source==='pot'?.015:0)*(d.rarity<=3?1.20:1)}
function rollCosmetic(source,rand=Math.random){
 let r=rand();for(let t=COSMETIC_TIERS.length-1;t>=0;t--){let chance=cosmeticChance(source,t);if(r<chance){let active=CLASSES.find(c=>c.id===player?.classId),others=CLASSES.filter(c=>c!==active),c=active&&rand()<.65?active:others[Math.floor(rand()*others.length)],rarity=COSMETIC_TIERS[t].rarity,special=[4,6].includes(rarity),v=Math.floor(rand()*(special?11:7));if(v>=9)return SKIN_BY_ID.get('elemental:'+c.id+':'+((rarity===4?0:2)+v-9));if(v>=7)return SKIN_BY_ID.get('frost:'+c.id+':'+(rarity===4?'epic':'legendary')+':'+(v===7?'weapon':'cloak'));return SKIN_BY_ID.get(c.id+':'+t+':'+v)}r-=chance}
 return null
}
let cosmeticAlertUntil=0;
function appearanceDiscovery(d){
 const el=$('appearanceAlert');if(!el)return;
 el.style.setProperty('--discovery-color',RARITIES[d.rarity][1]);
 el.innerHTML='<strong>YOU FOUND SOMETHING!</strong><span>'+esc(RARITIES[d.rarity][0]+' '+skinClassName(d)+' appearance')+'</span><b>'+esc(d.name)+'</b>';
 el.hidden=false;cosmeticAlertUntil=clock+7;
 log('Appearance dropped: '+d.name,RARITIES[d.rarity][1]);
}
function tickAppearanceAlert(){if(cosmeticAlertUntil&&clock>=cosmeticAlertUntil){$('appearanceAlert').hidden=true;cosmeticAlertUntil=0}}
function clearAppearanceAlert(){if($('appearanceAlert'))$('appearanceAlert').hidden=true;cosmeticAlertUntil=0}
function maybeDropCosmetic(x,y,source,frontierBoss=false){
 if(!['boss','enemy','pot'].includes(source))return false;
 normChaosHero(player);let d=rollCosmetic(source);
 if(source==='boss'&&frontierBoss){if(player.cosmeticDryBosses>=19){if(!d||d.classId!==cl.id){if(d){drop(x,y,'cosmetic',{item:makeCosmetic(d)});appearanceDiscovery(d)}let t=COSMETIC_TIERS.findIndex(q=>q.rarity===0);d=SKIN_BY_ID.get(cl.id+':'+t+':'+integer(0,6))}}else player.cosmeticDryBosses++}
 if(!d)return false;drop(x,y,'cosmetic',{item:makeCosmetic(d)});appearanceDiscovery(d);return true
}
function takeCosmetic(l){if(player.cosmeticBag.length>=COSMETIC_PACK_SIZE){if(!legacyReserveSkin(l.item))return false;scene.loot=scene.loot.filter(q=>q!==l);legacyCosmeticAcquired(l.item);log('Appearance secured in Legacy reserve',RARITIES[l.item.rarity][1]);persist();return true}
 // Remove the ground reference before saving to prevent duplicate items.
 if(scene.loot.includes(l))scene.loot=scene.loot.filter(q=>q!==l);
 player.cosmeticBag.push(l.item);legacyCosmeticAcquired(l.item);log(RARITIES[l.item.rarity][0]+' appearance: '+l.item.name,RARITIES[l.item.rarity][1]);notify(skinClassName(l.item)+' appearance • '+l.item.name,4);persist();return true
}
function equipSkin(id,slotOverride=null){let i=player.cosmeticBag.findIndex(q=>q.id===id);if(i<0)return false;let it=player.cosmeticBag[i],slot=slotOverride||it.slot;if(!isCosmetic(it)||it.classId!==cl.id||it.slot!==slot||!SKIN_SLOTS.includes(slot)){notify(isCosmetic(it)?'Only '+skinClassName(it)+' can wear this appearance':'Select a cosmetic skin');return false}
 normalizeCosmeticBag();player.skins ||= {};let old=player.skins[slot],cell=it.cell;player.cosmeticBag.splice(i,1);delete it.cell;player.skins[slot]=it;if(old){old.cell=cell;player.cosmeticBag.push(old)}return true
}
function unequipSkin(slot,cell=null){let item=player.skins?.[slot];if(!item)return false;normalizeCosmeticBag();if(cell===null)cell=firstFreeCosmetic();if(cell<0||cell>=COSMETIC_PACK_SIZE){notify('Appearance pouch full');return false}let old=player.cosmeticBag.find(q=>q.cell===cell);if(old)return isCosmetic(old)&&old.classId===cl.id&&old.slot===slot?equipSkin(old.id,slot):false;
 delete player.skins[slot];item.cell=cell;player.cosmeticBag.push(item);return true
}
function skinBankTransfer(ids,deposit){if(!bankNear())return 0;let from=deposit?player.cosmeticBag:save.home.skinBank,to=deposit?save.home.skinBank:player.cosmeticBag,limit=deposit?SKIN_BANK_SIZE:COSMETIC_PACK_SIZE,chosen=new Set(ids),n=0;for(let i=from.length-1;i>=0&&to.length<limit;i--){let it=from[i];if(!isCosmetic(it)||!chosen.has(it.id))continue;from.splice(i,1);delete it.cell;to.push(it);n++}normalizeCosmeticBag();if(n)persist();return n}
function skinBankPanel(){sharedBankPanel("skin")}
function colorRGB(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]}
function weaponPixel(classId,pose,x,y,r,g,b){// The old generic WEAPON_MASKS was retired when the class-specific weapon
 // rigs were introduced. Reuse those live masks for hood/weapon overlap.
 let boxes=classId==='archer'?(ARCHER_ERASE[pose]||[]).map(([y1,y2,x1,x2])=>[x1,y1,x2,y2]):(ARMORY_RIG[classId]?.[pose]||[]).map(r=>r.slice(5,9));if(!boxes.some(([x1,y1,x2,y2])=>x>=x1&&x<=x2&&y>=y1&&y<=y2))return false;
 // Avoid changing hands/flesh and the black outline. Bows and staff shafts
 // retain wooden highlights, while other weapons select cool metals and gems.
 let max=Math.max(r,g,b),min=Math.min(r,g,b),l=(r+g+b)/3;if(l<43)return false;
 if(classId==='archer'||classId==='sorcerer')return !(r>g*1.23&&g>b*1.35&&l>122);
 return max-min<76||b>r*1.1||g>r*1.1||r>160&&g>145&&b>100
}
function drawCosmeticIcon(c,it){let d=skinDef(it);if(!d)return;try{drawFineCosmeticIcon(c,d)}catch(error){console.warn('Deephearth cosmetic icon fallback:',error);c.canvas.width=32;c.canvas.height=32;c=c.canvas.getContext('2d');c.clearRect(0,0,32,32);let col=RARITIES[d.rarity]?.[1]||'#d0bba1';if(d.slot==='Cloak skin'){poly(c,[[9,4],[23,4],[27,27],[16,30],[5,27]],col);rect(c,10,5,12,3,'#d5bd99')}else{poly(c,[[6,25],[19,8],[28,3],[26,12],[12,27]],col);rect(c,7,21,11,3,'#d5bd99')}rect(c,26,26,4,4,col)}}
function renderSkinDetail(el,it,vendor){
 let inBag=player.cosmeticBag.some(q=>q.id===it.id),ok=it.classId===cl.id;
 el.innerHTML='<div class="inv-inspect"><canvas id="inspectIcon" width="32" height="32"></canvas><div><strong style="color:'+RARITIES[it.rarity][1]+'">'+esc(it.name)+'</strong><small>'+RARITIES[it.rarity][0]+' · '+it.slot+(inBag?'':' · Equipped')+'</small></div></div><div class="inv-stats '+(ok?'':'negative')+'">'+skinClassName(it)+' only · No combat attributes</div><small>'+esc(fullArmoryTitle(skinDef(it)))+' · '+(skinArt(skinDef(it)).hood?'Fitted hood · ':'')+'</small><small>'+(inBag?'Physical appearance item. Transfer through the shared Hearth bank or sell to a trader.':'Your underlying equipment and attributes are unchanged.')+'</small><div class="inv-buttons">'+(vendor?(inBag?'<button id="skinSell" class="primary">Sell for '+coin(it.value)+'</button>':'Remove before trading.'):inBag?'<button id="skinEquip" class="primary" '+(!ok?'disabled':'')+'>Equip appearance</button><button id="skinDiscard" class="warning">Discard</button>':'<button id="skinRemove" '+(player.cosmeticBag.length>=COSMETIC_PACK_SIZE?'disabled':'')+'>Remove appearance</button>')+'</div><div id="invConfirm"></div>';
 attachItemLock(el,it,vendor);drawCosmeticIcon($('inspectIcon').getContext('2d'),it);let refresh=(id=null)=>{let scroll=$('invScroll')?.scrollTop||0;persist();inventoryPanel(id,vendor,scroll)};
 if($('skinEquip'))$('skinEquip').onclick=()=>{if(equipSkin(it.id))refresh(it.id)};
 if($('skinRemove'))$('skinRemove').onclick=()=>{if(unequipSkin(it.slot))refresh(it.id)};
 if($('skinSell'))$('skinSell').onclick=()=>enterInventoryTrade('sell',it.id);
 if($('skinDiscard'))$('skinDiscard').onclick=()=>{$('invConfirm').innerHTML='<span class="warning">Permanently discard this appearance?</span><button id="skinYes">Confirm</button><button id="skinNo">Cancel</button>';$('skinNo').onclick=()=>$('invConfirm').innerHTML='';$('skinYes').onclick=()=>{let i=player.cosmeticBag.findIndex(q=>q.id===it.id);if(i>=0&&!it.locked){player.cosmeticBag.splice(i,1);refresh()}}}
}
