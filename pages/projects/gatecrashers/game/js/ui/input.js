// Drag and keyboard steering. Returns a function to call every frame for held keys.
export function listen(stage, game) {
  const keys = new Set();
  // Drag anywhere: the squad moves by as much as the finger does, so a thumb never covers it.
  let held = null;
  stage.addEventListener('pointerdown', e => { if (game.mode === 'play' && !e.target.closest('button')) { held = { id: e.pointerId, x: e.clientX }; stage.setPointerCapture(e.pointerId); } });
  stage.addEventListener('pointermove', e => {
    if (held?.id !== e.pointerId || game.mode !== 'play') return;
    game.sim.steer(game.sim.aim + (e.clientX - held.x) / stage.clientWidth * 11); held.x = e.clientX;      // step by step, so turning back responds at once
  });
  for (const t of ['pointerup', 'pointercancel']) stage.addEventListener(t, () => { held = null; });
  addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(k)) { if (game.mode === 'play') e.preventDefault(); keys.add(k); }
    if (k === ' ' && game.mode === 'play') { e.preventDefault(); game.blast(); }
    if (k === 'Escape' || k === 'p') game.mode === 'pause' ? game.resume() : game.pause();
  });
  addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
  addEventListener('blur', () => { keys.clear(); game.pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) game.pause(); });
  return dt => {
    if (keys.size && game.mode === 'play') game.sim.steer(game.sim.aim + ((keys.has('ArrowRight') || keys.has('d')) - (keys.has('ArrowLeft') || keys.has('a'))) * 10 * dt);
  };
}
