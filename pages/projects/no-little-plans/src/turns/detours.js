// Six pairs that lead to a small joke when one is played right after the other. They never change levels.

// from>to : drawing, how it arrives, what it craves, caption, caption when it gets what it craves
const DETOURS = {
  'person>snow': [
    () =>
      el(0, 2, 48, 14, '#fff') +
      el(8, 4, 34, 8, '#dbe8f1') +
      `<g transform="translate(-8 0) scale(1.5)">${chair}</g>` +
      p_('M24 2L31-28H35L42 2Z', '#ff7a2b') +
      p_('M27-10L29-18H37L39-10Z', '#fff'),
    'One parking spot gets shoveled, and a chair gets put in it. Dibs.',
  ],
  'corn>snow': [
    () =>
      rc(-40, -70, 80, 72, 5, '#eef4f7') +
      rc(-34, -52, 32, 48, 2, '#8fd8ee') +
      rc(2, -52, 32, 48, 2, '#8fd8ee') +
      [-44, -30, -16].map(y => rc(-31, y, 26, 6, 1, '#d8412f') + rc(5, y, 26, 6, 1, '#ffcf24')).join('') +
      sign(0, -68, 62, 'FROZEN', '#2f8fd0', '#fff', 9) +
      ln('M-30-50L-10-10M8-50L20-28', '#ffffff88', 3),
    'Corn, plus snow. They start selling it frozen.',
  ],
  'river>snow': [
    () =>
      el(0, 3, 54, 15, '#e3f3fb') +
      rc(-26, -46, 44, 48, 2, '#d8412f') +
      p_('M-32-44L-4-64 24-44Z', '#fff') +
      rc(-12, -26, 16, 28, 1, '#5b3a2c') +
      ln('M18-60V-84', '#8b97a1', 3) +
      wg('sway', 18, -82, p_('M18-84L40-77 18-70Z', '#ffcf24')) +
      el(38, 4, 10, 4, '#2f8fd0') +
      ln('M24-10L38-22V3', '#8a5a34', 2.4),
    'An ice fishing hut opens immediately.',
  ],
  'dog>person': [
    () =>
      ci(-22, -4, 9, '#3a4048') +
      ci(22, -4, 9, '#3a4048') +
      rc(-36, -36, 72, 28, 4, '#ffcf24') +
      rc(-36, -26, 72, 7, 0, '#d8122f') +
      ln('M0-36V-74', '#8b97a1', 4) +
      p_('M-44-64Q0-108 44-64 28-70 14-64 0-70-14-64-28-70-44-64Z', '#d8122f') +
      p_('M-14-64Q-8-88 0-86 8-88 14-64 0-70-14-64Z', '#fff') +
      miniDog(-24, -34, 0.45) +
      miniDog(24, -34, 0.45),
    'The first thing the person does here is open a hot dog cart.',
  ],
  'snow>person': [
    () =>
      p_('M-42 2C-44-58 44-58 42 2Z', '#eef7fc') +
      ln('M-40-14H40M-34-30H34M-20-43H20M-20-14V-30M8-14V-30M-6-30V-43M26-14V2', '#a9cfe2', 2.4) +
      p_('M-13 2C-14-26 14-26 13 2Z', '#2c4a63') +
      ln('M24-42L30-56', '#8b97a1', 4) +
      wg('sway', 30, -56, p_('M18-70Q22-46 46-52Z', '#c9d6de') + ci(36, -66, 3, '#d8122f')),
    'There is only snow to build with, so: an igloo.',
  ],
  'fire>person': [
    () =>
      rc(-20, -8, 40, 10, 3, '#a90d23') +
      rc(-15, -58, 30, 52, 4, '#d8122f') +
      p_('M-17-56Q0-82 17-56Z', '#ee3049') +
      rc(-5, -80, 10, 10, 2, '#a90d23') +
      rc(-28, -42, 56, 12, 5, '#ee3049') +
      ci(0, -36, 8, '#ffcf24') +
      wg('flick', 28, -36, ln('M30-36Q48-44 58-4', '#7cc7f0', 7) + ln('M31-36Q48-42 56-6', '#dff3fc', 2.4)),
    'Everything here burns, so the first thing they install is a hydrant.',
  ],
};
const lots = LOT_KEYS.map((k, i) =>
  rise('lb' + i, ink(DETOURS[k][0](), 3.6), 26, 130, { x: LOTS[i][0], y: LOTS[i][1] }),
).join('');
function outskirts(i, order, t, end) {
  const k = LOT_KEYS.indexOf(order[i - 1] + '>' + order[i]);
  if (k < 0 || !lived) return end;
  const v = DETOURS[LOT_KEYS[k]];
  say(end, v[1]);
  cam(end - 0.2, LOTS[k][0] + 40, LOTS[k][1] - 50, 1.8);
  const e = buildUp(end + 0.1, 'lb' + k, ...LOTS[k], 50, 1.8);
  joy(e, e + 1.2);
  return e + 1.6;
}
