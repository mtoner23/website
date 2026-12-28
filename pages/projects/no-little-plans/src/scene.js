// Puts every drawing on the stage.

// everything lying flat
const groundLayer = () =>
  lake +
  slab +
  '<g clip-path="url(#top)">' +
  snowG +
  '</g>' +
  bluff +
  swamp +
  riv +
  g('hsh', el(DOG.x, DOG.y, 58, 22, '#22382f'), { o: 0 }) +
  g('hole', splat, { x: RAT_HOLE[0], y: RAT_HOLE[1], s: 0 }) +
  g('apr', p_(apron, '#7d8a94', 'stroke="#5c6771" stroke-width="3"') + apronMarks, { o: 0 }) +
  '<path id="rway" fill="#4b5661"/><path id="rline" fill="#fff"/><g id="rroll"></g>' +
  RUNWAY_XS.map(([x, y], i) =>
    g(
      'x' + i,
      ln('M-19-7L19 7M-19 7L19-7', '#6b4027', 11) +
        ln('M-19-7L19 7M-19 7L19-7', '#8a5a38', 7) +
        ln('M-17-7L17 5M-17 6L17-7', '#a8764c', 2),
      { x, y, s: 0 },
    ),
  ).join('') +
  '<g clip-path="url(#top)">' +
  g('dam', el(0, 0, 78, 30, '#2f8fd0') + el(-14, -5, 40, 10, '#5fb4e6'), { x: 300, y: 500, s: 0 }) +
  '</g>' +
  g(
    'flood',
    p_(LAND, '#3a9fd6') +
      [
        [150, 420],
        [260, 370],
        [330, 520],
        [480, 600],
        [620, 470],
        [700, 430],
        [640, 560],
        [820, 430],
        [560, 250],
        [420, 260],
        [230, 470],
        [760, 370],
      ]
        .map(([x, y]) => ln(`M${x} ${y}q9-5 18 0t18 0`, '#d6f3ff', 3))
        .join(''),
    { o: 0 },
  ) +
  woods +
  g('dig', digSite(), { x: RINK[0], y: RINK[1], s: 0 }) +
  g('rink', `<g transform="scale(1.45)">${rink}</g>`, { x: RINK[0], y: RINK[1], s: 0 }) +
  '<g id="FXB"></g><g id="tboats"></g><g id="boats"></g>';
