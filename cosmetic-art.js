"use strict";
// Art specifications are separate from item records: existing v1.10 skins
// retain IDs, names, prices, class restrictions and probabilities.
// Each entry is a specific material, dark/mid/light/edge colors, texture and
// optional particle style. Higher tiers have increasingly complex treatments.
const SKIN_ART=[
 [
  ['Weathered iron','#383e46','#909a9d','#d4d6c6','#655d4c','steel'],
  ['Patinated copper','#43332d','#a76b40','#e9b67a','#6b9b85','metal'],
  ['Carved heartwood','#352b20','#92754c','#d1b984','#698157','wood'],
  ['Old hammered bronze','#493a24','#b39451','#e7c981','#6e5332','metal'],
  ['Woven wool','#432e28','#9b6a49','#d4ac80','#d2bc95','weave'],
  ['Moss-dyed linen','#28372b','#647f4b','#a6ba74','#c1ac79','weave'],
  ['Stormhide leather','#293944','#54788a','#9cbdc8','#c4bda2','weave']
 ],
 [
  ['Ice-tempered steel','#243e58','#80b9d7','#d7f7ff','#8bd4f2','frost','frost'],
  ['Sea glass','#173b4b','#3aa9b4','#b6f7e2','#508f8a','water','frost'],
  ['Moonstone edge','#3d3c53','#babed6','#fff6de','#92b0da','crystal'],
  ['Deep sapphire','#252b63','#697ce0','#c1d1ff','#8caefa','crystal'],
  ['Silver wave embroidery','#233c58','#3f7590','#a3d7de','#b4d5da','waves'],
  ['Raven-feather hood','#222737','#475b79','#9eacc8','#b5c2cb','feather',null,true],
  ['Silver-thread brocade','#384d64','#89b9d0','#e0f4f6','#e7e5c7','brocade']
 ],
 [
  ['Amethyst crystal','#2b1843','#9457c6','#f0c6ff','#c49dfa','crystal','arcane'],
  ['Dusk-forged shadowsteel','#20192f','#634890','#c7a5ee','#9971d3','void','void'],
  ['Violet witchfire','#361741','#bf51c0','#fff0ff','#eb89ed','fire','arcane'],
  ['Night crystal','#272447','#626bc6','#c0d7ff','#9b9ff2','crystal','arcane'],
  ['Violet runic brocade','#322046','#7253ac','#d7a7f3','#e3c0f2','runes','arcane'],
  ['Hooded duskweave','#20172e','#51416e','#b89bdc','#bc9bd7','void','void',true],
  ['Hooded starveil','#292c53','#7778c2','#eeeeff','#d2c9fb','stars','arcane',true]
 ],
 [
  ['Radiant sunsteel','#65331d','#d8a13b','#fff1a3','#ffb953','sun','holy'],
  ['Molten obsidian','#261c24','#793326','#fff0a1','#ff5727','lava','fire'],
  ['Engraved ancient gold','#523a1b','#b79038','#fff0ab','#fbdd7a','engrave','holy'],
  ['Dragonfire','#5a2024','#ec5727','#fff3b5','#fcb541','fire','fire'],
  ['Hooded royal flame','#542022','#a83e28','#ffd691','#f8bf68','flamecloth','fire',true],
  ['Hooded golden oath','#493219','#987019','#ffdf94','#ffe5a4','brocade','holy',true],
  ['Hooded lava mantle','#2c1e24','#71342b','#ffd484','#ff562b','lava','fire',true]
 ],
 [
  ['Bloodmoon crystal','#381627','#a81548','#ffbdc5','#fd6682','blood','blood'],
  ['Worldbreaker magma','#241827','#68293d','#fff4ae','#ff7840','lava','fire'],
  ['Crimson stellar core','#451a31','#d53b5a','#fff3df','#ff8c98','stars','blood'],
  ['Void ruby','#21172a','#712855','#eaa4e2','#e768a9','void','void'],
  ['Hooded ashes of the oath','#281b24','#722a3b','#ffd18b','#ff6342','lava','fire',true],
  ['Hooded vermilion flame','#4c202c','#b84336','#ffdbc1','#ff9467','flamecloth','fire',true],
  ['Hooded eclipse','#1b172b','#55364f','#eeb6e4','#c86f9e','void','void',true]
 ],
 [
  ['Aesir radiant light','#614724','#dbb950','#ffffd8','#fff4a3','sun','holy'],
  ['Living World Tree','#163c39','#49b99d','#e2ffba','#91f8b9','vine','nature'],
  ['Frozen aurora','#153d55','#53c3cb','#f1fff8','#a7faff','aurora','frost'],
  ['Celestial starfire','#29264c','#877ac9','#fff8ff','#e0baff','stars','holy'],
  ['Hooded crown of dawn','#604722','#ba9342','#fff6c2','#fff2ad','runes','holy',true],
  ['Hooded World Tree','#173f36','#489c7a','#ddffb5','#8aefac','vine','nature',true],
  ['Hooded astral veil','#202746','#6c82bf','#f4f2ff','#dbe6ff','stars','holy',true]
 ]
];
const SKIN_FX={fire:['#b82b25','#ff7130','#ffe29a'],frost:['#4ea5c7','#b3f7ff','#efffff'],arcane:['#7544ae','#d387ed','#fff1ff'],void:['#462852','#a566bb','#edb5ef'],blood:['#912747','#f66280','#ffd0d7'],holy:['#b99348','#ffde76','#fffbd0'],nature:['#408c65','#8bedb1','#eeffd1']};
// Hand-authored reward-only designs, separate from the random tier catalogue.
const GUILD_ART={
 eldrMace:{name:"Seraph’s Benediction • seraph-wing reliquary",dark:'#392d22',mid:'#aa824a',light:'#eae0bb',trim:'#f3d38c',glow:'#e5f5ec',texture:'metal',fx:'holy',hood:false,
  design:{title:'Seraph’s Benediction, gilded winged halo mace',profile:'seraph',width:5.0,reach:1.17,mat:0}},
 eldrCloak:{name:"First Dawn • ivory seraph mantle",dark:'#454951',mid:'#a6a59a',light:'#f1ead5',trim:'#dec184',glow:'#ffedbc',texture:'feather',fx:'holy',hood:true,
  design:{title:'Mantle of the First Dawn',shape:[[-7,0],[-13,1],[-16,5],[-15,10],[-12,15],[-13,20],[-9,18],[-8,23],[-4,20],[-2,25],[0,22],[2,25],[5,20],[8,23],[9,18],[13,20],[12,15],[15,10],[16,5],[13,1],[7,0]],kind:'feather',motif:'seraph',hood:true}},

 hunterBow:{name:"Sunthorn • antler-forged greatbow",dark:'#242a22',mid:'#78633c',light:'#b5b981',trim:'#d0b66e',glow:'#b6d798',texture:'grain',fx:'nature',hood:false,
  design:{title:'Sunthorn antler-forged greatbow',top:[[0,0],[2,-4],[1,-7],[-3,-10],[-2,-13],[-7,-17],[-9,-14]],bottom:[[0,0],[1,5],[-2,8],[-4,12],[-9,15],[-10,12]],width:2,style:'root',detail:'branches'}},
 hunterCloak:{name:"Wildwood • hooded featherleaf mantle",dark:'#202b25',mid:'#4f664b',light:'#84976e',trim:'#b0a169',glow:'#91b17e',texture:'leaf',fx:'nature',hood:true,
  design:{title:'Wildwood featherleaf hood',shape:[[-7,0],[-12,2],[-15,7],[-13,12],[-10,19],[-7,16],[-4,23],[0,20],[4,24],[7,17],[10,20],[13,12],[14,6],[9,1],[6,0]],kind:'feather',motif:'feather',hood:true}},
 thiefDaggers:{name:"Venom • serrated poison-dripping blades",dark:'#1b2926',mid:'#4a6357',light:'#a4bc76',trim:'#826b4a',glow:'#7fd342',texture:'metal',fx:'poison',hood:false,
  design:{title:'Poison-dripping serrated twin daggers',profile:'serrated',width:2.5,reach:1.28,mat:0}},
 thiefCloak:{name:"Nightfire • black hood with proximity fire",dark:'#0b0c10',mid:'#171920',light:'#333139',trim:'#343039',glow:'#e85937',texture:'cloth',fx:'fire',hood:true,
  design:{title:'Nightfire hood, ember-lit edges near enemies',shape:[[-5,0],[-10,2],[-12,7],[-10,13],[-12,20],[-8,22],[-6,18],[-3,24],[1,20],[5,23],[7,18],[10,21],[11,12],[10,5],[6,0]],kind:'ragged',motif:'shadow',hood:true}}
};
const FROSTBOUND_ART={"frost:berserker:epic:weapon":{"dark":"#171e25","mid":"#4b5b62","light":"#a0a9a4","trim":"#878e83","glow":"#67b6c5","name":"Cryptcleaver Twins","hood":false,"fx":"frost","texture":"metal","design":{"title":"Cryptcleaver Twins","profile":"cryptcleaver","width":6.5,"reach":1.02,"mat":0}},"frost:berserker:epic:cloak":{"dark":"#171e25","mid":"#4b5b62","light":"#a0a9a4","trim":"#878e83","glow":"#67b6c5","name":"Gravewolf War Mantle","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Gravewolf War Mantle","shape":[[-7,0],[-13,1],[-15,5],[-13,10],[-11,16],[-11,21],[-8,18],[-5,24],[-2,21],[2,24],[5,20],[9,23],[11,15],[13,9],[15,4],[12,1],[7,0]],"kind":"fur","motif":"wolf","hood":true}},"frost:berserker:legendary:weapon":{"dark":"#101c26","mid":"#385365","light":"#9cb5bf","trim":"#beb69e","glow":"#a2e6ed","name":"Skullwinter, the Jötun Breakers","hood":false,"fx":"frost","texture":"metal","design":{"title":"Skullwinter, the Jötun Breakers","profile":"jotunbreaker","width":8.0,"reach":0.92,"mat":0}},"frost:berserker:legendary:cloak":{"dark":"#101c26","mid":"#385365","light":"#9cb5bf","trim":"#beb69e","glow":"#a2e6ed","name":"The Dead Jarl’s Shroud","hood":true,"fx":"frost","texture":"cloth","design":{"title":"The Dead Jarl’s Shroud","shape":[[-7,0],[-13,-1],[-17,3],[-15,8],[-12,11],[-13,17],[-11,22],[-8,21],[-6,25],[-3,20],[0,25],[3,21],[6,25],[9,19],[13,21],[12,12],[16,7],[17,3],[12,-1],[7,0]],"kind":"fur","motif":"crown","hood":true}},"frost:archer:epic:weapon":{"dark":"#171e21","mid":"#3f514e","light":"#829b90","trim":"#9a9a83","glow":"#85bfc0","name":"Gravetine Longbow","hood":false,"fx":"frost","texture":"metal","design":{"title":"Gravetine Longbow","top":[[0,0],[2,-4],[1,-7],[-3,-10],[-2,-14],[-7,-16],[-10,-13]],"bottom":[[0,0],[2,4],[-1,8],[-5,11],[-7,16],[-10,13]],"width":2,"style":"bone","detail":"frostAntler"}},"frost:archer:epic:cloak":{"dark":"#171e21","mid":"#3f514e","light":"#829b90","trim":"#9a9a83","glow":"#85bfc0","name":"Barrowstalker’s Mantle","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Barrowstalker’s Mantle","shape":[[-5,0],[-11,1],[-13,6],[-10,10],[-7,17],[-9,22],[-4,19],[-2,24],[2,22],[5,24],[8,17],[12,14],[10,5],[6,0]],"kind":"feather","motif":"arrow","hood":true}},"frost:archer:legendary:weapon":{"dark":"#101b2a","mid":"#344a68","light":"#92a6bc","trim":"#b3b6ac","glow":"#89dddf","name":"Wyrmspine, Bow of the Hollow Hunt","hood":false,"fx":"frost","texture":"metal","design":{"title":"Wyrmspine, Bow of the Hollow Hunt","top":[[0,0],[4,-5],[3,-9],[-1,-13],[-7,-18],[-12,-16],[-9,-13]],"bottom":[[0,0],[4,5],[2,9],[-3,13],[-8,18],[-12,15],[-9,12]],"width":3,"style":"bone","detail":"frostWyrm"}},"frost:archer:legendary:cloak":{"dark":"#101b2a","mid":"#344a68","light":"#92a6bc","trim":"#b3b6ac","glow":"#89dddf","name":"Winter Wraith’s Pinions","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Winter Wraith’s Pinions","shape":[[-6,0],[-13,1],[-16,5],[-12,9],[-15,16],[-10,13],[-12,20],[-7,17],[-7,24],[-3,21],[0,25],[3,20],[7,24],[8,15],[12,20],[11,12],[16,15],[13,5],[7,0]],"kind":"feather","motif":"wings","hood":true}},"frost:templar:epic:weapon":{"dark":"#23232a","mid":"#5a5659","light":"#aca89e","trim":"#9d8869","glow":"#86becd","name":"Bell of the Fallen","hood":false,"fx":"frost","texture":"metal","design":{"title":"Bell of the Fallen","profile":"cryptbell","width":4.7,"reach":1.12,"mat":0}},"frost:templar:epic:cloak":{"dark":"#23232a","mid":"#5a5659","light":"#aca89e","trim":"#9d8869","glow":"#86becd","name":"Sepulchral Aegis","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Sepulchral Aegis","shape":[[-7,0],[-12,2],[-12,6],[-9,12],[-10,21],[-6,23],[0,21],[6,23],[10,21],[9,12],[12,6],[12,2],[7,0]],"kind":"banner","motif":"cross","hood":true}},"frost:templar:legendary:weapon":{"dark":"#19212f","mid":"#4c6878","light":"#a8beca","trim":"#c5c0a2","glow":"#9cdeeb","name":"Pale Bastion, the Ossuary Hammer","hood":false,"fx":"frost","texture":"metal","design":{"title":"Pale Bastion, the Ossuary Hammer","profile":"bastion","width":5.5,"reach":1.03,"mat":0}},"frost:templar:legendary:cloak":{"dark":"#19212f","mid":"#4c6878","light":"#a8beca","trim":"#c5c0a2","glow":"#9cdeeb","name":"The Hollow Order’s Standard","hood":true,"fx":"frost","texture":"cloth","design":{"title":"The Hollow Order’s Standard","shape":[[-6,0],[-13,0],[-15,4],[-12,8],[-11,18],[-9,24],[-4,24],[0,20],[4,24],[9,24],[11,18],[12,8],[15,4],[13,0],[6,0]],"kind":"royal","motif":"shield","hood":true}},"frost:rogue:epic:weapon":{"dark":"#171822","mid":"#423c4d","light":"#8b8d9a","trim":"#787b8b","glow":"#86b9c7","name":"Wraithfang Knives","hood":false,"fx":"frost","texture":"metal","design":{"title":"Wraithfang Knives","profile":"wraithfang","width":2.9,"reach":1.25,"mat":0}},"frost:rogue:epic:cloak":{"dark":"#171822","mid":"#423c4d","light":"#8b8d9a","trim":"#787b8b","glow":"#86b9c7","name":"The Silent Crypt","hood":true,"fx":"frost","texture":"cloth","design":{"title":"The Silent Crypt","shape":[[-5,0],[-10,2],[-11,5],[-8,11],[-11,17],[-7,20],[-4,18],[-4,24],[1,21],[5,24],[6,17],[10,19],[9,9],[10,4],[6,0]],"kind":"ragged","motif":"fang","hood":true}},"frost:rogue:legendary:weapon":{"dark":"#10131f","mid":"#353b57","light":"#8496ac","trim":"#a4a7b0","glow":"#a9ddec","name":"Soulreapers of Niflheim","hood":false,"fx":"frost","texture":"metal","design":{"title":"Soulreapers of Niflheim","profile":"soulreaper","width":3.5,"reach":1.3,"mat":0}},"frost:rogue:legendary:cloak":{"dark":"#10131f","mid":"#353b57","light":"#8496ac","trim":"#a4a7b0","glow":"#a9ddec","name":"Veil of the Unburied","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Veil of the Unburied","shape":[[-5,0],[-11,1],[-13,5],[-9,9],[-11,13],[-8,18],[-9,23],[-5,19],[-2,25],[1,21],[4,24],[7,19],[10,23],[11,13],[9,8],[12,4],[6,0]],"kind":"ragged","motif":"eye","hood":true}},"frost:sorcerer:epic:weapon":{"dark":"#1e2432","mid":"#465776","light":"#a4adc1","trim":"#8e91ab","glow":"#8fbcdf","name":"Staff of the Caged Revenant","hood":false,"fx":"frost","texture":"metal","design":{"title":"Staff of the Caged Revenant","profile":"revenant","width":5.0,"reach":1.08,"mat":0}},"frost:sorcerer:epic:cloak":{"dark":"#1e2432","mid":"#465776","light":"#a4adc1","trim":"#8e91ab","glow":"#8fbcdf","name":"Rimebound Oracle’s Robe","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Rimebound Oracle’s Robe","shape":[[-5,0],[-9,3],[-9,8],[-7,12],[-12,24],[-5,22],[0,25],[5,22],[12,24],[7,12],[9,8],[9,3],[5,0]],"kind":"silk","motif":"rune","hood":true}},"frost:sorcerer:legendary:weapon":{"dark":"#111e34","mid":"#384c77","light":"#9db6d2","trim":"#b0b5ce","glow":"#a3e5f1","name":"Crown of the Last Winter","hood":false,"fx":"frost","texture":"metal","design":{"title":"Crown of the Last Winter","profile":"wintercrown","width":6.0,"reach":1.02,"mat":0}},"frost:sorcerer:legendary:cloak":{"dark":"#111e34","mid":"#384c77","light":"#9db6d2","trim":"#b0b5ce","glow":"#a3e5f1","name":"Mantle of the Fractured Moon","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Mantle of the Fractured Moon","shape":[[-5,0],[-10,1],[-14,5],[-9,9],[-8,14],[-14,21],[-8,20],[-6,25],[-1,22],[4,25],[7,20],[14,21],[8,14],[9,9],[14,5],[10,1],[5,0]],"kind":"astral","motif":"moon","hood":true}},"frost:knight:epic:weapon":{"dark":"#1b262d","mid":"#4b5962","light":"#a5b0b2","trim":"#a49a80","glow":"#82c2ca","name":"Tombguard Greatblade","hood":false,"fx":"frost","texture":"metal","design":{"title":"Tombguard Greatblade","profile":"tombblade","width":3.7,"reach":1.24,"mat":0}},"frost:knight:epic:cloak":{"dark":"#1b262d","mid":"#4b5962","light":"#a5b0b2","trim":"#a49a80","glow":"#82c2ca","name":"Graveguard’s Grief","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Graveguard’s Grief","shape":[[-7,0],[-13,1],[-14,6],[-11,10],[-12,22],[-7,23],[-3,21],[0,24],[3,21],[7,23],[12,22],[11,10],[14,6],[13,1],[7,0]],"kind":"leather","motif":"sword","hood":true}},"frost:knight:legendary:weapon":{"dark":"#101b29","mid":"#344d65","light":"#a2b9c9","trim":"#c0b5a0","glow":"#9de3ed","name":"Dirge of the Crownless","hood":false,"fx":"frost","texture":"metal","design":{"title":"Dirge of the Crownless","profile":"dirgeblade","width":4.3,"reach":1.3,"mat":0}},"frost:knight:legendary:cloak":{"dark":"#101b29","mid":"#344d65","light":"#a2b9c9","trim":"#c0b5a0","glow":"#9de3ed","name":"The Kingless Host’s Mantle","hood":true,"fx":"frost","texture":"cloth","design":{"title":"The Kingless Host’s Mantle","shape":[[-7,0],[-14,0],[-16,4],[-13,8],[-10,14],[-13,22],[-9,24],[-4,22],[0,25],[4,22],[9,24],[13,22],[10,14],[13,8],[16,4],[14,0],[7,0]],"kind":"royal","motif":"crown","hood":true}},"frost:cleric:epic:weapon":{"dark":"#27292b","mid":"#646964","light":"#b0b8ac","trim":"#a69d7d","glow":"#9bc8c6","name":"Mace of the Last Rites","hood":false,"fx":"frost","texture":"metal","design":{"title":"Mace of the Last Rites","profile":"reliquary","width":4.4,"reach":1.13,"mat":0}},"frost:cleric:epic:cloak":{"dark":"#27292b","mid":"#646964","light":"#b0b8ac","trim":"#a69d7d","glow":"#9bc8c6","name":"Pall of the Penitent","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Pall of the Penitent","shape":[[-5,0],[-11,2],[-12,5],[-8,8],[-9,15],[-10,22],[-5,24],[0,22],[5,24],[10,22],[9,15],[8,8],[12,5],[11,2],[5,0]],"kind":"ivory","motif":"cross","hood":true}},"frost:cleric:legendary:weapon":{"dark":"#1d2530","mid":"#566672","light":"#b5c2c7","trim":"#d2c4a6","glow":"#a7e1e6","name":"Ossuary of the Pale Saint","hood":false,"fx":"frost","texture":"metal","design":{"title":"Ossuary of the Pale Saint","profile":"palesaint","width":5.6,"reach":1.06,"mat":0}},"frost:cleric:legendary:cloak":{"dark":"#1d2530","mid":"#566672","light":"#b5c2c7","trim":"#d2c4a6","glow":"#a7e1e6","name":"Fallen Seraph’s Funeral Wings","hood":true,"fx":"frost","texture":"cloth","design":{"title":"Fallen Seraph’s Funeral Wings","shape":[[-6,0],[-12,0],[-17,6],[-13,10],[-15,17],[-10,15],[-12,21],[-7,19],[-5,25],[0,22],[5,25],[7,19],[12,21],[10,15],[15,17],[13,10],[17,6],[12,0],[6,0]],"kind":"feather","motif":"halo","hood":true}}};
function guildSkinArt(d){return d?.elemental?d.elementalArt:d?.frostSet?FROSTBOUND_ART[d.id]:d?.guildSkin?GUILD_ART[d.guildSkin]:null}
function guildCloakThreat(){return !!(player&&current==='dungeon'&&scene?.enemies.some(e=>!e.dead&&dist(e,player)<150&&lineClear(player,e)))}
function skinArt(d){if(guildSkinArt(d))return guildSkinArt(d);if(d.extraStyle)return extraSkinMaterial(d);let [name,dark,mid,light,trim,texture,fx,hood]=SKIN_ART[d.tier][d.variant];return {name,dark,mid,light,trim,texture,fx,hood:!!hood}}
function skinAnimated(d){return !!d&&!!skinArt(d).fx&&d.tier>=2}
function artMix(a,b,t){return a.map((v,i)=>Math.round(v+(b[i]-v)*t))}
function artClamp(v){return Math.max(0,Math.min(1,v))}
function skinHash(x,y,k){let n=Math.imul(x+213,374761393)^Math.imul(y+421,668265263)^Math.imul(k+141,1597334677);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function lavaFissure(x,y,seed){
 // Irregular Voronoi plate boundaries form continuous branching cracks.
 let size=6,gx=Math.floor(x/size),gy=Math.floor(y/size),first=Infinity,second=Infinity,ax=0,ay=0,bx=0,by=0;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){let u=gx+i,v=gy+j,sx=u*size+1+skinHash(u,v,seed)*4,sy=v*size+1+skinHash(v,u,seed+31)*4,dd=(x-sx)**2+(y-sy)**2;
  if(dd<first){second=first;bx=ax;by=ay;first=dd;ax=sx;ay=sy}else if(dd<second){second=dd;bx=sx;by=sy}}
 return (second-first)/(2*Math.max(1,Math.hypot(ax-bx,ay-by)));
}
function artPixel(a,i,d,s,x,y,cloth,tick,edge=false){
 let old=[a[i],a[i+1],a[i+2]],l=(old[0]+old[1]+old[2])/3,shade=artClamp((l-(cloth?23:36))/(cloth?133:185)),dark=colorRGB(s.dark),mid=colorRGB(s.mid),high=colorRGB(s.light),trim=colorRGB(s.trim),classColor=colorRGB(SKIN_CLASS_ACCENTS[d.classId]),tex=s.texture;
 // A shaded material ramp rather than a uniform tint. Cloth receives a subtle
 // class-specific dye; high-tier metal uses its true elemental material.
 if(cloth)mid=artMix(mid,classColor,d.tier>=3?.08:.18);
 let col=shade<.48?artMix(dark,mid,shade/.48):artMix(mid,high,(shade-.48)/.52),noise=skinHash(x,y,d.variant+d.tier*17),m=(x*2+y+d.variant*3)%11;
 let rune=cloth&&skinMotif(d.classId,x-30,y-28),crest=cloth&&Math.abs(x-30)+Math.abs(y-28)<=6&&rune;
 if(tex==='steel'||tex==='metal'||tex==='wood'||tex==='weave'){
  if(edge&&l>92)col=artMix(col,trim,.32);
  if(tex==='wood'&&x%3===0)col=artMix(col,dark,.19);
  if(tex==='weave'&&(x+y)%2===0)col=artMix(col,mid,.14);
  if(crest)col=artMix(col,trim,.52);
 }else if(tex==='frost'||tex==='water'||tex==='crystal'){
  if(edge&&l>80)col=artMix(col,high,.56);
  if((x+y*2)%7===0||noise>.93)col=artMix(col,high,.64);
  if(noise<.15)col=artMix(col,dark,.30);
 }else if(tex==='waves'||tex==='feather'||tex==='brocade'||tex==='engrave'){
  let mark=tex==='waves'?(y+Math.floor(x/3))%6===0:tex==='feather'?(y+Math.abs(x-30))%6===0:((x+y)%6===0&&(x-y+70)%3===0);
  if(crest||mark)col=artMix(col,trim,.60);
  if(edge&&l>57)col=artMix(col,trim,d.tier>=3?.82:.50);
 }else if(tex==='lava'){
  // Dark volcanic plates form an irregular branching network of hot fissures.
  let fissure=lavaFissure(x,y,d.variant+d.tier*7);
  col=artMix(dark,mid,shade*.54);if(fissure<.55)col=artMix(trim,high,.48+.18*Math.sin(tick*1.57+x*.42));else if(fissure<1.25)col=artMix(col,trim,.36);else if(noise>.86)col=artMix(col,mid,.55);
  if(edge&&l>110&&fissure<1.8)col=artMix(col,trim,.30);
 }else if(tex==='fire'||tex==='flamecloth'){
  let tongue=(x+Math.floor(y/3)+d.variant)%5===0||noise>.90;
  if(cloth){let height=5+Math.round(skinHash(Math.floor((x+1)/3),0,d.variant)*8),rise=40-height;
   col=artMix(dark,mid,shade*.8);if(y>=rise)col=artMix(col,trim,.46+.4*artClamp((y-rise)/height));if(y>=rise+3&&tongue)col=artMix(trim,high,.58);if(y>=39&&tongue)col=artMix(trim,high,.85)}
  else{col=artMix(dark,mid,.36+shade*.58);if(tongue||edge&&l>100)col=artMix(trim,high,.45+.22*Math.sin(tick*1.57+x))}
 }else if(tex==='void'){
  col=artMix(dark,mid,shade*.9);if(edge&&l>55||noise>.91||crest)col=artMix(col,trim,.73);if(noise>.98)col=high;
 }else if(tex==='blood'){
  col=artMix(dark,mid,shade);if(m<2||edge&&l>80)col=artMix(trim,high,.4);if(noise>.92)col=high;
 }else if(tex==='sun'||tex==='runes'){
  let etched=cloth?crest||x%7===0&&y%4===0:(m===0||m===1&&noise>.5);
  if(etched||edge&&l>66)col=artMix(trim,high,.55+.18*Math.sin(tick*1.57+x));else col=artMix(col,mid,.14);
 }else if(tex==='stars'){
  col=artMix(dark,mid,shade*.92);if(crest||noise>.94||edge&&l>99)col=artMix(trim,high,.68);if(noise>.985)col=high;
 }else if(tex==='vine'){
  let stem=(x+Math.floor(y/3))%7===0,leaf=(x+y*2)%7===1;if(stem||leaf||crest||edge&&l>100)col=artMix(trim,high,leaf?.32:.55);else col=artMix(col,mid,.15);
 }else if(tex==='aurora'){
  let t=.5+.5*Math.sin(x*.48+y*.37+tick*.53);col=artMix(col,artMix(trim,high,t),edge?.65:.26+t*.28);
 }
 if(cloth&&d.tier>=2&&crest)col=artMix(col,trim,.55);
 let blend=d.tier===0?.77:d.tier===1?.86:.94;
 for(let k=0;k<3;k++)a[i+k]=Math.round(old[k]*(1-blend)+col[k]*blend);
}
// Native head anchors for front, side and back, each idle/walk then attack.
// Existing walk frames share their upper body, so fitted hoods do not jitter.
const HOOD_ANCHORS={
 berserker:[[31,11],[28,11],[32,11],[32,13],[29,10],[27,15]],
 archer:[[28,10],[30,11],[31,10],[31,12],[29,11],[29,13]],
 templar:[[30,10],[33,11],[31,11],[32,13],[29,10],[32,13]],
 rogue:[[29,10],[33,14],[32,11],[35,14],[29,10],[35,13]],
 sorcerer:[[31,11],[32,12],[31,11],[33,14],[30,11],[32,15]],
 knight:[[29,6],[31,8],[31,10],[32,13],[29,8],[29,11]],
 cleric:[[30,10],[32,12],[31,11],[34,15],[29,10],[31,14]]
};
function inPoly(px,py,points){let hit=false;for(let i=0,j=points.length-1;i<points.length;j=i++){let a=points[i],b=points[j];if((a[1]>py)!==(b[1]>py)&&px<(b[0]-a[0])*(py-a[1])/(b[1]-a[1])+a[0])hit=!hit}return hit}
function writeArt(a,w,h,x,y,col,alpha=255){if(x<0||y<0||x>=w||y>=h)return;let i=(y*w+x)*4;a[i]=col[0];a[i+1]=col[1];a[i+2]=col[2];a[i+3]=alpha}
function drawFittedHood(a,raw,d,s,pose,tick,weaponMask){
 let [cx,top]=HOOD_ANCHORS[d.classId][pose],bank=Math.floor(pose/2),front=bank===0,side=bank===1;
 // Hood perimeter deliberately hugs the head rather than sitting on top as
 // a second sprite. Front and side have a cutout showing the original face.
 const pointed=d.tier>=3&&(d.variant!==5||d.tier===5),p=d.variant===6?1:0,peak=pointed?(d.tier>=4&&d.variant===6?-4:-3):-1,spread=d.variant===4?1:d.variant===5?-1:0,tail=d.variant===6&&d.tier>=3?1:0;
 let outer=[[-1,peak],[-5,0],[-7,4],[-8-spread,8],[-7-spread,12],[-5-spread,14+tail],[5+(side?1:0)+spread,14+tail],[7+spread,11],[7,5],[4+p,1],[1,peak]];
 let opening=front?[[-3,4],[2,4],[4,6],[4,10],[3,15],[-3,15],[-4,10],[-4,6]]:side?[[2,4],[7,4],[9,9],[7,15],[0,15],[1,10]]:null;
 let outerAt=(x,y)=>inPoly(x-cx+.5,y-top+.5,outer),openAt=(x,y)=>opening&&inPoly(x-cx+.5,y-top+.5,opening),dark=colorRGB(s.dark),mid=colorRGB(s.mid),light=colorRGB(s.light),trim=colorRGB(s.trim);
 for(let y=top+peak-1;y<=top+15;y++)for(let x=cx-9;x<=cx+9;x++){
  if(x<0||x>=60||y<0||y>=46||!outerAt(x,y)||openAt(x,y))continue;let i=(y*60+x)*4;
  if(weaponMask?.[y*60+x]&&raw[i+3]>0)continue;
  // Do not cover a protruding weapon above the crown in the raised-attack
  // frames. The exact front face cutout and visible beard are kept intact.
  if(y<top+2&&raw[i+3]>180&&Math.abs(x-cx)>4&&weaponPixel(d.classId,pose,x,y,raw[i],raw[i+1],raw[i+2]))continue;
  let edge=!outerAt(x-1,y)||!outerAt(x+1,y)||!outerAt(x,y-1)||!outerAt(x,y+1),rim=openAt(x-1,y)||openAt(x+1,y)||openAt(x,y-1)||openAt(x,y+1);
  let dx=Math.abs(x-cx),sh=.62-(dx/10)+(top+9-y)*.017,col=edge?artMix(dark,[16,17,24],.45):artMix(dark,mid,artClamp(sh+.26));
  if(!edge&&y<top+4)col=artMix(col,light,.15);if(rim)col=artMix(mid,trim,d.tier>=3?.72:.46);
  if(bank===2&&!edge&&x===cx&&y>=top+3&&y<top+10)col=artMix(mid,dark,.45);
  if(d.tier>=2&&!edge&&!rim&&skinHash(x-cx,y-top,d.variant)>.94)col=artMix(col,trim,.55);
  if(d.tier>=3&&!edge&&bank===2&&y>=top+9&&(x===cx-4||x===cx+4))col=artMix(col,trim,.40);
  if(d.tier>=4&&!edge&&bank===2&&y===top+4&&Math.abs(x-cx)<=1)col=artMix(mid,trim,.55);
  writeArt(a,60,46,x,y,col);
 }
}
// Remove a small section of cloak hem on jagged or split silhouettes,
// revealing the original underlying animation rather than a flat cutout.
function shapeCape(a,base,mask,d){
 if(!base||d.tier<3)return;
 for(let x=0;x<60;x++){let ys=[];for(let y=29;y<46;y++)if(mask[y*60+x])ys.push(y);if(!ys.length)continue;let end=ys[ys.length-1];
  let trim=d.variant===6?((x+3)%5===0?3:(x%3===0?1:0)):d.tier===4&&d.variant===4?((x%4===0)?2:0):d.tier===5&&d.variant===5&&Math.abs(x-30)<2?3:0;
  for(let k=0;k<trim;k++){let y=end-k;if(y<29||!mask[y*60+x])continue;let i=(y*60+x)*4;for(let j=0;j<4;j++)a[i+j]=base[i+j];mask[y*60+x]=0}
 }
}
function artMaskEdge(mask,w,h,x,y){return x===0||y===0||x===w-1||y===h-1||!mask[y*w+x-1]||!mask[y*w+x+1]||!mask[(y-1)*w+x]||!mask[(y+1)*w+x]}
function emitAttachedFx(a,mask,w,h,s,d,tick,cloth){
 if(!s.fx||d.tier<2)return;
 let pal=SKIN_FX[s.fx].map(colorRGB),limit=d.tier===2?3:d.tier===3?7:d.tier===4?10:12,count=0;
 // Fixed pixel budget and deterministic phases. Effects hug the silhouette
 // and never create a second large glow or obscure combat telegraphs.
 for(let y=1;y<h-1&&count<limit;y++)for(let x=1;x<w-1&&count<limit;x++){
  if(!mask[y*w+x]||!artMaskEdge(mask,w,h,x,y)||cloth&&y<h*.60)continue;
  if(skinHash(x,y,tick*13+d.tier*71+d.variant)<(cloth?.89:.82))continue;
  let candidates=[[x,y-1],[x-1,y],[x+1,y],[x,y+1]];
  let p=candidates.find(([xx,yy])=>!mask[yy*w+xx]&&a[(yy*w+xx)*4+3]<25);if(!p)continue;
  let [xx,yy]=p;writeArt(a,w,h,xx,yy,pal[(x+y+tick)%3],210);count++;
  if((s.fx==='fire'||s.fx==='holy')&&count<limit&&skinHash(x,y,tick+15)>.58&&yy>0&&a[((yy-1)*w+xx)*4+3]<20){writeArt(a,w,h,xx,yy-1,pal[0],135);count++}
 }
}
function applyRaritySkin(data,plain,n,row,weapon,cloak,raw=data.data,tick=0){
 let a=data.data,base=plain?.data,bank=Math.floor(row%30/10),pose=bank*2+(row%10===9?1:0),id=CLASSES[n].id,wm=new Uint8Array(60*46),cm=new Uint8Array(60*46),ws=weapon&&skinArt(weapon),cs=cloak&&skinArt(cloak);
 for(let y=0;y<46;y++)for(let x=0;x<60;x++){let j=y*60+x,i=j*4;if(raw[i+3]<140)continue;let r=raw[i],g=raw[i+1],b=raw[i+2];
  let cape=!!(cloak&&base&&y>=17&&y<=42&&(base[i+3]<140||Math.abs(r-base[i])+Math.abs(g-base[i+1])+Math.abs(b-base[i+2])>24));
  if(cape)cm[j]=1;else if(weapon&&weaponPixel(id,pose,x,y,r,g,b))wm[j]=1;
 }
 if(cloak&&bank===2)shapeCape(a,base,cm,cloak);
 for(let y=0;y<46;y++)for(let x=0;x<60;x++){let j=y*60+x,i=j*4,cloth=cm[j],d=cloth?cloak:wm[j]?weapon:null;if(!d)continue;let s=cloth?cs:ws;
  if((raw[i]+raw[i+1]+raw[i+2])/3<29)continue;
  a[i]=raw[i];a[i+1]=raw[i+1];a[i+2]=raw[i+2];artPixel(a,i,d,s,x,y,!!cloth,tick,artMaskEdge(cloth?cm:wm,60,46,x,y));
 }
 if(cloak&&cs.hood)drawFittedHood(a,raw,cloak,cs,pose,tick,wm);
 if(weapon)emitAttachedFx(a,wm,60,46,ws,weapon,tick,false);
 if(cloak)emitAttachedFx(a,cm,60,46,cs,cloak,tick,true);
}
// Inventory icon uses the same material treatment as the world sprite,
// including the distinctive hood silhouette and short, attached effects.
function rarityIconFinish(c,d){
 let s=skinArt(d),data=c.getImageData(0,0,32,32),a=data.data,m=new Uint8Array(32*32),cloth=d.slot==='Cloak skin';
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){let i=(y*32+x)*4;if(a[i+3]<150||x>=25&&y>=26)continue;let l=(a[i]+a[i+1]+a[i+2])/3;if(l<42)continue;m[y*32+x]=1}
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){let i=(y*32+x)*4;if(!m[y*32+x])continue;artPixel(a,i,d,s,x+(cloth?14:0),y+(cloth?8:0),cloth,1,artMaskEdge(m,32,32,x,y))}
 emitAttachedFx(a,m,32,32,s,d,1,cloth);c.putImageData(data,0,0);
 if(cloth&&s.hood){let P=(p,col)=>pp(c,p,col),R=(x,y,w,h,col)=>rect(c,x,y,w,h,col);P([[16,0],[11,2],[8,7],[8,10],[12,13],[20,13],[24,10],[24,7],[21,2]],s.dark);P([[16,1],[12,3],[10,7],[11,10],[13,11],[19,11],[22,9],[22,7],[20,3]],s.mid);P([[16,3],[13,5],[12,9],[14,11],[18,11],[20,9],[19,5]],'#1c1b25');R(15,3,2,1,s.light);R(11,8,1,2,s.trim);R(20,8,1,2,s.trim)}
}

function extraSkinMaterial(d){
 let [name,_,__,___,____,texture,oldFx,hood]=SKIN_ART[d.tier][d.variant],rgb=colorRGB(d.color),shade=(to,a)=>'#'+rgb.map((n,i)=>Math.round(n*(1-a)+to[i]*a).toString(16).padStart(2,'0')).join(''),fx=d.rarity>=7?['fire','frost','nature','void','holy','arcane','blood'][((d.rarity+d.variant)%7)]:oldFx;
 return {name:d.name,dark:shade([16,16,22],.78),mid:shade([30,32,35],.23),light:shade([229,220,199],.26),trim:shade([211,180,114],.38),glow:shade([255,237,191],.4),texture,fx,hood:d.slot==='Cloak skin'&&(d.rarity>=9||!!hood)}
}
