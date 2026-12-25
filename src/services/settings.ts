/** The player's settings: what can be set, the values allowed, and safe loading. */
export interface Choice { readonly k: 'choice'; readonly name: string; readonly note?: string; readonly of: readonly (readonly [value: string, label: string])[]; readonly def: string }
export interface Slider { readonly k: 'slider'; readonly name: string; readonly note?: string; readonly min: number; readonly max: number; readonly step: number; readonly def: number }
export interface Toggle { readonly k: 'toggle'; readonly name: string; readonly note?: string; readonly def: boolean }
export type Setting = Choice | Slider | Toggle;
const slider = (name: string, def: number, min = 0, max = 100, step = 5, note?: string): Slider => note ? { k: 'slider', name, min, max, step, def, note } : { k: 'slider', name, min, max, step, def };
const toggle = (name: string, def: boolean, note?: string): Toggle => note ? { k: 'toggle', name, def, note } : { k: 'toggle', name, def };
const choice = (name: string, def: string, of: readonly (readonly [string, string])[], note?: string): Choice => note ? { k: 'choice', name, def, of, note } : { k: 'choice', name, def, of };

export const SETTINGS = {
  audio: { name: 'Sound', items: {
    master: slider('Master volume', 80), music: slider('Music', 70), effects: slider('Effects', 80), ambient: slider('Ambience', 60, 0, 100, 5, 'Wind, water and night insects'), mute: toggle('Mute everything', false),
  } },
  graphics: { name: 'Graphics', items: {
    pixels: choice('Resolution', 'auto', [['fine', 'Fine'], ['auto', 'Automatic'], ['chunky', 'Chunky']], 'Fine shows more of the road, if the screen is sharp enough. Chunky has larger pixels and runs faster'),
    view: slider('View (smaller is wider)', 100, 10, 100, 5, 'How much of the road you see. 100 is the usual view; lower shows further, with smaller pixels'),
    fullscreen: toggle('Full screen', false), frames: choice('Frame limit', 'screen', [['30', '30'], ['60', '60'], ['screen', 'Match the screen']], 'The browser always waits for the screen, so the picture never tears'),
    particles: choice('Particles', 'high', [['low', 'Few'], ['medium', 'Some'], ['high', 'Many']]), shadows: toggle('Shadows', true), quality: choice('Effects quality', 'high', [['low', 'Simple'], ['high', 'Full']]), shake: slider('Screen shake', 100, 0, 100, 10),
  } },
  play: { name: 'Gameplay', items: {
    difficulty: choice('Difficulty', 'normal', [['gentle', 'Gentle'], ['normal', 'Normal'], ['grim', 'Grim']], 'Gentle: fewer points. Grim: much tougher creatures, 40% more points'),
    auto: toggle('Aim by itself', true, 'Off: tools that aim shoot the way you last moved'), autoult: toggle('Use the ultimate by itself', false), numbers: toggle('Damage numbers', true), bars: toggle('Show health on every creature', false),
    language: choice('Language', 'en', [['en', 'English'], ['tl', 'Filipino']], 'Changes the menus and buttons. The story is in English'), feel: slider('Stick sensitivity', 100, 50, 200, 10), stick: choice('Touch stick', 'float', [['float', 'Where you touch'], ['left', 'Fixed, left'], ['right', 'Fixed, right']]),
  } },
  access: { name: 'Accessibility', items: {
    colours: choice('Colours', 'normal', [['normal', 'Normal'], ['redgreen', 'Red and green'], ['blueyellow', 'Blue and yellow']], 'Changes the colours of danger, health and rarity so they are easier to tell apart'),
    calm: toggle('Less movement', false, 'No shake, sway or slow motion'), flash: toggle('Less flashing', false), scale: slider('Size of text and buttons', 100, 80, 150, 10), battery: toggle('Save battery', false, 'Fewer particles and 30 frames a second'),
  } },
} as const;
type Items<G> = G extends { items: infer I } ? I : never;
type Widen<S> = S extends { k: 'toggle' } ? boolean : S extends { k: 'slider' } ? number : string;
type All = Items<typeof SETTINGS.audio> & Items<typeof SETTINGS.graphics> & Items<typeof SETTINGS.play> & Items<typeof SETTINGS.access>;
export type Settings = { -readonly [K in keyof All]: Widen<All[K]> };
export type SettingId = keyof Settings;

const every = (): [string, Setting][] => Object.values(SETTINGS).flatMap(g => Object.entries(g.items as Record<string, Setting>));
export const settingOf = (id: string): Setting | undefined => every().find(([k]) => k === id)?.[1];
/** The value itself if it is allowed, otherwise the default. */
export function allowed(s: Setting, v: unknown): string | number | boolean {
  if (s.k === 'toggle') return typeof v === 'boolean' ? v : s.def;
  if (s.k === 'slider') return typeof v === 'number' && Number.isFinite(v) ? Math.min(s.max, Math.max(s.min, Math.round(v / s.step) * s.step)) : s.def;
  return typeof v === 'string' && s.of.some(([k]) => k === v) ? v : s.def;
}
export function loadSettings(raw: unknown): Settings {
  const from = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}, out: Record<string, string | number | boolean> = {};
  for (const [k, s] of every()) out[k] = allowed(s, from[k]);
  return out as Settings;
}
/** What each difficulty changes. */
export const DIFFICULTY: Readonly<Record<string, { hp: number; dmg: number; points: number }>> = { gentle: { hp: .75, dmg: .65, points: .7 }, normal: { hp: 1, dmg: 1, points: 1 }, grim: { hp: 1.6, dmg: 1.5, points: 1.4 } };
