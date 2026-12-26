# Developer log — The Last Lamplighter

A working journal of what was changed and why. Entries are newest first.
For the player-facing list see `CHANGELOG.md`.

Build / test commands used throughout:

```powershell
bun run check            # typecheck + 77 unit tests + build (writes index.html and dist/)
bun dev/checks-all.ts    # 29 in-page browser suites (gameplay, weapons, bosses, menu, views…)
bun dev/checks-site.ts   # whole-site checks: phone, offline, saves, devlogs (58)
bun dev/serve.ts         # local site at http://localhost:8742
firebase deploy --only firestore:rules,firestore:indexes
vercel deploy --cwd dist --prod --yes
```

## 2026-12-27 — The final boss and ten places laid out again

- **The Unlit King** (`unlit`, `final: true` in `enemies.ts`) is `P.bosses[2]` of `throne`. `16f-king.js` holds the fight, `04e-king.js` his
  42 pictures (one unit is one pixel, `KINGP`), `18f-king.js` the marks and effects. `G.king` exists only while he is there; the ring
  (`G.arena`), events, troubles, traps and small creatures all ask for it. Numbers: `KING` (times, what a broken shield costs),
  `WARDS` (what has to be broken), `HARD.finalHp` (×20). What he does is a share of your health (`kingBite`) and grows after 150 s.
- What feeds the shield is a creature with `prop` set, so every tool can aim at it. While `e.ward > 0` nothing aims at him.
- **The ground** (`07b-terrain.js`): `depthOf`/`wet` say how deep the water is, `trail` where a footpath runs, `painting()` paints one
  square in strips, and `paintNext` does one strip per frame ahead of you, so no frame has to paint a whole square.
- **The layout** (`08b-country.js`): one entry per place in `COUNTRY` (soils, water, traps, lamps, four neighbourhoods). `quarterAt` says
  which one a square belongs to. `G.id` changes the buildings, never the rivers.
- **Traps** (`08c-traps.js`, drawn by `09b-trapview.js`), **landmarks** (`06c-landmarks.js`).
- `dev/checks-king.js` has `checkKing()` and `checkLand()`; both are in `checks-all.ts`. The bot walks round traps, leaves marks, breaks
  what feeds the shield and circles the King.
- **Measured with the bot.** The first traps were far too hard: on the three hardest places it lasted 84 s with them and 261 s
  without. Now they cost 35% at the start of a night and all from the fourth minute on, and there are fewer of them there. It lasts
  180 s now; before this change it was 140 s. Over 30 whole nights on all ten
  places it lasts about as long as before (301 s in the middle against 323 s, as many hits a minute) and, as before, wins none. Of 24
  last fights with tools from whole nights it won 16, in 90 to 212 s; half of the lost ones arrived at level 30, the others came within 9% of it.
- **Found on the way:** the game that plays itself on the front page lost its hero when a second night began, because `eye.at` still
  remembered a wall from the first (`show.js`). `checks-site.ts` tests it now.
- Still failing since `da17082`, and left alone: two checks in `fixes` expect level 60 to cost 17,500 to 20,500; it costs 34,745.

## 2026-12-27 — The main menu and the way into a night

- `21c-menu.js`: `titleUI()` writes the menu, `menuFit()` counts how many tiles fit beside each other with the letters the player
  chose and sets `bare` (no pictures), `stack` (Continue above New game) and `few` (very narrow). `menuFor` tells the picture that
  the menu has changed its shape, and `buildScene()` then measures it: the moon and the figure stand beside or above the buttons.
- `18c-moon.js`: `thingAt()` paints things at their final size instead of stretching a small picture. `dots()` makes everything that
  fades (mist, lamplight, the red sky) from whole pixels in a fixed pattern. The dark is a mask: `nightMask()` for the lamp, or plain
  night, with `handLight()` laid over it wherever the lantern in the hand is.
- `depart(then)` plays the way into a night and calls `then` once. Times are `RUN_FOR`, `DARK_AT`, `ROAR_AT` and `GONE_AT`. Outside the
  title, and on the front page, it calls `then` at once. `begin()` and `home()` call it off. Checks and the trailer use `begin()`.
