// Vel'Shari Contract Vault. Store only ids and game-clock times in the saved envoy.
const VAULT = {
  guard: ['Plume Guard', 300, 'One guard defends this territory with the strength of 50 advanced troops. Up to three. Renews each minute until dismissed, defeated or unpaid.'],
  freight: ['Celestial Freight', 180, 'Move up to 5,000 goods directly between your territories.'],
  troops: ['Rapid Deployment', 240, 'Move up to 1,000 stationed troops to a base, fort or settlement.'],
  relief: ['Emergency Relief', 60, 'Rush up to 1,000 food from your own reserves.'],
  colony: ['Colonial Charter', 500, 'Choose open ground. Requires Bubble Habitats, 40 settlers with 20 left behind, 80 iron, 80 stone, 40 wood and 120 food.']
};
const vaultTime = q => q.kind === 'relief' ? 2 : q.w === q.to ? 4 : 10;
const vaultWorld = w => Number.isInteger(w) && !!WORLDS[w];
const vaultCountry = (w, id) => vaultWorld(w) && worldGenerated(w) && Number.isInteger(id) && onWorld(w, () => liveCountry(id));
const vaultPosts = (w, C) => onWorld(w, () => byTypes('base', 'fort', 'settlement').filter(b => !underway(b) && countryAt(b.i) === C));
const vaultTroops = b => Math.floor(b.units || 0);
function vaultPanel() {
  if (!vsHere() || !vsC()) return toast('Call the trader first.');
  const V = alState().vs, places = [];
  forWorlds(() => {
    for (const c of game.countries) if (c.alive && c.tiles) places.push({ w: WORLD, id: c.id, label: WORLDS[WORLD].short + ' · ' + c.short });
  });
  showModal(`<div class="md-title">Contract Vault</div><div class="md-body vs-panel" id="vault">
    <div class="vs-trust" id="vbank"></div>
    <label>Contract<select id="vkind"></select></label><div id="vinfo" class="vs-d"></div>
    <label>From / guard post<select id="vfrom"></select></label>
    <label>To<select id="vto"></select></label>
    <label>Cargo<select id="vitem"></select></label>
    <label>Amount<input id="vqty" type="number" inputmode="numeric" min="1" value="100"></label>
    <div id="vstock" class="vs-d"></div>
    <button id="vsign" class="vs-btn"></button><div id="vjobs"></div></div>`,
    [{ label: 'Envoy', act: vsPanel }, { label: 'Close', act: () => {} }]);
  $('vbank').textContent = vsC().short + ' · ' + Math.floor(vsC().res.gold) + ' gold available';
  const kind = $('vkind'), from = $('vfrom'), to = $('vto'), item = $('vitem'), qty = $('vqty'), sign = $('vsign');
  for (const k of Object.keys(VAULT)) kind.add(new Option(VAULT[k][0], k));
  places.forEach((p, i) => from.add(new Option(p.label, i)));
  for (const r of RESOURCES) if (r !== 'gold') item.add(new Option(r === 'wheat' ? 'Food' : r, r));
  function order() {
    const p = places[from.value], dest = places[to.value];
    return { kind: kind.value, w: p.w, id: p.id, to: kind.value === 'colony' ? +to.value : dest && dest.w,
      dest: dest && dest.id, r: kind.value === 'relief' ? 'wheat' : item.value, n: +qty.value };
  }
  function update() {
    const q = order(), k = q.kind, guard = k === 'guard', colony = k === 'colony', C = vaultCountry(q.w, q.id);
    const [, fee, info] = VAULT[k];
    $('vinfo').textContent = info + (guard ? '' : ' No ports, pads or rockets needed.');
    sign.disabled = !C || (!guard && !to.value);
    sign.textContent = (guard ? 'Hire' : colony ? 'Pick landing site' : 'Dispatch') + ' · ' + fee + (guard ? ' gold/min' : ' gold · ' + vaultTime(q) + 's');
    to.parentNode.hidden = guard;
    item.parentNode.hidden = k !== 'freight';
    qty.parentNode.hidden = guard || colony;
    qty.max = k === 'freight' ? 5000 : 1000;
    $('vstock').textContent = sign.disabled ? 'Requires another territory.' : guard || colony ? '' :
      'Available here: ' + (k === 'troops' ? vaultPosts(q.w, C).reduce((a,b) => a + vaultTroops(b), 0) : Math.floor(C.res[q.r] || 0));
  }
  function routes() {
    to.length = 0;
    if (kind.value === 'colony') {
      for (const P of WORLDS) if (P.id !== places[from.value].w) to.add(new Option(P.short, P.id));
    } else places.forEach((p, i) => { if (i !== +from.value) to.add(new Option(p.label, i)); });
    update();
  }
  kind.onchange = from.onchange = routes;
  item.onchange = to.onchange = update;
  routes();
  sign.onclick = () => {
    const q = order();
    if (q.kind === 'colony') {
      if (!game.research.done.has('domes')) return toast('Research Bubble Habitats first.');
      closeModal();
      game.colonyFrom = { home: WORLD, w: q.to, charter: q };
      viewWorld(q.to); game.colonyPick = true;
      toast('Choose open ground to pay and send your settlers.');
    } else { closeModal(); vaultOrder(q); }
  };
  for (const j of [...(V.guards || []), ...(V.flights || [])]) {
    const row = document.createElement('div'), c = vaultCountry(j.w, j.id);
    row.className = 'vs-row';
    const dest = j.kind === 'guard' ? null : vaultCountry(j.to, j.dest);
    row.textContent = VAULT[j.kind][0] + ' · ' + (c ? c.short : 'Lost') +
      (dest ? ' → ' + dest.short + ' · ' + j.n + ' ' + (j.r === 'wheat' ? 'food' : j.r || 'troops') : '') +
      ' · ' + Math.ceil(j.until - game.time) + 's ';
    if (j.kind === 'guard') {
      const btn = document.createElement('button');
      btn.className = 'vs-btn'; btn.textContent = 'Dismiss';
      btn.onclick = () => { closeModal(); vaultOrder({ kind: 'dismiss', serial: j.serial }); };
      row.appendChild(btn);
    }
    $('vjobs').appendChild(row);
  }
}

