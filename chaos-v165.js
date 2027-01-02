"use strict";
// One immutable, single-use orb per forward dungeon floor. All numbers on an
// orb are rolled when it drops; never recomputed by opening menus or reloading.
const CHAOS_TIERS=[['Common','#b9b7b4',62],['Uncommon','#6cb765',24],['Rare','#6099e7',9],['Epic','#ae79ef',3.5],['Legendary','#f0a142',1.2],['Mythic','#ef5d66',.3]];
const CHAOS_DROP_RATE=.02,CHAOS_POUCH=96,CHAOS_POT_LIMIT=50;
const CHAOS_DIFFICULTIES={
 frost:{name:'Frost affinity',min:8,max:14,desc:v=>'Frost enemies deal +'+v+'% damage'},
 fire:{name:'Fire affinity',min:8,max:14,desc:v=>'Fire enemies deal +'+v+'% damage'},
 poison:{name:'Poison affinity',min:8,max:14,desc:v=>'Poison enemies deal +'+v+'% damage'},
 lightning:{name:'Lightning affinity',min:8,max:14,desc:v=>'Lightning enemies deal +'+v+'% damage'},
 nature:{name:'Nature affinity',min:8,max:14,desc:v=>'Nature enemies deal +'+v+'% damage'},
 shadow:{name:'Shadow affinity',min:8,max:14,desc:v=>'Shadow enemies deal +'+v+'% damage'},
 haste:{name:'Frenzy',min:18,max:30,desc:v=>'Enemies recover '+v+'% faster between attacks'},
 swift:{name:'Fleet-footed',min:15,max:25,desc:v=>'Enemy movement speed +'+v+'%'},
 endurance:{name:'Enduring',min:18,max:32,desc:v=>'Enemy maximum health +'+v+'%'},
 brutality:{name:'Brutal',min:12,max:22,desc:v=>'Enemy damage +'+v+'%'},
 armor:{name:'Ironbound',min:20,max:35,desc:v=>'Enemy armor and magic resistance +'+v+'%'},
 slowing:{name:'Crippling strikes',min:2,max:4,desc:v=>'Damaging melee and projectile hits slow you by 30% for '+v+'s'},
 traps:{name:'Enhanced traps',min:3,max:5,desc:v=>v+' extra explosive traps; all dungeon traps deal +15% damage'}
};
const CHAOS_REWARDS={
 rarity:{name:'Treasure of the deep',min:18,max:30,desc:v=>'Epic+ gear rarity odds ×'+(1+v/100).toFixed(2)},
 gear:{name:'Rich spoils',min:14,max:25,desc:v=>'Equipment drop chance +'+v+'% relative'},
 hidden:{name:'Hidden paths',min:12,max:22,desc:v=>'Hidden entrance chances +'+v+'% relative'},
 gold:{name:'Gilded depths',min:16,max:30,desc:v=>'Dropped currency +'+v+'%'},
 xp:{name:'Ancient wisdom',min:12,max:22,desc:v=>'Experience from kills +'+v+'%'},
 mats:{name:'Abundant reagents',min:15,max:28,desc:v=>'Dungeon ingredient drop chance +'+v+'% relative'},
 recipes:{name:'Lost patterns',min:15,max:30,desc:v=>'Equipment recipe drop chance +'+v+'% relative'},
 grades:{name:'Purified reagents',min:12,max:24,desc:v=>'Rare ingredient grade odds +'+v+'% relative'}
};
const CHAOS_ELEMENTS=['frost','fire','poison','lightning','nature','shadow'];
function chaosTierRoll(random=Math.random){let d=random()*100;for(let i=0;i<CHAOS_TIERS.length;i++){d-=CHAOS_TIERS[i][2];if(d<0)return i}return 5}
function chaosRollAffixes(table,count,random,limitElements=false){
 let keys=Object.keys(table),out=[];
 while(out.length<count&&keys.length){let i=Math.min(keys.length-1,Math.floor(random()*keys.length)),key=keys.splice(i,1)[0],d=table[key];out.push({key,value:d.min+Math.min(d.max-d.min,Math.floor(random()*(d.max-d.min+1)))});
  if(limitElements&&out.filter(v=>CHAOS_ELEMENTS.includes(v.key)).length>=2)keys=keys.filter(k=>!CHAOS_ELEMENTS.includes(k));
 }return out
}
function makeChaosOrb(random=Math.random,tier=chaosTierRoll(random)){
 return {id:uid(),tier,difficulties:chaosRollAffixes(CHAOS_DIFFICULTIES,tier+1,random,true),rewards:chaosRollAffixes(CHAOS_REWARDS,tier+1,random)};
}
function validChaosOrb(o){
 let valid=(a,table)=>Array.isArray(a)&&a.length===o.tier+1&&new Set(a.map(q=>q?.key)).size===a.length&&a.every(q=>q&&Object.hasOwn(table,q.key)&&Number.isInteger(q.value)&&q.value>=table[q.key].min&&q.value<=table[q.key].max);
 return !!o&&typeof o.id==='string'&&o.id.length>0&&o.id.length<150&&Number.isInteger(o.tier)&&o.tier>=0&&o.tier<6&&valid(o.difficulties,CHAOS_DIFFICULTIES)&&valid(o.rewards,CHAOS_REWARDS)&&o.difficulties.filter(q=>CHAOS_ELEMENTS.includes(q.key)).length<=2
}
function validChaosLoot(l){return l?.type==='chaosOrb'&&validChaosOrb(l.orb)}
function normChaosHero(p){p.chaosOrbs||=[];p.chaosDryPots=Math.max(0,Math.min(CHAOS_POT_LIMIT-1,Math.floor(Number(p.chaosDryPots)||0)));p.cosmeticDryBosses=Math.max(0,Math.min(19,Math.floor(Number(p.cosmeticDryBosses)||0)));return p}
function validChaosSave(s){
 let ids=new Set(),add=o=>validChaosOrb(o)&&!ids.has(o.id)&&(ids.add(o.id),true);
 for(let row of s.home.stockBank||[])if(row.orb&&(!validChaosBankRow(row)||!add(row.orb)))return false;
 for(let p of Object.values(s.chars||{})){
  if(p.chaosDryPots!=null&&(!Number.isInteger(p.chaosDryPots)||p.chaosDryPots<0||p.chaosDryPots>=CHAOS_POT_LIMIT))return false;
  if(p.cosmeticDryBosses!=null&&(!Number.isInteger(p.cosmeticDryBosses)||p.cosmeticDryBosses<0||p.cosmeticDryBosses>19))return false;
  if(p.chaosOrbs!=null&&(!Array.isArray(p.chaosOrbs)||p.chaosOrbs.length>CHAOS_POUCH||!p.chaosOrbs.every(add)))return false;
  for(let r of [p.run,p.frontier?.run].filter(Boolean)){
   if(r.chaos!=null&&!add(r.chaos))return false;
   if(r.chaosDeaths!=null&&(!r.chaos||!Number.isInteger(r.chaosDeaths)||r.chaosDeaths<0||r.chaosDeaths>=3))return false;
   if(r.enemies.some(e=>e.chaosBase!=null&&(!r.chaos||!validChaosBase(e.chaosBase))))return false;
   for(let l of [...r.loot,...r.props.flatMap(q=>q.side?.loot||[])])if(l.type==='chaosOrb'&&!add(l.orb))return false;
   if(r.props.some(q=>q.chaosTrap===true&&(!r.chaos||q.type!=='guildTrap'||!r.chaos.difficulties.some(d=>d.key==='traps'))))return false;
  }
 }return true;
}
function chaosDifficulty(key,s=scene){return s?.chaos?.difficulties?.find(d=>d.key===key)?.value||0}
function chaosReward(key,s=scene){return s?.chaos?.rewards?.find(d=>d.key===key)?.value||0}
function chaosFactor(key,s=scene){return 1+chaosReward(key,s)/100}
function chaosHiddenRate(s,base){return Math.min(1,base*chaosFactor('hidden',s))}
function chaosEnemyMove(s=scene){return 1+chaosDifficulty('swift',s)/100}
function chaosEnemyRecovery(s=scene){return 1+chaosDifficulty('haste',s)/100}
function chaosTrapFactor(s=scene){return chaosDifficulty('traps',s)?1.15:1}
function applyChaosFloor(s,packed){
 if(!s.chaos||packed)return;
 const hp=1+chaosDifficulty('endurance',s)/100,attack=1+chaosDifficulty('brutality',s)/100,armor=1+chaosDifficulty('armor',s)/100,elems=s.chaos.difficulties.filter(q=>CHAOS_ELEMENTS.includes(q.key));
 for(let e of s.enemies){if(e.wardStone||e.dead)continue;e.chaosBase={max:e.max,damage:e.damage,armor:e.armor,magicResist:e.magicResist,element:e.element};let ratio=e.hp/e.max;e.max=Math.round(e.max*hp);e.hp=Math.max(1,Math.round(e.max*ratio));e.damage*=attack;e.armor*=armor;e.magicResist*=armor;
  if(elems.length){let q=elems[Math.floor(hash(Math.floor(e.originX),Math.floor(e.originY),s.seed^0x81f44adb)*elems.length)];e.element=q.key;e.damage*=1+q.value/100}
 }
 let count=chaosDifficulty('traps',s);if(count){let random=rng(s.seed^0x4a541fef),usedRooms=new Set(),reachable=dungeonReachable(s),boss=guardianRoom(s),rooms=s.rooms.filter((r,i)=>i!==0&&r!==boss&&i!==15);
  for(let i=0;i<count;i++){let options=[];for(let [ri,r] of rooms.entries()){if(usedRooms.has(ri))continue;for(let y=r.y+2;y<r.y+r.h-2;y++)for(let x=r.x+2;x<r.x+r.w-2;x++){let p={x:x*32+16,y:y*32+16};if(!reachable.has(y*s.W+x)||dist(p,s.start)<140||s.props.some(q=>!q.used&&dist(p,q)<64)||s.enemies.some(e=>!e.dead&&dist(p,e)<38))continue;options.push({p,ri})}}
   if(!options.length)break;let {p,ri}=options[Math.floor(random()*options.length)];usedRooms.add(ri);s.props.push({...p,id:'chaos-trap-'+i,type:'guildTrap',trap:Math.floor(random()*3),hard:false,chaosTrap:true});
  }
 }
}
function chaosSlowingHit(dealt,kind,origin){
 let n=chaosDifficulty('slowing',origin);if(!n||!(dealt>0)||scene!==origin||!['melee','projectile'].includes(kind)||player.hp<=0)return;
 let a=player.statuses.chill;player.statuses.chill={left:Math.max(a?.left||0,n),tick:1,power:0};
}
function maybeDropChaosOrb(p,random=Math.random){
 if(!p||p.type!=='breakablePot'||!p.used)return false;
 normChaosHero(player);let natural=random()<CHAOS_DROP_RATE;
 if(!natural&&player.chaosDryPots<CHAOS_POT_LIMIT-1){player.chaosDryPots++;return false}
 let orb=natural?makeChaosOrb(random):makeChaosOrb(random,0);player.chaosDryPots=0;
 drop(p.x,p.y,'chaosOrb',{orb,wait:.8});log(chaosOrbTitle(orb)+' dropped',CHAOS_TIERS[orb.tier][1]);notify(chaosOrbTitle(orb)+' found!',3);return true
}
function takeChaosOrb(l){
 if(!validChaosLoot(l))return false;
 normChaosHero(player);if(player.chaosOrbs.length>=CHAOS_POUCH){if(clock-(l.warn||0)>3){log('Material satchel full (96 orbs) — orb left on ground');l.warn=clock}return false}
 if(player.chaosOrbs.some(o=>o.id===l.orb.id))return true;
 player.chaosOrbs.push(l.orb);log(CHAOS_TIERS[l.orb.tier][0]+' Chaos Orb collected',CHAOS_TIERS[l.orb.tier][1]);return true
}
function chaosOrbTitle(o){return CHAOS_TIERS[o.tier][0]+' Chaos Orb'}
function drawChaosOrb(c,l){let x=l.x,y=l.y,col=CHAOS_TIERS[l.orb.tier][1];shadow(c,x,y,9);glow(c,x,y-8,21,col+'50');poly(c,[[x,y-18],[x+8,y-14],[x+10,y-6],[x+5,y],[x-5,y],[x-10,y-6],[x-8,y-14]],'#1b1825');poly(c,[[x,y-16],[x+6,y-13],[x+8,y-7],[x+4,y-2],[x-4,y-2],[x-8,y-7],[x-6,y-13]],col);poly(c,[[x,y-14],[x+3,y-9],[x,y-4],[x-3,y-9]],'#333045');rect(c,x-1,y-13,2,4,'#f0e8dc');rect(c,x-5,y-11,2,2,'#ffedd2')}
function chaosStairsReady(){
 return !!player&&current==='dungeon'&&!scene?.secretKind&&!scene?.arena&&!player.frontier&&scene.bossDead&&scene.props.some(p=>p.type==='stairs'&&!p.used&&dist(player,p)<65)
}
let chosenChaosId=null;
function chaosCard(o){let col=CHAOS_TIERS[o.tier][1];return '<div class="chaos-card" style="--orb:'+col+'"><b style="color:'+col+'">'+esc(chaosOrbTitle(o))+'</b><div class="chaos-columns"><div><strong>Difficulty</strong>'+o.difficulties.map(q=>'<small>'+esc(CHAOS_DIFFICULTIES[q.key].desc(q.value))+'</small>').join('')+'</div><div><strong>Rewards</strong>'+o.rewards.map(q=>'<small>'+esc(CHAOS_REWARDS[q.key].desc(q.value))+'</small>').join('')+'</div></div></div>'}
function chaosPanel(preparing=false,selected=null){
 normChaosHero(player);preparing=!!preparing&&chaosStairsReady();let active=scene?.chaos||(!combatLocation()&&dungeonState?.chaos);
 let items=player.chaosOrbs.slice().sort((a,b)=>b.tier-a.tier),pick=items.find(o=>o.id===selected);
 let html=header(preparing?'Prepare floor '+(player.floor+1):'Chaos Orbs')+'<p class="muted">'+(preparing?'Choose one orb to consume on the next floor, or descend normally. Modifiers last for the entire floor.':'Orbs are found only in breakable pots. Apply one at the stairs after defeating a boss.')+'</p>';
 if(preparing)html+=balanceDepthHtml();
 if(active){let floor=scene?.chaos?scene:dungeonState;html+='<h3>Current floor modifiers</h3>'+chaosCard(active)+'<p class="muted">Deaths on this Chaos floor: '+(floor.chaosDeaths||0)+' / 3. At three deaths the floor returns to normal.</p>'}
 html+='<div class="inv-summary"><span>'+items.length+' / '+CHAOS_POUCH+' orbs</span><span>Cosmetic odds never modified</span></div>';
 if(pick){let partner=items.find(o=>o.id!==pick.id&&o.tier===pick.tier);html+=chaosCard(pick)+(!preparing&&pick.tier<5&&partner?'<button id="chaosEvolve">Evolve with another '+CHAOS_TIERS[pick.tier][0]+' orb</button>':'')+(preparing?'<button id="chaosCommit" class="primary">Consume orb & descend</button>':'')+'<button id="chaosAll">Back to all orbs</button>'}
 else if(items.length){html+='<div class="chaos-grid">'+items.map(o=>'<button class="chaos-tile" data-chaos-id="'+esc(o.id)+'" style="--orb:'+CHAOS_TIERS[o.tier][1]+'"><canvas width="32" height="32"></canvas><b>'+CHAOS_TIERS[o.tier][0]+'</b><small>'+o.difficulties.length+' / '+o.rewards.length+'</small></button>').join('')+'</div><p class="muted">Select an orb to inspect all its modifiers.</p>'}
 else html+='<p>No Chaos Orbs collected yet.</p>';
 if(preparing)html+='<button id="chaosNormal">Descend without an orb</button>';
 else html+='<button id="chaosInventory">Return to materials</button>';
 openPanel('chaos',html);closeButton();
 document.querySelectorAll('[data-chaos-id]').forEach(b=>{let o=items.find(q=>q.id===b.dataset.chaosId);if(!o)return;let c=b.querySelector('canvas')?.getContext('2d');if(c)drawChaosOrb(c,{x:16,y:24,orb:o});b.onclick=()=>chaosPanel(preparing,o.id)});
 if($('chaosEvolve'))$('chaosEvolve').onclick=()=>chaosEvolutionPanel(pick.id);
 if($('chaosAll'))$('chaosAll').onclick=()=>chaosPanel(preparing);
 if($('chaosCommit'))$('chaosCommit').onclick=()=>{if(chaosStairsReady()&&player.chaosOrbs.some(o=>o.id===pick.id)){closePanel();descend(pick.id)}};
 if($('chaosNormal'))$('chaosNormal').onclick=()=>{if(chaosStairsReady()){closePanel();descend()}};
 if($('chaosInventory'))$('chaosInventory').onclick=()=>materialsPanel();
}
function prepareDescent(){if(player.frontier){descend();return}if(!chaosStairsReady())return;if(player.chaosOrbs?.length||balanceDepthAdvice().warn){chaosPanel(true);return}descend()}
// Only dungeon ingredient rolls use this table. Fishing, crafting, vendor
// inventories and cosmetic rarity are never affected by Chaos Orbs.
function rollChaosMatGrade(boost=0,random=Math.random){
 let bonus=chaosReward('grades')/100;if(!bonus)return rollMatGrade(boost,random);
 let w=MATERIAL_GRADES.map((m,i)=>m[2]*(i>=2?1+Math.min(12,Math.max(0,boost))*(i*.32):1));
 for(let i=2;i<w.length;i++){let add=w[i]*bonus;w[i]+=add;w[0]-=add}
 // Preserve positive weights even at the largest existing material boost.
 if(w[0]<0)w[0]=0;
 let v=random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){v-=w[i];if(v<=0)return i}return 7
}

