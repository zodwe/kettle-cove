// The camera Iris gives you: hide everything, turn round yourself or look through the finder, strike a pose, click.
// Photos go into an album on this device; every day Iris would love one particular picture, and pays for it.
const POSES = [
  ['', 'Stand'],
  ['wave', 'Wave'],
  ['peace', 'Peace'],
  ['cheer', 'Jump'],
  ['tada', 'Ta-da!'],
  ['shy', 'Shy'],
  ['dance', 'Dance'],
  ['look', 'Look'],
];
// What Iris asks for. ok(v): is it in the picture? on(S, v): can it be asked for today? v is made in Photo.what().
const SHOTS = [
  { id: 'cafe', say: 'Your cafe, from the front', ok: (v) => v.see(-0.2, 2.2, -8.4, 26) && v.eye[2] > -8 },
  { id: 'fountain', say: 'You by the fountain', ok: (v) => v.me && v.at([World.SQUARE, 1], 14) },
  { id: 'light', say: 'The lighthouse', ok: (v) => v.at([World.PLACES.light, 5], 60) },
  { id: 'oom', say: 'The little island in the bay', ok: (v) => v.see(-6.4, 4.6, -27, 75) },
  { id: 'pair', say: 'Two friends in one photo', ok: (v) => v.pals.length > 1 },
  { id: 'us', say: 'You with a friend', ok: (v) => v.me && v.pals.length > 0 },
  { id: 'pet', say: 'One of your pets', on: (S) => Object.keys(S.pets).length > 0, ok: (v) => v.pets > 0 },
  { id: 'mypet', say: 'You with a pet', on: (S) => Object.keys(S.pets).length > 0, ok: (v) => v.me && v.pets > 0 },
  { id: 'jump', say: 'You, jumping for joy', ok: (v) => v.me && v.pose === 'cheer' },
  { id: 'dance', say: 'You, dancing outdoors', ok: (v) => v.me && !v.inside && v.pose === 'dance' },
  { id: 'peace', say: 'You, making a peace sign', ok: (v) => v.me && v.pose === 'peace' },
  { id: 'shy', say: 'You, being shy', ok: (v) => v.me && v.pose === 'shy' },
  { id: 'home', say: 'You in your own house', ok: (v) => v.me && Nest.here(v.you.x) },
  { id: 'room', say: 'The inside of your cafe', ok: (v) => Room.here(v.you.x) },
  { id: 'dusk', say: 'The cove in the evening', ok: (v) => !v.inside && v.eve },
  { id: 'dark', say: 'You at night', ok: (v) => v.me && !v.inside && World.night > 0.55 },
  { id: 'rain', say: 'You, out in the rain', on: (S, w) => w === 'rain', ok: (v) => v.me && !v.inside },
  { id: 'snow', say: 'You, out in the snow', on: (S, w) => w === 'snow', ok: (v) => v.me && !v.inside },
  { id: 'far', say: 'You in the far cove', ok: (v) => v.me && !v.inside && v.you.x > 40 },
  { id: 'pig', say: 'Penny’s giant piggy bank', on: (S) => S.here.penny, ok: (v) => v.at([World.PLACES.bank, 1.5], 18) },
  { id: 'wagon', say: 'Rusty’s old wagon', on: (S) => S.here.rusty, ok: (v) => v.at([World.PLACES.wagon, 1.2], 18) },
  { id: 'teapot', say: 'Thimble’s teapot house', on: (S) => S.here.thimble, ok: (v) => v.at([World.PLACES.teapot, 1.2], 18) },
  { id: 'lens', say: 'My house! It’s a camera too', ok: (v) => v.at([World.PLACES.snap, 1.2], 18) },
];
const Photo = (() => {
  const KEY = 'kettle-cove-photos',
    MOST = 18,
    $ = (q) => box.querySelector(q),
    clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  let box = null,
    E = null,
    me = true,
    yaw = 0,
    up = 0.2,
    d = 5, portraitFov = 46,
    company = null,
    fov = 50,
    pose = '',
    shot = null,
    win = [0, 0, 1, 1],
    fresh = null, // the photo that has just come out
    open = null, // which photo of the album is being looked at
    back = 0, // indoors: how far you step back from the wall you look at
    eye = [0, 2, 5];
  const album = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  };
  function keep(L) {
    // when the device is full, the oldest photo makes room
    while (L.length)
      try {
        return localStorage.setItem(KEY, JSON.stringify(L)), true;
      } catch {
        if (L.length < 2) return false;
        L.pop();
      }
    localStorage.removeItem(KEY);
    return true;
  }
  // the oldest photo makes room; false when there is none
  function thin() {
    const L = album();
    if (!L.length) return false;
    L.pop();
    try {
      localStorage.removeItem(KEY);
      if (L.length) localStorage.setItem(KEY, JSON.stringify(L));
    } catch {}
    return true;
  }
  // On opening, look over the stonework at the beach steps. A manual
  // change of angle is still respected, even for a ground-level picture.
  function openingTilt(y) {
    if (E.inside()) return .2;
    let angle = .2;
    const clear = (x,z,top) => {
      const ahead = z-y.z-.38;
      if (ahead < .38 || ahead > d+.2 || Math.abs(x-y.x) > (company ? 1.85 : 1.03)) return;
      while (angle < .67 && ahead*(Math.tan(angle)+1/(d*Math.cos(angle)))+y.y < top+.15) angle += .055;
    };
    for (const post of World.gatePosts) clear(...post);
    for (const [x,z,name] of World.wallStones) if (name === 'the sea wall') clear(x,z,1.28);
    return angle;
  }
  // the window of the finder: upright on a phone, lying down in a wide window
  function fit() {
    const W = World.w,
      H = World.h,
      wide = W > H,
      low = wide && H <= 480, // a phone on its side: poses and buttons stand left and right, so the picture has the height
      h = low ? Math.min(H - 76 - parseFloat(getComputedStyle(box).paddingBottom), (W - 290) / 1.45) : Math.min(H - (wide ? 246 : 292), wide ? (W - 40) / 1.45 : (W - 28) * 1.25),
      w = wide ? h * 1.45 : h / 1.25,
      y = low ? 64 : wide ? 66 : Math.max(74, (H - 214 - h) / 2 + 30);
    win = [(W - w) / 2, y, w, h];
    // Allow for the visible print, which is only part of the screen.
    // Pinching still has the last word about how close the portrait is.
    const span = company ? Math.max(3.18 / h, (company.friends.length === 1 ? 2.53 : 3.2) / w) : Math.max(2.65 / h, 1.98 / w);
    portraitFov = E.inside() ? 46 : clamp(Math.atan(span * H / (company ? 12.8 : 10.6)) * 360 / Math.PI, 34, 68);
    $('.tip').hidden = H - (low ? 0 : 156) - parseFloat(getComputedStyle(box).paddingBottom) - (y + h) < 42;
    Object.assign($('.finder').style, { left: win[0] + 'px', top: win[1] + 'px', width: w + 'px', height: h + 'px' });
    lens();
  }
  // whatever is looked at stands in the middle of the window, not of the screen
  function lens() {
    const c = World.cam,
      f = me ? portraitFov : fov;
    c.fov = f;
    c.setViewOffset(World.w, World.h, 0, Math.round(World.h / 2 - win[1] - win[3] / 2), World.w, World.h);
  }
  const solid = (x, y, z) => {
    if (y < World.y(x, z) + 0.3) return true;
    for (const t of World.trees) if (y > t.y + 1.4 && y < t.y + 5 * (t.s || 1) && Math.hypot(t.x - x, t.z - z) < 1.7 * (t.s || 1)) return true;
    for (const b of World.blocks) if (y < World.y(b[0], b[1]) + 2.8 && Math.hypot(b[0] - x, b[1] - z) < (b.length > 3 ? Math.min(b[2], b[3]) : b[2] > 0.5 ? b[2] + 0.2 : 0)) return true;
    return false;
  };
  // indoors the camera stays between the walls, and not in the wardrobe either
  const BACK = 5; // so far from a wall there is more in the picture than wallpaper
  const wideOf = (R, z) => R.W / 2 - 0.6 + (z > R.D ? 3 : 0); // a terrace is wider than the room behind it
  const full = (R, x, z) => Math.abs(x - R.OX) < R.W / 2 - 0.58 && z < R.D - 0.7 && R.shut(x, z, 0.44);
  // how far you can turn before the camera would come too close to you, with the side wall in its back
  function turn(R, y, s) {
    if (!me) return 1.05;
    const free = Math.max(0, wideOf(R, y.z) - s * (y.x - R.OX));
    return Math.min(1.05, Math.asin(Math.min(1, free / Math.min(d, 3))));
  }
  // no further to the side than the walls: with one in your back you step back along it
  const side = (R, x, z) => R.OX + clamp(x - R.OX, -wideOf(R, z), wideOf(R, z));
  function step(R, x, z, s, c) {
    // looking along (-s, -c): how far is the wall?
    const w = wideOf(R, z) + 0.6,
      far = Math.min(z > R.D ? 9 : (z - R.back) / Math.max(0.01, c), s > 0.01 ? (x - R.OX + w) / s : s < -0.01 ? (w - x + R.OX) / -s : 99);
    const r = Math.max(0, BACK - far);
    for (let q = r; q < r + 2.4; q += 0.2) if (!full(R, side(R, x + s * q, z), z + c * q)) return q;
    return r;
  }
  function what() {
    const y = E.you(),
      see = (X, Y, Z, far) => {
        const [x, v, ok] = World.project(X, Y, Z);
        return ok && x > win[0] + 8 && x < win[0] + win[2] - 8 && v > win[1] + 8 && v < win[1] + win[3] - 8 && Math.hypot(X - eye[0], Y - eye[1], Z - eye[2]) < far;
      };
    return {
      see,
      at: ([p, h], far) => !!p && see(p[0], World.y(p[0], p[1]) + h, p[1], far),
      me,
      pose: me ? pose : '',
      you: y,
      eye,
      inside: E.inside(),
      eve: E.eve(),
      pals: E.pals().filter((b) => b.R.g.visible && see(b.x, b.y + b.R.tall * 0.6, b.z, 13)),
      pets: Pets.all.filter((o) => o.g.visible && see(o.x, o.y + 0.4, o.z, 11)).length,
    };
  }
  function paint() {
    $('.poses').innerHTML = POSES.map(([k, n]) => `<button data-pose="${k}" aria-pressed="${k === pose}">${n}</button>`).join('');
    $('.poses').style.visibility = me ? '' : 'hidden';
    $('.turn').innerHTML = me ? '<i data-i="icon:eye:34"></i><span>View</span>' : '<i data-i="icon:selfie:34"></i><span>Me</span>';
    const L = album();
    $('.book').innerHTML = (L[0] ? `<img alt="" src="${L[0].i}">` : '<i data-i="icon:camera:34"></i>') + '<span>Album</span>';
    E.icons(box);
    ask();
  }
  function ask() {
    const a = E.ask(),
      e = $('.wish');
    e.hidden = !a;
    if (a) e.innerHTML = `<i data-i="folk:iris:44"></i><span><small>Iris would love</small>${a.say}</span>`, E.icons(e);
  }
  function make() {
    box = document.createElement('div');
    box.id = 'lens';
    box.innerHTML = `<div class="pad"></div><div class="finder"><u></u><u></u><u></u><u></u><p class="tip"></p></div><div class="wish"></div>
      <button class="out" aria-label="Put the camera away"><i data-i="icon:close:30"></i></button>
      <div class="poses" role="group" aria-label="Poses"></div>
      <div class="keys"><button class="book"></button><button class="click" aria-label="Take the photo"><b></b></button><button class="turn"></button></div>
      <div class="flash"></div><div class="page" hidden></div>`;
    document.body.insertBefore(box, document.getElementById('talk'));
    const P = new Map(),
      pad = $('.pad');
    let gap = 0;
    pad.onpointerdown = (e) => {
      if (e.isPrimary) P.clear(); // the first finger of a new touch: an older one got lost
      P.set(e.pointerId, [e.clientX, e.clientY]);
      pad.setPointerCapture?.(e.pointerId);
      gap = 0;
      $('.tip').classList.add('gone');
    };
    pad.onpointermove = (e) => {
      const p = P.get(e.pointerId);
      if (!p) return;
      if (e.pointerType === 'mouse' && !e.buttons) return void P.delete(e.pointerId); // let go outside the window
      const dx = e.clientX - p[0],
        dy = e.clientY - p[1];
      p[0] = e.clientX;
      p[1] = e.clientY;
      if (P.size > 1) {
        const [a, b] = [...P.values()],
          g = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (gap) zoom(gap / g);
        gap = g;
      } else drag(dx, dy);
    };
    pad.onpointerup = pad.onpointercancel = (e) => (P.delete(e.pointerId), (gap = 0));
    pad.onwheel = (e) => (e.preventDefault(), $('.tip').classList.add('gone'), zoom(Math.exp(clamp(e.deltaY, -80, 80) * 0.0016)));
    box.onclick = (e) => {
      $('.tip').classList.add('gone');
      const q = (s) => e.target.closest(s);
      if (q('.out')) return api.close();
      if (q('.click')) return snap();
      if (q('.turn')) return flip();
      if (q('.book')) return book();
      if (q('[data-pose]')) return strike(q('[data-pose]').dataset.pose);
      if (q('[data-photo]')) return look(album()[+q('[data-photo]').dataset.photo], +q('[data-photo]').dataset.photo);
      if (q('[data-do]')) return ({ save: () => keepOut(q('[data-do]')), back: () => (open === null ? shut() : book()), bin: () => q('[data-do]').dataset.sure ? bin() : ((q('[data-do]').dataset.sure = 1), (q('[data-do]').textContent = 'Really?')) })[q('[data-do]').dataset.do]();
    };
  }
  // rooms have no wall behind you, so nobody looks that way
  function level() {
    const R = E.room();
    if (R) yaw = clamp(yaw, -turn(R, E.you(), -1), turn(R, E.you(), 1));
  }
  function drag(dx, dy) {
    const k = me ? 0.0062 : 0.0042 * (fov / 50);
    yaw += me ? -dx * k : dx * k;
    up = clamp(up + (me ? dy : -dy) * k, me ? -0.12 : -0.75, me ? 1.15 : 0.8);
    level();
  }
  function zoom(k) {
    if (me) (d = clamp(d * k, 2.3, E.inside() ? 9 : 15)), level();
    else (fov = clamp(fov * k, 16, 62)), lens();
  }
  function flip() {
    me = !me;
    // The lost-player check can run before the next draw. Restore the
    // existing model now so it keeps the pose, path and held items.
    E.you().R.g.visible = me;
    up = me ? 0.2 : 0.02;
    level();
    back = -1;
    E.sound('tap');
    lens();
    paint();
  }
  function strike(k) {
    pose = k;
    if (company) company.called = true;
    const y = E.you();
    y.ry = yaw;
    Object.assign(y, k ? { act: k, actT: 0, actLen: 1e9 } : { act: null });
    // whoever is close by joins in
    if (k) for (const b of E.pals()) if (!b.mv && Math.hypot(b.x - y.x, b.z - y.z) < 4.5) (b.ry = Math.atan2(eye[0] - b.x, eye[2] - b.z)), E.gesture(b, k === 'look' ? 'wave' : k, 5);
    E.sound('tap');
    paint();
  }
  // one picture of the town, cut out, on white card with the date below
  function develop() {
    E.draw();
    const cv = World.R.domElement,
      q = cv.width / World.w,
      w = win[2] > win[3] ? 760 : 600,
      h = Math.round((w * win[3]) / win[2]),
      m = 26,
      c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = w + m * 2;
    c.height = h + m + 84;
    g.fillStyle = '#fffdf6';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(cv, win[0] * q, win[1] * q, win[2] * q, win[3] * q, m, m, w, h);
    g.fillStyle = '#1f4657';
    g.textBaseline = 'middle';
    g.font = `30px ${getComputedStyle(document.body).fontFamily}`;
    g.fillText(E.date(), m + 4, h + m + 44);
    g.textAlign = 'right';
    g.fillStyle = '#4d6b79';
    g.font = g.font.replace('30px', '24px');
    g.fillText(E.name(), c.width - m - 4, h + m + 45);
    return { i: c.toDataURL('image/jpeg', 0.8), t: E.date(), at: Date.now() };
  }
  function snap() {
    if (!$('.page').hidden) return;
    const v = what();
    fresh = develop();
    const L = [fresh, ...album()].slice(0, MOST),
      kept = keep(L);
    $('.flash').classList.remove('on');
    void $('.flash').offsetWidth;
    $('.flash').classList.add('on');
    E.sound('snap');
    const a = E.ask(),
      won = a && a.ok(v) ? E.paid(a) : 0;
    const reply = won ? `<div class="won"><i data-i="folk:iris:46"></i><span>Iris loves it!<small>New photo request tomorrow</small></span><b><i data-i="${won.pic}:30"></i>${won.what}</b></div>` : '';
    const full = kept ? '' : '<p class="noRoom">Album full. Save a copy to keep this photo.</p>';
    show(fresh, reply + full);
    open = null;
    paint();
    if (won) later(() => E.sound('star'), 250);
  }
  const later = (f, ms) => setTimeout(f, ms);
  function show(p, extra = '', bin = '') {
    const e = $('.page');
    e.hidden = false;
    e.className = 'page one';
    e.innerHTML = `<img alt="Your photo, ${p.t}" src="${p.i}">${extra}<div class="row">${bin}<button class="go" data-do="save">Save a copy</button><button class="go pale" data-do="back">Back</button></div>`;
    shot = p;
    E.icons(e);
  }
  const look = (p, i) => p && ((open = i), show(p, '', '<button class="go pale" data-do="bin">Throw away</button>'));
  function bin() {
    const L = album();
    L.splice(open, 1);
    keep(L);
    book();
    paint();
  }
  function book() {
    const e = $('.page'),
      L = album();
    open = null;
    e.hidden = false;
    e.className = 'page all';
    e.innerHTML = `<h2>Your album</h2><div class="grid">${L.map((p, i) => `<button data-photo="${i}" aria-label="Photo, ${p.t}" style="--r:${((i * 37) % 5) - 2}deg"><img alt="" src="${p.i}"></button>`).join('') || '<p>Your photos will be kept here.</p>'}</div>${L.length ? `<small>It holds your last ${MOST} photos, on this device.</small>` : ''}<div class="row"><button class="go pale" data-do="back">Back</button></div>`;
    e.querySelector('[data-do]').onclick = (v) => (v.stopPropagation(), shut());
    E.sound('open');
  }
  function shut() {
    $('.page').hidden = true;
    $('.page').innerHTML = '';
    open = null;
  }
  async function keepOut(btn) {
    const name = `kettle-cove-${shot.t.toLowerCase().replace(/\W+/g, '-')}.jpg`,
      data = Uint8Array.from(atob(shot.i.split(',')[1]), (c) => c.charCodeAt(0));
    let D = null;
    try {
      D = api.saver && (await api.saver);
      if (D) await D.save({ filename: name, data });
      else {
        const a = document.createElement('a');
        a.href = shot.i;
        a.download = name;
        a.click();
      }
      btn.textContent = 'Saved!';
    } catch (e) {
      if (e?.code === 'declined') return;
      btn.textContent = 'Hold the photo to save it'; // a long press on a picture works everywhere
    }
  }
  const api = {
    on: false,
    saver: null,
    get me() {
      return me;
    },
    get company() {
      if (!api.on || !me || !company) return null;
      company.yaw = yaw;
      return company;
    },
    get eye() {
      return eye;
    },
    get win() {
      return win;
    },
    album,
    what,
    drag,
    zoom,
    flip,
    strike,
    snap,
    open(env) {
      E = env;
      if (!box) make();
      const y = E.you();
      api.on = true;
      me = true;
      pose = '';
      fov = 50;
      const friends = E.inside() ? [] : Pets.all.filter(o => o.along && !(o.wait > 0) && !o.morningHome);
      friends.sort((a,b) => Number(b === Pets.mate) - Number(a === Pets.mate) || Math.hypot(a.x-y.x,a.z-y.z) - Math.hypot(b.x-y.x,b.z-y.z));
      company = friends.length ? { friends, yaw: 0, side: friends[0].x < y.x ? -1 : 1 } : null;
      d = E.inside() ? (World.w > World.h ? 5.4 : 5) : company ? 6.4 : 5.3;
      up = openingTilt(y);
      yaw = 0;
      back = -1;
      y.ry = 0;
      box.hidden = false;
      shut();
      document.body.classList.add('shoot');
      $('.tip').textContent = matchMedia('(pointer: fine)').matches ? 'Drag to turn. Scroll to zoom.' : 'Drag to turn. Pinch to zoom.';
      $('.tip').classList.toggle('gone', !E.first);
      $('.poses').scrollTop = $('.poses').scrollLeft = 0;
      fit();
      paint();
      api.saver ||= window.claude?.use?.('downloads').catch(() => null) || null;
    },
    close() {
      if (!api.on) return;
      api.on = false;
      company = null;
      box.hidden = true;
      shut();
      document.body.classList.remove('shoot');
      const y = E.you();
      y.act = null;
      y.R.g.visible = true;
      World.cam.fov = 50;
      World.cam.clearViewOffset();
      World.cam.updateProjectionMatrix();
      E.done();
    },
    key(k) {
      if (k === 'Escape') return void ($('.page').hidden ? api.close() : open === null ? shut() : book());
      if (!$('.page').hidden) return;
      const v = { ArrowLeft: [18, 0], ArrowRight: [-18, 0], ArrowUp: [0, 14], ArrowDown: [0, -14] }[k];
      if (v) return drag(...v);
      if (k === '+' || k === '=') zoom(0.88);
      if (k === '-') zoom(1.14);
      if (k === 'Enter' && document.activeElement?.tagName !== 'BUTTON') snap();
    },
    thin,
    size: () => api.on && fit(),
    // eye, what it looks at, and what the shadows gather round
    view() {
      const y = E.you(),
        s = Math.sin(yaw),
        c = Math.cos(yaw),
        n = Math.sin(up),
        m = Math.cos(up),
        R = E.room();
      if (!me) {
        const b = R ? step(R, y.x, y.z, s, c) : -0.2;
        back = !R || back < 0 ? b : back + (b - back) * 0.2;
        eye = [R ? side(R, y.x + s * back, y.z) : y.x + s * back, y.y + 1.45, y.z + c * back];
        return [eye, [eye[0] - s * m * 9, eye[1] - n * 9, eye[2] - c * m * 9], [y.x - s * 7, y.y, y.z - c * 7]];
      }
      // For one companion, frame the two of you. A close-up returns to your face.
      const shift = company?.friends.length === 1 ? (company.places?.[0]?.side || company.side) * .34 * clamp((d-3.4)/2.4,0,1) : 0;
      const o = [y.x + c*shift, y.y + 1.02 + Math.max(0, 3.4 - d) * 0.3, y.z - s*shift];
      let r = 1.4;
      while (r < d && (E.inside() || !solid(o[0] + s * m * (r + 0.4), o[1] + n * (r + 0.4), o[2] + c * m * (r + 0.4)))) r += 0.2;
      r = Math.min(d, r);
      if (R) {
        const free = wideOf(R, y.z) - Math.sign(s) * (y.x - R.OX);
        if (Math.abs(s * m) * r > free) r = Math.max(1.4, free / Math.abs(s * m));
        while (r > 2 && o[1] + n * r < 1.9 && full(R, o[0] + s * m * r, o[2] + c * m * r)) r -= 0.1;
      }
      // If the tree line pushes the camera in, keep the same portrait.
      // Use the requested distance so a deliberate pinch still zooms.
      const f = !R && r < d ? Math.min(94, Math.atan(Math.tan(portraitFov * Math.PI / 360) * d / r) * 360 / Math.PI) : portraitFov;
      if (Math.abs(World.cam.fov - f) > .01) {
        World.cam.fov = f;
        World.cam.updateProjectionMatrix();
      }
      eye = [o[0] + s * m * r, Math.max(o[1] + n * r, E.inside() ? 0.25 : World.y(o[0] + s * m * r, o[2] + c * m * r) + 0.3), o[2] + c * m * r];
      return [eye, o, [y.x, y.y, y.z]];
    },
  };
  return api;
})();
