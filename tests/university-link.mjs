// University invitation visibility and isolated new tab. Uses the existing university save.
import { chromium, CHROME } from './pw.mjs';
import fs from 'fs'; import zlib from 'zlib';
const raw = fs.readFileSync(new URL('./fixtures/owner-dec03.txt', import.meta.url), 'utf8').trim();
const v = zlib.gunzipSync(Buffer.from(raw.slice(1).replace(/-/g, '+').replace(/_/g, '/'), 'base64')).toString();
const seed = JSON.parse(v).seed, port = process.argv[2] || 8765;
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--use-gl=swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage();
const errs = []; page.on('pageerror', e => errs.push('PAGEERROR ' + e.message));
const load = () => page.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 240000 });
await page.addInitScript(() => { sessionStorage.setItem('gt-fresh', '1'); localStorage.setItem('gt-intro-seen', '1'); });
await page.goto(`http://localhost:${port}/?seed=${seed}`); await load();
await page.evaluate(s => { window.__game.stopSaving(); localStorage.clear(); localStorage.setItem('gt-intro-seen', '1'); localStorage.setItem('game-trial-save-v2', s); }, v);
await page.reload(); await load();
const {default:assert}=await import('node:assert/strict');
try {
  await page.evaluate(()=>{
    window.__game.stopSaving();tutEnd();
    for(let k=0;k<20;k++)tickAll(.05);
    showBuildingCard(myUni());
  });
  const option=page.getByText('Do you want to explore the secrets of the world?',{exact:true});
  await option.waitFor({timeout:5000});
  await page.context().route('https://aycooper1-png.github.io/Pirate-World/',r=>r.fulfill({body:'Pirate World'}));
  const next=page.context().waitForEvent('page',{timeout:5000});
  await option.click({timeout:5000});
  const dest=await next;await dest.waitForLoadState();
  assert.equal(dest.url(),'https://aycooper1-png.github.io/Pirate-World/');
  assert.equal(await dest.evaluate(()=>window.opener),null);
  assert.equal(page.isClosed(),false);
  assert.deepEqual(await page.evaluate(()=>{
    const u=myUni(),shown=()=>{refreshCard(true);return $('bc-btns').textContent.includes('secrets of the world')};
    setUniOn(false);const closed=shown();setUniOn(true);u.unpaid=true;const unpaid=shown();
    u.unpaid=false;uniPaidAt=game.time-1;const stale=shown();
    return [closed,unpaid,stale]
  }),[false,false,false]);
  assert.deepEqual(errs,[]);console.log('University link passed');
}finally{await browser.close()}
