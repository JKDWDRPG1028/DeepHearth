"use strict";
const STEALTH_MOVE_FACTOR=.70,STEALTH_VISION=304;
let stealthRecon=null;
function rogueReconActive(){return !!player&&cl?.id==='rogue'&&(guildJoined('thief')||buff.heirloomStealth>0)&&guildStealth()&&combatLocation()&&!scene?.living}
function reconState(){
 if(scouting)return scouting;
 if(!rogueReconActive()){stealthRecon=null;return null}
 if(!stealthRecon||stealthRecon.scene!==scene)stealthRecon={scene,gazes:new Map()};
 return stealthRecon
}
function reconObserver(){return scouting&&pet?pet:rogueReconActive()?player:null}
function reconVision(){return scouting?scoutingProfile()[1]:rogueReconActive()?STEALTH_VISION:216}
function beginStealthRecon(){
 if(guildStealthOwner!==player)syncGuildStealthEnd();
 guildStealthOwner=player;
 stealthRecon={scene,gazes:new Map()};for(let e of scene.enemies)if(scoutConeCandidate(e))scoutGaze(e);
 return checkStealthDetection()
}
function checkStealthDetection(){
 if(!rogueReconActive()||scouting)return false;
 let e=scene.enemies.find(e=>scoutConeHits(e,player));
 if(!e)return false;
 breakGuildStealth();e.aggro=true;notify('Detected! Stealth broken.',2);return true
}
function moveStealthHero(dx,dy){
 if(!rogueReconActive()){move(player,dx,dy);return}
 checkStealthDetection();let n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3));
 for(let i=0;i<n;i++)for(let [mx,my] of [[dx/n,0],[0,dy/n]]){move(player,mx,my);checkStealthDetection()}
}
