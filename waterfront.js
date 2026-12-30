"use strict";
// Permanent discoveries extend the established Hearth catalogue without changing
// any existing IDs, loot rolls, book collections or architect placements.
const WATER_LILIES=[],WATER_BOATS=[];
const WATER_LILY_STYLES=[
 ['Reedbank','#527343','#b1b57b',0],['Ivoryveil','#65834a','#eee2bd',1],
 ['Azurebloom','#397d68','#8acddd',2],['Amethyst Lotus','#547c61','#c38dc9',4],
 ['Sunspire Lotus','#628b4e','#e9b859',6]
];
const WATER_LILY_NAMES=['Dawn','Mist','Brook','Fern','Star','Moon'];
for(let t=0;t<5;t++)for(let j=0;j<6;j++){
 let [name,leaf,bloom,rarity]=WATER_LILY_STYLES[t];
 WATER_LILIES.push(archAdd({name:WATER_LILY_NAMES[j]+' '+name+' Lily Pad',type:'waterLily',wing:'garden',archKind:'lily',rarity,variant:t*6+j,leaf,bloom}))
}
const WATER_BOAT_DESIGNS=[
 ['The Reedskiff',0,.04,'#a67a4d','#68482e','#c8a577',77,35,18],
 ['Copper Oar',1,.024,'#956343','#5d4131','#b98c51',80,38,19],
 ['Frostwake',2,.012,'#527c88','#304957','#a7c7c6',83,40,20],
 ['Night of Runes',4,.0065,'#64536f','#392d49','#b29ad0',86,41,21],
 ['The Golden Swan',6,.0035,'#986b37','#593d2a','#e3bf72',89,44,22]
];
for(let i=0;i<WATER_BOAT_DESIGNS.length;i++){
 let [name,rarity,rate,wood,dark,trim,speed,length,width]=WATER_BOAT_DESIGNS[i];
 WATER_BOATS.push(archAdd({name,type:'rowboat',wing:'garden',archKind:'boat',variant:i,rarity,rate,wood,dark,trim,speed,length,width}))
}
const WATER_LILY_RATE=.22,WATER_LILY_EXTRA=.08,WATER_NAV_H=80*32;
const ROW_DOCK_Y=1210;
function addWaterFinds(s,packed){
 if(packed||s.home||s.secretKind)return;
 let rand=rng(s.seed^0x274cb231),owned=new Set(save.home.decor),finds=[];
 for(let chance of [WATER_LILY_RATE,WATER_LILY_EXTRA]){
  if(rand()>=chance)continue;let available=WATER_LILIES.filter(d=>!owned.has(d.id));if(!available.length)continue;
  let w=d=>d.rarity>=6?.20:d.rarity>=4?.38:d.rarity>=2?.65:1,total=available.reduce((n,d)=>n+w(d),0),a=rand()*total,d=available.find(d=>(a-=w(d))<=0)||available.at(-1);finds.push(d);owned.add(d.id)
 }
 for(let d of WATER_BOATS)if(rand()<d.rate&&!owned.has(d.id))finds.push(d);
 if(!finds.length)return;
 let positions=[];
 for(let k of dungeonReachable(s)){let x=k%s.W,y=Math.floor(k/s.W),p={x:x*32+16,y:y*32+16};
  if(dist(p,s.start)>130&&s.rooms.some((r,i)=>i>0&&r!==s.rooms.at(-1)&&x>r.x&&x<r.x+r.w-1&&y>r.y&&y<r.y+r.h-1)&&s.props.every(q=>q.used||dist(p,q)>40)&&s.enemies.every(e=>e.dead||dist(e,p)>36)&&s.architecture.every(q=>dist(q,p)>28))positions.push(p)
 }
 for(let d of finds){if(!positions.length)break;let p=positions[Math.floor(rand()*positions.length)];s.props.push({...p,type:'decor',decor:d.id,id:'water-find-'+d.id,used:false});positions=positions.filter(q=>dist(p,q)>48)}
}
function rowDockSpec(){
 let y=ROW_DOCK_Y,bank=streamBank(y,-1);
 return {x:Math.round(bank-32),y,left:Math.round(bank-20),right:Math.round(bank+83),half:18,launchX:Math.round(bank+113),launchY:y}
}
function rowDockDeck(s,x,y,pad=0){let d=s?.rowDock;return !!d&&x>=d.left-pad&&x<=d.right+pad&&Math.abs(y-d.y)<=d.half+pad}
function rowDockReserved(s,x,y,pad=0){let d=s?.rowDock;return !!d&&x>=d.x-63-pad&&x<=d.right+28+pad&&Math.abs(y-d.y)<=d.half+24+pad}
function rowDockMooring(i){
 let d=rowDockSpec(),b=d.left+20;
 return [{x:b+30,y:d.y-32,angle:0},{x:b+77,y:d.y-33,angle:0},{x:b+44,y:d.y+33,angle:0},{x:b+94,y:d.y+36,angle:0},{x:b+113,y:d.y,angle:Math.PI/2}][i]
}
// Stable 30 lily locations: six at each broad pool and six along the
// branching canal. Interleave locations so early finds decorate the whole pond.
let waterLilyLocations=null;
function lilyPoints(s){
 if(waterLilyLocations)return waterLilyLocations;
 let ranges=[[100,350],[515,790],[1130,1590],[1840,2430]],clusters=[];
 for(let [i,[a,b]] of ranges.entries()){
  let list=[];
  for(let j=0;j<6;j++){
   let y=a+(b-a)*(j+.5)/6,side=j%2?1:-1,x=streamBank(y,side)-side*(19+hash(i,j,141)*25);
   let q={x,y};if(!fishWaterPoint(x,y,14,WATER_NAV_H)||rowDockReserved(s,x,y,35)||s.river.bridges.some(z=>bridgeIn(z,x,y,20))){
    let options=[];for(let yy=y-34;yy<=y+34;yy+=7)for(let inset=18;inset<=70;inset+=8){let xx=streamBank(yy,side)-side*inset;if(fishWaterPoint(xx,yy,14,WATER_NAV_H)&&!rowDockReserved(s,xx,yy,35)&&!s.river.bridges.some(z=>bridgeIn(z,xx,yy,20)))options.push({x:xx,y:yy})}
    q=options[0]||{x:streamCenter(y),y}
   }
   list.push(q)
  }clusters.push(list)
 }
 let canal=[];for(let [i,x] of [820,960,1110,1550,1730,1880].entries()){let side=i%2?1:-1,y=canalBank(x,side)-side*22;canal.push({x,y})}clusters.push(canal);
 let all=[];for(let j=0;j<6;j++)for(let i=0;i<5;i++)all.push({...clusters[i][j],angle:hash(i,j,833)*Math.PI*2});
 return waterLilyLocations=all
}
function addWaterfront(s){
 if(!s.homestead)return s;
 s.rowDock=rowDockSpec();
 // Clear only natural brush immediately on the landing; never move furnishings.
 s.props=s.props.filter(p=>!(p.type.startsWith('homestead')&&rowDockReserved(s,p.x,p.y,Math.min(p.radius||p.size||0,20))));
 // A dock prop anchors Interact, protected placement and the minimap marker.
 s.props.push({id:'rune-row-dock',type:'rowDock',name:'Rune-water dock',x:s.rowDock.x,y:s.rowDock.y,fw:0,fd:0,archFixed:true});
 s.waterLilies=lilyPoints(s);return s
}
function nearRowDock(){
 if(!scene?.homestead||!scene.rowDock||!player||current!=='home'||rowBoatActive())return false;
 let d=scene.rowDock;return Math.abs(player.y-d.y)<38&&player.x>=d.x-34&&player.x<=d.right+12
}
let rowBoatMode=null;
function rowBoatActive(){return !!(rowBoatMode&&rowBoatMode.scene===scene&&(scene?.homestead&&current==='home'||scene?.lake&&current==='lake')&&player)}
function boatDockPanel(){
 if(!nearRowDock()||architectActive())return;
 let n=WATER_BOATS.filter(d=>save.home.decor.includes(d.id)).length;
 let html=header('Rune-water dock')+'<p>Take a discovered rowboat out onto the personal fish pond. Use your movement pad to row; Return to dock brings the boat home.</p><div class="item"><strong>'+n+' / 5 boats discovered</strong></div>';
 html+=WATER_BOATS.map(d=>{let owned=save.home.decor.includes(d.id);return '<div class="item boat-row"><canvas width="82" height="48" data-row-preview="'+d.variant+'"></canvas><div><strong style="color:'+RARITIES[d.rarity][1]+'">'+esc(d.name)+'</strong><small>'+RARITIES[d.rarity][0]+' · '+(owned?'Moored at the dock':'Not yet discovered')+'</small></div>'+(owned?'<button data-row-board="'+d.variant+'">Board</button>':'<small>Locked</small>')+'</div>'}).join('');
 if(!n)html+='<p class="muted">Search hidden finds in the dungeon to earn a boat. The dock is ready for your first discovery.</p>';
 openPanel('rowdock',html);closeButton();
 document.querySelectorAll('[data-row-board]').forEach(b=>b.onclick=()=>{let n=Number(b.dataset.rowBoard);if(rowBoatBoard(n))closePanel()});
 document.querySelectorAll('[data-row-preview]').forEach(b=>drawRowboat(b.getContext('2d'),WATER_BOATS[+b.dataset.rowPreview],41,25,0,0,false,false))
}
function boatFit(d,x,y,angle){
 if(!fishWaterPoint(x,y,d.width*.5+2,WATER_NAV_H))return false;
 // Check both ends of the hull as well as its centre. Avoid clipping the
 // irregular banks; bridges are overhead and intentionally traversable.
 let axial=d.length*.5-d.width*.5,dx=Math.cos(angle)*axial,dy=Math.sin(angle)*axial,r=d.width*.5+1;
 return fishWaterPoint(x+dx,y+dy,r,WATER_NAV_H)&&fishWaterPoint(x-dx,y-dy,r,WATER_NAV_H)
}
function boatHullSamples(d,x,y,a){let n=Math.max(0,d.length*.5-d.width*.5),dx=Math.cos(a)*n,dy=Math.sin(a)*n;return [[x,y],[x+dx,y+dy],[x-dx,y-dy]]}
function boatTravelFit(d,x,y,a){
 if(scene?.lake)return lakeBoatFit(d,x,y,a);
 if(!boatFit(d,x,y,a))return false;
 let pts=boatHullSamples(d,x,y,a),dock=scene?.rowDock;
 if(dock&&pts.some(([x,y])=>rowDockDeck(scene,x,y,d.width*.5+1)))return false;
 for(let b of WATER_BOATS){if(b===d||!save.home.decor.includes(b.id))continue;let p=rowDockMooring(b.variant);if(Math.hypot(x-p.x,y-p.y)>55)continue;let r=(d.width+b.width)*.5+1,other=boatHullSamples(b,p.x,p.y,p.angle);if(pts.some(([x,y])=>other.some(([xx,yy])=>Math.hypot(x-xx,y-yy)<r)))return false}
 return true
}
function rowBoatBoard(i){
 if(!Number.isInteger(i)||!nearRowDock()||architectActive()||rowBoatActive())return false;
 let d=WATER_BOATS[i];if(!d||!save.home.decor.includes(d.id))return false;
 let m=rowDockMooring(i);
 if(!boatTravelFit(d,m.x,m.y,m.angle))m={x:scene.rowDock.launchX,y:scene.rowDock.launchY,angle:0};
 if(!boatTravelFit(d,m.x,m.y,m.angle))return false;
 releaseBlock();cancelFishing('');endRest();cast=null;dash=null;strike=null;attackHeld=false;keys={};clearWalkPad();phase=0;
 if(pet){pet.x=scene.rowDock.x-16;pet.y=scene.rowDock.y+12}
 rowBoatMode={scene,boat:i,angle:m.angle,stroke:0,rowing:false};player.x=m.x;player.y=m.y;player.dir=2;syncWaterfrontUI();persist();notify('Aboard '+d.name+' — use movement to row',2);return true
}
function rowBoatSafePosition(){let d=scene.rowDock;return {x:d.x,y:d.y}}
function rowBoatReturn(quiet=false){
 if(!rowBoatMode)return false;
 if(scene?.lake){if(!quiet){lakeUseHearthstone();return true}rowBoatMode=null;return true}
 if(rowBoatActive()){
  let p=rowBoatSafePosition();player.x=p.x;player.y=p.y;player.dir=2;if(pet){pet.x=p.x-17;pet.y=p.y+10}phase=0;clearWalkPad();keys={};attackHeld=false;
 }
 rowBoatMode=null;syncWaterfrontUI();if(!quiet){persist();notify('Boat moored at the Rune-water dock',2)}return true
}
function rowBoatTick(dt,dx,dy,mag){
 if(!rowBoatActive())return false;
 let m=rowBoatMode,d=WATER_BOATS[m.boat];m.rowing=false;phase=0;
 if(mag<.08)return true;if(cast){cast=null;notify('Hearthstone cancelled')};
 let target=Math.atan2(dy,dx),angleDiff=Math.atan2(Math.sin(target-m.angle),Math.cos(target-m.angle)),turn=clamp(angleDiff,-dt*7,dt*7),a=m.angle+turn;
 if(boatTravelFit(d,player.x,player.y,a))m.angle=a;
 let step=d.speed*(scene.lake?1.95*(d.variant===1?1.08:d.variant===4?1.12:1):1)*Math.min(1,mag)*Math.min(.05,dt),x=player.x,y=player.y,vx=dx/mag*step,vy=dy/mag*step;
 // Slide along a bank instead of catching on it; direction and position
 // remain legal even when the joystick points perpendicular into a shore.
 if(boatTravelFit(d,x+vx,y+vy,m.angle)){player.x+=vx;player.y+=vy}
 else{if(boatTravelFit(d,x+vx,y,m.angle))player.x+=vx;if(boatTravelFit(d,player.x,y+vy,m.angle))player.y+=vy}
 let moved=Math.hypot(player.x-x,player.y-y);m.rowing=moved>.01;if(m.rowing)m.stroke+=dt;return true
}
function syncWaterfrontUI(){
 let active=rowBoatActive(),root=$('game');if(!root)return;root.classList.toggle('rowboat-mode',active);
 let panel=$('boatDockControls');if(panel)panel.hidden=!active;
 if(active){$('boatName').textContent=WATER_BOATS[rowBoatMode.boat].name;$('interact').querySelector('small').textContent='Moor';$('nearby').textContent='Row with movement • Return to dock anytime';$('depth').textContent=scene.lake?lakeDepthLabel():'Rune-water · '+RARITIES[WATER_BOATS[rowBoatMode.boat].rarity][0]+' vessel'}
 else if(nearRowDock()&&!architectActive())$('nearby').textContent='Interact • Rune-water dock';lakeBoatPrompt();
}
function waterfrontHearthSummary(){
 let n=WATER_LILIES.filter(d=>save.home.decor.includes(d.id)).length,b=WATER_BOATS.filter(d=>save.home.decor.includes(d.id)).length;
 return '<div class="item"><div><strong>Rune-water waterfront</strong><small>'+n+' / 30 lily pads · '+b+' / 5 rowboats. Walk to the dock on the west bank of the central pool, south of the middle east-west bridge.</small></div></div>'
}
// Original compact shaded pixel art. Pads form cut leaves rather than circles,
// with stems, branching veins, flower petals and small reflected highlights.
function drawLilyPad(c,d,x,y,angle=0,time=0,scale=1){
 let v=d.variant,s=1+(v%3)*.13;
 c.save();c.translate(x,y+Math.sin(time*.8+v)*.8);c.rotate(angle);c.scale(scale*s,scale*s);
 ellipse(c,1,2,10,6,'#15383b70');let points=[[-9,-2],[-7,-6],[0,-8],[7,-6],[10,-2],[9,3],[5,7],[-3,7],[-8,4],[-9,1],[-2,0]];
 poly(c,points,'#263e36');poly(c,points.map(([a,b])=>[a*.87,b*.84]),d.leaf);
 poly(c,[[-7,-2],[-5,-5],[0,-6],[3,-5],[-2,-1]],tone(d.leaf,25));
 c.strokeStyle=tone(d.leaf,30);c.lineWidth=.7;for(let [a,b] of [[-5,-4],[2,-6],[7,-3],[7,3],[2,6],[-5,3]]){c.beginPath();c.moveTo(-1,0);c.lineTo(a,b);c.stroke()}
 if(v%3!==0||d.rarity>=4){
  let fx=3,fy=-2,petal=d.bloom,dark=tone(petal,-33),light=tone(petal,28);
  for(let k=0;k<6;k++){let a=k*Math.PI/3;poly(c,[[fx,fy],[fx+Math.cos(a-.52)*2.6,fy+Math.sin(a-.52)*2.6],[fx+Math.cos(a)*5,fy+Math.sin(a)*5],[fx+Math.cos(a+.52)*2.7,fy+Math.sin(a+.52)*2.7]],k%2?petal:dark)}
  rect(c,fx-1,fy-1,3,3,'#ddac58');rect(c,fx,fy-1,1,1,light)
 }
 c.restore()
}
function drawRowboat(c,d,x,y,angle,t,occupied=false,rowing=false){
 if(!d)return;let L=d.length/2,W=d.width/2,wood=d.wood,dark=d.dark,trim=d.trim,v=d.variant,bob=occupied?Math.sin(t*2.5)*.55:Math.sin(t*1.4+v)*.5;
 c.save();c.translate(Math.round(x),Math.round(y+bob));c.rotate(angle);
 // Wake and moving oar ripples stay behind the hull.
 if(occupied&&rowing){c.strokeStyle='#b3dad56d';c.lineWidth=1;for(let i=0;i<3;i++){let q=-L-3-i*6;c.beginPath();c.moveTo(q,-W*.75-i*1.6);c.lineTo(q-8,0);c.lineTo(q,W*.75+i*1.6);c.stroke()}}
 ellipse(c,0,2,L+2,W+2,'#132f376f');
 let shape=v===0?[[-L,-W*.65],[-L,W*.65],[-L*.55,W],[L*.4,W],[L,0],[L*.4,-W],[-L*.55,-W]]:[[-L,0],[-L*.63,W*.83],[-L*.13,W],[L*.5,W*.85],[L,0],[L*.5,-W*.85],[-L*.13,-W],[-L*.63,-W*.83]];
 poly(c,shape,'#29282c');poly(c,shape.map(([a,b])=>[a*.93,b*.88]),trim);poly(c,shape.map(([a,b])=>[a*.83,b*.67]),dark);
 for(let j=0;j<3;j++){let yy=(j-1)*W*.36;rect(c,-L*.65,yy,L*1.3,Math.max(1,W*.34),tone(wood, j===1?6:-12));rect(c,-L*.65,yy,L*1.3,1,tone(wood,26))}
 for(let xx of [-L*.46,L*.29]){rect(c,xx-2,-W*.64,5,W*1.28,'#322b2b');rect(c,xx-2,-W*.64,4,W*1.28,wood);rect(c,xx-2,-W*.64,1,W*1.28,tone(wood,36))}
 for(let side of [-1,1]){
  if(v>0)for(let j=0;j<4;j++){let xx=-L*.55+j*L*.36;rect(c,xx,side*(W*.79)-.5,1,1,trim)}
  if(v>=2){let col=v===2?'#b4d9e2':v===3?'#ae8cdf':'#f5d18a';rect(c,L*.39,side*W*.66-1,3,2,col);if(v>=3)for(let k=0;k<2;k++){let xx=-L*.3+k*8;rect(c,xx-1,side*W*.85-1,3,2,col)}}
 }
 // Articulated paired oars, with different strokes during motion.
 let sweep=occupied&&rowing?Math.sin(t*6.5)*.65:-.25;
 for(let side of [-1,1]){
  c.save();c.translate(0,side*W*.68);c.rotate(side*sweep);let reach=occupied?W+8:W*.85;
  rect(c,-1,side===-1?-reach:0,2,reach,'#573d2a');rect(c,-.5,side===-1?-reach:0,1,reach,tone(wood,34));
  let yy=side===-1?-reach-3:reach-1;rect(c,-2,yy,5,5,'#47362b');rect(c,-1,yy+1,3,4,trim);c.restore()
 }
 if(v===4){poly(c,[[L-4,-3],[L+3,-3],[L+6,0],[L+3,3],[L-4,3]],'#634327');poly(c,[[L-3,-2],[L+3,-2],[L+5,0],[L+3,2],[L-3,2]],trim);rect(c,L+2,-1,1,1,'#ffffbf')}
 c.restore();
 if(occupied){let yy=y+bob+2;c.save();c.beginPath();c.rect(x-18,yy-37,36,34);c.clip();heroDwarf(c,x,yy+6,cl,player.dir,0,0,save.settings.cloak);c.restore();rect(c,x-7,yy-3,5,4,'#44392e');rect(c,x+2,yy-3,5,4,'#44392e')}
}
function drawRowDock(c,s){
 let d=s.rowDock;if(!d)return;let x=d.left,w=d.right-x,y=d.y,h=d.half*2;
 rect(c,x-3,y-d.half-3,w+9,h+9,'#26382e80');rect(c,x,y-d.half,w,h,'#483b2f');
 for(let i=0;i<w;i+=6){let col=tone('#9a774f',Math.floor(hash(i,y,771)*26)-13),ww=Math.min(5,w-i);rect(c,x+i,y-d.half+2,ww,h-4,col);rect(c,x+i,y-d.half+2,1,h-4,tone(col,23));rect(c,x+i+ww-1,y-d.half+3,1,h-6,'#624a35')}
 for(let sy of [-1,1]){let yy=y+sy*(d.half-2);rect(c,x,yy-1,w,3,'#61462e');rect(c,x,yy-1,w,1,'#b89059');for(let i=10;i<w;i+=24){rect(c,x+i-2,yy-6,5,12,'#3e3028');rect(c,x+i-2,yy-6,5,2,'#b89463');rect(c,x+i-1,yy-4,1,8,'#8c6441')}}
 let xx=d.left-10;rect(c,xx-3,y-27,6,17,'#47392b');rect(c,xx-8,y-31,16,7,'#553c2a');rect(c,xx-7,y-30,14,4,'#b18855');rect(c,xx-4,y-28,8,1,'#3c493e')
 // Ropes attach each earned vessel to a mooring post.
 for(let b of WATER_BOATS){if(!save.home.decor.includes(b.id)||rowBoatActive()&&rowBoatMode.boat===b.variant)continue;let p=rowDockMooring(b.variant);c.strokeStyle='#c1a57d';c.lineWidth=1;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(clamp(p.x,d.left+8,d.right-2),clamp(p.y,y-d.half,y+d.half));c.stroke()}
}
function drawWaterfrontWater(c,s,x0,y0,x1,y1){
 if(!s.rowDock)return;
 const seen=(x,y,pad=55)=>x>=x0*32-pad&&x<=(x1+1)*32+pad&&y>=y0*32-pad&&y<=(y1+1)*32+pad;
 for(let [i,d] of WATER_LILIES.entries()){if(!save.home.decor.includes(d.id))continue;let p=s.waterLilies[i];if(seen(p.x,p.y,25))drawLilyPad(c,d,p.x,p.y,p.angle,clock)}
 for(let b of WATER_BOATS){if(!save.home.decor.includes(b.id))continue;let active=rowBoatActive()&&rowBoatMode.boat===b.variant,p=active?player:rowDockMooring(b.variant);if(seen(p.x,p.y))drawRowboat(c,b,p.x,p.y,active?rowBoatMode.angle:p.angle,active?rowBoatMode.stroke:clock,active,active&&rowBoatMode.rowing)}
}
function drawWaterfrontFind(c,p,d){
 if(d.archKind==='lily'){drawLilyPad(c,d,p.x,p.y-3,0,clock,.85);return true}
 if(d.archKind==='boat'){c.save();c.translate(p.x,p.y-5);c.scale(.66,.66);drawRowboat(c,d,0,0,-.15,clock,false,false);c.restore();return true}return false
}
