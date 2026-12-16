'use strict';
// Game Trial · js/17-render.js · The terrain picture, the camera and drawing the map (render); outer space, the Moon, the Sun, Vulcan; machines, workers and building crews at work.
// Part 17 of 46 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// ======================================================================
// terrain image
// ======================================================================
let terrainCanvas = document.createElement('canvas');
let terrainCtx = null;
let terrVer = 0;                                   // (1.57) this world's land picture changed (a tile repainted)
let picsOff = false;                               // (1.57) this world's pictures are put away (see PICS in 20-worlds.js)
const SHALLOW = [96, 152, 192], DEEP_SEA = [55, 108, 158];
const GR_LO = [166, 199, 122], GR_HI = [182, 194, 132], HILL = [212, 192, 148];
const DS_A = [231, 210, 152], DS_B = [212, 186, 124];
const MT_LO = [150, 146, 136], MT_HI = [240, 240, 236];
const FOREST_A = [78, 126, 60], FOREST_B = [98, 146, 72], STONE_C = [168, 172, 176], IRON_C = [156, 98, 74];
function tileColor(i) {
  const x = i % W, y = (i / W) | 0, b = biome[i];
  let c;
  if (b === OCEAN) {
    c = mix(SHALLOW, DEEP_SEA, clamp(oceanDist[i] / 16, 0, 1));
  } else if (b === GRASS) {
    const h = clamp((elev[i] - seaLevel) / (mtnLevel - seaLevel), 0, 1);
    c = mix(GR_LO, GR_HI, h);
    if (detail[i] > 0.58 && h > 0.3) c = mix(c, HILL, clamp((detail[i] - 0.58) * 3.5, 0, 0.75));
    if (VEG && !WORLD && VEG[i]) c = mix(vegColor(VEG[i], i, h), c, detail[i] > 0.58 && h > 0.3 ? 0.35 : 0.12);   // new maps: the biome's own colour
  } else if (b === DESERT) {
    const P = worldPal();
    c = P ? mix(P.desert[0], P.desert[1], clamp((0.75 - detail[i]) * 1.6, 0, 1)) : mix(DS_A, DS_B, clamp((detail[i] - 0.3) * 1.6, 0, 1));
  } else if (b === POLAR) {                        // polar ice: white, blue in the cracks and hollows
    const P = worldPal();
    c = P ? mix(P.polar[0], P.polar[1], clamp((detail[i] - 0.35) * 1.8, 0, 1)) : mix([238, 244, 250], [196, 214, 232], clamp((detail[i] - 0.35) * 1.8, 0, 1));
    if (detail[i] > 0.66) c = mix(c, [170, 196, 224], 0.6);
  } else if (b === ICE) {
    const P = worldPal();
    if (P) c = mix(P.rim[0], P.rim[1], clamp(iceT[i] * 0.9 + (detail[i] - 0.5) * 0.4, 0, 1));
    else {
      c = mix([248, 251, 253], [150, 178, 206], clamp(iceT[i] * 0.9 + (detail[i] - 0.5) * 0.4, 0, 1));
      if (detail[i] > 0.62) c = mix(c, [190, 212, 232], 0.7);
    }
  } else {
    const h = clamp((elev[i] - mtnLevel) / (maxElev - mtnLevel + 1e-6), 0, 1), P = worldPal();
    c = P ? mix(P.mtn[0], P.mtn[1], clamp(h * 1.2 + (detail[i] - 0.5) * 0.5, 0, 1)) : mix(MT_LO, MT_HI, clamp(h * 1.2 + (detail[i] - 0.5) * 0.5, 0, 1));
  }
  if (VPART && !WORLD && VPART[i]) c = volcTileColor(i, c);   // (v102) a volcano in the land
  if (SCAR && !WORLD && SCAR[i] && SCAR_COL[SCAR[i]]) { const P2 = SCAR_COL[SCAR[i]]; c = mix(P2[0], P2[1], clamp(detail[i] * 1.4 - 0.2, 0, 1)); }   // cooled lava, burnt forest
  const dep = depositOf[i];
  if (depVisible(dep)) {
    const t = deposits[dep].type;
    if (t === 'forest') { if (!(SCAR && !WORLD && treeBare(i))) c = hash2(x, y, SEED + 1) > 0.5 ? FOREST_A : FOREST_B; }   // (burnt: bare until it grows back)
    else if (t === 'stone') c = mix(STONE_C, [120, 124, 128], hash2(x, y, SEED + 2) * 0.5);
    else if (t === 'iron') c = mix(IRON_C, [110, 66, 50], hash2(x, y, SEED + 3) * 0.5);
    else if (t === 'gold') c = mix([226, 190, 70], [176, 140, 40], hash2(x, y, SEED + 4) * 0.6);
    else if (t === 'oil') c = mix([48, 44, 40], [24, 22, 22], hash2(x, y, SEED + 5) * 0.6);
    else if (t === 'uranium') c = mix([96, 150, 70], [60, 96, 50], hash2(x, y, SEED + 6) * 0.6);
    else if (t === 'silicon') c = mix([226, 230, 238], [176, 182, 196], hash2(x, y, SEED + 7) * 0.6);   // pale quartz sand
    else if (t === 'cobalt') c = mix([70, 104, 190], [40, 62, 128], hash2(x, y, SEED + 8) * 0.6);     // blue-veined rock
    else c = (x + y) % 2 ? [226, 192, 92] : [212, 176, 76];          // wheat, in rows
  }
  const j = (hash2(x, y, SEED + 9) - 0.5) * (b === OCEAN ? 4 : 10);
  return [c[0] + j, c[1] + j, c[2] + j];
}
function paintTerrain() {
  terrainCanvas.width = W; terrainCanvas.height = H;
  const g = terrainCtx = terrainCanvas.getContext('2d');
  const img = g.createImageData(W, H), d = img.data;
  for (let i = 0; i < N; i++) {
    if (biome[i] === VOID) { d[i * 4 + 3] = 0; continue; }   // transparent: space shows through
    const c = tileColor(i), o = i * 4;
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}
const px1 = typeof ImageData !== 'undefined' ? new ImageData(1, 1) : null;
function repaintTile(i) {
  landVer++;                                       // (the ground changed: see landVer)
  terrVer++;
  if (!terrainCtx || !px1) return;
  const c = tileColor(i);
  px1.data[0] = c[0]; px1.data[1] = c[1]; px1.data[2] = c[2]; px1.data[3] = 255;
  terrainCtx.putImageData(px1, i % W, (i / W) | 0);
}
function revealOil(type = 'oil') {
  for (const d of deposits) if (d.type === type) for (const t of d.tiles) repaintTile(t);
}

// ======================================================================
// camera + rendering
// ======================================================================
const canvas = $('game');
let ctx = canvas.getContext('2d');                 // (let: a still picture of the route lines is drawn by the same code into its own canvas, see cachedLayer)
// Long lines are drawn only where they come near the screen (a dashed line costs as much as its whole length, on or
// off screen). The part left out at the start is given as the dash offset, so the dashes sit exactly where they would
// on the whole line; the next path drawn starts from offset 0 again, as everything else expects.
function patchBeginPath(g) { const bp = g.beginPath; g.beginPath = function () { if (this.dashOff) { this.lineDashOffset = 0; this.dashOff = false; } return bp.call(this); }; }
patchBeginPath(ctx);
function setDashOff(px) { if (px) { ctx.lineDashOffset = px; ctx.dashOff = true; } }
// the part of the segment (x0, y0) → (x1, y1) inside the box, as fractions [t0, t1] of it; null if it misses
function clipSeg(x0, y0, x1, y1, bx0, by0, bx1, by1) {
  let t0 = 0, t1 = 1;
  const dx = x1 - x0, dy = y1 - y0;
  for (const [p, q] of [[-dx, x0 - bx0], [dx, bx1 - x0], [-dy, y0 - by0], [dy, by1 - y0]]) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [t0, t1];
}
const cumCache = new WeakMap();                    // a tile path's length up to each tile, worked out once
function tileCum(path) {
  let c = cumCache.get(path);
  if (c && c.length === path.length) return c;
  c = new Float64Array(path.length);
  for (let k = 1; k < path.length; k++) { const a = path[k - 1], b = path[k]; c[k] = c[k - 1] + Math.hypot(b % W - a % W, ((b / W) | 0) - ((a / W) | 0)); }
  cumCache.set(path, c);
  return c;
}
let cw = 0, ch = 0, dpr = 1;
// follow: null, or 'moon' to lock the camera onto the moon (its reference frame);
// offX/offY = where you're looking, in the moon's own coordinates; rot = camera rotation (radians)
const cam = { x: 0, y: 0, zoom: CFG.startZoom, follow: null, offX: 0, offY: 0, rot: 0, cos: 1, sin: 0, a0: 0 };
function setCamRot(r) { cam.rot = r; cam.cos = Math.cos(r); cam.sin = Math.sin(r); }
let savedView = null;

function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);   // phones report 3: not worth 2.25x the pixels
  cw = window.innerWidth; ch = window.innerHeight;
  canvas.width = cw * dpr; canvas.height = ch * dpr;
}
// world <-> screen, including camera rotation (only non-zero while locked onto the moon)
const toScreen = (wx, wy) => {
  const dx = (wx - cam.x) * cam.zoom, dy = (wy - cam.y) * cam.zoom;
  return [dx * cam.cos - dy * cam.sin + cw / 2, dx * cam.sin + dy * cam.cos + ch / 2];
};
const toWorld = (sx, sy) => {
  const dx = sx - cw / 2, dy = sy - ch / 2;
  return [(dx * cam.cos + dy * cam.sin) / cam.zoom + cam.x, (-dx * cam.sin + dy * cam.cos) / cam.zoom + cam.y];
};
// draw a 1-px-per-tile world image (terrain, territory) with the camera's pan, zoom and rotation
function drawWorldImage(img) {
  const z = cam.zoom;
  ctx.save();
  ctx.translate(cw / 2, ch / 2); ctx.rotate(cam.rot);
  // (1.56) only the part of the picture on screen (with a 2-tile margin, so the edges blend exactly as before)
  const sw = img.width / W, sh = img.height / H;   // picture pixels per tile
  const x0 = Math.max(0, Math.floor(VIEW.x0) - 2), y0 = Math.max(0, Math.floor(VIEW.y0) - 2), x1 = Math.min(W, Math.ceil(VIEW.x1) + 2), y1 = Math.min(H, Math.ceil(VIEW.y1) + 2);
  if (VIEW.x0 > -1e8 && x1 > x0 && y1 > y0 && (x1 - x0 < W || y1 - y0 < H)) ctx.drawImage(img, x0 * sw, y0 * sh, (x1 - x0) * sw, (y1 - y0) * sh, (x0 - cam.x) * z, (y0 - cam.y) * z, (x1 - x0) * z, (y1 - y0) * z);
  else if (x1 > x0 && y1 > y0) ctx.drawImage(img, -cam.x * z, -cam.y * z, W * z, H * z);
  ctx.restore();
}
const tileCenter = i => [i % W + 0.5, ((i / W) | 0) + 0.5];
const fitZoom = () => Math.min(cw / W, (ch - 200) / H) * 0.96;

