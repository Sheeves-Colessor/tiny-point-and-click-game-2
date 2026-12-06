// render.js — every pixel the player sees, painted with canvas primitives:
// the cottage and the lamp room, Wren the keeper, Tibbles the cat, the
// great lamp and its beam, and the dialogue and pockets strips below the
// scene. No pictures, no web fonts: the only typefaces are the browser's
// own Georgia serif and sans-serif.

import { FLOOR_Y, objectiveText } from './world.js';
import { GAME_SUBTITLE, GAME_TITLE, HOTSPOTS, ITEM_DEFS, VIEW } from './config.js';

// A small seeded random source, so the painted speckle and the stars fall
// in the same place on every run — and on every screenshot.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function speckle(ctx, rand, x, y, w, h, count, color, alpha) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.globalAlpha = 1;
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 300, 240, 640, 300, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,6,20,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
}

// ---- Wren and Tibbles -------------------------------------------------------

function drawWren(ctx, world) {
  const wren = world.wren;
  const x = wren.x;
  const bob = wren.walking ? Math.abs(Math.sin(wren.bob)) * 4 : 0;
  const y = FLOOR_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wren.facing, 1);
  // Her shadow on the floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs, stepping while she walks.
  const step = wren.walking ? Math.sin(wren.bob) * 10 : 0;
  ctx.strokeStyle = '#2e2620';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -42);
  ctx.lineTo(-4 + step, 0);
  ctx.moveTo(4, -42);
  ctx.lineTo(4 - step, 0);
  ctx.stroke();
  // The yellow oilskin coat — the silhouette that reads across the room.
  ctx.fillStyle = '#e8b93a';
  ctx.beginPath();
  ctx.moveTo(-16, -88);
  ctx.quadraticCurveTo(0, -96, 16, -88);
  ctx.lineTo(22, -40);
  ctx.quadraticCurveTo(0, -32, -22, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9972a';
  ctx.fillRect(-22, -52, 44, 4);
  // Arms, swinging a little with the step.
  ctx.strokeStyle = '#e8b93a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-14, -80);
  ctx.lineTo(-20 + step * 0.4, -52);
  ctx.moveTo(14, -80);
  ctx.lineTo(20 - step * 0.4, -52);
  ctx.stroke();
  // Head, hair in a bun, and the red scarf.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -100, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(0, -104, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-11, -108, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a83a2e';
  ctx.fillRect(-13, -90, 26, 6);
  ctx.restore();
}

