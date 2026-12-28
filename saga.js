"use strict";
// Oaths of the Deep: persistent expedition, training and profession systems.
const REGIONS=[
 {name:'Deepiron Warrens',desc:'Lost mines and oathbound dead',pool:[[0,2,3,4,5,8,11],[12,16,17],[19,21]],boss:[24,29],mat:'iron',color:'#aab5c2'},
 {name:'Rootbound Hollows',desc:'Fungal groves and venomous beasts',pool:[[0,1,3,6,7,8],[13,14,18],[20,21]],boss:[25,29],mat:'hide',color:'#9ab777'},
 {name:'Frostbound Crypt',desc:'Frozen burial galleries',pool:[[2,4,5,6,10,11],[12,15,17],[19,23]],boss:[26,24],mat:'bone',color:'#b4e3f2'},
 {name:'Embervault',desc:'Ancient furnaces and scorched halls',pool:[[3,5,8,9,11],[14,16,17],[19,21]],boss:[27,29],mat:'ember',color:'#e9a16b'},
 {name:'Umbral Sanctum',desc:'Ruined shrines and shadowbound spirits',pool:[[1,2,4,6,7,11],[12,15,16,18],[20,22]],boss:[28,24],mat:'dust',color:'#c5a5ed'}
];
const regionIndex=floor=>Math.floor((Math.max(1,floor)-1)/6)%REGIONS.length;
const REGION_REAGENTS=['warrensSeal','rootamber','frostShard','emberCore','veilCrystal'];
const REGION_ITEMS=['Warrens Oath','Rootwarden','Hoarfrost Covenant','Emberforged','Veilkeeper'];
const PROF_NAMES={smith:'Blacksmithing',leather:'Leatherworking',tailor:'Tailoring',alchemy:'Alchemy',jewel:'Jewelcrafting',mining:'Mining',herbalism:'Herbalism',fishing:'Fishing',farming:'Farming',cooking:'Cooking'};
const PATHS={
 berserker:[['Bloodrage','Bloodletting','leech'],['Twinblade','Riven Steel','sweep'],['Steelhide','Iron Hide','ward']],
 archer:[['Marksman','Hawkeye Shot','shot'],['Beastkeeper','Pack Rally','pet'],['Trapper','Briar Snare','snare']],
 templar:[['Bulwark','Oathshield','ward'],['Radiance','Dawnstrike','holy'],['Crusader','Hammer of Oaths','interrupt']],
 rogue:[['Assassin','Nightfang','leech'],['Shadowblade','Veilcut','interrupt'],['Venomancer','Viper Coil','snare']],
 sorcerer:[['Frostweaver','Winterbind','snare'],['Flamecaller','Cinderburst','holy'],['Runemancer','Runic Seal','interrupt']],
 knight:[['Greatblade','Mountain Cleave','sweep'],['Iron Vanguard','Iron Resolve','ward'],['Warlord','War Horn','pet']],
 cleric:[['Restoration','Mending Light','heal'],['Judgment','Oathfire','holy'],['Spiritwarden','Spirit Shield','ward']]
};
const PATH_DESC={leech:'Close-range strike and heal for a portion of damage dealt.',sweep:'A wide sweeping attack against nearby foes.',ward:'Reduce incoming damage for four seconds.',shot:'A powerful single-target long-range shot.',pet:'Temporarily increase your companion’s attack damage by 35%.',snare:'Damage and slow foes around your target.',interrupt:'Disrupt active enemy casts, including boss spells.',holy:'Deal magical damage to a small group around the target.',heal:'Restore health; scaled by healing power.'};
const QUEST_NAMES=[
 ['The Lost Expedition','Iron in the Dust','Oath of the Blacksmith'],
 ['Beneath the Roots','The Green Blight','Heart of the Hollow'],
 ['Whispers in Ice','The Broken Crown','The Frostbound Oath'],
 ['Keeper of the Flame','The Cinder Pact','The Last Forge'],
 ['The Nameless Pilgrims','Shards of the Veil','The Deep Remembers']
];
const QUESTS=REGIONS.flatMap((r,i)=>[
 {id:i+'-0',region:i,step:0,name:QUEST_NAMES[i][0],kind:'kills',need:12,desc:'Drive back twelve non-boss creatures in '+r.name+'.'},
 {id:i+'-1',region:i,step:1,name:QUEST_NAMES[i][1],kind:'sigil',need:3,desc:'Recover three oathstones from separate dungeon floors in '+r.name+'.'},
 {id:i+'-2',region:i,step:2,name:QUEST_NAMES[i][2],kind:'boss',need:2,desc:'Defeat two floor guardians in '+r.name+' to secure the route.'}
]);
const PROVISIONS={meal:{name:'Barley hearthbread',desc:'Restores 22% health and grants 3 minutes of +10% regeneration.',items:[['grain',0,1],['sage',0,1]],gold:30,prof:'cooking'},broth:{name:'Silverfin broth',desc:'Restores 35% energy and mana, plus 3 minutes of +10% regeneration.',items:[['fish',0,1],['root',0,1]],gold:35,prof:'cooking'},bandage:{name:'Silken bandage',desc:'Recover 18% health outside combat.',items:[['thread',0,1]],gold:15,prof:'tailor'},cleanse:{name:'Cleansing salve',desc:'Removes poison, bleeding, chill and curses; usable in combat.',items:[['sage',0,1],['root',0,1]],gold:70,prof:'alchemy'}};
function normSaga(s){
 let h=s.home;h.skills ||= {};for(let k of Object.keys(PROF_NAMES))h.skills[k]=Math.max(1,Math.min(300,Math.floor(Number(h.skills[k])||1)));
 h.provisions ||= {};for(let k in h.provisions)if(!Object.hasOwn(PROVISIONS,k)||!Number.isSafeInteger(h.provisions[k])||h.provisions[k]<0)delete h.provisions[k];
 h.rescueClues=Math.max(0,Math.min(18,Math.floor(Number(h.rescueClues)||0)));h.rescueDepth=Math.max(0,Math.floor(Number(h.rescueDepth)||0));
 for(let p of Object.values(s.chars||{}))normHeroSaga(p);return s
}
function normHeroSaga(p){p.quests ||= {};p.reputation ||= {};p.ranks ||= [0,0];p.ranks=[0,1].map(i=>Math.min(10,Math.max(0,Math.floor(Number(p.ranks[i])||0))));let paths=PATHS[p.classId]||[];if(!Number.isInteger(p.path)||!paths[p.path])p.path=null;if(![0,1].includes(p.altSlot)||p.path===null)p.altSlot=null;p.rested=Math.max(0,Number(p.rested)||0);p.cooldownUntil=Array.from({length:4},(_,i)=>Math.max(0,Number(p.cooldownUntil?.[i])||0));p.hearthUntil=Math.max(0,Number(p.hearthUntil)||0);p.nextFoodAt=Math.max(0,Number(p.nextFoodAt)||0);p.foodUntil=Math.max(0,Number(p.foodUntil)||0);p.statuses ||= {};p.nextRevisitAt=Math.max(0,Number(p.nextRevisitAt)||0);p.frontier ||= null;return p}
function validateSagaSave(s){
 const obj=q=>q&&typeof q==='object'&&!Array.isArray(q),num=q=>typeof q==='number'&&Number.isFinite(q),int=(q,a,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(q)&&q>=a&&q<=b,pt=q=>obj(q)&&num(q.x)&&num(q.y),classId=q=>CLASSES.some(c=>c.id===q),rar=q=>int(q,0,13);
 const item=(q,id,recipe=false)=>obj(q)&&typeof q.id==='string'&&typeof q.name==='string'&&q.classId===id&&classId(id)&&slots(CLASSES.find(c=>c.id===id)).includes(q.slot)&&rar(q.rarity)&&int(q.level,1,1000000)&&(recipe||obj(q.stats)&&Object.values(q.stats).every(num)&&num(q.value)&&q.value>=0);
 const propTypes=new Set(['torch','rune','pillar','debris','barrel','cache','chest','decor','craftsman','pool','dungeonOre','dungeonHerb','stairs','sagaNPC','trainer','oathstone','camp','secret',...GUILD_PROP_TYPES]);
 if(!obj(s)||s.version!==1||!obj(s.chars)||!obj(s.home)||!obj(s.settings))return false;
 let h=s.home;if(!Array.isArray(h.decor)||!h.decor.every(v=>int(v,0,DECORS.length-1))||!Array.isArray(h.craftsmen)||!h.craftsmen.every(v=>CRAFTSMEN.some(c=>c.id===v))||!Array.isArray(h.recipes)||!h.recipes.every(q=>item(q,q?.classId,true))||!int(h.materials,0))return false;
 if(s.active!=null&&!classId(s.active))return false;
 for(let [id,p] of Object.entries(s.chars)){
  if(!classId(id)||!obj(p)||p.classId!==id||!int(p.level,1,1000000)||!int(p.floor,1,1000000)||!int(p.maxFloor,1,1000000)||!num(p.hp)||!num(p.energy)||!int(p.gold,0)||!int(p.xp,0)||!int(p.bait,0)||!int(p.seed,1)||!Array.isArray(p.bag)||p.bag.length>96||!p.bag.every(q=>item(q,id)||validSkinItem(q))||!obj(p.gear)||!Object.entries(p.gear).every(([k,q])=>item(q,id)&&(k===q.slot||k.startsWith('Ring')&&q.slot.startsWith('Ring')))||!obj(p.mods)||!Object.values(p.mods).every(num)||!Array.isArray(p.talents)||!Array.isArray(p.pending)||!obj(p.stats)||!obj(p.stats.bestiary)||!PETS.some(t=>t.id===p.pet)||p.pos!=null&&!pt(p.pos))return false;
  if(!p.pending.every(q=>obj(q)&&int(q.level,1)&&typeof q.asc==='boolean'&&(!q.options||Array.isArray(q.options)&&q.options.every(o=>obj(o)&&typeof o.key==='string'&&num(o.amount)&&rar(o.rarity)&&typeof o.name==='string'))))return false;
  let r=p.run;if(r!=null){let W=70+Math.min(16,p.floor)*2,H=52+Math.min(10,p.floor);let on=q=>pt(q)&&q.x>=0&&q.y>=0&&q.x<W*32&&q.y<H*32;
   if(!obj(r)||r.floor!==p.floor||r.seed!==p.seed||!Array.isArray(r.enemies)||!r.enemies.every(e=>on(e)&&int(e.type,0,ENEMIES.length-1)&&enemyVariantValid(e)&&typeof e.id==='string'&&num(e.hp)&&num(e.max)&&e.max>0&&int(e.level,1)&&num(e.damage)&&num(e.originX)&&num(e.originY))||!Array.isArray(r.props)||!r.props.every(q=>on(q)&&propTypes.has(q.type)&&typeof q.id==='string'&&(q.type!=='decor'||int(q.decor,0,DECORS.length-1))&&(q.type!=='craftsman'||CRAFTSMEN.some(c=>c.id===q.craft))&&(!['dungeonOre','dungeonHerb'].includes(q.type)||validDungeonNode(q)))||!Array.isArray(r.loot)||!r.loot.every(q=>on(q)&&typeof q.id==='string'&&(q.type==='gear'?item(q.item,id):q.type==='cosmetic'?validSkinItem(q.item):q.type==='recipe'?item(q.recipe,id,true):q.type==='ingredient'?Object.hasOwn(INGREDIENTS,q.ingredient)&&int(q.grade,0,7)&&int(q.amount||1,1):(validVaultKey(q)||['currency','bait','material'].includes(q.type)&&int(q.amount,1))))||!Array.isArray(r.seen)||!r.seen.every(i=>int(i,0,W*H-1))||r.returnPos&&!on(r.returnPos))return false
  }
  if(p.frontier!=null){let f=p.frontier;if(!obj(f)||!int(f.floor,1,1000000)||f.floor<=p.floor||!int(f.seed,1)||!f.run||f.run.floor!==f.floor||f.run.seed!==f.seed||!validateSagaSave({...s,chars:{[id]:{...p,floor:f.floor,seed:f.seed,run:f.run,frontier:null}}}))return false}
  if(p.quests!=null&&(!obj(p.quests)||!Object.entries(p.quests).every(([k,q])=>QUESTS.some(t=>t.id===k)&&obj(q)&&int(q.count,0,100)&&['active','ready','done'].includes(q.state)&&(!q.floors||Array.isArray(q.floors)&&q.floors.every(v=>int(v,1))))))return false;
 }
 return true
}
function qRecord(q){return player.quests[q.id]}
function questAvailable(q){return !qRecord(q)&&(q.step===0||player.quests[q.region+'-'+(q.step-1)]?.state==='done')}
function questEvent(kind,region=regionIndex(player.floor),count=1){
 for(let q of QUESTS){let r=qRecord(q);if(q.region!==region||q.kind!==kind||r?.state!=='active')continue;
 if(kind==='sigil'||kind==='boss'){r.floors ||= [];if(r.floors.includes(player.floor))continue;r.floors.push(player.floor)}
 r.count=Math.min(q.need,r.count+count);if(r.count>=q.need){r.state='ready';log(q.name+' — return to a Saga Keeper');notify('Quest complete: '+q.name,3)}}
}
function acceptQuest(q){if(!q||!questAvailable(q))return false;player.quests[q.id]={state:'active',count:0,floors:[]};persist();return true}
function turnQuest(q){let r=q&&qRecord(q);if(r?.state!=='ready'||!nearService('sagaNPC'))return false;r.state='done';let level=Math.min(player.floor,Math.max(1,player.level));player.reputation[q.region]=(player.reputation[q.region]||0)+[50,80,150][q.step];gainGold((45+level*12)*(q.step+1));xp(Math.round(requiredXP(player.level)*(.12+.06*q.step)));if(q.step===2){save.home.materials+=3;addMat(REGIONS[q.region].mat,1,2);if(Math.random()<.22)addMat(REGIONS[q.region].mat,2)}persist();return true}
function nearService(type){return !!scene?.props.some(p=>p.type===type&&!p.used&&dist(p,player)<65)}
function sagaPanel(keeper=false){let active=QUESTS.filter(q=>qRecord(q)&&qRecord(q).state!=='done'),done=QUESTS.filter(q=>qRecord(q)?.state==='done'),available=QUESTS.filter(q=>questAvailable(q)&&(keeper&&(isHub()||q.region===regionIndex(player.floor))));
 let render=q=>{let r=qRecord(q);return '<div class="recipe-card"><strong>'+esc(q.name)+'</strong><small>'+REGIONS[q.region].name+' · '+esc(q.desc)+'</small>'+(r?'<div class="progress"><i style="width:'+100*r.count/q.need+'%"></i></div><small>'+r.count+' / '+q.need+'</small>':'')+(r?.state==='ready'&&keeper?'<button data-turnquest="'+q.id+'">Report success</button>':!r?'<button data-acceptquest="'+q.id+'">Accept oath</button>':'')+'</div>'};
 openPanel('saga',header(keeper?'Saga Keeper · Astrid Runevoice':'Expedition journal')+'<div class="profession-banner"><b>'+done.length+' / '+QUESTS.length+' oaths fulfilled</b><small>Return to Astrid at the Hearth or a regional expedition camp to turn in completed oaths. Regions recur every 30 floors.</small></div><h3>Rescue leads</h3><p>New deepest-floor guardians reveal missing craftsmen. '+save.home.rescueClues+' / 18 leads; a lost craftsman is guaranteed on a newly entered floor once all 18 are gathered. Rare random rescues remain possible.</p><h3>Active oaths</h3>'+(active.map(render).join('')||'<p class="muted">No active oaths. Speak with Astrid to begin.</p>')+(keeper?'<h3>Available oaths</h3>'+ (available.map(render).join('')||'<p class="muted">No further oaths here until you finish the current ones.</p>'):'')+'<h3>Renown</h3>'+REGIONS.map((r,i)=>'<div class="statline"><span>'+r.name+'</span><b>'+(player.reputation[i]||0)+' / 280</b></div>').join('')+'<h3>Completed</h3>'+done.map(q=>'<div class="item">'+esc(q.name)+'</div>').join('')+'<div class="foot"><button id="sagaStats">Character journal</button>'+(keeper&&current==='home'?'<button id="revisit">Revisit discovered depths</button>':'')+'</div>');
 closeButton();$('sagaStats').onclick=journalPanel;if($('revisit'))$('revisit').onclick=revisitPanel;document.querySelectorAll('[data-acceptquest]').forEach(b=>b.onclick=()=>{if(nearService('sagaNPC'))acceptQuest(QUESTS.find(q=>q.id===b.dataset.acceptquest));sagaPanel(keeper)});document.querySelectorAll('[data-turnquest]').forEach(b=>b.onclick=()=>{turnQuest(QUESTS.find(q=>q.id===b.dataset.turnquest));if(!mandatory)sagaPanel(keeper)})
}
function addExpeditionProps(s){
 let r=s.rooms[0],a=s.start,first=(s.floor-1)%6===0,bossRoom=s.rooms[15];
 let on=p=>s.map[Math.floor(p.y/32)*s.W+Math.floor(p.x/32)]===1;
 function spot(room,preferred,minDist=24){let pts=[];for(let y=room.y;y<room.y+room.h;y++)for(let x=room.x;x<room.x+room.w;x++){let p={x:x*32+16,y:y*32+16};if(on(p))pts.push(p)}pts.sort((a,b)=>dist(a,preferred)-dist(b,preferred));return pts.find(p=>s.props.every(q=>q.used||dist(p,q)>minDist)&&s.enemies.every(e=>e.dead||dist(p,e)>25))||pts[0]||roomCenter(room)}
 // Corner cuts sometimes occupied the old staircase tile. Keep it on a proper
 // chamber floor, including an existing save whose staircase was on a wall.
 let stairs=s.props.find(p=>p.id==='stairs');if(stairs&&!on(stairs))Object.assign(stairs,spot(bossRoom,stairs));
 if(!s.props.some(p=>p.id==='sagaKeeper'))s.props.push({...spot(r,{x:a.x-35,y:a.y-25}),id:'sagaKeeper',type:'sagaNPC',name:'Astrid Runevoice'});
 if(!s.props.some(p=>p.id==='camp'))s.props.push({...spot(r,{x:a.x+35,y:a.y-25}),id:'camp',type:'camp',name:first?'Regional outpost':'Expedition camp'});
 if(first&&!s.props.some(p=>p.id==='regionTrainer'))s.props.push({...spot(r,{x:a.x+38,y:a.y+32}),id:'regionTrainer',type:'trainer',name:'Expedition trainer'});
 if(!s.props.some(p=>p.id==='oathstone')){let rr=s.rooms[12],candidate=spot(rr,roomCenter(rr));s.props.push({...candidate,id:'oathstone',type:'oathstone',used:false})}
 // Rare sealed supply alcoves offer an exploration reward distinct from normal
 // chests. One per floor at most; stable seed, persistent opened state.
 if(!s.props.some(p=>p.id==='hiddenCache')&&rng(s.seed^0x7314)()<.11){let rr=s.rooms[9],position=spot(rr,{x:(rr.x+1.5)*32,y:(rr.y+1.5)*32});s.props.push({...position,id:'hiddenCache',type:'secret',used:false})}
}
function openSecret(p){if(current!=='dungeon'||p.used||dist(p,player)>52)return false;p.used=true;drop(p.x,p.y,'currency',{amount:Math.round(25+player.floor*9)});if(Math.random()<.72)dropGear({...p,level:player.floor},.35);let grade=rollMatGrade(Math.min(8,player.floor*.065)+1);drop(p.x,p.y,'ingredient',{ingredient:REGIONS[scene.biome].mat,grade,amount:1});log('Sealed supply cache discovered');persist();return true}
function drawSagaProp(c,p){if(['sagaNPC','trainer'].includes(p.type)){dwarf(c,p.x,p.y,CLASSES[p.type==='trainer'?2:6],2,0,0,false);c.font='bold 11px Georgia';c.textAlign='center';c.fillStyle='#f2d99a';c.fillText(p.type==='trainer'?'✦ Trainer':'! Saga Keeper',p.x,p.y-36)}else if(p.type==='camp'){prop(c,p.x,p.y,'brazier',0,clock);glow(c,p.x,p.y-9,43,'#edb36e40');rect(c,p.x-12,p.y-1,24,3,'#76634b');rect(c,p.x-11,p.y+4,21,5,'#5b614d');rect(c,p.x-10,p.y+5,19,1,'#a18a63');c.font='9px sans-serif';c.textAlign='center';c.fillStyle='#e4d1a7';c.fillText(p.name==='Regional outpost'?'Outpost':'Camp',p.x,p.y-36)}else if(p.type==='secret'){prop(c,p.x,p.y,'debris',1,clock);rect(c,p.x-5,p.y-8,2,2,'#c5a66d');}else{prop(c,p.x,p.y,'rune',0,clock);c.font='bold 13px Georgia';c.textAlign='center';c.fillStyle='#e9c977';c.fillText('ᛟ',p.x,p.y-17)}}
function skillLevel(k){return save.home.skills[k]||1}
function trainProf(k,n=1){if(!Object.hasOwn(PROF_NAMES,k))return;let old=skillLevel(k);save.home.skills[k]=Math.min(300,old+n);if(Math.floor(old/25)<Math.floor(save.home.skills[k]/25))log(PROF_NAMES[k]+' skill '+save.home.skills[k])}
function recipeSkill(req){return req.skill||1}
function profRequirement(r){return r.rarity===0?1:Math.min(300,1+MAT_GEAR_TIER[r.rarity]*37+(r.rarity%2)*7)}
function refinementCost(g){return 8+g*4}
function refineMaterial(id,g){let job=({iron:'smith',ember:'smith',ore:'smith',hide:'leather',bone:'leather',thread:'tailor',dust:'alchemy',gem:'jewel',sage:'alchemy',root:'alchemy',bloom:'alchemy'})[id];let count=refinementCost(g),cost=count*12;if(!isHub()||!job||!save.home.craftsmen.includes(job)||!Number.isInteger(g)||g<0||g>2||skillLevel(job)<1+g*25||matCount(id,g)<count||player.gold<cost)return false;useMat(id,g,count);player.gold-=cost;addMat(id,g+1);trainProf(job,2);persist();return true}
function professionProgressPanel(){let refine=Object.keys(INGREDIENTS).flatMap(id=>[0,1,2].filter(g=>matCount(id,g)>=refinementCost(g)).map(g=>[id,g]));openPanel('profskills',header('Profession mastery')+'<p class="muted">Shared workshop and gathering mastery. Practice low-tier recipes to unlock advanced ones. Refine Common through Rare ingredients into the next grade; Superior and above cannot be refined further.</p>'+Object.entries(PROF_NAMES).map(([k,n])=>'<div class="recipe-card"><div class="statline"><strong>'+n+'</strong><b>'+skillLevel(k)+' / 300</b></div><div class="progress"><i style="width:'+skillLevel(k)/3+'%"></i></div></div>').join('')+'<h3>Refinement</h3>'+(refine.length?refine.map(([id,g])=>'<div class="item"><div><strong>'+esc(matLabel(id,g+1))+'</strong><small>'+refinementCost(g)+' × '+esc(matLabel(id,g))+' · '+coin(refinementCost(g)*12)+'</small></div><button data-refine="'+id+':'+g+'">Refine</button></div>').join(''):'<p class="muted">Collect more matching ingredients for refinement.</p>')+'<button id="profBack">Crafting</button>');closeButton();$('profBack').onclick=()=>craftPanel();document.querySelectorAll('[data-refine]').forEach(b=>b.onclick=()=>{let [id,g]=b.dataset.refine.split(':');if(!refineMaterial(id,+g))alert('Requires the appropriate rescued craftsman, materials, skill and currency inside the Hearth.');professionProgressPanel()})}
function canMakeProvision(id){let p=PROVISIONS[id];return !!p&&isHub()&&(p.prof==='cooking'||id==='bandage'||save.home.craftsmen.includes(p.prof))&&player.gold>=p.gold&&p.items.every(([k,g,n])=>matCount(k,g)>=n)}
function makeProvision(id){if(!canMakeProvision(id))return false;let p=PROVISIONS[id];for(let [k,g,n] of p.items)useMat(k,g,n);player.gold-=p.gold;save.home.provisions[id]=(save.home.provisions[id]||0)+1;trainProf(p.prof,1);persist();return true}
function inCombat(){return current==='dungeon'&&((clock-lastHit<6&&lastHit>0)||scene.enemies.some(e=>!e.dead&&e.aggro&&dist(e,player)<190))}
function eatProvision(id){if(!Object.hasOwn(PROVISIONS,id)||!save.home.provisions[id]||Date.now()<player.nextFoodAt||id!=='cleanse'&&inCombat())return false;let st=stat();if(id==='meal'||id==='bandage'){if(player.hp>=st.hp)return false;healHero(st.hp*(id==='meal'?.22:.18))}else if(id==='broth'){player.energy=Math.min(st.maxEnergy,player.energy+st.maxEnergy*.35);player.mana=Math.min(st.mana,player.mana+st.mana*.35)}else player.statuses={};if(id==='meal'||id==='broth')player.foodUntil=Date.now()+180000;player.nextFoodAt=Date.now()+30000;save.home.provisions[id]--;persist();notify(PROVISIONS[id].name+' used');return true}
function provisionsPanel(){openPanel('provisions',header('Expedition provisions')+'<p>Eat or bandage outside combat. Salve works during combat. Shared 30s cooldown. Prepare supplies inside the Hearth.</p>'+Object.entries(PROVISIONS).map(([id,p])=>'<div class="recipe-card"><strong>'+p.name+' · ×'+(save.home.provisions[id]||0)+'</strong><small>'+p.desc+'</small><small>'+p.items.map(([k,g,n])=>matCount(k,g)+'/'+n+' '+INGREDIENTS[k].name).join(' · ')+' · '+coin(p.gold)+'</small><div class="foot"><button data-makefood="'+id+'" '+(!canMakeProvision(id)?'disabled':'')+'>Prepare</button><button data-eatfood="'+id+'" '+(!save.home.provisions[id]?'disabled':'')+'>Use</button></div></div>').join('')+'<button id="provBack">Material satchel</button>');closeButton();$('provBack').onclick=materialsPanel;document.querySelectorAll('[data-makefood]').forEach(b=>b.onclick=()=>{makeProvision(b.dataset.makefood);provisionsPanel()});document.querySelectorAll('[data-eatfood]').forEach(b=>b.onclick=()=>{if(eatProvision(b.dataset.eatfood))closePanel();else alert('Cannot use this provision now. Check health, combat and cooldown.')})}
function activeSkill(i){let path=player.path!==null&&PATHS[cl.id][player.path];return player.altSlot===i&&path?[path[1],PATH_DESC[path[2]],24,10]:cl.skills[i]}
function refreshSkillLabels(){for(let i=0;i<2;i++){let s=activeSkill(i),el=$('a'+(i+1));el.querySelector('small').textContent=s[0];el.title=s[1]}}
function rankCost(i){return 180*(player.ranks[i]+1)**2}
function trainRank(i){if(!nearService('trainer')||![0,1].includes(i)||player.ranks[i]>=10||player.level<5*(player.ranks[i]+1)||player.gold<rankCost(i))return false;player.gold-=rankCost(i);player.ranks[i]++;persist();return true}
function trainerPanel(){let paths=PATHS[cl.id],choices=paths.map(([name,skill,kind],i)=>'<div class="recipe-card"><strong>'+name+'</strong><small>'+skill+' — '+PATH_DESC[kind]+'</small>'+(player.path===i?'<div class="foot"><button data-loadslot="0">Equip slot 1</button><button data-loadslot="1">Equip slot 2</button><button data-loadslot="-1">Original skills</button></div>':player.path===null?'<button data-path="'+i+'" '+(player.level<10?'disabled':'')+'>Swear oath · level 10</button>':'<small>Other specialization chosen</small>')+'</div>').join('');
 openPanel('trainer',header('Class trainer · '+cl.name)+'<p>Train signature slots at levels 5, 10, 15… for +2% potency each rank. Swear one permanent specialization at level 10. Equip its ability in either signature slot, or retain both original skills.</p>'+player.ranks.map((n,i)=>'<div class="item"><div><strong>Signature '+(i+1)+' · Rank '+n+'</strong><small>+'+n*2+'% potency · next level '+(5*(n+1))+'</small></div><button data-rank="'+i+'" '+(n>=10||player.level<5*(n+1)||player.gold<rankCost(i)?'disabled':'')+'>'+coin(rankCost(i))+'</button></div>').join('')+'<h3>Specializations</h3>'+choices);closeButton();document.querySelectorAll('[data-rank]').forEach(b=>b.onclick=()=>{trainRank(+b.dataset.rank);trainerPanel()});document.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{if(nearService('trainer')&&player.level>=10&&player.path===null&&confirm('Swear this permanent class oath?')){player.path=+b.dataset.path;persist();trainerPanel()}});document.querySelectorAll('[data-loadslot]').forEach(b=>b.onclick=()=>{if(!nearService('trainer'))return;player.altSlot=+b.dataset.loadslot<0?null:+b.dataset.loadslot;refreshSkillLabels();persist();trainerPanel()})}
