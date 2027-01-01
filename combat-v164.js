"use strict";
// Deephearth's own combat, exploration, and loot systems. Native units are world pixels.
const DH_GEAR_WEIGHTS=[65,25,7,2.1,.62,.14,.048,.012,.003,.0008,.0003,.00012,.000055,.000018];
// Recipes have a separate, more attainable blueprint table. Redistribute Common gear probability
// into Exalted through Godforged; Epic and all middle/low tiers keep their odds.
const DH_UPPER_GEAR_WEIGHTS=[.30,.23,.17,.13,.10,.08,.060,.043,.025];
function gearRarityWeights(find=0,source=0,recipe=false,chaosPercent=0,adaptivePercent=0){
 let boost=1+Math.min(1.75,Math.max(0,find)/100)+Math.min(.65,Math.max(0,source)*.48);
 let weights=(recipe?[57,24,10,4.5,2.1,1,.58,.34,.23,.17,.13,.10,.08,.06]:DH_GEAR_WEIGHTS).map((w,i)=>i>=3?w*boost:w);
 if(!recipe){
  for(let i=5;i<weights.length;i++){let next=DH_UPPER_GEAR_WEIGHTS[i-5]*boost;weights[0]-=next-weights[i];weights[i]=next}
  // Preserve the established 25% Epic-and-higher reduction.
  for(let i=4;i<weights.length;i++){let removed=weights[i]*.25;weights[i]-=removed;weights[0]+=removed}
 }
 if(!recipe&&chaosPercent>0){let bonus=Math.min(.30,chaosPercent/100);for(let i=4;i<weights.length;i++){let add=weights[i]*bonus;weights[i]+=add;weights[0]-=add}}
 if(!recipe&&adaptivePercent>0){let bonus=Math.min(.30,adaptivePercent/100);for(let i=4;i<weights.length;i++){let add=weights[i]*bonus;weights[i]+=add;weights[0]-=add}}
 return weights
}
function rollGearRarity(find=0,source=0,recipe=false,chaosPercent=0,adaptivePercent=0){
 let weights=gearRarityWeights(find,source,recipe,chaosPercent,adaptivePercent),n=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<weights.length;i++){n-=weights[i];if(n<=0)return i}return 0;
}
let strike=null,dash=null,dashTrail=[],lastSwing=null,hurtFlash=0,shake=0,combatUpdating=false,pathfield=null,lightMask=null,lastReveal=-1;
function enemyStats(e,floor){let armored=['golem','beetle','skeleton','dwarf'].includes(e.shape),mystic=['wisp','hood','imp'].includes(e.shape);return {hp:Math.round((52+15.5*floor+.54*Math.pow(floor,1.37))*e.hp),damage:(18.4+floor*4.75+.28*Math.pow(floor,1.25))*e.damage,armor:(armored?11:5)+e.tier*4+floor*2.6,magicResist:(mystic?15:5)+e.tier*3+floor*1.5}}
function upgradeEnemy(e,seed=player?.seed||1){e.recoilUntil=0;if(e.wardStone){e.aggro=false;e.wind=0;e.intent=null;e.charge=null;e.flash=0;return}let d=ENEMIES[e.type];if(!d)return;if(e.balance!==17){let ratio=e.dead?0:clamp(e.hp/Math.max(1,e.max),0,1),st=enemyStats(d,e.level||1);e.max=st.hp;e.hp=e.dead?0:Math.max(1,Math.round(st.hp*ratio));e.damage=st.damage;e.armor=st.armor;e.magicResist=st.magicResist;e.balance=17;e.variantBalance=null}
 initEnemyVariant(e,seed);
 // Every loaded floor starts without stale, unrendered attack telegraphs.
 e.wind=0;e.intent=null;e.charge=null;e.cd=Math.max(.4,Number(e.cd)||0);e.hitDelay=0;e.aggro=false;e.basicLeft=2;e.pressureWait=0
}
function resetCombat(){stealthRecon=null;resetEldrRejuvenation();dashVenom=new WeakMap();reactionStun=0;if(scene)scene.reactionNext=0;resetDeepEncounter(scene);resetExpeditionMode();releaseBlock();heroVelocity={x:0,y:0};resetPetVisual();cancelFishing('');fishingFx=null;strike=null;dash=null;dashTrail=[];lastSwing=null;hurtFlash=0;shake=0;dodgeTime=0;invul=0;pathfield=null;lastReveal=-1;attackFlash=0;phase=0;survivalBarrier=0;survivalPotency=1;if(typeof buff!=='undefined')buff.survival=0;}
function impact(n){shake=Math.max(shake,n)}
function direction(dir){return [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}][dir]||{x:0,y:1}}
function inputVector(){return {x:(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joystick.x,y:(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joystick.y}}
// The joystick is for movement, not a restriction on combat targeting.
// All seven classes acquire enemies through 360 degrees, with no cone gate.
// The swing itself still cleaves only in the chosen attack direction.
function aimAtEnemy(enemy,fallback){if(!enemy)return fallback;let dx=enemy.x-player.x,dy=enemy.y-player.y,d=Math.hypot(dx,dy);return d>.001?{x:dx/d,y:dy/d}:fallback}
function aimAttack(range){
 let input=inputVector(),m=Math.hypot(input.x,input.y),fallback=m>.15?{x:input.x/m,y:input.y/m}:direction(player.dir);
 return aimAtEnemy(nearestEnemy(range),fallback)
}
function inArc(origin,target,aim,r,cos=.12){let d=dist(origin,target);return d<r&&(d<5||((target.x-origin.x)*aim.x+(target.y-origin.y)*aim.y)/d>=cos)&&lineClear(origin,target)}
function resolveAttack(a){
 if(!combatLocation()||paused)return;
 const dmg=a.damage,r=attackReach();
 // Reacquire at contact, not just at windup: the hero and enemy may have
 // moved during the attack. In-range unobstructed targets take priority,
 // even when the joystick is held in the opposite direction.
 let target=nearestEnemy(a.ranged?cl.range+14:r-.001);
 a.aim=aimAtEnemy(target,a.aim);face(player,a.aim.x,a.aim.y);
 if(a.ranged){launchBolt(player,a.aim,cl.id==='archer'?365:300,r+15,dmg,cl.id==='archer'?'#f0cea0':'#9cceff',false,a.crit,cl.id==='sorcerer'?'arcane':'physical',player.level);if(cl.id==='archer')hunterDoubleShot(a.aim,dmg,r+15);burst(player.x+a.aim.x*8,player.y+a.aim.y*8-10,'#e3d7bb',3)}
 else {let validHit=false;let hits=scene.enemies.filter(e=>!e.dead&&inArc(player,e,a.aim,r,cl.id==='knight'?-.05:.25)).sort((x,y)=>dist(x,player)-dist(y,player));for(let [i,e] of hits.slice(0,cl.id==='knight'||cl.id==='berserker'?3:2).entries()){let damage=dmg*(i===0?1:.64)*(ENEMIES[e.type].tier===3?1+(meleeTraining()?.bossDamage||0):1);let holy=cl.id==='cleric',dealt=heroHit(e,damage,holy?'arcane':'physical',holy?'#fff0a5':'#ddd0b1',a.crit);if(dealt>0&&!e.wardStone)validHit=true;if((i===0||holy)&&dealt>0&&!(e.livingFoe&&e.dead))meleeRecovery(dealt);if(dealt>0&&!e.wardStone&&ENEMIES[e.type].tier<3){let d=dist(e,player)||1;move(e,(e.x-player.x)/d*5,(e.y-player.y)/d*5,7)}}if(validHit&&cl.id==="cleric")tryEldrRejuvenation();lastSwing={x:player.x,y:player.y,aim:a.aim,r:Math.min(34,r*.78),until:clock+.15};}
 attackFlash=Math.max(attackFlash,.16)
}
function resolveShadowStrike(e,dmg){
 let dealt=heroHit(e,dmg,'physical','#c3a2e8');
 if(dealt>0&&!e.dead&&!e.wardStone){if(interruptEnemy(e))heirloomInterrupted();e.charge=null;e.stun=Math.max(e.stun||0,ENEMIES[e.type].tier===3?.35:3);if(ENEMIES[e.type].tier!==3)addFloat(e.x,e.y-39,'Stunned','#c3a2e8')}
 return dealt
}
function startDash(dx,dy,length,duration,followHit=null,knife=false){if(length<1||shadowHold>0||scouting)return;faceMotion(player,dx,dy);dash={dx,dy,length,remaining:length,duration,left:duration,followHit,knife};dashTrail=[];dodgeTime=duration+.095;invul=Math.max(invul,duration+.045)}
function advanceDash(dt){let d=dash;if(!d)return;let elapsed=Math.min(dt,d.left),step=Math.min(d.remaining,d.length/d.duration*elapsed),ox=player.x,oy=player.y;dashTrail.push({x:ox,y:oy,dir:player.dir,until:clock+.16});dashTrail=dashTrail.filter(t=>t.until>clock).slice(-5);let n=Math.max(1,Math.ceil(step/3)),travel=0;
 for(let i=0;i<n;i++){let x=player.x,y=player.y;move(player,d.dx*step/n,d.dy*step/n,8);travel+=Math.hypot(player.x-x,player.y-y)}
 phase=motionPhase(phase,travel,dt);d.left-=elapsed;d.remaining-=step;if(d.knife&&(d.left<=d.duration*.5||travel<step*.25)){d.knife=false;if(travel>.01)throwDashKnife()}if(d.left<=.0001||d.remaining<=.01||travel<step*.25){dash=null;phase=0;let f=d.followHit;if(f){let e=scene.enemies.find(e=>e.id===f.id&&!e.dead);if(e&&dist(e,player)<cl.range+15&&lineClear(player,e)){resolveShadowStrike(e,f.dmg);attackFlash=.18}}}
}
function drawDashTrail(c){for(let t of dashTrail){let life=clamp((t.until-clock)/.16,0,1);if(life<=0)continue;c.save();c.globalAlpha=life*.25;heroDwarf(c,t.x,t.y,cl,t.dir,phase,0,save.settings.cloak);c.restore()}if(dash){let {dx,dy}=dash;c.strokeStyle='#c7eaff8a';c.lineWidth=1;for(let i=-1;i<=1;i++){let x=player.x-dx*7-dy*i*6,y=player.y-9-dy*7+dx*i*6;c.beginPath();c.moveTo(x,y);c.lineTo(x-dx*16,y-dy*16);c.stroke()}}}
function drawStrikeEffect(c){let a=lastSwing;if(!a||a.until<=clock)return;let k=clamp((a.until-clock)/.15,0,1),angle=Math.atan2(a.aim.y,a.aim.x);c.save();c.globalAlpha=k*.86;c.strokeStyle='#edd8a9';c.lineWidth=2.5;c.beginPath();c.arc(a.x,a.y-9,a.r,angle-1.13,angle+1.13);c.stroke();c.globalAlpha=k*.26;c.lineWidth=5;c.beginPath();c.arc(a.x,a.y-9,a.r-3,angle-.98,angle+.98);c.stroke();c.restore()}
function launchBolt(origin,aim,speed,range,damage,color,enemy=false,critical=false,school='physical',level=1){if(enemy)color=ELEMENT_COLORS[school]||color;shots.push({caster:enemy?origin.id:undefined,x:origin.x,y:origin.y,vx:aim.x*speed,vy:aim.y*speed,life:range/speed,ballistic:true,enemy,dmg:damage,critical,color,school,level})}
// A single automatically aimed projectile per paid dodge. Wall collision uses
// normal bolt physics. Poison is separate from pet venom, refreshes, never stacks.
let dashVenom=new WeakMap();
const DASH_KNIFE_RANGE=144,DASH_VENOM_DURATION=4,DASH_VENOM_FRACTION=.06;
function throwDashKnife(){
 if(!combatLocation()||paused||livingBrawl()||scene.living||rowBoatActive()||guildStealth())return;
 const e=scene.enemies.filter(e=>!e.dead&&!e.wardStone&&!warded(e)&&dist(e,player)<=DASH_KNIFE_RANGE&&lineClear(player,e)).sort((a,b)=>Number(!!b.intent?.reaction)-Number(!!a.intent?.reaction)||dist(a,player)-dist(b,player))[0];
 if(!e)return;
 let st=stat(),power=st.damage,aim=aimAtEnemy(e,direction(player.dir));
 launchBolt(player,aim,365,DASH_KNIFE_RANGE+8,power*.12,'#b5dc75',false,false,'physical',player.level);
 let bolt=shots.at(-1);bolt.dashKnife=true;
}
function hitDashKnife(e,bolt){
 if(!e||e.dead)return;
 if(e.wardStone){hitWardStone(e,bolt.dmg,'#b5dc75');return}
 if(wardHit(e))return;
 damageEnemy(e,outgoingMitigation(e,bolt.dmg,'physical',stat().armorPen),'#cbdc94');
 if(e.dead)return;
 // Venom is a fixed percentage of the target's maximum HP, not attack power or current HP.
 let damage=e.max*(ENEMIES[e.type]?.tier===3||scene?.arena?0.02:DASH_VENOM_FRACTION)*heirloomPoisonFactor(),old=dashVenom.get(e);
 dashVenom.set(e,{left:DASH_VENOM_DURATION,tick:old?.tick??1,damage});
 addFloat(e.x,e.y-40,'Poisoned','#a7de72')
}
function tickDashVenom(dt){
 if(!combatLocation()||paused)return;
 let origin=scene;
 for(let e of origin.enemies){
  if(scene!==origin||paused)break;
  let v=dashVenom.get(e);if(!v)continue;
  if(e.dead||!e.aggro||warded(e)){dashVenom.delete(e);continue}
  let elapsed=Math.min(dt,v.left);v.left-=elapsed;v.tick-=elapsed;
  while(v.tick<=1e-7&&!e.dead&&scene===origin&&!paused){v.tick+=1;damageEnemy(e,v.damage,'#a7de72')}
  if(v.left<=1e-7||e.dead)dashVenom.delete(e)
 }
}
function updateProjectiles(dt){
 let startScene=scene;
 for(let s of shots){if(scene!==startScene||paused)break;let elapsed=Math.min(s.life,dt);s.life-=dt;if(s.ballistic){let dx=s.vx*elapsed,dy=s.vy*elapsed,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/4));for(let i=0;i<n;i++){s.x+=dx/n;s.y+=dy/n;if(scene.lake?lakeWet(s.x,s.y):tile(s.x,s.y)!==1){s.life=0;break}if(s.enemy){if(!guildStealth()&&dist(s,player)<11){adaptiveStrike(scene.enemies.find(e=>e.id===s.caster),s.dmg,s.school||'physical','projectile',s.level||player.floor);s.life=0;burst(s.x,s.y-10,s.color,5);break}}else{let e=scene.enemies.filter(e=>!e.dead&&dist(e,s)<(ENEMIES[e.type].tier===3?20:e.wardStone?15:12)).sort((a,b)=>Number(!!b.wardStone)-Number(!!a.wardStone))[0];if(e){if(s.dashKnife)hitDashKnife(e,s);else heroHit(e,s.dmg,s.school||'physical',s.color,s.critical);s.life=0;break}}}}
 else {let dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy);if(d<Math.max(7,s.speed*elapsed)){s.life=0;burst(s.tx,s.ty,s.color,4)}else{s.x+=dx/d*s.speed*elapsed;s.y+=dy/d*s.speed*elapsed}}
 }
 if(scene===startScene)shots=shots.filter(s=>s.life>0)
}
// A shared distance field guides foes and ground pets around walls; combat still
// requires unobstructed line of sight. Rebuilt only as the hero enters new tiles.
function buildField(){let s=scene,px=Math.floor(player.x/32),py=Math.floor(player.y/32),start=py*s.W+px;if(pathfield&&pathfield.scene===s&&pathfield.start===start&&clock-pathfield.time<.45)return pathfield;let distances=new Int16Array(s.W*s.H);distances.fill(-1);let q=[start];distances[start]=0;for(let i=0;i<q.length;i++){let at=q[i],x=at%s.W,y=Math.floor(at/s.W);for(let [xx,yy] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){let k=yy*s.W+xx;if(xx<0||yy<0||xx>=s.W||yy>=s.H||s.map[k]!==1||distances[k]>=0)continue;distances[k]=distances[at]+1;q.push(k)}}return pathfield={scene:s,start,time:clock,distances}}
function routeToHero(e){let s=scene,f=buildField(),tx=Math.floor(e.x/32),ty=Math.floor(e.y/32),d=f.distances[ty*s.W+tx],best=null;for(let [x,y] of [[tx-1,ty],[tx+1,ty],[tx,ty-1],[tx,ty+1]]){let dd=f.distances[y*s.W+x],p={x:x*32+16,y:y*32+16};if(dd>=0&&(d<0||dd<d)&&walkable(p.x,p.y,5)){d=dd;best=p}}return best||player}

