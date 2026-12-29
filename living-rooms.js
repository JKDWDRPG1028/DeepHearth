"use strict";
// Living passages. The encounter is seeded independently of rare floor events.
// The old wonder gate remains the transport format so all previous saves work.
const LIVING_ROOMS=[
 {id:"inn",name:"The Inn Between Worlds",base:"feast",variants:["A friendly gathering","A quarrel at the bar","The silent guests","A wandering dicekeeper","A visitor in disguise"],color:"#e2b676"},
 {id:"machine",name:"The Forgotten Machine",base:"forge",variants:["The bronze engine","The shifting galleries","The iron lockworks"],color:"#d6aa76"},
 {id:"mirror",name:"The Mirror Realm",base:"stars",variants:["The reflection of steel","The reflection of frost","The reflection of shadow"],color:"#8ec4e3"},
 {id:"wander",name:"The Strangers' Refuge",base:"dice",variants:["A stranded miner","A boastful rival","An eccentric hermit","A suspicious traveler","A wandering merchant"],color:"#b8c7a0"},
 {id:"wild",name:"Beyond the Stone",base:"fungal",variants:["The moonlit grove","The frozen hollow","The starwater grotto"],color:"#9ad6bc"},
 {id:"brawl",name:"The Copper Fist Club",base:"runes",variants:["A miner challenges you","A veteran challenges you","The house champion"],color:"#c6966c"},
 {id:"haunt",name:"The House of Whispers",base:"crypt",variants:["The moving furniture","An invisible guest","The extinguished lamps"],color:"#afa1c8"},
 {id:"god",name:"The Road of the Unseen",base:"shrine",variants:["Bragi's question","Forseti's judgment","Rán's riddle","Eir's test"],color:"#c8d9dc"}
];
const LIVING_BY_ID=Object.fromEntries(LIVING_ROOMS.map(r=>[r.id,r]));
GUILD_PROP_TYPES.push("livingActor","livingControl","livingExit","livingScenery");
function livingGate(){return scene?.living&&secretParent?.props.find(p=>p.id===scene.gateId&&p.living)}
function livingDef(g=livingGate()){return g&&LIVING_BY_ID[g.living]}
function livingState(g){return g.livingState??={choice:null,flags:{},levers:[0,0,0],round:0,dice:null,duel:null,result:null,stamina:100}}
function livingVariant(g){return livingDef(g).variants[g.livingVariant]}
function livingName(g){return g.living==="wild"?livingVariant(g):livingDef(g).name}
function livingAssign(g,index){let d=LIVING_ROOMS[index];g.living=d.id;g.wonder=d.base;g.livingVariant=Math.floor(wonderRand(g.wonderSeed,29)()*d.variants.length);return g}
function livingPoint(x,y){return {x:x*32+16,y:y*32+16}}
function livingWalls(s){let m=s.map.slice();for(let y=1;y<s.H-1;y++)for(let x=1;x<s.W-1;x++)if(!m[y*s.W+x]&&[-1,0,1].some(dy=>[-1,0,1].some(dx=>[1,3].includes(m[(y+dy)*s.W+x+dx]))))s.map[y*s.W+x]=2}
function livingMachineMap(s,g){
 let st=livingState(g),goal=livingCode(g),open=st.levers.every((v,i)=>v===goal[i]);
 // Three independently moving gates. The south corridor and exit never move.
 for(let x of [8,16])for(let y=6;y<=13;y++)s.map[y*s.W+x]=2;
 for(let i=0;i<2;i++){let x=i===0?8:16,y=7+st.levers[i]*2;s.map[y*s.W+x]=1;s.map[(y+1)*s.W+x]=1}
 for(let x=4;x<=24;x++)s.map[6*s.W+x]=2;
 // The last lever operates the northern lift grating.
 for(let x=10;x<=14;x++)s.map[10*s.W+x]=2;let ix=10+st.levers[2]*2;s.map[10*s.W+ix]=1;
 if(open)for(let x=12;x<=16;x++)s.map[6*s.W+x]=1;
 s.machineOpen=open;s.machineCode=goal;
}
function livingCode(g){let r=wonderRand(g.wonderSeed,81);return [0,1,2].map(()=>Math.floor(r()*3))}
function buildLivingScene(parent,g){
 let d=livingDef(g),st=livingState(g),id=g.living,v=g.livingVariant,W=29,H=27,map=new Uint8Array(W*H),props=[],rooms=[];
 let s={W,H,map,props,rooms,enemies:[],loot:[],seen:new Set(g.side?.seen||[]),biome:WONDER_BY_ID[g.wonder].biome,start:livingPoint(14,22),floor:parent.floor,seed:g.wonderSeed,home:false,bossDead:false,secretKind:"wonder",gateId:g.id,wonder:g.wonder,living:id,livingTitle:livingName(g),layoutVersion:1,architecture:[]};
 let carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*W+i]=1},room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)};
 let add=(type,id,x,y,extra={})=>props.push({type,id,...livingPoint(x,y),...extra});
 let fx=(id,x,y,art,variant=0)=>add("livingScenery",id,x,y,{art,variant});
 let control=(id,x,y,art,label)=>add("livingControl",id,x,y,{art,label});
 let actor=(id,x,y,name,classId,label="Speak to "+name)=>add("livingActor",id,x,y,{name,classId,label,originX:livingPoint(x,y).x,originY:livingPoint(x,y).y,phase:0,dir:2});
 if(id==="wild"){room(s.livingTitle,3,4,23,17);carve(6,2,17,4);if(v===2){for(let y=7;y<=16;y++)for(let x of [6,7,8,9,19,20,21,22])map[y*W+x]=3;for(let x=6;x<=22;x++)map[12*W+x]=1}}
 else if(id==="machine"){room(s.livingTitle,4,3,21,17);carve(10,2,9,4)}
 else if(id==="mirror"||id==="brawl"){room(s.livingTitle,5,4,19,17);carve(9,2,11,4)}
 else if(id==="god"){room(s.livingTitle,6,4,17,17);carve(10,2,9,3)}
 else{room(s.livingTitle,4,4,21,17);carve(8,2,13,4)}
 room("Exit passage",12,20,5,5);livingWalls(s);
 add("livingExit","living-return",14,24,{label:"Return to dungeon"});add("torch","entry-torch-1",12,22);add("torch","entry-torch-2",16,22);
 for(let [x,y] of [[7,6],[21,6],[7,18],[21,18],[11,5],[17,5]])if(map[y*W+x]===1)add("torch","lamp-"+x+"-"+y,x,y);
 if(id==="inn"){
  fx("fire",14,3,"fireplace");fx("counter-left",10,4,"counter",1);fx("counter-right",18,4,"counter",2);for(let x of [10,18])for(let y of [8,15]){fx("table"+x+"-"+y,x,y,"table",y%4);fx("chair"+x+"-"+y,x-1,y+1,"chair",1);fx("chair2"+x+"-"+y,x+1,y+1,"chair",2)}
  for(let x of [6,9,19,22])fx("barrel"+x,x,5,"barrel",x%4);
  actor("keeper",14,7,"Haldra","cleric");actor("patron1",11,12,v===1?"Grumbling Bruni":"Bruni","berserker");actor("patron2",17,12,v===1?"Hot-headed Skadi":"Skadi","knight");actor("visitor",14,17,v===3?"The dicekeeper":v===2?"Silent traveler":"The hooded guest","rogue");
  control("dice",11,16,"dice","Play dice");control("seat",17,16,"chair","Sit and listen");
 }else if(id==="machine"){
  fx("engine",14,4,"machine");for(let x of [6,10,18,22])for(let y of [5,10,16])fx("part"+x+"-"+y,x,y,x%4===2?"gearwheel":"cart",y%3);
  for(let i=0;i<3;i++)control("lever"+i,11+i*3,15,"signal","Turn lever "+(i+1));control("diagram",14,18,"tablet","Inspect mechanical diagram");control("alcove",14,3,"orrery","Inspect the mechanism's heart");livingMachineMap(s,g);
 }else if(id==="mirror"){
  control("mirror",14,5,"mirror","Touch your reflection");fx("mirrorbase",14,3,"altar");
  for(let x of [8,11,17,20])for(let y of [6,10,17])fx("glass"+x+"-"+y,x,y,"crystal",(x+y)%4);
  control("mirror-note",14,17,"runestone","Read the mirror's warning");
 }else if(id==="wander"){
  fx("fire",14,5,"fireplace");for(let x of [10,18])for(let y of [5,10,16])fx("supply"+x+"-"+y,x,y,y===10?"table":"barrel",x%3);
  const names=["Torvald","Yrsa","Old Fen","The stranger","Maren"];actor("stranger",14,10,names[v],["knight","archer","sorcerer","rogue","cleric"][v]);
  control("camp",14,15,"cup","Examine the camp");actor("traveler",18,13,"Passing delver","templar");
 }else if(id==="wild"){
  s.biome=v===1?2:v===2?4:1;
  for(let x of [5,7,10,18,21,23])for(let y of [5,9,15,19])if(map[y*W+x]===1)fx("nature"+x+"-"+y,x,y,v===0?"tree":v===1?"ice":"crystal",(x+y)%4);
  for(let [x,y] of [[10,7],[18,7],[10,17],[18,17]])if(map[y*W+x]===1)fx("glow"+x+"-"+y,x,y,v===0?"mushroom":v===1?"ice":"crystal",(x+y)%4);
  control("wonder",14,7,v===0?"moonwell":v===1?"ice":"moonwell",v===0?"Enter the ring of moonlight":v===1?"Listen to the ice":"Touch the starwater");control("view",14,14,"starmap","Watch the landscape");
 }else if(id==="brawl"){
  actor("referee",14,6,"Kara","templar");actor("challenger",14,9,["Bjarne","Gunnar","Ragna"][v],"berserker","Challenge the fighter");
  for(let x of [9,19])for(let y of [8,12,16])actor("spectator"+x+"-"+y,x,y,"Spectator",["rogue","archer","knight"][y%3],"Talk to spectator");
  for(let x of [8,20]){fx("keg"+x,x,5,"barrel");fx("bench"+x,x,18,"chair")}
 }else if(id==="haunt"){
  fx("fire",14,4,"fireplace");for(let x of [10,18]){fx("table"+x,x,9,"table");fx("shelf"+x,x,5,"shelf");fx("lantern"+x,x,15,"lantern",x%4);fx("moving-chair"+x,x,12,"chair")}
  actor("spirit",14,8,"The presence","sorcerer","Address the presence");control("candle",14,13,"lantern","Light the candle");control("footprints",14,18,"tablet","Follow the cold footprints");control("door",18,8,"mirror","Examine the dark glass");
 }else if(id==="god"){
  const names=["Bragi","Forseti","Rán","Eir"];actor("deity",14,6,names[v],"sorcerer","Speak to "+names[v]);
  for(let x of [9,11,17,19])for(let y of [6,14,18])fx("shrine"+x+"-"+y,x,y,y===14?"lantern":y===6?"statue":"crystal",(x+y)%4);
  control("offering",14,11,"altar","Approach the offering stone");control("sign",14,16,"runestone","Read the runes");
 }
 if(st.duel&&g.side?.enemies?.length){s.enemies=g.side.enemies.map(e=>({...e,aggro:false,wind:0,intent:null,charge:null}));if(!s.enemies.some(e=>!e.dead))st.duel=null}
 // A saved, completed encounter may be revisited and every exit stays usable.
 return s;
}
function livingSolid(x,y,r){return !!scene?.living&&scene.props.some(p=>p.type==="livingScenery"&&["table","shelf","barrel","fireplace","cart","counter","gearwheel","machine","tree","altar","statue","moonwell"].includes(p.art)&&Math.abs(x-p.x)<(p.art==="table"?24:p.art==="machine"?36:15)+r*.65&&Math.abs(y-p.y+5)<(p.art==="machine"?16:10)+r*.65)}
function livingPrompt(p){if(p.type==="guildGate"&&p.living)return p.livingVisited?"Return to "+livingName(p):"Explore the old passage";if(p.type==="livingExit")return "Return to dungeon";if(p.type==="livingActor"||p.type==="livingControl")return p.label||"Interact";return ""}
function livingVisit(g){if(!g.living)return;g.livingVisited=true;livingState(g)}
function livingInteract(p){
 if(p.type==="livingExit"){exitGuildGate();return true}
 if(!["livingControl","livingActor"].includes(p.type)||!scene?.living)return false;
 let g=livingGate(),st=livingState(g);if(st.duel){notify("Finish or leave the challenge first");return true}
 if(g.living==="machine"&&p.id.startsWith("lever")){
  let i=+p.id.slice(5);st.levers[i]=(st.levers[i]+1)%3;livingMachineMap(scene,g);pathfield=null;burst(p.x,p.y-12,"#e5c078",12);notify(scene.machineOpen?"The lockworks align — the northern gallery is open!":"Lever "+(i+1)+" · position "+(st.levers[i]+1));persist();return true
 }
 livingPanel(g,p.id);return true
}
function livingChoose(g,key,value,source=''){
 if(g!==livingGate())return false;let st=livingState(g);st.choice=value;st.flags[key]=true;
 if(key==="escort")st.flags.escort=true;if(key==="joke")st.flags.peace=true;
 if(key==="dice"){let r=wonderRand(g.wonderSeed,500+st.round++);st.dice={you:Array.from({length:3},()=>1+Math.floor(r()*6)),other:Array.from({length:3},()=>1+Math.floor(r()*6))};if(st.dice.you.reduce((a,b)=>a+b,0)>st.dice.other.reduce((a,b)=>a+b,0))st.flags.earnedDice=true;}
 if(g.living==='wander'&&source==='stranger'&&['talk','reveal'].includes(key)&&g.livingVariant>=2)st.flags.earnedStranger=true;
 if(g.living==='haunt'&&key==='haunt'){let f={candle:'hauntCandle',footprints:'hauntTrail',door:'hauntGlass',spirit:'hauntSpirit'}[source];if(f)st.flags[f]=true}
 if(g.living==='god'&&key==='blessing'&&(g.livingVariant!==2||value===LIVING_DEITIES[2].answers[0]))st.flags.earnedBlessing=true;
 if(key==="blessing"){st.flags.blessing=true;burst(player.x,player.y-14,LIVING_BY_ID[g.living].color,30)}
 if(key==="haunt")burst(player.x,player.y-14,"#b8a8dc",18);
 awardPassageReward(g);persist();return true
}
const LIVING_DEITIES=[
 {ask:"Which is worth more: a flawless hymn or a song that comforts a stranger?",options:["A flawless hymn","A song that comforts","Neither, until it is shared"],answers:["Bragi hums a single perfect note.","Bragi laughs, and the air fills with golden motes.","Bragi nods; a second, unseen voice joins him."]},
 {ask:"Two miners claim the same seam. One found it first; the other has fed the camp all winter. Who receives it?",options:["The finder","The provider","Let them share it"],answers:["Forseti weighs the claim in silence.","Forseti considers the debt of gratitude.","Forseti strikes the stone gently: an accord."]},
 {ask:"I am born on the water, travel without feet, and vanish when I rest. What am I?",options:["A wave","A ship","A fish"],answers:["The pool rises into a ring of silver light.","Rán smiles at the wooden answer.","Rán shakes her head. The water settles."]},
 {ask:"A wounded enemy asks for water. You have enough for one more journey. What do you do?",options:["Share the water","Keep it","Find another spring"],answers:["Eir touches the air; soft green sparks rise.","Eir studies you without judgment.","Eir gestures toward a distant blue light."]}
];
function livingContent(g,id){
 let st=livingState(g),v=g.livingVariant,def=livingDef(g),text="",actions=[];
 let a=(key,label,value)=>actions.push({key,label,value});
 if(g.living==="inn"){
  if(id==="dice"||id==="visitor"&&v===3){text=v===3?"Three dice against the house. No stakes; your first win earns the chamber reward.":"Three dice against the house. No stakes.";if(st.dice){let sum=q=>q.reduce((x,y)=>x+y,0),y=sum(st.dice.you),o=sum(st.dice.other);text+=" You rolled "+st.dice.you.join(" + ")+" = "+y+". The keeper rolled "+st.dice.other.join(" + ")+" = "+o+". "+(y>o?"You win!":y===o?"A draw.":"The keeper wins.")}a("dice","Roll the dice","rolled");}
  else if(id==="seat"){text=st.flags.listen?"The fire crackles. The guests settle back into their own conversations.":"A chair waits beside the fire. The room smells of oak and spiced mead.";a("listen","Sit for a moment","A quiet moment by the fire.")}
  else if(v===1&&!st.flags.peace){text="Bruni slams a drinking horn down. Skadi accuses him of cheating. The other patrons are backing away.";a("peace","Separate them","The two grumble, then return to their tables.");a("joke","Tell them a joke","For a moment everyone laughs, and the argument dissolves.")}
  else if(v===2&&!st.flags.reveal){text="Nobody touches their drinks. Haldra's eyes reflect the candlelight, but her feet cast no shadow.";a("reveal","Ask why nobody drinks","The guests fade into pale spirits. The inn has not had a living guest in centuries.")}
  else if(v===4&&!st.flags.reveal){text="The hooded guest offers to tell you a secret, provided you answer one question: what do you carry that has no weight?";a("reveal","My memories","The stranger smiles. Their cloak turns to mist.");a("reveal","My name","The stranger bows and disappears into the shadows.")}
  else{text=st.choice||["Haldra welcomes you. The patrons talk about mining, storms and the road home.","The quarrel has passed.","The ghostly guests sit quietly.","The house dicekeeper invites you to play.","The traveler keeps their own counsel."][v];a("listen","Stay and listen","You share a few stories with the guests.")}
 }else if(g.living==="machine"){
  let code=livingCode(g).map(n=>n+1);text=id==="alcove"?(scene.machineOpen?"The hidden gallery hums. Cogs turn, and a brilliantly lit flywheel spins without a source of power.":"The heart is quiet. Three gates must align."):"The diagram shows three numbered lever positions: "+code.join(" → ")+". Each lever cycles through three positions and changes a physical doorway. The exit is always open.";
  if(id==="alcove"&&scene.machineOpen)a("machine","Start the flywheel","The ancient mechanism comes to life.")
 }else if(g.living==="mirror"){
  text=id==="mirror-note"?"The mirror reveals a challenger shaped by your class and present equipment. Your first victory earns a small chamber reward. Defeat carries no death penalty. Leave whenever you wish.":"Your reflection does not move when you do. It is waiting for a challenge. It fights in your class's style with strength based on your current build.";
  if(st.result)text+=" Last duel: "+st.result+".";
  a("duel","Enter the reflection duel","mirror");
 }else if(g.living==="wander"){
  if(id==="camp"||id==="traveler"){text="A small traveling camp. The supplies belong to the strangers; nothing here is lootable.";a("talk","Share a conversation","The traveler wishes you a safe journey.")}
  else if(v===0){text=st.flags.escorted?"Torvald thanks you. He has found the way out.":st.flags.escort?"Torvald follows you. Lead him toward the exit.":"Torvald has lost his bearings. He asks you to guide him to the passage.";if(!st.flags.escorted)a("escort","I'll guide you out","Torvald follows your footsteps.")}
  else if(v===1){text="Yrsa boasts that she has fought every beast in the depths. She challenges you to a friendly test of fists.";a("duel","Accept the spar","brawl");a("talk","Hear her story","She recounts a wildly exaggerated battle with a giant rat.")}
  else if(v===2){text="Old Fen is convinced the dungeon is a sleeping giant. He invites you to knock three times on a wall.";a("talk","Knock three times","A distant echo answers, then another. Fen looks delighted.")}
  else if(v===3){text="The stranger offers you an invisible jewel in exchange for your name. Nothing seems quite right.";a("talk","Politely decline","The stranger sighs and throws a wink.");a("reveal","Give a false name","The stranger's face dissolves into smoke. They vanish.")}
  else{text="Maren's wares are ordinary travel supplies. She is on her way home and is not your regular vendor.";a("talk","Ask about the roads","Maren describes a road that runs beneath the sea.")}
 }else if(g.living==="wild"){
  text=st.choice||["The trees glow beneath an impossible moon. Tiny lights drift between the branches.","Cold light passes through ancient ice. The walls sing softly as you approach.","Stars reflect in the black water although there is no sky."][v];
  if(id==='view')a('look','Watch quietly','The strange light ripples over the landscape.');else a("blessing",["Stand beneath the moon","Touch the ice","Disturb the starwater"][v],["A ring of fireflies drifts around you.","Pale frost motes gather around you.","Silver ripples travel across the water."][v])
 }else if(g.living==="brawl"){
  text=st.result?"Last result: "+st.result+". Challenge again whenever you wish.":"A friendly fight, with fixed stamina and punch damage. Gear, weapons, magic and companion attacks do not count. Dodge and strike at close range. No wagers or death penalty. Your first victory earns the chamber reward.";
  a("duel","Enter the ring","brawl")
 }else if(g.living==="haunt"){
  text=st.choice||["A chair scrapes against the floor although the room is empty.","You hear footsteps from just beyond the lantern light.","Every time you approach a lantern, it goes dark."][v];
  if(id==="candle")a("haunt","Light the candle","The room shivers. The presence takes shape beside the glass.");
  else if(id==="footprints")a("haunt","Follow the footprints","The footprints circle behind you and stop beside the candle.");
  else if(id==="door")a("haunt","Look into the glass","A pale dwarf stands behind your reflection, then fades.");
  else a("haunt","Ask the presence to leave","The furniture stops moving. The lanterns burn steadily.")
 }else if(g.living==="god"){
  let q=LIVING_DEITIES[v];text=st.flags.blessing?st.choice+(v===2&&!g.passageRewardClaimed?" "+q.ask:""):q.ask;
  for(let i=0;i<q.options.length;i++)a("blessing",q.options[i],q.answers[i])
 }
 return {text,actions}
}
function livingPanel(g=livingGate(),id=""){
 if(!g||g!==livingGate())return;awardPassageReward(g);let p=scene.props.find(q=>q.id===id),data=livingContent(g,id);
 let html=header(esc(p?.name||livingName(g)))+"<p class='living-dialogue'>"+esc(data.text)+"</p>"+passageRewardBanner(g)+data.actions.map((a,i)=>'<button class="living-choice" data-living-choice="'+i+'">'+esc(a.label)+'</button>').join("")+'<div class="foot"><button id="livingContinue">Continue exploring</button><button id="livingLeave">Return to dungeon</button></div>';
 openPanel("living",html);closeButton();$("livingContinue").onclick=closePanel;$("livingLeave").onclick=()=>{closePanel();exitGuildGate()};
 document.querySelectorAll("[data-living-choice]").forEach(b=>b.onclick=()=>{let a=data.actions[+b.dataset.livingChoice];if(!a||g!==livingGate())return;if(a.key==="duel"){closePanel();livingStartDuel(g,a.value);return}livingChoose(g,a.key,a.value,id);if(a.key==="joke")livingState(g).flags.peace=true;livingPanel(g,id)})
}
function livingTick(dt){
 if(!scene?.living)return;let g=livingGate();if(!g)return;let st=livingState(g),id=g.living;
 for(let p of scene.props.filter(p=>p.type==="livingActor")){
  if(p.id==="spirit"){p.hidden=!st.flags.haunt&&Math.sin(clock*.75)<.2;continue}
  if(p.id==="visitor"&&id==="inn"&&g.livingVariant===4&&st.flags.reveal||p.id==="stranger"&&id==="wander"&&g.livingVariant===3&&st.flags.reveal){p.hidden=true;continue}
  if(p.id==="challenger"&&st.duel){p.hidden=true;continue}p.hidden=false;
  let follow=id==="wander"&&p.id==="stranger"&&st.flags.escort&&!st.flags.escorted;
  if(follow&&dist(player,scene.props.find(q=>q.type==="livingExit"))<58&&dist(player,p)<80){st.flags.escorted=true;st.flags.escort=false;st.choice="Torvald thanks you. He has found the way out.";notify("Torvald found the passage");awardPassageReward(g);persist()}
  let quarrel=id==="inn"&&g.livingVariant===1&&!st.flags.peace&&p.id.startsWith("patron"),angle=clock*(quarrel?2:.55)+(p.originX%37),tx=follow?player.x-18:p.originX+Math.cos(angle)*(quarrel?28:12),ty=follow?player.y+14:p.originY+Math.sin(angle)*(quarrel?18:8),dx=tx-p.x,dy=ty-p.y,n=Math.hypot(dx,dy),speed=follow?100:quarrel?42:15;
  if(n>(follow?24:2)){let step=Math.min(n,speed*dt);move(p,dx/n*step,dy/n*step,4);faceMotion(p,dx,dy);p.phase=(p.phase||0)+dt*5}else p.phase=0;
 }
 if(id==="haunt"){for(let p of scene.props.filter(q=>q.type==="torch"&&!q.id.startsWith("entry")))p.used=g.livingVariant===2&&!st.flags.haunt&&dist(p,player)<105;}
 if(id==="haunt"&&!st.flags.haunt){for(let p of scene.props.filter(p=>p.id.startsWith("moving-chair"))){p.x=p.id.endsWith("10")?livingPoint(10,12).x+Math.round(Math.sin(clock*.9)*22):livingPoint(18,12).x-Math.round(Math.sin(clock*.9)*22)}}
 if((id==="wild"||id==="god")&&st.flags.blessing&&Math.floor(clock*3)!==Math.floor((clock-dt)*3))burst(player.x+Math.cos(clock)*18,player.y-14+Math.sin(clock)*10,LIVING_BY_ID[id].color,2);
 if(id==="haunt"&&!st.flags.haunt&&Math.floor(clock*.6)!==Math.floor((clock-dt)*.6))burst(player.x-22,player.y+17,"#b7b4c4",4);
}
function livingDuel(){return scene?.living&&livingGate()?.livingState?.duel}
function livingBrawl(){return livingDuel()?.kind==="brawl"}
function livingStartDuel(g,kind){
 if(g!==livingGate()||livingDuel()||!["mirror","brawl"].includes(kind))return false;
 let st=livingState(g),stats=stat(),level=player.level;
 st.duel={kind,hp:Math.max(1,player.hp),energy:player.energy,mana:player.mana||0,dash:[...(player.dashQueue||[])],cooldowns:[...cd],trialReady:{...(player.trialReady||{})},petTimers:{...(player.petTimers||{})},trialCursor:player.trialCursor||0,started:Date.now()};
 st.stamina=100;st.result=null;player.hp=stats.hp;player.energy=stats.maxEnergy;player.mana=stats.mana;
 cd=[0,0,0,0];player.dashQueue=[];player.trialReady={};attackCD=0;resetCombat();buff={};hazards=[];shots=[];
 const pos=livingPoint(14,9),e=makeEnemy(ENEMIES[0],pos,level,"living-duelist");e.livingFoe=kind;e.livingClass=cl.id;e.livingTurns=0;
 if(kind==="mirror"){e.max=e.hp=Math.max(70,Math.round(stats.hp*1.16),Math.round(stats.damage*7.5));e.damage=Math.max(9,Math.round(stats.hp*.14+stats.damage*.12));e.armor=Math.round(stats.armor*.75);e.magicResist=Math.round((stats.resist||0)*.65);if(cl.id==="sorcerer"||cl.id==="cleric")e.element="arcane"}
 else{e.max=e.hp=100;e.damage=12+g.livingVariant*1.5;e.armor=0;e.magicResist=0;}
 e.dir=2;e.cd=.8;scene.enemies=[e];player.x=livingPoint(14,15).x;player.y=livingPoint(14,15).y;if(pet){pet.x=player.x-18;pet.y=player.y+10}
 notify(kind==="mirror"?"Your reflection awakens":"Fists only — attack and dash",4);persist();return true
}
function livingRestoreDuel(g){
 let st=livingState(g),d=st.duel;if(!d)return;let elapsed=Math.max(0,(Date.now()-d.started)/1000);
 player.hp=d.hp;player.energy=d.energy;player.mana=d.mana;player.dashQueue=d.dash.filter(t=>t>Date.now());cd=d.cooldowns.map(n=>Math.max(0,n-elapsed));player.trialReady=d.trialReady;player.petTimers=d.petTimers;player.trialCursor=d.trialCursor||0;player.statuses={};st.duel=null;clampResources();buff={};hazards=[];shots=[];resetCombat();lastHit=0;
}
function livingFinishDuel(won){
 let g=livingGate();if(!g||!livingDuel())return false;let st=livingState(g);st.result=won?"Victory":"Defeat";if(won)st.flags.earnedVictory=true;for(let e of scene.enemies){e.dead=true;e.hp=0}scene.enemies=[];livingRestoreDuel(g);notify(won?"Challenge won":"Challenge ended — no death penalty",4);if(won)awardPassageReward(g);persist();return true;
}
function livingBeforeExit(){let g=livingGate();if(g&&livingDuel()){livingState(g).result="Retreated";scene.enemies=[];livingRestoreDuel(g)}}
function livingKill(e){if(!scene?.living||!e.livingFoe)return false;livingFinishDuel(true);return true}
function livingBrawlDamage(n){if(!livingBrawl())return null;if(invul>0)return 0;let g=livingGate(),s=livingState(g),v=Math.min(22,Math.max(9,Math.round(n)));s.stamina=Math.max(0,s.stamina-v);lastHit=clock;hurtFlash=.22;burst(player.x,player.y-12,"#d08b6d",5);addFloat(player.x,player.y-28,"−"+v+" stamina","#e89f7d");if(s.stamina===0)livingFinishDuel(false);return v}
function livingPunch(){
 if(!livingBrawl())return false;if(paused||attackCD>0||dash||cast)return true;
 attackCD=.53;attackFlash=.23;let e=nearestEnemy(46);if(e){face(player,e.x-player.x,e.y-player.y);damageEnemy(e,14,"#deba83");burst(e.x,e.y-12,"#d8b18c",6)}else notify("Move closer to punch",.7);return true
}
function livingEnemyDef(e){if(!e.livingFoe)return null;let c=CLASSES.find(q=>q.id===e.livingClass)||CLASSES[0],ranged=e.livingFoe==="mirror"&&["archer","sorcerer"].includes(c.id);return {...ENEMIES[e.type],name:e.livingFoe==="mirror"?"Your reflection":"Ring challenger",shape:"dwarf",attack:ranged?"ranged":"melee",speed:e.livingFoe==="brawl"?1:1.06,tier:1}}
function livingFoeAttack(e,d,forceSpecial=false){
 if(!e.livingFoe)return false;
 if(e.livingFoe==="brawl")return false;e.livingTurns=(e.livingTurns||0)+1;if(!forceSpecial&&e.livingTurns%3!==0)return false;
 let x=player.x,y=player.y,n=Math.hypot(x-e.x,y-e.y)||1,aim={x:(x-e.x)/n,y:(y-e.y)/n},wind=.95,col=e.element==="arcane"?"#97baf2":"#d3a8a1";
 e.intent={kind:"arena",time:wind,x,y,aim,range:55};e.wind=wind;e.cd=wind+1.3;
 if(["archer","sorcerer"].includes(e.livingClass))enemyHazard(x,y,43,wind,.25,e.damage*1.05,col,"blast",e.element||"physical",e.level);
 else enemyHazard(e.x,e.y,60,wind,.25,e.damage*1.15,col,"blast",e.element||"physical",e.level);
 hazards[hazards.length-1].caster=e.id;return true
}
function drawLivingFoe(c,e){if(!e.livingFoe)return false;c.save();if(e.livingFoe==="mirror"){c.globalAlpha=.74;heroDwarf(c,e.x,e.y,CLASSES.find(q=>q.id===e.livingClass)||cl,e.dir,e.phase,e.wind>0?.13:0,save.settings.cloak);glow(c,e.x,e.y-15,27,"#83b9da25")}else{drawLivingBrawler(c,e,CLASSES.find(q=>q.id==="berserker"),e.phase,e.wind>0?.15:0)}c.restore();return true}
function drawLivingProp(c,p){
 if(p.type==="guildGate"&&p.living)return drawWonderProp(c,p);
 if(!["livingActor","livingControl","livingScenery","livingExit"].includes(p.type))return false;
 let x=p.x,y=p.y,g=livingGate(),st=g&&livingState(g),v=p.variant||0;
 if(p.hidden)return true;
 if(p.art==="counter"){innFixture(c,{x,y,type:"counterEmpty",w:82,variant:v},clock);return true}
 if(p.type==="livingExit"){
  // South-facing exit is represented by the floor threshold, not a tall front-facing
  // door sitting in the walkable passage. The dwarf is always drawn over the floor.
  rect(c,x-22,y-9,44,22,"#2a292d");rect(c,x-20,y-7,40,18,"#6d665b");
  for(let i=0;i<4;i++){rect(c,x-19,y-6+i*4,38,3,i%2?"#837762":"#9a8b70");rect(c,x-19,y-6+i*4,38,1,"#b4a382")}
  for(let dx of [-21,16]){rect(c,x+dx,y-9,5,22,"#544d45");rect(c,x+dx+1,y-9,2,22,"#b2a282")}
  poly(c,[[x-7,y-1],[x+7,y-1],[x,y+8]],"#f0d098");glow(c,x,y,27,"#e2bc6833");
  c.font="9px Georgia";c.textAlign="center";c.fillStyle="#eee0b3";c.fillText("Return to dungeon",x,y+23);return true
 }
 if(p.type==="livingActor"){
  c.save();let spectral=g.living==="haunt"||g.living==="god"||g.living==="inn"&&g.livingVariant===2&&st.flags.reveal;if(spectral)c.globalAlpha=.65;
  let clz=CLASSES.find(q=>q.id===p.classId)||CLASSES[0];dwarf(c,p.x,p.y,clz,p.dir??2,p.phase||0,g.living==="inn"&&g.livingVariant===1&&!st.flags.peace&&p.id.startsWith("patron")?.16:0,false,1);
  if(spectral)glow(c,x,y-15,25,"#93b6c638");c.restore();
  if(dist(p,player)<110){c.font="9px Georgia";c.textAlign="center";c.fillStyle="#211c20";c.fillText(p.name,x+1,y-39);c.fillStyle="#d8cbb5";c.fillText(p.name,x,y-40)}return true
 }
 if(["mirror","machine","tree","ice","gearwheel","moonwell"].includes(p.art)){
  c.save();c.translate(Math.round(x),Math.round(y));shadow(c,0,2,p.art==="tree"?22:17);
  if(p.art==="mirror"){poly(c,[[-22,2],[-22,-38],[-13,-50],[13,-50],[22,-38],[22,2]],"#282a33");poly(c,[[-19,-1],[-19,-37],[-11,-47],[11,-47],[19,-37],[19,-1]],"#a58b68");poly(c,[[-15,-4],[-15,-36],[-8,-43],[8,-43],[15,-36],[15,-4]],"#33566e");pxLine(c,-11,-9,11,-34,"#7bafc7",2);pxLine(c,-6,-5,14,-28,"#bed9d4",1);if(Math.sin(clock*2)>0)rect(c,-8,-34,3,3,"#e1e3d5");glow(c,0,-27,42,"#7cb6da40")}
  else if(p.art==="tree"){poly(c,[[-8,4],[-5,-19],[-8,-36],[2,-48],[9,-31],[5,-16],[10,3]],"#645141");pxLine(c,-3,0,-2,-38,"#af9166",3);for(let [i,[xx,yy,w]] of [[-14,-32,13],[13,-38,15],[0,-52,18],[-1,-28,17],[15,-22,10],[-18,-19,10]].entries()){pe(c,xx,yy,w,w*.62,"#26453e");pe(c,xx-2,yy-3,w*.85,w*.5,["#467961","#527d68","#385e60"][i%3]);for(let j=0;j<5;j++)rect(c,xx-6+(j*7)%13,yy-4+(j*5)%8,3,2,"#8cba82")}glow(c,0,-34,42,"#6ba98a28")}
  else if(p.art==="ice"){for(let [xx,h,w] of [[-13,24,7],[8,36,8],[0,48,10]]){poly(c,[[xx-w,0],[xx-w,-h*.55],[xx,-h],[xx+w,-h*.6],[xx+w,0]],"#396378");poly(c,[[xx-w+1,-1],[xx,-h+2],[xx+1,-1]],"#80b4c7");poly(c,[[xx+1,-1],[xx,-h+2],[xx+w-1,-h*.6],[xx+w-1,-1]],"#c0e2e7");rect(c,xx-2,-h*.52,2,7,"#e6f5ef")}glow(c,0,-17,31,"#90d0f63d")}
  else if(p.art==="moonwell"){pe(c,0,-1,24,13,"#292f3c");pe(c,0,-4,22,11,"#8d8c88");pe(c,0,-5,18,8,"#255975");pe(c,0,-7,14,4,"#5a9cb3");rect(c,-4,-8,7,1,"#d6eee8");glow(c,0,-9,43,"#80d5ea48")}
  else{let large=p.art==="machine",w=large?34:16;rect(c,-w,-11,w*2,15,"#433c38");rect(c,-w+2,-10,w*2-4,3,"#a58860");for(let [i,xx] of (large?[-19,0,19]:[0]).entries()){let yy=large?-28:-16,r=large?14:13;pe(c,xx,yy,r+2,r+2,"#27282a");pe(c,xx,yy,r,r,"#99784f");pe(c,xx,yy,r-5,r-5,"#393a3d");for(let j=0;j<8;j++){let a=j*Math.PI/4+(st?.flags.machine?clock*(i%2?-.9:.9):0);rect(c,xx+Math.cos(a)*r-2,yy+Math.sin(a)*r-2,5,5,"#947f5c");pxLine(c,xx,yy,xx+Math.cos(a)*(r-5),yy+Math.sin(a)*(r-5),"#ba9a67",2)}pe(c,xx,yy,3,3,"#d3b478")}if(large){rect(c,-29,-13,58,4,"#dab980");glow(c,0,-20,46,st?.flags.machine?"#f3b46c48":"#b3814624")}}
  c.restore();
 }else{
  // Reuse the original hand-painted chamber furniture and set pieces.
  drawWonderProp(c,{...p,type:"wonderFixture"});
 }
 if(p.type==="livingControl"){poly(c,[[x,y+5],[x+5,y+9],[x,y+13],[x-5,y+9]],"#2c2526");poly(c,[[x,y+7],[x+3,y+9],[x,y+11],[x-3,y+9]],"#e4c282")}
 return true
}
function drawLivingFloor(c,s,x0,y0,x1,y1){
 let id=s.living,g=livingGate(),v=g?.livingVariant||0;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  let xx=x*32,yy=y*32,h=hash(x,y,s.seed);
  if(s.map[y*s.W+x]!==1)continue;
  if(id==="brawl"||id==="mirror"){let q=Math.hypot(x-14,y-12);if(q<5.2){rect(c,xx,yy,32,32,id==="brawl"?"#674c2d27":"#374b6c30");if(h>.7)rect(c,xx+7,yy+7,8,2,"#ac8c5d40")}}
  else if((id==="inn"||id==="wander"||id==="haunt")&&x>=13&&x<=15&&y>=7&&y<=19){let col=id==="haunt"?"#4e4659":"#67403b";rect(c,xx,yy,32,32,col);for(let j=1;j<32;j+=4)rect(c,xx+4,yy+j,24,1,"#c5a17b12");if(x!==14){let a=x===13?xx+2:xx+28;rect(c,a,yy,2,32,"#a98a5d");for(let j=3;j<30;j+=8)rect(c,a+(x===13?3:-3),yy+j,2,2,"#b89668")}if(x===14&&y%2===0){poly(c,[[xx+16,yy+6],[xx+26,yy+16],[xx+16,yy+26],[xx+6,yy+16]],"#9b7657");poly(c,[[xx+16,yy+11],[xx+21,yy+16],[xx+16,yy+21],[xx+11,yy+16]],"#bb9a6b")}if(y===7||y===19)rect(c,xx,yy+(y===7?2:28),32,2,"#ad9265")}
  else if(id==="wild"){rect(c,xx,yy,32,32,v===0?"#315e4545":v===1?"#88bcd34d":"#54688339");if(h>.52)for(let j=0;j<5;j++)rect(c,xx+(j*11+3)%30,yy+(j*7+5)%29,2,2,v===0?"#82af76":v===1?"#d7edf0":"#8fc7cf")}
  else if(id==="machine"&&[7,15,17].includes(x)&&y<18){for(let j=0;j<32;j+=8)rect(c,xx+4,yy+j,24,2,"#67533e");for(let dx of [9,22]){rect(c,xx+dx,yy,3,32,"#383b40");rect(c,xx+dx,yy,1,32,"#ac8f64")}}
  else if(id==="haunt"&&h>.90){pe(c,xx+13,yy+15,4,2,"#baa9cb45");pe(c,xx+21,yy+21,4,2,"#baa9cb45")}
  else if(id==="god"&&x>=11&&x<=17&&y>=8&&y<=17&&h>.75){poly(c,[[xx+16,yy+7],[xx+25,yy+16],[xx+16,yy+25],[xx+7,yy+16]],"#978c6960")}
 }
 if(id==="brawl"||id==="mirror"){let x=14*32+16,y=12*32+16;c.save();for(let [r,col] of [[164,"#42372e"],[160,"#98774f"],[153,"#5e5145"]]){let points=[];for(let i=0;i<=16;i++){let a=i*Math.PI/8;points.push([Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r)])}for(let i=1;i<points.length;i++)pxLine(c,...points[i-1],...points[i],col,2)}c.restore()}
}
function validLivingSave(s){
 let obj=v=>v&&typeof v==="object"&&!Array.isArray(v),num=v=>Number.isFinite(v)&&v>=0,integer=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
 for(let p of Object.values(s.chars))for(let run of [p.run,p.frontier?.run].filter(Boolean))for(let g of run.props.filter(q=>q.living!=null||q.kind==="wonder"&&q.livingReturn!=null)){
  if(g.livingReturn!=null&&(!obj(g.livingReturn)||!num(g.livingReturn.x)||!num(g.livingReturn.y)||g.livingReturn.x>=(70+Math.min(16,run.floor)*2)*32||g.livingReturn.y>=(52+Math.min(10,run.floor))*32))return false;if(!g.living)continue;
  let d=LIVING_BY_ID[g.living];if(!d||g.kind!=="wonder"||g.wonder!==d.base||!integer(g.livingVariant,0,d.variants.length-1)||g.livingVisited!=null&&typeof g.livingVisited!=="boolean")return false;
  let st=g.livingState;if(st==null){if(g.side?.enemies?.length)return false;continue}
  if(!obj(st)||!obj(st.flags)||Object.values(st.flags).some(v=>typeof v!=="boolean")||st.choice!==null&&typeof st.choice!=="string"||!Array.isArray(st.levers)||st.levers.length!==3||!st.levers.every(n=>integer(n,0,2))||!integer(st.round,0,10000000)||!num(st.stamina)||st.stamina>100||st.result!==null&&!["Victory","Defeat","Retreated"].includes(st.result))return false;
  if(st.dice!=null&&(!obj(st.dice)||![st.dice.you,st.dice.other].every(q=>Array.isArray(q)&&q.length===3&&q.every(n=>integer(n,1,6)))))return false;
  let q=st.duel;if(q!=null&&(!obj(q)||!["mirror","brawl"].includes(q.kind)||![q.hp,q.energy,q.mana,q.started].every(num)||!Array.isArray(q.dash)||q.dash.length>3||!q.dash.every(num)||!Array.isArray(q.cooldowns)||q.cooldowns.length!==4||!q.cooldowns.every(num)||!obj(q.trialReady)||!Object.values(q.trialReady).every(num)||!obj(q.petTimers)||!Object.values(q.petTimers).every(num)||!g.side||!g.side.enemies.length||g.side.enemies.some(e=>e.livingFoe!==q.kind||!CLASSES.some(c=>c.id===e.livingClass))))return false;
  if(!q&&g.side?.enemies?.length)return false;if(q&&(q.kind==="mirror"?g.living!=="mirror":!["brawl","wander"].includes(g.living)))return false;
 }
 return true
}
// Compact unarmed sprites deliberately omit every equipment and weapon layer.
function drawLivingBrawler(c,p,d,phase=0,att=0){
 let x=p.x,y=p.y,dir=p.dir??2,step=phase?Math.round(Math.sin(phase)*2):0,fist=att>0?5:0;
 c.save();c.translate(Math.round(x),Math.round(y));shadow(c,0,1,9);
 const outline="#242128",skin="#c39573",light="#e3b38a",cloth=tone(d.color,8),boot="#504035";
 rect(c,-7,-10,5,10+step,outline);rect(c,2,-10,5,10-step,outline);rect(c,-6,-8,4,7+step,boot);rect(c,3,-8,3,7-step,boot);
 rect(c,-8,-21,16,13,outline);rect(c,-7,-20,14,10,cloth);rect(c,-6,-19,3,8,tone(cloth,26));rect(c,-7,-11,14,3,"#745b43");rect(c,-1,-11,3,2,"#d3ad72");
 if(dir===1||dir===3){let sign=dir===1?1:-1;rect(c,sign>0?4:-10,-20,6,8,outline);rect(c,sign>0?5:-9,-19,5,6,skin);rect(c,sign>0?7+fist:-12-fist,-17,5,5,outline);rect(c,sign>0?8+fist:-11-fist,-16,3,3,light)}
 else{let up=dir===0?-fist:fist;rect(c,-12,-19-up,6,8,outline);rect(c,6,-19+up,6,8,outline);rect(c,-11,-18-up,4,6,skin);rect(c,7,-18+up,4,6,skin);rect(c,-11,-18-up,3,2,light);rect(c,7,-18+up,3,2,light)}
 rect(c,-6,-32,12,13,outline);rect(c,-5,-30,10,10,skin);rect(c,-4,-29,7,3,light);rect(c,-6,-32,12,4,d.beard);rect(c,-5,-33,10,2,tone(d.beard,27));
 if(dir===0){rect(c,-6,-28,12,7,d.beard);rect(c,-4,-26,8,2,tone(d.beard,18))}
 else{rect(c,-5,-24,10,5,d.beard);rect(c,-3,-21,6,3,tone(d.beard,-12));if(dir===2){rect(c,-3,-27,2,2,outline);rect(c,2,-27,2,2,outline)}else rect(c,dir===1?3:-4,-27,2,2,outline)}
 c.restore()
}
