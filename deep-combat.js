"use strict";
// Independent world-detail mechanics. No modifications to drop probabilities.
// Encounter generation uses a separate seed; an already packed floor retains its layout.
const GAS_FLOOR_CHANCE=.08, CRYSTAL_FIRST_FLOOR=1, CATASTROPHE_TIME=3.6;
function mainGuardian(s=scene){return s&&!s.home&&!s.secretKind&&!s.arena?s.enemies.find(e=>e.id==='boss'&&!e.dead):null}
function guardianRoom(s){return s?.rooms?.[15]}
function wardStones(s=scene){return s?.enemies.filter(e=>e.wardStone&&!e.dead)||[]}
function warded(e,s=scene){return !!(s?.raidGenerated&&e?.id==='boss'&&!e.dead&&wardStones(s).length)}
function pointInRoom(a,r){return !!r&&a.x>=r.x*32&&a.x<(r.x+r.w)*32&&a.y>=r.y*32&&a.y<(r.y+r.h)*32}
function guardianPillars(s=scene){return s?.props.filter(p=>p.coverPillar&&!p.used)||[]}
function segmentCover(a,b,p,r=16){let dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;if(d<1)return false;let t=((p.x-a.x)*dx+(p.y-4-a.y)*dy)/d;return t>.04&&t<.98&&Math.hypot(a.x+dx*t-p.x,a.y+dy*t-(p.y-4))<=r}
function catastropheCovered(s,a,source=roomCenter(guardianRoom(s))){return guardianPillars(s).some(p=>segmentCover(source,a,p))}
function roomTilePoints(s,r){let a=[];for(let y=r.y+1;y<r.y+r.h-1;y++)for(let x=r.x+1;x<r.x+r.w-1;x++)if(s.map[y*s.W+x]===1)a.push({x:x*32+16,y:y*32+16});return a}
function addDeepCombat(s,packed){
 if(packed){s.raidGenerated=!!packed.raidGenerated;return}
 if(s.home||s.secretKind||s.arena)return;
 let boss=mainGuardian(s),r=guardianRoom(s),rand=rng(s.seed^0x57ad8d31);
 if(boss&&r&&s.floor>=CRYSTAL_FIRST_FLOOR){
  let center=roomCenter(r),points=roomTilePoints(s,r),avail=(p,rad=28)=>dist(p,center)>33&&s.props.every(q=>q.used||dist(p,q)>rad)&&s.enemies.every(e=>dist(p,e)>28);
  // Random, seeded pillar pair. Every pillar must provide a real shelter
  // position behind it; keep the stairs, boss center and walking lanes open.
  let coverRand=rng((s.seed^Math.imul(s.floor+31,0x98d61b3b))>>>0);
  let shelters=p=>points.filter(q=>dist(q,p)>26&&dist(q,p)<65&&segmentCover(center,q,p,13)&&s.props.every(o=>o.used||dist(q,o)>20)&&s.enemies.every(o=>dist(q,o)>22));
  let candidates=points.filter(p=>avail(p,27)).map(p=>({...p,shelters:shelters(p)})).filter(p=>p.shelters.length);
  let pairs=[];for(let i=0;i<candidates.length;i++)for(let j=i+1;j<candidates.length;j++){
   let a=candidates[i],b=candidates[j];if(dist(a,b)<66)continue;
   let shelterA=a.shelters.filter(q=>dist(q,b)>24),shelterB=b.shelters.filter(q=>dist(q,a)>24);
   if(shelterA.length&&shelterB.length)pairs.push({a,b,shelterA,shelterB});
  }
  let pillars=[],reserved=[];
  if(pairs.length){let pair=pairs[Math.floor(coverRand()*pairs.length)];
   reserved=[pair.shelterA[Math.floor(coverRand()*pair.shelterA.length)],pair.shelterB[Math.floor(coverRand()*pair.shelterB.length)]];
   for(let p of [pair.a,pair.b]){let q={x:p.x,y:p.y,type:'pillar',id:'guardian-cover-'+pillars.length,coverPillar:true,variant:2};pillars.push(q);s.props.push(q)}
  }
  let stones=[];
  if(pillars.length>=2){
   let available=points.filter(p=>avail(p,24)&&pillars.every(q=>dist(p,q)>34)&&reserved.every(q=>dist(p,q)>24));
   available.sort((a,b)=>dist(b,center)-dist(a,center));
   let count=s.floor>=6?2:1;
   for(let p of available){if(stones.length>=count)break;if(stones.some(q=>dist(q,p)<48))continue;
    let max=Math.max(18,Math.round(boss.max*.18)),e={...makeEnemy(ENEMIES[0],p,s.floor,'ward-stone-'+stones.length),wardStone:true,hp:max,max,damage:0,armor:0,magicResist:0,cd:0,aggro:false};stones.push(e);s.enemies.push(e)
   }
  }
  if(pillars.length>=2&&stones.length){s.raidGenerated=true}
  else{s.props=s.props.filter(p=>!p.coverPillar);s.enemies=s.enemies.filter(e=>!e.wardStone)}
 }
 // An infrequent localized gas release: one room, independently of rare doors.
 if(rand()<GAS_FLOOR_CHANCE){
  let rooms=s.rooms.map((r,index)=>({r,index})).filter(({r,index})=>index!==0&&index!==15&&r.w>=6&&r.h>=6);
  if(rooms.length){let {r,index}=rooms[Math.floor(rand()*rooms.length)],horizontal=rand()<.5,side=rand()<.5?0:1;
   let pts=roomTilePoints(s,r);if(pts.length&&pts.some(p=>!gasInside(p,r,horizontal,side))&&pts.some(p=>gasInside(p,r,horizontal,side))){let p=pts[0];s.props.push({...p,id:'gas-vent-'+index,type:'gasVent',room:index,horizontal,side,used:false})}
  }
 }
}
function validDeepCombatSave(s){
 for(let p of Object.values(s.chars||{}))for(let run of [p.run,p.frontier?.run].filter(Boolean)){
  if(run.raidGenerated!=null&&typeof run.raidGenerated!=='boolean')return false;
  let stones=run.enemies.filter(e=>e.wardStone!=null);if(stones.length>2||stones.some(e=>e.wardStone!==true||!/^ward-stone-[01]$/.test(e.id)||e.damage!==0||e.hp<0||e.hp>e.max||e.dead!==true&&e.dead!==false||e.dead&&e.hp!==0))return false;
  let pillars=run.props.filter(p=>p.coverPillar!=null);if(pillars.length>2||pillars.some(p=>p.coverPillar!==true||p.type!=='pillar'||!/^guardian-cover-[01]$/.test(p.id)))return false;
  if(run.raidGenerated&&(!stones.length||pillars.length!==2||!run.enemies.some(e=>e.id==='boss')))return false;
  let vents=run.props.filter(p=>p.type==='gasVent');if(vents.length>1||vents.some(p=>!Number.isInteger(p.room)||p.room<1||p.room>19||p.room===15||typeof p.horizontal!=='boolean'||![0,1].includes(p.side)||typeof p.used!=='boolean'))return false
 }
 return true
}
function hitWardStone(e,num,col='#99e1f4',critical=false){
 if(e.dead||!Number.isFinite(num)||num<=0)return 0;
 let actual=Math.min(e.hp,num);e.hp=Math.max(0,e.hp-num);e.flash=.19;impact(critical?2.1:1.0);burst(e.x,e.y-12,'#ace3f1',critical?9:5);addFloat(e.x,e.y-29,Math.round(actual),'#c6edfb');
 if(e.hp<=0){e.dead=true;e.hp=0;burst(e.x,e.y-12,'#94d8e9',24);impact(3.4);notify(wardStones().length?'DESTROY THE STONE — '+wardStones().length+' remain':'THE GUARDIAN IS VULNERABLE',3);persist()}
 return actual
}
function wardHit(e){if(!warded(e))return false;e.aggro=true;let t=scene.raidWarn??-100;if(clock-t>2){scene.raidWarn=clock;addFloat(e.x,e.y-42,'Immune','#9ee5f6');notify('DESTROY THE STONE',2.5)}return true}
function resetDeepEncounter(s){if(!s)return;s.catastrophe=null;s.catastropheNext=10;s.raidWarn=-100;s.gas=null}
function gasInside(a,r,horizontal,side){if(!pointInRoom(a,r))return false;let mid=horizontal?(r.y+r.h/2)*32:(r.x+r.w/2)*32;return (horizontal?a.y:a.x)<mid?side===0:side===1}
function gasBounds(r,p){let x=r.x*32,y=r.y*32,w=r.w*32,h=r.h*32;if(p.horizontal){h/=2;if(p.side)y+=h}else{w/=2;if(p.side)x+=w}return {x,y,w,h}}
function startCatastrophe(s,boss){
 let r=guardianRoom(s);if(!r||!guardianPillars(s).length||warded(boss,s))return false;
 s.catastrophe={left:CATASTROPHE_TIME,total:CATASTROPHE_TIME,source:roomCenter(r)};boss.wind=0;boss.intent=null;boss.charge=null;boss.cd=1.1;for(let e of s.enemies)if(e.intent?.reaction)interruptEnemy(e);hazards=hazards.filter(h=>h.caster!==boss.id);notify('TAKE COVER — HIDE BEHIND A PILLAR',CATASTROPHE_TIME+.1);return true
}
function tickDeepCombat(dt){
 let s=scene;if(!s||current!=='dungeon'||s.home||s.secretKind||s.arena)return;
 for(let e of s.enemies)if(e.wardStone)e.flash=Math.max(0,(e.flash||0)-dt);
 let boss=mainGuardian(s),r=guardianRoom(s);
 if(s.raidGenerated&&boss&&r){
  if(s.catastrophe){let a=s.catastrophe;a.left-=dt;if(a.left<=0){s.catastrophe=null;s.catastropheNext=14;let within=pointInRoom(player,r),safe=within&&catastropheCovered(s,player,a.source);impact(3.8);burst(a.source.x,a.source.y-9,'#f5bd76',35);s.raidFlash=clock+.35;if(safe){addFloat(player.x,player.y-41,'Sheltered','#b4e4cf');notify('Pillar shielded you',1.5)}else if(within)damagePlayer(Math.max(stat().hp*.42,Math.min(stat().hp*.62,boss.damage*1.1)),'fire','area',boss.level,false);if(scene!==s||paused)return}}
  else if(pointInRoom(player,r)&&!guildStealth()&&(boss.aggro||dist(boss,player)<220)){
   if(warded(boss,s)){if(clock-(s.raidWarn??-100)>5){s.raidWarn=clock;notify('DESTROY THE STONE',2.8)}}
   else{s.catastropheNext=(s.catastropheNext??10)-dt;if(s.catastropheNext<=0)startCatastrophe(s,boss)}
  }
 }else s.catastrophe=null;
 let v=s.props.find(p=>p.type==='gasVent'&&!p.used&&pointInRoom(player,s.rooms[p.room]));
 if(!s.gas&&v&&!scouting){s.gas={vent:v,left:2.4,active:8,tick:0};notify('POISON GAS — MOVE TO THE CLEAR HALF',3.1)}
 if(s.gas){let a=s.gas,p=a.vent,r=s.rooms[p.room];if(a.left>0){a.left-=dt;return}
  a.active-=dt;a.tick-=dt;if(a.active<=0){p.used=true;s.gas=null;persist();return}
  if(a.tick<=0&&gasInside(player,r,p.horizontal,p.side)){
   a.tick=1.5;let hp=stat().hp,n=damagePlayer(hp*.045,'poison','area',player.floor,false);if(scene!==s||paused)return;
   if(n>0){let old=player.statuses.poison;player.statuses.poison={left:Math.max(old?.left||0,6.2),tick:Math.min(old?.tick||1,1),power:Math.max(old?.power||0,hp*.022*(1-clamp((stat().poisonRes||0)/100,0,.60)))}}
  }
 }
}
function drawWardStone(c,e){
 let x=e.x,y=e.y,t=clock;shadow(c,x,y+2,13);ellipse(c,x,y,13,8,'#343b45');ellipse(c,x,y-1,10,5,'#68777f');
 poly(c,[[x-9,y-8],[x-7,y-23],[x,y-34],[x+9,y-19],[x+8,y-6],[x,y-1]],'#27667c');poly(c,[[x-6,y-9],[x-4,y-23],[x,y-30],[x+2,y-13],[x,y-3]],'#81c7d8');poly(c,[[x,y-30],[x+7,y-19],[x+5,y-8],[x+2,y-13]],'#437c9b');
 rect(c,x-2,y-24,2,12,'#d7fbfa');glow(c,x,y-16,31,'#59c7d341');let pulse=(Math.sin(t*4+e.x)+1)*2;ellipse(c,x,y-2,12+pulse,5,'#75d1e54b');
 rect(c,x-13,y-39,26,4,'#212832');rect(c,x-12,y-38,24*clamp(e.hp/e.max,0,1),2,'#8ddbe3');if(e.flash>0)glow(c,x,y-15,17,'#e0fdff85')
}
function drawGuardianWard(c,e){if(!warded(e))return;c.save();c.strokeStyle='#8cd8e4bd';c.lineWidth=1.6;c.beginPath();c.ellipse(e.x,e.y-16,22,26,0,0,Math.PI*2);c.stroke();glow(c,e.x,e.y-14,39,'#7bdde427');c.restore()}
function drawDeepFloor(c,s,x0,y0,x1,y1){
 let a=s.catastrophe,r=guardianRoom(s);if(a&&r){
  // Shade the actual room floor. Calculate cover using exactly the same
  // segment test as impact (16px sample squares give a readable safe zone).
  c.save();let left=Math.max(r.x,x0),right=Math.min(r.x+r.w-1,x1),top=Math.max(r.y,y0),bottom=Math.min(r.y+r.h-1,y1);
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++)if(s.map[y*s.W+x]===1)for(let dy of [0,16])for(let dx of [0,16]){
   let p={x:x*32+dx+8,y:y*32+dy+8},safe=catastropheCovered(s,p,a.source);rect(c,p.x-8,p.y-8,16,16,safe?'#70c6c14d':'#d4653652')}
  c.strokeStyle='#ffd19b';c.lineWidth=2;c.beginPath();c.arc(a.source.x,a.source.y,14+Math.max(0,1-a.left/a.total)*115,0,Math.PI*2);c.stroke();c.restore()
 }
 if(s.gas){let g=s.gas,p=g.vent,r=s.rooms[p.room],b=gasBounds(r,p);c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();
  for(let y=Math.max(r.y,y0);y<=Math.min(r.y+r.h-1,y1);y++)for(let x=Math.max(r.x,x0);x<=Math.min(r.x+r.w-1,x1);x++)if(s.map[y*s.W+x]===1){rect(c,x*32,y*32,32,32,g.left>0?'#75993b39':'#6a9e4168');if(g.left<=0){let phase=clock*.48+x*1.7+y*.51;ellipse(c,x*32+16+Math.sin(phase)*9,y*32+16+Math.cos(phase*1.3)*7,15,8,'#a4cc6535')}}c.restore();c.save();c.strokeStyle=g.left>0?'#c6ed7b':'#9ac95b';c.lineWidth=2;c.setLineDash(g.left>0?[6,5]:[]);c.strokeRect(b.x+1,b.y+1,b.w-2,b.h-2);c.restore()
 }
}
function deepEncounterText(s=scene){
 if(s?.catastrophe)return '<div class="castbar deep-warning"><i style="width:'+100*(1-clamp(s.catastrophe.left/s.catastrophe.total,0,1))+'%"></i><span>TAKE COVER — PILLAR</span></div>';
 let boss=mainGuardian(s);if(boss&&warded(boss,s)&&pointInRoom(player,guardianRoom(s)))return '<div class="deep-warning">DESTROY THE STONE · '+wardStones(s).length+' left</div>';
 if(s?.gas&&pointInRoom(player,s.rooms[s.gas.vent.room]))return '<div class="deep-warning gas-warning">'+(s.gas.left>0?'POISON GAS — MOVE':'POISON GAS — AVOID GREEN')+'</div>';
 return ''
}
// Lightweight spatial dripping water (no music, no downloads). Sound starts
// only after a real input gesture and may be disabled from the menu.
let dripAudio=null,dripNext=0,dripNodes=0;
function enableDripAudio(){if(!player||save.settings.dripAudio===false)return;try{let A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!dripAudio)dripAudio=new A();if(dripAudio.state==='suspended')dripAudio.resume().catch(()=>{})}catch(_){}}
function dripSound(volume=.025){try{if(!dripAudio||dripAudio.state!=='running'||save.settings.dripAudio===false||dripNodes>=2)return;let a=dripAudio,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(380,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(a.destination);dripNodes++;o.onended=()=>{dripNodes=Math.max(0,dripNodes-1);o.disconnect();g.disconnect()};o.start(t);o.stop(t+.18)}catch(_){}}
function tickDrippingWater(){if(current!=='dungeon'||scene.home||scene.secretKind||clock<dripNext||!player)return;dripNext=clock+3.5+hash(Math.floor(clock),scene.seed,17)*5;let cx=Math.floor(player.x/32),cy=Math.floor(player.y/32),near=false;for(let y=cy-5;y<=cy+5&&!near;y++)for(let x=cx-5;x<=cx+5;x++)if(x>=0&&y>=0&&x<scene.W&&y<scene.H&&scene.map[y*scene.W+x]===3){near=true;break}dripSound(near?.028:.012)}
function drawDungeonDrips(c,s,x0,y0,x1,y1){if(s.home||s.secretKind||s.arena||s.lake)return;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(s.map[y*s.W+x]!==1&&s.map[y*s.W+x]!==3||hash(x,y,s.seed^0x411)<.973)continue;let h=hash(y,x,s.seed),t=(clock*.30+h*3)%1,px=x*32+7+h*18,py=y*32+19;if(t<.25){rect(c,px,py-25+t*100,1,4,'#9bc9d5c0')}else if(t<.53){let q=(t-.25)/.28;c.save();c.strokeStyle='#a5d4e65c';c.beginPath();c.ellipse(px,py,2+q*9,1+q*3,0,0,Math.PI*2);c.stroke();c.restore()}}}
function blockSparks(){burst(player.x,player.y-13,'#f5d798',10);burst(player.x,player.y-15,'#fff0c3',4);impact(1.8)}
function hitRecoil(e,n,critical){if(e.wardStone)return;let heavy=critical||n>=Math.max(8,e.max*.12);if(!heavy)return;e.recoilUntil=clock+.18;e.recoilX=(e.x-player.x)/(dist(e,player)||1);e.recoilY=(e.y-player.y)/(dist(e,player)||1);e.recoilPower=ENEMIES[e.type].tier===3?2.5:5.5;impact(critical?3.1:2.3)}
function drawEnemyRecoil(c,e){let t=clamp(((e.recoilUntil||0)-clock)/.18,0,1);if(t>0){let d=Math.sin(t*Math.PI)*Math.max(0,e.recoilPower||0);c.translate((e.recoilX||0)*d,(e.recoilY||0)*d)}}
