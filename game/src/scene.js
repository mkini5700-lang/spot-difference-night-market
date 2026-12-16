// scene.js — paints one night-market panel procedurally on canvas.
// The original and the twin run the exact same painting code; the twin only flips the
// level's named differences, so the two pictures match everywhere a difference is not.
import { SCENE_W, SCENE_H } from './levels.js';

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function line(ctx, x1, y1, x2, y2, colour, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

function drawSky(ctx, level, alt, t) {
  const p = level.palette;
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, p.skyTop); g.addColorStop(0.45, p.skyMid);
  g.addColorStop(0.68, p.horizon); g.addColorStop(0.72, '#4a2c33'); g.addColorStop(1, '#241a2e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const rnd = seeded(20261216);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * SCENE_W, y = rnd() * 300, r = 0.7 + rnd() * 1.7;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.001 + i * 1.7));
    ctx.save(); ctx.globalAlpha = tw * (y > 210 ? 0.35 : 0.95);
    circle(ctx, x, y, r, '#ffeecb'); ctx.restore();
  }
  if (alt('bright-star')) {
    glow(ctx, 116, 72, 46, 'rgba(255,236,170,0.85)', 0.8);
    ctx.save(); ctx.translate(116, 72); ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4, rad = i % 2 ? 6 : 20;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // The moon: a crescent in the original, full-faced in the twin when that difference hides.
  glow(ctx, 682, 84, 92, 'rgba(255,230,170,0.55)', 0.75);
  ctx.save();
  if (!alt('moon')) {
    // Crescent by even-odd clip: the sky and its glow show through the bite.
    ctx.beginPath();
    ctx.arc(682, 84, 36, 0, Math.PI * 2);
    ctx.arc(660, 72, 32, 0, Math.PI * 2);
    ctx.clip('evenodd');
  }
  circle(ctx, 682, 84, 36, '#f7e3ae');
  circle(ctx, 668, 72, 6, '#e8cf96'); circle(ctx, 694, 96, 8, '#ecd49c'); circle(ctx, 700, 66, 4, '#e8cf96');
  ctx.restore();
}

function drawLandmark(ctx, level, alt) {
  ctx.save(); ctx.fillStyle = 'rgba(18,16,44,0.88)';
  if (level.landmark === 'pagoda') {
    ctx.fillRect(292, 150, 16, 120);
    for (const [y, w] of [[138, 92], [176, 76], [212, 60]]) {
      ctx.beginPath(); ctx.moveTo(300 - w / 2, y + 16); ctx.lineTo(300, y - 14); ctx.lineTo(300 + w / 2, y + 16);
      ctx.quadraticCurveTo(300, y + 4, 300 - w / 2, y + 16); ctx.fill();
    }
    line(ctx, 300, 112, 300, 128, 'rgba(18,16,44,0.95)', 4);
    circle(ctx, 300, 108, 5, '#f2b04a');
  } else if (level.landmark === 'wheel') {
    ctx.strokeStyle = 'rgba(20,18,50,0.9)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(150, 148, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      line(ctx, 150, 148, 150 + Math.cos(a) * 86, 148 + Math.sin(a) * 86, 'rgba(20,18,50,0.85)', 3);
      circle(ctx, 150 + Math.cos(a) * 86, 148 + Math.sin(a) * 86, 9, i % 2 ? '#c8433c' : '#e8a33d');
    }
    line(ctx, 150, 148, 112, 268, 'rgba(20,18,50,0.95)', 8);
    line(ctx, 150, 148, 188, 268, 'rgba(20,18,50,0.95)', 8);
  } else if (level.landmark === 'harbor') {
    for (const [x, h] of [[96, 150], [150, 190], [656, 165]]) {
      line(ctx, x, 268, x, 268 - h, 'rgba(14,20,44,0.95)', 5);
      ctx.beginPath(); ctx.moveTo(x, 268 - h); ctx.lineTo(x + 44, 250); ctx.lineTo(x, 250); ctx.closePath();
      ctx.fillStyle = 'rgba(240,220,190,0.28)'; ctx.fill();
      ctx.fillStyle = 'rgba(18,16,44,0.88)';
    }
    ctx.beginPath(); ctx.moveTo(52, 268); ctx.lineTo(210, 268); ctx.lineTo(188, 290); ctx.lineTo(76, 290); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillRect(238, 150, 18, 130); ctx.fillRect(544, 150, 18, 130);
    ctx.beginPath(); ctx.moveTo(226, 156); ctx.quadraticCurveTo(400, 84, 574, 156);
    ctx.lineTo(574, 176); ctx.quadraticCurveTo(400, 108, 226, 176); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 7; i++) circle(ctx, 270 + i * 43, 140 - Math.sin((i / 6) * Math.PI) * 26, 7, i % 2 ? '#e8a33d' : '#c8433c');
  }
  ctx.restore();
  // Distant rooftops and the one window that can go dark.
  ctx.fillStyle = 'rgba(24,20,52,0.92)';
  ctx.beginPath();
  ctx.moveTo(0, 292); ctx.lineTo(70, 252); ctx.lineTo(150, 292); ctx.lineTo(240, 258); ctx.lineTo(330, 292);
  ctx.lineTo(470, 254); ctx.lineTo(580, 292); ctx.lineTo(680, 256); ctx.lineTo(800, 292); ctx.lineTo(800, 330); ctx.lineTo(0, 330);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(28,24,60,0.96)'; ctx.fillRect(690, 168, 52, 126);
  ctx.beginPath(); ctx.moveTo(682, 170); ctx.lineTo(716, 140); ctx.lineTo(750, 170); ctx.closePath(); ctx.fill();
  rr(ctx, 704, 184, 24, 30, 3, alt('window-lit') ? '#232044' : '#ffca6a');
  if (!alt('window-lit')) glow(ctx, 716, 199, 42, 'rgba(255,190,90,0.7)', 0.55);
  line(ctx, 716, 184, 716, 214, 'rgba(60,40,30,0.8)', 3);
  for (const [x, y] of [[88, 276], [392, 272], [716, 274], [286, 282]]) rr(ctx, x, y, 14, 18, 2, 'rgba(255,196,105,0.85)');
}

