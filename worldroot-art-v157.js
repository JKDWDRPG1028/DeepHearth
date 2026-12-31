"use strict";
// Compact, shaded original monster silhouettes. Render in world units at
// device resolution, with hand-painted highlights and moving limbs.
function rbPoly(c,pts,fill,stroke='#191b1c',w=.65){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke()}}
function rbLine(c,pts,col,w=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function rbOval(c,x,y,rx,ry,fill,stroke=null){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.55;c.stroke()}}
function rbGrad(c,x,y,x2,y2,a,b,d){let g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,b);g.addColorStop(.28,a);g.addColorStop(1,d);return g}
function rbGem(c,x,y,r,col){rbPoly(c,[[x,y-r],[x+r*.7,y],[x,y+r],[x-r*.7,y]],col,'#30333a',.4);rbLine(c,[[x,y-r*.72],[x-r*.4,y]],'#e7dfc7',.36)}
function rbTexture(c,pts,a,d,seed){c.save();c.globalAlpha=.27;let rnd=rootRandom(seed);for(let [x,y] of pts){let k=rnd();rbLine(c,[[x,y],[x+(k-.5)*2,y+1+rnd()]],k>.5?a:d,.45)}c.restore()}
function rootBeastRaw(c,e,d,scale,dir){
 let a=d.color,hi=tone(a,48),mid=tone(a,6),dark=tone(a,-53),black='#181a1c',eye=d.tier>=2?'#ffce92':d.rootArt?'#b8edaf':'#efd09a',phase=e.phase||0,sw=Math.sin(phase)*2.2,hit=e.wind>0,shape=d.shape,art=d.rootArt||'',heavy=d.tier>=2;
 // Existing high-density dwarven silhouettes retain their animation and armor;
 // individualized crest, scars and equipment are drawn directly on top.
 if(shape==='dwarf'&&!art){beast(c,e.x,e.y,d,phase,dir,scale,hit?1:0);c.save();c.translate(e.x,e.y);c.scale(scale,scale);rbLine(c,[[-5,-21],[0,-24],[5,-21]],hi,.60);rbGem(c,0,-19,1.5,heavy?'#efb973':hi);if(d.tier===3){rbPoly(c,[[-7,-28],[-5,-33],[-2,-29],[0,-34],[3,-29],[6,-33],[7,-27]],'#bd9a56',black);rbGem(c,0,-29,1.4,'#fae0a0')}c.restore();return}
 c.save();c.translate(Math.round(e.x),Math.round(e.y));c.scale(scale,scale);if(dir===3)c.scale(-1,1);rbOval(c,0,1,heavy?13:10,3.6,'#00000048');let grad=(x,y,x2,y2)=>rbGrad(c,x,y,x2,y2,mid,hi,dark),fur=(x,y)=>rbGrad(c,x,y,x+8,y+7,a,hi,dark);
 if(shape==='grub'){
 for(let j=0;j<6;j++){let x=-12+j*4.5,y=-7+Math.sin(phase+j)*1.8;rbOval(c,x,y,4.1,5.2,grad(x-3,y-4,x+2,y+5),black);rbLine(c,[[x-2,y-3],[x,y-4],[x+1,y-3]],hi,.7);rbLine(c,[[x-2,y+3],[x+1,y+3]],dark,.7)}
 rbOval(c,12,-8,4.5,4.7,grad(9,-11,14,-5),black);rbOval(c,13,-9,1,.8,eye);rbLine(c,[[14,-5],[16,-4],[16,-7]],dark,.8)
 }else if(['spider','beetle'].includes(shape)){
 for(let side of [-1,1])for(let k=0;k<4;k++){let y=-16+k*4,j=Math.sin(phase+k*1.5)*1.8,pts=[[side*4,y],[side*(11+j),y-3],[side*(15+j),y+2],[side*15,y+5]];rbLine(c,pts,black,2.6);rbLine(c,pts,dark,1.8);rbLine(c,[pts[0],pts[1]],hi,.85)}
 rbOval(c,0,-14,9,10,grad(-5,-21,7,-5),black);if(shape==='beetle'){rbLine(c,[[0,-23],[0,-6]],black,1);for(let k of [-1,1])rbLine(c,[[k*1,-22],[k*5,-19],[k*6,-13],[k*4,-8]],hi,.6)}else{rbPoly(c,[[0,-22],[-5,-16],[0,-10],[5,-16]],dark,null);rbLine(c,[[-3,-17],[0,-19],[3,-17]],hi,.8)}
 rbOval(c,0,-5.5,5,5,grad(-4,-9,4,-2),black);for(let j of [-3,-1,1,3])rbOval(c,j,-5.5,.65,.7,eye);rbLine(c,[[-3,-2],[-4,1],[-2,-.3]],'#d8c8b0',.9);rbLine(c,[[3,-2],[4,1],[2,-.3]],'#d8c8b0',.9)
 }else if(['wolf','rat'].includes(shape)){
 let w=shape==='wolf'?13:8;
 for(let side of [-1,1])for(let k=0;k<2;k++){let x=side*(w-3-k*3),y=-8+k*1.8,z=sw*(side===1?1:-1)*(k===0?1:-1);rbPoly(c,[[x-2,y],[x+2,y],[x+z+2,-1],[x+z+3,1],[x+z-2,1]],k?dark:grad(x-2,y,x+2,0),black)}
 rbPoly(c,[[-w,-9],[-w+2,-15],[-w+7,-19],[w-3,-17],[w+2,-12],[w,-5],[-w+4,-5]],grad(-w,-18,w,-4),black);
 for(let j=0;j<7;j++){let x=-w+3+j*(w*2-5)/6;rbLine(c,[[x,-15],[x-1,-11],[x+1,-9]],j%2?dark:hi,.7)}
 rbPoly(c,[[w-6,-17],[w-7,-23],[w-2,-19],[w+1,-21],[w+2,-16],[w+6,-12],[w+5,-8],[w-1,-7],[w-5,-12]],fur(w-6,-20),black);rbOval(c,w+1,-13,1.1,.75,eye);rbLine(c,[[w+3,-10],[w+5,-10]],black,.8);rbLine(c,[[-w,-12],[-w-4,-15],[-w-7,-18+sw]],dark,shape==='wolf'?3:1.4)
 }else if(shape==='bat'){
 let f=Math.sin(phase)*5.5;
 for(let s of [-1,1]){let pts=[[0,-15],[s*7,-21-f],[s*18,-24-f],[s*16,-10],[s*12,-14],[s*8,-8],[s*5,-12],[0,-10]];rbPoly(c,pts,grad(0,-19,s*15,-7),black);rbLine(c,[[0,-15],[s*7,-21-f],[s*16,-10]],dark,.9);rbLine(c,[[s*7,-21-f],[s*8,-8]],hi,.65)}
 rbOval(c,0,-14,4.8,6.3,grad(-4,-19,4,-8),black);rbPoly(c,[[-4,-17],[-5,-24],[-1,-20],[1,-20],[5,-24],[4,-17]],dark,black);rbOval(c,-2,-16,.8,.7,eye);rbOval(c,2,-16,.8,.7,eye)
 }else if(shape==='wisp'){
 let v=Math.sin(phase)*2,pts=[[0,-33+v],[-7,-27+v],[-11,-17+v],[-5,-9+v],[-3,0+v],[1,-7+v],[5,-3+v],[5,-12+v],[10,-19+v],[7,-27+v]];
 let g=c.createRadialGradient(0,-20+v,1,0,-20+v,14);g.addColorStop(0,hi);g.addColorStop(.5,mid);g.addColorStop(1,dark+'44');rbPoly(c,pts,g,null);rbLine(c,[[-4,-27+v],[-8,-19+v],[-3,-11+v]],hi,.8);rbLine(c,[[4,-26+v],[7,-19+v],[2,-13+v]],hi,.7);rbGem(c,0,-20+v,3.2,'#f2e7ce');rbOval(c,-2,-21+v,.65,.8,black);rbOval(c,2,-21+v,.65,.8,black)
 }else{
 let bone=shape==='skeleton'||['warden','tombguard','bonecaller'].includes(art),hood=shape==='hood',golem=shape==='golem',fung=shape==='fungus',ghoul=art==='ghoul'||art==='harvester',w=golem?12:heavy?10:ghoul?8:7,low=ghoul?-4:0,headY=golem?-30:ghoul?-25:-31,metal=bone?'#b6b09a':a;
 for(let s of [-1,1]){let z=sw*s;rbPoly(c,[[s*(w-1),-12],[s*(w-5),-12],[s*(w-4)+z,-3],[s*(w-2)+z,0],[s*w+z,0],[s*w+z,-4]],grad(-7,-10,8,0),black);rbLine(c,[[s*(w-3),-11],[s*(w-2)+z,-4]],hi,.65)}
 if(hood){rbPoly(c,[[-w,-22],[-w-3,-15],[-w-4,-1],[-3,-3],[0,0],[5,-3],[w+4,-1],[w+3,-15],[w,-22]],grad(-w,-24,w,0),black);for(let s of [-1,1])rbLine(c,[[s*4,-20],[s*6,-10],[s*8,-2]],hi,.65)}
 else{rbPoly(c,[[-w,-23+low],[-w-2,-18+low],[-w+1,-8],[w-1,-8],[w+2,-18+low],[w,-23+low]],grad(-w,-24,w,-8),black)}
 if(bone){for(let j=0;j<4;j++){let y=-22+j*3;rbPoly(c,[[-5,y],[-2,y+1],[0,y+2],[2,y+1],[5,y],[5,y+1.1],[0,y+3],[-5,y+1]],'#d5cbb1',dark,.45)}rbLine(c,[[0,-24],[0,-9]],'#8a8072',1)}
 else if(golem){for(let j=0;j<4;j++){let x=j%2===0?-5:5,y=-22+j*3;rbPoly(c,[[x-4,y],[x-1,y-2],[x+4,y],[x+3,y+4],[x-3,y+3]],grad(x-4,y-2,x+4,y+4),black,.6)}rbLine(c,[[-7,-20],[-2,-17],[1,-19],[3,-11]],eye,.7)}
 else {rbPoly(c,[[-w+2,-21+low],[w-2,-22+low],[w-2,-15],[0,-10],[-w+2,-15]],grad(-w,-22,w,-11),dark);rbLine(c,[[-w+2,-21+low],[0,-17],[w-2,-22+low]],hi,.8);if(art)rbLine(c,[[-5,-18],[-2,-15],[-3,-11]],'#a9b789',.6)}
 for(let s of [-1,1]){let y=-17+low+Math.sin(phase+s)*1.6-(hit?3:0);rbPoly(c,[[s*(w-2),-24+low],[s*(w+3),-22+low],[s*(w+4),y+4],[s*(w+2),y+7],[s*w,y+4],[s*w,-16+low]],grad(s*w,-24,s*(w+4),y+7),black);if(heavy||bone||golem)rbPoly(c,[[s*(w-1),-24+low],[s*(w+4),-25+low],[s*(w+5),-20+low],[s*w,-19+low]],grad(s*w,-25,s*(w+5),-19),black);else rbLine(c,[[s*w,-21+low],[s*(w+2),y]],hi,.6)}
 if(fung){rbPoly(c,[[-14,-28],[-10,-35],[-4,-38],[5,-37],[13,-31],[14,-27]],grad(-8,-36,12,-27),black);for(let j=0;j<5;j++){let x=-9+j*4,y=-33+Math.abs(x)*.25;rbOval(c,x,y,1.4,.9,hi)}rbOval(c,0,-25,5.5,4,grad(-5,-27,5,-23),black)}
 else if(hood){rbPoly(c,[[0,headY-8],[-8,headY+1],[-8,headY+9],[0,headY+11],[8,headY+9],[8,headY+1]],grad(-5,headY-6,7,headY+6),black);rbPoly(c,[[-5,headY+2],[0,headY-1],[5,headY+2],[4,headY+8],[-4,headY+8]],'#15191d',null);rbLine(c,[[-5,headY+2],[0,headY-3],[5,headY+2]],hi,.7);rbOval(c,-2.3,headY+4,.9,.7,eye);rbOval(c,2.3,headY+4,.9,.7,eye)}
 else{rbPoly(c,[[-5,headY-5],[4,headY-5],[7,headY-1],[6,headY+5],[3,headY+8],[-3,headY+8],[-6,headY+5],[-7,headY-1]],bone?rbGrad(c,-5,headY-4,5,headY+7,'#bcb19a','#eee2c3','#776d62'):grad(-5,headY-5,6,headY+7),black);for(let s of [-1,1]){rbPoly(c,[[s*1,headY],[s*5,headY-1],[s*4.5,headY+3],[s*1,headY+2]],black,null);rbOval(c,s*3,headY+1,.9,.65,eye)}rbLine(c,[[-2,headY+5],[2,headY+5]],black,1);if(bone)for(let j=-2;j<=2;j++)rbLine(c,[[j,headY+5],[j,headY+7]],dark,.45);if(ghoul)for(let s of [-1,1])rbLine(c,[[s*4,headY+6],[s*3,headY+10]],'#ded1b9',.8)}
 if(art==='warden'||art==='oathbreaker'||golem&&d.tier===3){let y=headY-4;rbPoly(c,[[-7,y],[-7,y-3],[-4,y-1],[-2,y-6],[1,y-2],[5,y-6],[7,y]],'#a79674',black);rbGem(c,0,y,1.6,eye)}
 if(art==='harvester'||art==='abomination'){for(let s of [-1,1])rbPoly(c,[[s*(w-1),-19],[s*(w+5),-26],[s*(w+6),-19],[s*(w+4),-16]],'#d9c7a1',black)}
 if((hood||bone||art==='oathbreaker')&&!(bone&&d.attack==='ranged')){let xx=w+5,yy=hood?-35:-27;rbLine(c,[[xx,yy],[xx+1,-2]],'#1b2020',2.4);rbLine(c,[[xx,yy],[xx+1,-2]],'#8b7351',1.3);if(hood){rbGem(c,xx,yy,3.4,eye);rbLine(c,[[xx-3,yy-1],[xx,yy-5],[xx+3,yy-1]],hi,.7)}else{rbPoly(c,[[xx-2,yy+9],[xx-2,yy-5],[xx,yy-9],[xx+2,yy-5],[xx+2,yy+9]],rbGrad(c,xx-2,yy,xx+2,yy,'#8d9899','#d1d5c8','#4a5456'),black);rbLine(c,[[xx-4,yy+9],[xx+4,yy+9]],'#b39d70',1.2)}}
 if(bone&&d.attack==='ranged'&&!hood){let xx=w+5;rbLine(c,[[xx-1,-33],[xx+4,-25],[xx+5,-17],[xx+1,-7]],'#33261d',2.9);rbLine(c,[[xx-1,-33],[xx+4,-25],[xx+5,-17],[xx+1,-7]],'#a88b58',1.5);rbLine(c,[[xx-1,-33],[xx-5,-20],[xx+1,-7]],'#d3c3a6',.52);rbLine(c,[[xx-8,-20],[xx+6,-20]],'#9c886b',.8)}
 if(golem&&/Gargoyle|Gilded/.test(d.name)){for(let s of [-1,1]){rbPoly(c,[[s*5,-22],[s*13,-34],[s*18,-25],[s*14,-16],[s*12,-22],[s*9,-10]],grad(s*7,-30,s*17,-12),black);rbLine(c,[[s*5,-21],[s*13,-34],[s*14,-16]],hi,.85)}}
 if(golem&&/Glacier|Hoarfather|Rime/i.test(d.name)){for(let i=0;i<6;i++){let xx=-10+i*4,y=-22-Math.abs(xx)*.25;rbPoly(c,[[xx-2,y+2],[xx,y-6-i%3],[xx+2,y+2]],rbGrad(c,xx-2,y-4,xx+2,y+2,'#83aabd','#e1f1ee','#36546f'),black,.45)}}
 if(golem&&/Ember|Thunder|Ash/i.test(d.name)){for(let s of [-1,1]){rbLine(c,[[s*8,-22],[s*5,-19],[s*7,-14],[s*3,-10]],'#2b1e20',1.9);rbLine(c,[[s*8,-22],[s*5,-19],[s*7,-14],[s*3,-10]],eye,.7)}}
 if(art==='husk'||art==='ghoul'||art==='harvester'||art==='abomination'){for(let s of [-1,1]){rbLine(c,[[s*3,headY-2],[s*5,headY+2],[s*2,headY+5]],dark,.65);rbLine(c,[[s*(w+2),-9],[s*(w+2),-6],[s*(w+4),-7]],'#d2c0a0',.8)}}
 if(art==='hexer'){for(let i=0;i<5;i++){let a=i*Math.PI*2/5;rbGem(c,Math.cos(a)*11,-18+Math.sin(a)*7,1.25,'#cc9ce4')}}
 if(art==='tombguard'||art==='warden'){rbPoly(c,[[-w-6,-18],[-w-1,-21],[-w+3,-18],[-w+2,-10],[-w-1,-6],[-w-6,-10]],grad(-w-6,-20,-w+3,-7),black);rbGem(c,-w-1,-14,2.3,eye)}
 if(d.tier>=2){rbGem(c,0,-17+low,2.3,eye);rbLine(c,[[-3,-21+low],[0,-19+low],[3,-21+low]],'#dac696',.75)}
 }
 c.restore()
}
function drawTalentOrbArt(c,l){let x=l.x,y=l.y-7,c0='#bd9ae9',g=c.createRadialGradient(x,y,0,x,y,25);g.addColorStop(0,'#e4d1fd90');g.addColorStop(.45,'#b28ee63b');g.addColorStop(1,'#9670cc00');c.fillStyle=g;c.fillRect(x-26,y-26,52,52);rbOval(c,x,y,6.2,6.2,'#6f5599','#e2c9fb');rbGem(c,x,y,4.2,c0);rbLine(c,[[x-3,y-4],[x+1,y-5]],'#fff0ff',.8);for(let s of [-1,1])rbLine(c,[[x+s*5,y+1],[x+s*9,y-2],[x+s*10,y-5]],'#c4a2ee',.7)}

