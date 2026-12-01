// Builds the technology design page from techs/data.js and the pictures in techs/art*.js:
//   techs/pics/<picture>.jpg (every picture, 900 × 600), techs.html (plain HTML, no script: any AI can read it, each
//   picture with its written description as alt text and caption), techs/README.md and techs/techs-all.txt (all the
//   words, every picture described, with links), techs/techs-all.pdf (everything, pictures included).
// Run it after changing the technologies: serve the repo (python3 -m http.server 8765), then: node tools/render-techs.mjs
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'techs');
const BASE = 'http://localhost:8765';
const SITE = 'https://aycooper1-png.github.io/Game-Trial';
fs.mkdirSync(path.join(OUT, 'pics'), { recursive: true });
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(BASE + '/techs/draw.html?only=none&x=' + Date.now());
const { TECHS, SECS, TIER } = await page.evaluate(() => ({ TECHS, SECS, TIER }));

// 1. the pictures
let n = 0;
for (const t of TECHS) for (const [p] of t.pics) {
  const b64 = await page.evaluate(async (p) => {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(TPIC[p]());
    await im.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 600;
    c.getContext('2d').drawImage(im, 0, 0, 900, 600);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  }, p);
  fs.writeFileSync(path.join(OUT, 'pics', p + '.jpg'), Buffer.from(b64, 'base64')); n++;
}

// 2. the page: the parts written by hand (the table of worlds, water, aliens in the galaxy) are kept from the old page
const old = fs.readFileSync(path.join(ROOT, 'techs.html'), 'utf8');
const keep = (re) => { const m = old.match(re); if (!m) throw new Error('missing part ' + re); return m[1]; };
const worlds = keep(/<!--worlds-->([\s\S]*?)<!--\/worlds-->/) ;
const water = keep(/<section id="water">([\s\S]*?)<\/section>/);
const galaxy = keep(/<section id="galaxy">([\s\S]*?)<\/section>/);
const questions = keep(/<section id="questions">([\s\S]*?)<\/section>/);

const balance = fs.readFileSync(path.join(OUT, 'balance.html'), 'utf8');
const SRC = { player: ['player', 'Player research'], alien: ['alien', 'Alien only'], both: ['both', 'Both'] };
const card = t => `
  <div class="card" id="t-${t.id}">
    <span class="tag ${t.have ? 'have' : 'new'}">${t.have ? 'In the game' : 'New'}</span><span class="tag ${SRC[t.src][0]}">${SRC[t.src][1]}</span>${t.race ? `<span class="tag alien">${esc(t.race)}</span>` : ''}<span class="tag tier">Tier ${t.tier}</span>
    <h3>${esc(t.name)}</h3>
    <div class="pics">${t.pics.map(([p, c, d]) => `<figure><img src="techs/pics/${p}.jpg" alt="${esc(d)}" loading="lazy" width="900" height="600"><figcaption><b>${esc(c)}.</b> <span class="desc">${esc(d)}</span></figcaption></figure>`).join('')}</div>
    <dl>${t.for ? `<dt>For</dt><dd>${esc(t.for)}</dd>` : ''}<dt>Does</dt><dd>${esc(t.does)}</dd>${t.needs ? `<dt>Needs</dt><dd>${esc(t.needs)}</dd>` : ''}${t.how ? `<dt>How</dt><dd>${esc(t.how)}</dd>` : ''}<dt>Where</dt><dd>${esc(TIER[t.tier])}</dd>${t.rcost ? `<dt>Research</dt><dd>${esc(t.rcost)}</dd>` : ''}${t.build ? `<dt>Costs</dt><dd>${esc(t.build)}</dd>` : ''}</dl>
    <p class="ig"><b>In the game</b></p><ul>${t.game.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
    ${t.trade ? `<div class="trade"><b>Trade-off:</b> ${esc(t.trade)}</div>` : ''}
    <div class="real"><b>Real basis:</b> ${esc(t.real)}</div>
  </div>`;
