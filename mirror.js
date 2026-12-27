// Who you are: skin, hair, eyes, ears and marks. S.me keeps it as one short string (see Me.read), so that it can be part of a cache key.
// Me.hair paints the hair on the head joint; models.js calls it. The screen itself is in game.js (mirror).
const Me = (() => {
  const { onHead, smoothBall } = HEAD;
  const SKIN = ['#fde3cf', '#f6cba6', '#e8b184', '#cf9062', '#a86b45', '#7c4a31', '#5a3526', '#bfe0c2', '#cbc8f0', '#42271f', '#b77c5c', '#f0bd99'],
    COLOUR = ['#6a463a', '#35303a', '#a9683f', '#d9a05b', '#f3d692', '#cf5a3c', '#ece7f0', '#f59ab5', '#6fb6c9', '#9a86d8', '#7fae6a', '#302022', '#914952', '#528c85', '#c9b1a1'],
    EYES = ['#a8643f', '#4f79b8', '#5e9a5a', '#8a64b5', '#3b4654', '#d0922f', '#388e90', '#683f34', '#8298b5'],
    HAIR = Hair.STYLES,
    LOOKS = Hair.TYPES, // shapes of eyes
    EARS = ['none', 'cat', 'bear', 'rabbit', 'fox', 'dog', 'mouse', 'lemur'],
    TAILS = ['none', 'cat', 'fox', 'bear', 'rabbit', 'squirrel', 'mouse', 'dragon', 'dog', 'lemur'],
    MARKS = { l: 'Lashes', f: 'Freckles', r: 'Rosy', t: 'Moustache', b: 'Beard', w: 'Whiskers', h: 'Heart', s: 'Stars' };
  const at = (L, i) => L[i] || L[0];
  // '1.tuft.0.0.none.l.round.fox' : skin, hair, its colour, colour of the eyes, ears, marks, shape of the eyes, tail
  const PLAIN = '1.tuft.0.0.none..round.none';
  const read = (s) => {
    const [skin, hair, colour, eyes, ears, marks, look, tail, fur, plume] = (s || PLAIN).split('.');
    return { fur: COLOUR[fur] ? +fur : -1, plume: COLOUR[plume] ? +plume : -1, skin: +skin || 0, hair: HAIR.includes(hair) ? hair : 'tuft', colour: +colour || 0, eyes: +eyes || 0, ears: EARS.includes(ears) ? ears : 'none', marks: marks || '', look: LOOKS.includes(look) ? look : 'round', tail: TAILS.includes(tail) ? tail : EARS.includes(ears) ? ears : 'none' }; // tails used to come with the ears
  };
  const write = (m) => [m.skin, m.hair, m.colour, m.eyes, m.ears, m.marks, m.look, m.tail, ...(m.fur >= 0 || m.plume >= 0 ? [m.fur ?? -1, m.plume ?? -1] : [])].join('.');
  const any = (n) => (Math.random() * n) | 0;
  const surprise = () => {
    const ears = Math.random() < 0.6 ? 'none' : EARS[1 + any(EARS.length - 1)];
    return write({ ears, tail: Math.random() < 0.7 ? ears : TAILS[any(TAILS.length)], skin: Math.random() < 0.15 ? 7 + any(2) : [0,1,2,3,4,5,6,9,10,11][any(10)], hair: HAIR[any(HAIR.length)], colour: any(COLOUR.length), eyes: any(EYES.length), marks: ['l','r'].filter(() => Math.random() < .27).join('') + ['', '', '', 'f', 'w', 'h', 's', 't', 'b'][any(9)], look: LOOKS[any(LOOKS.length)] });
  };
  const colours = (s) => {
    const m = read(s),
      skin = at(SKIN, m.skin),
      hair = at(COLOUR, m.colour), fur = COLOUR[m.fur] || hair, plume = COLOUR[m.plume] || hair;
    return { ...m, skin, hair, fur, plume, style: m.hair, dark: mixc(hair, '#3a2433', 0.28), brow: mixc(hair, '#3a2433', 0.4), eyeType: m.look, eyes: at(EYES, m.eyes), nose: mixc(skin, '#c4584e', 0.26), blush: mixc(skin, '#ff7088', m.marks.includes('r') ? 0.8 : 0.5) };
  };
  const hair = (h, style, c, dark, A, far) => Hair.paint(h, style, c, A, far); // hair.js
  // D: the doll; the ears move like everybody else's. seat: where they come out of a hat (Wear.seat)
  function wild(D, kind, c, style, seat, hat) {
    const dark = mixc(c, '#392137', 0.36);
    // Root each moving ear in the silhouette of its haircut. Hat shells have their own seats.
    const bare = !hat || ['bow','flower','crown'].includes(hat);
    const cloud = bare && style === 'cloud', twin = bare && style === 'buns';
    const lift = cloud ? 0.205 : twin ? 0.11 : bare && style === 'curls' ? .12 : bare && ['quiff','spiky','pigs'].includes(style) ? 0.062 : 0.018;
    const spread = cloud ? 0.14 : twin ? 0.092 : bare && style === 'curls' ? .078 : 0.018;
    const root = (x, y, z) => seat(x + Math.sign(x) * spread, y + lift, z + (cloud || twin ? 0.16 : 0.072));
    const ears = (D, x, y, z, make) => {
      for (const i of [0, 1]) make(D.bone('ear' + i, 'head', ...root((i ? 1 : -1) * x, y, z)).on('ear' + i), i ? 1 : -1);
    };
    const rose = mixc('#ffb0a4', '#ffe0c5', 0.28);
    if (kind === 'cat' || kind === 'fox')
      ears(D, 0.29, 0.32, -0.02, (k, s) => {
        const f = kind === 'fox',
          e = smoothBall('foxearSoft', 15, 10, (v) => ((v.x *= 1 - 0.85 * smooth(-0.3, 1, v.y)), (v.z *= 1 - 0.6 * smooth(-0.2, 1, v.y)), v));
        k.push(0, 0, 0, 0, 1, 0, -s * 0.24);
        k.add(e, c, [0, 0.14, 0], [f ? 0.195 : 0.18, f ? 0.285 : 0.24, 0.112]);
        k.add(e, mixc(c, '#853740', 0.42), [0, 0.125, 0.057], [0.126, f ? 0.195 : 0.157, 0.068]);
        if (f) k.add(e, dark, [0, 0.29, -0.004], [0.08, 0.12, 0.066]);
        k.add(e, f ? '#fff3e2' : rose, [0, 0.126, 0.083], [0.096, f ? 0.162 : 0.125, 0.051]);
        k.e(mixc(c, '#fff5d5', 0.37), [-s * 0.055, 0.044, 0.1], [0.068, 0.045, 0.036]);
        k.pop();
      });
    if (kind === 'dog')
      ears(D, .396, .26, .018, (k,s) => {
        // A folded edge and a slightly longer left ear.
        k.s(c, [s*.066,.018,0],[.151,.131,.114]);
        k.s(c, [s*.16,-.115,.03],[.137,s<0?.259:.224,.099],[.12,0,s*.3]);
        k.s(mixc(c,'#ffe0b5',.28), [s*.18,-.23,.085],[.098,.091,.052]);
        k.s(dark, [s*.094,-.021,.096],[.034,.089,.021],[0,0,s*.38]);
      });
    if (kind === 'mouse')
      ears(D,.347,.31,.012,(k,s) => {
        k.s(c,[s*.061,.075,0],[.225,.229,.098]);
        k.s(dark,[s*.064,.076,.046],[.181,.186,.075]);
        k.s(rose,[s*.066,.073,.063],[.165,.171,.07]);
        k.e('#ffe1cc',[s*.01,.161,.12],[.042,.027,.014]);
      });
    if (kind === 'lemur')
      ears(D,.392,.205,.015,(k,s) => {
        k.s(c,[s*.077,.038,0],[.157,.168,.12]);
        k.s(mixc(c,'#fff3df',.83),[s*.097,.044,.059],[.15,.165,.092]);
        k.s(mixc(c,'#261d31',.65),[s*.11,.045,.104],[.097,.112,.061]);
        k.s(rose,[s*.102,.022,.125],[.064,.069,.052]);
      });
    if (kind === 'bear')
      ears(D, 0.34, 0.34, 0, (k, s) => {
        k.s(c, [s * 0.02, 0.066, 0], [0.179, 0.176, 0.118]);
        k.s(dark, [s * 0.02, 0.071, 0.067], [0.125, 0.122, 0.067]);
        k.s(mixc(c, '#ffcfbc', 0.73), [s * 0.02, 0.061, 0.087], [0.099, 0.094, 0.056]);
      });
    if (kind === 'rabbit')
      ears(D, 0.17, 0.38, -0.04, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 0.16);
        k.add(GEO.sph(14, 10), c, [0, 0.245, 0], [0.128, 0.34, 0.094]);
        k.s(mixc(c, '#a44f63', 0.45), [0, 0.255, 0.048], [0.087, 0.277, 0.056]);
        k.add(GEO.sph(12, 9), rose, [0, 0.255, 0.075], [0.067, 0.24, 0.038]);
        k.pop();
      });
  }
  // tails that stand up go round what you carry: this much further back
  const BULK = { hamper: 0.17, breadbag: 0.16, fishbag: 0.17, turtleshell: 0.1, satchel: 0.08 };
  function tail(D, kind, c, tint, bag, long) {
    const cream = mixc(c, '#fff3d6', 0.78), dark = mixc(c, '#45253a', 0.31);
    const root = long ? 0.365 : 0.28;
    const far = BULK[bag] || 0;
    const T = { to: 'tip', f: (x, y, z) => smooth(0.1, 0.5, Math.hypot(y, z)) };
    if (kind === 'cat' || kind === 'fox') {
      D.bone('tail', 'body', 0, 0.38 - D.o.hip, -root - far * (kind === 'fox' ? 1 : 0.4)).bone('tip', 'tail', 0, 0.12, -0.36);
      const k = D.on('tail', T);
      if (far) k.tube(c, [[0, 0, far], [0, -0.03, far / 2], [0, 0, 0]], kind === 'fox' ? 0.075 : 0.055);
      if (kind === 'fox') {
        k.tube(c, [[0, 0, 0], [0, -0.04, -0.2], [0, 0.06, -0.38]], 0.075);
        k.s(c, [0, 0.13, -0.4], [0.15, 0.26, 0.16], [-0.35, 0, 0]);
        k.s('#fff8ee', [0, 0.35, -0.49], [0.11, 0.15, 0.11], [-0.35, 0, 0]);
      } else {
        const p = [[0, 0, 0], [0, -0.04, -0.23], [0.02, 0.13, -0.43], [0.065, 0.34, -0.48], [0.12, 0.43, -0.42]];
        k.tube(c, p, 0.063);
        k.s(dark, [0.05, 0.28, -0.48], [0.066, 0.058, 0.065]);
        k.s(cream, p[4], [0.072, 0.081, 0.072]);
      }
    }
    if (kind === 'rabbit' || kind === 'bear') {
      const k = D.bone('tail', 'body', 0, 0.42 - D.o.hip, -root - 0.05).on('tail');
      const puff = kind === 'rabbit' ? (tint ? c : '#fff8e9') : c;
      k.s(puff, [0, 0, -0.06], 0.135);
      if (kind === 'rabbit') for (let i=0; i<6; i++) k.e(puff,[0.093 * Math.cos(i*1.047),0.093 * Math.sin(i*1.047),-0.074],0.057);
      else k.s(mixc(c,'#ffd9aa',0.32), [0,0.035,-0.127],[0.085,0.081,0.076]);
    }
    if (kind === 'dog' || kind === 'lemur') {
      D.bone('tail','body',0,.385-D.o.hip,-root-far).bone('tip','tail',0,.17,-.37);
      const k = D.on('tail',T);
      if (far) k.tube(c,[[0,0,far],[0,0,0]],.072);
      if (kind === 'dog') {
        const p = [[0,0,0],[0,-.013,-.17],[.04,.082,-.32],[.076,.235,-.38],[.09,.36,-.317]];
        k.tube(c,p,.091);
        k.s(c,[.05,.138,-.339],[.112,.168,.103],[.31,0,0]);
        k.s(cream,p[4],[.095,.144,.088],[.63,0,0]);
      } else {
        const stripe = tint ? mixc(c,'#261f34',.36) : '#393343';
        const p = [[0,0,0],[.01,-.035,-.155],[.05,-.019,-.3],[.095,.067,-.414],[.13,.196,-.475],[.155,.34,-.51],[.19,.475,-.532],[.25,.59,-.57],[.323,.665,-.64],[.388,.686,-.738]];
        k.tube(stripe,p,.079);
        for(let i=1;i<p.length-1;i+=2) {
          const a = new THREE.Vector3(...p[i]), b = new THREE.Vector3(...p[i+1]);
          const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), b.clone().sub(a).normalize());
          const rot = new THREE.Euler().setFromQuaternion(q);
          k.s('#fff0d7',a.lerp(b,.5).toArray(),[.091,.112,.091],[rot.x,rot.y,rot.z]);
        }
        k.s(stripe,p[p.length-1],.082);
      }
    }
    if (kind === 'squirrel') {
      // up along the back, and curled over at the top
      D.bone('tail', 'body', 0, 0.36 - D.o.hip, -root - far).bone('tip', 'tail', 0, 0.5, -0.3);
      const k = D.on('tail', { to: 'tip', f: (x, y) => smooth(0.3, 0.8, y) });
      if (far) k.tube(c, [[0, 0, far], [0, -0.02, far / 2], [0, 0, 0]], 0.08);
      k.s(c, [0, 0.02, -0.12], [0.1, 0.1, 0.14]);
      k.s(c, [0, 0.24, -0.27], [0.16, 0.27, 0.16], [0.2, 0, 0]);
      k.s(c, [0, 0.56, -0.33], [0.19, 0.24, 0.18]);
      k.s(mixc(c, '#ffe9cf', 0.45), [0, 0.707, -0.447], [0.157, 0.13, 0.156]);
    }
    if (kind === 'mouse') {
      const k = D.bone('tail', 'body', 0, 0.36 - D.o.hip, -root).bone('tip', 'tail', 0, -0.05, -0.3).on('tail', T);
      const rose = tint ? c : '#f0a9b2', p = [[0,0,0],[0,-0.12,-0.22],[0.08,-0.075,-0.46],[0.04,0.09,-0.59],[-0.02,0.185,-0.53],[0,0.16,-0.45]];
      k.tube(rose, p, 0.035);
      k.s(mixc(rose,'#ffeac9',0.22),p[5],0.039);
    }
    if (kind === 'dragon') {
      const jade = tint ? c : '#6fb89a';
      D.bone('tail', 'body', 0, 0.36 - D.o.hip, -root).bone('tip', 'tail', 0, -0.1, -0.32);
      const k = D.on('tail', T),
        P = [[0, 0.02, 0], [0, -0.08, -0.22], [0, -0.06, -0.44], [0, 0.1, -0.62]];
      P.slice(0, -1).forEach((p, i) => k.tube(jade, [p, P[i + 1]], 0.12 - i * 0.032));
      P.slice(0, -1).forEach((p, i) => k.s(jade, P[i + 1], 0.1 - i * 0.03));
      for (const [y, z, s] of [[0.07, -0.12, 0.055], [0.04, -0.3, 0.05], [0.06, -0.46, 0.04]]) k.add(GEO.cone(5), '#ffd98a', [0, y, z], [s * 0.7, s * 1.7, s], [-0.2, 0, 0]);
      k.s('#f47e68', [0,0.15,-0.66],[0.077,0.126,0.079],[-0.67,0,0]);
      k.add(GEO.cone(7), '#ffb55f', [0,0.235,-0.72],[0.067,0.14,0.068],[-0.67,0,0]);
      k.e('#ffe996',[0,0.13,-0.605],[0.044,0.073,0.03]);
    }
  }
  // what is drawn on the face
  function marks(h, H, m) {
    const spot = (a,b,c,w,hgt) => {
      const q=onHead(H,a,b,.008);
      h.add(GEO.sph(9,6),c,q.p,[w,hgt,.009],q.r,'lit',0);
    };
    if (m.marks.includes('w')) for (const s of [-1,1])
      for (let j=0;j<3;j++) spot(s*(.62-j*.025),-.16-j*.083,m.dark,.069-j*.009,.009);
    if (m.marks.includes('h')) {
      for (const side of [-1,1]) spot(.645+side*.044,-.15,'#ef5973',.024,.022);
      spot(.645,-.192,'#ef5973',.032,.024);
      spot(.645,-.228,'#ef5973',.016,.016);
    }
    if (m.marks.includes('s')) for (const s of [-1,1])
      for (const [x,y,size] of [[.56,-.18,.038],[.73,-.12,.022]]) {
        spot(s*x,y,'#fff1a8',size,.009);
        spot(s*x,y,'#fff1a8',.009,size*1.28);
      }
    if (m.marks.includes('f'))
      for (const s of [-1, 1])
        for (const [y, p] of [[0.21, -0.19], [0.33, -0.24], [0.17, -0.3], [0.465, -0.22], [0.42, -0.34]]) {
          const q = onHead(H, s * y, p, 0.003);
          h.add(GEO.sph(5, 4), mixc(m.skin, [5,6,9].includes(SKIN.indexOf(m.skin)) ? '#ffc184' : '#682f25', 0.68), q.p, [0.017, 0.016, 0.011], q.r, 'lit', 0);
        }
    if (m.marks.includes('t')) for (const s of [-1, 1]) h.s(m.dark, [s * 0.07, -0.118, 0.44], [0.088, 0.034, 0.03], [0, s * 0.2, -s * 0.28]);
    if (m.marks.includes('b')) {
      for (const [y, p, r] of [[0, -0.72, 0.13], [0.3, -0.66, 0.12], [-0.3, -0.66, 0.12], [0.6, -0.52, 0.1], [-0.6, -0.52, 0.1], [0.86, -0.32, 0.085], [-0.86, -0.32, 0.085]]) h.s(m.dark, onHead(H, y, p, -0.02).p, [r, r * 0.95, r * 0.75]);
    }
  }
  return { SKIN, COLOUR, EYES, LOOKS, HAIR, EARS, TAILS, MARKS, PLAIN, read, write, surprise, colours, hair, wild, tail, marks };
})();
