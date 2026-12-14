// Procedural postcard painters. Each scene is drawn from scratch with canvas
// vector shapes in a 560x420 space, flat-illustration style, no image assets.
// paintScene(ctx, levelId, diffs): diffs is a Set of difference ids to switch
// on (empty for the original panel, all of them for the twin). Decorative
// texture uses a seeded generator so both panels match pixel for pixel
// everywhere except the intended differences.

import { PANEL_W, PANEL_H } from './levels.js';

/* ---------- small drawing helpers ---------- */

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function poly(ctx, points, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function gradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function cloud(ctx, x, y, scale, fill = 'rgba(255,255,255,0.92)') {
  ellipse(ctx, x, y, 34 * scale, 15 * scale, fill);
  ellipse(ctx, x - 24 * scale, y + 5 * scale, 24 * scale, 11 * scale, fill);
  ellipse(ctx, x + 26 * scale, y + 5 * scale, 26 * scale, 12 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 9 * scale, 24 * scale, 13 * scale, fill);
}

function bird(ctx, x, y, scale, colour = '#33506e') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.6 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * scale, y, 9 * scale, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * scale, y, 9 * scale, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function pine(ctx, x, baseY, height, dark = '#1f4d3a', light = '#2c6b4f') {
  rect(ctx, x - 3, baseY - 12, 6, 14, '#5b3d26');
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const w = height * (0.52 - i * 0.11);
    const topY = baseY - height + i * height * 0.26;
    const botY = topY + height * 0.42;
    poly(ctx, [[x - w / 2, botY], [x + w / 2, botY], [x, topY]], i % 2 ? light : dark);
  }
}

function windowPane(ctx, x, y, w, h, lit) {
  rect(ctx, x - 2, y - 2, w + 4, h + 4, '#4a3826');
  rect(ctx, x, y, w, h, lit ? '#ffd76a' : '#33506e');
  if (lit) {
    ctx.fillStyle = 'rgba(255, 190, 80, 0.35)';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w * 1.15, 0, Math.PI * 2);
    ctx.fill();
    rect(ctx, x, y, w, h, '#ffd76a');
  }
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#4a3826', 2);
  line(ctx, x, y + h / 2, x + w, y + h / 2, '#4a3826', 2);
}

/* ---------- Level 1: Seaside Harbor ---------- */

