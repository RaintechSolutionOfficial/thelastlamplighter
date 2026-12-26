/** Everything the engine takes from the TypeScript modules. build.ts turns each name into a constant the engine can use. */
import { goalState, met, record, share } from './game/achievements/progress.ts';
import { ANIMS, HERO_H, HERO_W, HERO_X, HERO_Y, LOOKS, drawHero, lampAt } from './game/art/heroArt.ts';
import { E, INK, P, canvas, dyed, flat, pix } from './game/art/pixel.ts';
import { HEROES, HERO_IDS } from './game/characters/heroes.ts';
import { CLASS_NAME, FOES, FOE_IDS, MINI_AT, MINI_MOVES, MOVES, RAGE, TRAITS } from './game/enemies/enemies.ts';
import { MOTT, MOTTS } from './game/characters/motts.ts';
import { MOTT_H, MOTT_W, MOTT_X, MOTT_Y, drawMott } from './game/art/mottArt.ts';
import { BLESSINGS, EVENTS, MAPS, RELIC, RELICS, RITUAL_GLASS } from './game/maps/maps.ts';
import { CODEX, CREDITS, ROAD_LINES, SHELVES } from './game/lore/codex.ts';
import { checkRun, readRun, RUN_KEY } from './services/run.ts';
import { RARITIES } from './game/types/index.ts';
import { COMBO, COMBOS, HERO_TOOL, REACTIONS, TIERS, activeCombos, comboMods, kitOf, needText } from './game/weapons/combos.ts';
import { FUSION_IDS, joinable, joinsOf } from './game/weapons/fusions.ts';
import { MODS, MOD_IDS, RARITY, TWINS, TWIN_MOST, addMods, fits, modText, modValue, settle } from './game/weapons/mods.ts';
import { CHARM_IDS, ELEMENTS, PASSIVES, WEAPONS, WEAPON_IDS } from './game/weapons/weapons.ts';
import { SAVE_KEY, claim, mergeSaves, readSave } from './services/save.ts';
import { toFilipino } from './services/language.ts';
import { DIFFICULTY, SETTINGS, allowed, settingOf } from './services/settings.ts';
import { cloudConfigured, cloudCreateEmail, cloudErrorText, cloudHint, cloudInit, cloudPullMerge, cloudPush, cloudResetEmail, cloudSignIn, cloudSignInEmail, cloudSignOut, cloudUser, cloudWarm } from './services/cloud.ts';

export const api = {
  ANIMS, HERO_H, HERO_W, HERO_X, HERO_Y, LOOKS, drawFigure: drawHero, lampAt, shapeP: P, shapeE: E, INK, canvas, dyed, flat, pix,
  HEROES, HERO_IDS, MOTT, MOTTS, RARITIES, COMBO, COMBOS, HERO_TOOL, REACTIONS, TIERS, activeCombos, comboMods, kitOf, needText, FUSION_IDS, joinable, joinsOf,
  MODS, MOD_IDS, RARITY, TWINS, TWIN_MOST, addMods, fits, modText, modValue, settle, CHARM_IDS, ELEMENTS, PASSIVES, WEAPONS, WEAPON_IDS,
  MOTT_H, MOTT_W, MOTT_X, MOTT_Y, drawMott,
  CODEX, CREDITS, ROAD_LINES, SHELVES, RUN_KEY, checkRun, readRun,
  BLESSINGS, EVENTS, MAPS, RELIC, RELICS, RITUAL_GLASS,
  CLASS_NAME, FOES, FOE_IDS, MINI_AT, MINI_MOVES, MOVES, RAGE, TRAITS,
  goalState, goalsMet: met, record, goalShare: share, SAVE_KEY, claim, mergeSaves, readSave, DIFFICULTY, SETTINGS, allowed, settingOf, toFilipino,
  cloudConfigured, cloudCreateEmail, cloudErrorText, cloudHint, cloudInit, cloudPullMerge, cloudPush, cloudResetEmail, cloudSignIn, cloudSignInEmail, cloudSignOut, cloudUser, cloudWarm,
};
declare global { var Lamplighter: typeof api; }
globalThis.Lamplighter = api;
