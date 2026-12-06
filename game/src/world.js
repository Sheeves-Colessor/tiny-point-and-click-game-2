// world.js — the game's state, and everything the player can do to it.
// Walking, picking things up, talking to the cat, using items on hotspots,
// and the flags that remember what has happened. render.js draws whatever
// this file holds; input.js only calls the functions exported here.

import {
  CAT_LINES,
  HOTSPOTS,
  ITEM_DEFS,
  LETTER_LINES,
  OBJECTIVES,
  USE_LINES,
  WIN_LINES,
} from './config.js';

export const WALK_SPEED = 230; // scene pixels per second
export const FLOOR_Y = 520; // the line Wren's feet stand on, in both scenes

// ---- A fresh game -----------------------------------------------------------

export function newWorld() {
  return {
    screen: 'title', // title | play | won
    scene: 'cottage', // cottage | lamp
    wren: { x: 640, targetX: 640, walking: false, facing: 1, bob: 0 },
    inventory: [], // item ids, in the order Wren picked them up
    selected: null, // the inventory item held in hand, or null
    flags: {
      metCat: false,
      drawerOpen: false,
      lampOiled: false,
      lampLit: false,
      shuttersOpen: false,
    },
    objective: 'findKey',
    // Dialogue queue: the first entry is the line on screen right now.
    dialogue: [],
    log: [], // everything said so far, newest last — the keeper's record
    pendingAction: null, // what to do once Wren finishes walking there
    showHotspots: false, // Tab (or a staged shot) lights every hotspot up
    hover: null, // the hotspot or inventory slot under the mouse
    time: 0,
  };
}

// ---- Dialogue ----------------------------------------------------------------

export function say(world, speaker, text) {
  world.dialogue.push({ speaker, text });
  world.log.push({ speaker, text });
}

export function sayLines(world, lines) {
  for (const line of lines) say(world, line.speaker, line.text);
}

// The player clicked the dialogue bar (or pressed Enter): read the next line.
export function advanceDialogue(world) {
  if (world.dialogue.length > 0) world.dialogue.shift();
}

export function currentLine(world) {
  return world.dialogue.length > 0 ? world.dialogue[0] : null;
}

// ---- Pockets -----------------------------------------------------------------

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
  say(world, 'Wren', `Picked up: ${ITEM_DEFS[id].name}. ${ITEM_DEFS[id].blurb}`);
}

export function takeItem(world, id) {
  world.inventory = world.inventory.filter((item) => item !== id);
  if (world.selected === id) world.selected = null;
}

// Clicking a pocket: hold the thing to use it — or, for the letter, read it.
export function clickInventory(world, id) {
  if (id === 'letter') {
    sayLines(world, LETTER_LINES);
    return;
  }
  world.selected = world.selected === id ? null : id;
}

// ---- Walking ------------------------------------------------------------------

function walkTo(world, x, then) {
  world.wren.targetX = Math.max(60, Math.min(1220, x));
  world.pendingAction = then || null;
  if (Math.abs(world.wren.targetX - world.wren.x) > 4) {
    world.wren.walking = true;
    world.wren.facing = world.wren.targetX > world.wren.x ? 1 : -1;
  } else {
    finishWalk(world);
  }
}

function finishWalk(world) {
  world.wren.walking = false;
  world.wren.x = world.wren.targetX;
  const action = world.pendingAction;
  world.pendingAction = null;
  if (action) action();
}

export function updateWorld(world, dt) {
  world.time += dt;
  const wren = world.wren;
  if (!wren.walking) return;
  const step = WALK_SPEED * dt;
  const remaining = wren.targetX - wren.x;
  if (Math.abs(remaining) <= step) {
    finishWalk(world);
  } else {
    wren.x += Math.sign(remaining) * step;
    wren.bob += dt * 14;
  }
}

// ---- Hotspots -----------------------------------------------------------------

export function hotspotAt(world, x, y) {
  if (world.screen !== 'play') return null;
  for (const spot of HOTSPOTS[world.scene]) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
      return spot;
    }
  }
  return null;
}

// A click on a hotspot: walk there first, then do the thing. Holding an
// inventory item means the click tries to use it on the hotspot instead.
export function clickHotspot(world, spot) {
  if (world.dialogue.length > 0) {
    // A line is on screen: let the player finish reading it first.
    advanceDialogue(world);
    return;
  }
  if (world.selected) {
    const item = world.selected;
    walkTo(world, spot.walkX, () => useItemOn(world, item, spot));
    return;
  }
  walkTo(world, spot.walkX, () => actOnHotspot(world, spot));
}

// Examining is the middle answer: the player asked what it is, not what to do.
export function examineHotspot(world, spot) {
  say(world, 'Wren', spot.look);
}