- New hero pose `dare` in `heroArt.ts`, drawn facing right and mirrored, because the enemy stands on the left.
- New sounds `lampout` and `roar`. New checks: `dev/checks-menu.js`, at three window sizes. Drawing takes no longer than before.

## 2026-12-27 — Creature poses and gaits, slower levels

- `04c-cast.js` (creatures) and `04d-bosses.js` (bosses) draw every kind in the poses of `POSES`: 0 to 7 walk, `STAND` 8 to 11,
  `WIND` 12 and 13, `BLOWS` 14 to 16, `HURT` 17. A drawing reads `pose(f)`: `w` step, `b` breath, `wind`, `act`, `hurt`. `ROOM` is half
  the size of the picture; `checkFoes` fails when something is cut off. The older drawings are gone from `04-sprites.js` and `04a`.
- `16-creatures.js`: `GAIT` says how each kind gets about (`len` of a step, `hop`, `beat`). `gait()` moves the step on and returns
  a factor for the speed that is 1 on average. `brace(e, t, then)` takes aim, draws back and then acts, `swing(e, t)` strikes, `frameOf()`
  picks the drawing. `STAMPS` lists those that lift an arm only over a ring.
- `THROWS` (what, how fast, how large) and `THROWN` (the drawing) are the shots of the shooters.
- `need(l)` in `10-run.js`: the old price plus `.12 * (l - 8)²`. 48 bot nights: level 56 at 10:00 in the middle, 60 or more in one
  of five, 36 won (before: 67, 30 won), one dead before 3:00. `HARD.veryDmg` 1.2 to 1.05: the last boss took 104 in one touch.
  First two minutes by hero: 324 to 443 kills. Measure again after touching any of these.
- `bun dev/parade.ts` takes the two devlog pictures, `bun dev/shoot.ts` the ones of the places.
- A creature must never renew its own `flee` while it is fleeing: rats, ash rats and goblins stayed away for good that way, and the
  nights looked easier than they were. `checkFoes` tests that everybody comes back after a hit.
- `e.way` (finding a way round) now also starts when a creature walks into a wall sideways, not only when the wall is between you.
- `/devlogs` no longer loads the front page's script, which stopped with an error there.
- The project folder is synchronised by OneDrive, which can lock a file for a moment: a script that writes should try again.

## 2026-12-26 — Balance, second flames, effects and sounds

- Measured with `bun dev/balance.ts` (damage a second in a crowd and alone) and with 48 seeded bot nights. Old: 33 won, eight
  dead before 3:00. New: 30 won, none dead before 3:00. First two minutes, by hero: 317 to 455 kills (old 212 to 422). Measure again after touching `weapons.ts` or `fusions.ts`.
- `cd` is whole seconds. For tools that act many times in one round (`round` in the data) it is the length of the round.
- `G.cdr` is gone. `G.rush` adds up everything that makes a tool faster; `hurried()` caps it and `broad()` tapers size.
  Bodies (stones, saws, crescents) grow with `bulk()`, the root of the area. `few()` limits how many large ones are out.
- Combinations and tricks use `s.blow`, never `s.dmg`: `BLOW` in `10-run.js` is the same for every tool of a level, times what
  makes that tool stronger. Echoes of a tool's own hit (`twice`, `wave`, `focal`) still use `s.dmg`.
- `lasts()` in `19-interface.js` is the length of a round for the player. `w.cd` keeps what was left of the last tick.
- `TWINS` and `TWIN_MOST` in `mods.ts` say who gets one more. `settle()` turns a count that has no use into 15% damage.
- `18e-effects.js` holds the effects. `plate()` keeps pictures worked out pixel by pixel, by size, colour and stage, and starts
  afresh at `PLATES.full`. Use `rod()` for a line and `shock()` for a ring, never `X.stroke()`. `LOW` lists the shots that are
  sorted among the cast. `made1()` draws a shot at its own size with a line one pixel wide.
- `hurt()` makes the hit effect and its sound (`hit` + element) and adds quick numbers together in `e.num`.
- Sounds were measured with `dev/sounds.ts` (loudness, length, clipping), not listened to.

## 2026-12-26 — Specks, Bram from the side, turning

