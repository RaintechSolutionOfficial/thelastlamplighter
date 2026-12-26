# Changelog — The Last Lamplighter

History of the changes made to the system, newest first. Entries are grouped by date and
release. See `DEVLOG.md` for the developer-facing notes (files touched, commands, decisions).

## 2026-12-27

### New: the final boss, the Unlit King
- He waits at ten minutes in the last place, the Sunken Throne, and nowhere else. No ring of fire and no small creatures: they go
  out when he comes, and no events, troubles or traps get in the way.
- His health is ×20 on the scale that gives the first bosses ×2 and the last bosses of the other places ×5.
- Ten attacks of his own, each with its own poses and its own mark on the ground: a sweep of the mace, a blow that splits the floor,
  thorns, pillars of fire, embers from the sky, eyes that stay behind and look at you, a dive, a storm of feathers, a burning gaze,
  and the dark, in which only three lights are safe.
- Every so often nothing can hurt him for up to sixteen seconds. What feeds the shield has to be broken: four soul lanterns, three
  chained hearts or three black mirrors, in turn. That alone costs him a seventh of his health, and he kneels and takes 70% more
  for five seconds. Too slow, and the dark comes.
- A medal, a page in the collections and an ending of his own.

### New: all ten places laid out again
- The ground is painted: soils that run into each other, rivers, lakes and coasts with banks, footpaths, bridges, and the road on top.
- Every place has four kinds of neighbourhood with a landmark in the middle: thirty-one new buildings and things, such as the mill,
  the clock tower, the wreck, the belfry, the globe, the forge and the drowned colossus. Many of them move, smoke or glow.
- Buildings are laid out differently every night. Rivers and lakes stay where they are, so a place can be learnt.
- Eight kinds of trap: spikes, snares, grave hands, saw blades, dart faces, jets, falling stone and whirlpools. All of them can be
  seen, they hurt creatures as well, they cost little early in the night, and never twice within two seconds.
- Drawing takes less time than before on most places: at the Throne 9 ms a frame instead of 30, in the town 34 instead of 49.

### New: the main menu
- One big button starts the night, or takes up the one you left, and shows who goes where. Below it six tiles with a picture:
  lamplighters, Motts, weapons, maps, collections and the leaderboard, with a bar for how much you have found.
- The name is lit like a lantern, the moon, mist and lamplight end in fine dots, and nothing in the picture is stretched.
- On the title your lamplighter faces the enemy, with the lantern held out and the weapon pointed at him. All twelve do.
- The arrow keys go to the button above, below or beside. On a phone everything has its place, large letters included.

### New: the way into a night
- When a night begins, or goes on, the lamplighter runs, the lamp goes out behind them, and the enemy roars. It takes under three
  seconds; any key or a touch ends it early. With "Less movement" nothing shakes, with "Less flashing" nothing flickers.

### New: every creature drawn again
- All fifty-two creatures and bosses have new drawings in eighteen poses: eight for walking or flying, four for standing and
  breathing, two for drawing back, three for striking and one for being hit. Elites and the creatures of the later places too.
- Skeleton archer, bog mage, wyvern, zombie, goblin and troll look and act like what they are: the archer draws a bow, the
  mage lifts a staff, the troll carries a club.
- What creatures shoot has a shape of its own: arrow, hex, star, slime, ice, ember or wisp. All of it has the same pink in it.
- The health bar of an elite sits above its head instead of across its face.

### Changed: how creatures move
- Feet keep pace with the ground. Toads and mudlings only travel while they are in the air, wings beat and lift the body, and
  heavy ones put their feet down with dust. All of it works with "Less movement" on as well.
- You can see an attack coming: creatures draw back before they lunge, and a troll lifts his club only over a ring on the ground.
- The goblin stabs and runs off again, the wyvern circles, climbs, dives and climbs away, the archer stands still to shoot,
  and the mage keeps away from you.

### Changed: slower levels
- The first eight levels cost what they did. After that the price climbs: a strong night reaches level 60 shortly before the
  ten minutes are up, an ordinary one is at about 55. It used to be 67, and up to 80 in good nights.
- In return, the last boss hits less hard: one touch no longer costs a hundred health.

### Changed: the maps
- "Set out" is in the bottom row, next to "Done", and stays in sight on a phone.

### New: devlogs
- Six new entries on the site, two of them with pictures of the whole cast and one with the enemy roaring.

### Fixed: the top bar of the site on a phone
- The links lay on top of each other. They now stand side by side and can be pushed along with a finger.

## 2026-12-26

