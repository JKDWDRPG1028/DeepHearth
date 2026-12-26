# Deephearth v1.4.1 — Free Aim

A small automatic-targeting update for the original browser-based dwarven RPG,
following v1.4 Into the Dark. Compatible with existing v1.4 and v1.3 saves.

## Updating your existing GitHub Pages game

1. Export your JSON save from the game menu first, as a backup.
2. Extract **Deephearth-v1.4.1-update-only.zip** and upload every file inside it
   to the existing GitHub repository root. Replace matching files.
3. This is a small patch for an existing v1.4 installation. Replace all four
   files in the update archive, and leave all other game files intact.
4. Commit your files, wait for Pages to deploy, then reload the game.

For a new install, extract **Deephearth-v1.4.1.zip** and upload everything in it.

## v1.4.1 — Free-aim combat

- Basic attacks automatically target the closest living, reachable enemy in any
  direction, even while walking away. The character turns to strike or shoot.
- Target direction is refreshed at contact so moving during windup doesn't
  cause needless misses. If there is no reachable enemy, the attack follows
  the previous aim or movement direction. Melee cleaves keep their existing
  directional arcs and hit caps; projectiles remain straight-flying and dodgeable.
- No changes to attack range, damage, cooldowns, enemy AI, loot, or saves.

## Combat and touch controls

- Basic attacks have a brief windup, a contact window and recovery. Ranged
  attacks travel in a fixed direction and can miss; melee strikes use a forward
  arc and can cleave nearby targets. Automatic 360-degree target
  acquisition aims at nearby unobstructed enemies, even while moving.
- Enemies deal roughly double the previous raw damage, have somewhat higher HP,
  approach faster, and use locked directional windups, real ranged bolts,
  charging attacks and dangerous ground effects. Attack warnings remain
  readable in the dark. Poison damage repeats while standing in a pool.
- Dungeon passive regeneration and energy recovery are slower. Level-ups now
  restore a portion of lost health and energy instead of a full refill.
- Dash uses 16 energy and has a 2.9-second base cooldown. Its default distance
  is 54 world pixels, traveled over 145ms in collision-checked increments.
  It uses the held movement direction, cancels a basic attack windup, and gives a
  brief invulnerability window. Movement resumes after the dash.
- Attack is the large right thumb button, with the two signature skills and
  dash around it. Interact and Hearthstone occupy a separate dock farther
  up the right edge. Each button tracks its own touch; it won't release the
  movement joystick when the other finger is lifted.
- Existing class abilities remain, with the Rogue's short lunge now moved
  through the same collision-aware dash system.
- Directional action effects, short enemy flinches, brief camera
  feedback, a hit vignette and dash trail make impact readable.

## Loot and inventory

- The baseline Legendary-or-higher chance is about 0.064% **per equipment
  rarity roll**, down from 0.8%. All 14 tiers remain eligible from all floors.
  Bosses and magic find offer limited bonuses. Ordinary enemies drop gear less
  frequently and bosses guarantee one gear item, with a chance of a second.
- Fishing equipment lands directly in the pack. If it is full, the catch is
  placed on dry walkable ground at the hero. Previously stored invalid drops
  are relocated to nearby walkable space when entering a saved dungeon.
- 96 persistent backpack squares and individual equipped slots. Tap items to
  inspect stats and comparison score. Drag between squares, onto equipment
  slots, or from equipment into the pack. Use arrow buttons to scroll the pack
  if full. Equip, unequip, salvage or confirm permanent discard. One main
  weapon must stay equipped. Auto-equip remains configurable; existing settings
  are retained, and new games default to manual equipping.
- Borin Copperhand, a permanent trader near the Hearth arrival point, buys
  unequipped items. Approach and tap Interact. Selling from the inventory
  outside the trader screen is removed. Salvaging yields materials, not money.

## Art and exploration

Original irregular stone paving, cool underground darkness, warm torchlight,
player-centered occluded lighting and limited minimap visibility. The previous
compact seven-class sprites, cloak toggle, pets, doors, collision map, room
generator and warm structured Hearth are retained. The visuals and code are
original and do not reproduce Pocket Rogues artwork, layout or assets.

## Verification

The v1.4.1 patch passed 448 direction/movement combinations across all seven
classes, contact-time reacquisition, reach and wall checks, and projectile
dodging in a simulated JavaScript runtime. Physical iPhone testing remains pending.