- `SPECK` in `16e-wasp.js`: dots of 7 by 7 set row by row (`DISC`), because a drawn curve turns into a square at that size.
- `Look.side` in `heroArt.ts` is for a wide body seen from the side; `carry` puts the weapon over the shoulder, drawn after
  the coat and before the head. `lampAt` uses the same `reach`, so the light stays on the lantern.
- `turning()` and `faceNow()` in `04b-figures.js`: 0.09 s of the front view between east and west. Draw a hero with
  `faceNow()`; `G.dir` is still the way they aim.

## 2026-12-26 — The label that stayed, and a hunt for errors

- `#shout` was hidden only by the end of its animation. With "Less movement" (`body.still`) or `prefers-reduced-motion`
  there is no animation, so it stayed. `shout()` now has a timer like `toast` and `intro`, and `noWords()` clears all four when a night starts or ends.
- `calm` stops shake, sliding pictures, sparks and slow motion. Never use it for the steps, hops and breaths of a character.
- `bun dev/hunt.ts [seconds]` plays pieces of nights in every place, on five screen sizes, two on a device and one with the setting for less movement,
  with sound on, every page in both languages, and looks for errors, broken numbers, broken words and labels that stay.

## 2026-12-26 — Six enemies, smoother enemy movement, mott and attack facing

- `src/game/enemies/enemies.ts`: added `skarcher` (Skeleton archer, ranged), `mage` (Bog mage, ranged),
  `wyvern` (flying lunge), `zombie` (slow melee), `goblin` (fast pack), `troll` (heavy tank) to `FoeId`/`FOES`.
- `src/engine/render/04a-beasts.js`: sprites for the six; `TINT` in `combat/15-combat.js`, `WORTH` in
  `run/12-points.js`, `TALES` in `run/11-story.js`, and `WAVEADD` placement in `world/08-places.js` wired up.
- `src/engine/combat/16-creatures.js`: `heed()` gives unscripted enemies a lateral weave so groups no longer
  stack in a line; added MIND movement for the recent enemy set and the six new ones (strafe/retreat archers
  and mages, swooping wyvern, lurching zombie, zigzag goblins, stomping troll/thornling, pack flankers, etc.).
- `src/engine/world/16d-motts.js`: mott follow target now uses player movement direction (`G.mx/G.my`) with
  eased velocity/acceleration, speed-scaled hop/cycle, smoother facing, lean/sway, and preserved help timing.
- `src/engine/render/04b-figures.js`: attack/cast sets facing and lunge angle toward the target (or nearest
  close enemy); movement no longer overrides facing during an attack; idle faces a nearby enemy within 220px.

## 2026-12-26 — Closed maps, the fairy, smoother movement

- `atlas()` builds the mission list once, as `todo(heading)`, for open and closed places. `gateNow()` feeds the night list.
- `guide(kind, …)` in `16e-wasp.js` moves both guides; `GUIDES` holds their words and distance, `fairyFind` what she knows.
- `ANIMS` in `heroArt.ts` has more frames at the same length of movement; key poses are joined by `between`. Never write
  a frame count elsewhere: use `ANIMS[…].frames`. `lean(dt)` in `04b-figures.js` holds the two springs (`G.lean`, `G.puff`).
- `walked()` eases `G.vx/vy`, so a check that measures speed has to walk for a moment first. `turn()` does it for creatures.
- `sprite()` draws each pose when first wanted. `dev/checks-fluid.js` guards all of this.

## 2026-12-26 — The to-do list

- `taskList()`, `taskHow(map, task)`, `HOWTO` and `TASKGIFT` in `src/engine/world/16c-wonders.js` feed the night screen
  (`hudGoal`, `#todo`), the pause screen and the maps. A new `count` needs a line in `HOWTO`, or is `kill:<creature>`.
- The minute in a creature's hint comes from the place's `waves`, so it follows them when they change.

## 2026-12-26 — The guiding wasp

- `src/engine/world/16e-wasp.js`: `waspFind(count)` finds the closest target for a task's `count` within
  `WASP.near` (900), `waspStep` runs at the end of `wonderStep`, `waspDraw` in `wonderSky`. State is in `G.wasp`.
