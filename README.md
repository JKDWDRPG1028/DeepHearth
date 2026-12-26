# Deephearth v1.3 — Steady Footsteps

A focused movement, character scale, cloak, and mobile input update for the original
top-down fantasy pixel-art dungeon crawler. Existing v1.2 gameplay, Hearth architecture,
decor collection, progression, and save format remain intact.

## Install the update

1. Export your existing JSON save as a backup.
2. Extract **Deephearth-v1.3-update-only.zip** into your existing v1.2 repository.
3. Upload every extracted file to the repository root, replacing matching files.
   Both new files, `motion-assets.js` and `motion-art.js`, are required.
4. Commit, wait for GitHub Pages deployment, and reload the site.

For a fresh install, extract the full **Deephearth-v1.3.zip** into the repository root.

## v1.3 changes

- Characters are now approximately 32–35 pixels tall instead of 55–61 pixels.
- Eight distinct walking frames per facing, anchored at the feet, with steady head,
  torso, armor and weapon positions and alternating footsteps.
- Walk animation follows actual displacement, rests on release or blocked movement,
  limits extreme animation rates and avoids rapid facing changes around diagonals.
- Cloaks are attached beneath the shoulders, with rear/side silhouettes that move
  with the character. The existing cloak toggle is preserved.
- Suppresses game-surface text selection, long-press callouts and drag behavior;
  touch tracking handles release, cancellation and additional fingers.
- Validated atlas frames, simulated touch/mouse movement and cancellation, and
  existing game regression tests. Physical iPhone Safari has not been tested.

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
  also uses new assets, while v1.1 dungeon maps, enemy art and mechanics are retained.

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
