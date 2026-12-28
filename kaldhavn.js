"use strict";
// Kaldhavn uses a single original painted environment with a hand-authored
// navigation layer. Artwork is deliberately independent of the save data.
const KALD_LAYOUT=1;
const kaldhavnArt=new Image();kaldhavnArt.src=KALDHAVN_ART;
const KALD_WORLD_W=48*32,KALD_WORLD_H=72*32;
function kaldContains(poly,x,y){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [ax,ay]=poly[i],[bx,by]=poly[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)hit=!hit}return hit}
function kaldNavContains(list,x,y){return list.some(poly=>kaldContains(poly,x,y))}
function kaldArtPoint(x,y){return {x:x/KALD_WORLD_W*KALD_ART_W,y:y/KALD_WORLD_H*KALD_ART_H}}
function kaldWorldPoint(x,y){return {x:x/KALD_ART_W*KALD_WORLD_W,y:y/KALD_ART_H*KALD_WORLD_H}}
function kaldDry(x,y){let p=kaldArtPoint(x,y);return kaldNavContains(KALD_WALK,p.x,p.y)&&!kaldNavContains(KALD_BLOCK,p.x,p.y)}
function kaldWater(x,y){let p=kaldArtPoint(x,y);return kaldNavContains(KALD_WATER,p.x,p.y)&&!kaldDry(x,y)}
function kaldhavnWalkable(x,y,r=8){
 if(!Number.isFinite(x)||!Number.isFinite(y)||!kaldDry(x,y))return false;
 if(r>0)for(let i=0;i<8;i++){let a=i*Math.PI/4;if(!kaldDry(x+Math.cos(a)*r,y+Math.sin(a)*r))return false}
 return true
}
function kaldhavnLineClear(a,b){let n=Math.ceil(dist(a,b)/8);for(let i=1;i<n;i++)if(!kaldDry(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
function buildKaldhavnScene(parent,gate){
 settlementStock(parent,gate);gate.inscriptions??=[];gate.materialSold??=[];
 let W=KALD_WORLD_W/32,H=KALD_WORLD_H/32,map=new Uint8Array(W*H),floorStyle=new Uint8Array(W*H),props=[],rooms=[],seed=(parent.seed^0x76b4aa12)>>>0,legacy=gate.side?.kaldhavnLayout!==KALD_LAYOUT;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let X=x*32+16,Y=y*32+16;map[y*W+x]=kaldhavnWalkable(X,Y,6)?1:kaldWater(X,Y)?3:0;floorStyle[y*W+x]=1}
 let base=map.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){let k=y*W+x;if(!base[k]&&[-1,0,1].some(dx=>[-1,0,1].some(dy=>[1,3].includes(base[(y+dy)*W+x+dx]))))map[k]=2}
 // Position services in the actual dry plazas, and keep original stable IDs.
 for(let [id,type,x,y,extra] of KALD_SERVICES){let at=kaldWorldPoint(x,y);props.push({id,type,...at,...extra})}
 for(let [name,x,y,w,h] of KALD_ROOMS){let a=kaldWorldPoint(x,y),b=kaldWorldPoint(x+w,y+h);rooms.push({name,x:a.x/32,y:a.y/32,w:(b.x-a.x)/32,h:(b.y-a.y)/32})}
 let start=kaldWorldPoint(...KALD_START),side=gate.side,loot=(side?.loot||[]).map(l=>legacy?{...l,x:start.x,y:start.y}:l);
 return {W,H,map,floorStyle,props,rooms,enemies:[],loot,biome:1,start,floor:parent.floor,seed,seen:new Set(legacy?[]:(side?.seen||[])),home:false,hiddenSanctuary:true,bossDead:false,secretKind:"kaldhavn",gateId:gate.id,architecture:[],kaldhavn:true,kaldhavnLayout:KALD_LAYOUT}
}
let kaldGlints=null;
function drawKaldhavnBackground(c,s,vx,vy,w,h){
 if(!dhReady(kaldhavnArt))return false;
 let left=Math.max(0,vx),top=Math.max(0,vy),right=Math.min(KALD_WORLD_W,vx+w),bottom=Math.min(KALD_WORLD_H,vy+h);
 if(right<=left||bottom<=top)return true;
 const sx=KALD_ART_W/KALD_WORLD_W,sy=KALD_ART_H/KALD_WORLD_H;
 c.save();c.imageSmoothingEnabled=true;c.drawImage(kaldhavnArt,left*sx,top*sy,(right-left)*sx,(bottom-top)*sy,left,top,right-left,bottom-top);c.restore();
 // Tiny animated reflections remain strictly within water; the baked painting
 // supplies the waterfall, illuminated crystals and lighting itself.
 if(!kaldGlints){let rand=rng(7842203),out=[];for(let i=0;i<900;i++){let x=rand()*KALD_WORLD_W,y=rand()*KALD_WORLD_H;if(kaldWater(x,y)&&kaldWater(x+9,y)&&kaldWater(x-9,y)&&kaldWater(x,y+9))out.push({x,y,a:rand()*6.28,span:3+rand()*8});if(out.length>=105)break}kaldGlints=out}
 c.save();c.lineWidth=.8;
 for(let g of kaldGlints){if(g.x<left-12||g.x>right+12||g.y<top-12||g.y>bottom+12)continue;let y=g.y+Math.sin(clock*.9+g.a)*4,x=g.x+Math.cos(clock*.65+g.a)*3;if(!kaldWater(x,y)||!kaldWater(x+g.span,y))continue;c.globalAlpha=.09+.14*(.5+.5*Math.sin(clock*1.8+g.a));c.strokeStyle="#c3f6ff";c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+g.span*.45,y-1,x+g.span,y);c.stroke()}
 c.restore();return true
}
function drawKaldhavnExit(c,p){let x=p.x,y=p.y;glow(c,x,y,30,"#e7bd6340");c.save();c.lineWidth=1.2;c.strokeStyle="#e9c383";c.beginPath();c.ellipse(x,y,12,6,0,0,Math.PI*2);c.stroke();vhLine(c,[[x-4,y-2],[x,y+2],[x+4,y-2]],"#efcf8d",2);c.restore()}
// Weathered, hand-cut runestones matching the cavern palette. These replace
// the old geometric inscription pedestals only in this illustrated settlement.
let kaldRuneStone=null;
function drawKaldhavnInscription(c,p){
 if(!kaldRuneStone){
  let art=imageCanvas(40,49),g=art.getContext("2d"),r=rng(687201);
  ellipse(g,19,43,17,5,"#1513118c");
  poly(g,[[6,38],[9,33],[28,33],[35,38],[34,43],[24,46],[8,44]],"#35312d");
  poly(g,[[6,38],[13,34],[28,34],[34,38],[23,41],[9,41]],"#82705a");
  poly(g,[[9,35],[10,13],[17,4],[26,5],[30,12],[29,36],[23,41],[13,40]],"#24292b");
  poly(g,[[10,14],[16,5],[24,4],[28,10],[25,15],[14,17]],"#8c8579");
  poly(g,[[13,16],[25,12],[26,34],[22,38],[13,36]],"#5e5f57");
  poly(g,[[25,12],[30,12],[29,36],[22,40],[22,36],[26,34]],"#3e4441");
  poly(g,[[11,15],[14,16],[14,35],[11,36]],"#a59b83");
  g.save();g.beginPath();[[13,16],[25,12],[26,34],[22,38],[13,36]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
  for(let i=0;i<135;i++){let x=11+r()*17,y=9+r()*30;rect(g,x,y,1+r()*2,1,["#383c392c","#dac6a434","#b6ac8530","#222a283a"][Math.floor(r()*4)])}
  for(let [path] of [[[[15,31],[19,28],[24,29]]],[[[16,18],[19,21],[24,20]]]])vhLine(g,path,"#41443e",1);
  g.restore();
  for(let [a,b] of [[[[18,16],[18,22],[22,19],[18,18]],[[15,26],[23,24],[19,30]]],[[[16,33],[20,32],[24,34]],[[19,32],[19,35]]]]){vhLine(g,a,"#c6bd89",1);vhLine(g,b,"#c6bd89",1)}
  kaldRuneStone=art
 }
 c.drawImage(kaldRuneStone,p.x-16,p.y-39,32,39);
 let done=hiddenGate("kaldhavn")?.inscriptions?.includes(p.index);
 if(done){glow(c,p.x,p.y-23,10,"#b9ddae24");rect(c,p.x-1,p.y-23,2,2,"#cbe7bd")}
}