### Changed: balanced weapons
- Every weapon was measured in the game and set again. At level six the strongest used to do sixteen times as much damage
  as the weakest; now it is less than three times. In the first two minutes all twelve heroes get on about equally well.
- Weapons act more often and hit less hard each time. The long waits of up to fifteen seconds are gone; the longest is six.
- Speed is added up from charm, hero, Mott, relic and modifications, and tapers off: at most two and a quarter times as fast.
- Size tapers off too, so that late in the night nothing covers the whole road.
- The pause screen and the weapon pages say how long a weapon really waits, to a tenth of a second.
- Combinations are equally strong whether their weapons hit often or hit hard. The best set of five used to do six times
  as much with its combinations as the worst; now it is three times.

### Changed: Twin flame is for certain weapons
- One more each time now goes only to weapons that throw or call small things: Ember, Oil flask, Storm jar,
  Crescent, Sparklock, Icicle, Festival rocket, Wishing stars, Rooks, Spare lamp post, and the joined Festival night,
  Hail battery and The eye of the storm.
- "Twinned" can be hammered in at most twice, and only into those. In a night saved earlier it becomes damage for the others.

### New: effects drawn in pixels
- Explosions flash, burn, tear open and turn to smoke. Fire, poison and frost on the ground have ragged edges and can be
  seen through. Beams, lightning and sparks are made of the same pixels as everything else.
- What a hit looks and sounds like tells its element: flame, spark, ice, splash, star, claw or cut.
- Embers, stones, saws, scythes, crescents, icicles and ice spikes have drawings of their own instead of enlarged menu pictures,
  and what slides along the road passes behind and in front of you.
- Many hits in one moment add up to one number.
- "Less flashing" leaves out the white moment of an explosion and keeps lightning still.

### New: sounds
- Thirty-two new weapon sounds, seven hits by element, and quieter crowds so that being hurt can still be heard.

### Changed: the wasp and the fairy are small lights, and Bram walks properly
- The wasp and the fairy are now small round lights that float, amber and pink, instead of large figures.
- Bram has a real side view: his face, his boots stepping, the oar over his shoulder and the lantern held out in front.
- Every hero turns through the front for a moment when they go from east to west, instead of flipping over.

### Fixed: words that stayed on the screen
- The name of an ultimate, such as "I told you so", stayed in the middle of the screen for the rest of the night
  when "Less movement" was on, in the game's settings or on the device. It now goes away after a second and a half.
- "Less movement" also made heroes, creatures and Motts move stiffly. They now lean, hop and breathe with it on
  as well. It still stops the shaking, the sliding pictures, most of the sparks and the slow motion.
- A standing hero no longer flicks from side to side between two creatures that are equally near.

### New: six enemies and livelier movement
- New enemies: **Skeleton archer**, **Bog mage**, **Wyvern**, **Zombie**, **Goblin**, and **Troll** — each with
  its own look, stats, points, bestiary note, and map spawns.
- Enemies move with more distinct 2D behavior (weaving, strafing, swoops, lunges, packs, stomps) instead of
  marching in straight lines.
- Motts follow your WASD movement direction more smoothly, with momentum and speed-matched hopping.
- When attacking (or standing near a threat), the hero faces the nearby enemy so swings land where the danger is.

### New: closed places show their missions
- The maps list the missions of places that are still closed, below what opens them and how far you are,
  with a button to the place you have to walk first.
- During a night, the to-do list shows how long you still have to last to open the next place.

### New: guides for what is hard to find
- The wasp now leads to shrines from anywhere, and to lamps, barrels and glass from much further away.
- A fairy leads to the hidden place once the tasks are done, a shrine has marked it, or you are close, and
  then to the summoning circle when you carry enough glass. Both are marked on the small map.

### Smoother movement
- Heroes ease into a walk and out of it, lean into a run and rock back when they stop. Walking and running
  have twice as many drawings, and standing still is a slow breath with a blink.
- Creatures turn in a curve, hop and squash with each step, and have five poses instead of three.
- Motts hop at a natural pace, which used to be far too fast, stretch as they leap and breathe while they wait.
- The hero no longer shivers by a pixel while the road goes by.

### New: the to-do list is always in sight
- All three tasks of the night show under your weapons: done ones are ticked, the current one shows its
  count and how to do it, and the next ones are listed. Phones held sideways and very narrow ones show
  the current task only.
- The maps and the pause screen list all three as well, with how to do each and what it leaves.
- The descriptions now say what really counts: "large ones" were elite creatures in most places but
  mini-bosses in the Glass Wastes, and creatures are called by the names they have in the collections.