const ROOT_MONSTER_CACHE=new Map();
function rootBeast(c,e,d,scale,dir){
 let phase=Math.round((e.phase||0)*2)%12,att=e.wind>0?1:0,key=d.id+'|'+dir+'|'+phase+'|'+att+'|'+d.color;
 let cv=ROOT_MONSTER_CACHE.get(key);
 if(!cv){
  // Paint at two subpixels per world unit, then detail the opaque surface with
  // stepped mineral, hide and cloth shades; retain a natural pixel edge.
  const factor=2,W=100,H=116;cv=imageCanvas(W,H);let x=cv.getContext('2d');x.scale(factor,factor);
  rootBeastRaw(x,{...e,x:25,y:49,phase:phase/2,wind:att},d,1,dir);
  x.setTransform(1,0,0,1,0,0);let img=x.getImageData(0,0,W,H),a=img.data,src=a.slice(),rnd=rootRandom(rootSeed(key+'paint'));
  for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){let i=(yy*W+xx)*4;if(src[i+3]<160)continue;
   let lum=(src[i]+src[i+1]+src[i+2])/3,grain=(rnd()-.5)*23,cluster=(Math.sin(xx*.92+yy*.8+d.id)*Math.sin(yy*.71+d.id)*7),edge=xx>0&&src[i-1]<100||yy>0&&src[i-W*4+3]<100;
   let shade=grain+cluster+(edge?6:0)-7,grey=lum*.09;
   for(let k=0;k<3;k++){let v=src[i+k]*.91+grey+shade;a[i+k]=Math.max(0,Math.min(255,Math.round(v/4)*4))}
  }x.putImageData(img,0,0);if(ROOT_MONSTER_CACHE.size>=180)ROOT_MONSTER_CACHE.delete(ROOT_MONSTER_CACHE.keys().next().value);ROOT_MONSTER_CACHE.set(key,cv)
 }
 c.save();c.imageSmoothingEnabled=false;c.drawImage(cv,e.x-25*scale,e.y-49*scale,50*scale,58*scale);c.restore()
}

function drawTalentFragmentArt(c,l){let x=l.x,y=l.y-7;c.save();let g=c.createRadialGradient(x,y,1,x,y,15);g.addColorStop(0,'#b9a0ed99');g.addColorStop(1,'#b9a0ed00');c.fillStyle=g;c.fillRect(x-15,y-15,30,30);poly(c,[[x-6,y-4],[x+1,y-9],[x+6,y-3],[x+2,y+7],[x-4,y+3]],'#49366f');poly(c,[[x-4,y-4],[x+1,y-7],[x+4,y-3],[x+1,y+4]],'#a391dc');poly(c,[[x-4,y-4],[x+1,y-7],[x,y-1]],'#e1d4ff');rbLine(c,[[x-3,y+2],[x+1,y-1],[x+3,y+1]],'#5b4788',.8);c.restore()}
