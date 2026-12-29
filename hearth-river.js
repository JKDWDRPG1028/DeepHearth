"use strict";
/* The Rune-water is a continuous, naturally meandering woodland stream.
   All art, navigation and fish movement use the same analytic banks. */
const HOMESTEAD_BRIDGE_Y=[13.5,27.5,53.5].map(y=>y*32);
const STREAM_KNOTS=[[0,64.5],[7,67.6],[14,66.0],[21,69.8],[28,67.2],[36,64.6],[43,68.4],[51,70.8],[59,67.3],[67,65.4],[74,68.7],[82,71.1]];
function streamCenter(y){
 let t=clamp(y/32,0,82),i=0;while(i<STREAM_KNOTS.length-2&&t>STREAM_KNOTS[i+1][0])i++;
 let a=STREAM_KNOTS[i],b=STREAM_KNOTS[i+1],p=STREAM_KNOTS[Math.max(0,i-1)],q=STREAM_KNOTS[Math.min(STREAM_KNOTS.length-1,i+2)],u=(t-a[0])/(b[0]-a[0]),m=(b[1]-p[1])/(b[0]-p[0])*(b[0]-a[0]),n=(q[1]-a[1])/(q[0]-a[0])*(b[0]-a[0]);
 return 32*((2*u*u*u-3*u*u+1)*a[1]+(u*u*u-2*u*u+u)*m+(-2*u*u*u+3*u*u)*b[1]+(u*u*u-u*u)*n);
}
function streamHalf(y){return 35+7*Math.sin(y/143+.5)+5*Math.sin(y/67+1.7)+9*Math.pow(Math.max(0,Math.sin(y/240)),4)}
function streamBank(y,side){return streamCenter(y)+side*(streamHalf(y)+2.1*Math.sin(y*.063+side)+1.6*Math.sin(y*.12+side*3))}
function streamWet(x,y){return x>streamBank(y,-1)&&x<streamBank(y,1)}
function makeRiverBridges(){return HOMESTEAD_BRIDGE_Y.map((y,i)=>{
 let left=Infinity,right=-Infinity;for(let j=-26;j<=26;j+=2){left=Math.min(left,streamBank(y+j,-1));right=Math.max(right,streamBank(y+j,1))}
 return {id:'bridge-'+(i+1),y,left:left-22,right:right+22,half:25};
})}
function bridgeDeck(s,x,y,pad=0){return s.river?.bridges.some(b=>x>=b.left-pad&&x<=b.right+pad&&Math.abs(y-b.y)<=b.half+pad)}
function riverAt(s,x,y){return streamWet(x*32+16,y*32+16)}
function riverBridgeAt(s,x,y){return !!bridgeDeck(s,x*32+16,y*32+16)}
function riverDistance(p,a){
 if(!scene?.river)return Infinity;let best=Infinity;
 for(let dy=-54;dy<=54;dy+=6){let y=a.y+dy,left=streamBank(y,-1),right=streamBank(y,1);best=Math.min(best,Math.hypot(a.x-clamp(a.x,left,right),dy))}
 return best
}
function riverSwim(d,i,p,t,s=scene){
 const seed=d.index*.6180339887+i*.382, h=(s?.H||82)*32,
 length=h-120, travel=(seed%1+1)%1,
 a=travel*Math.PI*2+t*(.027+(d.index%7)*.004),
 y=60+(Math.sin(a)*.5+.5)*length,x=streamCenter(y)+Math.sin(t*.19+seed*19)*(streamHalf(y)-13)*.73,
 y2=60+(Math.sin(a+.002)*.5+.5)*length,x2=streamCenter(y2)+Math.sin((t+.075)*.19+seed*19)*(streamHalf(y2)-13)*.73;
 return {x,y,angle:Math.atan2(y2-y,x2-x)}
}
function streamPath(c,H,inset=0){
 c.beginPath();for(let y=0;y<=H;y+=4){let x=streamBank(y,-1)+inset;if(y===0)c.moveTo(x,y);else c.lineTo(x,y)}
 for(let y=H;y>=0;y-=4)c.lineTo(streamBank(y,1)-inset,y);c.closePath()
}
function paintRuneWater(c,s){
 const H=s.H*32;
 // Damp, rounded bedrock banks taper into the grass; no rectangular tile teeth.
 for(let [pad,color] of [[-19,'#3b503d'],[-13,'#565848'],[-8,'#6a6a58']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,-16);c.clip();hearthTextureFill(c,2,.83,60*32,0,16*32,H);c.restore();
 for(let [pad,color] of [[-3,'#394e4a'],[0,'#183e47'],[3,'#31666b'],[10,'#285c66'],[18,'#23515f']]){streamPath(c,H,pad);c.fillStyle=color;c.fill()}
 c.save();streamPath(c,H,2);c.clip();hearthTextureFill(c,3,.72,60*32,0,16*32,H);c.restore();
 // Irregular individually faceted bank stones embedded in the shoreline.
 for(let side of [-1,1])for(let y=8;y<H-12;y+=12+Math.floor(hash(y,side,779)*12)){
  let x=streamBank(y,side)+side*(5+hash(y,side,78)*6),n=hash(y,side,423),r=4+n*9;
  if(n<.40||s.river.bridges.some(b=>Math.abs(b.y-y)<b.half+13))continue;
  homesteadRock(c,x,y,r*(.8+n*.55),Math.floor(n*4),true)
 }
 c.save();streamPath(c,H,1);c.clip();
 // Ribbon-like ripples follow the stream rather than tile rows.
 for(let y=10;y<H;y+=11){let n=hash(y,88,135),side=n>.5?1:-1,x=streamCenter(y)+(n-.5)*(streamHalf(y)*1.65),len=7+hash(y,37,12)*24;
  c.strokeStyle=n>.73?'#6ab1ad72':'#76b4b335';c.lineWidth=n>.6?1.7:1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(streamCenter(y+len)-streamCenter(y))*.55+side*3,y+len*.5,x+streamCenter(y+len)-streamCenter(y),y+len);c.stroke()
 }
 // Visible cobbles under the shallows, and occasional reeds at the margins.
 for(let y=18;y<H;y+=17){let n=hash(y,89,913),side=n>.5?1:-1,x=streamCenter(y)+side*(streamHalf(y)-6-n*7);c.fillStyle='#5f8e864d';c.beginPath();c.ellipse(x,y,3+n*4,4+n*4,0,0,Math.PI*2);c.fill()}
 c.restore()
}
function drawHearthRiver(c,s,x0,y0,x1,y1){
 if(!s.river||x1*32<60*32||x0*32>75*32)return;let H=s.H*32,start=Math.max(0,y0*32-24),end=Math.min(H,(y1+1)*32+24);
 c.save();c.beginPath();for(let y=start;y<=end;y+=4){let x=streamBank(y,-1)+3;if(y===start)c.moveTo(x,y);else c.lineTo(x,y)}for(let y=end;y>=start;y-=4)c.lineTo(streamBank(y,1)-3,y);c.closePath();c.clip();
 // Quiet flowing reflections and every collected fish, independent of rarity.
 for(let i=Math.floor(start/38);i<Math.ceil(end/38);i++){let n=hash(i,42,63),y=i*38+((clock*9+n*27)%38),x=streamCenter(y)+(n-.5)*streamHalf(y)*1.5;
  c.strokeStyle='#b0dedb66';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+4,y+5,x+streamCenter(y+12)-streamCenter(y),y+12);c.stroke()}
 for(let d of FISH_SPECIES)for(let i=0,n=save.home.fishPond[d.id]||0;i<n;i++){let q=riverSwim(d,i,null,clock,s);if(q.x>=x0*32-35&&q.x<=(x1+1)*32+35&&q.y>=start-30&&q.y<=end+30)drawSpeciesFish(c,d,q.x,q.y,q.angle,1,clock,false)}
 c.restore();
 for(let b of s.river.bridges){if(b.y<start-35||b.y>end+35)continue;drawWoodCrossing(c,b)}
}
function drawWoodCrossing(c,b){
 const x=Math.round(b.left),w=Math.round(b.right-b.left),y=b.y,h=b.half*2;
 // Dry-foot stone abutments, cast shadow, perpendicular oak deck planks,
 // structural stringers and low rails. The central lane is completely empty.
 rect(c,x-6,y-h/2-5,w+12,h+12,'#34413c69');
 for(let a of [x-5,x+w-10]){rect(c,a,y-h/2-4,15,h+8,'#424744');for(let j=0;j<4;j++){let yy=y-h/2-2+j*(h/4+1);rect(c,a+1,yy,13,Math.min(13,y+h/2+3-yy),'#888478');rect(c,a+2,yy,11,1,'#b1a48b')}}
 rect(c,x,y-h/2,w,h,'#473b2f');for(let j=0;j<w;j+=7){let col=tone('#99764e',Math.floor(hash(j,b.y,7)*25)-13),ww=Math.min(6,w-j);rect(c,x+j,y-h/2+3,ww,h-6,col);rect(c,x+j,y-h/2+3,1,h-6,tone(col,19));rect(c,x+j+ww-1,y-h/2+4,1,h-8,'#5e4837');for(let k=0;k<3;k++){let yy=y-h/2+7+hash(j,k,81)*(h-14);rect(c,x+j+2,yy,Math.min(3,ww-2),1,'#694e384d')}}
 for(let sy of [-1,1]){let yy=y+sy*(h/2-2);rect(c,x,yy-2,w,5,'#624835');rect(c,x,yy-2,w,1,'#b29064');for(let j=3;j<w;j+=27){rect(c,x+j-2,yy-4,5,8,'#533c2d');rect(c,x+j-1,yy-4,3,3,'#b39a78');rect(c,x+j,yy-1,1,1,'#e0caa1')}}
}
