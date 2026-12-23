// Serve the game on port 8766. Build a small Moon colony with a stranded return train.
import { chromium, CHROME } from './pw.mjs';
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
try {
  const p = await browser.newPage();
  await p.goto('http://127.0.0.1:8766/?seed=42');
  await p.waitForFunction(() => !document.getElementById('loading'), null, { timeout: 120000 });
  console.log(await p.evaluate(() => (0, eval)(`(() => {
    window.__game.stopSaving();
    game.paused = true;
    genWorld(1);
    return onWorld(1, () => {
      const check = (ok, msg) => { if (!ok) throw Error(msg); };
      arrive({tx: Math.floor(W/2), ty: Math.floor(H/2), kit: {}, n: 100}, true);
      recomputeNetwork();
      const S = byType('settlement').find(b => b.type === 'settlement');
      const C = countryAt(S.i);
      for (const t of ['railways','automobile','electricity']) game.research.done.add(t);
      const path = Array.from({length: 7}, (_, i) => S.i + i - 3 + W);
      check(path.every(i => countryAt(i) === C), 'colony track');
      const V = {kind:'rail', tier:-1, paid:0, t:4, dir:-1, stalled:true, cargo:null};
      const other = {kind:'rail', tier:2, paid:2, t:1, dir:1, cargo:null};
      const L = {kind:'rail', a:path[0], b:path[6], path, ships:[V,other]};
      game.links = [L];
      game.cars = [];
      const v = addCar(C,S,0);
      Object.assign(C.res,{wood:0,oil:10,iron:80,stone:30});
      C.mw = {max:20, need:0};
      game.fleetTarget.rail = 2;
      C.res.iron--;
      check(!railCalls().size && !railClosed(L), 'insufficient stock must leave line open');
      C.res.iron++;
      let trips = 0;
      for (let i=0;i<3000 && !V.refit;i++) {
        game.time += 0.1;
        const empty = !carLoad(v);
        stepCars(0.1);
        if (empty && carLoad(v)) trips++;
        check(carLoad(v) <= carProf(v).cargo + 0.001, 'porter overloaded');
      }
      check(V.refit === 15 && trips > 1, JSON.stringify({trips,V,act:v.act,stock:C.res}));
      check(!C.res.iron && !C.res.stone && !C.res.oil,'incorrect upgrade charge');
      check(!linkRuns(L,other), 'other train still available');
      const rider = { pts: [[1,1],[2,1]], ride: [[L.a,L.b]], spd: [5], k:0, f:0 };
      moveAlong(rider,1);
      check(rider.k === 0 && rider.f === 0, 'rider moved during closure');
      for(let i=0;i<14;i++) tick(1,false);
      check(other.t===1 && V.t===4 && V.refit===1,'closure duration or train movement');
      const saved = JSON.parse(JSON.stringify(worldSave().links[0]));
      check(saved.ships[0].refit===1 && saved.ships[0].fieldGoal===2,'save');
      C.mw = {max:20,need:0};
      stepRailWork(saved,1);
      check(!railClosed(saved) && saved.ships[0].tier===2 && saved.ships[0].paid===2,'reopen electric');
      game.links = [saved];
      tick(0.05,false);
      check(saved.ships[0].t < 4 && saved.ships[1].t > 1, 'both trains resume');
      const stationTrain = {kind:'rail', tier:-1, paid:1, t:0, dir:1, stalled:true};
      saved.ships = [stationTrain];
      Object.assign(C.res,{iron:50,stone:30});
      C.mw = {max:20,need:0};
      railCalls();
      check(stationTrain.paid===2 && !railClosed(saved) && stationTrain.dwell===3, 'station upgrade');
      return {world: WORLD, trips, seconds:15, electric:true};
    });
  })()`)));
} finally { await browser.close(); }
