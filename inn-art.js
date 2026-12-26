"use strict";
/* Deephearth's original illustrated asset atlas and hand-built inn materials. */
const dhOldDwarf=dwarf,dhOldProp=prop,dhDwarves=new Image(),dhFurniture=new Image(),dhExtra=new Image();
dhDwarves.src=DH_DWARF_PNG;dhFurniture.src=DH_INN_PNG;dhExtra.src=DH_EXTRA_PNG;
const dhReady=im=>im.complete&&im.width>0;
const dhClassIndex=Object.fromEntries(CLASSES.map((c,i)=>[c.id,i]));
dwarf=function(c,x,y,cl,dir=2,phase=0,att=0,cloak=true,scale=1){
 const n=dhClassIndex[cl.id];if(n===undefined||!dhReady(dhDwarves))return dhOldDwarf(c,x,y,cl,dir,phase,att,cloak,scale);
 const r=dir===0?2:dir===2?0:1,walk=phase>0&&Math.floor(phase*1.1)%2===1,frame=att>0?1:walk?2:0;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);a11Shadow(c,0,0,13);if(dir===3)c.scale(-1,1);
 // An independent wool mantle, with a clasp at the shoulders and a long
 // silhouette behind the feet. The atlas itself contains only class clothing.
 if(cloak&&dir!==0){let col=cl.color,dx=dir===2?0:-8;pp(c,[[dx-12,-39],[dx+12,-39],[dx+16,-8],[dx+10,-4],[dx-16,-6],[dx-18,-13]],'#261d27');pp(c,[[dx-11,-38],[dx+10,-38],[dx+14,-9],[dx+9,-6],[dx-15,-7],[dx-16,-13]],tone(col,-20));pxLine(c,dx-14,-12,dx-12,-29,tone(col,19));pxLine(c,dx+10,-34,dx+13,-11,tone(col,-37));}
 c.imageSmoothingEnabled=false;c.drawImage(dhDwarves,n*104,(frame*3+r)*80,104,80,-52,-75,104,80);
 if(cloak&&dir===0){let col=cl.color,dx=walk?1:0;
 // Drape starts at shoulder blades, flares over the hips; shaded folds,
 // scalloped bottom and individually stitched edging at native pixel scale.
 let pts=[[dx-13,-40],[dx-8,-42],[dx-3,-39],[dx+4,-39],[dx+9,-42],[dx+13,-39],[dx+16,-15],[dx+15,-8],[dx+9,-6],[dx+3,-8],[dx-4,-6],[dx-11,-8],[dx-16,-11],[dx-15,-23]];
 pp(c,pts,'#231d25');pp(c,[[dx-12,-39],[dx-8,-40],[dx-3,-37],[dx+4,-37],[dx+9,-40],[dx+12,-38],[dx+14,-14],[dx+13,-9],[dx+9,-8],[dx+3,-10],[dx-4,-8],[dx-11,-10],[dx-14,-12]],tone(col,-15));
 pp(c,[[dx-10,-38],[dx-6,-38],[dx-6,-24],[dx-10,-11],[dx-13,-12]],tone(col,8));
 pp(c,[[dx-5,-37],[dx-3,-37],[dx-1,-22],[dx-4,-9],[dx-8,-11],[dx-4,-23]],tone(col,-29));
 pp(c,[[dx-3,-36],[dx+1,-36],[dx+4,-21],[dx+2,-10],[dx-3,-9]],tone(col,10));
 pp(c,[[dx+3,-37],[dx+6,-38],[dx+9,-22],[dx+7,-10],[dx+3,-11]],tone(col,-25));
 pp(c,[[dx+8,-39],[dx+11,-38],[dx+14,-14],[dx+12,-10],[dx+9,-12]],tone(col,4));
 for(let j=0;j<36;j++){let yy=-34+Math.floor(hash(j,n,17)*24),xx=dx-10+Math.floor(hash(j,n,51)*20);rect(c,xx,yy,1,1,tone(col,j%2?13:-18))}
 pxLine(c,dx-12,-12,dx-5,-10,'#ae8554');pxLine(c,dx-5,-10,dx+1,-12,'#ae8554');pxLine(c,dx+1,-12,dx+8,-10,'#ae8554');pxLine(c,dx+8,-10,dx+13,-11,'#ae8554');
 rect(c,dx-11,-39,3,3,'#bc9564');rect(c,dx+8,-39,3,3,'#bc9564');smallRune(c,dx-1,-27,'#b99462');
 }
 c.restore();
};
const DH_FURN={fireplace:0,bar:1,cask:2,stove:3,table:4,bench:5,snug:6,bed:7,shelf:8,cabinet:9,lectern:10,rack:11,anvil:12,chest:13,plant:14,window:15,emptyBar:16,desk:17,armchair:18,bedside:19,tapestry:20,trophyHead:21,pantry:22,fountain:23,forge:24,leatherdesk:25,tailordesk:26,prep:27,post:28,ivyPlanter:29,cushionBench:30,shelfAlt:31};
const DH_FURN_DIM=[[123,136],[136,86],[136,117],[128,136],[136,102],[136,58],[136,94],[102,136],[121,136],[127,136],[104,136],[136,123],[136,133],[136,98],[136,109],[126,136],[136,106],[128,136],[100,136],[120,136],[103,136],[134,136],[128,136],[136,129],[136,133],[136,111],[136,119],[136,94],[60,136],[136,102],[136,93],[117,136]];
function innAsset(c,x,y,type,size,v=0){let i=DH_FURN[type];if(i===undefined)return false;let im=i>=16?dhExtra:dhFurniture;if(!dhReady(im))return false;let [w,h]=DH_FURN_DIM[i];i%=16;let k=size/w,ww=Math.round(w*k),hh=Math.round(h*k);c.save();c.imageSmoothingEnabled=false;
 if(v%5===3)c.filter='saturate(0.78)';else if(v%5===4)c.filter='brightness(0.90)';else if(v%5===1)c.filter='sepia(0.13)';
 c.drawImage(im,(i%4)*144+Math.round((144-w)/2),Math.floor(i/4)*144+144-h,w,h,Math.round(x-ww/2),Math.round(y-hh),ww,hh);c.restore();return true}
