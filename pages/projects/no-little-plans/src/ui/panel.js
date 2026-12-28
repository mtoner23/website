// The eight pieces, the score card and the buttons.

const NAME = {
  person: 'Person',
  corn: 'Corn',
  river: 'River',
  dog: 'Hot dog',
  critter: 'Critter',
  fire: 'Fire',
  snow: 'Snow',
  train: 'Transit',
  airport: 'Airport',
};
const ic = (vb, s) => `<svg class="i" viewBox="${vb}" aria-hidden="true">${ink(s, vb.split(' ')[2] * 0.07)}</svg>`;
const ICON = {
  person: ic(
    '-23 -43 48 48',
    man('#d8122f', 0, p_('M-7-32.500Q-6-40 0-40T7-32.500Z', '#24405a') + rc(-9.5, -34, 19, 2.8, 1.3, '#24405a'), bag),
  ),
  fire: ic('0 0 48 48', flame()),
  snow: (() => {
    let d = '';
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3,
        q = (x, y) => F1([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
      d += `M0 0L${q(0, -21)}M${q(-7, -18)}L${q(0, -11)}L${q(7, -18)}`;
    }
    return ic('-30 -30 60 60', ln(d, '#2f8fd0', 7) + ln(d, '#e9f7ff', 3));
  })(),
  corn: ic('-37 -71 74 77', cornIcon()),
  river: (() => {
    const d = 'M-9-19C-20-4 2-4 4 4S20 12 13 20';
    return ic(
      '-34 -34 68 68',
      ln(d, '#6b4426', 19) + ln(d, '#2f8fd8', 13) + ln('M-10-15C-13-6 2-3 6 4', '#ffffffaa', 3),
    );
  })(),
  dog: ic('-138 -250 276 288', dogArt),
  critter: ic('-65 -56 118 74', rat()),
  train: ic(
    '0 0 48 48',
    ln('M4 42H44', '#8a5c45', 5) +
      rc(7, 8, 34, 30, 6, '#c9d6de') +
      rc(7, 8, 34, 7, 4, '#eef4f7') +
      rc(11, 17, 11, 11, 2, '#24405a') +
      rc(26, 17, 11, 11, 2, '#24405a') +
      rc(7, 31, 34, 4, 0, '#2f8fd0') +
      ci(13, 33, 2.5, '#ffe58a') +
      ci(35, 33, 2.5, '#ffe58a'),
  ),
  airport: ic(
    '0 0 48 48',
    p_('M16 46L21 4H27L32 46Z', '#4b5661') +
      ln('M24 9V13M24 20V25M24 33V39', '#fff', 2.5) +
      p_('M24 10L28 19 45 29V33L28 28 27 37 32 41V43L24 41 16 43V41L21 37 20 28 3 33V29L20 19Z', '#ee3049'),
  ),
};
const CRIT = [ICON.critter, ICON.critter, ic('-54 -76 112 94', bird()), ic('-92 -134 190 152', rex)];
const SHOW = ['critter', 'corn', 'fire', 'dog', 'person', 'river', 'snow', 'train'];
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
let hudK = '';
function hud(T) {
  let nE = 0;
  for (const e of events) if (e.t <= T) nE++;
  const hq = nE + '|' + (goal === null) + '|' + (T >= END() - 1e-6) + '|' + order + hk.length;
  if (hq === hudK && hk) return;
  hudK = hq;
  const L = {};
  let cap = 'Nothing here but swamp. Use each piece once. The order is everything.';
  for (const e of events)
    if (e.t <= T) {
      if (e.id) L[e.id] = e.lv;
      if (e.cap) cap = e.cap;
    }
  const over = order.length === 8 && T >= END() - 1e-6 && goal === null,
    kind = over ? endingOf(order, L) : '';
  if (kind === 'plain') cap = 'That’s all eight pieces. Some of them wanted a different order.';
  if (cap !== capk) $('cap').textContent = capk = cap;
  const k = JSON.stringify(L) + order + over + (goal === null);
  if (k === hk) return;
  hk = k;
  const f = document.activeElement?.dataset?.id;
  $('items').innerHTML = SHOW.map(id => {
    const n = order.indexOf(id) + 1,
      mx = over && L[id] === MAXL[id];
    return `<button data-id="${id}" class="${over ? 'done' : n ? 'used' : 'new'}${mx ? ' max' : ''}"${n ? ' aria-disabled="true"' : ''} aria-label="${NAME[id]}, ${n ? 'used, move ' + n : 'not used yet'}${over ? ', ' + (mx ? 'max level' : 'level ' + L[id]) : ''}"><span class="pic">${id === 'critter' ? CRIT[L[id] || 0] : ICON[id]}</span><span class="bar">${over ? `<b class="lv">${mx ? 'MAX' : 'Lv.' + L[id]}</b><i>${n}</i>` : ''}</span></button>`;
  }).join('');
  if (f) $('items').querySelector(`[data-id=${f}]`)?.focus();
  $('card').hidden = !over;
  if (over) {
    const s = sum(L);
    $('card').innerHTML =
      `<h2>${ENDINGS[kind]?.[0] || PLAIN.find(p => s <= p[0])[1]}</h2><p>${s} of ${sum(MAXL)} levels</p>${newDetours ? `<p>${newDetours} new detour${newDetours > 1 ? 's' : ''} found</p>` : ''}` +
      '<button id="go">New run</button>';
  }
  $('again').disabled = $('undo').disabled = !order.length;
}
function add(id) {
  settle();
  order.push(id);
  if (order.length > 1) {
    const k = order.slice(-2).join('>');
    if (DETOURS[k] && !rec.odd.includes(k)) {
      rec.odd.push(k);
      newDetours++;
      keep();
    }
  }
  LV = build(order);
  play(END());
}
function fresh() {
  order = [];
  newDetours = 0;
  LV = build(order);
  jump(0);
}
$('items').onclick = e => {
  const b = e.target.closest('button');
  if (b && !order.includes(b.dataset.id)) add(b.dataset.id);
};
$('zero').onclick = fresh;
$('card').onclick = e => {
  if (e.target.id === 'go') fresh();
};
$('undo').onclick = () => {
  order.pop();
  LV = build(order);
  jump(END());
};
$('again').onclick = () => {
  let n = order.length;
  while (n > 1 && T <= turnEnds[n - 1]) n--;
  jump(turnEnds[n - 1]);
  play(turnEnds[n]);
};
$('watch').onclick = () => {
  order = [...ORDER];
  LV = build(order);
  jump(0);
  play(END());
  scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
};
$('rules').innerHTML = SHOW.map(
  id =>
    `<div><h3>${ICON[id]}${NAME[id]}</h3>${RULES.filter(r => r.id === id)
      .map(r => `<p><b>${r.lv === MAXL[id] ? 'MAX' : 'Level ' + r.lv}:</b> ${r.why}</p>`)
      .join('')}</div>`,
).join('');