// ---------- what the camera can see (world tiles): drawing skips lines that lie wholly outside it ----------
const VIEW = { x0: -1e9, y0: -1e9, x1: 1e9, y1: 1e9 };   // set at the start of each render, open again after it
function setView(on) {
  if (!on) { VIEW.x0 = VIEW.y0 = -1e9; VIEW.x1 = VIEW.y1 = 1e9; return; }
  const cs = [toWorld(0, 0), toWorld(cw, 0), toWorld(0, ch), toWorld(cw, ch)];
  VIEW.x0 = Math.min(cs[0][0], cs[1][0], cs[2][0], cs[3][0]); VIEW.x1 = Math.max(cs[0][0], cs[1][0], cs[2][0], cs[3][0]);
  VIEW.y0 = Math.min(cs[0][1], cs[1][1], cs[2][1], cs[3][1]); VIEW.y1 = Math.max(cs[0][1], cs[1][1], cs[2][1], cs[3][1]);
}
const inView = (b, m) => b.x1 >= VIEW.x0 - m && b.x0 <= VIEW.x1 + m && b.y1 >= VIEW.y0 - m && b.y0 <= VIEW.y1 + m;
const boxCache = new WeakMap();                    // the box around a line, worked out once (again if its length changes)
function tilesBox(path) {                          // a path of tiles
  let b = boxCache.get(path);
  if (b && b.n === path.length) return b;
  b = { n: path.length, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const t of path) { const x = t % W + 0.5, y = ((t / W) | 0) + 0.5; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; }
  boxCache.set(path, b);
  return b;
}
function ptsBox(pts) {                             // a line of [x, y] points (roads, walls)
  let b = boxCache.get(pts);
  if (b && b.n === pts.length) return b;
  b = { n: pts.length, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const [x, y] of pts) { if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; }
  boxCache.set(pts, b);
  return b;
}
const lineSeen = (L, z) => !L.pts || !L.pts.length || inView(ptsBox(L.pts), 3 + 30 / z);
let skyFar = false;                                // zoomed out so far the solar system is a speck (labels would pile up)
function pill(x, y, text, { bg = 'rgba(20,26,37,0.9)', fg = '#eef2f8', border = null, dot = null, size = 12, bold = 700 } = {}) {
  if ((skyFar && !CUT.on) || (CUT.on && (CUT.id === 'intro' || CUT.id === 'title'))) return 0;
  if (y + size < -4 || y - size > ch + 4) return String(text).length * size * 0.6 + (dot ? 30 : 20);   // well above or below the screen: nothing to draw (a rough width)
  ctx.font = `${bold} ${size}px 'Segoe UI', Inter, Arial, sans-serif`;
  const tw = ctx.measureText(text).width;
  const w = tw + (dot ? 30 : 20), h = size + 10;
  if (y + h / 2 < -4 || y - h / 2 > ch + 4 || x + w / 2 < -4 || x - w / 2 > cw + 4) return w;   // wholly off screen: nothing to draw
  if (w < cw - 12) x = clamp(x, w / 2 + 6, cw - w / 2 - 6);   // a label near the edge slides in, so none is cut off (narrow phones)
  const left = x - w / 2, top = y - h / 2;
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, h / 2);
  ctx.fillStyle = bg; ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 2; ctx.stroke(); }
  if (dot) { ctx.beginPath(); ctx.arc(left + 12, y, 4, 0, Math.PI * 2); ctx.fillStyle = dot; ctx.fill(); }
  ctx.fillStyle = fg; ctx.textBaseline = 'middle';
  ctx.fillText(text, left + (dot ? 21 : 10), y + 0.5);
  return w;
}

// ---------- outer space ----------
const STAR_TILE = 1024;
const starCanvas = document.createElement('canvas');
let starPattern = null;
function makeStars() {
  const S = STAR_TILE;
  starCanvas.width = starCanvas.height = S;
  const g = starCanvas.getContext('2d');
  g.fillStyle = '#04050b'; g.fillRect(0, 0, S, S);
  const r = mulberry32(SEED + 999);
  // faint nebulae (each drawn 9 times so the tile repeats seamlessly)
  const tints = ['96,64,170', '40,96,180', '150,56,128', '30,120,150'];
  for (let k = 0; k < 6; k++) {
    const x = r() * S, y = r() * S, rad = 140 + r() * 260, tint = tints[k % tints.length], a = 0.07 + r() * 0.08;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, `rgba(${tint},${a})`); gr.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  // stars: mostly tiny and dim, a few bright ones with a halo
  for (let k = 0; k < 1300; k++) {
    const x = (r() * S) | 0, y = (r() * S) | 0, b = r();
    const warm = r() < 0.15;
    g.fillStyle = warm ? `rgba(255,226,190,${0.3 + b * 0.7})` : `rgba(215,228,255,${0.2 + b * 0.8})`;
    const sz = b > 0.96 ? 2 : 1;
    g.fillRect(x, y, sz, sz);
    if (b > 0.985) {
      const gr = g.createRadialGradient(x + 1, y + 1, 0, x + 1, y + 1, 6);
      gr.addColorStop(0, 'rgba(220,232,255,0.45)'); gr.addColorStop(1, 'rgba(220,232,255,0)');
      g.fillStyle = gr; g.fillRect(x - 6, y - 6, 14, 14);
    }
  }
  starPattern = ctx.createPattern(starCanvas, 'repeat');
}

