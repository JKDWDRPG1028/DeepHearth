"use strict";
// Permanent character distinctions. Legacy records are informational; no direct stat inflation.
function legacyOf(p){
 if(!p)return {guildClues:0,loomClues:0,petClues:0};
 return p.legacy??={clears:0,guardians:0,minis:0,deathless:0,chaos:[0,0,0,0,0,0],cleanChaos:[0,0,0,0,0,0],seals:0,guildClues:0,loomClues:0,petClues:0,loomSeen:p.trialLearned?.length||0,petSeen:0,shardClues:0,relicClues:0,shardSeen:p.guild?.shards||0,relicSeen:p.guild?.step||0,arenaWins:0,oathChoices:0,title:null,reserve:[],displays:[],nextDepth:0,nextPower:null};
}
function validLegacySave(s){
 const n=x=>Number.isSafeInteger(x)&&x>=0, counters=['clears','guardians','minis','deathless','seals','guildClues','loomClues','petClues','loomSeen','petSeen','shardClues','relicClues','shardSeen','relicSeen','arenaWins','oathChoices','nextDepth'];
 if(s.home.whispEssence!=null&&!n(s.home.whispEssence))return false;
 for(let p of Object.values(s.chars)){let l=p.legacy;if(!l)continue;
  if(!counters.every(k=>n(l[k]))||!['chaos','cleanChaos'].every(k=>Array.isArray(l[k])&&l[k].length===6&&l[k].every(n))||!Array.isArray(l.reserve)||l.reserve.length>2000||!l.reserve.every(validSkinItem)||!Array.isArray(l.displays)||l.displays.length>3||!l.displays.every(d=>d&&typeof d.name==='string'&&d.name.length<200&&Number.isInteger(d.rarity)&&d.rarity>=0&&d.rarity<14&&typeof d.id==='string')||l.title!=null&&typeof l.title!=='string')return false;
  if(l.threat&&(!Number.isInteger(l.threat.rank)||l.threat.rank<1||l.threat.rank>5||!n(l.threat.easy)||l.threat.easy>2||!n(l.threat.lastDepth)))return false;
  if(l.nextPower&&(!['power','offense','durability','utility'].every(k=>Number.isFinite(l.nextPower[k])&&l.nextPower[k]>=0)||l.nextPower.power>1000))return false;
  for(let r of [p.run,p.frontier?.run].filter(Boolean)){let a=r.legacyRun;if(a?.threatMetrics&&(!['seconds','damage'].every(k=>Number.isFinite(a.threatMetrics[k])&&a.threatMetrics[k]>=0&&a.threatMetrics[k]<=1e7)))return false;if(a!=null&&(!n(a.deaths)||typeof a.verified!=='boolean'||a.peak!=null&&(!['power','offense','durability','utility'].every(k=>Number.isFinite(a.peak[k])&&a.peak[k]>=0)||a.peak.power>1000)))return false}
 }
 return true
}
function legacyInitRun(s,packed){s.legacyRun=packed?.legacyRun?{...packed.legacyRun}: {verified:!packed,deaths:0,peak:null,...(!packed?{threatMetrics:{seconds:0,damage:0}}:{})};}
function legacyFrontier(s=scene){return !!player&&current==='dungeon'&&!player.frontier&&s&&!s.home&&!s.secretKind&&!s.lake&&!s.arena&&s.floor===player.maxFloor}
const legacySamples=new WeakMap();
function legacyCombat(){
 if(!legacyFrontier()||!scene.legacyRun)return;
 let sig=player.level+':'+(player.rootNodes?.length||0)+':'+Object.values(player.gear).map(it=>it.id+':'+it.level+':'+(it.condition??100)).join('|');
 let last=legacySamples.get(scene);if(last?.sig===sig&&clock-last.at<1)return;
 legacySamples.set(scene,{sig,at:clock});let a=adaptivePower(player,cl,scene.floor+1);
 if(!scene.legacyRun.peak||a.power>scene.legacyRun.peak.power)scene.legacyRun.peak=a;
}
function legacyStamp(it,source='Previously owned'){
 if(!it||isCosmetic(it)||it.history)return;
 const known=source!=='Previously owned';
 it.history={origin:it.reforgedFrom??it.level,source:String(source),floor:known?(scene?.floor||player?.maxFloor||0):0,level:known?(player?.level||0):0,when:known?Date.now():0,kills:0,reforges:0,spent:0};
}
function legacyKill(e){
 if(!player||e.adaptiveSummon||e.wardStone)return;
 for(let it of Object.values(player.gear)){legacyStamp(it);it.history.kills++}
 if(!legacyFrontier())return;
 legacyCombat();let m=threatMetrics();if(m)m.seconds=Math.min(1e7,m.seconds+.15);let l=legacyOf(player);if(e.talentMini)l.minis++;if(e.id==='boss'){l.guardians++;l.seals+=scene.chaos?2+scene.chaos.tier:1;}
}
function legacyClearFloor(s){
 if(!legacyFrontier(s)||!s.bossDead)return;
 let l=legacyOf(player),run=s.legacyRun||{},live=s.enemies.filter(e=>!e.wardStone&&!e.adaptiveSummon),cleared=live.filter(e=>e.dead).length,mastery=run.verified&&run.deaths===0&&live.filter(e=>e.talentMini).every(e=>e.dead)&&cleared>=Math.ceil(live.length*.8);
 threatClear(s,l,run,live,cleared);
 l.clears++;if(mastery)l.deathless++;if(s.chaos){l.chaos[s.chaos.tier]++;if(mastery&&!s.chaosDeaths)l.cleanChaos[s.chaos.tier]++}
 l.nextDepth=s.floor+1;l.nextPower=run.peak||adaptivePower(player,cl,s.floor+1);
 if(!player.guild.discovered&&!player.guild.joined){l.guildClues=Math.min(25,l.guildClues+1);if(l.guildClues===15||l.guildClues===25)log(l.guildClues===25?'Guild lead complete — search the next floor':'Guild clues are forming a lead','#e8c797')}
 let trials=player.trialLearned?.length||0;l.loomClues=trials>l.loomSeen?0:Math.min(25,l.loomClues+1);l.loomSeen=trials;
 let pets=ownedPetCount();l.petClues=pets>l.petSeen?0:Math.min(60,l.petClues+1);l.petSeen=pets;
 if(player.guild.joined&&player.guild.kind==='mage'){let n=player.guild.shards;l.shardClues=n>l.shardSeen?0:Math.min(10,l.shardClues+1);l.shardSeen=n}if(player.guild.joined&&player.guild.kind==='eldr'){let n=player.guild.step;l.relicClues=n>l.relicSeen||player.guild.count?0:Math.min(15,l.relicClues+1);l.relicSeen=n}
}
function legacyReserveSkin(it){let a=legacyOf(player).reserve;if(a.length>=2000)return false;if(!a.some(q=>q.id===it.id))a.push(it);return true}
function legacyCosmeticAcquired(it){player.stats.cosmetics=(player.stats.cosmetics||0)+1;if(it.classId===player.classId)player.cosmeticDryBosses=0}
function legacySecureGround(s){for(let q of [...s.loot])if(q.type==='cosmetic'&&legacyReserveSkin(q.item)){s.loot=s.loot.filter(x=>x!==q);legacyCosmeticAcquired(q.item);log('Uncollected appearance sent to Legacy reserve',RARITIES[q.item.rarity][1])}}
function legacyHistoryHtml(it){if(isCosmetic(it))return '';let h=it.history;if(!h)return '<small class="muted">Previously acquired · no discovery record</small>';
 return '<div class="legacy-history"><b>Equipment history</b><small>Originally Lv '+h.origin+' · '+esc(h.source)+(h.floor?' · floor '+h.floor:'')+'</small>'+(h.when?'<small>Acquired at character Lv '+h.level+' · '+new Date(h.when).toLocaleDateString()+'</small>':'')+'<small>'+h.kills+' foes defeated while equipped · '+h.reforges+' reforges</small><small>Currency invested since v1.62: '+coin(h.spent)+'</small></div>'}
