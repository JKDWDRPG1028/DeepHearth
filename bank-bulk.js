"use strict";
const BANK_SIZE=240;
function bankNear(){return isHub()&&scene.props.some(p=>p.type==="bankChest"&&dist(p,player)<65)}
function bankTransfer(ids,deposit){return sharedEquipmentTransfer(ids,deposit)}
function bulkEquipment(ids,mode){if(!["sell","salvage"].includes(mode)||mode==="sell"&&!isTraderNear())return {count:0,value:0};let chosen=new Set(ids),sold=(mode==='sell'?[...player.bag,...player.cosmeticBag]:player.bag).filter(i=>chosen.has(i.id)&&!i.locked&&(mode==='sell'||!isCosmetic(i))),value=sold.reduce((n,i)=>n+(mode==="sell"?i.value:1+i.rarity),0);if(!sold.length)return {count:0,value:0};let soldIds=new Set(sold.map(i=>i.id));player.bag=player.bag.filter(i=>!soldIds.has(i.id));if(mode==="sell"){player.cosmeticBag=player.cosmeticBag.filter(i=>!soldIds.has(i.id));player.gold+=value;}else save.home.materials+=value;persist();return {count:sold.length,value}}
function bankPanel(){sharedBankPanel("gear")}
function bulkPanel(mode){return enterInventoryTrade(mode)}
