"use strict";
// Shared profession stock, original ingredient names, eight material grades.
const MATERIAL_GRADES=[
 ['Common','#b9b7b4',71.5],['Uncommon','#6cb765',21],['Rare','#6099e7',5.6],
 ['Superior','#45c8c6',1.45],['Epic','#ae79ef',.65],['Exalted','#e37fbf',.14],
 ['Legendary','#f0a142',.035],['Ancient','#d8b45a',.02]
];
const INGREDIENTS={
 iron:{name:'Deepiron fragment',source:'Dungeon stone creatures, armored foes and containers',icon:'◆'},
 hide:{name:'Cavern hide',source:'Dungeon beasts and containers',icon:'▧'},
 thread:{name:'Gloom silk',source:'Dungeon spiders, cultists and containers',icon:'≋'},
 bone:{name:'Runebone',source:'Dungeon undead, beasts and containers',icon:'✦'},
 ember:{name:'Forge ember',source:'Dungeon fire creatures, armored foes and containers',icon:'♦'},
 dust:{name:'Rune dust',source:'Dungeon magical creatures and containers',icon:'⁕'},
 seed:{name:'Barley seed',source:'Rare dungeon drops and outdoor shrubs',icon:'•'},
 ore:{name:'Mountain ore',source:'Hearth grounds mining veins',icon:'◈'},
 gem:{name:'Uncut gemstone',source:'Hearth grounds mining veins (rare)',icon:'◇'},
 sage:{name:'Mountain sage',source:'Hearth grounds herb patches',icon:'❧'},
 root:{name:'Emberroot',source:'Hearth grounds shrubs',icon:'❧'},
 bloom:{name:'Moonpetal',source:'Hearth grounds herb patches',icon:'✿'},
 fish:{name:'Silverfin',source:'Hearth grounds fishing ponds (bait required)',icon:'≈'},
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
const CRAFT_RESCUE_RATE=floor=>Math.min(.020,.012+Math.max(0,floor-1)*.00008);
const NODE_TIMERS={herb:25*60e3,ore:55*60e3,pond:40*60e3};
function normalizeProfessions(s){
 let h=s.home;
 if(!h.ingredients||typeof h.ingredients!=='object'||Array.isArray(h.ingredients))h.ingredients={};
 if(!h.tonics||typeof h.tonics!=='object'||Array.isArray(h.tonics))h.tonics={};
 if(!h.grounds||typeof h.grounds!=='object'||Array.isArray(h.grounds))h.grounds={};
 if(!h.grounds.nodes||typeof h.grounds.nodes!=='object'||Array.isArray(h.grounds.nodes))h.grounds.nodes={};
 if(!h.grounds.plots||typeof h.grounds.plots!=='object'||Array.isArray(h.grounds.plots))h.grounds.plots={};
 for(let [k,v] of Object.entries(h.ingredients))if(!validStockKey(k,INGREDIENTS)||!Number.isSafeInteger(v)||v<0)delete h.ingredients[k];
 for(let [k,v] of Object.entries(h.tonics))if(!validStockKey(k,TONICS)||!Number.isSafeInteger(v)||v<0)delete h.tonics[k];
 for(let [k,v] of Object.entries(h.grounds.nodes))if(!Number.isFinite(v)||v<0)delete h.grounds.nodes[k];
 for(let [k,v] of Object.entries(h.grounds.plots))if(!v||!Number.isInteger(v.grade)||v.grade<0||v.grade>7||!Number.isFinite(v.ready)||v.ready<0)delete h.grounds.plots[k];
 return s
}
function validStockKey(k,defs){let [id,r,extra]=k.split(':');return Object.hasOwn(defs,id)&&/^[0-7]$/.test(r||'')&&extra===undefined}
function matKey(id,grade){return id+':'+grade}
function matCount(id,grade){return save.home.ingredients[matKey(id,grade)]||0}
function addMat(id,grade,n=1){if(!Object.hasOwn(INGREDIENTS,id)||!Number.isInteger(grade)||grade<0||grade>7||!Number.isSafeInteger(n)||n<1)return false;let key=matKey(id,grade);save.home.ingredients[key]=Math.min(Number.MAX_SAFE_INTEGER,matCount(id,grade)+n);return true}
function useMat(id,grade,n){if(matCount(id,grade)<n)return false;let k=matKey(id,grade);save.home.ingredients[k]-=n;if(!save.home.ingredients[k])delete save.home.ingredients[k];return true}
function matLabel(id,grade){return MATERIAL_GRADES[grade][0]+' '+INGREDIENTS[id].name}
function rollMatGrade(boost=0,random=Math.random){let weights=MATERIAL_GRADES.map((m,i)=>m[2]*(i>=2?1+Math.min(12,Math.max(0,boost))*(i*.32):1)),v=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){v-=weights[i];if(v<=0)return i}return 7}
function dungeonIngredient(source,e=null){
 let tier=e?ENEMIES[e.type].tier:0,odds=source==='enemy'?[.027,.045,.085,.27][tier]:({barrel:.018,cache:.045,chest:.085})[source]||0;
 if(e&&tier>=2&&Math.random()<(tier===3?.22:.065))return {ingredient:REGION_REAGENTS[regionIndex(player.floor)],grade:Math.min(7,rollMatGrade(Math.min(9,player.floor*.08)+(tier===3?2.8:1.2))),amount:1};if(Math.random()>=odds)return false;
 let pool=DUNGEON_MATS.slice();
 if(e){let shape=ENEMIES[e.type].shape;let bias=['golem','beetle','dwarf'].includes(shape)?['iron','ember']:['spider','grub'].includes(shape)?['thread','hide']:['wolf','rat','bat'].includes(shape)?['hide','bone']:['undead','skeleton'].includes(shape)?['bone','dust']:['hood','wisp','imp'].includes(shape)?['dust','ember']:['thread','bone'];pool=pool.concat(bias,bias,bias)}
 pool=pool.concat(Array(5).fill(REGIONS[regionIndex(player.floor)].mat));let id=pick(pool),grade=rollMatGrade(Math.min(8,player.floor*.055)*(tier===3?2.0:tier===2?1.3:.5)+(tier===3?3:tier===2?1:0));return {ingredient:id,grade,amount:1}
}
function maybeDropIngredient(x,y,source,e=null){let m=dungeonIngredient(source,e);if(m){drop(x,y,'ingredient',m);return true}return false}
function recipeJob(r){let c=CLASSES.find(c=>c.id===r.classId);if(!c)return null;
 if(['Ring I','Ring II','Necklace','Relic'].includes(r.slot))return 'jewel';
 if(r.slot==='Weapon'||r.slot==='Off-hand'&&c.id!=='cleric')return 'smith';
 if(r.slot==='Cloak'||r.slot==='Off-hand'&&c.id==='cleric')return 'tailor';
 return c.armor==='Heavy'?'smith':c.armor==='Leather'?'leather':'tailor'
}
// Higher-tier recipes demand exact higher-grade ingredients. Scrap is intentionally
// only a supplementary requirement, never a substitute for a dungeon drop.
function gearRequirements(r){
 let grade=MAT_GEAR_TIER[r.rarity]??0,job=recipeJob(r),level=Math.max(1,r.level||1),n=2+Math.floor(r.rarity/3)+Math.floor((level-1)/18),extra=1+Math.floor(r.rarity/4)+Math.floor((level-1)/30),items;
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
function canCraft(req){return !!req&&current==='home'&&save.home.craftsmen.includes(req.job)&&skillLevel(req.job)>=recipeSkill(req)&&player.gold>=req.gold&&save.home.materials>=req.scrap&&req.items.every(([id,r,n])=>matCount(id,r)>=n)}
function payCraft(req){if(!canCraft(req))return false;for(let [id,r,n] of req.items)useMat(id,r,n);save.home.materials-=req.scrap;player.gold-=req.gold;return true}
function craftGear(r){
 if(!r||!save.home.recipes.includes(r)||r.classId!==cl.id||player.bag.length>=96||!slots(cl).includes(r.slot)||!Number.isInteger(r.rarity)||r.rarity<0||r.rarity>13)return false;
 let req=gearRequirements(r);if(!canCraft(req))return false;let item=makeItem(r.level,r.rarity,r.slot);if(!payCraft(req))return false;player.bag.push(item);player.stats.crafted++;trainProf(req.job,Math.max(1,Math.min(4,2+Math.floor(r.rarity/4))));persist();notify('Forged: '+item.name);return true
}
function brewTonic(id,grade){
 if(!Object.hasOwn(TONICS,id)||!Number.isInteger(grade)||grade<0||grade>7)return false;let req=tonicRequirements(id,grade);if(!payCraft(req))return false;
 let k=matKey(id,grade);save.home.tonics[k]=(save.home.tonics[k]||0)+1;player.stats.crafted++;trainProf('alchemy',2+Math.floor(grade/2));persist();notify('Brewed '+TONICS[id].name);return true
}
function potionWait(now=Date.now()){return Math.max(0,(player.nextPotionAt||0)-now)}
function useTonic(id,grade,now=Date.now()){
 let k=matKey(id,grade);if(!Object.hasOwn(TONICS,id)||!Number.isInteger(grade)||grade<0||grade>7||!save.home.tonics[k]||current!=='dungeon'||potionWait(now)>0)return false;
 let st=stat();if(id==='healing'){if(player.hp>=st.hp)return false;healHero(st.hp*(.15+.025*grade))}
 else{if(player.energy>=st.maxEnergy&&(!usesMana()||player.mana>=st.mana))return false;let pct=.20+.03*grade;player.energy=Math.min(st.maxEnergy,player.energy+st.maxEnergy*pct);player.mana=Math.min(st.mana,(player.mana||0)+st.mana*pct)}
 if(--save.home.tonics[k]===0)delete save.home.tonics[k];player.nextPotionAt=now+75e3;persist();notify(TONICS[id].name+' consumed');return true
}
function formatWait(ms){let n=Math.ceil(Math.max(0,ms)/1000),h=Math.floor(n/3600),m=Math.floor(n/60)%60,s=n%60;return h?h+'h '+m+'m':m?m+'m '+s+'s':s+'s'}
function materialsPanel(){let total=Object.values(save.home.ingredients).reduce((a,b)=>a+b,0);
 let html=header('Material satchel')+'<div class="profession-banner"><b>'+total+' ingredients · '+save.home.materials+' salvaged scrap</b><small>Shared among your dwarves. Kept separately from the equipment pack.</small></div><div class="foot"><button id="matBack">Inventory</button><button id="matCraft" class="primary">Crafting</button><button id="matProvisions">Provisions</button></div><h3>Alchemy draughts</h3><p class="muted">'+(current==='dungeon'?(potionWait()?'Shared potion cooldown: '+formatWait(potionWait()):'Ready to use • 75s shared cooldown'):'Draughts can be consumed in the dungeon.')+'</p>';
 let pot=Object.entries(save.home.tonics).filter(([k,v])=>v>0);html+=pot.length?pot.map(([k,n])=>{let [id,r]=k.split(':'),grade=+r;return '<div class="item"><div><strong style="color:'+MATERIAL_GRADES[grade][1]+'">'+MATERIAL_GRADES[grade][0]+' '+TONICS[id].name+'</strong><small>'+TONICS[id].desc+' '+Math.round((id==='healing'?.15+.025*grade:.20+.03*grade)*100)+'% · ×'+n+'</small></div><button data-tonic="'+k+'" '+(current!=='dungeon'||potionWait()>0?'disabled':'')+'>Drink</button></div>'}).join(''):'<p class="muted">No draughts brewed.</p>';
 html+='<h3>Ingredient stock</h3><div class="material-grid">'+Object.entries(INGREDIENTS).map(([id,d])=>{let rows=MATERIAL_GRADES.map((m,r)=>({m,r,n:matCount(id,r)})).filter(x=>x.n);return '<div class="material-card"><strong>'+d.icon+' '+esc(d.name)+'</strong><small>'+esc(d.source)+'</small>'+(rows.length?rows.map(x=>'<div class="material-line"><span style="color:'+x.m[1]+'">'+x.m[0]+'</span><b>×'+x.n+'</b></div>').join(''):'<span class="muted">None collected</span>')+'</div>'}).join('')+'</div>';
 openPanel('materials',html);closeButton();$('matBack').onclick=()=>gearPanel();$('matCraft').onclick=()=>craftPanel();$('matProvisions').onclick=provisionsPanel;document.querySelectorAll('[data-tonic]').forEach(b=>b.onclick=()=>{let [id,r]=b.dataset.tonic.split(':');if(useTonic(id,+r)){closePanel()}else{materialsPanel()}})
}
function reqHtml(req){return '<div class="requirement-list"><div class="material-line"><span>'+PROF_NAMES[req.job]+' skill</span><b class="'+(skillLevel(req.job)>=recipeSkill(req)?'req-ok':'req-missing')+'">'+skillLevel(req.job)+' / '+recipeSkill(req)+'</b></div>'+req.items.map(([id,r,n])=>'<div class="material-line"><span style="color:'+MATERIAL_GRADES[r][1]+'">'+esc(matLabel(id,r))+'</span><b class="'+(matCount(id,r)>=n?'req-ok':'req-missing')+'">'+matCount(id,r)+' / '+n+'</b></div>').join('')+(req.scrap?'<div class="material-line"><span>Salvaged scrap</span><b class="'+(save.home.materials>=req.scrap?'req-ok':'req-missing')+'">'+save.home.materials+' / '+req.scrap+'</b></div>':'')+'<div class="material-line"><span>Currency</span><b class="'+(player.gold>=req.gold?'req-ok':'req-missing')+'">'+coin(req.gold)+'</b></div></div>'}
let professionFilter='all',brewGrade=0;
function professionsPanel(filter=professionFilter){
 professionFilter=filter;let working=current==='home',html=header('Hearth professions')+'<div class="profession-banner"><b>'+coin(player.gold)+' · '+save.home.materials+' scrap</b><small>Recipes, exact-grade ingredients, currency and rescued craftsmen are required.</small></div><div class="foot"><button id="craftStock">Material satchel</button><button id="craftMastery">Mastery / refine</button><button id="craftFood">Provisions</button></div><div class="profession-tabs"><button data-prof="all" class="'+(filter==='all'?'selected':'')+'">Overview</button>'+CRAFTSMEN.map(c=>'<button data-prof="'+c.id+'" class="'+(filter===c.id?'selected':'')+'">'+esc(c.job)+'</button>').join('')+'</div>';
 if(!working)html+='<p class="muted">Return inside the Hearth to craft.</p>';
 if(filter==='all'){html+='<h3>Craftsmen · '+save.home.craftsmen.length+' / '+CRAFTSMEN.length+'</h3>'+CRAFTSMEN.map(c=>'<div class="item"><div><strong>'+esc(c.name)+' · '+esc(c.job)+'</strong><small>'+esc(c.desc)+'</small></div><span class="badge">'+(save.home.craftsmen.includes(c.id)?'Rescued':'Missing')+'</span></div>').join('')+'<p class="muted">All craftspeople are exceptionally rare dungeon discoveries. The outdoor grounds supply materials but never replace dungeon ingredients.</p>'}
 else {let craft=CRAFTSMEN.find(c=>c.id===filter);if(craft)html+='<h3>'+esc(craft.job)+'</h3><p class="muted">'+(save.home.craftsmen.includes(filter)?esc(craft.name)+' is at the Hearth.':'Find '+esc(craft.name)+' in the depths to unlock this station.')+'</p>'}
 if(filter==='alchemy'){
 html+='<label class="muted" for="brewGrade">Draught rarity</label><select id="brewGrade">'+MATERIAL_GRADES.map((m,i)=>'<option value="'+i+'" '+(i===brewGrade?'selected':'')+'>'+m[0]+'</option>').join('')+'</select>';
 for(let id of Object.keys(TONICS)){let req=tonicRequirements(id,brewGrade);html+='<div class="recipe-card"><div class="recipe-head"><strong style="color:'+MATERIAL_GRADES[brewGrade][1]+'">'+TONICS[id].name+'</strong><button data-brew="'+id+'" '+(!canCraft(req)?'disabled':'')+'>Brew</button></div><small>'+TONICS[id].desc+' '+Math.round((id==='healing'?.15+.025*brewGrade:.20+.03*brewGrade)*100)+'% • 75s shared cooldown</small>'+reqHtml(req)+'</div>'}
 }else{
 let list=save.home.recipes.filter(r=>r.classId===cl.id&&(filter==='all'||recipeJob(r)===filter));html+='<h3>Learned recipes · '+list.length+'</h3><p class="muted">Only recipes learned for the active dwarf are shown. Each requires the exact listed grade; equipment retains its 14 rarity tiers.</p>';
 html+=list.length?list.map(r=>{let req=gearRequirements(r);if(!req)return '';let ok=canCraft(req)&&player.bag.length<96;return '<div class="recipe-card"><div class="recipe-head"><div><strong style="color:'+RARITIES[r.rarity][1]+'">'+esc(r.name)+'</strong><small>Lv '+r.level+' · '+esc(CRAFTSMEN.find(c=>c.id===req.job).job)+'</small></div><button data-craft="'+esc(r.id)+'" '+(!ok?'disabled':'')+'>Craft</button></div>'+reqHtml(req)+'</div>'}).join(''):'<p class="muted">No matching recipes learned. Find rare recipes from dungeon enemies.</p>'
 }
 openPanel('craft',html);closeButton();$('craftStock').onclick=materialsPanel;$('craftMastery').onclick=professionProgressPanel;$('craftFood').onclick=provisionsPanel;document.querySelectorAll('[data-prof]').forEach(b=>b.onclick=()=>professionsPanel(b.dataset.prof));
 if(filter==='alchemy'){$('brewGrade').onchange=()=>{brewGrade=clamp(+$('brewGrade').value,0,7);professionsPanel('alchemy')};document.querySelectorAll('[data-brew]').forEach(b=>b.onclick=()=>{brewTonic(b.dataset.brew,brewGrade);professionsPanel('alchemy')})}
 else document.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{let r=save.home.recipes.find(r=>r.id===b.dataset.craft);craftGear(r);professionsPanel(filter)})
}
