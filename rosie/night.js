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
    PAY = 3.9,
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
    '</g></g><path d="M17 36q-5 5-5 13v44q0 11 11 11h50q11 0 11-11V49q0-8-5-13z" fill="none" stroke="#1f4657" stroke-width="4"/><path d="M22 52v34" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><rect class="lid" x="13" y="24" width="70" height="13" rx="5" fill="#e8856a" stroke="#1f4657" stroke-width="4"/></svg>';
  const purse =
    '<svg viewBox="0 0 110 100" aria-hidden="true"><path d="M27 38C8 52 4 72 12 84c7 11 79 11 86 0 8-12 4-32-15-46z" fill="#4aa3a8" stroke="#1f4657" stroke-width="4" stroke-linejoin="round"/><path d="M16 70q38 12 78 0" fill="none" stroke="#fff6dc" stroke-width="4" stroke-dasharray="7 7" stroke-linecap="round" opacity=".75"/><path d="M24 40q31-15 62 0" fill="none" stroke="#1f4657" stroke-width="13" stroke-linecap="round"/><path d="M24 40q31-15 62 0" fill="none" stroke="#ffce54" stroke-width="7" stroke-linecap="round"/><ellipse class="opening" cx="55" cy="32" rx="29" ry="10" fill="#253d48" stroke="#ffcf63" stroke-width="4"/><circle cx="49" cy="27" r="6.500" fill="#ffce54" stroke="#1f4657" stroke-width="3.500"/><circle cx="62" cy="27" r="6.500" fill="#ffce54" stroke="#1f4657" stroke-width="3.500"/></svg>';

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
    // A hand follows the jaw or the edge of the quilt. The shoulders come forward
    // so the short arms can reach past a round cheek without hiding inside it.
    for (const [i, h] of y.R.hands.entries()) {
      const arm = h.parent, u = y.actT;
      const reach = y.act === 'last-yawn' && y.R.sleepSide === i + 1
        ? 0.165 * smooth(0, 0.34, u) * (1 - smooth(0.7, 1.07, u))
        : y.act === 'snuggle' ? (0.14 + (y.R.sleepSide === i + 1 ? 0.06 : 0)) * smooth(0.38, 0.89, u) : 0;
      arm.position.z = arm.rest[2] + reach;
    }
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

  // A spot at the pillow end first, then along the bed and around its foot.
  // Search in the furnished house, including beds the player has moved or turned.
  function gather() {
    const b = Nest.bed, beds = on.beds = [], all = Pets.all.slice().sort((a, b) => (b === Pets.mate) - (a === Pets.mate));
    if (!all.length) return;
    const spots = [], own = Nest.bunks || (G.petBed() ? [[...Nest.PET, 0.22]] : []);
    for (let z = 0.94; z < Nest.D - 0.46; z += 0.33) for (let u = -Nest.W / 2 + 0.53; u < Nest.W / 2 - 0.4; u += 0.33) {
      const x = Nest.OX + u;
      if (Nest.shut(x, z, 0.41) || Math.hypot(x - b.side[0], z - b.side[1]) < 0.78) continue;
      // Prefer the clear side in view to a spot just behind, say, the wardrobe.
      const cost = Math.hypot(x - b.x, z - b.z) + 0.1 * Math.abs(x - b.x) + 0.23 * Math.abs(z - b.z)
        + (Nest.shut(x, z + 0.68, 0.46) ? 1.7 : 0) + (Nest.shut(x, z, 0.46) ? 0.5 : 0);
      spots.push({ x, z, cost });
    }
    spots.sort((a, b) => a.cost - b.cost);
    // Keep a spot reachable. A path to a blocked-off nook ends at the last reachable cell.
    const floor = () => {
      for (const gap of [0.94, 0.78, 0.56]) for (const p of spots) {
        if (beds.some((a) => Math.hypot(a.x - p.x, a.z - p.z) < gap)) continue;
        if (p.ok === undefined) {
          const [x, z] = Nest.path(...b.side, p.x, p.z).at(-1) || b.side;
          p.ok = Math.hypot(x - p.x, z - p.z) < 0.25;
        }
        if (p.ok) return [p.x, p.z];
      }
      return Nest.collide(b.side[0] - 0.22 * beds.length, b.side[1] + 0.47);
    };
    let left = b.x - 0.88, right = b.x + 0.88, back = b.z - 1.1, front = b.z + 1.17;
    for (const [i, o] of all.entries()) {
      const [x, z, high = 0, way] = own[i] || floor(),
        nest = way != null, jump = nest ? Evenings.BUNK.from : 0,
        [ax, az] = Nest.collide(x + (nest ? Math.sin(way) * jump : 0), z + (nest ? Math.cos(way) * jump : 0)),
        home = Nest.here(o.x), initial = home ? [o.x, o.z] : Nest.collide(Nest.OX + ((i % 3) - 1) * 0.65, Nest.D - 0.46 - 0.47 * Math.floor(i / 3)),
        there = home && Math.hypot(o.x - x, o.z - z) < 0.21 && Math.abs(o.y - high) < 0.19,
        path = [initial, ...(there ? [] : Nest.path(...initial, ax, az))],
        end = path.at(-1);
      if (Math.hypot(x - end[0], z - end[1]) > 0.01) path.push([x, z]);
      const lengths = [0];
      for (let j = 1; j < path.length; j++) lengths.push(lengths[j - 1] + Math.hypot(path[j][0] - path[j - 1][0], path[j][1] - path[j - 1][1]));
      const dist = lengths.at(-1), n = (on.night + i * 5) % 6, side = n % 2 ? -1 : 1;
      if (!o.along && !o.morningHome) o.morningHome = [o.x, o.y, o.z, o.ry];
      Pets.ready(o);
      const spot = { o, x, z, high, path, lengths, dist, n, side, start: o.ry, y: home ? o.y : 0,
        face: nest ? way + side * 1.1 : 0.25 * Math.sign(b.x - x) + side * (0.4 + 0.12 * (n % 3)),
        when: there ? 0 : 0.06 * (i % 4), arrive: there ? 0 : clamp(dist / 3.6 + 0.13 * (i % 3), 0.82, 2.1),
        ready: there && o.nap > 0.6, wake: 0.35 + 0.21 * ((i + on.night) % all.length) };
      beds.push(spot);
      o.doze = spot;
      left = Math.min(left, x - 0.54);
      right = Math.max(right, x + 0.54);
      front = Math.max(front, z + 0.54);
      back = Math.min(back, z - 0.54);
    }
    on.frame = { x: (left + right) / 2, z: (front + back) / 2, w: right - left, h: front - back };
  }
  function release() {
    for (const { o } of on?.beds || []) {
      o.doze = null;
      o.nap = o.rest = o.lift = o.hop = o.sit = o.mv = 0;
      o.awake = 6;
    }
  }
  function pets(t, dt) {
    if (!on?.beds?.length || on.mode === 'wait') return false;
    const up = on.mode === 'up', v = on.t;
    for (const a of on.beds) {
      const { o, path, lengths, dist, when, arrive, side, high } = a,
        time = on.mode === 'in' && !G.calm ? v : PAY + (up ? 0 : v),
        u = arrive ? clamp((time - when) / (arrive - when), 0, 1) : 1,
        end = smooth(0.75, 1, u),
        along = u * (1 + 0.45 * (1 - u)) * dist;
      let j = 1;
      while (j < path.length - 1 && lengths[j] < along) j++;
      const l = path[j - 1], r = path[j] || l, k = clamp((along - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1), 0, 1),
        moving = u > 0 && u < 1 && dist > 0.05,
        climb = high && arrive ? smooth(0.6, 1, u) : 1,
        rest = time - arrive,
        wake = up ? (G.calm ? 9 : v - a.wake) : -9,
        turn = smooth(-0.18, 0.38, rest);
      o.x = u === 1 ? a.x : lerp(l[0], r[0], k);
      o.z = u === 1 ? a.z : lerp(l[1], r[1], k);
      o.y = a.y * (1 - smooth(0, 0.3, u)) + climb * high + (1 - climb) * climb * 1.1;
      o.mv = moving ? Math.min(4.6, dist / (arrive - when)) * (1 - end) : 0;
      o.ph += dt * 7.4 * Math.sqrt(o.mv);
      const face = u > 0 && dist > 0.05 ? Math.atan2(r[0] - l[0], r[1] - l[1]) : a.start,
        look = a.face + side * 0.22 * Math.sin(turn * Math.PI),
        toward = Math.atan2(G.you().x - o.x, G.you().z - o.z),
        yaw = lerp(near(face, look), look, turn),
        want = lerp(near(yaw, toward), toward, smooth(0.72, 1.62, wake));
      o.ry = G.calm || (up && v > 3.7) ? want : lerp(near(o.ry, want), want, 1 - Math.exp(-dt * 13));
      o.nap = (a.ready ? 1 : smooth(0.34, 1.19, rest)) * (1 - smooth(0, 0.81, wake));
      a.yawn = a.ready || G.calm ? 0 : smooth(0, 0.22, rest) * (1 - smooth(0.25, 0.68, rest));
      a.stretch = !G.calm && up ? smooth(0.42, 0.93, wake) * (1 - smooth(1.03, 1.47, wake)) : 0;
      a.beat = up ? wake : rest;
      a.phase = G.calm ? 0.6 : on.all;
      o.curl = side;
      o.g.visible = true;
      Pets.pose(o, G.calm ? 0.6 : t);
    }
    return true;
  }

  /* ---------- the sum of the day ---------- */
  const heart = (w) => `<span class="track"><u style="width:${w * 100}%"></u></span>`;
  function account(sum) {
    const n = x => Math.round(x).toLocaleString('en');
    const outside = sum.outside ? '<small>Other purse changes '+(sum.outside>0?'+':'')+n(sum.outside)+'</small>' : '';
    const till = sum.wages || sum.credited
      ? `<small>Till ${n(sum.till)}${sum.wages ? ` · Wages ${n(sum.wages)}` : ''}</small>` : '';
    const protection = sum.covered ? `<small>The cove covered ${n(sum.covered)} in wages. Nothing owed.</small>` : '';
    const paid = sum.credited ? `<small>${n(sum.credited)} already credited today.</small>` : '';
    const deposit = sum.net ? `<b>+${n(sum.net)} Cove Coin${sum.net === 1 ? '' : 's'}</b>` : '';
    return till || deposit || outside ? `<p class="settled">${deposit}${till}${paid}${protection}${outside}</p>` : '';
  }
  function highlights(sum) {
    const n = G.num;
    const served = sum.served ? `<span><i data-i="icon:tray:26"></i>${sum.served} served</span>` : '';
    const event = sum.eclipse ? '<span><i data-i="icon:eclipse:26"></i>Eclipse at noon</span>' :
      served ? '' : '<span><i data-i="icon:moon:26"></i>A quiet day</span>';
    const best = sum.best ? `<span class="best"><i data-i="icon:star:26"></i><b>Best day yet!<small>Previous best ${n(sum.previous)}</small></b></span>` : '';
    const tips = sum.tips ? `<span><i data-i="icon:coin:23"></i>Tips ${n(sum.tips.all)}${sum.tips.you < sum.tips.all ? `, yours ${n(sum.tips.you)}` : ''}</span>` : '';
    const staff = sum.crew.map(c => `<span class="wage" data-n="${c.n}"><i data-i="staff:${c.id}:36"></i>${G.esc(c.name)} −${n(c.n)}${c.tip ? `<small>+${n(c.tip)} tips</small>` : ''}</span>`).join('');
    const finds = sum.got.map(([pic, count]) => `<span><i data-i="${pic}:25"></i>+${n(count)}</span>`).join('');
    // A busy day can have more than a dozen separate entries.
    const compact = sum.crew.length > 1 || sum.got.length > 2 || (sum.crew.length && sum.got.length);
    const title = [sum.crew.length && 'Wages', sum.tips && 'tips', finds && 'finds'].filter(Boolean).join(' · ');
    const extra = compact ? `<details class="nightMore"><summary>${title[0].toUpperCase()+title.slice(1)}</summary><div>${tips}${staff}${finds}</div></details>` : tips+staff+finds;
    return `<div class="line">${served}${event}${best}${extra}</div>`;
  }
  function friends(sum) {
    if (!sum.pals.length) return '';
    const rows = sum.pals.map((p, i) => {
      const loss = p.n < 0;
      const note = loss ? 'Long wait' : p.ready ? 'Say hi!' : '';
      return `<div class="${loss ? 'sad' : ''}"><i data-i="folk:${p.id}:44"></i><b>${G.esc(p.name)}${note ? `<small>${note}</small>` : ''}</b>${heart(i < 3 ? p.from : p.to)}<em>${loss ? '−' : '+'}${Math.abs(p.n)} ♥</em></div>`;
    }).join('');
    return `<div class="pals">${rows}</div>`;
  }
  function panel() {
    const { sum } = on,
      e = $('night');
    e.innerHTML = `<div class="pay receipt"><div class="report"><h2>${G.esc(sum.title)}</h2>
      <div class="till"><div class="jar">${jar}<b>0</b><small>${sum.net ? 'To deposit' : 'Till'}</small></div><div class="purse">${purse}<b>${G.num(sum.had)}</b><small>Your purse</small></div></div>
      ${account(sum)}${sum.story ? '' : soon(sum.soon)}
      ${highlights(sum)}${friends(sum)}</div><button class="go">Skip counting</button>${G.code() ? '<button class="plain" data-code>Copy my save code</button>' : ''}</div>`;
    G.icons(e);
    e.className = 'in';
    e.hidden = false;
    e.onclick = (v) => {
      if (on?.mode !== 'pay' || on.t < 0.4) return;
      if (v.target.closest('details')) return;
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
    const receipt = e.querySelector('.receipt');
    receipt.classList.toggle('company', !!on.frame);
    const report = receipt.querySelector('.report');
    const more = () => report.classList.toggle('moreBelow', report.scrollHeight - report.scrollTop - report.clientHeight > 4);
    report.addEventListener('scroll', more, { passive: true });
    receipt.querySelector('details')?.addEventListener('toggle', ev => {
      if (!on || !receipt.isConnected) return;
      on.space = null;
      if (ev.target.open) ev.target.scrollIntoView({block: 'nearest', behavior: 'instant'});
      more();
    });
    on.more = more;
    on.receipt = receipt;
    on.jar = e.querySelector('.jar');
    on.purse = e.querySelector('.purse');
    on.heap = e.querySelector('.heap');
    // A long day still takes at most three friendship beats. Show the rest together.
    on.rows = [...e.querySelectorAll('.pals > div')].slice(0, 3);
    on.chips = [...e.querySelectorAll('.line > span')];
    on.n = sum.net ? Math.min(sum.net, clamp(Math.round(5 + Math.log2(sum.net) * 1.8), 6, 26)) : 0; // so many coins fly
    on.out = on.back = on.told = on.chip = 0;
    on.go = 0.9;
    fill();
    if (G.calm) hurry();
  }
  // what waits for you on another real day
  const soon = (L) => (L?.length ? `<div class="soon"><b>Next real day:</b>${L.map((x) => `<i data-i="${x}:44"></i>`).join('')}</div>` : '');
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
    // Count only the net deposit into the purse.
    const sent = n ? on.out / n : 1;
    on.heap.setAttribute('transform', `translate(0 ${74 * sent})`);
    on.jar.querySelector('b').textContent = G.num(sum.net - Math.round(sum.net * sent));
    on.jar.classList.toggle('pour', !!n && on.back < n);
    on.purse.classList.toggle('receive', !!n && on.back < n);
    on.purse.querySelector('b').textContent = G.num(sum.had + Math.round(sum.net * home));
  }
  const mid = (e, up) => {
    const r = e.querySelector('svg').getBoundingClientRect();
    return [r.x + r.width / 2, r.y + r.height * up];
  };
  function fly() {
    const [a, y] = mid(on.jar, 0.34),
      [x2, y2] = mid(on.purse, 0.33),
      x = a + 14 + Math.random() * 9,
      e = document.createElement('i');
    e.className = 'coin';
    e.style.transform = `translate(${x}px,${y}px)`;
    $('night').append(e);
    coins.push({ e, t: 0, x, y, x2: x2 + (Math.random() - 0.5) * 12, y2, h: Math.min(34, (x2 - x) * .22, Math.max(8, Math.min(y, y2) - on.jar.closest('.pay').querySelector('h2').getBoundingClientRect().bottom - 21)) + Math.random() * 4, r: Math.random() * 6 });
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
  // Reveal one item in the daily summary.
  function chip() {
    const e = on.chips[on.chip++];
    e.classList.add('on');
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
    on.jar.querySelector('small').textContent = on.sum.net ? 'Paid in' : 'Till';
    on.jar.querySelector('b').textContent = G.num(on.sum.net);
    on.receipt.querySelector('.go').textContent = on.sum.story ? 'A bedtime story' : 'Good morning';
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
      if (on.back % 3 === 1 || on.back === on.n) {
        on.purse.classList.remove('hop');
        void on.purse.offsetWidth;
        on.purse.classList.add('hop');
      }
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
    on = { ...o, t: 0, all: 0, night: G.day().n, mode: o.out ? 'faint' : 'in' };
    $('nightSkip').hidden = !!o.out;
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
    y.R.sleepSide = on.night % 3;
    if (on.mode === 'in' && !G.calm) gesture(y, 'last-yawn', HOP + 0.2);
    gather();
  }
  function snuggle(y, elapsed = 0) {
    y.R.sleepSide = on.night % 3;
    gesture(y, 'snuggle', 1e9);
    y.actT = G.calm ? 1.9 : elapsed;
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
  // Cross the normal time markers exactly once, including the change of clothes
  // and the single payment/save. Never skip the results, a letter or a season.
  function skip() {
    if (on?.mode !== 'in' && on?.mode !== 'up') return;
    on.quick = true;
    tick((on.mode === 'in' ? PAY : END) - on.t + 0.01);
    if (on) on.quick = false;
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
        snuggle(y, 2);
        begin();
      }
      return;
    }
    if (on.mode === 'in') {
      if (!on.quick && (past(0.5) || past(TUCK))) Sound.play('cloth');
      if (!on.quick && past(HOP + 0.4)) Sound.play('thud');
      if (past(BACK - 0.12)) snuggle(y, on.t - BACK + 0.12);
      if (on.t > TUCK + 0.8) G.emote(y, 'sleep', 1);
      if (on.t > PAY) (on.mode = 'pay'), (on.t = 0), begin();
      return;
    }
    if (on.mode === 'pay') {
      G.emote(y, 'sleep', 1);
      return count(dt);
    }
    if (!on.quick && past(SIT)) gesture(y, G.calm ? 'stretch' : Homeways.wake(G.day()), DOWN - SIT), Sound.play('bird' + ((Math.random() * 4) | 0));
    if (past(DOWN)) (y.act = null), !on.quick && Sound.play('tap');
    if (past(DOWN + 0.2)) undress(false), (y = G.you());
    if (!on.quick && past(MAKE)) Sound.play('cloth');
    if (on.t > END) {
      const o = on;
      release();
      on = null;
      $('nightSkip').hidden = true;
      y.act = null;
      for (const h of y.R.hands) h.parent.position.z = h.parent.rest[2];
      y.abed = false;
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
    $('nightSkip').hidden = true;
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
    $('nightSkip').hidden = false;
    snuggle(G.you(), 3.2);
    G.emote(G.you(), 'icon:w-sun', 1.6);
  }
  const quit = () => {
    release();
    $('nightSkip').hidden = true;
    undress(false);
    G.you().abed = false;
    // for a day that is over at once (tests)
    on = null;
    for (const c of coins) c.e.remove();
    coins = [];
    $('night').hidden = $('iris').hidden = true;
  };

  /* ---------- the camera ---------- */
  // Keep the pillow and sleeping pets in the part of the screen left by the receipt.
  // Measure only on opening, turning the phone or changing the breakdown.
  function besideReceipt(a, b, wide) {
    const w = World.w, h = World.h;
    if (!on.space || on.space.w !== w || on.space.h !== h) {
      on.more();
      const e = on.receipt, r = e.getBoundingClientRect(), style = getComputedStyle(e);
      const bottom = (parseFloat(style.bottom) || 0) * (parseFloat(style.zoom) || 1);
      on.space = { w, h, across: clamp(r.left / w, .3, 1), above: clamp(1 - (r.height + bottom) / h, .16, 1) };
    }
    const free = wide ? on.space.across : on.space.above;
    const f = on.frame || { x: b.x, z: b.z, w: 2.3, h: 2.5 };
    const lens = 2 * Math.tan(World.cam.fov * Math.PI / 360);
    const dist = Math.max(wide ? 5.15 : 6.25, (f.w + .34) / (lens * a * (wide ? free : 1)),
      (.72 * f.h + .65) / (lens * (wide ? 1 : free)));
    const shift = dist * lens * (1 - free) / 2;
    const X = f.x + (wide ? shift * a : 0), Y = .61 - (wide ? 0 : .70 * shift),
      Z = Math.max(1.31, f.z) + (wide ? 0 : .72 * shift);
    return [[X - .24, Y + dist * .72, Z + dist * .7], [X, Y, Z], [Nest.OX, 0, 3]];
  }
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
    if (pay && !on.tale && on.receipt?.isConnected) return besideReceipt(a, b, wide);
    if (on.frame) {
      const f = on.frame, card = pay && wide ? Math.min(0.45, 450 / World.w) : 0,
        dist = Math.max(wide ? 5.1 : 6.3, f.h * 1.04 + 1.72, f.w * 1.19 / (a * (1 - card)) + 0.52),
        X = f.x + dist * card * a * 0.45, Z = Math.max(1.31, f.z) + (pay && !wide ? 0.38 : 0),
        Y = 0.61 - (!wide && pay ? dist * Math.min(0.245, 162 / World.h) : 0);
      return [[X - 0.4, Y + dist * 0.72, Z + dist * 0.7], [X, Y, Z], [Nest.OX, 0, 3]];
    }
    return [[tx - (wide ? 1.1 : 0.5), ty + d * 0.62, z + d * 0.78], [tx, ty, z], [Nest.OX, 0, 3]];
  }
  return { init(g) { G = g; $('nightSkip').onclick = skip; }, start, tick, pose, pets, view, quit, get bare() { return bare; }, get on() { return on; } };
})();
