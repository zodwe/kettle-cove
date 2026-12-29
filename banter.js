/* Guests who sit together talk to each other: one leans over and tells, the other listens, nods, cannot believe it, and in the end somebody laughs.
   TableTalk shows the words of one pair at a time, including stories between friends (Gossip in guests.js).
   Friends nod and laugh as they do with you (greetings.js). Every kind of visitor has a laugh of its own here.
   All of it happens on the chair, with hands above the table. */
const Banter = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    ease = smooth,
    { sin, cos, abs, max } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    ears = (v) => ((M.ear0 += v), (M.ear1 += v)),
    // the mouth of somebody who talks: open and shut, never half open for long
    chatter = (u, k) => (M.open += k * (sin(u * 13) + sin(u * 7.3) * 0.7 > 0.1 ? 0.75 : 0)),
    lean = (k) => ((M.bx += 0.08 * k), (M.hx += 0.04 * k));

  /* ---------- telling, three ways ---------- */
  const TELL = [
    (u, k) => {
      // one hand paints it in the air
      arm(0, k, -1.25 + sin(u * 4.2) * 0.22, 0.3 + cos(u * 4.2) * 0.3, -0.7);
      arm(1, k, -0.95, 0.05, -0.68);
      M.hz += sin(u * 2.1) * 0.09 * k;
    },
    (u, k) => {
      // this big! And bigger still
      const w = 0.25 + 0.55 * abs(sin(u * 1.5));
      both(k, -1.15, w, -0.35);
      M.brow += 0.4 * k;
      M.hx += sin(u * 5.6) * 0.05 * k;
    },
    (u, k) => {
      // counts it off on the table top: first this, then that
      arm(0, k, -1.02 + max(0, sin(u * 6)) * 0.22, 0.1 + sin(u * 1.4) * 0.2, -0.62);
      arm(1, k, -0.95, 0.02, -0.72);
      M.hx += max(0, -sin(u * 6)) * 0.07 * k;
    },
  ];
  TELL.forEach((f, i) => {
    ACTS['tell-' + i] = (u, R) => {
      const k = env(u, 0, 0.25, R.tells - 0.3 || 2, R.tells || 2.3);
      f(u, k);
      lean(k);
      chatter(u, k);
      M.smile += 0.3 * k;
    };
  });
  /* ---------- listening ---------- */
  ACTS.hark = (u) => {
    // chin on a paw, and a nod now and then
    const k = ease(0, 0.35, u);
    arm(0, k, -1.42, -0.12, -1.55);
    arm(1, k, -0.95, 0.05, -0.7);
    M.hz += 0.1 * k;
    M.hx += (hump(u % 1.7, 0.7, 1) + hump(u % 1.7, 1, 1.3)) * 0.13;
    M.smile += 0.25 * k;
    ears(0.12 * k);
  };
  ACTS.whisper = (u) => {
    // a paw beside the mouth, far over the table; a look round first
    const k = env(u, 0.35, 0.6, 1.9, 2.1);
    M.hy += (hump(u, 0, 0.22) - hump(u, 0.18, 0.42)) * 0.7;
    arm(0, k, -1.5, 0.42, -1.45);
    arm(1, k, -0.95, 0.05, -0.7);
    M.bx += 0.13 * k;
    M.hx += 0.05 * k;
    chatter(u * 1.3, k);
    M.brow += 0.3 * k;
  };
  ACTS.agree = (u) => {
    // yes, yes, exactly!
    const k = env(u, 0, 0.15, 1.1, 1.3);
    M.hx += max(0, sin(u * 11)) * 0.2 * k;
    both(k, -0.95, 0.05, -0.68);
    M.smile += 0.5 * k;
    M.joy += env(u, 0.6, 0.75, 1.15, 1.3);
  };
  ACTS.nono = (u) => {
    // no! You are pulling my leg
    const k = env(u, 0, 0.15, 1.2, 1.4);
    M.hy += sin(u * 10) * 0.3 * k;
    arm(0, k, -1.2, 0.45 + sin(u * 10) * 0.16, -0.5);
    arm(1, k, -0.95, 0.05, -0.7);
    M.big = max(M.big, k * 0.7);
    M.brow += 0.4 * k;
  };

  /* ---------- a laugh for every kind of visitor ---------- */
  const LAUGH = {
    // into a paw, whiskers up, the tail goes like a pendulum
    cat: [1.7, (u, k) => {
      arm(0, k, -1.62, -0.1, -1.6);
      arm(1, k, -0.95, 0.05, -0.7);
      M.hx += 0.1 * k + sin(u * 20) * 0.025 * k;
      M.hz -= 0.12 * k;
      M.tailx += sin(u * 11) * 0.5 * k;
    }],
    // so quick that the ears flap
    rabbit: [1.5, (u, k) => {
      const s = abs(sin(u * 16));
      both(k, -1.35, -0.15, -1.3);
      M.y += s * 0.045 * k;
      M.ear0 += sin(u * 32) * 0.3 * k;
      M.ear1 -= sin(u * 32) * 0.3 * k;
      M.hx -= 0.05 * k;
    }],
    // pats the table: stop it, stop it!
    otter: [1.9, (u, k) => {
      arm(0, k, -0.98 - max(0, sin(u * 12)) * 0.4, 0.1, -0.62);
      arm(1, k, -0.7, -0.3, -1.2);
      M.hx += (0.12 + max(0, -sin(u * 12)) * 0.08) * k;
      M.rz += sin(u * 6) * 0.05 * k;
    }],
    // from deep down, slowly, and the whole belly goes along
    bear: [2.2, (u, k) => {
      const s = abs(sin(u * 7));
      both(k, -0.72, -0.28, -1.2);
      M.sq += (0.03 + s * 0.045) * k;
      M.hx -= (0.1 + s * 0.06) * k;
      M.bx -= 0.06 * k;
      M.y += s * 0.025 * k;
    }],
    // head thrown back, one bark, and a smug look afterwards
    fox: [1.8, (u, k) => {
      const a = env(u, 0.05, 0.18, 0.75, 1);
      M.hx -= 0.3 * a;
      M.bx -= 0.07 * a;
      both(k, -0.95, 0.12, -0.66);
      M.hz += 0.12 * env(u, 1, 1.15, 1.6, 1.8);
      M.tailx += sin(u * 8) * 0.35 * k;
      M.rz += sin(u * 18) * 0.025 * a;
    }],
    // blows up, holds it in, and out it comes
    frog: [2, (u, k) => {
      const hold = env(u, 0, 0.35, 0.6, 0.7),
        out = env(u, 0.65, 0.75, 1.7, 2);
      M.sq -= hold * 0.06 - abs(sin(u * 13)) * 0.05 * out;
      M.puff += hold * 0.8;
      M.wide += hold * 0.3;
      both(k, -0.98, 0.25 * out + 0.05, -0.65);
      M.y += abs(sin(u * 13)) * 0.04 * out;
    }],
    // so small that only the shoulders tell
    mouse: [1.6, (u, k) => {
      both(k, -1.55, -0.12, -1.55);
      M.u0 += abs(sin(u * 19)) * 0.03 * k;
      M.u1 += abs(cos(u * 19)) * 0.03 * k;
      M.hx += 0.14 * k;
      M.bx += 0.05 * k;
      ears(sin(u * 19) * 0.12 * k);
    }],
    // rocks to and fro like a little ball
    hedgehog: [1.9, (u, k) => {
      M.bx += sin(u * 9) * 0.09 * k;
      M.rx += sin(u * 9) * 0.05 * k;
      both(k, -0.9, 0.5, -0.8);
      M.hx -= 0.06 * k;
      M.y += abs(sin(u * 9)) * 0.02 * k;
    }],
  };
  for (const sp in LAUGH) {
    const [len, f] = LAUGH[sp];
    ACTS['laugh-' + sp] = (u) => {
      const k = env(u, 0, 0.16, len - 0.25, len);
      f(u, k);
      M.joy += k;
      M.open += 0.8 * k * (sp === 'cat' || sp === 'mouse' ? 0 : 1); // these two hide it
    };
  }

  /* ---------- who does what, and when ---------- */
  const named = (b) => typeof b.look === 'string' && Greet.WAYS[b.look];
  function tell(b, secs) {
    b.R.tells = secs;
    b.telling = ((b.telling ?? (Math.random() * 3) | 0) + 1) % 3;
    gesture(b, 'tell-' + b.telling, secs);
  }
  const DO = {
    tell,
    hark: (b, secs) => (named(b) ? gesture(b, 'g-ear-' + b.look, secs) : gesture(b, 'hark', secs)),
    whisper: (b) => gesture(b, 'whisper', 2.1),
    gasp: (b) => gesture(b, 'gasp', 1.15),
    agree: (b) => gesture(b, 'agree', 1.3),
    nono: (b) => gesture(b, 'nono', 1.4),
    laugh(b) {
      if (named(b)) return Greet.play(b, 'ha');
      const sp = LAUGH[b.look?.sp] ? b.look.sp : 'bear';
      gesture(b, 'laugh-' + sp, LAUGH[sp][0]);
    },
  };
  // [when, who (0 the one who starts), what, seconds]
  const SCENES = [
    // a joke: a moment until it is understood, then both
    [[0, 0, 'tell', 2.6], [0.1, 1, 'hark', 3], [3.1, 1, 'laugh'], [3.5, 0, 'laugh'], 5.6],
    // news
    [[0, 0, 'tell', 2.2], [0.1, 1, 'hark', 2.2], [2.3, 1, 'gasp'], [2.7, 0, 'agree'], [3.7, 1, 'tell', 1.8], [4.1, 0, 'hark', 1.6], 5.7],
    // a secret
    [[0, 0, 'whisper'], [0.3, 1, 'hark', 1.8], [2.1, 1, 'gasp'], [3.2, 0, 'laugh'], [3.4, 1, 'laugh'], 5.4],
    // a tall story
    [[0, 0, 'tell', 2.4], [0.1, 1, 'hark', 2.3], [2.4, 1, 'nono'], [2.6, 0, 'agree'], [3.9, 0, 'tell', 1.5], [4.1, 1, 'hark', 1.2], [5.3, 1, 'laugh'], 7],
    // of one mind
    [[0, 0, 'tell', 1.8], [0.1, 1, 'hark', 1.7], [1.9, 1, 'agree'], [3.1, 1, 'tell', 1.8], [3.2, 0, 'hark', 1.7], [4.9, 0, 'agree'], [5.2, 1, 'agree'], 6.5],
  ];
  // words in bubbles: the first line, then the answer after `wait` seconds
  const WORDS = (wait) => [[0, 0, 'tell', 2.8], [0.1, 1, 'hark', wait - 1.2], [wait - 1.1, 1, 'gasp'], [wait, 1, 'tell', 2.4], [wait + 0.1, 0, 'hark', 2.3], [wait + 2.6, 0, 'laugh'], [wait + 2.9, 1, 'laugh'], wait + 5];

  const on = []; // { a, b, t, i, L, end }
  let rest = 3, // until the next two put their heads together
    last = -1;
  const turned = (b, o) => {
    const d = Math.atan2(o.x - b.x, o.z - b.z) - b.ry;
    return Math.atan2(sin(d), cos(d));
  };
  // nobody talks who is being served, eats, sulks or is on the way out
  const free = (c) => c.b.sit && !c.sad && !c.nap && !c.banter && !Together.soon(c) && ['order', 'cook'].includes(c.st) && c.b.R.g.visible;
  function start(a, b, L) {
    for (const c of [a, b]) c.b.ry0 = c.b.ry;
    const s = { a, b, t: 0, i: 0, L: L.slice(0, -1).sort((x, y) => x[0] - y[0]), end: L.at(-1) };
    a.banter = b.banter = s;
    on.push(s);
    return s;
  }
  function stop(s) {
    for (const c of [s.a, s.b]) {
      if (c.banter === s) c.banter = null;
      if (c.b.sit && c.b.ry0 !== undefined) c.b.ry = c.b.ry0; // straight in front of the plate again
      c.b.ry0 = undefined;
      c.b.gaze = 0;
      c.fid = 0.5 + Math.random();
    }
    on.splice(on.indexOf(s), 1);
    rest = Math.min(rest, 6);
  }
  // from one table to the next, but not behind each other's back
  const far = (a, b) => Math.hypot(a.b.x - b.b.x, a.b.z - b.b.z);
  const near = (a, b) => far(a, b) < 4 && abs(turned(a.b, b.b)) < 2.1 && abs(turned(b.b, a.b)) < 2.1;
  function tick(dt, folk) {
    if (calm) return;
    for (const s of [...on]) {
      s.t += dt;
      const here = [s.a, s.b].every((c) => folk.includes(c) && c.b.sit && !c.sad && !['eat', 'ready', 'leave'].includes(c.st));
      if (!here || s.t > s.end) {
        stop(s);
        continue;
      }
      // face to face
      for (const [p, q] of [[s.a.b, s.b.b], [s.b.b, s.a.b]]) {
        p.ry = p.ry0;
        const d = turned(p, q);
        p.ry += clamp(d * 0.35, -0.5, 0.5); // the whole body turns a little on the chair, the head does the rest
        p.gaze = clamp(turned(p, q), -1.25, 1.25);
      }
      while (s.i < s.L.length && s.t >= s.L[s.i][0]) {
        const [, who, what, secs] = s.L[s.i++],
          b = (who ? s.b : s.a).b;
        DO[what](b, secs);
        if (what === 'laugh' && !s.loud) (s.loud = 1), Sound.voice?.(b.look, 'happy');
      }
    }
    if ((rest -= dt) > 0 || on.length > 1) return;
    rest = 1.2;
    const L = folk.filter(free);
    for (let i = L.length * 2; i-- > 0; ) {
      const a = L[(Math.random() * L.length) | 0],
        b = L.find((o) => o !== a && near(a, o));
      if (!b || !quiet(a) || !quiet(b)) continue;
      let k = (Math.random() * SCENES.length) | 0;
      if (k === last) k = (k + 1) % SCENES.length;
      last = k;
      if (k === 2 && far(a, b) > 2.6) k = 1; // no secrets across the room
      start(a, b, SCENES[k]);
      rest = 3 + Math.random() * 5;
      return;
    }
  }
  const quiet = (c) => !Bubbles.list.some((q) => q.body === c.b && q.kind === 'say');
  return {
    SCENES,
    LAUGH,
    near,
    tick,
    start,
    get on() {
      return on;
    },
    // two who have something to say to each other in words; the answer comes after `wait` seconds
    words(a, b, wait) {
      for (const c of [a, b]) if (on.includes(c.banter)) stop(c.banter);
      if (calm) return;
      start(a, b, WORDS(wait));
    },
  };
})();