// Combat cadence: two low-damage strikes, then a fully telegraphed special.
// No new persistent hero fields; old floors simply start a fresh sequence.
const ENEMY_AREA_FACTOR=.50, ENEMY_BASIC_FACTOR=.40;
let blockHeld=false,heroVelocity={x:0,y:0};
function blockAvailable(){return !!player&&!!cl&&!!meleeTraining()&&combatLocation()&&!livingBrawl()}
function blocking(){return blockHeld&&blockAvailable()&&!paused&&!dash&&!cast}
function syncBlockUI(){let b=document.getElementById('block');if(!b)return;b.classList.toggle('hidden',!blockAvailable());b.classList.toggle('block-active',blocking());$('controls')?.classList.toggle('melee-layout',!!player&&!!cl&&!!meleeTraining());b.classList.toggle('reaction-ready',reactionIntent()?.intent.reaction==='BLOCK');b.setAttribute('aria-pressed',String(blocking()));}
function releaseBlock(){blockHeld=false;syncBlockUI()}
function startBlock(){if(architectActive()||rowBoatActive())return;if(!expeditionAction())return;if(!blockAvailable()||paused||cast)return;cancelFishing('Fishing interrupted — bait lost');blockHeld=true;strike=null;attackFlash=0;syncBlockUI()}
function drawBlockGuard(c){if(!blocking())return;c.save();c.strokeStyle='#d9c89a';c.lineWidth=1.5;c.globalAlpha=.7;c.beginPath();c.ellipse(player.x,player.y-10,17,18,0,0,Math.PI*2);c.stroke();c.restore()}
function basicPhase(e,d){return !livingBrawl()&&(e.basicLeft??2)>0}
function basicReach(d){return d.attack==='ranged'?176:d.tier===3?64:49}
function normalAim(e,ranged){let lead=ranged?Math.min(.56,.14+dist(e,player)/270*.9):0,speed=Math.hypot(heroVelocity.x,heroVelocity.y),cap=speed>150?150/speed:1,dx=player.x+heroVelocity.x*lead*cap-e.x,dy=player.y+heroVelocity.y*lead*cap-e.y,n=Math.hypot(dx,dy)||1;return {x:dx/n,y:dy/n}}
// Normal recovery is slightly longer than v1.44.2; boss/rare encounter pacing is unchanged.
function fasterOrdinary(e,d){return d.tier<3&&!scene?.arena&&!scene?.living&&!conquestEnemy(e)}
function planBasicEnemy(e,d){
 let ranged=d.attack==='ranged',wind=ranged?.38:(fasterOrdinary(e,d)?.32:.28);
 e.basicLeft=Math.max(0,(e.basicLeft??2)-1);e.pressureWait=0;
 e.wind=wind;e.intent={kind:ranged?'basicRanged':'basicMelee',aim:normalAim(e,ranged),range:basicReach(d),time:wind};
 e.cd=wind+((ranged?.72:.61)+Math.random()*.24)*(fasterOrdinary(e,d)?.80:1);
 face(e,player.x-e.x,player.y-e.y);
}

