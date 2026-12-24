// Builds the tech tree page (techs.html: the human tree and each alien people's) and the technology design copies from techs/data.js and the pictures in techs/art*.js:
//   techs/pics/<picture>.jpg (every picture, 900 × 600), techs.html (plain HTML, no script: any AI can read it, each
//   picture with its written description as alt text and caption), techs/README.md and techs/techs-all.txt (all the
//   words, every picture described, with links), techs/techs-all.pdf (everything, pictures included).
// Run it after changing the technologies: serve the repo (python3 -m http.server 8765), then: node tools/render-techs.mjs
import { chromium, CHROME } from '../tests/pw.mjs';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'techs');
const BASE = 'http://localhost:8765';
const SITE = 'https://aycooper1-png.github.io/Game-Trial';
fs.mkdirSync(path.join(OUT, 'pics'), { recursive: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errs = []; page.on('pageerror', e => errs.push(e.message));
// 0. the game's own drawings and eras, for the pictures of the game's technologies (techs/art10.js): techs/gamesprites.js
{
  await page.goto(BASE + '/?seed=42&x=' + Date.now());
  await page.waitForSelector('#loading', { state: 'detached', timeout: 90000 });
  const keys = [...new Set([...(fs.readFileSync(path.join(OUT, 'art10.js'), 'utf8') + fs.readFileSync(path.join(OUT, 'art12.js'), 'utf8')).matchAll(/gs\('(\w+)'/g)].map(m => m[1]))];
  const G = await page.evaluate(keys => { const S = (0, eval)('SVG'), C = (0, eval)('CFG');
    return { svg: Object.fromEntries(keys.filter(k => S[k]).map(k => [k, S[k]])), era: Object.fromEntries(C.techs.map(t => [t.id, t.era])) }; }, keys);
  const miss = keys.filter(k => !G.svg[k]);
  if (miss.length) throw new Error('art10.js uses drawings the game does not have: ' + miss.join(', '));
  fs.writeFileSync(path.join(OUT, 'gamesprites.js'), `// The game's own drawings used by art10.js, and each game technology's era. Written by tools/render-techs.mjs from the game: don't edit.\n'use strict';\nconst GSVG = ${JSON.stringify(G.svg)};\nconst GERA_OF = ${JSON.stringify(G.era)};\nif (typeof module !== 'undefined') module.exports = { GSVG, GERA_OF };\n`);
}
await page.goto(BASE + '/techs/draw.html?only=none&x=' + Date.now());
const { HUMAN, INFLUENCE, SIZE } = createRequire(import.meta.url)(path.join(OUT, 'human.js'));   // (2026-12-23) the human ideas designed in full, and how each design changes the game
const { TECHS, SECS, TIER, GDESC } = await page.evaluate(() => ({ TECHS, SECS, TIER, GDESC: GPIC_DESC }));

// (2026-12-24) round 2, after the owner's notes: replaces parts of the designs, and says what goes into the game
const { ROUND2, SKY_RULES, GO_TXT } = createRequire(import.meta.url)(path.join(OUT, 'round2.js'));
for (const [id, r] of Object.entries(ROUND2)) { const t = TECHS.find(x => x.id === id) || HUMAN[id]; if (t) Object.assign(t, r); else TECHS.push({ id, ...r }); }

for (let k = TECHS.length - 1; k >= 0; k--) if (createRequire(import.meta.url)(path.join(OUT, 'tree.js')).DESIGN_GONE.includes(TECHS[k].id)) TECHS.splice(k, 1);   // (2.0) merged into others

// 1. the pictures
let n = 0;
for (const t of TECHS) t.changes = t.changes || (INFLUENCE[t.id] ? [INFLUENCE[t.id]] : null);
for (const t of [...TECHS, ...Object.values(HUMAN), { pics: [SKY_RULES.pic] }]) for (const [p] of t.pics) {
  const b64 = await page.evaluate(async (p) => {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TPIC[p]());
    await im.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 600;
    c.getContext('2d').drawImage(im, 0, 0, 900, 600);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  }, p);
  fs.writeFileSync(path.join(OUT, 'pics', p + '.jpg'), Buffer.from(b64, 'base64')); n++;
}

// 1a. the pictures of the game's own technologies (techs/art10.js, v88): the in-game tech tree's cards use them too
for (const id of Object.keys(GDESC)) {
  const b64 = await page.evaluate(async (p) => {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TPIC[p]());
    await im.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 600;
    c.getContext('2d').drawImage(im, 0, 0, 900, 600);
    return c.toDataURL('image/jpeg', 0.86).split(',')[1];
  }, 'g_' + id);
  fs.writeFileSync(path.join(OUT, 'pics', 'g_' + id + '.jpg'), Buffer.from(b64, 'base64')); n++;
}

// 1b. the pictures of the aliens' own technologies and abilities (techs/alienpics.js)
const AP = createRequire(import.meta.url)(path.join(OUT, 'alienpics.js')).ALIEN_PICS;
for (const list of Object.values(AP)) for (const [p] of list) {
  const b64 = await page.evaluate(async (p) => {
    if (!TPIC[p]) throw new Error('no picture ' + p);
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TPIC[p]());
    await im.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 600;
    c.getContext('2d').drawImage(im, 0, 0, 900, 600);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  }, p);
  fs.writeFileSync(path.join(OUT, 'pics', p + '.jpg'), Buffer.from(b64, 'base64')); n++;
}

// 2. the page: the tech tree (owner, 2026-12-01). Green = in the game (read live from game.js), yellow = designed and
//    refined (techs/data.js), red = brainstormed (techs/tree.js). Each alien people has a tree of its own; alien
//    technologies humans can get also stand on the human tree, unconnected. The parts written by hand (the table of
//    worlds, water, aliens in the galaxy, questions) are kept from the old page.
const old = fs.readFileSync(path.join(ROOT, 'techs.html'), 'utf8');
const keep = (re) => { const m = old.match(re); if (!m) throw new Error('missing part ' + re); return m[1]; };
const worlds = keep(/<!--worlds-->([\s\S]*?)<!--\/worlds-->/);
const water = keep(/<section id="water">([\s\S]*?)<\/section>/);
const galaxy = keep(/<section id="galaxy">([\s\S]*?)<\/section>/);
const questions = keep(/<section id="questions">([\s\S]*?)<\/section>/);
const balance = fs.readFileSync(path.join(OUT, 'balance.html'), 'utf8'), plans = fs.readFileSync(path.join(OUT, 'plans.html'), 'utf8');
const require = createRequire(import.meta.url);
delete require.cache[require.resolve(path.join(OUT, 'tree.js'))];
const TR = require(path.join(OUT, 'tree.js'));