- A new kind of task `count` needs a line in `waspFind`: `checks-wonders.js` goes through every task of
  every place and fails without one.
- `save.n.wasp` remembers that the wasp has been introduced. No wasp in a hidden room or a ring of fire.

## 2026-12-26 — Start-up crash, frozen places, lost positions

- `goblin()` (`render/04a-beasts.js`) used an undefined `h`. Sprites are drawn while the script loads,
  so everything after it never ran.
- `AIR`, `WONAT`, `LITUP` and the particle counts had no `cinder`, `glass` or `throne`. `ambience()` runs in
  every frame once audio runs, so it threw before the picture was drawn. The in-page checks are silent
  and missed it: `checks-places.js` now walks, wins and ends a night in every place with sound running.
- `minCSS` removed the spaces round `+`, and `calc(20px+var(--sr))` is not valid CSS. It also joined
  `a :is(b)`. There is now one `minCSS`, in `src/web/site.ts`, with a test.
- `checks-endless.js` forces a boss move with `nextMove`, because moves now come from a shuffled bag.
- Run `bun run check` **and** `bun dev/checks-all.ts` before every deploy: either would have stopped this one.

## 2026-12-26 — Sounds for the newer creatures

- Cause: `kill()` (`src/engine/combat/15-combat.js`) plays `sfx(e.kind)`, and `SFX` had no entry for the
  15 creatures of 4b91faa: `SFX[k] is not a function`, so the rest of that step was skipped: the
  spark, an elite's chest, and the picture of that frame.
- `src/engine/audio/05-sound.js`: an entry for each of them, and `SFX[k]?.(…)`, so a missing sound is
  only silent.
- It hit muted players too: the sound is set up on the first button press, muted or not. The checks
  never set it up, so they never noticed. New: `tests/sounds.test.ts` (every creature and
  every sound asked for by name has an entry) and, in `dev/checks-foes.js`, every creature falls
  with the sound set up and leaves a spark.
- Only measured (length, level against the older creatures), not listened to.

## 2026-12-26 — Lighter drawing, phones and tablets

- `src/engine/render/18-picture.js`: `viewAt`/`outside` skip what lies outside the picture, `mirrored`
  keeps mirrored copies, `OVALS`/`ovalOf` keep circles that were used 12 times (limit `full`).
- `src/engine/run/10-run.js`: `INSET` (how far a notch reaches in) and `hudSize`, the largest text size
  that fits a night on this screen (`--hud`; dialogs keep `--ui`).
- `src/styles.css`: small-screen rules are together at the end; `--st --sr --sb --sl` are the safe
  edges.
- `dev/checks-phones.js`: every screen on five sizes, with a notch, a thumb on either side and
  letters of 80 and 150%. Run it with `bun dev/checks-all.ts phone`.
- `dev/checks-all.ts` picks a free port, so two runs at once no longer block each other.
- Not checked: a real phone.

## 2026-12-26 — Demo mode hidden from production UI

- Removed the `/play?demo` hero button from `src/web/front.html` and the demo shortcut from
  `manifest.webmanifest`. The demo engine path (`?demo`, separate save slot) is untouched and
  still used by `checks-site`; it is simply no longer linked anywhere players can see.

## 2026-12-26 — Landing page polish and optimization

- `site.css`: `.js section` starts dimmed/shifted and transitions in when the lamps
  observer adds `.lit`; sections use `content-visibility:auto` with 460px intrinsic size so
  off-screen sections cost no render; `.para` pages get `will-change` on the header columns.
  Reduced-motion block forces sections fully visible.
- `site.js`: `watch()` guarded against double-start; auto-start deferred to an
  IntersectionObserver (600px root margin) with a 3s fallback instead of on-load, so the
  ~620KB game downloads only when the window is near. Pointer parallax on the header via
  rAF-throttled transform (fine pointers, no reduced motion), reset on leave.

## 2026-12-26 — Front page opening animation

- `src/web/site.css`: `riseIn`/`winIn` entrance keyframes (staggered via nth-child delays on
  `.say`, `#now`, `.pickrow`), `lampPulse` breathing glow on the header logo, `#window iframe`
  blur-dissolve reveal, `.place:hover img` zoom with overflow clipping; reduced-motion block
  now also disables animations. `header` is `position:relative` with `#embers` layered behind.