// everything standing up. The order here does not matter: engine/depth.js sorts them by where their feet are
const standingLayer = () =>
  Array.from({ length: WALL_N }, (_, i) => {
    const [m, a] = wallSeg(i);
    return g('wl' + i, a, { x: m[0], y: m[1], sy: 0 });
  }).join('') +
  SHACKS.map((q, i) => rise('shk' + i, shack, 12, 60, { x: q[0], y: q[1] })).join('') +
  sides() +
  town(() => 1) +
  folk(() => 1) +
  lots +
  rise(
    'brg',
    [
      [-22, -34],
      [22, -34],
    ]
      .map(q => ink(brTow(...q), 3))
      .join('') +
      '<g id="bl0">' +
      ink(
        rc(-15, -66, 30, 36, 1, '#7b8791') +
          rc(-17, -66, 4, 36, 1, '#d8122f') +
          rc(13, -66, 4, 36, 1, '#d8122f') +
          ln('M-12-58H12M-12-48H12M-12-38H12', '#a9b5bd', 2),
        3,
      ) +
      '</g><g id="bl1">' +
      ink(
        rc(-15, -30, 30, 32, 1, '#8b97a1') +
          rc(-17, -30, 4, 32, 1, '#ee3049') +
          rc(13, -30, 4, 32, 1, '#ee3049') +
          ln('M-12-22H12M-12-12H12M-12-2H12', '#b9c4cb', 2),
        3,
      ) +
      '</g>' +
      [
        [-24, 4],
        [24, 4],
      ]
        .map(q => ink(brTow(...q), 3))
        .join(''),
    12,
    90,
    { x: BRIDGE[0], y: BRIDGE[1] + 30 },
  ) +
  SPRAWL.map((q, i) =>
    rise(
      'sp' + i,
      `<g transform="scale(${q[2]})">${q[3]()}</g>`,
      Math.round((q[5] || 14) * q[2]) + 3,
      (q[4] || 110) * q[2] + 30,
      { x: q[0], y: q[1] },
    ),
  ).join('') +
  [...'CHICAGO']
    .map((c, i) =>
      g(
        'ch' + i,
        `<ellipse cx="0" cy="4" rx="40" ry="10" fill="#ffffff66"/><g id="chb${i}"><text y="0" text-anchor="middle" font-family="Lilita One,Nunito,sans-serif" font-size="104" fill="${i % 2 ? '#fff' : '#d8122f'}" stroke="${INK}" stroke-width="12" stroke-linejoin="round" paint-order="stroke">${c}</text></g>`,
        { x: 726 + i * 76, y: 800 - i * 22, s: 0 },
      ),
    )
    .join('') +
  tracks() +
  g('pour', '<path id="pr0" fill="#2fae2a"/><path id="pr1" fill="#8df04a"/>', { o: 0, g: 414, x: 68, y: 78 }) +
  g('trk', truck, { x: -440, y: 424, o: 0 }) +
  g(
    'sign',
    ln('M-30 0V-40M22 0V-40', '#8a9aa6', 4) +
      p_('M-78-60L-58-82H44Q50-82 50-76V-44Q50-38 44-38H-58Z', '#fff') +
      p_('M-73-60L-56-79H43Q47-79 47-75V-45Q47-41 43-41H-56Z', '#0b6b3a') +
      ['THIS WAY TO', 'ST. LOUIS']
        .map(
          (w, i) =>
            `<text x="-6" y="${i ? -46 : -64}" text-anchor="middle" font-family="Lilita One,Nunito,sans-serif" font-size="${i ? 18 : 12}" fill="#fff">${w}</text>`,
        )
        .join(''),
    { x: SIGN[0], y: SIGN[1], s: 0 },
  ) +
  cornNode() +
  stands() +
  g('ovn', ovenA, { x: KITCHEN.x, y: KITCHEN.y, s: 0 }) +
  g('chef', `<g id="chf0">${chefA()}</g>`, { x: CHEF.x, y: CHEF.y, s: 0 }) +
  g('bean', bk(beanA0, [-104, -84, 104, 30], 3), { x: BEAN[0], y: BEAN[1], s: 0 }) +
  g(
    'dogw',
    g(
      'dgs',
      g(
        'dog',
        dogArt +
          g(
            'soot',
            rc(-20, -226, 40, 226, 20, '#1d1a22') +
              rc(-56, -196, 36, 196, 18, '#1d1a22') +
              rc(20, -196, 36, 196, 18, '#1d1a22') +
              rc(-52, -190, 6, 180, 3, '#3b3644') +
              rc(-14, -216, 6, 140, 3, '#3b3644') +
              rc(25, -190, 6, 180, 3, '#3b3644') +
              ln('M-9-212L9-196-9-180 9-164-9-148 9-132-9-116 9-100-9-84 9-68-9-52 9-36', '#d9a520', 8),
            { o: 0 },
          ) +
          win
            .map(([x, y], i) =>
              g(
                'wn' + i,
                rc(-4.5, -7, 9, 14, 3, '#4a2a1c') +
                  `<rect class="lit" x="-3" y="-5.5" width="6" height="11" rx="2" fill="#6b4630"/>`,
                { x: x + 4, y, s: 0 },
              ),
            )
            .join(''),
        { x: DOG.x, y: DOG.y, o: 0, s: 0.36 },
      ),
    ) +
      rise(
        'sear',
        sears +
          '<g transform="translate(0 -210)"><g id="rad">' +
          p_('M-22-72Q0-54 22-72Q18-52 0-52T-22-72Z', '#f3f7f9') +
          ci(0, -70, 4, '#d8122f') +
          '</g></g>',
        26,
        360,
        { x: DOG.x, y: DOG.y },
      ),
    { g: DOG.y },
  ) +
  rise('stn', bk(station, [-64, -72, 64, 34]), 28, 78, { x: STATION[0], y: STATION[1] }) +
  rise('term', bk(term, [-90, -80, 90, 50]), 38, 96, { x: TERM.x, y: TERM.y, g: TERM.y + 8 }) +
  [
    [-206, 338],
    [-150, 358],
  ]
    .map(([x, y], i) => g('gj' + i, bk(jet, [-52, -30, 48, 26]), { x, y, s: 0 }))
    .join('') +
  g('wsk', windsock, { x: 22, y: 336, s: 0 }) +
  g('rlt', runwayLights, { s: 1, o: 0, g: 0 }) +
  [0, 1].map(i => g('um' + i, umb(['#d8122f', '#1f77b4'][i]), { x: [516, 482][i], y: [654, 672][i], s: 0 })).join('') +
  [0, 1, 2]
    .map(i =>
      g('sb_' + i, `<g id="bo${i}">${sailB(['#d8122f', '#ffcf24', '#ee7a30'][i])}</g>`, {
        x: [640, 1262, 560][i],
        y: [770, 612, 730][i],
        s: 0,
      }),
    )
    .join('') +
  g(
    'pier',
    ink(
      p_('M-46 3L6-23 156 52 104 78Z', '#d9a878') +
        p_('M-46 3L104 78V88L-46 13Z', '#8a5a3c') +
        p_('M104 78L156 52V62L104 88Z', '#6b4426'),
      4,
    ) +
      ln('M-34 18v10M-4 33v10M26 48v10M56 63v10M86 78v10M118 78v10M144 64v10', '#6b4426', 5) +
      ln('M-20 0L112 66M-2-9L130 57', '#b98654', 2) +
      ink(
        box(-12, -6, 26, 34, 24, '#b5533b', '#8a3a28', '#d8cdb8') +
          box(-29, 2, 9, 9, 40, '#c4634a', '#99432f', '#d8cdb8') +
          box(5, -15, 9, 9, 40, '#c4634a', '#99432f', '#d8cdb8') +
          p_('M-38-40L-29-58-20-40-29-35Z', '#2f8f6a') +
          p_('M-4-57L5-75 14-57 5-52Z', '#2f8f6a'),
        4,
      ) +
      [
        [-17, 2],
        [-9, 6],
        [-1, 10],
      ]
        .map(q => rc(q[0] - 8, q[1] - 14, 5, 12, 2, '#ffe9a8'))
        .join('') +
      ink(
        box(104, 50, 56, 24, 15, '#e8d7b4', '#c4ae84', '#2f8f6a') +
          box(128, 60, 20, 28, 26, '#b5533b', '#8a3a28', '#2f8f6a'),
        4,
      ) +
      ln('M30 26L52-44 74 26M42 20L52-44 64 34', '#f3f7f9', 5) +
      '<g transform="translate(52 -44)"><g id="whl"><circle r="44" fill="#ffffff44"/><circle r="44" fill="none" stroke="' +
      INK +
      '" stroke-width="7"/><circle r="44" fill="none" stroke="#d8122f" stroke-width="4"/>' +
      Array.from({ length: 8 }, (_, i) => {
        const a = (i * PI) / 8,
          x = 44 * Math.cos(a),
          y = 44 * Math.sin(a);
        return ln(`M${-x} ${-y}L${x} ${y}`, '#f3f7f9', 2);
      }).join('') +
      ci(0, 0, 6, '#d8122f') +
      '</g><g id="gon">' +
      Array.from(
        { length: 10 },
        (_, i) =>
          `<g>${ink(p_('M-7-1Q0-10 7-1Z', i % 2 ? '#ffcf24' : '#ee3049') + p_('M-7 0H7L5 7H-5Z', i % 2 ? '#e0a526' : '#b8102a'), 2.6)}</g>`,
      ).join('') +
      '</g></g>',
    { x: 716, y: 548, s: 0, g: 600 },
  ) +
  [0, 1, 2, 3]
    .map(i =>
      g(
        'cr' + i,
        rat(
          part(
            'bat',
            10,
            -20,
            rc(-13, -27, 22, 17, 5, '#ff8a2b') +
              rc(-13, -20, 22, 3, 0, '#ffe58a') +
              ln('M8-22L18-46', '#ff5a1f', 5) +
              ci(18, -46, 3.5, '#ffd24a'),
          ),
        ),
        { x: 985, y: 530, s: 0.7, sx: i < 2 ? -1 : 1, o: 0 },
      ),
    )
    .join('') +
  rise('home', cabin, 16, 90, { ...HOME }) +
  rise('flat', flat2, 24, 100, { ...HOME }) +
  rise('mu0', museum, 12, 100, { x: 944, y: 398 }) +
  rise('mu1', bk(shedd, [-60, -66, 60, 28]), 24, 70, { x: 1072, y: 414 }) +
  rise('mu2', bk(adler, [-52, -70, 52, 26]), 22, 76, { x: 1190, y: 474 }) +
  rise('mu3', bk(soldier, [-80, -46, 80, 40]), 34, 50, { x: 838, y: 446 }) +
  g('pile', heap + `<g transform="translate(0 -44)">${chair}</g>`, { x: 640, y: 520, s: 0 }) +
  g('xtree', tree, { x: 404, y: 626, s: 0, g: 626 }) +
  HUTS.map((q, i) => g('hut' + i, hut(i % 2 ? '#1f8a4c' : '#d8122f', i), { x: q[0], y: q[1], s: 0, g: q[1] })).join(
    '',
  ) +
  CHAIRS.map((q, i) => g('chr' + i, chair, { x: q[0], y: q[1], s: 0 })).join('') +
  g('hep', bk(rubbleHeap, [-54, -50, 54, 22]), { x: HEAP[0], y: HEAP[1], s: 0 }) +
  PENINSULA_PARK.map(([x, y, k, z], i) =>
    g('ip' + i, `<g transform="scale(${z})">${pkA[k]()}</g>`, { x, y, s: 0 }),
  ).join('') +
  PARK_THINGS.map((q, i) => g('pk' + i, pkA[q[2]](), { x: q[0], y: q[1], s: 0 })).join('') +
  g('lamp', lamp, { x: 556, y: 452, o: 0, g: 452 }) +
  g('ratx', rat(), { x: 532, y: 458, s: 0, sx: -1 }) +
  FLAMES.map((q, i) => g('fl' + i, `<g id="fk${i}">${FIRE}</g>`, { x: q[0], y: q[1], s: 0, g: q[1] + 3 })).join('') +
  ARMY.map((q, i) => g('cm' + i, comm(q[2], i), { x: WALL_GAP[0], y: WALL_GAP[1], s: 0 })).join('') +
  [0, 1, 2].map(i => g('tl' + i, troll, { x: WALL_GAP[0], y: WALL_GAP[1], s: 0 })).join('') +
  [0, 1]
    .map(i => g('fb' + i, sailB(['#d8122f', '#ffcf24'][i]), { x: [236, 646][i], y: [470, 470][i], s: 0 }))
    .join('') +
  EXTRA_ANIMALS.map((a, i) =>
    g('an' + i, { rat: rat(), pig: bird() }[a[0]], { x: a[1], y: a[2], s: 0, sx: a[3] }),
  ).join('') +
  g(
    'pig',
    `<g id="pigb">${g('fRat', rat())}${g('fPig', bird(g('case', rc(12, -14, 22, 15, 3, '#8a4b22') + ln('M19-14v-5h8v5', '#5c2f12', 2.5) + ln('M12-8H34', '#6b3818', 1.5), { s: 0, x: 0 }), g('hat', el(21, -55, 15, 4, '#5a4636') + p_('M11-56Q12-68 21-67T31-56Z', '#7a6250') + rc(11, -59, 20, 3.5, 1, '#d8122f'), { o: 0, y: -60 })), { s: 0 })}${g('fRex', rex, { s: 0 })}</g>`,
    { x: RAT_HOLE[0], y: -140, o: 0, s: 0.95, g: 392 },
  );
