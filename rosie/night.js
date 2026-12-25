// Bedtime. You climb into bed (or nod off wherever you are and somebody carries you home), the day's takings hop into the jar
// into your purse, your friends are counted, and you wake up beside your bed.
// Night.start({ out, sum, dark, over }): game.js says how the day went (sum) and turns the calendar in between; Night.view() is the camera.
const Night = (() => {
  const $ = (id) => document.getElementById(id),
    FLAT = 1.42, // how flat you lie
    SEAT = 0.02, // where you sit in bed, along it
    // seconds
    HOP = 1.05, // yawn, the blanket is folded back, then up onto the bed
    BACK = 1.75, // sat for a moment, now lie down
    TUCK = 2.25, // pull it up
    PAY = 3.4,
    FALL = 2.1, // nodding off outside: sway, topple, snore, dark
    DARK = 4.3,
    HOME = 5.2,
    SIT = 0.9, // the morning: sit up, stretch, hop out
    DOWN = 3.3,
    MAKE = 3.9, // the blanket is put straight
    END = 4.7;
  let G = null, // what game.js lends
    on = null, // { mode: 'faint' | 'in' | 'pay' | 'up', t, ... }
    coins = []; // on their way: { e, t, x, y, x2, y2 }
  const jar =
    '<svg viewBox="0 0 96 110" aria-hidden="true"><defs><clipPath id="jarIn"><path d="M17 36q-5 5-5 13v44q0 11 11 11h50q11 0 11-11V49q0-8-5-13z"/></clipPath></defs><path d="M17 36q-5 5-5 13v44q0 11 11 11h50q11 0 11-11V49q0-8-5-13z" fill="#e4f4f3"/><g clip-path="url(#jarIn)"><g class="heap">' +
    Array.from({ length: 40 }, (_, i) => {
      const r = (i / 5) | 0;
      return `<ellipse cx="${20 + (i % 5) * 14 + (r % 2) * 5}" cy="${46 + r * 9}" rx="10" ry="6.500" fill="${i % 3 ? '#ffce54' : '#ffdd7c'}" stroke="#d9922e" stroke-width="2"/>`;
    }).join('') +
    '</g></g><path d="M17 36q-5 5-5 13v44q0 11 11 11h50q11 0 11-11V49q0-8-5-13z" fill="none" stroke="#1f4657" stroke-width="4"/><path d="M22 52v34" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><rect x="13" y="24" width="70" height="13" rx="5" fill="#e8856a" stroke="#1f4657" stroke-width="4"/></svg>';
  const purse =
    '<svg viewBox="0 0 110 100" aria-hidden="true"><path d="M27 38C8 52 4 72 12 84c7 11 79 11 86 0 8-12 4-32-15-46z" fill="#4aa3a8" stroke="#1f4657" stroke-width="4" stroke-linejoin="round"/><path d="M16 70q38 12 78 0" fill="none" stroke="#fff6dc" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" opacity=".75"/><path d="M24 40q31-15 62 0" fill="none" stroke="#1f4657" stroke-width="13" stroke-linecap="round"/><path d="M24 40q31-15 62 0" fill="none" stroke="#ffce54" stroke-width="7" stroke-linecap="round"/><circle cx="49" cy="27" r="6.500" fill="#ffce54" stroke="#1f4657" stroke-width="3.500"/><circle cx="62" cy="27" r="6.500" fill="#ffce54" stroke="#1f4657" stroke-width="3.500"/></svg>';

  /* ---------- the player, lying down ---------- */
  // k: 0 standing, 1 flat on the back; the feet stay at x, z; yaw: the way you face while you stand up
  function lay(x, z, y, k, yaw = 0, roll = 0) {
    const g = G.you().R.g;
    g.position.set(x, y + Math.sin(k * Math.PI * 0.5) * 0.3, z);
    g.rotation.order = 'YXZ';
    g.rotation.set(-k * FLAT, yaw, roll);
  }
  // in the bed's own space: u across, v along it (Homeware.FEET is where the feet lie)
  const inBed = (b, u, v) => [b.x + Math.cos(b.yaw) * u + Math.sin(b.yaw) * v, b.z - Math.sin(b.yaw) * u + Math.cos(b.yaw) * v];
  // under a blanket nobody is quite as round, and arms lie close
  function snug(k) {
    const { body, head, skirt } = G.you().R,
      flat = 1 - (skirt ? 0.42 : 0.26) * k; // a wide hem least of all
    body.scale.z = flat;
    head.scale.z = 1 / flat;
    for (const h of G.you().R.hands) h.parent.rotation.z *= 1 - 0.8 * k;
  }
  const arc = (a, b, u, h) => [lerp(a[0], b[0], u), Math.sin(u * Math.PI) * h, lerp(a[1], b[1], u)];
  // after every ordinary pose, because that one only knows how to stand
  function pose() {
    if (!on) return;
    const y = G.you(),
      { mode, t } = on;
    y.abed = false; // no shade on the floor from somebody under a blanket
    if (mode === 'wait') return void (y.R.g.rotation.x = 0); // the new season is on show
    if (mode === 'faint') {
      if (t > HOME) return;
      const sway = smooth(0.5, FALL - 0.3, t) * (1 - smooth(FALL - 0.2, FALL, t)),
        u = clamp((t - FALL) / 0.42, 0, 1),
        k = G.calm ? (t > FALL ? 1 : 0) : u * u + (t > FALL + 0.42 ? -Math.exp(-(t - FALL - 0.42) * 7) * Math.abs(Math.sin((t - FALL - 0.42) * 11)) * 0.12 : 0);
      return lay(y.x, y.z + k * 0.7, y.y, k, y.ry, G.calm ? 0 : Math.sin(t * 3.4) * 0.16 * sway);
    }
    const b = Nest.bed,
      { MADE, COVER, OPEN, FEET } = Homeware,
      q = on.all || 0,
      // from beside the bed to sitting in it, and back
      hop = (u) => {
        const [x, h, z] = arc(b.side, inBed(b, 0, SEAT), u, 0.6);
        return [x, h + 0.24 * smooth(0.2, 1, u), z];
      };
    if (mode === 'in' || mode === 'pay') {
      const T = mode === 'pay' || G.calm ? 9 : t,
        u = clamp((T - HOP) / 0.45, 0, 1),
        k = smooth(BACK, TUCK, T),
        c = smooth(TUCK - 0.05, TUCK + 0.6, T),
        [x, h, z] = hop(u),
        w = inBed(b, 0, lerp(SEAT, FEET, k)),
        wig = T < 9 ? Math.sin((T - TUCK - 0.5) * 16) * 0.05 * smooth(TUCK + 0.45, TUCK + 0.6, T) * (1 - smooth(TUCK + 0.9, TUCK + 1.1, T)) : 0; // getting comfortable
      y.sit = u > 0.6 && k < 0.3 ? 1 : 0;
      Nest.quilt({ fold: T < HOP + 0.4 ? lerp(MADE, OPEN, smooth(0.45, 0.95, T)) : lerp(OPEN, COVER, c), lie: smooth(BACK, TUCK, T), sit: smooth(0.7, 1, u) * (1 - k), air: Math.sin(smooth(0.45, 0.95, T) * Math.PI) * 0.6 + Math.sin(c * Math.PI) }, q);
      if (!u) return;
      y.abed = u > 0.5;
      const turn = lerp(near(y.R.g.rotation.y, b.yaw), b.yaw, smooth(0, 0.8, u));
      if (u < 1) lay(x, z, h, 0, turn);
      else lay(w[0], w[1], lerp(0.24, 0.38, k), k, b.yaw + wig, wig);
      return snug(k); // flat as soon as you lie, or a wide hem looks through the blanket that is on its way
    }
    // up again
    const up = smooth(SIT, SIT + 0.45, t),
      u = G.calm ? (t > DOWN ? 1 : 0) : clamp((t - DOWN) / 0.5, 0, 1),
      [x, h, z] = hop(1 - u),
      w = inBed(b, 0, lerp(FEET, SEAT, up));
    y.sit = up > 0.5 && u < 0.3 ? 1 : 0;
    y.abed = u < 0.5;
    Nest.quilt({ fold: t < DOWN ? lerp(COVER, OPEN, up) : lerp(OPEN, MADE, smooth(MAKE, MAKE + 0.55, t)), lie: 1 - up, sit: up * (1 - smooth(0, 0.3, u)), air: Math.sin(up * Math.PI) * 0.5 + Math.sin(smooth(MAKE, MAKE + 0.55, t) * Math.PI) }, q);
    if (u > 0) lay(x, z, h, 0, lerp(b.yaw, on.out ?? b.yaw, u));
    else lay(w[0], w[1], lerp(0.38, 0.24, up), 1 - up, b.yaw);
    snug(1 - up);
  }
  // the same direction, written so that turning from a to b takes the short way
  const near = (a, b) => a + Math.round((b - a) / TAU) * TAU;

  /* ---------- the sum of the day ---------- */
  const heart = (w) => `<span class="track"><u style="width:${w * 100}%"></u></span>`;
  function panel() {
    const { sum } = on,
      e = $('night');
    e.innerHTML = `<div class="pay"><h2>${G.esc(sum.title)}</h2>
      <div class="till"><div class="jar">${jar}<b>0</b><small>Earned today</small></div><div class="purse">${purse}<b>${G.num(sum.had)}</b><small>Your purse</small></div></div>
      ${sum.owe ? `<p class="owe">Tomorrow’s first ${G.num(sum.owe)} coins go to your helpers.</p>` : ''}<div class="line">${sum.served ? `<span><i data-i="icon:tray:28"></i>${sum.served} served</span>` : '<span><i data-i="icon:moon:28"></i>A quiet day</span>'}${sum.best ? '<span class="best"><i data-i="icon:star:28"></i>Best day yet!</span>' : ''}${sum.mess ? `<span><i data-i="icon:broom:28"></i>Mess cost you ${G.num(sum.mess)}</span>` : ''}${sum.tips ? `<span><i data-i="icon:heart:28"></i>Tips ${G.num(sum.tips.all)}${sum.tips.you < sum.tips.all ? `, yours ${G.num(sum.tips.you)}` : ''}</span>` : ''}${sum.crew.map((c) => `<span class="wage" data-n="${c.n}"><i data-i="staff:${c.id}:40"></i>${c.name ? c.name + ' ' : ''}−${G.num(c.n)}${c.tip ? `<small>+${G.num(c.tip)} tips</small>` : ''}</span>`).join('')}${sum.got.map(([pic, n]) => `<span><i data-i="${pic}:28"></i>+${n}</span>`).join('')}</div>
      ${sum.pals.length ? `<div class="pals">${sum.pals.map((p) => `<div class="${p.n < 0 ? 'sad' : ''}"><i data-i="folk:${p.id}:52"></i><b>${G.esc(p.name)}</b>${heart(p.from)}<em>${p.n > 0 ? '+' : '−'}${Math.abs(p.n)} ♥</em></div>`).join('')}${sum.more ? `<p>and ${sum.more} more</p>` : ''}</div>` : ''}
      ${sum.story ? '' : soon(sum.soon)}<button class="go">${sum.story ? 'A bedtime story' : 'Good morning'}</button>${G.code() ? '<button class="plain" data-code>Copy my save code</button>' : ''}</div>`;
    G.icons(e);
    e.className = 'in';
    e.hidden = false;
    e.onclick = (v) => {
      if (on?.mode !== 'pay' || on.t < 0.4) return;
      const k = v.target.closest('[data-code]');
      if (k) {
        const say = (w) => (k.textContent = w);
        try {
          navigator.clipboard.writeText(G.code()).then(() => say('Copied! Paste it in Notes.'), () => say('Your code is in Settings.'));
        } catch {
          say('Your code is in Settings.');
        }
        return;
      }
      if (on.tale) return void ((v.target.closest('.go') && (on.tale > 1 || G.calm || on.all > on.heard) ? rise() : e.classList.add('all')), (on.tale = 2));
      if (v.target.closest('.go') && on.paid) on.sum.story ? tale() : rise();
      else if (!on.paid) hurry();
    };
    on.jar = e.querySelector('.jar');
    on.purse = e.querySelector('.purse');
    on.heap = e.querySelector('.heap');
    on.rows = [...e.querySelectorAll('.pals > div')];
    on.chips = [...e.querySelectorAll('.line > span')];
    on.n = sum.till ? clamp(Math.round(5 + Math.log2(sum.till) * 1.8), 6, 26) : 0; // so many coins fly
    on.out = on.back = on.told = on.chip = on.wages = 0;
    on.go = 0.9;
    fill();
    if (G.calm) hurry();
  }
  // what waits for you on another real day
  const soon = (L) => (L?.length ? `<div class="soon"><b>Tomorrow, when you’re back:</b>${L.map((x) => `<i data-i="${x}:44"></i>`).join('')}</div>` : '');
  // somebody by your bed starts a story, and doesn't get to the end
  function tale() {
    const { story: s, soon: L } = on.sum,
      e = $('night');
    on.tale = 1;
    on.heard = on.all + 0.8 + (s.tell.length - 1) * 1.5; // all of it stands there by then (style.css)
    Sound.play('open');
    e.className = 'done tale';
    e.innerHTML = `<div class="pay"><i data-i="folk:${s.who}:110"></i><h2>${s.name}</h2>${s.tell.map((l, i) => `<p style="--i:${i}">${l}</p>`).join('')}<small>${s.by} will write you the end.</small>${soon(L)}<button class="go">Good night</button></div>`;
    G.icons(e);
  }
  function fill() {
    const { sum, n } = on,
      home = n ? on.back / n : 1;
    // the day once more: its coins rain into the jar. They were yours all along, so the purse only pays the wages
    on.heap.style.transform = `translateY(${(1 - (n ? home : 0) * clamp(0.3 + n / 30, 0, 1)) * 74}px)`;
    on.jar.querySelector('b').textContent = G.num(Math.round(sum.till * home));
    on.purse.querySelector('b').textContent = G.num(Math.max(0, sum.had - on.wages));
  }
  const mid = (e, up) => {
    const r = e.querySelector('svg').getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height * up];
  };
  function fly() {
    const [x2, y2] = mid(on.jar, 0.25),
      [x, y] = [x2 + (on.out % 2 ? -1 : 1) * (30 + Math.random() * 30), y2 - 60],
      e = document.createElement('i');
    e.className = 'coin';
    $('night').append(e);
    coins.push({ e, t: 0, x: x + (Math.random() - 0.5) * 22, y, x2: x2 + (Math.random() - 0.5) * 16, y2, h: 20 + Math.random() * 24, /* below the heading */ r: Math.random() * 6 });
    on.out++;
    fill();
  }
  function hurry() {
    // tapped: everything is where it belongs at once
    for (const c of coins) c.e.remove();
    coins = [];
    on.out = on.back = on.n;
    fill();
    while (on.chip < on.chips.length) chip();
    while (on.told < on.rows.length) friend();
    done();
  }
  // one more line of the day; wages leave the purse
  function chip() {
    const e = on.chips[on.chip++];
    e.classList.add('on');
    if (!e.dataset.n) return;
    on.wages += +e.dataset.n;
    fill();
  }
  function friend() {
    const p = on.sum.pals[on.told],
      e = on.rows[on.told++];
    e.classList.add('on');
    e.querySelector('u').style.width = p.to * 100 + '%';
    Sound.play(p.n > 0 ? 'heart' : 'no');
  }
  function done() {
    if (on.paid) return;
    on.paid = 1;
    $('night').classList.add('done');
    if (on.sum.till) G.buzz(20);
  }
  function count(dt) {
    const t = on.t;
    for (const c of coins) {
      c.t += dt / 0.62;
      const u = Math.min(1, c.t);
      c.e.style.transform = `translate(${lerp(c.x, c.x2, u)}px,${lerp(c.y, c.y2, u) - Math.sin(u * Math.PI) * c.h}px) scale(${1 - 0.25 * u}) scaleX(${Math.cos(c.r + u * 13).toFixed(2)})`;
      if (u < 1) continue;
      c.e.remove();
      on.back++;
      fill();
      Sound.play('tink', on.back);
      on.jar.classList.remove('hop');
      void on.jar.offsetWidth;
      on.jar.classList.add('hop');
    }
    coins = coins.filter((c) => c.t < 1);
    if (on.paid || t < on.go) return;
    if (on.out < on.n) return fly(), void (on.go = t + 0.09);
    if (coins.length) return;
    if (on.back && !on.rung) return (on.rung = 1), Sound.play('bell'), void (on.go = t + 0.45);
    if (on.chip < on.chips.length) return chip(), Sound.play('tap'), void (on.go = t + 0.25);
    if (on.told < on.rows.length) return friend(), void (on.go = t + 0.55);
    done();
  }

  /* ---------- one after another ---------- */
  // hat, bag and glasses come off for the night: on the way into bed, and on again on the way out
  let bare = false;
  function undress(v) {
    if (v === bare) return;
    bare = v;
    G.dress();
  }
  function start(o) {
    const y = G.you();
    on = { ...o, t: 0, all: 0, mode: o.out ? 'faint' : 'in' };
    y.path = [];
    y.ry = 0;
    if (o.out) return G.emote(y, 'sleep', 2.4);
    put();
  }
  // beside the bed, as if you had just walked up to it
  function put() {
    const y = G.you();
    [y.x, y.z] = Nest.bed.side;
    y.y = 0;
    y.vx = y.vz = 0;
    y.ry = y.R.g.rotation.y = 0;
    if (on.mode === 'in' && !G.calm) gesture(y, 'stretch', HOP + 0.2);
  }
  // the picture closes to a small round hole over your head, and opens again
  function iris(shut) {
    const e = $('iris'),
      y = G.you();
    if (shut) {
      const [x, q] = World.project(y.x, y.y + 0.5, y.z - 0.6);
      e.style.left = x + 'px';
      e.style.top = q + 'px';
      e.hidden = false;
      void e.offsetWidth;
      e.className = 'shut';
    } else {
      e.className = '';
      setTimeout(() => !e.className && (e.hidden = true), 700);
    }
  }
  function tick(dt) {
    if (!on || on.mode === 'wait') return;
    let y = G.you();
    const was = on.t,
      past = (s) => was < s && on.t >= s;
    on.t += dt;
    on.all += dt;
    if (on.mode === 'in' && past(HOP + 0.18)) undress(true), (y = G.you()); // a new doll
    if (on.mode === 'faint') {
      if (past(0.15) && !G.calm) gesture(y, 'stretch', 1.5);
      if (past(FALL + 0.4)) {
        Sound.play('thud');
        G.buzz(18);
        for (let i = 0; i < 10; i++) Life.puff('puff', y.x + Math.cos(i) * 0.5, y.y + 0.15, y.z - 0.4 + Math.sin(i) * 0.7, Math.cos(i) * 0.9, 0.5, Math.sin(i) * 0.9, 0.24, 0.8, '#efe2c8');
      }
      if (past(FALL + 0.1)) gesture(y, 'sleep', 9);
      if (on.t > FALL + 0.5) G.emote(y, 'sleep', 1);
      if (past(DARK)) iris(1);
      if (past(HOME)) {
        G.home();
        on.mode = 'pay';
        on.t = 0;
        undress(true);
        y = G.you();
        put();
        G.snap();
        iris();
        gesture(y, 'sleep', 1e9);
        begin();
      }
      return;
    }
    if (on.mode === 'in') {
      if (past(0.5)) Sound.play('cloth');
      if (past(HOP + 0.4)) Sound.play('thud');
      if (past(TUCK)) Sound.play('cloth');
      if (past(TUCK + 0.7)) gesture(y, 'sleep', 1e9);
      if (on.t > TUCK + 0.8) G.emote(y, 'sleep', 1);
      if (on.t > PAY) (on.mode = 'pay'), (on.t = 0), begin();
      return;
    }
    if (on.mode === 'pay') {
      G.emote(y, 'sleep', 1);
      return count(dt);
    }
    if (past(SIT)) gesture(y, G.calm ? 'stretch' : Homeways.wake(G.day()), DOWN - SIT), Sound.play('bird' + ((Math.random() * 4) | 0));
    if (past(DOWN)) (y.act = null), Sound.play('tap');
    if (past(DOWN + 0.2)) undress(false), (y = G.you());
    if (past(MAKE)) Sound.play('cloth');
    if (on.t > END) {
      const o = on;
      on = null;
      y.sit = 0;
      y.R.g.rotation.x = y.R.g.rotation.z = 0;
      snug(0);
      Nest.quilt({ fold: Homeware.MADE, lie: 0, sit: 0, air: 0 });
      put2(y);
      o.over(o);
    }
  }
  const put2 = (y) => ([y.x, y.z] = Nest.bed.side);
  function begin() {
    on.sum = on.dark(); // paid and saved now, whatever happens to the page while it is shown
    panel();
  }
  function rise() {
    const e = $('night');
    Sound.play('tap');
    e.classList.add('off');
    e.classList.remove('in');
    setTimeout(() => (e.hidden = true), 420);
    on.mode = 'wait';
    // a new season is shown first; game.js calls wake()
    on.next(wake);
  }
  function wake() {
    on.mode = 'up';
    on.t = 0;
    put2(G.you());
    G.you().ry = G.you().R.g.rotation.y = 0;
    gesture(G.you(), 'sleep', SIT);
    G.emote(G.you(), 'icon:w-sun', 1.6);
  }
  const quit = () => {
    undress(false);
    G.you().abed = false;
    // for a day that is over at once (tests)
    on = null;
    for (const c of coins) c.e.remove();
    coins = [];
    $('night').hidden = $('iris').hidden = true;
  };

  /* ---------- the camera ---------- */
  function view(a) {
    const y = G.you();
    if (on.mode === 'faint' && on.t <= HOME) {
      const k = G.calm ? 1 : smooth(0, 3, on.t),
        D = 8.4 - k * 1.8;
      return [[y.x + 0.6, y.y + 1 + D * 0.62, y.z + D * 0.8], [y.x, y.y + 0.7, y.z - 0.1], [y.x, y.y, y.z]];
    }
    // the bed: above the card on a phone, beside it in a wide window
    const pay = on.mode === 'pay',
      wide = a > 1,
      k = pay ? 1 : 0,
      d = (wide ? 6.4 : 8.2) + (pay && !wide ? 1.4 : pay ? 0 : -0.8),
      b = Nest.bed,
      tx = clamp(b.x, Nest.OX - Nest.W / 2 + 2, Nest.OX + Nest.W / 2 - 1.55) + (wide ? k * a * 0.14 * d : 0),
      ty = 0.75 - (wide ? 0 : k * d * (0.015 + 155 / World.h)), // the taller the screen, the more room above the card
      z = Math.max(1.2, b.z);
    return [[tx - (wide ? 1.1 : 0.5), ty + d * 0.62, z + d * 0.78], [tx, ty, z], [Nest.OX, 0, 3]];
  }
  return { init: (g) => (G = g), start, tick, pose, view, quit, get bare() { return bare; }, get on() { return on; } };
})();