function actOnHotspot(world, spot) {
  switch (spot.action) {
    case 'takeKey':
      if (hasItem(world, 'key') || world.flags.drawerOpen) {
        say(world, 'Wren', 'The hook is bare now. The key is in my pocket.');
      } else {
        giveItem(world, 'key');
        world.objective = 'openDrawer';
      }
      break;
    case 'takeOil':
      if (hasItem(world, 'oil')) {
        say(world, 'Wren', 'I already have the oil can.');
      } else {
        giveItem(world, 'oil');
      }
      break;
    case 'openDrawer':
      if (world.flags.drawerOpen) {
        say(world, 'Wren', 'Empty now, except for dust and the smell of old paper.');
      } else if (!hasItem(world, 'key')) {
        say(world, 'Wren', 'Locked. The key must be somewhere in this cottage.');
      } else {
        world.flags.drawerOpen = true;
        takeItem(world, 'key');
        say(world, 'Wren', USE_LINES['key+drawer']);
        giveItem(world, 'matches');
        giveItem(world, 'letter');
        world.objective = 'oilLamp';
      }
      break;
    case 'talkCat':
      talkToCat(world);
      break;
    case 'goLamp':
      world.scene = 'lamp';
      world.wren.x = 1180;
      world.wren.targetX = 1180;
      say(world, 'Wren', 'Up the winding stair, where the lamp waits in the dark.');
      break;
    case 'goCottage':
      world.scene = 'cottage';
      world.wren.x = 1180;
      world.wren.targetX = 1180;
      say(world, 'Wren', 'Down to the warm cottage. The cat will want to hear about it.');
      break;
    case 'useLamp':
      if (world.flags.lampLit) {
        say(world, 'Wren', 'The lamp burns bright and steady. It is doing its job.');
      } else if (!world.flags.lampOiled) {
        say(world, 'Wren', 'The lamp is dry. It needs oil before it will burn.');
      } else {
        say(world, 'Wren', 'It is oiled and ready. It only needs a flame \u2014 a match will do.');
      }
      break;
    case 'useCrank':
      if (!world.flags.lampLit) {
        say(world, 'Wren', 'No point opening the shutters while the lamp is dark.');
      } else if (world.flags.shuttersOpen) {
        say(world, 'Wren', 'The shutters are already open, and the beam is out over the sea.');
      } else {
        world.flags.shuttersOpen = true;
        sayLines(world, WIN_LINES);
        world.screen = 'won';
        world.objective = 'done';
      }
      break;
    case 'readLogbook':
      say(world, 'Wren', 'The logbook\u2019s last line, in a careful hand: \u201cOil first, flame second, shutters last.\u201d');
      break;
    default:
      examineHotspot(world, spot);
      break;
  }
}

function talkToCat(world) {
  const flags = world.flags;
  // Tibbles remembers meeting you, whatever she has to say about it.
  flags.metCat = true;
  if (flags.lampLit) {
    sayLines(world, CAT_LINES.lampLit);
    return;
  }
  if (hasItem(world, 'letter') || flags.drawerOpen) {
    sayLines(world, CAT_LINES.hasLetter);
    return;
  }
  if (hasItem(world, 'key')) {
    sayLines(world, CAT_LINES.hasKey);
    return;
  }
  if (!flags.metCat) {
    sayLines(world, CAT_LINES.first);
  } else {
    say(world, 'Tibbles', 'Mrrp. (She looks at the key hook, then at the desk. Some cats are born librarians.)');
  }
}

// Using an inventory item on a hotspot. The pairs the story set up are the
// ones that work; everything else gets a shrug, never a dead end.
function useItemOn(world, item, spot) {
  const pair = `${item}+${spot.id}`;
  if (pair === 'key+drawer') {
    actOnHotspot(world, spot);
    return;
  }
  if (pair === 'oil+lamp') {
    if (world.flags.lampOiled) {
      say(world, 'Wren', 'The lamp is already full of oil.');
    } else {
      world.flags.lampOiled = true;
      takeItem(world, 'oil');
      say(world, 'Wren', USE_LINES['oil+lamp']);
      world.objective = 'lightLamp';
    }
    return;
  }
  if (pair === 'matches+lamp') {
    if (world.flags.lampLit) {
      say(world, 'Wren', 'It is already burning. No need to waste a match.');
    } else if (!world.flags.lampOiled) {
      say(world, 'Wren', 'A match alone will not light a dry lamp. It needs oil first.');
    } else {
      world.flags.lampLit = true;
      say(world, 'Wren', USE_LINES['matches+lamp']);
      world.objective = 'openShutters';
    }
    return;
  }
  if (pair === 'letter+cat') {
    say(world, 'Wren', USE_LINES['letter+cat']);
    return;
  }
  if (pair === 'matches+stove') {
    say(world, 'Wren', 'The stove is already lit. Save the matches for the lamp.');
    return;
  }
  if (pair === 'oil+stove') {
    say(world, 'Wren', 'Pouring lamp oil on the stove would be a fine way to burn the cottage down.');
    return;
  }
  say(world, 'Wren', `That does not work on the ${spot.label.toLowerCase()}.`);
}

// ---- Beginning ------------------------------------------------------------------

export function startGame(world) {
  world.screen = 'play';
  world.scene = 'cottage';
  world.wren.x = 640;
  world.wren.targetX = 640;
  say(world, 'Wren', 'Grey Gull Lighthouse. My first night as keeper \u2014 and the Merry Meg is due before dark.');
  say(world, 'Wren', 'The lamp must be lit. The old keeper left everything I need somewhere in this cottage.');
}

export function objectiveText(world) {
  return OBJECTIVES[world.objective] || OBJECTIVES.findKey;
}
