"""Play a level as a bot in a real browser and save frames: python3 test/watch.py LEVEL "stop condition" [frames] [gap in sim seconds] [out]"""
import asyncio, sys
from browser import game
from PIL import Image
level, until = int(sys.argv[1]) - 1, sys.argv[2]
frames = int(sys.argv[3]) if len(sys.argv) > 3 else 6; gap = float(sys.argv[4]) if len(sys.argv) > 4 else .2; out = sys.argv[5] if len(sys.argv) > 5 else '/tmp/w.png'
async def main():
  async with game() as pg:
    await pg.evaluate("""async ([l, until]) => {
      const { players } = await import('/test/players.mjs'), g = __game, f = new Function('s', 'return ' + until);
      l < 0 ? g.endless() : g.start(l); g.manual = true; const s = g.sim; let k = 0;
      while (!s.over && !f(s) && k++ < 9000) { s.steer(players.smart(s)); g.tick(1 / 60, k % 40 === 0); }
      window.__go = t => { for (let i = 0; i < Math.round(t * 60); i++) { s.steer(players.smart(s)); g.tick(1 / 60, true); } };
    }""", [level, until])
    shots = []
    for i in range(frames):
      await pg.evaluate('t => __go(t)', gap); await pg.screenshot(path='/tmp/_f.png'); shots.append(Image.open('/tmp/_f.png').convert('RGB').copy())
    cols = min(5, frames); sheet = Image.new('RGB', (390 * cols, 800 * -(-frames // cols)))
    for i, im in enumerate(shots): sheet.paste(im, (390 * (i % cols), 800 * (i // cols)))
    sheet.save(out); print(await pg.evaluate('[__game.sim.n, Math.round(__game.sim.dist), __game.sim.over]'))
asyncio.run(main())
