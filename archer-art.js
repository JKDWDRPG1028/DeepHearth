"use strict";
// Original Archer workshop. Every collectible has its own local geometry,
// art name, details and texture. The existing item IDs and rarity rules stay
// unchanged. Bow shapes are built around the actual grip, not overlaid on the
// original bow. Cloaks are traced from independent shoulder-local patterns.
const ARCHER_BOWS=[
 // limbs from grip to tips; negative x is toward the bowstring.
 {title:'Ironwood field bow',top:[[0,0],[-1,-5],[-3,-10],[-6,-15]],bottom:[[0,0],[-1,5],[-3,10],[-6,15]],width:1,style:'wood',detail:'bindings'},
 {title:'Copper thorn recurve',top:[[0,0],[0,-5],[-4,-9],[-8,-11],[-6,-14]],bottom:[[0,0],[0,5],[-4,8],[-8,10],[-6,13]],width:1,style:'recurve',detail:'caps'},
 {title:'Carved antler shortbow',top:[[0,0],[1,-5],[-2,-9],[-4,-11]],bottom:[[0,0],[-1,5],[-4,8],[-5,10]],width:2,style:'antler',detail:'tines'},
 {title:'Bronze steppe composite',top:[[0,0],[1,-4],[-2,-7],[-6,-9],[-9,-12],[-6,-15]],bottom:[[0,0],[1,4],[-1,7],[-5,9],[-7,12],[-4,14]],width:2,style:'composite',detail:'plates'},
 {title:'Glacier split-tip bow',top:[[0,0],[1,-5],[-1,-8],[-5,-12],[-7,-15]],bottom:[[0,0],[0,5],[-3,9],[-6,13],[-8,16]],width:2,style:'ice',detail:'forks'},
 {title:'Sea serpent bow',top:[[0,0],[2,-5],[0,-9],[-5,-11],[-9,-11],[-10,-14]],bottom:[[0,0],[2,5],[1,9],[-4,12],[-7,12]],width:2,style:'serpent',detail:'fins'},
 {title:'Moon crescent longbow',top:[[0,0],[-1,-6],[-4,-10],[-9,-13],[-12,-14]],bottom:[[0,0],[-1,6],[-4,10],[-9,13],[-12,14]],width:2,style:'moon',detail:'crescent'},
 {title:'Sapphire geared bow',top:[[0,0],[2,-4],[1,-9],[-4,-12],[-6,-13]],bottom:[[0,0],[2,4],[1,9],[-4,12],[-6,13]],width:1,style:'compound',detail:'wheels'},
 {title:'Amethyst facet bow',top:[[0,0],[2,-4],[0,-7],[-3,-11],[-6,-15]],bottom:[[0,0],[2,4],[0,7],[-3,12],[-6,15]],width:2,style:'crystal',detail:'prisms'},
 {title:'Dusk blade bow',top:[[0,0],[3,-5],[1,-10],[-5,-14],[-10,-15]],bottom:[[0,0],[2,5],[-1,10],[-7,13],[-11,13]],width:2,style:'blade',detail:'blades'},
 {title:'Witchfire floating bow',top:[[0,0],[1,-4],[-2,-8],[-6,-12],[-9,-15]],bottom:[[0,0],[1,4],[-2,7],[-5,11],[-8,13]],width:2,style:'floating',detail:'embers'},
 {title:'Night crystal greatbow',top:[[0,0],[3,-5],[1,-10],[-5,-14],[-6,-17]],bottom:[[0,0],[3,5],[0,9],[-7,13]],width:2,style:'crystal',detail:'spikes'},
 {title:'Sun-wing royal bow',top:[[0,0],[2,-4],[1,-7],[-4,-12],[-10,-15]],bottom:[[0,0],[2,4],[1,7],[-4,12],[-10,15]],width:2,style:'wing',detail:'wings'},
 {title:'Obsidian magma bow',top:[[0,0],[3,-4],[0,-7],[2,-10],[-4,-12],[-7,-16]],bottom:[[0,0],[2,4],[-1,8],[0,11],[-6,14]],width:2,style:'lava',detail:'cracks'},
 {title:'Ancient gold ceremonial bow',top:[[0,0],[1,-4],[-2,-7],[-6,-9],[-8,-13],[-5,-16]],bottom:[[0,0],[1,4],[-2,7],[-6,9],[-8,13],[-5,16]],width:2,style:'royal',detail:'filigree'},
 {title:'Dragon-jaw warbow',top:[[0,0],[3,-4],[2,-8],[-3,-11],[-6,-15],[-10,-13]],bottom:[[0,0],[2,4],[1,8],[-4,11],[-8,14],[-11,12]],width:2,style:'dragon',detail:'heads'},
 {title:'Bloodmoon fang bow',top:[[0,0],[1,-5],[-3,-11],[-9,-16],[-12,-13]],bottom:[[0,0],[1,5],[-3,11],[-9,16],[-12,13]],width:2,style:'fang',detail:'teeth'},
 {title:'Worldbreaker siege bow',top:[[0,0],[3,-3],[2,-7],[-1,-10],[-6,-14],[-9,-18]],bottom:[[0,0],[3,3],[2,7],[-1,10],[-6,14],[-9,15]],width:3,style:'siege',detail:'plates'},
 {title:'Crimson starwheel bow',top:[[0,0],[1,-4],[0,-8],[-4,-12],[-7,-16]],bottom:[[0,0],[1,4],[0,8],[-4,12],[-7,16]],width:1,style:'star',detail:'stars'},
 {title:'Void ruby fracture bow',top:[[0,0],[2,-3],[1,-7],[-4,-11],[-9,-14]],bottom:[[0,0],[2,3],[-1,8],[-5,10],[-10,14]],width:2,style:'floating',detail:'rifts'},
 {title:'Aesir halo bow',top:[[0,0],[3,-5],[1,-10],[-5,-15],[-11,-16]],bottom:[[0,0],[3,5],[1,10],[-5,15],[-11,16]],width:2,style:'halo',detail:'crowns'},
 {title:'Living World Tree antler bow',top:[[0,0],[2,-5],[-1,-8],[-4,-12],[-8,-16]],bottom:[[0,0],[1,4],[-3,8],[-5,11],[-10,14]],width:2,style:'root',detail:'branches'},
 {title:'Aurora prism bow',top:[[0,0],[3,-4],[1,-9],[-3,-13],[-8,-16]],bottom:[[0,0],[2,4],[1,8],[-4,13],[-8,16]],width:1,style:'prism',detail:'shards'},
 {title:'Celestial orbit bow',top:[[0,0],[2,-5],[0,-10],[-6,-14],[-10,-16]],bottom:[[0,0],[2,5],[0,10],[-6,14],[-10,16]],width:2,style:'orbit',detail:'orbits'}
];
const ARCHER_CAPES=[
 {title:'Fur shoulder mantle',shape:[[-7,0],[-12,4],[-12,9],[-9,12],[-5,10],[0,13],[5,10],[9,11],[12,8],[12,4],[7,0]],kind:'fur',motif:'clasp',hood:false},
 {title:'Moss leaf scouting cape',shape:[[-6,0],[-10,4],[-11,10],[-8,19],[-4,16],[0,23],[4,17],[7,20],[10,10],[8,2],[5,0]],kind:'leaf',motif:'vein',hood:false},
 {title:'Split stormhide travel cloak',shape:[[-6,0],[-10,3],[-9,10],[-9,23],[-4,21],[-1,14],[1,14],[5,23],[10,22],[9,9],[9,3],[6,0]],kind:'leather',motif:'straps',hood:false},
 {title:'Tidewoven scallop cape',shape:[[-7,0],[-11,4],[-13,14],[-10,19],[-6,22],[-2,20],[2,22],[6,20],[10,22],[13,16],[11,5],[7,0]],kind:'waves',motif:'wave',hood:false},
 {title:'Raven wing cowl',shape:[[-6,0],[-11,2],[-15,6],[-13,14],[-10,20],[-8,16],[-5,23],[-3,18],[0,24],[3,19],[6,22],[8,16],[11,19],[14,13],[12,5],[6,0]],kind:'feather',motif:'feather',hood:true},
 {title:'Silverthread ribbon mantle',shape:[[-6,0],[-10,4],[-8,11],[-6,19],[-3,23],[0,18],[3,23],[6,19],[8,11],[10,4],[6,0]],kind:'silk',motif:'diamond',hood:false},
 {title:'Violet oath banner cloak',shape:[[-8,0],[-11,3],[-10,11],[-8,23],[-3,21],[0,17],[3,21],[8,23],[10,11],[11,3],[8,0]],kind:'banner',motif:'rune',hood:false},
 {title:'Asymmetric dusk ranger hood',shape:[[-7,0],[-11,3],[-14,10],[-13,17],[-10,24],[-6,20],[-2,22],[2,18],[6,21],[8,14],[9,6],[7,1],[4,0]],kind:'ragged',motif:'shadow',hood:true},
 {title:'Starveil crescent cape',shape:[[-6,0],[-12,3],[-15,10],[-13,17],[-8,21],[0,24],[8,21],[13,17],[15,10],[12,3],[6,0]],kind:'stars',motif:'crescent',hood:true},
 {title:'Royal flame wing cape',shape:[[-8,0],[-13,3],[-17,10],[-12,13],[-15,20],[-8,17],[-5,24],[0,20],[5,24],[8,17],[15,20],[12,13],[17,10],[13,3],[8,0]],kind:'flame',motif:'sun',hood:true},
 {title:'Gold-knot regalia',shape:[[-8,0],[-13,3],[-12,12],[-11,20],[-6,23],[0,24],[6,23],[11,20],[12,12],[13,3],[8,0]],kind:'royal',motif:'knot',hood:true},
 {title:'Volcanic amber scale mantle',shape:[[-7,0],[-11,2],[-13,7],[-11,13],[-13,20],[-8,18],[-6,24],[-2,21],[1,24],[5,20],[8,24],[12,18],[11,11],[12,4],[7,0]],kind:'lava',motif:'fracture',hood:true},
 {title:'Ashen torn wraith cloak',shape:[[-7,0],[-11,2],[-15,8],[-11,12],[-15,20],[-12,24],[-8,17],[-4,23],[-2,18],[1,23],[4,15],[6,21],[12,12],[10,5],[7,0]],kind:'ash',motif:'holes',hood:true},
 {title:'Vermilion phoenix mantle',shape:[[-6,0],[-12,2],[-16,6],[-18,12],[-13,13],[-16,20],[-8,16],[-9,24],[-3,20],[0,24],[3,20],[9,24],[8,16],[16,20],[13,13],[18,12],[16,6],[12,2],[6,0]],kind:'phoenix',motif:'feather',hood:true},
 {title:'Eclipse three-panel shroud',shape:[[-7,0],[-12,3],[-16,12],[-11,14],[-12,23],[-7,21],[-3,12],[-4,23],[0,24],[4,23],[3,12],[7,21],[12,23],[11,14],[16,12],[12,3],[7,0]],kind:'eclipse',motif:'moon',hood:true},
 {title:'Crown of dawn ivory regalia',shape:[[-9,0],[-15,3],[-14,7],[-11,8],[-13,21],[-9,24],[-5,22],[0,24],[5,22],[9,24],[13,21],[11,8],[14,7],[15,3],[9,0]],kind:'ivory',motif:'sun',hood:true},
 {title:'World Tree living leaf mantle',shape:[[-7,0],[-13,2],[-16,7],[-12,9],[-15,14],[-10,17],[-12,22],[-5,18],[-4,24],[0,21],[4,24],[5,18],[12,22],[10,17],[15,14],[12,9],[16,7],[13,2],[7,0]],kind:'living',motif:'tree',hood:true},
 {title:'Astral constellation tails',shape:[[-7,0],[-13,2],[-16,9],[-10,11],[-15,19],[-10,24],[-6,19],[-4,11],[0,24],[4,11],[6,19],[10,24],[15,19],[10,11],[16,9],[13,2],[7,0]],kind:'astral',motif:'constellation',hood:true}
];
// Individual material ramps, deliberately independent of the rarity UI color.
// Deep shadows, subdued body dyes, aged edge metals and small emissive accents.
const ARCHER_WEAPON_MATERIALS=[
 ['#1f1b18','#725338','#b5a080','#817659','#a58c6a'], // ironwood
 ['#231b1b','#6b4934','#aa8663','#598075','#94745b'], // copper
 ['#2e271f','#837456','#cec2a0','#72674e','#b29e75'], // antler
 ['#241f1c','#78633e','#b39b6c','#514b40','#bba177'],
 ['#1b2429','#536c73','#aac2c3','#7e929c','#b1d6e0'],
 ['#172825','#3e6257','#8fae96','#657b61','#80b4a2'],
 ['#222329','#666d77','#bdc2bf','#939ca0','#c6d0d4'],
 ['#24292e','#555f69','#abb9b5','#a18248','#789fc9'],
 ['#241e30','#6c4c80','#c4a4d4','#988b9c','#b797d2'],
 ['#171b24','#4a5267','#a3acc0','#97839a','#ae9ac8'],
 ['#2b1b2a','#804968','#c19cae','#9b867d','#d89abd'],
 ['#1c2435','#4a6081','#a1bdcf','#6d9bb2','#8abaca'],
 ['#32251c','#9b733a','#dbc29b','#84827a','#d2ad6c'],
 ['#201a1d','#484046','#a19180','#9d684c','#e68d50'],
 ['#2f2519','#9a773f','#dfc593','#939087','#d8b476'],
 ['#37251f','#8a5547','#cbb59b','#a48055','#d77c4c'],
 ['#2c1b24','#804650','#c7aca0','#8e8680','#c86d7c'],
 ['#212024','#50545c','#bab5a5','#ad794e','#e49b62'],
 ['#302029','#875360','#d3afaa','#aa8a66','#c68d8d'],
 ['#241a2b','#624866','#b5a1bc','#7b9290','#bc87b1'],
 ['#2c271e','#a3884d','#e2ce9b','#97a3a7','#dcc88b'],
 ['#263124','#6e5c3e','#b5a781','#738e58','#b0c48b'],
 ['#1d2b35','#517d86','#aed1d3','#9ea2bd','#a4d2d4'],
 ['#252337','#67698d','#c2c5d4','#a89b83','#cfc3e5']
];
const ARCHER_CLOAK_MATERIALS=[
 ['#231e1a','#77624e','#bba58b','#897355','#a18a68'], // weathered fur
 ['#272e21','#586c45','#a3a47a','#897956','#a3ad74'], // moss linen
 ['#242a2d','#4e6269','#a0adaf','#957853','#a0adaa'], // hide
 ['#202d37','#4d6c7c','#a3b9ba','#9aab9d','#abbcb2'],
 ['#1f222c','#424e62','#959fae','#7f746c','#aab1b5'],
 ['#2a2c30','#626c71','#b1b6ac','#9c9986','#abbaba'],
 ['#2b2033','#6c4d72','#b29ab8','#b79c71','#b49cb9'],
 ['#1b222a','#353f4d','#8d98a5','#8d826c','#978c9d'],
 ['#21263a','#4d5e81','#a4abc0','#a59a88','#d0cbd0'],
 ['#362322','#8b5143','#be9277','#b89a5a','#dd925d'],
 ['#2b2522','#65574a','#bcb195','#c5a66b','#cebb83'],
 ['#252125','#51454a','#978e87','#9f7356','#e19b59'],
 ['#252025','#55464a','#a09991','#94786d','#cb805c'],
 ['#362626','#89564d','#ba9b7f','#b78d57','#de9865'],
 ['#231f31','#56475f','#958aa5','#a49b81','#b7a1c7'],
 ['#2f2824','#958875','#d8cbb0','#b99a5d','#e0ca98'],
 ['#283026','#58704a','#a8ad83','#9f8958','#b5bd80'],
 ['#22263a','#566581','#a7afc6','#a39b8d','#c6c1e0']
];
function archerMaterial(d){
 if(guildSkinArt(d))return guildSkinArt(d);if(d.extraStyle)return extraSkinMaterial(d);
 if(d.classId!=='archer')return armoryMaterial(d);
 let p=(d.slot==='Weapon skin'?ARCHER_WEAPON_MATERIALS:ARCHER_CLOAK_MATERIALS)[d.slot==='Weapon skin'?d.tier*4+d.variant:d.tier*3+d.variant-4];
 return {dark:p[0],mid:p[1],light:p[2],trim:p[3],glow:p[4],fx:skinArt(d).fx,hood:skinArt(d).hood};
}
function archerDesign(d){if(!d)return null;if(guildSkinArt(d))return guildSkinArt(d).design;if(d.classId!=='archer')return armoryDesign(d);let q=d.slot==='Weapon skin'?ARCHER_BOWS[d.tier*4+d.variant]:ARCHER_CAPES[d.tier*3+d.variant-4];return d.extraStyle&&d.slot==='Cloak skin'?{...q,hood:skinArt(d).hood}:q}
function archerArtTitle(d){let q=archerDesign(d);return q?q.title:skinArt(d).name}
// Six grip locations, each from an original atlas pose. Rear idle holds the
// bow on the other side; the game mirrors the entire right-facing frame for west.
const ARCHER_GRIPS=[[40,29,1],[42,25,1],[39,29,1],[45,25,1],[20,29,-1],[43,23,1]];
// Manually traced baked bow removal ranges in the native atlas. Each group is
// [yStart,yEnd,xStart,xEnd]. The fist is kept and is drawn over the new grip.
const ARCHER_ERASE=[
 [[12,17,37,43],[18,24,39,43],[25,26,40,43],[31,35,39,43],[36,38,37,42],[39,41,37,39]],
 [[10,13,36,40],[14,16,38,43],[17,20,40,45],[21,23,41,47],[28,31,41,45],[32,34,39,43],[35,37,36,41]],
 [[13,18,38,43],[19,25,39,43],[26,27,39,42],[32,35,38,40],[36,37,36,38]],
 [[12,15,39,44],[16,18,42,47],[19,22,44,48],[23,24,46,50],[28,33,44,48],[34,38,40,47]],
 [[13,17,20,23],[18,20,18,21],[21,23,18,21],[24,26,19,21],[32,35,19,22],[36,40,22,24]],
 [[10,15,37,42],[16,19,42,46],[20,21,43,48],[25,30,42,45],[31,33,39,43],[34,35,38,40]]
];
const ARCHER_HANDS=[[39,27,42,30],[41,24,44,27],[37,27,40,31],[43,24,46,27],[19,28,22,31],[42,21,45,24]];
function archerPixel(a,w,h,x,y,col,alpha=255){writeArt(a,w,h,Math.round(x),Math.round(y),Array.isArray(col)?col:colorRGB(col),alpha)}
function newRaster(w,h){return {w,h,a:new Uint8ClampedArray(w*h*4)}}
function rasterPoint(r,x,y,col,rad=0,alpha=255){x=Math.round(x);y=Math.round(y);for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++)if(Math.abs(dx)+Math.abs(dy)<=rad+1)archerPixel(r.a,r.w,r.h,x+dx,y+dy,col,alpha)}
function rasterLine(r,a,b,col,rad=0,alpha=255){let [x,y]=a,[xx,yy]=b,n=Math.max(1,Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y))));for(let i=0;i<=n;i++)rasterPoint(r,x+(xx-x)*i/n,y+(yy-y)*i/n,col,rad,alpha)}
function rasterPath(r,pts,col,rad=0,alpha=255){for(let i=1;i<pts.length;i++)rasterLine(r,pts[i-1],pts[i],col,rad,alpha)}
function rasterPoly(r,pts,col,alpha=255){let minX=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[0])))),maxX=Math.min(r.w-1,Math.ceil(Math.max(...pts.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...pts.map(p=>p[1])))),maxY=Math.min(r.h-1,Math.ceil(Math.max(...pts.map(p=>p[1]))));for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(inPoly(x+.5,y+.5,pts))archerPixel(r.a,r.w,r.h,x,y,col,alpha)}
function rasterDiamond(r,p,radius,col,edge,shine){let [x,y]=p;rasterPoly(r,[[x,y-radius],[x+radius,y],[x,y+radius+1],[x-radius,y]],edge);rasterPoly(r,[[x,y-radius+1],[x+radius-1,y],[x,y+radius],[x-radius+1,y]],col);rasterPoint(r,x,y-1,shine)}
function rasterRing(r,p,radius,col,edge){let [x,y]=p;for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){let d=Math.hypot(dx,dy);if(d<=radius+.3&&d>=radius-1.3)rasterPoint(r,x+dx,y+dy,edge);if(d<=radius-.6&&d>=radius-1.4)rasterPoint(r,x+dx,y+dy,col)}}
function overlayRaster(dst,r,behind=false){for(let i=0;i<dst.length;i+=4){let a=r.a[i+3];if(!a||behind&&dst[i+3]>100)continue;let f=a/255;for(let c=0;c<3;c++)dst[i+c]=Math.round(r.a[i+c]*f+dst[i+c]*(1-f));dst[i+3]=Math.max(dst[i+3],a)}}
function bowRaster(w,h,d,gx,gy,sign=1,attack=false,tick=0){
 let q=archerDesign(d),s=archerMaterial(d),r=newRaster(w,h),D=colorRGB(s.dark),M=colorRGB(s.mid),H=colorRGB(s.light),T=colorRGB(s.trim),outline=artMix(D,[17,18,24],.5),S=artMix(T,H,.19);
 let topScale=Math.min(1,(gy-2)/Math.max(1,-q.top.at(-1)[1]+3)),bottomScale=Math.min(1,(h-3-gy)/Math.max(1,q.bottom.at(-1)[1]+3));
 let at=([x,y])=>[Math.round(gx+x*sign),Math.round(gy+y*(y<0?topScale:bottomScale))],path=pts=>pts.map(at),line=(a,b,col,rad=0,alpha=255)=>rasterLine(r,at(a),at(b),col,rad,alpha),point=(p,col,rad=0,alpha=255)=>rasterPoint(r,...at(p),col,rad,alpha),poly=(p,col)=>rasterPoly(r,path(p),col),diamond=(p,n,col=T)=>rasterDiamond(r,at(p),n,col,outline,H),ring=(p,n)=>rasterRing(r,at(p),n,H,outline);
 let end1=q.top.at(-1),end2=q.bottom.at(-1),draw=attack?[-14,-3]:[Math.min(end1[0],end2[0])+2,0];
 // String and nocked arrow are separate parts; they sit behind the limbs.
 line(end1,draw,artMix(D,S,.58),0,185);line(draw,end2,artMix(D,S,.58),0,185);
 if(attack){line(draw,[7,-3],'#877961',0);poly([[8,-3],[5,-4],[5,-2]],artMix(H,[130,125,112],.4));line([-12,-3],[-14,-5],'#726555');line([-12,-3],[-14,-1],'#66594c')}
 // Tapered forged/wooden limbs. Shade cross-section rather than drawing
 // simple neon outlines; build a beveled side and a worn raised spine.
 for(let limb of [q.top,q.bottom]){
  let p=path(limb),total=p.length-1,minX=Math.max(0,Math.min(...p.map(v=>v[0]))-4),maxX=Math.min(w-1,Math.max(...p.map(v=>v[0]))+4),minY=Math.max(0,Math.min(...p.map(v=>v[1]))-4),maxY=Math.min(h-1,Math.max(...p.map(v=>v[1]))+4);
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   let best=Infinity,along=0,side=0;
   for(let j=0;j<total;j++){let A=p[j],B=p[j+1],dx=B[0]-A[0],dy=B[1]-A[1],len=dx*dx+dy*dy||1,t=artClamp(((x-A[0])*dx+(y-A[1])*dy)/len),dist=Math.hypot(x-A[0]-t*dx,y-A[1]-t*dy);if(dist<best){best=dist;along=(j+t)/total;side=((x-A[0])*dy-(y-A[1])*dx)/Math.sqrt(len)*(limb===q.top?-1:1)*sign}}
   let thick=(q.width===3?2.7:q.width===2?2.05:1.35)*(1-.57*along)+.52*Math.sin(along*Math.PI);
   if(best>thick+.52)continue;
   let noise=skinHash(x-gx,y-gy,d.variant+d.tier*11),edge=best>thick-.3,shade=artClamp(.48+side*.30+.10*Math.sin(along*21)+(noise-.5)*.16),col=artMix(D,M,shade);
   if(edge)col=outline;
   else if(side>.15&&noise>.3)col=artMix(col,H,side>.75?.58:.31);
   if(q.style==='wood'||q.style==='root'||q.style==='antler'){if((Math.floor(along*15)+Math.round(side))%5===0)col=artMix(col,D,.33);if(!edge&&side>.2)col=artMix(col,H,.15)}
   if(q.style==='lava'&&!edge&&Math.floor(along*23)%4===1)col=artMix(M,colorRGB(s.glow),.46);
   if((q.style==='floating'||q.style==='prism')&&along>.3&&(along*5)%1>.80){if(side<.1)continue;col=artMix(M,colorRGB(s.glow),.26)}
   archerPixel(r.a,w,h,x,y,col);
  }
 }
 // Individually placed alternate geometry. These decorations are structural
 // pieces of each profile, not one reused recolor or generic aura.
 let u=q.top,b=q.bottom,midU=u[Math.min(2,u.length-1)],midB=b[Math.min(2,b.length-1)];
 switch(q.detail){
 case 'frostAntler': case 'frostWyrm': {
  let G=colorRGB(s.glow),bone=artMix(T,H,.55),ice=artMix(G,H,.48),large=q.detail==='frostWyrm';
  for(let [limb,sgn] of [[u,-1],[b,1]]){
   for(let j=1;j<limb.length-1;j++){
    let z=limb[j];line(z,[z[0]+2,z[1]+sgn],bone);
    if(j%2||large)poly([z,[z[0]+(large?6:4),z[1]-sgn*2],[z[0]+2,z[1]+sgn*3]],artMix(M,H,.45));
    if(j%2===0)point(z,ice);
   }
   let z=limb.at(-2);poly([z,[z[0]+2,z[1]-sgn*3],[z[0]+5,z[1]-sgn],[z[0]+2,z[1]+sgn*2]],M);
   point([z[0]+2,z[1]-sgn],ice);line(z,[z[0]+3,z[1]+sgn],bone);
  }
  diamond([1,0],large?3:2,T);point([1,0],ice);break;
 }
 case 'bindings':for(let y of [-8,-4,4,8])line([-2,y],[1,y],colorRGB('#a08260'));break;
 case 'caps':for(let p of [end1,end2]){point(p,T,1);line(p,[p[0]+2,p[1]],H)}break;
 case 'tines':line([0,-5],[3,-8],H,0);line([-2,-9],[0,-12],T);line([-1,5],[2,8],H);point([-4,-11],H);break;
 case 'plates':poly([[-2,-4],[3,-4],[2,-8],[-3,-7]],T);poly([[-2,4],[3,4],[1,8],[-3,7]],T);line([-2,-7],[2,-7],H);break;
 case 'forks':for(let [p,sgn] of [[midU,-1],[midB,1]]){line(p,[p[0]+4,p[1]+2*sgn],T,1);diamond([p[0]+4,p[1]+2*sgn],2,H);diamond([p[0]-2,p[1]+5*sgn],2,T)}break;
 case 'fins':poly([[1,-3],[5,-8],[4,-4],[1,-7]],T);poly([[1,3],[5,8],[4,4],[1,7]],T);point(end1,H,1);break;
 case 'crescent':poly([[0,-1],[2,-7],[-3,-12],[-10,-15],[-6,-10],[-2,-5]],T);poly([[0,1],[2,7],[-3,12],[-10,15],[-6,10],[-2,5]],T);line([-7,-13],[-10,-14],H);line([-7,13],[-10,14],H);break;
 case 'wheels':ring([-3,-10],3);ring([-3,10],3);line([-3,-10],[-3,10],T,0,180);diamond([0,0],2);break;
 case 'prisms':diamond(midU,3);diamond(midB,3);diamond(end1,2,H);diamond(end2,2,H);break;
 case 'blades':poly([[0,-2],[6,-6],[3,-12],[-4,-15],[-1,-10],[1,-6]],T);poly([[0,2],[5,6],[1,12],[-7,14],[-3,9],[1,5]],M);line([6,-6],[3,-12],H);break;
 case 'embers':for(let p of [midU,midB,end1,end2]){diamond(p,2,T);point([p[0]+2,p[1]+(tick%2?1:-1)],H,0,180)}break;
 case 'spikes':for(let p of [midU,midB]){poly([p,[p[0]+5,p[1]-3],[p[0]+3,p[1]+2]],T);diamond(p,2)}diamond(end1,2,H);break;
 case 'wings':poly([[0,-3],[6,-8],[4,-12],[-4,-11],[-1,-7]],T);poly([[0,3],[6,8],[4,12],[-4,11],[-1,7]],T);for(let k=0;k<3;k++){line([1+k,-5-k],[4+k,-7-k],H);line([1+k,5+k],[4+k,7+k],H)}break;
 case 'cracks':for(let k=1;k<u.length;k++){point(u[k],k%2?H:T);point([u[k][0]+1,u[k][1]],T)}for(let k=1;k<b.length;k++){point(b[k],k%2?H:T);point([b[k][0]+1,b[k][1]],T)}poly([[1,-5],[5,-8],[3,-11],[0,-8]],D);line([1,-5],[3,-10],T);break;
 case 'filigree':for(let p of [[-4,-8],[-4,8],end1,end2]){ring(p,2);point(p,T)}diamond([1,0],2,H);break;
 case 'heads':for(let [p,sgn] of [[end1,-1],[end2,1]]){poly([p,[p[0]+5,p[1]-3*sgn],[p[0]+4,p[1]+2*sgn],[p[0]+1,p[1]+4*sgn]],M);point([p[0]+3,p[1]],H);line([p[0]+4,p[1]],[p[0]+6,p[1]+sgn],T)}break;
 case 'teeth':for(let y of [-12,-8,8,12]){let x=y>0?-3:-3;poly([[x,y],[x+4,y+(y>0?2:-2)],[x+1,y+(y>0?-2:2)]],H)}diamond([1,0],2);break;
 case 'stars':for(let p of [midU,midB,end1,end2]){ring(p,3);point(p,H,1);line([p[0]-3,p[1]],[p[0]+3,p[1]],T)}break;
 case 'rifts':for(let p of [midU,midB,end1,end2]){diamond(p,2,T);line([p[0]+2,p[1]],[p[0]+4,p[1]+(tick%2?1:-1)],H,0,170)}break;
 case 'crowns':for(let p of [midU,midB]){ring(p,3);poly([[p[0]-3,p[1]],[p[0]-3,p[1]-4],[p[0],p[1]-2],[p[0]+3,p[1]-4],[p[0]+3,p[1]]],T);point(p,H)}break;
 case 'branches':for(let [p,sgn] of [[midU,-1],[midB,1]]){line(p,[p[0]+5,p[1]+3*sgn],T,0);line([p[0]+2,p[1]+sgn],[p[0]+3,p[1]+5*sgn],H);diamond([p[0]+5,p[1]+3*sgn],2,H)}diamond([1,0],2);break;
 case 'shards':for(let p of [midU,midB,end1,end2]){poly([p,[p[0]+3,p[1]-3],[p[0]+4,p[1]],[p[0]+1,p[1]+3]],T);point([p[0]+3,p[1]],H)}break;
 case 'orbits':for(let p of [midU,midB]){ring(p,4);diamond(p,2,H);point([p[0]+(tick%2?4:-4),p[1]],H,0,210)}break;
 }
 // Leather wrapping, tiny brass rivets and localized magical inlays.
 line([0,-2],[0,2],outline,1);line([0,-2],[0,2],artMix(D,T,.53));point([0,-1],artMix(M,T,.4));point([0,1],artMix(M,T,.35));
 if(d.tier>=2){
  let G=colorRGB(s.glow);for(let [i,p] of [midU,midB,end1,end2].entries()){
   let [x,y]=at(p),idx=(y*w+x)*4;if(r.a[idx+3])point(p,artMix(M,G,(i+tick)%3===0?.78:.39));
   if(['lava','dragon','floating','star','orbit','prism','root'].includes(q.style)&&d.tier>=3&&(i+tick)%3===0)point([p[0]+1,p[1]-1],artMix(T,G,.76),0,200);
  }
 }
 // Break up large flat detail polygons into dark bevels, worn midtones and
 // crisp small specular highlights; don't desaturate the actual skin/rig.
 let before=r.a.slice();
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let i=(y*w+x)*4;if(before[i+3]<200)continue;let rgb=[before[i],before[i+1],before[i+2]],lum=(rgb[0]+rgb[1]+rgb[2])/3,bright=H.reduce((a,b)=>a+b)/3,grain=skinHash(x-gx,y-gy,d.tier*31+d.variant);if(lum<45)continue;
 let left=before[i-4+3]>180,up=before[i-w*4+3]>180,right=before[i+4+3]>180,down=before[i+w*4+3]>180;
 let col=rgb;if(lum>bright*.65){col=artMix(rgb,D,.15+grain*.2);if(!up||!left)col=artMix(col,H,.22);if(!down||!right)col=artMix(col,D,.24)}
 if(q.style==='lava'&&lum>95&&grain>.85)col=artMix(col,colorRGB(s.glow),.28);
 archerPixel(r.a,w,h,x,y,col,before[i+3]);}
 return r
}
function archerCapePalette(d){let s=archerMaterial(d);return {D:colorRGB(s.dark),M:colorRGB(s.mid),H:colorRGB(s.light),T:colorRGB(s.trim),G:colorRGB(s.glow)}}
function capeRaster(w,h,d,cx,cy,bank=2,tick=0,scale=1,icon=false){
 const q=archerDesign(d),s=archerMaterial(d),{D,M,H,T,G}=archerCapePalette(d),r=newRaster(w,h),mask=new Uint8Array(w*h),flameOn=d.guildSkin==='thiefCloak'&&(icon||guildCloakThreat());
 // Realistic shoulder width and curved side drape. Each native silhouette
 // is retained but the widest fantasy wing shapes hang closer to the body.
 let taper= q.kind==='fur'?.95:.82,shape=q.shape.map(([u,v])=>[u*taper,v]);
 let local=(x,y)=>{let v=(y-cy)/scale,u=(x-cx)/scale;if(bank===1)u=(u+Math.max(0,v)*.23)/.64;return [u,v]};
 function valid(x,y){let [u,v]=local(x+.5,y+.5);if(!inPoly(u,v,shape))return false;
  if(q.kind==='ash'&&v>9&&Math.abs(u+2)<1.6&&v<13)return false;
  if(q.kind==='ash'&&v>15&&u>2&&u<4&&v<18)return false;
  if(q.kind==='eclipse'&&v>11&&Math.abs(Math.abs(u)-3.3)<.65&&v<22)return false;
  return true}
 for(let y=Math.max(0,Math.floor(cy-2*scale));y<h;y++)for(let x=0;x<w;x++)if(valid(x,y))mask[y*w+x]=1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(!mask[y*w+x])continue;let [uu,vv]=local(x+.5,y+.5),u=Math.floor(uu),v=Math.floor(vv),edge=artMaskEdge(mask,w,h,x,y),noise=skinHash(u+20,v+9,d.variant+d.tier*9);
  // Long uneven folds gather at the shoulder, fan out toward the hem and
  // curve under their own weight. Texture adds small, coherent clusters.
  let clothU=uu/(.72+vv*.025)+Math.sin(vv*.24+u*.11)*.6,fold=Math.cos(clothU*1.15+.35*Math.sin(vv*.19)),fold2=Math.sin(clothU*.57-vv*.085),shade=artClamp(.54+fold*.22+fold2*.12-vv*.009+(u<0?.09:-.08)+(noise-.5)*.15);
  let col=artMix(D,M,artClamp(shade+.13)),high=fold>.40&&shade>.43;if(high)col=artMix(col,H,.27+Math.max(0,fold-.4)*.32);
  let trim=artMix(T,col,.35),stitch=artMix(T,H,.18),crest=Math.abs(u)+Math.abs(v-8),hem=!valid(x,y+scale)||!valid(x,y+2*scale),border=!valid(x-2*scale,y)||!valid(x+2*scale,y);
  if(edge){col=artMix(D,[21,20,22],.5);if(!valid(x-1,y)&&v<18&&noise>.48)col=artMix(D,M,.53)}
  else {
   switch(q.kind){
    case 'fur':{let tuft=Math.floor((u+19+Math.sin(v*.58))/3),offset=Math.floor(skinHash(tuft,1,53)*4),row=Math.floor((v+offset)/4),n=skinHash(tuft,row,51),ridge=(v+offset)%4===0;col=artMix(D,M,.42+n*.49);if(ridge||noise>.84)col=artMix(col,H,.30+n*.23);if((u+19+Math.floor(Math.sin(v*.6)))%3===0&&noise>.4)col=artMix(col,D,.38);if(v>7)col=artMix(col,D,.18);break}
    case 'leaf':{if(v>3&&v<10&&Math.abs(u)<5&&(Math.abs(u)+Math.abs(v-7)===3||u===0))col=artMix(col,T,.53);if(v<7&&Math.abs(u)>3){let n=skinHash(Math.floor(u/3),Math.floor(v/3),23);col=artMix(col,T,n*.28)}if((u===-5||u===5)&&v>6&&v<17&&v%3!==0)col=artMix(col,T,.52);if(v>16&&hem)col=artMix(col,T,.3);break}
    case 'leather':if(Math.abs(u)===3||Math.abs(u)===4&&v<6)col=artMix(col,T,.49);if(v%7===0&&noise>.45)col=artMix(col,D,.3);if(v<3&&Math.abs(u)>4)col=artMix(M,T,.3);break;
    case 'waves':if(v>12&&(v+Math.floor(Math.sin(u*.57)*1.5))%5===0)col=artMix(col,T,.68);if(border&&v>5)col=artMix(col,T,.46);break;
    case 'feather':case 'phoenix':{let fan=u/(.82+v*.026),column=Math.floor((fan+18)/3.7),offset=Math.floor(skinHash(column,2,14)*4),k=(v+offset)%7,gn=skinHash(column,Math.floor((v+offset)/7),17),shaft=(fan+18)%3.7;col=artMix(D,M,.48+gn*.30+k*.044);if(shaft>1.0&&shaft<2.6&&k<6)col=artMix(col,H,.17+gn*.15);if(k===6||shaft<.5)col=artMix(col,D,.43);if(q.kind==='phoenix'&&v>8&&k<3&&gn>.30)col=artMix(col,G,.48);if(q.kind==='phoenix'&&v<7&&Math.abs(u)>5)col=artMix(col,T,.55);break}
    case 'silk':if(border&&v>2||v>18&&hem)col=artMix(col,T,.60);if(crest===3&&v>5)col=artMix(col,T,.64);break;
    case 'banner':if((Math.abs(u)===5&&v>3&&v<17)||crest===4&&v>4||u===0&&v>7&&v<12)col=artMix(col,T,.66);if(hem)col=artMix(col,T,.40);break;
    case 'ragged':if(v>16)col=artMix(col,D,.34);if(v<6&&border)col=artMix(col,T,.22);if(noise>.9&&v>11)col=artMix(col,H,.13);break;
    case 'stars':case 'astral':if(noise>.955&&v>7&&v<19)col=artMix(col,G,d.tier===5?.62:.49);if(q.kind==='astral'&&border&&v>5&&!hem)col=artMix(col,T,.56);if((Math.abs(u+1)+Math.abs(v-9)===4&&u<=1)||(v===7&&u===4)||(v===13&&u===3))col=artMix(col,T,.64);break;
    case 'flame':if(v>13&&Math.abs(u)>3&&v+Math.round(skinHash(Math.floor(u/2),2,4)*5)>20)col=artMix(col,G,.40);if(v<7&&Math.abs(u)>5)col=artMix(col,T,.46);if(crest===3&&v>4)col=artMix(col,T,.64);if(hem&&v>13)col=artMix(col,T,.40);break;
    case 'royal':if(border||v===2||v>19&&hem)col=artMix(col,T,.62);if(crest===4||u===0&&v>5&&v<11)col=artMix(col,T,.68);if(crest===5)col=artMix(col,D,.3);break;
    case 'lava':{let f=lavaFissure(u+20,v+10,21);if(v>8&&f<.38&&noise>.2)col=artMix(col,G,.65+.12*Math.sin(tick*1.57+u));else if(v>9&&f<.9)col=artMix(col,D,.40);if(v<6&&border)col=artMix(col,T,.5);break}
    case 'ash':if(noise>.94&&v>10)col=artMix(col,G,.56);if(v>14)col=artMix(col,D,.32);break;
    case 'eclipse':if(crest===4&&u<1||border&&v>3)col=artMix(col,T,.72);if(v>15&&hem)col=artMix(col,D,.3);break;
    case 'ivory':col=artMix(col,H,.12);if(border||v<3||v>19&&hem||crest===4||u===0&&v>5&&v<11)col=artMix(col,T,.64);break;
    case 'living':if(v<7&&Math.abs(u)>4){let n=skinHash(Math.floor(u/3),Math.floor(v/3),47);col=artMix(col,T,n*.48)}if(v>6&&(u===0||Math.abs(u)===Math.floor(v/3))&&noise>.25)col=artMix(col,T,.59);if(v<9&&Math.abs(u)>4&&noise>.5)col=artMix(col,M,.38);if(noise>.965&&v>6)col=artMix(col,G,.4);break;
   }
   // Sewn hems and small fasteners sit in the fabric, not as broad bright lines.
   if(!['fur','feather','phoenix','ash','ragged','lava'].includes(q.kind)&&v>5&&border&&v%3===0)col=artMix(col,stitch,.30);
   if(d.classId!=='archer')col=armoryClothDetail(col,d,q,u,v,fold,noise,D,M,H,T);if(v<3&&q.kind!=='fur')col=artMix(col,T,.38);if(v>=3&&v<=5&&Math.abs(u)>=5&&Math.abs(u)<=8&&['royal','ivory','flame','living','phoenix','banner','silk'].includes(q.kind))col=artMix(col,T,v===3?.72:.35);
  }
  if(d.frostSet){
   // Smoked, weighted cloth with an individually embroidered heraldic device.
   let av=Math.abs(u),motif=q.motif,bone=artMix(T,H,.42),ice=artMix(T,G,.68),mark=false,glint=false;
   if(!edge){
    if(v<5&&av>3){col=artMix(col,T,.45);if(v===2||v===4&&av%3===0)col=artMix(col,H,.45)}
    if(v>5&&border&&v%3!==0)col=artMix(col,T,.45);
    if(v>15&&hem)col=artMix(col,D,.30);
    switch(motif){
     case 'wolf':mark=(v>=7&&v<=12&&av===Math.max(1,5-Math.floor((v-7)/2)))||(v===13&&av<=2)||(v===8&&av===5);glint=v===10&&av===2;break;
     case 'crown':mark=(v===11&&av<=5)||(v>=6&&v<=10&&(av===5||u===0||v===8&&av===3))||(v===13&&av<=3);glint=v===10&&av===2;break;
     case 'arrow':mark=u===0&&v>=6&&v<=18||v>=6&&v<=10&&av===v-6||v>=15&&v<=18&&av===v-15;glint=u===0&&v===9;break;
     case 'wings':mark=v>=5&&v<=16&&av>=1&&av<=7&&((v+av)%4===0||av===1);glint=v===8&&av===2;break;
     case 'cross':mark=u===0&&v>=6&&v<=17||v===10&&av<=5||v===7&&av<=2;glint=v===10&&u===0;break;
     case 'shield':mark=v>=6&&v<=15&&(v===6&&av<=5||av===Math.max(0,5-Math.max(0,v-10)))||v===11&&av<=2;glint=v===9&&u===0;break;
     case 'fang':mark=v>=7&&v<=15&&av===Math.max(1,5-Math.floor((v-7)/2));glint=v===7&&av===5;break;
     case 'eye':mark=v>=8&&v<=14&&av===Math.max(0,6-Math.abs(v-11)*2);glint=v===11&&av<=1;break;
     case 'rune':mark=u===0&&v>=5&&v<=18||v>=7&&v<=11&&u===v-7||v>=11&&v<=15&&u===-(v-11);glint=v===11&&u===0;break;
     case 'moon':mark=v>=6&&v<=16&&Math.abs(Math.hypot(u+1,v-11)-4.8)<.85&&u<3;glint=v===11&&u===4;break;
     case 'sword':mark=u===0&&v>=6&&v<=19||v===14&&av<=4||v===18&&av<=1;glint=v===12&&u===0;break;
     case 'halo':mark=Math.abs(Math.hypot(u,v-10)-4.4)<.67||u===0&&v>=11&&v<=17;glint=v===10&&av<=1;break;
    }
    if(mark)col=artMix(col,bone,.68);if(glint)col=artMix(col,ice,.85);
    if(d.rarity===6&&v>=15&&av>=3&&Math.abs(Math.sin(u*.9+v*.7))<.25&&noise>.48)col=artMix(col,G,.30+.12*Math.sin(tick*1.57));
   }
  }
  if(d.guildSkin==='eldrCloak'){
   // Multi-layer feather mantle with a central gilded halo and sun embroidery.
   let av=Math.abs(uu),fan=av/(.80+vv*.032),shaft=(fan+20)%3.8,layer=(vv+Math.floor(fan*.65))%7;
   if(!edge){col=artMix(col,H,.27+(shaft>1.05&&shaft<2.6?.24:0));
    if(layer<1.0||shaft<.55)col=artMix(col,D,.39);
    if(v<5&&av>3)col=artMix(col,T,.72);
    if(av<4.5&&Math.abs(Math.hypot(uu,vv-9)-3.4)<.82)col=artMix(T,H,.49);
    if(av<1.2&&v>5&&v<17||v===9&&av<5)col=artMix(T,G,.46);
    if(v>14&&Math.abs(av-(v-10)*.34)<.8)col=artMix(col,T,.65);
   }else if(v<6||hem&&v>10)col=artMix(D,T,.60);
   if(!edge&&noise>.965&&v>7)col=artMix(col,G,.50+.12*Math.sin(tick*1.57+v));
  }
  if(flameOn&&v>3&&(edge||hem||border)&&noise>.12){
   col=artMix([112,21,24],[231,74,38],.30+.45*(.5+.5*Math.sin(v*.95+u*.7+tick*1.57)));
   if(noise>.72)col=artMix(col,[246,135,62],.50);
  }
  archerPixel(r.a,w,h,x,y,col,255);
 }
 // Small individually forged clasps, shoulder overlays and embroidery.
 // These sit on the existing cloth folds instead of glowing across the fabric.
 const ornaments={
  fur:[['clasp',-5,3],['clasp',5,3]],leaf:[['clasp',-4,2]],leather:[['buckle',-5,4],['buckle',5,4]],
  waves:[['stud',-6,4],['stud',6,4]],feather:[['plate',-7,3],['plate',7,3]],silk:[['clasp',0,3]],
  banner:[['buckle',-6,3],['buckle',6,3]],ragged:[['clasp',-7,3]],stars:[['medal',0,6]],
  flame:[['plate',-8,4],['plate',8,4],['medal',0,8]],royal:[['buckle',-7,3],['buckle',7,3],['medal',0,8]],
  lava:[['plate',-7,4],['plate',7,4]],ash:[['clasp',-7,3]],phoenix:[['plate',-9,4],['plate',9,4],['medal',0,7]],
  eclipse:[['buckle',-7,3],['buckle',7,3]],ivory:[['plate',-8,3],['plate',8,3],['medal',0,8]],
  living:[['plate',-7,4],['plate',7,4]],astral:[['buckle',-7,3],['buckle',7,3],['medal',0,7]]
 };
 let forward=(u,v)=>[Math.round(cx+(bank===1?u*.64-v*.23:u)*scale),Math.round(cy+v*scale)];
 for(let [type,u,v] of ornaments[q.kind]||[]){
  let [x,y]=forward(u,v),rad=type==='plate'?2:type==='medal'?2:type==='buckle'?1:0;
  for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){
   let xx=x+dx,yy=y+dy;if(xx<0||xx>=w||yy<0||yy>=h||!mask[yy*w+xx])continue;
   if(type==='medal'&&Math.abs(dx)+Math.abs(dy)>2||type==='plate'&&Math.abs(dx)+Math.abs(dy)>3)continue;
   let edge=rad&&Math.abs(dx)+Math.abs(dy)>=rad+1,col=edge?artMix(D,T,.41):artMix(D,T,.78);
   if(dx<=0&&dy<0)col=artMix(T,H,.44);if(dx===0&&dy===0)col=type==='medal'?artMix(M,G,.72):artMix(T,H,.25);
   if(type==='buckle'&&dx===0&&dy===0)col=D;
   archerPixel(r.a,w,h,xx,yy,col);
  }
 }
 if(d.tier>=2&&['lava','ash','phoenix','astral','stars','living','flame'].includes(q.kind)){
  let count=0;for(let y=0;y<h&&count<3;y++)for(let x=1;x<w-1&&count<3;x++){let [u,v]=local(x,y);if(!mask[y*w+x]||v<13||!artMaskEdge(mask,w,h,x,y)||skinHash(x,y,tick+71)<.975)continue;let xx=x+(u<0?-1:1);if(!mask[y*w+xx]&&!r.a[(y*w+xx)*4+3]){archerPixel(r.a,w,h,xx,y,artMix(M,G,.56),155);count++}}
 }
 if(flameOn){
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){if(!mask[y*w+x])continue;let [u,v]=local(x,y);if(v<6||!artMaskEdge(mask,w,h,x,y)||skinHash(x,y,tick+93)<.83)continue;let xx=x+(u<0?-1:1);if(!mask[y*w+xx]){archerPixel(r.a,w,h,xx,y-1,'#a52c28',205);if((x+y+tick)%3===0)archerPixel(r.a,w,h,xx,y-2,'#e96a36',180)}}
 }
 if(icon&&q.hood){let sx=cx,sy=cy-4*scale,at=([u,v])=>[sx+u*scale,sy+v*scale];rasterPoly(r,[[-6,5],[-5,1],[0,-3],[5,1],[6,5],[3,8],[-3,8]].map(at),D);rasterPoly(r,[[-5,5],[-4,1],[0,-2],[4,1],[5,5],[3,7],[-3,7]].map(at),M);rasterPoly(r,[[-3,4],[0,1],[3,4],[3,7],[-3,7]].map(at),colorRGB('#191923'));rasterPoint(r,sx-1,sy+1,artMix(M,H,.4))}
 return r
}
function eraseOriginalArcherBow(dst,pose){
 for(let [y1,y2,x1,x2] of ARCHER_ERASE[pose])for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){let i=(y*60+x)*4;dst[i]=dst[i+1]=dst[i+2]=dst[i+3]=0}
}
function restoreArcherHand(dst,src,pose){let [x1,y1,x2,y2]=ARCHER_HANDS[pose];for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){let i=(y*60+x)*4,r=src[i],g=src[i+1],b=src[i+2];if(src[i+3]>150&&r>95&&r>g*1.16&&g>b*1.09){for(let c=0;c<4;c++)dst[i+c]=src[i+c]}}}
function archerHood(dst,source,d,pose,tick){
 let q=archerDesign(d),s=archerMaterial(d);if(!q.hood)return;
 let [cx,top]=HOOD_ANCHORS[d.classId][pose],bank=Math.floor(pose/2),front=bank===0,side=bank===1,r={w:60,h:46,a:dst};
 let peak=q.kind==='ragged'||q.kind==='eclipse'?-3:q.kind==='royal'||q.kind==='ivory'?-1:-2,
 outer=[[-1,peak],[-5,0],[-7,4],[-7,8],[-6,12],[-5,13],[5,13],[7,10],[7,5],[4,1],[1,peak]],
 opening=front?[[-3,5],[2,4],[4,6],[4,10],[3,15],[-3,15],[-4,10],[-4,7]]:side?[[2,4],[7,4],[9,9],[7,15],[0,15],[1,10]]:null;
 if(d.classId!=='archer'){
  // Tailored hood cuts: pelt cowl, square guard coif, narrow assassin
  // hood, scholarly pointed cowl, armored broad hood and priestly veil.
  const cuts={berserker:[1.10,.92],templar:[1.04,.83],rogue:[.85,1.08],sorcerer:[.96,1.18],knight:[1.10,.96],cleric:[.95,.91]};
  let [sx,sy]=cuts[d.classId];outer=outer.map(([u,v])=>[u*sx, v<4?v*sy:v]);
  if(d.classId==='rogue'||d.classId==='sorcerer'){peak-=1;outer[0][1]=peak;outer[outer.length-1][1]=peak+1}
  if(d.classId==='templar'||d.classId==='knight'){outer[0][0]=-2;outer[outer.length-1][0]=2}
 }
 let outerAt=(x,y)=>inPoly(x-cx+.5,y-top+.5,outer),openAt=(x,y)=>opening&&inPoly(x-cx+.5,y-top+.5,opening),{D,M,H,T}=archerCapePalette(d);
 for(let y=top+peak-1;y<=top+14;y++)for(let x=cx-9;x<=cx+9;x++){
  if(x<0||x>=60||y<0||y>=46||!outerAt(x,y)||openAt(x,y))continue;
  if(y<top+2&&source[(y*60+x)*4+3]>180&&Math.abs(x-cx)>4&&weaponPixel(d.classId,pose,x,y,source[(y*60+x)*4],source[(y*60+x)*4+1],source[(y*60+x)*4+2]))continue;
  let u=x-cx,v=y-top,edge=!outerAt(x-1,y)||!outerAt(x+1,y)||!outerAt(x,y-1)||!outerAt(x,y+1),rim=openAt(x-1,y)||openAt(x+1,y)||openAt(x,y-1)||openAt(x,y+1),noise=skinHash(u,v,d.variant+11*d.tier);
  let shade=artClamp(.63-Math.abs(u+1)*.06-v*.018+.10*Math.cos(u*.95)+(noise-.5)*.15),col=edge?artMix(D,[13,15,18],.44):artMix(D,M,artClamp(shade+.13));
  if(!edge&&u<0&&v<8&&noise>.40)col=artMix(col,H,.31);
  if(rim)col=artMix(D,T,.42);
  if(bank===2&&u===1&&v>1&&v<11)col=artMix(col,D,.49);
  if(v>=10&&Math.abs(u)>2&&noise>.62)col=artMix(col,M,.2);
  if((q.kind==='royal'||q.kind==='ivory')&&v===2&&Math.abs(u)<4)col=artMix(col,T,.61);
  if(q.kind==='feather'&&v<3&&u<0&&noise>.4)col=artMix(col,H,.25);
  writeArt(dst,60,46,x,y,col);
 }
 // Subtle metal clips, seams or one folded cord distinguish the hoods.
 let at=([x,v])=>[cx+x,top+v],line=(a,b,c)=>rasterLine(r,at(a),at(b),c);
 if(q.kind==='royal'||q.kind==='ivory'){line([-3,2],[0,1],T);line([0,1],[3,2],T);rasterPoint(r,...at([0,2]),artMix(T,H,.46))}
 else if(q.kind==='ragged'||q.kind==='ash')line([-5,4],[-3,2],artMix(D,T,.5))
 else if(q.kind==='feather'||q.kind==='phoenix')line([-5,3],[-4,0],artMix(M,H,.38))
 else if(q.kind==='stars'||q.kind==='astral')rasterPoint(r,...at([-1,2]),artMix(T,H,.53))
 else if(q.kind==='living')line([-4,2],[-1,0],artMix(M,T,.53));
}
function applyArcherLayers(data,plain,n,row,weapon,cloak,raw,tick){
 let a=data.data,bank=Math.floor(row%30/10),attack=row%10===9,pose=bank*2+(attack?1:0),base=plain?.data,bodyOriginal=new Uint8ClampedArray(a);
 // Remove the original cloak pixels only; the corresponding uncloaked frame
 // reveals the real underlying body, quiver, legs and original equipment.
 if(cloak&&base){for(let y=17;y<=42;y++)for(let x=0;x<60;x++){let i=(y*60+x)*4;if(Math.abs(raw[i]-base[i])+Math.abs(raw[i+1]-base[i+1])+Math.abs(raw[i+2]-base[i+2])>24||raw[i+3]!==base[i+3])for(let k=0;k<4;k++)a[i+k]=base[i+k]}}
 if(weapon)eraseOriginalArcherBow(a,pose);
 let body=new Uint8ClampedArray(a);
 if(cloak){let [hx,hy]=HOOD_ANCHORS.archer[pose],cx=bank===1?hx-4:hx,cy=Math.max(18,hy+8);
  // Rear fabric is on top of the torso; other views put the textile behind
  // the body with a small visible shoulder fastening. Legs/boots stay in front.
  let r=capeRaster(60,46,cloak,cx,cy,bank,tick,1);if(bank===2){overlayRaster(a,r);for(let y=0;y<46;y++)for(let x=0;x<60;x++){let i=(y*60+x)*4;if(!body[i+3])continue;if(y<cy+1||y>=42||Math.abs(x-cx)>11&&y<31)for(let k=0;k<4;k++)a[i+k]=body[i+k]}}
  else{let behind=new Uint8ClampedArray(r.a);overlayRaster(behind,{a:body,w:60,h:46});a.set(behind);let art=archerMaterial(cloak);if(bank===0){for(let x of [cx-5,cx+5]){archerPixel(a,60,46,x,cy+1,art.trim);archerPixel(a,60,46,x,cy+2,art.light)}}else archerPixel(a,60,46,cx+6,cy+1,art.trim)}
  archerHood(a,bodyOriginal,cloak,pose,tick);
 }
 if(weapon){let [gx,gy,sign]=ARCHER_GRIPS[pose],r=bowRaster(60,46,weapon,gx,gy,sign,attack,tick);overlayRaster(a,r);restoreArcherHand(a,bodyOriginal,pose)}
}
function drawArcherIcon(c,d){
 let cv=imageCanvas(44,48),k=cv.getContext('2d'),data=k.createImageData(44,48),r=d.slot==='Weapon skin'?bowRaster(44,48,d,28,24,1,false,1):capeRaster(44,48,d,22,11,2,1,1,true);data.data.set(r.a);k.putImageData(data,0,0);let x0=44,y0=48,x1=-1,y1=-1;for(let y=0;y<48;y++)for(let x=0;x<44;x++)if(r.a[(y*44+x)*4+3]>90){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)};c.clearRect(0,0,32,32);c.imageSmoothingEnabled=false;if(x1>=x0&&y1>=y0){let w=x1-x0+1,h=y1-y0+1,scale=Math.min(27/w,28/h),ww=Math.round(w*scale),hh=Math.round(h*scale);c.drawImage(cv,x0,y0,w,h,Math.floor((32-ww)/2),Math.floor((30-hh)/2),ww,hh)}rect(c,27,27,4,4,RARITIES[d.rarity][1]);rect(c,28,28,2,2,'#f5e9cf')
}
