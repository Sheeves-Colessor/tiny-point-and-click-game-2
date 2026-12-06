// shots.js — the staged states for screenshots, reached with ?shot=...&seed=1.
// Each one puts the game in a definite, readable moment: the title, the
// cottage with its hotspots lit and two objects in the pockets, the letter
// being read, and the lamp lit with the beam out over the sea. They use
// only the game's own state; nothing here draws a picture on its own.

import { LETTER_LINES, WIN_LINES } from './config.js';
import { sayLines } from './world.js';

// The seed only steadies the painted speckle; the scenes are fixed.
export function applyShot(world, name) {
  world.showHotspots = true;
  if (name === 'title') {
    world.screen = 'title';
    return;
  }
  if (name === 'cottage') {
    world.screen = 'play';
    world.scene = 'cottage';
    world.inventory = ['key', 'oil'];
    world.wren.x = 620;
    world.wren.targetX = 620;
    sayLines(world, [
      { speaker: 'Tibbles', text: 'Mrrp. (She looks pointedly at the key hook by the door, then at the desk.)' },
      { speaker: 'Wren', text: 'The key, then the drawer. And the oil can is already in my pocket.' },
    ]);
    return;
  }
  if (name === 'letter') {
    world.screen = 'play';
    world.scene = 'cottage';
    world.inventory = ['key', 'oil', 'matches', 'letter'];
    world.flags.drawerOpen = true;
    world.wren.x = 430;
    world.wren.targetX = 430;
    world.objective = 'oilLamp';
    sayLines(world, LETTER_LINES);
    return;
  }
  if (name === 'lamp') {
    world.screen = 'won';
    world.scene = 'lamp';
    world.inventory = ['matches'];
    world.flags.lampOiled = true;
    world.flags.lampLit = true;
    world.flags.shuttersOpen = true;
    world.wren.x = 700;
    world.wren.targetX = 700;
    world.objective = 'done';
    sayLines(world, WIN_LINES);
    return;
  }
  // No shot named: an ordinary fresh game on the title screen.
  world.screen = 'title';
}
