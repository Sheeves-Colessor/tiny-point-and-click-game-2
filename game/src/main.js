// main.js — boot and the game loop. It opens the canvas at 1280x720,
// builds a fresh world, applies a staged ?shot= state when one is asked
// for, and then ticks the world and paints it, every animation frame.

import { VIEW } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { initAudio, playClick, playPickup, playSolve } from './audio.js';
import { newWorld, updateWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const world = newWorld();
// Exposed only so a headless play-test can read the state; the game never
// uses it itself.
window.__world = world;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(world, shot);
}

attachInput(canvas, world, () => {
  initAudio();
});

// A few of the world's changes deserve a sound. The world does not know
// about audio, so the loop watches the flags and the pockets instead.
let lastInventory = world.inventory.length;
let lastLit = world.flags.lampLit;
let lastDrawer = world.flags.drawerOpen;

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  updateWorld(world, dt);
  if (world.inventory.length > lastInventory) playPickup();
  lastInventory = world.inventory.length;
  if ((world.flags.lampLit && !lastLit) || (world.flags.drawerOpen && !lastDrawer)) playSolve();
  lastLit = world.flags.lampLit;
  lastDrawer = world.flags.drawerOpen;
  render(ctx, world);
  requestAnimationFrame(frame);
}

canvas.addEventListener('click', () => playClick());

// The canvas is 1280x720 in game pixels; CSS scales it to the window.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.W, window.innerHeight / VIEW.H);
  canvas.style.width = `${Math.floor(VIEW.W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

requestAnimationFrame(frame);
