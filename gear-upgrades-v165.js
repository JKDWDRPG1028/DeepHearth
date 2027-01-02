"use strict";
// Everlasting Forge. This is an optional, currency-only item-level service at
// the Hearth/Palace; it never creates a new item or generates new stat rolls.
function validGearUpgradeItem(it){
 if(!it||it.reforgedFrom==null)return true;
 return !isCosmetic(it)&&Number.isSafeInteger(it.reforgedFrom)&&it.reforgedFrom>=1&&Number.isSafeInteger(it.level)&&it.reforgedFrom<it.level;
}
function gearUpgradeHere(){return !!player&&!!scene&&isHub()&&!scene.arena&&!rowBoatActive()}
function gearUpgradeCost(it,target){
 if(!it||isCosmetic(it)||!Number.isSafeInteger(it.level)||it.level<1||!Number.isInteger(it.rarity)||it.rarity<0||it.rarity>=RARITIES.length||!Number.isSafeInteger(target)||target<=it.level||target>1000000)return null;
 let n=target-it.level,rarityFactor=2+it.rarity+Math.floor(it.rarity*it.rarity/4);
 // Per level: (4 + 2 * the new item level) * rarityFactor. Exact integer
 // arithmetic means buying one level at a time costs exactly the same total.
 let cost=n*(4+it.level+1+target)*rarityFactor*(it.rarity>=6?4:it.rarity>=4?3:2);
 return Number.isSafeInteger(cost)&&cost>0?cost:null;
}
function gearUpgradeQuote(it,target=player?.level,p=player){
 if(!p||!it||it.classId!==p.classId||!Number.isSafeInteger(p.level)||!Number.isSafeInteger(target)||target>p.level||!validGearUpgradeItem(it)||!it.stats||isCosmetic(it))return null;
 let cost=gearUpgradeCost(it,target);if(cost===null)return null;
 // The rarity component cancels out of makeItem's generation formula.
 // Keep full floating-point precision to avoid compounding rounded gains.
 let ratio=(.8+target*.23)/(.8+it.level*.23),stats={};
 for(let [k,v] of Object.entries(it.stats)){
  if(!Number.isFinite(v))return null;
  let next=v*ratio;if(!Number.isFinite(next))return null;
  stats[k]=next;
 }
 const upgraded={...it,level:target,stats,reforgedFrom:it.reforgedFrom??it.level};
 // Preserve the actual value paid/found. An upgrade cannot be resold for a
 // profit or be used as a means of manufacturing currency.
 return {item:it,from:it.level,to:target,cost,upgraded};
}
function balanceVoucherQuote(q){if(!q||q.item.rarity<4||matCount(BALANCE_VOUCHER,4)<1||skillLevel('smith')<135||q.cost<4)return null;let discount=Math.min(20000,Math.floor(q.cost*.30));return {cost:q.cost-discount,discount}}
function upgradeGearLevel(id,target=player?.level,expectedFrom=null,expectedCost=null,voucher=false){
 if(!gearUpgradeHere()||loadWarning||frameFault)return false;
 let it=inventoryItem(id);
 if(!it||!([...player.bag,...Object.values(player.gear)].includes(it)))return false;
 let q=gearUpgradeQuote(it,target),v=voucher?balanceVoucherQuote(q):null,cost=v?.cost??q?.cost;
 if(!q||voucher&&!v||expectedFrom!==null&&q.from!==expectedFrom||expectedCost!==null&&cost!==expectedCost||player.gold<cost)return false;
 let old={level:it.level,stats:it.stats,reforgedFrom:it.reforgedFrom,gold:player.gold,hp:player.hp,energy:player.energy,mana:player.mana,history:it.history?{...it.history}:null,ingredients:{...save.home.ingredients}};
 if(voucher&&!useMat(BALANCE_VOUCHER,4,1))return false;
 legacyStamp(it,"Previously owned");it.history.reforges++;it.history.spent+=cost;player.gold-=cost;it.level=q.to;it.stats=q.upgraded.stats;it.reforgedFrom=q.upgraded.reforgedFrom;clampResources();
 if(!persist(true)){
  it.level=old.level;it.stats=old.stats;if(old.reforgedFrom==null)delete it.reforgedFrom;else it.reforgedFrom=old.reforgedFrom;
  if(old.history)it.history=old.history;else delete it.history;player.gold=old.gold;player.hp=old.hp;player.energy=old.energy;player.mana=old.mana;save.home.ingredients=old.ingredients;
  notify('Upgrade cancelled — save unavailable',4);return false;
 }
 log('Upgraded '+it.name+' to Lv '+it.level,RARITIES[it.rarity][1]);notify('Equipment reforged · Lv '+it.level);return true;
}
function gearUpgradeHtml(it){
 let q=gearUpgradeQuote(it);let origin=it.reforgedFrom!=null?'<small class="muted">Originally Lv '+it.reforgedFrom+' · Reforged</small>':'';
 if(!q)return origin;
 let here=gearUpgradeHere(),one=q.to>q.from+1?gearUpgradeQuote(it,q.from+1):null,v=balanceVoucherQuote(q);
 return '<section class="gear-reforge"><div class="reforge-title"><b>Reforge equipment</b><small>Lv '+q.from+' → '+q.to+'</small></div>'+origin+
 '<small>'+(here?'Preserve the original item and scale its existing attributes. Cost increases with rarity and level.':'Return to the Hearth to upgrade this item.')+'</small>'+
 (here?'<div class="reforge-buttons"><button id="reforgeMax" class="primary" '+(player.gold<q.cost?'disabled':'')+'>Upgrade to Lv '+q.to+' · '+coin(q.cost)+'</button>'+(one?'<button id="reforgeOne" '+(player.gold<one.cost?'disabled':'')+'>Lv '+one.to+' · '+coin(one.cost)+'</button>':'')+'</div>':'<small>Upgrade cost: '+coin(q.cost)+'</small>')+
 (here&&v?'<button id="reforgeWrit" '+(player.gold<v.cost?'disabled':'')+'>Use forge writ · '+coin(v.cost)+' (save '+coin(v.discount)+')</button><small>'+matCount(BALANCE_VOUCHER,4)+' writs; one consumed on confirmed upgrade.</small>':'')+
 (here&&player.gold<(one?.cost??q.cost)?'<small class="muted">Not enough currency.</small>':'')+'</section>';
}
function bindGearUpgrade(it,refresh){
 const review=(target,voucher=false)=>{
  const q=gearUpgradeQuote(it,target),v=voucher?balanceVoucherQuote(q):null,cost=v?.cost??q?.cost;if(!gearUpgradeHere()||!q||voucher&&!v||player.gold<cost)return;
  const host=$('invConfirm');if(!host)return;
  const number=v=>Math.round(v*100)/100;
  host.innerHTML='<section class="gear-reforge-review"><b>Confirm Lv '+q.from+' → '+q.to+'</b><small>Cost: '+coin(cost)+(voucher?' + one forge writ':'')+' · Balance after: '+coin(player.gold-cost)+'</small><div class="reforge-stats">'+Object.entries(q.upgraded.stats).map(([k,v])=>'<div><span>'+esc(STAT_NAMES[k]||k)+'</span><span>'+number(it.stats[k])+' → <b class="positive">'+number(v)+(PERCENT_STATS.has(k)?'%':'')+'</b></span></div>').join('')+'</div><small>Rarity, rolls, condition, sockets, runes and special powers remain intact.</small><div class="reforge-buttons"><button id="reforgeYes" class="primary">Confirm upgrade</button><button id="reforgeNo">Cancel</button></div></section>';
  $('reforgeNo').onclick=()=>host.innerHTML='';
  $('reforgeYes').onclick=()=>{if(upgradeGearLevel(it.id,target,q.from,cost,voucher))refresh(it.id);else{host.innerHTML='';notify('Upgrade not available — check location, level and currency')}};
 };
 if($('reforgeMax'))$('reforgeMax').onclick=()=>review(player.level);
 if($('reforgeOne'))$('reforgeOne').onclick=()=>review(it.level+1);
 if($('reforgeWrit'))$('reforgeWrit').onclick=()=>review(player.level,true);
}
