# Deephearth v1.65 — Worldroot & Builder's Expedition

**Install:** Export a JSON save backup from your current game first. For a working v1.64.10 deployment, extract the update-only ZIP and upload **all extracted files directly into the root of the existing DeepHearth GitHub repository**, replacing matching files. Do not upload the ZIP itself or create a nested folder. If your deployment is incomplete or you are updating from an older version, use the complete ZIP instead. Keep the same GitHub Pages URL, browser/profile and save data. Do not reset progress, clear website data, or downgrade after earning v1.65 rewards. The save key is still `deephearth-v162`. After Pages deploys, reload the same URL. Previous 1.64.7–1.64.10 launch aliases are refreshed too.

## Worldroot and combat
- All 2,520 nodes, orb cost, prerequisites, 21 crowns and 42 cosmetic rewards remain intact. No character reset or refunded/free orbs.
- Poison, bleed, fire and frost now preserve their next tick time when reapplied. Reapplication refreshes rather than stacks, and a stronger active Blood Razors bleed is not overwritten by a weaker passive. Damage per tick was recalibrated with a rank-sensitive factor, so proper ticking does not cause runaway full-tree damage.
- Hard stat caps are unchanged. Root stat points clipped by a cap now contribute restrained diminishing-return overflow mastery (up to but never reaching 12% extra maximum primary resource, 6% passive resource recovery and 20% ordinary health recovery). Direct gain and tentative overflow are shown for the selected node at current equipment, including already-owned nodes.
- Precision, Retaliation, Ambush, Graveward, Fury and Holy gain small post-ceiling benefits rather than stopping entirely at their old ceilings. Normal primary scaling persists.
- Ambush requires an untouched foe and refunds energy at most once per genuine stealth activation; retains its per-target burst and stun.
- Passive Fury has a brief 0.8-second minimum gap between passive proc windows; active Fury skills remain active.
- Target-dependent skills check for a valid target in range and line of sight before spending resources or cooldowns. Shadow Strike uses its actual reachable lunge distance. Deliberate area casts and self-support skills remain usable without enemies. Healing passives can trigger on lethal successful hits.
- Defensive shield skills have minimum cooldowns, and a shared recovery between shield skills prevents alternating Sacred Bulwark and Rune Bastion to negate downtime. Sacred Bulwark retains its six-second baseline, scales to at most eight seconds, and shares a recovery window. Astral Sanctuary retains early 22% mana restoration with a 48-mana ceiling; this caps net recovery at 24 mana after its 24 cost. Independent survival, healing and companion abilities were not globally weakened.
- Talent purchases (including a crown and its heirlooms) and fragment forging commit atomically; if storage fails, costs and rewards roll back, without reporting success. A full appearance pouch can claim a crown pair later.
- Ordinary class base damage, global enemy difficulty, gear rarity, general XP, talent-orb rates and Ascension roll rates remain unchanged.

## Inventory
In Inventory → Equipment, tap **Auto-equip** to cycle Off → Combat → Exploration.
- Combat evaluates resulting whole-character combat power, offense and durability including current talents, set bonuses and hard caps; it rejects reductions in overall estimated combat power and limits either component's permitted tradeoff.
- Exploration weighs useful finding, gold, fishing and movement bonuses while rejecting large combat sacrifices.
- Locked, unique, set and previously reforged worn items are protected. Special items may be equipped manually. Items are not destroyed and existing gear is not forcibly reevaluated.

## Builder's commissions
At the Hearth, open the Hearth menu → Builder's commission → Manage.
- Select a supply category to explore, or an already discovered item type to specifically seek. Non-magical categories prioritize undiscovered types. Magical categories retain weighted rarity; rare individual mystical commissions have a lower chance.
- Fresh frontier floors can contain one extra matching physical cache. This does not grant stock upon selection, add free objects to the Hearth or retroactively change packed floors. You must locate and collect the cache like other supplies. Revisits do not generate the additional commission cache.
- New round/common paving caches yield 8–12 units; roofs and walkable bridge modules 6–10 units. Normal and commission caches both use these ranges.
- Every type still has exactly one named plot regardless of quantity. All materials must be found, repeat findings are unlimited up to the existing safe numeric representation, display counts sum cosmetic variants, and existing placements, terrain, structures and stock remain unchanged. Discovery history permits seeking an item even when its stock is zero.

## Mastery expeditions and reforging
At the Hearth menu → Mastery expedition → Manage, choose a material or a Master's forge writ when eligible. The exact mastery, depth and number of required clears are listed for each eligible pursuit.
- Superior materials: relevant rescued craftsman, mastery 51, depth 15, 2 qualifying floors.
- Epic: mastery 95, depth 25, 3 clears; Exalted: 135, depth 40, 4 clears; Legendary: 180, depth 55, 5 clears; Ancient: 225, depth 75, 7 clears.
- Each qualifying frontier floor requires a confirmed deathless clear, guardian, both Worldroot minibosses and at least 80% of enemy population, excluding ward stones and adaptive summons. Progress counts on descent. Revisits and repeat credit for one floor are excluded. Once completed, one selected ingredient is awarded, and the same pursuit can be completed again. Changing the pursuit discards incomplete progress after confirmation.
- Forge writ: rescued blacksmith, Blacksmithing 135, depth 40, three qualifying clears. At Hearth inventory reforge confirmation, explicitly spend one writ for a 30% discount up to 2 gold on one Epic-or-higher upgrade. Existing item identity, rolls, value, rarity, sockets and condition are preserved. Save failure reverses the writ expenditure and gold/level change.
- The next-floor preparation screen presents recommended character and average gear level. It appears for Chaos Orb preparation and warns when descending underprepared even without an orb; the warning is advisory, not a level gate.

## Testing and limitations
Re-ran all 12,670 Worldroot structure/purchase/invariant assertions, 2,520 legal purchases and 42 crown awards; 924 stationary 90-second combat-effect scenarios with all seven classes (final coefficient calibration); all 14 root oaths with and without targets; 1,926 focused release regression assertions including 1,960 matched gear comparisons, paid and failed transactions, shared shield lockout, and 12 commission floors. The original gear/loot regression executed 120 real kills and collection/reload checks on 15 floors; the large-cellar test recovered 3,000 placed items with a million-unit synthetic stock. Orb and fragment rates still match 2.2 million rolls. A v1.64.10 synthetic saved character was opened in v1.65 with its ten nodes, earned crown, gear identity, stock amounts, scaled placement and terrain cut preserved; 28 migration/UI/frame assertions passed. Fresh startup and missing-asset diagnostics were tested. Actual guardian AI was exercised in 14 isolated, synthetic level-100 Epic full-tree combat trials at Threat I/V (other foes and ward stones pre-cleared, no sophisticated kiting). These were runtime tests, not an equal-skill win-rate estimate.

Full-tree level-100 Rare stationary DPS compared with v1.64.10 increased roughly 10.7% Rogue, 9.6% Sorcerer, 6.2% Archer; Berserker decreased ~4.9% with the new Fury downtime. This preserves the mechanics while limiting the larger uncalibrated increase predicted by the audit. Other class base damage and early mana regeneration were deliberately not globally adjusted. Real mobile play balance should be observed before further tuning. The tests use the actual game code in a native canvas-backed VM with simulated DOM/storage, not a physical iPhone. A headless browser could not launch in the local environment, so the browser/device-specific visual and touch behavior must still be verified after deployment.

---

## Previous release history

# Deephearth v1.64.10 — Architectural Detail & Startup Recovery

INSTALL: Extract the ZIP into the ROOT of the existing DeepHearth GitHub repository. Overwrite existing matching files. Do not create a nested directory. Keep the same GitHub Pages URL, browser, and browser profile. Do not reset progress or clear browser website data. Once GitHub Pages deploys, reload the usual URL or open play-v16410.html. The previous v1.64.7–1.64.9 launch aliases now point to this same build. Export a JSON backup as soon as the title is accessible.

The live v1.64.8 deployment was missing wildlands-v1646.js, a required item-registration dependency (HTTP 404). This release includes it explicitly in both packages. The main title now appears before generating the gameplay world. A startup error is displayed with the missing filename and a raw existing-save export button, instead of a blank dialog. Five large optional art atlases are now ordinary PNG assets so JavaScript startup does not have to parse their base64 data. Their original procedural fallback remains available while they load. No save-key, item-ID, or ownership-rule changes have been made.

Combined architectural art phases 3 and 4:
- 51 roof variants (31 shapes): textured shingles and roof junctions, corners, slopes, gables and valleys; the old placement outlines and angles remain.
- 10 castle/masonry pieces, 42 paving stone variants including rounded stones, and 12 walkable bridge variants.
- 115 updated architectural appearances, retaining existing placement rules, rotations, scale settings, collision, stock, and dungeon discovery.
- Earlier 594 arcane/furnishing appearances and 35 wildlands items remain upgraded. Discovery still drives stock; the new graphics do not grant items.
- The procedural bookshelf/book-stack system and any remaining decorative styles are future work.

The full recovery ZIP has every active dependency. The update-only ZIP is designed for the verified live v1.64.8 deployment. Both include the five PNG files; do not omit them.

---

# Deephearth v1.64.8 — Arcane & Furnishing Detail Overhaul

**Update from v1.64.7:** Export a JSON backup first. Extract the update-only ZIP into the existing game directory, overwriting matching files. Launch index.html or play-v1648.html on the same site origin. Do not launch older play pages after updating.

- Combined phases 1 and 2 of the visual upgrade: 60 individually illustrated arcane relics, laboratory items, tower furnishings, and royal treasures; 34 older builder's-cellar supply appearances (sacks, barrels, open barrels, crates, weathered swords, skulls, cherry trees); all 372 original discoverable Hearth furnishings; and all 128 collectible ornament appearances. In total, 594 existing appearances are routed through the new detailed artwork.
- 126 original painted transparent sprite assets across two packed offline-safe atlases. Ordinary furniture and ornaments preserve their existing material variations through texture-preserving color treatments; not every named material has a unique silhouette.
- The existing 35 detailed wildland and runestone items remain intact. Art changes only; all old item IDs, stock plots, names, dungeon discovery behavior, stock quantities, size sliders, rotations, collision footprints, and saved placements remain unchanged. Existing discoveries gain the updated look without needing to be found again.
- Roofing, masonry, paving stones, bridges, and the dynamic collectible bookshelf contents / book stacks are intentionally left for the following art phases.
- Native-canvas test coverage: all 60 mystical designs, 34 legacy builder's-cellar variants, 372 original discoverable furniture IDs and all 128 decorative collectible variants, actual home prop rendering, transparent cutouts, scaling and rotations, bounded tint cache, and the prior save, stock, terraforming and bridge regression suite. A full on-device mobile playtest has not been performed.

---

# Deephearth v1.64.7 — Wildlands Detail Overhaul

**Update from v1.64.6:** Export a JSON backup first. Extract the update-only ZIP into the existing game directory, overwriting matching files. Launch index.html or play-v1647.html on the same site origin. Do not launch older play pages after updating.

- All 35 Wildlands & Runestones items now use original high-detail, transparent pixel-painted sprites, created with the existing Deephearth woodland atlas as the art-direction reference. The same warm woodland lighting, irregular stone surfaces, weathered rune grooves, tiny leaves, flowers, and individual blades are used across the collection.
- The 35 sprites are packed into a single 1288×920 transparent atlas embedded in the game. The rendering uses the atlas directly at the selected architecture scale to preserve detail when enlarging items. If the atlas has not decoded yet, the earlier art is a temporary fallback; the high-detail version replaces it automatically when available.
- Art only: the 35 existing item IDs, names, default footprints, dungeon discovery rates, unlimited repeatable collection, stock plots, counts, size settings, rotations, and saved placements are unchanged. Already discovered and placed items automatically receive the new appearance.
- The water fix and other v1.64.6 gameplay features remain in place. Native-canvas tests decoded and rendered all 35 detailed sprites and validated their transparent cutouts, unique atlas rectangles, size ranges, cache generation, old stock migration, water and bridge behavior, and save compatibility. No full iPhone playtest has been performed.

---

# Deephearth v1.64.6 — Wildlands & Runestones

**Update from v1.64.5:** Export a JSON backup first. Extract this update-only ZIP into the existing game directory, overwriting matching files. Launch index.html or play-v1646.html on the same site origin. Do not launch older play pages after updating.

- 35 original wilderness furnishings: 7 rock formations, 7 shrubs, 7 grasses/reeds, 7 wildflower varieties, and 7 distinct carved runic boulders. Each is independent, decorative, walk-through, rotatable and resizable via the existing 25–250% architecture slider.
- New IDs append after all existing items. No old quantities, item identities, placements, water cuts, or other game systems are changed.
- The Builder’s Cellar now has 192 single-type stock bays, with 244 appearance templates in total. Five new labeled rows are connected by the same walkable stone aisles and marked count displays. All old bays retain their positions. New stock begins at zero.
- Newly generated regular dungeon floors attempt one independent non-runic wildlands cache, a 75% chance of another, and a 38% chance of a runic boulder cache when reachable space allows. Rock bundles contain 1–3 items, shrubs 2–4, grasses/flowers 3–5, and runic boulders 1–2. They do not replace previous supply rolls. Existing generated floors retain their original caches. Every design can be found again without a gameplay collection cap (the existing JavaScript safe-integer and browser storage limits still apply).
- Grabbing reserves one found piece from its stock plot; confirming placement consumes one, and Cancel restores the reservation. The Repeat action now also works for planted wildland pieces, preserving the last placement size and rotation as with bridge/paving pieces.
- Automated native-canvas and JavaScript checks covered all 35 new renderers, 220 fresh dungeon floors (460 wildland caches including 78 runic cache occurrences; all 35 types discovered), actual reachable cache positions, a single 1,255-copy stock stack, pickup, size adjustment, stair carrying, placement, repeat, cancellation and reload, plus the existing terraforming and bridge regressions. Full mobile playtesting has not been performed.

---

# Deephearth v1.64.5 — Seamless Water

**Update from v1.64.4:** Export a JSON backup first. Extract this update-only ZIP into the existing game directory, overwriting matching files. Launch index.html or play-v1645.html on the same site origin. Do not use older play pages after upgrading.

- The original Rune-water and every existing or newly carved land-removal circle are rendered as a single continuous surface, using the same world-aligned water atlas, opacity, depth palette and raster resolution. Shoreline shading follows the outside boundary of the union, not the internal edges of the individual cuts. Old bank rocks and reeds no longer remain inside the expanded water.
- Water geometry, fish navigation, brush sizing, architecture placement, stock counts, bridge collision and save format are unchanged. Existing waterways automatically adopt the new rendering, without recreating them.
- Dry terrain is cached; subsequent single cuts/undo operations repaint only the affected region. First/last cuts repaint the whole shoreline. The highlight remains a non-destructive preview.
- Native-canvas tests compare the actual textured original and expanded pond, including unchanged deep-water pixels and full restoration after undo. Full mobile playtesting has not been performed.

---

# Deephearth v1.64.4 — Riverstone & Fine Architecture

**Update from v1.64.3:** Export a JSON backup first. Extract the update-only ZIP into the existing game directory, overwriting matching files. Launch index.html (or play-v1644.html on the same origin). Save key unchanged. Do not open older play pages after the update.

- All 36 modular paving designs now have individually irregular, rounded, textured stone silhouettes. Their original discovery IDs, unplaced quantities and placed positions remain intact; their art and names change automatically. The classic hexagonal paving and the 12 existing bridge designs are preserved.
- The compact right-side vertical slider appears only when holding a resizable furnishing or editing water. Items resize from 25–250% in 5% steps; bridges from 50–200% with the original 100% size unchanged. Services, NPCs and fixed structures are not resizable. The selected item scale is saved with each placement, restored on Cancel, and remembered by Repeat. Every successfully placed stock item still consumes one discovered copy regardless of size.
- Tap a point on the game canvas to aim a held item or water brush, then Place or Carve. Paving uses one-world-pixel positioning; default-sized bridges preserve the common 16-pixel lattice. Resized bridge modules have finer two-pixel positioning and use their resized deck for walking collision. Mix tiny stones among larger stones and overlap them decoratively; smaller stones render over larger ones.
- Water brush diameter is continuously adjustable from 8–192 world pixels in 4-pixel steps, starting at 16; the Size button cycles presets for convenience. The highlight updates before committing and all cuts must overlap existing water. Tiny cuts have proportional shoreline bands and need only a small wet connection; fish may not fit through the narrowest channels. Undo restores the last cut. Existing saved cuts remain compatible; up to 4,096 cuts can be stored.
- Automated JavaScript/native-canvas tests cover old-save compatibility, source loading, stock discovery/reservation, cancel and repeat, 25% and 250% scale, exact fine aiming, cross-stair carry, resize persistence, scaled bridge footprint, tiny water cuts and undo, 192-pixel brush, existing stock and bridge behavior, and all 209 appearance renderers. Full mobile playtesting has not been performed.

---

# Deephearth v1.64.3 — Waterways & Stonework

**Update from v1.64.2:** Export a JSON backup first, then extract the update-only ZIP into the existing game directory. Overwrite matching files and open index.html or play-v1643.html on the same site origin. Do not open older play pages after updating. Save key unchanged.

## Circular terraforming
Visit Eirik in the arrival hall and enter architecture mode. Tap **Water**, then tap the visible ground/shoreline to aim a circular brush. **Size** cycles 32, 48, 64 or 96 world-pixel radii. Cyan shows exactly the land that would be removed; red marks an invalid target. **Carve** confirms the displayed circle. Every new cut must overlap existing Rune-water with a fish-sized connection, and the character must stand outside the cut. **Undo** restores the most recent cut (LIFO); **Objects** exits the water tool. All characters share the edits, which are saved immediately. Up to 768 saved circles are supported. Buildings, original crossings, farm, dock, key services and placed paving are protected. Default vegetation submerged by a cut is hidden and reappears on undo. Fish and boats use the expanded water; the fish navigation graph is refreshed when leaving architecture mode to avoid rebuilding it for each cut.

## Modular construction
36 named paving patterns (32×32) and 12 bridge styles (48×48), all original rendered assets. Pieces use a 16-pixel placement lattice; use adjoining or slightly overlapping modules to form continuous walkable crossings. Bridges can connect to land, existing decks or each other and must be placed from a reachable area. Paving is walkable on land or a bridge, not unsupported water. Stepping off a deck still encounters water collision, and a bridge supporting the player's feet cannot be grabbed. The **Repeat** button becomes available after placing a discovered paving or bridge stock piece in the Hearth: it reserves one additional found copy of that same item type, without a new trip downstairs. Placing consumes the reservation; cancelling or exiting before confirmation does not.

## Consolidated cellar
157 permanent item-type plots across seven labeled sections, with 209 underlying cosmetic-variant templates. Compared to 161 old appearance plots, 52 redundant plots have been consolidated even after adding 48 new designs. Same-named cosmetic finishes now share a single plot and total; each grab selects an available actual variant, preserving old unplaced quantities and already-placed appearances. Zero-count plots remain dim and cannot be taken. No new item is granted automatically. Fresh dungeon floors have independent paving (90%) and bridge (75%) cache attempts, usually 3–5 copies. Existing generated floors retain their caches. Existing non-infrastructure and mystical discovery systems remain.

