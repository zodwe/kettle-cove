// Who you are: skin, hair, eyes, ears and marks. S.me keeps it as one short string (see Me.read), so that it can be part of a cache key.
// Me.hair paints the hair on the head joint; models.js calls it. The screen itself is in game.js (mirror).
const Me = (() => {
  const { onHead, smoothBall } = HEAD;
  const SKIN = ['#fde3cf', '#f6cba6', '#e8b184', '#cf9062', '#a86b45', '#7c4a31', '#5a3526', '#bfe0c2', '#cbc8f0'],
    COLOUR = ['#6a463a', '#35303a', '#a9683f', '#d9a05b', '#f3d692', '#cf5a3c', '#ece7f0', '#f59ab5', '#6fb6c9', '#9a86d8', '#7fae6a'],
    EYES = ['#a8643f', '#4f79b8', '#5e9a5a', '#8a64b5', '#3b4654', '#d0922f'],
    HAIR = Hair.STYLES,
    LOOKS = Hair.TYPES, // shapes of eyes
    EARS = ['none', 'cat', 'bear', 'rabbit', 'fox'],
    TAILS = ['none', 'cat', 'fox', 'bear', 'rabbit', 'squirrel', 'mouse', 'dragon'],
    MARKS = { l: 'Lashes', f: 'Freckles', r: 'Rosy', t: 'Moustache', b: 'Beard' };
  const at = (L, i) => L[i] || L[0];
  // '1.tuft.0.0.none.l.round.fox' : skin, hair, its colour, colour of the eyes, ears, marks, shape of the eyes, tail
  const PLAIN = '1.tuft.0.0.none..round.none';
  const read = (s) => {
    const [skin, hair, colour, eyes, ears, marks, look, tail] = (s || PLAIN).split('.');
    return { skin: +skin || 0, hair: HAIR.includes(hair) ? hair : 'tuft', colour: +colour || 0, eyes: +eyes || 0, ears: EARS.includes(ears) ? ears : 'none', marks: marks || '', look: LOOKS.includes(look) ? look : 'round', tail: TAILS.includes(tail) ? tail : EARS.includes(ears) ? ears : 'none' }; // tails used to come with the ears
  };
  const write = (m) => [m.skin, m.hair, m.colour, m.eyes, m.ears, m.marks, m.look, m.tail].join('.');
  const any = (n) => (Math.random() * n) | 0;
  const surprise = () => {
    const ears = Math.random() < 0.6 ? 'none' : EARS[1 + any(4)];
    return write({ ears, tail: Math.random() < 0.7 ? ears : TAILS[any(TAILS.length)], skin: any(Math.random() < 0.15 ? 9 : 7), hair: HAIR[any(HAIR.length)], colour: any(COLOUR.length), eyes: any(EYES.length), marks: Object.keys(MARKS).filter((k) => Math.random() < (k < 'g' || k > 's' ? 0.12 : 0.35)).join(''), look: LOOKS[any(LOOKS.length)] });
  };
  const colours = (s) => {
    const m = read(s),
      skin = at(SKIN, m.skin),
      hair = at(COLOUR, m.colour);
    return { ...m, skin, hair, style: m.hair, dark: mixc(hair, '#3a2433', 0.28), brow: mixc(hair, '#3a2433', 0.4), eyeType: m.look, eyes: at(EYES, m.eyes), nose: mixc(skin, '#c4584e', 0.26), blush: mixc(skin, '#ff7088', m.marks.includes('r') ? 0.8 : 0.5) };
  };
  const hair = (h, style, c, dark, A, far) => Hair.paint(h, style, c, A, far); // hair.js
  // D: the doll; the ears move like everybody else's. seat: where they come out of a hat (Wear.seat)
  function wild(D, kind, c, dark, seat) {
    const ears = (D, x, y, z, make) => {
      for (const i of [0, 1]) make(D.bone('ear' + i, 'head', ...seat((i ? 1 : -1) * x, y, z)).on('ear' + i), i ? 1 : -1);
    };
    const rose = '#ffb9bd';
    if (kind === 'cat' || kind === 'fox')
      ears(D, 0.29, 0.32, -0.02, (k, s) => {
        const f = kind === 'fox',
          e = smoothBall('foxear', 10, 7, (v) => ((v.x *= 1 - 0.85 * smooth(-0.3, 1, v.y)), (v.z *= 1 - 0.6 * smooth(-0.2, 1, v.y)), v));
        k.push(0, 0, 0, 0, 1, 0, -s * 0.24);
        k.add(e, c, [0, 0.14, 0], [f ? 0.18 : 0.17, f ? 0.27 : 0.2, 0.09]);
        if (f) k.add(e, dark, [0, 0.29, -0.004], [0.08, 0.12, 0.066]);
        k.add(e, f ? '#fff3e2' : rose, [0, 0.12, 0.05], [0.1, f ? 0.17 : 0.13, 0.05]);
        k.pop();
      });
    if (kind === 'bear')
      ears(D, 0.34, 0.34, 0, (k, s) => {
        k.s(c, [s * 0.02, 0.06, 0], [0.15, 0.15, 0.09]);
        k.e(mixc(c, '#ffe2c4', 0.5), [s * 0.02, 0.06, 0.06], [0.092, 0.092, 0.05]);
      });
    if (kind === 'rabbit')
      ears(D, 0.17, 0.38, -0.04, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 0.16);
        k.add(GEO.sph(9, 6), c, [0, 0.27, 0], [0.105, 0.33, 0.07]);
        k.add(GEO.sph(7, 5), rose, [0, 0.27, 0.042], [0.058, 0.25, 0.04]);
        k.pop();
      });
  }
  // tails that stand up go round what you carry: this much further back
  const BULK = { hamper: 0.17, breadbag: 0.16, fishbag: 0.17, turtleshell: 0.1, satchel: 0.08 };
  function tail(D, kind, c, dark, bag) {
    const far = BULK[bag] || 0;
    const T = { to: 'tip', f: (x, y, z) => smooth(0.1, 0.5, Math.hypot(y, z)) };
    if (kind === 'cat' || kind === 'fox') {
      D.bone('tail', 'body', 0, 0.38 - D.o.hip, -0.28 - far * (kind === 'fox' ? 1 : 0.4)).bone('tip', 'tail', 0, 0.12, -0.36);
      const k = D.on('tail', T);
      if (far) k.tube(c, [[0, 0, far], [0, -0.03, far / 2], [0, 0, 0]], kind === 'fox' ? 0.075 : 0.055);
      if (kind === 'fox') {
        k.tube(c, [[0, 0, 0], [0, -0.04, -0.2], [0, 0.06, -0.38]], 0.075);
        k.s(c, [0, 0.13, -0.4], [0.15, 0.26, 0.16], [-0.35, 0, 0]);
        k.s('#fff8ee', [0, 0.35, -0.49], [0.11, 0.15, 0.11], [-0.35, 0, 0]);
      } else k.tube(c, [[0, 0, 0], [0, -0.03, -0.25], [0.02, 0.18, -0.42], [0.02, 0.44, -0.38]], 0.055);
    }
    if (kind === 'rabbit' || kind === 'bear') D.bone('tail', 'body', 0, 0.42 - D.o.hip, -0.33).on('tail').s(kind === 'bear' ? c : '#ffffff', [0, 0, -0.03], 0.115);
    if (kind === 'squirrel') {
      // up along the back, and curled over at the top
      D.bone('tail', 'body', 0, 0.36 - D.o.hip, -0.28 - far).bone('tip', 'tail', 0, 0.5, -0.3);
      const k = D.on('tail', { to: 'tip', f: (x, y) => smooth(0.3, 0.8, y) });
      if (far) k.tube(c, [[0, 0, far], [0, -0.02, far / 2], [0, 0, 0]], 0.08);
      k.s(c, [0, 0.02, -0.12], [0.1, 0.1, 0.14]);
      k.s(c, [0, 0.24, -0.27], [0.16, 0.27, 0.16], [0.2, 0, 0]);
      k.s(c, [0, 0.56, -0.33], [0.19, 0.24, 0.18]);
      k.s(mixc(c, '#ffe9cf', 0.45), [0, 0.72, -0.42], [0.14, 0.13, 0.13]);
    }
    if (kind === 'mouse') D.bone('tail', 'body', 0, 0.36 - D.o.hip, -0.28).bone('tip', 'tail', 0, -0.05, -0.3).on('tail', T).tube('#f0a9b2', [[0, 0, 0], [0, -0.12, -0.2], [0.08, -0.06, -0.42], [-0.02, 0.16, -0.56]], 0.03);
    if (kind === 'dragon') {
      D.bone('tail', 'body', 0, 0.36 - D.o.hip, -0.24).bone('tip', 'tail', 0, -0.1, -0.32);
      const k = D.on('tail', T),
        P = [[0, 0.02, 0], [0, -0.08, -0.22], [0, -0.06, -0.44], [0, 0.1, -0.62]];
      P.slice(0, -1).forEach((p, i) => k.tube('#6fb89a', [p, P[i + 1]], 0.12 - i * 0.032));
      P.slice(0, -1).forEach((p, i) => k.s('#6fb89a', P[i + 1], 0.1 - i * 0.03));
      for (const [y, z, s] of [[0.07, -0.12, 0.055], [0.04, -0.3, 0.05], [0.06, -0.46, 0.04]]) k.add(GEO.cone(5), '#ffd98a', [0, y, z], [s * 0.7, s * 1.7, s], [-0.2, 0, 0]);
      k.add(GEO.cone(4), '#ff9f8a', [0, 0.15, -0.66], [0.1, 0.17, 0.035], [-0.7, 0, 0]);
    }
  }
  // what is drawn on the face
  function marks(h, H, m) {
    if (m.marks.includes('f'))
      for (const s of [-1, 1])
        for (const [y, p] of [[0.2, -0.17], [0.3, -0.25], [0.14, -0.28]]) {
          const q = onHead(H, s * y, p, 0.003);
          h.add(GEO.sph(5, 4), mixc(m.skin, '#a0522e', 0.5), q.p, [0.014, 0.014, 0.008], q.r, 'lit', 0);
        }
    if (m.marks.includes('t')) for (const s of [-1, 1]) h.s(m.dark, [s * 0.07, -0.118, 0.44], [0.088, 0.034, 0.03], [0, s * 0.2, -s * 0.28]);
    if (m.marks.includes('b')) {
      for (const [y, p, r] of [[0, -0.72, 0.13], [0.3, -0.66, 0.12], [-0.3, -0.66, 0.12], [0.6, -0.52, 0.1], [-0.6, -0.52, 0.1], [0.86, -0.32, 0.085], [-0.86, -0.32, 0.085]]) h.s(m.dark, onHead(H, y, p, -0.02).p, [r, r * 0.95, r * 0.75]);
    }
  }
  return { SKIN, COLOUR, EYES, LOOKS, HAIR, EARS, TAILS, MARKS, PLAIN, read, write, surprise, colours, hair, wild, tail, marks };
})();
