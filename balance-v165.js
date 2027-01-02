"use strict";
// v1.65 — additive save fields; original characters, node IDs and stock IDs remain unchanged.
const BALANCE_MATERIALS=['iron','hide','thread','bone','ember','dust','ore','gem','sage','root','bloom','warrensSeal','rootamber','frostShard','emberCore','veilCrystal'];
const BALANCE_VOUCHER='forgeWrit';
INGREDIENTS[BALANCE_VOUCHER]={name:"Master's forge writ",source:'Earn at the Hearth through mastery expeditions: clear three deep frontier floors deathlessly, with both minibosses and 80% of foes defeated.',icon:'✦',fixedGrade:4};
const BALANCE_MODES=['off','combat','exploration'];
function validBalanceSave(s){
 if(s.settings.autoMode!=null&&!BALANCE_MODES.includes(s.settings.autoMode))return false;
 let b=s.home.balance;if(b==null)return true;
 if(!b||typeof b!=='object'||Array.isArray(b))return false;
 if(!Array.isArray(b.discovered)||b.discovered.length>STOCK_TYPES.length||new Set(b.discovered).size!==b.discovered.length||b.discovered.some(id=>STOCK_BY_ID.get(id)?.slot.id!==id))return false;
 let f=b.builder;if(f!=null&&(!f||!(f.kind==='section'&&STOCK_SECTIONS.some(s=>s.name===f.key)||f.kind==='known'&&b.discovered.includes(f.key))))return false;
 let e=b.expedition;if(e!=null&&(!e||!Number.isInteger(e.progress)||e.progress<0||!balanceExpeditionRule(e.id,e.grade)||e.progress>=balanceExpeditionRule(e.id,e.grade).clears))return false;
 if(!b.last||typeof b.last!=='object'||Array.isArray(b.last)||Object.entries(b.last).some(([id,n])=>!ROOT_TREES[id]||!Number.isSafeInteger(n)||n<0||n>(s.chars[id]?.maxFloor||0)))return false;
 return true
}
function normalizeBalance(s){
 let h=s.home;
 s.settings.autoMode ||= s.settings.auto?'combat':'off';
 s.settings.auto=s.settings.autoMode!=='off';
 h.balance ||= {discovered:[],builder:null,expedition:null,last:{}};
 let b=h.balance,found=new Set(b.discovered);
 // Existing saved counts retain a key even after the last piece is placed. Legacy
 // placement and discoverable IDs also count as proof of an earlier dungeon find.
 for(let id of [...Object.keys(h.cellarStock||{}).map(Number),...Object.values(h.cellarPieces||{}),...(h.decor||[])]){
  let d=CONSTRUCTION_BY_ID.get(id),a=STOCK_BY_ID.get(id)||d&&STOCK_BY_ID.get(stockId(d));if(a)found.add(a.slot.id)
 }
 b.discovered=[...found];return b
}
function balanceRecordDiscovery(id){let a=STOCK_BY_ID.get(id),b=normalizeBalance(save);if(a&&!b.discovered.includes(a.slot.id))b.discovered.push(a.slot.id)}
function balanceBuilderPool(s){
 if(!player||player.frontier||s.floor<player.maxFloor)return [];
 let b=normalizeBalance(save),f=b.builder;
 if(!f)return [];
 if(f.kind==='known')return STOCK_TYPES.filter(a=>a.id===f.key&&b.discovered.includes(a.id));
 let pool=STOCK_TYPES.filter(a=>a.section===f.key),unknown=pool.filter(a=>!b.discovered.includes(a.id));
 return unknown.length&&pool.every(a=>!a.g.mystic)?unknown:pool
}
function balanceBuilderChance(pool){
 if(pool.length===1&&pool[0].g.mystic){return [1,.85,.65,.38,.18,.09][pool[0].g.r]??.09}
 // Mystical categories preserve weighted rarity and are not guaranteed every floor.
 return pool.every(a=>a.g.mystic)?.55:1
}
function balanceSupplyBundle(g){
 return g.paving||g.key==='paving'?[8,12]:g.roof||g.bridge?[6,10]:g.bundle
}
function balanceHub(){return !!player&&!!scene&&isHub()&&!scene.arena&&!rowBoatActive()&&!architectActive()}
function balanceSetBuilder(kind,key){
 if(!balanceHub())return false;
 let b=normalizeBalance(save),old=b.builder;
 if(kind==='none')b.builder=null;
 else if(kind==='section'&&STOCK_SECTIONS.some(s=>s.name===key))b.builder={kind,key};
 else if(kind==='known'&&b.discovered.includes(key))b.builder={kind,key};
 else return false;
 if(!persist(true)){b.builder=old;notify('Commission not saved');return false}return true
}
function builderCommissionName(b=normalizeBalance(save)){let f=b.builder;return !f?'None':f.kind==='section'?f.key:STOCK_BY_ID.get(f.key)?.slot.name||'None'}
function builderCommissionPanel(){
 if(!balanceHub()){notify('Visit the Hearth to select a commission');return}
 let b=normalizeBalance(save),known=STOCK_TYPES.filter(a=>b.discovered.includes(a.id)).sort((a,z)=>a.name.localeCompare(z.name));
 let html=header('Builder’s commissions')+'<p>Focus the next unexplored frontier floors on a kind of supply. Collect its extra cache in the dungeon; stock is never granted here. Existing floors and revisits are unchanged. Non-magical categories favor undiscovered types; rare arcane finds retain their weighted rarity.</p><div class="item"><strong>Current: '+esc(builderCommissionName(b))+'</strong><button id="clearBuilderFocus">Clear</button></div><h3>Search for discoveries</h3><div class="list">'+STOCK_SECTIONS.map(s=>'<button data-builder-section="'+esc(s.name)+'">'+esc(s.name)+'</button>').join('')+'</div><h3>Find matching stock</h3><p class="muted">Only previously discovered types can be selected individually, even if their current stock is zero.</p><select id="builderKnown" aria-label="Previously discovered supply" style="width:100%;padding:10px;margin:6px 0;background:#221f1c;color:#e9dfca;border:1px solid #a88c59;border-radius:6px" '+(!known.length?'disabled':'')+'>'+known.map(a=>'<option value="'+a.id+'">'+esc(a.name)+' · '+stockCount(a.id)+' in stock</option>').join('')+'</select><button id="builderKnownConfirm" '+(!known.length?'disabled':'')+'>Seek selected item</button><button id="balanceHearthBack">Back to Hearth</button>';
 openPanel('builderCommission',html);closeButton();
 document.querySelectorAll('[data-builder-section]').forEach(el=>el.onclick=()=>{if(balanceSetBuilder('section',el.dataset.builderSection))builderCommissionPanel()});
 $('clearBuilderFocus').onclick=()=>{if(balanceSetBuilder('none'))builderCommissionPanel()};
 $('builderKnownConfirm').onclick=()=>{if(balanceSetBuilder('known',Number($('builderKnown').value)))builderCommissionPanel()};
 $('balanceHearthBack').onclick=hearthPanel
}
function balanceExpeditionRule(id,grade){
 if(id===BALANCE_VOUCHER&&grade===4)return {job:'smith',skill:135,depth:40,clears:3};
 if(!BALANCE_MATERIALS.includes(id)||!Number.isInteger(grade)||grade<3||grade>7)return null;
 return {job:refineJob(id),skill:[0,0,0,51,95,135,180,225][grade],depth:[0,0,0,15,25,40,55,75][grade],clears:[0,0,0,2,3,4,5,7][grade]}
}
function balanceExpeditionEligible(rule){return rule&&save.home.craftsmen.includes(rule.job)&&skillLevel(rule.job)>=rule.skill&&player.maxFloor>=rule.depth}
function balanceExpeditionName(e){return !e?'None':matLabel(e.id,e.grade)}
function balanceSetExpedition(id,grade){
 if(!balanceHub())return false;
 let b=normalizeBalance(save),old=b.expedition,r=balanceExpeditionRule(id,grade);
 if(id==null)b.expedition=null;
 else if(!balanceExpeditionEligible(r)){notify('More profession mastery or dungeon depth required');return false}
 else if(old?.id===id&&old.grade===grade)return true;
 else b.expedition={id,grade,progress:0};
 if(!persist(true)){b.expedition=old;notify('Expedition not saved');return false}return true
}
function balanceExpeditionClear(s){
 if(!legacyFrontier(s)||!s.bossDead)return false;
 let b=normalizeBalance(save),e=b.expedition;if(!e||s.floor<=(b.last[player.classId]||0))return false;
 let rule=balanceExpeditionRule(e.id,e.grade),run=s.legacyRun,live=s.enemies.filter(e=>!e.wardStone&&!e.adaptiveSummon),minis=live.filter(e=>e.talentMini);
 if(!rule||!balanceExpeditionEligible(rule)||s.floor<rule.depth||!run?.verified||run.deaths!==0||minis.length<2||!minis.every(e=>e.dead)||live.filter(e=>e.dead).length<Math.ceil(live.length*.8))return false;
 // Reusing the same floor cannot earn an additional mark. This state is saved
 // with the same descent snapshot as every other frontier-clear reward.
 b.last[player.classId]=s.floor;e.progress++;
 if(e.progress>=rule.clears){
  if(!addMat(e.id,e.grade,1)){e.progress=rule.clears-1;return false}
  e.progress=0;notify('Mastery expedition completed · '+balanceExpeditionName(e),4);log('Expedition reward: '+balanceExpeditionName(e),'#d2b77b')
 }else log('Expedition progress '+e.progress+'/'+rule.clears,'#d2b77b');
 return true
}
function balanceExpeditionPanel(){
 if(!balanceHub()){notify('Visit the Hearth to choose an expedition');return}
 let e=normalizeBalance(save).expedition,opts=BALANCE_MATERIALS.flatMap(id=>[3,4,5,6,7].map(grade=>({id,grade,rule:balanceExpeditionRule(id,grade)}))).filter(x=>balanceExpeditionEligible(x.rule));
 let wr=balanceExpeditionRule(BALANCE_VOUCHER,4);
 if(balanceExpeditionEligible(wr))opts.push({id:BALANCE_VOUCHER,grade:4,rule:wr});
 let html=header('Mastery expeditions')+'<p>Earn one selected high-grade material (or a forge writ) for a series of qualifying frontier clears. Each clear must be deathless, defeat the guardian and both Worldroot minibosses, and defeat at least 80% of enemies. Progress counts when descending; revisits do not count.</p><div class="item"><div><strong>'+esc(balanceExpeditionName(e))+'</strong><small>'+(e?e.progress+' / '+balanceExpeditionRule(e.id,e.grade).clears+' qualifying floors':'No expedition selected')+'</small></div><button id="expeditionClear">Clear</button></div><h3>Available pursuits</h3>';
 html+=opts.length?'<select id="expeditionChoice" aria-label="Expedition reward" style="width:100%;padding:10px;margin:6px 0;background:#221f1c;color:#e9dfca;border:1px solid #a88c59;border-radius:6px">'+opts.map(x=>'<option value="'+x.id+':'+x.grade+'">'+esc(matLabel(x.id,x.grade))+' · '+x.rule.clears+' clears, depth '+x.rule.depth+'+</option>').join('')+'</select><button id="expeditionChoose">Begin selected expedition</button>':'<p class="muted">Unlock a relevant craftsman, build profession mastery to 51+, and reach depth 15 to begin Superior material pursuits.</p>';
 html+='<p class="muted">Changing the chosen reward resets incomplete progress. Master’s forge writs require Blacksmithing 135 and depth 40; each discounts one Epic-or-higher reforge by 30%, up to 2 gold. Rewards repeat only after completing another expedition.</p><button id="balanceHearthBack">Back to Hearth</button>';
 openPanel('masteryExpeditions',html);closeButton();
 $('expeditionClear').onclick=()=>{if(e?.progress&&!confirm('Discard this incomplete expedition?'))return;if(balanceSetExpedition(null))balanceExpeditionPanel()};
 if($('expeditionChoose'))$('expeditionChoose').onclick=()=>{let [id,g]=$('expeditionChoice').value.split(':');if(e?.progress&&(e.id!==id||e.grade!==+g)&&!confirm('Changing reward discards incomplete expedition progress. Continue?'))return;if(balanceSetExpedition(id,+g))balanceExpeditionPanel()};
 $('balanceHearthBack').onclick=hearthPanel
}
function balanceExpeditionSummary(){
 let b=normalizeBalance(save),e=b.expedition;
 return '<div class="item"><div><strong>Builder’s commission</strong><small>'+esc(builderCommissionName(b))+' · Dungeon-earned stock only</small></div><button id="builderCommission">Manage</button></div><div class="item"><div><strong>Mastery expedition</strong><small>'+esc(balanceExpeditionName(e))+(e?' · '+e.progress+'/'+balanceExpeditionRule(e.id,e.grade).clears:'')+'</small></div><button id="materialExpedition">Manage</button></div>'
}
function balanceAutoMode(){return save.settings.auto?(BALANCE_MODES.includes(save.settings.autoMode)&&save.settings.autoMode!=='off'?save.settings.autoMode:'combat'):'off'}
function balanceAutoLabel(){return {off:'Off',combat:'Combat',exploration:'Exploration'}[balanceAutoMode()]}
function balanceCycleAuto(){
 let a=save.settings.auto,m=save.settings.autoMode,next=BALANCE_MODES[(BALANCE_MODES.indexOf(balanceAutoMode())+1)%3];
 save.settings.autoMode=next;save.settings.auto=next!=='off';if(!persist(true)){save.settings.auto=a;save.settings.autoMode=m}
}
function balanceAutoUtility(s){return 1+s.find*.006+s.goldFind*.003+s.fishFortune*.004+s.petSpeed*.001+s.speed*.002+s.regen*.01}
function balanceAutoEquip(it,old){
 let mode=balanceAutoMode();if(mode==='off'||!compatible(it,it.slot)||it.locked||heirloomGear(it)||heirloomGear(old)||old?.locked||old?.reforgedFrom!=null||old?.set!=null)return false;
 // Never auto-equip a regional set item: its potential bonuses are for manual choice.
 if(it.set!=null)return false;
 if(!old)return true;
 let f=Math.max(1,player.floor),next={...player,gear:{...player.gear,[it.slot]:it}};
 let a=adaptivePower(player,cl,f),b=adaptivePower(next,cl,f);
 let offense=b.offense/Math.max(.000001,a.offense),durability=b.durability/Math.max(.000001,a.durability);
 if(mode==='combat')return offense>=.97&&durability>=.97&&b.power>a.power*1.015;
 let utility=balanceAutoUtility(statFor(cl,next))/balanceAutoUtility(statFor(cl,player));
 return offense>=.90&&durability>=.90&&b.power>=a.power*.9&&Math.pow(b.power/Math.max(.000001,a.power),.65)*Math.pow(utility,.35)>1.015
}
function balanceBasicTarget(i){return nearestEnemy(i===0&&cl.id==='rogue'?Math.min(165,60+cl.range+14):165)}
function balanceSkillTarget(i,kind){
 if(kind&&ROOT_TARGETED.has(kind))return !!rootOathTarget(kind);
 if(kind==='shot'||kind==='leech')return !!nearestEnemy(kind==='shot'?165:70);
 if(kind)return true;
 if(i===0&&['archer','rogue'].includes(cl.id))return !!balanceBasicTarget(i);
 return true
}
function balanceBulwarkDuration(potency){return Math.min(8,Math.max(6,6*potency))}
// Shared recovery prevents two shield skills from alternating past the intended
// downtime. The normal per-slot cooldown UI/save includes the shared recovery.
function balanceShieldDuration(kind,i,potency=1,learned=null){
 if(learned)return 0;
 if(!kind&&cl.id==='templar'&&i===1)return balanceBulwarkDuration(potency);
 return ({rootBastion:6,rootSanctuary:5,rootWell:4,rootBloodguard:4,rootStand:4,ward:4.4})[kind]||0
}
function balanceSharedShield(i,kind,potency,learned){
 let duration=balanceShieldDuration(kind,i,potency,learned);if(!duration)return;
 let lock=duration/.75;buff.rootShieldLock=Math.max(buff.rootShieldLock||0,lock);
 for(let j=0;j<2;j++){let t=equippedTrial(j),k=!t&&player.altSlot===j&&player.path!=null?PATHS[cl.id][player.path]?.[2]:null;if(balanceShieldDuration(k,j,1,t))cd[j]=Math.max(cd[j],lock)}
}