- The small map marks what the wasp is leading you to.

### New: a lamp wasp shows the way to the task
- When something the current task asks for is close by (an unlit lamp, a shrine, a barrel, lamp glass
  or the right creature), a glowing wasp flies ahead of you towards it and circles over it once you
  are there. It leaves when the task is done. It is harmless, and nothing can hit it.

### Fixed: the game did not start, and three places froze
- The game stopped before its first screen, because of a mistake in the drawing of the goblin.
- The Cinder Fen, the Glass Wastes and the Sunken Throne froze as soon as sound was running. They
  now have their own air: wind and small sounds, ash, glass dust and bubbles, and an ending for
  a night won there, which used to read "undefined".
- On phones the ultimate button and other parts of the screen had slipped into the top left corner.
- The skeleton archer, bog mage, wyvern, zombie, goblin and troll make a sound when they fall.
- One wave in the Sunken Throne sent fewer shades than it was meant to.

### Fixed: newer creatures left nothing behind when they fell
- The 15 newer creatures had no sound for falling. That was an error, even with the sound muted:
  the creature left no spark, an elite one left no chest, and the picture stuttered. Each now
  falls with the voice of the older creature it is related to, and one sound of its own on top.

### Demo mode is a developer option
- "Try it with everything open" is no longer shown anywhere in production: the front-page
  button and the installed-app shortcut were removed. The demo itself is unchanged and still
  reachable by URL (`/play?demo`) for developers — it just isn't advertised to players.

### Landing page polish and optimization
- Sections now **reveal as you scroll** (fade + rise, tied to the existing lamp-lighting
  observer) and skip off-screen rendering with `content-visibility`. The header leans
  gently with the pointer (text and game window drift in opposite directions, fine
  pointers only). The self-playing game window no longer downloads the game on load:
  it starts when it approaches the viewport (600 px margin, 3 s fallback), saving
  bandwidth and CPU on mobile. Reduced-motion visitors get none of it.

### Front page opening animation
- The site now opens with staggered entrances (title block, game window, pickers), a breathing
  lantern glow on the logo, drifting embers behind the first screen (canvas, paused offscreen
  and for reduced-motion/save-data visitors), a blur-dissolve reveal for the self-playing game
  window, and gentle image zoom on place cards. All new animation respects
  `prefers-reduced-motion`.

### Enemies grow tougher every minute (health step)
- Before the victory, every creature's health now steps up **+7% per completed minute**
  (compounding, `HARD.minHp` in `16-creatures.js`), bosses included — on top of the smooth
  cubic time curve. Damage already grew continuously with time. After choosing to continue,
  the endless tier system (+20% health/minute) takes over as before, with no double-stacking.

### Fluid fire and ice motions (Old Smoky, Glacier's Tooth)
- Dragon Pipe breath now ticks fast while breathing (0.28 s) so the flame jet is continuous
  instead of flashing every 2 s; breath lengthened to 6–8 ticks, rest unchanged in shape.
  Old Smoky's ground fire now actually triggers (mid-breath, once per breath — the old
  trigger could never fire under the new cadence). Pipe damage rescaled ×¼ to keep cycle DPS.
- Glacier's Tooth (evolved Icicle) leaves a swaying frost wake, draws a long tapered
  ice streak behind the spear, and bursts frost sparks where it freezes a creature.

### Balance scan and adjustment
- A full weapon scan (theoretical DPS at level 1/6/evolved under the current cooldown rules)
  found a long tail and a heavy head. Trimmed the outliers by damage only — Sparklock,
  Bog Ivy, Minute Hand, Hail Battery, Great Kettle, Dynamo, Milky Way (−20…35%) — and lifted
  the weakest tools (Snow Globe +60%, Spare Lamp Post +45%, Adder +40%, Saw/Broth +35%,
  Oil Flask +30%). Cooldown tiers and cadences unchanged; zone/tower weapons that measured
  strong in crowds (Lighthouse, Basilisk, Gale, Open Grave) were left alone.

### Cooldown tiers: 4–30 seconds by weapon power
- Every weapon's base cooldown now sits on a clean tier — **4, 5, 6, 7, 8, 9, 10, 15, 20 or
  30 seconds** — instead of fractions like 0.78 s or 0.4 s. Heavier, harder-hitting weapons
  wait longer (the strongest fusions sit at 10 s, the slowest utility tools at 15–20 s);
  damage was rescaled by the same factor the cooldown grew by, so each weapon keeps the
  damage-per-second band the balance pass set — no weapon gains or loses power, fast
  tickers simply hit on a round beat instead of constantly.
