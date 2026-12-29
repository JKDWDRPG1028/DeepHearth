"use strict";
// Rewards are attached to the existing parent gate, never generated as loot.
// No changes to rare-gate generation, drop tables, trial powers or XP.
const PASSAGE_MATERIALS={
 inn:['grain','sage'],machine:['iron','ore'],mirror:['dust','gem'],wander:['hide','bone','root','dust','grain'],
 wild:['bloom','root','sage'],brawl:['hide','bone'],haunt:['thread','dust'],god:['dust','bloom'],
 feast:['grain'],dice:['iron'],fungal:['bloom','root'],echo:['gem','ore'],library:['dust'],forge:['ember','iron'],
 shrine:['sage'],runes:['dust'],rail:['ore','iron'],stars:['gem','dust'],crypt:['bone'],lamps:['ember']
};
function passagePrize(g){
 const id=g.living||g.wonder,v=g.livingVariant||0,r=wonderRand(g.wonderSeed,914),
  hard=g.living?['machine','mirror','brawl'].includes(id)||id==='wander'&&v===1||id==='inn'&&v===3:
   !['story','explore'].includes(wonderDefinition(g).mode),
  floor=Math.max(1,Math.min(100,secretParent?.floor||scene?.floor||1)),
  gold=(hard?24:12)+floor*(hard?8:4)+Math.floor(r()*(hard?9:5));
 // One useful common/uncommon ingredient for a small encounter, occasionally
 // a rare grade for a genuine challenge. No guaranteed epic+ treasure.
 const choices=PASSAGE_MATERIALS[id],material=choices[Math.floor(r()*choices.length)],roll=r(),
 grade=hard?(roll<.01?3:roll<.09?2:roll<.39?1:0):(roll<.02?2:roll<.18?1:0),
 provision=(id==='inn'&&g.living&&v!==3)?'meal':id==='feast'&&!g.living?'broth':null;
 return {gold,material,grade,n:1,provision};
}
function passageRewardReady(g){
 if(!g)return false;
 if(!g.living){
  const st=wonderState(g),mode=wonderDefinition(g).mode;
  return ['story','explore'].includes(mode)?st.read.length===3:st.solved;
 }
 const st=livingState(g),f=st.flags,v=g.livingVariant;
 switch(g.living){
  case 'inn':
   if(v===1)return !!f.peace;
   if(v===2||v===4)return !!f.reveal;
   if(v===3)return !!f.earnedDice||!!st.dice&&st.dice.you.reduce((a,b)=>a+b,0)>st.dice.other.reduce((a,b)=>a+b,0);
   return !!f.listen;
  case 'machine':return !!f.machine;
  case 'mirror':case 'brawl':return !!f.earnedVictory||st.result==='Victory';
  case 'wander':
   if(v===0)return !!f.escorted;
   if(v===1)return !!f.earnedVictory||st.result==='Victory';
   return !!f.earnedStranger||v===3&&!!f.reveal;
  case 'wild':return !!f.blessing;
  case 'haunt':return [f.hauntCandle,f.hauntTrail,f.hauntGlass,f.hauntSpirit].filter(Boolean).length>=2;
  case 'god':return !!f.earnedBlessing||!!f.blessing&&(v!==2||st.choice===LIVING_DEITIES[v].answers[0]);
 }
 return false;
}
function passageRewardHint(g){
 if(!g.living)return ['story','explore'].includes(wonderDefinition(g).mode)?'Investigate all three points of interest.':'Complete the chamber challenge.';
 let v=g.livingVariant;
 return ({
  inn:['Spend a moment sharing stories.','Defuse the quarrel.','Discover the guests’ secret.','Win one round of dice.','Unmask the mysterious visitor.'][v],
  machine:'Align the three levers and start the flywheel in the northern gallery.',
  mirror:'Defeat your reflection.',
  wander:['Escort the lost miner to the exit.','Win the friendly spar.','Hear the hermit’s strange tale.','Respond to the stranger’s offer.','Ask Maren about the roads.'][v],
  wild:'Interact with the heart of this strange landscape.',
  brawl:'Win a fist-fighting challenge.',
  haunt:'Investigate two different clues; speaking to the presence counts as one.',
  god:v===2?'Answer Rán’s riddle correctly.':'Answer the deity’s question.'
 })[g.living];
}
function passageRewardDescription(g){
 let p=passagePrize(g);
 return coin(p.gold)+' · '+(p.provision?PROVISIONS[p.provision].name:matLabel(p.material,p.grade));
}
function passageRewardBanner(g){
 if(g.passageRewardClaimed)return '<div class="profession-banner"><b>Reward received</b><small>Explore or replay this encounter freely.</small></div>';
 return '<div class="profession-banner"><b>Chamber reward</b><small>'+esc(passageRewardHint(g))+' · '+esc(passageRewardDescription(g))+' · once per passage</small></div>';
}
function awardPassageReward(g){
 if(!player||loadWarning||frameFault||g!==wonderGate()||g.passageRewardClaimed||livingDuel()||!passageRewardReady(g))return false;
 let p=passagePrize(g);
 if(p.provision){let n=save.home.provisions[p.provision]||0;save.home.provisions[p.provision]=Math.min(Number.MAX_SAFE_INTEGER,n+1)}
 else if(!addMat(p.material,p.grade,p.n))return false;
 g.passageRewardClaimed=true;player.gold+=p.gold;
 let message='Chamber reward: '+passageRewardDescription(g);
 log(message);notify(message,4);burst(player.x,player.y-14,'#e7c986',20);persist();return true;
}
