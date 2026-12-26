# Deephearth v1.6 — The Hearthstead

This original dungeon crawler now has a persistent outdoor Hearth grounds area,
a five-profession crafting economy, rare graded ingredients, timed gathering,
farming, and explicit save/reset controls. All v1.5 combat and progression changes
remain in effect.

## Installing

1. Export your JSON save from the menu before updating.
2. Extract **Deephearth-v1.6-update-only.zip** and upload its ten files to the
   ROOT of your existing v1.5 GitHub repository, replacing matching files.
   Both new scripts (professions.js and grounds.js) are required.
3. Commit and wait for GitHub Pages deployment, then reload.
4. For a fresh install, extract **Deephearth-v1.6.zip** and upload all contents,
   including the original art assets and .nojekyll. Do not upload the archive itself.

## Five craftsmen — exceptionally rare rescues

| Profession | Craftsman | Work |
|---|---|---|
| Blacksmith | Haldor Ironhand | Weapons, shields, heavy armor |
| Leatherworker | Yrsa Hideweaver | Leather armor |
| Tailor | Sigrun Threadwise | Light armor, cloaks and books |
| Alchemist | Eydis Rootbinder | Healing draughts and resource tonics |
| Jeweler | Torvik Gemwise | Rings, necklaces and relics |

The previous 9% chance for any missing craftsman per newly generated dungeon
floor is now 1.2% on floor one, increasing by 0.008 percentage points per
floor with a hard cap of 2%. At most one missing craftsman may spawn per new
floor (not 1.2% per craftsman). Already-rescued craftsmen remain rescued, and
previously generated saved floors preserve their existing rescue opportunities.

## Crafting requirements

The existing enemy-dropped gear recipes are still necessary. Each gear recipe
requires its listed profession, sufficient currency, salvaged scrap, specific
ingredients of exact grades, and a free inventory slot. Crafting is only
available inside the Hearth. Ring, necklace and relic recipes now require
the Jeweler rather than the Blacksmith, including old learned recipes.
Gear rarity still has all 14 tiers; the eight material grades map across them
as Common gear 0/1 -> grade 0; gear 2/3 -> grade 1; 4/5 -> grade 2; 6/7 ->
grade 3; 8/9 -> grade 4; 10/11 -> grade 5; 12 -> grade 6; 13 -> grade 7.
Required quantities and currency rise with recipe level and rarity.
Higher-grade items are not automatically consumed in place of lower grades.

| Equipment profession | Exact ingredients |
|---|---|
| Blacksmith | Deepiron fragments, forge embers, mountain ore |
| Leatherworker | Cavern hide, runebone, emberroot |
| Tailor | Gloom silk, rune dust, mountain sage |
| Jeweler | Uncut gemstones, rune dust, deepiron fragments |

All four equipment professions therefore need rare dungeon ingredients in
addition to outdoor materials, scrap and currency. Salvaging gear provides
scrap only, not a replacement for the exact required ingredients. The separate
Material satchel in Inventory is shared by all dwarves; each has its own gear
pack and currency. Recipes are listed for the active dwarf. Craft transactions
validate all requirements before deducting anything.

## Dungeon material sources

These chances are for a roll of one material, not a particular ingredient or
grade. Ingredient types are random, with enemy-type biases.
| Source | Material roll chance |
|---|---:|
| Barrel | 1.8% |
| Supply cache | 4.5% |
| Chest | 8.5% |
| Common enemy | 2.7% |
| Uncommon enemy | 4.5% |
| Elite enemy | 8.5% |
| Boss | 27% |

Rare ingredient types include deepiron, hide, silk, runebone, forge embers,
rune dust, and barley seeds. A material drop must be manually collected.
Separate generic scrap rolls from containers are reduced to 7% from 50%.
Dungeon fishing yields one scrap on its scrap branch. Equipment drop rates,
furnishing discovery chances and the previous rare recipe chances remain
unchanged. Pets still do not collect loot.