const STRING_A = [[-10, 84], [70, 110], [155, 124], [238, 116], [322, 92], [400, 66]];
const STRING_B = [[400, 66], [482, 94], [562, 118], [642, 124], [724, 106], [810, 78]];
const BULB_COLOURS = ['#ffb84d', '#ff7a5c', '#ffd98a', '#7ad3c3', '#ff9ec4', '#ffb84d'];

function drawStringLights(ctx, alt, t) {
  for (const pts of [STRING_A, STRING_B]) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.strokeStyle = 'rgba(12,10,30,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    pts.slice(1, -1).forEach(([x, y], i) => {
      const dark = alt('bulb-dark') && x === 238 && y === 116;
      line(ctx, x, y, x, y + 9, 'rgba(12,10,30,0.9)', 2.5);
      if (dark) { circle(ctx, x, y + 17, 7, '#3a3550'); return; }
      const flicker = 0.82 + 0.18 * Math.sin(t * 0.004 + x);
      glow(ctx, x, y + 17, 30, 'rgba(255,190,100,0.65)', 0.5 * flicker);
      circle(ctx, x, y + 17, 7.5, BULB_COLOURS[(i + (pts === STRING_B ? 3 : 0)) % BULB_COLOURS.length]);
      circle(ctx, x - 2, y + 14, 2.2, 'rgba(255,255,240,0.9)');
    });
  }
  // Bunting under the right string; its middle flag can swap colour.
  const flags = ['#c8433c', '#e8a33d', '#1f7a72', '#b8325f', '#e8a33d', '#1f7a72'];
  ctx.beginPath(); ctx.moveTo(438, 128); ctx.quadraticCurveTo(524, 164, 614, 128);
  ctx.strokeStyle = 'rgba(12,10,30,0.8)'; ctx.lineWidth = 2.5; ctx.stroke();
  flags.forEach((colour, i) => {
    const u = (i + 0.5) / flags.length;
    const x = (1 - u) * (1 - u) * 438 + 2 * (1 - u) * u * 524 + u * u * 614;
    const y = (1 - u) * (1 - u) * 128 + 2 * (1 - u) * u * 164 + u * u * 128;
    const fill = alt('bunting-flag') && i === 2 ? '#f2d8a7' : colour;
    ctx.beginPath(); ctx.moveTo(x - 13, y); ctx.lineTo(x + 13, y); ctx.lineTo(x, y + 27); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  });
}

