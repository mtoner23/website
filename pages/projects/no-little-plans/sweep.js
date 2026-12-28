// Follows every person and building through whole films and reports what looks wrong.
// check.py runs this inside the page, where it can see the game's own variables. It is not part of the game.
orders => {
  const found = {}, // problem: [how many orders, an example]
    STEP = 0.05,
    SIZE = {
      lb: 40,
      tw: 22,
      sb: 34,
      mu: 44,
      stn: 32,
      term: 60,
      sn: 24,
      sp: 20,
      dog: 40,
      home: 26,
      flat: 26,
      ovn: 62,
      pile: 50,
    },
    kind = id => id.replace(/_?\d+$/, ''),
    isLandmark = id => kind(id) === 'sb',
    far = (x, y, X, Y) => Math.hypot(x - X, (y - Y) * 2);
  for (const order of orders) {
    build([...order], true);
    const seen = new Set(),
      last = turnEnds[8],
      turn = t => {
        let k = 1;
        while (k < 8 && t > turnEnds[k]) k++;
        return k;
      },
      report = (what, t) => {
        const k = turn(t),
          key = what + ' in the ' + order[k - 1] + ' turn';
        if (seen.has(key)) return;
        seen.add(key);
        (found[key] ??= [0, order.join(',') + ' ' + k + ':' + (t - turnEnds[k - 1] - 0.2).toFixed(1)])[0]++;
      },
      spot = (id, t) => (isLandmark(id) ? LANDMARKS[+id.slice(2)] : [at(NODES[id], 'x', t), at(NODES[id], 'y', t)]),
      inRiver = (x, y, slack) => {
        const [X, Y, w = 22] = RIVER[nearI(x, y)];
        return Math.hypot(x - X, y - Y) < w + slack;
      },
      ice = t => Math.max(at(NODES.lice, 'o', t), at(NODES.ice, 'o', t)) > 0.3;

    // people: no jumps across the map, no standing in water without a rubber ring
    const people = FOLK.map((_, i) => i).filter(i => Object.keys(NODES['mn' + i].k).length);
    for (const i of people) {
      const n = NODES['mn' + i];
      let px,
        py,
        was = 0,
        wet = 0;
      for (let t = 0; t < last; t += STEP) {
        const x = at(n, 'x', t),
          y = at(n, 'y', t),
          shown = at(n, 's', t) > 0.15,
          airborne = (jumpTimes[i] || []).some(q => t > q[0] - 0.1 && t < q[1] + 0.1);
        if (x !== x || y !== y) {
          report('person ' + i + ' is lost', t);
          break;
        }
        if (shown && was && Math.hypot(x - px, y - py) > (airborne ? 75 : 45)) report('person ' + i + ' teleports', t);
        const onPeninsula = at(NODES.penT, 's', t) > 0.9 && x > 880 && y > 370,
          onBridge = t >= bridgeT && Math.abs(x - BRIDGE[0]) < 44,
          river = t > riverT + 2.5 && !onBridge && !ice(t) && inRiver(x, y, -5),
          dry = !shown || airborne || at(NODES['rg' + i], 's', t) > 0.5 || (!river && (onLand(x, y) || onPeninsula));
        wet = dry ? 0 : wet + STEP;
        if (wet > 0.25) report('person ' + i + ' stands in water', t);
        [px, py, was] = [x, y, shown];
      }
    }
    // jobs: done by somebody visible, standing still
    for (const [i, a, b, how] of jobs) {
      if (i === 'chef') continue;
      const n = NODES['mn' + i],
        m = (a + b) / 2;
      if (at(n, 's', m) < 0.1) report('person ' + i + ' does "' + how + '" while hidden', m);
      if (
        how === 'hammer' &&
        Math.hypot(at(n, 'x', m + 0.05) - at(n, 'x', m - 0.05), at(n, 'y', m + 0.05) - at(n, 'y', m - 0.05)) > 4
      )
        report('person ' + i + ' hammers while walking', m);
    }
    // buildings: somebody builds them, and they do not end up in each other, in the river or on top of a person
    const buildings = Object.keys(NODES).filter(id => (NODES[id].H || id === 'ovn' || id === 'pile') && SIZE[kind(id)]);
    for (const id of buildings) {
      const [k] = NODES[id].k.u || [];
      if (!k || !lived || k.d < 0.1 || /^(sp|sb)$/.test(kind(id))) continue; // the city at the very end builds itself
      const m = k.t + k.d / 2,
        [x, y] = spot(id, m);
      if (
        !jobs.some(
          j =>
            j[3] === 'hammer' &&
            j[0] !== 'chef' &&
            j[1] < m &&
            j[2] > m &&
            Math.hypot(...spot('mn' + j[0], m).map((q, n) => q - (n ? y : x))) < 110,
        )
      )
        report(id + ' goes up with nobody building it', m);
    }
    for (let k = 1; k <= 8; k++) {
      const t = turnEnds[k] - 0.02,
        up = buildings.filter(
          id => at(NODES[id], 'u', t) > 0.5 && at(NODES[id], 's', t) > 0.1 && at(NODES[id], 'sy', t) > 0.3,
        );
      up.forEach((a, n) => {
        const [x, y] = spot(a, t),
          r = SIZE[kind(a)];
        for (const b of up.slice(n + 1))
          if (far(x, y, ...spot(b, t)) < (r + SIZE[kind(b)]) * 0.8) report(a + ' and ' + b + ' overlap', t);
        for (const i of people)
          if (at(NODES['mn' + i], 's', t) > 0.2 && far(x, y, ...spot('mn' + i, t)) < r * 0.75)
            report('person ' + i + ' is inside ' + a, t);
        if (t > riverT + 3 && !(kind(a) === 'lb' && ice(t)) && inRiver(x, y, 4)) report(a + ' is in the river', t);
      });
    }
  }
  return found;
};
