"use strict";
// Stable IDs are appended after all older furnishings and waterfront entries.
// These are independent finds: they never enter the old furniture/loot pools.
const CELLAR_W=108,CELLAR_H=84,CELLAR_BOUNDS={W:CELLAR_W,H:CELLAR_H};
const CONSTRUCTION_GROUPS=[
 {key:'paving',name:'Carved hexagonal paving block',short:'Hexagonal paving',count:300,variants:6,r:0,w:32,d:32,ground:true,x:150,y:284,cols:25,dx:34,dy:35,bundle:[3,5]},
 {key:'sack',name:'Grain sack',short:'Grain sacks',count:30,variants:6,r:0,w:24,d:18,x:1250,y:284,cols:6,dx:48,dy:48,bundle:[1,2]},
 {key:'barrel',name:'Oak ale barrel',short:'Closed barrels',count:40,variants:5,r:0,w:30,d:23,x:1728,y:284,cols:8,dx:48,dy:48,bundle:[1,2]},
 {key:'crate',name:'Timber box',short:'Wooden boxes',count:30,variants:6,r:0,w:33,d:25,x:2350,y:284,cols:6,dx:48,dy:48,bundle:[1,2]},
 {key:'openBarrel',name:'Open oak barrel',short:'Open barrels',count:30,variants:5,r:0,w:30,d:23,x:2816,y:284,cols:6,dx:48,dy:48,bundle:[1,2]},
 {key:'roofFront',name:'Tavern roof edge — front',short:'Roof edges · front',count:70,variants:5,r:0,w:66,d:42,x:152,y:910,cols:14,dx:72,dy:70,bundle:[3,5],roof:'front'},
 {key:'roofAngleL',name:'Tavern roof edge — left corner',short:'Roof edges · left corner',count:70,variants:5,r:0,w:66,d:42,x:1272,y:910,cols:14,dx:72,dy:70,bundle:[3,5],roof:'angleL'},
 {key:'roofAngleR',name:'Tavern roof edge — right corner',short:'Roof edges · right corner',count:70,variants:5,r:0,w:66,d:42,x:2392,y:910,cols:14,dx:72,dy:70,bundle:[3,5],roof:'angleR'},
 {key:'roofLeft',name:'Tavern roof edge — left side',short:'Roof edges · left side',count:70,variants:5,r:0,w:54,d:48,x:152,y:1520,cols:14,dx:72,dy:70,bundle:[3,5],roof:'left'},
 {key:'roofRight',name:'Tavern roof edge — right side',short:'Roof edges · right side',count:70,variants:5,r:0,w:54,d:48,x:1272,y:1520,cols:14,dx:72,dy:70,bundle:[3,5],roof:'right'},
 {key:'castle',name:'Castle stonework',short:'Castle blocks',count:100,variants:10,r:0,w:44,d:34,x:156,y:2160,cols:20,dx:52,dy:57,bundle:[2,4]},
 {key:'cherry',name:'Blossoming cherry tree',short:'Cherry trees',count:10,variants:5,r:1,w:55,d:36,x:1450,y:2180,cols:5,dx:105,dy:126,bundle:[1,1]},
 {key:'swords',name:'Pile of weathered swords',short:'Rusty sword piles',count:10,variants:5,r:1,w:48,d:35,x:2230,y:2180,cols:5,dx:80,dy:85,bundle:[1,1]},
 {key:'skull',name:'Ancient dragon skull',short:'Dragon skulls',count:2,variants:2,r:2,w:66,d:45,x:2890,y:2180,cols:2,dx:120,dy:100,bundle:[1,1]},
];
const CONSTRUCTION_START=DECORS.length,CONSTRUCTION_BY_ID=new Map(),CONSTRUCTION_BY_KEY=new Map(CONSTRUCTION_GROUPS.map(g=>[g.key,g]));
const CASTLE_NAMES=['Ashlar wall block','Beveled foundation','Rune-carved battlement','Weathered corner stone','Stone pillar base','Arch springer','Crenellated cap','Mossy rubble block','Carved window lintel','Buttress stone'];
for(let g of CONSTRUCTION_GROUPS){g.items=[];for(let i=0;i<g.count;i++){let v=i%g.variants,d=archAdd({name:g.key==='castle'?CASTLE_NAMES[v]:g.name,type:'constructionPiece',wing:'cellar',archKind:'construction',construction:g.key,variant:v,copy:i,rarity:g.r});g.items.push(d);CONSTRUCTION_BY_ID.set(d.id,d)}}
const CONSTRUCTION_TOTAL=CONSTRUCTION_BY_ID.size;
function constructionProp(d){let g=CONSTRUCTION_BY_KEY.get(d.construction),i=d.copy;return {id:'f'+d.id,decor:d.id,type:'constructionPiece',name:d.name,construction:d.construction,variant:d.variant,archKind:'construction',cellarDefault:true,homeDecor:true,archPlaced:true,ground:!!g.ground,w:g.w,h:g.d,archFootW:g.w,archFootD:g.d,fw:0,fd:0,x:g.x+(i%g.cols)*g.dx,y:g.y+Math.floor(i/g.cols)*g.dy}}
function appendCellarSupplies(s){for(let id of new Set(save.home.decor)){let d=CONSTRUCTION_BY_ID.get(id);if(d)s.props.push(constructionProp(d))}}
function validConstructionSave(s){
 for(let p of Object.values(s.chars)){if(p.inCellar!=null&&typeof p.inCellar!=='boolean')return false;for(let r of [p.run,p.frontier?.run])if(r)for(let q of r.props||[])if(q.constructionItems!=null){let a=q.constructionItems;if(q.type!=='decor'||!Array.isArray(a)||a.length<1||a.length>5||a[0]!==q.decor||new Set(a).size!==a.length||a.some(id=>!CONSTRUCTION_BY_ID.has(id)))return false}}
 return true
}
function addConstructionFinds(s,packed){
 if(packed||s.home||s.secretKind||!s.rooms?.length)return;
 let own=new Set(save.home.decor),groups=CONSTRUCTION_GROUPS.map(g=>({g,remaining:g.items.filter(d=>!own.has(d.id))})).filter(a=>a.remaining.length);
 if(!groups.length)return;
 let rand=rng(s.seed^0x63F2A197),spots=[],seen=dungeonReachable(s);
 for(let k of seen){let x=k%s.W,y=Math.floor(k/s.W),p={x:x*32+16,y:y*32+16};if(dist(p,s.start)<120||!s.rooms.some((r,i)=>i>0&&r!==s.rooms[s.rooms.length-1]&&x>r.x&&x<r.x+r.w-1&&y>r.y&&y<r.y+r.h-1))continue;if(s.props.some(q=>dist(q,p)<35)||s.enemies.some(e=>!e.dead&&dist(e,p)<29)||s.architecture.some(q=>dist(q,p)<26))continue;spots.push(p)}
 let count=1+(rand()<.72?1:0)+(rand()<.38?1:0);
 for(let i=0;i<count&&spots.length&&groups.some(o=>o.remaining.length);i++){
  let available=groups.filter(o=>o.remaining.length),weight=o=>Math.max(o.g.key==='skull'?5:1,o.remaining.length/(o.g.bundle[1]||1)),sum=available.reduce((n,o)=>n+weight(o),0),r=rand()*sum,a=available.find(o=>(r-=weight(o))<=0)||available[available.length-1],ids=[],n=Math.min(a.remaining.length,a.g.bundle[0]+Math.floor(rand()*(a.g.bundle[1]-a.g.bundle[0]+1)));
  for(let j=0;j<n;j++)ids.push(a.remaining.splice(Math.floor(rand()*a.remaining.length),1)[0].id);
  let spot=spots.splice(Math.floor(rand()*spots.length),1)[0];spots=spots.filter(q=>dist(q,spot)>45);
  s.props.push({...spot,id:'construction-'+i,type:'decor',decor:ids[0],constructionItems:ids,used:false});
 }
}
function takeConstructionFind(p){if(!CONSTRUCTION_BY_ID.has(p.decor))return false;let owned=new Set(save.home.decor),ids=(p.constructionItems||[p.decor]).filter(id=>CONSTRUCTION_BY_ID.has(id)&&!owned.has(id));p.used=true;if(ids.length){save.home.decor.push(...ids);let name=CONSTRUCTION_BY_ID.get(ids[0]).name;notify('Cellar supplies · '+name+' ×'+ids.length,2.6);log(name+' ×'+ids.length+' sent to the cellar','#c3b58e')}else log('These supplies are already collected');return true}
function constructionSummary(){let owned=new Set(save.home.decor),total=CONSTRUCTION_GROUPS.reduce((n,g)=>n+g.items.filter(d=>owned.has(d.id)).length,0);return '<div class="item"><div><strong>Builder’s Cellar · '+total+' / '+CONSTRUCTION_TOTAL+'</strong><small>Walk down the stone stairs in the Rune-water Gallery, southeast of the arrival hall. New pieces are stored below. Carry them upstairs in architecture mode.</small></div></div><details><summary>Building supplies collected</summary>'+CONSTRUCTION_GROUPS.map(g=>'<div class="item"><span>'+esc(g.short)+'</span><strong>'+g.items.filter(d=>owned.has(d.id)).length+' / '+g.count+'</strong></div>').join('')+'</details>'}
// The entrance sits in the north-centre of the Rune-water Gallery, as marked.
function addCellarEntry(s){let r=s.rooms.find(r=>r.source==='Rune-water Gallery')||s.rooms.find(r=>r.name==='Rune-water Gallery');if(!r)return s;let x=r.cx,y=r.cy-54,found=null;
 for(let j=0;j<7&&!found;j++)for(let i of [0,-1,1,-2,2,-3,3]){let a=x+i*12,b=y+j*12;if(rhInside(r,a,b)&&homesteadTerrainPass(s,a,b,18)&&homesteadTerrainPass(s,a,b+42,9)&&!s.props.some(p=>!p.used&&p.fw>0&&p.fd>0&&Math.hypot(p.x-a,p.y-b)<38)){found={x:a,y:b};break}}
 if(!found)found={x:r.cx,y:r.cy};s.cellarEntry={...found,id:'builder-cellar-down',type:'cellarStairs',down:true,archFixed:true};s.props.push(s.cellarEntry);return s
}
function buildBuilderCellar(surface){
 if(surface.cellarScene)return surface.cellarScene;
 let W=CELLAR_W,H=CELLAR_H,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),seen=new Set(),props=surface.cellarStored||[];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let edge=x===1||x===W-2||y===1||y===H-2;map[y*W+x]=edge?2:1;floorStyle[y*W+x]=1;seen.add(y*W+x)}
 let stairs={id:'builder-cellar-up',type:'cellarStairs',x:W*16,y:104,down:false,archFixed:true},start={x:stairs.x,y:stairs.y+56};props.push(stairs);
 for(let [i,g] of CONSTRUCTION_GROUPS.entries())props.push({id:'cellar-label-'+i,type:'cellarLabel',name:g.short,x:g.x+(g.cols-1)*g.dx/2,y:g.y-65,archFixed:true});
 for(let y of [170,705,1300,1920,2550])for(let x of [104,1140,2260,3330])props.push({id:'cellar-pier-'+x+'-'+y,type:'cellarPier',x,y,fw:0,fd:0,archFixed:true,size:24});
 let c={W,H,map,floorStyle,seen,home:true,cellar:true,layoutVersion:HEARTH_LAYOUT,start,props,enemies:[],loot:[],rooms:[{x:2,y:2,w:W-4,h:H-4,name:'Builder’s Cellar'}],architecture:[],biome:0,seed:53172,stairs,surface,bossDead:true};surface.cellarScene=c;return c;
}
let cellarTransitLock=false;
function cellarTransition(mag=1){if(!player||current!=='home'||paused||rowBoatActive()||scene.arena)return false;let origin=scene,stairs=origin.cellar?origin.stairs:origin.cellarEntry;if(!stairs)return false;let d=dist(stairs,player);if(cellarTransitLock){if((mag<.08&&d>22)||d>90)cellarTransitLock=false;return false}if(mag<.08||d>17)return false;cellarTransitLock=true;let down=!origin.cellar;
 if(architectActive()&&architectMode.held&&(archService(architectMode.held)||architectPerson(architectMode.held))){archRestoreHeld();notify('Services stay in the Hearth');}
 let target=down?buildBuilderCellar(origin):origin.surface;
 scene=target;
 let at=down?target.start:{x:target.cellarEntry.x,y:target.cellarEntry.y+42};player.x=at.x;player.y=at.y;if(pet){pet.x=player.x-18;pet.y=player.y+12}phase=0;near=null;particles=[];floating=[];
 if(architectMode){architectMode.scene=target;architectMode.cachedCandidate=null;architectMode.index=0;syncArchitectUI()}
 persist();updateUI();return true
}
// Original finely shaded, high-resolution pixel-painting. Each master is
// cached once; repeated building pieces cost a single image draw.
const CONSTRUCTION_ART=new Map();
function csPath(c,a){c.beginPath();c.moveTo(a[0][0],a[0][1]);for(let i=1;i<a.length;i++)c.lineTo(a[i][0],a[i][1]);c.closePath()}
function csPoly(c,a,col,stroke=null){csPath(c,a);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.65;c.stroke()}}
function csGrad(c,x,y,x2,y2,colors){let g=c.createLinearGradient(x,y,x2,y2);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function csEllipse(c,x,y,rx,ry,col,stroke){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.65;c.stroke()}}
function csLine(c,pts,col,w=.8){c.beginPath();c.moveTo(...pts[0]);for(let p of pts.slice(1))c.lineTo(...p);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function csPatina(c,a,rand,n,col1='#f2d8a3',col2='#302a24'){c.save();csPath(c,a);c.clip();let l=Math.min(...a.map(q=>q[0])),t=Math.min(...a.map(q=>q[1])),r=Math.max(...a.map(q=>q[0])),b=Math.max(...a.map(q=>q[1]));for(let i=0;i<n;i++){let x=l+rand()*(r-l),y=t+rand()*(b-t);c.globalAlpha=.11+rand()*.19;c.fillStyle=rand()<.46?col1:col2;c.fillRect(x,y,.35+rand()*1.9,.45+rand()*.85)}c.restore()}
function csStone(c,a,rand,base=0){let y=Math.min(...a.map(p=>p[1])),b=Math.max(...a.map(p=>p[1])),palette=[['#a6a38f','#817f70','#5a625e'],['#b2a799','#817c73','#5c5a54'],['#9aa3a0','#747e7c','#555d5a'],['#989383','#716b60','#514e45']][base%4];csPoly(c,a,csGrad(c,0,y,0,b,palette),'#3e4240');csPatina(c,a,rand,80,'#e3dccc','#353e3b');csLine(c,[a[0],a[1]],'#cec8b294',1);csLine(c,[a[a.length-2],a[a.length-1]],'#494a42',1)}
function csBarrel(c,rand,v,open){let a=[[-11,-29],[-15,-20],[-14,-6],[-9,1],[9,1],[14,-6],[15,-19],[11,-29]];csEllipse(c,2,1,17,6,'#171b1870');csPoly(c,a,csGrad(c,-15,0,15,0,['#453223','#a17344','#c49a63','#805333','#392a21']),'#2d241e');c.save();csPath(c,a);c.clip();for(let x=-13;x<=14;x+=4){csLine(c,[[x*.8,-29],[x,-15],[x*.87,1]],'#4a3226',.65);csLine(c,[[x*.8+1,-29],[x+1,-15],[x*.87+1,1]],'#ccaa74',.6);for(let j=0;j<5;j++){let y=-24+rand()*22;csLine(c,[[x+rand()*2,y],[x+rand()*2,y+2+rand()*5]],'#63432c',.45)}}c.restore();for(let y of [-23,-7]){csEllipse(c,0,y,14.8,3.5,'#3b403c','#211f1b');csPoly(c,[[-14,y-1],[-13,y+3],[0,y+5],[13,y+3],[14,y-1],[0,y+1]],csGrad(c,0,y-1,0,y+5,['#a4a49a','#6a6c65','#353e3d']));for(let x of [-8,5])csEllipse(c,x,y+2,1,1,'#bdb8a0')};csEllipse(c,0,-29,11.6,5,'#4a3425','#30251f');
 if(open){csEllipse(c,0,-29,9.5,3.8,'#211e1b');csEllipse(c,0,-28,8,2.4,v%2?'#3e3528':'#4e3d29');csLine(c,[[-10,-29],[-7,-32],[2,-33],[9,-30]],'#d1aa72',1.1);if(v%3===1)for(let i=0;i<6;i++)csEllipse(c,-7+rand()*14,-30+rand()*4,.8,.5,'#ab9869')}
 else{csEllipse(c,0,-29,10,4.1,csGrad(c,0,-33,0,-25,['#d1ad78','#977048','#5b3e2a']));for(let y=-32;y<-25;y+=2)csLine(c,[[-Math.sqrt(Math.max(0,1-((y+29)/4)**2))*10,y],[Math.sqrt(Math.max(0,1-((y+29)/4)**2))*10,y]],'#60432b',.5);csEllipse(c,3,-29,1.4,.8,'#513a27')}}
function csCrate(c,rand,v){csEllipse(c,2,0,21,7,'#14171370');let front=[[-16,-22],[16,-22],[16,0],[-16,0]],side=[[16,-22],[23,-29],[23,-7],[16,0]],top=[[-16,-22],[-9,-29],[23,-29],[16,-22]];csPoly(c,front,csGrad(c,-16,-22,16,0,['#b38b5a','#89613e','#4d3627']),'#34271f');csPoly(c,side,'#5a4230','#34271f');csPoly(c,top,'#b69a6a','#523e2c');for(let y=-17;y<0;y+=5){csLine(c,[[-16,y],[16,y]],'#493222',.7);csLine(c,[[-15,y+1],[15,y+1]],'#c09864',.7)}for(let x=-13;x<17;x+=8)csLine(c,[[x,-22],[x+7,-29]],'#6c5036');for(let x of [-16,12])csPoly(c,[[x,-22],[x+4,-22],[x+4,0],[x,0]],'#765235','#c29b69');csPoly(c,[[-15,-21],[-11,-21],[15,-2],[11,-2]],'#795636','#c3a171');csPatina(c,front,rand,120);for(let x of [-14,14])for(let y of [-20,-2])csEllipse(c,x,y,.7,.7,'#c0b5a0');if(v%2===0){csLine(c,[[-5,-12],[0,-16],[5,-12],[0,-8],[-5,-12]],'#432e23',.8)}}
function csSack(c,rand,v){csEllipse(c,2,0,17,5,'#1b1b176b');let a=[[-7,-25],[-12,-20],[-15,-9],[-10,1],[6,2],[13,-4],[14,-14],[7,-23],[4,-26]];csPoly(c,a,csGrad(c,-12,-22,12,1,['#d9c49a','#b39b70','#766246','#4f4331']),'#4d4231');csPatina(c,a,rand,140,'#f1d9ac','#6b573e');for(let [x,y] of [[-8,-20],[-10,-15],[-9,-7],[5,-18],[8,-7],[1,-1]])csLine(c,[[x,y],[x+2,y+4],[x+1,y+6]],'#69563d78',.7);csLine(c,[[-11,-2],[-7,-1],[0,0],[7,-1]],'#ead1a2',.65);let knot=[[-6,-24],[-7,-32],[-2,-29],[4,-32],[6,-24]];csPoly(c,knot,'#aa946b','#594b36');csLine(c,[[-7,-25],[-2,-24],[6,-26],[9,-21]],'#68523b',1.4);csLine(c,[[1,-25],[-3,-19]],'#d8c39a');if(v%2)csLine(c,[[-4,-13],[4,-12],[6,-8],[-2,-7],[-4,-13]],'#735c43',.65)}
function csRoof(c,g,rand,v){
 // Five separate silhouettes, all sharing the same aged overlapping shingles.
 let face=g.roof,mirror=face==='angleR'||face==='right';c.save();if(mirror)c.scale(-1,1);
 let A,B,C,D;if(face==='front'){A=[-33,-40];B=[33,-40];C=[33,-6];D=[-33,-6]}else if(face==='angleL'||face==='angleR'){A=[-26,-47];B=[29,-38];C=[34,-6];D=[-32,-15]}else{A=[-12,-52];B=[17,-35];C=[15,0];D=[-28,-17]}
 csPoly(c,[A,B,C,D],csGrad(c,0,A[1],0,C[1],['#624635','#9a6c43','#543c2e']),'#322a24');let lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],at=(u,t)=>lerp(lerp(A,B,u),lerp(D,C,u),t);
 let rows=5,cols=face==='front'||face.startsWith('angle')?7:4;
 for(let r=0;r<rows;r++){for(let j=-1;j<cols;j++){let u0=Math.max(0,(j+(r%2)*.5)/cols),u1=Math.min(1,(j+1+(r%2)*.5)/cols);if(u1<=u0)continue;let t0=r/rows,t1=(r+1)/rows,bl=at(u0,t1),br=at(u1,t1),tl=at(u0,t0),tr=at(u1,t0),col=['#906342','#755036','#ae7c4c','#805c3d','#62462f','#9d7049'][(j+r+v+12)%6];csPoly(c,[tl,tr,br,[br[0]-.4,br[1]+.6],bl],csGrad(c,tl[0],tl[1],bl[0],bl[1],[tone(col,17),col,tone(col,-26)]),'#382a22');for(let k=1;k<4;k++)csLine(c,[at(u0+(u1-u0)*k*.23,t0+.018),at(u0+(u1-u0)*k*.23,t1-.012)],'#c39b6955',.42);csLine(c,[bl,br],'#2f261f',1.05)}}
 csPatina(c,[A,B,C,D],rand,240,'#dec095','#2b2821');
 let board=[D,C,[C[0],C[1]+7],[D[0],D[1]+7]];csPoly(c,board,csGrad(c,0,D[1],0,D[1]+8,['#d5a674','#795335','#3f2d24']),'#372821');csLine(c,[D,C],'#deb485',1.2);for(let i=0;i<12;i++){let p=lerp(D,C,(i+.5)/12),q=lerp(D,C,(i+1)/12);csLine(c,[[p[0]-2,p[1]+3],[p[0],p[1]+1.5],[q[0]-1,q[1]+4]],'#c79863',.7);if(i%4===0)csEllipse(c,p[0],p[1]+5,.75,.75,'#b0a08b')}csLine(c,[A,B],'#c69b70',1.35);c.restore()
}
function csTree(c,rand,v){csEllipse(c,3,0,28,12,'#26332166');let trunk=[[-5,0],[-10,-12],[-4,-31],[-7,-44],[-1,-62],[4,-61],[3,-43],[8,-31],[5,-16],[10,-2],[4,2]];csPoly(c,trunk,csGrad(c,-8,-20,9,-25,['#6e4437','#a57956','#4b372d']),'#49362e');for(let i=0;i<7;i++){let x=-18+rand()*36,y=-54-rand()*12;csLine(c,[[0,-21],[x*.45,-36],[x,y]],'#51382e',2.6);csLine(c,[[0,-22],[x*.45,-36],[x,y]],'#ad805e',.8)}let lobes=[[-21,-55,15,12],[17,-60,19,15],[-9,-72,18,14],[6,-75,20,14],[25,-48,14,12],[-25,-44,14,11],[0,-48,20,17]];for(let i=0;i<lobes.length;i++){let [x,y,rx,ry]=lobes[i];csEllipse(c,x,y,rx,ry,csGrad(c,x-rx,y-ry,x+rx,y+ry,['#b16f82','#d39aa5','#a46578','#644e57']),'#644453')}
 for(let i=0;i<740;i++){let [x,y,rx,ry]=lobes[Math.floor(rand()*lobes.length)],a=rand()*Math.PI*2,r=Math.sqrt(rand()),xx=x+Math.cos(a)*rx*r,yy=y+Math.sin(a)*ry*r,light=yy<y,colors=light?['#e8babe','#c88e9e','#f2d3ce','#d3a2ad','#9d6479']:['#ad748b','#834e68','#c78d9e','#e0a3b0','#624b59'];csEllipse(c,xx,yy,.6+rand()*1.75,.5+rand()*1.3,colors[Math.floor(rand()*colors.length)]);if(i%9===0)csEllipse(c,xx-.5,yy-.7,.55,.4,'#f5d6cb')}
 for(let i=0;i<20;i++)csEllipse(c,-27+rand()*54,-2+rand()*4,.7,.35,'#cb8e9b')
}
function csSwords(c,rand,v){csEllipse(c,1,-2,26,10,'#24201c85');for(let i=0;i<6;i++){c.save();c.translate(-13+rand()*26,-8+rand()*10);c.rotate((i-2)*.51+rand()*.4);let length=22+rand()*10;csPoly(c,[[-2,6],[-2,-length+5],[0,-length],[3,-length+5],[3,6]],csGrad(c,-2,0,3,0,['#777d78','#c1bc9d','#8a7361','#53483c']),'#3c3330');for(let j=0;j<12;j++)csEllipse(c,-1.2+rand()*3,-length+6+rand()*(length-2),.5+rand(),.7+rand(),'#a15836aa');csLine(c,[[-6,5],[6,5]],'#837047',2.2);csLine(c,[[0,7],[0,14]],'#5a4130',3);for(let k=7;k<14;k+=2)csLine(c,[[-1,k],[1,k+1]],'#b09363',.55);csEllipse(c,0,14.5,2,1.7,'#917b54','#42372c');c.restore()}}
function csSkull(c,rand,v){csEllipse(c,0,-1,34,11,'#201e1b80');let bone=csGrad(c,-25,-49,25,-1,['#e1d3b1','#b7a989','#8a7d64','#4e493e']),jaw=[[-26,-27],[-33,-12],[-18,-3],[20,-3],[32,-13],[24,-28],[12,-18],[-12,-18]];csPoly(c,jaw,bone,'#524a39');
 for(let i of [-1,1]){c.save();c.scale(i,1);csPoly(c,[[10,-44],[20,-55],[26,-68],[27,-56],[24,-45],[32,-36],[22,-29]],csGrad(c,10,-42,28,-67,['#a8987a','#d8c6a1','#5b5344']),'#5d5342');csLine(c,[[16,-45],[22,-53],[26,-64]],'#e1ccaa',1);c.restore()}
 let a=[[-15,-51],[-24,-45],[-26,-34],[-17,-23],[-14,-10],[-6,1],[6,1],[14,-10],[17,-23],[26,-34],[24,-45],[15,-51]];csPoly(c,a,bone,'#514a38');csPatina(c,a,rand,180,'#e9dfca','#6a5e4b');for(let i of [-1,1]){c.save();c.scale(i,1);csPoly(c,[[4,-37],[17,-43],[21,-35],[13,-29],[6,-31]],'#302d27','#7e715a');csLine(c,[[4,-37],[17,-43],[21,-35]],'#d2c3a6',1.5);csPoly(c,[[3,-19],[9,-15],[4,-9]],'#544b3d');for(let k=0;k<5;k++){let x=6+k*3.3,y=-4-Math.abs(k-2)*1.3;csPoly(c,[[x,y],[x+3,y-1],[x+1.4,y+4]],'#d7caaa','#867a63')}c.restore()}
 csLine(c,[[0,-48],[-2,-39],[1,-28],[-1,-16]],'#f0dfba',1.2);csPoly(c,[[-3,-11],[0,-15],[3,-11],[1,-6],[-1,-6]],'#3e382f');csLine(c,[[-22,-45],[-16,-48],[-9,-46]],'#dfd1b3',1)
}
function csCastle(c,rand,v){csEllipse(c,3,1,23,7,'#21231e70');let shape=v===4?[[-17,-23],[17,-23],[14,0],[-14,0]]:v===5?[[-20,-16],[-9,-35],[15,-35],[20,0],[-20,0]]:v===6||v===2?[[-21,-27],[-13,-27],[-13,-20],[-5,-20],[-5,-27],[4,-27],[4,-20],[12,-20],[12,-27],[21,-27],[21,0],[-21,0]]:v===7?[[-21,-18],[-12,-27],[5,-24],[19,-30],[23,-12],[15,0],[-17,0]]:v===9?[[-20,-8],[-6,-33],[15,-33],[21,0],[-20,0]]:[[-21,-25],[21,-25],[21,0],[-21,0]];
 let top=[shape[0],shape[1],[shape[1][0]+5,shape[1][1]-5],[shape[0][0]+5,shape[0][1]-5]];csStone(c,shape,rand,v);if([0,1,3,4,8].includes(v))csStone(c,top,rand,(v+1)%4);if([0,1,3,8].includes(v)){for(let y=-18;y<0;y+=9)csLine(c,[[-20,y],[20,y]],'#4d5049',1);for(let x of [-8,10])csLine(c,[[x,-25],[x,-18]],'#454b46');csLine(c,[[1,-18],[1,-9]],'#454b46');csLine(c,[[-10,-9],[-10,0]],'#454b46')}
 if([2,4,8].includes(v)){csPoly(c,[[-8,-18],[8,-18],[8,-5],[-8,-5]],'#595b52','#b4afa0');csLine(c,[[0,-16],[0,-7],[-4,-10],[4,-14],[-4,-14]],'#c8b48a',.9)}if(v===7||v===3)for(let i=0;i<35;i++)csEllipse(c,-20+rand()*40,-2-rand()*7,.5+rand()*1.7,.6,['#606746','#7d8055','#9b9c6c'][i%3])
}
function constructionMaster(d){let g=CONSTRUCTION_BY_KEY.get(d.construction),key=g.key+':'+d.variant,existing=CONSTRUCTION_ART.get(key);if(existing)return existing;
 let can=document.createElement('canvas');can.width=160;can.height=192;let c=can.getContext('2d');c.scale(2,2);c.translate(40,85);const rand=rng(172224+CONSTRUCTION_GROUPS.indexOf(g)*512+d.variant*137);
 if(g.key==='paving'){let a=[[-16,0],[-8,-16],[8,-16],[16,0],[8,16],[-8,16]],b=a.map(([x,y])=>[x*.88,y*.88]);csPoly(c,a,'#48493f','#252d29');csStone(c,b,rand,d.variant);csLine(c,[[-7,-14],[7,-14],[14,0]],'#cec5aa',.9);csLine(c,[[14,1],[7,14],[-7,14]],'#565a4e',1.1);let m=[[-5,0],[0,-7],[5,0],[0,7],[-5,0]];if(d.variant%3===0){csLine(c,m,'#595a4f',.8);csLine(c,[[0,-7],[0,7]],'#a6a38c',.65)}else if(d.variant%3===1){csLine(c,[[-8,-4],[-1,-1],[2,-4],[9,1]],'#5c6055',.65)}}
 else if(g.key==='sack')csSack(c,rand,d.variant);else if(g.key==='barrel'||g.key==='openBarrel')csBarrel(c,rand,d.variant,g.key==='openBarrel');else if(g.key==='crate')csCrate(c,rand,d.variant);else if(g.roof)csRoof(c,g,rand,d.variant);else if(g.key==='cherry')csTree(c,rand,d.variant);else if(g.key==='swords')csSwords(c,rand,d.variant);else if(g.key==='skull')csSkull(c,rand,d.variant);else csCastle(c,rand,d.variant);
 CONSTRUCTION_ART.set(key,can);return can
}
function drawConstruction(c,p,d=CONSTRUCTION_BY_ID.get(p.decor)){if(!d)return;let g=CONSTRUCTION_BY_KEY.get(d.construction),can=constructionMaster(d);c.save();c.translate(Math.round(p.x),Math.round(p.y));if(p.archTurn){if(g.ground)c.rotate(p.archTurn*Math.PI/2);else if(p.archTurn===2)c.scale(-1,1);else c.scale(p.archTurn===3?-0.82:0.82,1)}c.drawImage(can,-40,-85,80,96);c.restore()}
function drawCellarStair(c,p){let x=p.x,y=p.y;c.save();c.translate(x,y);csPoly(c,[[-27,-22],[27,-22],[27,20],[-27,20]],'#343c3a','#161d20');csPoly(c,[[-23,-19],[23,-19],[23,17],[-23,17]],'#262b29','#c0b79c');for(let i=0;i<7;i++){let yy=-16+i*4.4,k=p.down?i:6-i;rect(c,-19,yy,38,4.5,tone('#79796d',k*8-25));rect(c,-19,yy,38,1,tone('#bfb69c',k*4-10));rect(c,-19,yy+3.5,38,1,'#363c38')}for(let side of [-1,1]){rect(c,side===-1?-27:22,-22,5,42,'#74776b');rect(c,side===-1?-27:22,-22,2,41,'#c1baa4')}csLine(c,[[-25,-21],[25,-21]],'#c8bca1',1.2);c.font='bold 9px Georgia';c.fillStyle='#e9c98e';c.textAlign='center';c.fillText(p.down?'Builder’s Cellar ↓':'Hearth ↑',0,-29);c.restore()}
function drawCellarTerrain(c,s,x0,y0,x1,y1){
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let v=s.map[y*s.W+x];if(!v)continue;let va=Math.floor(hash(x,y,s.seed)*9),e=edgeMask(s,x,y,v),[wm,zm]=neighborMasks(s,x,y);c.drawImage(innTile(v,va,e,wm,zm,true),x*32,y*32);if(v===1&&((x+y*3)%5===0)){rect(c,x*32+5,y*32+10,5,1,'#d8c29615');rect(c,x*32+16,y*32+22,3,1,'#24282130')}}
 // Long stone-lined bays with subtly different inset flooring and golden aisle strips.
 for(let g of CONSTRUCTION_GROUPS){let l=g.x-26,t=g.y-48,r=g.x+(g.cols-1)*g.dx+28,b=g.y+(Math.ceil(g.count/g.cols)-1)*g.dy+26;if(r<viewX||l>viewX+VW||b<viewY||t>viewY+VH)continue;c.fillStyle='#1419182d';c.fillRect(l,t,r-l,b-t);c.strokeStyle='#a6986b66';c.lineWidth=1.5;c.strokeRect(l,t,r-l,b-t);csLine(c,[[l,t],[r,t]],'#d3b8826c',2)}
 return true
}
function drawCellarLabel(c,p){c.save();c.font='bold 12px Georgia';c.textAlign='center';let w=c.measureText(p.name).width+18;rect(c,p.x-w/2,p.y-17,w,22,'#29261fe8');rect(c,p.x-w/2,p.y-17,w,1,'#b49c65');c.fillStyle='#e8d8ac';c.fillText(p.name,p.x,p.y-2);c.restore()}