function drawLantern(ctx, x, y, s, colour, t) {
  line(ctx, x, y - s * 1.55, x, y - s * 0.82, 'rgba(20,14,34,0.9)', 2.5);
  glow(ctx, x, y, s * 2.5, 'rgba(255,180,90,0.55)', 0.5 + 0.08 * Math.sin(t * 0.003 + x));
  ellipse(ctx, x, y, s * 0.78, s, colour);
  ctx.save(); ctx.strokeStyle = 'rgba(90,30,25,0.45)'; ctx.lineWidth = 1.6;
  for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(k) * s * 1.35 + 2, s, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  rr(ctx, x - s * 0.34, y - s * 1.06, s * 0.68, s * 0.18, 2, '#5a3428');
  rr(ctx, x - s * 0.34, y + s * 0.88, s * 0.68, s * 0.18, 2, '#5a3428');
  line(ctx, x, y + s * 1.06, x, y + s * 1.42, '#e8a33d', 3);
  circle(ctx, x, y + s * 1.48, 3.5, '#e8a33d');
}

function drawVendor(ctx, x, y, skin, shirt, hair) {
  rr(ctx, x - 24, y + 16, 48, 58, 14, shirt);
  circle(ctx, x, y, 19, skin);
  ctx.beginPath(); ctx.arc(x, y - 3, 19, Math.PI, Math.PI * 2); ctx.fillStyle = hair; ctx.fill();
  circle(ctx, x - 6, y + 2, 2, '#2b1d22'); circle(ctx, x + 6, y + 2, 2, '#2b1d22');
  ctx.beginPath(); ctx.arc(x, y + 7, 6, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#7a4038'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x - 15, y + 22, 30, 40, 6, 'rgba(246,227,180,0.92)');
  line(ctx, x - 15, y + 34, x + 15, y + 34, 'rgba(138,74,56,0.55)', 2.5);
  rr(ctx, x - 8, y + 44, 16, 12, 3, 'rgba(232,163,61,0.85)');
}

function drawStallShell(ctx, x, colours, alt, stripeFlip) {
  const w = 228;
  ctx.fillStyle = '#3a2333'; ctx.fillRect(x + 8, 272, w - 16, 150);
  const warm = ctx.createLinearGradient(0, 272, 0, 422);
  warm.addColorStop(0, 'rgba(255,170,90,0.30)'); warm.addColorStop(1, 'rgba(255,120,70,0.05)');
  ctx.fillStyle = warm; ctx.fillRect(x + 8, 272, w - 16, 150);
  for (const px of [x + 6, x + w - 14]) { ctx.fillStyle = '#5a3428'; ctx.fillRect(px, 258, 9, 238); }
  // Striped awning with a scalloped hem.
  for (let i = 0; i < 8; i++) {
    const sx = x - 6 + i * ((w + 12) / 8);
    let fill = colours[i % 2];
    if (stripeFlip && alt('awning-stripe') && i === 4) fill = '#1f7a72';
    ctx.beginPath();
    ctx.moveTo(sx, 282); ctx.lineTo(sx + 14, 220); ctx.lineTo(sx + (w + 12) / 8 + 14, 220); ctx.lineTo(sx + (w + 12) / 8, 282);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); ctx.arc(sx + (w + 12) / 16, 282, (w + 12) / 16, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x - 6, 274, w + 12, 8);
  // Counter with plank lines and a warm front banner.
  rr(ctx, x, 410, w, 86, 6, '#6e4030');
  ctx.fillStyle = '#82503a'; ctx.fillRect(x, 410, w, 14);
  for (let i = 1; i < 6; i++) line(ctx, x + i * (w / 6), 428, x + i * (w / 6), 492, 'rgba(40,20,18,0.35)', 2);
  rr(ctx, x + 34, 438, w - 68, 34, 5, 'rgba(246,227,180,0.94)');
  // Hand-painted menu glyphs: varied strokes, never lettering, never a row of crosses.
  const glyphs = [[-9, -6, 9, -6], [-6, 2, 7, 2], [0, -8, 0, 8], [-8, 7, 4, 7], [5, -3, 5, 6]];
  for (let i = 0; i < 5; i++) {
    const gx = x + 58 + i * ((w - 116) / 4);
    const [a, b, c, d] = glyphs[(i + Math.floor(x / 100)) % glyphs.length];
    line(ctx, gx + a, 455 + b, gx + c, 455 + d, '#8a4a38', 3);
    line(ctx, gx - 7, 455 + ((i % 3) - 1) * 5, gx + 6, 455 + ((i % 3) - 1) * 5, 'rgba(138,74,56,0.75)', 2.5);
    if (i % 2) circle(ctx, gx + 9, 447, 2.4, '#c8433c');
  }
}

function drawJar(ctx, x, y, colour) {
  rr(ctx, x - 13, y - 30, 26, 34, 7, 'rgba(220,235,230,0.35)');
  rr(ctx, x - 10, y - 20, 20, 21, 5, colour);
  rr(ctx, x - 11, y - 36, 22, 8, 3, '#8a4a38');
  circle(ctx, x - 4, y - 12, 3.4, 'rgba(255,255,255,0.5)');
}
function drawBowl(ctx, x, y, colour) {
  ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI); ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  ellipse(ctx, x, y, 17, 4.5, '#f6e3b4');
}
function drawSkewer(ctx, x, y, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  line(ctx, 0, 26, 0, -34, '#d9b380', 3);
  for (let i = 0; i < 3; i++) rr(ctx, -8, -32 + i * 17, 16, 14, 5, ['#c85a35', '#e8a33d', '#7a9e43'][i]);
  ctx.restore();
}