- Continuous effects keep a 2 s cadence where a longer wait would break them (Minute Hand's
  sweeping beam, Dragon pipe's breath, Bog ivy's tendrils); pulsing weapons (Lantern Glow,
  Sparklock) sit on the 4 s floor tier.
- **Aura rule:** area/continuous effects tick per-second instead of on long tiers — Lantern
  Glow (1 s), Milky Way, Great Kettle (1 s), Hive, Threshing Floor, Snow Globe, Marsh Broth,
  Puffballs, Witch's Garden (2 s), Lighthouse and Spare Lamp Post (5 s, inside their
  durations) — damage rescaled by the same ratio, so power is unchanged.
- Cooldown text is shown in whole seconds: level-up cards, the Weapons sheet
  ("Every 4s → 2s at level 6 evolved"), and the pause screen's current "Every Xs".

### New creatures
- **15 new enemies**: ten small ones (Cinder Imp, Mire Frog, Rime Bat, Ashfang, Thornling,
  Duskbat, Reedling, Frostling, Spark Imp, Grave Imp) and five more ranged shooters
  (Bramble Toad, Frostspitter, Starspitter, Ashspitter, Gloomspitter), each with its own
  art tint, stats, weakness, codex tale and point value, joining each place's waves from
  the middle of the night onward.

### Atlas redrawn
- The world map (Maps screen) was redrawn in the spirit of a hand-drawn campsite map:
  a thick winding road looping through every place, a river along the south shore with
  a stream from the frozen mere, plank bridges where the road crosses the water, sandy
  clearings under each place, denser pine clusters, a tent camp by the marsh hut, and
  small wildlife accents (a deer on the northern hills, a bear in the wood). Locked-place
  markers and click targets are unchanged.

### Lighter drawing, and a layout for phones and tablets
- **Long nights run smoother**: nothing outside the picture is drawn, and circles that keep
  coming back are kept as small pictures. At minute 30 on a phone-sized screen the game draws
  about 65 pictures a second instead of 35.
- **During a night**: the boss is a strip along the edge, hints and announcements no longer lie on
  each other or on the hero, and nothing runs under a notch or the bar at the foot of a phone.
- **Phones on their side**: map, ultimate button and boss have their own places; upgrade cards
  stand side by side and a chest shows what you won beside it.
- **Menus**: tabs slide sideways in one row, lists and buttons fit from 280 pixels wide, and the
  largest text size no longer pushes the night's display off the screen.
- **Fixed**: with several prizes in a chest, the tips were drawn on top of them.
- Medal news waits until the name of an arriving boss has gone.

### New bosses and boss attack pass
- **5 new bosses** added to the game, each with its own art, stats, phases, intro, defeat
  text, codex entry and a signature attack:
  - **The Pale Chorister** (`chorister`) — *nova* (pulsing volleys), *chorus* (calls singers out of the water). Weak: steel.
  - **The Cinder Wyrm** (`cinder`) — *blaze* (burning ground beneath you). Weak: frost, feels little fire.
  - **The Drowned Knight** (`drowned`) — *tide* (waves of lanes closing in). Weak: storm, safe steel.
  - **The Harrower** (`harrower`) — *muster* (a flock of bats in a cone). Weak: fire.
  - **The Gloam** (`gloam`) — *bog* (slowing mires and a slow ring). Weak: light.
- Placed in the night: Chorister in Tallowmere at 6:00, Harrower in the drowned wood at 3:00,
  Cinder in the frozen mere at 3:00, Gloam in the cemetery at 6:00, Drowned Knight on the
  far shore at 6:00. The ten-minute Very Boss of every map is unchanged.
- **Existing bosses made more distinct**: Mother Moth gained *dust* (slow heavy rings of the
  wing); the Toad King gained *croak* (concussive shove and a delayed ring). Their move lists
  now lead with their own signature attacks (swarm, tongue, toll/graves/stones, orbit/cross,
  vortex/dark).
- Endless night picks from **all** bosses, old and new.

### Changelog and developer log
- Added `CHANGELOG.md` (this file) and `DEVLOG.md`.

## 2026-12-25

### View and framing
- The game view is **wider by default** (`WIDER` 0.28 → 0.40); aim ranges are unchanged, so
  difficulty is the same while more of the road is on screen.
- New **View (smaller is wider)** setting in Graphics, 10–100% (default 100 = the standard
  view). Applies instantly; 10% shows several times more of the road.
- Front page widened from 1240 px to 1440 px.

