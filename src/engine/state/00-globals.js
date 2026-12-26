/* ---------- global game namespace ----------
   The engine files share one script scope when built (see src/engine/manifest.json).
   This file names that shared scope explicitly so globals have one home.
   Runtime state objects (G, P, save, mode, clock, camera/view, etc.) are declared by
   the core/run/ui modules in manifest order; GAME exposes the shared scope for debugging/tools. */
const GAME = globalThis.GAME = globalThis;
GAME.ENGINE = { manifest: 'src/engine/manifest.json' };
