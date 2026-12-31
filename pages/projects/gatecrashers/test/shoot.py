"""Photograph test scenes, a few frames each: python3 test/shoot.py boss-crab fork-turn [--frames 5] [--gap 0.5]
Words match the start of scene names (see scenes.mjs). With none, one frame of every scene. Fails if anything goes wrong in the page."""
import argparse, asyncio, sys
from PIL import Image, ImageDraw
from browser import game, ROOT
a = argparse.ArgumentParser(); a.add_argument('names', nargs='*'); a.add_argument('--frames', type=int); a.add_argument('--gap', type=float, default=.5); a.add_argument('--out', default=str(ROOT / 'shots' / 'scenes.png')); a = a.parse_args()
frames = a.frames or (5 if a.names else 1); W, H = 234, 480
async def main():
  shots = []
  async with game() as pg:
    names = await pg.evaluate("async words => { window.lab = await import('/test/scenes.mjs'); return Object.keys(lab.SCENES).filter(n => !words.length || words.some(w => n.startsWith(w))); }", a.names)
    for n in names:
      await pg.evaluate("n => { window.go = lab.play(__game, n, { still: true }); go(lab.SCENES[n].at); }", n)
      for i in range(frames):
        if i: await pg.evaluate('t => go(t)', a.gap)
        await pg.evaluate("document.getElementById('pops').replaceChildren()"); await pg.screenshot(path='/tmp/_scene.png')
        im = Image.open('/tmp/_scene.png').convert('RGB').resize((W, H)); d = ImageDraw.Draw(im); d.rectangle((0, H - 16, W, H), fill='black'); d.text((4, H - 14), n, fill='white'); shots.append(im)
    bad = pg.problems
  cols = frames * max(1, 10 // frames) if len(shots) > 10 else len(shots); sheet = Image.new('RGB', (W * cols, H * -(-len(shots) // cols)))
  for i, im in enumerate(shots): sheet.paste(im, (W * (i % cols), H * (i // cols)))
  (ROOT / 'shots').mkdir(exist_ok=True); sheet.save(a.out); print(f'{len(names)} scenes, {len(shots)} pictures: {a.out}'); sys.exit(1 if bad else 0)
asyncio.run(main())