const dhHomeTiles=new Map();
function innTile(type,variant,edge,wm,zm,stone){
 let key=[type,variant,edge,wm,zm,stone].join('/');if(dhHomeTiles.has(key))return dhHomeTiles.get(key);let d=imageCanvas(32,32),c=d.getContext('2d'),h=(a,b)=>hash(a+variant*51,b+49);
 if(type===1){
  if(stone){rect(c,0,0,32,32,'#494849');let a=variant%4;for(let yy=0;yy<32;yy+=16){let off=(yy===0?a*4:8+a*3)%16;for(let xx=-off;xx<32;xx+=19)pebble(c,xx,yy,19,16,'#77736b',Math.round(h(xx,yy)*13)-6)}}
  else{rect(c,0,0,32,32,'#49302b');for(let j=0;j<4;j++){let yy=j*8,off=(variant*11+j*9)%37;for(let xx=-off;xx<32;xx+=41){woodBoard(c,xx,yy,41,8,'#80573f',Math.round(h(xx,yy)*13)-6);if(xx>0){rect(c,xx+2,yy+3,1,1,'#49352d');rect(c,xx+2,yy+5,1,1,'#48332a')}}}}
  let rim=stone?'#9c9180':'#b38557',shade=stone?'#4c413b':'#50342a';if(edge&1){rect(c,0,0,32,3,shade);rect(c,0,3,32,1,rim)}if(edge&2){rect(c,29,0,3,32,shade);rect(c,28,0,1,32,rim)}if(edge&4){rect(c,0,29,32,3,shade);rect(c,0,28,32,1,rim)}if(edge&8){rect(c,0,0,3,32,shade);rect(c,3,0,1,32,rim)}
 }else{
  // stone foundation and timber wall plates: visible cutaway interior, not a roof.
  rect(c,0,0,32,32,'#3c3533');for(let j=0;j<3;j++){let yy=7+j*8;for(let xx=-(j%2)*7;xx<32;xx+=15)pebble(c,xx,yy,15,8,'#76665b',Math.round(h(xx,yy)*14)-7)}
  timberFrame(c,0,0,32,8,'#9a6947');timberFrame(c,0,27,32,5,'#68452f');if(wm&4){rect(c,0,8,32,1,'#3d2b25');rect(c,0,25,32,1,'#b28a5e')};
  if(wm&2||wm&8){let xx=wm&2?25:0;timberFrame(c,xx,0,7,32,'#986940');rect(c,xx+2,10,3,3,'#55443a');rect(c,xx+2,21,3,3,'#55443a')}
  if((zm&1)&&!(wm&4)){rect(c,0,0,32,2,'#ac8256')}
 }
 dhHomeTiles.set(key,d);return d;
}
function innRug(c,p){let w=p.w||76,h=p.h||50,x=Math.round(p.x-w/2),y=Math.round(p.y-h/2),pal=['#794135','#394b50','#49533b','#874b38','#64506a','#754b3c'],col=pal[p.variant%pal.length],gold='#c29a60';rect(c,x-2,y-2,w+4,h+4,'#392b2b');rect(c,x,y,w,h,col);rect(c,x+3,y+3,w-6,h-6,gold);rect(c,x+5,y+5,w-10,h-10,tone(col,-10));rect(c,x+9,y+9,w-18,h-18,col);for(let i=12;i<w-10;i+=12){pp(c,[[x+i,y+5],[x+i+3,y+8],[x+i,y+11],[x+i-3,y+8]],gold);pp(c,[[x+i,y+h-11],[x+i+3,y+h-8],[x+i,y+h-5],[x+i-3,y+h-8]],gold)}for(let i=12;i<h-10;i+=12){rect(c,x+6,y+i,3,2,gold);rect(c,x+w-9,y+i,3,2,gold)}let cx=p.x,cy=p.y;pp(c,[[cx,cy-13],[cx+15,cy],[cx,cy+13],[cx-15,cy]],gold);pp(c,[[cx,cy-10],[cx+11,cy],[cx,cy+10],[cx-11,cy]],col);pp(c,[[cx,cy-6],[cx+6,cy],[cx,cy+6],[cx-6,cy]],gold)}
function innBeam(c,x,y,h=46){timberFrame(c,x-8,y-h,16,h,'#8d5737');timberFrame(c,x-11,y-h,22,8,'#a6774a');timberFrame(c,x-10,y-8,20,9,'#694935');brass(c,x-3,y-h+15,6,7);smallRune(c,x-1,y-h+16,'#705132')}
function innFixture(c,p,t){const {x,y,type,variant=0}=p;if(p.fw&&p.fd&&type!=='rug'){pe(c,x,y-p.fd*.24,p.fw*.53,p.fd*.43,'#21181c37');}if(type==='rug')return innRug(c,p);
 if(type==='post'){if(innAsset(c,x,y,'post',p.size||22,variant))return;innBeam(c,x,y,p.h||43);return}
 if(type==='threshold'){let w=p.w||94;c.save();c.translate(x,y);if(p.vertical)c.rotate(Math.PI/2);rect(c,-w/2,-4,w,8,'#41372d');rect(c,-w/2+2,-3,w-4,2,'#9d8059');rect(c,-w/2+2,2,w-4,1,'#d2a773');c.restore();return}
 if(type==='wallShelf'){let w=p.w||84;timberFrame(c,x-w/2,y-8,w,8,'#986a47');for(let xx of [x-w/2+7,x+w/2-11]){rect(c,xx,y,4,7,'#60412f');rect(c,xx,y,2,6,'#a2734b')}return}
 if(type==='counterEmpty'){if(p.visual&&innAsset(c,x,y,p.visual,p.size,variant))return;let w=p.w||96;timberFrame(c,x-w/2,y-29,w,29,'#8f603f');for(let xx=x-w/2+7;xx<x+w/2-6;xx+=21){timberFrame(c,xx,y-22,18,18,'#71482e');brass(c,xx+7,y-16,5,4)}timberFrame(c,x-w/2-2,y-32,w+4,12,'#b17c4c');return}
 if(type==='curtain'){let w=p.w||50,cc=['#794139','#324f59','#496249','#69516d'][variant%4];timberFrame(c,x-w/2,y-48,w,5,'#8c6547');pp(c,[[x-w/2+3,y-44],[x+w/2-3,y-44],[x+w/2-6,y-2],[x+7,y-9],[x,y-3],[x-7,y-9],[x-w/2+6,y-2]],'#35262a');for(let i=-w/2+6;i<w/2-5;i+=6)rect(c,x+i,y-43,5,34,tone(cc,(i%2?15:-8)));rect(c,x-w/2+6,y-10,w-12,2,'#bd945f');return}
 if(type==='chair'){if(innAsset(c,x,y,'armchair',p.size||27,variant))return;c.save();c.translate(x,y);timberFrame(c,-11,-35,22,28,'#95653f');rect(c,-7,-31,14,14,'#644837');smallRune(c,-1,-27,'#c1945f');timberFrame(c,-13,-15,26,11,'#bd8752');timberFrame(c,-10,-5,4,8,'#7a4d32');timberFrame(c,7,-5,4,8,'#7a4d32');c.restore();return}
 if(type==='trophyHead'){if(innAsset(c,x,y,'trophyHead',p.size||35,variant))return;c.save();c.translate(x,y);pp(c,[[-17,-27],[17,-27],[15,-8],[0,0],[-15,-8]],'#825a3e');pp(c,[[-7,-22],[-11,-28],[-19,-36],[-15,-27],[-8,-14]],'#b89b71');pp(c,[[7,-22],[11,-28],[19,-36],[15,-27],[8,-14]],'#b89b71');pp(c,[[-10,-24],[10,-24],[8,-10],[0,-5],[-8,-10]],'#a07651');rect(c,-6,-20,3,2,'#2a2426');rect(c,3,-20,3,2,'#2a2426');rect(c,-3,-11,6,4,'#4a3028');c.restore();return}
 if(type==='food'){c.save();c.translate(x,y);pe(c,0,-2,16,7,'#2f2928');pe(c,0,-3,14,6,'#a48960');for(let i=-8;i<=8;i+=8){pe(c,i,-6,5,4,i===0?'#c69a52':i<0?'#ac6247':'#6d8650');rect(c,i-1,-8,2,1,'#e5bd77')}c.restore();return}
 if(type==='lantern'){dhOldProp(c,x,y,'torch',variant,t);return}
 if(type==='bookDetail'||p.visual==='bookDetail'){c.save();c.translate(x,y);for(let i=0;i<3;i++){let cc=['#7d493a','#425869','#65704c'][(i+variant)%3];rect(c,-10+i*7,-13-(i%2)*3,6,14+(i%2)*3,'#342b2e');rect(c,-9+i*7,-12-(i%2)*3,4,12+(i%2)*3,cc);rect(c,-9+i*7,-10-(i%2)*3,4,1,'#b7955b')}c.restore();return}
 if(type==='wallLamp'){dhOldProp(c,x,y,'lamp',variant,t);return}
 let art=p.visual||(type==='banner'&&variant%2===0?'tapestry':type);if(innAsset(c,x,y,art,p.size||56,variant)){if(type==='fireplace'||type==='stove'){let xx=x+(type==='stove'?1:0),yy=y-(type==='stove'?23:26);glow(c,xx,yy,31,'#ffad3641');if(Math.sin(t*8)>0)rect(c,xx+2,yy+1,2,2,'#ffc967')}return}
 c.save();c.translate(x,y);let k=p.scale||1;c.scale(k,k);dhOldProp(c,0,0,type,variant,t);c.restore();
}
// Dungeon chests use the new chest illustration, without changing their collider.
prop=function(c,x,y,type,v=0,t=0){if(type==='chest'&&innAsset(c,x,y,'chest',29,v))return;dhOldProp(c,x,y,type,v,t)};
