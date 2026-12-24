/* The fountain. You throw a coin in and make a wish; mostly it only sparkles, now and then something comes of it: EVENTS.
   The longer nothing has happened, the likelier it gets. game.js lends its tools in `api`. */
const Wish = (() => {
  const AT = [0, 6],
    FIRST = 0.4, // the chance of the first coin of a day
    MORE = 0.12,
    SURE = 6; // after so many quiet ones in a row
  let api = null,
    st = null, // your coin: { t, from }
    coin = null,
    ev = null, // what is going on: { id, t, ... }
    whale = null,
    rain = [];
  const gold = (r) => {
    const k = new Kit();
    k.add(GEO.cyl(1, 14), '#ffc23d', [0, 0, 0], [r, r * 0.22, r], [Math.PI / 2, 0, 0], 'lit', 0);
    k.add(GEO.cyl(1, 12), '#ffe08a', [0, 0, 0], [r * 0.7, r * 0.27, r * 0.7], [Math.PI / 2, 0, 0], 'glow', 0);
    return k.mesh('lit', true);
  };
  const spot = (r, a) => [AT[0] + Math.sin(a) * r, AT[1] + Math.cos(a) * r];
  const base = () => World.y(AT[0] + 2, AT[1]);
  function sparkle(n, h = 0.6, c = '#fff3b0') {
    for (let i = 0; i < n; i++) {
      const [x, z] = spot(Math.random() * 1.1, Math.random() * TAU);
      Life.puff('spark', x, base() + h, z, 0, 0.6 + Math.random() * 0.8, 0, 0.12 + Math.random() * 0.14, 0.9 + Math.random() * 0.7, c, 0, 1);
    }
  }
  function jet(h, k = 1) {
    for (let i = 0; i < 3; i++) Life.puff('drop', AT[0], base() + 2.2, AT[1], (Math.random() - 0.5) * 2 * k, h + Math.random() * 1.4, (Math.random() - 0.5) * 2 * k, 0.12, 1.5, '#dff7ff', 7.5);
  }
  // each: ok() can it happen, start(), go(u, dt) true when it is over. name: what the banner says
  const EVENTS = {
    rain: {
      name: 'It’s raining coins!', pic: 'icon:coin',
      start() {
        const y = api.you;
        for (let i = 0; i < 26; i++) {
          let x, z, n = 0;
          do {
            const a = Math.random() * TAU,
              r = 1 + Math.random() * 5.5;
            x = y.x + Math.sin(a) * r;
            z = y.z + Math.cos(a) * r;
          } while (!World.stands(x, z, 0.02) && ++n < 12);
          const m = gold(0.2);
          World.scene.add(m);
          rain.push({ m, x, z, y: World.y(x, z) + 0.25, h: 7 + Math.random() * 3, wait: i * 0.13, v: 0, n: Math.random() * 6 });
        }
      },
      go(u, dt) {
        const y = api.you;
        for (let i = rain.length - 1; i >= 0; i--) {
          const c = rain[i];
          c.m.visible = u > c.wait;
          if (!c.m.visible) continue;
          if (c.h > 0 || Math.abs(c.v) > 0.6) {
            c.v += 13 * dt;
            c.h -= c.v * dt;
            if (c.h < 0) {
              c.h = 0;
              if (c.v > 3) Sound.play('tink');
              c.v = c.v > 1.5 ? -c.v * 0.38 : 0;
            }
          }
          c.m.position.set(c.x, c.y + Math.max(0, c.h) + 0.05 + Math.sin(u * 3 + c.n) * 0.04, c.z);
          c.m.rotation.y = u * 3 + c.n;
          const near = c.h < 0.6 && Math.hypot(c.x - y.x, c.z - y.z) < 1.15;
          if (near || u > 40) {
            World.scene.remove(c.m);
            rain.splice(i, 1);
            if (near) api.coins(c.x, c.y, c.z, 0.6);
          }
        }
        return !rain.length;
      },
    },
    whale: {
      name: 'A sky whale!', pic: 'icon:parcel',
      start() {
        whale ||= build();
        World.scene.add(whale);
        Sound.play('oom');
      },
      go(u) {
        // out of the west, a slow bow over the square, and away over the sea
        const k = u / 17,
          x = lerp(-27, 27, k),
          z = AT[1] - 4.5 - Math.sin(k * Math.PI) * -1.5 - k * 3,
          y = base() + 6.6 - Math.sin(k * Math.PI) * 1.9 + Math.sin(u * 1.3) * 0.25;
        whale.visible = true;
        whale.position.set(x, y, z);
        whale.rotation.set(Math.sin(u * 1.3 + 0.8) * 0.08, Math.PI / 2 + k * 0.25, 0);
        whale.tail.rotation.x = Math.sin(u * 1.9) * 0.35;
        whale.fins.forEach((f, i) => (f.rotation.z = (i ? -1 : 1) * (0.35 + Math.sin(u * 1.9 + 0.7) * 0.4)));
        if (Math.random() < 0.3) Life.puff('spark', x - 1.6 + Math.random(), y + Math.random() - 0.5, z + Math.random() - 0.5, -0.4, 0, 0, 0.2, 1.4, '#ffffff', 0, 1);
        if (u > 8.2 && !ev.given) {
          ev.given = 1;
          Sound.play('oom');
          for (let i = 0; i < 9; i++) Life.puff('drop', x, y + 1.1, z, (Math.random() - 0.5) * 1.6, 3.4, (Math.random() - 0.5) * 1.6, 0.13, 1.5, '#e4f8ff', 6);
          api.parcel(2);
        }
        if (k >= 1) return (whale.visible = false), true;
      },
    },
    dance: {
      name: 'Everybody dance!', pic: 'icon:emo-note',
      ok: () => api.pals.filter((b) => b.R.g.visible).length > 1,
      start() {
        Sound.play('star');
      },
      go(u, dt) {
        for (const b of [...api.pals, api.you]) {
          if (!b.R.g.visible) continue;
          if (b === api.you ? b.mv : b.mv && u < 0.4) continue;
          if (b !== api.you) (b.wait = Math.max(b.wait || 0, 0.6)), (b.path = []);
          if (b.act !== 'dance' && b.act !== 'cheer') gesture(b, 'dance', 60);
          if (Math.random() < dt * 0.35) emote(b, Math.random() < 0.7 ? 'note' : 'heart', 1.3);
        }
        for (const o of Pets.all) if (o.g.visible && !o.act && o.hop <= 0 && Math.random() < dt * 1.3) (o.hop = 0.55), (o.glad = 1);
        if ((ev.beat = (ev.beat || 0) - dt) < 0) (ev.beat = 0.5), sparkle(2), Sound.play(['tink', 'heart', 'tink', 'tink'][(ev.n = (ev.n || 0) + 1) % 4], ev.n % 7);
        if (u > 12) {
          for (const b of [...api.pals, api.you]) if (b.act === 'dance') b.act = null;
          api.thanks(5);
          return true;
        }
      },
    },
    giant: {
      name: 'Oh my. So BIG!', pic: null,
      ok: () => Pets.all.some((o) => o.along && o.g.visible),
      start() {
        const L = Pets.all.filter((o) => o.along && o.g.visible);
        ev.o = L[(Math.random() * L.length) | 0];
        ev.o.hop = 0.55;
        Sound.play('oom');
      },
      go(u) {
        const o = ev.o,
          k = smooth(0, 1.2, u) * (1 - smooth(48, 49.5, u));
        o.big = 1 + k * 2.4 + (k < 1 && k > 0 ? Math.sin(u * 14) * 0.18 : 0);
        if (u > 1.3 && !ev.two) (ev.two = 1), emote(o, 'heart', 2.4), (o.glad = 6);
        if (u > 49.5) return (o.big = 1), true;
      },
    },
    geyser: {
      name: 'The kettle’s boiling!', pic: 'icon:w-rain',
      start() {
        Sound.play('whoosh');
      },
      go(u, dt) {
        if (u < 5.5) jet(3.5 + 3.5 * smooth(0, 1, u), 0.6 + u * 0.15);
        if ((ev.beat = (ev.beat || 0) - dt) < 0 && u < 6.4) {
          ev.beat = 0.5;
          const [x, z] = spot(1.5 + Math.random() * 1.6, Math.random() * TAU);
          Life.splash(x, World.y(x, z), z, 0.8);
          Sound.play('splash');
        }
        if (u > 2.6 && !ev.two) (ev.two = 1), api.finds();
        return u > 7;
      },
    },
    lucky: {
      name: 'Lucky day! Coins up by half', pic: 'icon:star',
      ok: () => api.morning && !api.lucky,
      start() {
        api.luck();
        Sound.play('star');
      },
      go(u) {
        const y = api.you,
          a = u * 5;
        if (u < 4) Life.puff('spark', y.x + Math.cos(a) * 0.8, y.y + 0.3 + u * 0.4, y.z + Math.sin(a) * 0.8, 0, 0.3, 0, 0.24, 1, '#ffd24d', 0, 1);
        return u > 4;
      },
    },
  };
  function build() {
    const g = new THREE.Group(),
      k = new Kit(),
      C = '#8fb4dc',
      P = '#f4f7fb',
      ball = (q, c, p, s, r, b) => q.add(GEO.sph(18, 12), c, p, s, r || [0, 0, 0], b || 'lit', 0.12);
    ball(k, C, [0, 0, 0.2], [0.98, 0.88, 1.65]);
    ball(k, C, [0, 0.02, -1.25], [0.5, 0.44, 0.9]);
    ball(k, P, [0, -0.2, 0.34], [0.86, 0.74, 1.5]);
    for (const s of [-1, 1]) {
      ball(k, '#33303f', [s * 0.86, 0.06, 1.12], [0.07, 0.1, 0.09]);
      ball(k, '#ffffff', [s * 0.92, 0.1, 1.16], 0.028, 0, 'glow');
      ball(k, '#ffb0bd', [s * 0.84, -0.15, 1.2], [0.05, 0.09, 0.13]);
    }
    // stars on its back, clouds under its belly
    for (let i = 0; i < 9; i++) k.add(GEO.sph(6, 4), '#fff3b0', [Math.sin(i * 2.4) * 0.6, 0.72 + Math.cos(i) * 0.06, 0.9 - i * 0.24], 0.045, [0, 0, 0], 'glow', 0);
    for (let i = 0; i < 9; i++) ball(k, '#ffffff', [Math.sin(i * 1.9) * 0.6, -0.86 + Math.cos(i * 2.7) * 0.08, 1.1 - i * 0.28], 0.3 + 0.09 * Math.sin(i * 3));
    g.add(k.mesh('lit', true));
    const T = new Kit();
    for (const s of [-1, 1]) ball(T, C, [s * 0.36, 0, -0.34], [0.42, 0.07, 0.24], [0, s * 0.5, 0]);
    g.tail = T.mesh('lit');
    g.tail.position.set(0, 0.06, -2.0);
    g.add(g.tail);
    g.fins = [1, -1].map((s) => {
      const f = new Kit();
      ball(f, C, [s * 0.45, 0, 0], [0.52, 0.06, 0.24], [0, s * 0.35, 0]);
      const m = f.mesh('lit');
      m.position.set(s * 0.8, -0.3, 0.5);
      g.add(m);
      return m;
    });
    g.scale.setScalar(1.25);
    return g;
  }
  function toss(o) {
    api = o;
    if (st || ev) return false;
    coin ||= gold(0.13);
    World.scene.add(coin);
    coin.visible = false;
    st = { t: 0 };
    gesture(api.you, 'toss', 1.1);
    return true;
  }
  function pick(S) {
    const w = S.fountain,
      first = w.day !== S.total;
    w.day = S.total;
    w.n++;
    w.miss++;
    if (Math.random() > (first ? FIRST : MORE) && w.miss < SURE && w.n > 1) return null; // the very first coin always works
    const L = Object.keys(EVENTS).filter((k) => k !== w.last && (!EVENTS[k].ok || EVENTS[k].ok())),
      fresh = L.filter((k) => !w.seen[k]),
      from = fresh.length ? fresh : L;
    return from[(Math.random() * from.length) | 0];
  }
  function start(id, S) {
    if (S) (S.fountain.miss = 0), (S.fountain.last = id), (S.fountain.seen[id] = 1);
    ev = { id, t: 0 };
    const E = EVENTS[id];
    E.start();
    api.banner(E.name, E.pic || 'pet:' + ev.o.id);
    gesture(api.you, 'cheer', 1.6);
  }
  function tick(dt, S) {
    if (st) {
      const y = api.you,
        u = (st.t += dt);
      if (u > 0.36 && u < 1.1) {
        // from the hand, in a high arc, into the bowl
        const k = (u - 0.36) / 0.74,
          d = Math.hypot(y.x - AT[0], y.z - AT[1]) || 1,
          to = [AT[0] + ((y.x - AT[0]) / d) * 0.85, AT[1] + ((y.z - AT[1]) / d) * 0.85];
        coin.visible = true;
        coin.position.set(lerp(y.x, to[0], k), lerp(y.y + 1.0, base() + 0.4, k) + Math.sin(k * Math.PI) * 1.3, lerp(y.z, to[1], k));
        coin.rotation.x = u * 22;
        st.to = to;
      } else if (u >= 1.1 && !st.in) {
        st.in = 1;
        coin.visible = false;
        Life.splash(st.to[0], base() + 0.42, st.to[1], 0.6);
        Sound.play('plop');
        gesture(y, 'wish', 1.7);
      } else if (u > 2.8) {
        st = null;
        const id = pick(S);
        if (id) start(id, S);
        else {
          sparkle(7);
          emote(y, 'spark', 1.4);
          Sound.play('tink', 4);
          api.quiet?.();
        }
      }
    }
    if (ev) {
      ev.t += dt;
      if (EVENTS[ev.id].go(ev.t, dt)) ev = null;
    }
  }
  // a new day, or away from the town: tidy up
  function clear() {
    for (const c of rain) World.scene.remove(c.m);
    rain = [];
    if (whale) whale.visible = false;
    if (coin) coin.visible = false;
    if (ev?.o) ev.o.big = 1;
    st = ev = null;
  }
  return { AT, EVENTS, toss, tick, clear, start: (id, o, S) => ((api = o || api), start(id, S)), get busy() { return !!(st || ev); }, get on() { return ev?.id; } };
})();