### Balance
- **Map unlocks now follow survival time**: survive 10:00 on each place to open the next;
  the final place (the drowned observatory) needs **15:00 in the forgotten cemetery**.
- **Grim difficulty is harder**: enemy health ×1.6 and damage ×1.5 (was ×1.3 / ×1.3);
  points stay +40%. Gentle and Normal unchanged.
- **Weapon cooldowns and balance pass**: every tool gained a cooldown level-up path, evolutions
  gained small cooldown bonuses, Quick/Eager modifications and Bellows charm (7% → 8%) and
  Tock (12% → 14%) were strengthened, the modification cooldown cap rose to 55% with a 0.05 s
  minimum interval, and the weakest tools (Saw, Grave, Adder, Post, Globe, Broth, Snuff, Flask,
  Puck) were buffed while the strongest fusions were trimmed slightly.

### Bosses, endless night, victory
- The 10:00 final boss is now the **Very Boss**: a warning comes at 9:45, it arrives inside a
  **ring of fire** that holds both of you in, and it hits harder and faster.
- Beating it opens a **Victory** dialog: *Keep going — endless night* or *End the night*.
- In the endless night **creatures grow stronger every minute** (+20% health, +10% damage per
  minute, +2% speed capped, bosses multiply further) and a new boss arrives every two minutes.
- New boss attacks introduced: *swarm*, *tongue*, *stones*, *orbit*, *vortex*, and the five new
  ones above; later phases act faster and bosses speed up in the last phase.

### Accounts, cloud saves and the scoreboard
- **Google sign-in** (Firebase Auth, project `thelastlamplighter-butter`) and **email + password**
  sign-in, create account and password reset in Settings and on the Leaderboard.
- Google sign-in runs in a dedicated **new tab (`/signin.html`)** started from an in-game modal;
  the game tab picks the account up and merges saves. Fallback: full-page redirect.
- **Cloud saves**: each sign-in syncs `save` to Firestore `users/{uid}` and merges devices with
  `mergeSaves` (nothing earned is ever lost). Offline play stays local-first.
- **Account button** in the top-right of the game HUD and an Account row in Settings.
- Shared scoreboard now reads/writes Firestore `scores` live (falls back to the claude.ai host
  board when embedded there, or to "my nights" locally).

### Security, caching, scaling
- Strict **Content-Security-Policy**, HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
  `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy` headers.
- Cache policy per route; service worker never stores responses over 2 MB and caps its cache at
  80 entries; old caches are deleted on activate.
- **Email sign-in attempts back off** after 4 failures (1 s doubling up to 5 minutes, persisted);
  cloud uploads are deduplicated and retried once; saves more than 900 KB or dated in the future
  are refused.
- Firestore rules tightened: owner-only save document in a strict shape, own-row scoreboard with
  validated fields/ranges.
- **`database/schema.sql`** added as a relational mirror of the Firestore layout.
- Firebase CLI tooling: `firebase.json`, `.firebaserc`, `firestore.rules`,
  `firestore.indexes.json` (scoreboard `pts DESC` index), all deployed.
- `SECURITY.md` documents the guardrails.

### Look, feel and naming
- **Fluid particles**: sparks are additive streaks along their velocity with bright heads;
  time-based drag; directional projectile trails; continuous beams and lightning arcs.
- **Dragon pipe** breathes a layered animated flame jet with rising embers and a pulsing
  fireball head; the evolved *Old Smoky* burns violet.
- Player hero drawn slightly smaller (`HERO_SCALE` 0.9) and the lantern light follows.
- **Sharpen** moved into the pinned footer of the Weapons screen; the **Select / Give the
  lantern** button moved into the footer of the **Lamplighters** screen (renamed from Heroes).
- Credits now read "A guild of one, with Buttermuffles".

### Fixes
- Fixed `IndexSizeError` crash when the title scene was built with a zero-size canvas
  (`pix`/`canvas`/`resize` now clamp to at least 1).
- Sign-in session restore no longer drops a valid session on the first auth event; failed SDK
  loads retry; account hint stays visible across reloads and clears on sign-out.
- Sign-in failures show plain-language error messages instead of silently doing nothing.

### Site and project
- Vercel project renamed to **thelastlamplighter**; site live at
  <https://thelastlamplighter.vercel.app> (game at `/play`).
- SEO: descriptive titles, structured data (`VideoGame` and `WebSite` JSON-LD), Open Graph and
  Twitter cards, `sitemap.xml`, `robots.txt`.
- Source published at <https://github.com/RaintechSolutionOfficial/thelastlamplighter>.