Automated native-canvas/JavaScript tests cover previous stock IDs and quantity aggregation, no free stock, discovery and duplicate prevention, reserve/cancel/repeat, circle validation, preview non-mutation, actual water collision, connected fish navigation, terrain undo and reload, deck seam collision, bridge removal safety, valid save snapshots, actual pickup/stair travel/placement, natural dungeon discoveries, and all 209 appearance renderers. A human browser/mobile playtest has not been performed.

---

# Deephearth v1.64.2 — Arcane Builder’s Cellar

**Update:** Export a JSON backup first. Extract the update-only ZIP into the existing v1.64.1 game directory, overwriting matching files. Open index.html, or play-v1642.html at the same site origin if cached. Do not launch an older version after upgrading. Save key unchanged; no reset needed.

- 26 additional roof silhouettes, including left/right 15°, 30°, 45°, 60° and 75° slopes; inner valleys, curved corners, hips, gables, straight/diagonal ridge caps, T and cross junctions, full/half panels, and a turret cap. New roof pieces rotate in 90° steps.
- 60 original discoverable fantasy furnishings across Arcane Relics, Alchemy & Tower, and Kingdom Treasures. Small relics can be placed on tabletops; floor seals remain ground decorations. These are decorative, not combat gear.
- Consolidated cellar: 161 fixed, numbered appearance-specific stock bays with walkable stone aisles, two longitudinal corridors, section signs, and short branches to every stock spot. The 75 original appearances and 86 new appearances are all repeatable. Zero-count bays remain dimmed and cannot be grabbed.
- Every fresh supply cache adds a quantity to one appearance. New dungeon floors keep one to three construction caches plus independent mystical furnishing rolls (80% and 25% extra rolls); rare artifacts remain weighted. Previously generated old caches retain their original IDs and collection behavior.
- Existing collected-but-unplaced pieces are credited into their matching variant stacks exactly once. Previously placed pieces keep their original IDs, locations and rotations. Grabbing a stock item reserves a single copy; cancelling or reloading before placing does not consume it. Confirming placement decrements the stock and records a unique scene instance. All characters share the same supplies and layouts. The number above each bay reflects available copies.
- New art is cached by appearance; hundreds of collected copies do not create hundreds of cellar props. Practical storage limits still depend on the browser's localStorage capacity and the number of actually placed objects.
- Automated JavaScript gameplay harness (native canvas, mocked DOM/storage): archive IDs, old-save migration, stock quantities, repeated cache generation/collection, zero-count and distinct slots, staircase carrying, cancellation, placed instance identity, save validation, rendering all 161 appearances and reload/rebuild tested. A full browser/mobile playtest could not be performed in this environment.

---

# Deephearth v1.64.1 — Resident Architect

**Update:** Export a JSON backup first. Extract the update-only ZIP into the existing v1.64 directory and overwrite matching files. Open index.html or play-v1641.html on the same origin if an older page is cached. No restart needed; save key unchanged.

- The Architect is permanently available in the Arrival Vestibule, near the spawn point, vendor and class trainer. No rescue or dungeon discovery required, even for existing characters.
- The class trainer's default location is now in that same hall. Existing custom vendor and trainer placements are preserved; the Architect's old placement is reset so he always remains available here.
- New dungeon craftsman rescues exclude the Architect. Previously generated unclaimed Architect rescue props are removed; other craftsmen and discovery systems are unchanged.
- Existing furnishings, architecture layouts, cellar collections and dungeon progression remain intact. The resident Architect cannot be moved away with architecture mode; other movable objects and people retain their previous behavior.

Automated tests passed for old-save migration, fresh characters, spawn room placement and interaction, remaining craftsman rescues, and cellar movement, construction collection, carrying, placement and persistence. No human mobile playtest performed.

---

# Deephearth v1.64 — Merciless Depths

**Update:** Export a JSON backup first. Extract the update-only ZIP directly into the v1.63 game directory and overwrite matching files. Open index.html, or play-v164.html at the same site origin if stale. Save key unchanged. Already-generated floors retain their original adaptive stats, roles and basic attack coefficient; new frontier floors use the new system. No restart required.

- Adaptive threat I–V: Dormant, Stirring, Hostile, Merciless, Overwhelming. Enemy health multipliers +0/25/50/75/100%; damage +0/15/30/40/50%; targets for empowered ordinary foes 0/10/20/35/50% where room eligibility allows. Threat replaces the previous adaptive multiplier rather than stacking another. Early floors are gated: floors 1–2 rank I, 3–5 up to II, 6–9 up to III, 10+ up to V. New Chaos modifiers remain independent and expire as before.
- Combat telemetry measures active combat seconds, health lost relative to maximum, defeated foes (weighted for miniboss/guardian), deaths and permanent combat power. Two fast clears or a strong-power successful clear advances one threat level; repeated deaths or severe struggle lower it one level on the next descent. It never changes mid-floor, and old-floor revisits do not advance it. Worldroot shows current and estimated next threat; HUD zone identifies the current tier.
- New enemy roles have visible labels: Pursuer, Defender, Mender, Executioner, Trapper, Berserker and Bonecaller. Pursuers telegraph a charge; defenders shield nearby active allies; menders can be interrupted; executioners warn of a heavy strike; trappers mark a short-lived poison area; berserkers accelerate when wounded; bonecallers summon one temporary non-looting echo. Dual traits appear from floor 10 on Threat III+. Role specials use the ordinary attack schedule and do not stack multiple role warnings or a reaction warning.
- Basic enemy damage coefficient 30% → 40% on newly generated dungeons. Other encounter settings, three dash charges, dash poison, held block and resting recovery unchanged.
- At Threat V, higher gear rarity weights +30% relative, currency +25%, material drop and bonus quantity chance +25% relative / up to 25% chance of one extra, normal frontier talent orb odds +25% relative. No threat modifiers for cosmetic or secret room probabilities.
- Talent Orb base rates: ordinary enemies 0.75% (formerly 0.25%), minibosses 18% (8%), guardians 30% (15%), settlement 25% (15%), Loom 30% (20%), daily arena 25% (15%), fishing 0.75% (0.5%), pots 0.25% (0.1%). Revisited guardian/miniboss 5%, ordinary half the new base rate. Fragments: 1/2/4/7/12% by enemy rarity; ten fragments still make one orb.
- Automated checks cover all seven classes at representative depths, floor generation, role planning/interrupts/defender/echo, direct damage, save compatibility, threat adjustment, natural reward thresholds, Chaos expiration, and cellar, architecture, Legacy and rogue stealth regressions. Difficulty is not yet calibrated by human mobile playtesting.

---

# Deephearth v1.63 — Builder's Cellar

**Update:** Export a JSON save first. Extract the update-only ZIP directly into the existing game directory, overwriting matching files. Open index.html, or play-v163.html on the same site if cached. The save key is unchanged. New caches appear on newly generated dungeon floors, not already saved floors.

- 902 additional individually collectible construction pieces: 300 hexagonal paving blocks, 30 grain sacks, 40 barrels, 30 boxes, 10 cherry trees, 30 open barrels, 10 rusty sword piles, 2 dragon skulls, 350 roof edges (70 per each of five directions), and 100 castle blocks (ten variants).
- Independent builder-supply caches: one to three on newly generated floors while supplies remain, where suitable spots exist; bulk pieces are often awarded in bundles. These do not replace any existing loot or room rolls.
- Walk down the stone stair in the Rune-water Gallery southeast of the arrival hall to enter the separate storage cellar. Walk up its stair to return. No menu or loading screen is required.
- Found pieces appear in labeled storage bays in the cellar. Activate architecture mode at the Architect, walk downstairs, grab and rotate a piece, then return upstairs still carrying it. You can also return movable decorations to the cellar. Placement and rotation persist across saves; cancelling restores the origin even across levels. Existing decorative freedom remains.
- Functional services, harvest nodes and NPCs remain in the surface Hearth. Quitting mid-carry restores the last saved placement rather than saving a floating object. Reloading in the cellar resumes there. All pieces are account-shared Hearth decor; no restart needed.
- Original programmatically shaded sprite artwork. Automated gameplay tests cover cache collection and uniqueness, all 902 storage slots and rendering, stair movement, carrying, placement, cancel, save/load and departure to the dungeon. Not a human mobile playtest.

---

# Deephearth v1.62.1 — Free Architecture

Update the existing v1.62 installation by extracting the update-only ZIP directly into the same game directory. Export a JSON backup before updating. Open index.html (or play-v1621.html on the same site if cached). The previous save key is unchanged.

- Decorative props can be placed indoors or outdoors, across paths, on bridge edges, beside or over water and walls, and overlapping other props. Map edges clamp the placement anchor; the preview no longer marks normal decorative positions red.
- Custom-moved props are walk-through in the Hearth, so decoration cannot block doors, rooms or bridges. Untouched furnishings and actual walls, water and bridge rails keep their original collision.
- NPCs, harvesting nodes and services snap to nearby clear terrain when needed rather than disappearing into walls or water; in densely occupied spots the original position is the fallback.
- Existing custom layouts still load. Tabletop placement, rotation, grab, cancel and shared layouts remain supported.
- Automated gameplay and UI-harness checks passed for new/reloaded placements, overlap, movement, service positions, map bounds and dungeon collision. No other game systems were intentionally changed.

---

# Deephearth v1.62 — Legacy of the Deep

**Update:** Export a JSON save first. Extract the update-only ZIP into the existing GitHub Pages game directory, keeping every existing asset; overwrite matching files. Once the deployment finishes, use index.html or play-v162.html at the SAME site origin. The in-game menu identifies v1.62. The new save key migrates supported prior saves, and the previous save is retained until an explicit reset. This is a local game build; it has not been deployed to your repository.

- Character Legacy (Menu → Legacy): earned titles, progress records, guardian seals, Oath equipment choices, appearance reserve, earned cosmetic reclaim, Whisp essence, and commemorative weapon displays. Hearth trophies appear when re-entering the Hearth; Architecture can move them.
- Reforge costs: 2x previous price for Common through Superior, 3x Epic and Exalted, 4x Legendary and higher. Original rolls, item identity, and sockets remain. Equipment history records information available since this update; older provenance is not fabricated.
- Targeted gear: frontier guardian seals buy a selected equipment slot at milestones, with randomized rolls. The highest rarities require deep progression and verified deathless Chaos clears. Earned Worldroot/guild appearances cannot be randomly exchanged into or recycled.
- Adaptive pressure uses peak recorded combat power on the previous cleared frontier floor and snapshots at generation. Normal bonuses capped at +60% HP/+30% damage; Chaos retains stronger scaling. Finding an upgrade should feel rewarding. Existing generated floors can retain their saved difficulty until the next descent.
- Failed-to-discover leads accumulate on real frontier clears: guild and Loom 25, companion sanctuary 60, Eldr relic 15, World Tree shard 10. Natural discovery rates are preserved. Revisited miniboss/guardian talent orb chance is reduced to 2.5%; frontier chances remain.
- Heroic and Saga-worthy Oaths grant better rewards, including talent orbs and selectable Epic equipment for qualifying Oaths. Duplicate Whisps grant scrap and essence; five essence and a Rare+ Chaos clear let you select a missing Whisp.
- After 20 eligible frontier guardian kills without a class-usable cosmetic, a class-usable appearance is guaranteed. Natural appearance rates remain unchanged. Class-specific cosmetics have a reserve for overflow and uncollected drops on descent.
- Tests: automated JavaScript gameplay and UI-harness regression and focused progression/save/placement checks. Not a substitute for a long human mobile playthrough. Previously completed milestones use recorded game state; newly tracked achievements start with the new release.

---

# Deephearth v1.52 — Runehaven: Marked Hearth

## v1.47.2 — Clear Architecture
- Architecture no longer draws a large full-width help panel or central activation message. Compact circular Done, Next, Rotate, Floor/Table and Cancel buttons sit above Grab/Place (beside it on landscape). Only applicable controls appear. The target name and placement validity move below the minimap. All existing placement, rotation, collision and exit protections remain.
- Chaos Orbs were confirmed to drop from actual breakable dungeon pots only. Across 36 generated dungeon floors the sample contained 3–12 pots, mean 5.81. Natural drop probability remains 2% per pot; all six natural tier odds remain unchanged. After 49 consecutive eligible pot misses, the 50th pot guarantees a Common orb if the natural roll misses. Any orb drop resets the per-character count, which is persisted; existing saves start the count at zero because prior pot history was not tracked. Orb drops add a rarity-colored log message and small ground beacon. Pickup and all bank/scrap features are unchanged.
- Seven focused tests passed, alongside 15 Chaos and 10 Chaos Safeguard regression checks, the existing furnishing placement and rendering test suite, and real generated-floor loot interaction/pickup/save validation. Physical iPhone/browser visual verification was not possible; the mobile layout was updated in CSS and its control states tested.
- Export JSON before installing the cumulative update-only archive at your GitHub repository root, overwriting matching files. The complete build is also supplied.

## v1.47.1 — Chaos Safeguard
- On the third death associated with an active Chaos dungeon floor, all orb enemy stat/element, recovery/movement, trap and reward modifiers are stripped and all orb-added traps disappear. The per-floor death count persists across saves and Hearth returns. Keep defeated foes, map exploration, opened entrances, spent containers and earned loot. Normal death penalties still apply; the consumed orb is not refunded. Floor resets do not regenerate or reroll the map. Previously active v1.47 floors use their original normal enemy-generation formulas to restore stats.
- Chaos Orbs are individually displayed in Material satchel > All or Chaos Orbs, with exact difficulty/reward modifiers. The original carried orbs migrate unchanged. Carry up to 96 unique orbs, deposit and withdraw in the shared bank's Materials & supplies grid (tap or drag), rearrange bank cells, and share across classes. Banked orbs cannot be consumed at the stairs until withdrawn. Select a carried orb to salvage for 2, 4, 8, 16, 32 or 64 crafting scrap by tier, or destroy it without recompense; both actions require confirmation.
- The bottom-left log now colors loot messages by the item's actual rarity, including all 14 gear/appearance rarities, materials, orbs and gear/fish recipes. Ordinary status messages keep their neutral color. Multi-item gathering reports use separate color-coded entries.
- The cumulative update-only archive contains all files changed from v1.34 through v1.47.1; extract at the repository root and overwrite matching files. Export a JSON backup first. Automated gameplay, save and grid tests run; physical iPhone play-testing not performed.

## v1.47 — Chaos of the Depths
- Rogue guild Stealth retains its 15-second duration, 20 energy cost and no cooldown, but now uses the same 112-world-unit, wall-blocked, smoothly turning patrol detection cones as pet scouting. Visibility is extended to Raven-like scouting sight, and nearby tactical traps display their correct scouting colors even with a non-flying companion. Walking speed is 70% of normal. Entering a cone immediately reveals the Rogue and alerts the detecting foe; attacking, dashing, or resting also breaks Stealth. Walking still discovers the map normally.
- Breakable dungeon pots alone have a 2% chance to drop a Chaos Orb. Conditional rarity odds: Common 62%, Uncommon 24%, Rare 9%, Epic 3.5%, Legendary 1.2%, Mythic 0.3%. A dedicated 96-slot pouch is accessible in Pack or Materials. Every orb has a permanently rolled set of distinct difficulty and reward affixes, 1+1 at Common through 6+6 at Mythic. Inspect exact numbers before use. After killing a floor boss, approach the stairs and choose an orb for the next new floor, or descend normally; no stacking multiple orbs. Active modifiers and pickups persist on save/return; side chambers and revisits are not modified by a newly selected orb.
- Difficulty affixes include six elemental affinities (+8–14% enemy damage, at most two elements distributed among enemies), increased recovery speed and movement, health, damage and defenses, 30% slowing on successful enemy direct hits, and 3–5 additional explosive traps plus 15% trap damage. Attack warnings keep their original reaction windows. Rewards are selected independently: Epic+ rarity odds +18–30% relative, gear drop chance +14–25%, hidden entrance chance +12–22%, currency +16–30%, kill XP +12–22%, ingredient chance +15–28%, equipment recipe chance +15–30%, and higher ingredient-grade odds +12–24%. Cosmetic odds are never modified by orbs.
- Common through Superior appearance drop chances are 20% higher relative to v1.46. Upper rarities retain their old chances. A per-character, save-persistent dry streak resets on any actual cosmetic drop; the 20th new main-dungeon boss without a cosmetic drop guarantees a Common appearance if its normal roll fails. Existing saves start the count at zero; revisited floors and side bosses cannot advance it. All eligible sources remain enemies and breakable pots only.
- Export a JSON backup before installing. The cumulative update-only archive includes changes from v1.34 through v1.47; extract its contents at the repository root and overwrite matching files. The full build is also supplied. Automated tests cover both new systems, save migration, earlier guild/combat/scout mechanics, and generation. Physical iPhone play-testing not performed.

## v1.46 — Eldr's Radiant Covenant
- The Cleric alone can discover the sealed chapel (3% chance per newly generated dungeon floor before discovery). The Sanctum of the First Dawn contains three combat rooms of nine empowered foes total and three alternating poison gauntlets, each with four telegraphed two-shot poison dart traps. Clear the guards and reach Eldr to swear the oath. He permanently relocates to the Hearth and offers five sacred-treasure assignments.
- The oath grants +12 world units of normal mace reach, and a 15% chance per successful normal attack to proc Rejuvenation at below-full health: 5% maximum HP each second for four seconds, non-stacking, with eight seconds of internal recovery from activation. The ability is always passive and listed in character statistics and the ability codex.
- Each newly generated dungeon floor after initiation (outside revisited floors and side chambers) has a 5% chance to hold the active assignment treasure. Collect it directly and report to Eldr. All five relics return a total of 1,500 reputation, XP, and two exclusive Godforged cosmetic rewards: Seraph’s Benediction (winged gilded mace) and Mantle of the First Dawn (ivory/gold feathered hooded cloak). The final turn-in requires two free appearance slots; the quest cannot lose its reward if the bag is full.
- Rogue's original Shadow Strike now interrupts an enemy's wind-up and stuns for three seconds when the strike connects, including the lunge impact. Bosses retain the game's existing 0.35-second stun cap and scripted catastrophic attacks remain protected.
- Existing saves retain equipment, appearances, permanent stat bonuses, and any unlocked World Tree Palace. Former Cleric membership in Odin's order is archived; existing shards transfer without duplication to the Sorcerer's initiated Odin progression. Clerics can now discover and earn Eldr's separate oath.
- Tested using programmatic gameplay and actual Canvas rendering: 18 focused checks, 14 poison/combat regression checks and 22 scouting/expedition checks. No physical iPhone playtest was performed.
- Export a JSON backup before updating. The cumulative update-only archive includes the previous recent update files; extract at the existing repository root and overwrite matching files. The new full archive contains the whole game. Existing save keys and save version remain unchanged.


