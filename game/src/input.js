// input.js — mouse and keyboard, and nothing else. It turns a click on
// the canvas into the world.js call that answers it, and it keeps the
// hover label the cursor shows. Left click walks and uses; right click (or
// Escape) puts an inventory item away; Tab lights up every hotspot.

import { VIEW } from './config.js';
import {
  advanceDialogue,
  clickHotspot,
  clickInventory,
  currentLine,
  hotspotAt,
  startGame,
} from './world.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.W;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.H;
  return { x, y };
}

function inventorySlotAt(world, x, y) {
  if (y < VIEW.INV_Y || y > VIEW.INV_Y + VIEW.INV_H) return null;
  for (let i = 0; i < world.inventory.length; i++) {
    const slotX = 110 + i * 96;
    if (x >= slotX && x <= slotX + 86) return world.inventory[i];
  }
  return null;
}

export function attachInput(canvas, world, onFirstGesture) {
  let gestured = false;
  const gesture = () => {
    if (!gestured) {
      gestured = true;
      onFirstGesture();
    }
  };

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(canvas, event);
    let hover = null;
    if (world.screen === 'play' && y < VIEW.SCENE_H) {
      const spot = hotspotAt(world, x, y);
      if (spot) hover = { ...spot, mouseX: x, mouseY: y };
    }
    if (world.screen === 'play' && y >= VIEW.DIALOGUE_Y && y < VIEW.DIALOGUE_Y + VIEW.DIALOGUE_H) {
      if (currentLine(world)) hover = { label: 'Dialogue', cursorText: 'Click to continue', mouseX: x, mouseY: y };
    }
    world.hover = hover;
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    world.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    gesture();
    const { x, y } = canvasPoint(canvas, event);
    if (world.screen === 'title') {
      startGame(world);
      return;
    }
    if (world.screen === 'won') {
      location.reload();
      return;
    }
    // The dialogue bar answers first: a click there reads the next line.
    if (y >= VIEW.DIALOGUE_Y && y < VIEW.DIALOGUE_Y + VIEW.DIALOGUE_H) {
      advanceDialogue(world);
      return;
    }
    const slot = inventorySlotAt(world, x, y);
    if (slot) {
      clickInventory(world, slot);
      return;
    }
    if (y >= VIEW.SCENE_H) return;
    const spot = hotspotAt(world, x, y);
    if (spot) clickHotspot(world, spot);
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    gesture();
    world.selected = null;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      world.showHotspots = !world.showHotspots;
    } else if (event.key === 'Escape') {
      world.selected = null;
      world.showHotspots = false;
    } else if (event.key === 'Enter') {
      gesture();
      if (world.screen === 'title') startGame(world);
      else advanceDialogue(world);
    } else if (event.key >= '1' && event.key <= '4') {
      const id = world.inventory[Number(event.key) - 1];
      if (id) clickInventory(world, id);
    }
  });
}