function drawCellarPier(c,p){let x=p.x,y=p.y;c.save();c.translate(x,y);csEllipse(c,4,0,23,10,'#15181470');csPoly(c,[[-18,-12],[18,-12],[18,4],[-18,4]],'#4f514a','#292e2c');csPoly(c,[[-13,-45],[13,-45],[13,-11],[-13,-11]],csGrad(c,-13,-35,13,-12,['#a69f88','#77796b','#424945']),'#343e3b');for(let yy=-39;yy<-12;yy+=7){csLine(c,[[-12,yy],[12,yy]],'#474d47',.9);csLine(c,[[-12,yy+1],[12,yy+1]],'#beb6a080',.65)}csPoly(c,[[-18,-48],[18,-48],[18,-40],[-18,-40]],'#777b6c','#b9b19b');csPoly(c,[[-19,-50],[-12,-56],[12,-56],[19,-50],[18,-48],[-18,-48]],'#9b9986','#555a53');csLine(c,[[-9,-28],[0,-19],[9,-28],[0,-36],[-9,-28]],'#c6b281',1);csLine(c,[[0,-36],[0,-19]],'#c6b281',.9);rect(c,-8,-42,16,5,'#8d6c44');rect(c,-7,-39,14,12,'#584832');rect(c,-5,-37,10,8,'#db9e50');rect(c,-3,-36,5,6,'#ffdf8f');rect(c,-1,-39,2,13,'#4a4736');glow(c,0,-32,52,'#e3a6532f');c.restore()}
