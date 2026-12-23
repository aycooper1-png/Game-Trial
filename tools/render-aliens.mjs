// Turns the alien design preview (aliens.html + aliens-art.js) into plain files that any AI can read without running
// any script: one JPEG per picture (aliens/pics/), one sheet per race with its pictures and all its text
// (aliens/sheets/), an overview of all portraits, a static page (aliens/index.html) and a text file (aliens/README.md).
// Run it after changing the aliens: serve the repo (python3 -m http.server 8765), then: node tools/render-aliens.mjs
import { chromium, CHROME } from '../tests/pw.mjs';
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'aliens');
const BASE = 'http://localhost:8765';
const SITE = 'https://aycooper1-png.github.io/Game-Trial';
fs.mkdirSync(path.join(OUT, 'pics'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'sheets'), { recursive: true });

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CAT = { life: 'Intelligent life', mind: 'Other intelligence', mon: 'Monster' };

const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.goto(BASE + '/aliens.html?x=' + Date.now());
const races = await page.evaluate(() => RACES);
const RULES = await page.evaluate(() => ENC_RULES), ORDER = await page.evaluate(() => ENC_ORDER);      // (2026-12-23) how they could turn up: aliens-encounters.js
const encL = e => [['It can happen when', e.when], ['First sign', e.sign], ['What happens', e.then], ['What you can do', e.choose], ['How it ends', e.end], ['On Peaceful', e.peace], ['Later, in the open galaxy', e.later]];

// Preserve original paintings at full resolution. Render the other views as JPEG.
for (const r of races) for (const [p] of r.pics) {
  if (await page.evaluate(key => Object.hasOwn(plates, key), p)) {
    if (!fs.existsSync(path.join(OUT, 'pics', p + '.jpg'))) throw Error('Missing painting ' + p);
    continue;
  }
  const b64 = await page.evaluate(async (p) => {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(PIC[p]());
    await im.decode();
    const c = document.createElement('canvas'); c.width = 900; c.height = 600;
    c.getContext('2d').drawImage(im, 0, 0, 900, 600);
    return c.toDataURL('image/jpeg', 0.88).split(',')[1];
  }, p);
  fs.writeFileSync(path.join(OUT, 'pics', p + '.jpg'), Buffer.from(b64, 'base64'));
}

// the text of one race, as HTML
const mon = r => r.cat === 'mon';
const textHtml = (r, pic) => `
  <h1>${esc(r.name)} <span class="tag">${CAT[r.cat]}</span></h1><p class="line">${esc(r.line)}</p>
  <p class="chips">${r.chips.map(([k, v]) => `<b>${esc(k)}:</b> ${esc(v)}`).join(' &middot; ')}</p>
  <h2>${mon(r) ? 'What it is' : 'Who they are'}</h2><p>${esc(r.what)}</p>
  <h2>${mon(r) ? 'Where it lives' : 'Their settlements'}</h2><p>${esc(r.settle)}</p>
  <h2>${mon(r) ? 'Its weapons' : 'Their technology'}</h2><ul>${r.tech.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <h2>${mon(r) ? 'In the game it could' : 'In the game they could'}</h2><ul>${r.can.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
  <h2>What you would see in the game</h2><ul>${r.units.map(([n, d]) => `<li><b>${esc(n)}:</b> ${esc(d)}</li>`).join('')}</ul>
  ${r.enc && pic !== 'sheet' ? `<h2>How you might meet ${mon(r) ? 'it' : 'them'} (${r.enc.built ? 'in the game' : 'draft'}): ${esc(r.enc.name)}</h2>${encL(r.enc).map(([k, v]) => Array.isArray(v) ? `<p><b>${k}:</b></p><ul>${v.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p><b>${k}:</b> ${esc(v)}</p>`).join('')}` : ''}
  <h2>Why it could be real</h2><p>${esc(r.science)}</p>
  ${pic === true ? `<h2>Pictures</h2><ul>${r.pics.map(([p, c]) => `<li>${esc(c)}: <a href="pics/${p}.jpg">pics/${p}.jpg</a></li>`).join('')}</ul>` : ''}`;

