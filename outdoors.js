/* What your arms and legs do outside: a pose of its own for everything you pick up, for the spade, and for every moment with a rod.
   Only poses, and the spade in the hand. gather.js, fish.js and game.js say when. A pose adds to M, see models.js. */
const Outdoors = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    osc = calm ? () => 0 : Math.sin, // what trembles and sways keeps still for those who asked for less motion
    down = (k, lean = 0.5) => {
      // into the knees, the head stays up to see what it is
      M.sq -= k * 0.14;
      M.bx += k * lean;
      M.hx -= k * 0.08;
    };

  /* ---------- standing: get-<what>. The thing is in the hand after 0.34 seconds ---------- */
  const LONG = { shell: 1.5, wood: 1.25, ground: 1.35, fruit: 1.3, keep: 1.3 };
  Object.assign(ACTS, {
    'get-shell'(u) {
      // held to the ear: is the sea in there?
      const d = env(u, 0, 0.2, 0.34, 0.52),
        k = env(u, 0.4, 0.62, 1.22, 1.46);
      down(d);
      arm(0, d, -0.95, 0.12, -0.15);
      arm(1, d, 0.35, 0.5, -0.4);
      arm(0, k, -1.15, 1.0, -1.45);
      M.hz -= k * 0.24;
      M.bz -= k * 0.05;
      M.shut += k;
      M.smile += k * 0.5;
      M.sq += osc(u * 7) * 0.01 * k;
    },
    'get-wood'(u) {
      // from the knees, with both hands; then a little toss to feel the weight
      const d = env(u, 0, 0.2, 0.36, 0.58),
        k = env(u, 0.36, 0.6, 1.02, 1.22),
        up = hump(u, 0.7, 0.96);
      down(d, 0.42);
      M.sq -= d * 0.05;
      for (const i of [0, 1]) {
        arm(i, d, -0.85, 0.16, -0.1);
        arm(i, k, -1.0 - up * 0.3, 0.14, -0.55);
      }
      M.browz -= env(u, 0.1, 0.25, 0.5, 0.65) * 0.3;
      M.bx -= k * 0.13;
      M.sq -= hump(u, 0.62, 0.76) * 0.04 + hump(u, 0.94, 1.12) * 0.06;
      M.joy += env(u, 0.92, 1, 1.15, 1.22);
    },
    'get-ground'(u) {
      // it holds on, then pop! And a good long sniff
      const d = env(u, 0, 0.18, 0.3, 0.44),
        pop = hump(u, 0.32, 0.6),
        k = env(u, 0.36, 0.62, 1.12, 1.32);
      down(d, 0.55);
      arm(0, d, -0.95 + osc(u * 40) * 0.05, 0.02, -0.15);
      arm(1, d, -0.95 + osc(u * 40) * 0.05, 0.02, -0.15);
      M.shut += d;
      M.bx -= pop * 0.16;
      M.y += pop * 0.07;
      M.open += pop * 0.7;
      arm(0, k, -1.2, -0.05, -0.85);
      arm(1, k, -1.2, -0.05, -0.85);
      M.hx += k * (0.1 + osc(u * 22) * 0.02) - hump(u, 1.0, 1.34) * 0.16;
      M.shut += env(u, 0.62, 0.7, 1.0, 1.05);
      M.joy += env(u, 1.02, 1.06, 1.25, 1.32);
    },
    'get-fruit'(u) {
      // rubbed on the tummy until it shines, then held up to see
      const d = env(u, 0, 0.2, 0.34, 0.5),
        k = env(u, 0.42, 0.58, 0.88, 0.98),
        up = env(u, 0.88, 1.0, 1.14, 1.3);
      down(d);
      arm(0, d, -0.95, 0.1, -0.15);
      arm(1, d, -0.2, 0.45, -0.7);
      arm(0, k, -0.95 + osc(u * 24) * 0.12, 0.02, -0.95 + osc(u * 24 + 1.5) * 0.12);
      M.hx += k * 0.14;
      M.by += osc(u * 24) * 0.03 * k;
      arm(0, up, -1.5, 0.5, -0.5);
      M.hx -= up * 0.14;
      M.joy += up;
      M.open += up * 0.6;
    },
    'get-keep'(u) {
      // a whole little chest! Both hands, straight up
      const d = env(u, 0, 0.2, 0.34, 0.5),
        k = env(u, 0.44, 0.64, 1.1, 1.28);
      down(d);
      arm(0, d, -0.9, 0.12, -0.1);
      arm(1, d, -0.9, 0.12, -0.1);
      arm(0, k, -1.3, 0.25, -0.45);
      arm(1, k, -1.3, 0.25, -0.45);
      M.y += hump(u, 0.5, 0.82) * 0.14;
      M.big = Math.max(M.big, env(u, 0.36, 0.46, 0.8, 0.86));
      M.open += k;
      M.joy += env(u, 0.86, 0.9, 1.2, 1.28);
    },
    // a fruit or a log that comes flying from the tree: arms like a basket, and the knees feel it land
    'catch-fruit'(u) {
      const k = env(u, 0, 0.14, 0.42, 0.6);
      arm(0, k, -1.05, 0.2, -0.7);
      arm(1, k, -1.05, 0.2, -0.7);
      M.hx -= env(u, 0, 0.12, 0.2, 0.34) * 0.2;
      M.sq -= hump(u, 0.3, 0.46) * 0.05;
      M.joy += env(u, 0.34, 0.4, 0.55, 0.6);
    },
    'catch-wood'(u) {
      const k = env(u, 0, 0.14, 0.46, 0.62),
        oof = hump(u, 0.3, 0.54);
      arm(0, k, -0.9 + oof * 0.25, 0.22, -0.6);
      arm(1, k, -0.9 + oof * 0.25, 0.22, -0.6);
      M.sq -= oof * 0.13;
      M.bx -= k * 0.08 - oof * 0.12;
      M.shut += oof;
    },

    /* ---------- in passing: nab-<what>, arms and back only, the feet keep walking ---------- */
    'nab-shell'(u) {
      // a pinch at the side, and up to the light
      const d = env(u, 0, 0.12, 0.22, 0.34),
        up = env(u, 0.26, 0.38, 0.46, 0.6);
      M.bx += d * 0.3;
      M.bz -= d * 0.12;
      arm(0, d, -0.5, 0.35, -0.05);
      arm(0, up, -1.5, 0.75, -0.6);
      M.joy += up;
    },
    'nab-wood'(u) {
      // scooped up and clamped under the arm
      const d = env(u, 0, 0.12, 0.22, 0.34),
        k = env(u, 0.24, 0.36, 0.48, 0.6);
      M.bx += d * 0.42;
      arm(0, d, -0.85, 0.25, -0.05);
      arm(1, d, -0.85, 0.25, -0.05);
      arm(0, k, 0.1, 0.42, -1.2);
      M.bz += k * 0.07;
    },
    'nab-ground'(u) {
      // one hand sweeps low through the grass and on past the nose
      const d = env(u, 0, 0.12, 0.2, 0.32),
        k = env(u, 0.24, 0.36, 0.46, 0.6);
      M.bx += d * 0.45;
      arm(0, d, -0.7, 0.1, -0.05);
      arm(1, d, 0.45, 0.45, -0.3);
      arm(0, k, -1.3, 0.0, -1.0);
      M.shut += k;
    },
    'nab-fruit'(u) {
      // up from the grass in a swing
      const d = env(u, 0, 0.12, 0.22, 0.34),
        k = env(u, 0.24, 0.38, 0.46, 0.6);
      M.bx += d * 0.38;
      arm(1, d, -0.8, 0.15, -0.05);
      arm(1, k, -1.4, 0.35, -0.7);
      M.joy += k;
    },
    'nab-keep'(u) {
      ACTS['nab-wood'](u);
      M.open += env(u, 0.1, 0.2, 0.5, 0.6);
    },

    /* ---------- the spade: three strokes, one every 0.42 seconds, each lands at the start of its beat ---------- */
    dig(u) {
      const f = (u / 0.42) % 1,
        up = hump(f, 0.25, 1),
        k = 1 - ease(1.2, 1.36, u);
      arm(0, k, -0.62 - up * 0.42, 0.02, -0.4 - up * 0.1);
      arm(1, k, -0.85 - up * 0.36, -0.08, -0.55);
      M.bx += k * (0.36 - up * 0.3);
      M.by += k * up * 0.2;
      M.hx += k * 0.06;
      M.sq -= k * (0.09 - up * 0.07);
      M.g0 -= k * 0.25;
      M.g1 += k * 0.3;
      M.browz -= k * 0.25;
      M.shut += k * hump(f, 0, 0.25);
    },
  });
  function ease(a, b, u) {
    return smooth(a, b, u);
  }

  /* ---------- the rod. fish.js knows what is going on: Fish.state, Fish.secs since it began ---------- */
  const old = ACTS.fish,
    FISHING = {
      wind(u) {
        // up on the toes, one foot off the ground
        old(u);
        const k = ease(0, 0.34, u);
        M.g0 -= k * 0.35;
        M.k0 += k * 0.45;
        M.hx -= k * 0.08;
        M.browz -= k * 0.25;
      },
      fly(u) {
        // out goes the arm, the other leg flies up behind, and the eyes go along
        const k = 1 - ease(0.3, 0.62, u);
        hold(1);
        arm(0, k, -1.45, 0.0, -0.1);
        arm(1, k, -1.35, -0.08, -0.3);
        M.bx += k * 0.24;
        M.g1 += k * 0.55;
        M.k1 += k * 0.35;
        M.hx -= hump(u, 0.05, 0.55) * 0.2;
        M.open += k * 0.5;
      },
      wait(u) {
        const f = Fish.what;
        hold(1);
        if (f) {
          // something is coming: not a breath
          const k = ease(0, 0.6, Fish.near);
          M.bx += k * 0.14;
          M.hx += k * 0.04;
          M.sq -= k * 0.05;
          M.big = Math.max(M.big, k);
          return;
        }
        // nothing yet: a tapping foot, a look at the sky, a yawn
        const c = u % 9;
        M.u0 += Math.max(0, osc(u * 9)) * 0.045 * env(c, 0.8, 1, 2.6, 2.8);
        M.hz += osc(u * 1.8) * 0.08;
        M.bz += osc(u * 1.8) * 0.03;
        const sky = env(c, 3.2, 3.7, 5, 5.5),
          yawn = env(c, 6.4, 6.9, 7.8, 8.2);
        M.hx -= sky * 0.26 + yawn * 0.16;
        M.hy += sky * 0.35;
        M.shut += yawn;
        M.open += yawn * 0.9;
      },
      nibble() {
        // stock-still, and a small start at every dip
        const j = hump(Fish.dipped, 0, 0.3);
        hold(1);
        M.bx += 0.17;
        M.sq += j * 0.05 - 0.06;
        M.a0x -= j * 0.12;
        M.a1x -= j * 0.12;
        M.big = 1;
        M.brow += 0.4 + j * 0.6;
        M.open += j * 0.5;
      },
      bite(u) {
        // now! A jump, and the rod dances in the hands
        const s = osc(u * 24);
        hold(1);
        arm(0, 1, -1.3 + s * 0.05, -0.05, -0.45);
        arm(1, 1, -1.2 + s * 0.05, -0.2, -0.65);
        M.y += calm ? 0 : hump(u, 0, 0.3) * 0.14;
        M.bx += 0.12 * (1 - ease(0.1, 0.3, u));
        M.bx -= 0.06;
        M.g0 -= 0.22;
        M.g1 += 0.25;
        M.big = 1;
        M.brow += 0.8;
        M.open += 0.9;
      },
      tug() {
        // heels in the ground. Reeling: the hand goes round. A wild fish pulls you forward onto your toes
        const w = Fish.pull,
          h = Fish.held ? 1 - w : 0,
          b = Fish.beat;
        hold(1);
        arm(0, 1, -1.25 + osc(b * 13) * 0.14 * h - w * 0.2, 0.0, -0.65 + (calm ? 0 : Math.cos(b * 13)) * 0.16 * h);
        arm(1, 1, -1.2 - w * 0.25, -0.16, -0.7 + w * 0.35);
        M.bx -= 0.14 + h * 0.1 - w * 0.42;
        M.rx -= 0.07 * (1 - w);
        M.g0 -= 0.42 - w * 0.15;
        M.g1 += 0.1 + w * 0.3;
        M.sq -= 0.07;
        M.x += osc(b * 21) * 0.025 * w;
        M.rz += osc(b * 17) * 0.05 * w;
        M.hx -= w * 0.15;
        M.browz -= 0.35 * (1 - w);
        M.brow += w * 0.7;
        M.shut += h;
        M.big = Math.max(M.big, w);
        M.open += w * 0.9;
      },
      land(u) {
        // a flick of the wrist for a small one; a big one takes you off your feet
        const s = Fish.what?.size || 1,
          k = env(u, 0, 0.12, 0.4, 0.6),
          c = ease(0.42, 0.66, u);
        arm(0, k, -2.0 - s * 0.15, 0.1, -0.35);
        arm(1, k, -1.9 - s * 0.15, 0.0, -0.45);
        M.bx -= k * (0.06 + s * 0.09);
        M.g0 -= k * 0.16 * s;
        M.y += calm ? 0 : hump(u, 0.04, 0.4) * 0.04 * s;
        M.hx -= hump(u, 0.05, 0.72) * 0.2;
        M.open += 0.8;
        M.big = 1;
        SHOWING[Fish.kind](0, c); // the hands are there before the fish is
      },
    },
    hold = (k) => {
      // both hands on the rod, eyes on the float
      arm(0, k, -1.05, -0.1, -0.5);
      arm(1, k, -0.95, -0.28, -0.75);
      M.bx += k * 0.06;
      M.hx += k * 0.1;
      M.g0 -= k * 0.12;
      M.g1 += k * 0.15;
      M.wide -= k * 0.25;
    };
  ACTS.fish = (u, R) => (FISHING[Fish.on && Fish.state] || old)(FISHING[Fish.state] ? Fish.secs : u, R);

  /* ---------- the catch in your hands: small, middling, big, and what nobody lost on purpose. k: how far the arms are there ---------- */
  const proud = ACTS.lift,
    SHOWING = {
      small(u, k) {
        // a wriggler in two cupped hands; it slips, it is caught, it is adored
        const w = env(u, 0.3, 0.5, 1.5, 1.8),
          s = osc(u * 9) * w,
          love = ease(1.8, 2.2, u);
        arm(0, k, -0.85 - s * 0.16, 0.08, -0.55);
        arm(1, k, -0.85 + s * 0.16, 0.08, -0.55);
        M.bz += s * 0.08;
        M.hx += k * 0.08;
        M.hz += s * 0.08 + love * 0.16;
        M.big = Math.max(M.big, w);
        M.open += w * 0.8 + love * 0.3;
        M.joy += love;
      },
      fine(u, k) {
        if (u) return proud(u);
        arm(0, k, 0, 2.2, -0.1);
        arm(1, k, 0, 2.2, -0.1);
      },
      big(u, k) {
        // hup! It nearly has you over, to one side and to the other. Then you stand
        const w = u ? 1 - ease(1.5, 2.1, u) : 0,
          s = osc(u * 5.5) * w,
          up = u ? ease(1.6, 2, u) : 0;
        arm(0, k, 0, 2.2, -0.1);
        arm(1, k, 0, 2.2, -0.1);
        M.sq -= k * 0.09 * w;
        M.x += s * 0.1;
        M.rz -= s * 0.09;
        M.u0 += Math.max(0, s) * 0.12;
        M.u1 += Math.max(0, -s) * 0.12;
        M.browz -= w * 0.35;
        M.shut += w > 0.5 ? 1 : 0;
        M.y += calm ? 0 : hump(u, 1.75, 2.15) * 0.14;
        M.sq += up * osc(u * 8.4) * 0.02;
        M.joy += up;
        M.open += up;
      },
      silly(u, k) {
        // at the end of a long arm, between two fingers. What is it? A sniff. Oh.
        const near = env(u, 0.9, 1.2, 1.5, 1.7),
          ugh = env(u, 1.6, 1.8, 3, 3.4);
        arm(0, k, -0.95, 0.95 - near * 0.15, -0.2 - near * 0.35);
        arm(1, k, 0.25, 0.75, -1.4);
        M.hy -= k * 0.35 - ugh * 0.7;
        M.hz += k * 0.16;
        M.bz += k * 0.05 + ugh * 0.06;
        M.hx += near * 0.1 - ugh * 0.1;
        M.e0 -= k * 0.35 * (1 - ugh);
        M.brow += k * 0.5;
        M.smile -= k * 0.8;
        M.shut += ugh;
        M.hy += osc(u * 11) * 0.12 * ugh;
      },
    };
  ACTS.lift = (u) => SHOWING[Fish.kind](Math.max(0.001, u), 1);

  /* ---------- the spade ---------- */
  let spade = null;
  function tools(b) {
    // every frame, once the player is posed: in the hand while digging, gone the moment it stops
    const on = b.act === 'dig' && b.R.g.visible;
    if (!on) {
      if (spade?.parent) spade.removeFromParent();
      return;
    }
    if (!spade) {
      const k = new Kit();
      k.cap('#b98056', [0, 0.02, 0], 0.03, 0.56);
      k.lo('#e8705f', [0, 0.36, 0], 0.2, 0.06, 0.06, 0.025);
      k.e('#c3d2da', [0, -0.42, 0], [0.13, 0.19, 0.035]);
      k.e('#8fa3ae', [0, -0.27, 0.01], [0.05, 0.08, 0.045]);
      spade = k.mesh('folk', false).children[0];
      spade.position.set(-0.08, -0.3, 0.1);
      spade.rotation.set(-0.55, 0, 0);
    }
    if (spade.parent !== b.R.hands[0]) b.R.hands[0].add(spade);
  }
  return {
    tools,
    // you bend for something. going: without stopping
    pick(b, what, going) {
      const k = LONG[what] ? what : 'ground';
      gesture(b, (going ? 'nab-' : 'get-') + k, going ? 0.6 : LONG[k]);
    },
    // walking on ends whatever was done standing
    go(b) {
      if (b.act && /^(get|catch)-/.test(b.act)) b.act = null;
    },
  };
})();
