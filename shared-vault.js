"use strict";
// The Hearth's equipment, appearance and supply vaults are genuinely shared.
// Legacy private equipment banks migrate without deleting or converting items.
const SHARED_GEAR_SIZE=1920,SHARED_SUPPLY_SIZE=1200,VAULT_PAGE_SIZE=32;
const VAULT_TABS=["gear","skin","stock"];
function vaultCapacity(t){return t==="gear"?SHARED_GEAR_SIZE:t==="skin"?SKIN_BANK_SIZE:SHARED_SUPPLY_SIZE}
function vaultItems(t,s=save){return t==="gear"?s.home.gearBank:t==="skin"?s.home.skinBank:s.home.stockBank}
function normalizeSharedBank(s){
 s.home.gearBank??=[];s.home.stockBank??=[];
 for(let p of Object.values(s.chars)){for(let it of p.bank||[]){delete it.cell;s.home.gearBank.push(it)}p.bank=[]}
 for(let t of VAULT_TABS)normalizeCells(vaultItems(t,s),vaultCapacity(t));
 return s
}
function stockValidKey(key){
 if(typeof key!=="string")return false;
 if(["scrap","bait","gold"].includes(key))return true;
 let [type,...rest]=key.split(":"),part=rest.join(":");
 if(type==="mat")return validStockKey(part,INGREDIENTS);
 if(type==="tonic")return validStockKey(part,TONICS);
 if(type==="food")return rest.length===1&&Object.hasOwn(PROVISIONS,part);
 if(type==="vault")return rest.length===1&&/^\d+$/.test(part)&&Number(part)<VAULTS.length&&String(Number(part))===part;
 return false
}
function stockCount(key){
 if(!stockValidKey(key))return 0;
 if(key==="scrap")return save.home.materials;if(key==="bait")return player.bait;if(key==="gold")return player.gold;
 let [type,...rest]=key.split(":"),part=rest.join(":");
 return (type==="mat"?save.home.ingredients[part]:type==="tonic"?save.home.tonics[part]:type==="food"?save.home.provisions[part]:save.home.conquests.keys[+part])||0
}
function stockChange(key,amount){
 if(!stockValidKey(key)||!Number.isSafeInteger(amount))return false;let n=stockCount(key)+amount;if(!Number.isSafeInteger(n)||n<0)return false;
 if(key==="scrap")save.home.materials=n;else if(key==="bait")player.bait=n;else if(key==="gold")player.gold=n;
 else{let [type,...rest]=key.split(":"),part=rest.join(":");if(type==="vault")save.home.conquests.keys[+part]=n;else{let store=type==="mat"?save.home.ingredients:type==="tonic"?save.home.tonics:save.home.provisions;if(n)store[part]=n;else delete store[part]}}
 return true
}
function stockInfo(key){
 if(key==="gold")return {name:"Coin reserve (copper)",color:"#e6bc6f",icon:"gold",desc:"Shared savings protected from death; withdraw before buying."};
 if(key==="scrap")return {name:"Salvaged scrap",color:MATERIAL_GRADES[0][1],icon:"scrap",desc:"Crafting currency"};
 if(key==="bait")return {name:"Fishing bait",color:MATERIAL_GRADES[0][1],icon:"bait",desc:"Fishing supplies"};
 let [type,id,g]=key.split(":"),grade=+g;
 if(type==="mat")return {name:matLabel(id,grade),color:MATERIAL_GRADES[grade][1],icon:id,desc:jewelKey(id)?jewelBonusText(jewelKey(id),grade):INGREDIENTS[id].source};
 if(type==="tonic")return {name:MATERIAL_GRADES[grade][0]+" "+TONICS[id].name,color:MATERIAL_GRADES[grade][1],icon:"tonic",desc:TONICS[id].desc};
 if(type==="food")return {name:PROVISIONS[id].name,color:"#b9b083",icon:"food",desc:PROVISIONS[id].desc};
 return {name:VAULTS[+id]?.key||"Ancient vault key",color:"#d0b677",icon:"key",desc:"Ancient vault access"}
}
function stockRows(){
 let keys=[...materialStacks().map(q=>q.id==="scrap"?"scrap":"mat:"+q.key),...Object.keys(save.home.tonics).map(k=>"tonic:"+k),...Object.keys(save.home.provisions).map(k=>"food:"+k),...VAULTS.map((_,i)=>"vault:"+i),"bait","gold"];
 return [...chaosStockRows(),...[...new Set(keys)].filter(key=>stockCount(key)>0).map(key=>({key,count:stockCount(key)}))]
}
function vaultItemValid(it){
 let c=CLASSES.find(c=>c.id===it?.classId);
 return !!c&&it&&typeof it.id==="string"&&it.id.length>0&&typeof it.name==="string"&&!isCosmetic(it)&&slots(c).includes(it.slot)&&Number.isInteger(it.rarity)&&it.rarity>=0&&it.rarity<14&&Number.isSafeInteger(it.level)&&it.level>=1&&it.level<=1000000&&it.stats&&typeof it.stats==="object"&&!Array.isArray(it.stats)&&Object.values(it.stats).every(Number.isFinite)&&Number.isFinite(it.value)&&it.value>=0&&validRuneItem(it)
}
function validJewelBankSave(s){
 let h=s.home,gears=h.gearBank??[],stocks=h.stockBank??[],skins=h.skinBank??[];
 if(!Array.isArray(gears)||gears.length+Object.values(s.chars).reduce((n,p)=>n+(p.bank||[]).length,0)>SHARED_GEAR_SIZE||!gears.every(vaultItemValid))return false;
 if(!Array.isArray(stocks)||stocks.length>SHARED_SUPPLY_SIZE||!stocks.every(q=>q&&(q.orb?validChaosBankRow(q):stockValidKey(q.key)&&Number.isSafeInteger(q.count)&&q.count>0)))return false;
 function cellsValid(a,cap){let seen=new Set();return a.every(q=>q.cell==null||Number.isInteger(q.cell)&&q.cell>=0&&q.cell<cap&&!seen.has(q.cell)&&!!seen.add(q.cell))}
 if(!cellsValid(gears,SHARED_GEAR_SIZE)||!cellsValid(stocks,SHARED_SUPPLY_SIZE)||!cellsValid(skins,SKIN_BANK_SIZE))return false;
 let bankIds=new Set();for(let it of gears){if(bankIds.has(it.id))return false;bankIds.add(it.id)}
 for(let p of Object.values(s.chars)){
  if([...(p.bag||[]),...Object.values(p.gear||{}),...(p.bank||[]),...(p.arenaSpoils||[])].some(it=>bankIds.has(it.id)))return false;
  if(!(p.arenaSpoils||[]).every(validRuneItem))return false;
  for(let run of [p.run,p.frontier?.run].filter(Boolean))if([...run.loot,...run.props.flatMap(q=>q.side?.loot||[])].some(l=>l.type==="gear"&&bankIds.has(l.item.id)))return false
 }
 return true
}
function vaultPack(t){return t==="gear"?player.bag:t==="skin"?player.cosmeticBag:stockRows()}
function vaultPackCap(t){return t==="gear"?PACK_SIZE:t==="skin"?COSMETIC_PACK_SIZE:Math.max(VAULT_PAGE_SIZE,Math.ceil(stockRows().length/VAULT_PAGE_SIZE)*VAULT_PAGE_SIZE)}
function vaultFree(items,limit){let set=new Set(items.map(i=>i.cell));for(let i=0;i<limit;i++)if(!set.has(i))return i;return -1}
function vaultGet(t,side,key){
 if(side==="vault")return vaultItems(t).find(q=>q.cell===+key);
 if(t==="stock"){if(typeof key==="string"&&key.startsWith("chaos:"))return chaosStockFind(key);let n=stockCount(key);return n?{key,count:n}:undefined}
 return vaultPack(t).find(q=>q.cell===+key)
}
function goodCell(key,cap){return key!==""&&key!=null&&Number.isInteger(Number(key))&&+key>=0&&+key<cap}
function vaultCanWithdraw(t,item){return t!=="gear"||item?.classId===cl.id}
function vaultMove(t,from,to,quantity=null){
 if(!bankNear()||!VAULT_TABS.includes(t)||!["pack","vault"].includes(from?.side)||!["pack","vault"].includes(to?.side)||from.side===to.side&&String(from.key)===String(to.key))return false;
 let store=vaultItems(t),cap=vaultCapacity(t);
 normalizeCells(store,cap);
 if(t==="stock"){
  let a=vaultGet(t,from.side,from.key);if(!a||from.side==="pack"&&to.side==="pack")return false;
  if(a.orb)return moveChaosStock(from,to,a,quantity);
  let qty=quantity==null?a.count:Number(quantity);if(!Number.isSafeInteger(qty)||qty<1||qty>a.count)return false;
  if(to.side==="pack"){if(!stockChange(a.key,qty))return false;a.count-=qty;if(!a.count)store.splice(store.indexOf(a),1)}
  else{
   if(!goodCell(to.key,cap))return false;let b=vaultGet(t,"vault",to.key);
   if(from.side==="vault"){
    if(b&&b.key===a.key){if(!Number.isSafeInteger(b.count+qty))return false;b.count+=qty;a.count-=qty;if(!a.count)store.splice(store.indexOf(a),1)}
    else if(qty===a.count){let old=a.cell;a.cell=+to.key;if(b)b.cell=old}
    else if(!b){a.count-=qty;store.push({cell:+to.key,key:a.key,count:qty})}else return false
   }else{
    if(b&&b.key!==a.key||b&&!Number.isSafeInteger(b.count+qty)||!stockChange(a.key,-qty))return false;
    if(b)b.count+=qty;else store.push({cell:+to.key,key:a.key,count:qty})
   }
  }
 }else{
  let pack=vaultPack(t),pc=vaultPackCap(t);normalizeCells(pack,pc);
  let src=from.side==="vault"?store:pack,dst=to.side==="vault"?store:pack,sc=from.side==="vault"?cap:pc,dc=to.side==="vault"?cap:pc;
  if(!goodCell(from.key,sc)||!goodCell(to.key,dc))return false;
  let a=src.find(q=>q.cell===+from.key),b=dst.find(q=>q.cell===+to.key);if(!a)return false;
  if(src===dst){a.cell=+to.key;if(b)b.cell=+from.key}
  else{
   if(to.side==="pack"&&!vaultCanWithdraw(t,a)||from.side==="pack"&&b&&!vaultCanWithdraw(t,b))return false;
   src.splice(src.indexOf(a),1);if(b){dst.splice(dst.indexOf(b),1);b.cell=+from.key;src.push(b)}a.cell=+to.key;dst.push(a)
  }
 }
 persist();return true
}
function vaultQuick(t,from,quantity=null){
 let a=vaultGet(t,from.side,from.key);if(!a)return false;
 if(from.side==="vault"){let key=t==="stock"?"drop":vaultFree(vaultPack(t),vaultPackCap(t));return key!==-1&&vaultMove(t,from,{side:"pack",key},quantity)}
 let store=vaultItems(t),same=t==="stock"?store.find(q=>q.key===a.key&&Number.isSafeInteger(q.count+(quantity??a.count))):null,key=same?same.cell:vaultFree(store,vaultCapacity(t));
 return key!==-1&&vaultMove(t,from,{side:"vault",key},quantity)
}
function sharedEquipmentTransfer(ids,deposit){
 if(!bankNear())return 0;let n=0,side=deposit?"pack":"vault",list=deposit?player.bag:save.home.gearBank;
 normalizeCells(list,deposit?PACK_SIZE:SHARED_GEAR_SIZE);
 for(let id of new Set(ids)){let it=list.find(q=>q.id===id);if(it&&vaultQuick("gear",{side,key:it.cell}))n++}
 return n
}
let vaultTab="gear",vaultPages={pack:0,vault:0},vaultSelection=null,vaultDrag=null,vaultSuppress=0;
function vaultDescribe(t,it){if(t==="stock"&&it.orb)return {name:chaosOrbTitle(it.orb),color:CHAOS_TIERS[it.orb.tier][1],desc:"Unique Chaos material · one use"};if(t==="stock")return stockInfo(it.key);return {name:it.name,color:RARITIES[it.rarity][1],desc:(CLASSES.find(c=>c.id===it.classId)?.name||it.classId)+" · "+it.slot+(t==="gear"?" · Lv "+it.level+" · "+itemStatText(it,false):" · Appearance only")}}
function vaultIcon(c,t,it){
 if(!it)return;if(t==="stock"&&it.orb){c.clearRect(0,0,32,32);drawChaosOrb(c,{x:16,y:24,orb:it.orb});return}if(t!=="stock"){pixelGear(c,it);return}
 let info=stockInfo(it.key);if(info.icon==="gold"){c.clearRect(0,0,32,32);for(let [x,y] of [[10,20],[21,20],[16,11]]){ellipse(c,x,y,8,5,"#75502e");ellipse(c,x,y-2,8,5,"#c79644");ellipse(c,x,y-3,5,3,"#ecc67a");rect(c,x-1,y-4,2,3,"#946535")}return}if(["tonic","food","bait","key"].includes(info.icon)){
  c.clearRect(0,0,32,32);
  if(info.icon==="tonic"){poly(c,[[12,3],[20,3],[20,10],[26,16],[27,24],[21,29],[11,29],[5,24],[6,16],[12,10]],"#39444d");poly(c,[[8,19],[24,19],[23,26],[10,26]],"#c86e79");rect(c,13,3,6,6,"#af926b");rect(c,10,14,2,5,"#d2dddf")}
  else if(info.icon==="food"){ellipse(c,16,19,12,9,"#5b4537");ellipse(c,16,16,11,7,"#b99a59");rect(c,11,12,3,7,"#e5c382");rect(c,18,12,3,6,"#e5c382")}
  else if(info.icon==="bait"){vhLine(c,[[8,21],[8,12],[13,9],[20,20],[22,24],[27,22],[27,16]],"#c59a77",4);rect(c,24,14,2,2,"#d8cab4")}
  else{ellipse(c,11,10,7,7,"#c6a364");ellipse(c,11,10,3,3,"#24282b");vhLine(c,[[16,15],[26,25],[29,22]],"#c6a364",4);rect(c,24,19,3,4,"#dab66b")}
  rect(c,26,26,4,4,info.color);return
 } materialIcon(c,info.icon,info.color)
}
function vaultCell(t,side,key,it){
 let info=it?vaultDescribe(t,it):null,selected=vaultSelection?.side===side&&String(vaultSelection.key)===String(key);
 return '<button type="button" class="inv-cell vault-cell '+(it?'filled':'empty')+(selected?' inv-selected':'')+'" data-vault-side="'+side+'" data-vault-key="'+esc(key)+'" '+(it?'data-vault-filled="1" style="--rarity:'+info.color+'"':'')+' aria-label="'+esc(info?info.name+(t==="stock"?' ×'+it.count:''):side==='vault'?'Empty bank slot '+(+key+1):'Empty pack slot')+'"><canvas width="32" height="32"></canvas>'+(it&&t==="stock"?'<i>'+it.count+'</i>':'')+'</button>'
}
function clearVaultDrag(){if(vaultDrag?.ghost)vaultDrag.ghost.remove();vaultDrag=null;document.querySelectorAll(".vault-cell").forEach(el=>el.classList.remove("inv-drop"))}
function sharedBankPanel(tab=vaultTab,keep=false){
 if(!bankNear())return;let scroll=keep&&panel==="sharedBank"?$("modal").scrollTop:0;if(!VAULT_TABS.includes(tab))tab="gear";
 if(!keep||tab!==vaultTab){vaultPages={pack:0,vault:0};vaultSelection=null}vaultTab=tab;clearVaultDrag();
 let t=tab,store=vaultItems(t),pack=vaultPack(t),cap=vaultCapacity(t),pc=vaultPackCap(t);normalizeCells(store,cap);if(t!=="stock")normalizeCells(pack,pc);
 function section(side,title,items,size){
  let pages=Math.ceil(size/VAULT_PAGE_SIZE),page=clamp(vaultPages[side],0,pages-1);vaultPages[side]=page;
  let byCell=t==="stock"&&side==="pack"?null:new Map(items.map(q=>[q.cell,q]));
  return '<div class="vault-section"><div class="vault-head"><strong>'+title+'</strong><small>'+items.length+' / '+size+' '+(t==='stock'?'stacks':'slots')+'</small></div><div class="vault-pages"><button data-vault-prev="'+side+'" '+(page===0?'disabled':'')+'>‹</button><select data-vault-page="'+side+'" aria-label="'+title+' page">'+Array.from({length:pages},(_,i)=>'<option value="'+i+'" '+(page===i?'selected':'')+'>Page '+(i+1)+' / '+pages+'</option>').join("")+'</select><button data-vault-next="'+side+'" '+(page===pages-1?'disabled':'')+'>›</button></div><div class="inv-pack vault-grid">'+Array.from({length:Math.min(VAULT_PAGE_SIZE,size-page*VAULT_PAGE_SIZE)},(_,i)=>{let k=page*VAULT_PAGE_SIZE+i,it=byCell?byCell.get(k):items[k];return vaultCell(t,side,byCell?k:it?.key||"drop-"+k,it)}).join("")+'</div></div>'
 }
 let html=header("Shared Hearth bank")+'<div class="inv-nav vault-tabs">'+[["gear","Equipment"],["skin","Appearances"],["stock","Materials & supplies"]].map(([k,label])=>'<button data-vault-tab="'+k+'" class="'+(k===t?'active':'')+'">'+label+'</button>').join("")+'</div><p class="muted vault-help">Tap an item, then a square to move it, or drag between squares. All dwarves share the bank.'+(t==="gear"?" Only the item’s class may withdraw it.":t==="stock"?" Stored materials are unavailable for crafting until withdrawn.":"")+'</p>'+section("vault","Bank",store,cap)+section("pack",t==="gear"?"Travel pack":t==="skin"?"Appearance pouch":"Material satchel",pack,pc)+'<div id="vaultDetail" class="vault-detail"></div>';
 openPanel("sharedBank",html);closeButton();
 document.querySelectorAll("[data-vault-tab]").forEach(b=>b.onclick=()=>sharedBankPanel(b.dataset.vaultTab));
 document.querySelectorAll("[data-vault-page]").forEach(b=>b.onchange=()=>{vaultPages[b.dataset.vaultPage]=+b.value;sharedBankPanel(t,true)});
 for(let dir of ["prev","next"])document.querySelectorAll("[data-vault-"+dir+"]").forEach(b=>b.onclick=()=>{vaultPages[b.dataset["vault"+(dir==="prev"?"Prev":"Next")]]+=dir==="prev"?-1:1;sharedBankPanel(t,true)});
 function location(b){return {side:b.dataset.vaultSide,key:b.dataset.vaultKey}}
 function selection(q){vaultSelection=q;document.querySelectorAll(".vault-cell").forEach(b=>b.classList.toggle("inv-selected",!!q&&q.side===b.dataset.vaultSide&&String(q.key)===b.dataset.vaultKey));detail()}
 function amount(){let it=vaultSelection&&vaultGet(t,vaultSelection.side,vaultSelection.key);if(!it||t!=="stock")return null;return Math.min(it.count,Math.max(1,Math.floor(Number($("vaultQty")?.value)||it.count)))}
 function move(from,to,qty){if(vaultMove(t,from,to,qty)){vaultSelection=null;sharedBankPanel(t,true);return true}notify("Cannot move there — check space, class or stack type");return false}
 function detail(){
  let a=vaultSelection&&vaultGet(t,vaultSelection.side,vaultSelection.key),d=$("vaultDetail");
  if(!a){vaultSelection=null;d.innerHTML='<small class="muted">Select an item to inspect, deposit or withdraw.</small>';return}
  let info=vaultDescribe(t,a),from=vaultSelection,deposit=from.side==="pack";d.innerHTML='<strong style="color:'+info.color+'">'+esc(info.name)+(t==="stock"?' ×'+a.count:'')+'</strong><small>'+esc(info.desc)+'</small>'+(t==='gear'?heirloomPowerHtml(a):'')+(a.orb?chaosCard(a.orb):'')+(t==="stock"&&!a.orb?'<label>Amount <input id="vaultQty" type="number" min="1" max="'+a.count+'" value="'+a.count+'"></label>':'')+'<div class="columns"><button id="vaultQuick" class="primary" '+(!deposit&&!vaultCanWithdraw(t,a)?'disabled':'')+'>'+(deposit?"Deposit":"Withdraw")+'</button><button id="vaultClear">Clear selection</button></div>';
  $("vaultClear").onclick=()=>selection(null);$("vaultQuick").onclick=()=>{if(vaultQuick(t,from,amount())){vaultSelection=null;sharedBankPanel(t,true)}else notify("No space, wrong class, or insufficient stock")}
 }
 document.querySelectorAll(".vault-cell").forEach(b=>{
  let q=location(b),a=vaultGet(t,q.side,q.key);if(a)vaultIcon(b.querySelector("canvas").getContext("2d"),t,a);
  b.onclick=()=>{if(performance.now()<vaultSuppress)return;if(vaultSelection){if(vaultSelection.side===q.side&&String(vaultSelection.key)===String(q.key)){selection(null);return}if(t==="stock"&&vaultSelection.side==="pack"&&q.side==="pack"){selection(a?q:null);return}move(vaultSelection,q,amount());return}if(a)selection(q)};
  b.addEventListener("pointerdown",e=>{if(!a||e.button!==undefined&&e.button!==0)return;vaultDrag={pointer:e.pointerId,x:e.clientX,y:e.clientY,from:q,active:false,qty:t==="stock"&&(vaultSelection?.side===q.side&&String(vaultSelection.key)===String(q.key))?amount():null};try{b.setPointerCapture(e.pointerId)}catch(_){}});
  b.addEventListener("pointermove",e=>{let d=vaultDrag;if(!d||d.pointer!==e.pointerId)return;if(!d.active&&Math.hypot(d.x-e.clientX,d.y-e.clientY)<8)return;e.preventDefault();if(!d.active){d.active=true;let ghost=document.createElement("canvas");ghost.width=32;ghost.height=32;ghost.className="inv-ghost";vaultIcon(ghost.getContext("2d"),t,a);document.body.appendChild(ghost);d.ghost=ghost}d.ghost.style.left=e.clientX+"px";d.ghost.style.top=e.clientY+"px";document.querySelectorAll(".vault-cell").forEach(v=>v.classList.remove("inv-drop"));document.elementFromPoint(e.clientX,e.clientY)?.closest(".vault-cell")?.classList.add("inv-drop")});
  b.addEventListener("pointerup",e=>{let d=vaultDrag;if(!d||d.pointer!==e.pointerId)return;if(!d.active){clearVaultDrag();return}e.preventDefault();let target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".vault-cell");vaultSuppress=performance.now()+350;clearVaultDrag();if(target)move(d.from,location(target),d.qty)});
  b.addEventListener("pointercancel",clearVaultDrag);b.addEventListener("lostpointercapture",clearVaultDrag)
 });detail();if(scroll)$("modal").scrollTop=scroll
}