function balanceOathMinCooldown(kind,i=-1,potency=1,learned=null){
 if(!learned&&!kind&&cl.id==='templar'&&i===1)return balanceBulwarkDuration(potency)/.75;
 return ({rootBastion:8,rootSanctuary:7,rootWell:6,rootBloodguard:6,rootStand:6,ward:6})[kind]||0
}
function balanceFmt(n){return +(Number(n)||0).toFixed(2)}
function rootEffectiveNodeHtml(n,owned){
 let oldNodes=player.rootNodes,without={...player,rootNodes:owned?oldNodes.filter(k=>k!==n.id):oldNodes.slice()},withNode={...player,rootNodes:owned?oldNodes.slice():[...oldNodes,n.id]};
 let a=statFor(cl,without),b=statFor(cl,withNode),field=n.stat==='damage'?'weaponDamage':n.stat,delta=(b[field]||0)-(a[field]||0),overflow=b.rootOverflow-a.rootOverflow;
 let text='Current-gear effect: '+balanceFmt(a[field])+' → '+balanceFmt(b[field])+(Math.abs(delta)<.000001?' (no direct gain at current cap or equipment)':' (+'+balanceFmt(delta)+')');
 if(overflow>0.000001)text+=' · Overflow mastery: '+balanceFmt(overflow)+' points; recovery '+balanceFmt(a.rootRecovery)+'% → '+balanceFmt(b.rootRecovery)+'%; capacity bonus '+balanceFmt(a.rootMastery)+'% → '+balanceFmt(b.rootMastery)+'%; passive resource recovery bonus '+balanceFmt(a.rootMastery/2)+'% → '+balanceFmt(b.rootMastery/2)+'%.';
 if(n.effect&&ROOT_SOFT_CAPS[n.effect]!=null&&(rootBonuses(withNode).fx[n.effect]||0)>ROOT_SOFT_CAPS[n.effect])text+=' · Deep effect ranks use diminishing returns.';
 return '<small style="color:'+(Math.abs(delta)<.000001?'#d9b27d':'#a8d0ae')+'">'+esc(text)+'</small>'
}
function balanceDepthAdvice(){
 let floor=player.floor+1,gear=Object.values(player.gear).filter(it=>it&&!isCosmetic(it)),avg=gear.reduce((n,it)=>n+it.level*(itemCondition(it)===0?.5:1),0)/Math.max(1,gear.length),coverage=gear.length/slots(cl).length;
 return {floor,level:Math.max(1,floor-3),gear:Math.max(1,floor-5),avg:Math.round(avg),warn:player.level<floor-3||avg<floor-5||floor>=10&&coverage<.65}
}
function balanceDepthHtml(){
 let d=balanceDepthAdvice();return '<div class="item"><div><strong>Recommended for floor '+d.floor+'</strong><small>Character Lv '+d.level+'+ · average gear Lv '+d.gear+'+ · you: Lv '+player.level+', gear avg '+d.avg+'. '+(d.warn?'You may be underprepared; explore and upgrade before descending. Continue if you prefer.':'Your level and gear meet these broad guidelines.')+'</small><small>Threat, build, equipment coverage and skill also affect difficulty.</small></div></div>'
}
