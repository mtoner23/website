// Works out the whole film for an order. Turns already played always come out exactly the same.

function build(order, dry) {
  for (const id in NODES)
    if (!STATIC.has(id)) delete NODES[id];
    else {
      NODES[id].k = {};
      NODES[id].key = '';
    }
  resetFilm();
  K('dog', 0, 0.01, { y: -90, r: 200 });
  let L = {},
    wet = NO,
    placed = 0;
  const when = {};
  order.forEach((it, i) => {
    const t = turnEnds[i] + 0.2,
      was = L;
    L = simulate(order.slice(0, i + 1));
    when[it] = t;
    if (L.person) lived = true;
    let end = TURNS[it](t, L, was, order.slice(0, i + 1));
    if (L.person >= 2 && was.person === 1 && !burnt) end = buildHome(end - 0.4);
    if (was.corn >= 2 && L.corn < 4 && it !== 'snow' && cornStage < 5) end = growCorn(end - 0.5);
    if (airportTurn === i - 1 && airportTurn !== false && L.dog < 3) end = midnight(end);
    else if (airportShutTurn === i - 1) end = parkIt(end);
    if (it === 'fire' && L.train === 4) airportTurn = i;
    if (i === 7 && airportTurn !== false && airportTurn !== 'shut' && L.train === 4) end = ferry(end, L);
    // the swamp only dries once the river has drained it
    if (it === 'river') wet = t;
    if (wet < NO) {
      placed++;
      PUDDLES.forEach((q, k) => {
        const w = q[3] === 'airport' ? 'train' : q[3];
        if (w && (w === it || (it === 'river' && when[w])))
          dryUp(k, t + (w === it ? q[4] + (w === q[3] ? 0 : 2) : 1.2) + (it === 'river' ? 0 : 0.2));
      });
      const o = Math.min(1, (it === 'river' ? i : placed + 1) * 0.17 + 0.2);
      K('gr', t + 1.2, 1.6, { o: Math.max(o, at(NODES.gr, 'o', t)) }, 'lin');
      K('fog', t + 1, 2, { o: Math.max(0, 0.75 - o) }, 'lin');
    }
    {
      const b = { dog: 0, train: 1 }[it];
      if (b !== undefined) K('sb_' + b, t + 3, 0.7, { s: 1 }, 'el');
    }
    if (order[0] === 'critter' && i && i < 6) {
      const a = EXTRA_ANIMALS[i - 1];
      poof(t + 1.4, a[1], a[2]);
      K('an' + (i - 1), t + 1.4, 0.5, { s: 0.72 }, 'el');
    }
    if (i) end = outskirts(i, order, t, end);
    if (i === 7 && L.corn === 3) end = tease(end, L);
    if (i === 7) end = finale(endingOf(order, L), end + 0.1);
    if (camAt(end + 9)[2] !== 1) wide(end - 0.8);
    turnEnds.push(end + 0.2);
  });
  events.sort((a, b) => a.t - b.t);
  if (dry) return L;
  $('FXB').innerHTML = groundFx;
  $('FXF').innerHTML = frontFx;
  for (const id in NODES) if (!STATIC.has(id)) bind(id);
  liveNodes = Object.values(NODES).filter(n => !n.v && n !== NODES.all);
  for (const n of liveNodes) {
    n.last = -1;
    n.first = 1e12;
    n.st = 0;
    for (const q in n.k)
      for (const k of n.k[q]) {
        n.last = Math.max(n.last, k.t + k.d);
        n.first = Math.min(n.first, k.t);
      }
  }
  return L;
}
