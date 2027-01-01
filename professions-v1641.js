"use strict";
// Shared profession stock, original ingredient names, eight material grades.
const MATERIAL_GRADES=[
 ['Common','#b9b7b4',71.5],['Uncommon','#6cb765',21],['Rare','#6099e7',5.6],
 ['Superior','#45c8c6',1.45],['Epic','#ae79ef',.65],['Exalted','#e37fbf',.14],
 ['Legendary','#f0a142',.035],['Ancient','#d8b45a',.02]
];
const INGREDIENTS={
 guardianCatalyst:{name:'Guardian forge catalyst',source:'Dungeon guardians (rare); used in high-grade refinement',icon:'✦',fixedGrade:3},
 iron:{name:'Deepiron fragment',source:'Dungeon stone creatures, armored foes and containers',icon:'◆'},
 hide:{name:'Cavern hide',source:'Dungeon beasts and containers',icon:'▧'},
 thread:{name:'Gloom silk',source:'Dungeon spiders, cultists and containers',icon:'≋'},
 bone:{name:'Runebone',source:'Dungeon undead, beasts and containers',icon:'✦'},
 ember:{name:'Forge ember',source:'Dungeon fire creatures, armored foes and containers',icon:'♦'},
 dust:{name:'Rune dust',source:'Dungeon magical creatures and containers',icon:'⁕'},
 seed:{name:'Barley seed',source:'Rare dungeon drops and outdoor shrubs',icon:'•'},
 ore:{name:'Mountain ore',source:'Dungeon and Hearth grounds mining veins',icon:'◈'},
 gem:{name:'Uncut gemstone',source:'Dungeon and Hearth grounds mining veins (rare)',icon:'◇'},
 sage:{name:'Mountain sage',source:'Dungeon and Hearth grounds herb patches',icon:'❧'},
 root:{name:'Emberroot',source:'Dungeon and Hearth grounds shrubs',icon:'❧'},
 bloom:{name:'Moonpetal',source:'Dungeon and Hearth grounds herb patches',icon:'✿'},
 fish:{name:'Silverfin',source:'Dungeon and Hearth grounds fishing ponds (bait required)',icon:'≈'},
 grain:{name:'Golden barley',source:'Hearth grounds farm plots (requires seed)',icon:'♧'},
 warrensSeal:{name:'Iron oath seal',source:'Deepiron Warrens elites and guardians',icon:'◆'},
 rootamber:{name:'Rootbound amber',source:'Rootbound Hollows elites and guardians',icon:'◇'},
 frostShard:{name:'Hoarfrost shard',source:'Frostbound Crypt elites and guardians',icon:'❄'},
 emberCore:{name:'Heart ember',source:'Embervault elites and guardians',icon:'♦'},
 veilCrystal:{name:'Veil crystal',source:'Umbral Sanctum elites and guardians',icon:'✦'}
};
const TONICS={healing:{name:'Hearthblood draught',desc:'Restore health',icon:'✚'},focus:{name:'Runewake tonic',desc:'Restore energy and mana',icon:'✧'}};
const DUNGEON_MATS=['iron','hide','thread','bone','ember','dust','seed'];
const MAT_GEAR_TIER=[0,0,1,1,2,2,3,3,4,4,5,5,6,7];
const CRAFT_RESCUE_RATE=floor=>Math.min(.32,.20+Math.max(0,floor-1)*.003);
const HEARTH_RESOURCE_COOLDOWN=12*60*60e3,HEARTH_POND_CHARGES=7;
const NODE_TIMERS={herb:HEARTH_RESOURCE_COOLDOWN,ore:HEARTH_RESOURCE_COOLDOWN,pond:HEARTH_RESOURCE_COOLDOWN,plot:HEARTH_RESOURCE_COOLDOWN};
function normalizeProfessions(s){
 let h=s.home;
 if(!h.ingredients||typeof h.ingredients!=='object'||Array.isArray(h.ingredients))h.ingredients={};
 if(!h.tonics||typeof h.tonics!=='object'||Array.isArray(h.tonics))h.tonics={};
 if(!h.grounds||typeof h.grounds!=='object'||Array.isArray(h.grounds))h.grounds={};
 if(!h.grounds.nodes||typeof h.grounds.nodes!=='object'||Array.isArray(h.grounds.nodes))h.grounds.nodes={};
 if(!h.grounds.plots||typeof h.grounds.plots!=='object'||Array.isArray(h.grounds.plots))h.grounds.plots={};
 if(!h.grounds.pondCharges||typeof h.grounds.pondCharges!=='object'||Array.isArray(h.grounds.pondCharges))h.grounds.pondCharges={};
 // Partial charge counts are saved separately from the existing timestamp
 // map. Missing entries mean a full pond once its legacy/current timer ends.
 for(let [k,v] of Object.entries(h.grounds.pondCharges))if(!['pond-west','pond-east'].includes(k)||!Number.isInteger(v)||v<1||v>=HEARTH_POND_CHARGES)delete h.grounds.pondCharges[k];
 for(let [k,v] of Object.entries(h.ingredients))if(!validStockKey(k,INGREDIENTS)||!Number.isSafeInteger(v)||v<0)delete h.ingredients[k];
 for(let [k,v] of Object.entries(h.tonics))if(!validStockKey(k,TONICS)||!Number.isSafeInteger(v)||v<0)delete h.tonics[k];
 for(let [k,v] of Object.entries(h.grounds.nodes))if(!Number.isFinite(v)||v<0)delete h.grounds.nodes[k];
 for(let [k,v] of Object.entries(h.grounds.plots))if(!v||!Number.isInteger(v.grade)||v.grade<0||v.grade>7||!Number.isFinite(v.ready)||v.ready<0)delete h.grounds.plots[k];
 return normalizeFishery(s)
}
function validStockKey(k,defs){let [id,r,extra]=k.split(':');return Object.hasOwn(defs,id)&&/^[0-7]$/.test(r||'')&&extra===undefined&&(defs[id].fixedGrade==null||defs[id].fixedGrade===+r)}
function matKey(id,grade){return id+':'+grade}
function matCount(id,grade){return save.home.ingredients[matKey(id,grade)]||0}
function addMat(id,grade,n=1){if(!Object.hasOwn(INGREDIENTS,id)||!Number.isInteger(grade)||grade<0||grade>7||INGREDIENTS[id].fixedGrade!=null&&INGREDIENTS[id].fixedGrade!==grade||!Number.isSafeInteger(n)||n<1)return false;let key=matKey(id,grade);save.home.ingredients[key]=Math.min(Number.MAX_SAFE_INTEGER,matCount(id,grade)+n);return true}
function useMat(id,grade,n){if(matCount(id,grade)<n)return false;let k=matKey(id,grade);save.home.ingredients[k]-=n;if(!save.home.ingredients[k])delete save.home.ingredients[k];return true}
function matLabel(id,grade){return MATERIAL_GRADES[grade][0]+' '+INGREDIENTS[id].name}
function rollMatGrade(boost=0,random=Math.random){let weights=MATERIAL_GRADES.map((m,i)=>m[2]*(i>=2?1+Math.min(12,Math.max(0,boost))*(i*.32):1)),v=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){v-=weights[i];if(v<=0)return i}return 7}
function dungeonIngredient(source,e=null){
 let tier=e?ENEMIES[e.type].tier:0,odds=source==='enemy'?[.027,.045,.085,.27][tier]:({barrel:.018,cache:.045,chest:.085})[source]||0;
 if(e&&tier>=2&&Math.random()<Math.min(1,(tier===3?.22:.065)*chaosFactor('mats')*adaptiveFactor('mats')))return {ingredient:REGION_REAGENTS[regionIndex(player.floor)],grade:Math.min(7,rollChaosMatGrade(Math.min(9,player.floor*.08)+(tier===3?2.8:1.2))),amount:1};if(Math.random()>=Math.min(1,odds*chaosFactor("mats")*(source==="enemy"?adaptiveFactor("mats"):1)))return false;
 let pool=DUNGEON_MATS.slice();
 if(e){let shape=ENEMIES[e.type].shape;let bias=['golem','beetle','dwarf'].includes(shape)?['iron','ember']:['spider','grub'].includes(shape)?['thread','hide']:['wolf','rat','bat'].includes(shape)?['hide','bone']:['undead','skeleton'].includes(shape)?['bone','dust']:['hood','wisp','imp'].includes(shape)?['dust','ember']:['thread','bone'];pool=pool.concat(bias,bias,bias)}
 pool=pool.concat(Array(5).fill(REGIONS[regionIndex(player.floor)].mat));let id=pick(pool),grade=rollChaosMatGrade(Math.min(8,player.floor*.055)*(tier===3?2.0:tier===2?1.3:.5)+(tier===3?3:tier===2?1:0));return {ingredient:id,grade,amount:1}
}
function maybeDropIngredient(x,y,source,e=null){let m=dungeonIngredient(source,e);if(m){if(source==='enemy'&&scene?.adaptive?.v===2&&Math.random()<adaptiveFactor('mats')-1)m.amount++;drop(x,y,'ingredient',m);return true}return false}
function recipeJob(r){let c=CLASSES.find(c=>c.id===r.classId);if(!c)return null;
 if(['Ring I','Ring II','Necklace','Relic'].includes(r.slot))return 'jewel';
 if(r.slot==='Weapon'||r.slot==='Off-hand'&&c.id!=='cleric')return 'smith';
 if(r.slot==='Cloak'||r.slot==='Off-hand'&&c.id==='cleric')return 'tailor';
 return c.armor==='Heavy'?'smith':c.armor==='Leather'?'leather':'tailor'
}
// Higher-tier recipes demand exact higher-grade ingredients. Scrap is intentionally
// only a supplementary requirement, never a substitute for a dungeon drop.
function gearRequirements(r,craftLevel=r.level){
 let grade=MAT_GEAR_TIER[r.rarity]??0,job=recipeJob(r),level=Math.max(1,craftLevel||1),n=2+Math.floor(r.rarity/3)+Math.floor((level-1)/18),extra=1+Math.floor(r.rarity/4)+Math.floor((level-1)/30),items;
 if(job==='smith')items=[['iron',grade,n],['ember',grade,extra],['ore',grade,1+Math.floor(r.rarity/5)]];
 else if(job==='leather')items=[['hide',grade,n],['bone',grade,extra],['root',grade,1+Math.floor(r.rarity/5)]];
 else if(job==='tailor')items=[['thread',grade,n],['dust',grade,extra],['sage',grade,1+Math.floor(r.rarity/5)]];
 else if(job==='jewel')items=[['gem',grade,n],['dust',grade,extra],['iron',grade,1+Math.floor(r.rarity/5)]];
 else return null;
 if(r.rarity>=6)items.push([REGION_REAGENTS[regionIndex(level)],Math.min(3,grade),1]);
 return {job,items,skill:profRequirement(r),scrap:3+r.rarity*2+Math.ceil(level/3),gold:Math.ceil(36*(level+2)*(1+r.rarity*.9)**1.5)}
}
function tonicRequirements(id,grade){
 let items=id==='healing'?[['sage',grade,2],['grain',grade,1],['fish',grade,1]]:[['root',grade,2],['bloom',grade,1],['fish',grade,1]];
 if(grade>=3)items.push(['dust',grade,1]);
 return {job:'alchemy',items,skill:1+grade*35,scrap:0,gold:Math.round(90*(grade+1)**2.15)}
}
function canCraft(req){return !!req&&isHub()&&save.home.craftsmen.includes(req.job)&&skillLevel(req.job)>=recipeSkill(req)&&player.gold>=req.gold&&craftScrapCount()>=req.scrap&&req.items.every(([id,r,n])=>craftStockCount(id,r)>=n)}
function payCraft(req){if(!canCraft(req))return false;for(let [id,r,n] of req.items)craftUseMat(id,r,n);craftUseScrap(req.scrap);player.gold-=req.gold;return true}
function craftGear(r,level=blueprintCap(r)){
 if(!r||!save.home.recipes.includes(r)||r.classId!==cl.id||player.bag.length>=96||!slots(cl).includes(r.slot)||!Number.isInteger(r.rarity)||r.rarity<0||r.rarity>13)return false;
 if(!Number.isSafeInteger(level)||level<1||level>blueprintCap(r))return false;let req=gearRequirements(r,level);if(!canCraft(req))return false;let item=makeItem(level,r.rarity,r.slot);if(!payCraft(req))return false;player.bag.push(item);player.stats.crafted++;oathEvent('craft');trainProf(req.job,Math.max(1,Math.min(4,2+Math.floor(r.rarity/4))));persist();notify('Forged: '+item.name);return true
}
function brewTonic(id,grade){
 if(!Object.hasOwn(TONICS,id)||!Number.isInteger(grade)||grade<0||grade>7)return false;let req=tonicRequirements(id,grade);if(!payCraft(req))return false;
 let k=matKey(id,grade);save.home.tonics[k]=(save.home.tonics[k]||0)+1;player.stats.crafted++;oathEvent('craft');trainProf('alchemy',2+Math.floor(grade/2));persist();notify('Brewed '+TONICS[id].name);return true
}
function potionWait(now=Date.now()){return Math.max(0,(player.nextPotionAt||0)-now)}
function useTonic(id,grade,now=Date.now()){
 let k=matKey(id,grade);if(!Object.hasOwn(TONICS,id)||!Number.isInteger(grade)||grade<0||grade>7||!save.home.tonics[k]||!combatLocation()||potionWait(now)>0)return false;
 let st=stat();if(id==='healing'){if(player.hp>=st.hp)return false;healHero(st.hp*(.15+.025*grade))}
 else{if(player.energy>=st.maxEnergy&&(!usesMana()||player.mana>=st.mana))return false;let pct=.20+.03*grade;player.energy=Math.min(st.maxEnergy,player.energy+st.maxEnergy*pct);player.mana=Math.min(st.mana,(player.mana||0)+st.mana*pct)}
 if(--save.home.tonics[k]===0)delete save.home.tonics[k];player.nextPotionAt=now+75e3;persist();notify(TONICS[id].name+' consumed');return true
}
function formatWait(ms){let n=Math.ceil(Math.max(0,ms)/1000),h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=n%60;return h?h+'h '+m+'m':m?m+'m '+s+'s':s+'s'}
function materialStacks(){
 let rows=[];for(let [id,d] of Object.entries(INGREDIENTS))for(let grade=0;grade<8;grade++){let count=matCount(id,grade);if(count)rows.push({key:matKey(id,grade),id,grade,count,name:matLabel(id,grade),color:MATERIAL_GRADES[grade][1],source:d.source})}
 if(save.home.materials>0)rows.push({key:'scrap',id:'scrap',grade:0,count:save.home.materials,name:'Salvaged scrap',color:MATERIAL_GRADES[0][1],source:'Salvaging equipment and dungeon discoveries'});
 return rows
}
function materialIcon(c,id,color){
 if(drawJewelIcon(c,id,color))return;
 if(id==='talentOrb'||id==='talentFragment'){c.clearRect(0,0,32,32);if(id==='talentOrb')drawTalentOrbArt(c,{x:16,y:23});else drawTalentFragmentArt(c,{x:16,y:23});return}
 c.clearRect(0,0,32,32);
 if(FISH_BY_ID.has(id)){let d=FISH_BY_ID.get(id);drawSpeciesFish(c,d,16,15,0,Math.min(1.25,27/d.size),0,true);rect(c,26,26,4,4,color);return}
 let R=(x,y,w,h,col)=>rect(c,x,y,w,h,col),P=(pts,col)=>poly(c,pts,col);
 if(['sage','root','bloom','seed','grain'].includes(id)){
  let leaf=id==='root'?'#b07c43':id==='bloom'?'#bf9fbd':id==='grain'?'#c9b468':'#789456';
  P([[13,29],[17,4],[19,8],[15,29]],'#3e4d32');
  P([[16,17],[4,8],[5,4],[14,7],[19,14]],leaf);P([[16,21],[25,8],[29,9],[26,17],[19,23]],'#4d7448');
  if(id==='bloom')for(let [x,y] of [[13,6],[19,4],[22,9]]){R(x-2,y-2,5,5,'#e0b8d0');R(x,y,1,1,'#f6dca3')}
  if(id==='root'){P([[11,18],[21,17],[22,23],[17,29],[12,25]],'#a3673e');R(14,20,2,6,'#d6a068')}
  if(id==='grain'||id==='seed'){for(let i=0;i<4;i++){R(11+i%2*5,6+i*4,5,3,'#e5ce83')}}
 }else if(id==='hide'||id==='thread'){
  P([[4,4],[12,7],[19,4],[28,7],[25,16],[29,24],[20,28],[14,24],[5,27],[3,17]],'#392e2a');P([[6,7],[12,10],[20,7],[25,10],[22,17],[25,23],[20,25],[14,21],[7,24],[6,17]],id==='hide'?'#a57957':'#c1b7a5');for(let i=0;i<5;i++)R(9+i*3,12+i%2*4,2,8,id==='hide'?'#835d43':'#e4dac8')
 }else if(id==='bone'){
  P([[5,22],[9,19],[11,20],[20,9],[19,5],[24,3],[28,7],[26,12],[23,13],[13,24],[12,27],[7,29],[3,26]],'#d6c8af');R(7,24,3,2,'#f6e3ba');R(23,6,3,2,'#fff0d5');
 }else if(id==='fish'){
  P([[3,16],[10,9],[20,9],[26,14],[30,9],[30,23],[26,18],[20,23],[10,23]],'#819da2');P([[4,16],[11,12],[21,12],[26,16],[21,20],[12,20]],'#a5c8cb');R(9,14,2,2,'#263740');R(12,11,9,1,'#e0eef0')
 }else if(id==='dust'){
  P([[5,23],[9,15],[15,11],[20,14],[27,23],[23,27],[8,27]],'#675c73');for(let i=0;i<13;i++){let x=8+(i*7)%17,y=17+(i*5)%9;R(x,y,2,1,i%2?'#c0acd4':'#9786ad')};R(15,5,2,7,'#ddd0f2');R(12,8,8,1,'#ddd0f2')
 }else{
  let main=({ore:'#89979d',iron:'#8e919a',gem:'#688cae',ember:'#c16a42',emberCore:'#d88848',frostShard:'#91bdcc',veilCrystal:'#877cae',rootamber:'#b28a51',warrensSeal:'#9b8d75',scrap:'#9a8b78'})[id]||'#9ca7a9';
  P([[3,19],[8,8],[17,4],[27,10],[30,21],[23,28],[10,27]],'#252831');P([[5,18],[10,9],[17,6],[25,11],[28,20],[21,25],[11,25]],main);
  P([[10,9],[17,6],[25,11],[18,15],[12,14]],'#c1c5c5');P([[18,15],[25,11],[28,20],[21,25],[17,21]],'#4c5661');R(10,17,3,2,main);
 }
 R(26,26,4,4,color);R(26,26,2,1,'#e9e1c7')
}
let materialView='all';
function materialsPanel(){
 let ingredients=materialStacks(),orbs=chaosMaterialRows(),allStacks=[...orbs,...ingredients],total=ingredients.filter(q=>q.id!=='scrap').reduce((a,b)=>a+b.count,0),stacks=allStacks.filter(q=>materialView==='all'||materialView==='orbs'&&q.orb||!q.orb&&(materialView==='raw'&&q.id.startsWith('raw_')||materialView==='cut'&&q.id.startsWith('cut_')||materialView==='fish'&&!!pondFishForMaterial(q.id,q.grade)||materialView==='other'&&!jewelKey(q.id)&&!pondFishForMaterial(q.id,q.grade)));
 let html=header('Material satchel')+'<div class="inv-layout" data-section="materials">'+inventoryNav('materials')+'<div class="inv-summary"><span>'+total+' ingredients</span><span>'+save.home.materials+' scrap</span><span>'+orbs.length+' / '+CHAOS_POUCH+' orbs</span></div><div class="inv-nav material-filter">'+[['all','All'],['raw','Raw stones'],['cut','Cut jewels'],['fish','Fish'],['orbs','Chaos Orbs'],['other','Other']].map(([id,name])=>'<button data-material-view="'+id+'" class="'+(materialView===id?'active':'')+'">'+name+'</button>').join('')+'</div><div id="matInspect" class="material-inspect" hidden></div><div class="inv-packhead"><strong>Crafting materials</strong><span>Tap a stack to inspect</span></div><div class="inv-scroll"><div class="inv-pack">'+stacks.map(q=>'<button type="button" class="inv-cell filled mat-cell" data-mat-stack="'+esc(q.key)+'" style="--rarity:'+q.color+'" aria-label="'+esc(q.name+' ×'+q.count)+'"><canvas width="32" height="32"></canvas><i>'+q.count+'</i></button>').join('')+Array.from({length:Math.max(0,Math.max(96,Math.ceil(stacks.length/8)*8)-stacks.length)},()=>'<div class="inv-cell empty mat-cell" aria-hidden="true"></div>').join('')+'</div></div><div class="foot"><button id="matCraft">Crafting</button><button id="matProvisions">Provisions</button><button id="matFishCook">Fish cookery</button></div><h3>Alchemy draughts</h3><p class="muted">'+(current==='dungeon'?(potionWait()?'Shared potion cooldown: '+formatWait(potionWait()):'Ready to use • 75s shared cooldown'):'Draughts can be consumed in the dungeon.')+'</p>';
 let pot=Object.entries(save.home.tonics).filter(([k,v])=>v>0);html+=pot.length?pot.map(([k,n])=>{let [id,r]=k.split(':'),grade=+r;return '<div class="item"><div><strong style="color:'+MATERIAL_GRADES[grade][1]+'">'+MATERIAL_GRADES[grade][0]+' '+TONICS[id].name+'</strong><small>'+TONICS[id].desc+' '+Math.round((id==='healing'?.15+.025*grade:.20+.03*grade)*100)+'% · ×'+n+'</small></div><button data-tonic="'+k+'" '+(!combatLocation()||potionWait()>0?'disabled':'')+'>Drink</button></div>'}).join(''):'<p class="muted">No draughts brewed.</p>';
 openPanel('materials',html+'</div>');closeButton();bindInventoryNav();$('matCraft').onclick=craftPanel;$('matProvisions').onclick=provisionsPanel;$('matFishCook').onclick=fishCookingPanel;document.querySelectorAll('[data-material-view]').forEach(b=>b.onclick=()=>{materialView=b.dataset.materialView;materialsPanel()});
 function inspectMaterial(q){
  let d=$('matInspect');if(!q||!d)return;d.hidden=false;if(q.orb){chaosMaterialInspect(q.orb,d);return}
  let fish=pondFishForMaterial(q.id,q.grade),room=fish?Math.max(0,FISH_POND_CAPACITY-pondCount()):0,amount=fish?Math.min(room,matCount(q.id,q.grade)):0;
  d.innerHTML='<strong style="color:'+q.color+'">'+esc(q.name)+'</strong><small>×'+q.count+' · '+esc(q.source)+(jewelKey(q.id)?" · "+esc(jewelBonusText(jewelKey(q.id),q.grade)):"")+'</small>'+
  (fish?'<small>Personal pond: '+pondCount()+' / '+FISH_POND_CAPACITY+'</small><div class="pond-send-actions"><button id="matPondSend" '+(!amount?'disabled':'')+'>Send to pond</button>'+(amount>1?'<button id="matPondSendAll">Send '+amount+'</button>':'')+'</div>':'')+(q.id==='talentFragment'?rootFragmentControls():'')+'<button id="matClose">Close</button>';
  $('matClose').onclick=()=>{d.hidden=true};
  if(q.id==='talentFragment'){rootBindCombine(()=>{materialsPanel();let updated=materialStacks().find(v=>v.key===q.key);if(updated)inspectMaterial(updated)})}
  if(fish){
   let send=n=>{if(placePondFish(fish.id,n)){notify(n===1?'Fish sent to your Hearth pond':n+' fish sent to your Hearth pond');materialsPanel();let updated=materialStacks().find(v=>v.key===q.key);if(updated)inspectMaterial(updated)}else notify(pondCount()>=FISH_POND_CAPACITY?'Your pond is full':'Unable to send fish')};
   $('matPondSend').onclick=()=>send(1);if($('matPondSendAll'))$('matPondSendAll').onclick=()=>send(amount)
  }
 }
 document.querySelectorAll('[data-mat-stack]').forEach(b=>{let q=stacks.find(q=>q.key===b.dataset.matStack);let c=b.querySelector('canvas').getContext('2d');if(q.orb)drawChaosOrb(c,{x:16,y:24,orb:q.orb});else materialIcon(c,q.id,q.color);b.onclick=()=>inspectMaterial(q)});
 document.querySelectorAll('[data-tonic]').forEach(b=>b.onclick=()=>{let [id,r]=b.dataset.tonic.split(':');if(useTonic(id,+r))closePanel();else materialsPanel()})
}
function reqHtml(req){return '<div class="requirement-list"><div class="material-line"><span>'+PROF_NAMES[req.job]+' skill</span><b class="'+(skillLevel(req.job)>=recipeSkill(req)?'req-ok':'req-missing')+'">'+skillLevel(req.job)+' / '+recipeSkill(req)+'</b></div>'+req.items.map(([id,r,n])=>'<div class="material-line"><span style="color:'+MATERIAL_GRADES[r][1]+'">'+esc(matLabel(id,r))+'</span><b class="'+(craftStockCount(id,r)>=n?'req-ok':'req-missing')+'">'+craftStockCount(id,r)+' / '+n+'</b></div>').join('')+(req.scrap?'<div class="material-line"><span>Salvaged scrap</span><b class="'+(craftScrapCount()>=req.scrap?'req-ok':'req-missing')+'">'+craftScrapCount()+' / '+req.scrap+'</b></div>':'')+'<div class="material-line"><span>Currency</span><b class="'+(player.gold>=req.gold?'req-ok':'req-missing')+'">'+coin(req.gold)+'</b></div></div>'}
let professionFilter='all',brewGrade=0;
function professionsPanel(filter=professionFilter){
 professionFilter=filter;let working=isHub(),html=header('Hearth professions')+'<div class="profession-banner"><b>'+coin(player.gold)+' · '+save.home.materials+' scrap</b><small>Recipes, exact-grade ingredients, currency and rescued craftsmen are required.</small></div><div class="foot"><button id="craftStock">Material satchel</button><button id="craftMastery">Mastery / refine</button><button id="craftFood">Provisions</button><button id="craftFish">Fish cookery</button></div><div class="profession-tabs"><button data-prof="all" class="'+(filter==='all'?'selected':'')+'">Overview</button>'+CRAFTSMEN.map(c=>'<button data-prof="'+c.id+'" class="'+(filter===c.id?'selected':'')+'">'+esc(c.job)+'</button>').join('')+'</div>';
 if(!working)html+='<p class="muted">Return inside the Hearth to craft.</p>';
 if(filter==='all'){html+='<h3>Craftsmen · '+save.home.craftsmen.length+' / '+CRAFTSMEN.length+'</h3>'+CRAFTSMEN.map(c=>'<div class="item"><div><strong>'+esc(c.name)+' · '+esc(c.job)+'</strong><small>'+esc(c.desc)+'</small></div><span class="badge">'+(c.id==='architect'?'Resident':save.home.craftsmen.includes(c.id)?'Rescued':'Missing')+'</span></div>').join('')+'<p class="muted">Missing craftsmen have a 5–7.5% chance per eligible dungeon floor. The outdoor grounds supply materials but never replace dungeon ingredients.</p>'}
 else {let craft=CRAFTSMEN.find(c=>c.id===filter);if(craft)html+='<h3>'+esc(craft.job)+'</h3><p class="muted">'+(save.home.craftsmen.includes(filter)?esc(craft.name)+' is at the Hearth.':'Find '+esc(craft.name)+' in the depths to unlock this station.')+'</p>'}
 if(filter==='jewel')html+='<button id="jewelWorkbench" class="primary">Gem cutting &amp; sockets</button>';
 if(filter==='alchemy'){
 html+='<label class="muted" for="brewGrade">Draught rarity</label><select id="brewGrade">'+MATERIAL_GRADES.map((m,i)=>'<option value="'+i+'" '+(i===brewGrade?'selected':'')+'>'+m[0]+'</option>').join('')+'</select>';
 for(let id of Object.keys(TONICS)){let req=tonicRequirements(id,brewGrade);html+='<div class="recipe-card"><div class="recipe-head"><strong style="color:'+MATERIAL_GRADES[brewGrade][1]+'">'+TONICS[id].name+'</strong><button data-brew="'+id+'" '+(!canCraft(req)?'disabled':'')+'>Brew</button></div><small>'+TONICS[id].desc+' '+Math.round((id==='healing'?.15+.025*brewGrade:.20+.03*brewGrade)*100)+'% • 75s shared cooldown</small>'+reqHtml(req)+'</div>'}
 }else{
 let list=uniqueBlueprints().filter(r=>r.classId===cl.id&&(filter==='all'||recipeJob(r)===filter));html+='<h3>Learned recipes · '+list.length+'</h3><p class="muted">Only recipes learned for the active dwarf are shown. Blueprints are permanent and scalable with your level, deepest floor and mastery. Select a lower forge level if desired. Equipment retains its 14 rarity tiers.</p>';
 html+=list.length?list.map(r=>{let level=Math.min(blueprintCap(r),forgeLevel||Infinity),req=gearRequirements(r,level);if(!req)return '';let ok=canCraft(req)&&player.bag.length<96;return '<div class="recipe-card"><div class="recipe-head"><div><strong style="color:'+RARITIES[r.rarity][1]+'">'+esc(r.name)+'</strong><small>Lv '+level+' · '+esc(CRAFTSMEN.find(c=>c.id===req.job).job)+'</small></div><button data-craft="'+esc(r.id)+'" '+(!ok?'disabled':'')+'>Craft</button></div>'+reqHtml(req)+'</div>'}).join(''):'<p class="muted">No matching recipes learned. Find rare recipes from dungeon enemies.</p>'
 }
 html+='<h3>Workshop options</h3><button id="vaultCraft">Shared vault crafting: '+(save.settings.vaultCraft?'ON':'OFF')+'</button><small>When enabled, Hearth crafting uses satchel supplies first, then banked ingredients and scrap.</small><button id="practiceTrade">Practice a profession / gemstone exchange</button>';if(filter!=='alchemy')html+='<label>Forge level (0 = highest allowed)</label><input type="number" min="0" max="'+player.maxFloor+'" id="forgeLevel" value="'+forgeLevel+'">';openPanel('craft',html);$('vaultCraft').onclick=()=>{save.settings.vaultCraft=!save.settings.vaultCraft;persist();professionsPanel(filter)};$('practiceTrade').onclick=workshopProgressPanel;if($('forgeLevel'))$('forgeLevel').onchange=()=>{forgeLevel=Math.max(0,Math.floor(+$('forgeLevel').value||0));professionsPanel(filter)};closeButton();$('craftStock').onclick=materialsPanel;$('craftMastery').onclick=professionProgressPanel;$('craftFood').onclick=provisionsPanel;$('craftFish').onclick=fishCookingPanel;if($('jewelWorkbench'))$('jewelWorkbench').onclick=()=>jewelPanel('cut');document.querySelectorAll('[data-prof]').forEach(b=>b.onclick=()=>professionsPanel(b.dataset.prof));
 if(filter==='alchemy'){$('brewGrade').onchange=()=>{brewGrade=clamp(+$('brewGrade').value,0,7);professionsPanel('alchemy')};document.querySelectorAll('[data-brew]').forEach(b=>b.onclick=()=>{brewTonic(b.dataset.brew,brewGrade);professionsPanel('alchemy')})}
 else document.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{let r=save.home.recipes.find(r=>r.id===b.dataset.craft);if(r)craftGear(r,Math.min(blueprintCap(r),forgeLevel||Infinity));professionsPanel(filter)})
}