## Hearth grounds

In the Grand Mead Hall, head toward the south side and approach the door marked
GROUNDS. Interact to travel outside. The exterior is a separate 48 x 38 tile map
with walkable trails, a stone entrance, ornamental plants, two fishing ponds
with docks, twelve gatherable herb shrubs, five ore veins and six tilled plots.
The exit door leads back to the same main hall. Hearthstone from outside also
returns to the hall, not a new dungeon. Your existing dungeon run remains saved.

| Node | Cooldown or growth |
|---|---|
| Herb shrubs | 25 minutes each |
| Quarry ore veins | 55 minutes each |
| Fishing ponds | 40 minutes each; consumes one bait |
| Farm plot | 75 minutes + 18 minutes per seed grade |

The timers use the device's real clock, continue offline, and are shared across
all dwarves. A ready node offers at most one harvest. No unattended stockpiling
or refresh from revisiting the map. Fishing has an 18% chance for the fish to
escape, with bait and the timer consumed. Mining yields one grade-rolled ore
and an 18% chance of a separately rolled gemstone. Shrubs yield one herb and
a 13% chance of a separately graded barley seed. Plant one seed, wait, and
harvest one barley of the same grade. Seeds are obtained rarely from dungeon
drops or shrubs. Grounds fishing yields materials, not equipment.

All material grades have their own weights:
Common 71.5%, Uncommon 21%, Rare 5.6%, Superior 1.45%, Epic 0.37%,
Exalted 0.065%, Legendary 0.014%, Ancient 0.001% as the unboosted distribution.
Dungeon depth, enemy tier and fishing fortune can very slightly improve the
appropriate rolls. The highest grades and recipes are intentionally very hard
to obtain. There are no paid shortcuts or exchanges converting scrap to
specific rare ingredients.

## Alchemy and jewelcrafting

The original 17 rooms become 19; the two new workshops are reached through
the corridor below the arrival vestibule. Their specialized workstations are
locked until the corresponding craftsman is rescued, and rescue adds functional
fixtures to the room. The existing 372 collectible furnishing records and
their drop probabilities are unchanged.

Alchemy provides two unlocked formula families, each in eight grades:
- Hearthblood draught: 15% maximum HP restored at Common, up to 32.5% at Ancient.
  Requires mountain sage, golden barley and silverfin.
- Runewake tonic: 20% maximum energy/mana restored at Common, up to 41% at Ancient.
  Requires emberroot, moonpetal and silverfin.
- Superior and higher draughts also require rune dust. All require currency.
- Use a brewed draught from Inventory -> Materials while in a dungeon.
  A 75-second shared cooldown persists across reloads for that dwarf.

Jewelcrafting uses learned dungeon recipes, including existing jewelry and
relic recipes. Craft gear from the Crafting menu or interact with the appropriate
station/worker while inside the Hearth.

## Saves and reset

Autosave remains in the same browser storage key, deephearth-v1, with explicit
**Menu -> Save progress**, **Export JSON save** and **Restore JSON save**.
Existing gear, currency, characters, talents, furnishing discoveries and dungeon
positions are preserved. The new satchel and timers initialize empty for old
saves. **Reset entire game** in the menu or **Reset all progress** on the title
screen opens a confirmation with a backup option. Type RESET to erase the
complete saved saga, including shared stock, farms, cooldowns and recipes.
Backups previously exported are not deleted. Restart-this-dwarf remains an
independent option and retains shared Hearth progression.

## Verification

All scripts syntax checked. The v1.5 regression suite (2,531 checks) passed.
151 additional automated checks covered old save compatibility, travel from
and to the exact dungeon, bare and fully furnished 19-room Hearth collision
connectivity, every outdoor node's accessibility, exact-grade ingredient
consumption, blocked crafting, all four gear professions, alchemy, node and
crop timers, stock persistence across reload, rare source-roll gates, and
confirmed whole-game reset saved to browser storage. The exterior and both
workshops were rendered using the actual in-file Canvas renderer. Physical
mobile browser playtesting, lengthy economy/difficulty tuning and real-life
clock manipulation resistance are not verified (this is an offline game).

