"use strict";
// One live cast at a time. Bait and the pool charge are committed at cast,
// not at the catch, so leaving, reloading and cancelling cannot reroll them.
let fishing=null,fishingFx=null;
const FISHING_SKILL_BOOK_CHANCE=.02;
// All valid, paid casts receive one independent roll. The bonus is learned
// immediately, including on casts that later fail to hook a normal fish.
function fishingSkillBook(p=player,random=Math.random){
 if(!p||random()>=FISHING_SKILL_BOOK_CHANCE)return null;
 let c=CLASSES.find(c=>c.id===p.classId);if(!c)return null;
 let stats=statFor(c,p),caps={crit:65,spellCrit:65,hit:99,spellHit:99,dodgeChance:32,parry:30,blockChance:60,find:175,goldFind:300,fishFortune:100,petPower:250,petSpeed:100,cooldown:150,attack:150,resist:42,armorPen:75,lifeSteal:20,power3:75,speed:c.speed*1.48,dodge:112,...Object.fromEntries(RES_KEYS.map(k=>[k,60]))};
 let pool=eligibleStats(c).filter(k=>!Object.hasOwn(caps,k)||stats[k]<caps[k]-.0001);
 let key=pool[Math.min(pool.length-1,Math.floor(random()*pool.length))];if(!key)return null;
 p.fishingSkills??={};p.fishingSkills[key]=(p.fishingSkills[key]||0)+1;
 return key
}
function fishingBookLabel(key){return '+'+(PERCENT_STATS.has(key)?'1 pp':'1%')+' '+(STAT_NAMES[key]||key)}
function fishingSkillHtml(p=player){
 let entries=Object.entries(p.fishingSkills||{}),count=entries.reduce((n,[,v])=>n+v,0);
 return '<section class="stat-group"><h3>Books of Skill · '+count+' learned</h3>'+(count?entries.map(([k,v])=>'<div class="stat-row"><span><strong>'+esc(STAT_NAMES[k]||k)+'</strong><small>Permanent fishing discovery</small></span><b>+'+v+(PERCENT_STATS.has(k)?' pp':'%')+'</b></div>').join(''):'<p>Every paid fishing cast has a 2% chance to uncover a permanent stat bonus.</p>')+'</section>'
}
function isFishingSpot(p){return !!p&&(p.type==='pool'||p.node==='pond'||p.type==='lakeFish')}
function waterCastPosition(p){
 // Choose a submerged point near this pool/dock and within casting range.
 // Water is transparent to the line; intact masonry is not.
 const water=q=>scene.lake?lakeWet(q.x,q.y):scene.homestead?homesteadPondWet(scene,q.x,q.y):tile(q.x,q.y)===3;
 const canCast=q=>{let d=dist(player,q),n=Math.ceil(d/8);if(d>112||d<12||!water(q))return false;for(let i=1;i<n;i++){let v=tile(player.x+(q.x-player.x)*i/n,player.y+(q.y-player.y)*i/n);if(v!==1&&v!==3)return false}return true};
 let best=null,score=Infinity;
 for(let dy=-80;dy<=80;dy+=8)for(let dx=-80;dx<=80;dx+=8){let q={x:p.x+dx,y:p.y+dy};if(!canCast(q))continue;
  // Prefer casting into open water, not at the edge of a shore tile.
  let edge=[[-6,0],[6,0],[0,-6],[0,6]].filter(([a,b])=>!water({x:q.x+a,y:q.y+b})).length;
  let target=p.node==='pond'?{x:p.x,y:p.y+(p.id==='pond-west'?-53:53)}:p;
  let value=dist(q,target)+edge*22+dist(q,player)*.12;if(value<score){score=value;best=q}}
 return best
}
function fishingCatchChance(){let skill=Math.max(1,skillLevel('fishing'));return Math.min(.94,.78+Math.min(299,skill-1)/299*.12+Math.min(.035,Math.max(0,stat().fishFortune)/100*.035))}
function fishingBiteWindow(){return 1.45+(Math.min(300,Math.max(1,skillLevel('fishing')))-1)/299*.45}
function startFishing(p,now=Date.now()){
 if(fishing||!player||paused||!scene||!scene.props.includes(p)||!isFishingSpot(p)||p.used)return false;
 let outdoor=p.node==='pond',lake=p.type==='lakeFish';
 if(lake?(!scene.lake||!rowBoatActive()||dist(player,p)>104):outdoor?(!atHearthGrounds()||dist(player,p)>60):(current!=='dungeon'||dist(player,p)>82))return false;
 if(!player.bait){notify('Fishing requires bait');return false}
 if(outdoor&&gardenNodeWait(p,now)>0){notify('Ready in '+formatWait(gardenNodeWait(p,now)));return false}
 if(lake&&lakeCharges(p,now)<=0){notify('Ready in '+formatWait(lakeWait(p,now)));return false}
 if(!lake&&!outdoor&&p.uses<=0){notify('This pool is depleted');return false}
 if(dash||cast||strike||attackHeld||inCombat()){notify('Find a quiet moment to cast');return false}
 let bobber=waterCastPosition(p);if(!bobber){notify('Move closer to a clear stretch of water');return false}
 // Transactionally spend one bait and one attempt. No reward is generated yet.
 if(lake){if(!spendLakeCharge(p,now))return false}else if(outdoor){if(!spendGardenPondCharge(p,now))return false}else p.uses--;
 player.bait--;player.stats.fish=(player.stats.fish||0)+1;
 trainProf('fishing');fishingFx=null;
 fishing={owner:player,scene,spot:p,outdoor,lake,bobber,anchor:{x:player.x,y:player.y},lastHit,stage:'casting',elapsed:0,castTime:.38,wait:2.6+Math.random()*5.2,hasBite:Math.random()<.86,biteWindow:fishingBiteWindow()+whispFishingWindow()};
 let book=fishingSkillBook(),talentOrb=rootGrantOrb('fishing');
 face(player,bobber.x-player.x,bobber.y-player.y);persist();
 if(book){let msg='BOOK OF SKILL FOUND! '+fishingBookLabel(book);log(msg);burst(player.x,player.y-12,'#eed08c',16);notify(msg,4)}
 else notify('Line cast — watch the bobber',2.2);
 if(talentOrb)notify('TALENT ORB FOUND!'+(book?'\nBOOK OF SKILL FOUND! '+fishingBookLabel(book):'\nLine cast — watch the bobber'),4);
 updateFishingUI();return true
}
function cancelFishing(message='The line was lost. Bait consumed.'){
 if(!fishing)return false;fishing=null;updateFishingUI();if(message)notify(message,2.4);return true
}
function tickFishing(dt){
 let f=fishing;if(!f)return;
 if(f.owner!==player||f.scene!==scene){cancelFishing('');return}
 if(dist(player,f.anchor)>5||dash||cast||lastHit>f.lastHit||current==='dungeon'&&inCombat()){cancelFishing('Fishing interrupted — bait lost');return}
 f.elapsed+=dt;
 if(f.stage==='casting'&&f.elapsed>=f.castTime){f.stage='waiting';f.elapsed=0;burst(f.bobber.x,f.bobber.y,'#bbdfdf',5);updateFishingUI()}
 else if(f.stage==='waiting'&&f.elapsed>=f.wait){
  if(!f.hasBite){cancelFishing('Nothing bit. Your bait is gone.');return}
  f.stage='bite';f.elapsed=0;burst(f.bobber.x,f.bobber.y,'#d7f8e5',13);notify('BITE! Reel now!',f.biteWindow);updateFishingUI()
 }else if(f.stage==='bite'&&f.elapsed>=f.biteWindow)cancelFishing('Too late — the fish escaped!')
}
function reelFishing(){
 const f=fishing;if(!f)return false;
 if(f.owner!==player||f.scene!==scene){cancelFishing('');return false}
 if(f.stage!=='bite'){cancelFishing('Too early! The bait slipped away.');return false}
 if(f.elapsed>=f.biteWindow){cancelFishing('Too late — the fish escaped!');return false}
 fishing=null;fishingFx={owner:player,scene,x:f.bobber.x,y:f.bobber.y,at:clock,success:false};
 updateFishingUI();burst(f.bobber.x,f.bobber.y,'#c0eceb',9);
 if(Math.random()>=(f.lake?lakeCatchChance(fishingCatchChance()):fishingCatchChance())){notify('The fish broke free!',2.8);return false}
 fishingFx.success=true;oathEvent('fish');whispOnFish();
 if(f.lake){let ok=landLakeFish(f);persist();return ok}
 if(f.outdoor){
  let grade=qualityGrade('fishing',player.maxFloor);
  addMat('fish',grade);let msg=matLabel('fish',grade);log(msg,MATERIAL_GRADES[grade][1]);notify('Catch landed: '+msg,3.4)
 }else{
  // Same rewards and conditional loot mix as the old successful pool catch.
  if(Math.random()<.55){let grade=qualityGrade("fishing",scene.floor);addMat("fish",grade);log("Additional catch: "+matLabel("fish",grade),MATERIAL_GRADES[grade][1])}let fst=stat(),r=Math.random(),chance=.36+Math.min(.25,fst.fishFortune/200);
  if(r<chance){
   let item=makeItem(player.floor,rollGearRarity(fst.find+Math.min(100,fst.fishFortune),.12),pick(slots(cl))),l={id:uid(),x:player.x,y:player.y,type:'gear',item};
   if(takeLoot(l))notify('Catch landed: '+item.name,3);
   else{let shore=lootSpot(player.x,player.y,player);scene.loot.push({...l,x:shore.x,y:shore.y,wait:0});notify('Pack full — catch left at your feet',3)}
  }else if(r<.7){gainGold(integer(6,16)*player.floor);notify('You caught a silver-scaled fish')}
  else if(r<.94){save.home.materials+=1;notify('Salvaged scrap recovered')}
  else{
   let d=pick(DECORS.filter(d=>!d.archKind&&!save.home.decor.includes(d.id)));
   if(d){save.home.decor.push(d.id);notify('Hearth discovery: '+d.name,4)}else save.home.materials+=3
  }
 }
 landFishSpecies(f);persist();return true
}
function updateFishingUI(){
 let button=$('interact'),prompt=$('nearby');if(!button||!prompt)return;
 let active=!!fishing,bite=active&&fishing.stage==='bite';
 button.classList.toggle('fishing-active',active);button.classList.toggle('fishing-bite',bite);prompt.classList.toggle('fishing-bite',bite);
 button.querySelector('span').textContent=active?'🎣':'✋';
 button.querySelector('small').textContent=active?'Reel':'Interact';button.setAttribute('aria-label',active?'Reel in fishing line':'Interact');
 if(active)prompt.textContent=bite?'BITE! Tap REEL now!':fishing.stage==='casting'?'Casting…':'Watch the bobber · wait for the splash';
 else if(prompt.textContent==='BITE! Tap REEL now!'||prompt.textContent==='Casting…'||prompt.textContent==='Watch the bobber · wait for the splash')prompt.textContent='';if(scene?.lake&&rowBoatActive())lakeBoatPrompt()
}
function drawFishing(c){
 if(!player)return;let f=fishing,fx=fishingFx,point=null,bite=false,cast=false;
 if(f&&f.owner===player&&f.scene===scene){
  if(f.stage==='casting'){let t=clamp(f.elapsed/f.castTime,0,1);cast=true;point={x:player.x+(f.bobber.x-player.x)*t,y:player.y-12+(f.bobber.y-player.y+12)*t-Math.sin(t*Math.PI)*15}}
  else{point={...f.bobber};bite=f.stage==='bite'}
 }else if(fx&&fx.owner===player&&fx.scene===scene&&clock-fx.at<.32){let t=clamp((clock-fx.at)/.32,0,1);cast=true;point={x:fx.x+(player.x-fx.x)*t,y:fx.y+(player.y-13-fx.y)*t-Math.sin(t*Math.PI)*9}}
 if(!point)return;
 const x=point.x,y=point.y,dy=point.y-player.y,dx=point.x-player.x,len=Math.hypot(dx,dy)||1;
 let rx=player.x+dx/len*11,ry=player.y-15+dy/len*5,tipX=rx+dx/len*16,tipY=ry+dy/len*16-6;
 c.save();c.lineWidth=1.5;c.strokeStyle='#37251e';c.beginPath();c.moveTo(rx,ry);c.lineTo(tipX,tipY);c.stroke();c.strokeStyle='#ba9768';c.lineWidth=1;c.beginPath();c.moveTo(rx,ry-1);c.lineTo(tipX,tipY-1);c.stroke();
 c.strokeStyle='#f5ecd2bd';c.lineWidth=.75;c.beginPath();c.moveTo(tipX,tipY);c.quadraticCurveTo((tipX+x)/2,(tipY+y)/2+8,x,y-2);c.stroke();
 let by=y+(bite?Math.sin(clock*22)*3-Math.abs(Math.sin(clock*17))*2:Math.sin(clock*3.8)*1.15);
 if(!cast){
  let cycle=(clock*(bite?3.8:1.0))%1;
  for(let i=0;i<(bite?3:2);i++){let v=(cycle+i*.33)%1,r=4+v*(bite?17:10);c.strokeStyle=bite?'rgba(236,249,224,'+(1-v)*.85+')':'rgba(178,225,223,'+(1-v)*.63+')';c.lineWidth=bite?1.45:1;c.beginPath();c.ellipse(x,y,r,r*.4,0,0,Math.PI*2);c.stroke()}
  if(bite){for(let i=0;i<6;i++){let a=i*Math.PI/3+clock*9;rect(c,x+Math.cos(a)*9,y+Math.sin(a)*5-3,2,2,'#e6f8e4')}}
 }
 // Crisp bright red and ivory bobber, with a dark outline visible on water.
 rect(c,x-3,by-5,7,9,'#182a35');rect(c,x-2,by-4,5,3,'#e95043');rect(c,x-2,by-1,5,4,'#f2f0d2');rect(c,x-1,by-6,1,2,'#f4ca81');rect(c,x-2,by-4,1,2,'#ffb391');
 if(bite){c.font='bold 12px sans-serif';c.textAlign='center';c.fillStyle='#15181a';c.fillText('!',x+1,y-13);c.fillStyle='#ffe386';c.fillText('!',x,y-14)}
 c.restore()
}