const scene = () => {
  const ground = groundLayer(),
    act = standingLayer();
  return (
    `<g id="sky">${[
      [60, -34, 1],
      [900, -52, 0.8],
      [420, -60, 0.6],
      [-330, -26, 0.9],
      [1290, -36, 1],
      [-820, -40, 1.1],
      [1720, -60, 0.9],
      [660, -24, 0.5],
      [-1300, -50, 1],
      [2200, -40, 1.1],
    ]
      .map(q => cloud(...q))
      .join('')}</g>` +
    g(
      'all',
      '<clipPath id="top"><path d="' +
        LAND +
        '"/></clipPath>' +
        [...riseClips]
          .map(f => `<clipPath id="up${f}"><path d="M-300-800H300V${f - 150}L0 ${f}L-300 ${f - 150}Z"/></clipPath>`)
          .join('') +
        ground +
        '<g id="act">' +
        act +
        '</g>' +
        g('steam', '<g id="stm"></g>', { o: 0 }) +
        '<g id="PTF"></g>' +
        [0, 1, 2].map(i => g('jt' + i, `<g id="jb${i}">${jet}</g>`, { o: 0 })).join('') +
        g('drg', dragon, { x: -300, y: 60, s: 0 }) +
        g('night', '<rect x="-3000" y="-900" width="7500" height="4000" fill="#0b1a4a"/>', { o: 0 }) +
        [0, 1].map(i => g('dz' + i, `<g id="dzb${i}">${dozer}</g>`, { x: 130, y: 290, o: 0, s: 0.9 })).join('') +
        g('flk', '<g id="fks"></g>', { o: 0 }) +
        g('fog', '<g id="fg"></g>', { o: 1 }) +
        '<g id="FXF"></g>',
    )
  );
};
const SCENE = scene();