// the game's own technologies, read from the game itself so the tree always matches it
await page.goto(BASE + '/?seed=42&x=' + Date.now());
await page.waitForSelector('#loading', { state: 'detached', timeout: 90000 });
const GAME = await page.evaluate(() => {
  const C = (0, eval)('CFG');
  const blds = Object.entries(C.buildings).map(([k, b]) => ({ k, name: b.name, tech: b.tech, desc: b.desc || '', cost: b.cost || {} }));
  const veh = [];
  for (const [kind, F] of Object.entries(C.fleet)) for (const t of F.tiers || []) veh.push({ kind, name: t.name, tech: t.tech, cargo: t.cargo });
  const BR = (0, eval)('TECH_BRANCH');            // the branch of each game technology lives in the game (js/33-tech-tree.js)
  return { techs: C.techs.map(t => ({ id: t.id, name: t.name, era: t.era, req: t.req || [], costMult: t.costMult || 1, br: BR[t.id] })),
    gifts: Object.keys((0, eval)('V_TECH')), fx: C.techFx, blds, units: C.units.map(u => ({ name: u.name, tech: u.tech })), veh };
});

// names → ids, so the designs' "Needs" text becomes lines in the tree
const byName = new Map();
const nameKey = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
for (const t of GAME.techs) byName.set(nameKey(t.name), t.id);
for (const t of TECHS) byName.set(nameKey(t.name), TR.DESIGN_IS_GAME[t.id] || t.id);
for (const v of GAME.veh) if (v.tech) byName.set(nameKey(v.name), v.tech);
for (const u of GAME.units) if (u.tech) byName.set(nameKey(u.name), u.tech);
const unknown = [];
const reqOf = (text) => {
  const out = [];
  for (const part of String(text || '').split(/[,;]/)) {
    const k = nameKey(part.replace(/\(.*?\)/g, ''));
    if (!k || /^as now/.test(k)) continue;
    let hit = null;
    for (const [n, id] of byName) if (k === n || k.startsWith(n + ' ')) { if (!hit || n.length > hit[0].length) hit = [n, id]; }
    if (hit) out.push(hit[1]); else unknown.push(part.trim());
  }
  return [...new Set(out)];
};

// every node of the human tree
const N = new Map();
const BRN = Object.fromEntries(TR.BRANCHES);
for (const t of GAME.techs) N.set(t.id, { id: t.id, name: t.name, st: 'green', br: t.br || 'econ', era: t.era, req: t.req, game: t });
for (const t of TECHS) {
  if (TR.DESIGN_IS_GAME[t.id]) { N.get(TR.DESIGN_IS_GAME[t.id]).design = t; continue; }
  if (N.has(t.id)) { N.get(t.id).design = t; continue; }   // (2.0) built since: green, the design stays in its card
  const alien = t.src === 'alien';
  const req = alien ? [] : reqOf(t.needs);
  N.set(t.id, { id: t.id, name: t.name, st: t.have || GAME.gifts.includes(t.id) ? 'green' : 'yellow', br: alien ? 'alien' : (TR.DESIGN_BRANCH_OF[t.id] || TR.DESIGN_BRANCH[t.sec]),
    era: alien ? TR.ALIEN_ERA[t.tier] : (t.have ? 0 : TR.TIER_ERA[t.tier]), req, design: t, loose: alien, race: t.race });
}
for (const t of TR.IDEAS) { const h = HUMAN[t.id]; if (N.has(t.id)) { N.get(t.id).design = h; continue; }   // (built since: the game's own, green, keeps the design in its card)
  N.set(t.id, h ? { id: t.id, name: t.name, st: 'yellow', br: t.br, era: t.era, req: t.req, design: h } : { id: t.id, name: t.name, st: 'red', br: t.br, era: t.era, req: t.req, idea: t }); }
for (const n of N.values()) for (const r of n.req) if (!N.has(r)) throw new Error(n.id + ' needs unknown ' + r);
for (const m of N.values()) if (m.design && m.design.go && m.design.name && !m.game) m.name = m.design.name;
// a designed or brainstormed technology comes after everything it needs (in-game ones keep their own era)
const eraOf = (n, seen = new Set()) => {
  if (n.st === 'green' && n.game) return n.era;
  if (seen.has(n.id)) return n.era; seen.add(n.id);
  const after = n.req.map(r => eraOf(N.get(r), seen) + (n.st === 'green' ? 0 : 1));
  return Math.min(TR.ERAS.length - 1, Math.max(n.era, ...after));
};
for (const n of N.values()) n.era = eraOf(n);
const leads = id => [...N.values()].filter(n => n.req.includes(id));

// the alien trees: each people's technology (ALIEN_TREES) and abilities (ABILITY_TREES, monsters only abilities)
const picsOf = id => AP[id] || [];
const { REFINED } = createRequire(import.meta.url)(path.join(OUT, 'refined.js'));     // (2026-12-23) how each alien technology and ability works in the game
const refine = t => { const f = REFINED[t.id]; return f ? { ...t, ...f, game: undefined, ig: f.game, st: 'yellow' } : { ...t, st: 'red' }; };
const refHtml = n => n.ig ? `<p class="ig"><b>In the game (proposal)</b></p><ul>${n.ig.map(g => `<li>${esc(g)}</li>`).join('')}</ul>${n.trade ? `<div class="trade"><b>${n.abil ? 'Its limit, and how to counter it' : 'Limit'}:</b> ${esc(n.trade)}</div>` : ''}${n.get ? `<div class="real"><b>For you:</b> ${esc(n.get)}</div>` : ''}` : '';
const refTxt = n => n.ig ? n.ig.map(g => `  - ${g}\n`).join('') + (n.trade ? `  - Limit: ${n.trade}\n` : '') + (n.get ? `  - For you: ${n.get}\n` : '') : '';
const AT = TR.ALIEN_TREES.map(T => ({ ...T, nodes: T.techs.map(t => {
  if (t.human) { const d = TECHS.find(x => x.id === t.human); return { id: t.human, name: d.name, st: GAME.gifts.includes(t.human) ? 'green' : 'yellow', stg: t.st, req: t.req, design: d, human: true }; }
  return { ...refine(t), stg: t.st, alienOnly: true, pics: picsOf(t.id) };
}) }));
const GR = [];                      // one tab per alien: { race, name, icon, monster, tech, abil }
for (const T of AT) GR.push({ race: T.race, name: T.name, icon: T.icon, tech: T, abil: null });
for (const A of TR.ABILITY_TREES) {
  const nodes = A.abil.map(a => ({ ...refine(a), stg: a.st, abil: true, pics: picsOf(a.id) }));
  const g = GR.find(x => x.race === A.race), ab = { ...A, nodes };
  if (g) g.abil = ab; else GR.push({ race: A.race, name: A.name, icon: A.icon, monster: true, tech: null, abil: ab });
}
const ALIEN_NODE = {};
for (const g of GR) for (const n of [...(g.tech ? g.tech.nodes : []), ...(g.abil ? g.abil.nodes : [])]) ALIEN_NODE[n.id] = { T: g, n };

