// The ice wall, for the endless winter.

// ----- people
// ----- the frozen army (endless winter)
const WALL_N = 12;
const WALL_POINTS = Array.from({ length: WALL_N + 1 }, (_, i) => gridPoint(-1.42, 1.3 - (i * 2.6) / WALL_N));
const WALL_GAP = gridPoint(-1.42, -0.02);
const wallSeg = i => {
  const A = WALL_POINTS[i],
    B = WALL_POINTS[i + 1],
    m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2],
    x0 = A[0] - m[0] - 1,
    y0 = A[1] - m[1],
    x1 = B[0] - m[0] + 1,
    y1 = B[1] - m[1],
    h = 128 + ((i * 37) % 19),
    d = [16, 8];
  return [
    m,
    p_(
      `M${x0 + d[0]} ${y0 + d[1]}L${x1 + d[0]} ${y1 + d[1]}V${y1 + d[1] - h}L${x0 + d[0]} ${y0 + d[1] - h}Z`,
      i % 2 ? '#a9d8ee' : '#b9e2f4',
    ) +
      p_(`M${x0 + d[0]} ${y0 + d[1] - h}L${x1 + d[0]} ${y1 + d[1] - h}L${x1} ${y1 - h}L${x0} ${y0 - h}Z`, '#ffffff') +
      p_(`M${x1 + d[0]} ${y1 + d[1]}V${y1 + d[1] - h}L${x1} ${y1 - h}V${y1}Z`, '#86bfdc') +
      ln(`M${x0 + 22} ${y0 - h + 30}l12 26-8 22 10 24M${x0 + 44} ${y0 - h + 22}l-6 20 9 18`, '#ffffffaa', 2.5) +
      p_(`M${x0 + 16} ${y0 - h + 8}l6 20 6-23 6 15 6-21 7 26 6-32Z`, '#ffffff') +
      (i % 3 === 1 ? `<g transform="translate(6 ${-h + 2})">${chair}</g>` : ''),
  ];
};