## v1.45.2 — Clear Scout
- Scouting controls (Stand, Recall, Mark) now occupy the unused bottom-right combat-control area above the navigation bar, with a compact countdown directly below. The rest-only controls remain in their original right-side location.
- The large enemy/trap information panel and travel-distance readout are removed. Enemy names are omitted from scout marking and detection notices. On-floor colored traps, marking, wall-clipped vision cones, the 45-second timer, scout distance and recall behavior remain unchanged.
- All ten focused scout checks and fourteen counterstrike/venom regression checks passed. No live iPhone rendering test was performed.
- Export a JSON backup before installing the cumulative v1.34–1.45.2 update-only archive at the repository root; the complete build is also supplied.

## v1.45.1 — Venom Strike
- Dash knife poison deals exactly 6% of the struck enemy’s maximum health each second for four seconds, for up to 24% of maximum health per full application (including elites and vulnerable bosses). The poison no longer scales with class damage or enemy resistance. Direct knife impact damage, valid targeting, protection from ward stones, projectile collision, separate pet venom, charge costs, and refresh-not-stack behavior are unchanged.
- The dash tooltip describes the new venom. No other balance or save schema changes. All 14 automated counterstrike/venom checks passed, including exact 6% ticks across classes, defenses and enemy tiers. No live iPhone play-test.
- Export a JSON backup before installing the cumulative v1.34–1.45.1 update-only archive at the repository root; the complete build is also supplied.

## v1.45 — Counterstrike
- Ordinary enemy attack recovery is 0.80x the pre-v1.43 baseline instead of 0.65x (about 23% longer recovery intervals); ordinary basic melee wind-up increases from 0.28 to 0.32 seconds. Normal damage, boss and special encounter pacing are unchanged.
- An occasional ordinary special attack is replaced by a clearly marked reaction attack: 55% chance when eligible, with a global 5.5-second interval between warnings. Close-range non-ranged enemies fighting a melee class choose BLOCK 65% of the time and DASH otherwise. Ranged classes only receive DASH. Both have a 1.15-second countdown, visible shape, caption above the hero, and highlighted matching control. BLOCK tracks until the final 0.24 seconds; its heavy hit does 1.5x base enemy damage before normal mitigation. Held Block reduces its damage by 60% as usual. DASH locks a 42-pixel circle at the hero's location, inflicts the same raw damage if still inside, and cannot be blocked. Moving out or dashing avoids it; no charge is required just to escape. Existing interruptions and normal avoidance still work. Only one reaction warning at a time; special boss/shelter and named encounter mechanics remain.
- Regular paid combat dashes by any class auto-throw one poison knife halfway through the dash toward a valid nearby enemy within 144 world pixels, prioritizing a reaction caster. Real projectile travel and walls matter. A hit deals 12% of class attack damage then 9% each second for four seconds before mitigation. Reapplication refreshes without stacking or resetting the next tick. No extra charges, no pet-proc or lifesteal on venom, no friendly duels, no weapon-skill lunge duplication, no throw while in guild stealth. Venom clears upon encounter reset or enemy retreat.
- For all five melee classes, Block and Dash share a row; the survival ability sits directly above signature attacks. Ranged action layout is unchanged. No save schema changes.
- Twelve focused engine/canvas tests passed, plus 18 deep-combat, nine previous scout checks, and lake and coin chamber regressions. The mobile layout geometry was checked, but the installed Chromium executable could not launch, so real browser touch testing and physical iPhone play-testing were not performed.
- Export a JSON backup first. The cumulative update-only archive contains changes from v1.34 through v1.45. Extract at your repository root and overwrite matching files. The full build is also supplied.

## v1.44.2 — Watchful Eyes
- Enemy vision while scouting has a fixed 112-world-pixel (3.5 tile) reach, for every enemy including bosses. The 80-degree red cone has a more pronounced visible edge and is clipped by solid walls. The shorter radius fits the minimum viewport.
- When a patrol changes facing, a small amber arrow indicates the next direction for 0.28 seconds, then the actual red cone rotates smoothly at 90 degrees per second; a full reversal takes about 2.28 seconds. Direction changes are committed instead of snapping or flickering. Enemy sprites follow the nearest of the four directional poses during scouting.
- Touching the active red cone still recalls the companion immediately, including when the cone sweeps over the stationary pet. Amber is a preview, not detection. Normal combat AI and patrol movement, 45-second scouting, scouting range, map discovery restrictions, traps, and saves are unchanged.
- Automated tests cover all four directions, exact cone distance, walls, gradual turns and wraparound, actual update-loop integration, instant recall, restarting, and canvas rendering. No physical iPhone playtest.
- Export a JSON backup first. The cumulative update-only archive contains all changes from v1.34 through v1.44.2; extract at your repository root and overwrite matching files. A full build is also provided.

## v1.44.1 — Clear Water
- Removed the wide floating boating banner. The vessel name and rarity now use the existing small minimap caption. Short context hints appear under the minimap instead of across the play area.
- Compact circular Return/Hearthstone and context controls sit at the lower right, clear of the movement pad. The second button appears only near a passage, fishing shoal or dock, and while fishing. The Reel button and hint glow gold during a bite. Depleted shoals display a disabled action; the return control remains available. Controls are hidden on land and while a modal is open.
- Portrait uses stacked buttons; short landscape screens use a side-by-side arrangement, with safe-area offsets. No game balance, save schema, fishing or boat navigation changes.
- Nine automated state checks passed for the compact boat UI, including entering/exiting the lake, casting, reeling, depleted shoals, docking, and Hearthstone cancellation. Existing lake, afloat/docked save and on-foot combat checks passed. No live rendered iPhone browser check was available.
- Export your JSON backup before updating. The cumulative update-only archive covers v1.34–1.44.1 and overwrites matching files at the repository root. The complete build is also supplied.

## v1.44 — Watchers of the Deep
- Scouting now requires avoiding a visible, wall-clipped red 80-degree vision cone in front of every living enemy (224 world pixels, 250 for bosses). Any contact immediately recalls the pet to the still-resting hero, including moving into a cone or an enemy turning toward the pet. No cooldown or pet damage. The 45-second duration, flying-pet requirement, original distance, trap colors and threat marking remain.
- Pet exploration does not discover rooms on the minimap. Previously hero-discovered tiles remain; legacy scout-only map tiles are discarded. Trap and threat information can still be observed and marked in the scouting view.
- Rune-water personal pond capacity increased from 100 to 200. All fish retain individual free-roaming motion, rarity colors, transfer and retrieval. Existing collections are unchanged.
- Two or three powerful Legendary elite patrols roam a randomized selection of the five combat islands in each 12-hour rotation. The Lonely Isle remains peaceful. Each has a named, elemental form, a level 3–5 above the character, 2.45x health and 1.65x damage relative to its own tier-2 base at that level, a distinct gold label and a legal, multi-leg walking route. Modest extra XP/currency and 16% gear chance on defeat; 12-hour kill cooldown per island slot. No new dungeon guild or boss advancement. Re-enter the lake to see the current rotation; reloads cannot bypass a kill timer. Elites disengage near the hero's moored dock so they cannot indefinitely prevent leaving.
- Every valid fishing cast that consumes bait and a fishing charge has an independent 2% chance to discover a Book of Skill. The bonus is learned automatically on that cast, independent of the normal fish result, and is permanently tracked in character statistics. Each gives +1% to a randomly selected applicable stat (+1 percentage point for chance/percentage stats); existing stat caps remain. Dungeon pools, Hearth garden ponds, and lake shoals use the same roll. Unpaid/invalid casts and reeling never roll again. The book does not occupy a pack square.
- Export your JSON backup before updating. The update-only ZIP is cumulative from v1.33 (v1.34–1.44); extract at the root of the repository and overwrite matching files. The full ZIP is also provided. Automated script and canvas checks cover all new features and previous fishing, combat, scouting, lake, boat, and coin-room mechanics. No physical iPhone playtest.

## v1.43 — The Gilded Veil
- Rest and flying-companion scouting controls are now on the right side of the screen, below the minimap. The existing scout distance and duration are unchanged.
- Low-reward mystery/living chambers are replaced by The Gilded Veil: an independent 10% chance per newly generated normal dungeon floor. Interact with the secret entrance, sit across from the hooded figure, select a stake from your earned copper and call heads or tails before each fair toss. Two correct calls wins twice the stake (including the original stake); two incorrect calls loses the stake. This uses fictional earned game currency only. One wager per chamber appearance; a wager and each toss are saved before displaying the result, and leaving/re-entering retains the same wager.
- Old already-generated floors are not re-rolled; obsolete mystery entrances are removed, but an already active legacy chamber can be exited normally. The original dungeon and other rare discovery systems remain intact.
- Boss cover pillars use seeded, randomized legal positions, with shelter space and routes kept clear. Previously generated boss layouts remain unchanged.
- Ordinary enemies recover 35% faster between attacks; telegraph duration and damage remain unchanged. Bosses, arena challengers and named conquest encounter attack timing are unchanged.
- Fire-chain damage radius increased from 43 to 66 world pixels and detection from 74 to 94. Poison dart detection increased from 106 to 132 world pixels, and traps launch two consecutive darts separated by 0.40 seconds, with the follow-up shot re-aimed. Both can be avoided.
- Export your JSON backup before updating. Update-only archive is cumulative from v1.33 (v1.34–1.43 changes); extract at repository root and overwrite matching files, including the new coin-room.js. Full ZIP is also available.
- Actual script tests: 180 generated boss rooms had valid cover; all 14 sampled chamber rolls placed reachable entrances. 40,000 independent seeded rolls returned 9.9725% chamber occurrence. All eight equally likely toss sequences split into four wins and four losses; tested saved wagers, reload, double-payment prevention, legacy migration, trap combat, scouting, fishing and lake regressions. No physical iPhone playtest or live-browser visual verification was performed.

## v1.42 — Lake of the Forgotten
- Own any discovered rowboat, board at the existing Rune-water dock, then row south through the connected stream. At its southern end tap Enter lake. Row north to the inlet and tap Return to stream to sail home. The lake is an entirely separate 136 x 112 tile (4352 x 3584 world pixel) outdoor region; the Hearth layout, pond, buildings and dungeon save remain intact.
- Six distinct explorable islands: Ironstone (mining), Verdant (herbalism), Frostfang (challenging encounters), Forgotten Shore (ruins), Thornwood (stronger enemies), and Lonely Isle (peaceful gathering). All six have accessible docks linked to walking routes; land via Dock & explore, then Interact at your own dock to board again.
- Sixteen fishing shoals in five habitats (shallow, reeds, deep water, sunken ruins and secluded springs). Each has 2–5 casts, using bait, with a four-hour refill after depletion. Wait for the bobber to strike and reel during the bite window. Failure remains possible. Eight exclusive lake fish (one per grade) can be found, cooked with a discovered recipe, or sent directly to the existing 100-fish personal pond; ordinary fishing retains its original species pool. The lake can yield cooking recipes.
- Fifteen ore deposits and eighteen herb bushes replenish after six hours; their yields train the existing mining and herbalism professions and may include gems, raw stones or seeds. There are 27 island enemies on five islands; they give modest XP, currency and a small chance at gear (9% per kill), bait or a material, but do not advance dungeon bosses or guild assignments. Gear goes to the pack; if full, it becomes scrap. Slain island enemies respawn after twelve hours when the player is away. Resource and fishing timers are account-shared; enemy respawns are per character. Island combat uses normal attacks, skills, block and dodge; combat is disabled aboard.
- Boat benefits: Copper Oar rows 8% faster than its baseline lake speed, Frostwake gains 6.5 percentage points of catch success, Night of Runes increases grade 4–8 relative fishing weights by 28%, Golden Swan rows 12% faster than its baseline lake speed and gains 8 percentage points of catch success. Catch success is capped at 97%. All boats have increased travel speed on the lake itself. These benefits do not alter dungeon rewards.
- Save or switch character while docked or afloat in the lake, then resume in the same position. Hearthstone casts for three seconds and returns to the existing Hearth dock with its existing three-minute cooldown. Death on an island uses the usual currency/gear condition penalties, returns safely to the Hearth, and leaves the active dungeon intact. The marked northern exit requires no Hearthstone cooldown.
- Existing save data, boat discovery rates, 100-fish pond capacity and architecture are preserved. Export a JSON backup before updating. The update-only ZIP is cumulative from v1.33 (v1.34–1.42 changes); extract at the repository root and overwrite matching files. Upload the new lake.js file along with the rest. Full ZIP is also provided.
- Automated checks executed the actual game scripts, including boat-route and foot-route graph checks for all six docks and sixteen shoals, fishing, materials, reloading, actual combat ticks, enemy respawn, Hearthstone, lake death, existing dungeon combat, fishing and architecture regressions; PNGs rendered from the engine. No physical iPhone playtest.



## v1.41 — Rune-water Voyages
- A permanent wooden dock extends from the woodland path on the west bank of the central Rune-water pool. Existing buildings, bridges, furnishings, fish swimming and the connected waterway are retained. No unlock or currency is required for the dock itself.
- Thirty distinct lily pads (six each of Common, Uncommon, Rare, Epic and Legendary) can be discovered as physical dungeon finds. On each newly generated normal floor, there is a 22% roll for one, plus an independent 8% roll for a second. Available rarities are weighted 1 / 1 / 0.65 / 0.38 / 0.20 per remaining lily. Discovered lilies appear automatically at fixed wet positions distributed over all four pools and the branching canal; they are nonblocking, permanent shared Hearth decorations.
- Five rowboats are independently discoverable per newly generated normal dungeon floor: The Reedskiff (Common, 4%); Copper Oar (Uncommon, 2.4%); Frostwake (Rare, 1.2%); Night of Runes (Epic, 0.65%); The Golden Swan (Legendary, 0.35%). These are separate rolls from all existing discoveries. Finds already owned are not rolled into the world again. Rare finds appear visibly in reachable non-start/non-boss dungeon rooms, not in barrels or containers.
- Approach the dock and Interact, then select Board on any discovered boat. Steer freely using the movement pad or arrow keys/WASD. Each vessel has its own form, colored trim, small speed difference, animated oars and wake. The boat can navigate the connected pools and canal, pass under existing bridges, and cannot sail onto land or through the dock or other moored hulls. The pet waits ashore. Return to dock is always available; saving or reloading while boating safely places the character ashore. No combat or fishing from the boat; normal fishing and fish inventory are unchanged.
- The Hearth panel displays collection counts. Existing save IDs, furniture placement, all 100 fish slots, gear and dice/reward rolls are preserved. The dock approach is protected from new furniture placement; existing objects in newly invalid placements recover to their original locations via the Architect's standard safeguards.
- The cumulative update-only archive includes v1.34–1.41 changed files. Extract files and overwrite matching repository files, including architecture.js and waterfront.js, then refresh. Export your JSON backup before updating. Full archive is also supplied.
- Validation: all five vessels board, move, respect banks, moor and reload safely; largest hull geometry has connected legal routes to four pools and side canal. All five boat types were collected from generated dungeon floors and their used states preserved. Existing architecture tests and 19 fishery regressions passed using the actual game scripts. No physical iPhone playtest performed.


A single-player, original Norse-inspired dwarven dungeon RPG. This incremental
release preserves the seven classes, thirteen companions, 14 gear rarities,
eight ingredient grades, 41 enemy types, 372 furnishings, 22 rooms,
outdoor grounds, 96-slot pack and existing progression. This review build
replaces the indoor stream with a connected woodland estate.

## v1.39 — The Far-Seer's Reward

- Resting characters can send any flying companion 48–56 tiles away
  (formerly 12–16). Flight speed is 28% faster while scouting; visual
  reconnaissance is expanded to 8–10.5 tiles and the field of vision is
  reflected by the dungeon lighting. The 45-second timer, immediate
  recall, no cooldown, wall occlusion, trap color rules, minimap discovery
  and combat interruption are unchanged. Pets cannot open or reveal rare
  doors for the character, loot, attack or trigger interactions.
- Living passages now grant a modest one-time, floor-scaled coin reward
  and a themed crafting ingredient or existing consumable provision.
  Peaceful encounters award mostly Common materials with occasional
  Uncommon/Rare; tougher puzzles and duels can rarely award Superior.
  Examples: hearthbread for a peaceful inn, ore or iron for the ancient
  machine, herbs from the grove and runed materials from the mirror.
  A reward preview and completion condition appear in the encounter panel.
- All eight living-room families (29 variants) and all twelve older quiet
  chambers are covered. Complete the activity rather than merely enter:
  win dice or a duel, escort the miner, resolve a quarrel, solve the
  mechanism, investigate two haunting clues, answer the deity, or inspect
  all three story clues. No wages/wagers, equipment, XP, permanent buffs,
  or changes to the existing journal, guilds or other rare rewards.
- Reward receipt is stored on the parent entrance. Re-entering, replaying,
  retreating, losing a duel or reloading cannot multiply that reward.
  Already-present eligible older rooms can award once when revisited.
  Every exit still returns to the same dungeon position.
- Actual generated maps, 45 navigation routes across three depths with
  all five flying pets: two rooms ahead reached within 7.2 simulated
  seconds at most. 124 reward checks cover each variant, partial tasks,
  repeat visits, exact exits, and reload. 22 scouting/trap checks, 18
  combat checks, 19 fishery checks. Prior-completed v1.38 chamber migration
  verified. No physical iPhone playtest.
- The cumulative update can be applied directly over v1.34 through v1.38.
  The v1.38 Hearth layout, four bridges, 100-fish pond and all other
  progression remain intact. Export your save JSON before installing.

## v1.38 — Rune-water Haven

- The two northern pools and westward canal follow the player's blue outlines.
  The new north–south plank bridge follows the red markup. Existing halls,
  furniture, services, and three original bridges are retained. The path
  displaced by the westward canal is rerouted to clear bridge approaches.
- The connected display pond now holds **100 fish**. Open Inventory >
  Materials > Fish, select a fish stack, and send one or the available
  quantity directly to the personal pond, even from a dungeon. The original
  Silverfin (all eight grades) and all 30 named fish species are eligible.
  A full pond does not consume fish. Interacting with the pond offers only
  retrieval of chosen displayed fish (one or all of that species/grade).
  Cooking and ordinary catch rates are unchanged.
- Fish choose independently randomized destinations throughout the entire
  water network and swim via connected water, including beneath bridges.
  They vary speed and direction with no fixed loops. Swimming positions
  initialize on arrival at the Hearth; fish ownership persists.
- Checks: all 22 rooms, all services, and four bridge lanes/approaches
  reachable with all furnishings unlocked. No furniture or trail-center
  overlaps with water. One connected swimming network (7,835 nodes).
  Simulated one hour with 100 fish and 180,100 sampled positions: all
  stayed in water; 99 visited all five major sections, including the western
  branch. 250 existing automated regression checks passed. A v1.37 save
  at a newly flooded location relocates safely to the entrance; fish and
  gold are retained. Exact new bridge position and 100 fish survived reload.
  Physical iPhone testing has not been performed.
- Cumulative update is safe to apply over v1.34, v1.35, v1.36 or v1.37.
  Export your JSON backup first. No live GitHub changes have been made.

## v1.37 — Rune-water Pools

