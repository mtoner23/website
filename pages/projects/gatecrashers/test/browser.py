"""Shared by the browser tests: opens the game in headless Chromium, starting the local server if it isn't running."""
import subprocess, time, urllib.request
from contextlib import asynccontextmanager
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent
URL, FLAGS = 'http://127.0.0.1:8123', ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--js-flags=--expose-gc', '--enable-precise-memory-info']

def serve():
  up = lambda: urllib.request.build_opener(urllib.request.ProxyHandler({})).open(URL + '/game/index.html', timeout=1)
  try: up(); return None
  except OSError: pass
  s = subprocess.Popen(['python3', '-m', 'http.server', '8123', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1); up(); return s

@asynccontextmanager
async def game(width=390, height=800):
  server = serve(); problems = []
  try:
    async with async_playwright() as p:
      b = await p.chromium.launch(args=FLAGS); pg = await b.new_page(viewport={'width': width, 'height': height}); pg.problems = problems
      pg.on('pageerror', lambda e: problems.append(str(e))); pg.on('console', lambda m: problems.append(m.text[:300]) if m.type == 'error' and 'ERR_' not in m.text else None)
      three = ROOT / 'node_modules/three/build/three.module.min.js'
      if three.exists(): await pg.route('**/three.module.min.js', lambda r: r.fulfill(path=str(three), content_type='text/javascript', headers={'access-control-allow-origin': '*'}))
      await pg.goto(URL + '/game/index.html'); await pg.wait_for_function('window.__game'); await pg.wait_for_timeout(300)
      yield pg
      await b.close()
  finally:
    if server: server.terminate()
  for e in problems: print('PROBLEM', e)
