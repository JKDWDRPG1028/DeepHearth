"use strict";
// Original slate-set paving art. The Hearth retains its warm wood and masonry.
let visibleLight=null;
const depthTiles=new Map(),depthPalette=['#687574','#667569','#73929e','#87645a','#74687d'];
function dungeonTile(v,b,variant,edge,walkMask,voidMask){
 let key=[v,b,variant,edge,walkMask,voidMask].join(':');if(depthTiles.has(key))return depthTiles.get(key);
 let d=imageCanvas(32,32),c=d.getContext('2d');c.imageSmoothingEnabled=false;
 if(v!==1){c.drawImage(tileArt(v,b,variant,edge,false,walkMask,voidMask,false),0,0);c.fillStyle=v===2?'rgba(8,21,24,.20)':'rgba(5,26,30,.08)';c.fillRect(0,0,32,32);depthTiles.set(key,d);return d}
 let base=depthPalette[b],rand=(x,y)=>hash(x+variant*21,y+variant*47,b+193);
 rect(c,0,0,32,32,tone(base,-37));
 // Jittered, hand-hewn polygonal slate: a different bevel and grain
 // for each stone. Native pixel sampling avoids smooth vector-looking slabs.
 let sites=[];for(let gy=-1;gy<=4;gy++)for(let gx=-1;gx<=4;gx++){let x=gx*8+4+(rand(gx,gy)-.5)*4,y=gy*8+4+(rand(gx+19,gy+23)-.5)*4;sites.push({x,y,k:Math.floor(rand(gx+43,gy+19)*25)-12})}
 const ids=new Uint8Array(34*34);for(let yy=-1;yy<=32;yy++)for(let xx=-1;xx<=32;xx++){let best=Infinity,id=0;for(let i=0;i<sites.length;i++){let q=sites[i],d=(xx-q.x)**2+(yy-q.y)**2;if(d<best){best=d;id=i}}ids[(yy+1)*34+xx+1]=id}
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){let i=(y+1)*34+x+1,id=ids[i],q=sites[id],n=ids[i-34]!==id,w=ids[i-1]!==id,e=ids[i+1]!==id,so=ids[i+34]!==id,gr=Math.floor(rand(x+5,y+9)*9)-4,k=q.k+gr;
 if(so||e)k-=29;else if(n||w)k+=6;else if(ids[i-35]!==id)k+=10;else if(ids[i+35]!==id)k-=8;
 if((n&&e)||(w&&so))k-=10;rect(c,x,y,1,1,tone(base,k))}
 if(variant%3===0){let x=4+Math.floor(rand(23,8)*19),y=6+Math.floor(rand(18,7)*16);rect(c,x,y,2,1,'#4b5247');rect(c,x+2,y+1,3,1,tone(base,-17));}
 const shadow=tone(base,-43),lip=tone(base,-19);if(edge&1){rect(c,0,0,32,3,shadow);rect(c,0,3,32,1,lip)}if(edge&2){rect(c,30,0,2,32,shadow);rect(c,29,0,1,32,lip)}if(edge&4){rect(c,0,30,32,2,shadow);rect(c,0,29,32,1,lip)}if(edge&8){rect(c,0,0,2,32,shadow);rect(c,2,0,1,32,lip)}
 depthTiles.set(key,d);return d
}
function updateVisibility(){if(scouting)return;let s=scene,x=Math.floor(player.x/32),y=Math.floor(player.y/32),idx=y*s.W+x;if(s.home)return;if(idx===lastReveal)return;lastReveal=idx;for(let yy=y-7;yy<=y+7;yy++)for(let xx=x-7;xx<=x+7;xx++){let i=yy*s.W+xx;if(xx<0||yy<0||xx>=s.W||yy>=s.H||Math.hypot(xx-x,yy-y)>6.8||s.map[i]!==1)continue;if(lineClear(player,{x:xx*32+16,y:yy*32+16})){s.seen.add(i);for(let [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){let j=(yy+dy)*s.W+xx+dx;if(s.map[j]!==0)s.seen.add(j)}}}}
function shadowShape(c,px,py,r){let n=100;c.beginPath();for(let i=0;i<=n;i++){let a=i/n*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a),reach=r;for(let d=8;d<r;d+=6){let t=tile(px+dx*d,py+dy*d);if(t!==1&&t!==3){reach=Math.min(r,d+(t===2?15:2));break}}let x=px-viewX+dx*reach,y=py-viewY+dy*reach;if(i===0)c.moveTo(x,y);else c.lineTo(x,y)}c.closePath()}
function drawDungeonLight(c,s,px,py){
 // A single composited darkness layer, cut by the player's occluded lantern cone.
 // No actual game objects or map geometry are replaced.
 if(!lightMask||lightMask.width!==VW||lightMask.height!==VH)lightMask=imageCanvas(VW,VH);
 if(!visibleLight||visibleLight.width!==VW||visibleLight.height!==VH)visibleLight=imageCanvas(VW,VH);let m=visibleLight.getContext('2d');m.globalCompositeOperation='source-over';m.clearRect(0,0,VW,VH);let sight=reconVision();m.save();shadowShape(m,px,py,sight+9);m.clip();
 let x=px-viewX,y=py-viewY,g=m.createRadialGradient(x,y-5,14,x,y,sight);g.addColorStop(0,'rgba(0,0,0,.96)');g.addColorStop(.33,'rgba(0,0,0,.94)');g.addColorStop(.54,'rgba(0,0,0,.76)');g.addColorStop(.78,'rgba(0,0,0,.36)');g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(0,0,VW,VH);
 for(let p of s.props){if(p.used||p.type!=='torch'||dist(p,{x:px,y:py})>sight+12)continue;let ax=p.x-viewX,ay=p.y-12-viewY,r=(s.hiddenSanctuary?105:65)+Math.sin(clock*5+p.x)*3,g=m.createRadialGradient(ax,ay,0,ax,ay,r);g.addColorStop(0,'rgba(0,0,0,.83)');g.addColorStop(.45,'rgba(0,0,0,.43)');g.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=g;m.fillRect(ax-r,ay-r,r*2,r*2)}
 m.restore();let dark=lightMask.getContext('2d');dark.globalCompositeOperation='source-over';dark.clearRect(0,0,VW,VH);dark.fillStyle=s.hiddenSanctuary?'rgba(17,12,17,.75)':'rgba(3,10,17,.94)';dark.fillRect(0,0,VW,VH);dark.save();dark.globalCompositeOperation='destination-out';if('filter' in dark)dark.filter='blur(5px)';dark.drawImage(visibleLight,0,0);dark.restore();c.drawImage(lightMask,viewX,viewY);
 // restrained warm centre and cold periphery; light reaches real stone surfaces
 let warm=c.createRadialGradient(px,py-8,4,px,py,105);warm.addColorStop(0,'#e9d6a615');warm.addColorStop(1,'#e9d6a600');c.fillStyle=warm;c.fillRect(px-106,py-106,212,212);for(let p of s.props){if(!p.used&&p.type==='torch'&&dist(p,{x:px,y:py})<200&&(scouting?scoutLOS({x:px,y:py},p):lineClear(player,p))){let g=c.createRadialGradient(p.x,p.y-15,1,p.x,p.y-15,57);g.addColorStop(0,'#ffb95c40');g.addColorStop(1,'#ffb95c00');c.fillStyle=g;c.fillRect(p.x-57,p.y-72,114,114)}}
}
function drawCombatWarnings(c,s){
 for(let e of s.enemies){if(e.dead||!e.intent||e.wind<=0||!e.intent.reaction&&(dist(e,player)>225||!lineClear(player,e)))continue;let a=e.intent,angle=Math.atan2(a.aim.y,a.aim.x),progress=clamp(1-e.wind/a.time,0,1);c.save();c.strokeStyle='#ef9a6e';c.fillStyle='rgba(184,61,36,.27)';c.lineWidth=1.5;
 if(a.kind==='reactionBlock'){c.strokeStyle='#f7c26f';c.fillStyle='rgba(242,151,54,.23)';c.lineWidth=2;c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,a.range,angle-.38,angle+.38);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(e.x,e.y,a.range*progress,angle-.38,angle+.38);c.stroke()}
 else if(a.kind==='reactionDash'&&!a.responded){c.strokeStyle='#f7ad76';c.lineWidth=2;c.setLineDash([5,4]);c.beginPath();c.moveTo(e.x,e.y-6);c.lineTo(player.x,player.y-6);c.stroke();c.setLineDash([]);c.beginPath();c.arc(player.x,player.y,17,-Math.PI/2,-Math.PI/2+Math.PI*2*progress);c.stroke()}
 else if(a.kind==='basicMelee'){c.strokeStyle='#f4dfb0';c.fillStyle='rgba(231,185,104,.12)';c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,a.range,angle-1.37,angle+1.37);c.closePath();c.fill();c.stroke()}
 else if(a.kind==='basicRanged'){c.strokeStyle='#f3dba2';c.setLineDash([3,5]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+a.aim.x*96,e.y+a.aim.y*96);c.stroke();c.setLineDash([])}
 else if(a.kind==='melee'){c.beginPath();c.moveTo(e.x,e.y);c.arc(e.x,e.y,a.range,angle-1.45,angle+1.45);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(e.x,e.y,a.range*progress,angle-1.45,angle+1.45);c.stroke()}
 else if(a.kind==='charge'||a.kind==='ranged'){let w=a.kind==='charge'?14:7,r=a.kind==='charge'?(ENEMIES[e.type].tier===3?155:113):185,v=a.aim;c.beginPath();c.moveTo(e.x-v.y*w,e.y+v.x*w);c.lineTo(e.x+v.x*r-v.y*w,e.y+v.y*r+v.x*w);c.lineTo(e.x+v.x*r+v.y*w,e.y+v.y*r-v.x*w);c.lineTo(e.x+v.y*w,e.y-v.x*w);c.closePath();if(a.kind==='charge')c.fill();c.setLineDash([4,5]);c.stroke();c.setLineDash([])}
 c.restore();
 }
 for(let h of hazards){if(dist(h,player)>235||(!lineClear(player,h)&&dist(h,player)>h.r+18))continue;c.save();c.strokeStyle=h.delay>0?'#ffb27e':h.color;c.fillStyle=h.delay>0?'rgba(219,67,39,.13)':h.color+'30';c.lineWidth=h.delay>0?1.6:2;c.beginPath();c.arc(h.x,h.y,h.r,0,Math.PI*2);c.fill();c.stroke();if(h.delay>0){c.strokeStyle='#f8d4a1';c.beginPath();c.arc(h.x,h.y,h.r, -Math.PI/2,-Math.PI/2+Math.PI*2*clamp(1-h.delay/(h.totalDelay||1),0,1));c.stroke()}c.restore()}
 let prompt=reactionIntent();if(prompt){let a=prompt.intent,x=player.x,y=player.y-59,w=105,h=36,col=a.reaction==='BLOCK'?'#f5d48c':'#bde7bc',ready=a.reaction==='BLOCK'&&blocking();
  c.save();c.fillStyle='rgba(15,17,21,.92)';c.fillRect(x-w/2,y,w,h);c.strokeStyle=col;c.lineWidth=1.25;c.strokeRect(x-w/2,y,w,h);c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.font='bold 15px Georgia';c.fillText(ready?'BLOCKING':a.responded?'DODGED':a.reaction+'!',x,y+10);c.font='10px Georgia';c.fillText(a.stage==='barrage'?'Hold • '+Math.max(0,prompt.wind).toFixed(1)+'s':a.reaction==='BLOCK'?'Knife barrage in '+prompt.wind.toFixed(1)+'s':a.responded?'Safe':'Dash before hook',x,y+23);c.fillStyle='#302b24';c.fillRect(x-w/2+3,y+h-5,w-6,3);c.fillStyle=col;c.fillRect(x-w/2+3,y+h-5,(w-6)*clamp(prompt.wind/a.time,0,1),3);c.restore()
 }

}
