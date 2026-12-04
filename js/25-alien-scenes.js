'use strict';
// Game Trial · js/25-alien-scenes.js · The alien encounters' scenes.
// Part 25 of 30 of the game's code. Every part shares one global scope; index.html loads them in order (see CLAUDE.md, "Code map").
// =====
// =====================================================================================================
// ---------- the alien encounters' scenes (2026-12-02): the Vel'Shari arrive, the Kraal land ----------
// Previews first (owner: "make a preview link of the cutscenes so we can workshop all of them"): ?cutscene=velshari or
// ?cutscene=kraal (&on=moon or &on=aries: the world the hive-asteroid falls on, if you have it). Nothing in the game changes.
// =====================================================================================================
const cutTau = Math.PI * 2;
// the name of the world in hand, as the astronomers would say it
const cutWorldName = () => WORLD === 0 ? 'Earth' : (WORLDS[WORLD] ? WORLDS[WORLD].name.replace(/^the /, 'the ') : 'this world');
// a caravan-ring seen at a slant from above: a spinning metal wheel with lit windows on its outer face, the strip of land
// and golden spires on its inner face, spokes to a golden hub with a blue crystal heart. rev: 0 … 1 as it appears
function cutCaravanRing(g, x, y, R, t, rev = 1, ang = -0.28, tilt = 0.34) {
  if (rev <= 0) return;
  g.save(); g.translate(x, y); g.rotate(ang);
  const ry = R * tilt, th = Math.max(2, R * 0.075), spin = t * 0.12;
  const P = (a, k = 1) => [Math.cos(a) * R * k, Math.sin(a) * ry * k];
  g.globalAlpha = c01(rev * 1.3);
  // the far half (top): its inner face is seen, the inhabited strip with spires facing us
  g.lineCap = 'butt';
  g.strokeStyle = '#2c3038'; g.lineWidth = th * 1.6; g.beginPath(); g.ellipse(0, 0, R, ry, 0, Math.PI, cutTau); g.stroke();
  const land = g.createLinearGradient(0, -ry, 0, 0); land.addColorStop(0, '#3e6a3a'); land.addColorStop(1, '#88a85a');
  g.strokeStyle = land; g.lineWidth = th * 1.05; g.beginPath(); g.ellipse(0, th * 0.45, R * 0.985, ry * 0.98, 0, Math.PI, cutTau); g.stroke();
  for (let k = 0; k < 70; k++) {                    // golden spires along the inner strip, turning with the ring
    const a = Math.PI + ((k / 70 + spin / cutTau) % 1) * Math.PI, [px, py] = P(a, 0.985), h = th * (0.6 + 0.9 * ((k * 37) % 7) / 7);
    g.strokeStyle = k % 3 ? 'rgba(240,200,110,0.95)' : 'rgba(120,220,255,0.95)'; g.lineWidth = Math.max(0.7, th * 0.12);
    g.beginPath(); g.moveTo(px, py + th * 0.45); g.lineTo(px * 0.995, py + th * 0.45 + h * 0.8); g.stroke();
  }
  // spokes (far ones first) and the hub
  for (let k = 0; k < 6; k++) { const a = spin + k * cutTau / 6, [px, py] = P(a, 0.97);
    g.strokeStyle = Math.sin(a) < 0 ? 'rgba(140,150,165,0.75)' : 'rgba(0,0,0,0)'; g.lineWidth = Math.max(1, th * 0.28); g.beginPath(); g.moveTo(0, 0); g.lineTo(px, py); g.stroke(); }
  const hr = R * 0.12, hg = g.createRadialGradient(-hr * 0.3, -hr * 0.4, 0, 0, 0, hr);
  hg.addColorStop(0, '#fff2c0'); hg.addColorStop(0.5, '#d9a440'); hg.addColorStop(1, '#5a3c14');
  g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, hr, hr * 0.62, 0, 0, cutTau); g.fill();
  for (let k = 0; k < 8; k++) { const a = spin * 2 + k * cutTau / 8; g.fillStyle = 'rgba(255,240,190,0.9)'; g.fillRect(Math.cos(a) * hr * 1.05 - 1, Math.sin(a) * hr * 0.66 - 1, 2.2, 2.2); }   // docks
  const cg = g.createRadialGradient(0, 0, 0, 0, 0, hr * 0.5); cg.addColorStop(0, '#e8fbff'); cg.addColorStop(0.5, '#59d8ff'); cg.addColorStop(1, 'rgba(40,140,255,0)');
  g.fillStyle = cg; g.beginPath(); g.arc(0, 0, hr * 0.5, 0, cutTau); g.fill();
  for (let k = 0; k < 6; k++) { const a = spin + k * cutTau / 6, [px, py] = P(a, 0.97);
    if (Math.sin(a) >= 0) { g.strokeStyle = 'rgba(170,180,195,0.9)'; g.lineWidth = Math.max(1, th * 0.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(px, py); g.stroke(); } }
  // the near half (bottom): the outer face, lit metal with rows of windows
  const met = g.createLinearGradient(0, 0, 0, ry + th); met.addColorStop(0, '#5a606b'); met.addColorStop(0.6, '#a9b0ba'); met.addColorStop(1, '#40454e');
  g.strokeStyle = met; g.lineWidth = th * 2; g.beginPath(); g.ellipse(0, th * 0.5, R, ry, 0, 0, Math.PI); g.stroke();
  for (let row = 0; row < 3; row++) for (let k = 0; k < 120; k++) {
    const a = ((k / 120 + spin / cutTau) % 1) * Math.PI, [px, py] = P(a), on = (k * 13 + row * 7) % 9 !== 0;
    if (!on) continue;
    g.fillStyle = row === 1 ? 'rgba(255,214,140,0.95)' : 'rgba(255,240,200,0.7)';
    g.fillRect(px - 0.8, py + th * (0.05 + row * 0.42), Math.max(1, th * 0.18), Math.max(0.8, th * 0.12));
  }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = Math.max(0.6, th * 0.15); g.beginPath(); g.ellipse(0, th * 0.5 - th, R, ry, 0, 0.15, Math.PI - 0.15); g.stroke();   // its top edge catching the light
  g.restore();
  if (rev < 1) {                                     // appearing: a shimmer of gold and blue light round it
    g.save(); g.globalCompositeOperation = 'lighter';
    const a = 1 - rev, hl = g.createRadialGradient(x, y, R * 0.2, x, y, R * 1.5);
    hl.addColorStop(0, `rgba(255,230,170,${0.55 * a})`); hl.addColorStop(0.6, `rgba(110,190,255,${0.3 * a})`); hl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = hl; g.beginPath(); g.arc(x, y, R * 1.5, 0, cutTau); g.fill(); g.restore();
  }
}
// space folding open: stars smeared round a point, rings of light, a dark heart (s: 0 … 1 how far it has opened)
function cutFold(g, x, y, r, s, t) {
  if (s <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 40; k++) {                    // starlight pulled into arcs round the point
    const rr = r * (0.3 + (k * 0.618 % 1) * 1.4), a0 = k * 2.39 + t * (0.6 + (k % 5) * 0.15), len = 0.3 + s * 1.3;
    g.strokeStyle = `rgba(${200 + (k % 3) * 20},${215 + (k % 2) * 30},255,${0.35 * s})`; g.lineWidth = 1 + (k % 3) * 0.4;
    g.beginPath(); g.ellipse(x, y, rr, rr * 0.55, -0.28, a0, a0 + len); g.stroke();
  }
  for (let k = 0; k < 3; k++) { const p = (t * 0.7 + k / 3) % 1; cutRing(g, x, y, r * (0.2 + p * 1.6), 2 + 6 * (1 - p), 'rgba(140,200,255,0.9)', s * (1 - p) * 0.8); }
  g.restore();
  const dk = g.createRadialGradient(x, y, 0, x, y, r * 0.5 * s); dk.addColorStop(0, `rgba(0,0,6,${0.9 * s})`); dk.addColorStop(1, 'rgba(0,0,6,0)');
  g.fillStyle = dk; g.beginPath(); g.arc(x, y, r * 0.5 * s, 0, cutTau); g.fill();
}
// a magnetic-sail freighter: a speck of gold ship in a faint loop of glowing wire
function cutMagsail(g, x, y, s, a) {
  g.save(); g.globalAlpha = c01(a);
  g.strokeStyle = 'rgba(140,220,255,0.45)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, s, s * 0.45, -0.3, 0, cutTau); g.stroke();
  g.strokeStyle = 'rgba(140,220,255,0.18)'; g.beginPath(); for (let k = 0; k < 6; k++) { const q = k * cutTau / 6; g.moveTo(x, y); g.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s * 0.45); } g.stroke();
  g.fillStyle = '#ffd77a'; g.fillRect(x - 2, y - 1, 4, 2);
  g.restore();
}
// a column of light from the sky to (x, y): w its width, a its strength
function cutBeamDown(g, x, y, w, a, t) {
  if (a <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createLinearGradient(x - w, 0, x + w, 0);
  gr.addColorStop(0, 'rgba(255,210,120,0)'); gr.addColorStop(0.35, `rgba(255,215,130,${0.35 * a})`); gr.addColorStop(0.5, `rgba(255,250,225,${0.85 * a})`); gr.addColorStop(0.65, `rgba(120,220,255,${0.35 * a})`); gr.addColorStop(1, 'rgba(120,220,255,0)');
  g.fillStyle = gr; g.fillRect(x - w, 0, w * 2, y);
  const pool = g.createRadialGradient(x, y, 0, x, y, w * 2.2); pool.addColorStop(0, `rgba(255,245,210,${0.8 * a})`); pool.addColorStop(1, 'rgba(255,200,100,0)');
  g.fillStyle = pool; g.beginPath(); g.ellipse(x, y, w * 2.2, w * 0.8, 0, 0, cutTau); g.fill();
  for (let k = 0; k < 40; k++) {                    // motes of light rising in the beam
    const p = (t * 0.35 + k * 0.137) % 1, px = x + Math.sin(k * 7.1 + t * 2) * w * 0.6, py = y - p * y;
    g.fillStyle = `rgba(255,240,200,${a * (1 - p)})`; g.fillRect(px, py, 2, 2);
  }
  g.restore();
}
// a Vel'Shari standing side on, facing left: feet at (x, y), h tall to the top of its crest. talk: its skin ripples
// with colour (how they speak); u: 0 … 1 as it forms in the beam
function cutVelshari(g, x, y, h, t, talk = 0, u = 1) {
  if (u <= 0) return;
  g.save(); g.translate(x, y); g.scale(h / 105, h / 105);
  g.globalAlpha = c01(u);
  const sway = Math.sin(t * 1.3) * 1.2;
  // shadow on the ground
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(18, 1, 40, 4, 0, 0, cutTau); g.fill();
  // the tail of eyed plumes, trailing back and down
  const plume = (x0, y0, x1, y1, cx, cy, col, eye) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#5a2d8a'); gr.addColorStop(0.55, col); gr.addColorStop(1, '#f2c14e');
    g.strokeStyle = gr; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(x1, y1, 4.2, 2.6, Math.atan2(y1 - cy, x1 - cx), 0, cutTau); g.fill();
    if (eye) { g.fillStyle = '#f2c14e'; g.beginPath(); g.arc(x1, y1, 2.2, 0, cutTau); g.fill(); g.fillStyle = '#1aa6a0'; g.beginPath(); g.arc(x1, y1, 1.2, 0, cutTau); g.fill(); g.fillStyle = '#0b2033'; g.beginPath(); g.arc(x1, y1, 0.55, 0, cutTau); g.fill(); }
  };
  plume(38, -42, 82, -30 + sway, 64, -48, '#d0402e', 1); plume(38, -40, 86, -14 + sway, 66, -34, '#8a3fd0', 1);
  plume(37, -38, 78, 0 + sway, 60, -22, '#1aa6a0', 1); plume(36, -37, 66, 4 + sway, 52, -14, '#d0402e', 1); plume(38, -44, 74, -44 + sway, 60, -56, '#e8a03a', 1);
  // legs: four, thin, with the knee bending backwards like a bird's, clawed feet
  const leg = (hx, hy, dx, shade) => {
    g.strokeStyle = shade; g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 3.6; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - 5 + dx, -21); g.stroke();
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(hx - 5 + dx, -21); g.lineTo(hx + 4 + dx, -8); g.lineTo(hx - 1 + dx, -0.5); g.stroke();
    g.strokeStyle = '#d9c9a0'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 1 + dx, -0.5); g.lineTo(hx - 6 + dx, 0); g.moveTo(hx - 1 + dx, -0.5); g.lineTo(hx - 4 + dx, 1.2); g.moveTo(hx - 1 + dx, -0.5); g.lineTo(hx + 3 + dx, 0.6); g.stroke();
  };
  leg(30, -34, 2, '#3b2a6e'); leg(2, -36, -1, '#3b2a6e');            // the far legs, darker
  // the body: long and low behind, rising at the front; iridescent purple and blue, lit from above
  const sk = g.createLinearGradient(0, -60, 0, -26); sk.addColorStop(0, '#8fb4ff'); sk.addColorStop(0.35, '#6a5ad8'); sk.addColorStop(0.8, '#4a2c8a'); sk.addColorStop(1, '#2a1650');
  g.fillStyle = sk; g.beginPath(); g.moveTo(-6, -40); g.quadraticCurveTo(10, -52, 30, -48); g.quadraticCurveTo(44, -44, 40, -36); g.quadraticCurveTo(30, -27, 10, -29); g.quadraticCurveTo(-4, -30, -6, -40); g.fill();
  // chest and neck: the long curved neck with cream plates down its front
  g.fillStyle = sk; g.beginPath(); g.moveTo(-8, -36); g.quadraticCurveTo(-12, -52, -10, -62); g.quadraticCurveTo(-12, -76, -20, -86); g.lineTo(-13, -90); g.quadraticCurveTo(-2, -76, 0, -62); g.quadraticCurveTo(4, -50, 6, -40); g.closePath(); g.fill();
  g.fillStyle = '#e9dcb4'; for (let k = 0; k < 9; k++) { const q = k / 8, px = cLerp(-11, -19, q * q) - 1, py = cLerp(-44, -84, q); g.beginPath(); g.ellipse(px, py, 2.4, 2.1, 0.3, 0, cutTau); g.fill(); }
  // colour patterns rippling over the skin: how they talk
  if (talk > 0) for (let k = 0; k < 14; k++) {
    const p = (t * 1.6 + k * 0.23) % 1, px = cLerp(36, -8, p) + Math.sin(k) * 3, py = -40 + Math.sin(k * 2.3) * 6 - p * 8;
    const hue = (t * 120 + k * 40) % 360;
    g.fillStyle = `hsla(${hue},95%,70%,${0.8 * talk * Math.sin(p * Math.PI)})`; g.beginPath(); g.arc(px, py, 1.6 + (k % 3) * 0.6, 0, cutTau); g.fill();
  }
  leg(24, -32, 0, '#4b3590'); leg(-2, -34, 1, '#4b3590');             // the near legs
  // arms: slender, three clawed fingers, one hand raised in greeting
  g.strokeStyle = '#5a49b8'; g.lineCap = 'round'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(-6, -60); g.lineTo(-16, -50); g.lineTo(-13, -40); g.stroke();
  const raise = c01(talk);
  g.beginPath(); g.moveTo(-4, -60); g.lineTo(-20, -60 - raise * 6); g.lineTo(-26, -66 - raise * 10); g.stroke();
  g.strokeStyle = '#e9dcb4'; g.lineWidth = 0.9; g.beginPath();
  for (const [hx, hy, a] of [[-13, -40, 1.5], [-26, -66 - raise * 10, -1.7]]) for (const d of [-0.5, 0, 0.5]) { g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a + d) * 4, hy + Math.sin(a + d) * 4); }
  g.stroke();
  // the gold harness and the contract crystal on the chest, glowing
  g.strokeStyle = '#e8b84a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -64); g.quadraticCurveTo(-2, -52, 8, -46); g.stroke();
  const cr = g.createRadialGradient(-6, -56, 0, -6, -56, 7); cr.addColorStop(0, 'rgba(230,255,255,1)'); cr.addColorStop(0.4, 'rgba(90,220,255,0.9)'); cr.addColorStop(1, 'rgba(40,140,255,0)');
  g.fillStyle = cr; g.beginPath(); g.arc(-6, -56, 7, 0, cutTau); g.fill();
  g.fillStyle = '#bff4ff'; g.beginPath(); g.moveTo(-6, -59.5); g.lineTo(-3.5, -56); g.lineTo(-6, -52.5); g.lineTo(-8.5, -56); g.closePath(); g.fill();
  // the head: a bird's, a hooked cream beak, a big amber eye, a crest of long red and gold plumes swept back
  for (let k = 0; k < 6; k++) {
    const gr = g.createLinearGradient(-16, -94, 14, -104); gr.addColorStop(0, '#f2c14e'); gr.addColorStop(0.5, '#e0502e'); gr.addColorStop(1, '#9a1e22');
    g.strokeStyle = gr; g.lineWidth = 2.6 - k * 0.25; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-17, -93); g.quadraticCurveTo(-4, -104 - k * 1.5 + sway * 0.4, 12 + k * 2, -100 + k * 3.2 + sway); g.stroke();
  }
  const hd = g.createRadialGradient(-22, -92, 1, -19, -88, 9); hd.addColorStop(0, '#9ec2ff'); hd.addColorStop(1, '#4b3590');
  g.fillStyle = hd; g.beginPath(); g.ellipse(-19, -89, 8, 6, -0.25, 0, cutTau); g.fill();
  g.fillStyle = '#efe2bd'; g.beginPath(); g.moveTo(-25, -92); g.quadraticCurveTo(-36, -92, -38, -86); g.quadraticCurveTo(-37, -83, -35, -84); g.quadraticCurveTo(-33, -87, -25, -86); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,70,40,0.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(-25, -88.5); g.lineTo(-35, -86.5); g.stroke();
  g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(-21, -91, 2.3, 0, cutTau); g.fill();
  g.fillStyle = '#1a0d02'; g.beginPath(); g.arc(-21.4, -91, 1.1, 0, cutTau); g.fill();
  g.fillStyle = '#fff'; g.fillRect(-20.6, -92.2, 0.7, 0.7);
  // forming in the beam: bright scan lines over it
  if (u < 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u; g.fillStyle = 'rgba(255,240,200,0.6)'; for (let k = 0; k < 22; k++) g.fillRect(-40, -106 + k * 5 + ((t * 30) % 5), 130, 1.4); }
  g.restore();
}
// the hive-asteroid up close: a dark, pitted rock riddled with six-sided holes; things move inside them, thin legs reach
// out, and vents at its back burn pale fuel the hive makes in its own bodies. (x, y) centre, r its size, t time
function cutHiveRock(g, S, x, y, r, t, burn = 1) {
  const sh = cutRand(S, 'rock', 28, (q, i) => 0.78 + q() * 0.3);
  const rot = t * 0.08;
  // the exhaust: pulses of pale blue-white fire from the vents behind it
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const a = rot + Math.PI * 0.15 + (k - 1) * 0.35, vx = x + Math.cos(a) * r * 0.85, vy = y + Math.sin(a) * r * 0.85, pulse = 0.6 + 0.4 * Math.sin(t * 9 + k * 2);
    const L = r * (1.4 + 0.6 * pulse) * burn, ex = vx + Math.cos(a) * L, ey = vy + Math.sin(a) * L;
    const gr = g.createLinearGradient(vx, vy, ex, ey); gr.addColorStop(0, `rgba(230,250,255,${0.9 * burn})`); gr.addColorStop(0.3, `rgba(150,220,200,${0.5 * burn})`); gr.addColorStop(1, 'rgba(80,160,140,0)');
    g.strokeStyle = gr; g.lineWidth = r * 0.22 * pulse; g.lineCap = 'round'; g.beginPath(); g.moveTo(vx, vy); g.lineTo(ex, ey); g.stroke();
  }
  g.restore();
  // the rock
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); sh.forEach((k, i) => { const a = i / sh.length * cutTau, px = Math.cos(a) * r * k, py = Math.sin(a) * r * k * 0.86; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath();
  const rg = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.1); rg.addColorStop(0, '#6b5d52'); rg.addColorStop(0.55, '#3a302b'); rg.addColorStop(1, '#120e0d');
  g.fillStyle = rg; g.fill();
  g.save(); g.clip();
  // pits and old craters
  for (const [px, py, pr] of cutRand(S, 'pits', 26, q => [(q() - 0.5) * 1.8, (q() - 0.5) * 1.6, 0.04 + q() * 0.12])) {
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(px * r, py * r, pr * r, 0, cutTau); g.fill();
    g.strokeStyle = 'rgba(160,140,120,0.25)'; g.lineWidth = 1; g.beginPath(); g.arc(px * r - pr * r * 0.2, py * r - pr * r * 0.2, pr * r, Math.PI * 0.9, Math.PI * 1.7); g.stroke();
  }
  // the hive's six-sided holes, faintly green inside, with glistening bodies shifting in them
  for (const [px, py, hr, ph] of cutRand(S, 'hex', 34, q => [(q() - 0.5) * 1.5, (q() - 0.5) * 1.3, 0.035 + q() * 0.05, q() * 9])) {
    const hx = px * r, hy = py * r, s2 = hr * r;
    g.fillStyle = '#050403'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * cutTau / 6; k ? g.lineTo(hx + Math.cos(a) * s2, hy + Math.sin(a) * s2) : g.moveTo(hx + Math.cos(a) * s2, hy + Math.sin(a) * s2); } g.closePath(); g.fill();
    const gl = g.createRadialGradient(hx, hy, 0, hx, hy, s2); gl.addColorStop(0, `rgba(120,255,90,${0.25 + 0.2 * Math.sin(t * 3 + ph)})`); gl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gl; g.fill();
    if (Math.sin(t * 2.3 + ph) > 0.2) { g.fillStyle = 'rgba(190,200,160,0.7)'; g.fillRect(hx - s2 * 0.3 + Math.sin(t * 7 + ph) * s2 * 0.3, hy - s2 * 0.2, s2 * 0.25, s2 * 0.12); }   // a glint of wet chitin
    if (Math.sin(t * 1.7 + ph * 2) > 0.55) {             // a thin jointed leg reaching out and feeling the dark
      const a = ph + Math.sin(t * 5 + ph) * 0.4, L = s2 * 3;
      g.strokeStyle = '#1b1410'; g.lineWidth = Math.max(1, s2 * 0.18); g.lineJoin = 'round';
      g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a) * L * 0.6, hy + Math.sin(a) * L * 0.6 - s2); g.lineTo(hx + Math.cos(a + 0.6) * L, hy + Math.sin(a + 0.6) * L); g.stroke();
    }
  }
  const lt = g.createLinearGradient(-r, -r, r, r); lt.addColorStop(0, 'rgba(255,235,200,0.12)'); lt.addColorStop(0.45, 'rgba(0,0,0,0)'); lt.addColorStop(1, 'rgba(0,0,0,0.75)');
  g.fillStyle = lt; g.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);       // lit from the upper left, the far side in shadow
  g.restore();
  g.strokeStyle = 'rgba(220,200,170,0.35)'; g.lineWidth = Math.max(1, r * 0.02); g.beginPath(); sh.forEach((k, i) => { const a = i / sh.length * cutTau; if (a > Math.PI * 0.9 && a < Math.PI * 1.75) g.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k * 0.86); }); g.stroke();   // the sunlit rim
  g.restore();
}
// a Kraal soldier up close, coming over the crater's rim: broad armoured head-shield edged with spines, a cluster of glossy
// eyes, huge hooked mandibles opening and closing, acid dripping and smoking where it falls, serrated forelegs raised.
// (x, y): the bottom middle; h: its height on screen; open: 0 … 1 how wide the mandibles gape
function cutKraal(g, x, y, h, t, open = 0.5) {
  g.save(); g.translate(x, y); g.scale(h / 100, h / 100);
  const chit = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#4a3a2c'); gr.addColorStop(0.45, '#1c1511'); gr.addColorStop(0.7, '#2c3a26'); gr.addColorStop(1, '#0a0807'); return gr; };
  const bob = Math.sin(t * 3) * 1.5;
  // the body behind: plated segments, spines along the back
  g.fillStyle = chit(-40, -60, 40, 0); g.beginPath(); g.ellipse(0, -18, 46, 22, 0, Math.PI, cutTau); g.fill();
  g.fillStyle = '#0d0a08'; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(k * 10 - 3, -32 + Math.abs(k) * 2); g.lineTo(k * 10 + k * 1.5, -52 + Math.abs(k) * 4); g.lineTo(k * 10 + 3, -32 + Math.abs(k) * 2); g.fill(); }
  // forelegs: raised scythes with saw teeth, twitching
  for (const sd of [-1, 1]) {
    const tw = Math.sin(t * 6 + sd) * 3;
    g.strokeStyle = '#1a1410'; g.lineWidth = 6; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(sd * 22, -30); g.lineTo(sd * 42, -62 + tw); g.lineTo(sd * 30, -92 + tw); g.stroke();
    g.strokeStyle = 'rgba(150,160,120,0.35)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(sd * 21, -32); g.lineTo(sd * 40, -63 + tw); g.stroke();
    g.fillStyle = '#0a0807'; for (let k = 0; k < 6; k++) { const q = k / 6, px = cLerp(sd * 42, sd * 30, q), py = cLerp(-62, -92, q) + tw; g.beginPath(); g.moveTo(px, py); g.lineTo(px - sd * 6, py + 2); g.lineTo(px, py + 4); g.fill(); }
  }
  // the head-shield: wide, ridged, its edge lined with spines
  g.save(); g.translate(0, bob);
  g.fillStyle = chit(-30, -70, 30, -20); g.beginPath(); g.moveTo(-34, -40); g.quadraticCurveTo(-30, -74, 0, -78); g.quadraticCurveTo(30, -74, 34, -40); g.quadraticCurveTo(18, -30, 0, -28); g.quadraticCurveTo(-18, -30, -34, -40); g.fill();
  g.strokeStyle = 'rgba(170,190,140,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-24, -66); g.quadraticCurveTo(0, -76, 24, -66); g.moveTo(0, -77); g.lineTo(0, -46); g.stroke();
  g.fillStyle = '#0a0807'; for (let k = 0; k < 11; k++) { const a = Math.PI * (1.08 + k * 0.084), px = Math.cos(a) * 34, py = -40 + Math.sin(a) * 36; g.beginPath(); g.moveTo(px - 2, py); g.lineTo(px * 1.25, py * 1.12 - 4); g.lineTo(px + 2, py); g.fill(); }
  // the eyes: a cluster of small glossy black domes, each with a sick glint
  for (const [ex, ey, er] of [[-9, -50, 3.2], [9, -50, 3.2], [-15, -45, 2.4], [15, -45, 2.4], [-5, -57, 2], [5, -57, 2], [-12, -56, 1.6], [12, -56, 1.6]]) {
    g.fillStyle = '#020202'; g.beginPath(); g.arc(ex, ey, er, 0, cutTau); g.fill();
    g.fillStyle = 'rgba(255,60,40,0.55)'; g.beginPath(); g.arc(ex + er * 0.3, ey + er * 0.3, er * 0.35, 0, cutTau); g.fill();
    g.fillStyle = 'rgba(230,255,220,0.8)'; g.fillRect(ex - er * 0.45, ey - er * 0.5, er * 0.35, er * 0.35);
  }
  // antennae, whipping
  g.strokeStyle = '#120d0a'; g.lineWidth = 1.4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 6, -70); g.quadraticCurveTo(sd * 30, -110 + Math.sin(t * 4 + sd) * 8, sd * 60 + Math.sin(t * 3) * 6, -118); g.stroke(); }
  // the mouth: palps working, and the mandibles: two great curved hooks with inner teeth
  g.fillStyle = '#3a1512'; g.beginPath(); g.ellipse(0, -30, 10 * (0.4 + open), 6, 0, 0, cutTau); g.fill();
  g.strokeStyle = '#2a1e16'; g.lineWidth = 2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 4, -32); g.quadraticCurveTo(sd * 8, -24 + Math.sin(t * 9) * 2, sd * 5, -18); g.stroke(); }
  for (const sd of [-1, 1]) {
    const o = 0.25 + open * 0.55;
    g.save(); g.translate(sd * 15, -31); g.rotate(sd * o * 1.2); g.scale(1.55, 1.55);
    const mg = g.createLinearGradient(0, 0, sd * 10, 30); mg.addColorStop(0, '#3a2c20'); mg.addColorStop(1, '#0b0806');
    g.fillStyle = mg; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(sd * 22, 4, sd * 6, 34); g.quadraticCurveTo(sd * 2, 26, sd * 6, 20); g.quadraticCurveTo(sd * 10, 6, -sd * 2, 4); g.closePath(); g.fill();
    g.fillStyle = '#d8d2b0'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sd * (3 + k), 8 + k * 6); g.lineTo(-sd * (1 - k * 0.3), 10 + k * 6); g.lineTo(sd * (4 + k), 12 + k * 6); g.fill(); }
    // acid at the tip: a glowing drop, falling and smoking
    const dp = (t * 0.9 + (sd > 0 ? 0.5 : 0)) % 1;
    g.fillStyle = 'rgba(160,255,60,0.95)'; g.shadowColor = '#9bff3a'; g.shadowBlur = 8;
    g.beginPath(); g.arc(sd * 6, 35, 1.8, 0, cutTau); g.fill();
    g.beginPath(); g.ellipse(sd * 6, 35 + dp * 30, 1.4, 2.2, 0, 0, cutTau); g.fill();
    g.shadowBlur = 0; g.restore();
  }
  // strings of saliva between the mandibles
  g.strokeStyle = 'rgba(200,230,170,0.35)'; g.lineWidth = 0.7; g.beginPath();
  for (let k = 0; k < 3; k++) { const sp = 10 + open * 22; g.moveTo(-sp, -14 + k * 9); g.quadraticCurveTo(0, -6 + k * 9 + open * 8, sp, -14 + k * 9); }
  g.stroke();
  g.restore();
  g.restore();
}
// the swarm pouring out of (x, y): thousands of dark bodies in columns, and the stain of the land they hold, reaching
// out in fingers. R: how far it has spread (screen pixels); t: seconds since it started
function cutSwarm(g, S, x, y, R, t) {
  if (R <= 0) return;
  const fingers = cutRand(S, 'fing', 14, (q, i) => [i / 14 * cutTau + (q() - 0.5) * 0.4, 0.55 + q() * 0.75, q()]);
  // the stain: a dark, lumpy blot with crooked fingers reaching out, each a chain of blobs wandering as it goes
  g.save();
  const blobs = cutRand(S, 'blobs', 1, () => {
    const q = mulberry32(S.seed + 4242), L = [];
    for (let k = 0; k < 40; k++) { const a = q() * cutTau, d = Math.sqrt(q()) * 0.45; L.push([Math.cos(a) * d, Math.sin(a) * d, 0.12 + q() * 0.14, 0]); }
    for (const [fa, fl] of fingers) {
      let a = fa, px = 0, py = 0, w = 0.16;
      for (let st = 0; st < 26; st++) {
        a += (q() - 0.5) * 0.5; px += Math.cos(a) * fl * 0.045; py += Math.sin(a) * fl * 0.045; w *= 0.94;
        L.push([px, py, w + q() * 0.03, Math.hypot(px, py)]);
        if (q() < 0.12) { let b2 = a + (q() < 0.5 ? 0.9 : -0.9), bx = px, by = py, bw = w * 0.8; for (let j = 0; j < 8; j++) { b2 += (q() - 0.5) * 0.5; bx += Math.cos(b2) * fl * 0.04; by += Math.sin(b2) * fl * 0.04; bw *= 0.9; L.push([bx, by, bw, Math.hypot(bx, by)]); } }
      }
    }
    return L;
  })[0];
  g.fillStyle = 'rgba(18,10,8,0.85)'; g.beginPath();
  for (const [bx, by, br, d] of blobs) { if (d > 1) continue; const rr = br * R * (0.9 + 0.1 * Math.sin(t * 3 + bx * 40)); g.moveTo(x + bx * R + rr, y + by * R); g.arc(x + bx * R, y + by * R, rr, 0, cutTau); }
  g.fill();
  // the bodies: columns streaming out along the fingers, the rest seething in the stain
  const bugs = cutRand(S, 'bugs', 2400, (q, i) => { const F = fingers[i % fingers.length]; return [F[0] + (q() - 0.5) * 0.22, F[1], q(), q()]; });
  g.fillStyle = 'rgba(40,26,18,0.95)';
  for (const [a, fl, p0, j] of bugs) {
    const p = (p0 + t * (0.18 + j * 0.12)) % 1, rr = R * fl * p * 1.02, w = Math.sin(t * 8 + j * 40) * 2;
    const px = x + Math.cos(a) * rr - Math.sin(a) * w, py = y + Math.sin(a) * rr + Math.cos(a) * w;
    g.fillRect(px, py, 1.6, 1.6);
  }
  g.fillStyle = 'rgba(150,170,120,0.55)'; for (let k = 0; k < 140; k++) { const [a, fl, p0, j] = bugs[k * 17]; const p = (p0 + t * 0.25) % 1; g.fillRect(x + Math.cos(a) * R * fl * p, y + Math.sin(a) * R * fl * p - 1, 1, 1); }   // a glint here and there
  g.restore();
}
// a bright warning sign with a count of them: ☣ and the number
function cutHazard(g, x, y, n, a) {
  g.save(); g.globalAlpha = c01(a);
  const s = Math.max(15, Math.min(24, cw / 22));
  g.font = `700 ${s}px ${CUT_MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = '☣ ' + Math.round(n).toLocaleString('en-US'), w = g.measureText(txt).width + s;
  g.fillStyle = 'rgba(20,0,0,0.8)'; g.fillRect(x - w / 2, y - s * 0.8, w, s * 1.6);
  g.strokeStyle = Math.sin(CUT.t * 8) > 0 ? '#ff3a2a' : '#ffcc33'; g.lineWidth = 2; g.strokeRect(x - w / 2, y - s * 0.8, w, s * 1.6);
  g.fillStyle = '#ffdd55'; g.fillText(txt, x, y + 1);
  g.restore();
}
// where the hive-asteroid comes down (a spot on your main territory on the world in hand, else near the middle)
// where the Vel'Shari envoy is beamed down: just south of the middle of your main territory (clear of the town's name)
function cutEnvoySpot(S) { if (!S.env) S.env = { x: S.main.x + 3, y: S.main.y + 9 }; return S.env; }
function cutLandSpot(S) { if (!S.land) { const [x, y] = krRandomSpot(); S.land = { x, y }; } return S.land; }   // (in play: set to where it really lands)

CUT_TEXT.vsLog = ['OBSERVATORY · NIGHT SHIFT', 'Faint light bending near {world}.', 'Instruments check out. It is not a fault.'];
CUT_TEXT.vsHere = ['OBJECT IN HIGH ORBIT.', 'SIZE: 41 KILOMETRES ACROSS.', 'IT WAS NOT THERE ONE SECOND AGO.'];
CUT_TEXT.vsGreet = name => `Well met, ${name}.\nWe are the Vel'Shari. We have been listening to your little world for a long time.\nYou have climbed far, for so young a people.\nCome. Let us trade.`;
CUT_TEXT.vsSkin = '[ Colours ripple across its skin. Your translators struggle to keep up. ]';
CUT_TEXT.krLanded = world => `THE KRAAL HAVE LANDED ON ${world.toUpperCase()}.`;

// the Vel'Shari arrive: light bends beside your world, space folds open, and their ring is suddenly there, forty
// kilometres of it; one of them is sent down in a column of light to stand in your land
CUT_SCENES.velshari = [
  cutOut(4),
  { d: 2, cam: e => cutCam(cutPlanet(1), cutPlanet(1.9), cE(e)) },
  // something is wrong: light bends beside the planet
  { d: 5, cam: () => cutCam(cutPlanet(1.9), cutPlanet(1.9), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), tall = ch > cw; S.fx = tall ? P.x : P.x + P.r * 1.75; S.fy = tall ? P.y - P.r * 1.75 : P.y - P.r * 0.25;
      cutFold(g, S.fx, S.fy, P.r * 1.1, cE(e) * 0.9, t);
      const L = CUT_TEXT.vsLog; cutText(g, L[0], cutN(t, 30), { y: 0.08, size: 15, color: '#9fd8ff', font: CUT_MONO, band: 0.4 });
      if (t > 1.2) cutText(g, L[1].replace('{world}', cutWorldName()), cutN(t - 1.2, 30), { y: 0.14, size: 15, color: '#cfe8ff', font: CUT_MONO, band: 0 });
      if (t > 3) cutText(g, L[2], cutN(t - 3, 30), { y: 0.19, size: 15, color: '#cfe8ff', font: CUT_MONO, band: 0 }); } },
  // space folds open with a flash, and the ring is there
  { d: 3.5, cam: () => cutCam(cutPlanet(1.9), cutPlanet(1.9), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), R = P.r * 1.2;
      const shake = Math.max(0, 1 - t / 1.2) * 6; g.save(); g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      cutFold(g, S.fx, S.fy, P.r * 1.1, 1 - c01(t / 1.4), t + 5);
      cutCaravanRing(g, S.fx, S.fy, R, t, c01((t - 0.25) / 2.2));
      g.restore();
      if (t < 0.9) { g.fillStyle = `rgba(255,248,225,${(1 - t / 0.9) * 0.95})`; g.fillRect(0, 0, cw, ch); }
      cutRing(g, S.fx, S.fy, P.r * (0.4 + t * 1.3), 6, 'rgba(255,230,170,0.9)', 1 - t / 2.2); } },
  // it turns, settles into orbit; freighters with glowing wire sails peel away from its hub
  { d: 7, cam: () => cutCam(cutPlanet(1.9), cutPlanet(1.9), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), tall = ch > cw, k = cE(e);
      const tx = tall ? P.x + P.r * 0.15 : P.x + P.r * 1.35, ty = tall ? P.y - P.r * 1.35 : P.y - P.r * 0.55;
      S.rx = cLerp(S.fx, tx, k); S.ry = cLerp(S.fy, ty, k); S.rR = P.r * cLerp(1.2, 0.85, k);
      cutCaravanRing(g, S.rx, S.ry, S.rR, t + 3.5, 1, -0.28 + k * 0.1);
      for (let i = 0; i < 4; i++) { const q = c01((t - 1 - i * 0.9) / 5); if (q > 0) cutMagsail(g, S.rx + Math.cos(i * 1.7) * S.rR * (0.2 + q * 1.2), S.ry + Math.sin(i * 1.7 + 0.5) * S.rR * 0.4 * (0.2 + q * 1.5), 9 + q * 8, q * 3); }
      const L = CUT_TEXT.vsHere; cutText(g, L[0], cutN(t, 26), { y: 0.82, size: 18, color: '#ffe7b0', font: CUT_MONO, band: 0.5 });
      if (t > 1.6) cutText(g, L[1], cutN(t - 1.6, 26), { y: 0.88, size: 16, color: '#ffe7b0', font: CUT_MONO, band: 0 });
      if (t > 3.6) cutText(g, L[2], cutN(t - 3.6, 22), { y: 0.94, size: 17, color: '#ff9a7a', font: CUT_MONO, band: 0 }); } },
  // down to your land: a column of light from the sky
  { d: 4, cam: (e, t, S) => cutCam(cutPlanet(1.9), { x: cutEnvoySpot(S).x, y: cutEnvoySpot(S).y, zoom: Math.min(14, cutPlanetZoom(1) * 40) }, cE(e)),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), k = cE(e);
      if (k < 0.6) cutCaravanRing(g, cLerp(S.rx, cw * 0.15, k), cLerp(S.ry, -ch * 0.3, k), S.rR * (1 + k * 3), t + 10.5, 1 - k / 0.6, -0.18);
      const [x, y] = toScreen(cutEnvoySpot(S).x, cutEnvoySpot(S).y); cutBeamDown(g, x, y, Math.min(cw, ch) * 0.05, c01((e - 0.55) / 0.3), t); } },
  // the envoy forms in the light, the beam fades
  { d: 4.5, cam: (e, t, S) => { cam.x = cutEnvoySpot(S).x; cam.y = cutEnvoySpot(S).y; cam.zoom = Math.min(14, cutPlanetZoom(1) * 40); },
    draw: (g, e, t, S) => { const [x, y] = toScreen(cutEnvoySpot(S).x, cutEnvoySpot(S).y), h = Math.min(ch * 0.5, cw * 0.62);
      g.fillStyle = `rgba(0,0,10,${0.5 * c01(t / 1)})`; g.fillRect(0, 0, cw, ch);
      const by = y + h * 0.2;
      cutBeamDown(g, x, by, Math.min(cw, ch) * cLerp(0.05, 0.16, c01(t / 1)) * (1 - c01((t - 3) / 1.5) * 0.8), 1 - c01((t - 3) / 1.5), t + 4);
      cutVelshari(g, x - h * 0.1, by, h, t, 0, c01((t - 0.8) / 2.2)); } },
  // it speaks, in colour; the translators catch up; a "!" over its head
  { d: 12, cam: (e, t, S) => { cam.x = cutEnvoySpot(S).x; cam.y = cutEnvoySpot(S).y; cam.zoom = Math.min(14, cutPlanetZoom(1) * 40); },
    draw: (g, e, t, S) => { const [x, y] = toScreen(cutEnvoySpot(S).x, cutEnvoySpot(S).y), h = Math.min(ch * 0.5, cw * 0.62), by = y + h * 0.2;
      g.fillStyle = 'rgba(0,0,10,0.5)'; g.fillRect(0, 0, cw, ch);
      cutVelshari(g, x - h * 0.1, by, h, t + 4.5, t < 10 ? 1 : 0, 1);
      cutText(g, CUT_TEXT.vsSkin, cutN(t, 40), { y: 0.1, size: 14, color: '#bfe6ff', weight: 400, band: 0.4 });
      if (t > 1.8) cutText(g, CUT_TEXT.vsGreet(S.main.name), cutN(t - 1.8, 24), { y: 0.86, size: 18, color: '#ffe9b8', glow: 'rgba(255,190,80,0.6)' });
      if (t > 9.5) { const a = c01((t - 9.5) / 0.6), s = h * 0.12, bob = Math.sin(t * 4) * s * 0.08;
        g.save(); g.globalAlpha = a; g.font = `900 ${s}px ${CUT_SERIF}`; g.textAlign = 'center'; g.fillStyle = '#ffd84a'; g.shadowColor = '#ffb000'; g.shadowBlur = 14;
        g.fillText('!', x - h * 0.28, by - h * 1.02 + bob); g.restore(); } } },
  { d: 1, cam: (e, t, S) => { cam.x = cutEnvoySpot(S).x; cam.y = cutEnvoySpot(S).y; cam.zoom = Math.min(14, cutPlanetZoom(1) * 40); }, draw: (g, e) => cutFade(g, cE(e)) },
];

