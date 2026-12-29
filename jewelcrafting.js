"use strict";
// One stone family for every real equipment attribute. Rarity remains a
// separate eight-grade axis, shared with the existing materials satchel.
const JEWEL_NAMES={
 strength:"Bloodstone",agility:"Windjade",stamina:"Heartgarnet",intellect:"Runesapphire",spirit:"Soulopal",
 hp:"Life amber",damage:"Ironruby",attackPower:"War garnet",spellPower:"Witch amethyst",healPower:"Dawn pearl",armor:"Shield hematite",
 crit:"Razor spinel",spellCrit:"Star alexandrite",hit:"Hawkeye quartz",spellHit:"Seer's zircon",weaponSkill:"Edge jasper",defense:"Bastion onyx",dodgeChance:"Mist moonstone",parry:"Mirror pyrite",blockChance:"Ward tourmaline",blockValue:"Citadel agate",
 resist:"Worldstone",fireRes:"Ember carnelian",frostRes:"Glacier aquamarine",poisonRes:"Venom peridot",lightningRes:"Storm topaz",natureRes:"Grove emerald",shadowRes:"Night obsidian",arcaneRes:"Aether fluorite",
 regen:"Spring chrysoprase",maxEnergy:"Sun citrine",energy:"Swift amber",mana:"Deep lapis",manaRegen:"Tide larimar",mana5:"Still celestite",speed:"Fleet iolite",dodge:"Leap malachite",
 cooldown:"Hourglass quartz",attack:"Quick sunstone",armorPen:"Piercing diamond",lifeSteal:"Vampire coral",find:"Fortune opal",goldFind:"Golden beryl",petPower:"Beast rhodonite",petSpeed:"Paw aventurine",fishFortune:"River apatite",
 power1:"First-oath spectrolite",power2:"Second-oath labradorite",power3:"Survivor's sardonyx",skillcd1:"First-echo rutile",skillcd2:"Second-echo kyanite",skillcd3:"Last-echo charoite"
};
const JEWEL_KEYS=Object.freeze(Object.keys(AFFIX_MULT));
const JEWEL_PALETTE=["#ac4a56","#7c9f75","#bc7462","#689cbe","#b3a8d0","#d29d68","#ae536d","#ac7b54","#846eb7","#b9b3a0","#74878f","#b47b8e","#9783cc","#bda66a","#659d9c","#a88b73","#777889","#85a5a6","#c2a476","#72988a","#9f9d89","#8796aa","#e17f4e","#81c9dc","#88bd56","#e1cb78","#4d9e7c","#766486","#aa83cf","#73b790","#d6b56a","#c6ad65","#456eaa","#69b6c3","#9fb9e4","#787cab","#5d9a83","#d6c6a4","#e3a379","#d8d9cf","#b7686e","#ab9fcb","#c9a34c","#c17c9a","#70b38d","#57a7bb","#a787ba","#8796bc","#b88776","#b6a27e","#83a1cb","#a482c4"];
const JEWEL_DEFS=Object.fromEntries(JEWEL_KEYS.map((k,i)=>[k,{name:JEWEL_NAMES[k]||STAT_NAMES[k]||k,color:JEWEL_PALETTE[i%JEWEL_PALETTE.length],shape:i%5}]));
for(let k of JEWEL_KEYS){
 const d=JEWEL_DEFS[k];
 INGREDIENTS["raw_"+k]={name:"Raw "+d.name,source:"Ore veins · refine at Torvik Gemwise's jewelcrafting station",icon:"◇"};
 INGREDIENTS["cut_"+k]={name:d.name+" jewel",source:"Jewelcrafting · "+(STAT_NAMES[k]||k),icon:"◆"}
}
function jewelKey(id){let k=typeof id==="string"&&id.replace(/^(raw|cut)_/,"");return k&&id!==k&&Object.hasOwn(JEWEL_DEFS,k)?k:null}
function jewelAmount(k,g){return Math.max(.02,Math.round((AFFIX_MULT[k]||0)*[1.4,2.1,3.2,4.7,6.6,9,12,16][g]*100)/100)}
function jewelBonusText(k,g){return "+"+jewelAmount(k,g)+(PERCENT_STATS.has(k)?"%":"")+" "+(STAT_NAMES[k]||k)}
function rawStoneDrops(random=Math.random,variant=null,depth=player?.maxFloor||1){
 let out=[];
 if(random()<.55){let k=themedStoneKey(random,variant),g=qualityGrade("mining",depth,random);addMat("raw_"+k,g);out.push(matLabel("raw_"+k,g));
 if(random()<.20){let k2=themedStoneKey(random,variant),g2=qualityGrade("mining",depth,random);addMat("raw_"+k2,g2);out.push(matLabel("raw_"+k2,g2))}}
 return out
}
function jewelStationNear(){return !!player&&isHub()&&save.home.craftsmen.includes("jewel")&&scene.props.some(p=>(p.type==="workstation"||p.type==="craftsman"&&p.homeNPC)&&p.craft==="jewel"&&!p.used&&dist(p,player)<70)}
function jewelRequirements(k,g){if(!Object.hasOwn(JEWEL_DEFS,k)||!Number.isInteger(g)||g<0||g>7)return null;return {job:"jewel",items:[["raw_"+k,g,1]],skill:1+g*30,scrap:1+Math.floor(g/2),gold:Math.round(55*(g+1)**2.1)}}
function cutJewel(k,g){let req=jewelRequirements(k,g);if(!jewelStationNear()||!req||matCount("cut_"+k,g)>=Number.MAX_SAFE_INTEGER||!payCraft(req))return false;addMat("cut_"+k,g);trainProf("jewel",3+Math.floor(g/2));player.stats.crafted++;persist();notify("Cut "+matLabel("cut_"+k,g));return true}
function socketHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
// Stable item-ID rolls keep legacy items and future drops consistent; no
// reroll on equip, reload, bank movement, stat reroll or class changes.
function socketCapacity(it){
 if(!it||it.starter||isCosmetic(it)||typeof it.id!=="string"||!Number.isInteger(it.rarity)||it.rarity<1||it.rarity>13)return 0;
 let r=it.rarity,random=rng(socketHash(it.id+"|deephearth-socket-v1")),chance=[0,.10,.20,.32,.45,.50,.56,.62,.68,.74,.80,.86,.92,1][r];
 if(random()>=chance)return 0;
 if(r>=9&&random()<.16+(r-9)*.13)return r>=11&&random()<.24+(r-11)*.20?3:2;
 if(r>=4&&random()<.10+(r-4)*.045)return 2;
 return 1
}
function socketGradeLimit(it){return Math.min(7,(MAT_GEAR_TIER[it.rarity]||0)+1)}
function validSocketItem(it){
 if(!it||it.sockets==null)return true;
 let c=CLASSES.find(c=>c.id===it.classId),cap=socketCapacity(it);
 return !!c&&!!cap&&Array.isArray(it.sockets)&&it.sockets.length<=cap&&it.sockets.every(j=>j===null||j&&typeof j==="object"&&!Array.isArray(j)&&Object.hasOwn(JEWEL_DEFS,j.key)&&eligibleStats(c).includes(j.key)&&Number.isInteger(j.grade)&&j.grade>=0&&j.grade<=socketGradeLimit(it))
}
function applySocketStats(it,values){for(let j of it?.sockets||[]){if(j&&Object.hasOwn(JEWEL_DEFS,j.key)&&Number.isInteger(j.grade)&&j.grade>=0&&j.grade<8){values[j.key]=(values[j.key]||0)+jewelAmount(j.key,j.grade)}}return values}
function jewelItem(id){return [...player.bag,...Object.values(player.gear)].find(it=>it?.id===id&&it.classId===cl.id&&!isCosmetic(it))}
function socketCost(g){return 35*(g+1)**2}
function fitJewel(id,i,k,g){
 let it=jewelItem(id);if(!jewelStationNear()||!it||!Number.isInteger(i)||i<0||i>=socketCapacity(it)||it.sockets?.[i]||!Object.hasOwn(JEWEL_DEFS,k)||!eligibleStats(cl).includes(k)||!Number.isInteger(g)||g<0||g>socketGradeLimit(it)||player.gold<socketCost(g)||!useMat("cut_"+k,g,1))return false;
 it.sockets??=[];while(it.sockets.length<=i)it.sockets.push(null);it.sockets[i]={key:k,grade:g};player.gold-=socketCost(g);clampResources();persist();notify("Socketed "+JEWEL_DEFS[k].name);return true
}
function removeJewel(id,i){
 let it=jewelItem(id),j=it?.sockets?.[i];if(!jewelStationNear()||!Number.isInteger(i)||!j||player.gold<socketCost(j.grade)*2||matCount("cut_"+j.key,j.grade)>=Number.MAX_SAFE_INTEGER)return false;
 addMat("cut_"+j.key,j.grade);it.sockets[i]=null;player.gold-=socketCost(j.grade)*2;clampResources();persist();notify("Jewel recovered");return true
}
function socketSummary(it){
 let n=socketCapacity(it);if(!n)return "";
 return " · Sockets "+(it.sockets||[]).filter(Boolean).length+"/"+n+(it.sockets?.some(Boolean)?" · "+it.sockets.filter(Boolean).map(j=>jewelBonusText(j.key,j.grade)).join(" · "):"")
}
function socketStrip(it){
 let cap=socketCapacity(it);if(!cap)return "";
 return '<div class="jewel-sockets">'+Array.from({length:cap},(_,i)=>{let j=it.sockets?.[i];return '<span class="jewel-socket '+(j?'set':'')+'" '+(j?'style="--jewel:'+JEWEL_DEFS[j.key].color+'"':'')+' title="'+esc(j?jewelBonusText(j.key,j.grade):"Empty socket")+'">'+(j?'◆':'◇')+'</span>'}).join("")+'<small>'+cap+' socket'+(cap!==1?'s':'')+' · '+MATERIAL_GRADES[socketGradeLimit(it)][0]+' or lower</small></div>'
}
let jewelMode="cut",jewelFilter="",jewelGrade="all",jewelTarget=null,jewelIndex=0;
function jewelPanel(mode=jewelMode,target=null){
 jewelMode=mode==="socket"?"socket":"cut";if(target){jewelTarget=target;jewelIndex=0}
 const here=jewelStationNear(),owned=save.home.craftsmen.includes("jewel"),items=[...Object.values(player.gear),...player.bag].filter(it=>it&&socketCapacity(it)),it=items.find(i=>i.id===jewelTarget)||items[0];
 jewelTarget=it?.id||null;if(!it||jewelIndex>=socketCapacity(it))jewelIndex=0;
 let html=header("Torvik’s jewelcrafting")+'<div class="profession-banner"><b>Skill '+skillLevel("jewel")+' / 300 · '+coin(player.gold)+'</b><small>'+JEWEL_KEYS.length+' stone families · eight grades · '+(here?"Station ready":owned?"Approach Torvik or his station":"Rescue Torvik in a dungeon")+'</small></div><div class="columns"><button id="jewelCut" class="'+(jewelMode==="cut"?"primary":"")+'">Cut stones</button><button id="jewelSet" class="'+(jewelMode==="socket"?"primary":"")+'">Socket gear</button></div>';
 if(jewelMode==="socket"){
  html+=it?'<label>Equipment<select id="jewelItem">'+items.map(i=>'<option value="'+esc(i.id)+'" '+(i===it?'selected':'')+'>'+esc(i.name)+' · '+i.slot+' · '+(Object.values(player.gear).includes(i)?"Equipped":"Pack")+'</option>').join("")+'</select></label>'+socketStrip(it)+'<div class="jewel-slot-select">'+Array.from({length:socketCapacity(it)},(_,i)=>'<button data-jewel-slot="'+i+'" class="'+(jewelIndex===i?'primary':'')+'">'+(it.sockets?.[i]?'◆':'◇')+' '+(i+1)+'</button>').join("")+'</div>':'<p class="muted">No socketable equipment in your pack or equipped gear.</p>';
  if(it?.sockets?.[jewelIndex]){let j=it.sockets[jewelIndex];html+='<div class="recipe-card"><strong style="color:'+MATERIAL_GRADES[j.grade][1]+'">'+esc(matLabel("cut_"+j.key,j.grade))+'</strong><small>'+esc(jewelBonusText(j.key,j.grade))+'</small><button id="extractJewel" '+(!here||player.gold<socketCost(j.grade)*2?'disabled':'')+'>Recover jewel · '+coin(socketCost(j.grade)*2)+'</button></div>'}
 }
 html+='<div class="jewel-filters"><input id="jewelSearch" placeholder="Search stone or stat" value="'+esc(jewelFilter)+'"><select id="jewelGrade"><option value="all">All grades</option>'+MATERIAL_GRADES.map((m,i)=>'<option value="'+i+'" '+(jewelGrade===String(i)?'selected':'')+'>'+m[0]+'</option>').join("")+'</select></div><div id="jewelRows"></div><div class="foot"><button id="jewelBack">Jewelry recipes</button><button id="jewelStock">Materials</button><button id="jewelCodex">Stone codex</button><button id="jewelExchange">Exchange raw stones</button></div>';
 openPanel("jewelcraft",html);closeButton();
 $("jewelCut").onclick=()=>jewelPanel("cut");$("jewelSet").onclick=()=>jewelPanel("socket");$("jewelBack").onclick=()=>professionsPanel("jewel");$("jewelStock").onclick=materialsPanel;$("jewelCodex").onclick=jewelCodexPanel;$("jewelExchange").onclick=workshopProgressPanel;
 if($("jewelItem"))$("jewelItem").onchange=()=>{jewelTarget=$("jewelItem").value;jewelIndex=0;jewelPanel("socket")};
 document.querySelectorAll("[data-jewel-slot]").forEach(b=>b.onclick=()=>{jewelIndex=+b.dataset.jewelSlot;jewelPanel("socket")});
 if($("extractJewel"))$("extractJewel").onclick=()=>{if(removeJewel(jewelTarget,jewelIndex))jewelPanel("socket")};
 function rows(){
  const socket=jewelMode==="socket";let data=[];
  for(let k of JEWEL_KEYS){if(socket&&!eligibleStats(cl).includes(k))continue;if(jewelFilter&&!(JEWEL_DEFS[k].name+" "+STAT_NAMES[k]).toLowerCase().includes(jewelFilter.toLowerCase()))continue;
   for(let g=0;g<8;g++){let id=(socket?"cut_":"raw_")+k,n=socket?matCount(id,g):craftStockCount(id,g);if(!n||jewelGrade!=="all"&&+jewelGrade!==g)continue;
    let req=jewelRequirements(k,g),ok=socket?here&&it&&g<=socketGradeLimit(it)&&!it.sockets?.[jewelIndex]&&player.gold>=socketCost(g):here&&canCraft(req);
    data.push('<div class="jewel-row"><canvas data-jewel-icon="'+id+':'+g+'" width="32" height="32"></canvas><div><strong style="color:'+MATERIAL_GRADES[g][1]+'">'+esc(matLabel(id,g))+' ×'+n+'</strong><small>'+esc(jewelBonusText(k,g))+'</small><small>'+(socket?'Setting '+coin(socketCost(g))+(it&&g>socketGradeLimit(it)?' · Grade too high':''):'Skill '+req.skill+' · '+req.scrap+' scrap · '+coin(req.gold))+'</small></div><button data-jewel-action="'+k+':'+g+'" '+(!ok?'disabled':'')+'>'+(socket?'Set':'Cut')+'</button></div>')
   }
  }
  $("jewelRows").innerHTML=data.join("")||'<p class="muted">No matching '+(socket?'cut jewels':'raw stones')+' in your material satchel. Mine veins to find stones.</p>';
  document.querySelectorAll("[data-jewel-icon]").forEach(e=>{let [id,g]=e.dataset.jewelIcon.split(":");materialIcon(e.getContext("2d"),id,MATERIAL_GRADES[+g][1])});
  document.querySelectorAll("[data-jewel-action]").forEach(b=>b.onclick=()=>{let [k,g]=b.dataset.jewelAction.split(":");if(socket?fitJewel(jewelTarget,jewelIndex,k,+g):cutJewel(k,+g))jewelPanel(jewelMode)})
 }
 $("jewelSearch").oninput=()=>{jewelFilter=$("jewelSearch").value;rows()};$("jewelGrade").onchange=()=>{jewelGrade=$("jewelGrade").value;rows()};rows()
}
function drawJewelIcon(c,id,rarity){
 let k=jewelKey(id);if(!k)return false;
 let d=JEWEL_DEFS[k],raw=id.startsWith("raw_"),shapes=[[[16,3],[25,8],[28,17],[22,26],[13,29],[4,20],[5,10]],[[16,2],[28,16],[16,29],[4,16]],[[8,4],[24,4],[28,12],[24,25],[8,25],[4,13]],[[15,2],[27,8],[29,20],[16,30],[3,20],[5,8]],[[8,6],[22,3],[28,13],[25,24],[10,28],[3,17]]],points=raw?[[4,14],[8,6],[14,8],[19,3],[28,9],[29,20],[23,28],[11,26],[3,22]]:shapes[d.shape];
 c.clearRect(0,0,32,32);poly(c,points,"#161b23");let inside=points.map(([x,y])=>[16+(x-16)*.85,16+(y-16)*.85]);poly(c,inside,d.color);
 for(let i=0;i<inside.length;i++)poly(c,[inside[i],inside[(i+1)%inside.length],[15,15]],i%3===0?"#ffffff44":i%3===1?"#0c12264c":"#f5d9a91c");
 if(raw){poly(c,[[4,18],[10,13],[14,19],[22,20],[26,25],[11,27]],"#615e58");rect(c,8,21,5,2,"#a19a8b");rect(c,12,11,2,2,"#ead9bd")}
 else {rect(c,12,9,2,2,"#fff4d8");rect(c,14,10,1,1,"#f5f4e8")}
 rect(c,26,26,4,4,rarity);return true
}

