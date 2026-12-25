// What stands on the ring while a dish is made: a kettle for tea, a pot to stir, a tin in the oven, a pan, a steamer, a shaker, a bowl.
// Every way of cooking has make(k...) for its shapes and move(part, o) for what they do.
// o: k 0..1 raw to done, u 0..1 how far the big move in the middle has come (1: over, or not yet), turned, t seconds, burnt, f the food itself.
const Cooking = (() => {
  const { rod, low } = Houses.parts,
    G = 'gloss',
    O = [0, 0, 0],
    COPPER = '#d98a55',
    IRON = '#46506a',
    CREAM = '#fff3dc',
    WOOD = '#b5714a';
  // which dish is made how, and the colours of what goes in
  const HOW = {
    coffee: ['kettle', ['#6b4228', '#8a5638', '#5a3626']],
    latte: ['pot', ['#6b4228', '#fff3dc', '#8a5638'], '#c08a5c'],
    biscuit: ['oven', ['#e0aa62', '#5a3a2c', '#f0c888']],
    tea: ['kettle', ['#7da35a', '#a9c178', '#c98a4e']],
    chai: ['kettle', ['#8a4a2c', '#fff3dc', '#b5683a']],
    moonmilk: ['kettle', ['#fdfaff', '#cfc2f5', '#fff0b0']],
    cocoa: ['pot', ['#8a5a3c', '#6b4228', '#fff3dc'], '#8a5638'],
    mocha: ['pot', ['#6b3a24', '#5a3626', '#fffaf2'], '#8a5638'],
    iceberg: ['glass', ['#5a3626', '#6b4228', '#4a2c20']],
    chowder: ['pot', ['#ffcf4a', '#ff9d7a', '#7fb85c'], '#f7dc93'],
    fishchips: ['fryer', ['#f7fbff', '#ffd35c', '#ffe9b0']],
    crab: ['oven', ['#f2684c', '#fff3dc', '#8fcf6a']],
    lobster: ['steamer', ['#e2473a', '#ffd23e', '#7cc25c']],
    shortbread: ['oven', ['#f6dfae', '#e8ac58', '#ffffff']],
    macaron: ['oven', ['#ff97a4', '#8fd4c0', '#fff6e4']],
    shell: ['oven', ['#f5d9a0', '#fff3dc', '#e8c07a']],
    pie: ['oven', ['#f08a35', '#f5d9a0', '#e0702a']],
    crumble: ['oven', ['#e8453c', '#d9a866', '#f2c46b']],
    buns: ['oven', ['#fff3dc', '#f5d9a0', '#ffffff']],
    pretzel: ['oven', ['#ffe9bd', '#c9762f', '#ffffff']],
    swirl: ['oven', ['#ffe9bd', '#a55a2c', '#fffdf6']],
    tart: ['oven', ['#e23a2c', '#f28a22', '#4fa350']],
    souffle: ['oven', ['#fffbee', '#ffe6ae', '#ffffff']],
    toast: ['pan', ['#fff6dc', '#ffcf4a', '#5a8a5a']],
    toastie: ['pan', ['#fff0cf', '#ffc22e', '#f3bd68']],
    crumpet: ['pan', ['#fdeecb', '#f7a315', '#fff0a0']],
    pancake: ['pan', ['#f9d593', '#fff3dc', '#f6a51e']],
    dumpling: ['steamer', ['#fffaf0', '#fff0c4', '#8fc27a']],
    blossom: ['shaker', ['#ff9fbd', '#ffc8d6', '#ffffff']],
    shake: ['blender', ['#ee3a50', '#fffaf0', '#f8a2b8']],
    coconut: ['blender', ['#ffffff', '#7fd8d2', '#eefcff']],
    peach: ['ice', ['#e8f8ff', '#ffbe72', '#ff8f62']],
    parfait: ['glass', ['#ee4a5f', '#fff8ee', '#ffcf3e']],
    sundae: ['glass', ['#45b5cb', '#ff93a9', '#fff3d0']],
    lolly: ['mould', ['#f4626c', '#ffd84e', '#5cb8ea']],
    trifle: ['glass', ['#ee4a5f', '#ffe08a', '#fffaf0']],
    float: ['glass', ['#6fc3c8', '#fffaf0', '#8fcf7a']],
    star: ['mould', ['#4a5cc8', '#8f8df0', '#ffd84a']],
  };
  const group = (...L) => {
      const g = new THREE.Group();
      g.add(...L);
      return g;
    },
    shape = (draw) => {
      const k = new Kit();
      draw(k);
      return k.mesh('folk', false);
    },
    ball = (k, c, p, s) => k.add(GEO.sph(9, 6), c, p, s, O, G, 0.1),
    // a wooden board, so that cold things do not stand in the fire
    board = () => shape((k) => (low(k, '#c98f66', [0, -0.03, 0], 0.4, 0.05, 1, 22), k.t('#a8704a', [0, -0.03, 0], 0.4, 0.02, TAU, [Math.PI / 2, 0, 0]))),
    wave = (u) => 4 * u * (1 - u);

  const WAYS = {
    kettle: {
      make: () => ({
        pot: group(
          shape((k) => {
            k.lathe(COPPER, [[0, 0.02], [0.23, 0.02], [0.29, 0.12], [0.27, 0.25], [0.17, 0.34], [0.1, 0.35]], O, 1, G);
            rod(k, COPPER, [[0.24, 0.12, 0], [0.36, 0.2, 0], [0.42, 0.34, 0]], [0.055, 0.045, 0.035], 7);
            rod(k, WOOD, [[-0.2, 0.3, 0], [-0.17, 0.52, 0], [0, 0.6, 0], [0.17, 0.52, 0], [0.18, 0.3, 0]], 0.028, 6);
          }),
        ),
        lid: shape((k) => (low(k, '#e8a468', [0, 0, 0], 0.12, 0.04, 1, 14), ball(k, '#5b3a30', [0, 0.05, 0], 0.035))),
        leaves: null,
      }),
      move({ pot, lid }, { k, u, t, turned, f }) {
        // it boils, rattles, and then pours itself into the cup
        const boil = smooth(0.15, 0.5, k) * (turned ? 0 : 1),
          tip = u < 1 ? wave(u) : 0,
          side = turned ? smooth(0, 0.3, u) : 0;
        pot.position.set(-0.1 * side, tip * 0.42 + Math.abs(Math.sin(t * 23)) * 0.012 * boil, -0.2 * side);
        pot.rotation.z = -tip * 0.95;
        pot.scale.setScalar(1 - 0.22 * side);
        lid.position.set(pot.position.x + Math.sin(pot.rotation.z) * -0.36 * pot.scale.x, pot.position.y + Math.cos(pot.rotation.z) * 0.36 * pot.scale.x + Math.abs(Math.sin(t * 19)) * 0.05 * boil, pot.position.z);
        lid.rotation.z = pot.rotation.z + Math.sin(t * 27) * 0.14 * boil;
        f.visible = turned;
        f.position.set(0.12, 0.02, 0.1);
        f.scale.setScalar(0.62 + 0.24 * Math.min(1, k));
      },
    },
    pot: {
      make: ([, , soup]) => ({
        pot: shape((k) => {
          k.lathe('#e0705a', [[0, 0], [0.27, 0], [0.31, 0.05], [0.31, 0.27], [0.33, 0.29], [0.3, 0.29], [0.28, 0.06], [0, 0.04]], O, 1, G);
          for (const s of [-1, 1]) rod(k, IRON, [[s * 0.31, 0.2, -0.07], [s * 0.4, 0.22, 0], [s * 0.31, 0.2, 0.07]], 0.022, 5);
        }),
        soup: shape((k) => {
          low(k, soup, [0, 0, 0], 0.285, 0.03, 1, 20);
          k.t(mixc(soup, '#ffffff', 0.35), [0.02, 0.018, 0], 0.15, 0.018, 5, [Math.PI / 2, 0, 0]);
          for (let i = 0; i < 6; i++) ball(k, mixc(soup, '#ffffff', 0.5), [Math.cos(i * 1.7) * (0.1 + (i % 3) * 0.06), 0.02, Math.sin(i * 1.7) * (0.1 + (i % 3) * 0.06)], [0.026, 0.014, 0.026]);
        }),
        spoon: shape((k) => (rod(k, WOOD, [[0, 0, 0], [0.05, 0.6, 0]], 0.022, 6), ball(k, WOOD, [0, 0, 0], [0.055, 0.03, 0.07]))),
      }),
      move({ pot, soup, spoon }, { k, u, t, turned, f }) {
        pot.position.set(0, 0, 0);
        soup.position.set(0, 0, 0);
        // the spoon goes round by itself; in the middle it whips up a wave
        const quick = u < 1 ? wave(u) : 0,
          a = t * 3.2 + quick * 7;
        soup.position.y = 0.13 + 0.09 * Math.min(1, k) + quick * 0.03;
        soup.rotation.y = -a * 0.7;
        soup.scale.y = 1 + quick * 3;
        spoon.position.set(Math.cos(a) * (0.13 + quick * 0.05), soup.position.y - 0.03, Math.sin(a) * (0.13 + quick * 0.05));
        spoon.rotation.set(Math.sin(a) * -0.2, 0, Math.cos(a) * 0.25);
        // done: a full cup stands in front
        const done = smooth(0.94, 1.06, k),
          s = 1 - 0.34 * done;
        for (const m of [pot, soup, spoon]) {
          m.position.x = m.position.x * s - 0.12 * done;
          m.position.y *= s;
          m.position.z = m.position.z * s - 0.2 * done;
          m.scale.set(s, m === soup ? soup.scale.y : s, s);
        }
        pot.rotation.z = quick * Math.sin(t * 30) * 0.03;
        f.visible = done > 0.02;
        f.position.set(0.12, 0, 0.12);
        f.scale.setScalar(0.78 * done);
      },
    },
    oven: {
      make: () => ({
        tin: shape((k) => {
          low(k, '#8fa0ae', [0, 0.02, 0], 0.36, 0.04, 1, 24);
          k.t('#c3d0d8', [0, 0.045, 0], 0.36, 0.03, TAU, [Math.PI / 2, 0, 0], G);
        }),
        dome: shape((k) => {
          // a little brick oven that opens like a mouth
          k.lathe('#d97b5a', [[0.4, 0], [0.41, 0.12], [0.36, 0.3], [0.24, 0.42], [0.08, 0.47], [0, 0.47]], O, 1, 'lit');
          k.t(CREAM, [0, 0.03, 0], 0.4, 0.05, TAU, [Math.PI / 2, 0, 0], 'lit');
          for (const [x, y] of [[-0.26, 0.24], [0.25, 0.27], [-0.1, 0.36], [0.13, 0.38]]) k.e('#e8957a', [x, y, Math.sqrt(Math.max(0, 0.155 - x * x - (y - 0.06) ** 2 * 0.9))], [0.055, 0.03, 0.02], [-0.7, x * 1.6, 0], 'lit');
          low(k, '#5a4048', [0, 0.14, 0.375], 0.15, 0.06, 1, 16, [Math.PI / 2, 0, 0]);
          low(k, '#ffb24a', [0, 0.13, 0.4], 0.115, 0.03, 1, 14, [Math.PI / 2, 0, 0], 'glow', 0);
          low(k, '#8c5a44', [0, 0.5, -0.05], 0.05, 0.12, 1, 8);
        }),
      }),
      move({ tin, dome }, { k, u, t, turned, f }) {
        // it bakes in there; in the middle the oven opens and the tin turns round
        const open = u < 1 ? Math.sin(u * Math.PI) : smooth(0.94, 1.06, k),
          puffs = 1 + Math.sin(t * 5) * 0.018 * (1 - open);
        dome.position.set(0, open * 0.5, open * -0.24);
        dome.rotation.x = -open * 0.7;
        dome.scale.set(puffs, 2 - puffs, puffs);
        const a = (turned ? Math.PI * smooth(0.15, 0.85, u) : 0) + Math.PI;
        tin.rotation.y = f.rotation.y = a;
        f.visible = open > 0.03;
        f.position.y = 0.04;
        f.scale.set(0.8, 0.3 + 0.55 * smooth(0.1, 0.9, k), 0.8); // it rises
      },
    },
    pan: {
      make: () => ({
        pan: shape((k) => {
          k.lathe(IRON, [[0, 0], [0.27, 0], [0.33, 0.1], [0.315, 0.1], [0.26, 0.03], [0, 0.025]], O, 1, G);
          k.cap(WOOD, [0.02, 0.09, 0.46], 0.04, 0.24, [Math.PI / 2 - 0.12, 0, 0]);
        }),
      }),
      move({ pan }, { k, u, t, burnt, f }) {
        const up = u < 1 ? wave(u) : 0,
          z = 0.66 + 0.3 * Math.min(1, k);
        f.visible = true;
        f.scale.set(z, z * (0.55 + 0.45 * Math.min(1, k)), z);
        f.position.y = 0.04 + up * 0.95;
        f.rotation.x = u < 1 ? -TAU * u : 0;
        for (const o of f.children) if (o !== f.userData.food) o.visible = k > 0.98; // no plate in the pan
        pan.rotation.x = u < 0.35 ? -Math.sin((u / 0.35) * Math.PI) * 0.35 : 0;
        pan.position.x = burnt ? 0 : Math.sin(t * 31) * 0.006;
      },
    },
    fryer: {
      make: () => ({
        pot: shape((k) => {
          k.lathe(IRON, [[0, 0], [0.29, 0], [0.33, 0.05], [0.35, 0.27], [0.32, 0.27], [0.3, 0.07], [0, 0.05]], O, 1, G);
          for (const s of [-1, 1]) rod(k, IRON, [[s * 0.34, 0.2, -0.07], [s * 0.43, 0.22, 0], [s * 0.34, 0.2, 0.07]], 0.022, 5);
        }),
        oil: shape((k) => low(k, '#ffc552', [0, 0, 0], 0.305, 0.03, 1, 20)),
        foam: shape((k) => {
          for (let i = 0; i < 16; i++) ball(k, i % 2 ? '#fff0b8' : '#ffe08a', [Math.cos(i * 2.4) * 0.066 * Math.sqrt(i), 0.02, Math.sin(i * 2.4) * 0.066 * Math.sqrt(i)], 0.026 + (i % 3) * 0.009);
        }),
        basket: shape((k) => {
          for (const [y, q] of [[0, 0.2], [0.07, 0.225], [0.14, 0.25]]) k.t('#aab4c0', [0, y, 0], q, 0.02, TAU, [Math.PI / 2, 0, 0]);
          for (let i = 0; i < 10; i++) rod(k, '#aab4c0', [[Math.cos(i * 0.628) * 0.2, 0, Math.sin(i * 0.628) * 0.2], [Math.cos(i * 0.628) * 0.25, 0.14, Math.sin(i * 0.628) * 0.25]], 0.009, 4);
          low(k, '#8d98a8', [0, -0.005, 0], 0.2, 0.012, 1, 14);
          rod(k, '#aab4c0', [[0, 0.14, 0.25], [0, 0.24, 0.42]], 0.018, 5);
          k.cap(WOOD, [0, 0.29, 0.5], 0.034, 0.16, [1.03, 0, 0]);
          for (let i = 0; i < 9; i++) k.x(i % 2 ? '#ffd35c' : '#f9bf45', [Math.cos(i * 2.4) * 0.05 * Math.sqrt(i), 0.07 + (i % 3) * 0.02, Math.sin(i * 2.4) * 0.05 * Math.sqrt(i)], 0.045, 0.045, 0.19, 0.01, [0.3, i * 1.3, 0]);
          k.s('#e9a03c', [0, 0.15, 0], [0.18, 0.06, 0.08], [0, 0.5, 0.1], G);
        }),
      }),
      move({ pot, oil, foam, basket }, { k, u, t, f }) {
        // down into the bubbles; in the middle the basket comes up for a good shake
        const up = u < 1 ? wave(u) : 0,
          done = smooth(0.94, 1.06, k),
          s = 1 - 0.34 * done,
          boil = smooth(0.1, 0.3, k) * (1 - up) * (1 - done);
        for (const m of [pot, oil, foam, basket]) {
          m.position.set(-0.12 * done, 0, -0.2 * done);
          m.scale.setScalar(s);
        }
        oil.position.y = 0.2 * s;
        foam.position.y = (0.2 + Math.sin(t * 17) * 0.008) * s;
        foam.scale.set(s, s * Math.max(0.01, boil * (1.1 + Math.sin(t * 13) * 0.3)), s);
        foam.rotation.y = Math.sin(t * 1.3) * 0.4;
        basket.position.y = (0.1 + up * 0.42 + 0.16 * done + Math.sin(t * 21) * 0.006 * boil) * s;
        basket.rotation.z = up * Math.sin(t * 24) * 0.12;
        basket.rotation.x = up * 0.12;
        basket.visible = done < 0.5;
        f.visible = done > 0.02;
        f.position.set(0.12, 0, 0.12);
        f.scale.setScalar(0.78 * done);
      },
    },
    steamer: {
      make: () => {
        const ring = (c) =>
          shape((k) => {
            k.lathe(c, [[0.3, 0], [0.34, 0], [0.34, 0.14], [0.3, 0.14], [0.3, 0.03], [0, 0.03]], O, 1, 'lit');
            for (const y of [0.03, 0.11]) k.t('#a86f3a', [0, y, 0], 0.342, 0.016, TAU, [Math.PI / 2, 0, 0]);
          });
        return {
          low: ring('#dfa963'),
          top: ring('#e8ba78'),
          lid: shape((k) => {
            k.lathe('#dfa963', [[0.35, 0], [0.35, 0.03], [0.24, 0.1], [0, 0.13]], O, 1, 'lit');
            for (let i = 0; i < 8; i++) rod(k, '#b98144', [[0, 0.135, 0], [Math.cos(i * 0.785) * 0.33, 0.04, Math.sin(i * 0.785) * 0.33]], 0.009, 4);
            ball(k, '#a86f3a', [0, 0.15, 0], [0.05, 0.035, 0.05]);
          }),
        };
      },
      move({ low: a, top: b, lid }, { k, u, t, turned, f }) {
        // the lid hops on the steam; in the middle the two baskets change places
        const swap = u < 1 ? smooth(0, 1, u) : 0,
          up = u < 1 ? wave(u) : 0,
          done = smooth(0.94, 1.06, k),
          hop = Math.max(0, Math.sin(t * 9)) ** 4 * 0.07 * smooth(0.2, 0.5, k) * (1 - done);
        a.position.set(Math.sin(swap * Math.PI) * 0.24, 0.15 * swap, Math.sin(swap * Math.PI) * 0.22);
        b.position.set(Math.sin(swap * Math.PI) * -0.24, 0.15 * (1 - swap) + Math.sin(swap * Math.PI) * 0.12, Math.sin(swap * Math.PI) * -0.22);
        lid.position.set(done * 0.38, 0.3 + up * 0.35 + hop - done * 0.26, -done * 0.12);
        lid.rotation.z = Math.sin(t * 9) * hop * 1.6 - done * 1.05;
        f.visible = done > 0.02 && turned;
        f.position.y = 0.16;
        f.scale.setScalar(0.72);
      },
    },
    shaker: {
      cold: 1,
      make: () => ({
        board: board(),
        can: shape((k) => {
          k.lathe('#c9dbe2', [[0, 0], [0.13, 0], [0.18, 0.34], [0.17, 0.36], [0.12, 0.44], [0.08, 0.46], [0.08, 0.54], [0, 0.55]], O, 1, G);
          k.t('#8fb0bc', [0, 0.35, 0], 0.18, 0.02, TAU, [Math.PI / 2, 0, 0], G);
          for (let i = 0; i < 5; i++) ball(k, '#ff9fbd', [Math.cos(i * 1.257) * 0.045, 0.2 + Math.sin(i * 1.257) * 0.045, 0.158], [0.03, 0.03, 0.012]);
          ball(k, '#ffd24d', [0, 0.2, 0.165], [0.022, 0.022, 0.012]);
        }),
      }),
      move({ can }, { k, u, t, turned, f }) {
        // shaken, not stirred; then it pours pink
        const tip = u < 1 ? wave(u) : 0,
          go = turned ? 0 : smooth(0.05, 0.15, k),
          side = turned ? smooth(0, 0.4, u) : 0;
        can.position.set(Math.sin(t * 21) * 0.03 * go - side * 0.24, Math.abs(Math.sin(t * 13)) * 0.12 * go + tip * 0.42, -0.16 * side);
        can.rotation.z = Math.sin(t * 21) * 0.24 * go - tip * 1.7;
        can.scale.setScalar(1 - 0.25 * side);
        f.visible = turned;
        f.position.set(0.1, 0, 0.08);
        f.scale.set(0.8, 0.8 * (0.2 + 0.8 * smooth(0.2, 1, u) * Math.min(1, 0.6 + 0.4 * k)), 0.8);
      },
    },
    ice: {
      cold: 1,
      make: () => ({
        board: board(),
        mill: shape((k) => {
          k.lo('#5fb3d4', [0, 0.3, -0.3], 0.16, 0.62, 0.12, 0.04);
          k.lo('#5fb3d4', [0, 0.62, -0.12], 0.3, 0.12, 0.46, 0.05);
          k.x('#dff6ff', [0, 0.52, 0], 0.2, 0.14, 0.2, 0.04, O, G);
        }),
        wheel: shape((k) => {
          k.t('#ffcf4a', [0, 0, 0], 0.13, 0.024, TAU, O, G);
          rod(k, '#ffcf4a', [[-0.12, 0, 0], [0.12, 0, 0]], 0.014, 5);
          ball(k, '#e0705a', [0.12, 0, 0.05], 0.035);
        }),
      }),
      move({ mill, wheel }, { k, u, t, turned, f }) {
        // the crank turns and snow falls into the bowl; the syrup comes last
        const quick = u < 1 ? wave(u) : 0,
          run = k < 1 ? 1 : 0;
        wheel.position.set(0.18, 0.62, -0.12);
        wheel.rotation.set(0, Math.PI / 2, 0);
        wheel.rotateZ(run * (t * 5) + quick * 9);
        mill.position.x = run * Math.sin(t * 24) * 0.004;
        f.visible = true;
        f.position.set(0, 0, 0.02);
        const s = 0.35 + 0.5 * smooth(0, 1, k);
        f.scale.set(0.62 + 0.2 * Math.min(1, k), s * (1 + quick * 0.12), 0.62 + 0.2 * Math.min(1, k));
      },
    },
    glass: {
      cold: 1,
      make: ([, C]) => ({
        board: board(),
        spoon: shape((k) => (rod(k, '#c9d6dc', [[0, 0, 0], [0.04, 0.5, 0]], 0.014, 5), ball(k, '#c9d6dc', [0, 0, 0], [0.05, 0.02, 0.065]), ball(k, C[1], [0, 0.03, 0], [0.05, 0.04, 0.055]))),
      }),
      move({ spoon }, { k, u, t, turned, f }) {
        // one layer after the other, a spoonful at a time
        const n = 4,
          q = Math.min(1, k) * n,
          part = q % 1,
          dip = k < 1 ? Math.sin(Math.min(1, part * 1.6) * Math.PI) : 0,
          quick = u < 1 ? wave(u) : 0,
          high = 0.12 + 0.88 * Math.min(1, (Math.floor(q) + smooth(0.45, 0.8, part)) / n);
        f.visible = true;
        f.position.y = quick * 0.3;
        f.rotation.y = turned ? TAU * smooth(0, 1, u) : 0;
        f.scale.set(0.85, 0.85 * (k < 1 ? high : 1) * (1 + (k < 1 ? Math.sin(part * 9) * 0.03 : 0)), 0.85);
        spoon.visible = k < 1;
        spoon.position.set(0.3 - dip * 0.26, 0.2 + high * 0.5 - dip * 0.06, 0.12);
        spoon.rotation.z = -0.35 + dip * 0.8;
      },
    },
    mould: {
      cold: 1,
      make: () => ({
        board: board(),
        cup: shape((k) => {
          k.lathe('#d9a24a', [[0, 0.44], [0.12, 0.44], [0.24, 0.36], [0.3, 0.2], [0.33, 0.02], [0.35, 0], [0.32, 0]], O, 1, G);
          for (let i = 0; i < 8; i++) k.cap('#e8b95e', [Math.cos(i * 0.785) * 0.27, 0.24, Math.sin(i * 0.785) * 0.27], 0.035, 0.2, [Math.sin(i * 0.785) * -0.35, 0, Math.cos(i * 0.785) * 0.35], G);
        }),
      }),
      move({ cup }, { k, u, t, turned, f }) {
        // it sets in its mould, which is lifted off, and out comes the wobble
        const off = turned ? smooth(0, 0.7, u) : 0,
          up = u < 1 ? wave(u) : 0,
          soft = turned ? Math.exp(-Math.max(0, (k - 0.5) * 3)) : 0;
        cup.position.set(off * -0.12, up * 0.6 + off * 0.02, off * -0.36);
        cup.rotation.set(-off * 0.3, 0, Math.sin(t * 8) * 0.03 * (1 - off));
        cup.scale.setScalar(1 - 0.35 * off);
        f.visible = turned;
        f.position.y = 0;
        f.scale.set(0.84 + Math.sin(t * 14) * 0.05 * soft, 0.84 - Math.sin(t * 14) * 0.07 * soft, 0.84 + Math.cos(t * 14) * 0.05 * soft);
        f.rotation.z = Math.sin(t * 11) * 0.05 * soft;
      },
    },
  };

  // everything for one dish: { g, move(o) }
  function start(dish) {
    const how = HOW[dish] || HOW.toast,
      way = WAYS[how[0]],
      g = new THREE.Group(),
      f = food3(dish),
      part = way.make([how[0], how[1], how[2]]),
      crumbs = [0, 1, 2, 3, 4].map((i) => {
        const m = shape((k) => ball(k, how[1][i % 3], O, [0.05, 0.04, 0.045]));
        g.add(m);
        return m;
      }),
      bad = shape((k) => {
        if (way.cold) {
          // cold things melt
          for (let i = 0; i < 6; i++) k.add(GEO.cyl(1, 16), i % 2 ? how[1][1] : how[1][0], [Math.cos(i) * 0.12, 0.01 + i * 0.004, Math.sin(i * 1.4) * 0.1], [0.2 - i * 0.012, 0.012, 0.17], O, G, 0);
        } else for (let i = 0; i < 6; i++) ball(k, i % 2 ? '#3a3038' : '#554450', [Math.cos(i) * 0.11, 0.09 + (i % 3) * 0.04, Math.sin(i * 1.2) * 0.1], [0.12, 0.08, 0.11]);
      });
    for (const p of Object.values(part)) p && g.add(p);
    g.add(f, bad);
    return {
      g,
      dish,
      cold: !!way.cold,
      move({ k, flip, burnt, t }) {
        const turned = flip !== undefined;
        way.move(part, { k, u: turned ? Math.min(1, flip / 0.8) : 1, turned, t, burnt, f });
        bad.visible = !!burnt;
        if (burnt) f.visible = false;
        // what goes in hops in, one after the other
        crumbs.forEach((m, i) => {
          const q = clamp((k - i * 0.035) / 0.16, 0, 1);
          m.visible = q > 0 && q < 1;
          m.position.set((1 - q) * (i % 2 ? 0.5 : -0.5) * (0.6 + i * 0.1), 0.18 + 4 * q * (1 - q) * 0.5, (1 - q) * -0.28);
          m.rotation.set(q * 6, i, q * 4);
        });
      },
      gone() {
        // the food keeps its shape for the next time; the rest was made for this ring
        for (const o of [...Object.values(part), ...crumbs, bad]) o && o.traverse((q) => q.geometry?.dispose());
      },
    };
  }
  return { start, HOW, WAYS, bits: { group, shape, ball, board, wave, rod, low }, cold: (dish) => !!WAYS[(HOW[dish] || HOW.toast)[0]].cold };
})();
