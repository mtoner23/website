"""Play endless mode for STAGES stages with a squad that can't die, checking memory and frame cost: python3 test/soak.py [stages]"""
import asyncio, sys
from browser import game
STAGES = int(sys.argv[1]) if len(sys.argv) > 1 else 60
async def main():
  async with game() as pg:
    await pg.evaluate("""async () => {
      const { players } = await import('/test/players.mjs'), g = __game; g.endless(); g.manual = true; const s = g.sim; let n = s.n, floor = 10, stage = 0;
      Object.defineProperty(s, 'n', { get: () => n, set: v => { n = Math.max(Math.ceil(floor * .6), v); } });      // immortal
      const gl = g.view.gl, draw = gl.render.bind(gl); let real = false; gl.render = (a, c) => { if (real) draw(a, c); };   // everything runs every frame except the GPU's own work, which this test machine fakes slowly
      window.soak = until => {
        const cost = []; let tris = 0, calls = 0, k = 0, objs = 0;
        while (g.run.endless.stage < until && !s.over && k++ < 200000) {
          s.steer(players.skilled(s)); if (g.run.endless.stage !== stage) { stage = g.run.endless.stage; floor = Math.max(10, s.n); }
          if (s.boss?.here && s.boss.t > 25) s.boss.hp = Math.min(s.boss.hp, 1);
          real = k % 240 === 0; const t = performance.now(); g.tick(1 / 60); if (!real) cost.push(performance.now() - t); else { tris = Math.max(tris, gl.info.render.triangles); calls = Math.max(calls, gl.info.render.calls); }
        }
        cost.sort((a, b) => a - b); gc(); const m = gl.info.memory; g.view.scene.traverse(() => objs++);
        return { stage: g.run.endless.stage, mins: +(s.time / 60).toFixed(1), squad: s.n, heapMB: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1), geometries: m.geometries, textures: m.textures, objects: objs, dom: document.querySelectorAll('*').length, tris, calls, msTypical: +cost[cost.length >> 1].toFixed(2), msWorst1pct: +cost[Math.floor(cost.length * .99)].toFixed(2), over: s.over };
      };
    }""")
    first = None
    for u in [2, 4, 7, 10, 15, 20, 30, 40, 50, STAGES]:
      if u > STAGES: break
      r = await pg.evaluate('u => soak(u)', u); print(r, flush=True)
      if r['over']: break
asyncio.run(main())
