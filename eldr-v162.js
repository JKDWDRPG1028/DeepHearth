// The Radiant Covenant — Cleric-exclusive initiation, passive and relic chain.
const ELDR_TASKS=[
 {name:'The Lost Light',relic:'Sunstone Reliquary',rep:150},
 {name:'The Forgotten Vow',relic:'Ivory Oath Tablet',rep:200},
 {name:'The Voice of Mercy',relic:'Seraph’s Silver Bell',rep:250},
 {name:'The Ashes of the Sacred',relic:'Unburned Phoenix Feather',rep:350},
 {name:'The Last Benediction',relic:'Heart of the First Dawn',rep:550,final:true}
];
const ELDR_RELIC_RATE=.05,ELDR_REACH=12,ELDR_PROC=.15,ELDR_TICKS=4,ELDR_HEAL=.05,ELDR_PROC_COOLDOWN=8;
const ELDR_PASSIVE_DESC='Basic mace strikes gain 12 units of reach and successful basic hits have a 15% chance to trigger Rejuvenation: 5% maximum health each second for 4 seconds. Cannot stack; 8-second internal recovery from activation.';
let eldrRegen=null,eldrRecovery=0;
function migrateClericGuild(p){
 let g=p.guild;
 if(p.classId!=='cleric'||g.kind==='eldr')return;
 if(g.kind==='mage'||g.joined||g.discovered||g.shards){
  p.legacyOdin={joined:!!g.joined,discovered:!!g.discovered,rep:g.rep||0,step:g.step||0,count:g.count||0,shards:g.shards||0};
  for(let run of [p.run,p.frontier?.run].filter(Boolean)){
   let removed=run.props.filter(q=>q.type==='guildGate'&&q.kind==='mage');
   for(let gate of removed){for(let l of gate.side?.loot||[])run.loot.push({...l,x:gate.x,y:gate.y});if(p.secretActive===gate.id){p.secretActive=null;p.pos={x:gate.x,y:gate.y}}}
   run.props=run.props.filter(q=>!removed.includes(q)&&q.type!=='worldShard');
  }
 }
 p.guild={kind:'eldr',joined:false,discovered:false,rep:0,step:0,count:0,shards:0,cooldowns:{},rewards:[]};
}
function preserveOdinProgress(s){
 let old=s.chars.cleric?.legacyOdin, mage=s.chars.sorcerer?.guild;
 if(!mage?.joined)s.home.guilds=s.home.guilds.filter(k=>k!=='mage');
 if(old?.joined&&old.shards>=WORLD_TREE_SHARD_GOAL)s.home.palace.unlocked=true;
 if(mage?.joined&&old?.shards&&!old.transferred){mage.shards=Math.min(WORLD_TREE_SHARD_GOAL,Math.max(mage.shards,old.shards));old.transferred=true}
}
function eldrTask(g=player.guild){let t=ELDR_TASKS[g.step];return t?{...t,need:1,name:t.name+' · Recover the '+t.relic}:null}
function addEldrRelic(s){
 if(!guildJoined('eldr')||player.guild.count||!eldrTask())return;
 let r=rng(s.seed^0x6f80d521);if(legacyOf(player).relicClues<15&&r()>=ELDR_RELIC_RATE)return;
 let p=guildFloorPoint(s,r,100);if(p)s.props.push({...p,id:'eldr-relic-'+player.guild.step,type:'eldrRelic',relicIndex:player.guild.step});
}
function collectEldrRelic(p){
 if(!guildJoined('eldr')||p.used||p.relicIndex!==player.guild.step||player.guild.count||!eldrTask())return false;
 player.guild.count=1;p.used=true;notify('Sacred treasure found! · '+eldrTask().relic,4);log('Return the sacred treasure to Eldr');persist();return true
}
function eldrTurnIn(p){
 let g=player.guild,t=eldrTask();if(!guildJoined('eldr')||!t||g.count<1||!guildAccess(p))return false;
 if(t.final&&!g.eldrReward){if(!grantGuildSkins(['guild:eldr:mace','guild:eldr:cloak'])){notify('Free two appearance slots first');return false}g.eldrReward=true;notify('Eldr’s divine appearances earned!',5)}
 g.count=0;g.step++;g.rep+=t.rep;xp(Math.round(requiredXP(player.level)*.25));persist();return true
}
function eldrBasicReach(c){return c?.id==='cleric'&&player?.classId==='cleric'&&guildJoined('eldr')?ELDR_REACH:0}
function tryEldrRejuvenation(random=Math.random){
 if(!guildJoined('eldr')||eldrRegen||eldrRecovery>0||player.hp>=stat().hp||random()>=ELDR_PROC)return false;
 eldrRegen={ticks:ELDR_TICKS,left:1};eldrRecovery=ELDR_PROC_COOLDOWN;
 addFloat(player.x,player.y-40,'Rejuvenation','#d9edaa');burst(player.x,player.y-13,'#e9dfad',10);return true
}
function resetEldrRejuvenation(){eldrRegen=null;eldrRecovery=0}
function tickEldrRejuvenation(dt){
 eldrRecovery=Math.max(0,eldrRecovery-dt);
 if(!eldrRegen||!guildJoined('eldr'))return;
 eldrRegen.left-=dt;
 while(eldrRegen&&eldrRegen.left<=1e-8){
  let healed=healHero(stat().hp*ELDR_HEAL);
  if(healed>0)addFloat(player.x,player.y-36,'+'+Math.round(healed),'#c9edab');
  burst(player.x,player.y-12,'#eaddaa',4);
  if(--eldrRegen.ticks<=0)eldrRegen=null;else eldrRegen.left+=1;
 }
}
function drawEldrAura(c){
 if(!eldrRegen)return;
 c.save();c.strokeStyle='#e9d397';c.globalAlpha=.55;c.lineWidth=1.3;c.beginPath();c.ellipse(player.x,player.y-3,18,7,0,0,Math.PI*2);c.stroke();c.restore();
}
function buildEldrScene(parent,gate){
 let W=48,H=34,map=new Uint8Array(W*H),props=[],rooms=[],enemies=[],seed=(parent.seed^0x53e18d9a)>>>0;
 let point=(x,y)=>({x:x*32+16,y:y*32+16}),carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*W+i]=1};
 let room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)},add=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 room('The Broken Chapel',3,20,12,11);room('The Viper Gallery',18,20,12,11);room('The Penitent Hall',33,20,12,11);
 room('The Serpent Passage',33,3,12,12);room('The Chamber of Reckoning',18,3,12,12);room('The Venom Sanctum',3,3,12,12);
 carve(14,24,5,3);carve(29,24,5,3);carve(37,14,3,7);carve(29,8,5,3);carve(14,8,5,3);
 add('return','guildExit',5,28);add('recruit','guildLeader',5,5,{kind:'eldr'});
 let packs=[[[7,23,19],[10,27,16],[12,23,18]],[[36,23,21],[41,27,20],[43,22,12]],[[26,7,22],[22,11,19],[20,6,18]]];
 for(let [ri,pack] of packs.entries())for(let [i,[x,y,type]] of pack.entries()){
  let e=makeEnemy(ENEMIES[type],point(x,y),parent.floor,'eldr-guard-'+ri+'-'+i);upgradeEnemy(e,seed);e.max=Math.round(e.max*1.22);e.hp=e.max;e.damage*=1.15;enemies.push(e)
 }
 let traps=[[[20,23],[23,28],[26,23],[28,28]],[[35,12],[42,12],[35,5],[42,5]],[[12,6],[12,12],[7,12],[5,8]]];
 for(let [ri,group] of traps.entries())for(let [i,[x,y]] of group.entries())add('eldr-poison-'+ri+'-'+i,'tacticalTrap',x,y,{kind:'poison',room:ri*2+1,eldr:true});
 for(let [i,[x,y]] of [[4,21],[13,21],[19,21],[28,21],[34,21],[43,21],[34,4],[43,4],[19,4],[28,4],[4,4],[13,4],[4,13],[13,13]].entries())add('torch-'+i,'torch',x,y);
 let floor=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!floor[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>floor[(y+dy)*W+x+dx]===1)))map[y*W+x]=2;
 let side=gate.side;if(side){enemies=side.enemies||enemies;for(let p of props)if(side.spent?.includes(p.id))p.used=true;for(let e of enemies){if(!e.dead&&(e.aggro||e.wind>0||e.hp<e.max)){e.hp=e.max;e.x=e.originX;e.y=e.originY}upgradeEnemy(e,seed)}}
 let s={W,H,map,props,rooms,enemies,loot:side?.loot||[],biome:1,start:point(5,27),floor:parent.floor,seed,seen:new Set(side?.seen||[]),home:false,bossDead:false,secretKind:'eldr',gateId:gate.id};
 s.architecture=buildArchitecture(s);return s
}
function drawEldrRelic(c,p){
 let x=p.x,y=p.y,col=['#f5d594','#ece0bf','#a6dce9','#e9aa79','#fff0ac'][p.relicIndex]||'#f5d594';
 shadow(c,x,y,12);glow(c,x,y-15,31,'#ebd69a44');
 rect(c,x-10,y-7,20,7,'#524838');rect(c,x-8,y-9,16,4,'#ad9270');
 poly(c,[[x,y-31],[x+9,y-21],[x+6,y-10],[x-6,y-10],[x-9,y-21]],'#685344');
 poly(c,[[x,y-28],[x+6,y-21],[x+4,y-13],[x-4,y-13],[x-6,y-21]],col);
 rect(c,x-1,y-25,2,9,'#fff8d5');rect(c,x-4,y-22,8,2,'#fff8d5');
}