- The two wider irregular basins on either side of the southern crossing
  follow the player's annotated outline, registered to the actual v1.36 map.
  The older narrow stream, other two bridges, all three bridge dimensions
  and the existing paths/buildings are preserved. Only scenery displaced
  by the new shoreline is cleared. The display-water area is 2.55× larger.
- All displayed fish choose independent random two-dimensional destinations,
  turn and vary speeds, and travel through the basins and connecting stream,
  including beneath the bridges. There is no fixed loop or prescribed lane.
  Swimming is visual; the 60-fish capacity, 30 species, rarity appearances,
  cooking, fishing resources and existing fish collections remain unchanged.
  Fish movement is initialized at random on entering the Hearth.
- The expanded shores are real collision boundaries and can be interacted
  with from any nearby dry bank or bridge. Saved positions that become
  submerged relocate safely to the arrival vestibule; valid positions keep
  their coordinates. Old v1.34/v1.35 saves retain the v1.36 migration rules.
- Tested all 22 fully furnished rooms and services; all three unchanged
  bridges and approaches pass, no shore overlaps an interior/trail center.
  40 simulated minutes, 60 fish, 144,060 sampled positions: all fish stayed
  in water and visited both pools and the northern and southern stream.
  Existing 248 automated regression checks passed. Not a physical mobile
  playtest. The animated preview is captured from the actual game engine.
- Cumulative update installs directly over v1.34, v1.35 or v1.36. Export a
  backup first. No live GitHub changes have been made.

## v1.36 — Rune-water Hearthstead

- The 138 × 80 tile handcrafted Hearthstead brings the longhouse, eastern
  guild halls, crafting quarter, garden, retreat, and outdoor profession
  grounds into one connected landscape. The stream flows outside the old
  grand hall, between buildings; it does not replace furnished floor space.
- The original main hall dining layout and all 372 collectible furnishing
  identities are retained. Furnishings appear only after discovery. The
  visual preview has every furnishing unlocked for layout verification.
- Three real bridges span curved banks, with unobstructed approaches and
  traversable planked decks. Fish of all 30 species swim through the water
  and can still be displayed or retrieved, up to the existing 60-fish limit.
  Gather, fish, farm, and visit your halls without loading a separate map.
- Both outdoor fishing ponds, five ore veins, twelve herb plants and six
  crop plots retain their old IDs, seven-cast pond stocks and 12-hour timers.
  Previously rescued crafters and guild recruiters remain available,
  including the arena, bank and palace portal when unlocked. Other owned
  companions can be seen around the companion grove.
- New shaded pixel woodland textures, paths, irregular stones and trees
  are original assets. Existing rooms remain rectangular dwarven interiors.
- Save compatibility: existing old Hearth saves return to the arrival
  vestibule; old garden saves start at the eastern grounds trail. New
  Hearthstead saves restore the exact valid location. Character, furnishing,
  guild, fish, profession and dungeon progression are retained.
- Testing: all 22 furnished rooms and all services reachable, all three
  bridge lanes and approaches clear, all 30 species stay within the stream;
  old save migration, crop/ore timers and exact Hearthstead reload verified.
  248 existing regression checks passed. Actual phone playtest is pending.
- This cumulative update can be applied directly over v1.34 or v1.35.
  The previous v1.35 combat, boss, atmosphere and interface changes are kept.
  Back up your JSON before installing. This is a review build, not a push
  to the live GitHub repository.

## v1.35 — Stone & Stream (combat and atmosphere retained)

- Newly generated ordinary dungeon floors have protective boss stones where
  the guardian room can accommodate stones and two usable cover pillars.
  Destroy the stone(s) to break the guardian's immunity. Floors 1–5 use one;
  deeper floors can use two. Stones grant no experience, currency or loot.
  The new guardian attack telegraphs for 3.6 seconds before a devastating
  fire blast. Use the masonry pillars between you and the blast source, or
  leave the room. The blast cannot be countered simply by holding Block.
  First blast after about ten seconds of engagement with the vulnerable
  guardian, then fourteen seconds between casts. Previous floors are not
  regenerated. Already destroyed stones remain destroyed after saving.
- Independent 8% chance per newly generated floor for one half-room poison
  gas release. A 2.4-second warning precedes eight seconds of hazardous gas.
  Move to the unclouded half or leave; exposure applies damage and lingering
  poison. Poison resistance mitigates it. No changes to existing rare doors,
  enemy rarity, loot odds, or guild rewards.
- Heavy hits and criticals produce recoil, short camera shake and visible
  block sparks. Recoil is visual, not an added knockback or stun. Subtle
  animated water droplets and quiet water-drip ambience near dungeon pools.
  Turn ambience on/off in the menu; audio starts after a user gesture.
- The v1.35 indoor stream layout is superseded by the outdoor Hearthstead.
- Inventory/modal panels take precedence over the floating Hearthstone and
  combat controls. Mystery doors are rendered at their actual wall location,
  behind actors on the walkable approach; southern living chamber exits use
  a low threshold. Existing deity blessings and sparkles are unchanged.
- Existing saves, fishing, scouting, living chambers and other progression
  systems are preserved. Export a backup before replacing files. The update
  archive contains only new or changed root files; extract over v1.34.

## v1.34 — Rune-water Gallery

- Crushing pillars are marked brown; explosive traps white, venom darts green,
  rotating fire chains red, and shadow pulls purple. Only the Raven passively
  identifies nearby traps (within 150 world pixels and line of sight). Other
  flying pets reveal trap colors only while actively scouting; the terrain
  and previous observations remain recorded, but the colored trap markers
  disappear on recall. Ordinary attack warnings remain visible for everybody.
- Thirty individually named fish species, each with a fixed natural rarity,
  body size, silhouette, markings and swimming animation. All eight material
  rarity grades are represented. Base rarity weights per successful catch:
  44%, 29%, 15%, 7%, 3%, 1.2%, 0.55%, 0.25%, with a modest profession/depth
  bonus to higher grades. Failed casts, missed bites and bait costs are unchanged.
  Each successful catch supplies one species in addition to the original
  fishing rewards, including legacy Silverfin used in existing recipes.
- Fish appear in the Materials satchel with their correct rarity borders and
  a dedicated Fish filter. Individual species can also be banked normally.
- The indoor Rune-water Gallery is a dedicated annex southwest of the arrival
  vestibule: head south into the passage and then west. Its 8-by-7-tile,
  stone-edged display pond has a clear walking perimeter and holds up to 60
  fish. Interact from any side to place or retrieve one fish. Displayed fish
  swim independently, with rarity-colored markings and glow; they are separate
  from craftable materials and cannot be cooked until retrieved. Display-only
  pond: no harvesting or reproduction. No existing furniture or routes moved.
- Thirty matching cooking recipes can be discovered during successful fishing
  (6.5% chance while unknown recipes remain), or as physical recipe scrolls
  from dungeon enemies, chests and caches. A learned recipe uses one matching
  fish, one common ingredient and a small copper cost. Meals restore health,
  energy/mana, or both; they grant the existing three-minute fed buff and share
  the existing 30-second provision cooldown. Access via Materials, Crafting,
  Provisions or the indoor pond. Learning and display collections are shared
  across dwarves and included in normal saves/exported backups.
- Old saves are migrated without clearing gear, professions, furniture,
  companions, dungeon progress or any other existing systems. No changes to
  gear rarity, rare rooms, bait prices or fishing success chances.

## v1.33 — Watchers of the Deep

- Out-of-combat Rest in ordinary dungeon floors restores health, energy and mana
  gradually. Existing meal/broth/bandage provisions can be used from the rest
  controls; the fed buff improves resting recovery. Moving, taking damage,
  nearby enemy aggro, or using an action interrupts rest. No new loot economy.
- While resting, control a Raven, Ember Drake, Storm Hawk, Cave Bat or Astral Owl
  for 45 seconds with the same movement controls. No cooldown; recall manually
  or automatically when time expires or rest is interrupted. Scout with reduced
  opacity, separated camera, limited flight radius and wall collision, including
  flight over water. The hero stays vulnerable in place. The scout cannot fight,
  loot, interact or enter another region.
- Scout observations uncover visible terrain on the minimap, mark observed traps,
  identify nearby enemies (level, rarity, element), and show visible gathering
  locations and caches. Use Mark to mark or unmark up to three threats. Hidden
  entrances are not unlocked or marked by scouting. Floor observations persist.
- Four independent tactical hazards are placed in distinct chambers, not at
  entrances/stairs or on existing points of interest. Three rotating fire chains
  (red), telegraphed venom darts (green, poison over time), a telegraphed shadow
  pull (purple, four-second immobilization with a grace period), and a crushing
  pillar (white, heavy slam then recovery). Existing explosive traps are white
  when discovered. Traps remain avoidable and do not physically block corridors.
- Mobile controls: Rest / Stand, Scout / Recall, Mark; the existing joystick
  controls the active scout. Keyboard: R rest, F scout/recall, M mark. All other
  class, item and progression rules remain intact.
- Existing save schema remains compatible; trap additions are seeded separately
  and generated once per floor. No changes to gear, rare door or pet drop rates.
  Rest and scouting are canceled when panels or the app close.

## v1.32 — Sacred Resolve (Cleric balancing only)

- Cleric basic mace attacks remain close-range, but now deal holy (arcane)
  damage, using spell hit and spell critical chance. Output is the greater
  of ordinary physical damage or weapon damage plus 85% spell power;
  the two power pools are not added together. Existing physical gear
  remains useful and the holy basic output is visible in Character Stats.
- Each successful basic mace hit restores 10% of actual damage dealt, including
  secondary cleave hits. Recovery does not count overkill damage and cannot
  exceed maximum HP. This replaces the Cleric's previous capped melee recovery,
  not its equipment life-steal stat. Other classes' passive healing is unchanged.
- Divine Restoration restores 30% of maximum HP plus its existing healing
  power bonus; cooldown reduced from 10 to 8 seconds. Mana cost stays 26.
- Sacred Judgment retains its damage and range and now stuns for one second
  on ordinary foes (up to 0.35 seconds on bosses), using the existing interrupt
  handling. Sanctuary reduces damage by 30% instead of 22%; its regeneration,
  duration, mana cost and cooldown are unchanged.
- Light armor, class movement, enemy balance, items, rarity, progression and
  save format are preserved.

## v1.31 — Shield & Steel (combat refinement)

- Ordinary enemies alternate two light basic attacks (30% of their previous
  base damage) and a telegraphed special. Heavy cones, charges and enemy
  ground-effect damage deal half their former raw damage. The underlying
  damage, health, rarity, gear and loot tables are unchanged.
- Quick ranged shots estimate movement briefly, then lock aim before firing
  a normal projectile; turning, cover and dash remain valid counters. Ranged
  enemies use a separately telegraphed ground attack. Bosses and charging
  foes can use existing gap-closing specials after an unsuccessful pursuit.
- Five melee classes (including the mace-wielding Cleric) can hold Block
  to reduce remaining incoming attack damage by 60%. Block has no resource
  cost or cooldown, but forbids basic attacks, signatures and survival/guild
  abilities while held, cancels unfinished swings, and limits movement to
  65% of normal. Dash remains available. The reduction stacks multiplicatively
  after existing mitigation; traps and existing damage-over-time are excluded.
  Friendly fist-fighting rooms keep their original rules.
- Block is the button beside Guard/Survival; Interact occupies the far-right
  utility position, and HearthStone sits beside the minimap. Contextual
  Return, Exit, cast and cooldown labels are retained. Desktop: hold B.
  Block is released on touch/pointer cancellation, pause, scene reset or
  application focus loss. No saved-character reset is needed.

## v1.30 — Living Passages

A new independent pool of encounters replaces most ordinary curious doors on
future floors, without changing any guild, vault, shop, pet sanctuary, Loom
or other rare entrance. Each new floor attempts to generate two to four
living passages with distinct encounter families. An extra original quiet
chamber has a 20% chance per floor, so the earlier twelve chambers and their
optional Chronicle remain accessible. Already-generated floors and their
saved discoveries are unchanged.

- Eight families and 29 seeded circumstances: occupied underground inn
  (peaceful patrons, argument, ghosts, dicekeeper or disguised stranger);
  three configurable lockworks; a mirror duel; five varieties of wandering
  inhabitants including a lost miner who follows you to the exit; three
  impossible landscapes (grove, frozen hollow and starwater); a fixed-stat
  fist-fighting club; three haunted dwelling situations; and four encounters
  with a Norse deity.
- Animated inhabitants, contextual dialogue and decisions, repeatable dice,
  moving furniture, extinguishing torches, changing walkable mechanical
  gates, escort and spectral effects. Encounters have no new journal or
  collection tracking and no gear, currency, XP, materials or lasting stat
  rewards. Decisions persist for the life of the floor.
- The reflection is drawn using your dwarf's current class and equipment
  appearance and scales to your current combat stats. It uses class-appropriate
  melee or ranged attacks and a telegraphed area move, not a literal copy of
  every learned ability. Brawls use fixed 100 stamina, fixed punch damage
  and fixed movement/dash rules, without weapon, armor or pet bonuses.
  Duel victory, defeat and voluntary retreat restore pre-duel resources
  without permanent losses or rewards. Combat can be saved and resumed.
- Every new room has a clearly marked physical exit, a Return to dungeon
  button in its dialogue, and the Hearthstone action becomes Exit while
  inside. You return to the exact original entry position with the original
  dungeon, loot and enemies preserved; escape is allowed during practice
  combat. Older quiet chambers also use the Exit action.
- Update-only ZIP may be applied over v1.28 or v1.29 at the same GitHub Pages
  origin. Export your JSON save before updating. No reset required.

## v1.29 — Echoes Beyond the Door

Ordinary doors now lead to twelve original illustrated chambers. On each newly
generated dungeon floor, a separate seed stream attempts to place two to four
curious passages after all rare encounters have been generated. All classes can
visit. Existing guild, market, pet, vault, Loom, rune shop and Kaldhavn rates and
placements are unchanged. No original door is reassigned if it is already a rare
entrance. Old packed floors are preserved.

- The Last Feast, Copper-Knuckle Den, Garden of the Gloam, Singing Geodes,
  Archive of Unwritten Sagas, Forgotten Anvil, Drowned Oath, Hall of the Four
  Runes, Lost Signal Station, Stone Sky Observatory, Crypt of Names and Gallery
  of the Lost Lanterns have different layouts, fixtures and stories.
- Seven repeatable chamber challenges (dice, visual memory, forge sequence,
  rune puzzle, rail signals, rotating celestial rings and lanterns) offer no
  wagers or material prizes. Puzzles are seeded per chamber, with unlimited
  attempts. Inspect the three points of interest to record a memory.
- Journal > Chronicle of the Deep tracks twelve locations, 36 discoverable
  lore entries and seven game types, shared across all dwarves. This is a
  collection, not a power system: no gear, XP, currency, stat, furnishing,
  crafting material, or other permanent progression reward is granted.
- Approach an old passage and press Interact (E on keyboard) when out of
  combat. Return via the entry passage; visits and progress persist on the
  same floor even after reloading. Future floors have new chambers.
- Upload the update-only files over v1.28 at the same GitHub Pages origin;
  preserve existing assets and export your JSON save before updating.
  Older installations should use the complete release. No save reset required.

## v1.28 — Oaths of Fortune

This audit-driven update fixes progression bottlenecks without increasing ordinary
equipment drop rates or reducing the first-discovery rarity of hidden rooms.

- Odin can now award repeatable post-palace assignments (12 elite/guardian kills,
  100 reputation per report). Arcane is a real enemy affinity. Ascension can roll
  all 14 rarities, but every individual upgrade remains capped at 2%.
- Recipes are permanent class/slot/rarity patterns. The craft level is bounded
  by character level + 2, deepest floor and profession mastery. Choose a lower
  level with the forge level input. Familiar recipes and higher rarity recipe
  odds are more accessible; four same-rarity pattern pages plus currency can
  research a missing slot. Practice is available at rescued professions.
- All eight material grades may be refined with escalating mastery, cost and
  frontier requirements. Deep gathering and mastery raise material quality.
  Veins have six themed stone pools; three (four for Epic and higher) raw
  stones of the same grade can be exchanged for a selected family. The
  Crystal Beetle can occasionally yield extra raw stones.
- Successful dungeon fishing has a 55% additional Silverfin chance, with
  slightly expanded bait sources and a costly Hearth bait option. Fishing
  timing, unsuccessful casts and outdoor 12-hour cooldowns/7 casts remain.
- 686 ordinary appearances (7 per class per rarity) plus 4 quest appearances.
  Original skin IDs, designs and values are preserved. New skins extend
  the existing silhouette families with new palettes/effects; they are not
  392 distinct hand-painted silhouettes. 65% of drops favor the active class;
  every other class remains findable. Four unwanted same-rarity appearances
  may be exchanged for one chosen skin. Guild cosmetics remain quest-only.
- Inspect locked vault doors to record waymarks. Visit discovered vaults and
  hidden shops through Journal > Waymarks & rewards from the Hearth.
  First vault clears now guarantee Epic+ equipment, two other standard items,
  a blueprint and ingredients. Vault locks still require matching keys.
  Kaldhavn and rune shops restock every seven days, without repeating the
  initial discovery count or covenant relic. Older saves with historical
  shop discovery counts but no retained entrance get reconstructed waymarks
  for the active dwarf (historical shop inventory cannot be reconstructed).
- Frontier guardians grant one regional oath mark; 12 marks, 2 Uncommon
  regional reagents and currency can yield a chosen scalable Epic regional
  set piece. Existing random named items still drop.
- Loom pressure: first three passives each add an enemy per combat room;
  later passives strengthen reinforcements to champion grades rather than
  adding another whole enemy per room. Reinforcement drops and XP are
  discounted; normal dungeon attack starts are paced in crowded encounters.
  Late normal boss telegraphed area damage is approximately 10% lower and
  Templar/Cleric receive a gradual late physical-damage increase up to 10%.
  Existing saved floors keep their exact generated enemies.
- Protect gear or appearances from sale, salvage and discard. Coin reserves
  deposit like supplies in the shared bank, protected from death. Optional
  Hearth crafting uses banked ingredients and scrap after satchel supplies
  (withdraw cut jewels before socketing and cash before spending).
- Autosave failure has a visible warning and the menu/log reminds players
  to export backups. Older duplicate fixed-level recipes collapse to one
  permanent blueprint per class/slot/rarity with two scrap per extra copy.

### Installing
Export a JSON backup first. If already on v1.27, extract and upload *all files*
in the v1.28 update-only archive to the same GitHub Pages repository, replacing
identical filenames and adding progression.js. Otherwise upload the full v1.28
archive. Keep the same repository path/origin for the browser save. Reload until
the title says Oaths of Fortune · v1.28. The old storage key is unchanged.
No GitHub publish or device-specific testing is implied by this package.

## v1.27 — Jewels of the Deep

- 52 distinct gemstone families cover all implemented equipment stats, each
  with eight material grades. Mine a vein in the dungeon or outdoor grounds
  for a 55% chance of a raw stone and a 20% conditional chance for a second.
  Original uncut gemstones still drop for existing jewelry recipes.
