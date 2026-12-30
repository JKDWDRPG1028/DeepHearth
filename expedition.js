"use strict";
// Rest and reconnaissance are deliberately transient. Only actually observed
// threat markers and trap discoveries persist with a dungeon floor; only the hero maps terrain.
// 48–56 tiles from the resting hero, versus 12–16 in earlier builds.
// Even the slowest flyer can reach two chamber centers on the deepest maps.
// Fixed 3.5-tile reach fits even the minimum 230px-tall scouting viewport.
const SCOUT_CONE_RANGE=112, SCOUT_CONE_HALF=Math.PI*40/180;
const SCOUT_TURN_RATE=Math.PI/2, SCOUT_TURN_TELL=.28;
const SCOUT_DURATION=45, SCOUT_SPEED_FACTOR=1.28, SCOUT_PROFILES={raven:[1664,304],drake:[1536,256],hawk:[1792,288],bat:[1600,320],owl:[1664,336]};
const TACTICAL_TYPES={
 fire:{name:'Firechain Sentinel',color:'#ff6952',sense:94,radius:66},
 poison:{name:'Venom Dart',color:'#88e56b',sense:132,radius:12},
 shadow:{name:'Shadow Snare',color:'#b780ff',sense:45,radius:30},
 crusher:{name:'Dwarven Crushing Pillar',color:'#bb895b',sense:38,radius:27}
};
let resting=false,scouting=null,tacticalScene=null,tacticalStates=new Map(),trapDarts=[],shadowHold=0,shadowGrace=0;
function addTacticalTraps(s,packed){
 s.scoutSeen=new Set(); // Legacy scout-only tiles are deliberately not carried forward.
 s.tacticalGenerated=true;
 if(packed?.tacticalGenerated||s.props.some(p=>p.type==='tacticalTrap'))return;
 let random=rng((s.seed^0x684b9abc^s.floor*719)>>>0),choices=[];
 let floorAt=(x,y)=>s.map[Math.floor(y/32)*s.W+Math.floor(x/32)]===1;
 for(let [index,r] of s.rooms.entries()){
  if(index===0||index===15)continue;
  let slots=[];
  for(let y=r.y+2;y<r.y+r.h-2;y++)for(let x=r.x+2;x<r.x+r.w-2;x++){
   let p={x:x*32+16,y:y*32+16};
   if(![-1,0,1].every(dy=>[-1,0,1].every(dx=>floorAt(p.x+dx*32,p.y+dy*32))))continue;
   if(s.props.some(q=>!q.used&&dist(p,q)<(q.type==='guildGate'||q.type==='guildTrap'||q.type==='stairs'?88:38)))continue;
   if([s.start,s.returnPos,packed&&player?.pos,...s.loot].some(q=>q&&dist(p,q)<80))continue;
   slots.push(p);
  }
  if(slots.length)choices.push({index,slots});
 }
 for(let type of Object.keys(TACTICAL_TYPES)){
  if(!choices.length)break;
  let i=Math.floor(random()*choices.length),{index,slots}=choices.splice(i,1)[0],p=slots[Math.floor(random()*slots.length)];
  s.props.push({...p,id:'tactical-'+type,type:'tacticalTrap',kind:type,room:index,scouted:false});
 }
}
function validExpeditionSave(s){
 for(let p of Object.values(s.chars||{}))for(let r of [p.run,p.frontier?.run].filter(Boolean)){
  if(r.tacticalGenerated!=null&&typeof r.tacticalGenerated!=='boolean')return false;
  if(r.scoutSeen!=null&&(!Array.isArray(r.scoutSeen)||r.scoutSeen.length>12000||r.scoutSeen.some(i=>!Number.isInteger(i)||i<0||i>=12000)))return false;
  let traps=r.props.filter(q=>q.type==='tacticalTrap');
  if(traps.length>4||new Set(traps.map(q=>q.kind)).size!==traps.length||traps.some(q=>!Object.hasOwn(TACTICAL_TYPES,q.kind)||!Number.isInteger(q.room)||q.room<1||q.room>19||q.room===15||!Number.isFinite(q.x)||!Number.isFinite(q.y)||q.scouted!=null&&typeof q.scouted!=='boolean'))return false;
  if(r.props.some(q=>q.scouted!=null&&typeof q.scouted!=='boolean')||r.enemies.some(e=>e.scoutMarked!=null&&typeof e.scoutMarked!=='boolean'))return false;
 }
 return true;
}
function expeditionMain(){return !!player&&!!scene&&current==='dungeon'&&!scene.secretKind&&!scene.arena&&!scene.home}
function scoutingProfile(){return SCOUT_PROFILES[player?.pet]||[1536,288]}
function recallScout(message='Companion recalled'){
 if(!scouting)return;
 scouting=null; if(pet&&player){let a=lootSpot(player.x-15,player.y+10,player);pet.x=a.x;pet.y=a.y;pet.moving=false;pet.gait=0;}
 keys={};clearWalkPad();attackHeld=false; if(message)notify(message,2);syncRestUI();
}
function endRest(message=''){
 if(scouting)recallScout('');
 if(!resting)return;
 resting=false;phase=0;if(message)notify(message,2);syncRestUI();
}
function resetExpeditionMode(){endRest();tacticalScene=null;tacticalStates.clear();trapDarts=[];shadowHold=0;shadowGrace=0;}
function toggleRest(){
 if(resting){endRest('You stand up');return}
 if(!expeditionMain()||paused)return;
 if(inCombatSafe()||cast||dash||strike||fishing||blocking()||shadowHold>0||Object.values(player.statuses||{}).some(a=>a.left>0)){notify('Find a safe moment to rest');return}
 resting=true;keys={};clearWalkPad();attackHeld=false;phase=0;player.dir=2;
 if(pet){let p=lootSpot(player.x-15,player.y+10,player);pet.x=p.x;pet.y=p.y;pet.moving=false;pet.gait=0}
 notify('Resting • recovering health and resources',2);syncRestUI();
}
function scoutLOS(a,b){
 let n=Math.max(1,Math.ceil(dist(a,b)/6));
 for(let i=0;i<=n;i++){let t=tile(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n);if(t!==1&&t!==3)return false}
 return true;
}
// Scout-only gaze state: patrol/combat still chooses desired facing as before.
// A visible anticipation cue precedes a continuous, shortest-arc turn.
function scoutConeRange(){return SCOUT_CONE_RANGE}
function scoutConeCandidate(e){return !e.dead&&!e.wardStone&&e.hp>0}
function scoutDesiredHeading(e){let d=direction(e.dir);return Math.atan2(d.y,d.x)}
function scoutAngleDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
function scoutGaze(e){
 let desired=scoutDesiredHeading(e);
 if(!scouting)return {angle:desired,target:desired,tell:0};
 scouting.gazes??=new Map();
 let g=scouting.gazes.get(e);
 if(!g){g={angle:desired,target:desired,tell:0};scouting.gazes.set(e,g)}
 return g
}
function scoutEnemyDir(e){
 if(!scouting)return e.dir;
 return ((Math.round(scoutGaze(e).angle/(Math.PI/2))+1)%4+4)%4
}
function tickScoutCones(dt){
 if(!scouting||scouting.scene!==scene)return;
 for(let e of scene.enemies){
  if(!scoutConeCandidate(e))continue;
  let g=scoutGaze(e),desired=scoutDesiredHeading(e),delta=scoutAngleDelta(g.angle,g.target);
  // Finish the committed turn before accepting another patrol direction.
  if(Math.abs(delta)<1e-7&&g.tell<=0&&Math.abs(scoutAngleDelta(g.angle,desired))>1e-7){
   g.target=desired;g.tell=SCOUT_TURN_TELL;delta=scoutAngleDelta(g.angle,g.target)
  }
  let remaining=dt;
  if(g.tell>0){let wait=Math.min(remaining,g.tell);g.tell-=wait;remaining-=wait}
  if(remaining>0&&Math.abs(delta)>1e-7){
   let step=SCOUT_TURN_RATE*remaining;
   g.angle=Math.abs(delta)<=step?g.target:g.angle+Math.sign(delta)*step;
   g.angle=Math.atan2(Math.sin(g.angle),Math.cos(g.angle))
  }
 }
}
// Both detection and the visible wedges use the same angle, reach and wall-ray test.
function scoutConeRay(e,angle,length){
 let dx=Math.cos(angle),dy=Math.sin(angle),n=Math.max(1,Math.ceil(length/3)),clear=0;
 for(let i=0;i<=n;i++){
  let r=length*i/n,t=tile(e.x+dx*r,e.y+dy*r);
  if(t!==1&&t!==3)break;
  clear=r
 }
 return clear
}
function scoutConeHits(e,p){
 if(!scoutConeCandidate(e))return false;
 let dx=p.x-e.x,dy=p.y-e.y,r=Math.hypot(dx,dy);
 if(r>scoutConeRange())return false;
 let angle=scoutGaze(e).angle,a=Math.atan2(dy,dx);
 return (r<.001||Math.abs(scoutAngleDelta(angle,a))<=SCOUT_CONE_HALF+1e-8)&&scoutConeRay(e,a,r)>=r-1e-8
}
function checkScoutDetection(){
 if(!scouting||!pet||scouting.scene!==scene)return false;
 let e=scene.enemies.find(e=>scoutConeHits(e,pet));
 if(!e)return false;
 recallScout('Spotted! '+arenaEnemyDef(e).name+' detected your companion.');return true
}
function drawScoutCones(c,s){
 if(!scouting||!pet)return;
 let vision=scoutingProfile()[1];
 for(let e of s.enemies){
  if(!scoutConeCandidate(e))continue;
  let distance=dist(e,pet),bear=Math.atan2(pet.y-e.y,pet.x-e.x);
  if(distance>vision||scoutConeRay(e,bear,distance)<distance-1e-8)continue;
  let g=scoutGaze(e),angle=g.angle,length=scoutConeRange();
  c.save();c.beginPath();c.moveTo(e.x,e.y);
  for(let i=0;i<=48;i++){let a=angle-SCOUT_CONE_HALF+2*SCOUT_CONE_HALF*i/48,r=scoutConeRay(e,a,length);
   c.lineTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r)
  }
  c.closePath();c.fillStyle='rgba(228,78,62,.26)';c.fill();c.strokeStyle='rgba(255,151,121,.94)';c.lineWidth=1.25;c.stroke();
  // Amber arrow forecasts the direction of the upcoming turn; only red detects.
  if(g.tell>0||Math.abs(scoutAngleDelta(angle,g.target))>1e-7){
   let a=g.target,r=Math.min(27,scoutConeRay(e,a,27)),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;
   if(r>=8){
    c.beginPath();c.moveTo(e.x,e.y);c.lineTo(x,y);c.lineTo(x-6*Math.cos(a-.62),y-6*Math.sin(a-.62));c.moveTo(x,y);c.lineTo(x-6*Math.cos(a+.62),y-6*Math.sin(a+.62));c.strokeStyle='#ffd17e';c.lineWidth=2;c.stroke()
   }
  }
  c.restore()
 }
}
function scoutWalk(x,y){return [[0,0],[-4,0],[4,0],[0,4],[0,-4],[-3,-3],[3,3],[-3,3],[3,-3]].every(([dx,dy])=>[1,3].includes(tile(x+dx,y+dy)))}
function toggleScout(){
 if(scouting){recallScout();return}
 if(!resting||!expeditionMain()||paused||inCombatSafe()||!pet||!petDefinition().fly){notify('Rest with a flying companion to scout');return}
 scouting={left:SCOUT_DURATION,scene,scan:0,observed:[],gazes:new Map()};for(let e of scene.enemies)if(scoutConeCandidate(e))scoutGaze(e);resetPetVisual();pet.x=player.x;pet.y=player.y;pet.moving=false;keys={};clearWalkPad();attackHeld=false;if(checkScoutDetection())return;scanScout();notify('Scouting • Red detects · Amber signals a turn',2);syncRestUI();
}
function expeditionAction(){if(scouting)return false;if(resting)endRest();return true}
function scoutingView(){return scouting&&pet?pet:player}
function scanScout(){
 if(!scouting||!pet||scouting.scene!==scene)return;
 let [,vision]=scoutingProfile(),s=scene;
 for(let p of s.props)if(!p.used&&['guildTrap','tacticalTrap'].includes(p.type)&&dist(p,pet)<=vision&&scoutLOS(pet,p))p.scouted=true;
 scouting.observed=s.enemies.filter(e=>!e.dead&&dist(e,pet)<vision&&scoutLOS(pet,e)).sort((a,b)=>dist(a,pet)-dist(b,pet));
}
function markScout(){
 if(!scouting)return;let target=scouting.observed[0];if(!target){notify('No visible enemy to mark');return}
 if(target.scoutMarked){target.scoutMarked=false;notify('Threat marker removed');return}
 let list=scene.enemies.filter(e=>!e.dead&&e.scoutMarked);if(list.length>=3){notify('Three threats marked • unmark one first');return}
 target.scoutMarked=true;notify('Threat marked: '+(target.wardStone?'Protective stone':arenaEnemyDef(target).name));
}
function tickRestScout(dt,dx,dy,mag,st){
 if(!resting)return false;
 if(!expeditionMain()||inCombatSafe()||shadowHold>0||Object.values(player.statuses||{}).some(a=>a.left>0)){let wasScouting=!!scouting;endRest('Rest interrupted');return wasScouting}
 if(!scouting&&mag>.08){endRest();return false}
 let fed=Date.now()<player.foodUntil?1.6:1;
 player.hp=Math.min(st.hp,player.hp+st.hp*.006*fed*dt);
 player.energy=Math.min(st.maxEnergy,player.energy+st.maxEnergy*.035*fed*dt);
 player.mana=Math.min(st.mana,(player.mana||0)+st.mana*.025*fed*dt);
 if(!scouting)return true;
 if(checkScoutDetection())return true;
 scouting.left-=dt;if(scouting.left<=.000001){recallScout('Scouting complete');return true}
 let [range]=scoutingProfile();
 if(mag>.08){let step=petDefinition().speed*SCOUT_SPEED_FACTOR*Math.min(1,mag)*dt,x=dx/mag*step,y=dy/mag*step,oldX=pet.x,oldY=pet.y;
  let n=Math.max(1,Math.ceil(Math.hypot(x,y)/3));
  for(let i=0;i<n;i++)for(let [mx,my] of [[x/n,0],[0,y/n]]){let nx=pet.x+mx,ny=pet.y+my;if(scoutWalk(nx,ny)&&Math.hypot(nx-player.x,ny-player.y)<=range){pet.x=nx;pet.y=ny;if(checkScoutDetection())return true}}
  faceMotion(pet,dx,dy);if(Math.abs(dx)>.1)pet.side=dx<0?-1:1;pet.moving=dist(pet,{x:oldX,y:oldY})>.01;
 }else pet.moving=false;
 tickPetVisual(pet,dt);pet.phase=(pet.phase||0)+dt*5.8;
 scouting.scan-=dt;if(scouting.scan<=0){scanScout();scouting.scan=.15}
 return true;
}
function syncRestUI(){
 let dock=$('restDock');if(!dock)return;
 dock.classList.toggle('hidden',!expeditionMain()||paused);
 dock.classList.toggle('is-scouting',!!scouting);
 $('restToggle').textContent=resting?'Stand':'Rest';
 $('restToggle').disabled=!resting&&(inCombatSafe()||shadowHold>0);
 $('scoutToggle').hidden=!resting||!petDefinition().fly;
 $('scoutToggle').textContent=scouting?'Recall':'Scout';
 $('scoutMark').hidden=!scouting;
 for(let id of ['meal','broth','bandage']){let b=$('rest-'+id);b.hidden=!resting||!!scouting||!save.home?.provisions?.[id];}
 $('restStatus').textContent=scouting?'SCOUTING · '+Math.ceil(scouting.left)+'s · '+Math.round(dist(pet,player)/32)+'/'+Math.round(scoutingProfile()[0]/32)+' tiles':shadowHold>0?'Shadow bound · '+Math.ceil(shadowHold)+'s':resting?'Resting · recovering': '';
 let e=scouting?.observed[0],trap=scouting&&scene.props.filter(p=>p.scouted&&!p.used&&['guildTrap','tacticalTrap'].includes(p.type)&&dist(p,pet)<scoutingProfile()[1]&&scoutLOS(pet,p)).sort((a,b)=>dist(a,pet)-dist(b,pet))[0];
 let intel=e?(e.wardStone?'Protective stone · Break the guardian’s ward':arenaEnemyDef(e).name+' · Lv '+e.level+' · '+enemyRarity(e)[0]+' · '+elementName(e)):scouting?'Red detects • amber predicts turns. Rooms are not mapped.':'';
 if(trap)intel+=' • '+(trap.type==='guildTrap'?'Explosive trap':TACTICAL_TYPES[trap.kind].name);
 $('scoutInfo').textContent=intel;$('nearby').classList.toggle('scout-disabled',!!scouting);
 $('controls').classList.toggle('scouting',!!scouting);$('hearth').classList.toggle('scout-disabled',!!scouting);
}
function inCombatSafe(){return !!player&&!!scene&&(inCombat()||(!guildStealth()&&scene.enemies.some(e=>!e.dead&&!(e.lakeElite&&scene.lake&&lakeEliteDockSafe())&&(e.aggro&&dist(e,player)<260||dist(e,player)<220&&lineClear(e,player)))))}
function useRestProvision(id){if(resting&&!scouting){if(!eatProvision(id))notify('Provision unavailable or not needed');syncRestUI()}}
function trapState(p){let t=tacticalStates.get(p.id);if(!t){t={phase:'idle',left:0,angle:0,hit:0};tacticalStates.set(p.id,t)}return t}
function trapDamage(fraction,flat,school){
 let origin=scene,raw=Math.max(stat().hp*fraction,flat+scene.floor*1.4)*petTrapFactor();
 let n=damagePlayer(raw,school,'area',scene.floor,false);return scene===origin?n:0;
}
function trapWarning(p,t,time){t.phase='warning';t.left=time;t.total=time;t.aim=Math.atan2(player.y-p.y,player.x-p.x);t.angle=0;}
function launchTrapDart(p,a){trapDarts.push({x:p.x,y:p.y,vx:Math.cos(a)*215,vy:Math.sin(a)*215,life:.84})}
function chainDistance(p,angle,length){let dx=Math.cos(angle)*length,dy=Math.sin(angle)*length,u=clamp(((player.x-p.x)*dx+(player.y-p.y)*dy)/(length*length),0,1);return Math.hypot(player.x-p.x-u*dx,player.y-p.y-u*dy)}
function tickTacticalTraps(dt){
 if(tacticalScene!==scene){tacticalScene=scene;tacticalStates.clear();trapDarts=[];shadowHold=0;shadowGrace=0}
 if(!expeditionMain())return;
 let origin=scene;shadowHold=Math.max(0,shadowHold-dt);shadowGrace=Math.max(0,shadowGrace-dt);
 for(let p of scene.props){
  if(scene!==origin||paused)return;if(p.type!=='tacticalTrap'||p.used)continue;
  let m=TACTICAL_TYPES[p.kind],t=trapState(p),d=dist(p,player),clear=scoutLOS(p,player);t.hit=Math.max(0,t.hit-dt);
  if(t.phase==='idle'){if(d<=m.sense&&clear&&!(p.kind==='shadow'&&shadowGrace>0))trapWarning(p,t,p.kind==='poison'?.65:p.kind==='shadow'?1:.9);continue}
  t.left-=dt;
  if(t.phase==='warning'&&t.left<=0){
   if(p.kind==='fire'){t.phase='active';t.left=4.2;t.angle=0}
   else if(p.kind==='poison'){launchTrapDart(p,t.aim);t.phase='second';t.left=.40;t.aim=Math.atan2(player.y-p.y,player.x-p.x)}
   else if(p.kind==='shadow'){
    t.phase='active';t.left=.35;
    if(d<=m.radius&&clear&&invul<=0&&!shadowGrace){let n=trapDamage(.065,9,'shadow');if(scene!==origin||paused)return;if(n>0){let dx=p.x-player.x,dy=p.y-player.y;for(let i=0;i<5;i++)move(player,dx/5,dy/5);shadowHold=4;shadowGrace=12;dash=null;endRest('Shadow snare · bound for 4 seconds');notify('Shadow snare · bound for 4 seconds',4)}}
   }else{t.phase='active';t.left=.3;if(d<=m.radius&&clear)trapDamage(.22,22,'physical')}
  }else if(t.phase==='second'&&t.left<=0){launchTrapDart(p,t.aim);t.phase='cooldown';t.left=2.4
  }else if(t.phase==='active'){
   if(p.kind==='fire'){t.angle+=dt*1.85;if(t.hit<=0&&d<=m.radius+7&&clear&&[0,1,2].some(i=>chainDistance(p,t.angle+i*Math.PI*2/3,m.radius)<7)){t.hit=.85;trapDamage(.105,12,'fire')}}
   if(t.left<=0){t.phase='cooldown';t.left=p.kind==='shadow'?5:2.25}
  }else if(t.phase==='cooldown'&&t.left<=0)t.phase='idle';
 }
 if(scene!==origin||paused)return;
 let remaining=[];for(let q of trapDarts){
  q.life-=dt;if(q.life<=0)continue;let steps=Math.max(1,Math.ceil(Math.hypot(q.vx,q.vy)*dt/4)),hit=false;
  for(let i=0;i<steps;i++){q.x+=q.vx*dt/steps;q.y+=q.vy*dt/steps;if(tile(q.x,q.y)!==1){hit=true;break}
   if(dist(q,player)<9){hit=true;if(invul<=0){let n=trapDamage(.13,15,'poison');if(scene!==origin||paused)return;if(n>0){let a=player.statuses.poison;player.statuses.poison={left:Math.max(a?.left||0,6.2),tick:Math.min(a?.tick||1,1),power:Math.max(a?.power||0,stat().hp*.025)}}}break}
  }if(!hit)remaining.push(q);
 }trapDarts=remaining;
}
function trapColor(p){return p.type==='guildTrap'?'#ffffff':TACTICAL_TYPES[p.kind]?.color||'#ffffff'}
function trapDetected(p,map=false){
 if(current!=='dungeon'||!player||p.used||!['guildTrap','tacticalTrap'].includes(p.type))return false;
 if(scouting&&pet&&petDefinition().fly)return !!p.scouted&&(map||dist(p,pet)<=scoutingProfile()[1]&&scoutLOS(pet,p));
 return player.pet==='raven'&&dist(p,player)<=150&&lineClear(player,p);
}
function drawTrapDetection(c,s){
 for(let p of s.props){if(!trapDetected(p))continue;let col=trapColor(p);glow(c,p.x,p.y,24,col+'45');c.save();c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.arc(p.x,p.y,15,0,Math.PI*2);c.stroke();c.restore();rect(c,p.x-2,p.y-19,4,5,col)}
}
function drawTacticalTrap(c,p){
 let m=TACTICAL_TYPES[p.kind],t=trapState(p),x=p.x,y=p.y;if(!m)return;c.save();c.translate(x,y);
 ellipse(c,0,1,12,9,'#222129');ellipse(c,0,0,10,7,'#54525c');rect(c,-8,-6,16,1,'#9b9596');
 for(let i=-6;i<=6;i+=4)rect(c,i,-4,2,8,'#34323c');
 if(p.kind==='fire'){let up=t.phase==='active'?12:5;rect(c,-5,-up-5,10,up+5,'#302831');rect(c,-3,-up-4,6,up,'#735649');rect(c,-4,-up-5,8,3,'#c38857');rect(c,-2,-up-6,4,2,m.color)}
 if(p.kind==='poison'){rect(c,-8,-10,16,7,'#323d34');rect(c,-6,-9,12,2,'#61765a');rect(c,-2,-8,4,5,'#0d1511');rect(c,-1,-7,2,2,m.color)}
 if(p.kind==='shadow'){c.strokeStyle='#7952a4';c.lineWidth=2;c.beginPath();c.arc(0,-1,7,0,Math.PI*2);c.stroke();rect(c,-2,-4,4,6,'#513e75');rect(c,-1,-2,2,2,m.color)}
 if(p.kind==='crusher'){let h=t.phase==='active'?6:15;rect(c,-9,-h,18,6,'#39353e');rect(c,-7,-h,14,2,'#a39d99');for(let i=-6;i<=6;i+=4)rect(c,i,-h+6,2,3,'#8a8587')}
 if(t.phase==='warning'||t.phase==='second'){c.strokeStyle=m.color;c.lineWidth=1.4;c.setLineDash([4,4]);c.beginPath();if(p.kind==='poison'){c.moveTo(0,0);c.lineTo(Math.cos(t.aim)*180,Math.sin(t.aim)*180)}else c.arc(0,0,m.radius,0,Math.PI*2);c.stroke();c.setLineDash([]);if(p.kind!=='poison'){c.globalAlpha=.16;c.fillStyle=m.color;c.beginPath();c.arc(0,0,m.radius,0,Math.PI*2);c.fill();c.globalAlpha=1}}
 if(t.phase==='active'){
  if(p.kind==='fire'){for(let j=0;j<3;j++){let a=t.angle+j*Math.PI*2/3;c.strokeStyle='#944023';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*m.radius,Math.sin(a)*m.radius);c.stroke();for(let k=5;k<m.radius;k+=6){let xx=Math.cos(a)*k,yy=Math.sin(a)*k;rect(c,xx-2,yy-2,4,3,'#ff9b42');rect(c,xx-1,yy-1,2,2,'#fff1a0')}}}
  else if(p.kind!=='poison'){c.globalAlpha=.40;c.fillStyle=m.color;c.beginPath();c.arc(0,0,m.radius,0,Math.PI*2);c.fill();c.globalAlpha=1;}
 }
 c.restore();
}
function drawExpeditionSignals(c,s){
 let v=scoutingView();if(!v)return;
 drawScoutCones(c,s);drawTrapDetection(c,s);
 for(let e of s.enemies)if(!e.dead&&e.scoutMarked&&dist(e,v)<(scouting?scoutingProfile()[1]:225)&&scoutLOS(v,e)){poly(c,[[e.x,e.y-49],[e.x+5,e.y-54],[e.x,e.y-59],[e.x-5,e.y-54]],'#f5d080')}
 for(let q of trapDarts){c.save();c.strokeStyle='#a9fa79';c.lineWidth=2;c.beginPath();c.moveTo(q.x-q.vx*.034,q.y-q.vy*.034);c.lineTo(q.x,q.y);c.stroke();c.restore()}
 if(shadowHold>0&&player){c.save();c.strokeStyle='#b980ff';c.lineWidth=2;for(let j=0;j<3;j++){c.beginPath();c.ellipse(player.x,player.y-2-j*4,13-j*2,6,0,0,Math.PI*2);c.stroke()}c.restore()}
}
function drawExpeditionMap(s,ox,oy,scale){
 let dot=(p,col,size=3)=>{mini.fillStyle=col;mini.fillRect(ox+p.x/32*scale-size/2,oy+p.y/32*scale-size/2,size,size)};
 const known=p=>s.home||s.seen.has(Math.floor(p.y/32)*s.W+Math.floor(p.x/32));
 for(let p of s.props){if(!p.used&&known(p)&&trapDetected(p,true))dot(p,trapColor(p),3)}
 for(let e of s.enemies)if(!e.dead&&e.scoutMarked&&known(e)&&(scouting?scouting.observed.includes(e):dist(e,player)<225&&lineClear(player,e)))dot(e,'#f5d080');
 if(scouting&&pet&&known(pet))dot(pet,'#8de8ff',4);
}

function drawRestingHero(c,dir=2){
 let x=player.x,y=player.y;shadow(c,x,y+2,11);
 c.save();c.beginPath();c.rect(x-36,y-38,72,35);c.clip();heroDwarf(c,x,y+7,cl,dir,0,0,save.settings.cloak);c.restore();
 let armor=cl.armor==='heavy'?'#77767a':cl.color||'#675843';
 for(let side of [-1,1]){let k=x+side*5;rect(c,k-4,y-6,8,6,'#30292b');rect(c,k-3,y-6,6,4,armor);rect(c,k-3,y-1,7,4,'#302724');rect(c,k-2,y,6,2,'#876445');rect(c,k-3,y+3,7,1,'#17161a')}
}
