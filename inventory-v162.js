"use strict";
const PACK_SIZE=96;
let dragState=null,inventorySelected=null,inventoryConfirm=null,inventorySection="pack",inventoryTradeMode=null,inventoryTradeIds=new Set();
function normalizeCells(items,capacity){let used=new Set();for(let it of items){let k=it.cell;if(!Number.isInteger(k)||k<0||k>=capacity||used.has(k))delete it.cell;else used.add(k)}for(let it of items){if(it.cell!==undefined)continue;for(let k=0;k<capacity;k++)if(!used.has(k)){it.cell=k;used.add(k);break}}}
function normalizeBag(){normalizeCells(player.bag,PACK_SIZE)}
function normalizeCosmeticBag(){normalizeCells(player.cosmeticBag,COSMETIC_PACK_SIZE)}
function firstFreeCosmetic(){normalizeCosmeticBag();let used=new Set(player.cosmeticBag.map(i=>i.cell));for(let i=0;i<COSMETIC_PACK_SIZE;i++)if(!used.has(i))return i;return -1}
function firstFree(){normalizeBag();let used=new Set(player.bag.map(i=>i.cell));for(let i=0;i<PACK_SIZE;i++)if(!used.has(i))return i;return -1}
function compatible(it,slot){return !!it&&!isCosmetic(it)&&it.classId===cl.id&&slots(cl).includes(slot)&&(it.slot===slot||it.slot.startsWith('Ring')&&slot.startsWith('Ring'))&&it.level<=player.level+2}
function equipItem(id,slotOverride=null){
 if(player.cosmeticBag.some(it=>it.id===id))return equipSkin(id,slotOverride);normalizeBag();let i=player.bag.findIndex(o=>o.id===id);if(i<0)return false;let it=player.bag[i],slot=slotOverride||it.slot;if(isCosmetic(it))return equipSkin(id,slot);if(!compatible(it,slot)){notify(it.level>player.level+2?'Requires level '+Math.max(1,it.level-2):'Will not fit this equipment slot');return false}
 let original=it.cell,old=player.gear[slot];player.bag.splice(i,1);delete it.cell;if(it.slot.startsWith('Ring'))it.slot=slot;player.gear[slot]=it;if(old){old.cell=original;player.bag.push(old)}
 clampResources();return true
}
function unequipItem(slot,cell=null){
 if(SKIN_SLOTS.includes(slot))return unequipSkin(slot,cell);let item=player.gear[slot];if(!item||slot==='Weapon')return false;normalizeBag();if(cell===null)cell=firstFree();if(cell<0||cell>=PACK_SIZE)return false;let old=player.bag.find(i=>i.cell===cell);
 if(old){if(!compatible(old,slot))return false;return equipItem(old.id,slot)}
 delete player.gear[slot];item.cell=cell;player.bag.push(item);clampResources();return true
}
function inventoryMove(from,to){
 if(!from||!to||from.kind===to.kind&&from.key===to.key)return false;normalizeBag();normalizeCosmeticBag();
 if(from.kind==='bag'&&to.kind==='bag'){let a=player.bag.find(i=>i.cell===+from.key),b=player.bag.find(i=>i.cell===+to.key);if(!a)return false;a.cell=+to.key;if(b)b.cell=+from.key;return true}
 if(from.kind==='cosbag'&&to.kind==='cosbag'){let a=player.cosmeticBag.find(i=>i.cell===+from.key),b=player.cosmeticBag.find(i=>i.cell===+to.key);if(!a)return false;a.cell=+to.key;if(b)b.cell=+from.key;return true}
 if(from.kind==='cosbag'&&to.kind==='skin'){let a=player.cosmeticBag.find(i=>i.cell===+from.key);return a?equipSkin(a.id,to.key):false}
 if(from.kind==='skin'&&to.kind==='cosbag')return unequipSkin(from.key,+to.key);
 if(from.kind==='bag'&&to.kind==='gear'){let a=player.bag.find(i=>i.cell===+from.key);return a&&!isCosmetic(a)?equipItem(a.id,to.key):false}
 if(from.kind==='gear'&&to.kind==='bag')return unequipItem(from.key,+to.key);
 if(from.kind==='gear'&&to.kind==='gear'&&from.key.startsWith('Ring')&&to.key.startsWith('Ring')){let a=player.gear[from.key],b=player.gear[to.key];if(!a)return false;player.gear[to.key]=a;a.slot=to.key;if(b){player.gear[from.key]=b;b.slot=from.key}else delete player.gear[from.key];return true}return false
}
function slotName(s){return ({Weapon:'Main hand','Off-hand':'Off hand',Helm:'Head',Shoulders:'Shoulders',Chest:'Chest',Bracers:'Wrists',Legs:'Legs',Boots:'Feet',Necklace:'Neck','Ring I':'Ring I','Ring II':'Ring II',Cloak:'Cloak',Relic:'Relic'})[s]||s}
function pixelGear(c,it){
 if(it&&isCosmetic(it)){drawCosmeticIcon(c,it);return}if(c.canvas.width!==32||c.canvas.height!==32){c.canvas.width=32;c.canvas.height=32;c=c.canvas.getContext('2d');c.canvas.style?.setProperty('image-rendering','pixelated')}c.clearRect(0,0,32,32);c.imageSmoothingEnabled=false;if(!it)return;let r=RARITIES[it.rarity][1],steel='#9ca7aa',dark='#22262d',gold='#d0a45f',wood='#9a6c43',w=it.slot,id=it.classId,heirloom=heirloomSet(it)||uniquePower(it);if(heirloom){gold=heirloom.color;steel=heirloom.color}let R=(x,y,a,b,col)=>rect(c,x,y,a,b,col),P=(pts,col)=>pp(c,pts,col),L=(a,b,x,y,col,width=1)=>pxLine(c,a,b,x,y,col,width);
 if(w==='Weapon'){
 if(id==='archer'){P([[7,3],[13,5],[21,11],[25,20],[23,27],[20,28],[20,21],[16,13],[9,7]],dark);L(8,4,22,26,wood,3);L(8,4,22,26,gold,1);L(8,4,22,26,'#bbab89');L(8,4,20,28,'#d3d1ac');L(5,25,25,5,steel,2);P([[25,3],[28,6],[22,10]],'#dde3e1')}
 else if(id==='sorcerer'){L(6,28,23,8,dark,5);L(6,28,23,8,wood,3);P([[17,4],[23,1],[29,6],[27,13],[21,16],[16,10]],dark);P([[19,5],[23,3],[27,7],[25,11],[21,13],[18,9]],r);R(22,5,3,3,'#eef7f2')}
 else if(id==='berserker'){L(7,28,24,7,dark,5);L(7,28,24,7,wood,3);P([[18,3],[26,1],[29,6],[27,15],[18,14],[21,9]],dark);P([[20,4],[26,3],[27,7],[25,12],[20,12],[22,8]],steel);L(21,4,26,4,'#e9dfcd',1)}
 else if(id==='cleric'||id==='templar'){L(7,28,22,9,dark,5);L(7,28,22,9,wood,3);P([[14,4],[22,1],[29,6],[29,13],[22,18],[13,13]],dark);P([[16,5],[22,3],[27,7],[27,12],[22,15],[15,12]],steel);R(20,5,4,8,gold)}
 else{P([[7,26],[18,9],[29,2],[27,13],[13,27]],dark);P([[10,23],[19,10],[27,4],[25,12],[13,24]],steel);L(13,22,26,6,'#edf2ed');L(8,20,16,27,gold,3);L(7,29,13,23,wood,4)}
 }else if(w==='Off-hand'){if(id==='templar'){P([[5,5],[16,2],[27,5],[26,19],[16,29],[6,19]],dark);P([[7,7],[16,4],[25,7],[23,19],[16,26],[8,18]],steel);P([[10,9],[16,6],[22,9],[20,18],[16,22],[11,17]],'#6d5142');R(14,10,4,8,gold)}else if(id==='cleric'){R(5,4,22,25,dark);R(7,5,18,21,'#73534a');R(9,7,14,17,'#c9b89c');R(15,7,2,17,'#554937');L(10,13,14,13,'#8d7251');L(18,17,22,17,'#8d7251')}else{L(5,25,27,5,dark,5);L(7,23,26,5,steel,3);L(8,19,15,26,gold,3);L(4,28,10,23,wood,4)}}
 else if(w==='Helm'){P([[4,16],[6,9],[12,3],[21,3],[27,9],[29,16],[25,25],[20,29],[12,29],[7,25]],dark);P([[7,15],[9,8],[14,5],[20,5],[25,10],[26,17],[22,25],[10,25]],steel);R(8,15,17,5,'#283039');R(14,6,3,20,gold)}
 else if(w==='Chest'){P([[4,8],[11,3],[16,7],[21,3],[28,8],[25,17],[23,17],[23,28],[9,28],[9,17],[7,17]],dark);P([[6,9],[11,5],[16,9],[21,5],[26,9],[24,15],[21,15],[21,26],[11,26],[11,15],[8,15]],it.armor==='Heavy'?steel:'#8c6148');R(12,13,8,2,'#d5bd99');R(11,23,10,2,gold)}
 else if(w==='Shoulders'){P([[2,14],[7,5],[15,8],[15,19],[7,24],[2,20]],dark);P([[17,8],[25,5],[30,14],[30,20],[25,24],[17,19]],dark);R(6,10,7,8,steel);R(19,10,7,8,steel);R(6,17,7,2,gold);R(19,17,7,2,gold)}
 else if(w==='Boots'||w==='Bracers'||w==='Legs'){let h=w==='Legs'?21:16,y=w==='Legs'?4:7;for(let x of [5,18]){R(x,y,9,h,dark);R(x+1,y+1,7,h-2,it.armor==='Heavy'?steel:'#865b47');R(x+1,y+3,7,2,gold);if(w==='Boots'){R(x-1,y+h-4,11,6,dark);R(x,y+h-4,9,4,wood)}}}
 else if(w==='Cloak'){P([[9,3],[23,3],[27,27],[17,30],[5,27]],dark);P([[11,5],[21,5],[24,25],[17,27],[8,25]],'#654b73');L(11,6,9,25,'#a087b0');L(20,7,22,25,'#43304c');R(12,5,8,3,gold)}
 else if(w.startsWith('Ring')){pe(c,16,17,11,11,dark);pe(c,16,17,9,9,gold);pe(c,16,17,6,6,'#18181c');P([[11,4],[16,1],[21,4],[19,10],[13,10]],dark);P([[13,4],[16,3],[19,5],[17,8],[14,7]],r)}
 else if(w==='Necklace'){for(let i=0;i<10;i++){let a=i/9*Math.PI;pe(c,16+Math.cos(a)*11,5+Math.sin(a)*16,2,2,gold)}P([[10,20],[16,16],[23,20],[16,29]],dark);P([[12,21],[16,18],[21,21],[16,26]],r)}
 else{P([[16,2],[28,11],[25,25],[16,30],[6,25],[3,11]],dark);P([[16,4],[25,12],[23,23],[16,27],[8,23],[5,12]],gold);P([[16,9],[21,15],[16,23],[11,15]],r)}
 // Heirloom mark is separate from the ordinary rarity dot and socket indicators.
 if(heirloom){R(1,1,9,9,'#19282b');if(it.heirloomSet){P([[5,2],[8,5],[5,8],[2,5]],heirloom.color);R(4,4,3,3,'#e0d9b2')}else{R(4,1,2,8,heirloom.color);R(1,4,8,2,heirloom.color);R(4,4,2,2,'#fff1d4')}}
 // Small rarity accent on the object itself.
 R(25,26,3,3,r);R(25,26,2,1,'#e7ddcd');let sockets=socketCapacity(it);for(let i=0;i<sockets;i++){let j=it.sockets?.[i],x=3+i*6;R(x,26,5,5,'#20272c');R(x+1,27,3,3,j?JEWEL_DEFS[j.key].color:'#b1a28a');if(!j)R(x+2,28,1,1,'#20272c')}if(it.rune){let b=runeBonus(it);if(b){R(23,2,7,9,'#222832');R(26,3,1,7,b.def.color);R(24,5,5,1,b.def.color)}}
}
function cellHtml(kind,key,it){let label=kind==='gear'||kind==='skin'?slotName(key):(kind==='cosbag'?'Appearance slot ':'Pack slot ')+(+key+1);return '<button type="button" class="inv-cell '+(it?'filled':'empty')+' '+(it&&inventorySelected===it.id?'inv-selected':'')+' '+(it&&inventoryTradeMode&&inventoryTradeIds.has(it.id)&&['bag','cosbag'].includes(kind)?'inv-trade-selected':'')+'" data-kind="'+kind+'" data-key="'+esc(key)+'" '+(it?'data-item="'+esc(it.id)+'" style="--rarity:'+RARITIES[it.rarity][1]+'"':'')+' aria-label="'+esc(it?it.name+' — '+label:label+' empty')+'"><canvas width="32" height="32"></canvas>'+(kind==='gear'||kind==='skin'?'<small>'+esc(label)+'</small>':'')+(it?.locked?'<i class="protected-item" title="Protected">◆</i>':'')+(it&&isCosmetic(it)&&kind==='bag'?'<i class="skin-mark">◇</i>':it&&it.level>player.level+2&&kind==='bag'?'<i>↟</i>':'')+'</button>'}
function inventoryItem(id){return player.bag.find(i=>i.id===id)||player.cosmeticBag.find(i=>i.id===id)||Object.values(player.gear).find(i=>i&&i.id===id)||Object.values(player.skins||{}).find(i=>i&&i.id===id)}
function isTraderNear(){return marketVendorNear()||settlementVendorNear()||isHub()&&scene.props.some(p=>p.type==='vendor'&&dist(p,player)<60)}
function inventoryNav(section,vendor=false){
 let options=vendor?[['pack','Pack'],['appearances','Appearances']]:[['pack','Pack'],['equipment','Equipment'],['appearances','Appearances'],['materials','Materials']];
 return '<nav class="inv-nav '+(vendor?'vendor-tabs':'')+'" aria-label="Inventory sections">'+options.map(([id,label])=>'<button type="button" data-inv-section="'+id+'" class="'+(section===id?'active':'')+'" aria-pressed="'+(section===id)+'">'+label+(id==='appearances'&&player.cosmeticBag.length?' <em>'+player.cosmeticBag.length+'</em>':'')+'</button>').join('')+'</nav>';
}
function setInventorySection(section,vendor=false){
 inventoryTradeMode=null;inventoryTradeIds.clear();
 if(section==='materials'&&!vendor){materialsPanel();return}
 if(!['pack','equipment','appearances'].includes(section)||vendor&&section==='equipment')section='pack';
 inventorySection=section;inventoryPanel(null,vendor,0,true);
}
function bindInventoryNav(vendor=false){document.querySelectorAll('[data-inv-section]').forEach(b=>b.onclick=()=>setInventorySection(b.dataset.invSection,vendor))}
function inventoryPanel(id=null,vendor=false,scrollAt=0,sectionChange=false){
 if(vendor&&!isTraderNear())return;
 // Fresh opens always begin with the travel pack; internal refreshes keep
 // the active section so equip/unequip, drag and cloak changes remain fluid.
 if(!sectionChange&&panel!==(vendor?'vendor':'gear')){inventorySection='pack';inventoryTradeMode=null;inventoryTradeIds.clear()}
 if(vendor&&inventorySection==='equipment')inventorySection='pack';
 normalizeBag();normalizeCosmeticBag();inventorySelected=id;inventoryConfirm=null;
 let appearances=inventorySection==='appearances',items=appearances?player.cosmeticBag:player.bag,capacity=appearances?COSMETIC_PACK_SIZE:PACK_SIZE,kind=appearances?'cosbag':'bag',st=stat(),filled=new Map(items.map(i=>[i.cell,i]));
 let html=header(vendor?(marketVendorNear()?'Varg Blackcoin · Trader':settlementVendorNear()?'Torfa Stonebreaker · Trader':'Borin Copperhand · Trader'):'Inventory')+'<div class="inv-summary"><span>'+items.length+' / '+capacity+' '+(appearances?'appearance':'pack')+' slots</span><span class="inv-coins">'+coin(player.gold)+'</span><span>ATK '+st.damage.toFixed(0)+' · ARM '+st.armor.toFixed(0)+'</span></div><div id="invLayout" class="inv-layout" data-section="'+inventorySection+'">';
 html+=inventoryNav(inventorySection,vendor);if(!vendor&&inventorySection==='pack')html+='<button id="chaosPouch">Chaos materials · '+(player.chaosOrbs?.length||0)+'</button>';if(appearances&&!vendor)html+='<button id="appearanceExchange">Appearance collection &amp; exchange</button>';
 if(!vendor){
  html+='<div id="invEquipment" class="inv-paper" '+(inventorySection==='equipment'?'':'hidden')+'><div class="inv-worn">'+slots(cl).map(s=>cellHtml('gear',s,player.gear[s])).join('')+'</div><div class="inv-model"><canvas id="inventoryModel" width="68" height="75"></canvas><strong>'+esc(cl.name)+'</strong><small>Level '+player.level+'</small><button id="cloak">'+(save.settings.cloak?'Hide cloak':'Show cloak')+'</button><button id="showStats">Stats</button><button id="showAbilities">Abilities</button><button id="showMaterials">Materials</button><button id="showProvisions">Provisions</button><button id="auto">Auto-equip '+(save.settings.auto?'on':'off')+'</button></div></div>';
  html+='<div id="invAppearances" class="cosmetic-slots" '+(appearances?'':'hidden')+'><strong>Appearances</strong>'+SKIN_SLOTS.map(s=>cellHtml('skin',s,player.skins?.[s])).join('')+'<small>Drag from pouch or tap an appearance to equip.</small></div>';
 }else html+=(marketVendorNear()||settlementVendorNear()?'<button id="marketBack">Shop stock</button>':'')+'<p class="muted">Select an item to sell it to the trader. Equipped gear and appearances must be removed first.</p><button id="repairGear" '+(!repairCost()||player.gold<repairCost()?'disabled':'')+'>Repair equipped gear · '+coin(repairCost())+'</button>';
 html+='<div id="invInspection" class="inv-inspection" hidden><div class="inv-detailhead"><strong>Selected item</strong><button type="button" id="clearInspect" aria-label="Close item details">✕</button></div><div class="inv-detail" id="invDetail"></div></div>';
 html+=(inventoryTradeMode?'<div class="trade-mode"><strong>'+ (inventoryTradeMode==='sell'?'Sell selection':'Salvage selection')+'</strong><small>Tap the individual item squares below. Equipped items are protected.</small><div class="foot"><button id="tradeClear">Clear</button><button id="tradeCancel">Cancel</button><button id="tradeConfirm" class="primary">Review selection</button></div><div id="tradeSummary"></div></div>':'');
 html+='<div class="inv-packhead"><strong>'+(appearances?'Appearance pouch':'Travel pack')+'</strong><span>'+(inventoryTradeMode?'Tap items to select':'Tap to inspect')+'</span><div class="inv-paging"><button id="packUp" aria-label="Scroll pack up">▴</button><button id="packDown" aria-label="Scroll pack down">▾</button></div></div><div class="inv-scroll" id="invScroll"><div class="inv-pack">'+Array.from({length:capacity},(_,i)=>cellHtml(kind,i,filled.get(i))).join('')+'</div></div><div class="bulk-entry"><button id="bulkSell" '+(!vendor?'hidden':'')+'>Sell</button><button id="bulkSalvage" '+(appearances?'hidden':'')+'>Salvage</button></div></div>';
 openPanel(vendor?'vendor':'gear',html);closeButton();bindInventoryNav(vendor);if($('appearanceExchange'))$('appearanceExchange').onclick=progressionPanel;if($('clearInspect'))$('clearInspect').onclick=()=>selectInventory(null,vendor);if($('marketBack'))$('marketBack').onclick=settlementVendorNear()?settlementMerchantPanel:marketPanel;if($('bulkSell'))$('bulkSell').onclick=()=>enterInventoryTrade('sell');if($('bulkSalvage'))$('bulkSalvage').onclick=()=>enterInventoryTrade('salvage');if($('tradeClear'))$('tradeClear').onclick=()=>{inventoryTradeIds.clear();refreshTradeSelection()};if($('tradeCancel'))$('tradeCancel').onclick=()=>exitInventoryTrade();if($('tradeConfirm'))$('tradeConfirm').onclick=confirmInventoryTrade;let model=$('inventoryModel');if(model)heroDwarf(model.getContext('2d'),34,67,cl,2,0,0,save.settings.cloak,1.85);
 document.querySelectorAll('.inv-cell[data-item]').forEach(b=>pixelGear(b.querySelector('canvas').getContext('2d'),inventoryItem(b.dataset.item)));$('invScroll').scrollTop=scrollAt;
 $('packUp').onclick=()=>{$('invScroll').scrollTop-=Math.max(80,$('invScroll').clientHeight*.75||120)};$('packDown').onclick=()=>{$('invScroll').scrollTop+=Math.max(80,$('invScroll').clientHeight*.75||120)};
 if($('cloak'))$('cloak').onclick=()=>{save.settings.cloak=!save.settings.cloak;persist();inventoryPanel(inventorySelected,false,$('invScroll').scrollTop)};
 if($('chaosPouch'))$('chaosPouch').onclick=()=>{materialView="orbs";materialsPanel()};if($('showStats'))$('showStats').onclick=characterStatsPanel;if($('showAbilities'))$('showAbilities').onclick=trialCodex;if($('showMaterials'))$('showMaterials').onclick=materialsPanel;if($('showProvisions'))$('showProvisions').onclick=provisionsPanel;if($('repairGear'))$('repairGear').onclick=()=>{if(repairGear())inventoryPanel(null,true)};
 if($('auto'))$('auto').onclick=()=>{save.settings.auto=!save.settings.auto;persist();inventoryPanel(inventorySelected,false,$('invScroll').scrollTop)};
 document.querySelectorAll('.inv-cell').forEach(b=>{
 b.onclick=()=>{if(inventoryTradeMode){toggleTradeCell(b);return}selectInventory(b.dataset.item||null,vendor)};
 b.addEventListener('pointerdown',e=>{if(inventoryTradeMode||e.button!==undefined&&e.button!==0||!b.dataset.item)return;dragState={pointer:e.pointerId,startX:e.clientX,startY:e.clientY,from:{kind:b.dataset.kind,key:b.dataset.key},id:b.dataset.item,active:false,vendor};try{b.setPointerCapture(e.pointerId)}catch(_){}});
 b.addEventListener('pointermove',e=>moveInventoryDrag(e));b.addEventListener('pointerup',e=>finishInventoryDrag(e));b.addEventListener('pointercancel',clearInventoryDrag);b.addEventListener('lostpointercapture',clearInventoryDrag);
 });
 if(inventoryTradeMode){selectInventory(null,vendor);refreshTradeSelection()}else selectInventory(id,vendor);
}
function tradeItems(){if(!inventoryTradeMode)return [];return (inventorySection==='appearances'&&inventoryTradeMode==='sell'?player.cosmeticBag:player.bag).filter(it=>inventoryTradeIds.has(it.id)&&!it.locked)}
function enterInventoryTrade(mode,id=null){
 let vendor=panel==='vendor';if(!['sell','salvage'].includes(mode)||mode==='sell'&&(!vendor||!isTraderNear())||mode==='salvage'&&inventorySection==='appearances')return false;
 if(inventoryTradeMode!==mode){inventoryTradeIds.clear();inventoryTradeMode=mode}if(id)inventoryTradeIds.add(id);
 let scroll=$('invScroll')?.scrollTop||0;clearInventoryDrag();inventoryPanel(null,vendor,scroll,true);return true
}
function exitInventoryTrade(){let vendor=panel==='vendor',scroll=$('invScroll')?.scrollTop||0;inventoryTradeMode=null;inventoryTradeIds.clear();inventoryPanel(null,vendor,scroll,true)}
function toggleTradeCell(b){
 if(!inventoryTradeMode||!b.dataset.item||!['bag','cosbag'].includes(b.dataset.kind)||b.dataset.kind==='cosbag'&&inventoryTradeMode!=='sell')return;
 let id=b.dataset.item,items=b.dataset.kind==='cosbag'?player.cosmeticBag:player.bag;if(!items.some(i=>i.id===id&&!i.locked))return;
 if(inventoryTradeIds.has(id))inventoryTradeIds.delete(id);else inventoryTradeIds.add(id);refreshTradeSelection()
}
function refreshTradeSelection(){
 let items=tradeItems(),ids=new Set(items.map(i=>i.id));document.querySelectorAll('.inv-cell').forEach(b=>{let selected=['bag','cosbag'].includes(b.dataset.kind)&&ids.has(b.dataset.item);b.classList.toggle('inv-trade-selected',selected);b.setAttribute('aria-pressed',String(selected))});
 let value=items.reduce((n,i)=>n+(inventoryTradeMode==='sell'?i.value:1+i.rarity),0),high=items.filter(i=>i.rarity>=4).length;
 if($('tradeSummary'))$('tradeSummary').textContent=items.length+' selected · '+(inventoryTradeMode==='sell'?coin(value):value+' crafting scrap')+(high?' · '+high+' Epic+ item(s)':'');
 if($('tradeConfirm'))$('tradeConfirm').disabled=!items.length
}
function confirmInventoryTrade(){
 let items=tradeItems(),mode=inventoryTradeMode,vendor=panel==='vendor';if(!items.length||mode==='sell'&&!isTraderNear())return false;
 let high=items.filter(i=>i.rarity>=4),jewels=items.reduce((n,i)=>n+(i.sockets||[]).filter(Boolean).length,0),msg='Permanently '+mode+' '+items.length+' selected item(s)?'+(high.length?' WARNING: '+high.length+' Epic or higher selected — '+high.slice(0,5).map(i=>i.name).join(', ')+(high.length>5?'…':''):'')+(jewels?' · '+jewels+' installed jewel(s) will be lost. Recover them at the jewelcrafting station first if you want to keep them.':'');
 if(!confirm(msg))return false;
 let result=bulkEquipment(items.map(i=>i.id),mode);notify(result.count+' items '+(mode==='sell'?'sold':'salvaged'));exitInventoryTrade();return true
}
function selectInventory(id,vendor){inventorySelected=id;inventoryConfirm=null;document.querySelectorAll('.inv-cell').forEach(b=>b.classList.toggle('inv-selected',!!id&&b.dataset.item===id));renderInventoryDetail(vendor)}
function renderInventoryDetail(vendor){let el=$('invDetail'),inspection=$('invInspection');if(!el)return;let it=inventoryItem(inventorySelected);if(inspection)inspection.hidden=!it;if(!it){el.innerHTML='';return}
 if(isCosmetic(it)){renderSkinDetail(el,it,vendor);return}let inBag=player.bag.some(i=>i.id===it.id),worn=!inBag,compare=inBag&&player.gear[it.slot],diff=compare?itemScore(it)-itemScore(compare):null;
 el.innerHTML='<div class="inv-inspect"><canvas id="inspectIcon" width="32" height="32"></canvas><div><strong style="color:'+RARITIES[it.rarity][1]+'">'+esc(it.name)+'</strong><small>'+RARITIES[it.rarity][0]+' · '+esc(it.slot)+' · Lv '+it.level+(worn?' · Equipped':'')+'</small></div></div><div class="inv-stats">'+esc(itemStatText(it,false))+'</div>'+heirloomPowerHtml(it)+socketStrip(it)+(socketCapacity(it)&&!vendor&&jewelStationNear()?'<button id="openItemSocket">Socket at jewelcrafting station</button>':'')+'<small>Condition '+itemCondition(it)+'%'+(itemCondition(it)===0?' · Broken: half attributes':'')+'</small>'+(it.lore?'<p class="muted">'+esc(it.lore)+'</p><small>Set: '+esc(REGION_ITEMS[it.set]||'')+' · '+setCount(player,it.set)+'/3 (2: +2 resistance; 3: +3% damage)</small>':'')+legacyHistoryHtml(it)+(!vendor?gearUpgradeHtml(it):'')+(diff!==null?'<small class="'+(diff>=0?'positive':'negative')+'">Equipment score '+(diff>=0?'+':'')+diff.toFixed(1)+'</small>':'')+'<div class="inv-buttons">'+(vendor?(inBag?'<button id="invSell" class="primary">Sell for '+coin(it.value)+'</button>':'<span class="muted">Remove this item before trading.</span>'):inBag?'<button id="invEquip" class="primary" '+(!compatible(it,it.slot)?'disabled':'')+'>Equip</button><button id="invSalvage">Salvage</button><button id="invDiscard" class="warning">Discard</button>':'<button id="invRemove" '+(it.slot==='Weapon'||player.bag.length>=PACK_SIZE?'disabled':'')+'>Unequip</button>')+'</div><div id="invConfirm"></div>';
 attachItemLock(el,it,vendor);pixelGear($('inspectIcon').getContext('2d'),it);if($('openItemSocket'))$('openItemSocket').onclick=()=>jewelPanel('socket',it.id);
 let refresh=(id=null)=>{let scroll=$('invScroll')?.scrollTop||0;persist();inventoryPanel(id,vendor,scroll)};
 if(!vendor)bindGearUpgrade(it,refresh);
 if($('invEquip'))$('invEquip').onclick=()=>{if(equipItem(it.id))refresh(it.id)};
 if($('invRemove'))$('invRemove').onclick=()=>{if(unequipItem(it.slot))refresh(it.id)};
 // All gold exchange is restricted to physically interacting with the Hearth trader.
 if($('invSell'))$('invSell').onclick=()=>enterInventoryTrade('sell',it.id);
 function confirmRemoval(salvage){if(it.locked)return;let host=$('invConfirm');host.innerHTML='<span class="warning">'+(salvage?'Break down':'Permanently discard')+' this item?'+(it.sockets?.some(Boolean)?' Installed jewels will also be lost.':'')+'</span><button id="removeYes">Confirm</button><button id="removeNo">Cancel</button>';$('removeNo').onclick=()=>host.innerHTML='';$('removeYes').onclick=()=>{let i=player.bag.findIndex(o=>o.id===it.id);if(i<0||it.locked)return;let old=player.bag.splice(i,1)[0];if(salvage)save.home.materials+=1+old.rarity;refresh()}}
 if($('invSalvage'))$('invSalvage').onclick=()=>enterInventoryTrade('salvage',it.id);if($('invDiscard'))$('invDiscard').onclick=()=>confirmRemoval(false);
}
function moveInventoryDrag(e){let d=dragState;if(!d||e.pointerId!==d.pointer)return;if(!d.active&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)<8)return;e.preventDefault();if(!d.active){d.active=true;let ghost=document.createElement('canvas');ghost.width=32;ghost.height=32;ghost.className='inv-ghost';pixelGear(ghost.getContext('2d'),inventoryItem(d.id));document.body.appendChild(ghost);d.ghost=ghost}d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';
 let scroll=$('invScroll');if(scroll){let r=scroll.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){if(e.clientY>r.bottom-24)scroll.scrollTop+=16;else if(e.clientY<r.top+24)scroll.scrollTop-=16}}
 document.querySelectorAll('.inv-drop').forEach(b=>b.classList.remove('inv-drop'));let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.inv-cell');if(target)target.classList.add('inv-drop')
}
function clearInventoryDrag(){if(dragState?.ghost)dragState.ghost.remove();dragState=null;document.querySelectorAll('.inv-drop').forEach(b=>b.classList.remove('inv-drop'))}
function finishInventoryDrag(e){let d=dragState;if(!d||e.pointerId!==d.pointer)return;if(!d.active){clearInventoryDrag();selectInventory(d.id,d.vendor);return}e.preventDefault();let target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.inv-cell'),scroll=$('invScroll')?.scrollTop||0;let moved=target&&inventoryMove(d.from,{kind:target.dataset.kind,key:target.dataset.key});clearInventoryDrag();if(moved){persist();inventoryPanel(d.id,d.vendor,scroll)}else selectInventory(d.id,d.vendor)}
