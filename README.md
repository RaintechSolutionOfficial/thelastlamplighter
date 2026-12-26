# The last lamplighter

A survivors-style pixel-art game in one self-contained page. No libraries at run time.

Demo: https://thelastlamplighter.vercel.app

History: `CHANGELOG.md` lists what changed, and `DEVLOG.md` is the developer's log.

## Working on it

| What | Command |
|---|---|
| Type check, tests and build | `bun run check` |
| Build only (writes `index.html` and the site in `dist`) | `bun build.ts` |
| See the site locally | `bun dev/serve.ts`, then open http://localhost:8742 |
| Run every in-page check of the game | `bun dev/checks-all.ts`, or only some: `bun dev/checks-all.ts phone,view` |
| Check the whole site (phone, offline, saves) | `bun dev/checks-site.ts`, or with an address after it |
| Check signing in, with made-up accounts | `bun dev/checks-signin.ts` (needs the Firebase tools) |
| Let the game play itself with every hero in every place, and look for errors | `bun dev/long.ts` |
| Compare the view and the hero at several window sizes | `bun dev/size.ts folder` |
| Run one line of code in the game | `bun dev/try.ts "checks-new checks-arms" "arms()"` |
| Take the pictures and icons again | `bun dev/shoot.ts`, then build |
| Put it online | `bun build.ts`, then `vercel deploy --cwd dist --prod --yes` |

The scripts that take pictures or run checks open Microsoft Edge, hidden, with an empty profile of its own. They do not touch your browser or your save.

The in-page checks can also be run by hand. Serve this folder (`python -m http.server 8741`), open the page, load `dev/load.js`, then in the console:

```js
await load('checks-new', 'checks-foes', 'checks-wonders', 'checks-final')
checkNew(); checkFoes(); checkWonders(); await checkFinal()
```

They put your save back when they finish, but use a browser profile you do not mind losing.

## Two builds, one source

- `index.html` is the whole game in one page, for claude.ai and for a mobile app.
- `dist` is the site. Never edit it by hand, except for the Vercel link inside it.

| Address | What it is |
|---|---|
| `/` | The front page. It reads its heroes, places, weapons and numbers from the game's own data |
| `/play` | The game |
| `/play?demo` | Everything unlocked, with a save of its own |
| `/play?watch&hero=bram&map=town` | The game playing itself, never saves. This is what the front page shows |

## Where things are

| Folder | What it holds |
|---|---|
| `src/game` | Strict TypeScript, data and rules only, nothing about the screen: heroes, Motts, weapons, combinations, modifications, enemies, maps, relics, lore, unlock goals |
| `src/services` | Strict TypeScript: saving and merging saves, settings, the night in progress, languages |
| `src/engine` | JavaScript. The files share one scope and are joined in the order of their numbers: drawing, world, fights, screens, input, loop |
| `src/web` | The site: logo, front page, install support, demo and self-playing modes |
| `src/index.ts` | The list of names the engine gets from the TypeScript side |
| `tests` | Tests of the rules, run with Bun |
| `dev` | Checks, a bot that plays whole nights, and the scripts for pictures |

## Adding things

- **A hero:** an entry in `src/game/characters/heroes.ts` with its `unlock` goals, a drawing in `src/game/art/heroArt.ts`, an ultimate in `src/engine/combat/15b-powers.js`.
- **A Mott:** an entry in `motts.ts` and a body in `mottArt.ts`.
- **A goal:** any counter that `src/game/achievements/progress.ts` keeps. Screens, progress bars and the arrival scene follow by themselves.
- **A setting:** an entry in `src/services/settings.ts`. Read it as `save.set.name`. If it must act at once, add it to `ON_SET` in `21d-settings.js`.
- **The Very Boss and the endless night:** the third boss of `P.bosses` arrives in a ring of fire (`G.arena` of type `very`) and wins the night when it falls. After that `G.endless` makes creatures stronger every minute. All their numbers are in `HARD` in `src/engine/combat/16-creatures.js`, and `dev/checks-endless.js` checks the whole way through.
- **The last fight:** the Unlit King at the Sunken Throne (`final` in `src/game/enemies/enemies.ts`). His times and numbers are `KING` and `WARDS` in `src/engine/combat/16f-king.js`, his health is `HARD.finalHp`. `bun dev/checks-all.ts king` plays every one of his attacks.
- **A place:** its soils, water, traps, lamps and four neighbourhoods are one entry in `COUNTRY` (`src/engine/world/08b-country.js`); waves, bosses and colours are in `08-places.js`. `bun dev/checks-all.ts land` walks all ten.
- **How much of the road shows:** `WIDER` in `src/engine/run/10-run.js`, 0 for the first, narrower view. Tools and creatures still aim as far as they did in that view, so the nights stay equally hard. Run `dev/size.ts` and `checks-view` after changing it.
- **How big the hero is on the road:** `HERO_SCALE` in `src/engine/render/04b-figures.js`. Menus always show the full drawing.
- **Phones and tablets:** the rules for small screens are at the end of `src/styles.css`. `--st`, `--sr`, `--sb` and `--sl` say how far a notch or the bar at the foot reaches into the page; use them for everything that sits at an edge. `dev/checks-phones.js` opens every screen and reports what is over the edge, on top of something else, cut off or too small to tap; `bun dev/checks-all.ts phone` runs it on five sizes. A new screen needs a line in `phoneScreens`.
- **How heavy a picture is:** nothing outside the picture is drawn (`outside` in `src/engine/render/18-picture.js`), and circles that are used often are kept as small pictures in `OVALS`, up to its limit `full`.
- **Saves** are plain JSON with a version, a time stamp and counters that only grow. `mergeSaves` joins two of them, which is what the cloud copy uses.
- **Cloud saves and the shared board:** sign in with Google or with an email and password (Firebase Auth) and the save is kept at `users/{uid}` in Firestore, merged with `mergeSaves` on every device. The board reads `scores` live. Until `FIREBASE_CONFIG` in `src/services/cloud.ts` holds a real project's values, both stay quiet and the game falls back to the claude.ai host board or this browser only. Setup: create the project, enable Google sign-in, add `thelastlamplighter.vercel.app` as an authorised domain, fill in the config, then `firebase deploy --only firestore:rules`. For local work run `firebase emulators:start` and open the game with `?emu`. The mid-night save (`RUN_KEY`) never leaves the device.

## Going mobile

What is ready: touch stick (free or fixed left or right), ultimate button, upright and sideways layouts, text size, battery saver, frame limit, and everything playable without a connection except the shared leaderboard.

| Way | Good | Not so good |
|---|---|---|
| Installable web app (done, on the site) | Installs from the browser and works offline | Not in the stores, and iPhones may clear stored data after weeks without use |
| **Capacitor (recommended)** | The same page in a real Android and iOS app, for the stores | Needs Android Studio, and a Mac for iOS |
| Rewrite in React Native or Unity | Native drawing | Throws the engine away for little gain |

With Capacitor, put the two fonts (Jersey 15 and Pixelify Sans, both free to embed) in the app, because the page loads them from Google Fonts and falls back to a plain typewriter font offline. Set `webDir` to a folder that holds only `index.html`, copy saves to the Preferences plugin so the system cannot clear them, and fill in `FIREBASE_CONFIG` (see "Cloud saves" above) so the leaderboard and cloud saves work there too.
