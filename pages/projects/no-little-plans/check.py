"""One place for every check.
  python3 check.py                     build, lint, rules, and does the animation agree with the rules
  python3 check.py same OLD.html       are the pictures identical to an older build
  python3 check.py look OUT.png P 8:39 8:42   pictures. P is the winning order, 8:39 is 39 s into turn 8, e1 is 1 s before the end
  python3 check.py sweep [N]           follow every person and building through N random orders, looking for mistakes
  python3 check.py speed [FILE.html]   frames that really reach the screen while the camera moves and in the ending
"""
import io, json, random, re, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
PAGE = HERE / 'dist/index.html'
WIN = 'person,corn,river,train,dog,critter,fire,snow'
ORDERS = [WIN, 'person,river,train,dog,critter,fire,corn,snow', 'critter,person,river,train,dog,fire,corn,snow',
          'river,dog,person,critter,corn,snow,fire,train', 'person,dog,critter,fire,river,corn,snow,train',
          'corn,snow,person,fire,train,dog,critter,river', 'dog,person,snow,river,corn,train,fire,critter']

def build():
    subprocess.run(['node', 'build.mjs'], cwd=HERE, check=True, stdout=subprocess.DEVNULL)

class Game:
    """The page with its clock stopped, so any moment can be looked at."""
    def __init__(self, p, page=PAGE, w=1440, h=900, live=False, scale=1):
        self.b = p.chromium.launch()
        self.g = self.b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
        self.errors = []
        self.g.on('pageerror', lambda e: self.errors.append(str(e)))
        if not live: self.g.add_init_script('window.requestAnimationFrame=()=>0')
        self.g.goto(Path(page).resolve().as_uri())
        self.g.set_default_timeout(0)
    def run(self, order): self.turns = self.g.evaluate('o=>__t.run(o).turns', order.split(',')); return self.turns
    def time(self, s):
        if s[0] == 'e': return self.turns[-1] - float(s[1:])
        n, q = s.split(':'); return self.turns[int(n) - 1] + .2 + float(q)
    def shot(self, t, h=740):
        from PIL import Image
        self.g.evaluate('t=>__t.seek(t)', t)
        return Image.open(io.BytesIO(self.g.screenshot(clip=dict(x=0, y=0, width=1440, height=h)))).convert('RGB')

def check():
    build(); bad = 0
    js = re.search(r'<script>(.*)</script>', PAGE.read_text(), re.S)[1]
    (HERE / 'dist/page.js').write_text(js)
    r = subprocess.run(['npx', 'eslint', 'dist/page.js'], cwd=HERE, capture_output=True, text=True)
    print('lint   ', 'ok' if r.returncode == 0 else r.stdout); bad += r.returncode != 0
    r = subprocess.run(['node', '-e', (HERE / 'src/rules.js').read_text() + '''
      const perm=a=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
      console.log(perm(ORDER).filter(o=>{const L=simulate(o);return ORDER.every(k=>L[k]===MAXL[k])}).map(String).join(' | '))'''], capture_output=True, text=True)
    wins = r.stdout.strip(); ok = wins == WIN; print('rules  ', 'ok, one winning order' if ok else 'WINNERS: ' + wins + r.stderr); bad += not ok
    with sync_playwright() as p:
        G = Game(p)
        out = G.g.evaluate('''orders=>{const O=orders[0].split(','),bad=[];let s=7;const R=n=>(s=s*48271%2147483647)%n;
          const all=orders.map(o=>o.split(','));for(let k=0;k<60;k++){const a=[...O];for(let i=7;i;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}all.push(a)}
          all.forEach((o,n)=>{const r=__t.dry([...o]),L={};for(const [t,id,lv] of r.ev){if(lv!==(L[id]||0)+1)bad.push(o+': '+id+' jumps to '+lv);L[id]=lv}
            for(const k of O)if(L[k]!==r.lv[k])bad.push(o+': '+k+' shows '+L[k]+', rules say '+r.lv[k]);
            for(let i=1;i<9;i++)if(!(r.turns[i]>r.turns[i-1]))bad.push(o+': turn '+i+' has no length');
            if(n<12){const q=__t.run([...o]);for(const t of [1,3,4,5,6,7,8])for(const f of [.4,1])__t.seek(q.turns[t-1]+(q.turns[t]-q.turns[t-1])*f)}});return [all.length,bad]}''', ORDERS)
        T = G.run(WIN)
        off = G.g.evaluate('()=>{const [a,b]=__t.haul();return [.1,.3,.5,.7,.9].map(f=>__t.waited(a+(b-a)*f,3)).filter(d=>Math.abs(d)>1)}')
        print('waiting', 'ok, the haul train still stops at the heap' if not off else f'TRAIN IS OFF BY {off}'); bad += len(off)
        print('turns  ', ' '.join(f'{b-a:.0f}s' for a, b in zip(T, T[1:])))
        print('films  ', f'ok, {out[0]} orders' if not out[1] else out[1][:5]); print('errors ', G.errors or 'none'); bad += len(out[1]) + len(G.errors)
    bad += sweep(60)
    print('ALL GOOD' if not bad else f'{bad} PROBLEMS'); return bad