function drawSpace(z) {
  // stars drift slowly as you pan (parallax), so they feel far away.
  // Locked onto the moon, they hold still: you're standing in the moon's frame,
  // so only your own panning around it moves them.
  const S = STAR_TILE;
  starCanvas.width = starCanvas.height = S;
  const g = starCanvas.getContext('2d');
  g.fillStyle = '#04050b'; g.fillRect(0, 0, S, S);
  const r = mulberry32(SEED + 999);
  // faint nebulae (each drawn 9 times so the tile repeats seamlessly)
  const tints = ['96,64,170', '40,96,180', '150,56,128', '30,120,150'];
  for (let k = 0; k < 6; k++) {
    const x = r() * S, y = r() * S, rad = 140 + r() * 260, tint = tints[k % tints.length], a = 0.07 + r() * 0.08;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
      gr.addColorStop(0, `rgba(${tint},${a})`); gr.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
    }
  }
  // stars: mostly tiny and dim, a few bright ones with a halo
  for (let k = 0; k < 1300; k++) {
    const x = (r() * S) | 0, y = (r() * S) | 0, b = r();
    const warm = r() < 0.15;
    g.fillStyle = warm ? `rgba(255,226,190,${0.3 + b * 0.7})` : `rgba(215,228,255,${0.2 + b * 0.8})`;
    const sz = b > 0.96 ? 2 : 1;
    g.fillRect(x, y, sz, sz);
    if (b > 0.985) {
      const gr = g.createRadialGradient(x + 1, y + 1, 0, x + 1, y + 1, 6);
      gr.addColorStop(0, 'rgba(220,232,255,0.45)'); gr.addColorStop(1, 'rgba(220,232,255,0)');
      g.fillStyle = gr; g.fillRect(x - 6, y - 6, 14, 14);
    }
  }
  starPattern = ctx.createPattern(starCanvas, 'repeat');
}

function drawSpace(z) {
  // stars drift slowly as you pan (parallax), so they feel far away.
  // Locked onto the moon, they hold still: you're standing in the moon's frame,
  // so only your own panning around it moves them.
  // (1.56) when the map's disk covers the whole screen, neither the stars nor the glow round its rim can be seen: skip both
  {
    const [dx, dy] = toScreen(DISK.cx, DISK.cy), r = DISK.R * z * 0.88;
    if (Math.hypot(dx, dy) < r && Math.hypot(cw - dx, dy) < r && Math.hypot(dx, ch - dy) < r && Math.hypot(cw - dx, ch - dy) < r) return;
  }
  const S = STAR_TILE;
  const px = cam.follow ? cam.offX : cam.x, py = cam.follow ? cam.offY : cam.y;
  const ox = (((-px * z * 0.1) % S) + S) % S, oy = (((-py * z * 0.1) % S) + S) % S;
  ctx.save(); ctx.translate(ox, oy);
  ctx.fillStyle = starPattern; ctx.fillRect(-ox, -oy, cw, ch);
  ctx.restore();
  // a soft atmospheric glow hugging the rim of the disk
  const [dx, dy] = toScreen(DISK.cx, DISK.cy), R = DISK.R * z;
  const gr = ctx.createRadialGradient(dx, dy, R * 0.97, dx, dy, R * 1.1);
  gr.addColorStop(0, 'rgba(170,210,255,0.42)'); gr.addColorStop(0.35, 'rgba(120,170,255,0.14)'); gr.addColorStop(1, 'rgba(120,170,255,0)');
  ctx.fillStyle = gr;
  // (1.56) only the ring round the rim: inside it the map covers everything, and a whole-screen gradient was slow
  ctx.beginPath(); ctx.arc(dx, dy, R * 1.1, 0, Math.PI * 2); ctx.arc(dx, dy, R * 0.9, 0, Math.PI * 2, true); ctx.fill();
}

// ---------- the moon ----------
const MOON = {
  r: CFG.moon.radius, size: CFG.moon.radius * 2 + 6,
  orbitR: DISK.R * CFG.moon.orbit, period: CFG.moon.period,
  phase: hash2(SEED, 7, 77) * Math.PI * 2,
};
const moonCanvas = document.createElement('canvas');
// per-pixel moon biome (0 = basalt plains, 1 = highlands, 255 = off the moon), for hover info
const moonBiome = new Uint8Array(MOON.size * MOON.size);
const MOON_BIOME_NAME = ['Basalt plains', 'Highlands'];

