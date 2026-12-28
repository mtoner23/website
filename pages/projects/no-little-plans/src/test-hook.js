// What the checks use to drive the game.

window.__t = {
  dry: o => {
    const L = build(o, 1);
    return {
      turns: turnEnds,
      ev: events.filter(e => e.id).map(e => [e.t, e.id, e.lv]),
      lv: L,
      end: endingOf(o, L),
      caps: events.filter(e => e.cap).map(e => [e.t, e.cap]),
    };
  },
  run: o => {
    order = o;
    LV = build(o);
    return {
      turns: turnEnds,
      ev: events.filter(e => e.id).map(e => [e.t, e.id, e.lv]),
      lv: LV,
      end: o.length === 8 ? endingOf(o, LV) : '',
    };
  },
  // the same moment, after the player has let the train run round for a while first
  waited: (t, laps) => {
    fit();
    jump(t);
    idle = laps;
    return trainS(t) - trainAt(t);
  },
  haul: () => [haulT, haulEndT],
  seek: (t, n) => {
    n || fit();
    jump(t);
    clock = t;
    draw(t);
  },
  from: t => {
    T = t;
    hk = '';
    play(END());
  },
  cost: () => [document.querySelectorAll('#world *').length, Object.keys(bakeCache).length],
};
// the whole film as text, so a refactor can prove it changed nothing
window.__dump = () =>
  JSON.stringify([
    Object.entries(NODES)
      .map(([i, n]) => [i, n.b, n.k, n.H])
      .sort((a, b) => (a[0] < b[0] ? -1 : 1)),
    particles.map(p => ({ ...p, svg: p.svg() })),
    camKeys,
    jobs,
    hops,
    events,
    turnEnds,
  ]);