- Rescue Torvik Gemwise and approach him or the Jewelcrafting Station in the
  Hearth to cut raw stones into single-stat jewels. Cutting uses the raw
  stone, gold, scrap and grade-specific profession skill; it trains the
  shared jewelcrafting skill. A selectable Stone Codex lists all 52 families.
  Raw and cut gems are inspectable colored material stacks. The satchel has
  All, Raw Stones, Cut Jewels and Other filters.
- Non-starter Uncommon and above items have a stable item-ID-based chance to
  have sockets, from 10% at Uncommon up to 100% at the highest rarity.
  Eligible pieces have one to three sockets; more sockets become possible
  at higher rarities. Existing equipment receives the same stable
  calculation without changing item rolls. Grade limits follow gear rarity.
  Only compatible class stats may be socketed; a setting fee is charged.
  Recover a fitted jewel for twice its setting fee; it returns to the shared
  material satchel. Bonuses affect real gear attributes, item score, combat,
  and the Stats panel, alongside existing runes. Salvaging/selling/discarding
  equipment also loses the installed jewels unless extracted first.
- New dungeon floors independently roll for ore (70%), herbs (75%), and
  supplemental fishing pools (65% when no base pool already exists and
  a reachable reservoir is available). The original 20% pool roll remains
  unchanged, preserving old floor layouts. Dungeon resources remain finite.
  Missing craftsmen now have a 5% chance per floor, increasing to 7.5% with
  depth; the 18-guardian rescue guarantee is unchanged.
- A true shared bank replaces the old list-based personal equipment storage.
  1,920 gear slots, 400 appearance slots and 1,200 material/supply stack slots
  display paged square grids. Tap an item, then a destination cell, drag
  between cells, or use Deposit/Withdraw. Move or swap items, split or
  combine stacks, and inspect stats and socketed gems. Includes ingredients,
  raw stones, cut jewels, tonics, provisions, scrap, fishing bait and vault
  keys. Stored materials are not used for crafting until withdrawn.
  Only the item's class may withdraw class-bound equipment; all appearances
  and supplies can be transferred. Existing personal-bank items migrate
  into the shared bank; cosmetic bank contents are preserved.
- Existing saved floors do not reroll their discoveries. Save key and format
  remain compatible. Kaldhavn's 2% and pet sanctuary's 1% rates are unchanged.

Validated using the actual JS/Canvas engine: all 52 stone families, 10,000
mining rolls, socket stats, cutting costs, extraction, bank migration,
transfer and drag handlers, stack and save validation, 200 generated floors
and regression checks for arena, Kaldhavn and fishing. Physical iPhone play
and browser layout require user testing.

## v1.26.1 — Kaldhavn discovery rate

- Kaldhavn now has a 2% chance per eligible newly generated dungeon floor,
  up from 0.25%. Existing floor layouts, characters, quests and rewards are unchanged.

## v1.26 — Kaldhavn

- The rare ancient settlement (now 2% chance per eligible floor)
  now uses an original, continuous 1024 × 1536 illustrated cavern, with a
  river, waterfalls, three wooden bridges, mine tracks, crystal and mushroom
  grottos, a forge, an inn, and a council terrace.
- Hand-traced walkable paths and obstruction geometry keep players out of
  deep water, rocks and large fixtures. Water reflections animate over
  the painted background. The minimap follows the new geography.
- Existing residents, vendors, Covenant quest, rewards and discovery chances
  are unchanged. Old settlement saves preserve interactions and loot and
  relocate players safely to the new entrance. Subsequent visits remember
  the new position and exploration.

## v1.25 — Tyr’s Iron Ring

- Odin's Palace now unlocks after 30 World Tree shards. Each eligible
  frontier floor retains its 10% chance. Existing counts are retained;
  a previously locked Palace with 30+ collected shards unlocks on loading.
- Tyr assigns a separate nine-stage Trials of Iron chain (173 enemy kills
  including ten bosses). Each stage must be reported to Tyr; earlier
  repeatable guild assignments and Rally remain unchanged. Initiated
  Berserkers, Knights and Templars may enter the shared arena after unlock.
- A purpose-built arena via the Hall of Conquests gate features five
  monster champions and seven class-based dwarven rivals, on a persistent
  24-hour rotating roster. Each uses powerful boss attacks plus individually
  named telegraphed attacks; challengers scale with the fighter's level.
  Victory awards one guaranteed Epic-or-higher piece and two additional
  boss-weighted rolls, coin, experience, reputation and materials. Each
  daily challenger may be rewarded only once per shared Hearth. Failure or
  retreat allows retries; defeat incurs normal durability and currency
  penalties. Overflow gear is stored and claimed at the arena gate.
- The original expedition remains safe while dueling. Loading a save made
  inside the arena returns the fighter to the Hearth with any earned rewards
  intact. An unfinished fight resets.
- Replaced all eleven enormous trophy islands with carved, wall-side oak
  cabinets. Removed unattached pillars and foreground doorway arches from
  the Hearth, preserving masonry, wall carvings, thresholds and purposeful
  balustrades. The Gallery floor is open and trophy discovery remains unchanged.
- This is a targeted update, retaining the v1.24 rarity and farming changes,
  existing inventory, cosmetic, pet, puzzle, profession and save systems.

## v1.24 — Deep Delver’s Fortune

- Upper equipment rarities (Exalted through Godforged) are more achievable.
  The top three remain progressively rarer, and Magic Find and boss bonuses
  still apply. At zero Magic Find, conditional on one standard equipment
  rarity roll, the approximate rates are:
  | Rarity | Before | After | After, primary boss gear roll |
  | --- | ---: | ---: | ---: |
  | Primordial | 1 in 1,110,270 | 1 in 2,221 | 1 in 1,433 |
  | Eternal | 1 in 2,422,407 | 1 in 3,098 | 1 in 1,999 |
  | Godforged | 1 in 7,401,799 | 1 in 5,329 | 1 in 3,439 |
  Extra probability is transferred solely from Common equipment. Uncommon,
  Rare, Superior and Epic odds remain unchanged, as do recipe and cosmetic
  distributions, material grades, named/guaranteed reward tables and
  furnishing chances. These are odds per item rolled, not per defeated enemy;
  there is no guaranteed high-rarity drop or pity counter.
- After joining Odin, each newly generated frontier floor has a 10% chance
  (previously 3.5%) to contain one World Tree shard. The Palace requirement was 50 at that release; v1.25 reduces it to 30.
  All existing shard progress is preserved.
- Each of the two Hearth fishing ponds has seven casts, consuming one bait
  and one charge per actual cast whether or not the catch succeeds. Once
  depleted, that pond refills to seven after 12 real hours. Partial stock
  persists across saves and is shared across characters. The interaction
  prompt shows remaining casts; depleted ponds show time until refill.
- Hearth ore and herb nodes recharge in 12 hours, and all eight grades of
  new barley plantings grow in 12 hours. Harvesting permits replanting at
  once (the next crop takes 12 hours again). Existing active cooldowns and
  planted crops retain their already-scheduled ready times.
- Dungeon ore discovery rises from 35% to 40%, herbs 45% to 50%, and the
  supplementary fishable reservoir roll from 23% to 29%. The 20% original
  pool roll is unchanged (29% applies only if a floor lacks a pool and has a
  suitable reservoir). Actual appearances depend on valid placement.
  Existing floor layouts, resource consumption and 3–6-cast dungeon pools
  are retained. The new rates apply to subsequently generated floors.
- Includes the blue-flame bronze pendant icon from the v1.23 icon update.
  No alterations to combat difficulty, character/companion animation or saves.
- Automated validation: 500,000 actual gear rarity rolls, 224 deterministic
  rarity-boundary checks over 16 boost combinations, 450 paired seeds
  (900 newly generated old/new floor builds), 51 reachable new World Tree
  shard placements, one-time Palace unlock, save migration, seven real pond
  casts and refill, shared-stock reload/character switching, successful
  reeling, dungeon fishing, ore/herb/crop timers, and live Canvas rendering.
  Observed old → new counts in the paired 450-floor sample: ore 145 → 167,
  herbs 203 → 223, fishable pools 166 → 186, shards 20 → 51. No physical
  mobile or long-duration play test was performed.

## v1.23 — Living Companions

- All thirteen companions now use 143 original illustrated sprite poses in a
  shared pixel-art atlas, with front, rear and side motion and attack art.
  East and west share mirrored side poses. Ground creatures alternate foot
  positions; gait phase advances with actual distance traveled, not frame rate.
  Stationary creatures breathe subtly without drifting. Winged creatures
  have their own flap timings and distinct wing poses. The Fen Serpent
  alternates extended and coiled silhouettes instead of walking.
- Each species attacks with its own pose, briefly leaning or lunging towards
  its actual target. The animations are visual only, with no changes to pet
  damage, attack frequency, collision, movement speed or ability balance.
- Unique visual cues reflect real companion ability events: trap marking,
  snarls, critical slashes, rune ward, fire breath, healing moss, storm
  energy, spectral trails, trap protection, sonic stun, gem recovery,
  venom and astral cooldown effects. Effects expire automatically.
- Companion collection previews animate too. The original starter pair,
  sanctuary chance, trap layout, unlock conditions, existing companions
  and all save data are retained. Pets still do not collect loot.
- Verified in the actual JavaScript game engine and Canvas renderer:
  all 143 artwork poses load; all 52 species/direction combinations have
  distinct movement and attack poses; all 13 attack during real combat;
  247 live game renders; proc effects trigger and expire; existing save
  migration preserves collection, equipment and currency. A 96-frame
  animated preview shows the actual game animation renderer enlarged.
  Physical iPhone touch and performance testing have not been performed.

## v1.22 — Wild Oaths

- Ten original new companions bring the collection to thirteen. Raven and Wolf
  are the only two starter choices for a new character. The existing Panther
  becomes discoverable, but any Panther actually equipped in a previous save
  is grandfathered into the shared collection. Existing saves retain equipment,
  furnishing discoveries, professions, guilds, talents, and dungeon state.
- A single independent **1%** roll per newly generated frontier floor (not per
  pet) places a reachable paw-marked Wild Sanctuary door while unbonded
  companions remain. Old floors and revisits do not reroll. Each sanctuary
  is assigned a currently unowned species and persists with its parent floor.
  Five connected chambers, 30–36 randomized instant explosive traps, and at
  least one safe walking route; mistakes cost health and normal death penalties,
  but a failed attempt does not remove the sanctuary. Reach and interact with
  the animal on the inner dais to bond it permanently, once. No loot pickup.
- Open Menu > Companions to inspect all thirteen abilities and the shared
  collection. Summon any bonded companion at your Hearth, grounds, or palace.
  One active companion per dwarf. Newly created dwarves must still start with
  Raven or Wolf. Active, undiscovered, and bonded companions are distinguished.
- New art: original, shaded pixel sprites for each creature with distinct
  silhouettes, translucent shadows, anchored ground movement, mirrored side
  directions, flying hover and alternate wing frames for Raven, Hawk and Owl.
  The sanctuary itself has unique engraved pressure plates and a lit bond dais.
- Raven: nearby trap marking. Wolf: +35% pet damage vs foes below 40% HP.
  Black Panther: 25% chance at +75% pet-strike damage. Runebound Bear:
  one 28% melee damage reduction per 18s. Ember Drake: 55% pet-strike damage
  to up to three nearby additional foes per 12s. Moss Tortoise: heal 5% of max
  HP below 40% health in combat per 30s. Storm Hawk: restores 8 energy and
  4% max mana on a strike when resources are missing per 16s. Spirit Elk:
  +8% movement out of combat. Rune Fox: 22% trap damage reduction. Cave Bat:
  1.2s stun/interrupt per 14s, bosses slowed instead. Crystal Beetle: 15%
  chance of one additional Common ore/gem when manually mining. Fen Serpent:
  90% pet-strike damage over 4s per 10s. Astral Owl: largest recovering
  signature/survival cooldown reduced by 1.5s per 16s, excluding Dash.
  Companion damage remains modest, and cooldown timestamps persist in saves.

## v1.21 — Hall of the Ancestors

- Every class-specific guild now has a 3% initial entrance roll on newly
  generated frontier floors (Loki, Baldur, Tyr and Odin). Discovered but
  unfinished initiations retain their retry access; joined recruiters still
  live at the Hearth. Existing saved dungeon floors are not rerolled.
  The Veiled Artisan, Black Market, hidden settlement, vaults and Loom keep
  their independent probabilities.
- A complete interior facelift for the shared 21-room Hearth: original
  generated, color-keyed pixel art for a monumental carved dragon fireplace,
  supporting piers, balustrades, banquet tables, benches, stained glass,
  carved portals and bar counters; new deterministic oak and slate materials,
  floor borders, carved wall beams and sun-wheel stone inlay. Separate palette
  and stone/wood zoning in the library, guest chambers, galleries, tavern,
  craft quarter, entry and winter garden. Hearth-only light compositing and
  animated sparks, with cached static art for mobile play.
- Purpose-built ceremonial aisle, stone dais and railings; resized banquet
  furnishings and matching benches, bedroom bedding and worktops; relocated
  wall hangings, shields, statues and trophies; built-in shelves and
  lamp supports; dedicated walkways. All 372 existing decoration IDs and
  discoveries retain their meaning and rarity. An empty hall still has its
  permanent architecture but does not grant collectible furnishings. The
  outside grounds, palace, dungeons and secret-room art remain unchanged.
- Save format remains compatible; valid saved Hearth positions are reused.
  If a new fixture now occupies that position, the character appears safely
  at the entry rather than being trapped.

## v1.20 — The Great Hunt

- Loki's Thieves Guild is Rogue-only. Archer has the Hunters Guild, with a
  **3%** concealed lodge entrance roll per newly generated frontier floor
  until found, retry access until initiated, then Baldur at the Hearth.
  The Thornwood Trial has 19 instant traps and eight dangerous guards;
  all guards must be defeated before swearing the oath.
- Baldur grants **Twin Shot**, a permanent 15% independent chance per basic
  bow shot to launch a second full-damage arrow. The additional projectile
  uses normal hit/critical resolution and cannot produce another Twin Shot.
  Listed in character stats and the ability codex, not an extra input button.
- Five sequential hunts: 40 Bone Thralls, 40 Cavern Crawlers, 40 Cinder Hounds,
  30 Chasm Stalkers, and 25 Runebound Golems. Completion awards a level-scaled
  Legendary relic (Baldur's Oathstone with guaranteed useful offensive and
  vitality attributes), Sunthorn bow appearance, Wildwood hooded mantle;
  subsequent repeatable master hunts earn reputation and XP.
- Loki's One Hundred Shadows challenge counts 100 successful once-per-enemy
  pickpockets in regular dungeon floors. Failed attempts do not count.
  The one-time reward is Venom of the Gilded Veil (animated green venom
  dripping from twin serrated daggers) and Nightfire (nearly black hooded
  cloak whose edges ignite near living visible foes). All four appearance
  rewards are quest-exclusive, physical, class-restricted cosmetics, not
  additional random drops. Free two pouch slots before claiming; the final
  hunter claim also requires a free equipment slot.
- Prior Archer members of Loki retain earned equipment, bonuses, and all
  existing unrelated progress, plus a legacy rep/assignment record. New
  hunter membership and quest progress start from scratch; prior archer
  thief gates are removed, and saved side loot is returned to their entrance.
  Rogue guild membership and fighter/mage guilds are preserved.
- Dash now has three charges for every class, recharging sequentially at
  the existing class/cooldown-derived rate. Current energy cost and dash
  distance remain; charges are shown on the button and persist through saves.
- Ground traps trigger immediate explosions/damage on contact, with the
  normal short dash invulnerability still effective. New main floors
  have 5–9 trap placements instead of 2–6. Old floor placements stay saved;
  all traps, including old ones, use instant detonation.
- Sell and Salvage now activate deliberate multi-selection on the existing
  square inventory grid, with a selection count, currency/scrap total,
  clear/cancel and final confirmation. Epic+ selections receive explicit
  warning. Selling requires a nearby trader; appearances can be sold but not
  salvaged. Equipped items cannot be selected. No automatic mass selection.
- Materials inventory now has a minimum of 96 square slots (formerly 24)
  and still grows if more distinct stacks exist. No ingredient cap added.
- Automated engine tests covered migration, valid guild access and initiation,
  all five hunt rewards, actual double projectiles, successful/failed
  pickpocket events, cloak/weapon icon and direction rendering, dash charges,
  instant traps, grid trade and material slots. Existing Loom/Echo Burden,
  conquests, runecarver and settlement tests passed. No physical iPhone test.

## v1.19.1 — Echoes Awakened

- All seven unique learned Loom passives can be active together. Every
  successful hero hit checks available passives using rotating priority;
  the next passive has first priority after a successful proc. Each retains
  its own chance and internal recovery. Multiple distinct effects can overlap,
  but a single hit can proc at most one passive and bonus damage cannot recurse.
- **Echo burden:** every permanent Loom passive learned by a character adds
  one enemy to every combat chamber on each newly generated main dungeon floor
  (including new revisits and the boss chamber, excluding the entry sanctuary).
  One through seven passives thus add 19 through 133 foes per standard floor.
  Learning a castable ability does not increase the burden. The safe entrance
  camp and peaceful secret rooms remain unchanged.
- Additional foes are regional, level-appropriate normal/rare enemies from the
  existing regional pools, not additional floor bosses. They use the existing
  combat, elemental, rarity, loot and XP rules. Per-enemy loot rates are not
  modified; higher enemy counts provide extra drop opportunities.
- Existing saves derive burden from owned Loom passives. Existing floor and
  frontier snapshots are preserved: no enemies appear retroactively, no
  cleared enemies respawn, and reload/hearth travel cannot duplicate spawns.
- Reward screen warns about the permanent increase before learning a passive;
  character stats and Abilities & Passives display the current burden.
- Generated 108 full-burden dungeon floors across six depths; all 108 placed
  exactly 133 additional enemies in eligible rooms on reachable dry ground.
  Automated tests verified rotating procs, separate cooldowns, existing save
  migration, separate class burden, and reload/hearth transitions. This is an
  engine test, not a physical iPhone performance or long-term balance test.

## v1.19 — Loom of Echoes

- An independent **1.5%** roll per newly generated forward dungeon floor can
  hide a door to the Loom of Echoes, a peaceful secret rune sanctuary accessible
  to every dwarf. Previously generated floor layouts are not rerolled.
- Solve a randomized 6×6 lattice of lit and dark runes: pressing a rune toggles
  it and its orthogonal neighbors. Extinguish all runes. The generator checks
  solvability and requires at least 12 moves in a shortest solution. There is
  no timer, attempt limit, enemy attack, or expulsion. Reset the puzzle to its
  original layout whenever needed before claiming the reward.
- A solved room offers one as-yet-unlearned class passive and one as-yet-unlearned
  class castable ability (if both categories remain). Choose exactly one;
  the other is forfeited for that room. Future discoveries can offer other
  unlearned powers. Progress, choice, and learned rewards persist with saves.
