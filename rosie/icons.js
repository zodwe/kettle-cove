// Flat icons for buttons and keepsakes, and the tablecloth colours.
const INK = '#40384a';
const _p = new Map();
const P = (d) => {
  let p = _p.get(d);
  if (!p) _p.set(d, (p = new Path2D(d)));
  return p;
};
const pa = (g, d, f, s, w = 1.5) => {
  const p = P(d);
  if (f) {
    g.fillStyle = f;
    g.fill(p);
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = w;
    g.stroke(p);
  }
};
const el = (g, x, y, rx, ry, f, s, w = 1.5, r = 0) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry ?? rx, r, 0, TAU);
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = w;
    g.stroke();
  }
};
const rr = (g, x, y, w, h, r, f, s, lw = 1.5) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = lw;
    g.stroke();
  }
};
const at = (g, x, y, s, fn, r = 0) => {
  g.save();
  g.translate(x, y);
  if (r) g.rotate(r);
  if (typeof s === 'number') g.scale(s, s);
  else g.scale(s[0], s[1]);
  fn();
  g.restore();
};
const glow = (g, x, y, r, c, a) => {
  const l = g.createRadialGradient(x, y, 0, x, y, r);
  l.addColorStop(
    0,
    c +
      Math.round(a * 255)
        .toString(16)
        .padStart(2, '0'),
  );
  l.addColorStop(1, c + '00');
  g.fillStyle = l;
  g.fillRect(x - r, y - r, r * 2, r * 2);
};

const LOOK = { hat: 'kerchief', top: 'teal', feet: null, back: null, face: null, me: null, season: 0 },
  SLOTS = { hat: 'Hats', top: 'Outfits', feet: 'Shoes', back: 'Bags', face: 'Face' }, // where clothes go; the last three may stay empty
  // how a piece of clothing is best seen: turn, height looked at, how far above that the camera is, distance
  POSED = { hat: [-0.35, 1.36, 0.35, 3.5], top: [-0.3, 0.72, 0.3, 3.2], feet: [-0.55, 0.17, 0.42, 1.75], back: [Math.PI - 0.6, 0.72, 0.4, 3.7], face: [-0.32, 1.12, 0.1, 2.9] };
