"use strict";
// Deephearth 1.1 — original pixel artwork. Discrete frames, native pixel scale,
// layered individual armor, cloth, weapon and architecture pieces.
// This is not a ripped or traced asset pack.
const A11_OUT="#211d2a",A11_INK="#161722",A11_STEEL=["#344351","#536979","#8195a3","#b1c5cc","#e2dfd0"],A11_GOLD=["#563e36","#896343","#c39857","#efd5a0"];
const a11Tiles=new Map(),a11Sprites=new Map(),a11Props=new Map();
const oldProp=prop,oldBeast=beast,oldPet=petArt;
function pp(c,points,col){let minY=Math.floor(Math.min(...points.map(p=>p[1]))),maxY=Math.ceil(Math.max(...points.map(p=>p[1])));for(let y=minY;y<maxY;y++){let xx=[];for(let i=0;i<points.length;i++){let p=points[i],q=points[(i+1)%points.length];if((p[1]<=y+.5&&q[1]>y+.5)||(q[1]<=y+.5&&p[1]>y+.5))xx.push(p[0]+(y+.5-p[1])*(q[0]-p[0])/(q[1]-p[1]));}xx.sort((a,b)=>a-b);for(let i=0;i+1<xx.length;i+=2){let l=Math.ceil(xx[i]-.5),r=Math.ceil(xx[i+1]-.5);if(r>l)rect(c,l,y,r-l,1,col)}}}
function pe(c,x,y,rx,ry,col){for(let yy=Math.ceil(y-ry);yy<y+ry;yy++){let w=Math.sqrt(Math.max(0,1-((yy+.5-y)/ry)**2))*rx;let left=Math.ceil(x-w-.5),right=Math.ceil(x+w-.5);if(right>left)rect(c,left,yy,right-left,1,col)}}
function pxLine(c,x0,y0,x1,y1,col,w=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,e=dx+dy;while(true){rect(c,x0-Math.floor((w-1)/2),y0-Math.floor((w-1)/2),w,w,col);if(x0===x1&&y0===y1)break;let e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
function shade(c,k){return tone(c,k)}
function rrect(c,x,y,w,h,col){rect(c,x+1,y,w-2,h,col);rect(c,x,y+1,w,h-2,col)}
function pebble(c,x,y,w,h,base,v=0){const sh=shade(base,-26),mid=shade(base,v),li=shade(base,21+v),dark=shade(base,-10+v);rrect(c,x,y,w,h,sh);rrect(c,x+1,y+1,w-2,h-2,mid);rect(c,x+2,y+1,w-4,1,li);rect(c,x+1,y+2,1,Math.max(1,h-4),shade(mid,9));rect(c,x+2,y+h-2,w-4,1,dark);if(w>8&&h>5){rect(c,x+3,y+2,Math.max(2,w-6),1,shade(mid,10));rect(c,x+w-3,y+h-4,1,2,shade(mid,-12))}}
const A11_PALETTES=[
 {floor:"#747886",stone:"#515365",cap:"#73758b",deep:"#343446",mortar:"#292a3a",water:"#2f7999",foam:"#80b3c4"},
 {floor:"#63706d",stone:"#4c5a56",cap:"#75837a",deep:"#333d40",mortar:"#283334",water:"#346c78",foam:"#7ba7a6"},
 {floor:"#839caa",stone:"#4f697d",cap:"#91adbd",deep:"#304658",mortar:"#293b4e",water:"#387baf",foam:"#b1e2ea"},
 {floor:"#77615d",stone:"#654c4b",cap:"#9a7770",deep:"#453638",mortar:"#392b34",water:"#b85d32",foam:"#fac678"},
 {floor:"#686177",stone:"#574c6c",cap:"#887797",deep:"#3d334d",mortar:"#292336",water:"#775695",foam:"#c7a8e3"}];
function woodBoard(c,x,y,w,h,base,v=0){rect(c,x,y,w,h,shade(base,-30));rect(c,x+1,y+1,w-2,h-2,shade(base,v));rect(c,x+1,y+1,w-2,1,shade(base,19+v));rect(c,x+1,y+h-2,w-2,1,shade(base,-14+v));for(let i=0;i<4;i++){let xx=x+2+Math.floor(hash(i,v,w)*Math.max(1,w-7)),yy=y+2+Math.floor(hash(i,w,v)*Math.max(1,h-4));rect(c,xx,yy,Math.min(w-3-xx+x,2+Math.floor(hash(i,3,v)*7)),1,shade(base,i%2?12+v:-9+v))}}
function timberFrame(c,x,y,w,h,base="#714133"){rect(c,x,y,w,h,"#2c222a");rect(c,x+1,y+1,w-2,h-2,base);rect(c,x+2,y+2,w-4,1,shade(base,35));rect(c,x+2,y+3,1,h-5,shade(base,20));rect(c,x+w-3,y+3,1,h-5,shade(base,-23));rect(c,x+2,y+h-3,w-4,1,shade(base,-26));if(w>=8&&h>=8){rect(c,x+3,y+4,w-6,1,shade(base,10));rect(c,x+3,y+h-5,w-6,1,shade(base,-13))}}
function a11Tile(type,b,variant,edge,home,walkMask=0,voidMask=0,homeStone=false){
 const key=[type,b,variant,edge,home,walkMask,voidMask,homeStone].join(':');if(a11Tiles.has(key))return a11Tiles.get(key);
 const d=imageCanvas(32,32),c=d.getContext('2d'),p=A11_PALETTES[b],rand=(x,y)=>hash(x+variant*19,y+variant*131,b*5+71);c.imageSmoothingEnabled=false;
 if(type===1){
  if(homeStone){rect(c,0,0,32,32,"#454048");for(let y=0;y<32;y+=8){let off=y%16?4:0;for(let x=-off;x<32;x+=9)pebble(c,x,y,9,8,"#77736f",Math.round(rand(x,y)*18)-9)}}
  else if(home){rect(c,0,0,32,32,"#342a2b");for(let row=0;row<4;row++){let y=row*8,k=(variant+row*3)%5,off=k*7;for(let x=-off;x<32;x+=24)woodBoard(c,x,y,24,8,"#8b5740",Math.round(rand(x,y)*15)-7)}}
  else {let f=shade(p.floor,(variant%3-1)*2);rect(c,0,0,32,32,f);
   // broad polished stone, irregular cracks and rare incised joints
   if(variant===0||variant===3||variant===7){let x=4+Math.floor(rand(8,9)*16),y=4+Math.floor(rand(7,8)*14);rect(c,x,y,9,1,shade(f,-15));rect(c,x+3,y+1,1,5,shade(f,-17));rect(c,x+3,y+6,9,1,shade(f,-14));rect(c,x+4,y+7,8,1,shade(f,5));rect(c,x-4,y-1,6,1,shade(f,6))}
   if(variant===2||variant===6){let x=5+Math.floor(rand(7,5)*14),y=6+Math.floor(rand(5,3)*13);pxLine(c,x,y,x+3,y+3,shade(f,-18));pxLine(c,x+3,y+3,x+9,y+3,shade(f,-18));pxLine(c,x+9,y+3,x+12,y+8,shade(f,-18));rect(c,x+5,y+4,4,1,shade(f,7))}
   for(let j=0;j<6;j++){let x=Math.floor(rand(j,6)*30),y=Math.floor(rand(j,8)*30);rect(c,x,y,j%2+1,1,shade(f,j%2?6:-7))}
  }
  let black=home?"#382c2e":shade(p.floor,-29),rim=home?"#a67852":shade(p.floor,15);
  // stone floor edging set into the masonry
  if(edge&1){rect(c,0,0,32,4,black);rect(c,0,3,32,1,rim)}
  if(edge&2){rect(c,29,0,3,32,black);rect(c,28,0,1,32,rim)}
  if(edge&4){rect(c,0,29,32,3,black);rect(c,0,28,32,1,rim)}
  if(edge&8){rect(c,0,0,3,32,black);rect(c,3,0,1,32,rim)}
 }else if(type===2){
  if(home){rect(c,0,0,32,32,"#37242a");for(let y=0;y<32;y+=8)woodBoard(c,1,y,30,8,"#764735",Math.round(rand(y,3)*16)-8);
   // solid structural oak beams with individually bevelled joinery
   if(walkMask&4){timberFrame(c,0,0,32,7,"#985a3d");timberFrame(c,0,26,32,6,"#6a392f");rect(c,2,7,28,1,"#bc7d51")}
   if(walkMask&1){timberFrame(c,0,0,32,8,"#905439");rect(c,1,8,30,2,"#45292c")}
   if(edge&8)timberFrame(c,0,0,7,32,"#8f5337");if(edge&2)timberFrame(c,25,0,7,32,"#8f5337");
   if(!(walkMask&5)){timberFrame(c,0,0,32,5,"#925b42");timberFrame(c,0,27,32,5,"#704235")}
  }else{
   rect(c,0,0,32,32,p.mortar);
   for(let row=0;row<4;row++){let yy=row*8,off=row%2?5:0;for(let xx=-off;xx<32;xx+=11){let k=Math.round(rand(xx,row)*20)-10;pebble(c,xx,yy,11,8,p.stone,k)}}
   // massive ridge stones across exposed upper surfaces; front face shows
   // individual irregular blocks rather than a flat repeating brick grid.
   if(walkMask&4){rect(c,0,0,32,8,p.mortar);for(let x=0;x<32;x+=8)pebble(c,x,0,8,8,p.cap,Math.round(rand(x,21)*15)-7);rect(c,0,8,32,1,p.deep);rect(c,0,29,32,3,p.mortar);rect(c,0,29,32,1,shade(p.stone,12))}
   if(walkMask&1){rect(c,0,0,32,4,p.mortar);rect(c,0,1,32,2,p.cap)}
   if(walkMask&8){rect(c,0,0,5,32,p.deep);for(let y=0;y<32;y+=8)pebble(c,0,y,6,8,p.cap,-7);rect(c,6,0,1,32,p.mortar)}
   if(walkMask&2){rect(c,26,0,6,32,p.deep);for(let y=0;y<32;y+=8)pebble(c,26,y,6,8,p.cap,-6)}
   if(voidMask&1)rect(c,0,0,32,1,shade(p.cap,10));if(voidMask&8)rect(c,0,0,1,32,shade(p.cap,3));if(voidMask&2)rect(c,31,0,1,32,p.mortar);
  }
 }else if(type===3){let w=p.water;rect(c,0,0,32,32,shade(w,-7));for(let n=0;n<7;n++){let y=Math.floor(rand(n,7)*32),x=Math.floor(rand(n,13)*25)-5,l=8+Math.floor(rand(n,15)*17);rect(c,x,y,l,1,shade(w,n%2?12:-9));if(n%3===0)rect(c,x+2,y+1,6,1,shade(w,22))}
  if(edge&1){rect(c,0,0,32,4,shade(p.floor,-22));rect(c,0,0,32,2,shade(p.floor,11));rect(c,0,4,32,1,p.foam)}
  if(edge&2){rect(c,28,0,4,32,shade(p.floor,-22));rect(c,30,0,2,32,shade(p.floor,10));rect(c,27,0,1,32,p.foam)}
  if(edge&4){rect(c,0,28,32,4,shade(p.floor,-19));rect(c,0,30,32,2,shade(p.floor,10));rect(c,0,27,32,1,p.foam)}
  if(edge&8){rect(c,0,0,4,32,shade(p.floor,-21));rect(c,0,0,2,32,shade(p.floor,9));rect(c,4,0,1,32,p.foam)}
 }
 a11Tiles.set(key,d);return d;
}
tileArt=a11Tile;
function a11Shadow(c,x,y,r=11){pe(c,x,y+1,r,r*.27,"#15121b55");pe(c,x,y+1,r-3,2,"#18141e66")}
function inkSprite(d){let out=imageCanvas(d.width,d.height),c=out.getContext('2d'),mask=imageCanvas(d.width,d.height),m=mask.getContext('2d');m.drawImage(d,0,0);m.globalCompositeOperation='source-in';m.fillStyle=A11_INK;m.fillRect(0,0,d.width,d.height);m.globalCompositeOperation='source-over';for(let [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(mask,dx,dy);c.drawImage(d,0,0);return out}
function metalPlate(c,x,y,w,h,m="#8296a3"){let d=shade(m,-40);rrect(c,x,y,w,h,d);rrect(c,x+1,y+1,w-2,h-2,m);rect(c,x+2,y+1,Math.max(1,w-4),1,shade(m,46));rect(c,x+1,y+2,1,Math.max(1,h-4),shade(m,22));rect(c,x+w-2,y+2,1,Math.max(1,h-3),shade(m,-23));if(h>5)rect(c,x+2,y+h-2,w-4,1,shade(m,-17))}
function leather(c,x,y,w,h,a){rrect(c,x,y,w,h,shade(a,-30));rrect(c,x+1,y+1,w-2,h-2,a);rect(c,x+2,y+1,w-4,1,shade(a,28));rect(c,x+1,y+h-2,w-2,1,shade(a,-18))}
function smallRune(c,x,y,col){pxLine(c,x,y,x,y+5,col);pxLine(c,x,y,x+3,y+2,col);pxLine(c,x,y+3,x-2,y+5,col)}
function makeDwarfFrame(cl,dir,walk,atk,cloak){
 let d=imageCanvas(82,58),c=d.getContext('2d');c.translate(41,49);let id=cl.id,side=dir===1||dir===3,back=dir===0,front=dir===2,flip=dir===3;
 if(flip)c.scale(-1,1);let a=cl.color,b=cl.beard,m=cl.metal,skin="#bc855d",skin2="#e3b58c",skin3="#87523b",gold="#d9b178",steel=id==="templar"?"#879ca8":m,heavy=cl.armor==="Heavy",light=cl.armor==="Light",s=walk===1?2:walk===3?-2:0,bob=walk===2?-1:0,reach=atk===2?5:atk===1?2:0;
 // Separate cape: behind legs/body, back-facing cloth laid over the torso later.
 if(cloak){let ca=shade(a,-16);pp(c,[[-9,-21+bob],[7,-21+bob],[10+s,-3],[4,-1],[-7,-2],[-10,-5]],shade(ca,-30));pp(c,[[-7,-20+bob],[6,-20+bob],[8+s,-4],[3,-3],[-7,-4]],ca);pxLine(c,-5,-18+bob,-6,-5,shade(ca,26));pxLine(c,5,-17,6+s,-5,shade(ca,-16));rect(c,-5,-4,10,1,shade(ca,42))}
 // boots & separated stride
 let feet=side?[[-5+s,-6], [1-s,-6]]:[[-7,-6+s],[2,-6-s]];
 for(let i=0;i<2;i++){let [x,y]=feet[i];leather(c,x,y-3,6,7,heavy?shade(steel,-30):"#65443b");rect(c,x-1,y+2,8,3,"#31303a");rect(c,x,y+2,6,1,"#6d5e5a");rect(c,x-1,y+4,8,1,A11_INK);}
 c.translate(0,bob);
 // compact dwarven torso and articulated shoulders
 let w=side?13:18;let left=-Math.floor(w/2);if(light){pp(c,[[left,-22],[left+w,-22],[left+w+1,-10],[left+w-2,-5],[left+1,-5],[left-1,-10]],shade(a,-29));pp(c,[[left+1,-21],[left+w-1,-21],[left+w-1,-8],[left+1,-7]],a);rect(c,left+3,-19,2,10,shade(a,27));rect(c,left+w-4,-18,2,10,shade(a,-22));rect(c,left+1,-7,w-2,1,gold)}
 else if(heavy){metalPlate(c,left,-22,w,14,steel);rect(c,left+3,-19,w-6,2,shade(steel,32));rect(c,left+2,-15,w-4,1,shade(steel,-24));rect(c,left+3,-12,w-6,1,shade(steel,12));rect(c,left+1,-8,w-2,2,shade(a,6));}
 else {leather(c,left,-22,w,14,a);pxLine(c,left+2,-20,left+w-3,-10,shade(a,-35),2);pxLine(c,left+2,-19,left+w-3,-9,shade(a,34));rect(c,left+3,-15,2,1,gold);rect(c,left+w-5,-12,2,1,gold)}
 rect(c,left,-10,w,3,"#44312d");rect(c,-2,-10,5,3,gold);rect(c,-1,-9,3,1,"#79503a");
 // far hand and pauldron
 const handY=-15+(walk===1?1:walk===3?-1:0),arm=side?5:9;
 if(!back||!cloak){if(heavy)metalPlate(c,-arm-4,-22,7,7,steel);else leather(c,-arm-3,-21,6,7,shade(a,6));rect(c,-arm-2,handY,4,4,skin3);rect(c,-arm-2,handY,3,2,skin2)}
 if(heavy)metalPlate(c,arm-3,-22,7,7,steel);else leather(c,arm-2,-21,6,7,shade(a,10));rect(c,arm-1+reach,handY,4,4,skin);rect(c,arm-1+reach,handY,3,2,skin2);
 // distinct head silhouettes; thick face and expressive one-pixel eyes
 const hx=side?1:0;
 if(id==="rogue"||id==="sorcerer"){let hcol=id==="rogue"?"#555167":"#5a689c";pp(c,[[hx-9,-27],[hx-7,-34],[hx-3,-38],[hx+4,-38],[hx+8,-33],[hx+9,-25],[hx+5,-21],[hx-5,-21]],shade(hcol,-26));pp(c,[[hx-7,-29],[hx-5,-34],[hx-2,-36],[hx+4,-36],[hx+6,-32],[hx+7,-25],[hx+4,-23],[hx-5,-23]],hcol);pxLine(c,hx-5,-33,hx-6,-26,shade(hcol,34));rect(c,hx+1,-35,3,1,shade(hcol,24));if(!back){rect(c,hx-5,-31,10,8,"#302b3b");rect(c,hx-4,-30,8,6,skin);rect(c,hx-4,-30,6,1,skin2);if(id==="rogue"){rect(c,hx-5,-24,10,3,"#363249");rect(c,hx-3,-23,6,1,shade(b,20))}}}
 else if(id==="knight"||id==="templar"){let helmet=id==="templar"?"#a1acaa":"#71889c";pp(c,[[hx-9,-28],[hx-9,-33],[hx-6,-37],[hx+5,-37],[hx+9,-33],[hx+9,-26],[hx+6,-21],[hx-6,-21]],shade(helmet,-43));pp(c,[[hx-7,-32],[hx-5,-35],[hx+4,-35],[hx+7,-32],[hx+7,-25],[hx+4,-23],[hx-5,-23],[hx-7,-26]],helmet);rect(c,hx-5,-35,8,2,shade(helmet,35));rect(c,hx-7,-32,3,4,shade(helmet,24));rect(c,hx+5,-31,2,6,shade(helmet,-26));rect(c,hx-7,-24,14,1,shade(helmet,-23));if(!back){if(side){rect(c,hx-6,-32,5,8,shade(helmet,-6));rect(c,hx-5,-31,2,6,shade(helmet,18));rect(c,hx+1,-30,7,3,"#2b2b36");rect(c,hx+6,-31,2,9,id==="templar"?gold:shade(helmet,30));rect(c,hx+8,-29,2,4,shade(helmet,13));rect(c,hx+2,-25,4,2,shade(helmet,-27));rect(c,hx-4,-24,8,1,shade(helmet,-20))}else{rect(c,hx-6,-30,12,3,"#2b2b36");rect(c,hx-5,-30,10,1,"#292631");rect(c,hx-1,-34,3,11,id==="templar"?gold:shade(helmet,38));if(id==="knight"){for(let k=-4;k<6;k+=4)rect(c,hx+k,-25,1,3,"#32343d")}else{rect(c,hx-6,-26,12,2,gold);rect(c,hx-5,-24,10,2,shade(helmet,20))}}}else{rect(c,hx-2,-33,3,10,shade(helmet,21));rect(c,hx-6,-26,12,2,shade(helmet,-25))}}
 else {let helm=id==="berserker"?"#77848e":id==="archer"?"#6d6147":"#ddd1ad";pp(c,[[hx-8,-27],[hx-8,-33],[hx-4,-37],[hx+4,-37],[hx+8,-32],[hx+8,-25],[hx+5,-22],[hx-5,-22]],shade(b,-24));rect(c,hx-6,-32,12,10,back?shade(b,-3):skin);if(!back){rect(c,hx-5,-31,9,2,skin2);rect(c,hx+4,-30,2,6,skin3)}
  if(id==="berserker"){pp(c,[[hx-9,-32],[hx-5,-37],[hx+4,-37],[hx+9,-32],[hx+8,-28],[hx-8,-28]],helm);rect(c,hx-5,-35,9,2,shade(helm,35));rect(c,hx-8,-31,16,2,shade(helm,-28));rect(c,hx-2,-36,3,8,shade(helm,22));rect(c,hx-7,-30,2,5,shade(helm,15));rect(c,hx+5,-30,2,5,shade(helm,-10))}
  if(id==="archer"){pp(c,[[hx-9,-29],[hx-6,-36],[hx+2,-37],[hx+8,-33],[hx+9,-29],[hx+3,-28],[hx-6,-28]],"#5a6546");pxLine(c,hx-5,-34,hx+1,-35,"#8c9568");rect(c,hx-8,-30,16,2,"#999267");rect(c,hx+5,-36,2,7,"#c7b697");}
  if(id==="cleric"){pp(c,[[hx-8,-29],[hx-8,-35],[hx-4,-38],[hx+4,-38],[hx+8,-35],[hx+8,-29]],helm);rect(c,hx-6,-35,12,3,"#fff2d2");rect(c,hx-8,-30,16,2,"#a78850");rect(c,hx-1,-36,2,6,"#b28e52");rect(c,hx-4,-34,8,2,"#b28e52")}
 }
 if(!back&&id!=="knight"&&id!=="templar"){if(side){rect(c,hx+2,-29,2,2,"#292333");rect(c,hx+2,-29,1,1,"#efdfc1");rect(c,hx+5,-28,3,2,skin2)}else {rect(c,hx-4,-29,2,2,"#292333");rect(c,hx+2,-29,2,2,"#292333");rect(c,hx-4,-29,1,1,"#e8e0ca");rect(c,hx+2,-29,1,1,"#e8e0ca");rect(c,hx-1,-27,3,2,skin2)}
  if(id!=="rogue"){let bb=shade(b,-20);pp(c,[[hx-6,-25],[hx-3,-26],[hx,-25],[hx+4,-26],[hx+6,-24],[hx+4,-18],[hx,-15],[hx-4,-18]],bb);pp(c,[[hx-5,-24],[hx-2,-25],[hx,-23],[hx+3,-25],[hx+5,-23],[hx+3,-19],[hx,-17],[hx-3,-19]],b);rect(c,hx-3,-23,2,5,shade(b,28));rect(c,hx+1,-22,2,4,shade(b,13));rect(c,hx-1,-18,2,2,shade(b,39));if(id==="berserker"||id==="cleric"){rect(c,hx-3,-20,2,2,gold);rect(c,hx+2,-20,2,2,gold)}}}
 if(back&&cloak){let ca=shade(a,-6);pp(c,[[-9,-22],[9,-22],[10+s,-4],[4,-2],[-8,-3]],shade(ca,-23));pp(c,[[-7,-21],[7,-21],[8+s,-5],[4,-4],[-6,-5]],ca);pxLine(c,-5,-19,-6,-7,shade(ca,26));pxLine(c,4,-19,6+s,-7,shade(ca,-24));smallRune(c,-1,-17,shade(ca,49));rect(c,-5,-6,10,1,gold)}
 // Independent weapon silhouettes; attack poses move weapon/hand toward facing.
 let ax=side?9+reach:10,ay=back?-23:front?-14+reach:-17,wy=ay;
 function haft(x,y,len){rect(c,x,y-len,3,len+5,"#48332c");rect(c,x,y-len,1,len+4,"#bc9362")}
 function sword(x,y,long=true){if(atk&&side){let len=long?20:11;pp(c,[[x-1,y-1],[x+len-2,y-5],[x+len+1,y-2],[x+len-2,y+1],[x-1,y+3]],"#879da7");pxLine(c,x+1,y-1,x+len-2,y-4,"#e5e7d7");rect(c,x-3,y-4,3,10,gold);rect(c,x-7,y,5,3,"#624434")}else if(atk&&front){pp(c,[[x-2,y],[x+2,y],[x+3,y+13],[x,y+17],[x-3,y+13]],"#8297a8");rect(c,x-1,y+1,1,13,"#e3e5d8");rect(c,x-5,y-2,10,3,gold)}else {let len=long?19:10;pp(c,[[x-2,y],[x-2,y-len+3],[x,y-len],[x+3,y-len+3],[x+3,y]],"#8fa3ad");pxLine(c,x-1,y-len+4,x-1,y-1,"#e3e5d9");rect(c,x+2,y-len+4,1,len-4,"#516377");rect(c,x-5,y,10,3,gold);rect(c,x-1,y+3,3,5,"#6f4d38")}}
 function axe(x,y,sgn=1){haft(x,y,12);if(atk&&side){pxLine(c,x,y,x+10,y-3,"#b99063",3);pp(c,[[x+8,y-9],[x+16,y-8],[x+17,y],[x+9,y+2]],"#8195a0");pxLine(c,x+16,y-6,x+16,y-1,"#e1e1d4")}else{pp(c,[[x-6,y-14],[x+4,y-14],[x+7,y-11],[x+5,y-6],[x-5,y-7]],"#8498a2");rect(c,x-5,y-13,9,2,"#d5dfd8");rect(c,x+3,y-11,2,4,"#536c7b");rect(c,x-2,y-9,5,1,"#adb8bd")}}
 if(id==="berserker"){axe(ax,ay);if(!side)axe(-13,back?-24:-14,-1)}
 else if(id==="rogue"){sword(ax,ay,false);if(!side)sword(-12,back?-23:-16,false)}
 else if(id==="knight")sword(ax,ay,true);
 else if(id==="templar"){if(atk&&side){pxLine(c,ax-4,ay+2,ax+12,ay-3,"#b08c63",3);metalPlate(c,ax+10,ay-9,10,12,"#899caa");rect(c,ax+12,ay-8,6,1,"#e5dfcb")}else{haft(ax,ay,12);metalPlate(c,ax-4,ay-14,11,8,"#899caa");rect(c,ax-2,ay-13,7,1,"#e5dfcb")}let sx=side?-5:-12,sy=-20;pp(c,[[sx-7,sy],[sx+7,sy],[sx+8,sy+9],[sx+4,sy+14],[sx,sy+16],[sx-5,sy+13],[sx-8,sy+8]],"#78563f");pp(c,[[sx-6,sy+2],[sx+6,sy+2],[sx+6,sy+9],[sx,sy+14],[sx-6,sy+9]],"#627f91");rect(c,sx-6,sy+2,12,1,gold);rect(c,sx-1,sy+4,3,8,gold);rect(c,sx-4,sy+7,9,2,gold);rect(c,sx-1,sy+6,3,2,"#e5d5a7")}
 else if(id==="archer"){let bx=ax+1,by=ay;pxLine(c,bx,by-12,bx+5,by-7,"#b28554",2);pxLine(c,bx+5,by-7,bx+6,by+6,"#c89b65",2);pxLine(c,bx+6,by+6,bx,by+12,"#a6774f",2);pxLine(c,bx,by-12,bx-(atk?6:0),by,"#e0d7c1");pxLine(c,bx-(atk?6:0),by,bx,by+12,"#e0d7c1");if(atk){pxLine(c,bx-4,by,bx+15,by,"#c5ae81");rect(c,bx+13,by-1,4,3,"#d5dfdf")}if(back){rect(c,-7,-24,6,17,"#79543f");pxLine(c,-6,-25,-1,-15,"#c1a070",2);rect(c,-8,-26,2,6,"#dbd6c0")}}
 else if(id==="sorcerer"){if(atk&&side){pxLine(c,ax-7,wy+5,ax+17,wy-7,"#a27b54",3);pe(c,ax+17,wy-7,6,6,"#5686a1");pe(c,ax+17,wy-7,4,4,"#b5eaed");rect(c,ax+16,wy-9,2,3,"#f5f0d9")}else{haft(ax,wy,18);pp(c,[[ax-4,wy-18],[ax,wy-24],[ax+5,wy-20],[ax+5,wy-15],[ax,wy-12],[ax-4,wy-15]],"#486985");pp(c,[[ax-2,wy-18],[ax,wy-22],[ax+3,wy-19],[ax+2,wy-15],[ax-1,wy-15]],"#9ee4e8");rect(c,ax,wy-21,1,4,"#eef4eb");rect(c,ax-3,wy-13,8,2,gold)}}
 else if(id==="cleric"){if(atk&&side){pxLine(c,ax-4,ay+3,ax+12,ay-4,"#a57e51",3);metalPlate(c,ax+10,ay-9,10,10,"#bdab7d");rect(c,ax+14,ay-8,2,8,"#f3dd9d")}else{haft(ax,ay,12);metalPlate(c,ax-4,ay-14,10,8,"#bdab7d");rect(c,ax,ay-15,2,10,"#f3dd9d")}let bx=side?-8:-13;rect(c,bx-4,-18,10,11,"#6b4141");rect(c,bx-3,-17,8,8,"#d5c6a2");rect(c,bx,-17,1,8,"#8a735d");rect(c,bx-2,-15,2,1,"#897d62");rect(c,bx+2,-14,2,1,"#897d62")}
 c.setTransform(1,0,0,1,0,0);return inkSprite(d)
}
function a11Dwarf(c,x,y,cl,dir=2,phase=0,att=0,cloak=true,scale=1){dir=dir>=0&&dir<=3?dir:2;let walk=phase?1+Math.floor(phase*1.35)%3:0,atk=att>0?(att>.16?2:1):0,key=['d',cl.id,cl.color,cl.beard,cl.metal,dir,walk,atk,cloak].join('|');if(!a11Sprites.has(key))a11Sprites.set(key,makeDwarfFrame(cl,dir,walk,atk,cloak));a11Shadow(c,x,y,12*scale);c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);c.drawImage(a11Sprites.get(key),-41,-49);c.restore()}
dwarf=a11Dwarf;
function beastFrame(e,dir,walk,att){let d=imageCanvas(62,54),c=d.getContext('2d');c.translate(31,45);let col=e.color,dk=shade(col,-43),mid=shade(col,-8),hi=shade(col,34),ink="#262331",eye=e.tier===3?"#f3a764":"#ffc687",s=walk===1?2:walk===3?-2:0,side=dir===1||dir===3,back=dir===0;if(dir===3)c.scale(-1,1);
 if(e.shape==="grub"){for(let i=0;i<5;i++){let x=-12+i*5,y=-6+Math.round(Math.sin(walk+i)*2);pe(c,x,y,5,7,dk);pe(c,x,y-1,4,5,mid);rect(c,x-2,y-5,4,2,hi);rect(c,x-2,y+2,3,1,shade(col,-20))}rect(c,10,-9,2,2,eye);rect(c,11,-5,3,1,dk)}
 else if(e.shape==="spider"||e.shape==="beetle"){let body=e.shape==="spider"?8:10;
 for(let i=0;i<4;i++){let y=-16+i*4,xx=11+((i%2?s:-s));pxLine(c,-5,y,-xx,y-4,dk,3);pxLine(c,-xx,y-4,-16,y+3,mid,2);pxLine(c,-xx,y-3,-15,y+2,hi);pxLine(c,5,y,xx,y-4,dk,3);pxLine(c,xx,y-4,16,y+3,mid,2);pxLine(c,xx,y-3,15,y+2,hi)}
 pe(c,0,-15,body,10,dk);pe(c,-1,-16,body-2,8,mid);pe(c,-3,-18,4,5,hi);rect(c,-4,-20,4,2,shade(col,50));if(e.shape==="beetle"){rect(c,0,-23,1,16,dk);smallRune(c,-1,-19,shade(col,54))}else {rect(c,-2,-14,4,2,shade(col,16));rect(c,-2,-12,2,2,dk)}pe(c,0,-5,6,5,dk);pe(c,0,-6,5,4,mid);rect(c,-4,-5,2,2,eye);rect(c,2,-5,2,2,eye);rect(c,-3,-1,2,4,"#c1ae8e");rect(c,2,-1,2,4,"#c1ae8e")}
 else if(e.shape==="rat"||e.shape==="wolf"){let rat=e.shape==="rat",w=rat?9:13;
 if(!side){let ry=rat?8:12;pe(c,0,-11,rat?6:8,ry,dk);pe(c,0,-12,rat?5:7,ry-2,mid);rect(c,-3,-19,6,4,hi);let y=back?-23:-8;pe(c,0,y,rat?5:7,6,dk);pe(c,0,y-1,rat?4:6,5,mid);pp(c,[[-6,y-3],[-7,y-10],[-2,y-7],[-2,y-3]],mid);pp(c,[[6,y-3],[7,y-10],[2,y-7],[2,y-3]],mid);if(!back){rect(c,-3,y-1,2,2,eye);rect(c,2,y-1,2,2,eye);rect(c,-1,y+3,3,2,ink)}else pxLine(c,0,-6,s+2,2,dk,2);for(let i of [-1,1]){rect(c,i*5-2,-7+i*s,4,7,dk);rect(c,i*5-2,-1+i*s,4,2,hi)}}
 else {pp(c,[[-w-2,-10],[-w+3,-17],[w-4,-17],[w+1,-12],[w-2,-6],[-w+2,-5]],dk);pp(c,[[-w+2,-13],[-w+4,-16],[w-5,-16],[w-2,-10],[w-4,-7],[-w+2,-7]],mid);rect(c,-w+4,-15,w*2-9,3,hi);pxLine(c,-w+3,-11,-w-8,-16+s,dk,3);pxLine(c,-w+1,-12,-w-7,-17+s,hi);
 for(let i=0;i<4;i++){let x=-w+3+i*Math.floor((w*2-6)/3),y=i%2?s:-s;pxLine(c,x,-8,x+y,-1,dk,3);rect(c,x+y,-2,4,2,mid)}
 pp(c,[[w-5,-15],[w-3,-23],[w+1,-19],[w+3,-23],[w+6,-16],[w+10,-13],[w+9,-8],[w+2,-7],[w-3,-11]],dk);pp(c,[[w-2,-16],[w+2,-18],[w+5,-15],[w+8,-12],[w+7,-10],[w+2,-9],[w-1,-12]],mid);rect(c,w-1,-15,4,2,hi);rect(c,w+3,-14,2,2,eye);rect(c,w+8,-11,2,2,ink);rect(c,w+3,-9,4,1,shade(col,54))}
 }
 else if(e.shape==="bat"){let flap=walk===1?5:walk===3?-4:0;pp(c,[[0,-16],[-8,-21-flap],[-21,-20-flap],[-17,-12],[-11,-14],[-7,-8],[-4,-12]],dk);pp(c,[[0,-16],[8,-21-flap],[21,-20-flap],[17,-12],[11,-14],[7,-8],[4,-12]],dk);pxLine(c,-19,-19-flap,-5,-13,hi);pxLine(c,19,-19-flap,5,-13,hi);pe(c,0,-15,6,7,mid);rect(c,-3,-21,2,5,hi);rect(c,2,-21,2,5,hi);rect(c,-3,-16,2,2,eye);rect(c,2,-16,2,2,eye)}
 else if(e.shape==="wisp"){let y=walk===2?-2:0;pp(c,[[0,-35+y],[-5,-28+y],[-10,-23+y],[-7,-13+y],[-3,-10+y],[-1,-2+y],[4,-8+y],[7,-12+y],[9,-24+y],[4,-29+y]],dk);pp(c,[[0,-32+y],[-5,-24+y],[-6,-17+y],[-1,-11+y],[3,-15+y],[6,-23+y],[3,-29+y]],col);pp(c,[[0,-29+y],[-3,-24+y],[-2,-18+y],[1,-14+y],[3,-20+y],[3,-25+y]],hi);rect(c,-3,-22+y,2,2,"#f8f4db");rect(c,2,-22+y,2,2,"#f8f4db")}
 else if(e.shape==="dwarf"){let ce={id:e.tier===3?"templar":"knight",armor:"Heavy",color:dk,metal:col,beard:hi};return makeDwarfFrame(ce,dir,walk,att,true)}
 else {let bone=e.shape==="skeleton",hood=e.shape==="hood",heavy=e.shape==="golem",fung=e.shape==="fungus",imp=e.shape==="imp",w=heavy?13:8,bodyY=heavy?-25:-21;
 for(let i of [-1,1]){let x=i*(w-4)-3,y=-7+i*s;leather(c,x,y-4,6,10,dk);rect(c,x-1,y+4,8,3,mid);rect(c,x,y+4,5,1,hi)}
 if(bone){let bcol=col;rect(c,-2,-25,4,15,dk);rect(c,-1,-24,2,13,hi);for(let yy=-22;yy<-12;yy+=4){rect(c,-6,yy,12,2,bcol);rect(c,-6,yy,4,1,hi);rect(c,3,yy,3,1,hi)}rect(c,-5,-11,10,4,mid);rect(c,-3,-9,6,2,dk);}
 else if(heavy){metalPlate(c,-w,bodyY,w*2,19,mid);metalPlate(c,-w,-25,8,9,col);metalPlate(c,w-8,-25,8,9,col);smallRune(c,-2,-20,shade(col,65));pxLine(c,-4,-14,4,-9,dk);rect(c,-9,-7,18,2,dk)}
 else {leather(c,-w,bodyY,w*2,15,dk);rect(c,-w+2,-20,w*2-4,11,mid);pxLine(c,-5,-19,-4,-11,hi);rect(c,-w,-9,w*2,3,"#45353b");}
 for(let i of [-1,1]){let x=i*(w+1)-3;metalPlate(c,x,bodyY+1,6,9,heavy?col:mid);rect(c,x+1,bodyY+8,4,5,hi);rect(c,x,bodyY+11,6,2,dk)}
 let headY=heavy?-34:-32;
 if(hood){pp(c,[[0,headY-7],[-8,headY],[-9,headY+8],[-5,headY+13],[5,headY+13],[9,headY+8],[8,headY]],dk);pp(c,[[0,headY-5],[-6,headY+1],[-7,headY+8],[6,headY+9],[7,headY+1]],col);pxLine(c,-5,headY+1,-6,headY+6,hi);if(!back){rect(c,-5,headY+3,10,7,ink);rect(c,-4,headY+5,2,2,eye);rect(c,2,headY+5,2,2,eye)}}
 else if(fung){rect(c,-5,headY+4,10,10,mid);rect(c,-4,headY+5,6,4,hi);pp(c,[[-13,headY+2],[-10,headY-5],[-3,headY-8],[4,headY-8],[11,headY-4],[14,headY+2],[11,headY+5],[-10,headY+5]],dk);pp(c,[[-11,headY+1],[-8,headY-4],[-2,headY-6],[4,headY-6],[10,headY-3],[11,headY+2]],col);rect(c,-6,headY-4,4,2,hi);rect(c,3,headY-5,3,2,hi)}
 else {let hw=heavy?9:7;pp(c,[[-hw,headY+3],[-hw+2,headY-2],[hw-2,headY-2],[hw,headY+3],[hw,headY+9],[hw-3,headY+12],[-hw+3,headY+12],[-hw,headY+9]],dk);pp(c,[[-hw+1,headY+2],[-hw+3,headY],[hw-3,headY],[hw-1,headY+2],[hw-1,headY+8],[hw-3,headY+10],[-hw+3,headY+10],[-hw+1,headY+8]],col);rect(c,-hw+3,headY+1,hw*2-6,2,hi);if(!back){rect(c,-5,headY+5,4,3,bone?ink:dk);rect(c,2,headY+5,4,3,bone?ink:dk);if(!bone){rect(c,-4,headY+5,2,2,eye);rect(c,3,headY+5,2,2,eye)}if(bone){rect(c,-1,headY+8,2,2,ink);for(let i=-3;i<=3;i+=3)rect(c,i,headY+12,2,2,hi)}else rect(c,-2,headY+10,4,1,dk)}
 if(imp){pp(c,[[-6,headY+3],[-11,headY-5],[-8,headY-6],[-3,headY]],hi);pp(c,[[6,headY+3],[11,headY-5],[8,headY-6],[3,headY]],hi)}}
 if(hood||bone){let x=w+5;rect(c,x,-30,3,27,"#654e3f");rect(c,x,-30,1,26,"#bb966c");if(hood){pe(c,x+1,-31,5,5,dk);pe(c,x+1,-31,3,3,hi);rect(c,x,-33,2,2,"#ece5d4")}else {pp(c,[[x-2,-17],[x+1,-35],[x+4,-31],[x+3,-17]],"#acb6bb");rect(c,x-4,-18,9,2,"#a48d64")}}
 }
 c.setTransform(1,0,0,1,0,0);return inkSprite(d)
}
beast=function(c,x,y,e,phase=0,dir=2,size=1,att=0){let walk=phase?1+Math.floor(phase)%3:0,key=['e',e.id,e.shape,e.color,e.tier,dir,walk,!!att].join('|');if(!a11Sprites.has(key))a11Sprites.set(key,beastFrame(e,dir,walk,att?2:0));a11Shadow(c,x,y,11*size);c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size);c.imageSmoothingEnabled=false;let d=a11Sprites.get(key);c.drawImage(d,-(d.width===82?41:31),-(d.width===82?49:45));c.restore()}
petArt=function(c,x,y,id,phase,dir){if(id==="raven"){a11Shadow(c,x,y,8);let f=Math.floor(phase*1.7)%3,flap=[0,5,-3][f],key=['p',id,f,dir].join(':');if(!a11Sprites.has(key)){let d=imageCanvas(46,38),p=d.getContext('2d');p.translate(23,27);let sy=dir===0?-1:1;pp(p,[[0,-9],[-8,-14-flap],[-18,-15-flap],[-14,-7],[-11,-9],[-8,-4],[-4,-7]],"#2f3547");pp(p,[[0,-9],[8,-14-flap],[18,-15-flap],[14,-7],[11,-9],[8,-4],[4,-7]],"#2f3547");pxLine(p,-15,-14-flap,-5,-8,"#59647c");pxLine(p,15,-14-flap,5,-8,"#59647c");pe(p,0,-8,5,9,"#202737");rect(p,-3,-11,5,5,"#43536a");rect(p,-2,-15,3,3,"#718299");if(dir===1||dir===3){let v=dir===1?1:-1;pp(p,[[v*3,-14],[v*9,-12],[v*3,-10]],"#b78d5f");rect(p,v*2-1,-14,2,1,"#dfb965")}else if(dir===2){rect(p,-2,-12,1,1,"#e5c16c");rect(p,2,-12,1,1,"#e5c16c");rect(p,-1,-10,3,2,"#b49164")}else pp(p,[[-3,-1],[0,4],[3,-1]],"#202737");p.setTransform(1,0,0,1,0,0);a11Sprites.set(key,inkSprite(d))}c.drawImage(a11Sprites.get(key),Math.round(x)-23,Math.round(y)-32)}else beast(c,x,y,{id:id,shape:"wolf",color:id==="wolf"?"#9e9589":"#545066",tier:0},phase,dir,.76)}
// Detailed, original furniture and dungeon objects. Warm oak contrasts with cold stone.
function brass(c,x,y,w,h){metalPlate(c,x,y,w,h,"#a68a58")}
function ring(c,x,y,r,col){pe(c,x,y,r,r,col);pe(c,x,y,r-2,r-2,shade(col,-52));pe(c,x,y-1,r-3,r-3,shade(col,-24))}
function cask(c,x,y,v=0,small=false){let w=small?7:10,h=small?17:24,wood=["#98633e","#805949","#a67b52","#7b4b38"][v%4];pe(c,x,y-h+5,w,6,"#2d242b");pp(c,[[x-w,y-h+4],[x-w-1,y-9],[x-w+2,y-2],[x+w-2,y-2],[x+w+1,y-9],[x+w,y-h+4]],"#33262b");pp(c,[[x-w+1,y-h+5],[x-w,y-10],[x-w+2,y-3],[x+w-2,y-3],[x+w,y-10],[x+w-1,y-h+5]],wood);for(let a=-w+3;a<=w-2;a+=4){pxLine(c,x+a,y-h+5,x+Math.round(a*.8),y-4,shade(wood,-32));pxLine(c,x+a+1,y-h+5,x+Math.round(a*.8)+1,y-5,shade(wood,21))}pe(c,x,y-h+4,w,5,"#593b31");pe(c,x,y-h+3,w-2,4,shade(wood,23));rect(c,x-w+3,y-h+2,w*2-6,1,shade(wood,-25));rect(c,x-w+4,y-h+4,w*2-8,1,shade(wood,38));for(let sy of [y-h+9,y-7]){rect(c,x-w,sy,w*2,3,"#42404a");rect(c,x-w+1,sy,w*2-2,1,"#8c8481");rect(c,x-w+2,sy+2,w*2-4,1,"#595560");rect(c,x-w+3,sy+1,1,1,"#c2a984");rect(c,x+w-4,sy+1,1,1,"#c2a984")}}
function crate11(c,x,y,wide=20,h=23,v=0){let a=["#986245","#7e523d","#ad8057","#704a38"][v%4];rect(c,x-wide/2-1,y-h,wide+2,h,"#30242b");rect(c,x-wide/2,y-h+1,wide,h-1,shade(a,-14));for(let yy=y-h+2;yy<y-2;yy+=6)woodBoard(c,x-wide/2+2,yy,wide-4,6,a,0);timberFrame(c,x-wide/2,y-h,wide,4,shade(a,13));timberFrame(c,x-wide/2,y-4,wide,4,shade(a,-12));timberFrame(c,x-wide/2,y-h,5,h,a);timberFrame(c,x+wide/2-5,y-h,5,h,a);pxLine(c,x-wide/2+4,y-h+4,x+wide/2-5,y-5,shade(a,16),3)}
function pot11(c,x,y,v=0){let col=["#555263","#695363","#6a6158","#485b63","#775345"][v%5];pe(c,x,y-7,9,9,"#282733");pe(c,x,y-8,8,8,col);pe(c,x-3,y-10,3,5,shade(col,24));rect(c,x-5,y-17,10,5,shade(col,-18));pe(c,x,y-17,6,3,shade(col,22));pe(c,x,y-17,4,2,"#302c36");rect(c,x-6,y-6,11,2,shade(col,15));rect(c,x-5,y-4,9,1,shade(col,-15))}
function lamp11(c,x,y,t,stone=false){if(stone){rect(c,x-7,y-6,14,5,"#39353e");pebble(c,x-8,y-13,16,8,"#726c70",0);rect(c,x-6,y-14,12,3,"#2b292f");rect(c,x-3,y-14,6,2,"#b55533")}else{rect(c,x-2,y-18,4,18,"#493332");rect(c,x-1,y-16,1,14,"#b48b58");rect(c,x-5,y-20,10,7,"#534651");rect(c,x-4,y-20,8,2,"#b0a17b");rect(c,x-3,y-13,6,1,"#272631")}flame11(c,x,y-(stone?15:22),t,stone?1.04:.72)}
function flame11(c,x,y,t,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);let f=Math.floor(t*8)%4,shift=[-1,1,2,0][f];pp(c,[[-8,0],[-10,-5],[-6,-12],[-2,-10],[shift,-20],[5,-13],[8,-8],[9,-3],[5,2]],"#913d35");pp(c,[[-6,0],[-7,-6],[-3,-12],[shift,-17],[5,-9],[6,-2],[3,1]],"#ed783c");pp(c,[[-4,0],[-4,-5],[0,-11],[3,-7],[4,-1],[1,1]],"#f9b94d");pp(c,[[-2,0],[0,-7],[2,-4],[2,0]],"#fff0ac");c.restore()}
function stoneArch(c,x,y,w,h,stone="#696b80",opening="#2c2936",door=false,v=0){
 // Arched recess in an architectural wall, not a traversable fake entrance.
 let r=w/2,cy=y-h+Math.round(w*.5);pp(c,[[x-r,y],[x-r,cy],[x-r+3,cy-6],[x-r+8,cy-11],[x-3,cy-13],[x+3,cy-13],[x+r-8,cy-11],[x+r-3,cy-6],[x+r,cy],[x+r,y]],"#252532");
 let inner=w/2-5;pp(c,[[x-inner,y-1],[x-inner,cy],[x-inner+3,cy-5],[x-3,cy-8],[x+3,cy-8],[x+inner-3,cy-5],[x+inner,cy],[x+inner,y-1]],opening);
 for(let yy=y-7;yy>=cy;yy-=7){pebble(c,x-r,yy,6,8,stone,-3);pebble(c,x+r-6,yy,6,8,stone,1)}
 for(let i=0;i<7;i++){let a=Math.PI+i*Math.PI/6,xx=Math.round(x+Math.cos(a)*(r-3)),yy=Math.round(cy+Math.sin(a)*(r-3));pebble(c,xx-3,yy-3,7,7,stone,Math.round(hash(i,v)*12)-5)}
 if(door){for(let i=-inner+1;i<inner;i+=4){let top=cy-7+Math.round(Math.abs(i)*.34);rect(c,x+i,top,3,y-top-1,["#7c4d35","#a96d40","#93603f"][(i+32)%3]);rect(c,x+i,top,1,y-top-2,"#c38b57")}pxLine(c,x-inner+1,y-8,x+inner-1,y-8,"#53414a",2);rect(c,x+inner-4,y-11,2,3,"#d4b075")}
 rect(c,x-r-2,y,w+4,2,shade(stone,-23))
}
function archPass(c,x,y,home=false,variant=0,vertical=false){
 // Real passage mouth. Side piers never extend into the walkable central channel.
 let m=home?"#a57450":"#78798c",half=vertical?43:45;
 if(home){timberFrame(c,x-half,y-22,8,24,"#9a5d3e");timberFrame(c,x+half-8,y-22,8,24,"#9a5d3e");timberFrame(c,x-half,y-26,half*2,6,"#915637");rect(c,x-3,y-25,6,3,"#c59a64")}
 else{for(let j=0;j<3;j++){pebble(c,x-half,y-7-j*8,8,8,m,0);pebble(c,x+half-8,y-7-j*8,8,8,m,-2)}for(let i=0;i<10;i++)pebble(c,x-half+i*9,y-27,9,7,m,i%2?5:-2);rect(c,x-4,y-27,8,6,"#918e83");smallRune(c,x,y-27,"#493e48")}
}
function prop11(c,x,y,type,v=0,t=0){c.save();c.translate(Math.round(x),Math.round(y));let wood=["#9f6744","#89533e","#a28058","#765042","#634739","#ad7650","#69534c","#ab7640","#8b7a64","#b89459","#765b55","#b06d3c","#815b48","#906447","#634f46","#996d4e","#785347","#7f685a","#55494c","#a97b48"][v%20],cloth=["#6a4947","#48675e","#56627c","#807749","#765a73","#8c5c4c","#466864","#695573","#70664d","#874c4d"][v%10],metal=["#8d98a8","#9c906e","#7a879a","#aa9c81"][v%4],g="#c6a674";
 if(!["rug","rune","debris","grate","threshold","stoneRim"].includes(type))a11Shadow(c,0,1,type==="fireplace"?23:type==="barrel"?11:13);
 switch(type){
 case "barrel":cask(c,0,0,v);break;
 case "cache":crate11(c,0,0,23,24,v);break;
 case "chest":{rect(c,-13,-15,26,16,"#2c232a");rect(c,-12,-13,24,12,shade(wood,-14));for(let y=-12;y<-1;y+=4)woodBoard(c,-11,y,22,4,wood,-5);pp(c,[[-13,-15],[-13,-20],[-10,-24],[10,-24],[13,-20],[13,-15]],"#32262b");pp(c,[[-12,-16],[-12,-20],[-9,-23],[9,-23],[12,-20],[12,-16]],wood);rect(c,-8,-22,16,2,shade(wood,26));rect(c,-11,-19,22,2,shade(wood,14));for(let xx of [-10,8]){rect(c,xx,-23,3,21,"#554f54");rect(c,xx,-22,1,19,"#9e9b91");rect(c,xx,-8,3,1,g)}brass(c,-4,-17,8,8);rect(c,-1,-14,2,3,"#564133");break;}
 case "torch":lamp11(c,0,0,t,false);break;
 case "brazier":lamp11(c,0,0,t,true);break;
 case "lamp":{rect(c,-5,-13,10,12,"#544045");brass(c,-7,-15,14,5);pp(c,[[-7,-16],[-6,-25],[0,-30],[6,-25],[7,-16]],"#2e303c");pp(c,[[-5,-17],[-4,-24],[0,-27],[4,-24],[5,-17]],["#8dd5de","#eacb7f","#b6a4e7"][v%3]);rect(c,-3,-23,3,4,"#edeee4");rect(c,-7,-16,14,2,g);break;}
 case "rug":{let ww=24,hh=17;rect(c,-ww,-hh,ww*2,hh+10,"#261f29");rect(c,-ww+1,-hh+1,ww*2-2,hh+8,shade(cloth,22));rect(c,-ww+3,-hh+3,ww*2-6,hh+4,shade(cloth,-13));rect(c,-ww+5,-hh+5,ww*2-10,hh,cloth);for(let i=-20;i<21;i+=4){rect(c,i,-hh+2,2,2,g);rect(c,i,hh-11,2,2,g);rect(c,i,-hh-1,1,2,shade(cloth,25));rect(c,i,hh-8,1,2,shade(cloth,25))}for(let i=0;i<3;i++){let dx=(i-1)*13,yy=-5;pp(c,[[dx,yy-5],[dx+5,yy],[dx,yy+5],[dx-5,yy]],shade(cloth,25));pp(c,[[dx,yy-3],[dx+3,yy],[dx,yy+3],[dx-3,yy]],g);rect(c,dx,yy,1,1,shade(cloth,-20))}break;}
 case "table":case "bench":{let table=type==="table",w=table?24:18,h=table?20:10;for(let i of [-1,1]){timberFrame(c,i*(w-5)-3,-10,7,11,shade(wood,-8));}rect(c,-w,-h-10,w*2,h+3,"#382831");for(let y=-h-9;y<-8;y+=5)woodBoard(c,-w+1,y,w*2-2,6,wood,0);timberFrame(c,-w,-12,w*2,5,shade(wood,-5));rect(c,-w+2,-h-9,w*2-4,1,shade(wood,33));if(table){if(v%3===1){rect(c,-4,-h-8,9,h-5,cloth);rect(c,-3,-h-7,7,1,g);rect(c,-3,-h+4,7,1,g)}if(v%3===2){rect(c,5,-h-5,11,6,"#47353d");rect(c,6,-h-4,9,4,"#bfac80");rect(c,10,-h-4,1,4,"#80654d")}pe(c,-12,-h-3,7,4,"#574137");pe(c,-12,-h-4,6,3,"#b7b5a4");pe(c,-12,-h-4,4,2,"#d9d1b8");rect(c,-14,-h-4,4,2,"#a5794e");rect(c,-3,-h-2,5,7,"#67443b");rect(c,-2,-h-3,3,5,"#a7835d");rect(c,2,-h+1,2,3,"#ad8a62");rect(c,11,-h,4,5,"#ebe0be");rect(c,12,-h-3,2,3,"#f5b452");}break;}
 case "shelf":case "cabinet":{let ww=16;timberFrame(c,-ww,-38,ww*2,37,wood);rect(c,-ww+3,-34,ww*2-6,29,"#3e2e32");for(let j=0;j<3;j++){let y=-33+j*10;for(let i=0;i<7;i++){let x=-ww+4+i*4,bcol=["#a76c48","#48696a","#8f7653","#84627b","#71836f","#9a4f45","#b69e69"][(i+j+v)%7];if(type==="cabinet"){if(j===2){rect(c,x,y+1,3,7,shade(wood,-22));rect(c,x,y+1,3,1,shade(wood,27));rect(c,x+1,y+4,1,2,g)}else{pe(c,x+1,y+5,2,3,bcol);rect(c,x,y,2,3,"#d0c6a6");rect(c,x,y+4,1,2,shade(bcol,24))}}else{rect(c,x,y+1+(i%2),3,7-i%2,bcol);rect(c,x,y+2,1,5,shade(bcol,26));rect(c,x,y+5,3,1,g)}}timberFrame(c,-ww+1,y+8,ww*2-2,3,wood)}timberFrame(c,-ww-1,-39,ww*2+2,5,shade(wood,10));timberFrame(c,-ww,-4,ww*2,4,wood);break;}
 case "banner":{rect(c,-14,-35,28,3,"#4d392f");rect(c,-13,-35,26,1,g);pe(c,-14,-34,2,2,g);pe(c,14,-34,2,2,g);pp(c,[[-11,-32],[11,-32],[11,-9],[5,-5],[0,-1],[-5,-5],[-11,-9]],shade(cloth,-20));pp(c,[[-9,-31],[9,-31],[9,-10],[0,-4],[-9,-10]],cloth);pxLine(c,-8,-29,-8,-11,g);pxLine(c,8,-29,8,-11,g);smallRune(c,-1,-25,g);pxLine(c,0,-18,4,-14,g);pxLine(c,0,-18,-4,-14,g);break;}
 case "rack":{timberFrame(c,-15,-32,30,31,wood);rect(c,-11,-28,22,25,"#423035");for(let i=-9;i<=9;i+=9){pp(c,[[i-1,-29],[i+1,-31],[i+3,-27],[i+2,-11],[i-1,-11]],metal);rect(c,i,-27,1,15,shade(metal,38));rect(c,i-3,-12,8,2,g);rect(c,i,-10,3,6,"#9a6240")}timberFrame(c,-16,-5,32,5,wood);break;}
 case "shield":{pp(c,[[-13,-27],[13,-27],[15,-15],[9,-6],[0,0],[-9,-6],[-15,-15]],"#332832");pp(c,[[-11,-25],[11,-25],[13,-15],[7,-7],[0,-2],[-7,-7],[-13,-15]],g);pp(c,[[-9,-23],[9,-23],[11,-15],[6,-8],[0,-4],[-6,-8],[-11,-15]],cloth);rect(c,-1,-22,3,16,metal);rect(c,-7,-17,14,3,metal);ring(c,0,-14,5,g);break;}
 case "statue":{rect(c,-14,-8,28,9,"#403c49");pebble(c,-13,-9,26,8,"#777580",-4);beast(c,0,-8,{id:"stat"+v,shape:"dwarf",color:metal,tier:1},0,2,.80);break;}
 case "book":{timberFrame(c,-4,-13,8,14,shade(wood,-11));timberFrame(c,-12,-3,24,4,wood);c.translate(0,-10);pp(c,[[-13,-18],[0,-15],[13,-18],[13,-3],[0,0],[-13,-3]],"#5b3b39");pp(c,[[-12,-16],[0,-13],[12,-16],[12,-4],[0,-1],[-12,-4]],"#e1cfaa");pxLine(c,0,-13,0,-2,"#8c7156");for(let j=0;j<4;j++){rect(c,-9,-13+j*2,6,1,"#8d7a5f");rect(c,3,-13+j*2,6,1,"#8d7a5f")}rect(c,-12,-3,12,1,"#9a805e");rect(c,1,-3,11,1,"#9a805e");break;}
 case "anvil":{timberFrame(c,-9,-13,18,13,wood);pp(c,[[-15,-24],[14,-24],[10,-17],[4,-16],[4,-11],[-5,-11],[-5,-17],[-15,-19]],"#454754");pp(c,[[-14,-23],[13,-23],[9,-19],[2,-18],[2,-13],[-3,-13],[-3,-19],[-14,-20]],metal);rect(c,-12,-23,23,2,shade(metal,33));rect(c,-3,-17,5,3,shade(metal,-30));break;}
 case "horn":{pp(c,[[-11,-20],[-6,-22],[-3,-13],[3,-9],[12,-11],[10,-4],[3,0],[-5,-4]],"#57413a");pp(c,[[-10,-19],[-7,-20],[-4,-12],[3,-7],[10,-9],[8,-4],[2,-2],[-4,-6]],"#c2a775");pxLine(c,-7,-17,-4,-11,"#f0d4a0");rect(c,-11,-20,5,2,g);rect(c,7,-8,4,2,g);break;}
 case "plant":{pot11(c,0,0,v);for(let i=0;i<10;i++){let xx=Math.round(Math.sin(i*2.3)*12),yy=-18-Math.round(hash(i,v)*14);pxLine(c,0,-14,xx,yy,"#385143",2);pe(c,xx,yy,5,3,i%2?"#649168":"#4f7254");rect(c,xx-2,yy-1,3,1,"#a4b17b")}break;}
 case "pillar":{if(v===1){timberFrame(c,-9,-33,18,34,"#7e4f39");timberFrame(c,-11,-35,22,6,"#a67048");timberFrame(c,-11,-6,22,7,"#6d4835");brass(c,-3,-19,6,6)}else{rect(c,-12,-35,24,36,"#353441");for(let y=-34;y<0;y+=8){pebble(c,-11,y,22,8,"#666b7c",0)}pebble(c,-14,-36,28,8,"#848697",1);pebble(c,-14,-7,28,8,"#787a89",-8);rect(c,-9,-26,3,17,"#878a98");rect(c,8,-26,3,17,"#4a4b5d")}break;}
 case "fireplace":{rect(c,-14,-65,28,28,"#3c343b");for(let y=-64;y<-39;y+=7)for(let x=-13;x<14;x+=9)pebble(c,x,y,9,7,"#847971",-4);rect(c,-16,-65,32,5,"#a39486");rect(c,-29,-1,58,7,"#43383b");rect(c,-28,0,56,3,"#a18c7b");rect(c,-27,-43,54,43,"#302a33");for(let yy=-42;yy<0;yy+=8)for(let xx=-26;xx<26;xx+=10)pebble(c,xx,yy,10,8,"#77736e",Math.round(hash(xx,yy)*14)-7);stoneArch(c,0,-1,44,34,"#91867d","#251f28",false,v);rect(c,-14,-6,28,4,"#453035");pxLine(c,-13,-4,13,-4,"#b2653d",2);flame11(c,0,-7,t,1.45);rect(c,-25,-1,50,4,"#5f5757");rect(c,-24,-1,48,1,"#aa9690");break;}
 case "stairs":{rect(c,-17,-26,34,31,"#302d3b");rect(c,-15,-24,30,27,"#47495d");for(let i=0;i<7;i++){let yy=-22+i*3;rect(c,-12,yy,24,2,shade("#888b98",i*4-16));rect(c,-12,yy+2,24,1,"#3d4050")}for(let xx of [-16,12]){for(let y=-24;y<5;y+=7)pebble(c,xx,y,5,7,"#9a9a9c",-4)}break;}
 case "pot":pot11(c,0,0,v);break;
 case "rune":{pp(c,[[0,-16],[12,-8],[0,1],[-12,-8]],"#47474e");pp(c,[[0,-14],[10,-8],[0,-1],[-10,-8]],"#8b8064");pp(c,[[0,-12],[8,-8],[0,-3],[-8,-8]],"#484a58");smallRune(c,-1,-11,"#d3bd7e");break;}
 case "debris":{for(let j=0;j<6;j++){let xx=Math.round(hash(j,v,29)*26)-13,yy=Math.round(hash(j,v,42)*12)-7;pebble(c,xx,yy,4+j%4,3+j%3,"#727486",-9)}break;}
 case "grate":{rect(c,-10,-10,20,18,"#323442");rect(c,-9,-9,18,16,"#56586a");for(let x=-7;x<8;x+=4)rect(c,x,-7,2,12,"#2b2f3b");for(let y=-7;y<6;y+=5)rect(c,-7,y,14,1,"#8b8b94");rect(c,-10,-10,20,1,"#a09ca0");break;}
 case "dais":{
  let f="#777889";rect(c,-31,-29,62,58,"#565869");rect(c,-29,-27,58,54,"#9796a1");rect(c,-26,-24,52,48,"#74778a");for(let y=-24;y<24;y+=16)for(let x=-26;x<26;x+=17){rect(c,x,y,16,15,"#777b8d");rect(c,x,y,15,1,"#878b98");rect(c,x,y+14,16,1,"#666a78")}for(let x=-22;x<23;x+=8){pebble(c,x,-28,8,6,"#acabb0",-10);pebble(c,x,24,8,6,"#82828c",-6)}rect(c,-13,28,26,3,"#a5a4a8");rect(c,-13,31,26,3,"#6f7080");rect(c,-13,34,26,2,"#999aa1");break;}
 case "hearthTrim":{for(let x=-15;x<16;x+=8){pebble(c,x,-4,8,8,"#8b7c70",2);rect(c,x+1,-3,6,1,"#bcaa95")}break;}
 case "threshold":{for(let i=0;i<4;i++){pebble(c,-16+i*8,-5,8,9,"#a09e9b",-13)}break;}
 case "ladder":{for(let y=-28;y<0;y+=5){rect(c,-5,y,10,2,"#4c352c");rect(c,-4,y,8,1,"#ba905f")}timberFrame(c,-8,-30,4,32,"#a06b42");timberFrame(c,4,-30,4,32,"#a06b42");break;}
 default:c.restore();oldProp(c,x,y,type,v,t);return;
 }c.restore()
}
prop=prop11;
/* Memoized native pixel furniture: static objects are composited once, not
   rebuilt for each frame. Flames retain their independent animation. */
prop=function(c,x,y,type,v=0,t=0){
 if(["torch","brazier","fireplace"].includes(type))return prop11(c,x,y,type,v,t);
 let k=type+":"+v;if(!a11Props.has(k)){let d=imageCanvas(132,108),g=d.getContext('2d');g.imageSmoothingEnabled=false;prop11(g,66,72,type,v,0);a11Props.set(k,d)}
 c.drawImage(a11Props.get(k),Math.round(x)-66,Math.round(y)-72)
}
