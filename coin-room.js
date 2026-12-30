"use strict";
// Fate's Table: entirely fictional, earned in-game coin. An independent floor
// roll, one honest wager per room, and the wager lives on the saved parent gate.
const COIN_ROOM_NAME="The Gilded Veil", COIN_ROOM_RATE=.10;
GUILD_PROP_TYPES.push("coinSeat","coinDecor");

function coinFloorRoll(seed,floor){return rng((seed^Math.imul(floor+17,0x735a8b21)^0xa121d5ff)>>>0)()}
function addCoinRoom(s,packed){
 if(packed||s.home||s.secretKind||s.arena||coinFloorRoll(s.seed,s.floor)>=chaosHiddenRate(s,COIN_ROOM_RATE))return;
 const rand=rng((s.seed^0xba43ef29)>>>0),reachable=dungeonReachable(s),boss=guardianRoom(s);
 const legal=p=>reachable.has(Math.floor(p.y/32)*s.W+Math.floor(p.x/32))&&dist(p,s.start)>120&&!pointInRoom(p,boss)&&s.props.every(q=>q.used||dist(q,p)>(q.type==="guildGate"?72:q.type==="stairs"?65:35))&&s.enemies.every(e=>e.dead||dist(e,p)>36);
 let spots=s.architecture.filter(a=>["door","niche"].includes(a.type)).map(a=>({x:a.x,y:a.y+17,ax:a.x,ay:a.y,arch:a.type,added:false})).filter(legal);
 if(!spots.length){
  for(let y=2;y<s.H-2;y++)for(let x=2;x<s.W-2;x++){
   if(s.map[y*s.W+x]!==1||s.map[(y-1)*s.W+x]!==2)continue;
   let p={x:x*32+16,y:y*32+16,ax:x*32+16,ay:y*32-1,arch:"door",added:true};
   if(legal(p)&&s.architecture.every(a=>dist(a,{x:p.ax,y:p.ay})>33))spots.push(p);
  }
 }
 if(!spots.length)return;let p=spots[Math.floor(rand()*spots.length)];
 s.props.push({...p,id:"guildGate-coin-room",type:"guildGate",kind:"wonder",wonder:"dice",wonderSeed:Math.floor(rand()*2147483646)+1,wonderVariant:0,coinRoom:true});
 if(p.added)s.architecture.push({type:p.arch,x:p.ax,y:p.ay,variant:0});
}
function coinGate(){return scene?.coinRoom&&secretParent?.props.find(p=>p.id===scene.gateId&&p.coinRoom)}
function coinPrompt(p){
 if(p.type==="guildGate"&&p.coinRoom)return p.wager?"Return to the Gilded Veil":"Enter the Gilded Veil";
 if(p.type==="coinSeat")return "Sit at the coin table";
 return "";
}
function coinPoint(x,y){return {x:x*32+16,y:y*32+16}}
function buildCoinScene(parent,g){
 const W=19,H=18,map=new Uint8Array(W*H),props=[],rooms=[],point=coinPoint;
 const carve=(x,y,w,h)=>{rooms.push({x,y,w,h});for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[j*W+i]=1};
 const put=(id,type,x,y,extra={})=>props.push({id,type,...point(x,y),...extra});
 carve(3,3,13,11);carve(8,13,3,3);
 let floor=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!floor[y*W+x]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>floor[(y+dy)*W+x+dx]===1)))map[y*W+x]=2;
 put("return","guildExit",9,15);
 put("dealer","coinDecor",9,6.9,{art:"dealer"});
 put("wager-table","coinDecor",9,8,{art:"table"});
 put("seat","coinSeat",9,9.2,{art:"seat"});
 for(let [i,[x,y]] of [[4,4],[14,4],[4,12],[14,12],[7,13],[11,13]].entries())put("torch-"+i,"torch",x,y);
 for(let [i,[x,y,art]] of [[5,6,"barrel"],[13,6,"shelf"],[5,10,"chair"],[13,10,"chair"],[9,3.8,"fireplace"]].entries())put("fixture-"+i,"coinDecor",x,y,{art,variant:i});
 return {W,H,map,props,rooms,enemies:[],loot:[],seen:new Set((g.side?.seen||[]).filter(i=>i>=0&&i<W*H)),biome:0,start:point(9,14),floor:parent.floor,seed:g.wonderSeed,home:false,bossDead:false,secretKind:"wonder",gateId:g.id,wonder:"dice",coinRoom:true,architecture:[]};
}
function coinSolid(x,y,r){
 return !!scene?.coinRoom&&scene.props.some(p=>p.type==="coinDecor"&&Math.abs(x-p.x)<(p.art==="table"?28:p.art==="dealer"?10:18)+r*.7&&Math.abs(y-p.y+4)<(p.art==="table"?17:p.art==="dealer"?7:12)+r*.65);
}
function coinInteract(p){
 if(p.type!=="coinSeat"||!coinGate())return false;
 if(dist(p,player)>52)return true;
 player.x=p.x;player.y=p.y;player.dir=0;phase=0;coinPanel();return true;
}
function coinCurrent(g){return g&&g===coinGate()&&panel==="coin"&&scene.props.some(p=>p.type==="coinSeat"&&dist(p,player)<16)}
function coinScore(st){return st.tosses.reduce((n,t)=>n+(t.pick===t.face?1:0),0)}
function coinResult(st){let wins=coinScore(st),losses=st.tosses.length-wins;return wins>=2?"won":losses>=2?"lost":"playing"}
function coinMaxStake(){return Math.max(0,Math.min(player.gold,Number.MAX_SAFE_INTEGER-player.gold,Math.floor(Number.MAX_SAFE_INTEGER/2)))}
function coinBegin(g,stake){
 if(!coinCurrent(g)||g.wager||!Number.isSafeInteger(stake)||stake<1||stake>coinMaxStake())return false;
 let gold=player.gold;player.gold-=stake;g.wager={stake,tosses:[],result:"playing"};
 if(!persist()){delete g.wager;player.gold=gold;notify("Could not save the wager. No coin was taken.");return false}
 return true;
}
function coinToss(g,pick,random=Math.random){
 if(!coinCurrent(g)||!g.wager||g.wager.result!=="playing"||!["heads","tails"].includes(pick)||g.wager.tosses.length>=3)return false;
 let st=g.wager,gold=player.gold,face=random()<.5?"heads":"tails";st.tosses.push({pick,face});st.result=coinResult(st);
 if(st.result==="won"){
  // No Gold Find modifier: payout is exactly twice the stake.
  if(!Number.isSafeInteger(player.gold+st.stake*2)){st.tosses.pop();st.result="playing";notify("Coin purse is too full. Spend some currency first.");return false}
  player.gold+=st.stake*2;
 }
 if(!persist()){player.gold=gold;st.tosses.pop();st.result="playing";notify("Could not save the toss. Wager remains active.");return false}
 return true;
}
function coinPanel(g=coinGate()){
 if(!g||g!==coinGate())return;
 let st=g.wager,win=st?coinScore(st):0,loss=st?st.tosses.length-win:0;
 let html=header(COIN_ROOM_NAME)+'<p class="living-dialogue">A hooded stranger turns a worn gold coin between gloved fingers. “Two correct calls, and I pay double your stake. Two misses, and the stake is mine.”</p><div class="coin-wallet"><span>Your coin</span><b>'+coin(player.gold)+'</b></div>';
 if(!st){
  const max=coinMaxStake();
  html+='<p class="coin-dim">One wager in this room. Only in-game currency. Each toss is equally likely to land heads or tails. Win two of three, receive twice your stake; lose two and receive nothing.</p><label class="coin-wager-input">Stake (in copper)<input id="coinStake" type="number" inputmode="numeric" min="1" max="'+max+'" step="1" value="'+(max?Math.max(1,Math.floor(max*.25)):0)+'" aria-label="Wager amount in copper" '+(!max?'disabled':'')+'></label><div class="coin-presets"><button id="coinQuarter" '+(!max?'disabled':'')+'>25%</button><button id="coinHalf" '+(!max?'disabled':'')+'>50%</button><button id="coinAll" '+(!max?'disabled':'')+'>All</button></div><button class="primary" id="coinBegin" '+(!max?'disabled':'')+'>Place wager</button><p class="coin-dim" id="coinError">'+(!max?'No coin available to wager.':'')+'</p>';
 }else{
  html+='<div class="coin-wallet"><span>Locked stake</span><b>'+coin(st.stake)+'</b></div><div class="coin-rounds">';
  for(let i=0;i<3;i++){let t=st.tosses[i];html+='<div class="coin-round '+(t?t.pick===t.face?'win':'loss':'')+'">Toss '+(i+1)+'<b>'+(!t?'—':t.face==="heads"?'H':'T')+'</b>'+(!t?st.result==="playing"?'Waiting':'Not needed':t.pick===t.face?'Correct':'Missed')+'</div>'}
  html+='</div><div class="coin-wallet"><span>'+win+' correct</span><span>'+loss+' missed</span></div>';
  if(st.result==="playing")html+='<p>Call the next toss.</p><div class="coin-picks"><button id="coinHeads">Heads</button><button id="coinTails">Tails</button></div><p class="coin-dim" id="coinError">Your stake and tosses are saved. You can leave and resume here while this floor remains available. Leaving the floor before finishing may forfeit your stake.</p>';
  else html+='<div class="coin-result"><b>'+ (st.result==="won"?"You won!":"The stranger wins.")+'</b>'+ (st.result==="won"?"Payout: "+coin(st.stake*2)+" · Profit: "+coin(st.stake):"Lost stake: "+coin(st.stake))+'</div><p class="coin-dim">The stranger will not accept another wager on this floor.</p>';
 }
 html+='<div class="foot"><button id="coinStand">Stand up</button><button id="coinLeave">Return to dungeon</button></div>';
 openPanel("coin",html);closeButton();
 $("coinStand").onclick=closePanel;$("coinLeave").onclick=()=>{closePanel();exitGuildGate()};
 if(!st){
  for(let [id,f] of [["coinQuarter",.25],["coinHalf",.5],["coinAll",1]])$(id).onclick=()=>{$("coinStake").value=String(Math.max(1,Math.floor(coinMaxStake()*f)))};
  $("coinBegin").onclick=()=>{let amount=Number($("coinStake").value);if(coinBegin(g,amount))coinPanel(g);else $("coinError").textContent="Choose a whole copper amount within your available purse, and ensure your save is writable."};
 }else if(st.result==="playing"){
  for(let [id,pick] of [["coinHeads","heads"],["coinTails","tails"]])$(id).onclick=()=>{if(coinToss(g,pick))coinPanel(g);else if($("coinError"))$("coinError").textContent="Unable to save the toss. Your stake remains locked."}
 }
}
function validCoinSave(s){
 for(let p of Object.values(s.chars||{}))for(let run of [p.run,p.frontier?.run].filter(Boolean)){
  let gates=run.props.filter(g=>g.coinRoom!=null||g.wager!=null);if(gates.length>1)return false;
  for(let g of gates){
   if(g.coinRoom!==true||g.type!=="guildGate"||g.kind!=="wonder"||g.wonder!=="dice"||g.id!=="guildGate-coin-room"||g.living||g.side?.enemies?.length||g.side?.loot?.length)return false;
   let st=g.wager;if(st==null)continue;
   if(!st||!Number.isSafeInteger(st.stake)||st.stake<1||st.stake>Math.floor(Number.MAX_SAFE_INTEGER/2)||!Array.isArray(st.tosses)||st.tosses.length>3||!st.tosses.every(t=>t&&["heads","tails"].includes(t.pick)&&["heads","tails"].includes(t.face))||st.result!==coinResult(st)||st.tosses.length===3&&coinResult({tosses:st.tosses.slice(0,2)})!=="playing")return false;
  }
 }
 return true;
}
function drawCoinExit(c,p){
 let x=p.x,y=p.y;rect(c,x-22,y-9,44,20,"#29242a");rect(c,x-20,y-7,40,16,"#726653");
 for(let i=0;i<4;i++){rect(c,x-18,y-6+i*4,36,2,i%2?"#978369":"#a39172")}
 poly(c,[[x-7,y-1],[x+7,y-1],[x,y+7]],"#ead0a0")
}
function drawCoinProp(c,p){
 if(p.type==="guildGate"&&p.coinRoom){
  drawWonderProp(c,p);rect(c,p.ax-4,p.ay-23,8,8,"#604623");rect(c,p.ax-2,p.ay-22,4,6,"#d5b36d");rect(c,p.ax-1,p.ay-21,1,4,"#76512d");return true;
 }
 if(p.type!=="coinDecor"&&p.type!=="coinSeat")return false;
 let x=p.x,y=p.y;
 if(p.art==="dealer"){
  // Hood, hidden face, broad cloak, seated shoulders and brass clasp.
  c.save();c.translate(Math.round(x),Math.round(y));shadow(c,0,3,16);
  poly(c,[[-16,2],[-18,-12],[-10,-23],[10,-23],[18,-12],[16,2]],"#20202a");
  poly(c,[[-15,1],[-13,-14],[-8,-19],[-3,-7],[-5,2]],"#49404d");
  poly(c,[[5,2],[3,-7],[8,-19],[13,-14],[15,1]],"#39323d");
  poly(c,[[-11,-24],[-8,-39],[0,-43],[8,-39],[11,-24],[7,-17],[-7,-17]],"#24202b");
  poly(c,[[-9,-25],[-6,-38],[0,-40],[6,-37],[8,-25]],"#625248");
  poly(c,[[-6,-30],[0,-35],[6,-30],[5,-21],[-5,-21]],"#15171c");
  rect(c,-3,-27,2,1,"#cfb68d");rect(c,2,-27,2,1,"#cfb68d");rect(c,-2,-16,4,4,"#b3945e");
  rect(c,-17,-3,7,5,"#92705a");rect(c,10,-3,7,5,"#92705a");c.restore();return true;
 }
 if(p.art==="table"){
  innFixture(c,{x,y,type:"table",variant:2,size:62},clock);for(let [dx,dy] of [[-6,-16],[0,-14],[5,-17]]){ellipse(c,x+dx,y+dy,3.5,2.5,"#9e773e");rect(c,x+dx-1,y+dy-1,3,1,"#f3d48a")}return true;
 }
 innFixture(c,{x,y,type:p.art==="seat"?"chair":p.art,variant:p.variant||0,size:p.art==="fireplace"?58:34},clock);
 return true;
}
function drawCoinFloor(c,s){
 const x=coinPoint(9,8).x,y=coinPoint(9,8).y;
 // Floor runner, brass edge and inset diamond motifs; never a collision layer.
 const left=x-48,top=y-68,w=96,h=168;
 rect(c,left,top,w,h,"#382b32");rect(c,left+3,top+3,w-6,h-6,"#725047");rect(c,left+7,top+7,w-14,h-14,"#56333e");rect(c,left+10,top+10,w-20,h-20,"#42323a");
 for(let yy=top+19;yy<top+h-10;yy+=23){for(let xx of [left+8,left+w-8])poly(c,[[xx,yy-5],[xx+3,yy],[xx,yy+5],[xx-3,yy]],"#a78758")}
 for(let yy of [top+22,top+h-22]){poly(c,[[x,yy-11],[x+13,yy],[x,yy+11],[x-13,yy]],"#93744d");poly(c,[[x,yy-6],[x+7,yy],[x,yy+6],[x-7,yy]],"#56333e")}
}