function paintHarbor(ctx, diffs) {
  const rand = seeded(1407);
  rect(ctx, 0, 0, PANEL_W, 258, gradient(ctx, 0, 258, [[0, '#7ec8e8'], [0.65, '#bfe6f2'], [1, '#e8f6ec']]));

  // Sun with soft rays, top right.
  circle(ctx, 472, 66, 46, 'rgba(255, 214, 110, 0.35)');
  circle(ctx, 472, 66, 33, '#ffd76a');
  circle(ctx, 472, 66, 27, '#ffe79a');

  cloud(ctx, 130, 58, 1);
  cloud(ctx, 300, 40, 0.75);
  cloud(ctx, 520, 128, 0.65, 'rgba(255,255,255,0.8)');
  cloud(ctx, 210, 108, 0.55, 'rgba(255,255,255,0.75)');

  bird(ctx, 348, 62, 1);
  bird(ctx, 394, 44, 0.8);
  if (!diffs.has('bird-missing')) bird(ctx, 430, 80, 0.95);
  bird(ctx, 250, 84, 0.65);

  // Distant headland and sea.
  poly(ctx, [[0, 252], [120, 214], [250, 244], [330, 252]], '#7fb08a');
  rect(ctx, 0, 252, PANEL_W, PANEL_H - 252, gradient(ctx, 252, PANEL_H, [[0, '#3d9db8'], [1, '#1d6f8e']]));
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i++) {
    const x = rand() * PANEL_W;
    const y = 262 + rand() * 145;
    const w = 8 + rand() * 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y);
    ctx.stroke();
  }
  // Sun glitter path on the water.
  for (let i = 0; i < 16; i++) {
    const y = 262 + i * 9.5;
    const w = 14 + rand() * 30;
    rect(ctx, 472 - w / 2 + (rand() - 0.5) * 26, y, w, 3, 'rgba(255, 220, 130, 0.55)');
  }

  // Lighthouse on its rocks, left.
  poly(ctx, [[28, 330], [62, 296], [128, 296], [164, 330], [150, 348], [44, 348]], '#6d7c8c');
  poly(ctx, [[52, 318], [88, 300], [120, 318], [104, 336], [66, 336]], '#8496a8');
  const towerX = 95;
  poly(ctx, [[towerX - 24, 300], [towerX + 24, 300], [towerX + 17, 128], [towerX - 17, 128]], '#f7f2e4');
  const stripe = diffs.has('lighthouse-stripe') ? '#1f9e94' : '#e0483e';
  poly(ctx, [[towerX - 22.5, 262], [towerX + 22.5, 262], [towerX + 21, 226], [towerX - 21, 226]], '#e0483e');
  poly(ctx, [[towerX - 20, 206], [towerX + 20, 206], [towerX + 18.6, 170], [towerX - 18.6, 170]], stripe);
  rect(ctx, towerX - 21, 116, 42, 12, '#33506e');
  rect(ctx, towerX - 13, 92, 26, 24, '#ffd76a');
  line(ctx, towerX, 92, towerX, 116, '#33506e', 3);
  poly(ctx, [[towerX - 19, 92], [towerX + 19, 92], [towerX, 68]], '#c73e35');
  circle(ctx, towerX, 66, 4, '#33506e');
  roundRect(ctx, towerX - 7, 268, 14, 32, 6, '#5b3d26');
  windowPane(ctx, towerX - 6, 140, 12, 16, false);

  // Shore houses, right.
  poly(ctx, [[392, 420], [392, 306], [448, 282], [560, 292], [560, 420]], '#8fbf7f');
  const houses = [
    { x: 408, y: 238, w: 58, h: 52, wall: '#fdf3d8', roof: '#c75b39' },
    { x: 470, y: 224, w: 66, h: 64, wall: '#f6dfc0', roof: '#8a5a8e' },
    { x: 522, y: 252, w: 38, h: 40, wall: '#e8f0f7', roof: '#3d7ea6' },
  ];
  for (const h of houses) {
    rect(ctx, h.x, h.y, h.w, h.h, h.wall);
    poly(ctx, [[h.x - 5, h.y], [h.x + h.w + 5, h.y], [h.x + h.w / 2, h.y - 26]], h.roof);
  }
  windowPane(ctx, 420, 252, 14, 18, true);
  windowPane(ctx, 442, 252, 14, 18, false);
  windowPane(ctx, 484, 240, 15, 19, false);
  windowPane(ctx, 510, 240, 15, 19, true);
  // The window that lights up only in the twin.
  windowPane(ctx, 471, 240, 14, 18, diffs.has('house-window-lit'));
  roundRect(ctx, 496, 262, 15, 26, 6, '#6b4a2f');
  pine(ctx, 402, 306, 62);
  pine(ctx, 548, 312, 74);
  for (let i = 0; i < 26; i++) {
    circle(ctx, 398 + rand() * 156, 306 + rand() * 96, 2.4, ['#ff8fab', '#ffd76a', '#ffffff'][i % 3]);
  }

  // Sailboat, centre.
  const boatX = 272;
  line(ctx, boatX, 300, boatX, 196, '#5b3d26', 4);
  poly(ctx, [[boatX + 4, 202], [boatX + 4, 292], [boatX + 56, 292]], '#ffffff');
  poly(ctx, [[boatX - 4, 214], [boatX - 4, 292], [boatX - 42, 292]], '#f2e3c2');
  poly(ctx, [[boatX + 4, 238], [boatX + 4, 262], [boatX + 34, 262]], '#7ec8e8');
  if (!diffs.has('boat-flag')) {
    poly(ctx, [[boatX, 196], [boatX + 30, 204], [boatX, 213]], '#e0483e');
  }
  poly(ctx, [[boatX - 58, 300], [boatX + 62, 300], [boatX + 44, 326], [boatX - 40, 326]], '#a84a32');
  rect(ctx, boatX - 58, 296, 120, 8, '#c75b39');
  circle(ctx, boatX - 24, 312, 6, '#f7f2e4');
  circle(ctx, boatX + 2, 312, 6, '#f7f2e4');
  circle(ctx, boatX + 28, 312, 6, '#f7f2e4');
  ellipse(ctx, boatX, 334, 66, 7, 'rgba(255,255,255,0.35)');

  // Small rowboat, far right on the water.
  poly(ctx, [[452, 338], [508, 338], [496, 354], [464, 354]], '#3d7ea6');
  line(ctx, 480, 338, 496, 322, '#5b3d26', 3);

  // Pier, bottom centre-left, with its number sign.
  for (let i = 0; i < 6; i++) rect(ctx, 148 + i * 34, 356, 30, 10, i % 2 ? '#9a6b43' : '#a97a4e');
  for (const px of [156, 220, 284, 340]) rect(ctx, px, 362, 9, 40, '#6b4a2f');
  rect(ctx, 348, 322, 7, 38, '#6b4a2f');
  roundRect(ctx, 326, 300, 52, 30, 5, '#fdf3d8');
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(326, 300, 52, 30);
  ctx.fillStyle = '#33506e';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(diffs.has('pier-number') ? 'PIER 8' : 'PIER 3', 352, 321);

  // Seagull standing on a post.
  rect(ctx, 146, 330, 8, 34, '#6b4a2f');
  ellipse(ctx, 150, 320, 15, 10, '#ffffff');
  circle(ctx, 163, 312, 7.5, '#ffffff');
  poly(ctx, [[169, 312], [180, 315], [169, 318]], '#ffb340');
  circle(ctx, 165, 311, 1.8, '#24344d');
  poly(ctx, [[138, 318], [124, 310], [136, 326]], '#c9d8ea');
  line(ctx, 148, 329, 148, 334, '#ffb340', 2.5);
  line(ctx, 154, 329, 154, 334, '#ffb340', 2.5);

  // Buoy.
  const buoyColour = diffs.has('buoy-colour') ? '#2fae5f' : '#e0483e';
  poly(ctx, [[160, 378], [190, 378], [182, 350], [168, 350]], buoyColour);
  rect(ctx, 164, 362, 22, 7, '#ffffff');
  circle(ctx, 175, 346, 6, buoyColour);
  ellipse(ctx, 175, 382, 26, 5, 'rgba(255,255,255,0.4)');

  // Jumping fish and its splash.
  if (!diffs.has('fish-missing')) {
    ctx.save();
    ctx.translate(366, 350);
    ctx.rotate(-0.5);
    ellipse(ctx, 0, 0, 20, 9, '#ffb340');
    poly(ctx, [[-18, 0], [-32, -10], [-32, 10]], '#e07f2e');
    circle(ctx, 11, -2, 2.6, '#24344d');
    ctx.restore();
    for (const [dx, dy] of [[-14, 18], [0, 24], [14, 18]]) {
      circle(ctx, 366 + dx, 350 + dy, 3, 'rgba(255,255,255,0.85)');
    }
  }
  ellipse(ctx, 366, 378, 30, 5, 'rgba(255,255,255,0.35)');
}

