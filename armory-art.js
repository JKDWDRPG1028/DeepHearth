"use strict";
// The six-class armory. Original local silhouettes, palettes and hand/weapon
// anchors; the approved Archer renderer and underlying character rig are retained.
// Each row is an independent named design: [title, head/blade profile, width,
// reach, secondary trim index]. Profiles are sculpted at native pixel resolution.
const ARMORY_WEAPONS={
berserker:[
 ['Hearthsplitter hatchets','beard',4,1,0],['Copper raider axes','wedge',4.5,1,1],['Pinewood bone axes','hook',3.8,.92,2],['Bronze double-bit axes','double',4.8,1,3],
 ['Icefang cleavers','crescent',5,1.05,4],['Seawolf boarding axes','hook',4.5,1.08,5],['Moonsteel broad axes','broad',5.3,1.03,6],['Sapphire runed pickaxes','pick',4.7,1.12,7],
 ['Amethyst shard axes','crystal',4.8,1.08,8],['Dusk executioners','beard',5.3,1.1,9],['Witchfire twin sickles','sickle',5,1.12,10],['Nightsteel falcon axes','wing',5.3,1.06,11],
 ['Sunforge royal axes','double',5.4,1.15,12],['Embervein splitters','fracture',5,1.15,13],['Golden ram horns','ram',5.2,1.09,14],['Drake-tooth axes','fang',5.2,1.13,15],
 ['Bloodmoon scythes','sickle',5.7,1.19,16],['Worldbreaker cleavers','broad',5.6,1.17,17],['Crimson star hatchets','star',5.4,1.1,18],['Voidbite hooked axes','fracture',5.1,1.23,19],
 ['Aesir winged axes','wing',5.6,1.2,20],['World Tree root axes','ram',5.4,1.14,21],['Aurora prism axes','crystal',5.4,1.18,22],['Celestial eclipse axes','crescent',5.9,1.19,23]
],
templar:[
 ['Ashen sledge','block',3.9,1,0],['Copper ward hammer','bell',3.6,1.06,1],['Ironwood mallet','barrel',4.2,.95,2],['Bronze flanged hammer','flange',4.3,1,3],
 ['Glacier anvil','anvil',4.6,1.02,4],['Seastone anchor hammer','anchor',4.4,1.07,5],['Moonstone judgment','octa',4.1,1.08,6],['Sapphire cathedral hammer','tower',4.3,1.1,7],
 ['Amethyst relic maul','crystal',4.5,1.08,8],['Dusk iron gavel','gavel',4.6,1.06,9],['Witchfire sigil hammer','ring',4.4,1.05,10],['Nightsteel spire','spike',4.1,1.13,11],
 ['Sunforged sentinel','wing',4.7,1.14,12],['Obsidian furnace maul','forge',4.7,1.08,13],['Ancient oath-hammer','tower',4.9,1.1,14],['Dragonhead warhammer','beast',4.8,1.12,15],
 ['Bloodstone skull hammer','skull',4.6,1.13,16],['Worldbreaker siege maul','anvil',5.1,1.12,17],['Crimson star of judgment','star',4.8,1.14,18],['Void relic hammer','fracture',4.9,1.16,19],
 ['Aesir temple hammer','wing',5,1.14,20],['World Tree root maul','root',4.8,1.18,21],['Aurora prism verdict','crystal',5,1.14,22],['Celestial crown hammer','crown',4.9,1.19,23]
],
rogue:[
 ['Ash-iron boot knives','needle',1.45,.94,0],['Copper curved knives','curve',1.8,1.02,1],['Pinewood bone dirks','fang',1.65,1.01,2],['Bronze leaf daggers','leaf',2,1,3],
 ['Glacier stilettos','needle',2.0,1.22,4],['Seaborn kris','wave',1.9,1.09,5],['Moonstone crescent knives','curve',2.1,1.07,6],['Sapphire punch-blades','claw',2.2,1.04,7],
 ['Amethyst shard daggers','crystal',2.0,1.16,8],['Duskforged assassin dirks','serrated',1.9,1.1,9],['Witchfire hooked blades','hook',2.3,1.10,10],['Night crystal kunai','diamond',2.15,1.04,11],
 ['Sunforge wing daggers','wing',2.25,1.12,12],['Emberheart serrated knives','fracture',2.25,1.12,13],['Golden ritual dirks','leaf',2.2,1.16,14],['Dragonfang blades','fang',2.5,1.13,15],
 ['Bloodmoon talons','claw',2.35,1.2,16],['Worldbreaker cleaving knives','cleaver',2.6,1.15,17],['Crimson star daggers','starblade',2.75,1.17,18],['Void ruby karambits','hook',2.55,1.18,19],
 ['Aesir winged stilettos','wing',2.4,1.23,20],['World Tree thorn knives','serrated',2.2,1.23,21],['Aurora prism daggers','crystal',2.5,1.22,22],['Celestial double-point blades','fork',2.7,1.24,23]
],
sorcerer:[
 ['Ashwood iron rod','orb',3.1,1,0],['Copper coil staff','coil',3.3,1.02,1],['Pinewood antler staff','antler',3.6,1.03,2],['Bronze lantern staff','lantern',3.1,1.06,3],
 ['Glacier shard staff','crystal',3.7,1.08,4],['Seaborn serpent rod','serpent',3.9,1.06,5],['Moonstone crescent scepter','moon',4.0,1.04,6],['Sapphire gyroscope','ring',3.8,1.04,7],
 ['Amethyst fractured staff','fracture',4.0,1.08,8],['Duskforged raven staff','wing',4.1,1.05,9],['Witchfire brazier staff','brazier',4.0,1.07,10],['Night crystal spire','spire',3.8,1.10,11],
 ['Sunforged halo scepter','sun',4.1,1.08,12],['Emberheart coal staff','forge',4.0,1.11,13],['Ancient golden reliquary','tower',3.9,1.1,14],['Dragonfire jaw staff','beast',4.4,1.08,15],
 ['Bloodmoon crescent staff','moon',4.4,1.11,16],['Worldbreaker gravity well','ring',4.5,1.1,17],['Crimson star astrolabe','star',4.2,1.1,18],['Void ruby floating shards','fracture',4.5,1.12,19],
 ['Aesir crowned staff','crown',4.5,1.11,20],['Living World Tree branch','root',4.4,1.12,21],['Aurora prism staff','spire',4.2,1.15,22],['Celestial orbital staff','orbit',4.6,1.12,23]
],
knight:[
 ['Ash-iron greatblade','straight',2.2,1,0],['Coppervein executioner','cleaver',2.5,.96,1],['Pinehart leaf greatsword','leaf',2.4,1,2],['Old bronze flamberge','wave',2.5,1.02,3],
 ['Glacier two-handed estoc','needle',1.9,1.12,4],['Seaborn curved warblade','curve',2.6,1.08,5],['Moonstone claymore','straight',2.7,1.09,6],['Sapphire diamond greatsword','diamond',2.7,1.08,7],
 ['Amethyst crystal blade','crystal',2.7,1.10,8],['Duskforged serrated blade','serrated',2.7,1.07,9],['Witchfire falchion','hook',2.9,1.08,10],['Nightsteel axe-sword','cleaver',3,1.11,11],
 ['Sunforged winged oathblade','wing',2.9,1.13,12],['Emberheart riven sword','fracture',3,1.10,13],['Ancient gold zweihander','wave',3,1.14,14],['Dragonfang greatblade','fang',3.1,1.13,15],
 ['Bloodmoon executioner','cleaver',3.2,1.15,16],['Worldbreaker slab sword','slab',3.4,1.11,17],['Crimson star crusader','diamond',3.1,1.17,18],['Void ruby split sword','fork',3,1.16,19],
 ['Aesir winged greatsword','wing',3.2,1.16,20],['World Tree thornblade','serrated',3.1,1.18,21],['Aurora prism greatsword','crystal',3.3,1.15,22],['Celestial twin-tip blade','fork',3.35,1.18,23]
],
cleric:[
 ['Ash-iron pilgrim club','barrel',3.3,1,0],['Copper spiked morningstar','star',3.5,1.0,1],['Pinewood bone mace','root',3.3,.97,2],['Bronze flanged priest mace','flange',3.5,1.03,3],
 ['Glacier reliquary mace','crystal',3.6,1.06,4],['Seaborn shell mace','bell',3.7,1.03,5],['Moonstone censer','orb',3.5,1.05,6],['Sapphire sanctuary mace','lantern',3.6,1.05,7],
 ['Amethyst holy geode','crystal',3.9,1.11,8],['Duskforged penance mace','spike',3.8,1.05,9],['Witchfire incense censer','brazier',3.8,1.07,10],['Night altar mace','tower',3.8,1.08,11],
 ['Sunforged dawn mace','sun',4,1.1,12],['Emberheart holy furnace','forge',3.9,1.08,13],['Golden sanctuary relic','crown',4.0,1.09,14],['Dragonfire wing mace','wing',4.1,1.1,15],
 ['Bloodmoon thornstar','star',4.1,1.14,16],['Worldbreaker bell of penance','bell',4.2,1.13,17],['Crimson reliquary of hope','lantern',4.1,1.12,18],['Void ruby censer','fracture',4.2,1.13,19],
 ['Aesir radiant sun mace','sun',4.3,1.13,20],['World Tree root reliquary','root',4.2,1.13,21],['Aurora crystal holy mace','spire',4.3,1.13,22],['Celestial halo of mercy','orbit',4.3,1.16,23]
]};
// [design name, cut/texture archetype, width, hem depth, asymmetry, dye]
// Each garment has independently chosen drape and cut parameters, not a single
// fixed cape silhouette. The original 12 hooded slots stay hooded in every class.
const ARMORY_CLOAKS={
berserker:[
 ['Wolfhide shoulder pelt',0,1.14,1.15,-1,0],['Pine hunter warhide',1,1.03,.91,1,1],['Stormhide battle tails',2,1.14,.94,-1,2],
 ['Seawolf raider cloak',3,1.11,.96,1,3],['Raven war chief cowl',4,1.13,1.08,-1,4],['Silver stitched wolf mantle',5,1.18,.9,0,5],
 ['Amethyst oath of blood',6,1.13,.91,1,6],['Dusk battle shroud',7,1.06,1.02,-2,7],['Night raider mooncloak',8,1.12,.98,1,8],
 ['Flameborne war chief',9,1.16,1.02,-1,9],['Gold-banded chieftain pelt',10,1.15,.94,1,10],['Blackened forge warcloak',11,1.10,1.04,-2,11],
 ['Charred raider hide',12,1.15,1.08,1,12],['Vermilion firebird war mantle',13,1.15,.96,-2,13],['Eclipse battle tails',14,1.15,1.01,2,14],
 ['Ivory bear king mantle',15,1.18,.94,1,15],['World Tree beast-hide cloak',16,1.10,1.04,-1,16],['Astral war chief tails',17,1.13,1.05,1,17]
],
templar:[
 ['Weathered sentinel mantle',0,.93,1.11,0,2],['Oakguard tabard cape',1,.96,1.02,-1,1],['Storm watch cloak',2,1.02,1.03,0,2],
 ['Tidewatch guard cape',3,.99,1.08,-1,3],['Ravencrest guardian hood',4,.94,.98,0,4],['Silver oath mantle',5,1.05,1.07,0,5],
 ['Violet temple banner',6,.98,1.07,0,6],['Dusk vigil cloak',7,.97,1.02,-1,7],['Starveil watch cloak',8,.96,1.08,0,8],
 ['Sunfire sentinel regalia',9,1.00,1.08,0,9],['Golden oath keeper',10,1.02,1.09,0,10],['Bloodamber bastion cloak',11,.96,1.09,0,11],
 ['Oath of ash tabard',12,.94,1.06,1,12],['Phoenix guardian mantle',13,.99,1.11,0,13],['Eclipse sentinel tabard',14,.93,1.11,0,14],
 ['Dawn temple herald',15,1.05,1.11,0,15],['World Tree ward cloak',16,.96,1.11,1,16],['Astral oath banner',17,.90,1.11,0,17]
],
rogue:[
 ['Weathered pickpocket mantle',0,.80,.86,-1,0],['Moss alley cloak',1,.87,.87,-2,1],['Split stormhide skulker',2,.86,.94,2,2],
 ['Tidewoven smuggler cloak',3,.84,.93,2,3],['Raven assassin cowl',4,.82,.99,-2,4],['Silverthread cutpurse tails',5,.79,1.02,1,5],
 ['Violet silent oath',6,.86,.98,-2,6],['Dusk hidden blade shroud',7,.86,1.05,-3,7],['Starveil night thief cloak',8,.81,1.02,2,8],
 ['Flame-shadow infiltrator',9,.82,1.02,-2,9],['Gilded guildmaster cloak',10,.87,1.01,1,10],['Sootweave ash stalker',11,.86,.99,-3,11],
 ['Shredded wraith cloak',12,.88,1.07,-3,12],['Vermilion dusk feather cloak',13,.81,1.04,2,13],['Eclipse thief tails',14,.83,1.05,-2,14],
 ['Ivory silent executioner',15,.84,.99,1,15],['World Tree thorn shroud',16,.83,1.02,-3,16],['Astral shadow tendrils',17,.83,1.08,2,17]
],
sorcerer:[
 ['Ashwoven apprentice mantle',0,.96,1.17,1,0],['Moss runescribe cloak',1,.89,1.08,0,1],['Stormhide spell tails',2,.94,1.08,-1,2],
 ['Tidewoven stormseer',3,.95,1.10,1,3],['Raven oracle cowl',4,.93,1.15,1,4],['Silverthread scholar mantle',5,.96,1.14,-1,5],
 ['Violet rune archmage',6,.91,1.14,0,6],['Dusk forbidden grimoire cloak',7,.91,1.11,2,7],['Starveil night oracle',8,.96,1.16,0,8],
 ['Royal flame spellmantle',9,.93,1.14,1,9],['Golden knot magus regalia',10,.93,1.13,0,10],['Bloodamber pyromancer cloak',11,.93,1.15,-1,11],
 ['Ash of the elder mystic',12,.89,1.16,2,12],['Vermilion phoenix oracle',13,.91,1.16,-1,13],['Eclipse arcanist tails',14,.91,1.17,1,14],
 ['Dawn celestial archmage',15,.93,1.17,-1,15],['World Tree runeweaver',16,.91,1.16,1,16],['Astral star-reader vestment',17,.93,1.19,0,17]
],
knight:[
 ['Ironwatch fur mantle',0,1.05,1.02,0,0],['Moss border warden',1,1.03,1.07,0,1],['Stormhide knight cloak',2,1.06,1.06,-1,2],
 ['Tidewoven knight errant cape',3,1.06,1.04,0,3],['Raven iron guard hood',4,1.04,1.03,1,4],['Silverthread sworn cape',5,1.08,1.03,0,5],
 ['Violet order warbanner',6,1.05,1.09,0,6],['Dusk knight exile',7,1.04,1.08,-1,7],['Starveil knight champion cloak',8,1.05,1.07,0,8],
 ['Royal flame marshal',9,1.07,1.08,-1,9],['Golden knight commander',10,1.08,1.07,0,10],['Bloodamber iron cloak',11,1.07,1.06,-1,11],
 ['Oath of ash fallen knight',12,1.07,1.1,-2,12],['Vermilion dragon guard',13,1.07,1.08,1,13],['Eclipse deathguard cape',14,1.04,1.10,-1,14],
 ['Ivory kingguard mantle',15,1.09,1.10,0,15],['World Tree rune knight',16,1.05,1.09,-1,16],['Astral starforged knight',17,1.06,1.10,1,17]
],
cleric:[
 ['Ashwoven pilgrim mantle',0,.87,1.02,0,0],['Moss temple herbalist',1,.91,1.03,1,1],['Stormhide wandering priest',2,.9,1.09,0,2],
 ['Tidewoven shrine cloak',3,.93,1.02,0,3],['Ravencrest funeral cowl',4,.90,1.05,-1,4],['Silverthread sanctum mantle',5,.92,1.12,0,5],
 ['Violet oath reliquary cape',6,.92,1.12,0,6],['Dusk penitent shroud',7,.9,1.08,-1,7],['Starveil sacred vestment',8,.92,1.12,0,8],
 ['Royal flame dawn priest',9,.94,1.12,0,9],['Golden knot hierophant',10,.95,1.14,0,10],['Bloodamber martyr cloak',11,.94,1.12,1,11],
 ['Ashen sacred penitent',12,.91,1.12,-1,12],['Vermilion phoenix healer',13,.95,1.13,0,13],['Eclipse silent abbott',14,.94,1.14,0,14],
 ['Crown of dawn high priest',15,.98,1.15,0,15],['World Tree sanctuary cloak',16,.93,1.13,0,16],['Astral vestment of mercy',17,.95,1.15,0,17]
]};
// Fit the drape of the pattern to the anatomy of each class. Offsets in a
// given garment are different for shoulder, middle and hem.
function armoryDesign(d){
 if(guildSkinArt(d))return guildSkinArt(d).design;
 if(d.slot==='Weapon skin'){let [title,profile,width,reach,mat]=ARMORY_WEAPONS[d.classId][d.tier*4+d.variant];return {title,profile,width,reach,mat}}
 let [title,c,w,l,asym,mat]=ARMORY_CLOAKS[d.classId][d.tier*3+d.variant-4],q=ARCHER_CAPES[c];
 let shape=q.shape.map(([u,v],i)=>{
  let y=Math.min(24,v*l);let x=u*w+asym*Math.pow(Math.max(0,v)/24,1.7);
  let ratio=Math.max(0,v)/24,variation=d.variant-5;
  if(d.classId==='berserker'){x*=v<9?1.13:1.0; if(v>8&&i%3===0)y-=1.0+Math.abs(variation)*.5}
  if(d.classId==='templar'){x*=v<9?.92:1.04;if(v>17)y=Math.min(24,21.5+variation*.7+(i%3)*.55)}
  if(d.classId==='rogue'){x*=v<8?.89:1.06;if(v>12&&i%2===0)y-=2.7+Math.abs(variation)*.6}
  if(d.classId==='sorcerer'){x*=v<8?.84:1.08;if(v>15)y=Math.min(24,y+.65)}
  if(d.classId==='knight'){x*=v<9?1.13:1.02;if(v>16&&i%3===0)y=Math.min(24,y-.75)}
  if(d.classId==='cleric'){x*=v<8?.9:1.02;if(v>16&&i%4===0)y-=.9}
  // Tail notches and shoulder line intentionally tailored per class.
  if(v>12&&((i+d.variant+d.tier)%5===0))y-=.7+(d.classId==='rogue'?1.05:.25);
  if(v<6&&d.classId==='templar')x*=1.07;
  if(v<6&&d.classId==='knight')x*=1.09;
  if(v>15&&d.classId==='sorcerer')x*=1.05;
  return [x,y]
 });
 return {...q,title,shape,mat,hood:skinArt(d).hood}
}
const ARMORY_DYES={
 berserker:['#72513e','#a27c54','#896449'],templar:['#536276','#a99a71','#77818a'],
 rogue:['#4d4857','#897a65','#666172'],sorcerer:['#535f7c','#a29b83','#777c9b'],
 knight:['#736457','#a29176','#8d989d'],cleric:['#817358','#b2a280','#986a49']
};
const ARMORY_CLOTH_COLOR={
 berserker:[['#6a4936','#a18760'],['#515044','#a09876'],['#6b4141','#a9906f'],['#8a5140','#c09b6b'],['#753d39','#a99575'],['#595b3c','#b5ab82']],
 templar:[['#4c5266','#a69a7b'],['#4c6278','#b7b3a0'],['#3d4a67','#beb49b'],['#4f4b64','#c1a26d'],['#4b474f','#a6a79e'],['#5a6a7a','#c7bd9b']],
 rogue:[['#3d4140','#7e6a5a'],['#303d42','#828779'],['#423345','#8d828a'],['#46322e','#947454'],['#3d2635','#92746f'],['#465343','#9c997a']],
 sorcerer:[['#515b6d','#8e826d'],['#3c6378','#b4aca1'],['#55416f','#a89cc4'],['#73534f','#b8a276'],['#55405b','#aa95ad'],['#465e7a','#b4b9d1']],
 knight:[['#655449','#a38e70'],['#53565f','#a69c8a'],['#5f3e45','#ac9a85'],['#823f37','#b9a170'],['#554045','#a9a398'],['#495e66','#c4af83']],
 cleric:[['#84745b','#bcaa86'],['#8c927f','#c1b99d'],['#82708c','#c3b490'],['#936d4e','#ccb077'],['#7a6656','#c9b58e'],['#98907c','#d5c395']]
};
function armoryMaterial(d){
 if(guildSkinArt(d))return guildSkinArt(d);if(d.extraStyle)return extraSkinMaterial(d);
 let q=armoryDesign(d),p=(d.slot==='Weapon skin'?ARCHER_WEAPON_MATERIALS:ARCHER_CLOAK_MATERIALS)[q.mat],dy=ARMORY_DYES[d.classId],cloth=d.slot==='Cloak skin';
 let shade=(hex,tone,amt)=>'#'+artMix(colorRGB(hex),colorRGB(tone),amt).map(n=>n.toString(16).padStart(2,'0')).join('');
 let co=ARMORY_CLOTH_COLOR[d.classId][d.tier],mix=cloth?(d.variant===6?.44:.59):.12;
 return {dark:cloth?shade(p[0],co[0],.12):p[0],mid:shade(p[1],cloth?co[0]:dy[0],mix),light:shade(p[2],cloth?co[1]:dy[2],cloth?.25:.12),trim:shade(p[3],cloth?co[1]:dy[1],cloth?.43:.27),glow:p[4],fx:skinArt(d).fx,hood:skinArt(d).hood}
}
// Class-specific embroidery, construction details and layering. Called only
// for non-Archer skins, so the approved Archer pixels remain identical.
function armoryClothDetail(col,d,q,u,v,fold,noise,D,M,H,T){
 let crest=Math.abs(u)+Math.abs(v-9),id=d.classId,edge=Math.abs(u)>5,kind=q.kind,mark=(d.tier*3+d.variant)%5;
 if(id==='berserker'){
  // Fur across shoulders, cut leather straps, primitive clan stitching.
  if(v<7&&Math.abs(u)>3){let n=skinHash(Math.floor((u+20)/2),Math.floor(v/3),d.variant+4),t=artMix(D,M,.5+n*.47);col=artMix(t,H,.18+(v+u+40)%3*.10)}
  if(v>=6&&v<=16&&Math.abs(u+(v-8)*.40)<.85)col=artMix(col,T,.66);
  if(d.tier>=2&&v>7&&v<13&&Math.abs(Math.abs(u)-Math.abs(v-10))<1)col=artMix(col,T,.48);
 }
 if(id==='templar'){
  // Broad shoulder yoke and angular woven oath. Not an item-stat or guild mark.
  if(v<6&&Math.abs(u)>4)col=artMix(col,T,v===3?.78:.40);
  if(v>5&&v<16&&(Math.abs(u)===5||u===0&&v>6&&v<14||v===9&&Math.abs(u)<=3))col=artMix(col,T,.66);
  if(v>16&&v<=19&&edge&&noise>.25)col=artMix(col,T,.60);
 }
 if(id==='rogue'){
  // Narrow asymmetric leather panels, narrow stitches; less ornamentation.
  if(v<6&&u< -2)col=artMix(col,D,.50);
  if(v>=5&&v<18&&Math.abs(u+2+(v-7)*.25)<.8)col=artMix(col,T,.37);
  if(v>12&&u>2)col=artMix(col,D,.31);
  if(noise>.93&&v>9)col=artMix(col,T,.27);
 }
 if(id==='sorcerer'){
  // Curved arcane embroidery, split silk panels, small gems and a hidden seam.
  if(v>4&&v<17&&Math.abs(u-Math.sin(v*.39+mark)*3)<.7)col=artMix(col,T,.58);
  if(d.tier>=2&&crest===4&&v>=6)col=artMix(col,T,.66);
  if(v>17&&edge&&noise>.53)col=artMix(col,T,.41);
 }
 if(id==='knight'){
  // Heavy rectangular mantle, stitched contrast borders and heraldic chevron.
  if(v<5&&edge)col=artMix(col,T,.62);
  if(v>4&&v<19&&Math.abs(u)===5)col=artMix(col,T,.55);
  if(v>7&&v<13&&Math.abs(v-8-Math.abs(u))<1&&Math.abs(u)<5)col=artMix(col,T,.71);
  if(v===17&&Math.abs(u)<6)col=artMix(col,T,.34);
 }
 if(id==='cleric'){
  // Ivory lining, narrow metallic braid and a distinct reliquary embroidery.
  if(v<6&&edge)col=artMix(col,T,.47);
  if(v>7&&v<15&&(Math.abs(u)+Math.abs(v-10)===3||u===0&&v===10))col=artMix(col,T,.66);
  if(v>9&&Math.abs(u)===4)col=artMix(col,T,.47);
  if(v>18&&noise>.3)col=artMix(col,H,.21);
 }
 return col
}
function fullArmoryTitle(d){if(d.extraStyle)return d.name;return d.classId==='archer'?archerArtTitle(d):armoryDesign(d).title}
// Grip, former head/tip, mirror side and exact removal box. Coordinates refer
// to the 60x46 atlas cells. An empty pose means its weapon is actually hidden.
const ARMORY_RIG={
 berserker:[
 [[18,31,15,35,1,10,29,21,40],[41,31,45,35,-1,39,29,49,40]],
 [[18,25,13,29,1,8,24,19,35],[39,30,42,35,-1,37,29,47,40]],
 [[32,31,36,34,-1,33,28,42,39]],
 [[17,29,14,33,1,10,28,20,37],[40,24,45,19,1,40,14,51,25]],
 [[18,31,15,35,1,10,30,21,40],[41,31,45,35,-1,40,30,50,40]],
 [[20,26,16,32,1,12,27,21,38],[41,15,35,9,-1,28,6,42,17]]
 ],
 templar:[
 [[18,31,13,31,1,11,27,17,36]],
 [[24,23,17,20,1,15,16,22,26]],
 [],
 [[40,25,47,23,1,43,19,50,28]],
 [],
 [[45,21,50,18,1,45,15,53,24]]
 ],
 rogue:[
 [[17,31,14,37,1,12,32,18,41],[39,31,43,37,-1,40,32,46,41]],
 [[20,23,15,27,1,12,24,23,31],[42,27,48,32,-1,43,27,53,36]],
 [[34,32,39,30,-1,34,27,42,35]],
 [[48,25,54,25,1,48,22,56,28],[27,32,30,36,-1,25,31,31,38]],
 [[17,31,14,37,1,12,32,18,41],[39,31,43,37,-1,40,32,46,41]],
 [[21,26,15,30,1,13,25,23,33],[48,27,52,32,-1,46,26,56,35]]
 ],
 sorcerer:[
 [[19,25,19,12,1,15,8,22,20]],[[24,25,18,17,1,15,13,23,23]],[[24,25,24,13,1,20,9,27,21]],[[43,24,51,21,1,47,17,56,25]],[[21,25,22,13,1,17,9,25,23]],[[43,19,50,12,1,45,9,54,20]]
 ],
 knight:[
 [[29,25,29,41,1,26,27,34,44]],[[31,28,36,41,1,29,28,40,44]],[[35,26,37,42,1,34,27,41,44]],[[42,25,57,25,1,40,22,59,28]],[],[[34,12,48,10,1,36,8,52,16]]
 ],
 cleric:[
 [[20,25,15,21,1,11,18,20,27]],[[20,20,17,12,1,13,9,23,20]],[],[[43,25,49,21,1,44,16,54,27]],[[40,24,44,23,1,38,19,49,30]],[[44,13,40,8,1,36,5,49,15]]
 ]};