// The moon is generated from the same seed as the disk, so a seed always gives the same pair.
// It's built as a height map (biomes + mountains + crater bowls and rims) and then lit from
// the upper left, so ridges, crater walls and rims get real light and shadow.
function paintMoon() {
  const S = MOON.size, c0 = S / 2, R = MOON.r;
  moonCanvas.width = moonCanvas.height = S;
  const g = moonCanvas.getContext('2d');
  const img = g.createImageData(S, S), d = img.data;
  const rnd = mulberry32(SEED + 4242), s = SEED + 300;
  const N2 = S * S;
  const hgt = new Float32Array(N2), high = new Float32Array(N2), bio = new Float32Array(N2);
  const inside = i => moonBiome[i] !== 255;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // 1) biome field. Real maria are lava that filled giant round impact basins, so the plains
  //    collect in a few big basins with ragged edges, plus some looser patches.
  const basins = [];
  for (let k = 0; k < 6; k++) {
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.75;
    basins.push({ x: c0 + Math.cos(a) * dist, y: c0 + Math.sin(a) * dist, r: R * (0.18 + rnd() * 0.28) });
  }
  const vals = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    if (Math.hypot(x + 0.5 - c0, y + 0.5 - c0) > R) { moonBiome[i] = 255; continue; }
    moonBiome[i] = 0;
    const wx = x + (fbm(x / 40, y / 40, s + 7, 3) - 0.5) * 34;
    const wy = y + (fbm(x / 40, y / 40, s + 8, 3) - 0.5) * 34;
    let basin = 0;
    for (const bs of basins) basin = Math.max(basin, 1 - Math.hypot(wx - bs.x, wy - bs.y) / bs.r);
    bio[i] = fbm(wx / 62, wy / 62, s + 2, 4) * 0.55 - clamp(basin, 0, 1) * 0.45;
    vals.push(bio[i]);
  }
  vals.sort((a, b) => a - b);
  const level = vals[Math.floor(vals.length * CFG.moon.plainsShare)];

  // 2) height: rugged ridges + hills on the highlands, nearly flat plains with faint wrinkles
  for (let i = 0; i < N2; i++) {
    if (!inside(i)) continue;
    const x = i % S, y = (i / S) | 0;
    const h = smooth(level - 0.025, level + 0.035, bio[i]);       // crisp: for colour and biome
    const hh = smooth(level - 0.08, level + 0.16, bio[i]);        // gentle: for height, so basin edges are soft slopes
    high[i] = h;
    moonBiome[i] = h > 0.5 ? 1 : 0;
    const ridge = 1 - Math.abs(2 * fbm(x / 15, y / 15, s + 5, 4) - 1);
    const hills = fbm(x / 7, y / 7, s + 6, 3);
    const wrinkles = 1 - Math.abs(2 * fbm(x / 22, y / 22, s + 9, 3) - 1);
    hgt[i] = hh * (0.05 + 0.1 * ridge * ridge + 0.08 * hills) + (1 - hh) * (0.035 * wrinkles * wrinkles + 0.01 * hills);
  }

  // 3) craters: dense on the old highlands, sparse on the younger plains
  const craters = [];
  for (let tries = 0; craters.length < CFG.moon.craters && tries < CFG.moon.craters * 20; tries++) {
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.97;
    const cx = c0 + Math.cos(a) * dist, cy = c0 + Math.sin(a) * dist;
    let cr = 1.2 + Math.pow(rnd(), 5) * 28;
    if (moonBiome[(cy | 0) * S + (cx | 0)] === 0) {          // plains are young: few craters, all small
      if (rnd() > 0.18) continue;
      cr = Math.min(cr, 5);
    }
    craters.push({ x: cx, y: cy, r: cr });
  }
  for (const c of craters) {
    const depth = 0.035 + 0.009 * c.r, ext = Math.ceil(c.r * 1.4);
    for (let y = Math.max(0, (c.y | 0) - ext); y <= Math.min(S - 1, (c.y | 0) + ext); y++)
      for (let x = Math.max(0, (c.x | 0) - ext); x <= Math.min(S - 1, (c.x | 0) + ext); x++) {
        const i = y * S + x;
        if (!inside(i)) continue;
        const dd = Math.hypot(x - c.x, y - c.y) / c.r;
        if (dd < 1) {
          hgt[i] = hgt[i] * dd - depth * (1 - dd * dd);                                     // bowl (flattens terrain inside)
          if (c.r > 11 && dd < 0.22) hgt[i] += depth * 0.55 * (1 - dd / 0.22);            // central peak in big craters
        } else if (dd < 1.38) hgt[i] += depth * 0.4 * Math.max(0, 1 - Math.abs(dd - 1.1) / 0.28); // raised rim
      }
  }
  // a few young craters throw bright rays across the surface
  const young = craters.filter(c => c.r > 7).sort(() => rnd() - 0.5).slice(0, 3);

  // 4) light it and colour it
  const PLAINS = [104, 103, 104], HIGH = [198, 196, 191];
  for (let i = 0; i < N2; i++) {
    const o = i * 4;
    if (!inside(i)) { d[o + 3] = 0; continue; }
    const x = i % S, y = (i / S) | 0;
    // slope measured over 2 px for smoother, softer light from the upper left
    const a = (x > 1 && y > 1 && inside(i - 2 * S - 2)) ? hgt[i - 2 * S - 2] : hgt[i];
    const b = (x < S - 2 && y < S - 2 && inside(i + 2 * S + 2)) ? hgt[i + 2 * S + 2] : hgt[i];
    const shade = clamp(1 + (a - b) * 2.3, 0.64, 1.3);
    let col = mix(PLAINS, HIGH, high[i]);
    const fine = fbm(x / 4, y / 4, s + 1, 2);
    col = mix(col, [col[0] * 0.9, col[1] * 0.9, col[2] * 0.9], fine * 0.45);
    col = [col[0] * shade, col[1] * shade, col[2] * shade];
    for (let k = 0; k < young.length; k++) {
      const c = young[k], dx = x - c.x, dy = y - c.y, dist = Math.hypot(dx, dy);
      if (dist < c.r * 1.15 || dist > c.r * 8) continue;
      const ang = Math.atan2(dy, dx);
      const n = vnoise(Math.cos(ang) * 5 + k * 13, Math.sin(ang) * 5, s + 40 + k);   // seamless around the circle
      const streak = Math.pow(clamp((n - 0.55) * 2.6, 0, 1), 2) * (1 - dist / (c.r * 8));
      col = mix(col, [228, 227, 224], streak * 0.6);
    }
    const dist = Math.hypot(x + 0.5 - c0, y + 0.5 - c0);
    col = mix(col, [0, 0, 0], 0.25 * Math.pow(dist / R, 4));   // darker toward the edge
    const j = (hash2(x, y, s + 3) - 0.5) * 7;
    d[o] = clamp(col[0] + j, 0, 255); d[o + 1] = clamp(col[1] + j, 0, 255); d[o + 2] = clamp(col[2] + j, 0, 255); d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

// ---------- the sun ----------
const SUN = {
  r: DISK.R * CFG.sun.radius, dist: MOON.orbitR * CFG.sun.distance, year: CFG.sun.year,
  phase: hash2(SEED, 9, 99) * Math.PI * 2,
};
const sunCanvas = document.createElement('canvas');

function paintSun() {
  const S = 256, c0 = S / 2, R = S / 2 - 2;
  sunCanvas.width = sunCanvas.height = S;
  const g = sunCanvas.getContext('2d');
  const img = g.createImageData(S, S), d = img.data;
  const rnd = mulberry32(SEED + 777), s = SEED + 900;
  const spots = [];
  for (let k = 0; k < 5; k++) {
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.7;
    spots.push({ x: c0 + Math.cos(a) * dist, y: c0 + Math.sin(a) * dist, r: 2 + rnd() * 5 });
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const o = (y * S + x) * 4, dist = Math.hypot(x + 0.5 - c0, y + 0.5 - c0);
    if (dist > R) { d[o + 3] = 0; continue; }
    const t = dist / R, limb = Math.sqrt(1 - t * t);              // bright centre, deep orange edge
    let col = mix([255, 140, 40], [255, 247, 220], Math.pow(limb, 0.55));
    const k = 0.9 + (fbm(x / 3, y / 3, s, 3) - 0.5) * 0.32;     // granulation: boiling surface cells
    col = [col[0] * k, col[1] * k, col[2] * k];
    for (const sp of spots) {                                    // sunspots
      const dd = Math.hypot(x - sp.x, y - sp.y) / sp.r;
      if (dd < 1) col = mix(col, [110, 45, 18], 0.8 * (1 - dd * dd));
      else if (dd < 1.7) col = mix(col, [205, 110, 40], 0.35 * (1 - (dd - 1) / 0.7));
    }
    d[o] = clamp(col[0], 0, 255); d[o + 1] = clamp(col[1], 0, 255); d[o + 2] = clamp(col[2], 0, 255); d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
}

// The world is centred on the disk, so the sun sits opposite the disk's position on its orbit.
function sunPos() {
  const a = SUN.phase + (game.time / SUN.year) * Math.PI * 2;
  return [DISK.cx - Math.cos(a) * SUN.dist, DISK.cy - Math.sin(a) * SUN.dist, a];
}
function overSun(wx, wy) {
  const [sx, sy] = sunPos();
  return Math.hypot(wx - sx, wy - sy) < Math.max(SUN.r, 24 / cam.zoom);
}

// ---------- Vulcan: a lava hellscape between the sun and your world ----------
const VULCAN = {
  r: DISK.R * CFG.vulcan.size, tex: 2,      // tex: tiles per texture pixel (keeps generation fast)
  orbit: SUN.dist * CFG.vulcan.orbit, year: CFG.vulcan.year, spinPeriod: CFG.vulcan.spin,
  phase: hash2(SEED, 11, 111) * Math.PI * 2,
};
VULCAN.texR = VULCAN.r / VULCAN.tex;
VULCAN.size = Math.ceil(VULCAN.texR * 2) + 6;
const vulcanCanvas = document.createElement('canvas');
const vulcanGlow = document.createElement('canvas');     // lava light, drawn on top so it glows on the night side
const vulcanBiome = new Uint8Array(VULCAN.size * VULCAN.size);
const VB = { LAVA: 0, OBSIDIAN: 1, ASH: 2, SULFUR: 3, METAL: 4, VOLCANO: 5 };
const VULCAN_BIOME_NAME = ['Lava sea', 'Obsidian plains', 'Ash wastes', 'Sulfur flats', 'Heavy-metal ridges', 'Volcano'];

function paintVulcan() {
  const S = VULCAN.size, c0 = S / 2, R = VULCAN.texR, N2 = S * S;
  vulcanCanvas.width = vulcanCanvas.height = S;
  vulcanGlow.width = vulcanGlow.height = S;
  const g = vulcanCanvas.getContext('2d'), gg = vulcanGlow.getContext('2d');
  const img = g.createImageData(S, S), d = img.data, gimg = gg.createImageData(S, S), gd = gimg.data;
  const rnd = mulberry32(SEED + 5151), s = SEED + 1300;

  // volcanoes: big cones scattered across the surface
  const volc = [];
  for (let k = 0; k < 9; k++) {
    const a = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.85;
    volc.push({ x: c0 + Math.cos(a) * dist, y: c0 + Math.sin(a) * dist, r: R * (0.06 + rnd() * 0.09) });
  }

  // 1) height (warped noise + volcano cones) and distance to the nearest volcano
  const hgt = new Float32Array(N2), near = new Float32Array(N2).fill(99), nearAng = new Float32Array(N2), nearK = new Uint8Array(N2);
  const vals = [];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    if (Math.hypot(x + 0.5 - c0, y + 0.5 - c0) > R) { vulcanBiome[i] = 255; continue; }
    vulcanBiome[i] = 0;
    const wx = x + (fbm(x / 30, y / 30, s + 1, 3) - 0.5) * 24, wy = y + (fbm(x / 30, y / 30, s + 2, 3) - 0.5) * 24;
    let h = fbm(wx / 45, wy / 45, s, 5), cone = 0;
    for (let k = 0; k < volc.length; k++) {
      const v = volc[k], dx = x - v.x, dy = y - v.y, dd = Math.hypot(dx, dy) / v.r;
      if (dd < near[i]) { near[i] = dd; nearAng[i] = Math.atan2(dy, dx); nearK[i] = k; }
      if (dd < 2.2) cone = Math.max(cone, Math.pow(1 - dd / 2.2, 1.6));
    }
    h += cone * 0.45;
    hgt[i] = h;
    vals.push(h);
  }
  vals.sort((a, b) => a - b);
  const lavaLevel = vals[Math.floor(vals.length * CFG.vulcan.lavaShare)];
  const H = i => (vulcanBiome[i] === 255 ? null : hgt[i]);

  // 2) biomes, colour, and the glow layer
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, o = i * 4;
    if (vulcanBiome[i] === 255) { d[o + 3] = 0; gd[o + 3] = 0; continue; }
    const h = hgt[i], nd = near[i];
    const ridge = 1 - Math.abs(2 * fbm(x / 12, y / 12, s + 5, 4) - 1);
    const sulf = fbm(x / 22, y / 22, s + 6, 3), ash = fbm(x / 40, y / 40, s + 7, 3);
    const fine = fbm(x / 3, y / 3, s + 3, 2);
    let b;
    if (nd < 0.2) b = VB.VOLCANO;                                   // caldera
    else if (h < lavaLevel) b = VB.LAVA;
    else if (nd < 1.1) b = VB.VOLCANO;                              // volcano slopes
    else if (sulf > 0.7 || (nd < 2.4 && sulf > 0.57)) b = VB.SULFUR;
    else if (ridge > 0.86 && h > lavaLevel + 0.06) b = VB.METAL;
    else if (ash > 0.5) b = VB.ASH;
    else b = VB.OBSIDIAN;
    vulcanBiome[i] = b;

    // baked relief, lit from the upper left
    const ha = (x > 0 && y > 0 && H(i - S - 1) !== null) ? hgt[i - S - 1] : h;
    const hb = (x < S - 1 && y < S - 1 && H(i + S + 1) !== null) ? hgt[i + S + 1] : h;
    const shade = clamp(1 + (ha - hb) * 5, 0.55, 1.45);
    const lit = c => [c[0] * shade, c[1] * shade, c[2] * shade];

    let col, glow = 0;
    if (b === VB.LAVA) {
      const plate = fbm(x / 10, y / 10, s + 8, 3);
      const crack = Math.abs(fbm(x / 7, y / 7, s + 9, 3) - 0.5) < 0.03;
      const molten = clamp((lavaLevel - h) * 12, 0, 1);              // deeper = more open melt
      if (crack) { col = [255, 196, 84]; glow = 1; }                 // glowing crack between plates
      else if (plate > 0.47 - molten * 0.3) { col = mix([46, 22, 18], [76, 34, 24], fine * 0.6); glow = 0.05; }   // cooled crust plate
      else { col = mix([248, 118, 30], [196, 50, 16], plate); glow = 0.72; }                                    // open melt
    } else if (b === VB.VOLCANO) {
      if (nd < 0.2) { col = [255, 192, 72]; glow = 1; }             // glowing caldera
      else {
        col = lit(mix([48, 38, 36], [72, 56, 50], fine * 0.7));
        if (nd < 0.3) col = lit([92, 70, 60]);                       // crater rim
        // lava flows: meander as they run downhill, and get thinner further from the crater
        const wob = (fbm(x / 9, y / 9, s + 21, 2) - 0.5) * 1.4 * nd;
        const ang = nearAng[i] + wob;
        const flow = vnoise(Math.cos(ang) * 9 + nearK[i] * 17, Math.sin(ang) * 9, s + 20);
        const thr = 0.72 + nd * 0.14;
        if (flow > thr && nd < 1.0) {
          const t = clamp((flow - thr) * 9, 0, 1);
          col = mix(col, [245, 108, 28], t); glow = t * (1 - nd * 0.7);
        }
      }
    } else if (b === VB.SULFUR) {
      const sv = fbm(x / 9, y / 9, s + 15, 3);
      col = sv > 0.5 ? mix([230, 206, 70], [242, 232, 150], (sv - 0.5) * 2) : mix([206, 150, 46], [230, 206, 70], sv * 2);
      if (nd < 2.4) col = mix(col, [172, 192, 72], clamp((2.4 - nd) * 0.2, 0, 0.4));   // greener near the vents
      if (hash2(x, y, s + 11) > 0.985) col = [252, 248, 214];                            // crystals
      col = lit(col);
    } else if (b === VB.METAL) {
      col = mix([132, 68, 44], [80, 58, 52], fine * 0.7);
      if (hash2(x, y, s + 12) > 0.93) col = [214, 216, 226];                             // heavy-metal glints
      col = lit(col);
    } else if (b === VB.ASH) {
      col = lit(mix([124, 116, 110], [98, 92, 88], fine * 0.7));
    } else {
      col = mix([34, 30, 36], [50, 44, 52], fine * 0.7);
      if (Math.abs(fbm(x / 18, y / 18, s + 13, 3) - 0.5) < 0.012) { col = [235, 90, 30]; glow = 0.8; }   // glowing fissure
      else {
        col = lit(col);
        if (shade > 1.25 && hash2(x, y, s + 14) > 0.8) col = mix(col, [150, 150, 172], 0.5);            // glassy glints
      }
    }
    const t = Math.hypot(x + 0.5 - c0, y + 0.5 - c0) / R;
    const limb = 1 - 0.25 * Math.pow(t, 4);
    d[o] = clamp(col[0] * limb, 0, 255); d[o + 1] = clamp(col[1] * limb, 0, 255); d[o + 2] = clamp(col[2] * limb, 0, 255); d[o + 3] = 255;
    if (glow > 0.05) { gd[o] = 255; gd[o + 1] = 110 + 70 * glow; gd[o + 2] = 30; gd[o + 3] = clamp(glow * 200, 0, 255); }
    else gd[o + 3] = 0;
  }
  g.putImageData(img, 0, 0);
  gg.putImageData(gimg, 0, 0);
}

