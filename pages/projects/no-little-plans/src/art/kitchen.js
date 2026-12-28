// The pizza guy and his oven.

// ----- the kitchen: the last bit of the fire, looked after by one guy
const ovenA =
  ink(
    p_('M-44 0C-46-66 46-66 44 0Z', '#c4634a') +
      rc(10, -80, 16, 34, 2, '#99432f') +
      rc(-52, -4, 104, 9, 3, '#8b97a1') +
      p_('M-22 0C-22-34 22-34 22 0Z', '#2a1a16'),
    4,
  ) +
  ln('M-38-20H-26M-34-34H-20M-8-46H12M24-34H36M26-18H40', '#8a3a28', 2.6) +
  wg('flick', 0, 0, flame(-14, -26, 0.6)) +
  [0, 1, 2].map(i => wg('puff' + i, 18, -82, ci(18, -82, 8, '#ffffffcc'))).join('');
const chefA = () =>
  man(
    '#ffffff',
    3,
    ink(p_('M-8-33V-40C-16-42-14-54-5-52-2-58 5-58 7-52 15-53 15-42 8-40V-33Z', '#fff'), 2.4),
    '<g transform="translate(10 -14)">' +
      wg(
        'toss',
        0,
        0,
        ink(el(0, -4, 13, 5, '#d98f3d') + el(0, -5, 10, 3.6, '#ffcf4a'), 2.6) +
          ci(-3, -5, 1.8, '#c4482a') +
          ci(4, -4.5, 1.8, '#c4482a'),
      ) +
      '</g>',
  );