- `src/web/front.html`: `#embers` canvas as the header's first child.
- `src/web/site.js`: ember drift loop (≤54 motes, sine sway, twinkle), sized to the header,
  paused offscreen/hidden, skipped for reduced-motion or save-data connections.

## 2026-12-26 — Per-minute health step (`foe()` in `16-creatures.js`)

- `HARD.minHp = 1.07`; `foe()` computes `minF = HARD.minHp ** floor(G.t/60)` before the
  endless night and multiplies it into hp for every creature (regulars, elites, minibosses,
  bosses — the `o.hp` override path included). In endless, `minF` is 1 so the tier system
  remains the only multiplier. Damage scaling was already continuous (quadratic late term).

## 2026-12-26 — Fluid pipe breath and icicle flight

- `pipe()` in `15c-arms.js`: breath ticks at a fixed 0.28 s while `br > 0` (6/8 ticks by level),
  so the additive flame jet stays continuous between ticks instead of flashing; the rest
  interval still scales with the weapon cooldown (`s.cd*2`). Breath fx life raised to 0.45 s
  so successive ticks overlap. Old Smoky's ground fire now triggers mid-breath (`br===4`, once
  per breath) — the previous `br%5` condition could never fire under the 3-tick cycle.
  Pipe damage in `weapons.ts` divided by four (base 109 → 27) to hold cycle DPS.
- Icicle: dedicated frost trail in the shot loop (`17-tick.js`) spawning swaying frost motes;
  `SHOT.icicle` in `18d-arms.js` draws a long tapered streak behind the spear; evolved hits
  add a frost burst via the existing `on` callback.

## 2026-12-26 — Balance scan (all 50 weapons)

- Method: theoretical DPS sim (base/ups/evo with the 10% plain-level shave and 0.05 s floor,
  crit-weighted) cross-checked against the `arms()` crowd-flow thresholds in `checks-arms`.
- Head (evo DPS): Sparklock ~2000, Bog Ivy ~1770, Minute Hand ~1230, Hail ~590,
  Dynamo ~570, Great Kettle ~670 — trimmed damage ×0.65–0.8 (cooldowns untouched).
- Tail: Snow Globe ~40, Spare Lamp Post ~48, Adder ~56, Oil Flask ~68, Saw ~70, Broth ~78
  — lifted damage ×1.3–1.6. Zone/tower fusions (Lighthouse, Basilisk, Gale, Open Grave)
  measure >800 DPS in the crowd harness despite low naive numbers, so they were left alone.
- Applied as one-off per-id damage multipliers across base/ups/evo in `weapons.ts` /
  `fusions.ts`; conversion script deleted afterwards.

## 2026-12-26 — Cooldown tiers (2s / 5s / 10s)

- Every weapon's base `cd` moved onto tiers (≤2.4s → 2, ≤3.2s → 5, else 10) with `dmg`
  rescaled by tier/old-cd (0.5 granularity) across base, ups and evo adds, in
  `weapons.ts` and `fusions.ts`, so DPS bands are preserved while cadence becomes whole
  seconds. One-off conversion script was run and deleted.
- Pipe breath adjusted for the 2 s tick: 2–3 breaths per cycle, rest ×2 instead of ×14.
- Display: pause screen rounds cooldown to whole seconds (`Every Xs`), Weapons sheet shows
  base → level-6-evolved in whole seconds; level-up cards unchanged (percent faster).
- Verified by `checks-arms` DPS thresholds and the endless suite's cooldown monotonicity.
- Refinement to finer tiers (4/5/6/7/8/9/10/15/20/30s by weapon power, heavier hitters
  waiting longer) followed in the same session: damage rescaled again by tier ratio.
  Continuous-sweep weapons keep a 2 s cadence (Minute Hand beam would flicker at 4 s;
  Dragon pipe breath and Bog ivy tendrils likewise tick internally).