const secHtml = ([id, title]) => `
<section id="${id}">
<h2>${esc(title)}</h2>
${id === 'survive' ? `<!--worlds-->${worlds}<!--/worlds-->` : ''}${id === 'alien' ? '<p class="lead">Some technologies belong to alien peoples. You can\'t simply research them: you get them by trade, alliance, a gift earned by good relations, or by studying wreckage you capture. They are credited to their makers.</p>' : ''}
<div class="grid">${TECHS.filter(t => t.sec === id).map(card).join('')}
</div>
</section>`;
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Game Trial · Technologies for the stars (design preview)</title>
<meta name="description" content="Design preview for the game Game Trial: proposed technologies for living on other worlds, travelling between stars, and those learned from aliens, each with pictures and a written description of every picture. Not in the game yet; plain HTML, readable by any AI.">
<style>
  :root { --bg: #0b0f17; --card: #141b27; --line: #263247; --ink: #e8edf6; --dim: #9fb0c8; --gold: #f2c14e; --green: #7ee0a0; --blue: #8ec5ff; --red: #ff8a7a; --violet: #c9a8ff; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  header { padding: 22px 18px 10px; max-width: 1200px; margin: 0 auto; }
  h1 { margin: 0 0 6px; font-size: 26px; }
  h2 { margin: 34px 0 6px; font-size: 21px; color: var(--gold); }
  h3 { margin: 2px 0 6px; font-size: 18px; }
  main { max-width: 1200px; margin: 0 auto; padding: 0 18px 60px; }
  p { margin: 6px 0; }
  .lead { color: var(--dim); }
  .note { background: #1b2433; border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; margin: 12px 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 14px; margin-top: 10px; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; }
  .card .tag, .note .tag { display: inline-block; font-size: 11.5px; padding: 1px 8px; border-radius: 99px; margin: 0 4px 6px 0; border: 1px solid var(--line); color: var(--dim); }
  .tag.player { color: var(--green); border-color: #2f5a42; }
  .tag.alien { color: var(--violet); border-color: #4a3a6a; }
  .tag.both { color: var(--blue); border-color: #2f4a6a; }
  .tag.new { color: var(--gold); border-color: #5a4a20; }
  .tag.tier { color: #ffd0a0; border-color: #5a3a20; }
  .pics { display: grid; grid-template-columns: 1fr; gap: 8px; margin: 4px 0 8px; }
  .pics figure { margin: 0; }
  .pics img { width: 100%; height: auto; display: block; border-radius: 8px; }
  .pics figcaption { font-size: 12.5px; color: var(--dim); margin-top: 3px; }
  .pics figcaption .desc { display: none; }
  .pics figcaption b { color: #c8d2e3; font-weight: 600; }
  details.alt summary { cursor: pointer; color: var(--blue); }
  dl { margin: 6px 0 0; display: grid; grid-template-columns: 70px 1fr; gap: 3px 8px; font-size: 13.5px; }
  dt { color: var(--dim); }
  dd { margin: 0; }
  .ig { margin: 8px 0 0; font-size: 13.5px; color: var(--gold); }
  .card ul { margin: 2px 0 0; padding-left: 18px; font-size: 13.5px; }
  .card li { margin: 2px 0; }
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
  @media print { .pics figcaption .desc { display: inline; } .card { break-inside: avoid; } }
</style>
</head>
<body>
<header>
  <h1>Technologies for the stars</h1>
  <p class="lead">A design preview for <a href="./">Game Trial</a>. <b>None of this is in the game yet.</b> These technologies come out
  together with the aliens (<a href="aliens.html">alien designs</a>) and the galaxy, once we have refined them here together.
  Every name, number and rule below is a proposal: change anything. Every technology has pictures: the technology at work,
  and how it would look in the game (from above, as the map is drawn; from space or on the galaxy map where that's where
  it lives). Each picture also has a written description (in its alt text, and in <a href="techs/README.md">the plain text
  version</a>), so an AI that can't see images can still read it.</p>
  <p class="toc">
    <a href="#how">How they work</a>
    <a href="#balance">Balance</a>
    ${SECS.map(([id, t]) => `<a href="#${id}">${esc(t.replace(/ \(.*\)/, ''))}</a>`).join('\n    ')}
    <a href="#water">Water</a>
    <a href="#galaxy">Aliens in the galaxy</a>
    <a href="#questions">Questions</a>
  </p>
</header>
<main>

<section id="how">
<h2>How these technologies work</h2>
<div class="note">
  <p><b>Each one is its own research</b> (owner, 2026-11-30), placed after the space age (Spaceflight, Bubble Habitats,
  Terraforming). A world's card in the galaxy says which of them you need before you can settle it, and greys out
  "Settle" with the reason until you have them.</p>
  <p><b>Four tiers</b> (proposal), so they unlock in a sensible order: ${Object.entries(TIER).map(([k, v]) => `<span class="tag tier">${esc(v)}</span>`).join(' ')}</p>
  <p><b>Three kinds of source</b>, shown on every card:
  <span class="tag player">Player research</span> you can research it yourself;
  <span class="tag alien">Alien only</span> you can only get it from an alien people (by trade, alliance, a gift, or by
  studying wreckage you capture), and it is credited to them;
  <span class="tag both">Both</span> you can research a human version, but learning it from the aliens is faster or better.</p>
  <p><span class="tag">In the game</span> marks the two that already exist; <span class="tag new">New</span> marks proposals.
  Every technology is based on real science or a serious scientific proposal (the green boxes). Numbers marked
  "proposal" are my suggestions, to be tuned.</p>
</div>
</section>
<section id="balance">${balance}</section>
${SECS.map(secHtml).join('\n')}

<section id="water">${water}</section>

<section id="galaxy">${galaxy}</section>

<section id="questions">${questions}</section>

<p class="lead">Related pages: <a href="aliens.html">alien designs</a> · <a href="aliens/">alien designs, plain version for any AI</a> ·
<a href="techs/README.md">these technologies as plain text</a> · <a href="techs/techs-all.pdf">as one PDF</a> · <a href="galaxy.html">the galaxy preview</a> ·
<a href="CLAUDE.md">notes for AIs working on the game</a></p>
</main>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'techs.html'), html);

// 3. plain text for any AI
const strip = h => h.replace(/<tr>/g, '\n').replace(/<\/t[dh]>/g, ' | ').replace(/<li>/g, '\n- ').replace(/<br\s*\/?>/g, '\n').replace(/<\/(p|h\d|div|table)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\n\s*\n+/g, '\n\n').trim();
let md = `# Technologies for the stars (Game Trial design preview)\n\nNone of this is in the game yet. The page: ${SITE}/techs.html . Every picture is linked and described in words.\n\n`;
md += `## Balance\n\n${strip(balance)}\n\n`;
md += `Tiers (proposal):\n${Object.values(TIER).map(v => '- ' + v).join('\n')}\n\n`;
for (const [id, title] of SECS) {
  md += `\n## ${title}\n\n`;
  if (id === 'survive') md += strip(worlds) + '\n\n';
  for (const t of TECHS.filter(x => x.sec === id)) {
    md += `### ${t.name}\n${t.have ? 'In the game' : 'New'} · ${t.src === 'alien' ? 'Alien only' : t.src === 'both' ? 'Both' : 'Player research'}${t.race ? ' · ' + t.race : ''} · Tier ${t.tier}\n\n`;
    if (t.for) md += `For: ${t.for}\n\n`;
    md += `Does: ${t.does}\n\n`;
    if (t.needs) md += `Needs: ${t.needs}\n\n`;
    if (t.how) md += `How you get it: ${t.how}\n\n`;
    if (t.rcost) md += `Research: ${t.rcost}\n\n`;
    if (t.build) md += `Costs: ${t.build}\n\n`;
    if (t.trade) md += `Trade-off: ${t.trade}\n\n`;
    md += `In the game:\n${t.game.map(g => '- ' + g).join('\n')}\n\nReal basis: ${t.real}\n\nPictures:\n`;
    for (const [p, c, d] of t.pics) md += `- ${c} (${SITE}/techs/pics/${p}.jpg): ${d}\n`;
    md += '\n';
  }
}
md += `\n## Water as a resource (proposal)\n\n${strip(water).replace(/^Water as a resource \(proposal\)\s*/, '')}\n\n## Aliens in the galaxy\n\n${strip(galaxy).replace(/^The aliens in the galaxy\s*/, '')}\n\n## Questions\n\n${strip(questions).replace(/^Questions to settle here\s*/, '')}\n`;
fs.writeFileSync(path.join(OUT, 'README.md'), md);
fs.writeFileSync(path.join(OUT, 'techs-all.txt'), md);

// 4. one PDF with everything (pictures and their descriptions)
await page.goto(BASE + '/techs.html?x=' + Date.now(), { waitUntil: 'networkidle' });
await page.evaluate(async () => { for (const im of document.images) { im.loading = 'eager'; if (!im.complete) await new Promise(r => { im.onload = im.onerror = r; }); } });
await page.pdf({ path: path.join(OUT, 'techs-all.pdf'), format: 'A4', printBackground: true, margin: { top: '10mm', bottom: '10mm', left: '8mm', right: '8mm' } });
console.log(n, 'pictures;', errs.length ? errs.join('\n') : 'no errors');
await browser.close();
