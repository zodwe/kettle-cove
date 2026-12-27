// The sky through the telescope. Drag to look round; a picture found in the stars draws itself. game.js opens it at night and pays for what you find.
// p: points about the middle, y down, about 1 wide. l: which points are joined.
const SKY = [
  { id: 'kettle', name: 'The Kettle', at: [0.22, 0.42], p: [[-0.3, -0.12], [0.18, -0.12], [0.28, 0.12], [0.14, 0.32], [-0.22, 0.32], [-0.34, 0.12], [-0.06, -0.3], [-0.56, -0.06], [0.44, -0.14], [0.46, 0.14]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 1], [5, 7], [1, 8], [8, 9], [9, 2]] },
  { id: 'cat', name: 'The Night Cat', at: [0.6, 0.3], p: [[-0.26, -0.38], [-0.12, -0.2], [0.1, -0.2], [0.24, -0.38], [0.28, 0], [0, 0.18], [-0.28, 0], [0.34, 0.42], [0.62, 0.36], [0.66, 0.06]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [4, 7], [7, 8], [8, 9]] },
  { id: 'boat', name: 'The Little Boat', at: [0.88, 0.6], p: [[-0.46, 0.14], [0.46, 0.14], [0.28, 0.38], [-0.28, 0.38], [0, 0.14], [0, -0.44], [0.34, 0.02], [-0.24, 0.02]], l: [[0, 4], [4, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [5, 7], [7, 4], [6, 4]] },
  { id: 'oom', name: 'The Sleeper', at: [0.45, 0.7], p: [[-0.6, 0.2], [-0.42, -0.08], [-0.14, -0.24], [0.18, -0.2], [0.42, 0], [0.56, 0.24], [-0.2, 0.06], [0.08, 0.06], [0.2, -0.42], [0.1, -0.5]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 8], [8, 9]] },
  { id: 'crab', name: 'The Teapot Crab', at: [0.1, 0.76], p: [[-0.24, 0.02], [0, -0.14], [0.24, 0.02], [0.16, 0.2], [-0.16, 0.2], [-0.44, -0.12], [-0.38, -0.34], [0.44, -0.12], [0.38, -0.34], [-0.36, 0.34], [0.36, 0.34]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 5], [5, 6], [2, 7], [7, 8], [4, 9], [3, 10]] },
  { id: 'kite', name: 'The Lost Kite', at: [0.76, 0.84], p: [[0, -0.46], [0.26, -0.14], [0, 0.18], [-0.26, -0.14], [0.12, 0.34], [-0.04, 0.46], [0.1, 0.6]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [2, 4], [4, 5], [5, 6]] },
  { id: 'fish', name: 'The Shy Fish', at: [0.35, 0.18], p: [[-0.44, 0], [-0.16, -0.2], [0.18, -0.14], [0.32, 0.02], [0.18, 0.18], [-0.16, 0.2], [0.56, -0.18], [0.56, 0.22]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [3, 6], [6, 7], [7, 3]] },
  // these four only rise in their own season
  { id: 'mushroom', se: 0, name: 'The Autumn Cap', at: [0.55, 0.52], p: [[-0.42, 0.04], [-0.26, -0.26], [0, -0.38], [0.26, -0.26], [0.42, 0.04], [0.13, 0.06], [-0.13, 0.06], [-0.17, 0.42], [0.17, 0.42]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [6, 7], [7, 8], [8, 5]] },
  { id: 'mitten', se: 1, name: 'The Lost Mitten', at: [0.55, 0.52], p: [[-0.2, 0.42], [0.2, 0.42], [0.22, 0.12], [0.44, -0.06], [0.36, -0.2], [0.2, -0.1], [0.14, -0.42], [-0.12, -0.44], [-0.24, -0.1], [-0.22, 0.12]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [9, 2]] },
  { id: 'rabbit', se: 2, name: 'The Moon Rabbit', at: [0.55, 0.52], p: [[-0.3, -0.5], [-0.16, -0.14], [-0.04, -0.52], [0.04, -0.06], [0.36, 0.08], [0.46, 0.32], [0.1, 0.42], [-0.22, 0.4], [-0.32, 0.04]], l: [[8, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]] },
  { id: 'whale', se: 3, name: 'The Slow Whale', at: [0.55, 0.52], p: [[-0.5, 0.1], [-0.36, -0.16], [0, -0.22], [0.3, -0.04], [0.5, -0.3], [0.62, -0.06], [0.28, 0.2], [-0.2, 0.26], [-0.26, -0.42], [-0.42, -0.5]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 0], [1, 8], [8, 9]] },
  { id: 'light', name: 'The Old Light', at: [0.92, 0.2], p: [[-0.16, 0.44], [0.16, 0.44], [0.1, -0.2], [-0.1, -0.2], [0, -0.42], [0.5, -0.36], [0.5, -0.12], [-0.5, -0.36], [-0.5, -0.12]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 2], [2, 5], [2, 6], [3, 7], [3, 8]] },
];
const Stars = (() => {
  let c,
    g,
    api = null,
    field = [],
    x = 0,
    y = 0, // where the lens looks, 0..1 of the whole sky
    vx = 0,
    vy = 0,
    t = 0,
    held = null,
    lock = 0,
    hot = null, // the picture in the lens
    drawn = {}, // how far each found picture has drawn itself, 0..1
    wish = null; // the falling star of tonight: { x, y, t, got }
  const wide = 3.4, // the sky, in lenses
    high = 2.1,
    wrap = (d) => d - Math.round(d);
  function begin(a) {
    api = a;
    c = document.getElementById('sky');
    g = c.getContext('2d');
    c.parentNode.hidden = false;
    size();
    const r = rng(5);
    field = Array.from({ length: 1500 }, () => ({ x: r(), y: r(), s: 0.7 + r() ** 5 * 2.3, w: r() * 6.28, c: r() < 0.16 ? '#ffd9b0' : r() < 0.3 ? '#b9d2ff' : '#ffffff' }));
    drawn = Object.fromEntries(Object.keys(a.found).map((k) => [k, 1]));
    x = 0.5;
    y = 0.48;
    vx = vy = t = lock = 0;
    api.explored = false;
    held = hot = null; // a finger that was still down when the sky was closed
    wish = a.wish ? { at: 5 + Math.random() * 6, t: 0, x: 0, y: 0 } : null;
    hint(a.first ? 'Drag to look around' : left() ? `${left()} still hidden` : 'Every star knows you');
  }
  const up2 = (s) => s.se === undefined || s.se === api.season,
    left = () => SKY.filter((s) => up2(s) && !(s.id in drawn)).length;
  let hintT = 0;
  function hint(s) {
    const e = document.getElementById('skyWord');
    e.textContent = s;
    e.className = 'on';
    hintT = 4;
  }
  function size() {
    if (!c) return;
    const d = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * d;
    c.height = innerHeight * d;
  }
  function end() {
    if (!api) return;
    const a = api;
    api = null;
    c.parentNode.hidden = true;
    a.close();
  }
  const R = () => Math.min(c.width * 0.46, c.height * 0.36);
  // a place in the sky, seen through the lens
  const at = (px, py) => [c.width / 2 + wrap(px - x) * wide * R() * 2, c.height * 0.46 + (py - y) * high * R() * 2];
  function tick(dt) {
    if (!api) return;
    t += dt;
    if ((hintT -= dt) < 0) document.getElementById('skyWord').className = '';
    if (!held) {
      x += vx * dt;
      y += vy * dt;
      const k = Math.exp(-3 * dt);
      vx *= k;
      vy *= k;
    }
    x -= Math.floor(x);
    y = clamp(y, 0.1, 0.92);
    // hold a picture near the middle for a moment and it is found
    let near = null,
      nd = 0.62;
    for (const s of SKY) {
      const [a, b] = at(...s.at),
        d = Math.hypot(a - c.width / 2, b - c.height * 0.46) / R();
      if (d < nd && up2(s) && !(s.id in drawn)) (nd = d), (near = s);
    }
    if (near !== hot) lock = 0;
    hot = near;
    if (api.explored && hot && Math.hypot(vx, vy) < 0.25) lock += dt;
    if (hot && lock > 1.5) {
      drawn[hot.id] = 0;
      hint(hot.name + '!');
      api.find(hot);
      hot = null;
    }
    for (const k in drawn) drawn[k] = Math.min(1, drawn[k] + dt * 0.55);
    if (wish) {
      wish.t += dt;
      if (wish.t > wish.at && !wish.on) {
        wish.on = 1;
        wish.x = x - 0.1;
        wish.y = y - 0.13;
        hint('A falling star! Tap it!');
        Sound.play('star');
      }
      if (wish.on && wish.t > wish.at + 4.5) wish = null;
    }
    draw();
  }
  const fall = () => {
    const u = (wish.t - wish.at) / 4.5;
    return [...at(wish.x + u * 0.2, wish.y + u * 0.2), u];
  };
  // round the lens: the night over the cove, painted once
  let back = null;
  function dusk(w, h) {
    const b = document.createElement('canvas');
    b.width = w;
    b.height = h;
    const q = b.getContext('2d'),
      r = rng(9),
      u = Math.min(w, h * 0.8) / 390,
      n = q.createLinearGradient(0, 0, 0, h);
    n.addColorStop(0, '#101a45');
    n.addColorStop(0.7, '#33437f');
    n.addColorStop(1, '#6a6aa6');
    q.fillStyle = n;
    q.fillRect(0, 0, w, h);
    q.fillStyle = '#fff6d0';
    for (let i = 0; i < 160; i++) {
      q.globalAlpha = 0.2 + r() * 0.6;
      q.beginPath();
      q.arc(r() * w, r() * h * 0.8, (0.5 + r() ** 3 * 1.6) * u, 0, 6.3);
      q.fill();
    }
    q.globalAlpha = 1;
    // hills with fir trees, dark against the sky
    for (const [y, c, a, s] of [[0.83, '#2b3768', 26, 5], [0.9, '#1a2449', 18, 9]]) {
      const top = (x) => y * h + Math.sin(x / u / 90 + s) * a * u + Math.sin(x / u / 37 + s) * 6 * u;
      q.fillStyle = c;
      q.beginPath();
      q.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) q.lineTo(x, top(x));
      q.lineTo(w, h);
      q.fill();
      for (let x = r() * 30 * u; x < w; x += (16 + r() * 52) * u) {
        const t = (22 + r() * 26) * u,
          y0 = top(x) + 5 * u;
        for (let i = 0; i < 3; i++) {
          const v = y0 - t * 0.28 * i;
          q.beginPath();
          q.moveTo(x - t * (0.34 - i * 0.07), v);
          q.quadraticCurveTo(x, v + t * 0.06, x + t * (0.34 - i * 0.07), v);
          q.lineTo(x, v - t * 0.5);
          q.fill();
        }
      }
    }
    return b;
  }
  function draw() {
    const w = c.width,
      h = c.height,
      r = R(),
      cx = w / 2,
      cy = h * 0.46,
      dot = (a, b, s, col, k) => {
        g.globalAlpha = k;
        g.fillStyle = col;
        g.beginPath();
        g.arc(a, b, s, 0, 6.3);
        g.fill();
      };
    g.globalAlpha = 1;
    if (back?.width !== w || back.height !== h) back = dusk(w, h);
    g.drawImage(back, 0, 0);
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, 6.3);
    g.clip();
    const bg = g.createLinearGradient(0, cy - r, 0, cy + r),
      low = y; // warmer near the horizon
    bg.addColorStop(0, `rgb(${30 + low * 26},${40 + low * 30},${108 + low * 34})`);
    bg.addColorStop(1, `rgb(${58 + low * 74},${70 + low * 46},${156 + low * 22})`);
    g.fillStyle = bg;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
    // the milky way: a slanting row of soft clouds
    for (let i = 0; i < 16; i++) {
      const [a, b] = at(i / 16, 0.45 + 0.22 * Math.sin((i / 16) * 6.283)),
        q = r * (0.5 + 0.18 * Math.sin(i * 2.4));
      if (Math.abs(a - cx) > r + q) continue;
      const m = g.createRadialGradient(a, b, 0, a, b, q);
      m.addColorStop(0, i % 3 ? 'rgba(160,150,245,.34)' : 'rgba(250,175,215,.28)');
      m.addColorStop(1, 'rgba(150,140,230,0)');
      g.fillStyle = m;
      g.fillRect(a - q, b - q, q * 2, q * 2);
    }
    const px = r / 190;
    for (const s of field) {
      const [a, b] = at(s.x, s.y);
      if (Math.abs(a - cx) > r || Math.abs(b - cy) > r) continue;
      dot(a, b, s.s * px, s.c, api.calm ? 0.75 : 0.55 + 0.35 * Math.sin(t * 1.7 + s.w));
    }
    for (const s of SKY) {
      if (!up2(s)) continue;
      const P = s.p.map(([a, b]) => at(s.at[0] + (a * 0.62) / wide / 2 * 1.25, s.at[1] + (b * 0.62) / high / 2 * 1.25)),
        k = drawn[s.id];
      if (Math.abs(P[0][0] - cx) > r * 2.2) continue;
      if (k !== undefined) {
        g.lineCap = 'round';
        g.strokeStyle = '#ffe7a0';
        g.lineWidth = 2.2 * px;
        s.l.forEach(([a, b], i) => {
          const u = clamp(k * (s.l.length + 1) - i, 0, 1);
          if (!u) return;
          g.globalAlpha = 0.75;
          g.beginPath();
          g.moveTo(...P[a]);
          g.lineTo(lerp(P[a][0], P[b][0], u), lerp(P[a][1], P[b][1], u));
          g.stroke();
        });
      }
      const glow = k !== undefined ? 1 : s === hot ? 0.55 + lock / 3 : 0.4;
      P.forEach(([a, b], i) => {
        const tw = api.calm ? 1 : 0.85 + 0.15 * Math.sin(t * 2.6 + i * 1.9);
        dot(a, b, 8.5 * px * tw * (0.6 + glow * 0.4), '#ffe7a0', 0.16 * glow);
        dot(a, b, 3.5 * px * tw, '#fff6d0', 0.75 + glow * 0.25);
      });
      if (k >= 1) {
        g.globalAlpha = 0.8;
        g.fillStyle = '#ffe7a0';
        g.font = `${17 * px}px 'Yusei Magic', sans-serif`;
        g.textAlign = 'center';
        g.fillText(s.name, at(...s.at)[0], Math.max(...P.map((q) => q[1])) + 30 * px);
      }
    }
    if (wish?.on) {
      const [a, b, u] = fall(),
        q = g.createLinearGradient(a, b, a - r * 0.36, b - r * 0.3);
      q.addColorStop(0, 'rgba(255,250,220,.95)');
      q.addColorStop(1, 'rgba(255,250,220,0)');
      g.globalAlpha = Math.sin(Math.min(1, u) * 3.14);
      g.strokeStyle = q;
      g.lineWidth = 6 * px;
      g.beginPath();
      g.moveTo(a, b);
      g.lineTo(a - r * 0.36, b - r * 0.3);
      g.stroke();
      dot(a, b, 9 * px, '#fffbe6', g.globalAlpha);
    }
    // a ring that fills while you hold still
    if (hot && lock > 0.15) {
      g.globalAlpha = 0.9;
      g.strokeStyle = '#ffe27a';
      g.lineWidth = 5 * px;
      g.beginPath();
      g.arc(cx, cy, r * 0.93, -1.57, -1.57 + 6.283 * Math.min(1, lock / 1.5));
      g.stroke();
    }
    // the edge of the lens
    g.globalAlpha = 1;
    const v = g.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
    v.addColorStop(0, 'rgba(8,12,34,0)');
    v.addColorStop(1, 'rgba(8,12,34,.85)');
    g.fillStyle = v;
    g.fillRect(cx - r, cy - r, r * 2, r * 2);
    g.restore();
    g.lineWidth = 13 * px;
    g.strokeStyle = '#c98f35';
    g.beginPath();
    g.arc(cx, cy, r + 5 * px, 0, 6.3);
    g.stroke();
    g.lineWidth = 4 * px;
    g.strokeStyle = '#f6cf78';
    g.beginPath();
    g.arc(cx, cy, r + 1 * px, 0, 6.3);
    g.stroke();
  }
  function down(e) {
    if (!api) return;
    const d = c.width / innerWidth;
    if (wish?.on) {
      const [a, b] = fall();
      if (Math.hypot(e.clientX * d - a, e.clientY * d - b) < 70 * d) {
        wish = null;
        hint('Wish made!');
        return api.wished(e.clientX, e.clientY);
      }
    }
    if (held && !e.isPrimary) return;
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() };
    vx = vy = 0;
    if (e.isTrusted) c.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!held || !api || held.id !== e.pointerId) return; // one finger moves the sky
    const d = c.width / innerWidth,
      now = performance.now(),
      dx = (-(e.clientX - held.x) * d) / (R() * 2 * wide),
      dy = (-(e.clientY - held.y) * d) / (R() * 2 * high),
      dt = Math.max(0.008, (now - held.t) / 1000);
    if (Math.abs(dx)+Math.abs(dy)>.001) api.explored = true;
    x += dx;
    y += dy;
    vx = clamp(lerp(vx, dx / dt, 0.4), -1, 1);
    vy = clamp(lerp(vy, dy / dt, 0.4), -1, 1);
    Object.assign(held, { x: e.clientX, y: e.clientY, t: now });
  }
  const up = (e) => {
    if (e && held?.id !== e.pointerId) return;
    if (held && performance.now() - held.t > 90) vx = vy = 0;
    held = null;
  };
  const key = (k) => {
    const v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (v) api.explored = true, (vx = v[0] * 0.28), (vy = v[1] * 0.4);
    return !!v;
  };
  return { begin, end, tick, size, down, move, up, key, look: (a, b) => (api.explored = true, (x = a), (y = b), (vx = vy = 0)), get on() { return !!api; }, get at() { return [x, y]; }, get wish() { return wish; } };
})();