- Seven new attack-triggered passives plus seven new castable abilities for
  each of the seven classes: **98 class-specific powers**. They include real
  combat effects: extra elemental damage, damage over time, slows, interrupts,
  wards, healing, resource recovery, haste, guard, and damage boosts. Passives
  are always active; at most one can trigger per successful hero hit, with
  individual proc rates and internal recoveries. Pets do not trigger them,
  and bonus damage does not recursively trigger other passives.
- Open **Inventory → Equipment → Abilities**, Character Stats → Abilities,
  or the Hearth class trainer → Abilities & loadout. Read all learned powers
  and assign castable Loom abilities to either of the two existing signature
  slots. Original signatures and the specialization are also selectable; no
  duplicate active skill in both slots. Change only out of combat with both
  slots recovered. Survival, dash, and guild actions retain their own controls.
- Specializations receive a modest 10% potency/duration improvement and 9.5s
  base recovery instead of 10s. Existing +2% signature training ranks remain.
  Existing loot, encounter difficulty and secret-guild odds are unchanged.
- Permanent abilities, loadouts, and cooldowns persist. Temporary combat
  effects, such as a ward's remaining absorption or enemy damage over time,
  are runtime state, not permanent save bonuses.
- Automated generation checked 250 distinct rune boards and 15 reachable
  entrances. Engine tests exercised all 98 reward effects, reward exclusivity,
  reload, puzzle UI, loadout, passive recovery and actual combat integration.
  No physical iPhone playtest was performed.

## v1.18 — Deep Delver Finds

- Uncommon and Rare appearance odds are increased by **20% relative**;
  Epic, Legendary, Mythic and Divine odds and all normal gear odds are unchanged.
  The total per-source appearance probabilities are now 1.24185% per boss,
  0.049674% per other enemy, and 0.01862775% per pot.
- Separate 96-slot personal appearance pouch, with a dedicated grid and equipped
  weapon/cloak slots. No ordinary equipment is shown in this tab. Earlier saved
  appearance items migrate automatically from the gear bag into the pouch, and
  the shared 400-slot cosmetic bank, class restrictions, individual sales, bulk
  sales and drag/equip functions remain intact. A full gear pack no longer blocks
  appearance pickup. A full appearance pouch leaves new cosmetics on the ground.
- All cosmetic rarity tiers keep their colored ground beacons, and an independent
  seven-second YOU FOUND SOMETHING! alert displays the class, rarity and name
  as soon as an appearance drops. Normal combat and level-up notifications
  do not replace this alert.
- Newly generated dungeon floors roll a 35% chance for one ore vein and a 45%
  chance for one herb patch. Mine/gather in a quiet moment using Interact.
  Each node grants one graded ingredient, trains the matching profession, and
  depletes permanently for that expedition. Ore has an 18% bonus gemstone
  chance; herbs a 13% bonus seed chance. The established eight material grades
  and skill-based odds are unchanged.
- Existing 20% fishing pool generation roll is preserved. Floors without a pool
  have an independent 23% chance to turn an existing underground reservoir
  with a reachable bank into an additional 3–6-cast fishing pool. Bait costs,
  fishing success odds and existing rewards are unchanged.
- A fourth inventory tab, Materials, shows only owned ingredient-grade stacks
  and salvaged scrap in square pixel-art cells with rarity borders, visible
  quantities, and tap-to-inspect names/rarity/source. Shared ingredient storage,
  crafting, tonic use, and profession recipes are unchanged.
- Saved dungeon layouts and previously generated floors are preserved, including
  future/frontier snapshots. New nodes and extra pools apply on newly
  generated floors, not by rerolling already-saved floors.
- 23 functional assertions and 300 seeded floor-generation checks passed.
  The sample contained 114 ore veins, 133 herb patches, and 129 fishing pools
  (69 additional reservoir pools). Existing mobile browser rendering has not
  been verified directly on an iPhone.

## v1.17.1 — Pack First

- Inventory opens directly to the 96-slot travel pack with more vertical space.
- Compact Equipment and Appearances tabs reveal their respective slots without
  removing the bag grid. Tap the active tab again or select Pack to fold it away.
- Item inspection only opens after selecting an item; the close button hides it.
- Mass salvage is below the pack; vendor mass selling and repairing remain
  available. Equipped items, cosmetic items, saved progress, rarity odds and
  other gameplay systems are unchanged.
- Automated interaction and old-save migration checks passed. Real mobile
  browser layout has not been verified in this environment.

## v1.17 — Hidden Realms

Two optional secret destinations on newly generated forward dungeon floors.
Neither changes existing loot, furnishing, cosmetic, profession, guild, vault,
or wandering legend drop tables. Existing floors do not reroll their entrances.

### The Hidden Chisel (1% chance per new floor)

Discover a lightly marked stone doorway to the workshop of Ragna Flintscribe.
Every newly discovered workshop offers **three** rune-carving services, with
charges and the original dungeon floor saved. Visit again before descending
if you need to fetch materials from your shared Hearth stores.

- Fifteen original runes: four weapon carvings, six elemental wards, two
  defensive armor runes, and three accessory runes.
- Choose non-initiatory worn equipment or an item from your travel pack.
  Only runes compatible with the item's weapon, armor or accessory family
  are offered. The cleric's book uses accessory runes and the templar's shield
  uses armor runes.
- Each equipment piece holds **one** rune. Replacing it consumes another
  service and the full fee. No stacking. Strength scales modestly with the
  gear's level and rarity, with explicit caps.
- Pay currency, crafting scrap, Rune Dust and a second matching-grade
  ingredient. The exact cost and owned materials are displayed before buying.
  Higher-rarity items require higher-grade materials.
- Runes add real stats through the character stat engine, obey gear condition
  and stat caps, and remain distinct from the original item affixes, even for
  stat rerolls. Inspection and equipment icons show the rune; bag, equipment,
  bank and save validation preserve it. Rune bonuses do not alter loot odds.

### Kaldhavn, the Lost Settlement (2% chance per new floor)

An extremely rare, peaceful underground enclave with nine connected areas:
a gatehouse, two private dwellings, inn, rootwater square and cistern,
equipment exchange, apothecary, council chamber and ancestral archive.
Four residents share local stories; merchants and the elder are accessible
through real walkable corridors. No mandatory combat.

- Torfa Stonebreaker's exchange: six finite equipment offers, including a
  costly named Kaldhavn item of Epic, Exalted, Legendary or Ancient rarity.
  Buy, sell, mass-sell and repair through the regular vendor inventory.
- Yrsa's apothecary: eight finite bundles of uncommon, rare and superior
  ingredients, purchased with currency.
- Bera's inn: a paid, one-time restoration of health, energy and mana.
- Elder Arvid: seek three inscriptions in the settlement (Founding Stone,
  Rootwater Accord, Last Lantern), then return for the Kaldhavn Covenant
  Stone. The shared Hearth gains a carved monument in the Vault Relic
  Gallery. The quest also grants one Rare Rune Dust and two Uncommon
  Deepiron fragments per completed settlement, once only.
- Shops, supplies, rest, lore progress and carving charges survive saving,
  reloading, and re-entering the same expedition. No permanent shortcut:
  a different forward floor must roll another entrance.
- The Hidden Realms journal tracks shops found, engravings performed,
  settlements visited and the shared covenant display.

### Validation

50,000 seeded entrance rolls yielded 473 rune shops and 99 settlements.
Forty actual generated floor placements were checked for reachability.
34 new automated game/canvas/save checks passed, including migration from
v1.16, actual bonus application, exact resource debits, replacement and no
stacking, limited services, all class/slot families, merchant transactions,
lore and rest, actual process reloads and shared progression. All 54 previous
legend/vault regression checks also passed (88 assertions total).
Physical iPhone playtesting is still recommended.
 
## v1.16 — Legends of the Deep

Three connected, optional long-term pursuits, using original content:

- **Wandering legends:** 3% chance per newly generated forward dungeon floor
  (independent of the vault roll); six named legendary enemies, six fixed
  elemental affinities, visible golden marks and distinct telegraphed attack
  patterns. They patrol, scale with floor level and do not unlock the floor's
  main stairs. Each first victory permanently awards its unique display trophy.
  Repeat kills grant a normal bonus equipment roll, not a guaranteed high rarity.
- **Hall of Conquests:** two walkable stone rooms attached east of the existing
  Hall of Sagas: the Hall of Conquests and Vault Relic Gallery. Eleven unique
  pedestals begin empty. Winning encounters fills them permanently. Trophy
  progress and the five-key ring are shared by all seven dwarves. The Hearth
  panel, Journal and physical ledger provide tracking.
- **Ancient vaults:** 3% chance per new forward floor (0.6% per type). Five
  themed vault instances — Kings, Ancestors, Magi, Fallen and Wild — with traps,
  sentries, a named guardian, an ancient treasury and a unique display relic.
  Each requires its matching seal. Keys drop from ordinary foes (0.01%),
  elites (0.15%), main floor bosses (1.5%), and roaming legends (20%). These
  are per-kill chances to drop any of the five seals, independently of gear
  rarity; a seal must be picked up by the hero. The key is consumed once, the
  gate stays unlocked for that saved expedition, and the treasury can only
  be opened once. Clear all four enemies to open it. Three standard
  equipment rolls, currency, scrap and a regional ingredient come from the
  cache. High-rarity equipment is never guaranteed. Existing gear, furnishing,
  cosmetic, profession, and craftsman drop tables are unchanged.
- Existing saves and active floors are preserved. New opportunities appear
  on future forward floors; reloading or revisiting an old floor cannot
  reroll them. The equipment-freeze hotfix remains in place.

Validation: 1,100 freshly generated floors yielded 31 wandering legends
and 32 vault gates. A programmatic game/canvas test verified previous-version
save migration, all six named legends, five vaults, six distinct attack
patterns, key pickup and one-time consumption, guarded treasure, reentry,
saved chamber restoration, shared trophy persistence, home connectivity
and rendering. All 54 assertions passed. This is automated simulation,
not an extensive human playthrough or a physical iPhone test.
 
## v1.15.1 — Equipment freeze recovery

Fixes a risky character artwork path activated by non-common equipment and
appearance skins. Character sprites now use a lossless, offline pixel table
from the original motion atlas instead of reading image pixels back from an
offscreen canvas at runtime. The equipment and cosmetic visuals are retained.
If optional graphics allocation still fails, the original animated character
sprite or a simple item icon is used for the rest of the session; equipment,
attributes, inventory, loot and progression are unaffected.

The animation loop is scheduled before rendering, and unexpected unrecoverable
frame errors pause the game and provide reload/export actions instead of
silently freezing. Automatic saves are blocked during such a fault to preserve
the last written save. No change to the save key or format is required.

Upload **all** files from the update-only archive, including motion-pixels.js.
Do not clear browser website data or reset characters. Open your existing
Rogue when the title reads v1.15.1. If the problem persists, export the existing
save from the title screen for diagnosis.

## Iron Resolve (v1.15)

A targeted melee balance pass informed by scripted comparisons of the actual
combat engine and an extensive progression, loot, dungeon, profession and save
audit. Archer and Sorcerer retain their original basic attacks, dash, and boss
patterns. The five close-combat classes gain innate training, listed in their
character statistics panel:

| Class | Direct melee reduction | Projectile reduction | Reach added | Dash (base pixels / energy / cooldown) | Basic boss damage bonus |
| --- | ---: | ---: | ---: | --- | ---: |
| Berserker | 23% | 10% | 6 | 64 / 13 / 2.45s | 10% |
| Templar | 30% | 19% | 7 | 62 / 13 / 2.55s | 14% |
| Rogue | 20% | 9% | 7 | 69 / 12 / 2.15s | 8% |
| Knight | 26% | 14% | 11 | 64 / 13 / 2.45s | 28% |
| Cleric | 22% | 12% | 6 | 64 / 13 / 2.45s | 10% |

Direct protection is multiplicative, not additive to existing resistances,
armor, block or defensive skills. Ground effects, trap and ailment damage
remain dangerous. Successful primary melee basic hits recover a small capped
amount of health (not healing from companion attacks or each cleaved target).
Melee dashes retain the same fast 0.145-second motion, with a 0.315-second
total evasion window; moving and dashing remain simultaneous. After eight
seconds safely outside combat, melee characters regenerate at least 0.45%
maximum health each second. The five survival abilities cost less and recharge
more quickly. Greatsword recovery between basic attacks is 0.70s rather than
0.77s. Bosses facing melee characters have clearer heavy-attack preparation
and recovery windows; their health, damage, hazard radii and hazard counts
are unchanged.

No new save fields, reset or migration required. All gear, cosmetic art,
companions, furnishings, drop chances, professions, guilds, world generation,
rarities and ascension rules remain intact.

## The Dwarven Armory (v1.14)

Extends the Archer's approved gritty art treatment to the six other classes.
252 updated appearances (144 weapons and 108 cloaks), for 294 total across
all seven classes. Each class has 24 distinct weapons and 18 distinct cloak
silhouettes; item inspection shows the design label and matching inventory icon.
New weapon silhouettes have hand/pose anchors and preserve the original
animation atlas. Visible dual-wield weapons, staff shafts, sword grips and
short weapon hafts are fitted to the existing poses. Naturally concealed weapons
remain concealed behind the character's body or shield. Templar shields and
Cleric books are not changed by weapon skins.

Individual materials, structural cuts, class-specific cloak construction,
ornament, drape and hood shapes respect the existing six cosmetic rarity
tiers. The approved Archer art remains unchanged. Existing items, stock,
equipment stats, rarity/drop odds, controls and save data are unchanged.

## Grit and Metal (v1.13)

Art-only revision for all 42 Archer appearance items. Materials are now
independently colored rather than driven by rarity colors: aged wood, tarnished
metals, antler, dark steel, weathered leather, layered wool, embroidered cloth
and restrained arcane inlays. The bows have shaded tapered cross-sections,
beveled surfaces and less luminous strings, arrows and particles. Capes use
sculpted drape, gathered folds, material-specific irregular feather/fur
textures, sewn hems, small metal fastenings and less cartoon-like hoods.

All distinct item IDs, loot chances, cosmetic stats (none), transfer rules,
cloak toggle, save data and existing directional animations are preserved.
Six other classes retain their prior art.

## The Archer’s Armory (v1.12)

The first class-specific cosmetic silhouette overhaul. All 42 archer skins
(24 bows and 18 cloaks) have distinct authored geometry and material details,
with individual inventory icons and design labels in item inspection.

- Bows include field, antler, recurve, crescent, geared, crystalline, winged,
  magma, dragon-jaw, siege, fractured, living-root and orbiting profiles.
  The underlying bow is removed from each pose and the new design fits the
  original hand grip. A nocked arrow and bowstring appear on the attack pose.
- Cloaks include short fur mantles, split leather, scalloped hems, feathered
  cowls, banners, ragged shadows, gold regalia, phoenix and astral tails.
  Twelve hood variants follow the original head and body in all four facings.
- New shapes are rendered on the existing animation rig, preserving the
  original body, movement, combat, class restrictions, item IDs, item names,
  save data, loot sources, drop odds and currency values. The other six classes
  retain their v1.11 artwork. No cosmetic items need to be rediscovered.

## Rarity Forged (v1.11)

Visual-only overhaul of all 294 existing cosmetics. Every skin keeps its
original item ID, name, class restriction, sell value, slot and drop rate.
Existing cosmetic items automatically receive their upgraded appearance;
no item has to be rediscovered.

- Uncommon: weathered iron, copper, wood, bronze, plain textured fabric.
- Rare: ice-tempered steel, sea glass, moonstone, sapphire, silver embroidery
  and an optional raven-feather hood.
- Epic: amethyst and night crystal, shadowsteel, animated violet witchfire,
  runic brocade and hooded duskweave/starveil.
- Legendary: sunsteel, molten obsidian with branching incandescent cracks,
  ancient gold, dragonfire, three hooded flame/gold/lava cloaks.
- Mythic: bloodmoon, magma, crimson star and void ruby, hooded ash, vermilion
  flame and eclipse designs.
- Divine: radiant Aesir light, living World Tree, frozen aurora and celestial
  starfire, hooded dawn, World Tree and astral designs.

Material-specific shading, etched details, class motifs, split/ragged hems,
localized four-phase flicker and limited attached pixel effects are rendered
on the existing character animation atlas. Fitted hood geometry follows the
front, side, rear and attack poses rather than floating on a separate sprite.
All 84 hooded skins follow the cloak toggle. Underlying equipment, movement,
damage, inventory, bank and loot probabilities remain unchanged.

## Relics of Appearance (v1.10; storage and lower odds updated in v1.18)

Collect 294 cosmetic items across the seven dwarf classes. For each of six
cosmetic rarities, each class has four weapon appearances and three cloak
appearances (42 per class). Skins use the existing weapon silhouettes and
movement/attack poses with unique material palettes, finishes and cloak
patterns. No ordinary equipment attribute, armor, damage or condition is
modified; both appearance slots are separate from underlying gear.

Any dwarf can discover another class's skin; only the appropriate class can
equip it. Use Inventory → Appearances to equip/remove, or drag between a pack
cell and its corresponding appearance slot. The cloak toggle still applies.
A physical appearance occupies one dedicated pouch slot unless equipped or stored; removing
a skin requires available appearance pouch space. Duplicate skins can be sold individually
or via mass sell at traders, but cannot be salvaged into crafting materials.
Use the Shared cosmetic bank at your Hearth bank chest to deposit/withdraw
skins between dwarves (400 slots). Ordinary equipment banks remain personal.

Every appearance drop has a rarity-colored beacon. All class/skin choices
within the rolled tier are equally likely. Rates are independent of magic find:

| Cosmetic rarity | Boss per kill | Other enemy per kill | Pot per break |
| --- | ---: | ---: | ---: |
| Uncommon | 0.96% | 0.0384% | 0.0144% |
| Rare | 0.24% | 0.0096% | 0.0036% |
| Epic | 0.035% | 0.0014% | 0.000525% |
| Legendary | 0.006% | 0.00024% | 0.00009% |
| Mythic | 0.00075% | 0.00003% | 0.00001125% |
| Divine | 0.0001% | 0.000004% | 0.0000015% |

Pots and defeated enemies are the only sources. No appearances from chests,
barrels, caches, fishing, crafting, shop stock or pickpocketing. Existing
equipment drop odds are unchanged. Existing v1.9 saves gain empty cosmetic
slots and an empty shared stash automatically.

## Elements & the Black Market (v1.9)

- The Thieves Guild's Stealth and Pickpocket have no cooldown. Stealth lasts
  15 seconds and costs 20 energy; pickpocketing costs 8 energy, requires stealth,
  and is limited to one attempt per living enemy. A successful theft always
  awards extra currency, sometimes equipment; normal enemy drops are unchanged.
- Six elemental affinities (frost, fire, poison, lightning, nature, shadow) are
  rolled independently of enemy species. Elemental colors identify enemies and
  damaging telegraphs. Physical melee remains 55% physical, 45% elemental;
  ranged spells and area hazards use their elemental damage school. Armor still
  protects against the physical portion.
- Enemy rarity is independent of species and boss rank: Common 72%, Uncommon
  20%, Rare 6.5%, Epic 1.3%, Legendary 0.2%. Rarer variants have increased health,
  damage, XP and a small loot bonus. Normal equipment rarity weights are unchanged.
