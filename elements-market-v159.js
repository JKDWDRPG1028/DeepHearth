"use strict";
// Two independent encounter attributes: elemental affinity and rarity.
const ENEMY_ELEMENTS=['frost','fire','poison','lightning','nature','shadow','arcane'];
const ELEMENT_COLORS={frost:'#9bdeff',fire:'#ff8548',poison:'#b4d451',lightning:'#f9df70',nature:'#65c58a',shadow:'#be8be5',arcane:'#a2a4ff'};
const ENEMY_RARITIES=[['Common','#b9b7b4',1,1],['Uncommon','#6cb765',1.12,1.08],['Rare','#6099e7',1.28,1.17],['Epic','#ae79ef',1.52,1.30],['Legendary','#f0a142',1.85,1.48]];
function enemyVariantValid(e){return (e.element==null||ENEMY_ELEMENTS.includes(e.element))&&(e.enemyRarity==null||Number.isInteger(e.enemyRarity)&&e.enemyRarity>=0&&e.enemyRarity<ENEMY_RARITIES.length)&&(e.variantBalance==null||e.variantBalance===1)}
function initEnemyVariant(e,seed){
 if(!ENEMY_ELEMENTS.includes(e.element))e.element=ENEMY_ELEMENTS[Math.floor(hash(Math.floor(e.originX||e.x),Math.floor(e.originY||e.y),seed^0x5f37c221)*ENEMY_ELEMENTS.length)];
 if(!Number.isInteger(e.enemyRarity)||!ENEMY_RARITIES[e.enemyRarity]){let r=hash(Math.floor(e.originY||e.y),Math.floor(e.originX||e.x),seed^0x417a9c23);e.enemyRarity=r<.72?0:r<.92?1:r<.985?2:r<.998?3:4}
 if(e.variantBalance!==1){let rr=ENEMY_RARITIES[e.enemyRarity],ratio=e.dead?0:clamp(e.hp/Math.max(1,e.max),0,1);e.max=Math.round(e.max*rr[2]);e.hp=e.dead?0:Math.max(1,Math.round(e.max*ratio));e.damage*=rr[3];e.variantBalance=1}
}
function enemyRarity(e){return ENEMY_RARITIES[e.enemyRarity]||ENEMY_RARITIES[0]}
function elementName(e){let k=e.element||'physical';return k[0].toUpperCase()+k.slice(1)}
function drawEnemyVariant(c,e,scale){let color=ELEMENT_COLORS[e.element];if(!color)return;c.save();c.strokeStyle=color;c.globalAlpha=.85;c.lineWidth=1.5;c.beginPath();c.ellipse(e.x,e.y-1,12*scale,5*scale,0,0,Math.PI*2);c.stroke();c.globalAlpha=.13;c.fillStyle=color;c.fill();c.restore();if(e.enemyRarity>0){let x=e.x+14*scale,y=e.y-6;poly(c,[[x,y-3],[x+4,y],[x,y+3],[x-4,y]],enemyRarity(e)[1]);rect(c,x-1,y-1,2,2,'#f8ebd7')}}
function addMarketFloor(s,packed){
 if(s.home||s.secretKind)return;
 const pots=s.architecture.filter(a=>a.type==='pot');s.architecture=s.architecture.filter(a=>a.type!=='pot');
 if(!packed?.marketGenerated){
  const rand=rng(s.seed^0x2475f182);
  if(rand()<chaosHiddenRate(s,.10)){let p=guaranteedGuildGate(s,'market',rand);s.props.push({...p,id:'guildGate-market',type:'guildGate',kind:'market'});if(!s.architecture.some(a=>a.type===p.arch&&dist(a,{x:p.ax,y:p.ay})<2))s.architecture.push({x:p.ax,y:p.ay,type:p.arch,variant:0})}
  for(let p of pots)s.props.push({...p,id:'pot-'+p.x+'-'+p.y,type:'breakablePot'});
  for(let i=s.props.filter(p=>p.type==='breakablePot').length;i<3;i++){let p=guildFloorPoint(s,rand);if(p)s.props.push({...p,id:'pot-extra-'+i,type:'breakablePot',variant:i})}
 }
 s.marketGenerated=true;
}
function marketStock(parent,gate){
 if(Array.isArray(gate.stock))return gate.stock;
 let random=rng(parent.seed^0x6cbb8237),armor=['Helm','Shoulders','Chest','Bracers','Legs','Boots','Cloak'],l=parent.floor;
 // Once stocked, the actual items, affixes, prices and sold flags are saved with the entrance.
 let stock=armor.map(slot=>{let n=random(),r=n<.5?0:n<.85?1:n<.98?2:3,it=makeItem(l,r,slot);return {item:it,price:Math.max(18,Math.round(it.value*3.5)),sold:false}});
 let r=random(),it=makeItem(l,r<.90?6:r<.98?7:8,armor[Math.floor(random()*armor.length)]);
 stock.push({item:it,price:Math.max(17500+l*350,it.value*30),sold:false});gate.stock=stock;return stock;
}
function buildMarketScene(parent,gate){
 marketStock(parent,gate);
 let W=19,H=16,map=new Uint8Array(W*H),props=[],rooms=[{name:'Black Market',x:3,y:3,w:13,h:10}],point=(x,y)=>({x:x*32+16,y:y*32+16}),add=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 for(let y=2;y<=13;y++)for(let x=2;x<=16;x++)map[y*W+x]=(x===2||x===16||y===2||y===13)?2:1;
 add('return','guildExit',9,11);add('merchant','marketVendor',9,5);
 add('counter','marketCounter',9,6,{fw:176,fd:24});
 for(let [i,x,y] of [[0,4,4],[1,14,4],[2,4,10],[3,14,10]])add('torch-'+i,'torch',x,y);
 add('shelf-left','marketDisplay',5,4,{variant:0});add('shelf-right','marketDisplay',13,4,{variant:1});
 let side=gate.side,s={W,H,map,props,rooms,enemies:[],loot:side?.loot||[],biome:0,start:point(9,10),floor:parent.floor,seed:parent.seed^0x659d812,seen:new Set(side?.seen||[]),home:false,bossDead:false,secretKind:'market',gateId:gate.id};
 s.architecture=buildArchitecture(s).filter(a=>a.type!=='pot');return s
}
function marketGate(){return scene?.secretKind==='market'&&secretParent?.props.find(p=>p.id===scene.gateId&&p.kind==='market')}
function marketVendorNear(){return current==='dungeon'&&!!marketGate()&&scene.props.some(p=>p.type==='marketVendor'&&dist(p,player)<65)}
function purchaseMarket(index){
 let gate=marketGate(),q=gate?.stock?.[index];
 if(!marketVendorNear()||!q||q.sold||player.gold<q.price||player.bag.length>=PACK_SIZE)return false;
 player.gold-=q.price;player.bag.push(q.item);q.sold=true;persist();notify('Purchased '+q.item.name);return true
}
function marketPanel(){
 let gate=marketGate();if(!marketVendorNear()||!gate)return;
 let html=header('Varg Blackcoin · Black Market')+'<div class="profession-banner"><b>Smuggled armor</b><small>Floor '+scene.floor+' · '+coin(player.gold)+' · '+player.bag.length+' / '+PACK_SIZE+' pack slots</small></div><p class="muted">A one-of-a-kind stock for this floor. The most coveted relics of the depths demand a fortune.</p><button id="marketSell">Sell equipment / repair</button>';
 for(let [i,q] of gate.stock.entries()){let it=q.item,r=RARITIES[it.rarity];html+='<section class="stat-group"><div class="stat-row"><span><strong style="color:'+r[1]+'">'+esc(it.name)+'</strong><small>'+r[0]+' · Lv '+it.level+' · '+esc(it.slot)+'</small><small>'+esc(itemStatText(it))+'</small></span><b>'+coin(q.price)+'</b></div><button data-market-buy="'+i+'" '+(q.sold||player.gold<q.price||player.bag.length>=PACK_SIZE?'disabled':'')+'>'+(q.sold?'Sold':'Buy · '+coin(q.price))+'</button></section>'}
 openPanel('market',html);closeButton();$('marketSell').onclick=()=>inventoryPanel(null,true);document.querySelectorAll('[data-market-buy]').forEach(b=>b.onclick=()=>{if(purchaseMarket(+b.dataset.marketBuy))marketPanel()})
}
function breakDungeonPot(p){if(p.used||!scene.props.includes(p)||p.type!=='breakablePot')return false;p.used=true;oathEvent('pot',{prop:p});drop(p.x,p.y,'currency',{amount:Math.max(1,Math.round(integer(1,4)*(1+scene.floor*.25)))});burst(p.x,p.y-8,'#b98f70',8);log('Pot broken');maybeDropCosmetic(p.x,p.y,'pot');maybeDropChaosOrb(p);rootGroundOrb(p,'pot');persist();return true}
function drawMarketProp(c,p){
 let x=p.x,y=p.y;
 if(p.type==='breakablePot'){prop(c,x,y,'pot',p.variant||0,clock);return true}
 if(p.type==='marketVendor'){shadow(c,x,y,10);dwarf(c,x,y,CLASSES[3],2,0,0,true);c.font='bold 10px Georgia';c.fillStyle='#d9bc78';c.textAlign='center';c.fillText('Varg Blackcoin',x,y-43);return true}
 if(p.type==='marketCounter'){rect(c,x-89,y-21,178,24,'#251d20');rect(c,x-86,y-24,172,12,'#825737');rect(c,x-85,y-22,170,3,'#b17c48');rect(c,x-85,y-12,170,12,'#573924');for(let i=-80;i<83;i+=22){rect(c,x+i,y-10,18,8,'#6f492d');rect(c,x+i+7,y-7,3,2,'#bd9758')}for(let dx of [-66,52]){rect(c,x+dx-7,y-28,15,9,'#595e70');rect(c,x+dx-5,y-29,11,2,'#a3a9b2')}rect(c,x+15,y-31,8,9,'#876c37');rect(c,x+16,y-32,6,2,'#d1ae6c');return true}
 if(p.type==='marketDisplay'){rect(c,x-27,y-29,54,32,'#2d2523');rect(c,x-25,y-28,50,4,'#997149');rect(c,x-25,y-4,50,5,'#997149');for(let i=-19;i<20;i+=15){rect(c,x+i,y-20,11,12,p.variant?'#696f7a':'#695249');rect(c,x+i+1,y-21,9,3,p.variant?'#a1a7b6':'#a47e53')}return true}
 return false
}