function interruptEnemy(e){if(e.wind>0&&e.intent){e.wind=0;e.intent=null;e.cd=Math.max(e.cd,1.1);hazards=hazards.filter(h=>h.caster!==e.id||h.delay<=0);addFloat(e.x,e.y-42,'Interrupted','#e7d297');return true}return false}
function usePathSkill(i,st,potency){let kind=PATHS[cl.id][player.path][2],tar=nearestEnemy(['shot','snare','holy','interrupt'].includes(kind)?165:70),center=tar||player,nearby=(r,o=player)=>scene.enemies.filter(e=>!e.dead&&dist(e,o)<r&&lineClear(player,e));
 let school=usesMana()?'arcane':'physical',damage=school==='arcane'?st.magicDamage:st.physicalDamage;
 if(kind==='ward'){buff.shield=Math.max(buff.shield||0,4);burst(player.x,player.y-14,'#e6cc91',20)}
 else if(kind==='pet'){buff.pack=8;burst(pet.x,pet.y-10,'#9dc9a7',20)}
 else if(kind==='heal'){healHero((st.hp*.19+st.healPower)*potency)}
 else if(kind==='shot'&&tar){heroHit(tar,damage*2.1*potency,school,'#efdd9c')}
 else if(kind==='leech'&&tar){healHero(heroHit(tar,damage*1.65*potency,school,'#d89a99')*.22)}
 else if(kind==='sweep'){for(let e of nearby(72).slice(0,5))heroHit(e,damage*1.5*potency,school,'#dbc5a0')}
 else if(kind==='snare'||kind==='holy'||kind==='interrupt'){for(let e of nearby(kind==='interrupt'?60:70,center).slice(0,5)){let hit=heroHit(e,damage*(kind==='interrupt'?1.05:1.5)*potency,school,'#b9d8e4');if(hit>0){if(kind==='snare')e.slow=Math.max(e.slow||0,3.2);if(kind==='interrupt')interruptEnemy(e)}}}
 burst(center.x,center.y-12,'#cfb88d',12)
}
function namedItem(e,slot){let idx=regionIndex(player.floor),item=makeItem(e.level,4,slot);item.set=idx;item.name=REGION_ITEMS[idx]+' '+baseName(slot,cl);item.lore='Recovered from '+ENEMIES[e.type].name+' in '+REGIONS[idx].name+'.';item.source=REGIONS[idx].name+' floor guardians';return item}
function setCount(p,idx){return Object.values(p.gear||{}).filter(it=>it&&it.set===idx).length}
function itemCondition(it){return Math.max(0,Math.min(100,Number.isFinite(it.condition)?it.condition:100))}
function damageGear(){for(let it of Object.values(player.gear))it.condition=Math.max(0,itemCondition(it)-10)}
function repairCost(){return Object.values(player.gear).reduce((n,it)=>n+Math.ceil((100-itemCondition(it))*Math.max(1,it.value)*.012),0)}
function repairGear(){let cost=repairCost();if(!isTraderNear()||!cost||player.gold<cost)return false;player.gold-=cost;for(let it of Object.values(player.gear))it.condition=100;persist();return true}
function resetEncounter(s){if(!s||s.home)return;for(let e of s.enemies){if(e.dead)continue;if(e.aggro||e.hp<e.max||e.wind>0){e.hp=e.max;e.x=e.originX;e.y=e.originY;e.aggro=false;e.wind=0;e.intent=null;e.charge=null;e.stun=0;e.slow=0;e.cd=1}}}
function restoreCooldowns(){let now=Date.now();cd=player.cooldownUntil.map(t=>Math.max(0,Math.min(120,(t-now)/1000)))}
function markCooldown(i){player.cooldownUntil[i]=Date.now()+cd[i]*1000;persist()}
function saveCooldowns(){let now=Date.now();player.cooldownUntil=cd.map(n=>now+Math.max(0,n)*1000)}
function applyAilment(school,damage){if(damage<=0||current!=='dungeon')return;let key=({poison:'poison',nature:'thorn',fire:'burn',lightning:'shock',frost:'chill',shadow:'curse',physical:'bleed'})[school];if(!key||Math.random()>(school==='physical'?.08:.28))return;player.statuses[key]={left:key==='chill'?3.2:5,tick:1,power:Math.max(1,damage*.10)};log(({poison:'Poisoned',thorn:'Thorn wounds',burn:'Burning',shock:'Shocked',chill:'Chilled',curse:'Cursed',bleed:'Bleeding'})[key])}
function tickAilments(dt){for(let [k,a] of Object.entries(player.statuses)){if(!a||!Number.isFinite(a.left)){delete player.statuses[k];continue}a.left-=dt;a.tick-=dt;if(a.left<=0){delete player.statuses[k];continue}if(k!=='chill'&&a.tick<=0){a.tick=1;let n=Math.min(stat().hp*.025,a.power);player.hp-=n;lastHit=clock;addFloat(player.x,player.y-30,'−'+Math.ceil(n),'#bba5c9');if(player.hp<=0){death();break}}}}
function updateEncounter(){let el=$('encounter');if(!el)return;if(!player||paused||current!=='dungeon'){el.classList.add('hidden');return}let target=scene.enemies.filter(e=>!e.dead&&e.aggro&&dist(e,player)<235&&lineClear(player,e)).sort((a,b)=>+(ENEMIES[b.type].tier===3)-+(ENEMIES[a.type].tier===3)||dist(a,player)-dist(b,player))[0],statuses=Object.keys(player.statuses);if(!target&&!statuses.length){el.classList.add('hidden');return}el.classList.remove('hidden');let d=target&&ENEMIES[target.type],intent=target?.intent,castName={melee:'Strike',ranged:'Projectile',charge:'Charge',slam:'Earth slam',poison:'Venom pool',frost:'Frost blast',heal:'Mend ally',pressure:'Rune eruption',conquest:'Ancient power'};el.innerHTML=(target?'<div class="encounter-title"><b>'+esc(d.name)+'</b><span>Lv '+target.level+' · '+elementName(target)+' · <span style="color:'+enemyRarity(target)[1]+'">'+enemyRarity(target)[0]+'</span>'+(d.tier===3?' · Boss':legendIndex(target)>=0?' · Wandering legend':guardianIndex(target)>=0?' · Vault guardian':d.tier===2?' · Elite':'')+'</span></div><div class="encounter-bar"><i style="width:'+Math.max(0,100*target.hp/target.max)+'%"></i></div>'+(target.wind>0&&intent?'<div class="castbar"><i style="width:'+100*(1-clamp(target.wind/(intent.time||1),0,1))+'%"></i><span>'+esc(castName[intent.kind]||'Casting')+'</span></div>':''):'')+(statuses.length?'<small class="negative">'+statuses.map(k=>esc(k)+' '+Math.ceil(player.statuses[k].left)+'s').join(' · ')+'</small>':'')}
// Regional scene detailing deliberately uses the original game's pixel palette.
function drawRegionDetail(c,x,y,i,n){if(n<.925||n>.965)return;let px=x*32+7+Math.floor(n*100)%17,py=y*32+12+(Math.floor(n*1000)%13);if(i===0){rect(c,px-3,py,7,3,'#343a3e');rect(c,px,py-2,3,2,'#9a9a8b');rect(c,px+2,py-1,3,1,'#bfac77')}else if(i===1){rect(c,px,py-4,2,5,'#8b8e64');rect(c,px-3,py-7,7,3,'#496a3e');rect(c,px-2,py-8,5,2,'#83a56c');rect(c,px+7,py,4,2,'#617c4c')}else if(i===2){poly(c,[[px-4,py],[px-2,py-7],[px+2,py-11],[px+5,py]],'#779da6');rect(c,px+1,py-8,1,6,'#cae4e8')}else if(i===3){rect(c,px-4,py,11,2,'#453535');rect(c,px-1,py-1,5,1,'#b76d47');rect(c,px+2,py-2,2,1,'#f3aa5e')}else{rect(c,px-2,py,6,2,'#5c446d');rect(c,px,py-3,3,3,'#9f7ac3');rect(c,px+1,py-4,1,1,'#e0bdf6')}}
const equipmentFrames=new Map();
// Artwork must never stop combat, inventory, or save loading. A failed optional
// composite degrades to the original animated sprite for this session only.
let equipmentArtFault=false;
function failEquipmentArt(error){if(!equipmentArtFault)console.warn('Deephearth equipment artwork fallback:',error);equipmentArtFault=true;equipmentFrames.clear()}
function plainHero(c,x,y,cdef,dir,phase,att,cloak,scale){dwarf(c,x,y,cdef,dir,phase,att,cloak,scale)}

