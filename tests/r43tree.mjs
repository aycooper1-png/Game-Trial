// The tech tree page (techs.html): node counts by colour, a card opens on a tap, a link inside it opens another, a tap outside and ✕ close it, an alien tab shows its own tree; desktop and phone sizes. Serve the repo on 8765 first.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--use-gl=swiftshader'] });
for (const [w,h,tag,mob] of [[1300,900,'desk',false],[390,844,'phone',true]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: mob?2:1 });
  const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/techs.html?x='+Date.now());
  await p.waitForTimeout(800);
  await p.evaluate(()=>document.getElementById('tree').scrollIntoView());
  await p.screenshot({ path: `/tmp/r43-tree-${tag}.png` });
  const info = await p.evaluate(() => ({ nodes: document.querySelectorAll('#tree-human .node').length, lines: document.querySelectorAll('#tree-human .lines path').length,
     green: document.querySelectorAll('#tree-human .node.green').length, yel: document.querySelectorAll('#tree-human .node.yellow').length, red: document.querySelectorAll('#tree-human .node.red').length, loose: document.querySelectorAll('#tree-human .node.loose').length }));
  console.log(tag, JSON.stringify(info));
  await p.click('#tree-human .node[data-id="fusion"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: `/tmp/r43-pop-${tag}.png` });
  console.log('open', await p.evaluate(()=>document.getElementById('back').classList.contains('on')), await p.evaluate(()=>document.querySelector('#popbody h3').textContent));
  await p.click('#popbody a.tl'); await p.waitForTimeout(200);
  console.log('link ->', await p.evaluate(()=>document.querySelector('#popbody h3').textContent));
  await p.mouse.click(5, 5); await p.waitForTimeout(200);
  console.log('closed by backdrop', !(await p.evaluate(()=>document.getElementById('back').classList.contains('on'))));
  await p.click('#tree-human .node[data-id="steam"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: `/tmp/r43-popg-${tag}.png` });
  await p.click('.pop .x'); await p.waitForTimeout(200);
  console.log('closed by x', !(await p.evaluate(()=>document.getElementById('back').classList.contains('on'))));
  await p.click('.tabs button[data-t="velshari"]'); await p.waitForTimeout(300);
  await p.screenshot({ path: `/tmp/r43-alien-${tag}.png` });
  console.log('alien lines', await p.evaluate(()=>document.querySelectorAll('#tree-velshari .lines path').length));
  await p.evaluate(()=>window.scrollTo(0,0)); await p.screenshot({ path: `/tmp/r43-top-${tag}.png` });
  console.log(errs.length?errs:'no errors'); await p.close();
}
await b.close();