function legacyAchievements(p){
 let l=legacyOf(p),done=Object.values(p.quests||{}).filter(q=>q.state==='done').length,roots=p.rootNodes?.length||0,paths=ROOT_TREES[p.classId]?.nodes||[],crown=paths.filter(n=>n.capstone&&p.rootNodes?.includes(n.id)).length;
 let quests=(names)=>NEW_OATHS.filter(q=>names.includes(q.name)&&p.quests?.[q.id]?.state==='done').length>0;
 return [
 ['depth10','Depthsworn','Reach frontier floor 11',p.maxFloor>=11,'shield','#b5a17a'],
 ['depth30','Warden of the Deep','Reach frontier floor 31',p.maxFloor>=31,'statue','#baa58d'],
 ['depth60','Lord of the Hollow','Reach frontier floor 61',p.maxFloor>=61,'statue','#8cb5cb'],
 ['depth100','Deephearth Eternal','Reach frontier floor 101',p.maxFloor>=101,'statue','#edbc76'],
 ['guard','Crownslayer','Defeat 25 frontier guardians since v1.62',l.guardians>=25,'shield','#c59c68'],
 ['mini','Bane of the Undead','Defeat 40 frontier minibosses',l.minis>=40,'rack','#bca8c9'],
 ['deathless','Ironbound','Master 10 frontier floors without death (80% foes and both minibosses)',l.deathless>=10,'shield','#9cc3b9'],
 ['chaos','Discord Walker','Clear 5 Rare-or-higher Chaos floors',l.chaos.slice(2).reduce((a,b)=>a+b,0)>=5,'brazier','#8d99ed'],
 ['chaos4','Unbroken in Chaos','Master a Legendary or Mythic Chaos floor without dying',l.cleanChaos[4]+l.cleanChaos[5]>=1,'brazier','#ed9b55'],
 ['chaos5','Breaker of Fate','Master a Mythic Chaos floor without dying',l.cleanChaos[5]>=1,'brazier','#e68296'],
 ['guild','Guildsworn','Complete guild initiation',!!p.guild?.joined,'banner',GUILD_DATA[guildFor(p.classId)]?.color||'#c0a477'],
 ['guildmaster','Guild Paragon','Earn 2,500 guild reputation and complete 4 commissions',!!p.guild?.joined&&p.guild.rep>=2500&&Object.values(p.guild.commissions||{}).filter(r=>r.state==='done').length>=4,'banner','#e3c28b'],
 ['root','Rootbound','Earn a Worldroot crown',crown>=1,'statue','#99bd8b'],
 ['root60','Worldroot Adept','Allocate 60 talents',roots>=60,'statue','#8cd4c3'],
 ['root360','Worldroot Incarnate','Allocate every Worldroot talent',roots>=360,'statue','#e3c28b'],
 ['oath','Oathkeeper','Complete 15 Oaths',done>=15,'rack','#c5a87d'],
 ['echoes','A Thousand Echoes','Complete the Thousand Echoes Oath',quests(['A Thousand Echoes']),'shield','#b4afaa'],
 ['descent','Endless Descendant','Complete Endless Descent',quests(['The Endless Descent']),'statue','#c9b18a'],
 ['fish','Keeper of Rune-water','Land 100 catches',p.stats.fish>=100,'shield','#7fbdd0'],
 ['arena','Iron Ring Champion','Win a daily arena challenge',l.arenaWins>=1,'rack','#e6a071'],
 ...Object.entries(PROF_NAMES).map(([k,name])=>['prof-'+k,'Master '+name,'Reach 300 '+name+' (shared Hearth mastery)',(save.home.skills?.[k]||1)>=300,'banner','#c8af82'])
 ];
}
function legacyTitle(p){let id=legacyOf(p).title;return id?legacyAchievements(p).find(a=>a[0]===id&&a[3])?.[1]||'':''}
function legacyRank(p){return 1+Math.floor(legacyAchievements(p).filter(a=>a[3]).length/3)}
function legacyEntitled(d,p=player){if(!d||d.classId!==p.classId)return false;if(d.treeReward){let b=+d.id.split(':')[2];return ROOT_TREES[p.classId].nodes.some(n=>n.capstone&&n.b===b&&p.rootNodes.includes(n.id))&&p.rootRewards.includes(b)}
 return !!(d.guildSkin&&(d.id.startsWith('guild:thief:')?p.guild.pocketReward:d.id.startsWith('guild:hunter:')?p.guild.huntReward:d.id.startsWith('guild:eldr:')?p.guild.eldrReward:false))}