function drawStalls(ctx, level, alt, t) {
  const p = level.palette;
  // Left stall: pickle jars and fruit.
  drawStallShell(ctx, 36, p.awning, alt, true);
  drawVendor(ctx, 196, 330, '#c98a5e', '#1f7a72', '#241a20');
  rr(ctx, 52, 306, 104, 8, 3, '#5a3428');
  for (let i = 0; i < 4; i++) drawJar(ctx, 66 + i * 27, 306, ['#7a9e43', '#c8433c', '#e8a33d', '#b8325f'][i]);
  drawJar(ctx, 62, 410, '#7a9e43'); drawJar(ctx, 132, 410, '#c8433c'); drawJar(ctx, 166, 410, '#e8a33d');
  if (alt('extra-jar')) drawJar(ctx, 98, 410, '#b8325f');
  drawLantern(ctx, 64, 322, 17, '#ff8a5c', t);
  // Centre stall: the steamer.
  drawStallShell(ctx, 286, p.awning2, alt, false);
  drawVendor(ctx, 322, 332, '#e0a878', '#c8433c', '#17121e');
  drawVendor(ctx, 478, 332, '#a86a48', '#5b4a9e', '#241a20');
  rr(ctx, 344, 308, 112, 8, 3, '#5a3428');
  for (let i = 0; i < 4; i++) { ellipse(ctx, 362 + i * 27, 300, 12, 9, '#f6e3b4'); circle(ctx, 362 + i * 27, 292, 3, '#c8433c'); }
  ellipse(ctx, 400, 412, 58, 13, '#4a2c33');
  rr(ctx, 352, 378, 96, 36, 10, '#8a5a40');
  ellipse(ctx, 400, 378, 48, 11, '#a87050');
  for (let i = 0; i < 5; i++) ellipse(ctx, 368 + i * 16, 374, 8, 6, '#fff2d8');
  if (!alt('steam')) {
    ctx.save(); ctx.strokeStyle = 'rgba(255,244,220,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const dx of [-26, 0, 26]) {
      const rise = (t * 0.02 + dx * 3) % 14;
      ctx.beginPath();
      ctx.moveTo(400 + dx, 362 - rise * 0.3);
      ctx.bezierCurveTo(388 + dx, 342, 414 + dx, 330, 400 + dx, 312 - rise * 0.4);
      ctx.stroke();
    }
    ctx.restore();
  }
  drawBowl(ctx, 316, 404, '#2b6cb0'); drawBowl(ctx, 486, 404, '#c8433c');
  // Right stall: grill skewers and bowls.
  drawStallShell(ctx, 536, p.awning3, alt, false);
  drawVendor(ctx, 584, 330, '#c98a5e', '#d98a2b', '#17121e');
  rr(ctx, 606, 386, 104, 26, 6, '#33304a');
  for (let i = 0; i < 6; i++) circle(ctx, 620 + i * 16, 402, 5, i % 2 ? '#ff8a5c' : '#ffb84d');
  const skewers = alt('skewer-count') ? [622, 648, 688] : [618, 640, 662, 688];
  skewers.forEach((x, i) => drawSkewer(ctx, x, 386, (i - 1.5) * 0.09));
  const bowls = alt('bowl-stack') ? 5 : 3;
  for (let i = 0; i < bowls; i++) drawBowl(ctx, 730, 404 - i * 13, ['#2b6cb0', '#c8433c', '#1f7a72', '#e8a33d', '#b8325f'][i]);
  drawLantern(ctx, 744, 322, 17, '#ffd98a', t);
  // Bottles on the right shelf and baskets under the centre counter fill the dark corners.
  rr(ctx, 640, 306, 104, 8, 3, '#5a3428');
  for (let i = 0; i < 5; i++) {
    const bx = 654 + i * 20;
    rr(ctx, bx - 6, 278, 12, 28, 4, ['#1f7a72', '#c8433c', '#e8a33d', '#2b6cb0', '#b8325f'][i]);
    rr(ctx, bx - 3, 270, 6, 10, 2, '#5a3428');
  }
  for (const bx of [380]) {
    ctx.beginPath(); ctx.moveTo(bx, 496); ctx.lineTo(bx + 44, 496); ctx.lineTo(bx + 37, 524); ctx.lineTo(bx + 7, 524);
    ctx.closePath(); ctx.fillStyle = '#8a5a40'; ctx.fill();
    for (let i = 0; i < 4; i++) circle(ctx, bx + 10 + i * 9, 494, 6, i % 2 ? '#f2d8a7' : '#e8a33d');
  }
  // Hanging menu board with dots (right) and the fish sign (left gap).
  line(ctx, 702, 282, 702, 292, '#241a20', 3);
  rr(ctx, 672, 292, 60, 50, 5, '#f6e3b4');
  rr(ctx, 672, 292, 60, 50, 5, 'rgba(0,0,0,0)');
  ctx.strokeStyle = '#8a4a38'; ctx.lineWidth = 3; ctx.strokeRect(675, 295, 54, 44);
  for (let r = 0; r < 2; r++) line(ctx, 682, 306 + r * 12, 722, 306 + r * 12, '#8a4a38', 3);
  const dots = alt('sign-dots') ? 3 : 4;
  for (let i = 0; i < dots; i++) circle(ctx, 686 + i * 11, 332, 3.6, '#c8433c');
  line(ctx, 262, 292, 262, 306, '#241a20', 3);
  ctx.save(); ctx.translate(262, 332); if (alt('fish-sign')) ctx.scale(-1, 1);
  ellipse(ctx, 0, 0, 26, 13, '#e8a33d');
  ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(38, -13); ctx.lineTo(38, 13); ctx.closePath(); ctx.fillStyle = '#c85a35'; ctx.fill();
  circle(ctx, -14, -3, 3.4, '#241a20');
  ctx.beginPath(); ctx.arc(-4, 0, 9, -1.1, 1.1); ctx.strokeStyle = '#b85c40'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.restore();
}

