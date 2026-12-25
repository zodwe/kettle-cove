/* Drinking. A drink is not one lump, as food is, but a cup with something in it: the saucer stays on the table, paws take the cup, it tips against the lips
   and what is in it sinks, sip by sip, until the bottom shows. Whatever has a straw stays on the table and is emptied from there.
   Everybody drinks in a way of their own, put together from three parts: what comes before, how they drink, and what comes after (WHO).
     flow(way, u)   where the cup is and how much is left, u seconds after the first glad wiggle, over Manners.LEN
     ACTS['eat-sip'] what the body does meanwhile
     Sips.move      puts the cup, the straw, the drink and the paws where they belong, after the pose */
const Sips = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, min, PI } = Math,
    G = 'gloss',
    LEN = Manners.LEN,
    A = 0.95, // here the drinking begins
    B = 2.65; // and here the cup goes down

  /* ---------- the drinks ----------
     top, low: how high it stands when full and when only a last sip is left; slim: how wide it is down there, against full
     rim: height and width of the edge; hold: where paws take it; saucer: something stays on the table
     straw: [foot, tip, two colours]; glass: [height, width]...: what you see when the drink in it is gone
     foam: what stays on the upper lip; hot: it steams; ink: its colour, for what climbs through the straw */
  const CUP = {
      coffee: { top: 0.3, low: 0.14, slim: 0.86, rim: [0.34, 0.215], hold: 0.2, saucer: 1, hot: 1 },
      tea: { top: 0.29, low: 0.17, slim: 0.85, rim: [0.33, 0.265], hold: 0.2, saucer: 1, hot: 1 },
      latte: { top: 0.27, low: 0.17, slim: 0.79, rim: [0.3, 0.28], hold: 0.18, saucer: 1, hot: 1, foam: '#fff6e6' },
      chai: { top: 0.4, low: 0.27, slim: 0.76, rim: [0.42, 0.24], hold: 0.24, saucer: 1, hot: 1, foam: '#f6dfba' },
      moonmilk: { top: 0.295, low: 0.18, slim: 0.84, rim: [0.31, 0.275], hold: 0.19, saucer: 1, hot: 1 },
      cocoa: { top: 0.385, low: 0.12, slim: 0.92, rim: [0.4, 0.23], hold: 0.2, hot: 1, foam: '#a9714d' },
      mocha: { top: 0.375, low: 0.17, slim: 0.92, rim: [0.4, 0.235], hold: 0.21, saucer: 1, hot: 1, foam: '#fff3dc' },
    },
    GLASS = {
      lemonade: { top: 0.435, low: 0.035, slim: 1, rim: [0.485, 0.18], hold: 0.22, ink: '#ffd23a', glass: [[0.183, 0.03], [0.185, 0.47]], straw: [[0.03, 0.18, -0.07], [-0.15, 0.775, -0.07], '#ffffff', '#3fa3a8'] },
      smoothie: { top: 0.467, low: 0.033, slim: 0.72, rim: [0.53, 0.19], hold: 0.24, ink: '#c27cd4', glass: [[0.139, 0.03], [0.19, 0.5]], straw: [[0.03, 0.24, -0.06], [-0.14, 0.78, -0.06], '#ffffff', '#7fc46a'] },
      blossom: { top: 0.454, low: 0.032, slim: 0.71, rim: [0.52, 0.19], hold: 0.24, ink: '#fda5be', glass: [[0.134, 0.03], [0.188, 0.48]], straw: [[0.02, 0.24, -0.03], [0.19, 0.78, -0.03], '#ffffff', '#3fa3a8'] },
      float: { top: 0.41, low: 0.13, slim: 0.62, rim: [0.43, 0.27], hold: 0.26, ink: '#7fd3df', glass: [[0.06, 0.13], [0.174, 0.138], [0.239, 0.258], [0.275, 0.42]], straw: [[0.06, 0.2, -0.03], [0.27, 0.76, -0.11], '#fff3b0', '#ffd98a'] },
      shake: { top: 0.46, low: 0.15, slim: 0.54, rim: [0.49, 0.19], hold: 0.28, saucer: 1, ink: '#f8a2b8', foam: '#fffaf0', glass: [[0.1, 0.15], [0.128, 0.22], [0.151, 0.32], [0.184, 0.47]], straw: [[0.03, 0.32, -0.08], [0.19, 0.79, -0.08], '#fffaf0', '#e8485f'] },
      coconut: { top: 0.365, low: 0.16, slim: 0.72, rim: [0.39, 0.28], hold: 0.24, saucer: 1, ink: '#8fd8dc', lining: [[0.262, 0.37], [0.25, 0.25], [0.19, 0.14], [0, 0.1]], straw: [[-0.03, 0.24, -0.07], [-0.18, 0.67, -0.08], '#a6d77e', '#7fc05e'] },
    },
    DRINK = { ...CUP, ...GLASS };

  // While a drink is drawn, every piece of it goes where it belongs.
  class Sorter extends Kit {
    constructor(spec, food, to) {
      super();
      Object.assign(this, { spec, food, to });
    }
    add(geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0], bucket = 'lit', ao = 0.22) {
      if (!geo.boundingBox) geo.computeBoundingBox();
      const D = this.spec,
        e = new THREE.Matrix4().multiplyMatrices(this.m, placed(p[0], p[1], p[2], r[0], r[1], r[2], s)),
        box = geo.boundingBox.clone().applyMatrix4(e),
        x = (box.min.x + box.max.x) / 2,
        y = (box.min.y + box.max.y) / 2,
        z = (box.min.z + box.max.z) / 2,
        wide = (box.max.x - box.min.x) / 2,
        off = Math.hypot(x, z);
      // the straw is drawn anew: it has to bend
      if (D.straw && D.straw.includes(c) && y > D.rim[0] - 0.06 && wide < 0.12 && (Array.isArray(s) ? s[0] < 0.024 && geo.type === 'CylinderGeometry' : geo.type === 'CapsuleGeometry')) return this;
      const T = D.saucer && (box.max.y < 0.12 || (off > 0.17 && y < 0.17 && wide < 0.12)) ? this.to.rest : this.food ? this.to.drink : this.to.cup;
      T.m = this.m;
      T.made = this.made;
      const n = T.b[bucket]?.p.length || 0;
      T.add(geo, c, p, s, r, bucket, ao);
      if (T === this.to.drink) T.L.push({ bucket, n, end: T.b[bucket].p.length, y, body: !!D.glass && off < 0.03 && wide > 0.09 && y < D.top && box.max.y < D.top + 0.03 });
      return this;
    }
  }
  // How far every point sinks when the glass is nearly empty: what fills the glass sinks into its foot, what swims in it follows
  function sink(k, D) {
    const g = k.mesh('folk'),
      names = Object.keys(k.b),
      h = D.top - D.low,
      at = (y) => D.slim + (1 - D.slim) * clamp((y - D.low) / h, 0, 1); // how wide it is up there
    g.children.forEach((m, i) => {
      const P = k.b[names[i]].p,
        d = new Float32Array(P.length);
      for (const o of k.L) {
        if (o.bucket !== names[i]) continue;
        for (let j = o.n; j < o.end; j += 3) {
          const y = o.body ? P[j + 1] : o.y,
            in0 = D.glass && y < D.top,
            f = D.slim / (in0 ? at(y) : 1) - 1;
          d[j] = P[j] * f;
          d[j + 1] = in0 ? min(0, D.low - y) : -h;
          d[j + 2] = P[j + 2] * f;
        }
      }
      m.geometry.morphAttributes.position = [new THREE.Float32BufferAttribute(d, 3)];
      m.geometry.morphTargetsRelative = true;
      m.updateMorphTargets();
    });
    return g;
  }

  const shape = (draw) => {
    const k = new Kit();
    draw(k);
    return k.mesh('folk', false);
  };
  let clear, beard, bulge;
  const made = {};
  // the drink of a dish, ready for the table: { rest, cup } with everything that moves inside the cup
  function make(id) {
    const D = DRINK[id];
    if (!made[id]) {
      const to = { rest: new Kit(), cup: new Kit(), drink: new Kit() };
      to.drink.L = [];
      FOOD3[id](new Sorter(D, true, to), new Sorter(D, false, to));
      if (id === 'float') to.cup.t('#eefafa', [0, 0.42, 0], 0.272, 0.04, TAU, [PI / 2, 0, 0], G); // seen once it is empty
      if (D.lining) to.cup.lathe('#fffaf0', D.lining, [0, 0, 0], 1, G);
      const g = (made[id] = new THREE.Group()),
        cup = new THREE.Group();
      g.add(to.rest.mesh('folk'), cup);
      cup.add(to.cup.mesh('folk'), sink(to.drink, D));
      const more = new THREE.Group();
      cup.add(more);
      if (D.glass) {
        clear ||= Object.assign(MAT.gloss.clone(), { transparent: true, opacity: 0.3, depthWrite: false });
        clear.onBeforeCompile = MAT.gloss.onBeforeCompile;
        clear.customProgramCacheKey = MAT.gloss.customProgramCacheKey;
        const s = shape((k) => k.lathe('#e4f7fb', D.glass, [0, 0, 0], 1, G));
        s.children[0].material = clear;
        s.name = 'glass';
        more.add(s);
      }
      if (D.straw)
        for (const n of ['low', 'high']) {
          const s = shape((k) => {
            for (let i = 0; i < 6; i++) k.add(GEO.cyl(1, 8), D.straw[2 + (i % 2)], [0, (i + 0.5) / 6 - 0.5, 0], [0.021, 1 / 6, 0.021], [0, 0, 0], G, 0);
            k.s(D.straw[2], [0, 0.5, 0], [0.021, 0.021, 0.021], [0, 0, 0], G, 0);
          });
          s.name = n;
          more.add(s);
        }
    }
    const g = made[id].clone(),
      cup = g.children[1];
    g.userData.sip = { id, D, cup, drink: cup.children[1], ...Object.fromEntries(cup.children[2].children.map((o) => [o.name, o])) };
    g.userData.food = cup.children[1];
    level(g.userData.sip, 1);
    straws(g.userData.sip, 0);
    return g;
  }
  function level(S, l) {
    S.left = l;
    S.drink.visible = l > 0.01;
    for (const m of S.drink.children) m.morphTargetInfluences[0] = 1 - l;
    if (S.glass) S.glass.visible = l < 0.99;
  }
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3(),
    d = new THREE.Vector3(),
    UP = new THREE.Vector3(0, 1, 0),
    between = (o, p, q) => {
      o.position.copy(p).add(q).multiplyScalar(0.5);
      d.copy(q).sub(p);
      o.scale.set(1, d.length(), 1);
      o.quaternion.setFromUnitVectors(UP, d.normalize());
    };
  // k: 0 as it was served, 1 bent over to the lips, which are at `lips` as the cup sees it
  function straws(S, k, lips) {
    if (!S.low) return;
    const [foot, tip] = S.D.straw;
    a.set(...foot);
    c.set(...tip);
    b.copy(a).lerp(c, 0.62);
    if (k > 0) {
      d.set(lips.x, 0, lips.z).normalize().multiplyScalar(S.D.rim[1] * 0.45);
      d.y = max(S.D.rim[0] + 0.17, lips.y + 0.05);
      b.lerp(d, k);
      c.lerp(lips, k);
    }
    S.mid = b.clone();
    S.end = c.clone();
    between(S.low, a, b);
    between(S.high, b, c);
  }

  /* ---------- who drinks how: [cup: before, how, after], [straw: before, how, after] ---------- */
  const WHO = {
      pell: [['look', 'nips', 'nod'], ['poke', 'race', 'hiccup']],
      bram: [['toast', 'gulp', 'beard'], ['bubbles', 'long', 'burp']],
      finlo: [['blow', 'gulp', 'aah'], ['toast', 'race', 'freeze']],
      thimble: [['swirl', 'nips', 'dab'], ['stir', 'nips', 'dab']],
      nim: [['sniff', 'slurp', 'melt'], ['poke', 'long', 'melt']],
      juniper: [['hot', 'three', 'wiggle'], ['bubbles', 'race', 'wiggle']],
      marlo: [['swirl', 'two', 'sway'], ['stir', 'long', 'sway']],
      quill: [['look', 'two', 'ruffle'], ['look', 'long', 'ruffle']],
      hush: [['hug', 'nips', 'melt'], ['look', 'nips', 'melt']],
      poppy: [['sniff', 'three', 'joy'], ['stir', 'three', 'joy']],
      tumble: [['hug', 'slurp', 'sway'], ['toast', 'long', 'pat']],
      basil: [['sniff', 'two', 'nod'], ['stir', 'three', 'nod']],
      olive: [['hug', 'two', 'dream'], ['look', 'three', 'dream']],
      burl: [['blow', 'slurp', 'burp'], ['poke', 'gulp', 'burp']],
      mabel: [['swirl', 'three', 'dab'], ['stir', 'two', 'aah']],
      nutmeg: [['hot', 'nips', 'joy'], ['poke', 'race', 'freeze']],
      swatch: [['toast', 'nips', 'sway'], ['bubbles', 'nips', 'sway']],
      truffle: [['sniff', 'nips', 'wiggle'], ['toast', 'three', 'wiggle']],
      curtis: [['swirl', 'gulp', 'dab'], ['look', 'race', 'dab']],
      rory: [['blow', 'two', 'beard'], ['toast', 'gulp', 'aah']],
      iris: [['look', 'three', 'dream'], ['poke', 'three', 'dream']],
      rusty: [['toast', 'slurp', 'burp'], ['bubbles', 'gulp', 'burp']],
      penny: [['blow', 'three', 'dab'], ['stir', 'race', 'hiccup']],
      cat: [['sniff', 'lap', 'beard'], ['look', 'two', 'beard']],
      rabbit: [['sniff', 'nips', 'hiccup'], ['poke', 'nips', 'joy']],
      otter: [['hug', 'three', 'pat'], ['bubbles', 'three', 'pat']],
      bear: [['hug', 'gulp', 'pat'], ['stir', 'gulp', 'pat']],
      fox: [['swirl', 'slurp', 'aah'], ['look', 'gulp', 'aah']],
      frog: [['toast', 'gulp', 'hiccup'], ['bubbles', 'gulp', 'hiccup']],
      mouse: [['hot', 'two', 'joy'], ['poke', 'two', 'freeze']],
      hedgehog: [['hot', 'slurp', 'ruffle'], ['bubbles', 'two', 'ruffle']],
    },
    HOW = { two: 2, three: 3, nips: 5, gulp: 1, slurp: 1, long: 1, race: 1, lap: 6 },
    ONE = { swirl: 1, look: 1, toast: 1 }, // these take one paw
    COLD = { blow: 'toast', hot: 'sniff' }; // nobody blows on something cold
  const way = (who, id) => {
    const [cup, straw] = WHO[who] || WHO.rabbit,
      D = DRINK[id],
      W = D.straw ? straw : cup;
    return { who, D, straw: !!D.straw, before: (!D.hot && COLD[W[0]]) || W[0], how: W[1], after: W[2] === 'beard' && !D.foam ? 'aah' : W[2], n: HOW[W[1]] };
  };
  // how far through the drinking: which sip, and where in it
  const part = (W, u) => {
    const q = ((u - A) / (B - A)) * W.n,
      i = clamp(Math.floor(q), 0, W.n - 1);
    return [i, clamp(q - i, 0, 1)];
  };
  // One long pull, or a sip that comes and goes: 0..1
  const pull = (W, u) => {
    if (u < A || u > B) return 0;
    const [, f] = part(W, u);
    return W.n === 1 ? env(f, 0, 0.12, 0.88, 1) : W.how === 'lap' ? max(0, sin(f * PI)) : env(f, 0.05, 0.3, 0.62, 0.9);
  };
  const left = (W, u) => {
    if (u <= A) return 1;
    if (u >= B) return 0;
    const [i, f] = part(W, u);
    return 1 - (i + (W.n === 1 ? smooth(0.08, 0.95, f) * 0.5 + clamp((f - 0.08) / 0.87, 0, 1) * 0.5 : smooth(0.25, 0.75, f))) / W.n;
  };
  const C = {};
  function flow(W, u) {
    const p = pull(W, u),
      l = left(W, u);
    C.level = l;
    C.pull = p;
    C.x = C.y = C.turn = C.straw = C.low = 0;
    if (W.straw) {
      // it is drawn close, and waits for the lips
      C.up = env(u, 0, 0.3, B, B + 0.35);
      C.tip = C.up * 0.1;
      C.gap = 0.17;
      C.low = 1;
      C.straw = W.before === 'poke' && u < A - 0.1 ? 0 : W.before === 'bubbles' ? env(u, 0.1, 0.3, B, B + 0.2) : env(u, A - 0.25, A, B, B + 0.2);
      if (W.before === 'stir') (C.x = sin(u * 13) * 0.03 * env(u, 0.15, 0.3, 0.7, 0.85)), (C.turn = sin(u * 13) * 0.25 * env(u, 0.15, 0.3, 0.7, 0.85));
      if (W.before === 'toast') C.y = hump(u, 0.15, 0.85) * 0.34;
      C.x += W.how === 'race' ? sin(u * 40) * 0.008 * p : 0;
      C.h0 = C.h1 = env(u, 0.05, 0.25, B + 0.05, B + 0.35);
      return C;
    }
    if (W.how === 'lap') {
      C.up = env(u, 0.3, 0.7, B, B + 0.3);
      C.low = 1;
      C.gap = -0.12;
      C.tip = 0.12 * (1 - l) + 0.05;
      C.h0 = C.h1 = C.up;
      return C;
    }
    C.up = env(u, 0.05, 0.4, B, B + 0.3);
    // near the lips, on them, and further back with every sip
    C.gap = (W.n === 1 ? 1 - smooth(A - 0.12, A + 0.06, u) : 1 - p) * 0.13;
    C.tip = p * (0.42 + 0.7 * (1 - l) + (W.how === 'gulp' ? 0.2 : 0));
    if (W.how === 'slurp') C.tip *= 0.7;
    if (W.how === 'nips') C.tip *= 0.85;
    const e = env(u, 0.3, 0.45, 0.75, 0.9);
    if (W.before === 'swirl') (C.x = sin(u * 15) * 0.045 * e), (C.gap += cos(u * 15) * 0.04 * e + 0.04 * e), (C.tip += 0.12 * e), (C.turn = sin(u * 15) * 0.2 * e);
    if (W.before === 'toast') (C.y = 0.3 * env(u, 0.15, 0.4, 0.62, 0.9)), (C.gap += 0.22 * env(u, 0.15, 0.4, 0.62, 0.9));
    if (W.before === 'hot') (C.up = u < A - 0.05 ? hump(u, 0.02, 0.34) * 0.75 : env(u, A - 0.2, A + 0.02, B, B + 0.3)), (C.gap += u < 0.5 ? 0.05 : 0);
    if (W.before === 'look') C.gap += 0.03 * e;
    C.h1 = env(u, 0, 0.18, B + 0.15, B + 0.35);
    C.h0 = ONE[W.before] || W.how === 'nips' ? 0 : C.h1;
    if (W.before === 'hot') C.h0 = C.h1 = u < A - 0.1 ? env(u, 0, 0.1, 0.24, 0.34) : env(u, A - 0.2, A, B + 0.15, B + 0.35);
    return C;
  }

  /* ---------- the body ---------- */
  const both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    BEFORE = {
      blow(u) {
        const p = env(u, 0.3, 0.42, 0.8, 0.92);
        M.puff += p * (0.8 + 0.3 * sin(u * 22));
        M.open += p * 0.35;
        M.wide -= p * 0.45;
        M.hx += p * 0.12;
        M.shut += p > 0.5 ? 1 : 0;
      },
      sniff(u) {
        const p = env(u, 0.25, 0.4, 0.75, 0.92);
        M.shut += p > 0.4 ? 1 : 0;
        M.smile += p * 0.4;
        M.hx += p * (0.06 + 0.05 * sin(u * 26));
        M.sq += p * 0.05;
      },
      swirl(u) {
        const p = env(u, 0.25, 0.4, 0.75, 0.92);
        M.hz += sin(u * 15) * 0.09 * p;
        M.hx += 0.12 * p;
        M.brow += p;
        M.e0 -= 0.3 * p;
      },
      toast(u) {
        const p = env(u, 0.12, 0.35, 0.62, 0.88);
        M.y += p * 0.05;
        M.open += p * 0.8;
        M.joy += p > 0.5 ? 1 : 0;
        M.hx -= p * 0.16;
        arm(0, p, -0.7, 0.5, -0.5);
      },
      hot(u) {
        // ow. Paws off, fan it, and try again more carefully
        const o = env(u, 0.18, 0.24, 0.5, 0.62),
          f = env(u, 0.34, 0.42, 0.7, 0.85);
        M.big = max(M.big, o);
        M.open += o * 0.9;
        M.y += hump(u, 0.18, 0.42) * 0.09;
        M.sq += hump(u, 0.18, 0.34) * 0.12;
        M.ear0 += o * 0.4;
        M.ear1 += o * 0.4;
        both(f, -1.15 + sin(u * 44) * 0.22, 0.3, -0.8);
        M.puff += f * 0.7;
      },
      look(u) {
        // mine. Nobody else's?
        const p = env(u, 0.15, 0.3, 0.8, 0.95);
        M.hy += sin((u - 0.15) * 8.6) * 0.6 * p;
        M.e0 -= 0.35 * p;
        M.e1 -= 0.35 * p;
        M.bx += 0.08 * p;
      },
      hug(u) {
        const p = env(u, 0.2, 0.4, 0.8, 0.95);
        M.rz += sin(u * 8) * 0.08 * p;
        M.shut += p > 0.4 ? 1 : 0;
        M.smile += p * 0.6;
        M.sq -= p * 0.04;
      },
      stir(u) {
        const p = env(u, 0.12, 0.28, 0.72, 0.88);
        M.hz += sin(u * 13) * 0.12 * p;
        M.hx += 0.14 * p;
        M.tailx += sin(u * 13) * 0.4 * p;
      },
      poke(u) {
        // where is it? The mouth goes left of the straw, and right of it
        const p = env(u, 0.1, 0.22, 0.72, 0.86);
        M.hy += sin(u * 15) * 0.32 * p;
        M.hx += 0.1 * p;
        M.open += p * (0.4 + 0.4 * abs(sin(u * 15)));
        M.browz += 0.2 * p;
      },
      bubbles(u) {
        const p = env(u, 0.28, 0.4, 0.78, 0.92);
        M.puff += p * (0.9 + 0.4 * sin(u * 24));
        M.joy += p > 0.7 ? 1 : 0;
        M.sq += sin(u * 24) * 0.02 * p;
      },
    },
    AFTER = {
      aah(v) {
        const p = env(v, 0.02, 0.12, 0.6, 0.8);
        M.open += p;
        M.joy += p > 0.4 ? 1 : 0;
        M.hx -= p * 0.16;
        M.y += p * 0.03;
        M.sq += p * 0.04;
      },
      beard(v) {
        // a moustache of foam. It is licked off, left, right
        const p = env(v, 0.3, 0.38, 0.68, 0.76);
        M.big = max(M.big, env(v, 0.04, 0.1, 0.24, 0.32));
        M.hz += sin(v * 22) * 0.1 * p;
        M.open += p * (0.25 + 0.25 * sin(v * 44));
        M.wide += sin(v * 22) * 0.3 * p;
        M.joy += v > 0.72 ? 1 : 0;
      },
      dab(v) {
        const p = env(v, 0.05, 0.18, 0.6, 0.78);
        arm(1, p, -1.85, -0.05 + sin(v * 30) * 0.08, -1.7);
        M.shut += p > 0.4 ? 1 : 0;
        M.hx -= p * 0.08;
        M.brow += p;
      },
      burp(v) {
        const s = env(v, 0.02, 0.14, 0.24, 0.3),
          p = env(v, 0.27, 0.32, 0.46, 0.56);
        M.puff += s * 1.3;
        M.big = max(M.big, s);
        M.open += p * 1.2;
        M.bz += sin(v * 60) * 0.03 * p;
        M.sq += s * 0.09 - p * 0.05;
        const o = env(v, 0.5, 0.58, 0.8, 0.86);
        arm(1, o, -1.8, 0, -1.65); // pardon
        M.joy += o > 0.5 ? 1 : 0;
      },
      hiccup(v) {
        const h = hump(v, 0.08, 0.24) + hump(v, 0.45, 0.61);
        M.y += h * 0.1;
        M.sq += h * 0.14;
        M.open += h * 0.7;
        M.big = max(M.big, h);
        M.hx -= h * 0.12;
      },
      nod(v) {
        const p = env(v, 0, 0.1, 0.7, 0.8);
        M.hx += abs(sin(v * 9)) * 0.22 * p;
        M.shut += p > 0.4 ? 1 : 0;
        M.smile += p * 0.5;
      },
      wiggle(v) {
        const p = env(v, 0, 0.1, 0.7, 0.82);
        M.rz += sin(v * 26) * 0.12 * p;
        M.hz -= sin(v * 26) * 0.12 * p;
        M.joy += p > 0.3 ? 1 : 0;
        both(p, -0.9, 0.5 + sin(v * 26) * 0.2, -0.9);
      },
      sway(v) {
        const p = env(v, 0, 0.15, 0.7, 0.85);
        M.bz += sin(v * 9) * 0.14 * p;
        M.shut += p > 0.3 ? 1 : 0;
        M.smile += p * 0.6;
        M.p1 += p * 0.6;
      },
      melt(v) {
        const p = env(v, 0.02, 0.3, 0.68, 0.85);
        M.sq -= p * 0.13;
        M.hz += p * 0.2;
        M.joy += p > 0.3 ? 1 : 0;
        both(p, -0.95, 0.35, -0.6);
      },
      dream(v) {
        const p = env(v, 0.02, 0.2, 0.68, 0.85);
        M.hx -= p * 0.24;
        M.hy += sin(v * 6) * 0.2 * p;
        M.big = max(M.big, p * 0.8);
        M.open += p * 0.3;
      },
      joy(v) {
        const h = hump(v, 0.05, 0.3) + hump(v, 0.34, 0.6);
        M.y += h * 0.1;
        M.joy += v < 0.75 ? 1 : 0;
        both(env(v, 0, 0.1, 0.62, 0.8), -1.1, 0.9 + h * 0.5, -0.7);
      },
      pat(v) {
        const p = env(v, 0, 0.12, 0.7, 0.85);
        both(p, -0.7, -0.2 + sin(v * 20) * 0.14, -1.15);
        M.sq += p * (0.06 + 0.03 * sin(v * 20));
        M.bx -= p * 0.1;
        M.joy += p > 0.3 ? 1 : 0;
      },
      ruffle(v) {
        const p = env(v, 0.05, 0.12, 0.45, 0.6);
        M.ry += sin(v * 42) * 0.1 * p;
        M.hy -= sin(v * 42) * 0.18 * p;
        M.sq += p * 0.07;
        M.shut += p > 0.3 ? 1 : 0;
        M.tailx += sin(v * 42) * 0.4 * p;
        M.joy += v > 0.55 && v < 0.8 ? 1 : 0;
      },
      freeze(v) {
        // too fast, too cold
        const p = env(v, 0.02, 0.08, 0.62, 0.78);
        both(p, -2.5, 0.25, -1.3);
        M.hz += sin(v * 55) * 0.05 * p;
        M.hx += p * 0.12;
        M.shut += p > 0.3 ? 1 : 0;
        M.browz += p * 0.4;
        M.wide += p * 0.3;
      },
    };
  ACTS['eat-sip'] = (u, R) => {
    const W = R.sip;
    if (!W) return;
    flow(W, u);
    const { pull: p, level: l, up } = C,
      { how, straw } = W;
    both(1, -0.95, 0.04, -0.68); // paws by the cup
    M.still = 1;
    BEFORE[W.before](u);
    if (u > A - 0.05 && u < B + 0.05) {
      const [i] = part(W, u);
      if (straw) {
        // cheeks in, brows up, and the eyes meet over the straw
        M.puff -= p * (0.75 + 0.2 * sin(u * 20));
        M.brow += p * (how === 'long' ? 1 : 0.4);
        M.wide -= p * 0.35;
        M.open += p * 0.2;
        M.sq += sin(u * (how === 'race' ? 34 : 17)) * 0.022 * p;
        M.shut += how === 'two' || how === 'nips' ? (p > 0.5 ? 1 : 0) : 0;
        if (how === 'race') M.browz -= p * 0.4;
        if (how === 'gulp') M.big = max(M.big, p * 0.7);
      } else if (how === 'lap') {
        M.bx += 0.26 * up;
        M.hx += (0.42 + 0.05 * sin(u * 23)) * up;
        M.open += (0.2 + p * 0.3) * up;
        M.shut += up > 0.6 ? 1 : 0;
        M.tailx += sin(u * 7) * 0.4;
      } else {
        // the head goes back as the cup gets empty
        M.hx -= p * (0.07 + 0.34 * (1 - l) + (how === 'gulp' ? 0.12 : 0));
        M.bx -= p * 0.09 * (1 - l);
        M.open += p * 0.22;
        M.shut += p > 0.55 && how !== 'gulp' ? 1 : 0;
        if (how === 'gulp') M.sq += sin(u * 19) * 0.04 * p, (M.hu += max(0, sin(u * 19)) * 0.02 * p);
        if (how === 'slurp') (M.wide -= 0.3 * p), (M.hz += sin(u * 30) * 0.025 * p), (M.brow += p);
        if (how === 'nips') M.hz += (i % 2 ? 0.1 : -0.1) * up;
        if (W.n > 1) M.smile += (1 - p) * 0.4;
      }
    }
    // on tiptoe, for whoever is too small for the straw
    M.y += (R.reach || 0) * (straw ? up : 0);
    if (u > B + 0.05) AFTER[W.after](u - B - 0.05);
  };

  /* ---------- where everything is, after the pose ---------- */
  const lips = new THREE.Vector3(),
    fwd = new THREE.Vector3(),
    q0 = new THREE.Quaternion(),
    q1 = new THREE.Quaternion(),
    axis = new THREE.Vector3(),
    goal = new THREE.Vector3(),
    hand = new THREE.Vector3(),
    big = new THREE.Vector3();
  function mouth(R, ry) {
    const r = R.b;
    fwd.set(sin(ry), 0, cos(ry));
    R.g.updateWorldMatrix(true, true);
    (r.jaw || r.open || r.head).getWorldPosition(lips);
    lips.addScaledVector(fwd, r.jaw ? 0.17 : r.open ? 0.03 : 0.4 * R.size);
  }
  // paw i to a spot in the world, k: how much
  function reach(R, i, k) {
    const up = R.b['arm' + i],
      el = R.b['el' + i];
    if (!up || (!el && up.position.z > 0.2)) return; // a teapot's handle is no paw
    if (k < 0.01) {
      if (up.long) (up.scale.y = 1), (up.long = 0);
      return;
    }
    up.parent.worldToLocal(hand).sub(up.position);
    const L = hand.length(),
      l0 = el ? -el.position.y : 0.13,
      l1 = el ? l0 + 0.07 : 0.16,
      long = clamp(L / (l0 + l1), 1, 1.55),
      m = min(L / long, (l0 + l1) * 0.999),
      bend = el ? -(PI - Math.acos(clamp((l0 * l0 + l1 * l1 - m * m) / (2 * l0 * l1), -1, 1))) : 0;
    goal.set(0, -l0 - l1 * cos(bend), -l1 * sin(bend)).normalize();
    q0.setFromUnitVectors(goal, hand.normalize());
    up.quaternion.slerp(q0, k);
    up.scale.y = 1 + (long - 1) * k;
    up.long = 1;
    if (el) el.rotation.x += (bend - el.rotation.x) * k;
  }
  // f: what stands on the table, at home on bx, by, bz; u: seconds since they began
  function move(b0, f, W, u, bx, by, bz) {
    const S = f.userData.sip,
      D = S.D,
      R = b0.R,
      s = f.scale.x || 1;
    flow(W, u);
    const { up, tip, gap, low, turn } = C;
    level(S, C.level);
    mouth(R, b0.ry);
    f.position.set(bx, by, bz);
    // where the edge of the cup touches the lips
    axis.set(-cos(b0.ry), 0, sin(b0.ry));
    q0.setFromAxisAngle(axis, tip);
    q1.setFromAxisAngle(UP, (W.straw ? 0 : b0.ry * up) + turn);
    const cup = S.cup;
    cup.quaternion.copy(q0).multiply(q1);
    const w = D.rim[1];
    if (low) {
      goal.copy(lips).addScaledVector(fwd, w + gap);
      goal.y = by;
    } else {
      goal.set(-sin(b0.ry) * w, D.rim[0], -cos(b0.ry) * w).applyQuaternion(q0).multiplyScalar(-s);
      goal.add(lips).addScaledVector(fwd, gap);
      goal.y -= gap * 0.55 + 0.012;
    }
    goal.addScaledVector(axis, C.x);
    goal.y += C.y;
    const k = up;
    big.set(bx, by, bz).lerp(goal, k);
    if (!low) big.y += 0.05 * sin(k * PI); // clear of the saucer
    cup.position.copy(big).sub(f.position).divideScalar(s);
    f.updateWorldMatrix(true, true);
    if (W.straw) {
      // the straw
      goal.copy(lips);
      cup.worldToLocal(goal);
      straws(S, C.straw, goal);
      const need = by + (D.rim[0] + 0.02) * s - lips.y;
      R.reach = clamp((R.reach || 0) + need * 0.2, 0, 0.16);
      const p = C.pull * (C.straw > 0.9 ? 1 : 0);
      if (!S.bulge) {
        S.bulge = shape((k) => k.s(D.ink, [0, 0, 0], 0.034, [0, 0, 0], G, 0));
        cup.add(S.bulge);
      }
      S.bulge.visible = p > 0.3;
      if (p > 0.3) {
        const g = (u * 2.6) % 1;
        g < 0.35 ? S.bulge.position.copy(S.low.position).lerp(S.mid, g / 0.35) : S.bulge.position.copy(S.mid).lerp(S.end, (g - 0.35) / 0.65);
        S.bulge.scale.setScalar(1 - g * 0.25);
      }
    }
    // paws on both sides of it
    for (const i of [0, 1]) {
      const h = i ? C.h1 : C.h0;
      if (h > 0.01) {
        hand.set((i ? -1 : 1) * cos(b0.ry) * w * 0.98 - fwd.x * w * 0.45, 0, (i ? 1 : -1) * sin(b0.ry) * w * 0.98 - fwd.z * w * 0.45);
        // which side the arm is on
        R.b['arm' + i]?.getWorldPosition(goal).sub(lips);
        if (goal.dot(axis) * (hand.x * axis.x + hand.z * axis.z) < 0) hand.addScaledVector(axis, -2 * (hand.x * axis.x + hand.z * axis.z));
        hand.y = D.hold;
        hand.applyQuaternion(q0).multiplyScalar(s).add(big);
      }
      reach(R, i, h);
    }
    // the moustache
    const v = u - B - 0.05,
      m = D.foam && W.after === 'beard' ? (v > 0 && v < 0.75 ? 1 - smooth(0.4, 0.72, v) : 0) : 0;
    if (m > 0 && !S.beard) {
      S.beard = shape((k) => {
        for (const q of [-1, 1]) for (let i = 0; i < 3; i++) k.s(D.foam, [q * (0.025 + i * 0.034), 0.004 * (1 - i) - i * i * 0.004, -i * 0.012], 0.03 - i * 0.005, [0, 0, 0], G, 0);
      });
      f.add(S.beard);
    }
    if (S.beard) {
      S.beard.visible = m > 0.02;
      goal.copy(lips).addScaledVector(fwd, 0.015);
      goal.y += 0.035;
      S.beard.position.copy(goal).sub(f.position).divideScalar(s);
      S.beard.rotation.y = b0.ry;
      S.beard.scale.setScalar(max(0.01, m));
    }
    return C;
  }
  // what is to be heard, and when
  function sounds(W) {
    const L = [],
      F = { blow: 'puff', sniff: 'sniff', bubbles: 'blub', hot: 'ow' }[W.before],
      E = { aah: 'aah', burp: 'burp', hiccup: 'hic', joy: 'aah', beard: 'lap', freeze: 'ow', dream: 'aah', melt: 'aah', pat: 'aah' }[W.after],
      each = (what, every, a = A + 0.12, b = B - 0.15) => {
        for (let t = a; t < b; t += every) L.push([t, what]);
      };
    if (F) L.push([F === 'ow' ? 0.2 : 0.34, F]);
    if (W.how === 'slurp') L.push([A + 0.1, 'slurp']);
    else if (W.how === 'gulp') each(W.straw ? 'suck' : 'gulp', 0.27);
    else if (W.n === 1) each('suck', W.how === 'race' ? 0.15 : 0.34);
    else for (let i = 0; i < W.n; i++) L.push([A + ((i + 0.32) / W.n) * (B - A), W.how === 'lap' ? 'lap' : W.straw ? 'suck' : 'sip']);
    if (W.straw) L.push([B - 0.12, 'rattle']);
    else L.push([B + 0.28, 'down']);
    if (E) L.push([B + (W.after === 'burp' ? 0.34 : 0.14), E]);
    if (W.after === 'hiccup') L.push([B + 0.52, 'hic']);
    return L.sort((p, q) => p[0] - q[0]);
  }
  function heard(W, dish, u, tune) {
    W.notes ||= sounds(W);
    W.at ||= 0;
    while (W.at < W.notes.length && u >= W.notes[W.at][0]) Sound.drink(W.who, W.notes[W.at][1], dish, W.at++, tune);
  }
  // without the movement: only the drink goes down
  const still = (f, u) => level(f.userData.sip, [1, 0.66, 0.33, 0][clamp(Math.floor((u - 0.2) / 0.8), 0, 3)]);
  const end = (R) => (reach(R, 0, 0), reach(R, 1, 0), (R.reach = 0));
  return { DRINK, WHO, make, way, flow, move, heard, sounds, still, end, lips, A, B, part };
})();