- Every requested resistance can roll on gear and appear in normal level-up and
  ascension choices. Existing arcane resistance and general resistance remain.
- Each dungeon floor has a seeded 10% chance of one closed wooden door leading
  to Varg Blackcoin's safe Black Market shop. All classes can enter. Seven
  normal armor listings and one guaranteed Legendary/Ancient/Mythic listing;
  the rare listing is expensive (at least 175 silver plus floor scaling).
  Stock, prices and purchased items persist. Buy, sell, mass sell and repair
  at the vendor. Exiting returns you to the same floor.
- Interact to break dungeon pots for small currency drops; they do not respawn
  when the same floor is reloaded. Existing saves migrate once, preserving
  dungeon progress, guild recruitment, inventory and home discoveries.

## Recruiters at the Hearth (v1.8.2)

Initial discovery rates remain unchanged: barred door 1%, open door 5%, storm
drain 5%. Discover and complete the initial trial once per eligible dwarf.
After swearing the oath, Loki, Tyr or Odin permanently provides assignments,
turn-ins and reputation rewards in the Hearth (and the unlocked palace).
Their location is marked on the minimap. New entrances to that guild never
spawn for that dwarf again. An unfinished initiation remains retryable if
the dwarf leaves or falls before recruitment. Existing active v1.8.1 rooms
can still be exited safely; any remaining side-room loot is preserved until
collected. Previously recruited characters need not repeat the trial.
The re-roll ladder remains rare (5%). World Tree shard, furnishing and
equipment discovery rates are unchanged.

## Secrets of the World Tree (v1.8)

- **Mass sell** is available when physically trading with Borin. **Mass salvage**
  converts selected unequipped items to crafting scrap. The selection screen
  initially excludes Epic+ and possible upgrades. Check the filters, review the
  total, then confirm. The bank chest near the Hearth arrival vestibule (and
  another at the palace) originally stored 240 equipment items per dwarf; v1.27 migrates these into a shared vault.
- Two to six telegraphed traps appear on each normal dungeon floor. A triggered
  trap is spent, but deals serious area damage if you remain inside its marked
  circle. Dash out before it fires.
- Hidden entrances are seeded, one independent roll per eligible type per newly
  generated frontier floor. Reloading does not reroll them. Revisits do not
  generate first-time secret entrances, World Tree shards, or royal discoveries.
  Only discovered but unfinished initiations remain available; after recruitment,
  the recruiter is at the Hearth and new guild entrances stop spawning.
  Ordinary decoration is not an entrance; examine the prompt when close.
  - Ladder: 5% per floor for any class. One Nameless Artisan service per chamber:
    replace one attribute on a non-starter item with a compatible chosen
    attribute. The item can be reforged once in its lifetime.
  - Barred door: 1% for Rogue and Archer. Six dangerous traps, a non-lootable
    treasure chamber, and Loki. Stealth lasts 15 seconds (no cooldown, 20 energy); offense
    breaks it and your pet stops attacking. Pickpocket within short range while
    hidden, once per living enemy (8 energy, no cooldown). Discovery can result; successful thefts yield additional currency and possibly gear.
    Stronger and higher-level enemies have better equipment odds.
  - Open door: 5% for Berserker, Knight and Templar. Traverse traps and defeat
    the guardians to reach Tyr. Rally lasts 12 seconds (+30% damage, +12 points
    life steal; 75s cooldown).
  - Storm drain: 5% for Sorcerer and Cleric. The rootwater sewer contains traps
    and guardians; Odin teaches Well of Knowledge (30 seconds; 120s cooldown).
    It gives one random effect: +30% basic attack speed, fire aura, or periodic
    frost shackles. Bosses resist prolonged shackles.
- Guilds have persistent membership, assignments, reputation tiers and one-time
  reputation-gated vendor purchases. Complete rotating enemy-specific assignments
  and report to the named recruiter at the Hearth. Recruiters
  for discovered and completed guilds stay in the Hearth; each dwarf must find their own
  recruiter to learn the abilities. Check Menu or Journal > Guild journal.
  Use the additional ability buttons or keyboard 4 (guild), 5 (pickpocket).
- Initiated casters can find a World Tree shard on 3.5% of newly generated
  frontier floors. There is no pity timer. Fifty shards on one caster unlock a
  shared royal palace and a portal in the Hearth. The palace has an original
  celestial floor plan, bank, trade, trainer and rescued craftsmen, with 96
  independent royal furnishings only discoverable after the unlock (7.5% chance
  of one per new frontier floor until complete). Enter/exit at the portal.
- Guild encounters are separate scenes; your original floor is saved while
  inside. Returning, dying, or using Hearthstone restores the parent floor;
  save/reload resumes the secret scene. Defeated foes, spent traps, obtained
  loot and used reforge services remain spent.

## What changed in v1.7.1

- Epic and higher equipment rolls are 25% less likely, including named boss
  equipment. Normal recipe rarity and furnishing discovery are unchanged.
- Fishing is interactive in dungeon pools and the Hearth grounds. Approach a
  fishable pool and interact to cast. Watch the bobber, then tap Reel (E on a
  keyboard) when the bobber splashes and the bite prompt appears. There may
  be no bite, and even a perfectly timed reel can fail. Fishing skill improves
  your chances. Moving, combat or leaving interrupts the cast. One bait and
  the pool charge or pond cooldown are spent per cast, not per catch. Dungeon
  gear catches go to your pack or onto dry ground if your pack is full.

## Install on GitHub Pages

1. Open the existing game and **Menu → Export JSON save**. Keep that backup.
2. Extract **Deephearth-v1.27-Jewels-of-the-Deep-update-only.zip**. Upload ALL its
   contents to the root of the existing Deephearth GitHub repository,
   replacing files with the same names. Replace all files in the update.
3. Commit, wait for Pages deployment, and reload the game. If a cached old
   version appears, close/reopen the page and refresh. The title should say v1.27.
4. A fresh installation can use the full ZIP instead. Extract the archive and
   upload all root contents, including .nojekyll. Do not upload just the ZIP.

The existing browser storage key and save version remain unchanged. v1.6 saves
are migrated on load. Invalid/corrupted saves are blocked, not overwritten;
export the original JSON and restore a valid backup or explicitly reset.

## Start an expedition

- Astrid Runevoice, the Saga Keeper, appears near the start of every dungeon
  floor and in the Hearth arrival vestibule. Interact with her to accept quests.
- Five regions each last six floors: Deepiron Warrens, Rootbound Hollows,
  Frostbound Crypt, Embervault and Umbral Sanctum. The cycle repeats with
  increasing depth. Regions have different enemy pools, guardians, colors,
  floor details and elite-specific ingredients. Original procedural geometry
  and original pixel art remain the foundations.
- Each region offers a three-part quest chain (12 non-boss kills, 3 oathstones
  on distinct floors, 2 guardians on distinct floors), for 15 total quests.
  Turn in at a Saga Keeper for XP, coins, regional renown and final-chain
  crafting rewards. Renown slightly increases the regional set drop chance.
- Interact near the oathstone after accepting its associated quest. Unaccepted
  stones remain available. Quest progress is per dwarf and persists.
- A safe-start camp can restore 28% health once per floor, outside combat.
  Regional outposts also offer a class trainer. Rare concealed supply caches
  can be discovered by approaching and interacting; not every floor has one.
- In the Hearth, Astrid's panel lets you revisit previously reached regions.
  Your frontier floor, seed, opened containers and loot are preserved while
  you explore a side expedition. Defeat its boss and use the stairs to exit,
  or abandon the side expedition at Astrid. A five-minute cooldown follows.
  Shallower enemies award less XP and repeat guardians do not generate new
  deepest-floor rescue leads.

## Combat

Enemy casts have an encounter bar and on-enemy progress bars. Patrols, small
pack assistance, cast interruptions, enemy healing, boss gap-closing charges,
poison, chill, bleeding and curses create more tactical decisions. Be careful
around groups. Avoid telegraphed attacks, use survival abilities, and take
advantage of ranged attacks or melee interrupts. Pets fight but never loot.

Bosses and surviving engaged enemies recover if abandoned or if the dwarf
dies; dead foes and collected loot stay gone. Death costs 6% carried currency
and 10% equipped condition. Gear at zero condition grants half attributes.
Speak to Borin, the Hearth vendor, to repair. Returning to the Hearth starts
a three-minute hearthstone cooldown, and rest heals at 2.5% of max HP per
second rather than the old near-instant heal. Ability cooldowns survive save,
reload and switching characters.

## Class mastery

Speak with the class trainer at the Hearth or a regional outpost. Each
signature slot can be trained every five character levels, up to ten ranks,
for +2% potency per rank and escalating coin costs. At level ten choose one
permanent specialization out of three for your class:

| Class | Three oaths |
|---|---|
| Berserker | Bloodrage / Twinblade / Steelhide |
| Archer | Marksman / Beastkeeper / Trapper |
| Templar | Bulwark / Radiance / Crusader |
| Rogue | Assassin / Shadowblade / Venomancer |
| Sorcerer | Frostweaver / Flamecaller / Runemancer |
| Knight | Greatblade / Iron Vanguard / Warlord |
| Cleric | Restoration / Judgment / Spiritwarden |

Each oath grants a distinct named ability. You can equip it into either
signature slot, or keep both original signature skills. Dashing, survival,
automatic directional targeting and the wheel remain intact. Existing
level-up and Ascension choices remain capped at 2% per selection.

XP requirements increase, and substantially weaker enemies grant diminishing
XP. High-level percentage attributes from equipment gradually diminish rather
than instantly capping, and movement/dash bonuses have limits. Offline time
rested inside the Hearth or grounds builds a capped rested-XP reserve; kills
consume it to grant bonus XP.

## Professions, equipment and supplies

Ten shared profession skills range from 1–300: blacksmithing, leatherworking,
tailoring, alchemy, jewelcrafting, mining, herbalism, fishing, farming, cooking.
Crafted recipes and gathered materials improve the appropriate skill. Higher
rarities require greater profession skill, exact-grade ingredients, currency,
scrap and the correct rescued craftsman. Legendary and above recipes also
require an appropriate regional catalyst from elite monsters and guardians.

Rescuing a craftsman now has a 5–7.5% chance per new floor (v1.27). Every new deepest-floor guardian slain also earns a rescue lead.
After 18 leads, the next newly generated main floor guarantees a missing
craftsman if one remains. Finding one resets the leads. Existing craftsmen
and learned recipes are retained. Furnishing drop probabilities are unchanged.

The Hearth grounds keep the same timers, bait and exact-grade farm seeds.
Material collecting skill and deeper elite/guardian encounters give better
odds of high grades. Ancient materials remain rare. Refine 8–16 matching
lower-grade ingredients and coins into the next grade at the correct workshop
through Superior grade; no conversion to Epic and beyond.

At Crafting → Provisions, prepare hearthbread, broth, bandages and cleansing
salve. Food and bandages are out-of-combat items, while cleansing salve removes
ailments in combat. Provisions use materials and currency. The original alchemy
draughts still work through the separate material satchel.

Regional guardians rarely drop named Epic pieces: weapon, chest and relic.
Each region has a collection of three pieces. Two grant +2 resistance points,
three grant +3% damage. Equipment inspect shows the lore, source, condition,
and collection progress. Equipped gear changes small color accents on the
original character sprite; this is not a full replacement art atlas.

## Save and reset

Autosave, manual save, JSON export/import, restart a specific dwarf and
confirmed full reset remain. All new quest progress, profession mastery,
specialization, crafting stock, cooldowns and side-expedition saves persist.
Back up before updating or clearing browser storage.

## Validation performed for v1.7

- JavaScript syntax checks on all scripts.
- Actual JS engine and Canvas rendering for all seven classes.
- v1.6 migration preserving a character, furnishings, learned recipe,
  ingredients and rescued craftsman.
- 200 generated floors at 8 depths, connected objective/staircase checks
  and regional enemy population checks. Fixed corner staircase placement.
- Save validation including invalid enemy IDs and preservation of corrupt
  startup JSON.
- Persistent cooldowns, boss reset, decay/repair, unlootable Hearth furniture.
- Quest claim once, unique-floor counts, all 21 oath abilities, crafting
  gates, refinement, provisions, rescue lead guarantee and sets.
- Side expedition and frontier restore after reloading. Full reset checks.
- 28 automated open-room combat smoke trials: all 7 classes defeated common
  enemies both ways; 0/7 basic-only boss victories vs 6/7 tactical victories.

Automated simulations are not a physical mobile playtest or a full balance
benchmark. The local browser binary was unavailable. Actual iPhone touch
layout, long-session feel and long-term balance should be checked in Pages.
The game is not a multiplayer MMO; new content is original and designed for
the existing single-player format.

## v1.40 — Stonewright’s Legacy
- Eirik Stonewright, the Architect, has an independent 3% discovery roll on
  each newly generated normal dungeon floor. All original rare doors, furniture
  rolls, and other craftsman rescue rules are unchanged. Rescue him once;
  approach his NPC near the Arrival Vestibule and select Activate architecture mode.
- Use the normal movement pad, Interact (Grab/Place), Rotate (90-degree steps),
  Next (cycle nearby objects), Cancel (return the carried object), and Done.
  The floating preview marks a legal placement in green or an obstruction in red.
  Small ornaments can be placed on clear ground or a free tabletop slot; moving
  that table carries its attached objects. Existing tall-object rotations use
  an upright foreshortened projection rather than new hand-painted four-view art.
- Original furnishing IDs, gathering identities, the shared save, and cooldowns
  are preserved. Furniture, decoration, crafting equipment, ore and herb nodes
  are movable; nodes stay on dry outdoor ground. Architecture, doors, paths,
  bridges, water, nonmovable service NPCs, and access routes are protected.
  If a later discovery obstructs a saved placement, the item returns safely to
  its display location and the Architect reports the recovery.
- The southern collection wing adjoins the existing Companion Grove. Its twelve
  bookcase bays represent 12 themes, 20 unique books each. Books are visible as
  physical spines; until their case is discovered, the books form separate stacks.
  The Curiosity Gallery stages 128 earned ornaments in 16 categories, eight
  designs per category. New furnishing discoveries are independent: bookcase
  10%, volume 65% plus an independent 12% second roll, ornament 85% plus an
  independent 20% second roll. Available discoveries are selected without
  duplicates on that floor; rare variants have lower selection weights.
  Existing furnishings and 100-fish display remain at their original locations.
- Source files are flat in both releases. The cumulative update-only archive
  includes all files changed in v1.34–1.40. Extract and overwrite the matching
  GitHub files, including the new architecture.js, and refresh. Existing browser
  progress is compatible; export a JSON backup before updating.


### v1.47.3 — Architecture hotfix
The old full-width architect dock is explicitly hidden, and its markup is migrated to the compact toolbelt if encountered. The pause menu reports the actual release. Upload all update files into the existing game directory; open play-v1473.html at the same origin if the previous page is cached. Export a JSON save first. The save key is unchanged. This release uses versioned URLs for the critical stylesheet and scripts; in future releases update both canonical and versioned files (or change the entry point references).

### v1.48 — Frostbound Relics
* 28 new class-specific, physical cosmetics: for each of seven classes, one Epic weapon and hooded cloak, and one Legendary weapon and hooded cloak. The Berserker's twin raid axes have larger, individually sculpted axe heads. Each remains a purely cosmetic overlay.
* Existing rarity chances and drop sources are unchanged. Epic and Legendary cosmetic rolls select from nine class options instead of seven; existing cosmetic IDs are preserved. Other classes' skins can still drop and be banked or sold.
* Ordinary movable furniture (tables, beds, chairs, benches, shelves, cabinets, crates, barrels, decorative stands, and similar pieces) is rendered at 75% of its previous dimensions; the matching placement footprints shrink as well. Existing table ornament slots, positions, architectural elements, paths, gathering nodes, stations, rugs and water are retained.
* Use the updated index.html or play-v148.html on the same GitHub Pages origin. The previous play-v1473.html entry is also updated. The save key is unchanged. Export a JSON backup before uploading; do not delete existing assets when applying the update-only archive.
* Fixed a stale weapon-mask reference that could force the equipped hood/weapon artwork into the plain-character fallback in certain Archer attack poses. The live Archer masks and class weapon rigs now drive that overlap check.


### v1.49 — Heirlooms of the Deep
* 21 class-specific Epic six-piece armor sets (126 distinct pieces): three set builds per class, with cumulative two-, four-, and six-piece bonuses. Only equipped, unbroken armor pieces count. The older regional equipment sets remain unchanged. Normal gear continues to be valuable: named pieces and set armor do not automatically equip or get replaced by automatic equipment selection.
* Five named Legendary equipment powers: Ring of the Unburied (one fatal-hit rescue at 1 HP per 120 seconds), Winterfang (15% of critical strikes trigger a short local freeze, with 8 seconds of recovery; bosses are chilled instead), Boots of the Wanderer (actual evasion restores 10 energy, with 4 seconds of recovery), Pendant of the Fallen King (up to 15% additional strike damage at low HP), Bloodbound Gauntlets (8% additional life steal against foes already below half health). Ring recovery is character-bound and remains after unequipping and reloading.
* Dreadstalker Rogue set: 2 pieces increase dash-knife poison from 6% to 7.2% of enemy maximum HP per tick; 4 pieces restore 12 energy on successful interrupts (3-second recovery); 6 pieces give a 20% chance on a poisoned kill to trigger a 15-second stealth (12-second recovery). Detection cones, detection loss and stealth movement rules still apply.
* Every dungeon enemy kill gets one additional, independent heirloom roll. Normal enemy: 0.18% set / 0.09% named; elite: 0.60% / 0.30%; boss: 7.50% / 3.50%. A roll yields at most one heirloom; the existing ordinary gear and cosmetics rates are unchanged. Sets are chosen uniformly among the current class's three sets and six armor slots; the five named powers each have an equal chance within the named pool. Heirlooms have ordinary level-scaled stats in addition to their fixed powers. No heirlooms from pots/chests, arena, or lake encounters, and no Chaos Orb multiplier for this additional roll.
* Inspect set progress and all three bonuses in equipment/inventory, shared bank and Stats; item icons have distinctive accents. They can be banked, repaired, socketed or sold like ordinary gear. Set bonuses stop immediately when a piece is removed or broken. The save key is unchanged; existing saves do not need a reset.
* Automated checks covered all 21 sets and 126 pieces, threshold activation/removal/breakage, 20,000 simulated boss rolls, all five named effects, real poison/interrupt/stealth events, gear pickup and persistence, plus Chaos lifecycle, Venom Strike and Frostbound regressions. These are programmatic gameplay tests, not a full human play-test on an iPhone.
* Export your JSON backup before uploading. Extract the cumulative update-only ZIP into the existing game directory on GitHub, overwriting matching files. Use index.html or play-v149.html on the same site origin. Earlier versioned HTML entry points are also updated. Check the pause menu for v1.49 after GitHub Pages finishes deploying.