// Preserve already-earned loot, slain enemies, opened secrets and map progress.
// Save exact normal attributes before applying any difficulty bonuses.
function validChaosBase(b){return !!b&&Number.isFinite(b.max)&&b.max>0&&['damage','armor','magicResist'].every(k=>Number.isFinite(b[k])&&b[k]>=0)&&ENEMY_ELEMENTS.includes(b.element)}
function legacyChaosBase(e,s){
 let d=ENEMIES[e.type],st=enemyStats(d,e.level||s.floor),rr=enemyRarity(e);
 let element=e.id.startsWith('wandering-legend-')?LEGENDS[e.type-LEGEND_FIRST]?.element:ENEMY_ELEMENTS[Math.floor(hash(Math.floor(e.originX||e.x),Math.floor(e.originY||e.y),s.seed^0x5f37c221)*ENEMY_ELEMENTS.length)];
 return {max:Math.round(st.hp*rr[2]),damage:st.damage*rr[3],armor:st.armor,magicResist:st.magicResist,element:element||e.element};
}
function recordChaosDeath(s){
 if(!s?.chaos||s.home||s.secretKind)return '';
 s.chaosDeaths=(s.chaosDeaths||0)+1;
 if(s.chaosDeaths<3)return 'Chaos floor defeat '+s.chaosDeaths+' of 3. On the third defeat, its modifiers will be removed.';
 for(let e of s.enemies){if(e.wardStone)continue;let b=validChaosBase(e.chaosBase)?e.chaosBase:legacyChaosBase(e,s);Object.assign(e,b);e.hp=e.dead?0:e.max;delete e.chaosBase}
 s.props=s.props.filter(p=>!p.chaosTrap);s.chaos=null;delete s.chaosDeaths;
 log('Chaos dispelled — floor returned to normal');
 return 'Chaos dispelled after three defeats. Enemy stats, traps and future rewards are back to this floor’s original difficulty (including any Adaptive Depths bonuses). Your earned loot and discoveries remain; the consumed orb is not returned.';
}
// Chaos orbs are unique, non-stackable crafting materials. Retain the legacy
// per-character array to migrate v1.47 saves without rewriting their identities.
const chaosStockKey=o=>'chaos:'+o.id;
function validChaosBankRow(row){return !!row&&row.count===1&&validChaosOrb(row.orb)&&row.key===chaosStockKey(row.orb)}
function chaosMaterialRows(){return (player.chaosOrbs||[]).map(o=>({key:chaosStockKey(o),id:'chaosOrb',count:1,grade:o.tier,name:chaosOrbTitle(o),color:CHAOS_TIERS[o.tier][1],source:'Dungeon pots',orb:o}))}
function chaosStockRows(){return (player.chaosOrbs||[]).map(o=>({key:chaosStockKey(o),count:1,orb:o}))}
function chaosStockFind(key){return chaosStockRows().find(o=>o.key===key)}
function chaosScrapValue(o){return 2**(o.tier+1)}
function removeChaosMaterial(id,scrap=false){
 let i=player.chaosOrbs.findIndex(o=>o.id===id);if(i<0)return false;let o=player.chaosOrbs[i],n=chaosScrapValue(o);
 if(scrap&&!Number.isSafeInteger(save.home.materials+n))return false;
 player.chaosOrbs.splice(i,1);if(scrap)save.home.materials+=n;log(scrap?'Salvaged '+chaosOrbTitle(o)+' · +'+n+' scrap':'Destroyed '+chaosOrbTitle(o),CHAOS_TIERS[o.tier][1]);persist();return true
}
function chaosMaterialInspect(o,d){
 d.innerHTML=chaosCard(o)+'<p class="muted">Single-use material · found in breakable pots</p><div class="columns"><button id="orbScrap">Salvage · +'+chaosScrapValue(o)+' scrap</button><button id="orbDestroy">Destroy</button></div>'+(bankNear()?'<button id="orbDeposit">Deposit in shared bank</button>':'')+(o.tier<5&&player.chaosOrbs.some(q=>q.id!==o.id&&q.tier===o.tier)?'<button id="orbEvolve">Evolve orb</button>':'')+'<button id="matClose">Close</button>';
 $('matClose').onclick=()=>{d.hidden=true};if($('orbEvolve'))$('orbEvolve').onclick=()=>chaosEvolutionPanel(o.id);
 for(let [id,scrap] of [['orbScrap',true],['orbDestroy',false]])$(id).onclick=()=>{if(!confirm((scrap?'Salvage':'Permanently destroy')+' this '+chaosOrbTitle(o)+'?'))return;if(removeChaosMaterial(o.id,scrap))materialsPanel()};
 if($('orbDeposit'))$('orbDeposit').onclick=()=>{if(vaultQuick('stock',{side:'pack',key:chaosStockKey(o)}))materialsPanel();else notify('No space in the bank')};
}
function moveChaosStock(from,to,a,quantity){
 if(!validChaosBankRow(a)||quantity!=null&&Number(quantity)!==1||!bankNear())return false;
 let store=vaultItems('stock'),pack=player.chaosOrbs;
 if(from.side==='vault'&&to.side==='pack'){
  if(pack.length>=CHAOS_POUCH||pack.some(o=>o.id===a.orb.id))return false;
  store.splice(store.indexOf(a),1);pack.push(a.orb);
 }else if(to.side==='vault'){
  if(!goodCell(to.key,SHARED_SUPPLY_SIZE))return false;let b=vaultGet('stock','vault',to.key);
  if(from.side==='vault'){let old=a.cell;a.cell=+to.key;if(b)b.cell=old}
  else{if(b)return false;let i=pack.findIndex(o=>o.id===a.orb.id);if(i<0)return false;store.push({cell:+to.key,key:a.key,count:1,orb:pack.splice(i,1)[0]})}
 }else return false;
 persist();return true
}