function jewelCodexPanel(){
 let html=header("Jeweler’s stone codex")+'<p class="muted">'+JEWEL_KEYS.length+' raw stone families. Cut stones at the station to create a single-stat jewel. All eight grades are possible; higher grades are rarer and more powerful.</p><input id="stoneSearch" placeholder="Find a stone or stat"><div id="stoneCodex"></div><button id="stoneBack">Return to workbench</button>';
 openPanel("jewelCodex",html);closeButton();$("stoneBack").onclick=()=>jewelPanel(jewelMode);
 function drawRows(){let q=$("stoneSearch").value.trim().toLowerCase();$("stoneCodex").innerHTML=JEWEL_KEYS.filter(k=>!q||(JEWEL_DEFS[k].name+" "+STAT_NAMES[k]).toLowerCase().includes(q)).map(k=>'<div class="jewel-row"><canvas width="32" height="32" data-codex-stone="'+k+'"></canvas><div><strong style="color:'+JEWEL_DEFS[k].color+'">'+esc(JEWEL_DEFS[k].name)+'</strong><small>'+esc(STAT_NAMES[k])+' · '+esc(jewelBonusText(k,0))+' → '+esc(jewelBonusText(k,7))+'</small><small>'+esc(STAT_DESC[k])+'</small></div></div>').join("")||'<p class="muted">No matching stones.</p>';document.querySelectorAll("[data-codex-stone]").forEach(e=>drawJewelIcon(e.getContext("2d"),"cut_"+e.dataset.codexStone,MATERIAL_GRADES[0][1]))}
 $("stoneSearch").oninput=drawRows;drawRows()
}
