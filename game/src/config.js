// config.js — everything about the game that is data rather than behaviour:
// the size of the stage, the scenes and their hotspots, the things Wren
// can carry, the words people say, and the goal she is working toward.
// world.js reads this file to decide what happens; render.js reads it to
// decide what to draw. Nothing in here runs the game on its own.

export const VIEW = {
  W: 1280,
  H: 720,
  SCENE_H: 600, // the painted scene ends here; dialogue and pockets sit below it
  DIALOGUE_Y: 600,
  DIALOGUE_H: 52,
  INV_Y: 652,
  INV_H: 68,
};

export const GAME_TITLE = "The Keeper's Last Light";
export const GAME_SUBTITLE = 'a point-and-click tale of Grey Gull Lighthouse';

// The task shown at the top of the screen. world.js moves it on as the
// story advances, so the player always knows what comes next.
export const OBJECTIVES = {
  findKey: 'Find a way into the old keeper\u2019s desk.',
  openDrawer: 'Open the desk drawer.',
  oilLamp: 'Climb to the lamp room and oil the great lamp.',
  lightLamp: 'Light the lamp.',
  openShutters: 'Open the shutters so the beam can get out.',
  done: 'The Merry Meg is safe. The light is lit.',
};

// ---- Things to carry -------------------------------------------------------

export const ITEM_DEFS = {
  key: {
    name: 'Brass key',
    blurb: 'Heavy, salt-pitted. It looks like it fits the desk drawer.',
  },
  oil: {
    name: 'Oil can',
    blurb: 'Lamp oil, half full. It smells of paraffin and rain.',
  },
  matches: {
    name: 'Matches',
    blurb: 'A box of matches, dry as bone. The old keeper kept them in the drawer.',
  },
  letter: {
    name: 'Keeper\u2019s letter',
    blurb: 'The old keeper wrote it the night he left the light.',
  },
};

// The letter, read aloud in the dialogue bar when the player clicks it
// in the inventory strip.
export const LETTER_LINES = [
  { speaker: 'The letter', text: '\u201cWren \u2014 if you are reading this, the light is yours now.\u201d' },
  { speaker: 'The letter', text: '\u201cOil first, flame second, shutters last. The lamp drinks before it burns.\u201d' },
  { speaker: 'The letter', text: '\u201cThe Merry Meg comes in with the dusk tide. Do not keep her waiting.\u201d' },
  { speaker: 'Wren', text: 'Oil first, flame second, shutters last. Right. Let\u2019s get to it.' },
];

// Tibbles remembers what the player has done, so her lines depend on the
// flags world.js keeps. The first line of each set opens the exchange.
export const CAT_LINES = {
  first: [
    { speaker: 'Tibbles', text: 'Mrrp. (The cat watches you with the patience of a creature who owns the cottage.)' },
    { speaker: 'Wren', text: 'The old keeper\u2019s cat. She knows where everything is, I\u2019d bet.' },
    { speaker: 'Tibbles', text: 'Mrrp. (She looks pointedly at the key hook by the door, then at the desk.)' },
  ],
  hasKey: [
    { speaker: 'Tibbles', text: 'Mrrp. (She inspects the key, unimpressed. The drawer, her tail says. The drawer.)' },
  ],
  hasLetter: [
    { speaker: 'Tibbles', text: 'Mrrp. (She has read the letter already, obviously. Up the stairs, her tail says.)' },
    { speaker: 'Wren', text: 'Up the stairs it is. Mind the lamp while I\u2019m gone.' },
  ],
  lampLit: [
    { speaker: 'Tibbles', text: 'Prrrr. (She curls up by the stove, satisfied. The light is lit; her work here is done.)' },
  ],
};

// ---- Hotspots --------------------------------------------------------------
// x, y, w, h draw the clickable box in scene pixels. walkX is where Wren
// stops to use the thing. look is the line for examining it. action is the
// key world.js dispatches when the player clicks it with empty hands.