function drawGround(ctx) {
  const g = ctx.createLinearGradient(0, 492, 0, 600);
  g.addColorStop(0, '#4a3040'); g.addColorStop(1, '#221831');
  ctx.fillStyle = g; ctx.fillRect(0, 492, SCENE_W, 108);
  const rnd = seeded(777);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 15; i++) {
      const x = 28 + i * 54 + (row % 2) * 26 + rnd() * 8;
      const y = 508 + row * 25;
      ellipse(ctx, x, y, 24, 8 + row * 1.6, row % 2 ? 'rgba(255,190,130,0.10)' : 'rgba(160,170,255,0.09)');
    }
  }
  glow(ctx, 150, 520, 190, 'rgba(255,160,80,0.35)', 0.5);
  glow(ctx, 400, 520, 210, 'rgba(255,170,90,0.38)', 0.55);
  glow(ctx, 650, 520, 190, 'rgba(255,160,80,0.35)', 0.5);
}

function drawPerson(ctx, x, groundY, s, skin, clothes, hair) {
  ellipse(ctx, x, groundY + 4, 26 * s, 6 * s, 'rgba(0,0,0,0.35)');
  rr(ctx, x - 17 * s, groundY - 78 * s, 34 * s, 62 * s, 13 * s, clothes);
  line(ctx, x - 8 * s, groundY - 18 * s, x - 11 * s, groundY, '#241a2e', 9 * s);
  line(ctx, x + 8 * s, groundY - 18 * s, x + 13 * s, groundY, '#241a2e', 9 * s);
  circle(ctx, x, groundY - 94 * s, 15 * s, skin);
  ctx.beginPath(); ctx.arc(x, groundY - 97 * s, 15 * s, Math.PI, Math.PI * 2); ctx.fillStyle = hair; ctx.fill();
  line(ctx, x - 16 * s, groundY - 66 * s, x - 28 * s, groundY - 34 * s, clothes, 9 * s);
  line(ctx, x + 16 * s, groundY - 66 * s, x + 27 * s, groundY - 38 * s, clothes, 9 * s);
}
function drawCat(ctx, x, y) {
  // A ginger market cat, warm enough to spot once you know to look for it.
  ellipse(ctx, x, y + 24, 32, 8, 'rgba(0,0,0,0.35)');
  ellipse(ctx, x, y + 9, 23, 18, '#d97e36');
  ellipse(ctx, x - 2, y + 14, 13, 11, '#f2c184');
  circle(ctx, x - 3, y - 15, 15, '#e08a3e');
  for (const dx of [-13, 5]) {
    ctx.beginPath(); ctx.moveTo(x + dx, y - 25); ctx.lineTo(x + dx + 4, y - 39); ctx.lineTo(x + dx + 12, y - 24);
    ctx.closePath(); ctx.fillStyle = '#e08a3e'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + dx + 4, y - 28); ctx.lineTo(x + dx + 6, y - 34); ctx.lineTo(x + dx + 9, y - 27);
    ctx.closePath(); ctx.fillStyle = '#f2a7a0'; ctx.fill();
  }
  for (const dx of [-8, 0, 8]) line(ctx, x + dx - 3, y - 27, x + dx - 3, y - 21, '#b85c28', 2.5);
  circle(ctx, x - 9, y - 16, 2.6, '#2b1d22'); circle(ctx, x + 3, y - 16, 2.6, '#2b1d22');
  circle(ctx, x - 3, y - 10, 2.2, '#b84a5a');
  ctx.beginPath(); ctx.arc(x + 24, y + 13, 16, -0.4, 1.7);
  ctx.strokeStyle = '#d97e36'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 24, y + 13, 16, 0.9, 1.25);
  ctx.strokeStyle = '#b85c28'; ctx.lineWidth = 8; ctx.stroke();
  ellipse(ctx, x - 8, y + 22, 10, 5, '#f2c184');
  ellipse(ctx, x + 8, y + 22, 10, 5, '#f2c184');
}