// put on what the saved game says
const wearNow = (S) => {
  for (const k in SLOTS) LOOK[k] = S[k] || null;
  if (Night.bare) LOOK.hat = LOOK.back = LOOK.face = null; // asleep
  LOOK.me = S.me;
};
function face(g, y, sp, o = {}) {
  g.strokeStyle = INK;
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    if (o.blink) {
      g.lineWidth = 1.7;
      g.beginPath();
      g.arc(s * sp, y - 1.2, 2.8, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
    } else el(g, s * sp, y, 2.2, 2.9, INK);
    el(g, s * (sp + 4.2), y + 4.4, 2.6, 1.6, '#f7889a99');
  }
}
const FIND = {
  f0(g) {
    pa(g, 'M0 14C-18 8-16-12 0-14C16-12 18 8 0 14Z', '#ffb7c6', '#b35a76');
    pa(g, 'M0 13L-9-9M0 13V-13M0 13L9-9', null, '#d97f98', 1.8);
  },
  f1(g) {
    at(
      g,
      0,
      0,
      1,
      () => {
        rr(g, -6, -9, 12, 24, 5, '#a9e0cf', '#3f8a78');
        rr(g, -3, -15, 6, 7, 1.5, '#a9e0cf', '#3f8a78');
        rr(g, -3, -18, 6, 5, 1.5, '#c98a55', '#7a4c30');
        rr(g, -3, -4, 6, 13, 2, '#fff6dc', '#b9a27a', 1.2);
      },
      0.6,
    );
  },
  f2(g) {
    el(g, 0, 2, 14, 11, '#cfd6dc', '#6f7f90');
    for (const [x, y] of [
      [-6, -1],
      [2, -4],
      [7, 3],
      [-2, 6],
      [-9, 5],
    ])
      el(g, x, y, 1.8, 1.4, '#7f92a8');
    face(g, 1, 4, { blink: 1 }, 0);
  },
  f3(g) {
    pa(g, 'M0-16C4-6 5-6 16-5C8 2 7 3 10 14C2 8-2 8-10 14C-7 3-8 2-16-5C-5-6-4-6 0-16Z', '#ff9d5c', '#b85632');
    face(g, 0, 3.6, { blink: 1 }, 0);
  },
  f4(g) {
    pa(g, 'M-11 6C-16-4-6-14 3-12C14-11 15 2 8 9C2 14-8 13-11 6Z', '#7fdcc4cc', '#3f9a88');
    pa(g, 'M-6 1C-7-5-2-8 2-8', null, '#fff', 2.4);
  },
  f5(g) {
    pa(g, 'M0-16V4', null, '#7a4c30', 2);
    pa(g, 'M2-15L13 1H2Z', '#fff', '#8aa3b8');
    pa(g, 'M-2-11L-10 1H-2Z', '#ffd24d', '#b9822e');
    pa(g, 'M-15 4H15L9 13H-9Z', '#e8566f', '#8c2f45');
  },
  f6(g) {
    pa(g, 'M-9-2C-10 9-3 14 0 16C3 14 10 9 9-2Z', '#d99a55', '#7a4c2c');
    pa(g, 'M-12-1C-13-14 13-14 12-1Q0 3-12-1Z', '#8f6440', '#5c3c2a');
    pa(g, 'M0-10V-16', null, '#5c3c2a', 2.6);
    face(g, 5, 3.4, {}, 0);
  },
  f7(g) {
    el(g, 0, 0, 13, 13, '#e9b94a', '#8c6420');
    el(g, 0, 0, 9, 9, null, '#b98a30', 1.6);
    for (const [x, y] of [
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3],
    ])
      el(g, x, y, 1.6, 1.6, '#7a5518');
  },
  f8(g) {
    pa(g, 'M0-16C14-8 14 6 0 11C-14 6-14-8 0-16Z', '#ffb02e', '#b8661c');
    pa(g, 'M0-10V17M0-2L6-6M0-2L-6-6M0 5L6 1M0 5L-6 1', null, '#b8661c', 1.5);
  },
  f9(g) {
    pa(g, 'M-12 7C-7 3-9-12 0-13C9-12 7 3 12 7Z', '#d6f1ff', '#6fa6cc');
    pa(g, 'M-5 1C-4-5-3-9 0-10', null, '#fff', 2.4);
    el(g, 0, 10, 3, 3, '#8fc4e6', '#6fa6cc');
    el(g, 0, -15, 2.6, 2.6, null, '#6fa6cc', 1.8);
  },
  f10(g) {
    pa(g, 'M-8 6V-6C-8-16 7-16 7-6V-2C10-8 16-3 12 2L7 8V6Z', '#5fa8dc', '#2f6795');
    rr(g, -10, 5, 19, 8, 3, '#fff', '#8aa3b8');
    pa(g, 'M-3-7L2-2M2-7L-3-2', null, '#fff', 1.8);
  },
  f11(g) {
    glow(g, 0, 0, 22, '#ffe58f', 0.7);
    pa(g, 'M0-15C3-5 5-4 15-4C7 3 6 4 9 14C1 8-1 8-9 14C-6 4-7 3-15-4C-5-4-3-5 0-15Z', '#ffe066', '#c9962e');
    face(g, 0, 3.4, {}, 0);
  },
};
const ICON = {
  bin(g) {
    pa(g, 'M-10-5H10L8 14H-8Z', '#7fb9b3', '#1f4657', 2);
    rr(g, -13, -10, 26, 5.500, 2.6, '#6aa8a2', '#1f4657', 2);
    pa(g, 'M-3-10V-14H3V-10', null, '#1f4657', 2.2);
    pa(g, 'M-4 0V9M4 0V9', null, '#1f4657', 2.4);
  },
  blanket(g) {
    // folded twice, with patches
    rr(g, -14, 3, 28, 9, 4, '#fff3dc', '#1f4657', 2);
    rr(g, -14, -4, 28, 9, 4, '#7fb7c0', '#1f4657', 2);
    rr(g, -14, -11, 28, 9, 4, '#ff9f8a', '#1f4657', 2);
    for (const [x, y, c] of [[-7, -6.5, '#ffd98a'], [3, -6.5, '#fff3dc'], [-2, 0.5, '#ffd98a'], [8, 0.5, '#fff3dc'], [-7, 7.5, '#ff9f8a'], [3, 7.5, '#7fb7c0']]) rr(g, x - 2.5, y - 2.5, 5, 5, 1.4, c);
  },
  can(g) {
    pa(g, 'M5-6C16-10 17 6 6 7', null, '#1f4657', 3.4);
    pa(g, 'M-7 5L-15-4L-12-6L-5 0Z', '#5fb6c4', '#1f4657', 2);
    pa(g, 'M-18-3L-11-9', null, '#1f4657', 3.4);
    rr(g, -8, -6, 15, 18, 4, '#5fb6c4', '#1f4657', 2);
    pa(g, 'M-17 2V6M-13 4V9', null, '#69c8f2', 3);
  },
  sofa(g) {
    pa(g, 'M-11 9V14M11 9V14', null, '#7f5230', 3.4);
    rr(g, -12, -11, 24, 16, 7, '#ee7f6c', '#8c3530', 2);
    rr(g, -9, -1, 18, 8, 3, '#ffb59e', '#8c3530', 2);
    rr(g, -16, -3, 8, 14, 4, '#ee7f6c', '#8c3530', 2);
    rr(g, 8, -3, 8, 14, 4, '#ee7f6c', '#8c3530', 2);
  },
  paint(g) {
    pa(g, 'M4-8H13V-1H-1V5', null, '#1f4657', 3);
    rr(g, -14, -14, 20, 11, 4, '#ee7f6c', '#8c3530', 2);
    rr(g, -4, 4, 6, 12, 3, '#ffcf5c', '#7f5230', 2);
  },
  turn(g) {
    pa(g, 'M10-6A12 12 0 1 0 12 3', null, '#1f4657', 4);
    pa(g, 'M13-14V-3H2Z', '#1f4657', '#1f4657', 1.6);
  },
  crate(g) {
    rr(g, -13, -3, 26, 16, 3, '#dba46a', '#7f5230', 2);
    pa(g, 'M-13-3L-17-9M13-3L17-9M-4 5H4', null, '#7f5230', 2.6);
    pa(g, 'M0-16V-5M-5-9L0-4L5-9', null, '#1f4657', 3.2);
  },
  plus(g) {
    pa(g, 'M0-10V10M-10 0H10', null, '#1f4657', 5);
  },
  minus(g) {
    pa(g, 'M-10 0H10', null, '#1f4657', 5);
  },
  left(g) {
    pa(g, 'M5-10L-5 0L5 10', null, '#1f4657', 5);
  },
  right(g) {
    pa(g, 'M-5-10L5 0L-5 10', null, '#1f4657', 5);
  },
  coin(g) {
    el(g, 0, 0, 13, 13, '#ffcf4a', '#b9822e', 2);
    el(g, 0, 0, 9.4, 9.4, '#ffe08a');
    // a teacup, stamped into the gold
    pa(g, 'M4-2.500Q9-3.500 8.200 0.200Q7.300 3 3.200 2.600', null, '#c98f2e', 1.7);
    pa(g, 'M-6.500-4.200H5Q5 4.200 0.800 4.600H-2.300Q-6.500 4.200-6.500-4.200ZM-6 6.300H4.500V7.300H-6Z', '#c98f2e');
  },
  ...Object.fromEntries([['#d98f6b', '#b56a4c', '#7d4630'], ['#ffffff', '#f3a9a0', '#5b86c4'], ['#dbe4ea', '#a9bac6', '#6f8794'], ['#ffd24d', '#eda83a', '#a8761e']].map(([c, d, l], i) => ['pig' + i, (g) => {
    pa(g, 'M12 3Q19 2 17-3', null, l, 2.4);
    rr(g, -10, 6, 6, 9, 2.5, d, l, 1.8);
    rr(g, 4, 6, 6, 9, 2.5, d, l, 1.8);
    el(g, 1, 1, 14.5, 11.5, c, l, 2);
    pa(g, 'M-9-8L-10-15L-3-11Z', d, l, 1.8);
    el(g, -13.500, 2, 4, 5, d, l, 1.8);
    el(g, -14.500, 2, 0.900, 1.600, l);
    el(g, -7, -2.500, 1.500, 2, '#4a3440');
    rr(g, 0, -11.500, 8, 2.600, 1.300, '#5a4148');
    if (i === 1) for (const [x, y] of [[5, 0], [5, 5], [2.500, 2.500], [7.500, 2.500]]) el(g, x, y, 1.900, 1.900, l);
    if (i > 1) el(g, 5, -2, 4, 2, '#ffffff99');
    el(g, 4, -16, 4.600, 4.600, '#ffcf4a', '#b9822e', 1.8);
  }])),
  heart(g) {
    pa(g, 'M0 12C-20-1-11-14 0-6C11-14 20-1 0 12Z', '#ff6f86', '#b8364f', 2);
    pa(g, 'M-8-3Q-7-7-4-7', null, '#fff', 2.2);
  },
  parcel(g, gold) {
    rr(g, -14, -8, 28, 21, 3, gold ? '#ffd24d' : '#dba46a', gold ? '#a8761e' : '#7f5230');
    rr(g, -3, -8, 6, 21, 0, gold ? '#fff3b0' : '#ff8b7a');
    pa(g, 'M0-8C-14-20-15-5 0-8C15-5 14-20 0-8Z', gold ? '#fff3b0' : '#ff8b7a', gold ? '#a8761e' : '#a83c3c');
  },
  pot(g) {
    pa(g, 'M-14-4H14V7C14 14-14 14-14 7Z', '#4f86b8', '#2b527c');
    el(g, 0, -4, 14, 4, '#f0566a', '#2b527c');
    pa(g, 'M-14 1H-18M14 1H18', null, '#2b527c', 3.4);
    pa(g, 'M-4-10Q-7-13-4-17M4-10Q1-13 4-17', null, '#b9cbd6', 2);
  },
  book(g) {
    pa(g, 'M0-9Q-8-14-15-10V10Q-8 7 0 12Q8 7 15 10V-10Q8-14 0-9Z', '#fff', '#3f6f86', 2);
    pa(g, 'M0-9V12M-11-5Q-7-7-4-4M-11 1Q-7-1-4 2M11-5Q7-7 4-4', null, '#8fb3c4', 1.6);
  },
  cut(g) {
    pa(g, 'M-3 3L9-15M3 3L-9-15', null, '#6f8794', 4.4);
    pa(g, 'M-3 3L9-15M3 3L-9-15', null, '#dfe9ee', 2);
    for (const s of [-1, 1]) el(g, s * 7, 8, 4.6, 5.2, '#fff6ea', '#e8566f', 3.4);
  },
  dye(g) {
    rr(g, -9, -5, 18, 19, 5, '#f59ab5', '#a8486a', 2);
    rr(g, -4, -14, 8, 9, 2, '#fff6ea', '#a8486a', 2);
    rr(g, -5, 1, 10, 7, 2, '#fff', null);
    pa(g, 'M-2 4.500H3', null, '#4aa3a8', 2.4);
  },
  broom(g) {
    pa(g, 'M9-17L-2 2', null, '#a9714f', 4);
    pa(g, 'M-8 1L4 6L1 17C-5 18-13 14-15 10Z', '#ffcf4a', '#8a5a2a', 2.2);
    pa(g, 'M-6 6L-10 13M-1 8L-4 16', null, '#c98f2e', 1.8);
    pa(g, 'M-7 1L4 6', null, '#e0705a', 3.4);
  },
  full(g) {
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pa(g, `M${x * 15} ${y * 5}V${y * 15}H${x * 5}M${x * 14} ${y * 14}L${x * 6} ${y * 6}`, null, '#2f8fae', 4.5);
  },
  cog(g) {
    const n = 8;
    let d = '';
    for (let i = 0; i < n; i++) for (const [a, r] of [[-0.3, 13], [-0.2, 19], [0.2, 19], [0.3, 13]]) { const q = ((i + a) / n) * Math.PI * 2; d += (d ? 'L' : 'M') + (Math.cos(q) * r).toFixed(1) + ' ' + (Math.sin(q) * r).toFixed(1); }
    pa(g, d + 'Z', '#8fb6c4', '#1f4657', 2.6);
    el(g, 0, 0, 6.5, 6.5, '#fffdf6', '#1f4657', 2.6);
  },
  cal(g) {
    rr(g, -13, -11, 26, 25, 5, '#fffaf0', '#3f6f86', 2);
    pa(g, 'M-13-4V-6Q-13-11-8-11H8Q13-11 13-6V-4Z', '#e8644f', '#3f6f86', 2);
    pa(g, 'M-6-14V-8M6-14V-8', null, '#3f6f86', 2.6);
    for (let i = 0; i < 6; i++) el(g, -7 + (i % 3) * 7, 2 + ((i / 3) | 0) * 7, 2, 2, i === 4 ? '#e8644f' : '#a9c4cf');
  },
  spade(g) {
    pa(g, 'M9-13L-2 0M5-16L13-9', null, '#a9714f', 4);
    pa(g, 'M-6-5L3 4Q0 14-13 14Q-14 1-6-5Z', '#cfdbe2', '#4d7388', 2);
  },
  detector(g) {
    el(g, -7, 11, 10, 4.6, null, '#3f4a5a', 5);
    el(g, -7, 10.500, 10, 4.6, null, '#ffb23d', 2);
    pa(g, 'M-6 9L7-10', null, '#3f4a5a', 5);
    pa(g, 'M-6 9L7-10', null, '#e3e9ee', 2.4);
    rr(g, 2, -17, 13, 10, 3, '#3f4a5a', '#2b3442', 1.6);
    rr(g, 4.500, -14.500, 8, 5, 1.500, '#bff0e2');
    pa(g, 'M8-5Q14-4 15 2', null, '#3f4a5a', 3);
  },
  's-cap'(g) {
    for (let i = 0; i < 12; i++) el(g, Math.cos(i * 0.524) * 12, Math.sin(i * 0.524) * 12, 3.4, 3.4, '#d9604c', '#8a3a34', 1.4);
    el(g, 0, 0, 11, 11, '#e8705f', '#8a3a34', 1.6);
    pa(g, 'M-5 1L-1 5L6-4', null, '#fff3dc', 2.6);
  },
  's-fork'(g) {
    pa(g, 'M-12 14Q-8 0 0-2Q6-4 5-10', null, '#6f8794', 6);
    pa(g, 'M0-8Q0-3 5-4Q11-4 11-10M0-8L-2-15M5-9L5-16M11-10L13-16', null, '#6f8794', 4.4);
    pa(g, 'M-12 14Q-8 0 0-2Q6-4 5-10', null, '#d5dee4', 3);
    pa(g, 'M0-8Q0-3 5-4Q11-4 11-10M0-8L-2-15M5-9L5-16M11-10L13-16', null, '#d5dee4', 2);
  },
  's-spring'(g) {
    for (const [c, w] of [['#6f8794', 5], ['#cfdae0', 2.6]]) pa(g, 'M-9 14Q-14 10 0 9Q14 8 9 5Q-14 7-9 1Q-2-2 9-3Q-14-2-9-8Q0-11 9-11Q-4-10-7-15', null, c, w);
  },
  's-tap'(g) {
    rr(g, -14, -4, 20, 8, 3, '#e0b050', '#8a5f1e', 2);
    pa(g, 'M2-4H8Q14-4 14 3V8H7V4H2Z', '#e0b050', '#8a5f1e', 2);
    rr(g, -4, -11, 4, 8, 1, '#c98a2a', '#8a5f1e', 1.6);
    rr(g, -10, -15, 16, 5, 2.500, '#5b86c4', '#2f5486', 1.8);
    pa(g, 'M10.5 11Q7 16 10.5 17Q14 16 10.5 11Z', '#8fd6ff', '#3f8fc4', 1.4);
  },
  's-lock'(g) {
    pa(g, 'M-7-2V-8Q-7-15 0-15Q7-15 7-8V-2', null, '#5a6f7c', 5);
    pa(g, 'M-7-2V-8Q-7-15 0-15Q7-15 7-8V-2', null, '#cfdae0', 2.4);
    rr(g, -12, -3, 24, 18, 4, '#d98a4a', '#7f4a24', 2);
    el(g, 0, 4, 3, 3, '#5a3520');
    rr(g, -1.500, 4, 3, 7, 1, '#5a3520');
  },
  's-horn'(g) {
    pa(g, 'M-16 5Q-6 2 3-9L10 7Q-2 8-14 12Z', '#e8b440', '#8a5f1e', 2);
    el(g, 7, -1, 4, 9.500, '#ffdf8a', '#8a5f1e', 2, -0.4);
    el(g, -15, 9, 4.500, 5.500, '#4a4050', '#2b2433', 1.8);
  },
  's-can'(g) {
    rr(g, -11, -10, 22, 24, 3, '#dfe7ec', '#5a6f7c', 2);
    rr(g, -11, -5, 22, 14, 0, '#5fa39a', '#5a6f7c', 1.6);
    for (const [x, y] of [[-4, 0], [3, 3], [2, -2]]) el(g, x, y, 3.4, 2.4, '#e8834f', '#a04f2c', 1.2);
    el(g, 0, -10, 11, 3.600, '#f4f8fa', '#5a6f7c', 1.8);
  },
  's-nail'(g) {
    pa(g, 'M-6-10Q2-6-3 0Q-8 6 3 15', null, '#5a6f7c', 6);
    pa(g, 'M-6-10Q2-6-3 0Q-8 6 3 15', null, '#cfdae0', 3);
    pa(g, 'M-13-9L1-15', null, '#5a6f7c', 6);
    pa(g, 'M-13-9L1-15', null, '#e8eef2', 3);
  },
  gem(g) {
    pa(g, 'M-8-10H8L15-1L0 14L-15-1Z', '#8fe0e6', '#2f7f93', 2);
    pa(g, 'M-15-1H15M-8-10L-5-1L0 14L5-1L8-10M-5-1L0-10L5-1', null, '#ffffff', 1.6);
  },
  house(g) {
    rr(g, -11, -3, 22, 16, 2, '#fff8ea', '#3f6f86', 2);
    pa(g, 'M-16-1L0-15L16-1Z', '#e8644f', '#8c3530', 2);
    rr(g, -4, 3, 8, 10, 4, '#3fa0a8', '#2b6670');
  },
  fruit(g) {
    el(g, 0, 3, 12, 11, '#e8453c', '#99282d');
    pa(g, 'M-7 1Q-6-4-2-4', null, '#ffb3a8', 2.4);
    pa(g, 'M0-6Q0-11 3-14', null, '#7f5230', 2.6);
    pa(g, 'M2-9Q8-16 13-10Q8-5 2-9Z', '#74b85a', '#3f7a3f');
  },
  ground(g) {
    rr(g, -5, 0, 10, 13, 5, '#fff3dc', '#8c6a4a', 2);
    pa(g, 'M-15 2Q-13-13 0-13Q13-13 15 2Q0 6-15 2Z', '#e0705a', '#8c3530', 2);
    el(g, -5, -5, 2.6, 2.2, '#fff');
    el(g, 5, -7, 2.2, 1.8, '#fff');
  },
  shell(g) {
    pa(g, 'M0 12L-14-1Q-14-9-8-9Q-5-14 0-13Q5-14 8-9Q14-9 14-1Z', '#ffc4ce', '#b0607a', 2);
    pa(g, 'M0 11V-11M0 11L-8-6M0 11L8-6', null, '#d98aa0', 1.8);
  },
  wood(g) {
    pa(g, 'M-14-3L8-9V7L-10 13Z', '#a9744f', '#6b442c', 2);
    el(g, 9, -1, 6, 8.4, '#f0cf9c', '#6b442c', 2);
    el(g, 9, -1, 2.6, 4, null, '#b98552', 1.6);
  },
  fish(g) {
    pa(g, 'M6 0L15-8Q12 0 15 8Z', '#4f8fc0', '#2b527c', 2);
    el(g, -3, 0, 12, 8, '#7fc3e0', '#2b527c', 2);
    el(g, -9, -2, 1.7, 1.7, '#1f4657');
    pa(g, 'M-2-4Q1 0-2 4', null, '#2b527c', 1.6);
  },
  wave(g) {
    for (const y of [-7, 1, 9]) pa(g, `M-15 ${y}Q-10 ${y - 7}-5 ${y}T5 ${y}T15 ${y}`, null, '#3f9fc0', 3.2);
  },
  reed(g) {
    pa(g, 'M-6 15V-4M3 15V-8M10 15V2', null, '#4f9a5a', 2.8);
    for (const [x, y] of [[-6, -8], [3, -11], [10, -1]]) el(g, x, y, 2.8, 5.4, '#a06d3e');
  },
  dots(g) {
    for (const i of [-1, 0, 1]) el(g, i * 9.5, 0, 3.8, 3.8, '#d93b56');
  },
};
const Pics = {
  // a sample of wallpaper or floor
  swatch(g, kind, id) {
    const c = (kind === 'wall' ? WALLS : FLOORS).find((c) => c.id === id);
    g.save();
    g.beginPath();
    g.roundRect(-17, -17, 34, 34, 6);
    g.clip();
    if (kind === 'wall') Papers.sample(g, c);
    else Floors.picture(g, c, 34);
    g.restore();
  },
  // little portraits of the 3D models, rendered once each and kept
  c: {},
  key: (kind, id) => kind + (kind === 'diner' ? [id.sp, id.col, id.acc, id.ac].join('/') : id) + (kind === 'wear' ? LOOK.me : id === 'you' ? Object.values(LOOK).join() : kind === 'decor' ? LOOK.season || 0 : ''),
  // at once, however long it takes
  get(kind, id) {
    const key = this.key(kind, id);
    return this.c[key] || this.shoot(key, this.model(kind, id));
  },
  // A page full of new portraits would hold up everything for a second or more on a phone. So whoever asks this way gets each as soon as it is
  // done, one or two between every two pictures: fn(portrait, late). e: the canvas it is for; what is on the page goes first.
  atOnce: location.hash === '#test', // the picture scripts look right away
  wait: [], // { kind, id, e, fn }
  known: new WeakSet(), // materials whose programs are ready
  when(kind, id, e, fn) {
    const c = this.c[this.key(kind, id)] || (this.atOnce && this.get(kind, id));
    if (c) return fn(c, false);
    this.wait.push({ kind, id, e, fn });
    if (!this.busy) (this.busy = true), requestAnimationFrame(() => this.next());
  },
  async next() {
    const end = performance.now() + 6;
    try {
      do {
        const i = Math.max(0, this.wait.findIndex((w) => w.e.isConnected)),
          [w] = this.wait.splice(i, 1),
          key = this.key(w.kind, w.id);
        if (!this.c[key]) {
          this.studio();
          const m = this.model(w.kind, w.id),
            fresh = [];
          m.o.traverse((q) => q.material && !this.known.has(q.material) && fresh.push(q.material));
          if (fresh.length) {
            // a new kind of surface: its program is made on another thread where the phone can
            await Promise.race([this.R.compileAsync(m.o, this.C, this.S), new Promise((ok) => setTimeout(ok, 3000))]);
            for (const q of fresh) this.known.add(q);
          }
          this.shoot(key, m);
        }
        w.fn(this.c[key], true);
      } while (this.wait.length && performance.now() < end);
    } finally {
      // one that fails must not keep the others waiting
      this.busy = this.wait.length > 0;
      if (this.busy) requestAnimationFrame(() => this.next());
    }
  },
  studio() {
    if (!this.R) {
      this.R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      const mine = this.R;
      mine.domElement.addEventListener('webglcontextlost', () => this.R === mine && (this.R = null)); // the next portrait starts over
      mine.setPixelRatio(1);
      mine.debug.checkShaderErrors = this.atOnce; // asking would mean waiting for the graphics chip
      this.known = new WeakSet();
      this.R.setSize(256, 256, false);
      this.S = new THREE.Scene();
      const s = new THREE.DirectionalLight('#fff2dc', 2.7);
      s.position.set(-1.5, 2.5, 2.5);
      this.S.add(s, new THREE.HemisphereLight('#dcefff', '#e0c8b0', 2));
      this.C = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
    }
  },
  // what is in the picture, and how it is looked at: { o, look }
  model(kind, id) {
    let o, look;
    if (kind === 'site') ({ o, look } = Projects.model(id)); // a town project at a stage
    else if (kind === 'pet') ({ o, look } = Pets.model(id));
    else if (kind === 'outfit') {
      const [pet, hat, neck] = id.split('.');
      ({ o, look } = Pets.model(pet, {hat, neck}));
    }
    else if (kind === 'decor') ({ o, look } = Decor.pic(id));
    else if (kind === 'gift') ({ o, look } = Bond.pic(id));
    else if (kind === 'care') ({ o, look } = Care.pic(id));
    else if (kind === 'gem') ({ o, look } = Treasure.pic(id));
    else if (kind === 'me' || kind === 'look' || kind === 'tail') {
      // one more way for you to look, in the mirror
      o = FOLK3.you({ hat: null, face: null, back: null, me: id });
      animate(o, 2.2, {});
      o = o.g;
      o.rotation.y = /pony|bun/.test(id) ? -0.75 : -0.35;
      if (kind === 'look') o.rotation.y = -0.12;
      if (kind === 'tail') o.rotation.y = 2.35;
      look = kind === 'tail' ? [0.57, -0.12, 3.9] : kind === 'look' ? [1.22, 0.05, 2.2] : /rabbit|cloud|bun|spiky/.test(id) ? [1.42, 0.12, 4.65] : /long|braid/.test(id) ? [1.13, 0.2, 4.1] : [1.27, 0.25, 3.7];
    } else if (kind === 'food') {
      // every dish seen from the same side and as big as the picture allows: the four edges of its shape, seen from 30 degrees above
      o = food3(id);
      const T = 0.2, // half the picture at a distance of 1, with a little air
        [up, off] = [0.5, 0.866];
      let l = -9, r = -9, t = -9, d = -9;
      o.traverse((q) => {
        const P = q.geometry?.attributes.position.array;
        for (let i = 0; P && i < P.length; i += 3) {
          const x = P[i],
            y = P[i + 1] * off - P[i + 2] * up,
            near = (P[i + 1] * up + P[i + 2] * off) * T;
          (l = Math.max(l, near - x)), (r = Math.max(r, near + x)), (t = Math.max(t, near + y)), (d = Math.max(d, near - y));
        }
      });
      const far = Math.max(l + r, t + d) / 2 / T,
        mid = (t - d) / 2;
      o.position.set((l - r) / 2, -mid * off, mid * up);
      look = [0, far * up, far * off];
    } else if (kind === 'bench') {
      // a short piece of counter
      o = Counters.sample(id);
      o.rotation.y = -0.5;
      look = [0.46, 2.5, 5.7];
    } else if (kind === 'kit') {
      // something that stands on the counter, in its colour
      const [w, tint] = id.split('.'),
        stove = Kitchen.BY[w].kit === 'stove';
      o = new THREE.Group();
      const u = Kitchen.unit(w, tint);
      o.add(u.g);
      if (Kitchen.PIC[Kitchen.BY[w].kit]) u.g.position.x = Kitchen.PIC[Kitchen.BY[w].kit];
      o.rotation.y = -0.28;
      look = stove ? [-0.28, 1.1, 3.6] : [/toaster|jar/.test(w) ? 0.24 : 0.33, 0.6, /toaster|jar1|kettle/.test(w) ? 1.75 : 2.1];
    } else if (kind === 'fish') {
      o = fish3(id);
      o.position.x = 0.07;
      look = [0, 0.3, 3.55];
    } else if (kind === 'tset' || kind === 'cset' || kind === 'seats') ({ o, look } = Furnish.pic(kind, id));
    else if (kind === 'cloth') {
      o = World.table(id);
      look = [0.55, 1.6, 4.2];
    } else {
      const who = kind === 'staff' ? STAFF.find((s) => s.id === id).look : id,
        slot = kind === 'wear' && CLOTHES.find((c) => c.id === id).slot,
        r = slot ? FOLK3.you({ hat: 'kerchief', top: 'teal', feet: null, back: null, face: null, [slot]: id }) : person3(who);
      animate(r, 2.2, {});
      o = r.g;
      o.rotation.y = slot ? POSED[slot][0] : -0.25;
      look = slot ? POSED[slot].slice(1) : r.pic;
    }
    return { o, look };
  },
  shoot(key, { o, look }) {
    this.studio();
    const N = 256,
      f = U.uFocus.value.clone(),
      b = U.uBend.value,
      sn = U.uSnow.value,
      st = U.uStrew.value.w,
      cz = U.uCut.value.z,
      mo = U.uMoon.value.w;
    U.uFocus.value.set(0, 0, 0);
    U.uBend.value = U.uSnow.value = U.uStrew.value.w = U.uCut.value.z = U.uMoon.value.w = 0; // pictures drawn at night look as by day
    this.S.add(o);
    this.C.position.set(0, look[0] + look[1], look[2]);
    this.C.lookAt(0, look[0], 0);
    this.R.render(this.S, this.C);
    this.S.remove(o);
    o.traverse((q) => (q.skeleton ? q.skeleton.dispose() : q.geometry && !q.userData.keep && q.geometry.dispose())); // shared shapes are simply sent again
    U.uFocus.value.copy(f);
    U.uBend.value = b;
    U.uSnow.value = sn;
    U.uStrew.value.w = st;
    U.uCut.value.z = cz;
    U.uMoon.value.w = mo;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    c.getContext('2d').drawImage(this.R.domElement, 0, 0);
    // the oldest ones make room (a tablet has little memory for canvases) and are drawn again when asked for
    const old = Object.keys(this.c);
    if (old.length >= 240) (this.c[old[0]].width = 0), delete this.c[old[0]];
    return (this.c[key] = c);
  },
};
const noFade = matchMedia('(prefers-reduced-motion:reduce)');
function icon(kind, id, size = 44, extra) {
  const c = document.createElement('canvas'),
    d = Math.min(3, devicePixelRatio || 1) * 1.2;
  if (kind === 'icon' && id.startsWith('u-') && Kitchen.BY[id.slice(2)]) [kind, id] = ['kit', id.slice(2)];
  c.width = c.height = Math.round(size * d);
  c.style.width = c.style.height = size + 'px';
  c.setAttribute('aria-hidden', 'true');
  const g = c.getContext('2d');
  if (kind !== 'find' && kind !== 'icon' && kind !== 'wall' && kind !== 'floor') {
    Pics.when(kind, id, c, (pic, late) => {
      g.imageSmoothingQuality = 'high';
      g.drawImage(pic, 0, 0, c.width, c.height);
      if (late && c.isConnected && !noFade.matches) c.animate({ opacity: [0, getComputedStyle(c).opacity] }, 180);
    });
    return c;
  }
  g.lineJoin = g.lineCap = 'round';
  g.scale((size * d) / 44, (size * d) / 44);
  g.translate(22, 22);
  if (kind === 'wall' || kind === 'floor') return Pics.swatch(g, kind, id), c;
  const draw = ({ find: FIND, icon: ICON })[kind][id];
  draw ? draw(g, extra) : console.error('no picture', kind, id); // a missing picture never stops a page
  return c;
}
const RUGS = {
  none: null,
  plain: ['#fffaf0', '#8c5a44'],
  blush: ['#fff1eb','#f17397'],
  gingham: ['#fffaf0', '#e8566f'],
  sea: ['#7fd0d6', '#2b6a8c'],
  moss: ['#b8dc8a', '#5c8a4a'],
  moon: ['#4b5fc4', '#ffe58f'],
};
