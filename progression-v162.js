"use strict";
// v1.28: long-term progression routes. All new fields are optional on old saves.
const WAYMARK_WEEK=7*86400000;
let forgeLevel=0;
function qualityGrade(job,depth=1,random=Math.random){
 let mastery=clamp((skillLevel(job)-1)/299,0,1),deep=clamp((depth-1)/100,0,1),p=mastery*.65+deep*.35;
 let w=MATERIAL_GRADES.map((m,i)=>m[2]*([1,1,1.4,2.5,5,10,24,38][i]**p));
 let n=random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++){n-=w[i];if(n<=0)return i}return 7
}
function themedStoneKey(random,variant){
 let pool=JEWEL_KEYS;if(Number.isInteger(variant)&&random()<.65){let themes=[
 ['strength','agility','damage','attackPower','crit','hit','weaponSkill','attack','armorPen'],
 ['intellect','spirit','spellPower','healPower','spellCrit','spellHit','mana','manaRegen','mana5'],
 ['stamina','hp','armor','defense','dodgeChance','parry','blockChance','blockValue','lifeSteal'],
 ['resist','fireRes','frostRes','poisonRes','lightningRes','natureRes','shadowRes','arcaneRes'],
 ['regen','maxEnergy','energy','speed','dodge','cooldown','find','goldFind','petPower','petSpeed','fishFortune'],
 ['power1','power2','power3','skillcd1','skillcd2','skillcd3']];pool=themes[((variant%6)+6)%6].filter(k=>JEWEL_KEYS.includes(k))}
 return pool[Math.floor(random()*pool.length)]
}
function rollAscensionRarity(random=Math.random){let weights=[36,25,15,9,5,3.5,2.2,1.5,1,.7,.5,.4,.3,.2],n=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){n-=weights[i];if(n<=0)return i}return 13}
function blueprintKey(r){return [r.classId,r.slot,r.rarity].join(':')}
function normalizeBlueprints(s){let unique=new Map();for(let r of s.home.recipes){let k=blueprintKey(r);if(unique.has(k)){s.home.materials+=2;continue}unique.set(k,r)}s.home.recipes=[...unique.values()];return s}
function patternMarks(){return player.patternMarks??=Array(14).fill(0)}
function redeemPattern(rarity,slot){if(!isHub()||!Number.isInteger(rarity)||rarity<0||rarity>13||!slots(cl).includes(slot)||patternMarks()[rarity]<4||save.home.recipes.some(r=>r.classId===cl.id&&r.slot===slot&&r.rarity===rarity))return false;let cost=100*(rarity+1)**2;if(player.gold<cost)return false;player.gold-=cost;patternMarks()[rarity]-=4;save.home.recipes.push({id:uid(),classId:cl.id,slot,rarity,level:1,name:PREFIX[rarity]+" "+baseName(slot,cl)});persist();return true}
function uniqueBlueprints(){return [...new Map(save.home.recipes.map(r=>[blueprintKey(r),r])).values()]}
function blueprintCap(r){return Math.max(1,Math.min(player.level+2,player.maxFloor,5+2*skillLevel(recipeJob(r))))}
function grantPracticeBlueprint(job){
 if(job==='alchemy')return;
 let c=CLASSES.find(c=>c.id===player.classId),slot=slots(c).find(slot=>recipeJob({classId:c.id,slot})===job);
 if(!slot)return;let r={id:uid(),classId:c.id,slot,level:1,rarity:0,name:PREFIX[0]+' '+baseName(slot,c)};
 if(!save.home.recipes.some(q=>blueprintKey(q)===blueprintKey(r)))save.home.recipes.push(r)
}
function vaultCraftEnabled(){return isHub()&&!!save.settings.vaultCraft}
function bankedStock(key){return (save.home.stockBank||[]).filter(q=>q.key===key).reduce((n,q)=>n+q.count,0)}
function useBankedStock(key,n){let a=save.home.stockBank||[];for(let q of a.filter(q=>q.key===key)){let used=Math.min(q.count,n);q.count-=used;n-=used;if(!n)break}save.home.stockBank=a.filter(q=>q.count>0);return n===0}
function craftStockCount(id,g){return matCount(id,g)+(vaultCraftEnabled()?bankedStock("mat:"+matKey(id,g)):0)}
function craftScrapCount(){return save.home.materials+(vaultCraftEnabled()?bankedStock("scrap"):0)}
function craftUseMat(id,g,n){let local=Math.min(n,matCount(id,g));if(local)useMat(id,g,local);if(n>local)useBankedStock("mat:"+matKey(id,g),n-local)}
function craftUseScrap(n){let local=Math.min(n,save.home.materials);save.home.materials-=local;if(n>local)useBankedStock("scrap",n-local)}
function refineJob(id){return id.startsWith('raw_')&&jewelKey(id)?'jewel':({iron:'smith',ember:'smith',ore:'smith',hide:'leather',bone:'leather',thread:'tailor',dust:'alchemy',gem:'jewel',sage:'alchemy',root:'alchemy',bloom:'alchemy',fish:'alchemy',seed:'alchemy',grain:'alchemy',warrensSeal:'smith',rootamber:'alchemy',frostShard:'jewel',emberCore:'smith',veilCrystal:'tailor'})[id]}
function refineSkill(g){return [1,26,51,95,135,180,225][g]||Infinity}
function refineDepth(g){return [1,1,1,15,30,45,60][g]||Infinity}
function practiceRequirements(job){let ids={smith:['iron','ore'],leather:['hide','bone'],tailor:['thread','dust'],alchemy:['sage','root'],jewel:['gem','dust']}[job];return ids?{job,items:ids.map(id=>[id,0,1]),skill:1,scrap:1,gold:80+skillLevel(job)*2}:null}
function practiceTrade(job){let req=practiceRequirements(job);if(!req||!payCraft(req))return false;trainProf(job,skillLevel(job)<75?3:1);grantPracticeBlueprint(job);persist();return true}
function transmuteRaw(from,to,g){if(!JEWEL_KEYS.includes(from)||!JEWEL_KEYS.includes(to)||from===to||!Number.isInteger(g)||g<0||g>7||player.maxFloor<refineDepth(Math.max(0,g-1)))return false;
 let remaining=g>=4?4:3,items=[];for(let k of [from,...JEWEL_KEYS.filter(k=>k!==from&&k!==to)]){let n=Math.min(remaining,craftStockCount('raw_'+k,g));if(n){items.push(['raw_'+k,g,n]);remaining-=n}if(!remaining)break}
 let req={job:'jewel',items,skill:1+g*30,scrap:2+g,gold:Math.round(150*(g+1)**2)};
 if(remaining||!payCraft(req))return false;addMat('raw_'+to,g);trainProf('jewel',2);persist();return true
}
function workshopProgressPanel(){
 let raws=JEWEL_KEYS.flatMap(k=>MATERIAL_GRADES.map((_,g)=>({k,g,n:craftStockCount('raw_'+k,g),total:JEWEL_KEYS.reduce((n,k)=>n+craftStockCount('raw_'+k,g),0)}))).filter(q=>q.n>0&&q.total>=(q.g>=4?4:3));
 let html=header('Workshop mastery')+'<p>Practice with humble ingredients to improve mastery even before finding an advanced pattern. All work requires the rescued craftsman and the Hearth.</p>'+['smith','leather','tailor','alchemy','jewel'].map(job=>'<div class="recipe-card"><b>'+PROF_NAMES[job]+'</b>'+reqHtml(practiceRequirements(job))+'<button data-practice="'+job+'" '+(!canCraft(practiceRequirements(job))?'disabled':'')+'>Practice</button></div>').join('')+'<h3>Gemstone exchange</h3><p>Exchange three raw stones of any families (four from Epic upward) for one raw stone of the same grade, with currency, scrap and mastery. All 52 attributes remain selectable.</p>';
 if(raws.length)html+='<select id="exchangeFrom">'+raws.map(q=>'<option value="'+q.k+':'+q.g+'">'+esc(matLabel('raw_'+q.k,q.g))+' ×'+q.n+' / '+q.total+' total grade'+'</option>').join('')+'</select><select id="exchangeTo">'+JEWEL_KEYS.map(k=>'<option value="'+k+'">'+esc(STAT_NAMES[k]||k)+'</option>').join('')+'</select><button id="exchangeRaw">Exchange</button>';else html+='<p class="muted">Collect enough raw stones of the same grade to exchange.</p>';
 let designs=RARITIES.flatMap((r,i)=>patternMarks()[i]>=4?slots(cl).filter(slot=>!save.home.recipes.some(q=>q.classId===cl.id&&q.slot===slot&&q.rarity===i)).map(slot=>({i,slot,name:r[0]+' '+baseName(slot,cl)})):[]);
 html+='<h3>Pattern pages</h3><p>Every collected blueprint also awards one same-rarity page. Four pages and currency let you research a different blueprint for your class.</p>'+patternMarks().map((n,i)=>n?'<small style="color:'+RARITIES[i][1]+'">'+RARITIES[i][0]+' · '+n+' pages</small>':'').join('')+designs.map(d=>'<div class="item"><b>'+esc(d.name)+'</b><button data-pattern="'+d.i+':'+d.slot+'" '+(!isHub()?'disabled':'')+'>Research · '+coin(100*(d.i+1)**2)+'</button></div>').join('')+'<button id="practiceBack">Crafting</button>';openPanel('workshopProgress',html);closeButton();$('practiceBack').onclick=()=>professionsPanel();document.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{let [i,slot]=b.dataset.pattern.split(':');if(!redeemPattern(+i,slot))alert('Requires four pages and sufficient currency at the Hearth.');workshopProgressPanel()});document.querySelectorAll('[data-practice]').forEach(b=>b.onclick=()=>{practiceTrade(b.dataset.practice);workshopProgressPanel()});if($('exchangeRaw'))$('exchangeRaw').onclick=()=>{let [k,g]=$('exchangeFrom').value.split(':');if(!transmuteRaw(k,$('exchangeTo').value,+g))alert('Choose a different stone and meet mastery, depth and supply requirements. The selected target family is never consumed.');workshopProgressPanel()}
}
function oathMarks(){return player.oathMarks??=(Array(REGIONS.length).fill(0))}
function grantOathMark(depth){let i=regionIndex(depth);oathMarks()[i]++;log('Regional oath mark earned')}
function regionalLevel(i){let n=player.maxFloor;while(n>0&&regionIndex(n)!==i)n--;return Math.min(n,player.level+2)}
function redeemRegional(i,slot){
 let level=regionalLevel(i),cost=12,req={job:'smith',items:[[REGION_REAGENTS[i],1,2]],skill:1,scrap:0,gold:Math.max(2000,level*180)};
 if(!isHub()||!['Weapon','Chest','Relic'].includes(slot)||!Number.isInteger(i)||i<0||i>=REGIONS.length||level<1||player.bag.length>=PACK_SIZE||oathMarks()[i]<cost||player.gold<req.gold||craftStockCount(req.items[0][0],1)<2)return false;
 let it=namedItem({level,type:REGIONS[i].boss[0]},slot,i);oathMarks()[i]-=cost;player.gold-=req.gold;craftUseMat(req.items[0][0],1,2);player.bag.push(it);persist();return true
}
function attachItemLock(el,it,vendor){
  // In actual DOM, append a separate control after the existing actions.
 let b=document.createElement('button');b.textContent=it.locked?'Unlock item':'Protect item';b.type='button';b.onclick=()=>{it.locked=!it.locked;persist();inventoryPanel(it.id,vendor,$('invScroll')?.scrollTop||0)};el.appendChild(b);
 if(it.locked){for(let id of ['invSell','invSalvage','invDiscard','skinSell','skinDiscard'])if($(id))$(id).disabled=true}
}
function allOwnedSkins(){return [...save.home.skinBank,...Object.values(save.chars).flatMap(p=>[...(p.cosmeticBag||[]),...Object.values(p.skins||{})])]}
function appearanceMarks(){return save.home.appearanceMarks??=Array(14).fill(0)}
function canRecycleSkin(it){return !!it&&!it.locked&&!skinDef(it)?.guildSkin&&!skinDef(it)?.treeReward&&allOwnedSkins().some(q=>q.id!==it.id&&q.skinId===it.skinId)}
function recycleSkin(id,allowUnique=false){let it=player.cosmeticBag.find(q=>q.id===id);if(!isHub()||!it||it.locked||(skinDef(it)?.guildSkin||skinDef(it)?.treeReward)||(!allowUnique&&!canRecycleSkin(it)))return false;player.cosmeticBag=player.cosmeticBag.filter(q=>q!==it);appearanceMarks()[it.rarity]++;persist();return true}
function redeemAppearance(id){let d=SKIN_BY_ID.get(id);if(!isHub()||!d||d.guildSkin||d.treeReward||d.classId!==cl.id||player.cosmeticBag.length>=COSMETIC_PACK_SIZE||appearanceMarks()[d.rarity]<4)return false;appearanceMarks()[d.rarity]-=4;player.cosmeticBag.push(makeCosmetic(d));persist();return true}
function saveStatus(failed){let e=$('saveHealth');if(e){e.hidden=!failed;e.textContent=failed?'AUTOSAVE FAILED • export your JSON backup now':''}}
function backupStatus(){let t=save.settings.lastBackup;return t&&Date.now()-t<7*86400000?'Backup exported within the past week.':'Backup due: export a JSON save now.'}
function migrateLegacyWaymarks(s){
 if(s.home.waymarkMigration)return s;
 s.home.waymarkMigration=true;let p=s.chars[s.active];if(!p)return s;
 let h=s.home.hiddenRealms;p.waymarks??={};
 for(let [kind,count] of [['runecarver',h?.shops],['kaldhavn',h?.settlements]]){
  if(!count||p.waymarks[kind]||[p.run,p.frontier?.run].some(r=>r?.props?.some(g=>g.kind===kind&&g.hiddenVisited)))continue;
  let gate={id:'legacy-'+kind,type:'guildGate',kind,hiddenVisited:true,x:16,y:16,ax:16,ay:16,arch:GUILD_DATA[kind].arch,wayFloor:p.floor,waySeed:p.seed,wayRestockAt:Date.now()+WAYMARK_WEEK};
  if(kind==='runecarver')gate.runeCharges=RUNE_SERVICES;else{gate.inscriptions=h.relic?[0,1,2]:[];gate.settlementRewarded=!!h.relic;gate.materialSold=[]}
  p.waymarks[kind]=gate
 }
 return s
}
function waymarks(){return player.waymarks??={}}
function waymarkGate(g){return g?.type==='guildGate'&&(isHiddenKind(g.kind)?g.hiddenVisited:isVault(g.kind)&&(g.waySeen||g.unlocked)&&(!g.side?.spent?.includes('vault-prize')||g.side?.loot?.length))}
function archiveWaymarks(s){
 if(!s||s.secretKind||player.frontier)return;
 for(let g of s.props.filter(waymarkGate)){
  let a=JSON.parse(JSON.stringify(g));a.wayFloor=g.wayFloor||s.floor;a.waySeed=g.waySeed||s.seed;
  let key=g.kind,old=waymarks()[key];if(old&&isVault(g.kind)&&(old.wayFloor!==a.wayFloor||old.waySeed!==a.waySeed))key=g.kind+'@'+a.wayFloor+'-'+a.waySeed;
  waymarks()[key]=a;
 }
}
function refreshWaymark(g,now=Date.now()){
 if(!isHiddenKind(g.kind))return;
 if(!g.wayRestockAt){g.wayRestockAt=now+WAYMARK_WEEK;return}
 if(now<g.wayRestockAt)return;
 g.wayRestockAt=now+WAYMARK_WEEK;
 if(g.kind==='runecarver')g.runeCharges=RUNE_SERVICES;
 else{delete g.settlementStock;g.materialSold=[];g.innRested=false}
}
function visitWaymark(key){
 if(!isHub()||player.frontier||!player||!dungeonState)return false;
 let archived=waymarks()[key],gate=key.startsWith('current:')?dungeonState.props.find(g=>g.id===key.slice(8)&&waymarkGate(g)):!archived?dungeonState.props.find(g=>g.kind===key&&waymarkGate(g)):null,kind=archived?.kind||gate?.kind;
 if(!gate&&!archived)return false;
 if(!gate&&archived){
  let a=guaranteedGuildGate(dungeonState,kind,rng(dungeonState.seed^0x3d9a51));
  gate={...archived,...a,id:'waymark-'+key,type:'guildGate',kind};dungeonState.props.push(gate);
  if(!dungeonState.architecture.some(q=>q.type===a.arch&&dist(q,{x:a.ax,y:a.ay})<2))dungeonState.architecture.push({x:a.ax,y:a.ay,type:a.arch,variant:0});
  delete waymarks()[key]
 }
 if(isVault(kind)&&!gate.unlocked&&!conquestCounts().keys[vaultIndex(kind)]){notify('Acquire the matching vault key first');persist();return false}
 // Preserve the original return point instead of leaving the dwarf among enemies.
 let returnPos=dungeonState.returnPos||dungeonState.start;closePanel();returnToDungeon();
 player.x=gate.x;player.y=gate.y;lastHit=0;for(let e of scene.enemies)e.aggro=false;
 let ok=enterGuildGate(gate);if(ok)gate.wayReturn={x:returnPos.x,y:returnPos.y};else{player.x=returnPos.x;player.y=returnPos.y}persist();return ok
}
function validProgressionSave(s){
 let counts=(v,n)=>v==null||Array.isArray(v)&&v.length===n&&v.every(x=>Number.isSafeInteger(x)&&x>=0);
 if(!counts(s.home.appearanceMarks,14)||s.settings.vaultCraft!=null&&typeof s.settings.vaultCraft!=='boolean')return false;
 for(let p of Object.values(s.chars)){
  if(!counts(p.oathMarks,REGIONS.length)||!counts(p.patternMarks,14))return false;
  if(p.waymarks==null)continue;
  if(typeof p.waymarks!=='object'||Array.isArray(p.waymarks))return false;
  for(let [k,g] of Object.entries(p.waymarks)){
   if(!g||(k!==g.kind&&!k.startsWith(g.kind+'@'))||!waymarkGate(g)||!Number.isSafeInteger(g.wayFloor)||g.wayFloor<1||!Number.isSafeInteger(g.waySeed))return false;
   if(g.side&&(!Array.isArray(g.side.enemies)||!Array.isArray(g.side.loot)||!Array.isArray(g.side.spent)))return false;
   if(g.side?.loot?.some(l=>l.item&&!validRuneItem(l.item)))return false;
   if(g.settlementStock?.some(q=>!vaultItemValid(q.item)))return false;
   if(!Number.isFinite(g.x)||!Number.isFinite(g.y)||!Number.isFinite(g.ax)||!Number.isFinite(g.ay))return false;
   let archived={...s,chars:{[p.classId]:{...p,frontier:null,secretActive:null,run:{props:[g],loot:[]}}}};if(!validateGuildSave(archived)||!validHiddenSave(archived)||!validConquests(archived))return false;
  }
 }
 return true
}
function progressionPanel(){
 let available=new Map(Object.entries(waymarks()));let run=current==='dungeon'&&!scene.secretKind?scene:dungeonState;
 for(let g of run?.props?.filter(waymarkGate)||[])available.set(available.has(g.kind)?'current:'+g.id:g.kind,g);
 let html=header('Waymarks & rewards')+'<h3>Discovered passages</h3><p>Return from the Hearth to a discovered vault, Kaldhavn or rune shop. Shops restock every seven days; vault keys and challenges still apply. Future discoveries are recorded as you descend.</p>';
 html+=[...available].map(([k,g])=>'<div class="item"><div><b>'+esc(GUILD_DATA[g.kind].name)+'</b><small>Floor '+(g.wayFloor||run?.floor||player.floor)+' · discovered passage'+(isVault(g.kind)?' · '+(g.unlocked?'Unlocked':conquestCounts().keys[vaultIndex(g.kind)]+' keys'):' · '+(g.wayRestockAt?'Restock '+formatWait(g.wayRestockAt-Date.now()):'Weekly restock'))+'</small></div><button data-waymark="'+k+'" '+(!isHub()||player.frontier?'disabled':'')+'>Travel</button></div>').join('')||'<p class="muted">No recorded passages yet. Inspect locked vault doors and enter hidden settlements to record them.</p>';
 html+='<h3>Regional oath rewards</h3><p>Each frontier guardian grants one mark. Redeem 12 regional marks, two Uncommon regional reagents and currency for a chosen Epic set piece at your reached level.</p>'+REGIONS.map((r,i)=>'<div class="recipe-card"><b>'+esc(r.name)+' · '+oathMarks()[i]+' / 12</b><small>Reward level '+regionalLevel(i)+' · '+coin(Math.max(2000,regionalLevel(i)*180))+'</small>'+['Weapon','Chest','Relic'].map(slot=>'<button data-oath="'+i+':'+slot+'" '+(!isHub()||oathMarks()[i]<12?'disabled':'')+'>'+slot+'</button>').join('')+'</div>').join('');
 let dup=player.cosmeticBag.filter(it=>!it.locked&&!skinDef(it)?.guildSkin&&!skinDef(it)?.treeReward),redeems=COSMETICS.filter(d=>!d.guildSkin&&!d.treeReward&&d.classId===cl.id&&appearanceMarks()[d.rarity]>=4);
 html+='<h3>Appearance collection</h3><p>All 14 rarity tiers have seven appearances per class. Exchange four unwanted appearances of the same rarity for one targeted appearance. Duplicates are safest to exchange. Protected items, guild rewards and Worldroot heirlooms cannot be exchanged. Earned skins can be reclaimed in Legacy.</p>'+appearanceMarks().map((n,i)=>n?'<small style="color:'+RARITIES[i][1]+'">'+RARITIES[i][0]+' marks: '+n+'</small>':'').join('')+dup.map(it=>'<div class="item"><b style="color:'+RARITIES[it.rarity][1]+'">'+esc(it.name)+'</b><button data-recycle="'+esc(it.id)+'" '+(!isHub()?'disabled':'')+'>'+(canRecycleSkin(it)?'Exchange duplicate':'Sacrifice appearance')+'</button></div>').join('')+redeems.map(d=>'<div class="item"><b style="color:'+RARITIES[d.rarity][1]+'">'+esc(d.name)+'</b><button data-redeem="'+esc(d.id)+'" '+(!isHub()?'disabled':'')+'>Redeem</button></div>').join('');
 html+='<h3>Fishing supplies</h3><button id="buyBait" '+(!isHub()||player.gold<250?'disabled':'')+'>Buy 1 bait · 2s 50c</button><p class="muted">Bait remains a dungeon resource; purchased bait keeps a dry spell from blocking fishing.</p>';
 openPanel('progression',html);closeButton();
 document.querySelectorAll('[data-waymark]').forEach(b=>b.onclick=()=>{if(!visitWaymark(b.dataset.waymark))progressionPanel()});
 document.querySelectorAll('[data-oath]').forEach(b=>b.onclick=()=>{let [i,slot]=b.dataset.oath.split(':');if(!redeemRegional(+i,slot))alert('Requires reached depth, marks, reagent, currency and pack space.');progressionPanel()});
 document.querySelectorAll('[data-recycle]').forEach(b=>b.onclick=()=>{let it=player.cosmeticBag.find(q=>q.id===b.dataset.recycle),dup=canRecycleSkin(it);if(confirm(dup?'Exchange this duplicate for a same-rarity mark?':'Permanently sacrifice this appearance for one same-rarity mark?'))recycleSkin(b.dataset.recycle,!dup);progressionPanel()});
 document.querySelectorAll('[data-redeem]').forEach(b=>b.onclick=()=>{redeemAppearance(b.dataset.redeem);progressionPanel()});
 $('buyBait').onclick=()=>{if(isHub()&&player.gold>=250){player.gold-=250;player.bait++;persist()}progressionPanel()}
}