export const HOTSPOTS = {
  cottage: [
    {
      id: 'window', x: 96, y: 110, w: 190, h: 150, walkX: 190, label: 'Window',
      look: 'The sea is already grey. The Merry Meg will be at the rocks by dark.',
    },
    {
      id: 'keyhook', x: 1080, y: 150, w: 90, h: 110, walkX: 1100, label: 'Key hook',
      look: 'A brass key hangs by the door, where the old keeper always left it.',
      action: 'takeKey',
    },
    {
      id: 'oilcan', x: 700, y: 300, w: 90, h: 80, walkX: 745, label: 'Oil can',
      look: 'The oil can sits on the shelf, half full. Lamp oil, by the smell of it.',
      action: 'takeOil',
    },
    {
      id: 'drawer', x: 330, y: 330, w: 170, h: 90, walkX: 415, label: 'Desk drawer',
      look: 'The old keeper\u2019s desk drawer. Locked tight, and the key is somewhere in this room.',
      action: 'openDrawer',
    },
    {
      id: 'desk', x: 300, y: 210, w: 230, h: 120, walkX: 415, label: 'Desk',
      look: 'Charts, a cold mug, and a pen worn smooth. The old keeper left in a hurry.',
    },
    {
      id: 'cat', x: 880, y: 430, w: 150, h: 90, walkX: 950, label: 'Tibbles the cat',
      look: 'Tibbles, the lighthouse cat. She has outlasted three keepers and intends to outlast you.',
      action: 'talkCat',
    },
    {
      id: 'stove', x: 560, y: 300, w: 120, h: 170, walkX: 620, label: 'Stove',
      look: 'The kettle sings quietly. No time for tea \u2014 the tide will not wait.',
    },
    {
      id: 'stairs', x: 1180, y: 180, w: 100, h: 300, walkX: 1210, label: 'Stairs up',
      look: 'Narrow stairs wind up the tower to the lamp room.',
      action: 'goLamp',
    },
  ],
  lamp: [
    {
      id: 'lamp', x: 520, y: 150, w: 240, h: 260, walkX: 640, label: 'The great lamp',
      look: 'The great lamp. Empty as a church on a Monday, and twice as dark.',
      action: 'useLamp',
    },
    {
      id: 'crank', x: 880, y: 300, w: 90, h: 90, walkX: 920, label: 'Shutter crank',
      look: 'The crank that opens the shutters. No beam gets out while they are closed.',
      action: 'useCrank',
    },
    {
      id: 'logbook', x: 240, y: 380, w: 130, h: 70, walkX: 300, label: 'Logbook',
      look: '\u201cOil first, flame second, shutters last.\u201d The old keeper wrote it in every hand he had.',
      action: 'readLogbook',
    },
    {
      id: 'seawindow', x: 90, y: 120, w: 220, h: 260, walkX: 200, label: 'Sea window',
      look: 'Grey water, grey sky. Somewhere out there the Merry Meg is making for home.',
    },
    {
      id: 'stairsdown', x: 1150, y: 380, w: 110, h: 200, walkX: 1190, label: 'Stairs down',
      look: 'Back down to the cottage, where it is warm.',
      action: 'goCottage',
    },
  ],
};

// What happens when an inventory item is used on a hotspot, keyed
// "item+hotspot". world.js falls back to a shrug for pairs not listed.
export const USE_LINES = {
  'key+drawer': 'The key turns with a click like a small, satisfied sigh.',
  'oil+lamp': 'You pour the oil in. The lamp drinks it down, ready.',
  'matches+lamp': 'The match flares. The great lamp catches \u2014 and the room fills with gold.',
  'letter+cat': 'Tibbles sniffs the letter once. She knew. She always knew.',
};

export const WIN_LINES = [
  { speaker: 'Wren', text: 'The shutters swing open and the beam goes out over the water \u2014 long, gold, and steady.' },
  { speaker: 'Wren', text: 'Out on the grey sea, the Merry Meg turns her bow toward the light. She is coming home.' },
  { speaker: 'Wren', text: 'The Keeper\u2019s Last Light is lit. And it will not be the last.' },
];