const ST = { green: 'In the game', yellow: 'Designed and refined (not in the game)', red: 'Brainstormed (not refined yet)' };
const resTxt = c => Object.entries(c || {}).map(([r, v]) => `${v} ${r}`).join(', ');
const link = id => { const n = N.get(id) || (ALIEN_NODE[id] && ALIEN_NODE[id].n); return n ? `<a href="#t-${id}" class="tl ${n.st}">${esc(n.name)}</a>` : esc(id); };
const picsHtml = pics => pics && pics.length ? `<div class="pics">${pics.map(([p, c, d]) => `<figure><img src="techs/pics/${p}.jpg" alt="${esc(d)}" loading="lazy" width="900" height="600"><figcaption><b>${esc(c)}.</b> <span class="desc">${esc(d)}</span></figcaption></figure>`).join('')}</div>` : '';
const designBody = t => `
    ${picsHtml(t.pics)}
    <dl>${t.for ? `<dt>For</dt><dd>${esc(t.for)}</dd>` : ''}<dt>Does</dt><dd>${esc(t.does)}</dd>${t.needs ? `<dt>Needs</dt><dd>${esc(t.needs)}</dd>` : ''}${t.how ? `<dt>How</dt><dd>${esc(t.how)}</dd>` : ''}${t.rcost ? `<dt>Research</dt><dd>${esc(t.rcost)}</dd>` : ''}${t.build ? `<dt>Costs</dt><dd>${esc(t.build)}</dd>` : ''}${t.with ? `<dt>Comes with</dt><dd>${esc(t.with)}: it stays hidden, and can't be researched, until they have appeared in your game.</dd>` : ''}${t.worth ? `<dt>Worth</dt><dd><b>${esc(t.worth)}</b></dd>` : ''}${t.size ? `<dt>To build</dt><dd>${esc(SIZE[t.size])}</dd>` : ''}</dl>
    <p class="ig"><b>In the game (proposal)</b></p><ul>${t.game.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
    ${t.changes ? `<p class="ig"><b>How it changes your game</b></p>${t.changes.length > 1 ? `<ul>${t.changes.map(g => `<li>${esc(g)}</li>`).join('')}</ul>` : `<p class="chg">${esc(t.changes[0])}</p>`}` : ''}
    ${t.trade ? `<div class="trade"><b>Trade-off:</b> ${esc(t.trade)}</div>` : ''}
    <div class="real"><b>Real basis:</b> ${esc(t.real)}</div>`;
const gameBody = (g) => {
  const fx = GAME.fx[g.id] || {};
  const b = GAME.blds.filter(x => x.tech === g.id), u = GAME.units.filter(x => x.tech === g.id), v = GAME.veh.filter(x => x.tech === g.id);
  return `${picsHtml([[`g_${g.id}`, g.name, GDESC[g.id] || g.name]])}<dl>${fx.note ? `<dt>Does</dt><dd>${esc(fx.note)}${fx.vnote ? ' · ' + esc(fx.vnote) : ''}</dd>` : ''}${g.costMult > 1 ? `<dt>Research</dt><dd>costs ${g.costMult}× a normal technology at that point</dd>` : ''}</dl>
    ${b.length ? `<p class="ig"><b>Buildings</b></p><ul>${b.map(x => `<li><b>${esc(x.name)}</b>${resTxt(x.cost) ? ` (${esc(resTxt(x.cost))})` : ''}${x.desc ? ': ' + esc(x.desc) : ''}</li>`).join('')}</ul>` : ''}
    ${u.length ? `<p class="ig"><b>Troops</b></p><ul>${u.map(x => `<li>${esc(x.name)}</li>`).join('')}</ul>` : ''}
    ${v.length ? `<p class="ig"><b>Vehicles</b></p><ul>${v.map(x => `<li>${esc(x.name)} (carry ${x.cargo})</li>`).join('')}</ul>` : ''}`;
};
const info = (n, where) => {
  const nx = where ? null : leads(n.id);
  const stage = where ? (n.abil ? where.abil.stages : TR.ALIEN_STAGES)[n.stg] : '';
  const tags = `<span class="tag st-${n.st}">${ST[n.st]}</span>` + (where ? `<span class="tag alien">${esc(where.name)} · ${esc(stage)}</span>` + (n.abil ? '<span class="tag abil">Ability</span>' : n.human ? '<span class="tag player">Humans can get it</span>' : '<span class="tag">Theirs alone</span>')
    : `<span class="tag">${TR.ERAS[n.era]} era</span><span class="tag">${esc(BRN[n.br])}</span>` + (n.race ? `<span class="tag alien">From the ${esc(n.race)}</span>` : ''))
    + (goOf(n) ? `<span class="tag" style="color:${GO_TXT[goOf(n)][1]};border-color:${GO_TXT[goOf(n)][1]}">${GO_TXT[goOf(n)][0]}</span>` : '');
  const reqs = n.req.length ? `<p class="rq"><b>Needs:</b> ${n.req.map(link).join(', ')}</p>` : (n.loose ? `<p class="rq"><b>Needs:</b> meeting the ${esc(n.race)} (it stands apart from the human tree; see <a href="#tree-${ALIEN_NODE[n.id].T.race}" class="tt">their tree</a>)</p>` : '');
  const ld = nx && nx.length ? `<p class="rq"><b>Leads to:</b> ${nx.map(m => link(m.id)).join(', ')}</p>` : '';
  let body = '';
  if (n.game) body = gameBody(n.game) + (n.design ? `<p class="ig"><b>${n.design.go ? 'The design it was built from (the game keeps it simpler)' : 'Proposed additions'}</b></p>${designBody(n.design)}` : '');
  else if (n.design) body = designBody(n.design);
  else if (n.idea) body = `<dl><dt>Does</dt><dd>${esc(n.idea.does)}</dd><dt>From</dt><dd>the brainstorm, <a href="future.html">${esc(n.idea.from)}</a></dd></dl>`;
  else body = picsHtml(n.pics) + `<dl><dt>Does</dt><dd>${esc(n.does)}</dd>${n.abil ? `<dt>Growth</dt><dd>Gained at the ${esc(stage)} stage; how strong it is depends on that one's own age. ${esc(where.abil.growth)}</dd>` : ''}<dt>From</dt><dd>the <a href="aliens.html">alien designs</a></dd></dl>${refHtml(n)}`;
  return `<div class="info" id="i-${n.id}"><h3>${esc(n.name)}</h3>${tags}${reqs}${ld}${body}</div>`;
};

// one tree: sections (eras or stages) × branches (columns), nodes in each cell; the lines are drawn by the page's script
// a circle with the technology's picture and its name underneath (v88: the same look as the game's own tech tree)
const BR_ICON = { soc: '⚖', econ: '⚙', trans: '🛞', mil: '⚔', sci: '🔬', space: '🚀', live: '🫧', alien: '👽' };
const goOf = n => !n.game && n.design && n.design.go;
const picOf = n => n.game ? `g_${n.id}` : n.design && n.design.pics && n.design.pics[0] ? n.design.pics[0][0] : n.pics && n.pics[0] ? n.pics[0][0] : null;
const nodeHtml = (n, loose) => { const pic = picOf(n);
  return `<a class="node ${n.st}${loose || n.human ? ' loose' : ''}${n.abil ? ' abil' : ''}" href="#t-${n.id}" data-id="${n.id}" data-req="${loose ? '' : n.req.join(' ')}"><span class="c">${pic ? `<img src="techs/pics/${pic}.jpg" alt="" loading="lazy">` : `<b>${n.abil ? '✦' : BR_ICON[n.br] || '·'}</b>`}</span>${goOf(n) ? `<i class="go">${GO_TXT[goOf(n)][0].split(' ')[0]}</i>` : ''}<span class="nm">${esc(n.name)}</span></a>`; };
const orderCell = list => { const out = [], ids = new Set(list.map(n => n.id)); const visit = n => { if (out.includes(n)) return; for (const r of n.req) { const m = list.find(x => x.id === r); if (m) visit(m); } out.push(n); }; list.forEach(visit); return out; };
const humanTree = () => {
  const eras = TR.ERAS.map((name, e) => ({ name, e })).filter(x => [...N.values()].some(n => n.era === x.e));
  const rows = TR.BRANCHES.filter(([b]) => [...N.values()].some(n => n.br === b));
  // compact (owner, 2026-12-07: "significantly more compact so I don't have to scroll all over the place"): an era whose
  // busiest branch holds many technologies gets 2 or 3 side by side, so no cell is a long column
  const most = x => Math.max(...rows.map(([b]) => [...N.values()].filter(n => n.era === x.e && n.br === b).length));
  const across = x => { const m = most(x); return m > 6 ? 3 : m > 2 ? 2 : 1; };
  let h = `<div class="tree on" id="tree-human"><div class="grid" style="grid-template-columns: var(--lab, 84px) ${eras.map(x => across(x) * 86 + 6 + 'px').join(' ')}"><div class="corner"></div>`;
  h += eras.map(x => `<div class="erah">Era ${x.e + 1}<br><b>${esc(x.name)}</b></div>`).join('');
  for (const [b, title] of rows) {
    h += `<div class="brh" id="br-${b}">${esc(title)}</div>` + eras.map(x => `<div class="cell" style="grid-template-columns: repeat(${across(x)}, 86px)">${orderCell([...N.values()].filter(n => n.era === x.e && n.br === b)).map(n => nodeHtml(n, n.loose)).join('')}</div>`).join('');
  }
  return h + '</div><svg class="lines"></svg></div>';
};
const alienTree = g => {
  let h = `<div class="tree alien-t" id="tree-${g.race}">`;
  const part = (title, lead, stages, nodes) => {
    let o = `<h3 class="part-h">${title}</h3><p class="lead">${lead}</p><div class="grid" style="grid-template-columns: repeat(${stages.length}, 170px)">`;
    o += stages.map(s => `<div class="erah"><b>${esc(s)}</b></div>`).join('');
    o += stages.map((s, k) => `<div class="cell">${orderCell(nodes.filter(n => n.stg === k)).map(n => nodeHtml(n)).join('')}</div>`).join('');
    return o + '</div>';
  };
  if (g.tech) h += part(`${g.icon} Technology`, `The ${esc(g.name)}'s own technology, by their stages. A dashed edge: humans can get it from them (it also stands on the human tree); the others are theirs alone.`, TR.ALIEN_STAGES, g.tech.nodes);
  if (g.abil) h += part(`✦ Abilities`, `${g.monster ? `The ${esc(g.name)} has no technology: it has abilities. ` : ''}Abilities come with growth: each one gains them as it grows through these stages, and how strong each is depends on its own age. ${esc(g.abil.growth)}`, g.abil.stages, g.abil.nodes);
  return h + '<svg class="lines"></svg></div>';
};
const allInfo = [...N.values()].sort((a, b) => a.era - b.era).map(n => info(n)).join('\n')
  + GR.map(g => [...(g.tech ? g.tech.nodes.filter(n => !n.human) : []), ...(g.abil ? g.abil.nodes : [])].map(n => info(n, g)).join('\n')).join('\n');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ad Infinitum · Tech tree (design preview)</title>
