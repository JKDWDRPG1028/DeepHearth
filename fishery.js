"use strict";
// Thirty individually collectible species. A species has a natural rarity,
// rather than eight interchangeable grades. The older Silverfin ingredient
// remains available for all pre-existing potion and provision recipes.
const FISH_SPECIES=[
 ['brook_dace','Brook Dace',0,10,'minnow','#8a9da2','stripe','Crisp-fried Dace','resource','grain'],
 ['reed_perch','Reed Perch',0,14,'perch','#84976b','bars','Sage-roasted Perch','health','sage'],
 ['copper_minnow','Copper Minnow',0,9,'minnow','#ae784f','spots','Copper Minnow Skewers','balanced','grain'],
 ['stone_carp','Stone Carp',0,17,'carp','#9a9483','scales','Stone Carp Stew','health','root'],
 ['river_char','River Char',0,15,'trout','#788f9f','spots','Herbed River Char','balanced','sage'],
 ['moss_loach','Moss Loach',0,12,'eel','#74825c','bars','Moss Loach Broth','resource','root'],
 ['amber_bream','Amber Bream',1,15,'carp','#c19b56','scales','Amber Bream Chowder','health','grain'],
 ['pinescale_trout','Pinescale Trout',1,17,'trout','#637f77','spots','Pinescale Roast','balanced','sage'],
 ['cinder_goby','Cinder Goby',1,11,'perch','#ab6b4c','bars','Ember Goby Skewers','resource','root'],
 ['glacier_smelt','Glacier Smelt',1,13,'minnow','#80a7b9','stripe','Glacier Smelt Soup','resource','sage'],
 ['cave_whisker','Cave Whisker',1,19,'catfish','#807b9a','spots','Cave Whisker Potpie','health','grain'],
 ['runefin_pike','Runefin Pike',2,21,'pike','#638da8','runes','Runefin Pike Roast','health','sage'],
 ['moon_gudgeon','Moon Gudgeon',2,13,'perch','#839cd0','runes','Moon Gudgeon Bouillon','resource','root'],
 ['crystal_koi','Crystal Koi',2,18,'carp','#7697bd','scales','Crystal Koi Sashimi','balanced','sage'],
 ['frostlamp_angler','Frostlamp Angler',2,18,'angler','#6e8ca9','lantern','Frostlamp Chowder','health','grain'],
 ['mistfin_eel','Mistfin Eel',2,23,'eel','#7984a9','stripe','Mistfin Eel Rolls','resource','grain'],
 ['sapphire_ray','Sapphire Ray',3,22,'ray','#4e8b99','spots','Sapphire Ray Fillet','balanced','root'],
 ['rimeback_salmon','Rimeback Salmon',3,24,'trout','#91b7bc','bars','Rimeback Salmon Roast','health','sage'],
 ['kelp_veil','Kelpveil Butterflyfish',3,16,'perch','#55b39b','runes','Kelpveil Leaf Wraps','resource','sage'],
 ['mirrorcarp','Mirrorcarp',3,20,'carp','#a1c6c3','scales','Mirrorcarp Soup','balanced','grain'],
 ['void_grouper','Void Grouper',4,25,'perch','#594e83','runes','Void Grouper Stew','health','root'],
 ['lavalight_koi','Lavalight Koi',4,22,'carp','#c07550','spots','Lavalight Koi Roast','balanced','root'],
 ['nightglass_eel','Nightglass Eel',4,29,'eel','#56456b','runes','Nightglass Noodles','resource','grain'],
 ['starwhisker','Starwhisker Catfish',4,26,'catfish','#7961a1','spots','Starwhisker Casserole','health','sage'],
 ['dreamveil_ray','Dreamveil Ray',5,27,'ray','#9a6094','runes','Dreamveil Ray Consommé','resource','bloom'],
 ['bloodmoon_angler','Bloodmoon Angler',5,25,'angler','#975371','lantern','Bloodmoon Angler Roast','health','root'],
 ['astral_salmon','Astral Salmon',5,28,'trout','#a185bb','stripe','Astral Salmon Banquet','balanced','sage'],
 ['sunforge_sturgeon','Sunforge Sturgeon',6,31,'pike','#bb8e50','runes','Sunforge Sturgeon Feast','health','root'],
 ['stormcrown_dragonfish','Stormcrown Dragonfish',6,32,'eel','#7b96af','runes','Stormcrown Dragonfish Stew','resource','bloom'],
 ['yggdrasil_leviathan','Yggdrasil Leviathan',7,35,'pike','#a8a268','runes','Feast of the World Tree','balanced','bloom']
].map(([key,name,grade,size,shape,base,pattern,dish,kind,reagent],i)=>({id:'fish_'+key,key,name,grade,size,shape,base,pattern,dish,kind,reagent,index:i}));
// One new lake-exclusive species in each of the eight established grades.
const LAKE_FISH_SPECIES=[
 ['lake_willow_dace','Willow Dace',0,12,'minnow','#91a883','stripe','Willow Dace Crisp','resource','grain'],
 ['lake_amber_perch','Amberlake Perch',1,16,'perch','#b5a35c','bars','Amberlake Perch Roast','health','sage'],
 ['lake_copper_pike','Coppercrest Pike',2,22,'pike','#a77754','spots','Coppercrest Pike Stew','balanced','root'],
 ['lake_moon_trout','Moonveil Trout',3,23,'trout','#80acbe','scales','Moonveil Trout Roast','balanced','sage'],
 ['lake_rune_eel','Gloamrune Eel',4,27,'eel','#7978ac','runes','Gloamrune Eel Broth','resource','bloom'],
 ['lake_glimmer_ray','Glimmerwing Ray',5,29,'ray','#80c9bf','spots','Glimmerwing Ray Fillet','health','root'],
 ['lake_sun_sturgeon','Crown of the Deep',6,32,'pike','#bc9c57','runes','Crown of the Deep Feast','health','grain'],
 ['lake_norn_leviathan','Nornwater Leviathan',7,37,'eel','#a9b5cf','runes','Nornwater Banquet','balanced','bloom']
].map(([key,name,grade,size,shape,base,pattern,dish,kind,reagent],i)=>({id:'fish_'+key,key,name,grade,size,shape,base,pattern,dish,kind,reagent,index:30+i,lakeOnly:true}));
FISH_SPECIES.push(...LAKE_FISH_SPECIES);
const FISH_BY_ID=new Map(FISH_SPECIES.map(d=>[d.id,d])), FISH_BY_GRADE=Array.from({length:8},(_,g)=>FISH_SPECIES.filter(d=>d.grade===g&&!d.lakeOnly));
// Silverfin is the original generic fish ingredient, also still caught by
// both fishing systems. Each grade is visually distinct and safely reversible.
const POND_FISH_SPECIES=[...FISH_SPECIES,...Array.from({length:8},(_,grade)=>({id:'pond_silverfin_'+grade,materialId:'fish',name:'Silverfin',grade,size:13+grade*2,shape:'trout',base:'#91b4bd',pattern:'scales',index:38+grade}))];
const POND_FISH_BY_ID=new Map(POND_FISH_SPECIES.map(d=>[d.id,d]));
function pondFishForMaterial(id,grade){const d=POND_FISH_BY_ID.get(id==='fish'?'pond_silverfin_'+grade:id);return d?.grade===grade?d:null}
const FISH_WEIGHTS=[44,29,15,7,3,1.2,.55,.25],FISH_POND_CAPACITY=200;
const FISH_POND_ROOM={x:16,y:54,w:12,h:11},FISH_POND_TILES={x:18,y:56,w:8,h:7};
function fishMealPower(d){let g=d.grade;return {health:d.kind==='health'?.15+.022*g:d.kind==='balanced'?.09+.013*g:0,resource:d.kind==='resource'?.20+.027*g:d.kind==='balanced'?.13+.017*g:0}}
for(let d of FISH_SPECIES){
 INGREDIENTS[d.id]={name:d.name,source:d.lakeOnly?'Exclusive to the Lake of the Forgotten • display or cook.':'Caught with bait • live display at the Hearth pond or cook a learned recipe.',icon:'fish',fixedGrade:d.grade};
 let p=fishMealPower(d),desc=[p.health?'Restores '+Math.round(p.health*100)+'% health':'',p.resource?'Restores '+Math.round(p.resource*100)+'% energy and mana':'','3 minutes of +10% regeneration'].filter(Boolean).join(' · ');
 PROVISIONS['dish_'+d.key]={name:d.dish,desc,items:[[d.id,d.grade,1],[d.reagent,0,1]],gold:30+15*d.grade+5*d.grade*d.grade,prof:'cooking',fishDish:d.id};
}
function normalizeFishery(s){
 let h=s.home;h.fishRecipes??=[];h.fishPond??={};return s
}
function validFisherySave(s){
 let h=s.home;if(!h)return false;
 if(h.fishRecipes!=null&&(!Array.isArray(h.fishRecipes)||new Set(h.fishRecipes).size!==h.fishRecipes.length||!h.fishRecipes.every(id=>FISH_BY_ID.has(id))))return false;
 if(h.fishPond!=null&&(!h.fishPond||typeof h.fishPond!=='object'||Array.isArray(h.fishPond)||Object.entries(h.fishPond).some(([id,n])=>!POND_FISH_BY_ID.has(id)||!Number.isSafeInteger(n)||n<=0||n>FISH_POND_CAPACITY)||Object.values(h.fishPond).reduce((a,b)=>a+b,0)>FISH_POND_CAPACITY))return false;
 for(let p of Object.values(s.chars||{})){let b=p.fishingSkills;if(b==null)continue;
  let c=CLASSES.find(q=>q.id===p.classId);
  if(!c||!b||typeof b!=='object'||Array.isArray(b)||Object.entries(b).some(([k,v])=>!eligibleStats(c).includes(k)||!Number.isSafeInteger(v)||v<1)||Object.values(b).reduce((n,v)=>n+v,0)>(p.stats?.fish||0))return false
 }
 for(let [key,n] of Object.entries(h.ingredients||{})){let [id,g]=key.split(':');if(FISH_BY_ID.has(id)&&(!validStockKey(key,INGREDIENTS)||!Number.isSafeInteger(n)||n<0))return false}
 for(let [key,n] of Object.entries(h.provisions||{})){if(key.startsWith('dish_')&&(!PROVISIONS[key]?.fishDish||!Number.isSafeInteger(n)||n<0))return false}
 return true
}
function rollFish(depth=1,random=Math.random){
 let progress=clamp((skillLevel('fishing')-1)/299*.7+clamp((depth-1)/100,0,1)*.3,0,1),
 weights=FISH_WEIGHTS.map((w,i)=>w*(1+progress*Math.max(0,i-2)*.32)),v=random()*weights.reduce((a,b)=>a+b,0),g=7;
 for(let i=0;i<8;i++){v-=weights[i];if(v<0){g=i;break}}
 let pool=FISH_BY_GRADE[g];return pool[Math.min(pool.length-1,Math.floor(random()*pool.length))]
}
function unknownFishRecipes(){return FISH_SPECIES.filter(d=>!d.lakeOnly&&!save.home.fishRecipes.includes(d.id))}
function fishRecipeKnown(id){return save.home.fishRecipes.includes(id)}
function learnFishRecipe(id,announce=true){
 let d=FISH_BY_ID.get(id);if(!d||fishRecipeKnown(id))return false;
 save.home.fishRecipes.push(id);let msg='Cooking recipe learned: '+d.dish;log(msg,MATERIAL_GRADES[d.grade][1]);if(announce)notify(msg,4);return true
}
function findFishRecipe(random=Math.random,preferred=null){
 let list=unknownFishRecipes();if(!list.length)return null;
 if(preferred&&!preferred.lakeOnly&&!fishRecipeKnown(preferred.id)&&random()<.35)return preferred;
 return list[Math.min(list.length-1,Math.floor(random()*list.length))]
}
function maybeDropFishRecipe(x,y,source,tier=0,random=Math.random){
 if(current!=='dungeon'||scene.secretKind||scene.arena||scene.home)return false;
 let chance=source==='chest'?.025:source==='cache'?.012:source==='enemy'?[.003,.005,.009,.035][tier]||.003:0;
 if(!chance||random()>=chance)return false;
 let d=findFishRecipe(random);if(!d)return false;drop(x,y,'fishRecipe',{fishId:d.id});return true
}
function landFishSpecies(f,random=Math.random){
 let d=rollFish(f.outdoor?player.maxFloor:scene.floor,random);
 if(!addMat(d.id,d.grade))return null;
 let msg=matLabel(d.id,d.grade);log('Caught '+msg,MATERIAL_GRADES[d.grade][1]);let recipe=null;
 if(random()<.065){recipe=findFishRecipe(random,d);if(recipe)learnFishRecipe(recipe.id,false)}
 let prior=$('notice').textContent||'';notify('Caught '+msg+(recipe?'\nRecipe learned: '+recipe.dish:'')+(prior?'\n'+prior:''),4);
 return d
}
function pondCount(){return Object.values(save.home.fishPond).reduce((a,b)=>a+b,0)}
function pondBounds(p){return {left:p.x-p.w/2,top:p.y-p.h/2,right:p.x+p.w/2,bottom:p.y+p.h/2}}
function pondDistance(p,a){if(p.river)return riverDistance(p,a);let b=pondBounds(p);return Math.hypot(a.x-clamp(a.x,b.left,b.right),a.y-clamp(a.y,b.top,b.bottom))}
function fishPondProp(){return current==='home'&&scene?.props.find(p=>p.type==='hearthPond')}
function pondAccessible(){let p=fishPondProp();return !!p&&!!player&&pondDistance(p,player)<52}
// The personal Hearth pond is shared across the player's dwarves just like
// the material satchel. Sending from the satchel does not require travel.
function placePondFish(id,amount=1){
 let d=POND_FISH_BY_ID.get(id);
 if(!player||loadWarning||frameFault||!d||!Number.isSafeInteger(amount)||amount<1||pondCount()+amount>FISH_POND_CAPACITY||matCount(d.materialId||id,d.grade)<amount)return false;
 if(!useMat(d.materialId||id,d.grade,amount))return false;
 save.home.fishPond[id]=(save.home.fishPond[id]||0)+amount;persist();return true
}
function returnPondFish(id,amount=1){
 let d=POND_FISH_BY_ID.get(id),n=save.home.fishPond[id]||0;
 if(!d||!pondAccessible()||!Number.isSafeInteger(amount)||amount<1||n<amount||matCount(d.materialId||id,d.grade)>Number.MAX_SAFE_INTEGER-amount)return false;
 if(!addMat(d.materialId||id,d.grade,amount))return false;
 if(n===amount)delete save.home.fishPond[id];else save.home.fishPond[id]=n-amount;persist();return true
}
function fishPondPanel(){
 if(!pondAccessible()){notify('Walk up to the Rune-water');return}
 let displayed=pondCount(),html=header('Rune-water Pond')+'<div class="profession-banner"><b>'+displayed+' / '+FISH_POND_CAPACITY+' fish</b><small>Retrieve any displayed fish. Send new fish from the Materials inventory, wherever you are.</small></div>';
 let list=POND_FISH_SPECIES.filter(d=>save.home.fishPond[d.id]>0);
 html+=list.length?list.map(d=>{let p=save.home.fishPond[d.id];return '<div class="fish-row" style="--fish-color:'+MATERIAL_GRADES[d.grade][1]+'"><canvas width="48" height="36" data-fish-icon="'+d.id+'"></canvas><div><b>'+esc(d.name)+'</b><small>'+MATERIAL_GRADES[d.grade][0]+' · Pond '+p+'</small></div><div class="fish-row-actions"><button data-pond-return="'+d.id+'">Retrieve</button>'+(p>1?'<button data-pond-return-all="'+d.id+'">All '+p+'</button>':'')+'</div></div>'}).join(''):'<p class="muted">No fish on display. Send fish from your Materials inventory.</p>';
 openPanel('fishpond',html);closeButton();
 document.querySelectorAll('[data-pond-return]').forEach(b=>b.onclick=()=>{if(!returnPondFish(b.dataset.pondReturn))notify('Could not retrieve fish');fishPondPanel()});
 document.querySelectorAll('[data-pond-return-all]').forEach(b=>b.onclick=()=>{let id=b.dataset.pondReturnAll;if(!returnPondFish(id,save.home.fishPond[id]||0))notify('Could not retrieve fish');fishPondPanel()});paintFishIcons()
}
function fishCookingPanel(){
 let n=save.home.fishRecipes.length,html=header('Fish cookery')+'<div class="profession-banner"><b>'+n+' / '+FISH_SPECIES.length+' recipes discovered</b><small>Discover recipes by fishing or finding cooking scrolls in the depths. Each plate uses one specific fish plus a common ingredient and copper. Meals share the existing provision cooldown.</small></div>';
 let unlocked=FISH_SPECIES.filter(d=>fishRecipeKnown(d.id)),locked=FISH_SPECIES.filter(d=>!fishRecipeKnown(d.id));
 html+=unlocked.length?unlocked.map(d=>{let id='dish_'+d.key,p=PROVISIONS[id],owned=save.home.provisions[id]||0;return '<div class="recipe-card fish-recipe" style="--fish-color:'+MATERIAL_GRADES[d.grade][1]+'"><div class="fish-row"><canvas width="48" height="36" data-fish-icon="'+d.id+'"></canvas><div><b>'+esc(p.name)+'</b><small>'+MATERIAL_GRADES[d.grade][0]+' · Prepared ×'+owned+'</small></div></div><small>'+p.desc+'</small><small>'+p.items.map(([k,g,n])=>craftStockCount(k,g)+'/'+n+' '+esc(matLabel(k,g))).join(' · ')+' · '+coin(p.gold)+'</small><div class="foot"><button data-cook-fish="'+id+'" '+(!canMakeProvision(id)?'disabled':'')+'>Cook</button><button data-eat-fish="'+id+'" '+(!owned?'disabled':'')+'>Eat</button></div></div>'}).join(''):'<p class="muted">No fish recipes learned yet.</p>';
 if(locked.length)html+='<details class="fish-locked"><summary>Undiscovered recipes ('+locked.length+')</summary>'+locked.map(d=>'<div class="item"><span style="color:'+MATERIAL_GRADES[d.grade][1]+'">'+esc(d.dish)+'</span><small>'+esc(d.name)+'</small></div>').join('')+'</details>';
 openPanel('fishcook',html+'<div class="foot"><button id="fishBack">Provisions</button></div>');closeButton();$('fishBack').onclick=provisionsPanel;
 document.querySelectorAll('[data-cook-fish]').forEach(b=>b.onclick=()=>{makeProvision(b.dataset.cookFish);fishCookingPanel()});
 document.querySelectorAll('[data-eat-fish]').forEach(b=>b.onclick=()=>{if(eatProvision(b.dataset.eatFish))closePanel();else{notify('Cannot eat this meal now');fishCookingPanel()}});paintFishIcons()
}
function paintFishIcons(){document.querySelectorAll('[data-fish-icon]').forEach(b=>{let d=POND_FISH_BY_ID.get(b.dataset.fishIcon),c=b.getContext('2d');c.clearRect(0,0,48,36);drawSpeciesFish(c,d,24,18,0,1.2,0,true)})}
function drawSpeciesFish(c,d,x,y,angle=0,scale=1,t=0,icon=false){
 if(!d)return;let len=d.size*scale,h=len*({eel:.17,ray:.49,carp:.36,perch:.35,angler:.37,catfish:.25,pike:.20,trout:.24,minnow:.21}[d.shape]||.25),col=MATERIAL_GRADES[d.grade][1],base=d.base,tail=Math.sin(t*8+d.index)*h*.47;
 c.save();c.translate(x,y);c.rotate(angle);let line='#18282e',hi=tone(base,52),low=tone(base,-35);
 if(!icon){c.globalAlpha=.23;c.fillStyle=col;c.beginPath();c.ellipse(0,0,len*.64,h*1.1+2,0,0,Math.PI*2);c.fill();c.globalAlpha=.94}
 // Lobed/forked tails, different body silhouettes, fins, and body markings.
 if(d.shape==='ray'){
  poly(c,[[-len*.55,tail],[-len*.27,0],[-len*.36,-h*.62],[-len*.05,-h],[len*.34,-h*.4],[len*.46,0],[len*.34,h*.4],[-len*.05,h],[-len*.36,h*.62],[-len*.27,0]],line);
  poly(c,[[-len*.28,0],[-len*.06,-h*.82],[len*.28,-h*.35],[len*.36,0],[len*.28,h*.35],[-len*.06,h*.82]],base);
 }else if(d.shape==='eel'){
  poly(c,[[-len*.6,tail],[-len*.34,-h*.9],[-len*.12,-h*.2],[len*.05,-h],[len*.39,-h*.75],[len*.48,0],[len*.38,h*.65],[len*.06,h*.75],[-len*.12,h*.2],[-len*.38,h*.36]],line);
  poly(c,[[-len*.53,tail],[-len*.34,-h*.52],[-len*.08,h*.05],[len*.07,-h*.63],[len*.38,-h*.45],[len*.42,0],[len*.34,h*.42],[len*.07,h*.43],[-len*.12,h*.03],[-len*.34,h*.12]],base);
 }else{
  poly(c,[[-len*.3,0],[-len*.57,-h*.8+tail],[-len*.53,h*.84+tail]],line);
  poly(c,[[-len*.31,0],[-len*.52,-h*.58+tail],[-len*.49,h*.55+tail]],low);
  poly(c,[[-len*.39,0],[-len*.19,-h*.95],[len*.17,-h*.98],[len*.42,-h*.50],[len*.5,0],[len*.42,h*.48],[len*.17,h*.96],[-len*.19,h*.9]],line);
  poly(c,[[-len*.3,0],[-len*.15,-h*.71],[len*.16,-h*.72],[len*.36,-h*.35],[len*.4,0],[len*.36,h*.31],[len*.15,h*.73],[-len*.15,h*.64]],base);
  poly(c,[[-len*.17,-h*.64],[len*.02,-h*1.18],[len*.16,-h*.66]],low);
  poly(c,[[-len*.06,h*.1],[len*.10,h*.84],[len*.19,h*.17]],low);
 }
 // Rarity-colored scales pulse softly; markings distinguish each species.
 let count=d.pattern==='stripe'?1:d.pattern==='runes'?3:4;
 for(let j=0;j<count;j++){let xx=-len*.17+j*(len*.31/Math.max(1,count-1)),yy=(j%2?1:-1)*h*.25;
  if(d.pattern==='stripe')rect(c,-len*.2,-h*.32,len*.45,Math.max(1,h*.23),col);
  else if(d.pattern==='bars')rect(c,xx,-h*.44,Math.max(1,len*.065),h*.88,low);
  else if(d.pattern==='runes'){rect(c,xx,yy-1,2,h*.5+1,col);rect(c,xx-1,yy,4,1,col)}
  else {rect(c,xx,yy,Math.max(1,len*.057),Math.max(1,h*.23),j%2?hi:col);if(d.pattern==='scales')rect(c,xx-1,-yy,2,1,hi)}
 }
 rect(c,len*.25,-h*.31,Math.max(1,len*.06),Math.max(1,h*.25),'#17242a');rect(c,len*.27,-h*.33,1,1,'#f6ecd0');
 if(d.shape==='catfish'){c.strokeStyle=hi;c.lineWidth=1;c.beginPath();c.moveTo(len*.32,h*.15);c.lineTo(len*.49,h*.92);c.moveTo(len*.31,-h*.14);c.lineTo(len*.51,-h*.9);c.stroke()}
 if(d.shape==='angler'){c.strokeStyle=hi;c.lineWidth=1;c.beginPath();c.moveTo(len*.18,-h*.5);c.quadraticCurveTo(len*.24,-h*1.6,len*.43,-h*1.35);c.stroke();rect(c,len*.41,-h*1.4,2,2,col)}
 if(icon){rect(c,-len*.21,h*.4,Math.max(2,len*.28),1,col)}
 c.restore()
}
function fishSwim(d,i,p,t){
 let b=pondBounds(p),margin=d.size*.66+9,rx=Math.max(1,p.w/2-margin),ry=Math.max(1,p.h/2-margin),seed=d.index*1.77+i*2.399,
 a=t*(.14+(d.index%5)*.018)+seed,beta=t*(.19+(d.index%3)*.021)+seed*1.73;
 let x=p.x+Math.sin(a)*rx*.87,y=p.y+Math.cos(beta)*ry*.85;
 let dx=Math.cos(a)*rx*.87*(.14+(d.index%5)*.018),dy=-Math.sin(beta)*ry*.85*(.19+(d.index%3)*.021);
 return {x,y,angle:Math.atan2(dy,dx)}
}
function drawHearthPond(c,p){
 let b=pondBounds(p),x=b.left,y=b.top,w=p.w,h=p.h;
 // Deep carved stone coping and brass rivets stay inside the nonwalkable
 // water footprint, with the perimeter walkway completely unobstructed.
 rect(c,x,y,w,h,'#282a2c');rect(c,x+3,y+3,w-6,h-6,'#77756b');rect(c,x+5,y+5,w-10,h-10,'#b7a17b');rect(c,x+10,y+10,w-20,h-20,'#333f42');
 for(let xx=x+14;xx<x+w-10;xx+=20){rect(c,xx,y+3,1,8,'#49474a');rect(c,xx,y+h-11,1,8,'#49474a');rect(c,xx+7,y+7,2,2,'#d1ab65');rect(c,xx+7,y+h-9,2,2,'#d1ab65')}
 for(let yy=y+15;yy<y+h-12;yy+=20){rect(c,x+3,yy,8,1,'#49474a');rect(c,x+w-11,yy,8,1,'#49474a')}
 let g=c.createLinearGradient(x,y+12,x+w,y+h-12);g.addColorStop(0,'#244f54');g.addColorStop(.5,'#17404c');g.addColorStop(1,'#102c39');c.fillStyle=g;c.fillRect(x+12,y+12,w-24,h-24);
 c.save();c.beginPath();c.rect(x+12,y+12,w-24,h-24);c.clip();
 // Submerged pebbles, short strips of aquatic vegetation and animated ripples.
 for(let i=0;i<48;i++){let a=x+15+hash(i,4,77)*(w-30),b=y+15+hash(i,7,99)*(h-30);ellipse(c,a,b,2+i%5,1+i%3,i%3?'#335356':'#3f6666')}
 for(let i=0;i<8;i++){let a=x+18+(i%4)*(w-36)/3,b=i<4?y+22:y+h-22;for(let j=0;j<4;j++){let sw=Math.sin(clock*1.5+i+j)*3;poly(c,[[a+j*3-5,b],[a+j*3-5+sw,b-9-j%2*5],[a+j*3-4,b]],'#52796b')}}
 for(let d of POND_FISH_SPECIES)for(let i=0,n=save.home.fishPond[d.id]||0;i<n;i++){let q=fishSwim(d,i,p,clock);drawSpeciesFish(c,d,q.x,q.y,q.angle,1,clock,false)}
 c.globalAlpha=.30;for(let i=0;i<20;i++){let xx=x+16+((i*47+clock*(6+i%3))%(w-32)),yy=y+16+(i*31%(h-32));rect(c,xx,yy,7+i%8,1,'#a0d1ce');if(i%4===0)rect(c,xx+3,yy+2,5,1,'#82b7bd')}c.restore();
}
