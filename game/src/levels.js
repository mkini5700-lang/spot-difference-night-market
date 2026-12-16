// levels.js — the four market nights and every difference that can hide in them.
// Scene coordinates are always 800x600; each difference names where it lives and how far
// a guess may land from its centre and still count. The twin painting applies the level's
// differences; the original never does, so the pair is identical everywhere else.

export const SCENE_W = 800;
export const SCENE_H = 600;

export const DIFFERENCES = {
  moon:          { x: 682, y: 84,  r: 52, label: 'the moon changed its face' },
  'bright-star': { x: 116, y: 72,  r: 40, label: 'a new star lit up' },
  'bulb-dark':   { x: 238, y: 116, r: 36, label: 'one string bulb went dark' },
  'bunting-flag':{ x: 524, y: 146, r: 38, label: 'a bunting flag changed colour' },
  'lantern-teal':{ x: 400, y: 182, r: 46, label: 'the great lantern turned teal' },
  'window-lit':  { x: 716, y: 199, r: 36, label: 'a rooftop window went dark' },
  'awning-stripe':{ x: 150, y: 246, r: 54, label: 'an awning stripe swapped colour' },
  'fish-sign':   { x: 262, y: 332, r: 40, label: 'the hanging fish sign flipped' },
  'sign-dots':   { x: 702, y: 316, r: 42, label: 'the menu board lost a dot' },
  steam:         { x: 400, y: 348, r: 48, label: 'the steamer stopped steaming' },
  'extra-jar':   { x: 98,  y: 398, r: 40, label: 'an extra pickle jar appeared' },
  'skewer-count':{ x: 648, y: 400, r: 44, label: 'a skewer vanished from the grill' },
  'bowl-stack':  { x: 730, y: 408, r: 40, label: 'the bowl stack grew taller' },
  'fruit-colour':{ x: 212, y: 466, r: 44, label: 'the oranges turned to limes' },
  parasol:       { x: 68,  y: 466, r: 44, label: 'the parasol changed colour' },
  hat:           { x: 330, y: 488, r: 42, label: 'a shopper lost their hat' },
  cat:           { x: 158, y: 514, r: 46, label: 'the market cat slipped away' },
  balloon:       { x: 648, y: 446, r: 44, label: 'the balloon changed colour' },
};

export const LEVELS = [
  {
    id: 'lantern-lane',
    name: 'Night 1 · Lantern Lane',
    short: 'Lantern Lane',
    blurb: 'Five changes under the first string of lights.',
    seconds: 120,
    landmark: 'pagoda',
    palette: { skyTop: '#131a42', skyMid: '#33245e', horizon: '#a8503c', awning: ['#c8433c', '#f2d8a7'], awning2: ['#1f7a72', '#f2d8a7'], awning3: ['#d98a2b', '#7a2e35'] },
    diffs: ['moon', 'lantern-teal', 'extra-jar', 'cat', 'balloon'],
  },
  {
    id: 'dumpling-row',
    name: 'Night 2 · Dumpling Row',
    short: 'Dumpling Row',
    blurb: 'Six changes, and the steamer is hiding one.',
    seconds: 115,
    landmark: 'wheel',
    palette: { skyTop: '#0e1e3e', skyMid: '#27356b', horizon: '#c05a3a', awning: ['#1f7a72', '#f6e3b4'], awning2: ['#c8433c', '#f6e3b4'], awning3: ['#5b4a9e', '#f2d8a7'] },
    diffs: ['bright-star', 'awning-stripe', 'steam', 'sign-dots', 'fruit-colour', 'hat'],
  },
  {
    id: 'harbor-glow',
    name: 'Night 3 · Harbor Glow',
    short: 'Harbor Glow',
    blurb: 'Six quieter changes by the moored boats.',
    seconds: 110,
    landmark: 'harbor',
    palette: { skyTop: '#0b2438', skyMid: '#1d3a5f', horizon: '#b85c40', awning: ['#d98a2b', '#f6e3b4'], awning2: ['#2b6cb0', '#f2d8a7'], awning3: ['#c8433c', '#f6e3b4'] },
    diffs: ['bulb-dark', 'window-lit', 'fish-sign', 'skewer-count', 'bowl-stack', 'parasol'],
  },
  {
    id: 'festival-finale',
    name: 'Night 4 · Festival Finale',
    short: 'Festival Finale',
    blurb: 'Seven changes on the busiest night of the year.',
    seconds: 105,
    landmark: 'arch',
    palette: { skyTop: '#1a1140', skyMid: '#45235e', horizon: '#c85a35', awning: ['#b8325f', '#f6e3b4'], awning2: ['#d98a2b', '#7a2e35'], awning3: ['#1f7a72', '#f6e3b4'] },
    diffs: ['moon', 'bulb-dark', 'bunting-flag', 'lantern-teal', 'steam', 'hat', 'cat'],
  },
];

export function differencesFor(level) {
  return level.diffs.map((id) => ({ id, ...DIFFERENCES[id] }));
}
