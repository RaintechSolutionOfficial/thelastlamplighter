# Security and scaling notes

How the game is protected, and where the limits sit. The short version: the static
site is served from Vercel's edge network (automatic load balancing and CDN caching),
and all account data lives in Firebase Auth + Firestore with owner-only rules.

## Browser-facing protections (Vercel response headers, `src/web/vercel.json`)

- **Content-Security-Policy** — scripts only from self + Google-hosted Firebase SDKs,
  styles/fonts from Google Fonts, images self/data/blob, connections only to
  Google/Firebase API hosts and the font files (the service worker fetches those),
  no plugins (`object-src 'none'`), no framing except self (`frame-ancestors 'self'`),
  frames only from self (the game window on the front page) and Firebase/Google.
  `dev/serve.ts` sends these same headers, so a rule that breaks the game fails `dev/checks-site.ts`.
- **HSTS** (1 year, subdomains), **X-Content-Type-Options: nosniff**,
  **Referrer-Policy: strict-origin-when-cross-origin**, **X-Frame-Options: SAMEORIGIN**.
- **Permissions-Policy** disables camera, microphone, geolocation, payment, USB.
- **Cross-Origin-Opener-Policy: same-origin-allow-popups** — isolates the game from
  cross-origin windows while letting Google's sign-in window report back to the game.

## Caching

- HTML (`/`, `/play`): `max-age=0, must-revalidate` — players always get the newest build.
- `sw.js`: `no-cache`. Images, manifest, logo: 1 day + 7 days stale-while-revalidate.
- Service worker (`src/web/worker.js`): precaches the shell + fonts for offline play,
  serves pages network-first (new versions are never held back), never stores responses
  over 2 MB, and caps each cache at 80 entries (oldest evicted). Old cache versions are
  deleted on activate.

## Load balancing / scaling

- **Vercel edge:** every request is routed to the nearest edge location; static assets
  are CDN-cached. There is no single origin server to overload.
- **Firestore (multi-region nam5):** reads/writes are load-balanced by Google globally;
  the `scores` collection has a `pts DESCENDING` index for the leaderboard query.
- **Cloud-save writes are deduplicated** client-side (unchanged saves are never re-uploaded)
  and debounced, so a chatty settings change costs at most one write.

## Rate limiting

- **Firebase Auth** throttles sign-in attempts server-side (per IP/account) — the real boundary.
- **Client-side email throttle** (`src/services/cloud.ts`): after 4 failed email attempts,
  waits double from 1s up to 5 minutes; persisted across reloads; reset on success.
- Firestore rules refuse malformed writes outright (see below), so write floods fail cheaply.
- Note: Vercel's WAF rate-limiting rules are a Pro-plan feature; on the current plan the
  limits above (Auth throttling + rule validation + edge caching) are the guardrails.

## Data protection (Firestore rules, `firestore.rules`)

- `users/{uid}` — only the owner can read/write; writes must be exactly `{save: map, at: int}`
  with `at` not in the future (prevents timestamp poisoning of save merges).
- `scores/{uid}` — world-readable; each player writes only their own row, with field
  allow-list, types and ranges validated (name ≤16 chars, pts/t/lv/kills bounded ints).
- Cloud payloads are re-sanitized through `readSave` on download and rejected if >900 KB.
- The in-progress night save never leaves the device; demo/watch modes never sync.

## Still worth doing in the Google Cloud console (one time)

- **Restrict the web API key by HTTP referrer** (allowed domains:
  `thelastlamplighter.vercel.app/*`, `localhost/*`) under APIs & Services → Credentials.
  The key in `src/services/cloud.ts` is a public web key by design; the referrer
  restriction plus the rules above are what make that safe.
- Billing alerts on the Firebase project (unaffected by the free Spark limits, but a
  sensible tripwire if traffic ever grows).

## Deploying rules/indexes

```powershell
firebase deploy --only firestore:rules,firestore:indexes
```

Local development with data emulators: `firebase emulators:start`, then open the game with `?emu`.