// Vulcan orbits the sun; it also spins on its own axis
function vulcanPos() {
  const [sx, sy] = sunPos();
  const b = VULCAN.phase + (game.time / VULCAN.year) * Math.PI * 2;
  return [sx + Math.cos(b) * VULCAN.orbit, sy + Math.sin(b) * VULCAN.orbit, (game.time / VULCAN.spinPeriod) * Math.PI * 2];
}
function overVulcan(wx, wy) {
  const [vx, vy] = vulcanPos();
  return Math.hypot(wx - vx, wy - vy) < Math.max(VULCAN.r, 24 / cam.zoom);
}
function vulcanBiomeAt(wx, wy) {
  const [vx, vy, spin] = vulcanPos();
  const dx = wx - vx, dy = wy - vy, c = Math.cos(-spin), sn = Math.sin(-spin);
  const lx = Math.floor((dx * c - dy * sn) / VULCAN.tex + VULCAN.size / 2);
  const ly = Math.floor((dx * sn + dy * c) / VULCAN.tex + VULCAN.size / 2);
  if (lx < 0 || ly < 0 || lx >= VULCAN.size || ly >= VULCAN.size) return null;
  const b = vulcanBiome[ly * VULCAN.size + lx];
  return b === 255 ? null : VULCAN_BIOME_NAME[b];
}

