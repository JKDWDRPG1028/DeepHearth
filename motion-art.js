"use strict";
/* Compact native pixel-art characters. Positions are anchored to a fixed foot
 * origin. Walking uses one stable upper body and eight leg poses, instead
 * of switching between inconsistent separately rendered whole bodies. */
const dhMotionAtlas=new Image();
dhMotionAtlas.src=DH_MOTION_PNG;
const dhBeforeMotion=dwarf;
const DH_MOTION_CELL_W=60,DH_MOTION_CELL_H=46,DH_MOTION_FOOT=43;
function dhMotionFrame(phase,att){
 if(att>0)return 9;
 if(!Number.isFinite(phase)||phase<=0)return 0;
 return 1+Math.floor(((phase-1)%1+1)%1*8);
}
dwarf=function(c,x,y,cl,dir=2,phase=0,att=0,cloak=true,scale=1){
 const n=dhClassIndex[cl.id];
 if(n===undefined||!dhReady(dhMotionAtlas))return dhBeforeMotion(c,x,y,cl,dir,0,att,false,scale*.575);
 const bank=dir===0?2:dir===2?0:1,row=(cloak?30:0)+bank*10+dhMotionFrame(phase,att);
 const dw=Math.round(DH_MOTION_CELL_W*scale),dh=Math.round(DH_MOTION_CELL_H*scale),off=Math.round(DH_MOTION_FOOT*scale);
 c.save();c.translate(Math.round(x),Math.round(y));
 a11Shadow(c,0,0,Math.max(6,Math.round(8*scale)));
 if(dir===3)c.scale(-1,1);
 c.imageSmoothingEnabled=false;
 c.drawImage(dhMotionAtlas,n*DH_MOTION_CELL_W,row*DH_MOTION_CELL_H,DH_MOTION_CELL_W,DH_MOTION_CELL_H,-Math.floor(dw/2),-off,dw,dh);
 c.restore();
};