// Reaction specials: one encounter-wide command at a time, with a deterministic
// response. Unlike normal strikes, these explicitly test the player's action.
const REACTION_BLOCK_WIND=2.35,REACTION_BARRAGE=4,REACTION_KNIVES=8,REACTION_DODGE_WIND=1.40,REACTION_GAP=5.5;
let reactionStun=0;
function reactionIntent(){
 if(!scene||!player||paused||!combatLocation()||scouting)return null;
 return scene.enemies.find(e=>!e.dead&&e.wind>0&&e.intent?.reaction)
}
function planReactionEnemy(e,d){
 if(e.adaptiveSummon||!fasterOrdinary(e,d)||scene.living||scene.catastrophe||scouting||resting||guildStealth()||reactionStun>0||clock<(scene.reactionNext||0)||reactionIntent()||scene.enemies.some(q=>!q.dead&&q.wind>0&&q.intent?.threatRole))return false;
 let block=!!meleeTraining();
 // Never demand a dodge when the hero has no available charge or energy.
 if(!block&&(!dashCharges()||player.energy<16||dash||shadowHold>0))return false;
 if(Math.random()>=.55)return false;
 let wind=block?REACTION_BLOCK_WIND:REACTION_DODGE_WIND;
 e.wind=wind;e.intent={kind:block?'reactionBlock':'reactionDash',reaction:block?'BLOCK':'DODGE',aim:normalAim(e,false),range:block?245:230,time:wind,x:player.x,y:player.y,stage:'charge',responded:false};
 e.cd=wind+(block?REACTION_BARRAGE:0)+1.15;scene.reactionNext=clock+wind+(block?REACTION_BARRAGE:0)+REACTION_GAP;
 return true
}
function reactionDamage(e,total,held){
 if(!player||paused||!combatLocation()||buff.heirloomLastStand>0)return 0;
 let n=total*(held?.08:1);n=heirloomIncoming(n,'projectile',held);
 if(held){blockSparks();addFloat(player.x,player.y-46,'Guard','#f2d799')}
 else {burst(player.x,player.y-14,'#a84b45',6);hurtFlash=.24;impact(3)}
 lastHit=clock;
 if(cast){cast=null;notify('Hearthstone interrupted')}
 if(resting)endRest('Rest interrupted by damage');
 let before=player.hp;threatDamage(Math.min(n,before));if(heirloomCheatDeath(n))return Math.max(0,before-1);
 player.hp-=n;addFloat(player.x,player.y-35,'−'+Math.round(n),held?'#e1cfab':'#ff8977');
 if(player.hp<=0){death();return n}
 if(held)heirloomGuarded();
 return n
}
function recordReactionDodge(){
 let e=reactionIntent();if(e?.intent.kind==='reactionDash'&&e.intent.stage==='charge'){
 e.intent.responded=true;addFloat(player.x,player.y-42,'Dodged!','#bde7bc');heirloomAvoid();
 }
}
function reactionPull(e){
 // Collision-safe pull. Cross only traversable terrain; never teleport
 // through a wall or into a blocked tile. A wall can stop displacement,
 // but not the failed reaction damage/stun.
 let dx=e.x-player.x,dy=e.y-player.y,d=Math.hypot(dx,dy)||1,step=Math.max(0,d-23),n=Math.ceil(step/3);
 for(let i=0;i<n;i++){let ox=player.x,oy=player.y;move(player,dx/d*step/n,dy/d*step/n,8);if(Math.hypot(player.x-ox,player.y-oy)<.01)break}
 face(player,e.x-player.x,e.y-player.y);
}
function resolveReactionEnemy(e,d,a){
 if(scene.catastrophe)return;
 if(a.kind==='reactionBlock'){
  // A targeted barrage: distance, passive evade and dash invulnerability
  // do not cancel it. Each volley checks held Block separately.
  a.stage='barrage';a.time=REACTION_BARRAGE;a.tick=0;a.fired=0;
  a.total=clamp(adaptiveDamage(e)*2.1,stat().hp*.34,stat().hp*.56);
  e.intent=a;e.wind=REACTION_BARRAGE;e.cd=REACTION_BARRAGE+1.15;
 }else if(a.kind==='reactionDash'){
  if(a.responded){e.cd=Math.max(e.cd,1);return}
  // Deliberate response, rather than simply stepping out of a circle.
  dash=null;strike=null;attackFlash=0;releaseBlock();breakGuildStealth();reactionPull(e);
  reactionStun=1.5;reactionDamage(e,clamp(adaptiveDamage(e)*1.25,stat().hp*.20,stat().hp*.32),false);
  if(!paused){notify('Pulled in • STUNNED',1.5);addFloat(player.x,player.y-48,'Stunned','#f3a77b')}
 }
}
function tickReactionBarrage(e,dt){
 let a=e.intent;if(a?.stage!=='barrage'||a.kind!=='reactionBlock')return false;
 if(scene.catastrophe){e.intent=null;e.wind=0;return true}
 a.aim=normalAim(e,false);face(e,a.aim.x,a.aim.y);e.wind=Math.max(0,e.wind-dt);a.tick+=dt;
 let interval=REACTION_BARRAGE/REACTION_KNIVES,origin=scene;
 while(a.fired<REACTION_KNIVES&&a.tick+1e-7>=(a.fired+1)*interval){
  a.fired++;let held=blocking();let dx=player.x-e.x,dy=player.y-e.y;
  // Visible knife trails are tied to the volley; damage is resolved once,
  // not again by the visual projectile.
  for(let j=0;j<3;j++)reactionKnife(e,dx,dy,j);
  reactionDamage(e,a.total/REACTION_KNIVES,held);
  if(scene!==origin||paused||e.dead||e.intent!==a)return true
 }
 if(e.wind<=1e-7){e.wind=0;e.intent=null;e.cd=Math.max(e.cd,1)}
 return true
}
function reactionKnife(e,dx,dy,j){
 let len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,offset=(j-1)*7;
 // Cosmetic tracers travel toward the locked-on hero; no duplicated damage.
 shots.push({reactionKnife:true,x:e.x+nx*offset,y:e.y+ny*offset,tx:player.x+nx*offset,ty:player.y+ny*offset,vx:dx,vy:dy,life:.28,speed:Math.max(500,len/.22),color:'#e7c9a7',enemy:false});
}
function enemyHazard(x,y,r,delay,life,damage,color,type,school='physical',level=player.floor){color=ELEMENT_COLORS[school]||color;hazards.push({x,y,r,delay,totalDelay:delay,life,damage:damage*ENEMY_AREA_FACTOR,color,type,school,level,tick:0,hit:false})}
function planEnemy(e,d){let dx=player.x-e.x,dy=player.y-e.y,n=Math.hypot(dx,dy)||1,aim={x:dx/n,y:dy/n},boss=d.tier===3,closeBoss=boss&&!!meleeTraining();face(e,dx,dy);if(basicPhase(e,d)){planBasicEnemy(e,d);return}if(!livingBrawl()){e.basicLeft=2;e.pressureWait=0;}if(livingFoeAttack(e,d,true)||planArenaAttack(e,d,true)||planConquestAttack(e,d,true))return;if(planReactionEnemy(e,d))return;
 let kind=d.attack;if(boss&&n>90&&n<180)kind=d.attack==='ranged'?'pressure':'charge';let ally=[16,22].includes(d.id)&&!(e.healWait>0)?scene.enemies.find(o=>o!==e&&!o.dead&&!o.wardStone&&o.hp<o.max*.65&&dist(e,o)<112&&lineClear(e,o)):null;if(ally){kind='heal';e.healWait=14}let range=kind==='melee'?(boss?60:42):kind==='charge'?180:kind==='ranged'||kind==='pressure'?185:boss?78:60;
 let wind=kind==='heal'?1.15:kind==='melee'?.48:kind==='ranged'?(closeBoss?.85:.65):kind==='charge'?(closeBoss?.98:.76):closeBoss?1.10:.85;
 let hazardStart=hazards.length;e.wind=wind;e.intent={aim,range,kind,time:wind,x:player.x,y:player.y,ally:ally?.id};e.cd=wind+((closeBoss?1.58:boss?1.15:1.0)+Math.random()*.35)*(fasterOrdinary(e,d)?.80:1);
 if(kind==='pressure'){enemyHazard(player.x,player.y,43,wind+.15,.28,adaptiveDamage(e)*(boss&&e.level>=20?1.395:1.55),'#c778dd','blast',enemySchool(d,e),e.level)}else if(kind==='ranged'){if(!boss){enemyHazard(player.x,player.y,36,wind+.16,.28,adaptiveDamage(e)*1.55,d.color,'blast',enemySchool(d,e),e.level);e.intent.kind='rangedSpecial'}if(boss){enemyHazard(player.x,player.y,39,closeBoss?wind+.13:.84,.26,adaptiveDamage(e)*(e.level>=20?1.494:1.66),'#c778dd','blast',enemySchool(d,e),e.level);enemyHazard(player.x+38,player.y-26,31,closeBoss?wind+.44:1.06,.23,adaptiveDamage(e)*(e.level>=20?1.368:1.52),'#ca7bcf','blast',enemySchool(d,e),e.level)}}
 else if(!['melee','charge','heal'].includes(kind)){
 let color=d.attack==='poison'?'#8ab94e':d.attack==='frost'?'#8ecddd':'#df6845',r=boss?66:d.attack==='poison'?39:47;
 let x=d.attack==='slam'?e.x:player.x,y=d.attack==='slam'?e.y:player.y;enemyHazard(x,y,r,wind+.13,d.attack==='poison'?2.7:.28,adaptiveDamage(e)*(boss?(e.level>=20?1.62:1.80):1.55),color,d.attack,enemySchool(d,e),e.level);
 if(boss)enemyHazard(player.x+integer(-46,46),player.y+integer(-46,46),37,closeBoss?wind+.45:1.08,.26,adaptiveDamage(e)*(e.level>=20?1.386:1.54),'#df775d','blast',enemySchool(d,e),e.level)
 }for(let h of hazards.slice(hazardStart))h.caster=e.id;}
