"use strict";
// The Loom of Echoes — independently generated, persistent optional class trials.
const TRIAL_RATE=.015,TRIAL_N=6;
GUILD_DATA.runeTrial={name:'Loom of Echoes',zone:'Loom of Echoes',color:'#97c7da',arch:'door',chance:TRIAL_RATE};
GUILD_PROP_TYPES.push('trialLoom');
// Names and mechanically distinct class recipes. Effects are applied by the shared
// combat executor, not merely presented as descriptions. P: chance / recovery.
const TRIAL_PASSIVE_ROWS={
 berserker:[
 ['Bloodwake',.11,9,'leech',.90,.30,'physical'],['Riven Edge',.10,11,'cleave',.65,65,'physical'],['Ashen Frenzy',.09,13,'haste',5,0,'physical'],['Berserk Heart',.08,15,'fury',6,0,'physical'],['Ironblood',.09,14,'ward',.19,6,'physical'],['Sunder the Mountain',.08,12,'stun',.65,1.3,'physical'],['Warborn Breath',.12,10,'resource',22,0,'physical']],
 archer:[
 ['Hawkeye Echo',.10,10,'strike',1.1,0,'physical'],['Raven Flight',.09,12,'cleave',.60,85,'physical'],['Briar Barb',.12,10,'snare',.45,4,'nature'],['Winter Fletching',.08,14,'stun',.50,1.5,'frost'],['Hunter’s Pace',.09,13,'haste',6,0,'physical'],['Greenwood Renewal',.08,16,'heal',.11,0,'nature'],['Quiver of the Hunt',.12,9,'resource',24,0,'physical']],
 templar:[
 ['Oathbound Aegis',.10,14,'ward',.24,6,'arcane'],['Gleaming Judgment',.09,11,'strike',.95,0,'arcane'],['Hammer’s Sentence',.10,12,'stun',.55,1.2,'physical'],['Vigil of Stone',.08,14,'guard',5,0,'physical'],['Dawn’s Mercy',.09,14,'heal',.13,0,'arcane'],['Consecrated Ground',.08,14,'cleave',.70,65,'fire'],['Unbroken Oath',.11,10,'resource',20,0,'arcane']],
 rogue:[
 ['Venom Kiss',.12,10,'dot',.95,4,'poison'],['Nightfang Echo',.10,11,'leech',.85,.36,'shadow'],['Silent Edge',.10,10,'strike',1.15,0,'physical'],['Phantom Tempo',.09,13,'haste',5,0,'shadow'],['Crippling Needle',.10,11,'snare',.45,5,'poison'],['Veil of Ash',.08,15,'ward',.18,5,'shadow'],['Second Wind',.12,9,'resource',24,0,'physical']],
 sorcerer:[
 ['Cinder Spark',.11,10,'dot',1.05,4,'fire'],['Frost Rune',.09,12,'stun',.55,1.4,'frost'],['Forked Storm',.09,13,'cleave',.75,90,'lightning'],['Void Echo',.09,11,'strike',1.05,0,'shadow'],['Runeflow',.12,10,'resource',25,0,'arcane'],['Astral Shell',.08,15,'ward',.25,6,'arcane'],['Spell Torrent',.08,14,'haste',6,0,'arcane']],
 knight:[
 ['Mountain’s Edge',.10,11,'cleave',.80,75,'physical'],['Iron Resolve',.09,14,'guard',5,0,'physical'],['King’s Verdict',.09,12,'strike',1.2,0,'physical'],['Anvil Blow',.10,12,'stun',.65,1.4,'physical'],['Stoneblood',.09,15,'heal',.12,0,'nature'],['Gilded Plate',.08,15,'ward',.24,6,'physical'],['March of Steel',.11,10,'resource',22,0,'physical']],
 cleric:[
 ['Mercy’s Touch',.10,14,'heal',.15,0,'arcane'],['Radiant Echo',.10,11,'strike',1,0,'arcane'],['Sanctified Aegis',.09,14,'ward',.24,7,'arcane'],['Ember Psalm',.09,12,'dot',.95,5,'fire'],['Ashes to Light',.08,14,'cleave',.75,75,'arcane'],['Hymn of Renewal',.12,10,'resource',25,0,'arcane'],['Stillness of the Soul',.09,13,'snare',.55,4,'frost']]
};
// A: name, resource cost, recovery seconds, effect, magnitude, secondary parameter, school.
const TRIAL_CAST_ROWS={
 berserker:[
 ['Ruinous Whirlwind',26,15,'cleave',2.15,82,'physical'],['Blood of the Mountain',24,32,'heal',.28,0,'physical'],['Fell Axe',22,14,'strike',3.0,0,'physical'],['Searing Wound',22,20,'dot',3.0,5,'fire'],['Unchained Fury',25,34,'fury',9,0,'physical'],['Ironhide Roar',20,29,'guard',7,0,'physical'],['Skullbreaker',24,20,'stun',2.0,2.4,'physical']],
 archer:[
 ['Starfall Volley',26,19,'cleave',2.25,100,'physical'],['Briarheart Arrow',22,16,'snare',2.1,6,'nature'],['Piercing Moon',25,17,'strike',3.4,0,'physical'],['Winter’s Talon',24,23,'stun',1.8,2.1,'frost'],['Huntsman’s Refuge',22,30,'ward',.40,8,'nature'],['Winds of the Hunt',20,28,'haste',9,0,'physical'],['Venomwood Bolt',22,18,'dot',3.0,6,'poison']],
 templar:[
 ['Aegis of Dawn',25,33,'ward',.48,9,'arcane'],['Hammer of the Sun',25,17,'strike',3.1,0,'arcane'],['Oath of Immovable Stone',24,30,'guard',8,0,'physical'],['Radiant Reckoning',28,19,'cleave',2.3,80,'fire'],['Mercy of the Forge',26,34,'heal',.33,0,'arcane'],['Seal of Silence',20,20,'stun',1.8,2.4,'arcane'],['Consecrating Brand',22,18,'dot',2.8,5,'fire']],
 rogue:[
 ['Night of Knives',25,17,'cleave',2.25,78,'physical'],['Heartseeker',24,16,'strike',3.35,0,'physical'],['Black Venom',22,18,'dot',3.35,6,'poison'],['Shadow Siphon',24,24,'leech',2.0,.70,'shadow'],['Phantom Shroud',22,30,'ward',.37,7,'shadow'],['Dance of Blades',20,28,'haste',8,0,'physical'],['Frost Needle',20,20,'stun',1.9,2.2,'frost']],
 sorcerer:[
 ['Meteor of Muspel',32,20,'cleave',2.6,100,'fire'],['Eternal Winter',26,23,'snare',2.25,7,'frost'],['Thunder Spear',28,16,'strike',3.45,0,'lightning'],['Astral Bulwark',25,34,'ward',.45,9,'arcane'],['Living Cinder',24,18,'dot',3.4,6,'fire'],['Timeweave',25,30,'haste',9,0,'arcane'],['Void Collapse',26,24,'stun',2.1,2.4,'shadow']],
 knight:[
 ['Earthsplitter',28,18,'cleave',2.55,86,'physical'],['Crown of Iron',24,32,'guard',8,0,'physical'],['Kingslayer',25,16,'strike',3.35,0,'physical'],['Anvil of Judgment',25,22,'stun',2.2,2.5,'physical'],['Mountain’s Refuge',24,33,'ward',.45,9,'physical'],['Banner of Resolve',22,34,'heal',.30,0,'physical'],['Crushing Advance',25,30,'fury',8,0,'physical']],
 cleric:[
 ['Halo of Renewal',30,35,'heal',.38,0,'arcane'],['Ark of the Covenant',26,34,'ward',.48,9,'arcane'],['Dawnfire',29,19,'cleave',2.35,90,'fire'],['Judgment of Stars',27,16,'strike',3.15,0,'arcane'],['Sacred Embers',24,18,'dot',3.05,6,'fire'],['Chains of Penance',24,23,'snare',2.15,7,'frost'],['Hallowed Vigil',25,30,'guard',8,0,'arcane']]
};
const TRIAL_SKILLS=CLASSES.flatMap(c=>[
 ...TRIAL_PASSIVE_ROWS[c.id].map(([name,chance,cd,kind,power,extra,school],i)=>({id:c.id+':p'+i,classId:c.id,name,chance,cd,kind,power,extra,school,passive:true})),
 ...TRIAL_CAST_ROWS[c.id].map(([name,cost,cd,kind,power,extra,school],i)=>({id:c.id+':a'+i,classId:c.id,name,cost,cd,kind,power,extra,school,passive:false}))
]);
const TRIAL_BY_ID=new Map(TRIAL_SKILLS.map(d=>[d.id,d]));
function trialClassDefs(id,passive){return TRIAL_SKILLS.filter(d=>d.classId===id&&d.passive===passive)}
function normTrials(p){p.trialLearned??=[];p.trialSlots??=[null,null];p.trialReady??={};p.trialCursor??=0;return p}
function validTrials(s){
 for(let p of Object.values(s.chars)){
  let own=id=>TRIAL_BY_ID.get(id)?.classId===p.classId,learn=p.trialLearned??[],slots=p.trialSlots??[null,null],ready=p.trialReady??{};
  if(!Number.isSafeInteger(p.trialCursor??0)||(p.trialCursor??0)<0||(p.trialCursor??0)>6||!Array.isArray(learn)||learn.length>14||new Set(learn).size!==learn.length||!learn.every(own)||!Array.isArray(slots)||slots.length!==2||!slots.every(id=>id===null||learn.includes(id)&&!TRIAL_BY_ID.get(id)?.passive)||slots[0]!==null&&slots[0]===slots[1]||!ready||typeof ready!=='object'||Array.isArray(ready)||!Object.entries(ready).every(([id,t])=>learn.includes(id)&&Number.isSafeInteger(t)&&t>=0))return false;
  for(let run of [p.run,p.frontier?.run].filter(Boolean))for(let g of run.props.filter(x=>x.kind==='runeTrial')){
   let t=g.trial;if(!t){if(g.side)return false;continue}if(t.mode==='memory'){if(!validMemoryTrial(t,own,learn))return false;continue}
   let board=b=>Array.isArray(b)&&b.length===36&&b.every(x=>x===0||x===1);
   if(!board(t.initial)||!board(t.board)||!Number.isSafeInteger(t.moves)||t.moves<0||typeof t.solved!=='boolean'||t.solved!==t.board.every(x=>x===0)||!Array.isArray(t.offers)||t.offers.length>2||new Set(t.offers).size!==t.offers.length||!t.offers.every(own)||t.offers.length===2&&TRIAL_BY_ID.get(t.offers[0]).passive===TRIAL_BY_ID.get(t.offers[1]).passive||t.reward!=null&&(!t.solved||!t.offers.includes(t.reward)||!learn.includes(t.reward)))return false;
  }
 }
 return true
}
// Difficulty is derived from unique, learned class passives, never a second
// mutable counter that could drift on reload or when changing loadouts.
function trialPassiveCount(p=player){return (p?.trialLearned||[]).filter(id=>{let d=TRIAL_BY_ID.get(id);return d?.passive&&d.classId===p.classId}).length}
function addTrialPressure(s,packed){
 // Pack snapshots already include the entire population, living and dead.
 // Never repopulate a saved floor, a sanctuary, or an entrance camp.
 if(packed||s.home||s.secretKind)return;
 let pressure=trialPassiveCount(),reachable=pressure?dungeonReachable(s):null;
 if(!pressure)return;
 let region=REGIONS[s.biome];
 for(let i=1;i<s.rooms.length;i++){
  let r=s.rooms[i],rand=rng(s.seed^Math.imul(i+1,0x54fb859d)^0x1d563a9b),points=[];
  // Room tiles only, reachable dry ground; the entry room is deliberately
  // exempt. Avoid all props (including gathering nodes), and occupied tiles.
  for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){
   let p={x:x*32+16,y:y*32+16};
   if(!reachable.has(y*s.W+x)||s.map[y*s.W+x]!==1||s.props.some(q=>!q.used&&dist(q,p)<25)||s.enemies.some(q=>dist(q,p)<25))continue;
   points.push(p)
  }
  for(let j=0;j<pressure&&points.length;j++){
   let index=Math.floor(rand()*points.length),p=points.splice(index,1)[0];
   // The usual regional mix and low-floor elite restriction apply;
   // never create a second floor boss.
   let tier=rand()<.09?2:rand()<.27?1:0;if(s.floor<3&&tier===2)tier=1;
   let pool=region.pool[tier],def=ENEMIES[pool[Math.floor(rand()*pool.length)]];
   let foe=makeEnemy(def,p,s.floor,'loom-'+i+'-'+j);s.enemies.push(foe)
  }
 }
}
function trialToggle(board,i){let x=i%TRIAL_N,y=Math.floor(i/TRIAL_N);for(let [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1]]){let a=x+dx,b=y+dy;if(a>=0&&a<TRIAL_N&&b>=0&&b<TRIAL_N)board[b*TRIAL_N+a]^=1}return board}
function solveTrialBoard(board){
 // Enumerate possible first-row choices, chase every remaining lit rune down.
 // Return shortest valid set of moves, never expose it in the play UI.
 let best=null;
 for(let bits=0;bits<64;bits++){let b=board.slice(),moves=[];for(let x=0;x<6;x++)if(bits&(1<<x)){trialToggle(b,x);moves.push(x)}
  for(let y=1;y<6;y++)for(let x=0;x<6;x++)if(b[(y-1)*6+x]){let i=y*6+x;trialToggle(b,i);moves.push(i)}
  if(b.every(v=>v===0)&&(!best||moves.length<best.length))best=moves;
 }
 return best
}
function generateTrialBoard(seed){
 let random=rng(seed^0x4fb26dd1);
 for(let i=0;i<64;i++){let b=Array(36).fill(0),choices=Array.from({length:36},(_,j)=>j),n=14+Math.floor(random()*8);
  for(let j=0;j<n;j++){let k=Math.floor(random()*choices.length);trialToggle(b,choices.splice(k,1)[0])}
  let solution=solveTrialBoard(b);if(solution&&solution.length>=12&&b.filter(Boolean).length>=10)return b
 }
 let b=Array(36).fill(0);for(let i of [0,1,3,5,6,8,10,13,15,17,18,21,24,27,29,30,33,35])trialToggle(b,i);return b
}
function addRuneTrialFloor(s,packed){
 if(packed||s.home||s.secretKind||player?.frontier||player?.trialLearned?.length>=14)return;
 if(legacyOf(player).loomClues<25&&rng(s.seed^0x5d62d9ac)()>=chaosHiddenRate(s,TRIAL_RATE))return;
 let p=guaranteedGuildGate(s,'runeTrial',rng(s.seed^0x614814e1));
 s.props.push({...p,id:'rune-trial',type:'guildGate',kind:'runeTrial'});
 if(!s.architecture.some(a=>a.type===p.arch&&Math.hypot(a.x-p.ax,a.y-p.ay)<2))s.architecture.push({x:p.ax,y:p.ay,type:p.arch,variant:0})
}
function buildTrialScene(parent,gate){
 let W=19,H=19,map=new Uint8Array(W*H),props=[],rooms=[{name:'The Loom of Echoes',x:3,y:3,w:13,h:13}],point=(x,y)=>({x:x*32+16,y:y*32+16}),seed=(parent.seed^0x37258bfd)>>>0;
 for(let y=3;y<16;y++)for(let x=3;x<16;x++)map[y*W+x]=1;
 for(let y=2;y<=16;y++)for(let x=2;x<=16;x++)if(!map[y*W+x])map[y*W+x]=2;
 if(!gate.trial||!gate.trial.solved&&gate.trial.mode!=='memory')gate.trial=makeMemoryTrial(parent.seed);
 props.push({id:'loom',type:'trialLoom',...point(9,7),kind:'runeTrial'},{id:'return',type:'guildExit',...point(9,14)});
 for(let [i,[x,y]] of [[4,4],[14,4],[4,12],[14,12],[7,5],[11,5]].entries())props.push({id:'torch'+i,type:'torch',...point(x,y)});
 let s={W,H,map,props,rooms,enemies:[],loot:[],seed,biome:4,start:point(9,12),floor:parent.floor,seen:new Set(gate.side?.seen||[]),home:false,bossDead:false,secretKind:'runeTrial',gateId:gate.id};
 s.architecture=buildArchitecture(s);return s
}
function trialGate(){return current==='dungeon'&&scene?.secretKind==='runeTrial'?secretParent?.props.find(p=>p.id===scene.gateId&&p.kind==='runeTrial'):null}
function trialNear(){return !!trialGate()&&scene.props.some(p=>p.type==='trialLoom'&&dist(p,player)<65)}
function trialOffers(g){
 let t=g.trial;if(t.offers.length)return;
 let r=rng(secretParent.seed^0x7aec1350);for(let kind of [true,false]){let options=trialClassDefs(cl.id,kind).filter(d=>!player.trialLearned.includes(d.id));if(options.length)t.offers.push(options[Math.floor(r()*options.length)].id)}
}
function trialPress(i){
 let g=trialGate(),t=g?.trial;if(t?.mode==='memory')return memoryPress(i);if(!trialNear()||!t||t.solved||!Number.isInteger(i)||i<0||i>=36)return false;
 trialToggle(t.board,i);t.moves++;if(t.board.every(v=>v===0)){t.solved=true;trialOffers(g);let orb=rootGrantOrb('puzzle');notify('The Loom yields its knowledge!'+(orb?'\nTALENT ORB FOUND!':''),4)}
 persist();return true
}
function trialReset(){let t=trialGate()?.trial;if(t?.mode==='memory'){if(!trialNear()||t.solved)return false;t.entered=[];t.preview=true;persist();return true}if(!trialNear()||!t||t.solved)return false;t.board=t.initial.slice();t.moves=0;persist();return true}
function trialClaim(id){
 let t=trialGate()?.trial;if(!trialNear()||!t?.solved||t.reward||!t.offers.includes(id)||player.trialLearned.includes(id)||TRIAL_BY_ID.get(id)?.classId!==cl.id)return false;
 let d=TRIAL_BY_ID.get(id);player.trialLearned.push(id);t.reward=id;persist();notify('Knowledge awakened: '+d.name+(d.passive?' · '+loomBurdenText():''),5);return true
}
function trialPrompt(p){if(p.type==='trialLoom')return 'Inspect the Rune Loom';if(p.type==='guildGate'&&p.kind==='runeTrial')return 'Inspect a concealed rune passage';return ''}
function trialPanel(){
 let t=trialGate()?.trial;if(!trialNear()||!t)return;
 let html=header('Loom of Echoes');
 if(t.reward){let d=TRIAL_BY_ID.get(t.reward);html+='<div class="profession-banner"><b>Knowledge awakened</b><small>'+esc(d.name)+' · '+(d.passive?'Permanent passive':'Castable ability')+'</small></div><p>'+esc(trialDesc(d))+'</p><button id="trialCodex">View abilities & passives</button>'}
 else if(t.solved){trialOffers(trialGate());html+='<p>Choose one permanent reward. The other will remain within the Loom.</p><div class="profession-banner"><b>Echo burden · '+loomBurdenText()+'</b><small>Passives stack and remain active forever. Every learned passive adds one enemy per combat room. Learning a castable ability adds no enemies.</small></div>'+t.offers.filter(id=>!player.trialLearned.includes(id)).map(id=>{let d=TRIAL_BY_ID.get(id);return '<div class="recipe-card"><strong style="color:#b7a5e9">'+esc(d.name)+'</strong><small>'+esc(trialDesc(d))+'</small>'+(d.passive?'<small>After learning: +'+(trialPassiveCount()+1)+' foes per combat room on new floors.</small>':'<small>No additional enemies.</small>')+'<button data-trial-reward="'+esc(id)+'">Learn '+(d.passive?'passive':'ability')+'</button></div>'}).join('');if(!t.offers.length)html+='<p>All knowledge for this dwarf has been mastered.</p>'}
 else if(t.mode==='memory'){html+=memoryTrialHTML(t)}
 else{html+='<p>Extinguish every rune. Touching a rune reverses it and its four orthogonal neighbors. No timer or failed-attempt penalty.</p><div class="inv-summary"><span>'+t.board.filter(Boolean).length+' / 36 lit</span><span>'+t.moves+' moves</span></div><div class="trial-grid">'+t.board.map((v,i)=>'<button class="trial-rune '+(v?'lit':'')+'" data-trial-rune="'+i+'" aria-label="'+String.fromCharCode(65+i%6)+(Math.floor(i/6)+1)+(v?' lit':' dark')+'"><span>'+['ᚠ','ᚢ','ᚦ','ᚨ','ᚱ','ᚲ'][i%6]+'</span></button>').join('')+'</div><button id="trialReset">Restart pattern</button><p class="muted">You may leave and return before descending. Your pattern and moves are saved.</p>'}
 openPanel('trial',html);closeButton();if($('memoryBegin'))$('memoryBegin').onclick=()=>{if(trialNear()){t.preview=false;t.entered=[];persist();trialPanel()}};document.querySelectorAll('[data-trial-rune]').forEach(b=>b.onclick=()=>{if(trialPress(+b.dataset.trialRune))trialPanel()});document.querySelectorAll('[data-trial-reward]').forEach(b=>b.onclick=()=>{if(confirm(TRIAL_BY_ID.get(b.dataset.trialReward)?.passive?'Learn this permanent passive? Every newly generated combat room will gain one additional enemy.':'Learn this castable ability permanently?')&&trialClaim(b.dataset.trialReward))trialPanel()});if($('trialReset'))$('trialReset').onclick=()=>{if(trialReset())trialPanel()};if($('trialCodex'))$('trialCodex').onclick=trialCodex
}
function drawTrialProp(c,p){
 if(p.type!=='trialLoom')return false;let x=p.x,y=p.y,solved=trialGate()?.trial?.solved;
 shadow(c,x,y,40);poly(c,[[x-38,y-7],[x-30,y-37],[x+30,y-37],[x+38,y-7],[x+25,y+7],[x-25,y+7]],'#343941');
 rect(c,x-31,y-34,62,26,'#5c696e');rect(c,x-29,y-32,58,22,'#20282d');
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){let col=solved?'#847f55':(hash(i,j,p.x)>.50?'#74c6d2':'#394e5b');rect(c,x-26+i*9,y-29+j*6,7,4,col)}
 glow(c,x,y-18,52,solved?'#e3cb7444':'#87cbed44');return true
}
function trialDesc(d){
 let pct=n=>Math.round(n*100)+'%',school=d.school==='arcane'?'arcane':d.school;
 let effect={
 strike:()=>pct(d.power)+' of your main attack damage as '+school+' damage to one target.',
 cleave:()=>pct(d.power)+' of your main attack damage as '+school+' damage to up to four nearby foes (radius '+d.extra+').',
 dot:()=>pct(d.power)+' of your main attack damage as '+school+' damage over '+d.extra+' seconds.',
 leech:()=>pct(d.power)+' of your main attack damage as '+school+' damage; heal for '+pct(d.extra)+' of damage actually dealt.',
 snare:()=>pct(d.power)+' of your main attack damage as '+school+' damage and slow the target for '+d.extra+' seconds.',
 stun:()=>pct(d.power)+' of your main attack damage as '+school+' damage, interrupt and stun for '+d.extra+' seconds (boss stuns capped at 0.35 seconds).',
 heal:()=> 'Restore '+pct(d.power)+' of maximum health.',
 ward:()=> 'Absorb up to '+pct(d.power)+' of maximum health for '+d.extra+' seconds.',
 guard:()=> 'Reduce incoming damage by 30% for '+d.power+' seconds (shared mitigation cap).',
 haste:()=> 'Increase basic attack/casting speed by 30% for '+d.power+' seconds.',
 fury:()=> 'Increase your direct attack damage by 25% for '+d.power+' seconds.',
 resource:()=> 'Restore '+d.power+' '+(MANA_CLASSES.has(d.classId)?'mana':'energy')+'.'
 }[d.kind]();
 return (d.passive?Math.round(d.chance*100)+'% chance on a successful hero hit · '+d.cd+'s internal recovery. ':d.cost+' '+(MANA_CLASSES.has(d.classId)?'mana':'energy')+' · '+d.cd+'s base recovery. ')+effect
}
let trialShield=0,trialDots=[];
function trialAttackPower(st){return usesMana()?st.magicDamage:st.physicalDamage}
function trialDamage(e,amount,school,color,st){
 if(!e||e.dead||!combatLocation())return 0;if(e.wardStone){hitWardStone(e,amount,color);return 0}if(wardHit(e))return 0;
 let wounded=e.hp<e.max*.5,origin=scene,n=outgoingMitigation(e,amount*heirloomOutgoing(e,st),school,st.armorPen),dealt=Math.min(e.hp,n);damageEnemy(e,n,color,false);if(scene===origin){let steal=heirloomLifeSteal(wounded);if(steal>0)healHero(dealt*steal);heirloomHit(e,dealt,false)}return dealt
}
function trialTarget(d){return nearestEnemy(['archer','sorcerer','cleric'].includes(cl.id)?165:attackReach()+22)}
const TRIAL_OFFENSIVE=new Set(['strike','cleave','dot','leech','snare','stun']);
function applyTrialEffect(d,e,st,potency=1){
 let color=ELEMENT_COLORS[d.school]||'#d9b6e8',damage=trialAttackPower(st)*d.power*potency,kind=d.kind;
 if(TRIAL_OFFENSIVE.has(kind)){
  if(!e||e.dead)return false;
  if(kind==='cleave'){let host=scene,targets=scene.enemies.filter(t=>!t.dead&&dist(t,e)<=d.extra&&lineClear(player,t)).sort((a,b)=>dist(a,e)-dist(b,e)).slice(0,4);for(let t of targets){if(scene!==host)break;trialDamage(t,damage,d.school,color,st)}}
  else if(kind==='dot'){let existing=trialDots.find(q=>q.scene===scene&&q.e===e&&q.id===d.id);let q={scene,e,id:d.id,n:damage/d.extra,count:d.extra,left:1,school:d.school,color,pen:st.armorPen};if(existing)Object.assign(existing,q);else trialDots.push(q);e.aggro=true}
  else {let dealt=trialDamage(e,damage,d.school,color,st);if(kind==='leech')healHero(dealt*d.extra);if(!e.dead&&kind==='snare')e.slow=Math.max(e.slow||0,d.extra);if(!e.dead&&kind==='stun'){if(interruptEnemy(e))heirloomInterrupted();e.stun=Math.max(e.stun||0,ENEMIES[e.type].tier===3?.35:d.extra)}}
  burst(e.x,e.y-8,color,10)
 }else{
  if(kind==='heal')healHero(st.hp*d.power*Math.min(1.35,potency));
  if(kind==='resource'){let key=resourceKey(),max=key==='mana'?st.mana:st.maxEnergy;player[key]=Math.min(max,(player[key]||0)+d.power)}
  if(kind==='ward'){if(!(buff.trialWard>0))trialShield=0;trialShield=Math.max(trialShield,st.hp*d.power*Math.min(1.35,potency));buff.trialWard=Math.max(buff.trialWard||0,d.extra)}
  if(kind==='guard')buff.trialGuard=Math.max(buff.trialGuard||0,d.power);
  if(kind==='haste')buff.trialHaste=Math.max(buff.trialHaste||0,d.power);
  if(kind==='fury')buff.trialFury=Math.max(buff.trialFury||0,d.power);
  burst(player.x,player.y-12,color,17)
 }
 return true
}
function trialProc(e,dealt,random=Math.random){
 if(!player||!combatLocation()||dealt<=0||scene.secretKind==='runeTrial')return false;
 let now=Date.now(),passives=player.trialLearned.map(id=>TRIAL_BY_ID.get(id)).filter(d=>d?.passive&&d.classId===player.classId);
 if(!passives.length)return false;
 // All learned passives remain equipped simultaneously. Each available
 // passive gets its own chance roll; after a successful proc, the NEXT
 // passive in acquisition order has first priority for the next hit.
 // Effects with distinct kinds can coexist. Individual recoveries prevent
 // one skill from dominating, and bonus damage cannot start another proc.
 let start=(player.trialCursor||0)%passives.length;
 for(let i=0;i<passives.length;i++){
  let index=(start+i)%passives.length,d=passives[index];
  if(player.trialReady[d.id]>now||TRIAL_OFFENSIVE.has(d.kind)&&e.dead||random()>=d.chance)continue;
  let old=player.trialReady[d.id];
  player.trialReady[d.id]=now+d.cd*1000;
  if(applyTrialEffect(d,e,stat())){
   player.trialCursor=(index+1)%passives.length;addFloat(player.x,player.y-36,d.name,'#c5aedc');persist();return true
  }
  if(old===undefined)delete player.trialReady[d.id];else player.trialReady[d.id]=old
 }
 return false
}
function tickTrialCombat(dt){
 if(!(buff.trialWard>0))trialShield=0;
 trialDots=trialDots.filter(q=>q.scene===scene&&!q.e.dead&&q.count>0);
 for(let q of trialDots){q.left-=dt;if(q.left>0||q.e.dead)continue;q.left+=1;q.count--;trialDamage(q.e,q.n,q.school,q.color,{armorPen:q.pen});if(paused||q.scene!==scene)break}
}
function trialAbsorb(v){if(!(buff.trialWard>0)||trialShield<=0)return v;let n=Math.min(v,trialShield);trialShield-=n;if(n>0)addFloat(player.x,player.y-44,'Echo ward '+Math.round(n),'#b9d6dc');return v-n}
function drawTrialAura(c){if(!(buff.trialWard>0||buff.trialGuard>0||buff.trialHaste>0||buff.trialFury>0))return;c.save();c.strokeStyle=buff.trialWard>0?'#91cdd5':buff.trialFury>0?'#d39375':'#bbacdb';c.lineWidth=1.5;c.globalAlpha=.78;c.beginPath();c.ellipse(player.x,player.y-2,19,8,0,0,Math.PI*2);c.stroke();c.restore()}
function equippedTrial(i){let d=TRIAL_BY_ID.get(player?.trialSlots?.[i]);return d&&player.trialLearned.includes(d.id)&&!d.passive?d:null}
function trialReadySeconds(d){return Math.max(0,(player.trialReady[d.id]||0)-Date.now())/1000}
function canChangeTrialLoadout(){return !inCombat()&&!cast&&!dash&&cd[0]<=0&&cd[1]<=0}
function setTrialLoadout(slot,id){
 if(![0,1].includes(slot)||!canChangeTrialLoadout())return false;
 if(id==='path'){if(player.path===null)return false;player.altSlot=slot;player.trialSlots[slot]=null}
 else if(id==='original'){if(player.altSlot===slot)player.altSlot=null;player.trialSlots[slot]=null}
 else {let d=TRIAL_BY_ID.get(id);if(!d||d.passive||!player.trialLearned.includes(id)||d.classId!==cl.id)return false;
  if(player.altSlot===slot)player.altSlot=null;player.trialSlots[1-slot]=player.trialSlots[1-slot]===id?null:player.trialSlots[1-slot];player.trialSlots[slot]=id}
 refreshSkillLabels();persist();return true
}
function trialPassiveHtml(){
 let list=player.trialLearned.map(id=>TRIAL_BY_ID.get(id)).filter(d=>d?.passive);
 return '<section class="stat-group"><h3>Loom passives · '+list.length+' / 7</h3><div class="stat-row"><span><strong>Echo burden</strong><small>All learned passives active. '+loomBurdenText()+' on new floors.</small></span><b>'+trialPassiveCount()+'</b></div>'+(list.length?list.map(d=>'<div class="stat-row"><span><strong style="color:#bba6e0">'+esc(d.name)+'</strong><small>'+esc(trialDesc(d))+'</small></span><b>'+Math.round(d.chance*100)+'%</b></div>').join(''):'<p class="muted">No Loom passives discovered.</p>')+'</section>'
}
function trialCodex(){
 let list=player.trialLearned.map(id=>TRIAL_BY_ID.get(id)).filter(Boolean),path=player.path!==null?PATHS[cl.id][player.path]:null,swappable=canChangeTrialLoadout();
 let html=header('Abilities & passives')+'<div class="profession-banner"><b>'+list.filter(d=>d.passive).length+'/7 passives · '+list.filter(d=>!d.passive).length+'/7 Loom abilities</b><small>Change signature slots outside combat when both are ready. All learned passives stay active together and rotate proc priority, each with its own recovery. Echo burden: '+loomBurdenText()+' per new combat room.</small></div>';
 if(!swappable)html+='<p class="muted">Finish combat and wait for both signature slots to recover before changing your loadout.</p>';
 for(let i=0;i<2;i++){let choose=equippedTrial(i)?.id||(player.altSlot===i&&path?'path':'original');let options=[['original',cl.skills[i][0]],...(path?[['path',path[1]]]:[]),...list.filter(d=>!d.passive).map(d=>[d.id,d.name])];html+='<label class="muted" for="trialSlot'+i+'">Signature slot '+(i+1)+'</label><select id="trialSlot'+i+'" data-trial-slot="'+i+'" '+(!swappable?'disabled':'')+'>'+options.map(([id,name])=>'<option value="'+esc(id)+'" '+(choose===id?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select>'}
 html+='<h3>Original signatures</h3>'+cl.skills.map(s=>'<div class="recipe-card"><strong>'+esc(s[0])+'</strong><small>'+esc(s[1])+' · '+s[2]+' resource · '+s[3]+'s base recovery</small></div>').join('');
 let surv=SURVIVAL[cl.id];html+='<div class="recipe-card"><strong>'+esc(surv.name)+' · Survival</strong><small>'+esc(surv.desc)+'</small></div>';
 let training=meleeTraining();html+='<div class="recipe-card"><strong>Dash</strong><small>Three sequentially recharging dash charges, usable while moving · '+(training?.dashCost||16)+' energy · '+(training?.dashCD||2.9)+'s base recovery'+(training?' · brief melee invulnerability':'')+'.</small></div>';
 if(guildJoined()){let k=guildFor(cl.id),ability=k==='eldr'?['Rejuvenation & sacred reach',ELDR_PASSIVE_DESC]:k==='hunter'?['Twin Shot','Always active: 15% chance per basic bow shot to fire a second full-damage arrow.']:k==='thief'?['Stealth & Pickpocket','Hide for 15 seconds (20 energy); move 30% slower and avoid visible enemy detection cones. Detection, attacking or dashing ends stealth. Pickpocket a living enemy once while hidden (8 energy); stolen loot is additional. Neither has a cooldown.']:k==='fighter'?['Rally','+30% damage and +12 percentage points life steal for 12 seconds · 20 resource · 75s recovery.']:['Well of Knowledge','Random 30-second blessing: +30% basic casting speed, burning aura, or frost chains · 30 resource · 120s recovery.'];html+='<div class="recipe-card"><strong>'+esc(ability[0])+' · Guild</strong><small>'+esc(ability[1])+'</small></div>'}

 if(path)html+='<div class="recipe-card"><strong>'+esc(path[1])+' · '+esc(path[0])+'</strong><small>'+esc(PATH_DESC[path[2]])+' · 10% stronger specialization potency · 9.5s recovery</small></div>';
 html+='<h3>Discovered castable abilities</h3>'+(list.some(d=>!d.passive)?list.filter(d=>!d.passive).map(d=>'<div class="recipe-card"><strong style="color:#bba6e0">'+esc(d.name)+'</strong><small>'+esc(trialDesc(d))+'</small></div>').join(''):'<p class="muted">Discover a Loom of Echoes to learn additional abilities.</p>')+trialPassiveHtml()+'<button id="codexStats">Character stats</button>';
 openPanel('codex',html);closeButton();$('codexStats').onclick=characterStatsPanel;document.querySelectorAll('[data-trial-slot]').forEach(b=>b.onchange=()=>{setTrialLoadout(+b.dataset.trialSlot,b.value);trialCodex()})
}

function loomBurdenText(){let n=trialPassiveCount();return '+'+n+' foes'}