/* ---------- Level 2: Mountain Cabin ---------- */

function paintCabin(ctx, diffs) {
  const rand = seeded(9021);
  rect(ctx, 0, 0, PANEL_W, 300, gradient(ctx, 0, 300, [[0, '#2b3a67'], [0.55, '#6a5a8e'], [1, '#e8977a']]));

  // Stars.
  for (let i = 0; i < 70; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * 190;
    circle(ctx, x, y, rand() * 1.6 + 0.6, `rgba(255,255,255,${0.35 + rand() * 0.6})`);
  }
  // The brightest star (a difference when missing).
  if (!diffs.has('big-star-missing')) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    const [sx, sy] = [118, 58];
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const rad = i % 2 ? 5 : 15;
      const px = sx + Math.cos(angle) * rad;
      const py = sy + Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Moon: full in the original, crescent in the twin.
  circle(ctx, 482, 64, 40, 'rgba(255, 243, 196, 0.22)');
  circle(ctx, 482, 64, 27, '#fdf3d8');
  circle(ctx, 472, 56, 5, '#e8dcc0');
  circle(ctx, 492, 74, 4, '#e8dcc0');
  circle(ctx, 488, 50, 3, '#e8dcc0');
  if (diffs.has('moon-crescent')) circle(ctx, 498, 54, 24, '#39477a');

  // Mountain ranges with snowcaps.
  poly(ctx, [[-20, 300], [110, 130], [240, 300]], '#4a5a86');
  poly(ctx, [[110, 130], [82, 172], [98, 164], [112, 178], [126, 162], [140, 174]], '#f4f7fb');
  poly(ctx, [[150, 300], [330, 105], [500, 300]], '#3c4c78');
  poly(ctx, [[330, 105], [296, 152], [316, 142], [332, 158], [348, 140], [366, 154]], '#f4f7fb');
  poly(ctx, [[380, 300], [500, 168], [580, 300]], '#4a5a86');
  poly(ctx, [[500, 168], [478, 198], [492, 192], [502, 204], [514, 190], [524, 200]], '#eef3fa');

  // Snowy ground.
  rect(ctx, 0, 296, PANEL_W, PANEL_H - 296, gradient(ctx, 296, PANEL_H, [[0, '#eef3fa'], [1, '#cfdff2']]));
  ellipse(ctx, 120, 352, 150, 26, 'rgba(255,255,255,0.65)');
  ellipse(ctx, 450, 392, 170, 30, 'rgba(255,255,255,0.55)');
  for (let i = 0; i < 90; i++) {
    circle(ctx, rand() * PANEL_W, 300 + rand() * 116, 1.4, 'rgba(255,255,255,0.9)');
  }

  // Pine forest edges.
  pine(ctx, 26, 330, 120, '#173d2e', '#21543f');
  if (!diffs.has('pine-missing')) pine(ctx, 68, 322, 96, '#1f4d3a', '#2c6b4f');
  pine(ctx, 108, 334, 76, '#173d2e', '#21543f');
  pine(ctx, 528, 336, 116, '#173d2e', '#21543f');
  pine(ctx, 492, 326, 82, '#1f4d3a', '#2c6b4f');
  // Snow dusting on the pines.
  for (const [x, y] of [[26, 238], [108, 276], [528, 244], [492, 264]]) {
    ellipse(ctx, x, y, 13, 4.5, 'rgba(255,255,255,0.85)');
  }

  // Cabin: log walls, snowy roof, chimney.
  const cabinX = 168;
  const cabinY = 232;
  rect(ctx, cabinX, cabinY, 180, 104, '#8a5a36');
  for (let i = 0; i < 6; i++) {
    rect(ctx, cabinX, cabinY + 8 + i * 17, 180, 3, 'rgba(70, 42, 20, 0.45)');
    circle(ctx, cabinX + 4, cabinY + 12 + i * 17, 4, '#6b4426');
    circle(ctx, cabinX + 176, cabinY + 12 + i * 17, 4, '#6b4426');
  }
  poly(ctx, [[cabinX - 22, cabinY + 6], [cabinX + 202, cabinY + 6], [cabinX + 90, cabinY - 62]], '#6b3f2a');
  poly(ctx, [[cabinX - 22, cabinY + 6], [cabinX + 202, cabinY + 6], [cabinX + 90, cabinY - 62]], 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#f4f7fb';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cabinX - 16, cabinY + 2);
  ctx.lineTo(cabinX + 90, cabinY - 58);
  ctx.lineTo(cabinX + 196, cabinY + 2);
  ctx.stroke();
  rect(ctx, 246, 158, 24, 44, '#7a4a3a');
  rect(ctx, 242, 150, 32, 12, '#f4f7fb');
  if (!diffs.has('smoke-missing')) {
    circle(ctx, 258, 136, 11, 'rgba(244,247,251,0.9)');
    circle(ctx, 268, 118, 15, 'rgba(244,247,251,0.75)');
    circle(ctx, 284, 98, 19, 'rgba(244,247,251,0.55)');
    circle(ctx, 306, 80, 23, 'rgba(244,247,251,0.35)');
  }
  // Door, wreath, windows (one goes dark in the twin).
  roundRect(ctx, 286, 272, 38, 64, 8, '#5b3d26');
  circle(ctx, 316, 306, 3.5, '#ffd76a');
  ctx.strokeStyle = '#2c6b4f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(305, 292, 11, 0, Math.PI * 2);
  ctx.stroke();
  circle(ctx, 305, 281, 3.4, '#e0483e');
  circle(ctx, 295, 298, 3.4, '#e0483e');
  circle(ctx, 315, 298, 3.4, '#e0483e');
  windowPane(ctx, 198, 258, 28, 30, !diffs.has('cabin-window-dark'));
  windowPane(ctx, 258, 258, 22, 26, true);
  // Warm light spilling from the door onto the snow.
  poly(ctx, [[286, 336], [324, 336], [344, 372], [268, 372]], 'rgba(255, 205, 110, 0.35)');

  // Woodpile and lantern post.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
      circle(ctx, 140 + i * 15 + row * 7, 330 - row * 13, 7, '#a97a4e');
      circle(ctx, 140 + i * 15 + row * 7, 330 - row * 13, 3.4, '#c9a06b');
    }
  }
  rect(ctx, 352, 292, 6, 48, '#4a3826');
  roundRect(ctx, 343, 268, 24, 28, 5, '#33506e');
  rect(ctx, 348, 273, 14, 18, '#ffd76a');
  circle(ctx, 355, 282, 22, 'rgba(255, 205, 110, 0.28)');
  rect(ctx, 348, 273, 14, 18, '#ffd76a');

  // Snowman with a scarf that changes colour.
  circle(ctx, 450, 348, 30, '#ffffff');
  circle(ctx, 450, 306, 21, '#ffffff');
  circle(ctx, 450, 274, 15, '#ffffff');
  circle(ctx, 445, 270, 2.2, '#24344d');
  circle(ctx, 456, 270, 2.2, '#24344d');
  poly(ctx, [[450, 274], [468, 278], [450, 280]], '#e07f2e');
  circle(ctx, 450, 304, 2.6, '#24344d');
  circle(ctx, 450, 318, 2.6, '#24344d');
  line(ctx, 432, 306, 404, 288, '#6b4426', 4);
  line(ctx, 468, 306, 494, 290, '#6b4426', 4);
  const scarf = diffs.has('scarf-colour') ? '#3d7ea6' : '#e0483e';
  roundRect(ctx, 434, 284, 33, 11, 5, scarf);
  roundRect(ctx, 458, 292, 11, 26, 4, scarf);
  rect(ctx, 436, 252, 28, 8, '#33506e');
  rect(ctx, 442, 232, 17, 22, '#33506e');
  rect(ctx, 442, 246, 17, 6, '#e0483e');

  // Sled, repainted in the twin.
  const sled = diffs.has('sled-colour') ? '#2fae5f' : '#c73e35';
  ctx.strokeStyle = sled;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(338, 374);
  ctx.lineTo(402, 374);
  ctx.quadraticCurveTo(416, 374, 414, 360);
  ctx.stroke();
  for (let i = 0; i < 4; i++) rect(ctx, 344 + i * 15, 352, 11, 6, sled);
  rect(ctx, 348, 358, 5, 14, '#6b4426');
  rect(ctx, 392, 358, 5, 14, '#6b4426');

  // Rabbit in the snow.
  if (!diffs.has('rabbit-missing')) {
    ellipse(ctx, 96, 362, 17, 12, '#f4f7fb');
    circle(ctx, 110, 352, 9, '#f4f7fb');
    ellipse(ctx, 106, 334, 4, 13, '#f4f7fb');
    ellipse(ctx, 115, 335, 4, 12, '#f4f7fb');
    ellipse(ctx, 106, 336, 2, 8, '#ffb3c2');
    ellipse(ctx, 115, 337, 2, 7, '#ffb3c2');
    circle(ctx, 113, 351, 1.9, '#24344d');
    circle(ctx, 119, 355, 2, '#ff8fab');
    circle(ctx, 80, 356, 5.5, '#ffffff');
  }
  // Footprints trailing away.
  for (let i = 0; i < 5; i++) {
    ellipse(ctx, 128 + i * 22, 384 + (i % 2) * 7, 6, 3.4, 'rgba(160, 185, 215, 0.8)');
  }
}