function drawForeground(ctx, alt, t) {
  // Fruit crate beside the left stall.
  rr(ctx, 178, 472, 72, 42, 4, '#7a4a30');
  for (let i = 0; i < 3; i++) line(ctx, 182, 484 + i * 11, 246, 484 + i * 11, 'rgba(40,20,18,0.4)', 2.5);
  const fruit = alt('fruit-colour') ? '#8fbf3f' : '#f08a2e';
  for (const [x, y] of [[194, 466], [214, 460], [234, 466], [204, 450], [224, 450]]) {
    circle(ctx, x, y, 11, fruit);
    ellipse(ctx, x + 4, y - 11, 5, 2.6, '#4a7a3a');
    circle(ctx, x - 3, y - 3, 2.6, 'rgba(255,255,255,0.55)');
  }
  // The cat's crate (the cat itself may have slipped away).
  rr(ctx, 118, 528, 82, 46, 4, '#6e4030');
  for (let i = 0; i < 3; i++) line(ctx, 122, 542 + i * 12, 196, 542 + i * 12, 'rgba(40,20,18,0.4)', 2.5);
  if (!alt('cat')) drawCat(ctx, 158, 506);
  // Parasol holder, far left.
  drawPerson(ctx, 74, 592, 0.96, '#c98a5e', '#2b6cb0', '#17121e');
  line(ctx, 74, 520, 66, 452, '#5a3428', 4);
  ctx.beginPath(); ctx.moveTo(18, 466); ctx.quadraticCurveTo(68, 408, 118, 466);
  ctx.quadraticCurveTo(94, 452, 68, 466); ctx.quadraticCurveTo(42, 452, 18, 466); ctx.closePath();
  ctx.fillStyle = alt('parasol') ? '#1f7a72' : '#c8433c'; ctx.fill();
  circle(ctx, 68, 432, 4, '#f2d8a7');
  // Hatted shopper, centre-left; the hat can vanish.
  drawPerson(ctx, 330, 594, 1.0, '#e0a878', '#b8325f', '#241a20');
  if (!alt('hat')) {
    ellipse(ctx, 330, 490, 27, 7, '#e8a33d');
    ctx.beginPath(); ctx.arc(330, 490, 16, Math.PI, Math.PI * 2); ctx.fillStyle = '#f2b04a'; ctx.fill();
    rr(ctx, 314, 482, 32, 7, 3, '#c8433c');
  }
  rr(ctx, 356, 536, 24, 30, 4, '#f2d8a7');
  // Shopper with a tote, centre-right, and a small child with the balloon.
  drawPerson(ctx, 472, 596, 0.98, '#a86a48', '#1f7a72', '#17121e');
  rr(ctx, 442, 538, 26, 32, 4, '#e8a33d');
  drawPerson(ctx, 648, 592, 0.66, '#e0a878', '#5b4a9e', '#241a20');
  ctx.beginPath(); ctx.moveTo(664, 540); ctx.quadraticCurveTo(640, 500, 648, 474);
  ctx.strokeStyle = 'rgba(246,227,180,0.85)'; ctx.lineWidth = 2; ctx.stroke();
  glow(ctx, 648, 446, 52, 'rgba(255,160,190,0.5)', 0.45);
  ellipse(ctx, 648, 446, 24, 29, alt('balloon') ? '#2b9ec4' : '#e84a7a');
  ellipse(ctx, 639, 435, 7, 11, 'rgba(255,255,255,0.45)');
  ctx.beginPath(); ctx.moveTo(643, 474); ctx.lineTo(653, 474); ctx.lineTo(648, 482); ctx.closePath();
  ctx.fillStyle = alt('balloon') ? '#1f7a9e' : '#b8325f'; ctx.fill();
  // A last stroller at the right edge for depth.
  drawPerson(ctx, 748, 594, 0.92, '#c98a5e', '#37415e', '#17121e');
  drawLantern(ctx, 716, 512, 13, '#ff9ec4', t);
}

export function drawScene(ctx, level, isTwin, t = 0) {
  const alt = (id) => isTwin && level.diffs.includes(id);
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  drawSky(ctx, level, alt, t);
  drawLandmark(ctx, level, alt);
  drawStringLights(ctx, alt, t);
  drawGround(ctx);
  drawStalls(ctx, level, alt, t);
  drawLantern(ctx, 400, 182, 30, alt('lantern-teal') ? '#2bb3a3' : '#e84a3c', t);
  drawLantern(ctx, 272, 196, 19, '#ffb84d', t);
  drawLantern(ctx, 528, 196, 19, '#ff9ec4', t);
  drawForeground(ctx, alt, t);
  const v = ctx.createRadialGradient(400, 300, 260, 400, 300, 560);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,6,26,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
}
