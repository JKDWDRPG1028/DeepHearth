"use strict";
// Echoes Beyond the Door: independently seeded optional discoveries.
// Appended only after every existing floor generator has finished.
const WONDER_DEFS=[
 {id:"feast",name:"The Last Feast",biome:0,color:"#e5ae67",mode:"story",layout:"hall",main:"Speak to the old storyteller",art:"ghost",notes:["The table was set for the last shift. No one ever returned to claim their place.","A toast survives on a scrap of hide: to the people who keep the lamps burning, even when nobody sees them.","Seven drinking horns stand beside a single empty cup. Its owner was never recorded."],clues:["A row of old horns bears a different clan mark on each rim.","One seat faces the fire, reserved for a guest who never arrived."],sides:[["Inspect the long table","table"],["Read the empty chair","chair"]]},
 {id:"dice",name:"The Copper-Knuckle Den",biome:0,color:"#d5b179",mode:"dice",layout:"hall",main:"Challenge the spectral dicekeeper",art:"dice",notes:["The miners wagered stories instead of coin; the loser had to tell the most embarrassing one.","A string of six-sided bones has been polished smooth by generations of nervous hands.","The old house rule reads: the game ends when laughter begins."],clues:["A faded scorecard lists names, not winnings.","The keeper's cup rattles although the room has no wind."],sides:[["Read the score board","tablet"],["Inspect the dice cup","cup"]]},
 {id:"fungal",name:"Garden of the Gloam",biome:1,color:"#8ee1af",mode:"explore",layout:"garden",main:"Examine the ancient grower's journal",art:"book",notes:["The keepers cultivated lightcaps to guide lost children through the dark.","Blue lantern-fungi open only when the surrounding cavern falls silent.","Tiny spores drift toward warm footsteps. The old dwarves called them hearthseeds, but they never took root above ground."],clues:["The jade caps release a cold green glow.","The violet colony seems to lean toward the nearby water."],sides:[["Study the jade mushrooms","mushroom"],["Study the violet mushrooms","mushroom"]]},
 {id:"echo",name:"The Singing Geodes",biome:2,color:"#a4ddfa",mode:"echo",layout:"grotto",main:"Awaken the echo crystals",art:"crystal",notes:["Four crystals mark the route of an ancient underground river. Their light once signaled safe passage.","The stone remembers vibration, but not the voices that caused it.","A miner drew four symbols on this wall so that a child could find their way back to the camp."],clues:["The colored crystals echo one another in a repeating visual sequence.","A fractured geode reflects a faint pattern of four glyphs."],sides:[["Inspect the azure geode","crystal"],["Inspect the violet geode","crystal"]]},
 {id:"library",name:"Archive of Unwritten Sagas",biome:4,color:"#cebca4",mode:"explore",layout:"archive",main:"Read the surviving manuscript",art:"book",notes:["A page describes a city that the author swore was built entirely under a mountain lake.","One ledger records the names of every lamp keeper for sixty winters.","The final sentence is unfinished: We have found something below the foundations, and tomorrow—"],clues:["A shelf contains inventories written in many different hands.","A sealed folio has a design of two entwined ravens."],sides:[["Inspect the catalog shelf","shelf"],["Inspect the sealed folio","book"]]},
 {id:"forge",name:"The Forgotten Anvil",biome:3,color:"#efaa72",mode:"forge",layout:"forge",main:"Recreate the smith's ritual",art:"anvil",notes:["The forge was heated for a ceremonial blade that was never intended for battle.","The smith carved a reminder into the anvil: a steady hand outlasts a furious hammer.","The forge master's final apprentice left the tools laid out in the order they were taught to use them."],clues:["The bellows is carved with a flame: heat the iron before touching the hammer.","The quenching trough bears a water mark: the last step cools the work."],sides:[["Inspect the bellows","bellows"],["Inspect the quench trough","trough"]]},
 {id:"shrine",name:"The Drowned Oath",biome:2,color:"#7ac7d5",mode:"story",layout:"grotto",main:"Read the submerged oathstone",art:"altar",notes:["An oath to protect travelers was carved where the river meets the old road.","The water covers the bottom of the inscription. What remains says: remember those who came before.","A ring of ripples returns to the same spot, as if the stone were still listening."],clues:["The stepping stones are worn from many solemn processions.","An old ceremonial bowl catches the cold reflection from the pool."],sides:[["Inspect the memorial statue","statue"],["Inspect the offering bowl","cup"]]},
 {id:"runes",name:"Hall of the Four Runes",biome:4,color:"#c7a5e9",mode:"runes",layout:"cross",main:"Solve the rune inscription",art:"runestone",notes:["Four travelers left their marks on the gate. Only the proper order preserves their story.","This chamber was once used to teach young stonecarvers patience and observation.","Each mark represents a different obligation: memory, courage, kinship and rest."],clues:["The first and last marks can be read along the outer border.","Two inner marks are joined by a carefully cut knot."],sides:[["Study the outer carving","tablet"],["Study the middle carving","runestone"]]},
 {id:"rail",name:"The Lost Signal Station",biome:0,color:"#d5a679",mode:"rail",layout:"rail",main:"Restore the old rail signals",art:"signal",notes:["The last cart was never unloaded. Its chalk destination is a place no map records.","Three signal levers guided ore trains through the caverns without a spoken word.","A child's drawing of a minecart is tucked into the station master's log."],clues:["The eastern signal once guided loaded carts toward the surface.","A board explains that three colored signals had to agree before a cart could depart."],sides:[["Inspect the stranded cart","cart"],["Read the route board","tablet"]]},
 {id:"stars",name:"The Stone Sky Observatory",biome:4,color:"#b5bdfa",mode:"stars",layout:"cross",main:"Align the celestial rings",art:"orrery",notes:["Dwarves who had never seen the open sky carved its constellations from travelers' descriptions.","The observatory measures the seasons by a narrow shaft somewhere far above the cavern.","Three rotating bronze rings preserve the memory of a single night under the stars."],clues:["A starmap depicts the three directions of the current alignment.","A small brass ring spins freely around a larger stone disk."],sides:[["Read the sky map","starmap"],["Inspect the bronze instrument","orrery"]]},
 {id:"crypt",name:"The Crypt of Names",biome:0,color:"#c4b9ad",mode:"story",layout:"crypt",main:"Read the memorial of the quiet ones",art:"statue",notes:["The names here belong to builders, cooks, healers and ordinary delvers, not kings.","A single name was carved deeper than the others. The stone around it is worn by touching hands.","A memorial inscription asks visitors to carry a memory rather than a treasure."],clues:["The carved stones bear different symbols for professions.","The oldest sarcophagus is surrounded by small extinguished candles."],sides:[["Inspect the names of builders","tablet"],["Inspect the sarcophagus","sarcophagus"]]},
 {id:"lamps",name:"Gallery of the Lost Lanterns",biome:1,color:"#eecb82",mode:"lantern",layout:"archive",main:"Restore the lantern pattern",art:"lantern",notes:["The lamp keepers once marked cave routes with a chain of colored lights.","A row of lanterns remembers the pattern that welcomed travelers home.","The inscription says even the smallest light is worth tending."],clues:["A red lantern has a faint diamond engraved in its base.","The old brass plate shows which lights should remain dark."],sides:[["Inspect the red lantern","lantern"],["Inspect the brass plate","tablet"]]}
];
const WONDER_BY_ID=Object.fromEntries(WONDER_DEFS.map(d=>[d.id,d]));
const WONDER_GAMES=WONDER_DEFS.filter(d=>!["story","explore"].includes(d.mode));
const WONDER_GLYPHS=["ᚠ","ᚱ","ᛟ","ᛏ"],WONDER_COLORS=["#86bcb9","#cc9168","#bc9bdd","#e4c983"],WONDER_DIRECTIONS=["North","East","South","West"];
GUILD_DATA.wonder={name:"Curious passage",zone:"Forgotten chamber",color:"#baa16f",arch:"door"};
GUILD_PROP_TYPES.push("wonderFeature","wonderFixture","wonderLamp");
function wonderRand(seed,extra=0){return rng((seed^Math.imul(extra+1,0x6eec1c91))>>>0)}
function wonderShuffle(a,rand){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function addWonderFloor(s,packed){
 if(packed||s.home||s.secretKind)return; // current saved floor remains byte-for-byte intact.
 const rand=rng(s.seed^0x6d56a9bb),count=2+(rand()<.75?1:0)+(rand()<.35?1:0),seen=dungeonReachable(s);
 let clear=p=>seen.has(Math.floor(p.y/32)*s.W+Math.floor(p.x/32))&&dist(p,s.start)>95&&s.props.every(q=>q.used||dist(p,q)>(q.type==="guildGate"?68:q.type==="stairs"?64:38));
 let candidates=wonderShuffle(s.architecture.filter(a=>["door","niche"].includes(a.type)).map(a=>({x:a.x,y:a.y+17,ax:a.x,ay:a.y,arch:a.type,added:false})).filter(clear),rand);
 // Fallback uses real north wall frontages only. No floor or rare door is moved.
 let fallback=[];for(let y=2;y<s.H-2;y++)for(let x=2;x<s.W-2;x++){
  if(s.map[y*s.W+x]!==1||s.map[(y-1)*s.W+x]!==2)continue;
  let p={x:x*32+16,y:y*32+16,ax:x*32+16,ay:y*32-1,arch:"door",added:true};
  if(clear(p)&&s.architecture.every(a=>dist(a,{x:p.ax,y:p.ay})>35))fallback.push(p);
 }
 candidates.push(...wonderShuffle(fallback,rand));
 let list=wonderShuffle(LIVING_ROOMS.map((d,i)=>i),rand),n=0,legacy=wonderRand(s.seed,71)()<.20;
 for(let p of candidates){
  if(n>=count+(legacy?1:0))break;if(!clear(p)||s.props.some(q=>q.kind==="wonder"&&dist(p,q)<95))continue;
  let seed=Math.floor(rand()*2147483646)+1,g={...p,type:"guildGate",kind:"wonder",id:"guildGate-wonder-"+n,wonder:WONDER_DEFS[0].id,wonderSeed:seed,wonderVariant:Math.floor(rand()*3)};if(n<count)livingAssign(g,list[n]);else g.wonder=WONDER_DEFS[Math.floor(rand()*WONDER_DEFS.length)].id;
  s.props.push(g);if(p.added)s.architecture.push({type:"door",x:p.ax,y:p.ay,variant:Math.floor(rand()*4)});n++;
 }
}
function wonderRecord(s=save){return s.home.wonderJournal??={entries:{},rooms:{},games:{}}}
function wonderState(g){return g.wonderState??={read:[],solved:false,steps:[],rings:[0,0,0],lamps:[false,false,false,false],diceRound:0,dice:null,echoStarted:false}}
function wonderGate(){return scene?.secretKind==="wonder"&&secretParent?.props.find(p=>p.id===scene.gateId&&p.kind==="wonder")}
function wonderDefinition(g=wonderGate()){return g&&WONDER_BY_ID[g.wonder]}
function wonderVisit(g){if(g.kind!=="wonder"||g.living||g.wonderVisited)return;g.wonderVisited=true;let rec=wonderRecord();rec.rooms[g.wonder]=(rec.rooms[g.wonder]||0)+1;wonderState(g);log("Discovered: "+WONDER_BY_ID[g.wonder].name)}
function rememberWonder(g){let rec=wonderRecord(),k=g.wonder+":"+g.wonderVariant;if(!rec.entries[k]){rec.entries[k]=true;log("New chronicle entry: "+WONDER_BY_ID[g.wonder].name);persist()}}
function solveWonder(g){let st=wonderState(g),rec=wonderRecord();if(!st.solved){st.solved=true;rec.games[g.wonder]=(rec.games[g.wonder]||0)+1;log("Chamber challenge completed");awardPassageReward(g);persist()}}
function wonderPattern(g){let rand=wonderRand(g.wonderSeed,3),d=wonderDefinition(g);
 if(d.mode==="forge")return [0,1,2];
 if(d.mode==="echo")return Array.from({length:5},()=>Math.floor(rand()*4));
 if(d.mode==="stars"||d.mode==="rail")return Array.from({length:3},()=>1+Math.floor(rand()*3));
 if(d.mode==="lantern")return wonderShuffle([0,1,2,3],rand).slice(0,2+Math.floor(rand()*2));
 return wonderShuffle([0,1,2,3],rand)
}
function wonderRead(g,i){if(!g||g!==wonderGate()||i<0||i>2)return false;let st=wonderState(g);if(!st.read.includes(i)){st.read.push(i);if(st.read.includes(0)&&st.read.includes(1)&&st.read.includes(2))rememberWonder(g);awardPassageReward(g);persist()}return true}
function wonderStep(g,i){if(g!==wonderGate()||!Number.isInteger(i))return false;let st=wonderState(g),d=wonderDefinition(g),pattern=wonderPattern(g);if(st.solved||!["runes","echo","forge"].includes(d.mode)||d.mode==="echo"&&!st.echoStarted||i<0||i>=(d.mode==="forge"?3:4))return false;
 if(i===pattern[st.steps.length]){st.steps.push(i);if(st.steps.length===pattern.length)solveWonder(g)}else{st.steps=[];if(d.mode==="echo")st.echoStarted=false;log("The pattern dissolves. Try again.")}
 persist();return true
}
function wonderRotate(g,i){if(g!==wonderGate()||i<0||i>=3||!["stars","rail"].includes(wonderDefinition(g).mode))return false;let st=wonderState(g);if(st.solved)return false;st.rings[i]=(st.rings[i]+1)%4;if(st.rings.every((n,j)=>n===wonderPattern(g)[j]))solveWonder(g);persist();return true}
function wonderToggleLamp(g,i){if(g!==wonderGate()||wonderDefinition(g).mode!=="lantern"||!Number.isInteger(i)||i<0||i>3)return false;let st=wonderState(g);if(st.solved)return false;st.lamps[i]=!st.lamps[i];let pat=wonderPattern(g);if(st.lamps.every((v,j)=>v===pat.includes(j)))solveWonder(g);persist();return true}
function wonderDice(g,action,index=0){if(g!==wonderGate()||wonderDefinition(g).mode!=="dice")return false;let st=wonderState(g);if(action==="roll"){
 if(st.dice&&!st.dice.done)return false;let rand=wonderRand(g.wonderSeed,100+st.diceRound++);st.dice={a:Array.from({length:3},()=>1+Math.floor(rand()*6)),b:Array.from({length:3},()=>1+Math.floor(rand()*6)),reroll:1+Math.floor(rand()*6),used:false,done:false};
 }else if(action==="reroll"&&st.dice&&!st.dice.done&&!st.dice.used&&Number.isInteger(index)&&index>=0&&index<3){st.dice.a[index]=st.dice.reroll;st.dice.used=true}
 else if(action==="hold"&&st.dice&&!st.dice.done){st.dice.done=true;if(st.dice.a.reduce((a,b)=>a+b,0)>st.dice.b.reduce((a,b)=>a+b,0))solveWonder(g)}
 else return false;persist();return true
}
// A room's identity, seed and geometry are fixed on its parent gate.
function buildWonderScene(parent,gate){
 let d=WONDER_BY_ID[gate.wonder],W=25,H=23,map=new Uint8Array(W*H),props=[],rooms=[],st=wonderState(gate),seed=gate.wonderSeed;
 const point=(x,y)=>({x:x*32+16,y:y*32+16}),carve=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*W+i]=1},room=(name,x,y,w,h)=>{rooms.push({name,x,y,w,h});carve(x,y,w,h)},add=(type,id,x,y,extra={})=>props.push({type,id,...point(x,y),...extra});
 if(d.layout==="cross"){room(d.name,8,3,9,15);carve(4,8,17,7)}
 else if(d.layout==="crypt"){room(d.name,4,4,17,14);carve(2,6,3,9);carve(20,6,3,9)}
 else if(d.layout==="grotto"){room(d.name,4,4,17,14);carve(3,6,19,8);for(let y=7;y<=14;y++)for(let x of [5,6,7,17,18,19])map[y*W+x]=3;for(let x=5;x<=19;x++)map[11*W+x]=1}
 else if(d.layout==="garden"){room(d.name,4,4,17,14);carve(2,7,3,7);carve(20,7,3,7);for(let y=8;y<12;y++)for(let x of [5,6,18,19])map[y*W+x]=3}
 else if(d.layout==="rail"){room(d.name,3,5,19,13);carve(5,3,15,3)}
 else room(d.name,4,4,17,14);
 room("Entry passage",10,17,5,4);
 const opens=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!opens[y*W+x]&&[-1,0,1].some(dy=>[-1,0,1].some(dx=>opens[(y+dy)*W+x+dx]===1||opens[(y+dy)*W+x+dx]===3)))map[y*W+x]=2;
 const fixture=(id,x,y,art,extra={})=>{if(map[y*W+x]===1)add("wonderFixture",id,x,y,{art,variant:Math.floor(wonderRand(seed,x+y)()*5),...extra})};
 const feature=(i,x,y,label,art)=>add("wonderFeature","feature-"+i,x,y,{feature:i,label,art,variant:i,solid:!["ghost","book","cup","mushroom","crystal"].includes(art)});
 add("guildExit","return",12,20);add("torch","torch-entry-1",10,18);add("torch","torch-entry-2",14,18);
 feature(0,12,7,d.main,d.art);feature(1,9,12,d.sides[0][0],d.sides[0][1]);feature(2,15,12,d.sides[1][0],d.sides[1][1]);
 for(let [x,y] of [[9,5],[15,5],[8,15],[16,15]])if(map[y*W+x]===1)add("torch","torch-"+x+"-"+y,x,y);
 switch(d.layout){
 case "hall":for(let x of [6,18]){fixture("table-"+x,x,8,"table");fixture("chair-"+x,x,10,"chair");fixture("keg-"+x,x,5,"barrel");fixture("seat-"+x,x,14,"chair")}fixture("fire",12,4,"fireplace");break;
 case "garden":for(let i=0;i<12;i++){let x=i%2?4+(i%3):20-(i%3),y=5+Math.floor(i/2)*2;fixture("fungi-"+i,x,y,"mushroom",{variant:i%5})}fixture("fungi-center",12,5,"mushroom");break;
 case "grotto":for(let [i,[x,y]] of [[4,5],[20,5],[4,15],[20,15],[8,6],[16,6],[8,15],[16,15]].entries())fixture("edge-"+i,x,y,d.id==="echo"?"crystal":"statue",{variant:i%4});break;
 case "archive":for(let x of [5,7,17,19])for(let y of [6,9,15])fixture("shelf-"+x+"-"+y,x,y,d.id==="lamps"?"lantern":"shelf");break;
 case "forge":fixture("furnace",12,4,"fireplace");for(let x of [5,19]){fixture("rack-"+x,x,6,"rack");fixture("crate-"+x,x,10,"barrel");fixture("tools-"+x,x,15,"anvil")}break;
 case "cross":for(let [i,[x,y]] of [[9,4],[15,4],[5,9],[19,9],[5,13],[19,13],[9,16],[15,16]].entries())fixture("post-"+i,x,y,d.id==="stars"?"starmap":"runestone",{variant:i%3});break;
 case "rail":for(let [i,[x,y]] of [[5,5],[19,5],[5,9],[19,9],[5,16],[19,16]].entries())fixture("mining-"+i,x,y,i%2?"cart":"barrel");fixture("cart-north",7,5,"cart");break;
 case "crypt":for(let x of [4,6,18,20])for(let y of [7,12,16])fixture("coffin-"+x+"-"+y,x,y,"sarcophagus");break;
 }
 // Dress the central space with thematic, non-lootable objects; leave a wide
 // central aisle and access to every interactive point.
 const dress={
   feast:[[8,8,"chair"],[16,8,"barrel"],[8,14,"cup"],[16,14,"chair"],[10,5,"cup"],[14,5,"cup"]],
   dice:[[8,8,"table"],[16,8,"chair"],[8,14,"cup"],[16,14,"table"],[10,5,"barrel"],[14,5,"barrel"]],
   fungal:[[8,8,"mushroom"],[16,8,"mushroom"],[8,14,"mushroom"],[16,14,"mushroom"],[10,5,"mushroom"],[14,5,"mushroom"]],
   echo:[[8,8,"crystal"],[16,8,"crystal"],[8,14,"crystal"],[16,14,"crystal"],[10,5,"crystal"],[14,5,"crystal"]],
   library:[[8,8,"shelf"],[16,8,"shelf"],[8,14,"book"],[16,14,"book"],[10,5,"shelf"],[14,5,"shelf"]],
   forge:[[8,8,"rack"],[16,8,"barrel"],[8,14,"anvil"],[16,14,"bellows"],[10,5,"barrel"],[14,5,"rack"]],
   shrine:[[8,8,"statue"],[16,8,"statue"],[8,14,"cup"],[16,14,"cup"],[10,5,"lantern"],[14,5,"lantern"]],
   runes:[[8,8,"runestone"],[16,8,"runestone"],[8,14,"tablet"],[16,14,"tablet"],[10,5,"lantern"],[14,5,"lantern"]],
   rail:[[8,8,"cart"],[16,8,"barrel"],[8,14,"cart"],[16,14,"barrel"],[10,5,"signal"],[14,5,"signal"]],
   stars:[[8,8,"starmap"],[16,8,"starmap"],[8,14,"orrery"],[16,14,"orrery"],[10,5,"lantern"],[14,5,"lantern"]],
   crypt:[[8,8,"sarcophagus"],[16,8,"sarcophagus"],[8,14,"tablet"],[16,14,"tablet"],[10,5,"lantern"],[14,5,"lantern"]],
   lamps:[[8,8,"lantern"],[16,8,"lantern"],[8,14,"lantern"],[16,14,"lantern"],[10,5,"lantern"],[14,5,"lantern"]]
 };
 for(let [i,[x,y,art]] of dress[d.id].entries())if(!props.some(p=>p.x===point(x,y).x&&p.y===point(x,y).y))fixture("dressed-"+i,x,y,art,{variant:i%4});
 if(d.mode==="lantern")for(let [i,[x,y]] of [[10,9],[14,9],[10,15],[14,15]].entries())add("wonderLamp","lamp-"+i,x,y,{art:"lantern",lamp:i,variant:i});
 let s={W,H,map,props,rooms,enemies:[],loot:[],seen:new Set(gate.side?.seen||[]),biome:d.biome,start:point(12,19),floor:parent.floor,seed,home:false,bossDead:false,secretKind:"wonder",gateId:gate.id,wonder:d.id,layoutVersion:1};
 s.architecture=[];return s
}
function wonderSolid(x,y,r){return scene?.secretKind==="wonder"&&scene.props.some(p=>(p.type==="wonderFixture"||p.type==="wonderFeature"&&p.solid)&&!["mushroom","crystal","lantern","book","cup","ghost","starmap"].includes(p.art)&&Math.abs(x-p.x)<(p.art==="table"?25:15)+r*.65&&Math.abs(y-p.y+5)<(p.art==="table"?13:9)+r*.65)}
function wonderPrompt(p){if(p.type==="guildGate"&&p.kind==="wonder")return p.wonderVisited?"Return to "+WONDER_BY_ID[p.wonder].name:"Explore the old passage";if(p.type==="wonderFeature")return p.label;if(p.type==="wonderLamp")return wonderState(wonderGate()).lamps[p.lamp]?"Extinguish lantern":"Light lantern";return ""}
function wonderInteract(p){
 if(p.type!=="wonderFeature"&&p.type!=="wonderLamp")return false;let g=wonderGate();if(!g)return false;
 if(p.type==="wonderLamp"){if(wonderToggleLamp(g,p.lamp)){burst(p.x,p.y-12,WONDER_COLORS[p.lamp],7);notify(wonderState(g).solved?"The gallery is restored!":"Lantern "+(wonderState(g).lamps[p.lamp]?"lit":"extinguished"))}return true}
 wonderRead(g,p.feature);if(p.feature===0)wonderPanel(g);else wonderCluePanel(g,p.feature);return true
}
function wonderClueText(g,i){let d=wonderDefinition(g),pat=wonderPattern(g);if(d.mode==="runes")return i===1?"The outer marks: "+WONDER_GLYPHS[pat[0]]+" must open the order, and "+WONDER_GLYPHS[pat[3]]+" must close it.":"The knot joins "+WONDER_GLYPHS[pat[1]]+" immediately before "+WONDER_GLYPHS[pat[2]]+".";
 if(d.mode==="stars"||d.mode==="rail")return i===1?"The first two settings are "+WONDER_DIRECTIONS[pat[0]]+" and "+WONDER_DIRECTIONS[pat[1]]+".":"The final setting points "+WONDER_DIRECTIONS[pat[2]]+".";
 if(d.mode==="lantern")return i===1?"The lanterns etched into the plate are "+pat.map(n=>WONDER_GLYPHS[n]).join(" · ")+".":"Only lanterns bearing the etched symbols should be lit.";
 return d.clues[i-1]
}
function wonderCluePanel(g,i){let d=wonderDefinition(g),st=wonderState(g);openPanel("wonder",header(d.sides[i-1][0])+"<p>"+esc(wonderClueText(g,i))+"</p><small class='muted'>"+st.read.length+" / 3 points investigated</small><button id='wonderClose'>Continue exploring</button>");closeButton();$("wonderClose").onclick=closePanel}
function wonderGlyph(i,mode="runes"){return mode==="forge"?["Heat","Hammer","Quench"][i]:WONDER_GLYPHS[i]}
function wonderPanel(g=wonderGate()){
 if(!g||g!==wonderGate())return;awardPassageReward(g);let d=wonderDefinition(g),st=wonderState(g),pat=wonderPattern(g),mode=d.mode,html=header(d.name)+"<p>"+esc(d.notes[g.wonderVariant])+"</p><div class='profession-banner'><b>"+(st.solved?"Challenge completed":st.read.length+" / 3 details investigated")+"</b><small>Discover all three points of interest to record this chamber's story in your shared Chronicle.</small></div>"+passageRewardBanner(g);
 if(st.read.includes(1)||st.read.includes(2))html+="<div class='recipe-card'>"+[1,2].filter(i=>st.read.includes(i)).map(i=>"<small>"+esc(wonderClueText(g,i))+"</small>").join("")+"</div>";
 if(mode==="story"||mode==="explore")html+="<p class='muted'>Walk around and inspect the remaining details to receive your reward and preserve the memory.</p>";
 if(["runes","forge","echo"].includes(mode)){
  html+="<h3>"+({runes:"Carve the correct sequence",forge:"Recreate the smith's work",echo:"Remember the echo"})[mode]+"</h3><p>"+(mode==="echo"?"Study the five symbols, then reproduce them from memory.":mode==="forge"?"Follow the traditional order of heat, hammer and water.":"Use the two inscriptions elsewhere in the room to determine the order.")+"</p>";
  if(mode==="echo"&&!st.echoStarted&&!st.solved)html+="<div class='wonder-symbols'>"+pat.map(n=>'<span style="color:'+WONDER_COLORS[n]+'">'+WONDER_GLYPHS[n]+"</span>").join("")+"</div><button id='wonderStart' class='primary'>Hide pattern and begin</button>";
  else html+="<div class='wonder-symbols'>"+Array.from({length:pat.length},(_,i)=>"<span>"+(i<st.steps.length?wonderGlyph(st.steps[i],mode):"·")+"</span>").join("")+"</div><div class='wonder-grid'>"+Array.from({length:mode==="forge"?3:4},(_,i)=>'<button data-wonder-step="'+i+'" style="color:'+WONDER_COLORS[i]+'" '+(st.solved?"disabled":"")+">"+wonderGlyph(i,mode)+"</button>").join("")+"</div>";
 }
 if(mode==="stars"||mode==="rail")html+="<h3>"+(mode==="stars"?"Align three rotating rings":"Set the three signal levers")+"</h3><p>Inspect both clues to find the correct directions. Tap a control to rotate it.</p><div class='wonder-grid'>"+st.rings.map((n,i)=>'<button data-wonder-ring="'+i+'" '+(st.solved?'disabled':'')+"><small>"+(i+1)+"</small><strong>"+WONDER_DIRECTIONS[n]+"</strong></button>").join("")+"</div>";
 if(mode==="lantern")html+="<h3>Light the correct lanterns</h3><p>Walk to the four marked lanterns in the chamber, or toggle them here. The inscriptions reveal the required combination.</p><div class='wonder-grid'>"+st.lamps.map((v,i)=>'<button data-wonder-lamp="'+i+'" style="color:'+WONDER_COLORS[i]+'" '+(st.solved?'disabled':'')+">"+WONDER_GLYPHS[i]+"<small>"+(v?"Lit":"Dark")+"</small></button>").join("")+"</div>";
 if(mode==="dice"){
  let a=st.dice;html+="<h3>Three dice against the keeper</h3><p>The higher total wins. You may reroll one die, then reveal the keeper's roll. No wagers. Your first win earns the chamber reward.</p>";
  if(a){html+="<div class='wonder-grid'>"+a.a.map((n,i)=>'<button data-wonder-die="'+i+'" '+(a.used||a.done?'disabled':'')+"><strong>"+n+"</strong><small>"+(a.done?"Die":a.used?"Kept":"Reroll")+"</small></button>").join("")+"</div>";
   if(a.done){let sum=a.a.reduce((x,y)=>x+y,0),b=a.b.reduce((x,y)=>x+y,0);html+="<p>Your total: <b>"+sum+"</b> · Keeper: <b>"+b+"</b> ("+a.b.join(" + ")+")</p><p>"+(sum>b?"You won the round!":sum===b?"A draw.":"The keeper wins.")+"</p>"}else html+="<button id='wonderHold' class='primary'>Keep dice and reveal</button>";
  }if(!a||a.done)html+="<button id='wonderRoll'>"+(a?"Play another round":"Roll dice")+"</button>";
 }
 if(st.solved)html+="<p class='positive'>The Chronicle remembers your achievement. You may replay the encounter without another reward.</p>";
 html+="<div class='foot'><button id='wonderClose'>Continue exploring</button><button id='wonderJournalHere'>Chronicle</button></div>";openPanel("wonder",html);closeButton();$("wonderClose").onclick=closePanel;$("wonderJournalHere").onclick=wonderJournalPanel;
 if($("wonderStart"))$("wonderStart").onclick=()=>{st.echoStarted=true;st.steps=[];persist();wonderPanel(g)};
 if($("wonderRoll"))$("wonderRoll").onclick=()=>{wonderDice(g,"roll");wonderPanel(g)};
 if($("wonderHold"))$("wonderHold").onclick=()=>{wonderDice(g,"hold");wonderPanel(g)};
 for(let [attr,action] of [["step",wonderStep],["ring",wonderRotate],["lamp",wonderToggleLamp]])document.querySelectorAll("[data-wonder-"+attr+"]").forEach(b=>b.onclick=()=>{action(g,+b.dataset["wonder"+attr[0].toUpperCase()+attr.slice(1)]);wonderPanel(g)});
 document.querySelectorAll("[data-wonder-die]").forEach(b=>b.onclick=()=>{wonderDice(g,"reroll",+b.dataset.wonderDie);wonderPanel(g)})
}
function wonderJournalPanel(){
 let rec=wonderRecord(),count=Object.keys(rec.entries).length,rooms=Object.keys(rec.rooms).length,games=Object.keys(rec.games).length,html=header("Chronicle of the Deep")+"<div class='profession-banner'><b>"+rooms+" / "+WONDER_DEFS.length+" chambers · "+count+" / "+WONDER_DEFS.length*3+" memories</b><small>"+games+" / "+WONDER_GAMES.length+" chamber games mastered · Shared among all dwarves</small></div><p>Discover ordinary passages and examine three details inside each. Their memories remain in the Chronicle, without granting character power.</p>";
 for(let d of WONDER_DEFS){let seen=rec.rooms[d.id]||0,entries=d.notes.map((n,i)=>rec.entries[d.id+":"+i]?'<p>'+esc(n)+'</p>':"").filter(Boolean);html+="<div class='recipe-card'><strong style='color:"+(seen?d.color:"#918b84")+"'>"+(seen?esc(d.name):"Undiscovered chamber")+"</strong><small>"+(seen?seen+" visits · "+entries.length+" / 3 memories"+(rec.games[d.id]?" · Challenge mastered":""):"0 / 3 memories")+"</small>"+entries.join("")+"</div>"}
 html+="<button id='wonderBack'>"+(wonderGate()?"Back to chamber":"Back to journal")+"</button>";openPanel("wonderJournal",html);closeButton();$("wonderBack").onclick=()=>wonderGate()?wonderPanel():journalPanel()
}
function validWonderSave(s){
 let j=s.home.wonderJournal,isObj=v=>v&&typeof v==="object"&&!Array.isArray(v),count=v=>Number.isSafeInteger(v)&&v>0,ints=(a,n,max)=>Array.isArray(a)&&a.length<=n&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=max);
 if(j!=null&&(!isObj(j)||!isObj(j.entries)||!isObj(j.rooms)||!isObj(j.games)||!Object.entries(j.entries).every(([k,v])=>{let [id,i,...rest]=k.split(":");return !rest.length&&!!WONDER_BY_ID[id]&&/^[0-2]$/.test(i)&&v===true})||!Object.entries(j.rooms).every(([id,n])=>!!WONDER_BY_ID[id]&&count(n))||!Object.entries(j.games).every(([id,n])=>WONDER_GAMES.some(d=>d.id===id)&&count(n))))return false;
 for(let p of Object.values(s.chars))for(let run of [p.run,p.frontier?.run].filter(Boolean))for(let g of run.props.filter(q=>q.type==="guildGate"&&q.kind==="wonder")){
  if(g.passageRewardClaimed!=null&&typeof g.passageRewardClaimed!=="boolean"||!WONDER_BY_ID[g.wonder]||!count(g.wonderSeed)||g.wonderSeed>2147483647||!Number.isInteger(g.wonderVariant)||g.wonderVariant<0||g.wonderVariant>2||g.wonderVisited!=null&&typeof g.wonderVisited!=="boolean"||g.side&&(!g.living&&g.side.enemies.length||g.side.loot.length))return false;
  let st=g.wonderState;if(st==null)continue;if(!isObj(st)||!ints(st.read,3,2)||new Set(st.read).size!==st.read.length||typeof st.solved!=="boolean"||!ints(st.steps,5,3)||!ints(st.rings,3,3)||st.rings.length!==3||!Array.isArray(st.lamps)||st.lamps.length!==4||!st.lamps.every(v=>typeof v==="boolean")||!Number.isSafeInteger(st.diceRound)||st.diceRound<0||typeof st.echoStarted!=="boolean")return false;
  if(st.dice&&(!isObj(st.dice)||![st.dice.a,st.dice.b].every(a=>Array.isArray(a)&&a.length===3&&a.every(n=>Number.isInteger(n)&&n>=1&&n<=6))||!Number.isInteger(st.dice.reroll)||st.dice.reroll<1||st.dice.reroll>6||typeof st.dice.used!=="boolean"||typeof st.dice.done!=="boolean"))return false;
 }
 return true
}
// Pixel-painted chambers: original fixtures and subdued, room-specific floor inlays.
function drawWonderProp(c,p){
 if(p.type==="guildGate"&&p.kind==="wonder"){
  let x=p.ax,y=p.ay;stoneArch(c,x,y,30,30,A11_PALETTES[scene.biome].cap,"#262639",true,1);
  rect(c,x-9,y-22,18,2,"#a58a57");rect(c,x+6,y-12,3,3,"#c8b17b");rect(c,x-11,y+1,22,2,"#8b7756");
  if(p.wonderVisited||p.livingVisited)rect(c,x-2,y-25,4,2,"#b5c5a4");return true;
 }
 if(!["wonderFeature","wonderFixture","wonderLamp"].includes(p.type))return false;
 const x=p.x,y=p.y,v=p.variant||0,art=p.art,d=WONDER_BY_ID[scene.wonder],col=d.color;
 if(["table","chair","barrel","fireplace","shelf","rack","anvil","statue"].includes(art)){
  innFixture(c,{x,y,type:art,variant:v,size:art==="fireplace"?64:art==="table"?52:art==="shelf"?43:35},clock);
 }else{
  c.save();c.translate(Math.round(x),Math.round(y));shadow(c,0,1,art==="orrery"?21:14);
  const box=(a,b,w,h,base)=>{rect(c,a,b,w,h,"#25262a");rect(c,a+1,b+1,w-2,h-2,base);rect(c,a+2,b+2,w-4,2,tone(base,36));rect(c,a+w-3,b+3,2,h-5,tone(base,-24))};
  const rune=(xx,yy,s=1,ink=col)=>{pxLine(c,xx,yy,xx,yy+8*s,ink);pxLine(c,xx,yy,xx+4*s,yy+3*s,ink);pxLine(c,xx+4*s,yy+3*s,xx,yy+5*s,ink)};
  const book=(xx,yy)=>{box(xx-12,yy-9,24,13,"#714c3a");poly(c,[[xx-10,yy-9],[xx,yy-6],[xx+10,yy-9],[xx+10,yy+1],[xx,yy+4],[xx-10,yy+1]],"#bca98e");pxLine(c,xx,yy-6,xx,yy+3,"#675543");for(let j=0;j<3;j++){rect(c,xx-8,yy-5+j*2,6,1,"#88755e");rect(c,xx+2,yy-5+j*2,6,1,"#88755e")}};
  const crystal=(xx,yy,h,w,base)=>{poly(c,[[xx-w,yy],[xx-w,yy-h*.6],[xx-1,yy-h],[xx+w,yy-h*.62],[xx+w,yy],[xx,yy+3]],"#262735");poly(c,[[xx-w+1,yy-1],[xx-w+1,yy-h*.58],[xx-1,yy-h+2],[xx,yy-2]],tone(base,-30));poly(c,[[xx,yy-2],[xx-1,yy-h+2],[xx+w-1,yy-h*.62],[xx+w-1,yy-1]],base);pxLine(c,xx-1,yy-h+3,xx-w+2,yy-h*.59,tone(base,50));rect(c,xx+1,yy-h*.46,2,6,tone(base,38))};
  if(art==="mushroom"){
   for(let [i,[xx,yy,h,w]] of [[-10,-1,18,9],[9,2,14,8],[0,-4,29,14]].entries()){
    let base=["#467e74","#8970ab","#5187a9","#b280a0","#6f9d78"][(v+i)%5];
    rect(c,xx-2,yy-h+6,5,h-4,"#91887c");rect(c,xx-1,yy-h+6,2,h-5,"#d5c5ab");pe(c,xx,yy-h+5,w,6,"#32343d");pe(c,xx,yy-h+3,w,7,base);pe(c,xx-2,yy-h+1,w*.67,4,tone(base,35));rect(c,xx-3,yy-h,2,2,"#e4e1c1");rect(c,xx+4,yy-h+2,2,2,tone(base,65));glow(c,xx,yy-h+4,22,base+"42");
   }
  }else if(art==="crystal"){let b=["#528cad","#8a6cb6","#57a99c","#bd8fc4"][v%4];crystal(-11,1,20,6,b);crystal(10,0,26,6,tone(b,-15));crystal(0,-2,39,9,tone(b,20));glow(c,0,-17,34,b+"55")}
  else if(art==="ghost"){let bob=Math.round(Math.sin(clock*2)*2);c.translate(0,bob);poly(c,[[-13,-1],[-9,-19],[-9,-29],[-4,-35],[5,-35],[10,-28],[10,-18],[15,2],[6,-2],[0,5],[-7,0]],"#6b979895");poly(c,[[-9,-18],[-7,-28],[-2,-32],[5,-30],[7,-20],[3,-13],[-3,-13]],"#afd0cbb0");rect(c,-5,-24,2,2,"#e5eee0");rect(c,3,-24,2,2,"#e5eee0");poly(c,[[-9,-15],[-4,-12],[0,-4],[4,-12],[9,-15],[12,-1],[-10,-1]],"#719c9e94");glow(c,0,-17,29,"#96dec53f")}
  else if(art==="dice"||art==="cup"){box(-17,-11,34,14,"#805c42");if(art==="dice"){for(let [i,[xx,yy]] of [[-11,-15],[1,-12],[10,-19]].entries()){box(xx-4,yy-4,8,8,"#c9baa0");rect(c,xx-1,yy-1,2,2,"#554330");if(i){rect(c,xx-3,yy-3,1,1,"#554330");rect(c,xx+2,yy+2,1,1,"#554330")}}}box(-5,-23,10,15,"#897151");pe(c,0,-23,5,2,"#514434");rect(c,4,-20,4,7,"#b29765")}
  else if(art==="book"){box(-12,-9,24,12,"#625141");book(0,-13)}
  else if(art==="tablet"||art==="runestone"){let h=art==="runestone"?37:25;poly(c,[[-15,0],[-15,-h+8],[-8,-h],[8,-h],[15,-h+8],[15,0]],"#292a30");poly(c,[[-13,-1],[-13,-h+9],[-7,-h+2],[7,-h+2],[13,-h+9],[13,-1]],"#73716d");pxLine(c,-12,-h+9,-6,-h+3,"#b0a492",2);rect(c,-10,-6,20,3,"#4b4a50");for(let i=0;i<3;i++)rune(-8+i*8,-h+10,1,i===v?col:"#c6b494");rect(c,-18,0,36,4,"#37373b")}
  else if(art==="altar"){box(-21,-17,42,19,"#556c72");box(-17,-23,34,8,"#848d84");crystal(0,-22,20,7,"#76b5c1");for(let i=0;i<3;i++)rune(-10+i*8,-14,1,"#b3c6b7")}
  else if(art==="bellows"){box(-18,-11,36,13,"#665342");poly(c,[[-15,-7],[-11,-26],[9,-23],[15,-9]],"#5c3b32");for(let i=0;i<5;i++)pxLine(c,-11,-23+i*3,10,-21+i*3,"#956649",2);pxLine(c,10,-15,22,-20,"#c2a17a",3)}
  else if(art==="trough"){box(-21,-14,42,16,"#73614f");rect(c,-17,-12,34,9,"#203c4a");rect(c,-15,-10,30,2,"#619aab");rect(c,-8,-7,12,1,"#7ec1c7")}
  else if(art==="cart"){box(-20,-17,40,17,"#534f4b");box(-18,-21,36,12,"#956944");rect(c,-15,-18,30,7,"#3a3836");for(let i=0;i<7;i++){let xx=-13+i*4;pe(c,xx,-14-(i%3)*2,4,3,["#626d77","#8c7560","#575b69"][i%3])}for(let xx of [-12,12]){pe(c,xx,0,6,6,"#26282b");pe(c,xx,0,3,3,"#85827b")}}
  else if(art==="signal"){box(-17,-8,34,11,"#696057");for(let i=0;i<3;i++){let xx=-11+i*11;rect(c,xx-1,-29,3,21,"#776859");box(xx-5,-35,10,11,"#363c42");rect(c,xx-2,-33,4,5,["#c56658","#d4b56a","#75b69e"][i]);glow(c,xx,-31,12,["#dc765553","#ffc46e45","#83e4ad45"][i]);pxLine(c,xx,-8,xx+4,-17,"#b69b75",2)}}
  else if(art==="orrery"||art==="starmap"){box(-19,-8,38,13,"#686769");rect(c,-3,-23,6,15,"#ac9369");pe(c,0,-24,19,13,"#302e35");pe(c,0,-24,17,11,"#977e59");pe(c,0,-24,14,9,"#374151");for(let i=0;i<8;i++){let a=i*Math.PI/4;rect(c,Math.cos(a)*13-1,-24+Math.sin(a)*8-1,2,2,"#cab98c")}pxLine(c,-11,-30,11,-18,"#829bb8");pxLine(c,-12,-19,5,-32,"#b6a573");pe(c,0,-24,3,3,"#e4c27f");glow(c,0,-24,24,"#87a9cd28")}
  else if(art==="sarcophagus"){poly(c,[[-16,0],[-16,-24],[-9,-34],[9,-34],[16,-24],[16,0]],"#2e2c2e");poly(c,[[-14,-4],[-14,-24],[-8,-31],[8,-31],[14,-24],[14,-4]],"#777470");rect(c,-11,-22,22,16,"#646362");pxLine(c,-12,-23,-7,-29,"#a59d8e",2);pxLine(c,12,-23,7,-29,"#a59d8e",2);rune(-2,-20,1,"#b8aa89");rect(c,-14,-2,28,2,"#b0a397")}
  else if(art==="lantern"){let i=p.lamp??v%4,st=p.type==="wonderLamp"?wonderGate()?.wonderState:null,lit=p.type!=="wonderLamp"||st?.lamps[i];let b=WONDER_COLORS[i];rect(c,-3,-3,6,5,"#5c5145");rect(c,-1,-14,3,12,"#9d8356");box(-8,-30,16,17,"#716448");rect(c,-5,-27,10,11,lit?b:"#33333a");rect(c,-1,-27,2,11,"#393339");rect(c,-6,-22,12,2,"#393339");if(lit){rect(c,2,-24,2,4,"#f9e3a9");glow(c,0,-22,29,b+"45")}poly(c,[[-9,-30],[0,-36],[9,-30]],"#a38a63");if(p.type==="wonderLamp"){c.font="10px serif";c.textAlign="center";c.fillStyle=b;c.fillText(WONDER_GLYPHS[i],0,11)}}
  c.restore()
 }
 if(p.type==="wonderFeature"){let done=wonderGate()?.wonderState?.read.includes(p.feature),ink=done?"#7a9b86":"#d3bb84";poly(c,[[x,y+5],[x+4,y+8],[x,y+11],[x-4,y+8]],"#29272c");poly(c,[[x,y+6],[x+3,y+8],[x,y+10],[x-3,y+8]],ink)}
 return true
}
function drawWonderFloorDecor(c,s,x0,y0,x1,y1){
 let d=WONDER_BY_ID[s.wonder],layout=d.layout;
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  if(s.map[y*s.W+x]!==1)continue;let xx=x*32,yy=y*32,h=hash(x,y,s.seed);
  if(layout==="grotto"&&y===11&&[5,6,7,17,18,19].includes(x)){for(let j=0;j<32;j+=8){rect(c,xx+j,yy+2,7,28,"#76583e");rect(c,xx+j,yy+3,6,2,"#ae8a5e");rect(c,xx+j+2,yy+7,1,19,"#936e4b")}rect(c,xx,yy+1,32,2,"#b99a6a");rect(c,xx,yy+29,32,2,"#48392f")}
  else if(layout==="rail"&&[7,17].includes(x)&&y>=4&&y<=16){for(let j=0;j<32;j+=10){rect(c,xx+5,yy+j,22,4,"#584738");rect(c,xx+6,yy+j,20,1,"#9b7d5a")}for(let i of [9,21]){rect(c,xx+i,yy,3,32,"#383a3d");rect(c,xx+i,yy,1,32,"#a4a094")}}
  else if(layout==="hall"&&x>=11&&x<=13&&y>=8&&y<=16){rect(c,xx,yy,32,32,"#663e3e");if(x===11||x===13){let a=x===11?xx+2:xx+28;rect(c,a,yy,2,32,"#bd9363");for(let j=2;j<32;j+=8)rect(c,a+(x===11?3:-3),yy+j,2,2,"#9c7655")}if(x===12&&y%2===0){poly(c,[[xx+16,yy+8],[xx+24,yy+16],[xx+16,yy+24],[xx+8,yy+16]],"#976a4f");poly(c,[[xx+16,yy+11],[xx+21,yy+16],[xx+16,yy+21],[xx+11,yy+16]],"#c3a06c")}for(let j=1;j<32;j+=4)rect(c,xx+6,yy+j,20,1,"#79504a35");if(y===8||y===16){let ey=y===8?yy+3:yy+27;rect(c,xx,ey,32,2,"#c09b69");for(let j=2;j<32;j+=5)rect(c,xx+j,ey+(y===8?-3:3),2,3,"#aa805b")}}
  else if(layout==="cross"&&Math.max(Math.abs(x-12),Math.abs(y-11))<=3){let a=Math.hypot(x-12,y-11);if(a>2.4&&a<3.7){poly(c,[[xx+16,yy+4],[xx+25,yy+16],[xx+16,yy+28],[xx+7,yy+16]],"#5a625f");poly(c,[[xx+16,yy+9],[xx+21,yy+16],[xx+16,yy+23],[xx+11,yy+16]],"#a99571")}}
  else if(layout==="garden"&&h>.65){let b=["#486d61","#618c74","#375b53"][Math.floor(h*100)%3];for(let i=0;i<5;i++)rect(c,xx+3+(i*9+Math.floor(h*10))%24,yy+4+(i*7)%23,3,2,b)}
  else if(layout==="crypt"&&x===12&&y<17&&y%2===0){poly(c,[[xx+16,yy+4],[xx+27,yy+16],[xx+16,yy+28],[xx+5,yy+16]],"#73716b");rect(c,xx+15,yy+9,2,14,"#aaa189");rect(c,xx+10,yy+14,12,2,"#aaa189")}
  else if(layout==="forge"&&y<10&&x>=10&&x<=14&&h>.5){pe(c,xx+16,yy+16,10,6,"#3c3535");rect(c,xx+13,yy+13,2,2,"#a56d49")}
  else if(layout==="archive"&&x>=11&&x<=13&&y>=8&&y<=16){rect(c,xx,yy,32,32,d.id==="lamps"?"#3d5352":"#493b55");if(x!==12){rect(c,xx+(x===11?2:28),yy,2,32,"#958373")}if(x===12&&y%2===0){poly(c,[[xx+16,yy+7],[xx+25,yy+16],[xx+16,yy+25],[xx+7,yy+16]],"#96866a");poly(c,[[xx+16,yy+11],[xx+21,yy+16],[xx+16,yy+21],[xx+11,yy+16]],d.id==="lamps"?"#5e8178":"#675575")}for(let j=3;j<30;j+=4)rect(c,xx+5,yy+j,21,1,"#c8ba9d10");if(y===8||y===16)rect(c,xx,yy+(y===8?3:27),32,2,"#958373")}
 }
}
