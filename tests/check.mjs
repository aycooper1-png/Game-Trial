// The one-command check (v87). Run it before every publish, and tell the owner plainly about anything that fails,
// even if your own change didn't cause it (owner, 2026-12-03: "please do update me if something happens").
//
//   node tests/check.mjs              quick check, about 2 minutes: syntax, version tags, loads on phone and desktop
//                                     with no errors, a short game plays, a save comes back
//   node tests/check.mjs --compare    also plays the owner's latest saved game on the last commit and on your working
//                                     copy, step for step, and says whether they are IDENTICAL (for speed work or
//                                     reorganising code: the game must stay the same). Adds a few minutes.
//
// It serves the repository itself (ports 8775 and 8776), so nothing else needs to be running.
// Paths to Playwright and Chrome: see tests/pw.mjs.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs';
import http from 'http';
import path from 'path';
import os from 'os';
import { createHash } from 'crypto';
import { execSync, spawnSync, spawn } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMPARE = process.argv.includes('--compare');
const results = [];
const say = (what, ok, extra) => { results.push({ what, ok }); console.log((ok ? 'ok   ' : 'FAIL ') + what + (extra === undefined ? '' : '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)))); };

// a tiny file server (no caching, so a check always sees the files as they are now)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain', '.md': 'text/plain' };
function serve(dir, port) {
  return new Promise(ok => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const f = path.join(dir, p);
      if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(port, () => ok(srv));   // every interface: perf_eq.mjs asks for "localhost"
  });
}

// 1. every part of the code parses, as ES2020 (older iPhones)
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"?]+)(\?v=(\d+))?"/g)].map(m => ({ file: m[1], v: m[3] }));
scripts.push({file:'game.js',v:html.match(/Launcher version.*game[.]js[?]v=(\d+)/)[1]});
const parts = scripts.filter(s => s.file !== 'peerjs.min.js');
let bad = [];
for (const s of parts) { const r = spawnSync(process.execPath, ['--check', path.join(ROOT, s.file)], { encoding: 'utf8' }); if (r.status) bad.push(s.file + ': ' + r.stderr.split('\n').slice(0, 4).join(' ')); }
say(`every part of the code parses (${parts.length} files)`, !bad.length, bad.join(' | ') || undefined);
const newer = [];
for (const s of parts) {
  const t = fs.readFileSync(path.join(ROOT, s.file), 'utf8');
  // ES2021+ syntax older iPhones can't read (CLAUDE.md: keep the game ES2020)
  for (const [re, what] of [[/(\|\||&&|\?\?)=/, 'logical assignment (||= &&= ??=)'], [/\b\d+_\d+\b/, 'numeric separator'], [/\(\?<[=!]/, 'regex lookbehind'], [/\.findLast(Index)?\(/, 'findLast'], [/\bstructuredClone\(/, 'structuredClone'], [/\bObject\.hasOwn\(/, 'Object.hasOwn']])
    if (re.test(t.replace(/\/\/[^\n]*/g, ''))) newer.push(`${s.file}: ${what}`);
}
say('no newer-than-ES2020 syntax (older iPhones)', !newer.length, newer.join(' | ') || undefined);
// 2. one version tag everywhere, game.js last
const vs = new Set(scripts.filter(s => s.v).map(s => s.v)), css = (html.match(/style\.css\?v=(\d+)/) || [])[1];
vs.add(css);
say('one version tag on style.css and every script', vs.size === 1, [...vs].join(', '));
say('game.js is loaded last (it starts the game)', parts.length && parts[parts.length - 1].file === 'game.js');
const onDisk = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f);
const missing = onDisk.filter(f => !parts.some(s => s.file === f));
say('every file in js/ is loaded by index.html', !missing.length, missing.join(', ') || undefined);

// (1.81) players get the packed copies in play/, not js/: a change that was never packed passes every other check and
// reaches nobody. play/sources.json (written by tools/pack.mjs) says what the packs were made from.
{ let made = {}; try { made = JSON.parse(fs.readFileSync(path.join(ROOT, 'play', 'sources.json'), 'utf8')); } catch (e) { /* none: everything is stale */ }
  const stale = onDisk.filter(f => made[f] !== createHash('sha1').update(fs.readFileSync(path.join(ROOT, f))).digest('hex').slice(0, 12));
  say('what players download (play/) is packed from this code', !stale.length, stale.length ? 'run: node tools/pack.mjs   (changed since: ' + stale.join(', ') + ')' : undefined); }
// every part shares one scope: a name declared twice stops a whole part from loading, or quietly replaces a function
{ const seen = {}, twice = [];
  for (const s of parts) for (const m of fs.readFileSync(path.join(ROOT, s.file), 'utf8').matchAll(/^(?:async )?(?:function\*?|const|let|class) ([A-Za-z_$][\w$]*)/gm)) { if (seen[m[1]]) twice.push(`${m[1]} (${seen[m[1]]}, ${s.file})`); seen[m[1]] = s.file; }
  say('no name is declared twice', !twice.length, twice.join(', ') || undefined); }
// the version players see is the same in the update log, the notes and the README
{ const ver = (fs.readFileSync(path.join(ROOT, 'js/43-updates.js'), 'utf8').match(/\n  \['([\d.]+)', '[^']*', [\s\S]*?, (\d+)\]/) || []);
  const off = ['CLAUDE.md', 'README.md'].filter(f => !fs.readFileSync(path.join(ROOT, f), 'utf8').includes(`Current version: **${ver[1]}** (build v${ver[2]})`));
  say('the notes name the current version', !off.length && ver[2] === [...vs][0], off.length ? `write "Current version: **${ver[1]}** (build v${ver[2]})" in ${off.join(' and ')}` : undefined); }

// the generated code index matches the code (tools/code-index.mjs)
{ const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', 'code-index.mjs'), '--check'], { encoding: 'utf8' });
  say('docs/code-index.md matches the code', r.status === 0, r.status ? 'run: node tools/code-index.mjs' : undefined); }

// 3. in a browser: loads with no errors (phone and desktop), a short game, a save comes back
const NEW = 8775, OLD = 8776;
const srvNew = await serve(ROOT, NEW);
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const loaded = page => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 120000, polling: 300 });
for (const [label, opts] of [['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['desktop', { viewport: { width: 1400, height: 850 } }]]) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${NEW}/?seed=42`); await loaded(page);
  const ms = Date.now() - t0;
  const r = await page.evaluate(() => {
    const E = s => (0, eval)(s), G = window.__game;
    E('tutEnd()');
    for (let k = 0; k < 2400; k++) E('tickAll(0.05)');      // two minutes of game time
    G.updateHud();
    const c = G.game.countries.find(c => c.alive);
    return { time: Math.round(G.game.time), people: Math.round(c.people), blds: G.game.buildings.length, nations: G.game.nations.filter(n => n.alive).length,
      topbar: document.getElementById('topbar').getBoundingClientRect().height > 20, wood: document.getElementById('val-wood').textContent };
  });
  say(`${label}: the game loads (${ms} ms) and two minutes of play run`, r.time >= 119 && r.people > 0 && r.topbar, r);
  // saving and loading (and the save holds every part the loader reads: in v82 a note left mid-line silenced the walls)
  const keys = await page.evaluate(() => Object.keys((0, eval)('worldSave()')));
  const need = ['countries', 'buildings', 'connects', 'walls', 'roads', 'links', 'cars', 'nations', 'fog'], miss = need.filter(k => !keys.includes(k));
  say(`${label}: the save holds walls, roads, buildings and the rest`, !miss.length, miss.length ? { missing: miss } : undefined);
  await page.evaluate(() => { (0, eval)('saveGame()'); });
  await page.reload(); await loaded(page);
  const back = await page.evaluate(() => Math.round(window.__game.game.time));
  say(`${label}: the save comes back after a reload`, back >= 119, { time: back });
  await page.screenshot({ path: path.join(os.tmpdir(), `check-${label}.png`) });
  say(`${label}: no errors`, !errs.length, errs.slice(0, 3).join(' | ') || undefined);
  await ctx.close();
}
await browser.close();
console.log(`(screenshots: ${path.join(os.tmpdir(), 'check-phone.png')} and check-desktop.png: look at them when something visual changed)`);

// 4. --compare: the last commit and the working copy play the owner's latest game identically
if (COMPARE) {
  const old = fs.mkdtempSync(path.join(os.tmpdir(), 'gt-old-'));
  execSync(`git -C "${ROOT}" archive HEAD | tar -x -C "${old}"`);
  const srvOld = await serve(old, OLD);
  const fixture = path.join(ROOT, 'tests', 'fixtures', 'owner-dec03.txt');
  // run it as a separate process without blocking: this process is also the file server it talks to
  const out = await new Promise(done => {
    const ch = spawn(process.execPath, [path.join(ROOT, 'tests', 'perf_eq.mjs'), fixture, '600'], { env: { ...process.env, EQ_OLD: OLD, EQ_NEW: NEW }, cwd: path.join(ROOT, 'tests') });
    let o = ''; ch.stdout.on('data', d => { o += d; }); ch.stderr.on('data', d => { o += d; });
    const kill = setTimeout(() => ch.kill(), 900000);
    ch.on('close', () => { clearTimeout(kill); done(o); });
  });
  if (!/IDENTICAL/.test(out)) console.log(out.slice(0, 3000));
  say('the owner\'s game plays the same on the last commit and on this copy (600 steps)', /IDENTICAL/.test(out), out.trim().split('\n').slice(-3).join(' | '));
  srvOld.close();
}
srvNew.close();

const fails = results.filter(r => !r.ok);
console.log(fails.length ? `\n${fails.length} CHECK(S) FAILED: tell the owner what failed, in plain words.` : '\nALL CHECKS PASSED');
process.exit(fails.length ? 1 : 0);