def sweep(n=300):
    """Uses its own copy of the page with a way in, because the real one keeps its variables to itself."""
    build(); page = HERE / 'dist/sweep.html'; hook = 'window.__t = {'; src = PAGE.read_text(); assert src.count(hook) == 1
    page.write_text(src.replace(hook, 'window.__in = c => eval(c);' + hook))
    r = random.Random(5); orders = [WIN.split(',')] + [o.split(',') for o in ORDERS[1:]] + [r.sample(WIN.split(','), 8) for _ in range(int(n))]
    with sync_playwright() as p:
        G = Game(p, page); found = G.g.evaluate('([s, o]) => __in(s)(o)', [(HERE / 'sweep.js').read_text(), orders])
    print('sweep  ', f'ok, {len(orders)} orders' if not found else f'{len(found)} kinds of mistake in {len(orders)} orders')
    for k, (c, e) in sorted(found.items(), key=lambda q: -q[1][0]): print(f'  {c:4} {k:60} e.g. {e}')
    return len(found)

def same(old):
    from PIL import ImageChops
    build(); n = 0; worst = []
    with sync_playwright() as p:
        A, B = Game(p, old), Game(p)
        for o in ORDERS:
            t = A.run(o); assert B.run(o) == t, 'timings differ: ' + o
            for k in range(1, 9):
                for f in (.3, .7, 1):
                    T = t[k-1] + (t[k] - t[k-1]) * f; d = ImageChops.difference(A.shot(T), B.shot(T)); n += 1
                    m = max(x[1] for x in d.getextrema())
                    if m > 8: worst.append((m, o, k, f, d.getbbox()))
    print(f'{n} pictures,', 'all identical' if not worst else f'{len(worst)} differ: {sorted(worst, reverse=True)[:4]}')

def look(out, order, *times):
    from PIL import Image
    build()
    with sync_playwright() as p:
        G = Game(p); G.run(WIN if order == 'P' else order); ims = [G.shot(G.time(t)).resize((640, 329)) for t in times]
    c = min(3, len(ims)); S = Image.new('RGB', (640 * c, 329 * -(-len(ims) // c)))
    for i, q in enumerate(ims): S.paste(q, (i % c * 640, i // c * 329))
    S.save(out); print(out, G.errors or '')

def speed(page=PAGE):
    if page == PAGE: build()
    with sync_playwright() as p:
        G = Game(p, page, live=True, scale=2); g = G.g; t = G.run(WIN)
        for n, T, d in (('first zoom', .2, 2.6), ('house zoom', t[1] + 4.6, 2.2), ('river zoom', t[2] + .1, 3), ('north line zoom', t[5] + 24, 3), ('pop', t[7] + 38.8, 3), ('fireworks', t[8] - 8, 2), ('finished', t[8] - .05, 2)):
            g.evaluate('t=>__t.from(t)', T)
            G.b.start_tracing(page=g, categories=['viz', 'benchmark', 'cc'])
            g.wait_for_timeout(d * 1000)
            ts = sorted(e['ts'] for e in json.loads(G.b.stop_tracing())['traceEvents'] if e['name'] == 'Display::DrawAndSwap' and e.get('ph') in 'BX')
            gap = sorted((b - a) / 1000 for a, b in zip(ts, ts[1:])) or [0]
            print(f'  {n:16} {len(ts)/d:4.0f} fps   usual gap {gap[len(gap)//2]:4.0f} ms   worst {gap[-1]:4.0f} ms')

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: sys.exit(1 if check() else 0)
    {'same': same, 'look': look, 'sweep': sweep, 'speed': speed}[a[0]](*a[1:])