function updateEnemies(dt){
 let origin=scene;for(let e of origin.enemies){if(scene!==origin||paused)break;if(e.dead||e.wardStone)continue;adaptiveTickEnemy(e,dt,origin);if(e.intent?.stage==='barrage'){tickReactionBarrage(e,dt);continue}if(e.id==="boss"&&origin.catastrophe)continue;e.flash=Math.max(0,(e.flash||0)-dt);e.cd=Math.max(0,(e.cd||0)-dt*chaosEnemyRecovery(origin)*adaptiveRecovery(e));e.stun=Math.max(0,(e.stun||0)-dt*(e.adaptiveTrait==="relentless"?1.30:1));e.slow=Math.max(0,(e.slow||0)-dt);e.hitDelay=Math.max(0,(e.hitDelay||0)-dt);let d=arenaEnemyDef(e),distance=dist(e,player),canSee=!guildStealth()&&distance<260&&lineClear(e,player);e.guildRoot=Math.max(0,(e.guildRoot||0)-dt);if(guildStealth()&&!e.intent?.reaction){e.aggro=false;interruptEnemy(e);e.charge=null;}
 e.healWait=Math.max(0,(e.healWait||0)-dt);if(e.lakeElite&&lakeEliteRetreat(e)){tickLakePatrol(e,dt);continue}let home={x:e.originX,y:e.originY};if(!origin.arena&&e.aggro&&!e.intent?.reaction&&(distance>410||dist(e,home)>500)){e.aggro=false;dashVenom.delete(e);e.hp=e.max;e.x=home.x;e.y=home.y;if(e.lakeElite)e.patrolIndex=1;interruptEnemy(e);e.charge=null;e.cd=1.1;e.basicLeft=2;e.pressureWait=0;hazards=hazards.filter(h=>h.caster!==e.id);continue}if(canSee&&distance<220){if(!e.aggro&&d.tier<3){for(let ally of origin.enemies)if(!ally.dead&&ally!==e&&dist(e,ally)<65&&lineClear(e,ally))ally.aggro=true}e.aggro=true}if(!e.aggro){if(e.lakeElite){tickLakePatrol(e,dt);continue}if(d.tier<3&&e.id.endsWith('0')){let t=clock*.38+(e.originX%37),radius=legendIndex(e)>=0?42:21;let goal={x:home.x+Math.cos(t)*radius,y:home.y+Math.sin(t)*radius},dx=goal.x-e.x,dy=goal.y-e.y,n=Math.hypot(dx,dy);if(n>2){let step=Math.min(n,22*dt*chaosEnemyMove(origin));move(e,dx/n*step,dy/n*step,7);faceMotion(e,dx,dy);e.phase+=dt*3}}continue}
 if(e.stun>0){interruptEnemy(e);e.charge=null;continue}
 if(e.charge&&e.guildRoot>0)e.charge=null;if(e.charge){let c=e.charge,step=Math.min(dt,c.left)*235*chaosEnemyMove(origin);let ox=e.x,oy=e.y;for(let n=Math.max(1,Math.ceil(step/4)),i=0;i<n;i++)move(e,c.aim.x*step/n,c.aim.y*step/n,7);c.left-=dt;e.phase+=dt*11;if(!c.hit&&dist(e,player)<22){c.hit=true;adaptiveStrike(e,adaptiveDamage(e)*1.38*ENEMY_AREA_FACTOR,enemySchool(d,e),'melee',e.level)}if(c.left<=0||Math.hypot(e.x-ox,e.y-oy)<.1)e.charge=null;continue}
 if(e.wind>0&&e.intent){let tracking=e.intent.kind==='basicRanged'||e.intent.kind==='basicMelee'||!!e.intent.reaction;if(tracking&&(e.intent.reaction||e.wind>.16)){e.intent.aim=normalAim(e,e.intent.kind==='basicRanged');face(e,e.intent.aim.x,e.intent.aim.y)}e.wind-=dt;if(e.wind<=0){let a=e.intent;e.intent=null;if(a.reaction)resolveReactionEnemy(e,d,a);else if(a.kind==='basicMelee'&&inArc(e,player,a.aim,a.range,.20))adaptiveStrike(e,adaptiveDamage(e)*(scene?.adaptive?.v===2?ENEMY_BASIC_FACTOR:.30),enemySchool(d,e),'melee',e.level);else if(a.kind==='basicRanged'&&lineClear(e,{x:e.x+a.aim.x*12,y:e.y+a.aim.y*12}))launchBolt(e,a.aim,270,232,adaptiveDamage(e)*(scene?.adaptive?.v===2?ENEMY_BASIC_FACTOR:.30),'#f6d1a1',true,false,enemySchool(d,e),e.level);else if(a.kind==='melee'&&inArc(e,player,a.aim,a.range,.12))adaptiveStrike(e,adaptiveDamage(e)*(livingBrawl()?1:ENEMY_AREA_FACTOR),enemySchool(d,e),'melee',e.level);else if(a.kind==='ranged')launchBolt(e,a.aim,d.tier===3?200:170,220,adaptiveDamage(e)*(d.tier===3?.61:1),'#ed997c',true,false,enemySchool(d,e),e.level);else if(a.kind==='charge')e.charge={aim:a.aim,left:d.tier===3?.66:.48,hit:false};else if(a.kind==='heal'){let ally=origin.enemies.find(o=>o.id===a.ally&&!o.dead);if(ally&&dist(e,ally)<130&&lineClear(e,ally)){ally.hp=Math.min(ally.max,ally.hp+ally.max*.16);addFloat(ally.x,ally.y-30,'Mended','#94d9a5')}}}continue}
 if(e.hitDelay>0)continue;
 if(threatRolePlan(e,d,canSee,distance))continue;
 // Long-range specials must remain available even when a kiting hero never
 // enters melee reach. After two seconds of pursuit, skip unused basic swings.
 if(basicPhase(e,d)&&d.attack!=='ranged'&&canSee&&distance>basicReach(d)){e.pressureWait=(e.pressureWait||0)+dt;let specialRange=d.tier===3?180:d.attack==='charge'?112:d.attack==='melee'?40:59;if(e.pressureWait>=(fasterOrdinary(e,d)?1.60:2)&&distance<=specialRange)e.basicLeft=0}else e.pressureWait=0;
 let basic=basicPhase(e,d),desired=basic?(d.attack==='ranged'?115:d.tier===3?42:29):d.attack==='ranged'?115:d.attack==='charge'?76:d.tier===3?47:d.attack==='melee'?28:46,attackRange=basic?basicReach(d):d.tier===3?180:d.attack==='ranged'?176:d.attack==='charge'?112:d.attack==='melee'?40:59;
 if(e.guildRoot<=0&&(distance>desired||!canSee)&&distance>19){let goal=canSee?player:routeToHero(e);let vx=goal.x-e.x,vy=goal.y-e.y,dd=Math.hypot(vx,vy)||1,s=(69+Math.min(42,player.floor*1.8))*d.speed*dt*chaosEnemyMove(origin)*(e.slow>0?.45:1);faceMotion(e,vx,vy);let ox=e.x,oy=e.y;move(e,vx/dd*s,vy/dd*s,7);if(Math.hypot(e.x-ox,e.y-oy)<.04){let side=(e.id.charCodeAt(e.id.length-1)%2?1:-1);move(e,-vy/dd*s*side,vx/dd*s*side,7)}e.phase+=dt*9;
 for(let o of origin.enemies){if(o===e||o.dead)continue;let dd2=dist(o,e);if(dd2<19&&dd2>.001)move(e,(e.x-o.x)/dd2*dt*24,(e.y-o.y)/dd2*dt*24,6)}
 }
 if(canSee&&distance<=attackRange&&e.cd<=0&&(origin.secretKind||origin.arena||d.tier===3||origin.enemies.filter(o=>!o.dead&&o!==e&&o.wind>0&&dist(o,player)<210).length<6)&&(basic||e.guildRoot<=0||d.attack!=='charge')&&(basic||d.tier!==3||distance>90||distance<=(d.attack==='ranged'?165:d.attack==='charge'?94:77)))planEnemy(e,d)
 }}