const ARMORY_BLADE_PROFILES={
 wraithfang:[[-.70,0],[-1,.24],[-.55,.38],[-1,.58],[-.72,.76],[-.1,1],[.60,.78],[.38,.57],[.73,.32],[.62,0]],
 soulreaper:[[-.65,0],[-1.18,.26],[-.64,.35],[-1.26,.62],[-.82,.90],[-.14,1],[.56,.79],[.14,.62],[.81,.43],[.54,.20],[.65,0]],
 tombblade:[[-.65,0],[-1.1,.18],[-.83,.32],[-.87,.76],[-.58,.91],[0,1],[.58,.91],[.87,.76],[.83,.32],[1.1,.18],[.65,0]],
 dirgeblade:[[-.68,0],[-1.25,.16],[-.73,.27],[-1.12,.43],[-.70,.55],[-.85,.80],[-.48,.91],[0,1],[.48,.91],[.85,.80],[.70,.55],[1.12,.43],[.73,.27],[1.25,.16],[.68,0]],
 needle:[[-.55,0],[-.44,.25],[-.38,.82],[0,1],[.38,.82],[.44,.25],[.55,0]],
 straight:[[-.83,0],[-.80,.17],[-.67,.81],[0,1],[.67,.81],[.8,.17],[.83,0]],
 leaf:[[-.52,0],[-.95,.25],[-.9,.53],[-.65,.82],[0,1],[.66,.82],[.90,.53],[.95,.25],[.52,0]],
 curve:[[-.7,0],[-.95,.29],[-.85,.64],[-.10,1],[.63,.77],[.47,.48],[.68,.24],[.68,0]],
 wave:[[-.58,0],[-.98,.17],[-.5,.35],[-.92,.57],[-.44,.73],[0,1],[.72,.79],[.43,.59],[.94,.37],[.49,.18],[.58,0]],
 fang:[[-.65,0],[-.92,.25],[-.48,.52],[-.86,.71],[-.1,1],[.57,.76],[.33,.46],[.76,.21],[.65,0]],
 claw:[[-.65,0],[-1,.27],[-.97,.65],[-.35,1],[.3,.77],[.12,.51],[.4,.22],[.65,0]],
 crystal:[[-.5,0],[-.97,.36],[-.75,.63],[-.35,.85],[.13,1],[.72,.66],[.91,.38],[.5,0]],
 serrated:[[-.7,0],[-1,.26],[-.52,.34],[-1,.5],[-.45,.6],[-.9,.77],[0,1],[.65,.78],[.47,.62],[.90,.50],[.55,.30],[.7,0]],
 hook:[[-.65,0],[-1,.3],[-1,.62],[-.57,.89],[.35,1],[.23,.7],[.43,.62],[.62,.29],[.65,0]],
 diamond:[[-.45,0],[-.63,.27],[-1,.59],[0,1],[1,.59],[.63,.27],[.45,0]],
 wing:[[-.6,0],[-1.25,.2],[-.64,.35],[-.83,.57],[0,1],[.75,.57],[.64,.35],[1.25,.2],[.6,0]],
 fracture:[[-.7,0],[-.95,.26],[-.55,.45],[-1,.64],[-.43,.85],[0,1],[.83,.73],[.47,.53],[.93,.29],[.7,0]],
 cleaver:[[-.8,0],[-1,.25],[-1,.84],[-.55,1],[.57,.94],[.65,.58],[.67,.12],[.8,0]],
 slab:[[-.85,0],[-1,.21],[-1,.84],[-.67,.98],[.67,.98],[1,.84],[1,.21],[.85,0]],
 starblade:[[-.48,0],[-1.10,.21],[-.55,.37],[-.92,.52],[-.30,.70],[0,1],[.30,.70],[.92,.52],[.55,.37],[1.10,.21],[.48,0]],
 fork:[[-.7,0],[-1,.33],[-.8,.84],[-.43,1],[0,.72],[.43,1],[.80,.84],[1,.33],[.7,0]]
};
const ARMORY_HEAD_PROFILES={
 cryptcleaver:[[-1.05,-.92],[-.72,-.72],[-.39,-.40],[-.17,-.59],[.17,-.59],[.38,-.4],[.72,-.72],[1.05,-.92],[.95,-.28],[1.12,.24],[.83,.83],[.48,.96],[.36,.48],[.15,.57],[0,.86],[-.15,.57],[-.36,.48],[-.48,.96],[-.83,.83],[-1.12,.24],[-.95,-.28]],
 jotunbreaker:[[-1.08,-1.09],[-.63,-.76],[-.42,-.91],[-.23,-.42],[-.05,-.78],[.13,-.47],[.36,-.72],[.60,-.59],[1.13,-1.12],[1.06,-.3],[1.24,.19],[1.00,.75],[.58,1.12],[.52,.60],[.25,.43],[0,.90],[-.24,.43],[-.52,.65],[-.54,1.10],[-.96,.74],[-1.21,.22],[-1.03,-.30]],
 cryptbell:[[-.64,-.95],[.64,-.95],[.58,-.51],[.77,.08],[1,.68],[.65,.95],[-.65,.95],[-1,.68],[-.77,.08],[-.58,-.51]],
 bastion:[[-1.1,-.8],[-.72,-1.03],[-.45,-.67],[.45,-.67],[.72,-1.03],[1.1,-.8],[.86,-.38],[1.13,-.15],[1.0,.67],[.60,1.0],[-.6,1.0],[-1.0,.67],[-1.13,-.15],[-.86,-.38]],
 revenant:[[-.8,-.72],[-.37,-.46],[-.75,.42],[-.33,1.0],[0,1.18],[.33,1],[.75,.42],[.37,-.46],[.8,-.72],[.5,-1],[-.5,-1]],
 wintercrown:[[-.9,-.70],[-1.14,.46],[-.85,.98],[-.50,.56],[-.18,1.23],[.18,.67],[.54,1.15],[.74,.57],[1.14,.84],[.92,-.15],[.60,-.85],[0,-1.02],[-.60,-.85]],
 reliquary:[[-.65,-.94],[.65,-.94],[.65,-.4],[1.02,-.07],[.75,.48],[.35,.53],[.26,1.08],[-.26,1.08],[-.35,.53],[-.75,.48],[-1.02,-.07],[-.65,-.4]],
 palesaint:[[-.35,-1],[-.88,-.74],[-1.16,-.27],[-.74,-.13],[-1.1,.30],[-.67,.50],[-.38,.90],[0,1.18],[.38,.90],[.67,.50],[1.1,.30],[.74,-.13],[1.16,-.27],[.88,-.74],[.35,-1]],
 seraph:[[0,-1.22],[.30,-.79],[.76,-.99],[1.18,-1.10],[1.02,-.46],[.83,-.12],[1.04,-.10],[.82,.22],[.52,.43],[.33,.80],[0,1.05],[-.33,.80],[-.52,.43],[-.82,.22],[-1.04,-.10],[-.83,-.12],[-1.02,-.46],[-1.18,-1.10],[-.76,-.99],[-.30,-.79]],
 beard:[[-1,-.43],[-.60,-.78],[.65,-.9],[1,-.52],[.76,.60],[-.12,.92],[-.34,.27],[-.83,.28]],
 wedge:[[-.85,-.47],[-.3,-.84],[.92,-.7],[1,.8],[.24,.63],[-.62,.37]],
 hook:[[-.65,-.35],[-.24,-.78],[.6,-.85],[1,-.31],[.9,.66],[.23,.90],[.55,.19],[-.6,.30]],
 double:[[-1,-.76],[-.3,-.45],[.3,-.45],[1,-.8],[.83,.54],[.26,.78],[-.26,.78],[-.83,.54]],
 crescent:[[-.85,-.46],[-.23,-.8],[.62,-.93],[1,-.35],[.77,.68],[.12,.91],[.48,.32],[-.63,.29]],
 broad:[[-.8,-.47],[-.45,-.78],[.92,-.93],[1,.65],[.36,.92],[-.35,.49],[-.65,.45]],
 pick:[[-1,-.81],[-.1,-.48],[.95,-.7],[.75,-.03],[.28,.22],[-.2,.56],[-.6,.08]],
 crystal:[[-.65,-.38],[-.28,-.8],[.26,-.55],[.69,-1],[1,-.36],[.64,.36],[.94,.65],[.21,.87],[-.33,.52]],
 sickle:[[-.85,-.35],[-.2,-.72],[.7,-.88],[1,-.46],[.83,.72],[.31,1],[.62,.05],[-.35,.26]],
 wing:[[-.98,-.62],[-.38,-.45],[-.08,-.76],[.28,-.45],[1,-.82],[.72,.26],[.31,.73],[-.32,.69],[-.74,.22]],
 fracture:[[-.9,-.61],[-.36,-.78],[.02,-.52],[.64,-.93],[1,-.33],[.74,.23],[.92,.49],[.30,.9],[-.35,.44]],
 ram:[[-.93,-.25],[-.66,-.82],[-.14,-.43],[.28,-.71],[.96,-.5],[.99,.36],[.51,.83],[.13,.34],[-.55,.61]],
 fang:[[-.92,-.51],[-.42,-.82],[.13,-.51],[.81,-.93],[.99,-.42],[.51,.32],[.68,.83],[.04,.57],[-.61,.39]],
 block:[[-.83,-.72],[.83,-.72],[.83,.72],[-.83,.72]],
 bell:[[-.58,-.74],[.58,-.74],[.72,.36],[1,.76],[-1,.76],[-.72,.36]],
 barrel:[[-.63,-.74],[.63,-.74],[.92,-.18],[.88,.30],[.58,.75],[-.58,.75],[-.88,.30],[-.92,-.18]],
 flange:[[-.45,-.98],[.45,-.98],[.56,-.65],[.93,-.42],[.64,0],[.93,.42],[.56,.66],[.45,.98],[-.45,.98],[-.56,.66],[-.93,.42],[-.64,0],[-.93,-.42],[-.56,-.65]],
 anvil:[[-1,-.78],[.95,-.78],[.72,-.39],[.42,-.22],[.47,.40],[.87,.74],[-.87,.74],[-.47,.40],[-.42,-.22],[-.72,-.39]],
 anchor:[[-.95,-.38],[-.58,-.82],[-.46,-.34],[.46,-.34],[.58,-.82],[.95,-.38],[.65,.50],[.24,.88],[-.24,.88],[-.65,.50]],
 octa:[[-.58,-.86],[.58,-.86],[.98,-.42],[.98,.42],[.58,.86],[-.58,.86],[-.98,.42],[-.98,-.42]],
 tower:[[-.86,-.72],[-.52,-.72],[-.52,-1],[-.15,-.82],[.15,-.82],[.52,-1],[.52,-.72],[.86,-.72],[.65,.76],[-.65,.76]],
 gavel:[[-1,-.69],[.95,-.69],[.95,-.32],[.64,-.25],[.64,.28],[.95,.35],[.95,.69],[-1,.69],[-1,.35],[-.66,.28],[-.66,-.25],[-1,-.32]],
 ring:[[-.6,-.83],[.6,-.83],[1,-.38],[1,.38],[.6,.83],[-.6,.83],[-1,.38],[-1,-.38]],
 spike:[[-.63,-.67],[-.16,-1.06],[.16,-.79],[.67,-.69],[.93,-.10],[.56,.40],[0,.98],[-.56,.40],[-.93,-.10]],
 forge:[[-.82,-.76],[.82,-.76],[1,-.20],[.7,.59],[.35,.91],[-.35,.91],[-.7,.59],[-1,-.20]],
 beast:[[-.96,-.62],[-.42,-.91],[.37,-.77],[.71,-1],[.94,-.45],[.71,.04],[.99,.23],[.56,.66],[-.64,.74],[-.83,.14]],
 skull:[[-.6,-.83],[.6,-.83],[1,-.28],[.72,.37],[.42,.88],[-.42,.88],[-.72,.37],[-1,-.28]],
 root:[[-.8,-.56],[-.17,-.92],[.10,-.52],[.66,-.9],[.86,-.38],[.61,.35],[.26,.84],[-.16,.44],[-.6,.75],[-.9,.17]],
 crown:[[-1,-.75],[-.58,-.38],[-.40,-.94],[0,-.53],[.40,-.94],[.58,-.38],[1,-.75],[.74,.66],[-.74,.66]],
 star:[[-.32,-.47],[0,-1],[.32,-.47],[.78,-.74],[.58,-.23],[1,0],[.58,.23],[.78,.74],[.32,.47],[0,1],[-.32,.47],[-.78,.74],[-.58,.23],[-1,0],[-.58,-.23],[-.78,-.74]],
 orb:[[-.55,-.77],[.55,-.77],[.86,-.4],[.95,.1],[.56,.75],[-.56,.75],[-.95,.1],[-.86,-.4]],
 coil:[[-.7,-.77],[.53,-.9],[.92,-.14],[.5,.54],[-.12,.74],[-.73,.32],[-.55,-.36],[-.02,-.15],[.23,.16],[.42,-.2],[.1,-.52]],
 antler:[[-.92,-.87],[-.45,-.45],[-.13,-.98],[.10,-.43],[.65,-.78],[.85,-.36],[.47,.21],[.28,.86],[-.33,.86],[-.57,.22]],
 lantern:[[-.6,-.88],[.6,-.88],[.87,-.42],[.72,.65],[.32,.97],[-.32,.97],[-.72,.65],[-.87,-.42]],
 serpent:[[-.78,-.62],[-.01,-.94],[.78,-.5],[.44,.12],[.79,.57],[.28,.86],[-.41,.47],[-.65,.02],[-.26,-.28],[.08,-.13],[.34,-.4],[-.09,-.54]],
 moon:[[-.72,-.77],[.36,-.88],[.91,-.37],[.92,.41],[.43,.91],[-.57,.77],[-.08,.45],[.27,.25],[.31,-.24],[-.09,-.48]],
 brazier:[[-.98,-.50],[-.58,-.53],[-.29,-1],[0,-.6],[.4,-.96],[.65,-.5],[.98,-.42],[.58,.39],[.31,.8],[-.31,.8],[-.58,.39]],
 spire:[[-.55,-.4],[0,-1.15],[.55,-.4],[.91,.22],[.50,.78],[-.50,.78],[-.91,.22]],
 sun:[[-.25,-.58],[0,-1],[.25,-.58],[.75,-.78],[.52,-.23],[1,0],[.52,.23],[.75,.78],[.25,.58],[0,1],[-.25,.58],[-.75,.78],[-.52,.23],[-1,0],[-.52,-.23],[-.75,-.78]],
 orbit:[[-.72,-.88],[.45,-.96],[.94,-.52],[.85,.47],[.37,.91],[-.54,.84],[-.96,.40],[-.95,-.38]]
};
// Position-specific overlay, with beveled metal, insets, wood, bones, gold trim,
// and a tiny animated gem/inlay. A dark bevel and specular shine are physically
// localized to the object, not a neon tint over the whole character.
function armoryWeaponRaster(w,h,d,rig,tick=0,icon=false){
 let [gx,gy,tx,ty,flip]=rig,q=armoryDesign(d),s=armoryMaterial(d),r=newRaster(w,h);
 let D=colorRGB(s.dark),M=colorRGB(s.mid),H=colorRGB(s.light),T=colorRGB(s.trim),G=colorRGB(s.glow),id=d.classId,blade=id==='rogue'||id==='knight',staff=id==='sorcerer',axe=id==='berserker';
 let dx=tx-gx,dy=ty-gy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,nx=-uy*flip,ny=ux*flip;
 let at=(u,v)=>[gx+u*nx+v*ux,gy+u*ny+v*uy],p=(u,v,col,rad=0)=>rasterPoint(r,...at(u,v),col,rad),
 line=(a,b,col,rad=0)=>rasterLine(r,at(...a),at(...b),col,rad),
 poly=pts=>pts.map(([u,v])=>at(u,v)), outline=artMix(D,[17,18,22],.52);
 // Draw body mesh and shade using local weapon coordinates. Highlight runs
 // toward the cutting edge; weathering is deterministic and anchored.
 function solid(points,{hole=null,wood=false,stone=false,head=false}={}){
  let ps=poly(points),mask=new Uint8Array(w*h),minX=Math.max(0,Math.floor(Math.min(...ps.map(p=>p[0])))-1),maxX=Math.min(w-1,Math.ceil(Math.max(...ps.map(p=>p[0])))),minY=Math.max(0,Math.floor(Math.min(...ps.map(p=>p[1])))-1),maxY=Math.min(h-1,Math.ceil(Math.max(...ps.map(p=>p[1]))));
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   let a=x+.5-gx,b=y+.5-gy,u=a*nx+b*ny,v=a*ux+b*uy;if(inPoly(x+.5,y+.5,ps)&&!hole?.(u,v))mask[y*w+x]=1
  }
  for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
   if(!mask[y*w+x])continue;let a=x+.5-gx,b=y+.5-gy,u=a*nx+b*ny,v=a*ux+b*uy,grain=skinHash(Math.floor(u+20),Math.floor(v+20),d.tier*17+d.variant),edge=artMaskEdge(mask,w,h,x,y),col;
   let shade=artClamp(.62+.15*Math.cos(u*1.6)-.13*(u>0?1:-1)+(grain-.5)*.23),accent=stone?.24:.34;
   col=artMix(D,M,shade);if(!edge)col=artMix(col,H,accent+(u<0?.08:0));
   if(edge)col=artMix(D,outline,.65);
   // Native one-pixel blades/heads need one side lit rather than an all-dark outline.
   if(edge&&(!mask[y*w+Math.max(0,x-1)]||!mask[Math.max(0,y-1)*w+x])&&grain>.20)col=artMix(M,H,wood?.26:.38);
   if(wood&&!edge&&Math.floor(v+20)%4===Math.floor(u+20)%4)col=artMix(col,D,.26);
   if(head&&!edge&&Math.abs(u)<.75&&grain>.55)col=artMix(col,T,.34);
   if(stone&&!edge&&grain>.88)col=artMix(col,G,.43);
   if(d.tier>=3&&['fracture','forge'].includes(q.profile)&&!edge&&Math.abs(Math.sin(v*.9+u*1.3))<.26)col=artMix(col,G,.50+.12*Math.sin(tick*1.57+u));
   archerPixel(r.a,w,h,x,y,col)
  }
 }
 if(blade){
  let reachX=ux>0?(w-2-gx)/ux:ux<0?(1-gx)/ux:Infinity,reachY=uy>0?(h-2-gy)/uy:uy<0?(1-gy)/uy:Infinity;let length=Math.min(len*q.reach, id==='knight'?19:12,reachX,reachY),start=id==='knight'?1.4:.65,L=length-start;
  // Guard and wrapped handle in different material from the blade.
  line([0,-1.7],[0,start],outline,1);line([0,-1.5],[0,start],artMix(D,T,.45));
  let guard=id==='knight'?q.width+1:q.width+.45;line([-guard,start],[guard,start],outline,1);line([-guard,start],[guard,start],T);p(-guard+.35,start,H);p(guard-.35,start,artMix(D,T,.62));
  let profile=ARMORY_BLADE_PROFILES[q.profile],pts=profile.map(([u,v])=>[u*q.width,start+v*L]);
  solid(pts,{stone:['crystal','fracture'].includes(q.profile)});
  // Raised fuller, narrow edge, tiny riveted inlay. No loose hovering particles.
  if(id==='knight'){line([-.35,start+2],[-.35,length-2],artMix(D,T,.43));if(d.tier>=2){line([-.35,start+3],[-.35,Math.min(length-2,start+7)],artMix(T,G,.48));p(0,start+2,artMix(T,H,.55));}}
  else if(d.tier>=2&&q.profile!=='needle'){p(0,start+2,artMix(T,G,.58));}
  if(d.frostSet){
   // Recessed dark fuller, frosted bevel, and a riveted guard. Different blade profiles resist recolor sameness.
   line([-.32,start+L*.18],[-.17,start+L*.79],outline);
   line([-.47,start+L*.24],[-.24,start+L*.70],artMix(H,G,.35));
   for(let j=0;j<(d.rarity===6?3:2);j++){let v=start+L*(.30+j*.17);line([-.48,v],[.34,v+.8],artMix(M,G,.68));}
   p(-guard*.78,start,artMix(T,H,.48));p(guard*.78,start,artMix(T,H,.48));p(0,start,artMix(T,G,.75));
   if(d.rarity===6){line([-guard,start],[-guard*.68,start+1.8],T);line([guard,start],[guard*.68,start+1.8],T);}
  }
  if(d.guildSkin==='thiefDaggers'){
   // Poison coating along an actual cutting edge; falling drops stay close
   // to the blade tip and animate downward in world space.
   line([-.55,start+L*.36],[-.20,start+L*.86],artMix(G,H,.28));
   let [px,py]=at(-.23,start+L*.85),x=Math.round(px),y=Math.round(py),fall=1+tick%3;
   archerPixel(r.a,w,h,x,y,'#8cb94f');archerPixel(r.a,w,h,x,y+1,'#557e33');
   archerPixel(r.a,w,h,x+(tick%2),y+fall+1,'#84c746',225);if(tick%2===0)archerPixel(r.a,w,h,x+1,y+fall+2,'#3d662c',180);
  }
  if(d.tier>=2){let v=start+L*(.25+.12*((tick+1)%3));let [x,y]=at(0,v);x=Math.round(x);y=Math.round(y);if(x>=0&&x<w&&y>=0&&y<h&&r.a[(y*w+x)*4+3])p(0,v,artMix(M,G,.56))}
 }else{
  // Use original staff shaft, or redraw accurately from the existing fist for
  // short hafts. Shaft wood stays distinct from the metal head.
  let reach=len*q.reach,headV=reach,headRadius=q.width*(staff?1.06:axe?1.14:1.08)*(icon?1.18:1);
  let tail=staff&&icon?-len*.52:staff?-1:-1.8;
  line([0,tail],[0,headV],outline,1);line([0,tail],[0,headV],artMix([85,61,43],T,.23));line([-.6,tail],[-.6,headV-1],artMix([151,120,83],T,.37));
  let shape=ARMORY_HEAD_PROFILES[q.profile],hs=axe?headRadius:headRadius*.90,vs=axe?headRadius*.77:headRadius*.79;
  if(staff)vs=headRadius*.94;
  const hole=['ring','orbit'].includes(q.profile)?(u,v)=>Math.abs(u/hs)+Math.abs((v-headV)/vs)<.60:null;
  solid(shape.map(([u,v])=>[u*hs,headV+v*vs]),{hole,wood:staff&&['antler','root'].includes(q.profile),stone:['crystal','spire','fracture','orb'].includes(q.profile),head:true});
  // Separate bands, horns, gems and recessed channels bring class character.
  if(axe){
   let edgeX=q.profile==='double'?hs*.55:hs*.60;
   line([edgeX,headV-vs*.52],[edgeX,headV+vs*.45],artMix(T,H,.45));
   if(q.profile==='double')line([-edgeX,headV-vs*.4],[-edgeX,headV+vs*.45],artMix(T,H,.32));
   p(0,headV,artMix(D,T,.7));if(d.tier>=2)p(-.2,headV-.75,artMix(T,G,.57));
  }else if(staff){
   // Gem or relic head on a separate socket. Halo/moon retains open space.
   line([-.9,headV-vs*.68],[.9,headV-vs*.68],artMix(D,T,.68));
   if(!hole){p(0,headV,artMix(M,G,.65));if(q.profile==='lantern'||q.profile==='tower')line([-.8,headV-.9],[-.8,headV+.9],T)}
   else{p(-hs*.62,headV,artMix(T,H,.58));if(q.profile==='orbit')p(hs*.64,headV+vs*.26,artMix(T,G,.6))}
  }else{
   if(!hole){line([-hs*.44,headV-vs*.55],[hs*.4,headV-vs*.55],artMix(T,H,.42));p(-.3,headV,artMix(T,D,.36))}
   if(['skull','beast'].includes(q.profile)){p(-hs*.38,headV+.1,D);p(hs*.38,headV+.1,D);p(0,headV+vs*.42,T)}
   if(['lantern','tower'].includes(q.profile)){line([-hs*.35,headV-vs*.5],[-hs*.35,headV+vs*.45],T);p(0,headV,artMix(M,G,.58))}
  }
  if(d.frostSet){
   const bone=artMix(T,H,.48),boneShade=artMix(D,T,.72),ice=artMix(H,G,.65);
   // Deep bevels and architectural relief instead of a monochrome glow.
   if(axe){
    for(let side of [-1,1]){
     let u=side*hs;
     line([u*.88,headV-vs*.63],[u*.99,headV+vs*.14],H);
     line([u*.99,headV+vs*.14],[u*.73,headV+vs*.68],artMix(H,G,.43));
     line([u*.45,headV-vs*.25],[u*.70,headV+vs*.16],outline);
     line([u*.70,headV+vs*.16],[u*.54,headV+vs*.45],artMix(T,G,.77));
     if(d.rarity===6){line([u*.57,headV-vs*.55],[u*.83,headV-vs*.26],boneShade);p(u*.75,headV-vs*.29,ice);}
    }
   }
   if(staff&&q.profile==='wintercrown'){
    // A captive shard held by jagged, separated prongs.
    solid([[0,headV-vs*.72],[hs*.35,headV],[0,headV+vs*.73],[-hs*.35,headV]],{stone:true});
    line([0,headV-vs*.51],[0,headV+vs*.53],ice);
    for(let side of [-1,1]){line([side*hs*.72,headV-vs*.35],[side*hs*.89,headV+vs*.43],H);p(side*hs*.66,headV+vs*.52,G)}
   }else{
    let skull=axe?Math.min(3.1,hs*.38):Math.min(2.5,hs*.54);
    solid([[-skull*.75,headV-skull],[-skull,headV-skull*.15],[-skull*.50,headV+skull*.38],[-skull*.40,headV+skull*.92],[skull*.40,headV+skull*.92],[skull*.50,headV+skull*.38],[skull,headV-skull*.15],[skull*.75,headV-skull]],{head:true});
    line([-skull*.63,headV-skull*.65],[skull*.63,headV-skull*.65],bone);
    p(-skull*.47,headV-skull*.10,outline);p(skull*.47,headV-skull*.10,outline);
    p(-skull*.47,headV-skull*.10,ice);p(skull*.47,headV-skull*.10,ice);
    p(0,headV+skull*.35,outline);line([-skull*.40,headV+skull*.76],[skull*.40,headV+skull*.76],bone);
    if(!axe){for(let side of [-1,1]){line([side*hs*.75,headV-vs*.47],[side*hs*.78,headV+vs*.43],H);p(side*hs*.62,headV+vs*.25,ice)}}
   }
   line([-.65,headV-vs-1],[.65,headV-vs-1],T);
  }
  if(d.guildSkin==='eldrMace'){
   // Goldsmith's wing flanges: inset pearl-white feathers, gold ribs and a
   // faceted luminous blue-white relic, independently framed from the haft.
   for(let side of [-1,1]){
    for(let j=0;j<3;j++){let u=side*hs*(.96-j*.17),v=headV-vs*(.88-j*.15);line([u,v],[side*hs*(.46-j*.09),headV+vs*(.15+j*.13)],artMix(T,H,.57-j*.09));p(u,v,H)}
    line([side*hs*.36,headV-vs*.54],[side*hs*.37,headV+vs*.43],T)
   }
   solid([[0,headV-vs*.79],[hs*.36,headV],[0,headV+vs*.63],[-hs*.36,headV]],{stone:true,head:true});
   line([0,headV-vs*.55],[0,headV+vs*.36],G);p(-hs*.12,headV-vs*.18,artMix(H,G,.77));p(0,headV-vs*.57,'#fff8dc');
   line([-hs*.23,headV+vs*.76],[hs*.23,headV+vs*.76],T);
   line([-.85,headV-vs*1.12],[.85,headV-vs*1.12],T);
  }
  if(d.tier>=2){let u=(tick%2?-1:1)*hs*.45,v=headV+vs*.18;let [x,y]=at(u,v);x=Math.round(x);y=Math.round(y);if(x>=0&&x<w&&y>=0&&y<h&&r.a[(y*w+x)*4+3])p(u,v,artMix(T,G,.64));}
  if(axe||staff||id==='cleric'||id==='templar'){p(0,headV-vs*.76,artMix(T,H,.48));}
 }
 return r
}
function armoryErase(dst,raw,d,rig){
 let [gx,gy,tx,ty,flip,x1,y1,x2,y2]=rig,dx=tx-gx,dy=ty-gy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
 for(let y=Math.max(0,y1);y<=Math.min(45,y2);y++)for(let x=Math.max(0,x1);x<=Math.min(59,x2);x++){
  let a=x-gx,b=y-gy,t=a*ux+b*uy,u=Math.abs(a*uy-b*ux),i=(y*60+x)*4,R=raw[i],G=raw[i+1],B=raw[i+2],flesh=R>115&&R>G*1.18&&G>B*1.12;
  if(!raw[i+3]||flesh&&Math.hypot(a,b)<3.7||t<.1)continue;
  let blade=d.classId==='rogue'||d.classId==='knight',staff=d.classId==='sorcerer';
  // Only the blade or weapon head, not the wrist, body, shield, or book.
  if(blade?(u<=(d.classId==='knight'?3.2:2.5)&&t>=1.1):staff?(t>len*.43&&u<=5):(t>=len*.23&&u<=5.5)){dst[i]=dst[i+1]=dst[i+2]=dst[i+3]=0}
 }
}
function armoryRestoreHand(a,original,rig){
 let [gx,gy]=rig;
 for(let y=Math.max(0,gy-2);y<=Math.min(45,gy+2);y++)for(let x=Math.max(0,gx-2);x<=Math.min(59,gx+2);x++){
  let i=(y*60+x)*4,R=original[i],G=original[i+1],B=original[i+2];if(original[i+3]>180&&R>115&&R>G*1.15&&G>B*1.10)for(let k=0;k<4;k++)a[i+k]=original[i+k]
 }
}
function applyArmoryLayers(data,plain,n,row,weapon,cloak,raw,tick){
 let a=data.data,bank=Math.floor(row%30/10),attack=row%10===9,pose=bank*2+(attack?1:0),id=CLASSES[n].id,base=plain?.data,bodyOriginal=new Uint8ClampedArray(a);
 if(cloak&&base){for(let y=17;y<=42;y++)for(let x=0;x<60;x++){let i=(y*60+x)*4;if(Math.abs(raw[i]-base[i])+Math.abs(raw[i+1]-base[i+1])+Math.abs(raw[i+2]-base[i+2])>24||raw[i+3]!==base[i+3])for(let k=0;k<4;k++)a[i+k]=base[i+k]}}
 let rigs=ARMORY_RIG[id][pose];if(weapon)for(let rig of rigs)armoryErase(a,bodyOriginal,weapon,rig);
 let body=new Uint8ClampedArray(a);
 if(cloak){let [hx,hy]=HOOD_ANCHORS[id][pose],cx=bank===1?hx-4:hx,cy=Math.max(18,hy+8),r=capeRaster(60,46,cloak,cx,cy,bank,tick,1);
  if(bank===2){overlayRaster(a,r);for(let y=0;y<46;y++)for(let x=0;x<60;x++){let i=(y*60+x)*4;if(!body[i+3])continue;
   // Back view shield stays above cloth. Keep shoulders and feet in the
   // original pose; front/side cloak lies behind the body.
   if(y<cy+1||y>=42||Math.abs(x-cx)>11&&y<31||id==='templar'&&x<cx-7&&y>=19&&y<39)for(let k=0;k<4;k++)a[i+k]=body[i+k]
  }}else{let behind=r.a.slice();overlayRaster(behind,{a:body,w:60,h:46});a.set(behind);let art=armoryMaterial(cloak);if(bank===0){for(let x of [cx-5,cx+5]){archerPixel(a,60,46,x,cy+1,art.trim);archerPixel(a,60,46,x,cy+2,artMix(colorRGB(art.mid),colorRGB(art.light),.45))}}else archerPixel(a,60,46,cx+6,cy+1,art.trim)}
  archerHood(a,bodyOriginal,cloak,pose,tick);
 }
 if(weapon){for(let rig of rigs){let r=armoryWeaponRaster(60,46,weapon,rig,tick);overlayRaster(a,r);armoryRestoreHand(a,bodyOriginal,rig)}}
}
function drawArmoryIcon(c,d){
 let cv=imageCanvas(44,48),k=cv.getContext('2d'),data=k.createImageData(44,48),id=d.classId,blade=id==='rogue'||id==='knight',staff=id==='sorcerer',r=d.slot==='Weapon skin'?armoryWeaponRaster(44,48,d,blade?[13,35,30,12,1]:staff?[18,30,28,12,1]:d.frostSet&&id==='berserker'?[13,39,24,19,1]:[13,35,28,19,1],1,true):capeRaster(44,48,d,22,11,2,1,1,true);
 data.data.set(r.a);k.putImageData(data,0,0);let x0=44,y0=48,x1=-1,y1=-1;for(let y=0;y<48;y++)for(let x=0;x<44;x++)if(r.a[(y*44+x)*4+3]>90){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)};c.clearRect(0,0,32,32);c.imageSmoothingEnabled=false;
 if(x1>=x0&&y1>=y0){let w=x1-x0+1,h=y1-y0+1,scale=Math.min(27/w,28/h),ww=Math.round(w*scale),hh=Math.round(h*scale);c.drawImage(cv,x0,y0,w,h,Math.floor((32-ww)/2),Math.floor((30-hh)/2),ww,hh)}
 rect(c,27,27,4,4,RARITIES[d.rarity][1]);rect(c,28,28,2,2,'#f5e9cf')
}
