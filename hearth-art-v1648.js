"use strict";
/* The Hall of the Ancestors — original, native-pixel architecture.
   All painting is separate from the collectible inventory and dungeon renderer.
   World coordinates, collision footprints, services and discovery IDs remain stable. */
const vhColors={ink:'#211922',oak:'#865332',dark:'#563725',gold:'#bd9153',light:'#e2bb78',stone:'#5b6260',iron:'#383d40'};
const vhTiles=new Map(),vhStaticArt=new WeakMap(),vhAtlas=new Image();vhAtlas.src=VH_ATLAS_PNG;
function vhAsset(c,key,x,y,w,h,variant=0,cool=false){if(!dhReady(vhAtlas)||!VH_ASSET_RECTS[key])return false;let [sx,sy,sw,sh]=VH_ASSET_RECTS[key];c.save();c.imageSmoothingEnabled=false;if(cool)c.filter='hue-rotate(145deg) saturate(.60)';else if(variant%5===2)c.filter='saturate(.83) brightness(.93)';else if(variant%5===3)c.filter='sepia(.13) brightness(.98)';c.drawImage(vhAtlas,sx,sy,sw,sh,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));c.restore();return true}
const vhR=(x,y,s=0)=>hash(x,y,s);
const vhMod=(n,d)=>((n%d)+d)%d;
const vhTone=(s,n)=>tone(s,n);
function vhPoly(c,ps,col){pp(c,ps,col)}
function vhLine(c,ps,col,w=1){for(let i=1;i<ps.length;i++)pxLine(c,...ps[i-1],...ps[i],col,w)}
function vhDiamond(c,x,y,w,h,col){vhPoly(c,[[x,y-h],[x+w,y],[x,y+h],[x-w,y]],col)}
function vhCarve(c,x,y,w,h,base='#8b5735',gold=false){
 // Interlaced, undercut geometric band: shadow groove + thin sunlit bevel.
 // Repeating knotwork is continuous along the axis, rather than a printed symbol.
 if(w<6||h<6)return;
 let horizontal=w>=h,span=horizontal?w:h,across=horizontal?h:w;
 c.save();c.translate(x,y);if(!horizontal){c.translate(w,0);c.rotate(Math.PI/2)}
 let mid=across/2,amp=Math.max(2,Math.floor(across*.31)),step=amp*2;
 let dark=vhTone(base,-45),bright=gold?'#d3a964':vhTone(base,28);
 rect(c,1,1,span-2,1,vhTone(base,11));rect(c,1,across-2,span-2,1,dark);
 for(let i=2;i+step<span;i+=step){
  let q=[[i,mid],[i+amp,mid-amp],[i+step,mid],[i+amp,mid+amp],[i,mid]];
  vhLine(c,q,dark,3);vhLine(c,q.map(([a,b])=>[a,b-1]),bright,1);
  if(i+step*1.5<span){let v=[[i+amp,mid],[i+step,mid-amp],[i+step+amp,mid],[i+step,mid+amp],[i+amp,mid]];vhLine(c,v,dark,2);vhLine(c,v,base,1)}
  rect(c,i+amp-1,mid-1,2,2,gold?'#a77b45':vhTone(base,-16))
 }
 c.restore()
}
function vhRune(c,x,y,i,col,shadowCol='#443022',size=1){
 const shapes=[[[0,8],[0,0],[5,2],[0,4],[5,6]],[[0,0],[0,8],[5,1],[5,8]],[[2,0],[2,8],[-1,3],[5,3]],[[0,8],[4,0],[8,8],[1,5],[7,5]],[[0,0],[4,4],[0,8],[8,0],[4,4],[8,8]],[[0,8],[0,0],[5,3],[0,5],[5,8]]];
 c.save();c.translate(x,y);c.scale(size,size);let p=shapes[i%shapes.length];vhLine(c,p.map(([a,b])=>[a+1,b+1]),shadowCol,1);vhLine(c,p,col,1);c.restore()
}
function vhOak(c,x,y,w,h,base='#875432',seed=0,vertical=false){
 // Long, directional growth rings, split ends, nailheads and worn bevels.
 if(w<=2||h<=2)return;rect(c,x,y,w,h,vhTone(base,-35));rect(c,x+1,y+1,w-2,h-2,base);
 let long=vertical?h:w,wide=vertical?w:h;
 for(let i=0;i<Math.floor(long*wide/39)+5;i++){let u=2+Math.floor(vhR(i,seed,121)*Math.max(1,long-4)),v=2+Math.floor(vhR(i,seed,122)*Math.max(1,wide-4)),n=Math.min(long-u-1,2+Math.floor(vhR(i,seed,123)*13)),col=vhTone(base,i%4===0?19:i%4===1?-21:i%4===2?7:-10);if(n>0){if(vertical)rect(c,x+v,y+u,1,n,col);else rect(c,x+u,y+v,n,1,col)}}
 rect(c,x+1,y+1,w-2,1,vhTone(base,29));rect(c,x+1,y+2,1,h-3,vhTone(base,13));rect(c,x+1,y+h-2,w-2,1,vhTone(base,-18));rect(c,x+w-2,y+1,1,h-2,vhTone(base,-22))
}
function vhBlock(c,x,y,w,h,base,seed){
 // Cut stone with chipped corners, rough natural strata, bevel and contact shadow.
 let j=Math.max(1,Math.min(3,Math.floor(w/8),Math.floor(h/5)));
 rect(c,x,y,w,h,vhTone(base,-39));vhPoly(c,[[x+j,y+1],[x+w-j-1,y+1],[x+w-2,y+j],[x+w-2,y+h-j-1],[x+w-j-1,y+h-2],[x+j,y+h-2],[x+1,y+h-j-1],[x+1,y+j]],base);
 pxLine(c,x+j,y+1,x+w-j-1,y+1,vhTone(base,22));pxLine(c,x+1,y+j,x+1,y+h-j-1,vhTone(base,12));
 rect(c,x+j,y+h-2,Math.max(1,w-j*2-1),1,vhTone(base,-18));rect(c,x+w-2,y+j,1,Math.max(1,h-j*2-1),vhTone(base,-18));
 for(let i=0;i<Math.floor(w*h/45)+2;i++){let xx=x+2+Math.floor(vhR(i,seed,3)*Math.max(1,w-4)),yy=y+2+Math.floor(vhR(i,seed,8)*Math.max(1,h-4));rect(c,xx,yy,Math.min(w-xx+x-1,1+(i%3===0?2:0)),1,vhTone(base,i%3===0?13:i%3===1?-9:5))}
}
function vhIron(c,x,y,w,h,base='#62676a'){
 rect(c,x,y,w,h,'#25272d');rect(c,x+1,y+1,w-2,h-2,base);rect(c,x+1,y+1,w-2,1,vhTone(base,40));
 rect(c,x+1,y+h-2,w-2,1,vhTone(base,-26));
 for(let a of [x+3,x+w-4])if(w>7){rect(c,a,y+3,2,2,'#2a2524');rect(c,a,y+3,1,1,'#b3a08b')}
}
function vhTile(s,x,y,v,e,wm,zm){
 // Coordinate-based seams are consistent across tile borders; repeat only after
 // several boards/slabs. Cached native 32px rasters are inexpensive on mobile.
 let style=s.floorStyle[y*s.W+x]||0,xx=vhMod(x,12),yy=vhMod(y,12),theme=s.vhTheme[y*s.W+x]||0;
 let key=[v,xx,yy,style,theme,e,wm,zm].join(':');if(vhTiles.has(key))return vhTiles.get(key);
 let d=imageCanvas(32,32),c=d.getContext('2d'),wx=xx*32,wy=yy*32;
 if(v===1){
  if(style===0||style===4||style===5){
   let base=style===4?'#93704d':style===5?'#674735':theme===2?'#76543e':'#805a3e';rect(c,0,0,32,32,vhTone(base,-34));
   for(let gy=Math.floor(wy/12)-1;gy<=Math.floor((wy+31)/12);gy++){
    let row=vhMod(gy,32),off=Math.floor(vhR(row,41)*82),by=gy*12-wy;
    for(let gx=Math.floor((wx+off)/96)-1;gx<=Math.floor((wx+off+31)/96);gx++){
     let bx=gx*96-off-wx,seed=vhMod(gx,4)+row*17,shade=Math.floor(vhR(seed,77)*21)-10;
     vhOak(c,bx,by,96,12,vhTone(base,shade),seed);
     if(bx>=0&&bx<=30){rect(c,bx+3,by+3,1,2,'#443227');rect(c,bx+3,by+6,1,1,'#c19364')}
     if(seed%4===0){let k=bx+30+(seed%11);vhLine(c,[[k-7,by+4],[k-3,by+2],[k+5,by+2],[k+9,by+5],[k+5,by+7],[k-3,by+7],[k-7,by+4]],vhTone(base,-10));vhLine(c,[[k-3,by+4],[k+3,by+3],[k+5,by+5],[k-1,by+6]],vhTone(base,10))}
    }
   }
  }else{
   let b=style===2?'#4a6568':style===3?'#746b54':theme===3?'#6f746b':'#646661';rect(c,0,0,32,32,vhTone(b,-38));
   let h=style===3?16:16,w=style===2?24:32;
   for(let gy=Math.floor(wy/h)-1;gy<=Math.floor((wy+31)/h);gy++){let off=(gy%2)*Math.floor(w/2),by=gy*h-wy;
    for(let gx=Math.floor((wx+off)/w)-1;gx<=Math.floor((wx+off+31)/w);gx++){let bx=gx*w-off-wx,seed=gy*17+gx*23,shade=Math.floor(vhR(gx,gy,57)*20)-10;vhBlock(c,bx,by,w,h,vhTone(b,shade),seed);if(style===3){vhDiamond(c,bx+w/2,by+h/2,4,3,vhTone(b,-16));vhDiamond(c,bx+w/2,by+h/2-1,2,1,'#c49b5d')}}
   }
  }
  // Floor border: stone plinth and decorative inlay rather than a generic black outline.
  let trim=style===2||style===3?'#ac915f':'#987147',shadow='#342a29';
  if(e&1){rect(c,0,0,32,5,shadow);rect(c,0,5,32,2,trim);rect(c,0,7,32,1,vhTone(trim,-24))}
  if(e&2){rect(c,28,0,4,32,shadow);rect(c,26,0,2,32,trim)}
  if(e&4){rect(c,0,28,32,4,shadow);rect(c,0,26,32,2,trim)}
  if(e&8){rect(c,0,0,4,32,shadow);rect(c,4,0,2,32,trim)}
 }else{
  // North walls have a visible elevation, side walls have deep beveled
  // returns, south walls are cut down to show the interior from above.
  let b=theme===1?'#636363':theme===3?'#6c7268':'#71655a';
  rect(c,0,0,32,32,'#302823');
  if(wm&4){
   for(let j=0;j<3;j++)for(let a=-(j%2)*8;a<32;a+=16)vhBlock(c,a,8+j*7,16,7,vhTone(b,Math.floor(vhR(a+xx,j+yy)*13)-6),xx*21+j*27+a);
   vhOak(c,0,0,32,9,'#8e603f',xx*27+yy);vhCarve(c,1,1,30,7,'#8e603f',true);
   rect(c,0,9,32,2,'#3b2d2a');vhOak(c,0,28,32,4,'#593923',xx*9);
   if(xx%3===0){vhOak(c,0,8,6,20,'#865334',yy,true);vhIron(c,0,16,6,6,'#82715c')}
  }else if(wm&2||wm&8){
   for(let j=0;j<4;j++)vhBlock(c,2,j*8,28,8,vhTone(b,(j%2)*10-5),xx*8+yy*4+j);
   let bx=wm&2?22:0;vhOak(c,bx,0,10,32,'#875835',xx*31+yy,true);vhCarve(c,bx+1,2,8,28,'#875835');
   rect(c,wm&2?31:0,0,1,32,'#b49a6e');
  }else{
   for(let j=0;j<2;j++)for(let a=-(j%2)*8;a<32;a+=16)vhBlock(c,a,7+j*11,16,11,vhTone(b,-9),xx*9+yy*19+j);
   vhOak(c,0,0,32,10,'#956542',xx*27+yy);vhCarve(c,0,1,32,8,'#956542',true);
   vhOak(c,0,26,32,6,'#62402b',xx*27+yy);rect(c,0,31,32,1,'#291f21');
  }
  if((wm&1)&&(wm&4)){rect(c,0,26,32,2,'#c39a69')}
 }
 if(vhTiles.size>2600)vhTiles.delete(vhTiles.keys().next().value);vhTiles.set(key,d);return d;
}
function vhPost(c,x,y,h=66,w=24,seed=0){
 x=Math.round(x);y=Math.round(y);w=Math.round(w);let top=y-h,left=x-w/2;
 pe(c,x,y-1,w*.72,7,'#241b1b66');
 // Course-cut basalt base; iron-shod carved oak shaft with animal terminals.
 vhBlock(c,left-3,y-12,w+6,12,'#656763',seed);vhBlock(c,left-2,y-16,w+4,6,'#857b67',seed+1);
 vhOak(c,left+2,top+7,w-4,h-21,'#875232',seed,true);
 vhOak(c,left+5,top+12,w-10,h-32,'#67402c',seed+2,true);vhCarve(c,left+6,top+14,w-12,h-37,'#845331',true);
 vhIron(c,left,top+9,w,7,'#696963');vhIron(c,left,y-23,w,6,'#686363');
 vhOak(c,left-3,top+1,w+6,10,'#a16d43',seed+3);vhCarve(c,left-2,top+2,w+4,8,'#a16d43',true);
 vhPoly(c,[[left-3,top+1],[left-7,top-4],[left-4,top-13],[left+1,top-9],[x,top-4],[x+w/2-1,top-9],[left+w+4,top-13],[left+w+7,top-4],[left+w+3,top+1]],'#382820');
 vhPoly(c,[[left-5,top-4],[left-3,top-10],[left+2,top-6],[x,top-2],[left+w-2,top-6],[left+w+3,top-10],[left+w+5,top-4],[left+w+2,top],[left-2,top]],'#ab784b');
 vhLine(c,[[left-4,top-7],[left+1,top-5],[x,top-2],[left+w-1,top-5],[left+w+4,top-7]],'#e1b47a');
 rect(c,left-3,top-6,2,1,'#dca660');rect(c,left+w+2,top-6,2,1,'#dca660')
}
function vhLantern(c,x,y,t,large=false){
 let k=large?1.35:1;c.save();c.translate(Math.round(x),Math.round(y));c.scale(k,k);
 pe(c,0,0,10,4,'#211c20a0');pxLine(c,0,0,0,-26,'#393232',4);pxLine(c,-1,0,-1,-26,'#9a7751');
 vhIron(c,-7,-28,14,4,'#625c4c');vhPoly(c,[[-8,-29],[-6,-42],[0,-46],[6,-42],[8,-29]],'#261e20');
 vhPoly(c,[[-5,-31],[-4,-40],[0,-42],[4,-40],[5,-31]],'#b56d35');
 rect(c,-3,-39,6,9,'#e3a24b');rect(c,-2,-38,4,7,'#ffd482');rect(c,-1,-38+Math.floor(Math.sin(t*9+x)*2),2,6,'#ffedac');
 pxLine(c,-6,-41,-6,-29,'#9a794f',2);pxLine(c,6,-41,6,-29,'#554631',2);rect(c,-1,-43,2,14,'#765234');
 vhIron(c,-8,-28,16,4,'#6e6450');vhPoly(c,[[-9,-42],[0,-49],[9,-42]],'#514838');vhLine(c,[[-8,-42],[0,-48],[8,-42]],'#b18b55');
 c.restore()
}
function vhWindow(c,p){
 let {x,y}=p,w=p.size||44,h=Math.round(w*1.30),l=Math.round(x-w/2),top=Math.round(y-h);
 // Stained amber and blue glass in a carved, angular dwarven frame.
 vhPoly(c,[[l,y],[l,top+14],[x-13,top+3],[x,top-4],[x+13,top+3],[l+w,top+14],[l+w,y]],'#302725');
 vhPoly(c,[[l+3,y-4],[l+3,top+15],[x-10,top+5],[x,top],[x+10,top+5],[l+w-3,top+15],[l+w-3,y-4]],'#a37a50');
 vhPoly(c,[[l+8,y-8],[l+8,top+19],[x,top+7],[l+w-8,top+19],[l+w-8,y-8]],'#473d35');
 let royal=p.vhBlue;let colors=royal?['#42676b','#638e92','#9fccc2','#c1dfd2']:['#805233','#bd7937','#e2a751','#ffcf79'];
 for(let i=0;i<5;i++){let dy=top+20+i*(h-24)/5;for(let j=-1;j<=1;j++){let xx=x+j*8;vhDiamond(c,xx,dy,4,6,colors[(i+j+8)%4]);if(i%2===0)rect(c,xx-1,dy-2,2,2,colors[3]);}}
 for(let k of [-1,1]){vhOak(c,x+k*(w/2-5)-3,top+17,6,h-21,'#8e5a38',p.variant||3,true);vhCarve(c,x+k*(w/2-5)-2,top+19,4,h-27,'#93623c')}
 vhLine(c,[[l+3,top+17],[x,top],[l+w-3,top+17]],'#e1b87a',2);
 vhIron(c,l-2,y-8,w+4,8,'#817b66');rect(c,l+2,y-9,w-4,1,'#c7ae7f')
}
function vhHearth(c,p,t){
 let {x,y}=p,w=p.size||156;let h=105;let l=x-w/2;pe(c,x,y-3,w*.52,12,'#231c216e');
 // Monumental stepped stone hearth, a deep coal chamber and a sculpted oak
 // lintel. The fire and sparks are independently animated inside its opening.
 for(let j=0;j<5;j++){let by=y-h+17+j*16;for(let a=0;a<w;a+=24){let xx=l+a-(j%2)*8;vhBlock(c,Math.max(l,xx),by,Math.min(l+w,xx+24)-Math.max(l,xx),16,vhTone('#76756a',Math.floor(vhR(a,j,4)*21)-10),a+j*13)}}
 vhBlock(c,x-20,y-h-32,40,49,'#78736a',13);for(let j=0;j<3;j++)vhBlock(c,x-19,y-h-31+j*15,38,15,'#67665f',17+j);
 vhBlock(c,l-6,y-h+11,w+12,15,'#958775',34);
 // Recessed, angular vaulted arch.
 vhPoly(c,[[x-47,y-13],[x-47,y-55],[x-32,y-75],[x-16,y-86],[x+16,y-86],[x+32,y-75],[x+47,y-55],[x+47,y-13]],'#342826');
 vhPoly(c,[[x-37,y-14],[x-37,y-53],[x-25,y-69],[x-12,y-75],[x+12,y-75],[x+25,y-69],[x+37,y-53],[x+37,y-14]],'#171317');
 for(let j=0;j<4;j++){let by=y-49+j*9;rect(c,x-34,by,68,1,'#58382b');for(let i=-27;i<30;i+=16)rect(c,x+i+(j%2)*6,by,1,8,'#503227')}
 vhLine(c,[[x-46,y-54],[x-32,y-74],[x-16,y-85],[x+16,y-85],[x+32,y-74],[x+46,y-54]],'#b4a187',3);
 for(let a of [-1,1]){
  let bx=x+a*56;vhPost(c,bx,y-6,77,23,12+a); // dragon-carved pilasters
  vhDiamond(c,bx,y-60,8,10,'#d0a36c');vhDiamond(c,bx,y-60,6,8,'#493127');vhRune(c,bx-3,y-65,a===-1?4:2,'#d8b477');
 }
 vhOak(c,l-4,y-h+3,w+8,12,'#8d5835',12);vhCarve(c,l,y-h+5,w,8,'#8d5835',true);
 // Forged crest, with twin abstract ravens looking toward a central amber stone.
 vhDiamond(c,x,y-h+9,17,16,'#352a28');vhDiamond(c,x,y-h+9,13,12,'#c1a06b');vhDiamond(c,x,y-h+9,9,8,'#526364');vhDiamond(c,x,y-h+9,5,5,'#ecc387');
 for(let a of [-1,1])vhPoly(c,[[x+a*15,y-h+9],[x+a*26,y-h-3],[x+a*39,y-h+2],[x+a*29,y-h+9],[x+a*40,y-h+12],[x+a*24,y-h+16]],'#514133');
 // Embers, split logs and layered orange/yellow flame silhouettes.
 pe(c,x,y-19,31,8,'#9e4a2c');for(let i=0;i<14;i++){let dx=-30+Math.floor(vhR(i,11)*60),dy=-21+Math.floor(vhR(i,21)*7);rect(c,x+dx,y+dy,4,2,i%3===0?'#e87837':'#512c24')}
 vhLine(c,[[x-27,y-19],[x+23,y-26]],'#422a23',5);vhLine(c,[[x-22,y-26],[x+26,y-19]],'#70412a',5);
 for(let i=0;i<6;i++){let dx=(i-2.5)*10,high=23+Math.floor(12*vhR(i,44))+Math.sin(t*7+i*2)*6,fx=x+dx;
  vhPoly(c,[[fx-9,y-19],[fx-12,y-30],[fx-5,y-43],[fx+Math.sin(t*4+i)*4,y-22-high],[fx+7,y-39],[fx+10,y-27],[fx+8,y-19]],i%2?'#e47732':'#ba4c27');
  vhPoly(c,[[fx-6,y-20],[fx-6,y-31],[fx-1,y-42-Math.sin(t*5+i)*4],[fx+5,y-31],[fx+6,y-20]],'#ffc05e');vhPoly(c,[[fx-3,y-20],[fx-2,y-33],[fx+3,y-25],[fx+3,y-20]],'#ffe5a0');
 }
 vhBlock(c,l-8,y-11,w+16,11,'#777065',71);vhBlock(c,l-13,y-3,w+26,7,'#a49981',73);
 for(let i=0;i<10;i++){let q=(t*.45+vhR(i,2))%1,xx=x-27+vhR(i,6)*54+Math.sin(t+i)*2,yy=y-31-q*36;rect(c,xx,yy,q>.5?1:2,q>.5?1:2,q>.55?'#aa743e':'#ffd18a')}
}
function vhRail(c,p){
 let {x,y}=p,w=p.w||95;let l=x-w/2;
 pe(c,x,y,w*.52,5,'#271c1e63');vhOak(c,l,y-8,w,8,'#6a462e',Math.floor(x));vhOak(c,l,y-36,w,9,'#96623f',Math.floor(y));vhCarve(c,l+2,y-35,w-4,7,'#96623f',true);
 for(let i=8;i<w-8;i+=15){let a=l+i;vhOak(c,a-2,y-27,5,19,'#91623b',i,true);vhDiamond(c,a,y-20,5,6,'#462d25');vhDiamond(c,a,y-20,3,4,'#bd8e53')}
 for(let a of [l+4,l+w-4])vhPost(c,a,y,42,11,Math.floor(a))
}
function vhArch(c,p){
 let {x,y}=p,w=p.w||90;let gap=w-17,l=x-gap/2,r=x+gap/2,top=y-52;
 // The opening stays visually clear at floor level: posts stand on either
 // side of the existing corridor; no solid object spans the walking surface.
 vhPost(c,l,y,57,14,19);vhPost(c,r,y,57,14,25);
 vhPoly(c,[[l-8,top+5],[l-8,top-7],[x-21,top-22],[x+21,top-22],[r+8,top-7],[r+8,top+5],[r-5,top+5],[x+16,top-10],[x-16,top-10],[l+5,top+5]],'#382722');
 vhPoly(c,[[l-6,top+2],[l-6,top-6],[x-20,top-19],[x+20,top-19],[r+6,top-6],[r+6,top+2],[r-4,top+2],[x+16,top-13],[x-16,top-13],[l+4,top+2]],'#a57147');
 vhLine(c,[[l-6,top-6],[x-20,top-19],[x+20,top-19],[r+6,top-6]],'#d3ac71',2);
 vhCarve(c,x-19,top-19,38,7,'#9a6944',true);vhDiamond(c,x,top-12,7,8,'#382c29');vhDiamond(c,x,top-12,5,6,'#c3a270')
}
function vhPanel(c,p){
 let {x,y}=p,w=p.w||54,h=p.h||32;let l=x-w/2;
 vhOak(c,l,y-h,w,h,'#775034',Math.floor(x));vhOak(c,l+3,y-h+3,w-6,h-6,'#4d3629',Math.floor(x)+15);
 vhCarve(c,l+5,y-h+5,w-10,h-10,'#704b32',true);
 for(let a of [l+5,l+w-6]){rect(c,a,y-h+5,2,2,'#bf9664');rect(c,a,y-7,2,2,'#bf9664')}
}
function vhFloorDetail(c,p){
 let {x,y,w,h,type}=p;let l=x-w/2,top=y-h/2;
 if(type==='vhDais'){
  // Raised-looking stone platform: the steps are a floor treatment, not
  // hidden collision. Inlays trace the actual exposed front edge.
  for(let i=0;i<3;i++){rect(c,l+i*5,top+h-13+i*5,w-i*10,4,i===0?'#443b36':i===1?'#8c7c61':'#c2a77a');rect(c,l+i*5,top+h-10+i*5,w-i*10,1,'#51463b')}
  rect(c,l+2,top+3,3,h-19,'#9a855d');rect(c,l+w-5,top+3,3,h-19,'#9a855d')
 }else if(type==='vhAisle'){
  for(let a of [l,l+w-10]){rect(c,a,top,10,h,'#332c29');rect(c,a+1,top,1,h,'#b18c56');rect(c,a+8,top,1,h,'#b18c56');vhCarve(c,a+1,top+1,8,h-2,'#6d6551',true)}
  for(let i=21;i<h-12;i+=42){vhDiamond(c,x,top+i,9,13,'#424b4b');vhDiamond(c,x,top+i,7,10,'#8f815e');vhDiamond(c,x,top+i,4,7,'#465b5b')}
 }else if(type==='vhMosaic'){
  // Octagonal compass / sun wheel in the entrance and trophy galleries.
  let r=Math.min(w,h)/2;
  for(let i=0;i<8;i++){let a=i*Math.PI/4,b=a+Math.PI/4;vhPoly(c,[[x,y],[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(b)*r,y+Math.sin(b)*r]],i%2?'#444a48':'#655e50')}
  for(let i=0;i<8;i++){let a=i*Math.PI/4,b=a+Math.PI/4;vhLine(c,[[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(b)*r,y+Math.sin(b)*r]],'#b49661',2);vhLine(c,[[x,y],[x+Math.cos(a)*(r-7),y+Math.sin(a)*(r-7)]],'#9a845f')}
  for(let i=0;i<4;i++){let a=Math.PI/4+i*Math.PI/2;vhDiamond(c,x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,5,5,'#c0a273')}
  vhDiamond(c,x,y,12,12,'#312f2c');vhDiamond(c,x,y,9,9,'#d1ab6c');vhDiamond(c,x,y,6,6,'#658182')
 }else if(type==='vhThreshold'){
  c.save();c.translate(x,y);if(p.vertical)c.rotate(Math.PI/2);vhBlock(c,-w/2,-6,w,12,'#857663',12);vhCarve(c,-w/2+2,-4,w-4,8,'#736249',true);c.restore()
 }
}
function vhRug(c,p){
 let w=p.w||76,h=p.h||50,x=Math.round(p.x-w/2),y=Math.round(p.y-h/2),pal=['#753c32','#2d4c53','#465744','#793e34','#4d405b','#66503b'],base=pal[(p.variant||0)%pal.length],gold='#bd9861';
 rect(c,x-2,y-2,w+4,h+4,'#332823');rect(c,x,y,w,h,vhTone(base,-16));rect(c,x+2,y+2,w-4,h-4,gold);rect(c,x+4,y+4,w-8,h-8,base);
 for(let i=0;i<w-10;i+=3){rect(c,x+5+i,y-3,1,3,'#9e7c54');rect(c,x+5+i,y+h,1,3,'#9e7c54')}
 for(let yy=7;yy<h-6;yy+=2)for(let xx=7+(yy%4);xx<w-6;xx+=4){if(vhR(xx,yy,p.variant||0)>.46)rect(c,x+xx,y+yy,1,1,vhTone(base,vhR(xx,yy,2)>.5?10:-9))}
 vhCarve(c,x+5,y+5,w-10,9,base,true);vhCarve(c,x+5,y+h-14,w-10,9,base,true);
 vhCarve(c,x+5,y+15,8,h-30,base,true);vhCarve(c,x+w-13,y+15,8,h-30,base,true);
 let r=Math.min(w,h)*.25;
 for(let i=0;i<8;i++){let a=i*Math.PI/4,b=a+.28;vhLine(c,[[p.x,p.y],[p.x+Math.cos(a)*r,p.y+Math.sin(a)*r],[p.x+Math.cos(b)*r*.70,p.y+Math.sin(b)*r*.70],[p.x+Math.cos(a+.65)*r,p.y+Math.sin(a+.65)*r]],gold,2)}
 vhDiamond(c,p.x,p.y,9,9,'#d1ab6c');vhDiamond(c,p.x,p.y,5,5,base)
}
function vhTable(c,p){
 let {x,y}=p,w=p.size||126,depth=38,l=x-w/2,top=y-57;let seed=p.variant||0;
 pe(c,x,y-4,w*.51,9,'#211b2066');
 for(let i of [l+9,l+w-18]){vhOak(c,i,y-23,9,24,'#745033',seed+9,true);vhIron(c,i-1,y-5,11,6,'#665b4d')}
 vhOak(c,l,y-26,w,14,'#6e422b',seed);vhCarve(c,l+2,y-24,w-4,10,'#835332',true);
 vhOak(c,l-2,top,w+4,depth,'#9d6c42',seed);for(let j=1;j<4;j++){let yy=top+j*9;rect(c,l,yy,w,1,'#66402c');rect(c,l,yy+1,w,1,'#c18d55')}
 vhIron(c,l-3,top-1,8,depth+2,'#6e6b60');vhIron(c,l+w-5,top-1,8,depth+2,'#6e6b60');
 // A recovered feast table includes place settings, platters and candlelight.
 // They are not independent discoveries or functional loot.
 let runner=['#793c34','#466054','#384f65','#79493a'][seed%4];rect(c,x-11,top+1,22,depth+1,runner);rect(c,x-10,top+1,1,depth,'#d4ae6d');rect(c,x+9,top+1,1,depth,'#d4ae6d');vhCarve(c,x-9,top+5,18,depth-7,runner,true);
 for(let i=0;i<Math.floor(w/37);i++){let a=l+19+i*37;if(Math.abs(a-x)<13)continue;for(let yy of [top+7,top+29]){pe(c,a,yy,7,4,'#45352a');pe(c,a,yy-1,6,3,'#a29a7c');pe(c,a,yy-1,4,2,i%2?'#b58d51':'#a46d42');rect(c,a+8,yy-5,3,6,'#533c2c');rect(c,a+8,yy-5,3,1,'#a98958')}}
 pe(c,x,top+19,16,8,'#51352a');pe(c,x,top+18,14,7,'#a99364');pe(c,x-4,top+17,9,5,'#875132');pe(c,x+6,top+20,4,3,'#8c8d52');
 for(let a of [l+27,l+w-27]){rect(c,a,top+15,3,7,'#bb9c66');rect(c,a+1,top+12,1,4,'#ffcd73');rect(c,a+1,top+11,1,2,'#fff0b4')}
}
function vhBench(c,p){
 let {x,y}=p,w=p.size||113,l=x-w/2;pe(c,x,y,w*.5,5,'#241c2163');
 for(let a of [l+7,l+w-13]){vhOak(c,a,y-16,7,16,'#715036',16,true);vhIron(c,a-1,y-4,9,4,'#665f50')}
 vhOak(c,l,y-16,w,7,'#67432d',p.variant||0);vhCarve(c,l+1,y-15,w-2,5,'#825438',true);vhOak(c,l-1,y-25,w+2,11,'#a87649',p.variant||0);
 vhLine(c,[[l+2,y-22],[l+w-2,y-22]],'#c79a64');
 if(p.back){vhOak(c,l,y-35,w,10,'#996541',p.variant||0);vhCarve(c,l+1,y-34,w-2,7,'#805438',true);for(let a of [l+5,l+w-9])vhOak(c,a,y-35,4,18,'#735139',5,true)}
}
function vhCounter(c,p){
 let {x,y}=p,w=p.w||p.size||100,l=x-w/2;pe(c,x,y,w*.52,7,'#211b2169');
 vhOak(c,l,y-28,w,28,'#785034',Math.floor(x));for(let a=l+5;a<l+w-15;a+=25){let ww=Math.min(23,l+w-5-a);vhOak(c,a,y-24,ww,20,'#68412d',Math.floor(a));vhCarve(c,a+2,y-22,ww-4,16,'#795034',true)}
 vhIron(c,l,y-6,w,6,'#676056');vhOak(c,l-3,y-41,w+6,14,'#ad784a',Math.floor(x)+9);vhCarve(c,l+2,y-29,w-4,6,'#8f5d39',true);
 for(let a of [l-1,l+w-4])vhIron(c,a,y-41,5,12,'#767064')
}
function vhShelf(c,p){
 let w=p.w||64,x=p.x,y=p.y,l=x-w/2;vhOak(c,l,y-9,w,9,'#99663e',Math.floor(x));vhCarve(c,l+1,y-8,w-2,6,'#835232',true);
 for(let a of [l+6,l+w-10]){vhPoly(c,[[a,y],[a+5,y],[a+5,y+10],[a,y+5]],'#6b482e');rect(c,a,y,1,7,'#b07d47')}
}
function vhCurtain(c,p){
 let {x,y}=p,w=p.w||46,h=54,col=['#7a3f39','#335867','#47614b','#5d4763'][p.variant%4],l=x-w/2;
 vhOak(c,l-3,y-h,w+6,6,'#b28750',p.variant);
 // A pair of folded drapes leaves illuminated glass exposed.
 for(let a of [-1,1]){let edge=x+a*w/2;vhPoly(c,[[edge,y-h+5],[x+a*3,y-h+5],[x+a*10,y-21],[x+a*16,y-14],[edge,y-1]],'#34282c');vhPoly(c,[[edge-a*2,y-h+6],[x+a*5,y-h+6],[x+a*12,y-23],[x+a*17,y-14],[edge-a*2,y-4]],col);for(let i=0;i<3;i++)vhLine(c,[[edge-a*(4+i*4),y-h+8],[edge-a*(3+i*2),y-24],[edge-a*(2+i*3),y-7]],vhTone(col,i%2?16:-21),2);vhLine(c,[[x+a*12,y-23],[edge-a*1,y-19]],'#c39e67',2)}
}