/* ---------- Level 3: Dusk Market ---------- */

function stall(ctx, x, y, w, awningA, awningB, goods) {
  // Counter and posts.
  rect(ctx, x, y + 52, w, 46, '#7a4a2f');
  rect(ctx, x - 4, y + 46, w + 8, 10, '#9a6b43');
  rect(ctx, x + 4, y - 6, 6, 56, '#5b3d26');
  rect(ctx, x + w - 10, y - 6, 6, 56, '#5b3d26');
  // Striped awning with a scalloped edge.
  const stripes = 6;
  for (let i = 0; i < stripes; i++) {
    const sx = x - 8 + (i * (w + 16)) / stripes;
    const sw = (w + 16) / stripes;
    poly(ctx, [[sx, y - 34], [sx + sw, y - 34], [sx + sw + 4, y - 2], [sx - 4, y - 2]], i % 2 ? awningB : awningA);
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.beginPath();
    ctx.arc(sx + sw / 2, y - 2, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  goods(ctx, x, y);
}

function paintMarket(ctx, diffs) {
  const rand = seeded(5511);
  rect(ctx, 0, 0, PANEL_W, 300, gradient(ctx, 0, 300, [[0, '#232c52'], [0.6, '#5a4470'], [1, '#d97b5c']]));
  for (let i = 0; i < 46; i++) {
    circle(ctx, rand() * PANEL_W, rand() * 130, rand() * 1.4 + 0.5, `rgba(255,255,255,${0.3 + rand() * 0.6})`);
  }
  circle(ctx, 60, 52, 30, 'rgba(255, 243, 196, 0.18)');
  circle(ctx, 60, 52, 20, '#fdf3d8');
  circle(ctx, 70, 46, 17, '#2c3560');

  // Buildings behind the stalls.
  const buildings = [
    { x: 8, y: 128, w: 104, h: 190, wall: '#7a4a5e', roof: '#4a2f42' },
    { x: 118, y: 104, w: 96, h: 214, wall: '#8a5a44', roof: '#54382a' },
    { x: 342, y: 112, w: 100, h: 206, wall: '#5e5a7a', roof: '#3c3a54' },
    { x: 448, y: 136, w: 104, h: 182, wall: '#7a5a3a', roof: '#4c3826' },
  ];
  for (const b of buildings) {
    rect(ctx, b.x, b.y, b.w, b.h, b.wall);
    poly(ctx, [[b.x - 6, b.y], [b.x + b.w + 6, b.y], [b.x + b.w / 2, b.y - 30]], b.roof);
  }
  // Windows: a seeded pattern, identical on both panels...
  const litPattern = [true, false, true, false, false, true, true, false, false, true, false, true];
  let wi = 0;
  for (const b of buildings) {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const wx = b.x + 16 + col * (b.w - 48);
        const wy = b.y + 22 + row * 52;
        if (b.x === 8 && row === 0 && col === 1) {
          // ...except this one, dark in the original, lit in the twin.
          windowPane(ctx, wx, wy, 20, 28, diffs.has('window-lit'));
        } else {
          windowPane(ctx, wx, wy, 20, 28, litPattern[wi % litPattern.length]);
        }
        wi++;
      }
    }
  }

  // Clock tower, centre.
  rect(ctx, 252, 128, 56, 190, '#a97a5e');
  poly(ctx, [[244, 128], [316, 128], [280, 76]], '#3c3a54');
  circle(ctx, 280, 62, 5, '#ffd76a');
  circle(ctx, 280, 156, 24, '#fdf3d8');
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(280, 156, 24, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 280 + Math.cos(a) * 19, 156 + Math.sin(a) * 19, 280 + Math.cos(a) * 22, 156 + Math.sin(a) * 22, '#4a3826', 2);
  }
  // Hands: six o'clock in the original, half past seven in the twin.
  if (diffs.has('clock-hands')) {
    line(ctx, 280, 156, 269, 144, '#24344d', 4);
    line(ctx, 280, 156, 280, 174, '#24344d', 3);
  } else {
    line(ctx, 280, 156, 280, 142, '#24344d', 4);
    line(ctx, 280, 156, 280, 174, '#24344d', 3);
  }
  circle(ctx, 280, 156, 3.4, '#c73e35');
  roundRect(ctx, 266, 262, 28, 56, 12, '#4a3826');

  // Bakery sign under the clock (with a typo in the twin).
  roundRect(ctx, 238, 196, 84, 30, 6, '#fdf3d8');
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(238, 196, 84, 30);
  ctx.fillStyle = '#8a4a2f';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(diffs.has('bakery-sign') ? 'BAKFRY' : 'BAKERY', 280, 218);
  // Loaves in the bakery window.
  rect(ctx, 240, 234, 80, 26, '#ffd76a');
  for (let i = 0; i < 4; i++) ellipse(ctx, 254 + i * 19, 250, 8, 5.5, '#c97e3d');

  // Cat on the right-hand roof.
  if (!diffs.has('cat-missing')) {
    ellipse(ctx, 456, 128, 17, 10, '#2e2a3a');
    circle(ctx, 471, 120, 8.5, '#2e2a3a');
    poly(ctx, [[465, 114], [463, 104], [470, 111]], '#2e2a3a');
    poly(ctx, [[474, 113], [476, 103], [480, 112]], '#2e2a3a');
    circle(ctx, 474, 120, 1.7, '#ffd76a');
    ctx.strokeStyle = '#2e2a3a';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(441, 126);
    ctx.quadraticCurveTo(428, 116, 432, 100);
    ctx.stroke();
  }

  // Cobbled street.
  rect(ctx, 0, 318, PANEL_W, PANEL_H - 318, gradient(ctx, 318, PANEL_H, [[0, '#4a4258'], [1, '#332e42']]));
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = 334 + row * 22;
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.ellipse(34 + i * 62 + (row % 2) * 30, y, 28, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ellipse(ctx, 280, 330, 210, 16, 'rgba(255, 190, 110, 0.16)');

  // Festoon string lights across the street.
  const festoon = (x0, y0, x1, y1, sag, bulbOffset) => {
    ctx.strokeStyle = 'rgba(20,16,30,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag, x1, y1);
    ctx.stroke();
    const bulbs = 9;
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (Math.max(y0, y1) + sag) + t * t * y1;
      if (diffs.has('bulb-missing') && bulbOffset + i === 6) continue;
      const colour = ['#ffd76a', '#ff8fab', '#8ad6ff', '#a8e063'][(bulbOffset + i) % 4];
      circle(ctx, bx, by + 7, 9, 'rgba(255, 215, 120, 0.28)');
      circle(ctx, bx, by + 7, 4.6, colour);
      rect(ctx, bx - 2, by - 1, 4, 5, '#2e2a3a');
    }
  };
  festoon(6, 78, 280, 66, 56, 0);
  festoon(280, 66, 554, 84, 56, 9);

  // Left stall: fruit. Awning stripes change colour in the twin.
  const awningA = diffs.has('awning-colour') ? '#1f9e94' : '#e0483e';
  stall(ctx, 34, 268, 150, awningA, '#fdf3d8', (c, x, y) => {
    // Crates of fruit on the counter.
    const fruit = diffs.has('fruit-colour') ? '#7ec850' : '#ff9a3d';
    for (const [cx, colour] of [[x + 16, fruit], [x + 62, '#e0483e'], [x + 108, '#ffd76a']]) {
      rect(c, cx, y + 30, 38, 18, '#8a5a36');
      for (let i = 0; i < 5; i++) circle(c, cx + 7 + i * 7.5, y + 29 - (i % 2) * 5, 6, colour);
    }
    // Hanging scale.
    line(c, x + 128, y - 2, x + 128, y + 16, '#2e2a3a', 2);
    ellipse(c, x + 128, y + 20, 13, 4.5, '#c9a06b');
  });

  // Right stall: pottery and bread.
  stall(ctx, 376, 268, 150, '#3d7ea6', '#fdf3d8', (c, x, y) => {
    const pots = ['#c75b39', '#8a5a8e', '#2c8a6b', '#d9a441'];
    pots.forEach((colour, i) => {
      const px = x + 22 + i * 34;
      ellipse(c, px, y + 36, 12, 13, colour);
      rect(c, px - 5, y + 18, 10, 8, colour);
    });
    for (let i = 0; i < 3; i++) ellipse(c, x + 30 + i * 40, y + 52, 15, 7, '#e0aa5e');
  });

  // Bicycle leaning by the right stall; its basket flowers vanish in the twin.
  const bikeX = 404;
  const bikeY = 372;
  ctx.strokeStyle = '#24344d';
  ctx.lineWidth = 3.4;
  for (const wx of [bikeX - 26, bikeX + 30]) {
    ctx.beginPath();
    ctx.arc(wx, bikeY, 17, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      line(ctx, wx - Math.cos(a) * 16, bikeY - Math.sin(a) * 16, wx + Math.cos(a) * 16, bikeY + Math.sin(a) * 16, 'rgba(36,52,77,0.55)', 1.6);
    }
  }
  line(ctx, bikeX - 26, bikeY, bikeX - 2, bikeY - 26, '#c73e35', 4);
  line(ctx, bikeX - 2, bikeY - 26, bikeX + 24, bikeY - 24, '#c73e35', 4);
  line(ctx, bikeX + 24, bikeY - 24, bikeX + 30, bikeY, '#c73e35', 4);
  line(ctx, bikeX - 2, bikeY - 26, bikeX + 2, bikeY, '#c73e35', 4);
  line(ctx, bikeX - 10, bikeY - 30, bikeX + 2, bikeY - 30, '#24344d', 4.5);
  line(ctx, bikeX + 24, bikeY - 24, bikeX + 20, bikeY - 36, '#24344d', 3.4);
  // Basket at the handlebars (difference point is its flowers).
  poly(ctx, [[404, 330], [432, 330], [427, 350], [409, 350]], '#a97a4e');
  if (!diffs.has('basket-flowers')) {
    for (const [fx, fy, colour] of [[410, 326, '#ff8fab'], [418, 320, '#ffd76a'], [426, 326, '#ff6b6b'], [418, 330, '#c39bd3']]) {
      circle(ctx, fx, fy, 5.5, colour);
      circle(ctx, fx, fy, 2, '#fff3d6');
    }
    ellipse(ctx, 406, 332, 6, 3.4, '#2c8a6b');
    ellipse(ctx, 430, 332, 6, 3.4, '#2c8a6b');
  }

  // Paper lantern on a pole, far right; changes colour in the twin.
  rect(ctx, 516, 238, 5, 110, '#4a3826');
  line(ctx, 518, 240, 518, 252, '#2e2a3a', 2.4);
  const lantern = diffs.has('lantern-colour') ? '#ff8fab' : '#ffb340';
  circle(ctx, 518, 270, 30, 'rgba(255, 190, 110, 0.25)');
  ellipse(ctx, 518, 270, 17, 20, lantern);
  ctx.strokeStyle = 'rgba(120, 60, 20, 0.5)';
  ctx.lineWidth = 1.8;
  for (const dx of [-11, -5.5, 0, 5.5, 11]) {
    ctx.beginPath();
    ctx.ellipse(518, 270, Math.abs(dx) + 2, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rect(ctx, 510, 248, 16, 5, '#c73e35');
  rect(ctx, 510, 287, 16, 5, '#c73e35');
  line(ctx, 518, 292, 518, 306, '#c73e35', 2.4);

  // Crates and a barrel in the foreground.
  rect(ctx, 52, 372, 44, 34, '#8a5a36');
  line(ctx, 52, 372, 96, 406, '#6b4426', 3);
  line(ctx, 96, 372, 52, 406, '#6b4426', 3);
  ellipse(ctx, 250, 388, 20, 24, '#7a4a2f');
  rect(ctx, 230, 374, 40, 5, '#4a3826');
  rect(ctx, 230, 398, 40, 5, '#4a3826');
}

/* ---------- dispatch ---------- */

const PAINTERS = { harbor: paintHarbor, cabin: paintCabin, market: paintMarket };

export function paintScene(ctx, levelId, diffs) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  PAINTERS[levelId](ctx, diffs);
}
