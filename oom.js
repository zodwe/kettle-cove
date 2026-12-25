// Oom, the islet that turns out to be somebody. It wakes a little further each time the town has grown enough, and never before the festival that hints at it.
// WAKE: lv and seen (festivals so far) that a step needs, p how high it lies by day (sea.js draws it), eyes how far each is open, say what you read when it happens.
const Oom = (() => {
  const WAKE = [
      { lv: 4, seen: 0, p: 0, eyes: [0, 0], say: ['The bay is very still this morning.', 'Did that rock just blink?'] },
      { lv: 9, seen: 1, p: 0.3, eyes: [0, 0], say: ['The islet gives a long, slow yawn.', 'It sits a little higher now.'] },
      { lv: 13, seen: 2, p: 0.8, eyes: [0, 0], say: ['The whole islet rises up...', 'There’s a face! Fast asleep, and smiling.'] },
      { lv: 17, seen: 3, p: 0.8, eyes: [0.62, 0], say: ['One sleepy eye peeps at your cafe.', 'Bram lifts his cap. “Good morning, Oom.”'] },
      { lv: 22, seen: 3, p: 0.9, eyes: [1, 1], say: ['Both eyes open, as big as doors!', 'Oom looks at the whole town, and smiles.'] },
      { lv: 28, seen: 4, p: 1.05, eyes: [1, 1], wave: 1, say: ['A fin comes up out of the water.', 'Oom is waving at you!'] },
      { lv: 35, seen: 4, p: 1.25, eyes: [1, 1], wave: 1, say: ['Oom hums, and every window hums along.', 'You can feel it all the way up through your feet.'] },
    ],
    BEAT = 5.2,
    SHORE = [-6.2, -17.2], // where you stand to say hello
    HOLD = [-4.6, -14.8]; // and where you stand while it wakes
  let G = null,
    on = null,
    titled = false,
    long = false, // a memory of Gran's is on
    p = null, // how high it lies now; eases to where it should be
    eyes = [0, 0],
    fin = 0, // seconds of waving left
    met = 0, // it has seen you on the beach
    glad = 0, // seconds of happily closed eyes
    peek = 0, // seconds of one open eye among the stones
    gaze = 0, // where it looks, -1 left to 1 right
    sighed = false;
  // somebody to hang a feeling over
  const head = { x: -7, y: 1.4, z: -28.5, look: 'oom', R: { tall: 0 } };
  const el = () => document.getElementById('memory');
  // the step after n, when the town is ready for it
  const next = (n, lv, seen) => (WAKE[n] && lv >= WAKE[n].lv && seen >= WAKE[n].seen ? n : -1);
  function line() {
    const e = el(),
      L = on.say;
    e.querySelector('p').textContent = L[on.beat];
    e.querySelector('div').className = '';
    void e.offsetWidth;
    e.querySelector('div').className = 'in';
    e.querySelector('i').innerHTML = L.map((_, i) => `<b class="${i <= on.beat ? 'on' : ''}"></b>`).join('');
  }
  // step i of WAKE, seen from the beach; the way there (the curtain) is game.js's
  function start(i, then) {
    on = { i, t: 0, beat: 0, say: WAKE[i].say, then };
    const y = G.you(),
      e = el();
    [y.x, y.z] = HOLD;
    y.y = World.y(y.x, y.z);
    y.path = [];
    y.ry = y.R.g.rotation.y = Math.atan2(-7 - y.x, -28 - y.z);
    e.hidden = false;
    e.className = 'now';
    e.onclick = () => on && on.t > 0.5 && (on.t = Math.max(on.t, BEAT * (on.beat + 1)));
    document.getElementById('catch').hidden = true;
    line();
    Sound.play('bell');
  }
  function tick(dt) {
    on.t += dt;
    if (on.beat === 0 && on.t >= BEAT) {
      const y = G.you();
      on.beat = 1;
      line();
      Sound.play('oom');
      if (on.i === 0) peek = 2.6;
      if (WAKE[on.i].wave) fin = 4;
      gesture(y, ['gasp', 'gasp', 'gasp', 'wave', 'cheer', 'wave', 'cheer'][on.i], 2);
      splash(on.i ? 26 : 8);
    }
    if (on.t > BEAT * 2 + 1.2 && !on.over) {
      on.over = 1;
      const { then } = on;
      G.veil(() => {
        el().hidden = true;
        on = null;
        then();
      });
    }
  }
  function splash(n, up = 1) {
    if (!G.calm) for (let i = 0; i < n; i++) Life.puff('puff', -6.6 + Math.cos(i * 2.4) * 4.6, 0.3, -30 + Math.sin(i * 2.4) * 4, Math.cos(i * 2.4) * 0.8, (1.2 + (i % 4) * 0.4) * up, Math.sin(i * 2.4) * 0.8, 0.3, 1.3, i % 3 ? '#ffffff' : '#bfe9ee');
  }
  // you say hello from the beach. n: steps seen so far. How it answers grows with how awake it is
  function hello(n, night) {
    const y = G.you();
    gesture(y, 'wave', 1.6);
    Sound.play('oom');
    head.y = n > 2 ? p * 6.4 - 2.4 : 0.6 + (p || 0) * 6;
    if (n < 1) return emote(head, 'sleep', 2.4);
    if (n < 4 || night) {
      if (n < 3) peek = 2.2;
      else glad = -2.4; // one look, half asleep
      return void setTimeout(() => emote(head, n < 3 ? 'question' : 'sleep', 2.2), G.calm ? 0 : 500);
    }
    glad = 1.8;
    if (n > 5) fin = 3.4;
    setTimeout(() => emote(head, 'heart', 2.4), G.calm ? 0 : 400);
    splash(12, 1.4);
  }
  // a frame: n steps seen, night 0..1, o.still: long ago, when it slept like a stone; o.title: awake on the first page
  function pose(dt, n, o) {
    const w = WAKE[(on ? (on.beat ? on.i : on.i - 1) : n - 1)] || { p: 0, eyes: [0, 0] },
      y = G.you(),
      asleep = o.night > 0.6 && !on;
    let to = o.still ? 0 : o.title ? 0.98 : Math.max(w.p, o.floor || 0) - (asleep && w.p > 0.8 ? 0.14 : 0),
      e = o.still ? [0, 0] : o.title ? [1, 1] : asleep ? [0, 0] : w.eyes;
    if (glad > 0) e = [0, 0];
    if (glad < 0) e = [0.7, 0.35];
    glad = glad > 0 ? Math.max(0, glad - dt) : Math.min(0, glad + dt);
    peek = Math.max(0, peek - dt);
    fin = Math.max(0, fin - dt);
    if (p === null || (titled && !o.title) || long !== !!o.still) (p = to), (eyes[0] = e[0]), (eyes[1] = e[1]); // the camera cuts from the title to the town, and to long ago and back: no diving Oom in between
    titled = o.title;
    long = !!o.still;
    p += (to - p) * Math.min(1, dt * 0.9);
    const T = o.t;
    // blinks: a slow one, now and then a quick second one, and once in a while a wink with one eye
    const B = T % 7.6,
      shut = (B > 5 && B < 5.2) || (B > 5.45 && B < 5.55 && T % 22.8 < 7.6),
      wink = T % 53 > 40 && T % 53 < 40.7;
    for (const i of [0, 1]) eyes[i] += (e[i] * (shut || (wink && i) ? 0.05 : 1) - eyes[i]) * Math.min(1, dt * 14);
    // the first time you come down to the beach it lifts a fin
    const near = y && y.z < -12.5 && y.z > -30 && Math.abs(y.x + 6) < 12;
    if (near && !met && !on && !asleep && w.wave) fin = 3.6;
    met = near;
    if (o.title && Math.sin(T * 0.4) > 0.93) fin = Math.max(fin, 2.6);
    World.oom.p = p;
    World.oom.eyes = eyes;
    World.oom.wave = fin > 0 ? 1 : 0;
    World.oom.peek = peek > 0 ? 1 : 0;
    World.oom.often = n > 0; // now and then it looks for longer
    // it looks at you, but sometimes something out in the bay is more interesting: first left, then right
    const far = T % 31,
      to2 = y && !o.title ? (far > 24 && !on && fin <= 0 && !near ? (far < 27.5 ? -1.3 : 1.3) : Math.max(-1, Math.min(1, (y.x + 6) / 14))) : 0;
    gaze += (to2 - gaze) * Math.min(1, dt * 3);
    World.oom.look = gaze;
    // the end of a deep breath: two soft clouds out of the nostrils
    const out = Math.cos(T * 1.05) < 0 && (World.oom.sigh || 0) > 0.55 && p > 0.7 && y && Math.hypot(y.x + 6, y.z + 20) < 22;
    if (out && !sighed && !G.calm) {
      const q = Math.min(1, (p - 0.5) / 0.75),
        up = 0.05 + p * 6.4 - 4.2;
      // down and out to the sides, thin and a little blue: never two white spots over its eyes
      for (let i = 0; i < 4; i++) Life.puff('puff', -7 + q * 0.8 + (i % 2 ? 0.34 : -0.34), up - 0.15, -33 + q * 5 + 4.5, (i % 2 ? 0.75 : -0.75) * (1 + i * 0.2), -0.3 - i * 0.06, 0.6 + i * 0.1, 0.15 + i * 0.03, 1.5 + i * 0.12, '#a9d3d3', -0.05);
    }
    sighed = out;
    World.oom.asleep = asleep || (w.p > 0.7 && !w.eyes[0]);
    return p;
  }
  function view(a) {
    const u = G.calm ? 1 : Math.min(1, on.t / (BEAT * 2)),
      tall = WAKE[on.i].p;
    return [[-3.2 - u * 0.8, 4.2 + tall * 1.4, (a > 1 ? -8.4 : -5.2) - u * 1.2], [-6.2, 1.1 + tall * 2.2, -24], [-5, 0, -16]];
  }
  return { WAKE, SHORE, init: (g) => (G = g), next, start, tick, hello, pose, view, get on() { return on; } };
})();