// One conversation at a time. The caption lives outside the order buttons,
// so serving somebody cannot erase the end of a sentence or their reply.
const TableTalk = (() => {
  // A neighbour with a day visitor. Two neighbours use their own tales in Gossip.
  const local = {
    pell: ['I nearly delivered my lunch to the lighthouse.', 'What did you pack instead? A letter?'],
    bram: ['I can tell the tide by that boat.', 'I just check which steps are wet.'],
    finlo: ['A fish followed me all the way home.', 'You walked very slowly, then.'],
    thimble: ['Rain came down my chimney last night.', 'Isn’t that your spout?'],
    nim: ['Shall I water your flowers on my way home?', 'Just the ones outside, please.'],
    rory: ['I need a rhyme for sandwich.', 'Could you make it toast?'],
    juniper: ['It took eight minutes to get my kite down.', 'Does that include finding the ladder?'],
    marlo: ['How many verses can you stay for?', 'Will I need to order breakfast?'],
    quill: ['...I can see this roof from my lantern.', 'I look for your light on my way home.'],
    hush: ['i can hear your tummy from here', 'I was hoping that was the sea.'],
    poppy: ['I planted the labels and took the seeds home.', 'Anything sprouting yet?'],
    rusty: ['I dug up a spoon on the beach.', 'Does it have a little dent?'],
    iris: ['What a smile. Could you do that again?', 'Tell me the joke again.'],
    tumble: ['I once finished my whole route before lunch.', 'Lunch the same day?'],
    basil: ['What colour would you call that sea?', 'About three kinds of blue.'],
    olive: ['Is it too late for breakfast?', 'I was about to ask you that.'],
    burl: ['I can tell who built a chair by feel.', 'Who built this one?'],
    mabel: ['I keep finding sand in my sewing basket.', 'Have you been mending beach towels?'],
    nutmeg: ['I can tell which kitten sneezed.', 'Even from here?'],
    swatch: ['I’ve been trying to mix the colour of tea.', 'How much milk did you use?'],
    truffle: ['I wrapped something yesterday. I forget what.', 'Has anyone seen my hat?'],
    curtis: ['That sea breeze does half my work.', 'Which way should I walk home?'],
    penny: ['I count the steps here every day.', 'How many on the way back?'],
  };
  const visitors = [
    ['I think that gull remembers me.', 'You still owe it half a sandwich.'],
    ['Can you keep a secret?', 'I forgot the last one.'],
    ['I came in to rest my feet.', 'Mine want to stay for lunch.'],
    ['I found a shell shaped like an ear.', 'Did it listen to you?'],
    ['I waved at a boat for ages.', 'Did the boat wave back?'],
    ['I can still taste the sea.', 'You’re supposed to swim with your mouth closed.'],
    ['I saved you the nicer seat.', 'You remembered.'],
    ['I tried walking backwards on the beach.', 'So those were your footprints!'],
    ['I took a nap on the ferry.', 'Is that why you went around twice?'],
    ['I know a shortcut to the beach.', 'Is it shorter this time?'],
    ['I tried to count the waves.', 'I always lose my place.'],
    ['I thought you said you were full.', 'That was before I sat down.'],
    ['I found two matching shells.', 'Can I have the other one?'],
    ['Shall we walk home together?', 'Let’s take the long way.'],
    ['I brought a book to read.', 'I’ll be quiet. What’s it about?'],
    ['I hid my snack from the gulls.', 'Do you remember where?'],
  ];
  let box, turn, reply, speaker, where, measured, serial = 0, pair, shown = false;
  // Match each seat to its name. Keep the bigger marker with the speaker.
  const pins = [0,1].map(i => {
    const pin = document.createElement('i');
    pin.className = 'talkPin voice' + i;
    pin.setAttribute('aria-hidden','true');
    pin.hidden = true;
    document.getElementById('over').append(pin);
    return pin;
  });
  function locate() {
    shown = !!(turn > 0 && box && !box.hidden && !box.style.visibility && !document.getElementById('readLine')?.open && !document.hidden);
    if (!pair && pins[0].hidden && pins[1].hidden) return;
    pins.forEach((pin,i) => {
      const c = pair?.[i], b = c?.b;
      if (!shown || !b || c.gone || c.st === 'leave' || !b.sit || !b.R?.g.visible) return void (pin.hidden = true);
      const [x,y] = World.project(b.x,b.y + b.R.tall * .76,b.z);
      pin.hidden = false;
      pin.classList.toggle('talking',c===speaker);
      pin.style.transform = `translate(${Math.round(clamp(x + (x>World.w/2?-24:24),14,World.w-14))}px,${Math.round(y)}px)`;
    });
  }
  const waiting = [];
  const speakerName = c => {
    const name = c.helperName || GuestBook.themes[c.specialVisit]?.guest || c.reg?.name || KEEPERS.find((k) => k.id === c.who)?.name || c.look.sp || c.who;
    return name[0].toUpperCase() + name.slice(1);
  };
  function show(c, text, back, caption) {
    if (!box) {
      box = document.createElement('div');
      box.id = 'tableTalk';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-atomic', 'true');
      document.getElementById('over').append(box);
    }
    speaker = c;
    shown = false;
    const who = document.createElement('strong'), words = document.createElement('span');
    who.textContent = caption || speakerName(c);
    words.append(who, document.createTextNode(' ' + text));
    if (pair) {
      who.replaceChildren();
      for (const i of [0,1]) {
        const name = document.createElement('b');
        name.className = 'voice' + i + (pair[i] === c ? ' talking' : '');
        name.textContent = pair[2+i];
        if (i) who.append(back ? '  ←  ' : '  →  ');
        who.append(name);
      }
    }
    box.className = back ? 'reply' : '';
    box.replaceChildren(icon(c.helperName ? 'staff' : c.who ? 'folk' : 'diner', c.look, 42), words);
    box.hidden = false;
    box.style.visibility = 'hidden';
    measured = null;
    if (c.b.sit) Sound.voice?.(c.look, text);
    turn = Math.max(5.5, READ(text) + 1.65);
  }
  function start(a, b, lines) {
    let first = speakerName(a), second = speakerName(b);
    if (first === second) {
      const dx = a.b.x - b.b.x, dz = a.b.z - b.b.z;
      const across = Math.abs(dx) >= Math.abs(dz), near = across ? dx < 0 : dz < 0;
      const side = across ? [' on the left', ' on the right'] : [' by the counter', ' by the door'];
      first += side[near ? 0 : 1];
      second += side[near ? 1 : 0];
    }
    pair = [a, b, first, second];
    show(a, lines[0], false, first);
    reply = [b, lines[1], second];
    Banter.words(a, b, turn);
    return [[first, lines[0]], [second, lines[1]]];
  }
  function visit(a, b, day) {
    if (b.who) [a, b] = [b, a];
    if (a.lastChat === b.id || b.lastChat === a.id || (a.who && a.heard)) return false;
    const lines = a.who ? local[a.who] : visitors[(day * 7 + serial++) % visitors.length];
    if (!lines) return false;
    a.lastChat = b.id;
    b.lastChat = a.id;
    if (a.who) a.heard = true;
    return start(a, b, lines);
  }
  // Greetings and asides share the same space. Keep a pair's reply with
  // its opening line. A later answer replaces a stale complaint.
  function aside(c, text, greeting = false) {
    if (!text) return;
    if (!(turn > 0)) return show(c, text, false);
    const queued = waiting.findIndex((a) => a.c === c && !a.greeting);
    if (queued >= 0) waiting.splice(queued, 1);
    if (waiting.length < 1) waiting.push({ c, text, greeting });
  }
  function helper(b, id, name, text, off) {
    aside({ b, look: id, helperName: name, off }, text);
  }
  function clear() {
    if (box) box.hidden = true;
    pair = null;
    shown = false;
    pins.forEach(pin => pin.hidden = true);
    waiting.length = 0;
    speaker = null;
    reply = where = null;
    turn = serial = 0;
  }
  function tick(dt, guests) {
    // The table may have turned over while a menu or another notice was open.
    const here = c => c.helperName ? !!c.b.off === c.off :
      (!guests || guests.includes(c)) && !c.gone && c.st !== 'leave' && c.b?.R?.g.visible;
    if (turn > 0 && (!here(speaker) || (pair && pair.slice(0,2).some(c => !here(c) || !c.b.sit)))) {
      reply = null;
      advance();
    }
    if (turn > 0 && shown) {
      if (dt >= turn) { advance(); return true; }
      turn -= dt;
    }
    if (!(turn > 0)) {
      while (waiting.length) {
        const { c, text, greeting } = waiting.shift();
        if (!here(c)) continue;
        show(c, text, false);
        return true;
      }
      return false;
    }
    return true;
  }
  function advance() {
    if (!(turn > 0)) return;
    turn = 0;
    if (reply) {
      show(reply[0], reply[1], true, reply[2]);
      reply = null;
    } else {
      box.hidden = true;
      speaker = pair = null;
      locate();
    }
    return true;
  }
  // Prefer the beach strip above the kitchen. Use the foot of the room or a free
  // side when dials, messages or a short screen leave too little space.
  function place(tags, large, paused) {
    if (!(turn > 0)) return;
    position(tags, large, paused);
    locate();
  }
  function position(tags, large, paused) {
    if (!(turn > 0)) return;
    const w = World.w, h = World.h, toast = document.getElementById('toast').classList.contains('on'),
      tray = !document.getElementById('crave').hidden;
    if (paused) {
      box.style.visibility = 'hidden';
      return;
    }
    if (!measured || w !== measured.w || h !== measured.h || large !== measured.large || toast !== measured.toast || tray !== measured.tray) {
      const hud = document.getElementById('hud'), top = Math.ceil(Math.max(hud.getBoundingClientRect().bottom, document.getElementById('dayBtn').getBoundingClientRect().bottom)) + 6,
        bottom = tray ? document.getElementById('crave').offsetTop - 5 : document.getElementById('main').getBoundingClientRect().top - (h <= 360 && w > h ? 3 : 8);
      measured = { w, h, top, bottom, toast, tray, large, width: box.offsetWidth, height: box.offsetHeight };
      where = null;
    }
    const { width, height, top, bottom } = measured;
    const fits = (x, y) => {
      if (y < top || (toast && y < top + 95 && x + width > w * 0.1 && x < w * 0.9) || y + height > bottom) return false;
      for (const e of tags.values()) {
        const r = e.classList.contains('bub') ? 37 : 28;
        if (e.tx > x - r && e.tx < x + width + r && e.ty > y - r && e.ty < y + height + r) return false;
      }
      return true;
    };
    if (where && fits(...where)) {
      if (box.style.visibility) box.style.visibility = '';
      return;
    }
    const mid = Math.round((w - width) / 2), low = Math.floor(bottom - height);
    where = [[mid, top], [mid, low], [10, top], [w - width - 10, top], [10, low], [w - width - 10, low], [mid, top + 95], [10, top + 95], [w - width - 10, top + 95]].find((q) => fits(...q));
    if (where) {
      box.style.translate = where[0] + 'px ' + where[1] + 'px';
      box.style.visibility = '';
    } else box.style.visibility = 'hidden';
  }
  return { start, visit, tick, place, clear, aside, helper, local, visitors, speaking: (b) => turn > 0 && speaker?.b === b };
})();
