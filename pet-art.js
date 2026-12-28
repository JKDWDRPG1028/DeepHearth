"use strict";
/* Original illustrated companion atlas, rasterized to native game pixels.
   The feet remain anchored; walking uses small, speed-controlled motion and
   flying has independent flap frames. No movement-dependent sprite swaps. */
const wildPetAtlas=new Image();wildPetAtlas.src=WILD_PET_PNG;const oldPetArt=petArt;
function wildPetReady(){return wildPetAtlas.complete&&wildPetAtlas.width>0}
petArt=function(c,x,y,id,phase=0,dir=1,scale=1,moving=false,side=1){
 const d=PET_BY_ID.get(id)||PET_BY_ID.get("raven");if(!wildPetReady()){c.save();c.translate(x,y);c.scale(scale,scale);oldPetArt(c,0,0,["raven","wolf","panther"].includes(id)?id:d.fly?"raven":"wolf",phase,dir);c.restore();return}
 let flying=!!d.fly,key=id,flight=(Math.floor(phase*1.1)%2)===1;
 if(flying&&flight&&WILD_PET_RECTS[id+"2"])key=id+"2";
 let [sx,sy,sw,sh]=WILD_PET_RECTS[key],w=Math.round(d.artW*scale),h=Math.round(d.artH*scale),flip=dir===3||(dir===0||dir===2)&&side<0;
 if(flying&&key===id+"2")h=Math.max(5,Math.round(h*.84));
 if(flying&&(id==="drake"||id==="bat"))h=Math.round(h*(1+.055*Math.sin(phase*2)));
 let dx=Math.round(x),dy=Math.round(y),bob=flying?Math.round(Math.sin(phase*1.2)*1.4*scale):moving?Math.round(Math.sin(phase*1.15)*.7*scale):0;
 c.save();c.translate(dx,dy);pe(c,0,0,Math.max(4,w*.28),Math.max(2,scale*3),flying?"#18182258":"#18151c68");
 c.translate(0,bob-(flying?Math.round(10*scale):0));if(flip)c.scale(-1,1);c.imageSmoothingEnabled=false;
 c.drawImage(wildPetAtlas,sx,sy,sw,sh,-Math.floor(w/2),-h,w,h);
 c.restore()
};
function refreshWildPetCanvases(){
 if(!wildPetReady())return;
 for(let e of document.querySelectorAll("[data-petpreview]")){let c=e.getContext("2d");if(!c)continue;c.clearRect(0,0,e.width,e.height);petArt(c,e.width/2,e.height-10,e.dataset.petpreview,0,1,1)}
 for(let e of document.querySelectorAll("[data-wild-preview]")){let c=e.getContext("2d");if(!c)continue;c.clearRect(0,0,e.width,e.height);c.save();if(e.dataset.wildLocked==="1")c.filter="grayscale(1) brightness(.4)";petArt(c,34,51,e.dataset.wildPreview,0,1,1.33);c.restore()}
 let e=document.getElementById("bondPreview");if(e&&typeof scene!=="undefined"&&scene?.wildCompanion){let c=e.getContext("2d");c.clearRect(0,0,e.width,e.height);petArt(c,75,86,scene.wildCompanion,0,1,2.5)}
}
wildPetAtlas.onload=refreshWildPetCanvases;
