"use strict";
// Independent seeded discoveries: keep old geometry and all unrelated RNG unchanged.
const DUNGEON_ORE_RATE=.70,DUNGEON_HERB_RATE=.75,EXTRA_POOL_RATE=.65;
function validDungeonNode(p){
 return typeof p.used==='boolean'&&Number.isInteger(p.variant)&&p.variant>=0&&p.variant<=5&&
 (p.type==='dungeonOre'||p.type==='dungeonHerb'&&['sage','root','bloom'].includes(p.ingredient))
}
function dungeonReachable(s){
 const start=Math.floor(s.start.y/32)*s.W+Math.floor(s.start.x/32),seen=new Set([start]),q=[start];
 for(let i=0;i<q.length;i++)for(let step of [-1,1,-s.W,s.W]){let k=q[i]+step;if(s.map[k]===1&&!seen.has(k)){seen.add(k);q.push(k)}}
 return seen
}
function addDungeonGathering(s,packed){
 if(packed||s.home||s.secretKind)return;
 let rand=rng(s.seed^0x3ba7ec29),ore=rand()<DUNGEON_ORE_RATE,herb=rand()<DUNGEON_HERB_RATE,extra=rand()<EXTRA_POOL_RATE,reachable=dungeonReachable(s);
 const free=(p,margin=36)=>dist(p,s.start)>100&&s.props.every(q=>q.used||dist(p,q)>margin)&&s.enemies.every(e=>e.dead||dist(e,p)>30);
 function point(){
  let candidates=[];
  for(let k of reachable){let x=k%s.W,y=Math.floor(k/s.W),p={x:x*32+16,y:y*32+16};if(free(p)&&s.architecture.every(q=>dist(q,p)>23)&&s.rooms.some((r,i)=>i>0&&i!==15&&x>r.x&&x<r.x+r.w-1&&y>r.y&&y<r.y+r.h-1))candidates.push(p)}
  return candidates.length?candidates[Math.floor(rand()*candidates.length)]:null
 }
 if(ore){let p=point();if(p)s.props.push({...p,type:'dungeonOre',id:'deep-ore',used:false,variant:Math.floor(rand()*6)})}
 if(herb){let p=point();if(p)s.props.push({...p,type:'dungeonHerb',id:'deep-herb',used:false,variant:Math.floor(rand()*6),ingredient:['sage','root','bloom'][Math.floor(rand()*3)]})}
 // Convert an existing reservoir into a fishable pool. No changes to map tiles
 // or original RNG stream. Require a reachable, unblocked dry bank beside it.
 if(extra&&!s.props.some(p=>p.type==='pool')){
  let candidates=[];
  for(let k of reachable){let x=k%s.W,y=Math.floor(k/s.W),shore={x:x*32+16,y:y*32+16};if(!free(shore,31))continue;
   for(let step of [-1,1,-s.W,s.W]){let w=k+step;if(s.map[w]!==3)continue;let p={x:(w%s.W)*32+16,y:Math.floor(w/s.W)*32+16};if(free(p,30)&&[-1,1,-s.W,s.W].some(d=>d!==-step&&s.map[w+d]===3))candidates.push(p)}
  }
  if(candidates.length){let p=candidates[Math.floor(rand()*candidates.length)];s.props.push({...p,id:'pool-deep',type:'pool',uses:3+Math.floor(rand()*4)})}
 }
}
function gatherDungeonNode(p){
 if(current!=='dungeon'||scene.secretKind||!scene.props.includes(p)||p.used||!validDungeonNode(p)||dist(player,p)>60||!lineClear(player,p))return false;
 if(inCombat()){notify('Clear nearby enemies before gathering');return false}
 p.used=true;let ore=p.type==='dungeonOre',profession=ore?'mining':'herbalism';
 trainProf(profession);let grade=qualityGrade(profession,scene.floor),id=ore?'ore':p.ingredient;
 addMat(id,grade);oathEvent(ore?'ore':'herb',{prop:p});whispGather(ore?'ore':'herb',id);let msg=matLabel(id,grade);
 if(Math.random()<(ore?.18:.13)){let g=qualityGrade(profession,scene.floor),extra=ore?'gem':'seed';addMat(extra,g);msg+=' + '+matLabel(extra,g)}
 if(ore){let stones=rawStoneDrops(Math.random,p.variant,scene.floor);if(stones.length)msg+=' + '+stones.join(' + ');let bonus=petMiningBonus();if(bonus)msg+=' + '+bonus}burst(p.x,p.y-7,MATERIAL_GRADES[grade][1],12);logMaterialBundle(msg);notify('Gathered '+msg,4);persist();return true
}
function drawDungeonGathering(c,p){
 if(p.type==='dungeonOre'){rockArt(c,p.x,p.y,p.variant,true,true)}
 else shrubArt(c,p.x,p.y,p.variant,true,p.ingredient);
 rect(c,p.x-2,p.y-28,4,4,'#231e1c');rect(c,p.x-1,p.y-27,2,2,p.type==='dungeonOre'?'#c2d4e0':'#b1d38b')
}
