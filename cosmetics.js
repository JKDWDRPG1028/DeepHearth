"use strict";
// Collectible physical weapon/cloak overlays. No combat stats and no unlock flag.
const COSMETIC_TIERS=[
 {rarity:1,boss:.0096,words:['Ash-Iron','Coppervein','Pinewood','Old Bronze','Hearthwoven','Mossweave','Stormhide'],colors:['#a7a9a0','#b77948','#9dba82','#cfba79','#a37655','#718c56','#617b8d']},
 {rarity:2,boss:.0024,words:['Glaciersteel','Seaborn','Moonstone','Deep Sapphire','Tidewoven','Ravencrest','Silverthread'],colors:['#82c3e1','#49b4c8','#c5d3dc','#657edb','#3f7f9c','#354d73','#a0c5d5']},
 {rarity:4,boss:.00035,words:['Amethyst','Duskforged','Witchfire','Night Crystal','Violet Oath','Duskwoven','Starveil'],colors:['#c28bed','#854ab4','#df99df','#7176d9','#8452bd','#513f83','#a4a4e5']},
 {rarity:6,boss:.00006,words:['Sunforged','Emberheart','Ancient Gold','Dragonfire','Royal Flame','Golden Knot','Bloodamber'],colors:['#ffc867','#f08e49','#dfb354','#f6694e','#b26b31','#e0b94f','#a53e35']},
 {rarity:8,boss:.0000075,words:['Bloodmoon','Worldbreaker','Crimson Star','Void Ruby','Oath of Ash','Vermilion','Eclipse'],colors:['#e75165','#f3948d','#ff667d','#a83769','#ad374b','#c45343','#6f385b']},
 {rarity:10,boss:.000001,words:['Aesir Light','Yggdrasil','Aurora','Celestial','Crown of Dawn','World Tree','Astral'],colors:['#fff0ad','#7bf5ce','#a6f1ee','#bfb6ff','#d6bd72','#75dbc1','#b4c1ed']}
];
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
const COSMETICS=CLASSES.flatMap(c=>COSMETIC_TIERS.flatMap((t,ti)=>t.words.map((word,i)=>({id:c.id+':'+ti+':'+i,classId:c.id,rarity:t.rarity,tier:ti,variant:i,slot:SKIN_SLOTS[i<4?0:1],name:word+' '+COSMETIC_CLASS_WORDS[c.id][i],color:classSkinColor(t.colors[i],c.id,i>=4),value:[45,140,550,1800,6500,18000][ti]}))));
const GUILD_SKINS=[
 {id:'guild:hunter:bow',classId:'archer',slot:'Weapon skin',name:'Sunthorn, Bow of the Hunt',color:'#879954',guildSkin:'hunterBow',rarity:6,tier:3,variant:0,value:1800},
 {id:'guild:hunter:cloak',classId:'archer',slot:'Cloak skin',name:'Baldur’s Wildwood Mantle',color:'#5b7550',guildSkin:'hunterCloak',rarity:6,tier:3,variant:4,value:1800},
 {id:'guild:thief:daggers',classId:'rogue',slot:'Weapon skin',name:'Venom of the Gilded Veil',color:'#74a847',guildSkin:'thiefDaggers',rarity:6,tier:3,variant:0,value:1800},
 {id:'guild:thief:cloak',classId:'rogue',slot:'Cloak skin',name:'Nightfire, Loki’s Mantle',color:'#292027',guildSkin:'thiefCloak',rarity:6,tier:3,variant:4,value:1800}
]; // Quest rewards only: rollCosmetic still selects only ordinary class/tier IDs.
COSMETICS.push(...GUILD_SKINS);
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
function cosmeticChance(source,tier){return COSMETIC_TIERS[tier].boss*(source==='boss'?1:source==='enemy'?.04:source==='pot'?.015:0)}
function rollCosmetic(source,rand=Math.random){
 let r=rand();for(let t=COSMETIC_TIERS.length-1;t>=0;t--){let chance=cosmeticChance(source,t);if(r<chance){let c=CLASSES[Math.floor(rand()*CLASSES.length)],v=Math.floor(rand()*7);return SKIN_BY_ID.get(c.id+':'+t+':'+v)}r-=chance}
 return null
}
let cosmeticAlertUntil=0;
function appearanceDiscovery(d){
 const el=$('appearanceAlert');if(!el)return;
 el.style.setProperty('--discovery-color',RARITIES[d.rarity][1]);
 el.innerHTML='<strong>YOU FOUND SOMETHING!</strong><span>'+esc(RARITIES[d.rarity][0]+' '+skinClassName(d)+' appearance')+'</span><b>'+esc(d.name)+'</b>';
 el.hidden=false;cosmeticAlertUntil=clock+7;
 log('Appearance dropped: '+d.name);
}
function tickAppearanceAlert(){if(cosmeticAlertUntil&&clock>=cosmeticAlertUntil){$('appearanceAlert').hidden=true;cosmeticAlertUntil=0}}
function clearAppearanceAlert(){if($('appearanceAlert'))$('appearanceAlert').hidden=true;cosmeticAlertUntil=0}
function maybeDropCosmetic(x,y,source){let d=rollCosmetic(source);if(!d)return false;drop(x,y,'cosmetic',{item:makeCosmetic(d)});appearanceDiscovery(d);return true}
function takeCosmetic(l){if(player.cosmeticBag.length>=COSMETIC_PACK_SIZE){if(clock-(l.warn||0)>3){log('Appearance pouch full — appearance left on the ground');l.warn=clock}return false}
 // Remove the ground reference before saving to prevent duplicate items.
 if(scene.loot.includes(l))scene.loot=scene.loot.filter(q=>q!==l);
 player.cosmeticBag.push(l.item);player.stats.cosmetics=(player.stats.cosmetics||0)+1;log(RARITIES[l.item.rarity][0]+' appearance: '+l.item.name);notify(skinClassName(l.item)+' appearance • '+l.item.name,4);persist();return true
}
function equipSkin(id,slotOverride=null){let i=player.cosmeticBag.findIndex(q=>q.id===id);if(i<0)return false;let it=player.cosmeticBag[i],slot=slotOverride||it.slot;if(!isCosmetic(it)||it.classId!==cl.id||it.slot!==slot||!SKIN_SLOTS.includes(slot)){notify(isCosmetic(it)?'Only '+skinClassName(it)+' can wear this appearance':'Select a cosmetic skin');return false}
 normalizeCosmeticBag();player.skins ||= {};let old=player.skins[slot],cell=it.cell;player.cosmeticBag.splice(i,1);delete it.cell;player.skins[slot]=it;if(old){old.cell=cell;player.cosmeticBag.push(old)}return true
}
function unequipSkin(slot,cell=null){let item=player.skins?.[slot];if(!item)return false;normalizeCosmeticBag();if(cell===null)cell=firstFreeCosmetic();if(cell<0||cell>=COSMETIC_PACK_SIZE){notify('Appearance pouch full');return false}let old=player.cosmeticBag.find(q=>q.cell===cell);if(old)return isCosmetic(old)&&old.classId===cl.id&&old.slot===slot?equipSkin(old.id,slot):false;
 delete player.skins[slot];item.cell=cell;player.cosmeticBag.push(item);return true
}
function skinBankTransfer(ids,deposit){if(!bankNear())return 0;let from=deposit?player.cosmeticBag:save.home.skinBank,to=deposit?save.home.skinBank:player.cosmeticBag,limit=deposit?SKIN_BANK_SIZE:COSMETIC_PACK_SIZE,chosen=new Set(ids),n=0;for(let i=from.length-1;i>=0&&to.length<limit;i--){let it=from[i];if(!isCosmetic(it)||!chosen.has(it.id))continue;from.splice(i,1);delete it.cell;to.push(it);n++}normalizeCosmeticBag();if(n)persist();return n}
function skinBankPanel(deposit=true){
 if(!bankNear())return;let items=(deposit?player.cosmeticBag:save.home.skinBank).filter(isCosmetic),chosen=new Set();
 let html=header('Shared cosmetic bank')+'<div class="columns"><button id="skinDeposit" class="'+(deposit?'primary':'')+'">Deposit</button><button id="skinWithdraw" class="'+(!deposit?'primary':'')+'">Withdraw</button></div><button id="regularBank">Personal equipment bank</button><p class="muted">All seven dwarves share these '+SKIN_BANK_SIZE+' slots. Cosmetics occupy separate appearance pouch slots when withdrawn. Pouch '+player.cosmeticBag.length+'/'+COSMETIC_PACK_SIZE+' · shared stash '+save.home.skinBank.length+'/'+SKIN_BANK_SIZE+'</p><label>Class<select id="skinFilter"><option value="">All classes</option>'+CLASSES.map(c=>'<option value="'+c.id+'">'+c.name+'</option>').join('')+'</select></label><div class="columns"><button id="skinAll">Select filtered</button><button id="skinNone">Clear</button></div><div id="skinList" class="bulk-list"></div><button id="skinTransfer" class="primary">Transfer selected</button>';
 openPanel('skinBank',html);closeButton();$('skinDeposit').onclick=()=>skinBankPanel(true);$('skinWithdraw').onclick=()=>skinBankPanel(false);$('regularBank').onclick=()=>bankPanel();
 let visible=()=>items.filter(it=>!$('skinFilter').value||it.classId===$('skinFilter').value);
 let refresh=()=>{$('skinList').innerHTML=visible().map(it=>'<label class="bulk-row"><input type="checkbox" data-skin-id="'+esc(it.id)+'" '+(chosen.has(it.id)?'checked':'')+'><span><strong style="color:'+RARITIES[it.rarity][1]+'">'+esc(it.name)+'</strong><small>'+skinClassName(it)+' · '+RARITIES[it.rarity][0]+' · '+it.slot+'</small></span></label>').join('')||'<p class="muted">No appearances here.</p>';document.querySelectorAll('[data-skin-id]').forEach(b=>b.onchange=()=>{b.checked?chosen.add(b.dataset.skinId):chosen.delete(b.dataset.skinId);summary()});summary()};
 function summary(){$('skinTransfer').textContent=(deposit?'Deposit ':'Withdraw ')+chosen.size+' appearance'+(chosen.size===1?'':'s');$('skinTransfer').disabled=!chosen.size}
 $('skinFilter').onchange=()=>{chosen.clear();refresh()};$('skinAll').onclick=()=>{visible().forEach(it=>chosen.add(it.id));refresh()};$('skinNone').onclick=()=>{chosen.clear();refresh()};$('skinTransfer').onclick=()=>{let n=skinBankTransfer([...chosen],deposit);notify(n+' appearances transferred');skinBankPanel(deposit)};refresh()
}
// Weapon masks are local to the existing atlas cells, not screen coordinates.
// Each class has rectangles/polygons for front, side and back idle/walk and
// attack poses. Left-facing frames mirror the existing right-facing artwork.
// Where a weapon is hidden by the body, its mask is deliberately empty.
const WEAPON_MASKS={
 berserker:[[[11,30,21,40],[40,30,50,40]],[[9,24,17,34],[36,30,46,39]],[[33,28,42,39]],[[10,29,20,36],[38,15,51,26]],[[11,31,20,40],[41,31,49,40]],[[12,29,20,38],[28,7,42,18]]],
 archer:[[[38,11,43,35]],[[36,10,45,39]],[[38,11,43,36]],[[38,10,50,37]],[[17,12,22,35]],[[36,10,48,39]]],
 templar:[[[11,27,18,36]],[[15,17,24,26]],[],[[43,19,50,28]],[],[[44,16,53,25]]],
 rogue:[[[15,30,20,41],[40,30,46,41]],[[15,24,24,31],[40,27,52,36]],[[32,27,41,35]],[[45,22,55,29]],[[15,30,20,41],[40,30,46,41]],[[14,25,24,32],[44,26,52,33]]],
 sorcerer:[[[15,9,21,20],[19,25,23,42]],[[15,14,23,24],[19,24,27,28]],[[20,10,26,21],[21,23,25,42]],[[43,19,55,25]],[[17,10,24,23],[20,22,24,42]],[[44,12,54,23]]],
 knight:[[[27,28,34,43]],[[29,27,38,43]],[[35,27,39,42]],[[39,22,59,28]],[],[[36,9,51,16]]],
 cleric:[[[11,18,20,27]],[[13,11,23,21]],[],[[43,16,53,26]],[[38,22,48,30]],[[36,8,48,20]]]
};
function colorRGB(hex){return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)]}
function weaponPixel(classId,pose,x,y,r,g,b){let boxes=WEAPON_MASKS[classId]?.[pose]||[];if(!boxes.some(([x1,y1,x2,y2])=>x>=x1&&x<=x2&&y>=y1&&y<=y2))return false;
 // Avoid changing hands/flesh and the black outline. Bows and staff shafts
 // retain wooden highlights, while other weapons select cool metals and gems.
 let max=Math.max(r,g,b),min=Math.min(r,g,b),l=(r+g+b)/3;if(l<43)return false;
 if(classId==='archer'||classId==='sorcerer')return !(r>g*1.23&&g>b*1.35&&l>122);
 return max-min<76||b>r*1.1||g>r*1.1||r>160&&g>145&&b>100
}
function drawCosmeticIcon(c,it){let d=skinDef(it);if(!d)return;try{if(d.classId==='archer')drawArcherIcon(c,d);else drawArmoryIcon(c,d)}catch(error){console.warn('Deephearth cosmetic icon fallback:',error);c.clearRect(0,0,32,32);let col=RARITIES[d.rarity]?.[1]||'#d0bba1';if(d.slot==='Cloak skin'){poly(c,[[9,4],[23,4],[27,27],[16,30],[5,27]],col);rect(c,10,5,12,3,'#d5bd99')}else{poly(c,[[6,25],[19,8],[28,3],[26,12],[12,27]],col);rect(c,7,21,11,3,'#d5bd99')}rect(c,26,26,4,4,col)}}
function renderSkinDetail(el,it,vendor){
 let inBag=player.cosmeticBag.some(q=>q.id===it.id),ok=it.classId===cl.id;
 el.innerHTML='<div class="inv-inspect"><canvas id="inspectIcon" width="32" height="32"></canvas><div><strong style="color:'+RARITIES[it.rarity][1]+'">'+esc(it.name)+'</strong><small>'+RARITIES[it.rarity][0]+' · '+it.slot+(inBag?'':' · Equipped')+'</small></div></div><div class="inv-stats '+(ok?'':'negative')+'">'+skinClassName(it)+' only · No combat attributes</div><small>'+esc(fullArmoryTitle(skinDef(it)))+' · '+(skinArt(skinDef(it)).hood?'Fitted hood · ':'')+'</small><small>'+(inBag?'Physical appearance item. Transfer through the shared Hearth bank or sell to a trader.':'Your underlying equipment and attributes are unchanged.')+'</small><div class="inv-buttons">'+(vendor?(inBag?'<button id="skinSell" class="primary">Sell for '+coin(it.value)+'</button>':'Remove before trading.'):inBag?'<button id="skinEquip" class="primary" '+(!ok?'disabled':'')+'>Equip appearance</button><button id="skinDiscard" class="warning">Discard</button>':'<button id="skinRemove" '+(player.cosmeticBag.length>=COSMETIC_PACK_SIZE?'disabled':'')+'>Remove appearance</button>')+'</div><div id="invConfirm"></div>';
 drawCosmeticIcon($('inspectIcon').getContext('2d'),it);let refresh=(id=null)=>{let scroll=$('invScroll')?.scrollTop||0;persist();inventoryPanel(id,vendor,scroll)};
 if($('skinEquip'))$('skinEquip').onclick=()=>{if(equipSkin(it.id))refresh(it.id)};
 if($('skinRemove'))$('skinRemove').onclick=()=>{if(unequipSkin(it.slot))refresh(it.id)};
 if($('skinSell'))$('skinSell').onclick=()=>enterInventoryTrade('sell',it.id);
 if($('skinDiscard'))$('skinDiscard').onclick=()=>{$('invConfirm').innerHTML='<span class="warning">Permanently discard this appearance?</span><button id="skinYes">Confirm</button><button id="skinNo">Cancel</button>';$('skinNo').onclick=()=>$('invConfirm').innerHTML='';$('skinYes').onclick=()=>{let i=player.cosmeticBag.findIndex(q=>q.id===it.id);if(i>=0){player.cosmeticBag.splice(i,1);refresh()}}}
}
