/* Pets. Those who come along roam around you, each in its own place, and now and then do something of their own: ACTS, below.
   Those told to stay (S.stay) laze about at the cafe. Bought in game.js (S.pets, S.pet), listed in data.js (PETS). A few small meshes each: body, head, tail, legs. */
const Pets = (() => {
  const DARK = '#33303f',
    // The cheeks stay on the head. Both eyes ride on a single bone in the same skinned mesh.
    cheeks = (k, [x, y, z, r, blush = '#ff9f9f']) => {
      if (blush) for (const s of [-1, 1]) k.e(blush, [s * (x + r * 1.5), y - r * 1.5, z - r * 0.5], [r * 0.9, r * 0.55, r * 0.35], undefined, undefined, 0);
    },
    eye = function (k) {
      const [x, , , r] = this.face;
      for (const s of [-1, 1]) {
        k.s(DARK, [s * x, 0, 0], [r, r * 1.2, r * 0.6], undefined, undefined, 0);
        k.e('#ffffff', [s * x + r * 0.3, r * 0.45, r * 0.5], r * 0.34, undefined, undefined, 0);
      }
    },
    leg = (k, x, z, h, r, c, paw = c) => {
      k.c(c, [x, -h / 2, z], r, h, 0.95);
      k.s(paw, [x, -h + r * 0.55, z + r * 0.35], [r * 1.12, r * 0.62, r * 1.35]);
    },
    FUR = '#e59a4f', BACK = '#b8682f', EAR = '#cf8038', MILK = '#fff6e6', // the puppy's
    paw = (k, y, z) => {
      k.s(MILK, [0, y, z], [0.06, 0.034, 0.075]);
      for (const x of [-0.032, 0, 0.032]) k.e(MILK, [x, y - 0.004, z + 0.056 - Math.abs(x) * 0.35], [0.021, 0.024, 0.026]);
      for (const x of [-0.016, 0.016]) k.e('#d9b48c', [x, y + 0.006, z + 0.074], [0.004, 0.013, 0.009], undefined, undefined, 0);
    },
    // hip: how high the legs hang from. neck: where the head sits. rump: where the tail starts. sit: how far the body leans back to sit
    MAKE = {
      duck: {
        face: [0.095, 0.19, 0.17, 0.034], eye,
        hip: 0.13, neck: [0, 0.4, 0.1], rump: [0, 0.29, -0.24], sit: 0, tall: 0.75, waddle: 1,
        body(k) {
          k.s('#ffd95e', [0, 0.26, 0], [0.22, 0.19, 0.25]);
          k.s('#ffe98f', [0, 0.23, 0.1], [0.17, 0.14, 0.17]);
          for (const s of [-1, 1]) {
            k.s('#f7c23f', [s * 0.2, 0.27, -0.03], [0.055, 0.1, 0.16], [0.25, 0, s * 0.12]);
            k.e('#f7c23f', [s * 0.21, 0.31, -0.17], [0.035, 0.05, 0.07], [0.6, 0, 0]);
          }
          k.t('#5aa7d8', [0, 0.4, 0.07], 0.12, 0.24, TAU, [1.45, 0, 0]);
          k.e('#5aa7d8', [0.09, 0.37, 0.19], [0.06, 0.05, 0.03], [0, 0, 0.6]);
          k.e('#5aa7d8', [0.03, 0.34, 0.21], [0.035, 0.07, 0.025], [0, 0, -0.3]);
        },
        head(k) {
          k.s('#ffd95e', [0, 0.17, 0.02], [0.2, 0.185, 0.185]);
          k.s('#ff9a3d', [0, 0.135, 0.215], [0.085, 0.032, 0.075], [0.08, 0, 0]);
          k.s('#ee7f2a', [0, 0.112, 0.2], [0.065, 0.02, 0.055]);
          cheeks(k, this.face);
          for (const [x, a] of [[-0.02, 0.5], [0.02, -0.2], [0.05, -0.8]]) k.e('#ffe98f', [x, 0.37, -0.01], [0.018, 0.06, 0.018], [-0.3, 0, a]);
        },
        tail(k) {
          k.k('#f7c23f', [0, 0.03, -0.05], 0.075, 0.16, [-1.1, 0, 0]);
        },
        legs(k, s) {
          k.c('#ff9a3d', [s * 0.09, -0.06, 0.02], 0.022, 0.12);
          k.s('#ff9a3d', [s * 0.09, -0.115, 0.06], [0.06, 0.016, 0.075]);
        },
      },
      // Biscuit: big paws to grow into, one ear that stands half up and one that never does, a patch over one eye and a biscuit on the collar.
      // The ears, the eyes, the brows and the jaw are pieces of their own, so that a face can beg.
      pup: {
        hip: 0.19, neck: [0, 0.45, 0.22], rump: [0, 0.37, -0.27], sit: 0.62, tall: 1,
        ears: [0.165, 0.285, -0.015], eyes: [0, 0.165, 0.185], brows: [0.095, 0.262, 0.163], chin: [0, 0.062, 0.12],
        body(k) {
          k.s(FUR, [0, 0.315, -0.02], [0.17, 0.165, 0.29]);
          k.s(FUR, [0, 0.3, -0.17], [0.19, 0.175, 0.165]); // a round behind
          k.s(BACK, [0.02, 0.37, -0.09], [0.14, 0.125, 0.2]); // a saddle of darker fur
          k.s(MILK, [0, 0.245, 0.03], [0.135, 0.12, 0.25]);
          k.s(MILK, [0, 0.31, 0.17], [0.145, 0.165, 0.125]);
          // the ruff: soft tufts, one row over the other
          for (const [x, y, z, r, a] of [[0, 0.205, 0.235, 0.062, 0], [-0.062, 0.24, 0.232, 0.06, -0.3], [0.062, 0.24, 0.232, 0.06, 0.3], [-0.098, 0.3, 0.198, 0.06, -0.5], [0.098, 0.3, 0.198, 0.06, 0.5], [0, 0.28, 0.25, 0.07, 0]]) k.s(MILK, [x, y, z], [r, r * 1.35, r * 0.7], [-0.35, 0, a]);
          k.t('#e8566f', [0, 0.398, 0.19], 0.136, 0.2, TAU, [Math.PI / 2 + 0.42, 0, 0]);
          // a biscuit with a bite out of it
          k.s('#ffd24d', [0, 0.3, 0.338], [0.046, 0.046, 0.017], [-0.2, 0, 0]);
          for (const [x, y] of [[-0.016, 0.31], [0.015, 0.315], [0, 0.286]]) k.e('#a8702c', [x, y, 0.3545], [0.007, 0.007, 0.004], undefined, undefined, 0);
        },
        head(k) {
          k.s(FUR, [0, 0.165, -0.005], [0.225, 0.2, 0.195]);
          for (const s of [-1, 1]) {
            k.s(FUR, [s * 0.13, 0.1, 0.03], [0.1, 0.095, 0.12]); // cheeks
            k.s(FUR, [s * 0.19, 0.075, 0.0], [0.06, 0.034, 0.06], [0, 0, s * -0.7]); // and the fluff on them
            k.s(MILK, [s * 0.052, 0.082, 0.165], [0.075, 0.06, 0.075]); // the two sides of the muzzle
            k.e('#ff9f9f', [s * 0.158, 0.105, 0.13], [0.036, 0.022, 0.014], [0, s * 0.75, 0], undefined, 0);
            for (const [x, y] of [[0.07, 0.085], [0.088, 0.068]]) k.e('#d9b48c', [s * x, y, 0.232 - x * 0.25], 0.0062, undefined, undefined, 0); // where whiskers grow
          }
          k.s(MILK, [0, 0.225, 0.135], [0.036, 0.115, 0.06], [-0.42, 0, 0]); // the blaze
          k.s(BACK, [0.1, 0.185, 0.095], [0.098, 0.1, 0.095]); // the patch
          k.s(MILK, [0, 0.112, 0.18], [0.045, 0.04, 0.06]);
          k.s(DARK, [0, 0.128, 0.24], [0.041, 0.03, 0.026], undefined, undefined, 0);
          k.e('#ffffff', [0.012, 0.142, 0.26], [0.012, 0.007, 0.006], undefined, undefined, 0);
          // a cow-lick
          for (const [x, y, z, a, h] of [[-0.03, 0.36, 0.045, 0.6, 0.045], [0.006, 0.372, 0.05, 0.1, 0.056], [0.036, 0.36, 0.045, -0.45, 0.042]]) k.s(FUR, [x, y, z], [0.022, h, 0.026], [0.75, 0, a]);
        },
        // s 1: the one with the patch, always down. s -1: half up, and the tip falls over
        ear(k, s) {
          if (s > 0) {
            k.s(BACK, [0.035, -0.012, 0], [0.066, 0.052, 0.05], [0, 0, -0.5]);
            k.s(BACK, [0.075, -0.1, 0.012], [0.066, 0.125, 0.036], [0.05, 0.25, 0.16]);
            k.s('#f2b7a4', [0.052, -0.1, 0.002], [0.05, 0.1, 0.03], [0.05, 0.25, 0.16]);
          } else {
            k.s(EAR, [-0.022, 0.05, -0.005], [0.068, 0.092, 0.042], [0.1, 0, 0.3]);
            k.s('#f2b7a4', [-0.018, 0.052, 0.016], [0.044, 0.068, 0.03], [0.1, 0, 0.3]);
            k.s(EAR, [-0.052, 0.1, 0.035], [0.062, 0.036, 0.062], [0.75, 0, 0.45]);
            k.s(EAR, [-0.063, 0.068, 0.072], [0.048, 0.056, 0.022], [0.12, -0.2, 0.3]);
          }
        },
        eye(k) {
          for (const s of [-1, 1]) {
            k.s('#2b2430', [s * 0.095, 0, 0], [0.04, 0.05, 0.022], [0, s * 0.3, 0], undefined, 0);
            k.s('#7a4a2e', [s * 0.095, -0.016, 0.0085], [0.029, 0.026, 0.0165], [0, s * 0.3, 0], undefined, 0);
            k.e('#ffffff', [s * 0.095 + 0.012, 0.02, 0.0205], 0.0145, undefined, undefined, 0);
            k.e('#ffffff', [s * 0.095 - 0.014, -0.014, 0.0225], 0.007, undefined, undefined, 0);
          }
        },
        brow: (k, s) => k.s(s > 0 ? '#f6d3a0' : BACK, [0, 0, 0], [0.032, 0.0155, 0.016], [0, s * 0.4, 0], undefined, 0),
        jaw(k) {
          k.s('#8a3f48', [0, -0.002, 0.04], [0.048, 0.016, 0.055], undefined, undefined, 0);
          k.s(MILK, [0, -0.018, 0.035], [0.056, 0.026, 0.064]);
          k.s('#ff8f9c', [0, 0.004, 0.066], [0.031, 0.012, 0.056], [0.32, 0, 0], undefined, 0);
          k.s('#f07787', [0, 0.013, 0.072], [0.004, 0.007, 0.046], [0.32, 0, 0], undefined, 0);
        },
        tail(k) {
          // a plume that curls over the back
          for (const [y, z, r, c, a] of [[0.02, -0.02, 0.056, FUR, -0.5], [0.075, -0.05, 0.072, FUR, -0.35], [0.14, -0.062, 0.082, FUR, 0], [0.2, -0.045, 0.078, MILK, 0.5], [0.24, -0.005, 0.06, MILK, 1], [0.255, 0.035, 0.036, MILK, 1.3]]) k.s(c, [0, y, z], [r * 0.82, r * 1.12, r], [a, 0, 0]);
        },
        four: [[0.092, 0.16], [0.1, -0.18]], // where the fore and the hind legs hang: x, z
        fore(k) {
          k.c(FUR, [0, -0.045, 0], 0.056, 0.11, 0.95);
          k.c(MILK, [0, -0.125, 0], 0.05, 0.09, 1.1);
          paw(k, -0.16, 0.022);
        },
        hind(k, s) {
          k.s(FUR, [s * 0.022, -0.015, 0.012], [0.074, 0.105, 0.105]); // the thigh
          k.c(MILK, [0, -0.12, 0], 0.048, 0.1, 1.05);
          paw(k, -0.16, 0.026);
        },
      },
      kitten: {
        face: [0.095, 0.155, 0.16, 0.04], eye,
        hip: 0.2, neck: [0, 0.42, 0.21], rump: [0, 0.36, -0.24], sit: 0.75, tall: 0.95,
        body(k) {
          k.s('#fffaf2', [0, 0.31, 0], [0.145, 0.145, 0.27]);
          k.s('#f2a35c', [0.05, 0.38, -0.08], [0.11, 0.09, 0.13]);
          k.s('#5d5a6b', [-0.06, 0.37, 0.09], [0.095, 0.085, 0.09]);
          k.t('#4aa3a8', [0, 0.4, 0.17], 0.1, 0.17, TAU, [1.05, 0, 0]);
          k.e('#ffd24d', [0, 0.33, 0.26], 0.033);
        },
        head(k) {
          k.s('#fffaf2', [0, 0.15, 0.01], [0.21, 0.18, 0.175]);
          k.s('#f2a35c', [0.1, 0.24, -0.01], [0.12, 0.1, 0.14]);
          k.s('#5d5a6b', [-0.11, 0.24, -0.02], [0.11, 0.095, 0.135]);
          k.s('#ffffff', [0, 0.085, 0.15], [0.075, 0.05, 0.05]);
          k.e('#ff8f9c', [0, 0.115, 0.197], [0.02, 0.014, 0.012], undefined, undefined, 0);
          cheeks(k, this.face);
          for (const s of [-1, 1]) {
            const c = s > 0 ? '#f2a35c' : '#5d5a6b';
            k.k(c, [s * 0.125, 0.335, -0.01], 0.08, 0.16, [0, 0, s * -0.28]);
            k.k('#ffc2c4', [s * 0.122, 0.325, 0.025], 0.045, 0.1, [0, 0, s * -0.28]);
          }
        },
        tail(k) {
          k.tube('#5d5a6b', [[0, 0, 0.02], [0, 0.03, -0.1], [0, 0.14, -0.16], [0.02, 0.26, -0.13]], 0.034);
          k.e('#fffaf2', [0.022, 0.28, -0.125], [0.04, 0.05, 0.04]);
        },
        four: [[0.075, 0.16], [0.08, -0.17]], // where the fore and the hind legs hang: x, z
        fore: (k) => leg(k, 0, 0, 0.2, 0.04, '#fffaf2'),
        hind: (k, s) => leg(k, 0, 0, 0.2, 0.043, s > 0 ? '#fffaf2' : '#f2a35c', '#fffaf2'),
      },
      panda: {
        face: [0.095, 0.17, 0.16, 0.038, ''], eye,
        hip: 0.18, neck: [0, 0.42, 0.22], rump: [0, 0.34, -0.26], sit: 0.7, tall: 0.95,
        body(k) {
          k.s('#c8623a', [0, 0.31, -0.01], [0.175, 0.17, 0.29]);
          k.s('#4a3238', [0, 0.23, 0.02], [0.14, 0.11, 0.25]);
          k.t('#8fc46a', [0, 0.41, 0.17], 0.115, 0.22, TAU, [1.0, 0, 0]);
          k.s('#a9dd80', [0.06, 0.37, 0.27], [0.06, 0.03, 0.045], [0.6, 0.3, 0.7]);
        },
        head(k) {
          k.s('#d06f42', [0, 0.15, 0], [0.225, 0.185, 0.18]);
          k.s('#fff3e2', [0, 0.075, 0.13], [0.095, 0.065, 0.085]);
          for (const s of [-1, 1]) {
            k.s('#fff3e2', [s * 0.15, 0.1, 0.1], [0.07, 0.075, 0.06]);
            k.s('#fff3e2', [s * 0.1, 0.235, 0.135], [0.045, 0.028, 0.025], [0, 0, s * 0.3]);
            k.s('#8f3f2c', [s * 0.11, 0.09, 0.155], [0.024, 0.06, 0.03], [0, 0, s * 0.35]);
            k.s('#fff3e2', [s * 0.17, 0.31, -0.02], [0.082, 0.085, 0.04]);
            k.s('#8f3f2c', [s * 0.17, 0.3, 0.012], [0.05, 0.052, 0.025]);
          }
          k.s(DARK, [0, 0.105, 0.212], [0.032, 0.022, 0.018]);
          cheeks(k, this.face);
        },
        tail(k) {
          for (let i = 0; i < 6; i++) k.s(i % 2 ? '#f0b07c' : i === 5 ? '#6f3a30' : '#c8623a', [0, 0.02 + i * i * 0.009, -0.05 - i * 0.062], [0.09 - Math.abs(i - 2) * 0.008, 0.09 - Math.abs(i - 2) * 0.008, 0.055]);
        },
        four: [[0.1, 0.15], [0.1, -0.17]], // where the fore and the hind legs hang: x, z
        fore: (k) => leg(k, 0, 0, 0.18, 0.05, '#4a3238'),
        hind: (k, s) => leg(k, 0, 0, 0.18, 0.054, '#4a3238'),
      },
      penguin: {
        face: [0.085, 0.16, 0.18, 0.034], eye,
        hip: 0.07, neck: [0, 0.42, 0], rump: [0, 0.13, -0.18], sit: 0, tall: 0.95, waddle: 1.3,
        body(k) {
          k.s('#5b7fa8', [0, 0.27, -0.01], [0.21, 0.25, 0.19]);
          k.s('#fffdf6', [0, 0.24, 0.06], [0.165, 0.2, 0.145]);
          for (const s of [-1, 1]) k.s('#4a6b92', [s * 0.215, 0.27, 0], [0.035, 0.14, 0.075], [0.15, 0, s * 0.35]);
          k.t('#e8566f', [0, 0.43, 0.005], 0.145, 0.24, TAU, [Math.PI / 2, 0, 0]);
          k.lo('#e8566f', [0.085, 0.35, 0.165], 0.07, 0.17, 0.035, 0.015, [-0.15, 0, 0.12]);
          k.lo('#fff3e0', [0.092, 0.285, 0.176], 0.072, 0.03, 0.036, 0.01, [-0.15, 0, 0.12]);
        },
        head(k) {
          k.s('#5b7fa8', [0, 0.16, 0], [0.205, 0.185, 0.185]);
          for (const s of [-1, 1]) k.s('#fffdf6', [s * 0.07, 0.13, 0.085], [0.105, 0.115, 0.115]);
          k.k('#ffb03c', [0, 0.115, 0.225], 0.04, 0.085, [Math.PI / 2, 0, 0]);
          cheeks(k, this.face);
          k.e('#4a6b92', [0.01, 0.36, -0.02], [0.02, 0.055, 0.02], [-0.4, 0, -0.3]);
          k.e('#4a6b92', [-0.02, 0.35, -0.02], [0.018, 0.045, 0.018], [-0.4, 0, 0.4]);
        },
        tail(k) {
          k.k('#4a6b92', [0, 0, -0.03], 0.06, 0.1, [-1.9, 0, 0]);
        },
        legs(k, s) {
          k.s('#ffb03c', [s * 0.09, -0.045, 0.07], [0.07, 0.028, 0.095]);
        },
      },
      turtle: {
        face: [0.085, 0.15, 0.175, 0.032], eye,
        hip: 0.13, neck: [0, 0.19, 0.29], rump: [0, 0.14, -0.33], sit: 0, tall: 0.8, slow: 1,
        body(k) {
          k.s('#e8d9a0', [0, 0.17, 0], [0.27, 0.09, 0.33]);
          k.add(G3('shell', () => new THREE.SphereGeometry(1, 16, 7, 0, TAU, 0, 1.7)), '#8a6a4e', [0, 0.18, 0], [0.3, 0.24, 0.355]);
          // a small garden on its back
          k.add(G3('moss', () => new THREE.SphereGeometry(1, 14, 5, 0, TAU, 0, 1.05)), '#86bd5c', [0, 0.2, 0], [0.31, 0.25, 0.365]);
          for (let i = 0; i < 7; i++) k.e(i % 2 ? '#74ab4e' : '#9ccc6c', [Math.cos(i * 0.9) * 0.22, 0.33, Math.sin(i * 0.9) * 0.27], [0.06, 0.035, 0.06]);
          k.c('#8a5c3e', [-0.03, 0.52, -0.05], 0.022, 0.17, 0.7);
          for (const [x, y, z, r] of [[-0.03, 0.66, -0.05, 0.12], [0.06, 0.6, -0.02, 0.075], [-0.11, 0.61, -0.07, 0.07]]) k.s('#6fb35a', [x, y, z], [r, r * 0.85, r]);
          for (const [x, z, c] of [[0.13, 0.1, '#ff9fbd'], [-0.12, 0.14, '#ffe27a'], [0.12, -0.16, '#ffffff'], [0.02, 0.2, '#b99af0']]) {
            k.c('#5da552', [x, 0.42, z], 0.008, 0.08);
            for (let i = 0; i < 5; i++) k.e(c, [x + Math.cos(i * 1.257) * 0.026, 0.465, z + Math.sin(i * 1.257) * 0.026], [0.02, 0.012, 0.02]);
            k.e('#ffcf4a', [x, 0.472, z], 0.014);
          }
        },
        head(k) {
          k.s('#a8cf7e', [0, 0.04, -0.07], [0.075, 0.075, 0.13], [-0.4, 0, 0]);
          k.s('#a8cf7e', [0, 0.13, 0.07], [0.145, 0.125, 0.135]);
          cheeks(k, this.face);
          k.e('#8db865', [0, 0.115, 0.205], [0.012, 0.006, 0.006]);
        },
        tail(k) {
          k.k('#a8cf7e', [0, 0, -0.03], 0.035, 0.1, [-1.75, 0, 0]);
        },
        legs(k, s) {
          leg(k, s * 0.2, 0.19, 0.13, 0.065, '#a8cf7e');
          leg(k, -s * 0.2, -0.2, 0.13, 0.065, '#a8cf7e');
        },
      },
      jelly: {
        face: [0.09, 0, 0.19, 0.034, '#ff9fc4'], eye,
        hip: 0.62, neck: [0, 0.62, 0], rump: [0, 0.6, 0], sit: 0, tall: 1.35, float: 1,
        body(k) {
          const bell = G3('bell', () => new THREE.SphereGeometry(1, 18, 9, 0, TAU, 0, 1.75));
          k.add(bell, '#c9c4ff', [0, 0.6, 0], [0.27, 0.27, 0.27], undefined, undefined, 0);
          k.add(bell, '#e9e4ff', [0, 0.655, -0.01], [0.22, 0.235, 0.22], undefined, undefined, 0);
          for (let i = 0; i < 10; i++) k.e('#ffd6ea', [Math.cos(i * 0.628) * 0.255, 0.555, Math.sin(i * 0.628) * 0.255], [0.075, 0.045, 0.075], undefined, undefined, 0);
          for (const [x, z] of [[-0.09, -0.12], [0.11, -0.09], [0, 0.02]]) k.s('#fff3b0', [x, 0.845, z], [0.035, 0.02, 0.035], undefined, 'glow', 0);
        },
        head(k) {
          // only the face; the bell is the head
          k.push(0, 0.03, 0.06);
          cheeks(k, this.face);
          k.e('#7a6bb0', [0, -0.045, 0.2], [0.022, 0.01, 0.01], undefined, undefined, 0);
          k.pop();
        },
        tail(k) {
          for (const [x, z] of [[-0.05, 0], [0.05, 0.03]]) k.tube('#ffd6ea', [[x, -0.05, z], [x * 2, -0.16, z], [x, -0.27, z - 0.04], [x * 1.8, -0.36, z - 0.06]], 0.026);
        },
        legs(k, s) {
          for (const [x, z] of [[s * 0.15, 0.09], [-s * 0.13, -0.12]]) k.tube('#bfb8ff', [[x, -0.02, z], [x * 1.3, -0.13, z], [x, -0.24, z], [x * 1.25, -0.33, z]], 0.018);
        },
      },
    };
  const kept = {};
  function part(id, name, arg) {
    const key = id + name + (arg || '');
    return (kept[key] ||= (() => {
      const k = new Kit();
      MAKE[id][name](k, arg);
      return k.mesh('folk');
    })()).clone();
  }
  // Body, head, tail and legs are drawn as one: every point follows the part it belongs to, as in people (models.js)
  const skins = {};
  function skin(id, all, parts) {
    const soft = parts.map((p) => p.children.find((q) => q.material === MAT.folk));
    const geo = (skins[id] ||= (() => {
      const g = new THREE.BufferGeometry(),
        n = soft.reduce((s, q) => s + (q ? q.geometry.attributes.position.count : 0), 0),
        A = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), color: new Float32Array(n * 3), aT: new Int16Array(n * 4), skinIndex: new Uint8Array(n * 4), skinWeight: new Float32Array(n * 4) },
        index = [];
      let at = 0;
      soft.forEach((q, i) => {
        if (!q) return;
        const a = q.geometry.attributes,
          c = a.position.count;
        for (const k of ['position', 'normal', 'color', 'aT']) A[k].set(a[k].array, at * a[k].itemSize);
        for (let j = at; j < at + c; j++) (A.skinIndex[j * 4] = i), (A.skinWeight[j * 4] = 1);
        for (const j of q.geometry.index.array) index.push(at + j);
        at += c;
      });
      for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k], A[k].length / n));
      g.setIndex(index);
      return g;
    })());
    for (const q of soft) q?.removeFromParent();
    const s = new THREE.SkinnedMesh(geo, MAT.skin);
    s.castShadow = s.receiveShadow = true;
    s.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, MAKE[id].tall / 2, 0), MAKE[id].tall * 0.8 + 0.3);
    s.bind(new THREE.Skeleton(parts, parts.map(() => new THREE.Matrix4())), new THREE.Matrix4());
    all.add(s);
  }
  function model(id) {
    const m = MAKE[id],
      g = new THREE.Group(),
      all = new THREE.Group(), // everything above the ground: hops, leans, squashes
      hang = (name, at, arg) => {
        const p = part(id, name, arg);
        p.position.set(...at);
        p.rotation.order = 'YXZ';
        all.add(p);
        return p;
      };
    g.add(all);
    all.rotation.order = 'YXZ';
    const o = { id, m, g, all, body: hang('body', [0, 0, 0]), head: hang('head', m.neck), tail: hang('tail', m.rump), legs: [] };
    if (m.four) for (const [i, n] of ['fore', 'hind'].entries()) for (const s of [1, -1]) o.legs.push(hang(n, [0, m.hip, 0], s));
    else o.legs.push(hang('legs', [0, m.hip, 0], 1), hang('legs', [0, m.hip, 0], -1));
    // a face of many pieces: they hang on the head and move with it
    const more = [],
      onHead = (name, at, arg) => {
        const p = part(id, name, arg);
        p.position.set(...at);
        o.head.add(p);
        more.push(p);
        return p;
      },
      both = (name, [x, y, z]) => [1, -1].map((s) => onHead(name, [s * x, y, z], s));
    if (m.ears) Object.assign(o, { ears: both('ear', m.ears), eyes: onHead('eye', m.eyes), brows: both('brow', m.brows), jaw: onHead('jaw', m.chin), ef: [0, 0, 0, 0] });
    else o.eyes = onHead('eye', [0, m.face[1], m.face[2]]);
    skin(id, all, [o.body, o.head, o.tail, ...o.legs, ...more]);
    o.R = { g, tall: m.tall }; // what bubbles need to know
    return o;
  }

  /* ---------- how they move ---------- */
  // The face. The ears are heavy: they lag behind the head, fly up when it falls and slap down again. ef: how far they are off (up, sideways) and how fast
  function mien(o, t) {
    const N = PetWays.N,
      dt = clamp(t - (o.faceT ?? t), 0, 0.05),
      y = o.all.position.y + o.head.position.y + o.g.position.y,
      z = o.head.rotation.z + o.all.rotation.z,
      f = o.ef,
      still = PetWays.still || !dt;
    if (!still && o.wasY !== undefined) {
      const vy = clamp((y - o.wasY) / dt, -3, 3),
        vz = clamp((z - o.wasZ) / dt, -6, 6);
      f[1] += ((-vy * 0.42 - f[0]) * 190 - f[1] * 11) * dt;
      f[3] += ((-vz * 0.09 - f[2]) * 190 - f[3] * 11) * dt;
      f[0] = clamp(f[0] + f[1] * dt, -0.5, 1.5);
      f[2] = clamp(f[2] + f[3] * dt, -0.6, 0.6);
    }
    o.faceT = t;
    o.wasY = y;
    o.wasZ = z;
    o.ears.forEach((e, i) => {
      const s = i ? -1 : 1;
      e.rotation.set(-N.ear * 0.35 + f[0] * 0.2, N.ear * -0.3 * s, s * ((i ? -0.35 : 1) * f[0] + (i ? 0.45 : 0.3) * N.perk + (i ? -0.75 : -0.12) * N.ear) + f[2] * (i ? 0.7 : 1));
    });
    const B = (t + o.n) % 4.3,
      lid = Math.max(o.nap > 0.5 ? 1 : 0, N.lid, B < 0.13 || (B > 0.27 && B < 0.38) ? 1 : 0);
    o.eyes.scale.set(1 + 0.1 * N.big, Math.max(0.1, (1 + 0.16 * N.big) * (1 - lid)), 1);
    o.brows.forEach((e, i) => {
      const s = i ? -1 : 1;
      e.position.y = o.m.brows[1] + 0.024 * N.brow;
      e.position.z = o.m.brows[2] - 0.022 * Math.max(0, N.brow); // the forehead slopes
      e.rotation.z = -s * 0.62 * Math.max(0, N.brow);
    });
    // out of breath after a run, and when it is happy
    const pant = Math.max(N.pant, o.mv > 2.6 || o.glad > 0 ? 1 : 0) * (1 - o.nap);
    o.pant = (o.pant || 0) + (pant - (o.pant || 0)) * Math.min(1, dt * 7);
    o.jaw.rotation.x = Math.max(N.jaw, o.pant * (0.36 + Math.sin(t * 17) * 0.1));
    o.jaw.position.y = o.m.chin[1] - o.jaw.rotation.x * 0.012;
  }
  // o: x, y, z, ry, mv (metres a second), sit 0..1, nap 0..1, hop (seconds left), look (turn of the head)
  function pose(o, t) {
    const m = o.m,
      N = PetWays.N,
      nap = o.nap,
      ph = o.ph,
      s = Math.sin(ph),
      up = o.hop > 0 ? Math.sin((1 - o.hop / 0.55) * Math.PI) : 0,
      breath = Math.sin(t * (nap ? 1.5 : 2.6) + o.n) * 0.014,
      run = clamp((o.mv - 2.6) / 2, 0, 1),
      // its own way of doing all this is in N now (petways.js)
      w = PetWays.now(o, t, Math.min(1, o.mv / 1.2), run, up, !o.mv && !up && !o.act && !o.meal && !o.tied && !o.climb && !o.doze && !o.bowing),
      rise = Math.max(N.rise, N.pretty),
      sit = Math.max(o.sit, N.seat) * (1 - Math.max(N.stand, rise));
    o.g.position.set(o.x, o.y, o.z);
    o.g.rotation.y = o.ry;
    o.all.position.y = Math.abs(s) * w * (0.03 + run * 0.09) * PetWays.BOB[o.id] + up * 0.34 * PetWays.LEAP[o.id] + (m.float ? 0.1 + Math.sin(t * 1.7 + o.n) * 0.07 - nap * 0.3 : 0);
    o.all.rotation.z = (m.waddle || 0) * s * 0.15 * w + (o.shake > 0 ? Math.sin(t * 38) * 0.2 * Math.min(1, o.shake * 3) : 0);
    o.all.rotation.x = m.float ? w * 0.2 : run * s * 0.1;
    // what the acts add: tilt turns the whole body about its middle, lift raises it, spin turns it round
    const tilt = (o.tilt || 0) + N.tx,
      turn = (o.spin || 0) + N.ty,
      mid = N.h || m.tall * 0.38,
      over = mid * Math.sin(N.tz);
    o.all.rotation.x += tilt;
    o.all.rotation.y = turn;
    o.all.rotation.z += N.tz;
    o.all.position.y += mid * (1 - Math.cos(tilt) * Math.cos(N.tz)) + (o.lift || 0) + N.up;
    o.all.position.x = over * Math.cos(turn) - mid * Math.sin(tilt) * Math.sin(turn);
    o.all.position.z = -over * Math.sin(turn) - mid * Math.sin(tilt) * Math.cos(turn);
    if (o.big) o.g.scale.setScalar(o.big);
    o.all.scale.set(1 + breath * 0.5 - up * 0.06, 1 - breath - (nap - N.flat) * (m.float ? 0 : 0.08) + up * 0.1 + N.sq, 1 + breath * 0.5 - up * 0.06);
    if (N.sq) (o.all.scale.x -= N.sq * 0.6), (o.all.scale.z -= N.sq * 0.6);
    // sitting: the front stays up, the back goes down
    // up on its hind legs or upright on its bottom: the back is almost straight, over the hips
    const flat = nap - N.flat,
      lean = m.sit * sit * (1 - nap) + 1.25 * rise,
      low = m.hip * flat * (m.float ? 0 : 0.92);
    o.body.rotation.x = -lean;
    o.body.position.y = -lean * 0.12 - low + N.rise * 0.48 + Math.max(0, N.pretty - N.rise) * 0.35;
    o.body.position.z = -lean * 0.03 + rise * 0.29;
    const c = Math.cos(lean),
      q = Math.sin(lean),
      put = (e, [x, y, z]) => e.position.set(x, y * c + z * q + o.body.position.y, z * c - y * q + o.body.position.z);
    put(o.head, m.neck);
    put(o.tail, m.rump);
    const hide = Math.max(o.hide || 0, N.hide);
    o.head.scale.setScalar(1 - 0.75 * hide);
    o.head.position.z += N.hb - 0.22 * hide;
    o.head.position.y += N.hu;
    o.head.position.x = N.side;
    o.tail.position.y += N.au;
    o.tail.scale.setScalar(1 + N.along);
    o.head.position.y -= flat * (m.float ? 0 : Math.max(0, m.neck[1] - 0.2 - m.hip) * 0.75);
    o.head.rotation.set(Math.sin(t * 0.9 + o.n) * 0.05 + flat * 0.16 - up * 0.25 + s * s * 0.05 * w + N.hx, o.look * (1 - nap) + N.hy, Math.sin(t * 0.55 + o.n * 2) * 0.09 * (1 - w) * (1 - N.flat) + flat * 0.12 + N.hz);
    if (o.meal?.dip) {
      const dip = o.meal.dip;
      o.all.rotation.x += .2 * dip;
      o.head.rotation.x += .48 * dip;
      o.head.position.y -= Math.min(.17, m.neck[1] * .34) * dip;
      o.head.position.z += .035 * dip;
    }
    if (o.ears) mien(o, t);
    else o.eyes.scale.y = 1 - 0.9 * Math.max(smooth(0.25, 0.65, nap), N.lid);
    const wag = (o.glad > 0 ? 16 : w ? 9 : 2.2) * PetWays.WAG[o.id];
    o.tail.rotation.set(lean * 0.5 + N.ax, Math.sin(t * wag) * (o.glad > 0 ? 0.55 : 0.25) * (1 - nap) + N.ay, 0);
    const k = 0.62 * w + run * 0.25,
      down = m.float ? 0 : m.hip * 0.6 * flat,
      c0 = Math.cos(ph),
      gait = PetWays.STEP[o.id];
    o.legs.forEach((e, i) => {
      if (!m.four) {
        if (m.slow) {
          // two feet of the shell to a piece, one at the front and one at the back: lifted and set down, not swung
          e.position.set(0, m.hip - down + Math.max(0, i ? -c0 : c0) * 0.045 * w, (i ? s : -s) * 0.06 * w);
          return;
        }
        e.rotation.x = m.float ? Math.sin(t * 2.1 + i * 1.6) * 0.16 + w * 0.5 : (i ? -s * k : s * k) + (i ? N.l3 : N.l2);
        e.rotation.z = m.float ? (i ? -1 : 1) * N.out * 0.4 : 0;
        e.scale.x = e.scale.z = m.float ? 1 + N.out * 0.7 : 1;
        e.position.y = m.hip - down;
        return;
      }
      const hind = i > 1,
        [x, z] = m.four[hind ? 1 : 0],
        side = i % 2 ? -1 : 1,
        go = gait(i, s, c0, ph, run) * k,
        fold = Math.max(sit * (1 - nap), N.pretty * (1 - N.rise));
      e.rotation.z = side * N.out;
      if (hind) {
        // sitting: the hind legs lie forward beside the tummy
        e.position.set(side * (x + fold * 0.05), lerp(m.hip - down, 0.055, fold), lerp(z, z + 0.05, fold));
        e.rotation.x = -fold * 1.5 + go + (i === 2 ? N.l2 : N.l3);
      } else {
        put(e, [side * x, m.hip, z]);
        e.position.y += low - down;
        e.rotation.x = go + (i ? N.l1 : N.l0);
      }
    });
  }

  /* ---------- where they are ---------- */
  // places to laze about by the cafe: x, z, which way, asleep?
  const SPOTS = [
    [-4.6, 3.1, 0.5, 0],
    [4.9, 2.6, -0.4, 1],
    [-6.9, 1.4, 0.9, 1],
    [3.3, 4.3, -0.3, 0],
    [-3.0, 5.0, 0.2, 1],
    [6.6, 4.4, -0.7, 0],
  ];
  const DOOR = [0.9, 4.9];
  const out = []; // everybody in the world
  let mate = null, // the one you look after just now (S.pet)
    petted = 0;
  const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function add(id) {
    const o = model(id);
    Object.assign(o, { x: 0, y: 0, z: 0, ry: 0, mv: 0, ph: 0, sit: 0, nap: 0, hop: 0, glad: 0, look: 0, rest: 0, still: 0, n: out.length * 1.7, spot: null });
    World.scene.add(o.g);
    out.push(o);
    return o;
  }
  // which pets there are, which one you look after, and who was told to stay
  function set(owned, active, stay = {}) {
    for (let i = out.length - 1; i >= 0; i--)
      if (!owned[out[i].id]) {
        World.scene.remove(out[i].g);
        out[i].g.traverse((q) => q.skeleton?.dispose());
        out.splice(i, 1);
      }
    let n = 0;
    mate = null;
    for (const p of PETS) {
      if (!owned[p.id]) continue;
      const was = out.find((o) => o.id === p.id),
        o = was || add(p.id);
      if (p.id === active) mate = o;
      const along = !stay[p.id];
      if (along) {
        if (!was || !o.along) o.fetch = 1;
        o.spot = null;
      } else {
        const s = (o.spot = SPOTS[n % SPOTS.length]);
        if (o.along !== false) {
          [o.x, o.z] = World.collide(s[0] + (n >= SPOTS.length ? 1.2 : 0), s[1]);
          o.y = World.y(o.x, o.z);
          o.ry = s[2];
          still(o);
        }
        n++;
      }
      o.along = along;
    }
  }
  // each has its own side of you
  const SIDE = [0.75, -0.75, 1.5, -1.5, 0.1, 2.3, -2.3];
  const front = (x) => (Nest.here(x) ? Nest.D : Shops.here(x) ? Shops.D : 1e9) - 0.55; // how far to the front a room goes
  function beside(o, u) {
    const i = out.indexOf(o),
      a = u.ry + Math.PI + SIDE[i % 7],
      r = 1.2 + (i % 3) * 0.45,
      z = u.z + Math.cos(a) * r;
    // through a door they come in with you: nobody is left on the step outside, where a tap means the door
    [o.x, o.z] = World.collide(u.x + Math.sin(a) * r, z > front(u.x) ? 2 * u.z - z : z);
    o.y = World.y(o.x, o.z);
    o.ry = u.ry;
    still(o);
  }
  function still(o) {
    o.act = o.route = o.goal = null;
    o.tilt = o.lift = o.spin = o.hide = o.shake = 0;
    o.hi = o.slip = o.beg = o.hail = 0;
    o.stuck = 0;
    o.pause = 1 + Math.random() * 2;
  }
  const face3 = (o, a, k) => {
    const d = Math.atan2(Math.sin(a - o.ry), Math.cos(a - o.ry));
    o.ry += d * Math.min(1, k);
    return d;
  };
  // one step towards a place; true once it is there. free: through water and up trees, where nobody can walk
  function step(o, x, z, v, dt, free) {
    const d = Math.hypot(x - o.x, z - o.z);
    if (d < 0.08) return ((o.mv = 0), true);
    const a = Math.atan2(x - o.x, z - o.z),
      off = Math.abs(face3(o, a, dt * 9)),
      go = Math.min(d, v * dt * clamp(1.5 - off, 0.25, 1)),
      px = o.x,
      pz = o.z;
    let nx = o.x + Math.sin(a) * go,
      nz = o.z + Math.cos(a) * go;
    if (!free) {
      // they do not walk through each other either
      for (const q of out)
        if (q !== o && q.g.visible && (!q.act || q.act.id === 'hello')) {
          const w = Math.hypot(nx - q.x, nz - q.z);
          if (w < 0.62 && w > 0.01) {
            nx += ((nx - q.x) / w) * Math.min(0.62 - w, dt * 2);
            nz += ((nz - q.z) / w) * Math.min(0.62 - w, dt * 2);
          }
        }
      [nx, nz] = World.collide(nx, nz, 0.24);
    }
    o.x = nx;
    o.z = nz;
    const went = Math.hypot(nx - px, nz - pz);
    o.mv = v;
    o.stuck = went < go * 0.35 ? (o.stuck || 0) + dt : 0;
    return d - go < 0.08;
  }
  // round corners: along a proper way, when straight on does not work
  function travel(o, x, z, v, dt) {
    if (o.route) {
      const p = o.route[0];
      if (!p) o.route = null;
      else {
        if (step(o, p[0], p[1], v, dt)) o.route.shift();
        if (o.stuck > 0.8) still(o);
        return false;
      }
    }
    const done = step(o, x, z, v, dt);
    if (o.stuck > 0.3) {
      o.stuck = 0;
      o.route = World.y(x, z) > -5 ? Walk.path(o.x, o.z, x, z) : null;
    }
    return done;
  }
  const near2 = (x, z, r, but) => out.some((q) => q !== but && q.g.visible && Math.hypot((q.goal?.[0] ?? q.x) - x, (q.goal?.[1] ?? q.z) - z) < r);
  // Only recalculate the sitting places when the photographer turns.
  // Put the two closest companions beside you and the others further back.
  function picturePlaces(g, u) {
    if (g.places && Math.abs(g.at - g.yaw) < .045) return;
    g.at = g.yaw;
    const c = Math.cos(g.at), s = Math.sin(g.at);
    g.places = [];
    for (let i = 0; i < g.friends.length; i++) {
      const side = g.side * (i % 2 ? -1 : 1), back = Math.floor(i / 2);
      let place;
      for (const [width, front] of [[.94,.08],[.88,-.29],[.94,.43],[1.07,-.61],[-.94,.08],[-.94,-.46]]) {
        const a = (width + .34 * back) * side, b = front - back * 1.02,
          x = u.x + c * a + s * b, z = u.z - s * a + c * b;
        if (World.wet(x,z) || Math.abs(World.y(x,z) - u.y) > .48 || !World.stands(x,z,.12)) continue;
        if (g.places.some(p => p && Math.hypot(x-p.x,z-p.z) < .78)) continue;
        place = { x, z, side: Math.sign(a), angle: g.at - Math.sign(a) * .17 };
        break;
      }
      g.places.push(place);
    }
  }
  function picture(o, u, g, dt) {
    const i = g.friends.indexOf(o);
    if (i < 0 || o.fetch || o.wait > 0 || far(o,u) > 10) return false;
    picturePlaces(g,u);
    const p = g.places[i];
    if (o.photoSpot !== p) {
      o.photoSpot = p;
      o.route = o.goal = null;
      o.stuck = 0;
    }
    o.nap *= Math.max(0,1-dt*7);
    o.rest = 0;
    o.pause = 1.6;
    o.look *= Math.max(0,1-dt*6);
    const d = p ? far(o,p) : 0;
    if (d > .1) {
      let {x,z} = p;
      // Approach from the side instead of walking through the player.
      const a = Math.atan2(o.x-u.x,o.z-u.z), angle = Math.atan2(x-u.x,z-u.z) - a,
        gap = Math.atan2(Math.sin(angle),Math.cos(angle));
      if (Math.abs(gap) > 1.1) {
        const b = a + Math.sign(gap)*.82;
        x = u.x + Math.sin(b);
        z = u.z + Math.cos(b);
      }
      travel(o,x,z,clamp(4*d,1.05,o.m.slow?3.5:4.9),dt);
    } else {
      o.mv = 0;
      face3(o,p ? p.angle : g.yaw,dt*10);
    }
    o.sit += ((o.mv ? 0 : 1) - o.sit)*Math.min(1,dt*6);
    return true;
  }
  // u: you, or the spot by the cafe where it stays. R: how far it strays
  function roam(o, u, dt, R) {
    const d = far(o, u);
    if (o.along && (o.fetch || d > 14)) {
      o.fetch = 0;
      beside(o, u);
      return;
    }
    if (o.wait > 0) {
      // you are on your way to it
      o.wait -= dt;
      o.mv = 0;
      o.route = o.goal = null;
      face3(o, Math.atan2(u.x - o.x, u.z - o.z), dt * 6);
      o.sit += (1 - o.sit) * Math.min(1, dt * 6);
      return;
    }
    const i = out.indexOf(o),
      moving = u.mv > 0,
      size = o.m.slow ? 0.85 : 1;
    if (moving || d > R + 1.6) {
      // trot along on its own side of you
      const a = (u.ry || 0) + Math.PI + SIDE[i % 7],
        r = 1.25 + (i % 3) * 0.5,
        x = u.x + Math.sin(a) * r,
        z = u.z + Math.cos(a) * r,
        g = Math.hypot(x - o.x, z - o.z);
      o.goal = null;
      o.rest = 0;
      o.pause = 0.6 + Math.random() * 1.6;
      if (o.route && d < 2.2) o.route = null;
      if (g > 0.35) travel(o, x, z, clamp(g * 2.3, 1.2, 8.2) * size, dt);
      else o.mv = 0;
    } else if (o.goal) {
      o.rest += dt * 0.5;
      if (travel(o, ...o.goal, (o.quick ? 3 : 1.35) * size, dt) || (o.long -= dt) < 0) {
        o.goal = o.route = null;
        o.mv = 0;
        o.pause = 2.5 + Math.random() * 6;
        o.eye = Math.random() < 0.5; // looks at you, or around
      }
    } else {
      o.mv = 0;
      o.rest += dt;
      if (o.eye) face3(o, Math.atan2(u.x - o.x, u.z - o.z), dt * 4);
      if ((o.pause -= dt) < 0 && o.rest < 45) {
        // somewhere else around you, not on top of anybody
        for (let n = 0; n < 9; n++) {
          const a = Math.random() * TAU,
            r = 1.2 + Math.random() * (R - 1.2),
            x = u.x + Math.sin(a) * r,
            z = u.z + Math.cos(a) * r;
          if (z > front(x) || !World.stands(x, z, 0.05) || World.wet(x, z) || Math.abs(World.y(x, z) - World.y(o.x, o.z)) > 0.6 || near2(x, z, 1.15, o)) continue;
          o.goal = [x, z];
          o.quick = Math.random() < 0.25;
          o.long = 7;
          break;
        }
        o.pause = 1;
      }
    }
    o.sit += ((!o.mv && !moving && o.pause > 0.5 && o.rest > 1.2 && (o.n * 7) % 3 > 0.8 ? 1 : 0) - o.sit) * Math.min(1, dt * 6);
    o.nap += ((o.rest > 45 && !o.mv ? 1 : 0) - o.nap) * Math.min(1, dt * 2);
    o.want = o.eye ? 0 : Math.sin(performance.now() / 1700 + o.n) * 0.55;
    o.look += (o.want - o.look) * Math.min(1, dt * 4);
  }

  /* ---------- things of their own ---------- */
  // the closest water to splash in: { x, z, y: its surface, shore: [x, z] }
  function water(x, z) {
    for (let r = 1; r < 6.6; r += 0.8)
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU,
          p = x + Math.sin(a) * r,
          q = z + Math.cos(a) * r,
          pond = World.pondD(p, q) < -0.95,
          sea = !pond && z < -8 && World.shoreD(p, q) < -0.9 && World.shoreD(p, q) > -2.2 && Math.abs(World.y(p, q)) < 1;
        if (!pond && !sea) continue;
        const shore = World.collide(p, q, 0.3);
        if (Math.hypot(shore[0] - p, shore[1] - q) > 3.2 || [0.7, -0.7].some((e) => World.stands(p + e, q, 0.05))) continue;
        return { x: p, z: q, y: pond ? 0.34 : 0.02, shore };
      }
    return null;
  }
  const treeBy = (x, z) => World.trees.find((t) => ['apple', 'cherry', 'camphor'].includes(t.k) && t.s > 0.7 && !t.off && Math.hypot(t.x - x, t.z - z) < 6.5 && World.stands(t.x, t.z + 0.9, 0.35));
  const face4 = (o, q, dt) => face3(o, Math.atan2(q.x - o.x, q.z - o.z), dt * 7);
  const splash = (o, y, k) => (Life.splash(o.x, y, o.z, k), hear(o, 'splash', 0.5));
  let ears = null; // you, for how loud things are
  const hear = (o, what) => ears && far(o, ears) < 9 && Sound.play(what);
  /* ACTS: ok(o, e) finds what it needs, or nothing; go(o, a, dt, t, e) runs each frame until it returns true. a.t counts the seconds, a.k the stage. */
  const ACTS = {
    // the duck, the penguin and the turtle bathe
    swim: {
      ids: ['duck', 'penguin', 'turtle'], rest: 38, eager: 1,
      ok: (o, e) => water(e.you.x, e.you.z),
      go(o, a, dt, t) {
        const w = a.with;
        // A pose calls swimmers back along their own route to the shore.
        if (o.photoCall) {
          if (!a.k) return true;
          if (a.k === 1 || a.k === 2) {
            a.k = 3;
            a.t = o.tilt = o.spin = 0;
          }
        }
        if (!a.k) {
          if (step(o, ...w.shore, 3, dt) || o.stuck > 0.7) (a.k = 1), (a.t = 0), (o.hop = 0.55);
          if (a.t > 6) return true;
        } else if (a.k === 1) {
          if (step(o, w.x, w.z, 2.6, dt, 1) || a.t > 2.5) (a.k = 2), (a.t = 0);
          if (!a.in && World.collide(o.x, o.z, 0.1).some((v, i) => Math.abs(v - (i ? o.z : o.x)) > 0.25)) (a.in = 1), splash(o, w.y, 1.1);
        } else if (a.k === 2) {
          // little rounds, bottoms up, a flap that sprays
          const q = a.t * 0.9;
          step(o, w.x + Math.sin(q) * 0.55, w.z + Math.cos(q * 1.3) * 0.4, 0.75, dt, 1);
          const dip = Math.max(0, Math.sin(a.t * 1.15 - 0.6));
          o.tilt = o.id === 'turtle' ? 0 : 1.25 * smooth(0.75, 1, dip);
          o.spin = a.t > 6.2 && a.t < 7.4 ? smooth(6.2, 7.4, a.t) * TAU : 0;
          if ((a.drip = (a.drip || 0) - dt) < 0) {
            a.drip = o.spin ? 0.25 : 1.3;
            Life.splash(o.x, w.y, o.z, o.spin ? 1.2 : 0.55);
            if (o.spin && !a.sung) (a.sung = 1), emote(o, 'note'), hear(o, 'splash');
          }
          if (a.t > 9.5) (a.k = 3), (a.t = 0), (o.tilt = o.spin = 0);
        } else if (a.k === 3) {
          if (step(o, ...w.shore, o.photoCall ? 3.3 : 2.4, dt, 1) || a.t > 3) (a.k = 4), (a.t = 0), (o.shake = 1.1), Life.splash(o.x, o.y + 0.2, o.z, 0.8);
        } else {
          o.mv = 0;
          if (a.t > (o.photoCall ? .46 : 1.2)) return (o.glad = 2), true;
        }
        a.y = a.in && a.k < 4 && !(a.k === 3 && World.stands(o.x, o.z, 0.2)) ? w.y - 0.17 + Math.sin(t * 2.4 + o.n) * 0.02 : null;
      },
    },
    // the kitten and the panda climb, look about, and jump down again
    climb: {
      ids: ['kitten', 'panda'], rest: 42, eager: 1,
      ok: (o, e) => treeBy(e.you.x, e.you.z),
      go(o, a, dt) {
        if (o.photoCall && !a.k) return true;
        const T = a.with,
          s = T.s,
          foot = [T.x, T.z + (T.k === 'camphor' ? 0.42 : 0.26) * s],
          top = T.y + (T.k === 'camphor' ? 3.05 : 2.85) * s,
          out = (T.k === 'camphor' ? 1.25 : 1.0) * s;
        if (!a.k) {
          if (step(o, T.x, T.z + 0.85 * s + 0.2, 3, dt) || o.stuck > 0.7) (a.k = 1), (a.t = 0), (o.hop = 0.4), (a.from = [o.x, o.z, o.y]);
          if (a.t > 6 || (a.k && Math.hypot(o.x - T.x, o.z - T.z) > 2)) return true;
        } else if (a.k === 1) {
          // up the trunk, belly to the bark
          const u = Math.min(1, a.t / 1.7),
            j = smooth(0, 0.14, u);
          o.x = lerp(a.from[0], foot[0], j);
          o.z = lerp(a.from[1], foot[1] + 0.16, j);
          face3(o, Math.PI, dt * 14);
          o.tilt = -1.45 * j;
          o.mv = 2.4;
          a.y = lerp(a.from[2], top - 0.75 * s, u);
          if (u >= 1) (a.k = 2), (a.t = 0), (a.at = [o.x, a.y, o.z]);
        } else if (a.k === 2) {
          // out of the leaves at the front, and sits there
          const u = smooth(0, 0.55, a.t);
          o.x = a.at[0];
          o.z = lerp(a.at[2], T.z + out, u);
          a.y = lerp(a.at[1], top, u);
          o.tilt = -1.45 * (1 - u);
          face3(o, 0.15 * Math.sin(a.t), dt * 10);
          o.mv = 0;
          o.sit = u;
          o.look = Math.sin(a.t * 0.9) * 0.7;
          if (a.t > 1.4 && !a.sung) (a.sung = 1), emote(o, 'note'), ears && far(o, ears) < 9 && Sound.voice?.('cat', 'happy');
          if (a.t > (o.photoCall ? .6 : 8)) (a.k = 3), (a.t = 0), (a.at = [o.x, a.y, o.z]), (a.to = World.collide(T.x + 0.5, T.z + out + 1.5));
        } else {
          const u = Math.min(1, a.t / 0.6);
          o.sit = 0;
          o.x = lerp(a.at[0], a.to[0], u);
          o.z = lerp(a.at[2], a.to[1], u);
          a.y = lerp(a.at[1], World.y(...a.to), u * u) + Math.sin(u * Math.PI) * 0.35;
          o.tilt = 0.5 * Math.sin(u * Math.PI);
          if (u >= 1) return (o.hop = 0.3), (o.glad = 2), true;
        }
      },
    },
    // two of them race round in a ring
    chase: {
      two: 1, rest: 30,
      go(o, a, dt, t) {
        const q = a.with;
        a.at ||= [(o.x + q.x) / 2, (o.z + q.z) / 2, Math.atan2(o.x - q.x, o.z - q.z)];
        const w = a.at[2] + a.t * 2.1 * (a.back || 1);
        for (const [i, p] of [o, q].entries()) step(p, a.at[0] + Math.sin(w - i * 1.5) * 1.5, a.at[1] + Math.cos(w - i * 1.5) * 1.5, 4.4, dt);
        o.sit = q.sit = 0;
        if (a.t > 5.2) {
          o.mv = q.mv = 0;
          o.hop = 0.55;
          q.hop = 0.5;
          o.glad = q.glad = 2;
          emote(Math.random() < 0.5 ? o : q, 'note');
          return true;
        }
      },
    },
    // nose to nose
    nuzzle: {
      two: 1, rest: 34,
      go(o, a, dt, t) {
        const q = a.with;
        q.mv = 0;
        face4(q, o, dt);
        if (!a.k) {
          const d = far(o, q);
          face4(o, q, dt);
          if (d > 0.74) step(o, q.x + ((o.x - q.x) / d) * 0.7, q.z + ((o.z - q.z) / d) * 0.7, 1.6, dt, 1);
          if (d <= 0.76 || a.t > 5) (a.k = 1), (a.t = 0), (o.mv = 0);
        } else {
          face4(o, q, dt);
          o.mv = 0;
          o.sit = q.sit = Math.min(1, a.t * 3);
          o.look = Math.sin(a.t * 4) * 0.35;
          q.look = -o.look;
          if (a.t > 0.9 && !a.sung) (a.sung = 1), emote(q, 'heart'), (o.glad = q.glad = 2.5);
          return a.t > 3;
        }
      },
    },
    // says hello to a neighbour, who is delighted
    greet: {
      rest: 45,
      ok: (o, e) => e.still2 ? null : e.pals?.find((b) => !b.act && !(b.wait > 0) && !b.sit && b.R.g.visible && far(o, b) < 6 && far(b, e.you) > 1.8 && Math.abs(b.y - o.y) < 0.6),
      go(o, a, dt) {
        const b = a.with;
        if (!a.k) {
          const d = far(o, b);
          step(o, b.x + ((o.x - b.x) / d) * 0.95, b.z + ((o.z - b.z) / d) * 0.95, 2.6, dt);
          if (d < 1.15) {
            a.k = 1;
            a.t = 0;
            b.wait = Math.max(b.wait || 0, 3.6);
            o.hop = 0.5;
          } else if (a.t > 5 || o.stuck > 0.6) return true;
        } else {
          o.mv = 0;
          face4(o, b, dt);
          o.sit = Math.min(1, a.t * 3);
          o.glad = 1;
          if (a.t > 0.5 && !a.sung) {
            a.sung = 1;
            if (!b.act) gesture(b, 'pick', 1.1);
            b.ry = Math.atan2(o.x - b.x, o.z - b.z);
          }
          if (a.t > 1.3 && a.sung === 1) (a.sung = 2), emote(b, 'heart');
          return a.t > 3.2;
        }
      },
    },
    // up on the bench beside you, until you stand up (rest.js)
    bench: {
      rest: 1e9,
      go(o, a, dt) {
        const w = a.with;
        if (!a.k) {
          if (step(o, ...w.front, 3, dt) || o.stuck > 0.6 || a.t > 5) (a.k = 1), (a.t = 0), (o.hop = 0.5), (a.from = [o.x, o.z, o.y]);
        } else {
          const u = Math.min(1, a.t / 0.42);
          o.x = lerp(a.from[0], w.x, u);
          o.z = lerp(a.from[1], w.z, u);
          a.y = lerp(a.from[2], w.y, u);
          o.mv = 0;
          if (u >= 1) {
            const curl=Math.min(1,Math.max(0,(a.t-2.2)/1.4));
            face3(o, w.ry + .25+curl*.42, dt * 6);
            o.nap=curl*.92;
            o.seated = 1;
            o.sit = Math.min(1, o.sit + dt * 3);
          }
        }
      },
    },
    // good morning! Up to you, and then each in its own way (hello in petways.js)
    hello: {
      rest: 0,
      go(o, a, dt, t, e) {
        const u = e.you,
          d = Math.max(0.01, far(o, u));
        o.sit = 0;
        if (!a.k) {
          o.mv = 0;
          if (a.t < a.with) return face4(o, u, dt), false;
          o.slip = o.id === 'penguin' && d > 1.6 ? 1 : 0;
          if (o !== mate || d < 1.1 || o.stuck > 0.5 || a.t > a.with + 3) (a.k = 1), (a.t = 0), (a.at = [o.x, o.z, Math.atan2(o.x - u.x, o.z - u.z)]);
          else step(o, u.x + ((o.x - u.x) / d) * 0.95, u.z + ((o.z - u.z) / d) * 0.95, 3.2, dt);
          return false;
        }
        const T = a.t;
        o.slip = 0;
        o.mv = 0;
        o.hi = 1;
        o.hiT = T;
        o.glad = 1;
        const round = T < 2.5 && !PetWays.still && o.stuck < 0.4;
        if (o.id === 'duck' && round) step(o, a.at[0] + Math.sin(T * 3.4) * 0.4, a.at[1] + Math.cos(T * 3.4) * 0.4, 1.5, dt);
        else if (o === mate && (o.id === 'kitten' || o.id === 'jelly') && round) {
          const w = a.at[2] + T * 1.9 + 0.5;
          step(o, u.x + Math.sin(w) * 0.95, u.z + Math.cos(w) * 0.95, o.id === 'jelly' ? 2.4 : 2, dt);
        } else face4(o, u, dt);
        if (o.id === 'pup' && T > 2 && !a.leapt) (a.leapt = 1), (o.hop = PetWays.still ? 0 : 0.55);
        if (T > 0.9 && !a.sung) {
          a.sung = 1;
          if (o === mate) emote(o, 'heart');
        }
        return T > 3;
      },
    },
    // what only this one does
    trick: {
      rest: 20,
      go(o, a, dt, t) {
        const T = a.t;
        o.mv = 0;
        o.sit = 0;
        const run = (v) => {
          const [x, z] = World.collide(o.x + Math.sin(o.ry) * v * dt, o.z + Math.cos(o.ry) * v * dt, 0.24);
          o.x = x;
          o.z = z;
        };
        if (o.id === 'pup') {
          // digs, looks, digs
          const dig = T < 1.5 || (T > 2.2 && T < 3.6);
          o.tilt = lerp(o.tilt || 0, dig ? 0.5 : 0, Math.min(1, dt * 8));
          o.ph += dig ? dt * 24 : 0;
          o.mv = dig ? 0.7 : 0;
          if (dig && (a.drip = (a.drip || 0) - dt) < 0) (a.drip = 0.16), Life.puff('drop', o.x + Math.sin(o.ry) * 0.3, o.y + 0.1, o.z + Math.cos(o.ry) * 0.3, -Math.sin(o.ry) * 1.6 + Math.random() - 0.5, 2, -Math.cos(o.ry) * 1.6 + Math.random() - 0.5, 0.07, 0.6, '#9a6b4a', 6);
          return T > 4;
        }
        if (o.id === 'kitten') {
          // creeps, wiggles, pounces
          o.tilt = T < 1.3 ? 0.12 : 0;
          o.spin = T < 1.3 ? Math.sin(t * 16) * 0.13 : 0;
          if (T > 1.3 && !a.sung) (a.sung = 1), (o.hop = 0.55);
          if (T > 1.3 && T < 1.8) run(3.2);
          return T > 2.4;
        }
        if (o.id === 'panda') {
          // head over heels
          o.tilt = smooth(0.2, 1.3, T) * TAU;
          if (T > 0.2 && T < 1.3) run(1.5);
          if (T > 1.5) (o.tilt = 0), (o.sit = 1);
          return T > 2.8;
        }
        if (o.id === 'penguin') {
          // slides on its tummy
          o.tilt = 1.35 * smooth(0, 0.3, T) * (1 - smooth(1.7, 2.1, T));
          o.lift = -0.15 * smooth(0, 0.3, T) * (1 - smooth(1.7, 2.1, T));
          if (T < 1.8) run(3.4 * (1 - T / 1.9));
          return T > 2.4;
        }
        if (o.id === 'turtle') {
          o.hide = smooth(0, 0.4, T) * (1 - smooth(2.6, 2.8, T));
          if (T > 2.7 && !a.sung) (a.sung = 1), emote(o, 'spark');
          return T > 3.3;
        }
        if (o.id === 'duck') {
          // after its own tail, twice round, and then the world goes on turning
          o.spin = smooth(0.1, 1.7, T) * TAU * 2;
          o.mv = T < 1.6 ? 1.8 : 0;
          o.ph += T < 1.6 ? dt * 14 : 0;
          if (T > 1.7) o.shake = 0;
          o.tilt = T > 1.7 ? Math.sin(T * 7) * 0.12 * (1 - smooth(2.2, 3, T)) : 0;
          if (T > 1.8 && !a.sung) (a.sung = 1), emote(o, 'question');
          return T > 3;
        }
        // the jellyfish twirls
        o.spin = smooth(0.2, 1.6, T) * TAU * 2;
        o.lift = Math.sin(clamp(T / 1.8, 0, 1) * Math.PI) * 0.55;
        if (T > 0.7 && !a.sung) (a.sung = 1), emote(o, 'spark');
        return T > 2;
      },
    },
  };
  let calmFor = 5, // seconds until somebody may do something again
    bigAt = 0; // and until the next bath or climb
  const idle = (o) => o.g.visible && !o.meal && !o.act && !o.tied && !(o.wait > 0) && o.nap < 0.3 && !o.dress;
  function begin(o, k, e, now) {
    const A = ACTS[k];
    let w = null;
    if (A.ids && !A.ids.includes(o.id)) return false;
    if (A.two) {
      w = out.find((q) => q !== o && idle(q) && far(o, q) < 5 && Math.abs(q.y - o.y) < 0.4 && !q.route);
      if (!w) return false;
    } else if (A.ok && !(w = A.ok(o, e))) return false;
    still(o);
    if (A.two) still(w), (w.tied = o);
    o.act = { k: 0, t: 0, id: k, with: w };
    (o.did ||= {})[k] = now;
    o.rest = 0;
    return true;
  }
  function settle(o, w) {
    if (w) {
      still(o);
      o.seated = 0;
      o.act = { k: 0, t: 0, id: 'bench', with: w };
    } else if (o.act?.id === 'bench') {
      const f = o.act.with.front;
      o.seated = 0;
      still(o);
      [o.x, o.z] = World.collide(...f);
      o.hop = 0.4;
    }
  }
  function end(o) {
    if (ACTS[o.act?.id]?.two) (o.act.with.tied = null), still(o.act.with);
    still(o);
  }
  // not too much: one at a time, and a good pause in between
  function stir(e, t, dt) {
    if (e.quiet || out.some((o) => o.act) || (calmFor -= dt) > 0) return;
    calmFor = 1.2;
    const can = (o, k) => idle(o) && far(o, e.you) < 7 && t - (o.did?.[k] ?? -99) > ACTS[k].rest,
      L = out.filter((o) => idle(o)).sort(() => Math.random() - 0.5);
    if (e.you.mv > 0) return;
    // water or a tree beside you comes first
    if (t > bigAt) for (const k of ['swim', 'climb']) for (const o of L) if (o.along && can(o, k) && begin(o, k, e, t)) {
        bigAt = t + 40;
        calmFor = 9 + Math.random() * 8;
        return;
      }
    for (const k of ['chase', 'nuzzle', 'greet', 'trick'].sort(() => Math.random() - 0.5)) for (const o of L) if (can(o, k) && begin(o, k, e, t)) return void (calmFor = 10 + Math.random() * 12);
  }
  // high: the bunks (evenings.js) are left and entered at the front (way), with a jump
  function toBed(o, [X, Z, high, way], dt) {
    const jump = high && !o.climb;
    let x = X,
      z = Z;
    if (jump) {
      x += Math.sin(way) * Evenings.BUNK.from;
      z += Math.cos(way) * Evenings.BUNK.from;
      if (Math.hypot(x - o.x, z - o.z) < 0.1) o.climb = 1;
    }
    const d = Math.hypot(x - o.x, z - o.z);
    o.mv = 0;
    if (d > 0.08) {
      face3(o, Math.atan2(x - o.x, z - o.z), dt * 9);
      const v = Math.min((high && !jump ? 1.7 : 2.6) * dt, d);
      o.x += ((x - o.x) / d) * v;
      o.z += ((z - o.z) / d) * v;
      o.mv = 2.6;
      o.lie = high && !jump ? smooth(0.84, 0.5, d) : 0;
    } else if (!jump) {
      o.lie = Math.min(1, (o.lie || 0) + dt * 2);
      face3(o, high ? way + 1.25 : -0.4, dt * 4);
    }
    o.sit += (0 - o.sit) * Math.min(1, dt * 6);
    o.awake = Math.max(0, (o.awake || 0) - dt);
    o.nap += ((d < 0.1 && !(o.awake > 0) ? 1 : 0) - o.nap) * Math.min(1, dt * 2);
  }
  function laze(o, u, dt, night) {
    o.mv = 0;
    const d = far(o, u),
      up = d < 2.6 && o.nap < 0.5;
    o.sit += (1 - o.sit) * Math.min(1, dt * 6);
    if (o.hail > 0) {
      // a guest! (hail)
      o.hail -= dt;
      o.hailT += dt;
      const q = o.guest,
        a = Math.atan2(q.x - o.x, q.z - o.z);
      face3(o, clamp(Math.atan2(Math.sin(a - o.front), Math.cos(a - o.front)), -1.1, 1.1) + o.front, dt * 5);
      o.awake = Math.max(o.awake || 0, 3);
    } else if (o.inside) face3(o, o.front, dt * 1.5);
    const sleepy = (o.spot?.[3] || night > 0.5) && !(o.awake > 0);
    o.awake = Math.max(0, (o.awake || 0) - dt);
    o.nap += ((sleepy ? 1 : 0) - o.nap) * Math.min(1, dt * 2);
    o.want = up ? clamp(Math.atan2(Math.sin(Math.atan2(u.x - o.x, u.z - o.z) - o.ry), Math.cos(Math.atan2(u.x - o.x, u.z - o.z) - o.ry)), -0.9, 0.9) : Math.sin(performance.now() / 2300 + o.n) * 0.4;
    o.look += (o.want - o.look) * Math.min(1, dt * 4);
  }
  // somebody comes in close by: once for every guest, and a pause between two
  function lookOut(o, folk, dt) {
    if ((o.pauseG = (o.pauseG || 0) - dt) > 0) return;
    for (const c of folk)
      if (c.st === 'walk' && c.id > (o.met || 0) && c.b.z < Room.d && far(o, c.b) < 4.2) {
        o.met = c.id;
        o.guest = c.b;
        o.hail = 2.6;
        o.hailT = 0;
        o.pauseG = 9 + ((o.n * 3) % 5);
        if (c.lucky) (o.hop = 0.55), emote(o, 'star'); // a golden one
        return;
      }
  }
  // e: you, show (are pets about at all), still (the cafe is open and you stand at the stove), night
  // bed: [x, z] where your own one sleeps at home
  // folk: the guests. hungry: yours has not eaten or drunk today
  // One bowl feeds the whole household. Only nearby, awake companions join in.
  // Leave room on both sides of the bowl and never lead a pet through the player.
  function dine(pet, id, you, sharing) {
    const a = Math.atan2(you.x - pet.x, you.z - pet.z) + (far(pet, you) < .92 ? 1.35 : 0);
    const x = pet.x + Math.sin(a) * .56, z = pet.z + Math.cos(a) * .56;
    Care.serve(id, x, z);
    const join = (o, tx, tz, n) => {
      o.goal = o.route = null;
      o.meal = {id, x, z, tx, tz, t:0, dip:0, n};
      o.glad = 3;
      o.awake = 9;
      o.rest = o.beg = 0;
    };
    for (const o of out) o.meal = null;
    if (pet.act) end(pet);
    join(pet, pet.x, pet.z, 0);
    if (!sharing || PetWays.still) return;
    const spots = [-1.48,1.48].map(k => [x + Math.sin(a+k) * .64, z + Math.cos(a+k) * .64]);
    let n = 0;
    for (const o of out) {
      if (o === pet || !o.along || !idle(o) || o.fetch || o.climb || o.inside || Math.hypot(o.x-x, o.z-z) > 3.1) continue;
      const dist = q => Math.hypot(o.x-q[0], o.z-q[1]);
      const i = spots.sort((a,b) => dist(a)-dist(b)).findIndex(([u,v]) => {
        if (v > front(u) || Math.hypot(o.x-u,o.z-v) > 2.8) return false;
        for (let j=1; j<=6; j++) {
          const X = lerp(o.x,u,j/6), Z = lerp(o.z,v,j/6);
          const [px,pz] = World.collide(X,Z,.24);
          if (Math.hypot(X-you.x,Z-you.z) < .55 || Math.hypot(X-pet.x,Z-pet.z) < .56 ||
              Math.hypot(px-X,pz-Z) > .08 || Math.abs(World.y(X,Z)-pet.y) > .4) return false;
        }
        return true;
      });
      if (i >= 0) join(o, ...spots.splice(i,1)[0], ++n);
      if (!spots.length) break;
    }
  }
  function eating(o, dt) {
    const m = o.meal;
    m.t += dt;
    o.sit = Math.max(0, o.sit - dt * 5);
    o.nap = Math.max(0, o.nap - dt * 6);
    o.look *= Math.max(0,1-dt*9);
    if (!m.here && m.t < 1.55 && !step(o,m.tx,m.tz,2.45,dt)) return;
    m.here = true;
    o.mv = 0;
    face3(o, Math.atan2(m.x-o.x,m.z-o.z), dt * 10);
    const s = m.t, done = 2.22 + m.n * .19;
    const taste = m.id === 'water' ? Math.cos(s * 15) * .08 : Math.cos(s * 8) * .22;
    m.dip = PetWays.still ? 0 : smooth(.16,.52,s) * (1-smooth(done-.44,done,s)) * (.78 - taste);
    if (s > done) {
      o.meal = null;
      o.pause = 1.4;
      emote(o,'heart',1.25);
    }
  }
  // quiet: nobody starts anything (indoors, at night, while you talk)
  function tick(e, t, dt) {
    ears = e.you;
    if (e.perform?.(t, dt)) return;
    for (const o of out) if (o.morningHome && (o.along || !Nest.here(e.you.x))) {
      if (!o.along) [o.x, o.y, o.z, o.ry] = o.morningHome;
      o.morningHome = null;
    }
    if (!e.portrait) stir(e, t, dt);
    Begging.tick(e, out, dt);
    const second = e.loft && out.find((o) => o.along && o !== mate); // the upper bunk
    for (const o of out) {
      const a = o.act,
        care = o === Care.game.pet,
        bed = e.still ? null : o === mate ? e.bed : o === second ? e.loft : null;
      o.photoCall = !!e.portrait?.called && o.along;
      if (!e.portrait && o.photoSpot) {
        o.route = o.photoSpot = null;
        o.pause = 1.3;
      }
      if (!bed) o.climb = 0;
      if (a && (care || bed || e.still || (e.portrait && o.along && a.y == null && a.id !== 'climb' && a.id !== 'swim') || o.wait > 0 || (o.along && far(o, e.you) > 10) || (a.k < 2 && a.id !== 'climb' && e.you.mv && far(o, e.you) > 6))) {
        const lost = o.act.y != null;
        end(o);
        if (lost) beside(o, e.you);
      }
      if (o.tied && !o.tied.act) o.tied = null;
      let y = null;
      if (o.meal && (care || bed || e.still || e.portrait || o.act || o.fetch || far(o,e.you)>3.8)) o.meal = null;
      if (o.meal) {
        eating(o,dt);
      } else if (care) {
        // care.js moves it while you play
      } else if (bed) {
        if (o.fetch || far(o, e.you) > 20) (o.fetch = 0), (o.climb = 0), beside(o, e.you); // you have only just come in
        toBed(o, bed, dt);
      } else if (e.still) {
        // the cafe is open: a few of them lie about inside, your own one closest to the counter
        if (!o.inside) {
          o.inside = 1;
          o.home = [o.x, o.z, o.ry];
          still(o);
          const n = o === mate ? 0 : 1 + out.filter((q) => q !== mate).indexOf(o),
            s = n ? 1 : -1;
          o.inn = n < 4;
          [o.x, o.z] = World.collide(...[[Room.OX - Room.w / 2 + 0.75, 4.3], [Room.OX - Room.w / 2 + 1.35, Room.d - 0.7], [Room.OX + Room.w / 2 - 1.35, Room.d - 0.7], [Room.OX + Room.w / 2 - 0.7, 5.2]][Math.min(3, n)]);
          o.y = 0;
          o.ry = o.front = -s * 0.5;
          o.home2 = [o.x, o.z, o.ry]; // its place indoors
          o.met = 0;
        }
        if (o === mate) o.awake = 9;
        if (e.folk && Begging.go(o, e, dt, { travel, face3 })) o.hail = 0;
        else {
          if (e.folk) lookOut(o, e.folk, dt);
          laze(o, e.you, dt, 0);
        }
      } else if (o.inside) {
        o.inside = o.hail = o.beg = 0;
        if (o.along) o.fetch = 1;
        else {
          [o.x, o.z, o.ry] = o.home;
          o.y = World.y(o.x, o.z);
        }
      } else if (o.act) {
        o.act.t += dt;
        o.nap = 0;
        o.goal = null;
        if (ACTS[o.act.id].go(o, o.act, dt, t, e)) end(o);
        else if (o.act.y != null) y = o.act.y;
      } else if (o.tied) {
        // the other one leads
      } else if (o.morningHome) laze(o, e.you, dt, 0);
      else if (o.along) {
        if (!e.portrait || !picture(o,e.you,e.portrait,dt)) roam(o, e.you, dt, Nest.here(e.you.x) ? 2.4 : 3.9);
      }
      else if (e.night > 0.5 || (o.spot[3] && !(o.awake > 0)) || o.wait > 0) laze(o, e.you, dt, e.night), (o.wait = Math.max(0, (o.wait || 0) - dt));
      else (o.awake = Math.max(0, (o.awake || 0) - dt)), roam(o, { x: o.spot[0], z: o.spot[1], ry: 0, mv: 0 }, dt, 2.6);
      // hungry, and you stand there
      if (!e.still) o.beg = !o.meal && !e.portrait && e.hungry && o === mate && !care && !bed && !e.still && !o.act && !o.tied && !o.mv && !o.hop && !e.you.mv && o.nap < 0.2 && far(o, e.you) < 3.4 && (o.wait > 0 || t % 10 < 3.6) ? 1 : 0;
      o.shake = Math.max(0, (o.shake || 0) - dt);
      if (y !== null) o.y = lerp(o.y, y, Math.min(1, dt * 16));
      else o.y += (World.y(o.x, o.z) + (bed ? (bed[2] || 0.22) * (o.lie || 0) : 0) - o.y) * Math.min(1, dt * (o.mv ? 14 : 30));
      o.ph += dt * (o.m.slow ? 7 : 5.5) * Math.sqrt(o.mv) * 1.35;
      o.hop = Math.max(0, o.hop - dt);
      o.glad = Math.max(0, o.glad - dt);
      if (o.nap > 0.8 && o.g.visible && far(o, e.you) < 12) emote(o, 'sleep', 1);
      o.g.visible = e.show && (!e.still || o.inn) && Math.abs(o.x - e.you.x) < 20 && Math.abs(o.z - e.you.z) < 24;
      if (o.g.visible) pose(o, t);
    }
  }
  // stroked: a hop, a heart, a wagging tail
  function pat(o) {
    o.hop = 0.55;
    o.glad = 3;
    o.awake = 9;
    o.rest = Math.min(o.rest, 1);
    emote(o, ++petted % 4 === 0 ? 'note' : 'heart');
    Sound.voice?.(o.id === 'kitten' ? 'cat' : o.id === 'turtle' ? 'thimble' : 'nim', 'happy');
  }
  return {
    model(id, outfit) {
      // for its portrait: standing, looking a little to the side
      const o = model(id);
      Object.assign(o, { x: 0, y: 0, z: 0, ry: 0.35, mv: 0, ph: 0, sit: 0, nap: 0, hop: 0, glad: 0, look: -0.25, n: 0 });
      if (outfit) Care.dress(o, outfit);
      pose(o, 0.4);
      const h = o.m.tall;
      if (outfit) return { o: o.g, look: [h * .54 + (outfit.hat ? .05 : 0), h * .31, 2.85 + (h > 1 ? .36 : 0) + (outfit.hat ? .32 : 0)] };
      return { o: o.g, look: [h * (o.m.float ? 0.58 : 0.47), h * 0.35, 2.75 + (h > 1 ? 0.35 : 0)] };
    },
    make: model,
    // A shared scene takes the reins from play, begging and following.
    ready(o) {
      o.meal = null;
      end(o);
      o.tied = null;
      o.fetch = o.glad = o.sit = o.hop = o.rest = o.look = o.ko = o.ks = o.km = o.kh = o.kb = o.climb = o.lie = 0;
      o.eatT = o.gone = undefined;
    },
    pose,
    set,
    settle,
    // for the tests: let one of them do something now
    act: (id, k, e, t = 0) => begin(out.find((o) => o.id === id), k, e, t),
    tick,
    dine,
    pat,
    // a plate served just right: a little hop
    cheer() {
      if (!mate || mate.hop) return;
      mate.hop = 0.55;
      mate.glad = 1.5;
    },
    // you are up: your own pet comes to you, the others greet from where they are, one after the other
    hello() {
      let n = 0;
      for (const o of out)
        if (o.along && !o.tied) {
          if (o.act) end(o);
          still(o);
          o.nap = o.rest = 0;
          o.act = { k: 0, t: 0, id: 'hello', with: o === mate ? 0.3 : 0.9 + n++ * 0.5 };
        }
    },
    // the new friend jumps for joy
    greet() {
      const newcomer = mate;
      if (newcomer) setTimeout(() => newcomer === mate && pat(newcomer), 500);
    },
    get all() {
      return out;
    },
    get mate() {
      return mate;
    },
  };
})();