## Retained combat and progression from v1.5

- Enemies: roughly 67% more base HP and 70% more base raw damage at floor one
  versus v1.4.1, before enemy multipliers, armor, resistance and avoidance.
  New armor and magical resistance reduce incoming player attacks. Ground
  damage and repeating poison pool ticks are more dangerous.
- Level 1 needs 151 XP instead of 85; ordinary floor-one kills grant 9 XP
  instead of 12. Character level-derived HP and weapon growth reduced from
  6.5% to 4.5% per level before attribute and gear bonuses. Level-up healing
  reduced to 12% HP and 15% energy/mana. Survival, deliberate movement and
  equipment matter more. Dungeon resource and health regeneration are limited.
- A new class-specific survival button joins Attack, two signature abilities
  and the collision-aware dash. On keyboard, 3 activates survival.
  Berserker: Last Stand (heal and damage reduction).
  Archer: Windstep (speed and evasion).
  Templar: Ancestral Guard (small heal, damage reduction and blocking).
  Rogue: Ash Veil (evasion, speed, damage reduction).
  Sorcerer: Rune Ward (damage absorption).
  Knight: Rallying Roar (slow enemies, damage reduction).
  Cleric: Sanctuary (healing over time and damage reduction).
  Each has its own resource cost and base cooldown of 29–36 seconds;
  ability potency and cooldown upgrades affect it.
- All seven classes use energy for dashing; Templar, Sorcerer and Cleric
  additionally have mana for their signature and survival abilities.
- Stats and affixes: Strength, Agility, Stamina, Intellect, Spirit,
  attack/spell/healing power, physical/spell damage, hit and critical chance,
  weapon skill, defense skill, armor, passive evasion/parry/block, five
  elemental resistances, general resistance, health/energy/mana recovery,
  maximum resources, speed, dash distance, cooldown, attack speed, armor
  penetration, lifesteal, magic find, gold find, fishing fortune, companion
  power and speed, and three ability potency/cooldown stats.
  Stats only enter gear or upgrade pools for classes that benefit from them.
  Open **Inventory → Stats** or **Menu → Character stats** to see details.
- Every regular level offers three distinct small, permanent upgrades;
  each multiple of five also offers three class-relevant Ascension choices.
  The full class-appropriate pool rotates over time. Upgrades never exceed
  2% (or 2 percentage points for chance/bonus stats) per choice. Previously
  earned talents and already pending choices remain unchanged.
- Direct physical blows can be evaded, parried or blocked where appropriate.
  Ground hazards bypass passive avoidance; move or dash out. Defense
  affects direct miss and critical chances. Resistances match enemy damage
  schools. Hit and weapon skill matter against enemies of different levels.
- Epic and every higher equipment rarity cast a matching-colored beam and
  ground ring, visible through dungeon lighting while within sight.
  Lower tiers do not cast beams. Existing rarity weights are unchanged.
- Companions still follow and fight, but NEVER collect loot. Walk over drops
  yourself; full packs leave equipment on the ground. Fishing catches go
  directly to the pack or onto reachable dry ground if full.
- Furnishing drop chance and saved furnishings are unchanged. Fishing
  fortune improves only equipment catches; the prior furnishing chance
  is unchanged. Craftsmen, recipes, the Hearth, and all existing content
  remain.

## Retained features

360-degree automatic targeting even while walking, projectile travel,
collision-checked short dash, independent mobile touch inputs, 96-slot
inventory with inspect/drag/equip/salvage/discard, vendor-only sales, 14
rarity tiers, 30 enemy types, procedural floors and floor bosses, 7 classes,
3 companions, cloak toggle, and the vast 17-room shared Hearth with 372
discoverable furnishings. All artwork remains Deephearth's original art.

