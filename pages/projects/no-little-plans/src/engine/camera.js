// Where the camera looks.

const HOME_VIEW = [-240, -70, 1460, 850];
const cam = (t, x, y, z = 1) => camKeys.push([wt(t), x, y, z]);
const wide = (t, z = 1) => cam(t, 490, 355, z);
const camAt = T => {
  let c = [490, 355, 1];
  for (const [t, x, y, z] of camKeys) {
    if (T < t) break;
    const p = clamp((T - t) / 1),
      e = p * p * (3 - 2 * p);
    c = [mix(c[0], x, e), mix(c[1], y, e), mix(c[2], z, e)];
  }
  return c;
};