<meta name="description" content="The full technology tree for the game Ad Infinitum: what is in the game (green), designed technologies not in it yet (yellow), brainstormed ones (red), and each alien people's own tree. Plain HTML: every technology's details are in the page text, readable by any AI.">
<style>
  :root { --bg: #0b0f17; --card: #141b27; --line: #263247; --ink: #e8edf6; --dim: #9fb0c8; --gold: #f2c14e; --green: #7ee0a0; --blue: #8ec5ff; --red: #ff8a7a; --violet: #c9a8ff; --yel: #f5d76e; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  body.modal { overflow: hidden; }
  header { padding: 22px 18px 6px; max-width: 1200px; margin: 0 auto; }
  h1 { margin: 0 0 6px; font-size: 26px; }
  h2 { margin: 34px 0 6px; font-size: 21px; color: var(--gold); }
  h3 { margin: 2px 0 6px; font-size: 18px; }
  main { max-width: 1200px; margin: 0 auto; padding: 0 18px 60px; }
  p { margin: 6px 0; }
  .lead { color: var(--dim); }
  .note { background: #1b2433; border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; margin: 12px 0; }
  .tag { display: inline-block; font-size: 11.5px; padding: 1px 8px; border-radius: 99px; margin: 0 4px 6px 0; border: 1px solid var(--line); color: var(--dim); }
  .tag.player { color: var(--green); border-color: #2f5a42; }
  .tag.alien { color: var(--violet); border-color: #4a3a6a; }
  .tag.both { color: var(--blue); border-color: #2f4a6a; }
  .tag.tier { color: #ffd0a0; border-color: #5a3a20; }
  .tag.st-green { color: #0b1a10; background: var(--green); border-color: var(--green); }
  .tag.st-yellow { color: #1a1505; background: var(--yel); border-color: var(--yel); }
  .tag.st-red { color: #1f0b08; background: var(--red); border-color: var(--red); }
  .legend { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; font-size: 13.5px; margin: 8px 0; }
  .legend i { display: inline-block; width: 14px; height: 14px; border-radius: 4px; vertical-align: -2px; margin-right: 5px; }
  /* tabs: the human tree and each alien people's */
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; margin: 12px 0 10px; }
  .tabs button { font: inherit; font-size: 13.5px; color: var(--ink); background: #1b2433; border: 1px solid var(--line); border-radius: 99px; padding: 4px 12px; cursor: pointer; }
  .tabs button.on { background: var(--gold); color: #1a1505; border-color: var(--gold); font-weight: 700; }
  .tabs .sep { color: var(--dim); font-size: 12px; align-self: center; margin: 0 2px 0 6px; }
  /* the tree (v88): left to right like the game's own tech tree: a column per era (or stage), circles with a picture */
  .wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid var(--line); border-radius: 12px; background: #0e1420; }
  .tree { display: none; position: relative; width: max-content; min-width: 100%; padding: 0 0 14px; }
  .tree.on { display: block; }
  .tree .lead { padding: 10px 14px 0; margin: 0; max-width: 640px; }
  .grid { display: grid; gap: 0; padding: 0 14px; position: relative; z-index: 1; }
  .corner, .erah { position: sticky; top: 0; }
  .erah { font-size: 11px; color: var(--dim); text-align: center; padding: 10px 4px 6px; line-height: 1.25; border-bottom: 1px solid var(--line); }
  .erah b { color: var(--gold); font-size: 12.5px; }
  .erah:nth-child(even) { background: rgba(255, 255, 255, 0.02); }
  .brh { position: sticky; left: 0; z-index: 3; font-size: 10.5px; font-weight: 700; color: var(--dim); padding: 10px 6px 0 0; line-height: 1.2;
    background: linear-gradient(90deg, #0e1420 80%, transparent); border-top: 1px solid #1a2334; }
  .cell { display: flex; flex-direction: column; gap: 12px; align-items: center; padding: 12px 0; border-top: 1px solid #1a2334; min-height: 40px; }
  .node { display: flex; flex-direction: column; align-items: center; width: 132px; text-decoration: none; position: relative; z-index: 2; }
  #tree-human .cell { display: grid; gap: 8px 0; justify-content: center; align-content: start; justify-items: center; padding: 8px 0; min-height: 24px; }
  #tree-human .node { width: 86px; }
  #tree-human .node .c { width: 46px; height: 46px; border-width: 2.5px; }
  #tree-human .node .c b { font-size: 18px; }
  #tree-human .node .nm { font-size: 10.5px; margin-top: 3px; max-width: 82px; line-height: 1.15; }
  /* the toolbar over the tree: find, jump to a branch, show by colour, zoom */
  .ttbar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 0 0 8px; }
  .ttbar input, .ttbar select { font: inherit; font-size: 16px; color: var(--ink); background: #0e1420; border: 1px solid var(--line); border-radius: 10px; padding: 6px 10px; }
  .ttbar input { flex: 1 1 180px; min-width: 0; }
  .ttbar select { font-size: 14px; }
  .ttbar button { font: inherit; font-size: 13px; color: var(--ink); background: #1b2433; border: 1px solid var(--line); border-radius: 99px; padding: 5px 11px; cursor: pointer; }
  .ttbar button.off { opacity: 0.4; text-decoration: line-through; }
  .ttbar [data-show=green] { color: #bff3d2; } .ttbar [data-show=yellow] { color: #fbe7a0; } .ttbar [data-show=red] { color: #ffc4ba; }
  @media (max-width: 560px) { #tree-human { --lab: 62px; } #tree-human .brh { font-size: 9.5px; padding-right: 3px; } }
  .ttbar .zm { min-width: 34px; font-weight: 800; }
  .ttbar #tt-found { font-size: 12px; color: var(--dim); }
  .tree.no-green .node.green, .tree.no-yellow .node.yellow, .tree.no-red .node.red { opacity: 0.12; }
  .node.ping .c { animation: ping 1.2s ease-out 2; }
  @keyframes ping { 0% { box-shadow: 0 0 0 0 #fffc; } 100% { box-shadow: 0 0 0 18px #fff0; } }
  .node .c { width: 66px; height: 66px; border-radius: 50%; border: 3px solid; overflow: hidden; display: flex; align-items: center; justify-content: center;
    background: #1b2433; box-shadow: 0 2px 10px #0008; }
  .node .c img { width: 100%; height: 100%; object-fit: cover; }
  .node .c b { font-size: 26px; color: #fff1ee; }
  .node .nm { margin-top: 5px; font-size: 12px; line-height: 1.2; font-weight: 700; color: var(--ink); text-align: center; max-width: 126px; }
  .node.green .c { border-color: #7ee0a0; } .node.yellow .c { border-color: #f5d76e; } .node.red .c { border-color: #ff8a7a; background: #3a1a18; }
  .node.green .nm { color: #bff3d2; } .node.yellow .nm { color: #fbe7a0; } .node.red .nm { color: #ffc4ba; }
  .node.loose .c { border-style: dashed; }
  .node.abil .c { border-radius: 30%; }
  .part-h { margin: 16px 14px 0; font-size: 16px; color: var(--violet); }
  .tag.abil { color: var(--violet); border-color: #4a3a6a; }
  .node:hover .c, .node.sel .c { outline: 3px solid #fff; outline-offset: 2px; }
  .lines { position: absolute; left: 0; top: 0; pointer-events: none; z-index: 0; overflow: visible; }
  .lines path { fill: none; stroke: #5f7290; stroke-width: 1.6; opacity: 0.45; }
  .lines path.hi { stroke: #fff; opacity: 1; stroke-width: 2.4; }
  .tree.focus .lines path:not(.hi) { opacity: 0.12; }
  .tree.focus .node:not(.sel):not(.near) { opacity: 0.55; }
  /* the card that opens on a tap */
  .back { position: fixed; inset: 0; background: rgba(3, 6, 12, 0.72); z-index: 50; display: none; align-items: center; justify-content: center; padding: 12px; }
  .back.on { display: flex; }
  .pop { position: relative; background: var(--card); border: 1px solid var(--line); border-radius: 14px; width: min(720px, 100%); max-height: 90vh; max-height: 90dvh; overflow: auto; padding: 14px 16px 16px; box-shadow: 0 20px 60px #000a; }
  .pop .x { position: sticky; top: 0; float: right; margin: -4px -6px 0 8px; width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line); background: #222c3d; color: var(--ink); font-size: 20px; cursor: pointer; z-index: 3; }
  .pop h3 { font-size: 21px; margin-right: 40px; }
  .info .rq { font-size: 13.5px; }
  .info a.tl { font-weight: 600; text-decoration: none; border-bottom: 2px solid; }
  .info a.tl.green { color: var(--green); } .info a.tl.yellow { color: var(--yel); } .info a.tl.red { color: var(--red); }
  .details { position: absolute; left: -10000px; top: 0; width: 700px; }  /* every card's text, for readers; shown in the pop-up */
  .pics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 6px 0 8px; }
  .pics figure { margin: 0; }
  .pics img { width: 100%; height: auto; display: block; border-radius: 8px; }
  .pics figcaption { font-size: 12px; color: var(--dim); margin-top: 3px; }
  .pics figcaption .desc { display: none; }
  .pics figcaption b { color: #c8d2e3; font-weight: 600; }
  @media (max-width: 560px) { .pics { grid-template-columns: 1fr; } .pop { padding: 12px; } }
  dl { margin: 6px 0 0; display: grid; grid-template-columns: 78px 1fr; gap: 3px 8px; font-size: 13.5px; }
  dt { color: var(--dim); }
  dd { margin: 0; }
  .ig { margin: 10px 0 0; font-size: 13.5px; color: var(--gold); }
  .info ul { margin: 2px 0 0; padding-left: 18px; font-size: 13.5px; }
  .info li { margin: 2px 0; }
  .node { position: relative; } .node .go { position: absolute; top: -4px; right: 12px; font-style: normal; font-size: 13px; }
  .info .chg { font-size: 13.5px; margin: 2px 0 0; }
  #plans h3 { margin: 18px 0 4px; } #plans li { margin: 5px 0; } #plans table { display: block; overflow-x: auto; }
  .real { margin-top: 8px; font-size: 13px; background: #12261b; border: 1px solid #234a32; border-radius: 8px; padding: 6px 9px; color: #bfe8cc; }
  .real b { color: var(--green); }
  .trade { margin-top: 8px; font-size: 13px; background: #2a1e12; border: 1px solid #5a3a20; border-radius: 8px; padding: 6px 9px; color: #f0d8b8; }
  .trade b { color: #ffb070; }
  table { border-collapse: collapse; width: 100%; font-size: 13.5px; margin-top: 8px; }
  th, td { border: 1px solid var(--line); padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #1b2433; color: var(--dim); font-weight: 600; }
  ol li { margin: 6px 0; }
  a { color: var(--blue); }
  .toc a { margin-right: 12px; white-space: nowrap; }
  @media (min-width: 1240px) { .swipe { display: none; } }
  @media print {
    .wrap, .tabs, .back { display: none !important; }
    .details { position: static; width: auto; }
    .details .info { break-inside: avoid; border-top: 1px solid #999; padding-top: 8px; margin-top: 10px; }
    .pics figcaption .desc { display: inline; }
  }
</style>
</head>
<body>
<header>
  <h1>Tech tree</h1>
  <p class="lead">Every technology of <a href="./">Ad Infinitum</a>: what is in the game now, what has been designed for later,
  and ideas still being brainstormed. <b>Tap any technology</b> to see everything about it; tap outside the card or ✕ to close.
  Lines show what each one needs first. Each alien people has its own tree, and some have an ability tree (✦) that grows with them; the monsters have only abilities (the buttons below); the alien technologies humans
  can get also stand on the human tree, apart from the lines (dashed edge).</p>
  <div class="legend"><span><i style="background:#7ee0a0"></i>In the game</span><span><i style="background:#f5d76e"></i>Designed and refined, not in the game yet</span><span><i style="background:#b8443a"></i>Brainstormed, not refined yet</span></div>
  <p class="toc"><a href="#tree">The tree</a> <a href="#plans">How it fits together</a> <a href="#sky">Comets</a> <a href="#how">How they work</a> <a href="#balance">Balance</a> <a href="#worlds">Worlds</a> <a href="#water">Water</a> <a href="#galaxy">Aliens in the galaxy</a> <a href="#questions">Questions</a></p>
</header>
<main>
<section id="tree">
<div class="tabs" role="tablist"><button data-t="human" class="on">🧑 Humans</button><span class="sep">Aliens:</span>${GR.filter(g => !g.monster).map(g => `<button data-t="${g.race}">${g.icon} ${esc(g.name)}</button>`).join('')}<span class="sep">Monsters:</span>${GR.filter(g => g.monster).map(g => `<button data-t="${g.race}">${g.icon} ${esc(g.name)}</button>`).join('')}</div>
<div class="ttbar" id="ttbar"><input type="search" id="tt-find" placeholder="🔎 Find a technology…" list="tt-names" autocomplete="off"><datalist id="tt-names">${[...N.values()].map(n => `<option value="${esc(n.name)}">`).join('')}</datalist><span id="tt-found"></span>
<select id="tt-jump"><option value="">Jump to…</option>${TR.BRANCHES.filter(([b]) => [...N.values()].some(n => n.br === b)).map(([b, t]) => `<option value="${b}">${esc(t)}</option>`).join('')}</select>
<button data-show="green">● In game</button><button data-show="yellow">● Designed</button><button data-show="red">● Ideas</button>
<button class="zm" data-zoom="-1" aria-label="Zoom out">−</button><button class="zm" data-zoom="1" aria-label="Zoom in">+</button><button data-zoom="0">Fit</button></div>
<p class="lead" style="font-size:13px;margin:0 0 6px">✅ goes into the game · 👽 comes with its visitor · ⏸ on hold · no mark: not decided yet</p>
<div class="wrap">
${humanTree()}
${GR.map(alienTree).join('\n')}
</div>
<p class="lead swipe" style="font-size:13px">On a phone, swipe the tree sideways to see every branch.</p>
<p class="lead" style="font-size:13px">Monsters (the Kraal swarm, Void Leviathans, the Gravemaw, the Bloom) have no technology: they have ability trees (✦, round-ended), which they gain as they grow. The human defences against them are on the human tree (Military).</p>
</section>

<section id="plans">${plans}</section>

<section id="sky"><h2>Comets and asteroids: how often</h2><p>${esc(SKY_RULES.now)}</p>${picsHtml([SKY_RULES.pic])}<ul>${SKY_RULES.rules.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join('')}</ul></section>

<section id="how">
<h2>How the new technologies work</h2>
<div class="note">
  <p><b>Each one is its own research</b> (owner, 2026-11-30). A world's card in the galaxy says which of them you need before
  you can settle it, and greys out "Settle" with the reason until you have them.</p>
  <p><b>Eras.</b> The game's own technologies keep the eras they have in the game (Ancient to Stellar). Designed and brainstormed
  ones are placed at least one era after everything they need, and no earlier than their tier: ${Object.entries(TIER).map(([k, v]) => `<span class="tag tier">${esc(v)}</span>`).join(' ')}</p>
  <p><b>Sources:</b> most you research yourself; alien technologies you get only from their people (by trade, alliance, a gift,
  or by studying wreckage you capture), and they are credited to them. Every designed technology is based on real science
  or a serious scientific proposal. Numbers marked "proposal" are suggestions, to be tuned.</p>
</div>
</section>
<section id="balance">${balance}</section>
<section id="worlds"><h2>Which worlds need what</h2><!--worlds-->${worlds}<!--/worlds--></section>

<section id="water">${water}</section>

<section id="galaxy">${galaxy}</section>

<section id="questions">${questions}</section>

<section class="details" id="details" aria-label="Every technology in full">
<h2>Every technology in full</h2>
${allInfo}
</section>

<p class="lead">Related pages: <a href="aliens.html">alien designs</a> · <a href="aliens/">alien designs, plain version for any AI</a> ·
<a href="techs/README.md">this tree and every technology as plain text</a> · <a href="techs/techs-all.pdf">as one PDF</a> · <a href="future.html">brainstorm</a> · <a href="galaxy.html">the galaxy preview</a> ·
<a href="CLAUDE.md">notes for AIs working on the game</a></p>
</main>
<div class="back" id="back"><div class="pop" role="dialog" aria-modal="true"><button class="x" aria-label="Close">✕</button><div id="popbody"></div></div></div>
<script>
// Only for showing: the tabs, the lines between technologies, and the card that opens on a tap.
(function () {
  const back = document.getElementById('back'), body = document.getElementById('popbody');
  let cur = null;
  function draw(tree) {
    const svg = tree.querySelector('.lines'), z = parseFloat(tree.style.zoom) || 1, b0 = tree.getBoundingClientRect();
    const box = { left: b0.left, top: b0.top };   // (rects come zoomed; the lines live inside the zoom: divided by z below)
    svg.setAttribute('width', tree.scrollWidth); svg.setAttribute('height', tree.scrollHeight);
    const at = {}; tree.querySelectorAll('.node').forEach(n => { at[n.dataset.id] = n; });
    let d = '';
    tree.querySelectorAll('.node').forEach(n => {
      const b = n.getBoundingClientRect();
      for (const r of (n.dataset.req || '').split(' ').filter(Boolean)) {
        const m = at[r]; if (!m) continue;
        const a = m.getBoundingClientRect();
        const ca = m.querySelector('.c').getBoundingClientRect(), cb = n.querySelector('.c').getBoundingClientRect();
        let p;
        if (cb.left > ca.right + 4) {   // left to right (most lines): from the right of one circle to the left of the next
          const sx = ca.right - box.left, sy = ca.top + ca.height / 2 - box.top, ex = cb.left - box.left, ey = cb.top + cb.height / 2 - box.top, k = Math.max(20, (ex - sx) * 0.5);
          p = 'M' + sx + ' ' + sy + ' C' + (sx + k) + ' ' + sy + ' ' + (ex - k) + ' ' + ey + ' ' + ex + ' ' + ey;
        } else {   // in the same column: from below one to above the other (round the side if it lies above)
          const sx = ca.left + ca.width / 2 - box.left, ex = cb.left + cb.width / 2 - box.left, down = cb.top > ca.bottom;
          const sy = (down ? ca.bottom : ca.top) - box.top, ey = (down ? cb.top : cb.bottom) - box.top, k = Math.max(16, Math.abs(ey - sy) * 0.4) * (down ? 1 : -1);
          p = 'M' + sx + ' ' + sy + ' C' + (sx + 30) + ' ' + (sy + k) + ' ' + (ex + 30) + ' ' + (ey - k) + ' ' + ex + ' ' + ey;
        }
        d += '<path data-a="' + r + '" data-b="' + n.dataset.id + '" d="' + (z === 1 ? p : p.replace(/-?[0-9.]+/g, v => (parseFloat(v) / z).toFixed(1))) + '"/>';
      }
    });
    svg.innerHTML = d;
  }
  function shown() { return document.querySelector('.tree.on'); }
  function focus(id) {
    const t = shown(); if (!t) return;
    t.classList.toggle('focus', !!id);
    t.querySelectorAll('.lines path').forEach(p => p.classList.toggle('hi', !!id && (p.dataset.a === id || p.dataset.b === id)));
    const near = new Set(); t.querySelectorAll('.lines path.hi').forEach(p => { near.add(p.dataset.a); near.add(p.dataset.b); });
    t.querySelectorAll('.node').forEach(n => { n.classList.toggle('sel', n.dataset.id === id); n.classList.toggle('near', near.has(n.dataset.id)); });
  }
  function tab(name) {
    document.querySelectorAll('.tree').forEach(t => t.classList.toggle('on', t.id === 'tree-' + name));
    document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === name));
    draw(shown()); focus(null);
  }
  function open(id) {
    const src = document.getElementById('i-' + id); if (!src) return;
    body.innerHTML = src.innerHTML; cur = id;
    back.classList.add('on'); document.body.classList.add('modal');
    back.querySelector('.pop').scrollTop = 0; focus(id);
  }
  function close() { back.classList.remove('on'); document.body.classList.remove('modal'); cur = null; focus(null); if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
  document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => tab(b.dataset.t)));
  document.addEventListener('click', e => {
    const a = e.target.closest('a.node, a.tl'); if (a) { e.preventDefault(); open(a.getAttribute('href').slice(3)); return; }
    const tt = e.target.closest('a.tt'); if (tt) { e.preventDefault(); close(); tab(tt.getAttribute('href').slice(6)); document.getElementById('tree').scrollIntoView(); return; }
    if (e.target === back || e.target.closest('.x')) close();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) close(); });
  document.querySelectorAll('.node').forEach(n => {
    n.addEventListener('mouseenter', () => { if (!cur) focus(n.dataset.id); });
    n.addEventListener('mouseleave', () => { if (!cur) focus(null); });
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => draw(shown()), 120); });
  draw(shown());
  if (document.fonts) document.fonts.ready.then(() => draw(shown()));
  // the toolbar: find a technology, jump to a branch, show by colour, zoom
  const wrap = document.querySelector('.wrap'), find = document.getElementById('tt-find'), found = document.getElementById('tt-found');
  let hits = [], hit = 0;
  function goTo(n) {
    const t = shown(), z = parseFloat(t.style.zoom) || 1, wb = wrap.getBoundingClientRect(), nb = n.getBoundingClientRect();
    wrap.scrollLeft += nb.left - wb.left - wb.width / 2 + nb.width / 2;
    window.scrollBy({ top: nb.top - innerHeight / 2 + nb.height / 2, behavior: 'smooth' });
    focus(n.dataset.id); n.classList.remove('ping'); void n.offsetWidth; n.classList.add('ping');
  }
  function search(next) {
    const q = find.value.trim().toLowerCase();
    if (!q) { hits = []; found.textContent = ''; focus(null); return; }
    if (!next) { hits = [...shown().querySelectorAll('.node')].filter(n => n.querySelector('.nm').textContent.toLowerCase().includes(q)); hit = 0; } else hit = (hit + 1) % Math.max(1, hits.length);
    found.textContent = hits.length ? (hits.length > 1 ? (hit + 1) + ' of ' + hits.length + ' (Enter: next)' : '') : 'not found';
    if (hits.length) goTo(hits[hit]);
  }
  find.addEventListener('input', () => search(false));
  find.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search(true); } });
  document.getElementById('tt-jump').addEventListener('change', e => { const h = document.getElementById('br-' + e.target.value); if (h) { tab('human'); window.scrollBy({ top: h.getBoundingClientRect().top - 90, behavior: 'smooth' }); } e.target.value = ''; });
  document.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => { b.classList.toggle('off'); document.querySelectorAll('.tree').forEach(t => t.classList.toggle('no-' + b.dataset.show, b.classList.contains('off'))); }));
  function zoomTo(z) { const t = shown(); t.style.zoom = z === 1 ? '' : z; draw(t); }
  document.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    const t = shown(), z = parseFloat(t.style.zoom) || 1, k = +b.dataset.zoom;
    if (k === 0) { t.style.zoom = ''; zoomTo(z < 1 ? 1 : Math.max(0.15, Math.min(1, (wrap.clientWidth - 4) / t.scrollWidth))); b.textContent = z < 1 ? 'Fit' : '100%'; return; }
    zoomTo(Math.max(0.15, Math.min(1.6, +(z + k * 0.15).toFixed(2))));
  }));
  const h = location.hash.match(/^#t-(.+)/); if (h) open(decodeURIComponent(h[1]));
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'techs.html'), html);
if (unknown.length) console.log('Needs not matched to a technology (left as text):', [...new Set(unknown)].join(' | '));

// 3. plain text for any AI: the tree, then every technology in full
const strip = h => h.replace(/<tr>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<li>/g, '\n- ').replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|h\d|div|table)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n\s*\n+/g, '\n\n').trim();
const nm = id => (N.get(id) || ALIEN_NODE[id].n).name;
let md = `# Ad Infinitum · Tech tree (text version)\n\nThe page: ${SITE}/techs.html (tap a technology to see it in full). Made by tools/render-techs.mjs from the game's own technologies (game.js), techs/data.js and techs/tree.js.\n\nStatus: [IN GAME] = in the game now (green on the page); [DESIGNED] = designed and refined, not in the game yet (yellow); [BRAINSTORM] = brainstormed, not refined (red). Every picture is linked and described in words.\n\n## The human tree\n\nBranches: ${TR.BRANCHES.map(b => b[1]).join(' · ')}.\n`;
const SM = { green: 'IN GAME', yellow: 'DESIGNED', red: 'BRAINSTORM' };
TR.ERAS.forEach((era, e) => {
  const here = [...N.values()].filter(n => n.era === e); if (!here.length) return;
  md += `\n### Era ${e + 1} · ${era}\n`;
  for (const [b, bt] of TR.BRANCHES) for (const n of orderCell(here.filter(n => n.br === b)))
    md += `- ${n.name} [${SM[n.st]}] (${bt})${n.req.length ? ' · needs ' + n.req.map(nm).join(', ') : ''}${n.loose ? ` · from the ${n.race}, not connected to the human tree` : ''}\n`;
});
md += `\n## The aliens' own trees\n\nTechnology stages: ${TR.ALIEN_STAGES.join(', ')}. "humans can get it" marks those you can have; the others are theirs alone. ABILITY = an ability, gained as each one grows; its strength depends on that one's own age. The monsters have abilities only.\n`;
const picTxt = pics => (pics || []).map(([p, c, d]) => `  - Picture: ${c} (${SITE}/techs/pics/${p}.jpg): ${d}\n`).join('');
for (const g of GR) {
  md += `\n### ${g.name}${g.monster ? ' (monster)' : ''}\n`;
  if (g.tech) { md += 'Technology:\n'; for (const n of g.tech.nodes) md += `- ${n.name} [${SM[n.st]}] (${TR.ALIEN_STAGES[n.stg]})${n.req.length ? ' · needs ' + n.req.map(nm).join(', ') : ''}${n.human ? ' · humans can get it (pictures under "Every technology in full")' : ''}${n.does ? ': ' + n.does : ''}\n${n.human ? '' : refTxt(n)}${picTxt(n.pics)}`; }
  if (g.abil) { md += `Abilities (stages: ${g.abil.stages.join(', ')}; ${g.abil.growth}):\n`; for (const n of g.abil.nodes) md += `- ${n.name} [ABILITY, ${SM[n.st]}] (${g.abil.stages[n.stg]})${n.req.length ? ' · needs ' + n.req.map(nm).join(', ') : ''}: ${n.does}\n${refTxt(n)}${picTxt(n.pics)}`; }
}
md += `\n## How it would all fit together\n\n${strip(plans).replace(/^How it would all fit together\s*/, '')}\n\n## Balance\n\n${strip(balance)}\n\n`;
md += `\n## Comets and asteroids: how often\n\n${SKY_RULES.now}\n\n${SKY_RULES.rules.map(r => '- ' + r.join(' ')).join('\n')}\n${picTxt([SKY_RULES.pic])}\n`;
md += `\n## Every technology in full\n`;
for (const n of [...N.values()].sort((a, b) => a.era - b.era)) {
  md += `\n### ${n.name} [${SM[n.st]}]\n${TR.ERAS[n.era]} era · ${BRN[n.br]}${n.race ? ' · from the ' + n.race : ''}${n.req.length ? ' · needs ' + n.req.map(nm).join(', ') : ''}\n\n`;
  if (n.game) {
    const g = n.game, fx = GAME.fx[g.id] || {};
    if (fx.note) md += `Does: ${fx.note}${fx.vnote ? ' · ' + fx.vnote : ''}\n`;
    for (const x of GAME.blds.filter(x => x.tech === g.id)) md += `- Building: ${x.name}${resTxt(x.cost) ? ' (' + resTxt(x.cost) + ')' : ''}${x.desc ? ': ' + x.desc : ''}\n`;
    for (const x of GAME.units.filter(x => x.tech === g.id)) md += `- Troops: ${x.name}\n`;
    for (const x of GAME.veh.filter(x => x.tech === g.id)) md += `- Vehicles: ${x.name} (carry ${x.cargo})\n`;
  }
  const t = n.design;
  if (t) {
    if (n.game) md += `\nProposed additions:\n`;
    if (t.go) md += `Decision: ${GO_TXT[t.go][0]}${t.with ? ` (${t.with}; hidden until they have appeared)` : ''}\n\n`;
    if (t.worth) md += `Worth: ${t.worth}\n\n`;
    if (t.for) md += `For: ${t.for}\n\n`;
    md += `Does: ${t.does}\n\n`;
    if (t.needs) md += `Needs: ${t.needs}\n\n`;
    if (t.how) md += `How you get it: ${t.how}\n\n`;
    if (t.rcost) md += `Research: ${t.rcost}\n\n`;
    if (t.build) md += `Costs: ${t.build}\n\n`;
    if (t.trade) md += `Trade-off: ${t.trade}\n\n`;
    md += `In the game (proposal):\n${t.game.map(g => '- ' + g).join('\n')}\n\n${t.changes ? `How it changes your game:\n${t.changes.map(g => '- ' + g).join('\n')}\n\n` : ''}Real basis: ${t.real}\n\nPictures:\n`;
    for (const [p, c, d] of t.pics) md += `- ${c} (${SITE}/techs/pics/${p}.jpg): ${d}\n`;
  }
  if (n.idea) md += `Does: ${n.idea.does}\nFrom the brainstorm: ${n.idea.from} (${SITE}/future.html)\n`;
}
md += `\n## Which worlds need what\n\n${strip(worlds)}\n\n## Water as a resource\n\n${strip(water).replace(/^Water as a resource \([^)]*\)\s*/, '')}\n\n## Aliens in the galaxy\n\n${strip(galaxy).replace(/^The aliens in the galaxy\s*/, '')}\n\n## Questions\n\n${strip(questions).replace(/^Questions to settle here\s*/, '')}\n`;
fs.writeFileSync(path.join(OUT, 'README.md'), md);
fs.writeFileSync(path.join(OUT, 'techs-all.txt'), md);

// 4. one PDF with everything (pictures and their descriptions)
await page.goto(BASE + '/techs.html?x=' + Date.now(), { waitUntil: 'networkidle' });
await page.evaluate(async () => { for (const im of document.images) { im.loading = 'eager'; if (!im.complete) await new Promise(r => { im.onload = im.onerror = r; }); } });
await page.pdf({ path: path.join(OUT, 'techs-all.pdf'), format: 'A4', printBackground: true, margin: { top: '10mm', bottom: '10mm', left: '8mm', right: '8mm' } });
console.log(n, 'pictures;', errs.length ? errs.join('\n') : 'no errors');
await browser.close();