function vhBanner(c,p){
 let {x,y}=p,w=p.size||35,h=Math.round(w*1.58),l=x-w/2,top=y-h;
 let pal=['#743832','#314d5b','#526043','#623e58','#87603a','#305a57'],col=pal[p.variant%pal.length];
 if(!p.wallMounted){ // A real freestanding carved rack rather than floating fabric.
  vhOak(c,x-4,top-8,8,h+17,'#7f5739',p.variant,true);vhBlock(c,x-14,y+2,28,7,'#726b5c',p.variant);
 }
 vhOak(c,l-5,top-4,w+10,5,'#a67549',p.variant);vhDiamond(c,l-3,top-1,4,4,'#cba36a');vhDiamond(c,l+w+3,top-1,4,4,'#cba36a');
 vhPoly(c,[[l,top],[l+w,top],[l+w,y-8],[x+7,y-5],[x,y],[x-7,y-5],[l,y-8]],'#2e2527');
 vhPoly(c,[[l+2,top+1],[l+w-2,top+1],[l+w-2,y-9],[x+6,y-7],[x,y-2],[x-6,y-7],[l+2,y-9]],col);
 for(let j=3;j<w-2;j+=5){let a=l+j;rect(c,a,top+3,2,h-14,vhTone(col,j%2?14:-12));rect(c,a+2,top+3,1,h-15,vhTone(col,-12))}
 vhLine(c,[[l+4,top+2],[l+4,y-10],[x,y-4],[l+w-4,y-10],[l+w-4,top+2]],'#c69c60',1);
 let cy=top+h*.46;vhDiamond(c,x,cy,w*.30,w*.40,'#d1a86e');vhDiamond(c,x,cy,w*.25,w*.34,vhTone(col,-13));
 // An original heraldic tree, angular rune or raven, based on collectible variant.
 if(p.variant%3===0){vhLine(c,[[x,cy+9],[x,cy-9],[x-6,cy-3],[x-8,cy-6],[x,cy-8],[x+7,cy-4],[x+7,cy-8]],'#d3b179',2);vhLine(c,[[x-8,cy+9],[x,cy+5],[x+8,cy+9]],'#d3b179')}
 else if(p.variant%3===1){vhPoly(c,[[x,cy+8],[x-2,cy-1],[x-10,cy-5],[x-8,cy-10],[x,cy-5],[x+8,cy-10],[x+10,cy-5],[x+2,cy-1]],'#d3b179')}
 else vhRune(c,x-4,cy-7,p.variant,'#d3b179','#46302c',1.6)
}
function vhShield(c,p){
 let {x,y}=p,r=(p.size||26)/2;let cy=y-r,base=['#a16340','#576569','#785252','#6b6d49'][p.variant%4];pe(c,x,cy,r+1,r+1,'#312d2e');pe(c,x,cy,r,r,'#a69c82');pe(c,x,cy,r-2,r-2,base);
 for(let i=-r+4;i<r-3;i+=5){let h=Math.sqrt(Math.max(0,(r-3)**2-i*i));pxLine(c,x+i,cy-h,x+i,cy+h,vhTone(base,-18))}
 pe(c,x,cy,5,5,'#48494a');pe(c,x-1,cy-1,4,4,'#9b9d94');pe(c,x-2,cy-2,2,2,'#d5ccaf');
 for(let i=0;i<8;i++){let a=i*Math.PI/4;rect(c,x+Math.cos(a)*(r-1.5),cy+Math.sin(a)*(r-1.5),1,1,'#e3c6a0')}
 if(p.variant%2)vhLine(c,[[x-r+3,cy],[x,cy-r+3],[x+r-3,cy],[x,cy+r-3],[x-r+3,cy]],'#b9a273');
}
function vhStatue(c,p){
 let x=Math.round(p.x),y=Math.round(p.y),base=['#92938c','#777f7b','#998b72','#949fa0'][p.variant%4];
 pe(c,x,y,14,5,'#261f2255');vhBlock(c,x-14,y-8,28,8,'#696b66',p.variant);vhBlock(c,x-12,y-11,24,5,'#a09680',p.variant);
 if(typeof dhMotionAtlas!=='undefined'&&dhReady(dhMotionAtlas)){
  c.save();c.filter=p.variant%3===0?'grayscale(1) sepia(.15) brightness(1.30)':'grayscale(1) sepia(.07) brightness(1.17)';
  dwarf(c,x,y-10,CLASSES[p.variant%CLASSES.length],2,0,0,true,1.48);c.restore();
  vhRune(c,x-2,y-7,p.variant,'#d0b78b','#504943',.6);return
 }
 // Stocky ancestral dwarven stone effigy, weapon and helm carved in relief.
 vhPoly(c,[[x-11,y-13],[x-11,y-24],[x-8,y-32],[x-7,y-43],[x-3,y-48],[x+5,y-48],[x+9,y-42],[x+9,y-32],[x+12,y-23],[x+10,y-12]],'#424a4c');
 vhPoly(c,[[x-9,y-13],[x-9,y-25],[x-6,y-31],[x-6,y-41],[x-2,y-45],[x+4,y-45],[x+7,y-40],[x+7,y-32],[x+10,y-24],[x+8,y-13]],base);
 vhPoly(c,[[x-6,y-32],[x-4,y-37],[x+5,y-37],[x+7,y-32],[x+5,y-22],[x,y-18],[x-5,y-22]],vhTone(base,-10));
 rect(c,x-6,y-39,13,4,vhTone(base,19));rect(c,x-4,y-34,2,1,'#41474a');rect(c,x+3,y-34,2,1,'#41474a');
 for(let j=-3;j<=3;j+=2)pxLine(c,x+j,y-29,x+j/2,y-21,vhTone(base,25));
 rect(c,x-8,y-17,7,4,vhTone(base,-17));rect(c,x+1,y-17,7,4,vhTone(base,-17));
 vhLine(c,[[x-13,y-13],[x-13,y-43]],vhTone(base,-33),3);vhLine(c,[[x-14,y-14],[x-14,y-42]],vhTone(base,29));
 if(p.variant%2===0){vhPoly(c,[[x-19,y-43],[x-11,y-46],[x-8,y-37],[x-19,y-36]],vhTone(base,-13));vhLine(c,[[x-19,y-43],[x-11,y-46],[x-8,y-37]],vhTone(base,25))}
 else{vhPoly(c,[[x-14,y-52],[x-17,y-43],[x-12,y-36],[x-10,y-43]],vhTone(base,13))}
 vhLine(c,[[x-5,y-44],[x-2,y-47],[x+4,y-47],[x+7,y-43]],vhTone(base,26));vhRune(c,x-2,y-9,p.variant,'#dbbd89','#524b42',.6);
}
let vhLightMask=null;
function vhLighting(c,s,px,py){
 // A single reusable compositing canvas. Soft pools of light open up the
 // ambient dusk; alcoves stay shaded and candles keep their warm ambience.
 if(!vhLightMask||vhLightMask.width!==VW||vhLightMask.height!==VH)vhLightMask=imageCanvas(VW,VH);
 let m=vhLightMask.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,VW,VH);m.fillStyle='#1a14214d';m.fillRect(0,0,VW,VH);m.globalCompositeOperation='destination-out';
 function light(x,y,r,power){x-=viewX;y-=viewY;if(x<-r||y<-r||x>VW+r||y>VH+r)return;let g=m.createRadialGradient(x,y,Math.max(1,r*.08),x,y,r);g.addColorStop(0,'rgba(0,0,0,'+power+')');g.addColorStop(.45,'rgba(0,0,0,'+(power*.75)+')');g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(x-r,y-r,r*2,r*2)}
 for(let p of s.props){if(p.used)continue;let k=p.type;if(k==='fireplace')light(p.x,p.y-28,242+Math.sin(clock*4)*3,1);else if(k==='torch'||k==='lantern')light(p.x,p.y-25,p.grand?145:108,.91);else if(k==='window')light(p.x,p.y+12,116,.77);else if(['lamp','stove','table','bedside'].includes(k))light(p.x,p.y-20,k==='stove'?138:70,.65)}
 light(px,py,120,.65);m.globalCompositeOperation='source-over';c.drawImage(vhLightMask,viewX,viewY)
}
function vhFixtureRaw(c,p,t){
 let type=p.type;
 if(type==='vhRail'){if(vhAsset(c,'rail',p.x,p.y,p.w,p.w*.60))return;return vhRail(c,p)}if(type==='vhArch'){if(vhAsset(c,'arch',p.x,p.y,p.w+13,66))return;return vhArch(c,p)}if(type==='vhPanel'){if(dhReady(vhAtlas)){let [a,b,w,h]=VH_ASSET_RECTS.arch; c.drawImage(vhAtlas,a,b,w,Math.round(h*.23),Math.round(p.x-p.w/2),Math.round(p.y-p.h*.65),p.w,Math.round(p.h*.65));return}return vhPanel(c,p)}
 if(['vhDais','vhAisle','vhMosaic','vhThreshold'].includes(type))return vhFloorDetail(c,p);
 if(type==='post'){if(vhAsset(c,'post',p.x,p.y,(p.size||21)*1.38,p.h||57,p.variant))return;return vhPost(c,p.x,p.y,p.h||57,p.size||21,p.variant||0)}
 if(type==='fireplace'){if(vhAsset(c,'fireplace',p.x,p.y,p.size||156,134)){let x=p.x,y=p.y;glow(c,x,y-20,38,'#ffb34c27');for(let i=0;i<7;i++){let q=(t*.52+vhR(i,2))%1;rect(c,x-22+vhR(i,6)*44+Math.sin(t+i)*2,y-24-q*34,q>.55?1:2,q>.55?1:2,q>.55?'#c88b45':'#ffdc94')}return}return vhHearth(c,p,t)}
 if(type==='window'){if(vhAsset(c,'window',p.x,p.y+12,p.size||40,Math.min(62,(p.size||40)*1.42),0,p.vhBlue))return;return vhWindow(c,p)}
 if(type==='torch'||type==='lantern'||type==='wallLamp')return vhLantern(c,p.x,p.y,t,p.grand);
 if(type==='threshold')return vhFloorDetail(c,{...p,type:'vhThreshold',w:p.w||90});
 if(type==='rug')return vhRug(c,p);if(type==='banner')return vhBanner(c,p);if(type==='shield')return vhShield(c,p);if(type==='statue')return vhStatue(c,p);if(type==='lamp'){if(!p.wallMounted){vhBlock(c,p.x-8,p.y-6,16,7,'#7e6e55',p.variant);vhOak(c,p.x-5,p.y-19,10,15,'#8d5f3c',p.variant,true);vhCarve(c,p.x-4,p.y-18,8,12,'#8d5f3c',true);vhOak(c,p.x-9,p.y-24,18,6,'#b38553',p.variant);return innFixture(c,{...p,y:p.y-22},t)}return innFixture(c,p,t)}
 if(type==='table'&&p.visual==='feastTable'){if(vhAsset(c,'table',p.x,p.y,p.size,p.size*.57,p.variant))return;return vhTable(c,p)}
 if(type==='bench'&&p.visual==='feastBench'){if(vhAsset(c,'bench',p.x,p.y,p.size,p.size*.28,p.variant))return;return vhBench(c,p)}
 if(type==='counterEmpty'){if(vhAsset(c,'counter',p.x,p.y,p.w||p.size,Math.min(54,(p.w||p.size)*.43),p.variant))return;return vhCounter(c,p)}
 if(type==='wallShelf')return vhShelf(c,p);
 if(type==='curtain')return vhCurtain(c,{...p,y:p.y+12});
 return innFixture(c,p,t)
}
function vhFixture(c,p,t){
 if(typeof drawDetailedHearthFixture==='function'&&drawDetailedHearthFixture(c,p,t))return;
 // Cache the pixel-heavy static surface decoration once per room object;
 // avoid repainting thousands of individual rug stitches on every frame.
 const staticArt=['rug','vhAisle','vhDais','vhMosaic','threshold','vhThreshold','banner','statue','shield'];
 if(!staticArt.includes(p.type)||p.type==='statue'&&typeof dhMotionAtlas!=='undefined'&&!dhReady(dhMotionAtlas))return vhFixtureRaw(c,p,t);
 let a=vhStaticArt.get(p);
 if(!a){
  let ground=p.ground||['vhMosaic','vhDais','vhAisle','threshold','vhThreshold','rug'].includes(p.type);
  let w=ground?(p.vertical?Math.max(p.w||90,20):p.w||80)+14:Math.max(p.size||40,40)+22;
  let h=ground?(p.vertical?(p.w||90):p.h||20)+14:p.type==='statue'?92:Math.max(70,(p.size||40)*1.6+18);
  let d=imageCanvas(Math.ceil(w),Math.ceil(h)),k=d.getContext('2d'),ox=Math.floor(w/2),oy=ground?Math.floor(h/2):Math.floor(h-14);
  vhFixtureRaw(k,{...p,x:ox,y:oy},t);a={d,ox,oy};vhStaticArt.set(p,a)
 }
 c.drawImage(a.d,Math.round(p.x-a.ox),Math.round(p.y-a.oy))
}
function enhanceValhalla(s){
 s.hearthArt=true;s.vhTheme=new Uint8Array(s.W*s.H);
 function floor(x,y,w,h,style){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(s.map[j*s.W+i]===1)s.floorStyle[j*s.W+i]=style}
 function add(type,x,y,w=0,h=0,extra={}){let p={id:'vh'+s.props.length,type,x:x*32,y:y*32,w,h,size:w||30,variant:0,fw:0,fd:0,...extra};s.props.push(p);return p}
 // Every wing has its own material language: warm oak for sleeping and
 // feasting, blue slate for the library and court, grey quarry stone for work.
 for(let r of s.rooms){let theme=r.wing==='trophy'?1:r.wing==='library'?2:r.wing==='garden'?3:0;for(let y=r.y-1;y<=r.y+r.h;y++)for(let x=r.x-1;x<=r.x+r.w;x++){if(x>=0&&y>=0&&x<s.W&&y<s.H)s.vhTheme[y*s.W+x]=theme}
  if(r.name.startsWith('Guest Chamber'))floor(r.x,r.y,r.w,r.h,4);
  if(r.wing==='library'){floor(r.x,r.y,r.w,r.h,5);floor(68,19,8,16,2)}
  if(r.wing==='trophy'){floor(r.x,r.y,r.w,r.h,2);floor(r.x+2,r.y+2,r.w-4,r.h-4,1)}
  if(r.name.includes('Vestibule'))floor(r.x,r.y,r.w,r.h,2);
  if(r.name.includes('Garden'))floor(r.x,r.y,r.w,r.h,1);
  // North wall panels appear only where genuine solid wall exists and
  // no mounted window/fixture would overlap. They are built-in architecture.
  for(let x=r.x+2.5;x<r.x+r.w-1.5;x+=3.4){if(r.name==='Hall of Conquests'||r.name==='Vault Relic Gallery')continue;let y=r.y+.10,k=(r.y-1)*s.W+Math.floor(x);if(s.map[k]!==2)continue;let occupied=s.props.some(p=>['window','fireplace','curtain','banner','trophyHead','shield','conquestDisplay','arenaDoor'].includes(p.type)&&Math.abs(p.x-x*32)<(p.size||32)*.65+22&&Math.abs(p.y-y*32)<55);if(!occupied)add('vhPanel',x,y,58,30)}
 }
 floor(40,19,6,19,2);floor(40,19,6,4,3);floor(31,21,6,15,4);floor(49,21,6,15,4);
 floor(11,19,6,6,2);floor(16,5,11,5,3);floor(60,39,7,12,1);
 floor(70,55,4,10,2);
 // Central hall's processional axis, step edge and carved balustrades
 // flank the dais without fencing off the middle.
 add('vhDais',43,21.2,192,122,{ground:true});
 add('vhAisle',43,30.25,192,480,{ground:true});
 add('vhMosaic',43,43.6,108,108,{ground:true});
 add('vhMosaic',72,10.0,97,97,{ground:true});
 // Galleries remain unobstructed; display cabinets are the focal points.
 // Short paired rails sit on real, blocked footprints, with a wide central
 // approach and access from either side; never across a doorway.
 for(let x of [40.2,45.8])add('vhRail',x,23.0,57,0,{fw:57,fd:9});
 // Open thresholds deliberately have no foreground arch obscuring the player.
 // Supporting pillars of the longhouse's larger wings, aligned with
 // partition walls and kept away from the primary travel lanes.
 // Real masonry and carved wall trim support the rooms, not floating posts.
 // Permanent structural lanterns light the walkways, not free collectible
 // furnishings. Re-use existing light system, plus new warm/cool pools.
 for(let [x,y] of [[37.75,22.9],[48.25,22.9],[37.75,30.7],[48.25,30.7],[43,38.0],[13.3,26.2],[21.8,27.8],[42.4,42.0],[71.5,23.0],[71.5,32.0]])add('torch',x,y,25,0,{grand:true});
 for(let p of s.props){if(p.type==='window'){p.vhBlue=p.y>37*32||p.x>59*32}if(p.type==='post'&&!p.grand&&p.h<55)p.h=57}
 // Ground motifs go underneath acquired rugs even though they were appended.
 s.props.sort((a,b)=>(a.ground?0:1)-(b.ground?0:1)||(a.ground&&b.ground?Number(!a.type.startsWith('vh'))-Number(!b.type.startsWith('vh')):0));
 return s
}