The game scripts were syntax checked and loaded together with a simulated DOM
and a real Canvas renderer. Tests checked two-finger dash input, progressive
dash distance and release, ballistic projectile dodging, stronger hazards,
migrating old enemies, fishing with free/full slots, water-loot relocation,
inventory move/equip/unequip/drag rules, trader sales, save validity, all seven
classes' signature abilities, 60 procedural floor connectivity cases, and
rendering an actual dungeon frame. Native iPhone Safari and physical
multitouch have not been tested; balance requires playtesting on your device.

## Retained v1.2 — The Great Inn

### Hearth expansion

- 88 × 67 tile Hearth with 17 accessible rooms, wall dividers, passage openings, solid
  stone and timber architecture, a fireplace recess, coordinated hearth seating,
  a taproom with a fitted bar, separate kitchen/pantry, four guest chambers, library
  reading alcoves, a saga gallery, three separate craftsmen's workshops, cellar,
  arrival vestibule, retreat, vault, and a winter garden.
- 372 available furnishing records (all previous 300 retained by ID, plus 72 new).
  Discoveries populate meaningful reserved slots, not arbitrary rooms. Dining furniture
  surrounds tables, books sit on shelves or desks, casks sit behind the bar, beds and
  cabinets share guest rooms, crafting stations sit in their corresponding workshops.
  The last five previous table records now have room-appropriate names and visuals.
  Decorative records use a mix of original atlas silhouettes and stylistic variants;
  they are not 372 independently painted unique sprites.
- The starting longhouse is mostly bare: only the building, structural fixtures,
  windows, lights, the fireplace, fitted counters, and display shelves are present.
  Loose furnishings remain earned. Rescued craftsmen get functional workstations
  even before their workbench discovery is found. Furnished home chests are permanent,
  not loot containers.
- All seven dwarves receive original detailed, compact, shaded pixel-art sprites.
  Separate idle, stride and attack artwork is provided for south, east, and north,
  with west mirrored from east. v1.3 replaces the earlier two-pose walk loop with the new gait and cloak artwork. This is a 32-bit-inspired
  visual style, not a change to the browser game engine.
- Two original furniture atlases (32 detailed shapes) complement the prior procedural
  assets, with additional wall-mounted textiles, decorative shelves and rugs.
- Warm light, animated furnace glow, rich oak floors, masonry, door jambs, collision
  footprints and depth-sort layering. Dungeon chest and furnishing-discovery artwork
  also uses new assets, while the original dungeon map generation and enemy art are retained (combat updated in v1.4).

## Your save

The existing `deephearth-v1` local storage key and JSON save schema are unchanged.
All old characters, levels, currency, equipment, talents, recipes, discoveries,
craftsmen, dungeon runs and positions are retained. Characters saved inside the old
Hearth spawn in the new entry vestibule once; this is intentional because the building
has been rebuilt. Legacy saved dungeon seeds preserve their original map algorithm.

## Play

- WASD/arrows or touch joystick: move.
- Space or hold Attack: basic attack.
- 1 and 2 or ability buttons: signature abilities.
- Shift or dodge button: dodge.
- E / Interact: discover objects, collect caches, meet craftsmen and descend.
- H / Hearthstone: return to the Hearth or return to the saved dungeon.
- Gear, crafting, journal and settings are on the quick menu. Cloaks remain toggleable.
- Export JSON saves regularly; restoring uses the same file format as before.

## Validation

The game scripts were exercised in a JavaScript + Canvas harness using the actual
embedded atlases. All 17 rooms were reachable both bare and fully furnished, with
372 distinct saved furnishing IDs, no overlapping solid furnishing footprints,
and the designated wall-mounted lamps intentional. 300 procedurally generated dungeon
maps passed connectivity, 90 passed collision connectivity, 60 packed maps regenerated
identically, and 48 legacy v1.0 saved maps retained their original geometry. Smoke
tests covered seven classes, combat/leveling, bosses/descent, gear and currency,
crafting/recipes, Hearthstone return, previous save migration, and permanent home
chests. Preview PNGs are rendered from the in-file game, not concept art. The actual
browser binary was unavailable in this workspace, so a mobile browser playtest
after deployment is still recommended.