function drawVulcan(z) {
  const [vx, vy, spin] = vulcanPos();
  const [sx, sy] = toScreen(vx, vy), rr = VULCAN.r * z;
  // its orbit around the sun (faint red dashed ring) when zoomed far out
  if (z < 0.01) {
    const [cx, cy] = toScreen(...sunPos().slice(0, 2));
    ctx.setLineDash([4, 10]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,120,80,0.22)';
    ctx.beginPath(); ctx.arc(cx, cy, VULCAN.orbit * z, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  const haloR = Math.max(rr * 1.2, 18);
  if (sx + haloR < 0 || sy + haloR < 0 || sx - haloR > cw || sy - haloR > ch) return;
  // hot, hazy atmosphere glow
  const gl = ctx.createRadialGradient(sx, sy, Math.max(rr * 0.95, 2), sx, sy, haloR);
  gl.addColorStop(0, 'rgba(255,110,50,0.38)'); gl.addColorStop(1, 'rgba(255,110,50,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, haloR, 0, Math.PI * 2); ctx.fill();
  if (rr < 5) {
    ctx.fillStyle = '#d9653a'; ctx.beginPath(); ctx.arc(sx, sy, Math.max(rr, 3.5), 0, Math.PI * 2); ctx.fill();
    pill(sx, sy + 22, 'Vulcan', { fg: '#ffb08a', size: 12 });
    return;
  }
  const scale = VULCAN.tex * z, half = VULCAN.size / 2 * scale;
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(spin + cam.rot);
  ctx.imageSmoothingEnabled = scale < 1.5;
  ctx.drawImage(vulcanCanvas, -half, -half, half * 2, half * 2);
  ctx.restore();
  // day/night from the sun's direction
  const [ssx, ssy] = toScreen(...sunPos().slice(0, 2));
  let ldx = ssx - sx, ldy = ssy - sy;
  const ll = Math.hypot(ldx, ldy) || 1; ldx /= ll; ldy /= ll;
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.clip();
  const lg = ctx.createLinearGradient(sx + ldx * rr, sy + ldy * rr, sx - ldx * rr * 1.4, sy - ldy * rr * 1.4);
  lg.addColorStop(0, 'rgba(0,0,12,0)'); lg.addColorStop(0.45, 'rgba(0,0,12,0.15)'); lg.addColorStop(0.75, 'rgba(0,0,12,0.6)'); lg.addColorStop(1, 'rgba(0,0,12,0.88)');
  ctx.fillStyle = lg; ctx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2);
  ctx.restore();
  // lava light on top, so the lava still glows on the night side
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(spin + cam.rot);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.85;
  ctx.imageSmoothingEnabled = scale < 1.5;
  ctx.drawImage(vulcanGlow, -half, -half, half * 2, half * 2);
  ctx.restore();
  ctx.imageSmoothingEnabled = true;
  if (rr < 160) pill(sx, sy + rr + 22, 'Vulcan', { fg: '#ffb08a', size: 12 });
}

// your world can be clicked to lock on when it's small on screen, or while you're locked onto
// the moon or the sun (up close, clicks on your land still push your border)
const WORLD_LOCK_ZOOM = 0.15;
function worldLockable() { return !!cam.follow || cam.zoom < WORLD_LOCK_ZOOM; }
function overWorld(wx, wy) {
  return Math.hypot(wx - DISK.cx, wy - DISK.cy) < Math.max(DISK.R, 24 / cam.zoom);
}

function drawSun(z) {
  const [wx, wy] = sunPos();
  const [sx, sy] = toScreen(wx, wy), rr = SUN.r * z;
  // your world's orbit around the sun (faint dashed ring), when zoomed far enough out to matter
  if (z < 0.03) {
    ctx.setLineDash([4, 10]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,205,130,0.22)';
    ctx.beginPath(); ctx.arc(sx, sy, SUN.dist * z, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  const glowR = Math.max(rr * 3.2, 28);
  if (sx + glowR < 0 || sy + glowR < 0 || sx - glowR > cw || sy - glowR > ch) return;
  // corona glow (additive, so it brightens the stars behind it)
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(sx, sy, Math.max(rr * 0.9, 2), sx, sy, glowR);
  gl.addColorStop(0, 'rgba(255,190,90,0.6)'); gl.addColorStop(0.3, 'rgba(255,150,60,0.2)'); gl.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (rr < 4) {
    ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(game.time / 200);   // slow spin
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sunCanvas, -rr * 128 / 126, -rr * 128 / 126, rr * 256 / 126, rr * 256 / 126);
    ctx.restore();
  }
  if (rr < 160) pill(sx, sy + Math.max(rr, 4) + 24, 'The Sun', { fg: '#ffe2a8', size: 12 });
}

// which moon biome is under a world point (null if none)
function moonBiomeAt(wx, wy) {
  const [mx, my, a] = moonPos();
  const dx = wx - mx, dy = wy - my, c = Math.cos(-a), sn = Math.sin(-a);
  const lx = Math.floor(dx * c - dy * sn + MOON.size / 2), ly = Math.floor(dx * sn + dy * c + MOON.size / 2);
  if (lx < 0 || ly < 0 || lx >= MOON.size || ly >= MOON.size) return null;
  const b = moonBiome[ly * MOON.size + lx];
  return b === 255 ? null : MOON_BIOME_NAME[b];
}

function moonPos() {
  const a = MOON.phase + (game.time / MOON.period) * Math.PI * 2;
  return [DISK.cx + Math.cos(a) * MOON.orbitR, DISK.cy + Math.sin(a) * MOON.orbitR, a];
}

function drawMoon(z) {
  if (MOON.orbitR * z < 6) return;   // from far out it would just sit on top of your world
  const [mx, my, a] = moonPos();
  const [sx, sy] = toScreen(mx, my), rr = MOON.r * z;
  // faint orbit line when zoomed out
  if (z < 1.6) {
    const [cx, cy] = toScreen(DISK.cx, DISK.cy);
    ctx.setLineDash([3, 10]); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(200,215,255,0.2)';
    ctx.beginPath(); ctx.arc(cx, cy, MOON.orbitR * z, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  if (sx + rr * 1.2 < 0 || sy + rr * 1.2 < 0 || sx - rr * 1.2 > cw || sy - rr * 1.2 > ch) return;
  if (rr < 5) {
    // so far out the moon is just a speck: draw a small glowing dot so it can still be found
    const gd = ctx.createRadialGradient(sx, sy, 0, sx, sy, 12);
    gd.addColorStop(0, 'rgba(225,230,240,0.5)'); gd.addColorStop(1, 'rgba(225,230,240,0)');
    ctx.fillStyle = gd; ctx.beginPath(); ctx.arc(sx, sy, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9ccd4'; ctx.beginPath(); ctx.arc(sx, sy, Math.max(rr, 3.5), 0, Math.PI * 2); ctx.fill();
    if (z > 0.006) pill(sx, sy + 22, 'The Moon', { fg: '#dfe4ee', size: 12 });
    return;
  }
  // soft glow
  const gl = ctx.createRadialGradient(sx, sy, rr * 0.95, sx, sy, rr * 1.18);
  gl.addColorStop(0, 'rgba(225,230,240,0.28)'); gl.addColorStop(1, 'rgba(225,230,240,0)');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(sx, sy, rr * 1.18, 0, Math.PI * 2); ctx.fill();
  // body: tidally locked, so it turns as it orbits and the same face always points at the disk
  ctx.save();
  ctx.translate(sx, sy); ctx.rotate(a + cam.rot);   // while locked on, cam.rot cancels the spin exactly
  ctx.imageSmoothingEnabled = z < 1.5;
  ctx.drawImage(moonCanvas, -MOON.size / 2 * z, -MOON.size / 2 * z, MOON.size * z, MOON.size * z);
  ctx.restore();
  // sunlight comes from the actual sun, so the day/night shadow swings round as the moon orbits (phases)
  const [ssx, ssy] = toScreen(...sunPos().slice(0, 2));
  let ldx = ssx - sx, ldy = ssy - sy;
  const ll = Math.hypot(ldx, ldy) || 1; ldx /= ll; ldy /= ll;
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, rr, 0, Math.PI * 2); ctx.clip();
  const lg = ctx.createLinearGradient(sx + ldx * rr, sy + ldy * rr, sx - ldx * rr * 1.4, sy - ldy * rr * 1.4);
  lg.addColorStop(0, 'rgba(0,0,12,0)'); lg.addColorStop(0.45, 'rgba(0,0,12,0.12)'); lg.addColorStop(0.75, 'rgba(0,0,12,0.5)'); lg.addColorStop(1, 'rgba(0,0,12,0.82)');
  ctx.fillStyle = lg; ctx.fillRect(sx - rr, sy - rr, rr * 2, rr * 2);
  ctx.restore();
  ctx.imageSmoothingEnabled = true;
  if (z < 2.5) pill(sx, sy + Math.max(rr, 4) + 18, 'The Moon', { fg: '#dfe4ee', size: 12 });
}

// when the disk is only a few pixels wide, label it so you can find home
function drawDiskLabel(z) {
  if (z > 0.15) return;
  const [dx, dy] = toScreen(DISK.cx, DISK.cy);
  if (DISK.R * z < 3) { ctx.fillStyle = '#6fa3d6'; ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill(); }
  pill(dx, dy + Math.max(DISK.R * z, 4) + 18, 'Your world', { fg: '#cfe0ff', size: 12 });
}

function overMoon(wx, wy) {
  const [mx, my] = moonPos();
  // at least ~24 px to aim at, so the tiny dot is still easy to click from far out
  return Math.hypot(wx - mx, wy - my) < Math.max(MOON.r, 24 / cam.zoom);
}

// ---------- machines at work: rigs (and ice drills) hammer away, as in the original ----------
const DRILL_ANIM = {
  rig:   { top: 6, bot: 18, base: 24, lamp: [14, 2, 4, 3], on: '#ffe066', off: '#9a7414', stack: [4, 15, 9], period: 0.85 },
  drill: { top: 5, bot: 15, base: 19, lamp: [14, 1, 4, 3], on: '#8fe0ff', off: '#2a6f96', stack: [25, 9, 10], period: 1.0 },
};
const CHIP = { forest: ['#a0683e', '#d9a066'], stone: ['#9aa1a8', '#d6dade'], iron: ['#b4613d', '#ef9a6a'], gold: ['#c9a030', '#ffe080'], oil: ['#2b2f36', '#59616b'], uranium: ['#2e6b1f', '#7ee05a'], silicon: ['#9aa3b2', '#eef2f8'], cobalt: ['#23407e', '#6f95ef'], ice: ['#d8eef8', '#ffffff'] };
function drillEffort(b) {
  const c = owner[b.i] ? countryAt(b.i) : null;
  if (b.type === 'drill') return c ? (b.pumping ? c.sat ?? 1 : 0) : 1;
  return !b.work || !boxSum(b.work) ? 0 : c ? c.sat ?? 1 : 1;
}
function drillStroke(b) {
  const A = DRILL_ANIM[b.type], e = drillEffort(b);
  if (e <= 0) return { e, lift: 0, after: -1 };
  const q = (game.time / (A.period / Math.max(0.35, e)) + hash2(b.i % 9973, 5, 81)) % 1;
  const lift = q < 0.72 ? Math.sin(q / 0.72 * Math.PI / 2) : q < 0.8 ? 1 - (q - 0.72) / 0.08 : 0;   // haul up slow, drop fast
  return { e, lift, after: q >= 0.8 ? (q - 0.8) / 0.2 : -1 };
}
const drillJolt = b => { const st = drillStroke(b); return st.after >= 0 && st.after < 0.12 ? 0.035 : 0; };
function drawDrill(b, z) {
  const A = DRILL_ANIM[b.type], x = b.i % W, y = (b.i / W) | 0, size = z * 1.25, p = size / 32, v = hash2(x, y, 82);
  const { e, lift, after } = drillStroke(b), [sx, sy] = toScreen(x + 0.5, y + 0.5);
  const kind = b.type === 'drill' ? 'ice' : b.work ? Object.keys(CHIP).reduce((m, k) => (b.work[k] || 0) > (b.work[m] || 0) ? k : m, 'stone') : 'stone';
  const [chipD, chipL] = CHIP[kind] || CHIP.stone;
  ctx.save();
  ctx.translate(sx - size / 2, sy - size / 2 + drillJolt(b) * z); ctx.scale(p, p);
  const R = (x2, y2, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x2, y2, w, h); };
  const [kx, ky, kh] = A.stack;
  R(kx - 0.5, ky - 0.5, 3, kh + 1, '#1c2028'); R(kx, ky, 2, kh, '#4a515c'); R(kx, ky, 1, kh, '#6b7480'); R(kx - 0.5, ky - 1, 3, 1.2, '#2b3038');
  const hy = A.bot - (A.bot - A.top) * lift;     // the hammer block riding up the derrick and dropping
  R(15.5, A.top - 1, 1, A.base - A.top + 1, '#3d434a');
  R(13, hy - 0.5, 6, 4, '#1c2028'); R(13.5, hy, 5, 3, '#8d96a0'); R(13.5, hy, 5, 1, '#c9ced6'); R(17.5, hy, 1, 3, '#5f6b7d');
  const [lx, ly, lw, lh] = A.lamp, c = owner[b.i] ? countryAt(b.i) : null;
  const noPower = c && (c.sat ?? 1) < 0.05, blink = Math.floor(game.time * 2.2 + v * 4) % 2 === 0;
  if ((e > 0 && blink) || (noPower && blink)) { ctx.fillStyle = noPower ? 'rgba(255,90,74,0.28)' : A.on + '44'; ctx.beginPath(); ctx.arc(lx + lw / 2, ly + lh / 2, 4.5, 0, Math.PI * 2); ctx.fill(); }
  R(lx, ly, lw, lh, noPower ? (blink ? '#ff5a4a' : '#7a1f18') : e > 0 && blink ? A.on : A.off);
  if (after >= 0) {
    const cx = 16, cy = A.base, k = after;
    if (k < 0.3) { ctx.globalAlpha = 1 - k / 0.3; for (let j = 0; j < 6; j++) { const a = -Math.PI * (0.1 + 0.8 * hash2(j, Math.floor(game.time * 3), 83)), r = 2 + k * 14; R(cx + Math.cos(a) * r - 0.5, cy - 1 + Math.sin(a) * r * 0.7 - 0.5, 1, 1, j % 2 ? '#ffd166' : '#fff4c2'); } }
    ctx.globalAlpha = 1;
    for (let j = 0; j < 8; j++) { const side = j % 2 ? 1 : -1, r = 3 + k * (10 + (j >> 1) * 2.5), sz = 2 + k * 4; ctx.fillStyle = `rgba(150,128,100,${0.6 * (1 - k)})`; ctx.fillRect(cx + side * r - sz / 2, cy + 1 - k * 3 - (j >> 1) * 0.8 - sz / 2, sz, sz); }
    for (let j = 0; j < 3; j++) { const tx = j % 2 ? 29.5 : 2, ty = A.base + 6; const sx2 = cx + (tx - cx) * k, sy2 = cy - 1 + (ty - cy + 1) * k - Math.sin(k * Math.PI) * (6 + j * 2); R(sx2 - 0.75 + j * 0.6, sy2 - 0.75, 1.5, 1.5, j === 1 ? chipL : chipD); }
  }
  ctx.restore();
  if (e <= 0) return;                              // exhaust: sooty puffs, and a cough on every blow
  const ox = sx - size / 2 + (kx + 1) * p, oy = sy - size / 2 + (ky - 1) * p, u = Math.max(1.5, p * 1.6), n = 4 + Math.round(e * 4);
  for (let k = 0; k < n; k++) {
    const f = (game.time * 0.5 + v * 3 + k / n) % 1, sz = u * (1 + f * 3.4), r = Math.round(30 + f * 85), g = Math.round(28 + f * 78), bl = Math.round(26 + f * 70);
    const a = (0.65 + 0.3 * e) * Math.pow(1 - f, 0.6) * Math.min(1, f * 8);
    ctx.fillStyle = `rgba(${r},${g},${bl},${a})`; ctx.fillRect(ox + Math.sin(f * 6 + v * 9 + k) * u + f * f * size * 0.5 - sz / 2, oy - f * size * 0.9 - sz / 2, sz, sz);
  }
  if (after >= 0 && after < 0.7) { const k = after / 0.7, sz = u * (2.2 + k * 4); ctx.fillStyle = `rgba(24,22,20,${0.75 * (1 - k)})`; ctx.fillRect(ox - sz / 2 + k * u * 2, oy - k * size * 0.3 - sz / 2, sz, sz); }
}
// ---------- people at work: they walk out from farms, cabins and camps to the tiles they work, work a while, and back ----------
const WORKER = { cabin: 'lumberjack', camp: 'miner', farm: 'farmer', farm2: 'farmer', farm3: 'farmer', farm4: 'farmer', derrick: 'miner' };
function drawWorkers(x0, y0, x1, y1, z) {
  if (z < 7) return;
  for (const b of game.buildings) {
    const spr = WORKER[b.type];
    if (!spr || !b.sample || !b.sample.length || underway(b) || !RAS[spr]) continue;
    const bx = b.i % W, by = (b.i / W) | 0;
    if (bx < x0 - 5 || bx > x1 + 5 || by < y0 - 5 || by > y1 + 5) continue;
    const C = owner[b.i] ? countryAt(b.i) : null, crew = C && C.staff < 0.5 ? 1 : 2;   // short-handed: fewer out working
    for (let k = 0; k < crew; k++) {
      const cyc = 9 + k * 2, ph = (game.time + hash2(b.i % 9973, k, 71) * cyc) % cyc;
      const t = b.sample[(Math.floor((game.time + k * 5) / cyc) + k * 3) % b.sample.length];
      const [tx, ty] = tileCenter(t), [hx, hy] = tileCenter(b.i);
      // out (3 s), work (cyc - 6 s), back (3 s)
      const f = ph < 3 ? ph / 3 : ph < cyc - 3 ? 1 : (cyc - ph) / 3, working = ph >= 3 && ph < cyc - 3;
      const wx = lerp(hx, tx, f) + (k ? 0.25 : -0.2), wy = lerp(hy + 0.3, ty, f);
      const [sx, sy] = toScreen(wx, wy), size = z * 0.55, bob = working ? Math.abs(Math.sin(game.time * 6 + k)) * z * 0.08 : Math.abs(Math.sin(game.time * 10 + k)) * z * 0.04;
      ctx.save(); ctx.translate(sx, sy - bob);
      if ((tx < hx) !== (ph >= cyc - 3)) ctx.scale(-1, 1);
      ctx.drawImage(RAS[spr][1], -size / 2, -size, size, size);
      ctx.restore();
    }
  }
}
// ---------- construction crews: scaffolding and builders at every site, a cloud of dust when it's done ----------
// where builder k of a site stands on screen (also used to tap one)
function crewPos(b, k, z) {
  const [sx, sy] = toScreen(...tileCenter(b.i)), u = z, busy = b.site && b.site.crew != null;
  const ang = k * 2.1 + (busy ? 0 : game.time * 0.6), r = u * 0.62;
  const bx = sx + Math.cos(ang) * r, by = sy + Math.sin(ang) * r * 0.45 + u * 0.3;
  const bob = busy ? Math.abs(Math.sin(game.time * 9 + k * 1.7)) * u * 0.1 : 0, size = u * 0.5;
  return { bx, by, bob, size, ang };
}
function drawCrew(b, z) {
  const [sx, sy] = toScreen(...tileCenter(b.i)), u = z, busy = b.site && b.site.crew != null;
  // scaffolding: a timber frame that rises as the work goes on
  const prog = busy ? clamp(1 - (b.site.crew - game.time) / b.site.crewDur, 0, 1) : 0.15;
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = Math.max(1, u * 0.06);
  const h = u * (0.3 + 0.7 * prog);
  ctx.beginPath();                                 // (one stroke for the whole frame: the colour is solid, so it looks the same)
  for (const ox of [-0.45, 0.45]) { ctx.moveTo(sx + ox * u, sy + 0.45 * u); ctx.lineTo(sx + ox * u, sy + 0.45 * u - h); }
  for (let k = 0; k <= 2; k++) { const yy = sy + 0.45 * u - h * k / 2; ctx.moveTo(sx - 0.5 * u, yy); ctx.lineTo(sx + 0.5 * u, yy); }
  ctx.stroke();
  if (!RAS.builder) return;
  for (let k = 0; k < (busy ? 3 : 1); k++) {      // waiting for materials: one builder pacing; building: three hammering
    const { bx, by, bob, size, ang } = crewPos(b, k, z);
    if (busy && sndTalking(b, k)) { ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = `${Math.max(10, size * 0.45)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('💬', bx, by - bob - size * 1.05); }   // talking (tapped)
    ctx.save(); ctx.translate(bx, by - bob); if (Math.cos(ang) > 0) ctx.scale(-1, 1);
    ctx.drawImage(RAS.builder[1], -size / 2, -size, size, size);
    ctx.restore();
  }
}
function drawPuffs(z) {
  for (const p of game.puffs) {
    const [sx, sy] = toScreen(p.x, p.y), k = p.t;
    if (p.ring) {                                  // (2026-12-16) a ring that widens and fades: where you expand or place a building
      const e = 1 - (1 - k) * (1 - k);
      ctx.strokeStyle = p.ring; ctx.globalAlpha = 0.9 * (1 - k); ctx.lineWidth = Math.max(2, z * 0.35) * (1 - k * 0.6);
      ctx.beginPath(); ctx.ellipse(sx, sy, Math.max(6, z * p.r * e), Math.max(4, z * p.r * e * 0.6), 0, 0, Math.PI * 2); ctx.stroke();
      if (k < 0.3) { ctx.beginPath(); ctx.ellipse(sx, sy, Math.max(4, z * p.r * e * 0.55), Math.max(3, z * p.r * e * 0.33), 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1; continue;
    }
    for (let j = 0; j < 9; j++) {
      const a = j / 9 * Math.PI * 2 + p.seed, r = z * (0.4 + k * 1.6), s2 = z * (0.25 + k * 0.5);
      ctx.fillStyle = `rgba(190,170,140,${0.55 * (1 - k)})`;
      ctx.beginPath(); ctx.arc(sx + Math.cos(a) * r, sy + Math.sin(a) * r * 0.5 - k * z * 0.4, s2, 0, Math.PI * 2); ctx.fill();
    }
    if (k < 0.5) { ctx.fillStyle = `rgba(255,240,180,${0.8 * (1 - k * 2)})`; for (let j = 0; j < 5; j++) { const a = j * 1.3 + p.seed; ctx.fillRect(sx + Math.cos(a) * z * k * 2, sy - z * 0.6 - k * z * 1.2 + Math.sin(a) * z * 0.3, 2, 2); } }
  }
}
// a construction site: the building, faint, with a turning gear over it
// the turning gear over a construction site, drawn once at GEAR_STEPS angles (turning a picture on every frame, for
// every site, is slow on some phones)
const GEAR_STEPS = 48, gearFrames = [[], []];
function gearFrame(ang, small = false) {         // small: a 36-pixel copy, for gears drawn small (shrinking the big one each time is slow)
  if (!SPR.gear.complete || !SPR.gear.naturalWidth) return null;
  const k = ((Math.round(ang / (Math.PI * 2) * GEAR_STEPS) % GEAR_STEPS) + GEAR_STEPS) % GEAR_STEPS, set = gearFrames[small ? 1 : 0];
  if (!set[k]) {
    const px = small ? 36 : 72, c = document.createElement('canvas'); c.width = c.height = px;
    const g = c.getContext('2d'); g.translate(px / 2, px / 2); g.rotate(k / GEAR_STEPS * Math.PI * 2); g.drawImage(SPR.gear, -px / 2, -px / 2, px, px);
    set[k] = c;
  }
  return set[k];
}
function drawSites(z) {
  const gs = clamp(z * 1.2, 14, 34), gf = gearFrame(game.time * 1.6, gs * dpr <= 40);
  for (const b of siteBlds()) {
    if (!b.site) continue;
    const [sx, sy] = toScreen(...tileCenter(b.i));
    if (sx < -40 || sy < -40 || sx > cw + 40 || sy > ch + 40) continue;
    if (z >= 6) drawCrew(b, z);
    const s = clamp(z * 1.2, 14, 34);
    if (gf) ctx.drawImage(gf, sx - s / 2, sy - (z >= CFG.cityZoom ? z * 0.9 : 0) - s / 2, s, s);
    if (z >= 3) {
      const left = Object.entries(b.site.need).filter(([, v]) => v >= 0.5).map(([r, v]) => `${Math.ceil(v)} ${r}`).join(' · ');
      if (left) pill(sx, sy + Math.max(16, z * 0.9), b.site.waiting ? `waiting for ${b.site.waiting}` : `${left} on the way`, { size: 9.5, fg: '#f2c14e' });
    }
  }
}