// 2. one sheet per race: its pictures on the left, all its text on the right
const sheetCss = `body{margin:0;background:#0b0f18;color:#e8edf5;font:17px/1.45 Arial,sans-serif}
  .w{display:flex;gap:24px;padding:24px;width:1552px}.p{width:820px;display:grid;grid-template-columns:1fr 1fr;gap:12px;align-content:start}
  figure{margin:0}figure img{width:100%;display:block;border-radius:8px}figcaption{font-size:15px;color:#9fb0c8;text-align:center;margin-top:3px}
  .t{flex:1}h1{margin:0 0 4px;font-size:34px}.tag{font-size:15px;color:#f2c14e;border:1px solid #f2c14e;border-radius:9px;padding:2px 8px;vertical-align:middle}
  .line{font-style:italic;color:#c8d2e3;margin:2px 0 8px}.chips{color:#c9d4e6;font-size:15px}h2{font-size:15px;letter-spacing:1.5px;text-transform:uppercase;color:#f2c14e;margin:12px 0 2px}
  p,ul{margin:2px 0}ul{padding-left:20px}li{margin:2px 0}`;
for (const r of races) {
  await page.setContent(`<html><head><meta charset="utf-8"><style>${sheetCss}</style></head><body><div class="w">
    <div class="p">${(r.refs || []).slice(0, 2).map(([f, c]) => `<figure><img src="${BASE}/aliens/${f}"><figcaption>Reference (owner's): ${esc(c)}</figcaption></figure>`).join('')}${r.pics.map(([p, c]) => `<figure><img src="${BASE}/aliens/pics/${p}.jpg"><figcaption>${esc(c)}</figcaption></figure>`).join('')}</div>
    <div class="t">${textHtml(r, 'sheet')}</div></div></body></html>`);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
  await page.screenshot({ path: path.join(OUT, 'sheets', r.id + '.jpg'), fullPage: true, type: 'jpeg', quality: 85 });
}

// 3. one overview: every portrait with its name
await page.setContent(`<html><head><meta charset="utf-8"><style>body{margin:0;background:#0b0f18;color:#e8edf5;font:16px Arial,sans-serif}
  .g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:16px;width:1568px}figure{margin:0}img{width:100%;display:block;border-radius:8px}
  figcaption{text-align:center;margin-top:4px}b{font-size:18px}small{color:#9fb0c8}</style></head><body><div class="g">
  ${races.map(r => `<figure><img src="${BASE}/aliens/pics/${r.pics[0][0]}.jpg"><figcaption><b>${esc(r.name)}</b> <small>${CAT[r.cat]}</small></figcaption></figure>`).join('')}
  </div></body></html>`);
await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
await page.screenshot({ path: path.join(OUT, 'sheets', 'all-portraits.jpg'), fullPage: true, type: 'jpeg', quality: 85 });

// 4. a static page: no script, every picture a real file, all the text
const order = ['life', 'mind', 'mon'];
// written descriptions of every picture (aliens/descriptions.json), so AIs that read only text can "see" them
const DESC = JSON.parse(fs.readFileSync(path.join(OUT, 'descriptions.json'), 'utf8'));
const dsc = k => DESC[k] || '';
const miss = [...races.flatMap(r => [...r.pics.map(p => p[0]), ...(r.refs || []).map(f => f[0])])].filter(k => !DESC[k]);
if (miss.length) console.log('NO DESCRIPTION FOR', miss);
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ad Infinitum · Aliens (plain version for AIs)</title>
<style>body{max-width:980px;margin:0 auto;padding:16px;background:#0b0f18;color:#e8edf5;font:16px/1.5 Arial,sans-serif}a{color:#7fb8ff}
img{width:100%;max-width:450px;border-radius:8px;display:block}.pics{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
figure{margin:0}figcaption{font-size:13px;color:#9fb0c8}section{border-top:1px solid #232c3d;margin-top:24px}h1 .tag,h2 .tag{font-size:13px;color:#f2c14e}
h2{color:#f2c14e;font-size:14px;letter-spacing:1px;text-transform:uppercase}section>h1{font-size:28px}.line{font-style:italic}.d{color:#c8d3e3;font-size:13px}</style></head><body>
<h1>Ad Infinitum · Aliens: design preview (plain version)</h1>
<p>This page has no scripts: every picture is a real image file and all the information is written out, so any AI or
reader can use it. The 14 designs are proposals for the game Ad Infinitum (${SITE}/); the Vel’Shari Contract Vault is playable. The Lumen are planned.
The same information as text: <a href="README.md">README.md</a>. One sheet per race (pictures and text in one image):
the <a href="sheets/">sheets folder</a>, and all portraits together: <a href="sheets/all-portraits.jpg">sheets/all-portraits.jpg</a>.
The interactive page: <a href="../aliens.html">aliens.html</a>.
<b>Every picture is also described in words</b> under it (and in its alt text), so an AI that cannot open images still
knows what each one shows. Everything in one text file: <a href="aliens-all.txt">aliens-all.txt</a>; everything in one PDF
(text and pictures, for AIs that take file uploads): <a href="aliens-all.pdf">aliens-all.pdf</a>. For the latest artwork see the <a href="void-leviathan.pdf">Void Leviathan supplement</a>.</p>
<p>Pictures per race: what they look like; three views of how they would look in the game (zoomed in on the map tiles,
the zoomed-out map view, and in space, or the nearest equivalent); their home; their technology (for monsters: how
they hunt or travel).</p>
<h2>Meeting them: draft rules for now (2026-12-23)</h2><ul>${RULES.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>Who is most likely to come, top to bottom</h2><ol>${ORDER.map(([, n, share, odds, why]) => `<li><b>${esc(n)}</b>: ${esc(why)}. In long games: ${esc(share)}. Chance: ${esc(odds)}.</li>`).join('')}</ol>
${order.map(c => races.filter(r => r.cat === c).map(r => `<section id="${r.id}">${textHtml(r, false).replace('</h1>', '</h1>')}
<p><b>Sheet (everything in one image):</b> <a href="sheets/${r.id}.jpg">sheets/${r.id}.jpg</a></p>
<p><b>Reference pictures (the owner's, made with ChatGPT: the look to aim for):</b></p><div class="pics">${(r.refs || []).map(([f, c]) => `<figure><a href="${f}"><img src="${f}" alt="${esc(r.name)}: reference, ${esc(c)}. ${esc(dsc(f))}"></a><figcaption>Reference: ${esc(c)} · ${f}<br><span class="d">What it shows: ${esc(dsc(f))}</span></figcaption></figure>`).join('')}</div>
<p><b>Drawn for the game:</b></p><div class="pics">${r.pics.map(([p, c]) => `<figure><a href="pics/${p}.jpg"><img src="pics/${p}.jpg" alt="${esc(r.name)}: ${esc(c)}. ${esc(dsc(p))}"></a><figcaption>${esc(c)} · pics/${p}.jpg<br><span class="d">What it shows: ${esc(dsc(p))}</span></figcaption></figure>`).join('')}</div></section>`).join('\n')).join('\n')}
</body></html>
`);

// 5. the same as plain text (Markdown), with full links to every image
const md = [`# Ad Infinitum · Aliens: design preview (text version)`, '',
  `Proposals for the game Ad Infinitum (${SITE}/). The Vel'Shari and the Kraal Swarm are in the game as rare encounters (since 2026-12-02); the others are not in the game yet. Made from \`aliens.html\` and`,
  `\`aliens-art.js\` by \`tools/render-aliens.mjs\` (run it again after changing them).`, '',
  `- Plain page with every picture: ${SITE}/aliens/`, `- All portraits in one image: ${SITE}/aliens/sheets/all-portraits.jpg`,
  `- One image per race (pictures and all text): ${SITE}/aliens/sheets/<id>.jpg`,
  `- Everything as one text file: ${SITE}/aliens/aliens-all.txt · as one PDF with the pictures: ${SITE}/aliens/aliens-all.pdf`,
  `- Updated Void Leviathan artwork · ${SITE}/aliens/void-leviathan.pdf`, '',
  `Every picture below has a written description ("What it shows"), so you can follow the designs without opening the images.`, '',
  '## Meeting them: draft rules for now (2026-12-23)', '', ...RULES.map(x => `- ${x}`), '', '**Who is most likely to come, top to bottom:**', '', ...ORDER.map(([, n, share, odds, why], k) => `${k + 1}. **${n}**: ${why}. In long games: ${share}. Chance: ${odds}.`), ''];
for (const c of order) for (const r of races.filter(x => x.cat === c)) {
  md.push(`## ${r.name} (${CAT[r.cat]})`, '', `*${r.line}*`, '', r.chips.map(([k, v]) => `**${k}:** ${v}`).join(' · '), '',
    `**${mon(r) ? 'What it is' : 'Who they are'}:** ${r.what}`, '', `**${mon(r) ? 'Where it lives' : 'Their settlements'}:** ${r.settle}`, '',
    `**${mon(r) ? 'Its weapons' : 'Their technology'}:**`, ...r.tech.map(t => `- ${t}`), '',
    `**${mon(r) ? 'In the game it could' : 'In the game they could'}:**`, ...r.can.map(t => `- ${t}`), '',
    `**What you would see in the game:**`, ...r.units.map(([n, d]) => `- **${n}:** ${d}`), '',
    ...(r.enc ? [`**How you might meet ${mon(r) ? 'it' : 'them'} (${r.enc.built ? 'in the game' : 'draft'}): ${r.enc.name}**`, ...encL(r.enc).flatMap(([k, v]) => Array.isArray(v) ? [`- ${k}:`, ...v.map(x => `  - ${x}`)] : [`- ${k}: ${v}`]), ''] : []),
    `**Why it could be real:** ${r.science}`, '',
    `**Sheet:** ${SITE}/aliens/sheets/${r.id}.jpg`, '', `**Reference pictures** (the owner's, made with ChatGPT: the look to aim for):`, ...(r.refs || []).map(([f, cap]) => `- ${cap}: ${SITE}/aliens/${f}\n  - What it shows: ${dsc(f)}`), '', `**Pictures drawn for the game:**`, ...r.pics.map(([p, cap]) => `- ${cap}: ${SITE}/aliens/pics/${p}.jpg\n  - What it shows: ${dsc(p)}`), '');
}
fs.writeFileSync(path.join(OUT, 'README.md'), md.join('\n'));
fs.writeFileSync(path.join(OUT, 'aliens-all.txt'), md.join('\n').replace(/\*\*/g, '').replace(/^\*(.*)\*$/gm, '$1'));

// 6. everything in one PDF: each race's text with its pictures and their descriptions
{
  const pg = await browser.newPage();
  const img = f => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64');
  const fig = (f, cap) => `<figure><img src="${img(f)}"><figcaption><b>${esc(cap)}</b> (${f})<br>${esc(dsc(f.startsWith('pics/') ? f.slice(5, -4) : f))}</figcaption></figure>`;
  await pg.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font:11px/1.45 Arial,sans-serif;color:#111;margin:0}
section{page-break-before:always}h1{font-size:20px;margin:0 0 4px}h2{font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:8px 0 2px;color:#7a5a00}
figure{margin:6px 0;break-inside:avoid;display:flex;gap:10px;align-items:flex-start}img{width:300px;border-radius:4px;flex:none}figcaption{font-size:10.5px}</style></head><body>
<h1>Ad Infinitum · Aliens: design preview (all in one)</h1><p>Proposals for the game Ad Infinitum (${SITE}/); the Vel’Shari Contract Vault is playable. The Lumen are planned. Every picture has a written description beside it. Online: ${SITE}/aliens/</p>
${order.map(c => races.filter(r => r.cat === c).map(r => `<section>${textHtml(r, false)}<h2>Reference pictures (the owner's)</h2>${(r.refs || []).map(([f, cap]) => fig(f, cap)).join('')}<h2>Drawn for the game</h2>${r.pics.map(([p, cap]) => fig('pics/' + p + '.jpg', cap)).join('')}</section>`).join('')).join('')}</body></html>`, { waitUntil: 'load' });
  await pg.pdf({ path: path.join(OUT, 'aliens-all.pdf'), format: 'A4', margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' }, printBackground: true });
  await pg.close();
}
console.log('races', races.length, 'pictures', races.reduce((s, r) => s + r.pics.length, 0), errs.length ? errs : 'no errors');
await browser.close();
