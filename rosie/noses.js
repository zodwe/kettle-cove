/* Before you open, the hungriest ones are there already: on tiptoe at the windows of the cafe, paws on the sill, nose against the glass.
   They hop to see more, breathe on the pane and wipe it, and beam at you when you come up. When you open they are the first through the door.
   They stand there from the start of the morning, and go home unseen when the day is half over. */
const Noses = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, random } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    osc = calm ? () => 0 : sin,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    // on tiptoe, leaning on the sill
    up = (k) => {
      M.sq += 0.05 * k;
      M.bx += 0.2 * k;
      M.hx -= 0.2 * k;
      M.z += 0.1 * k;
    };

  /* ---------- at the glass ---------- */
  const WAYS = {
    // from left to right and back: what is there today?
    'nose-look': [4.2, (u) => {
      const k = smooth(0, 0.3, u);
      up(k);
      both(k, -1.75, 0.28, -0.35);
      M.hy += osc(u * 1.5) * 0.55 * k;
      M.x += osc(u * 1.5) * 0.05 * k;
      M.tailx += osc(u * 6) * 0.3 * k;
      M.big = max(M.big, 0.5 * k);
    }],
    // hop, hop: a bit more to see each time
    'nose-hop': [2.4, (u) => {
      const s = calm ? 0 : abs(sin(u * 5.2)) * env(u, 0.1, 0.25, 2, 2.3);
      up(1 - s * 0.5);
      both(1, -1.85 - s * 0.2, 0.3, -0.3);
      M.y += s * 0.24;
      M.sq += s * 0.05 - (1 - s) * 0.06;
      M.ear0 -= s * 0.3;
      M.ear1 -= s * 0.3;
    }],
    // breathes on it, and rubs a hole to look through
    'nose-rub': [3.4, (u) => {
      const b = env(u, 0.1, 0.3, 0.8, 1),
        w = env(u, 1.1, 1.3, 2.5, 2.8);
      up(1);
      both(1, -1.75, 0.28, -0.35);
      M.open += b * 0.8;
      M.shut += b;
      arm(0, w, -2.05 + osc(u * 14) * 0.2, 0.1 + cos(u * 14) * 0.2, -0.3);
      M.hz += osc(u * 7) * 0.08 * w;
      M.smile += env(u, 2.6, 2.8, 3.3, 3.4);
    }],
    // you! And there, in there! Soon?
    'nose-you': [2.4, (u) => {
      const w = env(u, 0.05, 0.25, 1.1, 1.3),
        p = env(u, 1.3, 1.5, 2.1, 2.35);
      arm(0, w, -0.15, 1.9 + osc(u * 13) * 0.35, 0);
      M.y += hump(u, 0.05, 0.4) * 0.09;
      both(p, -0.8, 0.1, -1.4); // hands clasped: please
      M.y += max(0, osc(u * 11)) * 0.05 * p;
      M.joy += max(w, p);
      M.open += w * 0.8;
    }],
  };
  for (const k in WAYS) ACTS[k] = WAYS[k][1];

  const all = [];
  let day = -1,
    blocks = [];
  // where they stand: one or two at each window, shoulder to shoulder but never head in head
  function places() {
    const g = Cafe.glass,
      z = g.z + (g.box ? 1.02 : 0.86),
      s = 0.6;
    return [[g.x[1] - s, z], [g.x[0], z], [g.x[1] + s, z]];
  }
  function come(o) {
    day = o.day;
    if (!Cafe.glass) return;
    const n = Math.min(3, [0, 2, 1, 3, 2][o.day % 5] || 0, 1 + ((o.day / 4) | 0)), // now and then nobody
      L = [...o.looks].sort(() => random() - 0.5);
    places()
      .slice(0, n)
      .forEach(([x, z], i) => {
        const b = make(L[i], x, z);
        b.ry = b.R.g.rotation.y = Math.PI;
        b.nose = 0.4 + i * 1.1;
        b.shy = 0;
        all.push(b);
      });
    World.blocks.push(...(blocks = all.map((b) => [b.x, b.z, 0.34])));
  }
  let make, pose, drop;
  function go() {
    for (const b of all) drop(b);
    all.length = 0;
    World.blocks = World.blocks.filter((b) => !blocks.includes(b));
    blocks = [];
  }
  function tick(dt, t, o) {
    if (!o.on) {
      // out of sight they go home
      if (all.length && (o.you.x > 90 || Math.hypot(o.you.x - all[0].x, o.you.z - all[0].z) > 24 || o.open)) go();
      return;
    }
    if (day !== o.day) {
      if (all.length) go();
      if (o.open || Math.hypot(o.you.x, o.you.z + 8) > 24) come(o);
      else return; // never out of thin air
    }
    if (!all.length || o.you.x > 90) return;
    const far = Math.hypot(o.you.x - all[0].x, o.you.z - all[0].z) > 26;
    for (const b of all) {
      if (far) {
        b.R.g.visible = false;
        continue;
      }
      b.R.g.visible = true;
      const d = Math.hypot(o.you.x - b.x, o.you.z - b.z);
      b.shy -= dt;
      if (d < 3.2 && b.shy < 0 && b.act !== 'nose-you') {
        // somebody is coming: is it you, with the key?
        seen(b);
        b.ry = Math.atan2(o.you.x - b.x, o.you.z - b.z);
      }
      if ((b.nose -= dt) < 0) {
        b.ry = Math.PI;
        const k = ['nose-look', 'nose-hop', 'nose-look', 'nose-rub'][(random() * 4) | 0];
        gesture(b, k, WAYS[k][0]);
        b.nose = WAYS[k][0] - 0.05;
        b.fog = k === 'nose-rub' ? 0.5 : 0;
      }
      if (b.fog && (b.fog -= dt) <= 0) {
        b.fog = 0;
        if (!calm) for (let i = 0; i < 3; i++) Life.puff('puff', b.x + (i - 1) * 0.1, b.y + b.R.tall * 0.78, b.z - 0.62, (i - 1) * 0.03, 0.02, 0, 0.16, 1.3, '#ffffff');
      }
      pose(b, t, dt, {});
    }
  }
  function seen(b) {
    b.shy = 9;
    b.nose = WAYS['nose-you'][0];
    gesture(b, 'nose-you', b.nose);
    emote(b, 'food:coffee', 1.8);
  }
  return {
    WAYS,
    all,
    tick,
    seen,
    init: (o) => ({ body: make, pose, kill: drop } = o),
    // the door opens: these are the first guests
    open() {
      const L = all.map((b) => b.look);
      go();
      return L;
    },
  };
})();