function drawCat(ctx, x, y, scale, world) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Her curled body.
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail curled around her.
  ctx.strokeStyle = '#3a3f4a';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(18, 4, 26, 0.3, 2.4);
  ctx.stroke();
  // Head and ears, and eyes that follow the keeper.
  ctx.beginPath();
  ctx.arc(-34, -22, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-50, -34);
  ctx.lineTo(-46, -50);
  ctx.lineTo(-36, -38);
  ctx.moveTo(-22, -38);
  ctx.lineTo(-18, -50);
  ctx.lineTo(-12, -34);
  ctx.fill();
  const lookX = world ? Math.max(-3, Math.min(3, (world.wren.x - x) / 160)) : 0;
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath();
  ctx.arc(-40 + lookX, -22, 3.4, 0, Math.PI * 2);
  ctx.arc(-28 + lookX, -22, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- The sea window, shared by both scenes ---------------------------------

function drawSeaWindow(ctx, x, y, w, h, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2c3550');
  sky.addColorStop(0.6, '#6b6a7d');
  sky.addColorStop(1, '#c98a4b');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Low sun on the water.
  ctx.fillStyle = 'rgba(232,170,90,0.9)';
  ctx.beginPath();
  ctx.arc(x + w * 0.62, y + h * 0.62, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d4a63';
  ctx.fillRect(x, y + h * 0.68, w, h * 0.32);
  ctx.fillStyle = 'rgba(232,170,90,0.35)';
  ctx.fillRect(x + w * 0.5, y + h * 0.68, 50, 4);
  ctx.fillRect(x + w * 0.45, y + h * 0.78, 70, 3);
  // The little boat, far out.
  ctx.fillStyle = '#1d2333';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y + h * 0.74);
  ctx.lineTo(x + w * 0.32, y + h * 0.74);
  ctx.lineTo(x + w * 0.29, y + h * 0.8);
  ctx.lineTo(x + w * 0.23, y + h * 0.8);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x + w * 0.25, y + h * 0.6, 3, 22);
  if (lit) {
    ctx.fillStyle = 'rgba(255,220,130,0.95)';
    ctx.beginPath();
    ctx.arc(x + w * 0.26, y + h * 0.72, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // The frame and its mullions.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function drawCottage(ctx, world) {
  const rand = mulberry32(7);
  // Plank walls and floorboards.
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.SCENE_H);
  wall.addColorStop(0, '#7a5a3c');
  wall.addColorStop(1, '#5d4128');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let x = 0; x < VIEW.W; x += 64) ctx.fillRect(x, 0, 2, 470);
  ctx.fillStyle = '#4c3420';
  ctx.fillRect(0, 470, VIEW.W, 130);
  ctx.fillStyle = 'rgba(255,220,150,0.06)';
  for (let i = 0; i < 40; i++) ctx.fillRect(rand() * VIEW.W, 470 + rand() * 130, 30, 2);
  speckle(ctx, rand, 0, 0, VIEW.W, 470, 120, '#2e1f10', 0.25);

  drawSeaWindow(ctx, 96, 110, 190, 150, world.flags.lampLit);

  // The desk, and the drawer below it.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(300, 210, 230, 130);
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(300, 210, 230, 14);
  ctx.fillStyle = '#54341a';
  ctx.fillRect(330, 330, 170, 90);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 3;
  ctx.strokeRect(330, 330, 170, 90);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(415, 375, 7, 0, Math.PI * 2);
  ctx.fill();
  if (world.flags.drawerOpen) {
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(336, 336, 158, 40);
    ctx.fillStyle = '#e8d9a8';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('empty, save for dust', 348, 360);
  }
  // A chart and a cold mug, left on the desk.
  ctx.fillStyle = '#e8ddc0';
  ctx.save();
  ctx.translate(360, 250);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 90, 60);
  ctx.strokeStyle = '#5a7a9a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, 48);
  ctx.quadraticCurveTo(45, 10, 82, 40);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#a83a2e';
  ctx.fillRect(480, 260, 26, 34);
  ctx.fillStyle = '#7d2a20';
  ctx.fillRect(480, 260, 26, 8);

  // The stove, with its kettle.
  ctx.fillStyle = '#33302e';
  ctx.fillRect(560, 300, 120, 170);
  ctx.fillStyle = '#1f1d1c';
  ctx.fillRect(580, 340, 80, 60);
  // Two teardrop flames in the stove mouth, orange over yellow.
  ctx.fillStyle = '#e8823a';
  ctx.beginPath();
  ctx.moveTo(592, 400);
  ctx.quadraticCurveTo(584, 362, 604, 344);
  ctx.quadraticCurveTo(612, 362, 622, 400);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(624, 400);
  ctx.quadraticCurveTo(618, 368, 636, 352);
  ctx.quadraticCurveTo(644, 368, 652, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(602, 400);
  ctx.quadraticCurveTo(598, 376, 610, 364);
  ctx.quadraticCurveTo(616, 376, 620, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a5f6a';
  ctx.beginPath();
  ctx.arc(620, 285, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(594, 285, 52, 16);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(612, 255, 4, 30);

  // The shelf, and the oil can on it while Wren has not taken it.
  ctx.fillStyle = '#54341a';
  ctx.fillRect(680, 380, 140, 10);
  if (!world.inventory.includes('oil')) {
    ctx.fillStyle = '#8a8f98';
    roundRect(ctx, 715, 310, 52, 66, 8);
    ctx.fill();
    ctx.fillStyle = '#6a6f78';
    ctx.fillRect(728, 296, 26, 16);
    ctx.fillStyle = '#c9972a';
    ctx.fillRect(722, 336, 38, 10);
  }

  // The rug, and the cat curled on it.
  ctx.fillStyle = '#8a3a30';
  ctx.beginPath();
  ctx.ellipse(955, 505, 150, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(955, 505, 120, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  drawCat(ctx, 950, 480, 1, world);

  // The key hook by the door, and the key while it still hangs there.
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(1120, 150, 8, 40);
  if (!world.inventory.includes('key') && !world.flags.drawerOpen) {
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(1124, 205, 12, 0, Math.PI * 2);
    ctx.moveTo(1124, 217);
    ctx.lineTo(1124, 240);
    ctx.stroke();
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(1120, 238, 8, 6);
  }

  // The door to the stairs, with warm light under it.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(1180, 180, 100, 300);
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(1190, 192, 80, 288);
  ctx.fillStyle = 'rgba(255,210,130,0.5)';
  ctx.fillRect(1196, 200, 68, 120);
  ctx.fillStyle = '#d8b25a';
  ctx.beginPath();
  ctx.arc(1262, 340, 6, 0, Math.PI * 2);
  ctx.fill();

  vignette(ctx);
}

function drawLampRoom(ctx, world) {
  const rand = mulberry32(21);
  // Cold stone and brass in the tower.
  const wall = ctx.createLinearGradient(0, 0, 0, VIEW.SCENE_H);
  wall.addColorStop(0, '#3d4454');
  wall.addColorStop(1, '#232833');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = 40; y < 470; y += 56) ctx.fillRect(0, y, VIEW.W, 2);
  ctx.fillStyle = '#1c2029';
  ctx.fillRect(0, 470, VIEW.W, 130);
  speckle(ctx, rand, 0, 0, VIEW.W, 470, 90, '#0e1118', 0.3);

  drawSeaWindow(ctx, 90, 120, 220, 260, world.flags.lampLit);

  // The great lamp: brass housing, glass, and the flame within.
  const cx = 640;
  const lit = world.flags.lampLit;
  if (lit) {
    const sweep = (world.time * 0.45) % (Math.PI * 2);
    const bx = cx + Math.cos(sweep) * 420;
    const by = 260 + Math.sin(sweep) * 90;
    const beam = ctx.createLinearGradient(cx, 260, bx, by);
    beam.addColorStop(0, 'rgba(255,225,140,0.55)');
    beam.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx, 235);
    ctx.lineTo(bx, by - 46);
    ctx.lineTo(bx, by + 46);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(cx, 260, 10, cx, 260, 260);
    glow.addColorStop(0, 'rgba(255,225,140,0.5)');
    glow.addColorStop(1, 'rgba(255,225,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, 0, 520, 520);
  }
  ctx.fillStyle = '#6a5a2a';
  ctx.fillRect(cx - 120, 410, 240, 24);
  ctx.fillStyle = '#8a7a3a';
  ctx.fillRect(cx - 90, 380, 180, 32);
  ctx.fillStyle = lit ? 'rgba(255,240,180,0.9)' : 'rgba(160,180,200,0.35)';
  ctx.beginPath();
  ctx.moveTo(cx - 95, 380);
  ctx.lineTo(cx - 60, 190);
  ctx.lineTo(cx + 60, 190);
  ctx.lineTo(cx + 95, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3f1c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 78, 285);
  ctx.lineTo(cx + 78, 285);
  ctx.moveTo(cx - 60, 190);
  ctx.lineTo(cx + 60, 190);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = '#ffdf7a';
    ctx.beginPath();
    ctx.ellipse(cx, 300, 26, 44, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6c8';
    ctx.beginPath();
    ctx.ellipse(cx, 305, 12, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.flags.lampOiled) {
    ctx.fillStyle = '#c9972a';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('oiled and waiting', cx - 52, 330);
  }
  ctx.fillStyle = '#8a7a3a';
  ctx.beginPath();
  ctx.moveTo(cx - 60, 190);
  ctx.lineTo(cx + 60, 190);
  ctx.lineTo(cx + 40, 150);
  ctx.lineTo(cx - 40, 150);
  ctx.closePath();
  ctx.fill();

  // The shutter crank.
  ctx.fillStyle = '#4a3f1c';
  ctx.fillRect(880, 300, 90, 90);
  ctx.beginPath();
  ctx.arc(925, 345, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#8a7a3a';
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(925, 345);
  const crankAngle = world.flags.shuttersOpen ? 1.2 : world.time * 0.2;
  ctx.lineTo(925 + Math.cos(crankAngle) * 34, 345 + Math.sin(crankAngle) * 34);
  ctx.stroke();
  ctx.fillStyle = '#e8ddc0';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('SHUTTERS', 884, 412);

  // The logbook on its stand.
  ctx.fillStyle = '#54341a';
  ctx.fillRect(270, 450, 90, 10);
  ctx.fillRect(310, 460, 10, 40);
  ctx.save();
  ctx.translate(315, 415);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(0, 0, 110, 60);
  ctx.strokeStyle = '#5a7a9a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(8, 14 + i * 11);
    ctx.lineTo(100 - i * 12, 14 + i * 11);
    ctx.stroke();
  }
  ctx.restore();

  // The stairs back down to the cottage.
  ctx.fillStyle = '#14171f';
  ctx.fillRect(1150, 380, 110, 200);
  ctx.fillStyle = '#2c3242';
  ctx.fillRect(1160, 392, 90, 188);
  ctx.fillStyle = 'rgba(255,210,130,0.35)';
  ctx.fillRect(1166, 400, 78, 90);

  vignette(ctx);
}

// ---- Title screen and ending -------------------------------------------------

function drawTitle(ctx, world) {
  // The lighthouse from outside, at dusk, the sea behind it.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.SCENE_H);
  sky.addColorStop(0, '#1d2438');
  sky.addColorStop(0.55, '#5a5468');
  sky.addColorStop(1, '#c98a4b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
  const rand = mulberry32(99);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.3 + rand() * 0.6;
    ctx.fillRect(rand() * VIEW.W, rand() * 260, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(0, 470, VIEW.W, 130);
  ctx.fillStyle = 'rgba(232,170,90,0.4)';
  ctx.fillRect(0, 470, VIEW.W, 3);
  // The cottage and the tower.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(180, 380, 220, 90);
  ctx.beginPath();
  ctx.moveTo(160, 380);
  ctx.lineTo(290, 320);
  ctx.lineTo(420, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffdf7a';
  ctx.fillRect(240, 420, 30, 30);
  ctx.fillRect(330, 420, 30, 30);
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(880, 180, 120, 290);
  ctx.fillStyle = '#8a3a30';
  ctx.fillRect(870, 160, 140, 26);
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(905, 120, 70, 44);
  ctx.fillStyle = world.time % 2 < 1 ? '#ffdf7a' : '#ffeeb0';
  ctx.beginPath();
  ctx.arc(940, 142, 14, 0, Math.PI * 2);
  ctx.fill();
  // The beam, sweeping slow over the water.
  const sweep = (world.time * 0.3) % (Math.PI * 2);
  const beam = ctx.createLinearGradient(940, 142, 940 + Math.cos(sweep) * 500, 142 + Math.sin(sweep) * 120);
  beam.addColorStop(0, 'rgba(255,225,140,0.35)');
  beam.addColorStop(1, 'rgba(255,225,140,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(940, 130);
  ctx.lineTo(940 + Math.cos(sweep) * 500, 142 + Math.sin(sweep) * 120 - 30);
  ctx.lineTo(940 + Math.cos(sweep) * 500, 142 + Math.sin(sweep) * 120 + 30);
  ctx.closePath();
  ctx.fill();
  vignette(ctx);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,8,18,0.45)';
  roundRect(ctx, 120, 120, 740, 190, 16);
  ctx.fill();
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(GAME_TITLE, 490, 195);
  ctx.fillStyle = '#d8b25a';
  ctx.font = 'italic 25px Georgia, serif';
  ctx.fillText(GAME_SUBTITLE, 490, 240);
  ctx.fillStyle = '#e8ddc0';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Click anywhere to begin your first night as keeper.', 490, 288);
  ctx.textAlign = 'left';
}

function drawWin(ctx, world) {
  // A dim over the scene, then a banner across the top — the lit lamp and
  // its beam stay visible underneath.
  ctx.fillStyle = 'rgba(10,8,18,0.25)';
  ctx.fillRect(0, 0, VIEW.W, VIEW.SCENE_H);
  ctx.fillStyle = 'rgba(10,8,18,0.78)';
  roundRect(ctx, 240, 88, 800, 200, 16);
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  roundRect(ctx, 240, 88, 800, 200, 16);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('The light is lit.', 640, 158);
  ctx.fillStyle = '#d8b25a';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The Merry Meg turns toward home. Grey Gull keeps its watch.', 640, 205);
  ctx.fillStyle = '#e8ddc0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click anywhere to play again.', 640, 252);
  ctx.textAlign = 'left';
}

// ---- Inventory icons ---------------------------------------------------------

function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 56;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(18, 18, 11, 0, Math.PI * 2);
    ctx.moveTo(28, 26);
    ctx.lineTo(44, 42);
    ctx.moveTo(38, 36);
    ctx.lineTo(44, 30);
    ctx.moveTo(42, 40);
    ctx.lineTo(48, 34);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#8a8f98';
    roundRect(ctx, 12, 16, 32, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#6a6f78';
    ctx.fillRect(24, 6, 14, 12);
    ctx.fillStyle = '#c9972a';
    ctx.fillRect(16, 30, 24, 7);
  } else if (id === 'matches') {
    ctx.fillStyle = '#a83a2e';
    roundRect(ctx, 10, 14, 36, 30, 4);
    ctx.fill();
    // Three matchsticks lying across the box.
    ctx.strokeStyle = '#e8d9a8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(15, 24);
    ctx.lineTo(41, 24);
    ctx.moveTo(15, 31);
    ctx.lineTo(41, 31);
    ctx.moveTo(15, 38);
    ctx.lineTo(41, 38);
    ctx.stroke();
    ctx.fillStyle = '#c9972a';
    ctx.beginPath();
    ctx.arc(41, 24, 2.6, 0, Math.PI * 2);
    ctx.arc(41, 31, 2.6, 0, Math.PI * 2);
    ctx.arc(41, 38, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'letter') {
    ctx.fillStyle = '#e8ddc0';
    ctx.fillRect(10, 12, 36, 30);
    ctx.strokeStyle = '#5a7a9a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 22);
    ctx.lineTo(40, 22);
    ctx.moveTo(16, 30);
    ctx.lineTo(34, 30);
    ctx.moveTo(16, 38);
    ctx.lineTo(38, 38);
    ctx.stroke();
    ctx.fillStyle = '#a83a2e';
    ctx.beginPath();
    ctx.arc(38, 14, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ---- HUD: task strip, dialogue bar, pockets ---------------------------------

function drawHUD(ctx, world) {
  // The task strip at the top.
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, 0, VIEW.W, 34);
  ctx.fillStyle = '#d8b25a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('KEEPER\u2019S TASK', 16, 22);
  ctx.fillStyle = '#e8ddc0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(objectiveText(world), 150, 22);
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Tab: show hotspots  ·  Right-click: put an item away', VIEW.W - 16, 22);
  ctx.textAlign = 'left';

  // The dialogue bar.
  ctx.fillStyle = '#1d1712';
  ctx.fillRect(0, VIEW.DIALOGUE_Y, VIEW.W, VIEW.DIALOGUE_H);
  ctx.strokeStyle = '#5d4128';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, VIEW.DIALOGUE_Y + 1, VIEW.W - 2, VIEW.DIALOGUE_H - 2);
  const line = world.dialogue.length > 0 ? world.dialogue[0] : null;
  if (line) {
    ctx.fillStyle = '#d8b25a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`${line.speaker}:`, 18, VIEW.DIALOGUE_Y + 22);
    ctx.fillStyle = '#f2e3c0';
    ctx.font = '17px Georgia, serif';
    ctx.fillText(line.text, 18, VIEW.DIALOGUE_Y + 44);
    if (world.dialogue.length > 1) {
      ctx.fillStyle = '#8a7a5a';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue \u25b8', VIEW.W - 16, VIEW.DIALOGUE_Y + 44);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.fillStyle = '#8a7a5a';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('Click something in the scene \u2014 the desk, the cat, the door \u2014 and see what answers back.', 18, VIEW.DIALOGUE_Y + 32);
  }

  // The pockets strip.
  ctx.fillStyle = '#241c14';
  ctx.fillRect(0, VIEW.INV_Y, VIEW.W, VIEW.INV_H);
  ctx.strokeStyle = '#5d4128';
  ctx.strokeRect(1, VIEW.INV_Y + 1, VIEW.W - 2, VIEW.INV_H - 2);
  ctx.fillStyle = '#d8b25a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('POCKETS', 16, VIEW.INV_Y + 24);
  world.inventory.forEach((id, i) => {
    const x = 110 + i * 96;
    const y = VIEW.INV_Y + 6;
    const selected = world.selected === id;
    ctx.fillStyle = selected ? '#4a3418' : '#33291d';
    roundRect(ctx, x, y, 86, 56, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8b93a' : '#5d4128';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, x, y, 86, 56, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 6, y + 2, 52);
    ctx.fillStyle = '#e8ddc0';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[id].name, x + 43, y + 50);
    ctx.textAlign = 'left';
  });
  if (world.selected) {
    ctx.fillStyle = '#e8b93a';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`Holding: ${ITEM_DEFS[world.selected].name} \u2014 click something to use it, right-click to put it away.`, 110 + world.inventory.length * 96 + 12, VIEW.INV_Y + 38);
  }

  // The cursor label: what the thing under the mouse answers to.
  const hover = world.hover;
  if (hover && hover.label) {
    const label = hover.cursorText
      || (world.selected
        ? `Use ${ITEM_DEFS[world.selected].name} on ${hover.label}`
        : hover.verb || `Look at ${hover.label}`);
    ctx.font = '14px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(VIEW.W - w - 8, hover.mouseX + 14));
    const ly = Math.max(40, hover.mouseY - 34);
    ctx.fillStyle = 'rgba(20,16,12,0.92)';
    roundRect(ctx, lx, ly, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 1;
    roundRect(ctx, lx, ly, w, 26, 6);
    ctx.stroke();
    ctx.fillStyle = '#f2e3c0';
    ctx.fillText(label, lx + 10, ly + 18);
  }
}

// ---- Hotspot glints ----------------------------------------------------------

function drawHotspotGlints(ctx, world) {
  if (world.screen !== 'play') return;
  const pulse = 0.55 + Math.sin(world.time * 3) * 0.25;
  for (const spot of HOTSPOTS[world.scene]) {
    const taken =
      (spot.id === 'keyhook' && (world.inventory.includes('key') || world.flags.drawerOpen)) ||
      (spot.id === 'oilcan' && world.inventory.includes('oil'));
    if (taken) continue;
    const lit = world.showHotspots || world.hover === spot;
    if (!lit) continue;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.font = 'bold 13px Georgia, serif';
    const w = ctx.measureText(spot.label).width + 16;
    ctx.fillStyle = 'rgba(20,16,12,0.9)';
    roundRect(ctx, spot.x + spot.w / 2 - w / 2, spot.y - 26, w, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, spot.x + spot.w / 2, spot.y - 12);
    ctx.textAlign = 'left';
    ctx.restore();
  }
}

// ---- Top level ----------------------------------------------------------------

export function render(ctx, world) {
  ctx.clearRect(0, 0, VIEW.W, VIEW.H);
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  if (world.screen === 'title') {
    drawTitle(ctx, world);
    return;
  }
  if (world.scene === 'cottage') drawCottage(ctx, world);
  else drawLampRoom(ctx, world);
  drawWren(ctx, world);
  drawHotspotGlints(ctx, world);
  drawHUD(ctx, world);
  if (world.screen === 'won') drawWin(ctx, world);
}
