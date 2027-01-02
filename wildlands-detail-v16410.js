"use strict";
// Original high-detail wildlands sprite sheet, packed once for the game.
const WILDLAND_DETAIL_RECTS=[[4,13,176,158],[188,19,176,145],[372,19,176,145],[556,16,176,152],[740,14,176,156],[924,30,176,124],[1108,28,176,127],[4,215,176,122],[188,209,176,133],[372,208,176,136],[556,216,176,120],[740,206,176,140],[924,211,176,130],[1108,214,176,124],[4,386,176,148],[188,384,176,151],[372,383,176,154],[556,373,176,173],[740,387,176,146],[924,380,176,159],[1108,389,176,141],[4,566,176,155],[188,562,176,164],[372,564,176,160],[556,562,176,164],[740,558,176,172],[924,563,176,162],[1108,573,176,142],[4,745,176,165],[193,740,165,176],[372,750,176,155],[556,750,176,156],[740,744,176,167],[924,748,176,159],[1108,740,176,176]];
const wildlandsDetailAtlas=new Image();wildlandsDetailAtlas.src="deephearth-wildlands-v16410.png";
function wildDetailReady(){return dhReady(wildlandsDetailAtlas)}
function drawWildlandDetail(c,g){
 if(!wildDetailReady())return false;
 const index=Number(g.key.slice(4)),rect=WILDLAND_DETAIL_RECTS[index];if(!rect)return false;
 const [sx,sy,sw,sh]=rect,maxH=g.wild==='rock'||g.wild==='rune'?76:g.wild==='shrub'?45:g.wild==='grass'?48:46;
 const scale=Math.min(g.w/sw,maxH/sh),ww=Math.max(1,Math.round(sw*scale)),hh=Math.max(1,Math.round(sh*scale));
 c.save();c.imageSmoothingEnabled=false;
 if(g.wild==='rock'||g.wild==='rune'||g.wild==='shrub')csEllipse(c,1,1,ww*.43,Math.min(8,g.d*.24),'#25312942');
 c.drawImage(wildlandsDetailAtlas,sx,sy,sw,sh,Math.round(-ww/2),2-hh,ww,hh);c.restore();return true
}
