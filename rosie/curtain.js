/* The staff line up behind the counter. The pets make a little row on its near side.
   The three marks are the ones on the results card. A tap still ends the scene. */
const Curtain = (() => {
  const { sin, cos, PI, min, max, hypot, atan2 } = Math, badge = document.getElementById('ovation');
  let scene = null;

  // Try for a low arc, leaving enough space for each pair of paws to turn.
  // A table pulled in close or a rotated chair may leave only the ends of the counter clear.
  function places(n, stand) {
    if (!n) return [];
    const out = [], free = [], z0 = Room.COUNTER.z + Room.COUNTER.d + 0.42;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 2 * (Room.w / 2 - 0.45) / 0.21; i++) {
      const x = Room.OX + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.21, z = z0 + j * 0.23;
      if (stand && hypot(x - stand[0], z - stand[1]) < 1.02) continue;
      if (!Room.shut(x, z, 0.32)) free.push([x, z]);
    }
    for (let i = 0; i < n; i++) {
      // In a little room, two wings of pets leave the player's face and
      // the front chair clear and make a tighter picture on a phone.
      const k = i - (n - 1) / 2, wing = i < Math.ceil(n / 2) ? -1 : 1,
        j = wing < 0 ? i : n - 1 - i, pair = stand && n > 3,
        target = pair ? Room.OX + wing * (1.06 + (j % 2) * 0.93)
          : Room.OX + k * 0.93 + (stand ? wing * 0.57 : 0),
        z = pair ? z0 + 0.14 + Math.floor(j / 2) * 1.04 : z0 + (1 - Math.abs(k) / max(1, n / 2)) * 0.19;
      let pick = null;
      for (const gap of [0.84, 0.69, 0.52]) {
        let best = Infinity;
        for (const p of free) {
          const cost = Math.abs(p[0] - target) + Math.abs(p[1] - z) * 1.8;
          if (cost >= best || out.some(q => hypot(p[0] - q[0], p[1] - q[1]) < gap)) continue;
          pick = p;
          best = cost;
        }
        if (pick) break;
      }
      if (!pick && stand) return null;
      out.push(pick || Room.collide(target, z));
    }
    return out.sort((a, b) => a[0] - b[0]);
  }

  function start(rating, day, width, calm, icons) {
    const count = rating.filter(Boolean).length;
    scene = { day, count, calm, width: max(width + 1.72, 3.28), depth: 3.4, pets: [], t: 0 };
    Begging.tick({ still: false }, Pets.all, 0);
    const pets = Pets.all.slice().sort((a, b) => a.x - b.x);
    // A solo shift: bow shoulder to shoulder with the pets when there's room.
    // Keep enough clear floor for the player's head and the paws in front.
    let row;
    if (!width && pets.length) {
      const z = Room.COUNTER.z + Room.COUNTER.d + 0.5;
      for (const k of [0, -0.41, 0.41, -0.82, 0.82]) {
        const x = Room.OX + (pets.length % 2 && pets.length < 4 ? 0.52 : 0) + k;
        if (Room.shut(x, z, 0.47) || Room.shut(x, z + 0.33, 0.37)) continue;
        row = places(pets.length, [x, z]);
        if (!row) continue;
        scene.stand = [x, z];
        break;
      }
    }
    row ||= places(pets.length);
    if (scene.stand) scene.width = 2.72;
    for (const [i, o] of pets.entries()) {
      const [x, z] = row[i];
      scene.width = max(scene.width, Math.abs(x - Room.OX) * 2 + 1.6);
      scene.depth = max(z, scene.depth);
      const from = o.g.visible && Room.here(o.x) ? [o.x, o.z] : Room.collide(Room.OX + Math.sign(x - Room.OX || 1) * (Room.w * 0.5 - 0.6), 4.1),
        path = [from, ...Room.path(...from, x, z)], lengths = [0];
      for (let j = 1; j < path.length; j++) lengths.push(lengths[j - 1] + hypot(path[j][0] - path[j - 1][0], path[j][1] - path[j - 1][1]));
      Pets.ready(o);
      o.nap = 0;
      o.bowing = { count, day, i, sign: (day + i) % 2 ? -1 : 1, bow: 0, joy: 0, after: 0 };
      scene.pets.push({ o, path, lengths, x, z, dist: lengths.at(-1), angle: (Room.OX - x) * 0.08 });
    }
    document.body.classList.add('curtain');
    badge.hidden = true;
    badge.setAttribute('aria-label', count + ' of 3 stars');
    badge.innerHTML = Array.from({ length: count }, (_, i) => '<span style="--slot:' + i + '"><i data-i="icon:star:64"></i></span>').join('');
    icons(badge);
  }

  function time(t) {
    if (!scene) return;
    scene.t = t;
    if (t >= 1.2) badge.hidden = false;
  }

  function pets(t, dt) {
    if (!scene) return false;
    const { t: now, calm, count } = scene;
    for (const { o, path, dist, lengths, x, z, angle } of scene.pets) {
      const a = o.bowing,
        u = calm ? 1 : clamp(now / 1.1, 0, 1),
        passed = u * (1.32 - 0.32 * u) * dist;
      let j = 1;
      while (j < path.length - 1 && lengths[j] < passed) j++;
      const l = path[j - 1], r = path[j] || l,
        s = clamp((passed - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1), 0, 1),
        yaw = atan2(r[0] - l[0], r[1] - l[1]),
        face = angle + atan2(sin(yaw - angle), cos(yaw - angle)) * (1 - smooth(0.69, 0.97, u));
      o.x = u === 1 ? x : lerp(l[0], r[0], s);
      o.z = u === 1 ? z : lerp(l[1], r[1], s);
      o.y = 0;
      o.mv = min(4.5, dist * 1.2) * (1 - smooth(0.77, 1, u));
      o.ph += dt * Math.sqrt(o.mv) * 7.5;
      o.ry = calm ? angle : o.ry + atan2(sin(face - o.ry), cos(face - o.ry)) * (1 - Math.exp(-dt * 15));
      const cue = now - 1.2 - (a.i % 3) * 0.05,
        after = now - 2.39 - (a.i % 3) * 0.075;
      a.bow = smooth(0.12, 0.43, cue) * (1 - smooth(0.71, 1.06, cue));
      a.after = max(0, after);
      a.joy = smooth(0, 0.23, after) * (1 - smooth(0.68, 0.98, after));
      o.g.visible = true;
      if (!calm && count >= 2 && o.id !== 'turtle') {
        const air = clamp((after - 0.08) / 0.64, 0, 1);
        o.hop = air > 0 && air < 1 && (count === 3 || (a.i + a.day) % 2) ? 0.55 * (1 - air) : 0;
      }
      Pets.pose(o, calm ? 0.6 : t);
    }
    return true;
  }
  function view(a) {
    const front = !!scene.stand,
      z = front ? (scene.stand[1] + scene.depth) / 2 : scene.pets.length ? scene.depth * 0.5 + 0.44 : 1.04,
      h = front ? 0.87 : scene.pets.length ? 0.95 : 1.13,
      d = max(front ? 5.05 : scene.pets.length ? scene.depth + 2.94 : 5.15, scene.width / (0.88 * a) + (front ? 0.28 : 0.86)),
      up = front ? 0.645 : 0.7;
    return [[Room.OX, h + d * up, z + d * Math.sqrt(1 - up * up)], [Room.OX, h, z], [Room.OX, 0, z]];
  }
  function finish() {
    if (!scene) return;
    for (const { o } of scene.pets) {
      o.bowing = null;
      o.mv = o.hop = o.tilt = o.spin = o.glad = 0;
    }
    scene = null;
    document.body.classList.remove('curtain');
    badge.hidden = true;
    badge.replaceChildren();
  }
  return { start, time, pets, view, finish, get on() { return scene; } };
})();