// All prices, ownership and cargo checks run where the simulation runs, including queued co-op orders.
function vaultOrder(q) {
  if (!q || !vsHere()) return;
  const V = alState().vs;
  if (q.kind === 'dismiss') {
    V.guards = (V.guards || []).filter(g => g.serial !== q.serial);
    return;
  }
  const { kind, w, id, to, dest, n, r } = q;
  if (!Object.keys(VAULT).includes(kind)) return;
  const C = vaultCountry(w, id), cost = { gold: VAULT[kind][1] };
  if (!C) return toast('The departure territory was lost.');
  if (kind === 'guard') {
    if (!V.guards) V.guards = [];
    if (V.guards.length >= 3) return toast('All three guards are on duty.');
    if (!vsPay(cost)) return;
    const u = unitStats(new Set(CFG.techs.map(t => t.id)));
    V.serial = (V.serial || 0) + 1;
    V.guards.push({ kind, w, id, serial: V.serial, hp: 50 * u.hp, atk: u.atk, until: game.time + 60 });
    return toast('Plume Guard on duty in ' + C.short + '.');
  }
  if (kind === 'colony') {
    if (!vaultWorld(to) || to === w || !game.research.done.has('domes')) return toast('Choose another world after Bubble Habitats.');
    if (C.people < COLONY.people + 20 || missingFor(COLONY.kit, C)) return toast('Need 60 people and the colony supplies.');
    genWorld(to);
    const i = q.i;
    if (!Number.isInteger(i) || !onWorld(to, () => isLand(i) && biome[i] !== POLAR && !owner[i] && !aiOf[i])) return toast('Choose unclaimed land.');
    if (!vsPay(cost)) return;
    C.people -= COLONY.people;
    for (const k in COLONY.kit) C.res[k] -= COLONY.kit[k];
    game.colonyShips.push({ w: to, tx: i % W + 0.5, ty: Math.floor(i / W) + 0.5, n: COLONY.people,
      kit: { ...COLONY.kit }, t: 0, T: vaultTime(q), fx: C.lx, fy: C.ly, from: w });
    return toast('Settlers bound for ' + WORLDS[to].short + ' · 10s');
  }
  const D = vaultCountry(to, dest);
  if (!D || C === D) return toast('Choose another territory.');
  if (!Number.isInteger(n) || n < 1 || n > (kind === 'freight' ? 5000 : 1000)) return toast('Check the shipment amount.');
  if (kind === 'troops') {
    const posts = vaultPosts(w, C);
    if (!vaultPosts(to, D).length || posts.reduce((a,b) => a + vaultTroops(b), 0) < n) return toast('Need stationed troops and a receiving post.');
    if (!vsPay(cost)) return;
    let left = n;
    for (const b of posts) { const take = Math.min(left, vaultTroops(b)); if (take) b.units -= take; left -= take; }
  } else {
    if (!RESOURCES.includes(r) || r === 'gold' || (kind === 'relief' && r !== 'wheat') || !(C.res[r] >= n)) return toast('Insufficient cargo.');
    if (D.store && D.res[r] + n > D.store[r]) return toast('Make room at the destination.');
    if (!vsPay(cost)) return;
    C.res[r] -= n;
  }
  if (!V.flights) V.flights = [];
  V.flights.push({ kind, w, id, to, dest, n, r: kind === 'troops' ? null : r, until: game.time + vaultTime(q) });
  toast(VAULT[kind][0] + ' dispatched · ' + vaultTime(q) + 's');
}