- Aura exception: weapons whose effect persists between firings (Glow, Galaxy, Hive,
  Kettle, Threshing, Globe, Broth, Spore, Garden, Lighthouse, Post) were moved to 1–5 s
  cadences (damage rescaled by the same ratio) so their areas stay continuously present
  instead of pulsing with long gaps.

## 2026-12-26 — Fifteen new creatures and the cooldown pass

- `FOES` gained 10 small creatures and 5 ranged ones (`cinderimp` … `gloomspitter`), each with
  an `ART` entry in `04a-beasts.js` (variants of existing art through `dyed()` or param colors),
  plus `TINT`, `WORTH` and `TALES` rows.
- `WAVEADD` in `08-places.js` injects them into each place's waves from the middle of the night
  onward; early waves are unchanged.
- `wstat()` (`10-run.js`): every level without an explicit `cd` entry now multiplies cooldown by
  0.9 (10% faster per level; evolution likewise, on top of existing cd ups, `plus` −3%, charms and
  the 55% mod cap). The 0.05 s floor still applies, so nothing reaches zero. Fusions (no ups) only
  get the evolution shave. The Lighting Pole sits on the 2 s tier (its sweep is a melee cadence).
- Cooldown text: level-up cards append "5% faster" for plain levels (`upText`), the Weapons
  sheet shows `base → level 6 evolved` seconds, and the pause screen lists each tool's current
  `Every Xs`.
- Slowest base cooldowns trimmed: Spare lamp post 3.8 → 3.4 s, Basilisk 4.2 → 3.8 s,
  Lighthouse 4.2 → 3.8 s.

## 2026-12-26 — Atlas redrawn (`chartArt` in `21-book.js`)

- River along the south shore + stream from the ice, with wave dashes; plank bridges at the
  shore crossing and on the marsh spur; main route thickened (7/4.5 two-pass strokes so it
  reads at a glance); sandy clearing pads under every place node; extra pine/oak clusters;
  tent by the marsh hut; deer silhouette on the northern hills and a bear in the wood.
  Coordinates reuse the existing node/icon layout, so `atlas()` click handling is untouched.
  Minimap (`09-landview.js` `chart()`) and ground generation intentionally unchanged.

## 2026-12-26 — Boss roster and boss attack pass

### 5 new bosses
- `src/game/types/index.ts`: `BossId` union extended with `chorister`, `cinder`, `drowned`,
  `harrower`, `gloam`.
- `src/game/enemies/enemies.ts`:
  - `FOES` entries (cls `boss`, `boss: 1`, weak/safe elements, notes).
  - `Move` union extended with `dust`, `croak`, `nova`, `chorus`, `blaze`, `tide`, `muster`, `bog`.
  - `MOVES` three-phase rotations for the five new bosses, and queen/king updated to lead
    with their signature moves (`dust` for Mother Moth, `croak` for the Toad King).
  - `RAGE` lines for the new bosses.
- `src/engine/combat/16-creatures.js`:
  - `BOSS_KINDS` computed from `FOES` (all `cls:'boss'`) and used by the endless director's
    boss pick instead of a hard-coded list of five.
  - `kin` entries for each new boss (needed by `brood` on phase change).
  - `MARKS` palettes for all bosses.
  - `MOVE` implementations: `dust` (slow big shots in 2–3 pulses), `croak` (shove + ring),
    `nova` (delayed concentric volleys), `chorus` (spawns singers in a ring), `blaze` (marks
    that leave fire zones via `fire()`), `tide` (lanes closing on the player), `muster` (bat
    flock in a cone), `bog` (mires + ring of shots).
  - All moves respect `after()` timers and `e.dead` checks like the existing ones.
- `src/engine/world/08-places.js` boss slots: Tallowmere `chorister` (6:00), drowned wood
  `harrower` (3:00), frozen mere `cinder` (3:00), cemetery `gloam` (6:00), far shore
  `drowned` (6:00). Ten-minute bosses (last slot of each map) untouched — win condition
  reads `P.bosses[2][1]`.
- `src/engine/render/04a-beasts.js`: `ART` functions and `BIG` scale for the five bosses.
- `src/engine/combat/15-combat.js` `TINT`, `src/engine/run/12-points.js` `WORTH`,
  `src/engine/world/16b-rites.js` `EPITHET`, `src/engine/run/11-story.js` `TALES`/`LINES`/`FALLS`
  all gained the new keys.
