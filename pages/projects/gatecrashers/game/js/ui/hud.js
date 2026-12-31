// Everything drawn in HTML over the 3D view: meters, floating numbers, menu and end cards.
import { label, say, short } from '../rules/gates.js';
import { GUNS, MAX_GUN, gunLevel } from '../rules/guns.js';
const $ = id => document.getElementById(id);
const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
export const num = short;
export const screen = name => { document.body.dataset.screen = name; };

// The gun's name and how close it is to the next one.
function gunBar({ gun }) {
  const lv = gunLevel(gun), max = lv === MAX_GUN; set($('gun-name'), `${lv}. ${GUNS[lv - 1].name}`);
  $('gun').firstElementChild.style.width = (max ? 100 : (gun - lv) * 100) + '%';
}
let shown = 0;
export function meters(sim, run, view, dt) {
  const B = sim.boss?.here ? sim.boss : null;
  $('track').classList.toggle('boss', !!B);
  $('track').firstElementChild.style.width = 100 * (B ? B.hp / B.max : Math.max(0, Math.min(1, (sim.dist - (sim.level.from || 0)) / (sim.level.length - 22 - (sim.level.from || 0))))) + '%';
  set($('boss-name'), B ? B.name : ''); set($('level-no'), String(run.badge())); gunBar(sim);
  $('score').hidden = !run.score; if (run.score) { const v = run.score(sim); set($('score'), num(v)); $('score').classList.toggle('best', run.best > 0 && v > run.best); }
  // The count rolls to its new value and swells while it does.
  const gap = sim.n - shown; shown = Math.abs(gap) < 1 || sim.time < .1 ? sim.n : shown + gap * (1 - Math.exp(-dt * 12));
  const c = $('count'), swell = 1 + Math.min(.4, Math.abs(gap) / Math.max(20, sim.n) * .8); set(c, num(shown));
  const [x, y] = view.project(sim.x + sim.bend(0), 1.9, -sim.r + Math.min(1, sim.n / 50) * (sim.r + .5));          // sits on a big squad, ahead of a small one, so gates stay readable
  c.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${swell.toFixed(3)})`; c.style.visibility = sim.n ? 'visible' : 'hidden';
  const b = $('boom'); b.classList.toggle('ready', sim.boom >= 1); b.firstElementChild.style.height = sim.boom * 100 + '%'; forkCards(sim); c.classList.toggle('down', gap < -1); c.dataset.rank = sim.rank;
}
export function pop(text, x, y, cls) {
  const box = $('pops'); if (box.childElementCount > 14) box.firstChild.remove();
  const s = document.createElement('span'); s.textContent = text; s.className = cls; s.style.left = x + 'px'; s.style.top = y + 'px';
  s.onanimationend = () => s.remove(); box.append(s);
}
export const clear = () => { $('pops').replaceChildren(); $('intro').hidden = $('verdict').hidden = $('shout').hidden = true; hideFork(); };
// The level's name (and any maths it needs), shown while the road ahead is still empty.
let introOff;
export function intro({ over, name, tip }) {
  const e = $('intro'); e.replaceChildren(...[['small', over], ['b', name], ['span', tip || '']].map(([t, x]) => { const n = document.createElement(t); n.textContent = x; return n; }));
  e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(introOff); introOff = setTimeout(() => { e.hidden = true; }, tip ? 3000 : 2200);
}
// A word on the gate you just took.
export function verdict(text, cls) { const e = $('verdict'); e.textContent = text; e.className = cls; e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(e.off); e.off = setTimeout(() => { e.hidden = true; }, 1100); }
let shoutOff;
export function shout(text, note = '') { const e = $('shout'); e.className = note ? 'low' : ''; const s = document.createElement('small'); s.textContent = note; e.replaceChildren(text, s); e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(shoutOff); shoutOff = setTimeout(() => { e.hidden = true; }, 1500); }
// The roads ahead, shown from the moment a fork comes into view. The one you're lined up with is lit.
// Just a name: what each kind of road is like is for the player to learn.
let shownFork = null;
export function forkCards(sim) {
  const f = sim.fork, box = $('fork'); if (!f || f.pick != null) return hideFork();
  if (f !== shownFork) {
    shownFork = f; box.hidden = false;
    box.replaceChildren(...f.roads.map(r => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = r.name; d.append(b); return d; }));
  }
  [...box.children].forEach((d, i) => d.classList.toggle('on', i === f.lean));
}
export function hideFork() { shownFork = null; $('fork').hidden = true; }
// The end screen's record of every choice and what the alternatives came to.
function routeRows(route) {
  const row = chips => { const li = document.createElement('li'); li.append(...chips.map(([t, on]) => { const s = document.createElement('span'); s.textContent = t; s.className = on ? 'on' : ''; return s; })); return li; };
  return route.map(r => r.road ? row([[`${r.road}: ${num(r.from)} to ${num(r.to)}`, true], ...r.others.map(o => [o, false])])
    : row(r.gates.map(o => [`${label(o.g)} = ${say(o.g.stat, o.to)}`, o.mine])));
}
export function flash() { $('flash').animate([{ opacity: .85 }, { opacity: 0 }], 350); }

const star = on => `<svg viewBox="0 0 24 24" class="star${on ? ' on' : ''}"><path d="M12 2.5l2.9 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z"/></svg>`;
// The front page: endless mode or the levels.
export function menu({ save, squad, onSquad, onEndless, onLevels }) {
  $('squad-name').textContent = squad; $('squad').onclick = onSquad;
  $('endless-best').textContent = save.runs[0] ? `Your best: ${num(save.runs[0].score)}` : 'See how far you get';
  $('levels-at').textContent = save.open ? `You're on level ${save.open + 1}` : 'Start at level 1';
  $('endless').onclick = onEndless; $('to-levels').onclick = onLevels; screen('menu');
}
// Every level you've opened, plus the next one, still locked. levelAt(i) gives any level.
export function levels({ levelAt, save, onLevel, onBack }) {
  $('back').onclick = onBack; $('picker-title').textContent = 'Levels';
  $('levels').replaceChildren(...Array.from({ length: save.open + 2 }, (_, i) => {
    const b = document.createElement('button'), open = i <= save.open, no = document.createElement('i'), sm = document.createElement('small');
    b.id = 'level-' + (i + 1); b.disabled = !open; no.textContent = i + 1;
    if (open) { sm.innerHTML = [1, 2, 3].map(k => star(k <= (save.stars[i] || 0))).join(''); sm.setAttribute('aria-label', `${save.stars[i] || 0} of 3 stars`); } else sm.textContent = `Beat level ${i}`;
    b.append(no, levelAt(i).name, sm); b.onclick = () => onLevel(i); return b;
  }));
  screen('levels'); $('level-' + (save.open + 1)).scrollIntoView({ block: 'center' });
}
// A big button with a name and one line under it.
function pick(name, note, onClick) { const b = document.createElement('button'), t = document.createElement('b'), n = document.createElement('span'); b.className = 'pick'; t.textContent = name; n.textContent = note; b.append(t, n); b.onclick = onClick; return b; }
export function offer(list, onPick) { $('offers').replaceChildren(...list.map(p => pick(p.name + (p.held ? ` ×${p.held + 1}` : ''), p.note, () => onPick(p.id)))); screen('choose'); }
export function squads({ list, now, onPick, onBack }) {
  $('back').onclick = onBack; $('picker-title').textContent = 'Your squad';
  $('levels').replaceChildren(...list.map(q => { const b = pick(q.name, q.open ? q.note : `${q.goal} (${Math.min(q.have[0], q.have[1])} of ${q.have[1]})`, () => onPick(q.id)); b.disabled = !q.open; b.classList.toggle('on', q.id === now); return b; }));
  screen('levels');
}
// goals: [text, reached] for each star.
export function card({ title, text, goals = [], stats = [], route = [], runs = [], perks = [], big = '', main, onMain }) {
  $('card-big').textContent = big;
  $('card-runs').replaceChildren(...runs.map(r => { const li = document.createElement('li'), b = document.createElement('b'), t = document.createElement('span'); b.textContent = num(r.score); t.textContent = `Stage ${r.stage}, ${new Date(r.when).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`; li.className = r.mine ? 'on' : ''; li.append(b, t); return li; }));
  $('card-perks').replaceChildren(...perks.map(t => { const e = document.createElement('li'); e.textContent = t; return e; }));
  $('card-title').textContent = title; $('card-text').textContent = text;
  $('card-stars').innerHTML = goals.map(g => star(g[1])).join('');
  $('card-goals').replaceChildren(...goals.map(([t, ok]) => { const e = document.createElement('li'); e.textContent = t; e.className = ok ? 'on' : ''; return e; }));
  $('card-stats').replaceChildren(...stats.map(([k, v]) => { const d = document.createElement('div'), t = document.createElement('dt'), n = document.createElement('dd'); t.textContent = k; n.textContent = v; d.append(t, n); return d; }));
  $('route').hidden = !route.length; $('route').open = false; $('route-list').replaceChildren(...routeRows(route));
  $('card-main').textContent = main; $('card-main').onclick = onMain; screen('card'); $('card-main').focus({ preventScroll: true });
}
