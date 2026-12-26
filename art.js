"use strict";
const TILE=32, tileCache=new Map();
function hash(x,y,s=0){let n=Math.imul(x+7349,374761393)^Math.imul(y+9127,668265263)^Math.imul(s+11,1597334677);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function tone(c,k){const n=parseInt(c.slice(1),16),r=Math.max(0,Math.min(255,(n>>16)+k)),g=Math.max(0,Math.min(255,((n>>8)&255)+k)),b=Math.max(0,Math.min(255,(n&255)+k));return '#'+((r<<16)|(g<<8)|b).toString(16).padStart(6,'0')}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(Math.round(p[0]),Math.round(p[1])):c.moveTo(Math.round(p[0]),Math.round(p[1])));c.closePath();c.fill()}
function line(c,x,y,x2,y2,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(Math.round(x)+.5,Math.round(y)+.5);c.lineTo(Math.round(x2)+.5,Math.round(y2)+.5);c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(Math.round(x),Math.round(y),rx,ry,0,0,Math.PI*2);c.fill()}
function imageCanvas(w,h){let d=document.createElement('canvas');d.width=w;d.height=h;return d}
function tileArt(type,b,variant,edge,home){
 const key=[type,b,variant,edge,home].join(':');if(tileCache.has(key))return tileCache.get(key);
 const a=imageCanvas(32,32),c=a.getContext('2d'),bi=BIOMES[b],h=(x,y)=>hash(x,y,variant+3*b);
 if(type===0){rect(c,0,0,32,32,home?'#15151a':'#12131c');for(let q=0;q<8;q++){const x=Math.floor(h(q,2)*31),y=Math.floor(h(q,3)*31);rect(c,x,y,2,1,'#191b24')}}
 if(type===1){
  if(home){rect(c,0,0,32,32,'#573725');for(let y=0;y<32;y+=8){const z=Math.round(h(2,y)*14)-7;rect(c,0,y+1,32,6,tone('#75482f',z));rect(c,0,y+1,32,1,tone('#a26d43',z));rect(c,0,y+7,32,1,'#34251f');let x=(y*3+variant*7)%30;rect(c,x,y+2,1,5,'#38261e');rect(c,(x+9)%28,y+3,5,1,'#99613d');rect(c,(x+15)%28,y+5,4,1,'#5e3b29')}}
  else {let f=bi.floor[variant%3];rect(c,0,0,32,32,tone(f,-4));for(let yy=0;yy<32;yy+=16){let shift=(yy?8:0);for(let xx=-shift;xx<32;xx+=16){let col=tone(f,Math.round(h(xx,yy)*10)-5);rect(c,xx+1,yy+1,15,15,col);rect(c,xx+1,yy+1,14,1,tone(col,8));rect(c,xx+1,yy+15,15,1,tone(col,-12));rect(c,xx+1,yy+2,1,13,tone(col,4));}}for(let q=0;q<12;q++){let x=2+Math.floor(h(q,6)*27),y=2+Math.floor(h(q,7)*27);rect(c,x,y,1+(q%3===0),1,tone(f,q%2?9:-11))}if(variant%4===0){line(c,9,4,10,9,tone(f,-20));line(c,10,9,17,10,tone(f,-20));line(c,17,10,19,14,tone(f,-20))}}
  if(edge&1)rect(c,0,0,32,3,'#17141a48');if(edge&2)rect(c,29,0,3,32,'#18161d55');if(edge&4)rect(c,0,29,32,3,'#18161d44');if(edge&8)rect(c,0,0,3,32,'#16141a50');
 }
 if(type===2){
  if(home){rect(c,0,0,32,32,'#301d18');for(let k=0;k<5;k++){let y=k*6;rect(c,1,y+1,30,5,tone('#74432e',Math.round(h(k,1)*13)-7));rect(c,1,y+1,30,1,'#b1794d');rect(c,1,y+5,30,1,'#43271e');}rect(c,0,0,2,32,'#37231c');rect(c,30,0,2,32,'#9a5d38');rect(c,0,0,32,3,'#be8150');rect(c,0,29,32,3,'#241919')}
  else {const [dark,mid,light]=bi.wall;rect(c,0,0,32,32,dark);for(let y=0;y<32;y+=8){let sh=(y%16===8?5:0);for(let x=-sh;x<32;x+=10){let k=Math.round(h(x,y)*18)-9;rect(c,x+1,y+1,9,7,tone(mid,k));rect(c,x+2,y+1,7,1,tone(light,k));rect(c,x+1,y+2,1,4,tone(light,k-4));rect(c,x+8,y+2,2,5,tone(dark,k));rect(c,x+2,y+7,7,1,tone(dark,-3));if(h(x+7,y)>.65)rect(c,x+4,y+3,2,1,tone(mid,13))}}
  if(edge&4){rect(c,0,0,32,4,light);rect(c,0,4,32,1,mid);rect(c,0,27,32,4,dark);rect(c,0,31,32,1,'#171822');}if(edge&1)rect(c,0,0,32,2,tone(light,8))}
 }
 if(type===3){let w=bi.water;rect(c,0,0,32,32,tone(w,-24));for(let yy=1;yy<32;yy+=5){let x=Math.floor(h(yy,9)*13);rect(c,x,yy,15,2,tone(w,Math.floor(h(yy,4)*20)-10));rect(c,x+4,yy,8,1,tone(w,28));}if(edge&1){rect(c,0,0,32,3,'#9aadaf');rect(c,0,3,32,1,tone(w,35))}if(edge&2){rect(c,29,0,3,32,'#839498');rect(c,28,0,1,32,tone(w,35))}if(edge&4){rect(c,0,29,32,3,'#4a606b');rect(c,0,28,32,1,tone(w,27))}if(edge&8){rect(c,0,0,3,32,'#839498');rect(c,3,0,1,32,tone(w,35))}}
 tileCache.set(key,a);return a;
}
function shadow(c,x,y,r=12){ellipse(c,x,y,r,r*.33,'#08090c75')}
function dwarf(c,x,y,cl,dir=2,phase=0,att=0,cloak=true,scale=1){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
 const b=cl.beard,m=cl.metal,a=cl.color,skin='#c79569',dark='#282029',side=dir===1||dir===3,flip=dir===3;
 shadow(c,0,1,11);if(flip)c.scale(-1,1);
 let step=Math.round(Math.sin(phase)*2),front=dir===2,back=dir===0;
 // cloth behind body, independently switchable
 if(cloak){poly(c,[[-9,-24],[9,-24],[11,-3],[5,1],[-10,-2]],'#211e28');poly(c,[[-8,-23],[7,-23],[9,-4],[-8,-3]],tone(a,-13));line(c,-6,-20,-8,-5,tone(a,18));line(c,6,-18,7,-6,tone(a,-24));rect(c,-7,-4,14,1,'#b09970')}
 // articulated separate boots & legs
 if(side){rect(c,-6+step,-9,5,8,'#372d2a');rect(c,-7+step,-3,7,3,'#171922');rect(c,1-step,-9,5,8,'#473b32');rect(c,0-step,-3,8,3,'#202127')}
 else {rect(c,-8,-10,6,8+step,'#372e2c');rect(c,-8,-3+step,7,3,'#171a22');rect(c,2,-10,6,8-step,'#44382f');rect(c,1,-3-step,8,3,'#1d1e25')}
 // broad shoulders, tunic and layered armor
 poly(c,[[-8,-25],[7,-25],[11,-20],[9,-10],[5,-7],[-7,-7],[-11,-12],[-11,-20]],dark);
 rect(c,-8,-22,16,13,a);rect(c,-6,-21,10,2,tone(a,22));rect(c,-8,-17,2,7,tone(a,-20));rect(c,6,-19,2,9,tone(a,-23));
 if(cl.armor==='Heavy'){rect(c,-10,-24,6,6,tone(m,-20));rect(c,4,-24,6,6,tone(m,-20));rect(c,-9,-24,4,2,m);rect(c,5,-24,4,2,m);rect(c,-5,-21,10,8,tone(m,-25));rect(c,-4,-20,8,2,m);rect(c,-4,-17,8,1,tone(m,12))}
 else {line(c,-6,-21,6,-11,tone(a,-26),2);rect(c,-9,-23,4,4,tone(a,20));rect(c,5,-23,4,4,tone(a,20))}
 rect(c,-8,-12,16,3,'#352720');rect(c,-2,-12,4,3,'#c6a264');rect(c,-1,-11,2,1,'#694c2c');
 // helmet and head
 poly(c,[[-8,-27],[-8,-31],[-5,-35],[4,-35],[8,-31],[8,-25],[5,-22],[-5,-22]],'#201c24');
 rect(c,-6,-31,12,8,back?tone(b,-24):skin);rect(c,-6,-32,12,2,tone(m,-10));rect(c,-5,-34,10,3,m);rect(c,-3,-35,6,1,tone(m,20));rect(c,-6,-30,2,6,tone(m,-22));rect(c,4,-30,2,6,tone(m,-20));
 if(front){rect(c,-3,-28,2,1,'#271e26');rect(c,2,-28,2,1,'#271e26');rect(c,-1,-27,2,2,'#e0ab78');poly(c,[[-5,-26],[-2,-25],[0,-26],[3,-25],[5,-26],[4,-19],[0,-16],[-4,-19]],tone(b,-13));rect(c,-3,-25,2,6,b);rect(c,1,-25,2,6,tone(b,18));rect(c,-1,-19,2,2,tone(b,23))}
 if(side){rect(c,4,-28,2,1,'#221f28');rect(c,5,-27,3,2,skin);poly(c,[[1,-25],[7,-26],[7,-20],[3,-18],[0,-21]],b);rect(c,4,-23,2,3,tone(b,20))}
 if(back){rect(c,-5,-27,10,5,tone(b,-10));rect(c,-3,-27,2,4,b);rect(c,2,-27,2,4,tone(b,19));if(cloak){poly(c,[[-8,-23],[8,-23],[10,-6],[4,-2],[-9,-5]],a);line(c,-5,-21,-7,-7,tone(a,20));line(c,4,-20,6,-6,tone(a,-20));rect(c,-7,-6,14,1,'#bd9b66')}}
 // weapon and hands in direction
 let ax=side?8:9,ay=-17;
 if(att>0){if(front)ay=-10;else if(back)ay=-30;else ax=13;}
 rect(c,-11,-21,4,9,tone(a,-5));rect(c,-11,-15,4,4,skin);rect(c,ax-2,ay-5,4,8,tone(a,6));rect(c,ax-1,ay,4,4,skin);
 if(cl.id==='archer'){line(c,ax+1,ay-11,ax+6,ay-5,'#b18c55',2);line(c,ax+6,ay-5,ax+6,ay+6,'#987145',2);line(c,ax+6,ay+6,ax+1,ay+12,'#b18c55',2);line(c,ax+1,ay-11,ax+1,ay+12,'#d1c7ad');if(att)line(c,ax+1,ay,ax+16,ay,'#eacda1')}
 else if(cl.id==='sorcerer'){rect(c,ax+1,ay-15,2,28,'#795039');rect(c,ax-1,ay-16,6,6,'#3e536a');rect(c,ax,ay-17,4,4,'#b7e6ee');rect(c,ax+1,ay-16,2,2,'#fff7c5')}
 else if(cl.id==='templar'){poly(c,[[-15,-22],[-6,-24],[-3,-19],[-4,-10],[-10,-5],[-15,-12]],'#332c2e');poly(c,[[-14,-21],[-7,-22],[-5,-18],[-6,-11],[-10,-7],[-13,-12]],'#a99975');rect(c,-11,-19,4,8,'#604542');rect(c,-13,-16,8,2,'#604542');rect(c,ax+2,ay-10,2,18,'#76543c');rect(c,ax-1,ay-13,8,6,m)}
 else if(cl.id==='cleric'){rect(c,-15,-17,8,9,'#633c3e');rect(c,-14,-16,6,7,'#c0aa80');line(c,-11,-16,-11,-10,'#7c6354');rect(c,ax+2,ay-9,2,18,'#7c5035');rect(c,ax-1,ay-13,8,7,m);rect(c,ax,ay-14,6,2,'#e7d9af')}
 else if(cl.id==='knight'){if(att){poly(c,[[ax,ay],[ax+14,ay-9],[ax+19,ay-10],[ax+17,ay-5],[ax+3,ay+3]],m);line(c,ax+2,ay+1,ax+16,ay-6,'#e5edef',1)}else{poly(c,[[ax+1,ay+4],[ax+2,ay-19],[ax+5,ay-23],[ax+8,ay-19],[ax+6,ay+4]],m);rect(c,ax+3,ay-17,1,20,'#ecf2ed');rect(c,ax-1,ay+4,10,2,'#b88a54');rect(c,ax+3,ay+6,3,6,'#6b4935')}}
 else {for(let s of [-1,1]){let xx=s===1?ax+2:-13,yy=s===1?ay:-15;if(cl.id==='berserker'){rect(c,xx,yy-8,2,18,'#755033');poly(c,[[xx-5,yy-12],[xx+4,yy-11],[xx+6,yy-5],[xx-4,yy-3]],m);line(c,xx-3,yy-10,xx+3,yy-9,'#d8d2ba')}else{poly(c,[[xx,yy],[xx-1,yy-11],[xx+2,yy-15],[xx+4,yy-10],[xx+3,yy]],m);rect(c,xx-2,yy,7,2,'#b68c59');rect(c,xx,yy+2,3,4,'#5a4535')}}}
 c.restore();
}
function beast(c,x,y,e,phase=0,dir=2,size=1,att=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size);if(dir===3)c.scale(-1,1);const a=e.color,d=tone(a,-35),l=tone(a,25),o='#24212a',s=Math.round(Math.sin(phase)*2);shadow(c,0,1,11);
 switch(e.shape){
 case "grub":for(let i=0;i<5;i++){let xx=-10+i*5,yy=-6+Math.round(Math.sin(phase+i)*2);ellipse(c,xx,yy,5,6,o);ellipse(c,xx,yy-1,4,5,i%2?a:d);rect(c,xx-2,yy-4,3,2,l)}rect(c,9,-8,2,2,'#f5be78');break;
 case "spider":case "beetle":for(let i=0;i<4;i++){let yy=-15+i*4;line(c,-4,yy,-11-s,yy-3,d,2);line(c,-11-s,yy-3,-15,yy+3,a,2);line(c,4,yy,11+s,yy-3,d,2);line(c,11+s,yy-3,15,yy+3,a,2);}ellipse(c,0,-13,9,10,o);ellipse(c,0,-14,7,8,a);rect(c,-4,-18,5,2,l);ellipse(c,0,-5,5,5,d);rect(c,-3,-5,2,2,'#e8a372');rect(c,2,-5,2,2,'#e8a372');if(e.shape==='beetle')line(c,0,-21,0,-7,d);break;
 case "rat":case "wolf":{let w=e.shape==='wolf'?13:8;poly(c,[[-w,-10],[-w+2,-16],[w-4,-17],[w+2,-12],[w,-5],[-w+2,-5]],o);rect(c,-w+2,-14,w*2-4,8,a);rect(c,-w+3,-15,w*2-6,2,l);rect(c,-w+2+s,-7,3,7,d);rect(c,w-5-s,-7,3,7,d);rect(c,-w+6-s,-6,3,5,l);rect(c,w-8+s,-6,3,5,l);poly(c,[[w-5,-18],[w-1,-22],[w+1,-16],[w+5,-14],[w+5,-9],[w-2,-8]],a);rect(c,w+2,-13,2,1,'#facd6d');line(c,-w,-12,-w-7,-17+ s,d,2);break;}
 case "bat":case "wisp":if(e.shape==='bat'){let fy=Math.round(Math.sin(phase)*5);poly(c,[[0,-16],[-8,-19-fy],[-19,-21-fy],[-15,-9],[-10,-12],[-6,-7],[0,-11]],d);poly(c,[[0,-16],[8,-19-fy],[19,-21-fy],[15,-9],[10,-12],[6,-7],[0,-11]],d);line(c,-16,-20-fy,-4,-12,l);line(c,16,-20-fy,4,-12,l);ellipse(c,0,-14,5,7,a);rect(c,-3,-15,2,2,'#ffc16b');rect(c,2,-15,2,2,'#ffc16b')}else{let yb=Math.round(Math.sin(phase)*2);poly(c,[[0,-26+yb],[-8,-19+yb],[-7,-11+yb],[0,-5+yb],[5,1+yb],[4,-9+yb],[8,-15+yb],[5,-22+yb]],d);poly(c,[[0,-24+yb],[-5,-18+yb],[-3,-12+yb],[2,-7+yb],[5,-15+yb],[3,-22+yb]],a);rect(c,-2,-18+yb,5,4,l);rect(c,-1,-17+yb,1,1,'#fff4ce')}break;
 case "dwarf":dwarf(c,0,0,{armor:"Heavy",id:"knight",color:d,metal:a,beard:l},dir,phase,att,true,.90);break;
 default:{let heavy=e.shape==='golem',hood=e.shape==='hood',bone=e.shape==='skeleton',fung=e.shape==='fungus',w=heavy?13:8;
 rect(c,-w+1,-9,5,9+s,d);rect(c,w-6,-9,5,9-s,d);rect(c,-w,-3+s,7,3,o);rect(c,w-6,-3-s,7,3,o);
 poly(c,[[-w,-23],[w,-23],[w+3,-17],[w,-8],[-w,-8],[-w-3,-17]],o);rect(c,-w+1,-21,w*2-2,12,a);rect(c,-w+2,-20,w*2-4,2,l);rect(c,-w-3,-19,4,11,d);rect(c,w-1,-19,4,11,d);
 if(bone){for(let i=0;i<3;i++)rect(c,-5,-20+i*4,10,2,l);rect(c,-1,-22,2,14,d)}
 if(heavy){rect(c,-w+1,-22,6,5,l);rect(c,w-7,-22,6,5,l);line(c,-6,-19,2,-15,o);line(c,2,-15,4,-10,o)}
 if(hood){poly(c,[[0,-36],[-9,-26],[-8,-20],[8,-20],[9,-26]],d);rect(c,-5,-28,10,7,o);rect(c,-4,-26,2,2,l);rect(c,2,-26,2,2,l)}
 else if(fung){rect(c,-4,-29,8,8,l);poly(c,[[-13,-28],[-9,-34],[0,-36],[9,-34],[13,-28]],a);rect(c,-9,-32,3,2,l);rect(c,3,-33,3,2,l)}
 else {poly(c,[[-6,-32],[5,-32],[8,-28],[7,-22],[-7,-22],[-8,-28]],d);rect(c,-5,-31,10,8,a);rect(c,-4,-28,3,2,bone?o:'#ed9b5c');rect(c,2,-28,3,2,bone?o:'#ed9b5c');rect(c,-2,-24,4,1,l);if(bone)rect(c,-3,-22,6,3,l);if(e.shape==='imp'){rect(c,-7,-34,2,5,l);rect(c,5,-34,2,5,l)}}
 if(hood||bone){rect(c,w+3,-30,2,21,'#8d6b48');rect(c,w+1,-32,6,5,l)}
 break;}
 }
 c.restore();
}
function petArt(c,x,y,id,phase,dir){if(id==='raven'){c.save();c.translate(Math.round(x),Math.round(y));shadow(c,0,2,7);c.translate(0,-11+Math.round(Math.sin(phase)*2));let w=Math.round(Math.sin(phase*1.8)*5);poly(c,[[0,-5],[-5,-8-w],[-15,-10-w],[-12,-2],[-6,-2],[0,2]],'#282b3e');poly(c,[[0,-5],[5,-8-w],[15,-10-w],[12,-2],[6,-2],[0,2]],'#27283a');line(c,-12,-8-w,-4,-4,'#50576b');line(c,12,-8-w,4,-4,'#50576b');ellipse(c,0,-2,4,7,'#161926');rect(c,-2,-8,5,4,'#3c4050');rect(c,3,-6,3,2,'#b5a36c');rect(c,2,-7,1,1,'#e4bc6a');c.restore()}else beast(c,x,y,{shape:'wolf',color:id==='wolf'?'#a69c84':'#434052'},phase,dir,.79)}
function prop(c,x,y,type,variant=0,t=0){c.save();c.translate(Math.round(x),Math.round(y));let wood=tone('#98623c',(variant%5-2)*8),trim=tone('#d5a269',(variant%4-2)*8),cloth=['#9c5544','#496a63','#696a87','#726437','#875b83'][variant%5],metal=['#8c969e','#b09b69','#628c9b','#796781'][variant%4];shadow(c,0,1,type==='rug'?18:11);
 switch(type){
 case "barrel":ellipse(c,0,-10,9,12,'#332421');rect(c,-8,-18,16,13,wood);ellipse(c,0,-19,8,4,trim);ellipse(c,0,-19,6,2,'#5a3827');for(let i=-6;i<=6;i+=3)line(c,i,-15,i,-5,tone(wood,-23));rect(c,-9,-14,18,2,'#54525b');rect(c,-8,-5,16,2,'#54525b');break;
 case "cache":case "chest":rect(c,-12,-18,24,17,'#231c21');rect(c,-11,-16,22,14,wood);rect(c,-10,-16,20,3,trim);rect(c,-10,-11,20,2,'#573c2c');rect(c,-9,-15,2,12,metal);rect(c,7,-15,2,12,metal);rect(c,-3,-10,6,5,'#d5aa63');rect(c,-1,-8,2,3,'#372d25');if(type==='chest')rect(c,-12,-18,24,1,trim);break;
 case "torch":case "lamp":rect(c,-2,-21,4,19,'#62452c');rect(c,-5,-20,10,6,'#63534e');rect(c,-4,-19,8,2,'#b89a70');flame(c,0,-22,t);break;
 case "rug":rect(c,-24,-19,48,28,'#241d26');rect(c,-22,-17,44,24,cloth);rect(c,-20,-15,40,20,tone(cloth,-12));for(let k=-17;k<20;k+=8){poly(c,[[k,-13],[k+3,-10],[k,-7],[k-3,-10]],trim);poly(c,[[k,1],[k+3,4],[k,7],[k-3,4]],trim)}rect(c,-2,-8,4,7,trim);break;
 case "table":case "bench":{let w=type==='table'?23:17,h=type==='table'?17:8;rect(c,-w+2,-8,4,9,'#553627');rect(c,w-6,-8,4,9,'#553627');rect(c,-w,-h-10,w*2,h,'#33221d');rect(c,-w+1,-h-9,w*2-2,h-2,wood);for(let q=0;q<h-2;q+=4)rect(c,-w+2,-h-8+q,w*2-4,1,tone(wood,20));rect(c,-w,-11,w*2,2,trim);if(type==='table'){rect(c,-10,-h-5,7,5,'#c5b99d');rect(c,5,-h-5,3,6,'#b28b4b');rect(c,6,-h-6,2,2,'#f3d9a9')}break;}
 case "shelf":case "cabinet":rect(c,-13,-30,26,30,'#3b251c');rect(c,-12,-29,24,28,wood);for(let j=0;j<3;j++){rect(c,-10,-26+j*9,20,7,'#35252a');for(let i=0;i<6;i++)rect(c,-9+i*3,-25+j*9,2,5,['#986048','#658076','#9d9569','#676184'][(i+j+variant)%4]);rect(c,-11,-20+j*9,22,2,trim)}break;
 case "banner":rect(c,-12,-30,24,3,wood);poly(c,[[-9,-27],[9,-27],[9,-7],[0,-2],[-9,-7]],cloth);line(c,-7,-24,-7,-8,trim);line(c,7,-24,7,-8,trim);line(c,0,-23,0,-11,trim,2);line(c,-5,-19,0,-23,trim,2);line(c,0,-23,5,-19,trim,2);break;
 case "rack":rect(c,-12,-25,24,24,wood);rect(c,-10,-23,20,20,'#3d3029');for(let i=-8;i<9;i+=8){rect(c,i,-23,3,16,metal);rect(c,i-2,-9,7,2,trim);rect(c,i,-7,3,5,'#70503b')}break;
 case "shield":poly(c,[[-11,-25],[11,-25],[13,-14],[8,-4],[0,0],[-8,-4],[-13,-14]],'#352a2c');poly(c,[[-9,-23],[9,-23],[11,-14],[6,-6],[0,-2],[-6,-6],[-11,-14]],metal);rect(c,-2,-21,4,15,cloth);rect(c,-7,-15,14,4,cloth);ellipse(c,0,-13,3,3,trim);break;
 case "statue":rect(c,-13,-5,26,6,'#5c5a62');rect(c,-11,-8,22,4,'#969091');beast(c,0,-7,{shape:'dwarf',color:metal},0,2,.72);break;
 case "book":poly(c,[[-12,-15],[0,-13],[12,-15],[12,-4],[0,-1],[-12,-4]],wood);poly(c,[[-11,-14],[0,-12],[11,-14],[11,-5],[0,-3],[-11,-5]],'#d3c7a3');line(c,0,-12,0,-3,'#776b57');for(let q=0;q<3;q++){rect(c,-8,-11+q*2,5,1,'#8e7960');rect(c,3,-11+q*2,5,1,'#8e7960')}break;
 case "anvil":rect(c,-8,-9,16,10,wood);poly(c,[[-14,-21],[12,-21],[8,-14],[3,-13],[3,-9],[-5,-9],[-5,-15],[-14,-16]],metal);rect(c,-12,-21,23,2,tone(metal,30));break;
 case "horn":poly(c,[[-12,-18],[-7,-21],[-3,-11],[3,-8],[12,-10],[9,-3],[1,-1],[-6,-4]],trim);line(c,-7,-18,-2,-9,wood,2);break;
 case "plant":rect(c,-8,-12,16,12,cloth);rect(c,-10,-14,20,4,tone(cloth,25));for(let i=0;i<7;i++){let xx=Math.round(Math.sin(i*2.5)*10),yy=-17-Math.round(hash(i,variant)*12);line(c,0,-13,xx,yy,'#41563a',2);ellipse(c,xx,yy,4,3,i%2?'#70965d':'#4c794c')}break;
 case "pillar":if(variant===1){rect(c,-8,-31,16,32,'#302019');rect(c,-7,-30,14,29,'#895436');rect(c,-6,-29,2,25,'#ba8050');rect(c,4,-29,2,25,'#563322');rect(c,-9,-31,18,5,'#b27a4e');rect(c,-9,-6,18,6,'#553725')}else{rect(c,-10,-31,20,31,'#262733');rect(c,-9,-29,18,25,'#51566a');rect(c,-8,-28,4,23,'#72798e');rect(c,5,-28,3,23,'#393e50');rect(c,-12,-32,24,6,'#72798d');rect(c,-11,-31,22,2,'#9ba0ab');rect(c,-11,-6,22,6,'#383e50');rect(c,-12,-7,24,2,'#777d8d');line(c,-3,-22,3,-17,'#353a4c');line(c,3,-17,1,-10,'#353a4c');}break;
 case "debris":for(let j=0;j<7;j++){let xx=Math.floor(hash(j,5,variant)*22)-11,yy=Math.floor(hash(j,7,variant)*12)-10;rect(c,xx,yy,3+j%3,2+j%3,'#303440');rect(c,xx,yy-1,3+j%3,1,'#7c8190')}break;
 case "rune":poly(c,[[0,-16],[12,-8],[0,1],[-12,-8]],'#9c9161');poly(c,[[0,-14],[10,-8],[0,-1],[-10,-8]],'#4a515c');line(c,0,-13,0,-3,'#c9b97e');line(c,-5,-8,0,-12,'#c9b97e');line(c,0,-12,5,-8,'#c9b97e');break;
 case "fireplace":rect(c,-25,-40,50,40,'#383039');for(let j=0;j<5;j++)for(let i=0;i<5;i++){rect(c,-24+i*10,-39+j*8,9,7,((i+j)%3===0)?'#8b8582':'#706c70');rect(c,-24+i*10,-39+j*8,9,1,'#b2a6a0')}poly(c,[[-15,-2],[-15,-21],[-9,-30],[9,-30],[15,-21],[15,-2]],'#18151c');rect(c,-14,-4,28,4,'#ae6440');rect(c,-10,-6,20,3,'#673e2b');flame(c,0,-6,t,2.1);break;
 case "stairs":rect(c,-14,-21,28,25,'#282732');for(let i=0;i<7;i++){rect(c,-12,-19+i*3,24,2,tone('#83848e',i*5-15));rect(c,-12,-17+i*3,24,1,'#383945')}rect(c,-14,-22,2,25,'#b5a48d');rect(c,12,-22,2,25,'#b5a48d');break;
 default:rect(c,-7,-11,14,12,wood);break;
 }c.restore();}
function flame(c,x,y,t,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);let w=Math.round(Math.sin(t*10)*2);poly(c,[[-5,0],[-7,-6],[-3,-12],[0,-10],[w,-18],[5,-9],[7,-4],[4,1]],'#bb4b37');poly(c,[[-4,0],[-4,-5],[w,-13],[3,-8],[4,-2],[2,1]],'#ef9a45');poly(c,[[-2,0],[-2,-5],[1,-8],[3,-3],[1,1]],'#ffe39e');c.restore()}
function glow(c,x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