// the Kraal land: a hive-asteroid out of the dark, crawling with things; it falls on the world, cracks open, and the
// swarm pours out, a stain spreading over the land faster than anything should move
CUT_SCENES.kraal = [
  cutOut(4),
  { d: 2.5, cam: e => cutCam(cutPlanet(1), cutPlanet(2.4), cE(e)) },
  // in the dark between the worlds: the rock tumbling past, close; things moving in its holes
  { d: 7, cover: true,
    draw: (g, e, t, S) => { cutSky(g, '#020205'); const r = Math.min(cw, ch) * 0.42, k = e;
      cutFade(g, 0); cutHiveRock(g, S, cLerp(cw * 1.1, cw * 0.38, k), cLerp(-ch * 0.15, ch * 0.55, k), r * cLerp(0.8, 1.15, k), t);
      cutFade(g, 1 - c01(t / 1.2)); cutFade(g, c01((t - 6.2) / 0.8)); } },
  // the world, and the rock falling on it (burning if the world has air)
  { d: 5, cam: () => cutCam(cutPlanet(2.4), cutPlanet(2.4), 1),
    draw: (g, e, t, S) => { const P = cutPlanetOnScreen(), L = cutLandSpot(S), [lx, ly] = toScreen(L.x, L.y), k = e * e;
      const sx = P.x + P.r * 2.6, sy = P.y - P.r * 2.2, x = cLerp(sx, lx, k), y = cLerp(sy, ly, k), air = WORLD === 0 || (WORLDS[WORLD] && WORLDS[WORLD].air);
      if (air && k > 0.55) { g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(x, y, x + (sx - lx) * 0.15, y + (sy - ly) * 0.15); gr.addColorStop(0, 'rgba(255,220,150,0.95)'); gr.addColorStop(1, 'rgba(255,80,20,0)'); g.strokeStyle = gr; g.lineWidth = 6 * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (sx - lx) * 0.15, y + (sy - ly) * 0.15); g.stroke(); g.restore(); }
      const rr = Math.max(5, P.r * 0.07 * (1 - k * 0.5));
      g.save(); g.globalCompositeOperation = 'lighter'; const hl = g.createRadialGradient(x, y, 0, x, y, rr * 4); hl.addColorStop(0, 'rgba(200,255,220,0.35)'); hl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hl; g.beginPath(); g.arc(x, y, rr * 4, 0, cutTau); g.fill(); g.restore();
      cutHiveRock(g, S, x, y, rr, t + 7, 1 - k * 0.6);
      cutFade(g, 1 - c01(t / 0.6)); } },
  // the impact, close over the land: a flash, the ground shakes, a fireball and a ring of dust
  { d: 4.5, cam: (e, t, S) => { const L = cutLandSpot(S); cutCam({ x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 3 }, { x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 4 }, e); },
    draw: (g, e, t, S) => { const L = cutLandSpot(S), [x, y] = toScreen(L.x, L.y), r = Math.min(cw, ch) * 0.12;
      const shake = Math.max(0, 1 - t / 1.6) * 14; g.save(); g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
      g.fillStyle = 'rgba(20,12,8,0.85)'; g.beginPath(); g.arc(x, y, r * 0.9, 0, cutTau); g.fill();
      cutRing(g, x, y, r * 6 * Math.pow(c01(t / 4), 0.4), 5, 'rgba(230,210,180,0.8)', 1 - c01(t / 4));
      cutSmoke(g, S, x, y, r * 1.6, t - 0.3, 0.75 * (1 - c01((t - 2.5) / 2)), 20);
      cutEjecta(g, S, x, y, r, t);
      cutBoom(g, x, y, r * 3.2 * Math.pow(c01(t / 0.7), 0.5), 1 - c01((t - 0.6) / 1.8));
      g.restore();
      if (t < 0.5) { g.fillStyle = `rgba(255,250,235,${1 - t / 0.5})`; g.fillRect(0, 0, cw, ch); } } },
  // silence. the dust thins; the rock lies cracked open in its crater, green light leaking from the cracks
  { d: 4, cam: (e, t, S) => { const L = cutLandSpot(S); cam.x = L.x; cam.y = L.y; cam.zoom = cutPlanetZoom(1) * 4; },
    draw: (g, e, t, S) => { const L = cutLandSpot(S), [x, y] = toScreen(L.x, L.y), r = Math.min(cw, ch) * 0.12;
      g.fillStyle = 'rgba(20,12,8,0.85)'; g.beginPath(); g.arc(x, y, r * 0.9, 0, cutTau); g.fill();
      cutEjecta(g, S, x, y, r, 4.5 + t);
      cutHiveRock(g, S, x, y, r * 0.62, 12, 0);
      g.save(); g.strokeStyle = `rgba(140,255,80,${0.4 + 0.5 * e})`; g.shadowColor = '#8cff50'; g.shadowBlur = 10; g.lineWidth = 2;
      for (const [a, l] of cutRand(S, 'crack', 7, q => [q() * cutTau, 0.4 + q() * 0.6])) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.62 * l * e, y + Math.sin(a) * r * 0.55 * l * e); g.stroke(); }
      g.restore();
      cutSmoke(g, S, x, y, r * 1.6, 4.5 + t, 0.4 * (1 - e), 16); } },
  // one of them climbs over the rim, close: mandibles opening, acid dripping
  { d: 5, cover: true,
    draw: (g, e, t) => { const sk = g.createLinearGradient(0, 0, 0, ch); sk.addColorStop(0, '#1a1410'); sk.addColorStop(0.6, '#3a2a1c'); sk.addColorStop(1, '#0b0806'); g.fillStyle = sk; g.fillRect(0, 0, cw, ch);
      for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(160,130,100,${0.05 + (k % 4) * 0.02})`; g.beginPath(); g.arc((k * 97 + t * 20) % cw, ch * (0.2 + (k * 0.37 % 0.6)), 30 + k * 3, 0, cutTau); g.fill(); }   // drifting dust
      const h = Math.min(ch * 0.62, cw * 1.05), rise = cE(c01(t / 2.2));
      cutKraal(g, cw / 2, ch * 0.84 + h * 0.75 * (1 - rise), h, t, 0.5 + 0.5 * Math.sin(t * 2.2));
      g.fillStyle = '#0b0806'; g.beginPath(); g.moveTo(0, ch); g.lineTo(0, ch * 0.9); for (let k = 0; k <= 12; k++) g.lineTo(k * cw / 12, ch * (0.88 + 0.03 * Math.sin(k * 2.7))); g.lineTo(cw, ch); g.fill();   // the crater's rim
      cutFade(g, 1 - c01(t / 0.5)); cutFade(g, c01((t - 4.6) / 0.4)); } },
  // and then all of them: the stain spreading over the land, faster than anything should move, and the count climbing
  { d: 8, cam: (e, t, S) => { const L = cutLandSpot(S); cutCam({ x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 4 }, { x: L.x, y: L.y, zoom: cutPlanetZoom(1) * 2.2 }, cE(e)); },
    draw: (g, e, t, S) => { const L = cutLandSpot(S), [x, y] = toScreen(L.x, L.y);
      cutSwarm(g, S, x, y, Math.min(cw, ch) * (0.06 + 0.42 * Math.pow(e, 0.7)), t);
      cutHazard(g, cw / 2, ch * 0.08, 300 * Math.pow(1 + t, 3.4), c01(t / 0.6));
      if (t > 2.5) cutText(g, CUT_TEXT.krLanded(cutWorldName()), cutN(t - 2.5, 26), { y: 0.88, size: 20, color: '#ffd6c8', glow: 'rgba(255,40,20,0.85)', font: CUT_MONO, caps: true });
      cutFade(g, 1 - c01(t / 0.5)); } },
];
// previews: ?cutscene=velshari | kraal (&on=moon | aries) over your world once it has loaded; then you're back where you
// were. Nothing in the game changes.
function cutPreview() {
  const id = params.get('cutscene');
  if (!id || !CUT_SCENES[id]) return;
  const on = { moon: 1, aries: 2 }[params.get('on')];
  const go = () => {
    if (on && worldGenerated(on)) viewWorld(on);
    if (cutLater(go)) return;
    cutStart(id);
  };
  setTimeout(go, 900);
}


