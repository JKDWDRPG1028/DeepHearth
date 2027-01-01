"use strict";
/* Tyr's Iron Ring: an independent daily duel, never overwrites the dungeon run. */
const ARENA_DAY=86400000;
const ARENA_QUESTS=[
 ["Bones of the oath",2,25],["The unquiet dead",4,30],["Fire and fang",14,25],
 ["Break the living stone",17,20],["Iron against iron",19,16],["Shatter the runes",21,18],
 ["The frozen ordeal",23,14],["Silence the abyss",22,15],["Proof of kings",-1,10]
];
const ARENA_ROSTER=[
 {name:"Hrothgar, the Mountain",type:26,school:"frost",attack:"frost",move:"Glacial break"},
 {name:"Surtbrand, the Cinderborn",type:27,school:"fire",attack:"slam",move:"Magma burst"},
 {name:"Skarn, the Venom Crown",type:25,school:"poison",attack:"poison",move:"Venom bloom"},
 {name:"Grimfang, the Moon Wolf",type:29,school:"shadow",attack:"charge",move:"Moonfall"},
 {name:"Veyra, the Rift Weaver",type:28,school:"lightning",attack:"ranged",move:"Storm sigils"},
 {name:"Bjor Ironrage",type:24,school:"physical",attack:"charge",hero:"berserker",move:"Blood whirlwind"},
 {name:"Astrid Oakbow",type:24,school:"nature",attack:"ranged",hero:"archer",move:"Arrow volley"},
 {name:"Eirik Shieldwarden",type:24,school:"physical",attack:"slam",hero:"templar",move:"Shield quake"},
 {name:"Skadi Nightblade",type:24,school:"poison",attack:"charge",hero:"rogue",move:"Shadow knives"},
 {name:"Runa Stormvein",type:28,school:"lightning",attack:"ranged",hero:"sorcerer",move:"Thunder runes"},
 {name:"Gunnar Kingsbane",type:24,school:"physical",attack:"melee",hero:"knight",move:"Iron cleave"},
 {name:"Sigrid Dawnkeeper",type:28,school:"fire",attack:"ranged",hero:"cleric",move:"Radiant judgement"}
];
GUILD_PROP_TYPES.push("arenaDoor","arenaExit");
function normArenaHero(p){p.arenaTrial||={step:0,count:0};p.arenaSpoils||=[];return p}
function normalizeArenaSave(s){s.home.arena||={openedAt:0,lastWonCycle:-1,wins:0};for(let p of Object.values(s.chars))normArenaHero(p);return s}
function validArenaSave(s){
 const a=s.home.arena,nn=n=>Number.isSafeInteger(n)&&n>=0;
 if(a!=null&&(!a||!nn(a.openedAt)||!Number.isSafeInteger(a.lastWonCycle)||a.lastWonCycle< -1||!nn(a.wins)||a.lastWonCycle>=0&&!a.openedAt))return false;
 for(let p of Object.values(s.chars)){
  let q=p.arenaTrial;if(q!=null&&(!nn(q.step)||q.step>ARENA_QUESTS.length||!nn(q.count)||q.count>(ARENA_QUESTS[q.step]?.[2]||0)))return false;
  if(p.arenaSpoils!=null&&(!Array.isArray(p.arenaSpoils)||p.arenaSpoils.length>300||p.arenaSpoils.some(i=>!i||typeof i.id!=="string"||typeof i.name!=="string"||i.classId!==p.classId||!SLOTS.includes(i.slot)||!nn(i.rarity)||i.rarity>=RARITIES.length||!nn(i.level)||i.level<1||!i.stats||Object.values(i.stats).some(n=>!Number.isFinite(n))||!Number.isFinite(i.value))))return false;
 }return true
}
function arenaAccess(){return guildJoined("fighter")}
function arenaCycle(now=Date.now()){let a=save.home.arena;return a.openedAt?Math.max(0,Math.floor((now-a.openedAt)/ARENA_DAY)):0}
function arenaOpponent(now=Date.now(),cycle=arenaCycle(now)){let order=ARENA_ROSTER.map((_,i)=>i),random=rng((save.home.arena.openedAt^0xa35c12f4)>>>0);for(let i=order.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}return order[cycle%order.length]}
function arenaRemaining(now=Date.now()){let a=save.home.arena;return a.openedAt?Math.max(0,a.openedAt+(arenaCycle(now)+1)*ARENA_DAY-now):0}
function arenaWon(now=Date.now()){return save.home.arena.lastWonCycle>=arenaCycle(now)}
function arenaQuestEvent(e){
 if(!arenaAccess()||scene.secretKind||save.home.arena.openedAt)return;
 let q=player.arenaTrial,t=ARENA_QUESTS[q.step];if(!t||q.count>=t[2]||!(t[1]===-1?ENEMIES[e.type].tier===3:e.type===t[1]))return;
 if(++q.count===t[2])notify("Tyr’s oath complete — report to the Hearth",4)
}
function arenaQuestHtml(p){
 if(!player.guild.joined)return "";
 let a=save.home.arena,q=player.arenaTrial,t=ARENA_QUESTS[q.step];
 if(a.openedAt)return '<h3>Tyr’s Iron Ring</h3>'+arenaStatusHtml()+'<p>Enter through the carved gate in the Hall of Conquests, east of the Hall of Sagas.</p>';
 if(!t)return "";
 return '<h3>The Trials of Iron · '+(q.step+1)+' / '+ARENA_QUESTS.length+'</h3><p>Earn the right to open Tyr’s arena through nine increasingly difficult dungeon assignments, ending with ten floor bosses.</p><div class="recipe-card"><strong>'+esc(t[0])+'</strong><small>Defeat '+t[2]+' '+(t[1]===-1?'dungeon floor bosses':esc(ENEMIES[t[1]].name))+'</small><div class="progress"><i style="width:'+q.count/t[2]*100+'%"></i></div><small>'+q.count+' / '+t[2]+'</small>'+(q.count>=t[2]&&guildAccess(p)?'<button id="reportArena" class="primary">Report trial to Tyr</button>':'')+'</div>';
}
function reportArenaQuest(p){
 if(!arenaAccess()||!guildAccess(p)||save.home.arena.openedAt)return false;
 let q=player.arenaTrial,t=ARENA_QUESTS[q.step];if(!t||q.count<t[2])return false;
 q.step++;q.count=0;player.guild.rep+=75+10*q.step;
 if(q.step===ARENA_QUESTS.length){save.home.arena.openedAt=Date.now();if(current==="home")addArenaDoor(scene);notify("Tyr’s Iron Ring unlocked!",5)}
 xp(Math.round(requiredXP(player.level)*.15));persist();return true
}
function arenaStatusHtml(){
 let a=save.home.arena;if(!a.openedAt)return '<p class="muted">Locked until Tyr’s nine Trials of Iron are complete.</p>';
 let d=ARENA_ROSTER[arenaOpponent()];
 return '<div class="profession-banner"><b>'+esc(d.name)+'</b><small>'+(d.hero?'Rival '+esc(CLASSES.find(c=>c.id===d.hero).name):'Legendary creature')+' · '+esc(d.move)+' · '+(arenaWon()?'Defeated':'Ready to challenge')+'</small></div><p>Next challenger in '+formatWait(arenaRemaining())+' · '+a.wins+' victories across the Hearth.</p>';
}
function arenaHearthSummary(){return '<div class="recipe-card"><strong>Tyr’s Iron Ring</strong><small>'+(save.home.arena.openedAt?'Hall of Conquests · '+(arenaWon()?'Daily reward claimed':'Challenger available'):'Locked · complete the Fighters Guild Trials of Iron')+'</small></div>'}
function arenaReturnPoint(){return {x:127*32,y:49*32}}
function addArenaDoor(s){if(save.home.arena.openedAt&&!s.props.some(p=>p.type==="arenaDoor"))s.props.push({id:"tyr-arena",type:"arenaDoor",x:101.5*32,y:5.92*32,fw:0,fd:0})}
function arenaPrompt(p){if(p.type==="arenaDoor")return "Tyr’s Iron Ring";if(p.type==="arenaExit")return "Leave the Iron Ring"}
function arenaInteract(p){if(p.type==="arenaDoor"){arenaPanel(p);return true}if(p.type==="arenaExit"){leaveArena();return true}return false}
function claimArenaSpoils(){let n=0;while(player.arenaSpoils.length&&player.bag.length<PACK_SIZE){player.bag.push(player.arenaSpoils.shift());n++}if(n){persist();notify("Claimed "+n+" arena rewards")}return n}
function arenaPanel(p){
 if(!arenaAccess()){notify("Only initiated fighters may enter Tyr’s arena");return}
 let html=header("Tyr’s Iron Ring")+arenaStatusHtml()+'<p>One formidable opponent. Victory awards at least one Epic equipment piece, two extra gear rolls, gold, experience, guild reputation and crafting supplies. Defeat or retreat allows another attempt; rewards can be earned only once per 24-hour challenger across the Hearth.</p>'+(player.arenaSpoils.length?'<button id="claimSpoils">Claim stored gear ('+player.arenaSpoils.length+')</button>':'')+(!arenaWon()&&player.arenaSpoils.length<=297?'<button id="enterArena" class="primary">Enter the arena</button>':'<p class="muted">'+(arenaWon()?'Return when the next challenger arrives.':'Collect stored rewards to make room.')+'</p>');
 openPanel("arena",html);closeButton();if($("claimSpoils"))$("claimSpoils").onclick=()=>{claimArenaSpoils();arenaPanel(p)};if($("enterArena"))$("enterArena").onclick=()=>{if(enterArena(p))closePanel()}
}
function arenaEnemyDef(e){let living=livingEnemyDef(e);if(living)return living;let base=ENEMIES[e.type],a=ARENA_ROSTER[e.arenaIndex];if(e.lakeElite)return {...base,name:e.lakeName,speed:Math.max(.85,base.speed)};return a?{...base,name:a.name,attack:a.attack,speed:a.hero?1.06:base.speed,shape:a.hero?"dwarf":base.shape}:base}
function buildArena(index,cycle){
 const W=25,H=22,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),vhTheme=new Uint8Array(W*H),props=[],rooms=[{name:"Tyr’s Iron Ring",x:3,y:3,w:19,h:16}],a=ARENA_ROSTER[index];
 for(let y=2;y<=19;y++)for(let x=2;x<=22;x++){let k=y*W+x;map[k]=x===2||x===22||y===2||y===19?2:1;floorStyle[k]=2;vhTheme[k]=1}
 const add=(type,x,y,extra={})=>props.push({id:"arena-"+props.length,type,x:x*32,y:y*32,fw:0,fd:0,size:36,...extra});
 add("arenaFloor",12.5,11,{ground:true});
 for(let x of [4.5,8.5,16.5,20.5]){add("torch",x,4,{grand:true});add("torch",x,17.9,{grand:true})}
 for(let y of [7,13])for(let x of [3.5,21.5])add("torch",x,y,{grand:true});
 for(let x of [6.5,12.5,18.5])add("vhPanel",x,3.05,{w:72,h:30});
 add("arenaExit",12.5,18.6);
 let level=Math.max(player.level+2,Math.min(player.level+5,player.maxFloor||1)),foe=makeEnemy(ENEMIES[a.type],{x:12.5*32,y:7.5*32},level,"arena-challenger");
 foe.arenaIndex=index;foe.hp=foe.max=Math.round(foe.max*1.22);foe.damage*=1.16;foe.armor=Math.round(foe.armor*1.12);foe.element=a.school;foe.enemyRarity=0;foe.dir=2;
 return {W,H,map,floorStyle,vhTheme,props,rooms,architecture:[],enemies:[foe],loot:[],seen:new Set(Array.from(map.keys()).filter(i=>map[i])),start:{x:12.5*32,y:15*32},floor:player.floor,biome:0,seed:cycle+784311,arena:true,arenaCycle:cycle,secretKind:"arena",hearthArt:true,home:false,bossDead:false}
}
function enterArena(p){
 if(current!=="home"||!arenaAccess()||!save.home.arena.openedAt||arenaWon()||player.arenaSpoils.length>297||p?.type!=="arenaDoor"||!scene.props.includes(p)||dist(p,player)>60)return false;
 let cycle=arenaCycle(),s=buildArena(arenaOpponent(Date.now(),cycle),cycle);current="dungeon";transitionTo(s);notify("Tyr’s challenge · "+ARENA_ROSTER[s.enemies[0].arenaIndex].name,4);persist();return true
}
function leaveArena(message="Returned to the Hearth"){if(!scene?.arena)return false;current="home";transitionTo(buildHome(),arenaReturnPoint());notify(message,3);persist();return true}
function arenaDefeat(){damageGear();player.stats.deaths++;player.gold=Math.floor(player.gold*.94);player.hp=Math.round(stat().hp*.36);player.energy=Math.round(stat().maxEnergy*.5);player.mana=Math.round(stat().mana*.5);leaveArena("Defeated — the challenger awaits another attempt");mandatory=true;openPanel("death",'<h2>Defeated in the Iron Ring</h2><p>Lost 6% of carried currency and 10% equipped gear condition. Your dungeon expedition is untouched. Rest and try again before the next challenger arrives.</p><button id="revive" class="primary">Rise again</button>');$("revive").onclick=()=>{mandatory=false;player.pending.length?showTalent():closePanel()}}
function arenaVictory(e){
 if(e.dead||!scene.arena)return;e.dead=true;e.hp=0;scene.arenaWon=true;hazards=[];shots=[];let a=save.home.arena,cycle=scene.arenaCycle;burst(e.x,e.y-9,"#e7b770",24);
 if(a.lastWonCycle>=cycle){notify("Challenger defeated · reward already claimed",4);return}
 a.lastWonCycle=cycle;a.wins++;legacyOf(player).arenaWins++;let talentOrb=rootGrantOrb('arena'),find=stat().find,level=player.level,slots=SLOTS.filter(s=>s!=="Off-hand"||["berserker","rogue","templar","cleric"].includes(cl.id));
 for(let i=0;i<3;i++){let rarity=rollGearRarity(find,1.2);if(i===0)rarity=Math.max(4,rarity);let item=makeItem(level,rarity,pick(slots));item.source="Tyr’s Iron Ring · "+ARENA_ROSTER[e.arenaIndex].name;if(player.bag.length<PACK_SIZE)player.bag.push(item);else player.arenaSpoils.push(item);player.stats.finds++}
 gainGold(Math.round((e.level+4)*130));save.home.materials+=3;addMat(REGIONS[regionIndex(player.floor)].mat,2,2);player.guild.rep+=150;xp(Math.round(requiredXP(level)*.5));persist();notify("IRON RING VICTORY! Epic+ gear and rewards secured."+(talentOrb?"\nTALENT ORB FOUND!":""),5)
}
function planArenaAttack(e,d,forceSpecial=false){
 if(!scene.arena||e.arenaIndex==null)return false;
 e.arenaTurns=(e.arenaTurns||0)+1;if(!forceSpecial&&e.arenaTurns%2===1)return false;
 let a=ARENA_ROSTER[e.arenaIndex],wind=1.25,x=player.x,y=player.y,angle=Math.atan2(y-e.y,x-e.x),school=a.school,damage=e.damage*(e.hp<e.max*.3?1.92:1.72),col=ELEMENT_COLORS[school]||"#e4a66f",n=hazards.length;
 e.wind=wind;e.intent={kind:"arena",label:a.move,time:wind,x,y,aim:{x:Math.cos(angle),y:Math.sin(angle)},range:75};e.cd=wind+2.15;
 if(a.attack==="slam"||a.attack==="melee"){enemyHazard(e.x,e.y,69,wind,.30,damage,col,"blast",school,e.level);enemyHazard(x,y,32,wind+.46,.25,damage*.82,col,"blast",school,e.level)}
 else if(a.attack==="charge"){enemyHazard(x,y,42,wind,.3,damage,col,"blast",school,e.level);enemyHazard(x+Math.cos(angle)*62,y+Math.sin(angle)*62,37,wind+.35,.27,damage*.8,col,"blast",school,e.level)}
 else{enemyHazard(x,y,43,wind,.3,damage,col,"blast",school,e.level);for(let sign of [-1,1])enemyHazard(x+Math.cos(angle+sign*Math.PI/2)*62,y+Math.sin(angle+sign*Math.PI/2)*62,28,wind+.40,.25,damage*.76,col,"blast",school,e.level)}
 for(let h of hazards.slice(n))h.caster=e.id;return true
}
function drawArenaFoe(c,e,scale){let a=ARENA_ROSTER[e.arenaIndex];if(!a?.hero)return false;dwarf(c,e.x,e.y,CLASSES.find(q=>q.id===a.hero),e.dir,e.phase,e.wind>0?.14:0,true,1.12);return true}
function drawArenaFloor(c,p){
 let x=p.x,y=p.y,r=190;c.save();c.translate(x,y);const ring=(radius,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();for(let i=0;i<8;i++){let a=Math.PI/8+i*Math.PI/4,xx=Math.round(Math.cos(a)*radius),yy=Math.round(Math.sin(a)*radius);i?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath();c.stroke()};
 ring(r,"#292d31",10);ring(r-5,"#93734c",2);ring(r-14,"#c5a06c",2);
 for(let i=0;i<8;i++){let a=Math.PI/8+i*Math.PI/4,xx=Math.cos(a)*(r-23),yy=Math.sin(a)*(r-23);c.save();c.translate(xx,yy);c.rotate(a+Math.PI/2);vhCarve(c,-15,-4,30,8,"#a27c4c");c.restore()}
 ring(34,"#806a4b",2);vhLine(c,[[0,20],[0,-20],[-12,-8],[0,-20],[12,-8]],"#ba925e",3);c.restore()
}
function drawArenaProp(c,p){if(p.type!=="arenaDoor"&&p.type!=="arenaExit")return false;let x=p.x,y=p.y;stoneArch(c,x,y,54,59,"#897a65","#161e24",false,0);for(let j=-20;j<=20;j+=8){rect(c,x+j,y-46,6,43,"#4f3d31");rect(c,x+j,y-46,1,43,"#9b7850")}rect(c,x-24,y-19,48,4,"#8d724d");rect(c,x-24,y-38,48,3,"#8d724d");vhLine(c,[[x,y-9],[x,y-32],[x-8,y-24],[x,y-32],[x+8,y-24]],"#efc47f",2);return true}
