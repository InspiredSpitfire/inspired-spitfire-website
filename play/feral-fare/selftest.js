// In-page self-test. Loads only with ?debug=1&test=1 and drives the game through window.__ff.
// Every check logs "TEST <name> PASS|FAIL <detail>" so a headless run can grep the verdicts.
export function run(ff) {
  const results = [], lines = [];
  const check = (name, ok, detail = '') => { results.push(ok); const line = `TEST ${name} ${ok ? "PASS" : "FAIL"} ${detail}`; lines.push(line); console.log(line); };
  const vis = id => !document.getElementById(id).classList.contains('hidden');
  const nearest = () => ff.passengers.slice().sort((a, b) => Math.hypot(a.cx - ff.car.pos.x, a.cz - ff.car.pos.z) - Math.hypot(b.cx - ff.car.pos.x, b.cz - ff.car.pos.z))[0];
  // land in a pad: sit still inside the ring at the pad's height until the game reacts
  const land = (x, y, z, until, max = 90) => { for (let i = 0; i < max; i++) { ff.teleport(x, y, z); ff.step(1); if (until()) return true; } return false; };

  try {
    // ---- core loop
    ff.startGame(); ff.step(3);
    check('start', ff.state === 'play' && ff.passengers.length === 7 && vis('hud') && !vis('title'), `state=${ff.state} passengers=${ff.passengers.length}`);
    console.log(`TEST info ${ff.passengers.filter(p => p.roof).length} of 7 fares on rooftops (random, not a check)`);

    let p = nearest();
    const got = land(p.cx, p.py + 2, p.cz, () => ff.riding);
    check('pickup', got && ff.riding === p && vis('ride'), `riding=${ff.riding && ff.riding.name}`);
    const cash0 = ff.cash;
    let d = ff.riding.dest;
    const delivered = land(d.dx, 2, d.dz, () => !ff.riding);
    check('deliver', delivered && ff.cash > cash0 && ff.fares === 1 && !vis('ride'), `cash ${cash0}->${ff.cash} fares=${ff.fares}`);

    // ---- bail when the ride timer runs out
    p = nearest(); land(p.cx, p.py + 2, p.cz, () => ff.riding);
    ff.setRideTime(.01); ff.step(3);
    check('bail', !ff.riding && ff.combo === 0, `riding=${!!ff.riding} combo=${ff.combo}`);

    // ---- brain states
    ff.setBrain('feral'); ff.step(2);
    check('feral-traffic-x2', ff.traffic === 36, `active traffic=${ff.traffic}`);
    ff.setSpeed(200); ff.step(2);
    check('feral-speed-cap', ff.car.speed <= 74 * 1.25 + .01 && ff.car.speed > 74, `speed=${ff.car.speed.toFixed(1)}`);
    ff.setBrain('froggy'); ff.step(2);
    check('froggy-traffic', ff.traffic === 18, `active traffic=${ff.traffic}`);
    ff.setBrain('foggy'); ff.step(60);
    check('foggy-fog', ff.fogDensity > .006 && document.getElementById('mini').classList.contains('foggy') && document.getElementById('clock').classList.contains('blur'), `density=${ff.fogDensity.toFixed(4)}`);
    ff.setSpeed(200); ff.step(2);
    check('foggy-speed-cap', ff.car.speed <= 74 * .85 + .01, `speed=${ff.car.speed.toFixed(1)}`);
    ff.setBrain('fried'); ff.step(2);
    ff.car.boost = .5; ff.step(20);
    check('fried-no-regen', ff.car.boost <= .5 + 1e-6, `boost=${ff.car.boost.toFixed(3)}`);
    check('brain-badge', document.getElementById('brain').textContent === 'FRIED' && getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() === '#002dff', `badge=${document.getElementById('brain').textContent}`);
    ff.nextBrain(); ff.step(1);
    check('brain-cycle-wraps', ff.brain === 'feral', `brain=${ff.brain}`);

    // ---- hyperfocus
    ff.setFocus(1); ff.step(3);
    check('hyperfocus-on', ff.hyper > 0 && document.getElementById('mini').classList.contains('tunnel') && ff.bloomStrength > .9, `hyper=${ff.hyper.toFixed(1)}`);

    // ---- shiny distractions
    ff.setBrain('feral'); ff.step(2);
    check('orbs-active', ff.activeOrbs === 25, `active=${ff.activeOrbs}`);
    ff.setBrain('froggy'); ff.step(2);
    check('froggy-orbs-x3', ff.activeOrbs === 75, `active=${ff.activeOrbs}`);
    p = nearest(); land(p.cx, p.py + 2, p.cz, () => ff.riding);
    const rt0 = ff.rideTime, sh0 = ff.shiny, c0 = ff.cash;
    const o = ff.orbs.find(o => o.active && o.alive);
    ff.teleport(o.mesh.position.x, o.mesh.position.y, o.mesh.position.z); ff.step(1);
    check('orb-costs-ride-time', ff.shiny === sh0 + 1 && ff.cash === c0 + 2 && rt0 - ff.rideTime > 1.9 && rt0 - ff.rideTime < 2.2, `rideTime ${rt0.toFixed(2)}->${ff.rideTime.toFixed(2)} shiny=${ff.shiny}`);
    ff.spawnSquirrel(); ff.step(1);
    check('squirrel-spawns', !!ff.squirrel, '');
    const c1 = ff.cash; ff.teleport(ff.squirrel.pos.x, ff.squirrel.pos.y, ff.squirrel.pos.z); ff.step(1);
    check('squirrel-pays', ff.cash === c1 + 25 && !ff.squirrel, `cash ${c1}->${ff.cash}`);
    ff.bail(); ff.step(1);

    // ---- passenger quirks
    ff.setBrain('feral'); ff.step(2);
    const withQuirk = q => { const n = nearest(); n.quirk = q; land(n.cx, n.py + 2, n.cz, () => ff.riding); return n; };
    let q = withQuirk('pivot'); const dest0 = q.dest.name, allow0 = ff.rideAllowed;
    ff.step(Math.ceil(allow0 * .6 * 60));
    check('quirk-pivot', ff.riding === q && q.dest.name !== dest0 && Math.abs(ff.rideAllowed - (allow0 + 4)) < 1e-6, `${dest0} -> ${q.dest.name}`);
    ff.bail(); ff.step(1);
    q = withQuirk('lost'); ff.step(6);
    check('quirk-lost-hidden', q.hidden && !ff.destVisible && document.getElementById('rideDest').textContent.includes('thinking'), `dest="${document.getElementById('rideDest').textContent}"`);
    ff.step(5.5 * 60);
    check('quirk-lost-reveal', !q.hidden && ff.destVisible, '');
    ff.bail(); ff.step(1);
    q = withQuirk('snack'); ff.step(1);
    check('quirk-snack-ring', !!ff.snack, '');
    const tips0 = ff.rideTips; ff.teleport(ff.snack.pos.x, ff.snack.pos.y, ff.snack.pos.z); ff.step(1);
    check('quirk-snack-tip', ff.rideTips === tips0 + 8 && !ff.snack, `tips=${ff.rideTips}`);
    ff.bail(); ff.step(1);
    q = withQuirk('story'); const cashS = ff.cash, fareS = q.fare;
    ff.deliver(); ff.step(1);
    check('quirk-story-escape', ff.cash === cashS + fareS + 6, `cash ${cashS}->${ff.cash} fare=${fareS}`);
    ff.setBrain('froggy'); ff.step(1);
    q = withQuirk(null);
    check('froggy-forces-pivot', q.quirk === 'pivot', `quirk=${q.quirk}`);
    ff.bail(); ff.step(1); ff.setBrain('feral'); ff.step(1);

    // ---- time blindness
    ff.setClock(40); ff.hideClock(); ff.step(2);
    check('clock-hides', ff.clockHidden && document.getElementById('clock').classList.contains('vibes') && isNaN(+document.getElementById('clock').textContent), `clock="${document.getElementById('clock').textContent}"`);
    ff.setClock(9); ff.step(3);
    check('clock-fairness-floor', !ff.clockHidden && !document.getElementById('clock').classList.contains('vibes') && document.getElementById('clock').textContent === '9', `clock="${document.getElementById('clock').textContent}"`);
    ff.setClock(40); ff.step(1);

    // ---- game over + restart
    ff.setClock(.01); ff.step(3);
    check('game-over', ff.state === 'over' && vis('over') && !vis('hud'), `state=${ff.state}`);
    ff.startGame(); ff.step(3);
    check('restart', ff.state === 'play' && ff.cash === 0 && ff.fares === 0 && ff.brain === 'feral' && ff.hyper === 0 && !document.getElementById('mini').classList.contains('tunnel'), `cash=${ff.cash} brain=${ff.brain}`);
  } catch (e) {
    check('exception', false, String(e && e.stack || e));
  }
  const pass = results.filter(Boolean).length;
  console.log(`TEST SUMMARY ${pass}/${results.length} passed`);
  document.title = `TESTS ${pass}/${results.length}`;
  return lines;
}
