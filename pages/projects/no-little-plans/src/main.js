// Starts everything.

const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ order }));
new ResizeObserver(fit).observe($('game'));
addEventListener('resize', fit);
// three stacked sheets: the still ground, then water and traffic, then everything that stands up. Only the sheet that changes gets repainted
{
  const a = $('al2'),
    b = $('al3');
  $('w2').prepend($('sky'));
  a.append($('wav'), $('cars'));
  const f = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  f.setAttribute('clip-path', 'url(#rvw)');
  f.append($('flow'));
  a.append(f, $('shm'));
  let e = $('act');
  while (e) {
    const n = e.nextSibling;
    b.append(e);
    e = n;
  }
}
const start = d => {
  order = (d?.order || []).filter(i => MAXL[i]);
  LV = build(order);
  T = END();
  log();
  requestAnimationFrame(n => {
    prev = n;
    tick(n);
  });
};
hot?.ready ? hot.ready(start) : start(hot?.data);