function updateHazards(dt){let origin=scene;for(let h of hazards){if(paused||scene!==origin)break;if(h.delay>0){h.delay-=dt;if(h.delay<=0)burst(h.x,h.y,h.color,12);continue}
 h.life-=dt;h.tick=(h.tick||0)-dt;
 if(h.type==='poison'){if(h.tick<=0&&dist(h,player)<h.r){damagePlayer(h.damage*.62,h.school||'nature','area',h.level);h.tick=.65}}
 else if(!h.hit&&dist(h,player)<h.r){h.hit=true;damagePlayer(h.damage,h.school||'physical','area',h.level)}
 }if(scene===origin)hazards=hazards.filter(h=>h.life>0)}
function updateCompanion(dt){
 if(!pet)return;if(resting){if(!scouting){tickPetVisual(pet,dt);pet.moving=false;if(petDefinition().fly)pet.phase=(pet.phase||0)+dt*5.8}return}let origin=scene;tickPetVisual(pet,dt);tickPetVenom(dt);if(scene!==origin||paused)return;let d=petDefinition(),st=stat();pet.cd-=dt;let foe=combatLocation()&&!scene?.living&&!guildStealth()?nearestEnemy(140,player):null,target=foe||{x:player.x-21,y:player.y+10};
 if(!d.fly&&!lineClear(pet,target))target=routeToHero(pet);let distance=dist(pet,target);pet.moving=false;
 if(distance>(foe?d.range*.70:9)){let dx=target.x-pet.x,dy=target.y-pet.y;faceMotion(pet,dx,dy);if(Math.abs(dx)>Math.abs(dy)*.35)pet.side=dx<0?-1:1;let step=d.speed*(1+Math.min(100,st.petSpeed)/100)*dt,ox=pet.x,oy=pet.y;if(d.fly){pet.x+=dx/distance*Math.min(step,distance);pet.y+=dy/distance*Math.min(step,distance)}else move(pet,dx/distance*step,dy/distance*step,4);let travel=Math.hypot(pet.x-ox,pet.y-oy);pet.moving=travel>.05;if(pet.moving)advancePetGait(pet,travel)}
 if(d.fly||pet.moving)pet.phase=(pet.phase||0)+dt*(d.fly?5.8:7.2);else pet.phase=0;
 if(dist(pet,player)>210||(!walkable(pet.x,pet.y,3)&&!d.fly)){let p=lootSpot(player.x-15,player.y+10,player);pet.x=p.x;pet.y=p.y;pet.moving=false;pet.gait=0}
 if(combatLocation()&&foe&&!foe.dead&&pet.cd<=0&&dist(pet,foe)<d.range&&lineClear(pet,foe)&&lineClear(player,foe)){
  pet.cd=d.rate||1.55;faceMotion(pet,foe.x-pet.x,foe.y-pet.y);if(Math.abs(foe.x-pet.x)>2)pet.side=foe.x<pet.x?-1:1;beginPetAttack(pet,d,foe);
  let base=d.damage*.58*(buff.pack>0?1.35:1)*(1+(player.level-1)*.045)*(1+Math.min(250,st.petPower)/100),damage=petHitDamage(d,foe,base);damageEnemy(foe,outgoingMitigation(foe,damage,d.school||'physical',0),d.color);if(scene===origin&&!foe.wardStone&&!warded(foe))petStrikeSpecial(d,foe,base)
 }
 if(scene===origin&&!scene?.living)tickPetSupport()
}
// Loot is deposited on legal ground, including drops from old saved runs.
function lootSpot(x,y,fallback){if(walkable(x,y,5))return {x,y};let best=null,sc=Infinity;for(let r=1;r<=6;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;let a=x+dx*12,b=y+dy*12;if(!walkable(a,b,5))continue;let v=Math.hypot(a-x,b-y)+(fallback?Math.hypot(a-fallback.x,b-fallback.y)*.20:0);if(v<sc){sc=v;best={x:a,y:b}}}if(best)return best}return fallback&&walkable(fallback.x,fallback.y,5)?{x:fallback.x,y:fallback.y}:{...scene.start}}
function repairLoot(){if(!scene)return;for(let l of scene.loot){if(!walkable(l.x,l.y,5)){let p=lootSpot(l.x,l.y,player||scene.start);l.x=p.x;l.y=p.y;}}}
// Direct touch handlers intentionally coexist with the independent walking pad.
// Releasing an action finger never resets the walking finger.
function bindAction(id,down,up=()=>{}){let b=document.getElementById(id),held=null,release=()=>{if(held===null)return;held=null;up()};b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&typeof TouchEvent!=='undefined')return;e.preventDefault();if(held!==null)return;held=e.pointerId;try{b.setPointerCapture(e.pointerId)}catch(_){}down()});for(let ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{if(held===e.pointerId)release()});
 b.addEventListener('touchstart',e=>{e.preventDefault();if(held===null&&e.changedTouches.length){held='t'+e.changedTouches[0].identifier;down()}},{passive:false});for(let ev of ['touchend','touchcancel'])b.addEventListener(ev,e=>{e.preventDefault();if(Array.from(e.changedTouches).some(t=>'t'+t.identifier===held))release()},{passive:false});
 b.addEventListener('click',e=>{if(e.detail===0&&held===null){down();up()}});window.addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
}