function heroDwarf(c,x,y,cdef,dir=2,phase=0,att=0,cloak=true,scale=1){
 if(equipmentArtFault){plainHero(c,x,y,cdef,dir,phase,att,cloak,scale);return}
 try{
 let chest=player.gear.Chest,weapon=player.gear.Weapon,helm=player.gear.Helm,cr=chest?.rarity||0,wr=weapon?.rarity||0,hr=helm?.rarity||0,ws=skinDef(player.skins?.['Weapon skin']),cs=cloak?skinDef(player.skins?.['Cloak skin']):null;
 if(!cr&&!wr&&!hr&&!ws&&!cs){plainHero(c,x,y,cdef,dir,phase,att,cloak,scale);return}
 let n=dhClassIndex[cdef.id],bank=dir===0?2:dir===2?0:1,row=(cloak?30:0)+bank*10+dhMotionFrame(phase,att),fxTick=skinAnimated(ws)||skinAnimated(cs)?Math.floor(clock*6)%4:0,key=[n,row,cr,wr,hr,ws?.id||'',cs?.id||'',fxTick].join(':');
 let frame=equipmentFrames.get(key);if(frame){equipmentFrames.delete(key);equipmentFrames.set(key,frame)}
 if(!frame){frame=imageCanvas(60,46);let k=frame.getContext('2d');if(!k)throw Error('Equipment canvas unavailable');let data=k.createImageData(60,46),a=data.data;a.set(motionPixels(n,row));let raw=(ws||cs)?new Uint8ClampedArray(a):null;
  const color=r=>{let h=RARITIES[r][1];return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]};let cc=color(cr),wc=color(wr),hc=color(hr);
  for(let yy=0;yy<46;yy++)for(let xx=0;xx<60;xx++){let i=(yy*60+xx)*4;if(a[i+3]<230)continue;let r=a[i],g=a[i+1],b=a[i+2],max=Math.max(r,g,b),min=Math.min(r,g,b),bright=(r+g+b)/3;if(bright<70)continue;let dx=Math.abs(xx-29.5),tint=null,weight=0;let metal=max-min<48&&bright>105; // only lit metal and cloth accents, not facial skin/beards
   if(wr&&dx>9&&yy>=12&&yy<=39&&metal){tint=wc;weight=.28+Math.min(wr,6)*.04}
   else if(hr&&yy<11&&dx<9&&metal){tint=hc;weight=.22+Math.min(hr,6)*.035}
   else if(cr&&yy>=25&&yy<=35&&dx<=8&&!(r>g*1.23&&g>b*1.12)){tint=cc;weight=.22+Math.min(cr,6)*.035}
   if(tint){for(let z=0;z<3;z++)a[i+z]=Math.round(a[i+z]*(1-weight)+tint[z]*weight*bright/170)}
  }if(ws||cs){let plain=null;if(cs){plain={data:motionPixels(n,row-30)}}if(cdef.id==="archer")applyArcherLayers(data,plain,n,row,ws,cs,raw,fxTick);else applyArmoryLayers(data,plain,n,row,ws,cs,raw,fxTick)}k.putImageData(data,0,0);if(equipmentFrames.size>=96)equipmentFrames.delete(equipmentFrames.keys().next().value);equipmentFrames.set(key,frame)}
 c.save();try{c.translate(Math.round(x),Math.round(y));a11Shadow(c,0,0,Math.max(6,Math.round(8*scale)));if(dir===3)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(frame,-Math.floor(60*scale/2),-Math.round(43*scale),Math.round(60*scale),Math.round(46*scale))}finally{c.restore()}
 }catch(error){failEquipmentArt(error);plainHero(c,x,y,cdef,dir,phase,att,cloak,scale)}
}
// Optional old-region expeditions preserve the complete frontier floor and loot.
// No progression or rescue-lead credit is granted for repeating shallower floors.
function revisitPanel(){
 if(current!=='home')return;let ready=Date.now()>=player.nextRevisitAt,frontier=player.frontier;
 let choices=REGIONS.map((r,i)=>{let floor=1+i*6,latest=player.floor-1;while(floor+30<=latest)floor+=30;if(floor>latest)return '';let target=Math.min(latest,floor+5);return '<div class="item"><div><strong>'+r.name+'</strong><small>Floor '+target+' · '+r.desc+'</small></div><button data-revisit="'+target+'" '+(!ready?'disabled':'')+'>Enter</button></div>'}).join('');
 openPanel('revisit',header('Discovered depths')+'<p>Revisit a previously reached region for rare materials, quests and old equipment. Your frontier floor is preserved. Defeat its guardian and use the stairs to return to the Hearth; lower-level enemies grant reduced XP. Five-minute rest between side expeditions.</p>'+(frontier?'<button id="endRevisit">Abandon side expedition and restore frontier</button>':(!ready?'<p class="muted">Resting · '+formatWait(player.nextRevisitAt-Date.now())+'</p>':'')+(choices||'<p class="muted">Descend to floor two to unlock revisits.</p>'))+'<button id="backRevisit">Saga Keeper</button>');closeButton();$('backRevisit').onclick=()=>sagaPanel(true);if(frontier)$('endRevisit').onclick=()=>{if(confirm('Abandon this side expedition? Uncollected loot is lost; your frontier is safe.'))finishRevisit()};document.querySelectorAll('[data-revisit]').forEach(b=>b.onclick=()=>startRevisit(+b.dataset.revisit))
}
function startRevisit(floor){
 if(current!=='home'||!nearService('sagaNPC')||player.frontier||Date.now()<player.nextRevisitAt||!Number.isInteger(floor)||floor<1||floor>=player.floor)return false;
 let original=dungeonState||buildDungeon(player.floor,player.seed,player.run);player.frontier={floor:player.floor,seed:player.seed,run:packDungeon(original)};player.floor=floor;player.seed=integer(1,2**30);player.run=null;dungeonState=null;scene=buildDungeon(floor,player.seed);current='dungeon';player.x=scene.start.x;player.y=scene.start.y;pet.x=player.x-18;pet.y=player.y+10;resetCombat();buff={};cast=null;hazards=[];shots=[];player.statuses={};near=null;closePanel();persist();notify('Side expedition · '+REGIONS[scene.biome].name);return true
}
function finishRevisit(){
 if(!player.frontier)return false;let f=player.frontier;player.frontier=null;player.floor=f.floor;player.seed=f.seed;player.run=f.run;dungeonState=buildDungeon(f.floor,f.seed,f.run);current='home';scene=buildHome();player.x=scene.start.x;player.y=scene.start.y;pet.x=player.x-18;pet.y=player.y+10;resetCombat();buff={};cast=null;hazards=[];shots=[];player.statuses={};near=null;player.nextRevisitAt=Date.now()+300000;closePanel();persist();notify('Frontier restored · floor '+player.floor);return true
}