function vaultStep(V) {
  if (V.guards && V.guards.length) {
    for (let i = V.guards.length - 1; i >= 0; i--) {
      const g = V.guards[i];
      if (g.hp > 0 && V.state === 'here') {
        if (game.time < g.until && worldCountry(g.w, g.id)?.alive) continue;
        const C = vaultCountry(g.w, g.id);
        if (C) {
          g.id = C.id;
          if (game.time < g.until) continue;
          if (vsPay({ gold: VAULT.guard[1] })) { g.until += 60; continue; }
        }
      }
      V.guards.splice(i, 1);
      toast(g.hp <= 0 ? 'A Plume Guard fell.' : 'Plume Guard contract ended.');
    }
  }
  if (!V.flights || !V.flights.length) return;
  for (let i = V.flights.length - 1; i >= 0; i--) {
    const f = V.flights[i];
    if (game.time < f.until) continue;
    V.flights.splice(i, 1);
    function deliver(w, id) {
      const C = vaultCountry(w, id);
      if (!C) return false;
      if (f.r) storeIn(C, { [f.r]: f.n });
      else {
        const b = vaultPosts(w, C)[0];
        if (!b) return false;
        b.units = (b.units || 0) + f.n;
      }
      return true;
    }
    toast(deliver(f.to, f.dest) ? 'Contract delivered.' : deliver(f.w, f.id) ? 'Destination lost. Shipment returned.' : 'Both posts lost. Shipment lost.');
  }
}

// One guard is one persistent combatant. Engage only the first wave at its post each tick.
function vaultDefend(C, wave, them, dt) {
  const guards = game.aliens && game.aliens.vs.guards;
  if (!guards || !guards.length) return 0;
  let strength = 0;
  for (const g of guards) {
    if (g.w !== WORLD || liveCountry(g.id) !== C || g.hp <= 0 || g.fought === game.time || wave.budget < .5) continue;
    g.fought = game.time;
    const k = CFG.military.kill * dt * Math.min(50, wave.budget);
    const hits = Math.min(wave.budget, k * g.atk * 1.15 / them.hp);
    wave.budget -= hits;
    wave.killed = (wave.killed || 0) + hits;
    g.hp -= k * them.atk;
    strength += 50;
  }
  return strength;
}
function vaultDraw(V, z) {
  if (z < 1.2 || !V.guards) return;
  const h = vsSize(z);
  V.guards.forEach((g, j) => {
    const C = g.w === WORLD && liveCountry(g.id);
    if (!C) return;
    const [x,y] = toScreen(C.lx + j + 1, C.ly);
    if (x < -h || y < -h || x > cw+h || y > ch+h) return;
    cutVelshari(ctx, x, y, h, game.time, 0, 1);
    ctx.save();
    ctx.strokeStyle = '#ffe48e'; ctx.lineWidth = Math.max(1, h*.045);
    ctx.beginPath(); ctx.moveTo(x+h*.22,y+h*.36); ctx.lineTo(x+h*.42,y-h*.42); ctx.stroke();
    ctx.fillStyle = '#75efff'; ctx.beginPath(); ctx.moveTo(x+h*.46,y-h*.62);
    ctx.lineTo(x+h*.32,y-h*.36); ctx.lineTo(x+h*.48,y-h*.33); ctx.fill();
    ctx.restore();
  });
}
