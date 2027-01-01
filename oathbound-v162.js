"use strict";
// Separate, finite commissions and Oaths. Existing regional and guild stories retain their IDs.
const OATH_TIERS=['Hearthbound','Delver','Veteran','Heroic','Saga-worthy'];
const OATH_REWARD=[[40,3,.035,0],[125,7,.09,1],[320,15,.18,3],[780,30,.35,6],[2500,85,1.05,12]];
const OATH_ROWS=[
[
['First Footfall','kill',15,'Defeat 15 dungeon foes.'],
['Caskbreaker','barrel',8,'Break 8 barrels in the depths.'],
['Clay and Copper','pot',10,'Break 10 dungeon pots.'],
['Under Lock and Stone','treasure',3,'Open 3 dungeon chests or caches.'],
['Stone on Stone','ore',2,'Mine 2 dungeon ore veins.'],
['Roots in the Dark','herb',2,'Harvest 2 dungeon herb bushes.'],
['A Quiet Catch','fish',3,'Successfully reel in 3 catches anywhere.'],
['The First Crown','kill',1,'Defeat a floor guardian.','boss'],
['Shimmer in the Gloom','kill',3,'Defeat 3 uncommon-or-better non-guardian enemies.','rare1'],
['Door in the Dust','secret',1,'Enter a previously unvisited secret passage.']
],[
['Bane of Bone','kill',25,'Defeat 25 skeletal or undead enemies.','undead'],
['Hunter of the Hollow','kill',20,'Defeat 20 beasts.','beast'],
['The Iron Toll','kill',4,'Defeat 4 undead minibosses.','mini'],
['Cinders Underfoot','kill',15,'Defeat 15 fire-aspected foes.','fire'],
['The Copper Hoard','barrel',25,'Break 25 barrels.'],
['Beneath the Lintel','secret',3,'Explore 3 new secret passages.'],
['A Miner’s Due','ore',8,'Mine 8 dungeon veins.'],
['The Green Basket','herb',8,'Harvest 8 dungeon herb bushes.'],
['The Long Cast','fish',10,'Land 10 successful catches.'],
['A Hand at the Forge','craft',5,'Craft 5 pieces of equipment or alchemy tonics.']
],[
['Storm over the Deep','kill',30,'Defeat 30 lightning-aspected foes.','lightning'],
['Winter’s Defiance','kill',30,'Defeat 30 frost-aspected foes.','frost'],
['Thorn and Fang','kill',30,'Defeat 30 poison-aspected foes.','poison'],
['The Unquiet Dead','kill',60,'Defeat 60 undead or skeletal enemies.','undead'],
['Hammer of the Depths','kill',20,'Defeat 20 elite enemies, including minibosses.','elite'],
['Surveyor of Ruins','treasure',25,'Open 25 dungeon caches or chests.'],
['The Chosen Finds','gear',6,'Pick up 6 Superior-or-better equipment pieces.','gear3'],
['A Deepwater Basket','fish',25,'Land 25 catches.'],
['The Guardian Road','kill',6,'Defeat 6 floor guardians.','boss'],
['The Unstable Gate','kill',2,'Defeat 2 guardians on Chaos-modified floors.','chaosBoss']
],[
['Shadow at Noon','kill',60,'Defeat 60 shadow-aspected foes.','shadow'],
['Nature Reclaimed','kill',60,'Defeat 60 nature-aspected foes.','nature'],
['The Grand Hunt','kill',100,'Defeat 100 beasts.','beast'],
['Ashen Heralds','kill',15,'Defeat 15 undead minibosses.','mini'],
['Against the Awakening','kill',40,'Defeat 40 foes bearing adaptive traits.','adaptive'],
['The Secret Cartographer','secret',12,'Enter 12 previously unvisited secret passages.'],
['A Mountain of Ore','ore',30,'Mine 30 dungeon ore veins.'],
['Wild Apothecary','herb',30,'Harvest 30 dungeon herb bushes.'],
['The Artisan’s Legacy','craft',20,'Craft 20 equipment pieces or tonics.'],
['The Darkened Stair','floor',12,'Clear and descend 12 frontier floors.']
],[
['A Thousand Echoes','kill',1000,'Defeat 1,000 dungeon foes.'],
['The Pale Legions','kill',250,'Defeat 250 undead or skeletal enemies.','undead'],
['The Warden’s Fall','kill',40,'Defeat 40 undead minibosses.','mini'],
['Breaker of Crowns','kill',25,'Defeat 25 floor guardians.','boss'],
['Conqueror of Discord','kill',12,'Defeat 12 guardians on Chaos-modified floors.','chaosBoss'],
['The Last Lantern','secret',30,'Enter 30 new secret passages.'],
['The Sunken Treasury','fish',100,'Land 100 successful catches.'],
['Bounty of the Ancients','treasure',100,'Open 100 dungeon chests or caches.'],
['Keeper of Splendor','gear',15,'Pick up 15 Epic-or-better pieces of equipment.','gear4'],
['The Endless Descent','floor',40,'Clear and descend 40 frontier floors.']
]];
const NEW_OATHS=OATH_ROWS.flatMap((rows,t)=>rows.map((r,i)=>({id:'o159-'+t+'-'+i,extended:true,tier:t,name:r[0],kind:r[1],need:r[2],desc:r[3],filter:r[4]||'',region:0})));
QUESTS.push(...NEW_OATHS);
// 12 assignments per guild, four per tier; independent of the original signature reward chains.
const COMMISSION_ROWS={
thief:[
['The Silent Hand','pocket',12,'Pickpocket 12 living dungeon enemies.'],
['A Bone to Pick','pocket',10,'Pickpocket 10 undead or skeletal enemies.','undead'],
['The Cultist’s Purse','pocket',6,'Pickpocket 6 spellcasting foes.','caster'],
['The Gilded Way','secret',2,'Enter 2 new secret passages.'],
['The Wealthy Dead','pocket',15,'Pickpocket 15 uncommon-or-better enemies.','rare1'],
['Hound’s Bounty','pocket',20,'Pickpocket 20 beasts.','beast'],
['Fingers of Frost','pocket',15,'Pickpocket 15 frost-aspected enemies.','frost'],
['A Thief in Every Hall','pocket',60,'Pickpocket 60 enemies.'],
['Shadows of Iron','pocket',20,'Pickpocket 20 elite enemies.','elite'],
['The Undead’s Tribute','pocket',12,'Pickpocket 12 undead minibosses.','mini'],
['Eyes in the Dark','secret',12,'Explore 12 new secret entrances.'],
['Loki’s Long Game','pocket',150,'Pickpocket 150 living enemies.']
],
hunter:[
['Tracks of the Grub','kill',25,'Hunt 25 beasts.','beast'],
['Bone and Bow','kill',20,'Hunt 20 skeletons and undead.','undead'],
['The Cinder Trail','kill',15,'Hunt 15 fire-aspected foes.','fire'],
['Winter’s Game','kill',15,'Hunt 15 frost-aspected foes.','frost'],
['Hunt the Hounds','kill',30,'Hunt 30 wolf-shaped creatures.','wolf'],
['Webs of the Deep','kill',30,'Hunt 30 spider-shaped creatures.','spider'],
['The Great Quarry','kill',10,'Hunt 10 elite enemies.','elite'],
['Baldur’s Herbalist','herb',12,'Gather 12 dungeon herb bushes.'],
['The Pale Hunt','kill',15,'Bring down 15 undead minibosses.','mini'],
['Huntsman of Storms','kill',45,'Hunt 45 lightning-aspected enemies.','lightning'],
['The Sovereign Hunt','kill',12,'Bring down 12 floor guardians.','boss'],
['The Wild March','kill',200,'Hunt 200 beasts.','beast']
],
fighter:[
['Iron Salute','kill',35,'Slay 35 dungeon foes.'],
['Crush the Bones','kill',25,'Slay 25 skeletal or undead creatures.','undead'],
['Stonebreakers','kill',12,'Destroy 12 golems or trolls.','golem'],
['Trial of Steel','kill',4,'Defeat 4 undead minibosses.','mini'],
['The Ember War','kill',30,'Slay 30 fire-aspected enemies.','fire'],
['The Black Battalion','kill',25,'Slay 25 elites.','elite'],
['Assault the Keep','kill',6,'Defeat 6 floor guardians.','boss'],
['The Iron Road','floor',8,'Clear and descend 8 frontier floors.'],
['Tyr’s Vanguard','kill',40,'Defeat 40 adaptive-trait enemies.','adaptive'],
['Chaos Vanguard','kill',8,'Defeat 8 Chaos-floor guardians.','chaosBoss'],
['No King Unchallenged','kill',20,'Defeat 20 floor guardians.','boss'],
['The Unbroken Legion','kill',300,'Slay 300 dungeon foes.']
],
mage:[
['Letters of the Root','relic',3,'Recover 3 Rootscript tablets from dungeon chests/caches.'],
['Ember Studies','kill',20,'Defeat 20 fire-aspected foes.','fire'],
['Frost Studies','kill',20,'Defeat 20 frost-aspected foes.','frost'],
['Storm Studies','kill',20,'Defeat 20 lightning-aspected foes.','lightning'],
['The Hidden Codex','relic',6,'Recover 6 fragments of the Hidden Codex from chests/caches.'],
['The Oracle’s Silence','kill',25,'Defeat 25 spellcasting enemies.','caster'],
['Leyline Survey','secret',6,'Enter 6 new secret passages.'],
['The Crystalline Root','ore',15,'Mine 15 dungeon veins.'],
['Rites of the Void','kill',60,'Defeat 60 shadow-aspected foes.','shadow'],
['The Elder Manuscript','relic',15,'Recover 15 Elder Manuscript leaves from chests/caches.'],
['Convergence','kill',10,'Defeat 10 Chaos-floor guardians.','chaosBoss'],
['Master of the Deep','kill',20,'Defeat 20 undead minibosses.','mini']
],
eldr:[
['The Lost Censer','relic',2,'Recover 2 broken censer pieces from dungeon chests/caches.'],
['The First Dawn','kill',25,'Defeat 25 undead or skeletal creatures.','undead'],
['Relics of the Pilgrim','relic',3,'Recover 3 pilgrim seals from chests/caches.'],
['Gardener of Mercy','herb',6,'Gather 6 dungeon herb bushes.'],
['The Saint’s Chalice','relic',5,'Recover 5 chalice shards from chests/caches.'],
['Lights Against the Dark','kill',30,'Defeat 30 shadow-aspected foes.','shadow'],
['The Broken Reliquary','relic',7,'Recover 7 reliquary fragments from chests/caches.'],
['The Rite of Healing','craft',10,'Craft 10 equipment pieces or tonics.'],
['Ashes of the Martyr','relic',10,'Recover 10 sacred ash vessels from chests/caches.'],
['Banish the Pale','kill',15,'Defeat 15 undead minibosses.','mini'],
['The Crown of Dawn','relic',15,'Recover 15 crown fragments from chests/caches.'],
['Eldr’s Last Vigil','kill',15,'Defeat 15 floor guardians.','boss']
]};
const GUILD_COMMISSIONS=Object.fromEntries(Object.entries(COMMISSION_ROWS).map(([k,rows])=>[k,rows.map((r,i)=>({id:'gc159-'+k+'-'+i,name:r[0],kind:r[1],need:r[2],desc:r[3],filter:r[4]||'',tier:Math.floor(i/4)+1,guild:k,track:i%4,stage:Math.floor(i/4)}))]));
function oathMain(){return current==='dungeon'&&scene&&!scene.home&&!scene.secretKind&&!scene.arena&&!scene.lake&&!player.frontier}
function oathMatch(q,kind,c){
 if(q.kind!==kind)return false;
 if(kind==='relic')return c.id===q.id;
 let f=q.filter;if(!f)return true;
 if(f.startsWith('gear'))return (c.item?.rarity??-1)>=+f.slice(4);
 let e=c.e;if(!e)return false;let d=ENEMIES[e.type];if(!d)return false;
 if(f==='boss')return d.tier===3;
 if(f==='chaosBoss')return d.tier===3&&!!scene.chaos;
 if(f==='mini')return !!e.talentMini;
 if(f==='elite')return d.tier===2||!!e.talentMini;
 if(f==='rare1')return d.tier!==3&&(e.enemyRarity||0)>=1;
 if(f==='undead')return ['skeleton','undead','ghoul','scourge'].includes(d.shape)||!!e.talentMini;
 if(f==='beast')return ['grub','rat','bat','beetle','wolf','spider'].includes(d.shape);
 if(f==='caster')return ['ranged','frost','poison'].includes(d.attack);
 if(f==='adaptive')return !!(e.adaptiveTrait||e.adaptTrait||e.adaptive?.trait||e.adaptiveTraits?.length);
 if(['wolf','spider','golem'].includes(f))return d.shape===f;
 return e.element===f;
}
function oathAdvance(q,r){r.count=Math.min(q.need,r.count+1);if(r.count===q.need){r.state='ready';log(q.name+' — ready to report','#e6c794');}}
function oathEvent(kind,c={}){
 if(!player)return;
 if(!['fish','craft','relic'].includes(kind)&&!oathMain())return;
 for(let q of NEW_OATHS){let r=qRecord(q);if(r?.state==='active'&&oathMatch(q,kind,c))oathAdvance(q,r)}
 if(player.guild?.joined){let k=guildFor(cl.id);for(let q of GUILD_COMMISSIONS[k]||[]){let r=player.guild.commissions?.[q.id];if(r?.state==='active'&&oathMatch(q,kind,c))oathAdvance(q,r)}}
}
function oathReward(q){let [b,d,x,s]=OATH_REWARD[q.tier],level=Math.max(1,Math.min(player.level,player.maxFloor));let scale=q.tier===4?(q.kind==='floor'?10:q.need>=1000?5:q.filter==='chaosBoss'?7:4):q.tier===3?2:1;return {gold:Math.round((b+d*level)*scale),orbs:q.tier===4?(q.kind==='floor'||q.filter==='chaosBoss'?3:2):q.tier===3?1:0,xp:Math.max(1,Math.round(requiredXP(player.level)*x)),scrap:s,rep:q.guild?[0,40,80,150,250][q.tier]:[10,25,50,90,150][q.tier],grade:q.tier>=3?q.tier-1:0,mats:q.tier>=3?q.tier-1:0,gear:false,choice:q.tier===4&&!q.guild}}
function oathRewardLabel(q){let r=oathReward(q);return coin(r.gold)+' · '+r.xp+' XP'+(r.scrap?' · '+r.scrap+' scrap':'')+(r.mats?' · '+r.mats+' '+MATERIAL_GRADES[r.grade][0]+' regional materials':'')+(r.choice?' · Choose an Epic equipment slot in Legacy':'')+(r.orbs?' · '+r.orbs+' Talent Orb'+(r.orbs>1?'s':''):'')+(q.guild?' · '+r.rep+' guild rep':' · '+r.rep+' regional renown')}
function grantOathReward(q){let r=oathReward(q),region=regionIndex(player.maxFloor);gainGold(r.gold);save.home.materials+=r.scrap;if(r.mats)addMat(REGIONS[region].mat,r.grade,r.mats);if(r.gear){let item=makeItem(player.level,4,pick(slots(cl)));player.bag.push(item);log('Oath reward: '+item.name,RARITIES[4][1])}if(r.orbs)addMat('talentOrb',ROOT_ORB_GRADE,r.orbs);if(r.choice)legacyOf(player).oathChoices++;if(q.guild)player.guild.rep+=r.rep;else player.reputation[region]=(player.reputation[region]||0)+r.rep;xp(r.xp);persist();notify(q.name+' fulfilled',3)}
function turnExtendedOath(q){let r=qRecord(q);if(!nearService('sagaNPC')||r?.state!=='ready')return false;if(oathReward(q).gear&&player.bag.length>=PACK_SIZE){notify('Free one pack slot to receive your Epic reward');return false}r.state='done';grantOathReward(q);return true}
function commissionAvailable(q){let g=player.guild,prior=GUILD_COMMISSIONS[q.guild].find(v=>v.track===q.track&&v.stage===q.stage-1);return !g.commissions?.[q.id]&&(!prior||g.commissions?.[prior.id]?.state==='done')}
function commissionAction(q,p,claim=false){if(!q||!guildAccess(p)||!player.guild.joined||q.guild!==guildFor(cl.id))return false;let g=player.guild;g.commissions ||= {};let r=g.commissions[q.id];if(claim){if(r?.state!=='ready')return false;r.state='done';grantOathReward(q)}else{if(!commissionAvailable(q))return false;g.commissions[q.id]={state:'active',count:0};persist()}return true}
function commissionTreasure(p){if(!oathMain()||!player.guild?.joined||!['cache','chest'].includes(p.type))return;let k=guildFor(cl.id),active=(GUILD_COMMISSIONS[k]||[]).filter(q=>q.kind==='relic'&&player.guild.commissions?.[q.id]?.state==='active');if(active.length&&Math.random()<(p.type==='chest'?.32:.20)){let q=active[Math.floor(Math.random()*active.length)];oathEvent('relic',{id:q.id});log('Quest treasure recovered · '+q.name,'#e9d9a0');notify('Quest treasure found: '+q.name,2)}}
function guildCommissionPanel(p){let k=guildFor(cl.id),g=player.guild,qs=GUILD_COMMISSIONS[k]||[],access=guildAccess(p),done=qs.filter(q=>g.commissions?.[q.id]?.state==='done').length;
 let cards=qs.filter(q=>g.commissions?.[q.id]||commissionAvailable(q)).map(q=>{let r=g.commissions?.[q.id];return '<div class="recipe-card"><strong>'+esc(q.name)+'</strong><small>'+OATH_TIERS[q.tier]+' · '+esc(q.desc)+'</small><small>'+esc(oathRewardLabel(q))+'</small>'+(r?'<div class="progress"><i style="width:'+100*r.count/q.need+'%"></i></div><small>'+r.count+' / '+q.need+' · '+r.state+'</small>':'')+(access&&g.joined&&(!r||r.state==='ready')?'<button data-commission="'+q.id+'">'+(r?'Report success':'Accept assignment')+'</button>':'')+'</div>'}).join('');
 openPanel('commissions',header(GUILD_DATA[k].name+' · commissions')+'<div class="profession-banner"><b>'+done+' / '+qs.length+' fulfilled</b><small>Four parallel chains. Finish a commission to reveal its next assignment. These are separate from the original guild rewards.</small></div>'+cards+'<button id="backGuild">Back to recruiter</button>');closeButton();$('backGuild').onclick=()=>guildPanel(p);document.querySelectorAll('[data-commission]').forEach(b=>b.onclick=()=>{let q=qs.find(q=>q.id===b.dataset.commission);commissionAction(q,p,!!g.commissions?.[q.id]);if(!mandatory)guildCommissionPanel(p)})
}
function validExpansionSave(s){
 let h=s.home;if(h.whisps!=null&&(!Array.isArray(h.whisps)||h.whisps.length>WHISPS.length||new Set(h.whisps).size!==h.whisps.length||h.whisps.some(id=>!WHISP_BY_ID.has(id))))return false;
 for(let p of Object.values(s.chars)){if(p.whispId!=null&&!h.whisps?.includes(p.whispId))return false;if(p.whispReadyAt!=null&&(!Number.isFinite(p.whispReadyAt)||p.whispReadyAt<0))return false;if(p.whispFloor!=null&&(typeof p.whispFloor!=='string'||p.whispFloor.length>100))return false;
 let qs=GUILD_COMMISSIONS[guildFor(p.classId)]||[],records=p.guild?.commissions;if(records!=null){if(typeof records!=='object'||Array.isArray(records))return false;for(let [id,r] of Object.entries(records)){let q=qs.find(q=>q.id===id);if(!q||!r||!Number.isSafeInteger(r.count)||r.count<0||r.count>q.need||!['active','ready','done'].includes(r.state)||(r.state==='active'?r.count===q.need:r.count!==q.need))return false}}
 }return true
}
