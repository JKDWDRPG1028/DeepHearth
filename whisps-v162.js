"use strict";
// Original spirits of the Deep, an independent collectible support companion.
const WHISP_CHANCE=.00025;
const WHISP_ROWS=[
['heart','Emberheart','#f19a7b','✚',70,'Mends 8% maximum health when below 55% in combat.'],
['pulse','Quickvein','#e4cf81','ϟ',45,'Restores 15 energy when energy falls below 40%.'],
['mana','Moonwell','#80c9fc','◈',45,'Restores 15% maximum mana when below 40% (mana classes only).'],
['stun','Knell','#c3a2e9','✦',45,'Stuns a nearby ordinary attacking enemy for 1.2 seconds.'],
['slow','Rimewing','#9ad8fc','❄',40,'Slows a nearby ranged attacker for 4 seconds.'],
['root','Briarlock','#a4c97a','❧',50,'Roots a nearby charging ordinary enemy for 2 seconds.'],
['frost','Snowmote','#c0eaff','✧',55,'Slows up to three nearby enemies for 2 seconds.'],
['interrupt','Hushbell','#dfd4ba','◉',35,'Interrupts one normal enemy wind-up, not special reaction attacks.'],
['spark','Copperbolt','#f7d477','ϟ',30,'Strikes a nearby ordinary enemy for 35% of your attack damage.'],
['fire','Cinderling','#ed814e','✹',50,'Singes up to three nearby ordinary enemies for 16% of your attack damage each.'],
['execute','Graveglint','#c9b6ab','☾',60,'Finishes a nearby ordinary enemy below 8% health.'],
['poison','Mossdrop','#a1db70','❧',70,'Cleanses poison when afflicted.'],
['chill','Thawseed','#f6b083','☀',65,'Cleanses chilling effects when afflicted.'],
['bleed','Redstitch','#d5757e','✚',65,'Cleanses bleeding when afflicted.'],
['curse','Dawnveil','#efe2a2','✦',80,'Cleanses a shadow curse when afflicted.'],
['ward','Oathglass','#d1d9ac','◇',90,'Grants a 2-second protective ward below 35% health in combat.'],
['killheal','Gravesong','#c9a0ba','♫',35,'Restores 4% maximum health after a kill while below 70% health.'],
['eliteenergy','Ironpulse','#dca86b','⟐',45,'Restores 20 energy when you defeat an elite or miniboss.'],
['barrel','Copperkin','#d7ac64','¤',45,'Grants a few extra copper when you break a dungeon barrel.'],
['cache','Tinkerlight','#b3b9ce','⚙',90,'Recovers one extra crafting scrap from a chest or cache.'],
['bait','Reedflit','#9fc9a6','≈',90,'Returns one bait on a successful catch.'],
['ore','Gemwhisper','#b1a1ed','◆',90,'Recovers one extra Common ore when mining a dungeon vein.'],
['herb','Sagebud','#8ac5a2','✿',90,'Recovers one extra Common herb from a dungeon bush.'],
['bite','Ripplewatch','#80d2d9','◌',60,'Extends the reeling window by 0.25 seconds on one cast.'],
['secret','Veilseeker','#bfa6eb','☽',0,'Senses the direction of a possible hidden passage on entering a new frontier floor.'],
['oreguide','Stonefinder','#abbbc8','⬡',0,'Senses the direction of the nearest ore vein on entering a new frontier floor.'],
['fishguide','Poolstar','#71c9e7','≈',0,'Senses the nearest fishing pool on entering a new frontier floor.'],
['chestguide','Giltglimmer','#e8bc65','◇',0,'Senses the nearest chest or cache on entering a new frontier floor.'],
['craftguide','Wayfarer','#edc9a8','✥',0,'Senses a lost craftsman on entering a new frontier floor.'],
['trap','Wardspark','#e9c2a2','⚠',45,'Warns of a nearby active trap without identifying its type or marking the map.']
];
const WHISPS=WHISP_ROWS.map((r,i)=>({id:r[0],name:r[1],color:r[2],glyph:r[3],cd:r[4],desc:r[5],shape:i%6,variant:Math.floor(i/6),index:i}));
const WHISP_BY_ID=new Map(WHISPS.map(w=>[w.id,w]));
function rollWhisp(r=Math.random()){if(!Number.isFinite(r)||r<0||r>=WHISPS.length*WHISP_CHANCE)return null;return WHISPS[Math.min(WHISPS.length-1,Math.floor(r/WHISP_CHANCE))]}
function validWhispLoot(q){return q?.type==='whisp'&&WHISP_BY_ID.has(q.whispId)}
function activeWhisp(){return WHISP_BY_ID.get(player?.whispId)}
function maybeDropWhisp(p,random=Math.random){if(!player||current!=='dungeon'||scene.home||scene.lake||scene.arena||!scene.props.includes(p)||p.type!=='barrel'||!p.used||p.whispRolled)return false;p.whispRolled=true;let w=rollWhisp(random());if(!w)return false;drop(p.x,p.y,'whisp',{whispId:w.id});log('A Whisp has appeared! '+w.name,w.color);notify('WHISP FOUND!\n'+w.name,4);return true}
function takeWhisp(l){let w=WHISP_BY_ID.get(l.whispId);if(!w)return false;save.home.whisps ||= [];if(save.home.whisps.includes(w.id)){save.home.materials+=3;save.home.whispEssence=(save.home.whispEssence||0)+1;log(w.name+' already bonded · 3 scrap + 1 spirit essence',w.color)}else{save.home.whisps.push(w.id);log('Whisp bonded: '+w.name,w.color);notify('WHISP BONDED!\n'+w.name,4)}return true}
function equipWhisp(id){if(!player||current!=='home'||!scene.home||architectActive()||id!=null&&!save.home.whisps?.includes(id))return false;player.whispId=id;persist();return true}
function whispReady(id){let w=activeWhisp();return w?.id===id&&Date.now()>=(player.whispReadyAt||0)&&!scouting&&!guildStealth()}
function whispProc(w){player.whispReadyAt=Date.now()+w.cd*1000;burst(player.x+13,player.y-24,w.color,8);log(w.name+' · aid granted',w.color)}
function whispCombatTarget(e){return !e.dead&&!e.wardStone&&!e.adaptiveSummon&&!e.talentMini&&ENEMIES[e.type]?.tier<3&&e.aggro&&!e.intent?.reaction&&!warded(e)&&dist(e,player)<145&&lineClear(player,e)}
function whispTick(){
 let w=activeWhisp();if(!w||paused||!oathMain()||scouting||guildStealth()||resting||rowBoatActive())return;
 if(w.cd===0){whispFloorGuide(w);return}
 if(!whispReady(w.id))return;let st=stat(),engaged=inCombat(),nearby=()=>scene.enemies.filter(whispCombatTarget).sort((a,b)=>dist(a,player)-dist(b,player)),e,targets,action=null;
 switch(w.id){
 case 'heart':if(engaged&&player.hp<st.hp*.55)action=()=>healHero(st.hp*.08);break;
 case 'pulse':if(engaged&&player.energy<st.maxEnergy*.4)action=()=>player.energy=Math.min(st.maxEnergy,player.energy+15);break;
 case 'mana':if(engaged&&st.mana>0&&player.mana<st.mana*.4)action=()=>player.mana=Math.min(st.mana,player.mana+st.mana*.15);break;
 case 'stun':e=nearby().find(t=>t.wind>0||dist(t,player)<45);if(e)action=()=>{interruptEnemy(e);e.stun=Math.max(e.stun||0,1.2);e.charge=null};break;
 case 'slow':e=nearby().find(t=>ENEMIES[t.type].attack==='ranged'&&!(t.slow>0));if(e)action=()=>e.slow=4;break;
 case 'root':e=nearby().find(t=>t.charge&&!t.intent?.reaction);if(e)action=()=>{e.guildRoot=Math.max(e.guildRoot||0,2);e.charge=null};break;
 case 'frost':targets=nearby().filter(t=>!(t.slow>0)).slice(0,3);if(targets.length>=2)action=()=>targets.forEach(t=>t.slow=2);break;
 case 'interrupt':e=nearby().find(t=>t.wind>0&&t.intent&&!t.intent.reaction);if(e)action=()=>interruptEnemy(e);break;
 case 'spark':e=nearby()[0];if(e)action=()=>damageEnemy(e,Math.max(1,st.damage*.35),w.color);break;
 case 'fire':targets=nearby().slice(0,3);if(targets.length>=2)action=()=>targets.forEach(t=>damageEnemy(t,Math.max(1,st.damage*.16),w.color));break;
 case 'execute':e=nearby().find(t=>t.hp<=t.max*.08);if(e)action=()=>damageEnemy(e,e.hp,w.color);break;
 case 'poison':case 'chill':case 'bleed':case 'curse':if(player.statuses[w.id]?.left>0)action=()=>delete player.statuses[w.id];break;
 case 'ward':if(engaged&&player.hp<st.hp*.35&&!(buff.shield>0))action=()=>buff.shield=2;break;
 case 'trap':if(scene.props.some(p=>!p.used&&['tacticalTrap','guildTrap'].includes(p.type)&&dist(p,player)<115&&lineClear(player,p)))action=()=>notify('Wardspark senses a nearby trap',2);break;
 }
 if(action){player.whispReadyAt=Date.now()+w.cd*1000;action();whispProc(w);persist()}
}
let whispNextTick=0;
function tickWhisp(){if(clock<whispNextTick)return;whispNextTick=clock+.3;whispTick()}
function whispFloorGuide(w){let key=scene.floor+':'+scene.seed;if(player.whispFloor===key)return;player.whispFloor=key;
 let p=scene.props.filter(p=>!p.used&&(w.id==='secret'?(p.type==='guildGate'&&(publicGate(p.kind)||p.kind===guildFor(cl.id)&&!player.guild?.joined)&&!p.side):w.id==='oreguide'?p.type==='dungeonOre':w.id==='fishguide'?p.type==='pool':w.id==='chestguide'?['chest','cache'].includes(p.type):w.id==='craftguide'?p.type==='craftsman':false)).sort((a,b)=>dist(a,player)-dist(b,player))[0];
 if(p){let a=Math.atan2(p.y-player.y,p.x-player.x),directions=['east','southeast','south','southwest','west','northwest','north','northeast'],dir=directions[(Math.round(a/(Math.PI/4))+8)%8];log(w.name+' senses a '+({secret:'hidden passage',oreguide:'vein',fishguide:'pool',chestguide:'supply cache',craftguide:'lost craftsman'})[w.id]+' to the '+dir,w.color);notify(w.name+' senses something '+dir,3)}else log(w.name+' senses no matching discovery here',w.color);persist()
}
function whispOnKill(e){if(!oathMain())return;let w=activeWhisp();if(!w||!whispReady(w.id))return;let st=stat();
 if(w.id==='killheal'&&player.hp<st.hp*.7){healHero(st.hp*.04);whispProc(w)}
 if(w.id==='eliteenergy'&&(e.talentMini||ENEMIES[e.type]?.tier===2)&&player.energy<st.maxEnergy){player.energy=Math.min(st.maxEnergy,player.energy+20);whispProc(w)}
}
function whispOnContainer(p){if(!oathMain())return;let w=activeWhisp();if(!w||!whispReady(w.id))return;
 if(w.id==='barrel'&&p.type==='barrel'){gainGold(4+Math.min(25,player.floor));whispProc(w)}
 if(w.id==='cache'&&['cache','chest'].includes(p.type)){save.home.materials++;whispProc(w)}
}
function whispGather(kind,id){if(whispReady(kind)){addMat(id,0,1);whispProc(activeWhisp())}}
function whispOnFish(){if(whispReady('bait')){player.bait++;whispProc(activeWhisp())}}
function whispFishingWindow(){if(!whispReady('bite'))return 0;whispProc(activeWhisp());return .25}
function drawWhispBody(c,x,y,w,t,scale=1){c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);let color=w.color;
 glow(c,0,0,12,color+'4d');let float=Math.sin(t*4+w.index)*1.5; c.translate(0,Math.round(float));let tw=Math.sin(t*6+w.index);
 // Each family has five variants with a distinct halo, accent or trailing rune.
 poly(c,[[-3,3],[0,13+tw*2],[3,3]],color+'55');
 switch(w.shape){
 case 0:poly(c,[[0,-9],[6,-3],[4,4],[0,7],[-4,4],[-6,-3]],color);poly(c,[[0,-7],[3,-2],[0,3],[-3,-2]],'#fff1db');break;
 case 1:poly(c,[[-2,-7],[-3,1],[-9,-4],[-8,3],[-3,6],[0,2],[3,6],[8,3],[9,-4],[3,1],[2,-7]],color);rect(c,-1,-5,2,7,'#fff2da');break;
 case 2:ellipse(c,0,0,6,7,color);ellipse(c,1,-1,3,4,'#262c3e');rect(c,-4,-3,2,2,'#fff5e1');break;
 case 3:rect(c,-5,-5,10,10,color);rect(c,-3,-3,6,6,'#292839');poly(c,[[0,-4],[4,0],[0,4],[-4,0]],'#ffeac5');break;
 case 4:poly(c,[[-7,4],[-2,-8],[0,-4],[3,-9],[7,4],[0,7]],color);poly(c,[[0,-5],[3,3],[0,5],[-3,3]],'#fff4de');break;
 case 5:ellipse(c,0,0,5,5,color);ellipse(c,0,0,2,2,'#fff5da');c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.ellipse(0,0,9,5,t*.7,0,Math.PI*2);c.stroke();break;
 }
 for(let i=0;i<=w.variant;i++){let a=t*1.3+i*6.283/(w.variant+1);rect(c,Math.round(Math.cos(a)*(8+w.variant)),Math.round(Math.sin(a)*(6+w.variant)),1,1,i%2?'#fff4d7':color)}c.restore()
}
function drawWhispActor(c){let w=activeWhisp();if(!w||scouting||guildStealth()||rowBoatActive())return;drawWhispBody(c,player.x+21,player.y-32,w,clock,.82)}
function drawWhispLoot(c,l){let w=WHISP_BY_ID.get(l.whispId);if(!w)return;shadow(c,l.x,l.y,5);drawWhispBody(c,l.x,l.y-12,w,clock,1.12)}
function whispPanel(){let owned=save.home.whisps||[],active=activeWhisp(),can=current==='home'&&scene.home&&!architectActive();
 let cards=WHISPS.map(w=>'<div class="recipe-card" style="border-color:'+ (owned.includes(w.id)?w.color:'#494747')+'"><div class="statline"><strong style="color:'+w.color+'">'+w.glyph+' '+esc(w.name)+'</strong><small>'+(active?.id===w.id?'Bonded & active':owned.includes(w.id)?'Discovered':'Undiscovered')+'</small></div><small>'+esc(w.desc)+(w.cd?' · '+w.cd+'s recovery':' · Once per new floor')+'</small>'+(can&&owned.includes(w.id)&&active?.id!==w.id?'<button data-whisp="'+w.id+'">Bond as active Whisp</button>':'')+'</div>').join('');
 openPanel('whisps',header('Whisps of the Deep')+'<div class="profession-banner"><b>'+owned.length+' / 30 discovered</b><small>Whisps hover alongside your normal companion. Combat and discovery aid operates on frontier dungeon floors; fishing aid works anywhere. One active per dwarf. Change the active Whisp at the Hearth. Each is a 0.025% barrel-exclusive find; duplicates grant 3 scrap and 1 essence. Five essence and a Rare-or-higher frontier Chaos clear let you bond a chosen missing Whisp in Legacy. No loot bonuses modify the chance.</small></div>'+(active?'<p>Active: <b style="color:'+active.color+'">'+active.name+'</b></p>'+(can?'<button id="dismissWhisp">Dismiss Whisp</button>':''):'<p class="muted">No active Whisp.</p>')+cards);closeButton();if($('dismissWhisp'))$('dismissWhisp').onclick=()=>{equipWhisp(null);whispPanel()};document.querySelectorAll('[data-whisp]').forEach(b=>b.onclick=()=>{equipWhisp(b.dataset.whisp);whispPanel()})
}
