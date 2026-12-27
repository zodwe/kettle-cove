// Drawings for menus and the top strip: places, weather, seasons, furniture (u-), town projects (p-), tools (t-), and the town map.
// One way of drawing for all: plain cut-out shapes with a thick outline in a darker shade of the same colour.
{
  const mix = (a, b, t) => '#' + mixc(a, b, t).getHexString(),
    I = '#1f4657',
    W = '#7a4c30', // wood
    line = (g, d, c = I, w = 2.4) => pa(g, d, null, c, w),
    round = (g, n, r, fn) => {
      for (let i = 0; i < n; i++) fn(Math.cos((i * TAU) / n) * r, Math.sin((i * TAU) / n) * r, i);
    },
    flower = (g, x, y, r, c, o) => {
      round(g, 5, r, (a, b) => el(g, x + a, y + b, r * 0.72, r * 0.72, c, o, 1.4));
      round(g, 5, r, (a, b) => el(g, x + a * 0.9, y + b * 0.9, r * 0.6, r * 0.6, c));
      el(g, x, y, r * 0.5, r * 0.5, '#ffcf4a');
    },
    cloud = (g, x, y, s, c = '#fffdf6', o = '#7fa6bb') => at(g, x, y, s, () => pa(g, 'M-12 7C-20 7-19-3-11-3C-10-12 4-14 7-5C16-7 18 7 9 7Z', c, o, 2.2)),
    lamp = (g, x, y, s = 1) =>
      at(g, x, y, s, () => {
        glow(g, 0, 0, 16, '#ffd24d', 0.7);
        rr(g, -5, -6, 10, 12, 4, '#ffe58f', '#5c3c2a', 2);
        rr(g, -6, -8, 12, 3.6, 1.6, '#8f5a3a', '#5c3c2a', 1.4);
      }),
    table = (g, plus) => {
      line(g, 'M0 0V12M-7 14H7', W, 4);
      el(g, 0, -2, 17, 6, '#e2ab6c', W, 2.2);
      el(g, 0, -3.4, 11, 3, '#f0c78d');
      if (plus) flower(g, 0, -9, 3.6, '#ff9fb8', '#b0607c');
    },
    // the stoves: camp (0), iron, copper, enamel, brass, firefly
    range = (g, n) => {
      const [c, o, door] = [['#6a7080', '#343a4a', '#ff9a4c'], ['#d98254', '#7a3f28', '#ffcf4a'], ['#4fae9a', '#215f5c', '#ffe58f'], ['#f2bd45', '#8f5a1e', '#ff8a4c'], ['#4a5490', '#232a55', '#c8ff8a']][n],
        k = [2, 3, 4, 4, 4][n];
      if (n > 2) rr(g, -17, -15, 34, 4, 2, c, o, 1.8);
      rr(g, -17, -5, 34, 20, 4, c, o, 2.2);
      rr(g, -8, 2, 16, 9, 3, door, o, 1.8);
      line(g, 'M-6 0H6', o, 1.6);
      for (let i = 0; i < k; i++) {
        const x = (i - (k - 1) / 2) * (30 / k);
        line(g, `M${x - 2.6}-6H${x + 2.6}`, '#ff7a45', 2.8);
        line(g, `M${x}-9Q${x - 2}-11 ${x}-13`, '#b9cbd6', 1.6);
      }
      if (n > 3) for (const [x, y] of [[-12, 0], [12, 3], [-12, 10], [13, 11]]) el(g, x, y, 1.7, 1.7, '#e6ff9a');
    },
    stove = (g, n) => {
      rr(g, -15, -4, 30, 19, 4, '#5f8fae', '#2b527c', 2.2);
      rr(g, -8, 2, 16, 9, 3, '#ffcf4a', '#2b527c', 1.8);
      line(g, 'M-11-5H11', I, 3);
      pa(g, 'M-7-13H7V-9C7-5-7-5-7-9Z', '#e8644f', '#8c3530', 2);
      if (n) line(g, 'M-3-16Q-5-18-3-20M3-16Q1-18 3-20', '#b9cbd6', 2);
    },
    house = (g, roof, o, x = 0, y = 0, s = 1) =>
      at(g, x, y, s, () => {
        rr(g, -10, -3, 20, 16, 2, '#fff8ea', o, 2.2);
        pa(g, 'M-15 0L0-14L15 0Z', roof, o, 2.2);
        rr(g, -3.4, 4, 6.8, 9, 3, o);
      }),
    sun = (g, c = '#ffcf4a', o = '#b9822e') => {
      round(g, 8, 15, (x, y, i) => at(g, x, y, 1, () => rr(g, -2.6, -1.9, 5.2, 3.8, 1.9, c, o, 1.2), (i * TAU) / 8));
      el(g, 0, 0, 10, 10, c, o, 2.2);
    },
    gull = (g, x, y) => line(g, `M${x - 5} ${y - 2}Q${x - 2} ${y - 4} ${x} ${y}Q${x + 2} ${y - 4} ${x + 5} ${y - 2}`, '#7fa6bb', 1.8);

  Object.assign(ICON, {
    // places and buttons
    map(g) {
      pa(g, 'M-17-10L-6-14L6-10L17-14V10L6 14L-6 10L-17 14Z', '#fff1cf', '#a07a4a', 2.2);
      pa(g, 'M-17 3Q-10-2-6 3V10L-17 14ZM6 0Q12-4 17 1V10L6 14Z', '#8fcf9a');
      line(g, 'M-6-13V9M6-9V13', '#d2b27a', 1.6);
      pa(g, 'M1 4C-6-4-5-13 1-13C7-13 8-4 1 4Z', '#d93b56', '#8c2f45', 1.8);
      el(g, 1, -7.4, 2.2, 2.2, '#fffdf6');
    },
    cup(g) {
      line(g, 'M9-3C18-5 17 8 7 6', '#2b6670', 3);
      pa(g, 'M-12-7H11C11 7 7 12 0 12C-8 12-12 7-12-7Z', '#fffdf6', '#2b6670', 2.4);
      line(g, 'M-8-3H7', '#c97a3c', 3);
      line(g, 'M-5-12Q-8-15-5-18M3-12Q0-15 3-18', '#a9c2cc', 2.2);
    },
    hat(g) {
      pa(g, 'M-14 4C-15-16 15-16 14 4Q0 9-14 4Z', '#e8644f', '#8c3530', 2.4);
      for (const [x, y, r] of [[-7, -4, 2.4], [1, -8, 2.2], [7, -2, 2.6], [-1, 1, 2]]) el(g, x, y, r, r, '#fffdf6');
      pa(g, 'M10 5L18 8L13 11L12 16L8 7Z', '#e8644f', '#8c3530', 2);
    },
    bag(g) {
      line(g, 'M-8-6C-9-20 9-20 8-6', W, 3);
      pa(g, 'M-15-6H15L12 14Q0 17-12 14Z', '#e2ab6c', W, 2.4);
      line(g, 'M-13 1H13M-12 8H12', '#c08850', 1.8);
      pa(g, 'M-15-6H15L13.500 0Q0 9-13.500 0Z', '#f0c78d', W, 2.2);
      el(g, 0, 3, 3, 3, '#d93b56', '#8c2f45', 1.6);
    },
    close: (g) => line(g, 'M-8-8L8 8M8-8L-8 8', I, 4),
    moon(g) {
      pa(g, 'M4-14A14 14 0 1 0 13 6A11 11 0 0 1 4-14Z', '#ffe58f', '#b9922e', 2.2);
      at(g, 12, -9, 0.3, () => ICON['emo-star'](g));
    },
    star: (g) => pa(g, 'M0-15L4.500-5.500L15-4L7.400 3.200L9.300 13.600L0 8.600L-9.300 13.600L-7.400 3.200L-15-4L-4.500-5.500Z', '#ffcf4a', '#b9822e', 2.2),
    tray(g) {
      pa(g, 'M-12 1C-12-15 12-15 12 1Z', '#cfe0e8', '#4d7388', 2.4);
      el(g, 0, -12.500, 2.200, 2.200, '#4d7388');
      rr(g, -17, 1, 34, 5, 2.5, '#e2ab6c', W, 2.2);
      line(g, 'M-6-3Q-5-7-1-8', '#fff', 2.4);
    },
    ring(g) {
      el(g, 0, 0, 13, 13, '#fff6d8', '#ffb81f', 5);
      line(g, 'M-5 0L-1 4L6-4', '#26838b', 3.2);
    },
    flame(g) {
      pa(g, 'M1-17C2-9 13-5 11 5C10 17-10 17-11 5C-11-1-6-3-6-8C-2-6 1-10 1-17Z', '#ff9d4c', '#b4501c', 2.4);
      pa(g, 'M0-2C1 2 6 4 4 9C2 13-5 12-5 7C-5 4-1 3 0-2Z', '#ffe27a');
    },
    sound(g, off) {
      pa(g, 'M-14-5H-8L0-12V12L-8 5H-14Z', '#5fa8dc', '#2f6795', 2.4);
      off ? line(g, 'M6-5L15 5M15-5L6 5', '#8c2f45', 3) : line(g, 'M5-5Q9 0 5 5M10-10Q18 0 10 10', '#2f6795', 3);
    },
    // weather
    'w-sun': (g) => sun(g),
    'w-hot'(g) {
      sun(g, '#ffa34c', '#b4501c');
      face(g, 0, 3.8, { blink: 1 });
    },
    'w-rain'(g) {
      cloud(g, 1, -4, 1);
      line(g, 'M-9 9L-11 15M0 9L-2 16M9 9L7 15', '#4f9fd0', 3);
    },
    'w-wind': (g) => line(g, 'M-17-5H5C13-5 12-15 5-14M-17 2H12C20 2 18 12 11 10M-13 9H-1C6 9 5 17-1 16', '#5f9fb8', 3.2),
    'w-snow'(g) {
      cloud(g, 1, -5, 1);
      for (const [x, y] of [[-9, 9], [0, 13], [9, 8]]) el(g, x, y, 2.6, 2.6, '#fff', '#7fa6bb', 1.8);
    },
    // seasons
    's-0'(g) {
      at(g, 0, 0, 1.05, () => FIND.f8(g));
    },
    's-1': (g) => ICON['m-flake'](g),
    's-2': (g) => flower(g, 0, 0, 7.6, '#ffc4d4', '#b0607c'),
    's-3'(g) {
      round(g, 10, 11, (x, y, i) => el(g, x, y, 5.4, 3, '#ffcf4a', '#b9822e', 1.4, (i * TAU) / 10));
      el(g, 0, 0, 8, 8, '#a9744f', W, 2);
    },
    // tools
    't-basket'(g) {
      line(g, 'M-12-1C-12-19 12-19 12-1', W, 3);
      el(g, -5, -4, 5, 5, '#e8453c', '#99282d');
      el(g, 5, -4, 5.4, 5, '#ffb52e', '#b8661c');
      pa(g, 'M-16-1H16L12 14H-12Z', '#e2ab6c', W, 2.4);
      line(g, 'M-14 5H14M-12 10H12M-5 0V13M5 0V13', '#b98050', 1.5);
    },
    't-axe'(g) {
      line(g, 'M-11 16L8-14', '#5c3c2a', 6);
      line(g, 'M-11 16L8-14', '#c98a55', 3);
      pa(g, 'M2-15C10-18 17-12 17-3C12-6 8-6 4-4L-1-11Z', '#cfdde4', '#4d7388', 2.2);
    },
    't-rod'(g) {
      line(g, 'M-15 16L11-15', '#5c3c2a', 5);
      line(g, 'M-15 16L11-15', '#c98a55', 2.4);
      line(g, 'M11-15V3', '#7fa6bb', 1.6);
      el(g, 11, 6, 4.4, 4.4, '#fffdf6', '#8c2f45', 2);
      pa(g, 'M6.600 6A4.400 4.400 0 0 1 15.400 6Z', '#d93b56');
      el(g, -8, 7, 4, 4, '#5f8fae', '#2b527c', 2);
    },
    't-bait'(g) {
      rr(g, -12, -7, 24, 21, 4, '#cfe8ee', '#4d7388', 2.4);
      rr(g, -13.500, -12, 27, 6, 2.500, '#d93b56', '#8c2f45', 2);
      line(g, 'M-6 9C-9 3 1 5-1-1M4 10C0 5 9 5 6 0', '#e0705a', 3);
      el(g, -1, -1.500, 1.400, 1.400, I);
      el(g, 6, -0.500, 1.400, 1.400, I);
    },
    ...Object.fromEntries(
      [['#e0705a', '#cfe8ee'], ['#ff9f8a', '#d3f0e4'], ['#ffe27a', '#46569f'], ['#dfe6ff', '#6a4a98']].map(([c, w], i) => [
        'b-' + (i + 1),
        (g) => {
          rr(g, -12, -8, 24, 23, 6, w, '#33506b', 2.4);
          rr(g, -10, -15, 20, 7, 2.5, '#d9a066', W, 2);
          if (!i) line(g, 'M-6 11C-9 5 1 7-1 0M5 12C0 7 9 7 6 1', c, 3.2);
          else if (i === 1) for (const [x, y] of [[-4, 0], [4, 7]]) pa(g, `M${x - 5} ${y}C${x - 3} ${y - 6} ${x + 6} ${y - 5} ${x + 5} ${y + 2}L${x + 2} ${y + 3}C${x + 2} ${y - 1} ${x - 2} ${y - 1} ${x - 5} ${y}Z`, c, '#a84a3a', 1.6);
          else if (i === 2) for (const [x, y] of [[-5, 1], [4, -2], [1, 8], [7, 7]]) el(g, x, y, 4.4, 4.4, '#ffe27a55'), el(g, x, y, 2.2, 2.2, c);
          else pa(g, 'M3-5A8 8 0 1 0 7 8A7 7 0 0 1 3-5Z', c, '#ffffff', 1.4), el(g, 6, -1, 1.2, 1.2, '#fff');
        },
      ]),
    ),
    // things for the cafe
    'u-terrace'(g) {
      for (let i = 0; i < 6; i++) pa(g, `M${-19 + i * 6.4} ${15 - i * 0.01}L${-14 + i * 4.8} -4H${-10 + i * 4.8}L${-13.4 + i * 6.4} 15Z`, i % 2 ? '#e2ab6c' : '#d2945a', W, 1.8);
      line(g, 'M-15-4V-14M15-4V-14', W, 3);
      line(g, 'M-15-13Q0-3 15-13', '#fff3dc', 2.6);
      for (const [x, y, c] of [[-8, -8, '#ff8b7a'], [0, -6, '#ffd24d'], [8, -8, '#7fd8c8']]) el(g, x, y, 2.8, 3.2, c, W, 1.4);
    },
    ...Object.fromEntries([1, 2, 3, 4].map((n) => ['u-otable' + n, (g) => (table(g, n % 2), el(g, 13, 13, 5, 4, '#7ab85c', '#3f7a45', 1.6), el(g, 13, 10, 2.4, 2.4, '#ffd24d', '#b9822e', 1.2))])),
    'u-table2': (g) => table(g),
    'u-table3': (g) => table(g),
    'u-table4': (g) => table(g, 1),
    'u-table5': (g) => table(g),
    'u-table6': (g) => table(g, 1),
    ...Object.fromEntries(Array.from({ length: 14 }, (_, i) => i + 7).map((n) => ['u-table' + n, (g) => table(g, n % 2)])),
    ...Object.fromEntries(
      [2, 3, 4].map((n) => [
        'u-room' + n,
        (g) => {
          pa(g, 'M-15 15V-3L0-15L15-3V15Z', '#fff3dc', W, 2.4);
          pa(g, 'M-18-2L0-17L18-2', null, '#e0705a', 5);
          line(g, 'M-9 6H9M-9 6L-5 2M-9 6L-5 10M9 6L5 2M9 6L5 10', '#26838b', 3);
          for (let i = 0; i < n - 1; i++) el(g, (i - (n - 2) / 2) * 7, -5, 2.2, 2.2, '#ffcf4a', '#b9822e', 1.4);
        },
      ]),
    ),
    't-tray'(g) {
      el(g, 0, 8, 17, 5.5, '#e2ab6c', W, 2.4);
      el(g, -6, 3, 7, 3.4, '#fffdf6', '#8aa3b8', 1.8);
      el(g, 7, 4, 6.5, 3.2, '#fffdf6', '#8aa3b8', 1.8);
      el(g, -6, -1, 4.5, 4, '#ffb52e', '#b8661c', 1.8);
      el(g, 7, 0.5, 4, 3.6, '#ff9fb8', '#b0607c', 1.8);
    },
    sponge(g) {
      rr(g, -14, -5, 28, 16, 5, '#ffd86b', '#b9822e', 2.4);
      for (const [x, y] of [[-7, 1], [1, 5], [7, 0]]) el(g, x, y, 1.8, 1.8, '#e0a83a');
      for (const [x, y, r] of [[-8, -9, 5], [2, -11, 6], [10, -8, 4]]) el(g, x, y, r, r, '#e6f7fa', '#7fb9c8', 1.6);
    },
    stove: (g) => stove(g),
    ...Object.fromEntries([2, 3, 4, 5, 6].map((n) => ['u-stove' + n, (g) => range(g, n - 2)])),
    'u-boxes'(g) {
      for (const [x, c, o] of [[-10, '#ff9fb8', '#b0607c'], [0, '#ffcf4a', '#b9822e'], [10, '#fffdf6', '#8aa3b8']]) {
        line(g, `M${x} 4V-4`, '#3f8a4a', 2.6);
        flower(g, x, -7, 3.8, c, o);
      }
      rr(g, -17, 2, 34, 11, 3, '#c98a55', W, 2.4);
    },
    'u-awning'(g) {
      line(g, 'M-14 0V15M14 0V15', W, 3);
      for (let i = 0; i < 5; i++) pa(g, `M${-17 + i * 6.8}-12H${-10.2 + i * 6.8}V0A3.400 4 0 0 1${-17 + i * 6.8} 0Z`, i % 2 ? '#fffdf6' : '#e8566f', '#8c2f45', 1.8);
    },
    'u-hearth'(g) {
      line(g, 'M-5-8V-18', '#4b5160', 5);
      rr(g, -11, -8, 22, 21, 5, '#5a6172', '#2f3442', 2.4);
      rr(g, -13, -11, 26, 5, 2, '#3c4252', '#2f3442', 2);
      rr(g, -7, -2, 14, 10, 2.5, '#ffb14e', '#2f3442', 2.2);
      pa(g, 'M0-1Q5 3 2 7H-2Q-5 4 0-1Z', '#ff6a3c');
      line(g, 'M-8 13V17M8 13V17', '#2f3442', 3.4);
    },
    'u-lanterns': (g) => ICON['m-lanterns'](g),
    'u-gram'(g) {
      line(g, 'M2 4Q-6 2-3-4', '#8c6420', 3);
      pa(g, 'M-4-1L-17-7Q-16-19-4-18L3-7Z', '#ffcf4a', '#8c6420', 2.2);
      el(g, -11, -12.500, 4, 7, '#e0a030', null, 0, 0.9);
      rr(g, -12, 6, 24, 9, 2, '#c98a55', W, 2.2);
      el(g, 2, 5, 9, 2.6, '#40384a');
      at(g, 13, -7, 0.4, () => ICON['emo-note'](g));
    },
    'u-jetty'(g) {
      line(g, 'M-12 2V14M0 2V14M12 2V14', W, 3.4);
      pa(g, 'M-17-3L-9-9H17L10-3Z', '#e2ab6c', W, 2.2);
      rr(g, -17, -3, 27, 4, 1.5, '#c98a55', W, 2);
      line(g, 'M-18 13Q-13 9-8 13T2 13T12 13T19 11', '#3f9fb8', 3);
    },
    'u-roof'(g) {
      pa(g, 'M-17 13L-12-1H12L17 13Z', '#e0705a', '#8c3530', 2.2);
      rr(g, -11, -4, 22, 5, 2, '#8cc56a', '#3f7a4a', 2);
      el(g, 0, -8, 4.6, 4.4, '#f2a65e', '#8c5a2c', 1.8);
      pa(g, 'M-4-10L-4-15L-1-12ZM4-10L4-15L1-12Z', '#f2a65e', '#8c5a2c', 1.4);
      flower(g, -9, -7, 2.4, '#ffc4d4', '#b0607c');
      flower(g, 9.500, -7, 2.4, '#fffdf6', '#8aa3b8');
    },
    'u-tower'(g) {
      rr(g, -9, -5, 18, 20, 2, '#fff8ea', '#8c3530', 2.2);
      pa(g, 'M-14-3L0-18L14-3Z', '#e0705a', '#8c3530', 2.2);
      el(g, 0, 3, 4.6, 4.6, '#ffe58f', '#8c3530', 2);
      line(g, 'M0-1.500V7.500M-4.500 3H4.500', '#8c3530', 1.5);
    },
    'u-glass'(g) {
      pa(g, 'M-15 14V0L0-14L15 0V14Z', '#c8efe6', '#3f8a78', 2.4);
      line(g, 'M-15 0H15M0-14V14M-7.500-7V14M7.500-7V14', '#7fc4b2', 1.6);
      el(g, -5, 7, 4, 3.4, '#ffd24d', '#b9822e', 1.4);
      el(g, 5, 5, 4, 3.4, '#ffd24d', '#b9822e', 1.4);
    },
    // the town
    'p-lamps'(g) {
      line(g, 'M-3 16V-9Q-3-15 6-13', I, 3);
      rr(g, -8, 13, 10, 4, 2, I);
      lamp(g, 8, -5, 1);
    },
    'p-garden'(g) {
      el(g, 0, 9, 17, 6, '#a9744f', W, 2);
      for (const [x, y, c, o] of [[-9, 0, '#e8566f', '#8c2f45'], [0, -7, '#ffcf4a', '#b9822e'], [9, 0, '#b48ad8', '#6a4a9c']]) {
        line(g, `M${x} 9V${y}`, '#3f8a4a', 2.6);
        flower(g, x, y - 3, 4, c, o);
      }
    },
    'p-bridge'(g) {
      line(g, 'M-18 14Q-13 10-8 14T2 14T12 14T19 12', '#3f9fb8', 3);
      pa(g, 'M-18 7Q0-10 18 7V11H10Q0-3-10 11H-18Z', '#cbc4bb', '#6f6a78', 2.2);
      line(g, 'M-15-1V6M-5-7V-1M5-7V-1M15-1V6M-17 0Q0-14 17 0', W, 2.4);
    },
    'p-orchard'(g) {
      line(g, 'M0 15V2', W, 5);
      pa(g, 'M-14 0C-20-12-8-19 0-16C8-19 20-12 14 0C10 8-10 8-14 0Z', '#74b85a', '#3f7a3f', 2.4);
      for (const [x, y] of [[-7, -7], [2, -10], [8, -3], [-1, -1]]) el(g, x, y, 2.8, 2.8, '#e8453c', '#99282d', 1.4);
    },
    'p-stage'(g) {
      for (let i = -3; i <= 3; i++) {
        g.save();
        g.translate(0, 9);
        g.rotate(i * 0.42);
        pa(g, 'M0 0Q-7-16 0-26Q7-16 0 0Z', i % 2 ? '#ffd9c4' : '#ff9f94', '#a04a4a', 1.6);
        g.restore();
      }
      pa(g, 'M-18 8H18L15 15H-15Z', '#e3b98a', '#7a4c30', 2.2);
      el(g, 0, 7, 4, 3, '#fff4e0', '#a04a4a', 1.4);
    },
    'p-bandstand'(g) {
      pa(g, 'M-17-4Q-6-8 0-17Q6-8 17-4Z', '#5fa8b8', '#2b6670', 2.2);
      line(g, 'M-12-3V9M12-3V9M-4-3V9M4-3V9', '#fffdf6', 3.4);
      line(g, 'M-12-3V9M12-3V9', '#2b6670', 1.4);
      pa(g, 'M-17 9H17V14H-17Z', '#fff1d6', '#2b6670', 2.2);
      el(g, 0, -17, 1.800, 1.800, '#ffcf4a', '#b9822e');
    },
    'p-harbour'(g) {
      el(g, 0, -12, 3.6, 3.6, null, '#2b527c', 3);
      line(g, 'M0-8V13M-7-3H7', '#2b527c', 3.6);
      line(g, 'M-14 3Q-12 14 0 14Q12 14 14 3M-17 7L-14 2L-10 6M17 7L14 2L10 6', '#2b527c', 3.4);
    },
    'p-baths'(g) {
      pa(g, 'M-15 0H15C15 14 9 15 0 15C-9 15-15 14-15 0Z', '#fffdf6', '#4d7388', 2.4);
      el(g, 0, 0, 15, 4, '#8fd6e6', '#4d7388', 2);
      for (const [x, y, r] of [[-7, -5, 4], [2, -8, 5], [9, -4, 3]]) el(g, x, y, r, r, '#e8f8fc', '#7fb8cc', 1.6);
    },
    'p-lens'(g) {
      pa(g, 'M4-10L19-17V-1ZM-4-10L-19-17V-1Z', '#ffe58fcc');
      pa(g, 'M-5-4H5L8 16H-8Z', '#fffdf6', '#8c2f45', 2.2);
      pa(g, 'M-5.500 2H5.500L6.400 8H-6.400Z', '#e8566f');
      rr(g, -5, -13, 10, 9, 2, '#ffe58f', '#8c2f45', 2);
      pa(g, 'M-7-13Q0-20 7-13Z', '#e8566f', '#8c2f45', 2);
    },
  });

  /* ---------- the map ---------- */
  const X0 = -35,
    X1 = 78,
    Z0 = -41,
    Z1 = 21;
  // projects whose picture stands a little aside on the map, clear of houses and names
  const MAPPED = { lamps: [-4, 1.4], lens: [32, -22.5], harbour: [18.6, -24.6], bridge: [-9.2, 8], garden: [19, -5.2], bandstand: [6.6, 11.6], stage: [38.4, 6.4] };
  // where a place in the world is on the map, 0..1 each way
  window.projectMapPoint=p=>MAPPED[p.id]||Projects.SITES[p.id].mid;
  window.onMap = (x, z) => [(x - X0) / (X1 - X0), (z - Z0) / (Z1 - Z0)];
  window.drawMap = (c, S, folk, you, points) => {
    const g = c.getContext('2d'),
      w = c.width,
      h = c.height,
      X = (x) => ((x - X0) / (X1 - X0)) * w,
      Y = (z) => ((z - Z0) / (Z1 - Z0)) * h,
      sc = SEASONS[S.season],
      q = rng(7),
      ink = '#5b4a3c';
    g.lineJoin = g.lineCap = 'round';
    // cut paper: every layer throws a small shadow on the one below
    const lift = (y, b, a = 0.28) => {
      g.shadowColor = `rgba(31,70,87,${a})`;
      g.shadowOffsetY = y;
      g.shadowBlur = b;
    };
    const flat = () => (g.shadowColor = 'transparent');
    const band = (o, f, wob = 0) => {
      g.beginPath();
      g.moveTo(-60, h + 60);
      for (let x = X0 - 3; x <= X1 + 3; x += 0.7) {
        let z = -52;
        while (World.shoreD(x, z) < o) z += 0.25;
        g.lineTo(X(x), Y(z) + Math.sin(x * 1.7) * wob);
      }
      g.lineTo(w + 60, h + 60);
      g.fillStyle = f;
      g.fill();
    };
    g.fillStyle = sc.sea[1];
    g.fillRect(0, 0, w, h);
    lift(-3, 8, 0.2);
    band(-7, mix(sc.sea[1], sc.sea[0], 0.45), 5);
    band(-3.4, sc.sea[0], 4);
    band(-0.9, '#ffffffc0', 2);
    lift(-4, 10);
    band(0.2, sc.sand);
    band(4.6, sc.grass[0], 3);
    band(12, mix(sc.grass[0], sc.grass[1], 0.35), 7);
    flat();
    // little waves
    g.strokeStyle = '#ffffff90';
    g.lineWidth = 3.5;
    for (let i = 0; i < 100; i++) {
      const x = X0 + q() * 113,
        z = Z0 + q() * 22;
      if (World.shoreD(x, z) > -3.5) continue;
      g.beginPath();
      g.moveTo(X(x) - 13, Y(z));
      g.quadraticCurveTo(X(x) - 6, Y(z) - 9, X(x), Y(z));
      g.quadraticCurveTo(X(x) + 6, Y(z) - 9, X(x) + 13, Y(z));
      g.stroke();
    }
    // hills
    lift(-2, 10, 0.2);
    for (const [x, z, r] of [[30, -30, 5.6], [-30.5, -25, 5.4], [71, -17, 4.6]]) el(g, X(x), Y(z + 1), (r * w) / 113, (r * 0.62 * h) / 62, mix(sc.grass[0], '#ffffff', 0.22));
    flat();
    // water
    const wet = (d, a) => {
      g.strokeStyle = a;
      g.lineWidth = d;
      g.beginPath();
      for (const [x, z] of World.STREAM) g.lineTo(X(x), Y(z));
      g.stroke();
      el(g, X(World.POND[0]), Y(World.POND[1]), 38 + d, 28 + d, a);
    };
    wet(17, '#ffffffa0');
    wet(11, sc.sea[0]);
    // lanes
    for (const [d, col] of [[19, mix(sc.grass[1], '#8c6a4a', 0.35)], [14, '#f6e6c4']]) {
      g.strokeStyle = g.fillStyle = col;
      g.lineWidth = d;
      for (const p of World.PATHS) {
        g.beginPath();
        p.forEach(([x, z]) => g.lineTo(X(x), Y(z)));
        g.stroke();
      }
      el(g, X(0), Y(5.4), 38 + d * 0.5, 31 + d * 0.5, col);
    }
    const Q = World.QUAY;
    if (Q) {
      lift(4, 6);
      const x0 = X(Q.x - Q.w / 2),
        y0 = Y(Q.z - Q.d / 2),
        qw = (Q.w * w) / 113,
        qh = (Q.d * h) / 62;
      // a wooden pier: planks, posts along both sides, a rod with its line in the water and a small boat
      for (let i = 0; i < 4; i++) for (const s of [0, 1]) rr(g, x0 + s * qw - 5, y0 - 9 + (i * (qh - 12)) / 3, 10, 18, 5, '#8a5f3c');
      rr(g, x0, y0, qw, qh, 5, '#d8a566', '#8a5f3c', 3);
      flat();
      g.strokeStyle = '#b57f48';
      g.lineWidth = 2.5;
      g.beginPath();
      for (let y = y0 + 11; y < y0 + qh - 4; y += 11) g.moveTo(x0 + 3, y), g.lineTo(x0 + qw - 3, y);
      g.stroke();
      at(g, x0 + qw * 0.62, y0 + 16, 1.5, () => {
        line(g, 'M-9 14L9-14', '#7a4c30', 2.6);
        line(g, 'M9-14Q15-13 15-2V3', '#fffdf6', 1.3);
        el(g, 15, 4, 2.6, 2.6, '#e8566f', '#fffdf6', 1.2);
      });
      at(g, x0 - 24, y0 + 28, 1.2, () => {
        lift(2, 4);
        pa(g, 'M-14-3H14L9 7H-9Z', '#4aa3a8');
        flat();
      });
    }
    // grass tufts and flowers, thickest in the meadow
    for (let i = 0; i < 660; i++) {
      const x = X0 + q() * 113,
        z = -24 + q() * 45,
        m = World.meadow?.(x, z) || 0;
      if (World.shoreD(x, z) < 6 || World.PATHS.some((p) => p.some((a) => Math.hypot(a[0] - x, a[1] - z) < 1.7)) || Math.hypot(x, z - 5.4) < 5) continue;
      if (m > 0.3 || q() < 0.1) {
        el(g, X(x), Y(z), 5, 5, ['#fffdf6', '#e8566f', '#ffcf4a', '#ffb7c6'][i % 4]);
        el(g, X(x), Y(z), 2, 2, '#b9822e');
      } else {
        g.strokeStyle = sc.grass[2] + '90';
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(X(x) - 6, Y(z) - 7);
        g.quadraticCurveTo(X(x) - 1, Y(z) - 5, X(x), Y(z));
        g.quadraticCurveTo(X(x) + 1, Y(z) - 7, X(x) + 6, Y(z) - 9);
        g.stroke();
      }
    }
    const list = []; // drawn from the back to the front
    const add = (z, fn) => list.push([z, fn]);
    for (const t of World.trees)
      add(t.z, () => {
        const x = X(t.x),
          y = Y(t.z),
          col = sc.tree[(t.v * 3) | 0] || sc.tree[0],
          r = 17 + (t.s || 1) * 6;
        g.strokeStyle = W;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y - 14);
        g.stroke();
        lift(3, 5);
        el(g, x, y - 16 - r * 0.5, r * 0.9, r, col);
        flat();
        el(g, x - r * 0.25, y - 20 - r * 0.6, r * 0.42, r * 0.36, '#ffffff38');
      });
    // houses: each with its own outline and colour, like the real ones
    const home = (k, s, wall, roof, door, tall = 0, extra) => {
      s *= 1.22;
      const p = World.PLACES[k];
      if (!p || (World.homes[k] && !World.homes[k].on)) return;
      add(p[1] + 1, () =>
        at(g, X(p[0]), Y(p[1]), s, () => {
          lift(4, 7);
          rr(g, -20, -22 - tall, 40, 28 + tall, 4, wall);
          pa(g, `M-28 ${-18 - tall}Q-12 ${-26 - tall} 0 ${-48 - tall}Q12 ${-26 - tall} 28 ${-18 - tall}Q0 ${-10 - tall}-28 ${-18 - tall}Z`, roof);
          flat();
          rr(g, -6, -10, 12, 16, 6, door);
          for (const x of [-13, 13]) rr(g, x - 3.500, -12, 7, 8, 2, '#ffe9a8', ink, 1.5);
          extra?.();
        }),
      );
    };
    home('teapot', 0.6, '#f3a3ad', '#e98592', '#4aa3a8');
    home('shroom', 0.6, '#fff2dc', '#7fa8d6', '#f2b84b');
    home('hull', 0.6, '#fff4e6', '#3f8fa8', '#e8566f');
    home('lamp', 0.55, '#f4e6cf', '#5f7199', '#4c5a78', 6);
    home('cocoon', 0.55, '#efe4fa', '#ffffff', '#b79ad6', 6);
    home('cot1', 0.95, '#fff4dc', '#7aa860', '#c98a55');
    home('strum', 0.62, '#e0a05a', '#c47a3c', '#7a4c30');
    home('snap', 0.62, '#fff4e0', '#4f9a94', '#e8705f');
    home('wagon', 0.62, '#fff3dc', '#5fa39a', '#d9604c');
    home('bank', 0.75, '#fbf6ee', '#f3a9a0', '#3f5486', 4);
    home('gift', 0.7, '#fff3df', '#8fd0bd', '#f0708c', 4);
    home('salon', 0.85, '#ffe3e8', '#b4583a', '#4aa3a8', 4);
    home('cot2', 0.95, '#fff4dc', '#d98a4a', '#5f8fae');
    home('home', 1.15, '#fff1d8', '#3f8f95', '#e0604f');
    home('poppy', 1.05, '#fff0cf', '#e0a052', '#6fae72');
    home('tumble', 1.05, '#f3e3bd', '#7c9a5c', '#c9705a');
    home('basil', 1.05, '#fdf3e2', '#c96a8a', '#4f8fae');
    home('dome', 1.15, '#e9e2f4', '#4c5f9f', '#4c5f9f', 2, () => at(g, 0, -34, 0.42, () => ICON.star(g)));
    home('bram', 1.05, '#eef3f5', '#3f6f94', '#ffcf4a');
    home('work', 1.2, '#e9c795', '#5f8fae', '#7a4c30', 0, () => at(g, 0, -30, 0.5, () => ICON['t-axe'](g)));
    home('tailor', 1.2, '#f3dcec', '#9a6ab8', '#c8506a', 8, () => at(g, 0, -34, 0.5, () => ICON.shirt(g)));
    home('post', 1.2, '#fffaf0', '#e0705a', '#3f78a8', 12, () => at(g, 0, -34, 0.44, () => ICON['m-letter'](g)));
    // the cafe is a kettle, here as in the town
    const K = World.PLACES.cafe;
    add(K[1] + 1, () =>
      at(g, X(K[0]), Y(K[1]), 1.9, () => {
        line(g, 'M20-20C38-26 38 0 21-3', '#26838b', 5);
        lift(4, 7);
        pa(g, 'M-18-4L-35-25L-29-28L-14-16Z', '#fffaf0');
        pa(g, 'M-22-22H22C27 0 20 7 0 7C-20 7-27 0-22-22Z', '#fffaf0');
        pa(g, 'M-27-18Q-24-42 0-44Q24-42 27-18Q14-11 0-15Q-14-11-27-18Z', '#d93b56');
        flat();
        el(g, 0, -46, 4, 4, '#ffcf4a', '#b9822e', 1.6);
        rr(g, 3, -11, 11, 17, 5.5, '#26838b');
        rr(g, -16, -10, 14, 10, 2, '#ffe9a8', ink, 1.5);
      }),
    );
    const L = World.PLACES.light;
    add(L[1] + 1, () =>
      at(g, X(L[0]) - 4, Y(L[1]), 1.8, () => {
        glow(g, 0, -62, 34, '#ffe27a', 0.8);
        lift(4, 7);
        pa(g, 'M-12 4L-8-52H8L12 4Z', '#fffaf0');
        flat();
        pa(g, 'M-9.400-34H9.400L10.400-20H-10.400ZM-11.200-8H11.200L12 4H-12Z', '#e8566f');
        rr(g, -7, -66, 14, 14, 3, '#ffe58f', ink, 2);
        pa(g, 'M-10-65Q0-80 10-65Z', '#e8566f');
      }),
    );
    const B = World.PLACES.board;
    add(B[1], () =>
      at(g, X(B[0]), Y(B[1]), 1.4, () => {
        line(g, 'M-9 4V-12M9 4V-12', W, 4);
        lift(3, 5);
        rr(g, -15, -26, 30, 19, 3, '#d99a55', W, 2);
        flat();
        rr(g, -10, -22, 8, 10, 1, '#fffdf6');
        rr(g, 1, -22, 9, 7, 1, '#ffd9e0');
      }),
    );
    // the fountain
    add(5.4, () => {
      el(g, X(0), Y(5.4), 19, 14, '#d9d2c6', '#8f8a90', 2.5);
      el(g, X(0), Y(5.4), 12, 8, sc.sea[0]);
    });
    list.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]());
    // Oom, who looks like an islet
    at(g, X(-7), Y(-33), 1.25, () => {
      pa(g, 'M-78 6Q0 28 78 6Q60 24 0 24Q-60 24-78 6Z', '#ffffffa0');
      lift(4, 8);
      pa(g, 'M-68 8C-52-22-26-34 0-34C28-34 54-20 68 8Q0 22-68 8Z', sc.grass[0]);
      flat();
      line(g, 'M4-30V-58', W, 6);
      lift(3, 5);
      for (const [x, y, r] of [[-12, -62, 17], [20, -62, 16], [4, -76, 20]]) el(g, x, y, r, r * 0.92, sc.tree[1]);
      flat();
      el(g, -2, -80, 9, 7, '#ffffff38');
      line(g, 'M-34-6Q-26 0-18-6M12-6Q20 0 28-6', mix(sc.grass[1], '#1f4657', 0.45), 3);
    });
    // a small boat, gulls
    at(g, X(6), Y(-33.5), 1.5, () => {
      lift(2, 4);
      pa(g, 'M2-15L13 0H2ZM-1-12L-9 0H-1Z', '#fffdf6');
      pa(g, 'M-14 3H15L9 11H-9Z', '#e0705a');
      flat();
    });
    gull(g, X(16), Y(-37));
    gull(g, X(19), Y(-35.6));
    gull(g, X(-22), Y(-37));
    // town projects: a small round picture with three marks that fill, one for each stage
    for (const p of PROJECTS) {
      const n = S.town[p.id] || 0,
        [x, z] = MAPPED[p.id] || Projects.SITES[p.id].mid;
      if (!n && !Projects.opened(p.id)) continue;
      lift(3, 5);
      el(g, X(x), Y(z), 31, 31, n > 2 ? '#ffcf4a' : '#fffdf6');
      flat();
      at(g, X(x), Y(z), 1.06, () => ICON['p-' + p.id](g));
      g.lineWidth = 6;
      for (let i = 0; i < 3; i++) {
        g.strokeStyle = i < n ? (n > 2 ? '#e08a1c' : '#3f9f6a') : '#d9ceb4';
        g.beginPath();
        g.arc(X(x), Y(z), 28, -Math.PI / 2 + 0.16 + (i * TAU) / 3, -Math.PI / 2 - 0.16 + ((i + 1) * TAU) / 3);
        g.stroke();
      }
    }
    // faces: who is where today
    const head = (id, x, z, r, col) => {
      const point = points?.get(id), cx = Math.max(r+2,Math.min(w-r-2,point ? point[0]*w : X(x))), cy = Math.max(r+2,Math.min(h-r-2,point ? point[1]*h : Y(z))),
        M = g.getTransform(),
        face = (pic, late) => {
          g.save();
          g.setTransform(M);
          late || lift(3, 6);
          el(g, cx, cy, r, r, col);
          flat();
          g.beginPath();
          g.arc(cx, cy, r - 4, 0, TAU);
          g.fillStyle = '#fffdf6';
          g.fill();
          g.clip();
          if (pic) g.drawImage(pic, cx - r * 1.15, cy - r * 1.1, r * 2.3, r * 2.3);
          g.restore();
        };
      face(null); // the portrait may come a moment later
      Pics.when('folk', id, c, (pic) => face(pic, true));
    };
    for (const b of folk) if (b.r) head(b.r.id, b.x, b.z, 27, S.errand?.who === b.r.id && !S.errand.done ? '#ffcf4a' : '#fffdf6');
    if (you) head('you', you.x, you.z, 31, '#d93b56');
  };
}
