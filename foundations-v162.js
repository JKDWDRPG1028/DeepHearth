"use strict";
// v1.55: transactional save integrity, progression services, and memory trials.
// The primary key is deliberately isolated from older builds. Import once from
// the legacy key, never let a cached older release overwrite this release.
function scanSaveItems(s,repair=false){
 if(!s||!s.home||!s.chars)return false;
 const seen=new Set();let good=true;
 function keep(it){if(!it||typeof it.id!=='string')return true;if(seen.has(it.id)){good=false;return false}seen.add(it.id);return true}
 function list(a,extract=x=>x){if(!Array.isArray(a))return;for(let i=0;i<a.length;i++){let it=extract(a[i]);if(it&&!keep(it)&&repair){a.splice(i--,1)}}}
 function map(a){if(!a||typeof a!=='object')return;for(let k of Object.keys(a))if(a[k]&&!keep(a[k])&&repair)delete a[k]}
 // Prefer equipped items, then the pack, then storage, finally ground copies.
 for(let p of Object.values(s.chars)){map(p.gear);map(p.skins)}
 for(let p of Object.values(s.chars)){list(p.bag);list(p.cosmeticBag);list(p.legacy?.reserve);list(p.arenaSpoils);list(p.bank)}
 list(s.home.gearBank);list(s.home.skinBank);
 for(let p of Object.values(s.chars)){
  for(let run of [p.run,p.frontier?.run].filter(Boolean)){list(run.loot,l=>l.item);for(let g of run.props||[])list(g.side?.loot,l=>l.item)}
  for(let g of Object.values(p.waymarks||{}))list(g.side?.loot,l=>l.item);
 }
 return good;
}
function uniqueSaveItems(s){return scanSaveItems(s,false)}
function repairSaveItems(s){return scanSaveItems(s,true)}
let backupDB=null;
function openBackupDB(){
 if(typeof indexedDB==='undefined')return Promise.resolve(null);
 if(!backupDB)backupDB=new Promise(resolve=>{try{let req=indexedDB.open('deephearth-recovery-v161',1);req.onupgradeneeded=()=>req.result.createObjectStore('snapshots');req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);req.onblocked=()=>resolve(null)}catch(e){resolve(null)}});
 return backupDB
}
function mirrorSnapshot(latest,previous,reset=false){
 openBackupDB().then(db=>{if(!db)return;try{let tx=db.transaction('snapshots','readwrite'),st=tx.objectStore('snapshots');if(reset){st.delete('previous');st.delete('latest')}else if(previous)st.put(previous,'previous');st.put(latest,'latest')}catch(e){console.warn('Recovery archive unavailable',e)}})
}
function commitSaveSnapshot(snapshot,force=false,reset=false){
 if(!force&&localStorage.getItem(SAVE_KEY)!==saveRaw)throw Error('Stale save revision');
 let prior=localStorage.getItem(SAVE_KEY)??rootLegacyRaw();
 localStorage.setItem(SAVE_KEY,snapshot);saveRaw=snapshot;saveConflict=false;
 // Keep the previous snapshot in asynchronous IndexedDB, not another giant synchronous localStorage value.
 mirrorSnapshot(snapshot,prior,reset);
 if(reset){try{localStorage.removeItem(LEGACY_SAVE_KEY);localStorage.removeItem('deephearth-v160');localStorage.removeItem('deephearth-v159');localStorage.removeItem('deephearth-v158');localStorage.removeItem('deephearth-v157');localStorage.removeItem('deephearth-v156');localStorage.removeItem('deephearth-v155');localStorage.removeItem('deephearth-v1')}catch(e){}}
 if(typeof indexedDB==='undefined'){try{if(reset)localStorage.removeItem?.(SAVE_KEY+'-previous');else if(prior&&prior.length<800000)localStorage.setItem(SAVE_KEY+'-previous',prior)}catch(e){}}
}
async function getRecoverySnapshot(which='previous'){
 let db=await openBackupDB();if(db){let data=await new Promise(resolve=>{try{let req=db.transaction('snapshots','readonly').objectStore('snapshots').get(which);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null)}catch(e){resolve(null)}});if(data)return data}
 return which==='previous'?localStorage.getItem(SAVE_KEY+'-previous'):localStorage.getItem(SAVE_KEY)
}
async function restorePreviousSnapshot(){
 try{let raw=await getRecoverySnapshot();if(!raw){alert('No previous recovery snapshot is available. You can still restore a JSON export.');return}let s=JSON.parse(raw);repairSaveItems(s);if(!validSave(s))throw Error('Invalid recovery snapshot');if(!confirm('Restore the previous automatic snapshot? Current progress will be replaced.'))return;commitSaveSnapshot(JSON.stringify(s),true);location.reload()}catch(e){alert('Could not recover the previous snapshot: '+e.message)}
}
function accessibleInteraction(p){
 if(!scene||scene.home||scene.lake||scene.kaldhavn)return true;
 // Wall-mounted doors are reached from their marked walkable approach; pools
 // are deliberately interacted with from their banks.
 if(p.type==='pool')return true;
 return lineClear(player,p)
}
function fateOffers(){
 if(scene?.secretKind!=='reroll'||!secretParent)return [];
 let g=secretParent.props.find(q=>q.id===scene.gateId);if(!g)return [];
 const pool=[...new Set(eligibleStats(cl))],random=rng(secretParent.seed^0x155a27f1);
 // Fixed for the entire chamber; inspecting other pieces or reloading cannot reroll the offers.
 return Array.from({length:Math.min(5,pool.length)},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}
function evolveChaosOrb(a,b){
 if(!player||a===b||saveConflict)return false;let x=player.chaosOrbs.find(o=>o.id===a),y=player.chaosOrbs.find(o=>o.id===b);
 if(!x||!y||x.tier!==y.tier||x.tier>=5)return false;
 let out=makeChaosOrb(Math.random,x.tier+1);if(!validChaosOrb(out))return false;
 player.chaosOrbs=player.chaosOrbs.filter(o=>o!==x&&o!==y);player.chaosOrbs.push(out);persist();log('Evolved '+chaosOrbTitle(out),CHAOS_TIERS[out.tier][1]);return out
}
function chaosEvolutionPanel(id){
 let a=player.chaosOrbs.find(o=>o.id===id);if(!a||a.tier>=5)return;
 let matches=player.chaosOrbs.filter(o=>o.id!==id&&o.tier===a.tier);
 openPanel('chaosEvolution',header('Evolve Chaos Orb')+chaosCard(a)+'<p>Consume this orb and one other '+CHAOS_TIERS[a.tier][0]+' orb. Receive one '+CHAOS_TIERS[a.tier+1][0]+' orb with newly generated difficulties and rewards.</p>'+matches.map(o=>chaosCard(o)+'<button data-evolve="'+esc(o.id)+'">Combine these two orbs</button>').join('')+'<button id="evolveBack">Back to Chaos Orbs</button>');closeButton();$('evolveBack').onclick=()=>chaosPanel(false,id);
 document.querySelectorAll('[data-evolve]').forEach(b=>b.onclick=()=>{if(confirm('Consume both orbs permanently and evolve one next-tier orb?')){let out=evolveChaosOrb(id,b.dataset.evolve);if(out)chaosPanel(false,out.id)}})
}
function setExchangeCandidates(){return player.bag.filter(it=>heirloomSet(it)&&it.classId===cl.id&&!it.locked)}
function setExchangeMissing(d,slot){
 return !!d&&d.classId===cl.id&&HEIRLOOM_SLOTS.includes(slot)&&![...player.bag,...Object.values(player.gear),...(save.home.gearBank||[])].some(it=>it?.heirloomSet===d.id&&it.slot===slot)
}
function exchangeSetPieces(ids,setId,slot){
 let d=HEIRLOOM_BY_ID.get(setId),items=setExchangeCandidates().filter(it=>ids.includes(it.id));
 if(!isHub()||!save.home.craftsmen.some(k=>['smith','leather','tailor'].includes(k))||ids.length!==3||new Set(ids).size!==3||items.length!==3||!setExchangeMissing(d,slot))return false;
 let level=Math.max(1,Math.min(player.level,Math.round(items.reduce((n,it)=>n+it.level,0)/3)));
 let out=makeHeirloomSet(level,d,slot,cl);player.bag=player.bag.filter(it=>!ids.includes(it.id));player.bag.push(out);persist();return out
}
function heirloomExchangePanel(){
 let candidates=setExchangeCandidates(),allowed=isHub()&&save.home.craftsmen.some(k=>['smith','leather','tailor'].includes(k)),targets=HEIRLOOM_SETS.filter(d=>d.classId===cl.id).flatMap(d=>HEIRLOOM_SLOTS.filter(slot=>setExchangeMissing(d,slot)).map(slot=>[d,slot]));
 openPanel('setExchange',header('Heirloom exchange')+'<p>At the Hearth, a rescued armorer, leatherworker or tailor can exchange three unlocked set pieces in your pack for a missing piece of your chosen class set. The new item uses the average ingredient level, capped at your level.</p>'+(!allowed?'<p class="muted">Rescue a smith, leatherworker or tailor and return to the Hearth.</p>':'')+(allowed&&candidates.length>=3&&targets.length?'<label>Choose three pieces to sacrifice</label>'+candidates.map(it=>'<label class="item"><input type="checkbox" data-sacrifice="'+esc(it.id)+'"> '+esc(it.name)+' · Lv '+it.level+'</label>').join('')+'<label>Missing set piece</label><select id="setTarget">'+targets.map(([d,slot])=>'<option value="'+d.id+'|'+slot+'">'+esc(setPieceName(d,slot))+'</option>').join('')+'</select><button id="setTrade">Exchange three pieces</button>':'<p>Collect at least three eligible pieces and have a missing set slot.</p>')+'<button id="setBack">Profession mastery</button>');closeButton();$('setBack').onclick=professionProgressPanel;if($('setTrade'))$('setTrade').onclick=()=>{let ids=[...document.querySelectorAll('[data-sacrifice]')].filter(b=>b.checked).map(b=>b.dataset.sacrifice),[d,slot]=$('setTarget').value.split('|');if(ids.length!==3){notify('Select exactly three pieces');return}if(confirm('Sacrifice these three pieces, including their upgrades, gems and runes?')){let out=exchangeSetPieces(ids,d,slot);if(out){notify('Crafted '+out.name);heirloomExchangePanel()}}}
}
function catalystRefine(id,g){
 let job=refineJob(id);if(!isHub()||!job||!save.home.craftsmen.includes(job)||!Number.isInteger(g)||g<3||g>6||skillLevel(job)<refineSkill(g)||player.maxFloor<refineDepth(g)||craftStockCount(id,g)<1||craftStockCount('guardianCatalyst',3)<1||player.gold<60*g)return false;
 if(INGREDIENTS[id]?.fixedGrade!=null)return false;
 craftUseMat(id,g,1);craftUseMat('guardianCatalyst',3,1);player.gold-=60*g;addMat(id,g+1);trainProf(job,3+g);persist();return true
}
function catalystPanel(){
 let options=Object.keys(INGREDIENTS).filter(id=>refineJob(id)&&INGREDIENTS[id].fixedGrade==null).flatMap(id=>[3,4,5,6].filter(g=>craftStockCount(id,g)>0).map(g=>[id,g]));
 openPanel('catalystRefine',header('Guardian catalyst refinement')+'<p>Guardians have a 20% chance to drop a forge catalyst on eligible new dungeon floors. Use one catalyst to raise one Superior or higher ingredient by one grade. Existing mastery and depth requirements still apply.</p><p>Available catalysts: '+craftStockCount('guardianCatalyst',3)+'</p>'+options.map(([id,g])=>'<div class="item"><div><strong>'+esc(matLabel(id,g+1))+'</strong><small>1 '+esc(matLabel(id,g))+' · 1 catalyst · '+coin(g*60)+' · skill '+refineSkill(g)+' · floor '+refineDepth(g)+'</small></div><button data-catalyst="'+id+':'+g+'">Refine</button></div>').join('')+'<button id="catalystBack">Profession mastery</button>');closeButton();$('catalystBack').onclick=professionProgressPanel;document.querySelectorAll('[data-catalyst]').forEach(b=>b.onclick=()=>{let [id,g]=b.dataset.catalyst.split(':');if(catalystRefine(id,+g))catalystPanel();else notify('Refinement requirements not met')})
}
// Three progressively longer rounds. Unlimited retries with no timer.
const MEMORY_RUNES=['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ','ᚷ','ᚹ','ᛉ'];
function makeMemoryTrial(seed){
 let random=rng(seed^0x32a155),rounds=[4,6,8].map(n=>Array.from({length:n},()=>Math.floor(random()*9)));
 return {mode:'memory',rounds,stage:0,entered:[],preview:true,moves:0,solved:false,offers:[],reward:null}
}
function validMemoryTrial(t,own,learn){
 return Array.isArray(t.rounds)&&t.rounds.length===3&&t.rounds.every((r,i)=>Array.isArray(r)&&r.length===[4,6,8][i]&&r.every(v=>Number.isInteger(v)&&v>=0&&v<9))&&Number.isInteger(t.stage)&&t.stage>=0&&t.stage<=3&&typeof t.preview==='boolean'&&Array.isArray(t.entered)&&t.entered.length< (t.stage===3?1:t.rounds[t.stage].length)&&t.entered.every((v,i)=>v===t.rounds[t.stage]?.[i])&&Number.isSafeInteger(t.moves)&&t.moves>=0&&t.solved===(t.stage===3)&&Array.isArray(t.offers)&&t.offers.length<=2&&new Set(t.offers).size===t.offers.length&&t.offers.every(own)&&(t.offers.length!==2||TRIAL_BY_ID.get(t.offers[0]).passive!==TRIAL_BY_ID.get(t.offers[1]).passive)&&(t.reward==null||t.solved&&t.offers.includes(t.reward)&&learn.includes(t.reward))
}
function memoryPress(i){
 let g=trialGate(),t=g?.trial;if(!trialNear()||!t||t.solved||t.preview||!Number.isInteger(i)||i<0||i>=9)return false;
 t.moves++;if(i!==t.rounds[t.stage][t.entered.length]){t.entered=[];t.preview=true;notify('The pattern faded. Study it and try again.');persist();return true}
 t.entered.push(i);if(t.entered.length===t.rounds[t.stage].length){t.stage++;t.entered=[];t.preview=true;if(t.stage===3){t.solved=true;trialOffers(g);let orb=rootGrantOrb('puzzle');notify('The Loom yields its knowledge!'+(orb?'\nTALENT ORB FOUND!':''),4)}else notify('Pattern mastered — next round',2)}
 persist();return true
}
function memoryTrialHTML(t){
 let seq=t.rounds[t.stage];
 return '<p>Study the runes from left to right, then reproduce their order. Complete three patterns. You can reveal the pattern and retry as often as needed.</p><div class="inv-summary"><span>Round '+(t.stage+1)+' / 3</span><span>'+t.entered.length+' / '+seq.length+' correct</span></div>'+(t.preview?'<div class="memory-pattern">'+seq.map((v,i)=>'<span><small>'+(i+1)+'</small>'+MEMORY_RUNES[v]+'</span>').join('')+'</div><button id="memoryBegin" class="primary">Hide pattern &amp; begin</button>':'<div class="memory-pattern">'+seq.map((v,i)=>'<span>'+(i<t.entered.length?MEMORY_RUNES[v]:'◇')+'</span>').join('')+'</div>')+'<div class="memory-grid">'+MEMORY_RUNES.map((r,i)=>'<button data-trial-rune="'+i+'" '+(t.preview?'disabled':'')+'>'+r+'</button>').join('')+'</div><button id="trialReset">Show pattern / retry</button>'
}
function prepareArchNav(s){
 if(s.archNav||s.archNavBuilding)return;
 // One immutable terrain grid per Hearth layout; batch work into small chunks.
 if(s.runehaven&&archTerrainCache?.W===s.W*2&&archTerrainCache?.H===s.H*2){s.archNav=archTerrainCache;return}
 let W=s.W*2,H=s.H*2,base=new Uint8Array(W*H),i=0;s.archNavBuilding=true;
 function slice(){let end=performance.now()+7;do{let x=i%W,y=Math.floor(i/W);base[i]=homesteadTerrainPass(s,x*16+8,y*16+8,8)?1:0;i++}while(i<base.length&&performance.now()<end);
 if(i<base.length)setTimeout(slice,0);else{s.archNav={W,H,base};s.archNavBuilding=false;if(s.runehaven)archTerrainCache=s.archNav}}
 setTimeout(slice,0)
}
let archTerrainCache=null;

async function exportRecoveryArchive(){
 try{let raw=await getRecoverySnapshot('latest');if(!raw){alert('No recovery archive yet.');return}let data=new Blob([raw],{type:'application/json'}),url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download='Deephearth-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}catch(e){alert('Recovery archive unavailable: '+e.message)}
}
