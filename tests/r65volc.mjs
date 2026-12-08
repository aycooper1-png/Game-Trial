// v102 (owner, 2026-12-07): volcanoes in the land on new maps (four kinds, where real ones stand), old lava channels lava
// follows, volcanic deposits; older maps get none, but a strong quake may raise a new cinder cone (on any map); all saved.
// Usage: node r65volc.mjs [port]
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const port = process.argv[2] || 8765;
const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const bad = [], log = [];
const ok = (name, c, ...x) => { log.push([(c ? 'ok   ' : 'FAIL ') + name, ...x]); if (!c) bad.push(name); };
const load = p => p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000, polling: 500 });
// 1) a new map
{
  const page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
  await page.goto(`http://localhost:${port}/?seed=11`); await page.evaluate(() => localStorage.clear()); await page.reload(); await load(page);
  const E = s => page.evaluate(s => (0, eval)(s), s);
  await E('tutEnd(); CUT.on && cutEnd(); 0');
  let r = JSON.parse(await E(`JSON.stringify((() => { const kinds = {}; for (const V of VGEN) kinds[V.kind] = (kinds[V.kind] || 0) + 1;
    const F = faults(), nf = V => Math.min(...F.map(f => distToSeg(V.cx, V.cy, f)));
    const C = activeCountry();
    return { VOLC_NEW, n: VGEN.length, kinds, arcNearFault: VGEN.filter(V => V.kind === 'strato' || V.kind === 'caldera').every(V => nf(V) < 40),
      onMountain: VGEN.filter(V => V.kind !== 'shield').every(V => biome[V.i] === MOUNTAIN), slopesMountain: VGEN.every((V, k) => { let m = 0, t = 0; for (let i = 0; i < N; i++) if (VPART[i] === k + 1 && VROLE[i] === VR_CORE) { t++; if (biome[i] === MOUNTAIN) m++; } return t > 0 && m === t; }),
      startClear: VGEN.every(V => Math.hypot(V.cx - C.lx, V.cy - C.ly) > V.R * 2), deps: deposits.filter(d => d.tiles.length && d.tiles.some(t => VPART[t] && (VROLE[t] === VR_CORE || VROLE[t] === VR_CRATER))).length,
      volcDeps: VGEN.filter(V => deposits.some(d => d.tiles.some(t => Math.hypot(t % W - V.cx, ((t / W) | 0) - V.cy) < V.R * 2.2 && Math.hypot(t % W - V.cx, ((t / W) | 0) - V.cy) > V.R * 0.9))).length,
      crater: VGEN.every((V, k) => VPART[V.i] === k + 1), colour: (() => { const V = VGEN.find(q => q.kind === 'caldera'); if (!V) return null; const c = tileColor(V.i); return c[2] > c[0]; })() }; })())`));
  ok('a new map has volcanoes in the land, several kinds', r.VOLC_NEW && r.n >= 4 && Object.keys(r.kinds).length >= 3, JSON.stringify(r.kinds));
  ok('tall cones and calderas stand on mountains near the fault lines', r.arcNearFault && r.onMountain, JSON.stringify(r));
  ok('their slopes are mountain (nothing is built there); the summit is theirs', r.slopesMountain && r.crater, JSON.stringify(r));
  ok('no deposit sits on a volcano\'s slopes; some volcanoes have deposits round their foot', r.deps === 0 && r.volcDeps > 0, JSON.stringify(r));
  ok('the start is not at a volcano\'s foot', r.startClear, '');
  ok('a caldera\'s crater is a lake (blue on the map)', r.colour === true, JSON.stringify(r.colour));
  r = JSON.parse(await E(`JSON.stringify((() => { const k = VGEN.findIndex(V => V.kind === 'strato' || V.kind === 'caldera'), V = VGEN[k]; CL.dis = []; disStart('volcano', 0, { x: V.x, y: V.y, soon: 1 }); const d = CL.dis[CL.dis.length - 1];
    for (let t = 0; t < 900; t++) window.__game.tick(0.05);
    const onSlope = d.lava.filter(([i]) => VPART[i] === k + 1 && VROLE[i] === VR_CORE && Math.hypot(i % W - V.cx, ((i / W) | 0) - V.cy) > Math.max(2, V.R * 0.35) + 1).length;
    return { vi: d.vi, k, lava: d.lava.length, chan: d.lava.filter(([i]) => VPART[i] === k + 1 && VROLE[i] === VR_TONGUE).length, onSlope }; })())`));
  ok('an eruption\'s lava runs down the old channels, not over the whole cone', r.vi === r.k && r.chan > 0 && r.onSlope === 0, JSON.stringify(r));
  r = JSON.parse(await E(`JSON.stringify((() => { const s = worldSave(); return { volcMap: s.volcMap }; })())`));
  ok('the save marks a new map', r.volcMap === 1, JSON.stringify(r));
  ok('no errors (new map)', !errs.length, errs.slice(0, 3).join('\n'));
  await page.close();
}
// 2) an older game: no volcanoes in its land; a strong quake may raise one, which is saved and comes back
{
  const raw = fs.readFileSync(new URL('./fixtures/owner-lag.txt', import.meta.url), 'utf8').trim();
  const v = raw[0] === 'g' ? zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString() : Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();
  const seed = JSON.parse(v).seed;
  const page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); });
  await page.goto(`http://localhost:${port}/?seed=${seed}`); await load(page);
  await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('game-trial-save-v2', s); }, v);
  await page.reload(); await load(page);
  const E = s => page.evaluate(s => (0, eval)(s), s);
  await E('window.__game.stopSaving(); tutEnd(); CUT.on && cutEnd(); viewWorld(0); 0');
  let r = JSON.parse(await E('JSON.stringify({ VOLC_NEW, gen: VGEN.length, part: !!VPART, old: volcanoes().length })'));
  ok('an older game keeps its land: no volcanoes drawn into it', !r.VOLC_NEW && r.gen === 0 && !r.part, JSON.stringify(r));
  r = JSON.parse(await E(`JSON.stringify((() => { const keep = VBORN.chance; VBORN.chance = 1; let msg = '', tries = 0;
    while (!msg && tries++ < 30) { const p = quakeSpot(0); if (!p) continue; msg = quakeVolcano({ w: 0, x: p.x, y: p.y, mag: 7 }); }
    VBORN.chance = keep; const V = (CL.born || [])[0];
    return { msg: !!msg, born: (CL.born || []).length, kind: V && V.kind, part: V ? VPART[V.i] : 0, mtn: V ? biome[V.i] === MOUNTAIN : false, erupt: CL.dis.some(d => d.k === 'volcano' && V && d.x === V.x), saved: !!(climSaveObj().born || []).length }; })())`));
  ok('a strong quake may raise a new cinder cone, which erupts soon', r.msg && r.born === 1 && r.kind === 'cinder' && r.part > 0 && r.mtn && r.erupt, JSON.stringify(r));
  ok('it is saved with the climate', r.saved, JSON.stringify(r));
  const s = await E('JSON.stringify(climSaveObj())');
  r = JSON.parse(await E(`(() => { const o = JSON.parse(${JSON.stringify(s)}); VPART = null; VROLE = null; climLoadObj(o); const V = CL.born[0]; return JSON.stringify({ part: V ? VPART && VPART[V.i] : 0, mtn: V ? biome[V.i] === MOUNTAIN : false, inList: volcanoes().some(q => q.name === V.name) }); })()`));
  ok('loading it shapes it into the land again', r.part > 0 && r.mtn && r.inList, JSON.stringify(r));
  ok('no errors (older game)', !errs.length, errs.slice(0, 3).join('\n'));
  await page.close();
}
for (const l of log) console.log(...l);
console.log(bad.length ? `\n${bad.length} FAILED` : '\nALL OK');
await b.close();
process.exit(bad.length ? 1 : 0);
