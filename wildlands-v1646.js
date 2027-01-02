"use strict";
// Original miniature wildland artwork. These definitions are registered after
// every pre-existing construction ID. Names are stable, individually stocked
// item types; all artwork is deterministic and cached by the construction system.
const WILDLAND_ADDITIONS=[
 // kind, name, footprint w/d, rock/foliage palette, accent, style
 ['rock','Moss-covered granite formation',62,33,['#434a42','#717c70','#a7aaa0'],'#779052',0],
 ['rock','Layered slate outcrop',64,32,['#3c484f','#63727a','#a5b1ad'],'#9daeb1',1],
 ['rock','Red sandstone ledge',62,34,['#63483e','#9f7055','#cba47b'],'#deb186',2],
 ['rock','Ancient basalt columns',54,39,['#323d42','#535d62','#8d9894'],'#78898a',3],
 ['rock','White quartz outcrop',55,34,['#606e6b','#adb7b0','#e9e5cf'],'#e0f0dd',4],
 ['rock','Rounded river rock cluster',64,32,['#454c43','#78857a','#b9bca8'],'#9d9e7b',5],
 ['rock','Weathered limestone arch',64,29,['#5b5a49','#9b9478','#c7c0a1'],'#8c9a69',6],
 ['shrub','Dwarf forest juniper',44,25,['#2c453c','#45685b','#7c9681'],'#6d91a1',0],
 ['shrub','Round woodland boxwood',43,27,['#33432b','#596f3d','#a1b46b'],'#b3c886',1],
 ['shrub','Redberry holly',40,25,['#263f2c','#497144','#90a663'],'#bf4b36',2],
 ['shrub','Silverleaf sagebrush',46,27,['#435a51','#789083','#b7c6af'],'#d4ccad',3],
 ['shrub','Purple-bloom heather',48,23,['#3d4930','#65744c','#9baa77'],'#b48bb4',4],
 ['shrub','Wild blueberry bush',45,26,['#38482e','#63804c','#a8b77b'],'#6e84b9',5],
 ['shrub','Autumn crimson shrub',45,26,['#593b32','#96604a','#d5a06a'],'#b9634c',6],
 ['grass','Green meadow tuft',30,20,['#405332','#6e8a49','#b0c077'],'#c7c17d',0],
 ['grass','Silver bunchgrass',33,21,['#495849','#829078','#c6c9ae'],'#ded4b2',1],
 ['grass','Golden prairie grass',32,21,['#5e5731','#a18b4e','#dac27d'],'#ecd9a2',2],
 ['grass','Riverbank reed clump',32,23,['#3a5442','#77965a','#b8bf7e'],'#8d613d',3],
 ['grass','Woodland sedge fan',37,22,['#314b35','#608148','#a7b978'],'#a5bd7e',4],
 ['grass','Copper-red wild grass',30,19,['#5e493b','#a06948','#d3aa70'],'#f0c584',5],
 ['grass','Blue fescue tuft',31,21,['#3b5355','#67898b','#b1beb3'],'#c0ccb8',6],
 ['flower','White woodland daisies',34,24,['#3b5031','#698a49','#a5b66c'],'#e8e5cf',0],
 ['flower','Crimson wild poppies',33,23,['#3a5033','#6c8b49','#a2b775'],'#c45946',1],
 ['flower','Bluebell grove',33,23,['#354d39','#67885b','#a2b282'],'#8386bb',2],
 ['flower','Wild lavender stems',36,24,['#465438','#78865e','#aeb18c'],'#b49ac6',3],
 ['flower','Dusky pink foxglove',35,23,['#3d5032','#788d53','#b1bc77'],'#c58b9d',4],
 ['flower','Golden woodland blooms',35,23,['#435431','#7f964d','#bac879'],'#e5ba5b',5],
 ['flower','Violet forest primrose',35,23,['#3d503e','#759259','#abb582'],'#a189c4',6],
 ['rune','Granite ward rune boulder',51,31,['#434c49','#747d71','#b2b4a4'],'#b8b48e',0],
 ['rune','Frostmarked slate boulder',48,30,['#3b4b59','#647d8d','#aebdc3'],'#9bd2da',1],
 ['rune','Ember rune basalt boulder',47,28,['#353c3e','#595658','#85857d'],'#d09863',2],
 ['rune','Verdant world-tree boulder',52,31,['#435345','#758268','#b1b69a'],'#9ab880',3],
 ['rune','Moonlit marble rune boulder',49,29,['#606b70','#a4aeb1','#dddcd1'],'#bab3d5',4],
 ['rune','Ancient sandstone sun boulder',51,29,['#665343','#ac8b65','#dec29a'],'#d4bd79',5],
 ['rune','Obsidian raven rune boulder',47,27,['#30383e','#4e575f','#838d91'],'#b3a4c8',6],
];
const WILD_SECTIONS={rock:'Rock formations',shrub:'Woodland shrubs',grass:'Grasses & reeds',flower:'Wildflowers',rune:'Runic boulders'};
function wildShadow(c,x,y,rx,ry){csEllipse(c,x+1,y+1,rx,ry,'#202a225e');csEllipse(c,x,y,rx*.72,ry*.75,'#27302340')}
function wildRock(c,rand,x,y,w,h,colors,shape=0,moss=0,vein=false){
 // A rounded, broken mass with visible slanted top plane, illuminated side,
 // fractured front, shaded far side and clustered mineral grain.
 let [dark,mid,light]=colors;
 const forms=[
 [[-.50,-.23],[-.45,-.72],[-.22,-.97],[.16,-1],[.43,-.79],[.50,-.38],[.37,-.05],[-.12,.04],[-.40,-.04]],
 [[-.50,-.15],[-.47,-.72],[-.18,-.93],[.29,-1],[.50,-.56],[.43,-.14],[.12,.02],[-.28,.02]],
 [[-.50,-.19],[-.42,-.64],[-.10,-1],[.34,-.86],[.50,-.46],[.32,-.06],[-.12,.02],[-.38,-.04]],
 [[-.48,-.24],[-.50,-.60],[-.30,-.90],[.03,-1],[.30,-.94],[.49,-.65],[.50,-.22],[.20,.02],[-.20,.04]],
 [[-.50,-.28],[-.35,-.76],[-.07,-1],[.28,-.86],[.48,-.50],[.43,-.13],[.09,.02],[-.30,-.07]],
 [[-.50,-.23],[-.46,-.67],[-.25,-.92],[.08,-1],[.38,-.90],[.49,-.60],[.48,-.18],[.25,-.03],[-.26,.04]],
 [[-.50,-.17],[-.43,-.64],[-.17,-1],[.21,-.92],[.45,-.68],[.50,-.29],[.32,-.01],[-.30,.04]]
 ];
 const p=forms[shape%forms.length].map(([a,b])=>[x+a*w,y+b*h]),faceY=y-h*.57;
 csPoly(c,p,csGrad(c,x-w*.4,y-h,x+w*.45,y,[tone(light,0),mid,dark]),tone(dark,-16));
 c.save();csPath(c,p);c.clip();
 const P=(pts,col)=>csPoly(c,pts.map(([a,b])=>[x+a*w,y+b*h]),col);
 P([[-.50,-.70],[-.22,-.98],[.20,-.98],[.44,-.76],[.08,-.61],[-.26,-.57]],csGrad(c,x,y-h,x,y-h*.5,[light,tone(mid,16)]));
 P([[.08,-.61],[.44,-.76],[.54,-.36],[.40,.02],[.13,-.03],[.24,-.34]],csGrad(c,x,y-h*.75,x+w*.38,y,[mid,dark]));
 P([[-.50,-.70],[-.26,-.57],[.08,-.61],[.24,-.34],[.13,-.03],[-.36,.02]],csGrad(c,x-w*.33,y-h*.61,x+w*.09,y,[tone(mid,13),mid,tone(mid,-24)]));
 csLine(c,[[x-w*.44,y-h*.70],[x-w*.26,y-h*.57],[x+w*.08,y-h*.61],[x+w*.42,y-h*.77]],tone(light,8)+'b0',.85);
 csLine(c,[[x+w*.08,faceY],[x+w*.22,y-h*.34],[x+w*.12,y-h*.08]],tone(dark,-15)+'a0',.8);
 // Small branching mineral cracks rather than repetitive tile patterns.
 for(let j=0;j<2;j++){let xx=x+(rand()-.5)*w*.69,yy=y-h*(.28+rand()*.47);let pts=[[xx,yy],[xx+(rand()-.5)*w*.18,yy+h*.12],[xx+(rand()-.5)*w*.23,yy+h*.18]];csLine(c,pts,tone(dark,-16)+'85',.6);csLine(c,pts.map(([a,b])=>[a-.5,b-.4]),light+'78',.4)}
 if(vein)for(let j=0;j<3;j++){let yy=y-h*(.82-j*.23);csLine(c,[[x-w*.49,yy],[x-w*.22,yy+h*.11],[x+w*.05,yy-h*.05],[x+w*.23,yy+h*.07],[x+w*.5,yy-h*.04]],light+'bb',.9)}
 if(moss)for(let j=0;j<70;j++){let xx=x+(rand()-.5)*w*.95,yy=y-h*(.56+rand()*.4);if(rand()>.56&&xx>x+w*.05)continue;csEllipse(c,xx,yy,.5+rand()*1.3,.45+rand()*.8,['#485d39','#738855','#91a16b','#a6b189'][j%4]+'b4')}
 c.restore();csPatina(c,p,rand,Math.round(w*h/10),light,tone(dark,-9));
}
function wildCrystal(c,rand,x,y,w,h,colors){let [dark,mid,light]=colors;let p=[[x-w*.5,y-h*.27],[x-w*.5,y-h*.68],[x-w*.13,y-h],[x+w*.34,y-h*.76],[x+w*.5,y-h*.52],[x+w*.25,y],[x-w*.18,y]];
 csPoly(c,p,csGrad(c,x-w/2,y-h,x+w/2,y,[light,mid,dark]),tone(dark,-18));csPoly(c,[[x-w*.13,y-h],[x+w*.07,y-h*.65],[x+w*.25,y],[x-w*.13,y-h*.23]],light+'72');
 csLine(c,[[x-w*.48,y-h*.68],[x-w*.13,y-h],[x+w*.07,y-h*.65],[x+w*.25,y]],light,1);csPatina(c,p,rand,28,light,dark)
}
function wildColumn(c,rand,x,y,w,h,colors){
 let [dark,mid,light]=colors,top=[[x-w*.5,y-h+5],[x-w*.25,y-h],[x+w*.27,y-h],[x+w*.5,y-h+5],[x+w*.25,y-h+10],[x-w*.27,y-h+10]];
 csPoly(c,[top[0],top[5],[x-w*.27,y],[x-w*.5,y-4]],tone(mid,-7),dark);
 csPoly(c,[top[5],top[4],[x+w*.25,y],[x-w*.27,y]],csGrad(c,x,y-h,x,y,[mid,dark]),dark);
 csPoly(c,[top[4],top[3],[x+w*.5,y-4],[x+w*.25,y]],dark,tone(dark,-17));
 csPoly(c,top,csGrad(c,x-w/2,y-h,x+w/2,y-h+10,[light,mid]),dark);
 csLine(c,[top[0],top[1],top[2]],light,.9);csLine(c,[top[5],[x-w*.27,y]],tone(light,-21)+'99',.7);
 csPatina(c,[top[5],top[4],[x+w*.25,y],[x-w*.27,y]],rand,65,light,dark)
}
function wildRockFormation(c,g,rand){
 let p=g.colors,a=g.style;wildShadow(c,0,1,34,11);
 let rock=(x,y,w,h,sh=0,m=0,vein=false)=>wildRock(c,rand,x,y,w,h,p,sh,m,vein);
 if(a===0){rock(-17,-4,24,25,2,1);rock(8,-6,43,43,0,1);rock(24,3,22,19,5,1);rock(-12,4,29,20,3,1);rock(-28,7,12,9,1)}
 else if(a===1){rock(1,-3,62,19,1);rock(-1,-13,53,14,1);rock(-8,-23,39,13,1);rock(20,5,21,13,2);rock(-23,6,19,8,1)}
 else if(a===2){rock(-6,2,60,22,1,0,true);rock(-10,-12,49,20,2,0,true);rock(1,-26,36,11,1,0,true);rock(24,7,18,12,0,0,true)}
 else if(a===3){wildColumn(c,rand,-22,0,15,29,p);wildColumn(c,rand,-9,-7,19,47,p);wildColumn(c,rand,9,-5,20,54,p);wildColumn(c,rand,24,2,15,31,p);wildColumn(c,rand,-4,5,15,23,p)}
 else if(a===4){rock(0,4,52,25,3,0,true);wildCrystal(c,rand,-15,-8,17,35,p);wildCrystal(c,rand,3,-12,19,43,p);wildCrystal(c,rand,19,-4,15,28,p);rock(-18,7,21,13,4,0,true)}
 else if(a===5){rock(-21,-3,26,20,3);rock(5,-10,29,24,5);rock(24,1,21,18,3);rock(-7,6,31,23,5);rock(-28,8,13,11,3);rock(15,10,15,11,5)}
 else{rock(-21,3,26,30,4,1);rock(21,3,26,27,5,1);rock(-17,-17,27,19,6,1);rock(16,-17,30,22,4,1);rock(0,-30,38,16,1,1);rock(-25,8,14,9,3,1);rock(27,7,14,10,3)}
}
const WILD_RUNES=[
 [[[-1,1],[-1,-1],[.8,-1]], [[-1,-.3],[.55,-.3]]],
 [[[0,1],[0,-1],[-.8,-.15]],[[0,-1],[.8,-.15]],[[0,.45],[-.75,.05]],[[0,.45],[.75,.05]]],
 [[[-.85,1],[.8,-.95]],[[-.85,-.95],[.8,1]],[[0,-.75],[0,.75]]],
 [[[0,1],[0,-1]],[[-.75,.05],[0,-.65],[.75,.05]],[[-.95,-.65],[0,-1],[.95,-.65]]],
 [[[0,-1],[.82,0],[0,1],[-.82,0],[0,-1]],[[0,-.68],[0,.68]]],
 [[[-.75,-1],[-.75,1]],[[.75,-1],[.75,1]],[[-.75,-.7],[.75,.68]],[[-.75,.7],[.75,-.68]]],
 [[[-.85,-.75],[0,.05],[.85,-.75]],[[0,.05],[0,1]],[[-.7,.3],[0,-.25],[.7,.3]]]
];
function wildRuneBoulder(c,g,rand){let a=g.style,p=g.colors,w=[46,40,42,47,44,46,39][a],h=[44,54,46,48,41,43,53][a];
 wildShadow(c,0,0,31,10);
 wildRock(c,rand,-18,5,15,11,p,3,a===3?1:0);
 wildRock(c,rand,0,0,w,h,p,a,a===0||a===3?1:0,a===4||a===5);
 wildRock(c,rand,20,6,13,9,p,5,a===3?1:0);
 const cx=-w*.09,cy=-h*.43,rx=Math.min(12,w*.24),ry=Math.min(16,h*.31);
 for(let pts of WILD_RUNES[a]){
  let path=pts.map(([x,y])=>[cx+x*rx,cy+y*ry]);csLine(c,path,tone(p[0],-27),2.8);
  csLine(c,path.map(([x,y])=>[x-.45,y-.45]),g.accent+'a8',1.35);
  if([1,2,6].includes(a))csLine(c,path,g.accent+'b9',.65);
 }
 // Worn small tally-like chisels at the base, never a flat decal.
 for(let i=0;i<3;i++){let x=cx-7+i*6,y=cy+ry+4;csLine(c,[[x,y],[x+1,y+2]],tone(p[0],-15),1)}
}
function wildLeaf(c,x,y,s,ang,col,vein=null,slender=false){
 c.save();c.translate(x,y);c.rotate(ang);let w=s*(slender?.34:.57);
 csPoly(c,[[0,-s*.95],[w,-s*.23],[w*.8,s*.26],[0,s*.75],[-w*.8,s*.26],[-w,-s*.23]],col);
 if(vein)csLine(c,[[0,s*.54],[0,-s*.66]],vein,.35);
 c.restore()
}
function wildShrub(c,g,rand){let a=g.style,[dark,mid,light]=g.colors;
 const lobes=[
 [[-16,-12,12,10],[16,-13,13,10],[-9,-24,12,15],[5,-25,13,17],[0,-10,20,11]],
 [[-13,-14,14,13],[14,-14,14,13],[0,-27,16,16],[0,-12,21,13]],
 [[-15,-14,12,13],[14,-19,15,15],[-4,-24,14,15],[0,-10,19,12]],
 [[-18,-10,14,10],[16,-12,15,12],[-5,-19,16,13],[7,-7,18,10]],
 [[-20,-12,12,9],[-8,-19,12,12],[9,-20,12,11],[21,-12,10,8],[0,-6,23,9]],
 [[-15,-13,13,12],[12,-16,15,14],[0,-25,12,13],[0,-7,20,10]],
 [[-17,-13,13,12],[14,-16,14,14],[0,-25,15,15],[0,-8,19,12]]
 ][a];
 wildShadow(c,0,0,28,8);
 for(let [x,y,rx,ry] of lobes)csLine(c,[[0,2],[x*.6,-9],[x,y]],tone(dark,-14),1.5);
 for(let [x,y,rx,ry] of lobes){
  // A lumpy irregular leaf edge; multiple leaf clusters cast shadow.
  let p=[];for(let i=0;i<20;i++){let t=i/20*Math.PI*2,r=.90+rand()*.17;p.push([x+Math.cos(t)*rx*r,y+Math.sin(t)*ry*r])}
  csPoly(c,p,csGrad(c,x-rx,y-ry,x+rx*.5,y+ry,[tone(mid,14),dark,tone(dark,-12)]),tone(dark,-11));
  for(let i=0;i<Math.floor(rx*ry*.58);i++){let t=rand()*Math.PI*2,r=Math.sqrt(rand()),xx=x+Math.cos(t)*rx*r,yy=y+Math.sin(t)*ry*r,leaf=.8+rand()*1.7,shade=yy<y-ry*.12?light:yy>y+ry*.5?dark:mid;
   wildLeaf(c,xx,yy,leaf,(rand()-.5)*3,tone(shade,Math.floor(rand()*24)-12),rand()<.18?light+'70':null,a===0||a===3||a===4)
  }
 }
 // Berries and heather flowers remain on actual leaf clusters, not floating.
 if([0,2,4,5].includes(a))for(let i=0;i<(a===4?38:16);i++){let [x,y,rx,ry]=lobes[Math.floor(rand()*lobes.length)],ang=rand()*Math.PI*2,r=Math.sqrt(rand())*.75,xx=x+Math.cos(ang)*rx*r,yy=y+Math.sin(ang)*ry*r;
  csEllipse(c,xx,yy,a===4?.9:1.45,a===4?1.15:1.3,g.accent,tone(dark,-6));csEllipse(c,xx-.35,yy-.5,.4,.36,tone(g.accent,32))}
}
function wildBlade(c,x,y,tipX,tipY,w,colors){
 let [dark,mid,light]=colors,dx=tipX-x,dy=tipY-y;
 c.beginPath();c.moveTo(x-w/2,y);c.quadraticCurveTo(x+dx*.08-w*.55,y+dy*.55,tipX,tipY);c.quadraticCurveTo(x+dx*.47+w*.4,y+dy*.42,x+w/2,y);c.closePath();
 c.fillStyle=csGrad(c,x,y,tipX,tipY,[dark,mid,light]);c.fill();csLine(c,[[x,y-1],[x+dx*.23,y+dy*.45],[tipX,tipY]],light+'67',.45)
}
function wildGrass(c,g,rand){
 let a=g.style,p=g.colors,heights=[21,29,34,42,29,25,24],base=heights[a];wildShadow(c,0,1,21,7);
 let count=[28,34,27,15,22,26,39][a],widths=[1.6,1.1,1.3,1.7,3.1,1.4,1.05];
 for(let i=0;i<count;i++){let x=(rand()-.5)*18,y=(rand()-.5)*8,sgn=i%2===0?-1:1,h=base*(.50+rand()*.57),lean=sgn*(3+rand()*(a===4?22:15));if(a===3)lean*=.38;if(a===6)lean*=1.1;
  wildBlade(c,x,y,x+lean,y-h,widths[a]*(.5+rand()*.9),p.map(col=>tone(col,Math.floor(rand()*13)-6)));
 }
 if([1,2,3,5].includes(a)){
  for(let i=0;i<(a===3?7:10);i++){let x=(rand()-.5)*15,y=1+rand()*3,h=base*(.85+rand()*.22),lean=(rand()-.5)*(a===3?8:29),tx=x+lean,ty=y-h;
   csLine(c,[[x,y],[x+lean*.32,y-h*.55],[tx,ty]],p[1],.7);
   if(a===3){csEllipse(c,tx,ty-2.5,1.55,4.9,g.accent,p[0]);csLine(c,[[tx-.5,ty-6],[tx-.5,ty]],tone(g.accent,26),.55)}
   else for(let j=0;j<5;j++){let yy=ty+j*1.4,off=(j%2===0?-1:1)*(1.0+j*.16);csEllipse(c,tx+off,yy,.85,1.15,tone(g.accent,Math.floor(rand()*19)-9))}
  }
 }
}
function wildFlowerHead(c,g,x,y,r,rand){
 let a=g.style,accent=g.accent;
 if(a===2||a===4){ // pendulous bells and foxglove florets
  let pts=[[x-r*.55,y-r*.55],[x+r*.48,y-r*.58],[x+r*.73,y+r*.65],[x,y+r*.48],[x-r*.78,y+r*.72]];
  csPoly(c,pts,csGrad(c,x-r,y-r,x+r,y+r,[tone(accent,32),accent,tone(accent,-22)]),tone(accent,-40));
  csEllipse(c,x,y+r*.57,r*.55,r*.25,tone(accent,-24));csEllipse(c,x-.2,y+r*.56,r*.18,r*.13,'#e2cba6');
  return
 }
 const n=a===0?8:a===1?5:a===5?9:5,rr=a===1?r*.62:r*.49;
 for(let j=0;j<n;j++){let ang=j*Math.PI*2/n+(a===1?.3:0),px=x+Math.cos(ang)*r*.56,py=y+Math.sin(ang)*r*.49;
  c.save();c.translate(px,py);c.rotate(ang);csEllipse(c,0,0,rr,rr*.65,tone(accent,Math.floor(rand()*20)-8),tone(accent,-26)+'85');c.restore()
 }
 csEllipse(c,x,y,r*.31,r*.28,a===1?'#463734':a===6?'#ddc36f':'#b89249');csEllipse(c,x-.25,y-.35,r*.15,r*.14,a===1?'#9a855c':'#f1d68a')
}
function wildFlowers(c,g,rand){
 let a=g.style,p=g.colors,spike=a===2||a===3||a===4,n=spike?6:8;wildShadow(c,0,0,22,7);
 // Broad basal foliage and differently bent individual stems.
 for(let i=0;i<16;i++){let x=(rand()-.5)*23,y=-rand()*7;
  wildLeaf(c,x,y,2+rand()*2.7,(rand()-.5)*3,tone(p[1],Math.floor(rand()*30)-13),p[2]+'78',a===3)}
 let stems=[];for(let i=0;i<n;i++){let x=(rand()-.5)*26,y=rand()*5-1,h=(spike?24:17)+rand()*(spike?18:15),lean=(rand()-.5)*13;stems.push({x,y,h,lean})}stems.sort((a,b)=>a.y-b.y);
 for(let {x,y,h,lean} of stems){let tx=x+lean,ty=y-h;
  csLine(c,[[x,y],[x+lean*.25,y-h*.47],[tx,ty]],p[0],1.4);csLine(c,[[x-.3,y-1],[x+lean*.25-.3,y-h*.47],[tx-.3,ty]],p[1],.62);
  for(let j=0;j<2;j++){let yy=y-h*(.28+j*.22),xx=x+lean*.3,side=j%2===0?-1:1;wildLeaf(c,xx+side*2,yy,3.1,side*1.1,p[1],p[2]+'83',a===3)}
  if(a===3){for(let j=0;j<6;j++){let yy=ty+j*2.2,rr=1.05+(j*.1);csEllipse(c,tx+(j%2?1:-1),yy,rr,1.25,tone(g.accent,Math.floor(rand()*24)-10),tone(g.accent,-30));csEllipse(c,tx+(j%2?1:-1)-.3,yy-.3,.4,.4,tone(g.accent,29))}}
  else if(a===2||a===4){for(let j=0;j<4;j++){let xx=tx+(j%2===0?-1:1)*(1.1+j*.55),yy=ty+j*3.2;csLine(c,[[tx,yy-1],[xx,yy]],p[1],.7);wildFlowerHead(c,g,xx,yy,1.7+j*.22,rand)}}
  else wildFlowerHead(c,g,tx,ty,(a===1?3.7:3.1)+rand()*1.7,rand)
 }
}
function drawWildlandMaster(c,g,rand){
 if(g.wild==='rock')wildRockFormation(c,g,rand);
 else if(g.wild==='rune')wildRuneBoulder(c,g,rand);
 else if(g.wild==='shrub')wildShrub(c,g,rand);
 else if(g.wild==='grass')wildGrass(c,g,rand);
 else if(g.wild==='flower')wildFlowers(c,g,rand);
}