- Tests: `tests/bosses.test.ts` asserts 10 bosses, 3 phases each, 2 rage lines each,
  signature move presence, map placement (reads `08-places.js`), ten-minute boss still
  valid. `dev/checks-foes.js` now iterates `Object.keys(MOVES)` instead of 5 names.

### Boss move implementation notes
- `croak` uses `G.kick` (same mechanism as phase-change knockback) — decays in the tick.
- `blaze`'s `mark(...).then` callback calls `fire(x, y, 46*G.area, e.dmg*.12, 2.2, 'cinder')`.
- Face checks in `checks-endless` run every move in every phase for every boss: all new
  moves produce visible fx/bad/foes/mires within 3 s and respect `e.dead`.

## 2026-12-26 — Docs
- `CHANGELOG.md` (system history) and `DEVLOG.md` (this file) added.
- (Earlier entries in this session, dated 2026-12-25 in the previous turns, are summarized
  in `CHANGELOG.md`.)

## 2026-12-25 — Session recap (key technical decisions)

- **Rename / SEO**: Vercel project `the-last-lamplighter` → `thelastlamplighter`; removed old
  domain via API, added new one; `src/web/site.ts` HOME updated; JSON-LD `VideoGame` and
  `WebSite`, sitemap, robots; titles placeholder in `src/page.html`, `src/web/front.html`.
- **View**: `WIDER` in `src/engine/run/10-run.js` 0.28 → 0.40; `view` slider (10–100) in
  `src/services/settings.ts`; `resize()` multiplies `PX` by `save.set.view/100`; view checks
  updated to bound `WIDE` at 2.1.
- **Grim balance**: `DIFFICULTY.grim` hp 1.3 → 1.6, dmg 1.3 → 1.5 in settings.ts.
- **Weapon cooldown pass**: `wstat()` clamps `s.cd` at 0.05; mod cap 55%; Quick/Eager steps
  .06; Bellows 8%/level; Tock cdr .86; `weapons.ts` / `fusions.ts` numbers rebalanced.
- **Very Boss & endless**: `G.arena` type `'very'` around the third boss; victory modal in
  `20-chest.js`; `endless*` fields persisted in `KEPT` (`21c-menu.js`) and `runNow()`.
  Endless scaling constants in `HARD` (`endHp: 1.2`, `endDmg: 1.1`, `endBoss: 1.22`,
  `veryHp: 1.15`, `veryDmg: 1.2`, `verySpd: 1.1`).
- **Map unlocks**: `src/game/maps/maps.ts` open goals: each place requires `best.<prev>`
  600 s; vault requires `best.yard` 900 s.
- **Accounts**: `src/services/cloud.ts` (requires Firebase compat SDK 10.12.2 loaded on demand;
  `window.claude` fallback in `21-book.js` `dial()`); `/signin.html` built by `build.ts`
  with `FIREBASE_CONFIG` injected; postMessage/storage events tell the game tab to merge.
  `firestore.rules`: owner-only `users/{uid}` write (exact keys, `at <= request.time`),
  score validation. `firestore.indexes.json` → `pts` descending field override.
- **Security**: headers in `src/web/vercel.json`; SW `keep()` caps; `THROTTLE` local backoff
  in cloud.ts; upload dedupe by last-sent JSON.
- **Crash fixes**: `pixel.ts` clamps `canvas()` and `pix()` sizes ≥1; `resize()` clamps
  canvas; `renderTitle` bails under 2×2.
- **Particles / pipe**: `18-picture.js` streak renderer for `G.bits`; `17-tick.js` time-based
  drag; `FX.breath` in `18d-arms.js` rewritten additive layered flame; embers pushed in
  `15c-arms.js` `pipe()`.
- **Git / deploy**: repo at <https://github.com/RaintechSolutionOfficial/thelastlamplighter>
  (`main`); `dist/` and `node_modules/` ignored; Firebase CLI 16.0.1 installed and logged in;
  project `thelastlamplighter-butter` (Firestore nam5, rules + index deployed).