function legacyOwns(d){return allOwnedSkins().some(it=>it.skinId===d.id)||Object.values(save.chars).some(p=>legacyOf(p).reserve.some(it=>it.skinId===d.id))}
function reclaimEarnedSkin(id){let d=SKIN_BY_ID.get(id),cost=d?.value*2;if(!isHub()||!legacyEntitled(d)||legacyOwns(d)||player.cosmeticBag.length>=COSMETIC_PACK_SIZE||player.gold<cost)return false;player.gold-=cost;player.cosmeticBag.push(makeCosmetic(d));persist();return true}
const LEGACY_FORGE=[[4,12,12,0],[6,25,25,0],[8,42,45,2],[11,55,70,3],[12,70,85,4],[13,90,100,5]];
function legacyForgeReady(r){let l=legacyOf(player);return isHub()&&l.seals>=r[1]&&player.maxFloor>=r[2]&&player.bag.length<PACK_SIZE&&(!r[3]||l.cleanChaos.slice(r[3]).some(Boolean))}
function legacyForge(rarity,slot){let r=LEGACY_FORGE.find(q=>q[0]===rarity);if(!r||!slots(cl).includes(slot)||!legacyForgeReady(r))return false;let l=legacyOf(player);l.seals-=r[1];let it=makeItem(Math.min(player.level,player.maxFloor),rarity,slot,cl);legacyStamp(it,'Legacy forge');player.bag.push(it);persist();return true}
function legacyOathChoice(slot){let l=legacyOf(player);if(!isHub()||!l.oathChoices||!slots(cl).includes(slot)||player.bag.length>=PACK_SIZE)return false;l.oathChoices--;let it=makeItem(player.level,4,slot,cl);legacyStamp(it,'Oath reward');player.bag.push(it);persist();return true}
function legacyWhisp(id){let l=legacyOf(player);if(!isHub()||!WHISP_BY_ID.has(id)||(save.home.whispEssence||0)<5||save.home.whisps.includes(id)||!l.chaos.slice(2).some(Boolean))return false;save.home.whispEssence-=5;save.home.whisps.push(id);persist();return true}
function legacyPanel(){
 let p=player,l=legacyOf(p),a=legacyAchievements(p),unlocked=a.filter(q=>q[3]),hub=isHub(),choices=slots(cl).map(k=>'<option>'+esc(k)+'</option>').join(''),reclaims=COSMETICS.filter(d=>legacyEntitled(d)&&!legacyOwns(d)),miss=WHISPS.filter(w=>!save.home.whisps.includes(w.id));
 let stat=(n,v)=>'<div><strong>'+esc(v)+'</strong><small>'+esc(n)+'</small></div>';
 openPanel('legacy',header('Character Legacy')+'<div class="profession-banner"><b>'+esc(legacyTitle(p)||cl.name)+' · Legacy rank '+legacyRank(p)+'</b><small>'+unlocked.length+' / '+a.length+' distinctions · personal records since v1.62</small></div><div class="legacy-stats">'+stat('Deepest floor',p.maxFloor)+stat('Lifetime foes',p.stats.kills||0)+stat('Frontier guardians',l.guardians)+stat('Undead minibosses',l.minis)+stat('Mastered deathless floors',l.deathless)+stat('Worldroot talents',p.rootNodes.length+'/360')+stat('Chaos clears',l.chaos.reduce((x,y)=>x+y,0))+stat('Guardian seals',l.seals)+'</div><h3>Earned distinctions</h3><button id="legacyNoTitle">Hide title</button>'+a.map(q=>'<div class="item"><div><b style="color:'+ (q[3]?q[5]:'#9d9a90')+'">'+esc(q[1])+'</b><small>'+esc(q[2])+'</small></div>'+(q[3]?'<button data-legacy-title="'+q[0]+'">'+(l.title===q[0]?'Displayed':'Equip title')+'</button>':'<small>Locked</small>')+'</div>').join('')+'<h3>Progress toward discoveries</h3><p>Guild lead: '+l.guildClues+'/25 · Loom lead: '+l.loomClues+'/25 · Pet sanctuary lead: '+l.petClues+'/60. Random discoveries remain unchanged. Leads reveal an entrance, not its reward.</p><h3>Guardian seals &amp; reward choices</h3><p>Earn seals from frontier guardians; Chaos guardians award more. Mastery at the specified Chaos rarity and depth is required for the highest tiers. Choose the slot; the stats still roll randomly.</p><select id="legacySlot">'+choices+'</select>'+LEGACY_FORGE.map(r=>'<div class="item"><div><b style="color:'+RARITIES[r[0]][1]+'">'+RARITIES[r[0]][0]+'</b><small>'+r[1]+' seals · floor '+r[2]+(r[3]?' · deathless mastery '+CHAOS_TIERS[r[3]][0]+'+':'')+'</small></div><button data-legacy-forge="'+r[0]+'" '+(!legacyForgeReady(r)?'disabled':'')+'>Forge</button></div>').join('')+'<button id="legacyOath" '+(!hub||!l.oathChoices||p.bag.length>=PACK_SIZE?'disabled':'')+'>Claim chosen Epic Oath reward ('+l.oathChoices+')</button><h3>Appearance reserve</h3><p>Full-pouch and uncollected appearances are secured here when you descend. Collect from the reserve at the Hearth.</p>'+l.reserve.map(it=>'<div class="item"><b style="color:'+RARITIES[it.rarity][1]+'">'+esc(it.name)+'</b><button data-legacy-reserve="'+esc(it.id)+'" '+(!hub||p.cosmeticBag.length>=COSMETIC_PACK_SIZE?'disabled':'')+'>Retrieve</button></div>').join('')+'<h3>Reclaim earned appearances</h3>'+reclaims.map(d=>'<div class="item"><b>'+esc(d.name)+'</b><button data-legacy-reclaim="'+esc(d.id)+'" '+(!hub||p.gold<d.value*2?'disabled':'')+'>'+coin(d.value*2)+'</button></div>').join('')+'<h3>Whisp spirit essence</h3><p>'+ (save.home.whispEssence||0)+' essence. Trade 5 after clearing a Rare+ frontier Chaos dungeon to choose one unbonded Whisp.</p><select id="legacyWhispChoice">'+miss.map(w=>'<option value="'+w.id+'">'+esc(w.name)+'</option>').join('')+'</select><button id="legacyWhisp" '+(!hub||!miss.length||(save.home.whispEssence||0)<5||!l.chaos.slice(2).some(Boolean)?'disabled':'')+'>Bond selected Whisp</button><h3>Hearth trophies</h3><p>The active dwarf’s earned distinctions furnish the Hall of Sagas and nearby galleries. Architecture mode can relocate them. Preserve up to three commemorative weapons; originals stay in your inventory.</p><select id="legacyWeapon">'+[...p.bag,...Object.values(p.gear)].filter(i=>i.slot==='Weapon').map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name)+'</option>').join('')+'</select><button id="legacyDisplay" '+(!hub||l.displays.length>=3?'disabled':'')+'>Display weapon</button>'+l.displays.map(d=>'<div class="item"><b>'+esc(d.name)+'</b><button data-legacy-remove="'+esc(d.id)+'" '+(!hub?'disabled':'')+'>Remove display</button></div>').join('')+'<button id="legacyBack">Menu</button>');closeButton();
 $('legacyBack').onclick=menuPanel;$('legacyNoTitle').onclick=()=>{l.title=null;persist();legacyPanel()};
 document.querySelectorAll('[data-legacy-title]').forEach(b=>b.onclick=()=>{if(unlocked.some(a=>a[0]===b.dataset.legacyTitle)){l.title=b.dataset.legacyTitle;persist();legacyPanel()}});
 document.querySelectorAll('[data-legacy-forge]').forEach(b=>b.onclick=()=>{if(confirm('Spend guardian seals on this equipment?'))legacyForge(+b.dataset.legacyForge,$('legacySlot').value);legacyPanel()});
 $('legacyOath').onclick=()=>{legacyOathChoice($('legacySlot').value);legacyPanel()};$('legacyWhisp').onclick=()=>{legacyWhisp($('legacyWhispChoice').value);legacyPanel()};
 document.querySelectorAll('[data-legacy-reclaim]').forEach(b=>b.onclick=()=>{reclaimEarnedSkin(b.dataset.legacyReclaim);legacyPanel()});
 document.querySelectorAll('[data-legacy-reserve]').forEach(b=>b.onclick=()=>{if(hub&&p.cosmeticBag.length<COSMETIC_PACK_SIZE){let i=l.reserve.findIndex(it=>it.id===b.dataset.legacyReserve);if(i>=0)p.cosmeticBag.push(l.reserve.splice(i,1)[0]);persist();legacyPanel()}});
 $('legacyDisplay').onclick=()=>{let it=inventoryItem($('legacyWeapon').value);if(hub&&it?.slot==='Weapon'&&l.displays.length<3&&!l.displays.some(d=>d.id===it.id)){l.displays.push({id:it.id,name:it.name,rarity:it.rarity});persist();legacyPanel();notify('Display will appear when the Hearth is re-entered')}};
 document.querySelectorAll('[data-legacy-remove]').forEach(b=>b.onclick=()=>{if(hub){l.displays=l.displays.filter(d=>d.id!==b.dataset.legacyRemove);persist();legacyPanel()}});
}
function legacyHearthProps(s){
 let room=s.rooms.find(r=>r.source==='Hall of Sagas');if(!room)return;
 let props=[];for(let p of Object.values(save.chars).filter(p=>p.classId===(player?.classId||save.active))){for(let q of legacyAchievements(p).filter(a=>a[3]))props.push({id:'legacy-'+p.classId+'-'+q[0],name:q[1]+' · '+CLASSES.find(c=>c.id===p.classId).name,type:q[4],color:q[5]});for(let d of legacyOf(p).displays)props.push({id:'legacy-display-'+d.id,name:d.name,type:'rack',color:RARITIES[d.rarity][1]})}
 // Fit displays in the Hall where there is clearance, then continue in gallery rooms.
 for(let [i,p] of props.entries()){
  let rooms=[room,s.rooms.find(r=>r.source==='Furnishing Gallery'),s.rooms.find(r=>r.source==='Curiosity Gallery')].filter(Boolean),found=null;
  for(let r of rooms){for(let y=r.t+42;y<r.b-28&&!found;y+=38)for(let x=r.l+36;x<r.r-28;x+=36){if(runehavenIndoor(s,x,y)===1&&runehavenIndoor(s,x,y-14)===1&&streamShoreClear(x,y,18)&&r.doors.every(d=>Math.hypot(x-d.x,y-d.y)>75)&&s.props.every(q=>Math.abs(x-q.x)>Math.max(23,(q.fw||0)/2+17)||Math.abs(y-q.y)>Math.max(23,(q.fd||0)+10))){found={x,y};break}}if(found)break}
  if(!found)continue;Object.assign(p,found,{fw:22,fd:14,homeDecor:true,legacyTrophy:true,archKey:p.id});s.props.push(p)
 }
}
function drawLegacyTrophy(c,p){
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.rotate((p.archTurn||0)*Math.PI/2);let col=p.color;rect(c,-13,-5,26,6,'#242126');rect(c,-11,-6,22,4,'#80766a');rect(c,-8,-10,16,4,'#4e4b48');if(p.type==='banner'){rect(c,-1,-42,3,34,'#826746');poly(c,[[-11,-38],[11,-38],[11,-15],[0,-9],[-11,-15]],col);rect(c,-13,-40,26,3,'#c19f64');rect(c,-2,-29,4,10,'#41372e');rect(c,-6,-25,12,3,'#41372e')}else if(p.type==='brazier'){ellipse(c,0,-16,11,5,'#544738');for(let j=0;j<4;j++){let x=-7+j*5,y=-16-4*Math.sin(clock*5+j);poly(c,[[x-4,-16],[x+5,-16],[x,y-13]],col)}rect(c,-2,-18,4,10,'#a98a52')}else if(p.type==='rack'){rect(c,-9,-28,18,19,'#543e2d');poly(c,[[-9,-10],[-5,-8],[9,-33],[7,-37]],col);rect(c,-10,-16,10,3,'#c49a64')}else if(p.type==='shield'){poly(c,[[-10,-34],[10,-34],[11,-21],[0,-11],[-11,-21]],col);poly(c,[[0,-31],[5,-23],[0,-17],[-5,-23]],'#4e4640');rect(c,-2,-25,4,4,'#e9d5ac')}else{rect(c,-7,-26,14,15,col);rect(c,-5,-35,10,10,col);rect(c,-2,-33,3,3,'#353b40');rect(c,-10,-23,4,11,'#666160');rect(c,5,-23,4,11,'#666160');rect(c,-5,-17,4,7,'#6d6864');rect(c,2,-17,4,7,'#6d6864')}c.restore()
}
