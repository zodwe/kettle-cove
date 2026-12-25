// Music with people in it: the songs Rory sings on the garden stage, and the guests who cannot walk past a piano.
// A tune is one token a beat: a step of the scale (, an octave down, ' one up), - holds it, . is silence. Audio.js plays the notes.
const Music = (() => {
  // how well everybody plays: 0 hopeless, 1 brave, 2 lovely, 3 a wonder; and what they say when they get up
  const PLAYS = {
    pell: [1, 'I only know the first half. It’s a good half!'],
    bram: [2, 'An old sailor’s tune. My hands still remember it.'],
    finlo: [0, 'Did you like it? I made it up just now!'],
    thimble: [2, 'Small notes and small feet. That one’s a lullaby.'],
    nim: [0, 'I pressed them all! Which one did you like best?'],
    juniper: [1, 'Nobody’s ever played it that fast before!'],
    marlo: [3, 'Thank you, thank you! No flowers, please. Cake is fine.'],
    quill: [3, '...I play when it’s foggy. I didn’t think you’d hear.'],
    hush: [2, 'i played it softly. did it reach your table?'],
    poppy: [1, 'It’s meant to sound like rain on a tulip.'],
    tumble: [0, 'Sorry. Big paws. That was four keys at once.'],
    basil: [2, 'I was painting with sound. It came out mostly blue.'],
    olive: [3, 'Every note’s a star. You just have to join them up.'],
    rusty: [0, 'That key went clonk! There’s treasure in there!'],
    iris: [1, 'I matched the piano. Did you see who was playing?'],
    burl: [1, 'I tightened a screw while I was in there. Better?'],
    mabel: [2, 'Neat little stitches, all in a row. That’s all it is.'],
    nutmeg: [0, 'I ran all the way up and all the way down!'],
    swatch: [2, 'It’s a long way down to those low notes.'],
    curtis: [3, 'It’s all in the wrists. Same as a good blow-dry.'],
    truffle: [0, 'I’d like to wrap that song and keep it!'],
    penny: [1, 'I counted every note. We’re one short.'],
    rory: [3, 'I pretended it was a very, very wide guitar.'],
  };
  const SONGS = [
    {
      name: 'Your Name in My Song',
      beat: 0.4,
      up: '5, 5,',
      L: [
        ['There’s a pot on the stove and a boat in the bay,', '3 3 4 5 3 1 6 6 5 5 . 3', 'C C F C'],
        ['and the kettle is humming along.', '2 2 3 4 2 7, 1 - - . 5, 5,', 'G G C C'],
        ['Pull a chair to the fire, there’s no hurry today,', "3 3 4 5 3 1 6 1' 6 5 . 5", 'C C F C'],
        ['and I’ll put your name in my song.', '6 - 4 3 2 7, 1 - - - - .', 'F G C C'],
      ],
    },
    {
      name: 'Low Tide',
      beat: 0.46,
      up: '. 3',
      L: [
        ['The tide has gone looking for somebody’s moon,', '6, - 1 3 - 2 1 - 5, 2 - 3', 'a F C G'],
        ['and it left all its shells by my door.', '4 - 3 2 - 1 2 - - . . 3', 'F d G G'],
        ['I’ll keep them all safe, for it’s coming back soon,', '6, - 1 3 - 5 6 - 5 3 - 3', 'a C F C'],
        ['with a story from some other shore.', '4 - 3 2 - 7, 1 - - - - .', 'F G C C'],
      ],
    },
    {
      name: 'Under My Fringe',
      beat: 0.36,
      up: '5, 5,',
      L: [
        ['Oh, I can’t see the cake, but I know it is there,', '1 1 1 3 2 1 4 4 3 2 . 5,', 'C C F G'],
        ['and I can’t see the sea, but it’s blue.', '2 2 2 4 3 2 3 - - . 5, 5,', 'G G C C'],
        ['I said sorry last night to a very nice chair,', '1 1 1 3 2 1 6 5 4 5 . 5', 'C C F C'],
        ['because I had thought it was you!', '6 5 4 3 4 2 1 - - - - .', 'F G C C'],
      ],
    },
  ];
  const STEP = [0, 2, 4, 5, 7, 9, 11],
    CHORD = { C: [48, 0, 4, 7], F: [53, 5, 9, 12], G: [43, 7, 11, 14], a: [45, 9, 12, 16], d: [50, 2, 5, 9] };
  // "3 - 5," to [[beat, pitch, beats long]], from C
  function read(s, from = 0) {
    const out = [];
    s.split(' ').forEach((t, i) => {
      if (t === '-') out.length && out[out.length - 1][2]++;
      else if (t !== '.') out.push([from + i, 60 + STEP[t[0] - 1] + (t[1] === ',' ? -12 : t[1] === "'" ? 12 : 0), 1]);
    });
    return out;
  }
  const tune = (s) => [...read(s.up, -2), ...s.L.flatMap((l, i) => read(l[1], i * 12))],
    chords = (s) => s.L.flatMap((l) => l[2].split(' '));

  /* ---------- a song from the stage: guitar and voice, and more of a band the grander the stage ---------- */
  const INTRO = 6; // beats before he sings
  function arrange(s, n) {
    const B = s.beat,
      out = [],
      add = (who, m, b, len, vol) => out.push({ who, m, at: (b + INTRO) * B, len: len * B, vol });
    for (const [b, m, len] of tune(s)) add('hum', m, b, len * 0.96, 0.2);
    for (const [i, c] of [...['C', 'G'], ...chords(s)].entries()) {
      const [low, ...T] = CHORD[c],
        b = (i - 2) * 3;
      add('uke', low + 12, b, 2.6, 0.19);
      for (const q of [1, 2]) T.forEach((m, j) => add('uke', 55 + ((m + 60 - 55) % 12), b + q + j * 0.045, 0.9, 0.1 - q * 0.012));
      add('uke', 60 + (T[1] % 12), b + 1.5, 0.8, 0.07);
      if (n > 1) add('bass', low, b, 2.4, 0.2);
      if (n > 2 && i > 7) T.forEach((m) => add('pad', 48 + m, b, 2.9, 0.045));
      if (n > 2 && i > 9) add('box', 84 + (T[2] % 12), b + 2, 1.4, 0.05);
    }
    // the last chord is let ring
    const end = s.L.length * 12;
    [48, 55, 60, 64, 67, 72].forEach((m, j) => add('uke', Math.max(55, m), end - 0.2 + j * 0.09, 4, 0.13));
    return { notes: out.sort((a, b) => a.at - b.at), secs: (end + INTRO + 3) * B };
  }

  /* ---------- somebody sits down at the piano ---------- */
  // skill 0..3; r: a source of chance. The same few bars every time, more or less
  function recital(skill, r = Math.random) {
    const s = SONGS[r() < 0.5 ? 0 : 2],
      T = tune(s).filter((q) => q[0] < 22),
      out = [],
      add = (m, at, len, vol) => out.push({ who: 'pno', m, at, len, vol });
    let B = [0.44, 0.46, 0.4, 0.34][skill],
      lost = 0; // seconds of looking for the right key
    for (const [b, m, len] of T) {
      let at = (b + 2) * B + lost;
      if (!skill) {
        // both paws, no plan
        at += (r() - 0.5) * 0.16;
        const w = m + [0, 1, -1, 2, -2, 6][(r() * 6) | 0];
        add(w, at, 0.5, 0.17 + r() * 0.12);
        if (r() < 0.5) add(w + 1, at + 0.02, 0.4, 0.14);
        if (r() < 0.16 && lost < 1.6) lost += 0.5;
        continue;
      }
      if (skill === 1) {
        at += (r() - 0.3) * 0.08;
        if (r() < 0.13 && lost < 1.6) add(m + (r() < 0.5 ? 1 : -1), at, 0.2, 0.15), (lost += 0.34), (at += 0.34); // no, that one
        add(m, at, len * B, 0.18);
        continue;
      }
      add(m + 12, at, len * B * 1.2, 0.2);
      if (skill > 2) add(m, at, len * B, 0.1);
      if (skill > 2 && len === 1 && b % 3 === 0 && b >= 0) add(m + 14, at - 0.07, 0.08, 0.09); // a grace note
    }
    if (!skill) [41, 42, 44, 47].forEach((m, i) => add(m, 24 * B + lost + i * 0.015, 1.4, 0.2)); // an elbow
    if (skill > 1)
      chords(s).slice(0, 8).forEach((c, i) => {
        const [low, ...C] = CHORD[c],
          at = (i * 3 + 2) * B;
        if (at > 24 * B) return;
        add(low, at, 2.6 * B, 0.17);
        if (skill < 3) for (const q of [1, 2]) C.forEach((m) => add(48 + m, at + q * B, 0.8 * B, 0.075));
        else [0, 1, 2, 3, 2, 1].forEach((q, j) => add(48 + (q > 2 ? C[0] + 12 : C[q]), at + (j * B) / 2, B * 0.9, 0.09));
      });
    if (skill > 2) [60, 64, 67, 72, 76, 79, 84, 88].forEach((m, i) => add(m, 24 * B + i * 0.06, 1.8, 0.11 + i * 0.008)); // a flourish
    out.sort((a, b) => a.at - b.at);
    return { notes: out, secs: Math.max(...out.map((q) => q.at)) + (skill > 1 ? 1.4 : 0.9) };
  }
  // strangers have their own level too, always the same for the same face
  function skillOf(who, look) {
    if (PLAYS[who]) return PLAYS[who][0];
    let h = 5;
    for (const q of `${look?.sp}${look?.col}`) h = (h * 31 + q.charCodeAt(0)) >>> 0;
    return [0, 1, 1, 2, 0, 3, 2][h % 7];
  }

  /* ---------- the concert ---------- */
  let G = null,
    on = null;
  const HELLO = [
    ['Good evening! Is anybody there? Cough if you are.', 'This one’s about soup. Most of them are.'],
    ['You came back! I can hear your boots.', 'Here’s a slow one, for the sea.'],
    ['Tonight’s song is about my hair.', 'It’s all true, I’m afraid.'],
  ];
  const el = () => document.getElementById('gig');
  // where people sit and stand, counted from the middle of the stage: [right, front, seated]
  const SPOTS = (n) => [
    ...(n > 1 ? [[-1.85, 3.5, 1], [1.85, 3.5, 1], [-0.92, 3.5, 1], [0.92, 3.5, 1], [2, 4.75, 1], [-2, 4.75, 1], [1.08, 4.75, 1], [-1.08, 4.75, 1]] : [[-1.65, 3.5, 1], [1.65, 3.5, 1], [-0.95, 3.5, 1], [0.95, 3.5, 1]]),
    [-2.75, 3.9, 0],
    [2.75, 4.1, 0],
    [-0.9, 5.95, 0],
    [1, 6, 0],
  ];
  // o: { n: stage 1..3, song: which one, crowd: who comes, then(claps) }
  function start(o) {
    const [x, z] = Projects.SITES.stage.mid,
      s = SONGS[o.song % SONGS.length],
      put = (look, a, b, ry, sit) => {
        const q = G.body(look, x + a, z + b);
        q.ry = q.R.g.rotation.y = ry;
        q.sit = sit;
        return q;
      };
    on = { ...o, s, ...arrange(s, o.n), x, z, t: 0, line: -1, said: 0, claps: 0, beat: 0, glow: 0 };
    on.rory = put('rory', 0, 0.35, 0, 0);
    on.people = o.crowd.slice(0, SPOTS(o.n).length).map((who, i) => {
      const [a, b, sit] = SPOTS(o.n)[i];
      return put(who, a, b, Math.PI + Math.atan2(a, b) * 0.6, sit);
    });
    const y = G.you();
    [y.x, y.z] = [x, z + 4.1];
    y.y = World.y(y.x, y.z);
    y.path = [];
    y.sit = 0;
    y.ry = y.R.g.rotation.y = Math.PI;
    const e = el();
    e.innerHTML = `<div><b></b><p></p></div><button class="go alt" data-home>Leave</button>`;
    e.querySelector('b').textContent = s.name;
    e.className = '';
    e.hidden = false;
    e.onclick = (q) => (q.target.closest('[data-home]') ? finish() : clap());
    document.getElementById('catch').hidden = true;
  }
  function words(t) {
    const p = el().querySelector('p');
    p.textContent = t;
    p.className = '';
    void p.offsetWidth;
    p.className = 'in';
  }
  const SPEAK = 8.6; // he says hello first
  // you clap along; when you keep it up everybody joins in
  function clap() {
    const o = on;
    if (!o || o.over || o.done) return;
    if (o.t < SPEAK - 0.4) return void (o.t = Math.max(o.t, o.t < 2.6 ? 2.6 : SPEAK - 0.4));
    o.claps++;
    const y = G.you();
    gesture(y, 'clap', 0.7);
    Sound.play('clap', 1);
    Life.puff('note', y.x + (o.claps % 2 ? 0.35 : -0.35), y.y + 1.7, y.z, o.claps % 2 ? 0.3 : -0.3, 0.7, 0, 0.18, 1.6, ['#ffd24d', '#ff9fbd', '#9fdcd6'][o.claps % 3]);
    if (o.claps % 6 === 0) {
      o.glow = 3.4;
      for (const b of o.people) gesture(b, b.sit ? 'clap' : 'sway', 3.2);
      G.emote(o.rory, 'heart', 2);
    }
  }
  function tick(dt, t) {
    const o = on,
      was = o.t,
      past = (s) => was < s && o.t >= s;
    if (!o) return;
    if (o.done) return [o.rory, ...o.people].forEach((b) => G.pose(b, t, dt)); // the curtain falls: nothing new begins
    o.t = Math.max(o.t + dt, o.t > SPEAK ? SPEAK + Sound.played() : 0); // a slow phone skips a step, not a word of the song
    o.glow = Math.max(0, o.glow - dt);
    for (const b of [o.rory, ...o.people]) G.pose(b, t, dt);
    if (past(0.5)) {
      G.say(o.rory, HELLO[o.song % 3][0], 2.5);
      gesture(o.rory, 'wave', 1.5);
      el().className = 'in';
    }
    if (past(4.5)) G.say(o.rory, HELLO[o.song % 3][1], 2.6);
    if (past(SPEAK)) {
      Sound.perform(o.notes, o.secs);
      gesture(o.rory, 'strum', INTRO * o.s.beat);
      words(G.calm ? 'He starts to play.' : 'Tap to clap along');
    }
    const b = (o.t - SPEAK) / o.s.beat - INTRO,
      line = Math.floor((b + 2) / 12);
    if (o.t > SPEAK && b > -2 && line !== o.line && line < o.s.L.length) {
      o.line = line;
      words(o.s.L[line][0]);
      gesture(o.rory, 'sing', 12 * o.s.beat + 0.4);
      o.rory.actT = 0.3; // the guitar is in his hands already: it must not go to his back between two lines
      if (line) for (const q of o.people) if (!q.act && (q.x * 7 + line) % 2 > 0.7) gesture(q, q.sit ? 'nod' : 'sway', 12 * o.s.beat);
    }
    // notes drift up from the guitar, and fireflies from the grass
    if (o.t > SPEAK && !o.over && !G.calm && Math.random() < dt * (near() ? 0.3 : 1.2 + o.glow))
      Life.puff('note', o.x + (Math.random() - 0.5) * 1.6, o.rory.y + 1.5, o.z + 0.7, (Math.random() - 0.5) * 0.5, 0.5, 0.15, 0.2, 2.6, ['#ffd24d', '#ff9fbd', '#9fdcd6', '#fff3b0'][(Math.random() * 4) | 0]);
    const end = SPEAK + o.secs - o.s.beat * 2;
    if (past(end)) {
      o.over = 1;
      gesture(o.rory, 'bow', 1.6);
      Sound.play('clap', 9);
      words(o.claps > 11 ? 'The whole cove clapped along!' : 'What a lovely evening.');
      for (const q of o.people) gesture(q, 'clap', 3), G.emote(q, ['heart', 'star', 'note'][(q.x * 3) & 1], 2.4);
      gesture(G.you(), 'cheer', 1.4);
      for (let i = 0; i < (G.calm ? 0 : 34); i++) Life.puff('puff', o.x + (i % 7) - 3, o.rory.y + 2.6 + (i % 3) * 0.3, o.z + 1 + (i % 4) * 0.7, Math.sin(i) * 0.5, 0.6, Math.cos(i) * 0.5, 0.075, 2.6, ['#ff9fbd', '#ffd98a', '#9fdcd6', '#ffb59a', '#c9b4f0'][i % 5], 1.4);
    }
    if (past(end + 1.7)) G.say(o.rory, ['Was that clapping? For me?', 'The sea stopped to listen. Did you hear?', 'You can laugh. It was meant to be funny!'][o.song % 3], 2.6), G.emote(o.rory, 'heart', 2.4);
    if (o.t > end + 6.6) finish();
  }
  function finish() {
    const o = on;
    if (!o || o.done) return;
    o.done = 1;
    Sound.perform(null);
    G.veil(() => {
      for (const b of [o.rory, ...o.people]) G.kill(b);
      el().hidden = true;
      on = null;
      o.then(o.claps, o.over);
    });
  }
  // from behind the crowd; in to the singer for the middle of the song; and out again
  const near = () => !G.calm && on.line > 0 && on.line < 3 && !on.over;
  function view(a) {
    const { x, z, t, n } = on,
      y = World.height(x, z),
      far = a < 1 ? 1.34 : 1,
      q = G.calm ? 0.5 : clamp(t / 30, 0, 1),
      close = near();
    if (close) return [[x + (on.line === 1 ? 1.5 : -1.5) / far, y + 1.95, z + 2.2 + far * 0.35], [x, y + 1.42 - (a < 1 ? 0.12 : 0), z + 0.2], [x, y, z]]; // between him and the first row
    const D = (10.6 - q * 1.2) * far;
    return [[x + 1.4 - q * 2.8, y + 1.6 + D * 0.34, z + D], [x, y + (n > 2 ? 2 : 1.7) - (a < 1 ? 0.3 : 0), z + 0.6], [x, y, z]];
  }
  return {
    PLAYS, SONGS, recital, arrange, skillOf, start, tick, view, clap, finish,
    init: (g) => (G = g),
    get on() {
      return on;
    },
  };
})();