### v1.50 — Everlasting Forge
* Inspect any physical equipment in your inventory or equipment slots at the Hearth or the World Tree Palace to reforge it. No craftsman unlock or crafting materials needed. Equipment below the character's level can be upgraded to the exact current level, or one level at a time. The confirmation shows currency and resulting attributes before payment.
* Item level increases permanently. The original item ID, name, rarity, class, stat types and relative roll quality, sockets, socketed jewels, rune, rerolled status, durability, lock state, region/set bonuses and unique effect are retained. Level-scaled inherent attributes are multiplied by the same original gear-generation level factor ratio; numeric calculations retain full precision, so incremental upgrades produce the same result as a single catch-up purchase. Runes keep their existing built-in level scaling; gems and unique/set effects are not multiplied. The existing stat caps are unchanged.
* Price for each added level: (4 + 2 × new item level) × (2 + rarity index + floor(rarity index² / 4)) copper. Common is rarity index 0 through Godforged index 13. E.g. Legendary (index 6) level 3 to 10 costs 21 silver 42 copper, whether purchased altogether or in steps. No character XP is granted. Upgrades retain original resale value and do not repair gear or increase rarity. Ordinary items previously reforged, and protected equipped items, cannot be automatically replaced; deliberate equipping still works.
* A quote is available in dungeons, but payment is restricted to the Hearth/Palace outside combat/rowing. No upgrade over character level; higher-level loot remains unchanged. Withdraw banked items to your pack first. Cancelled, invalid, unaffordable or failed-save transactions do not deduct money or alter gear. Save key unchanged: existing v1.49 and older saves remain compatible.
* Automated testing included an actual v1.49 save migration; user-interface preview and confirm, all classes/slots/rarities, preservation of named and complete set equipment, sockets and runes, currency and level boundaries, incremental scaling, auto-equip behavior, save failure rollback and complete game reload. Heirloom and Chaos lifecycle regressions were also run. Not a physical-phone human play-test.
* Export a JSON backup, extract and overwrite the cumulative update-only files at the existing site root, then open index.html or play-v150.html on the same GitHub Pages origin. Pause menu: Version 1.50.

## v1.51 — Runehaven
The entire Hearth is now an original organic stone settlement with 27 destinations, an artisan market with six dedicated shops, a guild embassy, a residential/mead district, library and collection galleries, a garden and farm district, and a connected winding Rune-water network. The new shoreline and stone architecture use polygon or analytic collision. Eight bridges connect both banks and the canal. The five boats, 200-fish pond, fishing, lake transition, gathering IDs, earned furnishings, all crafting and guild unlocks, and the previous Everlasting Forge systems remain.

**Save migration:** All earned furnishings and character progress are preserved. The old architecture-mode absolute coordinates are archived in the save and the individual furniture defaults are relocated to the new map. Reposition furniture through the architect after the update. A character saved at the previous Hearth layout starts at the new arrival vestibule. Export a JSON backup before uploading. The source is unchanged outside the Hearth-related systems and the versioned entry points. Upload the update files to the same existing directory; use play-v151.html if the old entry page is cached.

## v1.52 — Marked Hearth
- Player-annotated map refinements: moved the central canal bridge east; retraced central connecting streets and dock approaches; expanded the north and east Rune-water bays and west canal; reshaped eight buildings to the green outlines and placed marked doorways, including matching openings at the cellar/library connection.
- The six crop plots and fencing are relocated beside the southern path, which is reconnected to the bridge. Water, bridge and wall collision are generated from actual geometry. Fish swim throughout one connected water system.
- Hearth layout version 8. Prior layout-7 architecture placements are retained where valid; invalid placements fall back to their new default seats. Prior layout coordinates are archived. Existing items, currencies, progress and save key remain unchanged.
- Export JSON before extracting the update-only ZIP into your existing repository root and overwriting matching files. For a fresh installation, use the full ZIP. Open play-v152.html if the previous game page is cached.

## v1.53 — Fire & Frost
- Melee ordinary-enemy reaction specials warn BLOCK for 2.35 seconds, then throw eight locked-on volleys over four seconds. Distance and ordinary dodge immunity cannot cancel the barrage. Holding Block reduces each volley to 8% of its unguarded damage. Unguarded total is scaled to enemy damage and bounded to 34–56% of maximum health (before equipment-specific effects). Interrupting during the warning or killing the attacker still works.
- Ranged heroes instead receive a 1.4-second DODGE command; an actual paid dash during the window avoids the reaction. Missing it pulls toward the enemy along walkable ground, inflicts 20–32% maximum health damage and stuns for 1.5 seconds. Wall collisions prevent illegal displacement, but not the penalty. No overlapping reaction prompts; enemies retain ordinary attacks, and existing boss mechanics are unchanged.
- Added 28 original elemental weapon skins: one fire and one frost design at Epic, and one each at Legendary, for each of seven classes. They are cosmetic only, with enlarged silhouettes. Existing appearance rarity totals and drop sources remain unchanged; the tier pools have two additional entries apiece. 
- Reworked weapon overlays and cloak artwork across all 748 catalog entries, with threefold source-art sampling, fine etched details, fabric shading, upgraded icons and a double-resolution game canvas. The underlying character sprites are unchanged. Existing cosmetic IDs and save key are preserved.
- Export a JSON backup first. Extract the update-only ZIP into your existing repository and overwrite matching files. Use play-v153.html at the same origin if your browser caches the old game. The full ZIP is for fresh installation.

## v1.53.1 — Compact bows
The four Fire & Frost elemental Archer bows are scaled to 58% of their original linear dimensions, around their original hand grip, in every direction and attack pose. All other appearances, combat, inventory, loot, and saves remain unchanged from v1.53. This is a cumulative replacement for the v1.53 update, and can be installed directly over v1.52. Open play-v1531.html if the previous game page is cached.

## v1.54 — Hearth Freedom
- Architecture Mode now supports individual trees, ferns, bushes, flowers, freestanding rocks, signs, lamps, fences, crop beds, shop counters, market stalls, workshop racks and benches, freestanding pillars, decorative and trophy fixtures, plus the trader, trainer, Saga Keeper, all rescued craftsmen (including Eirik), all discovered guild recruiters, and the four wandering village residents.
- Grab/Next/Place/Cancel/Done work as before. Moved residents stay at their chosen locations; service NPCs retain their original interaction and quest/crafting identities. The new props use stable IDs. Existing placements, collections and shared character save data retain their existing keys. Harvesting cooldowns remain attached to their original resource IDs.
- Natural landscaping and harvestable nodes must stay on outdoor dry ground. Roads remain clear of objects; nonblocking NPCs can stand on paths. Walls, bridges, fixed fishing ponds, dock, portals, doors and baked terrain are protected, and placement checks prevent blocking access or spawn/doorways. Relocated or rotated crop beds remain harvestable. Invalid old overrides that conflict with new scenery or unlocks recover safely to their original locations.
- Based on v1.53.1 (including the compact Fire & Frost bows), with all other game systems unchanged. Export a JSON backup, overwrite files from the update-only ZIP, and use play-v154.html if an older version is cached.

## v1.55 — Foundations
- The main save is now isolated from legacy cached releases, imported automatically from the original Deephearth key on first launch. Only the most recent session may write; stale sessions must reload. Collecting gear/currency/cosmetics commits the full batch before saving. Duplicate item IDs are repaired on legacy import, preserving equipped and carried copies before ground copies. New duplicate snapshots are rejected.
- IndexedDB maintains an asynchronous previous and latest recovery snapshot; the normal localStorage save remains primary. The menu/title screen can restore the previous autosave or export the recovery archive. If the primary storage quota is exceeded, the archive is attempted and the save-failure warning remains visible. Full IndexedDB primary migration is deferred. A deliberate typed Reset wipes v1.55 and legacy progress; export JSON before resetting if you want to retain your older game.
- Crafting: all grade-to-grade refinement ratios are now 4/4/4/3/3/3/3, training increases with grade. Eligible dungeon guardians have a 20% chance of a forge catalyst; it promotes one Superior-or-higher ingredient for currency, with normal mastery/depth limits. Profession mastery offers exchange of three unlocked class set pieces for a missing piece of a chosen set.
- Two same-tier Chaos Orbs evolve into a freshly rolled next-tier orb. Mythic is the maximum. Existing modifiers are not carried over; all other orb rules remain.
- Chamber of Fate: base entrance probability 8% per floor (was 5%). Exactly five deterministic class-eligible stat offers, unchanged on reopening/reload. Existing stats are disabled to avoid duplicates.
- Craftsmen: base rescue probability 20%, gradually increasing to 32%; five newly reached deepest-floor guardian victories guarantee a missing craftsman on the next newly entered floor until rescued. Includes the architect; no duplicate rescue is needed.
- The Loom of Echoes is now a three-round memory puzzle (4, 6, 8 runes). Preview and retry without time or failure penalty. Existing earned powers remain. Every learned passive adds a foe per combat room on future floors (space permitting).
- Block mechanics unchanged. Dash poison stays at 6% per tick on ordinary enemies and 2% per tick against bosses and arena opponents; set bonuses still apply.
- Architecture terrain validation is prepared in asynchronous chunks and cached; placement preview is throttled, with a fresh check on placement. Dungeon interactable objects require a clear line of access, except fishing pools; terrain-specific side locations retain their own logic.
- Existing content and general loot rarity unchanged. Extract update files into your existing repository root, overwrite, and open play-v155.html if the old page is cached. Pause menu: Version 1.55. Back up your existing save first.

## v1.56 — Worldroot
- Seven independent original Worldroot trees: Rogue (Poison, Shadow, Blood), Berserker (Fury, Ruin, Stoneblood), Archer (Farshot, Wildvenom, Stormhunt), Templar (Aegis, Sunfire, Retribution), Sorcerer (Frost, Inferno, Storm), Knight (Blademaster, Ironhold, Warcaller), Cleric (Renewal, Radiance, Graveward). Each has 360 nodes, 120 per route, for 2,520 class-specific nodes in total.
- The graph is stable for each class with branching paths, optional offshoots, notable combat effects and three deep crown talents. Tap a node to inspect its actual effects; drag, pinch, or use zoom buttons. Open from pause menu, character stats or the class trainer. Nodes can be mixed between routes. Connected nodes require one Talent Orb. Allocate safely out of combat. Old level-up talents, Path of Ascension, puzzle abilities and guild powers remain separate.
- Two additional permanent level-10 trainer oath options for each class (five total). Old oath identities, slot assignments and training ranks are preserved.
- Two powerful new undead minibosses spawn on every newly generated regular dungeon floor. They have 5% independent Talent Orb odds per kill; normal enemies, guardians, pots, fishing and Chaos Orbs do not drop or boost Talent Orbs. Existing saved floors are preserved and receive the new encounters when the next floor is generated. The minibosses need not be defeated to descend. Talent Orbs enter shared material stock and can be banked; spend them from the material satchel.
- Invested talents give a linear +0.45% enemy maximum HP and +0.30% enemy damage per node on regular dungeon floors. This stacks separately with Chaos Orbs, existing passive pressure, and monsters' own rarity; pressure is applied without double scaling when a floor is reopened. The capstone is ten linked nodes along a direct route; optional offshoots are not prerequisites for that shortest path.
- Each crown awards a unique Legendary weapon skin and cloak skin (42 new skins); claim once per character/route, with two open appearance pouch slots. Naturally dropped cosmetic chance is unchanged.
- Four new ordinary/elite undead types and five undead miniboss archetypes join the bestiary. Dungeon creatures have new shaded and textured artwork, animated through cached movement phases. Existing humanoid and special arena/rival assets retain their existing core art.
- The new primary save key is deephearth-v156, with fallback import from the v155 or older legacy save. The new recovery DB is isolated from older tabs. Existing browser saves transfer on the same site origin. Export a JSON backup first. Update files are flat and cumulative from the previous update; upload each extracted file into the existing game directory and open play-v156.html if cached. Menu shows Version 1.56.

## v1.57 — Soulshards
- Talent Orbs retain their 5% chance per undead miniboss and can also be found at 10% per dungeon floor guardian, 15% per first discovery of a Kaldhavn entrance, 20% per newly solved Loom of Echoes puzzle, 15% per daily arena victory, 0.5% per paid fishing cast (on all fishing spots, even if the fish later escapes) and 0.1% per broken dungeon pot. Rolls are independent of gear Magic Find and Chaos Orb modifiers. No repeat roll on reusing a consumed pot, already defeated enemy, already discovered settlement, solved puzzle or claimed daily challenger.
- Shattered Talent Orbs drop from non-boss enemies at Common 0.5%, Uncommon 1%, Rare 2%, Epic 4%, Legendary 8%. Ward stones, mock combat, minibosses and guardians are excluded from fragments. Lake enemies also grant fragments directly on eligible kills; the normal respawn cooldown remains.
- See fragments in the shared Material satchel and Worldroot panel. Combine 10 into one full Talent Orb, or combine all complete groups, while outside combat. Leftover fragments are preserved; no currency, profession or workbench required. Both materials can be banked and withdrawn by any class; banked stacks must first be withdrawn to combine.
- No changes to enemy difficulty scaling, existing tree layouts or reward appearances, ordinary equipment and cosmetic drop rates, or secret room spawn rates.
- Primary save key deephearth-v157 imports v156, v155 or older original saves on the same site origin. The previous cached release remains isolated. Export JSON first. This update-only ZIP is incremental over v1.56; for an earlier version or a new installation use the full ZIP. Extract the files into the existing GitHub game directory, then open play-v157.html if the old page is cached. The pause menu displays Version 1.57.

## v1.58 — Adaptive Depths
- Every freshly generated frontier floor from floor 3 onward compares the dwarf's permanent combat effectiveness with a class-specific common-gear benchmark at that depth. Only power above a 10% buffer increases difficulty: 40% of surplus power becomes enemy health and 20% becomes damage, capped at +120% health and +60% damage. Extra damage is also capped by the hero's effective durability; old floors and revisits do not gain this pressure. Armor, enemy resistance, movement and ordinary attack timings are unchanged.
- Snapshots are fixed until a new floor. Existing saved floors keep their original difficulty. Worldroot nodes no longer apply a separate live health/damage surcharge. Their stats and proc effects are counted in the new rating; trial-passive extra enemy counts are preserved. Stats and Worldroot panels show the current floor and estimated next-floor pressure.
- From floor 4, adapted floors can have one trait per eligible regular foe, at most 12 per floor and 1–2 per room. Vampiric heals for a fraction of successful direct hits; Regenerating has a limited health recovery budget after an interruption in damage; Vengeful briefly gains damage when a nearby ally dies; Shielded absorbs an 8%-health ward before health damage; Relentless recovers from stuns 30% faster; Volatile leaves a delayed, avoidable death burst; Summoner calls a single weaker echo (max two live echoes per floor, no rewards/pickpocket progress, vanishes on owner's death); Frenzied recovers attack cooldowns 12% faster when below 35% health without shortening windup warnings. Minibosses, floor bosses, rarest enemies, special encounters and puzzle-pressure reinforcements never acquire a trait.
- Capped adaptive loot bonuses: up to +20% relative Epic+ gear rarity weights, +25% relative named/set/unique equipment chance, +15% enemy coin, +20% enemy crafting material odds. The bonuses don't affect cosmetic, talent orb/fragment, hidden-room, or Chaos Orb drop odds. No addition to normal gear drop frequency. Chaos modifiers apply after the adaptive snapshot and are stripped on the normal three-defeat safeguard without removing the snapshot.
- Export JSON first. The new primary save key is deephearth-v158, with import fallback from v157, v156, v155 and original saves. The recovery DB is release-isolated. The update-only ZIP is incremental from v1.57; earlier releases/new installations should use the full ZIP. Overwrite files in the existing GitHub Pages folder; open index.html or play-v158.html on the same site origin. Menu: Version 1.58. Existing saves do not need a reset.

## v1.59 — Oathbound Whisps

- 50 new global Oaths (65 total), five difficulty/reward tiers, accepted and reported to Astrid Runevoice. New Oaths track accepted objectives from frontier dungeons (no recycled revisits); successful fishing and crafting count anywhere. Report completed Oaths once. Harder tiers award more currency, XP, renown and materials; the ten Saga-worthy Oaths also award one level-matched Epic equipment piece. A full pack prevents claiming the Epic until space is freed.
- 12 additional finite commissions for each of Loki, Baldur, Tyr, Odin and Eldr (60 total). Four parallel three-stage chains per guild, available from the recruiter after joining; progress occurs after accepting. Original signature quests, palace, arena, guild powers and cosmetic rewards remain unchanged. Named commission treasures are recovered from opened caches (20%) and chests (32%) while an eligible assignment is active.
- 30 original Whisps, each with exactly 0.025% chance per broken dungeon barrel, mutually exclusive in a single independent roll (0.75% for any). Pots, chests, enemies, Chaos rewards and magic find do not add Whisp drops. Walk over a drop to bond it; the collection is shared across dwarves, with one active Whisp per dwarf alongside their existing pet. Duplicate Whisps convert to 3 crafting scrap. Menu > Whisps; choose or dismiss at the Hearth. Individual fixed powers/cooldowns are listed in the collection. Combat/discovery support applies on frontier dungeon floors; fishing support works anywhere. Cooldown persists across switching and reloads. Scouting and stealth do not trigger Whisp actions, and hidden-passage clues don't expand map discovery.
- Export your JSON before updating. The primary save key is deephearth-v159, with migration fallback from v158/v157/v156/v155/original saves; prior saves remain untouched. Update-only ZIP is incremental from v1.58. Extract and upload its contents to the same GitHub Pages directory, replacing index.html; use play-v159.html at the same origin if the old entry is cached. Older versioned entry points and their canonical dependencies remain unchanged. The menu reports Version 1.59.

## v1.60 — Renewal

- Complete Talent Orb drops: ordinary real enemies 0.25% (including ordinary lake enemies), Worldroot minibosses 8% (was 5%), floor guardians 15% (was 10%). All other sources and Shattered Talent Orb fragment rates remain unchanged. Complete orb and fragment rolls are independent. Summons, protective stones and scripted living-room foes cannot award complete orbs. Lake loot goes directly into shared materials as before. No change to gear, cosmetic or Whisp drop rates.
- Resting now adds 4% of maximum health, energy and mana per second, smoothly applied independent of frame rate. Existing ordinary regeneration is additional, and the food buff still multiplies the rest bonus by 1.6 (6.4%/s). Existing rest/scouting interruption and resource caps are preserved.
- The new save key is deephearth-v160 (fallback v159/v158/v157/v156/v155/original). Export JSON first, then upload the update-only ZIP contents over v1.59 in the same GitHub Pages directory. Use play-v160.html on the same origin if the index is cached. Previous version entry points remain untouched.

## v1.61 — Shadowstep
- Stealth stays beside Interact. Pocket appears on its left only when hidden. No pulsing glow or repeated label writes.
- Pickpocket success or failure does not reveal the Rogue; actual enemy sight, attacks and dash still do. 15-second duration and energy costs unchanged. Six-second recovery starts on exit, including expiry and scene transitions.
- New save key deephearth-v161 migrates v160 and older supported saves. Export JSON before uploading. Use play-v161.html if cached.
